// Math mode M9, Grade 2 Topic 11 (split from src/math/g2.ts, audit T2: one file per Topic).
// ==== Topic 11: Subtract Within 1,000 Using Models and Strategies. Grade 1 subtracts tens and two-digit numbers to 100;
// Grade 2 Topics 5 and 6 subtract two-digit numbers (open lines, a broken rod, columns), Topic 9 counts back by tens and
// hundreds, and Topic 10 adds within 1,000. Topic 11 goes further (Common Core 2.NBT.B.7, 2.NBT.B.8, 2.NBT.B.9,
// 2.OA.A.1): tens and hundreds taken away as equations (across a hundred, the number taken or the start to find, hundreds
// and tens at once), breaking apart the number taken away (its parts, the steps, back to a hundred first), open number
// lines going back (a jump or a stop to find, counting on to subtract, a whole hundred back and a little on), blocks on
// a mat with the blocks taken crossed out (without a break, with a broken rod, a broken flat or both), expanded form
// place by place (renaming a number with a broken ten or hundred), subtraction across zeros, a child's wrong difference
// explained, Grade 2's own three-digit stories (take from, take apart, compare, fewer, the change unknown, two steps),
// missing numbers anywhere, sentences for stories, blocks and number lines, and balanced subtraction equations ====
import { cap, ex, type GkChapter, int, NAMES, type Opt, pick, pickOne, type Rnd, shuffled, six } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import { numQ, textQ } from "../g1";
import type { CountPic } from "../../render/art-count";
import { C, checked, ev, fillIn, holds, nq9, num9, open, re9, sides, total } from "./shared";
import { blocks9, exp9, fl9, h9, H9, o9, On9, pl9, t9, Tn9 } from "./t09";
import { absDig10, D10, numsOf10, reg10 } from "./t10";

/** Whether a − b breaks a ten (the ones on top are fewer) and a hundred (the tens on top, after that, are fewer). */
const reg11 = (a: number, b: number) => { const ten = o9(a) < o9(b); return { ten, hund: t9(a) - (ten ? 1 : 0) < t9(b) }; };
/** a (hundreds from aH) and b (hundreds from bH; 0 for a two-digit b), every other digit 1 to 9, with the breaks asked
 *  and a difference of at least `min`. */
function pair11(rnd: Rnd, ten: boolean, hund: boolean, aH: [number, number] = [3, 8], bH: [number, number] = [1, 3], min = 100): [number, number] {
  return re9(() => {
    const a = 100 * int(rnd, ...aH) + 10 * int(rnd, 1, 9) + int(rnd, 1, 9), b = 100 * int(rnd, ...bH) + 10 * int(rnd, 1, 9) + int(rnd, 1, 9), r = reg11(a, b);
    return r.ten === ten && r.hund === hund && a - b >= min && o9(a - b) > 0 && t9(a - b) > 0 ? ([a, b] as [number, number]) : undefined;
  });
}
/** "Ones: 3 is less than 8: break a ten, 13 − 8 = 5. Tens: 4 − 1 = 3 after the break; 3 − 2 = 1. Hundreds: 6 − 2 = 4." */
function why11(a: number, b: number): string {
  const { ten, hund } = reg11(a, b), d = a - b, [ha, ta, oa] = D10(a), [hb, tb, ob] = D10(b), [hd, td, od] = D10(d);
  const hs = (h: number) => (hb ? `${h} − ${hb} = ${hd}` : `${H9(h)} ${h === 1 ? "stays" : "stay"}`);
  if (ten && ta === 0) return `Ones: ${oa} is less than ${ob}, and there are 0 tens: break a hundred into 10 tens, then a ten into 10 ones: 9 tens and ${oa + 10} ones. Ones: ${oa + 10} − ${ob} = ${od}. Tens: 9 − ${tb} = ${td}. Hundreds: ${ha} − 1 = ${ha - 1} after the break; ${hs(ha - 1)}. So ${d}.`;
  const ones = ten ? `Ones: ${oa} is less than ${ob}: break a ten, ${oa + 10} − ${ob} = ${od}.` : `Ones: ${oa} − ${ob} = ${od}.`;
  const t1 = ta - (ten ? 1 : 0), tens = `Tens: ${ten ? `${ta} − 1 = ${t1} after the break; ` : ""}${hund ? `${t1} is less than ${tb}: break a hundred, ${t1 + 10} − ${tb} = ${td}.` : `${t1} − ${tb} = ${td}.`}`;
  return `${ones} ${tens} Hundreds: ${hund ? `${ha} − 1 = ${ha - 1} after the break; ` : ""}${hs(ha - (hund ? 1 : 0))}. So ${d}.`;
}
/** Each smaller digit taken from the bigger one, place by place (the slip of a child who never breaks a ten). */
const absDig11 = (a: number, b: number) => absDig10(a, b);
/** The usual mistakes in a difference: a break never made, a broken place still counted, a break made where none is. */
function difMist11(a: number, b: number): [number, string][] {
  const d = a - b, { ten, hund } = reg11(a, b), l: [number, string][] = [];
  if (ten || hund) l.push([absDig11(a, b), "Each smaller digit was taken from the bigger one. When the top digit is smaller, break a ten or a hundred."]);
  if (ten) l.push([d + 10, "A ten was broken for the ones, so the tens have 1 ten fewer."]);
  if (hund) l.push([d + 100, "A hundred was broken for the tens, so the hundreds have 1 hundred fewer."]);
  if (ten && hund) l.push([d + 110, "Both broken places still count: the tens and the hundreds each have 1 fewer."]);
  if (!ten) l.push([d - 10, `No ten needs breaking: ${pl9(o9(a), "one is", "ones are")} enough to take ${o9(b)}.`]);
  if (!hund) l.push([d - 100, "No hundred needs breaking: there are enough tens."]);
  if (t9(d) !== o9(d)) l.push([100 * h9(d) + 10 * o9(d) + t9(d), "The tens and the ones are swapped."]);
  return l;
}
/** A difference to find, with its usual mistakes first. */
const difQ11 = (level: Level, question: string, a: number, b: number, more: [number, string][] = [], extra: Partial<Question> = {}) =>
  nq9(level, question, a - b, [...more, ...difMist11(a, b)].map(([x, t]): [number, string] => [x, `${t} ${why11(a, b)}`]), `${a - b}. ${why11(a, b)}`, extra);
/** No side goes below 0 on the way, and no side passes 1,000. */
const ok11 = (eq: string) => eq.split(" = ").every((s) => { const w = s.trim().split(" "); let r = Number(w[0]); for (let i = 1; i < w.length; i += 2) { r += (w[i] === "+" ? 1 : -1) * Number(w[i + 1]); if (r < 0) return false; } return r <= 1000 && Number(w[0]) <= 1000; });
/** An equation to 1,000 with one blank (+ and −), worked out and checked; the blank is found from two tries. */
function eq11(rnd: Rnd, level: Level, eq: string, mist: [number, string][], how: string, pre = "", hi = 1000): Question {
  const g = (x: number) => { const [l, r] = fillIn(eq, x).split(" = "); return ev(l) - ev(r); }, k = g(1) - g(0), n = -g(0) / k;
  if (!Number.isInteger(n) || n < 0 || n > hi || !holds(fillIn(eq, n)) || !ok11(fillIn(eq, n))) throw new Error(`eq11: ${eq}`);
  const f = (o: number) => fillIn(eq, o), cands = [...mist, ...shuffled(rnd, [n + 10, n - 10, n + 1, n - 1, n + 100, n - 100]).map((o): [number, string] => [o, "Check it:"])];
  return numQ(level, pre ? `${pre} ${eq}` : eq, n, cands.filter(([o]) => o >= 0 && o <= hi && ok11(f(o))).map(([o, t]) => [o, `${t} ${sides(f(o))}`]), `${n}. ${how ? `${how} ` : ""}${checked(f(n))}`, { shuffle: true }, hi);
}
/** The blocks of a with b crossed out, a ten or a hundred broken where the subtraction needs it. */
const ps11 = (a: number, b: number): CountPic => { const { ten, hund } = reg11(a, b); return { kind: "placeSub", a: D10(a), away: D10(b), ...(ten || hund ? { brk: [hund, ten] as [boolean, boolean] } : {}) }; };
/** Count on from b to a by the next hundred, the hundreds and the rest: "Count on from 387: 400, 600, then 612." */
const countOn11 = (b: number, a: number) => {
  const nx = 100 * (h9(b) + 1);
  if (a <= nx) return `Count on from ${b} to ${a}: ${a - b}.`;
  const m = h9(a - nx), j = [nx - b, 100 * m, a - nx - 100 * m].filter((v) => v > 0), stops = [nx, nx + 100 * m, a].filter((v, i, l) => !i || v !== l[i - 1]);
  return `Count on from ${b}: ${stops.join(", ")}. The jumps ${j.join(", ")} make ${a - b}.`;
};

// ---- 11-1: taking away tens and hundreds ----
/** "746 − 300 = ___" */
function minusH11(rnd: Rnd, level: Level): Question {
  const k = int(rnd, 1, 3), a = num9(rnd, 100 * (k + 2) + 11, 989, (x) => o9(x) > 0 && t9(x) > 0), r = a - 100 * k, why = `${100 * k} is ${H9(k)}: the hundreds digit goes down by ${k}, from ${h9(a)} to ${h9(r)}. The tens and the ones stay.`;
  return nq9(level, `${a} − ${100 * k} = ___`, r, [[a - 10 * k, `${a - 10 * k} takes away only ${Tn9(k)}. ${why}`], [a - k, `${a - k} takes away only ${On9(k)}. ${why}`], [r - 100, `${r - 100} takes away ${H9(k + 1)}. ${why}`], [r - 10, `${r - 10} takes away 1 ten too many. ${why}`]], `${r}. ${why}`);
}
/** "746 − 30 = ___" (`cross`: fewer tens than taken, so a hundred is broken). */
function minusT11(rnd: Rnd, level: Level, cross: boolean): Question {
  return re9(() => {
    const k = int(rnd, 2, 6), a = num9(rnd, 211, 989, (x) => o9(x) > 0 && (cross ? t9(x) < k : t9(x) >= k + 1)), r = a - 10 * k;
    const why = cross ? `${t9(a)} tens are fewer than ${k}: break a hundred, ${t9(a) + 10} tens − ${k} tens = ${t9(r)} tens. The hundreds go from ${h9(a)} to ${h9(r)}; the ones stay ${o9(a)}.` : `${10 * k} is ${Tn9(k)}: the tens digit goes down by ${k}, from ${t9(a)} to ${t9(r)}. The hundreds and the ones stay.`;
    const c: [number, string][] = cross ? [[r + 100, `A hundred was broken: the hundreds digit goes down too. ${why}`], [100 * h9(a) + 10 * (k - t9(a)) + o9(a), `${k} − ${t9(a)} takes the top digit from the bottom one. ${why}`], [a - 100 * k, `That takes away ${H9(k)}, not ${Tn9(k)}. ${why}`], [r - 10, `Count the tens again. ${why}`]]
      : [[a - 100 * k, `${a - 100 * k} takes away ${H9(k)}, not ${Tn9(k)}. ${why}`], [a - k, `${a - k} takes away only ${On9(k)}. ${why}`], [r - 10, `${r - 10} takes away ${Tn9(k + 1)}. ${why}`], [r + 10, `${r + 10} takes away ${Tn9(k - 1)}. ${why}`]];
    return r < 100 ? undefined : nq9(level, `${a} − ${10 * k} = ___`, r, c, `${r}. ${why}`);
  });
}
/** "746 − ___ = 446" (some tens or some hundreds). */
function missTake11(rnd: Rnd, level: Level): Question {
  const hund = rnd() < 0.5, k = int(rnd, 2, 5), d = (hund ? 100 : 10) * k;
  const a = num9(rnd, 100 + d + 11, 989, (x) => o9(x) > 0 && t9(x) > 0 && (hund || t9(x) - k >= 1)), b = a - d;
  const how = hund ? `From ${a} to ${b} only the hundreds digit changes, from ${h9(a)} to ${h9(b)}: ${H9(k)} less, ${d}.` : `From ${a} to ${b} only the tens digit changes, from ${t9(a)} to ${t9(b)}: ${Tn9(k)} less, ${d}.`;
  return eq11(rnd, level, `${a} − ___ = ${b}`, [[k, `${k} is how much the digit changes, but the digit is in the ${hund ? "hundreds" : "tens"} place.`], [hund ? 10 * k : 100 * k, `Look again at which digit changes: the ${hund ? "hundreds" : "tens"} digit.`], [b, `${b} is what is left; the blank is what is taken away.`]], how);
}
/** "___ − 40 = 386" (the start: add the tens back, across a hundred). */
function startT11(rnd: Rnd, level: Level): Question {
  return re9(() => {
    const k = int(rnd, 2, 7), b = num9(rnd, 211, 889, (x) => o9(x) > 0 && t9(x) + k >= 10 && t9(x) + k <= 18), s = b + 10 * k;
    if (s > 999 || t9(s) === 0) return undefined;
    const why = `Add back what was taken: ${b} + ${10 * k}. ${t9(b)} tens and ${k} tens make ${t9(b) + k} tens, a new hundred: ${s}. Check: ${s} − ${10 * k} = ${b}.`;
    return nq9(level, `___ − ${10 * k} = ${b}`, s, [[b - 10 * k, `That takes away again; the start is more than ${b}. ${why}`], [s - 100, `The tens make a new hundred. ${why}`], [b + 100 * k, `That adds ${H9(k)}, not ${Tn9(k)}. ${why}`], [s + 10, `Count the tens again. ${why}`]], `${s}. ${why}`);
  });
}
/** "735 − 240 = ___" (hundreds and tens at once; the tens break a hundred). */
function minusHT11(rnd: Rnd, level: Level): Question {
  return re9(() => {
    const j = int(rnd, 1, 3), k = int(rnd, 2, 8), a = num9(rnd, 311, 989, (x) => o9(x) > 0 && t9(x) < k && h9(x) > j + 1), r = a - 100 * j - 10 * k;
    if (j === k || t9(r) === 0) return undefined;
    const why = `${100 * j + 10 * k} is ${H9(j)} and ${Tn9(k)}. ${cap(H9(j))} less: ${a - 100 * j}. ${cap(Tn9(k))} less: there are only ${Tn9(t9(a))}, so a hundred is broken: ${r}.`;
    return nq9(level, `${a} − ${100 * j + 10 * k} = ___`, r, [[r + 100, `A hundred was broken for the tens: the hundreds digit goes down 1 more. ${why}`], [a - 10 * j - 100 * k, `That swaps the hundreds and the tens. ${why}`], [a - 100 * j, `The ${Tn9(k)} are left out. ${why}`], [100 * (h9(a) - j) + 10 * (k - t9(a)) + o9(a), `${k} − ${t9(a)} takes the top digit from the bottom one. ${why}`]], `${r}. ${why}`);
  });
}

// ---- 11-2: breaking apart the number taken away; open number lines going back ----
const parts11 = (b: number) => [100 * h9(b), 10 * t9(b), o9(b)].filter((x) => x > 0);
/** "687 − 254 = 687 − 200 − 50 − ___" (`part`: 0 the ones are missing, 2 the hundreds). */
function breakPart11(rnd: Rnd, level: Level, part: 0 | 2): Question {
  const [a, b] = pair11(rnd, false, false), [h, t, o] = D10(b), terms = [100 * h, 10 * t, o].map((x, i) => (2 - i === part ? "___" : String(x)));
  const how = `${b} is ${H9(h)}, ${Tn9(t)} and ${On9(o)}: take away ${100 * h}, ${10 * t} and ${o}.`;
  const mist: [number, string][] = part === 0 ? [[10 * o, `${b} has ${On9(o)}, worth ${o}.`], [t, `${t} is the tens digit; the ones part is ${o}.`], [o9(a - b), "That is the ones digit of the difference."]]
    : [[h, `${h} is the digit; it is worth ${100 * h}.`], [10 * h, `The ${h} is in the hundreds place: ${100 * h}.`], [b, `${b} is the whole number; the blank is its hundreds part.`]];
  return eq11(rnd, level, `${a} − ${b} = ${a} − ${terms.join(" − ")}`, mist, how);
}
/** "Take 254 from 637 in steps: first 200, then 50, then 4. Where are you after taking away 50?" (the tens break a hundred). */
function breakSteps11(rnd: Rnd, level: Level): Question {
  const [a, b] = pair11(rnd, false, true), [h, t, o] = D10(b), x = a - 100 * h - 10 * t, why = `${a} − ${100 * h} = ${a - 100 * h}. Then ${10 * t} less: there are only ${Tn9(t9(a))}, so a hundred is broken: ${x}.`;
  return nq9(level, `Take ${b} from ${a} in steps: first ${100 * h}, then ${10 * t}, then ${o}. Where are you after taking away ${10 * t}?`, x, [[x + 100, `A hundred was broken for the tens: the hundreds digit goes down too. ${why}`], [a - b, `${a - b} is after the last step, the ${o}. ${why}`], [a - 10 * t, `The ${100 * h} comes first. ${why}`], [a - 100 * h, `That is before the ${10 * t}. ${why}`]], `${x}. ${why}`);
}
/** "Which way breaks apart 243 to take it from 716?" */
function breakWhich11(rnd: Rnd, level: Level): Question {
  const [a, b] = re9(() => { const p = pair11(rnd, rnd() < 0.5, false); return t9(p[1]) !== o9(p[1]) ? p : undefined; }), [h, t, o] = D10(b), d = a - b, why = `${b} is ${100 * h}, ${10 * t} and ${o}.`;
  const right = `${a} − ${100 * h} − ${10 * t} − ${o}`;
  const c: [string, string][] = [[`${a} − ${100 * h} − ${t} − ${o}`, `The ${t} is ${Tn9(t)}, worth ${10 * t}. ${why}`], [`${a} − ${10 * h} − ${10 * t} − ${o}`, `The ${h} is ${H9(h)}, worth ${100 * h}. ${why}`], [`${a} − ${100 * h} − ${10 * t} − ${10 * o}`, `The ${o} is ${On9(o)}, worth ${o}. ${why}`], [`${a} − ${100 * h} − ${10 * o} − ${t}`, `The tens and the ones are swapped. ${why}`]];
  return textQ(level, `Which way breaks apart ${b} to take it from ${a}?`, right, shuffled(rnd, c).filter(([x]) => ev(x) !== d && ok11(`${x} = 0`)), `${right}. ${why} So ${right} = ${d}.`);
}
/** "Take 368 from 745: take away 300, then 60, then 8. Where do you end?" (both breaks). */
function breakEnd11(rnd: Rnd, level: Level): Question {
  const [a, b] = pair11(rnd, true, true, [5, 9]), [h, t] = D10(b), x2 = a - 100 * h - 10 * t;
  return difQ11(level, `Take ${b} from ${a}: take away ${100 * h}, then ${10 * t}, then ${o9(b)}. Where do you end?`, a, b, [[x2, `${x2} is before the last step, the ${o9(b)}.`]]);
}
/** "Back to a hundred first: 623 − 145 = 600 − ___" */
function breakBack11(rnd: Rnd, level: Level): Question {
  return re9(() => {
    const a = num9(rnd, 311, 989, (n) => n % 100 >= 11 && n % 100 <= 49 && o9(n) > 0), r = a % 100, b = num9(rnd, 110, 399, (n) => o9(n) > 0 && t9(n) > 0 && n % 100 > r), H = a - r;
    if (a - b < 100 || b - r < 100) return undefined;
    const how = `${a} − ${r} = ${H}: that is ${r} of ${b} taken away. ${b} − ${r} = ${b - r} is left to take away.`;
    return eq11(rnd, level, `${a} − ${b} = ${H} − ___`, [[b + r, `The ${r} is part of ${b}: take it away from ${b}, do not add it.`], [b, `${r} of ${b} is already taken away to get ${H}.`], [r, `${r} gets back to ${H}; the blank is the rest of ${b}.`]], how, "Back to a hundred first:");
  });
}
const walk11 = (a: number, st: number[]) => st.map((x, i) => `jump ${x < 0 ? "back" : "on"} ${Math.abs(x)} to ${a + total(st.slice(0, i + 1))}`).join(", ");
const back11 = (b: number) => parts11(b).map((x) => -x);
/** "Where does the number line end?" (jumps back by the hundreds, tens and ones of b). */
function lineEnd11(rnd: Rnd, level: Level): Question {
  const [a, b] = re9(() => { const p = pair11(rnd, false, false); return t9(p[1]) !== o9(p[1]) ? p : undefined; }), st = back11(b), why = `Start at ${a}: ${walk11(a, st)}.`;
  return nq9(level, "Where does the number line end?", a - b, [[a - b + o9(b), `The jump back of ${o9(b)} is left out. ${why}`], [a - 100 * h9(b) - t9(b) - 10 * o9(b), `The tens and the ones are swapped. ${why}`], [a + b, `The jumps go back: take away. ${why}`], [a - b - 10, `Count the tens again. ${why}`]], `${a - b}. ${why}`, { pic: open(a, st) });
}
/** "Which subtraction does the number line show?" (the end shown). */
function lineWhich11(rnd: Rnd, level: Level): Question {
  const [a, b] = re9(() => { const p = pair11(rnd, true, false); return t9(p[1]) !== o9(p[1]) && h9(p[1]) !== t9(p[1]) ? p : undefined; }), st = back11(b), why = `It starts at ${a}, and the jumps back ${parts11(b).join(", ")} make ${b}.`;
  const [h, t, o] = D10(b), c: [number, string][] = [[100 * h + 10 * o + t, `The jumps are ${10 * t} and ${o}: the tens and the ones are swapped.`], [b - o, `The jump of ${o} is left out.`], [100 * t + 10 * h + o, `The jumps are ${100 * h} and ${10 * t}: the hundreds and the tens are swapped.`], [a - b, `${a - b} is where it ends, not the number taken away.`]];
  return textQ(level, "Which subtraction does the number line show?", `${a} − ${b}`, c.filter(([x]) => x < a).map(([x, w]) => [`${a} − ${x}`, `${w} ${why}`]), `${a} − ${b}. ${why}`, { pic: open(a, st, { end: true }) });
}
/** "How big is the jump with the question mark?" (the hundreds or the tens jump back; the end shown). */
function lineJump11(rnd: Rnd, level: Level): Question {
  const [a, b] = re9(() => { const p = pair11(rnd, true, false); return h9(p[1]) !== t9(p[1]) ? p : undefined; }), st = back11(b), k = int(rnd, 0, 1), x = -st[k], dg = k ? t9(b) : h9(b);
  const why = `From ${a} back to ${a - b} is ${b} in all. The other jumps are ${parts11(b).filter((_, i) => i !== k).join(" and ")}, so this jump is ${x}.`;
  return nq9(level, "How big is the jump with the question mark?", x, [[dg, `${dg} is the digit, but the jump is ${k ? "tens" : "hundreds"}. ${why}`], [k ? 100 * dg : 10 * dg, `That is ${k ? "hundreds" : "tens"}, the wrong place. ${why}`], [b, `${b} is all the jumps together. ${why}`], [x + (k ? 10 : 100), `Look at the end again. ${why}`]], `${x}. ${why}`, { pic: open(a, st, { end: true, askStep: k }) });
}
/** "Which number belongs at the stop with no number?" (after the hundreds and the tens back; a hundred is broken). */
function lineStop11(rnd: Rnd, level: Level): Question {
  const [a, b] = pair11(rnd, false, true), st = back11(b), x = a + st[0] + st[1];
  const why = `Start at ${a}: jump back ${-st[0]} to ${a + st[0]}, then jump back ${-st[1]}: there are only ${Tn9(t9(a))}, so ${x}.`;
  return nq9(level, "Which number belongs at the stop with no number?", x, [[x + 100, `A hundred was broken for the tens. ${why}`], [a + st[1], `The jump of ${-st[0]} comes first. ${why}`], [a - b, `${a - b} is the end, after the jump of ${o9(b)}. ${why}`], [x - 10, `Count the tens again. ${why}`]], `${x}. ${why}`, { pic: open(a, st, { end: true, hide: [2] }) });
}
/** "The jumps count on from 387 to 612. What is 612 − 387?" (to the next hundred, the hundreds, the rest). */
function lineOn11(rnd: Rnd, level: Level): Question {
  return re9(() => {
    const b = num9(rnd, 151, 589, (n) => n % 100 >= 51 && o9(n) > 0 && t9(n) < 9), x = 100 - (b % 100), m = int(rnd, 1, 3), r = 10 * int(rnd, 1, 8) + int(rnd, 1, 9), a = b + x + 100 * m + r;
    if (a > 989 || reg11(a, b).ten === false) return undefined;
    const why = countOn11(b, a);
    return nq9(level, `The jumps count on from ${b} to ${a}. What is ${a} − ${b}?`, a - b, [[100 * m + r, `The first jump, ${x}, is left out. ${why}`], [x + r, `The jump of ${100 * m} is left out. ${why}`], ...difMist11(a, b).map(([v, t]): [number, string] => [v, `${t} ${why}`])], `${a - b}. ${why}`, { pic: open(b, [x, 100 * m, r], { end: true }) });
  });
}
/** "Take 298 from 743: jump 300 back, then 2 on. Where do you end?" */
function lineBack11(rnd: Rnd, level: Level): Question {
  return re9(() => {
    const m = int(rnd, 2, 4), k = int(rnd, 1, 4), b = 100 * m - k, a = num9(rnd, b + 111, 989, (n) => o9(n) >= 1 && t9(n) >= 1), d = a - b;
    if (o9(a) === k || t9(d) === 0) return undefined;
    const why = `${b} is ${k} less than ${100 * m}: jump back ${100 * m} to ${a - 100 * m}. That took ${k} too many, so jump on ${k} to ${d}.`;
    return nq9(level, `Take ${b} from ${a}: jump ${100 * m} back, then ${k} on. Where do you end?`, d, [[a - 100 * m, `Do not forget the jump of ${k} on. ${why}`], [d - 2 * k, `Jump ${k} on, not back. ${why}`], [d + k, `Jump on only ${k}. ${why}`], [d - 10, `Check the jumps again. ${why}`]], `${d}. ${why}`, { pic: open(a, [-100 * m, k]) });
  });
}

// ---- 11-3: blocks on a mat, the blocks taken away crossed out ----
const LEFT11 = "Take away the crossed-out blocks. What number is left?";
/** "Take away the crossed-out blocks. What number is left?" */
function blocksLeft11(rnd: Rnd, level: Level, ten: boolean, hund: boolean): Question {
  const [a, b] = pair11(rnd, ten, hund, [3, 6], [1, 2]);
  const more: [number, string][] = [[a, `${a} is all the blocks; take away the crossed-out ones.`], [b, `${b} is the crossed-out blocks; count what is left.`]];
  return difQ11(level, LEFT11, a, b, more, { pic: ps11(a, b) });
}
/** "How many rods are left?" (`hund`: a flat broken into 10 rods). */
function rodsLeft11(rnd: Rnd, level: Level, hund: boolean): Question {
  const [a, b] = pair11(rnd, false, hund, [3, 6], [1, 2]), T = t9(a - b), why = hund ? `${cap(pl9(t9(a), "rod", "rods"))} and the 10 rods of the broken flat make ${t9(a) + 10} rods; ${t9(b)} are crossed out: ${t9(a) + 10} − ${t9(b)} = ${T}.` : `${t9(a)} rods, ${t9(b)} crossed out: ${t9(a)} − ${t9(b)} = ${T}.`;
  const c: [number, string][] = hund ? [[t9(b) - t9(a), `That takes the top digit from the bottom one; count the rods of the broken flat too. ${why}`], [t9(b), `${t9(b)} rods are crossed out, not left. ${why}`], [t9(a) + 10, `That is every rod; take away the crossed-out ones. ${why}`], [T + 1, `Count again. ${why}`]]
    : [[t9(b), `${t9(b)} rods are crossed out, not left. ${why}`], [t9(a), `${t9(a)} is every rod; take away the crossed-out ones. ${why}`], [10 * T, `Each rod is 10, but the question asks how many rods. ${why}`], [T + 1, `Count again. ${why}`]];
  return nq9(level, "How many rods are left?", T, c, `${T}. ${why}`, { pic: ps11(a, b) }, 99);
}
/** "Which blocks are left after 587 − 243?" (picture answers). */
function blocksPick11(rnd: Rnd, level: Level): Question {
  const [a, b] = pair11(rnd, false, false, [3, 6], [1, 2]), d = a - b, [H, T, O] = D10(d);
  const opts: Opt[] = [{ label: fl9(H, T, O), pic: blocks9(H, T, O, true), ok: true, why: `${cap(fl9(...D10(a)))}, take away ${fl9(...D10(b))}: ${d}.` }];
  const c: [number[], string][] = [[[H, O, T], "The rods and the cubes are swapped"], [[H + h9(b), T, O], `The flats of ${b} are not taken away`], [[H, T + t9(b), O], `The rods of ${b} are not taken away`], [[H, T, O + o9(b)], `The cubes of ${b} are not taken away`], [[H - 1, T, O], "There is 1 flat too few"]];
  for (const [[x, y, z], w] of shuffled(rnd, c)) {
    if (x < 1 || x > 9 || y < 0 || z < 0 || y > 9 || z > 9 || 100 * x + 10 * y + z === d || opts.some((p) => p.label === fl9(x, y, z))) continue;
    opts.push({ label: fl9(x, y, z), pic: blocks9(x, y, z, true), ok: false, why: `${w}: these blocks show ${100 * x + 10 * y + z}, not ${d}.` });
  }
  return pickOne(rnd, level, `Which blocks are left after ${a} − ${b}?`, opts);
}
/** "The blocks show 586. Which blocks do you take away to leave 342?" */
function takeWhich11(rnd: Rnd, level: Level): Question {
  const [a, b] = re9(() => { const p = pair11(rnd, false, false, [3, 6], [1, 2]); return new Set(D10(p[1])).size === 3 && 2 * p[1] !== p[0] ? p : undefined; }), d = a - b, [h, t, o] = D10(b);
  const why = `${a} has ${h9(a)} flats, ${t9(a)} rods and ${o9(a)} cubes; ${d} has ${h9(d)}, ${t9(d)} and ${o9(d)}. Take away the difference: ${fl9(h, t, o)}.`;
  return textQ(level, `The blocks show ${a}. Which blocks do you take away to leave ${d}?`, fl9(h, t, o), shuffled(rnd, [[fl9(t, h, o), `The flats and the rods are swapped. ${why}`], [fl9(h, o, t), `The rods and the cubes are swapped. ${why}`], [fl9(...D10(d)), `That is what is left, ${d}; take away the rest. ${why}`], [fl9(...D10(a)), `That is every block, ${a}; then nothing is left. ${why}`]]), `${fl9(h, t, o)}. ${why}`, { pic: blocks9(...D10(a)) });
}
/** What a subtraction needs, said for a correction. */
const breakSaid11 = (a: number, b: number) => { const { ten, hund } = reg11(a, b); return ten && hund ? "a broken rod and a broken flat" : ten ? `a broken rod (${pl9(o9(a), "one is", "ones are")} fewer than ${o9(b)})` : hund ? `a broken flat (${pl9(t9(a), "ten is", "tens are")} fewer than ${t9(b)})` : "nothing broken"; };
/** "Which subtraction needs no broken rod or flat?" or "Which subtraction needs a broken flat?" */
function breakNeed11(rnd: Rnd, level: Level, flat: boolean): Question {
  const others: [boolean, boolean][] = flat ? [[true, false], [false, false], [true, false], [false, false]] : [[true, false], [false, true], [true, true], [true, false]];
  const [a, b] = pair11(rnd, false, flat, [3, 7], [1, 3]), wr = others.map(([x, y]) => pair11(rnd, x, y, [3, 7], [1, 3]));
  return textQ(level, flat ? "Which subtraction needs a broken flat?" : "Which subtraction needs no broken rod or flat?", `${a} − ${b}`, wr.map(([x, y]) => [`${x} − ${y}`, `${x} − ${y} needs ${breakSaid11(x, y)}.`]), `${a} − ${b}. It needs ${breakSaid11(a, b)}.`);
}
/** "Which digit is missing? 687 − 2___4 = 453" (`ten`: the ones break a ten). */
function missDigit11(rnd: Rnd, level: Level, ten: boolean): Question {
  const [a, b] = re9(() => { const p = pair11(rnd, ten, false); return t9(p[1]) >= 2 && t9(p[1]) <= 8 ? p : undefined; }), d = a - b, x = t9(b), t1 = t9(a) - (ten ? 1 : 0);
  const why = ten ? `The ones break a ten, so ${Tn9(t1)} are left on top: ${t1} − ${x} = ${t9(d)}, so the digit is ${x}.` : `In the tens, ${t9(a)} take away the missing digit leaves ${t9(d)}: ${t9(a)} − ${x} = ${t9(d)}.`;
  const c: [number, string][] = [[t9(d), `${t9(d)} is the tens digit of the difference. ${why}`], [t9(a), `${t9(a)} is the tens digit of ${a}. ${why}`], ...(ten ? [[x + 1, `A ten was broken for the ones: the top tens digit is 1 less. ${why}`] as [number, string]] : [[t9(a) + t9(d), `That adds the tens; take away instead. ${why}`] as [number, string]]), [x - 1, `Check the tens again. ${why}`], [x + 2, `Check the tens again. ${why}`]];
  return nq9(level, `Which digit is missing? ${a} − ${h9(b)}___${o9(b)} = ${d}`, x, c, `${x}. ${why}`, {}, 9);
}
/** "The blocks show 543. To take away 8 cubes, break 1 rod into 10 cubes. How many cubes are there then?" */
function cubesAfter11(rnd: Rnd, level: Level): Question {
  const [a, b] = pair11(rnd, true, false, [3, 6], [1, 2]), o = o9(a), why = `${cap(pl9(o, "cube", "cubes"))} and the 10 cubes of the broken rod: ${o} + 10 = ${o + 10} cubes.`;
  return nq9(level, `The blocks show ${a}. To take away ${o9(b)} cubes, break 1 rod into 10 cubes. How many cubes are there then?`, o + 10, [[o, `Break the rod first: its 10 cubes join the ${o}. ${why}`], [10, `The ${o} cubes are still there too. ${why}`], [o + 1, `1 rod is 10 cubes, not 1. ${why}`], [o + 10 - o9(b), `That already takes away the ${o9(b)}; the question asks before. ${why}`]], `${o + 10}. ${why}`, { pic: blocks9(...D10(a)) }, 20);
}
/** "Take 268 from 543 with blocks, breaking what you need. Which blocks are left?" (both breaks). */
function blocksAfter11(rnd: Rnd, level: Level): Question {
  const [a, b] = pair11(rnd, true, true, [4, 7], [1, 3]), d = a - b, [H, T, O] = D10(d), sm = D10(absDig11(a, b));
  const why = `Break a rod: ${o9(a) + 10} cubes − ${o9(b)} = ${O}. Break a flat: ${t9(a) + 9} rods − ${t9(b)} = ${T}. ${h9(a) - 1} flats − ${h9(b)} = ${H}. So ${fl9(H, T, O)}, ${d}.`;
  return textQ(level, `Take ${b} from ${a} with blocks, breaking what you need. Which blocks are left?`, fl9(H, T, O), shuffled(rnd, [[fl9(sm[0], sm[1], sm[2]), `That takes each smaller number of blocks from the bigger one; break a rod and a flat instead. ${why}`], [fl9(H + 1, T, O), `A flat was broken: there is 1 flat fewer. ${why}`], [fl9(H, T + 1, O), `A rod was broken: there is 1 rod fewer. ${why}`]]), `${fl9(H, T, O)}. ${why}`);
}

// ---- 11-4: expanded form, place by place ----
const pv11 = (n: number) => [100 * h9(n), 10 * t9(n), o9(n)];
/** "586 − 243 = 300 + ___ + 3" (`part` 1 the tens, 0 the hundreds; `ten`: the ones break a ten). */
function expPart11(rnd: Rnd, level: Level, part: 0 | 1 | 2, ten: boolean, hund: boolean): Question {
  const [a, b] = re9(() => { const p = pair11(rnd, ten, hund); return h9(p[0] - p[1]) > 0 ? p : undefined; }), d = a - b, v = pv11(d), terms = v.map((x, i) => (i === part ? "___" : String(x)));
  const how = ten || hund ? why11(a, b) : `Hundreds: ${pv11(a)[0]} − ${pv11(b)[0]} = ${v[0]}. Tens: ${pv11(a)[1]} − ${pv11(b)[1]} = ${v[1]}. Ones: ${o9(a)} − ${o9(b)} = ${v[2]}.`;
  const dg = D10(d)[part], m: [number, string][] = part === 0 ? [[dg, `${dg} is the digit; it is worth ${v[0]}.`], [10 * dg, `The ${dg} is in the hundreds place: ${v[0]}.`], [v[0] + 100, hund ? "A hundred was broken: there is 1 hundred fewer." : "Take away the hundreds again."]]
    : part === 1 ? [[dg, `${dg} is the digit; it is worth ${v[1]}.`], [100 * dg, `The tens are worth ${v[1]}.`], [v[1] + 10, ten ? "A ten was broken: there is 1 ten fewer." : "Take away the tens again."]]
    : [[absDig11(o9(a), o9(b)), `${o9(b)} − ${o9(a)} takes the top digit from the bottom one; break a ten.`], [o9(a) + 10, `${o9(a) + 10} is the ones after the break; take away ${o9(b)}.`], [v[2] + 1, "Take away the ones again."]];
  return eq11(rnd, level, `${a} − ${b} = ${terms.join(" + ")}`, m, how);
}
/** "Which shows 586 − 243 place by place?" */
function expWhich11(rnd: Rnd, level: Level): Question {
  const [a, b] = re9(() => { const p = pair11(rnd, false, false); return new Set(D10(p[1])).size === 3 && t9(p[0]) !== o9(p[0]) ? p : undefined; }), [x, y] = [pv11(a), pv11(b)], pr = (l: number[][]) => l.map(([p, q]) => `${p} − ${q}`).join(", ");
  const right = pr([[x[0], y[0]], [x[1], y[1]], [x[2], y[2]]]), why = `${a} is ${x.join(" + ")} and ${b} is ${y.join(" + ")}: take away hundreds from hundreds, tens from tens, ones from ones.`;
  const c: [string, string][] = [[pr([[x[0], y[0]], [t9(a), t9(b)], [x[2], y[2]]]), `The tens are worth ${x[1]} and ${y[1]}, not ${t9(a)} and ${t9(b)}. ${why}`], [pr([[10 * h9(a), 10 * h9(b)], [x[1], y[1]], [x[2], y[2]]]), `The hundreds are worth ${x[0]} and ${y[0]}. ${why}`], [pr([[x[0], y[0]], [x[1], 10 * o9(b)], [x[2], t9(b)]]), `The tens and the ones of ${b} are swapped. ${why}`], [pr([[x[0], y[0]], [x[1], y[1]], [10 * o9(a), 10 * o9(b)]]), `The ones are worth ${x[2]} and ${y[2]}. ${why}`]];
  return textQ(level, `Which shows ${a} − ${b} place by place?`, right, shuffled(rnd, c), `${right}. ${why}`);
}
/** "586 − 243: the hundreds make 300, the tens 40 and the ones 3. What is the difference?" */
function expDiff11(rnd: Rnd, level: Level): Question {
  const [a, b] = re9(() => { const p = pair11(rnd, false, false); return t9(p[0] - p[1]) !== o9(p[0] - p[1]) ? p : undefined; }), d = a - b, v = pv11(d);
  return difQ11(level, `${a} − ${b}: the hundreds make ${v[0]}, the tens ${v[1]} and the ones ${v[2]}. What is the difference?`, a, b, [[h9(d) + t9(d) + o9(d), "That adds the digits; put the parts together: hundreds, tens and ones."]]);
}
/** "586 − ___ = 300 + 40 + 3" or "___ − 243 = 300 + 40 + 3" (`ten`, `hund`: the breaks). */
function expMiss11(rnd: Rnd, level: Level, start: boolean, ten: boolean, hund: boolean): Question {
  const [a, b] = pair11(rnd, ten, hund), d = a - b, e = exp9(d);
  if (start) return eq11(rnd, level, `___ − ${b} = ${e}`, [[d, `${d} is what is left; the start is more.`], [d - b, "That takes away again; add back instead."], [a - 100, "Add the hundreds back again."]], `${e} is ${d}. Add back what was taken: ${d} + ${b} = ${a}.`);
  return eq11(rnd, level, `${a} − ___ = ${e}`, [[d, `${d} is what is left; the blank is what is taken away.`], ...(ten || hund ? [[absDig11(a, d), "Each smaller digit was taken from the bigger one; count on from what is left instead."] as [number, string]] : [[100 * t9(b) + 10 * h9(b) + o9(b), "The hundreds and the tens are swapped."] as [number, string]]), [b + 10, "Count the tens again."]], `${e} is ${d}. ${countOn11(d, a)}`);
}
/** "To take away 8 ones, break a ten: 543 = 500 + 30 + ___" (`hund`: break a hundred for the tens). */
function rename11(rnd: Rnd, level: Level, hund: boolean): Question {
  const [a, b] = re9(() => { const p = pair11(rnd, !hund, hund, [3, 8], [1, 3], 100); return (hund ? h9(p[0]) >= 3 : t9(p[0]) >= 2) ? p : undefined; }), [h, t, o] = D10(a);
  if (hund) return eq11(rnd, level, `${a} = ${100 * (h - 1)} + ___ + ${o}`, [[10 * t, `A hundred was broken into 10 tens: the tens are ${10 * t} + 100.`], [t + 10, `${t + 10} tens are worth ${10 * t + 100}.`], [10 * t + 10, "A hundred is 10 tens, not 1 ten."]], `${100 * h} is ${100 * (h - 1)} + 100: the broken hundred joins the tens, ${10 * t} + 100 = ${10 * t + 100}.`, `To take away ${Tn9(t9(b))}, break a hundred:`);
  return eq11(rnd, level, `${a} = ${100 * h} + ${10 * (t - 1)} + ___`, [[o, `A ten was broken into 10 ones: the ones are ${o} + 10.`], [10, `The ${On9(o)} are still there too.`], [o + 1, "A ten is 10 ones, not 1."]], `${10 * t} is ${10 * (t - 1)} + 10: the broken ten joins the ones, ${o} + 10 = ${o + 10}.`, `To take away ${On9(o9(b))}, break a ten:`);
}
/** "543 − 268 needs a broken ten and a broken hundred. Which is 543 then?" */
function renameBoth11(rnd: Rnd, level: Level): Question {
  const [a, b] = pair11(rnd, true, true, [4, 8], [1, 3]), [h, t, o] = D10(a), P = [100 * (h - 1), 10 * (t - 1) + 100, o + 10], right = P.join(" + ");
  const why = `Break a hundred into 10 tens and a ten into 10 ones: ${H9(h - 1)}, ${Tn9(t + 9)} and ${On9(o + 10)}. ${right} = ${a}.`;
  const c: [string, string][] = [[[100 * h, P[1], P[2]].join(" + "), `The broken hundred is still counted in the hundreds. ${why}`], [[P[0], P[1] + 10, P[2]].join(" + "), `The broken ten is still counted in the tens. ${why}`], [[P[0], P[1], o].join(" + "), `The broken ten's 10 ones are missing. ${why}`], [[P[0], 10 * t, P[2]].join(" + "), `The broken hundred's 10 tens are missing. ${why}`]];
  return textQ(level, `${a} − ${b} needs a broken ten and a broken hundred. Which is ${a} then?`, right, shuffled(rnd, c), `${right}. ${why}`);
}

// ---- 11-5: subtracting within 1,000; a child's slip explained ----
/** "604 − 258 = ___" (0 tens on top: a hundred and a ten broken at once). */
function zeroTens11(rnd: Rnd, level: Level): Question {
  const [a, b] = re9(() => { const a0 = 100 * int(rnd, 4, 9) + int(rnd, 1, 8), b0 = 100 * int(rnd, 1, 3) + 10 * int(rnd, 1, 9) + int(rnd, 1, 9); return o9(b0) > o9(a0) && a0 - b0 >= 100 && t9(a0 - b0) > 0 ? [a0, b0] : undefined; });
  return difQ11(level, `${a} − ${b} = ___`, a, b);
}
const SLIPS11: [string, (a: number, b: number) => number][] = [["Took each smaller digit from the bigger", absDig11], ["Forgot the ten that was broken", (a, b) => a - b + 10], ["Forgot the hundred that was broken", (a, b) => a - b + 100], ["Forgot both broken places", (a, b) => a - b + 110]];
/** "Kai finds 534 − 278 and gets 366. What went wrong?" */
function slip11(rnd: Rnd, level: Level): Question {
  const [a, b] = re9(() => { const p = pair11(rnd, true, true, [4, 9], [1, 3]), v = SLIPS11.map(([, f]) => f(...p)); return new Set([...v, p[0] - p[1]]).size === 5 ? p : undefined; }), N = pick(rnd, NAMES), k = int(rnd, 0, 3), w = SLIPS11[k][1](a, b);
  const why = why11(a, b);
  return textQ(level, `${N} finds ${a} − ${b} and gets ${w}. What went wrong?`, SLIPS11[k][0], SLIPS11.filter((_, i) => i !== k).map(([s, f]) => [s, `That slip gives ${f(a, b)}, not ${w}. ${why}`]), `${SLIPS11[k][0]}: that gives ${w}. ${why}`);
}

// ---- 11-5 and 11-6: Grade 2's own three-digit stories (none of the earlier sentences), sentences, balanced equations ----
type S11 = { text: string; known: number[]; ans: number; why: string; mist: [number, string][] };
/** A story: "take" (some go), "apart" (two kinds in a whole), "compare" (how many more), "fewer" (fewer than), "change"
 *  (how many went), "two" (two steps). The numbers have the breaks asked. */
function story11(rnd: Rnd, kind: "take" | "apart" | "compare" | "fewer" | "change" | "two", ten: boolean, hund: boolean): S11 {
  if (kind === "two") {
    return re9(() => {
      const a = num9(rnd, 511, 989, (n) => o9(n) > 0 && t9(n) > 0), b = num9(rnd, 110, 299, (n) => o9(n) > 0 && t9(n) > 0), c = num9(rnd, 110, 299, (n) => o9(n) > 0 && t9(n) > 0), r = a - b - c;
      if (r < 100 || b === c || !(reg11(a, b).ten || reg11(a - b, c).ten) || t9(r) === 0 || o9(r) === 0) return undefined;
      return { text: `A store has ${a} cans. It sells ${b} cans in the morning and ${c} cans in the afternoon. How many cans are left?`, known: [a, b, c], ans: r, why: `${a} − ${b} = ${a - b}, then ${a - b} − ${c} = ${r}.`, mist: [[a - b, `${a - b} is after the morning; take away the ${c} cans of the afternoon too.`], [b + c, `${b + c} is how many cans are sold; take them away from ${a}.`], [r + 10, "A ten was broken: check the tens."], [r - 10, "Check the tens again."]] as [number, string][] };
    });
  }
  const [a, b] = pair11(rnd, ten, hund, [4, 9], [1, 3]), d = a - b, w = why11(a, b);
  const text = kind === "take" ? pick(rnd, [`A bakery makes ${a} rolls. It sells ${b} rolls. How many rolls are left?`, `A cinema has ${a} seats. ${b} seats are full. How many seats are empty?`])
    : kind === "apart" ? `A bag holds ${a} marbles. ${b} are blue and the rest are green. How many marbles are green?`
    : kind === "compare" ? `The north field has ${a} sheep. The south field has ${b} sheep. How many more sheep are in the north field?`
    : kind === "fewer" ? `A red train carries ${a} people. A blue train carries ${b} fewer people. How many people does the blue train carry?`
    : `A truck had ${a} boxes. Some boxes were unloaded. Now ${b} boxes are on the truck. How many boxes were unloaded?`;
  const mist: [number, string][] = kind === "compare" ? [[b, "That is the south field; find how many more: subtract."]] : kind === "fewer" ? [[a, "That is the red train; the blue train carries fewer."]] : kind === "change" ? [[b, `${b} boxes are still on the truck; the question asks how many went.`]] : [[b, `${b} is the part you know; the question asks for the rest.`]];
  const add = { take: "Some are sold or taken: take away, not add.", apart: "The blue marbles are part of the bag: take them away, not add.", compare: "How many more is the difference: subtract, not add.", fewer: "Fewer means take away, not add.", change: "Some boxes left the truck: take away, not add." }[kind];
  if (a + b <= 999) mist.push([a + b, add]);
  return { text, known: [a, b], ans: d, why: w, mist: [...mist, ...difMist11(a, b)] };
}
function storyQ11(rnd: Rnd, level: Level, kind: Parameters<typeof story11>[1], ten: boolean, hund: boolean): Question {
  const st = story11(rnd, kind, ten, hund);
  return nq9(level, st.text, st.ans, st.mist.map(([x, t]): [number, string] => [x, `${t} ${st.why}`]), `${st.ans}. ${st.why}`);
}
/** Sentences that do not tell a story (or a picture): false differences, an addition, other numbers, a number left out. */
function sentQ11(level: Level, question: string, known: number[], ans: number, why: string, extra: Partial<Question> = {}): Question {
  const right = `${known.join(" − ")} = ${ans}`, ex1 = known.join(" − "), last = known[known.length - 1], [h, t, o] = D10(last), sw = 100 * h + 10 * o + t, k0 = known.slice(0, -1);
  const c: [string, string][] = [[`${ex1} = ${ans + 10}`, `It is false: ${ex1} = ${ans}, not ${ans + 10}.`], [`${ex1} = ${ans - 10}`, `It is false: ${ex1} = ${ans}, not ${ans - 10}.`], [`${ex1} = ${ans + 100}`, `It is false: ${ex1} = ${ans}, not ${ans + 100}.`], [`${ex1} = ${ans - 100}`, `It is false: ${ex1} = ${ans}, not ${ans - 100}.`]];
  if (known.length === 2) { const sm = absDig11(known[0], known[1]); if (sm !== ans) c.unshift([`${ex1} = ${sm}`, `It is false: ${sm} takes each smaller digit from the bigger one; ${ex1} = ${ans}.`]); }
  if (known.length === 2 && known[0] + known[1] <= 999) c.unshift([`${known[0]} + ${known[1]} = ${known[0] + known[1]}`, `It is true, but it adds; here some are taken away.`]);
  const s0 = ev(k0.join(" − ")) - sw;
  if (t !== o && s0 >= 0 && sw !== ans) c.unshift([`${[...k0, sw].join(" − ")} = ${s0}`, `It is true, but it has ${sw}, not ${last}.`]);
  if (known.length === 3) c.unshift([`${known[0]} − ${known[1]} = ${known[0] - known[1]}`, `It is true, but it leaves out ${known[2]}.`]);
  c.push([`${ex1} = ${ans + 1}`, `It is false: ${ex1} = ${ans}, not ${ans + 1}.`]);
  return textQ(level, question, right, c.filter(([x]) => x !== right && ok11(x) && Math.max(...numsOf10(x)) <= 999), `${right}. ${why}`, extra);
}
function sentStory11(rnd: Rnd, level: Level, kind: Parameters<typeof story11>[1], ten: boolean, hund: boolean): Question {
  const st = story11(rnd, kind, ten, hund);
  return sentQ11(level, `${st.text} Which subtraction sentence tells the story?`, st.known, st.ans, st.why);
}
function sentBlocks11(rnd: Rnd, level: Level): Question {
  const [a, b] = pair11(rnd, false, false, [3, 6], [1, 2]);
  return sentQ11(level, "Which subtraction sentence matches the blocks?", [a, b], a - b, `There are ${a} in blocks and ${b} are crossed out. ${why11(a, b)}`, { pic: ps11(a, b) });
}
function sentLine11(rnd: Rnd, level: Level): Question {
  const [a, b] = pair11(rnd, false, true), st = back11(b);
  return sentQ11(level, "Which subtraction sentence matches the number line?", [a, b], a - b, `It starts at ${a}; the jumps back ${parts11(b).join(", ")} make ${b}; it ends at ${a - b}.`, { pic: open(a, st, { end: true }) });
}
/** "Complete": a blank anywhere in a subtraction, counted on or added back. */
function missPart11(rnd: Rnd, level: Level, form: "take" | "start" | "hund" | "three", ten: boolean, hund: boolean): Question {
  if (form === "hund") {
    const H = 100 * int(rnd, 4, 9), c = num9(rnd, 111, H - 111, (n) => o9(n) > 0 && t9(n) > 0), x = H - c;
    return eq11(rnd, level, `${H} − ___ = ${c}`, [[absDig11(H, c), `Each smaller digit was taken from the bigger one, but ${H} has 0 tens and 0 ones: count on from ${c} instead.`], [c, `${c} is what is left; the blank is what is taken away.`], [x + 100, "That counts one hundred too many."]], countOn11(c, H));
  }
  if (form === "three") {
    return re9(() => {
      const a = num9(rnd, 611, 989, (n) => o9(n) > 0 && t9(n) > 0), dd = int(rnd, 21, 89), x = num9(rnd, 110, 299, (n) => o9(n) > 0 && t9(n) > 0), c = a - x - dd;
      if (c < 100 || dd % 10 === 0 || !reg11(a, x).ten) return undefined;
      return eq11(rnd, level, `${a} − ___ − ${dd} = ${c}`, [[a - c, `${a - c} is everything taken away; the ${dd} is already in the sentence.`], [x + dd + dd, `Take the ${dd} out of what is taken away, not add it.`], [c, `${c} is what is left; the blank is a part taken away.`]], `${a} − ${dd} = ${a - dd}. ${countOn11(c, a - dd)}`);
    });
  }
  const [a, x] = pair11(rnd, ten, hund, [3, 9], [1, 3]), c = a - x;
  if (form === "start") return eq11(rnd, level, `___ − ${x} = ${c}`, [[c - x >= 0 ? c - x : c + 1, "That takes away again; add back what was taken instead."], [c, `${c} is what is left; the start is more.`], [a - (ten ? 10 : 100), ten ? "Adding back, the ones make a new ten." : "Add the hundreds back again."]], `Add back what was taken: ${c} + ${x} = ${a}.`);
  return eq11(rnd, level, `${a} − ___ = ${c}`, [[absDig11(a, c), "Each smaller digit was taken from the bigger one; when a digit on top is smaller, count on instead."], [c, `${c} is what is left; the blank is what is taken away.`], [x + 10, ten ? "Count on again: the ones pass a ten." : "Count the tens again."]], countOn11(c, a));
}
/** Balanced subtraction equations to 1,000. */
function balance11(rnd: Rnd, level: Level, form: 0 | 1 | 2 | 3 | 4 | 5): Question {
  return re9(() => {
    const a = num9(rnd, 411, 889, (n) => o9(n) > 0 && t9(n) > 0), b = num9(rnd, 110, 299, (n) => o9(n) > 0 && t9(n) > 0), d = a - b;
    if (d < 110) return undefined;
    switch (form) {
      case 0: { const j = int(rnd, 1, 3); if (a + 100 > 999 || h9(a) <= j) return undefined; return eq11(rnd, level, `${a} − ${100 * j} = ${a + 100} − ___`, [[100 * j, `${100 * j} is copied; ${a + 100} is 100 more than ${a}.`], [100 * j - 100, "When the first number is 100 more, take away 100 more, not less."], [a - 100 * j, `${a - 100 * j} is what each side makes.`]], `${a + 100} is 100 more than ${a}, so take away 100 more than ${100 * j}: the difference stays the same.`); }
      case 1: { const k = int(rnd, 2, 5), a2 = a - 10 * k; if (t9(b) <= k) return undefined; return eq11(rnd, level, `${a} − ${b} = ${a2} − ___`, [[b, `${b} is copied; ${a2} is ${10 * k} less than ${a}.`], [b + 10 * k, `When the first number is ${10 * k} less, take away ${10 * k} less, not more.`], [d, `${d} is what each side makes.`]], `${a2} is ${10 * k} less than ${a}, so the blank is ${10 * k} less than ${b}: the difference stays the same.`); }
      case 2: { const k = int(rnd, 3, 9), b2 = b + k; return eq11(rnd, level, `${a} − ${b} = ___ − ${b2}`, [[a - k, `${b2} is ${k} more than ${b}, so the blank must be ${k} more, not less.`], [a, `${a} is copied; ${b2} is ${k} more than ${b}.`], [d, `${d} is what each side makes.`]], `${b2} is ${k} more than ${b}, so the blank is ${k} more than ${a}: the difference stays the same.`); }
      case 3: { if (d < 250) return undefined; const c = num9(rnd, 110, d - 11, (n) => o9(n) > 0 && t9(n) > 0), x = d - c; if (x < 11 || d + c > 999) return undefined; return eq11(rnd, level, `${a} − ${b} = ${c} + ___`, [[d, `${d} is the left side's value, not the blank.`], [d + c, `${c} and the blank make ${d}: take ${c} away from ${d}, do not add it.`], [x + 10, "Check the tens again."]], `${a} − ${b} = ${d}. ${countOn11(c, d)}`); }
      case 4: { const e = num9(rnd, d + 111, 989, (n) => o9(n) > 0 && t9(n) > 0 && n !== a); return eq11(rnd, level, `${a} − ${b} = ${e} − ___`, [[d, `${d} is what each side makes, not the blank.`], [b - (e - a), e > a ? `${e} is ${e - a} more than ${a}, so take away ${e - a} more, not less.` : `${e} is ${a - e} less than ${a}, so take away ${a - e} less, not more.`], [b, `${b} is copied from the other side.`]], `${a} − ${b} = ${d}. ${countOn11(d, e)}`); }
      default: { const c = num9(rnd, 110, 499, (n) => o9(n) > 0 && t9(n) > 0), e = num9(rnd, 110, 399, (n) => o9(n) > 0 && t9(n) > 0), s = c + e, st = s + b; if (st > 989 || c === e || !reg10(c, e).co) return undefined; return eq11(rnd, level, `___ − ${b} = ${c} + ${e}`, [[s, `${s} is what each side makes, not the blank.`], [s - b, "That takes away; add back what was taken instead."], [st - 10, "The ones make a new ten."]], `${c} + ${e} = ${s}. Add back what was taken: ${s} + ${b} = ${st}.`); }
    }
  });
}

const T11 = {
  // 11-1
  tens100: (rnd: Rnd): Question[] => six((i, level) => [minusH11, (r: Rnd, l: Level) => minusT11(r, l, false), (r: Rnd, l: Level) => minusT11(r, l, true), missTake11, startT11, minusHT11][i](rnd, level)),
  // 11-2
  breakApart: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => breakPart11(r, l, 0), (r: Rnd, l: Level) => breakPart11(r, l, 2), breakSteps11, breakWhich11, breakEnd11, breakBack11][i](rnd, level)),
  lines: (rnd: Rnd): Question[] => six((i, level) => [lineEnd11, lineWhich11, lineJump11, lineStop11, lineOn11, lineBack11][i](rnd, level)),
  // 11-3
  modNo: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => blocksLeft11(r, l, false, false), (r: Rnd, l: Level) => rodsLeft11(r, l, false), blocksPick11, takeWhich11, (r: Rnd, l: Level) => breakNeed11(r, l, false), (r: Rnd, l: Level) => missDigit11(r, l, false)][i](rnd, level)),
  modR: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => blocksLeft11(r, l, true, false), cubesAfter11, (r: Rnd, l: Level) => breakNeed11(r, l, true), (r: Rnd, l: Level) => rodsLeft11(r, l, true), (r: Rnd, l: Level) => blocksLeft11(r, l, true, true), blocksAfter11][i](rnd, level)),
  // 11-4
  expNo: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => expPart11(r, l, 1, false, false), (r: Rnd, l: Level) => expPart11(r, l, 0, false, false), expWhich11, expDiff11, (r: Rnd, l: Level) => expMiss11(r, l, false, false, false), (r: Rnd, l: Level) => expMiss11(r, l, true, false, false)][i](rnd, level)),
  expR: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => rename11(r, l, false), (r: Rnd, l: Level) => rename11(r, l, true), renameBoth11, (r: Rnd, l: Level) => expPart11(r, l, 2, true, false), (r: Rnd, l: Level) => expPart11(r, l, 0, true, true), (r: Rnd, l: Level) => expMiss11(r, l, false, true, true)][i](rnd, level)),
  // 11-5
  mixed: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = pair11(rnd, false, false); return difQ11(level, `${a} − ${b} = ___`, a, b); }
      case 1: { const [a, b] = pair11(rnd, true, false, [2, 8], [0, 0]); return difQ11(level, `${a} − ${b} = ___`, a, b); }
      case 2: { const [a, b] = pair11(rnd, false, true); return difQ11(level, `${a} − ${b} = ___`, a, b); }
      case 3: return zeroTens11(rnd, level);
      case 4: { const [a, b] = pair11(rnd, true, true, [5, 9], [2, 4]); return difQ11(level, `${a} − ${b} = ___`, a, b); }
      default: return slip11(rnd, level);
    }
  }),
  word: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return storyQ11(rnd, level, "take", false, false);
      case 1: return storyQ11(rnd, level, "apart", true, false);
      case 2: return storyQ11(rnd, level, "compare", false, true);
      case 3: return storyQ11(rnd, level, "change", true, false);
      case 4: return storyQ11(rnd, level, "fewer", true, true);
      default: return storyQ11(rnd, level, "two", true, false);
    }
  }),
  complete: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return missPart11(rnd, level, "take", false, false);
      case 1: return missPart11(rnd, level, "start", false, false);
      case 2: return missPart11(rnd, level, "take", true, false);
      case 3: return missPart11(rnd, level, "hund", false, false);
      case 4: return missPart11(rnd, level, "start", true, true);
      default: return missPart11(rnd, level, "three", true, false);
    }
  }),
  // 11-6
  writeSent: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return sentBlocks11(rnd, level);
      case 1: return sentStory11(rnd, level, "take", false, false);
      case 2: return sentStory11(rnd, level, "compare", true, false);
      case 3: return sentLine11(rnd, level);
      case 4: return sentStory11(rnd, level, "fewer", true, true);
      default: return sentStory11(rnd, level, "two", true, false);
    }
  }),
  balance: (rnd: Rnd): Question[] => six((i, level) => balance11(rnd, level, ([0, 1, 2, 3, 4, 5] as const)[i])),
};

const TAKE11I: IntroPart = { heading: "Taking away 10 and 100", text: "Taking away 100 makes the hundreds digit 1 less; taking away 10 makes the tens digit 1 less. The other digits stay. When there are fewer tens than you take away, break a hundred into 10 tens: the hundreds digit goes down too. To find the number taken away, see which digit changed and by how much. To find the start, add back what was taken. To take away hundreds and tens, take the hundreds first, then the tens." };
const BREAK11I: IntroPart = { heading: "Break apart to subtract", text: "Break apart the number you take away into hundreds, tens and ones, and take away one part at a time: the hundreds, then the tens, then the ones. Each part is worth its place: 2 hundreds is 200, 5 tens is 50. When the tens on top run out, a hundred is broken and the hundreds digit goes down. You can also take away to a hundred first: take what is past the hundred, then the rest of the number." };
const LINE11I: IntroPart = { heading: "Open number lines going back", text: "Start at the first number and jump back: one jump for the hundreds, one for the tens and one for the ones of the number taken away. Each stop is the number so far; the last stop is the difference. A missing jump is what the other jumps leave of the number taken away. You can also count on from the smaller number to the bigger one: to the next hundred, then hundreds, then the rest. Or jump back a whole hundred, then a little on." };
const MOD11I: IntroPart = { heading: "Taking away with blocks", text: "A flat is 100, a rod is 10 and a cube is 1. Show the first number in blocks and cross out the blocks you take away: flats, rods and cubes. Count the rods and the blocks that are left. If each place has enough blocks, nothing is broken. To find the blocks to take away, compare the blocks of the number and of what is left. A missing digit: the top digit take away the missing digit must leave the difference's digit." };
const BRK11I: IntroPart = { heading: "Breaking blocks", text: "A flat is 100, a rod is 10 and a cube is 1. Show the first number in blocks and cross out the blocks you take away. Too few cubes: break a rod into 10 cubes. Too few rods: break a flat into 10 rods. After a break there is 1 rod or 1 flat fewer. A subtraction needs a broken flat when the tens on top, after any broken rod, are fewer than the tens taken away. Then count the rods and the blocks that are left." };
const EXP11I: IntroPart = { heading: "Expanded form", text: "Write both numbers in expanded form: each digit is worth its place. Take away place by place: hundreds from hundreds, tens from tens, ones from ones. Put the parts together for the difference, never adding the digits. To find the number taken away, count on from the difference to the start. To find the start, add back what was taken." };
const EXPR11I: IntroPart = { heading: "Renaming to subtract", text: "When a top digit is too small, rename the number. Break a ten: the ones get 10 more and the tens 10 less. Break a hundred: the tens get 100 more and the hundreds 100 less. The number stays the same. Then take away place by place. To find the number taken away, count on from the difference to the start." };
const MIX11I: IntroPart = { heading: "Subtracting to 1,000", text: "Use the way you like: blocks, a number line, expanded form or columns. Take away the ones, the tens and the hundreds; when a top digit is too small, break a ten or a hundred. With 0 tens on top, break a hundred into 9 tens and 10 ones. Usual slips: taking each smaller digit from the bigger one, or forgetting that a broken ten or hundred leaves 1 fewer. Check by adding back." };
const STORY11I: IntroPart = { heading: "Story problems", text: "Find what is known and what is asked. Some are sold or taken: subtract. A part of a whole is known: take it from the whole. \"How many more\" compares two amounts: subtract the smaller from the bigger. \"Fewer than\" another amount: take the fewer away from it. \"How many went\": take what is left from the start. Two steps: take away one after the other." };
const FILL11I: IntroPart = { heading: "Complete the sentence", text: "If the difference is missing, subtract. If the number taken away is missing, count on from what is left to the start. If the start is missing, add back what is left and what was taken. Taking each digit smaller from bigger is a mistake when a top digit is smaller. With three numbers, take away the one you know first. Check: put the number in the blank and work it out." };
const SENT11I: IntroPart = { heading: "Which sentence?", text: "A subtraction sentence tells a story when it is true and has the story's numbers and its answer: the start, then what is taken away, then what is left. A false difference does not tell it, and neither does an addition. A sentence with a number the story does not have, or one that leaves a number out, does not tell it. Blocks: all of them, then the crossed-out ones. Number lines: the start, then the jumps back." };
const BAL11I: IntroPart = { heading: "Balance", text: "= means both sides make the same number. Work out the side you know, then find the number that makes the other side the same. Or see how the numbers change: when the first number is 100 more, take away 100 more and the difference stays; when the number taken away is 5 more, the first number must be 5 more. With + on one side, find the part that makes the difference. The difference is never the blank." };

const T11I = {
  tens100: [TAKE11I, ex("164 take away 9 tens: 6 tens are too few, so break the hundred: 16 tens take away 9 tens leave **7 tens and 4 ones**. Adding back 4 tens to 82 gives the start, 122.")],
  breakApart: [BREAK11I, ex("163 take away 48: take away 4 tens to 123, then 8 ones to **115 at the end**. Back to a hundred first, 132 take away 57: take 32 to reach 100, then the 25 left.")],
  lines: [LINE11I, ex("186 take away 132: jump back 100 to 86, back 30 to 56, back 2 to **54, the end**. Counting on from 132 to 186 gives the same jumps in all.")],
  modNo: [MOD11I, ex("164 in blocks, 132 crossed out: 1 flat take away 1, 6 rods take away 3, 4 cubes take away 2: **3 rods and 2 cubes are left**.")],
  modR: [BRK11I, ex("152 take away 67: 2 cubes are too few, so break a rod: 12 cubes, take 7. 4 rods are too few for 6, so break the flat: 14 rods, take 6. So **8 rods and 5 cubes**.")],
  expNo: [EXP11I, ex("178 take away 143: 100 take away 100 leaves nothing, 70 take away 40 leaves 30, 8 take away 3 leaves 5: **3 tens and 5 ones**.")],
  expR: [EXPR11I, ex("152 take away 67: break a hundred and a ten, so 152 is 14 tens and 12 ones. 12 ones take away 7, 14 tens take away 6: **8 tens and 5 ones**.")],
  mixed: [MIX11I, ex("106 take away 48: 0 tens, so break the hundred into 9 tens and 16 ones. 16 ones take away 8, 9 tens take away 4: **5 tens and 8 ones**.")],
  word: [STORY11I, ex("A jar has 165 shells. 78 are given away: **87 shells are left**. If 20 more go the next day, take them away too.")],
  complete: [FILL11I, ex("164 take away ___ leaves 86: count on 14 to 100, then 64 to 164, so **78 is taken away**.")],
  writeSent: [SENT11I, ex("A jar has 165 shells and 78 are given away: **165 − 78 = 87** tells it.")],
  balance: [BAL11I, ex("146 − 52 = 156 − ___: 156 is 10 more than 146, so take away 10 more than 52: **62 goes in the blank**.")],
};

/** The chapters of Topic 11, in course order. */
export const CHAPTERS: GkChapter[] = [
  C("11.1.1", T11I.tens100, T11.tens100),
  C("11.2.1", T11I.breakApart, T11.breakApart),
  C("11.2.2", T11I.lines, T11.lines),
  C("11.3.1", T11I.modNo, T11.modNo),
  C("11.3.2", T11I.modR, T11.modR),
  C("11.4.1", T11I.expNo, T11.expNo),
  C("11.4.2", T11I.expR, T11.expR),
  C("11.5.1", T11I.mixed, T11.mixed),
  C("11.5.2", T11I.word, T11.word),
  C("11.5.3", T11I.complete, T11.complete),
  C("11.6.1", T11I.writeSent, T11.writeSent),
  C("11.6.2", T11I.balance, T11.balance),
];
