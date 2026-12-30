// Math mode M9, Grade 1 Topic 16 (split from src/math/g1.ts, audit T2: one file per Topic).
// ==== Topic 16: Step Up to Grade 2 (owner, 3 Dec 2026; generators, as for Topics 12 to 15). Kindergarten has none of it,
// and each lesson goes past the Grade 1 Topic it continues: even and odd numbers (pairs, doubles, the ones digit, number
// lines, the next even or odd number); arrays added by rows and by columns; adding with a new ten on the hundred chart
// (Topic 10 never crosses a row there) and breaking apart a two-digit number to add; subtracting two-digit numbers, with
// and without a ten broken apart (Topic 11 takes away tens only), and breaking apart to subtract; all six coins, counting
// with quarters (Topic 13 counts dimes, nickels and pennies), equal groups, stories and buying; hundreds, three-digit
// numbers with blocks, digits, expanded form and words to 1,000 ====
import { cap, card, ex, type GkChapter, int, make, many, NAMES, NOUN, type Opt, pick, pickOne, type Rnd, seedOf, shuffled, W, WORD } from "../gk";
import type { CountPic, Thing } from "../../render/art-count";
import type { IntroPart, Level, Question } from "../course";
import type { Coin } from "../../render/art-time";
import { C, centsQ, CN, countOn13, ct, CV, enough13, groups13, how10, hund9, listOf13, nC, near10, notTen, numQ, od, ones7, said13, seqOf, sumQ10, sumWrongs, td, tens7, textQ, TOYS13, twoDigit10, worth13 } from "./shared";

/** One of the given words, typed. */
const pk16 = <T extends string>(rnd: Rnd, ...l: T[]): T => pick(rnd, l);
const par16 = (n: number) => (n % 2 ? "odd" : "even");
const pr16 = (k: number) => `${k} ${k === 1 ? "pair" : "pairs"}`;
/** "Even: 7 pairs, none left over" / "Odd: 7 pairs and 1 left over". */
const pairsLab16 = (n: number) => `${cap(par16(n))}: ${pr16(Math.floor(n / 2))}${n % 2 ? " and 1 left over" : ", none left over"}`;
const pairsWhy16 = (n: number) => `${n} makes ${pr16(Math.floor(n / 2))}${n % 2 ? " and 1 left over, so it is odd" : " with none left over, so it is even"}`;
/** Why a number is even or odd: as a double (to 20), or from its ones digit. */
const parWhy16 = (n: number) => (n <= 20 ? `${n} = ${Math.floor(n / 2)} + ${Math.floor(n / 2)}${n % 2 ? " + 1, so it is odd" : ", so it is even"}` : `${n} ends in ${od(n)}, so it is ${par16(n)}`);
const SHAPES16: Thing[] = ["circle", "square", "triangle", "star", "heart"];
const shapesPic16 = (rnd: Rnd, t: Thing, n: number, scatter: boolean): CountPic => (scatter ? card([many(n, t)], seedOf(rnd)) : { kind: "pair", top: many(Math.ceil(n / 2), t), bottom: many(Math.floor(n / 2), t), match: true });

// ---- 16-1: even and odd ----
/** "Pair up the triangles. Is the number of triangles even or odd?" (`scatter`: spread out, else already in pairs). */
function pairsQ16(rnd: Rnd, level: Level, n: number, scatter: boolean): Question {
  const t = pick(rnd, SHAPES16), x = NOUN[t];
  return textQ(level, `Pair up the ${x[1]}. Is the number of ${x[1]} even or odd?`, pairsLab16(n), shuffled(rnd, [n + 1, n - 1, n - 2, n + 2]).filter((k) => k >= 2)
    .map((k) => [pairsLab16(k), `That would be ${k} ${x[1]}, but there are ${n}: ${pairsWhy16(n)}.`]), `${pairsLab16(n)}. ${cap(pairsWhy16(n))}.`, { pic: shapesPic16(rnd, t, n, scatter) });
}
/** "How many pairs can you make with these stars?" */
function pairsCount16(rnd: Rnd, level: Level, n: number, scatter: boolean): Question {
  const t = pick(rnd, SHAPES16), x = NOUN[t], k = Math.floor(n / 2), why = cap(pairsWhy16(n));
  return numQ(level, `How many pairs can you make with these ${x[1]}?`, k, [[n, `${n} is how many ${x[1]} there are. A pair is 2. ${why}.`], ...shuffled(rnd, [[k + 1, `${k + 1} pairs need ${2 * k + 2} ${x[1]}. ${why}.`], [k - 1, `There are more ${x[1]}. ${why}.`],
    [2, `2 ${x[1]} make one pair. ${why}.`], [k + 2, `${k + 2} pairs need ${2 * k + 4} ${x[1]}. ${why}.`]] as [number, string][])], `${k}. ${why}.`, { pic: shapesPic16(rnd, t, n, scatter) });
}
/** "Ana has these hearts. Ana gets 1 more. Is the number of hearts even or odd now?" */
function oneMore16(rnd: Rnd, level: Level, n: number): Question {
  const t = pick(rnd, SHAPES16), x = NOUN[t], N = pick(rnd, NAMES), m = n + 1;
  return textQ(level, `${N} has these ${x[1]}. ${N} gets 1 more. Is the number of ${x[1]} even or odd now?`, pairsLab16(m), [[pairsLab16(n), `That is before ${N} gets 1 more: now there are ${m}.`],
    ...shuffled(rnd, [m + 1, m - 2, m + 2].map((k) => [pairsLab16(k), `That would be ${k} ${x[1]}. ${N} has ${n} and 1 more: ${pairsWhy16(m)}.`]))], `${pairsLab16(m)}. ${n} and 1 more is ${m}: ${pairsWhy16(m)}.`, { pic: card([many(n, t)], seedOf(rnd)) });
}
/** "Even: 7 + 7" (a double) or "Odd: 7 + 7 + 1" (a double and 1 more). */
const dblLab16 = (n: number) => `${cap(par16(n))}: ${Math.floor(n / 2)} + ${Math.floor(n / 2)}${n % 2 ? " + 1" : ""}`;
/** "Is 13 even or odd?" (answers as doubles). */
function dblQ16(rnd: Rnd, level: Level, n: number): Question {
  return textQ(level, `Is ${n} even or odd?`, dblLab16(n), shuffled(rnd, [n + 1, n - 1, n + 2, n - 2]).filter((k) => k >= 2).map((k) => [dblLab16(k), `${dblLab16(k).slice(dblLab16(k).indexOf(" ") + 1)} is ${k}, not ${n}. ${cap(parWhy16(n))}.`]),
    `${dblLab16(n)}. ${cap(parWhy16(n))}.`);
}
/** "Which number is even?" (one of four). */
function whichNum16(rnd: Rnd, level: Level, lo: number, hi: number, want: "even" | "odd"): Question {
  const all = shuffled(rnd, Array.from({ length: hi - lo + 1 }, (_, i) => lo + i)), r = all.find((k) => par16(k) === want)!, ws = all.filter((k) => par16(k) !== want).slice(0, 3);
  return make(level, `Which number is ${want}?`, String(r), ws.map((k) => [String(k), `${cap(parWhy16(k))}.`]), `${r}. ${cap(parWhy16(r))}.`, { shuffle: true });
}
/** "Which list has only odd numbers?" (three numbers in each list). */
function onlyList16(rnd: Rnd, level: Level, want: "even" | "odd", lo: number, hi: number): Question {
  const nums = (p: string) => shuffled(rnd, Array.from({ length: hi - lo + 1 }, (_, i) => lo + i).filter((k) => par16(k) === p)), lab = (l: number[]) => [...l].sort((a, b) => a - b).join(", ");
  const good = nums(want).slice(0, 3), bad = nums(want === "even" ? "odd" : "even"), ws: string[][] = [];
  for (let i = 0; ws.length < 3; i++) { const l = [...good]; l[i % 3] = bad[i]; ws.push([lab(l), `${cap(parWhy16(bad[i]))}: this list has an ${par16(bad[i])} number.`]); }
  return textQ(level, `Which list has only ${want} numbers?`, lab(good), ws, `${lab(good)}. ${good.map((k) => cap(parWhy16(k))).join(". ")}.`);
}
/** "How many even numbers are there from 11 to 19?" */
function countPar16(rnd: Rnd, level: Level, want: "even" | "odd", a: number, b: number): Question {
  const l = Array.from({ length: b - a + 1 }, (_, i) => a + i), k = l.filter((x) => par16(x) === want).length, them = l.filter((x) => par16(x) === want).join(", ");
  return numQ(level, `How many ${want} numbers are there from ${a} to ${b}?`, k, [[l.length - k, `That is how many ${want === "even" ? "odd" : "even"} numbers there are. The ${want} ones: ${them}.`],
    [l.length, `${l.length} is all the numbers from ${a} to ${b}. Only the ${want} ones: ${them}.`], ...shuffled(rnd, [[k + 1, `Count again: ${them}.`], [k - 1, `Count again: ${them}.`]] as [number, string][]), [k + 2, `Count again: ${them}.`]],
  `${k}. The ${want} numbers are ${them}.`);
}
/** "Look at the ones digit. Is 46 even or odd?" (answers like "Even: it ends in 6"). */
function ends16(rnd: Rnd, level: Level, n: number): Question {
  const lab = (p: string, d: number) => `${cap(p)}: it ends in ${d}`, o = od(n), t = td(n), why = `${n} ends in ${o}, so it is ${par16(n)}`, other = par16(n + 1);
  const cands: string[][] = [[lab(other, o), `${o} is ${par16(o)}: numbers that end in ${o} are ${par16(o)}.`], ...(t !== o ? [[lab(par16(t), t), `${t} is the tens digit: ${why}.`]] : []),
    ...shuffled(rnd, [[lab(other, od(n + 1)), `${n} ends in ${o}, not ${od(n + 1)}: it is ${par16(n)}.`], [lab(other, od(n + 3)), `${n} ends in ${o}, not ${od(n + 3)}: it is ${par16(n)}.`]])];
  return textQ(level, `Look at the ones digit. Is ${n} even or odd?`, lab(par16(n), o), cands, `${lab(par16(n), o)}. ${cap(why)}: only the ones digit tells.`);
}
/** "What is the greatest even number less than 70?" */
function greatest16(_rnd: Rnd, level: Level, t: number, want: "even" | "odd"): Question {
  const r = par16(t - 1) === want ? t - 1 : t - 2;
  return numQ(level, `What is the greatest ${want} number less than ${t}?`, r, [[t, `${t} is not less than ${t}.`], ...(r === t - 2 ? [[t - 1, `${t - 1} is less than ${t}, but it is ${par16(t - 1)}.`]] as [number, string][] : []),
    [r - 2, `${r - 2} is ${want}, but ${r} is ${want} too and greater.`], [t + 1, `${t + 1} is greater than ${t}.`], [r + 2, `${r + 2} is greater than ${t}.`]], `${r}. ${cap(parWhy16(r))}, and it is the last ${want} number before ${t}.`);
}
/** "Which sum is even?" (two two-digit numbers in each sum). */
function sumPar16(rnd: Rnd, level: Level, want: "even" | "odd"): Question {
  for (;;) {
    const l = Array.from({ length: 4 }, () => [int(rnd, 11, 59), int(rnd, 11, 39)]), ok = l.filter(([a, b]) => par16(a + b) === want);
    if (ok.length !== 1 || new Set(l.map(([a, b]) => a + b)).size !== 4) continue;
    const [a, b] = ok[0], lab = ([x, y]: number[]) => `${x} + ${y}`;
    return make(level, `Which sum is ${want}?`, lab(ok[0]), l.filter((p) => p !== ok[0]).map((p) => [lab(p), `${lab(p)} = ${p[0] + p[1]}, which is ${par16(p[0] + p[1])}.`]),
      `${lab(ok[0])}. ${a} + ${b} = ${a + b}, which ends in ${od(a + b)}: it is ${want}.`, { shuffle: true });
  }
}
/** "Which number goes in the box, and is it even or odd?" (`labels`: "all" but the box, "some" every other, or the "ends"). */
function lineBox16(rnd: Rnd, level: Level, from: number, labels: "all" | "some" | "ends"): Question {
  const to = from + 10, x = int(rnd, from + 1, to - 1), lab = (k: number) => `${k}, ${par16(k)}`;
  const ls = Array.from({ length: 11 }, (_, i) => from + i).filter((k) => k !== x && (labels === "all" || (labels === "some" ? (k - from) % 2 === 0 : k === from || k === to)));
  const how = labels === "all" ? `the box is between ${x - 1} and ${x + 1}` : `count the ticks from ${from}: the box is ${x - from} more`;
  return textQ(level, "Which number goes in the box, and is it even or odd?", lab(x), [[`${x}, ${par16(x + 1)}`, `${cap(parWhy16(x))}.`], ...shuffled(rnd, [[lab(x + 1), `That is the tick after the box: ${how}.`], [lab(x - 1), `That is the tick before the box: ${how}.`], [lab(x + 2), `Count the ticks again: ${how}.`]])],
    `${lab(x)}. ${cap(how)}: ${x}. ${cap(parWhy16(x))}.`, { pic: { kind: "line", from, to, labels: ls, box: x } });
}
/** "How many odd numbers are on this number line?" (every number written). */
function lineCount16(rnd: Rnd, level: Level, from: number, want: "even" | "odd"): Question {
  const to = from + int(rnd, 7, 11), l = Array.from({ length: to - from + 1 }, (_, i) => from + i), them = l.filter((k) => par16(k) === want), k = them.length;
  return numQ(level, `How many ${want} numbers are on this number line?`, k, [[l.length - k, `That is how many ${want === "even" ? "odd" : "even"} numbers there are. The ${want} ones: ${them.join(", ")}.`],
    [l.length, `${l.length} is every number on the line. Only the ${want} ones: ${them.join(", ")}.`], ...shuffled(rnd, [[k + 1, `Count again: ${them.join(", ")}.`], [k - 1, `Count again: ${them.join(", ")}.`]] as [number, string][]), [k + 2, `Count again: ${them.join(", ")}.`]],
  `${k}. The ${want} numbers are ${them.join(", ")}.`, { pic: { kind: "line", from, to, labels: l, box: from - 1 } });
}
/** "Start at the dot. Jump on by 2 three times. Where do you land, and is it even or odd?" */
function lineJump16(rnd: Rnd, level: Level, from: number): Question {
  const s = int(rnd, from, from + 3), k = 3, e = s + 2 * k, to = from + 10, lab = (n: number) => `${n}, ${par16(n)}`, said = seqOf(s + 2, 2, k).join(", ");
  return textQ(level, "Start at the dot. Jump on by 2 three times. Where do you land, and is it even or odd?", lab(e), [[`${e}, ${par16(e + 1)}`, `Jumps of 2 keep a number ${par16(s)}: ${s} is ${par16(s)}, so ${e} is ${par16(e)}.`],
    ...shuffled(rnd, [[lab(s + 3), `That is jumps of 1. Jumps of 2: ${said}.`], [lab(e + 2), `That is 4 jumps of 2. Three: ${said}.`], [lab(e - 2), `That is 2 jumps of 2. Three: ${said}.`]])],
  `${lab(e)}. From ${s}: ${said}. Jumps of 2 keep the number ${par16(s)}.`, { pic: { kind: "line", from, to, labels: Array.from({ length: 11 }, (_, i) => from + i), box: from - 1, dot: s } });
}
/** "Which even number comes just after 38?" (or just before). */
function nextPar16(_rnd: Rnd, level: Level, n: number, want: "even" | "odd", dir: "after" | "before"): Question {
  const d = dir === "after" ? 1 : -1, r = par16(n + d) === want ? n + d : n + 2 * d, ws: [number, string][] = [];
  if (r === n + 2 * d) ws.push([n + d, `${n + d} comes just ${dir} ${n}, but it is ${par16(n + d)}.`]);
  ws.push([n, `The question asks for a number ${dir} ${n}.`], [r + 2 * d, `${r + 2 * d} is ${want}, but ${r} comes ${dir === "after" ? "before" : "after"} it, nearer ${n}.`], [r + d, `${r + d} is ${par16(r + d)}, not ${want}.`], [n - d, `${n - d} comes ${dir === "after" ? "before" : "after"} ${n}.`]);
  return numQ(level, `Which ${want} number comes just ${dir} ${n}?`, r, ws, `${r}. ${cap(parWhy16(r))}, and it is the first ${want} number ${dir} ${n}.`);
}
/** "Which odd number is between 46 and 49?" */
function between16(rnd: Rnd, level: Level, a: number, want: "even" | "odd"): Question {
  const b = a + 3, r = par16(a + 1) === want ? a + 1 : a + 2, o = r === a + 1 ? a + 2 : a + 1, end = par16(a) === want ? a : b;
  return numQ(level, `Which ${want} number is between ${a} and ${b}?`, r, [[o, `${o} is between them, but it is ${par16(o)}.`], [end, `${end} is ${want}, but it is an end, not between ${a} and ${b}.`],
    ...shuffled(rnd, [[end === a ? b : a, `${end === a ? b : a} is an end, and it is ${par16(end === a ? b : a)}.`], [b + 1, `${b + 1} is not between ${a} and ${b}.`], [a - 1, `${a - 1} is not between ${a} and ${b}.`]] as [number, string][])],
  `${r}. Between ${a} and ${b} come ${a + 1} and ${a + 2}; ${parWhy16(r)}.`);
}
/** "What are the next two even numbers after 46?" */
function nextTwo16(rnd: Rnd, level: Level, n: number, want: "even" | "odd"): Question {
  const f = par16(n + 1) === want ? n + 1 : n + 2, lab = (a: number, b: number) => `${a}, ${b}`;
  return textQ(level, `What are the next two ${want} numbers after ${n}?`, lab(f, f + 2), [[lab(n + 1, n + 2), `Those are the next two numbers, but one of them is ${par16(f === n + 1 ? n + 2 : n + 1)}.`],
    ...shuffled(rnd, [[lab(f + 1, f + 3), `Those numbers are ${par16(f + 1)}, not ${want}.`], [lab(f + 2, f + 4), `${f} is ${want} and comes first.`], [lab(f - 2, f), `${f - 2} is not after ${n}.`]])],
  `${lab(f, f + 2)}. Count on by twos from the first ${want} number after ${n}: ${f}, ${f + 2}.`);
}
/** "Count back by twos: 71, 69, 67, ___" */
function backSeq16(rnd: Rnd, level: Level, a: number): Question {
  const r = a - 6;
  return numQ(level, `Count back by twos: ${a}, ${a - 2}, ${a - 4}, ___`, r, [[a - 5, `That counts back by 1. Each number is 2 less: ${a - 4} − 2 = ${r}.`], [a - 2, `That counts forward. Back by twos: ${a - 4} − 2 = ${r}.`],
    ...shuffled(rnd, [[a - 8, `That skips one. ${a - 4} − 2 = ${r}.`], [a - 14, `That counts back by 10. ${a - 4} − 2 = ${r}.`]] as [number, string][])], `${r}. ${a - 4} − 2 = ${r}; every number is ${par16(a)}, like ${a}.`);
}

// ---- 16-2: arrays ----
const ARR16: Thing[] = ["star", "heart", "coin", "mooncake", "circle", "square"];
const rep16 = (k: number, times: number) => `${Array(times).fill(k).join(" + ")} = ${k * times}`;
const arr16 = (t: Thing, r: number, c: number): CountPic => card(Array.from({ length: r }, () => many(c, t)));
/** "Which addition sentence adds the rows of this array?" (or the columns). */
function arrSent16(rnd: Rnd, level: Level, r: number, c: number, by: "rows" | "columns"): Question {
  const t = pick(rnd, ARR16), [k, times] = by === "rows" ? [c, r] : [r, c], what = by === "rows" ? `${r} rows of ${c}` : `${c} columns of ${r}`, cands: string[][] = [];
  if (r !== c) cands.push([rep16(times, k), `That adds the ${by === "rows" ? "columns" : "rows"}. Here: ${what}.`]);
  cands.push(...shuffled(rnd, [[rep16(k, times + 1), `That is one ${by.slice(0, -1)} too many: ${what}.`], ...(times > 2 ? [[rep16(k, times - 1), `That leaves out a ${by.slice(0, -1)}: ${what}.`]] : []),
    [rep16(k + 1, times), `Each ${by.slice(0, -1)} has ${k}, not ${k + 1}: ${what}.`], ...(k > 2 ? [[rep16(k - 1, times), `Each ${by.slice(0, -1)} has ${k}, not ${k - 1}: ${what}.`]] : [])]));
  return textQ(level, `Which addition sentence adds the ${by} of this array?`, rep16(k, times), cands, `${rep16(k, times)}. There are ${what}: add ${k} ${W(times)} times.`, { pic: arr16(t, r, c) });
}
/** "How many hearts are in this array?" */
function arrTotal16(rnd: Rnd, level: Level, r: number, c: number): Question {
  const t = pick(rnd, ARR16), x = NOUN[t], n = r * c, how = `${r} rows of ${c}: ${rep16(c, r)}`;
  return numQ(level, `How many ${x[1]} are in this array?`, n, shuffled(rnd, [[r + c, `${r} + ${c} adds one row and one column. ${cap(how)}.`] as [number, string], [n - c, `You left out a row. ${cap(how)}.`], [n + c, `That is one row too many. ${cap(how)}.`],
    [n + 1, `Count again. ${cap(how)}.`], [n - 1, `Count again. ${cap(how)}.`]]), `${n}. ${cap(how)}.`, { pic: arr16(t, r, c) });
}
/** "An array has 3 rows with 5 stars in each row. Which addition sentence tells how many stars there are?" */
function arrMake16(rnd: Rnd, level: Level, r: number, c: number): Question {
  const x = NOUN[pick(rnd, ARR16)], cands: string[][] = [[`${r} + ${c} = ${r + c}`, `That adds one row and one column. Add ${c} for each of the ${r} rows.`]];
  cands.push(...shuffled(rnd, [[rep16(c, r + 1), `That is ${r + 1} rows. There are ${r}.`], [rep16(c + 1, r), `Each row has ${c}, not ${c + 1}.`], ...(r > 2 ? [[rep16(c, r - 1), `That is ${r - 1} rows. There are ${r}.`]] : [])]));
  return textQ(level, `An array has ${r} rows with ${c} ${x[1]} in each row. Which addition sentence tells how many ${x[1]} there are?`, rep16(c, r), cands, `${rep16(c, r)}. Add ${c} once for each of the ${r} rows.`);
}
/** "Kai puts 15 shells in 3 equal rows. How many shells are in each row?" */
function arrStory16(rnd: Rnd, level: Level, r: number, c: number): Question {
  const N = pick(rnd, NAMES), x = NOUN[pick(rnd, ARR16)], n = r * c, no = (w: number): [number, string] => [w, `${r} rows of ${w} make ${rep16(w, r)}, not ${n}.`];
  return numQ(level, `${N} puts ${n} ${x[1]} in ${r} equal rows. How many ${x[1]} are in each row?`, c, [[r, `${r} is the number of rows. ${rep16(c, r)}.`] as [number, string], [n - r, `Find the number for each row: ${rep16(c, r)}.`], ...shuffled(rnd, [c + 1, c - 1, c + 2].map(no))],
    `${c}. ${rep16(c, r)}: ${r} rows of ${c}.`);
}

// ---- 16-3 and 16-4: adding with a new ten ----
/** "Add 47 + 36 on the hundred chart. First go down 3 rows from 47. Which number are you on?" */
function chartMid16(rnd: Rnd, level: Level, a: number, b: number): Question {
  const t = td(b), m = a + 10 * t;
  return numQ(level, `Add ${a} + ${b} on the hundred chart. First go down ${t} ${t === 1 ? "row" : "rows"} from ${a}. Which number are you on?`, m, [[a + b, `${a + b} is the end, after the boxes too. After the rows only: ${a} + ${10 * t}.`],
    [a + t, `Each row down is 10 more, not 1: ${a} + ${10 * t}.`], ...shuffled(rnd, [[m + 10, `That is one row too many: ${a} + ${10 * t} = ${m}.`], [m - 10, `That is one row too few: ${a} + ${10 * t} = ${m}.`]] as [number, string][])],
  `${m}. ${t} ${t === 1 ? "row" : "rows"} down is ${10 * t} more: ${a} + ${10 * t} = ${m}. Then ${od(b)} boxes on reach ${a + b}.`, { pic: hund9([a]) }, 100);
}
/** "To add 19 on the hundred chart, go down 2 rows and 1 box to the left. What is 47 + 19?" */
function chartNine16(rnd: Rnd, level: Level, a: number, b: number): Question {
  const k = td(b) + 1, s = a + b, how = `${k} ${k === 1 ? "row" : "rows"} down is ${10 * k} more, and 1 box to the left is 1 less: ${a} + ${10 * k} − 1 = ${s}`;
  return numQ(level, `To add ${b} on the hundred chart, go down ${k} ${k === 1 ? "row" : "rows"} and 1 box to the left. What is ${a} + ${b}?`, s, [[s + 2, `That goes 1 box to the right. ${cap(how)}.`], [a + 10 * k, `You left out the box to the left. ${cap(how)}.`],
    ...shuffled(rnd, [[s - 10, `That is one row too few. ${cap(how)}.`], [s + 10, `That is one row too many. ${cap(how)}.`], [s - 1, `That is 2 boxes to the left. ${cap(how)}.`]] as [number, string][])], `${s}. ${cap(how)}.`, { pic: hund9([a]) }, 100);
}
/** "Add 47 + 36 on the hundred chart. Where do you land?" (a new ten: the boxes go on to the next row). */
const chartSum16 = (rnd: Rnd, level: Level, a: number, b: number) => sumQ10(rnd, level, `Add ${a} + ${b} on the hundred chart. Where do you land?`, a, b, { pic: hund9([a]) },
  [[a + 10 * td(b) + od(b) - 10, `At the end of a row, go on at the start of the next row: the ones make a new ten. ${cap(how10(a, b))}.`]]);
/** "Which addition makes a new ten from the ones?" */
function whichNew16(rnd: Rnd, level: Level): Question {
  for (;;) {
    const [a, b] = twoDigit10(rnd, 40, 99, true), ws = Array.from({ length: 3 }, () => twoDigit10(rnd, 40, 99, false)), lab = ([x, y]: number[]) => `${x} + ${y}`;
    if (new Set([[a, b], ...ws].map(([x, y]) => x + y)).size !== 4) continue;
    return make(level, "Which addition makes a new ten from the ones?", lab([a, b]), ws.map(([x, y]) => [lab([x, y]), `The ones ${od(x)} + ${od(y)} = ${od(x) + od(y)}: less than 10, no new ten.`]),
      `${lab([a, b])}. The ones ${od(a)} + ${od(b)} = ${od(a) + od(b)}: 10 or more, so they make a new ten.`, { shuffle: true });
  }
}
/** "Mei reads 38 pages on Monday and 45 pages on Tuesday. How many pages does Mei read in all?" */
function story16Add(rnd: Rnd, level: Level, a: number, b: number): Question {
  const N = pick(rnd, NAMES), q = pick(rnd, [`${N} reads ${a} pages on Monday and ${b} pages on Tuesday. How many pages does ${N} read in all?`,
    `${N} has ${a} red beads and ${b} blue beads. How many beads does ${N} have in all?`, `${N} walks ${a} steps, then ${b} more steps. How many steps does ${N} walk in all?`]);
  return sumQ10(rnd, level, q, a, b);
}
/** "47 + 36 = 47 + 30 + ___" (break apart the second number into tens and ones). */
function brkTens16(rnd: Rnd, level: Level, a: number, b: number): Question {
  const t = 10 * td(b), o = od(b), no = (w: number): [number, string] => [w, `${t} and ${w} make ${t + w}, not ${b}: ${b} is ${t} and ${o}.`];
  return numQ(level, `${a} + ${b} = ${a} + ${t} + ___`, o, [[b, `You already added the ${t} of ${b}: only its ones are left.`] as [number, string], [td(b), `${td(b)} is the tens digit: ${b} is ${t} and ${o}.`], ...shuffled(rnd, [o + 1, o - 1, o + 10].map(no))],
    `${o}. ${b} is ${t} and ${o}: ${a} + ${t} = ${a + t}, then ${a + t} + ${o} = ${a + b}.`);
}
/** "Which shows 36 broken apart into tens and ones to add 47 + 36?" */
function brkWhich16(rnd: Rnd, level: Level, a: number, b: number): Question {
  const t = 10 * td(b), o = od(b), lab = (x: number, y: number) => `${a} + ${x} + ${y}`, cands: string[][] = [[lab(td(b), o), `${td(b)} is the tens digit; the tens of ${b} are ${t}.`]];
  if (o !== td(b)) cands.push([lab(10 * o, td(b)), `That swaps the tens and the ones: ${b} is ${t} and ${o}.`]);
  cands.push(...shuffled(rnd, [[lab(t, o + 1), `${t} and ${o + 1} make ${b + 1}, not ${b}.`], [lab(t + 10, o), `${t + 10} and ${o} make ${b + 10}, not ${b}.`]]));
  return textQ(level, `Which shows ${b} broken apart into tens and ones to add ${a} + ${b}?`, lab(t, o), cands, `${lab(t, o)}. ${b} is ${t} and ${o}: ${a} + ${t} = ${a + t}, and ${a + t} + ${o} = ${a + b}.`);
}
/** "47 + 36: first add 30 to 47. Which number do you get?" */
function brkMid16(rnd: Rnd, level: Level, a: number, b: number): Question {
  const t = 10 * td(b), m = a + t;
  return numQ(level, `${a} + ${b}: first add ${t} to ${a}. Which number do you get?`, m, [[a + td(b), `${t} is ${tens7(td(b))}, not ${td(b)}: ${a} + ${t}.`], [a + b, `${a + b} is after the ones too. First only ${a} + ${t}.`],
    ...shuffled(rnd, [[m + 10, `${a} + ${t} is ${m}, not ${m + 10}.`], [m - 10, `${a} + ${t} is ${m}, not ${m - 10}.`], [m + 1, `${a} + ${t} is ${m}: the ones stay ${od(a)}.`]] as [number, string][])], `${m}. ${a} + ${t} = ${m}; then ${m} + ${od(b)} = ${a + b}.`);
}
/** "Which number goes in both blanks? 47 + 30 = ___ and ___ + 6 = 83" */
function brkBoth16(rnd: Rnd, level: Level, a: number, b: number): Question {
  const t = 10 * td(b), m = a + t, s = a + b;
  return numQ(level, `Which number goes in both blanks? ${a} + ${t} = ___ and ___ + ${od(b)} = ${s}`, m, [[s, `${s} is the sum at the end: ${a} + ${t} is ${m}.`], [a + td(b), `${t} is ${tens7(td(b))}: ${a} + ${t} = ${m}.`],
    ...shuffled(rnd, [[m + 10, `${a} + ${t} is ${m}, not ${m + 10}.`], [m - 10, `${a} + ${t} is ${m}, not ${m - 10}.`], [m + 1, `${a} + ${t} is ${m}, not ${m + 1}.`]] as [number, string][])], `${m}. ${a} + ${t} = ${m}, and ${m} + ${od(b)} = ${s}.`);
}
/** "Break apart 36 into tens and ones. What is 47 + 36?" */
const brkSum16 = (rnd: Rnd, level: Level, a: number, b: number) => sumQ10(rnd, level, `Break apart ${b} into tens and ones. What is ${a} + ${b}?`, a, b, {}, [[a + 10 * td(b), `${a + 10 * td(b)} is after adding the tens. Then add the ${od(b)} ones.`]]);
/** "58 + 27 = 58 + 2 + ___" (break apart a two-digit number to make the next ten). */
function brkTen16(rnd: Rnd, level: Level, a: number, b: number): Question {
  const f = 10 - od(a), k = b - f, no = (w: number): [number, string] => [w, `${f} and ${w} make ${f + w}, not ${b}.`];
  return numQ(level, `${a} + ${b} = ${a} + ${f} + ___`, k, [[b, `You already added ${f} of the ${b}: ${b} is ${f} and ${k}.`] as [number, string], [b + f, `Take ${f} away from ${b}, do not add it: ${b} is ${f} and ${k}.`], ...shuffled(rnd, [k + 1, k - 1, k + 10].map(no))],
    `${k}. ${b} is ${f} and ${k}: ${a} + ${f} = ${a + f}, the next ten, then ${a + f} + ${k} = ${a + b}.`);
}

// ---- 16-5 and 16-6: subtracting ----
/** How a difference is found: tens and ones, a ten broken apart when the ones are too few, or a ten reached first. */
function howSub16(a: number, b: number): string {
  const d = a - b;
  if (b < 10) return od(a) >= b ? `the ones ${od(a)} − ${b} = ${od(a) - b}, and the tens stay: ${d}` : `take away ${od(a)} to reach ${a - od(a)}, then ${b - od(a)} more: ${d}`;
  if (od(a) >= od(b)) return `the tens ${10 * td(a)} − ${10 * td(b)} = ${10 * (td(a) - td(b))}, the ones ${od(a)} − ${od(b)} = ${od(a) - od(b)}: ${d}`;
  return `break a ten: ${a} is ${tens7(td(a) - 1)} and ${od(a) + 10} ones; ${od(a) + 10} − ${od(b)} = ${ones7(od(a) + 10 - od(b))}, and ${td(a) - 1} − ${td(b)} = ${tens7(td(a) - 1 - td(b))}: ${d}`;
}
/** The likely mistakes of a difference. */
function subWrongs16(a: number, b: number): [number, string][] {
  const d = a - b, h = cap(howSub16(a, b)), l: [number, string][] = [];
  if (od(a) < od(b)) l.push([10 * (td(a) - td(b)) + od(b) - od(a), `${od(b)} − ${od(a)} takes the ones the wrong way round: ${a} has too few ones, so break a ten. ${h}.`], [d + 10, `The ten you broke apart comes out of the tens. ${h}.`]);
  if (td(b)) l.push([a - 10 * td(b), `You left out the ones of ${b}. ${h}.`], [a - od(b), `You left out the tens of ${b}. ${h}.`]);
  else l.push([a - 10 * b, `${b} is ${ones7(b)}, not ${tens7(b)}. ${h}.`]);
  l.push([a + b, `That adds ${b}: take it away. ${h}.`]);
  return l;
}
const nearSub16 = (d: number, h: string): [number, string][] => [[d + 1, `That is one too many. ${cap(h)}.`], [d - 1, `That is one too few. ${cap(h)}.`], [d - 10, `That is one ten too few. ${cap(h)}.`], [d + 10, `That is one ten too many. ${cap(h)}.`]];
/** A difference question ("72 − 35 = ___", a picture, a story). */
function subQ16(rnd: Rnd, level: Level, question: string, a: number, b: number, extra: Partial<Question> = {}, more: [number, string][] = []): Question {
  const d = a - b, h = howSub16(a, b);
  return numQ(level, question, d, [...more, ...shuffled(rnd, subWrongs16(a, b)), ...shuffled(rnd, nearSub16(d, h))], `${d}. ${cap(h)}.`, extra, 100);
}
/** a − b: b two-digit (one-digit with `one`, at least `minB`), a ten broken apart or not (`reg`), a from lo to hi; with a
 * one-digit b and a ten broken apart, a is not a ten (its ones are taken away first). */
function subPair16(rnd: Rnd, lo: number, hi: number, one: boolean, reg: boolean, minB = 2): [number, number] {
  for (;;) {
    const a = int(rnd, lo, hi), b = one ? int(rnd, minB, 9) : notTen(rnd, 11, 89);
    if (b < a && (od(a) < od(b)) === reg && a - b >= (one ? 10 : 5) && !(one && reg && od(a) === 0)) return [a, b];
  }
}
/** "Subtract 72 − 35 on the hundred chart. First go up 3 rows from 72. Which number are you on?" */
function chartUp16(rnd: Rnd, level: Level, a: number, b: number): Question {
  const t = td(b), m = a - 10 * t;
  return numQ(level, `Subtract ${a} − ${b} on the hundred chart. First go up ${t} ${t === 1 ? "row" : "rows"} from ${a}. Which number are you on?`, m, [[a - b, `${a - b} is the end, after the boxes too. After the rows only: ${a} − ${10 * t}.`],
    [a - t, `Each row up is 10 less, not 1: ${a} − ${10 * t}.`], ...shuffled(rnd, [[m - 10, `That is one row too many: ${a} − ${10 * t} = ${m}.`], [m + 10, `That is one row too few: ${a} − ${10 * t} = ${m}.`]] as [number, string][])],
  `${m}. ${t} ${t === 1 ? "row" : "rows"} up is ${10 * t} less: ${a} − ${10 * t} = ${m}. Then ${od(b)} boxes back reach ${a - b}.`, { pic: hund9([a]) }, 100);
}
/** "To subtract 19 on the hundred chart, go up 2 rows and 1 box to the right. What is 63 − 19?" */
function chartSubNine16(rnd: Rnd, level: Level, a: number, b: number): Question {
  const k = td(b) + 1, d = a - b, how = `${k} ${k === 1 ? "row" : "rows"} up is ${10 * k} less, and 1 box to the right is 1 more: ${a} − ${10 * k} + 1 = ${d}`;
  return numQ(level, `To subtract ${b} on the hundred chart, go up ${k} ${k === 1 ? "row" : "rows"} and 1 box to the right. What is ${a} − ${b}?`, d, [[d - 2, `That goes 1 box to the left. ${cap(how)}.`], [a - 10 * k, `You left out the box to the right. ${cap(how)}.`],
    ...shuffled(rnd, [[d + 10, `That is one row too few. ${cap(how)}.`], [d - 10, `That is one row too many. ${cap(how)}.`], [d + 1, `That is 2 boxes to the right. ${cap(how)}.`]] as [number, string][])], `${d}. ${cap(how)}.`, { pic: hund9([a]) }, 100);
}
/** "Which subtraction needs a ten broken apart?" */
function whichBreak16(rnd: Rnd, level: Level, one: boolean): Question {
  for (;;) {
    const [a, b] = subPair16(rnd, 31, 99, one, true), ws = Array.from({ length: 3 }, () => subPair16(rnd, 31, 99, one, false)), lab = ([x, y]: number[]) => `${x} − ${y}`;
    if (new Set([[a, b], ...ws].map(([x, y]) => x - y)).size !== 4) continue;
    return make(level, "Which subtraction needs a ten broken apart?", lab([a, b]), ws.map(([x, y]) => [lab([x, y]), `${x} has ${ones7(od(x))}: enough to take away ${ones7(od(y))}.`]),
      `${lab([a, b])}. ${a} has ${ones7(od(a))}: too few to take away ${ones7(od(b))}, so break a ten.`, { shuffle: true });
  }
}
/** "Tao has 72 stickers. Tao gives 35 to Mei. How many stickers does Tao have left?" */
function storySub16(rnd: Rnd, level: Level, a: number, b: number): Question {
  const [N, M] = shuffled(rnd, NAMES), q = pick(rnd, [`${N} has ${a} stickers. ${N} gives ${b} to ${M}. How many stickers does ${N} have left?`, `A book has ${a} pages. ${N} has read ${b} pages. How many pages are left to read?`,
    `There are ${a} seats on a train. ${b} of them are taken. How many seats are free?`]);
  return subQ16(rnd, level, q, a, b);
}
/** "Mei has 78 shells. Kai has 45 shells. How many more shells does Mei have than Kai?" */
function compare16(rnd: Rnd, level: Level, a: number, b: number): Question {
  const [N, M] = shuffled(rnd, NAMES);
  return subQ16(rnd, level, `${N} has ${a} shells. ${M} has ${b} shells. How many more shells does ${N} have than ${M}?`, a, b);
}
/** "To find 68 − 23, take away the tens first: 60 − 20 = ___" */
function tensFirst16(rnd: Rnd, level: Level, a: number, b: number): Question {
  const x = 10 * td(a), y = 10 * td(b), r = x - y;
  return numQ(level, `To find ${a} − ${b}, take away the tens first: ${x} − ${y} = ___`, r, [[td(a) - td(b), `${td(a) - td(b)} is the number of tens: ${tens7(td(a) - td(b))} is ${r}.`], [a - b, `${a - b} is the whole difference. First take away only the tens.`],
    ...shuffled(rnd, [[r + 10, `${x} − ${y} is ${r}, not ${r + 10}.`], [r - 10, `${x} − ${y} is ${r}, not ${r - 10}.`], [x + y, `That adds the tens. ${x} − ${y} = ${r}.`]] as [number, string][])], `${r}. ${tens7(td(a))} take away ${tens7(td(b))} is ${tens7(td(a) - td(b))}: ${r}. Then take away the ones.`);
}
/** "Which subtraction has a difference of 45?" */
function whichDiff16(rnd: Rnd, level: Level, a: number, b: number): Question {
  const d = a - b, lab = (x: number, y: number) => `${x} − ${y}`, cands: string[][] = [];
  for (const [x, y] of shuffled(rnd, [[a, b + 1], [a, b - 1], [a + 1, b], [a - 1, b], [a + 10, b], [a, b + 10], [a, b - 10], [a - 10, b]] as [number, number][]))
    if (y >= 1 && x > y && x - y !== d && (y < 10) === (b < 10) && x <= 99) cands.push([lab(x, y), `${lab(x, y)} = ${x - y}, not ${d}.`]);
  return textQ(level, `Which subtraction has a difference of ${d}?`, lab(a, b), cands, `${lab(a, b)}. ${cap(howSub16(a, b))}.`);
}
/** "68 − ___ = 45" (what is taken away; each mistake checked by subtracting it). */
function missSub16(rnd: Rnd, level: Level, a: number, b: number): Question {
  const d = a - b, no = (w: number): [number, string] => [w, `${a} − ${w} = ${a - w}, not ${d}.${w === d ? ` ${d} is what is left; the blank is what is taken away.` : ""}`];
  return numQ(level, `${a} − ___ = ${d}`, b, [d, ...shuffled(rnd, [b + 1, b - 1, b + 10, b - 10]), a + d, b + 2].filter((w) => w >= 0 && w < a).map(no), `${b}. ${a} − ${b} = ${d}: ${howSub16(a, b)}.`);
}
/** "___ − 34 = 52" (the start: add back what was taken away). */
function missStart16(rnd: Rnd, level: Level, a: number, b: number): Question {
  const d = a - b, no = (w: number): [number, string] => [w, `${w} − ${b} = ${w - b}, not ${d}.${w === d - b ? " Add, do not take away: the start is more than what is left." : ""}`];
  return numQ(level, `___ − ${b} = ${d}`, a, [d - b, ...shuffled(rnd, [a + 10, a - 10, a + 1, a - 1]), a + 2].filter((w) => w > b).map(no), `${a}. Add back what was taken away: ${d} + ${b} = ${a}.`);
}
/** "43 − 7 = 43 − 3 − ___" */
function brkS1_16(rnd: Rnd, level: Level, a: number, b: number): Question {
  const f = od(a), k = b - f, no = (w: number): [number, string] => [w, `${f} and ${w} make ${f + w}, not ${b}.`];
  return numQ(level, `${a} − ${b} = ${a} − ${f} − ___`, k, [[b, `You already took away ${f} of the ${b}: ${k} are left to take away.`] as [number, string], ...shuffled(rnd, [k + 1, k - 1, f, 10 - k].map(no))],
    `${k}. ${b} is ${f} and ${k}: ${a} − ${f} = ${a - f}, then ${a - f} − ${k} = ${a - b}.`);
}
/** "Subtract 43 − 7 by getting to a ten. What do you take away from 43 first?" */
function brkSFirst16(rnd: Rnd, level: Level, a: number, b: number): Question {
  const f = od(a), no = (w: number): [number, string] => [w, `${a} − ${w} = ${a - w}, not a ten. Take away the ones of ${a} first.`];
  return numQ(level, `Subtract ${a} − ${b} by getting to a ten. What do you take away from ${a} first?`, f, [[b, `Taking away all ${b} goes past the ten ${a - f}. First take away ${f}.`] as [number, string], ...shuffled(rnd, [f + 1, f - 1, b - f, 10 - f].filter((w) => w !== f).map(no))],
    `${f}. ${a} − ${f} = ${a - f}, a ten; then take away the ${b - f} left.`);
}
/** "Which shows 43 − 7 broken apart to get to a ten?" */
function brkSWhich16(rnd: Rnd, level: Level, a: number, b: number): Question {
  const f = od(a), lab = (p: number, q = b - p) => `${a} − ${p} − ${q}`, cands: string[][] = shuffled(rnd, [[f, b], [f + 1, b - f], [f, b - f - 1], [f + 1, b - f + 1], [f, b - f + 1]].filter(([, q]) => q > 0))
    .map(([p, q]) => [lab(p, q), p === f ? `${a} − ${f} = ${a - f} is a ten, but ${f} and ${q} make ${f + q}, not ${b}.` : `${a} − ${p} = ${a - p}, not a ten: take away ${f} first to reach ${a - f}.`]);
  return textQ(level, `Which shows ${a} − ${b} broken apart to get to a ten?`, lab(f), cands, `${lab(f)}. ${a} − ${f} = ${a - f}, a ten; then ${a - f} − ${b - f} = ${a - b}.`);
}
/** "Which number goes in both blanks? 43 − 3 = ___ and ___ − 4 = 36" */
function brkSBoth16(rnd: Rnd, level: Level, a: number, b: number): Question {
  const f = od(a), m = a - f, k = b - f;
  return numQ(level, `Which number goes in both blanks? ${a} − ${f} = ___ and ___ − ${k} = ${a - b}`, m, [[a - b, `${a - b} is what is left at the end: ${a} − ${f} is ${m}.`], ...shuffled(rnd, [[m + 1, `${a} − ${f} is ${m}, not ${m + 1}.`], [m - 1, `${a} − ${f} is ${m}, not ${m - 1}.`],
    [m - 10, `${a} − ${f} is ${m}: taking away ${f} does not take away a ten.`], [m + 10, `${a} − ${f} is ${m}, not ${m + 10}.`]] as [number, string][])], `${m}. ${a} − ${f} = ${m}, and ${m} − ${k} = ${a - b}.`);
}
/** "Break apart 7 to get to a ten. What is 43 − 7?" */
const brkSDiff16 = (rnd: Rnd, level: Level, a: number, b: number) => subQ16(rnd, level, `Break apart ${b} to get to a ten. What is ${a} − ${b}?`, a, b, {}, [[a - od(a), `${a - od(a)} is the ten you reach first. Then take away the rest of ${b}.`]]);
/** "54 − 6 = 50 − ___" (both sides the same). */
function balance16(rnd: Rnd, level: Level, a: number, b: number): Question {
  const m = 10 * td(a), d = a - b, c = m - d, no = (w: number): [number, string] => [w, `${m} − ${w} = ${m - w}, but ${a} − ${b} = ${d}.`];
  return numQ(level, `${a} − ${b} = ${m} − ___`, c, [[b, `${m} − ${b} = ${m - b}, but ${a} − ${b} = ${d}: both sides must be the same.`] as [number, string], [d, `${d} is ${a} − ${b}. The blank makes ${m} − ___ equal ${d}.`], ...shuffled(rnd, [c + 1, c - 1, od(a)].map(no))],
    `${c}. ${a} − ${b} = ${d}, and ${m} − ${c} = ${d} too.`);
}
/** "Which subtraction sentence is true?" */
function whichTrue16(rnd: Rnd, level: Level, a: number, b: number): Question {
  const d = a - b, lab = (z: number) => `${a} − ${b} = ${z}`, ws = [...new Set([...subWrongs16(a, b).map(([w]) => w), d + 1, d - 1, d + 10])].filter((w) => w >= 0 && w !== d);
  return textQ(level, "Which subtraction sentence is true?", lab(d), shuffled(rnd, ws).map((w) => [lab(w), `${a} − ${b} is ${d}, not ${w}.`]), `${lab(d)}. ${cap(howSub16(a, b))}.`);
}
/** "What is 52 − 7? Use the jumps back on the number line." */
const lineBack16 = (rnd: Rnd, level: Level, a: number, b: number) => subQ16(rnd, level, `What is ${a} − ${b}? Use the jumps back on the number line.`, a, b, { pic: { kind: "jumps", start: a, steps: Array(b).fill(-1) } });
/** "To take 7 from 52, break a ten: 52 is 4 tens and ___ ones." */
function breakTen16(rnd: Rnd, level: Level, a: number, b: number): Question {
  const o = od(a) + 10, no = (w: number): [number, string] => [w, `${tens7(td(a) - 1)} and ${w} ones make ${10 * (td(a) - 1) + w}, not ${a}.`];
  return numQ(level, `To take ${b} from ${a}, break a ten: ${a} is ${td(a) - 1} tens and ___ ones.`, o, [[od(a), `${od(a)} ones are there before the ten is broken. The broken ten adds 10 ones: ${od(a)} + 10.`] as [number, string], [10, `The ten gives 10 ones, and ${od(a)} ones are there already.`], ...shuffled(rnd, [o + 1, o - 1].map(no)), [a, `${a} is the whole number. Ones only: ${od(a)} + 10.`]],
    `${o}. One ten of ${a} is broken into 10 ones: ${od(a)} + 10 = ${o} ones, and ${tens7(td(a) - 1)} are left. Now ${o} − ${b} = ${o - b}.`);
}

// ---- 16-7: coins ----
const ALLC16: Coin[] = ["p", "n", "d", "q", "h", "u"];
const aC16 = (c: Coin) => `a ${CN[c][0]}`;
/** The sizes of the coins as drawn (the dime is the smallest). */
const SIZE16: Record<Coin, number> = { d: 19, p: 21, n: 23, q: 26, u: 27, h: 28.5 };
/** "Which coin is this?" (a quarter, a half dollar or a dollar coin in the picture). */
function coinIs16(rnd: Rnd, level: Level): Question {
  const c = pick(rnd, ["q", "h", "u"] as Coin[]);
  return textQ(level, "Which coin is this?", aC16(c), shuffled(rnd, ALLC16.filter((x) => x !== c)).map((x) => [aC16(x), `${cap(aC16(x))} is worth ${ct(CV[x])}. This coin shows ${c === "u" ? "$1" : ct(CV[c])}: it is ${aC16(c)}.`]),
    `${aC16(c)}. ${cap(aC16(c))} is worth ${ct(CV[c])}${c === "u" ? ", one dollar ($1)" : ""}.`, { pic: { kind: "coins", list: [c] } });
}
/** "How many cents is a half dollar worth?" */
function coinWorth16(rnd: Rnd, level: Level): Question {
  const c = pick(rnd, ["h", "u"] as Coin[]);
  return centsQ(level, `How many cents is ${aC16(c)} worth?`, CV[c], shuffled(rnd, ALLC16.filter((x) => x !== c)).map((x): [number, string] => [CV[x], `${ct(CV[x])} is ${aC16(x)}. ${cap(aC16(c))} is worth ${ct(CV[c])}.`]),
    `${ct(CV[c])}. ${c === "h" ? "A half dollar is half of a dollar: 50¢, the same as 2 quarters." : "A dollar coin is one dollar: 100¢, the same as 4 quarters."}`);
}
/** "How many quarters make a dollar coin?" */
function coinsMake16(rnd: Rnd, level: Level): Question {
  const [s, b] = pick(rnd, [["q", "h"], ["h", "u"], ["q", "u"], ["d", "u"], ["d", "h"], ["n", "h"]] as [Coin, Coin][]), k = CV[b] / CV[s];
  const by = `Count by ${CV[s]}s up to ${CV[b]}: ${seqOf(CV[s], CV[s], k).join(", ")}.`;
  return numQ(level, `How many ${CN[s][1]} make ${aC16(b)}?`, k, [[CV[b], `${CV[b]} is the value of ${aC16(b)}, in cents. ${by}`], [CV[s], `${CV[s]} is the value of one ${CN[s][0]}. ${by}`], [k + 1, by], [k - 1, by], [k + 2, by]], `${k}. ${by}`, {}, 120);
}
/** "Which list goes from the least value to the greatest?" (four coin names). */
function orderCoins16(rnd: Rnd, level: Level): Question {
  const four = shuffled(rnd, ALLC16).slice(0, 4).sort((x, y) => CV[x] - CV[y]), lab = (l: Coin[]) => l.map((c) => CN[c][0]).join(", ");
  const bySize = [...four].sort((x, y) => SIZE16[x] - SIZE16[y]);
  const vals = (l: Coin[]) => l.map((c) => ct(CV[c])).join(", ");
  const cands: string[][] = [[lab([...four].reverse()), `That goes from the greatest to the least: ${vals([...four].reverse())}.`]];
  if (lab(bySize) !== lab(four)) cands.push([lab(bySize), `That goes by size, not by value: ${vals(bySize)}.`]);
  cands.push(...shuffled(rnd, [[lab([four[1], four[0], four[2], four[3]]), `The values go ${vals([four[1], four[0], four[2], four[3]])}: not least to greatest.`], [lab([four[0], four[2], four[1], four[3]]), `The values go ${vals([four[0], four[2], four[1], four[3]])}: not least to greatest.`],
    [lab([four[0], four[1], four[3], four[2]]), `The values go ${vals([four[0], four[1], four[3], four[2]])}: not least to greatest.`]]));
  return textQ(level, "Which list goes from the least value to the greatest?", lab(four), cands, `${lab(four)}. The values: ${vals(four)}.`);
}
/** "Which two coins together are worth 75¢?" */
function twoCoins16(rnd: Rnd, level: Level): Question {
  const pairs = [["n", "d"], ["n", "q"], ["n", "h"], ["d", "q"], ["d", "h"], ["q", "h"]] as [Coin, Coin][], lab = ([x, y]: [Coin, Coin]) => `${aC16(y)} and ${aC16(x)}`, v = (p: [Coin, Coin]) => CV[p[0]] + CV[p[1]];
  const r = pick(rnd, pairs);
  return textQ(level, `Which two coins together are worth ${ct(v(r))}?`, lab(r), shuffled(rnd, pairs.filter((p) => p !== r)).map((p) => [lab(p), `${cap(lab(p))} are worth ${ct(CV[p[1]])} + ${ct(CV[p[0]])} = ${ct(v(p))}.`]),
    `${lab(r)}. ${ct(CV[r[1]])} + ${ct(CV[r[0]])} = ${ct(v(r))}.`);
}
/** "Which coin is worth the same as 5 dimes?" */
function sameAs16(rnd: Rnd, level: Level): Question {
  const [k, s, b] = pick(rnd, [[5, "d", "h"], [2, "q", "h"], [4, "q", "u"], [10, "d", "u"], [2, "h", "u"], [10, "n", "h"]] as [number, Coin, Coin][]), v = k * CV[s];
  return textQ(level, `Which coin is worth the same as ${nC(k, s)}?`, aC16(b), shuffled(rnd, ALLC16.filter((x) => x !== b && x !== s)).map((x) => [aC16(x), `${cap(aC16(x))} is worth ${ct(CV[x])}, and ${nC(k, s)} make ${ct(v)}.`]),
    `${aC16(b)}. ${nC(k, s)} make ${ct(v)}, and ${aC16(b)} is worth ${ct(CV[b])}.`);
}
/** A group of coins with a quarter or more: kinds in `kinds`, worth lo to hi, at most 10 coins. */
function group16(rnd: Rnd, kinds: Coin[], lo: number, hi: number): Partial<Record<Coin, number>> {
  for (;;) {
    const g: Partial<Record<Coin, number>> = {};
    for (const c of kinds) g[c] = int(rnd, 1, c === "q" ? 3 : c === "d" ? 4 : c === "n" ? 3 : 6);
    if (worth13(g) >= lo && worth13(g) <= hi && listOf13(g).length <= 10) return g;
  }
}
/** The likely mistakes of counting a group of coins. */
function coinWrongs16(g: Partial<Record<Coin, number>>): [number, string][] {
  const v = worth13(g), n = listOf13(g).length, cnt = countOn13(g), l: [number, string][] = [[n, `${n} is how many coins there are. Each coin has its own value. ${cnt}`]];
  if (g.q) l.push([v - 5 * g.q, `A quarter is worth 25¢, not 20¢. ${cnt}`], [v - 15 * g.q, `A quarter is worth 25¢, not 10¢. ${cnt}`]);
  if (g.n) l.push([v + 5 * g.n, `A nickel is worth 5¢, not 10¢. ${cnt}`]);
  l.push([v + 10, `Count again. ${cnt}`], [v - 1, `Count again. ${cnt}`], [v + 1, `Count again. ${cnt}`], [v - 10, `Count again. ${cnt}`]);
  return l;
}
/** "Count the coins. How many cents are there in all?" (biggest first, or `mixed` up). */
function countQ16(rnd: Rnd, level: Level, kinds: Coin[], mixed: boolean, lo: number, hi: number): Question {
  const g = group16(rnd, kinds, lo, hi), v = worth13(g), list = mixed ? shuffled(rnd, listOf13(g)) : listOf13(g);
  return centsQ(level, "Count the coins. How many cents are there in all?", v, coinWrongs16(g), `${ct(v)}. ${countOn13(g)}`, { pic: { kind: "coins", list } });
}
/** "Sam has 2 quarters, 1 dime and 3 pennies. How much money does Sam have?" */
function wordsQ16(rnd: Rnd, level: Level, kinds: Coin[], lo: number, hi: number): Question {
  const g = group16(rnd, kinds, lo, hi), v = worth13(g), N = pick(rnd, NAMES);
  return centsQ(level, `${N} has ${said13(g)}. How much money does ${N} have?`, v, coinWrongs16(g), `${ct(v)}. ${countOn13(g)}`);
}
/** "Ana has these coins. How many more cents make 100¢?" */
function toDollar16(rnd: Rnd, level: Level, kinds: Coin[]): Question {
  const g = group16(rnd, kinds, 40, 95), v = worth13(g), r = 100 - v, N = pick(rnd, NAMES), how = `${N} has ${ct(v)}: count on from ${v} to 100.`;
  return centsQ(level, `${N} has these coins. How many more cents make 100¢?`, r, [[v, `${ct(v)} is how much ${N} has. ${how}`], ...shuffled(rnd, [[r + 10, how], [r - 10, how], [r + 5, how], [r - 5, how]] as [number, string][])], `${ct(r)}. ${how} ${v} + ${r} = 100.`,
    { pic: { kind: "coins", list: listOf13(g) } });
}
/** "How many nickels are worth the same as 3 dimes?" */
function nickelsFor16(rnd: Rnd, level: Level, from: "d" | "q"): Question {
  const k = int(rnd, 2, from === "q" ? 3 : 6), [s, v] = from === "q" ? pick(rnd, [["n", 5], ["p", 1]] as [Coin, number][]) : (["n", 5] as [Coin, number]), total = k * CV[from], r = total / v;
  const by = `${nC(k, from)} make ${ct(total)}; count by ${v}s up to ${total}.`;
  return numQ(level, `How many ${CN[s][1]} are worth the same as ${nC(k, from)}?`, r, [[k, `${k} ${CN[s][1]} make ${ct(k * v)}. ${by}`], [total, `${total} is the value in cents. ${by}`], ...shuffled(rnd, [[r + 1, by], [r - 1, by], [r + 2, by]] as [number, string][])], `${r}. ${by}`, {}, 120);
}
/** "Which group of coins is worth the same as 1 quarter and 1 dime?" */
function eqGroup16(rnd: Rnd, level: Level, lo: number, hi: number): Question {
  for (;;) {
    const g = group16(rnd, pick(rnd, [["q", "d"], ["q", "n"]] as Coin[][]), lo, hi), v = worth13(g), { ok, bad } = groups13(rnd, v, ["d", "n"]), size = (x: Partial<Record<Coin, number>>) => listOf13(x).length;
    const r = ok.filter((x) => (x.d ?? 0) > 0 && (x.n ?? 0) > 0).sort((x, y) => size(x) - size(y))[0];
    if (!r) continue;
    const ws = bad.filter((x) => Math.abs(size(x) - size(r)) <= 2 && (x.d ?? 0) > 0).slice(0, 6);
    if (ws.length < 3) continue;
    return textQ(level, `Which group of coins is worth the same as ${said13(g)}?`, said13(r), ws.map((x) => [said13(x), `${cap(said13(x))} make ${ct(worth13(x))}, but ${said13(g)} make ${ct(v)}.`]), `${said13(r)}. Both make ${ct(v)}: ${countOn13(r)}`);
  }
}
/** "Mei has 2 quarters. Tao has 5 dimes. Who has more money?" (sometimes the same). */
function whoMore16(rnd: Rnd, level: Level): Question {
  for (;;) {
    const [A, B] = shuffled(rnd, NAMES), ga = group16(rnd, ["q"], 25, 75), gb = group16(rnd, pick(rnd, [["d"], ["d", "n"], ["n"]] as Coin[][]), 10, 80), va = worth13(ga), vb = worth13(gb);
    if (Math.abs(va - vb) > 15 || listOf13(gb).length <= listOf13(ga).length) continue;
    const [x, y] = rnd() < 0.5 ? [[A, ga, va], [B, gb, vb]] as const : [[A, gb, vb], [B, ga, va]] as const, why = `${x[0]}: ${said13(x[1])} = ${ct(x[2])}. ${y[0]}: ${said13(y[1])} = ${ct(y[2])}.`;
    const r = x[2] === y[2] ? "They have the same" : x[2] > y[2] ? x[0] : y[0];
    return textQ(level, `${x[0]} has ${said13(x[1])}. ${y[0]} has ${said13(y[1])}. Who has more money?`, r, [[x[0], why], [y[0], why], ["They have the same", why], ["You cannot tell", `You can tell from the values of the coins. ${why}`]].filter(([o]) => o !== r),
      `${r}. ${why}`);
  }
}
/** "Which group is NOT worth 50¢?" */
function notSame16(rnd: Rnd, level: Level): Question {
  for (;;) {
    const v = pick(rnd, [30, 35, 40, 45, 50, 55, 60, 75]), { ok } = groups13(rnd, v, ["q", "d", "n"]), near = groups13(rnd, v + pick(rnd, [-5, 5, 10, -10]), ["q", "d", "n"]).ok;
    const good = ok.filter((x) => listOf13(x).length <= 8).slice(0, 3), bad = near.find((x) => listOf13(x).length <= 8);
    if (good.length < 3 || !bad || new Set([...good, bad].map(said13)).size !== 4) continue;
    return textQ(level, `Which group is NOT worth ${ct(v)}?`, said13(bad), good.map((x) => [said13(x), `${cap(said13(x))} make ${ct(v)}. ${countOn13(x)}`]), `${said13(bad)}. ${cap(said13(bad))} make ${ct(worth13(bad))}. ${countOn13(bad)}`);
  }
}
/** Money stories. */
type Mw16 = "left" | "both" | "need" | "moreThan" | "spend" | "compare";
function money16(rnd: Rnd, level: Level, kind: Mw16): Question {
  const [N, M] = shuffled(rnd, NAMES), [t1, t2] = shuffled(rnd, TOYS13);
  if (kind === "both") { const [a, b] = twoDigit10(rnd, 50, 99, level !== "easy"); return centsAdd16(rnd, level, `A ${t1} costs ${ct(a)} and a ${t2} costs ${ct(b)}. How much do both cost?`, a, b); }
  if (kind === "moreThan") { const [a, b] = twoDigit10(rnd, 40, 99, level !== "easy"); return centsAdd16(rnd, level, `${N} has ${ct(a)}. ${M} has ${ct(b)} more than ${N}. How much money does ${M} have?`, a, b); }
  if (kind === "need") { const [a, b] = subPair16(rnd, 40, 99, false, level === "hard" || rnd() < 0.5); return centsSub16(rnd, level, `${N} wants a ${t1} for ${ct(a)}. ${N} has ${ct(b)}. How much more money does ${N} need?`, a, b); }
  if (kind === "compare") { const [a, b] = subPair16(rnd, 40, 99, false, true); return centsSub16(rnd, level, `${N} has ${ct(a)} and ${M} has ${ct(b)}. How much more money does ${N} have than ${M}?`, a, b); }
  if (kind === "spend") { const k = int(rnd, 2, 3), a = 25 * k, b = notTen(rnd, 11, a - 6); return centsSub16(rnd, level, `${N} has ${nC(k, "q")}. ${N} spends ${ct(b)}. How much money is left?`, a, b); }
  const g = group16(rnd, ["q", "d"], 45, 95), a = worth13(g), b = notTen(rnd, 11, a - 6);
  return centsSub16(rnd, level, `${N} has ${said13(g)}. ${N} buys a ${t1} for ${ct(b)}. How much money is left?`, a, b);
}
/** A sum of money: the likely mistakes of the sum, written with ¢. */
const centsAdd16 = (rnd: Rnd, level: Level, q: string, a: number, b: number) => centsQ(level, q, a + b, [...shuffled(rnd, sumWrongs(a, b)), ...shuffled(rnd, near10(a + b, how10(a, b))), [a, "That is only one of the amounts: add both."]], `${ct(a + b)}. ${cap(how10(a, b))}.`);
/** A difference of money: the likely mistakes of the difference, written with ¢. */
const centsSub16 = (rnd: Rnd, level: Level, q: string, a: number, b: number) => centsQ(level, q, a - b, [...shuffled(rnd, subWrongs16(a, b)), ...shuffled(rnd, nearSub16(a - b, howSub16(a, b)))], `${ct(a - b)}. ${cap(howSub16(a, b))}.`);
/** "You have these coins. Can you buy a kite for 47¢?" (answers like "Yes, 3¢ left"). */
function enough16(rnd: Rnd, level: Level, big: boolean, words: boolean): Question {
  for (;;) {
    const g = group16(rnd, ["q", "d", "n", "p"].filter((c) => c === "q" || rnd() < 0.6) as Coin[], 30, 95), have = worth13(g), diff = big ? pick(rnd, [-20, -10, 10, 20]) : pick(rnd, [-7, -5, -4, -3, -2, 0, 2, 3, 4, 5, 7]), cost = have - diff;
    if (cost < 15 || cost > 99) continue;
    const t = pick(rnd, TOYS13), N = pick(rnd, NAMES), cnt = countOn13(g), why = `${words ? `${N} has` : "You have"} ${ct(have)}. ${cnt}`;
    const cands = [[enough13(-diff), `${why} ${have > cost ? `${ct(have)} is more than ${ct(cost)}` : have < cost ? `${ct(have)} is less than ${ct(cost)}` : "That is the price"}.`], ...(diff ? [[enough13(0), `${why} That is not ${ct(cost)}.`]] : []),
      ...shuffled(rnd, [diff + 10, diff - 10, diff + 5, diff - 5].filter((x) => x).map((x) => [enough13(x), `${why} Count on from ${ct(Math.min(have, cost))} to ${ct(Math.max(have, cost))}.`]))];
    const right = `${enough13(diff)}. ${why} ${diff > 0 ? `${ct(cost)} + ${ct(diff)} = ${ct(have)}` : diff < 0 ? `${ct(have)} + ${ct(-diff)} = ${ct(cost)}` : `${ct(have)} is the price`}.`;
    return words ? textQ(level, `${N} has ${said13(g)}. A ${t} costs ${ct(cost)}. Does ${N} have enough money?`, enough13(diff), cands, right)
      : textQ(level, `You have these coins. Can you buy a ${t} for ${ct(cost)}?`, enough13(diff), cands, right, { pic: { kind: "coins", list: listOf13(g) } });
  }
}
/** "A kite costs 45¢, a ball 38¢, a top 25¢ and a puzzle 52¢. You have 3 quarters. Which two can you buy together?" */
function twoBuy16(rnd: Rnd, level: Level): Question {
  for (;;) {
    const ts = shuffled(rnd, TOYS13).slice(0, 4), ps = ts.map(() => int(rnd, 15, 55)), k = int(rnd, 2, 3), have = 25 * k;
    const all: [number, number][] = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]], sum = ([i, j]: [number, number]) => ps[i] + ps[j];
    const ok = all.filter((p) => sum(p) <= have), no = all.filter((p) => sum(p) > have);
    if (ok.length !== 1 || no.length < 3 || new Set(ps).size !== 4) continue;
    const lab = ([i, j]: [number, number]) => `the ${ts[i]} and the ${ts[j]}`;
    return textQ(level, `A ${ts[0]} costs ${ct(ps[0])}, a ${ts[1]} ${ct(ps[1])}, a ${ts[2]} ${ct(ps[2])} and a ${ts[3]} ${ct(ps[3])}. You have ${nC(k, "q")}. Which two can you buy together?`, lab(ok[0]),
      no.map((p) => [lab(p), `${ct(ps[p[0]])} + ${ct(ps[p[1]])} = ${ct(sum(p))}: more than your ${ct(have)}.`]), `${lab(ok[0])}. ${ct(ps[ok[0][0]])} + ${ct(ps[ok[0][1]])} = ${ct(sum(ok[0]))}, and you have ${ct(have)}.`);
  }
}
/** "Kai has 85¢. Kai buys a ball for 38¢. Is there enough left for a top for 45¢?" */
function thenEnough16(rnd: Rnd, level: Level): Question {
  for (;;) {
    const N = pick(rnd, NAMES), [t1, t2] = shuffled(rnd, TOYS13), h = int(rnd, 60, 99), a = notTen(rnd, 15, 50), diff = pick(rnd, [-6, -4, -3, -2, 0, 2, 3, 4, 6]), b = h - a - diff;
    if (b < 10 || a === b) continue;
    const left = h - a, why = `${ct(h)} − ${ct(a)} = ${ct(left)} left.`;
    return textQ(level, `${N} has ${ct(h)}. ${N} buys a ${t1} for ${ct(a)}. Is there enough left for a ${t2} for ${ct(b)}?`, enough13(diff), [[enough13(-diff), `${why} ${left > b ? `${ct(left)} is more than ${ct(b)}` : left < b ? `${ct(left)} is less than ${ct(b)}` : "That is the price"}.`],
      ...(diff ? [[enough13(0), `${why} That is not ${ct(b)}.`]] : []), ...shuffled(rnd, [diff + 10, diff - 10, diff + 5].filter((x) => x).map((x) => [enough13(x), `${why} Compare it with ${ct(b)}.`]))],
    `${enough13(diff)}. ${why} ${diff > 0 ? `${ct(left)} − ${ct(b)} = ${ct(diff)}` : diff < 0 ? `${ct(b)} − ${ct(left)} = ${ct(-diff)} more` : `${ct(left)} is just the price`}.`);
  }
}

// ---- 16-8 to 16-10: hundreds ----
const place16 = (n: number, tall = false): CountPic => ({ kind: "place", h: Math.floor(n / 100), t: td(n % 100), o: od(n), ...(tall ? { tall } : {}) });
const hd16 = (n: number) => Math.floor(n / 100);
const hs16 = (k: number) => `${k} ${k === 1 ? "hundred" : "hundreds"}`;
const hto16 = (h: number, t: number, o: number) => `${hs16(h)}, ${tens7(t)} and ${ones7(o)}`;
/** A three-digit number: the hundreds from lo to hi; `zero`: the tens or the ones are 0; `distinct`: three different digits. */
function three16(rnd: Rnd, lo: number, hi: number, zero = false, distinct = false): number {
  for (;;) {
    const h = int(rnd, lo, hi), t = zero ? (rnd() < 0.5 ? 0 : int(rnd, 1, 9)) : int(rnd, 1, 9), o = zero && t ? 0 : int(rnd, 1, 9), n = 100 * h + 10 * t + o;
    if ((!distinct || new Set(String(n)).size === 3) && (!zero || t === 0 || o === 0)) return n;
  }
}
/** "Count by hundreds: 300, 400, 500, ___" (or back, or from any number). */
function byH16(rnd: Rnd, level: Level, s: number, step: 100 | -100): Question {
  const r = s + 3 * step, l = [s, s + step, s + 2 * step];
  return numQ(level, `Count ${step > 0 ? "" : "back "}by hundreds: ${l.join(", ")}, ___`, r, [[s + 2 * step + step / 10, `That ${step > 0 ? "adds" : "takes away"} 10. By hundreds: ${s + 2 * step} ${step > 0 ? "+" : "−"} 100 = ${r}.`], [s + 2 * step + Math.sign(step), `That counts by 1. ${s + 2 * step} ${step > 0 ? "+" : "−"} 100 = ${r}.`],
    ...shuffled(rnd, [[r + step, `That skips one. ${s + 2 * step} ${step > 0 ? "+" : "−"} 100 = ${r}.`], [s + step, `${s + step} is already in the list.`]] as [number, string][])], `${r}. Each number is 100 ${step > 0 ? "more" : "less"}: only the hundreds digit changes.`, {}, 1000);
}
/** "Count the flats. Each flat is 100. How many is that?" */
function flats16(rnd: Rnd, level: Level, h: number): Question {
  return numQ(level, "Count the flats. Each flat is 100. How many is that?", 100 * h, [[h, `${h} is how many flats there are. Each is 100: count by hundreds.`], [10 * h, `Each flat is 100, not 10: count by hundreds.`], ...shuffled(rnd, [[100 * (h + 1), "Count the flats again."], [100 * (h - 1), "Count the flats again."]] as [number, string][])],
    `${100 * h}. Count by hundreds: ${seqOf(100, 100, h).join(", ")}.`, { pic: place16(100 * h) }, 1000);
}
/** "How many hundreds are in 700?" */
function hundredsIn16(rnd: Rnd, level: Level, h: number): Question {
  return numQ(level, `How many hundreds are in ${100 * h}?`, h, [[10 * h, `${10 * h} is how many tens. 10 tens make 1 hundred: ${100 * h} is ${hs16(h)}.`], [100 * h, `${100 * h} is the number. Count by hundreds to it.`], ...shuffled(rnd, [[h + 1, `${hs16(h + 1)} is ${100 * (h + 1)}.`], [h - 1, `${hs16(h - 1)} is ${100 * (h - 1)}.`]] as [number, string][])],
    `${h}. Count by hundreds: ${seqOf(100, 100, h).join(", ")}: ${hs16(h)}.`, {}, 1000);
}
/** "10 tens make 1 hundred. How many tens make 400?" (or 340). */
function tensIn16(rnd: Rnd, level: Level, n: number): Question {
  const k = n / 10;
  return numQ(level, `10 tens make 1 hundred. How many tens make ${n}?`, k, [[hd16(n), `That is the number of hundreds. Each hundred is 10 tens: ${hd16(n)} hundreds is ${10 * hd16(n)} tens${n % 100 ? `, and ${tens7(td(n % 100))} more` : ""}.`], [n, `${n} is the number. How many tens is it?`],
    ...shuffled(rnd, [k + 10, k - 10, k + 1].map((w): [number, string] => [w, `${w} tens make ${10 * w}, not ${n}.`]))], `${k}. ${hs16(hd16(n))} is ${10 * hd16(n)} tens${n % 100 ? `, and ${tens7(td(n % 100))} more make ${k}` : ""}: ${k} tens is ${n}.`, {}, 1000);
}
/** "Which number is missing? 300, 400, ___, 600" */
function missH16(rnd: Rnd, level: Level, s: number): Question {
  const r = s + 200;
  return numQ(level, `Which number is missing? ${s}, ${s + 100}, ___, ${s + 300}`, r, [[s + 110, "That adds 10. Count by hundreds."], [s + 201, "Count by hundreds: only the hundreds digit changes."], ...shuffled(rnd, [[s + 400, "That comes after the last number."], [s + 250, "Count by hundreds."]] as [number, string][])],
    `${r}. ${s + 100} + 100 = ${r}, and ${r} + 100 = ${s + 300}.`, {}, 1000);
}
/** The likely mistakes of a three-digit number: digits swapped, a zero left out or written apart, 10 or 100 off. */
function threeWrongs16(n: number): [number, string][] {
  const h = hd16(n), t = td(n % 100), o = od(n), l: [number, string][] = [];
  if (o !== t) l.push([100 * h + 10 * o + t, `That swaps the tens and the ones: ${hto16(h, t, o)}.`]);
  if (t === 0) l.push([10 * h + o, `The 0 tens must be written: ${hto16(h, t, o)} is ${n}.`], [1000 * h + o, `${100 * h} and ${o} are not written side by side: they make ${n}.`]);
  if (o === 0 && t) l.push([10 * h + t, `The 0 ones must be written: ${hto16(h, t, o)} is ${n}.`], [1000 * h + 10 * t, `${100 * h} and ${10 * t} are not written side by side: they make ${n}.`]);
  if (h !== t && t) l.push([100 * t + 10 * h + o, `That swaps the hundreds and the tens: ${hto16(h, t, o)}.`]);
  l.push([n + 10, `That is one ten too many: ${hto16(h, t, o)}.`], [n - 100, `That is one hundred too few: ${hto16(h, t, o)}.`], [n + 100, `That is one hundred too many: ${hto16(h, t, o)}.`], [n - 10, `That is one ten too few: ${hto16(h, t, o)}.`]);
  return l;
}
/** "4 hundreds, 2 tens and 7 ones make which number?" (`mixed`: the parts said out of order). */
function fromParts16(rnd: Rnd, level: Level, n: number, mixed: boolean): Question {
  const h = hd16(n), t = td(n % 100), o = od(n), parts = [hs16(h), tens7(t), ones7(o)], said = mixed ? shuffled(rnd, [[2, 0, 1], [1, 2, 0], [2, 1, 0], [1, 0, 2]])[0].map((i) => parts[i]) : parts;
  return numQ(level, `${said[0]}, ${said[1]} and ${said[2]} make which number?`.replace(/^./, (x) => x.toUpperCase()), n, [...(mixed && o !== h ? [[100 * o + 10 * t + h, `Write the hundreds first, then the tens, then the ones, whatever order they are said in.`]] as [number, string][] : []), ...threeWrongs16(n)],
    `${n}. ${cap(hto16(h, t, o))}: ${100 * h} + ${10 * t} + ${o}.`, {}, 9999);
}
/** "How many hundreds, tens and ones are in 528?" */
function toParts16(rnd: Rnd, level: Level, n: number): Question {
  const h = hd16(n), t = td(n % 100), o = od(n), cands: string[][] = [];
  for (const [x, y, z] of shuffled(rnd, [[h, o, t], [o, t, h], [t, h, o], [h, t + 1, o], [h + 1, t, o], [h, t, o + 1], [h - 1, t, o], [h, t - 1, o], [h, t, o - 1]] as [number, number, number][]))
    if (x >= 1 && x <= 9 && y >= 0 && z >= 0 && y <= 9 && z <= 9 && 100 * x + 10 * y + z !== n) cands.push([hto16(x, y, z), `That makes ${100 * x + 10 * y + z}. In ${n} the digits are ${h} hundreds, ${t} tens and ${o} ones.`]);
  return textQ(level, `How many hundreds, tens and ones are in ${n}?`, hto16(h, t, o), cands, `${hto16(h, t, o)}. The first digit is the hundreds, the next the tens, the last the ones.`);
}
/** "What number do the blocks show?" */
const modelNum16 = (rnd: Rnd, level: Level, n: number) => numQ(level, "What number do the blocks show?", n, [[hd16(n) + td(n % 100) + od(n), `That counts every block as 1. A flat is 100 and a rod is 10.`] as [number, string], ...shuffled(rnd, threeWrongs16(n))],
  `${n}. ${hs16(hd16(n))} (flats), ${tens7(td(n % 100))} (rods) and ${ones7(od(n))} (cubes): ${n}.`, { pic: place16(n) }, 9999);
/** "Which blocks show 243?" */
function modelPick16(rnd: Rnd, level: Level, n: number): Question {
  const h = hd16(n), t = td(n % 100), o = od(n), lab = (x: number, y: number, z: number) => `${x} ${x === 1 ? "flat" : "flats"}, ${y} ${y === 1 ? "rod" : "rods"}, ${z} ${z === 1 ? "cube" : "cubes"}`;
  const opts: Opt[] = [{ label: lab(h, t, o), pic: place16(n, true), ok: true, why: `${hs16(h)}, ${tens7(t)} and ${ones7(o)}: ${n}.` }];
  for (const [x, y, z] of shuffled(rnd, [[h, o, t], [t, h, o], [o, t, h], [h, t + 1, o], [h + 1, t, o], [h, t, o + 1], [h - 1, t, o]] as [number, number, number][])) {
    if (opts.length === 4) break;
    if (x < 1 || y > 9 || z > 9 || x > 5 || 100 * x + 10 * y + z === n || opts.some((p) => p.label === lab(x, y, z))) continue;
    opts.push({ label: lab(x, y, z), pic: place16(100 * x + 10 * y + z, true), ok: false, why: `These blocks show ${100 * x + 10 * y + z}, not ${n}.` });
  }
  return pickOne(rnd, level, `Which blocks show ${n}?`, opts);
}
/** "Add 1 more rod to these blocks. Which number do they show now?" (or 1 more flat). */
function modelAdd16(_rnd: Rnd, level: Level, n: number, what: "rod" | "flat"): Question {
  const k = what === "rod" ? 10 : 100, r = n + k;
  return numQ(level, `Add 1 more ${what} to these blocks. Which number do they show now?`, r, [[n, `${n} is before you add the ${what}.`], [n + 1, `A ${what} is ${k}, not 1.`], [n + (k === 10 ? 100 : 10), `A ${what} is ${k}, not ${k === 10 ? 100 : 10}.`], [r + k, `Only 1 more ${what}: ${n} + ${k}.`]],
    `${r}. The blocks show ${n}; 1 more ${what} is ${k} more: ${r}.${what === "rod" && td(n % 100) === 9 ? " 10 rods make a new hundred." : ""}`, { pic: place16(n) }, 9999);
}
/** "How many tens are in 340?" (all the tens, the hundreds too). */
const tensAll16 = (rnd: Rnd, level: Level, n: number) => tensIn16(rnd, level, n);
/** "What is the value of the 4 in 547?" (`first`: a digit that is there twice: "the first 3 in 353"). */
function valueOf16(_rnd: Rnd, level: Level, n: number, place: "h" | "t" | "o", first = false): Question {
  const s = String(n), i = { h: 0, t: 1, o: 2 }[place], dg = Number(s[i]), v = dg * [100, 10, 1][i], nm = ["hundreds", "tens", "ones"][i];
  const ws: [number, string][] = [[dg, `${dg} is the digit. In the ${nm} place it is worth ${v}.`], ...[100, 10, 1].filter((m) => m * dg !== v).map((m): [number, string] => [m * dg, `The ${dg} is in the ${nm} place: it is worth ${v}.`]), [n, `${n} is the whole number. The ${dg} alone is worth ${v}.`]];
  return numQ(level, `What is the value of the ${first ? "first " : ""}${dg} in ${n}?`, v, ws, `${v}. The ${first ? "first " : ""}${dg} is in the ${nm} place: ${dg} ${nm} is ${v}.`, {}, 9999);
}
/** "Which digit is in the tens place of 382?" */
function placeOf16(rnd: Rnd, level: Level, n: number, place: "h" | "t" | "o"): Question {
  const s = String(n), i = { h: 0, t: 1, o: 2 }[place], dg = Number(s[i]), nm = ["hundreds", "tens", "ones"][i], others = [0, 1, 2].filter((j) => j !== i);
  return numQ(level, `Which digit is in the ${nm} place of ${n}?`, dg, [...others.map((j): [number, string] => [Number(s[j]), `${s[j]} is in the ${["hundreds", "tens", "ones"][j]} place.`]), ...shuffled(rnd, [[dg * [100, 10, 1][i], `That is the value of the digit. The digit itself is ${dg}.`], [(dg + 1) % 10, `Look again: the ${nm} place of ${n} holds ${dg}.`], [(dg + 9) % 10, `Look again: the ${nm} place of ${n} holds ${dg}.`]] as [number, string][]), [(dg + 3) % 10, `Look again: the ${nm} place of ${n} holds ${dg}.`], [(dg + 5) % 10, `Look again: the ${nm} place of ${n} holds ${dg}.`]],
    `${dg}. ${n}: ${s[0]} in the hundreds place, ${s[1]} in the tens place, ${s[2]} in the ones place.`, {}, 999);
}
/** "In which number does the 6 have a value of 60?" */
function whichHas16(rnd: Rnd, level: Level, dg: number, place: "h" | "t" | "o"): Question {
  const i = { h: 0, t: 1, o: 2 }[place], v = dg * [100, 10, 1][i], nm = (j: number) => ["hundreds", "tens", "ones"][j];
  const with_ = (j: number) => { for (;;) { const d = [int(rnd, 1, 9), int(rnd, 0, 9), int(rnd, 0, 9)]; d[j] = dg; const s = d.join(""); if (s.split("").filter((x) => x === String(dg)).length === 1) return Number(s); } };
  const r = with_(i), ws = [0, 1, 2].filter((j) => j !== i), opts: number[] = [];
  for (let k = 0; opts.length < 3; k++) { const x = with_(ws[k % 2]); if (x !== r && !opts.includes(x)) opts.push(x); }
  return make(level, `In which number does the ${dg} have a value of ${v}?`, String(r), opts.map((x) => { const j = String(x).indexOf(String(dg)); return [String(x), `In ${x} the ${dg} is in the ${nm(j)} place: it is worth ${dg * [100, 10, 1][j]}.`] as [string, string]; }),
    `${r}. The ${dg} is in the ${nm(i)} place: ${v}.`, { shuffle: true });
}
/** Expanded form: "500 + 60 + 2" (no part for a 0 digit). */
const expd16 = (n: number) => [100 * hd16(n), 10 * td(n % 100), od(n)].filter((x) => x).join(" + ");
/** "500 + 60 + 2 = ___" (`order`: the parts in another order). */
function toStd16(rnd: Rnd, level: Level, n: number, order = false): Question {
  const parts = [100 * hd16(n), 10 * td(n % 100), od(n)].filter((x) => x), e = order ? (parts.length === 3 ? [parts[2], parts[0], parts[1]] : [parts[1], parts[0]]).join(" + ") : parts.join(" + ");
  return numQ(level, `${e} = ___`, n, [[hd16(n) + td(n % 100) + od(n), `${e} is not ${hd16(n)} + ${td(n % 100)} + ${od(n)}: each part has its own place.`] as [number, string], ...shuffled(rnd, threeWrongs16(n))], `${n}. ${expd16(n)} is ${hto16(hd16(n), td(n % 100), od(n))}: ${n}.`, {}, 9999);
}
/** "Which is 562 in expanded form?" */
function toExp16(rnd: Rnd, level: Level, n: number): Question {
  const h = hd16(n), t = td(n % 100), o = od(n), e = (x: number, y: number, z: number) => [x, y, z].filter((v) => v).join(" + "), cands: string[][] = [];
  cands.push([[h, t, o].join(" + "), `Those are the digits. Each digit is worth its place: ${expd16(n)}.`]);
  if (t && o) cands.push([e(100 * h, t, o), `The ${t} is in the tens place: it is worth ${10 * t}.`]);
  if (o !== t) cands.push([e(100 * h, 10 * o, t), `That swaps the tens and the ones: ${expd16(n)}.`]);
  if (t && o) cands.push([e(100 * h, 10 * t, 10 * o), `The ${o} is in the ones place: it is worth ${o}.`]);
  cands.push([e(10 * h, 10 * t, o), `The ${h} is in the hundreds place: it is worth ${100 * h}.`], [e(100 * h, 100 * t, o), `The ${t} is in the tens place: it is worth ${10 * t}.`]);
  return textQ(level, `Which is ${n} in expanded form?`, expd16(n), shuffled(rnd, cands), `${expd16(n)}. ${cap(hto16(h, t, o))}.`);
}
/** "562 = 500 + ___ + 2" */
function missExp16(rnd: Rnd, level: Level, n: number): Question {
  const h = hd16(n), t = td(n % 100), o = od(n), v = 10 * t;
  return numQ(level, `${n} = ${100 * h} + ___ + ${o}`, v, [[t, `The ${t} is in the tens place: it is worth ${v}.`], [100 * t, `The ${t} is in the tens place, not the hundreds: ${v}.`], ...shuffled(rnd, [[v + 10, `That makes ${n + 10}, not ${n}.`], [v - 10, `That makes ${n - 10}, not ${n}.`]] as [number, string][]), [n - 100 * h, `${n - 100 * h} is the tens and the ones together; the ${o} is already there.`]],
    `${v}. ${100 * h} + ${v} + ${o} = ${n}.`, {}, 999);
}
/** Number words to 1,000: "four hundred six". */
const words16 = (n: number) => (n === 1000 ? "one thousand" : `${WORD[hd16(n)]} hundred${n % 100 ? ` ${W(n % 100)}` : ""}`);
/** "How do you write four hundred six with digits?" */
function writeDig16(_rnd: Rnd, level: Level, n: number): Question {
  if (n === 1000) return numQ(level, "How do you write one thousand with digits?", 1000, [[100, "100 is one hundred. Ten hundreds make one thousand: 1000."], [10000, "That has too many zeros: one thousand is 1000, ten hundreds."], [1001, "1001 is one thousand one."], [900, "900 is nine hundred. One more hundred makes 1000."]], "1000. Ten hundreds make one thousand: 1000.", {}, 99999);
  const w = (x: number): [number, string] => [x, x >= 1000 ? `${cap(words16(n))} is not ${100 * hd16(n)} and ${n % 100} written side by side: ${n}.` : x < 100 ? `That is ${W(x)}: ${words16(n)} has ${hs16(hd16(n))}, so it has 3 digits.` : `That is ${words16(x)}, not ${words16(n)}.`];
  const r = n % 100, side = Number(`${100 * hd16(n)}${r}`), ws = [...(r && r < 10 ? [side, 10 * hd16(n) + r, 100 * hd16(n) + 10 * r] : r % 10 === 0 ? [side, 10 * hd16(n) + td(r), 100 * hd16(n) + td(r)] : [side, 100 * hd16(n) + 10 * od(r) + td(r)]), n + 10 < 1000 ? n + 10 : n - 10, n - 100, n + 1];
  return numQ(level, `How do you write ${words16(n)} with digits?`, n, ws.filter((x) => x !== n && x > 0).map(w), `${n}. ${cap(hto16(hd16(n), td(r), od(r)))}.`, {}, 99999);
}
/** "Which words name 572?" */
function writeWords16(_rnd: Rnd, level: Level, n: number): Question {
  const h = hd16(n), r = n % 100, t = td(r), o = od(r), cands: number[] = [];
  if (r >= 13 && r <= 19) cands.push(100 * h + 10 * o);
  if (t >= 2 && o === 0 && t <= 9) cands.push(100 * h + 10 + t);
  if (o && t && o !== t) cands.push(100 * h + 10 * o + t);
  if (r && r < 10) cands.push(100 * h + 10 * r);
  cands.push(100 * (h % 9 + 1) + r, n + 10 > 999 ? n - 20 : n + 10, n + 1, n - 1, n - 100);
  return textQ(level, `Which words name ${n}?`, words16(n), cands.filter((x) => x !== n && x < 1000 && x >= 100).map((x) => [words16(x), `${cap(words16(x))} is ${x}, not ${n}.`]), `${words16(n)}. ${cap(hto16(h, t, o))}.`);
}

const T16 = {
  evenShapes: (rnd: Rnd): Question[] => [pairsQ16(rnd, "easy", int(rnd, 4, 11), false), pairsCount16(rnd, "easy", int(rnd, 6, 12), false), pairsQ16(rnd, "medium", int(rnd, 9, 16), true), oneMore16(rnd, "medium", int(rnd, 8, 15)),
    pairsQ16(rnd, "hard", int(rnd, 13, 20), true), pairsCount16(rnd, "hard", int(rnd, 13, 20), true)],
  even20: (rnd: Rnd): Question[] => [dblQ16(rnd, "easy", int(rnd, 4, 12)), whichNum16(rnd, "easy", 2, 12, pk16(rnd, "even", "odd")), dblQ16(rnd, "medium", int(rnd, 13, 20)), whichNum16(rnd, "medium", 11, 20, pk16(rnd, "even", "odd")),
    onlyList16(rnd, "hard", pk16(rnd, "even", "odd"), 1, 20), countPar16(rnd, "hard", pk16(rnd, "even", "odd"), ...((a) => [a, a + int(rnd, 5, 8)] as [number, number])(int(rnd, 3, 11)))],
  even100: (rnd: Rnd): Question[] => [ends16(rnd, "easy", int(rnd, 21, 59)), whichNum16(rnd, "easy", 21, 59, pk16(rnd, "even", "odd")), ends16(rnd, "medium", int(rnd, 60, 99)), greatest16(rnd, "medium", int(rnd, 31, 99), pk16(rnd, "even", "odd")),
    sumPar16(rnd, "hard", pk16(rnd, "even", "odd")), countPar16(rnd, "hard", pk16(rnd, "even", "odd"), ...((a) => [a, a + int(rnd, 6, 10)] as [number, number])(int(rnd, 41, 85)))],
  evenLine: (rnd: Rnd): Question[] => [lineBox16(rnd, "easy", int(rnd, 0, 10), "all"), lineBox16(rnd, "easy", int(rnd, 10, 20), "all"), lineCount16(rnd, "medium", int(rnd, 20, 50), pk16(rnd, "even", "odd")), lineJump16(rnd, "medium", int(rnd, 20, 50)),
    lineBox16(rnd, "hard", int(rnd, 50, 89), pk16(rnd, "some", "ends")), lineCount16(rnd, "hard", int(rnd, 50, 88), pk16(rnd, "even", "odd"))],
  evenNext: (rnd: Rnd): Question[] => [nextPar16(rnd, "easy", int(rnd, 3, 18), pk16(rnd, "even", "odd"), "after"), nextPar16(rnd, "easy", int(rnd, 4, 19), pk16(rnd, "even", "odd"), "before"), between16(rnd, "medium", int(rnd, 20, 60), pk16(rnd, "even", "odd")),
    nextPar16(rnd, "medium", int(rnd, 21, 97), pk16(rnd, "even", "odd"), pk16(rnd, "after", "before")), nextTwo16(rnd, "hard", int(rnd, 30, 94), pk16(rnd, "even", "odd")), backSeq16(rnd, "hard", int(rnd, 40, 99))],
  arrays: (rnd: Rnd): Question[] => [arrSent16(rnd, "easy", int(rnd, 2, 3), int(rnd, 3, 5), "rows"), arrTotal16(rnd, "easy", int(rnd, 2, 3), int(rnd, 2, 4)), arrSent16(rnd, "medium", int(rnd, 3, 4), int(rnd, 3, 5), "columns"), arrMake16(rnd, "medium", int(rnd, 3, 5), int(rnd, 2, 5)),
    arrTotal16(rnd, "hard", int(rnd, 4, 5), int(rnd, 4, 5)), arrStory16(rnd, "hard", int(rnd, 2, 5), int(rnd, 3, 5))],
  chartAdd: (rnd: Rnd): Question[] => [chartMid16(rnd, "easy", ...twoDigit10(rnd, 40, 70, true)), chartNine16(rnd, "easy", notTen(rnd, 12, 80), 9), chartSum16(rnd, "medium", ...twoDigit10(rnd, 50, 80, true)),
    chartNine16(rnd, "medium", notTen(rnd, 12, 60), pick(rnd, [19, 29])), whichNew16(rnd, "hard"), story16Add(rnd, "hard", ...twoDigit10(rnd, 70, 100, true))],
  breakAdd: (rnd: Rnd): Question[] => [brkTens16(rnd, "easy", ...twoDigit10(rnd, 40, 70, false)), brkWhich16(rnd, "easy", ...twoDigit10(rnd, 40, 70, false)), brkMid16(rnd, "medium", ...twoDigit10(rnd, 50, 90, true)), brkBoth16(rnd, "medium", ...twoDigit10(rnd, 50, 90, true)),
    brkSum16(rnd, "hard", ...twoDigit10(rnd, 60, 100, true)), brkTen16(rnd, "hard", ...twoDigit10(rnd, 60, 100, true))],
  chartSub: (rnd: Rnd): Question[] => [chartUp16(rnd, "easy", ...subPair16(rnd, 40, 79, false, true)), chartSubNine16(rnd, "easy", notTen(rnd, 21, 79), 9), subQ16(rnd, "medium", ...((p) => [`Use the hundred chart: ${p[0]} − ${p[1]} = ___`, p[0], p[1], { pic: hund9([p[0]]) }] as const)(subPair16(rnd, 50, 99, false, true))),
    chartSubNine16(rnd, "medium", notTen(rnd, 41, 99), pick(rnd, [19, 29])), whichBreak16(rnd, "hard", false), storySub16(rnd, "hard", ...subPair16(rnd, 60, 99, false, true))],
  subOne: (rnd: Rnd): Question[] => [subQ16(rnd, "easy", ...((p) => [`${p[0]} − ${p[1]} = ___`, p[0], p[1]] as const)(subPair16(rnd, 21, 59, true, false))), missSub16(rnd, "easy", ...subPair16(rnd, 21, 59, true, false)), whichDiff16(rnd, "medium", ...subPair16(rnd, 40, 89, true, false)),
    subQ16(rnd, "medium", ...((p) => [`${p[0]} − ${p[1]} = ___`, p[0], p[1]] as const)(subPair16(rnd, 60, 99, true, false))), missStart16(rnd, "hard", ...subPair16(rnd, 60, 99, true, false)), storySub16(rnd, "hard", ...subPair16(rnd, 60, 99, true, false))],
  subTwo: (rnd: Rnd): Question[] => [subQ16(rnd, "easy", ...((p) => [`${p[0]} − ${p[1]} = ___`, p[0], p[1]] as const)(subPair16(rnd, 30, 69, false, false))), tensFirst16(rnd, "easy", ...subPair16(rnd, 30, 69, false, false)), missSub16(rnd, "medium", ...subPair16(rnd, 40, 89, false, false)),
    whichDiff16(rnd, "medium", ...subPair16(rnd, 40, 89, false, false)), compare16(rnd, "hard", ...subPair16(rnd, 60, 99, false, false)), missStart16(rnd, "hard", ...subPair16(rnd, 60, 99, false, false))],
  breakSub: (rnd: Rnd): Question[] => [brkS1_16(rnd, "easy", ...subPair16(rnd, 21, 49, true, true)), brkSFirst16(rnd, "easy", ...subPair16(rnd, 21, 49, true, true)), brkSWhich16(rnd, "medium", ...subPair16(rnd, 30, 79, true, true, 5)), brkSBoth16(rnd, "medium", ...subPair16(rnd, 30, 79, true, true)),
    brkSDiff16(rnd, "hard", ...subPair16(rnd, 50, 99, true, true)), brkS1_16(rnd, "hard", ...subPair16(rnd, 50, 99, true, true))],
  completeSub: (rnd: Rnd): Question[] => [missSub16(rnd, "easy", ...subPair16(rnd, 21, 59, true, rnd() < 0.5)), missStart16(rnd, "easy", ...subPair16(rnd, 21, 59, true, false)), subQ16(rnd, "medium", ...((p) => [`${p[0]} − ${p[1]} = ___`, p[0], p[1]] as const)(subPair16(rnd, 40, 89, true, true))),
    whichTrue16(rnd, "medium", ...subPair16(rnd, 40, 89, true, rnd() < 0.5)), balance16(rnd, "hard", ...subPair16(rnd, 50, 99, true, true)), missStart16(rnd, "hard", ...subPair16(rnd, 60, 99, true, true))],
  subOneReg: (rnd: Rnd): Question[] => [subQ16(rnd, "easy", ...((p) => [`${p[0]} − ${p[1]} = ___`, p[0], p[1]] as const)(subPair16(rnd, 21, 49, true, true))), breakTen16(rnd, "easy", ...subPair16(rnd, 21, 59, true, true)), lineBack16(rnd, "medium", ...subPair16(rnd, 30, 79, true, true)),
    whichBreak16(rnd, "medium", true), storySub16(rnd, "hard", ...subPair16(rnd, 50, 99, true, true)), subQ16(rnd, "hard", ...((p) => [`${p[0]} − ${p[1]} = ___`, p[0], p[1]] as const)(subPair16(rnd, 60, 99, true, true)))],
  coinsAll: (rnd: Rnd): Question[] => [coinIs16(rnd, "easy"), coinWorth16(rnd, "easy"), coinsMake16(rnd, "medium"), orderCoins16(rnd, "medium"), twoCoins16(rnd, "hard"), sameAs16(rnd, "hard")],
  countCoins: (rnd: Rnd): Question[] => [countQ16(rnd, "easy", ["q", "p"], false, 26, 60), countQ16(rnd, "easy", ["q", "n"], false, 30, 90), countQ16(rnd, "medium", ["q", "d", "p"], true, 40, 99), wordsQ16(rnd, "medium", ["q", "d", "n"], 40, 99),
    countQ16(rnd, "hard", ["q", "d", "n", "p"], true, 60, 99), toDollar16(rnd, "hard", ["q", "d", "n"])],
  coinsSame: (rnd: Rnd): Question[] => [nickelsFor16(rnd, "easy", "d"), eqGroup16(rnd, "easy", 30, 50), nickelsFor16(rnd, "medium", "q"), whoMore16(rnd, "medium"), eqGroup16(rnd, "hard", 55, 90), notSame16(rnd, "hard")],
  moneyStories: (rnd: Rnd): Question[] => [money16(rnd, "easy", "both"), money16(rnd, "easy", "moreThan"), money16(rnd, "medium", "need"), money16(rnd, "medium", "left"), money16(rnd, "hard", "spend"), money16(rnd, "hard", "compare")],
  enough: (rnd: Rnd): Question[] => [enough16(rnd, "easy", true, false), enough16(rnd, "easy", true, false), enough16(rnd, "medium", false, false), enough16(rnd, "medium", false, true), twoBuy16(rnd, "hard"), thenEnough16(rnd, "hard")],
  hundreds: (rnd: Rnd): Question[] => [missH16(rnd, "easy", 100 * int(rnd, 1, 6)), flats16(rnd, "easy", int(rnd, 2, 9)), byH16(rnd, "medium", 100 * int(rnd, 4, 9), -100), hundredsIn16(rnd, "medium", int(rnd, 2, 9)),
    byH16(rnd, "hard", notTen(rnd, 11, 99) + 100 * int(rnd, 0, 3), 100), tensIn16(rnd, "hard", 100 * int(rnd, 2, 9))],
  convert: (rnd: Rnd): Question[] => [fromParts16(rnd, "easy", three16(rnd, 1, 5), false), toParts16(rnd, "easy", three16(rnd, 1, 9, false, true)), fromParts16(rnd, "medium", three16(rnd, 2, 9, true), false), fromParts16(rnd, "medium", three16(rnd, 2, 9), true),
    tensAll16(rnd, "hard", 10 * notTen(rnd, 21, 99)), fromParts16(rnd, "hard", three16(rnd, 2, 9, true), true)],
  models: (rnd: Rnd): Question[] => [modelNum16(rnd, "easy", three16(rnd, 1, 3)), modelNum16(rnd, "easy", three16(rnd, 1, 3, true)), modelPick16(rnd, "medium", three16(rnd, 1, 4, false, true)), modelAdd16(rnd, "medium", three16(rnd, 1, 5), pk16(rnd, "rod", "flat")),
    modelNum16(rnd, "hard", three16(rnd, 4, 8, rnd() < 0.5)), modelAdd16(rnd, "hard", 100 * int(rnd, 1, 6) + 90 + int(rnd, 0, 9), "rod")],
  digitValue: (rnd: Rnd): Question[] => [valueOf16(rnd, "easy", three16(rnd, 1, 9, false, true), pk16(rnd, "t", "o")), placeOf16(rnd, "easy", three16(rnd, 1, 9, false, true), pk16(rnd, "t", "o")), valueOf16(rnd, "medium", three16(rnd, 2, 9, false, true), "h"),
    whichHas16(rnd, "medium", int(rnd, 1, 9), pk16(rnd, "h", "t")), ((x, y) => valueOf16(rnd, "hard", 100 * x + 10 * y + x, "h", true))(int(rnd, 2, 9), int(rnd, 0, 9)), whichHas16(rnd, "hard", int(rnd, 1, 9), pk16(rnd, "t", "o"))],
  expanded: (rnd: Rnd): Question[] => [toStd16(rnd, "easy", three16(rnd, 2, 9)), toExp16(rnd, "easy", three16(rnd, 2, 9, false, true)), missExp16(rnd, "medium", three16(rnd, 2, 9)), toExp16(rnd, "medium", three16(rnd, 2, 9, true)),
    toStd16(rnd, "hard", three16(rnd, 2, 9, rnd() < 0.5), true), toStd16(rnd, "hard", three16(rnd, 2, 9, true))],
  words: (rnd: Rnd): Question[] => [writeDig16(rnd, "easy", three16(rnd, 1, 9)), writeWords16(rnd, "easy", three16(rnd, 1, 9)), writeDig16(rnd, "medium", 100 * int(rnd, 1, 9) + int(rnd, 1, 9)), writeWords16(rnd, "medium", 100 * int(rnd, 1, 9) + int(rnd, 13, 19)),
    writeDig16(rnd, "hard", rnd() < 0.25 ? 1000 : 100 * int(rnd, 1, 9) + 10 * int(rnd, 2, 9)), writeWords16(rnd, "hard", 100 * int(rnd, 1, 9) + pick(rnd, [int(rnd, 1, 9), 10 * int(rnd, 2, 9)]))],
};

const EO16: IntroPart = { heading: "Even and odd", text: "Pair things up. If every thing has a partner, the number is even; if one is left over, it is odd. Even numbers are doubles, like 9 + 9 = 18; odd numbers are a double and 1 more, like 9 + 9 + 1 = 19." };
const ONES16: IntroPart = { heading: "Look at the ones digit", text: "A number is even when its ones digit is 0, 2, 4, 6 or 8, and odd when it is 1, 3, 5, 7 or 9. The tens digit does not matter. Even and odd numbers take turns: after an even number comes an odd one." };
const ARR16I: IntroPart = { heading: "Arrays", text: "An array has equal rows and equal columns. Add the number in a row once for each row, or the number in a column once for each column. Both ways give the same total: 2 rows of 6 make 6 + 6 = 12, and the 6 columns of 2 make 12 too." };
const CH16: IntroPart = { heading: "Adding on the hundred chart", text: "Each row down is 10 more and each box to the right is 1 more. At the end of a row, go on at the start of the next row: that is a new ten. To add 9, go down 1 row and back 1 box; to add 19, down 2 rows and back 1." };
const BRK16: IntroPart = { heading: "Break apart to add", text: "Break the second number into tens and ones. Add the tens first, then the ones. Or break it to make the next ten: take from it what the first number needs to reach the ten, then add the rest." };
const CHS16: IntroPart = { heading: "Subtracting on the hundred chart", text: "Each row up is 10 less and each box to the left is 1 less. Past the start of a row, go on at the end of the row above. To take away 9, go up 1 row and 1 box to the right; to take away 19, up 2 rows and 1 to the right." };
const SUB16: IntroPart = { heading: "Tens and ones", text: "Take away the tens from the tens and the ones from the ones. If there are too few ones, break a ten into 10 ones first. To check, add back what you took away: you get the number you started with." };
const BRKS16: IntroPart = { heading: "Break apart to subtract", text: "Take away the ones of the first number to reach a ten, then take away the rest. Both sides of = must be the same amount: 111 − 6 = 105 and 110 − 5 = 105." };
const COIN16: IntroPart = { heading: "All the coins", text: "Penny 1¢, nickel 5¢, dime 10¢, quarter 25¢, half dollar 50¢, dollar coin 100¢ ($1). 2 quarters make a half dollar and 4 quarters make a dollar. Count the biggest coins first, then count on." };
const MON16: IntroPart = { heading: "Money problems", text: "Both together, or more than: add. What is left, how much more you need, or how much more one has: subtract. To buy, your money must be the price or more; what is over is left." };
const HUND16: IntroPart = { heading: "Hundreds", text: "10 ones make a ten and 10 tens make a hundred. A flat of blocks is 100, a rod is 10 and a cube is 1. Counting by hundreds changes only the hundreds digit. 10 hundreds make one thousand, 1000." };
const PV16: IntroPart = { heading: "Three digits", text: "In a three-digit number, the first digit tells the hundreds, the next the tens and the last the ones. A 0 holds a place: 4 hundreds and 6 ones is written with a 0 in the tens place. A digit is worth more the further left it is." };
const I16 = {
  evenShapes: [EO16, { heading: "Pairs", text: "Things already in pairs show it at once: is one left without a partner? Spread out, circle two at a time, or count them and look at the number. One more changes even to odd and odd to even." }, ex("11 buttons make 5 pairs and 1 left over: **odd**.")],
  even20: [EO16, { heading: "Lists and counts", text: "To find the even or odd numbers in a list, check each number. To count the even numbers from one number to another, say them all, then count only the even ones." }, ex("From 21 to 25: 22 and 24 are even, so **2** even numbers.")],
  even100: [ONES16, { heading: "Greatest and sums", text: "The greatest even number less than a number is the first even one counting back. Odd + odd and even + even make an even sum; odd + even makes an odd sum." }, ex("135 ends in 5: it is **odd**.")],
  evenLine: [ONES16, { heading: "On a number line", text: "Read the numbers on each side of a box to find its number. Count the ticks from a number you know. Jumps of 2 keep a number even or odd: they land on every other number." }, ex("From 101 to 105 the odd numbers are 101, 103 and 105: **3**.")],
  evenNext: [ONES16, { heading: "Before and after", text: "The next even number after an odd one is 1 more; after an even one, 2 more. Even numbers count by twos: 2, 4, 6. Odd numbers count by twos too: 1, 3, 5. Counting back by twos keeps them even or odd." }, ex("The odd number just before 120 is **119**.")],
  arrays: [ARR16I, { heading: "How many in each row", text: "When a number of things is put in equal rows, find the number for each row that adds up to the total, once for every row." }, ex("6 rows of 2 shells: **12** shells.")],
  chartAdd: [CH16, { heading: "A new ten", text: "When the ones make 10 or more, the boxes go past the end of a row. Look at the ones to know: 10 or more means a new ten. Go down the rows for the tens first, then across for the ones." }, ex("From 108, 2 boxes on reach **110**.")],
  breakAdd: [BRK16, { heading: "Both ways", text: "Adding the tens first: add the tens of the second number, then its ones. Making a ten: if the first number has 8 ones, take 2 from the second number to reach the next ten." }, ex("Make a ten with 118: take **2** from the second number.")],
  chartSub: [CHS16, SUB16, ex("From 110, 1 box back reaches **109**.")],
  subOne: [{ heading: "Taking away ones", text: "When you take away a one-digit number and the ones are enough, only the ones digit changes: the tens stay. A missing number can be found by adding back or by taking away." }, SUB16, ex("115 take away 3 ones is **112**: the tens stay.")],
  subTwo: [SUB16, { heading: "More than", text: "How many more one has than another is the difference: take the smaller number from the bigger one. A blank at the start is found by adding back what was taken away." }, ex("119 take away 7 tens and 6 ones is **43**.")],
  breakSub: [BRKS16, { heading: "Getting to a ten", text: "Break the number you take away into two parts: the ones of the first number, then the rest. Taking away the ones of the first number lands on a ten." }, ex("From 112, take away 2 first to reach **110**.")],
  completeSub: [SUB16, BRKS16, ex("A blank before − 7 that leaves 110: add back 7 to find **117**.")],
  subOneReg: [SUB16, { heading: "Breaking a ten", text: "When the ones are too few, one ten becomes 10 ones: 4 tens and 2 ones is also 3 tens and 12 ones. On a number line, count back one jump at a time." }, ex("114 is also 10 tens and **14** ones.")],
  coinsAll: [COIN16, { heading: "Order and pairs", text: "A bigger coin is not always worth more: the dime is small but worth 10¢. Put coins in order by their values. Two coins together are worth their values added." }, ex("A dollar coin and a dime are worth **110¢**.")],
  countCoins: [COIN16, { heading: "Counting on", text: "Count quarters by 25s: 25, 50, 75. Then count on the dimes by tens, the nickels by fives and the pennies by ones. To find how much more makes 100¢, count on from what you have to 100." }, ex("4 quarters and 1 dime: 25, 50, 75, 100, **110¢**.")],
  coinsSame: [COIN16, { heading: "Equal amounts", text: "Different coins can be worth the same: 1 quarter is 5 nickels, 1 dime is 2 nickels. Count each group's value, then compare. More coins is not always more money." }, ex("A dollar coin and 10 dimes are both **100¢**: the same.")],
  moneyStories: [MON16, { heading: "Cents", text: "Write ¢ after an amount of cents. Add or subtract the cents like other numbers, tens and ones, breaking a ten or making a new ten when you need to." }, ex("Pay 105¢ from 110¢: **5¢** is left.")],
  enough: [MON16, { heading: "Enough or not", text: "Count your coins first. If you have more than the price, you can buy it and some is left. If you have less, you need more. To buy two things, add their prices first." }, ex("You have 110¢ and a toy costs 108¢: yes, **2¢** left.")],
  hundreds: [HUND16, { heading: "Counting by hundreds", text: "Count by hundreds: 100, 200, 300. Back by hundreds: 300, 200, 100. From any number, add 100 each time: only the hundreds digit goes up." }, ex("Count by hundreds from 101: 101, 201, **301**.")],
  convert: [HUND16, PV16, ex("1 hundred, 3 tens and 5 ones make **135**.")],
  models: [HUND16, { heading: "Reading blocks", text: "Count the flats by hundreds, the rods by tens and the cubes by ones. 1 more rod is 10 more; 1 more flat is 100 more. 10 rods make a new flat." }, ex("1 flat, 3 rods and 5 cubes show **135**.")],
  digitValue: [PV16, { heading: "The value of a digit", text: "A digit's value is the digit times its place: in the hundreds place a 4 is worth 400, in the tens place 40, in the ones place 4. The same digit can be worth different amounts in one number." }, ex("In 151 the first 1 is worth **100** and the last 1 is worth 1.")],
  expanded: [PV16, { heading: "Expanded form", text: "Expanded form writes each digit with its value: 135 is 100 + 30 + 5. A 0 digit has no part. In any order the parts make the same number." }, ex("100 + 30 + 5 = **135**.")],
  words: [PV16, { heading: "Number words", text: "Say the hundreds, then the rest: one hundred thirty-five. A 0 in the tens place is not said: one hundred five is 105. Teens end in -teen, tens end in -ty. Ten hundreds make one thousand: 1000." }, ex("One hundred fifteen is **115**.")],
};

/** The chapters of Topic 16, in course order. */
export const CHAPTERS: GkChapter[] = [
  C("16.1.1", I16.evenShapes, T16.evenShapes),
  C("16.1.2", I16.even20, T16.even20),
  C("16.1.3", I16.even100, T16.even100),
  C("16.1.4", I16.evenLine, T16.evenLine),
  C("16.1.5", I16.evenNext, T16.evenNext),
  C("16.2.1", I16.arrays, T16.arrays),
  C("16.3.1", I16.chartAdd, T16.chartAdd),
  C("16.4.1", I16.breakAdd, T16.breakAdd),
  C("16.5.1", I16.chartSub, T16.chartSub),
  C("16.5.2", I16.subOne, T16.subOne),
  C("16.5.3", I16.subTwo, T16.subTwo),
  C("16.6.1", I16.breakSub, T16.breakSub),
  C("16.6.2", I16.completeSub, T16.completeSub),
  C("16.6.3", I16.subOneReg, T16.subOneReg),
  C("16.7.1", I16.coinsAll, T16.coinsAll),
  C("16.7.2", I16.countCoins, T16.countCoins),
  C("16.7.3", I16.coinsSame, T16.coinsSame),
  C("16.7.4", I16.moneyStories, T16.moneyStories),
  C("16.7.5", I16.enough, T16.enough),
  C("16.8.1", I16.hundreds, T16.hundreds),
  C("16.9.1", I16.convert, T16.convert),
  C("16.9.2", I16.models, T16.models),
  C("16.9.3", I16.digitValue, T16.digitValue),
  C("16.10.1", I16.expanded, T16.expanded),
  C("16.10.2", I16.words, T16.words),
];
