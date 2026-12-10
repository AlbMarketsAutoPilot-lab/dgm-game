// Math mode M9, Grade 2 Topic 9 (split from src/math/g2.ts, audit T2: one file per Topic).
// ==== Topic 9: Numbers to 1,000. Grade 1 Topic 16 already counts by hundreds (from hundreds and from any number), counts
// flats, finds the hundreds and the tens in a number of whole tens, reads and picks blocks (1 rod or 1 flat added), names
// the hundreds, tens and ones of a number, finds the digit in a place and its value, writes expanded form (and one part
// missing) and number words to 1,000. Topic 9 goes further (Common Core 2.NBT.A.1, 2.NBT.A.2, 2.NBT.A.3, 2.NBT.A.4):
// trading hundreds, tens and ones both ways and with two or three units, counting on by tens and hundreds across a
// hundred and how many tens were counted, blocks with zeros, with more than 9 rods, added to or made with fewer flats,
// digits from clues and digit cards, values compared, non-standard expanded forms, words with mistakes to fix and zeros
// to count, regrouping (ways and not ways to make a number), counting on across tens, hundreds and to 1,000, number
// lines counting by 5, 10 and 100 (the step to find), counting back by fives, tens and hundreds, skip-count rules,
// comparisons with >, < and =, a missing digit, ordering lists and the number between, and skip-counting stories ====
import { cap, ex, type GkChapter, int, NAMES, type Opt, pick, pickOne, type Rnd, shuffled, six, W, WORD } from "../gk";
import type { CountPic } from "../../render/art-count";
import type { IntroPart, Level, Question } from "../course";
import { textQ } from "../g1";
import { C, M, nq9, num9, re9 } from "./shared";

export const h9 = (n: number) => Math.floor(n / 100), t9 = (n: number) => Math.floor(n / 10) % 10, o9 = (n: number) => n % 10;
export const pl9 = (k: number, one: string, many: string) => `${k} ${k === 1 ? one : many}`;
export const H9 = (k: number) => pl9(k, "hundred", "hundreds"), Tn9 = (k: number) => pl9(k, "ten", "tens"), On9 = (k: number) => pl9(k, "one", "ones");
const hto9 = (h: number, t: number, o: number) => `${H9(h)}, ${Tn9(t)} and ${On9(o)}`;
export const fl9 = (h: number, t: number, o: number) => `${pl9(h, "flat", "flats")}, ${pl9(t, "rod", "rods")} and ${pl9(o, "cube", "cubes")}`;
const PLACE9 = ["hundreds", "tens", "ones"], PV9 = [100, 10, 1];
/** Number words to 1,000: "four hundred six", "one thousand". */
const name9 = (n: number) => (n === 1000 ? "one thousand" : n < 100 ? W(n) : `${WORD[h9(n)]} hundred${n % 100 ? ` ${W(n % 100)}` : ""}`);
/** Expanded form: "500 + 60 + 2" (no part for a 0 digit). */
export const exp9 = (n: number) => [100 * h9(n), 10 * t9(n), o9(n)].filter((x) => x).join(" + ");
export const blocks9 = (h: number, t: number, o: number, tall = false): CountPic => ({ kind: "place", h, t, o, ...(tall ? { tall } : {}) });
const digits9 = (n: number) => String(n).split("").map(Number);
const distinct9 = (n: number) => new Set(String(n)).size === String(n).length;
const an9 = (d: number) => (d === 8 ? "an" : "a");
const seq9 = (a: number, step: number, k: number) => Array.from({ length: k }, (_, i) => a + step * i);

// ---- 9-1: hundreds, tens and ones; counting on by tens and hundreds ----
/** "6 hundreds = ___ tens" */
function hToT9(rnd: Rnd, level: Level): Question {
  const h = int(rnd, 2, 9), r = 10 * h, why = `1 hundred is 10 tens, so ${H9(h)} is ${r} tens.`;
  return nq9(level, `${H9(h)} = ___ tens`, r, [[h, `${h} is the number of hundreds. ${why}`], [100 * h, `${100 * h} is how many ones. ${why}`], ...shuffled(rnd, [r + 10, r - 10]).map((x): [number, string] => [x, `${x} tens make ${10 * x}, not ${100 * h}. ${why}`])], `${r}. ${why}`);
}
/** "60 tens = ___ hundreds" */
function tToH9(rnd: Rnd, level: Level): Question {
  const h = int(rnd, 2, 9), k = 10 * h, why = `10 tens make 1 hundred, so ${k} tens make ${H9(h)}.`;
  return nq9(level, `${k} tens = ___ hundreds`, h, [[k, `${k} is the number of tens. ${why}`], [100 * h, `${100 * h} is the number in ones. ${why}`], ...shuffled(rnd, [h + 1, h - 1]).map((x): [number, string] => [x, `${H9(x)} is ${10 * x} tens, not ${k}. ${why}`])], `${h}. ${why}`);
}
/** "4 hundreds and 3 tens = ___ tens" */
function htToT9(rnd: Rnd, level: Level): Question {
  const h = int(rnd, 2, 9), t = re9(() => { const x = int(rnd, 1, 9); return x !== h ? x : undefined; }), r = 10 * h + t, why = `${H9(h)} is ${10 * h} tens, and ${Tn9(t)} more make ${r} tens.`;
  return nq9(level, `${H9(h)} and ${Tn9(t)} = ___ tens`, r, [[h + t, `That adds the two numbers. ${why}`], [100 * h + 10 * t, `${100 * h + 10 * t} is the number in ones. ${why}`], [10 * t + h, `That swaps the hundreds and the tens. ${why}`], [10 * h, `The ${Tn9(t)} are left out. ${why}`]], `${r}. ${why}`);
}
/** "560 ones = ___ tens" */
function oToT9(rnd: Rnd, level: Level): Question {
  const k = num9(rnd, 21, 99, (x) => x % 10 !== 0), n = 10 * k, why = `10 ones make 1 ten: ${n} is ${H9(h9(n))} and ${Tn9(t9(n))}, and ${H9(h9(n))} is ${10 * h9(n)} tens, so ${k} tens.`;
  return nq9(level, `${n} ones = ___ tens`, k, [[h9(n), `${h9(n)} is the number of hundreds, not of tens. ${why}`], [t9(n), `${t9(n)} is only the tens digit. ${why}`], [n, `${n} is the number of ones again. ${why}`], [k + 10, `${k + 10} tens make ${n + 100}. ${why}`]], `${k}. ${why}`);
}
/** "Which is the same as 47 tens?" */
function sameTens9(rnd: Rnd, level: Level): Question {
  const k = num9(rnd, 21, 99, (x) => x % 10 !== 0 && t9(x) !== o9(x)), h = t9(k), t = o9(k), right = `${H9(h)} and ${Tn9(t)}`, why = `10 tens make 1 hundred: ${k} tens is ${right}, ${10 * k}.`;
  return textQ(level, `Which is the same as ${k} tens?`, right, shuffled(rnd, [[`${H9(t)} and ${Tn9(h)}`, `That swaps the hundreds and the tens: it is ${100 * t + 10 * h}. ${why}`], [`${Tn9(h)} and ${On9(t)}`, `That is only ${k} ones. ${why}`], [`${H9(h)} and ${On9(t)}`, `That is ${100 * h + t}: the ${t} must stay tens. ${why}`], [`${H9(k)}`, `${k} hundreds is much more. ${why}`]]), `${right}. ${why}`);
}
/** "3 hundreds, 2 tens and 40 ones = ___ tens" (or 3 hundreds and 40 ones). */
function mixToT9(rnd: Rnd, level: Level, three: boolean): Question {
  const h = int(rnd, 2, 8), t = three ? int(rnd, 1, 5) : 0, m = 10 * int(rnd, 2, 9), r = 10 * h + t + m / 10, n = 10 * r;
  const said = three ? `${H9(h)}, ${Tn9(t)} and ${m} ones` : `${H9(h)} and ${m} ones`, why = `${H9(h)} is ${10 * h} tens${three ? `, ${Tn9(t)} more` : ""}, and ${m} ones are ${m / 10} tens: ${r} tens.`;
  return nq9(level, `${said} = ___ tens`, r, [[10 * h + t + m, `The ${m} ones are ${m / 10} tens, not ${m} tens. ${why}`], [h + t + m / 10, `That adds the digits. ${why}`], [n, `${n} is the number in ones. ${why}`], [r - m / 10, `The ${m} ones are left out. ${why}`]], `${r}. ${why}`);
}
/** "Start at 426. Count forward 3 tens, then 2 hundreds. Where do you stop?" (`cross`: the tens pass a hundred). */
function countOnTH9(rnd: Rnd, level: Level, cross: boolean): Question {
  return re9(() => {
    const a = int(rnd, 210, 690), k = int(rnd, 2, 5), j = int(rnd, 1, 3), r = a + 10 * k + 100 * j;
    if (a % 10 === 0 || r > 999 || (t9(a) + k > 9) !== cross || k === j) return undefined;
    const mid = a + 10 * k, why = `By tens: ${seq9(a + 10, 10, k).join(", ")}. Then by hundreds: ${seq9(mid + 100, 100, j).join(", ")}.`;
    const c: [number, string][] = cross ? [[r - 100, `After 9 tens the hundreds digit goes up too. ${why}`], [mid, `That stops after the tens. ${why}`], [a + 100 * j, `The ${Tn9(k)} are left out. ${why}`]]
      : [[a + k + j, `Each ten is 10 and each hundred is 100, not 1. ${why}`], [mid, `That stops after the tens. ${why}`], [a + 100 * k + 10 * j, `That swaps the tens and the hundreds. ${why}`], [a + 100 * j, `The ${Tn9(k)} are left out. ${why}`]];
    return nq9(level, `Start at ${a}. Count forward ${Tn9(k)}, then ${H9(j)}. Where do you stop?`, r, c, `${r}. ${why}`);
  });
}
/** "Start at 285. Count forward by tens to 345. How many tens do you count?" */
function howManyT9(rnd: Rnd, level: Level): Question {
  return re9(() => {
    const k = int(rnd, 4, 9), a = int(rnd, 211, 890), b = a + 10 * k;
    if (a % 10 === 0 || h9(b) === h9(a) || b > 999) return undefined;
    const why = `Count the jumps of 10: ${seq9(a + 10, 10, k).join(", ")}. That is ${k} tens.`;
    return nq9(level, `Start at ${a}. Count forward by tens to ${b}. How many tens do you count?`, k, [[10 * k, `${10 * k} is how much more ${b} is. ${why}`], [k + 1, `Do not count ${a}: it is where you start. ${why}`], [k - 1, `Count every jump. ${why}`], [k + 10, `${b} is not ${k + 10} tens more. ${why}`]], `${k}. ${why}`);
  });
}
// ---- 9-2: models and digits ----
/** "Which number do these blocks show?" (a 0 rods or 0 cubes). */
function blocksZero9(rnd: Rnd, level: Level): Question {
  const h = int(rnd, 6, 9), zt = rnd() < 0.5, t = zt ? 0 : int(rnd, 1, 9), o = zt ? int(rnd, 1, 9) : 0, n = 100 * h + 10 * t + o, d = zt ? o : t;
  const why = `${cap(fl9(h, t, o))}: ${hto9(h, t, o)} is ${n}.`;
  return nq9(level, "Which number do these blocks show?", n, [[10 * h + d, `The 0 ${zt ? "tens" : "ones"} must be written. ${why}`], [zt ? 100 * h + 10 * o : 100 * h + t, `That puts the ${d} in the wrong place. ${why}`], [Number(`${100 * h}${d}`), `${100 * h} and ${zt ? o : 10 * t} are not written side by side. ${why}`], [h + d, `That counts each block as 1. ${why}`]], `${n}. ${why}`, { pic: blocks9(h, t, o) }, 9999);
}
/** "Which blocks make 507?" (a 0 in the number). */
function blocksPick9(rnd: Rnd, level: Level): Question {
  const h = int(rnd, 2, 5), zt = rnd() < 0.5, t = zt ? 0 : int(rnd, 1, 5), o = zt ? int(rnd, 1, 5) : 0, n = 100 * h + 10 * t + o;
  const lab = (x: number, y: number, z: number) => fl9(x, y, z), opts: Opt[] = [{ label: lab(h, t, o), pic: blocks9(h, t, o, true), ok: true, why: `${cap(hto9(h, t, o))}: ${n}.` }];
  for (const [x, y, z] of shuffled(rnd, [[h, o, t], [h, t + 1, o], [h + 1, t, o], [h - 1, t, o], [h, t, o + 1], [t || o, 0, h]] as [number, number, number][])) {
    if (opts.length === 5) break;
    if (x < 1 || x > 6 || y > 9 || z > 9 || 100 * x + 10 * y + z === n || opts.some((p) => p.label === lab(x, y, z))) continue;
    opts.push({ label: lab(x, y, z), pic: blocks9(x, y, z, true), ok: false, why: `These blocks show ${100 * x + 10 * y + z}, not ${n}.` });
  }
  return pickOne(rnd, level, `Which blocks make ${n}?`, opts);
}
/** "Add 2 flats, 1 rod and 3 cubes to these blocks. Which number do they show now?" */
function blocksAdd9(rnd: Rnd, level: Level): Question {
  return re9(() => {
    const h = int(rnd, 2, 4), t = int(rnd, 1, 5), o = int(rnd, 1, 5), a = int(rnd, 1, 3), b = int(rnd, 1, 3), c = int(rnd, 1, 3), n = 100 * h + 10 * t + o, add = 100 * a + 10 * b + c, r = n + add;
    if (b === c || h + a > 9) return undefined;
    const why = `The blocks show ${n}. ${cap(fl9(a, b, c))} are ${add} more: ${r}.`;
    return nq9(level, `Add ${fl9(a, b, c)} to these blocks. Which number do they show now?`, r, [[n + a + b + c, `Each flat is 100 and each rod is 10, not 1. ${why}`], [n + 100 * a + 10 * c + b, `That mixes up the rods and the cubes. ${why}`], [n, `${n} is before you add. ${why}`], [n + 100 * a, `Add the rods and the cubes too. ${why}`]], `${r}. ${why}`, { pic: blocks9(h, t, o) });
  });
}
/** "How many more rods do the blocks need to show 500?" */
function rodsToNext9(rnd: Rnd, level: Level): Question {
  const h = int(rnd, 2, 8), t = int(rnd, 2, 8), n = 100 * h + 10 * t, goal = 100 * (h + 1), r = 10 - t, why = `The blocks show ${n}. Count on by tens to ${goal}: ${seq9(n + 10, 10, r).join(", ")}. That is ${pl9(r, "rod", "rods")}.`;
  return nq9(level, `How many more rods do the blocks need to show ${goal}?`, r, [[goal - n, `${goal - n} is how many ones are missing. Each rod is 10. ${why}`], [t, `${t} is how many rods there are now. ${why}`], [r + 1, `Count again. ${why}`], [r - 1, `Count again. ${why}`]], `${r}. ${why}`, { pic: blocks9(h, t, 0) });
}
/** "Ana shows 365 with only 2 flats and 5 cubes. How many rods does Ana need?" */
function fewerFlats9(rnd: Rnd, level: Level): Question {
  const N = pick(rnd, NAMES), h = int(rnd, 2, 9), t = int(rnd, 1, 9), o = int(rnd, 1, 9), n = 100 * h + 10 * t + o, r = 10 + t;
  const why = `${n} is ${hto9(h, t, o)}. With 1 flat fewer, the missing 100 is 10 more rods: ${t} + 10 = ${r} rods.`;
  return nq9(level, `${N} shows ${n} with only ${pl9(h - 1, "flat", "flats")} and ${pl9(o, "cube", "cubes")}. How many rods does ${N} need?`, r, [[t, `That uses the rods of ${n}, but 1 flat is missing. ${why}`], [t + 1, `1 flat is 10 rods, not 1 rod. ${why}`], [t + 20, `Only 1 flat is missing, so only 10 more rods. ${why}`], [t + 100, `1 flat is 10 rods, not 100. ${why}`]], `${r}. ${why}`);
}
/** "Count the blocks. Which number do they show?" (more than 9 rods). */
function blocksMany9(rnd: Rnd, level: Level): Question {
  const h = int(rnd, 1, 3), t = int(rnd, 11, 13), o = int(rnd, 1, 8), n = 100 * h + 10 * t + o, why = `10 of the ${t} rods make another hundred: ${hto9(h, t, o)} is ${hto9(h + 1, t - 10, o)}, ${n}.`;
  return nq9(level, "Count the blocks. Which number do they show?", n, [[Number(`${h}${t}${o}`), `${H9(h)}, ${t} tens and ${On9(o)} are not written side by side. ${why}`], [n - 100, `Do not drop the ten rods. ${why}`], [h + t + o, `That counts each block as 1. ${why}`], [n + 100, `Count the flats again. ${why}`]], `${n}. ${why}`, { pic: blocks9(h, t, o, true) }, 9999);
}
/** "In 404, which digit is in the tens place?" (a repeated digit or a 0). */
function digitIn9(rnd: Rnd, level: Level): Question {
  const n = num9(rnd, 200, 999, (x) => !distinct9(x) || String(x).includes("0")), ds = digits9(n), i = int(rnd, 0, 2), d = ds[i], why = `Read ${n} from the left: ${H9(ds[0])}, ${Tn9(ds[1])}, ${On9(ds[2])}. The ${PLACE9[i]} digit is ${d}.`;
  const c: [number, string][] = [0, 1, 2].filter((j) => ds[j] !== d).map((j) => [ds[j], `The ${ds[j]} is in the ${PLACE9[j]} place. ${why}`]);
  if (d && i < 2) c.push([d * PV9[i], `${d * PV9[i]} is the value of the digit. ${why}`]);
  return nq9(level, `In ${n}, which digit is in the ${PLACE9[i]} place?`, d, [...c, ...[(d + 1) % 10, (d + 9) % 10, (d + 2) % 10].map((x): [number, string] => [x, `There is no ${x} in that place. ${why}`])], `${d}. ${why}`, {}, 999);
}
/** "Kai writes a number with 0 in the tens place, 4 in the ones place and 7 in the hundreds place. Which number is it?" */
function digitsSaid9(rnd: Rnd, level: Level): Question {
  return re9(() => {
    const N = pick(rnd, NAMES), h = int(rnd, 2, 9), zt = rnd() < 0.5, t = zt ? 0 : int(rnd, 1, 9), o = zt ? int(rnd, 1, 9) : 0, n = 100 * h + 10 * t + o, d = [h, t, o];
    const ord = shuffled(rnd, [0, 1, 2]);
    if (ord[0] === 0 || d[ord[0]] === 0) return undefined;
    const said = ord.map((j) => `${d[j]} in the ${PLACE9[j]} place`), inOrder = Number(ord.map((j) => d[j]).join("")), why = `The hundreds digit comes first, then the tens, then the ones: ${n}.`;
    return nq9(level, `${N} writes a number with ${said[0]}, ${said[1]} and ${said[2]}. Which number is it?`, n, [[inOrder, `That writes the digits in the order they are said. ${why}`], [10 * h + (t || o), `The 0 must be written. ${why}`], [100 * h + 10 * o + t, `That swaps the tens and the ones. ${why}`], [n + 100, `Look at the hundreds digit again. ${why}`]], `${n}. ${why}`);
  });
}
/** "Which number has a 4 in the tens place and a 7 in the hundreds place?" */
function twoClues9(rnd: Rnd, level: Level): Question {
  const [a, b, x] = shuffled(rnd, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3), [pa, pb] = shuffled(rnd, [0, 1, 2]).slice(0, 2), px = 3 - pa - pb;
  const mk = (ia: number, ib: number) => { const d = [0, 0, 0]; d[ia] = a; d[ib] = b; d[3 - ia - ib] = x; return Number(d.join("")); };
  const r = mk(pa, pb), why = (v: number) => { const s = String(v); return `In ${v} the ${a} is in the ${PLACE9[s.indexOf(String(a))]} place and the ${b} in the ${PLACE9[s.indexOf(String(b))]} place.`; };
  const others = [[pb, pa], [pa, px], [px, pb], [pb, px], [px, pa]].map(([i, j]) => mk(i, j)).filter((v) => v !== r);
  return textQ(level, `Which number has ${an9(a)} ${a} in the ${PLACE9[pa]} place and ${an9(b)} ${b} in the ${PLACE9[pb]} place?`, String(r), shuffled(rnd, others).map((v) => [String(v), why(v)]), `${r}. ${why(r)}`, { shuffle: true });
}
/** "Change the tens digit of 482 to 7. Which number do you get?" */
function changeDigit9(rnd: Rnd, level: Level): Question {
  const n = num9(rnd, 200, 999, (x) => distinct9(x) && !String(x).includes("0")), ds = digits9(n), d = re9(() => { const x = int(rnd, 1, 9); return ds.includes(x) ? undefined : x; }), i = int(rnd, 0, 2);
  const put = (j: number) => Number(ds.map((v, k) => (k === j ? d : v)).join("")), r = put(i), why = `Only the ${PLACE9[i]} digit changes: ${ds[i]} becomes ${d}, so ${n} becomes ${r}.`;
  return nq9(level, `Change the ${PLACE9[i]} digit of ${n} to ${d}. Which number do you get?`, r, [...[0, 1, 2].filter((j) => j !== i).map((j): [number, string] => [put(j), `That changes the ${PLACE9[j]} digit. ${why}`]), [n, `${n} is the number before the change. ${why}`]], `${r}. ${why}`);
}
/** "I am a 3-digit number. ..." (a riddle of digits). */
function riddle9(rnd: Rnd, level: Level): Question {
  return re9(() => {
    const h = int(rnd, 2, 7), k = int(rnd, 1, 9 - h), kind = int(rnd, 0, 1);
    const [t, o] = kind === 0 ? [h + k, 0] : [0, h + k], n = 100 * h + 10 * t + o;
    if (k === h || h + k === 0) return undefined;
    const said = kind === 0 ? `My tens digit is ${k} more than my hundreds digit. My ones digit is 0.` : `My tens digit is 0. My ones digit is ${k} more than my hundreds digit.`;
    const why = `The hundreds digit is ${h}, the ${kind === 0 ? "tens" : "ones"} digit is ${h} + ${k} = ${h + k} and the ${kind === 0 ? "ones" : "tens"} digit is 0: ${n}.`;
    return nq9(level, `I am a 3-digit number. My hundreds digit is ${h}. ${said} What number am I?`, n, [[kind === 0 ? 100 * h + h + k : 100 * h + 10 * (h + k), `That puts the ${h + k} in the wrong place. ${why}`], [kind === 0 ? 100 * h + 10 * k : 100 * h + k, `The digit is ${k} more than ${h}, not ${k}. ${why}`], [Number(`${h}${h + k}`), `A 3-digit number needs its 0. ${why}`], [n + 100, `The hundreds digit is ${h}. ${why}`]], `${n}. ${why}`);
  });
}
/** "Use the cards 3, 8, 1 and 6 to make the greatest 3-digit number. Which digit is in the ones place?" */
function cards9(rnd: Rnd, level: Level): Question {
  const cs = shuffled(rnd, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4), most = rnd() < 0.6, i = int(rnd, 1, 2);
  const use = [...cs].sort((x, y) => (most ? y - x : x - y)).slice(0, 3), n = Number(use.join("")), d = use[i], left = cs.find((x) => !use.includes(x))!;
  const why = `The ${most ? "greatest" : "least"} number puts the ${most ? "biggest" : "smallest"} cards first: ${n}. Its ${PLACE9[i]} digit is ${d}.`;
  return nq9(level, `Use the cards ${cs.slice(0, 3).join(", ")} and ${cs[3]} to make the ${most ? "greatest" : "least"} 3-digit number. Which digit is in the ${PLACE9[i]} place?`, d,
    cs.filter((x) => x !== d).map((x): [number, string] => [x, x === left ? `The ${x} is the card left out. ${why}` : `The ${x} is in the ${PLACE9[use.indexOf(x)]} place. ${why}`]), `${d}. ${why}`, {}, 9);
}
// ---- 9-3: values of digits; to and from a number ----
/** "Which digit in 389 has the greatest value?" */
function greatestDigit9(rnd: Rnd, level: Level): Question {
  const n = num9(rnd, 200, 899, (x) => distinct9(x) && !String(x).includes("0") && Math.max(...digits9(x)) !== h9(x)), [h, t, o] = digits9(n);
  const why = `The ${h} is in the hundreds place: it is worth ${100 * h}. The ${t} is worth ${10 * t} and the ${o} is worth ${o}.`;
  return textQ(level, `Which digit in ${n} has the greatest value?`, `The ${h}`, shuffled(rnd, [[`The ${t}`, `The ${t} is in the tens place: it is worth only ${10 * t}. ${why}`], [`The ${o}`, `The ${o} is in the ones place: it is worth only ${o}. ${why}`], ["All the same", `Each digit is worth its place. ${why}`]]), `The ${h}. ${why}`);
}
/** "40 is the value of which digit in 348?" */
function valueToDigit9(rnd: Rnd, level: Level): Question {
  const n = num9(rnd, 200, 999, (x) => distinct9(x) && !String(x).includes("0")), ds = digits9(n), i = int(rnd, 0, 1), d = ds[i], v = d * PV9[i], why = `The ${d} is in the ${PLACE9[i]} place: ${d} ${PLACE9[i]} is ${v}.`;
  return nq9(level, `${v} is the value of which digit in ${n}?`, d, [...[0, 1, 2].filter((j) => j !== i).map((j): [number, string] => [ds[j], `The ${ds[j]} is worth ${ds[j] * PV9[j]}. ${why}`]), [v, `${v} is the value. The question asks for the digit. ${why}`]], `${d}. ${why}`);
}
/** "What is the total value of the two 5s in 535?" */
function twoSame9(rnd: Rnd, level: Level): Question {
  return re9(() => {
    const d = int(rnd, 2, 8), x = int(rnd, 0, 9), j = int(rnd, 0, 2), ds = [d, d, d];
    ds[j] = x;
    if (x === d || ds[0] === 0) return undefined;
    const n = Number(ds.join("")), at = [0, 1, 2].filter((k) => k !== j), vals = at.map((k) => d * PV9[k]), r = vals[0] + vals[1], why = `One ${d} is worth ${vals[0]} and the other ${vals[1]}: ${vals[0]} + ${vals[1]} = ${r}.`;
    return nq9(level, `What is the total value of the two ${d}s in ${n}?`, r, [[2 * d, `That adds the digits. Each ${d} is worth its place. ${why}`], [11 * d, `That writes the two ${d}s side by side. ${why}`], [r === 110 * d ? 101 * d : 110 * d, `Look at the place of each ${d} again. ${why}`], [vals[0], `That is only the first ${d}. ${why}`]], `${r}. ${why}`);
  });
}
/** "How much more is the 7 in 372 worth than the 7 in 857?" (tens and ones, or `big`: hundreds and tens). */
function moreWorth9(rnd: Rnd, level: Level, big: boolean): Question {
  const d = int(rnd, 2, 9), [ia, ib] = big ? [0, 1] : [1, 2];
  const withAt = (i: number) => num9(rnd, 100, 999, (x) => digits9(x)[i] === d && digits9(x).filter((y) => y === d).length === 1);
  const a = withAt(ia), b = withAt(ib), va = d * PV9[ia], vb = d * PV9[ib], r = va - vb, why = `The ${d} in ${a} is worth ${va}; the ${d} in ${b} is worth ${vb}. ${va} − ${vb} = ${r}.`;
  return nq9(level, `How much more is the ${d} in ${a} worth than the ${d} in ${b}?`, r, [[0, `The digits are the same, but their places are not. ${why}`], [va, `${va} is the value of the first ${d}. Take away the other. ${why}`], [va + vb, `That adds the values. ${why}`], [r + d, `Look at each place again. ${why}`]], `${r}. ${why}`);
}
/** "Which number has a 3 worth 300 and a 6 worth 6?" */
function twoValues9(rnd: Rnd, level: Level): Question {
  const [a, b, x] = shuffled(rnd, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3), [pa, pb] = shuffled(rnd, [0, 1, 2]).slice(0, 2);
  const mk = (ia: number, ib: number) => { const d = [0, 0, 0]; d[ia] = a; d[ib] = b; d[3 - ia - ib] = x; return Number(d.join("")); };
  const r = mk(pa, pb), worth = (v: number, d: number) => d * PV9[String(v).indexOf(String(d))], why = (v: number) => `In ${v} the ${a} is worth ${worth(v, a)} and the ${b} is worth ${worth(v, b)}.`;
  const others = [[pb, pa], [pa, 3 - pa - pb], [3 - pa - pb, pb], [pb, 3 - pa - pb], [3 - pa - pb, pa]].map(([i, j]) => mk(i, j)).filter((v) => v !== r);
  return textQ(level, `Which number has ${an9(a)} ${a} worth ${a * PV9[pa]} and ${an9(b)} ${b} worth ${b * PV9[pb]}?`, String(r), shuffled(rnd, others).map((v) => [String(v), why(v)]), `${r}. ${why(r)}`, { shuffle: true });
}
/** "In 707, how much more is the first 7 worth than the last 7?" */
function firstLast9(rnd: Rnd, level: Level): Question {
  return re9(() => {
    const d = int(rnd, 2, 9), x = int(rnd, 0, 9), j = int(rnd, 1, 2), ds = [d, d, d];
    ds[j] = x;
    if (x === d) return undefined;
    const n = Number(ds.join("")), last = j === 2 ? 1 : 2, va = 100 * d, vb = d * PV9[last], r = va - vb, why = `The first ${d} is in the hundreds place: ${va}. The last ${d} is in the ${PLACE9[last]} place: ${vb}. ${va} − ${vb} = ${r}.`;
    return nq9(level, `In ${n}, how much more is the first ${d} worth than the last ${d}?`, r, [[0, `The digits are the same, but their places are not. ${why}`], [va, `${va} is the value of the first ${d}. Take away the last one. ${why}`], [va + vb, `That adds the values. ${why}`], [last === 2 ? 90 * d : 99 * d, `Look at the place of the last ${d} again. ${why}`]], `${r}. ${why}`);
  });
}
/** "6 ones and 4 hundreds make which number?" (two parts, a 0 between). */
function twoParts9(rnd: Rnd, level: Level): Question {
  const h = int(rnd, 2, 9), zt = rnd() < 0.5, t = zt ? 0 : int(rnd, 1, 9), o = zt ? int(rnd, 1, 9) : 0, n = 100 * h + 10 * t + o, d = zt ? o : t;
  const parts = shuffled(rnd, [H9(h), zt ? On9(o) : Tn9(t)]), why = `${cap(hto9(h, t, o))}: write the 0 to hold the empty place, ${n}.`;
  return nq9(level, `${parts[0]} and ${parts[1]} make which number?`.replace(/^./, (x) => x.toUpperCase()), n, [[10 * h + d, `The 0 must be written. ${why}`], [10 * d + h, `Write the hundreds first. ${why}`], [Number(`${100 * h}${zt ? o : 10 * t}`), `${100 * h} and ${zt ? o : 10 * t} are not written side by side. ${why}`], [zt ? 100 * h + 10 * o : 100 * h + t, `That puts the ${d} in the wrong place. ${why}`]], `${n}. ${why}`, {}, 9999);
}
/** "582 = ___ hundreds + 8 tens + 2 ones" (or "472 = 4 hundreds + ___ ones"). */
function blankParts9(rnd: Rnd, level: Level, ones: boolean): Question {
  const n = num9(rnd, 210, 999, (x) => t9(x) > 0 && o9(x) > 0 && t9(x) !== o9(x)), h = h9(n), t = t9(n), o = o9(n);
  if (ones) {
    const r = n % 100, why = `${n} is ${H9(h)} and ${r} more: ${r} ones.`;
    return nq9(level, `${n} = ${H9(h)} + ___ ones`, r, [[o, `${o} is only the ones digit. The ${Tn9(t)} are ${10 * t} ones too. ${why}`], [t, `${t} is the tens digit. ${why}`], [10 * o + t, `That swaps the tens and the ones. ${why}`], [10 * t, `The ${On9(o)} are left out. ${why}`]], `${r}. ${why}`);
  }
  const why = `${n}: ${h} hundreds, ${t} tens and ${o} ones.`;
  return nq9(level, `${n} = ___ hundreds + ${Tn9(t)} + ${On9(o)}`, h, [[100 * h, `${100 * h} is the value of the hundreds. Count the hundreds. ${why}`], [t, `${t} is the tens digit. ${why}`], [o, `${o} is the ones digit. ${why}`], [h + 1, `Count the hundreds again. ${why}`]], `${h}. ${why}`);
}
/** "34 tens and 5 ones make which number?" */
function tensOnes9(rnd: Rnd, level: Level): Question {
  const k = num9(rnd, 21, 79, (x) => x % 10 !== 0), o = int(rnd, 1, 9), n = 10 * k + o, why = `${k} tens is ${10 * k}, and ${On9(o)} more make ${n}.`;
  return nq9(level, `${k} tens and ${On9(o)} make which number?`, n, [[k + o, `That adds ${k} and ${o}. Each ten is 10. ${why}`], [Number(`${k}0${o}`), `${k} tens is ${10 * k}, not ${k}00. ${why}`], [10 * k, `The ${On9(o)} are left out. ${why}`], [10 * k + 10 * o, `The ${o} is ones, not tens. ${why}`]], `${n}. ${why}`, {}, 9999);
}
/** "5 hundreds + 2 tens + 14 ones = ___" (`both`: more than 9 tens too). */
function overParts9(rnd: Rnd, level: Level, both: boolean): Question {
  return re9(() => {
    const h = int(rnd, 2, 7), t = both ? int(rnd, 10, 15) : int(rnd, 1, 8), o = int(rnd, 10, 19), n = 100 * h + 10 * t + o;
    if (n > 999 || o === t) return undefined;
    const why = `${t} tens is ${10 * t} and ${o} ones is ${o}: ${100 * h} + ${10 * t} + ${o} = ${n}.`;
    return nq9(level, `${H9(h)} + ${Tn9(t)} + ${On9(o)} = ___`, n, [[Number(`${h}${t}${o}`), `The numbers are not written side by side. ${why}`], [n - 10, `${o} ones are 1 ten and ${On9(o - 10)}: do not drop the ten. ${why}`], [h + t + o, `That adds ${h}, ${t} and ${o}: each part has its own value. ${why}`], [n + 100, `Look at the hundreds again. ${why}`]], `${n}. ${why}`, {}, 99999);
  });
}
// ---- 9-4: expanded form and words ----
/** "___ + 70 + 3 = 573" */
function missHund9(rnd: Rnd, level: Level): Question {
  const n = num9(rnd, 210, 999, (x) => t9(x) > 0 && o9(x) > 0), h = h9(n), r = 100 * h, why = `${n} has ${H9(h)}: ${r} + ${10 * t9(n)} + ${o9(n)} = ${n}.`;
  return nq9(level, `___ + ${10 * t9(n)} + ${o9(n)} = ${n}`, r, [[h, `${h} is the digit. Its value is ${r}. ${why}`], [10 * h, `The ${h} is in the hundreds place, not the tens. ${why}`], [r + 100, `That makes ${n + 100}. ${why}`], [r - 100, `That makes ${n - 100}. ${why}`]], `${r}. ${why}`);
}
/** "4 + 70 + 300 = ___" (ones first). */
function scrambled9(rnd: Rnd, level: Level): Question {
  const n = num9(rnd, 210, 999, (x) => t9(x) > 0 && o9(x) > 0 && o9(x) !== h9(x)), [h, t, o] = digits9(n), why = `${100 * h} is ${H9(h)}, ${10 * t} is ${Tn9(t)} and ${o} is ${On9(o)}: ${n}.`;
  return nq9(level, `${o} + ${10 * t} + ${100 * h} = ___`, n, [[Number(`${o}${t}${h}`), `That writes the digits in the order of the parts. Each part has its own place. ${why}`], [h + t + o, `That adds the digits. ${why}`], [n + 10, `Count the tens again. ${why}`], [n - 100, `Count the hundreds again. ${why}`]], `${n}. ${why}`, {}, 9999);
}
/** "Which is NOT equal to 562?" */
function notEqual9(rnd: Rnd, level: Level): Question {
  const n = num9(rnd, 210, 999, (x) => t9(x) > 1 && o9(x) > 1 && t9(x) !== o9(x)), [h, t, o] = digits9(n), H = 100 * h, T = 10 * t;
  const trues = [`${o} + ${H} + ${T}`, `${T} + ${o} + ${H}`, `${H} + ${o} + ${T}`, `${T} + ${H} + ${o}`];
  const f = pick(rnd, [[`${H} + ${t} + ${o}`, H + t + o, `The ${t} is in the tens place: it is worth ${T}.`], [`${10 * h} + ${T} + ${o}`, 10 * h + T + o, `The ${h} is in the hundreds place: it is worth ${H}.`], [`${H} + ${10 * o} + ${t}`, H + 10 * o + t, `That swaps the tens and the ones.`]] as [string, number, string][]);
  return textQ(level, `Which is NOT equal to ${n}?`, f[0], shuffled(rnd, trues).map((e) => [e, `This one is ${n}: the parts are ${H}, ${T} and ${o}, in another order.`]), `${f[0]}. It makes ${f[1]}, not ${n}. ${f[2]}`);
}
/** "300 + 140 + 6 = ___" */
function nonStd9(rnd: Rnd, level: Level): Question {
  const h = int(rnd, 2, 7), t = int(rnd, 1, 8), o = int(rnd, 1, 9), n = 100 * (h + 1) + 10 * t + o, why = `${100 + 10 * t} is 1 hundred and ${Tn9(t)}: ${100 * h} + ${100 + 10 * t} = ${100 * (h + 1) + 10 * t}, and ${o} more make ${n}.`;
  return nq9(level, `${100 * h} + ${100 + 10 * t} + ${o} = ___`, n, [[n - 100, `The ${100 + 10 * t} has a hundred too. ${why}`], [Number(`${h}${100 + 10 * t + o}`), `The parts are not written side by side. ${why}`], [n + 100, `Count the hundreds again. ${why}`], [n - 10, `Count the tens again. ${why}`]], `${n}. ${why}`, {}, 99999);
}
/** "562 = 400 + ___ + 2" */
function missNonStd9(rnd: Rnd, level: Level): Question {
  const n = num9(rnd, 310, 999, (x) => t9(x) > 0 && o9(x) > 0), h = h9(n), t = t9(n), o = o9(n), r = 100 + 10 * t, why = `${100 * (h - 1)} is 1 hundred less than ${100 * h}, so the middle part takes that hundred: 100 + ${10 * t} = ${r}. ${100 * (h - 1)} + ${r} + ${o} = ${n}.`;
  return nq9(level, `${n} = ${100 * (h - 1)} + ___ + ${o}`, r, [[10 * t, `With only ${100 * (h - 1)}, 1 hundred is still missing. ${why}`], [10 + t, `${10 + t} tens is ${r}: write the value. ${why}`], [r + 100, `Only 1 hundred is missing. ${why}`], [r - 10, `Count the tens again. ${why}`]], `${r}. ${why}`);
}
/** "Which is the same as 562?" (non-standard parts). */
function sameNonStd9(rnd: Rnd, level: Level): Question {
  const n = num9(rnd, 310, 999, (x) => t9(x) > 0 && o9(x) > 0), h = h9(n), t = t9(n), o = o9(n), A = 100 * (h - 1), B = 100 + 10 * t, e = (a: number, b: number, c: number) => `${a} + ${b} + ${c}`;
  const wrongs: [string, number][] = [[e(A, 10 * t, o), A + 10 * t + o], [e(100 * h, B, o), 100 * h + B + o], [e(A, 10 + t, o), A + 10 + t + o], [e(A, B, 10 * o), A + B + 10 * o]];
  return textQ(level, `Which is the same as ${n}?`, e(A, B, o), shuffled(rnd, wrongs).map(([s, v]): [string, string] => [s, `This one makes ${v}, not ${n}.`]), `${e(A, B, o)}. ${B} is 1 hundred and ${Tn9(t)}, so ${A} + ${B} = ${A + B}, and ${o} more make ${n}.`);
}
/** The usual mistakes when words become digits: the 0 left out, the parts side by side, digits swapped, 10 or 100 off. */
function wordSlips9(n: number): number[] {
  const h = h9(n), r = n % 100, l: number[] = [];
  if (r && r < 10) l.push(10 * h + r, Number(`${100 * h}${r}`), 100 * h + 10 * r);
  else if (r % 10 === 0) l.push(10 * h + r / 10, Number(`${100 * h}${r}`), 100 * h + r / 10);
  else l.push(Number(`${100 * h}${r}`), 100 * h + 10 * o9(r) + t9(r));
  l.push(n + 10 < 1000 ? n + 10 : n - 10, n - 100, n + 1);
  return l.filter((x) => x !== n && x > 0);
}
const slipWhy9 = (n: number, x: number) => (x >= 1000 ? `${cap(name9(h9(n) * 100))} and ${W(n % 100)} are not written side by side.` : x < 100 ? `${cap(name9(n))} has hundreds: it has 3 digits.` : `That is ${name9(x)}.`);
/** "A book has four hundred sixty-two pages. How many pages is that?" (or beads counted). */
function wordsTo9(rnd: Rnd, level: Level, beads: boolean): Question {
  const n = beads ? 100 * int(rnd, 2, 9) + pick(rnd, [int(rnd, 1, 9), int(rnd, 11, 19)]) : num9(rnd, 210, 999, (x) => x % 10 !== 0 && x % 100 > 20), N = pick(rnd, NAMES), why = `${cap(name9(n))} is ${hto9(h9(n), t9(n), o9(n))}: ${n}.`;
  const q = beads ? `${N} counts ${name9(n)} beads. How many beads is that?` : `A book has ${name9(n)} pages. How many pages is that?`;
  return nq9(level, q, n, wordSlips9(n).map((x): [number, string] => [x, `${slipWhy9(n, x)} ${why}`]), `${n}. ${why}`, {}, 99999);
}
/** "Ana writes four hundred six as 46. What should Ana write?" */
function fixWords9(rnd: Rnd, level: Level): Question {
  const n = 100 * int(rnd, 2, 9) + pick(rnd, [int(rnd, 1, 9), 10 * int(rnd, 2, 9), int(rnd, 11, 19)]), N = pick(rnd, NAMES), slips = wordSlips9(n).filter((x) => x < 1000 || x !== n), bad = slips[0];
  const why = `${cap(name9(n))} is ${hto9(h9(n), t9(n), o9(n))}: ${n}.`;
  return nq9(level, `${N} writes ${name9(n)} as ${bad}. What should ${N} write?`, n, [[bad, `${bad} is what ${N} wrote: it is the mistake. ${why}`], ...slips.slice(1).map((x): [number, string] => [x, `${slipWhy9(n, x)} ${why}`])], `${n}. ${why}`, {}, 99999);
}
/** "How many zeros does seven hundred four have when you write it with digits?" */
function zerosQ9(rnd: Rnd, level: Level): Question {
  const z = int(rnd, 0, 3), h = int(rnd, 2, 9), n = z === 3 ? 1000 : z === 2 ? 100 * h : z === 1 ? 100 * h + pick(rnd, [int(rnd, 1, 9), 10 * int(rnd, 2, 9)]) : 100 * h + num9(rnd, 11, 99, (x) => x % 10 !== 0);
  const why = `Write it: ${n}. It has ${z === 0 ? "no zeros" : z === 1 ? "1 zero" : `${z} zeros`}.`;
  return nq9(level, `How many zeros does ${name9(n)} have when you write it with digits?`, z, [0, 1, 2, 3].filter((x) => x !== z).map((x): [number, string] => [x, `${x === 0 ? "A place with nothing" : "Only an empty place"} gets a 0. ${why}`]), `${z}. ${why}`, {}, 3);
}
/** "Which number is ten more than six hundred ninety-five?" (or one hundred more). */
function moreWords9(rnd: Rnd, level: Level): Question {
  const ten = rnd() < 0.6, n = ten ? num9(rnd, 290, 899, (x) => t9(x) === 9 && o9(x) > 0) : num9(rnd, 210, 899, (x) => x % 10 !== 0), step = ten ? 10 : 100, r = n + step;
  const why = `${cap(name9(n))} is ${n}, and ${step} more is ${r}${ten ? ": 9 tens and 1 more ten make a new hundred" : ""}.`;
  return nq9(level, `Which number is ${ten ? "ten" : "one hundred"} more than ${name9(n)}?`, r, [[n + 1, `That is one more. ${why}`], [ten ? n + 100 : n + 10, `That is ${ten ? "one hundred" : "ten"} more. ${why}`], [ten ? r - 100 : n, ten ? `When the tens pass 9, the hundreds digit goes up. ${why}` : `${n} is the number itself. ${why}`], [r + step, `That is ${2 * step} more. ${why}`]], `${r}. ${why}`);
}
/** "Sam writes eight hundred fifteen with digits. Which digit is in the tens place?" */
function wordDigit9(rnd: Rnd, level: Level): Question {
  const n = 100 * int(rnd, 2, 9) + pick(rnd, [int(rnd, 1, 9), int(rnd, 11, 19), 10 * int(rnd, 2, 9)]), N = pick(rnd, NAMES), i = int(rnd, 1, 2), ds = digits9(n), d = ds[i], why = `${cap(name9(n))} is ${n}: its ${PLACE9[i]} digit is ${d}.`;
  return nq9(level, `${N} writes ${name9(n)} with digits. Which digit is in the ${PLACE9[i]} place?`, d, [...[0, 1, 2].filter((j) => ds[j] !== d).map((j): [number, string] => [ds[j], `The ${ds[j]} is in the ${PLACE9[j]} place. ${why}`]), [n % 100, `${n % 100} is the tens and the ones together. ${why}`], ...[(d + 1) % 10, (d + 9) % 10].map((x): [number, string] => [x, `Write it with digits first. ${why}`])], `${d}. ${why}`, {}, 99);
}
/** Words that name a number wrongly: tens and teens mixed up, digits swapped, a 0 lost. */
function wrongNames9(n: number): number[] {
  const h = h9(n), r = n % 100, t = t9(n), o = o9(n), l: number[] = [];
  if (r >= 13 && r <= 19) l.push(100 * h + 10 * o);
  if (t >= 2 && o === 0) l.push(100 * h + 10 + t);
  if (o && t && o !== t) l.push(100 * h + 10 * o + t);
  if (r && r < 10) l.push(100 * h + 10 * r);
  l.push(100 * (h % 9 + 1) + r, n + 10 > 999 ? n - 20 : n + 10, n + 1, n - 1, n - 100);
  return l.filter((x) => x !== n && x >= 100 && x < 1000);
}
/** "Which word is missing? 462 is ___ hundred sixty-two." */
function missHWord9(rnd: Rnd, level: Level): Question {
  const n = num9(rnd, 210, 999, (x) => x % 100 > 0), h = h9(n), rest = W(n % 100), why = `${n} has ${H9(h)}: ${name9(n)}.`;
  const c: [string, string][] = [[W(10 * h), `${cap(W(10 * h))} is ${10 * h}, not ${100 * h}. ${why}`], [WORD[10 + h], `${cap(WORD[10 + h])} is ${10 + h}. ${why}`], ...[t9(n), o9(n), h % 9 + 1].filter((x) => x && x !== h).map((x): [string, string] => [WORD[x], `${cap(WORD[x])} hundred is ${100 * x}. ${why}`])];
  return textQ(level, `Which word is missing? ${n} is ___ hundred ${rest}.`, WORD[h], c, `${WORD[h]}. ${why}`);
}
/** "Mei writes 615 in words. Which words are right?" */
function digitsToWords9(rnd: Rnd, level: Level): Question {
  const n = 100 * int(rnd, 2, 9) + pick(rnd, [int(rnd, 1, 9), int(rnd, 13, 19), num9(rnd, 21, 99, (x) => x % 10 !== 0)]), N = pick(rnd, NAMES), why = `${n} is ${hto9(h9(n), t9(n), o9(n))}.`;
  return textQ(level, `${N} writes ${n} in words. Which words are right?`, name9(n), wrongNames9(n).map((x) => [name9(x), `${cap(name9(x))} is ${x}, not ${n}. ${why}`]), `${name9(n)}. ${why}`);
}
/** "Which words are missing? 617 is six hundred ___." */
function missEnd9(rnd: Rnd, level: Level): Question {
  const n = 100 * int(rnd, 2, 9) + pick(rnd, [int(rnd, 13, 19), num9(rnd, 21, 99, (x) => x % 10 !== 0 && t9(x) !== o9(x))]), h = h9(n), why = `${n} is ${H9(h)} and ${n % 100} more: ${name9(n)}.`;
  return textQ(level, `Which words are missing? ${n} is ${WORD[h]} hundred ___.`, W(n % 100), wrongNames9(n).filter((x) => h9(x) === h).map((x) => [W(x % 100), `${cap(W(x % 100))} is ${x % 100}, not ${n % 100}. ${why}`]).concat([[W(n % 100 + 10 > 99 ? n % 100 - 10 : n % 100 + 10), `That is ten off. ${why}`], [W(n % 100 === 99 ? 98 : n % 100 + 1), `That is one off. ${why}`]]), `${W(n % 100)}. ${why}`);
}
/** "Which words name 400 + 6?" (expanded form to words). */
function expToWords9(rnd: Rnd, level: Level): Question {
  const n = 100 * int(rnd, 2, 9) + pick(rnd, [int(rnd, 1, 9), num9(rnd, 21, 99, (x) => x % 10 !== 0)]), e = exp9(n), why = `${e} = ${n}: ${name9(n)}.`;
  return textQ(level, `Which words name ${e}?`, name9(n), wrongNames9(n).map((x) => [name9(x), `${cap(name9(x))} is ${x}. ${why}`]), `${name9(n)}. ${why}`);
}
/** "Which number name has a mistake?" */
function nameMistake9(rnd: Rnd, level: Level): Question {
  return re9(() => {
    const ns = [0, 1, 2, 3].map(() => 100 * int(rnd, 2, 9) + pick(rnd, [int(rnd, 1, 9), int(rnd, 11, 19), 10 * int(rnd, 2, 9), int(rnd, 21, 99)]));
    if (new Set(ns).size < 4) return undefined;
    const bad = wrongNames9(ns[0]).find((x) => x !== ns[0] && !ns.includes(x));
    if (bad === undefined) return undefined;
    const right = `${ns[0]} is ${name9(bad)}`;
    return textQ(level, "Which number name has a mistake?", right, ns.slice(1).map((x) => [`${x} is ${name9(x)}`, `This one is right: ${x} is ${hto9(h9(x), t9(x), o9(x))}.`]), `${right}. ${cap(name9(bad))} is ${bad}; ${ns[0]} is ${name9(ns[0])}.`);
  });
}
/** "Which words name the number 1 more than 459?" (crossing a ten or a hundred). */
function nextName9(rnd: Rnd, level: Level): Question {
  const step = pick(rnd, [1, 10]), n = step === 1 ? num9(rnd, 210, 989, (x) => o9(x) === 9) : num9(rnd, 210, 989, (x) => t9(x) === 9 && o9(x) > 0), r = n + step;
  const why = `${n} and ${step} more is ${r}: ${name9(r)}.`, c = [r - 10 * step, r + step, n, r + 100, r - 100 + (step === 1 ? 0 : 10)].filter((x) => x !== r && x >= 100 && x < 1000);
  return textQ(level, `Which words name the number ${step} more than ${n}?`, name9(r), c.map((x) => [name9(x), `${cap(name9(x))} is ${x}. ${why}`]), `${name9(r)}. ${why}`);
}
// ---- 9-5: regrouping ----
/** "534 is 5 hundreds, 3 tens and 4 ones. It is also 4 hundreds, ___ tens and 4 ones." (or the tens broken into ones) */
function regroup9(rnd: Rnd, level: Level, tens: boolean): Question {
  const n = num9(rnd, 210, 999, (x) => t9(x) > 0 && o9(x) > 0), h = h9(n), t = t9(n), o = o9(n);
  if (tens) {
    const r = 10 + t, why = `1 hundred is 10 tens: ${H9(h - 1)} and ${r} tens make ${n}.`;
    return nq9(level, `${n} is ${hto9(h, t, o)}. It is also ${H9(h - 1)}, ___ tens and ${On9(o)}.`, r, [[t, `1 hundred was taken apart, so there are 10 more tens. ${why}`], [t + 1, `1 hundred is 10 tens, not 1 ten. ${why}`], [t + 20, `Only 1 hundred was taken apart. ${why}`], [t + 100, `1 hundred is 10 tens, not 100 tens. ${why}`]], `${r}. ${why}`);
  }
  const r = 10 + o, why = `1 ten is 10 ones: ${Tn9(t - 1)} and ${r} ones make ${10 * t + o}, so it is still ${n}.`;
  return nq9(level, `${n} is ${hto9(h, t, o)}. It is also ${H9(h)}, ${Tn9(t - 1)} and ___ ones.`, r, [[o, `1 ten was taken apart, so there are 10 more ones. ${why}`], [o + 1, `1 ten is 10 ones, not 1 one. ${why}`], [o + 20, `Only 1 ten was taken apart. ${why}`], [o + 100, `1 ten is 10 ones, not 100 ones. ${why}`]], `${r}. ${why}`);
}
/** "Which is another way to make 345?" */
function anotherWay9(rnd: Rnd, level: Level): Question {
  const n = num9(rnd, 210, 899, (x) => t9(x) > 0 && o9(x) > 0), h = h9(n), t = t9(n), o = o9(n), w = (a: number, b: number, c: number) => `${hto9(a, b, c)}`;
  return textQ(level, `Which is another way to make ${n}?`, w(h - 1, t + 10, o), shuffled(rnd, [[w(h - 1, t + 1, o), `1 hundred is 10 tens, not 1 ten: this makes ${n - 90}.`], [w(h, t + 10, o), `The hundred was not taken away: this makes ${n + 100}.`], [w(h - 1, t, o + 10), `1 hundred is 100 ones, not 10 ones: this makes ${n - 90}.`]]), `${w(h - 1, t + 10, o)}. 1 hundred was traded for 10 tens: ${100 * (h - 1)} + ${10 * (t + 10)} + ${o} = ${n}.`);
}
/** "Trade 10 rods for 1 flat. How many flats, rods and cubes are there then?" */
function tradeRods9(rnd: Rnd, level: Level): Question {
  const h = int(rnd, 1, 3), t = int(rnd, 11, 14), o = int(rnd, 1, 8), why = `10 of the ${t} rods become 1 flat: ${pl9(h + 1, "flat", "flats")}, ${t - 10} ${t - 10 === 1 ? "rod" : "rods"} and the same ${pl9(o, "cube", "cubes")}, ${100 * h + 10 * t + o}.`;
  return textQ(level, "Trade 10 rods for 1 flat. How many flats, rods and cubes are there then?", fl9(h + 1, t - 10, o), shuffled(rnd, [[fl9(h + 1, t, o), `The 10 rods are traded away. ${why}`], [fl9(h, t - 10, o), `The 10 rods become a new flat. ${why}`], [fl9(h + 1, t - 1, o), `Trade 10 rods, not 1 rod. ${why}`], [fl9(h + 10, t - 10, o), `10 rods make 1 flat, not 10 flats. ${why}`]]), `${fl9(h + 1, t - 10, o)}. ${why}`, { pic: blocks9(h, t, o) });
}
/** "562 = 3 hundreds + ___ tens + 2 ones" (2 hundreds taken apart). */
function regroupTwo9(rnd: Rnd, level: Level): Question {
  const n = num9(rnd, 310, 999, (x) => t9(x) > 0 && o9(x) > 0), h = h9(n), t = t9(n), o = o9(n), r = 20 + t, why = `2 hundreds are 20 tens: ${100 * (h - 2)} + ${10 * r} + ${o} = ${n}.`;
  return nq9(level, `${n} = ${H9(h - 2)} + ___ tens + ${On9(o)}`, r, [[10 + t, `2 hundreds are missing, not 1: 20 more tens. ${why}`], [t + 2, `Each hundred is 10 tens, not 1 ten. ${why}`], [t, `2 hundreds were taken apart into tens. ${why}`], [200 + t, `2 hundreds are 20 tens, not 200 tens. ${why}`]], `${r}. ${why}`);
}
/** "Which is NOT a way to make 345?" */
function notWay9(rnd: Rnd, level: Level): Question {
  const n = num9(rnd, 210, 989, (x) => t9(x) > 0 && o9(x) > 0), h = h9(n), t = t9(n), o = o9(n), w = (a: number, b: number, c: number) => hto9(a, b, c);
  const bad = pick(rnd, [[w(h - 1, t + 1, o), n - 90, "1 hundred is 10 tens, not 1 ten"], [w(h, t - 1, o + 1), n - 9, "1 ten is 10 ones, not 1 one"], [w(h - 1, t, o + 10), n - 90, "1 hundred is 100 ones, not 10 ones"]] as [string, number, string][]);
  return textQ(level, `Which is NOT a way to make ${n}?`, bad[0], shuffled(rnd, [w(h, t, o), w(h - 1, t + 10, o), w(h, t - 1, o + 10), w(h - 1, t + 9, o + 10)]).map((x) => [x, `This one makes ${n}.`]), `${bad[0]}. It makes ${bad[1]}: ${bad[2]}.`);
}
// ---- 9-6, 9-7: counting ----
/** "Count by tens: 523, 533, ___, 553" — any blank, back or forward, by ones, fives, tens or hundreds. */
function seqQ9(level: Level, by: 1 | 5 | 10 | 100, back: boolean, l: number[], blank: number, cands: [number, string][]): Question {
  const word = { 1: "ones", 5: "fives", 10: "tens", 100: "hundreds" }[by], r = l[blank], shown = l.map((x, i) => (i === blank ? "___" : String(x))).join(", ");
  const prev = blank ? l[blank - 1] : l[1], why = blank ? `${prev} ${back ? M : "+"} ${by} = ${r}.` : `${prev} ${back ? "+" : M} ${by} = ${r}.`;
  return nq9(level, `Count ${back ? "back " : ""}by ${word}: ${shown}`, r, cands.map(([x, t]) => [x, `${t} ${why}`]), `${r}. ${why}`, {}, 9999);
}
/** A count forward or back: `k` numbers from a, the blank at `blank`. Usual slips: a step of 1 or of another size, the hundreds digit not changed, one step too far. */
function count9(rnd: Rnd, level: Level, by: 1 | 5 | 10 | 100, back: boolean, a: number, k = 4, blank = k - 1): Question {
  const s = back ? -by : by, l = seq9(a, s, k), r = l[blank], prev = blank ? l[blank - 1] : r;
  const c: [number, string][] = [];
  if (by !== 1) c.push([prev + (back ? -1 : 1), `That counts by 1.`]);
  if (by !== 100) c.push([r + (back ? -100 : 100), `That ${back ? "takes away" : "adds"} 100.`]);
  const key: [number, string][] = h9(prev) !== h9(r) ? [[r + (back ? 100 : -100), `The hundreds digit ${back ? "goes down" : "goes up"} too.`]] : [];
  if (by !== 10) c.push([prev + (back ? -10 : 10), `That counts by 10.`]);
  if (by === 10 && h9(prev) === h9(r)) c.push([r + s, `That skips a number.`]);
  c.push([r + s, `That skips a number.`], [r + 2 * s, `That skips two numbers.`], [r - s, `That number comes before.`]);
  return seqQ9(level, by, back, l, blank, [...key, ...shuffled(rnd, c)].filter(([x]) => !l.includes(x)));
}
/** "Which number comes right after 349?" */
function after9(rnd: Rnd, level: Level): Question {
  const n = num9(rnd, 210, 989, (x) => o9(x) === 9 && t9(x) < 9), r = n + 1, why = `After 9 ones comes a new ten: ${n} + 1 = ${r}.`;
  return nq9(level, `Which number comes right after ${n}?`, r, [[Number(`${Math.floor(n / 10)}10`), `There is no "10 ones" place. ${why}`], [n - 9, `The tens digit goes up, not down. ${why}`], [n + 10, `That is 10 more. ${why}`], [n - 1, `That comes right before ${n}. ${why}`]], `${r}. ${why}`, {}, 99999);
}
/** "Start at 396. Count forward 6 more. Where do you stop?" (`hund`: crossing a hundred). */
function countMore9(rnd: Rnd, level: Level, hund: boolean): Question {
  return re9(() => {
    const k = int(rnd, 4, 9), a = hund ? 100 * int(rnd, 2, 9) + 90 + int(rnd, 10 - k, 9) : num9(rnd, 210, 989, (x) => t9(x) < 9 && o9(x) >= 10 - k), r = a + k;
    if (r > 1000 || o9(a) + k < 10) return undefined;
    const why = `Count on from ${a}: ${seq9(a + 1, 1, k).join(", ")}.`;
    return nq9(level, `Start at ${a}. Count forward ${k} more. Where do you stop?`, r, [[r - 1, `Do not count ${a}: start counting after it. ${why}`], [r - 10, `When the ones pass 9, the tens digit goes up. ${why}`], ...(hund && r < 1000 ? [[r - 100, `When the tens pass 9, the hundreds digit goes up. ${why}`] as [number, string]] : []), [r + 1, `Count ${k}, not ${k + 1}. ${why}`]], `${r}. ${why}`, {}, 9999);
  });
}
/** "Which numbers are missing? 698, ___, ___, 701" */
function twoMissing9(rnd: Rnd, level: Level): Question {
  const a = pick(rnd, [100 * int(rnd, 2, 8) + 98, num9(rnd, 210, 980, (x) => o9(x) === 8 && t9(x) < 9)]), x = a + 1, y = a + 2, A = (p: number, q: number) => `${p} and ${q}`, why = `Count on by ones: ${a}, ${x}, ${y}, ${a + 3}.`;
  const c = [[A(x, y - 10), `After 9 ones the tens digit goes up. ${why}`], [A(x, Number(`${Math.floor(x / 10)}10`)), `There is no "10 ones" place. ${why}`], [A(y, a + 3), `${a + 3} is already shown. ${why}`], [A(x - 1, y - 1), `${a} is already shown. ${why}`]];
  if (y % 100 === 0) c.unshift([A(x, y - 100), `After 99 the hundreds digit goes up. ${why}`]);
  return textQ(level, `Which numbers are missing? ${a}, ___, ___, ${a + 3}`, A(x, y), c.filter(([o]) => o !== A(x, y)) as string[][], `${A(x, y)}. ${why}`);
}
/** "Count by tens: 523, 533, 543. Which digit changes each time?" */
function whichChanges9(rnd: Rnd, level: Level): Question {
  const a = num9(rnd, 210, 959, (x) => t9(x) <= 6 && o9(x) > 0), l = seq9(a, 10, 3), why = `Each number is 10 more: ${l.join(", ")}. Only the tens digit goes up.`;
  return textQ(level, `Count by tens: ${l.join(", ")}. Which digit changes each time?`, "The tens digit", shuffled(rnd, [["The ones digit", `The ones digit stays ${o9(a)}. ${why}`], ["The hundreds digit", `The hundreds digit stays ${h9(a)}. ${why}`], ["Every digit", `Only one digit changes. ${why}`]]), `The tens digit. ${why}`);
}
/** "What number is 4 tens more than 368?" */
function tensMore9(rnd: Rnd, level: Level): Question {
  return re9(() => {
    const k = int(rnd, 3, 7), a = num9(rnd, 210, 930, (x) => o9(x) > 0), r = a + 10 * k;
    if (r > 999) return undefined;
    const why = `Count on by tens from ${a}: ${seq9(a + 10, 10, k).join(", ")}.`, c: [number, string][] = [[a + k, `Each ten is 10, not 1. ${why}`], [a + 10 * (k - 1), `Count ${k} tens. ${why}`]];
    if (h9(r) !== h9(a)) c.unshift([r - 100, `When the tens pass 9, the hundreds digit goes up. ${why}`]);
    if (a + 100 * k <= 999) c.push([a + 100 * k, `That is ${k} hundreds more. ${why}`]);
    return nq9(level, `What number is ${k} tens more than ${a}?`, r, c, `${r}. ${why}`);
  });
}
/** "Which list counts by tens?" (crossing a hundred) */
function listTens9(rnd: Rnd, level: Level): Question {
  const a = 100 * int(rnd, 2, 8) + 10 * int(rnd, 7, 9) + int(rnd, 1, 9), L = (l: number[]) => l.join(", "), right = seq9(a, 10, 4);
  const at = right.findIndex((x, i) => i && h9(x) !== h9(right[i - 1]));
  const forgot = right.map((x, i) => (i >= at ? x - 100 : x)), round = right.map((x, i) => (i >= at ? x - o9(x) : x)), elev = seq9(a, 11, 4);
  return textQ(level, "Which list counts by tens?", L(right), shuffled(rnd, [[L(forgot), `After ${right[at - 1]} the hundreds digit goes up: ${right[at]}.`], [L(round), `The ones digit stays ${o9(a)} when you count by tens.`], [L(elev), `These numbers go up by 11.`]]), `${L(right)}. Each number is 10 more; after 9 tens the hundreds digit goes up.`);
}
/** "Count by tens from 483 to 553. Which number do you NOT say?" */
function notSaid9(rnd: Rnd, level: Level): Question {
  const a = 100 * int(rnd, 2, 8) + 10 * int(rnd, 6, 8) + int(rnd, 1, 9), b = a + 70, l = seq9(a + 10, 10, 6), over = l.find((x) => h9(x) > h9(a))!;
  const bad = pick(rnd, [over - 100 > a ? over - 100 : over + 5, l[2] + 5, l[4] + 1]), said = shuffled(rnd, l.filter((x) => x !== bad)).slice(0, 3);
  return textQ(level, `Count by tens from ${a} to ${b}. Which number do you NOT say?`, String(bad), said.map((x) => [String(x), `You say ${x}: it is ${Tn9((x - a) / 10)} after ${a}.`]), `${bad}. Counting by tens from ${a}: ${l.join(", ")}. ${bad} is not one of them.`, { shuffle: true });
}
// ---- 9-7: number lines, counting back, skip-count rules ----
/** A number line counting by `by` from `from`, `k` ticks, labels at the ticks `lab`, a box at the tick `box`. */
function lineQ9(rnd: Rnd, level: Level, by: 5 | 10 | 100, from: number, k: number, lab: number[], box: number, said: boolean): Question {
  const to = from + by * (k - 1), r = from + by * box, labels = lab.map((i) => from + by * i), near = lab.reduce((p, i) => (Math.abs(i - box) < Math.abs(p - box) ? i : p), lab[0]), L = from + by * near, d = box - near;
  const word = { 5: "fives", 10: "tens", 100: "hundreds" }[by], how = `Each tick is ${by} more. From ${L}, count ${d > 0 ? "on" : "back"} ${Math.abs(d)} ${Math.abs(d) === 1 ? "tick" : "ticks"} by ${word}: ${r}.`;
  const c: [number, string][] = [[L + d, `Each tick is ${by}, not 1. ${how}`], [r + by, `That is one tick too far. ${how}`], [r - by, `That is one tick too few. ${how}`], [L + d * (by === 10 ? 5 : 10), `The ticks count by ${word}. ${how}`]];
  return nq9(level, said ? `The number line counts by ${word}. Which number goes in the box?` : "The ticks count by the same number. Which number goes in the box?", r, shuffled(rnd, c), `${r}. ${how}`, { pic: { kind: "line", from, to, labels, box: r, by } });
}
// ---- 9-8, 9-9: comparing and ordering ----
const cmpS9 = (a: number, b: number) => (a > b ? ">" : a < b ? "<" : "=");
/** "Which comparison is true?" */
function cmpTrue9(rnd: Rnd, level: Level, same: boolean): Question {
  return re9(() => {
    const a = num9(rnd, 210, 989), b = same ? 100 * h9(a) + 10 * int(rnd, 0, 9) + o9(a) + int(rnd, -2, 2) : num9(rnd, 210, 989, (x) => h9(x) !== h9(a) && x % 100 > a % 100 === h9(x) < h9(a));
    if (a === b || b < 100 || b > 999 || (same && h9(b) !== h9(a))) return undefined;
    const s = cmpS9(a, b), all = [`${a} > ${b}`, `${a} < ${b}`, `${a} = ${b}`, `${b} ${s} ${a}`], right = `${a} ${s} ${b}`;
    const pl = [0, 1, 2].find((x) => digits9(a)[x] !== digits9(b)[x])!, why = `${pl ? `The ${PLACE9.slice(0, pl).join(" and the ")} are the same, so compare the ${PLACE9[pl]}` : "Compare the hundreds first"}: ${digits9(a)[pl]} ${PLACE9[pl]} ${s === ">" ? "is more than" : "is less than"} ${digits9(b)[pl]} ${PLACE9[pl]}, so ${a} ${s} ${b}.`;
    return textQ(level, "Which comparison is true?", right, all.filter((x) => x !== right).map((x) => [x, `This one is false. ${why}`]), `${right}. ${why}`);
  });
}
/** "Which number is greater than 463?" (the same hundreds; the ones digit can mislead). */
function greaterThan9(rnd: Rnd, level: Level): Question {
  return re9(() => {
    const a = num9(rnd, 220, 979, (x) => t9(x) >= 2 && t9(x) <= 7 && o9(x) >= 2 && o9(x) <= 7), h = h9(a), t = t9(a), o = o9(a), more = rnd() < 0.5;
    const r = more ? 100 * h + 10 * (t + 1) + int(rnd, 0, o - 1) : 100 * h + 10 * (t - 1) + int(rnd, o + 1, 9);
    const w = more ? [100 * h + 10 * (t - 1) + 9, 100 * h + 10 * t + o - 1, 100 * (h - 1) + 10 * t + 9, 100 * h + 10 * (t - 2) + o + 1] : [100 * h + 10 * (t + 1) + 0, 100 * h + 10 * t + o + 1, 100 * (h + 1) + 10 * t, 100 * h + 10 * (t + 2) + o - 1];
    if (w.some((x) => x < 100 || x > 999 || x === r || x === a)) return undefined;
    return nq9(level, `Which number is ${more ? "greater" : "less"} than ${a}?`, r, w.map((x): [number, string] => [x, `${x} is ${more ? "less" : "greater"} than ${a}. Compare the hundreds, then the tens, then the ones.`]), `${r}. ${r} ${cmpS9(r, a)} ${a}: the hundreds are the same, and ${t9(r)} tens ${more ? "is more than" : "is less than"} ${t} tens.`);
  });
}
/** "Which number is the greatest?" (four numbers of the same three digits; or `least`). */
function sameDigits9(rnd: Rnd, level: Level, least: boolean): Question {
  const ds = shuffled(rnd, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3), perms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]].map((p) => Number(p.map((i) => ds[i]).join("")));
  const four = shuffled(rnd, perms).slice(0, 4), r = least ? Math.min(...four) : Math.max(...four), why = `Compare the hundreds digits first, then the tens: ${[...four].sort((x, y) => (least ? x - y : y - x)).join(", ")}.`;
  return nq9(level, `Which number is the ${least ? "least" : "greatest"}?`, r, four.filter((x) => x !== r).map((x): [number, string] => [x, `${x} ${least ? ">" : "<"} ${r}. ${why}`]), `${r}. ${why}`);
}
/** "Which digit makes 5___3 > 578 true?" */
function missDigit9(rnd: Rnd, level: Level): Question {
  const h = int(rnd, 2, 9), t = int(rnd, 4, 8), b = 100 * h + 10 * t + int(rnd, 0, 9), o = int(rnd, 0, 9), ok = (d: number) => 100 * h + 10 * d + o > b;
  const good = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter(ok), bad = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => !ok(d)), r = pick(rnd, good.filter((d) => d > t)), wrong = shuffled(rnd, bad).slice(0, 3);
  const why = (d: number) => `With ${d}: ${100 * h + 10 * d + o} ${cmpS9(100 * h + 10 * d + o, b)} ${b}.`;
  return nq9(level, `Which digit makes ${h}___${o} > ${b} true?`, r, wrong.map((d): [number, string] => [d, `${why(d)} The hundreds are the same, so the tens decide: try each digit in the blank.`]), `${r}. ${why(r)}`, {}, 9);
}
/** "Which number is between 645 and 654?" */
function between9(rnd: Rnd, level: Level): Question {
  return re9(() => {
    const a = num9(rnd, 210, 980, (x) => o9(x) >= 3 && o9(x) <= 7 && t9(x) < 9), b = 100 * h9(a) + 10 * o9(a) + t9(a);
    if (b <= a + 3) return undefined;
    const r = int(rnd, a + 1, b - 1), w = [...new Set([a - int(rnd, 1, 5), b + int(rnd, 1, 5), Number(`${t9(a)}${h9(a)}${o9(a)}`), 100 * (h9(a) + 1) + a % 100].filter((x) => x >= 100 && x <= 999 && (x < a || x > b)))];
    if (w.length < 3) return undefined;
    return nq9(level, `Which number is between ${a} and ${b}?`, r, w.map((x): [number, string] => [x, `${x} is ${x < a ? `less than ${a}` : `greater than ${b}`}.`]), `${r}. ${a} < ${r} and ${r} < ${b}.`);
  });
}
/** "Which list is in order from least to greatest?" (or greatest to least) */
function orderList9(rnd: Rnd, level: Level, k: 3 | 4, up: boolean, hard: boolean): Question {
  return re9(() => {
    const ns = hard ? ((ds) => [[0, 1, 2], [0, 2, 1], [2, 0, 1], [2, 1, 0]].map((p) => Number(p.map((i) => ds[i]).join(""))))([int(rnd, 2, 9), 0, int(rnd, 1, 9)]) : k === 3 ? [int(rnd, 2, 4), int(rnd, 5, 7), int(rnd, 8, 9)].map((h) => 100 * h + int(rnd, 0, 99)) : ((h) => Array.from({ length: 4 }, () => 100 * h + int(rnd, 0, 99)))(int(rnd, 2, 9));
    if (new Set(ns).size !== ns.length || ns.some((x) => x < 100 || h9(x) === 0)) return undefined;
    const sorted = [...ns].sort((x, y) => (up ? x - y : y - x)), L = (l: number[]) => l.join(", "), right = L(sorted);
    const perms = new Set<string>();
    for (let g = 0; g < 40 && perms.size < 3; g++) { const p = L(shuffled(rnd, ns)); if (p !== right) perms.add(p); }
    if (perms.size < 3) return undefined;
    return textQ(level, `Which list is in order from ${up ? "least to greatest" : "greatest to least"}?`, right, [...perms].map((p) => [p, `Look again: compare the hundreds, then the tens, then the ones. In order: ${right}.`]), `${right}. Compare the hundreds first, then the tens, then the ones.`);
  });
}
/** "Put 452, 425, 524 and 542 in order from least to greatest. Which number comes second?" */
function second9(rnd: Rnd, level: Level): Question {
  const ns = re9(() => { const l = [0, 1, 2, 3].map(() => num9(rnd, 210, 989)); return new Set(l).size === 4 && l[1] !== [...l].sort((x, y) => x - y)[1] ? l : undefined; }), s = [...ns].sort((x, y) => x - y), r = s[1];
  const pos = ["first", "second", "third", "fourth"];
  return nq9(level, `Put ${ns.join(", ")} in order from least to greatest. Which number comes second?`, r, s.filter((x) => x !== r).map((x): [number, string] => [x, `${x} comes ${pos[s.indexOf(x)]}. In order: ${s.join(", ")}.`]), `${r}. In order: ${s.join(", ")}.`);
}
/** "These numbers are in order from least to greatest: 268, ___, 286, 302. Which number can go in the blank?" */
function blankOrder9(rnd: Rnd, level: Level): Question {
  return re9(() => {
    const a = num9(rnd, 210, 900, (x) => o9(x) >= 1 && t9(x) < 8), b = a + int(rnd, 8, 25), c = b + int(rnd, 10, 60), r = int(rnd, a + 1, b - 1);
    const w = [a - int(rnd, 1, 9), b + int(rnd, 1, 9), Number(`${h9(a)}${o9(a)}${t9(a)}`), c + 1].filter((x) => x >= 100 && x <= 999 && (x < a || x > b));
    if (c > 999 || new Set(w).size < 3) return undefined;
    return nq9(level, `These numbers are in order from least to greatest: ${a}, ___, ${b}, ${c}. Which number can go in the blank?`, r, w.map((x): [number, string] => [x, `${x} is ${x < a ? `less than ${a}` : `greater than ${b}`}: the blank is between ${a} and ${b}.`]), `${r}. It is between ${a} and ${b}: ${a} < ${r} < ${b}.`);
  });
}
// ---- 9-10: skip-counting stories ----
/** Grade 2's own skip-counting stories: forward or back by 5, 10 or 100, or how many steps. */
function story9(rnd: Rnd, level: Level, kind: "tens" | "hundreds" | "fives" | "sell" | "rounds" | "both"): Question {
  return re9(() => {
    const N = pick(rnd, NAMES);
    switch (kind) {
      case "tens": { const a = num9(rnd, 210, 949, (x) => o9(x) > 0 && t9(x) <= 5), k = int(rnd, 3, 4), r = a + 10 * k, why = `Count on by tens from ${a}: ${seq9(a + 10, 10, k).join(", ")}.`;
        return nq9(level, `${N} has ${a} beads. ${N} adds 10 beads each day for ${k} days. How many beads does ${N} have then?`, r, [[a + k, `Each day adds 10 beads, not 1. ${why}`], [a + 10, `That is after one day only. ${why}`], [a + 100 * k, `Each day adds 10, not 100. ${why}`], [r + 10, `Count ${k} days. ${why}`]], `${r}. ${why}`); }
      case "hundreds": { const k = int(rnd, 2, 4), a = num9(rnd, 210, 999 - 100 * k, (x) => x % 10 !== 0), r = a + 100 * k, why = `Count on by hundreds from ${a}: ${seq9(a + 100, 100, k).join(", ")}.`;
        return nq9(level, `A library has ${a} books. It gets a box of 100 books each week for ${k} weeks. How many books does it have then?`, r, [[a + k, `Each box holds 100 books, not 1. ${why}`], [a + 10 * k, `Each box holds 100 books, not 10. ${why}`], [a + 100, `That is after one week only. ${why}`], [r + 100, `Count ${k} weeks. ${why}`]], `${r}. ${why}`); }
      case "fives": { const a = 5 * int(rnd, 42, 190), k = int(rnd, 3, 6), r = a + 5 * k, why = `Count on by fives from ${a}: ${seq9(a + 5, 5, k).join(", ")}.`;
        if (r > 999 || t9(r) === t9(a)) return undefined;
        return nq9(level, `${N} saves 5 stamps each week. ${N} has ${a} stamps now. How many stamps will ${N} have in ${k} weeks?`, r, [[a + k, `Each week adds 5 stamps, not 1. ${why}`], [a + 10 * k, `Count by fives, not tens. ${why}`], [r - 5, `Count ${k} weeks. ${why}`], [r + 5, `Count ${k} weeks. ${why}`]], `${r}. ${why}`); }
      case "sell": { const k = int(rnd, 3, 6), a = num9(rnd, 210, 990, (x) => x % 10 !== 0 && t9(x) < k && h9(x) >= 2), r = a - 10 * k, why = `Count back by tens from ${a}: ${seq9(a - 10, -10, k).join(", ")}.`;
        return nq9(level, `A farm has ${a} apples. It sells 10 apples each hour for ${k} hours. How many apples are left?`, r, [[a - k, `Each hour takes 10 apples, not 1. ${why}`], [r + 100, `When you count back past a hundred, the hundreds digit goes down. ${why}`], [a + 10 * k, `The farm sells apples: count back. ${why}`], [r + 10, `Count ${k} hours. ${why}`]], `${r}. ${why}`); }
      case "rounds": { const k = int(rnd, 4, 9), a = num9(rnd, 210, 949, (x) => x % 10 !== 0), b = a + 10 * k;
        if (h9(b) === h9(a) || b > 999) return undefined;
        const why = `Count on by tens from ${a} to ${b}: ${seq9(a + 10, 10, k).join(", ")}. That is ${k} rounds.`;
        return nq9(level, `${N} has ${a} points in a game. Each round gives 10 more points. After how many rounds does ${N} have ${b} points?`, k, [[10 * k, `${10 * k} is how many points ${N} gets. Each round is 10 points. ${why}`], [k + 1, `Do not count the start. ${why}`], [k - 1, `Count every round. ${why}`], [k + 10, `Count the jumps of 10 again. ${why}`]], `${k}. ${why}`); }
      default: { const j = int(rnd, 1, 3), k = int(rnd, 2, 5), a = num9(rnd, 210, 690, (x) => x % 10 !== 0 && t9(x) + k > 9), r = a + 100 * j + 10 * k;
        if (r > 999) return undefined;
        const why = `${H9(j)} more: ${a + 100 * j}. Then count on by tens: ${seq9(a + 100 * j + 10, 10, k).join(", ")}.`;
        return nq9(level, `${N} has ${a} beads. ${N} gets ${pl9(j, "box", "boxes")} of 100 beads and ${pl9(k, "bag", "bags")} of 10 beads. How many beads does ${N} have now?`, r, [[a + 100 * j + k, `Each bag holds 10 beads, not 1. ${why}`], [r - 100, `When the tens pass 9, the hundreds digit goes up. ${why}`], [a + 10 * j + 100 * k, `The boxes hold 100 and the bags hold 10. ${why}`], [a + 100 * j, `Add the bags too. ${why}`]], `${r}. ${why}`); }
    }
  });
}

/** "Start at 734. Count back 2 hundreds, then forward 3 fives. Where do you stop?" */
function backForth9(rnd: Rnd, level: Level): Question {
  return re9(() => {
    const j = int(rnd, 1, 3), k = int(rnd, 2, 5), a = num9(rnd, 100 * j + 210, 989, (x) => x % 5 !== 0), m = a - 100 * j, r = m + 5 * k;
    if (r > 999 || t9(r) === t9(m)) return undefined;
    const why = `Back by hundreds: ${seq9(a - 100, -100, j).join(", ")}. Then on by fives: ${seq9(m + 5, 5, k).join(", ")}.`;
    return nq9(level, `Start at ${a}. Count back ${H9(j)}, then forward ${k} fives. Where do you stop?`, r, [[m - 5 * k, `After the hundreds, count forward, not back. ${why}`], [m + k, `Each five is 5, not 1. ${why}`], [a + 100 * j + 5 * k, `Count back the hundreds first. ${why}`], [a - 10 * j + 5 * k, `Each hundred is 100, not 10. ${why}`]], `${r}. ${why}`);
  });
}
const RULE9: Record<string, string> = { "5": "Count by fives", "10": "Count by tens", "100": "Count by hundreds", "-5": "Count back by fives", "-10": "Count back by tens", "-100": "Count back by hundreds" };
/** "What is the rule? 345, 355, 365, 375" */
function rule9(rnd: Rnd, level: Level, by: number, back: boolean): Question {
  const s = back ? -by : by, a = re9(() => { const x = by === 5 ? 5 * int(rnd, 42, 199) : int(rnd, 210, 989); const l = seq9(x, s, 4); return l.every((y) => y >= 100 && y <= 999) ? x : undefined; }), l = seq9(a, s, 4);
  const right = RULE9[String(s)], why = `Each number is ${by} ${back ? "less" : "more"}: ${l[0]} ${back ? M : "+"} ${by} = ${l[1]}.`;
  const others = [RULE9[String(-s)], ...shuffled(rnd, Object.values(RULE9).filter((x) => x !== right && x !== RULE9[String(-s)]))];
  return textQ(level, `What is the rule? ${l.join(", ")}`, right, others.map((x) => [x, `${x} does not fit. ${why}`]), `${right}. ${why}`);
}
/** "Start at 0 and count by fives. Which number do you say?" (or start at 3 and count by tens). */
function say9(rnd: Rnd, level: Level, s: number): Question {
  const by = s === 0 ? 5 : 10, ok = (x: number) => (x - s) % by === 0, r = num9(rnd, 210, 989, ok);
  const w = new Set<number>(); for (let g = 0; w.size < 3; g++) { const x = num9(rnd, Math.max(210, r - 40), Math.min(989, r + 40), (y) => !ok(y)); w.add(x); }
  const why = s === 0 ? "Counting by fives from 0, every number ends in 0 or 5." : `Counting by tens from ${s}, every number ends in ${s}.`;
  return textQ(level, `Start at ${s} and count by ${by === 5 ? "fives" : "tens"}. Which number do you say?`, String(r), [...w].map((x) => [String(x), `${x} ends in ${o9(x)}: you do not say it. ${why}`]), `${r}. ${why}`, { shuffle: true });
}

const T9 = {
  // 9-1
  units: (rnd: Rnd): Question[] => six((i, level) => [hToT9, tToH9, htToT9, oToT9, sameTens9, (r: Rnd, l: Level) => mixToT9(r, l, true)][i](rnd, level)),
  countTH: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return count9(rnd, level, 10, false, num9(rnd, 210, 959, (x) => o9(x) > 0 && t9(x) <= 5));
      case 1: return count9(rnd, level, 100, false, num9(rnd, 210, 699, (x) => x % 10 !== 0), 4, 1);
      case 2: return count9(rnd, level, 10, false, 100 * int(rnd, 3, 9) - 30 + int(rnd, 1, 9));
      case 3: return countOnTH9(rnd, level, false);
      case 4: return howManyT9(rnd, level);
      default: return countOnTH9(rnd, level, true);
    }
  }),
  // 9-2
  models: (rnd: Rnd): Question[] => six((i, level) => [blocksZero9, blocksPick9, blocksAdd9, rodsToNext9, fewerFlats9, blocksMany9][i](rnd, level)),
  digits: (rnd: Rnd): Question[] => six((i, level) => [digitIn9, digitsSaid9, twoClues9, changeDigit9, riddle9, cards9][i](rnd, level)),
  // 9-3
  values: (rnd: Rnd): Question[] => six((i, level) => [greatestDigit9, valueToDigit9, twoSame9, (r: Rnd, l: Level) => moreWorth9(r, l, false), twoValues9, firstLast9][i](rnd, level)),
  convert: (rnd: Rnd): Question[] => six((i, level) => [twoParts9, (r: Rnd, l: Level) => blankParts9(r, l, false), tensOnes9, (r: Rnd, l: Level) => blankParts9(r, l, true), (r: Rnd, l: Level) => overParts9(r, l, false), (r: Rnd, l: Level) => overParts9(r, l, true)][i](rnd, level)),
  // 9-4
  expanded: (rnd: Rnd): Question[] => six((i, level) => [missHund9, scrambled9, notEqual9, nonStd9, missNonStd9, sameNonStd9][i](rnd, level)),
  wordsToDig: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => wordsTo9(r, l, false), (r: Rnd, l: Level) => wordsTo9(r, l, true), fixWords9, zerosQ9, moreWords9, wordDigit9][i](rnd, level)),
  digToWords: (rnd: Rnd): Question[] => six((i, level) => [missHWord9, digitsToWords9, missEnd9, expToWords9, nameMistake9, nextName9][i](rnd, level)),
  // 9-5
  regroup: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => regroup9(r, l, true), (r: Rnd, l: Level) => regroup9(r, l, false), anotherWay9, tradeRods9, regroupTwo9, notWay9][i](rnd, level)),
  // 9-6
  countOn: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return count9(rnd, level, 1, false, num9(rnd, 210, 989, (x) => o9(x) <= 6));
      case 1: return after9(rnd, level);
      case 2: return count9(rnd, level, 1, false, 100 * int(rnd, 2, 8) + 97);
      case 3: return countMore9(rnd, level, false);
      case 4: return twoMissing9(rnd, level);
      default: return countMore9(rnd, level, true);
    }
  }),
  countTens: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return count9(rnd, level, 10, false, num9(rnd, 210, 959, (x) => o9(x) > 0 && t9(x) <= 6), 4, 2);
      case 1: return whichChanges9(rnd, level);
      case 2: return tensMore9(rnd, level);
      case 3: return count9(rnd, level, 10, false, 100 * int(rnd, 2, 8) + 80 + int(rnd, 1, 9));
      case 4: return listTens9(rnd, level);
      default: return notSaid9(rnd, level);
    }
  }),
  // 9-7
  lines: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return lineQ9(rnd, level, 10, 100 * int(rnd, 2, 8) + 10 * int(rnd, 0, 3), 7, [0, 6], int(rnd, 2, 4), true);
      case 1: return lineQ9(rnd, level, 5, 5 * int(rnd, 41, 185), 7, [0, 6], int(rnd, 2, 4), true);
      case 2: return lineQ9(rnd, level, 10, 100 * int(rnd, 2, 8), 11, [0, 10], int(rnd, 3, 7), true);
      case 3: return lineQ9(rnd, level, 5, 100 * int(rnd, 3, 9) - 20, 9, [0, 8], pick(rnd, [5, 6, 7]), true);
      case 4: { const by = pick(rnd, [5, 10] as const); return lineQ9(rnd, level, by, by * int(rnd, Math.ceil(210 / by), Math.floor(900 / by)), 8, [1, 3], int(rnd, 5, 7), false); }
      default: { const by = pick(rnd, [5, 10] as const); return lineQ9(rnd, level, by, by * int(rnd, Math.ceil(210 / by), Math.floor(900 / by)), 8, [4, 7], int(rnd, 0, 2), false); }
    }
  }),
  countFB: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return count9(rnd, level, 5, false, 5 * re9(() => { const x = int(rnd, 42, 190); return h9(5 * x + 15) === h9(5 * x) ? x : undefined; }));
      case 1: return count9(rnd, level, 10, true, num9(rnd, 240, 999, (x) => o9(x) > 0 && t9(x) >= 3));
      case 2: return count9(rnd, level, 100, true, num9(rnd, 410, 999, (x) => x % 10 !== 0));
      case 3: return count9(rnd, level, 5, true, 100 * int(rnd, 3, 9) + 10);
      case 4: return count9(rnd, level, 10, true, 100 * int(rnd, 3, 9) + 20 + int(rnd, 1, 9));
      default: return backForth9(rnd, level);
    }
  }),
  skip: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return count9(rnd, level, 5, false, 5 * re9(() => { const x = int(rnd, 42, 190); return h9(5 * x + 15) === h9(5 * x) ? x : undefined; }), 4, 2);
      case 1: return rule9(rnd, level, pick(rnd, [10, 100, 5]), false);
      case 2: return count9(rnd, level, 5, false, 100 * int(rnd, 2, 8) + 80, 5, 4);
      case 3: return rule9(rnd, level, pick(rnd, [5, 10]), true);
      case 4: return say9(rnd, level, 0);
      default: return say9(rnd, level, int(rnd, 1, 9));
    }
  }),
  // 9-8, 9-9
  compare: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => cmpTrue9(r, l, false), greaterThan9, (r: Rnd, l: Level) => cmpTrue9(r, l, true), (r: Rnd, l: Level) => sameDigits9(r, l, false), missDigit9, between9][i](rnd, level)),
  order: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => orderList9(r, l, 3, true, false), (r: Rnd, l: Level) => sameDigits9(r, l, true), (r: Rnd, l: Level) => orderList9(r, l, 4, false, false), second9, (r: Rnd, l: Level) => orderList9(r, l, 4, true, true), blankOrder9][i](rnd, level)),
  // 9-10
  stories: (rnd: Rnd): Question[] => six((i, level) => story9(rnd, level, (["tens", "hundreds", "fives", "sell", "rounds", "both"] as const)[i])),
};

const PV9I: IntroPart = { heading: "Hundreds, tens and ones", text: "10 ones make 1 ten and 10 tens make 1 hundred, so 1 hundred is 10 tens or 100 ones. In a three-digit number the first digit tells the hundreds, the next the tens and the last the ones. A 0 holds an empty place." };
const TRADE9I: IntroPart = { heading: "Trading", text: "Hundreds into tens: each hundred gives 10 tens. Tens into hundreds: every 10 tens make 1 hundred. Ones into tens: every 10 ones make 1 ten. Then add what you traded to what is already there." };
const COUNT9I: IntroPart = { heading: "Counting on by tens and hundreds", text: "By tens, add 10 each time: only the tens digit goes up, until 9 tens and 1 more ten make a new hundred. By hundreds, add 100: only the hundreds digit goes up. To count on tens and then hundreds, do one part at a time. How many tens? Count the jumps, not the start." };
const MODEL9I: IntroPart = { heading: "Blocks", text: "A flat is 100, a rod is 10 and a cube is 1. Count the flats by hundreds, the rods by tens and the cubes by ones. 10 rods make a flat, so 12 rods are 1 hundred and 2 tens. With 1 flat fewer, 10 more rods show the same number. An empty place is written 0." };
const DIGIT9I: IntroPart = { heading: "Digits and places", text: "Read a three-digit number from the left: hundreds digit, tens digit, ones digit. To write a number from clues, put each digit in its place, whatever order the clues come in. Changing one digit changes only that place. For the greatest number from cards, put the biggest cards first; for the least, the smallest first." };
const VALUE9I: IntroPart = { heading: "The value of a digit", text: "A digit is worth its place: in 172 the 1 is worth 100, the 7 is worth 70 and the 2 is worth 2. The digit with the greatest value is the one furthest left, not the biggest digit. The same digit in two places has two values: add them for their total, subtract to find how much more one is worth." };
const CONV9I: IntroPart = { heading: "To and from a number", text: "Put the parts together: hundreds, then tens, then ones, whatever order they are said in; a part that is not there is a 0. More than 9 tens or 9 ones? Trade 10 of them for one of the next place first. To find a missing part, look at what is left when the other parts are taken away." };
const EXP9I: IntroPart = { heading: "Expanded form", text: "Expanded form adds the value of each digit: 174 is 100 + 70 + 4. In any order the parts make the same number. A part can hold more than one place: 160 is 1 hundred and 6 tens. So with 1 hundred less in the first part, the next part needs that hundred." };
const WORDS9I: IntroPart = { heading: "Number words", text: "Say the hundreds, then the rest: one hundred twelve. A 0 is never said: one hundred five is 105 and one hundred fifty is 150. Teens end in -teen, tens end in -ty. Count the empty places to know the zeros. Ten hundreds make one thousand, 1000." };
const REG9I: IntroPart = { heading: "Ways to make a number", text: "Take 1 hundred apart into 10 tens, or 1 ten apart into 10 ones: the number stays the same. 2 hundreds taken apart are 20 tens. A way is wrong if a hundred becomes only 1 ten, or a ten only 1 one. 10 rods traded for a flat: 1 flat more and 10 rods fewer." };
const COUNTON9I: IntroPart = { heading: "Counting on", text: "Count on one at a time and never count the start number. After 9 ones comes a new ten: 129, 130. After 99 comes a new hundred: 199, 200. After 999 comes one thousand, 1000." };
const TENS9I: IntroPart = { heading: "Counting by tens", text: "Counting by tens adds 10 each time: the tens digit goes up by 1 and the ones digit stays the same. After 9 tens the hundreds digit goes up and the tens digit starts again at 0. 4 tens more is 4 jumps of 10." };
const LINE9I: IntroPart = { heading: "Number lines", text: "A number line can count by fives, tens or hundreds. The ticks are equally far apart and each tick is the same amount more. When the step is not said, find it from two labels and the ticks between them. Then count on or back from the nearest label, one tick at a time." };
const BACK9I: IntroPart = { heading: "Counting back", text: "Counting back takes away the same amount each time: 5, 10 or 100. Back by tens, only the tens digit goes down, until 0 tens: then the hundreds digit goes down and the tens become 9. Back by fives from a hundred: 200, 195. Back, then on: do one part at a time." };
const SKIP9I: IntroPart = { heading: "Skip-counting", text: "Counting by fives from 0, every number ends in 5 or 0. Counting by tens, the ones digit never changes: from 0 every number ends in 0, from 3 every number ends in 3. To find the rule, see how much each number goes up or down." };
const CMP9I: IntroPart = { heading: "Comparing", text: "Compare the hundreds first. If they are the same, compare the tens; if those are the same too, compare the ones. A bigger ones digit does not help when the tens or hundreds are less. > means greater than, < means less than, = means the same. A missing digit: try digits in its place." };
const ORDER9I: IntroPart = { heading: "Putting numbers in order", text: "Compare the numbers two at a time, hundreds first, then tens, then ones. From least to greatest the smallest comes first; from greatest to least the biggest comes first. A number between two others is greater than one and less than the other." };
const STORY9I: IntroPart = { heading: "Skip-counting stories", text: "When the same amount comes again and again, skip-count: 10 each day means count on by tens, 100 each week by hundreds, 5 each week by fives. Taking away the same amount: count back. To find how many times, count the jumps. Hundreds and tens: do the hundreds, then the tens." };

const T9I = {
  units: [PV9I, TRADE9I, ex("1 hundred and 8 tens: 1 hundred is 10 tens, and 8 more make **18 tens**. So 18 tens is 1 hundred and 8 tens, 180, and 30 ones are 3 tens.")],
  countTH: [COUNT9I, ex("Start at 168. Count forward 4 tens: 178, 188, 198, **208**. That is 4 jumps of 10; 1 hundred more would be the next jump of 100.")],
  models: [MODEL9I, ex("1 flat, 14 rods and 3 cubes: 14 rods are 1 hundred and 4 tens, so the blocks show **2 hundreds, 4 tens and 3 ones**.")],
  digits: [DIGIT9I, ex("Cards 0, 5, 8 and 3: the greatest number takes the biggest cards first, **8, then 5, then 3**: 853. Its tens digit is 5, and a digit 3 more than 2 is 5.")],
  values: [VALUE9I, ex("In 121 the first 1 is worth 100 and the last 1 is worth 1: the first one is worth **99** more.")],
  convert: [PV9I, CONV9I, ex("1 hundred, 3 tens and 15 ones: 15 ones are 1 ten and 5 ones, so it is **145**.")],
  expanded: [EXP9I, ex("100 plus 150 plus 3: 150 is 1 hundred and 5 tens, so it makes **2 hundreds, 5 tens and 3 ones**.")],
  wordsToDig: [WORDS9I, ex("One hundred seventeen: 1 hundred, 1 ten and 7 ones, so **117**. Ten more than one hundred ninety-four is two hundred four.")],
  digToWords: [WORDS9I, ex("143 is 1 hundred and 43 more: **one hundred forty-three**. One more than 149 is one hundred fifty.")],
  regroup: [REG9I, ex("175 is 1 hundred, 7 tens and 5 ones. Take the hundred apart: it is also **17 tens and 5 ones**. Take a ten apart: 1 hundred, 6 tens and 15 ones.")],
  countOn: [COUNTON9I, ex("Start at 186. Count forward 6 more: 187, 188, 189, 190, 191, **192**.")],
  countTens: [TENS9I, ex("4 tens more than 167: 177, 187, 197, **207**. The ones digit stays 7.")],
  lines: [LINE9I, ex("Labels 150 and 170 are two ticks apart, so each tick is **10**. One tick after 170 is 180.")],
  countFB: [BACK9I, ex("Start at 185. Count back 4 tens: 175, 165, 155, 145. **Each jump back takes 10 away.** By fives from 120: 125, 130.")],
  skip: [SKIP9I, ex("190, 185, 180, 175: each number is 5 less, so the rule is **count back by fives**.")],
  compare: [CMP9I, ex("164 and 146: the hundreds are the same, and 6 tens is more than 4 tens, so **164 > 146**.")],
  order: [ORDER9I, ex("From least to greatest: **128, 182, 812**. The middle number is 182.")],
  stories: [STORY9I, ex("A jar has 135 shells. Kai adds 10 shells each day for 3 days: 145, 155, 165: **165 shells**.")],
};

/** The chapters of Topic 9, in course order. */
export const CHAPTERS: GkChapter[] = [
  C("9.1.1", T9I.units, T9.units),
  C("9.1.2", T9I.countTH, T9.countTH),
  C("9.2.1", T9I.models, T9.models),
  C("9.2.2", T9I.digits, T9.digits),
  C("9.3.1", T9I.values, T9.values),
  C("9.3.2", T9I.convert, T9.convert),
  C("9.4.1", T9I.expanded, T9.expanded),
  C("9.4.2", T9I.wordsToDig, T9.wordsToDig),
  C("9.4.3", T9I.digToWords, T9.digToWords),
  C("9.5.1", T9I.regroup, T9.regroup),
  C("9.6.1", T9I.countOn, T9.countOn),
  C("9.6.2", T9I.countTens, T9.countTens),
  C("9.7.1", T9I.lines, T9.lines),
  C("9.7.2", T9I.countFB, T9.countFB),
  C("9.7.3", T9I.skip, T9.skip),
  C("9.8.1", T9I.compare, T9.compare),
  C("9.9.1", T9I.order, T9.order),
  C("9.10.1", T9I.stories, T9.stories),
];
