// Math mode M9, Grade 5 Topic 15
// ==== Topic 15: Algebra: Analyze Patterns and Relationships (Common Core 5.OA.B.3, with 5.NBT.B.7, 5.NF.A.1, 5.G.A.2).
// Grade 4 has patterns and tables with one operation and Topic 14 rules such as y = 3 × x + 2 and what a line tells. Here:
// patterns with two-step rules, decimals and fractions (next, missing, first, which rule); tables for y = x − 7, y = x ÷ 3 + 4,
// y = 5 × (x + 2) and stories; two patterns compared (times, a fraction of, more than, a growing difference, the same number);
// their graphs; lines that go down and lines that meet; rules from tables of stories; tables filled from a graph. 15.4.2 has
// units: Metric (liters, kilometers, centimeters) and US (gallons, miles, inches). Introductions use numbers past the quizzes. ====
import { type GkChapter, int, pick, type Rnd, shuffled } from "../gk";
import type { IntroPart, Question } from "../course";
import { by, C, type Cand, cm, d3q, D3, form, type Gen, I, nq, Q6, re, type TCand, tq, vq, who, X } from "./shared";
import { alt, apart, cap, GX, GY, lets, more, NB, op, type Plane, pl, pq, type Pt, same, SW } from "./t14";

const ORD = ["first", "second", "third", "fourth", "fifth", "sixth"];
const nb = (s: string) => s.replace(/ /g, NB);
const list = (l: (number | string)[]) => l.map((v) => (typeof v === "number" ? cm(v) : v)).join(`,${NB}`);
/** a table alone, or beside a graph */
const bare = (head: [string, string], rows: Pt[], ask?: Pt): Partial<Question> => ({ pic: { kind: "plane", x: 0, y: 0, bare: true, tab: { head, rows, ...(ask ? { ask } : {}) } } });
const xy: [string, string] = ["x", "y"];
/** n different numbers from lo to hi, in order */
const some = (rnd: Rnd, lo: number, hi: number, n: number) => shuffled(rnd, Array.from({ length: hi - lo + 1 }, (_, i) => lo + i)).slice(0, n).sort((a, b) => a - b);

// ======================= 15.1.1: number patterns from a rule =======================
/** a rule with two steps; `mf`: multiply first */
type St = { m: number; c: number; s: 1 | -1; mf: boolean };
const ap = (r: St, v: number) => (r.mf ? r.m * v + r.s * r.c : r.m * (v + r.s * r.c));
const sgn = (r: St) => (r.s > 0 ? "+" : "−");
const say = (r: St) => { const a = `${r.s > 0 ? "add" : "subtract"} ${r.c}`; return r.mf ? `multiply by ${r.m}, then ${a}` : `${a}, then multiply by ${r.m}`; };
const how2 = (r: St, v: number) => { const k = r.mf ? r.m * v : v + r.s * r.c; return r.mf ? `${cm(v)} ${X} ${r.m} = ${cm(k)}, and ${cm(k)} ${sgn(r)} ${r.c} = ${cm(ap(r, v))}` : `${cm(v)} ${sgn(r)} ${r.c} = ${cm(k)}, and ${cm(k)} ${X} ${r.m} = ${cm(ap(r, v))}`; };
const run = (r: St, a: number, n: number) => { const l = [a]; while (l.length < n) l.push(ap(r, l[l.length - 1])); return l; };
const grows = (l: number[]) => l.every((v, i) => v > 0 && (i === 0 || v > l[i - 1] + 1));
const twoStep = (rnd: Rnd, n: number, mm = 5): [St, number[]] => re(() => {
  const r: St = { m: int(rnd, 2, mm), c: int(rnd, 1, 9), s: pick(rnd, [1, -1] as const), mf: rnd() < 0.6 }, l = run(r, int(rnd, 2, 12), n);
  return grows(l) && l[n - 1] < 5000 ? [r, l] as [St, number[]] : undefined;
});
/** the slips of one step from v */
const stepSlips = (r: St, v: number): Cand[] => [[r.m * v, `That leaves out "${r.s > 0 ? "add" : "subtract"} ${r.c}."`], [ap({ ...r, mf: !r.mf }, v), "That does the two steps in the wrong order."], [ap({ ...r, s: r.s > 0 ? -1 : 1 }, v), `That ${r.s > 0 ? "subtracts" : "adds"} ${r.c}; the rule says ${r.s > 0 ? "add" : "subtract"}.`], [v + r.s * r.c, `That leaves out "multiply by ${r.m}."`]];
const pNext: Gen = (rnd, level) => {
  const [r, l] = twoStep(rnd, 4), v = l[2], c: Cand[] = [[2 * v - l[1], "That adds the last difference again; use the rule."], ...stepSlips(r, v)];
  return nq(level, `Rule: ${say(r)}. ${form(rnd, "Which number comes next", "What is the next number")}: ${list(l.slice(0, 3))},${NB}___?`, l[3], shuffled(rnd, c), `${how2(r, v)}.`);
};
const pMid: Gen = (rnd, level) => {
  const [r, l] = twoStep(rnd, 4), i = int(rnd, 1, 2), v = l[i - 1], c: Cand[] = [[(v + l[i + 1]) / 2, "That is halfway between its neighbors; use the rule."], ...stepSlips(r, v)];
  return nq(level, `Rule: ${say(r)}. ${form(rnd, "Which number is missing", "What goes in the blank")}: ${list(l.map((x, k) => (k === i ? "___" : x)))}?`, l[i], shuffled(rnd, c), `${how2(r, v)}.`);
};
const pFirst: Gen = (rnd, level) => {
  const [r, l] = re(() => { const z = twoStep(rnd, 4); return z[1][0] >= 4 ? z : undefined; }), [a, b] = l, k = r.mf ? b - r.s * r.c : b / r.m, o = r.s > 0 ? "−" : "+";
  const c: Cand[] = [[b - r.s * r.c, `That undoes only one step; undo "multiply by ${r.m}" too.`], [b / r.m, `That undoes only one step; undo "${r.s > 0 ? "add" : "subtract"} ${r.c}" too.`], [(b + r.s * r.c) / r.m, `That ${r.s > 0 ? "adds" : "subtracts"} ${r.c} again; undo it.`], [r.mf ? b / r.m - r.s * r.c : (b - r.s * r.c) / r.m, "That undoes the steps in the wrong order."], [2 * b - l[2], "That goes back by the difference of the next two; undo the rule."]];
  return nq(level, `Rule: ${say(r)}. ${form(rnd, "What is the first number", "With which number does the pattern start")}: ___,${NB}${list(l.slice(1))}?`, a, shuffled(rnd, c), r.mf ? `Go backward: ${cm(b)} ${o} ${r.c} = ${cm(k)}, and ${cm(k)} ÷ ${r.m} = ${a}.` : `Go backward: ${cm(b)} ÷ ${r.m} = ${cm(k)}, and ${cm(k)} ${o} ${r.c} = ${a}.`);
};
/** decimals down or up, in thousandths */
const pDec: Gen = (rnd, level) => {
  const dn = rnd() < 0.6, s = re(() => { const v = int(rnd, 12, 95); return v % 10 ? v * 10 : undefined; }), a = (dn ? int(rnd, 45, 90) : int(rnd, 12, 60)) * 100, i = int(rnd, 1, 3), l = [0, 1, 2, 3].map((k) => a + (dn ? -1 : 1) * k * s), g = dn ? -1 : 1, v = l[i - 1];
  return d3q(level, `Rule: ${dn ? "subtract" : "add"} ${D3(s)}. ${form(rnd, "Which number is missing", "What goes in the blank")}: ${l.map((x, k) => (k === i ? "___" : D3(x))).join(`,${NB}`)}?`, l[i], [...shuffled(rnd, [[l[i] + g * s, "That is one step too far."], [v + g * s / 10, `That moves by ${D3(s / 10)}; line up the decimal points.`], [v - g * s, `That ${dn ? "adds" : "subtracts"}; the rule says ${dn ? "subtract" : "add"}.`]] as Cand[]), [l[i] + 100, "That is 0.1 too much."], [l[i] - 100, "That is 0.1 too little."], [l[i] + 1000, "That is 1 too much."]], `${D3(v)} ${dn ? "−" : "+"} ${D3(s)} = ${D3(l[i])}.`);
};
const hcf = (a: number, b: number): number => (b ? hcf(b, a % b) : a);
/** n/d in simplest form, as a whole or mixed number */
const fr = (n: number, d: number) => { const h = hcf(n, d), a = n / h, b = d / h, w = Math.floor(a / b), r = a % b; return r ? `${w ? `${w}${NB}` : ""}${r}/${b}` : String(w); };
const pFrac: Gen = (rnd, level) => {
  const d = pick(rnd, [4, 6, 8, 10, 12]), s = re(() => { const v = int(rnd, 3, d * 2 - 1); return v % d && hcf(v, d) < d / 2 ? v : undefined; }), a = int(rnd, 1, d - 1), i = int(rnd, 2, 3), l = [0, 1, 2, 3].map((k) => a + k * s), v = l[i];
  const f = (n: number) => fr(n, d).replace(NB, " ");
  return vq(level, `Rule: add ${fr(s, d)}. ${form(rnd, "Which number is missing", "What goes in the blank")}: ${l.map((x, k) => (k === i ? "___" : fr(x, d))).join(`,${NB}`)}?`, f(v), [...shuffled(rnd, [[f(v + s), "That is one step too far."], [f(v + d), "That is 1 whole too much."], [f(v - 1), `That is ${f(1)} too little.`], [f(v + 1), `That is ${f(1)} too much.`]] as TCand[])], `${f(l[i - 1])} + ${f(s)} = ${f(v)}.`);
};
const pOver: Gen = (rnd, level) => {
  const [r, l, L, i] = re(() => { const [r, l] = twoStep(rnd, 6), L = pick(rnd, [100, 200, 500, 1000]), i = l.findIndex((v) => v > L); return i >= 3 && i < 5 && l[i - 1] < L ? [r, l, L, i] as const : undefined; });
  const v = l[i - 1];
  if (rnd() < 0.5) return nq(level, `A pattern starts at ${l[0]}. The rule is: ${say(r)}. How many of its numbers are less than ${cm(L)}?`, i, [[i - 1, `Count the start, ${l[0]}, too.`], [i + 1, `${cm(l[i])} is not less than ${cm(L)}.`], [v, "That is the last of these numbers; count them."], [i + 2, "That counts numbers that are too great."]], `${l.slice(0, i).map(cm).join(", ")}; then comes ${cm(l[i])}.`);
  return nq(level, `A pattern starts at ${l[0]}. The rule is: ${say(r)}. What is its first number greater than ${cm(L)}?`, l[i], [[v, `It is still less than ${cm(L)}.`], [l[i + 1], "It is not the first one; the number before it is greater too."], ...shuffled(rnd, stepSlips(r, v))].filter(([x]) => (x as number) > 0) as Cand[], `${l.slice(0, i + 1).map(cm).join(", ")}.`);
};
const pRule: Gen = (rnd, level) => re(() => {
  const [r, l] = twoStep(rnd, 4), [a, b] = l, fits = (q: St) => l.slice(1).filter((v, i) => ap(q, l[i]) === v).length, c: St[] = [];
  for (const m of [2, 3, 4, 5]) { const e = b - m * a; if (e) c.push({ m, c: Math.abs(e), s: e > 0 ? 1 : -1, mf: true }); if (b % m === 0 && b / m !== a) c.push({ m, c: Math.abs(b / m - a), s: b / m > a ? 1 : -1, mf: false }); }
  const near: St[] = [{ ...r, mf: !r.mf }, { ...r, s: r.s > 0 ? -1 : 1 }, { ...r, m: r.m + 1 }];
  const bad = [...shuffled(rnd, c.filter((q) => q.c < 30 && fits(q) === 1)).slice(0, 2), ...near].filter((q) => fits(q) < 2);
  if (bad.length < 3) return undefined;
  return tq(level, form(rnd, `Which rule makes this pattern: ${list(l)}?`, `All the numbers follow one rule: ${list(l)}. Which rule?`), cap(say(r)), bad.map((q): TCand => { const i = l.slice(1).findIndex((v, k) => ap(q, l[k]) !== v); return [cap(say(q)), `${i ? "It fits only the first step: " : ""}${i ? "after" : "After"} ${cm(l[i])} it gives ${cm(Math.max(0, ap(q, l[i])))}, not ${cm(l[i + 1])}.`]; }), `${l.slice(0, 3).map((v) => how2(r, v)).join("; ")}.`);
});

// ======================= 15.2.1: a table for two variables =======================
/** a rule for a table: its words, y for an x, the worked line, the way back, the slips for y */
type R = { t: string; f: (x: number) => number; xs: number[]; how: (x: number) => string; back: (x: number) => string; bs: (x: number) => Cand[]; sl: (x: number) => Cand[] };
const one = (rnd: Rnd): R => {
  const k = int(rnd, 0, 2);
  if (k === 0) { const c = int(rnd, 7, 38), f = (x: number) => x - c; return { t: `x − ${c}`, f, xs: some(rnd, c + 3, c + 60, 4), how: (x) => `${x} − ${c} = ${f(x)}`, back: (x) => `${f(x)} + ${c} = ${x}`, bs: (x) => [[f(x) - c, `That subtracts ${c}; go backward and add.`]], sl: (x) => [[x + c, `That adds ${c}; the rule says subtract.`], [f(x) + 10, "Regroup: that is 10 too much."]] }; }
  if (k === 1) { const c = int(rnd, 3, 12), f = (x: number) => x / c; return { t: `x ÷ ${c}`, f, xs: some(rnd, 4, 20, 4).map((x) => x * c), how: (x) => `${x} ÷ ${c} = ${f(x)}`, back: (x) => `${f(x)} ${X} ${c} = ${x}`, bs: (x) => [[f(x) + c, `That adds ${c}; the opposite of dividing is multiplying.`]], sl: (x) => [[x - c, `That subtracts ${c}; the rule says divide.`], [x * c, `That multiplies by ${c}; the rule says divide.`]] }; }
  const c = int(rnd, 40, 90), f = (x: number) => c - x; return { t: `${c} − x`, f, xs: some(rnd, 3, c - 5, 4), how: (x) => `${c} − ${x} = ${f(x)}`, back: (x) => `${c} − ${f(x)} = ${x}`, bs: (x) => [[c + f(x), `That adds; ${c} is the whole.`]], sl: (x) => [[c + x, "That adds; the rule says subtract."], [f(x) + 10, "Regroup: that is 10 too much."]] };
};
const twoOp = (rnd: Rnd): R => {
  const k = int(rnd, 0, 2), m = int(rnd, 3, 9), c = int(rnd, 2, 9);
  if (k === 0) { const f = (x: number) => m * (x + c); return { t: `${m} ${X} (x + ${c})`, f, xs: some(rnd, 1, 16, 4), how: (x) => `${x} + ${c} = ${x + c}, and ${m} ${X} ${x + c} = ${f(x)}`, back: (x) => `${f(x)} ÷ ${m} = ${x + c}, and ${x + c} − ${c} = ${x}`, bs: (x) => [[x + c, `Take away ${c} too.`], [f(x) - c, `That takes away ${c}, but does not divide by ${m}.`]], sl: (x) => [[m * x + c, `Do the parentheses first: that multiplies only x by ${m}.`], [m * x, `That leaves out + ${c}.`], [m + x + c, "That adds all three numbers."]] }; }
  if (k === 1) { const f = (x: number) => m * (x - c); return { t: `${m} ${X} (x − ${c})`, f, xs: some(rnd, c + 1, c + 15, 4), how: (x) => `${x} − ${c} = ${x - c}, and ${m} ${X} ${x - c} = ${f(x)}`, back: (x) => `${f(x)} ÷ ${m} = ${x - c}, and ${x - c} + ${c} = ${x}`, bs: (x) => [[x - c, `Add ${c} too.`], [f(x) + c, `That adds ${c}, but does not divide by ${m}.`]], sl: (x) => [[m * x - c, `Do the parentheses first: that multiplies only x by ${m}.`], [m * x, `That leaves out − ${c}.`], [m * (x + c), `That adds ${c}; the rule says subtract.`]] }; }
  const f = (x: number) => x / m + c; return { t: `x ÷ ${m} + ${c}`, f, xs: some(rnd, 2, 15, 4).map((x) => x * m), how: (x) => `${x} ÷ ${m} = ${x / m}, and ${x / m} + ${c} = ${f(x)}`, back: (x) => `${f(x)} − ${c} = ${x / m}, and ${x / m} ${X} ${m} = ${x}`, bs: (x) => [[x / m, `Multiply by ${m} too.`], [f(x) * m, `Take away ${c} before you multiply.`]], sl: (x) => [[x / m, `That leaves out + ${c}.`], [x + c, `That leaves out ÷ ${m}.`], [x / m - c, `That subtracts ${c}; the rule says add.`]] };
};
const rows = (r: R): Pt[] => r.xs.map((x) => [x, r.f(x)]);
const tOut = (mk: (rnd: Rnd) => R): Gen => (rnd, level) => {
  const r = mk(rnd), i = int(rnd, 0, 3), x = r.xs[i], o = r.xs[(i + 1) % 4];
  return nq(level, form(rnd, `The table follows ${nb(`y = ${r.t}`)}. Which y is missing?`, `Use ${nb(`y = ${r.t}`)} to complete the table. What is the missing y?`), r.f(x), shuffled(rnd, [...r.sl(x), [r.f(o), `That is y for x = ${o}.`]]), `${r.how(x)}.`, 1, bare(xy, rows(r), [i, 1]));
};
const tIn: Gen = (rnd, level) => {
  const r = rnd() < 0.35 ? one(rnd) : twoOp(rnd), i = int(rnd, 0, 3), x = r.xs[i], st = r.t.startsWith("x ÷") ? Number(/\d+/.exec(r.t)![0]) : 1;
  const y = r.f(x), fw = r.f(y);
  return nq(level, form(rnd, `The table follows ${nb(`y = ${r.t}`)}. Which x is missing?`, `Use ${nb(`y = ${r.t}`)} to complete the table. What is the missing x?`), x, shuffled(rnd, [...r.bs(x), ...(fw === x ? [] : [[fw, "That puts y into the rule; go backward."] as Cand])]), `Go backward: ${r.back(x)}.`, st, bare(xy, rows(r), [i, 0]));
};
const COST: [string, string, number, number][] = [["A museum ticket costs $N.", "Tickets", 6, 24], ["A box of tiles costs $N.", "Boxes", 12, 35], ["A coach pays $N for each team shirt.", "Shirts", 11, 28], ["One hour in a music studio costs $N.", "Hours", 15, 45]];
const tCost: Gen = (rnd, level) => {
  const [s, h, lo, hi] = pick(rnd, COST), p = int(rnd, lo, hi), xs = some(rnd, 2, 14, 4), i = int(rnd, 1, 3), x = xs[i];
  return nq(level, `${s.replace("N", String(p))} ${form(rnd, "Which number is missing in the table?", "Complete the table. What is the missing number?")}`, p * x, shuffled(rnd, [[p + x, "That adds; each one costs the same, so multiply."], [p * xs[i - 1] + p, `That adds $${p} once to the row above; ${xs[i - 1]} to ${x} is ${x - xs[i - 1]} more.`], [p * (x - 1), `That is for ${x - 1}.`], [p * (x + 1), `That is for ${x + 1}.`]]), `${x} ${X} ${p} = ${p * x}.`, 1, bare([h, "Dollars"], xs.map((v) => [v, p * v]), [i, 1]));
};
const LEFT: [string, string, string][] = [["N has # beads and uses @ for each ring.", "Rings", "Beads left"], ["A book has # pages. N reads @ pages each day.", "Days", "Pages left"], ["N has $# and spends $@ each week.", "Weeks", "Dollars left"], ["A shop has # balloons and uses @ for each party.", "Parties", "Balloons left"]];
const FEE: [string, string][] = [["A boat costs $A, plus $B for each hour.", "Hours"], ["A gym costs $A to join, plus $B for each month.", "Months"], ["A party room costs $A, plus $B for each guest.", "Guests"]];
const tStory: Gen = (rnd, level) => {
  if (rnd() < 0.5) {
    const [s, h, k] = pick(rnd, LEFT), b = int(rnd, 4, 15), xs = some(rnd, 2, 14, 4), a = b * (xs[3] + int(rnd, 1, 5)) + int(rnd, 0, b - 1), i = int(rnd, 1, 3), x = xs[i];
    return nq(level, `${s.replace("N", who(rnd)).replace("#", String(a)).replace("@", String(b))} Which number is missing in the table?`, a - b * x, shuffled(rnd, [[b * x, "That is how many are used, not how many are left."], [a - b, `That is after 1, not after ${x}.`], [a - x, `That takes away 1 each time, not ${b}.`], [a - b * (x - 1), `That is after ${x - 1}.`]]), `${b} ${X} ${x} = ${b * x}, and ${a} − ${b * x} = ${a - b * x}.`, 1, bare([h, k], xs.map((v) => [v, a - b * v]), [i, 1]));
  }
  const [s, h] = pick(rnd, FEE), a = int(rnd, 12, 60), b = int(rnd, 6, 18), xs = some(rnd, 2, 14, 4), i = int(rnd, 1, 3), x = xs[i];
  return nq(level, `${s.replace("$A", `$${a}`).replace("$B", `$${b}`)} Which number is missing in the table?`, a + b * x, shuffled(rnd, [[b * x, `That leaves out the $${a}.`], [(a + b) * x, `The $${a} is paid only once.`], [a + b, "That is for 1."], [a * x + b, `That switches $${a} and $${b}.`], [a + b * (x + 1), `That is for ${x + 1}.`]]), `${b} ${X} ${x} = ${b * x}, and ${a} + ${b * x} = ${a + b * x}.`, 1, bare([h, "Dollars"], xs.map((v) => [v, a + b * v]), [i, 1]));
};
const tHid: Gen = (rnd, level) => {
  const [k, c] = re(() => { const p = [int(rnd, 3, 12), int(rnd, -5, 12)]; return p[1] && p[0] + p[1] > 0 ? p : undefined; }), f = (x: number) => k * x + c, x = int(rnd, 8, 20), h = c > 0 ? `+ ${c}` : `− ${-c}`;
  return nq(level, form(rnd, "One rule fits every row. Which y is missing?", "All the rows follow the same rule. What is the missing y?"), f(x), shuffled(rnd, [[f(3) + k, "That is y for x = 4; look at the x in the last row."], [k * x, `That leaves out ${h}.`], [f(1) * x, "Do not only multiply: test your rule with the second row."], [f(3) + x, "That adds x to the last y."], [f(x + 1), `That is y for x = ${x + 1}.`]]), `y goes up ${k} for each 1 more in x, so the rule is ${k} ${X} x ${h}: ${k} ${X} ${x} = ${k * x}, and ${k * x} ${h} = ${f(x)}.`, 1, bare(xy, [1, 2, 3, x].map((v) => [v, f(v)]), [3, 1]));
};
const tBad: Gen = (rnd, level) => {
  const r = twoOp(rnd), i = int(rnd, 0, 3), good = rows(r), w = re(() => { const [v] = pick(rnd, r.sl(r.xs[i])); return v > 0 && Number.isInteger(v) && good.every(([, y]) => y !== v) ? v : undefined; }), sh = good.map(([x, y], k): Pt => [x, k === i ? w : y]);
  return tq(level, `The table should follow ${nb(`y = ${r.t}`)}. ${form(rnd, "Which y is wrong?", "One y is a mistake. Which one?")}`, cm(w), sh.map(([x, y]): TCand => [cm(y), `It is right: ${r.how(x)}.`]), `For x = ${r.xs[i]} it must be ${r.f(r.xs[i])}: ${r.how(r.xs[i])}.`, { ...bare(xy, sh), shuffle: true } as Partial<Question>);
};

// ======================= 15.2.2: two patterns compared =======================
const AH: [string, string] = ["Pattern A", "Pattern B"];
const pat = (n: string, s: number, a: number) => `Pattern ${n}: start at ${s}, add ${a}.`;
const pair = (rnd: Rnd, mm = 8): Pt => [int(rnd, 3, 12), int(rnd, 3, mm)];
const cTimes: Gen = (rnd, level) => {
  const [a, m] = pair(rnd, 9), b = a * m, k = int(rnd, 1, 4), r = [0, 1, 2, 3].map((i): Pt => [a * (k + i), b * (k + i)]);
  return nq(level, form(rnd, "Compare the two numbers in each row. Pattern B is how many times Pattern A?", "Look across each row. By what number do you multiply A to get B?"), m, shuffled(rnd, [[b, `${b} is the step of Pattern B, going down.`], [a, `${a} is the step of Pattern A, going down.`], [r[0][1] - r[0][0], "That is how much greater B is in the first row only."]]), `${r.slice(0, 3).map(([p, q]) => `${q} ÷ ${p} = ${m}`).join(", ")}.`, 1, bare(AH, r));
};
const cPart: Gen = (rnd, level) => {
  const [a, m] = pair(rnd), b = a * m, r = [1, 2, 3, 4].map((i): Pt => [a * i, b * i]);
  return vq(level, form(rnd, "Look across each row. Each number of Pattern A is what fraction of the number of Pattern B?", "What fraction of the number in Pattern B is the number beside it in Pattern A?"), `1/${m}`, [[String(m), "That compares the other way: B with A."], ...shuffled(rnd, [[`1/${m + 1}`, "One part too many."], [`${m - 1}/${m}`, `That is what is left when 1/${m} is taken away.`], [`1/${m - 1}`, "One part too few."]] as TCand[])], `${m} ${X} ${a} = ${b}, so ${a} is one of ${m} equal parts of ${b}.`, bare(AH, r));
};
const cHow: Gen = (rnd, level) => {
  const k = int(rnd, 0, 2), q = (s: string, a: number, u: number, b: number) => `${pat("A", Number(s), a)} ${pat("B", u, b)} ${form(rnd, "How do the numbers in the same place compare?", "What is true in every place?")}`;
  if (k === 0) { const a = int(rnd, 3, 15), d = re(() => { const v = int(rnd, 3, 25); return v !== a ? v : undefined; }), s = int(rnd, 0, 9); return tq(level, q(String(s), a, s + d, a), `B is always ${d} more than A`, [[`A is always ${d} more than B`, "It is the other way around."], [`Their difference grows by ${a}`, "Both add the same, so the difference stays the same."], [`B is always ${a} more than A`, `${a} is what both patterns add.`]], `B starts ${d} ahead, and both add ${a}.`); }
  if (k === 1) { const [a, m] = pair(rnd, 7), b = a * m; return tq(level, q("0", a, 0, b), `B is always ${m} times A`, [[`A is always ${m} times B`, "It is the other way around."], [`B is always ${b - a} more than A`, "That is true only in the second place."], [`Their difference grows by ${b}`, `It grows by ${b - a}.`]], `Both start at 0, and ${b} is ${m} ${X} ${a}.`); }
  const [a, d] = re(() => { const p = [int(rnd, 3, 12), int(rnd, 3, 9)]; return p[0] !== p[1] ? p : undefined; }), b = a + d, s = int(rnd, 5, 30); return tq(level, q(String(s), a, s, b), `Their difference grows by ${d}`, [[`B is always ${d} more than A`, "That is true only in the second place."], [`Their difference grows by ${b}`, `Pattern A grows too, by ${a}.`], [`Their difference grows by ${a}`, `That is what Pattern A adds.`]], `Both start at ${s}, and each time B adds ${b} − ${a} = ${d} more.`);
};
const cDiff: Gen = (rnd, level) => {
  const a = int(rnd, 3, 11), d = int(rnd, 3, 9), b = a + d, s = int(rnd, 0, 5) * 5, u = s + int(rnd, 0, 9), n = int(rnd, 7, 12), v = u - s + (n - 1) * d;
  return nq(level, `${pat("A", s, a)} ${pat("B", u, b)} ${form(rnd, `How much greater is the ${n}th number of B than the ${n}th number of A?`, `By how much is B ahead of A at the ${n}th number?`)}`, v, shuffled(rnd, [[u - s + n * d, `The start is the 1st number, so the ${n}th comes after ${n - 1} steps.`], [d, `That is the difference of the steps; there are ${n - 1} steps.`], [(n - 1) * b, "That is what B adds in all; A grows too."], [u - s + (n - 2) * d, "That is one step too few."], ...(u > s ? [[(n - 1) * d, `B starts ${u - s} ahead.`] as Cand] : [])]), `B: ${u} + ${n - 1} ${X} ${b} = ${u + (n - 1) * b}. A: ${s} + ${n - 1} ${X} ${a} = ${s + (n - 1) * a}. The difference is ${v}.`);
};
const cSame: Gen = (rnd, level) => {
  const [a, b] = re(() => { const p = [int(rnd, 3, 12), int(rnd, 3, 15)]; return p[0] !== p[1] ? p : undefined; }), k = int(rnd, 5, 12), x = a * k, y = b * k;
  return nq(level, `${pat("A", 0, a)} ${pat("B", 0, b)} ${form(rnd, `Which number of B is in the same place as ${x} in A?`, `When Pattern A is at ${x}, where is Pattern B?`)}`, y, shuffled(rnd, [[x + b, `That adds ${b} to the number of A.`], [Math.max(0, x + b - a), "The two get farther apart at each step."], [y - b, "That is one step too early."], [y + b, "That is one step too late."]]), `${x} ÷ ${a} = ${k} steps, and ${k} ${X} ${b} = ${y}.`);
};
const cMeet: Gen = (rnd, level) => {
  const a = int(rnd, 2, 9), d = int(rnd, 2, 8), k = int(rnd, 4, 11), g = d * k, b = a + d, v = b * k;
  return nq(level, `${pat("A", g, a)} ${pat("B", 0, b)} ${form(rnd, "Which number do both have in the same place?", "At which number does B catch up with A?")}`, v, shuffled(rnd, [[k, "That is how many steps it takes; the number is asked."], [g, "That is where A starts, but A grows too."], [v - b, `There A is still ${d} ahead.`], [v + b, `There B is already ${d} ahead.`], [v + a, "That is one step of A too far."]]), `B gets ${b} − ${a} = ${d} closer each time: ${g} ÷ ${d} = ${k} steps, and ${k} ${X} ${b} = ${v}.`);
};
const cBoth: Gen = (rnd, level) => {
  const [a, b] = re(() => { const p = [int(rnd, 4, 15), int(rnd, 4, 15)], h = hcf(p[0], p[1]); return h > 1 && p[1] % p[0] && p[0] % p[1] ? p : undefined; }), v = (a * b) / hcf(a, b);
  return nq(level, `${pat("A", 0, a)} ${pat("B", 0, b)} ${form(rnd, "What is the least number after 0 that is in both patterns?", "After 0, which number is the first one in both patterns?")}`, v, shuffled(rnd, [[a * b, "It is in both patterns, but it is not the least one."], [a + b, "That adds the two steps."], [2 * v, "It is in both patterns, but it is not the least one."], [v - a, "It is in Pattern A, but not in Pattern B."], [v - b, "It is in Pattern B, but not in Pattern A."]]), `${v} = ${v / a} ${X} ${a} and ${v} = ${v / b} ${X} ${b}; no lesser number works.`);
};

// ======================= 15.3.1: graph two patterns =======================
/** two patterns on the grid: starts, steps, the scale going up, n points */
type G = { a: number; p: number; b: number; q: number; sy: number; n: number; l: Pt[]; t: string };
const st = (n: string, s: number, a: number) => `Pattern ${n}: start at ${s}, add ${a}.`;
const two = (rnd: Rnd, n: number, S = [1, 1, 5, 10], tail = 0): G => re(() => {
  const a = int(rnd, 0, 3), p = int(rnd, 1, 3), b = int(rnd, 0, 3), q = int(rnd, 1, 2), sy = pick(rnd, S);
  if (a + p * (n - 1 + tail) > GX || b + q * (n - 1 + tail) > GY || (a === b && p === q)) return undefined;
  return { a, p, b: b * sy, q: q * sy, sy, n, l: Array.from({ length: n }, (_, i): Pt => [a + p * i, (b + q * i) * sy]), t: `${st("x", a, p)} ${st("y", b * sy, q * sy)}` };
});
const gp = (g: G, pts: Pt[], names = true): Partial<Question> => pl(names ? lets(pts) : pts.map(([x, y]): [number, number] => [x, y]), g.sy > 1 ? { sy: g.sy } : {});
const gAt: Gen = (rnd, level) => {
  const [g, i, l] = re(() => {
    const g = two(rnd, 4), i = int(rnd, 2, 3), u = g.l.map(([x, y]): Pt => [x, y / g.sy]), r = u[i], sw: Pt = [r[1], r[0]], o = u[i - 1];
    const l: Pt[] = [r]; for (const c of [sw, o]) if (c[0] <= GX && c[1] <= GY && l.every((z) => apart(z, c))) l.push(c);
    if (l.length < 2) return undefined;
    return [g, i, shuffled(rnd, more(rnd, l, 4 - l.length)).map(([x, y]): Pt => [x, y * g.sy])] as const;
  });
  const r = g.l[i], k = l.findIndex((z) => same(z, r));
  return tq(level, `${g.t} Which point shows the ${ORD[i]} numbers?`, `Point ${"ABCD"[k]}`, l.map((z, j): TCand => [`Point ${"ABCD"[j]}`, `Point ${"ABCD"[j]} is at ${op(z)}.${same(z, g.l[i - 1]) ? " Those are the numbers before." : ""}`]), `The ${ORD[i]} numbers are ${r[0]} and ${r[1]}: go ${r[0]} right and up to ${r[1]}.`, gp(g, l));
};
const gNext: Gen = (rnd, level) => {
  const g = two(rnd, 3, [1, 5, 10, 20], 1), [x, y] = g.l[2], nx = x + g.p, ny = y + g.q;
  return pq(level, `Pattern x adds ${g.p}, pattern y adds ${g.q} each time. Which point comes next?`, [nx, ny], [...shuffled(rnd, [[[nx, y], "Pattern y goes on too."], [[x, ny], "Pattern x goes on too."], [[nx + g.p, ny + g.q], "That is one step too far."], [[ny, nx], SW]] as [Pt, string][])], `From ${op([x, y])}: ${x} + ${g.p} = ${nx} and ${y} + ${g.q} = ${ny}.`, gp(g, g.l, false), [1, g.sy]);
};
const gRule: Gen = (rnd, level) => {
  const g = two(rnd, 4), up = rnd() < 0.6, [s, a, o, e] = up ? [g.b, g.q, g.a, g.p] : [g.a, g.p, g.b, g.q], n = up ? "y" : "x", w = (u: number, v: number) => `Start at ${u}, add ${v}`, un = up ? g.sy : 1;
  return tq(level, form(rnd, `The points A, B, C, and D come one after the other. Which rule makes their ${n}-coordinates?`, `Point A is first, then B, C, and D. What is the rule of pattern ${n}?`), w(s, a), [...(w(o, e) === w(s, a) ? [] : [[w(o, e), `That is the rule of the ${up ? "x" : "y"}-coordinates.`] as TCand]), ...shuffled(rnd, [[w(s + a, a), "Start with point A, not with point B."], [w(s, a + un), `From A to B the ${n}-coordinate goes up ${a}.`], ...(s ? [[w(0, a), `Point A has the ${n}-coordinate ${s}, not 0.`] as TCand] : [[w(a, a), `Point A has the ${n}-coordinate 0.`] as TCand])] as TCand[]), [w(s, a + 2 * un), `From A to B the ${n}-coordinate goes up ${a}.`] as TCand].filter(([z], i, l) => l.findIndex(([v]) => v === z) === i), `The ${n}-coordinates are ${g.l.map((z) => z[up ? 1 : 0]).join(", ")}.`, gp(g, g.l));
};
const gOff: Gen = (rnd, level) => {
  const g = two(rnd, 4), i = int(rnd, 0, 3), y = re(() => { const v = g.l[i][1] + pick(rnd, [1, -1, 2]) * g.sy; return v >= 0 && v <= GY * g.sy ? v : undefined; }), l = g.l.map((z, k): Pt => (k === i ? [z[0], y] : z));
  return tq(level, `${g.t} Which point is wrong?`, `Point ${"ABCD"[i]}`, l.map((z, k): TCand => [`Point ${"ABCD"[k]}`, `It is right: the ${ORD[k]} numbers are ${z[0]} and ${z[1]}.`]), `The ${ORD[i]} numbers are ${g.l[i][0]} and ${g.l[i][1]}, but the point is at ${op(l[i])}.`, gp(g, l));
};
const gFar: Gen = (rnd, level) => {
  const g = re(() => { const z = two(rnd, 4); return z.p * z.q > 1 ? z : undefined; }), k = int(rnd, 8, 20), x = g.a + g.p * k, y = g.b + g.q * k, one = g.q / g.p;
  return nq(level, form(rnd, `The points go on in the same way. What is y when x is ${x}?`, `The pattern of points goes on. One point has the x-coordinate ${x}. What is its y-coordinate?`), y, shuffled(rnd, [[g.b + g.q * (k - 1), "That is one step too early."], [g.b + g.q * (k + 1), "That is one step too late."], ...(g.b ? [[g.q * k, `Pattern y starts at ${g.b}, not at 0.`] as Cand] : []), [g.b + g.q * x, `Count the steps, not x: at each step x goes up ${g.p}.`], [x + g.l[3][1] - g.l[3][0], "That keeps the difference of the last point."]].filter(([v]) => one > 0 && v !== y) as Cand[]), `From ${g.a} to ${x} are ${k} steps of ${g.p}, and ${g.b} + ${k} ${X} ${g.q} = ${y}.`, g.q, gp(g, g.l, false));
};
/** what is true of every point (x, y) */
type S = { t: string; ok: (x: number, y: number) => boolean };
const SAY = (n: number): S[] => [{ t: `y is ${n} times x`, ok: (x, y) => y === n * x }, { t: `x is ${n} times y`, ok: (x, y) => x === n * y }, { t: `y is ${n} more than x`, ok: (x, y) => y === x + n }, { t: `x is ${n} more than y`, ok: (x, y) => x === y + n }, { t: `x and y add up to ${n}`, ok: (x, y) => x + y === n }];
const gTrue: Gen = (rnd, level) => {
  const k = int(rnd, 0, 4), n = [2, 2, int(rnd, 1, 2), int(rnd, 2, 5), int(rnd, 5, 8)][k], sy = 1, right = SAY(n)[k];
  const l = re(() => { const c: Pt[] = []; for (let x = 0; x <= GX; x++) for (let y = 0; y <= GY; y++) if (right.ok(x, y) && x + y > 0) c.push([x, y]); const a = c.sort((p, q) => p[0] - q[0]); return a.length >= 3 ? shuffled(rnd, a).slice(0, 4).sort((p, q) => p[0] - q[0]) : undefined; });
  const bad = re(() => { const c: [string, string][] = []; for (const [x, y] of shuffled(rnd, l)) for (const s of shuffled(rnd, [2, 3, 4, 5, 6, 7, 8, 9].flatMap(SAY))) if (s.t !== right.t && s.ok(x, y) && !l.every(([p, q]) => s.ok(p, q)) && c.every(([t]) => t !== s.t && t.replace(/\d/, "") !== s.t.replace(/\d/, ""))) { const o = l.find(([p, q]) => !s.ok(p, q))!; c.push([s.t, `It is not true for ${op(o)}.`]); } for (const s of [SAY(n)[[1, 0, 3, 2, 4][k]], SAY(n + 1)[k], SAY(n + 2)[k]]) if (c.length < 3 && s.t !== right.t && c.every(([t]) => t !== s.t)) c.push([s.t, `It is not true for ${op(l.find(([p, q]) => !s.ok(p, q))!)}.`]); return c.length >= 3 ? c : undefined; });
  return tq(level, form(rnd, "What is true for every point of this graph?", "Which words fit all the points of this graph?"), right.t, shuffled(rnd, bad), `The points are ${l.map(op).join(", ")}.`, pl(l.map(([x, y]): [number, number] => [x, y]), sy > 1 ? { sy } : {}));
};

// ======================= 15.3.2: graph a rule =======================
const EACH: [string, string, string][] = [["Each box holds K pens.", "boxes", "pens"], ["Each bus has K seats.", "buses", "seats"], ["Each tray has K muffins.", "trays", "muffins"], ["Each row has K chairs.", "rows", "chairs"], ["Each sheet has K stamps.", "sheets", "stamps"]];
const vOn: Gen = (rnd, level) => {
  const [s, a, b] = pick(rnd, EACH), k = int(rnd, 6, 36), x = re(() => { const v = int(rnd, 3, 15); return v !== k ? v : undefined; });
  return pq(level, `${s.replace("K", String(k))} On a graph, x is the number of ${a} and y is the number of ${b}. Which point belongs on it?`, [x, k * x], shuffled(rnd, [[[k * x, x], `That says ${k * x} ${a} and only ${x} ${b}.`], [[x, k + x], "That adds; multiply the two numbers."], [[x, k * (x + 1)], `${k * (x + 1)} ${b} need ${x + 1} ${a}.`], [[k, x], `That says ${k} ${a} and ${x} ${b}.`]] as [Pt, string][]), `${x} ${X} ${k} = ${k * x}.`);
};
/** rules that make points on the small grid */
type L = { t: string; f: (x: number) => number };
const LIN = (): L[] => [...[5, 6, 7, 8, 9].map((c) => ({ t: `${c} − x`, f: (x: number) => c - x })), ...[1, 2, 3, 4].map((c) => ({ t: `x − ${c}`, f: (x: number) => x - c })), ...[1, 2, 3].map((c) => ({ t: `x + ${c}`, f: (x: number) => x + c })), ...[2, 3].map((c) => ({ t: `x ÷ ${c}`, f: (x: number) => x / c })), ...[2, 3].map((c) => ({ t: `${c} ${X} x`, f: (x: number) => c * x })), { t: `2 ${X} x + 1`, f: (x: number) => 2 * x + 1 }, { t: `2 ${X} x − 1`, f: (x: number) => 2 * x - 1 }];
const on = (r: L): Pt[] => Array.from({ length: GX + 1 }, (_, x): Pt => [x, r.f(x)]).filter(([, y]) => Number.isInteger(y) && y >= 0 && y <= GY);
const eq = (r: L) => nb(`y = ${r.t}`);
const vNot: Gen = (rnd, level) => {
  const [r, l, i] = re(() => {
    const r = pick(rnd, LIN().filter((z) => !/\+|×/.test(z.t))), p = on(r); if (p.length < 4) return undefined;
    const l = shuffled(rnd, p).slice(0, 4), i = int(rnd, 0, 3), y = l[i][1] + pick(rnd, [1, -1]); if (y < 0 || y > GY) return undefined;
    l[i] = [l[i][0], y]; return new Set(l.map(String)).size === 4 && l.every((a, k) => l.every((b, j) => j === k || apart(a, b) || a[0] !== b[0])) ? [r, l, i] as const : undefined;
  });
  const h = (x: number) => `${r.t.replace("x", String(x))} = ${r.f(x)}`;
  return tq(level, form(rnd, `Which point does not belong on the graph of ${eq(r)}?`, `Someone graphs ${eq(r)}. Which point is a mistake?`), `Point ${"ABCD"[i]}`, l.map(([x], k): TCand => [`Point ${"ABCD"[k]}`, `It belongs there: ${h(x)}.`]), `It is at ${op(l[i])}, but ${h(l[i][0])}.`, pl(lets(l)));
};
const vLine: Gen = (rnd, level) => {
  const r = pick(rnd, LIN()), p = on(r), l = [p[0], p[p.length - 1]], fit = (z: L) => p.filter(([x, y]) => z.f(x) === y).length;
  const c = shuffled(rnd, LIN().filter((z) => z.t !== r.t && fit(z) < p.length)), hit = c.filter((z) => fit(z) === 1), no = c.filter((z) => fit(z) === 0);
  return tq(level, form(rnd, "Which rule fits the line on the graph?", "The line shows one of these rules. Which one?"), eq(r), [...hit, ...no].map((z): TCand => { const g = p.find(([x, y]) => z.f(x) === y), b = p.find(([x, y]) => z.f(x) !== y)!, v = z.f(b[0]); return [eq(z), g ? `It fits only ${op(g)}; it does not fit ${op(b)}.` : v >= 0 && Number.isInteger(v) ? `For x = ${b[0]} it gives ${v}, not ${b[1]}.` : `It does not fit ${op(b)}.`]; }), `The line goes through ${op(l[0])} and ${op(l[1])}.`, { pic: { kind: "plane", x: GX, y: GY, lns: [{ p }] } as Plane });
};
const GO: [string, string, 1 | -1][] = [["N has $# and spends $@ each week.", "weeks", -1], ["N has $# and saves $@ more each week.", "weeks", 1], ["A trip costs $#, plus $@ for each guest.", "guests", 1], ["A book has # pages. N reads @ pages each day.", "days", -1], ["N has # cards and gets @ more in each pack.", "packs", 1]];
const WHAT: Record<string, string> = { weeks: "dollars", guests: "dollars", days: "pages left", packs: "cards" };
const vStory: Gen = (rnd, level) => {
  const [s, u, g] = pick(rnd, GO), b = int(rnd, 3, 12), a = b * int(rnd, 8, 20) + int(rnd, 1, b - 1), o = g > 0 ? "+" : "−", z = g > 0 ? "−" : "+", w = (t: string) => nb(`y = ${t}`);
  return tq(level, `${s.replace("N", who(rnd)).replace("#", String(a)).replace("@", String(b))} x is the ${u}, y is the ${WHAT[u]}. Which rule do you graph?`, w(`${a} ${o} ${b} ${X} x`), shuffled(rnd, [[w(`${a} ${z} ${b} ${X} x`), `That goes the wrong way: y must get ${g > 0 ? "greater" : "less"} as x gets greater.`], [w(`${b} ${X} x`), `That leaves out the ${a} at the start.`], [w(`${b} + ${a} ${X} x`), `The ${a} counts only once; ${b} is for each of the ${u}.`], [w(`${a} ${o} x`), `Each step changes y by ${b}, not by 1.`]] as TCand[]), `Start with ${a}, and ${g > 0 ? "add" : "take away"} ${b} for each of the ${u}.`);
};
/** two lines that meet, in half spaces: a start with a small step, and a line from 0 with a greater step */
const vMeet: Gen = (rnd, level) => {
  const [a, p, q, k, K] = re(() => { const a = int(rnd, 2, 8), p = int(rnd, 0, 2), q = int(rnd, p + 1, 5); if (a % (q - p) || p === 0) return undefined; const k = a / (q - p), K = Math.min(8, Math.floor((GY * 2 - a) / p), Math.floor((GY * 2) / q)); return k >= 2 && k <= 5 && K > k && (q - p) * (K - k) >= 2 ? [a, p, q, k, K] : undefined; });
  const h = pick(rnd, [5, 10, 25]), [n1, n2] = shuffled(rnd, ["Mei", "Tao", "Ana", "Sam", "Lea", "Kai"]), ln = (s: number, d: number) => Array.from({ length: K + 1 }, (_, i): Pt => [i, (s + d * i) * h]), n = int(rnd, 9, 15), m = int(rnd, 0, 1), y = q * k * h;
  const ex: Partial<Question> = { pic: { kind: "plane", x: 8, y: GY, sy: 2 * h, xl: "Weeks", yl: "Dollars", lns: [{ p: ln(a, p), n: n1 }, { p: ln(0, q), n: n2 }] } };
  if (m === 0) return nq(level, form(rnd, `When ${n1} and ${n2} have the same amount of money, how many dollars does each have?`, `At one point ${n1} and ${n2} have equal money. How many dollars is that?`), y, [[k, "That is the week; read the dollars going up."], [a * h, `That is what ${n1} has at the start.`], [y + h, "That is above the point where the lines meet."], [y - h, "That is below the point where the lines meet."]], `The lines meet at ${op([k, y])}: in week ${k} both have $${y}.`, h, ex);
  const v = (q - p) * n * h - a * h;
  return nq(level, `Both go on in the same way. How many dollars more does ${n2} have than ${n1} after ${n} weeks?`, v, [[(q - p) * n * h, `${n1} has $${a * h} at the start.`], [(q - p) * h, "That is how much the difference changes in one week."], [q * n * h, `That is all the money of ${n2}.`], [(a + p * n) * h, `That is all the money of ${n1}.`]], `${n2}: ${n} ${X} ${q * h} = ${q * n * h}. ${n1}: ${a * h} + ${n} ${X} ${p * h} = ${(a + p * n) * h}. The difference is ${v}.`, h, ex);
};
const vOnward: Gen = (rnd, level) => {
  const r = pick(rnd, LIN().filter((z) => !/^\d+ −/.test(z.t))), p = on(r), d = /÷ (\d)/.exec(r.t), x = int(rnd, 12, 30) * (d ? Number(d[1]) : 1), y = r.f(x), [ax, ay] = p[p.length - 1], up = (p[1][1] - p[0][1]) / (p[1][0] - p[0][0]);
  const c: [Pt, string][] = shuffled(rnd, [[[y, x], SW], [[x, ay + x], `That adds ${x} to the last y.`], [[x, x + ay - ax], "That keeps the difference of the last point."], [[x, y + 2], "That is 2 too high for the line."], [[x, y - 1], "That is 1 too low for the line."]] as [Pt, string][]).filter(([[a, b]]) => r.f(a) !== b);
  return pq(level, form(rnd, "The line goes on in the same way. Which point is on it too?", "Which of these points does the line reach if it goes on in the same way?"), [x, y], c, `The line shows ${eq(r)}, and ${r.t.replace("x", String(x)).replace("x", String(x))} = ${y}.`, { pic: { kind: "plane", x: GX, y: GY, lns: [{ p }] } as Plane }, up ? [1, 1] : [1, 1]);
};

// ======================= 15.4.1: the rule of a table in a story =======================
/** [first column, second column, story, one thing, lowest and greatest number for each] */
const EQ: [string, string, string, string, number, number][] = [["Tables", "Chairs", "A hall has the same number of chairs at each table.", "table", 4, 12], ["Teams", "Players", "Every team has the same number of players.", "team", 5, 15], ["Vans", "Children", "Every van takes the same number of children to camp.", "van", 6, 14], ["Shelves", "Books", "Each shelf holds the same number of books.", "shelf", 12, 32], ["Hours", "Dollars", "A gardener earns the same for each hour.", "hour", 11, 25]];
const eqTab = (rnd: Rnd, n = 3) => { const s = pick(rnd, EQ), k = int(rnd, s[4], s[5]), xs = re(() => { const l = some(rnd, 2, 11, n); return l.some((v, i) => i && v - l[i - 1] > 1) && !l.includes(k) ? l : undefined; }); return { s, k, xs, r: xs.map((x): Pt => [x, k * x]) }; };
const low = (t: string) => t.toLowerCase();
/** [columns, story, operation] for a rule with one step */
const OPS: [string, string, "+" | "−" | "×" | "÷"][] = [["Tom's age", "Ana's age", "+"], ["Price", "Sale price", "−"], ["Cookies", "Boxes", "÷"], ["Bikes", "Wheels", "×"], ["Boxes", "Crayons", "×"], ["Players", "Teams", "÷"]];
const WORD = { "+": "Add", "−": "Subtract", "×": "Multiply by", "÷": "Divide by" } as const;
const doIt = (o: keyof typeof WORD, x: number, k: number) => (o === "+" ? x + k : o === "−" ? x - k : o === "×" ? x * k : x / k);
const wRule: Gen = (rnd, level) => re(() => {
  const [h1, h2, o] = pick(rnd, OPS), k = h1 === "Bikes" ? 2 : o === "+" ? int(rnd, 3, 12) : o === "−" ? int(rnd, 5, 15) : int(rnd, 4, 12), xs = o === "÷" ? some(rnd, 2, 12, 3).map((v) => v * k) : o === "−" ? some(rnd, k + 5, 60, 3) : some(rnd, 3, 15, 3), r = xs.map((x): Pt => [x, doIt(o, x, k)]);
  const c: [keyof typeof WORD, number][] = []; for (const [x, y] of r) { if (y > x) { c.push(["+", y - x]); if (y % x === 0) c.push(["×", y / x]); } else if (y < x) { c.push(["−", x - y]); if (x % y === 0) c.push(["÷", x / y]); } }
  const inv = { "+": "−", "−": "+", "×": "÷", "÷": "×" } as const, fit = (q: keyof typeof WORD, n: number) => r.filter(([x, y]) => doIt(q, x, n) === y).length;
  const ok = shuffled(rnd, c.filter(([q, n]) => fit(q, n) === 1)), w = (q: keyof typeof WORD, n: number) => `${WORD[q]} ${n}`;
  const l: TCand[] = [...ok.slice(0, 2).map(([q, n]): TCand => [w(q, n), `It fits only ${op(r.find(([x, y]) => doIt(q, x, n) === y)!)}; test every row.`]), [w(inv[o], k), `That goes from ${low(h2).replace("ana", "Ana")} back to ${low(h1).replace("tom", "Tom")}.`], ...(fit("+", xs[1] - xs[0]) ? [] : [[w("+", xs[1] - xs[0]), "That goes down the first column; look across each row."] as TCand]), [w(o, k + 1), "It fits no row of the table."], [w(o, k + 2), "It fits no row of the table."]];
  return tq(level, `${form(rnd, "Look at every row of the table.", "One rule fits all the rows.")} How do you get from ${h1.startsWith("Tom") ? h1 : `the ${low(h1)}`} to ${h2.startsWith("Ana") ? h2 : `the ${low(h2)}`}?`, w(o, k), l.filter(([z], i) => l.findIndex(([v]) => v === z) === i), `${r.map(([x, y]) => `${x} ${o === "×" ? X : o} ${k} = ${y}`).join(", ")}.`, bare([h1, h2], r));
});
const wEach: Gen = (rnd, level) => {
  const { s, k, r } = eqTab(rnd), [x, y] = r[0];
  return nq(level, `${s[2]} How many ${low(s[1])} ${s[0] === "Hours" ? "is that for 1 hour" : `are there for 1 ${s[3]}`}?`, k, shuffled(rnd, [[r[1][1] - y, `That is for ${r[1][0] - x} more, from ${x} to ${r[1][0]}.`], [y - x, "Do not subtract across the row; divide."], [y, `That is for ${x}.`], [k - 1, `${x} ${X} ${k - 1} = ${x * (k - 1)}, not ${y}.`], [k + 1, `${x} ${X} ${k + 1} = ${x * (k + 1)}, not ${y}.`]]), `${r.map(([a, b]) => `${b} ÷ ${a} = ${k}`).join(", ")}.`, 1, bare([s[0], s[1]], r));
};
const wPred: Gen = (rnd, level) => {
  const { s, k, r } = eqTab(rnd), n = int(rnd, 14, 40), [lx, ly] = r[2];
  return nq(level, `${s[2]} How many ${low(s[1])} go with ${n} ${low(s[0])}?`, k * n, shuffled(rnd, [[ly + n - lx, `Each one more adds ${k}, not 1.`], [ly + r[2][1] - r[1][1], "That goes on with the last jump of the table."], [k * (n - 1), `That is for ${n - 1}.`], [k * (n + 1), `That is for ${n + 1}.`], [k * n + 10, "That is 10 too much; check the product."]]), `${r[0][1]} ÷ ${r[0][0]} = ${k} for 1, and ${n} ${X} ${k} = ${k * n}.`, 1, bare([s[0], s[1]], r));
};
const wBack: Gen = (rnd, level) => {
  const { s, k, r } = eqTab(rnd), n = int(rnd, 13, 36), y = n * k;
  return nq(level, `${s[2]} How many ${low(s[0])} go with ${cm(y)} ${low(s[1])}?`, n, shuffled(rnd, [[n - 1, `${n - 1} ${X} ${k} = ${(n - 1) * k}, which is too few.`], [n + 1, `${n + 1} ${X} ${k} = ${(n + 1) * k}, which is too many.`], [k, `That is the number for 1 ${s[3]}.`], [y - (r[0][1] - r[0][0]), "That subtracts the difference of the first row; divide."], [n + 10, "Check the tens of the quotient."]]), `${r[0][1]} ÷ ${r[0][0]} = ${k} for 1, and ${cm(y)} ÷ ${k} = ${n}.`, 1, bare([s[0], s[1]], r));
};
const ONCE: [string, string][] = [["A bike shop takes a fee once and the same price for each hour.", "Hours"], ["A pool takes a fee once and the same price for each visit.", "Visits"], ["A shop takes a fee once and the same price for each shirt.", "Shirts"]];
const wFee: Gen = (rnd, level) => {
  const [s, h] = pick(rnd, ONCE), p = int(rnd, 4, 15), a = re(() => { const v = int(rnd, 5, 30); return v !== p ? v : undefined; }), x0 = int(rnd, 2, 4), r = [x0, x0 + 1, x0 + 2].map((x): Pt => [x, a + p * x]), y = r[0][1], one = low(h).slice(0, -1), n = int(rnd, 10, 20);
  if (rnd() < 0.5) return nq(level, `${s} How many dollars is the fee?`, a, shuffled(rnd, [[p, `That is the price for each ${one}.`], [y, `That is the fee and ${x0} ${low(h)} together.`], [a + p, `That is the fee and 1 ${one} together.`], [y - p, `Take away the price of ${x0} ${low(h)}, not of 1.`]]), `Each ${one} costs ${r[1][1]} − ${y} = ${p}. Then ${x0} ${X} ${p} = ${x0 * p}, and ${y} − ${x0 * p} = ${a}.`, 1, bare([h, "Dollars"], r));
  return nq(level, `${s} What is the price in dollars for ${n} ${low(h)}?`, a + p * n, shuffled(rnd, [[p * n, "That leaves out the fee."], [r[2][1] + p, `That is for ${x0 + 3} ${low(h)}.`], [(a + p) * n, "The fee is paid only once."], [a + p * (n - 1), `That is for ${n - 1} ${low(h)}.`], [a + p * (n + 1), `That is for ${n + 1} ${low(h)}.`]]), `Each ${one} costs ${p}, and the fee is ${y} − ${x0} ${X} ${p} = ${a}. So ${a} + ${n} ${X} ${p} = ${a + p * n}.`, 1, bare([h, "Dollars"], r));
};
const wEq: Gen = (rnd, level) => {
  const [s, h] = pick(rnd, ONCE), p = int(rnd, 3, 12), a = re(() => { const v = int(rnd, 2, 20); return v !== p ? v : undefined; }), r = some(rnd, 1, 9, 3).map((x): Pt => [x, a + p * x]), [x, y] = r[0], w = (k: number, c: number) => nb(`y = ${k} ${X} x${c ? ` + ${c}` : ""}`), fit = (k: number, c: number) => r.filter(([u, v]) => k * u + c === v).length;
  const c: [number, number][] = [[a, p], ...[1, -1, 2].map((e): [number, number] => [p + e, y - (p + e) * x]), ...(y % x === 0 ? [[y / x, 0] as [number, number]] : []), [p, 0]];
  return tq(level, `${s} Which rule fits all the rows?`, w(p, a), shuffled(rnd, c.filter(([k, d]) => k > 0 && d >= 0 && fit(k, d) < 2)).map(([k, d]): TCand => { const b = r.find(([u, v]) => k * u + d !== v)!; return [w(k, d), `${fit(k, d) ? "It fits only one row. " : ""}For x = ${b[0]} it gives ${k * b[0] + d}, not ${b[1]}.`]; }), `${r.map(([u, v]) => `${p} ${X} ${u} + ${a} = ${v}`).join(", ")}.`, bare([`${h} (x)`, "Dollars (y)"], r));
};
const wFits: Gen = (rnd, level) => {
  const { s, k, r } = eqTab(rnd), n = who(rnd), i = int(rnd, 0, 3), d = i < 3 ? r[i][1] - r[i][0] : re(() => { const v = r[int(rnd, 0, 2)][1] - int(rnd, 1, 3); return v > 0 && r.every(([x, y]) => y - x !== v) ? v : undefined; }), O = ["Only the first row", "Only the second row", "Only the third row", "None of the rows"];
  return tq(level, `${n} says: "To get the ${low(s[1])}, add ${d} to the ${low(s[0])}." Which rows does this rule fit?`, O[i], O.map((o, j): TCand => [o, j < 3 ? `In the ${ORD[j]} row, ${r[j][0]} + ${d} = ${r[j][0] + d}, not ${r[j][1]}.` : `It fits one row.`]), `${i < 3 ? `${r[i][0]} + ${d} = ${r[i][1]}, but no other row fits. ` : ""}The rule for all the rows is to multiply by ${k}.`, bare([s[0], s[1]], r));
};

// ======================= 15.4.2: a table from a graph =======================
let US = false;
const t = (m: string, us: string) => (US ? us : m);
type Fx = { xh: string; yh: string; s: string; s0: boolean; lo: number; hi: number };
const FX = (): Fx[] => [
  { xh: "Minutes", yh: t("Liters", "Gallons"), s: "the water in a tank", s0: true, lo: 2, hi: 200 }, { xh: "Hours", yh: t("Kilometers", "Miles"), s: "how far a truck drives", s0: false, lo: 40, hi: 90 },
  { xh: "Weeks", yh: t("Centimeters", "Inches"), s: "the height of a plant", s0: true, lo: 1, hi: 6 }, { xh: "Boxes", yh: t("Kilograms", "Pounds"), s: "the weight of equal boxes", s0: false, lo: 2, hi: 40 },
];
type F = { c: Fx; a: number; d: number; h: number; K: number; y: (x: number) => number; head: string; ax: Omit<Plane, "tab" | "kind"> };
/** a line, its start and step in half spaces */
const line = (rnd: Rnd): F => {
  const c = pick(rnd, FX());
  const [a, d, K, h] = re(() => { const h = pick(rnd, US ? [1, 2, 3, 5, 10, 15, 20, 25] : [1, 2, 5, 10, 15, 20, 25, 50]), a = c.s0 ? int(rnd, 1, 5) : 0, d = int(rnd, 1, 4), K = Math.min(8, Math.floor((GY * 2 - a) / d)); return K >= 3 && d * h >= c.lo && d * h <= c.hi ? [a, d, K, h] : undefined; });
  const y = (x: number) => (a + d * x) * h;
  return { c, a, d, h, K, y, head: `The graph shows ${c.s}.`, ax: { x: 8, y: GY, sy: 2 * h, xl: c.xh, yl: c.yh, lns: [{ p: Array.from({ length: K + 1 }, (_, i): Pt => [i, y(i)]) }] } };
};
const ft = (f: F, r: Pt[], ask?: Pt): Partial<Question> => ({ pic: { kind: "plane", ...f.ax, tab: { head: [f.c.xh, f.c.yh], rows: r, ...(ask ? { ask } : {}) } } as Plane });
const ASK = (rnd: Rnd) => form(rnd, "Which number is missing in the table?", "What is the missing number in the table?");
const fSlips = (f: F, x: number): Cand[] => [[f.y(x + 1), `That is for ${x + 1} on the axis going across.`], [f.y(x - 1), `That is for ${x - 1} on the axis going across.`], [f.y(x) / f.h / 2, `That counts the spaces; each stands for ${2 * f.h}.`], [f.y(x) + 2 * f.h, "That is one space too high."]];
/** y read on a line (half: 0) or halfway between two (half: 1) */
const fRead = (half: number): Gen => (rnd, level) => {
  const [f, x] = re(() => { const f = line(rnd), l = Array.from({ length: f.K }, (_, i) => i + 1).filter((v) => (f.a + f.d * v) % 2 === half); return l.length ? [f, pick(rnd, l)] as const : undefined; });
  const xs = [...some(rnd, 0, f.K, Math.min(4, f.K + 1)).filter((v) => v !== x).slice(0, 3), x].sort((p, q) => p - q), v = f.y(x), c = fSlips(f, x);
  return nq(level, `${f.head} ${ASK(rnd)}`, v, half ? shuffled(rnd, [[v + f.h, "That is the mark above; the point is halfway."], [v - f.h, "That is the mark below; the point is halfway."], c[0], c[1]] as Cand[]) : shuffled(rnd, c), `Go right to ${x}, then up to the line: ${half ? `halfway between ${v - f.h} and ${v + f.h} is ${v}` : `it is at ${v}`}.`, f.h, ft(f, xs.map((z) => [z, f.y(z)]), [xs.indexOf(x), 1]));
};
const fBack: Gen = (rnd, level) => {
  const f = line(rnd), x = int(rnd, 2, f.K), v = f.y(x), xs = [...some(rnd, 0, f.K, Math.min(4, f.K + 1)).filter((z) => z !== x).slice(0, 3), x].sort((p, q) => p - q);
  return nq(level, `${f.head} ${ASK(rnd)}`, x, shuffled(rnd, [[x + 1, `At ${x + 1} the line is at ${f.y(x + 1)}.`], [x - 1, `At ${x - 1} the line is at ${f.y(x - 1)}.`], [(v / f.h) / 2, "That counts the spaces going up; read the axis going across."], [x + 2, `At ${x + 2} the line would be at ${f.y(x + 2)}.`]]), `Go up to ${v}, then right to the line, and down: ${x}.`, 1, ft(f, xs.map((z) => [z, f.y(z)]), [xs.indexOf(x), 0]));
};
const fBad: Gen = (rnd, level) => {
  const f = re(() => { const z = line(rnd); return z.K >= 4 ? z : undefined; }), xs = some(rnd, 1, f.K, 4), i = int(rnd, 0, 3), e = re(() => { const v = f.y(xs[i]) + pick(rnd, [2, -2, 1, -1]) * f.h; return v > 0 && v <= 2 * GY * f.h ? v : undefined; }), un = low(f.c.xh), w = (x: number) => `The row for ${x} ${x === 1 ? un.replace(/e?s$/, (z) => (un === "boxes" ? "" : z.slice(0, -1))) : un}`;
  return tq(level, `${f.head} ${form(rnd, "One row of the table does not match it. Which one?", "Which row of the table is wrong?")}`, w(xs[i]), xs.map((x): TCand => [w(x), `It is right: at ${x} the line is at ${f.y(x)}.`]), `At ${xs[i]} the line is at ${f.y(xs[i])}, not at ${e}.`, ft(f, xs.map((x, k): Pt => [x, k === i ? e : f.y(x)])));
};
const fPast: Gen = (rnd, level) => {
  const f = line(rnd), x = int(rnd, 10, 24), v = f.y(x), s = f.d * f.h, a = f.a * f.h, xs = [1, 2, 3, x];
  return nq(level, `${f.head} It goes on in the same way. ${form(rnd, "Which number is missing?", "What is the missing number?")}`, v, shuffled(rnd, [[f.y(4), "That is for 4; look at the number in the last row."], [f.y(x - 1), `That is for ${x - 1}.`], [f.y(x + 1), `That is for ${x + 1}.`], ...(a ? [[s * x, `That leaves out the ${a} at the start.`] as Cand] : [[f.y(3) + x, "Each step adds more than 1."] as Cand]), [f.y(1) * x, a ? `The ${a} at the start count only once.` : "Check the product."]].filter(([z]) => z !== v) as Cand[]), a ? `It starts at ${a} and goes up ${s} each time: ${a} + ${x} ${X} ${s} = ${v}.` : `It goes up ${s} each time: ${x} ${X} ${s} = ${v}.`, s, ft(f, xs.map((z) => [z, f.y(z)]), [3, 1]));
};
const fEmpty: Gen = (rnd, level) => {
  const [a, d, n, K] = re(() => { const a = int(rnd, 9, 12), d = pick(rnd, [1, 1.5, 0.5]), n = a / d; return Number.isInteger(n) && n > 8 ? [a, d, n, 8] : undefined; }), h = pick(rnd, [10, 20, 50]), y = (x: number) => (a - d * x) * h, L = t("Liters", "Gallons"), s = d * h;
  const f: Partial<Question> = { pic: { kind: "plane", x: 8, y: GY, sy: 2 * h, xl: "Hours", yl: L, lns: [{ p: Array.from({ length: K / 2 + 1 }, (_, i): Pt => [2 * i, y(2 * i)]) }], tab: { head: ["Hours", L], rows: [[0, y(0)], [2, y(2)], [4, y(4)], [n, 0]], ask: [3, 0] } } as Plane };
  return nq(level, `Water runs out of a tank at the same speed all the time. ${form(rnd, "After how many hours is it empty?", "In how many hours is it empty?")}`, n, shuffled(rnd, [[6, `At 6 hours there are still ${y(6)} ${low(L)}.`], [8, `The graph ends there, but ${y(8)} ${low(L)} are left.`], [n + 2, "That is 2 hours too long."], [2 * n, `In 2 hours it loses ${2 * s}, so in 1 hour ${s}.`], [n - 1, `Then ${s} ${low(L)} are left.`]]), `In 2 hours it loses ${2 * s} ${low(L)}, so ${s} in 1 hour, and ${y(0)} ÷ ${s} = ${n}.`, 1, f);
};

// ======================= chapters =======================
const T15 = {
  np: Q6(pNext, alt(pDec, pFrac), pMid, pFirst, pOver, pRule),
  ct: Q6(tOut(one), tCost, tOut(twoOp), tIn, tStory, alt(tHid, tBad)),
  cp: Q6(cTimes, cPart, cHow, cDiff, cSame, alt(cMeet, cBoth)),
  gr: Q6(gAt, gNext, gRule, gOff, gFar, gTrue),
  gv: Q6(vOn, vNot, vLine, vStory, vMeet, vOnward),
  fr: Q6(wRule, wEach, wPred, wBack, wFee, alt(wEq, wFits)),
  tg: Q6(fRead(0), fBack, fRead(1), fBad, fPast, fEmpty),
};
const intros = (): Record<keyof typeof T15, IntroPart[]> => ({
  np: I("Do every step of the rule", "A rule tells how to get from each number of a pattern to the next one. Some rules have two steps. Do them in order, one after the other, and use the last number you found, not the first one. To find a missing number, use the rule on the number before it. To find the first number, go backward: start with the last step and do the opposite. Adding undoes subtracting, and dividing undoes multiplying. To find a rule, test it on every step of the pattern, because many rules fit the first step only. With decimals, line up the points. With fractions, use the same denominator.", `Multiply by 10, then add 6: after 40 comes 40 ${X} 10 + 6 = 406.`),
  ct: I("Put x into the rule", "Two variables, x and y, can belong together by a rule. Take the x of a row and put it into the rule in place of the letter. Work out the parentheses first, then multiply or divide, then add or subtract, and write y beside x. If x is missing, start with y and undo the steps in the opposite order. Rows can skip numbers, so do not just go on from the row above. In a story, ask what stays the same: an amount at the start counts once, and an amount for each one is multiplied. When no rule is given, find one that fits every row.", `Rule y = 20 ${X} (x + 50): for x = 30, y = 20 ${X} 80 = 1,600.`),
  cp: I("Look across, place by place", "Two patterns can be compared place by place: the first number with the first, the second with the second. If both start at 0, compare their steps: when one step is some times the other, so are all the numbers. If both add the same amount, the pattern that starts ahead stays ahead by the same amount. If they start together but add different amounts, their difference grows at each step. The start is the first number, so the tenth number comes after nine steps. A pattern with a greater step can catch up. Ask how much closer it gets at each step.", `Start at 0. A adds 30, B adds 600: B is always 20 times A.`),
  gr: I("Two patterns, one point", "Two patterns can make points. The first number of pattern x and the first number of pattern y make the first point, the second numbers make the second point, and so on. Go right for x, then up for y, and look at the scale: one space can stand for more than 1. From point to point you always go right by the step of pattern x and up by the step of pattern y, so the points lie in a line. To go further than the graph, count the steps. Then ask what is true of every point: is y some times x, some more than x, or do the two always make the same sum?", "x: start at 0, add 40. y: start at 0, add 70. The third point is (80, 140)."),
  gv: I("From a rule to a line", "To graph a rule, choose some values of x, find y for each, and draw the points. Then join them. If y gets greater as x gets greater, the line goes up. If you take x away from a number, the line goes down. To test a point, put its x into the rule: you must get its y. To test a rule, try it with two points of the line, not with only one. In a story, x is what you choose, such as hours or boxes, and y is what comes out. Where two lines meet, both have the same x and the same y. After that point the steeper line is higher.", "Rule y = 100 − x: for x = 40, y = 60, so (40, 60) is on the line."),
  fr: I("Find what stays the same", "A table in a story often hides a rule. Look across each row, from the first number to the second, not only down the columns. Try one operation: does the same number work in every row? A rule that fits only one row is not the rule. When each one has the same amount, divide to find the amount for 1. Then multiply to go further than the table, or divide to go back. Sometimes there is also a fee that is paid once. Then look how much is added for each one more. Take that part away, and the fee is left.", `50 crates hold 5,000 plums: 5,000 ÷ 50 = 100 in each. Then 70 crates hold 7,000.`),
  tg: I("Read the line, fill the table", `Each point of a graph gives one row of a table. Look at the names of the axes: the one going across belongs to the first column, the one going up to the second. To fill in the second number, go right to the first number, then up to the line, and read across. To fill in the first number, start on the axis going up, go right to the line, and then down. Check the scale: a point between two marks stands for a number between them. If the table goes further than the graph, find how much the line goes up or down for each one more, and do not forget the start.`, `The line passes a point halfway between 1,000 and 2,000: write 1,500 ${t("liters", "gallons")} in the table.`),
});
const IM = intros(); US = true; const IU = intros(); US = false;
/** every number past 999 in a question, an option or a correction is written with commas */
const big = (x: string) => x.replace(/(^|[^\d.,])(\d{4,})(?!\d)/g, (_, a: string, n: string) => a + cm(Number(n)));
const commas = (quiz: GkChapter["quiz"]): GkChapter["quiz"] => (rnd) => quiz(rnd).map((q) => ({ ...q, question: big(q.question), answer: big(q.answer), right: big(q.right), wrong: q.wrong.map((w) => ({ ...w, option: big(w.option), text: big(w.text) })) }));
const usQuiz = (quiz: GkChapter["quiz"]): GkChapter["quiz"] => (rnd) => { US = true; try { return quiz(rnd); } finally { US = false; } };
let J = 0; // small strides through the seed, as in Topic 8
const CH = (id: string, k: keyof typeof T15): GkChapter => { J = (J % 10) + 1; return C(id, IM[k], commas(by(J, T15[k]))); };
const CM2 = (id: string, k: keyof typeof T15): GkChapter => { const c = CH(id, k); return { ...c, us: { intro: IU[k], quiz: C(id, IU[k], usQuiz(commas(by(J + 3, T15[k])))).quiz } }; };
export const CHAPTERS: GkChapter[] = [
  CH("15.1.1", "np"),
  CH("15.2.1", "ct"), CH("15.2.2", "cp"),
  CH("15.3.1", "gr"), CH("15.3.2", "gv"),
  CH("15.4.1", "fr"), CM2("15.4.2", "tg"),
];
