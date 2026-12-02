// Math mode M9: every Grade 1 chapter of src/math/g1.ts. Set 1 in its file is the generator with seed 1; thousands of
// quizzes per chapter are checked: 2 easy, 2 medium, 2 hard; 4 different answers, exactly one right, worked out here
// again from the question's numbers and its pictures (the Grade 1 question kinds here, the rest with the Kindergarten
// checks of test/math-check.ts); no voice at all (owner, 1 Dec 2026: from Grade 1 on, children read).
import { writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { COURSE, loadChapter, questionsFor, type Question } from "../src/math/course";
import { seeded } from "../src/math/gk";
import { G1 } from "../src/math/g1";
import { check, climbs, countIn, kindOf, kindsOfGrade, LEVELS, questionKind, repeatsBelow } from "./math-check";
import { GK, WORD } from "../src/math/gk";
import type { CountPic } from "../src/render/art-count";

const N = (x: string) => Number(x);
const nums = (t: string) => (t.match(/\d+/g) ?? []).map(N);
/** The two groups a picture shows (an addition picture, a train of two colours). */
const partsOf = (p: CountPic): number[] => {
  if (p.kind === "sum") return [p.a.length, p.b.length];
  if (p.kind === "cubes") { const l = p.towers.flat(); return [...new Set(l)].map((c) => l.filter((x) => x === c).length); }
  if (p.kind === "frame" && p.cells.length === 20) return [p.cells.slice(0, 10).filter(Boolean).length, p.cells.slice(10).filter(Boolean).length];
  if (p.kind === "frame") { const l = p.cells.filter(Boolean) as string[]; return [...new Set(l)].map((c) => l.filter((x) => x === c).length); }
  if (p.kind === "hops" && !p.back) return [p.start, p.n];
  throw new Error(`no parts in ${p.kind}`);
};
const nk = (p: CountPic): [number, number] => { if (p.kind === "away" || p.kind === "trainAway") return [p.n, p.k]; throw new Error(`no taking away in ${p.kind}`); };

/** Grade 1 question kinds: true when checked here (else the Kindergarten checks run). */
function checkG1(q: Question): boolean {
  const opts = [q.answer, ...q.wrong.map((w) => w.option)];
  const exactlyOne = (ok: (o: string) => boolean) => { expect(opts.filter(ok), q.question).toEqual([q.answer]); return true; };
  let m: RegExpExecArray | null;
  const N2 = (x: string) => Number(x), nm = (t: string) => (t.match(/\d+/g) ?? []).map(N2);
  const evalSide = (e: string) => { const [x, op, y] = e.trim().split(" "); return op === undefined ? N2(x) : op === "+" ? N2(x) + N2(y) : N2(x) - N2(y); };
  const holds = (o: string) => { const [l, r] = o.split(" = "); return r !== undefined && evalSide(l) === evalSide(r); };
  const takeOf = (p: CountPic): [number, number] => { if (p.kind === "away" || p.kind === "trainAway") return [p.n, p.k]; if (p.kind === "hops" && p.back) return [p.start, p.n]; throw new Error(`no taking away in ${p.kind}`); };
  // ---- Grade 1 forms (pedagogical rules): equations with the total first, start and change unknown, models ----
  if (/^Which (number sentence matches the (picture|cubes|ten frame)|number sentence does the model show|doubles fact does the model show)\?$/.test(q.question)) {
    const p = q.pic!, sub = opts.every((o) => o.includes("−"));
    if (sub) { const [n, k] = takeOf(p); return exactlyOne((o) => { const [z, x, y] = nm(o); return holds(o) && x === n && y === k && z === n - k; }); }
    const ps = partsOf(p); if (/doubles/.test(q.question)) expect(ps[0]).toBe(ps[1] ?? ps[0]);
    return exactlyOne((o) => { const [z, x, y] = nm(o); return holds(o) && o.includes("+") && x === ps[0] && y === (ps[1] ?? ps[0]) && z === x + y; });
  }
  if ((m = /^(\d+) = ___ − (\d+)$/.exec(q.question))) return exactlyOne((o) => N2(o) - N2(m![2]) === N2(m![1]));
  if ((m = /^(\w+) had some \w+\. (\w+) gave \1 (\d+) more\. Now \1 has (\d+)\. How many \w+ did \1 have at first\?$/.exec(q.question))) return exactlyOne((o) => N2(o) + N2(m![3]) === N2(m![4]));
  if ((m = /^Some birds sat on a branch\. (\d+) more birds? flew to the branch\. Now there are (\d+) birds\. How many birds were there at first\?$/.exec(q.question))) return exactlyOne((o) => N2(o) + N2(m![1]) === N2(m![2]));
  if ((m = /^(\w+) had some \w+\. \1 gave (\d+) to \w+\. Now \1 has (\d+)\. How many \w+ did \1 have at first\?$/.exec(q.question))) return exactlyOne((o) => N2(o) - N2(m![2]) === N2(m![3]));
  if ((m = /^(\w+) has (\d+) \w+\. \1 gets some more\. Now \1 has (\d+)\. Which number sentence matches the story\?$/.exec(q.question))) return exactlyOne((o) => o === `${m![2]} + ___ = ${m![3]}`);
  if ((m = /^(\w+)'s train has (\d+) cubes?\. \1 adds some cubes\. Now the train has (\d+) cubes\. How many cubes did \1 add\?$/.exec(q.question))) { if (q.pic) expect(partsOf(q.pic)).toEqual([N2(m[2]), N2(m[3]) - N2(m[2])]); return exactlyOne((o) => N2(o) + N2(m![2]) === N2(m![3])); }
  if ((m = /^(\w+)'s train has (\d+) cubes\. \1 takes some off\. Now the train has (\d+) cubes?\. How many cubes did \1 take off\?$/.exec(q.question))) { if (q.pic) expect(takeOf(q.pic)).toEqual([N2(m[2]), N2(m[2]) - N2(m[3])]); return exactlyOne((o) => N2(m![2]) - N2(o) === N2(m![3])); }
  if ((m = /^(\w+)'s train has (\d+) cubes?\. \1 snaps on (\d+) more cubes?\. How many cubes long is the train now\?$/.exec(q.question))) { if (q.pic) expect(partsOf(q.pic)).toEqual([N2(m[2]), N2(m[3])]); return exactlyOne((o) => N2(o) === N2(m![2]) + N2(m![3])); }
  if ((m = /^(\w+)'s train has (\d+) cubes\. \1 snaps off (\d+)\. How many cubes long is the train now\?$/.exec(q.question))) { if (q.pic) expect(takeOf(q.pic)).toEqual([N2(m[2]), N2(m[3])]); return exactlyOne((o) => N2(o) === N2(m![2]) - N2(m![3])); }
  if ((m = /^How many jumps (forward|back) from (\d+) to (\d+) on the number line\?$/.exec(q.question))) { expect((q.pic as { start: number }).start).toBe(N2(m[2])); return exactlyOne((o) => N2(m![2]) + (m![1] === "forward" ? 1 : -1) * N2(o) === N2(m![3])); }
  if ((m = /^(\d+) \+ (\d+) = (\d+)\. Which addition fact is related\?$/.exec(q.question))) { const fam = [m[1], m[2]].sort().join();
    return exactlyOne((o) => { const [x, y, z] = nm(o); return holds(o) && o.includes("+") && [String(x), String(y)].sort().join() === fam && z === N2(m![3]) && o !== `${m![1]} + ${m![2]} = ${m![3]}`; }); }
  if ((m = /^___ \+ (\d+) = \1 \+ (\d+)$/.exec(q.question))) return exactlyOne((o) => N2(o) + N2(m![1]) === N2(m![1]) + N2(m![2]));
  if ((m = /^What number makes both true\? (\d+) − (\d+) = ___ and \2 \+ ___ = \1$/.exec(q.question))) return exactlyOne((o) => N2(o) === N2(m![1]) - N2(m![2]));
  if ((m = /^Which number sentence tells how many more (\w+) there are than (\w+)\?$/.exec(q.question))) { const a = countIn(q.pic!, m[1]), b = countIn(q.pic!, m[2]); expect(a).toBeGreaterThan(b);
    return exactlyOne((o) => { const [x, y, z] = nm(o); return holds(o) && o.includes("−") && x === a && y === b && z === a - b; }); }
  if ((m = /^How many more (\w+) are needed to have as many \1 as (\w+)\?$/.exec(q.question))) { const b = countIn(q.pic!, m[1]), a = countIn(q.pic!, m[2]); return exactlyOne((o) => b + N2(o) === a); }
  if ((m = /^Which ten frame needs (\d+) more to be full\?$/.exec(q.question))) return exactlyOne((o) => { const p = q.optionPics![o] as CountPic; return p.kind === "frame" && p.cells.filter(Boolean).length + N2(m![1]) === 10; });
  if ((m = /^Which ten frame shows 5 \+ (\d+)\?$/.exec(q.question))) return exactlyOne((o) => { const p = q.optionPics![o] as CountPic; return countIn(p, "coins") === 5 && countIn(p, "mooncakes") === N2(m![1]); });
  const wn = (w: string) => WORD.indexOf(w.toLowerCase());
  if ((m = /^Which number sentence says this\? (\w+) is the same as (\w+) plus (\w+)\.$/.exec(q.question))) { const [s, a, b] = [wn(m[1]), wn(m[2]), wn(m[3])]; expect(a + b).toBe(s); return exactlyOne((o) => o === `${s} = ${a} + ${b}`); }
  if ((m = /^Which number sentence says this\? (\w+) plus what number makes (\w+)\?$/.exec(q.question))) return exactlyOne((o) => o === `${wn(m![1])} + ___ = ${wn(m![2])}`);
  if ((m = /^Which model shows (\d+) ([+−]) (\d+) = (\d+)\?$/.exec(q.question))) {
    const [a, b] = [N2(m[1]), N2(m[3])];
    return exactlyOne((o) => { const p = q.optionPics![o] as CountPic; if (m![2] === "+") { const ps = partsOf(p); return ps[0] === a && ps[1] === b; } const [n, k] = takeOf(p); return n === a && k === b; });
  }
  if ((m = /^(\d+) \+ ___ \+ (\d+) = (\d+)$/.exec(q.question))) return exactlyOne((o) => N2(m![1]) + N2(o) + N2(m![2]) === N2(m![3]));
  if ((m = /^(\d+) \+ (\d+) \+ (\d+) = (\d+) \+ ___$/.exec(q.question))) { expect(N2(m[4])).toBe(N2(m[1]) + N2(m[3])); return exactlyOne((o) => N2(m![4]) + N2(o) === N2(m![1]) + N2(m![2]) + N2(m![3])); }
  if ((m = /^Which is the same as (\d+) \+ (\d+) \+ (\d+)\?$/.exec(q.question))) return exactlyOne((o) => evalSide(o) === N2(m![1]) + N2(m![2]) + N2(m![3]));
  if ((m = /^\w+ picks (\d+) \w+, \w+ picks (\d+) and \w+ picks (\d+)\. How many \w+ do they pick in all\?$/.exec(q.question)) || (m = /^A string has (\d+) red lanterns?, (\d+) yellow lanterns? and (\d+) green lanterns?\. How many lanterns are on the string\?$/.exec(q.question)))
    return exactlyOne((o) => N2(o) === N2(m![1]) + N2(m![2]) + N2(m![3]));
  if ((m = /^\w+ has (\d+) \w+: (\d+) are big, (\d+) are small and the rest are tiny\. How many tiny \w+ does \w+ have\?$/.exec(q.question))) return exactlyOne((o) => N2(o) === N2(m![1]) - N2(m![2]) - N2(m![3]));
  if ((m = /^Which number sentence uses the right signs for (\d+), (\d+) and (\d+)\?$/.exec(q.question))) return exactlyOne((o) => holds(o) && nm(o).sort((x, y) => x - y).join() === [m![1], m![2], m![3]].map(N2).sort((x, y) => x - y).join());
  if ((m = /^(\w+) has (\d+) \w+: (\d+) (?:is|are) big and the others are small\. How many small \w+ does \1 have\?$/.exec(q.question))) return exactlyOne((o) => N2(o) === N2(m![2]) - N2(m![3]));
  // add to / put together stories: the answer is the two numbers added
  const ADD = [/^(\w+) hangs (\d+) red lanterns? and (\d+) yellow lanterns?\. How many lanterns does \1 hang in all\?$/, /^(\w+) has (\d+) \w+\. \w+ gives \1 (\d+) more\. How many \w+ does \1 have now\?$/, /^There (?:is|are) (\d+) \w+ in a box\. \w+ puts in (\d+) more\. How many \w+ are in the box now\?$/,
    /^There (?:is|are) (\d+) birds? on a branch\. (\d+) more (?:bird flies|birds fly) to the branch\. How many birds are on the branch now\?$/,
    /^(\w+) has (\d+) big \w+ and (\d+) small \w+\. How many \w+ does \1 have in all\?$/, /^(\d+) \w+ (?:is|are) on the table and (\d+) (?:is|are) on the shelf\. How many \w+ are there in all\?$/];
  if (ADD.some((r) => r.test(q.question))) {
    const [a, b] = nums(q.question);
    if (q.pic) expect(partsOf(q.pic)).toEqual([a, b]);
    return exactlyOne((o) => N(o) === a + b);
  }
  if ((m = /^\w+ has (\d+) red cubes?\. \w+ has (\d+) blue cubes?\. They join them into one train\. How many cubes are in the train\?$/.exec(q.question))) {
    if (q.pic) { const l = (q.pic as { towers: string[][] }).towers.flat(); expect([l.filter((c) => c === "red").length, l.filter((c) => c === "blue").length]).toEqual([N(m[1]), N(m[2])]); }
    return exactlyOne((o) => N(o) === N(m![1]) + N(m![2]));
  }
  // take from stories: the first number take away the second
  const SUB = [/^(\w+) has (\d+) \w+\. \1 gives \w+ (\d+) of them\. How many \w+ does \1 keep\?$/, /^(\w+) has (\d+) \w+\. \1 loses (\d+)\. How many \w+ does \1 have left\?$/, /^(\w+) makes (\d+) mooncakes\. \w+ eats (\d+)\. How many mooncakes are left\?$/,
    /^There are (\d+) birds on a branch\. (\d+) (?:flies|fly) away\. How many birds are on the branch now\?$/];
  if (SUB.some((r) => r.test(q.question))) {
    const [n, k] = nums(q.question);
    if (q.pic) expect(nk(q.pic)).toEqual([n, k]);
    return exactlyOne((o) => N(o) === n - k);
  }
  // change unknown: from the start to the end; one part unknown: the whole and one part
  const CHANGE = [/^\w+ has (\d+) \w+\. \w+ gets some more\. Now \w+ has (\d+)\. How many \w+ did \w+ get\?$/, /^There (?:is|are) (\d+) \w+ in a box\. \w+ puts in some more\. Now there are (\d+)\. How many \w+ did \w+ put in\?$/,
    /^There (?:is|are) (\d+) birds? on a branch\. Some more fly to the branch\. Now there are (\d+) birds\. How many birds flew to the branch\?$/];
  if (CHANGE.some((r) => r.test(q.question))) { const [a, s] = nums(q.question); expect([q.shuffle, s > a]).toEqual([true, true]); return exactlyOne((o) => a + N(o) === s); }
  if ((m = /^(\w+) and (\w+) have (\d+) \w+ in all\. \1 has (\d+)\. How many \w+ does \2 have\?$/.exec(q.question))) return exactlyOne((o) => N(o) + N(m![4]) === N(m![3]));
  // both parts unknown: the one pair that makes the whole
  if (/Which could be/.test(q.question)) {
    const s = nums(q.question)[0];
    for (const o of opts) expect(nums(o).length).toBe(2);
    return exactlyOne((o) => nums(o)[0] + nums(o)[1] === s && nums(o).every((x) => x >= 1));
  }
  // compare stories
  if ((m = /^(\w+) has (\d+) \w+\. (\w+) has (\d+) \w+\. How many (more|fewer) \w+ does \1 have than \3\?$/.exec(q.question))) {
    const [x, y] = [N(m[2]), N(m[4])];
    expect(m[5] === "more" ? x > y : x < y, q.question).toBe(true);
    return exactlyOne((o) => N(o) === Math.abs(x - y));
  }
  if ((m = /^There (?:is|are) (\d+) red lanterns? and (\d+) yellow lanterns?\. How many (more|fewer) red lanterns are there than yellow lanterns\?$/.exec(q.question))) {
    const [x, y] = [N(m[1]), N(m[2])];
    expect(m[3] === "more" ? x > y : x < y, q.question).toBe(true);
    return exactlyOne((o) => N(o) === Math.abs(x - y));
  }
  if ((m = /^(\w+) has (\d+) \w+\. (\w+) has (\d+) (more|fewer) \w+ than \1\. How many \w+ does \3 have\?$/.exec(q.question))) {
    const r = N(m[2]) + (m[5] === "more" ? 1 : -1) * N(m[4]);
    expect(r).toBeGreaterThan(0);
    return exactlyOne((o) => N(o) === r);
  }
  // compare numbers to 100 (13 and 31 belong to the introduction's example)
  if ((m = /^(\w+) has (\d+) (\w+)\. (\w+) has (\d+) \3\. Which sentence is true\?$/.exec(q.question))) {
    const v: Record<string, number> = { [m[1]]: N(m[2]), [m[4]]: N(m[5])};
    expect([13, 31].some((x) => Object.values(v).includes(x))).toBe(false);
    return exactlyOne((o) => { let r: RegExpExecArray | null;
      if ((r = /^(\w+) has (more|fewer) \w+ than (\w+)\.$/.exec(o))) return r[2] === "more" ? v[r[1]] > v[r[3]] : v[r[1]] < v[r[3]];
      if ((r = /^(\w+) and (\w+) have the same number of \w+\.$/.exec(o))) return v[r[1]] === v[r[2]];
      throw new Error(o); });
  }
  if ((m = /^Four friends count \w+\. (\w+) has (\d+), (\w+) has (\d+), (\w+) has (\d+) and (\w+) has (\d+)\. Who has the (most|fewest) \w+\?$/.exec(q.question))) {
    const v = new Map([[m[1], N(m[2])], [m[3], N(m[4])], [m[5], N(m[6])], [m[7], N(m[8])]]), vals = [...v.values()];
    expect([new Set(vals).size, vals.some((x) => x === 13 || x === 31)]).toEqual([4, false]);
    const want = m[9] === "most" ? Math.max(...vals) : Math.min(...vals);
    return exactlyOne((o) => v.get(o) === want);
  }
  if (q.question === "What does the cube train show? Choose the subtraction sentence.") {
    const [n, k] = nk(q.pic!);
    return exactlyOne((o) => { const [x, y, z] = nums(o); return o.includes("−") && x === n && y === k && x - y === z; });
  }
  // ---- Topic 2: number lines, counting on and back, doubles, ways to make a number ----
  const hop = (p: CountPic | undefined) => { if (!p || p.kind !== "hops") throw new Error("no number line"); return p; };
  if (q.question === "Which addition sentence does the number line show?") { const h = hop(q.pic); expect(h.back).toBeUndefined();
    return exactlyOne((o) => { const [x, y, z] = nums(o); return o.includes("+") && x === h.start && y === h.n && x + y === z; }); }
  if (q.question === "Which subtraction sentence does the number line show?") { const h = hop(q.pic); expect(h.back).toBe(true);
    return exactlyOne((o) => { const [x, y, z] = nums(o); return o.includes("−") && x === h.start && y === h.n && x - y === z; }); }
  if ((m = /^Start at (\d+) on the number line\. Jump (forward|back) (\d+)\. Where do you land\?$/.exec(q.question))) {
    expect([hop(q.pic).start, hop(q.pic).n]).toEqual([N(m[1]), 0]);
    return exactlyOne((o) => N(o) === N(m![1]) + (m![2] === "forward" ? 1 : -1) * N(m![3]));
  }
  if ((m = /^(\d+) ([+−]) (\d+) = ___$/.exec(q.question)) && q.pic?.kind === "hops") {
    const h = hop(q.pic); expect([h.start, h.n, !!h.back]).toEqual([N(m[1]), N(m[3]), m[2] === "−"]);
    return exactlyOne((o) => N(o) === N(m![1]) + (m![2] === "+" ? 1 : -1) * N(m![3]));
  }
  if ((m = /^Count on to add (\d+) \+ (\d+)\. Start at \1\. Which numbers do you say\?$/.exec(q.question))) {
    const a = N(m[1]), b = N(m[2]); return exactlyOne((o) => o === Array.from({ length: b }, (_, i) => a + i + 1).join(", "));
  }
  if ((m = /^Count on from (\d+) to add \1 \+ (\d+)\. What is \1 \+ \2\?$/.exec(q.question)) || (m = /^To add (\d+) \+ (\d+), start at \2 and count on \1\. What is \1 \+ \2\?$/.exec(q.question)))
    return exactlyOne((o) => N(o) === N(m![1]) + N(m![2]));
  if ((m = /^Start at (\d+)\. Count back (\d+)\. Where do you stop\?$/.exec(q.question))) return exactlyOne((o) => N(o) === N(m![1]) - N(m![2]));
  if (q.question === "Which picture shows a double?") return exactlyOne((o) => { const p = q.optionPics![o] as CountPic; const [x, y] = partsOf(p); return x === y; });
  if (q.question === "Which is a doubles fact?") return exactlyOne((o) => { const [x, y, z] = nums(o); return x === y && x + y === z; });
  if (q.question === "Which is a doubles-plus-one fact?") return exactlyOne((o) => { const [x, y, z] = nums(o); return Math.abs(x - y) === 1 && x + y === z; });
  if ((m = /^Which double makes (\d+)\?$/.exec(q.question))) return exactlyOne((o) => { const [x, y] = nums(o); return x === y && x + y === N(m![1]); });
  if ((m = /^(\d+) \+ \1 = (\d+), so (\d+) \+ (\d+) = ___$/.exec(q.question))) {
    expect([2 * N(m[1]), Math.abs(N(m[3]) - N(m[4]))]).toEqual([N(m[2]), 1]);
    return exactlyOne((o) => N(o) === N(m![3]) + N(m![4]));
  }
  if ((m = /^(\d+) \+ (\d+) = ___\. Think of the double (\d+) \+ \3\.$/.exec(q.question))) return exactlyOne((o) => N(o) === N(m![1]) + N(m![2]));
  const TAKEN = [/^(\w+) has (\d+) \w+\. \1 gives some to \w+\. Now \1 has (\d+)\. How many \w+ did \1 give away\?$/, /^There are (\d+) birds on a branch\. Some fly away\. Now there (?:is|are) (\d+) birds?\. How many birds flew away\?$/,
    /^(\w+) has (\d+) \w+\. \1 loses some\. Now \1 has (\d+)\. How many \w+ did \1 lose\?$/];
  if (TAKEN.some((r) => r.test(q.question))) { const [n, r] = nums(q.question); expect([q.shuffle, r < n]).toEqual([true, true]); return exactlyOne((o) => r + N(o) === n); }
  if ((m = /^Which is not a way to make (\d+)\?$/.exec(q.question))) return exactlyOne((o) => { const [x, y] = nums(o); return x + y !== N(m![1]); });
  if ((m = /^Which subtraction does not make (\d+)\?$/.exec(q.question))) return exactlyOne((o) => { const [x, y] = nums(o); return x - y !== N(m![1]); });
  // ---- Topic 3: make 10 to add, which sentence is true ----
  if ((m = /^(?:Move (\d+) \w+ to fill the top ten frame\. )?(\d+) \+ (\d+) = 10 \+ ___$/.exec(q.question))) {
    const [a, b] = [N(m[2]), N(m[3])];
    expect([a + b > 10, a < 10]).toEqual([true, true]);
    if (m[1]) expect([N(m[1]), ...partsOf(q.pic!)]).toEqual([10 - a, a, b]);
    return exactlyOne((o) => 10 + N(o) === a + b);
  }
  if ((m = /^To add (\d+) \+ (\d+), first make 10\. \1 \+ ___ = 10$/.exec(q.question))) { if (q.pic) expect(partsOf(q.pic)).toEqual([N(m[1]), N(m[2])]); return exactlyOne((o) => N(o) + N(m![1]) === 10); }
  if ((m = /^Which shows how to make 10 to add (\d+) \+ (\d+)\?$/.exec(q.question))) return exactlyOne((o) => { const [t, x] = nums(o); return t === 10 && 10 + x === N(m![1]) + N(m![2]); });
  if (q.question === "Which number sentence is true?") return exactlyOne((o) => { const [x, y, z] = nums(o); return o.includes("+") ? x + y === z : x - y === z; });
  // ---- Topic 4: subtraction to 20 ----
  const sorted = (l: number[]) => [...l].sort((x, y) => x - y).join();
  const isTrue = (o: string) => { const [x, y, z] = nums(o); return o.includes("+") ? x + y === z : x - y === z; };
  if ((m = /^(\d+) − (\d+) = ___$/.exec(q.question)) && q.pic?.kind === "frame") { expect(partsOf(q.pic).reduce((x, y) => x + y)).toBe(N(m[1])); return exactlyOne((o) => N(o) === N(m![1]) - N(m![2])); }
  if ((m = /^To find (\d+) − (\d+), first take away ___ to get to 10\.$/.exec(q.question))) { if (q.pic) expect(partsOf(q.pic)).toEqual([10, N(m[1]) - 10]); return exactlyOne((o) => N(m![1]) - N(o) === 10); }
  if ((m = /^(\d+) − (\d+) = 10, so \1 − (\d+) = 10 − ___$/.exec(q.question))) { expect(N(m[1]) - N(m[2])).toBe(10); return exactlyOne((o) => 10 - N(o) === N(m![1]) - N(m![3])); }
  if ((m = /^(\d+) − (\d+) = ___\. Take away (\d+) to get to 10, then take away the rest\.$/.exec(q.question))) { expect(N(m[1]) - N(m[3])).toBe(10); return exactlyOne((o) => N(o) === N(m![1]) - N(m![2])); }
  if ((m = /^To find (\d+) − (\d+), count on from \2 to \1\. What is \1 − \2\?$/.exec(q.question))) return exactlyOne((o) => N(o) === N(m![1]) - N(m![2]));
  if ((m = /^From (\d+) to 10 is (\d+), and from 10 to (\d+) is (\d+)\. So \3 − \1 = ___$/.exec(q.question))) {
    expect([10 - N(m[1]), N(m[3]) - 10]).toEqual([N(m[2]), N(m[4])]);
    return exactlyOne((o) => N(o) === N(m![3]) - N(m![1]));
  }
  if ((m = /^Which fact is (in|not in) the fact family of (\d+), (\d+) and (\d+)\?$/.exec(q.question))) {
    const fam = sorted([N(m[2]), N(m[3]), N(m[4])]); expect(N(m[2]) + N(m[3])).toBe(N(m[4]));
    for (const o of opts) expect(isTrue(o), o).toBe(true);
    return exactlyOne((o) => (sorted(nums(o)) === fam) === (m![1] === "in"));
  }
  if ((m = /^Which addition fact helps you find (\d+) − (\d+)\?$/.exec(q.question))) return exactlyOne((o) => { const [x, y, z] = nums(o); return isTrue(o) && o.includes("+") && z === N(m![1]) && (x === N(m![2]) || y === N(m![2])); });
  if ((m = /^(\d+) \+ (\d+) = (\d+)\. Which subtraction fact is related\?$/.exec(q.question))) {
    expect(N(m[1]) + N(m[2])).toBe(N(m[3]));
    return exactlyOne((o) => o.includes("−") && isTrue(o) && sorted(nums(o)) === sorted([N(m![1]), N(m![2]), N(m![3])]));
  }
  if (q.question.endsWith(" Which number sentence matches the story?")) {
    const story = q.question.replace(" Which number sentence matches the story?", ""), [a, b] = nums(story);
    const take = /loses|eats|fly away|blows? away|gives \d+ to|gives \w+ \d+ of them|takes|the rest|the others/.test(story), add = /more|in all|hangs|big \w+ and|on the shelf|has \d+ \w+\. \w+ has \d+|^There (?:is|are) \d+ \w+ lanterns? and \d+ \w+ lanterns?\.$/.test(story) && !take;
    expect(take !== add, story).toBe(true);
    return exactlyOne((o) => { const [x, y] = nums(o); return isTrue(o) && x === a && y === b && o.includes(take ? "−" : "+"); });
  }
  // ---- Topic 5: equations ----
  const side = (e: string) => { const [x, op, y] = e.trim().split(" "); return op === undefined ? N(x) : op === "+" ? N(x) + N(y) : N(x) - N(y); };
  const holdsEq = (o: string) => { const [l, r] = o.split(" = "); return side(l) === side(r); };
  if ((m = /^___ \+ (\d+) = (\d+)$/.exec(q.question))) return exactlyOne((o) => N(o) + N(m![1]) === N(m![2]));
  if ((m = /^(\d+) = (\d+) \+ ___$/.exec(q.question))) return exactlyOne((o) => N(m![2]) + N(o) === N(m![1]));
  if ((m = /^(\d+) = (\d+) − ___$/.exec(q.question))) return exactlyOne((o) => N(m![2]) - N(o) === N(m![1]));
  if (q.question === "Which number sentence is false?") return exactlyOne((o) => !holdsEq(o));
  if (q.question === "Which number sentence is true? Look at both sides of =.") { for (const o of opts) expect(o.split(" = ").every((e) => /[+−]/.test(e)), o).toBe(true); return exactlyOne(holdsEq); }
  if ((m = /^Which signs make this true\? (\d+) ___ (\d+) ___ (\d+)$/.exec(q.question))) {
    const [x, y, z] = [m[1], m[2], m[3]];
    return exactlyOne((o) => { const [p, , r] = o.split(" "); return p === "=" ? holdsEq(`${x} = ${y} ${r} ${z}`) : r === "=" ? holdsEq(`${x} ${p} ${y} = ${z}`) : false; });
  }
  return false;
}

describe("Grade 1 chapters", () => {
  it("every chapter has its file, set 1 is its generator with seed 1, and introductions are short", () => {
    const g1 = COURSE.filter((e) => e.grade.id === "g1");
    expect(g1.map((e) => e.id)).toEqual(G1.map((c) => c.id));
    for (const c of G1) {
      const e = g1.find((x) => x.id === c.id)!, ch = loadChapter(e)!;
      expect(ch.sets[0].questions, c.id).toEqual(c.quiz(seeded(1)));
      expect(ch.intro).toEqual(c.intro);
      expect(questionsFor(ch, seeded(9))).toEqual(c.quiz(seeded(9)));
      expect(c.intro.map((p) => p.heading + p.text).join("").length, c.id).toBeLessThan(880);
    }
  });

  it("thousands of quizzes per chapter: 4 different answers, one right (worked out again), no voice", () => {
    const kinder = kindsOfGrade(GK, seeded), repeats = new Set<string>(), rules = new Set<string>();
    for (const c of G1) {
      const all: Question[][] = [];
      const rnd = seeded(2026);
      // the introduction never answers a question: no sum or difference written in it is in a question or an answer
      const exprs = [...c.intro.map((p) => p.text).join(" ").matchAll(/(\d+) ([+−]) (\d+)/g)].map((x) => x[0]);
      for (let k = 0; k < 2000; k++) {
        const qs = c.quiz(rnd);
        expect(qs.map((q) => `${q.level}:${q.points}`), c.id).toEqual(LEVELS);
        expect(new Set(qs.map((q) => JSON.stringify([q.question, q.answer]))).size, c.id).toBe(6);
        // pedagogical rules: mixed practice (two kinds at least), nothing Kindergarten can produce
        if (new Set(qs.map(questionKind)).size < 2) rules.add(`${c.id}: one kind of question only`);
        if (all.length < 300) all.push(qs);
        for (const q of qs) if (repeatsBelow(q, kinder, 10)) repeats.add(`${c.id}: ${kindOf(q.question)}`);
        for (const q of qs) {
          expect([q.say, q.speak], q.question).toEqual([undefined, undefined]);
          expect(new Set([q.answer, ...q.wrong.map((w) => w.option)]).size, q.question).toBe(4);
          expect(q.right.startsWith(q.answer), q.right).toBe(true);
          for (const w of q.wrong) expect(w.text.length, q.question).toBeGreaterThan(15);
          if (!checkG1(q)) check(q);
          for (const e of exprs) expect(q.question.includes(e) || q.answer.startsWith(e), `${c.id}: the introduction's ${e} in ${q.question}`).toBe(false);
        }
      }
      if (!climbs(all)) rules.add(`${c.id}: the hard questions do not climb above the easy ones`);
    }
    const kinds = [...repeats];
    if (process.env.RULES_LOG) writeFileSync(process.env.RULES_LOG, [...rules, ...kinds].join("\n"));
    expect([...rules, ...kinds].slice(0, 80), "pedagogical rules broken").toEqual([]);
  }, 1_200_000);
});
