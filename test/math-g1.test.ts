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
import { GK, NOUN, WORD, numberWord } from "../src/math/gk";
import type { CountPic } from "../src/render/art-count";

const N = (x: string) => Number(x);
const nums = (t: string) => (t.match(/\d+/g) ?? []).map(N);
/** The two groups a picture shows (an addition picture, a train of two colors). */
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
  // ---- sister chapters of 25 Dec 2026 (1.6.3, 3.9.2, 4.6.1): from the picture and the numbers ----
  {
    const p = q.pic as CountPic | undefined, Q = q.question, is = (t: number) => exactlyOne((o) => N2(o) === t);
    const cnt = (w: string) => { if (p?.kind !== "pair") throw new Error(`no two rows: ${Q}`); const all = [...p.top, ...p.bottom], n = all.filter((t) => NOUN[t as keyof typeof NOUN].includes(w as never)).length; expect(n, `${Q}: ${w}`).toBeGreaterThan(0); return n; };
    if ((m = /^How many fewer (\w+) are there than (\w+)\?$/.exec(Q)) && p?.kind === "pair") { const d = cnt(m[2]) - cnt(m[1]); expect(d).toBeGreaterThan(0); return is(d); }
    if ((m = /^How many (\w+) must go away to leave as many \1 as (\w+)\?$/.exec(Q))) { const d = cnt(m[1]) - cnt(m[2]); expect(d).toBeGreaterThan(0); return is(d); }
    if (Q === "Which one is true?" && p?.kind === "pair") return exactlyOne((o) => { const x = /^(\d+) (more|fewer) (\w+) than (\w+)$/.exec(o)!; return (cnt(x[3]) - cnt(x[4])) * (x[2] === "more" ? 1 : -1) === N2(x[1]); });
    if ((m = /^(\w+) says (.+? = \d+)\. (\w+) says (.+? = \d+)\. Who is right\?$/.exec(Q))) { expect(m[1]).not.toBe(m[3]); const a = holds(m[2]), b = holds(m[4]), [x, y] = [m[1], m[3]]; return exactlyOne((o) => o === (a ? (b ? "Both" : `Only ${x}`) : b ? `Only ${y}` : "Neither")); }
    if ((m = /^(\w+) says (\d+ [+−] \d+) = (\d+)\. What should \1 change\?$/.exec(Q))) { const v = evalSide(m[2]), x = N2(m[3]); expect(v).not.toBe(x); return exactlyOne((o) => o === `Write ${v} for ${x}`); }
    if ((m = /^(\w+) says (\d+ \+ \d+) is more than (\d+ \+ \d+)\. Is \1 right\?$/.exec(Q))) { const a = evalSide(m[2]), b = evalSide(m[3]); expect(a).not.toBe(b); return exactlyOne((o) => o === (a > b ? `Yes: ${a} is more than ${b}` : `No: ${a} is less than ${b}`)); }
    if ((m = /^(\d+) plus a number makes (\d+)\. Which subtraction finds the number\?$/.exec(Q))) { const [k, n] = [N2(m[1]), N2(m[2])]; return exactlyOne((o) => o === `${n} − ${k}`); }
    if ((m = /^\w+ has (\d+) (\w+) in two bags\. (\d+) are in the first bag\. How many are in the second bag\?$/.exec(Q))) return is(N2(m[1]) - N2(m[3]));
  }
  // ---- Topic 16: step up to Grade 2, every answer worked out again from the numbers, the pictures and the words ----
  {
    const p16 = q.pic as CountPic | undefined, N0 = (x: string) => Number(x), is = (t: number) => exactlyOne((o) => N0(o) === t), even = (x: number) => x % 2 === 0;
    const isP = (w: string) => (x: number) => even(x) === (w === "even"), td = (x: number) => Math.floor(x / 10), od = (x: number) => x % 10;
    const cnt = () => { if (p16?.kind === "pair") { expect(p16.match).toBe(true); expect([0, 1]).toContain(p16.top.length - p16.bottom.length); return p16.top.length + p16.bottom.length; } if (p16?.kind === "group") return p16.rows.flat().length; throw new Error(`no shapes: ${q.question}`); };
    const shapesOf = () => (p16?.kind === "pair" ? [...p16.top, ...p16.bottom] : p16?.kind === "group" ? p16.rows.flat() : []);
    /** "Odd: 7 pairs and 1 left over" → 15 (each label checked: its word fits its number). */
    const pairsV = (o: string) => { const k = /^(Even|Odd): (\d+) pairs?(, none left over| and 1 left over)$/.exec(o); if (!k) throw new Error(`pairs? ${o}`); const v = 2 * N0(k[2]) + (k[3].startsWith(" and") ? 1 : 0); expect(even(v)).toBe(k[1] === "Even"); return v; };
    /** "Odd: 7 + 7 + 1" → 15 */
    const dblV = (o: string) => { const k = /^(Even|Odd): (\d+) \+ (\d+)( \+ 1)?$/.exec(o); if (!k) throw new Error(`double? ${o}`); expect(k[2]).toBe(k[3]); const v = 2 * N0(k[2]) + (k[4] ? 1 : 0); expect(even(v)).toBe(k[1] === "Even"); return v; };
    const numPar = (o: string) => { const k = /^(\d+), (even|odd)$/.exec(o); if (!k) throw new Error(`number, even or odd? ${o}`); return [N0(k[1]), k[2]] as const; };
    const rightPar = (x: number) => exactlyOne((o) => { const [v, w] = numPar(o); return v === x && isP(w)(x); });
    const ln = () => { if (p16?.kind !== "line") throw new Error(`no line: ${q.question}`); for (const v of p16.labels) expect(v >= p16.from && v <= p16.to).toBe(true); return p16; };
    const rep = (k: number, times: number) => `${Array(times).fill(k).join(" + ")} = ${k * times}`;
    const arr = () => { if (p16?.kind !== "group" || p16.scatter !== undefined) throw new Error(`no array: ${q.question}`); const c = p16.rows[0].length; for (const r of p16.rows) expect(r.length).toBe(c); return [p16.rows.length, c, p16.rows[0][0]] as const; };
    const chartAt = (a: number) => { expect(p16?.kind === "chart" && p16.to === 100 && p16.mark.join()).toBe(String(a)); };
    const sub = (e: string) => { const [x, y] = e.split(" − ").map(N0); return x - y; };
    let k: RegExpExecArray | null;
    // even and odd
    if ((k = /^Pair up the (\w+)\. Is the number of \1 even or odd\?$/.exec(q.question))) { for (const t of shapesOf()) expect(NOUN[t as keyof typeof NOUN][1]).toBe(k[1]); const n = cnt(); return exactlyOne((o) => pairsV(o) === n); }
    if ((k = /^How many pairs can you make with these (\w+)\?$/.exec(q.question))) { for (const t of shapesOf()) expect(NOUN[t as keyof typeof NOUN][1]).toBe(k[1]); return is(Math.floor(cnt() / 2)); }
    if ((k = /^(\w+) has these (\w+)\. \1 gets 1 more\. Is the number of \2 even or odd now\?$/.exec(q.question))) { const n = cnt() + 1; return exactlyOne((o) => pairsV(o) === n); }
    if ((k = /^Is (\d+) even or odd\?$/.exec(q.question))) return exactlyOne((o) => dblV(o) === N0(k![1]));
    if ((k = /^Which number is (even|odd)\?$/.exec(q.question))) return exactlyOne((o) => isP(k![1])(N0(o)));
    if ((k = /^Which list has only (even|odd) numbers\?$/.exec(q.question))) return exactlyOne((o) => o.split(", ").every((x) => isP(k![1])(N0(x))));
    if ((k = /^How many (even|odd) numbers are there from (\d+) to (\d+)\?$/.exec(q.question))) { let c = 0; for (let x = N0(k[2]); x <= N0(k[3]); x++) if (isP(k[1])(x)) c++; return is(c); }
    if ((k = /^Look at the ones digit\. Is (\d+) even or odd\?$/.exec(q.question))) { const n = N0(k[1]); return exactlyOne((o) => { const z = /^(Even|Odd): it ends in (\d)$/.exec(o)!; return N0(z[2]) === od(n) && (z[1] === "Even") === even(n); }); }
    if ((k = /^What is the greatest (even|odd) number less than (\d+)\?$/.exec(q.question))) { let x = N0(k[2]) - 1; while (!isP(k[1])(x)) x--; return is(x); }
    if ((k = /^Which sum is (even|odd)\?$/.exec(q.question))) return exactlyOne((o) => isP(k![1])(o.split(" + ").map(N0).reduce((a, b) => a + b)));
    if (q.question === "Which number goes in the box, and is it even or odd?") { const l = ln(); expect(l.labels).not.toContain(l.box); expect(l.box > l.from && l.box < l.to).toBe(true); return rightPar(l.box); }
    if ((k = /^How many (even|odd) numbers are on this number line\?$/.exec(q.question))) { const l = ln(); expect(l.labels.length).toBe(l.to - l.from + 1); return is(l.labels.filter(isP(k[1])).length); }
    if (q.question === "Start at the dot. Jump on by 2 three times. Where do you land, and is it even or odd?") { const l = ln(); expect(l.labels).toContain(l.dot); return rightPar(l.dot! + 6); }
    if ((k = /^Which (even|odd) number comes just (after|before) (\d+)\?$/.exec(q.question))) { const d = k[2] === "after" ? 1 : -1; let x = N0(k[3]) + d; while (!isP(k[1])(x)) x += d; return is(x); }
    if ((k = /^Which (even|odd) number is between (\d+) and (\d+)\?$/.exec(q.question))) { const l: number[] = []; for (let x = N0(k[2]) + 1; x < N0(k[3]); x++) if (isP(k[1])(x)) l.push(x); expect(l.length).toBe(1); return is(l[0]); }
    if ((k = /^What are the next two (even|odd) numbers after (\d+)\?$/.exec(q.question))) { let x = N0(k[2]) + 1; while (!isP(k[1])(x)) x++; return exactlyOne((o) => o === `${x}, ${x + 2}`); }
    if ((k = /^Count back by twos: (\d+), (\d+), (\d+), ___$/.exec(q.question))) { expect([N0(k[1]) - N0(k[2]), N0(k[2]) - N0(k[3])]).toEqual([2, 2]); return is(N0(k[3]) - 2); }
    // arrays
    if ((k = /^Which addition sentence adds the (rows|columns) of this array\?$/.exec(q.question))) { const [r, c] = arr(); return exactlyOne((o) => o === (k![1] === "rows" ? rep(c, r) : rep(r, c))); }
    if ((k = /^How many (\w+) are in this array\?$/.exec(q.question))) { const [r, c, t] = arr(); expect(NOUN[t as keyof typeof NOUN][1]).toBe(k[1]); return is(r * c); }
    if ((k = /^An array has (\d+) rows with (\d+) (\w+) in each row\. Which addition sentence tells how many \3 there are\?$/.exec(q.question))) return exactlyOne((o) => o === rep(N0(k![2]), N0(k![1])));
    if ((k = /^\w+ puts (\d+) (\w+) in (\d+) equal rows\. How many \2 are in each row\?$/.exec(q.question))) { expect(N0(k[1]) % N0(k[3])).toBe(0); return is(N0(k[1]) / N0(k[3])); }
    // adding with a new ten, breaking apart to add
    if ((k = /^Add (\d+) \+ (\d+) on the hundred chart\. First go down (\d+) rows? from \1\. Which number are you on\?$/.exec(q.question))) { const [a, b] = [N0(k[1]), N0(k[2])]; chartAt(a); expect([N0(k[3]), od(a) + od(b) >= 10]).toEqual([td(b), true]); return is(a + 10 * td(b)); }
    if ((k = /^To add (\d+) on the hundred chart, go down (\d+) rows? and 1 box to the left\. What is (\d+) \+ \1\?$/.exec(q.question))) { chartAt(N0(k[3])); expect(10 * N0(k[2]) - 1).toBe(N0(k[1])); return is(N0(k[3]) + N0(k[1])); }
    if ((k = /^Add (\d+) \+ (\d+) on the hundred chart\. Where do you land\?$/.exec(q.question))) { const [a, b] = [N0(k[1]), N0(k[2])]; chartAt(a); expect(od(a) + od(b) >= 10).toBe(true); return is(a + b); }
    if (q.question === "Which addition makes a new ten from the ones?") return exactlyOne((o) => o.split(" + ").map(N0).reduce((a, b) => od(a) + od(b)) >= 10);
    if ((k = /^\w+ (?:reads (\d+) pages on Monday and (\d+) pages on Tuesday\. How many pages does \w+ read|has (\d+) red beads and (\d+) blue beads\. How many beads does \w+ have|walks (\d+) steps, then (\d+) more steps\. How many steps does \w+ walk) in all\?$/.exec(q.question)))
      return is(nums(q.question).reduce((a, b) => a + b));
    if ((k = /^(\d+) \+ (\d+) = \1 \+ (\d+) \+ ___$/.exec(q.question))) return is(N0(k[2]) - N0(k[3]));
    if ((k = /^Which shows (\d+) broken apart into tens and ones to add (\d+) \+ \1\?$/.exec(q.question))) { const b = N0(k[1]); return exactlyOne((o) => o === `${k![2]} + ${10 * td(b)} + ${od(b)}`); }
    if ((k = /^(\d+) \+ (\d+): first add (\d+) to \1\. Which number do you get\?$/.exec(q.question))) { expect(N0(k[3])).toBe(10 * td(N0(k[2]))); return is(N0(k[1]) + N0(k[3])); }
    if ((k = /^Which number goes in both blanks\? (\d+) \+ (\d+) = ___ and ___ \+ (\d+) = (\d+)$/.exec(q.question))) { const m2 = N0(k[1]) + N0(k[2]); expect(m2 + N0(k[3])).toBe(N0(k[4])); return is(m2); }
    if ((k = /^Break apart (\d+) into tens and ones\. What is (\d+) \+ \1\?$/.exec(q.question))) return is(N0(k[2]) + N0(k[1]));
    // subtracting
    if ((k = /^Subtract (\d+) − (\d+) on the hundred chart\. First go up (\d+) rows? from \1\. Which number are you on\?$/.exec(q.question))) { const [a, b] = [N0(k[1]), N0(k[2])]; chartAt(a); expect([N0(k[3]), od(a) < od(b)]).toEqual([td(b), true]); return is(a - 10 * td(b)); }
    if ((k = /^To subtract (\d+) on the hundred chart, go up (\d+) rows? and 1 box to the right\. What is (\d+) − \1\?$/.exec(q.question))) { chartAt(N0(k[3])); expect(10 * N0(k[2]) - 1).toBe(N0(k[1])); return is(N0(k[3]) - N0(k[1])); }
    if ((k = /^Use the hundred chart: (\d+) − (\d+) = ___$/.exec(q.question))) { if (p16?.kind === "chart" && p16.mark.length) chartAt(N0(k[1])); return is(N0(k[1]) - N0(k[2])); }
    if (q.question === "Which subtraction needs a ten broken apart?") return exactlyOne((o) => { const [x, y] = o.split(" − ").map(N0); return od(x) < od(y); });
    if ((k = /^\w+ has (\d+) stickers\. \w+ gives (\d+) to \w+\. How many stickers does \w+ have left\?$|^A book has (\d+) pages\. \w+ has read (\d+) pages\. How many pages are left to read\?$|^There are (\d+) seats on a train\. (\d+) of them are taken\. How many seats are free\?$|^\w+ has (\d+) shells\. \w+ has (\d+) shells\. How many more shells does \w+ have than \w+\?$/.exec(q.question)))
      { const [a, b] = nums(q.question); return is(a - b); }
    if ((k = /^To find (\d+) − (\d+), take away the tens first: (\d+) − (\d+) = ___$/.exec(q.question))) { expect([N0(k[3]), N0(k[4])]).toEqual([10 * td(N0(k[1])), 10 * td(N0(k[2]))]); return is(N0(k[3]) - N0(k[4])); }
    if ((k = /^Which subtraction has a difference of (\d+)\?$/.exec(q.question))) return exactlyOne((o) => sub(o) === N0(k![1]));
    if ((k = /^(\d+) − ___ = (\d+)$/.exec(q.question))) return is(N0(k[1]) - N0(k[2]));
    if ((k = /^___ − (\d+) = (\d+)$/.exec(q.question))) return is(N0(k[2]) + N0(k[1]));
    if ((k = /^(\d+) − (\d+) = ___$/.exec(q.question))) return is(N0(k[1]) - N0(k[2]));
    if ((k = /^(\d+) − (\d+) = \1 − (\d+) − ___$/.exec(q.question))) return is(N0(k[2]) - N0(k[3]));
    if ((k = /^Subtract (\d+) − (\d+) by getting to a ten\. What do you take away from \1 first\?$/.exec(q.question))) { expect(N0(k[2])).toBeGreaterThan(od(N0(k[1]))); return is(od(N0(k[1]))); }
    if ((k = /^Which shows (\d+) − (\d+) broken apart to get to a ten\?$/.exec(q.question))) { const [a, b] = [N0(k[1]), N0(k[2])]; return exactlyOne((o) => o === `${a} − ${od(a)} − ${b - od(a)}`); }
    if ((k = /^Which number goes in both blanks\? (\d+) − (\d+) = ___ and ___ − (\d+) = (\d+)$/.exec(q.question))) { const m2 = N0(k[1]) - N0(k[2]); expect(m2 - N0(k[3])).toBe(N0(k[4])); return is(m2); }
    if ((k = /^Break apart (\d+) to get to a ten\. What is (\d+) − \1\?$/.exec(q.question))) return is(N0(k[2]) - N0(k[1]));
    if ((k = /^(\d+) − (\d+) = (\d+) − ___$/.exec(q.question))) return is(N0(k[3]) - (N0(k[1]) - N0(k[2])));
    if (q.question === "Which subtraction sentence is true?") return exactlyOne(holds);
    if ((k = /^What is (\d+) − (\d+)\? Use the jumps back on the number line\.$/.exec(q.question))) {
      if (p16?.kind !== "jumps") throw new Error("no jumps"); expect([p16.start, p16.steps.length, p16.steps.every((s) => s === -1)]).toEqual([N0(k[1]), N0(k[2]), true]); return is(N0(k[1]) - N0(k[2]));
    }
    if ((k = /^To take (\d+) from (\d+), break a ten: \2 is (\d+) tens? and ___ ones\.$/.exec(q.question))) { const a = N0(k[2]); expect(N0(k[3])).toBe(td(a) - 1); return is(a - 10 * (td(a) - 1)); }
    // coins
    const VAL: Record<string, number> = { penny: 1, pennies: 1, nickel: 5, nickels: 5, dime: 10, dimes: 10, quarter: 25, quarters: 25, "half dollar": 50, "half dollars": 50, "dollar coin": 100, "dollar coins": 100 };
    const CV16: Record<string, number> = { p: 1, n: 5, d: 10, q: 25, h: 50, u: 100 }, cents = (o: string) => { const z = /^(\d+)¢$/.exec(o); return z ? N0(z[1]) : NaN; }, isC = (t: number) => exactlyOne((o) => cents(o) === t);
    const coin = (o: string) => { const v = VAL[o.replace(/^an? /, "")]; if (!v) throw new Error(`coin? ${o}`); return v; };
    const grp = (t: string) => t.split(/, | and /).reduce((a, part) => { const z = /^(\d+) (.+)$/.exec(part); if (!z || !VAL[z[2]]) throw new Error(`coins? ${t}`); return a + N0(z[1]) * VAL[z[2]]; }, 0);
    const picC = () => { if (p16?.kind !== "coins") throw new Error(`no coins: ${q.question}`); return p16.list.reduce((a: number, c: string) => a + CV16[c], 0); };
    const enough = (d: number) => (d > 0 ? `Yes, ${d}¢ left` : d < 0 ? `No, ${-d}¢ more` : "Just enough");
    if (q.question === "Which coin is this?") { if (p16?.kind !== "coins" || p16.list.length !== 1) throw new Error("one coin"); const v = CV16[p16.list[0]]; return exactlyOne((o) => coin(o) === v); }
    if ((k = /^How many cents is an? (.+) worth\?$/.exec(q.question))) return isC(VAL[k[1]]);
    if ((k = /^How many (.+?) make an? (.+)\?$/.exec(q.question)) && VAL[k[1]] && VAL[k[2]]) return is(VAL[k[2]] / VAL[k[1]]);
    if (q.question === "Which list goes from the least value to the greatest?") return exactlyOne((o) => o.split(", ").map((x) => VAL[x]).every((v, i, l) => (expect(v).toBeTruthy(), i === 0 || l[i - 1] < v)));
    if ((k = /^Which two coins together are worth (\d+)¢\?$/.exec(q.question))) return exactlyOne((o) => o.split(" and ").map(coin).reduce((a, b) => a + b) === N0(k![1]));
    if ((k = /^Which coin is worth the same as (\d+) (.+)\?$/.exec(q.question))) return exactlyOne((o) => coin(o) === N0(k![1]) * VAL[k![2]]);
    if (q.question === "Count the coins. How many cents are there in all?") return isC(picC());
    if ((k = /^(\w+) has ([^.]+)\. How much money does \1 have\?$/.exec(q.question))) return isC(grp(k[2]));
    if (/^\w+ has these coins\. How many more cents make 100¢\?$/.test(q.question)) return isC(100 - picC());
    if ((k = /^How many (\w+) are worth the same as (\d+) (\w+)\?$/.exec(q.question))) return is((N0(k[2]) * VAL[k[3]]) / VAL[k[1]]);
    if ((k = /^Which group of coins is worth the same as (.+)\?$/.exec(q.question))) { const v = grp(k[1]); return exactlyOne((o) => grp(o) === v); }
    if ((k = /^(\w+) has ([^.]+)\. (\w+) has ([^.]+)\. Who has more money\?$/.exec(q.question))) { const [va, vb] = [grp(k[2]), grp(k[4])]; return exactlyOne((o) => o === (va === vb ? "They have the same" : va > vb ? k![1] : k![3])); }
    if ((k = /^Which group is NOT worth (\d+)¢\?$/.exec(q.question))) return exactlyOne((o) => grp(o) !== N0(k![1]));
    if ((k = /^An? [\w -]+ costs (\d+)¢ and an? [\w -]+ costs (\d+)¢\. How much do both cost\?$|^\w+ has (\d+)¢\. \w+ has (\d+)¢ more than \w+\. How much money does \w+ have\?$/.exec(q.question))) { const [a, b] = nums(q.question); return isC(a + b); }
    if ((k = /^\w+ wants an? [\w -]+ for (\d+)¢\. \w+ has (\d+)¢\. How much more money does \w+ need\?$|^\w+ has (\d+)¢ and \w+ has (\d+)¢\. How much more money does \w+ have than \w+\?$/.exec(q.question))) { const [a, b] = nums(q.question); return isC(a - b); }
    if ((k = /^\w+ has ([^.]+)\. \w+ (?:buys an? [\w -]+ for|spends) (\d+)¢\. How much money is left\?$/.exec(q.question))) return isC(grp(k[1]) - N0(k[2]));
    if ((k = /^You have these coins\. Can you buy an? [\w -]+ for (\d+)¢\?$/.exec(q.question))) return exactlyOne((o) => o === enough(picC() - N0(k![1])));
    if ((k = /^(\w+) has ([^.]+)\. An? [\w -]+ costs (\d+)¢\. Does \1 have enough money\?$/.exec(q.question))) return exactlyOne((o) => o === enough(grp(k![2]) - N0(k![3])));
    if ((k = /^An? (.+?) costs (\d+)¢, an? (.+?) (\d+)¢, an? (.+?) (\d+)¢ and an? (.+?) (\d+)¢\. You have (\d) quarters\. Which two can you buy together\?$/.exec(q.question))) {
      const price: Record<string, number> = { [k[1]]: N0(k[2]), [k[3]]: N0(k[4]), [k[5]]: N0(k[6]), [k[7]]: N0(k[8])}, have = 25 * N0(k[9]);
      return exactlyOne((o) => { const z = /^the (.+) and the (.+)$/.exec(o)!; expect(price[z[1]] && price[z[2]]).toBeTruthy(); return price[z[1]] + price[z[2]] <= have; });
    }
    if ((k = /^\w+ has (\d+)¢\. \w+ buys an? [\w -]+ for (\d+)¢\. Is there enough left for an? [\w -]+ for (\d+)¢\?$/.exec(q.question))) return exactlyOne((o) => o === enough(N0(k![1]) - N0(k![2]) - N0(k![3])));
    // hundreds and three-digit numbers
    const PL: Record<string, number> = { hundred: 100, hundreds: 100, ten: 10, tens: 10, one: 1, ones: 1 };
    const parts = (t: string) => t.split(/, | and /).reduce((a, part) => { const z = /^(\d+) (\w+)$/.exec(part); if (!z || !PL[z[2]]) throw new Error(`parts? ${t}`); expect(N0(z[1])).toBeLessThan(10); return a + N0(z[1]) * PL[z[2]]; }, 0);
    const blk = (p?: CountPic) => { if (p?.kind !== "place") throw new Error(`no blocks: ${q.question}`); return 100 * p.h + 10 * p.t + p.o; };
    const ten = (n: number) => { const s = String(n); return [N0(s[0]), N0(s[1]), N0(s[2])]; };
    const WN = new Map<string, number>(Array.from({ length: 99 }, (_, i) => [numberWord(i + 1), i + 1]));
    const fromWords = (t: string) => { if (t === "one thousand") return 1000; const z = /^(\w+) hundred(?: (.+))?$/.exec(t); if (!z) throw new Error(`words? ${t}`); const h = WORD.indexOf(z[1]); expect(h).toBeGreaterThan(0); if (z[2] && !WN.has(z[2])) throw new Error(`words? ${t}`); return 100 * h + (z[2] ? WN.get(z[2])! : 0); };
    if ((k = /^Which number is missing\? (\d+), (\d+), ___, (\d+)$/.exec(q.question))) { const d = N0(k[2]) - N0(k[1]); expect(N0(k[3]) - N0(k[2])).toBe(2 * d); return is(N0(k[2]) + d); }
    if (q.question === "Count the flats. Each flat is 100. How many is that?") { expect(p16?.kind === "place" && p16.t + p16.o).toBe(0); return is(blk(p16)); }
    if ((k = /^Count (back )?by hundreds: (\d+), (\d+), (\d+), ___$/.exec(q.question))) { const d = k[1] ? -100 : 100; expect([N0(k[3]) - N0(k[2]), N0(k[4]) - N0(k[3])]).toEqual([d, d]); return is(N0(k[4]) + d); }
    if ((k = /^How many hundreds are in (\d+)\?$/.exec(q.question))) { expect(N0(k[1]) % 100).toBe(0); return is(N0(k[1]) / 100); }
    if ((k = /^10 tens make 1 hundred\. How many tens make (\d+)\?$/.exec(q.question))) { expect(N0(k[1]) % 10).toBe(0); return is(N0(k[1]) / 10); }
    if ((k = /^(.+) make which number\?$/.exec(q.question))) return is(parts(k[1].replace(/^./, (x) => x.toLowerCase())));
    if ((k = /^How many hundreds, tens and ones are in (\d+)\?$/.exec(q.question))) return exactlyOne((o) => parts(o) === N0(k![1]));
    if (q.question === "What number do the blocks show?") return is(blk(p16));
    if ((k = /^Which blocks show (\d+)\?$/.exec(q.question)) && (Object.values(q.optionPics ?? {})[0] as CountPic | undefined)?.kind === "place") return exactlyOne((o) => { const p = (q.optionPics ?? {})[o] as CountPic; const z = /^(\d+) flats?, (\d+) rods?, (\d+) cubes?$/.exec(o)!; expect(blk(p)).toBe(100 * N0(z[1]) + 10 * N0(z[2]) + N0(z[3])); return blk(p) === N0(k![1]); });
    if ((k = /^Add 1 more (rod|flat) to these blocks\. Which number do they show now\?$/.exec(q.question))) return is(blk(p16) + (k[1] === "rod" ? 10 : 100));
    if ((k = /^What is the value of the (first )?(\d) in (\d+)\?$/.exec(q.question))) { const d = ten(N0(k[3])), i = d.indexOf(N0(k[2])); if (!k[1]) expect(d.filter((x) => x === N0(k![2])).length).toBe(1); return is(d[i] * [100, 10, 1][i]); }
    if ((k = /^Which digit is in the (hundreds|tens|ones) place of (\d+)\?$/.exec(q.question))) return is(ten(N0(k[2]))[["hundreds", "tens", "ones"].indexOf(k[1])]);
    if ((k = /^In which number does the (\d) have a value of (\d+)\?$/.exec(q.question))) return exactlyOne((o) => { const d = ten(N0(o)), dg = N0(k![1]); expect(d.filter((x) => x === dg).length).toBe(1); const i = d.indexOf(dg); return dg * [100, 10, 1][i] === N0(k![2]); });
    if ((k = /^(\d+(?: \+ \d+)+) = ___$/.exec(q.question))) return is(k[1].split(" + ").map(N0).reduce((a, b) => a + b));
    if ((k = /^Which is (\d+) in expanded form\?$/.exec(q.question))) { const [h, t, o2] = ten(N0(k[1])); return exactlyOne((o) => o === [100 * h, 10 * t, o2].filter(Boolean).join(" + ")); }
    if ((k = /^(\d+) = (\d+) \+ ___ \+ (\d+)$/.exec(q.question))) return is(N0(k[1]) - N0(k[2]) - N0(k[3]));
    if ((k = /^How do you write (.+) with digits\?$/.exec(q.question))) return is(fromWords(k[1]));
    if ((k = /^Which words name (\d+)\?$/.exec(q.question))) return exactlyOne((o) => fromWords(o) === N0(k![1]));
  }
  // ---- Topic 15: equal shares, every answer worked out again from the sizes of the parts drawn (areas, angles) ----
  {
    type Sh = Extract<CountPic, { kind: "share" }>["s"];
    const p15 = q.pic as CountPic | undefined, N0 = (x: string) => Number(x), is = (t: number) => exactlyOne((o) => N0(o) === t);
    const sizes = (s: Sh) => (s.shape === "circle" ? s.parts.map(([a, b]) => b - a) : s.parts.map((p) => Math.abs(p.reduce((t, a, i) => t + a[0] * p[(i + 1) % p.length][1] - a[1] * p[(i + 1) % p.length][0], 0)) / 2));
    const total = (s: Sh) => (s.shape === "circle" ? 360 : s.w * s.h);
    const eq = (s: Sh) => { const z = sizes(s); expect(Math.abs(z.reduce((a, x) => a + x, 0) - total(s))).toBeLessThan(1e-6); return z.every((x) => Math.abs(x - z[0]) < 1e-6); };
    const fair = (s: Sh, n: number) => s.parts.length === n && eq(s);
    const one = () => { if (p15?.kind !== "share") throw new Error(`no share: ${q.question}`); return p15.s; };
    const many = () => { if (p15?.kind !== "shares") throw new Error(`no shares: ${q.question}`); return p15.items; };
    const OS = (o: string) => { const p = (q.optionPics ?? {})[o] as CountPic; if (p?.kind !== "share") throw new Error("no share answer"); return p.s; };
    const nOf = (w: string) => (w === "halves" ? 2 : 4);
    let k: RegExpExecArray | null;
    if ((k = /^How many equal parts is this (.+) cut into\?$/.exec(q.question)) && p15?.kind === "share") { const s = one(); return exactlyOne((o) => o === (eq(s) ? `${s.parts.length} equal parts` : "Not equal")); }
    if ((k = /^Which shape is cut into (?:(2|4) equal parts|(halves|fourths))\?$/.exec(q.question))) { const n = k[1] ? N0(k[1]) : nOf(k[2]); return exactlyOne((o) => fair(OS(o), n)); }
    if (q.question === "Which shape is NOT cut into equal parts?") return exactlyOne((o) => !eq(OS(o)));
    if ((k = /^This shape is cut into (\d) equal parts\. Then each part is cut into 2 equal parts\. How many equal parts are there now\?$/.exec(q.question))) { expect(fair(one(), N0(k[1]))).toBe(true); return is(2 * N0(k[1])); }
    if (q.question === "What part of the shape is shaded?") {
      const s = one(), sh = s.shade ?? [], n = s.parts.length;
      return exactlyOne((o) => o === (!eq(s) ? "Parts unequal" : sh.length === n ? "the whole" : sh.length === 1 && n === 2 ? "one half" : sh.length === 1 && n === 4 ? "one fourth" : "?"));
    }
    if ((k = /^Which shape has (one half|one fourth) shaded\?$/.exec(q.question))) { const n = k[1] === "one half" ? 2 : 4; return exactlyOne((o) => fair(OS(o), n) && OS(o).shade!.length === 1); }
    if ((k = /^(\w+) eats one (half|fourth) of an? (\w+)\. (\w+) eats one (half|fourth) of an? \w+ of the same size\. Who eats (more|less)\?$/.exec(q.question))) {
      expect(k[2]).not.toBe(k[5]); const halfOne = k[2] === "half" ? k[1] : k[4], fourthOne = k[2] === "half" ? k[4] : k[1];
      return exactlyOne((o) => o === (k![6] === "more" ? halfOne : fourthOne));
    }
    if ((k = /^Is the shaded part (one half|one fourth) of the shape\?$/.exec(q.question))) {
      const s = one(), sh = s.shade ?? [], n = s.parts.length, want = k[1] === "one half" ? 2 : 4;
      const truth = !eq(s) ? "No, unequal" : sh.length === n ? "No, the whole" : sh.length === 2 && n === 4 ? "No, 2 fourths" : sh.length === 1 && n === want ? "Yes" : sh.length === 1 && n === 2 ? "No, a half" : sh.length === 1 && n === 4 ? "No, a fourth" : "?";
      return exactlyOne((o) => o === truth);
    }
    if ((k = /^How many (halves|fourths) of an? (\w+) make the whole \2\?$/.exec(q.question))) return is(nOf(k[1]));
    if ((k = /^Which two shapes are cut into (halves|fourths)\?$/.exec(q.question))) {
      const it = many(), n = nOf(k[1]), ok = it.map((s, i) => (fair(s, n) ? "ABCD"[i] : "")).filter(Boolean);
      for (const s of it) expect(s.parts.length).toBe(n); // the others have as many parts, only not equal
      return exactlyOne((o) => o === ok.join(" and "));
    }
    if ((k = /^Squares A and B are the same size\. Both are cut into (halves|fourths)\. Which \1 are bigger\?$/.exec(q.question))) {
      const [a, b] = many(); for (const s of [a, b]) { expect(fair(s, nOf(k[1]))).toBe(true); expect(s.shape === "rect" && s.w === s.h && s.w === 4).toBe(true); }
      return exactlyOne((o) => o === "Same size");
    }
    if ((k = /^How many of these (?:shapes|squares) are cut into (halves|fourths)\?$/.exec(q.question))) return is(many().filter((s) => fair(s, nOf(k![1]))).length);
    if ((k = /^Each (circle|square|rectangle) is cut in a different way\. Which one is cut into (halves|fourths)\?$/.exec(q.question))) {
      const ss = opts.map(OS); for (const s of ss) expect(s.shape === "circle" ? "circle" : s.w === s.h ? "square" : "rectangle").toBe(k[1]);
      expect(new Set(ss.map((s) => JSON.stringify(s.parts))).size).toBe(4);
      return exactlyOne((o) => fair(OS(o), nOf(k![2])));
    }
    if ((k = /^How many straight cuts through the middle make (halves|fourths) of a round \w+\?$/.exec(q.question))) return is(nOf(k[1]) / 2);
    if ((k = /^(\w+) says this shape is cut into (halves|fourths)\. Is \1 right\?$/.exec(q.question))) { const s = one(), n = nOf(k[2]); return exactlyOne((o) => o === (fair(s, n) ? `Yes, ${n} equal` : s.parts.length === 3 ? "No, 3 parts" : "No, unequal")); }
    if ((k = /^\w+ cuts an? (\w+) into halves, then cuts one half into halves again\. How many of the parts are fourths of the \1\?$/.exec(q.question))) { const s = one(); return is(sizes(s).filter((x) => Math.abs(x - total(s) / 4) < 1e-6).length); }
    if (/^(\w+) cuts an? \w+ into halves, then cuts each half into halves\. What does \1 get\?$/.test(q.question)) return exactlyOne((o) => o === "4 fourths");
    if ((k = /^These two (\w+) are the same size\. Which (\w+) has (more parts|smaller parts|bigger parts)\?$/.exec(q.question))) {
      const [a, b] = many(); expect(total(a)).toBe(total(b)); expect(eq(a) && eq(b)).toBe(true);
      const pa = a.parts.length, pb = b.parts.length, A = k[3] === "more parts" ? pa > pb : k[3] === "smaller parts" ? pa > pb : pa < pb;
      return exactlyOne((o) => o === `${k![2]} ${A ? "A" : "B"}`);
    }
    if ((k = /^\w+ cuts (\d) \w+ into (halves|fourths)\. How many \2 are there\?$/.exec(q.question))) return is(N0(k[1]) * nOf(k[2]));
    if ((k = /^The (more|fewer) equal parts you cut an? \w+ into, the ___ each part is\.$/.exec(q.question))) return exactlyOne((o) => o === (k![1] === "more" ? "smaller" : "bigger"));
    if ((k = /^Here are 4 ways to cut a (square|rectangle)\. Which one does NOT make (halves|fourths)\?$/.exec(q.question))) {
      const ss = opts.map(OS); for (const s of ss) expect(s.shape === "rect" && (s.w === s.h ? "square" : "rectangle")).toBe(k[1]);
      expect(new Set(ss.map((s) => JSON.stringify(s.parts))).size).toBe(4);
      return exactlyOne((o) => !fair(OS(o), nOf(k![2])));
    }
    if ((k = /^(\d) friends share an? (\w+) equally\. What part of the \2 does each friend get\?$/.exec(q.question))) return exactlyOne((o) => o === (k![1] === "2" ? "one half" : "one fourth"));
    if ((k = /^(\w+) shares an? \w+ equally with (\d) friends?\. Into how many equal parts must \1 cut it\?$/.exec(q.question))) return is(N0(k[2]) + 1);
    if ((k = /^\w+ cuts an? (.+) into fourths and eats (\d) parts?\. How many fourths are left\?$/.exec(q.question))) { const s = one(); expect(fair(s, 4)).toBe(true); expect(s.gone!.length).toBe(N0(k[2])); return is(4 - s.gone!.length); }
    if ((k = /^An? (\w+) is cut into fourths\. \w+ eats (\d) fourths? and \w+ eats (\d) fourths?\. What part of the \1 is left\?$/.exec(q.question))) { const left = 4 - N0(k[2]) - N0(k[3]); return exactlyOne((o) => o === ["nothing", "one fourth", "one half"][left]); }
    if ((k = /^\w+ has (\d) \w+, each cut into (halves|fourths)\. (\d+) children each eat one part\. How many \2 are left\?$/.exec(q.question))) return is(N0(k[1]) * nOf(k[2]) - N0(k[3]));
  }
  // ---- Topic 14: shapes, every answer worked out again from the corners drawn, the pieces, the solids and the rings ----
  {
    type P = [number, number][];
    const p14 = q.pic as CountPic | undefined, N0 = (x: string) => Number(x), is = (t: number) => exactlyOne((o) => N0(o) === t);
    const OP = (o: string) => (q.optionPics ?? {})[o] as CountPic;
    const art = (o: string) => (/^[aeiou]/.test(o) ? `an ${o}` : `a ${o}`);
    // the shape's real corners (a point on a straight side is none), its sides, square corners, equal sides
    const cut = (p: P, open = false) => p.filter((b, i) => {
      if (open && (i === 0 || i === p.length - 1)) return true;
      const a = p[(i + p.length - 1) % p.length], c = p[(i + 1) % p.length], u = [b[0] - a[0], b[1] - a[1]], v = [c[0] - b[0], c[1] - b[1]];
      return u[0] * v[1] - u[1] * v[0] !== 0 || u[0] * v[0] + u[1] * v[1] < 0;
    });
    const sides = (p: P) => cut(p).length;
    const lens = (p: P) => { const c = cut(p); return c.map((a, i) => (c[(i + 1) % c.length][0] - a[0]) ** 2 + (c[(i + 1) % c.length][1] - a[1]) ** 2); };
    const sq = (p: P) => { const c = cut(p), A = Math.sign(c.reduce((s, a, i) => s + a[0] * c[(i + 1) % c.length][1] - a[1] * c[(i + 1) % c.length][0], 0));
      return c.filter((b, i) => { const a = c[(i + c.length - 1) % c.length], d = c[(i + 1) % c.length], u = [b[0] - a[0], b[1] - a[1]], v = [d[0] - b[0], d[1] - b[1]]; return u[0] * v[0] + u[1] * v[1] === 0 && Math.sign(u[0] * v[1] - u[1] * v[0]) === A; }).length; };
    const equal = (p: P) => new Set(lens(p)).size === 1;
    const NS: Record<string, number> = { triangle: 3, square: 4, rectangle: 4, pentagon: 5, hexagon: 6, octagon: 8 };
    const nameOf = (p: P) => { const n = sides(p); return n === 4 ? (sq(p) === 4 ? (equal(p) ? "square" : "rectangle") : null) : ({ 3: "triangle", 5: "pentagon", 6: "hexagon", 8: "octagon" } as Record<number, string>)[n] ?? null; };
    const shapeOf = (p?: CountPic) => { if (p?.kind !== "geo") throw new Error("no shape"); return p.shape; };
    const two = () => { if (p14?.kind !== "geoMany") throw new Error("no shapes"); return p14.items.map((s) => s.pts as P); };
    const has = (o: string, p: P) => { const k = /^(\d) (sides|vertices)$/.exec(o); return k ? sides(p) === N0(k[1]) : o === "equal sides" ? equal(p) : (() => { throw new Error(o); })(); };
    const pickPics = (ok: (s: { pts: P; open?: boolean; curve?: boolean }) => boolean) => exactlyOne((o) => ok(shapeOf(OP(o)) as { pts: P; open?: boolean; curve?: boolean }));
    const closed = (s: { open?: boolean; curve?: boolean }) => !s.open && !s.curve;
    let k: RegExpExecArray | null;
    if ((k = /^Which is true about every (triangle|square|rectangle|hexagon)\?$/.exec(q.question)))
      return exactlyOne((o) => o === { triangle: "It has 3 straight sides and 3 vertices.", square: "It has 4 equal sides and 4 square corners.", rectangle: "It has 4 straight sides and 4 square corners.", hexagon: "It has 6 straight sides and 6 vertices." }[k![1]]);
    if (/^\w+ (turns this shape around and paints it \w+|draws this shape again, twice as big|flips this shape over)\. What shape is it now\?$/.test(q.question)) {
      const n = nameOf(shapeOf(p14).pts as P)!;
      if (n === "square") expect(opts).not.toContain("a rectangle");
      return exactlyOne((o) => o === art(n));
    }
    if (q.question === "Shapes A and B both have ___.") { const [a, b] = two(); return exactlyOne((o) => has(o, a) && has(o, b)); }
    if ((k = /^Only shape (A|B) has ___\.$/.exec(q.question))) { const [a, b] = two(), [me, other] = k[1] === "A" ? [a, b] : [b, a]; return exactlyOne((o) => has(o, me) && !has(o, other)); }
    if (/^How many more (sides|vertices) does shape B have than shape A\?$/.test(q.question)) { const [a, b] = two(); expect(sides(b)).toBeGreaterThan(sides(a)); return is(sides(b) - sides(a)); }
    if (/^Count the (sides|vertices) of this shape\.$/.test(q.question)) return is(sides(shapeOf(p14).pts as P));
    if (q.question === "How many sides and vertices does this shape have in all?") return is(2 * sides(shapeOf(p14).pts as P));
    if ((k = /^Which of these shapes has (\d) (sides|vertices)\?$/.exec(q.question))) return pickPics((s) => closed(s) && sides(s.pts) === N0(k![1]));
    if ((k = /^Which shape is (closed|open)\?$/.exec(q.question))) return pickPics((s) => !!s.open === (k![1] === "open"));
    if ((k = /^How many of these shapes are (closed|open)\?$/.exec(q.question)) && p14?.kind === "geoMany") return is(p14.items.filter((s) => !!s.open === (k![1] === "open")).length);
    if ((k = /^Why is this shape not an? (\w+)\?$/.exec(q.question))) { const s = shapeOf(p14); expect(s.open).toBe(true); expect(nameOf(cut(s.pts as P, false) as P)).toBe(k[1]); return exactlyOne((o) => o === "It is open"); }
    if (q.question === "Join the two ends with one straight line. How many sides will the shape have?") { const s = shapeOf(p14); expect(s.open).toBe(true); return is(sides(s.pts as P)); }
    const RULES = ["3 sides", "4 sides", "5 sides", "6 sides", "equal sides"];
    if (q.question === "What is the sorting rule for these shapes?") { const all = two(); return exactlyOne((o) => all.every((p) => has(o, p))); }
    if ((k = /^This group is for shapes with (.+)\. Which shape belongs in it\?$/.exec(q.question))) return pickPics((s) => closed(s) && has(k![1], s.pts));
    if (q.question === "Which shape does not belong with the others?") {
      const all = two(), odd = [0, 1, 2, 3].filter((j) => RULES.some((r) => all.filter((_, i) => i !== j).every((p) => has(r, p))));
      expect(odd.length).toBe(1);
      return exactlyOne((o) => o === "ABCD"[odd[0]]);
    }
    if (q.question === "Count the square corners in this shape.") return is(sq(shapeOf(p14).pts as P));
    if ((k = /^Which shape has exactly (\d) square corners?\?$/.exec(q.question))) return pickPics((s) => closed(s) && sq(s.pts) === N0(k![1]));
    if (q.question === "How many square corners do shapes A and B have in all?") { const [a, b] = two(); return is(sq(a) + sq(b)); }
    if (q.question === "Which of these shapes has no square corner at all?") return pickPics((s) => closed(s) && sq(s.pts) === 0);
    if (q.question === "Which shape has 4 sides that are all the same length?") return pickPics((s) => closed(s) && sides(s.pts) === 4 && equal(s.pts));
    if (/^A shape has 4 sides, all \d units long, and 4 square corners\. What shape is it\?$/.test(q.question)) { expect(opts).not.toContain("a rectangle"); return exactlyOne((o) => o === "a square"); }
    if ((k = /^A shape has 4 sides, (\d), (\d), (\d) and (\d) units long, and 4 square corners\. What shape is it\?$/.exec(q.question))) {
      expect([k[1], k[2]]).toEqual([k[3], k[4]]); expect(k[1]).not.toBe(k[2]); return exactlyOne((o) => o === "a rectangle");
    }
    if (q.question === "How many other sides are as long as the red side?") { const s = shapeOf(p14), L = lens(s.pts as P); expect(cut(s.pts as P).length).toBe(s.pts.length); return is(L.filter((x, i) => i !== s.hi && x === L[s.hi!]).length); }
    if (q.question === "Which shape has 2 long sides and 2 short sides?") return pickPics((s) => { const L = lens(s.pts); return closed(s) && L.length === 4 && new Set(L).size === 2 && L.filter((x) => x === L[0]).length === 2; });
    if ((k = /^Why is this shape an? (\w+)\?$/.exec(q.question))) { const s = shapeOf(p14); expect(closed(s) && nameOf(s.pts as P)).toBe(k[1]); return exactlyOne((o) => o === `It has ${NS[k![1]]} sides`); }
    if ((k = /^(\w+) says this shape is an? (\w+)\. Why is \1 wrong\?$/.exec(q.question))) {
      const s = shapeOf(p14), claim = k[2], n = s.open ? 0 : sides(s.pts as P);
      const reason = (o: string) => { const r = /^It has (\d) sides$/.exec(o); return o === "It is open" ? !!s.open : o === "Unequal sides" ? claim === "square" && !s.open && !equal(s.pts as P) : r ? !s.open && n === N0(r[1]) && n !== NS[claim] : false; };
      return exactlyOne(reason);
    }
    if ((k = /^Which of these is an? (triangle|square|pentagon|hexagon|octagon)\?$/.exec(q.question))) return pickPics((s) => closed(s) && nameOf(s.pts) === k![1]);
    if ((k = /^How many of these shapes are (\w+)s\?( Squares count too\.)?$/.exec(q.question)) && p14?.kind === "geoMany") {
      const w = k[1], hit = (p: P) => nameOf(p) === w || (w === "rectangle" && nameOf(p) === "square");
      expect(!!k[2]).toBe(w === "rectangle");
      return is(p14.items.filter((s) => closed(s) && hit(s.pts as P)).length);
    }
    if (q.question === "Is every square a rectangle?") return exactlyOne((o) => o === "Yes, always.");
    if (q.question === "Is every rectangle a square?") return exactlyOne((o) => o === "No, only some are.");
    if (q.question === "Which shape is a rectangle but not a square?") return pickPics((s) => closed(s) && nameOf(s.pts) === "rectangle");
    if ((k = /^I have (.+)\. What shape am I\?$/.exec(q.question))) {
      const t = k[1], byN = (n: number) => art(Object.keys(NS).find((x) => NS[x] === n && x !== "rectangle")!);
      let r: RegExpExecArray | null, want: string;
      if ((r = /^(\d) sides and (\d) vertices$/.exec(t))) { expect(r[1]).toBe(r[2]); want = byN(N0(r[1])); }
      else if ((r = /^(\d) (more|fewer) sides? than an? (\w+)$/.exec(t))) want = byN(NS[r[3]] + (r[2] === "more" ? 1 : -1) * N0(r[1]));
      else if ((r = /^twice as many sides as an? (\w+)$/.exec(t))) want = byN(2 * NS[r[1]]);
      else want = { "4 square corners, and my sides are not all the same length": "a rectangle", "4 equal sides and 4 square corners": "a square", "4 equal sides, but no square corners": "a diamond" }[t]!;
      if (want === "a square") expect(opts).not.toContain("a rectangle");
      return exactlyOne((o) => o === want);
    }
    if ((k = /^(\w+) draws a shape with (\d) sides and (no square corner|(\d) square corners?)\. Which shape did \1 draw\?$/.exec(q.question))) return pickPics((s) => closed(s) && sides(s.pts) === N0(k![2]) && sq(s.pts) === (k![4] ? N0(k![4]) : 0));
    if ((k = /^(\w+) makes an? (\w+) and an? (\w+) with straws, one straw for each side\. How many straws does \1 use\?$/.exec(q.question))) return is(NS[k[2]] + NS[k[3]]);
    if ((k = /^\w+ has (\d+) straws and makes an? (\w+), one straw for each side\. How many straws are left\?$/.exec(q.question))) return is(N0(k[1]) - NS[k[2]]);
    // ---- pieces: the shape they make is worked out from their corners (a convex shape: no gap, no overlap) ----
    if (p14?.kind === "tiles" || /^Which pattern blocks can make/.test(q.question)) {
      const sing = (w: string) => (w === "rhombuses" ? "rhombus" : w.replace(/s$/, ""));
      const made = (): string => {
        if (p14?.kind !== "tiles") throw new Error("no pieces");
        const ps = p14.pieces;
        if (ps.every((p) => p.arc)) { const turn = ps.reduce((a, p) => a + p.arc![4] - p.arc![3], 0); for (const p of ps) expect(p.arc!.slice(0, 3)).toEqual(ps[0].arc!.slice(0, 3)); return turn === 360 ? "circle" : turn === 180 ? "half circle" : "?"; }
        const pts = ps.flatMap((p) => p.pts!) as P, ar = (p: P) => Math.abs(p.reduce((s, a, i) => s + a[0] * p[(i + 1) % p.length][1] - a[1] * p[(i + 1) % p.length][0], 0)) / 2;
        // the convex hull of all the corners: the pieces fill it exactly when their areas add up to its area
        const srt = [...new Map(pts.map((p) => [`${p[0].toFixed(3)},${p[1].toFixed(3)}`, p])).values()].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
        const cr = (o: number[], a: number[], b: number[]) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
        const half = (l: P) => l.reduce((h: P, p) => { while (h.length >= 2 && cr(h[h.length - 2], h[h.length - 1], p) <= 1e-3) h.pop(); h.push(p); return h; }, []);
        const lo = half(srt), up = half([...srt].reverse()), hull = [...lo.slice(0, -1), ...up.slice(0, -1)] as P;
        expect(Math.abs(ps.reduce((a, p) => a + ar(p.pts as P), 0) - ar(hull))).toBeLessThan(1e-3) // corners rounded to 4 places;
        const n = hull.length, L = hull.map((a, i) => Math.hypot(hull[(i + 1) % n][0] - a[0], hull[(i + 1) % n][1] - a[1])), eq = L.every((x) => Math.abs(x - L[0]) < 1e-3);
        const right = hull.every((b, i) => { const a = hull[(i + n - 1) % n], c = hull[(i + 1) % n]; return Math.abs((b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1])) < 1e-3; });
        if (n === 3) return "triangle";
        if (n === 6) return "hexagon";
        if (n === 4) return right ? (eq ? "square" : "rectangle") : eq ? "rhombus" : "trapezoid";
        return "?";
      };
      if ((k = /^Count the pieces\. How many (.+) fill this (.+)\?$/.exec(q.question))) { expect(made()).toBe(k[2]); return is(p14!.kind === "tiles" ? p14.pieces.filter((p) => p.name === sing(k![1])).length : NaN); }
      if (q.question === "Which pieces make this shape?" && p14?.kind === "tiles") { const ps = p14.pieces; expect(new Set(ps.map((p) => p.name)).size).toBe(1); const w = ps[0].name; return exactlyOne((o) => o === `${ps.length} ${ps.length === 1 ? w : w === "rhombus" ? "rhombuses" : `${w}s`}`); }
      if (q.question === "Which piece fills the gap?" && p14?.kind === "tiles") { made(); return exactlyOne((o) => o === art(p14.pieces[p14.gap!].name)); }
      if (/^(\w+) has these pieces\. Which shape can \1 make with all of them\?$/.test(q.question)) { const t = made(); if (t === "square") expect(opts).not.toContain("a rectangle"); return exactlyOne((o) => o === art(t)); }
      if ((k = /^Which pattern blocks can make an? (\w+)\?$/.exec(q.question))) {
        const PB: Record<string, number> = { triangle: 1, rhombus: 2, trapezoid: 3, hexagon: 6 };
        return exactlyOne((o) => { const r = /^(\d) (\w+)$/.exec(o)!; return N0(r[1]) * PB[sing(r[2])] === PB[k![1]]; });
      }
      if ((k = /^(Each .+)\. How many (triangles|small squares) make this (\w+)\?$/.exec(q.question)) && p14?.kind === "tiles") {
        expect(made()).toBe(k[3]);
        const per: Record<string, number> = { triangle: 1 };
        for (const r of k[1].matchAll(/(\w+) (?:is made )?of (\d+)/g)) per[r[1]] = N0(r[2]);
        return is(p14.pieces.reduce((a, p) => a + per[p.name], 0));
      }
    }
    if ((k = /^(\d) (half|quarter) circles make 1 circle\. How many \2 circles make (\d) circles\?$/.exec(q.question))) { expect(N0(k[1])).toBe(k[2] === "half" ? 2 : 4); return is(N0(k[1]) * N0(k[3])); }
    // ---- solid shapes: faces, vertices and edges, what each can do, the things shaped like them ----
    const SN: Record<string, string> = { sphere: "sphere", cube: "cube", cone: "cone", cylinder: "cylinder", box: "rectangular prism", pyramid: "pyramid" };
    const BY: Record<string, string> = Object.fromEntries(Object.entries(SN).map(([a, b]) => [b, a]));
    const V: Record<string, Record<string, number>> = { sphere: { "flat faces": 0, faces: 0 }, cube: { faces: 6, "flat faces": 6, vertices: 8, edges: 12 }, box: { faces: 6, "flat faces": 6, vertices: 8, edges: 12 },
      pyramid: { faces: 5, "flat faces": 5, vertices: 5, edges: 8 }, cylinder: { "flat faces": 2 }, cone: { "flat faces": 1 } };
    const FACE: Record<string, string[]> = { sphere: [], cube: ["square"], box: ["rectangle"], pyramid: ["square", "triangle"], cylinder: ["circle"], cone: ["circle"] };
    const ROLL = ["sphere", "cylinder", "cone"], STACK = ["cube", "box", "cylinder"];
    const TH: Record<string, [string, string]> = { ball: ["ball", "sphere"], orange: ["orange", "sphere"], die: ["dice", "cube"], gift: ["gift", "cube"], book: ["book", "box"], cereal: ["cereal box", "box"], can: ["can", "cylinder"], candle: ["candle", "cylinder"], drum: ["drum", "cylinder"], partyhat: ["party hat", "cone"], trafficcone: ["traffic cone", "cone"] };
    const THN: Record<string, string> = Object.fromEntries(Object.values(TH));
    const solidOf = (p?: CountPic) => (p?.kind === "solid" ? p.s : p?.kind === "turned" ? p.t : p?.kind === "object" ? TH[p.o][1] : (() => { throw new Error("no solid"); })());
    const aS = (s: string) => art(SN[s]);
    if ((k = /^Which is true about every (.+)\?$/.exec(q.question)))
      return exactlyOne((o) => o === { sphere: "It has no flat faces and no vertices.", cube: "It has 6 flat faces that are squares.", cylinder: "It has 2 flat faces that are circles.", cone: "It has 1 flat face, a circle, and a point.", box: "It has 6 flat faces, 8 vertices and 12 edges.", pyramid: "It has a square face and 4 triangle faces." }[BY[k![1]]]);
    if ((k = /^Count the (faces|vertices|edges) of this solid shape\.$/.exec(q.question))) return is(V[solidOf(p14)][k[1]]);
    if (q.question === "How many faces and vertices does this solid shape have in all?") { const s = solidOf(p14); return is(V[s].faces + V[s].vertices); }
    if ((k = /^How many (flat faces|edges|vertices) do an? (.+) and an? (.+) have in all\?$/.exec(q.question))) return is(V[BY[k[2]]][k[1]] + V[BY[k[3]]][k[1]]);
    if ((k = /^How many more (flat faces|edges|vertices) (?:does an?|do (2)) (.+?) have than an? (.+)\?$/.exec(q.question))) { const a = BY[k[2] ? k[3].replace(/s$/, "") : k[3]]; return is(V[a][k[1]] * (k[2] ? 2 : 1) - V[BY[k[4]]][k[1]]); }
    if ((k = /^Which has more (flat faces|edges|vertices): an? (.+) or an? (.+)\?$/.exec(q.question))) { const x = V[BY[k[2]]][k[1]], y = V[BY[k[3]]][k[1]]; return exactlyOne((o) => o === (x === y ? "the same number" : x > y ? `the ${k![2]}` : `the ${k![3]}`)); }
    if ((k = /^Which solid shape has the same number of (faces|vertices|edges) as an? (.+)\?$/.exec(q.question))) { const n = V[BY[k[2]]][k[1]]; return exactlyOne((o) => o !== art(k![2]) && V[BY[o.replace(/^an? /, "")]][k![1] === "faces" ? "flat faces" : k![1]] === n && (k![1] === "faces" || ["cube", "box", "pyramid"].includes(BY[o.replace(/^an? /, "")]))); }
    if (q.question === "Name this solid shape.") return exactlyOne((o) => o === SN[solidOf(p14)]);
    if ((k = /^I have (.+)\. What solid shape am I\?$/.exec(q.question))) {
      const s = { "2 flat faces that are circles, and I can roll": "cylinder", "no flat faces, and I roll every way": "sphere", "1 flat face, a circle, and a point": "cone", "a square face at the bottom and 4 triangle faces": "pyramid", "6 flat faces, and they are all squares": "cube", "6 flat faces, and some of them are long rectangles": "box" }[k[1]]!;
      if (s === "cube" || s === "box") expect(opts.filter((o) => o === aS("cube") || o === aS("box")).length).toBe(1);
      return exactlyOne((o) => o === aS(s));
    }
    if ((k = /^Which of these is an? (.+)\?$/.exec(q.question)) && q.optionPics) { const s = BY[k[1]]; if (s === "box" || s === "cube") for (const o of opts) expect(solidOf(OP(o))).not.toBe(s === "box" ? "cube" : "box"); return exactlyOne((o) => solidOf(OP(o)) === s); }
    if (p14?.kind === "shelf") {
      const all = p14.rows.flat().filter(Boolean).map((x) => (x! in SN ? x! : TH[x!][1]));
      if ((k = /^How many (.+)s are on the shelf\?$/.exec(q.question))) return is(all.filter((s) => s === BY[k![1]]).length);
      if ((k = /^How many things on the shelf have the shape of an? (.+)\?$/.exec(q.question))) { expect(p14.rows.flat().every((x) => !x || x in TH)).toBe(true); return is(all.filter((s) => s === BY[k![1]]).length); }
      if (q.question === "How many things on the shelf can roll?") return is(all.filter((s) => ROLL.includes(s)).length);
      if (q.question === "How many things on the shelf can be stacked?") return is(all.filter((s) => STACK.includes(s)).length);
      if ((k = /^How many flat faces do (.+) have in all\?$/.exec(q.question))) {
        const names = k[1].split(/, | and /).map((x) => x.replace(/^the /, "")), shown = p14.rows.flat().map((x) => TH[x!][0]);
        expect(names.sort()).toEqual(shown.sort());
        return is(names.reduce((a, n) => a + V[THN[n]]["flat faces"], 0));
      }
    }
    if ((k = /^\w+ traces every flat face of a solid shape and gets (.+)\. Which solid shape is it\?$/.exec(q.question))) {
      const s = { "2 circles": "cylinder", "6 squares": "cube", "1 square and 4 triangles": "pyramid", "1 circle": "cone", "6 rectangles, some long and thin": "box" }[k[1]]!;
      if (s === "cube" || s === "box") expect(opts.filter((o) => o === aS("cube") || o === aS("box")).length).toBe(1);
      return exactlyOne((o) => o === aS(s));
    }
    if ((k = /^How many of the flat faces of an? (\w+) are (\w+)\?$/.exec(q.question))) return is(({ "pyramid:triangles": 4, "cube:squares": 6, "cylinder:circles": 2 } as Record<string, number>)[`${k[1]}:${k[2]}`]!);
    if ((k = /^Which flat shape is a face of both an? (.+) and an? (.+)\?$/.exec(q.question))) return exactlyOne((o) => FACE[BY[k![1]]].includes(o.slice(2)) && FACE[BY[k![2]]].includes(o.slice(2)));
    if ((k = /^Which flat shape is a face of an? (.+) but not of an? (.+)\?$/.exec(q.question))) return exactlyOne((o) => FACE[BY[k![1]]].includes(o.slice(2)) && !FACE[BY[k![2]]].includes(o.slice(2)));
    const can = (s: string, w: string) => (w === "can roll" ? ROLL.includes(s) : w === "cannot roll" ? !ROLL.includes(s) : w === "can be stacked" ? STACK.includes(s) : !STACK.includes(s));
    if ((k = /^Which solid shape (can be stacked but cannot roll|can roll but cannot be stacked|can neither roll nor be stacked)\?$/.exec(q.question))) {
      const ws = k[1] === "can neither roll nor be stacked" ? ["cannot roll", "cannot be stacked"] : k[1].split(" but ");
      return exactlyOne((o) => ws.every((w) => can(BY[o.replace(/^an? /, "")], w)));
    }
    if ((k = /^\w+ needs a thing that (can roll and can be stacked|can be stacked but cannot roll|can roll but cannot be stacked)\. Which thing\?$/.exec(q.question))) return exactlyOne((o) => k![1].split(/ and | but /).every((w) => can(solidOf(OP(o)), w)));
    if ((k = /^Which thing has (2 flat faces that are circles|6 flat faces|no flat faces|1 flat face and a point)\?$/.exec(q.question))) {
      const ok = { "2 flat faces that are circles": ["cylinder"], "6 flat faces": ["cube", "box"], "no flat faces": ["sphere"], "1 flat face and a point": ["cone"] }[k[1]]!;
      for (const o of opts) expect(o).toBe(`the ${TH[(OP(o) as { o: string }).o][0]}`);
      return exactlyOne((o) => ok.includes(solidOf(OP(o))));
    }
    if ((k = /^Which thing has the same solid shape as an? (.+)\?$/.exec(q.question))) { expect(opts).not.toContain(`the ${k[1]}`); return exactlyOne((o) => solidOf(OP(o)) === THN[k![1]]); }
    if (p14?.kind === "stack") {
      if ((k = /^This shape is made of (.+?),? and one more solid shape\. Which one\?$/.exec(q.question))) {
        const left = [...p14.items];
        for (const n of k[1].split(" and ")) left.splice(left.indexOf(BY[n.replace(/^an? /, "")] as never), 1);
        expect(left.length).toBe(1);
        return exactlyOne((o) => o === aS(left[0]));
      }
      if (q.question === "How many solid shapes make this tower?") return is(p14.items.length);
      if ((k = /^What solid shape do these (\d) cubes make together\?$/.exec(q.question))) { expect(p14.side).toBe(true); expect(p14.items).toEqual(Array(N0(k[1])).fill("cube")); return exactlyOne((o) => o === "a rectangular prism"); }
      if (q.question === "How many flat faces do the solid shapes of this tower have in all?") return is(p14.items.reduce((a, s) => a + V[s]["flat faces"], 0));
    }
    if (p14?.kind === "build") {
      const n = p14.cells.length, xs = new Set(p14.cells.map((c) => c[0])).size, ys = new Set(p14.cells.map((c) => c[1])).size, zs = new Set(p14.cells.map((c) => c[2])).size;
      expect(n).toBe(xs * ys * zs); // a full rectangular prism of small cubes
      if (q.question === "How many small cubes make this rectangular prism?") return is(n);
      if (q.question === "How many small cubes make this big cube? One is hidden at the back.") { expect([xs, ys, zs]).toEqual([2, 2, 2]); return is(n); }
      if (/^\w+ puts 2 shapes like this one together\. How many small cubes are there in all\?$/.test(q.question)) return is(2 * n);
    }
    if ((k = /^\w+ builds (\d) towers of (\d) cubes each and puts them side by side\. How many cubes are in the new shape\?$/.exec(q.question))) return is(N0(k[1]) * N0(k[2]));
    if (p14?.kind === "venn2") {
      const solids = p14.items.some((x) => x.s), ring = (lab: string, x: (typeof p14.items)[number]) => {
        if (solids) return lab === "can roll" ? ROLL.includes(x.s!) : STACK.includes(x.s!);
        const p = x.shape!.pts as P; return lab === "4 sides" ? sides(p) === 4 : lab === "3 sides" ? sides(p) === 3 : lab === "equal sides" ? equal(p) : sq(p) > 0;
      };
      for (const x of p14.items) { const l = ring(p14.left, x), r = ring(p14.right, x); expect(x.where).toBe(l && r ? "B" : l ? "L" : r ? "R" : "O"); }
      const c = (w: string) => p14.items.filter((x) => x.where === w).length;
      if (q.question === "How many shapes are in both rings?") return is(c("B"));
      if (q.question === "How many shapes are in only one ring?") return is(c("L") + c("R"));
      if (q.question === "How many shapes are outside both rings?") return is(c("O"));
      if ((k = /^How many shapes (?:have )?(.+)\?$/.exec(q.question))) { const lab = k[1]; expect([p14.left, p14.right]).toContain(lab); return is(p14.items.filter((x) => ring(lab, x)).length); }
    }
  }
  // ---- Topic 13: time and money, every answer worked out again from the coins, the clock's hands or the times said ----
  {
    const p13 = q.pic as CountPic | undefined, N0 = (x: string) => Number(x), is = (t: number) => exactlyOne((o) => N0(o) === t);
    const VAL: Record<string, number> = { penny: 1, pennies: 1, nickel: 5, nickels: 5, dime: 10, dimes: 10, quarter: 25, quarters: 25 }, CVAL = { p: 1, n: 5, d: 10, q: 25 } as Record<string, number>;
    const cents = (o: string) => { const k = /^(\d+)¢$/.exec(o); return k ? N0(k[1]) : NaN; }, isC = (t: number) => exactlyOne((o) => cents(o) === t);
    /** "3 dimes, 1 nickel and 2 pennies" → 37 */
    const group = (t: string) => t.split(/, | and /).reduce((a, part) => { const k = /^(\d+) (\w+)$/.exec(part); if (!k || !VAL[k[2]]) throw new Error(`coins? ${t}`); return a + N0(k[1]) * VAL[k[2]]; }, 0);
    const picCents = () => { if (p13?.kind !== "coins") throw new Error(`no coins: ${q.question}`); return p13.list.reduce((a: number, c: string) => a + CVAL[c], 0); };
    // money
    if (q.question === "What is this coin called?") { if (p13?.kind !== "coins" || p13.list.length !== 1) throw new Error("one coin"); const v = CVAL[p13.list[0]]; return exactlyOne((o) => VAL[o.replace(/^a /, "")] === v); }
    if ((m = /^How many cents is a (\w+) worth\?$/.exec(q.question))) return isC(VAL[m[1]]);
    if ((m = /^Which is worth more, a (\w+) or a (\w+)\?$/.exec(q.question))) return exactlyOne((o) => o === `the ${VAL[m![1]] > VAL[m![2]] ? m![1] : m![2]}`);
    if ((m = /^How many (\w+) make a (\w+)\?$/.exec(q.question)) && VAL[m[1]]) return is(VAL[m[2]] / VAL[m[1]]);
    if ((m = /^Which coins are worth the same as a (\w+)\?$/.exec(q.question))) return exactlyOne((o) => group(o) === VAL[m![1]]);
    if ((m = /^(\w+) has (\d+) (\w+)\. (\w+) has (\d+) (\w+)\. Who has more money\?$/.exec(q.question))) {
      const [a, b] = [N0(m[2]) * VAL[m[3]], N0(m[5]) * VAL[m[6]]]; expect(a !== b).toBe(true); return exactlyOne((o) => o === (a > b ? m![1] : m![4]));
    }
    if (q.question === "How much money is this?") return isC(picCents());
    if ((m = /^(.+): how many cents is that\?$/.exec(q.question))) return isC(group(m[1].charAt(0).toLowerCase() + m[1].slice(1)));
    if ((m = /^Which coins make (\d+)¢\?$/.exec(q.question))) return exactlyOne((o) => group(o) === N0(m![1]));
    if ((m = /^\w+ has (\d+)¢ in dimes and pennies\. There are (\d+) dimes\. How many pennies are there\?$/.exec(q.question))) return is(N0(m[1]) - 10 * N0(m[2]));
    if ((m = /^\w+ has (\d+) dimes\. How many more dimes make (\d+)¢\?$/.exec(q.question))) return is(N0(m[2]) / 10 - N0(m[1]));
    if ((m = /^A [\w -]+ costs (\d+)¢\. Do you have enough money\?$/.exec(q.question))) {
      const d = picCents() - N0(m[1]); return exactlyOne((o) => o === (d > 0 ? `Yes, ${d}¢ left` : d < 0 ? `No, ${-d}¢ more` : "Just enough"));
    }
    if ((m = /^You have (.+)\. Which can you buy\?$/.exec(q.question))) { const have = group(m[1]); return exactlyOne((o) => { const k = /^a [\w -]+ for (\d+)¢$/.exec(o); if (!k) throw new Error(o); return N0(k[1]) <= have; }); }
    if ((m = /^You have (\d+) dimes and (\d+) (?:penny|pennies)\. A [\w -]+ costs (\d+)¢\. How many more dimes do you need\?$/.exec(q.question))) return is(Math.ceil((N0(m[3]) - 10 * N0(m[1]) - N0(m[2])) / 10));
    if ((m = /^You have (\d+) dimes and (\d+) (?:penny|pennies)\. You buy a [\w -]+ for (\d+)¢\. How much money is left\?$/.exec(q.question))) return isC(10 * N0(m[1]) + N0(m[2]) - N0(m[3]));
    // time: a time is [hour, minute]; "7:30", "7 o'clock", "half past 7", "seven o'clock", "half past seven"
    const WORDS = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"], hr = (x: string) => (/^\d+$/.test(x) ? N0(x) : WORDS.indexOf(x));
    const tm = (o: string): [number, number] | null => {
      let k: RegExpExecArray | null;
      if ((k = /^(\d+):(\d\d)$/.exec(o))) return [N0(k[1]), N0(k[2])];
      if ((k = /^(\w+) o'clock$/.exec(o))) return [hr(k[1]), 0];
      if ((k = /^half past (\w+)$/.exec(o))) return [hr(k[1]), 30];
      return null;
    };
    const same = (a: [number, number] | null, b: [number, number] | null) => !!a && !!b && a[0] === b[0] && a[1] === b[1] && a[0] >= 1 && a[0] <= 12;
    const add = ([h, mm]: [number, number], k: number): [number, number] => { const t = ((((h % 12) * 2 + mm / 30 + k) % 24) + 24) % 24, hh = Math.floor(t / 2); return [hh === 0 ? 12 : hh, (t % 2) * 30]; };
    const idx = ([h, mm]: [number, number]) => (h % 12) * 2 + mm / 30;
    /** the time a picture shows (a clock whose hands make a real time, or a digital clock); null for a wrong drawing */
    const shows = (p: CountPic | undefined): [number, number] | null => {
      if (p?.kind === "digital") return [p.h, p.m];
      if (p?.kind !== "clock" || (p.minute !== 0 && p.minute !== 30)) return null;
      const h = Math.floor(p.hour); return h >= 1 && h <= 12 && p.hour === h + p.minute / 60 ? [h, p.minute] : null;
    };
    const opPic = (o: string) => q.optionPics?.[o] as CountPic | undefined;
    if (/What time is it\?( Write it\.)?$/.test(q.question) && p13?.kind === "clock") { const t = shows(p13); expect(t, q.question).not.toBeNull(); return exactlyOne((o) => same(tm(o), t)); }
    if (q.question === "What time does this digital clock show?") return exactlyOne((o) => same(tm(o), shows(p13)));
    if ((m = /^At (\d+) o'clock, which hand points to the (\d+)\?$/.exec(q.question))) return exactlyOne((o) => o === (m![2] === "12" ? "the long hand" : "the short hand"));
    if ((m = /^The (long|short) hand is missing\. The clock shows (.+)\. Where does the \1 hand point\?$/.exec(q.question))) {
      const t = tm(m[2])!; expect([p13?.kind, (p13 as { hide?: string }).hide]).toEqual(["clock", m[1] === "long" ? "minute" : "hour"]);
      const r = m[1] === "long" ? (t[1] ? "to the 6" : "to the 12") : t[1] ? `between ${t[0]} and ${(t[0] % 12) + 1}` : `to the ${t[0]}`; return exactlyOne((o) => o === r);
    }
    if ((m = /^The short hand points to (\d+) and the long hand points to 12\. What time is it\?$/.exec(q.question))) return exactlyOne((o) => same(tm(o), [N0(m![1]), 0]));
    if ((m = /^Which clock shows (?!the)(.+)\?$/.exec(q.question)) || /^Which (digital )?clock shows the same time as this (digital )?clock\?$/.test(q.question)) {
      const t = m ? tm(m[1]) : shows(p13); expect(t, q.question).not.toBeNull(); expect(q.optionPics, q.question).toBeDefined(); return exactlyOne((o) => same(shows(opPic(o)), t));
    }
    if ((m = /^Which clock shows the (latest|earliest) time\?$/.exec(q.question))) {
      const ts = opts.map((o) => idx(shows(opPic(o))!)), best = m[1] === "latest" ? Math.max(...ts) : Math.min(...ts); return exactlyOne((o) => idx(shows(opPic(o))!) === best);
    }
    const EVT: Record<string, number> = { "eat breakfast": 7, "go to school": 8, "eat lunch": 12, "come home from school": 15, "eat dinner": 18, "go to bed": 20 };
    const day = (t: string) => { const k = /^(\d+) o'clock (in the morning|in the middle of the day|in the afternoon|in the evening|at night)$/.exec(t); if (!k) throw new Error(t); return k[2] === "at night" && k[1] === "12" ? 24 : (N0(k[1]) % 12) + (/afternoon|evening|night|middle/.test(k[2]) ? 12 : 0); };
    if ((m = /^What do you most likely do at (.+)\?$/.exec(q.question))) return exactlyOne((o) => EVT[o] === day(m![1]));
    if ((m = /^When do most children (.+)\?$/.exec(q.question))) return exactlyOne((o) => day(o) === EVT[m![1]]);
    if ((m = /^\w+ does these: (.+)\. What does \w+ do (first|last) in the day\?$/.exec(q.question))) {
      const l = m[1].split("; ").map((x) => { const k = /^(.+?) at (\d.+)$/.exec(x)!; expect(day(k[2])).toBe(EVT[k[1]]); return EVT[k[1]]; }), t = m[2] === "first" ? Math.min(...l) : Math.max(...l); return exactlyOne((o) => EVT[o] === t);
    }
    if ((m = /^\w+ does these in a day: (.+?) at (\d.+?), and (.+?) at (\d.+)\. What does \w+ most likely do in between\?$/.exec(q.question))) {
      const [a, b] = [day(m[2]), day(m[4])]; return exactlyOne((o) => EVT[o] > a && EVT[o] < b);
    }
    if ((m = /^(?:It is (.+)\.|Look at the clock\.) What time (will it be|was it) (1 hour|half an hour) (later|before)\?$/.exec(q.question))) {
      const t0 = m[1] ? tm(m[1]) : shows(p13), k = (m[3] === "1 hour" ? 2 : 1) * (m[4] === "later" ? 1 : -1); expect(t0, q.question).not.toBeNull(); return exactlyOne((o) => same(tm(o), add(t0!, k)));
    }
    if ((m = /^Which is the same time as (.+)\?$/.exec(q.question))) return exactlyOne((o) => same(tm(o), tm(m![1])));
    if ((m = /^What time is missing\? (.+)$/.exec(q.question))) {
      const l = m[1].split(", ").map((x) => (x === "___" ? null : tm(x))), at = l.indexOf(null), i = l.findIndex((x, j) => x && l[j + 1]);
      const step = ((idx(l[i + 1]!) - idx(l[i]!) + 36) % 24) - 12; expect([1, 2, -1, -2]).toContain(step);
      l.forEach((x, j) => { if (x) expect(same(x, add(l[i]!, step * (j - i))), q.question).toBe(true); });
      return exactlyOne((o) => same(tm(o), add(l[i]!, step * (at - i))));
    }
    if ((m = /^The short hand is between (\d+) and (\d+)\. The long hand points to the 6\. What time is it\?$/.exec(q.question))) { expect(N0(m[2])).toBe((N0(m[1]) % 12) + 1); return exactlyOne((o) => same(tm(o), [N0(m![1]), 30])); }
    if ((m = /^It is after (\S+) and before (\S+)\. The long hand points to the 6\. What time is it\?$/.exec(q.question))) { const a = tm(m[1])!; expect(same(add(a, 2), tm(m[2]))).toBe(true); return exactlyOne((o) => same(tm(o), [a[0], 30])); }
    const span = (a: string, b: string) => (idx(tm(b)!) - idx(tm(a)!) + 24) % 24, said = (k: number) => (k === 1 ? "half an hour" : k === 2 ? "1 hour" : `${k / 2} hours`);
    if ((m = /^\w+ starts reading at (\S+) and stops at (\S+)\. How long does \w+ read\?$/.exec(q.question)) || (m = /^\w+'s clock shows (\S+)\. \w+'s clock shows (\S+)\. How much later is \w+'s clock\?$/.exec(q.question))) {
      const k = span(m[1], m[2]); return exactlyOne((o) => o === said(k));
    }
    if ((m = /^The \w+ starts at (\S+)\. \w+ gets there at (\S+)\. Is \w+ early or late\?$/.exec(q.question))) {
      const late = span(m[1], m[2]), early = span(m[2], m[1]), r = late <= 2 ? `late by ${said(late)}` : `early by ${said(early)}`; return exactlyOne((o) => o === r);
    }
    if ((m = /^The \w+ starts at (\S+)\. It lasts (1 hour|half an hour)\. When does it end\?$/.exec(q.question))) return exactlyOne((o) => same(tm(o), add(tm(m![1])!, m![2] === "1 hour" ? 2 : 1)));
  }
  // ---- Topic 12: measuring lengths, every answer worked out again from the picture's sizes or the sentences' order ----
  {
    const p12 = q.pic as CountPic | undefined, N0 = (x: string) => Number(x), is = (t: number) => exactlyOne((o) => N0(o) === t);
    /** the sizes of the things in a lengths or heights picture (their own length or height: not where they start or end) */
    const sizes = (): Map<string, number> => {
      if (p12?.kind === "lengths") return new Map(p12.items.map((i) => [i.t, i.len]));
      if (p12?.kind === "heights") return new Map(p12.items.map((i) => [i.t, i.h]));
      throw new Error(`no lengths or heights: ${q.question}`);
    };
    const meas = (t: string, unit: string) => { if (p12?.kind !== "measure" || p12.t !== t || p12.unit !== unit) throw new Error(`no ${unit}s under the ${t}: ${q.question}`); return p12; };
    const bare = (o: string) => o.replace(/^the /, "");
    if ((m = /^How many are (longer|taller|shorter) than the (\w+)\?$/.exec(q.question))) {
      const s = sizes(), x = s.get(m[2])!; expect([s.size, x === undefined]).toEqual([4, false]);
      return is([...s.values()].filter((v) => (m![1] === "shorter" ? v < x : v > x)).length);
    }
    if ((m = /^Which is (longer|taller) than the (\w+) and shorter than the (\w+)\?$/.exec(q.question))) {
      const s = sizes(), [lo, hi] = [s.get(m[2])!, s.get(m[3])!]; return exactlyOne((o) => s.get(bare(o))! > lo && s.get(bare(o))! < hi);
    }
    if ((m = /^Put A, B and C in order from the (shortest|longest|tallest) to the (shortest|longest|tallest)\.$/.exec(q.question))) {
      if ((p12?.kind !== "lengths" && p12?.kind !== "heights") || !p12.labels) throw new Error(`no letters: ${q.question}`);
      const s = [...sizes().values()], up = m[1] === "shortest", at = (c: string) => "ABC".indexOf(c);
      const rightOrder = (o: string) => { const l = o.split(", ").map(at); expect([...l].sort().join(), o).toBe("0,1,2"); return l.every((x, i) => i === 0 || (up ? s[l[i - 1]] < s[x] : s[l[i - 1]] > s[x])); };
      return exactlyOne(rightOrder);
    }
    if ((m = /^Which is the (second|third) (longest|tallest)\?$/.exec(q.question))) {
      const s = sizes(), r = m[1] === "second" ? 1 : 2, o = [...s.keys()].sort((a, b) => s.get(b)! - s.get(a)!); expect(o.length).toBe(4); return exactlyOne((x) => x === `the ${o[r]}`);
    }
    if ((m = /^How many (cubes|paper clips) (longer|shorter) is the (\w+) than the (\w+)\?$/.exec(q.question))) {
      if (p12?.kind !== "measure2" || p12.unit !== (m[1] === "cubes" ? "cube" : "clip")) throw new Error(`no measure2: ${q.question}`);
      const n = new Map(p12.items.map((i) => [i.t as string, i.n])), d = n.get(m[3])! - n.get(m[4])!; expect(m[2] === "longer" ? d > 0 : d < 0, q.question).toBe(true); return is(Math.abs(d));
    }
    // 12-2: comparing through a third thing: the sentences give an order (as long as: the same), worked out again by closure
    const rel = [...q.question.matchAll(/(?:The |A )?(\w+) is (longer|taller|shorter|as long as) (?:than )?(?:the )?(\w+)\./g)];
    if (rel.length === 2 && p12 === undefined) {
      const same = new Map<string, string>(), id = (x: string) => same.get(x) ?? x, big = new Set<string>();
      for (const r of rel) if (r[2] === "as long as") same.set(r[1], r[3]);
      for (const r of rel) if (r[2] !== "as long as") big.add(r[2] === "shorter" ? `${id(r[3])}>${id(r[1])}` : `${id(r[1])}>${id(r[3])}`);
      const all = [...new Set(rel.flatMap((r) => [id(r[1]), id(r[3])]))];
      for (const a of all) for (const b of all) for (const c of all) if (big.has(`${a}>${b}`) && big.has(`${b}>${c}`)) big.add(`${a}>${c}`);
      if ((m = /Which is (longer|taller|shorter), the (\w+) or the (\w+)\?$/.exec(q.question))) {
        const [x, y] = [m[2], m[3]], short = m[1] === "shorter";
        if (big.has(`${id(x)}>${id(y)}`)) return exactlyOne((o) => o === `the ${short ? y : x}`);
        if (big.has(`${id(y)}>${id(x)}`)) return exactlyOne((o) => o === `the ${short ? x : y}`);
        return exactlyOne((o) => o === "You cannot tell");
      }
      if ((m = /(?:Which is|Who is) the (longest|tallest|shortest)\?$/.exec(q.question))) {
        const top = all.filter((a) => all.every((b) => b === a || (m![1] === "shortest" ? big.has(`${b}>${a}`) : big.has(`${a}>${b}`)))); expect(top.length, q.question).toBe(1);
        return exactlyOne((o) => bare(o) === top[0]);
      }
      throw new Error(`a comparison this test does not know: ${q.question}`);
    }
    // 12-3: units, trains and towers
    if ((m = /^The paper clips lie end to end under the (\w+)\. How many paper clips long is it\?$/.exec(q.question))) { const p = meas(m[1], "clip"); expect(p.upto).toBeUndefined(); return is(p.n); }
    if ((m = /^Count the cubes in the (train|tower)\. How many cubes (long|tall) is the (\w+)\?$/.exec(q.question))) { const p = meas(m[3], "cube"); expect(p.upto).toBeUndefined(); return is(p.n); }
    if ((m = /^The (\w+) is (\d+) cubes (long|tall)\. The cube (train|tower) is too short\. How many more cubes make it as \3 as the \1\?$/.exec(q.question))) {
      const p = meas(m[1], "cube"); expect([p.n, p.upto! < p.n]).toEqual([N0(m[2]), true]); return is(p.n - p.upto!);
    }
    if ((m = /^The (\w+) is (\d+) cubes (long|tall)\. The (\w+) is (\d+) cubes (shorter|longer|taller)\. How many cubes (long|tall) is the \4\?$/.exec(q.question))) return is(m[6] === "shorter" ? N0(m[2]) - N0(m[5]) : N0(m[2]) + N0(m[5]));
    if ((m = /^A (\w+) (\d+) cubes long and a (\w+) (\d+) cubes long lie end to end\. How many cubes long is the train you need\?$/.exec(q.question))) return is(N0(m[2]) + N0(m[4]));
    if ((m = /^A (\w+) (\d+) cubes tall stands on a box (\d+) cubes tall\. How many cubes is it from the ground to the top of the \1\?$/.exec(q.question))) return is(N0(m[2]) + N0(m[3]));
    if ((m = /^A (\w+) stands on a box (\d+) cubes tall\. The top of the \1 is (\d+) cubes above the ground\. How many cubes tall is the \1\?$/.exec(q.question))) return is(N0(m[3]) - N0(m[2]));
    if ((m = /^The (\w+) is (\d+) shoes long\. The (\w+) is (\d+) shoes long\. How many shoes longer is the \1 than the \3\?$/.exec(q.question))) return is(N0(m[2]) - N0(m[4]));
    if ((m = /^A ribbon is (\d+) cubes long\. \w+ cuts off a piece (\d+) cubes long\. How many cubes long is the ribbon now\?$/.exec(q.question))) return is(N0(m[1]) - N0(m[2]));
    if ((m = /^\w+ measures the \w+ with paper clips, but (leaves gaps between them|lets them overlap)\. Is \w+'s number too big or too small\?$/.exec(q.question))) return exactlyOne((o) => o === (m![1].startsWith("leaves") ? "Too small" : "Too big"));
    if ((m = /^\w+ measured the \w+ with paper clips and (left gaps between them|let them overlap): (\d+) clips\. Which could be the right number of clips\?$/.exec(q.question))) {
      const n = N0(m[2]); return exactlyOne((o) => (m![1].startsWith("left") ? N0(o) > n : N0(o) < n));
    }
    if ((m = /^(\w+) measures the (\w+) with paper clips\. (\w+) measures the same \2 with pencils\. Who counts (more|fewer)\?$/.exec(q.question))) return exactlyOne((o) => o === (m![4] === "more" ? m![1] : m![3]));
    if ((m = /^(\w+) walks heel to toe along the (\w+): (\d+) steps\. (\w+) walks heel to toe along the same \2: (\d+) steps\. Whose feet are longer\?$/.exec(q.question))) {
      expect(N0(m[3]) !== N0(m[5])).toBe(true); return exactlyOne((o) => o === `${N0(m![3]) < N0(m![5]) ? m![1] : m![4]}'s`);
    }
    // 12-4: tools
    if ((m = /^Which can you use to measure how (long|tall) the \w+ is\?$/.exec(q.question))) return exactlyOne((o) => ["paper clips", "cubes", "a ruler", "steps"].includes(o));
    if ((m = /^How do you measure how (long|tall) the \w+ is with cubes\?$/.exec(q.question))) return exactlyOne((o) => o === (m![1] === "long" ? "End to end, from one end to the other" : "Stacked from the bottom to the top"));
  }
  // ---- Topic 11: subtracting tens, every answer worked out again from the question's numbers and its picture ----
  {
    const p11 = q.pic as CountPic | undefined, N0 = (x: string) => Number(x), ns = (t: string) => (t.match(/\d+/g) ?? []).map(N0), is = (t: number) => exactlyOne((o) => N0(o) === t);
    const times = (w: string) => ({ two: 2, three: 3, four: 4 })[w]!, dif = (o: string) => { const k = /^(\d+) − (\d+)$/.exec(o); if (!k) throw new Error(o); return N0(k[1]) - N0(k[2]); };
    const blk = () => { if (p11?.kind !== "blocks") throw new Error(`no blocks: ${q.question}`); return p11; };
    const jmp = () => { if (p11?.kind !== "jumps") throw new Error(`no number line: ${q.question}`); return [p11.start, p11.steps.reduce((a: number, b: number) => a + b, 0)]; };
    const hc = () => { if (p11?.kind !== "chart" || p11.to !== 100 || p11.mark.length !== 1) throw new Error(`no hundred chart: ${q.question}`); return p11.mark[0]; };
    const val = (o: string) => { const k = /^(\d+) tens?$|^(\d+) ones?$/.exec(o); if (!k) throw new Error(o); return k[1] ? 10 * N0(k[1]) : N0(k[2]); };
    const backBy10 = (l: number[]) => l.every((x, i) => i === 0 || l[i - 1] - x === 10);
    // 11-1: tens with models
    if ((m = /^Count the rods that are not crossed out\. What is (\d+) − (\d+)\?$/.exec(q.question))) {
      const b = blk(); expect([10 * b.tens + b.ones, 10 * (b.away ?? 0)]).toEqual([N0(m[1]), N0(m[2])]); return is(N0(m[1]) - N0(m[2]));
    }
    if ((m = /^(\d+) tens? − (\d+) tens? = ___ tens$/.exec(q.question))) return is(N0(m[1]) - N0(m[2]));
    if ((m = /^Which is the same as (\d+) − (\d+)\?$/.exec(q.question))) return exactlyOne((o) => val(o) === N0(m![1]) - N0(m![2]));
    if ((m = /^(\d+) − (\d+) = ___$/.exec(q.question))) return is(N0(m[1]) - N0(m[2]));
    if ((m = /^(\d+) − ___ = (\d+)$/.exec(q.question))) return exactlyOne((o) => N0(m![1]) - N0(o) === N0(m![2]));
    if ((m = /^___ − (\d+) = (\d+)$/.exec(q.question))) return exactlyOne((o) => N0(o) - N0(m![1]) === N0(m![2]));
    if ((m = /^Which difference is (\d+)\?$/.exec(q.question))) return exactlyOne((o) => dif(o) === N0(m![1]));
    // 11-2: counting back by 10
    if ((m = /^Count back by 10: (\d+), (\d+), (\d+), ___$/.exec(q.question))) { expect(backBy10([N0(m[1]), N0(m[2]), N0(m[3])])).toBe(true); return is(N0(m[3]) - 10); }
    if ((m = /^Count back by 10: (\d+), (\d+), ___, (\d+), (\d+)$/.exec(q.question))) { expect(backBy10([N0(m[1]), N0(m[2]), N0(m[2]) - 10, N0(m[3]), N0(m[4])])).toBe(true); return is(N0(m[2]) - 10); }
    if ((m = /^Start at the shaded number\. Count back by 10 (two|three|four) times on the hundred chart\. Where do you land\?$/.exec(q.question))) {
      const n = hc() - 10 * times(m[1]); expect(n >= 1).toBe(true); return is(n);
    }
    if ((m = /^Which rule makes the pattern\? ([\d, ]+)$/.exec(q.question))) {
      const l = ns(m[1]);
      return exactlyOne((o) => { const k = /^(Add|Subtract) (\d+)$/.exec(o)!; const st = (k[1] === "Add" ? 1 : -1) * N0(k[2]); return l.every((x, i) => i === 0 || x - l[i - 1] === st); });
    }
    if ((m = /^Start at (\d+)\. Subtract 10 (two|three|four) times\. Which number do you get\?$/.exec(q.question))) return is(N0(m[1]) - 10 * times(m[2]));
    if (q.question === "Which list counts back by 10?") return exactlyOne((o) => backBy10(ns(o)) && ns(o).length === 4);
    // 11-3 and 11-4: open number lines (jumps back, or counting up with both ends written)
    if (q.question === "Which subtraction sentence does the number line show?" && p11?.kind === "jumps") {
      const [s, t] = jmp();
      if (t < 0) return exactlyOne((o) => o.includes("−") && holds(o) && ns(o)[0] === s && ns(o)[1] === -t);
      expect(p11.end).toBe(true); return exactlyOne((o) => o.includes("−") && holds(o) && ns(o)[0] === s + t && ns(o)[1] === s);
    }
    if ((m = /^What is (\d+) − (\d+)\? Use the jumps on the number line\.$/.exec(q.question))) { expect(jmp()).toEqual([N0(m[1]), -N0(m[2])]); return is(N0(m[1]) - N0(m[2])); }
    if ((m = /^Start at (\d+)\. Make (\d+) jumps? of 10 back\. Where do you end\?$/.exec(q.question))) return is(N0(m[1]) - 10 * N0(m[2]));
    if ((m = /^An open number line starts at (\d+) and jumps back by 10 to (\d+)\. How many jumps of 10 are there\?$/.exec(q.question))) return is((N0(m[1]) - N0(m[2])) / 10);
    if ((m = /^(\w+) starts at (\d+) on an open number line and jumps back by 10 to (\d+)\. Which subtraction sentence did \1 show\?$/.exec(q.question)))
      return exactlyOne((o) => o.includes("−") && holds(o) && ns(o)[0] === N0(m![2]) && ns(o)[2] === N0(m![3]));
    if ((m = /^On an open number line, (\w+) makes (\d+) jumps of 10 back and ends at (\d+)\. Where did \1 start\?$/.exec(q.question))) return is(N0(m[3]) + 10 * N0(m[2]));
    if ((m = /^The jumps count up from (\d+) to (\d+)\. What is (\d+) − (\d+)\?$/.exec(q.question))) {
      const [s, t] = jmp(); expect([s, s + t, N0(m[3]), N0(m[4]), p11!.kind === "jumps" && p11.end]).toEqual([N0(m[1]), N0(m[2]), N0(m[2]), N0(m[1]), true]); return is(t);
    }
    if ((m = /^To find (\d+) − (\d+), think \2 \+ ___ = \1\. Which number goes in the blank\?$/.exec(q.question))) return is(N0(m[1]) - N0(m[2]));
    if ((m = /^Which addition helps you find (\d+) − (\d+)\?$/.exec(q.question))) return exactlyOne((o) => o.includes("+") && holds(o) && ns(o)[0] === N0(m![2]) && ns(o)[2] === N0(m![1]));
    if ((m = /^Which number goes in both blanks\? (\d+) − ___ = (\d+) and \2 \+ ___ = \1$/.exec(q.question))) return is(N0(m[1]) - N0(m[2]));
    if (q.question === "Which number sentence is NOT true?" && opts.every((o) => /^\d+ [+−] \d+ = \d+$/.test(o))) return exactlyOne((o) => !holds(o));
    if ((m = /^(\d+) \+ (\d+) − (\d+) = ___$/.exec(q.question))) return is(N0(m[1]) + N0(m[2]) - N0(m[3]));
    if ((m = /^(\d+) − (\d+) \+ (\d+) = ___$/.exec(q.question))) return is(N0(m[1]) - N0(m[2]) + N0(m[3]));
    if (q.question === "Which has the greatest answer?") { const top = Math.max(...opts.map(evalSide)); return exactlyOne((o) => evalSide(o) === top); }
    // 11-5: 10 less
    if (q.question === "The blocks show a number. One rod is crossed out. Which number is left?") { const b = blk(); expect(b.away).toBe(1); return is(10 * b.tens + b.ones - 10); }
    if ((m = /^In your head: what is 10 less than (\d+)\?$/.exec(q.question))) return is(N0(m[1]) - 10);
    if ((m = /^What is 10 less than (\d+) tens? and (\d+) ones?\?$/.exec(q.question))) return is(10 * N0(m[1]) + N0(m[2]) - 10);
    if ((m = /^(\w+) has (\d+) (\w+)\. (\w+) has 10 fewer \3 than \1\. How many \3 does \4 have\?$/.exec(q.question))) return is(N0(m[2]) - 10);
    if ((m = /^10 less than a number is (\d+)\. What is 20 less than the number\?$/.exec(q.question))) return is(N0(m[1]) + 10 - 20);
    if ((m = /^What is 10 less than (\d+) more than (\d+)\?$/.exec(q.question))) return is(N0(m[2]) + N0(m[1]) - 10);
    // 11-6: tens from any two-digit number
    if ((m = /^Start at the shaded number\. Subtract (\d+) on the hundred chart\. Where do you land\?$/.exec(q.question))) {
      const s = hc(), b = N0(m[1]); expect(b % 10).toBe(0); expect(s - b >= 1).toBe(true); return is(s - b);
    }
    if ((m = /^Which subtraction has a difference of (\d+)\?$/.exec(q.question))) return exactlyOne((o) => dif(o) === N0(m![1]));
    if ((m = /^(\w+) says (\d+) − (\d+) = (\d+)\. What did \1 do wrong\?$/.exec(q.question))) {
      const k = N0(m[3]) / 10; expect(N0(m[2]) - k).toBe(N0(m[4]));
      return exactlyOne((o) => o === `Took away ${k} ${k === 1 ? "one" : "ones"}, not ${k} ${k === 1 ? "ten" : "tens"}`);
    }
    // 11-7: stories, and the number sentence of a story (the blank stands for the missing number)
    if ((m = /^(\w+) has (\d+) (\w+)\. \1 gives (\d+) to (\w+)\. How many \3 does \1 have now\?$/.exec(q.question))) return is(N0(m[2]) - N0(m[4]));
    if ((m = /^There are (\d+) (\w+) in a box\. (\d+) are big and the rest are small\. How many \2 are small\?$/.exec(q.question))) return is(N0(m[1]) - N0(m[3]));
    if ((m = /^(\w+) has (\d+) (\w+)\. (\w+) has (\d+) \3\. How many more \3 does \1 have than \4\?$/.exec(q.question))) return is(N0(m[2]) - N0(m[5]));
    if ((m = /^(\w+) had (\d+) (\w+)\. \1 gave some away\. Now \1 has (\d+) \3\. How many \3 did \1 give away\?$/.exec(q.question))) return is(N0(m[2]) - N0(m[4]));
    if ((m = /^(\w+) had some (\w+)\. \1 gave (\d+) away\. Now \1 has (\d+) \2\. How many \2 did \1 have at first\?$/.exec(q.question))) return is(N0(m[3]) + N0(m[4]));
    if ((m = /^(.+) Which number sentence matches the story\?$/.exec(q.question))) {
      const st = m[1]; let known: number[] = [], u = 0;
      if (/^(\w+) has (\d+) (\w+)\. \1 gives (\d+) to (\w+)\.$/.test(st) || /^There are (\d+) (\w+) in a box\. (\d+) are big and the rest are small\.$/.test(st) || /^(\w+) has (\d+) (\w+)\. (\w+) has (\d+) \3\.$/.test(st)) {
        known = ns(st); u = known[0] - known[1];
      } else if (/^(\w+) had (\d+) (\w+)\. \1 gave some away\. Now \1 has (\d+) \3\.$/.test(st)) { known = ns(st); u = known[0] - known[1]; }
      else if (/^(\w+) had some (\w+)\. \1 gave (\d+) away\. Now \1 has (\d+) \2\.$/.test(st)) { known = ns(st); u = known[0] + known[1]; }
      // a story of an older Topic falls through to its own forms; the main loop flags a Topic 11 one
      if (known.length) {
        const same = (l: number[]) => [...l].sort((a, b) => a - b).join() === [...known].sort((a, b) => a - b).join();
        return exactlyOne((o) => o.includes("___") && o.includes("−") && holds(o.replace("___", String(u))) && same(ns(o)));
      }
    }
  }
  // ---- Topic 10: adding tens and ones, every answer worked out again from the question's numbers and its picture ----
  {
    const p10 = q.pic as CountPic | undefined, pics10 = (q.optionPics ?? {}) as Record<string, CountPic>, N0 = (x: string) => Number(x), ns = (t: string) => (t.match(/\d+/g) ?? []).map(N0);
    const sum = (o: string) => ns(o).reduce((a, b) => a + b, 0), tdg = (n: number) => Math.floor(n / 10), odg = (n: number) => n % 10;
    const two = () => { if (p10?.kind !== "blocks2" || p10.op !== "+") throw new Error(`no blocks to add: ${q.question}`); return [10 * p10.a[0] + p10.a[1], 10 * p10.b[0] + p10.b[1]]; };
    const jl = () => { if (p10?.kind !== "jumps") throw new Error(`no number line: ${q.question}`); return [p10.start, p10.steps.reduce((a: number, b: number) => a + b, 0)]; };
    const hc = () => { if (p10?.kind !== "chart" || p10.to !== 100 || p10.mark.length !== 1) throw new Error(`no hundred chart: ${q.question}`); return p10; };
    const rc = (n: number) => [Math.floor((n - 1) / 10), (n - 1) % 10];
    const val10 = (o: string) => { const k = /^(\d+) tens?(?: and (\d+) ones?)?$|^(\d+) ones?$/.exec(o); if (!k) throw new Error(o); return k[3] ? N0(k[3]) : 10 * N0(k[1]) + N0(k[2] ?? "0"); };
    const sumIs = (t: number) => exactlyOne((o) => N0(o) === t);
    // 10-1, 10-2: tens, and 10 more
    if ((m = /^Count the rods\. What is (\d+) \+ (\d+)\?$/.exec(q.question))) { expect(two()).toEqual([N0(m[1]), N0(m[2])]); return sumIs(N0(m[1]) + N0(m[2])); }
    if ((m = /^(\d+) tens? \+ (\d+) tens? = ___ tens$/.exec(q.question))) return sumIs(N0(m[1]) + N0(m[2]));
    if ((m = /^Which is the same as (\d+) \+ (\d+)\?$/.exec(q.question))) return exactlyOne((o) => val10(o) === N0(m![1]) + N0(m![2]));
    if ((m = /^Which sum is (\d+)\?$/.exec(q.question))) { for (const o of opts) expect(o).toMatch(/^\d+ \+ \d+$/); return exactlyOne((o) => sum(o) === N0(m![1])); }
    if (q.question === "The blocks show a number. Which number is 10 more?") { if (p10?.kind !== "blocks") throw new Error("no blocks"); return sumIs(10 * p10.tens + p10.ones + 10); }
    if ((m = /^In your head: what is 10 more than (\d+)\?$/.exec(q.question))) return sumIs(N0(m[1]) + 10);
    if ((m = /^What is 10 more than (\d+) tens? and (\d+) ones?\?$/.exec(q.question))) return sumIs(10 * N0(m[1]) + N0(m[2]) + 10);
    if ((m = /^(\w+) has 10 more (\w+) than (\w+)\. \1 has (\d+) \2\. How many \2 does \3 have\?$/.exec(q.question))) return sumIs(N0(m[4]) - 10);
    if ((m = /^Start at (\d+)\. Add 10 (two|three|four) times\. Which number do you get\?$/.exec(q.question))) return sumIs(N0(m[1]) + 10 * { two: 2, three: 3, four: 4 }[m[2]]!);
    // 10-3: the hundred chart (rows and columns worked out here)
    if ((m = /^Start at the shaded number\. Add (\d+) on the hundred chart\. Where do you land\?$/.exec(q.question))) {
      const s = hc().mark[0], b = N0(m[1]), [r, c] = rc(s), r2 = r + tdg(b), c2 = c + odg(b); expect(r2 <= 9 && c2 <= 9, q.question).toBe(true);
      return sumIs(10 * r2 + c2 + 1);
    }
    if ((m = /^On the hundred chart, which move adds (\d+)\?$/.exec(q.question))) return exactlyOne((o) => o.split(", ").reduce((a, part) => {
      const k = /^(\d+) (rows?|box(?:es)?) (down|up|right|left)$/.exec(part); if (!k) throw new Error(part); return a + N0(k[1]) * (k[2].startsWith("row") ? 10 : 1) * (k[3] === "up" || k[3] === "left" ? -1 : 1); }, 0) === N0(m![1]));
    if (/^Which (addition takes you|number do you add to go) from the shaded number to the box with the question mark\?$/.test(q.question)) {
      const ch = hc(), s = ch.mark[0], t = ch.ask!; expect(t).toBeGreaterThan(s);
      return q.question.startsWith("Which addition") ? exactlyOne((o) => ns(o)[0] === s && s + ns(o)[1] === t) : sumIs(t - s);
    }
    if ((m = /^Use the hundred chart: ___ \+ (\d+) = (\d+)\. Which number goes in the blank\?$/.exec(q.question))) { expect(hc().mark[0]).toBe(N0(m[2])); return sumIs(N0(m[2]) - N0(m[1])); }
    if ((m = /^Use the hundred chart: (\d+) \+ (\d+) = ___$/.exec(q.question))) { expect(hc().mark[0]).toBe(N0(m[1])); return sumIs(N0(m[1]) + N0(m[2])); }
    if ((m = /^Start at the shaded number\. Move (\d+) rows? down and (\d+) box(?:es)? to the right\. Which addition did you do\?$/.exec(q.question))) {
      const s = hc().mark[0]; expect(rc(s)[1] + N0(m[2]) <= 9 && rc(s)[0] + N0(m[1]) <= 9).toBe(true); return exactlyOne((o) => ns(o)[0] === s && ns(o)[1] === 10 * N0(m![1]) + N0(m![2]));
    }
    // sums, missing numbers and digits
    if ((m = /^(\d+) \+ (\d+) = ___$/.exec(q.question))) return sumIs(N0(m[1]) + N0(m[2]));
    if ((m = /^(\d+) \+ ___ = (\d+)$/.exec(q.question))) return sumIs(N0(m[2]) - N0(m[1]));
    if ((m = /^___ \+ (\d+) = (\d+)$/.exec(q.question))) return sumIs(N0(m[2]) - N0(m[1]));
    if ((m = /^What is (\d+) tens? more than (\d+)\?$/.exec(q.question))) return sumIs(10 * N0(m[1]) + N0(m[2]));
    if ((m = /^Which digit is missing\? (\d)___ \+ (\d+) = (\d+)$/.exec(q.question))) { for (const o of opts) expect(o).toMatch(/^\d$/); return exactlyOne((o) => N0(`${m![1]}${o}`) + N0(m![2]) === N0(m![3])); }
    if ((m = /^Which addition has a sum of (\d+)\?$/.exec(q.question))) { for (const o of opts) expect(o).toMatch(/^\d+ \+ \d+$/); return exactlyOne((o) => sum(o) === N0(m![1])); }
    if ((m = /^How many tens and ones make (\d+) \+ (\d+)\?$/.exec(q.question))) { for (const o of opts) expect(o).toMatch(/^\d+ tens? and \d ones?$/); return exactlyOne((o) => val10(o) === N0(m![1]) + N0(m![2])); }
    if (/^(?:Count the blocks\. How many tens and ones are there in all|Make a ten from 10 cubes\. How many tens and ones are there then)\?$/.test(q.question)) {
      const [a, b] = two(); if (q.question.startsWith("Make")) expect(odg(a) + odg(b)).toBeGreaterThanOrEqual(10);
      for (const o of opts) expect(o).toMatch(/^\d+ tens? and \d ones?$/); return exactlyOne((o) => val10(o) === a + b);
    }
    if ((m = /^(\w+) says (\d+) \+ (\d+) = (\d+)\. What did \1 forget\?$/.exec(q.question))) {
      const [a, b, said] = [N0(m[2]), N0(m[3]), N0(m[4])]; expect(odg(a) + odg(b)).toBeGreaterThanOrEqual(10); expect(said).toBe(a + b - 10);
      return exactlyOne((o) => o === "The new ten from the ones");
    }
    if (q.question === "Which sum is the greatest?") { const s = opts.map(sum); expect(new Set(s).size).toBe(4); return exactlyOne((o) => sum(o) === Math.max(...s)); }
    // 10-4: open number lines
    if (q.question === "Which addition sentence does the number line show?" && p10?.kind === "jumps") { const [s, b] = jl(); return exactlyOne((o) => holds(o) && ns(o)[0] === s && ns(o)[1] === b); }
    if ((m = /^What is (\d+) \+ (\d+)\? Use the jumps on the number line\.$/.exec(q.question))) { expect(jl()).toEqual([N0(m[1]), N0(m[2])]); return sumIs(N0(m[1]) + N0(m[2])); }
    if ((m = /^How do you add (\d+) on an open number line\?$/.exec(q.question))) return exactlyOne((o) => { const k = /^(\d+) jumps? of 10(?: and (\d+) of 1)?$/.exec(o)!; return 10 * N0(k[1]) + N0(k[2] ?? "0") === N0(m![1]); });
    if ((m = /^Start at (\d+)\. Make (\d+) jumps? of 10(?: and (\d+) jumps? of 1)?\. Where do you end\?$/.exec(q.question))) return sumIs(N0(m[1]) + 10 * N0(m[2]) + N0(m[3] ?? "0"));
    if ((m = /^On an open number line, you start at (\d+) and end at (\d+)\. You make 1 jump of 10\. How many jumps of 1 do you make\?$/.exec(q.question))) return sumIs(N0(m[2]) - N0(m[1]) - 10);
    if ((m = /^(\w+) adds (\d+) \+ (\d+) on an open number line with the jump of 10 first\. Where is \1 after the jump of 10\?$/.exec(q.question))) { expect(N0(m[3])).toBeGreaterThan(10); return sumIs(N0(m[2]) + 10); }
    if ((m = /^How many jumps of 10 add (\d+) on an open number line\?$/.exec(q.question))) return exactlyOne((o) => 10 * N0(o) === N0(m![1]));
    if ((m = /^An open number line starts at (\d+) and ends at (\d+)\. It has only jumps of 10\. How many jumps of 10 are there\?$/.exec(q.question))) return exactlyOne((o) => N0(m![1]) + 10 * N0(o) === N0(m![2]));
    if ((m = /^(\w+) starts at (\d+) on an open number line and makes jumps of 10 to reach (\d+)\. Which addition sentence did \1 show\?$/.exec(q.question)))
      return exactlyOne((o) => holds(o) && ns(o)[0] === N0(m![2]) && ns(o)[2] === N0(m![3]) && ns(o)[1] % 10 === 0);
    // 10-5 to 10-7: blocks
    if (q.question === "Count the blocks. What is the sum?") { const [a, b] = two(); return sumIs(a + b); }
    if (q.question === "Which addition do the blocks show?") { const [a, b] = two(); return exactlyOne((o) => ns(o)[0] === a && ns(o)[1] === b && ns(o).length === 2); }
    if ((m = /^Which blocks show the sum of (\d+) and (\d+)\?$/.exec(q.question))) {
      const blk = (o: string) => { const p = pics10[o]; if (p?.kind !== "blocks") throw new Error(o); const k = /^(\d+) rods?(?: and (\d+) cubes?)?$/.exec(o)!; expect([N0(k[1]), N0(k[2] ?? "0")], o).toEqual([p.tens, p.ones]); return 10 * p.tens + p.ones; };
      return exactlyOne((o) => blk(o) === N0(m![1]) + N0(m![2]));
    }
    if (q.question === "How many of the cubes on the right make a ten with the cubes on the left?") { two(); const p = p10 as { a: number[]; b: number[] }; expect(p.a[1] + p.b[1]).toBeGreaterThanOrEqual(10); return exactlyOne((o) => p.a[1] + N0(o) === 10); }
    if (q.question === "Make a ten from 10 cubes. How many rods are there then?") { const [a, b] = two(); expect(odg(a) + odg(b)).toBeGreaterThanOrEqual(10); return sumIs(tdg(a + b)); }
    if ((m = /^To add (\d+) \+ (\d+), add the tens first: (\d+) \+ (\d+) = ___$/.exec(q.question))) { expect([N0(m[3]), N0(m[4])]).toEqual([10 * tdg(N0(m[1])), 10 * tdg(N0(m[2]))]); return sumIs(N0(m[3]) + N0(m[4])); }
    if ((m = /^Add (\d+) \+ (\d+)\. The ones make (\d+): a new ten\. How many tens are there in all\?$/.exec(q.question))) {
      const [a, b] = [N0(m[1]), N0(m[2])]; expect(N0(m[3])).toBe(odg(a) + odg(b)); expect(N0(m[3])).toBeGreaterThanOrEqual(10); return sumIs(tdg(a + b));
    }
    // 10-6: break apart to make a ten
    if ((m = /^(\d+) \+ (\d+) = \1 \+ (\d+) \+ ___$/.exec(q.question))) { expect((N0(m[1]) + N0(m[3])) % 10).toBe(0); return exactlyOne((o) => N0(m![3]) + N0(o) === N0(m![2])); }
    if ((m = /^Add (\d+) \+ (\d+) by making a ten\. What do you add to \1 first\?$/.exec(q.question))) return exactlyOne((o) => N0(o) < N0(m![2]) && (N0(m![1]) + N0(o)) % 10 === 0);
    if ((m = /^Which shows (\d+) \+ (\d+) broken apart to make a ten\?$/.exec(q.question))) {
      const [a, b] = [N0(m[1]), N0(m[2])]; for (const o of opts) expect(ns(o)[0]).toBe(a);
      return exactlyOne((o) => { const [, p, r] = ns(o); return p + r === b && (a + p) % 10 === 0; });
    }
    if ((m = /^Break apart (\d+) to make a ten\. What is (\d+) \+ \1\?$/.exec(q.question))) return sumIs(N0(m[1]) + N0(m[2]));
    if ((m = /^(\d+) \+ (\d+): first add (\d+) to make (\d+)\. How many more do you add then\?$/.exec(q.question))) {
      expect(N0(m[1]) + N0(m[3])).toBe(N0(m[4])); expect(N0(m[4]) % 10).toBe(0); return exactlyOne((o) => N0(m![3]) + N0(o) === N0(m![2]));
    }
    if ((m = /^Which number goes in both blanks\? (\d+) \+ (\d+) = ___ and ___ \+ (\d+) = (\d+)$/.exec(q.question))) return exactlyOne((o) => N0(o) === N0(m![1]) + N0(m![2]) && N0(o) + N0(m![3]) === N0(m![4]));
    // 10-6 and 10-9: stories, and the addition sentence of a story (the blank stands for the missing number)
    if ((m = /^(\w+) has (\d+) (\w+)\. \1 gets (\d+) more\. How many \3 does \1 have now\?$/.exec(q.question))) return sumIs(N0(m[2]) + N0(m[4]));
    if ((m = /^(\w+) has (\d+) (\w+) in a box and (\d+) \3 in a bag\. How many \3 does \1 have in all\?$/.exec(q.question))) return sumIs(N0(m[2]) + N0(m[4]));
    if ((m = /^(\w+) has (\d+) more (\w+) than (\w+)\. \4 has (\d+) \3\. How many \3 does \1 have\?$/.exec(q.question))) return sumIs(N0(m[2]) + N0(m[5]));
    if ((m = /^(\w+) had some (\w+)\. \1 got (\d+) more\. Now \1 has (\d+) \2\. How many \2 did \1 have at first\?$/.exec(q.question))) return sumIs(N0(m[4]) - N0(m[3]));
    if ((m = /^(\w+) has (\d+) (\w+)\. \1 gets some more\. Now \1 has (\d+) \3\. How many \3 did \1 get\?$/.exec(q.question))) return sumIs(N0(m[4]) - N0(m[2]));
    if ((m = /^(\w+) has (\d+) (\w+), (\w+) has (\d+) and (\w+) has (\d+)\. How many \3 do they have in all\?$/.exec(q.question))) return sumIs(N0(m[2]) + N0(m[5]) + N0(m[7]));
    if ((m = /^(.+) Which addition sentence matches the story\?$/.exec(q.question))) {
      const st = m[1]; let k: RegExpExecArray | null, known: number[], u = 0;
      if ((k = /^(\w+) has (\d+) (\w+)\. \1 gets (\d+) more\.$/.exec(st)) || (k = /^(\w+) has (\d+) (\w+) in a box and (\d+) \3 in a bag\.$/.exec(st))) { known = [N0(k[2]), N0(k[4])]; u = known[0] + known[1]; }
      else if ((k = /^(\w+) has (\d+) more (\w+) than (\w+)\. \4 has (\d+) \3\.$/.exec(st))) { known = [N0(k[5]), N0(k[2])]; u = known[0] + known[1]; }
      else if ((k = /^(\w+) had some (\w+)\. \1 got (\d+) more\. Now \1 has (\d+) \2\.$/.exec(st))) { known = [N0(k[3]), N0(k[4])]; u = known[1] - known[0]; }
      else if ((k = /^(\w+) has (\d+) (\w+)\. \1 gets some more\. Now \1 has (\d+) \3\.$/.exec(st))) { known = [N0(k[2]), N0(k[4])]; u = known[1] - known[0]; }
      else known = [];
      // a story of an older Topic falls through to its own forms; the main loop flags a Topic 10 one
      if (known.length) {
      const same = (l: number[]) => [...l].sort((a, b) => a - b).join() === [...known].sort((a, b) => a - b).join();
      return exactlyOne((o) => o.includes("___") && !o.includes("−") && holds(o.replace("___", String(u))) && same(ns(o)));
      }
    }
  }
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
  if ((m = /^(\d+) \+ (\d+) makes (\d+)\. Which other sum makes \3\?$/.exec(q.question))) { const [a, b, s] = m.slice(1).map(N); expect(a + b).toBe(s); return exactlyOne((o) => { const [x, y] = nums(o); return x + y === s && x !== a && x !== b; }); }
  if ((m = /^(\d+) − (\d+) leaves (\d+)\. Which other subtraction leaves \3\?$/.exec(q.question))) { const [a, b, r] = m.slice(1).map(N); expect(a - b).toBe(r); return exactlyOne((o) => { const [x, y] = nums(o); return x - y === r && x !== a; }); }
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
  // ---- Lesson 5-3: an operation on both sides of = ----
  if ((m = /^Which number makes both sides the same\? (.+)$/.exec(q.question))) {
    const eq = m[1]; expect(eq.split(" = ").every((e) => /[+−]/.test(e))).toBe(true);
    return exactlyOne((o) => { const [l, r] = eq.replace("___", o).split(" = "); return side(l) === side(r); });
  }
  if ((m = /^Which makes the equation true\? (.+)$/.exec(q.question))) {
    const eq = m[1]; for (const o of opts) expect(o, eq).toMatch(/^\d+ [+−] \d+$/);
    return exactlyOne((o) => { const [l, r] = eq.replace("___", o).split(" = "); return side(l) === side(r); });
  }
  // ---- Topic 9: comparing two-digit numbers, every answer worked out again from the question's numbers and its picture ----
  {
    const p9 = q.pic as CountPic | undefined, pics9 = (q.optionPics ?? {}) as Record<string, CountPic>;
    const cmp9 = (x: number, r: string, y: number) => (/greater|>/.test(r) ? x > y : /less|</.test(r) ? x < y : x === y);
    const word9 = (w: string) => { const i = Array.from({ length: 121 }, (_, k) => k).find((k) => numberWord(k) === w); expect(i, w).toBeDefined(); return i!; };
    const blk9 = (p: CountPic) => { if (p.kind !== "blocks") throw new Error("no blocks"); return 10 * p.tens + p.ones; };
    const between9 = (a: number, b: number) => exactlyOne((o) => N(o) > a && N(o) < b);
    const list9 = (x: string) => x.split(", ").map(N);
    const val9 = (o: string) => { const k = /^(\d+) tens?(?: and (\d+) ones?)?$/.exec(o); if (!k) throw new Error(o); return 10 * N(k[1]) + N(k[2] ?? "0"); };
    const sorted9 = (l: number[], up: boolean) => l.every((x, i) => i === 0 || (up ? x > l[i - 1] : x < l[i - 1]));
    // 9-1: one or ten more or less
    if ((m = /^(\d+) − 10 = ___$/.exec(q.question))) return exactlyOne((o) => N(o) === N(m![1]) - 10);
    if ((m = /^(1|10) (more|less) than ___ is (\d+)\.$/.exec(q.question))) return exactlyOne((o) => N(o) + (m![2] === "more" ? 1 : -1) * N(m![1]) === N(m![3]));
    if ((m = /^What are 1 (more|less) and 10 \1 than (\d+)\?$/.exec(q.question))) { const n = N(m[2]), d = m[1] === "more" ? 1 : -1; return exactlyOne((o) => o === `${n + d} and ${n + 10 * d}`); }
    if ((m = /^(\w+) has (\d+) (\w+)\. (\w+) has 10 (more|fewer) \3 than \1\. How many \3 does \4 have\?$/.exec(q.question))) return exactlyOne((o) => N(o) === N(m![2]) + (m![5] === "more" ? 10 : -10));
    if ((m = /^Start at (\d+)\. Find 10 (more|less), then 1 (more|less)\. Which number do you get\?$/.exec(q.question))) return exactlyOne((o) => N(o) === N(m![1]) + (m![2] === "more" ? 10 : -10) + (m![3] === "more" ? 1 : -1));
    // 9-2: the hundred chart (row and column of each number worked out here)
    const at9 = (n: number) => [Math.floor((n - 1) / 10), (n - 1) % 10];
    if ((m = /^Start at the shaded number\. Move (\d+) rows? (down|up) and (\d+) box(?:es)? to the (right|left)\. Where do you land\?$/.exec(q.question))) {
      if (p9?.kind !== "chart" || p9.to !== 100) throw new Error("no hundred chart"); expect(p9.mark.length).toBe(1);
      const [r, c] = at9(p9.mark[0]), r2 = r + N(m[1]) * (m[2] === "down" ? 1 : -1), c2 = c + N(m[3]) * (m[4] === "right" ? 1 : -1);
      expect(r2 >= 0 && r2 <= 9 && c2 >= 0 && c2 <= 9, q.question).toBe(true);
      return exactlyOne((o) => N(o) === 10 * r2 + c2 + 1);
    }
    if ((m = /^On the hundred chart, which number is in the same column as (\d+)\?$/.exec(q.question))) { const n = N(m[1]); return exactlyOne((o) => N(o) !== n && N(o) >= 1 && N(o) <= 100 && at9(N(o))[1] === at9(n)[1]); }
    if (q.question === "Three boxes in one column are empty. Which numbers go in them?") {
      if (p9?.kind !== "chart") throw new Error("no chart"); const h = [...p9.hide].sort((a, b) => a - b);
      expect(h.length).toBe(3); expect(h.every((x) => at9(x)[1] === at9(h[0])[1])).toBe(true); expect(p9.hide.includes(h[0] - 10)).toBe(false);
      return exactlyOne((o) => o === h.join(", "));
    }
    if (q.question === "The shaded numbers make a pattern. Which number comes next in the pattern?") {
      if (p9?.kind !== "chart") throw new Error("no chart"); const l = [...p9.mark].sort((a, b) => a - b), d = l[1] - l[0], next = l[2] + d;
      expect(l[2] - l[1]).toBe(d); expect([9, 11]).toContain(d);
      for (const [x, y] of [[l[0], l[1]], [l[1], l[2]], [l[2], next]]) { expect(at9(y)[0]).toBe(at9(x)[0] + 1); expect(at9(y)[1]).toBe(at9(x)[1] + (d === 11 ? 1 : -1)); }
      return exactlyOne((o) => N(o) === next);
    }
    // 9-3: place value and words
    if ((m = /^Which number is the (greatest|least)\? (.+)$/.exec(q.question))) { const l = list9(m[2]); for (const o of opts) expect(l).toContain(N(o)); return exactlyOne((o) => N(o) === (m![1] === "greatest" ? Math.max(...l) : Math.min(...l))); }
    if ((m = /^Which number is greater than (\d+) but less than (\d+)\?$/.exec(q.question))) return between9(N(m[1]), N(m[2]));
    if ((m = /^Which digit makes this true\? (\d)?___(\d)? (?:is (greater|less) than|([<>])) (\d+)\.?$/.exec(q.question))) {
      const n = N(m[5]), r = m[3] ?? m[4]; for (const o of opts) expect(o).toMatch(/^\d$/);
      return exactlyOne((o) => (m![1] !== undefined || N(o) > 0) && cmp9(N(`${m![1] ?? o}${m![2] ?? o}`), r, n));
    }
    if ((m = /^Which number makes the sentence true\? (\d+) is (greater|less) than ___\.$/.exec(q.question))) return exactlyOne((o) => cmp9(N(m![1]), m![2], N(o)));
    if ((m = /^Which number makes it true\? (\d+) ([<>]) ___$/.exec(q.question))) return exactlyOne((o) => cmp9(N(m![1]), m![2], N(o)));
    if ((m = /^Which makes the sentence true\? (\d+) is equal to ___\.$/.exec(q.question))) return exactlyOne((o) => val9(o) === N(m![1]));
    if ((m = /^Which words make the sentence true\? (\d+) ___ (\d+)\.$/.exec(q.question))) {
      const a = N(m[1]), b = N(m[2]);
      return exactlyOne((o) => ({ "is greater than": a > b, "is less than": a < b, "is equal to": a === b, "is 10 more than": a === b + 10, "is 10 less than": a === b - 10 } as Record<string, boolean>)[o] ?? (() => { throw new Error(o); })());
    }
    if (q.question === "Which of these sentences is true?") return exactlyOne((o) => { const k = /^(\d+) is (greater than|less than|equal to) (\d+)\.$/.exec(o)!; return cmp9(N(k[1]), k[2], N(k[3])); });
    // 9-4: symbols, also with blocks
    if (/^(?:Count the blocks on each side\. )?Which comparison is true\?$/.test(q.question)) {
      if (p9) { if (p9.kind !== "blocks2") throw new Error("no blocks"); const two = [10 * p9.a[0] + p9.a[1], 10 * p9.b[0] + p9.b[1]].sort((a, b) => a - b);
        for (const o of opts) expect(nums(o).sort((a, b) => a - b)).toEqual(two); }
      return exactlyOne((o) => { const k = /^(\d+) ([<>=]) (\d+)$/.exec(o)!; return cmp9(N(k[1]), k[2], N(k[3])); });
    }
    if ((m = /^What does (\d+) ([<>]) (\d+) mean\?$/.exec(q.question))) { const want = `${m[1]} is ${m[2] === ">" ? "greater than" : "less than"} ${m[3]}.`; expect(cmp9(N(m[1]), m[2], N(m[3]))).toBe(true); return exactlyOne((o) => o === want); }
    if ((m = /^Which shows: ([a-z-]+) is (greater|less) than ([a-z-]+)\?$/.exec(q.question))) return exactlyOne((o) => o === `${word9(m![1])} ${m![2] === "greater" ? ">" : "<"} ${word9(m![3])}`);
    if ((m = /^Which number makes both true\? ___ > (\d+) and ___ < (\d+)$/.exec(q.question))) return between9(N(m[1]), N(m[2]));
    if ((m = /^Which blocks make this true\? ___ ([<>=]) (\d+)$/.exec(q.question))) return exactlyOne((o) => blk9(pics9[o]) === nums(o)[0] * 10 + nums(o)[1] && cmp9(blk9(pics9[o]), m![1], N(m![2])));
    // 9-5: stories and order
    if ((m = /^(\w+) has (\d+) (\w+)\. (\w+) has (more|fewer) \3 than \1\. How many \3 could \4 have\?$/.exec(q.question))) return exactlyOne((o) => cmp9(N(o), m![5] === "more" ? "greater" : "less", N(m![2])));
    if ((m = /^(\w+) has more (\w+) than (\w+) but fewer than (\w+)\. \3 has (\d+) \2 and \4 has (\d+)\. How many \2 could \1 have\?$/.exec(q.question))) return between9(N(m[5]), N(m[6]));
    if ((m = /^The dot shows (\w+)'s score\. (\w+) scored (more|fewer) points than \1\. What could \2's score be\?$/.exec(q.question))) {
      if (p9?.kind !== "line" || p9.dot === undefined) throw new Error("no dot"); const d = p9.dot; expect(d > p9.from && d < p9.to).toBe(true);
      return exactlyOne((o) => cmp9(N(o), m![3] === "more" ? "greater" : "less", d));
    }
    if ((m = /^(\w+) has (\d+) (\w+)\. (\w+) has 10 (more|fewer) than \1\. (\w+) has (\d+) and (\w+) has (\d+)\. Who has the (most|fewest) \3\?$/.exec(q.question))) {
      const has: Record<string, number> = { [m[1]]: N(m[2]), [m[4]]: N(m[2]) + (m[5] === "more" ? 10 : -10), [m[6]]: N(m[7]), [m[8]]: N(m[9])};
      const vs = Object.values(has), best = m[10] === "most" ? Math.max(...vs) : Math.min(...vs); expect(vs.filter((v) => v === best).length).toBe(1);
      return exactlyOne((o) => has[o] === best);
    }
    if ((m = /^Which list is in order from (least to greatest|greatest to least)\?$/.exec(q.question))) {
      const set = list9(q.answer).sort((a, b) => a - b).join(); for (const o of opts) expect(list9(o).sort((a, b) => a - b).join()).toBe(set);
      return exactlyOne((o) => sorted9(list9(o), m![1] === "least to greatest"));
    }
    if ((m = /^Put (\d+), (\d+), (\d+) and (\d+) in order from least to greatest\. Which number comes (second|third)\?$/.exec(q.question))) {
      const l = [N(m[1]), N(m[2]), N(m[3]), N(m[4])].sort((a, b) => a - b); return exactlyOne((o) => N(o) === l[m![5] === "second" ? 1 : 2]);
    }
    if ((m = /^These numbers are in order from (least to greatest|greatest to least): (.+)\. Which number can go in the blank\?$/.exec(q.question))) {
      const parts = m[2].split(", "), i = parts.indexOf("___"), up = m[1] === "least to greatest", given = parts.filter((x) => x !== "___").map(N);
      expect(i > 0 && i < parts.length - 1).toBe(true); expect(sorted9(given, up)).toBe(true);
      return exactlyOne((o) => sorted9(parts.map((x) => (x === "___" ? N(o) : N(x))), up));
    }
    // 9-6: clues (the clues fit one number only, worked out here from 10 to 99)
    if ((m = /^Guess my number\. (.+) What number am I\?$/.exec(q.question))) {
      const tests = m[1].split(/(?<=\.) /).map((c): ((x: number) => boolean) => { let k: RegExpExecArray | null;
        if ((k = /^I am greater than (\d+) and less than (\d+)\.$/.exec(c))) { const [a, b] = [N(k[1]), N(k[2])]; return (x) => x > a && x < b; }
        if ((k = /^I have (\d+) ones?\.$/.exec(c))) { const d = N(k[1]); return (x) => x % 10 === d; }
        if ((k = /^I have (\d+) tens?\.$/.exec(c))) { const d = N(k[1]); return (x) => Math.floor(x / 10) === d; }
        if ((k = /^My ones digit is (\d) more than my tens digit\.$/.exec(c))) { const d = N(k[1]); return (x) => x % 10 === Math.floor(x / 10) + d; }
        if (c === "My two digits are the same.") return (x) => x % 10 === Math.floor(x / 10);
        throw new Error(`a clue this test does not know: ${c}`); });
      const fit = (x: number) => tests.every((t) => t(x)), all = Array.from({ length: 90 }, (_, k) => k + 10).filter(fit);
      expect(all, q.question).toEqual([N(q.answer)]);
      return exactlyOne((o) => fit(N(o)));
    }
  }
  // ---- Topic 8: place value, every answer worked out again from the question's numbers and its picture ----
  const wn8 = (w: string) => { const i = Array.from({ length: 121 }, (_, k) => k).find((k) => numberWord(k) === w.toLowerCase()); expect(i, w).toBeDefined(); return i!; };
  const val8 = (o: string) => { let k: RegExpExecArray | null;
    if ((k = /^(\d+) tens? and (\d+) (ones?|tens?)$/.exec(o))) return 10 * N(k[1]) + (k[3].startsWith("ten") ? 10 : 1) * N(k[2]);
    if ((k = /^(\d+) (ones?|tens?)$/.exec(o))) return (k[2].startsWith("ten") ? 10 : 1) * N(k[1]);
    if ((k = /^(\d+) \+ (\d+)$/.exec(o))) return N(k[1]) + N(k[2]);
    throw new Error(`a way this test does not know: ${o}`); };
  const tensOnesOf = (o: string) => { const k = /^(\d+) tens? and (\d+) ones?$/.exec(o)!; return [N(k[1]), N(k[2])]; };
  const p8 = q.pic as CountPic | undefined, pics8 = (q.optionPics ?? {}) as Record<string, CountPic>;
  const blocksN = (p: CountPic) => { if (p.kind !== "blocks") throw new Error("no blocks"); return 10 * p.tens + p.ones; };
  if ((m = /^(\d+) is 1 ten and how many ones\?$/.exec(q.question))) return exactlyOne((o) => 10 + N(o) === N(m![1]));
  if ((m = /^1 ten and (\d+) ones? make which number\?$/.exec(q.question))) return exactlyOne((o) => N(o) === 10 + N(m![1]));
  if ((m = /^Group (\d+) ones into tens and ones\. What do you get\?$/.exec(q.question))) { const n = N(m[1]); return exactlyOne((o) => tensOnesOf(o).join() === [Math.floor(n / 10), n % 10].join()); }
  if ((m = /^Which is NOT (?:a way to make )?(\d+)\?$/.exec(q.question))) return exactlyOne((o) => val8(o) !== N(m![1]));
  if ((m = /^How do you write (\d+) in words\?$/.exec(q.question))) return exactlyOne((o) => o === numberWord(N(m![1])));
  if ((m = /^Which word names one more than ([a-z-]+)\?$/.exec(q.question))) return exactlyOne((o) => o === numberWord(wn8(m![1]) + 1));
  if ((m = /^Which blocks show ([a-z-]+)\?$/.exec(q.question))) return exactlyOne((o) => blocksN(pics8[o]) === wn8(m![1]));
  if ((m = /^The blocks show (\d+)\. How many more cubes make (\d+)\?$/.exec(q.question))) { expect(blocksN(p8!)).toBe(N(m[1])); return exactlyOne((o) => N(m![1]) + N(o) === N(m![2])); }
  if (q.question === "Take away the rod. What number do the cubes that are left show?") { const n = blocksN(p8!); expect(Math.floor(n / 10)).toBe(1); return exactlyOne((o) => N(o) === n - 10); }
  if ((m = /^The blocks show (\d+)\. Add (\d+) rods?(?: and (\d+) cubes?)?\. What number do the blocks show now\?$/.exec(q.question))) {
    expect(blocksN(p8!)).toBe(N(m[1])); return exactlyOne((o) => N(o) === N(m![1]) + 10 * N(m![2]) + N(m![3] ?? "0"));
  }
  if ((m = /^(\d+) tens? = ___$/.exec(q.question))) return exactlyOne((o) => N(o) === 10 * N(m![1]));
  if ((m = /^(\d+) = (\d+) tens? \+ ___ tens$/.exec(q.question))) return exactlyOne((o) => 10 * (N(m![2]) + N(o)) === N(m![1]));
  if ((m = /^(\w+) has (\d+) bags of 10 (\w+)\. (\w+) has (\d+) bags of 10 \3\. How many \3 do they have in all\?$/.exec(q.question))) return exactlyOne((o) => N(o) === 10 * (N(m![2]) + N(m![5])));
  if ((m = /^([A-Z][a-z -]+) is how many tens\?$/.exec(q.question))) return exactlyOne((o) => 10 * N(o) === wn8(m![1]));
  if ((m = /^Which word names (\d+) tens\?$/.exec(q.question))) return exactlyOne((o) => o === numberWord(10 * N(m![1])));
  if (q.question === "How many tens and ones do the blocks show?") { const n = blocksN(p8!); return exactlyOne((o) => tensOnesOf(o).join() === [Math.floor(n / 10), n % 10].join()); }
  if (q.question === "Which number sentence matches the blocks?") { if (p8!.kind !== "blocks") throw new Error("no blocks"); const t = p8!.tens, k = p8!.ones; return exactlyOne((o) => o === `${10 * t} + ${k} = ${10 * t + k}`); }
  if ((m = /^Which model shows (\d+) tens? and (\d+) ones?\?$/.exec(q.question))) return exactlyOne((o) => blocksN(pics8[o]) === 10 * N(m![1]) + N(m![2]));
  if (q.question === "Each full row is a ten. What number does the model show?") { if (p8!.kind !== "tenRows") throw new Error("no rows"); const n = p8!.n; return exactlyOne((o) => N(o) === n); }
  if (q.question === "How many more cubes make the next ten?") { const n = blocksN(p8!); return exactlyOne((o) => N(o) >= 1 && N(o) <= 9 && (n + N(o)) % 10 === 0); }
  if ((m = /^(?:The dot is on (\d+)\. )?Which ten is (\d+) closest to\?$/.exec(q.question))) {
    const n = N(m[2]); if (m[1]) { expect(N(m[1])).toBe(n); expect(p8!.kind === "line" && p8!.dot).toBe(n); }
    return exactlyOne((o) => N(o) % 10 === 0 && Math.abs(N(o) - n) < 5);
  }
  if ((m = /^Which number is closest to (\d+)\?$/.exec(q.question))) { const t = N(m[1]), best = Math.min(...opts.map((o) => Math.abs(N(o) - t))); return exactlyOne((o) => Math.abs(N(o) - t) === best); }
  if ((m = /^\w+ has (\d+) \w+\. About how many is that, to the nearest ten\?$/.exec(q.question))) { const n = N(m[1]); expect(n % 10).not.toBe(5); return exactlyOne((o) => N(o) % 10 === 0 && Math.abs(N(o) - n) < 5); }
  if ((m = /^(\d+) = ___ tens and (\d+) ones?$/.exec(q.question))) return exactlyOne((o) => 10 * N(o) + N(m![2]) === N(m![1]));
  if ((m = /^(\d+) \+ (\d+) = ___$/.exec(q.question))) return exactlyOne((o) => N(o) === N(m![1]) + N(m![2]));
  if ((m = /^Which is the same as (\d+) tens? and (\d+) ones?\?$/.exec(q.question))) return exactlyOne((o) => val8(o) === 10 * N(m![1]) + N(m![2]));
  if ((m = /^In (\d+), what is the value of the (\d)\?$/.exec(q.question))) {
    const n = N(m[1]), d = N(m[2]), t = Math.floor(n / 10), k = n % 10; expect(t).not.toBe(k); expect([t, k]).toContain(d);
    return exactlyOne((o) => N(o) === (d === t ? 10 * d : d));
  }
  if ((m = /^Which number has (\d) in the (tens|ones) place\?$/.exec(q.question))) { const d = N(m[1]); return exactlyOne((o) => (m![2] === "tens" ? Math.floor(N(o) / 10) : N(o) % 10) === d); }
  if ((m = /^In which number is the (\d) worth (\d+)\?$/.exec(q.question))) { const d = N(m[1]); expect(N(m[2])).toBe(10 * d); return exactlyOne((o) => Math.floor(N(o) / 10) === d); }
  if ((m = /^(?:Which is another way to make (\d+)\?|The blocks show a number\. Which is another way to make it\?)$/.exec(q.question))) {
    const n = m[1] ? N(m[1]) : blocksN(p8!); return exactlyOne((o) => val8(o) === n && tensOnesOf(o)[1] >= 10);
  }
  if ((m = /^(\d+) = (\d+) tens? and ___ ones$/.exec(q.question))) return exactlyOne((o) => 10 * N(m![2]) + N(o) === N(m![1]));
  if ((m = /^What number is (\d+) tens? and (\d+) ones\?$/.exec(q.question))) return exactlyOne((o) => N(o) === 10 * N(m![1]) + N(m![2]));
  if ((m = /^\w+ has (\d+) (\w+) and puts them in bags of 10\. (How many \2 are left over\?|How many bags can be filled\?)$/.exec(q.question))) {
    const n = N(m[1]); return exactlyOne((o) => N(o) === (m![3].startsWith("How many bags") ? Math.floor(n / 10) : n % 10));
  }
  if ((m = /^(\w+) has (\d+) bags of 10 (\w+) and (\d+) loose \3\. \1 puts 10 loose \3 in a new bag\. How many bags and loose \3 are there now\?$/.exec(q.question))) {
    const [a, b] = [N(m[2]), N(m[4])]; return exactlyOne((o) => { const k = /^(\d+) bags? and (\d+) loose \w+$/.exec(o)!; return N(k[1]) === a + 1 && N(k[2]) === b - 10; });
  }
  // ---- Topic 7: counting to 120, every answer worked out again from the question's numbers and its picture ----
  const STEP: Record<string, number> = { twos: 2, fives: 5, tens: 10 };
  const list = (t: string) => t.split(", ").map(N);
  const steps = (l: number[], d: number) => l.every((x, i) => i === 0 || x === l[i - 1] + d);
  const p7 = q.pic as CountPic | undefined;
  if ((m = /^Each (row|rod) has 10 (\w+)\. How many tens, and how many \2 in all\?$/.exec(q.question))) {
    const k = p7!.kind === "blocks" ? p7!.tens : p7!.kind === "tenRows" ? p7!.n / 10 : NaN; expect(Number.isInteger(k)).toBe(true);
    return exactlyOne((o) => o === `${k} ${k === 1 ? "ten" : "tens"}, ${10 * k}`);
  }
  if ((m = /^(\w+) has (\d+) bags\. Each bag holds 10 (\w+)\. How many \3 does \1 have\?$/.exec(q.question))) return exactlyOne((o) => N(o) === 10 * N(m![2]));
  if ((m = /^How many tens make (\d+)\?$/.exec(q.question))) return exactlyOne((o) => 10 * N(o) === N(m![1]));
  if ((m = /^Skip-count by (twos|fives|tens): ([\d, ]+), ___$/.exec(q.question))) { const l = list(m[2]), d = STEP[m[1]]; expect(steps(l, d)).toBe(true); return exactlyOne((o) => N(o) === l[l.length - 1] + d); }
  if ((m = /^Skip-count by (fives|tens)\. Which number is missing\? (.+)$/.exec(q.question))) {
    const parts = m[2].split(", "), i = parts.indexOf("___"), d = STEP[m[1]], l = parts.map((x, j) => (j === i ? N(parts[0] === "___" ? parts[1] : parts[0]) + (j - (i === 0 ? 1 : 0)) * d : N(x)));
    expect(steps(l, d)).toBe(true); return exactlyOne((o) => N(o) === l[i]);
  }
  if ((m = /^Start at (\d+)\. Skip-count by tens (\d+) times\. Which number do you say last\?$/.exec(q.question))) return exactlyOne((o) => N(o) === N(m![1]) + 10 * N(m![2]));
  if ((m = /^Count the (\w+) by (twos|fives|tens)\. How many \1 are there\?$/.exec(q.question))) { expect(p7!.kind === "skip" && p7!.size).toBe(STEP[m[2]]); return exactlyOne((o) => N(o) === countIn(p7!, m![1])); }
  if ((m = /^Which numbers count by (twos|fives|tens)\?$/.exec(q.question))) return exactlyOne((o) => steps(list(o), STEP[m![1]]));
  if ((m = /^Count up by one\. Which number comes after (\d+)\?$/.exec(q.question))) return exactlyOne((o) => N(o) === N(m![1]) + 1);
  if ((m = /^Which number comes between (\d+) and (\d+)\?$/.exec(q.question))) { expect(N(m[2])).toBe(N(m[1]) + 2); return exactlyOne((o) => N(o) === N(m![1]) + 1); }
  if ((m = /^Which number comes (\d+) after (\d+)\? Count up by ones\.$/.exec(q.question))) return exactlyOne((o) => N(o) === N(m![2]) + N(m![1]));
  if ((m = /^Count forward: (\d+), (\d+), ___, ___, ___\. Which numbers come next\?$/.exec(q.question))) { const b = N(m[2]); expect(b).toBe(N(m[1]) + 1); return exactlyOne((o) => o === `${b + 1}, ${b + 2}, ${b + 3}`); }
  if ((m = /^Count forward (\d+) from (\d+)\. Which number do you land on\?$/.exec(q.question))) return exactlyOne((o) => N(o) === N(m![2]) + N(m![1]));
  if (q.question === "Which list counts forward by ones?") return exactlyOne((o) => steps(list(o), 1));
  if (q.question === "What number do the rods and cubes show?") { expect(p7!.kind).toBe("blocks"); return exactlyOne((o) => N(o) === countIn(p7!, "cubes")); }
  if ((m = /^How many tens and ones are in (\d+)\?$/.exec(q.question))) { const n = N(m[1]);
    return exactlyOne((o) => { const k = /^(\d+) tens? and (\d+) ones?$/.exec(o)!; return N(k[1]) === Math.floor(n / 10) && N(k[2]) === n % 10; }); }
  if ((m = /^What number has (\d+) tens? and (\d+) ones?\?$/.exec(q.question))) return exactlyOne((o) => N(o) === 10 * N(m![1]) + N(m![2]));
  if ((m = /^Which number is (one|ten) (more|less) than (\d+)\?$/.exec(q.question))) { const d = (m[1] === "one" ? 1 : 10) * (m[2] === "more" ? 1 : -1); return exactlyOne((o) => N(o) === N(m![3]) + d); }
  if ((m = /^Ten more than ___ is (\d+)\.$/.exec(q.question))) return exactlyOne((o) => N(o) + 10 === N(m![1]));
  if ((m = /^Start at (\d+)\. Find ten more, then one more\. Which number do you get\?$/.exec(q.question))) return exactlyOne((o) => N(o) === N(m![1]) + 11);
  if (p7?.kind === "chart" && p7.from) {
    const { hide, mark, ask, from, to } = p7, all = Array.from({ length: to! - from + 1 }, (_, i) => from + i), seen = all.filter((x) => !hide.includes(x) && x !== ask);
    if ((m = /^Start at the shaded number\. Count on (\d+)\. Which number do you land on\?$/.exec(q.question))) { expect([mark.length, ask]).toEqual([1, undefined]); return exactlyOne((o) => N(o) === mark[0] + N(m![1])); }
    if ((m = /^Start at the shaded number\. Count on by tens (\d+) times\. Which number do you land on\?$/.exec(q.question))) { expect(mark).toHaveLength(1); return exactlyOne((o) => N(o) === mark[0] + 10 * N(m![1])); }
    if (q.question === "How many do you count on from the shaded number to the box with the question mark?") { expect(mark).toHaveLength(1); return exactlyOne((o) => mark[0] + N(o) === ask); }
    if (q.question === "Use the number you can see. Which number goes in the box with the question mark?") { expect(seen).toHaveLength(1); expect(hide).toHaveLength(all.length - 2); return exactlyOne((o) => N(o) === ask); }
    if (q.question === "Two boxes are empty. Which numbers go in them?") { expect(hide).toHaveLength(2); return exactlyOne((o) => o === hide.join(", ")); }
    throw new Error(`a chart question this test does not know: ${q.question}`);
  }
  if ((m = /^What is the rule\? ([\d, ]+)$/.exec(q.question))) { const l = list(m[1]), d = l[1] - l[0]; expect(steps(l, d)).toBe(true); return exactlyOne((o) => o === `count up by ${d}`); }
  if ((m = /^Count up by (\d+): ___, ([\d, ]+)$/.exec(q.question))) { const l = list(m[2]), d = N(m[1]); expect(steps(l, d)).toBe(true); return exactlyOne((o) => N(o) === l[0] - d); }
  if ((m = /^Count up by (\d+): (\d+), ___, (\d+), ___$/.exec(q.question))) { const d = N(m[1]), a = N(m[2]); expect(N(m[3])).toBe(a + 2 * d); return exactlyOne((o) => o === `${a + d}, ${a + 3 * d}`); }
  if ((m = /^The numbers count up by the same step\. Which numbers are missing\? (.+)$/.exec(q.question))) {
    const parts = m[1].split(", "), i = parts.findIndex((x, j) => x !== "___" && parts[j + 1] !== undefined && parts[j + 1] !== "___");
    expect(i, q.question).toBeGreaterThanOrEqual(0);
    const d = N(parts[i + 1]) - N(parts[i]), l = parts.map((_, j) => N(parts[i]) + (j - i) * d);
    parts.forEach((x, j) => { if (x !== "___") expect(N(x)).toBe(l[j]); });
    return exactlyOne((o) => o === parts.flatMap((x, j) => (x === "___" ? [l[j]] : [])).join(", "));
  }
  if ((m = /^Which list counts up by (\d+)\?$/.exec(q.question))) return exactlyOne((o) => steps(list(o), N(m![1])));
  if (q.question === "The number line counts by ones. Which number goes in the box?") {
    if (p7!.kind !== "line") throw new Error("no number line"); expect(p7.labels.length).toBeGreaterThanOrEqual(1); return exactlyOne((o) => N(o) === p7.box);
  }
  if ((m = /^Start at (\d+)\. Follow the jumps\. Which number goes in the box\?$/.exec(q.question))) {
    if (p7!.kind !== "jumps") throw new Error("no jumps"); expect(p7.start).toBe(N(m[1])); return exactlyOne((o) => N(o) === p7.start + p7.steps.reduce((a, k) => a + k, 0));
  }
  if ((m = /^Which jumps go from (\d+) to (\d+) on an open number line\?$/.exec(q.question))) {
    return exactlyOne((o) => { const k = /^(\d+) jumps? of 10 and (\d+) jumps? of 1$/.exec(o)!; return N(m![1]) + 10 * N(k[1]) + N(k[2]) === N(m![2]) && N(k[2]) < 10; });
  }
  if ((m = /^Some rows are full and some are not\. How many (\w+) are there\?$/.exec(q.question))) {
    if (p7!.kind !== "tenRows" || !p7.counts) throw new Error("no rows"); expect(p7.counts.some((k) => k < 10)).toBe(true); return exactlyOne((o) => N(o) === countIn(p7, m![1]));
  }
  if ((m = /^How do you write (.+)\?$/.exec(q.question))) { const n = Array.from({ length: 121 }, (_, i) => i).find((i) => numberWord(i) === m![1]); expect(n, m[1]).toBeDefined(); return exactlyOne((o) => N(o) === n); }
  if ((m = /^(\w+) has (\d+) bags of 10 (\w+?)s and (\d+) more \3s?\. How many \3s does \1 have\?$/.exec(q.question))) return exactlyOne((o) => N(o) === 10 * N(m![2]) + N(m![4]));
  if ((m = /^(\w+) skip-counts by (twos|fives|tens), starting at (\d+): ([\d, ]+), … Which of these numbers will \1 say\?$/.exec(q.question))) {
    const d = STEP[m[2]], s0 = N(m[3]), l = list(m[4]); expect([l[0], steps(l, d)]).toEqual([s0, true]); return exactlyOne((o) => N(o) >= s0 && (N(o) - s0) % d === 0);
  }
  // ---- Topic 6: data (tally charts, picture graphs, tables), every answer worked out again from the data ----
  type Rows = [string, number][];
  const KIND = new Map<string, string>(Object.entries(NOUN).flatMap(([t, [one, many]]) => [[one, t], [many, t]] as [string, string][]));
  const rowsOf = (p: CountPic): Rows => { if (p.kind === "graph" || p.kind === "tally") return p.rows; throw new Error(`no data in ${p.kind}`); };
  const nOf = (rows: Rows, word: string) => { const r = rows.find(([t]) => t === KIND.get(word)); expect(r, word).toBeDefined(); return r![1]; };
  const sumRows = (rows: Rows) => rows.reduce((a, [, n]) => a + n, 0);
  const said = (label: string): Rows => [...label.matchAll(/(\d+) (\w+)/g)].map((x) => [KIND.get(x[2])!, N(x[1])]);
  const same = (a: Rows, b: Rows) => JSON.stringify(a) === JSON.stringify(b);
  const pics6 = (q.optionPics ?? {}) as Record<string, CountPic>;
  if ((m = /^The (tally chart|picture graph) shows which thing each child chose\. (.+)$/.exec(q.question))) {
    const p = q.pic!, rows = rowsOf(p), ask = m[2], hidden = p.kind === "tally" ? p.hide : undefined;
    expect(p.kind).toBe(m[1] === "tally chart" ? "tally" : "graph");
    expect(new Set(rows.map(([, n]) => n)).size).toBe(3);
    expect(sumRows(rows)).toBeLessThanOrEqual(20);
    if (hidden === undefined || !/rubbed out/.test(ask)) expect(hidden).toBeUndefined();
    let k: RegExpExecArray | null;
    if ((k = /^How many children chose (\w+)\?$/.exec(ask))) return exactlyOne((o) => N(o) === nOf(rows, k![1]));
    if (ask === "How many children are there in all?") return exactlyOne((o) => N(o) === sumRows(rows));
    if ((k = /^How many children chose (\w+) or (\w+)\?$/.exec(ask))) return exactlyOne((o) => N(o) === nOf(rows, k![1]) + nOf(rows, k![2]));
    if ((k = /^How many more children chose (\w+) than (\w+)\?$/.exec(ask))) { const d = nOf(rows, k[1]) - nOf(rows, k[2]); expect(d).toBeGreaterThan(0); return exactlyOne((o) => N(o) === d); }
    if ((k = /^How many fewer children chose (\w+) than (\w+)\?$/.exec(ask))) { const d = nOf(rows, k[2]) - nOf(rows, k[1]); expect(d).toBeGreaterThan(0); return exactlyOne((o) => N(o) === d); }
    if ((k = /^How many children did not choose (\w+)\?$/.exec(ask))) return exactlyOne((o) => N(o) === sumRows(rows) - nOf(rows, k![1]));
    if ((k = /^Which did the (most|fewest) children choose\?$/.exec(ask))) {
      const best = [...rows].sort((x, y) => (k![1] === "most" ? y[1] - x[1] : x[1] - y[1]))[0][0];
      return exactlyOne((o) => KIND.get(o.toLowerCase()) === best);
    }
    if ((k = /^How many more children would have to choose (\w+) to make as many as (\w+)\?$/.exec(ask))) { const d = nOf(rows, k[2]) - nOf(rows, k[1]); expect(d).toBeGreaterThan(0); return exactlyOne((o) => N(o) === d); }
    if ((k = /^Then (\d+) more (?:child chooses|children choose) (\w+)\. Which do the most children choose now\?$/.exec(ask))) {
      const now = rows.map(([t, n]) => [t, t === KIND.get(k![2]) ? n + N(k![1]) : n] as [string, number]), top = Math.max(...now.map(([, n]) => n));
      expect(now.filter(([, n]) => n === top)).toHaveLength(1);
      return exactlyOne((o) => now.find(([t]) => t === KIND.get(o.toLowerCase()))?.[1] === top);
    }
    if ((k = /^How many more children chose (\w+) and (\w+) together than (\w+)\?$/.exec(ask))) { const d = nOf(rows, k[1]) + nOf(rows, k[2]) - nOf(rows, k[3]); expect(d).toBeGreaterThan(0); return exactlyOne((o) => N(o) === d); }
    if ((k = /^(\d+) children chose in all, but the marks for (\w+) are rubbed out\. How many children chose (\w+)\?$/.exec(ask))) {
      expect([k[2], N(k[1])]).toEqual([k[3], sumRows(rows)]);
      expect(rows[hidden!][0]).toBe(KIND.get(k[2]));
      const seen = sumRows(rows.filter((_, j) => j !== hidden));
      return exactlyOne((o) => N(o) === N(k![1]) - seen);
    }
    throw new Error(`a data question this test does not know: ${ask}`);
  }
  if ((m = /^Which sentence about the (tally chart|picture graph) is true\?$/.exec(q.question))) {
    const rows = rowsOf(q.pic!);
    const truth = (o: string) => { let k: RegExpExecArray | null;
      if ((k = /^(\d+) more (?:child|children) chose (\w+) than (\w+)\.$/.exec(o))) return nOf(rows, k[2]) - nOf(rows, k[3]) === N(k[1]);
      if ((k = /^The same number of children chose (\w+) and (\w+)\.$/.exec(o))) return nOf(rows, k[1]) === nOf(rows, k[2]);
      if ((k = /^(\d+) children chose in all\.$/.exec(o))) return sumRows(rows) === N(k[1]);
      throw new Error(`a sentence this test does not know: ${o}`); };
    return exactlyOne(truth);
  }
  if ((m = /^Make a picture graph of the things on the card\. How many pictures go in the (\w+) row\?$/.exec(q.question))) {
    const g = q.pic!; if (g.kind !== "group") throw new Error("no card");
    return exactlyOne((o) => N(o) === g.rows.flat().filter((x) => x === KIND.get(m![1])).length);
  }
  if ((m = /^Which tally marks show (\d+)\?$/.exec(q.question))) {
    for (const o of opts) { const p = pics6[o]; expect(p.kind).toBe("tally"); expect(rowsOf(p)[0][1]).toBe(N(o)); }
    return exactlyOne((o) => N(o) === N(m![1]));
  }
  const pickData = /^(?:Which (tally chart|picture graph) shows the things on the card\?|.+ Which (tally chart|picture graph) is correct\?|Which (tally chart|picture graph) shows the same data as the (?:tally chart|picture graph)\?|Which (table) shows the same numbers as the (?:tally chart|picture graph)\?)$/.exec(q.question);
  if (pickData) {
    const want = pickData.slice(1).find(Boolean)!, kind = want === "picture graph" ? "graph" : "tally";
    for (const o of opts) { const p = pics6[o]; expect(p.kind, o).toBe(kind); expect(p.kind === "tally" && !!p.numbers, o).toBe(want === "table"); expect(same(rowsOf(p), said(o)), o).toBe(true); }
    let truth: Rows, k: RegExpExecArray | null;
    const rel = (base: number, d: string, dir: string) => (dir === "more" ? base + N(d) : base - N(d));
    if (/shows the things on the card\?$/.test(q.question)) { const g = q.pic!; if (g.kind !== "group") throw new Error("no card"); truth = said(q.answer).map(([t]) => [t, g.rows.flat().filter((x) => x === t).length]); expect(sumRows(truth)).toBe(g.rows.flat().length); }
    else if (/(?:same data|same numbers) as the/.test(q.question)) truth = rowsOf(q.pic!);
    else if ((k = /^\w+ asked the class which thing each child likes best: (.+)\. Which/.exec(q.question))) truth = [...k[1].matchAll(/(\d+) chose (\w+)/g)].map((x) => [KIND.get(x[2])!, N(x[1])]);
    else if ((k = /^(\d+) children chose (\w+) and (\d+) chose (\w+)\. (\d+) (more|fewer) chose (\w+) than (\w+)\. Which/.exec(q.question))) {
      expect(k[8]).toBe(k[2]); truth = [[KIND.get(k[2])!, N(k[1])], [KIND.get(k[7])!, rel(N(k[1]), k[5], k[6])], [KIND.get(k[4])!, N(k[3])]];
    } else if ((k = /^(\d+) children chose (\w+)\. (\d+) (more|fewer) chose (\w+) than (\w+)\. (\d+) (more|fewer) chose (\w+) than (\w+)\. Which/.exec(q.question))) {
      expect([k[6], k[10]]).toEqual([k[2], k[5]]); const b = rel(N(k[1]), k[3], k[4]); truth = [[KIND.get(k[2])!, N(k[1])], [KIND.get(k[5])!, b], [KIND.get(k[9])!, rel(b, k[7], k[8])]];
    } else if ((k = /^(\d+) children chose in all: (\d+) chose (\w+) and (\d+) chose (\w+); the rest chose (\w+)\. Which/.exec(q.question)))
      truth = [[KIND.get(k[3])!, N(k[2])], [KIND.get(k[5])!, N(k[4])], [KIND.get(k[6])!, N(k[1]) - N(k[2]) - N(k[4])]];
    else throw new Error(`a chart question this test does not know: ${q.question}`);
    return exactlyOne((o) => same(said(o), truth));
  }
  return false;
}

/** The heavy check runs on the newest Topic only (owner, 2 Dec 2026: "check only the new topics, not the whole of Grade 1
 * every time"). MATH_ALL=1 checks every chapter (before a merge); G1_TOPIC=<n> one other Topic. */
const NEWEST = String(Math.max(...G1.map((c) => Number(c.id.slice(3).split(".")[0]))));
const TOPIC = process.env.MATH_ALL ? "" : (process.env.G1_TOPIC ?? NEWEST);
const RUNS = Number(process.env.G1_RUNS ?? 2000);
const CHECKED = G1.filter((c) => c.id.startsWith(`g1-${TOPIC}${TOPIC ? "." : ""}`));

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
    for (const c of CHECKED) {
      const all: Question[][] = [];
      const rnd = seeded(2026);
      // the introduction never answers a question: no sum or difference written in it is in a question or an answer
      const exprs = [...c.intro.map((p) => p.text).join(" ").matchAll(/(\d+) ([+−]) (\d+)/g)].map((x) => x[0]);
      for (let k = 0; k < RUNS; k++) {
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
          if (!checkG1(q)) { expect(/^g1-1[0-6]\./.test(c.id), `a Topic 10 to 16 question this test does not know: ${q.question}`).toBe(false); check(q); }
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
