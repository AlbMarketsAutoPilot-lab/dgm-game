// Math mode M9, Grade 2 Topic 10 (split from src/math/g2.ts, audit T2: one file per Topic).
// ==== Topic 10: Add Within 1,000 Using Models and Strategies. Grade 1 Topic 16 counts by hundreds and Grade 2 Topic 9
// counts on by tens and hundreds ("Start at 426. Count forward 3 tens, then 2 hundreds"); Topics 3 and 4 add two-digit
// numbers with open number lines, blocks, breaking apart, partial sums and columns. Topic 10 goes further (Common Core
// 2.NBT.B.7, 2.NBT.B.8, 2.NBT.B.9): 10 and 100 added as equations (across a hundred, the number added or the start to
// find, a hundred and some tens at once), open number lines with three-digit jumps (a jump or a stop to find, the next
// hundred first, a whole hundred and a little back), two three-digit numbers in blocks on a place-value mat (without a
// trade, with a trade of cubes, of rods or both, which addition needs a trade), breaking apart a three-digit number,
// expanded form of both numbers (a part of 10 tens or more), column additions with a new ten and a new hundred, three
// numbers, Grade 2's own three-digit stories (one and two steps), missing parts counted on, sentences for stories,
// blocks and number lines, and balanced equations to 1,000 ====
import { cap, ex, type GkChapter, int, NAMES, type Opt, pick, pickOne, type Rnd, shuffled, six } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import { numQ, textQ } from "../g1";
import type { CountPic } from "../../render/art-count";
import { C, checked, ev, fillIn, holds, M, nq9, num9, open, re9, sides } from "./shared";
import { blocks9, exp9, fl9, h9, H9, o9, On9, pl9, t9, Tn9 } from "./t09";

export const D10 = (n: number): [number, number, number] => [h9(n), t9(n), o9(n)];
/** Whether adding a and b makes a new ten (the ones make 10 or more) and a new hundred (the tens, with that ten). */
export const reg10 = (a: number, b: number) => { const co = o9(a) + o9(b) >= 10; return { co, ct: t9(a) + t9(b) + (co ? 1 : 0) >= 10 }; };
const sum10 = (l: number[]) => l.reduce((x, y) => x + y, 0);
export const numsOf10 = (s: string) => (s.match(/\d+/g) ?? []).map(Number);
/** a (hundreds from aH) and b (hundreds from bH; 0 for a two-digit b), every other digit 1 to 9, with the trades asked. */
function pair10(rnd: Rnd, co: boolean, ct: boolean, aH: [number, number] = [2, 6], bH: [number, number] = [1, 3], max = 999): [number, number] {
  return re9(() => {
    const a = 100 * int(rnd, ...aH) + 10 * int(rnd, 1, 9) + int(rnd, 1, 9), b = 100 * int(rnd, ...bH) + 10 * int(rnd, 1, 9) + int(rnd, 1, 9), r = reg10(a, b);
    return r.co === co && r.ct === ct && a + b <= max && a !== b ? ([a, b] as [number, number]) : undefined;
  });
}
/** "Ones: 6 + 8 = 14, a new ten and 4 ones. Tens: 1 + 4 + 5 = 10, a new hundred and 0 tens. Hundreds: 1 + 2 + 3 = 6." */
function why10(a: number, b: number): string {
  const o = o9(a) + o9(b), co = o >= 10 ? 1 : 0, t = t9(a) + t9(b) + co, ct = t >= 10 ? 1 : 0, hs = [ct, h9(a), h9(b)].filter((x) => x > 0);
  return `Ones: ${o9(a)} + ${o9(b)} = ${o}${co ? `, a new ten and ${On9(o - 10)}` : ""}. Tens: ${co ? "1 + " : ""}${t9(a)} + ${t9(b)} = ${t}${ct ? `, a new hundred and ${Tn9(t - 10)}` : ""}. Hundreds: ${hs.join(" + ")}${hs.length > 1 ? ` = ${h9(a) + h9(b) + ct}` : ""}. So ${a + b}.`;
}
/** The usual mistakes in a sum: a new ten or a new hundred left out (or one made where there is none). */
function sumMist10(a: number, b: number): [number, string][] {
  const s = a + b, { co, ct } = reg10(a, b), l: [number, string][] = [];
  if (co && ct) l.push([s - 110, "Both new places are left out: 10 ones make a new ten, and 10 tens make a new hundred."]);
  if (co) l.push([s - 10, `The ones make ${o9(a) + o9(b)}: that is a new ten. Add it to the tens.`]);
  if (ct) l.push([s - 100, `The tens make ${t9(a) + t9(b) + (co ? 1 : 0)} tens: that is a new hundred. Add it to the hundreds.`]);
  if (!co) l.push([s + 10, `There is no new ten: the ones make only ${o9(a) + o9(b)}.`]);
  if (!ct) l.push([s + 100, `There is no new hundred: the tens make only ${t9(a) + t9(b) + (co ? 1 : 0)} tens.`]);
  return l;
}
/** A sum to find, with its usual mistakes first. */
const sumQ10 = (level: Level, question: string, a: number, b: number, more: [number, string][] = [], extra: Partial<Question> = {}) =>
  nq9(level, question, a + b, [...more.map(([x, t]): [number, string] => [x, `${t} ${why10(a, b)}`]), ...sumMist10(a, b).map(([x, t]): [number, string] => [x, `${t} ${why10(a, b)}`])], `${a + b}. ${why10(a, b)}`, extra);
/** An equation to 1,000 with one blank, worked out and checked (as eqQ). */
function eq10(rnd: Rnd, level: Level, eq: string, mist: [number, string][], how: string, pre = "", hi = 1000): Question {
  // the blank's side: the other side's value minus the numbers next to the blank (every sign is +)
  const [l, r] = eq.split(" = "), [bs, os] = l.includes("___") ? [l, r] : [r, l], n = ev(os) - sum10(numsOf10(bs));
  if (n < 0 || n > hi || !holds(fillIn(eq, n)) || eq.includes(M)) throw new Error(`eq10: ${eq}`);
  const f = (o: number) => fillIn(eq, o), big = (o: number) => f(o).split(" = ").some((x) => ev(x) > 1000), cands = [...mist, ...shuffled(rnd, [n + 10, n - 10, n + 1, n - 1, n + 100, n - 100]).map((o): [number, string] => [o, "Check it:"])];
  return numQ(level, pre ? `${pre} ${eq}` : eq, n, cands.filter(([o]) => o >= 0 && o <= hi && !big(o)).map(([o, t]) => [o, `${t} ${sides(f(o))}`]), `${n}. ${how ? `${how} ` : ""}${checked(f(n))}`, { shuffle: true }, hi);
}
const pl2 = (a: number, b: number): CountPic => ({ kind: "place2", a: D10(a), b: D10(b) });
const steps10 = (b: number) => [100 * h9(b), 10 * t9(b), o9(b)].filter((x) => x > 0);
/** Count on from a by the hundreds, the tens and the ones of x: "Count on from 287: 487, 527, then 532." */
const countOn10 = (a: number, x: number) => { const st = steps10(x), stops = st.map((_, i) => a + sum10(st.slice(0, i + 1))); return `Count on from ${a}: ${stops.length > 1 ? `${stops.slice(0, -1).join(", ")}, then ${stops[stops.length - 1]}` : stops[0]}, so ${x}.`; };

// ---- 10-1: adding 10 and 100 ----
/** "463 + 100 = ___" */
function plus100_10(rnd: Rnd, level: Level): Question {
  const a = num9(rnd, 210, 889, (x) => o9(x) > 0 && t9(x) > 0), r = a + 100, why = `100 is 1 hundred: the hundreds digit goes up by 1, from ${h9(a)} to ${h9(r)}. The tens and the ones stay.`;
  return nq9(level, `${a} + 100 = ___`, r, [[a + 10, `${a + 10} adds only 1 ten. ${why}`], [a + 1, `${a + 1} adds only 1 one. ${why}`], [a + 200, `${a + 200} adds 2 hundreds. ${why}`], [a + 110, `${a + 110} adds 1 hundred and 1 ten. ${why}`]], `${r}. ${why}`);
}
/** "463 + 10 = ___" (`cross`: 9 tens, so a new hundred). */
function plus10_10(rnd: Rnd, level: Level, cross: boolean): Question {
  const a = cross ? 100 * int(rnd, 2, 8) + 90 + int(rnd, 1, 9) : num9(rnd, 210, 989, (x) => o9(x) > 0 && t9(x) >= 1 && t9(x) <= 8), r = a + 10;
  const why = cross ? `9 tens and 1 more ten make 10 tens, a new hundred: the hundreds digit goes up from ${h9(a)} to ${h9(r)} and the tens digit becomes 0. The ones stay ${o9(a)}.` : `10 is 1 ten: the tens digit goes up by 1, from ${t9(a)} to ${t9(r)}. The hundreds and the ones stay.`;
  const c: [number, string][] = cross ? [[r - 100, `10 tens make a new hundred: the hundreds digit goes up too. ${why}`], [a + 100, `${a + 100} adds 1 hundred, not 1 ten. ${why}`], [a + 1, `${a + 1} adds only 1 one. ${why}`], [r + 10, `${r + 10} adds 2 tens. ${why}`]]
    : [[a + 100, `${a + 100} adds 1 hundred, not 1 ten. ${why}`], [a + 1, `${a + 1} adds only 1 one. ${why}`], [a + 20, `${a + 20} adds 2 tens. ${why}`], [a + 11, `${a + 11} adds 1 ten and 1 one. ${why}`]];
  return nq9(level, `${a} + 10 = ___`, r, c, `${r}. ${why}`);
}
/** "346 + ___ = 646" (some tens or some hundreds). */
function missAdd10(rnd: Rnd, level: Level): Question {
  const hund = rnd() < 0.5, k = int(rnd, 2, 5), d = (hund ? 100 : 10) * k;
  const a = num9(rnd, 210, 989 - d, (x) => o9(x) > 0 && t9(x) > 0 && (hund || t9(x) + k <= 9)), b = a + d;
  const how = hund ? `From ${a} to ${b} only the hundreds digit changes, from ${h9(a)} to ${h9(b)}: ${H9(k)} more, ${d}.` : `From ${a} to ${b} only the tens digit changes, from ${t9(a)} to ${t9(b)}: ${Tn9(k)} more, ${d}.`;
  return eq10(rnd, level, `${a} + ___ = ${b}`, [[k, `${k} is how much the digit changes, but the digit is ${hund ? "hundreds" : "tens"}.`], [hund ? 10 * k : 100 * k, `Look again at which digit changes: it is the ${hund ? "hundreds" : "tens"} digit.`], [b, `${b} is the total; the blank is the number added.`]], how);
}
/** "___ + 10 = 403" (the start: 10 back across a hundred). */
function start10(rnd: Rnd, level: Level): Question {
  const b = 100 * int(rnd, 3, 9) + int(rnd, 1, 9), r = b - 10, why = `Go back 10 from ${b}: there are 0 tens, so 1 hundred becomes 10 tens and 1 ten goes: ${r}. Check: ${r} + 10 = ${b}.`;
  return nq9(level, `___ + 10 = ${b}`, r, [[b + 10, `That adds 10 again; the start is 10 less than ${b}. ${why}`], [b - 100, `That takes away 100, not 10. ${why}`], [b + 90, `Going back past 0 tens, the hundreds digit goes down too. ${why}`], [b - 1, `That takes away 1, not 10. ${why}`]], `${r}. ${why}`);
}
/** "486 + 130 = ___" (a hundred or more and some tens; the tens pass 9). */
function plusHT10(rnd: Rnd, level: Level): Question {
  return re9(() => {
    const j = int(rnd, 1, 3), k = int(rnd, 2, 8), a = num9(rnd, 210, 890, (x) => o9(x) > 0 && t9(x) + k >= 10), r = a + 100 * j + 10 * k;
    if (r > 999 || j === k) return undefined;
    const why = `${100 * j + 10 * k} is ${H9(j)} and ${Tn9(k)}. ${cap(H9(j))} more: ${a + 100 * j}. ${cap(Tn9(k))} more: the tens pass 9, so a new hundred comes: ${r}.`;
    return nq9(level, `${a} + ${100 * j + 10 * k} = ___`, r, [[r - 100, `The tens make more than 9 tens: that is a new hundred. ${why}`], [a + 10 * j + 100 * k, `That swaps the hundreds and the tens. ${why}`], [a + 100 * j, `The ${Tn9(k)} are left out. ${why}`], [r + 10, `Count the tens again. ${why}`]], `${r}. ${why}`);
  });
}

// ---- 10-2: open number lines ----
const walk10 = (a: number, st: number[]) => st.map((x, i) => `jump ${x} to ${a + sum10(st.slice(0, i + 1))}`).join(", ");
/** "Where does the number line end?" */
function lineEnd10(rnd: Rnd, level: Level, co: boolean, ct: boolean): Question {
  const [a, b] = re9(() => { const p = pair10(rnd, co, ct, [2, 6], [1, 3]); return o9(p[1]) >= 4 ? p : undefined; }), st = steps10(b), why = `Start at ${a}: ${walk10(a, st)}.`;
  return nq9(level, "Where does the number line end?", a + b, [[a + b - o9(b), `The jump of ${o9(b)} is left out. ${why}`], [a + 100 * h9(b) + t9(b) + o9(b), `The jump of ${10 * t9(b)} is ${Tn9(t9(b))}, not ${On9(t9(b))}. ${why}`], ...sumMist10(a, b).map(([x, t]): [number, string] => [x, `${t} ${why}`])], `${a + b}. ${why}`, { pic: open(a, st) });
}
/** "Which addition does the number line show?" (the end shown). */
function lineWhich10(rnd: Rnd, level: Level): Question {
  const [a, b] = re9(() => { const p = pair10(rnd, false, false, [2, 6], [1, 3]); return o9(p[1]) >= 4 && t9(p[1]) !== o9(p[1]) && h9(p[1]) !== t9(p[1]) ? p : undefined; }), st = steps10(b), why = `It starts at ${a}, and the jumps ${st.join(", ")} make ${b}.`;
  const [h, t, o] = D10(b), c = [[100 * h + 10 * o + t, `The jumps are ${10 * t} and ${o}: the tens and the ones are swapped.`], [b - o, `The jump of ${o} is left out.`], [100 * t + 10 * h + o, `The jumps are ${100 * h} and ${10 * t}: the hundreds and the tens are swapped.`], [b + 100, `Count the hundreds jump: it is ${100 * h}.`]];
  return textQ(level, "Which addition does the number line show?", `${a} + ${b}`, c.map(([x, w]) => [`${a} + ${x}`, `${w} ${why}`]), `${a} + ${b}. ${why}`, { pic: open(a, st, { end: true }) });
}
/** "How big is the jump with the question mark?" (the tens or the hundreds jump; the end shown). */
function lineJump10(rnd: Rnd, level: Level): Question {
  const [a, b] = re9(() => { const p = pair10(rnd, true, false, [2, 6], [1, 3]); return o9(p[1]) >= 4 && h9(p[1]) !== t9(p[1]) ? p : undefined; }), st = steps10(b), k = int(rnd, 0, 1), x = st[k], d = k ? t9(b) : h9(b);
  const why = `From ${a} to ${a + b} is ${b} in all. The other jumps are ${st.filter((_, i) => i !== k).join(" and ")}, so this jump is ${x}.`;
  return nq9(level, "How big is the jump with the question mark?", x, [[d, `${d} is the digit, but the jump is ${k ? "tens" : "hundreds"}. ${why}`], [k ? 100 * d : 10 * d, `That is ${k ? "hundreds" : "tens"}, the wrong place. ${why}`], [b, `${b} is all the jumps together. ${why}`], [x + (k ? 10 : 100), `Look at the end again. ${why}`]], `${x}. ${why}`, { pic: open(a, st, { end: true, askStep: k }) });
}
/** "Which number belongs at the stop with no number?" (after the hundreds and the tens; the tens pass 9). */
function lineStop10(rnd: Rnd, level: Level): Question {
  const [a, b] = re9(() => { const p = pair10(rnd, false, true, [2, 6], [1, 3]); return o9(p[1]) >= 4 ? p : undefined; }), st = steps10(b), x = a + st[0] + st[1];
  const why = `Start at ${a}: jump ${st[0]} to ${a + st[0]}, then jump ${st[1]}: the tens pass 9, so ${x}.`;
  return nq9(level, "Which number belongs at the stop with no number?", x, [[x - 100, `The tens make a new hundred. ${why}`], [a + st[1], `The jump of ${st[0]} comes first. ${why}`], [a + b, `${a + b} is the end, after the jump of ${st[2]}. ${why}`], [x + 10, `Count the tens again. ${why}`]], `${x}. ${why}`, { pic: open(a, st, { end: true, hide: [2] }) });
}
/** "Sam adds 145 to 287. The first jump goes to the next hundred. How long is that jump?" */
function lineNextH10(rnd: Rnd, level: Level): Question {
  return re9(() => {
    const a = num9(rnd, 251, 897, (n) => n % 100 >= 51 && o9(n) > 0 && t9(n) < 9), x = 100 - (a % 100), y = 100 * int(rnd, 1, 3) + 10 * int(rnd, 1, 8) + int(rnd, 1, 9), b = x + y, N = pick(rnd, NAMES), nx = a + x;
    if (a + b > 999 || y % 100 === 0) return undefined;
    const why = `${a} needs ${x} more to make ${nx}: ${a} + ${x} = ${nx}.`, digits = 10 * (10 - t9(a)) + (10 - o9(a));
    const c: [number, string][] = [[10 - o9(a), `That reaches the next ten, ${a + 10 - o9(a)}, not the next hundred. ${why}`], [x + 100, `That goes to ${nx + 100}, past the next hundred. ${why}`], [a % 100, `${a % 100} is how far ${a} is past ${nx - 100}. ${why}`], [digits, `Count up to the next hundred: ${digits} goes too far. ${why}`]];
    return nq9(level, `${N} adds ${b} to ${a}. The first jump goes to the next hundred. How long is that jump?`, x, c, `${x}. ${why}`, { pic: open(a, [x, 100 * h9(y), y % 100], { end: true, askStep: 0 }) });
  });
}
/** "Add 298 to 431: jump 300 on, then 2 back. Where do you end?" */
function lineBack10(rnd: Rnd, level: Level): Question {
  return re9(() => {
    const m = int(rnd, 2, 4), k = int(rnd, 1, 4), b = 100 * m - k, a = num9(rnd, 210, 999 - b, (n) => o9(n) >= 1 && t9(n) >= 1), s = a + b;
    if (s > 999 || o9(a) === k) return undefined;
    const why = `${b} is ${k} less than ${100 * m}: jump ${100 * m} to ${a + 100 * m}, then ${k} back to ${s}.`;
    return nq9(level, `Add ${b} to ${a}: jump ${100 * m} on, then ${k} back. Where do you end?`, s, [[a + 100 * m, `Do not forget the jump of ${k} back. ${why}`], [s + 2 * k, `Jump ${k} back, not on. ${why}`], [s - k, `Jump back only ${k}. ${why}`], [s + 10, `Check the jumps again. ${why}`]], `${s}. ${why}`, { pic: open(a, [100 * m, -k]) });
  });
}

// ---- 10-3 and 10-4: blocks on a place-value mat ----
/** "What number do the blocks show in all?" */
function blocksSum10(rnd: Rnd, level: Level, co: boolean, ct: boolean): Question {
  const [a, b] = pair10(rnd, co, ct, [2, 4], [1, 3]), [H, T, O] = [h9(a) + h9(b), t9(a) + t9(b), o9(a) + o9(b)];
  const more: [number, string][] = co || ct ? [] : [[a, `${a} is only the top row. Add both rows.`], ...(T !== O ? [[100 * H + 10 * O + T, "The rods are tens and the cubes are ones: they are swapped."] as [number, string]] : [])];
  return sumQ10(level, "What number do the blocks show in all?", a, b, more, { pic: pl2(a, b) });
}
/** "How many rods are there in all?" */
function rodsAll10(rnd: Rnd, level: Level): Question {
  const [a, b] = pair10(rnd, false, false, [2, 4], [1, 3]), T = t9(a) + t9(b), why = `Count the rods of both rows: ${t9(a)} + ${t9(b)} = ${T} rods.`;
  return nq9(level, "How many rods are there in all?", T, [[10 * T, `Each rod is 10, but the question asks how many rods. ${why}`], [t9(a), `${cap(pl9(t9(a), "rod is", "rods are"))} only the top row. ${why}`], [t9(b), `${cap(pl9(t9(b), "rod is", "rods are"))} only the bottom row. ${why}`], [T + 1, `Count each rod once. ${why}`]], `${T}. ${why}`, { pic: pl2(a, b) }, 99);
}
/** "Which blocks show 243 + 135?" (picture answers). */
function blocksPick10(rnd: Rnd, level: Level): Question {
  const [a, b] = pair10(rnd, false, false, [2, 4], [1, 3]), s = a + b, [H, T, O] = D10(s);
  const opts: Opt[] = [{ label: fl9(H, T, O), pic: blocks9(H, T, O, true), ok: true, why: `${cap(fl9(h9(a), t9(a), o9(a)))} and ${fl9(h9(b), t9(b), o9(b))} together: ${s}.` }];
  const c: [number[], string][] = [[[H, O, T], "The rods and the cubes are swapped"], [[H - h9(b), T, O], `The flats of ${b} are left out`], [[H, T - t9(b), O], `The rods of ${b} are left out`], [[H, T, O - o9(b)], `The cubes of ${b} are left out`], [[H + 1, T, O], "There is 1 flat too many"]];
  for (const [[x, y, z], w] of shuffled(rnd, c)) {
    if (x < 1 || x > 9 || y < 0 || z < 0 || y > 9 || z > 9 || 100 * x + 10 * y + z === s || opts.some((p) => p.label === fl9(x, y, z))) continue;
    opts.push({ label: fl9(x, y, z), pic: blocks9(x, y, z, true), ok: false, why: `${w}: these blocks show ${100 * x + 10 * y + z}, not ${s}.` });
  }
  return pickOne(rnd, level, `Which blocks show ${a} + ${b}?`, opts);
}
/** "The blocks show 324. Which blocks do you add to show 567?" */
function addWhich10(rnd: Rnd, level: Level): Question {
  const [a, b] = re9(() => { const p = pair10(rnd, false, false, [2, 4], [1, 3]); return new Set(D10(p[1])).size === 3 ? p : undefined; }), s = a + b, [h, t, o] = D10(b);
  const why = `${s} has ${h9(s)} flats, ${t9(s)} rods and ${o9(s)} cubes; ${a} has ${h9(a)}, ${t9(a)} and ${o9(a)}. Add what is missing: ${fl9(h, t, o)}.`;
  return textQ(level, `The blocks show ${a}. Which blocks do you add to show ${s}?`, fl9(h, t, o), shuffled(rnd, [[fl9(t, h, o), `The flats and the rods are swapped. ${why}`], [fl9(h, o, t), `The rods and the cubes are swapped. ${why}`], [fl9(h9(s), t9(s), o9(s)), `That is all of ${s}; add only what is missing. ${why}`]]), `${fl9(h, t, o)}. ${why}`, { pic: blocks9(...D10(a)) });
}
/** What a trade needs, said for a correction. */
const tradeSaid10 = (a: number, b: number) => { const { co, ct } = reg10(a, b); return co && ct ? "both a trade of cubes and a trade of rods" : co ? `a trade of 10 cubes for 1 rod (the ones make ${o9(a) + o9(b)})` : ct ? `a trade of 10 rods for 1 flat (the tens make ${t9(a) + t9(b)} tens)` : "no trade"; };
/** "Which addition needs no trade?" or "Which addition needs a trade of 10 rods for 1 flat?" */
function tradeWhich10(rnd: Rnd, level: Level, rods: boolean): Question {
  const others: [boolean, boolean][] = rods ? [[true, false], [false, false], [true, false], [false, false]] : [[true, false], [false, true], [true, true], [true, false]];
  const [a, b] = pair10(rnd, false, rods, [2, 5], [1, 3]), wr = others.map(([x, y]) => pair10(rnd, x, y, [2, 5], [1, 3]));
  return textQ(level, rods ? "Which addition needs a trade of 10 rods for 1 flat?" : "Which addition needs no trade?", `${a} + ${b}`, wr.map(([x, y]) => [`${x} + ${y}`, `${x} + ${y} needs ${tradeSaid10(x, y)}.`]), `${a} + ${b}. It needs ${tradeSaid10(a, b)}.`);
}
/** "Which digit is missing? 243 + 1___5 = 378" (`co`: the ones make a new ten). */
function missDigit10(rnd: Rnd, level: Level, co: boolean): Question {
  const [a, b] = re9(() => { const p = pair10(rnd, co, false, [2, 6], [1, 3]); return t9(p[1]) >= 2 && t9(p[1]) <= 8 ? p : undefined; }), s = a + b, d = t9(b);
  const why = co ? `The ones make ${o9(a) + o9(b)}: a new ten. In the tens, 1 + ${t9(a)} + ${d} = ${t9(s)}, so the digit is ${d}.` : `In the tens, ${t9(a)} and the missing digit make ${t9(s)}: ${t9(a)} + ${d} = ${t9(s)}.`;
  const c: [number, string][] = [[t9(s), `${t9(s)} is the tens digit of the sum. ${why}`], [t9(a), `${t9(a)} is the tens digit of ${a}. ${why}`], ...(co ? [[d + 1, `The new ten from the ones counts in the tens too. ${why}`] as [number, string]] : []), [d - 1, `Check the tens again. ${why}`], [d + 2, `Check the tens again. ${why}`]];
  return nq9(level, `Which digit is missing? ${a} + ${h9(b)}___${o9(b)} = ${s}`, d, c, `${d}. ${why}`, {}, 9);
}
/** "The cubes make 13. Trade 10 cubes for 1 rod. How many cubes are left?" */
function cubesLeft10(rnd: Rnd, level: Level): Question {
  const [a, b] = pair10(rnd, true, false, [2, 4], [1, 3]), O = o9(a) + o9(b), why = `10 of the ${O} cubes become 1 rod: ${O} − 10 = ${O - 10}, so ${pl9(O - 10, "cube is", "cubes are")} left.`;
  return nq9(level, `The cubes make ${O}. Trade 10 cubes for 1 rod. How many cubes are left?`, O - 10, [[O, `Trade first: 10 of them go into the new rod. ${why}`], [10, `The 10 cubes go into the rod; count the others. ${why}`], [1, `1 is the new rod, not the cubes left. ${why}`], [O - 9, `Take away 10 cubes, not 9. ${why}`]], `${O - 10}. ${why}`, { pic: pl2(a, b) }, 20);
}
/** "Trade 10 rods for 1 flat. How many flats are there then?" */
function flatsAfter10(rnd: Rnd, level: Level): Question {
  const [a, b] = pair10(rnd, false, true, [2, 4], [1, 3]), H = h9(a) + h9(b), T = t9(a) + t9(b), why = `${H} flats, and the ${T} rods give 1 more flat: ${H + 1} flats and ${pl9(T - 10, "rod", "rods")}.`;
  return nq9(level, "Trade 10 rods for 1 flat. How many flats are there then?", H + 1, [[H, `The trade gives 1 more flat. ${why}`], [T - 10, `${T - 10} is how many rods are left. ${why}`], [T, `${T} is how many rods there are before the trade. ${why}`], [H + 2, `10 rods make only 1 flat. ${why}`]], `${H + 1}. ${why}`, { pic: pl2(a, b) }, 30);
}
/** "Add 458 and 427 with blocks and make every trade. Which blocks do you have then?" (both trades). */
function afterTrades10(rnd: Rnd, level: Level): Question {
  const [a, b] = re9(() => { const p = pair10(rnd, true, true, [2, 4], [1, 3]); return t9(p[0]) + t9(p[1]) >= 10 ? p : undefined; }), [H, T, O] = [h9(a) + h9(b), t9(a) + t9(b), o9(a) + o9(b)], s = a + b, why = `${O} cubes are 1 rod and ${pl9(O - 10, "cube", "cubes")}; then ${T + 1} rods are 1 flat and ${pl9(T - 9, "rod", "rods")}: ${fl9(...D10(s))}, ${s}.`;
  return textQ(level, `Add ${a} and ${b} with blocks and make every trade. Which blocks do you have then?`, fl9(...D10(s)), shuffled(rnd, [[fl9(H, T, O), `Those are the blocks before any trade. ${why}`], [fl9(H, T + 1, O - 10), `There are still ${T + 1} rods: trade 10 of them for a flat. ${why}`], [fl9(H + 1, T - 10, O), `There are still ${O} cubes: trade 10 of them for a rod. ${why}`]]), `${fl9(...D10(s))}. ${why}`);
}

// ---- 10-4, also: break apart a three-digit number ----
/** "452 + 237 = 452 + 200 + 30 + ___" (`part`: 0 the ones are missing, 2 the hundreds). */
function breakPart10(rnd: Rnd, level: Level, part: 0 | 2): Question {
  const [a, b] = pair10(rnd, false, false, [2, 6], [1, 3], 899), [h, t, o] = D10(b), terms = [100 * h, 10 * t, o].map((x, i) => (2 - i === part ? "___" : String(x)));
  const how = `${b} is ${H9(h)}, ${Tn9(t)} and ${On9(o)}: ${100 * h}, ${10 * t} and ${o}.`;
  const mist: [number, string][] = part === 0 ? [[10 * o, `${b} has ${On9(o)}, worth ${o}.`], [t, `${t} is the tens digit; the ones part is ${o}.`], [o9(a + b), "That is the ones digit of the sum."]]
    : [[h, `${h} is the digit; it is worth ${100 * h}.`], [10 * h, `The ${h} is in the hundreds place: ${100 * h}.`], [b, `${b} is the whole number; the blank is its hundreds part.`]];
  return eq10(rnd, level, `${a} + ${b} = ${a} + ${terms.join(" + ")}`, mist, how);
}
/** "Add 254 to 371 in steps: first 200, then 50, then 4. Where are you after adding 50?" (the tens pass 9). */
function breakSteps10(rnd: Rnd, level: Level): Question {
  const [a, b] = pair10(rnd, false, true, [2, 6], [1, 3]), [h, t, o] = D10(b), x = a + 100 * h + 10 * t, why = `${a} + ${100 * h} = ${a + 100 * h}. Then ${10 * t} more: the tens pass 9, so ${x}.`;
  return nq9(level, `Add ${b} to ${a} in steps: first ${100 * h}, then ${10 * t}, then ${o}. Where are you after adding ${10 * t}?`, x, [[x - 100, `The tens make a new hundred. ${why}`], [a + b, `${a + b} is after the last step, the ${o}. ${why}`], [a + 10 * t, `The ${100 * h} comes first. ${why}`], [a + 100 * h, `That is before the ${10 * t}. ${why}`]], `${x}. ${why}`);
}
/** "Which way breaks apart 243 to add it to 516?" */
function breakWhich10(rnd: Rnd, level: Level): Question {
  const [a, b] = re9(() => { const p = pair10(rnd, false, false, [2, 6], [1, 3]); return t9(p[1]) !== o9(p[1]) ? p : undefined; }), [h, t, o] = D10(b), s = a + b, why = `${b} is ${100 * h}, ${10 * t} and ${o}.`;
  const right = `${a} + ${100 * h} + ${10 * t} + ${o}`;
  const c: [string, string][] = [[`${a} + ${100 * h} + ${t} + ${o}`, `The ${t} is ${Tn9(t)}, worth ${10 * t}. ${why}`], [`${a} + ${10 * h} + ${10 * t} + ${o}`, `The ${h} is ${H9(h)}, worth ${100 * h}. ${why}`], [`${a} + ${100 * h} + ${10 * t} + ${10 * o}`, `The ${o} is ${On9(o)}, worth ${o}. ${why}`], [`${a} + ${100 * h} + ${10 * o} + ${t}`, `The tens and the ones are swapped. ${why}`]];
  return textQ(level, `Which way breaks apart ${b} to add it to ${a}?`, right, shuffled(rnd, c).filter(([x]) => ev(x) !== s), `${right}. ${why} So ${right} = ${s}.`);
}
/** "Add 368 to 457: add 300, then 60, then 8. Where do you end?" (both new places). */
function breakEnd10(rnd: Rnd, level: Level): Question {
  const [a, b] = pair10(rnd, true, true, [2, 6], [1, 3]), [h, t, o] = D10(b), x1 = a + 100 * h, x2 = x1 + 10 * t;
  return sumQ10(level, `Add ${b} to ${a}: add ${100 * h}, then ${10 * t}, then ${o}. Where do you end?`, a, b, [[x2, `${x2} is before the last step, the ${o}.`]]);
}
/** "Make the next hundred: 287 + 145 = 300 + ___" */
function breakNext10(rnd: Rnd, level: Level): Question {
  return re9(() => {
    const a = num9(rnd, 281, 898, (n) => n % 100 >= 81 && o9(n) > 0), x = 100 - (a % 100), b = num9(rnd, 110, 499, (n) => o9(n) > 0 && t9(n) > 0), H = a + x;
    if (a + b > 999 || b - x < 100) return undefined;
    const how = `${a} needs ${x} more to make ${H}. Take that ${x} from ${b}: ${b - x} is left.`;
    return eq10(rnd, level, `${a} + ${b} = ${H} + ___`, [[b + x, `The ${x} is taken from ${b}, not added to it.`], [b, `${x} of ${b} is already in ${H}.`], [x, `${x} makes the hundred; the blank is the rest of ${b}.`]], how, "Make the next hundred:");
  });
}

// ---- 10-5: expanded form and columns ----
const expOf10 = (n: number) => [100 * h9(n), 10 * t9(n), o9(n)];
/** "Which is 342 + 256 in expanded form?" */
function expWhich10(rnd: Rnd, level: Level): Question {
  const [a, b] = re9(() => { const p = pair10(rnd, false, false, [2, 6], [1, 3]); return new Set(D10(p[1])).size === 3 ? p : undefined; }), [x, y] = [expOf10(a), expOf10(b)], s = a + b, why = `${a} is ${x.join(" + ")} and ${b} is ${y.join(" + ")}.`;
  const right = [...x, ...y].join(" + ");
  const c: [string, string][] = [[[...x, y[0], t9(b), y[2]].join(" + "), `The ${t9(b)} of ${b} is ${Tn9(t9(b))}, worth ${y[1]}. ${why}`], [[10 * h9(a), x[1], x[2], ...y].join(" + "), `The ${h9(a)} of ${a} is ${H9(h9(a))}, worth ${x[0]}. ${why}`], [[...x, y[0], y[1], 10 * o9(b)].join(" + "), `The ${o9(b)} of ${b} is ${On9(o9(b))}, worth ${o9(b)}. ${why}`], [[...x, y[0], 10 * o9(b), t9(b)].join(" + "), `The tens and the ones of ${b} are swapped. ${why}`]];
  return textQ(level, `Which is ${a} + ${b} in expanded form?`, right, shuffled(rnd, c).filter(([o]) => ev(o) !== s), `${right}. ${why}`);
}
/** "342 + 256 = 500 + ___ + 8" (`ct`: the tens make 10 tens or more). */
function expTens10(rnd: Rnd, level: Level, ct: boolean): Question {
  const [a, b] = pair10(rnd, false, ct, [2, 6], [1, 3]), [H, T, O] = [h9(a) + h9(b), t9(a) + t9(b), o9(a) + o9(b)];
  const how = `Hundreds: ${100 * h9(a)} + ${100 * h9(b)} = ${100 * H}. Tens: ${10 * t9(a)} + ${10 * t9(b)} = ${10 * T}. Ones: ${o9(a)} + ${o9(b)} = ${O}.`;
  const mist: [number, string][] = ct ? [[10 * T - 100, `${T} tens are ${10 * T}: keep the hundred in it.`], [T, `${T} tens are worth ${10 * T}.`], [10 * T + 10, "Add the tens again."]] : [[T, `${T} tens are worth ${10 * T}.`], [100 * T, `The tens are worth ${10 * T}, not ${100 * T}.`], [10 * T + 10, "Add the tens again."]];
  return eq10(rnd, level, `${a} + ${b} = ${100 * H} + ___ + ${O}`, mist, how);
}
/** "357 + 225 is 500 + 70 + 12. What is the sum?" */
function expSum10(rnd: Rnd, level: Level, co: boolean, ct: boolean): Question {
  const [a, b] = pair10(rnd, co, ct, [2, 6], [1, 3]), [H, T, O] = [h9(a) + h9(b), t9(a) + t9(b), o9(a) + o9(b)];
  return sumQ10(level, `${a} + ${b} is ${100 * H} + ${10 * T} + ${O}. What is the sum?`, a, b, [[100 * H + 10 * T + o9(O), `${O} is 1 ten and ${On9(O - 10)}: the ten goes with the tens.`]].filter(() => co) as [number, string][]);
}
/** "Which addition has the sum 800 + 30 + 4?" */
function expMakes10(rnd: Rnd, level: Level): Question {
  const [a, b] = re9(() => { const p = pair10(rnd, true, true, [2, 5], [1, 3]); return t9(p[0] + p[1]) && o9(p[0] + p[1]) ? p : undefined; }), s = a + b, e = exp9(s), c: [number, number][] = [[a, b - 10], [a - 100, b], [a, b + 10], [a + 10, b + 100], [a - 10, b]];
  return textQ(level, `Which addition has the sum ${e}?`, `${a} + ${b}`, shuffled(rnd, c).filter(([x, y]) => x > 99 && y > 99 && x + y !== s && x + y <= 999).map(([x, y]) => [`${x} + ${y}`, `${x} + ${y} = ${x + y}, not ${s}.`]), `${a} + ${b}. ${why10(a, b)} ${e} is ${s}.`);
}
const colPic10 = (a: number, b: number, o: Partial<Extract<CountPic, { kind: "col" }>> = {}): CountPic => ({ kind: "col", nums: [a, b], below: ["?"], ...o });
const COLQ10 = "Add the ones, then the tens, then the hundreds. What number goes in the box?";
/** A column addition to work out (`carry`: the new ten shown over the tens). */
function colSum10(rnd: Rnd, level: Level, co: boolean, ct: boolean, carry = false): Question {
  const [a, b] = pair10(rnd, co, ct, [2, 6], [1, 3]);
  return sumQ10(level, COLQ10, a, b, [], { pic: colPic10(a, b, carry ? { carry: 1 } : {}) });
}
/** "The tens make 12 tens. Which number goes in the small box over the hundreds?" */
function carryH10(rnd: Rnd, level: Level): Question {
  const [a, b] = pair10(rnd, rnd() < 0.5, true, [2, 6], [1, 3]), { co } = reg10(a, b), T = t9(a) + t9(b) + (co ? 1 : 0), why = `${T} tens are 1 hundred and ${Tn9(T - 10)}: write ${T - 10} under the tens and the new hundred, 1, in the box.`;
  return nq9(level, `The tens make ${T} tens. Which number goes in the small box over the hundreds?`, 1, [[T, `${T} is all the tens; only the new hundred goes in the box. ${why}`], [T - 10, `${T - 10} is the tens digit of the sum. ${why}`], [0, `The tens make 10 tens or more: there is a new hundred. ${why}`], [2, `${T} tens make only 1 new hundred. ${why}`]], `1. ${why}`, { pic: colPic10(a, b, { below: [], carryH: "?", ...(co ? { carry: 1 } : {}) }) }, 20);
}
/** "Kai adds in columns and writes 724. What is the right sum?" */
function colFix10(rnd: Rnd, level: Level): Question {
  const [a, b] = pair10(rnd, true, true, [2, 6], [1, 3]), s = a + b, ten = rnd() < 0.5, w = ten ? s - 10 : s - 100, N = pick(rnd, NAMES);
  return sumQ10(level, `${N} adds in columns and writes ${w}. What is the right sum?`, a, b, [[w, `${w} is ${N}'s sum: the new ${ten ? "ten from the ones" : "hundred from the tens"} is missing.`]], { pic: colPic10(a, b, { below: [w] }) });
}
/** "468 + 235 + 47 = ___" */
function three3n10(rnd: Rnd, level: Level): Question {
  return re9(() => {
    const a = num9(rnd, 210, 599, (n) => o9(n) > 0 && t9(n) > 0), b = num9(rnd, 110, 299, (n) => o9(n) > 0 && t9(n) > 0), c = int(rnd, 21, 89), s = a + b + c;
    if (s > 999 || c % 10 === 0 || o9(a) + o9(b) + o9(c) < 10) return undefined;
    const why = `${a} + ${b} = ${a + b}, then ${a + b} + ${c} = ${s}.`;
    return nq9(level, `${a} + ${b} + ${c} = ___`, s, [[a + b, `The ${c} is left out. ${why}`], [s - 10, `The ones make a new ten. ${why}`], [s - 100, `Count the hundreds again. ${why}`], [s + 10, `Count the tens again. ${why}`]], `${s}. ${why}`);
  });
}
/** "Which two numbers add up to 734?" */
function whichTwo10(rnd: Rnd, level: Level): Question {
  const [a, b] = pair10(rnd, true, true, [2, 5], [1, 3]), s = a + b, c: [number, number][] = [[a, b - 10], [a - 100, b], [a, b + 10], [a + 10, b + 100], [a - 10, b]];
  return textQ(level, `Which two numbers add up to ${s}?`, `${a} and ${b}`, shuffled(rnd, c).filter(([x, y]) => x > 99 && y > 99 && x + y !== s && x + y <= 999).map(([x, y]) => [`${x} and ${y}`, `${x} + ${y} = ${x + y}, not ${s}.`]), `${a} and ${b}. ${why10(a, b)}`);
}

// ---- 10-6 and 10-7: Grade 2's own three-digit stories (none of the earlier sentences), sentences, balanced equations ----
type S10 = { text: string; known: number[]; ans: number; why: string; mist: [number, string][] };
/** A story: "add" (some come), "join" (two kinds together), "more" (more than), "three" (three days), "both" (more than,
 * then in all). The numbers have the trades asked. */
function story10(rnd: Rnd, kind: "add" | "join" | "more" | "three" | "both", co: boolean, ct: boolean): S10 {
  const [N, M] = shuffled(rnd, NAMES);
  switch (kind) {
    case "add": case "join": case "more": {
      const [a, b] = pair10(rnd, co, ct, [2, 6], [1, 3]), s = a + b, w = why10(a, b);
      const text = kind === "add" ? pick(rnd, [`A library has ${a} books. It gets ${b} new books. How many books does it have now?`, `A park has ${a} trees. Workers plant ${b} more trees. How many trees does the park have now?`])
        : kind === "join" ? pick(rnd, [`A school has ${a} girls and ${b} boys. How many children are in the school?`, `A farm has ${a} hens and ${b} ducks. How many birds are on the farm?`])
        : `${N} has ${a} stamps. ${M} has ${b} more stamps than ${N}. How many stamps does ${M} have?`;
      const mist: [number, string][] = kind === "more" ? [[a, `${a} is what ${N} has; ${M} has ${b} more.`], ...(a - b >= 100 ? [[a - b, `${M} has more, so add.`] as [number, string]] : [])] : a - b >= 100 ? [[a - b, "Both amounts are put together, so add."]] : [];
      return { text, known: [a, b], ans: s, why: w, mist: [...mist, ...sumMist10(a, b)] };
    }
    case "three": {
      return re9(() => {
        const a = num9(rnd, 210, 499, (n) => o9(n) > 0 && t9(n) > 0), b = num9(rnd, 110, 299, (n) => o9(n) > 0 && t9(n) > 0), c = num9(rnd, 110, 299, (n) => o9(n) > 0 && t9(n) > 0), s = a + b + c;
        if (s > 999 || b === c || o9(a) + o9(b) + o9(c) < 10) return undefined;
        return { text: `A shop sells ${a} kites on Monday, ${b} on Tuesday and ${c} on Wednesday. How many kites does it sell in all?`, known: [a, b, c], ans: s, why: `${a} + ${b} = ${a + b}, then ${a + b} + ${c} = ${s}.`, mist: [[a + b, `The ${c} kites of Wednesday are left out.`], [s - 10, "The ones make a new ten."], [s - 100, "Count the hundreds again."], [s + 10, "Count the tens again."]] as [number, string][] };
      });
    }
    default: {
      return re9(() => {
        const a = num9(rnd, 210, 350, (n) => o9(n) > 0 && t9(n) > 0), b = num9(rnd, 110, 290, (n) => o9(n) > 0 && t9(n) > 0), m = a + b, s = a + m;
        if (s > 999 || !reg10(a, m).co && !reg10(a, m).ct) return undefined;
        return { text: `${N} reads ${a} pages. ${M} reads ${b} more pages than ${N}. How many pages do they read in all?`, known: [a, b], ans: s, why: `${M} reads ${a} + ${b} = ${m} pages. In all: ${a} + ${m} = ${s}.`, mist: [[m, `${m} is what ${M} reads; add ${N}'s ${a} pages too.`], [a + b, `${M} reads ${b} more than ${N}: first find ${M}'s pages, ${m}.`], [s - 10, "The ones make a new ten."], [s - 100, "Count the hundreds again."]] as [number, string][] };
      });
    }
  }
}
function storyQ10(rnd: Rnd, level: Level, kind: Parameters<typeof story10>[1], co: boolean, ct: boolean): Question {
  const st = story10(rnd, kind, co, ct);
  return nq9(level, st.text, st.ans, st.mist.map(([x, t]): [number, string] => [x, `${t} ${st.why}`]), `${st.ans}. ${st.why}`);
}
/** Sentences that do not tell a story (or a picture): false sums, other numbers, a number left out. */
function sentQ10(level: Level, question: string, known: number[], ans: number, why: string, extra: Partial<Question> = {}): Question {
  const right = `${known.join(" + ")} = ${ans}`, last = known[known.length - 1], [h, t, o] = D10(last), sw = 100 * h + 10 * o + t, k0 = known.slice(0, -1);
  const both = reg10(known[0], known[1]).co && reg10(known[0], known[1]).ct && known.length === 2;
  const c: [string, string][] = [...(both ? [[`${known.join(" + ")} = ${ans - 110}`, `It is false: ${known.join(" + ")} = ${ans}, not ${ans - 110}.`] as [string, string]] : []), [`${known.join(" + ")} = ${ans - 10}`, `It is false: ${known.join(" + ")} = ${ans}, not ${ans - 10}.`], [`${known.join(" + ")} = ${ans + 10}`, `It is false: ${known.join(" + ")} = ${ans}, not ${ans + 10}.`], [`${known.join(" + ")} = ${ans - 100}`, `It is false: ${known.join(" + ")} = ${ans}, not ${ans - 100}.`], [`${known.join(" + ")} = ${ans + 100}`, `It is false: ${known.join(" + ")} = ${ans}, not ${ans + 100}.`]];
  if (t !== o && sum10(k0) + sw <= 999) c.unshift([`${[...k0, sw].join(" + ")} = ${sum10(k0) + sw}`, `It is true, but it has ${sw}, not ${last}.`]);
  if (known.length === 3) c.unshift([`${known[0]} + ${known[1]} = ${known[0] + known[1]}`, `It is true, but it leaves out ${known[2]}.`]);
  const f0 = known[0], s0 = 100 * h9(f0) + 10 * o9(f0) + t9(f0), r0 = [s0, ...known.slice(1)];
  if (s0 !== f0) c.push([`${r0.join(" + ")} = ${sum10(r0)}`, `It is true, but it has ${s0}, not ${f0}.`]);
  c.push([`${known.join(" + ")} = ${ans - 1}`, `It is false: ${known.join(" + ")} = ${ans}, not ${ans - 1}.`]);
  return textQ(level, question, right, c.filter(([x]) => x !== right && Math.max(...numsOf10(x)) <= 999), `${right}. ${why}`, extra);
}
function sentStory10(rnd: Rnd, level: Level, kind: "add" | "join" | "more" | "three", co: boolean, ct: boolean): Question {
  const st = story10(rnd, kind, co, ct);
  return sentQ10(level, `${st.text} Which addition sentence tells the story?`, st.known, st.ans, st.why);
}
function sentBlocks10(rnd: Rnd, level: Level): Question {
  const [a, b] = pair10(rnd, false, false, [2, 4], [1, 3]);
  return sentQ10(level, "Which addition sentence matches the blocks?", [a, b], a + b, `The top row shows ${a} and the bottom row ${b}. ${why10(a, b)}`, { pic: pl2(a, b) });
}
function sentLine10(rnd: Rnd, level: Level): Question {
  const [a, b] = re9(() => { const p = pair10(rnd, true, false, [2, 6], [1, 3]); return o9(p[1]) >= 4 ? p : undefined; }), st = steps10(b);
  return sentQ10(level, "Which addition sentence matches the number line?", [a, b], a + b, `It starts at ${a}; the jumps ${st.join(", ")} make ${b}; it ends at ${a + b}.`, { pic: open(a, st, { end: true }) });
}
/** "Complete" and "balance": a blank anywhere, counted on or worked out side by side. */
export const absDig10 = (c: number, a: number) => 100 * Math.abs(h9(c) - h9(a)) + 10 * Math.abs(t9(c) - t9(a)) + Math.abs(o9(c) - o9(a));
function missPart10(rnd: Rnd, level: Level, form: "after" | "before" | "hund" | "three", co: boolean, ct: boolean): Question {
  if (form === "hund") {
    const a = num9(rnd, 210, 780, (n) => n % 10 > 0 && t9(n) > 0), c = 100 * (h9(a) + int(rnd, 1, 2)), x = c - a;
    return eq10(rnd, level, `${a} + ___ = ${c}`, [[absDig10(c, a), `Each place was taken smaller from bigger, but ${c} has 0 tens and 0 ones: count on instead.`], [c, `${c} is the total; the blank is the part added.`], [x + 100, "That counts one hundred too many."]], `${countOn10(a, x)}`);
  }
  if (form === "three") {
    return re9(() => {
      const a = num9(rnd, 210, 499, (n) => o9(n) > 0 && t9(n) > 0), d = int(rnd, 21, 89), x = num9(rnd, 110, 299, (n) => o9(n) > 0 && t9(n) > 0), c = a + x + d;
      if (c > 999 || d % 10 === 0) return undefined;
      return eq10(rnd, level, `${a} + ___ + ${d} = ${c}`, [[c - a, `The ${d} is not taken away yet.`], [x + d, `The ${d} is in the sentence already.`], [c, `${c} is the total; the blank is a part.`]], `${a} + ${d} = ${a + d}. ${countOn10(a + d, x)}`);
    });
  }
  const [a, x] = pair10(rnd, co, ct, [2, 6], [1, 3]), c = a + x, [k, u] = form === "after" ? [a, x] : [x, a];
  const mist: [number, string][] = [[absDig10(c, k), "Each place was taken smaller from bigger; when a place of the total is smaller, count on instead."], [c, `${c} is the total; the blank is a part.`], [u + 10, co ? "Count on again: the ones make a new ten." : "Count the tens again."]];
  return eq10(rnd, level, form === "after" ? `${a} + ___ = ${c}` : `___ + ${x} = ${c}`, mist, countOn10(k, u));
}
/** Balanced equations to 1,000. */
function balance10(rnd: Rnd, level: Level, form: 0 | 1 | 2 | 3 | 4 | 5): Question {
  return re9(() => {
    const a = num9(rnd, 210, 690, (n) => o9(n) > 0 && t9(n) > 0), b = num9(rnd, 110, 299, (n) => o9(n) > 0 && t9(n) > 0), s = a + b;
    if (s > 999) return undefined;
    switch (form) {
      case 0: return eq10(rnd, level, `${a} + ${b} = ${b} + ___`, [[s, `${s} is what each side makes; the blank is one number.`], [b, "The blank needs the other number."]], `The same two numbers in any order make the same sum.`);
      case 1: { const j = int(rnd, 2, 3), a2 = a + 100; if (a2 + 100 * (j - 1) > 999) return undefined; return eq10(rnd, level, `${a} + ${100 * j} = ${a2} + ___`, [[100 * j, `${100 * j} is copied; ${a2} is already 100 more than ${a}.`], [100 * j + 100, "When one number is 100 more, the other must be 100 less, not more."], [a + 100 * j, `${a + 100 * j} is what each side makes.`]], `${a2} is 100 more than ${a}, so the blank is 100 less than ${100 * j}.`); }
      case 2: { const k = int(rnd, 2, 5), a2 = a + 10 * k; if (t9(b) < k) return undefined; return eq10(rnd, level, `${a} + ${b} = ${a2} + ___`, [[b, `${b} is copied; ${a2} is already ${10 * k} more than ${a}.`], [b + 10 * k, `When one number is ${10 * k} more, the other must be ${10 * k} less.`], [s, `${s} is what each side makes.`]], `${a2} is ${10 * k} more than ${a}, so the blank is ${10 * k} less than ${b}.`); }
      case 3: { const d = int(rnd, 3, 9), b2 = b - d; return eq10(rnd, level, `${a} + ${b} = ___ + ${b2}`, [[a - d, `${b2} is ${d} less than ${b}, so the blank must be ${d} more, not less.`], [a, `${a} is copied; ${b2} is ${d} less than ${b}.`], [s, `${s} is what each side makes.`]], `${b2} is ${d} less than ${b}, so the blank is ${d} more than ${a}.`); }
      case 4: { const c = 100 * (h9(a) + 1), x = s - c; if (x < 100 || !reg10(a, b).co) return undefined; return eq10(rnd, level, `${a} + ${b} = ${c} + ___`, [[s, `${s} is the left side's total, not the blank.`], [b + c - a, `${c} is ${c - a} more than ${a}, so the blank is ${c - a} less than ${b}, not more.`], [x - 10, "The ones of the left side make a new ten."]], `${a} + ${b} = ${s}. ${countOn10(c, x)}`); }
      default: { const c = num9(rnd, 210, 690, (n) => o9(n) > 0 && t9(n) > 0 && n !== a), e = s - c; if (e < 110 || e > 899 || e === b || !reg10(c, e).co) return undefined; return eq10(rnd, level, `___ + ${b} = ${c} + ${e}`, [[s, `${s} is what each side makes, not the blank.`], [c, `${c} is copied from the other side.`], [e, `${e} is copied from the other side.`]], `${c} + ${e} = ${s}. ${countOn10(b, a)}`); }
    }
  });
}

const T10 = {
  // 10-1
  ten100: (rnd: Rnd): Question[] => six((i, level) => [plus100_10, (r: Rnd, l: Level) => plus10_10(r, l, false), (r: Rnd, l: Level) => plus10_10(r, l, true), missAdd10, start10, plusHT10][i](rnd, level)),
  // 10-2
  lines: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => lineEnd10(r, l, false, false), lineWhich10, lineJump10, lineStop10, lineNextH10, lineBack10][i](rnd, level)),
  // 10-3, 10-4
  modNo: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => blocksSum10(r, l, false, false), rodsAll10, blocksPick10, addWhich10, (r: Rnd, l: Level) => tradeWhich10(r, l, false), (r: Rnd, l: Level) => missDigit10(r, l, false)][i](rnd, level)),
  modR: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => blocksSum10(r, l, true, false), cubesLeft10, flatsAfter10, (r: Rnd, l: Level) => tradeWhich10(r, l, true), (r: Rnd, l: Level) => blocksSum10(r, l, true, true), afterTrades10][i](rnd, level)),
  breakApart: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => breakPart10(r, l, 0), (r: Rnd, l: Level) => breakPart10(r, l, 2), breakSteps10, breakWhich10, breakEnd10, breakNext10][i](rnd, level)),
  // 10-5
  expanded: (rnd: Rnd): Question[] => six((i, level) => [expWhich10, (r: Rnd, l: Level) => expTens10(r, l, false), (r: Rnd, l: Level) => expSum10(r, l, true, false), (r: Rnd, l: Level) => expTens10(r, l, true), (r: Rnd, l: Level) => expSum10(r, l, true, true), expMakes10][i](rnd, level)),
  columns: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => colSum10(r, l, false, false), (r: Rnd, l: Level) => colSum10(r, l, true, false, true), carryH10, (r: Rnd, l: Level) => missDigit10(r, l, true), (r: Rnd, l: Level) => colSum10(r, l, true, true), colFix10][i](rnd, level)),
  mixed: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = pair10(rnd, false, false); return sumQ10(level, `${a} + ${b} = ___`, a, b); }
      case 1: { const [a, b] = pair10(rnd, true, false, [2, 8], [0, 0]); return sumQ10(level, `${a} + ${b} = ___`, a, b); }
      case 2: { const [a, b] = pair10(rnd, false, true); return sumQ10(level, `${a} + ${b} = ___`, a, b); }
      case 3: return three3n10(rnd, level);
      case 4: { const [a, b] = pair10(rnd, true, true); return sumQ10(level, `${a} + ${b} = ___`, a, b); }
      default: return whichTwo10(rnd, level);
    }
  }),
  // 10-6
  word: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return storyQ10(rnd, level, "add", false, false);
      case 1: return storyQ10(rnd, level, "join", false, false);
      case 2: return storyQ10(rnd, level, "more", true, false);
      case 3: return storyQ10(rnd, level, "add", false, true);
      case 4: return storyQ10(rnd, level, "three", true, true);
      default: return storyQ10(rnd, level, "both", true, true);
    }
  }),
  complete: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return missPart10(rnd, level, "after", false, false);
      case 1: return missPart10(rnd, level, "before", false, false);
      case 2: return missPart10(rnd, level, "hund", false, false);
      case 3: return missPart10(rnd, level, "after", true, false);
      case 4: return missPart10(rnd, level, "before", true, true);
      default: return missPart10(rnd, level, "three", true, true);
    }
  }),
  // 10-7
  writeSent: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return sentBlocks10(rnd, level);
      case 1: return sentStory10(rnd, level, "join", false, false);
      case 2: return sentStory10(rnd, level, "add", true, false);
      case 3: return sentLine10(rnd, level);
      case 4: return sentStory10(rnd, level, "three", true, true);
      default: return sentStory10(rnd, level, "more", true, true);
    }
  }),
  balance: (rnd: Rnd): Question[] => six((i, level) => balance10(rnd, level, ([0, 1, 2, 3, 4, 5] as const)[i])),
};

const ADD10I: IntroPart = { heading: "Adding 10 and 100", text: "Adding 100 makes the hundreds digit 1 more; adding 10 makes the tens digit 1 more. The other digits stay. When 9 tens get 1 more ten, they make a new hundred: the tens digit becomes 0 and the hundreds digit goes up. To find the number added, see which digit changed and by how much. To find the start, go back. To add hundreds and tens, add the hundreds first, then the tens." };
const LINE10I: IntroPart = { heading: "Open number lines", text: "Break apart the number you add into hundreds, tens and ones, and make one jump for each: hundreds first, then tens, then ones. Each stop is the number so far, and the last stop is the sum. A missing jump is what the other jumps leave of the number added. You can also jump to the next hundred first, or jump a whole hundred and then a little back." };
const MOD10I: IntroPart = { heading: "Adding with blocks", text: "A flat is 100, a rod is 10 and a cube is 1. Put the two numbers on the mat: flats under hundreds, rods under tens, cubes under ones. To add, count the flats, the rods and the cubes of both rows. If the cubes and the rods each make 9 or fewer, no trade is needed. To find the blocks to add, see how many more flats, rods and cubes the sum has. A missing digit: its place and the other number's digit must make the sum's digit." };
const TRADE10I: IntroPart = { heading: "Trading blocks", text: "When the cubes make 10 or more, trade 10 cubes for 1 rod. When the rods make 10 or more, with that new rod, trade 10 rods for 1 flat. A trade of rods is needed when the tens make 10 or more. After every trade, no place has more than 9 blocks." };
const BREAK10I: IntroPart = { heading: "Break apart to add", text: "Break apart the number you add into its hundreds, tens and ones, and add one part at a time: the hundreds, then the tens, then the ones. Each part is worth its place: 3 hundreds is 300, 4 tens is 40. When the tens pass 9, the hundreds digit goes up; when the ones pass 9, the tens digit goes up. To make the next hundred first, take from the number you add what the first number needs, then add the rest." };
const EXP10I: IntroPart = { heading: "Expanded form", text: "Write both numbers in expanded form: each digit is worth its place. Add the hundreds, the tens and the ones: three parts. If the ones make 10 or more, one ten goes to the tens; if the tens make 100 or more, one hundred goes to the hundreds. Then put the parts together. To find which addition has a sum, add each one." };
const COL10I: IntroPart = { heading: "Adding in columns", text: "Write hundreds under hundreds, tens under tens and ones under ones. Add the ones first: with 10 or more, write the ones digit and put the new ten in the small box over the tens. Then add the tens with that ten: 10 tens or more make a new hundred for the box over the hundreds. Then add the hundreds. A sum 10 too small missed a new ten; 100 too small missed a new hundred." };
const MIX10I: IntroPart = { heading: "Adding to 1,000", text: "Use the way you like: blocks, a number line, expanded form or columns. Add the ones, the tens and the hundreds, and make a new ten or a new hundred when a place has 10 or more. With three numbers, add two, then the third. To find two numbers with a sum, add each pair." };
const STORY10I: IntroPart = { heading: "Story problems", text: "Find what is known and what is asked. Some come or two kinds are put together: add. \"More than\" another amount: add the more to it. Three amounts in all: add all three. \"In all\" after \"more than\": first find the bigger amount, then add both." };
const FILL10I: IntroPart = { heading: "Complete the sentence", text: "If the sum is missing, add. If a part is missing, count on from the part you know to the sum: hundreds, then tens, then ones. Taking each digit smaller from bigger is a mistake when a digit of the sum is smaller. With three numbers, add the two you know first. The blank is never the total. Check: put the number in the blank and add." };
const SENT10I: IntroPart = { heading: "Which sentence?", text: "An addition sentence tells a story when it is true and has the story's numbers and its answer. A sentence with a wrong sum is false. A sentence that leaves out a number, or has a number the story does not have, does not tell it. Blocks and number lines show their numbers too: the rows of blocks, the start and the jumps." };
const BAL10I: IntroPart = { heading: "Balance", text: "= means both sides make the same number. Order does not change a sum. Work out the side you know, then find the number that makes the other side the same. Or see how the numbers change: if a number on the other side is 100 more, the blank is 100 less; if it is 5 less, the blank is 5 more. The total is never the blank." };

const T10I = {
  ten100: [ADD10I, ex("196 + 10: 9 tens and 1 more ten make a new hundred, so it is **2 hundreds and 6 ones**. 175 and 1 hundred and 4 tens: 275, then 285, 295, 305, 315.")],
  lines: [LINE10I, ex("164 + 238: jump 200 to 364, jump 30 to 394, then jump 8 to **402, the end**. 199 more than 164: jump 200, then 1 back.")],
  modNo: [MOD10I, ex("143 and 125 on the mat: 2 flats, 6 rods and 8 cubes, so **2 hundreds, 6 tens and 8 ones** in all.")],
  modR: [MOD10I, TRADE10I, ex("158 and 167: 15 cubes are 1 rod and 5 cubes; 12 rods are 1 flat and 2 rods; so **3 hundreds, 2 tens and 5 ones**.")],
  breakApart: [BREAK10I, ex("176 + 248: add 2 hundreds to 376, then 4 tens to 416, then 8 ones to **424 at the end**. Or 24 of 248 make 200, and 224 is left.")],
  expanded: [EXP10I, ex("158 and 167: the hundreds make 200, the tens 110 and the ones 15. 200, 110 and 15 make **3 hundreds, 2 tens and 5 ones**.")],
  columns: [COL10I, ex("167 and 158 in columns: ones 15, write 5 and a new ten; tens 12, write 2 and a new hundred; hundreds 3: **3 hundreds, 2 tens, 5 ones**.")],
  mixed: [MIX10I, ex("149 + 176: 15 ones, 12 tens with the new ten, 3 hundreds with the new hundred: **3 hundreds, 2 tens and 5 ones**.")],
  word: [STORY10I, ex("A jar has 145 shells. A box has 128 more than the jar: 273. In all they have **418 shells**.")],
  complete: [FILL10I, ex("164 + ___ = 400: count on 36 to 200, then 200 more to 400, so **236 goes in the blank**.")],
  writeSent: [SENT10I, ex("A jar has 145 shells and a box has 128: **145 + 128 = 273** tells it.")],
  balance: [BAL10I, ex("146 + 125 = 150 + ___: 150 is 4 more than 146, so the blank is 4 less than 125: **121 goes in the blank**.")],
};

/** The chapters of Topic 10, in course order. */
export const CHAPTERS: GkChapter[] = [
  C("10.1.1", T10I.ten100, T10.ten100),
  C("10.2.1", T10I.lines, T10.lines),
  C("10.3.1", T10I.modNo, T10.modNo),
  C("10.4.1", T10I.modR, T10.modR),
  C("10.4.2", T10I.breakApart, T10.breakApart),
  C("10.5.1", T10I.expanded, T10.expanded),
  C("10.5.2", T10I.columns, T10.columns),
  C("10.5.3", T10I.mixed, T10.mixed),
  C("10.6.1", T10I.word, T10.word),
  C("10.6.2", T10I.complete, T10.complete),
  C("10.7.1", T10I.writeSent, T10.writeSent),
  C("10.7.2", T10I.balance, T10.balance),
];
