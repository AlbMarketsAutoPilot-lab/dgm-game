// Math mode M9, Grade 1 Topic 9 (split from src/math/g1.ts, audit T2: one file per Topic).
// ==== Topic 9: Compare Two-Digit Numbers (owner, 3 Dec 2026). Kindergarten compares numbers to 10; Grade 1 Topic 1
// compares two-digit numbers in stories ("Which sentence is true?", "Who has the most?") and Topic 7 finds one or ten more
// and less past 100. Topic 9 goes on with Common Core 1.NBT.B.3 and 1.NBT.C.5: the tens first, then the ones; the words
// greater than, less than, equal to; the symbols >, < and = (also with blocks); one and ten more or less with the unknown
// anywhere; the hundred chart (moves, columns, patterns); "could have" and "between" stories; order; clues ====
import { cap, ex, type GkChapter, int, make, MINUS, NAMES, type Opt, pick, pickOne, type Rnd, shuffled, W } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import type { CountPic } from "../../render/art-count";
import { bl8, boxes9, C, hund9, notTen, noun, numQ, ones7, pk, rods8, rows9, swap9, tens7, tensOnes8, textQ, whyGreater } from "./shared";

const rel9 = (x: number, y: number) => (x > y ? "greater than" : x < y ? "less than" : "equal to");
const sym9 = (x: number, y: number) => (x > y ? ">" : x < y ? "<" : "=");
/** Why a comparison is not true (or is): the tens first, then the ones. */
const cmpWhy9 = (x: number, y: number) => cap(whyGreater(x, y));

// ---- 9-1: one or ten more or less ----
/** "36 + 10 = ___" / "62 − 10 = ___" (the tens digit changes; the ones stay the same). */
function tenSentence9(rnd: Rnd, level: Level, n: number, up: boolean): Question {
  const m = up ? n + 10 : n - 10, d = up ? "more" : "less";
  return numQ(level, up ? `${n} + 10 = ___` : `${n} ${MINUS} 10 = ___`, m, shuffled(rnd, [
    [up ? n + 1 : n - 1, `That is 1 ${d}. 10 ${d}: the tens digit goes ${up ? "up" : "down"} by one and the ones stay ${n % 10}.`] as [number, string],
    [up ? n - 10 : n + 10, `That is 10 ${up ? "less" : "more"}. ${up ? "Adding 10 makes a number greater" : "Taking away 10 makes a number less"}.`],
    [up ? n + 20 : n - 20, `That is 20 ${d}: the tens digit changes by one only.`],
    [up ? m + 1 : m - 1, `The ones stay the same: ${n} has ${ones7(n % 10)}, and so has ${m}.`]]),
  `${m}. ${n} is ${tensOnes8(Math.floor(n / 10), n % 10)}; 10 ${d} is ${tensOnes8(Math.floor(m / 10), m % 10)}: ${m}.`);
}
/** "10 more than ___ is 63." / "1 less than ___ is 40." (the start unknown). */
function startUnknown9(rnd: Rnd, level: Level, n: number, step: 1 | 10, dir: "more" | "less"): Question {
  const sg = dir === "more" ? 1 : -1, s = n - sg * step, back = dir === "more" ? "less" : "more", val = (x: number) => x + sg * step;
  const no = (x: number, hint: string) => [x, `${step} ${dir} than ${x} is ${val(x)}, not ${n}. ${hint}`] as [number, string];
  return numQ(level, `${step} ${dir} than ___ is ${n}.`, s, shuffled(rnd, [no(n + sg * step, `Go back: find ${step} ${back} than ${n}.`), no(n - sg * (step === 1 ? 10 : 1), `Go back ${step}, not ${step === 1 ? 10 : 1}.`),
    no(n, "The blank is the number you start from."), no(s - sg * step, `Go back only ${step} from ${n}.`)]),
  `${s}. ${step} ${dir} than ${s} is ${n}${step === 10 ? `: the tens go ${dir === "more" ? "up" : "down"} by one and the ones stay the same` : ""}.`);
}
/** "What are 1 more and 10 more than 57?" (answers like "58 and 67"). */
function pair9(rnd: Rnd, level: Level, n: number, dir: "more" | "less"): Question {
  const sg = dir === "more" ? 1 : -1, a = n + sg, b = n + 10 * sg, lab = (x: number, y: number) => `${x} and ${y}`, other = dir === "more" ? "less" : "more";
  return textQ(level, `What are 1 ${dir} and 10 ${dir} than ${n}?`, lab(a, b), shuffled(rnd, [
    [lab(b, a), `That swaps them: 1 ${dir} changes the ones, 10 ${dir} changes the tens.`],
    [lab(n - sg, n - 10 * sg), `Those are 1 ${other} and 10 ${other} than ${n}.`],
    [lab(a, b + sg), `${b + sg} is 11 ${dir} than ${n}: 10 ${dir} keeps the ones the same.`],
    [lab(n + 2 * sg, n + 20 * sg), `Those are 2 ${dir} and 20 ${dir} than ${n}.`]]),
  `${lab(a, b)}. 1 ${dir} than ${n} is ${a}; 10 ${dir} than ${n} is ${b}: the tens go ${dir === "more" ? "up" : "down"} by one.`);
}
/** "Mei has 52 coins. Tao has 10 fewer coins than Mei. How many coins does Tao have?" */
function tenStory9(rnd: Rnd, level: Level, n: number, dir: "more" | "fewer"): Question {
  const [N, M] = shuffled(rnd, NAMES), x = noun(rnd), up = dir === "more", m = up ? n + 10 : n - 10;
  return numQ(level, `${N} has ${n} ${x[1]}. ${M} has 10 ${dir} ${x[1]} than ${N}. How many ${x[1]} does ${M} have?`, m, shuffled(rnd, [
    [up ? n - 10 : n + 10, `That is 10 ${up ? "fewer" : "more"}. ${M} has 10 ${dir} than ${N}.`] as [number, string], [up ? n + 1 : n - 1, `That is 1 ${dir}, not 10 ${dir}.`],
    [n, `${n} is how many ${N} has. ${M} has 10 ${dir}.`], [up ? n + 20 : n - 20, `That is 20 ${dir}: 10 ${dir} changes the tens digit by one.`]]),
  `${m}. 10 ${dir} than ${n}: the tens go ${up ? "up" : "down"} by one and the ones stay ${n % 10}.`);
}
/** "Start at 60. Find 10 less, then 1 less. Which number do you get?" */
function chain9(rnd: Rnd, level: Level, s: number, d1: "more" | "less", d2: "more" | "less"): Question {
  const s1 = d1 === "more" ? 10 : -10, s2 = d2 === "more" ? 1 : -1, a = s + s1, n = a + s2;
  return numQ(level, `Start at ${s}. Find 10 ${d1}, then 1 ${d2}. Which number do you get?`, n, shuffled(rnd, [[a, `${a} is only 10 ${d1}. Then find 1 ${d2}.`] as [number, string],
    [s + s2, `That is only 1 ${d2}. First find 10 ${d1}.`], [a - s2, `After 10 ${d1}, find 1 ${d2}, not 1 ${d2 === "more" ? "less" : "more"}.`], [s - s1 + s2, `First find 10 ${d1}, not 10 ${d1 === "more" ? "less" : "more"}.`]]),
  `${n}. 10 ${d1} than ${s} is ${a}; 1 ${d2} than ${a} is ${n}.`);
}
/** Row (0 to 9) and column (0 to 9) of a number on the hundred chart. */
const rc9 = (n: number) => [Math.floor((n - 1) / 10), (n - 1) % 10];
/** "Start at the shaded number. Move 2 rows down and 1 box to the right. Where do you land?" */
function move9(rnd: Rnd, level: Level, s: number, dr: number, dc: number): Question {
  const a = s + 10 * dr, n = a + dc;
  const how = `${rows9(dr)} is ${10 * Math.abs(dr)} ${dr > 0 ? "more" : "less"}: ${a}; ${boxes9(dc)} ${dc > 0 ? "adds" : "takes away"} ${Math.abs(dc)}: ${n}`;
  return numQ(level, `Start at the shaded number. Move ${rows9(dr)} and ${boxes9(dc)}. Where do you land?`, n, [...shuffled(rnd, [
    [s + dr + 10 * dc, "That swaps the rows and the boxes. Each row down is 10 more; each box to the right is 1 more."] as [number, string],
    [a, `You left out the ${Math.abs(dc) === 1 ? "box" : "boxes"}. ${cap(how)}.`], [s + dc, `You left out the rows. ${cap(how)}.`], [a - dc, `That goes to the ${dc > 0 ? "left" : "right"}, not to the ${dc > 0 ? "right" : "left"}.`]]),
  [n + 10, `That is one row too far. ${cap(how)}.`], [n - 10, `That is one row too few. ${cap(how)}.`]], `${n}. ${cap(how)}.`, { pic: hund9([s]) }, 100);
}
/** "On the hundred chart, which number is in the same column as 27?" */
function column9(rnd: Rnd, level: Level, n: number, ans: number): Question {
  const d = n % 10, end = `the numbers of a column all end in ${d}`;
  return numQ(level, `On the hundred chart, which number is in the same column as ${n}?`, ans, [...(d && d !== Math.floor(n / 10) ? [[swap9(n), `${swap9(n)} has the digits of ${n} the other way round. ${cap(end)}.`]] as [number, string][] : []),
    ...shuffled(rnd, [[n + 1, `${n + 1} is in the next column: one box to the right is 1 more.`] as [number, string], [n - 1, `${n - 1} is in the column on the left: 1 less.`],
      [n + 11, `${n + 11} is one row down and one box to the right. ${cap(end)}.`], [n + 9, `${n + 9} is one row down and one box to the left. ${cap(end)}.`]])],
  `${ans}. Down a column each number is 10 more than the one above it, so ${end}.`, { shuffle: true }, 100);
}
/** "Three boxes in one column are empty. Which numbers go in them?" */
function colEmpty9(rnd: Rnd, level: Level, a: number): Question {
  const l = [a, a + 10, a + 20], show = (x: number[]) => x.join(", ");
  return textQ(level, "Three boxes in one column are empty. Which numbers go in them?", show(l), shuffled(rnd, [
    [show([a, a + 1, a + 2]), "Those count by ones. Down a column, each box is 10 more than the box above it."],
    [show(l.map((x) => x + 10)), `Those are one row too low. The first empty box is right below ${a - 10}.`],
    [show(l.map((x) => x + 1)), `Those are in the next column. The first empty box is right below ${a - 10}.`],
    [show(l.map((x) => x - 1)), `Those are in the column on the left. The first empty box is right below ${a - 10}.`]]),
  `${show(l)}. The box above the first empty box holds ${a - 10}; each box down is 10 more.`, { pic: hund9([], l) });
}
/** "The shaded numbers make a pattern. Which number comes next in the pattern?" (along a slant: 11 or 9 more each time). */
function slant9(rnd: Rnd, level: Level, s: number, step: 9 | 11): Question {
  const l = [s, s + step, s + 2 * step], last = l[2], n = last + step, side = step === 11 ? "right" : "left";
  return numQ(level, "The shaded numbers make a pattern. Which number comes next in the pattern?", n, shuffled(rnd, [
    [last + 10, `${last + 10} is straight down. The pattern also moves one box to the ${side} each time.`] as [number, string],
    [last + (step === 11 ? 1 : -1), `${last + (step === 11 ? 1 : -1)} is one box to the ${side} only. The pattern also goes one row down each time.`],
    [last + (step === 11 ? 9 : 11), `That goes down and to the ${side === "right" ? "left" : "right"}. The pattern goes down and to the ${side}.`],
    [n + 10, `That skips a row. Each shaded number is only one row below the one before it.`]]),
  `${n}. Each shaded number is one row down (10 more) and one box to the ${side} (1 ${step === 11 ? "more" : "less"}): ${step} more each time.`, { pic: hund9(l) }, 100);
}
/** A start on the hundred chart and a move that stays on it. */
function moveOn9(rnd: Rnd, rows: number[], cols: number[]): [number, number, number] {
  for (;;) {
    const s = int(rnd, 1, 99), [r, c] = rc9(s), dr = pick(rnd, rows), dc = pick(rnd, cols);
    if (r + dr >= 0 && r + dr <= 9 && c + dc >= 0 && c + dc <= 9) return [s, dr, dc];
  }
}

// ---- 9-3: compare with place value and with words ----
/** "Which number is the greatest? 46, 64, 49, 94" (four numbers: different tens, two with the same tens, digits swapped). */
function extreme9(rnd: Rnd, level: Level, how: 0 | 1 | 2, kind: "greatest" | "least"): Question {
  for (;;) {
    let ns: number[];
    if (how === 0) ns = shuffled(rnd, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4).map((t) => 10 * t + int(rnd, 0, 9));
    else if (how === 1) { const ts = shuffled(rnd, [2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3), [o1, o2] = shuffled(rnd, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]); ns = [10 * ts[0] + o1, 10 * ts[0] + o2, 10 * ts[1] + int(rnd, 0, 9), 10 * ts[2] + int(rnd, 0, 9)]; }
    else { const [x, y, z] = shuffled(rnd, [1, 2, 3, 4, 5, 6, 7, 8, 9]); ns = [10 * x + y, 10 * y + x, 10 * x + z, 10 * z + x]; }
    const best = kind === "greatest" ? Math.max(...ns) : Math.min(...ns), bt = Math.floor(best / 10), same = ns.filter((x) => Math.floor(x / 10) === bt).length;
    if (new Set(ns).size !== 4 || (how === 1 && same !== 2)) continue;
    ns = shuffled(rnd, ns);
    return make(level, `Which number is the ${kind}? ${ns.join(", ")}`, String(best), ns.filter((x) => x !== best).map((x) => [String(x), `${cmpWhy9(x, best)}.`]),
      `${best}. Compare the tens first, then the ones: ${best} is the ${kind} of the four.`, { shuffle: true });
  }
}
/** The numbers between a and b: one right, the others outside (a or b themselves, below a, above b, digits swapped). */
function inside9(rnd: Rnd, level: Level, question: string, a: number, b: number, extra: Partial<Question> = {}): Question {
  const n = int(rnd, a + 1, b - 1), no = (x: number): [number, string] => [x, x === a || x === b ? `${x} is not ${x === a ? "greater" : "less"} than ${x}: it is the same number.`
    : x < a ? `${x} is less than ${a}. ${cmpWhy9(a, x)}.` : `${x} is greater than ${b}. ${cmpWhy9(x, b)}.`];
  const cands = [...(swap9(n) >= 10 && (swap9(n) <= a || swap9(n) >= b) ? [swap9(n)] : []), ...shuffled(rnd, [a, b, a - int(rnd, 1, 3), b + int(rnd, 1, 3)]), a - 10, b + 10, a - 1, b + 1].filter((x) => x >= 10 && x <= 99);
  return numQ(level, question, n, cands.map(no), `${n}. ${n} is greater than ${a} and less than ${b}.`, { shuffle: true, ...extra }, 99);
}
/** "Which digit makes this true? 6___ is greater than 64." (the blank in the ones or in the tens; with symbols too). */
function digit9(rnd: Rnd, level: Level, n: number, place: "ones" | "tens", rel: "greater" | "less", sym = false): Question {
  const t = Math.floor(n / 10), o = n % 10, val = (d: number) => (place === "ones" ? 10 * t + d : 10 * d + o), eq = place === "ones" ? o : t;
  const digits = place === "ones" ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] : [1, 2, 3, 4, 5, 6, 7, 8, 9], ok = (d: number) => (rel === "greater" ? val(d) > n : val(d) < n);
  const right = pick(rnd, digits.filter(ok)), wrong = [eq, ...shuffled(rnd, digits.filter((d) => !ok(d) && d !== eq))].slice(0, 3);
  const lhs = place === "ones" ? `${t}___` : `___${o}`, says = sym ? `${lhs} ${rel === "greater" ? ">" : "<"} ${n}` : `${lhs} is ${rel} than ${n}.`;
  return make(level, `Which digit makes this true? ${says}`, String(right), wrong.map((d) => [String(d), d === eq ? `${val(d)} is equal to ${n}, not ${rel} than it.` : `${val(d)} is ${rel === "greater" ? "less" : "greater"} than ${n}. ${cmpWhy9(val(d), n)}.`]),
    `${right}. ${val(right)} is ${rel} than ${n}. ${cmpWhy9(val(right), n)}.`, { shuffle: true });
}
/** "Which number makes the sentence true? 47 is less than ___." (or with a symbol: "47 < ___"). */
function blank9(rnd: Rnd, level: Level, n: number, rel: "greater" | "less", close: boolean, sym = false): Question {
  // "n is less than ___": the blank is greater than n; "n is greater than ___": the blank is less than n
  const up = rel === "less", k = close ? int(rnd, 1, 5) : int(rnd, 8, Math.min(25, up ? 99 - n : n - 10)), r = up ? n + k : n - k;
  const no = (x: number): [number, string] => [x, x === n ? `${n} is equal to ${n}, not ${rel} than it.` : `${n} is not ${rel} than ${x}. ${cmpWhy9(n, x)}.`];
  const bad = [...(swap9(n) !== n && (up ? swap9(n) < n : swap9(n) > n) && swap9(n) >= 10 ? [swap9(n)] : []), n, ...(close ? [up ? n - 1 : n + 1, up ? n - int(rnd, 2, 4) : n + int(rnd, 2, 4)] : [up ? n - 10 : n + 10, up ? n - int(rnd, 11, 20) : n + int(rnd, 11, 20)]), up ? n - 2 : n + 2, up ? n - 3 : n + 3];
  return numQ(level, sym ? `Which number makes it true? ${n} ${up ? "<" : ">"} ___` : `Which number makes the sentence true? ${n} is ${rel} than ___.`, r, bad.filter((x) => x >= 10 && x <= 99).map(no),
    `${r}. ${n} is ${rel} than ${r}. ${cmpWhy9(n, r)}.`, { shuffle: true }, 99);
}
/** "Which makes the sentence true? 36 is equal to ___." (tens and ones) */
function equal9(rnd: Rnd, level: Level, n: number): Question {
  const t = Math.floor(n / 10), o = n % 10;
  return textQ(level, `Which makes the sentence true? ${n} is equal to ___.`, tensOnes8(t, o), shuffled(rnd, [
    ...(o !== t ? [[tensOnes8(o, t), `${tensOnes8(o, t)} is ${10 * o + t}: the tens and the ones are swapped.`]] : []), [tensOnes8(t, o + 1), `${tensOnes8(t, o + 1)} is ${n + 1}, not ${n}.`],
    [tensOnes8(t + 1, o), `${tensOnes8(t + 1, o)} is ${n + 10}, not ${n}.`], [`${n} tens`, `${n} tens is far more than ${n}: ${n} is ${tensOnes8(t, o)}.`]] as string[][]),
  `${tensOnes8(t, o)}. ${tensOnes8(t, o)} is ${n}, the same number: equal.`);
}
/** "Which words make the sentence true? 58 ___ 85." */
function words9(rnd: Rnd, level: Level, a: number, b: number): Question {
  const right = `is ${rel9(a, b)}`, fourth = a - b === 10 ? "is 10 less than" : "is 10 more than";
  const why = (p: string) => p === fourth ? `${fourth === "is 10 more than" ? `10 more than ${b} is ${b + 10}` : `10 less than ${b} is ${b - 10}`}, not ${a}.` : `${a} is not ${p.slice(3)} ${b}. ${cmpWhy9(a, b)}.`;
  return textQ(level, `Which words make the sentence true? ${a} ___ ${b}.`, right, shuffled(rnd, ["is greater than", "is less than", "is equal to", fourth].filter((p) => p !== right).map((p) => [p, why(p)])),
    `${right}. ${cmpWhy9(a, b)}.`);
}
/** "Which of these sentences is true?" (four sentences about two-digit numbers; the false ones are the usual slips). */
function trueOf9(rnd: Rnd, level: Level, hard: boolean): Question {
  for (;;) {
    const [x, y, z, w] = shuffled(rnd, [1, 2, 3, 4, 5, 6, 7, 8, 9]), t = int(rnd, 1, 8);
    const p = 10 * Math.min(x, y) + Math.max(x, y), q = swap9(p); // p < q, digits swapped
    const lo = 10 * t + int(rnd, 6, 9), hi = 10 * (t + 1) + int(rnd, 0, 3); // more ones, fewer tens
    const a = hard ? 10 * z + int(rnd, 0, 4) : 10 * z + int(rnd, 0, 9), b = hard ? a + int(rnd, 1, 5) : 10 * w + int(rnd, 0, 9);
    const right = pick(rnd, [`${a} is ${rel9(a, b)} ${b}.`, `${b} is ${rel9(b, a)} ${a}.`]);
    const wrong: [string, string][] = shuffled(rnd, [[`${p} is greater than ${q}.`, `Not true: ${whyGreater(p, q)}.`], [`${p} is equal to ${q}.`, `Not true: ${p} and ${q} have the same digits, but ${whyGreater(p, q)}.`],
      [`${lo} is greater than ${hi}.`, `Not true: compare the tens first. ${cmpWhy9(lo, hi)}.`], [`${hi} is less than ${lo}.`, `Not true: compare the tens first. ${cmpWhy9(lo, hi)}.`],
      [`${a} is ${rel9(b, a)} ${b}.`, `Not true: ${whyGreater(a, b)}.`]] as [string, string][]).slice(0, 3);
    const all = [right, ...wrong.map(([s]) => s)];
    if (a === b || b > 99 || new Set([a, b, p, q, lo, hi]).size < 6 || new Set(all).size !== 4) continue;
    return make(level, "Which of these sentences is true?", right, wrong, `${right} ${cmpWhy9(a, b)}.`);
  }
}

// ---- 9-4: compare with the symbols >, < and =, also with blocks ----
/** "Which comparison is true?" ("47 < 74", "47 > 74", "74 < 47", "47 = 74"). */
function symTrue9(rnd: Rnd, level: Level, a: number, b: number, question = "Which comparison is true?", extra: Partial<Question> = {}, pre = ""): Question {
  const right = extra.pic || rnd() < 0.5 ? `${a} ${sym9(a, b)} ${b}` : `${b} ${sym9(b, a)} ${a}`, word = { ">": "is greater than", "<": "is less than", "=": "is equal to" } as Record<string, string>;
  const falses = [[a, b], [b, a]].flatMap(([x, y]) => [">", "<"].filter((s) => s !== sym9(x, y)).map((s) => [x, s, y] as [number, string, number]));
  const wrong = [...falses, pick(rnd, [[a, "=", b], [b, "=", a]] as [number, string, number][])].map(([x, s, y]) => [`${x} ${s} ${y}`, `Not true: ${x} ${s} ${y} says ${x} ${word[s]} ${y}. ${cmpWhy9(x, y)}.`] as [string, string]);
  return make(level, question, right, shuffled(rnd, wrong).slice(0, 3), `${right}. ${pre}${cmpWhy9(a, b)}. The open side of > or < faces the greater number.`, extra);
}
/** "What does 58 > 49 mean?" / "Which shows: sixty-two is less than seventy?" */
function symRead9(rnd: Rnd, level: Level, a: number, b: number, toWords: boolean): Question {
  const s = sym9(a, b), r = rel9(a, b), o = s === ">" ? "<" : ">", ro = rel9(b, a);
  if (toWords) return textQ(level, `What does ${a} ${s} ${b} mean?`, `${a} is ${r} ${b}.`, shuffled(rnd, [[`${a} is ${ro} ${b}.`, `${s} means "${r}", not "${ro}".`], [`${b} is ${r} ${a}.`, `The sentence starts with ${a}, not ${b}: ${a} is ${r} ${b}.`],
    [`${a} is equal to ${b}.`, `= means "equal to"; ${s} means "${r}".`]]), `${a} is ${r} ${b}. ${s} means "${r}"; the open side faces the greater number.`);
  return textQ(level, `Which shows: ${W(a)} is ${r} ${W(b)}?`, `${a} ${s} ${b}`, shuffled(rnd, [[`${a} ${o} ${b}`, `${o} means "${ro}", not "${r}".`], [`${b} ${s} ${a}`, `That starts with ${b}: it says ${b} is ${r} ${a}.`],
    [`${a} = ${b}`, `= means "equal to", not "${r}".`]]), `${a} ${s} ${b}. ${s} means "${r}"; the open side faces the greater number.`);
}
const b29 = (a: number, b: number): CountPic => ({ kind: "blocks2", a: [Math.floor(a / 10), a % 10], b: [Math.floor(b / 10), b % 10] });
/** "Count the blocks on each side. Which comparison is true?" (two sets of blocks side by side). */
const modelTrue9 = (rnd: Rnd, level: Level, a: number, b: number) => symTrue9(rnd, level, a, b, "Count the blocks on each side. Which comparison is true?", { pic: b29(a, b) },
  `On the left, ${rods8(Math.floor(a / 10), a % 10)}: ${a}. On the right, ${rods8(Math.floor(b / 10), b % 10)}: ${b}. `);
/** "Which blocks make this true? ___ > 46" (picture answers). */
function modelPick9(rnd: Rnd, level: Level, n: number, s: ">" | "<" | "=", close: boolean): Question {
  const ok = (x: number) => (s === ">" ? x > n : s === "<" ? x < n : x === n), lab = (x: number) => rods8(Math.floor(x / 10), x % 10), v = (x: number) => x >= 10 && x <= 99;
  const r = s === "=" ? n : s === ">" ? n + (close ? int(rnd, 1, 3) : 10 * int(rnd, 1, 2) + int(rnd, -2, 2)) : n - (close ? int(rnd, 1, 3) : 10 * int(rnd, 1, 2) + int(rnd, -2, 2));
  const word = { ">": "greater than", "<": "less than", "=": "equal to" }[s];
  const opts: Opt[] = [{ label: lab(r), pic: bl8(Math.floor(r / 10), r % 10, 9), ok: true, why: `These blocks show ${r}, and ${r} is ${word} ${n}.` }];
  for (const x of [...(swap9(n) !== n ? [swap9(n)] : []), ...shuffled(rnd, [n, n + 1, n - 1, n + 10, n - 10, n + 2, n - 2, n + 11, n - 11])]) {
    if (opts.length === 4) break;
    if (!v(x) || ok(x) || opts.some((o) => o.label === lab(x))) continue;
    opts.push({ label: lab(x), pic: bl8(Math.floor(x / 10), x % 10, 9), ok: false, why: `These blocks show ${x}${x === n ? `, equal to ${n}` : `. ${cmpWhy9(x, n)}`}.` });
  }
  return pickOne(rnd, level, `Which blocks make this true? ___ ${s} ${n}`, opts);
}

// ---- 9-5: comparison stories and putting numbers in order ----
/** "Mei has 63 coins. Tao has fewer coins than Mei. How many coins could Tao have?" */
function could9(rnd: Rnd, level: Level, n: number, rel: "more" | "fewer"): Question {
  const [N, M] = shuffled(rnd, NAMES), x = noun(rnd), up = rel === "more", r = up ? n + int(rnd, 1, 9) : n - int(rnd, 1, 9);
  const no = (y: number): [number, string] => [y, y === n ? `${n} is as many as ${N} has, not ${rel}.` : `${y} is ${up ? "less" : "greater"} than ${n}: ${M} would have ${up ? "fewer" : "more"} than ${N}.`];
  const bad = [...((up ? swap9(n) < n : swap9(n) > n) && swap9(n) >= 10 ? [swap9(n)] : []), n, ...shuffled(rnd, [up ? n - int(rnd, 1, 4) : n + int(rnd, 1, 4), up ? n - 10 : n + 10, up ? n - int(rnd, 11, 19) : n + int(rnd, 11, 19)]), up ? n - 5 : n + 5];
  return numQ(level, `${N} has ${n} ${x[1]}. ${M} has ${rel} ${x[1]} than ${N}. How many ${x[1]} could ${M} have?`, r, bad.filter((y) => y >= 10 && y <= 99).map(no),
    `${r}. ${r} is ${up ? "greater" : "less"} than ${n}, so ${M} would have ${rel} than ${N}.`, { shuffle: true }, 99);
}
/** "Tao has more shells than Mei but fewer than Ana. Mei has 38 shells and Ana has 45. How many shells could Tao have?" */
function betweenStory9(rnd: Rnd, level: Level, a: number, b: number): Question {
  const [N, M, A] = shuffled(rnd, NAMES), x = noun(rnd);
  return inside9(rnd, level, `${M} has more ${x[1]} than ${N} but fewer than ${A}. ${N} has ${a} ${x[1]} and ${A} has ${b}. How many ${x[1]} could ${M} have?`, a, b);
}
/** "The dot shows Mei's score. Tao scored more points than Mei. What could Tao's score be?" (a number line from a ten to the next). */
function lineStory9(rnd: Rnd, level: Level, m: number, rel: "more" | "fewer"): Question {
  const [N, M] = shuffled(rnd, NAMES), lo = m - (m % 10), up = rel === "more", r = up ? m + int(rnd, 1, 8) : m - int(rnd, 1, 8);
  const no = (y: number): [number, string] => [y, y === m ? `${m} is ${N}'s score: the dot is on ${m}.` : `${y} is ${up ? "less" : "greater"} than ${m}: on a number line it is to the ${up ? "left" : "right"} of the dot.`];
  const bad = [m, ...shuffled(rnd, [up ? m - 1 : m + 1, up ? m - int(rnd, 2, 5) : m + int(rnd, 2, 5), up ? m - 10 : m + 10]), up ? m - 6 : m + 6];
  return numQ(level, `The dot shows ${N}'s score. ${M} scored ${rel} points than ${N}. What could ${M}'s score be?`, r, bad.filter((y) => y >= 10 && y <= 99).map(no),
    `${r}. The dot is on ${m}. ${r} is ${up ? "greater" : "less"} than ${m}: ${up ? "right" : "left"} of the dot.`, { shuffle: true, pic: { kind: "line", from: lo, to: lo + 10, labels: [lo, lo + 5, lo + 10], box: -1, dot: m } }, 99);
}
/** "Mei has 47 coins. Tao has 10 more than Mei. Ana has 55 and Sam has 39. Who has the most coins?" */
function tenMost9(rnd: Rnd, level: Level, kind: "most" | "fewest"): Question {
  const [N, M, A, S] = shuffled(rnd, NAMES), x = noun(rnd), up = kind === "most", b = up ? int(rnd, 25, 75) : int(rnd, 35, 85), d = up ? b + 10 : b - 10;
  const beyond = rnd() < 0.5, c = beyond ? (up ? d + int(rnd, 1, 5) : d - int(rnd, 1, 5)) : (up ? b + int(rnd, 1, 9) : b - int(rnd, 1, 9)), s = up ? b - int(rnd, 3, 15) : b + int(rnd, 3, 9);
  const has: [string, number][] = [[N, b], [M, d], [A, c], [S, s]], [win, w] = has.reduce((p, q) => (up ? (q[1] > p[1] ? q : p) : (q[1] < p[1] ? q : p)));
  const told = (n: string, v: number) => (n === M ? `${M} has 10 ${up ? "more" : "fewer"} than ${b}: ${v}` : `${n} has ${v}`);
  return make(level, `${N} has ${b} ${x[1]}. ${M} has 10 ${up ? "more" : "fewer"} than ${N}. ${A} has ${c} and ${S} has ${s}. Who has the ${kind} ${x[1]}?`, win,
    has.filter(([n]) => n !== win).map(([n, v]) => [n, `${told(n, v)}, and ${told(win, w)}. ${cmpWhy9(v, w)}.`]), `${win}. ${told(win, w)}: the ${up ? "greatest" : "least"} number of the four.`);
}
/** "Which list is in order from least to greatest?" */
function orderList9(rnd: Rnd, level: Level, ns: number[], dir: "up" | "down"): Question {
  const show = (l: number[]) => l.join(", "), by = (f: (x: number) => number) => [...ns].sort((p, q) => (dir === "up" ? f(p) - f(q) : f(q) - f(p))), r = by((x) => x);
  const sw = (i: number) => { const l = [...r]; [l[i], l[i + 1]] = [l[i + 1], l[i]]; return [show(l), `${l[i]} and ${l[i + 1]} are in the wrong order. ${cmpWhy9(l[i], l[i + 1])}.`]; };
  const words = dir === "up" ? "least to greatest" : "greatest to least";
  return textQ(level, `Which list is in order from ${words}?`, show(r), [[show(by((x) => 10 * (x % 10) + Math.floor(x / 10))), "That puts the ones in order. Compare the tens first, then the ones."], ...shuffled(rnd, [
    [show([...r].reverse()), `That is from ${dir === "up" ? "greatest to least" : "least to greatest"}.`], sw(0), sw(1), sw(2)])],
  `${show(r)}. Compare the tens first, then the ones: from ${words}.`);
}
/** "Put 72, 27, 70 and 77 in order from least to greatest. Which number comes second?" */
function nth9(_rnd: Rnd, level: Level, ns: number[], k: 1 | 2): Question {
  const r = [...ns].sort((p, q) => p - q), th = ["first", "second", "third", "fourth"];
  return make(level, `Put ${ns.slice(0, 3).join(", ")} and ${ns[3]} in order from least to greatest. Which number comes ${th[k]}?`, String(r[k]),
    r.filter((_, i) => i !== k).map((x) => [String(x), `In order: ${r.join(", ")}. ${x} comes ${th[r.indexOf(x)]}, not ${th[k]}.`]), `${r[k]}. In order from least to greatest: ${r.join(", ")}.`, { shuffle: true });
}
/** "These numbers are in order from least to greatest: 34, 41, ___, 67. Which number can go in the blank?" */
function fitIn9(rnd: Rnd, level: Level, l: number[], gap: number, dir: "up" | "down"): Question {
  const shown = l.map((x, i) => (i === gap ? "___" : String(x))).join(", "), [a, b] = [l[gap - 1], l[gap + 1]].sort((p, q) => p - q);
  return inside9(rnd, level, `These numbers are in order from ${dir === "up" ? "least to greatest" : "greatest to least"}: ${shown}. Which number can go in the blank?`, a, b);
}
/** Four different two-digit numbers in order, with room in the gap. */
function list9(rnd: Rnd, lo: number, hi: number, gap: number, room: [number, number]): number[] {
  for (;;) {
    const l = Array.from({ length: 4 }, () => int(rnd, lo, hi)).sort((p, q) => p - q), w = l[gap + 1] - l[gap - 1];
    if (new Set(l).size === 4 && w >= room[0] && w <= room[1]) return l;
  }
}
/** Four numbers to put in order: different tens, some with the same tens, or digits swapped. */
function ord9(rnd: Rnd, how: 0 | 1 | 2): number[] {
  for (;;) {
    const [x, y, z, w] = shuffled(rnd, [1, 2, 3, 4, 5, 6, 7, 8, 9]);
    const ns = how === 0 ? [x, y, z, w].map((t) => 10 * t + int(rnd, 0, 9)) : how === 1 ? [10 * x + int(rnd, 0, 9), 10 * x + int(rnd, 0, 9), 10 * y + int(rnd, 0, 9), 10 * z + int(rnd, 0, 9)] : [10 * x + y, 10 * y + x, 10 * x + z, 10 * x + w];
    if (new Set(ns).size === 4 && new Set(ns.map((n) => 10 * (n % 10) + Math.floor(n / 10))).size === 4) return shuffled(rnd, ns);
  }
}

// ---- 9-6: guess the number from clues ----
type Clue = { text: string; ok: (x: number) => boolean; no: (x: number) => string; yes: string };
const range9 = (a: number, b: number): Clue => ({ text: `I am greater than ${a} and less than ${b}.`, ok: (x) => x > a && x < b, no: (x) => (x <= a ? `${x} is not greater than ${a}` : `${x} is not less than ${b}`), yes: `it is greater than ${a} and less than ${b}` });
const onesC9 = (d: number): Clue => ({ text: `I have ${ones7(d)}.`, ok: (x) => x % 10 === d, no: (x) => `${x} has ${ones7(x % 10)}, not ${d}`, yes: `it has ${ones7(d)}` });
const tensC9 = (d: number): Clue => ({ text: `I have ${tens7(d)}.`, ok: (x) => Math.floor(x / 10) === d, no: (x) => `${x} has ${tens7(Math.floor(x / 10))}, not ${d}`, yes: `it has ${tens7(d)}` });
const moreC9 = (k: number): Clue => ({ text: `My ones digit is ${k} more than my tens digit.`, ok: (x) => x % 10 === Math.floor(x / 10) + k, no: (x) => `in ${x}, the ones digit is not ${k} more than the tens digit`, yes: `its ones digit is ${k} more than its tens digit` });
const sameC9: Clue = { text: "My two digits are the same.", ok: (x) => x % 10 === Math.floor(x / 10), no: (x) => `the two digits of ${x} are not the same`, yes: "its two digits are the same" };
/** "Guess my number. I am greater than 40 and less than 50. I have 6 ones. What number am I?" The clues fit one number
 * only; the wrong answers fit every clue but one (the mistake of using only some clues). Null when the clues do not work. */
function guess9(rnd: Rnd, level: Level, n: number, clues: Clue[]): Question | null {
  const all = Array.from({ length: 90 }, (_, i) => i + 10), fits = all.filter((x) => clues.every((c) => c.ok(x)));
  if (fits.length !== 1 || fits[0] !== n) return null;
  const near = shuffled(rnd, all.filter((x) => clues.filter((c) => !c.ok(x)).length === 1)).sort((p, q) => Math.abs(p - n) - Math.abs(q - n)), wrong: [number, Clue][] = [];
  for (const c of shuffled(rnd, clues)) { const x = near.find((y) => !c.ok(y) && !wrong.some(([z]) => z === y)); if (x !== undefined) wrong.push([x, c]); }
  for (const x of near) { if (wrong.length >= 3) break; if (!wrong.some(([z]) => z === x)) wrong.push([x, clues.find((c) => !c.ok(x))!]); }
  if (wrong.length < 3) return null;
  return make(level, `Guess my number. ${clues.map((c) => c.text).join(" ")} What number am I?`, String(n), wrong.slice(0, 3).map(([x, c]) => [String(x), `${x} does not fit every clue: ${c.no(x)}.`]),
    `${n}. ${n} fits every clue: ${clues.map((c) => c.yes).join("; ")}.`, { shuffle: true });
}
/** A guess question of one form, tried until its clues fit one number and give three near misses. */
function guessOf9(rnd: Rnd, level: Level, form: 0 | 1 | 2 | 3 | 4 | 5): Question {
  for (;;) {
    let n: number, clues: Clue[];
    if (form === 0) { const t = int(rnd, 2, 8), o = int(rnd, 1, 9); n = 10 * t + o; clues = [range9(10 * t, 10 * t + 10), onesC9(o)]; }
    else if (form === 1) { const t = int(rnd, 2, 9), o = int(rnd, 1, 8); n = 10 * t + o; clues = [tensC9(t), range9(n - 1, n + 1)]; }
    else if (form === 2) { const k = int(rnd, 1, 5), t = int(rnd, 1, 9 - k); n = 10 * t + t + k; clues = [tensC9(t), moreC9(k)]; }
    else if (form === 3) { const t = int(rnd, 2, 8); n = 11 * t; clues = [sameC9, range9(n - int(rnd, 1, 8), n + int(rnd, 1, 8))]; }
    else if (form === 4) { n = notTen(rnd, 22, 88); clues = [range9(n - int(rnd, 2, 9), n + int(rnd, 2, 9)), onesC9(n % 10)]; }
    else { const k = int(rnd, 1, 4), t = int(rnd, 1, 9 - k); n = 11 * t + k; clues = [moreC9(k), range9(n - int(rnd, 3, 9), n + int(rnd, 3, 9))]; }
    if (clues.some((c) => (c.text.match(/\d+/g) ?? []).some((d) => Number(d) < 0 || Number(d) > 99))) continue;
    const q = guess9(rnd, level, n, clues);
    if (q) return q;
  }
}

const T9 = {
  oneTen: (rnd: Rnd): Question[] => { const t = int(rnd, 3, 7), end = pick(rnd, [0, 9]), up = pk(rnd, ["more", "less"] as const);
    return [tenSentence9(rnd, "easy", notTen(rnd, 21, 59), true), tenStory9(rnd, "easy", notTen(rnd, 21, 58), "more"), tenSentence9(rnd, "medium", notTen(rnd, 41, 89), false),
      startUnknown9(rnd, "medium", notTen(rnd, 31, 89), 10, up), chain9(rnd, "hard", 10 * t + end, pk(rnd, ["more", "less"] as const), end ? "more" : "less"),
      pair9(rnd, "hard", 10 * int(rnd, 3, 7) + (end ? 0 : 9), end ? "less" : "more")]; },
  chart: (rnd: Rnd): Question[] => { const e = moveOn9(rnd, [1, -1], [1, -1]), m = moveOn9(rnd, [2, -2], [2, -2, 3, -3]), h = moveOn9(rnd, [3, -3, 4, -4], [2, -2, 3, -3, 4, -4]);
    const n = int(rnd, 11, 89), r = rc9(n)[0], step = pk(rnd, [9, 11] as const), [sr, sc] = [int(rnd, 0, 6), step === 11 ? int(rnd, 0, 6) : int(rnd, 3, 9)];
    const r2 = pick(rnd, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => x !== r));
    return [move9(rnd, "easy", ...e), column9(rnd, "easy", n, n + 10 * (r2 - r)), colEmpty9(rnd, "medium", 10 * int(rnd, 1, 6) + int(rnd, 2, 9)),
      move9(rnd, "medium", ...m), slant9(rnd, "hard", 10 * sr + sc + 1, step), move9(rnd, "hard", ...h)]; },
  placeCmp: (rnd: Rnd): Question[] => { const a = int(rnd, 21, 80), b = a + int(rnd, 8, 15), dg = (lo: number, hi: number) => { for (;;) { const x = int(rnd, lo, hi); if (x % 10 >= 2 && x % 10 <= 7) return x; } };
    return [extreme9(rnd, "easy", 0, "greatest"), inside9(rnd, "easy", `Which number is greater than ${a} but less than ${b}?`, a, b), extreme9(rnd, "medium", 1, pk(rnd, ["greatest", "least"] as const)),
      digit9(rnd, "medium", dg(21, 89), "ones", pk(rnd, ["greater", "less"] as const)), extreme9(rnd, "hard", 2, pk(rnd, ["greatest", "least"] as const)), digit9(rnd, "hard", 10 * int(rnd, 3, 7) + int(rnd, 0, 9), "tens", pk(rnd, ["greater", "less"] as const))]; },
  words: (rnd: Rnd): Question[] => { const t = int(rnd, 2, 8), a = 10 * t + int(rnd, 0, 9), b = 10 * pick(rnd, [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => x !== t)) + int(rnd, 0, 9);
    return [blank9(rnd, "easy", notTen(rnd, 31, 69), "less", false), equal9(rnd, "easy", 10 * int(rnd, 2, 8) + int(rnd, 1, 8)), blank9(rnd, "medium", notTen(rnd, 21, 89), "greater", true),
      words9(rnd, "medium", ...(shuffled(rnd, [a, b]) as [number, number])), trueOf9(rnd, "hard", true), words9(rnd, "hard", ...(shuffled(rnd, [a, Math.floor(a / 10) * 10 + ((a % 10) + int(rnd, 1, 9)) % 10]) as [number, number]))]; },
  symbols: (rnd: Rnd): Question[] => { const t = int(rnd, 2, 8), a = 10 * t + int(rnd, 0, 9), b = 10 * pick(rnd, [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => x !== t)) + int(rnd, 0, 9);
    const m = 10 * int(rnd, 2, 8) + int(rnd, 1, 7), x = int(rnd, 21, 85), z = x + int(rnd, 3, 6), y = 10 * int(rnd, 3, 7) + int(rnd, 3, 7);
    return [symRead9(rnd, "easy", a, b, true), blank9(rnd, "easy", notTen(rnd, 31, 79), "greater", false, true), symTrue9(rnd, "medium", ...(shuffled(rnd, [m, rnd() < 0.5 && swap9(m) !== m ? swap9(m) : m + int(rnd, 1, 2)]) as [number, number])),
      symRead9(rnd, "medium", ...(shuffled(rnd, [x, x + int(rnd, 5, 14)]) as [number, number]), false), inside9(rnd, "hard", `Which number makes both true? ___ > ${x} and ___ < ${z}`, x, z),
      digit9(rnd, "hard", y, pk(rnd, ["ones", "tens"] as const), pk(rnd, ["greater", "less"] as const), true)]; },
  models: (rnd: Rnd): Question[] => { const [p, q] = shuffled(rnd, [1, 2, 3, 4, 5, 6, 7]), t = int(rnd, 2, 7), o = int(rnd, 0, 8), u = int(rnd, 2, 6);
    return [modelTrue9(rnd, "easy", 10 * p + int(rnd, 0, 9), 10 * q + int(rnd, 0, 9)), modelPick9(rnd, "easy", 10 * int(rnd, 2, 5) + int(rnd, 1, 8), ">", false),
      modelTrue9(rnd, "medium", ...(shuffled(rnd, [10 * t + o, 10 * t + int(rnd, o + 1, 9)]) as [number, number])), modelPick9(rnd, "medium", 10 * int(rnd, 4, 7) + int(rnd, 1, 8), "<", false),
      modelTrue9(rnd, "hard", ...(shuffled(rnd, [10 * u + int(rnd, 7, 9), 10 * (u + 1) + int(rnd, 0, 2)]) as [number, number])), modelPick9(rnd, "hard", 10 * int(rnd, 3, 8) + int(rnd, 1, 8), pk(rnd, [">", "<", "="] as const), true)]; },
  stories: (rnd: Rnd): Question[] => { const a = int(rnd, 21, 70), c = notTen(rnd, 22, 87), m = (() => { for (;;) { const v = notTen(rnd, 21, 88); if (v % 10 !== 5) return v; } })();
    return [could9(rnd, "easy", notTen(rnd, 31, 89), "fewer"), could9(rnd, "easy", notTen(rnd, 21, 79), "more"), betweenStory9(rnd, "medium", a, a + int(rnd, 6, 14)),
      lineStory9(rnd, "medium", m, pk(rnd, ["more", "fewer"] as const)), tenMost9(rnd, "hard", pk(rnd, ["most", "fewest"] as const)), betweenStory9(rnd, "hard", c - int(rnd, 1, 2), c + int(rnd, 1, 2))]; },
  order: (rnd: Rnd): Question[] => { const g1 = int(rnd, 1, 2), g2 = int(rnd, 1, 2);
    return [orderList9(rnd, "easy", ord9(rnd, 0), "up"), fitIn9(rnd, "easy", list9(rnd, 12, 95, g1, [12, 40]), g1, "up"), orderList9(rnd, "medium", ord9(rnd, 1), "down"),
      nth9(rnd, "medium", ord9(rnd, 1), pk(rnd, [1, 2] as const)), orderList9(rnd, "hard", ord9(rnd, 2), pk(rnd, ["up", "down"] as const)),
      fitIn9(rnd, "hard", list9(rnd, 12, 95, g2, [3, 6]).reverse(), 3 - g2, "down")]; },
  guess: (rnd: Rnd): Question[] => [guessOf9(rnd, "easy", 0), guessOf9(rnd, "easy", 1), guessOf9(rnd, "medium", 2), guessOf9(rnd, "medium", 3), guessOf9(rnd, "hard", 4), guessOf9(rnd, "hard", 5)],
};
const ONETEN9: IntroPart = { heading: "1 more, 1 less, 10 more, 10 less", text: "1 more or 1 less changes the ones. 10 more or 10 less changes the tens, and the ones stay the same. After a 9, 1 more makes the next ten; from a ten, 1 less ends in 9. When the start is missing, go back the other way." };
const CHART9: IntroPart = { heading: "The hundred chart", text: "Along a row each box is 1 more than the box on its left. Down a column each box is 10 more than the box above it, so all the numbers of a column end in the same digit. One row down and one box to the right is 11 more; one row down and one box to the left is 9 more." };
const CMP9: IntroPart = { heading: "Compare the tens first", text: "The number with more tens is greater, even when the other has more ones. When the tens are the same, the number with more ones is greater. A number with the same digits the other way round is not equal." };
const WORDS9: IntroPart = { heading: "Greater than, less than, equal to", text: "Read from left to right: the first number is greater than, less than or equal to the second. If a number is greater than another, the other is less than it." };
const SYM9: IntroPart = { heading: "The symbols >, < and =", text: "> means is greater than; < means is less than; = means is equal to. The open side always faces the greater number. Read from left to right." };
const BLOCKS9: IntroPart = { heading: "Comparing blocks", text: "Count the rods for the tens and the single cubes for the ones. More blocks in all does not mean greater: the side with more rods is greater." };
const STORY9: IntroPart = { heading: "Comparing in stories", text: "More means a greater number; fewer means a smaller number. \"Could have\" means many numbers work: choose the one that fits. More than one number but fewer than another means between them. On a number line, greater numbers are to the right." };
const ORDER9: IntroPart = { heading: "Putting numbers in order", text: "From least to greatest: start with the number with the fewest tens; for the same tens, the fewer ones first. From greatest to least, the other way. Each number must fit between its neighbors." };
const GUESS9: IntroPart = { heading: "Clues", text: "A clue tells something about the number: how many tens or ones, or what it is greater or less than. The number must fit every clue, not only one. Check each answer with each clue." };
const I9 = {
  oneTen: [ONETEN9, ex("1 less than 100 is **99**, and 10 less than 100 is **90**.")],
  chart: [CHART9, ex("From 5, one row down is **15**, and two rows down is **25**.")],
  placeCmp: [CMP9, ex("80 and 8: 80 has 8 tens and 8 has 0 tens, so **80** is greater.")],
  words: [CMP9, WORDS9, ex("100 is greater than 99, so 99 is **less than** 100.")],
  symbols: [SYM9, CMP9, ex("100 > 9 means 100 is greater than 9; 9 **<** 100.")],
  models: [SYM9, BLOCKS9, ex("10 rods and 9 rods: 100 **>** 90.")],
  stories: [STORY9, ex("Lea has 100 beads and Kai has fewer. Kai could have **99**, but not 100 or 101.")],
  order: [ORDER9, CMP9, ex("From least to greatest: **9, 90, 100**.")],
  guess: [GUESS9, ex("I am greater than 100 and less than 102: I am **101**.")],
};

/** The chapters of Topic 9, in course order. */
export const CHAPTERS: GkChapter[] = [
  C("9.1.1", I9.oneTen, T9.oneTen),
  C("9.2.1", I9.chart, T9.chart),
  C("9.3.1", I9.placeCmp, T9.placeCmp),
  C("9.3.2", I9.words, T9.words),
  C("9.4.1", I9.symbols, T9.symbols),
  C("9.4.2", I9.models, T9.models),
  C("9.5.1", I9.stories, T9.stories),
  C("9.5.2", I9.order, T9.order),
  C("9.6.1", I9.guess, T9.guess),
];
