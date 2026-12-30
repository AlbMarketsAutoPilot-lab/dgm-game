// Math mode M9: every Grade 3 chapter (src/math/g3.ts, one file per Topic in src/math/g3/). Set 1 in its file is the
// generator with seed 1; thousands of quizzes per chapter of the newest Topic are checked: 2 easy, 2 medium, 2 hard; 4
// different answers, exactly one right, worked out here again from the question's numbers, words and picture; no voice
// at all (children read); nothing Grade 2 or Grade 1 asks with the same numbers (pedagogical rule 2).
import { metricQ } from "../src/math/both";
import { appendFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { COURSE, loadChapter, questionsFor, type Question } from "../src/math/course";
import { NOUN, seeded, W } from "../src/math/gk";
import { G1 } from "../src/math/g1";
import { G2 } from "../src/math/g2";
import { G3 } from "../src/math/g3";
import { climbs, kindOf, kindsOfGrade, LEVELS, questionKind, repeatsBelow } from "./math-check";
import type { CountPic } from "../src/render/art-count";
import { rlabPts } from "../src/render/art-g3";

const N = (x: string) => Number(x);
const sum = (l: number[]) => l.reduce((a, b) => a + b, 0);
const bag = (l: number[]) => [...l].sort((x, y) => x - y).join();
/** The value of "5 × 9 + 9", "72 ÷ 8", "56 − 8 − 8" (× and ÷ before + and −). */
const val = (s0: string): number => {
  let s = s0;
  for (let m = /\(([^()]+)\)/.exec(s); m; m = /\(([^()]+)\)/.exec(s)) s = s.replace(m[0], String(val(m[1])));
  const t = s.trim().split(" "); let total = 0, sign = 1, term = N(t[0]);
  expect(Number.isFinite(term), s).toBe(true);
  for (let i = 1; i < t.length; i += 2) {
    const op = t[i], x = N(t[i + 1]); expect(["+", "−", "×", "÷"], s).toContain(op); expect(Number.isFinite(x), s).toBe(true);
    if (op === "×") term *= x; else if (op === "÷") term /= x; else { total += sign * term; sign = op === "+" ? 1 : -1; term = x; }
  }
  return total + sign * term;
};
/** A number sentence with =, > or < (and parentheses) is true. */
const holds = (eq: string) => { const r = / ([=<>]) /.exec(eq); if (!r) return false; const p = eq.split(r[0]); if (p.length !== 2) return false; const [x, y] = [val(p[0]), val(p[1])]; return r[1] === "=" ? x === y : r[1] === ">" ? x > y : x < y; };
const fill = (eq: string, x: number) => eq.split("___").join(String(x));
/** The products of a sentence "a × b = s": its two factors. */
const factors = (eq: string) => { const m = /^(\d+) × (\d+) = (\d+)$/.exec(eq); return m ? [N(m[1]), N(m[2])] : null; };
const THING = new Map(Object.entries(NOUN).map(([t, [, pl]]) => [pl, t]));

/** What a picture shows, from its data. */
const grpOf = (p: CountPic | undefined) => { if (p?.kind !== "groups") throw new Error("no trays"); return { t: p.t, sizes: p.sizes, k: p.sizes.length, n: p.sizes[0], equal: p.sizes.every((z) => z === p.sizes[0]), loose: p.loose ?? 0 }; };
const arrOf = (p: CountPic | undefined) => { if (p?.kind !== "array") throw new Error("no array"); return { t: p.t, r: p.rows, c: p.cols, cover: p.cover ?? 0 }; };
const lineOf = (p: CountPic | undefined) => { if (p?.kind !== "nline") throw new Error("no number line"); const n = p.steps[0]; expect(p.steps.every((x) => x === n)).toBe(true); return { start: p.start, n, k: p.steps.length, end: p.start + sum(p.steps), shown: !!p.end }; };
/** The things a plural word names in a picture of trays or an array. */
const thingIs = (p: CountPic | undefined, pl: string) => { expect(THING.get(pl), pl).toBeDefined(); expect((p as { t: string }).t).toBe(THING.get(pl)); };

/** Topic 1: Understand Multiplication and Division of Whole Numbers. */
function checkT1(q: Question): boolean | null {
  const opts = [q.answer, ...q.wrong.map((w) => w.option)], p = q.pic as CountPic | undefined, Q = q.question;
  const exactlyOne = (ok: (o: string) => boolean) => { expect(opts.filter(ok), Q).toEqual([q.answer]); return true; };
  const is = (n: number) => { expect(Number.isInteger(n) && n >= 0 && n <= 200, `${Q}: ${n}`).toBe(true); return exactlyOne((o) => /^\d+$/.test(o) && N(o) === n); };
  const eqG = () => { const g = grpOf(p); expect(g.equal, Q).toBe(true); return g; };
  const R: [RegExp, (m: number[], w: string[]) => boolean][] = [
    // ---- equal groups ----
    [/^How many trays are there, and how many (\w+) are on each tray\?$/, (_, [t]) => { const g = eqG(); thingIs(p, t); return exactlyOne((o) => o === `${g.k} trays of ${g.n}`); }],
    [/^How many (\w+) are on the trays in all\? Count by (\d+)s\.$/, ([, n], [t]) => { const g = eqG(); thingIs(p, t); expect(g.n).toBe(n); return is(g.k * g.n); }],
    [/^How many (\w+) are there in all, on the trays and below them\?$/, (_, [t]) => { const g = eqG(); thingIs(p, t); expect(g.loose).toBeGreaterThan(0); return is(g.k * g.n + g.loose); }],
    [/^(\w+) counts by (\d+)s: (\d+), (\d+), (\d+), … and stops at (\d+)\. How many groups of \2 has \1 counted\?$/, ([, n, a, b, c, s]) => { expect([a, b, c]).toEqual([n, 2 * n, 3 * n]); expect(s % n).toBe(0); return is(s / n); }],
    [/^\w+ has (\d+) ([\w ]+) of (\d+) ([\w ]+) and (\d+) more \2 of \3 \4\. How many \4 are there in all\?$/, ([a, , n, , b]) => is((a + b) * n)],
    [/^(\d+) \w+ hold (\d+) [\w ]+ each\. Then 1 more [\w ]+ goes on each \w+\. How many [\w ]+ are there now\?$/, ([k, n]) => is(k * (n + 1))],
    [/^How many (\w+) are on all the trays\?$/, (_, [t]) => { const g = grpOf(p); thingIs(p, t); expect(g.equal).toBe(false); return is(sum(g.sizes)); }],
    [/^Each tray holds (\d+) (\w+)\. How many \2 are on (\d+) trays\? Use the picture\.$/, ([n, , k], [, t]) => { const g = eqG(); thingIs(p, t); expect([g.k, g.n]).toEqual([k, n]); return is(k * n); }],
    [/^(\w+) needs (\d+) (\w+)\. The trays hold \1's \3 now\. How many more \3 does \1 need\?$/, ([, need], [, , t]) => { const g = eqG(); thingIs(p, t); return is(need - g.k * g.n); }],
    // ---- addition and multiplication ----
    [/^The trays show (.+)\. Which multiplication is the same\?$/, (_, [e]) => { const g = eqG(); const tt = e.split(" + ").map(N); expect(tt).toEqual(Array(g.k).fill(g.n)); return exactlyOne((o) => o === `${g.k} × ${g.n}`); }],
    [/^(.+) adds (\d+) again and again\. Which multiplication has the same total\?$/, ([, n], [e]) => { const tt = e.split(" + ").map(N); expect(tt.every((x) => x === n)).toBe(true); return exactlyOne((o) => o === `${tt.length} × ${n}`); }],
    [/^Which addition has the same total as (\d+) × (\d+)\?$/, ([k, n]) => exactlyOne((o) => val(o) === k * n && o.split(" + ").every((x) => N(x) === n))],
    [/^(.+) = (\d+)\. Use it to find (\d+) × (\d+)\.$/, ([, s, a, b], [e]) => { expect(val(e)).toBe(s); return is(a * b); }],
    [/^\w+ adds (\d+) again and again: \1 \+ \1 \+ … = (\d+)\. Which multiplication sentence shows it\?$/, ([n, s]) => exactlyOne((o) => holds(o) && /^\d+ × (\d+) = (\d+)$/.test(o) && factors(o)![1] === n && val(o.split(" = ")[1]) === s)],
    [/^Which equation is true\?$/, () => exactlyOne(holds)],
    [/^Which is NOT the same as (\d+) × (\d+)\?$/, ([k, n]) => exactlyOne((o) => val(o) !== k * n)],
    // ---- stories with equal groups ----
    [/^A shop has (\d+) \w+\. Each \w+ holds (\d+) \w+\. How many \w+ does the shop have\?$/, ([k, n]) => is(k * n)],
    [/^\w+ fills (\d+) \w+ with (\d+) \w+ in each\. Which multiplication finds how many \w+ there are\?$/, ([k, n]) => exactlyOne((o) => o === `${k} × ${n}`)],
    [/^(\w+) buys (\d+) packs of (\d+) cards\. A friend gives \1 (\d+) more cards\. How many cards does \1 have now\?$/, ([, k, n, e]) => is(k * n + e)],
    [/^One ticket costs (\d+) dollars\. \w+ buys (\d+) tickets\. How many dollars does \w+ pay\?$/, ([n, k]) => is(n * k)],
    [/^There are (\d+) teams with (\d+) players on each team\. (\d+) players go home\. How many players are still at the game\?$/, ([k, n, e]) => is(k * n - e)],
    [/^(\w+) has (\d+) ([\w ]+) of (\d+) ([\w ]+)\. (\w+) has (\d+) \3 of (\d+) \5\. How many \5 do they have in all\?$/, ([, a, , n, , , b, m]) => is(a * n + b * m)],
    [/^(\w+) has (\d+) boxes of (\d+) crayons\. (\w+) has (\d+) boxes of (\d+) crayons\. How many more crayons does \4 have than \1\?$/, ([, a, n, , b, m]) => { expect([a, b].every((x) => x <= 5)).toBe(true); return is(b * m - a * n); }],
    // ---- expressions and sentences for groups ----
    [/^Which expression tells how many (\w+) are on the trays\?$/, (_, [t]) => { const g = eqG(); thingIs(p, t); return exactlyOne((o) => o === `${g.k} × ${g.n}`); }],
    [/^Which expression means (\d+) groups of (\d+)\?$/, ([k, n]) => exactlyOne((o) => o === `${k} × ${n}`)],
    [/^Which expression tells how many (\w+) there are in all\?$/, (_, [t]) => {
      const g = grpOf(p); thingIs(p, t);
      if (g.loose) { expect(g.equal).toBe(true); return exactlyOne((o) => o === `${g.k} × ${g.n} + ${g.loose}`); }
      const m = g.sizes[0], a = g.sizes.filter((z) => z === m).length, z = g.sizes[g.k - 1], b = g.k - a; expect(g.sizes).toEqual([...Array(a).fill(m), ...Array(b).fill(z)]);
      return exactlyOne((o) => o === `${a} × ${m} + ${b} × ${z}`);
    }],
    [/^Which expression has the same value as (\d+) × (\d+)\?$/, ([k, n]) => exactlyOne((o) => val(o) === k * n)],
    [/^Which expression shows the most\?$/, () => { const v = opts.map(val); return exactlyOne((o) => val(o) === Math.max(...v)); }],
    [/^Which multiplication sentence matches the trays\?$/, () => { const g = eqG(); return exactlyOne((o) => o === `${g.k} × ${g.n} = ${g.k * g.n}`); }],
    [/^\w+ puts (\d+) photos on each of (\d+) pages\. Which multiplication sentence tells how many photos there are\?$/, ([n, k]) => exactlyOne((o) => o === `${k} × ${n} = ${k * n}`)],
    [/^There are (\d+) (\w+) in (\d+) equal groups\. Which multiplication sentence tells about them\?$/, ([s, , k]) => { expect(s % k).toBe(0); return exactlyOne((o) => o === `${k} × ${s / k} = ${s}`); }],
    [/^Which number sentence tells how many (\w+) there are in all\?$/, (_, [t]) => { const g = eqG(); thingIs(p, t); expect(g.loose).toBeGreaterThan(0); return exactlyOne((o) => o === `${g.k} × ${g.n} + ${g.loose} = ${g.k * g.n + g.loose}`); }],
    [/^(\w+) makes (\d+) groups of (\d+) (\w+)\. Then \1 makes (\d+) more groups of \3\. Which multiplication sentence tells how many \4 \1 has now\?$/, ([, a, n, , b]) => exactlyOne((o) => o === `${a + b} × ${n} = ${(a + b) * n}`)],
    // ---- number lines ----
    [/^Which multiplication sentence does the number line show\?$/, () => { const l = lineOf(p); expect([l.start, l.shown]).toEqual([0, true]); return exactlyOne((o) => o === `${l.k} × ${l.n} = ${l.end}`); }],
    [/^How many jumps are there, and how long is each jump\?$/, () => { const l = lineOf(p); expect(l.start).toBe(0); return exactlyOne((o) => o === `${l.k} jumps of ${l.n}`); }],
    [/^A frog jumps (\d+) spaces at a time on a number line\. It starts at 0 and lands on (\d+)\. Which multiplication sentence tells about its jumps\?$/, ([n, s]) => { expect(s % n).toBe(0); return exactlyOne((o) => o === `${s / n} × ${n} = ${s}`); }],
    [/^Each jump is (\d+)\. Which multiplication sentence tells where the jumps end\?$/, ([n]) => { const l = lineOf(p); expect([l.start, l.n, l.shown]).toEqual([0, n, false]); return exactlyOne((o) => o === `${l.k} × ${n} = ${l.end}`); }],
    [/^A frog makes (\d+) jumps of (\d+) from 0, then 1 more jump of \2\. Which multiplication sentence tells where it lands\?$/, ([k, n]) => exactlyOne((o) => o === `${k + 1} × ${n} = ${(k + 1) * n}`)],
    [/^What is (\d+) × (\d+)\? Use the number line\.$/, ([k, n]) => { const l = lineOf(p); expect([l.start, l.k, l.n, l.shown]).toEqual([0, k, n, false]); return is(k * n); }],
    [/^Start at 0 and make (\d+) jumps of (\d+) on a number line\. Where do you land\?$/, ([k, n]) => is(k * n)],
    [/^On a number line, (\d+) jumps of (\d+) from 0 land on (\d+)\. Where do (\d+) jumps of \2 land\?$/, ([k, n, s, k2]) => { expect(k * n).toBe(s); return is(k2 * n); }],
    [/^Jumps of (\d+) start at 0\. Which number does a jump land on\?$/, ([n]) => exactlyOne((o) => N(o) > 0 && N(o) % n === 0)],
    [/^(\w+) makes (\d+) jumps of (\d+) from 0\. (\w+) makes (\d+) jumps of (\d+) from 0\. How much farther does \1 land than \4\?$/, ([, a, n, , b, m]) => is(a * n - b * m)],
    [/^A frog starts at 0\. It makes (\d+) jumps of (\d+), then (\d+) jumps of (\d+)\. Where does it land\?$/, ([a, n, b, m]) => is(a * n + b * m)],
    // ---- arrays ----
    [/^Which multiplication sentence matches the array\?$/, () => { const a = arrOf(p); expect(a.cover).toBe(0); return exactlyOne((o) => o === `${a.r} × ${a.c} = ${a.r * a.c}`); }],
    [/^The array shows (\d+) × (\d+)\. How many (\w+) are there\?$/, ([r, c], [, , t]) => { const a = arrOf(p); thingIs(p, t); expect([a.r, a.c, a.cover]).toEqual([r, c, 0]); return is(r * c); }],
    [/^A card hides some rows of (\w+)\. The whole array has (\d+) rows\. Which multiplication sentence tells about the whole array\?$/, ([, r], [t]) => { const a = arrOf(p); thingIs(p, t); expect([a.r, a.cover > 0]).toEqual([r, true]); return exactlyOne((o) => o === `${r} × ${a.c} = ${r * a.c}`); }],
    [/^\w+ adds 1 more row of (\d+) to the array\. Which multiplication sentence tells about the array now\?$/, ([c]) => { const a = arrOf(p); expect(a.c).toBe(c); return exactlyOne((o) => o === `${a.r + 1} × ${c} = ${(a.r + 1) * c}`); }],
    [/^An array has (\d+) rows and (\d+) (\w+) in all\. Which multiplication sentence tells about it\?$/, ([r, s]) => { expect(s % r).toBe(0); return exactlyOne((o) => o === `${r} × ${s / r} = ${s}`); }],
    [/^An array has (\d+) rows of (\d+)\. \w+ splits it into (\d+) rows and (\d+) rows\. Which sentence shows the split\?$/, ([r, c, a, b]) => { expect(a + b).toBe(r); return exactlyOne((o) => o === `${a} × ${c} + ${b} × ${c} = ${r * c}`); }],
    [/^Which two multiplications tell how many are in the array\?$/, () => { const a = arrOf(p); return exactlyOne((o) => o === `${a.r} × ${a.c}, ${a.c} × ${a.r}`); }],
    [/^An array shows (\d+) × (\d+) = (\d+)\. Which other multiplication sentence tells about the same array\?$/, ([r, c, s]) => { expect(r * c).toBe(s); return exactlyOne((o) => o === `${c} × ${r} = ${s}`); }],
    [/^Turn the array so that its rows become columns\. Which multiplication sentence tells about it then\?$/, () => { const a = arrOf(p); return exactlyOne((o) => o === `${a.c} × ${a.r} = ${a.r * a.c}`); }],
    [/^Which two sentences can tell about one array\?$/, () => exactlyOne((o) => { const [x, y] = o.split(" and "), f = factors(x), g = factors(y); return !!f && !!g && holds(x) && holds(y) && bag(f) === bag(g) && f.join() !== g.join(); })],
    [/^An array has (\d+) rows of (\d+)\. (\w+) writes (.+)\. (\w+) writes (.+)\. Who is right\?$/, ([r, c], [, , p1, s1, p2, s2]) => {
      const ok = (s: string) => holds(s) && bag(factors(s) ?? []) === bag([r, c]), a = ok(s1), b = ok(s2);
      return exactlyOne((o) => o === (a && b ? "Both of them" : a ? `Only ${p1}` : b ? `Only ${p2}` : "Neither of them"));
    }],
    [/^\w+ sets out ([\w ]+) in (\d+) rows with (\d+) in each row\. How many \1 are there\?$/, ([, r, c]) => is(r * c)],
    [/^([\w ]+) are set out in (\d+) rows of (\d+)\. Which multiplication finds how many [\w ]+ there are\?$/, ([, r, c]) => exactlyOne((o) => o === `${r} × ${c}`)],
    [/^A hall has (\d+) rows of (\d+) chairs\. (\d+) more rows of \2 chairs are added\. How many chairs are there now\?$/, ([r, c, b]) => is((r + b) * c)],
    [/^A theater has (\d+) rows of (\d+) seats\. (\d+) seats are empty\. How many people sit in the theater\?$/, ([r, c, e]) => is(r * c - e)],
    [/^(\w+)'s wall has (\d+) rows of (\d+) tiles\. (\w+)'s wall has (\d+) rows of (\d+) tiles\. How many more tiles does \1's wall have\?$/, ([, a, n, , b, m]) => is(a * n - b * m)],
    [/^A box of eggs has (\d+) rows of (\d+) eggs\. How many eggs are in (\d+) boxes\?$/, ([r, c, b]) => is(r * c * b)],
    [/^A hall has (\d+) rows of (\d+) chairs\. A second hall is just the same\. How many chairs are in the two halls\?$/, ([r, c]) => is(2 * r * c)],
    [/^Which expression tells how many (\w+) are in the array\?$/, (_, [t]) => { const a = arrOf(p); thingIs(p, t); return exactlyOne((o) => o === `${a.r} × ${a.c}`); }],
    [/^The array shows (\d+) × (\d+)\. Which other expression tells how many (\w+) there are\?$/, ([r, c]) => { const a = arrOf(p); expect([a.r, a.c]).toEqual([r, c]); return exactlyOne((o) => o === `${c} × ${r}`); }],
    [/^A card hides some rows of the array\. It has (\d+) rows in all\. Which expression tells how many (\w+) are in the whole array\?$/, ([r]) => { const a = arrOf(p); expect([a.r, a.cover > 0]).toEqual([r, true]); return exactlyOne((o) => o === `${r} × ${a.c}`); }],
    [/^Which expression does NOT tell how many (\w+) are in the array\?$/, () => { const a = arrOf(p); return exactlyOne((o) => val(o) !== a.r * a.c); }],
    [/^An array has (\d+) rows of (\d+)\. Which expression splits it into two smaller arrays\?$/, ([r, c]) => exactlyOne((o) => val(o) === r * c && new RegExp(`^\\d+ × ${c} \\+ \\d+ × ${c}$`).test(o))],
    [/^Which expression shows an array with 1 more row than (\d+) × (\d+)\?$/, ([r, c]) => exactlyOne((o) => o === `${r + 1} × ${c}`)],
    [/^Which array shows (\d+) × (\d+)\?$/, ([r, c]) => { for (const o of opts) { const a = arrOf(q.optionPics![o]); expect(o).toBe(`${a.r} rows of ${a.c}`); } return exactlyOne((o) => o === `${r} rows of ${c}`); }],
    [/^Which array shows (\d+) (\w+) in rows of (\d+)\?$/, ([s, , c]) => { for (const o of opts) { const a = arrOf(q.optionPics![o]); expect(o).toBe(`${a.r} rows of ${a.c}`); } return exactlyOne((o) => { const a = arrOf(q.optionPics![o]); return a.r * a.c === s && a.c === c; }); }],
    [/^You make an array for (\d+) × (\d+)\. How many rows do you make, and how many go in each row\?$/, ([r, c]) => exactlyOne((o) => o === `${r} rows of ${c}`)],
    [/^\w+ has (\d+) counters and makes an array of (\d+) rows of (\d+)\. How many counters are left\?$/, ([t, r, c]) => is(t - r * c)],
    [/^\w+ makes an array with (\d+) counters, (\d+) in each row\. How many rows are there\?$/, ([s, c]) => is(s / c)],
    [/^Which array can you make with exactly (\d+) counters\?$/, ([s]) => exactlyOne((o) => { const m = /^(\d+) rows of (\d+)$/.exec(o)!; return N(m[1]) * N(m[2]) === s; })],
    [/^(\w+) makes an array of (\d+) rows of (\d+) counters\. \1 wants (\d+) rows of (\d+)\. How many more counters does \1 need\?$/, ([, r, c, r2, c2]) => is(r2 * c2 - r * c)],
    [/^Some rows of the (\w+) are under a card\. There are (\d+) rows in all\. How many \1 are there\?$/, ([, r], [t]) => { const a = arrOf(p); thingIs(p, t); expect([a.r, a.cover > 0]).toEqual([r, true]); return is(r * a.c); }],
    [/^The (\w+) stand in (\d+) rows of (\d+)\. How many \1 are there\? Use the array\.$/, ([, r, c], [t]) => { const a = arrOf(p); thingIs(p, t); expect([a.r, a.c]).toEqual([r, c]); return is(r * c); }],
    // ---- sharing: how many in each group ----
    [/^The trays share (\d+) (\w+) equally\. How many \2 does each tray get\?$/, ([s], [, t]) => { const g = eqG(); thingIs(p, t); expect(g.k * g.n).toBe(s); return is(s / g.k); }],
    [/^What is (\d+) ÷ (\d+)\? Count the (\w+) on one tray\.$/, ([s, k], [, , t]) => { const g = eqG(); thingIs(p, t); expect([g.k, g.k * g.n]).toEqual([k, s]); return is(s / k); }],
    [/^(\d+) ÷ (\d+) = (\d+)\. Which multiplication checks it\?$/, ([s, k, n]) => { expect(k * n).toBe(s); return exactlyOne((o) => o === `${k} × ${n} = ${s}`); }],
    [/^The trays share (\d+) (\w+) equally\. Then (\d+) more \2 are shared equally on the same trays\. How many \2 are on each tray now\?$/, ([s, , e]) => { const g = eqG(); expect(g.k * g.n).toBe(s); expect((s + e) % g.k).toBe(0); return is((s + e) / g.k); }],
    [/^(\d+) (\w+) are shared equally on (\d+) trays, or on (\d+) trays\. How many more \2 does each tray get with \3 trays than with \4 trays\?$/, ([s, , a, b]) => is(s / a - s / b)],
    [/^There are (\d+) trays with (\d+) (\w+) on each\. All the \3 are shared again, equally, on (\d+) trays\. How many \3 are on each tray now\?$/, ([k, n, , j]) => is((k * n) / j)],
    [/^Which division sentence tells how many (\w+) each tray gets\?$/, (_, [t]) => { const g = eqG(); thingIs(p, t); return exactlyOne((o) => o === `${g.k * g.n} ÷ ${g.k} = ${g.n}`); }],
    [/^The trays show (\d+) ÷ ___ = (\d+)\. What number goes in the blank\?$/, ([s, n]) => { const g = eqG(); expect([g.k * g.n, g.n]).toEqual([s, n]); return is(g.k); }],
    [/^Which division sentence goes with (\d+) × (\d+) = (\d+)\?$/, ([k, n, s]) => exactlyOne((o) => o === `${s} ÷ ${k} = ${n}`)],
    [/^\w+ packs (\d+) \w+ equally into (\d+) \w+\. Which division sentence tells how many go in each \w+\?$/, ([s, k]) => exactlyOne((o) => o === `${s} ÷ ${k} = ${s / k}`)],
    [/^Which division sentence is true\?$/, () => exactlyOne(holds)],
    [/^(\d+) children are split into (\d+) equal teams\. How many children are on each team\?$/, ([s, k]) => is(s / k)],
    [/^\w+ shares (\d+) photos equally among (\d+) friends\. Which division finds how many photos each friend gets\?$/, ([s, k]) => exactlyOne((o) => o === `${s} ÷ ${k}`)],
    [/^(\w+) has (\d+) bags of (\d+) marbles\. \1 shares all the marbles equally among (\d+) friends\. How many marbles does each friend get\?$/, ([, a, b, k]) => is((a * b) / k)],
    [/^A baker makes (\d+) rolls and sells (\d+) of them\. The rest are put equally into (\d+) boxes\. How many rolls are in each box\?$/, ([t, e, k]) => is((t - e) / k)],
    [/^(\w+) shares (\d+) cards equally among (\d+) friends\. (\w+) shares (\d+) cards equally among (\d+) friends\. How many more cards does each of \1's friends get\?$/, ([, a, x, , b, y]) => is(a / x - b / y)],
    [/^\w+ and (\d+) friends share (\d+) stickers equally\. How many stickers does each of them get\?$/, ([f, s]) => is(s / (f + 1))],
    // ---- division and arrays ----
    [/^The array has (\d+) (\w+) in (\d+) equal rows\. Which division sentence tells how many are in each row\?$/, ([s, , r], [, t]) => { const a = arrOf(p); thingIs(p, t); expect([a.r, a.r * a.c]).toEqual([r, s]); return exactlyOne((o) => o === `${s} ÷ ${r} = ${a.c}`); }],
    [/^The array has (\d+) (\w+) with (\d+) in each row\. Which division sentence tells how many rows there are\?$/, ([s, , c], [, t]) => { const a = arrOf(p); thingIs(p, t); expect([a.c, a.r * a.c]).toEqual([c, s]); return exactlyOne((o) => o === `${s} ÷ ${c} = ${a.r}`); }],
    [/^The array shows (\d+) ÷ ___ = (\d+)\. What number goes in the blank\?$/, ([s, c]) => { const a = arrOf(p); expect([a.r * a.c, a.c]).toEqual([s, c]); return is(a.r); }],
    [/^An array has (\d+) rows of (\d+)\. Which two division sentences tell about it\?$/, ([r, c]) => exactlyOne((o) => o === `${r * c} ÷ ${r} = ${c} and ${r * c} ÷ ${c} = ${r}`)],
    [/^(\d+) chairs stand in rows of (\d+)\. Which division sentence tells how many rows there are\?$/, ([s, c]) => exactlyOne((o) => o === `${s} ÷ ${c} = ${s / c}`)],
    [/^Which sentence does NOT tell about an array of (\d+) rows of (\d+)\?$/, ([r, c]) => exactlyOne((o) => !holds(o) || !numsOk(o, r, c))],
    [/^(\d+) ([\w ]+) are set out in (\d+) equal rows\. How many \2 are in each row\?$/, ([s, , r]) => is(s / r)],
    [/^(\w+) puts (\d+) ([\w ]+) in rows of (\d+)\. How many rows does \1 make\?$/, ([, s, , c]) => is(s / c)],
    [/^(\d+) ([\w ]+) are set out in (\d+) equal rows\. Which division sentence tells how many \2 are in each row\?$/, ([s, , r]) => exactlyOne((o) => o === `${s} ÷ ${r} = ${s / r}`)],
    [/^A hall has (\d+) seats in (\d+) equal rows\. One more row of the same size is added\. How many seats are there now\?$/, ([s, r]) => is(s + s / r)],
    [/^A wall has (\d+) rows of (\d+) tiles\. \w+ moves all the tiles into rows of (\d+)\. How many rows are there now\?$/, ([r, c, d]) => is((r * c) / d)],
    [/^(\w+) plants (\d+) trees in (\d+) equal rows\. (\w+) plants (\d+) trees in (\d+) equal rows\. How many more trees are in each of \1's rows than in each of \4's\?$/, ([, a, x, , b, y]) => is(a / x - b / y)],
    // ---- how many groups: repeated subtraction, stories, arrays, number lines ----
    [/^(.+) = 0\. How many times is (\d+) taken away\?$/, ([, n], [e]) => { const [s, ...rest] = e.split(" − ").map(N); expect(rest.every((x) => x === n) && s === n * rest.length).toBe(true); return is(rest.length); }],
    [/^(.+) = 0 shows a division\. Which division sentence is it\?$/, (_, [e]) => { const [s, ...rest] = e.split(" − ").map(N); expect(s).toBe(sum(rest)); return exactlyOne((o) => o === `${s} ÷ ${rest[0]} = ${rest.length}`); }],
    [/^(\w+) takes away (\d+) again and again, starting at (\d+)\. After (\d+) times, \1 has (\d+) left\. How many more times can \1 take away \2\?$/, ([, n, s, j, at]) => { expect(s - j * n).toBe(at); return is(at / n); }],
    [/^Which repeated subtraction finds (\d+) ÷ (\d+)\?$/, ([s, n]) => exactlyOne((o) => { const [l, r] = o.split(" = "), [a, ...rest] = l.split(" − ").map(N); return r === "0" && a === s && rest.length > 1 && rest.every((x) => x === n) && holds(o); })],
    [/^A bag has (\d+) nuts\. Each day \w+ eats (\d+) of them\. After how many days is the bag empty\?$/, ([s, n]) => is(s / n)],
    [/^(\w+) takes away (\d+) again and again from (\d+) until 0\. (\w+) takes away (\d+) again and again from \3 until 0\. How many more times does \1 take away than \4\?$/, ([, a, s, , b]) => is(s / a - s / b)],
    [/^(\d+) players are split into teams of (\d+)\. How many teams are there\?$/, ([s, n]) => is(s / n)],
    [/^(\d+) people take boats\. Each boat takes (\d+) people\. Which division finds how many boats are needed\?$/, ([s, n]) => exactlyOne((o) => o === `${s} ÷ ${n}`)],
    [/^A farm picks (\d+) crates of (\d+) pears\. The pears are packed into bags of (\d+)\. How many bags are filled\?$/, ([a, b, n]) => is((a * b) / n)],
    [/^A box has (\d+) eggs\. (\d+) eggs break\. The rest go into cartons of (\d+)\. How many cartons are filled\?$/, ([t, e, n]) => is((t - e) / n)],
    [/^(\d+) cards can go in packs of (\d+) or in packs of (\d+)\. How many more packs are there with packs of \2\?$/, ([s, a, b]) => is(s / a - s / b)],
    [/^A class has (\d+) boys and (\d+) girls\. They make teams of (\d+)\. How many teams are there\?$/, ([a, b, n]) => is((a + b) / n)],
    [/^This array has (\d+) (\w+), (\d+) in each row\. What is \1 ÷ \3\?$/, ([s, , c], [, t]) => { const a = arrOf(p); thingIs(p, t); expect([a.r * a.c, a.c]).toEqual([s, c]); return is(s / c); }],
    [/^You make an array for (\d+) ÷ (\d+) with \2 rows\. How many counters go in each row\?$/, ([s, r]) => is(s / r)],
    [/^Which array can be made with (\d+) counters in (\d+) equal rows\?$/, ([s, r]) => exactlyOne((o) => o === `${r} rows of ${s / r}`)],
    [/^An array for (\d+) ÷ (\d+) has \2 rows\. Which other division sentence does the same array show\?$/, ([s, r]) => exactlyOne((o) => o === `${s} ÷ ${s / r} = ${r}`)],
    [/^Can (\d+) counters make an array with (\d+) in each row\?$/, ([s, n]) => exactlyOne((o) => o === (s % n ? `No, ${s % n} left over` : `Yes, ${s / n} rows`))],
    [/^The jumps go from 0 to (\d+)\. What is \1 ÷ (\d+)\?$/, ([s, n]) => { const l = lineOf(p); expect([l.start, l.n, l.end, l.shown]).toEqual([0, n, s, true]); return is(s / n); }],
    [/^The jumps go back from (\d+) to 0\. What is \1 ÷ (\d+)\?$/, ([s, n]) => { const l = lineOf(p); expect([l.start, l.n, l.end]).toEqual([s, -n, 0]); return is(s / n); }],
    [/^On a number line, \w+ jumps back by (\d+) from (\d+)\. How many jumps reach 0\?$/, ([n, s]) => is(s / n)],
    [/^Which division sentence does the number line show\?$/, () => { const l = lineOf(p); expect(l.start).toBe(0); return exactlyOne((o) => o === `${l.end} ÷ ${l.n} = ${l.k}`); }],
    [/^\w+ jumps back by (\d+) from (\d+) and is at (\d+)\. How many more jumps reach 0\?$/, ([n, s, at]) => { const l = lineOf(p); expect([l.start, l.n, l.end]).toEqual([s, -n, at]); return is(at / n); }],
    [/^From 0 to (\d+) on a number line, how many more jumps of (\d+) are there than jumps of (\d+)\?$/, ([s, a, b]) => is(s / a - s / b)],
    // ---- Lesson 1-6: × and ÷ with a factor of at most 5 ----
    [/^One pack has (\d+) juice boxes\. How many juice boxes are in (\d+) packs\?$/, ([n, k]) => { expect(Math.min(n, k)).toBeLessThanOrEqual(5); return is(n * k); }],
    [/^(\d+) crayons are shared equally by (\d+) children\. How many crayons does each child get\?$/, ([s, k]) => { expect(Math.min(k, s / k)).toBeLessThanOrEqual(5); return is(s / k); }],
    [/^(\w+) puts (\d+) stickers on each page and uses (\d+) stickers\. How many pages does \1 fill\?$/, ([, n, s]) => { expect(Math.min(n, s / n)).toBeLessThanOrEqual(5); return is(s / n); }],
    [/^Each bag has (\d+) apples\. How many apples are in (\d+) bags\? Which shows how to solve it\?$/, ([m, f]) => exactlyOne((o) => o === `${f} × ${m}`)],
    [/^(\d+) apples are put equally into (\d+) bags\. How many apples are in each bag\? Which shows how to solve it\?$/, ([s, f]) => exactlyOne((o) => o === `${s} ÷ ${f}`)],
    [/^\w+ buys (\d+) packs of (\d+) pens and shares all the pens equally among (\d+) friends\. How many pens does each friend get\?$/, ([f, m, j]) => is((f * m) / j)],
    // ---- any blank ----
    [/(?:What number goes in the blank\? (.+)|^The number line shows (.+)\. What number goes in the blank\?)$/, (_, [a, b]) => {
      const eq = a ?? b, sols = Array.from({ length: 201 }, (_, x) => x).filter((x) => holds(fill(eq, x)));
      expect(sols.length, eq).toBe(1);
      if (b !== undefined) { const l = lineOf(p); expect(eq).toBe(`___ × ${l.n} = ${l.end}`); }
      return is(sols[0]);
    }],
  ];
  for (const [re, f] of R) {
    const m = re.exec(Q);
    if (m) return f(m.slice(1).map((x) => (x === undefined ? NaN : N(x))), m.slice(1));
  }
  return null;
}
/** The one number that makes an equation with ___ true (0 to 230), or null. */
const solve = (eq: string) => { const s = Array.from({ length: 231 }, (_, x) => x).filter((x) => holds(fill(eq, x))); return s.length === 1 ? s[0] : null; };
/** The stories of m groups of f in Lesson 2-5. */
const STORY2: [RegExp, number][] = [[/^Each child in \w+'s group has 1 lunch box\. There are (\d+) children\. /, 1], [/^A pair of mittens is 2 mittens\. \w+ has (\d+) pairs\. /, 2],
  [/^A star has 5 points\. \w+ draws (\d+) stars\. /, 5], [/^A tray holds 9 muffins\. \w+ bakes (\d+) full trays\. /, 9], [/^A pack holds 10 markers\. \w+ buys (\d+) packs\. /, 10]];

/** Topic 2: Multiplication Facts: Use Patterns. */
function checkT2(q: Question): boolean | null {
  const opts = [q.answer, ...q.wrong.map((w) => w.option)], p = q.pic as CountPic | undefined, Q = q.question;
  const exactlyOne = (ok: (o: string) => boolean) => { expect(opts.filter(ok), Q).toEqual([q.answer]); return true; };
  const is = (n: number) => { expect(Number.isInteger(n) && n >= 0 && n <= 230, `${Q}: ${n}`).toBe(true); return exactlyOne((o) => /^\d+$/.test(o) && N(o) === n); };
  const isNum = (o: string) => /^\d+$/.test(o);
  for (const [re, f] of STORY2) {
    const m = re.exec(Q);
    if (!m) continue;
    const k = N(m[1]), rest = Q.slice(m[0].length);
    if (/^How many [\w ]+ are there in all\?$/.test(rest)) return is(k * f);
    if (/^Which multiplication finds how many [\w ]+ there are\?$/.test(rest)) return exactlyOne((o) => o === `${k} × ${f}`);
    return null;
  }
  const R: [RegExp, (m: number[], w: string[]) => boolean][] = [
    // ---- 2s, 5s, 9s and 10s ----
    [/^There are (\d+) trays with 2 (\w+) on each\. What is \1 × 2\?$/, ([k], [, t]) => { const g = grpOf(p); thingIs(p, t); expect([g.k, g.n, g.equal]).toEqual([k, 2, true]); return is(2 * k); }],
    [/^What is 2 × (\d+)\? Think of the double of \1\.$/, ([n]) => is(2 * n)],
    [/^Which number can be (\d+) × a number from 1 to 10\?$/, ([f]) => exactlyOne((o) => isNum(o) && N(o) % f === 0 && N(o) / f >= 1 && N(o) / f <= 10)],
    [/^Socks come in pairs\. (\w+) has (\d+) pairs of socks\. How many socks does \1 have\?$/, ([, n]) => is(2 * n)],
    [/^A bike has 2 wheels\. There are (\d+) bikes in the yard, and (\d+) of them ride away\. How many wheels are still in the yard\?$/, ([k, j]) => is(2 * (k - j))],
    [/^The array has (\d+) rows of (\d+) (\w+)\. What is \1 × \2\?$/, ([r, c], [, , t]) => { const a = arrOf(p); thingIs(p, t); expect([a.r, a.c, a.cover]).toEqual([r, c, 0]); return is(r * c); }],
    [/^On a clock, the minute hand takes 5 minutes to go from one number to the next\. How many minutes does it take from the 12 to the (\d+)\?$/, ([k]) => { expect(k).toBeLessThan(12); return is(5 * k); }],
    [/^Use 10 × (\d+) = (\d+) to find 5 × \1\.$/, ([a, b]) => { expect(b).toBe(10 * a); return is(5 * a); }],
    [/^A nickel is 5 cents\. (\w+) has (\d+) nickels and spends (\d+) of them\. How many cents does \1 have left\?$/, ([, k, j]) => is(5 * (k - j))],
    [/^10 × (\d+) = (\d+)\. 9 × \1 is one group of \1 less\. What is 9 × \1\?$/, ([k, t]) => { expect(t).toBe(10 * k); return is(9 * k); }],
    [/^Find the product: (\d+) × (\d+)$/, ([a, b]) => is(a * b)],
    [/^Tickets cost 9 dollars each\. (\w+) buys (\d+) tickets and pays with 100 dollars\. How many dollars does \1 get back\?$/, ([, k]) => is(100 - 9 * k)],
    [/^Crayons come in boxes of 10\. (\w+) buys (\d+) boxes\. How many crayons does \1 buy\?$/, ([, k]) => is(10 * k)],
    [/^A dime is 10 cents and a penny is 1 cent\. (\w+) has (\d+) dimes and (\d+) pennies\. How many cents does \1 have\?$/, ([, k, j]) => is(10 * k + j)],
    [/^How much more is 10 × (\d+) than 9 × \1\?$/, ([k]) => is(k)],
    // ---- skip-counting ----
    [/^Skip-count by (\d+)s: (\d+), (\d+), (\d+), ___\. What number comes next\?$/, ([f, a, b, c]) => { expect([b - a, c - b]).toEqual([f, f]); return is(c + f); }],
    [/^Count by (\d+)s, starting at \1\. What is the (\d+)th number you say\?$/, ([f, k]) => is(f * k)],
    [/^What number is missing\? (\d+), (\d+), ___, (\d+)$/, ([a, b, c]) => { const f = b - a; expect(c - a).toBe(3 * f); return is(a + 2 * f); }],
    [/^Count back by (\d+)s: (\d+), (\d+), (\d+), ___\. What number comes next\?$/, ([f, a, b, c]) => { expect([a - b, b - c]).toEqual([f, f]); return is(c - f); }],
    [/^Which number do you say when you count by 2s from 0, and also when you count by 5s from 0\?$/, () => exactlyOne((o) => isNum(o) && N(o) % 10 === 0)],
    [/^Start at (\d+) and count on by (\d+)s\. Say (\d+) more numbers\. What is the last number you say\?$/, ([a, f, k]) => { expect(a % f).toBe(0); return is(a + k * f); }],
    // ---- 0 and 1 ----
    [/^Each tray has 1 (\w+)\. Which multiplication sentence tells how many (\w+) there are\?$/, (_, [, t]) => { const g = grpOf(p); thingIs(p, t); expect([g.equal, g.n]).toEqual([true, 1]); return exactlyOne((o) => o === `${g.k} × 1 = ${g.k}`); }],
    [/^The trays are empty\. Which multiplication sentence tells how many (\w+) are on them\?$/, (_, [t]) => { const g = grpOf(p); thingIs(p, t); expect([g.equal, g.n]).toEqual([true, 0]); return exactlyOne((o) => o === `${g.k} × 0 = 0`); }],
    [/^There is 1 tray with (\d+) (\w+)\. What is 1 × \1\?$/, ([n], [, t]) => { const g = grpOf(p); thingIs(p, t); expect([g.k, g.n]).toEqual([1, n]); return is(n); }],
    [/^(\d+) children each have 1 kite\. Which multiplication tells how many kites there are\?$/, ([k]) => exactlyOne((o) => o === `${k} × 1`)],
    [/^Some trays hold 1 (\w+) and some are empty\. Which number sentence tells how many (\w+) there are\?$/, (_, [, t]) => {
      const g = grpOf(p); thingIs(p, t); const a = g.sizes.filter((z) => z === 1).length, b = g.sizes.filter((z) => z === 0).length; expect(a + b).toBe(g.k);
      return exactlyOne((o) => o === `${a} × 1 + ${b} × 0 = ${a}`);
    }],
    [/^(\w+) has (\d+) boxes\. (\d+) boxes hold 1 ball each, and the other boxes are empty\. How many balls are in the boxes\?$/, ([, k, j]) => { expect(j).toBeLessThan(k); return is(j); }],
    [/^What is the product of (\d+) and 1\?$/, ([n]) => is(n)],
    [/^Which product is 0\?$/, () => exactlyOne((o) => val(o) === 0)],
    [/^What is (\d+ × \d+ \+ \d+ × \d+)\?$/, (_, [e]) => is(val(e))],
    [/^(\w+) says (.+)\. (\w+) says (.+)\. Who is right\?$/, (_, [a, s1, b, s2]) => { expect(holds(s1) !== holds(s2), Q).toBe(true); return exactlyOne((o) => o === (holds(s1) ? a : b)); }],
    [/^Which words complete the sentence\? (\d+) × 1 = \1, so any number times 1 is ___\.$/, () => exactlyOne((o) => o === "the same number")],
    [/^Which words complete the sentence\? (\d+) × 0 = 0, so any number times 0 is ___\.$/, () => exactlyOne((o) => o === "0")],
    [/^(\w+) has (\d+) boxes with 1 marble in each\. Complete the sentence: \2 × 1 = ___ marbles\.$/, ([, k]) => is(k)],
    [/^\w+ has (\d+) empty jars and (\d+) jars with 1 cookie in each\. Complete the sentence: the empty jars hold \1 × 0 = ___ cookies, and the other jars hold \2 × 1 = ___ cookies\.$/, ([, b]) => exactlyOne((o) => o === `0 and ${b}`)],
    [/^Complete the sentence: (\d+) × ([01]) = (\d+) because ___\.$/, ([n, f, s]) => { expect(s).toBe(n * f); return exactlyOne((o) => o === (f ? `${n} groups of 1 make ${n}` : `${n} groups of 0 have nothing in them`)); }],
    // ---- missing factors ----
    [/^(?:Find the missing factor|Complete the sentence): (.+)$/, (_, [eq]) => { expect(eq).toContain("___"); const x = solve(eq); expect(x, eq).not.toBeNull(); return is(x!); }],
    [/^\w+ has (\d+) cents in (pennies|nickels|dimes)\. A (penny|nickel|dime) is (\d+) cents?\. How many \2 does \w+ have\?$/, ([p, , , v]) => { expect(v).toBe({ penny: 1, nickel: 5, dime: 10 }[/A (\w+) is/.exec(Q)![1]]); return is(p / v); }],
    [/^\w+ has (\d+) socks\. Socks come in pairs of 2\. How many pairs does \w+ have\?$/, ([p]) => is(p / 2)],
    [/^(\d+) players make teams of 9\. How many teams are there\?$/, ([p]) => is(p / 9)],
    [/^Which has (\d+) as its missing factor\?$/, ([m]) => exactlyOne((o) => solve(o) === m)],
    [/^The same number goes in both blanks\. What is it\? (.+) and (.+)$/, (_, [a, b]) => { const x = solve(a); expect(solve(b)).toBe(x); return is(x!); }],
    [/^Find the missing factor in (.+)\. Then multiply it by (\d+)\. What number do you get\?$/, ([, g], [eq]) => is(solve(eq)! * g)],
    // ---- mixed facts ----
    [/^(\d+) × (\d+) = (\d+)\. Which fact has the same product\?$/, ([a, b, s]) => { expect(s).toBe(a * b); return exactlyOne((o) => o.includes("×") && val(o) === s); }],
    [/^Which number is NOT a product of (\d+) and a number from 0 to 10\?$/, ([f]) => exactlyOne((o) => isNum(o) && (N(o) % f !== 0 || N(o) / f > 10))],
    [/^Which product is the greatest\?$/, () => { const v = opts.map(val); return exactlyOne((o) => val(o) === Math.max(...v)); }],
    [/^Which (?:9s fact|number sentence) is true\?$/, () => exactlyOne(holds)],
    // ---- stories ----
    [/^\w+ has (\d+) mittens\. How many pairs of mittens is that\?$/, ([p]) => is(p / 2)],
    [/^\w+ draws stars with 5 points each, (\d+) points in all\. How many stars does \w+ draw\?$/, ([p]) => is(p / 5)],
    [/^\w+ bakes (\d+) muffins on trays of 9\. How many trays does \w+ fill\?$/, ([p]) => is(p / 9)],
    [/^\w+ buys (\d+) markers in packs of 10\. How many packs does \w+ buy\?$/, ([p]) => is(p / 10)],
    [/^\w+ has (\d+) dollars and buys (\d+) books for (\d+) dollars each\. How many dollars are left\?$/, ([b, m, f]) => is(b - m * f)],
    [/^\w+ buys (\d+) packs of (\d+) pens and (\d+) packs of (\d+) pens\. How many pens does \w+ buy\?$/, ([a, f, b, g]) => is(a * f + b * g)],
    [/^(\w+) has (\d+) dimes\. (\w+) has (\d+) nickels\. How many more cents does \1 have than \3\?$/, ([, a, , b]) => is(10 * a - 5 * b)],
    // ---- models, one factor at most 5 ----
    [/^\w+ puts (\d+) marbles in each of (\d+) bags\. Which equation models the story\?$/, ([n, k]) => { expect(Math.min(n, k)).toBeLessThanOrEqual(5); return exactlyOne((o) => o === `${k} × ${n} = ?`); }],
    [/^(\d+) trays hold (\d+) (\w+) each\. Use the picture as a model\. How many \3 are there\?$/, ([k, n], [, , t]) => { const g = grpOf(p); thingIs(p, t); expect([g.k, g.n, g.equal]).toEqual([k, n, true]); expect(Math.min(k, n)).toBeLessThanOrEqual(5); return is(k * n); }],
    [/^A class sets out (\d+) rows of (\d+) chairs\. Which number sentence models it and tells how many chairs there are\?$/, ([r, c]) => { expect(Math.min(r, c)).toBeLessThanOrEqual(5); return exactlyOne((o) => o === `${r} × ${c} = ${r * c}`); }],
    [/^\w+ has (\d+) stickers and puts them in (\d+) equal rows\. Which equation models how many stickers go in each row\?$/, ([s, k]) => { expect(s % k).toBe(0); expect(Math.min(k, s / k)).toBeLessThanOrEqual(5); return exactlyOne((o) => o === `${k} × ? = ${s}`); }],
    [/^(\w+) has (\d+) bags with (\d+) marbles in each\. \1 gives (\d+) marbles to a friend\. How many marbles does \1 have now\?$/, ([, k, n, j]) => { expect(Math.min(k, n)).toBeLessThanOrEqual(5); return is(k * n - j); }],
    [/^\w+ reads (\d+) pages a day for (\d+) days\. \w+ reads (\d+) pages a day for (\d+) days\. How many pages do they read in all\?$/, ([n, a, m, b]) => { expect(Math.max(Math.min(n, a), Math.min(m, b))).toBeLessThanOrEqual(5); return is(n * a + m * b); }],
  ];
  for (const [re, f] of R) {
    const m = re.exec(Q);
    if (m) return f(m.slice(1).map((x) => (x === undefined ? NaN : N(x))), m.slice(1));
  }
  return null;
}
/** Topic 3: Apply Properties: Multiplication Facts for 3, 4, 6, 7, 8. */
function checkT3(q: Question): boolean | null {
  const opts = [q.answer, ...q.wrong.map((w) => w.option)], p = q.pic as CountPic | undefined, Q = q.question;
  const exactlyOne = (ok: (o: string) => boolean) => { expect(opts.filter(ok), Q).toEqual([q.answer]); return true; };
  const is = (n: number) => { expect(Number.isInteger(n) && n >= 0 && n <= 230, `${Q}: ${n}`).toBe(true); return exactlyOne((o) => /^\d+$/.test(o) && N(o) === n); };
  const isNum = (o: string) => /^\d+$/.test(o);
  const missing = (eq: string) => { expect(eq.split("___").length, Q).toBe(2); return exactlyOne((o) => isNum(o) && holds(fill(eq, N(o)))); };
  const arrIs = (r: number, c: number, t: string, cover = 0) => { const a = arrOf(p); thingIs(p, t); expect([a.r, a.c, a.cover]).toEqual([r, c, cover]); };
  const grid = () => { const a = arrOf(p); expect(a.t).toBe("square"); return a; };
  const fact = (o: string) => /^\d+ × \d+$/.test(o);
  const R: [RegExp, (m: number[], w: string[]) => boolean][] = [
    // ---- 3-1: the distributive property ----
    [/^The array has (\d+) rows of (\d+) (\w+)\. Find the missing factor: (.+)$/, ([r, c], [, , t, eq]) => { arrIs(r, c, t); expect(eq.startsWith(`${r} × ${c} = `)).toBe(true); return missing(eq); }],
    [/^Find the missing factor: (.+)$/, (_, [eq]) => missing(eq)],
    [/^The array has (\d+) rows of (\d+) (\w+)\. Split it into (\d+) rows? and (\d+) rows?\. How many \3 are there\?$/, ([r, c, , a, b], [, , t]) => { arrIs(r, c, t); expect(a + b).toBe(r); return is(r * c); }],
    [/^Which shows a way to break apart (\d+) × (\d+)\?$/, ([f, n]) => exactlyOne((o) => { const m = /^(\d+) × (\d+) \+ (\d+) × (\d+)$/.exec(o); return !!m && N(m[2]) === n && N(m[4]) === n && N(m[1]) + N(m[3]) === f; })],
    [/^Use (\d+) × (\d+) \+ (\d+) × \2 to find (\d+) × \2\. What is \4 × \2\?$/, ([a, n, b, f]) => { expect(a + b).toBe(f); return is(f * n); }],
    [/^What is (\d+) × (\d+) \+ (\d+) × (\d+)\?$/, ([a, b, c, d]) => is(a * b + c * d)],
    [/^What is (\d+) × (\d+) − (\d+) × (\d+)\?$/, ([a, b, c, d]) => is(a * b - c * d)],
    [/^Break apart (\d+) as 10 and (\d+) to find (\d+) × \1\. What is \3 × \1\?$/, ([n, o, f]) => { expect(n - 10).toBe(o); return is(f * n); }],
    [/^(\w+) reads (\d+) pages each day\. \1 reads for (\d+) days one week and (\d+) days the next\. How many pages does \1 read\?$/, ([, p, a, b]) => is(p * (a + b))],
    // ---- one factor at a time ----
    [/^The array has (\d+) rows of (\d+) (\w+)\. Think of (\d+) rows? and (\d+) rows?\. What is \1 × \2\?$/, ([r, c, , a, b], [, , t]) => { arrIs(r, c, t); expect(a + b).toBe(r); return is(r * c); }],
    [/^The array has (\d+) rows of (\d+) (\w+)\. Each row is (\d+) \3 and (\d+) \3\. What is \1 × \2\?$/, ([r, c, , a, b], [, , t]) => { arrIs(r, c, t); expect(a + b).toBe(c); return is(r * c); }],
    [/^An? \w+ has (\d+) (\w+)\. How many \2 do (\d+) \w+ have\?$/, ([f, , k]) => is(f * k)],
    [/^A week has 7 days\. How many days are in (\d+) weeks\?$/, ([k]) => is(7 * k)],
    [/^(\d+) × (\d+) = (\d+)\. Use it to find (\d+) × \2\.$/, ([g, m, s, f]) => { expect(s).toBe(g * m); return is(f * m); }],
    [/^5 × (\d+) = (\d+) and 2 × \1 = (\d+)\. Use them to find 7 × \1\.$/, ([m, a, b]) => { expect([a, b]).toEqual([5 * m, 2 * m]); return is(7 * m); }],
    [/^An? (\w+) has (\d+) (\w+) and a (\w+) has (\d+)\. How many \3 do (\d+) \w+ and (\d+) \w+ have\?$/, ([, f, , , g, a, b]) => is(a * f + b * g)],
    [/^Each table has 4 chairs\. There are (\d+) tables, and (\d+) chairs are empty\. How many children sit at the tables\?$/, ([k, j]) => is(4 * k - j)],
    [/^A box holds 6 eggs\. \w+ has (\d+) full boxes and uses (\d+) eggs\. How many eggs are left\?$/, ([k, j]) => is(6 * k - j)],
    [/^\w+ saves 7 dollars each week for (\d+) weeks, then spends (\d+) dollars\. How many dollars are left\?$/, ([k, j]) => is(7 * k - j)],
    [/^You know (\d+) × (\d+) = (\d+)\. What is \1 × (\d+)\?$/, ([f, m, s, n]) => { expect([s, Math.abs(n - m)]).toEqual([f * m, 1]); return is(f * n); }],
    // ---- facts ----
    [/^Multiply: (\d+) × (\d+) = ___$/, ([a, b]) => is(a * b)],
    [/^(\d+) trays hold (\d+) (\w+) each\. What is \1 × \2\?$/, ([k, n], [, , t]) => { const g = grpOf(p); thingIs(p, t); expect([g.k, g.n, g.equal]).toEqual([k, n, true]); return is(k * n); }],
    [/^What number is missing\? (\d+) × (\d+) = (\d+), \1 × (\d+) = ___, \1 × (\d+) = (\d+)$/, ([f, a, pa, m, b, pb]) => { expect([pa, pb, m - a, b - m]).toEqual([f * a, f * b, 1, 1]); return is(f * m); }],
    [/^(\d+) × (\d+) = (\d+)\. Which other fact also has a product of \3\?$/, ([a, b, s]) => { expect(s).toBe(a * b); return exactlyOne((o) => fact(o) && val(o) === s && bag(o.split(" × ").map(N)) !== bag([a, b])); }],
    [/^How many more stickers are on (\d+) sheets of (\d+) than on (\d+) sheets of (\d+)\?$/, ([a, n, b, m]) => is(a * n - b * m)],
    [/^\w+ buys (\d+) packs of (\d+) pens, then gives (\d+) pens to each of (\d+) friends\. How many pens does \w+ have left\?$/, ([a, n, g, k]) => is(a * n - g * k)],
    [/^A box holds (\d+) crayons\. \w+ has (\d+) boxes and \w+ has (\d+) boxes\. How many more crayons does \w+ have than \w+\?$/, ([f, a, b]) => is(f * (a - b))],
    [/^In a multiplication table, what number is where the row for (\d+) meets the column for (\d+)\?$/, ([a, b]) => is(a * b)],
    // ---- true or false ----
    [/^True or false\? (\d+) × (\d+) = (\d+)$/, ([a, b, s]) => exactlyOne((o) => o === (a * b === s ? "True" : `False, it is ${a * b}`))],
    [/^Which number sentence is (true|false)\?/, (_, [w]) => exactlyOne((o) => holds(o) === (w === "true"))],
    [/^Three of these facts are true\. Which fact is false\?$/, () => exactlyOne((o) => !holds(o))],
    [/^Which comparison is true\?$/, () => exactlyOne((o) => /[<>]/.test(o) && holds(o))],
    // ---- sorting ----
    [/^Which fact belongs in the box "Product is (\d+)"\?$/, ([s]) => exactlyOne((o) => fact(o) && val(o) === s)],
    [/^Three facts belong in the box "More than (\d+)"\. Which fact does not\?$/, ([t]) => { expect(opts.every((o) => fact(o) && val(o) !== t)).toBe(true); return exactlyOne((o) => val(o) < t); }],
    [/^Which fact belongs in the box "From (\d+) to (\d+)"\?$/, ([lo, hi]) => exactlyOne((o) => fact(o) && val(o) >= lo && val(o) <= hi)],
    [/^Put the facts in order from the least product to the greatest\. Which fact comes first\?$/, () => { const m = Math.min(...opts.map(val)); return exactlyOne((o) => val(o) === m); }],
    [/^Which fact belongs in the box "Odd product"\?$/, () => exactlyOne((o) => fact(o) && val(o) % 2 === 1)],
    [/^How many of these facts have a product of (\d+)\? (.+)$/, ([s], [, l]) => { const f = l.split(", "); expect(f.every(fact)).toBe(true); return is(f.filter((o) => val(o) === s).length); }],
    // ---- missing factors ----
    [/^\w+ puts (\d+) cards in (\d+) equal rows\. How many cards are in each row\?$/, ([s, f]) => { expect(s % f).toBe(0); return is(s / f); }],
    [/^Tickets cost (\d+) dollars each\. (\w+) has (\d+) dollars and keeps (\d+) of them\. \2 spends the rest on tickets\. How many tickets does \2 buy\?$/, ([f, , t, k]) => { expect((t - k) % f).toBe(0); return is((t - k) / f); }],
    // ---- three factors ----
    [/^Which is equal to (.+)\?$/, (_, [e]) => exactlyOne((o) => val(o) === val(e))],
    [/^Which is NOT equal to (.+)\?$/, (_, [e]) => exactlyOne((o) => val(o) !== val(e))],
    [/^What is (\d+) × (\d+) × (\d+)\?( Multiply (\d+) × (\d+) first\.)?$/, ([a, b, c, , x, y]) => { if (!Number.isNaN(x)) expect(bag([x, y])).toBe(bag([a, c])); return is(a * b * c); }],
    [/^What is (\d+) × \((\d+) × (\d+)\)\?$/, ([a, b, c]) => is(a * b * c)],
    [/^Which product is the greatest\?$/, () => { const m = Math.max(...opts.map(val)); return exactlyOne((o) => val(o) === m); }],
    [/^There are (\d+) shelves\. Each shelf has (\d+) boxes, and each box has (\d+) cups\. How many cups are there\?$/, ([a, b, c]) => is(a * b * c)],
    [/^\w+ buys (\d+) packs of stickers\. Each pack has (\d+) rows of (\d+) stickers\. How many stickers does \w+ buy\?$/, ([a, b, c]) => is(a * b * c)],
    [/^A bus has (\d+) rows\. Each row has 2 seats on each side of the aisle\. How many seats are on the bus\?$/, ([r]) => is(4 * r)],
    [/^\w+ has (\d+) bags\. Each bag has (\d+) boxes of (\d+) crayons\. Which expression finds how many crayons there are\?$/, ([a, b, c]) => exactlyOne((o) => val(o) === a * b * c)],
    [/^A crate holds (\d+) boxes of (\d+) apples\. \w+ has (\d+) crates, and (\d+) apples are bad\. How many good apples are there\?$/, ([a, b, k, j]) => is(k * a * b - j)],
    [/^\w+ packs (\d+) muffins in boxes\. Each box has (\d+) rows of (\d+) muffins\. How many boxes does \w+ fill\?$/, ([s, a, b]) => { expect(s % (a * b)).toBe(0); return is(s / (a * b)); }],
    // ---- grids ----
    [/^Count the rows and the squares in each row\. How many squares are in the grid\?$/, () => { const g = grid(); expect(g.cover).toBe(0); return is(g.r * g.c); }],
    [/^Which multiplication sentence does the grid show\?$/, () => { const g = grid(); return exactlyOne((o) => o === `${g.r} × ${g.c} = ${g.r * g.c}` || o === `${g.c} × ${g.r} = ${g.r * g.c}`); }],
    [/^The grid has (\d+) rows of squares\. Some rows are under a card\. How many squares are in the whole grid\?$/, ([r]) => { const g = grid(); expect([g.r, g.cover > 0 && g.cover < r]).toEqual([r, true]); return is(g.r * g.c); }],
    [/^The grid has (\d+) rows of (\d+) squares\. One more row is added\. How many squares are there now\?$/, ([r, c]) => { const g = grid(); expect([g.r, g.c, g.cover]).toEqual([r, c, 0]); return is((r + 1) * c); }],
    [/^The grid has (\d+) rows of (\d+) squares\. Split it into (\d+) rows and (\d+) rows?\. How many squares are in the grid\?$/, ([r, c, a, b]) => { const g = grid(); expect([g.r, g.c, a + b]).toEqual([r, c, r]); return is(r * c); }],
    [/^The grid has (\d+) squares, (\d+) in each row\. Some rows are under a card\. How many rows does the grid have\?$/, ([s, c]) => { const g = grid(); expect([g.c, g.r * g.c, g.cover > 0]).toEqual([c, s, true]); return is(s / c); }],
  ];
  for (const [re, f] of R) {
    const m = re.exec(Q);
    if (m) return f(m.slice(1).map((x) => (x === undefined ? NaN : N(x))), m.slice(1));
  }
  return null;
}
/** Topic 4: Use Multiplication to Divide: Division Facts. */
const nums = (o: string) => (o.match(/\d+/g) ?? []).map(N);
const CTX4: [RegExp, number][] = [
  [/^Each vase holds 1 flower\. How many vases do (\d+) flowers fill\?$/, 1], [/^Socks come in pairs of 2\. How many pairs do (\d+) socks make\?$/, 2],
  [/^A tricycle has 3 wheels\. The tricycles in a park have (\d+) wheels in all\. How many tricycles are there\?$/, 3],
  [/^A car has 4 wheels\. The cars in a lot have (\d+) wheels in all\. How many cars are there\?$/, 4],
  [/^A star has 5 points\. The stars on a card have (\d+) points in all\. How many stars are on the card\?$/, 5],
  [/^A box holds 6 eggs\. How many boxes do (\d+) eggs fill\?$/, 6], [/^A week has 7 days\. How many weeks are in (\d+) days\?$/, 7],
  [/^A spider has 8 legs\. The spiders in a web have (\d+) legs in all\. How many spiders are there\?$/, 8],
  [/^A baseball team has 9 players\. How many teams do (\d+) players make\?$/, 9], [/^A dime is worth 10 cents\. How many dimes make (\d+) cents\?$/, 10],
  [/^A box holds 12 eggs\. A farm packs (\d+) eggs into full boxes\. How many boxes does it fill\?$/, 12], [/^A soccer team has 11 players\. (\d+) players make full teams\. How many teams are there\?$/, 11],
];
function checkT4(q: Question): boolean | null {
  const opts = [q.answer, ...q.wrong.map((w) => w.option)], p = q.pic as CountPic | undefined, Q = q.question;
  const exactlyOne = (ok: (o: string) => boolean) => { expect(opts.filter(ok), Q).toEqual([q.answer]); return true; };
  const is = (n: number) => { expect(Number.isInteger(n) && n >= 0 && n <= 230, `${Q}: ${n}`).toBe(true); return exactlyOne((o) => /^\d+$/.test(o) && N(o) === n); };
  const isNum = (o: string) => /^\d+$/.test(o);
  const missing = (eq: string) => { expect(eq.split("___").length, Q).toBe(2); return exactlyOne((o) => isNum(o) && holds(fill(eq, N(o)))); };
  const divf = (o: string) => /^\d+ ÷ \d+$/.test(o) && Number.isInteger(val(o));
  const arrIs = (r: number, c: number, t: string) => { const a = arrOf(p); thingIs(p, t); expect([a.r, a.c, a.cover]).toEqual([r, c, 0]); };
  const grpIs = (k: number, n: number, t: string) => { const g = grpOf(p); thingIs(p, t); expect([g.k, g.n, g.equal, g.loose]).toEqual([k, n, true, 0]); };
  const famOf = (o: string, l: number[]) => holds(o) && bag(nums(o)) === bag(l);
  const name = (op: string, i: number) => (i === 2 ? { "+": "the sum", "−": "the difference", "×": "the product", "÷": "the quotient" }[op] : op === "+" ? "an addend" : op === "×" ? "a factor" : i === 0 ? "the dividend" : "the divisor");
  const oddCount = (a: number, b: number, f = 1) => Array.from({ length: b - a + 1 }, (_, i) => (a + i) * f).filter((x) => x % 2 === 1).length;
  for (const [re, d] of CTX4) { const m = re.exec(Q); if (m) { expect(N(m[1]) % d).toBe(0); return is(N(m[1]) / d); } }
  const R: [RegExp, (m: number[], w: string[]) => boolean][] = [
    // ---- 4-1 ----
    [/^The array shows (\d+) × (\d+) = (\d+)\. What is \3 ÷ \1\?$/, ([r, c, s]) => { expect(r * c).toBe(s); expect(arrOf(p).r).toBe(r); expect(arrOf(p).c).toBe(c); return is(c); }],
    [/^The array has (\d+) (\w+) in (\d+) equal rows\. Which multiplication fact helps you find \1 ÷ \3\?$/, ([s, , r], [, t]) => { arrIs(r, s / r, t); return exactlyOne((o) => o.includes("×") && famOf(o, [r, s / r, s])); }],
    [/^The array shows (\d+) × (\d+) = (\d+)\. Which division fact uses the same three numbers\?$/, ([r, c, s]) => { expect([arrOf(p).r, arrOf(p).c, r * c]).toEqual([r, c, s]); return exactlyOne((o) => o.includes("÷") && famOf(o, [r, c, s])); }],
    [/^The array has (\d+) rows and (\d+) (\w+)\. \1 × ___ = \2\. How many \3 are in each row\?$/, ([r, s], [, , t]) => { arrIs(r, s / r, t); return is(s / r); }],
    [/^\w+ makes an array of (\d+) rows of (\d+) cubes\. (\w+) uses the same cubes to make \2 equal rows\. How many cubes are in each of \3's rows\?$/, ([r, c]) => is((r * c) / c)],
    [/^An array has (\d+) columns and (\d+) \w+\. How many rows does it have\?$/, ([c, s]) => is(s / c)],
    [/^(\d+) × (\d+) = (\d+)\. What is \3 ÷ \1\?$/, ([a, b, s]) => { expect(a * b).toBe(s); return is(b); }],
    [/^(\d+) ÷ (\d+) = (\d+)\. Which multiplication fact goes with it\?$/, ([s, d, x]) => { expect(d * x).toBe(s); return exactlyOne((o) => o.includes("×") && famOf(o, [s, d, x])); }],
    [/^Which fact is NOT in the fact family of (\d+), (\d+) and (\d+)\?$/, ([a, b, s]) => { expect(a * b).toBe(s); return exactlyOne((o) => !famOf(o, [a, b, s])); }],
    [/^___ × (\d+) = (\d+)\. What is \2 ÷ \1\?$/, ([b, s]) => is(s / b)],
    [/^You know (\d+) × (\d+) = (\d+)\. What is \3 ÷ \1 \+ \3 ÷ \2\?$/, ([a, b, s]) => { expect(a * b).toBe(s); return is(a + b); }],
    [/^Complete the fact family: (\d+) × (\d+) = (\d+), \2 × \1 = \3, \3 ÷ \1 = \2, \3 ÷ ___ = \1$/, ([a, b, s]) => { expect(a * b).toBe(s); return is(b); }],
    [/^Which division fact is in the same fact family as (\d+) × (\d+) = (\d+)\?$/, ([a, b, s]) => exactlyOne((o) => o.includes("÷") && famOf(o, [a, b, s]))],
    [/^Which numbers make a fact family with only two facts\?$/, () => { const l = opts.map((o) => /^(\d+), (\d+) and (\d+)$/.exec(o)!.slice(1).map(N)); expect(l.every(([x, y, z]) => x * y === z)).toBe(true); return exactlyOne((o) => { const [x, y] = nums(o); return x === y; }); }],
    [/^Which multiplication fact helps you find (\d+) ÷ (\d+)\?$/, ([s, d]) => exactlyOne((o) => !!factors(o) && holds(o) && bag(factors(o)!) === bag([d, s / d]))],
    [/^What number goes in both blanks\? (\d+) ÷ ___ = (\d+) and ___ × \2 = \1$/, ([s, x]) => is(s / x)],
    [/^\w+ says (\d+) ÷ (\d+) = (\d+), because \2 × \3 = \1\. The multiplication is wrong\. What is \1 ÷ \2\?$/, ([s, d, x]) => { expect(d * x).not.toBe(s); return is(s / d); }],
    [/^(\d+) trays hold (\d+) (\w+) each: \1 × \2 = (\d+)\. What is \4 ÷ \1\?$/, ([k, n, , s], [, , t]) => { grpIs(k, n, t); expect(k * n).toBe(s); return is(n); }],
    [/^(\d+) \w+ are put in groups of (\d+)\. Think ___ × \2 = \1\. How many groups are there\?$/, ([s, n]) => is(s / n)],
    [/^There are (\d+) trays with (\d+) (\w+) on each\. All the \3 are shared equally on \2 trays\. How many \3 are on each tray now\?$/, ([k, n], [, , t]) => { grpIs(k, n, t); return is((k * n) / n); }],
    [/^(\d+) groups of ___ make (\d+)\. What is \2 ÷ \1\?$/, ([k, s]) => is(s / k)],
    [/^(\d+) \w+ are on trays, (\d+) on each tray\. One tray is taken away\. How many trays are left\?$/, ([s, n]) => is(s / n - 1)],
    [/^\w+ puts (\d+) (\w+) in groups of (\d+)\. \w+ puts \1 \2 into \3 equal groups\. How many \2 are in each of \w+'s groups\?$/, ([s, , d]) => is(s / d)],
    // ---- dividing by one number ----
    [/^Divide: (\d+) ÷ (\d+) = ___$/, ([s, d]) => is(s / d)],
    [/^Think: (\d+) × ___ = (\d+)\. What is \2 ÷ \1\?$/, ([d, s]) => is(s / d)],
    [/^You know (\d+) ÷ (\d+) = (\d+)\. What is (\d+) ÷ \2\?$/, ([s, d, x, s2]) => { expect([d * x, Math.abs(s2 - s)]).toEqual([s, d]); return is(s2 / d); }],
    [/^(\d+) cards are shared equally among (\d+) children\. Then each child gives (\d+) cards to a friend\. How many cards does each child have now\?$/, ([s, d, k]) => is(s / d - k)],
    [/^Find the missing number: (.+)$/, (_, [eq]) => missing(eq)],
    [/^What is ([\d ×÷+−()]+)\?$/, (_, [e]) => is(val(e))],
    // ---- true or false ----
    [/^True or false\? (\d+) ([×÷]) (\d+) = (\d+)$/, ([a, , b, x], [, op]) => { const v = op === "×" ? a * b : a / b; return exactlyOne((o) => o === (v === x ? "True" : `False, it is ${v}`)); }],
    [/^Three of these facts are true\. Which fact is false\?$/, () => exactlyOne((o) => !holds(o))],
    [/^Which (number|division) sentence is true\?/, () => exactlyOne((o) => holds(o))],
    [/^Which comparison is true\?$/, () => exactlyOne((o) => /[<>]/.test(o) && holds(o))],
    // ---- sorting ----
    [/^Which fact belongs in the box "Quotient is (\d+)"\?$/, ([x]) => { expect(opts.every(divf)).toBe(true); return exactlyOne((o) => val(o) === x); }],
    [/^Which fact belongs in the box "Quotient less than (\d+)"\?$/, ([t]) => { expect(opts.every(divf)).toBe(true); return exactlyOne((o) => val(o) < t); }],
    [/^Three facts belong in the box "Quotient more than (\d+)"\. Which fact does not\?$/, ([t]) => { expect(opts.every(divf)).toBe(true); return exactlyOne((o) => val(o) <= t); }],
    [/^Which fact belongs in the box "Odd quotient"\?$/, () => { expect(opts.every(divf)).toBe(true); return exactlyOne((o) => val(o) % 2 === 1); }],
    [/^Put the facts in order from the least quotient to the greatest\. Which fact comes first\?$/, () => { expect(opts.every(divf)).toBe(true); const m = Math.min(...opts.map(val)); return exactlyOne((o) => val(o) === m); }],
    [/^How many of these facts have a quotient of (\d+)\? (.+)$/, ([x], [, l]) => { const f = l.split(", "); expect(f.every(divf)).toBe(true); return is(f.filter((o) => val(o) === x).length); }],
    // ---- the words ----
    [/^In (\d+) ([+−×÷]) (\d+) = (\d+), what is (\d+) called\?$/, ([a, , b, c, n], [, op]) => { expect(val(`${a} ${op} ${b}`)).toBe(c); const i = n === c ? 2 : n === a ? 0 : 1; expect([a, b, c][i]).toBe(n); return exactlyOne((o) => o === name(op, i)); }],
    [/^What is the product of (\d+) and (\d+)\?$/, ([a, b]) => is(a * b)],
    [/^What is the quotient of (\d+) and (\d+)\?$/, ([s, d]) => is(s / d)],
    [/^Two numbers have a sum of (\d+) and a product of (\d+)\. What is their difference\?$/, ([S, P]) => { const x = Array.from({ length: S }, (_, i) => i).filter((i) => i * (S - i) === P); expect(new Set(x.map((i) => Math.abs(S - 2 * i))).size).toBe(1); return is(Math.abs(S - 2 * x[0])); }],
    [/^What is the difference between the product of (\d+) and (\d+) and the quotient of (\d+) and (\d+)\?$/, ([a, b, s, d]) => is(a * b - s / d)],
    // ---- even and odd ----
    [/^Which number is (even|odd)\?$/, (_, [w]) => { expect(opts.every(isNum)).toBe(true); return exactlyOne((o) => N(o) % 2 === (w === "even" ? 0 : 1)); }],
    [/^Which sum is odd\?/, () => exactlyOne((o) => val(o) % 2 === 1)],
    [/^Which difference is even\?$/, () => exactlyOne((o) => o.includes("−") && val(o) % 2 === 0)],
    [/^Which sum of three numbers is even\?$/, () => exactlyOne((o) => o.split(" + ").length === 3 && val(o) % 2 === 0)],
    [/^How many even numbers are there from (\d+) to (\d+)\?$/, ([a, b]) => is(b - a + 1 - oddCount(a, b))],
    [/^Which product is (odd|even)\? Look at the factors\.$/, (_, [w]) => exactlyOne((o) => !!/^\d+ × \d+$/.exec(o) && val(o) % 2 === (w === "odd" ? 1 : 0))],
    [/^Is (\d+) × a number even or odd\?$/, ([f]) => exactlyOne((o) => o === (f % 2 ? "Even or odd, the same as the other factor" : "Always even"))],
    [/^How many of these products are odd\? (.+)$/, (_, [l]) => is(l.split(", ").filter((o) => val(o) % 2 === 1).length)],
    [/^In the row for (\d+) of a multiplication table, how many products from \1 × (\d+) to \1 × (\d+) are odd\?$/, ([f, a, b]) => is(oddCount(a, b, f))],
    // ---- 0 and 1 ----
    [/^Which division cannot be done\?$/, () => exactlyOne((o) => / ÷ 0$/.test(o))],
    [/^\w+ has (\d+) cards and gives 1 card to each friend until none are left\. How many friends get a card\?$/, ([n]) => is(n)],
    [/^Which is equal to (\d+)\?$/, ([x]) => exactlyOne((o) => val(o) === x)],
    // ---- practice and stories ----
    [/^Which division has a quotient of (\d+)\?$/, ([x]) => exactlyOne((o) => divf(o) && val(o) === x)],
    [/^How much greater is (\d+) ÷ (\d+) than (\d+) ÷ (\d+)\?$/, ([a, b, c, d]) => is(a / b - c / d)],
    [/^A pack has (\d+) juice boxes\. How many juice boxes are in (\d+) packs\?$/, ([n, k]) => is(n * k)],
    [/^(\d+) chairs are put in (\d+) equal rows\. How many chairs are in each row\?$/, ([s, d]) => is(s / d)],
    [/^\w+ has (\d+) cards and puts (\d+) cards on each page\. How many pages does \w+ fill\?$/, ([s, d]) => is(s / d)],
    [/^(\d+) pencils go in boxes of (\d+)\. Which shows how many boxes there are\?$/, ([s, d]) => exactlyOne((o) => val(o) === s / d)],
    [/^A teacher buys (\d+) boxes of (\d+) markers and shares them equally among (\d+) tables\. How many markers does each table get\?$/, ([a, b, d]) => is((a * b) / d)],
    [/^\w+ has (\d+) stickers in rows of (\d+) and (\d+) stickers in rows of (\d+)\. How many rows are there in all\?$/, ([a, b, c, d]) => is(a / b + c / d)],
    [/^\w+ has some bags with (\d+) apples in each, (\d+) apples in all\. How many bags does \w+ have\?$/, ([n, s]) => is(s / n)],
    [/^\w+ puts the same number of beads on (\d+) strings and uses (\d+) beads\. How many beads are on each string\?$/, ([k, s]) => is(s / k)],
    [/^A shelf has (\d+) rows with the same number of books in each row, (\d+) books in all\. Which equation shows the story\?$/, ([r, s]) => exactlyOne((o) => o === `${r} × ? = ${s}`)],
    [/^Pens cost (\d+) dollars each\. \w+ pays (\d+) dollars for some pens\. How many pens does \w+ buy\?$/, ([n, s]) => is(s / n)],
    [/^\w+ has (\d+) pens\. \w+ buys some packs of (\d+) pens and now has (\d+) pens\. How many packs does \w+ buy\?$/, ([h, n, t]) => is((t - h) / n)],
    [/^\w+ fills (\d+) baskets with (\d+) apples each\. \w+ has the same number of apples in bags of (\d+)\. How many bags does \w+ fill\?$/, ([a, b, c]) => is((a * b) / c)],
  ];
  for (const [re, f] of R) {
    const m = re.exec(Q);
    if (m) return f(m.slice(1).map((x) => (x === undefined ? NaN : N(x))), m.slice(1));
  }
  return null;
}
/** Topic 5: Fluently Multiply and Divide within 100. */
const mtOf = (p: CountPic | undefined) => { if (p?.kind !== "mtable") throw new Error("no table"); return p; };
const areaOf = (p: CountPic | undefined) => { if (p?.kind !== "area") throw new Error("no grid"); return p; };
const stripOf = (p: CountPic | undefined) => { if (p?.kind !== "strip") throw new Error("no strip"); return p; };
/** "6 and 7" read as two numbers. */
const pair = (o: string) => { const m = /^(\d+) and (\d+)$/.exec(o); return m ? [N(m[1]), N(m[2])] : null; };
function checkT5(q: Question): boolean | null {
  const opts = [q.answer, ...q.wrong.map((w) => w.option)], p = q.pic as CountPic | undefined, Q = q.question;
  const exactlyOne = (ok: (o: string) => boolean) => { expect(opts.filter(ok), Q).toEqual([q.answer]); return true; };
  const is = (n: number) => { expect(Number.isInteger(n) && n >= 0 && n <= 230, `${Q}: ${n}`).toBe(true); return exactlyOne((o) => /^\d+$/.test(o) && N(o) === n); };
  const isNum = (o: string) => /^\d+$/.test(o);
  const missing = (eq: string) => { expect(eq.split("___").length, Q).toBe(2); return exactlyOne((o) => isNum(o) && holds(fill(eq, N(o)))); };
  const pairs = (ok: (x: number, y: number) => boolean) => { expect(opts.every((o) => !!pair(o)), Q).toBe(true); return exactlyOne((o) => { const [x, y] = pair(o)!; return ok(x, y); }); };
  /** A strip of k parts of n with the whole asked, or of a known whole s in k parts asked. */
  const stripMul = (k: number, n: number) => { const s = stripOf(p); expect([s.k, s.size, s.total], Q).toEqual([k, n, "?"]); };
  const stripDiv = (k: number, t: number) => { const s = stripOf(p); expect([s.k, s.size, s.total], Q).toEqual([k, "?", t]); };
  const gridIs = (a: number, t: number) => { const g = areaOf(p); expect([g.rows, g.parts, g.top, g.side], Q).toEqual([a, [10, t - 10], [10, t - 10], a]); return g; };
  const least = (a: number, n: number) => { let x = 1; while (a * x <= n) x++; return x; };
  const props: [RegExp, string][] = [[/^(\d+) × (\d+) = \2 × \1$/, "The commutative property"], [/^\d+ × \(\d+ × \d+\) = \(\d+ × \d+\) × \d+$/, "The associative property"], [/^\d+ × \d+ = \d+ × \d+ \+ \d+ × \d+$/, "The distributive property"], [/^(\d+) × 1 = \1$/, "The identity property"], [/^\d+ × 0 = 0$/, "The zero property"]];
  const R: [RegExp, (m: number[], w: string[]) => boolean][] = [
    // ---- 5-1 ----
    [/^Look at the row for (\d+) in the table\. What number goes where the question mark is\?$/, ([a]) => { const t = mtOf(p); expect(t.rows).toEqual([a]); expect(t.ask![0]).toBe(0); return is(a * t.cols[t.ask![1]]); }],
    [/^In the row for (\d+) of the table, how much greater is each product than the one before it\?$/, ([a]) => { const t = mtOf(p); expect([t.rows, t.ask]).toEqual([[a], undefined]); expect(t.cols.every((c, i) => !i || c === t.cols[i - 1] + 1)).toBe(true); return is(a); }],
    [/^Which row of the multiplication table has only even products\?$/, () => exactlyOne((o) => { const m = /^The row for (\d+)$/.exec(o)!; return N(m[1]) % 2 === 0; })],
    [/^In which row of the multiplication table do the products take turns: odd, even, odd, even\?$/, () => exactlyOne((o) => { const m = /^The row for (\d+)$/.exec(o)!; return N(m[1]) % 2 === 1; })],
    [/^The row for (\d+) and the column for (\d+) meet at (\d+)\. Which other row and column meet at \3\?$/, ([a, b, s]) => { expect(a * b).toBe(s); return exactlyOne((o) => { const m = /^Row (\d+), column (\d+)$/.exec(o)!; const [x, y] = [N(m[1]), N(m[2])]; return x * y === s && !(x === a && y === b); }); }],
    [/^Add the row for (\d+) and the row for (\d+) column by column\. Which row of the table do the sums make\?$/, ([a, b]) => { expect(mtOf(p).rows).toEqual([a, b]); return is(a + b); }],
    [/^Each product in the row for (\d+) is double the product in another row of the table\. Which row\?$/, ([d]) => is(d / 2)],
    [/^(\d+) × (\d+) = (\d+)\. Double it to find (\d+) × \2\. What is \4 × \2\?$/, ([a, b, s, f]) => { expect([a * b, f]).toEqual([s, 2 * a]); return is(f * b); }],
    [/^10 × (\d+) = (\d+)\. Take away 2 groups of \1 to find 8 × \1\. What is 8 × \1\?$/, ([b, s]) => { expect(10 * b).toBe(s); return is(8 * b); }],
    [/^2 × (\d+) = (\d+)\. Double it, then double again, to find 8 × \1\. What is 8 × \1\?$/, ([b, s]) => { expect(2 * b).toBe(s); return is(8 * b); }],
    [/^Which shows a way to find (\d+) × (\d+)\?$/, ([f, b]) => exactlyOne((o) => val(o) === f * b)],
    [/^\w+ has (\d+) boxes of (\d+) crayons and (\d+) more boxes of \2 crayons\. How many crayons does \w+ have\?$/, ([x, b, y]) => is((x + y) * b)],
    [/^How much greater is (\d+) × (\d+) than (\d+) × (\d+)\?$/, ([a, b, c, d]) => is(a * b - c * d)],
    // ---- 5-2 ----
    [/^The products of one row of the table are shown\. Which number is that row for\?$/, () => { const t = mtOf(p); expect(t.ask).toEqual([0, -1]); return is(t.rows[0]); }],
    [/^The products of one column of the table are shown\. Which number is that column for\?$/, () => { const t = mtOf(p); expect(t.ask).toEqual([-1, 1]); expect(t.cols[0]).toBe(1); return is(t.cols[1]); }],
    [/^In the multiplication table, (\d+) is in the row for (\d+)\. Which column is it in\?$/, ([s, a]) => is(s / a)],
    [/^Find the missing (?:factor|number): (.+)$/, (_, [eq]) => missing(eq)],
    [/^Which missing factor makes (\d+) × ___ greater than (\d+) and less than (\d+)\?$/, ([a, lo, hi]) => exactlyOne((o) => isNum(o) && a * N(o) > lo && a * N(o) < hi)],
    [/^True or false\? (\d+) ÷ (\d+) = (\d+), because \2 × \3 = \1\.$/, ([s, d, x]) => exactlyOne((o) => o === (s / d === x ? "True" : `False, it is ${s / d}`))],
    [/^(Use the table\. )?True or false\? (.+?) = (.+)$/, (_, [tab, l, r]) => {
      const a = val(l);
      if (tab) { const t = mtOf(p), [s, d] = l.split(" ÷ ").map(N); expect(t.rows).toEqual([d]); expect(t.cols.includes(s / d)).toBe(true); }
      if (/^\d+$/.test(r)) return exactlyOne((o) => o === (a === N(r) ? "True" : `False, it is ${a}`));
      const b = val(r); return exactlyOne((o) => o === (a === b ? `True: both are ${a}` : `False: ${a} and ${b}`));
    }],
    [/^Use the table\. Which division fact is true\?$/, () => { const t = mtOf(p); expect(opts.every((o) => t.cols.some((c) => o.startsWith(`${t.rows[0] * c} ÷ ${t.rows[0]} = `)))).toBe(true); return exactlyOne((o) => holds(o)); }],
    [/^Which factors fill the blanks\? ___ × ___ = (\d+)$/, ([s]) => pairs((x, y) => x * y === s)],
    [/^([^.]+?) and ([^.]+?)\. Which numbers fill the blanks, in order\?$/, (_, [e1, e2]) => { expect([e1.split("___").length, e2.split("___").length]).toEqual([2, 2]); return pairs((x, y) => holds(fill(e1, x)) && holds(fill(e2, y))); }],
    [/^___ × ___ = (\d+), and the two factors are (\d+) apart\. Which are they\?$/, ([s, d]) => pairs((x, y) => x * y === s && Math.abs(x - y) === d)],
    [/^___ × ___ = (\d+), and the two factors add up to (\d+)\. Which are they\?$/, ([s, t]) => pairs((x, y) => x * y === s && x + y === t)],
    [/^(\d+) × ___ \+ \1 × ___ = \1 × (\d+)\. Which pair can fill the blanks\?$/, ([, n]) => pairs((x, y) => x + y === n)],
    [/^(\d+) ÷ ___ = ___\. Which numbers can fill the blanks\?$/, ([s]) => pairs((x, y) => x > 0 && x * y === s)],
    [/^Which numbers complete both facts, in order\? (.+) and (.+)$/, (_, [e1, e2]) => pairs((x, y) => holds(fill(e1, x)) && holds(fill(e2, y)))],
    [/^___ ÷ (\d+) = ___\. The number divided is between (\d+) and (\d+)\. Which numbers fill the blanks\?$/, ([d, lo, hi]) => pairs((x, y) => x > lo && x < hi && x === d * y)],
    [/^___ ÷ ___ = (\d+), and the two numbers add up to (\d+)\. Which are they\?$/, ([v, t]) => pairs((x, y) => x === v * y && x + y === t)],
    // ---- 5-3 ----
    [/^Multiply: (\d+) × (\d+) = ___$/, ([a, b]) => is(a * b)],
    [/^10 × (\d+) = (\d+)\. Use it to find 11 × \1\. What is 11 × \1\?$/, ([n, s]) => { expect(10 * n).toBe(s); return is(11 * n); }],
    [/^What is ([\d ×÷+−()]+)\?( Use the properties\.)?$/, (_, [e]) => is(val(e))],
    [/^Group the 2 and the 5 first\. What is ([\d ×]+)\?$/, (_, [e]) => { const n = nums(e); expect(bag([n[0], n[2]])).toBe("2,5"); return is(val(e)); }],
    [/^Each of (\d+) teams has 11 players\. Then (\d+) more players come\. How many players are there now\?$/, ([n, m]) => is(11 * n + m)],
    [/^The grid shows (\d+) × (\d+) split into \1 × 10 and \1 × (\d+)\. What is \1 × \2\?$/, ([a, t, o]) => { expect(t - 10).toBe(o); expect(gridIs(a, t).inner).toEqual([10 * a, a * o]); return is(a * t); }],
    [/^The grid shows (\d+) × (\d+)\. What is the product of its small part\?$/, ([a, t]) => { expect(gridIs(a, t).inner).toEqual([10 * a, "?"]); return is(a * (t - 10)); }],
    [/^Use the grid to find (\d+) × (\d+)\.$/, ([a, t]) => { expect(gridIs(a, t).inner).toEqual([null, null]); return is(a * t); }],
    [/^Which shows how to split (\d+) × (\d+) in a grid\?$/, ([a, t]) => exactlyOne((o) => val(o) === a * t && o.includes(`${a} × 10`))],
    [/^A box holds (\d+) crayons\. How many crayons are in (\d+) boxes\? Use the grid\.$/, ([t, a]) => { gridIs(a, t); return is(a * t); }],
    [/^A grid has (\d+) rows and (\d+) squares\. It is split into 10 columns and some more columns\. How many more columns are there\?$/, ([a, s]) => is(s / a - 10)],
    // ---- 5-4 ----
    [/^\w+ has (\d+) bags with (\d+) apples in each\. How many apples does \w+ have\? Use the strip model\.$/, ([k, n]) => { stripMul(k, n); return is(k * n); }],
    [/^Which equation matches the strip model\?$/, () => { const s = stripOf(p); return exactlyOne((o) => (s.total === "?" ? o === `${s.k} × ${s.size} = ?` : o === `${s.total} ÷ ${s.k} = ?`)); }],
    [/^A bus has (\d+) rows with (\d+) seats in each row\. How many seats are on the bus\?$/, ([k, n]) => { stripMul(k, n); return is(k * n); }],
    [/^\w+ buys (\d+) packs of (\d+) pens and gives away (\d+) pens\. How many pens are left\?$/, ([k, n, g]) => { stripMul(k, n); return is(k * n - g); }],
    [/^\w+ reads (\d+) pages each day for (\d+) days, then (\d+) more pages\. How many pages does \w+ read\?$/, ([n, k, m]) => { stripMul(k, n); return is(k * n + m); }],
    [/^Tickets cost (\d+) dollars each\. \w+ buys (\d+) tickets and pays with a 100-dollar bill\. How much change does \w+ get\?$/, ([n, k]) => { stripMul(k, n); return is(100 - k * n); }],
    [/^(\d+) stickers are shared equally by (\d+) friends\. How many stickers does each friend get\? Use the strip model\.$/, ([s, k]) => { stripDiv(k, s); return is(s / k); }],
    [/^A ribbon (\d+) (?:inches|centimeters) long is cut into (\d+) equal pieces\. How many (?:inches|centimeters) long is each piece\?$/, ([s, k]) => { stripDiv(k, s); return is(s / k); }],
    [/^A board (\d+) (?:inches|centimeters) long is cut into pieces (\d+) (?:inches|centimeters) long\. How many pieces are there\?$/, ([s, n]) => is(s / n)],
    [/^(\d+) pens are packed equally in (\d+) boxes\. How many pens are in (\d+) of the boxes\?$/, ([s, k, j]) => { stripDiv(k, s); return is((s / k) * j); }],
    [/^(\d+) friends share the cost of an? (\d+)-dollar gift equally\. \w+ has (\d+) dollars?\. How many more dollars does \w+ need\?$/, ([k, s, h]) => { stripDiv(k, s); return is(s / k - h); }],
    [/^There are (\d+) vans\. Each van carries (\d+) children\. How many children are in the vans\?$/, ([k, n]) => is(k * n)],
    [/^A garden has (\d+) rows of (\d+) plants\. How many plants are in the garden\?$/, ([r, c]) => is(r * c)],
    [/^\w+ buys (\d+) books\. Each book costs (\d+) dollars\. How many dollars does \w+ pay\?$/, ([k, n]) => is(k * n)],
    [/^\w+ has (\d+) packs of (\d+) cards\. \w+ has (\d+) packs of \2 cards\. How many more cards does \w+ have\?$/, ([a, n, b]) => is((a - b) * n)],
    [/^\w+ has (\d+) boxes of (\d+) cookies and gives away (\d+) boxes\. How many cookies are left\?$/, ([k, n, g]) => is((k - g) * n)],
    [/^A room has (\d+) tables with (\d+) chairs each and (\d+) tables with (\d+) chairs each\. How many chairs are there\?$/, ([a, b, c, d]) => is(a * b + c * d)],
    // ---- 5-5 ----
    [/^(\d+) (\w+) go equally on the (\d+) trays\. How many \2 go on each tray\?$/, ([s, , k], [, t]) => { const g = grpOf(p); thingIs(p, t); expect([g.k, g.sizes.every((z) => z === 0)]).toEqual([k, true]); return is(s / k); }],
    [/^\w+ packs (\d+) \w+ into bags of (\d+)\. How many bags does \w+ fill\?$/, ([s, n]) => is(s / n)],
    [/^(\d+) \w+ are shared equally on (\d+) plates\. Which equation shows the story\?$/, ([s, k]) => exactlyOne((o) => o === `${s} ÷ ${k} = ?`)],
    [/^Which story can be solved with (\d+) ÷ (\d+)\?$/, ([s, d]) => exactlyOne((o) => o === `${s} pens are shared equally in ${d} cups. How many pens are in each cup?`)],
    [/^\w+ has (\d+) red beads and (\d+) blue beads\. \w+ makes (\d+) necklaces with the same number of beads on each, using all the beads\. How many beads are on each necklace\?$/, ([a, b, k]) => is((a + b) / k)],
    [/^(\d+) children play in teams of (\d+)\. Each team gets (\d+) balls\. How many balls are needed\?$/, ([s, n, m]) => is((s / n) * m)],
    // ---- 5-6 ----
    [/^Which comparison is true\? Work out each product\.$/, () => exactlyOne((o) => /^\d+ × \d+ [<>] \d+$/.test(o) && holds(o))],
    [/^What is the greatest number that makes ___ × (\d+) < (\d+) true\?$/, ([a, n]) => is(least(a, n - 1) - 1)],
    [/^What is the least number that makes (\d+) × ___ > (.+) true\?$/, ([a], [, r]) => is(least(a, val(r)))],
    [/^How many numbers from 1 to 10 make (\d+) × ___ < (\d+) true\?$/, ([a, n]) => is(Array.from({ length: 10 }, (_, i) => i + 1).filter((x) => a * x < n).length)],
    [/^(\d+) × (\d+) = (\d+)\. What is \2 × \1\?$/, ([a, b, x]) => { expect(a * b).toBe(x); return is(x); }],
    [/^Which property does this show\? (.+)$/, (_, [s]) => { expect(holds(s), s).toBe(true); const k = props.filter(([re]) => re.test(s)); expect(k.length, s).toBe(1); return exactlyOne((o) => o === k[0][1]); }],
  ];
  for (const [re, f] of R) {
    const m = re.exec(Q);
    if (m) return f(m.slice(1).map((x) => (x === undefined ? NaN : N(x))), m.slice(1));
  }
  return null;
}
/** Topic 6: Connect Area to Multiplication and Addition. Areas are worked out here from the pictures' squares and corners. */
const figsP = (p: CountPic | undefined) => { if (p?.kind !== "figs") throw new Error("no figures"); return p; };
const cellArea = (cells: string[]) => sum([...cells.join("")].map((ch) => ("#xo".includes(ch) ? 1 : "1234".includes(ch) ? 0.5 : 0)));
const countOf = (cells: string[], ch: string) => [...cells.join("")].filter((x) => x === ch).length;
const isRect = (cells: string[]) => cells.every((r) => r === "#".repeat(cells[0].length));
const AB: Record<string, string> = { centimeters: "cm", centimeter: "cm", meters: "m", meter: "m", inches: "in.", inch: "in.", feet: "ft", foot: "ft" };
/** A figure drawn to scale: every written side is its true length in the question's unit; its area, a hole taken away. */
const rlabOf = (p: CountPic | undefined, unit?: string) => {
  if (p?.kind !== "rlab") throw new Error("no figure with sides");
  const P = rlabPts(p.w, p.h, p.notch), sides = P.map(([x1, y1], i) => { const [x2, y2] = P[(i + 1) % P.length]; return Math.abs(x2 - x1) + Math.abs(y2 - y1); });
  expect(p.labels.length).toBe(P.length);
  p.labels.forEach((l, i) => { if (l && l !== "?") { const m = /^(\d+) (cm|m|in\.|ft)$/.exec(l)!; expect(m, l).not.toBeNull(); expect(N(m[1])).toBe(sides[i]); if (unit) expect(m[2]).toBe(AB[unit]); } });
  let a2 = 0;
  P.forEach(([x1, y1], i) => { const [x2, y2] = P[(i + 1) % P.length]; a2 += x1 * y2 - x2 * y1; });
  const hole = p.hole ? p.hole[2] * p.hole[3] : 0;
  if (p.hole && p.holeLabels) p.holeLabels.forEach((l, i) => { if (l && l !== "?") expect(N(l.split(" ")[0])).toBe(p.hole![2 + i]); });
  return { p, sides, area: Math.abs(a2) / 2 - hole, ask: p.labels.indexOf("?") };
};
const rowsPair = (o: string) => { const m = /^(\d+) rows? of (\d+)$/.exec(o); expect(m, o).not.toBeNull(); return [N(m![1]), N(m![2])]; };
const SMALL6 = ["a stamp", "a sticky note", "a playing card", "a bookmark", "a photo", "a postcard", "a coaster"];
function checkT6(q: Question): boolean | null {
  const opts = [q.answer, ...q.wrong.map((w) => w.option)], p = q.pic as CountPic | undefined, Q = q.question;
  const exactlyOne = (ok: (o: string) => boolean) => { expect(opts.filter(ok), Q).toEqual([q.answer]); return true; };
  const is = (n: number) => { expect(Number.isInteger(n) && n >= 0 && n <= 230, `${Q}: ${n}`).toBe(true); return exactlyOne((o) => /^\d+$/.test(o) && N(o) === n); };
  const one = () => { const f = figsP(p); expect(f.figs.length).toBe(1); return f.figs[0].cells; };
  const named = (o: string) => { const m = /^Figure ([A-D])$/.exec(o)!; return cellArea(figsP(p).figs.find((f) => f.name === m[1])!.cells); };
  const areaOf = (n: string) => cellArea(figsP(p).figs.find((f) => f.name === n)!.cells);
  const rect = () => { const c = one(); expect(isRect(c), Q).toBe(true); return [c.length, c[0].length]; };
  const sqIs = (n: number, unit: string) => exactlyOne((o) => o === `${n} sq ${AB[unit]}`);
  const g = () => { if (p?.kind !== "area") throw new Error("no grid"); expect(p.parts.length).toBe(2); expect(p.side).toBe(p.rows); p.top.forEach((t, i) => { if (t !== "?") expect(t).toBe(p.parts[i]); }); p.inner.forEach((v, i) => { if (typeof v === "number") expect(v).toBe(p.rows * p.parts[i]); }); return p; };
  const R: [RegExp, (m: number[], w: string[]) => boolean][] = [
    // ---- 6-1 ----
    [/^The figure is made of unit squares\. What is its area in square units\?$/, () => is(cellArea(one()))],
    [/^What is the area of the blue part of the figure, in square units\?$/, () => is(countOf(one(), "x"))],
    [/^Which figure has the greatest area\?$/, () => { const a = figsP(p).figs.map((f) => cellArea(f.cells)); expect(a.filter((x) => x === Math.max(...a)).length).toBe(1); return exactlyOne((o) => named(o) === Math.max(...a)); }],
    [/^How much greater is the area of figure A than the area of figure B, in square units\?$/, () => is(areaOf("A") - areaOf("B"))],
    [/^\w+ wants a figure with an area of (\d+) square units\. \w+ has used (\d+) rows? of (\d+) unit squares\. How many more unit squares does \w+ need\?$/, ([n, r, c]) => { expect(rect()).toEqual([r, c]); return is(n - r * c); }],
    [/^\w+ wants a figure with an area of (\d+) square units\. How many more unit squares must \w+ add to this figure\?$/, ([n]) => is(n - cellArea(one()))],
    [/^\w+ wants a figure with an area of (\d+) square units\. How many unit squares must \w+ take away from this figure\?$/, ([n]) => is(cellArea(one()) - n)],
    [/^\w+ wants a figure with an area of (\d+) square units\. What must \w+ do to this figure\?$/, ([n]) => { const a = cellArea(one()), d = Math.abs(a - n); return exactlyOne((o) => o === (a === n ? "Nothing: the area is right" : `${a < n ? "Add" : "Take away"} ${d} square${d === 1 ? "" : "s"}`)); }],
    [/^\w+ has (\d+) unit squares and uses all of them to make figures with an area of (\d+) square units each\. How many figures does \w+ make\?$/, ([n, k]) => is(n / k)],
    // ---- 6-2 ----
    [/^The rectangle is covered with (triangles|small rectangles), with no gaps and no overlaps\. What is its area in \1\?$/, (_, [t]) => { expect(figsP(p).unit).toBe(t === "triangles" ? "tri" : "half"); return is(2 * cellArea(one())); }],
    [/^A rectangle has an area of (\d+) squares\. Each square is cut into 2 triangles\. What is its area in triangles\?$/, ([n]) => is(2 * n)],
    [/^A rectangle is covered by (\d+) triangles\. Two triangles make one square\. What is its area in squares\?$/, ([t]) => is(t / 2)],
    [/^\w+'s rug is covered by (\d+) big tiles\. Each big tile covers the same area as 4 small tiles\. What is the area of the rug in small tiles\?$/, ([k]) => is(4 * k)],
    [/^Rectangle A is covered by (\d+) triangles\. Rectangle B is covered by (\d+) squares\. Two triangles make one square\. How many triangles cover both rectangles\?$/, ([a, b]) => is(a + 2 * b)],
    [/^Each square is cut into 2 (triangles|small rectangles)\. Which figure has an area of (\d+) \1\?$/, ([, t], [u]) => { expect(figsP(p).unit).toBe(u === "triangles" ? "tri" : "half"); return exactlyOne((o) => 2 * named(o) === t); }],
    [/^Two triangles make one square\. Which figure has an area of (\d+) triangles\?$/, ([t]) => { expect(figsP(p).unit).toBeUndefined(); return exactlyOne((o) => 2 * named(o) === t); }],
    [/^Each square is cut into 2 triangles\. Which figure does NOT have an area of (\d+) triangles\?$/, ([t]) => { expect(figsP(p).unit).toBe("tri"); return exactlyOne((o) => 2 * named(o) !== t); }],
    [/^Each square is cut into 2 triangles\. Which two figures together have an area of (\d+) triangles\?$/, ([t]) => exactlyOne((o) => { const m = /^([A-D]) and ([A-D])$/.exec(o)!; return 2 * (areaOf(m[1]) + areaOf(m[2])) === t; })],
    [/^Which rectangle has an area of (\d+) square units\?$/, ([n]) => exactlyOne((o) => { const [r, c] = rowsPair(o); return r * c === n; })],
    [/^A rectangle of unit squares has (\d+) rows and an area of (\d+) square units\. How many unit squares are in each row\?$/, ([r, n]) => is(n / r)],
    [/^How many different rectangles of unit squares have an area of (\d+) square units\? Count (\d+) rows? of (\d+) and \3 rows? of \2 as the same rectangle\.$/, ([n, a, b]) => { expect(a * b).toBe(n); let k = 0; for (let r = 1; r * r <= n; r++) if (n % r === 0) k++; return is(k); }],
    [/^Which is NOT a rectangle with an area of (\d+) square units\?$/, ([n]) => exactlyOne((o) => { const [r, c] = rowsPair(o); return r * c !== n; })],
    [/^A rectangle of (\d+) rows? of (\d+) unit squares is made again with the same squares in (\d+) rows\. How many squares are in each row now\?$/, ([r, c, r2]) => is((r * c) / r2)],
    [/^Which rectangle has the same area as a rectangle of (\d+) rows? of (\d+) unit squares\?$/, ([r, c]) => exactlyOne((o) => { const [x, y] = rowsPair(o); return x * y === r * c && !(x === r && y === c); })],
    // ---- 6-3 ----
    [/^Each square is 1 square (\w+)\. What is the area of the rectangle\?$/, (_, [u]) => { const [r, c] = rect(); return sqIs(r * c, u); }],
    [/^Which unit is best to measure the area of (.+)\?$/, (_, [t]) => { const metric = opts.includes("square meters"); const small = SMALL6.includes(t); return exactlyOne((o) => o === (metric ? (small ? "square centimeters" : "square meters") : small ? "square inches" : "square feet")); }],
    [/^\w+ covers a rectangle with tiles of 1 square (\w+): (\d+) rows? of (\d+) tiles\. What is the area of the rectangle\?$/, ([, r, c], [u]) => sqIs(r * c, u)],
    [/^Floor A is covered with (\d+) rows? of (\d+) tiles of 1 square (\w+)\. Floor B has (\d+) rows? of (\d+) of the same tiles\. How much greater is the area of floor A\?$/, ([a, b, , c, d], [, , u]) => sqIs(a * b - c * d, u)],
    [/^\w+ covers a rectangle with tiles of 1 square (\w+): (\d+) rows? of (\d+) tiles\. Then \w+ adds one more row\. What is the new area\?$/, ([, r, c], [u]) => sqIs((r + 1) * c, u)],
    [/^Which two figures have the same area\?$/, () => exactlyOne((o) => { const m = /^([A-D]) and ([A-D])$/.exec(o)!; return areaOf(m[1]) === areaOf(m[2]); })],
    [/^How many more unit squares does figure B need to have the same area as figure A\?$/, () => is(areaOf("A") - areaOf("B"))],
    [/^Which figure has the same area as a rectangle of (\d+) rows? of (\d+) unit squares\?$/, ([r, c]) => exactlyOne((o) => named(o) === r * c)],
    [/^Each square of the grid is 1 square (\w+)\. What is the area of the yellow figure in square (\w+)\?$/, (_, [a, b]) => { expect(AB[a]).toBe(AB[b]); expect(figsP(p).grid).toBe(true); return is(cellArea(one())); }],
    [/^Each square of the grid is 1 square (\w+)\. What is the area of the white part of the grid in square (\w+)\?$/, (_, [a, b]) => { expect(AB[a]).toBe(AB[b]); expect(figsP(p).grid).toBe(true); const c = one(); return is(c.length * c[0].length - cellArea(c)); }],
    // ---- 6-4 ----
    [/^What is the area of the rectangle in square (\w+)\?$/, (_, [u]) => { const f = rlabOf(p, u); expect(f.p.notch).toBeUndefined(); expect(f.p.labels.filter(Boolean).length).toBe(2); return is(f.area); }],
    [/^The figure is a square\. What is its area in square (\w+)\?$/, (_, [u]) => { const f = rlabOf(p, u); expect(f.p.w).toBe(f.p.h); return is(f.area); }],
    [/^Rectangle A is (\d+) (\w+) by (\d+) \2\. Rectangle B is (\d+) \2 by (\d+) \2\. How much greater is the area of rectangle A, in square \2\?$/, ([a, , b, c, d]) => is(a * b - c * d)],
    [/^Which rectangle has an area of (\d+) square (\w+)\?$/, ([n], [, u]) => exactlyOne((o) => { const m = /^(\d+) (\S+) by (\d+) (\S+)$/.exec(o)!; expect([m[2], m[4]]).toEqual([AB[u], AB[u]]); return N(m[1]) * N(m[3]) === n; })],
    [/^A square has sides of (\d+) (\w+)\. A rectangle is (\d+) \2 by (\d+) \2\. How much greater is the area of the square, in square \2\?$/, ([s, , a, b]) => is(s * s - a * b)],
    [/^The area of the rectangle is (\d+) square (\w+)\. What is the length of the side with the question mark, in \2\?$/, ([a], [, u]) => { const f = rlabOf(p, u); expect(f.area).toBe(a); expect(f.ask).toBeGreaterThanOrEqual(0); return is(f.sides[f.ask]); }],
    [/^A square has an area of (\d+) square (\w+)\. How long is each side, in \2\?$/, ([a]) => is(Math.sqrt(a))],
    [/^Rectangles A and B have the same area\. Rectangle A is (\d+) (\w+) by (\d+) \2\. Rectangle B is (\d+) \2 wide\. How long is rectangle B, in \2\?$/, ([a, , b, c]) => is((a * b) / c)],
    [/^A rectangle has an area of (\d+) square (\w+)\. One side is 1 (\w+) longer than the other\. What are its side lengths\?$/, ([n]) => exactlyOne((o) => { const m = /^(\d+) \S+ and (\d+) \S+$/.exec(o)!; return N(m[1]) * N(m[2]) === n && N(m[2]) - N(m[1]) === 1; })],
    [/^A square and a rectangle have the same area\. The square has sides of (\d+) (\w+)\. The rectangle is (\d+) \2 wide\. How long is the rectangle, in \2\?$/, ([s, , a]) => is((s * s) / a)],
    [/^\w+'s \w+ is a rectangle (\d+) (\w+) long and (\d+) \2 wide\. What is its area in square \2\?$/, ([a, , b]) => is(a * b)],
    [/^\w+'s \w+ is a square with sides of (\d+) (\w+)\. What is its area in square \2\?$/, ([s]) => is(s * s)],
    [/^\w+ covers a floor (\d+) (\w+) by (\d+) \2 with tiles of 1 square (\w+)\. How many tiles does \w+ need\?$/, ([a, , b], [, u, , v]) => { expect(AB[u]).toBe(AB[v]); return is(a * b); }],
    [/^\w+'s garden is (\d+) m by (\d+) m\. \w+'s garden is (\d+) m by (\d+) m\. How much greater is the area of \w+'s garden, in square meters\?$/, ([a, b, c, d]) => is(c * d - a * b)],
    [/^\w+ covers a floor (\d+) (?:m|ft) by (\d+) (?:m|ft) with tiles of 1 square (?:foot|meter)\. The tiles come in boxes of (\d+)\. How many boxes does \w+ need\?$/, ([a, b, k]) => is((a * b) / k)],
    [/^A park has two lawns shaped like rectangles\. One is (\d+) m by (\d+) m, the other (\d+) m by (\d+) m\. What is their total area in square meters\?$/, ([a, b, c, d]) => is(a * b + c * d)],
    [/^\w+'s \w+ is a rectangle with an area of (\d+) square (\w+)\. It is (\d+) \2 wide\. How long is it, in \2\?$/, ([a, , w]) => is(a / w)],
    [/^\w+'s \w+ is a square with an area of (\d+) square (\w+)\. How long is each side, in \2\?$/, ([a]) => is(Math.sqrt(a))],
    [/^\w+ uses all of (\d+) tiles of 1 square (\w+) to make a rectangle (\d+) (\w+) wide\. How long is the rectangle, in \4\?$/, ([n, , w], [, u, , v]) => { expect(AB[u]).toBe(AB[v]); return is(n / w); }],
    [/^\w+'s (?:table top|garden) is (\d+) (?:m|ft) by (\d+) (?:m|ft)\. \w+'s (?:mat|patio) has the same area and is (\d+) (?:m|ft) wide\. How long is \w+'s (?:mat|patio), in (?:feet|meters)\?$/, ([a, b, c]) => is((a * b) / c)],
    [/^A garden (\d+) m wide has an area of (\d+) square meters\. A second garden is also \1 m wide, and its area is (\d+) square meters greater\. How long is the second garden, in meters\?$/, ([w, a, d]) => is((a + d) / w)],
    [/^Which multiplication gives the area of the rectangle in square units\?$/, () => { const [r, c] = rect(); return exactlyOne((o) => val(o) === r * c); }],
    [/^Multiply the number of rows by the number of squares in a row\. What is the area of the rectangle in square units\?$/, () => { const [r, c] = rect(); return is(r * c); }],
    [/^The rectangle gets one more row of unit squares\. What is its new area in square units\?$/, () => { const [r, c] = rect(); return is((r + 1) * c); }],
    [/^How many more unit squares does rectangle A have than rectangle B\?$/, () => { for (const f of figsP(p).figs) expect(isRect(f.cells)).toBe(true); return is(areaOf("A") - areaOf("B")); }],
    // ---- 6-5 ----
    [/^The rectangle is split into two parts\. What is the area of the whole rectangle in square units\?$/, () => { const a = g(); return is(a.rows * sum(a.parts)); }],
    [/^Which shows the area of the whole rectangle\?$/, () => { const a = g(); return exactlyOne((o) => val(o) === a.rows * sum(a.parts)); }],
    [/^The area of the whole rectangle is (\d+) square units\. What is the area of the part with the question mark\?$/, ([t]) => { const a = g(); expect(a.rows * sum(a.parts)).toBe(t); return is(a.rows * a.parts[a.inner.indexOf("?")]); }],
    [/^(\d+) × (\d+) = \1 × (\d+) \+ \1 × ___\. What number goes in the blank\?$/, ([a, t, b]) => { const x = g(); expect([x.rows, sum(x.parts), x.parts[0]]).toEqual([a, t, b]); const eq = Q.replace(" What number goes in the blank?", "").replace(/\.$/, ""); return exactlyOne((o) => /^\d+$/.test(o) && holds(fill(eq, N(o)))); }],
    [/^What number goes where the question mark is\?$/, () => { const a = g(); return is(a.parts[a.top.indexOf("?")]); }],
    [/^Which split gives the area of a rectangle of (\d+) rows? of (\d+) unit squares\?$/, ([a, t]) => exactlyOne((o) => { const m = /^(\d+) × (\d+) \+ (\d+) × (\d+)$/.exec(o); return !!m && N(m[1]) === a && N(m[3]) === a && N(m[2]) + N(m[4]) === t; })],
    // ---- 6-6 ----
    [/^The figure is split into a yellow rectangle and a blue rectangle\. What is the area of the whole figure in square units\?$/, () => is(cellArea(one()))],
    [/^Which shows the area of the figure\?$/, () => { const a = p?.kind === "rlab" ? rlabOf(p).area : cellArea(one()); return exactlyOne((o) => val(o) === a); }],
    [/^The figure is split into rectangles A and B\. What is the area of the figure in square (\w+)\?$/, (_, [u]) => is(rlabOf(p, u).area)],
    [/^The figure is split into rectangles A and B\. What is the area of rectangle B in square (\w+)\?$/, (_, [u]) => { const f = rlabOf(p, u), x = f.p.cuts![0][0]; return is(f.area - x * f.p.h); }],
    [/^The figure is split into three rectangles\. What is its area in square units\?$/, () => is(cellArea(one()))],
    [/^The figure is split into rectangles A, B and C\. What is its area in square (\w+)\?$/, (_, [u]) => is(rlabOf(p, u).area)],
    [/^What is the area of the figure in square (\w+)\?$/, (_, [u]) => is(rlabOf(p, u).area)],
    // ---- 6-7 ----
    [/^Some unit squares are missing from the rectangle\. What is the area of the whole rectangle in square units\?$/, () => { const c = one(); expect(figsP(p).outline).toBe(true); expect(c.some((r) => r === "#".repeat(r.length))).toBe(true); expect([...c[0]].some((_, j) => c.every((r) => r[j] === "#"))).toBe(true); return is(c.length * c[0].length); }],
    [/^How many unit squares are missing from the rectangle\?$/, () => is(countOf(one(), "."))],
    [/^How many more unit squares are needed to cover the whole rectangle\?$/, () => is(countOf(one(), "."))],
    [/^What is the area of the yellow part, between the two rectangles, in square (\w+)\?$/, (_, [u]) => is(rlabOf(p, u).area)],
    [/^\w+'s garden is (\d+) m by (\d+) m\. A pond in it is (\d+) m by (\d+) m, and the rest is grass\. How many square meters are grass\?$/, ([a, b, c, d]) => is(a * b - c * d)],
    [/^The yellow part has an area of (\d+) square (\w+)\. What is the length of the side with the question mark, in \2\?$/, ([n], [, u]) => { const f = rlabOf(p, u); expect(f.area).toBe(n); expect(f.p.holeLabels![1]).toBe("?"); return is(f.p.hole![3]); }],
    [/^A pool is (\d+) m by (\d+) m\. A path 1 meter wide goes all around it\. What is the area of the path in square meters\?$/, ([a, b]) => is((a + 2) * (b + 2) - a * b)],
  ];
  for (const [re, f] of R) {
    const m = re.exec(Q);
    if (m) return f(m.slice(1).map((x) => (x === undefined ? NaN : N(x))), m.slice(1));
  }
  return null;
}
// ---- Topic 7: the graph's own data (picture graph, bar graph, tally chart or table), every answer worked out again ----
type Rows7 = [string, number][];
const rows7 = (p: CountPic | undefined): Rows7 => {
  if (p?.kind === "pgraph") { for (const [, v] of p.rows) expect(Number.isInteger((2 * v) / p.key), `${v} with key ${p.key}`).toBe(true); return p.rows; }
  if (p?.kind === "sbars") { p.vals.forEach((v) => { expect(v <= p.max).toBe(true); expect(Number.isInteger(p.by % 2 ? v / p.by : (2 * v) / p.by), `${v} by ${p.by}`).toBe(true); }); return p.labels.map((l, i) => [l, p.vals[i]]); }
  if (p?.kind === "tally3" || p?.kind === "table") return p.rows;
  throw new Error("no graph");
};
/** The labels a text names, in the order it names them. */
const named7 = (t: string, rows: Rows7) => rows.map(([l]) => [l, t.toLowerCase().search(new RegExp(`\\b${l.toLowerCase()}\\b`))] as [string, number]).filter(([, i]) => i >= 0).sort((a, b) => a[1] - b[1]).map(([l]) => l);
const list7 = (t: string): Rows7 => t.split(", ").map((x) => { const m = /^(\w+) (\d+)$/.exec(x)!; return [m[1], N(m[2])]; });
const pw7 = (p: number) => (Number.isInteger(p) ? `${p} picture${p === 1 ? "" : "s"}` : `${Math.floor(p)} and a half pictures`);
const end7 = (v: number, by: number) => (v % by ? `Halfway between ${v - by / 2} and ${v + by / 2}` : `On the line for ${v}`);
function checkT7(q: Question): boolean | null {
  const opts = [q.answer, ...q.wrong.map((w) => w.option)], p = q.pic as CountPic | undefined, Q = q.question, OP = (o: string) => (q.optionPics ?? {})[o] as CountPic;
  const exactlyOne = (ok: (o: string) => boolean) => { expect(opts.filter(ok), Q).toEqual([q.answer]); return true; };
  const is = (n: number) => { expect(Number.isInteger(n) && n >= 0 && n <= 1000, `${Q}: ${n}`).toBe(true); return exactlyOne((o) => /^\d+$/.test(o) && N(o) === n); };
  const same = (a: Rows7, b: Rows7) => JSON.stringify(a) === JSON.stringify(b);
  let m: RegExpExecArray | null;
  if ((m = /^The picture graph shows [^.]*\. Its key is hidden\. The (\w+) row stands for (\d+)\. What number does each picture stand for\?$/.exec(Q))) {
    if (p?.kind !== "pgraph") throw new Error("no picture graph");
    expect(p.keyHide).toBe(true); expect(p.rows.find(([l]) => l === m![1])![1]).toBe(N(m[2])); return is(p.key);
  }
  if ((m = /^The list shows [^:]*: ([^.]*)\. (?:Each picture stands for (\d+)\. )?(Which picture graph shows the list|Which row of the picture graph is wrong|Which bar graph shows the list|Which bar of the bar graph is drawn wrong)\?$/.exec(Q))) {
    const L = list7(m[1]), key = m[2] ? N(m[2]) : 0, wrongRow = (r: Rows7) => r.filter(([l, v]) => L.find(([x]) => x === l)![1] !== v).map(([l]) => l);
    if (m[3] === "Which picture graph shows the list") return exactlyOne((o) => { const g = OP(o); return g.kind === "pgraph" && g.key === key && same(rows7(g), L); });
    if (m[3] === "Which bar graph shows the list") return exactlyOne((o) => same(rows7(OP(o)), L));
    const w = wrongRow(rows7(p)); expect(w.length, Q).toBe(1);
    if (key) expect((p as { key: number }).key).toBe(key);
    return exactlyOne((o) => o === w[0]);
  }
  if ((m = /^The table shows [^.]*\. (.*)$/.exec(Q))) {
    const R = rows7(p), v = (l: string) => R.find(([x]) => x === l)![1], t = m[1];
    expect(p?.kind).toBe("table");
    if ((m = /^In a picture graph, each picture stands for (\d+)\. How many pictures go in the (\w+) row\?$/.exec(t))) { const k = v(m[2]) / N(m[1]); return Number.isInteger(k) ? is(k) : exactlyOne((o) => o === pw7(k)); }
    if (/^Which key makes every row of a picture graph whole pictures, with no half pictures\?$/.test(t)) return exactlyOne((o) => { const k = N(/^Each picture = (\d+)$/.exec(o)![1]); return R.every(([, x]) => x % k === 0); });
    if ((m = /^In a bar graph, the scale counts by (\d+)\. Where does the (\w+) bar end\?$/.exec(t))) return exactlyOne((o) => o === end7(v(m![2]), N(m![1])));
    if ((m = /^A bar graph of it has a scale that counts by (\d+), from 0\. What is the smallest number the top of the scale can show\?$/.exec(t))) { const by = N(m[1]); return is(Math.ceil(Math.max(...R.map(([, x]) => x)) / by) * by); }
    return null;
  }
  if ((m = /^The (picture graph|bar graph|tally chart) shows [^.]*\. (.*)$/.exec(Q))) {
    const R = rows7(p), v = (l: string) => R.find(([x]) => x === l)![1], t = m[2], vals = R.map(([, x]) => x), nm = named7(t, R), total = sum(vals);
    const others = (l: string) => sum(R.filter(([x]) => x !== l).map(([, x]) => x));
    if ((m = /^(?:[^.]* )?(\d+) [^.]* in all\. How many pictures go in the (\w+) row\?$/.exec(t))) { if (p?.kind !== "pgraph") throw new Error("no picture graph"); expect(p.rows[p.ask!][0]).toBe(m[2]); return is((N(m[1]) - others(m[2])) / p.key); }
    if ((m = /^(?:[^.]* )?(\d+) [^.]* in all\. At what number must the (\w+) bar end\?$/.exec(t))) { if (p?.kind !== "sbars") throw new Error("no bar graph"); expect(p.labels[p.ask!]).toBe(m[2]); return is(N(m[1]) - others(m[2])); }
    expect((p as { ask?: number }).ask, Q).toBeUndefined();
    if ((m = /^In a picture graph of it, each picture stands for (\d+)\. How many pictures go in the (\w+) row\?$/.exec(t))) return is(v(m[2]) / N(m[1]));
    if ((m = /^How many more tally marks does the (\w+) row need to have as many as the (\w+) and (\w+) rows together\?$/.exec(t))) return is(v(m[2]) + v(m[3]) - v(m[1]));
    if (/^How many more does the longest bar show than the shortest bar\?$/.test(t)) return is(Math.max(...vals) - Math.min(...vals));
    if ((m = /^Then (\d+) more are added to the (\w+) bar\. How many more does the (\w+) bar show than the \2 bar now\?$/.exec(t))) return is(v(m[3]) - v(m[2]) - N(m[1]));
    if ((m = /^The goal for (\w+) and (\w+) together is (\d+)\. How many more are needed to reach the goal\?$/.exec(t))) return is(N(m[3]) - v(m[1]) - v(m[2]));
    if ((m = /^The goal for (\w+) is (\d+)\. How many more are needed to reach the goal\?$/.exec(t))) return is(N(m[2]) - v(m[1]));
    if ((m = /^The goal is (\d+) in all\. How many more are needed to reach the goal\?$/.exec(t))) return is(N(m[1]) - total);
    if (/^How many in all does the (picture graph|bar graph|tally chart) show\?$/.test(t)) return is(total);
    if ((m = /^Which (bar|row) shows (\d+) (more|less) than the (\w+) \1\?$/.exec(t))) { const w = v(m[4]) + (m[3] === "more" ? 1 : -1) * N(m[2]); return exactlyOne((o) => v(o) === w); }
    if (/^How many more .* together than .*\?$/.test(t)) { expect(nm.length).toBe(3); return is(v(nm[0]) + v(nm[1]) - v(nm[2])); }
    if (/^How many more .* than .*\?$/.test(t)) { expect(nm.length).toBe(2); return is(v(nm[0]) - v(nm[1])); }
    if (/^How many fewer .* than .*\?$/.test(t)) { expect(nm.length).toBe(2); return is(v(nm[1]) - v(nm[0])); }
    if (/^How many [^?]*\?$/.test(t)) { expect(nm.length >= 1 && nm.length <= 2, Q).toBe(true); return is(sum(nm.map(v))); }
  }
  return null;
}

/** Topic 8: Use Strategies and Properties to Add and Subtract. */
const rd8 = (n: number, u: number) => Math.floor((n + u / 2) / u) * u;
const U8 = (w: string) => (w === "ten" ? 10 : 100);
const op8 = (op: string, x: number, y: number) => (op === "+" ? x + y : x - y);
const c25 = (n: number) => Math.round(n / 25) * 25;
const cap8 = (s: string) => s[0].toUpperCase() + s.slice(1);
const eo8 = (n: number) => (n % 2 ? "odd" : "even");
function checkT8(q: Question): boolean | null {
  const opts = [q.answer, ...q.wrong.map((w) => w.option)], p = q.pic as CountPic | undefined, Q = q.question;
  const exactlyOne = (ok: (o: string) => boolean) => { expect(opts.filter(ok), Q).toEqual([q.answer]); return true; };
  const is = (n: number) => { expect(Number.isInteger(n) && n >= 0 && n <= 1000, `${Q}: ${n}`).toBe(true); return exactlyOne((o) => /^\d+$/.test(o) && N(o) === n); };
  const digit = (n: number) => { expect(n >= 0 && n <= 9, Q).toBe(true); expect(opts.every((o) => /^\d$/.test(o)), Q).toBe(true); return exactlyOne((o) => N(o) === n); };
  const blank = (eq: string) => { expect(eq.split("___").length, Q).toBe(2); return exactlyOne((o) => /^\d+$/.test(o) && holds(fill(eq, N(o)))); };
  const withN = (n: number) => exactlyOne((o) => /\bn\b/.test(o) && holds(o.replace(/\bn\b/, String(n))));
  const two8 = (s: string) => { const l = (s.match(/\d+/g) ?? []).map(N); expect(l.length, s).toBe(2); return l; };
  const tab = () => { if (p?.kind !== "table") throw new Error("no table"); return (l: string) => p.rows.find(([x]) => x === l)![1]; };
  let m: RegExpExecArray | null;
  // ---- properties ----
  if ((m = /^Which property of addition does this number sentence show\? (.*)$/.exec(Q))) {
    const s = m[1], k = /^(\d+) \+ (\d+) = \2 \+ \1$/.test(s) ? "Commutative" : /^\((\d+) \+ (\d+)\) \+ (\d+) = \1 \+ \(\2 \+ \3\)$/.test(s) ? "Associative" : /^(\d+) \+ 0 = \1$/.test(s) ? "Identity" : "";
    expect(k, s).not.toBe(""); return exactlyOne((o) => o === `${k} property`);
  }
  if ((m = /^Which number sentence shows the (commutative|associative) property of addition\?$/.exec(Q))) {
    const re = m[1] === "commutative" ? /^(\d+) \+ (\d+) = \2 \+ \1$/ : /^\((\d+) \+ (\d+)\) \+ (\d+) = \1 \+ \(\2 \+ \3\)$/;
    return exactlyOne((o) => re.test(o));
  }
  if ((m = /^Use properties of addition to add ([\d +]+)\. What is the sum\?$/.exec(Q))) { const l = m[1].split(" + ").map(N); expect(l.length >= 3).toBe(true); return is(sum(l)); }
  if ((m = /^Which two addends are best to add first in ([\d +]+)\? They make a whole ten or hundred\.$/.exec(Q))) {
    const l = m[1].split(" + ").map(N);
    return exactlyOne((o) => { const r = /^(\d+) \+ (\d+)$/.exec(o); if (!r) return false; const i = l.indexOf(N(r[1])), j = l.indexOf(N(r[2])); return i >= 0 && j > i && (N(r[1]) + N(r[2])) % 10 === 0; });
  }
  if ((m = /^Use a property of addition\. What number makes the equation true\? (.*)$/.exec(Q))) return blank(m[1]);
  // ---- even and odd ----
  if ((m = /^Without adding, is (\d+) \+ (\d+) even or odd\?$/.exec(Q))) { const [a, b] = [N(m[1]), N(m[2])]; return exactlyOne((o) => o === `${cap8(eo8(a + b))}: ${eo8(a)} + ${eo8(b)} is ${eo8(a + b)}`); }
  if ((m = /^Without adding, is (\d+) \+ (\d+) \+ (\d+) even or odd\?$/.exec(Q))) { const l = [N(m[1]), N(m[2]), N(m[3])], k = l.filter((x) => x % 2).length; return exactlyOne((o) => o === `${cap8(eo8(sum(l)))}: it has ${k} odd number${k === 1 ? "" : "s"}`); }
  if ((m = /^\w+ adds (1|2) more to (the second number|both numbers) each time: (.*)\. Which pattern do the sums make\?$/.exec(Q))) {
    const ps = [...m[3].matchAll(/(\d+) \+ (\d+)/g)].map((x) => [N(x[1]), N(x[2])]), d = N(m[1]), both = m[2] === "both numbers";
    expect(ps.length).toBe(4);
    ps.forEach(([x, y], i) => { expect(x).toBe(ps[0][0] + (both ? i * d : 0)); expect(y).toBe(ps[0][1] + i * d); });
    const s = ps.map(([x, y]) => eo8(x + y)).join(", ");
    return exactlyOne((o) => o === cap8(s));
  }
  // ---- adding three-digit numbers ----
  if ((m = /^(?:Use expanded form to add|Add by place value:) (\d+) \+ (\d+)\. What is the sum\?$/.exec(Q))) return is(N(m[1]) + N(m[2]));
  if ((m = /^Which shows (\d+) \+ (\d+) added place by place\?$/.exec(Q))) {
    const s = N(m[1]) + N(m[2]);
    return exactlyOne((o) => { const r = /^(\d+) \+ (\d+) \+ (\d+)$/.exec(o); return !!r && N(r[1]) % 100 === 0 && N(r[2]) % 10 === 0 && val(o) === s; });
  }
  if ((m = /^Add in expanded form: (\d+ \+ \d+ = .*)\. What number goes in the blank\?$/.exec(Q))) return blank(m[1]);
  if ((m = /^The open number line shows (\d+) \+ (\d+)\. Where does it end\?$/.exec(Q))) {
    if (p?.kind !== "open") throw new Error("no open line"); expect([p.start, sum(p.steps), !!p.end]).toEqual([N(m[1]), N(m[2]), false]); return is(N(m[1]) + N(m[2]));
  }
  if ((m = /^\w+ adds (\d+) \+ (\d+) on an open number line\. The first jump of (\d+) lands on (\d+)\. How long is the next jump, to the end\?$/.exec(Q))) {
    if (p?.kind !== "open") throw new Error("no open line"); const [a, b, d, h] = [N(m[1]), N(m[2]), N(m[3]), N(m[4])];
    expect([a + d, h % 100, p.start, p.steps[0], sum(p.steps), p.askStep]).toEqual([h, 0, a, d, b, 1]); return is(b - d);
  }
  if (Q === "Which addition does the open number line show?") {
    if (p?.kind !== "open") throw new Error("no open line"); expect(p.end).toBe(true);
    return exactlyOne((o) => { const r = /^(\d+) \+ (\d+)$/.exec(o); return !!r && N(r[1]) === p.start && N(r[2]) === sum(p.steps); });
  }
  if ((m = /^Use compensation to add (\d+) \+ (\d+): add (\d+) \+ \2 first, then fix the change\. What is the sum\?$/.exec(Q))) { expect(Math.abs(N(m[3]) - N(m[1]))).toBeLessThan(5); return is(N(m[1]) + N(m[2])); }
  if ((m = /^To add (\d+) \+ (\d+), (\w+) adds (\d+) \+ \2 first\. What must \3 do next to find the sum\?$/.exec(Q))) { const k = N(m[4]) - N(m[1]); return exactlyOne((o) => o === (k > 0 ? `Take away ${k}` : `Add ${-k}`)); }
  if ((m = /^Which (sum|difference) is equal to (\d+) ([+−]) (\d+)\?$/.exec(Q))) { const v = op8(m[3], N(m[2]), N(m[4])); return exactlyOne((o) => /^\d+ [+−] \d+$/.test(o) && o.includes(` ${m![3]} `) && val(o) === v); }
  if ((m = /^In (\d+) ([+−]) (\d+), what digit is in the (hundreds|tens) place of the (sum|difference)\?$/.exec(Q))) { const v = op8(m[2], N(m[1]), N(m[3])); expect(v).toBeLessThan(1000); return digit(m[4] === "tens" ? Math.floor(v / 10) % 10 : Math.floor(v / 100)); }
  if ((m = /^(\S+) ([+−]) (\S+) = (\d+)\. What digit is missing\?$/.exec(Q))) {
    const eq = `${m[1]} ${m[2]} ${m[3]} = ${m[4]}`; expect(eq.split("?").length, Q).toBe(2); expect(opts.every((o) => /^\d$/.test(o)), Q).toBe(true);
    return exactlyOne((o) => holds(eq.replace("?", o)));
  }
  if ((m = /^(?:Complete the (?:addition|subtraction) sentence|Balance the equation): (.*)\. What number goes in the blank\?$/.exec(Q))) return blank(m[1]);
  // ---- subtracting ----
  if ((m = /^Use compensation to subtract (\d+) − (\d+): take away (\d+) first, then fix the change\. What is the difference\?$/.exec(Q))) { expect(Math.abs(N(m[3]) - N(m[2]))).toBeLessThan(5); return is(N(m[1]) - N(m[2])); }
  if ((m = /^To find (\d+) − (\d+), (\w+) takes away (\d+) first\. What must \3 do next\?$/.exec(Q))) { const k = N(m[4]) - N(m[2]); return exactlyOne((o) => o === (k > 0 ? `Add ${k} back` : `Take away ${-k} more`)); }
  if ((m = /^Subtract by place value: (\d+) − (\d+)\. What is the difference\?$/.exec(Q))) return is(N(m[1]) - N(m[2]));
  // ---- rounding ----
  if ((m = /^The dot on the number line is at (\d+)\. Round \1 to the nearest (ten|hundred)\.$/.exec(Q))) {
    if (p?.kind !== "line") throw new Error("no number line"); const n = N(m[1]), u = U8(m[2]);
    expect([p.dot, p.to - p.from, p.from <= n && n <= p.to, p.from % u]).toEqual([n, u, true, 0]); return is(rd8(n, u));
  }
  if ((m = /^(\d+) is halfway between (\d+) and (\d+) on the number line\. Round \1 to the nearest (ten|hundred)\.$/.exec(Q))) {
    if (p?.kind !== "line") throw new Error("no number line"); const [n, lo, hi, u] = [N(m[1]), N(m[2]), N(m[3]), U8(m[4])];
    expect([hi - lo, n - lo, lo % u, p.dot, p.from, p.to]).toEqual([u, u / 2, 0, n, lo, hi]); return is(rd8(n, u));
  }
  if ((m = /^Round (\d+) to the nearest (ten|hundred)\.$/.exec(Q))) return is(rd8(N(m[1]), U8(m[2])));
  if ((m = /^Which number rounds to (\d+) when rounded to the nearest (ten|hundred)\?$/.exec(Q))) { const u = U8(m[2]); return exactlyOne((o) => rd8(N(o), u) === N(m![1])); }
  if ((m = /^What is the (greatest|least) number that rounds to (\d+) when rounded to the nearest (ten|hundred)\?$/.exec(Q))) { const u = U8(m[3]), R = N(m[2]); return is(m[1] === "greatest" ? R + u / 2 - 1 : R - u / 2); }
  if ((m = /^The table shows [^.]*\. Round the number for (\w+) to the nearest (ten|hundred)\.$/.exec(Q))) return is(rd8(tab()(m[1]), U8(m[2])));
  if ((m = /^The table shows [^.]*\. Which \w+ has a number that rounds to (\d+) when rounded to the nearest (ten|hundred)\?$/.exec(Q))) { const v = tab(), u = U8(m[2]); return exactlyOne((o) => rd8(v(o), u) === N(m![1])); }
  if ((m = /^The table shows [^.]*\. How many \w+ have numbers that round to (\d+) when rounded to the nearest (ten|hundred)\?$/.exec(Q))) { tab(); const u = U8(m[2]); return is((p as { rows: [string, number][] }).rows.filter(([, x]) => rd8(x, u) === N(m![1])).length); }
  // ---- estimating ----
  if ((m = /^Estimate (\d+) ([+−]) (\d+): round each number to the nearest (ten|hundred) first\. What is the estimate\?$/.exec(Q))) { const u = U8(m[4]); return is(op8(m[2], rd8(N(m[1]), u), rd8(N(m[3]), u))); }
  if ((m = /^Rounded to the nearest (ten|hundred), (\d+) \+ (\d+) is about (\d+)\. Is the exact sum more or less than \4\?$/.exec(Q))) {
    const u = U8(m[1]), [a, b, E] = [N(m[2]), N(m[3]), N(m[4])], da = a - rd8(a, u), db = b - rd8(b, u);
    expect([rd8(a, u) + rd8(b, u), Math.sign(da), da !== 0]).toEqual([E, Math.sign(db), true]);
    return exactlyOne((o) => o === (da > 0 ? "More: both numbers were rounded down" : "Less: both numbers were rounded up"));
  }
  if ((m = /^Which (sum|difference) has an estimate of (\d+) when each number is rounded to the nearest hundred\?$/.exec(Q))) {
    const op = m[1] === "sum" ? "+" : "−";
    return exactlyOne((o) => { const r = new RegExp(`^(\\d+) ${op === "+" ? "\\+" : "−"} (\\d+)$`).exec(o); return !!r && op8(op, rd8(N(r[1]), 100), rd8(N(r[2]), 100)) === N(m![2]); });
  }
  if ((m = /^(.*) About (how many [^?]*)\? Round each number to the nearest (ten|hundred)\.$/.exec(Q))) { const [a, b] = two8(m[1]), u = U8(m[3]), op = / in all$/.test(m[2]) ? "+" : "−"; return is(op8(op, rd8(a, u), rd8(b, u))); }
  if ((m = /^(.*) (How many [^?]*)\? \w+ says (\d+)\. Round each number to the nearest ten\. Is \3 a reasonable answer\?$/.exec(Q))) {
    const [a, b] = two8(m[1]), op = / in all$/.test(m[2]) ? "+" : "−", X = op8(op, a, b), S = N(m[3]), E = op8(op, rd8(a, 10), rd8(b, 10));
    expect(S === X || Math.abs(S - X) >= 100, Q).toBe(true); return exactlyOne((o) => o === `${S === X ? "Yes" : "No"}: the estimate is ${E}`);
  }
  if ((m = /^Estimate (\d+) ([+−]) (\d+) with compatible numbers: change each number to the nearest numbers ending in 00, 25, 50 or 75\. What is the estimate\?$/.exec(Q))) return is(op8(m[2], c25(N(m[1])), c25(N(m[3]))));
  if ((m = /^(.*) About (how many [^?]*)\? Use compatible numbers: the nearest numbers ending in 00, 25, 50 or 75\.$/.exec(Q))) { const [a, b] = two8(m[1]), op = / in all$/.test(m[2]) ? "+" : "−"; return is(op8(op, c25(a), c25(b))); }
  if ((m = /^Which compatible numbers give the closest estimate of (\d+) ([+−]) (\d+)\?$/.exec(Q))) {
    const op = m[2], X = op8(op, N(m[1]), N(m[3])), d = (o: string) => { const r = new RegExp(`^(\\d+) ${op === "+" ? "\\+" : "−"} (\\d+)$`).exec(o)!; expect([N(r[1]) % 25, N(r[2]) % 25], o).toEqual([0, 0]); return Math.abs(op8(op, N(r[1]), N(r[2])) - X); };
    const best = Math.min(...opts.map(d)); return exactlyOne((o) => d(o) === best);
  }
  // ---- word problems to 100 ----
  const tail = (n: number, t: string, ask: RegExp) => { if (ask.test(t)) return is(n); expect(t, Q).toMatch(/^Which equation finds n, /); return withN(n); };
  if ((m = /^(\w+) had (\d+) stickers\. \1 got (\d+) more, then gave (\d+) away\. (.*)$/.exec(Q))) return tail(N(m[2]) + N(m[3]) - N(m[4]), m[5], /^How many stickers does \w+ have now\?$/);
  if ((m = /^A bus had (\d+) people on it\. At the first stop, (\d+) people got off and (\d+) people got on\. (.*)$/.exec(Q))) return tail(N(m[1]) - N(m[2]) + N(m[3]), m[4], /^How many people are on the bus now\?$/);
  if ((m = /^A shop had (\d+) kites\. It sold (\d+) in the morning and (\d+) in the afternoon\. (.*)$/.exec(Q))) return tail(N(m[1]) - N(m[2]) - N(m[3]), m[4], /^How many kites are left\?$/);
  if ((m = /^(\w+) had some (shells|marbles)\. \1 (?:found (\d+) more|lost (\d+) of them) and now has (\d+)\. (.*)$/.exec(Q))) return tail(m[3] ? N(m[5]) - N(m[3]) : N(m[5]) + N(m[4]), m[6], /^How many (shells|marbles) did \w+ have at first\?$/);
  if ((m = /^(\w+) has (\d+) cards\. (\w+) has (\d+) (fewer|more) cards than \1\. How many cards do they have together\?$/.exec(Q))) { const a = N(m[2]), b = N(m[4]); return is(a + (m[5] === "fewer" ? a - b : a + b)); }
  return null;
}

/** Topic 9: Fluently Add and Subtract Within 1,000. */
const dg9 = (n: number) => [Math.floor(n / 100) % 10, Math.floor(n / 10) % 10, n % 10];
const ex9 = (n: number) => { const [h, t, o] = dg9(n); return `${h * 100} + ${t * 10} + ${o}`; };
const und9 = (d: number[]) => 100 * d[0] + 10 * d[1] + d[2];
const blocks9 = ([h, t, o]: number[]) => `${h} ${h === 1 ? "flat" : "flats"}, ${t} ${t === 1 ? "rod" : "rods"} and ${o} ${o === 1 ? "cube" : "cubes"}`;
const carry9 = (a: number, b: number) => { const [, at, ao] = dg9(a), [, bt, bo] = dg9(b), co = ao + bo >= 10; return [co, at + bt + (co ? 1 : 0) >= 10]; };
const brk9 = (a: number, b: number) => { const [, at, ao] = dg9(a), [, bt, bo] = dg9(b), t1 = ao < bo; return [t1, at - (t1 ? 1 : 0) < bt]; };
const colAdd9 = (a: number, b: number, ten: boolean, hund: boolean) => { const [ah, at, ao] = dg9(a), [bh, bt, bo] = dg9(b), o = ao + bo, t = at + bt + (ten && o >= 10 ? 1 : 0); return 100 * (ah + bh + (hund && t >= 10 ? 1 : 0)) + 10 * (t % 10) + (o % 10); };
const slip9 = (a: number, b: number) => und9(dg9(a).map((x, i) => Math.abs(x - dg9(b)[i])));
/** Digits put in for the question marks, in order; no number starts with 0. */
const putDigits = (eq: string, ds: number[]) => { let k = 0; const s = eq.replace(/\?/g, () => String(ds[k++])); return k === ds.length && !/(^|[^\d])0\d/.test(s) ? s : null; };
function checkT9(q: Question): boolean | null {
  const opts = [q.answer, ...q.wrong.map((w) => w.option)], p = q.pic as CountPic | undefined, Q = q.question;
  const exactlyOne = (ok: (o: string) => boolean) => { expect(opts.filter(ok), Q).toEqual([q.answer]); return true; };
  const is = (n: number) => { expect(Number.isInteger(n) && n >= 0 && n <= 1000, `${Q}: ${n}`).toBe(true); return exactlyOne((o) => /^\d+$/.test(o) && N(o) === n); };
  const blank = (eq: string) => { expect(eq.split("___").length, Q).toBe(2); return exactlyOne((o) => /^\d+$/.test(o) && holds(fill(eq, N(o)))); };
  const withN = (n: number) => exactlyOne((o) => /\bn\b/.test(o) && holds(o.replace(/\bn\b/, String(n))));
  const tail = (n: number, t: string, ask: RegExp) => { if (ask.test(t)) return is(n); expect(t, Q).toMatch(/^Which equation finds n, /); return withN(n); };
  const most = () => { const v = opts.map(val), m = Math.max(...v); return exactlyOne((o) => val(o) === m); };
  const mat = () => { if (p?.kind !== "place2") throw new Error("no mat"); return [und9(p.a), und9(p.b)]; };
  const sub = () => { if (p?.kind !== "placeSub") throw new Error("no mat"); return [und9(p.a), und9(p.away)]; };
  const openL = () => { if (p?.kind !== "open") throw new Error("no open line"); return { start: p.start, total: sum(p.steps), p }; };
  let m: RegExpExecArray | null;
  // ---- adding ----
  if ((m = /^(\d+) is ([\d +]+) and (\d+) is ([\d +]+)\. Add the hundreds, the tens and the ones\. What is \1 \+ \3\?$/.exec(Q))) { expect([m[2], m[4]]).toEqual([ex9(N(m[1])), ex9(N(m[3]))]); return is(N(m[1]) + N(m[3])); }
  if ((m = /^Write (\d+) \+ (\d+) in expanded form: (.*)\. What is the missing part\?$/.exec(Q))) { const s = ex9(N(m[1]) + N(m[2])); return exactlyOne((o) => /^\d+$/.test(o) && fill(m![3], N(o)) === s); }
  if ((m = /^Find the missing part: (.*)\.$/.exec(Q))) return blank(m[1]);
  if (Q === "The mat shows two numbers in blocks. What is their sum?" || Q === "The mat shows two numbers in blocks. Make every trade you can. What is their sum?") { const [a, b] = mat(); return is(a + b); }
  if (Q === "Which addition do the blocks on the mat show?") { const [a, b] = mat(); return exactlyOne((o) => o === `${a} + ${b}`); }
  if ((m = /^The mat shows (\d+) \+ (\d+)\. Put all the blocks together\. How many flats, rods and cubes are there\?$/.exec(Q))) { const [a, b] = mat(); expect([a, b]).toEqual([N(m[1]), N(m[2])]); expect(carry9(a, b)).toEqual([false, false]); return exactlyOne((o) => o === blocks9(dg9(a + b))); }
  if ((m = /^The mat shows (\d+) \+ (\d+)\. \w+ puts (\d) more flats? and (\d) more rods? on the mat\. What number do all the blocks show now\?$/.exec(Q))) { const [a, b] = mat(); expect([a, b]).toEqual([N(m[1]), N(m[2])]); return is(a + b + 100 * N(m[3]) + 10 * N(m[4])); }
  if ((m = /^Find the sum: (\d+) \+ (\d+)\.$/.exec(Q)) || (m = /^Find the sum of (\d+) and (\d+)\.$/.exec(Q)) || (m = /^Add: (\d+) \+ (\d+)\. What is the sum\?$/.exec(Q))) return is(N(m[1]) + N(m[2]));
  if ((m = /^The columns (?:add|show) (\d+) \+ (\d+)\. (No place makes a new ten or hundred|Carry each new ten and hundred)\. What sum goes in the box\?$/.exec(Q))) {
    if (p?.kind !== "col") throw new Error("no columns"); const [a, b] = [N(m[1]), N(m[2])]; expect(p.nums).toEqual([a, b]);
    if (m[3].startsWith("No")) expect(carry9(a, b)).toEqual([false, false]); return is(a + b);
  }
  if ((m = /^Find the missing digit: (.*)\.$/.exec(Q))) { const eq = m[1]; expect(eq.split("?").length).toBe(2); return exactlyOne((o) => /^\d$/.test(o) && !!putDigits(eq, [N(o)]) && holds(putDigits(eq, [N(o)])!)); }
  if ((m = /^Find the missing digits: (.*)\. Which digits go in the boxes, in order\?$/.exec(Q))) { const eq = m[1]; expect(eq.split("?").length).toBe(3); return exactlyOne((o) => { const r = /^(\d) and (\d)$/.exec(o); const s = r && putDigits(eq, [N(r[1]), N(r[2])]); return !!s && holds(s); }); }
  if (Q === "Which addition needs no new ten or hundred?") return exactlyOne((o) => { const [a, b] = o.split(" + ").map(N); return carry9(a, b).every((x) => !x); });
  if ((m = /^What number added to (\d+) makes (\d+)\?$/.exec(Q))) return is(N(m[2]) - N(m[1]));
  if ((m = /^The mat shows (\d+) \+ (\d+) in blocks\. Which trades does the sum need\?$/.exec(Q))) { const [co, ct] = carry9(N(m[1]), N(m[2])); return exactlyOne((o) => o === (co && ct ? "Both trades" : co ? "10 cubes for 1 rod only" : ct ? "10 rods for 1 flat only" : "No trade")); }
  if ((m = /^The mat shows (\d+) \+ (\d+)\. After every trade, how many (rods|flats) are on the mat\?$/.exec(Q))) { const [a, b] = mat(); expect([a, b]).toEqual([N(m[1]), N(m[2])]); return is(dg9(a + b)[m[3] === "rods" ? 1 : 0]); }
  if ((m = /^(?:In expanded form, )?(\d+) \+ (\d+) = (\d+) \+ (\d+) \+ (\d+)\. (.*)$/.exec(Q))) {
    const [a, b] = [N(m[1]), N(m[2])], d = dg9(a).map((x, i) => (x + dg9(b)[i]) * [100, 10, 1][i]); expect([N(m[3]), N(m[4]), N(m[5])]).toEqual(d);
    if (m[6] === "What is the sum?") return is(a + b);
    if (m[6] === "Which shows the sum regrouped, with one digit in each place?") return exactlyOne((o) => o === ex9(a + b));
    const r = /^Regroup the (\d+) ones\. How many tens are there then\?$/.exec(m[6]); expect(r, Q).not.toBeNull(); expect(N(r![1])).toBe(d[2]); return is(d[1] / 10 + Math.floor(d[2] / 10));
  }
  if ((m = /^When you add (\d+) \+ (\d+) in columns, where do you write a carried 1\?$/.exec(Q))) { const [co, ct] = carry9(N(m[1]), N(m[2])); return exactlyOne((o) => o === (co && ct ? "Over the tens and the hundreds" : co ? "Over the tens only" : ct ? "Over the hundreds only" : "Nowhere: nothing is carried")); }
  if ((m = /^(\w+) adds (\d+) \+ (\d+) and writes (\d+)\. What did \1 forget\?$/.exec(Q))) {
    const [a, b, w] = [N(m[2]), N(m[3]), N(m[4])], ws = [colAdd9(a, b, false, true), colAdd9(a, b, true, false), colAdd9(a, b, false, false)]; expect(new Set(ws).size).toBe(3); expect(w).not.toBe(a + b);
    return exactlyOne((o) => o === ["The new ten", "The new hundred", "The new ten and the new hundred"][ws.indexOf(w)]);
  }
  if (Q === "Which number sentence is true?") return exactlyOne(holds);
  if (Q === "Which sum is the greatest?" || Q === "Which difference is the greatest?" || Q === "Which has the greatest value?") return most();
  if ((m = /^Each Out number is its In number plus (?:the|a) rule\. (.*)$/.exec(Q))) {
    if (p?.kind !== "io") throw new Error("no table"); const r = p.rule ?? p.outs[0] - p.ins[0];
    p.ins.forEach((x, c) => { if (!p.ask || p.ask[1] !== c) expect(p.outs[c] - x).toBe(r); });
    if (m[1] === "What Out number is hidden by the question mark?") { expect(p.ask![0]).toBe("out"); return is(p.ins[p.ask![1]] + r); }
    if (m[1] === "What In number is hidden by the question mark?") { expect(p.ask![0]).toBe("in"); return is(p.outs[p.ask![1]] - r); }
    expect(m[1]).toBe("The rule is missing. What number does the rule add?"); expect(p.rule).toBeUndefined(); return is(r);
  }
  if ((m = /^Add the (three|four) numbers: ([\d +]+)\. What is the sum\?$/.exec(Q))) { const l = m[2].split(" + ").map(N); expect(l.length).toBe(m[1] === "three" ? 3 : 4); return is(sum(l)); }
  if ((m = /^Which three numbers have a sum of (\d+)\?$/.exec(Q))) return exactlyOne((o) => o.split(" + ").length === 3 && val(o) === N(m![1]));
  // ---- stories ----
  if ((m = /^A lantern shop made (\d+) red lanterns and (\d+) gold lanterns\. (.*)$/.exec(Q))) return tail(N(m[1]) + N(m[2]), m[3], /^How many lanterns did it make in all\?$/);
  if ((m = /^A train had (\d+) people on it\. At the next station, (\d+) more people got on\. (.*)$/.exec(Q))) return tail(N(m[1]) + N(m[2]), m[3], /^How many people are on the train now\?$/);
  if ((m = /^A school planted (\d+) tulip bulbs in the fall and (\d+) tulip bulbs in the spring\. (.*)$/.exec(Q))) return tail(N(m[1]) + N(m[2]), m[3], /^How many tulip bulbs did it plant in all\?$/);
  if ((m = /^The museum had (\d+) visitors on Saturday\. On Sunday it had (\d+) more visitors than on Saturday\. (.*)$/.exec(Q))) {
    const [a, b] = [N(m[1]), N(m[2])]; if (m[3] === "How many visitors came on the two days together?") return is(2 * a + b); return tail(a + b, m[3], /^How many visitors came on Sunday\?$/);
  }
  if ((m = /^(\w+)'s class collected (\d+) bottle caps\. (\w+)'s class collected (\d+) more bottle caps than \1's class\. (.*)$/.exec(Q))) return tail(N(m[2]) + N(m[4]), m[5], /^How many bottle caps did \w+'s class collect\?$/);
  if ((m = /^A school collected (\d+) cans on Monday, (\d+) cans on Tuesday and (\d+) cans on Wednesday\. (.*)$/.exec(Q))) return tail(N(m[1]) + N(m[2]) + N(m[3]), m[4], /^How many cans did it collect in all\?$/);
  if ((m = /^A farm has (\d+) hens, (\d+) ducks and (\d+) geese\. (.*)$/.exec(Q))) return tail(N(m[1]) + N(m[2]) + N(m[3]), m[4], /^How many birds does the farm have in all\?$/);
  if ((m = /^Three classes folded paper cranes: (\d+), (\d+) and (\d+)\. (.*)$/.exec(Q))) return tail(N(m[1]) + N(m[2]) + N(m[3]), m[4], /^How many paper cranes did they fold in all\?$/);
  if ((m = /^In three days a school collected (\d+) cans\. It collected (\d+) cans on Monday and (\d+) cans on Tuesday\. How many cans did it collect on Wednesday\?$/.exec(Q))
    || (m = /^A farm has (\d+) hens, ducks and geese\. (\d+) are hens and (\d+) are ducks\. How many geese are there\?$/.exec(Q))
    || (m = /^Three classes folded (\d+) paper cranes\. The first class folded (\d+) and the second (\d+)\. How many paper cranes did the third class fold\?$/.exec(Q))) return is(N(m[1]) - N(m[2]) - N(m[3]));
  // ---- subtracting ----
  if ((m = /^The open number line takes (\d+) from (\d+): back by hundreds, then tens, then ones\. Where does it end\?$/.exec(Q))) { const l = openL(); expect([l.start, -l.total, !!l.p.end]).toEqual([N(m[2]), N(m[1]), false]); return is(N(m[2]) - N(m[1])); }
  if (Q === "Which subtraction does the open number line show?") { const l = openL(); expect(l.total < 0).toBe(true); return exactlyOne((o) => o === `${l.start} − ${-l.total}`); }
  if ((m = /^The open number line shows (\d+) − (\d+)\. How long is the jump with the question mark\?$/.exec(Q))) { const l = openL(); expect([l.start, -l.total]).toEqual([N(m[1]), N(m[2])]); return is(-l.p.steps[l.p.askStep!]); }
  if ((m = /^\w+ finds (\d+) − (\d+) by counting up on the open number line, from \2 to \1\. What is the difference\?$/.exec(Q))) { const l = openL(); expect([l.start, l.start + l.total]).toEqual([N(m[2]), N(m[1])]); return is(l.total); }
  if ((m = /^Find the difference: (\d+) − (\d+)\.$/.exec(Q)) || (m = /^Subtract: (\d+) − (\d+)\.$/.exec(Q)) || (m = /^Use expanded form to subtract (\d+) − (\d+)\. What is the difference\?$/.exec(Q))
    || (m = /^What is the difference between (\d+) and (\d+)\?$/.exec(Q)) || (m = /^Subtract across zeros: (\d+) − (\d+)\. What is the difference\?$/.exec(Q))) return is(N(m[1]) - N(m[2]));
  if ((m = /^The columns (?:take (\d+) from (\d+)\. No ten or hundred needs breaking|show (\d+) − (\d+)\. Break a ten and a hundred)\. What difference goes in the box\?$/.exec(Q))) {
    if (p?.kind !== "col") throw new Error("no columns"); const [a, b] = m[1] ? [N(m[2]), N(m[1])] : [N(m[3]), N(m[4])]; expect([p.nums, p.op]).toEqual([[a, b], "−"]);
    expect(brk9(a, b)).toEqual(m[1] ? [false, false] : [true, true]); return is(a - b);
  }
  if ((m = /^Which addition is the check for (\d+) − (\d+) = (\d+)\?$/.exec(Q))) { const [a, b, d] = [N(m[1]), N(m[2]), N(m[3])]; expect(a - b).toBe(d); return exactlyOne((o) => (o === `${d} + ${b} = ${a}` || o === `${b} + ${d} = ${a}`)); }
  if ((m = /^The mat shows a number in blocks, and some blocks are crossed out\.(?: A rod or a flat was broken where it was needed\.)? What number do the blocks that are not crossed out show\?$/.exec(Q))) { const [a, b] = sub(); return is(a - b); }
  if (Q === "Which subtraction do the blocks show?") { const [a, b] = sub(); return exactlyOne((o) => o === `${a} − ${b}`); }
  if ((m = /^The mat shows (\d+) − (\d+)\. (.*)$/.exec(Q))) {
    const [a, b] = sub(); expect([a, b]).toEqual([N(m[1]), N(m[2])]); const t = m[3];
    if (t === "How many flats, rods and cubes are not crossed out?") return exactlyOne((o) => o === blocks9(dg9(a - b)));
    const r = /^\w+ crosses out (\d) more flats? and (\d) more rods?\. What number is left now\?$/.exec(t);
    if (r) return is(a - b - 100 * N(r[1]) - 10 * N(r[2]));
    const k = /^After the breaks, how many (rods|flats) are not crossed out\?$/.exec(t); expect(k, Q).not.toBeNull();
    const [t1, h1] = brk9(a, b); expect([p?.kind === "placeSub" && p.brk ? p.brk : [false, false]]).toEqual([[h1, t1]]); return is(dg9(a - b)[k![1] === "rods" ? 1 : 0]);
  }
  if ((m = /^To take (\d+) from (\d+) with blocks, what must be broken\?$/.exec(Q))) { const [t1, h1] = brk9(N(m[2]), N(m[1])); return exactlyOne((o) => o === (t1 && h1 ? "A rod and a flat" : t1 ? "A rod into 10 cubes" : h1 ? "A flat into 10 rods" : "Nothing")); }
  if ((m = /^To subtract (\d+) − (\d+), write \1 again so each place has enough\. Which is right\?$/.exec(Q))) {
    const [a, b] = [N(m[1]), N(m[2])], [bh, bt, bo] = dg9(b);
    return exactlyOne((o) => { const [x, y, z] = o.split(" + ").map(N); return x + y + z === a && x % 100 === 0 && y % 10 === 0 && x >= bh * 100 && y >= bt * 10 && z >= bo && y < 200 && z < 20; });
  }
  if ((m = /^(\w+) subtracts (\d+) − (\d+) and writes (\d+)\. What mistake did \1 make\?$/.exec(Q))) {
    const [a, b, w] = [N(m[2]), N(m[3]), N(m[4])], ws = [slip9(a, b), a - b + 10, a - b + 100]; expect(new Set([...ws, a - b]).size).toBe(4);
    return exactlyOne((o) => o === ["The smaller digit was taken from the bigger one", "A ten was broken, but the tens were not made one less", "A hundred was broken, but the hundreds were not made one less"][ws.indexOf(w)]);
  }
  if ((m = /^Take (\d+) away from (\d+)\. What is left\?$/.exec(Q))) return is(N(m[2]) - N(m[1]));
  if ((m = /^Which subtraction has a difference of (\d+)\?$/.exec(Q))) return exactlyOne((o) => / − /.test(o) && val(o) === N(m![1]));
  if ((m = /^(\w+) says (\d+) − (\d+) = (\d+)\. Check with addition\. Is \1 right\?$/.exec(Q))) {
    const [a, b, D] = [N(m[2]), N(m[3]), N(m[4])];
    return exactlyOne((o) => { const r = /^(Yes|No): (\d+) \+ (\d+) = (\d+)$/.exec(o); return !!r && N(r[2]) === D && N(r[3]) === b && N(r[2]) + N(r[3]) === N(r[4]) && (r[1] === "Yes") === (N(r[4]) === a); });
  }
  if ((m = /^Take (\d+) away from a number and (\d+) is left\. What is the number\?$/.exec(Q))) return is(N(m[1]) + N(m[2]));
  if ((m = /^To subtract (\d+) − (\d+), how can you write \1 so every place has enough\?$/.exec(Q))) {
    const [a, b] = [N(m[1]), N(m[2])], [bh, bt, bo] = dg9(b);
    return exactlyOne((o) => { const r = /^(\d+) hundreds, (\d+) tens, (\d+) ones$/.exec(o); return !!r && 100 * N(r[1]) + 10 * N(r[2]) + N(r[3]) === a && N(r[1]) >= bh && N(r[2]) >= bt && N(r[3]) >= bo; });
  }
  if ((m = /^\w+ finds (\d+) − (\d+) by taking 1 from both numbers: (\d+) − (\d+)\. What is the difference\?$/.exec(Q))) { expect([N(m[3]), N(m[4])]).toEqual([N(m[1]) - 1, N(m[2]) - 1]); return is(N(m[1]) - N(m[2])); }
  if ((m = /^A concert hall had (\d+) chairs set out\. Then (\d+) chairs were put away\. How many chairs are still set out\?$/.exec(Q)) || (m = /^A shop had (\d+) paper fans and sold (\d+) of them\. How many paper fans does the shop have left\?$/.exec(Q))
    || (m = /^A bakery baked (\d+) buns and (\d+) rolls\. How many more buns than rolls did it bake\?$/.exec(Q))) return is(N(m[1]) - N(m[2]));
  if ((m = /^(\w+)'s team scored (\d+) points\. (\w+)'s team scored (\d+) points\. How many fewer points did \3's team score\?$/.exec(Q))) return is(N(m[2]) - N(m[4]));
  if ((m = /^A box had (\d+) beads\. After (\w+) used some, (\d+) beads are left\. How many beads did \2 use\?$/.exec(Q))) return is(N(m[1]) - N(m[3]));
  if ((m = /^(\w+) gave away (\d+) stamps and has (\d+) stamps left\. How many stamps did \1 have at first\?$/.exec(Q))) return is(N(m[2]) + N(m[3]));
  if ((m = /^The same number goes in both blanks: (.*) and (.*)\. What is the number\?$/.exec(Q))) return exactlyOne((o) => /^\d+$/.test(o) && holds(fill(m![1], N(o))) && holds(fill(m![2], N(o))));
  if ((m = /^What number makes the sentence true\? (.*)$/.exec(Q))) return blank(m[1]);
  if ((m = /^(?:Subtract place by place: |Subtract in expanded form: |Add or subtract: )?(.*___.*)\. What number goes in the blank\?$/.exec(Q))) return blank(m[1]);
  // ---- problem solving ----
  if ((m = /^A theater has (\d+) seats\. (\d+) people sat down before the show, and (\d+) more came in later\. How many seats are still empty\?$/.exec(Q))) return is(N(m[1]) - N(m[2]) - N(m[3]));
  if ((m = /^(\w+) had (\d+) stamps, bought (\d+) more, then gave (\d+) to a friend\. How many stamps does \1 have now\?$/.exec(Q))) return is(N(m[2]) + N(m[3]) - N(m[4]));
  if ((m = /^A shop had (\d+) paper cranes\. It sold (\d+) of them and then made (\d+) more\. How many paper cranes does it have now\?$/.exec(Q))) return is(N(m[1]) - N(m[2]) + N(m[3]));
  if ((m = /^(\w+) says (\d+) ([+−]) (\d+) is (more|less) than (\d+)\. Is \1 right\?$/.exec(Q))) {
    const v = val(`${m[2]} ${m[3]} ${m[4]}`), k = N(m[6]), yes = m[5] === "more" ? v > k : v < k; expect(v).not.toBe(k);
    return exactlyOne((o) => o === `${yes ? "Yes" : "No"}: ${m![2]} ${m![3]} ${m![4]} = ${v}`);
  }
  if ((m = /^What number is (\d+) (more|less) than (\d+)\?$/.exec(Q))) return is(m[2] === "more" ? N(m[3]) + N(m[1]) : N(m[3]) - N(m[1]));
  if ((m = /^Start at (\d+)\. Add (\d+), then subtract (\d+)\. Where do you end\?$/.exec(Q))) return is(N(m[1]) + N(m[2]) - N(m[3]));
  if ((m = /^Two numbers have a sum of (\d+) and a difference of (\d+)\. What is the (greater|smaller) number\?$/.exec(Q))) { const [s, d] = [N(m[1]), N(m[2])]; return is(m[3] === "greater" ? (s + d) / 2 : (s - d) / 2); }
  if ((m = /^Which two numbers have a sum of (\d+) and a difference of (\d+)\?$/.exec(Q))) { const [s, d] = [N(m[1]), N(m[2])]; return exactlyOne((o) => { const r = /^(\d+) and (\d+)$/.exec(o); return !!r && N(r[1]) + N(r[2]) === s && Math.abs(N(r[1]) - N(r[2])) === d; }); }
  if ((m = /^(\w+) and (\w+) have (\d+) shells together\. \1 has (\d+) more shells than \2\. How many shells does (\w+) have\?$/.exec(Q))) { const [s, d] = [N(m[3]), N(m[4])]; return is(m[5] === m[1] ? (s + d) / 2 : (s - d) / 2); }
  return null;
}

/** Topic 10: Multiply by Multiples of 10. */
function checkT10(q: Question): boolean | null {
  const opts = [q.answer, ...q.wrong.map((w) => w.option)], p = q.pic as CountPic | undefined, Q = q.question;
  const exactlyOne = (ok: (o: string) => boolean) => { expect(opts.filter(ok), Q).toEqual([q.answer]); return true; };
  const is = (n: number) => { expect(Number.isInteger(n) && n > 0 && n <= 1000, `${Q}: ${n}`).toBe(true); return exactlyOne((o) => /^\d+$/.test(o) && N(o) === n); };
  const tens = (m: number) => { expect(m % 10 === 0 && m >= 20 && m <= 90, `${Q}: ${m}`).toBe(true); return m; };
  const blank = (l: string, r: string) => exactlyOne((o) => /^\d+$/.test(o) && val(fill(l, N(o))) === val(fill(r, N(o))));
  const g = () => { if (p?.kind !== "pgraph") throw new Error("no picture graph"); tens(p.key); for (const [, v] of p.rows) expect(v % p.key).toBe(0); return p; };
  const row = (l: string) => { const r = g().rows.find(([x]) => x === l); expect(r, `${Q}: ${l}`).toBeDefined(); return r![1]; };
  let m: RegExpExecArray | null;
  // ---- patterns and place value ----
  if ((m = /^Use the fact (\d) × (\d) = (\d+)\. What is \1 × (\d+)\?$/.exec(Q))) { expect(N(m[1]) * N(m[2])).toBe(N(m[3])); expect(tens(N(m[4]))).toBe(10 * N(m[2])); return is(N(m[1]) * N(m[4])); }
  if ((m = /^Count by (\d+)s: \1, (\d+), (\d+), … What is (\d) × \1\?$/.exec(Q))) { const k = tens(N(m[1])); expect([N(m[2]), N(m[3])]).toEqual([2 * k, 3 * k]); return is(N(m[4]) * k); }
  if ((m = /^(\d+ × ___|___ × \d+) = (\d+)\. What number goes in the blank\?$/.exec(Q))) return blank(m[1], m[2]);
  if ((m = /^(\d) × (\d+) = (\d+)\. Use it to find \1 × (\d+)\.$/.exec(Q))) { expect(N(m[1]) * tens(N(m[2]))).toBe(N(m[3])); expect(N(m[4])).toBe(N(m[2]) + 10); return is(N(m[1]) * tens(N(m[4]))); }
  if ((m = /^What is (\d+) × (\d+)\?$/.exec(Q))) { const [a, b] = [N(m[1]), N(m[2])]; tens(Math.max(a, b)); expect(Math.min(a, b)).toBeLessThan(10); return is(a * b); }
  if ((m = /^(\d) × (\d+) is \1 × (\d) tens\. How many tens is that\?$/.exec(Q))) { expect(tens(N(m[2]))).toBe(10 * N(m[3])); return is(N(m[1]) * N(m[3])); }
  if ((m = /^Think of (\d+) as (\d) tens\. What is (\d) × \1\?$/.exec(Q))) { expect(tens(N(m[1]))).toBe(10 * N(m[2])); return is(N(m[3]) * N(m[1])); }
  if ((m = /^Which is the same as (\d) × (\d+)\?$/.exec(Q))) { const P = N(m[1]) * tens(N(m[2])); return exactlyOne((o) => { const r = /^(\d+) (ones|tens|hundreds)$/.exec(o); return !!r && N(r[1]) * { ones: 1, tens: 10, hundreds: 100 }[r[2] as "ones"] === P; }); }
  if ((m = /^A box holds (\d+) crayons\. The art room has (\d) boxes\. How many crayons are in the boxes\?$/.exec(Q))
    || (m = /^Each bus takes (\d+) children to the lantern show\. (\d) buses go\. How many children ride the buses\?$/.exec(Q))
    || (m = /^A page of a sticker book holds (\d+) stickers\. \w+ fills (\d) pages\. How many stickers are on the pages\?$/.exec(Q))
    || (m = /^One string has (\d+) beads\. \w+ makes (\d) strings\. How many beads are on the strings\?$/.exec(Q))) return is(tens(N(m[1])) * N(m[2]));
  if (Q === "Which product is the greatest?") { const v = opts.map(val); return exactlyOne((o) => val(o) === Math.max(...v)); }
  if ((m = /^(\w+) has (\d) bags of (\d+) marbles and (\d) bags of (\d+) marbles\. How many marbles does \1 have\?$/.exec(Q))) return is(N(m[2]) * tens(N(m[3])) + N(m[4]) * tens(N(m[5])));
  // ---- properties ----
  if ((m = /^Which shows (\d) × (\d+) as a basic fact times 10\?$/.exec(Q))) { const P = N(m[1]) * tens(N(m[2])); return exactlyOne((o) => /^\(\d × \d\) × 10$/.test(o) && val(o) === P); }
  if ((m = /^(\d) × (\d+) = \(\1 × (\d)\) × 10 = ___ × 10\. What number goes in the blank\?$/.exec(Q))) { expect(tens(N(m[2]))).toBe(10 * N(m[3])); return blank(`${m[1]} × ${m[2]}`, "___ × 10"); }
  if ((m = /^([\d ×]+) = ([\d ×+]+___)\. What number goes in the blank\?$/.exec(Q))) return blank(m[1], m[2]);
  if ((m = /^Which is NOT equal to (\d) × (\d+)\?$/.exec(Q))) { const P = N(m[1]) * tens(N(m[2])); return exactlyOne((o) => val(o) !== P); }
  // ---- picture graphs ----
  const G = "(?:the lanterns a shop sold each day|the people who rode the boat each day|the cans each class collected|the paper cranes each team folded)";
  const V = "(lanterns|people|cans|paper cranes) (were sold|rode the boat|were collected|were folded) (?:on|by the|by)";
  if ((m = new RegExp(`^The picture graph shows ${G}\\. Which row stands for (\\d+)\\?$`).exec(Q))) { g(); return exactlyOne((o) => row(o) === N(m![1])); }
  if ((m = new RegExp(`^The picture graph shows ${G}\\. How many more ${V} ([\\w ]+) than (?:on|by the|by) ([\\w ]+)\\?$`).exec(Q))) return is(row(m[3]) - row(m[4]));
  if ((m = new RegExp(`^The picture graph shows ${G}\\. How many ${V} ([\\w ]+) and (?:on|by the|by) ([\\w ]+) together\\?$`).exec(Q))) return is(row(m[3]) + row(m[4]));
  if ((m = new RegExp(`^The picture graph shows ${G}\\. How many ${V} ([\\w ]+)\\?$`).exec(Q))) return is(row(m[3]));
  if ((m = new RegExp(`^The picture graph shows ${G}\\. (\\d+) ${V} ([\\w ]+)\\. How many pictures go in the \\4 row\\?$`).exec(Q))) { const P = g(); expect(P.rows[P.ask!][0]).toBe(m[4]); expect(row(m[4])).toBe(N(m[1])); return is(N(m[1]) / P.key); }
  if ((m = new RegExp(`^The picture graph shows ${G}\\. Its key is hidden\\. The ([\\w ]+) row stands for (\\d+)\\. How many [\\w ]+ does each picture stand for\\?$`).exec(Q))) { const P = g(); expect(P.keyHide).toBe(true); expect(row(m[1])).toBe(N(m[2])); return is(P.key); }
  return null;
}

/** Topic 11: Use Operations with Whole Numbers to Solve Problems. */
function checkT11(q: Question): boolean | null {
  const opts = [q.answer, ...q.wrong.map((w) => w.option)], Q = q.question;
  const exactlyOne = (ok: (o: string) => boolean) => { expect(opts.filter(ok), Q).toEqual([q.answer]); return true; };
  const is = (n: number) => { expect(Number.isInteger(n) && n > 0 && n <= 1000, `${Q}: ${n}`).toBe(true); return exactlyOne((o) => /^\d+$/.test(o) && N(o) === n); };
  const eqN = (n: number) => { expect(Number.isInteger(n) && n > 0, `${Q}: ${n}`).toBe(true); return exactlyOne((o) => / = /.test(o) && /\bn\b/.test(o) && holds(o.replace(/\bn\b/g, String(n)))); };
  const end = (rest: string, n: number) => (/^Which equation finds n, [\w ]+\?$/.test(rest) ? eqN(n) : /^How many [\w ]+\?$/.test(rest) ? is(n) : null);
  const r100 = (x: number) => Math.round(x / 100) * 100;
  let m: RegExpExecArray | null;
  // ---- 11-1 ----
  if ((m = /^A bakery baked (\d+) buns\. It sold (\d+) in the morning and (\d+) in the afternoon\. How many buns are left\?$/.exec(Q))) return is(N(m[1]) - N(m[2]) - N(m[3]));
  if ((m = /^A library had (\d+) books\. It bought (\d+) more, then lent out (\d+)\. How many books are in the library now\?$/.exec(Q))) return is(N(m[1]) + N(m[2]) - N(m[3]));
  if ((m = /^(\w+)'s team scored (\d+) points\. (\w+)'s team scored (\d+) (fewer|more) points\. How many points did the two teams score in all\?$/.exec(Q))) { const a = N(m[2]), b = N(m[4]); return is(a + (m[5] === "fewer" ? a - b : a + b)); }
  if ((m = /^(\w+) read (\d+) pages in May and (\d+) pages in June\. (\w+) read (\d+) pages\. How many more pages did \4 read than \1\?$/.exec(Q))) return is(N(m[5]) - N(m[2]) - N(m[3]));
  if ((m = /^A school wants to collect (\d+) cans\. Class A collected (\d+) cans and Class B collected (\d+) cans\. How many more cans do they need\?$/.exec(Q))) return is(N(m[1]) - N(m[2]) - N(m[3]));
  if ((m = /^A farm had some eggs\. It sold (\d+) eggs, then its hens laid (\d+) more\. Now it has (\d+) eggs\. How many eggs did the farm have at first\?$/.exec(Q))) return is(N(m[3]) - N(m[2]) + N(m[1]));
  // ---- 11-2 ----
  if ((m = /^A baker makes (\d) trays of (\d+) rolls\. The rolls go into bags of (\d)\. How many bags are filled\?$/.exec(Q))) return is(N(m[1]) * N(m[2]) / N(m[3]));
  if ((m = /^\w+ has (\d+) beads and makes (\d) strings with the same number of beads on each\. How many beads are on (\d) of the strings\?$/.exec(Q))) return is(N(m[1]) / N(m[2]) * N(m[3]));
  if ((m = /^A shelf has (\d) rows of (\d) jars\. Each jar holds (\d) cookies\. How many cookies are on the shelf\?$/.exec(Q))) return is(N(m[1]) * N(m[2]) * N(m[3]));
  if ((m = /^(\d+) crayons are packed equally into (\d) boxes\. The crayons of one box go into cups of (\d)\. How many cups does one box fill\?$/.exec(Q))) return is(N(m[1]) / N(m[2]) / N(m[3]));
  if ((m = /^\w+ has (\d) stickers\. \w+ has (\d) times as many stickers\. \w+ puts them in (\d) equal rows\. How many stickers are in each row\?$/.exec(Q))) return is(N(m[1]) * N(m[2]) / N(m[3]));
  if ((m = /^(\d) tickets cost (\d+) dollars\. How many dollars do (\d) tickets cost\?$/.exec(Q))) return is(N(m[2]) / N(m[1]) * N(m[3]));
  if ((m = /^(\d+) apples are put in bags of (\d)\. Which equation finds n, the number of bags\?$/.exec(Q))) return eqN(N(m[1]) / N(m[2]));
  if ((m = /^Some boxes hold (\d) crayons each\. There are (\d+) crayons in all\. n is the number of boxes\. Which equation shows the story\?$/.exec(Q))) return eqN(N(m[2]) / N(m[1]));
  if ((m = /^(\d) vans carry (\d+) children, the same number in each van\. In \1 × n = \2, what is n\?$/.exec(Q))) return is(N(m[2]) / N(m[1]));
  if ((m = /^(\d) (?:vans carry|shelves hold) (\d+) (?:children|books), the same number (?:in each van|on each shelf)\. \w+ writes (.+)\. What does n stand for\?$/.exec(Q))) {
    const k = N(m[1]), T = N(m[2]), eq = m[3];
    const v = (o: string) => (/ in each | on each /.test(o) ? T / k : /^The number of /.test(o) ? k : / in all$/.test(o) ? T : NaN);
    return exactlyOne((o) => Number.isFinite(v(o)) && holds(eq.replace(/\bn\b/g, String(v(o)))));
  }
  if ((m = /^(\d) boxes hold (\d+) pens each\. The pens are shared equally by (\d) children\. Which equation finds n, the pens each child gets\?$/.exec(Q))) return eqN(N(m[1]) * N(m[2]) / N(m[3]));
  if ((m = /^\w+ has (\d+) cards in (\d) equal piles\. \w+ has (\d) times as many cards as one pile\. In \(\1 ÷ \2\) × \3 = n, what is n\?$/.exec(Q))) return is(N(m[1]) / N(m[2]) * N(m[3]));
  // ---- 11-3 ----
  if ((m = /^A shop has (\d) boxes of (\d+) lanterns and (\d+) more lanterns on a shelf\. (.+)$/.exec(Q))) return end(m[4], N(m[1]) * N(m[2]) + N(m[3]));
  if ((m = /^(\w+) buys (\d) packs of (\d+) stickers and gives (\d+) stickers away\. (.+)$/.exec(Q))) return end(m[5], N(m[2]) * N(m[3]) - N(m[4]));
  if ((m = /^(\d+) children and (\d+) adults go on a trip\. Each van holds (\d) people, and every van is full\. (.+)$/.exec(Q))) return end(m[4], (N(m[1]) + N(m[2])) / N(m[3]));
  if ((m = /^(\d+) pencils are shared equally by (\d) children\. Then the teacher gives each child (\d) more pencils\. (.+)$/.exec(Q))) return end(m[4], N(m[1]) / N(m[2]) + N(m[3]));
  if ((m = /^A farm collects (\d+) eggs\. (\d+) eggs are broken\. The other eggs go into cartons of (\d)\. (.+)$/.exec(Q))) return end(m[4], (N(m[1]) - N(m[2])) / N(m[3]));
  if ((m = /^(\w+) has (\d+) cards\. (\w+) has (\d) times as many cards as \1\. (.+)$/.exec(Q))) return end(m[5], N(m[2]) + N(m[2]) * N(m[4]));
  if ((m = /^(\w+) had some stickers\. \1 bought (\d) packs of (\d+) stickers and now has (\d+)\. (Which equation finds n, the stickers \1 had at first\?|In n \+ \2 × \3 = \4, what is n\?)$/.exec(Q))) { const n = N(m[4]) - N(m[2]) * N(m[3]); return m[5].startsWith("Which") ? eqN(n) : is(n); }
  if ((m = /^(\w+) had (\d) bags of (\d+) marbles and gave some away\. Now \1 has (\d+)\. In \2 × \3 − n = \4, what is n\?$/.exec(Q))) return is(N(m[2]) * N(m[3]) - N(m[4]));
  if ((m = /^Each box had (\d+) cupcakes\. (\d) cupcakes were eaten from each box\. There are (\d) boxes\. Which equation finds n, the cupcakes left\?$/.exec(Q))) return eqN((N(m[1]) - N(m[2])) * N(m[3]));
  // ---- 11-4 ----
  const rs = (m = /^A shop had (\d+) cups\. It got (\d+) more cups and sold (\d+)\. (.+)$/.exec(Q)) ? [1, -1] : (m = /^A train had (\d+) people on it\. At a station (\d+) people got off and (\d+) people got on\. (.+)$/.exec(Q)) ? [-1, 1] : null;
  if (rs && m) {
    const [a, b, c] = [N(m[1]), N(m[2]), N(m[3])], n = a + rs[0] * b + rs[1] * c, E = r100(a) + rs[0] * r100(b) + rs[1] * r100(c), rest = m[4];
    if (/^Estimate with hundreds\. Which answer is reasonable for [\w ]+\?$/.test(rest)) { for (const o of opts) if (N(o) !== n) expect(Math.abs(N(o) - E), Q).toBeGreaterThanOrEqual(200); return is(n); }
    if (/^About how many [\w ]+\? Round each number to the nearest hundred\.$/.test(rest)) return is(E);
    let r: RegExpExecArray | null;
    if ((r = /^How many [\w ]+\? \w+ says (\d+)\. Estimate with hundreds\. Is \1 reasonable\?$/.exec(rest))) {
      const A = N(r[1]), d = Math.abs(A - E); expect(d < 150 || d >= 200, Q).toBe(true);
      return exactlyOne((o) => o === `${d < 150 ? "Yes" : "No"}: the estimate is ${E}`);
    }
    return null;
  }
  const crit = (A: number, v: Record<string, number>) => exactlyOne((o) => v[o] === A);
  if ((m = /^A cinema had (\d+) tickets\. It printed (\d+) more, then sold (\d+)\. How many tickets does the cinema have now\? (\w+) says (\d+)\. What did \4 do\?$/.exec(Q))) {
    const [a, b, c] = [N(m[1]), N(m[2]), N(m[3])];
    return crit(N(m[5]), { "Nothing: the answer is right": a + b - c, "Did only the first step": a + b, "Added the tickets sold": a + b + c, "Took away the tickets printed": a - b - c });
  }
  if ((m = /^A gift shop had (\d) boxes of (\d+) candles and sold (\d) candles\. How many candles are left\? (\w+) says (\d+)\. What did \4 do\?$/.exec(Q))) {
    const [a, b, c] = [N(m[1]), N(m[2]), N(m[3])];
    return crit(N(m[5]), { "Did only the first step": a * b, "Added the candles sold": a * b + c, "Took the sold candles from each box": a * (b - c), "Added the boxes instead of multiplying": a + b - c });
  }
  if ((m = /^A store has (\d) boxes of (\d+) cups and sells (\d+) cups\. Which answer is reasonable for the cups left\?$/.exec(Q))) {
    const [a, b, c] = [N(m[1]), N(m[2]), N(m[3])], E = a * b - r100(c);
    for (const o of opts) if (N(o) !== a * b - c) expect(Math.abs(N(o) - E), Q).toBeGreaterThanOrEqual(150);
    return is(a * b - c);
  }
  return null;
}

/** A sentence about an array of r rows of c: only its two factors and their product. */
const numsOk = (o: string, r: number, c: number) => bag((o.match(/\d+/g) ?? []).map(N)) === bag([r, c, r * c]);

/** Topic 12: Understand Fractions as Numbers. */
const DEN12: Record<string, number> = { halves: 2, thirds: 3, fourths: 4, sixths: 6, eighths: 8 };
/** "3/4", "2 1/2", "3" as [top, bottom]; null if not a number. */
const rat12 = (o: string): [number, number] | null => { const m = /^(?:(\d+) )?(\d+)\/(\d+)$/.exec(o); if (m) return [(m[1] ? N(m[1]) * N(m[3]) : 0) + N(m[2]), N(m[3])]; return /^\d+$/.test(o) ? [N(o), 1] : null; };
const same12 = (o: string, k: number, n: number) => { const r = rat12(o); return !!r && r[0] * n === k * r[1]; };
const inch12 = (o: string) => { const m = /^(.+) centimeters?$/.exec(o); return m ? rat12(m[1]) : null; };
type Sh12 = { n: number; k: number; gone: number; fair: boolean; A: number; areas: number[] };
function sh12(p: CountPic | undefined): Sh12 {
  if (p?.kind !== "share") throw new Error("no share");
  const s = p.s, ar = s.shape === "rect" ? s.parts.map((q) => Math.abs(q.reduce((a, c, i) => { const d = q[(i + 1) % q.length]; return a + c[0] * d[1] - d[0] * c[1]; }, 0)) / 2) : s.parts.map(([a, b]) => b - a);
  const A = s.shape === "rect" ? s.w * s.h : 360;
  expect(Math.abs(ar.reduce((a, b) => a + b, 0) - A) < 1e-6).toBe(true);
  return { n: s.parts.length, k: s.shade?.length ?? 0, gone: s.gone?.length ?? 0, fair: ar.every((x) => Math.abs(x - ar[0]) < 1e-6), A, areas: ar };
}
const bar12 = (p: CountPic | undefined) => { if (p?.kind !== "fbar") throw new Error("no bar"); return p.bars; };
const fl12 = (p: CountPic | undefined) => { if (p?.kind !== "fline") throw new Error("no number line"); return p; };
const near12 = (len: number, q: number) => Math.round(len * q);
function checkT12(q: Question): boolean | null {
  const opts = [q.answer, ...q.wrong.map((w) => w.option)], p = q.pic as CountPic | undefined, Q = q.question, OP = (o: string) => (q.optionPics ?? {})[o] as CountPic;
  const exactlyOne = (ok: (o: string) => boolean) => { expect(opts.filter(ok), Q).toEqual([q.answer]); return true; };
  const is = (n: number) => { expect(Number.isInteger(n) && n >= 0 && n <= 200, `${Q}: ${n}`).toBe(true); return exactlyOne((o) => /^\d+$/.test(o) && N(o) === n); };
  const fr = (k: number, n: number) => { expect(Number.isInteger(k) && Number.isInteger(n) && n > 0, `${Q}: ${k}/${n}`).toBe(true); expect(rat12(q.answer), Q).not.toBeNull(); return exactlyOne((o) => same12(o, k, n)); };
  const inches = (t: number, qq: number) => exactlyOne((o) => { const r = inch12(o); return !!r && r[0] * qq === t * r[1]; });
  const word = (n: number) => Object.keys(DEN12).find((w) => DEN12[w] === n)!;
  const pickSh = (ok: (x: Sh12) => boolean) => exactlyOne((o) => ok(sh12(OP(o))));
  const pickBar = (n: number, k: number) => exactlyOne((o) => { const b = bar12(OP(o)); return b.length === 1 && b[0].n === n && b[0].k === k; });
  let m: RegExpExecArray | null;
  // 12-1
  if ((m = /^This rectangle is cut into (\d+) parts with the same area\. How many squares are in each part\?$/.exec(Q))) { const s = sh12(p); expect([s.fair, s.n]).toEqual([true, N(m[1])]); return is(s.A / s.n); }
  if ((m = /^Which rectangle is cut into (\d+) equal parts\?$/.exec(Q))) return pickSh((x) => x.fair && x.n === N(m![1]));
  if ((m = /^The (\d+) parts of this rectangle have the same area\. What fraction of the area is the shaded part\?$/.exec(Q))) { const s = sh12(p); expect([s.fair, s.n, s.k]).toEqual([true, N(m[1]), 1]); return fr(1, s.n); }
  if (/^Which rectangle is NOT cut into equal parts\?$/.test(Q)) return pickSh((x) => !x.fair);
  if ((m = /^A rectangle has (\d+) rows of (\d+) squares\. It is cut into equal parts of (\d+) squares each\. What fraction of the rectangle is each part\?$/.exec(Q))) return fr(N(m[3]), N(m[1]) * N(m[2]));
  if ((m = /^\w+ cuts a rectangle of (\d+) rows of (\d+) squares into (\d+) parts with the same area\. How many squares does each part have\?$/.exec(Q))) return is((N(m[1]) * N(m[2])) / N(m[3]));
  if ((m = /^How many straight cuts across a strip make (\w+)\?$/.exec(Q))) return is(DEN12[m[1]] - 1);
  if ((m = /^A [\w ]+ is cut into (\w+)\. Then each \w+ is cut in half\. What are the new parts called\?$/.exec(Q))) return exactlyOne((o) => o === word(2 * DEN12[m![1]]));
  if ((m = /^\w+ cuts this tray of (\d+) squares into (\w+)\. How many squares go in each \w+\?$/.exec(Q))) { const s = sh12(p); expect(s.A).toBe(N(m[1])); return is(s.A / DEN12[m[2]]); }
  if ((m = /^\w+ wants to cut a tray of (\d+) squares into (\w+)\. Which tray is cut the right way\?$/.exec(Q))) return pickSh((x) => x.fair && x.n === DEN12[m![2]] && x.A === N(m![1]));
  if ((m = /^A [\w ]+ is cut into (\w+)\. Each \w+ is cut into (\d+) equal pieces\. What fraction of the [\w ]+ is each piece\?$/.exec(Q))) return fr(1, DEN12[m[1]] * N(m[2]));
  if ((m = /^\w+ cuts a tray of (\d+) rows of (\d+) squares into equal parts of (\d+) squares each\. What are the parts called\?$/.exec(Q))) return exactlyOne((o) => o === word((N(m![1]) * N(m![2])) / N(m![3])));
  if (/^Which unit fraction of the (circle|rectangle) is shaded\?$/.test(Q)) { const s = sh12(p); expect([s.fair, s.k]).toEqual([true, 1]); return fr(1, s.n); }
  if ((m = /^Which model (?:shows|matches) (\d+)\/(\d+)(?: shaded)?\?$/.exec(Q))) return pickSh((x) => x.fair && x.n === N(m![2]) && x.k === N(m![1]));
  if (/^Parts the same size as the shaded part would fill this rectangle\. What unit fraction of the rectangle is shaded\?$/.test(Q)) { const s = sh12(p); expect(s.k).toBe(1); expect(s.A % s.areas[0]).toBe(0); return fr(s.areas[0], s.A); }
  if (/^The bar is 1 whole cut into equal parts\. Which unit fraction is shaded\?$/.test(Q)) { const [b] = bar12(p); expect(b.k).toBe(1); return fr(1, b.n); }
  if ((m = /^This shaded piece is 1\/(\d+) of a whole garden\. How many squares is the whole garden\?$/.exec(Q))) return is(sh12(p).A * N(m[1]));
  if ((m = /^(\w+) says the shaded part is 1\/(\d+) of the rectangle\. Is \1 right\?$/.exec(Q))) { const s = sh12(p); expect([s.n, s.k]).toEqual([N(m[2]), 1]); return exactlyOne((o) => o === (s.fair ? `Yes: the ${s.n} parts are equal` : "No: the parts are not equal")); }
  if ((m = /^\w+ cuts a (?:pizza|pie|cake) into (\d+) equal pieces and eats (\d+) (?:piece|of them)\. Which model shows the part \w+ eats\?$/.exec(Q))) return pickSh((x) => x.fair && x.n === N(m![1]) && x.k === N(m![2]));
  if (/^\w+ cut this (\w+) into equal pieces and ate the dashed piece\. What fraction of the \1 did \w+ eat\?$/.test(Q)) { const s = sh12(p); expect([s.fair, s.gone]).toEqual([true, 1]); return fr(1, s.n); }
  if ((m = /^(\d+) girls? and (\d+) boys? share a \w+ equally\. Each gets 1 piece\. What fraction of the \w+ does each child get\?$/.exec(Q))) return fr(1, N(m[1]) + N(m[2]));
  if (/^A (\w+) was cut into equal pieces\. After lunch only 1 piece is left\. What fraction of the \1 is left\?$/.test(Q)) { const s = sh12(p); expect([s.fair, s.gone]).toEqual([true, s.n - 1]); return fr(1, s.n); }
  if ((m = /^\w+, (\d+) friends and (\d+) parents? share a \w+ equally\. What fraction of the \w+ does each person get\?$/.exec(Q))) return fr(1, 1 + N(m[1]) + N(m[2]));
  if ((m = /^Two \w+s are the same size\. (\w+) cuts one into (\d+) equal pieces, (\w+) cuts the other into (\d+)\. Each eats 1 piece\. Who eats more\?$/.exec(Q))) { const [a, b] = [N(m[2]), N(m[4])]; return exactlyOne((o) => o === `${a < b ? m![1] : m![3]}: 1/${Math.min(a, b)} is more`); }
  // 12-2 and 12-3
  if ((m = /^How many (\w+) of this (?:circle|rectangle) are shaded\?$/.exec(Q))) { const s = sh12(p); expect([s.fair, s.n]).toEqual([true, DEN12[m[1]]]); return is(s.k); }
  if (/^The parts of this rectangle have the same area(?: but not the same shape)?\. (What fraction of it is shaded|Which fraction matches the shaded part)\?$/.test(Q) || /^Which fraction matches the shaded part of the model\?$/.test(Q)) { const s = sh12(p); expect(s.fair).toBe(true); return fr(s.k, s.n); }
  if (/^The parts of this rectangle have the same area\. What fraction of it is NOT shaded\?$/.test(Q) || /^Which fraction matches the white part of the model\?$/.test(Q)) { const s = sh12(p); expect(s.fair).toBe(true); return fr(s.n - s.k, s.n); }
  if ((m = /^(\d+) parts of size 1\/(\d+) are put together\. What fraction is that\?$/.exec(Q))) return fr(N(m[1]), N(m[2]));
  if (/^Which sentence about this model is NOT true\?$/.test(Q)) {
    const s = sh12(p); expect(s.fair).toBe(true);
    const truth = (o: string) => { let t: RegExpExecArray | null;
      if ((t = /^(\d+) parts of 1\/(\d+) are shaded$/.exec(o))) return N(t[1]) === s.k && N(t[2]) === s.n;
      if ((t = /^(\S+) is not shaded$/.exec(o))) return same12(t[1], s.n - s.k, s.n);
      if ((t = /^(\S+) is shaded$/.exec(o))) return same12(t[1], s.k, s.n);
      if ((t = /^It has (\d+) equal parts$/.exec(o))) return N(t[1]) === s.n;
      throw new Error(o); };
    return exactlyOne((o) => !truth(o));
  }
  if ((m = /^This rectangle has (\d+) squares in (\d+) equal parts\. (\d+)\/(\d+) of it is to be shaded\. How many squares is that\?$/.exec(Q))) { const s = sh12(p); expect([s.fair, s.n, s.A]).toEqual([true, N(m[2]), N(m[1])]); expect(N(m[4])).toBe(s.n); return is((s.A * N(m[3])) / s.n); }
  if ((m = /^How many parts of this model must be shaded to show (\d+)\/(\d+)\?$/.exec(Q))) { const s = sh12(p); expect([s.fair, s.n]).toEqual([true, N(m[2])]); return is(N(m[1])); }
  if ((m = /^\w+ wants to shade (\d+)\/(\d+) of this rectangle\. How many squares must \w+ shade\?$/.exec(Q))) return is((sh12(p).A * N(m[1])) / N(m[2]));
  if ((m = /^Which model does NOT show (\d+)\/(\d+) shaded\?$/.exec(Q))) return pickSh((x) => !(x.fair && x.n === N(m![2]) && x.k === N(m![1])));
  if ((m = /^\w+ shades (\d+)\/(\d+) of a rectangle of (\d+) rows of (\d+) squares\. How many squares stay white\?$/.exec(Q))) { const A = N(m[3]) * N(m[4]); return is(A - (A * N(m[1])) / N(m[2])); }
  if ((m = /^Which rectangle has (\d+)\/(\d+) of its squares shaded\?$/.exec(Q))) return pickSh((x) => x.k * N(m![2]) === N(m![1]) * x.A);
  if ((m = /^\w+ wrote a fraction for each model: A is (\S+), B is (\S+), C is (\S+), D is (\S+)\. Which fraction is wrong\?$/.exec(Q))) {
    if (p?.kind !== "shares") throw new Error("no shares");
    const bad = p.items.map((it, i) => { const s = sh12({ kind: "share", s: it }); expect(s.fair).toBe(true); return same12(m![i + 1], s.k, s.n) ? "" : `Model ${"ABCD"[i]}`; }).filter(Boolean);
    expect(bad.length, Q).toBe(1); return exactlyOne((o) => o === bad[0]);
  }
  if ((m = /^A model has (\d+) parts? of 1\/(\d+) shaded red and (\d+) parts? of 1\/\2 shaded blue\. Which fraction matches all the shaded parts\?$/.exec(Q))) return fr(N(m[1]) + N(m[3]), N(m[2]));
  if ((m = /^The bar is 1 whole\. What fraction of the bar is (shaded|NOT shaded)\?$/.exec(Q))) { const [b] = bar12(p); return fr(m[1] === "shaded" ? b.k : b.n - b.k, b.n); }
  if ((m = /^How many more parts of 1\/(\d+) would make the whole bar shaded\?$/.exec(Q))) { const [b] = bar12(p); expect(b.n).toBe(N(m[1])); return is(b.n - b.k); }
  if (/^Which sum of unit fractions matches the shaded part of the bar\?$/.test(Q)) { const [b] = bar12(p); return exactlyOne((o) => { const t = o.split(" + "); return t.length === b.k && t.every((x) => x === `1/${b.n}`); }); }
  if ((m = /^(\w+) says the bar shows (\d+\/\d+)\. What did \1 do\?$/.exec(Q))) {
    const [b] = bar12(p), D: Record<string, string> = { "Put the white parts at the bottom": `${b.k}/${b.n - b.k}`, "Counted the white parts on top": `${b.n - b.k}/${b.n}`, "Swapped the top and bottom": `${b.n}/${b.k}`, "Nothing: the fraction is right": `${b.k}/${b.n}` };
    return exactlyOne((o) => D[o] === m![2]);
  }
  if ((m = /^The two bars are the same length\. (\d+) parts of each are shaded\. Which bar has more shaded\?$/.exec(Q))) { const bs = bar12(p); expect(bs.every((x) => x.k === N(m![1]))).toBe(true); return exactlyOne((o) => o === `The bar of ${Math.min(...bs.map((x) => x.n))} parts`); }
  if ((m = /^Which bar shows (\d+)\/(\d+) shaded\?$/.exec(Q))) return pickBar(N(m[2]), N(m[1]));
  if ((m = /^Which bar shows (\d+)\/(\d+) NOT shaded\?$/.exec(Q))) return pickBar(N(m[2]), N(m[2]) - N(m[1]));
  if ((m = /^(\w+) shaded (\d+)\/(\d+) of a bar\. (\w+) shades the rest of the same bar\. Which bar shows \4's part shaded\?$/.exec(Q))) return pickBar(N(m[3]), N(m[3]) - N(m[2]));
  if ((m = /^\w+ shaded (\d+)\/(\d+) of a bar, then (\d+)\/\2 more\. Which bar shows it now\?$/.exec(Q))) return pickBar(N(m[2]), N(m[1]) + N(m[3]));
  if ((m = /^\w+ cuts a bar into (\w+), then cuts each part in half, and shades (\d+) of the small parts\. Which bar shows it\?$/.exec(Q))) return pickBar(2 * DEN12[m[1]], N(m[2]));
  if (/^\w+ ate the dashed pieces of this (\w+)\. What fraction of the \1 did \w+ eat\?$/.test(Q)) { const s = sh12(p); expect(s.fair).toBe(true); return fr(s.gone, s.n); }
  if ((m = /^A piece of (\d+) squares is 1\/(\d+) of a tray of brownies\. Which tray is the whole\?$/.exec(Q))) return pickSh((x) => x.A === N(m![1]) * N(m![2]));
  if ((m = /^This piece is (\d+)\/(\d+) of a garden\. How many squares is the whole garden\?$/.exec(Q))) return is((sh12(p).A / N(m[1])) * N(m[2]));
  if ((m = /^A banner is made of (\d+) equal stripes: (\d+) (?:is|are) red, (\d+) (?:is|are) blue and the rest are green\. What fraction of the banner is green\?$/.exec(Q))) return fr(N(m[1]) - N(m[2]) - N(m[3]), N(m[1]));
  if ((m = /^\w+ ate (\d+)\/(\d+) of a \w+ and \w+ ate (\d+)\/\2 of it\. Which model shows what they ate together\?$/.exec(Q))) return pickSh((x) => x.fair && x.n === N(m![2]) && x.k === N(m![1]) + N(m![3]));
  // 12-4 and 12-5: number lines
  if (/^(?:This number line goes from 0 to 2\. )?What fraction is at the red dot(?: on the number line)?\?$/.test(Q)) { const L = fl12(p); if (Q.startsWith("This")) expect(L.to).toBe(2); return fr(L.dot!, L.n); }
  if ((m = /^What fraction is at point ([A-D])\?$/.exec(Q))) { const L = fl12(p); return fr(L.pts!.find(([, l]) => l === m![1])![0], L.n); }
  if ((m = /Which point (?:is at|shows|should \w+ mark)|graphs/.exec(Q)) && /Which point/.test(Q)) {
    const L = fl12(p), fs = [...Q.matchAll(/(\d+)\/(\d+)/g)], [, a, b] = fs[fs.length - 1];
    if (/from 0 to 2/.test(Q)) expect(L.to).toBe(2);
    return exactlyOne((o) => { const t = L.pts!.find(([, l]) => `Point ${l}` === o); return !!t && t[0] * N(b) === N(a) * L.n; });
  }
  if ((m = /^The number line shows (\d+)\/(\d+)\. What fraction goes in the box\?$/.exec(Q))) { const L = fl12(p); expect(L.labs!.map((t) => t * N(m![2]))).toEqual([N(m[1]) * L.n]); return fr(L.ask!, L.n); }
  if ((m = /^How many hops of 1\/(\d+) from 0 reach (\d+)\/\1\?$/.exec(Q))) { expect(fl12(p).n).toBe(N(m[1])); return is(N(m[2])); }
  if ((m = /^(\w+) wants to graph (\d+)\/(\d+) and puts the dot here\. What did \1 do\?$/.exec(Q))) {
    const L = fl12(p), k = N(m[2]), n = N(m[3]); expect(L.n).toBe(n);
    const D: Record<string, number> = { "Counted the tick at 0 as 1": k - 1, "Counted back from 1": n - k, "Went one space too far": k + 1, "Nothing: the dot is right": k };
    return exactlyOne((o) => D[o] === L.dot);
  }
  if ((m = /^\w+ graphs (\d+)\/(\d+) with the red dot\. How many more hops of 1\/\2 from there reach 1\?$/.exec(Q))) { const L = fl12(p); expect([L.dot, L.n]).toEqual([N(m[1]), N(m[2])]); return is(L.n - L.dot!); }
  if (/^The red dot shows a unit fraction\. Which one\?$/.test(Q)) { const L = fl12(p); expect(L.dot).toBe(1); return fr(1, L.n); }
  if ((m = /^On a number line from 0 to 1, which unit fraction is (closest to 0|farthest from 0): (.*)\?$/.exec(Q))) { const ns = m[2].split(", ").map((x) => N(x.split("/")[1])); return fr(1, m[1] === "closest to 0" ? Math.max(...ns) : Math.min(...ns)); }
  if ((m = /^(\w+) says the red dot is at (\S+)\. Is \1 right\?$/.exec(Q))) { const L = fl12(p); expect(same12(m[2], L.dot!, L.n)).toBe(false); return exactlyOne((o) => o.startsWith("No: it is ") && same12(o.slice(10), L.dot!, L.n)); }
  if ((m = /^What fraction of the way from 0 to 1 is (orange|NOT orange)\?$/.exec(Q))) { const L = fl12(p), [a, b] = L.seg!; return fr(m[1] === "orange" ? b - a : L.n - (b - a), L.n); }
  if (/^How long is the orange part, as a fraction of the way from 0 to 1\?$/.test(Q)) { const L = fl12(p), [a, b] = L.seg!; return fr(b - a, L.n); }
  if ((m = /^A trail from 0 to 1 is 1 kilometer, cut into (\d+) equal parts\. \w+ has walked from 0 to the red dot\. What fraction of the kilometer is still ahead\?$/.exec(Q))) { const L = fl12(p); expect(L.n).toBe(N(m[1])); return fr(L.n - L.dot!, L.n); }
  if (/^The number line shows 1 kilometer\. \w+ walks from point A to point B\. What fraction of a kilometer is that\?$/.test(Q)) { const L = fl12(p), t = (l: string) => L.pts!.find(([, x]) => x === l)![0]; return fr(t("B") - t("A"), L.n); }
  if ((m = /^How many (\w+) is it from 0 to the red dot\?$/.exec(Q))) { const L = fl12(p); expect(L.n).toBe(DEN12[m[1]]); return is(L.dot!); }
  if (/^Which fraction names the number in the box\?$/.test(Q)) { const L = fl12(p); expect(L.ask! % L.n).toBe(0); return fr(L.ask!, L.n); }
  if ((m = /^A point is (\d+)\/(\d+) past (\d+) on a number line\. Which fraction names it\?$/.exec(Q))) { const n = N(m[2]); return fr(N(m[3]) * n + N(m[1]), n); }
  // 12.7.1: fourths of a meter on a tape
  if (p?.kind === "ruler" && p.unit === "m") {
    const meters = (t: number) => exactlyOne((o) => { const x = /^(.+) meters?$/.exec(o), r = x && rat12(x[1]); return !!r && r[0] * 4 === t * r[1]; }), only = () => { expect(p.items.length).toBe(1); return p.items[0]; }, whole = (x: number) => { expect(Number.isInteger(x), Q).toBe(true); return x; };
    for (const x of p.items) expect(x.from + x.len, Q).toBeLessThanOrEqual(p.to + 0.01);
    if ((m = /^The tape shows meters\. How long is the (\w+)\?$/.exec(Q))) { expect([only().t, only().from]).toEqual([m[1], 0]); return meters(whole(only().len * 4)); }
    if ((m = /^The (\w+) ends between two marks\. How long is it, to the nearest 1\/4 meter\?$/.exec(Q))) { expect([only().t, only().from]).toEqual([m[1], 0]); expect(Number.isInteger(only().len * 4)).toBe(false); return meters(near12(only().len, 4)); }
    if ((m = /^The (\w+) starts at the (\d) mark\. How long is it, to the nearest 1\/4 meter\?$/.exec(Q))) { expect([only().t, only().from]).toEqual([m[1], N(m[2])]); return meters(near12(only().len, 4)); }
    if ((m = /^Which of these is about (.+) meters? long\?$/.exec(Q))) { const r = rat12(m[1])!; return exactlyOne((o) => { const x = p.items.find((y) => `the ${y.t}` === o)!; return near12(x.len, 4) * r[1] === r[0] * 4; }); }
    if ((m = /^\w+ needs a (\w+) that is (\d) meters long\. How much is missing from this one\?$/.exec(Q))) { expect(only().t).toBe(m[1]); return meters(4 * N(m[2]) - whole(only().len * 4)); }
    if ((m = /^\w+ saws (.+) meters? off this plank\. How long is the plank then\?$/.exec(Q))) { const r = rat12(m[1])!; return meters(whole(only().len * 4) - (r[0] * 4) / r[1]); }
    return null;
  }
  // 12.7.2: line plots of how far things went, in fourths
  if ((m = /^An? [\w -]+ (?:flew|rolled|jumped) (\d+) fourths of a (?:meter|centimeter)\. Over which mark of the line plot does its X go\?$/.exec(Q))) return fr(N(m[1]), 4);
  if (p?.kind === "flplot" && /^how far .+ went$/.test(p.of ?? "")) {
    expect(p.q).toBe(4); const xs = p.xs, i = (s: string) => { const r = rat12(s)!, j = (r[0] * 4) / r[1] - p.from; expect(j >= 0 && j < xs.length, `${Q}: ${s}`).toBe(true); return j; }, U = "(?:meters?|centimeters?)";
    if (/^Each X shows how far one [\w -]+\. Which distance has the most X's\?$/.test(Q)) { const M = Math.max(...xs); expect(xs.filter((x) => x === M).length).toBe(1); return exactlyOne((o) => xs[i(o.replace(new RegExp(` ${U}$`), ""))] === M); }
    if (/^Each X shows how far one [\w -]+\. How many [\w -]+ are there in all\?$/.test(Q)) return is(sum(xs));
    if ((m = new RegExp(`^Each X shows how far one [\\w -]+\\. How many [\\w -]+ less than (\\d[\\d /]*) ${U}\\?$`).exec(Q))) return is(sum(xs.slice(0, i(m[1]))));
    if ((m = new RegExp(`^Each X is one [\\w -]+\\. How many more [a-z -]+ (\\d[\\d /]*) ${U} than (\\d[\\d /]*) ${U}\\?$`).exec(Q))) return is(xs[i(m[1])] - xs[i(m[2])]);
    if ((m = new RegExp(`^\\w+'s [\\w -]+ these ${U}: (.+)\\. One X is still missing\\. Over which mark does it go\\?$`).exec(Q))) {
      const c = xs.map(() => 0); for (const x of m[1].split(", ")) c[i(x)]++;
      const d = c.map((x, j) => x - xs[j]); expect([sum(d), Math.min(...d)], Q).toEqual([1, 0]); return fr(p.from + d.indexOf(1), 4);
    }
    return null;
  }
  // 12-6 and 12-7: rulers and line plots
  if (p?.kind === "ruler") {
    const qq = p.q ? 4 : 2, it = (t: string) => p.items.find((x) => x.t === t)!, nr = (t: string) => near12(it(t).len, qq);
    if ((m = /^To the nearest 1\/(\d) centimeter/.exec(Q))) expect(N(m[1])).toBe(qq);
    if ((m = /^How long is the (\w+)\?$/.exec(Q))) { expect(it(m[1]).len * qq).toBe(nr(m[1])); return inches(nr(m[1]), qq); }
    if ((m = /^To the nearest 1\/\d centimeter, how long is the (\w+)\?$/.exec(Q))) return inches(nr(m[1]), qq);
    if ((m = /^Which thing is (.+) long, to the nearest 1\/\d centimeter\?$/.exec(Q))) { const r = inch12(m[1])!; return exactlyOne((o) => { const x = p.items.find((y) => `the ${y.t}` === o); return !!x && near12(x.len, qq) * r[1] === r[0] * qq; }); }
    if ((m = /^To the nearest 1\/\d centimeter, how much longer is the (\w+) than the (\w+)\?$/.exec(Q))) return inches(nr(m[1]) - nr(m[2]), qq);
    if ((m = /^\w+ lays the (\w+) and the (\w+) end to end\. How long are they together\?$/.exec(Q))) { for (const t of [m[1], m[2]]) expect(it(t).len * qq).toBe(nr(t)); return inches(nr(m[1]) + nr(m[2]), qq); }
    return null;
  }
  if ((m = /^\w+ measures \w+ to the nearest 1\/(\d) centimeter: (.*)\. In a line plot, how many X's go over (.+)\?$/.exec(Q))) { const L = rat12(m[3])!; return is(m[2].split(", ").filter((x) => { const r = rat12(x)!; return r[0] * L[1] === L[0] * r[1]; }).length); }
  if (p?.kind === "flplot") {
    const val = (i: number) => (p.from + i) / p.q, at = (s: string) => { const r = rat12(s)!; return r[0] / r[1]; }, xs = p.xs, tot = xs.reduce((a, b) => a + b, 0);
    if ((m = /^The line plot shows the lengths of \w+'s \w+\. How many are (.+) centimeters? long\?$/.exec(Q))) return is(xs[xs.findIndex((_, i) => val(i) === at(m![1]))]);
    if ((m = /^\w+ measured (\d+) \w+\. The X's over (.+) are rubbed out\. How many X's go there\?$/.exec(Q))) { const i = xs.findIndex((_, j) => val(j) === at(m![2])); expect(p.from + i).toBe(p.miss); expect(tot).toBe(N(m[1])); return is(xs[i]); }
    if ((m = /^The line plot shows the lengths of \w+'s \w+\. How many are longer than (.+) centimeters\?$/.exec(Q))) return is(sum(xs.filter((_, i) => val(i) > at(m![1]))));
    if (/^The line plot shows the lengths of \w+'s \w+\. How much longer is the longest than the shortest\?$/.test(Q)) { const on = xs.map((x, i) => (x ? p.from + i : NaN)).filter((x) => !Number.isNaN(x)); return inches(Math.max(...on) - Math.min(...on), p.q); }
    if ((m = /^The line plot shows \w+'s \w+\. \w+ finds (\d+) more of (.+) centimeters\. How many are \2 centimeters or longer now\?$/.exec(Q))) return is(sum(xs.filter((_, i) => val(i) >= at(m![2]))) + N(m[1]));
    return null;
  }
  // 12-8: word problems
  if ((m = /^\w+ cuts a (\w+) into (\d+) equal pieces and eats (\d+)\. What fraction of the \1 (is left|does \w+ eat)\?$/.exec(Q))) { const n = N(m[2]), k = N(m[3]); return fr(m[4] === "is left" ? n - k : k, n); }
  if ((m = /^\w+ and \w+ share a \w+ cut into (\d+) equal pieces\. \w+ eats (\d+) pieces? and \w+ eats (\d+)\. What fraction of the \w+ do they eat in all\?$/.exec(Q))) return fr(N(m[2]) + N(m[3]), N(m[1]));
  if ((m = /^A garden has (\d+) equal beds: (\d+) (?:has|have) carrots, (\d+) (?:has|have) beans and the rest have flowers\. What fraction of the garden has flowers\?$/.exec(Q))) return fr(N(m[1]) - N(m[2]) - N(m[3]), N(m[1]));
  if ((m = /^A \w+ is cut into (\d+) equal pieces\. \w+ eats (\d+)\/\1 of it\. \w+ eats (\d+) pieces? more than \w+\. What fraction of the \w+ is left\?$/.exec(Q))) { const n = N(m[1]), a = N(m[2]); return fr(n - a - (a + N(m[3])), n); }
  if ((m = /^\w+ eats (\d+)\/(\d+) of a pizza\. \w+ eats (\d+)\/\2 of another pizza, the same size and cut the same way\. How many more (\w+) does \w+ eat\?$/.exec(Q))) { expect(DEN12[m[4]]).toBe(N(m[2])); return is(N(m[1]) - N(m[3])); }
  if ((m = /^(\d+) friends share a \w+ equally\. What fraction of the \w+ does each friend get\?$/.exec(Q))) return fr(1, N(m[1]));
  if ((m = /^\w+ cuts a ribbon into equal pieces\. Each piece is 1\/(\d+) of the ribbon\. How many pieces are there\?$/.exec(Q))) return is(N(m[1]));
  if ((m = /^(\w+) gets 1\/(\d+) of a \w+ and (\w+) gets 1\/(\d+) of another \w+ of the same size\. Who gets the bigger piece\?$/.exec(Q))) return exactlyOne((o) => o === (N(m![2]) < N(m![4]) ? m![1] : m![3]));
  if ((m = /^1\/(\d+) of a garden has roses\. The roses fill (\d+) rows\. How many rows fill the whole garden\?$/.exec(Q))) return is(N(m[1]) * N(m[2]));
  if ((m = /^A \w+ is cut into (\d+) equal pieces\. \w+ eats 1 piece and \w+ eats 1 piece\. What fraction of the \w+ is left\?$/.exec(Q))) return fr(N(m[1]) - 2, N(m[1]));
  if ((m = /^\w+ shares a \w+ equally with (\d+) friends\. What fraction of the \w+ does each person get\?$/.exec(Q))) return fr(1, N(m[1]) + 1);
  return null;
}
/** Topic 13: Fraction Equivalence and Comparison. Fractions are compared by value (top × other bottom). */
const v13 = (o: string) => { const r = rat12(o); expect(r, o).not.toBeNull(); return r![0] / r![1]; };
const eq13 = (a: string, b: string) => { const x = rat12(a)!, y = rat12(b)!; return x[0] * y[1] === y[0] * x[1]; };
const holds13 = (o: string) => { const m = /^(\S+) ([<>=]) (\S+)$/.exec(o); if (!m || !rat12(m[1]) || !rat12(m[3])) return null; const [x, y] = [rat12(m[1])!, rat12(m[3])!], c = x[0] * y[1] - y[0] * x[1]; return m[2] === "=" ? c === 0 : m[2] === ">" ? c > 0 : c < 0; };
const fl13 = (p: CountPic | undefined) => { if (p?.kind !== "flines") throw new Error("no number lines"); return p.ls; };
const at13 = (L: { n: number }, t: number) => `${t}/${L.n}`;
const ptAt13 = (L: { n: number; pts?: [number, string][] }, o: string) => { const m = /^Point ([A-D])$/.exec(o); if (!m) return null; const t = L.pts!.find(([, l]) => l === m[1]); return t ? at13(L, t[0]) : null; };
const NEAR13 = (o: string) => { const v = v13(o); expect(v === 0.25 || v === 0.75 || v === 0.5, o).toBe(false); return v < 0.25 ? 0 : v > 0.75 ? 2 : 1; };
function checkT13(q: Question): boolean | null {
  const opts = [q.answer, ...q.wrong.map((w) => w.option)], p = q.pic as CountPic | undefined, Q = q.question, OP = (o: string) => (q.optionPics ?? {})[o] as CountPic;
  const exactlyOne = (ok: (o: string) => boolean) => { expect(opts.filter(ok), Q).toEqual([q.answer]); return true; };
  const is = (n: number) => { expect(Number.isInteger(n) && n > 0 && n <= 200, `${Q}: ${n}`).toBe(true); return exactlyOne((o) => /^\d+$/.test(o) && N(o) === n); };
  const frx = (k: number, n: number) => { expect(Number.isInteger(k) && Number.isInteger(n), `${Q}: ${k}/${n}`).toBe(true); expect(q.answer, Q).toBe(`${k}/${n}`); return exactlyOne((o) => !!rat12(o) && eq13(o, `${k}/${n}`)); };
  const one = (text: string) => exactlyOne((o) => o === text);
  const trueOne = () => exactlyOne((o) => holds13(o) === true);
  const pair = (o: string) => o.split(" and ");
  const list = (o: string) => o.split(", ");
  const sorted = (l: string[], up: boolean) => l.every((x, i) => i === 0 || (up ? v13(l[i - 1]) < v13(x) : v13(l[i - 1]) > v13(x)));
  const bag13 = (l: string[]) => [...l].sort().join();
  const who = (map: Record<string, string>, sameLabel: string) => exactlyOne((o) => { const m = /^(.+): (\S+ [<>=] \S+)$/.exec(o); if (!m || !holds13(m[2])) return false; const [x, r] = m[2].split(" "); return r === "=" ? m[1] === sameLabel : r === ">" && map[m[1]] === x; });
  const dots = (x: string, y: string, to = 1) => { const L = fl13(p); expect([at13(L[0], L[0].dot!), at13(L[1], L[1].dot!), L[0].to, L[1].to]).toEqual([x, y, to, to]); };
  let m: RegExpExecArray | null;
  // 13-1: equivalent fractions with models
  if ((m = /^The strips are the same length, and their shaded parts are the same length\. The top strip shows (\S+)\. What fraction does the bottom strip show\?$/.exec(Q))) { const [a, b] = bar12(p); expect(`${a.k}/${a.n}`).toBe(m[1]); expect(eq13(m[1], `${b.k}/${b.n}`)).toBe(true); return frx(b.k, b.n); }
  if ((m = /^The top strip shows (\d+)\/(\d+)\. How many 1\/(\d+) parts of the bottom strip are as long as the shaded part\?$/.exec(Q))) { const [a, b] = bar12(p); expect([a.k, a.n, b.n, b.k]).toEqual([N(m[1]), N(m[2]), N(m[3]), 0]); return is((N(m[1]) * N(m[3])) / N(m[2])); }
  if ((m = /^Which strip shows a fraction equivalent to (\S+)\?$/.exec(Q))) return exactlyOne((o) => { const b = bar12(OP(o)); return b.length === 1 && `${b[0].n}` !== m![1].split("/")[1] && eq13(`${b[0].k}/${b[0].n}`, m![1]); });
  if ((m = /^Which model shows a fraction equivalent to (\S+)\?$/.exec(Q))) return exactlyOne((o) => { const s = sh12(OP(o)); return s.fair && `${s.n}` !== m![1].split("/")[1] && eq13(`${s.k}/${s.n}`, m![1]); });
  if ((m = /^Use the strips: (\d+)\/(\d+) = (\d+)\/___\. What number goes in the blank\?$/.exec(Q))) { const [, b] = bar12(p); expect(b.k).toBe(N(m[3])); return is((N(m[3]) * N(m[2])) / N(m[1])); }
  if ((m = /^The three strips are the same length\. Which two fractions are both equivalent to (\S+)\?$/.exec(Q))) { const bs = bar12(p); expect(`${bs[0].k}/${bs[0].n}`).toBe(m[1]); return exactlyOne((o) => { const [a, b] = pair(o); return eq13(a, m![1]) && eq13(b, m![1]) && a.endsWith(`/${bs[1].n}`) && b.endsWith(`/${bs[2].n}`); }); }
  if ((m = /^\w+ says (\S+ = \S+) because the top numbers are the same\. Use the strips\. What is right\?$/.exec(Q))) { const claim = m[1]; return exactlyOne((o) => { const r = /^(Yes|No): (.+)$/.exec(o)!; return r[1] === "Yes" ? r[2] === claim && !!holds13(claim) : !holds13(claim) && !!holds13(r[2]) && r[2].startsWith(claim.split(" ")[0]); }); }
  if ((m = /^Models A and B are the same size, and the same amount of each is shaded\. Model A shows (\S+)\. What fraction does model B show\?$/.exec(Q))) { if (p?.kind !== "shares") throw new Error("no shares"); const [a, b] = p.items.map((it) => sh12({ kind: "share", s: it })); expect(`${a.k}/${a.n}`).toBe(m[1]); expect(eq13(m[1], `${b.k}/${b.n}`)).toBe(true); return frx(b.k, b.n); }
  if ((m = /^Models A and B are the same size\. Model A shows (\d+)\/(\d+)\. How many parts of model B must be shaded to show the same amount\?$/.exec(Q))) { if (p?.kind !== "shares") throw new Error("no shares"); const [a, b] = p.items.map((it) => sh12({ kind: "share", s: it })); expect([a.k, a.n, b.k]).toEqual([N(m[1]), N(m[2]), 0]); return is((N(m[1]) * b.n) / N(m[2])); }
  if ((m = /^Models A and B are the same size\. Model A shows (\S+) and model B shows (\S+)\. Which comparison is true\?$/.exec(Q)) || (m = /^Model A shows (\S+) and model B shows (\S+)\. Which comparison is true\?$/.exec(Q))) { if (p?.kind !== "shares") throw new Error("no shares"); const [a, b] = p.items.map((it) => sh12({ kind: "share", s: it })); expect([`${a.k}/${a.n}`, `${b.k}/${b.n}`]).toEqual([m[1], m[2]]); return trueOne(); }
  if (/^Which two models show equivalent fractions\?$/.test(Q)) { if (p?.kind !== "shares") throw new Error("no shares"); const fs = p.items.map((it) => { const s = sh12({ kind: "share", s: it }); return `${s.k}/${s.n}`; }); return exactlyOne((o) => { const [a, b] = pair(o).map((l) => fs["ABCD".indexOf(l)]); return eq13(a, b); }); }
  if ((m = /^\w+ shades (\d+)\/(\d+) of this rectangle\. Then \w+ cuts every part into (\d+) equal pieces\. What fraction of the rectangle is shaded now\?$/.exec(Q))) { const s = sh12(p); expect([s.k, s.n]).toEqual([N(m[1]), N(m[2])]); return frx(N(m[1]) * N(m[3]), N(m[2]) * N(m[3])); }
  if (p?.kind === "share" && p.s.shape === "rect") {
    const s = sh12(p), A = s.A, r = A / s.n, grid = !!p.s.grid;
    expect(s.fair && Number.isInteger(r), Q).toBe(true);
    const sh = `${s.k}/${s.n}`, sq = `${s.k * r}/${A}`, wh = `${s.n - s.k}/${s.n}`, wsq = `${(s.n - s.k) * r}/${A}`;
    if (/^Thick lines cut this rectangle into equal parts, and thin lines cut each part into small squares\. Which two fractions name the shaded part\?$/.test(Q)) { expect(grid).toBe(true); return one(`${sh} and ${sq}`); }
    if ((m = /^The shaded part is (\S+) of the rectangle\. What fraction of the small squares is shaded\?$/.exec(Q))) { expect(m[1]).toBe(sh); return frx(s.k * r, A); }
    if ((m = /^The model shows (\S+) = (\S+)\. How many small squares are in each of the (\d+) parts\?$/.exec(Q))) { expect([m[1], m[2], N(m[3])]).toEqual([sh, sq, s.n]); return is(r); }
    if (/^Which number sentence is true for the shaded part of this model\?$/.test(Q)) return exactlyOne((o) => o.startsWith(`${sh} = `) && holds13(o) === true);
    if (/^Which two fractions name the part that is NOT shaded\?$/.test(Q)) return one(`${wh} and ${wsq}`);
    if ((m = /^\w+ shades the (\d+) small squares of one more part of this model\. Which two fractions name the shaded part now\?$/.exec(Q))) { expect(N(m[1])).toBe(r); return one(`${s.k + 1}/${s.n} and ${(s.k + 1) * r}/${A}`); }
    if ((m = /^Use the model: (\S+) = ___\/(\d+)\. What number goes in the blank\?$/.exec(Q))) { expect([m[1], N(m[2])]).toEqual([sh, A]); return is(s.k * r); }
    if ((m = /^Use the model: (\S+) = (\d+)\/___\. What number goes in the blank\?$/.exec(Q))) { expect([m[1], N(m[2])]).toEqual([sh, s.k * r]); return is(A); }
    if ((m = /^\w+ cuts each part of this model into (\d+) equal pieces\. (How many of the pieces are shaded|Which fraction names the shaded part) then\?$/.exec(Q))) { expect(grid).toBe(false); const c = N(m[1]); return m[2].startsWith("How") ? is(s.k * c) : frx(s.k * c, s.n * c); }
    if ((m = /^This model shows (\S+)\. The thick lines cut it into (\d+) equal parts\. Which fraction with \2 as its bottom number is equal to \1\?$/.exec(Q))) { expect([m[1], N(m[2])]).toEqual([sq, s.n]); return frx(s.k, s.n); }
    if ((m = /^Use the model: the part NOT shaded is (\S+) = ___\/(\d+)\. What number goes in the blank\?$/.exec(Q))) { expect([m[1], N(m[2])]).toEqual([wh, A]); return is((s.n - s.k) * r); }
    return null;
  }
  if ((m = /^(?:Use the number lines\. )?Which fraction is equivalent to (\S+)\?$/.exec(Q))) return exactlyOne((o) => o !== m![1] && eq13(o, m![1]));
  if (/^Which pair of fractions is equivalent\?$/.test(Q)) return exactlyOne((o) => { const [a, b] = pair(o); return eq13(a, b); });
  if ((m = /^Which fraction is NOT equivalent to (\S+)\?$/.exec(Q))) return exactlyOne((o) => !eq13(o, m![1]));
  if (/^Which list shows three fractions that are all equivalent\?$/.test(Q)) return exactlyOne((o) => { const l = list(o); return l.length === 3 && l.every((x) => eq13(x, l[0])); });
  if ((m = /^(\w+) says (\S+) and (\S+) are equivalent\. Is \1 right\?$/.exec(Q))) { const [a, b] = [m[2], m[3]]; return exactlyOne((o) => (eq13(a, b) ? o === "Yes: they are the same size" : (() => { const r = /^No: (\S+) is (less|more) than (\S+)$/.exec(o); return !!r && r[1] === b && r[3] === a && (r[2] === "less" ? v13(b) < v13(a) : v13(b) > v13(a)); })())); }
  // 13-2: equivalent fractions on number lines
  if ((m = /^(?:The red dots on the two number lines are at the same place\.|These number lines go from 0 to 2\.) The top dot is at (\S+)\. What fraction is at the bottom dot\?$/.exec(Q))) { const L = fl13(p); expect(at13(L[0], L[0].dot!)).toBe(m[1]); expect(eq13(m[1], at13(L[1], L[1].dot!))).toBe(true); if (Q.startsWith("These")) expect(L[0].to).toBe(2); return frx(L[1].dot!, L[1].n); }
  if ((m = /^(?:Which point on the bottom line is at the same place as (\S+)|\w+ graphed (\S+) on the top line\. Which point should \w+ mark on the bottom line for an equivalent fraction)\?$/.exec(Q))) { const L = fl13(p), x = m[1] ?? m[2]; expect(at13(L[0], L[0].dot!)).toBe(x); return exactlyOne((o) => { const t = ptAt13(L[1], o); return !!t && eq13(t, x); }); }
  if ((m = /^(\w+) says the two red dots show equivalent fractions: (\S+) and (\S+)\. Is \1 right\?$/.exec(Q))) { dots(m[2], m[3]); const [a, b] = [m[2], m[3]]; return exactlyOne((o) => (eq13(a, b) ? o === "Yes: the dots are at the same place" : o === `No: ${b} is ${v13(b) > v13(a) ? "greater" : "less"}`)); }
  if ((m = /^The three number lines are the same length\. Which fractions on the other lines are at the same place as (\S+)\?$/.exec(Q))) { const L = fl13(p); expect(at13(L[0], L[0].dot!)).toBe(m[1]); return exactlyOne((o) => { const [a, b] = pair(o); return eq13(a, m![1]) && eq13(b, m![1]) && a.endsWith(`/${L[1].n}`) && b.endsWith(`/${L[2].n}`); }); }
  if ((m = /^Use the number lines: (\d+)\/(\d+) = ___\/(\d+)\. What number goes in the blank\?$/.exec(Q))) { const L = fl13(p); expect([L[0].n, L[1].n]).toEqual([N(m[2]), N(m[3])]); return is((N(m[1]) * N(m[3])) / N(m[2])); }
  if ((m = /^The box on the bottom line is under (\S+)\. What fraction goes in the box\?$/.exec(Q))) { const L = fl13(p); expect(eq13(m[1], at13(L[1], L[1].ask!))).toBe(true); return frx(L[1].ask!, L[1].n); }
  if ((m = /^Use the number lines: (\d+)\/(\d+) = (\d+)\/___\. What number goes in the blank\?$/.exec(Q))) { const L = fl13(p); expect(L[1].dot).toBe(N(m[3])); return is((N(m[3]) * N(m[2])) / N(m[1])); }
  if ((m = /^(?:Use the number lines: )?(\d+)\/(\d+) = ___\/(\d+) = ___\/(\d+)\. Which numbers go in the blanks\?$/.exec(Q))) { const k = N(m[1]), n = N(m[2]); return one(`${(k * N(m[3])) / n} and ${(k * N(m[4])) / n}`); }
  if ((m = /^\w+ hops from 0 along the bottom line to the place of (\d+)\/(\d+)\. How many hops of 1\/(\d+) does \w+ make\?$/.exec(Q))) { expect(fl13(p)[1].n).toBe(N(m[3])); return is((N(m[1]) * N(m[3])) / N(m[2])); }
  if ((m = /^\w+ wants to graph a fraction equivalent to (\S+) on this number line(?: from 0 to 2)?\. Which point should \w+ mark\?$/.exec(Q))) { const L = fl12(p); return exactlyOne((o) => { const t = ptAt13(L, o); return !!t && eq13(t, m![1]); }); }
  if ((m = /^\w+ graphs a fraction equivalent to (\d+)\/(\d+) on the bottom line\. What did \w+ do\?$/.exec(Q))) {
    const L = fl13(p), k = N(m[1]), n = N(m[2]), d = L[1].n, c = (k * d) / n; expect(Number.isInteger(c)).toBe(true);
    const D: Record<string, number> = { "Kept the same top number": k, "Went one space too far": c + 1, "Counted back from 1": d - c, "Nothing: the dot is right": c };
    expect(new Set(Object.values(D)).size).toBe(4); return exactlyOne((o) => D[o] === L[1].dot);
  }
  if ((m = /^\w+ graphs (\S+) and (\S+) on the same number line from 0 to 1\. What does \w+ see\?$/.exec(Q))) { expect(eq13(m[1], m[2])).toBe(true); return one("The two points are at the same place"); }
  if ((m = /^(\d+)\/(\d+) = ___\/(\d+)\. What number goes in the blank\?$/.exec(Q))) return is((N(m[1]) * N(m[3])) / N(m[2]));
  if ((m = /^___\/(\d+) = (\d+)\/(\d+)\. What number goes in the blank\?$/.exec(Q))) return is((N(m[2]) * N(m[1])) / N(m[3]));
  if ((m = /^(\d+)\/(\d+) = (\d+)\/___\. What number goes in the blank\?$/.exec(Q))) return is((N(m[3]) * N(m[2])) / N(m[1]));
  if ((m = /^\w+ eats (\d+)\/(\d+) of a (\w+)\. \w+ eats the same amount of a \3 of the same size, cut into (\d+) equal pieces\. How many pieces does \w+ eat\?$/.exec(Q))) return is((N(m[1]) * N(m[4])) / N(m[2]));
  if ((m = /^Which fraction is equivalent to (\d+)\/(\d+) and has (\d+) as its top number\?$/.exec(Q))) return frx(N(m[3]), (N(m[3]) * N(m[2])) / N(m[1]));
  // 13-3 to 13-6: comparing and ordering
  if ((m = /^The top bar shows (\S+) and the bottom bar shows (\S+)\. Which comparison is true\?$/.exec(Q))) { const [a, b] = bar12(p); expect([`${a.k}/${a.n}`, `${b.k}/${b.n}`]).toEqual([m[1], m[2]]); return trueOne(); }
  if ((m = /^Which model shows a fraction (greater|less) than (\S+)\?$/.exec(Q))) return exactlyOne((o) => { const s = sh12(OP(o)); return s.fair && (m![1] === "greater" ? s.k / s.n > v13(m![2]) : s.k / s.n < v13(m![2])); });
  if ((m = /^The bars are the same length\. How many more parts of 1\/(\d+) must be shaded on the (top|bottom) bar to make it equal to the (top|bottom) bar\?$/.exec(Q))) { const [a, b] = bar12(p), [lo, hi] = m[2] === "top" ? [a, b] : [b, a]; expect([lo.n, hi.n]).toEqual([N(m[1]), N(m[1])]); return is(hi.k - lo.k); }
  if ((m = /^Why is (\S+) greater than (\S+)\?$/.exec(Q))) { const [x, y] = [rat12(m[1])!, rat12(m[2])!]; expect(v13(m[1]) > v13(m[2])).toBe(true); return one(x[1] === y[1] ? `The parts are the same size, and ${x[0]} > ${y[0]}` : `Both have ${x[0]} part${x[0] === 1 ? "" : "s"} shaded, and 1/${x[1]} parts are bigger`); }
  if ((m = /^Which bar shows a fraction between (\S+) and (\S+)\?$/.exec(Q))) return exactlyOne((o) => { const [b] = bar12(OP(o)); return b.k / b.n > v13(m![1]) && b.k / b.n < v13(m![2]); });
  if ((m = /^(\w+) (paints|reads|eats|uses|drinks) (\S+) of an? ([\w ]+)\. (\w+) \2 (\S+) of (?:the same \4|an? \w+ of the same (?:size|length)|an? bottle of the same size)\. Who \w+ more\?$/.exec(Q)) || (m = /^(\w+) (drinks) (\S+) of a (bottle of juice)\. (\w+) \2 (\S+) of a bottle of the same size\. Who drinks more\?$/.exec(Q))) { const vb = { paints: "paints", reads: "reads", eats: "eats", uses: "uses", drinks: "drinks" }[m[2]]!; return who({ [`${m[1]} ${vb} more`]: m[3], [`${m[5]} ${vb} more`]: m[6] }, "They are the same"); }
  if ((m = /^Which fraction is (greater|less) than (\S+)\?$/.exec(Q))) return exactlyOne((o) => (m![1] === "greater" ? v13(o) > v13(m![2]) : v13(o) < v13(m![2])));
  if ((m = /^___\/(\d+) > (\d+)\/\1\. Which number could go in the blank\?$/.exec(Q))) return exactlyOne((o) => N(o) > N(m![2]));
  if (/^Which comparison is NOT true\?$/.test(Q)) return exactlyOne((o) => holds13(o) === false);
  if ((m = /^(\d+)\/(\d+) < ___\/\2 < (\d+)\/\2\. Which number could go in the blank\?$/.exec(Q))) return exactlyOne((o) => N(o) > N(m![1]) && N(o) < N(m![3]));
  if ((m = /^Point A is at (\S+) and point B is at (\S+)\. Which comparison is true\?$/.exec(Q))) { const L = fl12(p); expect([ptAt13(L, "Point A"), ptAt13(L, "Point B")]).toEqual([m[1], m[2]]); return trueOne(); }
  if ((m = /^The red dot is at (\S+)\. Which point shows a fraction (greater|less) than \1\?$/.exec(Q))) { const L = fl12(p); expect(at13(L, L.dot!)).toBe(m[1]); return exactlyOne((o) => { const t = ptAt13(L, o); return !!t && (m![2] === "greater" ? v13(t) > v13(m![1]) : v13(t) < v13(m![1])); }); }
  if ((m = /^\w+ graphs (\S+) and (\S+) on this number line\. Which comparison is true\?$/.exec(Q))) { expect(fl12(p).n).toBe(rat12(m[1])![1]); return trueOne(); }
  if (/^Which of these fractions would be farthest from 0 on this number line\?$/.test(Q)) { const L = fl12(p); expect(opts.every((o) => rat12(o)![1] === L.n)).toBe(true); return exactlyOne((o) => opts.every((x) => v13(x) <= v13(o))); }
  if ((m = /^Which point is between (\S+) and (\S+)\?$/.exec(Q))) { const L = fl12(p); return exactlyOne((o) => { const t = ptAt13(L, o); return !!t && v13(t) > v13(m![1]) && v13(t) < v13(m![2]); }); }
  if ((m = /^\w+ graphs (\d+)\/(\d+) and (\d+)\/\2 on this number line\. How many spaces of 1\/\2 is \3\/\2 to the right of \1\/\2\?$/.exec(Q))) return is(N(m[3]) - N(m[1]));
  if ((m = /^Order from (least to greatest|greatest to least): (.+)\.$/.exec(Q))) { const g = list(m[2]); return exactlyOne((o) => bag13(list(o)) === bag13(g) && sorted(list(o), m![1].startsWith("least"))); }
  if ((m = /^Order (.+) from least to greatest\. Which fraction comes second\?$/.exec(Q))) { const g = [...list(m[1])].sort((a, b) => v13(a) - v13(b)); return one(g[1]); }
  if (/^The models are the same size\. Order their shaded parts from least to greatest\.$/.test(Q)) { if (p?.kind !== "shares") throw new Error("no shares"); const vs = p.items.map((it) => { const s = sh12({ kind: "share", s: it }); return s.k / s.n; }); return exactlyOne((o) => { const l = list(o).map((x) => "ABCD".indexOf(x)); return l.length === 4 && new Set(l).size === 4 && l.every((x, i) => i === 0 || vs[l[i - 1]] < vs[x]); }); }
  if ((m = /^(\w+) (runs|walks) (\S+) of a kilometer, (\w+) \2 (\S+) of a kilometer and (\w+) \2 (\S+) of a kilometer\. Which list orders them from least to most\?$/.exec(Q))) { const f: Record<string, string> = { [m[1]]: m[3], [m[4]]: m[5], [m[6]]: m[7] }; return exactlyOne((o) => { const l = list(o); return bag13(l) === bag13(Object.keys(f)) && sorted(l.map((x) => f[x]), true); }); }
  if (/^Models A, B and C are the same size\. Which model shows the greatest fraction\?$/.test(Q)) { if (p?.kind !== "shares") throw new Error("no shares"); const vs = p.items.map((it) => { const s = sh12({ kind: "share", s: it }); return s.k / s.n; }), i = vs.indexOf(Math.max(...vs)); expect(vs.filter((x) => x === vs[i]).length).toBe(1); return one(`Model ${"ABC"[i]}`); }
  if ((m = /^\d+\/___ > (\d+)\/(\d+)\. Which number could go in the blank\?$/.exec(Q))) return exactlyOne((o) => N(o) < N(m![2]) && N(o) > N(m![1]));
  if ((m = /^(\w+) writes (\S+) < (\S+) because (\d+) < (\d+)\. Is \1 right\?$/.exec(Q))) { expect(holds13(`${m[2]} < ${m[3]}`)).toBe(false); return one(`No: 1/${m[4]} parts are bigger, so ${m[2]} > ${m[3]}`); }
  if ((m = /^Which unit fraction is the (greatest|least): (.+)\?$/.exec(Q))) { const g = list(m[2]).sort((a, b) => v13(a) - v13(b)); return one(m[1] === "greatest" ? g[g.length - 1] : g[0]); }
  if ((m = /^1\/___ < 1\/(\d+)\. Which number could go in the blank\?$/.exec(Q))) return exactlyOne((o) => N(o) > N(m![1]));
  if ((m = /^(\d+) friends share one pizza equally\. (\d+) friends share another pizza of the same size equally\. In which group does each friend get more\?$/.exec(Q))) return who({ [`In the group of ${m[1]} each gets more`]: `1/${m[1]}`, [`In the group of ${m[2]} each gets more`]: `1/${m[2]}` }, "It is the same");
  if ((m = /^(?:These number lines go from 0 to 2\. )?The top dot is at (\S+) and the bottom dot is at (\S+)\. Which comparison is true\?$/.exec(Q))) { dots(m[1], m[2], Q.startsWith("These") ? 2 : 1); return trueOne(); }
  if ((m = /^The top dot is at (\S+) and the bottom dot is at (\S+)\. Which fraction is greater\?$/.exec(Q))) { dots(m[1], m[2]); return one(v13(m[1]) > v13(m[2]) ? m[1] : m[2]); }
  if ((m = /^\w+ graphs (\S+) on the top line and (\S+) on the bottom line\. (Which comparison is true|Which is closer to 1)\?$/.exec(Q))) { const L = fl13(p); expect([L[0].n, L[1].n]).toEqual([rat12(m[1])![1], rat12(m[2])![1]]); return m[3].startsWith("Which comparison") ? trueOne() : one(v13(m[1]) > v13(m[2]) ? m[1] : m[2]); }
  if ((m = /^Each line has a dot (\d+) spaces? from 0\. Which dot is closest to 0\?$/.exec(Q))) { const L = fl13(p); expect(L.every((l) => l.dot === N(m![1]))).toBe(true); const n = Math.max(...L.map((l) => l.n)); return one(`The dot on the line of ${Object.keys(DEN12).find((w) => DEN12[w] === n)}`); }
  if ((m = /^\w+ graphs (\S+) and (\S+) on two number lines of the same length\. Which is farther from 0, and why\?$/.exec(Q))) { const g = v13(m[1]) > v13(m[2]) ? m[1] : m[2]; return one(`${g}: spaces of 1/${rat12(g)![1]} are longer`); }
  if ((m = /^Which is the greatest: (.+)\?$/.exec(Q))) { const g = list(m[1]).sort((a, b) => v13(a) - v13(b)); return one(g[g.length - 1]); }
  if ((m = /^To compare (\S+) and (\S+), what should you look at\?$/.exec(Q))) { const [x, y] = [rat12(m[1])!, rat12(m[2])!]; expect(x[0] === y[0] || x[1] === y[1]).toBe(true); return one(x[1] === y[1] ? "The top numbers: the parts are the same size" : "The size of the parts: the top numbers are the same"); }
  if ((m = /^Is (\S+) less than, equal to or greater than 1\/2\?$/.exec(Q))) { const v = v13(m[1]); return one(v < 0.5 ? "Less than 1/2" : v === 0.5 ? "Equal to 1/2" : v > 1 ? "Greater than 1" : "Greater than 1/2"); }
  if (/^Which fraction is between 1\/2 and 1\?$/.test(Q)) return exactlyOne((o) => v13(o) > 0.5 && v13(o) < 1);
  if ((m = /^(?:Is (\S+)|The red dot is at (\S+)\. Is it) closer to 0, to 1\/2 or to 1\?$/.exec(Q))) { const x = m[1] ?? m[2]; if (m[2]) { const L = fl12(p); expect(at13(L, L.dot!)).toBe(x); } return one(["Closer to 0", "Closer to 1/2", "Closer to 1"][NEAR13(x)]); }
  if ((m = /^Which fraction is closest to (0|1): (.+)\?$/.exec(Q))) { const t = N(m[1]), ds = list(m[2]).map((o) => Math.abs(v13(o) - t)), b = Math.min(...ds); expect(ds.filter((d) => d === b).length).toBe(1); return one(list(m[2])[ds.indexOf(b)]); }
  if ((m = /^(\w+) says (\S+) is nearest to (0|1\/2|1)\. Is \1 right\?$/.exec(Q))) { const W = ["0", "1/2", "1"], k = NEAR13(m[2]); return one(`${W[k] === m[3] ? "Yes" : "No"}: it is nearest to ${W[k]}`); }
  if ((m = /^\w+ has (\S+) of a \w+ left\. About how much of the \w+ is left\?$/.exec(Q))) return one(["About none: close to 0", "About half: close to 1/2", "About all: close to 1"][NEAR13(m[1])]);
  if (/^Which red dot shows the greater fraction\?$/.test(Q)) { const L = fl13(p); return one(L[0].dot! / L[0].n > L[1].dot! / L[1].n ? "The top dot" : "The bottom dot"); }
  if ((m = /^On two number lines of the same length, (\S+) is to the right of (\S+)\. Which comparison is true\?$/.exec(Q))) { expect(v13(m[1]) > v13(m[2])).toBe(true); return trueOne(); }
  if ((m = /^Which point on the bottom line shows a fraction (greater|less) than the top dot\?$/.exec(Q))) { const L = fl13(p), x = at13(L[0], L[0].dot!); return exactlyOne((o) => { const t = ptAt13(L[1], o); return !!t && (m![1] === "greater" ? v13(t) > v13(x) : v13(t) < v13(x)); }); }
  if (/^(?:These number lines go from 0 to 2\. )?Point A is on the top line and point B is on the bottom line\. Which comparison is true for the fractions at A and B\?$/.test(Q)) { const L = fl13(p), a = ptAt13(L[0], "Point A")!, b = ptAt13(L[1], "Point B")!; return exactlyOne((o) => holds13(o) === true && o.startsWith(`${a} `) && o.endsWith(` ${b}`)); }
  if (/^Which dot shows the greatest fraction\?$/.test(Q)) { const L = fl13(p), vs = L.map((l) => l.dot! / l.n), i = vs.indexOf(Math.max(...vs)); return one(["The top dot", "The middle dot", "The bottom dot"][i]); }
  if ((m = /^(?:\w+ graphs (.+) on this number line\.|Graph (.+) on this number line(?: from 0 to 2)?\.) Which list orders them from (least to greatest|greatest to least)\?$/.exec(Q))) { const g = list(m[1] ?? m[2]); return exactlyOne((o) => bag13(list(o)) === bag13(g) && sorted(list(o), m![3].startsWith("least"))); }
  if ((m = /^(.+) are graphed on this number line\. Which one is farthest to the right\?$/.exec(Q))) { const g = list(m[1]).sort((a, b) => v13(a) - v13(b)); return one(g[g.length - 1]); }
  // 13-7: whole numbers
  if ((m = /^Which point shows (\d+)\/\1\?$/.exec(Q))) { const L = fl12(p); expect(L.n).toBe(N(m[1])); return exactlyOne((o) => { const t = ptAt13(L, o); return !!t && v13(t) === 1; }); }
  if (/^The red dot is at 1\. Which fraction names it on this number line\?$/.test(Q)) { const L = fl12(p); expect(L.dot).toBe(L.n); return frx(L.n, L.n); }
  if ((m = /^How many hops of 1\/(\d+) from 0 reach 1\?$/.exec(Q))) return is(N(m[1]));
  if (/^Use the number line\. Which fraction is equal to 1\?$/.test(Q)) { const L = fl12(p); return exactlyOne((o) => v13(o) === 1 && o === `${L.n}/${L.n}`); }
  if (/^\w+ writes a fraction at 1 on each number line, top to bottom\. Which fractions does \w+ write\?$/.test(Q)) return one(fl13(p).map((l) => `${l.n}/${l.n}`).join(", "));
  if ((m = /^\w+ says (\d+)\/(\d+) is at 1, because there are \1 ticks from 0 to 1\. Which fraction is at 1\?$/.exec(Q))) { const L = fl12(p); expect(N(m[1])).toBe(L.n + 1); return frx(L.n, L.n); }
  if ((m = /^(\d+) = ___\/(\d+)\. What number goes in the blank\?$/.exec(Q))) return is(N(m[1]) * N(m[2]));
  if ((m = /^(\d+)\/(\d+) is equal to which whole number\?$/.exec(Q))) return is(N(m[1]) / N(m[2]));
  if ((m = /^Which fraction is equal to (\d+)\?$/.exec(Q))) return exactlyOne((o) => v13(o) === N(m![1]));
  if ((m = /^\w+ cuts (\d+) \w+s into (\w+)\. How many \2 are there in all\?$/.exec(Q))) return is(N(m[1]) * DEN12[m[2]]);
  if (/^Which fraction is NOT equal to a whole number\?$/.test(Q)) return exactlyOne((o) => !Number.isInteger(v13(o)));
  if (/^Which number sentence is true\?$/.test(Q)) return trueOne();
  if (p?.kind === "fbar" && Q.startsWith("Each bar is 1 whole.")) {
    const bs = bar12(p), n = bs[0].n, tot = sum(bs.map((b) => b.k)); expect(bs.every((b) => b.n === n && b.k === n)).toBe(true);
    if (/^Each bar is 1 whole\. Which fraction names all the shaded parts\?$/.test(Q)) return frx(tot, n);
    if (/^Each bar is 1 whole\. What whole number do the shaded parts show\?$/.test(Q)) return is(tot / n);
    if ((m = /^Each bar is 1 whole\. (\w+) says the model shows (\d+)\/\2\. Is \1 right\?$/.exec(Q))) { expect(N(m[2])).toBe(tot); return one(`No: it shows ${tot}/${n} = ${tot / n}`); }
    if ((m = /^Each bar is 1 whole\. \w+ shades (\d+) more parts of 1\/\1 on a new bar\. Which fraction names all the shaded parts now\?$/.exec(Q))) { expect(N(m[1])).toBe(n); return frx(tot + n, n); }
    return null;
  }
  if ((m = /^Each bar is 1 whole\. Which model shows (\d+)\/(\d+)\?$/.exec(Q))) return exactlyOne((o) => { const bs = bar12(OP(o)); return bs.every((b) => b.n === N(m![2])) && sum(bs.map((b) => b.k)) === N(m![1]); });
  if (/^Each circle is 1 whole\. Which two fractions both name the shaded part\?$/.test(Q)) { if (p?.kind !== "shares") throw new Error("no shares"); const ss = p.items.map((it) => sh12({ kind: "share", s: it })); expect(ss.every((s) => s.k === s.n && s.n === ss[0].n)).toBe(true); return one(`${ss.length}/1 and ${ss.length * ss[0].n}/${ss[0].n}`); }
  // 13-8: arguments and recipes
  if ((m = /^(\w+) says (\S+) > (\S+)\. (\w+) says \2 < \3\. Who is right, and why\?$/.exec(Q))) { const [x, y] = [rat12(m[2])!, rat12(m[3])!]; expect(holds13(`${m[2]} > ${m[3]}`)).toBe(true); return one(`${m[1]}: ${x[1] === y[1] ? `the parts are the same size, and ${x[0]} > ${y[0]}` : `1/${x[1]} parts are bigger than 1/${y[1]} parts`}`); }
  if ((m = /^Which reason shows that (\S+) > (\S+)\?$/.exec(Q))) { const [x, y] = [rat12(m[1])!, rat12(m[2])!]; expect(holds13(`${m[1]} > ${m[2]}`)).toBe(true); return one(x[1] === y[1] ? `The parts are the same size, and ${x[0]} > ${y[0]}` : `1/${x[1]} parts are bigger than 1/${y[1]} parts`); }
  if ((m = /^Which reason shows that (\S+) < (\S+)\?$/.exec(Q))) { expect(v13(m[1]) < 0.5 && v13(m[2]) > 0.5).toBe(true); return one(`${m[1]} is less than 1/2 and ${m[2]} is more than 1/2`); }
  if (/^\w+ shows \S+ on a long strip and \S+ on a short strip to compare them\. What is wrong\?$/.test(Q)) return one("The wholes must be the same size");
  if ((m = /^(\w+) says (\S+) > (\S+) because \d+ > \d+ and \d+ > \d+\. Is \1 right\?$/.exec(Q))) { expect(eq13(m[2], m[3])).toBe(true); return one(`No: they are equal, ${m[3]} = ${m[2]}`); }
  if ((m = /^(\w+) says (\S+) < (\S+)\. Which reason shows \1 is right\?$/.exec(Q))) { expect(v13(m[2]) < 1 && v13(m[3]) > 1).toBe(true); return one(`${m[2]} is less than 1 and ${m[3]} is more than 1`); }
  if ((m = /^A recipe needs (\S+) (?:cup|liter) of (\w+) and (\S+) (?:cup|liter) of (\w+)\. Which is true\?$/.exec(Q))) return who({ [`More ${m[2]}`]: m[1], [`More ${m[4]}`]: m[3] }, "The same of each");
  if ((m = /^A recipe needs (\d+)\/(\d+) (?:cup|liter) of \w+\. \w+ has only a 1\/(\d+) (?:cup|liter) (?:scoop|jug)\. How many full (?:scoops|jugs) does \w+ need\?$/.exec(Q))) return is((N(m[1]) * N(m[3])) / N(m[2]));
  if ((m = /^A recipe needs (\S+) (?:cup|liter) of \w+\. Is that more or less than 1\/2 (?:cup|liter)\?$/.exec(Q))) { const v = v13(m[1]); const u = / liter/.test(Q) ? "liter" : "cup"; return one(v < 0.5 ? `Less than 1/2 ${u}` : v === 0.5 ? `Exactly 1/2 ${u}` : v > 1 ? `More than 1 ${u}` : `More than 1/2 ${u}`); }
  if ((m = /^A recipe needs (\S+) (?:cup|liter) of (\w+), (\S+) (?:cup|liter) of (\w+) and (\S+) (?:cup|liter) of (\w+)\. Which does it need the most of\?$/.exec(Q))) { const vs = [m[1], m[3], m[5]].map(v13), i = vs.indexOf(Math.max(...vs)), g = [m[2], m[4], m[6]][i]; expect(vs.filter((x) => x === vs[i]).length).toBe(1); return one(g[0].toUpperCase() + g.slice(1)); }
  if ((m = /^A recipe needs (\S+) (?:cup|liter) of \w+\. \w+ uses (\S+) (?:cup|liter)\. Which is true\?$/.exec(Q))) { const [x, y] = [m[1], m[2]]; return exactlyOne((o) => { const r = /^It is (just right|too much|too little): (\S+ [<>=] \S+)$/.exec(o); if (!r || !holds13(r[2])) return false; const [a, s, b] = r[2].split(" "); return a === y && b === x && ({ "=": "just right", ">": "too much", "<": "too little" } as Record<string, string>)[s] === r[1]; }); }
  // the comparisons without a picture
  if (/^(?:Which comparison is true|Compare \S+ and \S+\. Which is true|Use (?:1\/2|1) to compare \S+ and \S+\. Which is true)\?$/.test(Q)) { expect(opts.every((o) => holds13(o) !== null), Q).toBe(true); return trueOne(); }
  return null;
}
/** Topic 14: Solve Time, Capacity, and Mass Problems. Times are worked out again in minutes after midnight (mod 12 hours
 * when no a.m./p.m. is written); durations, words, clock faces, digital clocks, beakers and scales are read back. */
const WN = new Map(Array.from({ length: 61 }, (_, n) => [W(n), n] as [string, number]));
const tOf = (s: string): number | null => { const m = /^(\d{1,2}):(\d\d)(?: ([ap])\.m\.)?$/.exec(s.trim()); if (!m) return null; const h = N(m[1]), mm = N(m[2]); expect(h >= 1 && h <= 12 && mm < 60, s).toBe(true); return (h % 12) * 60 + mm + (m[3] === "p" ? 720 : 0); };
const durOf = (s: string): number | null => { const m = /^(?:(\d+) hours?)? ?(?:(\d+) minutes?)?$/.exec(s.trim()); return m && (m[1] || m[2]) ? N(m[1] ?? 0) * 60 + N(m[2] ?? 0) : null; };
/** "Twenty-three minutes past six", "Seventeen minutes to nine", "Nine forty-three" → minutes mod 12 hours. */
const wordsOf = (s0: string): number | null => {
  const s = s0.toLowerCase(); let m: RegExpExecArray | null;
  if ((m = /^([\w-]+) minutes (past|to) ([\w-]+)$/.exec(s))) { const a = WN.get(m[1]), h = WN.get(m[3]); if (a === undefined || h === undefined) return null; return (((h % 12) * 60 + (m[2] === "past" ? a : -a)) + 720) % 720; }
  if ((m = /^([\w-]+) ([\w-]+)$/.exec(s))) { const h = WN.get(m[1]), a = WN.get(m[2]); return h === undefined || a === undefined || h > 12 ? null : (h % 12) * 60 + a; }
  return null;
};
const m12 = (t: number) => ((t % 720) + 720) % 720;
/** The time a clock face shows, or null when its short hand is not where the long hand says. */
const faceOf = (p: CountPic | undefined): number | null => { if (p?.kind !== "clock") throw new Error("no clock face"); return Math.abs(p.hour - Math.floor(p.hour) - p.minute / 60) < 1e-9 ? Math.floor(p.hour) * 60 + p.minute : null; };
const digOf = (p: CountPic | undefined) => { if (p?.kind !== "digital") throw new Error("no digital clock"); return (p.h % 12) * 60 + p.m; };
const VOL14: Record<string, [number, string]> = { eyedropper: [1, "mL"], teaspoon: [5, "mL"], "juice box": [200, "mL"], "glass of milk": [250, "mL"], "soup bowl": [400, "mL"], "water bottle": [1, "L"], "watering can": [8, "L"], bucket: [10, "L"], "kitchen sink": [30, "L"], bathtub: [200, "L"] };
const MASS14: Record<string, [number, string]> = { "paper clip": [1, "g"], grape: [5, "g"], crayon: [10, "g"], egg: [50, "g"], apple: [200, "g"], pineapple: [1, "kg"], cat: [4, "kg"], bicycle: [15, "kg"], "big dog": [30, "kg"], horse: [500, "kg"] };
// US (owner, 11 Dec 2026): cups and gallons, ounces and pounds; quarts and cups (4), pounds and ounces (16) in conversions
const VOL14US: Record<string, [number, string]> = { mug: [1, "c"], "soup bowl": [2, "c"], teapot: [4, "c"], pitcher: [8, "c"], "milk jug": [1, "gal"], "watering can": [2, "gal"], bucket: [5, "gal"], "fish tank": [20, "gal"], bathtub: [50, "gal"] };
const MASS14US: Record<string, [number, string]> = { "slice of bread": [1, "oz"], egg: [2, "oz"], banana: [4, "oz"], baseball: [5, "oz"], apple: [6, "oz"], "loaf of bread": [1, "lb"], cat: [10, "lb"], bicycle: [30, "lb"], "big dog": [70, "lb"], horse: [1000, "lb"] };
const BOTH14US: Record<string, string> = { "the juice in a jug": "a measuring cup and quarts", "the water in a fish tank": "a measuring cup and gallons", "the milk in a glass": "a measuring cup and cups", "the mass of a backpack": "a scale and pounds", "the mass of a watermelon": "a scale and pounds", "the mass of a strawberry": "a scale and ounces" };
const R14: Record<string, number> = { quart: 4, quarts: 4, pound: 16, pounds: 16, cup: 1, cups: 1, ounce: 1, ounces: 1 };
const amt14us = (s: string): number | null => { const m = /^(\d+) (quarts?|cups?|pounds?|ounces?)$/.exec(s); return m ? N(m[1]) * R14[m[2]] : null; };
const UNIT14: Record<string, string> = { mL: "milliliters", L: "liters", g: "grams", kg: "kilograms", c: "cups", gal: "gallons", oz: "ounces", lb: "pounds" };
const small14 = (v: number, u: string) => (u === "L" || u === "kg" ? 1000 * v : u === "gal" || u === "lb" ? 16 * v : v);
const thing14 = (t: string) => t.replace(/^(a|an) /i, "").toLowerCase();
const TOOL14: Record<string, string> = { "how heavy a pumpkin is": "a scale", "the mass of a bag of rice": "a scale", "how much water is in a pot": "a measuring cup", "how much milk is in a jug": "a measuring cup", "how long a pencil is": "a ruler", "how wide a book is": "a ruler", "how long a lunch break lasts": "a clock", "how hot the soup is": "a thermometer" };
const BOTH14: Record<string, string> = { "the juice in a jug": "a measuring cup and liters", "the water in a fish tank": "a measuring cup and liters", "the medicine in a spoon": "a measuring cup and milliliters", "the mass of a backpack": "a scale and kilograms", "the mass of a watermelon": "a scale and kilograms", "the mass of a strawberry": "a scale and grams" };
const amt14 = (s: string): number | null => { const m = /^([\d,]+) (L|mL|kg|g|liters|milliliters|kilograms|grams)$/.exec(s); if (!m) return null; const v = N(m[1].replace(/,/g, "")); return /^(L|kg|liters|kilograms)$/.test(m[2]) ? 1000 * v : v; };
function checkT14(q: Question): boolean | null {
  const US = /\b(cups?|gallons?|quarts?|ounces?|pounds?)\b/i.test(JSON.stringify([q.question, q.answer, q.wrong]).replace(/measuring cups?/gi, "")), VOL = US ? VOL14US : VOL14, MASS = US ? MASS14US : MASS14, BOTH = US ? BOTH14US : BOTH14;
  const opts = [q.answer, ...q.wrong.map((w) => w.option)], p = q.pic as CountPic | undefined, Q = q.question, OP = (o: string) => q.optionPics![o] as CountPic;
  const exactlyOne = (ok: (o: string) => boolean) => { expect(opts.filter(ok), Q).toEqual([q.answer]); return true; };
  const is = (n: number) => { expect(Number.isInteger(n) && n > 0 && n <= 1000, `${Q}: ${n}`).toBe(true); return exactlyOne((o) => /^\d+$/.test(o) && N(o) === n); };
  const time = (t: number, ap: boolean) => { expect(opts.every((o) => tOf(o) !== null && /m\.$/.test(o) === ap), Q).toBe(true); return exactlyOne((o) => (ap ? tOf(o) === ((t % 1440) + 1440) % 1440 : m12(tOf(o)!) === m12(t))); };
  const lasts = (d: number) => { expect(opts.every((o) => durOf(o) !== null), Q).toBe(true); return exactlyOne((o) => durOf(o) === d); };
  const T = (s: string) => { const t = tOf(s); expect(t, `${Q}: ${s}`).not.toBeNull(); return t!; };
  const D = (s: string) => { const d = durOf(s); expect(d, `${Q}: ${s}`).not.toBeNull(); return d!; };
  const gap = (a: string, b: string) => { const d = T(b) - T(a); return /m\.$/.test(b) ? d : m12(d); };
  const one = (s: string) => exactlyOne((o) => o === s);
  let m: RegExpExecArray | null;
  // ---- 14-1: time to the minute ----
  if (Q === "Write the time the clock shows.") { const t = faceOf(p); expect(t).not.toBeNull(); expect(t! % 5).not.toBe(0); return time(t!, false); }
  if ((m = /^How many minutes after (\d+) o'clock does the clock show\?$/.exec(Q))) { const t = faceOf(p)!; expect(Math.floor(t / 60) || 12).toBe(N(m[1])); return is(t % 60); }
  if ((m = /^The clock shows a time after (\d+) o'clock\. How many minutes until (\d+) o'clock\?$/.exec(Q))) { const t = faceOf(p)!; expect(Math.floor(t / 60) || 12).toBe(N(m[1])); expect(N(m[2])).toBe((N(m[1]) % 12) + 1); return is(60 - (t % 60)); }
  if ((m = /^The short hand is between the (\d+) and the (\d+)\. The long hand is (\d) small marks? past the (\d+)\. What time is it\?$/.exec(Q))) { expect(N(m[2])).toBe((N(m[1]) % 12) + 1); return time(N(m[1]) * 60 + 5 * N(m[4]) + N(m[3]), false); }
  if ((m = /^Which time is (.+)\?$/.exec(Q))) { const t = wordsOf(m[1]); expect(t, Q).not.toBeNull(); return time(t!, false); }
  if ((m = /^Which words name (\d+:\d+)\?$/.exec(Q)) || Q === "Which words name the time on the clock?") { const t = m ? T(m[1]) : faceOf(p)!; return exactlyOne((o) => wordsOf(o) === m12(t)); }
  if ((m = /^Which words do NOT name (\d+:\d+)\?$/.exec(Q))) { const t = T(m[1]); expect(opts.every((o) => wordsOf(o) !== null)).toBe(true); return exactlyOne((o) => wordsOf(o) !== m12(t)); }
  if ((m = /^Which clock shows (.+)\?$/.exec(Q))) { const t = tOf(m[1]) ?? wordsOf(m[1]); expect(t, Q).not.toBeNull(); return exactlyOne((o) => faceOf(OP(o)) === m12(t!)); }
  if (Q === "Which digital clock shows the same time as the clock face?") return exactlyOne((o) => digOf(OP(o)) === faceOf(p));
  if (Q === "Which clock face shows the same time as the digital clock?") return exactlyOne((o) => faceOf(OP(o)) === digOf(p));
  if (Q === "On a clock face, where does the long hand point at this time?") { const t = digOf(p); return exactlyOne((o) => { const r = /^(\d) small marks? past the (\d+)$/.exec(o); return !!r && (5 * (N(r[2]) % 12) + N(r[1])) === t % 60; }); }
  if (Q === "On a clock face, where does the short hand point at this time?") {
    const t = digOf(p), h = Math.floor(t / 60) || 12, mm = t % 60, H = (h % 12) + 1; expect(mm < 25 || mm > 35).toBe(true);
    return exactlyOne((o) => { const r = /^Between the (\d+) and the (\d+), close to the (\d+)$/.exec(o); return !!r && N(r[1]) === h && N(r[2]) === H && N(r[3]) === (mm < 30 ? h : H); });
  }
  // ---- 14-2, 14-3: elapsed time, end time, patterns ----
  if ((m = /^How many minutes pass from (\S+) to (\S+)\?$/.exec(Q))) return is(gap(m[1], m[2]));
  if ((m = /^The clock shows the start time\. The end time is (\S+)\. How many minutes pass\?$/.exec(Q))) return is(m12(T(m[1]) - faceOf(p)!));
  if ((m = /^How much time passes from (.+) to (.+)\?$/.exec(Q))) return lasts(gap(m[1], m[2]));
  if ((m = /^\w+'s piano lesson starts at (\d{1,2}:\d\d(?: [ap]\.m\.)?) and ends at (\d{1,2}:\d\d(?: [ap]\.m\.)?)\.? How long is the lesson\?$/.exec(Q))
    || (m = /^The lantern show begins at (\d{1,2}:\d\d(?: [ap]\.m\.)?) and ends at (\d{1,2}:\d\d(?: [ap]\.m\.)?)\.? How long does the show last\?$/.exec(Q))
    || (m = /^\w+ puts bread in the oven at (\d{1,2}:\d\d(?: [ap]\.m\.)?) and takes it out at (\d{1,2}:\d\d(?: [ap]\.m\.)?)\.? How long does the bread bake\?$/.exec(Q))
    || (m = /^The boat leaves the dock at (\d{1,2}:\d\d(?: [ap]\.m\.)?) and reaches the island at (\d{1,2}:\d\d(?: [ap]\.m\.)?)\.? How long is the trip\?$/.exec(Q))) return lasts(gap(m[1], m[2]));
  if ((m = /^(\w+) reads from (\S+) to (\S+)\. (\w+) reads from (\S+) to (\S+)\. How many more minutes does \4 read than \1\?$/.exec(Q))) return is(gap(m[5], m[6]) - gap(m[2], m[3]));
  const endAt = (s: string, d: number) => time(T(s) + d, /m\.$/.test(s));
  if ((m = /^Start at (\d{1,2}:\d\d(?: [ap]\.m\.)?) and add (.+)\. What is the end time\?$/.exec(Q))) return endAt(m[1], D(m[2]));
  if ((m = /^The clock shows the start time\. What is the end time (\d+) minutes later\?$/.exec(Q))) return time(faceOf(p)! + N(m[1]), false);
  if ((m = /^The dragon boat race starts at (\d{1,2}:\d\d(?: [ap]\.m\.)?)\.? The race takes (.+?)\. When does the race end\?$/.exec(Q))
    || (m = /^\w+ puts a cake in the oven at (\d{1,2}:\d\d(?: [ap]\.m\.)?)\.? It must bake for (.+?)\. When should \w+ take it out\?$/.exec(Q))
    || (m = /^The bus leaves the school at (\d{1,2}:\d\d(?: [ap]\.m\.)?)\.? The ride to the museum takes (.+?)\. When does the bus get to the museum\?$/.exec(Q))
    || (m = /^\w+ begins a puzzle at (\d{1,2}:\d\d(?: [ap]\.m\.)?) and works on it for (.+?) without a break\. What time is it when \w+ stops\?$/.exec(Q))
    || (m = /^The movie starts at (\d{1,2}:\d\d(?: [ap]\.m\.)?)\.? It is (\d+ minutes) long\. When does it end\?$/.exec(Q))) return endAt(m[1], D(m[2]));
  const list = (s: string) => s.split(", ").map(T);
  const even = (l: number[]) => { const k = m12(l[1] - l[0]); expect(l.every((x, i) => i === 0 || m12(x - l[i - 1]) === k), Q).toBe(true); return k; };
  if ((m = /^(?:A bus stops at the gate at|A ferry leaves the dock at|The temple bell rings at|A dragon dance starts at|A train leaves at) ([\d:, ]+), … (?:When .+|How many minutes apart are the \w+)\?$/.exec(Q))) {
    const l = list(m[1]), k = even(l); return /How many minutes apart/.test(Q) ? is(k) : time(l[l.length - 1] + k, false);
  }
  if ((m = /^The ferry leaves at ([\d:_, ]+)\. What time goes in the blank\?$/.exec(Q))) { const s = m[1].split(", "), i = s.indexOf("___"), l = s.map((x) => (x === "___" ? 0 : T(x))), k = m12(l[1] - l[0]); expect(i).toBeGreaterThan(1); for (let j = 1; j < l.length; j++) if (j !== i && j !== i + 1) expect(m12(l[j] - l[j - 1])).toBe(k); expect(m12(l[i + 1] - l[i - 1])).toBe(2 * k); return time(l[i - 1] + k, false); }
  if ((m = /^The first puppet show starts at (\S+)\. A new show starts every (\d+) minutes\. When does the (\d)th show start\?$/.exec(Q))) return time(T(m[1]) + (N(m[3]) - 1) * N(m[2]), false);
  // ---- 14-4, 14-6: units, estimates, tools ----
  if ((m = /^Which unit would you use to measure (?:how much (.+) holds|the mass of (.+))\?$/.exec(Q))) { const [, u] = m[1] ? VOL[thing14(m[1])] : MASS[thing14(m[2])]; return one(UNIT14[u][0].toUpperCase() + UNIT14[u].slice(1)); }
  if ((m = /^Which is the best estimate for (?:how much (.+) holds|the mass of (.+))\?$/.exec(Q))) { const [v, u] = m[1] ? VOL[thing14(m[1])] : MASS[thing14(m[2])]; return one(`${v} ${UNIT14[u]}`); }
  if ((m = /^Which (holds|has a mass of) about 1 (liter|milliliter|kilogram|gram|cup|gallon|ounce|pound)\?$/.exec(Q))) { const tab = m[1] === "holds" ? VOL : MASS, u = { liter: "L", milliliter: "mL", kilogram: "kg", gram: "g", cup: "c", gallon: "gal", ounce: "oz", pound: "lb" }[m[2]]!; return exactlyOne((o) => { const x = tab[thing14(o)]; expect(x, o).toBeDefined(); const r = small14(x[0], x[1]) / small14(1, u); return r >= 0.25 && r <= 4; }); }
  if ((m = /^Which list goes from least to most (liquid volume|mass)\?$/.exec(Q))) { const tab = m[1] === "mass" ? MASS : VOL; return exactlyOne((o) => { const v = o.split(", ").map((x) => { const t = tab[thing14(x)]; expect(t, x).toBeDefined(); return small14(t[0], t[1]); }); return v.every((x, i) => i === 0 || x > v[i - 1]); }); }
  if ((m = /^Which tool would you use to find (.+)\?$/.exec(Q))) return one(TOOL14[m[1]][0].toUpperCase() + TOOL14[m[1]].slice(1));
  if ((m = /^(\w+) uses (a [\w ]+)\. What can \1 find out\?$/.exec(Q))) return exactlyOne((o) => TOOL14[o[0].toLowerCase() + o.slice(1)] === m![2]);
  if ((m = /^Which tool shows (\w+)\?$/.exec(Q))) { const t = /grams|kilograms|pounds|ounces/.test(m[1]) ? "A scale" : /liters|milliliters|cups|quarts/.test(m[1]) ? "A measuring cup" : "A ruler"; return one(t); }
  if ((m = /^Which tool and unit would you use to measure (.+)\?$/.exec(Q))) return one(BOTH[m[1]][0].toUpperCase() + BOTH[m[1]].slice(1));
  // ---- 14-5, 14-7: conversions, beakers, scales ----
  if ((m = /^How many (cups|ounces) are in (\d) (quarts|pounds)\?$/.exec(Q))) return one(`${R14[m[3]] * N(m[2])} ${m[1]}`);
  if ((m = /^(\d+) (cups|ounces) = ___ (quarts|pounds)\. What number goes in the blank\?$/.exec(Q))) return is(N(m[1]) / R14[m[3]]);
  if ((m = /^Compare (\d+ (?:quarts|pounds)) and (\d+ (?:cups|ounces))\. Which is true\?$/.exec(Q))) return exactlyOne((o) => { const r = /^(.+) ([<>=]) (.+)$/.exec(o); if (!r) return false; const [a, b] = [amt14us(r[1]), amt14us(r[3])]; return a !== null && b !== null && (r[2] === "<" ? a < b : r[2] === ">" ? a > b : a === b); });
  if (Q === "Which amount is the greatest?" && US) { const v = opts.map((o) => { const x = amt14us(o); expect(x, o).not.toBeNull(); return x!; }); return exactlyOne((o) => amt14us(o) === Math.max(...v)); }
  if ((m = /^(\d) (quarts?|pounds?) and (\d+) (cups?|ounces?) is how many (cups|ounces)\?$/.exec(Q))) return one(`${R14[m[2]] * N(m[1]) + N(m[3])} ${m[5]}`);
  if ((m = /^How many (milliliters|grams) are in (\d) (liters|kilograms)\?$/.exec(Q))) return exactlyOne((o) => amt14(o) === 1000 * N(m![2]) && o.endsWith(m![1]));
  if ((m = /^([\d,]+) (milliliters|grams) = ___ (liters|kilograms)\. What number goes in the blank\?$/.exec(Q))) return is(N(m[1].replace(",", "")) / 1000);
  if ((m = /^Compare (\d+ (?:L|kg)) and ([\d,]+ (?:mL|g))\. Which is true\?$/.exec(Q))) return exactlyOne((o) => { const r = /^(.+) ([<>=]) (.+)$/.exec(o); if (!r) return false; const [a, b] = [amt14(r[1]), amt14(r[3])]; return a !== null && b !== null && (r[2] === "<" ? a < b : r[2] === ">" ? a > b : a === b); });
  if (Q === "Which amount is the greatest?") { const v = opts.map((o) => { const x = amt14(o); expect(x, o).not.toBeNull(); return x!; }); return exactlyOne((o) => amt14(o) === Math.max(...v)); }
  if ((m = /^(\d) (L|kg) and (\d+) (mL|g) is how many (milliliters|grams)\?$/.exec(Q))) return exactlyOne((o) => amt14(o) === 1000 * N(m![1]) + N(m![3]) && o.endsWith(` ${m![4]}`));
  const bk = () => { if (p?.kind !== "beaker") throw new Error("no beaker"); for (const b of p.cups) { expect(b.v % b.step).toBe(0); expect(b.lab % b.step).toBe(0); expect(b.max % b.lab).toBe(0); expect(b.v > 0 && b.v < b.max).toBe(true); } return p.cups.map((b) => b.v); };
  if (/^How many (milliliters|gallons) of water are in the (beaker|tank)\?$/.test(Q)) { const v = bk(); expect(v.length).toBe(1); return is(v[0]); }
  if (/^How many more (milliliters|gallons) fill the (beaker|tank) to its top mark\?$/.test(Q)) { bk(); return is((p as { cups: { max: number; v: number }[] }).cups[0].max - (p as { cups: { v: number }[] }).cups[0].v); }
  if ((m = /^\w+ pours both (?:beakers|tanks) into one (jug|pool)\. How many (?:milliliters|gallons) of water are in the \1\?$/.exec(Q))) { const v = bk(); return is(v[0] + v[1]); }
  if ((m = /^How many more (?:milliliters|gallons) of water are in the (first|second) (?:beaker|tank) than in the other one\?$/.exec(Q))) { const v = bk(), [a, b] = m[1] === "first" ? v : [v[1], v[0]]; expect(a).toBeGreaterThan(b); return is(a - b); }
  const dl = () => { if (p?.kind !== "dial") throw new Error("no scale"); expect(p.v % p.step).toBe(0); expect(p.lab % p.step).toBe(0); expect(p.v > 0 && p.v < p.max).toBe(true); return p; };
  if ((m = /^The scale shows the mass of [\w ]+\. How many (grams|kilograms|ounces|pounds) is it\?$/.exec(Q))) { const d = dl(); expect(UNIT14[d.unit]).toBe(m[1]); return is(d.v); }
  if ((m = /^The scale shows the mass of [\w ]+\. How many more (grams|kilograms|ounces|pounds) would make the needle point at (\d+)\?$/.exec(Q))) { const d = dl(); expect(UNIT14[d.unit]).toBe(m[1]); expect(d.max).toBe(N(m[2])); return is(d.max - d.v); }
  if ((m = /^The scale shows the mass of (\d) equal [\w ]+\. What is the mass of one, in (kilograms|pounds)\?$/.exec(Q))) { const d = dl(); expect(UNIT14[d.unit]).toBe(m[2]); expect(d.v % N(m[1])).toBe(0); return is(d.v / N(m[1])); }
  if ((m = /^The bowl alone has a mass of (\d+) (grams|ounces)\. The scale shows the bowl with (\w+) in it\. What is the mass of the \3, in \2\?$/.exec(Q))) { const d = dl(); expect(UNIT14[d.unit]).toBe(m[2]); return is(d.v - N(m[1])); }
  // ---- 14-8: measurement word problems ----
  if ((m = /^\w+'s cart carries (\d+) pounds of sand\. Another cart carries (\d+) pounds of gravel\. What is the total mass of both loads, in pounds\?$/.exec(Q))) return is(N(m[1]) + N(m[2]));
  if ((m = /^A water tank holds (\d+) gallons\. \w+ uses (\d+) gallons to water the garden\. How many gallons are left in the tank\?$/.exec(Q))) return is(N(m[1]) - N(m[2]));
  if ((m = /^\w+'s bag of rice has a mass of (\d+) grams\. A bag of beans has a mass of (\d+) grams\. What is the total mass of both bags, in grams\?$/.exec(Q))) return is(N(m[1]) + N(m[2]));
  if ((m = /^A jug holds (\d+) mL of juice\. \w+ pours out (\d+) mL\. How many milliliters of juice are left in the jug\?$/.exec(Q))) return is(N(m[1]) - N(m[2]));
  if ((m = /^One (bottle|bucket|sack) (?:holds|has) (\d) (liters of water|kilograms of rice|quarts of water|pounds of rice)\. How many (liters|kilograms|quarts|pounds) are in (\d) \1s\?$/.exec(Q))) { expect(m[3].startsWith(m[4])).toBe(true); return is(N(m[2]) * N(m[5])); }
  if ((m = /^(\d+) (kilograms of rice|liters of soup|liters of water|pounds of rice|quarts of soup|quarts of water) are shared equally among (\d) (bags|pots|buckets)\. How many (kilograms|liters|pounds|quarts) are in each\?$/.exec(Q))) { expect(m[2].startsWith(m[5])).toBe(true); expect(N(m[1]) % N(m[3])).toBe(0); return is(N(m[1]) / N(m[3])); }
  if ((m = /^A pumpkin has a mass of (\d) (kilograms|pounds)\. A watermelon has (\d) \2 more than the pumpkin\. What is the mass of both together, in \2\?$/.exec(Q))) return is(2 * N(m[1]) + N(m[3]));
  if ((m = /^A fish tank holds (\d+) (?:liters|quarts)\. (\w+) fills it with an? (\d)-(?:liter|quart) bucket and has poured (\d) buckets\. How many more buckets does \2 need\?$/.exec(Q))) { expect(N(m[1]) % N(m[3])).toBe(0); return is(N(m[1]) / N(m[3]) - N(m[4])); }
  // ---- 14-9: two steps ----
  if ((m = /^(\w+) gets to the park at (\S+)\. \1 plays soccer for (\d+) minutes and then rests for (\d+) minutes\. What time is it when \1 leaves\?$/.exec(Q))
    || (m = /^(\w+) starts to clean the fish tank at (\S+)\. Emptying it takes (\d+) minutes and filling it takes (\d+) minutes\. When is \1 done\?$/.exec(Q))) return time(T(m[2]) + N(m[3]) + N(m[4]), false);
  if ((m = /^(\w+) finished baking at (\S+)\. Mixing took (\d+) minutes and baking took (\d+) minutes\. When did \1 start\?$/.exec(Q))
    || (m = /^(The) concert ended at (\S+)\. The music played for (\d+) minutes, after a speech of (\d+) minutes\. When did the speech begin\?$/.exec(Q))) return time(T(m[2]) - N(m[3]) - N(m[4]), false);
  if ((m = /^The play ended at (\d{1,2}:\d\d(?: [ap]\.m\.)?)\.? It lasted (.+?), and the doors opened (\d+) minutes before it began\. When did the doors open\?$/.exec(Q))) return time(T(m[1]) - D(m[2]) - N(m[3]), true);
  if ((m = /^The bus to the lantern fair leaves at (\d{1,2}:\d\d(?: [ap]\.m\.)?)\.? The ride takes (.+?), and the walk after it takes (\d+) minutes\. When do the riders reach the fair\?$/.exec(Q))) return time(T(m[1]) + D(m[2]) + N(m[3]), true);
  return null;
}
/** Topic 15: shapes on the grid, worked out again from their corners. */
type Pt = [number, number];
const vOf = (a: Pt, b: Pt): Pt => [b[0] - a[0], b[1] - a[1]];
const cx = (u: Pt, v: Pt) => u[0] * v[1] - u[1] * v[0], dx = (u: Pt, v: Pt) => u[0] * v[0] + u[1] * v[1];
/** Corners where the outline turns (points in the middle of a straight side dropped). */
const cornersOf = (p: Pt[]) => p.filter((b, i) => { const a = p[(i - 1 + p.length) % p.length], c = p[(i + 1) % p.length]; return cx(vOf(a, b), vOf(b, c)) !== 0 || dx(vOf(a, b), vOf(b, c)) < 0; });
const geoAt = (pic: unknown) => { const g = pic as CountPic; expect(g.kind, "a geo picture").toBe("geo"); return (g as { shape: { pts: Pt[]; open?: boolean; curve?: boolean } }).shape; };
function att(p0: Pt[]) {
  const p = cornersOf(p0), n = p.length, sv = p.map((a, i) => vOf(a, p[(i + 1) % n])), area = p.reduce((t, a, i) => t + cx(a, p[(i + 1) % n]), 0);
  let k = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (cx(sv[i], sv[j]) === 0) k++;
  const turns = p.map((_, i) => [sv[(i - 1 + n) % n], sv[i]] as [Pt, Pt]);
  const r = turns.filter(([u, v]) => dx(u, v) === 0 && Math.sign(cx(u, v)) === Math.sign(area)).length, convex = new Set(turns.map(([u, v]) => Math.sign(cx(u, v)))).size === 1;
  const lens = sv.map((v) => dx(v, v)), e = new Set(lens).size === 1;
  // inside angles of a convex polygon, compared with a right angle
  const ang = p.map((b, i) => { const d = dx(vOf(b, p[(i - 1 + n) % n]), vOf(b, p[(i + 1) % n])); return d === 0 ? "right" : d > 0 ? "smaller" : "larger"; });
  const cat = n !== 4 || !convex ? "" : r === 4 ? (e ? "square" : "rectangle") : e ? "rhombus" : k === 2 ? "parallelogram" : k === 1 ? "trapezoid" : "quadrilateral";
  return { n, k, r, e, convex, ang, cat };
}
const FITS: Record<string, string[]> = { square: ["quadrilateral", "parallelogram", "rectangle", "rhombus", "square"], rectangle: ["quadrilateral", "parallelogram", "rectangle"], rhombus: ["quadrilateral", "parallelogram", "rhombus"], parallelogram: ["quadrilateral", "parallelogram"], trapezoid: ["quadrilateral", "trapezoid"], quadrilateral: ["quadrilateral"] };
const isKind = (p: Pt[], c: string) => { const t = att(p); expect(t.cat, `${p}`).not.toBe(""); return FITS[t.cat].includes(c); };
/** Two sides of a closed outline cross (not at a shared end). */
const crosses = (p: Pt[]) => { const n = p.length, seg = (i: number) => [p[i], p[(i + 1) % n]]; for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) { if (i === 0 && j === n - 1) continue; const [a, b] = seg(i), [c, d] = seg(j); const s1 = Math.sign(cx(vOf(a, b), vOf(a, c))), s2 = Math.sign(cx(vOf(a, b), vOf(a, d))), s3 = Math.sign(cx(vOf(c, d), vOf(c, a))), s4 = Math.sign(cx(vOf(c, d), vOf(c, b))); if (s1 * s2 < 0 && s3 * s4 < 0) return true; } return false; };
const polygonOf = (s: { pts: Pt[]; open?: boolean; curve?: boolean }) => !s.open && !s.curve && !crosses(s.pts);
/** A short answer about a shape ("4 right angles", "only 1 pair of parallel sides"): true, false, or null if unknown. */
function stTrue(s0: string, p: Pt[]): boolean | null {
  const t = att(p), s = s0.replace(/^(only|exactly) /, "");
  let m: RegExpExecArray | null;
  if (s === "no right angles") return t.r === 0;
  if ((m = /^(\d) right angles?$/.exec(s))) return t.r === N(m[1]);
  if (s === "no parallel sides") return t.k === 0;
  if ((m = /^(\d) pairs? of parallel sides$/.exec(s))) return t.k === N(m[1]);
  if (s === "each side parallel to the next") return false;
  if (s === "all sides equal" || s === "4 equal sides") return t.e;
  if (s === "sides not all equal") return !t.e;
  if ((m = /^(\d) sides, (\d) vertices$/.exec(s))) return N(m[1]) === t.n && N(m[2]) === t.n;
  if ((m = /^(\d) sides$/.exec(s))) return N(m[1]) === t.n;
  return null;
}
/** What a phrase of "Which quadrilateral has … and …?" asks. */
const phraseOk = (ph: string, p: Pt[]) => { const r = stTrue(ph, p); expect(r, ph).not.toBeNull(); return r!; };
const DEFS: Record<string, { yes: string; no: RegExp }> = { rectangle: { yes: "4 right angles", no: /^(no right angles|only \d right angles?)$/ }, parallelogram: { yes: "2 pairs of parallel sides", no: /^(no parallel sides|only 1 pair of parallel sides)$/ },
  rhombus: { yes: "4 equal sides", no: /^sides not all equal$/ }, trapezoid: { yes: "only 1 pair of parallel sides", no: /^(2 pairs of parallel sides|no parallel sides)$/ } };
const nAngT = (n: number) => (n === 0 ? "none" : `${n} ${n === 1 ? "angle" : "angles"}`);
const rtT = (n: number) => (n === 0 ? "no right angles" : `${n} right ${n === 1 ? "angle" : "angles"}`);
const EVERY: [string, string][] = Object.entries(FITS).flatMap(([x, ys]) => ys.filter((y) => y !== x).map((y): [string, string] => [x, y]));
const SIDES: Record<string, number> = { triangles: 3, quadrilaterals: 4, pentagons: 5, hexagons: 6, octagons: 8 };
function checkT15(q: Question): boolean | null {
  const opts = [q.answer, ...q.wrong.map((w) => w.option)], Q = q.question, OP = (o: string) => q.optionPics![o] as CountPic;
  const exactlyOne = (ok: (o: string) => boolean) => { expect(opts.filter(ok), Q).toEqual([q.answer]); return true; };
  const is = (n: number) => { expect(Number.isInteger(n) && n >= 0, `${Q}: ${n}`).toBe(true); return exactlyOne((o) => /^\d+$/.test(o) && N(o) === n); };
  const optPts = (o: string) => geoAt(OP(o)).pts;
  const card = () => { const g = q.pic as CountPic; expect(g.kind).toBe("geoMany"); return (g as { items: { pts: Pt[]; open?: boolean; curve?: boolean }[] }).items; };
  const stmts = (p: Pt[]) => { for (const o of opts) expect(stTrue(o, p), `${Q}: ${o}`).not.toBeNull(); return exactlyOne((o) => stTrue(o, p)!); };
  let m: RegExpExecArray | null;
  if ((m = /^How many right angles does this (quadrilateral|polygon) have\?$/.exec(Q))) { const p = geoAt(q.pic).pts; if (m[1] === "quadrilateral") expect(att(p).n).toBe(4); return exactlyOne((o) => o === rtT(att(p).r)); }
  if (/^What do(es)? (this quadrilateral|this polygon|the sides of this quadrilateral) have\?$/.test(Q)) return stmts(geoAt(q.pic).pts);
  if ((m = /^Which (quadrilateral|polygon) has (.+) and (.+)\?$/.exec(Q))) { const [x, y] = [m[2], m[3]]; return exactlyOne((o) => phraseOk(x, optPts(o)) && phraseOk(y, optPts(o)) && (m![1] === "polygon" || att(optPts(o)).n === 4)); }
  if (Q === "Which shape is a polygon?") return exactlyOne((o) => polygonOf(geoAt(OP(o))));
  if ((m = /^Which shape is a (\w+)\?$/.exec(Q))) { const k = m[1]; return exactlyOne((o) => isKind(optPts(o), k)); }
  if ((m = /^Which shape is NOT a (\w+)\?$/.exec(Q))) { const k = m[1]; return exactlyOne((o) => !isKind(optPts(o), k)); }
  if ((m = /^Is this quadrilateral a (\w+)\?$/.exec(Q))) {
    const k = m[1], p = geoAt(q.pic).pts, truth = isKind(p, k), d = DEFS[k];
    return exactlyOne((o) => { const r = /^(Yes|No): (.+)$/.exec(o); expect(r, o).not.toBeNull(); const yes = r![1] === "Yes", why = r![2]; if (yes !== truth) return false; if (yes ? why !== d.yes : !d.no.test(why)) return false; return stTrue(why, p) === true; });
  }
  if ((m = /^How many of these quadrilaterals are (\w+)\?$/.exec(Q))) { const k = Object.keys(FITS).find((c) => Q.includes(c === "rhombus" ? "rhombuses" : `${c}s`))!; void m; return is(card().filter((s) => isKind(s.pts, k)).length); }
  if (Q === "Is this shape a polygon?") {
    const s = geoAt(q.pic), poly = polygonOf(s), why: Record<string, boolean> = { "it is open": !!s.open, "curved sides": !!s.curve && !s.open, "sides cross": !s.open && !s.curve && crosses(s.pts) };
    return exactlyOne((o) => { const r = /^(Yes|No): (.+)$/.exec(o)!; return poly ? o === "Yes: closed, straight sides" : r[1] === "No" && why[r[2]] === true; });
  }
  if (Q === "How many of these shapes are polygons?") return is(card().filter(polygonOf).length);
  if (Q === "What is the best name for this quadrilateral?") return exactlyOne((o) => o === `a ${att(geoAt(q.pic).pts).cat}`);
  if ((m = /^A quadrilateral has (.+)\. What is its best name\?$/.exec(Q))) {
    const d = m[1], r = /4 right angles/.test(d) ? 4 : /no right angles/.test(d) ? 0 : -1, e = /4 sides of the same length/.test(d) ? true : /not all the same length/.test(d) ? false : null, k = /2 pairs of parallel sides/.test(d) ? 2 : /exactly 1 pair/.test(d) ? 1 : -1;
    const c = r === 4 && e === true ? "square" : r === 4 && e === false ? "rectangle" : e === true && r === 0 ? "rhombus" : k === 2 && r === 0 && e === false ? "parallelogram" : k === 1 && r === -1 && e === null ? "trapezoid" : "";
    expect(c, Q).not.toBe(""); return exactlyOne((o) => o === `a ${c}`);
  }
  if ((m = /^Which quadrilateral is a (\w+) but not a (\w+)\?$/.exec(Q))) { const [x, y] = [m[1], m[2]]; return exactlyOne((o) => isKind(optPts(o), x) && !isKind(optPts(o), y)); }
  if ((m = /^(\w+) draws (\d+) (\w+)\. How many sides do the \3 have in all\?$/.exec(Q))) return is(N(m[2]) * SIDES[m[3]]);
  if ((m = /^How many more vertices do (\d+) (\w+) have than (\d+) (\w+)\?$/.exec(Q))) return is(N(m[1]) * SIDES[m[2]] - N(m[3]) * SIDES[m[4]]);
  if ((m = /^(\w+) draws (\d+) (\w+) and some (\w+)\. The shapes have (\d+) sides in all\. How many \4 did \1 draw\?$/.exec(Q))) { const b = (N(m[5]) - N(m[2]) * SIDES[m[3]]) / SIDES[m[4]]; return is(b); }
  if ((m = /^Which shape has (.+)\?$/.exec(Q))) { const ph = m[1]; return exactlyOne((o) => phraseOk(ph, optPts(o))); }
  if ((m = /^Which angle is (a right angle|smaller than a right angle|larger than a right angle)\?$/.exec(Q))) {
    const want = m[1] === "a right angle" ? "right" : m[1].split(" ")[0];
    return exactlyOne((o) => { const s = geoAt(OP(o)); expect(s.open && s.pts.length === 3, o).toBe(true); const [A, B, Cc] = s.pts, d = dx(vOf(B, A), vOf(B, Cc)); return (d === 0 ? "right" : d > 0 ? "smaller" : "larger") === want; });
  }
  if ((m = /^How many angles of this polygon are (smaller|larger) than a right angle\?$/.exec(Q))) { const t = att(geoAt(q.pic).pts); expect(t.convex).toBe(true); return exactlyOne((o) => o === nAngT(t.ang.filter((x) => x === m![1]).length)); }
  if ((m = /^This shape is a (\w+)\. Which other name also fits it\?$/.exec(Q))) { const c = m[1]; expect(att(geoAt(q.pic).pts).cat).toBe(c); return exactlyOne((o) => o !== `a ${c}` && FITS[c].includes(o.slice(2))); }
  if (Q === "Which name does NOT fit this quadrilateral?") { const c = att(geoAt(q.pic).pts).cat; return exactlyOne((o) => !FITS[c].includes(o.slice(2))); }
  if (Q === "Which sentence is true?" || Q === "Which sentence is NOT true?") {
    const holdsE = (o: string) => { const r = /^Every (\w+) is a (\w+)\.$/.exec(o); expect(r, o).not.toBeNull(); return EVERY.some(([x, y]) => x === r![1] && y === r![2]); };
    return exactlyOne((o) => holdsE(o) === (Q === "Which sentence is true?"));
  }
  if ((m = /^(\w+) started a (\w+)\. Which drawing finishes it\?$/.exec(Q))) {
    const c = m[2], s = geoAt(q.pic); expect(s.open && s.pts.length === 3).toBe(true); const [A, B, Cc] = s.pts, D: Pt = [A[0] + Cc[0] - B[0], A[1] + Cc[1] - B[1]];
    expect(isKind([A, B, Cc, D], c), Q).toBe(true);
    return exactlyOne((o) => { const p = optPts(o); return p.length === 4 && JSON.stringify(p.slice(0, 3)) === JSON.stringify([A, B, Cc]) && p[3][0] === D[0] && p[3][1] === D[1]; });
  }
  if ((m = /^(\w+) tried to draw a (\w+) but drew this\. What is wrong\? It has …$/.exec(Q))) { const p = geoAt(q.pic).pts; expect(isKind(p, m[2]), Q).toBe(false); return stmts(p); }
  if (Q === "Which drawing is a quadrilateral that is NOT a rectangle, a rhombus or a square?") return exactlyOne((o) => !["rectangle", "rhombus", "square"].some((c) => isKind(optPts(o), c)));
  if (Q === "Which drawing is a parallelogram that is NOT a rectangle or a rhombus?") return exactlyOne((o) => isKind(optPts(o), "parallelogram") && !isKind(optPts(o), "rectangle") && !isKind(optPts(o), "rhombus"));
  return null;
}
// ---- Topic 16: every perimeter, area and cost worked out again from the picture or the numbers of the question ----
const full16 = (c: string[], r: number, k: number) => c[r]?.[k] === "#";
const around16 = (c: string[]) => { let n = 0; c.forEach((row, r) => [...row].forEach((_, k) => { if (full16(c, r, k)) for (const [dr, dk] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) if (!full16(c, r + dr, k + dk)) n++; })); return n; };
const SIDES16: Record<string, number> = { triangle: 3, quadrilateral: 4, pentagon: 5, hexagon: 6, octagon: 8, rectangle: 4 };
const lab16 = (t: string) => { const m = /^(\d+) (cm|m|in\.|ft)$/.exec(t); expect(m, t).not.toBeNull(); return N(m![1]); };
const periP = (p: CountPic | undefined) => { if (p?.kind !== "peri") throw new Error("no polygon"); expect(p.labels.length).toBe(p.pts.length); return p; };
/** "7 cm by 3 cm" or "7 by 3": the two sides. */
const sides16 = (o: string) => { const m = /^(\d+)(?: \S+)? by (\d+)(?: \S+)?$/.exec(o); expect(m, o).not.toBeNull(); return [N(m![1]), N(m![2])]; };
const pOf = (o: string) => { const [a, b] = sides16(o); return 2 * (a + b); };
const aOf = (o: string) => { const [a, b] = sides16(o); return a * b; };
const AREA16 = [/^\w+ puts carpet on a floor (\d+) (?:m|ft) long and (\d+) (?:m|ft) wide\. How much carpet covers the whole floor\?$/, /^\w+ plants grass on a lawn (\d+) (?:ft|m) long and (\d+) (?:ft|m) wide\. How much ground does the grass cover\?$/, /^\w+ paints a wall (\d+) (?:ft|m) long and (\d+) (?:ft|m) high\. How much wall gets paint\?$/, /^\w+ covers a tray (\d+) (?:in\.|cm) long and (\d+) (?:in\.|cm) wide with paper\. How much paper covers the tray\?$/];
const PER16 = [/^\w+ puts a fence around a garden (\d+) (?:m|ft) long and (\d+) (?:m|ft) wide\. How much fence goes all around\?$/, /^\w+ sews trim around the edge of a (?:rug|stage curtain) (\d+) (?:ft|m) long and (\d+) (?:ft|m) wide\. How much trim is needed\?$/, /^\w+ puts a border around a (?:board|playground) (\d+) (?:ft|m) long and (\d+) (?:ft|m) wide\. How much border goes around it\?$/, /^\w+ glues ribbon around a card (\d+) (?:in\.|cm) long and (\d+) (?:in\.|cm) wide\. How much ribbon is needed\?$/];
const UNIT16 = (q: string) => (/ m (long|wide|high)/.test(q) ? "m" : / ft (long|wide|high)/.test(q) ? "ft" : / cm (long|wide)/.test(q) ? "cm" : "in.");
const PER_JOBS16 = ["A fence around a yard", "Trim around a rug", "A frame around a photo", "Ribbon around a card", "A border around a board"];
const AREA_JOBS16 = ["Carpet for a floor", "Paint for a wall", "Grass seed for a lawn", "Tiles for a kitchen floor", "Paper to cover a desk"];
function checkT16(q: Question): boolean | null {
  const opts = [q.answer, ...q.wrong.map((w) => w.option)], p = q.pic as CountPic | undefined, Q = q.question;
  const exactlyOne = (ok: (o: string) => boolean) => { expect(opts.filter(ok), Q).toEqual([q.answer]); return true; };
  const is = (n: number) => { expect(Number.isInteger(n) && n >= 0 && n <= 1000, `${Q}: ${n}`).toBe(true); return exactlyOne((o) => /^\d+$/.test(o) && N(o) === n); };
  const figs = () => figsP(p).figs;
  const named = (n: string) => figs().find((f) => f.name === n)!.cells;
  const fig = (o: string) => named(/^Figure ([A-D])$/.exec(o)![1]);
  const rect2 = () => { const f = figs(); expect(f.map((x) => x.name)).toEqual(["A", "B"]); for (const x of f) expect(isRect(x.cells)).toBe(true); return f.map((x) => x.cells); };
  /** A rectangle in the picture: drawn to scale (two sides written, or one and a question mark) or a polygon with two lengths. */
  const rectSides = () => {
    if (p?.kind === "rlab") { const f = rlabOf(p); expect(f.p.notch).toBeUndefined(); return { w: f.p.w, h: f.p.h, f }; }
    const r = periP(p); expect(r.pts.length).toBe(4); return { w: lab16(r.labels[0]), h: lab16(r.labels[1]), f: null };
  };
  const R: [RegExp, (m: number[], w: string[]) => boolean][] = [
    // ---- 16-1 ----
    [/^Each square of the grid has sides of 1 (\w+)\. What is the perimeter of the yellow figure, in (\w+)\?$/, (_, [a, b]) => { expect(AB[b]).toBe(AB[a === "inch" ? "inches" : "centimeters"]); expect(figs().length).toBe(1); return is(around16(figs()[0].cells)); }],
    [/^Each square of the grid has sides of 1 unit\. Which figure has a perimeter of (\d+) units\?$/, ([t]) => exactlyOne((o) => around16(fig(o)) === t)],
    [/^Each square of the grid has sides of 1 \w+\. How much longer is the perimeter of figure A than the perimeter of figure B, in \w+\?$/, () => is(around16(named("A")) - around16(named("B")))],
    [/^What is the perimeter of the figure, in (\w+)\?$/, (_, [u]) => { const f = rlabOf(p, u); expect(f.p.notch).toBeDefined(); expect(f.p.labels.every(Boolean)).toBe(true); return is(sum(f.sides)); }],
    [/^Two sides have no length\. Find them first\. What is the perimeter of the figure, in (\w+)\?$/, (_, [u]) => {
      const f = rlabOf(p, u), P = rlabPts(f.p.w, f.p.h, f.p.notch), hid = f.p.labels.map((l, i) => (l ? -1 : i)).filter((i) => i >= 0);
      expect(hid.length).toBe(2);
      // one side across and one up or down are hidden: each is found from the other sides that go the same way
      const acrossOf = (i: number) => P[i][1] === P[(i + 1) % P.length][1];
      expect(hid.map(acrossOf).sort()).toEqual([false, true]);
      return is(sum(f.sides));
    }],
    [/^What is the perimeter of the rectangle, in (\w+)\?$/, () => { const { w, h } = rectSides(); return is(2 * (w + h)); }],
    [/^Which expression gives the perimeter of the rectangle\?$/, () => { const { w, h } = rectSides(); return exactlyOne((o) => val(o) === 2 * (w + h)); }],
    [/^A rectangle is (\d+) (\w+) long and (\d+) \2 wide\. What is its perimeter, in \2\?$/, ([l, , w]) => is(2 * (l + w))],
    // ---- 16-2 ----
    [/^The figure is a square\. What is its perimeter, in (\w+)\?$/, () => { const r = periP(p); expect(r.pts.length).toBe(4); return is(4 * lab16(r.labels[0])); }],
    [/^Which shows the perimeter of the square\?$/, () => { const s = lab16(periP(p).labels[0]); return exactlyOne((o) => val(o) === 4 * s); }],
    [/^The figure is a rectangle\. What is its perimeter, in (\w+)\?$/, () => { const { w, h } = rectSides(); return is(2 * (w + h)); }],
    [/^A rectangle is (\d+) times as long as it is wide\. It is (\d+) (\w+) wide\. What is its perimeter, in \3\?$/, ([k, w]) => is(2 * (k * w + w))],
    [/^What is the perimeter of the (\w+), in (\w+)\?$/, (_, [n]) => { const r = periP(p); expect(r.labels.length).toBe(SIDES16[n]); return is(sum(r.labels.map(lab16))); }],
    [/^All (\d+) sides of the (\w+) are the same length\. What is its perimeter, in (\w+)\?$/, ([k], [, n]) => { expect(SIDES16[n]).toBe(k); expect(periP(p).labels.length).toBe(k); return is(k * lab16(periP(p).labels[0])); }],
    [/^A triangle has sides of (\d+), (\d+) and (\d+) (\w+)\. A square has sides of (\d+) \4\. How much longer is the perimeter of the square, in \4\?$/, ([a, b, c, , s]) => { expect(a + b > c && b + c > a && a + c > b).toBe(true); return is(4 * s - a - b - c); }],
    [/^\w+ puts a fence around a garden shaped like a rectangle, (\d+) (?:m|ft) long and (\d+) (?:m|ft) wide\. How many (?:meters|feet) of fence are needed\?$/, ([l, w]) => is(2 * (l + w))],
    [/^\w+ glues ribbon once around a square card with sides of (\d+) (?:cm|in)\. How many (?:centimeters|inches) of ribbon are used\?$/, ([s]) => is(4 * s)],
    [/^A flag shaped like a triangle has sides of (\d+) (?:in\.|cm), (\d+) (?:in\.|cm) and (\d+) (?:in|cm)\. \w+ sews trim all around it\. How many (?:inches|centimeters) of trim are used\?$/, ([a, b, c]) => { expect(a + b > c && b + c > a && a + c > b).toBe(true); return is(a + b + c); }],
    [/^(\w+) runs (\d+) times around a field shaped like a rectangle, (\d+) (?:m|ft) long and (\d+) (?:m|ft) wide\. How many (?:meters|feet) does \1 run\?$/, ([, k, l, w]) => is(k * 2 * (l + w))],
    [/^A garden is (\d+) (?:m|ft) long and (\d+) (?:m|ft) wide\. One long side is along a wall\. \w+ puts a fence along the other 3 sides\. How many (?:meters|feet) of fence are needed\?$/, ([l, w]) => { expect(l).toBeGreaterThan(w); return is(l + 2 * w); }],
    // ---- 16-3 ----
    [/^The figure is a square with a perimeter of (\d+) (\w+)\. What is the length of the side with the question mark, in \2\?$/, ([P]) => { expect(periP(p).labels).toEqual(["?", "", "", ""]); return is(P / 4); }],
    [/^All (\d+) sides of the (\w+) are the same length\. Its perimeter is (\d+) (\w+)\. What is the length of each side, in \4\?$/, ([k, , P]) => { expect(periP(p).labels[0]).toBe("?"); return is(P / k); }],
    [/^The perimeter of the (\w+) is (\d+) (\w+)\. What is the length of the side with the question mark, in \3\?$/, ([, P], [n]) => {
      if (n === "figure") { const f = rlabOf(p); expect(sum(f.sides)).toBe(P); expect(f.p.labels.filter((l) => l === "?").length).toBe(1); return is(f.sides[f.ask]); }
      const r = periP(p);
      if (n === "rectangle") { expect(r.labels[1]).toBe("?"); return is((P - 2 * lab16(r.labels[0])) / 2); }
      expect(r.labels.length).toBe(SIDES16[n]); expect(r.labels.filter((l) => l === "?").length).toBe(1);
      return is(P - sum(r.labels.filter((l) => l !== "?").map(lab16)));
    }],
    [/^(?:A rug|A playground|A patio) shaped like a rectangle has a perimeter of (\d+) (?:ft|m)\. It is (\d+) (?:ft|m) long\. How wide is it, in (?:feet|meters)\?$/, ([P, l]) => is((P - 2 * l) / 2)],
    [/^A square garden has a perimeter of (\d+) (?:m|ft)\. How long is each side, in (?:meters|feet)\?$/, ([P]) => is(P / 4)],
    [/^\w+ uses (\d+) (?:m|ft) of fence to go around a pen shaped like a rectangle\. The pen is (\d+) (?:m|ft) wide\. How long is the pen, in (?:meters|feet)\?$/, ([P, w]) => is((P - 2 * w) / 2)],
    [/^A picture frame shaped like a rectangle is 2 times as long as it is wide\. Its perimeter is (\d+) (?:cm|in)\. How wide is the frame, in (?:centimeters|inches)\?$/, ([P]) => is(P / 6)],
    [/^A garden lies along a wall\. \w+ puts (\d+) (?:m|ft) of fence along its other 3 sides\. The side along the wall is (\d+) (?:m|ft) long\. How wide is the garden, in (?:meters|feet)\?$/, ([F, l]) => { const w = (F - l) / 2; expect(w).toBeLessThan(l); return is(w); }],
    // ---- 16-4 ----
    [/^Each square of the grid has sides of 1 unit\. Rectangles A and B have the same perimeter\. How much greater is the area of rectangle A, in square units\?$/, () => { const [a, b] = rect2(); expect(around16(a)).toBe(around16(b)); return is(cellArea(a) - cellArea(b)); }],
    [/^All these rectangles have a perimeter of (\d+) (\w+)\. Which one has the (greatest|smallest) area\?$/, ([P], [, , w]) => { for (const o of opts) expect(pOf(o)).toBe(P); const ar = opts.map(aOf), best = w === "greatest" ? Math.max(...ar) : Math.min(...ar); return exactlyOne((o) => aOf(o) === best); }],
    [/^Which rectangle has the same perimeter as a rectangle (\d+) \S+ by (\d+) \S+, but a different area\?$/, ([a, b]) => exactlyOne((o) => pOf(o) === 2 * (a + b) && aOf(o) !== a * b)],
    [/^How many different rectangles with whole-number sides have a perimeter of (\d+) (\w+)\? Count .+ as the same rectangle\.$/, ([P]) => { let n = 0; for (let a = 1; 2 * a <= P / 2; a++) n++; return is(n); }],
    [/^A square has a perimeter of (\d+) (\w+)\. What is its area, in square \2\?$/, ([P]) => is((P / 4) ** 2)],
    [/^The perimeter of the rectangle is (\d+) (\w+)\. What is its area, in square \2\?$/, ([P], [, u]) => { const f = rlabOf(p, u); expect(f.ask).toBe(3); expect(sum(f.sides)).toBe(P); return is(f.area); }],
    [/^\w+'s garden is a rectangle with (\d+) (?:m|ft) of fence around it\. It is (\d+) (?:m|ft) long\. What is its area, in square (?:meters|feet)\?$/, ([P, l]) => is(l * (P / 2 - l))],
    [/^A square and a rectangle both have a perimeter of (\d+) (?:cm|in)\. The rectangle is (\d+) (?:cm|in\.) long\. How much greater is the area of the square, in square (?:centimeters|inches)\?$/, ([P, l]) => is((P / 4) ** 2 - l * (P / 2 - l))],
    // ---- 16-5 ----
    [/^Each square of the grid has sides of 1 unit\. Rectangles A and B have the same area\. How much longer is the perimeter of rectangle A, in units\?$/, () => { const [a, b] = rect2(); expect(cellArea(a)).toBe(cellArea(b)); return is(around16(a) - around16(b)); }],
    [/^All these rectangles have an area of (\d+) square (\w+)\. Which one has the (greatest|smallest) perimeter\?$/, ([N0], [, , w]) => { for (const o of opts) expect(aOf(o)).toBe(N0); const ps = opts.map(pOf), best = w === "greatest" ? Math.max(...ps) : Math.min(...ps); return exactlyOne((o) => pOf(o) === best); }],
    [/^Which rectangle has the same area as a rectangle (\d+) \S+ by (\d+) \S+, but a different perimeter\?$/, ([a, b]) => exactlyOne((o) => aOf(o) === a * b && pOf(o) !== 2 * (a + b))],
    [/^A square and a rectangle both have an area of (\d+) square (\w+)\. The rectangle is (\d+) \2 wide\. How much longer is the perimeter of the rectangle, in \2\?$/, ([N0, , w]) => is(2 * (w + N0 / w) - 4 * Math.sqrt(N0))],
    [/^Each square of the grid has sides of 1 unit\. Which figure is a rectangle with an area of (\d+) square units\?$/, ([n]) => exactlyOne((o) => isRect(fig(o)) && cellArea(fig(o)) === n)],
    [/^Each square of the grid has sides of 1 unit\. Which figure is a square with an area of (\d+) square units\?$/, ([n]) => exactlyOne((o) => isRect(fig(o)) && fig(o).length === fig(o)[0].length && cellArea(fig(o)) === n)],
    [/^\w+ has (\d+) unit squares and uses all of them to make one square\. How many squares long is each side of the square\?$/, ([n]) => is(Math.sqrt(n))],
    [/^\w+ makes a rectangle with an area of (\d+) square units and a perimeter of (\d+) units\. How long is its longer side, in units\?$/, ([n, P]) => { const s = []; for (let a = 1; a <= n; a++) if (n % a === 0 && a >= n / a && a + n / a === P / 2) s.push(a); expect(s.length).toBe(1); return is(s[0]); }],
    [/^Which rectangle has an area of (\d+) square units and a perimeter of (\d+) units\?$/, ([n, P]) => exactlyOne((o) => aOf(o) === n && pOf(o) === P)],
    [/^A square has an area of (\d+) square (\w+)\. What is its perimeter, in \2\?$/, ([n]) => is(4 * Math.sqrt(n))],
    [/^The area of the rectangle is (\d+) square (\w+)\. What is its perimeter, in \2\?$/, ([n], [, u]) => { const f = rlabOf(p, u); expect(f.ask).toBe(3); expect(f.area).toBe(n); return is(sum(f.sides)); }],
    [/^(?:A rug|A playground|A patio) shaped like a rectangle has an area of (\d+) square (?:feet|meters)\. It is (\d+) (?:feet|meters) long\. How many (?:feet|meters) of (?:trim|edging) go all the way around it\?$/, ([n, l]) => is(2 * (l + n / l))],
    [/^A rectangle has an area of (\d+) square (\w+) and is (\d+) \2 wide\. A square has the same perimeter\. How long is each side of the square, in \2\?$/, ([n, , w]) => is((w + n / w) / 2)],
    [/^Rectangle A is (\d+) (cm|m|in\.|ft) by (\d+) \2\.? Rectangle B is (\d+) \2 by (\d+) \2\.? Which is true\?$/, ([a, , b, c, d]) => {
      const t = (o: string) => { const m = /^Same (area|perimeter); ([AB]) has the (longer perimeter|greater area)$/.exec(o)!; expect(m, o).not.toBeNull();
        const same = m[1] === "area" ? a * b === c * d : a + b === c + d, [x, y] = m[3] === "greater area" ? [a * b, c * d] : [a + b, c + d];
        return same && (m[2] === "A" ? x > y : y > x); };
      return exactlyOne(t);
    }],
    [/^Each square of the grid has sides of 1 unit\. Figure B has the greater area\. How much longer is the perimeter of figure A, in units\?$/, () => { expect(cellArea(named("B"))).toBeGreaterThan(cellArea(named("A"))); return is(around16(named("A")) - around16(named("B"))); }],
    [/^Rectangle A is (\d+) (cm|m|in\.|ft) by (\d+) \2\.? Rectangle B is (\d+) \2 by (\d+) \2\.? Both have a perimeter of (\d+) \w+\. How much greater is the area of rectangle B, in square \w+\?$/, ([a, , b, c, d, P]) => { expect([2 * (a + b), 2 * (c + d)]).toEqual([P, P]); return is(c * d - a * b); }],
    [/^Rectangle A is (\d+) (cm|m|in\.|ft) by (\d+) \2\.? Rectangle B is (\d+) \2 by (\d+) \2\.? Both have an area of (\d+) square \w+\. How much longer is the perimeter of rectangle A, in \w+\?$/, ([a, , b, c, d, n]) => { expect([a * b, c * d]).toEqual([n, n]); return is(2 * (a + b - c - d)); }],
    // ---- 16-6 ----
    [/^\w+ has (\d+) (?:cm|in\.) of ribbon and glues it once around a square card with sides of (\d+) (?:cm|in)\. How many (?:centimeters|inches) of ribbon are left\?$/, ([r, s]) => is(r - 4 * s)],
    [/^A pool shaped like a rectangle is (\d+) (?:m|ft) long\. Its width is (\d+) (?:m|ft) less than its length\. What is its perimeter, in (?:meters|feet)\?$/, ([l, d]) => is(2 * (2 * l - d))],
    [/^\w+ puts (\d+) square tiles with sides of (\d+) (?:cm|in\.) in a row, side by side\. What is the perimeter of the rectangle they make, in (?:centimeters|inches)\?$/, ([k, s]) => is(2 * (k * s + s))],
    [/^A garden shaped like a rectangle is (\d+) (?:m|ft) long and (\d+) (?:m|ft) wide\. A square garden has the same perimeter\. How long is each side of the square garden, in (?:meters|feet)\?$/, ([l, w]) => is((l + w) / 2)],
    [/^(\w+)'s garden is a square with sides of (\d+) (?:m|ft)\. (\w+)'s garden is (\d+) (?:m|ft) long and (\d+) (?:m|ft) wide\. How many more (?:meters|feet) of fence does \3 need than \1 to go all around\?$/, ([, s, , l, w]) => is(2 * (l + w) - 4 * s)],
    [/^Which job needs the (perimeter|area)\?$/, (_, [w]) => exactlyOne((o) => (w === "perimeter" ? PER_JOBS16 : AREA_JOBS16).includes(o))],
    [/^Fence costs \$(\d+) for each (?:meter|foot)\. \w+'s garden is (\d+) (?:m|ft) long and (\d+) (?:m|ft) wide\. How many dollars does a fence all around the garden cost\?$/, ([c, l, w]) => is(c * 2 * (l + w))],
    [/^Carpet costs \$(\d+) for each square (?:foot|meter)\. \w+'s room is (\d+) (?:ft|m) long and (\d+) (?:ft|m) wide\. How many dollars does carpet for the whole floor cost\?$/, ([c, l, w]) => is(c * l * w)],
    [/^A garden is (\d+) (?:m|ft) long and (\d+) (?:m|ft) wide\. Fence costs \$(\d+) for each (?:meter|foot), and grass seed costs \$(\d+) for each square (?:meter|foot)\. How many dollars do the fence around the garden and the seed for all of it cost together\?$/, ([l, w, a, b]) => is(a * 2 * (l + w) + b * l * w)],
    [/^\w+ wants a fence around a garden (\d+) (?:m|ft) long and (\d+) (?:m|ft) wide\. Fence A costs \$(\d+) for each (?:meter|foot), and fence B costs \$(\d+) for each (?:meter|foot)\. How many dollars less does fence B cost\?$/, ([l, w, a, b]) => is(2 * (l + w) * (a - b))],
  ];
  for (const [re, f] of R) {
    const m = re.exec(Q);
    if (m) return f(m.slice(1).map((x) => (x === undefined ? NaN : N(x))), m.slice(1));
  }
  // area or perimeter for a job: the option with the right number and the right unit
  for (const [list, area] of [[AREA16, true], [PER16, false]] as [RegExp[], boolean][]) for (const re of list) {
    const m = re.exec(Q);
    if (m) { const [l, w] = [N(m[1]), N(m[2])], u = UNIT16(Q); return exactlyOne((o) => o === (area ? `${l * w} sq ${u}` : `${2 * (l + w)} ${u}`)); }
  }
  return null;
}
/** Topic 17: Step Up to Grade 4 (place value, multiplying by tens, remainders, fractions, lines and angles). */
const fr17 = (o: string): [number, number] | null => { const m = /^(\d+)\/(\d+)$/.exec(o); return m ? [N(m[1]), N(m[2])] : null; };
/** The sum of "1/8 + 3/8 + 2/8" (null if it is not a sum of fractions), exactly: the top numbers over a common bottom. */
const fsum17 = (o: string): number | null => { const ps = o.split(" + ").map(fr17); return ps.every(Boolean) ? sum(ps.map((p) => p![0] / p![1])) : null; };
const near17 = (x: number | null, y: number) => x !== null && Math.abs(x - y) < 1e-9;
const KIND17 = (d: number) => (d < 90 ? "acute" : d === 90 ? "right" : d < 180 ? "obtuse" : "straight");
/** The direction of a line, in degrees from 0 up to 180. */
const dir17 = (a: number[], b: number[]) => ((Math.atan2(a[1] - b[1], b[0] - a[0]) * 180) / Math.PI + 360) % 180;
const between17 = (x: number, y: number) => { const d = Math.abs(x - y) % 180; return Math.min(d, 180 - d); };
const NAME17: Record<string, string> = { point: "a point", line: "a line", ray: "a ray", segment: "a line segment", angle: "an angle" };
const DEF17: Record<string, string> = { "has one endpoint and goes on forever in one direction": "a ray", "has two endpoints": "a line segment", "goes on forever in both directions and has no endpoints": "a line", "is made of two rays with the same endpoint": "an angle", "is one exact place and has no length": "a point" };
const LDEF17: Record<string, string> = { "never meet and are always the same distance apart": "parallel", "meet at a right angle": "perpendicular", "cross at one point, but not at a right angle": "intersecting" };
const THING17: Record<string, string> = { "the two rails of a train track": "parallel", "the lines on a page of a notebook": "parallel", "the top edge and the side edge of a book cover": "perpendicular", "the two lines of a plus sign": "perpendicular", "the two blades of open scissors": "intersecting", "the two strokes of the letter X": "intersecting" };
/** Pairs of parallel sides and of perpendicular sides (corners with a right angle); -1: it depends on the shape. */
const SHAPE17: Record<string, [number, number]> = { square: [2, 4], rectangle: [2, 4], trapezoid: [1, -1], rhombus: [2, -1], parallelogram: [2, -1], "right triangle": [0, 1] };
const LETTER17 = { perp: new Set(["T", "L", "H", "E", "F"]), par: new Set(["H", "N", "Z", "E", "F", "U"]) };
function checkT17(q: Question): boolean | null {
  const opts = [q.answer, ...q.wrong.map((w) => w.option)], p = q.pic as CountPic | undefined, Q = q.question;
  const exactlyOne = (ok: (o: string) => boolean) => { expect(opts.filter(ok), Q).toEqual([q.answer]); return true; };
  const is = (n: number) => { expect(Number.isInteger(n) && n >= 0 && n <= 100000, `${Q}: ${n}`).toBe(true); return exactlyOne((o) => /^\d+$/.test(o) && N(o) === n); };
  /** One option is the fraction a/b, written with the bottom number b; no other option has its value. */
  const isF = (a: number, b: number) => { expect(Number.isInteger(a) && a > 0, Q).toBe(true); expect(q.answer, Q).toBe(`${a}/${b}`); return exactlyOne((o) => near17(fsum17(o), a / b)); };
  const times = (k: number) => exactlyOne((o) => o === (k === 0 ? "The same" : `${10 ** k} times`));
  /** The place of a digit (0: ones) where it is written once only. */
  const place = (s: string, d: string, nth = 0) => { const at = [...s].map((c, i) => (c === d ? s.length - 1 - i : -1)).filter((x) => x >= 0); return { at: at[nth], k: at.length }; };
  const figs = () => { if (p?.kind !== "lines") throw new Error("no lines"); return p; };
  const dr = (n: number, d: number) => { const qq = Math.floor(n / d); return { q: qq, r: n - qq * d }; };
  const R: [RegExp, (m: number[], w: string[]) => boolean][] = [
    // ---- 17-1 place value ----
    [/^What is 10 times as much as (\d+)\?$/, ([a]) => is(10 * a)],
    [/^(\d+) is 10 times as much as what number\?$/, ([a]) => { expect(a % 10).toBe(0); return is(a / 10); }],
    [/^In (\d+), the first (\d) is worth how many times as much as the second \2\?$/, (_, [s, d]) => { const x = place(s, d), y = place(s, d, 1); expect(x.k, Q).toBe(2); return times(x.at - y.at); }],
    [/^How many (tens|hundreds) are in (\d+)\?$/, ([, n], [u]) => { const k = u === "tens" ? 10 : 100; expect(n % k, Q).toBe(0); return is(n / k); }],
    [/^The (\d) in (\d+) is worth how many times as much as the \1 in (\d+)\?$/, (_, [d, a, b]) => { const x = place(a, d), y = place(b, d); expect([x.k, y.k], Q).toEqual([1, 1]); expect(x.at).toBeGreaterThanOrEqual(y.at); return times(x.at - y.at); }],
    // ---- 17-2, 17-3, 17-4 multiplying ----
    [/^Find the pattern: (\d+) × (\d+) = (\d+), \1 × (\d+) = (\d+), \1 × (\d+) = ___\. What number goes in the blank\?$/, ([a, b, c, d, e, g]) => { expect([a * b, a * d, d, g]).toEqual([c, e, 10 * b, 10 * d]); return is(a * g); }],
    [/^What is (\d+) × (\d+)\?$/, ([a, b]) => is(a * b)],
    [/^___ × (\d+) = (\d+)\. What number goes in the blank\?$/, ([b, c]) => is(c / b)],
    [/^(\d+) × ___ = (\d+)\. What number goes in the blank\?$/, ([a, c]) => is(c / a)],
    [/^How many zeros are at the end of (\d+) × (\d+)\?$/, ([a, b]) => is(/0*$/.exec(String(a * b))![0].length)],
    [/^A train carries (\d+) people on each trip\. It makes (\d+) trips\. How many people does it carry in all\?$/, ([m, a]) => is(a * m)],
    [/^A shop sells boxes of (\d+) paper cranes\. (\w+) buys (\d+) boxes\. How many paper cranes does \2 buy\?$/, ([m, , a]) => is(a * m)],
    [/^Each lantern string has (\d+) lanterns\. The festival hangs (\d+) strings\. How many lanterns hang in all\?$/, ([m, a]) => is(a * m)],
    [/^(\d+) × (\d+) is (\d+) tens × (\d+) tens\. How many hundreds is that\?$/, ([a, b, c, d]) => { expect([a, b]).toEqual([10 * c, 10 * d]); return is(c * d); }],
    [/^Use the fact (\d+) × (\d+) = (\d+)\. What is (\d+) × (\d+)\?$/, ([a, b, c, d, e]) => { expect([a * b, d, e]).toEqual([c, 10 * a, 10 * b]); return is(d * e); }],
    [/^A theater has (\d+) rows with (\d+) seats in each row\. How many seats are there\?$/, ([a, m]) => is(a * m)],
    [/^A box holds (\d+) crayons\. A school orders (\d+) boxes\. How many crayons does the school order\?$/, ([m, a]) => is(a * m)],
    [/^(\w+) folds (\d+) paper stars each day for (\d+) days\. How many paper stars does \1 fold\?$/, ([, m, a]) => is(a * m)],
    [/^To find (\d+) × (\d+), add (\d+) × \2 = (\d+) and (\d+) × \2 = ___\. What number goes in the blank\?$/, ([a, b, c, d, e]) => { expect([c + e, c * b, c % 10]).toEqual([a, d, 0]); return is(e * b); }],
    [/^The area model splits (\d+) × (\d+) into two parts\. What is \1 × \2\?$/, ([a, b]) => {
      if (p?.kind !== "amodel") throw new Error("no area model");
      expect([sum(p.top), p.top.length, p.top[0] % 10, p.side]).toEqual([a, 2, 0, b]);
      p.show.forEach((x, i) => { if (x !== null) expect(x).toBe(p.top[i] * b); });
      return is(a * b);
    }],
    [/^Which is equal to (\d+) × (\d+)\?$/, ([a, b]) => exactlyOne((o) => val(o) === a * b)],
    [/^A school orders (\d+) boxes of pencils\. Each box holds (\d+) pencils\. How many pencils does the school order\?$/, ([n, m]) => is(n * m)],
    [/^A farmer plants (\d+) rows of rice with (\d+) plants in each row\. How many plants are there\?$/, ([n, m]) => is(n * m)],
    [/^(\w+) saves (\d+) coins each week for (\d+) weeks\. How many coins does \1 save\?$/, ([, m, n]) => is(n * m)],
    // ---- 17-5 remainders ----
    [/^What is (\d+) ÷ (\d+)\?$/, ([n, d]) => { const { q: a, r } = dr(n, d); expect(r, Q).toBeGreaterThan(0); return exactlyOne((o) => o === `${a} R ${r}`); }],
    [/^What is the remainder when (\d+) is divided by (\d+)\?$/, ([n, d]) => is(n % d)],
    [/^(\d+) ÷ (\d+) = (\d+) R (\d+)\. Which multiplication checks it\?$/, ([n, d, a, r]) => { expect(dr(n, d)).toEqual({ q: a, r }); return exactlyOne((o) => o === `${d} × ${a} + ${r} = ${n}` || o === `${a} × ${d} + ${r} = ${n}`); }],
    [/^___ ÷ (\d+) = (\d+) R (\d+)\. What number goes in the blank\?$/, ([d, a, r]) => { expect(r).toBeLessThan(d); return is(a * d + r); }],
    [/^Which division has a remainder of (\d+)\?$/, ([r]) => exactlyOne((o) => { const m = /^(\d+) ÷ (\d+)$/.exec(o)!; return N(m[1]) % N(m[2]) === r; })],
    [/^(\d+) children go on a trip\. Each van holds (\d+) children\. How many vans are needed to take all the children\?$/, ([n, d]) => is(Math.ceil(n / d))],
    [/^A baker has (\d+) buns\. Each box holds (\d+) buns\. How many boxes does the baker need to pack all the buns\?$/, ([n, d]) => is(Math.ceil(n / d))],
    [/^(\d+) people wait for the boat\. The boat takes (\d+) people on each trip\. How many trips does the boat make to take everyone\?$/, ([n, d]) => is(Math.ceil(n / d))],
    [/^(\w+) has (\d+) stickers and puts (\d+) stickers on each page\. How many pages are full\?$/, ([, n, d]) => is(Math.floor(n / d))],
    [/^(\w+) has (\d+) beads\. Each bracelet needs (\d+) beads\. How many bracelets can \1 make\?$/, ([, n, d]) => is(Math.floor(n / d))],
    [/^(\d+) lanterns are hung in rows of (\d+)\. How many full rows are there\?$/, ([n, d]) => is(Math.floor(n / d))],
    [/^(\w+) shares (\d+) marbles equally among (\d+) friends, as many as possible each\. How many marbles are left over\?$/, ([, n, d]) => is(n % d)],
    [/^(\d+) cards are dealt equally to (\d+) players, as many as possible each\. How many cards are left over\?$/, ([n, d]) => is(n % d)],
    [/^(\d+) children go on a trip\. Each van holds (\d+) children\. The vans are filled one by one\. How many more children could ride in the last van\?$/, ([n, d]) => { expect(n % d, Q).toBeGreaterThan(0); return is(d - (n % d)); }],
    [/^(\d+) children go rowing\. Each boat holds (\d+) children\. Each boat costs (\d+) dollars\. How many dollars do the boats cost\?$/, ([n, d, c]) => is(Math.ceil(n / d) * c)],
    // ---- 17-6, 17-7 fractions ----
    [/^The bar shows (\d+)\/(\d+) and (\d+)\/\2 more\. What is \1\/\2 \+ \3\/\2\?$/, ([a, n, b]) => {
      if (p?.kind !== "fbar") throw new Error("no bar");
      expect(p.bars.map((x) => [x.n, x.k, x.k2])).toEqual([[n, a, b]]);
      return isF(a + b, n);
    }],
    [/^What is ((?:1\/\d+ \+ )+1\/\d+)\?$/, (_, [s]) => { const ps = s.split(" + ").map(fr17); expect(new Set(ps.map((x) => x![1])).size).toBe(1); return isF(ps.length, ps[0]![1]); }],
    [/^(\d+)\/(\d+) \+ ___ = (\d+)\/\2\. What fraction goes in the blank\?$/, ([a, n, c]) => isF(c - a, n)],
    [/^Which sum makes one whole\?$/, () => exactlyOne((o) => near17(fsum17(o), 1))],
    [/^\w+ paints (\d+)\/(\d+) of a fence in the morning and (\d+)\/\2 of it in the afternoon\. How much of the fence has \w+ painted\?$/, ([a, n, b]) => isF(a + b, n)],
    [/^A class reads (\d+)\/(\d+) of a book on Monday and (\d+)\/\2 of it on Tuesday\. How much of the book has the class read\?$/, ([a, n, b]) => isF(a + b, n)],
    [/^\w+ fills (\d+)\/(\d+) of a jar with red beads and (\d+)\/\2 of it with blue beads\. How much of the jar is full\?$/, ([a, n, b]) => isF(a + b, n)],
    [/^A pizza is cut into (\d+) equal slices\. (\w+) eats (\d+)\/\1 of it and (\w+) eats (\d+)\/\1 of it\. How much of the pizza is left\?$/, ([n, , a, , b], [, x, , y]) => { expect(x).not.toBe(y); return isF(n - a - b, n); }],
    [/^Which sum of unit fractions is equal to (\d+)\/(\d+)\?$/, ([k, n]) => exactlyOne((o) => o.split(" + ").every((t) => t === `1/${n}`) && o.split(" + ").length === k)],
    [/^How many 1\/(\d+) are in (\d+)\/\1\?$/, ([, k]) => is(k)],
    [/^The shaded part is made of unit fractions\. Which sum shows it\?$/, () => {
      if (p?.kind !== "fbar") throw new Error("no bar");
      expect(p.bars.length).toBe(1); const { n, k, lab } = p.bars[0]; expect(lab).toBe(true);
      return exactlyOne((o) => o.split(" + ").every((t) => t === `1/${n}`) && o.split(" + ").length === k);
    }],
    [/^Which unit fraction is added again and again to make (\d+)\/(\d+)\?$/, ([, n]) => exactlyOne((o) => o === `1/${n}`)],
    [/^((?:1\/\d+ \+ )+1\/\d+) is more than one whole\. What fraction is it\?$/, (_, [s]) => { const ps = s.split(" + ").map(fr17), n = ps[0]![1]; expect(ps.every((x) => x![1] === n)).toBe(true); expect(ps.length).toBeGreaterThan(n); return isF(ps.length, n); }],
    [/^A pizza has (\d+) equal slices\. (.+) each eat 1 slice\. What fraction of the pizza do they eat together\?$/, ([n], [, who]) => { const ns = who.split(/, | and /); expect(new Set(ns).size).toBe(ns.length); return isF(ns.length, n); }],
    [/^(\d+)\/(\d+) = (\d+)\/\2 \+ ___\. What fraction goes in the blank\?$/, ([k, n, a]) => isF(k - a, n)],
    [/^Which is another way to write (\d+)\/(\d+)\?$/, ([k, n]) => exactlyOne((o) => o.split(" + ").length >= 2 && near17(fsum17(o), k / n) && o.split(" + ").every((t) => t.endsWith(`/${n}`)))],
    [/^Which way of writing (\d+)\/(\d+) is NOT correct\?$/, ([k, n]) => exactlyOne((o) => !near17(fsum17(o), k / n))],
    [/^(\d+)\/(\d+) = ___\/\2 \+ (\d+)\/\2 \+ (\d+)\/\2\. What number goes in the blank\?$/, ([k, , b, c]) => is(k - b - c)],
    [/^1 (\d+)\/(\d+) = \2\/\2 \+ ___\. What fraction goes in the blank\?$/, ([a, n]) => isF(a, n)],
    [/^Which fraction is equal to 1 (\d+)\/(\d+)\?$/, ([a, n]) => { expect(a).toBeLessThan(n); return isF(n + a, n); }],
    [/^(\w+) has (\d+)\/(\d+) of a cake\. \1 gives (\d+)\/\3 to (\w+) and some to (\w+), and keeps (\d+)\/\3\. How much of the cake does \6 get\?$/, ([, k, n, b, , , c], [x, , , , y, z]) => { expect(new Set([x, y, z]).size).toBe(3); return isF(k - b - c, n); }],
    // ---- 17-8 points, lines, rays and angles ----
    [/^What is this figure called\?$/, () => { const g = figs().figs; expect(g.length).toBe(1); expect(g[0].p.length).toBe(g[0].t === "angle" ? 3 : 2); return exactlyOne((o) => o === NAME17[g[0].t]); }],
    [/^Which figure (.+)\?$/, (_, [d]) => { expect(DEF17[d], d).toBeDefined(); return exactlyOne((o) => o === DEF17[d]); }],
    [/^Which name fits this figure\?$/, () => { const [g] = figs().figs, [A, B] = g.names; expect(["line", "ray", "segment"]).toContain(g.t); return exactlyOne((o) => o === `${g.t} ${A}${B}` || (g.t !== "ray" && o === `${g.t} ${B}${A}`)); }],
    [/^Which name fits this angle\?$/, () => { const [g] = figs().figs, [A, V, B] = g.names; expect(g.t).toBe("angle"); return exactlyOne((o) => o === `angle ${A}${V}${B}` || o === `angle ${B}${V}${A}`); }],
    [/^A drawing has (\d+) rays(?:, (\d+) line segments and (\d+) lines?| and (\d+) line segments)\. How many endpoints are there in all\?$/, ([r, s1, , s2]) => is(r + 2 * (Number.isNaN(s1) ? s2 : s1))],
    [/^Angle ([A-Z])([A-Z])([A-Z]) is made of two rays\. Which two\?$/, (_, [A, V, B]) => exactlyOne((o) => o === `ray ${V}${A} and ray ${V}${B}` || o === `ray ${V}${B} and ray ${V}${A}`)],
    [/^What kind of angle is this\?$/, () => {
      const pic = figs(), [g] = pic.figs, [a, v, b] = g.p, d = Math.round(between17(dir17(v, a), dir17(v, b)) === 90 ? 90 : Math.acos(((a[0] - v[0]) * (b[0] - v[0]) + (a[1] - v[1]) * (b[1] - v[1])) / (Math.hypot(a[0] - v[0], a[1] - v[1]) * Math.hypot(b[0] - v[0], b[1] - v[1]))) * 180 / Math.PI);
      const k = KIND17(d); expect(!!pic.rt, Q).toBe(k === "right"); if (k !== "right") expect(Math.abs(d - 90), Q).toBeGreaterThanOrEqual(20);
      return exactlyOne((o) => o === k);
    }],
    [/^An angle measures (\d+)°\. What kind of angle is it\?$/, ([d]) => exactlyOne((o) => o === KIND17(d))],
    [/^Which angle is (acute|obtuse)\?$/, (_, [k]) => exactlyOne((o) => KIND17(N(o.replace("°", ""))) === k)],
    [/^At (\d+) o'clock, what kind of angle do the hands of a clock make\?$/, ([h]) => exactlyOne((o) => o === KIND17(30 * Math.min(h, 12 - h)))],
    [/^A ray splits an angle into two angles of (\d+)° and (\d+)°\. What kind of angle is the whole angle\?$/, ([a, b]) => exactlyOne((o) => o === KIND17(a + b))],
    [/^At which time do the hands of a clock make an? (acute|obtuse|right) angle\?$/, (_, [k]) => exactlyOne((o) => { const h = N(/^(\d+) o'clock$/.exec(o)![1]); return KIND17(30 * Math.min(h, 12 - h)) === k; })],
    // ---- 17-9 angles as parts of a turn ----
    [/^A circle is cut into (\d+) equal parts\. How many degrees is the angle of 1 part\?$/, ([n]) => { expect(p).toEqual({ kind: "turn", n, k: 1 }); return is(360 / n); }],
    [/^The circle is cut into (\d+) equal parts\. The angle turns through (\d+) of them\. How many degrees is the angle\?$/, ([n, k]) => { expect(p).toEqual({ kind: "turn", n, k }); return is((360 / n) * k); }],
    [/^An angle turns through (\d+)\/(\d+) of a full circle\. How many degrees is it\?$/, ([k, n]) => is((360 / n) * k)],
    [/^An angle of (\d+)° turns through what fraction of a full circle\?$/, ([a]) => { expect(360 % a).toBe(0); return isF(1, 360 / a); }],
    [/^A fan blade turns through (\d+)\/(\d+) of a full turn\. How many degrees does it turn\?$/, ([k, n]) => is((360 / n) * k)],
    [/^A skater spins (\d+)\/(\d+) of a full turn\. How many degrees does the skater spin\?$/, ([k, n]) => is((360 / n) * k)],
    [/^The hand of a dial moves (\d+)\/(\d+) of the way around\. How many degrees does it turn\?$/, ([k, n]) => is((360 / n) * k)],
    // ---- 17-10 parallel, perpendicular and intersecting lines ----
    [/^Which word describes line ([A-Z]{2}) and line ([A-Z]{2}) best\?$/, (_, [x, y]) => {
      const pic = figs(), g = pic.figs; expect(g.map((l) => [l.t, l.names.join("")])).toEqual([["line", x], ["line", y]]);
      const a = between17(dir17(g[0].p[0], g[0].p[1]), dir17(g[1].p[0], g[1].p[1])), r = a < 1 ? "parallel" : Math.abs(a - 90) < 1 ? "perpendicular" : "intersecting";
      if (r === "intersecting") expect(a).toBeGreaterThanOrEqual(30);
      expect(!!pic.rt, Q).toBe(r === "perpendicular");
      return exactlyOne((o) => o === r);
    }],
    [/^What are lines called that (.+)\?$/, (_, [d]) => { expect(LDEF17[d], d).toBeDefined(); return exactlyOne((o) => o === LDEF17[d]); }],
    [/^How many pairs of (parallel|perpendicular) sides does an? ([\w ]+) have\?$/, (_, [k, s]) => { const v = SHAPE17[s][k === "parallel" ? 0 : 1]; expect(v, Q).toBeGreaterThanOrEqual(0); return is(v); }],
    [/^Which capital letter has (perpendicular lines|a pair of parallel lines)\?$/, (_, [k]) => exactlyOne((o) => LETTER17[k.startsWith("perp") ? "perp" : "par"].has(o))],
    [/^Which two lines are parallel\?$/, () => {
      const g = figs().figs; expect(g.length).toBe(3);
      const d = g.map((l) => dir17(l.p[0], l.p[1])), n = g.map((l) => l.names.join(""));
      const par = [[0, 1], [0, 2], [1, 2]].filter(([i, j]) => between17(d[i], d[j]) < 1);
      expect(par.length, Q).toBe(1); const [i, j] = par[0];
      return exactlyOne((o) => o === `${n[i]} and ${n[j]}` || o === `${n[j]} and ${n[i]}`);
    }],
    [/^Which word best describes (.+)\?$/, (_, [t]) => { expect(THING17[t], t).toBeDefined(); return exactlyOne((o) => o === THING17[t]); }],
  ];
  for (const [re, f] of R) {
    const m = re.exec(Q);
    if (m) return f(m.slice(1).map((x) => (x === undefined ? NaN : N(x))), m.slice(1));
  }
  return null;
}
function checkG3(q: Question, id: string): boolean {
  if (id.startsWith("g3-1.")) { const t1 = checkT1(q); expect(t1, `a Topic 1 question this test does not know: ${q.question}`).not.toBeNull(); return t1!; }
  if (id.startsWith("g3-2.")) { const t2 = checkT2(q); expect(t2, `a Topic 2 question this test does not know: ${q.question}`).not.toBeNull(); return t2!; }
  if (id.startsWith("g3-3.")) { const t3 = checkT3(q); expect(t3, `a Topic 3 question this test does not know: ${q.question}`).not.toBeNull(); return t3!; }
  if (id.startsWith("g3-4.")) { const t4 = checkT4(q); expect(t4, `a Topic 4 question this test does not know: ${q.question}`).not.toBeNull(); return t4!; }
  if (id.startsWith("g3-5.")) { const t5 = checkT5(q); expect(t5, `a Topic 5 question this test does not know: ${q.question}`).not.toBeNull(); return t5!; }
  if (id.startsWith("g3-6.")) { const t6 = checkT6(q); expect(t6, `a Topic 6 question this test does not know: ${q.question}`).not.toBeNull(); return t6!; }
  if (id.startsWith("g3-7.")) { const t7 = checkT7(q); expect(t7, `a Topic 7 question this test does not know: ${q.question}`).not.toBeNull(); return t7!; }
  if (id.startsWith("g3-8.")) { const t8 = checkT8(q); expect(t8, `a Topic 8 question this test does not know: ${q.question}`).not.toBeNull(); return t8!; }
  if (id.startsWith("g3-9.")) { const t9 = checkT9(q); expect(t9, `a Topic 9 question this test does not know: ${q.question}`).not.toBeNull(); return t9!; }
  if (id.startsWith("g3-10.")) { const t10 = checkT10(q); expect(t10, `a Topic 10 question this test does not know: ${q.question}`).not.toBeNull(); return t10!; }
  if (id.startsWith("g3-11.")) { const t11 = checkT11(q); expect(t11, `a Topic 11 question this test does not know: ${q.question}`).not.toBeNull(); return t11!; }
  if (id.startsWith("g3-12.")) { const t12 = checkT12(q); expect(t12, `a Topic 12 question this test does not know: ${q.question}`).not.toBeNull(); return t12!; }
  if (id.startsWith("g3-13.")) { const t13 = checkT13(q); expect(t13, `a Topic 13 question this test does not know: ${q.question}`).not.toBeNull(); return t13!; }
  if (id.startsWith("g3-14.")) { const t14 = checkT14(q); expect(t14, `a Topic 14 question this test does not know: ${q.question}`).not.toBeNull(); return t14!; }
  if (id.startsWith("g3-15.")) { const t15 = checkT15(q); expect(t15, `a Topic 15 question this test does not know: ${q.question}`).not.toBeNull(); return t15!; }
  if (id.startsWith("g3-16.")) { const t16 = checkT16(q); expect(t16, `a Topic 16 question this test does not know: ${q.question}`).not.toBeNull(); return t16!; }
  if (id.startsWith("g3-17.")) { const t17 = checkT17(q); expect(t17, `a Topic 17 question this test does not know: ${q.question}`).not.toBeNull(); return t17!; }
  return false;
}

/** The heavy check runs on the newest Grade 3 Topic only; G3_TOPIC=<n> another, MATH_ALL=1 every chapter. */
const NEWEST = String(Math.max(...G3.map((c) => Number(c.id.slice(3).split(".")[0]))));
const TOPIC = process.env.MATH_ALL ? "" : (process.env.G3_TOPIC ?? NEWEST);
// a chapter with Metric and US units (owner, 11 Dec 2026) is checked in both systems: its US version as "<id>/us"
const CHECKED = G3.filter((c) => c.id.startsWith(`g3-${TOPIC}${TOPIC ? "." : ""}`))
  .flatMap((c) => (c.us ? [c, { ...c, id: `${c.id}/us`, intro: c.us.intro, quiz: c.us.quiz }] : [c]));
/** The units of each system: a question (with its options, corrections and picture) uses one system only. */
const METRIC_U = /\b(\d+ (cm|m|km|mL|L|g|kg)|(square |sq )?(centimeters?|meters?|kilometers?|milliliters?|liters?|grams?|kilograms?))\b/;
const US_U = /\b(\d+ (in\.|ft|yd|mi|oz|lb|qt|gal|cups?|yards?|miles?|ounces?|pounds?|quarts?|gallons?)|(square |sq )?(inch|inches|foot|feet|yards|miles|ounces|pounds|quarts|gallons))\b/; // "a yard" is a garden
/** Topic 17 writes 12,000: read as 12000. */
const noCommas = (q: Question): Question => { const f = (s: string) => s.replace(/(?<=\d),(?=\d{3}(?!\d))/g, ""); return { ...q, question: f(q.question), answer: f(q.answer), right: f(q.right), wrong: q.wrong.map((w) => ({ option: f(w.option), text: f(w.text) })) }; };
const RUNS = Number(process.env.G3_RUNS ?? 2000);

describe("Grade 3 chapters", () => {
  it("every chapter has its file, set 1 is its generator with seed 1, and introductions are short", () => {
    const g3 = COURSE.filter((e) => e.grade.id === "g3");
    expect(g3.map((e) => e.id)).toEqual(G3.map((c) => c.id));
    for (const c of G3) {
      const e = g3.find((x) => x.id === c.id)!, ch = loadChapter(e)!;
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
    const below = kindsOfGrade(G2, seeded), g1 = kindsOfGrade(G1, seeded), repeats = new Set<string>(), rules = new Set<string>();
    for (const [k, v] of g1) { if (!below.has(k)) below.set(k, new Set()); for (const x of v) below.get(k)!.add(x); }
    for (const c of CHECKED) {
      const all: Question[][] = [];
      const rnd = seeded(2026);
      // the introduction never answers a question: no sum or difference written in it is in a question or an answer,
      // and no worked result in bold is an answer
      const exprs = [...c.intro.map((p) => p.text).join(" ").matchAll(/(\d+) ([+−]) (\d+)/g)].map((x) => x[0]);
      const bolds = [...c.intro.map((p) => p.text).join(" ").matchAll(/\*\*(.+?)\*\*/g)].map((x) => x[1]);
      for (let k = 0; k < RUNS; k++) {
        const qs = c.quiz(rnd);
        expect(qs.map((q) => `${q.level}:${q.points}`), c.id).toEqual(LEVELS);
        expect(new Set(qs.map((q) => JSON.stringify([q.question, q.answer]))).size, c.id).toBe(6);
        // pedagogical rules: mixed practice (two kinds at least), nothing Grade 2 or Grade 1 asks with the same numbers
        if (new Set(qs.map(questionKind)).size < 2) rules.add(`${c.id}: one kind of question only`);
        if (all.length < 300) all.push(qs);
        for (const q of qs) if (repeatsBelow(q, below, 10)) repeats.add(`${c.id}: ${kindOf(q.question)}`);
        for (const q of qs) {
          expect([q.say, q.speak], q.question).toEqual([undefined, undefined]);
          expect(new Set([q.answer, ...q.wrong.map((w) => w.option)]).size, q.question).toBe(4);
          expect(q.right.startsWith(q.answer), q.right).toBe(true);
          for (const w of q.wrong) { expect(w.text.length, q.question).toBeGreaterThan(15); expect(w.text[0], w.text).toBe(w.text[0].toUpperCase()); }
          for (const o of [q.answer, ...q.wrong.map((w) => w.option)]) expect(/(^|[^\d])-\d/.test(o), `${q.question}: ${o}`).toBe(false);
          // a US question is read with Metric unit words (its own numbers), so one pattern checks both systems
          expect(checkG3(c.id.endsWith("/us") && !c.id.startsWith("g3-14.") ? metricQ(q) : c.id.startsWith("g3-17.") ? noCommas(q) : q, c.id), `a Grade 3 question this test does not know: ${q.question}`).toBe(true);
          if (c.id.endsWith("/us") || G3.find((x) => x.id === c.id)?.us) {
            const all = JSON.stringify(q), other = c.id.endsWith("/us") ? METRIC_U : US_U;
            expect(other.exec(all)?.[0], `${c.id}: the other system's unit in ${q.question}`).toBeUndefined();
          }
          for (const e of exprs) expect(q.question.includes(e) || q.answer.startsWith(e), `${c.id}: the introduction's ${e} in ${q.question}`).toBe(false);
          for (const b of bolds) expect(q.answer, `${c.id}: the introduction's result ${b} is an answer`).not.toBe(b);
        }
      }
      if (!climbs(all)) rules.add(`${c.id}: the hard questions do not climb above the easy ones`);
    }
    const kinds = [...repeats];
    if (process.env.RULES_LOG && (rules.size || kinds.length)) appendFileSync(process.env.RULES_LOG, [...rules, ...kinds].join("\n") + "\n");
    expect([...rules, ...kinds].slice(0, 80), "pedagogical rules broken").toEqual([]);
  }, 1_200_000);
});
