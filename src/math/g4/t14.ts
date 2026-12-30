// Math mode M9, Grade 4 Topic 14
// ==== Topic 14: Algebra: Generate and Analyze Patterns. Grade 2 and Grade 3 continue counting patterns (by 1, 5, 10,
// 100, within 1,000), find the rule of a short add or subtract pattern and fill add and subtract input/output tables to
// 1,000; Grade 4 Topic 5 fills "divide by 1 digit" tables. No grade below makes shape patterns. Topic 14 goes further
// (Common Core 4.OA.C.5, with 4.NBT.B.4-6): number patterns to ten thousands from a rule (the next number, a blank in the
// middle or at the start, the 10th or 12th number), features that the rule does not say (odd and even, the ones digits,
// multiples, the nth number, which number is in the pattern), "which is true" and "which is NOT true"; multiplication and
// division input/output tables (× 1 digit and × 2 digits, ÷ 10, 100 and multiples of ten, the rule to find) and tables
// with all four operations (a missing Out or In, the one rule that fits every column when the first column fits two, the
// Out that breaks the rule); repeating shape patterns with a core of 2 to 4 shapes (the next shape, the 15th or the 80th
// by dividing by the core's length, how many of one shape), making a pattern from a core (the right row, the core, how
// many shapes, ending with a whole core), shapes that turn by quarter turns and patterns where shape and color repeat on
// their own cores, gaps to complete (one or two, at the start or in the middle); growing tile patterns (Step 4, Step 10,
// Step 25 from the structure, how many each step adds, which step has a number of tiles). No units. ====
import { ex, type GkChapter, int, pick, type Rnd, shuffled } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import { textQ } from "../g1";
import type { CountPic, FlatKind, PCell } from "../../render/art-count";
import { C, type Cand, cm, D, type Gen, nqC, Q6, re, type TCand, who, X } from "./shared";

const M = "−";

const I = (heading: string, text: string, e: string): IntroPart[] => [{ heading, text }, ex(e)];
const ord = (n: number) => `${cm(n)}${n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] ?? "th"}`;

// ======================= number patterns =======================
/** the first 12 numbers of "start at a, add d" (d < 0 subtracts) */
const terms = (a: number, d: number) => Array.from({ length: 12 }, (_, i) => a + i * d);
const seqPic = (l: (number | "?")[], more = true): CountPic => ({ kind: "prow", cells: l.map((x) => (x === "?" ? "?" : { n: x })), more });
const ruleT = (d: number) => (d > 0 ? `add ${cm(d)}` : `subtract ${cm(-d)}`);
/** a start and a step: easy 2-digit steps from 3- and 4-digit starts, medium 2- and 3-digit steps, hard 3-digit steps
 * to ten thousands; subtracting patterns start high enough for 12 numbers */
function seq(rnd: Rnd, level: Level, sub: boolean): [number, number] {
  const d = level === "easy" ? int(rnd, 12, 95) : level === "medium" ? pick(rnd, [int(rnd, 21, 99), int(rnd, 11, 60) * 5]) : pick(rnd, [int(rnd, 101, 480), int(rnd, 21, 90) * 25]);
  const a = level === "easy" ? int(rnd, 350, 4_800) : level === "medium" ? int(rnd, 1_200, 9_500) : int(rnd, 10_500, 68_000);
  return [sub ? a + 12 * d : a, sub ? -d : d];
}

// ---- 14.1.1 complete a pattern from its rule ----
/** "The rule is add 45. What number goes where the question mark is?" (the blank next, in the middle or first) */
const fill = (sub: boolean, where: "next" | "mid" | "first"): Gen => (rnd, level) => {
  const [a, d] = seq(rnd, level, sub), t = terms(a, d).slice(0, 5), j = where === "next" ? 4 : where === "first" ? 0 : int(rnd, 1, 3), n = t[j], D_ = Math.abs(d);
  const how = where === "first" ? `Go back: ${cm(t[1])} ${d > 0 ? M : "+"} ${cm(D_)} = ${cm(n)}, because the rule ${d > 0 ? "adds" : "subtracts"} ${cm(D_)} going forward.` : `${cm(t[j - 1])} ${d > 0 ? "+" : M} ${cm(D_)} = ${cm(n)}.`;
  const back = where === "first" ? t[1] + d : t[j - 1] - d;
  return nqC(level, `The rule is ${ruleT(d)}. What number goes where the question mark is?`, n, [
    [back, where === "first" ? `Going back undoes the rule: ${d > 0 ? "subtract" : "add"}, do not ${d > 0 ? "add" : "subtract"}. ${how}` : `The rule ${d > 0 ? "adds" : "subtracts"}; it does not ${d > 0 ? "subtract" : "add"}. ${how}`],
    [n + 10, `Add or subtract the tens carefully. ${how}`], [n - 10, `Add or subtract the tens carefully. ${how}`],
  ].filter(([x]) => (x as number) > 0 && x !== n) as Cand[], how, D_, { pic: seqPic(t.map((x, i) => (i === j ? "?" : x)), where !== "next") });
};
/** "Start at 1,375 and add 250. What is the 10th number?" */
const nth = (sub: boolean): Gen => (rnd, level) => {
  const [a, d] = seq(rnd, level, sub), k = level === "hard" ? pick(rnd, [10, 12]) : pick(rnd, [8, 9]), n = a + (k - 1) * d, D_ = Math.abs(d);
  const how = `The ${ord(k)} number is ${k - 1} steps after the 1st: ${cm(a)} ${d > 0 ? "+" : M} ${k - 1} ${X} ${cm(D_)} = ${cm(n)}.`;
  return nqC(level, `Start at ${cm(a)} and ${ruleT(d)} each time. What is the ${ord(k)} number?`, n, [
    [a + k * d, `That is ${k} steps: the 1st number is the start, so the ${ord(k)} is only ${k - 1} steps on. ${how}`],
    [a + (k - 2) * d, `That is the ${ord(k - 1)} number. ${how}`],
    ...(d > 0 ? [[k * d, `Start at ${cm(a)}, not at 0. ${how}`]] as Cand[] : []),
  ].filter(([x]) => (x as number) > 0) as Cand[], how, D_);
};

// ---- statements about a pattern (14.1.2, 14.1.3) ----
type St = [string, boolean, string];
const lc = (t: string) => t.replace(/^(That|The) /, (m) => m.toLowerCase());
const oe = (n: number) => (n % 2 ? "odd" : "even");
/** Statements, true and false, about "start at a, add d": each with why it is true or false. */
function statements(rnd: Rnd, a: number, d: number): St[] {
  const t = terms(a, d), D_ = Math.abs(d), more = d > 0, out: St[] = [];
  out.push([`It goes ${more ? "up" : "down"} ${cm(D_)} each time.`, true, `${cm(t[0])} to ${cm(t[1])} is ${more ? "up" : "down"} ${cm(D_)} each time.`]);
  out.push([`It goes ${more ? "down" : "up"} ${cm(D_)} each time.`, false, `The numbers go ${more ? "up" : "down"}: ${cm(t[0])}, then ${cm(t[1])}.`]);
  out.push([`It goes ${more ? "up" : "down"} ${cm(2 * D_)} each time.`, false, `${cm(t[0])} to ${cm(t[1])} is only ${cm(D_)}.`]);
  const P = ["All the numbers are odd.", "All the numbers are even.", "They go odd, even, odd, even.", "They go even, odd, even, odd."];
  const pt = D_ % 2 ? (a % 2 ? 2 : 3) : a % 2 ? 0 : 1, pwhy = D_ % 2 ? `${cm(D_)} is odd, so the numbers change between odd and even: ${cm(t[0])} is ${oe(t[0])}, ${cm(t[1])} is ${oe(t[1])}.` : `${cm(D_)} is even, so every number is ${oe(a)} like ${cm(a)}.`;
  P.forEach((s, i) => out.push([s, i === pt, pwhy]));
  const o0 = t[0] % 10, o1 = t[1] % 10;
  if (D_ % 10 === 0) {
    out.push([`All the numbers end in ${o0}.`, true, `${cm(D_)} ends in 0, so the ones digit never changes.`]);
    out.push([`All the numbers end in ${(o0 + 5) % 10}.`, false, `${cm(t[0])} ends in ${o0}, and ${cm(D_)} ends in 0, so they all end in ${o0}.`]);
  } else {
    out.push([`All the numbers end in ${o0}.`, false, `${cm(t[1])} ends in ${o1}.`]);
    if (D_ % 10 === 5) out.push([`Ones digits: ${o0}, ${o1}, ${o0}, ${o1}, …`, true, `${cm(D_)} ends in 5: adding it changes the ones digit from ${o0} to ${o1} and back.`]);
  }
  for (const K of [3, 4, 5, 6, 9, 25, 50, 100]) {
    if (a % K) continue;
    if (D_ % K === 0) out.push([`All are multiples of ${K}.`, true, `${cm(t[0])} and ${cm(D_)} are both multiples of ${K}, so every number is.`]);
    else out.push([`All are multiples of ${K}.`, false, `${cm(t[0])} is a multiple of ${K}, but ${cm(t[1])} is not.`]);
  }
  const k = int(rnd, 9, 12);
  out.push([`The ${ord(k)} number is ${cm(a + (k - 1) * d)}.`, true, `The ${ord(k)} is ${k - 1} steps on: ${cm(a)} ${more ? "+" : M} ${k - 1} ${X} ${cm(D_)} = ${cm(a + (k - 1) * d)}.`]);
  out.push([`The ${ord(k)} number is ${cm(a + k * d)}.`, false, `That is ${k} steps on; the ${ord(k)} number is only ${k - 1} steps after the 1st.`]);
  const j = int(rnd, 6, 11), off = D_ % 10 === 0 ? 5 : D_ > 20 ? 10 : 1;
  out.push([`${cm(t[j])} is in the pattern.`, true, `${cm(t[j])} is the ${ord(j + 1)} number.`]);
  out.push([`${cm(t[j] + off)} is in the pattern.`, false, `${cm(t[j])} is the ${ord(j + 1)} number and ${cm(t[j + 1 > 11 ? j - 1 : j + 1])} is next to it, so ${cm(t[j] + off)} is skipped.`]);
  return out;
}
/** "Which is true about this pattern?" (one true, three false), or "Which is NOT true …?" (one false, three true). */
function trueQ(rnd: Rnd, level: Level, a: number, d: number, not: boolean, question: string, pic?: CountPic): Question {
  return re(() => {
    const st = shuffled(rnd, statements(rnd, a, d)), right = st.find((s) => s[1] === !not)!, others = st.filter((s) => s[1] === not);
    // never two statements of the same kind (two "Each number is …"): one of each opening
    const head = (s: string) => (s.endsWith("is in the pattern.") ? "in" : s.startsWith("It goes") ? "step" : s.split(" ").slice(0, 3).join(" ")), used = new Set([head(right[0])]), wrong: TCand[] = [];
    for (const s of others) if (wrong.length < 3 && !used.has(head(s[0]))) { used.add(head(s[0])); wrong.push([s[0], not ? `That one is true: ${lc(s[2])}` : `That is not true: ${lc(s[2])}`]); }
    if (wrong.length < 3) return undefined;
    return textQ(level, question, right[0], wrong, `${right[0]} ${not ? `That one is not true: ${lc(right[2])}` : right[2]}`, pic ? { pic } : {});
  });
}
const given = (sub: boolean, not: boolean): Gen => (rnd, level) => {
  const [a, d] = seq(rnd, level, sub);
  // the pattern in words, not a picture: the long answers need the whole width on a phone held sideways
  return trueQ(rnd, level, a, d, not, `Which is ${not ? "NOT " : ""}true about this pattern: ${terms(a, d).slice(0, 5).map(cm).join(" → ")} → …?`);
};
const byRule = (sub: boolean, not: boolean): Gen => (rnd, level) => {
  const [a, d] = seq(rnd, level, sub);
  return trueQ(rnd, level, a, d, not, `The rule is: start at ${cm(a)} and ${ruleT(d)} each time. Which is ${not ? "NOT " : ""}true about the numbers in the pattern?`);
};
/** "The rule is: start at 245 and add 35 each time. Which number will be in the pattern?" */
const inPat: Gen = (rnd, level) => re(() => {
  const [a, d] = seq(rnd, level, false), k = level === "hard" ? int(rnd, 14, 25) : int(rnd, 7, 12), n = a + k * d;
  const isIn = (x: number) => (x - a) % d === 0 && x >= a, how = `${cm(n)} is ${cm(a)} + ${k} ${X} ${cm(d)}, the ${ord(k + 1)} number.`;
  const c = [n + 10, n - 10, n + (d % 10 === 0 ? 5 : 1), n + Math.round(d / 2), n - 1].filter((x) => !isIn(x) && x > a);
  if (c.length < 3) return undefined;
  return nqC(level, `The rule is: start at ${cm(a)} and add ${cm(d)} each time. Which number will be in the pattern?`, n, c.map((x): Cand => [x, `${cm(x)} ${M} ${cm(a)} = ${cm(x - a)}, which is not a whole number of steps of ${cm(d)}. ${how}`]), how, d);
});

// ======================= input/output tables =======================
type Op = "+" | "−" | "×" | "÷";
const ap = (op: Op, r: number, x: number) => (op === "+" ? x + r : op === "−" ? x - r : op === "×" ? x * r : x / r);
const RT: Record<Op, string> = { "+": "add", "−": "subtract", "×": "multiply by", "÷": "divide by" };
const ioPic = (op: Op, r: number | undefined, ins: number[], ask?: ["in" | "out", number], blank = false): CountPic =>
  ({ kind: "io", rule: blank ? undefined : r, ins, outs: ins.map((x) => ap(op, r!, x)), ask, ...(blank ? { op: "−" as const } : op === "+" ? {} : { op }) }) as CountPic;
/** four different In numbers made by f */
const ins4 = (_: Rnd, f: () => number) => re(() => { const l = [f(), f(), f(), f()]; return new Set(l).size === 4 ? l : undefined; });

// ---- 14.2.1 × and ÷ tables ----
/** a × or ÷ rule and its In numbers: easy × 1 digit of 2-digit numbers and ÷ 10 or 100; medium × 1 digit of 3-digit
 * numbers and ÷ multiples of ten; hard × 2 digits and ÷ 25 or 50 */
function mdRule(rnd: Rnd, level: Level, op: "×" | "÷"): [number, number[]] {
  if (op === "×") {
    const r = level === "hard" ? int(rnd, 11, 25) : int(rnd, 3, 9);
    return [r, ins4(rnd, () => (level === "medium" ? int(rnd, 101, 999) : int(rnd, 12, 99)))];
  }
  const r = level === "easy" ? pick(rnd, [10, 100]) : level === "medium" ? pick(rnd, [20, 30, 40, 60, 70, 80, 90]) : pick(rnd, [25, 50]);
  return [r, ins4(rnd, () => r * (level === "easy" ? int(rnd, 12, 99) : int(rnd, 11, 140)))];
}
const mdOut = (op: "×" | "÷"): Gen => (rnd, level) => {
  const [r, ins] = mdRule(rnd, level, op), j = int(rnd, 1, 3), x = ins[j], n = ap(op, r, x), how = `${cm(x)} ${op} ${r} = ${cm(n)}.`;
  return nqC(level, `The rule is ${RT[op]} ${r}. What number goes where the question mark is in the Out row?`, n, [
    [op === "×" ? x + r : x - r, `The rule ${op === "×" ? "multiplies; it does not add" : "divides; it does not subtract"}. ${how}`],
    [op === "×" ? n * 10 : n * 10, `Count the zeros again. ${how}`], [op === "×" ? Math.floor(n / 10) : Math.floor(n / 10), `Count the zeros again. ${how}`],
    [op === "×" ? x * (r + 1) : x / r + 1, `Check the ${op === "×" ? "product" : "quotient"}. ${how}`],
  ].filter(([y]) => (y as number) > 0 && y !== n && Number.isInteger(y)) as Cand[], how, op === "×" ? r : 1, { pic: ioPic(op, r, ins, ["out", j]) });
};
const mdIn = (op: "×" | "÷"): Gen => (rnd, level) => {
  const [r, ins] = mdRule(rnd, level, op), j = int(rnd, 0, 3), x = ins[j], y = ap(op, r, x), back = op === "×" ? "÷" : "×", how = `Undo the rule: ${cm(y)} ${back} ${r} = ${cm(x)}. Check: ${cm(x)} ${op} ${r} = ${cm(y)}.`;
  return nqC(level, `The rule is ${RT[op]} ${r}. What number goes where the question mark is in the In row?`, x, [
    [ap(op, r, y), `Going from Out back to In, do the opposite: ${back}, not ${op}. ${how}`],
    [op === "×" ? y - r : y + r, `Undo ${op === "×" ? "multiplying by dividing, not subtracting" : "dividing by multiplying, not adding"}. ${how}`],
    [y, `${cm(y)} is the Out number. ${how}`],
  ].filter(([z]) => (z as number) > 0 && z !== x && Number.isInteger(z)) as Cand[], how, op === "×" ? 1 : r, { pic: ioPic(op, r, ins, ["in", j]) });
};
const mdRuleQ = (op: "×" | "÷"): Gen => (rnd, level) => {
  const [r, ins] = mdRule(rnd, level, op), x = ins[0], y = ap(op, r, x), how = `${cm(x)} ${op} ${r} = ${cm(y)}, and every other column works the same way.`;
  return nqC(level, `The table's rule is ${RT[op]} ___. What number goes in the blank?`, r, [
    [op === "×" ? y - x : x - y, `${cm(y)} is ${cm(Math.abs(y - x))} ${op === "×" ? "more" : "less"} than ${cm(x)}, but the rule ${op === "×" ? "multiplies" : "divides"}. ${how}`],
    [r + 1, `${cm(x)} ${op} ${r + 1} is not ${cm(y)}. ${how}`], [r - 1, `${cm(x)} ${op} ${r - 1} is not ${cm(y)}. ${how}`],
  ].filter(([z]) => (z as number) > 1 && z !== r) as Cand[], how, 1, { pic: { ...(ioPic(op, r, ins) as Extract<CountPic, { kind: "io" }>), rule: undefined } });
};

// ---- 14.2.2 tables with all four operations (numbers under 1,000) ----
function anyRule(rnd: Rnd, level: Level, op: Op): [number, number[]] {
  if (op === "+") { const r = level === "easy" ? int(rnd, 12, 89) : int(rnd, 105, 480); return [r, ins4(rnd, () => int(rnd, 15, 499))]; }
  if (op === "−") { const r = level === "easy" ? int(rnd, 12, 89) : int(rnd, 105, 480); return [r, ins4(rnd, () => r + int(rnd, 15, 499))]; }
  if (op === "×") { const r = int(rnd, 3, 9); return [r, ins4(rnd, () => int(rnd, 12, level === "easy" ? 50 : 110))]; }
  const r = int(rnd, 3, 9); return [r, ins4(rnd, () => r * int(rnd, 12, level === "easy" ? 60 : 110))];
}
const OPS: Op[] = ["+", "−", "×", "÷"];
const allOut: Gen = (rnd, level) => {
  const op = pick(rnd, OPS), [r, ins] = anyRule(rnd, level, op), j = int(rnd, 1, 3), x = ins[j], n = ap(op, r, x), how = `${cm(x)} ${op} ${r} = ${cm(n)}.`;
  const other: Record<Op, Op> = { "+": "−", "−": "+", "×": "+", "÷": "−" };
  return nqC(level, `The rule is ${RT[op]} ${r}. What number goes where the question mark is in the Out row?`, n, [
    [ap(other[op], r, x), `Use the rule's operation: ${op}, not ${other[op]}. ${how}`], [n + 10, `Check the tens. ${how}`], [n - 10, `Check the tens. ${how}`],
  ].filter(([y]) => (y as number) > 0 && y !== n && Number.isInteger(y)) as Cand[], how, op === "×" ? r : 1, { pic: ioPic(op, r, ins, ["out", j]) });
};
const allIn: Gen = (rnd, level) => {
  const op = pick(rnd, OPS), [r, ins] = anyRule(rnd, level, op), j = int(rnd, 0, 3), x = ins[j], y = ap(op, r, x);
  const back: Record<Op, Op> = { "+": "−", "−": "+", "×": "÷", "÷": "×" }, how = `Undo the rule: ${cm(y)} ${back[op]} ${r} = ${cm(x)}. Check: ${cm(x)} ${op} ${r} = ${cm(y)}.`;
  return nqC(level, `The rule is ${RT[op]} ${r}. What number goes where the question mark is in the In row?`, x, [
    [ap(op, r, y), `From Out back to In, do the opposite of the rule: ${back[op]}, not ${op}. ${how}`], [y, `${cm(y)} is the Out number. ${how}`], [x + 10, `Check the tens. ${how}`], [x - 10, `Check the tens. ${how}`],
  ].filter(([z]) => (z as number) > 0 && z !== x && Number.isInteger(z)) as Cand[], how, 1, { pic: ioPic(op, r, ins, ["in", j]) });
};
/** "Which rule fits every column?": the first column also fits a trap rule */
const ruleT_ = (op: Op, r: number) => `${RT[op].replace(/^./, (c) => c.toUpperCase())} ${cm(r)}`;
const fits = (op: Op, r: number, ins: number[], outs: number[]) => ins.every((x, i) => ap(op, r, x) === outs[i]);
const whichRule: Gen = (rnd, level) => re(() => {
  const op = pick(rnd, ["×", "÷"] as Op[]), r = int(rnd, 2, 9), ins = op === "×" ? ins4(rnd, () => int(rnd, 6, level === "hard" ? 99 : 40)) : ins4(rnd, () => r * int(rnd, 6, level === "hard" ? 99 : 40));
  const outs = ins.map((x) => ap(op, r, x)), d0 = outs[0] - ins[0], trap: [Op, number] = d0 > 0 ? ["+", d0] : ["−", -d0];
  const t2: [Op, number] = op === "×" ? ["×", r + 1] : ["÷", r + 1], t3: [Op, number] = op === "×" ? ["+", outs[1] - ins[1]] : ["−", ins[1] - outs[1]];
  const cands: [Op, number][] = [trap, t3, t2, op === "×" ? ["+", r] : ["−", r]];
  /** a column where the rule fails with a whole number that is not negative, to show in the correction */
  const bad = (o: [Op, number]) => ins.findIndex((x, k) => { const y = ap(o[0], o[1], x); return y !== outs[k] && y >= 0 && Number.isInteger(y); });
  const ok = (o: [Op, number]) => o[1] > 0 && !fits(o[0], o[1], ins, outs) && bad(o) >= 0;
  if (!cands.every(ok)) return undefined;
  const how = `${ruleT_(op, r)} works in every column: ${cm(ins[1])} ${op} ${r} = ${cm(outs[1])}.`;
  const why = (o: [Op, number]) => { const i = bad(o); return `It fails for In ${cm(ins[i])}: ${cm(ins[i])} ${o[0]} ${cm(o[1])} = ${cm(ap(o[0], o[1], ins[i]))}, not ${cm(outs[i])}. A rule must fit every column. ${how}`; };
  return textQ(level, "Which rule fits every column of this table?", ruleT_(op, r), cands.map((o): TCand => [ruleT_(o[0], o[1]), why(o)]), how, { pic: ioPic(op, r, ins, undefined, true) });
});
/** "One Out number is wrong. Which In number has the wrong Out?" */
const wrongOut: Gen = (rnd, level) => {
  const op = pick(rnd, OPS), [r, ins] = anyRule(rnd, level, op), j = int(rnd, 0, 3), outs = ins.map((x) => ap(op, r, x)), bad = outs[j] + pick(rnd, [10, -10, 1, -1, 100]);
  if (bad <= 0) return wrongOut(rnd, level);
  const shown = outs.map((y, i) => (i === j ? bad : y)), how = `${cm(ins[j])} ${op} ${r} = ${cm(outs[j])}, not ${cm(bad)}.`;
  return textQ(level, `The rule is ${RT[op]} ${r}. One Out number is wrong. Which In number has the wrong Out?`, cm(ins[j]), ins.filter((_, i) => i !== j).map((x): TCand => [cm(x), `${cm(x)} ${op} ${r} = ${cm(ap(op, r, x))}: that Out is right.`]), how,
    { pic: { kind: "io", rule: r, ins, outs: shown, ...(op === "+" ? {} : { op }) } });
};

// ======================= shape patterns =======================
type Sh = { s: FlatKind; c: number; rot?: number };
const COL = ["blue", "green", "orange", "yellow", "pink", "purple"];
const SHAPES: FlatKind[] = ["circle", "triangle", "square", "rectangle", "hexagon", "rhombus", "pentagon", "trapezoid"];
const SNAME: Partial<Record<FlatKind, string>> = { semicircle: "half circle", triangle2: "triangle" };
const sn = (s: FlatKind) => SNAME[s] ?? s;
const pl = (s: FlatKind) => (s === "rhombus" ? "rhombuses" : `${sn(s)}s`);
const TURN = ["same as the 1st", "1/4 turn from the 1st", "1/2 turn from the 1st", "3/4 turn from the 1st"];
const nm = (x: Sh) => `${COL[x.c]} ${sn(x.s)}`;
const same = (x: Sh, y: Sh) => x.s === y.s && x.c === y.c && (x.rot ?? 0) % 360 === (y.rot ?? 0) % 360;
const flatPic = (x: Sh): CountPic => ({ kind: "flat", s: x.s, c: x.c, rot: x.rot ?? 0 });
const rowPic = (l: (Sh | "?")[], nums = true, more = false, per?: number): CountPic => ({ kind: "prow", cells: l as PCell[], nums, more, ...(per ? { per } : {}) });
/** a core: one distinct shape of a distinct color for each letter of the form ("AAB") */
const CORES: Record<Level, string[]> = { easy: ["AB", "ABC", "AAB", "ABB"], medium: ["ABC", "AAB", "ABB", "AABB", "ABCD"], hard: ["AABB", "ABCD", "ABAC", "ABBC", "AABC"] };
function coreOf(rnd: Rnd, form: string): Sh[] {
  const ss = shuffled(rnd, SHAPES), cs = shuffled(rnd, [0, 1, 2, 3, 4, 5]);
  return [...form].map((ch) => { const k = ch.charCodeAt(0) - 65; return { s: ss[k], c: cs[k] }; });
}
const coreT = (core: Sh[]) => core.map(nm).join(", ");
const rep = (core: Sh[], n: number) => Array.from({ length: n }, (_, i) => core[i % core.length]);
/** a shape not in the core: the core's shape in another color, or another shape in a core color */
function strangers(rnd: Rnd, core: Sh[], like: Sh): Sh[] {
  const out: Sh[] = [];
  for (const c of shuffled(rnd, [0, 1, 2, 3, 4, 5])) if (!core.some((x) => x.c === c)) { out.push({ s: like.s, c }); break; }
  for (const s of shuffled(rnd, SHAPES)) if (!core.some((x) => x.s === s)) { out.push({ s, c: like.c }); break; }
  return out;
}
/** a question with shape answers: each option a picture, named by its color and shape */
function shQ(level: Level, question: string, right: Sh, cands: [Sh, string][], why: string, pic: CountPic, name = nm): Question {
  const seen: Sh[] = [right], wrong: TCand[] = [], pics: Record<string, CountPic> = { [name(right)]: flatPic(right) };
  for (const [x, t] of cands) if (wrong.length < 3 && !seen.some((y) => same(x, y)) && !seen.some((y) => name(y) === name(x))) { seen.push(x); wrong.push([name(x), t]); pics[name(x)] = flatPic(x); }
  return textQ(level, question, name(right), wrong, `${name(right)}. ${why}`, { pic, optionPics: pics });
}
const divWhy = (n: number, core: Sh[]) => {
  const L = core.length, q = Math.floor(n / L), r = n % L;
  return r ? `The core has ${L} shapes. ${cm(n)} ${D} ${L} = ${q} R ${r}: after ${q} whole cores comes the ${ord(r)} shape of the core.` : `The core has ${L} shapes. ${cm(n)} ${D} ${L} = ${q} with no remainder: the ${ord(n)} shape ends a core, so it is the last shape of the core.`;
};

// ---- 14.3.1 extend ----
const shown = (rnd: Rnd, core: Sh[]) => Math.min(11, 2 * core.length + int(rnd, 0, core.length - 1));
const nextSh: Gen = (rnd, level) => {
  const core = coreOf(rnd, pick(rnd, CORES[level])), L = core.length, k = shown(rnd, core), right = core[k % L];
  const why = `The core ${coreT(core)} repeats; the ${ord(k)} shape is the ${ord(((k - 1) % L) + 1)} of the core, so next comes the ${ord((k % L) + 1)}.`;
  return shQ(level, "Which shape comes next?", right, [[core[(k - 1) % L], `That is the last shape again. ${why}`], [core[(k + 1) % L], `That one comes after the next. ${why}`], ...core.map((x): [Sh, string] => [x, `Count where the row is in the core. ${why}`]), ...strangers(rnd, core, right).map((x): [Sh, string] => [x, `That shape is not in the pattern. ${why}`])], why, rowPic(rep(core, k), true, true));
};
const nthSh = (big: boolean): Gen => (rnd, level) => {
  const core = coreOf(rnd, pick(rnd, CORES[level])), L = core.length, k = shown(rnd, core), n = big ? int(rnd, 40, 120) : int(rnd, 13, 30), right = core[(n - 1) % L], why = divWhy(n, core);
  return shQ(level, `The pattern goes on. Which shape is the ${ord(n)}?`, right, [[core[n % L], `That is the ${ord(n + 1)} shape. ${why}`], [core[(n + L - 2) % L], `That is the ${ord(n - 1)} shape. ${why}`], [core[0], `Use the remainder to find the place in the core. ${why}`], ...strangers(rnd, core, right).map((x): [Sh, string] => [x, `That shape is not in the pattern. ${why}`])], why, rowPic(rep(core, k), true, true));
};
/** "How many green squares are in the first 40 shapes?" */
const howMany = (rnd: Rnd, level: Level, core: Sh[], n: number, question: (x: Sh) => string, pic?: CountPic) => {
  const L = core.length, kinds = core.filter((x, i) => core.findIndex((y) => same(x, y)) === i), x = pick(rnd, kinds), per = core.filter((y) => same(x, y)).length, q = Math.floor(n / L), r = n % L, left = core.slice(0, r).filter((y) => same(x, y)).length, ans = q * per + left;
  const how = `${cm(n)} ${D} ${L} = ${q}${r ? ` R ${r}` : ""}: ${q} cores with ${per} ${per === 1 ? sn(x.s) : pl(x.s)} each make ${q * per}${r ? `, and the ${r === 1 ? "1 shape" : `${r} shapes`} left over ${r === 1 ? "has" : "have"} ${left === 0 ? "none" : `${left} more`}` : ""}.`;
  return nqC(level, question(x), ans, [
    ...(left ? [[q * per, `Count the ${pl(x.s)} in the shapes left over too. ${how}`]] as Cand[] : []), [(q + 1) * per, `There are only ${q} whole cores. ${how}`],
    [n - ans, `That is how many other shapes there are. ${how}`], [q, `That is how many cores there are. ${how}`],
  ].filter(([y]) => (y as number) > 0 && y !== ans) as Cand[], how, 1, pic ? { pic } : {});
};
const countSh = (big: boolean): Gen => (rnd, level) => {
  const core = coreOf(rnd, pick(rnd, CORES[level])), k = shown(rnd, core), n = big ? int(rnd, 50, 120) : int(rnd, 20, 40);
  return howMany(rnd, level, core, n, (x) => `The pattern goes on. How many ${COL[x.c]} ${pl(x.s)} are in the first ${n} shapes?`, rowPic(rep(core, k), true, true));
};

// ---- 14.3.2 make ----
const cap14 = (s: string) => s[0].toUpperCase() + s.slice(1);
const nameS = (l: Sh[]) => l.map((x) => sn(x.s)).join(", ");
/** "Rosa starts with the core … and repeats it. Which row shows her pattern?" */
const rowQ: Gen = (rnd, level) => re(() => {
  const core = coreOf(rnd, pick(rnd, CORES[level])), L = core.length, m = L === 4 ? 8 : 6, right = rep(core, m), name = who(rnd);
  const extra = strangers(rnd, core, core[0])[1];
  const rows: [Sh[], string][] = [
    [rep(core.slice(0, L - 1), m), `That row repeats only ${L - 1} shapes: the core has ${L}.`],
    [rep([...core, core[L - 1]], m), `That row has an extra ${sn(core[L - 1].s)} in each core.`],
    [rep([...core.slice(0, 1), extra, ...core.slice(1)], m), `That row has a ${sn(extra.s)}, which is not in the core.`],
    [rep([core[0], ...core.slice(1).reverse()], m), "That row has the core's shapes in another order."],
  ];
  const seen = new Set([nameS(right)]), wrong: TCand[] = [], pics: Record<string, CountPic> = { [nameS(right)]: rowPic(right, false, false, m / 2) };
  for (const [l, t] of rows) if (wrong.length < 3 && !seen.has(nameS(l))) { seen.add(nameS(l)); wrong.push([nameS(l), t]); pics[nameS(l)] = rowPic(l, false, false, m / 2); }
  if (wrong.length < 3) return undefined;
  return textQ(level, `${name} starts with the core ${coreT(core)} and repeats it. Which row shows the pattern?`, nameS(right), wrong, `${nameS(right)}: the core, then the core again.`, { optionPics: pics });
});
/** "What is the core of this pattern?" */
const coreQ: Gen = (rnd, level) => {
  const core = coreOf(rnd, pick(rnd, CORES[level])), L = core.length, k = Math.min(12, 3 * L), uniq = core.filter((x, i) => core.findIndex((y) => same(x, y)) === i);
  const why = `${cap14(nameS(core))} is the shortest part that repeats again and again from the 1st shape.`;
  const c: [Sh[], string][] = [
    [core.slice(0, L - 1), `After ${nameS(core.slice(0, L - 1))} the pattern does not start again. ${why}`],
    [rep(core, L + 1), `That is longer than the core: the core starts again at the ${ord(L + 1)} shape. ${why}`],
    [uniq, `A core keeps every shape, even a shape that comes twice. ${why}`],
    [[...core.slice(1), core[0]], `A core is read from the 1st shape. ${why}`],
  ];
  // each answer is a picture of its shapes (a written list can be too long for a phone held sideways)
  const pics: Record<string, CountPic> = { [nameS(core)]: rowPic(core, false) };
  for (const [l] of c) pics[nameS(l)] ??= rowPic(l, false);
  const q = textQ(level, "What is the core of this pattern?", nameS(core), c.map(([l, t]): TCand => [nameS(l), t]), `${nameS(core)}: the shortest part that repeats again and again from the 1st shape.`, { pic: rowPic(rep(core, k), false, true) });
  return { ...q, optionPics: Object.fromEntries([q.answer, ...q.wrong.map((w) => w.option)].map((o) => [o, pics[o]])) };
};
const makeCount = (big: boolean): Gen => (rnd, level) => {
  const core = coreOf(rnd, pick(rnd, CORES[level])), n = big ? int(rnd, 50, 150) : int(rnd, 20, 45), name = who(rnd);
  return howMany(rnd, level, core, n, (x) => `${name} makes a pattern with the core ${coreT(core)}, then the core again and again. ${name} makes ${n} shapes in all. How many ${COL[x.c]} ${pl(x.s)} does ${name} use?`);
};
/** "… stops at the end of a whole core. How many shapes could the pattern have?" */
const wholeQ: Gen = (rnd, level) => {
  const core = coreOf(rnd, pick(rnd, CORES[level].filter((f) => f.length > 2))), L = core.length, q = int(rnd, 6, level === "hard" ? 25 : 12), n = q * L, name = who(rnd);
  const how = `A pattern that ends with a whole core has a number of shapes that is a multiple of ${L}: ${q} ${X} ${L} = ${n}.`;
  const c = [n - 1, n + 1, n + 2, n - 2, n + L + 1].filter((x) => x % L).map((x): Cand => [x, `${x} ${D} ${L} = ${Math.floor(x / L)} R ${x % L}: the last core is not whole. ${how}`]);
  return nqC(level, `${name} makes a pattern with the core ${coreT(core)} and stops at the end of a whole core. How many shapes could the pattern have?`, n, c, how, 1);
};

// ---- 14.3.3 the next shape: turns, and shape and color on their own cores ----
const TURNERS: FlatKind[] = ["trapezoid", "semicircle", "triangle2"];
const turnQ = (n0: number | undefined): Gen => (rnd, level) => {
  const s = pick(rnd, TURNERS), c = int(rnd, 0, 5), step = pick(rnd, [90, 270, ...(level === "easy" ? [180] : [])]), k = step === 180 ? 6 : 5, n = n0 === undefined ? k + 1 : int(rnd, level === "hard" ? 21 : 9, level === "hard" ? 60 : 20);
  const at = (i: number): Sh => ({ s, c, rot: ((i - 1) * step) % 360 }), right = at(n);
  const name = (x: Sh) => `${sn(s)}, ${TURN[((x.rot ?? 0) % 360) / 90]}`, dir = step === 90 ? "a 1/4 turn clockwise" : step === 270 ? "a 1/4 turn counterclockwise" : "a 1/2 turn";
  const why = n0 === undefined ? `Each shape is the one before turned ${dir}.` : `Each shape is the one before turned ${dir}; the turns repeat every ${360 / (step === 270 ? 90 : step)} shapes, so the ${ord(n)} is turned like the ${ord(((n - 1) % (360 / (step === 270 ? 90 : step))) + 1)}.`;
  return shQ(level, n0 === undefined ? "Which shape comes next?" : `The pattern goes on. Which shape is the ${ord(n)}?`, right, [0, 90, 180, 270].map((r): [Sh, string] => [{ s, c, rot: r }, r === at(n - 1).rot ? `That is the shape before. ${why}` : r === at(n + 1).rot ? `That is one turn too many. ${why}` : `Turn ${step === 270 ? "the other way" : "the same way each time"}. ${why}`]), why, rowPic(Array.from({ length: k }, (_, i) => at(i + 1)), true, true), name);
};
/** shapes repeat on one core and colors on another (lengths 2 and 3) */
const twoQ = (nth_: boolean): Gen => (rnd, level) => {
  const [ls, lc] = pick(rnd, level === "easy" ? [[2, 3], [3, 2]] : [[2, 3], [3, 2], [3, 4], [4, 3]]), ss = shuffled(rnd, SHAPES).slice(0, ls), cs = shuffled(rnd, [0, 1, 2, 3, 4, 5]).slice(0, lc);
  const at = (i: number): Sh => ({ s: ss[(i - 1) % ls], c: cs[(i - 1) % lc] }), k = Math.min(11, 2 * Math.max(ls, lc) + 1), n = nth_ ? int(rnd, level === "hard" ? 25 : 13, level === "hard" ? 60 : 24) : k + 1, right = at(n);
  const why = nth_ ? `The shapes repeat every ${ls} and the colors every ${lc}. ${cm(n)} ${D} ${ls} leaves ${n % ls}, so the shape is the ${ord(((n - 1) % ls) + 1)} of its core; ${cm(n)} ${D} ${lc} leaves ${n % lc}, so the color is the ${ord(((n - 1) % lc) + 1)} of its core.` : `The shapes repeat every ${ls} (${ss.map(sn).join(", ")}) and the colors every ${lc} (${cs.map((c) => COL[c]).join(", ")}).`;
  return shQ(level, nth_ ? `The pattern goes on. Which shape is the ${ord(n)}?` : "Which shape comes next?", right, [
    [{ s: right.s, c: at(n + 1).c }, `The shape is right, but the color is not. ${why}`], [{ s: at(n + 1).s, c: right.c }, `The color is right, but the shape is not. ${why}`],
    [{ s: right.s, c: at(n - 1).c }, `The shape is right, but the color is not. ${why}`], [{ s: at(n - 1).s, c: right.c }, `The color is right, but the shape is not. ${why}`], [at(n + 1), `That one comes later. ${why}`], [at(n - 1), `That one comes earlier. ${why}`],
  ], why, rowPic(Array.from({ length: k }, (_, i) => at(i + 1)), true, true));
};

// ---- 14.3.4 complete ----
/** the shortest repeat that fits every shown shape ("?" fits anything) */
export const period = (l: (Sh | "?")[]) => {
  for (let p = 1; p <= l.length; p++) if (l.every((x, i) => l.every((y, j) => j % p !== i % p || x === "?" || y === "?" || same(x, y)))) return p;
  return l.length;
};
const gapQ = (where: "mid" | "first"): Gen => (rnd, level) => re(() => {
  const core = coreOf(rnd, pick(rnd, CORES[level])), L = core.length, k = Math.min(11, 2 * L + int(rnd, 1, L - 1)), g = where === "first" ? 0 : int(rnd, L, k - 2), row = rep(core, k).map((x, i) => (i === g ? "?" as const : x));
  if (period(row) !== L) return undefined;
  const right = core[g % L], why = `The core ${coreT(core)} repeats; the ${ord(g + 1)} place is the ${ord((g % L) + 1)} of the core.`;
  return shQ(level, "Which shape goes where the question mark is?", right, [[core[(g + 1) % L], `That is the shape after it. ${why}`], [core[(g + L - 1) % L], `That is the shape before it. ${why}`], ...core.map((x): [Sh, string] => [x, `Find the place in the core. ${why}`]), ...strangers(rnd, core, right).map((x): [Sh, string] => [x, `That shape is not in the pattern. ${why}`])], why, rowPic(row, true, true));
});
const gap2: Gen = (rnd, level) => re(() => {
  const core = coreOf(rnd, pick(rnd, CORES[level].filter((f) => f.length > 2))), L = core.length, k = Math.min(12, 3 * L), g1 = int(rnd, 1, k - 4), g2 = int(rnd, g1 + 2, k - 1);
  if (g1 % L === g2 % L) return undefined;
  const row = rep(core, k).map((x, i) => (i === g1 || i === g2 ? "?" as const : x));
  if (period(row) !== L) return undefined;
  const a = core[g1 % L], b = core[g2 % L], T = (x: Sh, y: Sh) => `${nm(x)}, then ${nm(y)}`, why = `The core ${coreT(core)} repeats: the ${ord(g1 + 1)} place is the ${ord((g1 % L) + 1)} of the core and the ${ord(g2 + 1)} the ${ord((g2 % L) + 1)}.`;
  const opts: [Sh, Sh, string][] = [[b, a, `The two shapes are in the wrong order. ${why}`], [a, a, `Each box has its own place in the core. ${why}`], [b, b, `Each box has its own place in the core. ${why}`], [core[(g1 + 1) % L], b, `The first box is not right. ${why}`], [a, core[(g2 + 1) % L], `The second box is not right. ${why}`]];
  const seen = new Set([T(a, b)]), wrong: TCand[] = [], pics: Record<string, CountPic> = { [T(a, b)]: rowPic([a, b], false) };
  for (const [x, y, t] of opts) if (wrong.length < 3 && !seen.has(T(x, y))) { seen.add(T(x, y)); wrong.push([T(x, y), t]); pics[T(x, y)] = rowPic([x, y], false); }
  if (wrong.length < 3) return undefined;
  return textQ(level, "Which two shapes go where the question marks are, in order?", T(a, b), wrong, `${T(a, b)}. ${why}`, { pic: rowPic(row, true, false), optionPics: pics });
});

// ======================= 14.4.1 growing tile patterns =======================
type Grow = { cells: (n: number) => string[]; a: number; b: number };
const box = (w: number, h: number, f: (x: number, y: number) => boolean) => Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => (f(x, y) ? "#" : ".")).join(""));
const GROWS: Grow[] = [
  { cells: (n) => box(n + 1, n + 1, (x, y) => x === 0 || y === n), a: 2, b: 1 }, // an L
  { cells: (n) => box(2 * n + 1, 2 * n + 1, (x, y) => x === n || y === n), a: 4, b: 1 }, // a plus
  { cells: (n) => box(n + 1, 2, () => true), a: 2, b: 2 }, // two rows
  { cells: (n) => box(2 * n + 1, n + 1, (x, y) => y === 0 || x === n), a: 3, b: 1 }, // a T
  { cells: (n) => box(n + 2, n + 2, (x, y) => x === 0 || y === 0 || x === n + 1 || y === n + 1), a: 4, b: 4 }, // a frame
  { cells: (n) => box(n, 3, () => true), a: 3, b: 0 }, // three rows
];
const growPic = (g: Grow): CountPic => ({ kind: "figs", figs: [1, 2, 3].map((n) => ({ cells: g.cells(n), name: `Step ${n}` })) });
const tiles = (g: Grow, n: number) => g.a * n + g.b;
const gHow = (g: Grow, n: number) => `Each step adds ${g.a} ${g.a === 1 ? "square" : "squares"}${g.b ? `, and ${g.b} more ${g.b === 1 ? "is" : "are"} always there` : ""}: Step ${n} has ${g.a} ${X} ${n}${g.b ? ` + ${g.b}` : ""} = ${cm(tiles(g, n))} squares.`;
const growN = (n0: "next" | "mid" | "far"): Gen => (rnd, level) => {
  const g = pick(rnd, GROWS), n = n0 === "next" ? 4 : n0 === "mid" ? int(rnd, 8, 15) : int(rnd, 20, 60), t = tiles(g, n), how = gHow(g, n);
  return nqC(level, `The pattern grows the same way each step. How many squares will Step ${n} have?`, t, [
    [n * tiles(g, 1), `Step ${n} is not ${n} copies of Step 1. ${how}`], [tiles(g, n - 1), `That is Step ${n - 1}. ${how}`], [tiles(g, n + 1), `That is Step ${n + 1}. ${how}`], [g.a * n, `Count the squares that are always there too. ${how}`], [tiles(g, 3) + 1, `Each step adds ${g.a}, not 1. ${how}`],
  ].filter(([x]) => (x as number) > 0 && x !== t) as Cand[], how, g.a, { pic: growPic(g) });
};
/** "How many more squares does Step 9 have than Step 4?" */
const growAdd: Gen = (rnd, level) => {
  const g = pick(rnd, GROWS), m = int(rnd, 4, 6), n = m + int(rnd, 3, 5), d = tiles(g, n) - tiles(g, m), how = `Each step adds ${g.a}: Step 1 has ${tiles(g, 1)}, Step 2 has ${tiles(g, 2)}, Step 3 has ${tiles(g, 3)}. From Step ${m} to Step ${n} is ${n - m} steps: ${n - m} ${X} ${g.a} = ${d}.`;
  return nqC(level, `How many more squares does Step ${n} have than Step ${m}?`, d, [[g.a, `That is one step. ${how}`], [(n - m + 1) * g.a, `From Step ${m} to Step ${n} is ${n - m} steps, not ${n - m + 1}. ${how}`], [tiles(g, n), `That is all the squares of Step ${n}. ${how}`], [(n - m - 1) * g.a, `From Step ${m} to Step ${n} is ${n - m} steps, not ${n - m - 1}. ${how}`]].filter(([x]) => (x as number) > 0 && x !== d) as Cand[], how, g.a, { pic: growPic(g) });
};
const whichStep: Gen = (rnd, level) => {
  const g = pick(rnd, GROWS.filter((x) => x.b > 0 && x.a > 1)), n = int(rnd, 12, 40), t = tiles(g, n), how = `Take away the ${g.b} that ${g.b === 1 ? "is" : "are"} always there, then divide by ${g.a}: (${cm(t)} ${M} ${g.b}) ${D} ${g.a} = ${n}.`;
  return nqC(level, `The pattern grows the same way each step. Which step will have ${cm(t)} squares?`, n, [
    ...(t % g.a === 0 ? [[t / g.a, `Take away the ${g.b} squares that are always there first. ${how}`]] as Cand[] : []), [n + 1, `Step ${n + 1} has ${cm(tiles(g, n + 1))} squares. ${how}`], [n - 1, `Step ${n - 1} has ${cm(tiles(g, n - 1))} squares. ${how}`], [t - g.b, `That is how many squares the steps add. ${how}`],
  ].filter(([x]) => (x as number) > 0 && x !== n) as Cand[], how, 1, { pic: growPic(g) });
};

// ======================= chapters =======================
const T14 = {
  r1: Q6(fill(false, "next"), fill(true, "mid"), fill(false, "mid"), fill(true, "first"), nth(false), nth(true)),
  g2: Q6(given(false, false), given(true, false), given(false, false), given(true, true), given(false, true), given(true, false)),
  b3: Q6(byRule(false, false), inPat, byRule(true, false), byRule(false, true), inPat, byRule(true, true)),
  md: Q6(mdOut("×"), mdOut("÷"), mdIn("×"), mdIn("÷"), mdRuleQ("×"), mdRuleQ("÷")),
  al: Q6(allOut, allIn, allIn, whichRule, wrongOut, whichRule),
  ex: Q6(nextSh, nthSh(false), nthSh(false), countSh(false), nthSh(true), countSh(true)),
  mk: Q6(rowQ, coreQ, rowQ, makeCount(false), wholeQ, makeCount(true)),
  nx: Q6(turnQ(undefined), twoQ(false), turnQ(undefined), twoQ(false), turnQ(1), twoQ(true)),
  cp: Q6(gapQ("mid"), gapQ("first"), gapQ("mid"), gapQ("first"), gap2, gap2),
  gr: Q6(growN("next"), growAdd, growN("mid"), growN("mid"), whichStep, growN("far")),
};
const IN14: Record<keyof typeof T14, IntroPart[]> = {
  r1: I("Use the rule", "A rule tells how to get from one number to the next. Add 375 means each number is 375 more than the one before; subtract 375 means 375 less. To find a missing number in the middle, use the rule on the number before it. To find a missing first number, go back: do the opposite of the rule. The 1st number is the start, so the 10th number is 9 steps after it: add 9 times the step.", "Start at 86,000 and subtract 375: 86,000, 85,625, 85,250, 84,875. The 10th number is 86,000 minus 9 times 375."),
  g2: I("Look closely at a pattern", "Find the rule first: how much does each number change? Then look for things the rule does not say. Odd and even: adding an even number keeps odd numbers odd and even numbers even; adding an odd number switches every time. Ones digits: a step that ends in 0 keeps the ones digit, a step that ends in 5 switches between two digits. Multiples: when the start and the step are multiples of a number, all the numbers are. The 10th number is 9 steps after the 1st. Check each statement; NOT asks for the one that is false.", "70,005, 70,020, 70,035: the step is 15, odd and ending in 5, so the numbers go odd, even, odd and the ones digits go 5, 0, 5, 0."),
  b3: I("Think about a rule's pattern", "You can tell a lot about a pattern without writing it all. Write the first few numbers from the rule, then reason. An even step keeps every number odd, or every number even, like the start; an odd step switches between odd and even. A step that ends in 0 never changes the ones digit. A number is in the pattern when it is the start plus a whole number of steps: take the start away and check that the steps fit exactly.", "Start at 90,000 and add 600: every number ends in 00 and is even. 93,000 is in the pattern: 3,000 is 5 steps of 600. 93,100 is not."),
  md: I("Multiplication and division tables", "An input/output table follows one rule for every column. Multiply by 8: each Out is the In times 8. Divide by 40: each Out is the In divided by 40. To find a missing In, undo the rule: divide where the rule multiplies, multiply where it divides. To find the rule, look at one column and check it with the others. Dividing by 10 or 100 takes away one or two zeros.", "Rule: multiply by 30. In 1,200, Out 36,000. Rule: divide by 80. Out 700, In 56,000."),
  al: I("Tables with all four operations", "The rule can add, subtract, multiply or divide. Use it from In to Out; to go back from Out to In, do the opposite operation. One column can fit more than one rule: In 6 and Out 18 fit add 12 and also multiply by 3. So test a rule on every column before you choose it. A wrong Out is the one where the rule does not give the number shown.", "In 2,000, Out 6,000 fits add 4,000 and multiply by 3; In 3,000, Out 9,000 shows that only multiply by 3 fits both."),
  ex: I("Repeating shape patterns", "In a repeating pattern, a group of shapes, the core, repeats again and again. Find the core: the shortest part that starts again. To find the next shape, see where the row stops in the core. To find a far shape, like the 100th, divide by the number of shapes in the core: the remainder tells the place in the core; no remainder means the last shape of the core. To count one shape, count it in the whole cores, then in the shapes left over.", "Core: star, moon, moon, sun (4 shapes). 150 divided by 4 is 37 R2, so the 150th is a moon. The first 150 shapes have 37 suns."),
  mk: I("Make a repeating pattern", "To make a repeating pattern, choose a core and write it again and again, always in the same order. The core of a pattern is the shortest part that repeats from the 1st shape; a shape can be in the core more than once. A pattern that ends with a whole core has a number of shapes that is a multiple of the core's length. To find how many of one shape you need, divide the number of shapes by the core's length.", "Core: star, star, moon. For 300 shapes: 300 divided by 3 is 100 cores, so 200 stars and 100 moons."),
  nx: I("Find the next shape", "Look at what changes from one shape to the next. A shape can turn: a 1/4 turn clockwise each time comes back to the start after 4 turns. The shape and the color can each repeat on their own core: find the shape's core and the color's core, then use each one to find the next shape. For a far shape, divide its place by each core's length and use the remainders.", "Shapes star, moon; colors red, white, black. The 100th: 100 divided by 2 leaves 0, a moon; 100 divided by 3 leaves 1, red: a red moon."),
  cp: I("Complete a repeating pattern", "Find the core from the shapes you can see: the shortest group that repeats. Then count places: a question mark at a place takes the shape of that place in the core. A question mark at the start takes the 1st shape of the core. With two question marks, find each one by its own place, in order.", "Core: star, moon, sun, sun. The 14th place: 14 divided by 4 is 3 R2, so a moon goes there."),
  gr: I("Growing patterns", "A growing pattern adds the same number of squares at each step. Find how many squares each step adds, and how many are always there. Then Step 50 has 50 times the step plus the squares that are always there: no need to draw it. Step 50 is not 50 copies of Step 1. To find which step has a number of squares, take away the ones always there, then divide by what each step adds.", "A pattern of 7, 12, 17 adds 5 each step and always has 2 more: Step 100 has 5 times 100 plus 2 squares."),
};

/** Each chapter reads the seed with its own stride, so neighboring chapters show other numbers. */
const by = (j: number, quiz: GkChapter["quiz"]): GkChapter["quiz"] => (rnd) => quiz(() => { for (let i = 1; i < j; i++) rnd(); return rnd(); });
let J = 0;
const CH = (id: string, k: keyof typeof T14): GkChapter => { J++; return C(id, IN14[k], by(J, T14[k])); };

export const CHAPTERS: GkChapter[] = [
  CH("14.1.1", "r1"), CH("14.1.2", "g2"), CH("14.1.3", "b3"),
  CH("14.2.1", "md"), CH("14.2.2", "al"),
  CH("14.3.1", "ex"), CH("14.3.2", "mk"), CH("14.3.3", "nx"), CH("14.3.4", "cp"),
  CH("14.4.1", "gr"),
];
