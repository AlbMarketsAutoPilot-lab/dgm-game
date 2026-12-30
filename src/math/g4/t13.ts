// Math mode M9, Grade 4 Topic 13
// ==== Topic 13: Measurement: Find Equivalence in Units of Measure. Grade 2 measures in inches, feet, yards,
// centimeters and meters and chooses between them; Grade 3 Topic 14 works with liters, milliliters, grams and kilograms
// (the right unit, estimates, 1 L = 1,000 mL and 1 kg = 1,000 g for 2 to 9 whole units: Grade 4 starts at 10, and its
// things are others or have other numbers) and Topic 16 finds perimeters and the
// missing side of small rectangles. Topic 13 goes further (Common Core 4.MD.A.1-3): every unit of a system and how big
// it is next to the others (km, m, cm, mm; L, mL; kg, g; mi, yd, ft, in.; gal, qt, pt, c, fl oz; T, lb, oz); bigger
// units changed into smaller ones, mixed amounts ("4 feet 7 inches") both ways, back from the smaller unit, amounts
// compared in two units (the greatest, the least, which comparison is true), differences; conversion tables (a missing
// number on either side, a number past the table, the rule, a mixed amount, rows that skip, a wrong number); the right
// unit (of the right kind, and the one an estimate's number fits, the best estimate, which thing an amount fits); missing
// sides of rectangles from an area or a perimeter with Grade 4 numbers, two steps (area to perimeter, perimeter to
// area), stories, a rectangle of the same area; multi-step stories in one unit, with fractions of a unit (4.MD.A.2,
// 4.NF) and with conversions (regrouping when adding and subtracting mixed amounts, sharing, comparing). Every chapter has
// a Metric version and a US version, each with its own whole numbers: a chapter whose title names one system keeps its
// title, and its other version practices the same skill in the other system (as Grade 2's "twin" chapters do). ====
import { cap, ex, type GkChapter, int, pick, type Rnd, shuffled } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import { textQ } from "../g1";
import type { CountPic } from "../../render/art-count";
import { C, type Cand, cm, type Gen, nqC, Q6, re, type TCand, who } from "./shared";

const I = (heading: string, text: string, e: string): IntroPart[] => [{ heading, text }, ex(e)];

// ---- the units: Metric or US (set while the US quiz runs); v is the size in the kind's smallest unit ----
let US = false;
type Kind = "L" | "V" | "W";
type Un = { s: string; p: string; v: number; k: Kind; ab: string };
const u_ = (s: string, p: string, v: number, k: Kind, ab = ""): Un => ({ s, p, v, k, ab });
const MM = u_("millimeter", "millimeters", 1, "L", "mm"), CM = u_("centimeter", "centimeters", 10, "L", "cm"), ME = u_("meter", "meters", 1000, "L", "m"), KM = u_("kilometer", "kilometers", 1_000_000, "L", "km");
const ML = u_("milliliter", "milliliters", 1, "V"), LI = u_("liter", "liters", 1000, "V");
const GR = u_("gram", "grams", 1, "W"), KG = u_("kilogram", "kilograms", 1000, "W");
const IN = u_("inch", "inches", 1, "L", "in."), FT = u_("foot", "feet", 12, "L", "ft"), YD = u_("yard", "yards", 36, "L", "yd"), MI = u_("mile", "miles", 63360, "L");
const FO = u_("fluid ounce", "fluid ounces", 1, "V"), CU = u_("cup", "cups", 8, "V"), PT = u_("pint", "pints", 16, "V"), QT = u_("quart", "quarts", 32, "V"), GA = u_("gallon", "gallons", 128, "V");
const OZ = u_("ounce", "ounces", 1, "W"), LB = u_("pound", "pounds", 16, "W"), TN = u_("ton", "tons", 32000, "W");
const UNITS: Record<"m" | "u", Record<Kind, Un[]>> = { m: { L: [MM, CM, ME, KM], V: [ML, LI], W: [GR, KG] }, u: { L: [IN, FT, YD, MI], V: [FO, CU, PT, QT, GA], W: [OZ, LB, TN] } };
const sys = () => (US ? "u" : "m");
const units = (k: Kind) => UNITS[sys()][k];
/** "1 foot", "5 feet", "1,250 meters" */
const A = (n: number, u: Un) => `${cm(n)} ${n === 1 ? u.s : u.p}`;
/** what a kind measures */
const KW = (k: Kind) => (k === "L" ? "length" : k === "V" ? "capacity" : US ? "weight" : "mass");

// ---- pairs of units: a bigger unit b holds f of the smaller unit s; whole numbers of b from lo to hi ----
type Pr = { b: Un; s: Un; f: number; lo: number; hi: number };
const P_ = (b: Un, s: Un, lo: number, hi: number): Pr => ({ b, s, f: b.v / s.v, lo, hi });
const PAIRS: Record<"m" | "u", Record<Kind, Pr[]>> = {
  m: { L: [P_(ME, CM, 2, 99), P_(KM, ME, 2, 60), P_(CM, MM, 12, 99), P_(ME, MM, 2, 20)], V: [P_(LI, ML, 10, 40)], W: [P_(KG, GR, 10, 40)] },
  u: {
    L: [P_(FT, IN, 3, 40), P_(YD, FT, 6, 99), P_(YD, IN, 2, 25), P_(MI, YD, 2, 9), P_(MI, FT, 2, 9)],
    V: [P_(GA, QT, 3, 50), P_(QT, PT, 6, 60), P_(PT, CU, 6, 60), P_(CU, FO, 3, 40), P_(GA, PT, 3, 30), P_(QT, CU, 3, 40), P_(GA, CU, 2, 20)],
    W: [P_(LB, OZ, 2, 30), P_(TN, LB, 2, 20)],
  },
};
const pr = (rnd: Rnd, ks: Kind[]) => pick(rnd, ks.flatMap((k) => PAIRS[sys()][k]));
/** part 0: the lower half of the range, 1: all of it, 2: the upper half */
const nOf = (rnd: Rnd, p: Pr, part: 0 | 1 | 2) => { const mid = p.lo + Math.floor((p.hi - p.lo) / 2); return part === 0 ? int(rnd, p.lo, mid) : part === 1 ? int(rnd, p.lo, p.hi) : int(rnd, mid, p.hi); };
/** the smaller units left over in a mixed amount: 1 to f − 1 */
const rem = (rnd: Rnd, p: Pr) => (p.f >= 1000 ? pick(rnd, [int(rnd, 1, 9) * 100 + int(rnd, 1, 9) * 10, int(rnd, 11, 99), int(rnd, 101, 999)]) : int(rnd, 1, p.f - 1));
/** "4 feet 7 inches"; with no smaller units, "4 feet" */
const MX = (a: number, b: number, p: Pr) => (a && b ? `${A(a, p.b)} ${A(b, p.s)}` : a ? A(a, p.b) : A(b, p.s));
/** an amount in smaller units, written as a mixed amount, in the bigger unit or in the smaller unit */
const rep = (rnd: Rnd, v: number, p: Pr) => (v % p.f === 0 && rnd() < 0.5 ? A(v / p.f, p.b) : v > p.f && v % p.f && rnd() < 0.5 ? MX(Math.floor(v / p.f), v % p.f, p) : A(v, p.s));
/** the factor children mix up with the right one */
const WF: Record<number, number> = { 10: 100, 100: 10, 1000: 100, 12: 10, 3: 12, 36: 12, 1760: 5280, 5280: 1760, 4: 2, 2: 4, 8: 16, 16: 8, 2000: 1000 };
const wf = (p: Pr) => WF[p.f];
const wfT = (p: Pr) => `There are ${cm(p.f)} ${p.s.p} in 1 ${p.b.s}, not ${cm(wf(p))}.`;
const one = (p: Pr) => `1 ${p.b.s} is ${cm(p.f)} ${p.s.p}`;

// ---- answers: numbers (mistakes first, near mistakes after) and texts ----
const nq = (level: Level, question: string, ans: number, cands: Cand[], why: string, u = 1, extra: Partial<Question> = {}) =>
  nqC(level, question, ans, cands.filter(([x], i) => x > 0 && x !== ans && Number.isInteger(x) && cands.findIndex(([y]) => y === x) === i).map(([x, t]): Cand => [x, `${t} ${why}`]), why, u, extra);
const tq = (level: Level, question: string, answer: string, cands: TCand[], why: string, extra: Partial<Question> = {}) =>
  textQ(level, question, answer, cands.filter(([o], i) => o !== answer && cands.findIndex(([y]) => y === o) === i).map(([o, t]): TCand => [o, `${t} ${why}`]), `${answer}. ${why}`, extra);

// ---- 13-1 to 13-5: convert and compare ----
const b2s = (...ks: Kind[]): Gen => (rnd, level) => {
  const p = pr(rnd, ks), n = nOf(rnd, p, 0), x = n * p.f, why = `${one(p)}, so multiply: ${n} × ${cm(p.f)} = ${cm(x)}.`;
  return nq(level, `How many ${p.s.p} are in ${A(n, p.b)}?`, x, [[n * wf(p), wfT(p)], [n + p.f, "Multiply; do not add."], [x + p.f, `That is ${A(n + 1, p.b)}.`], [x - p.f, `That is ${A(n - 1, p.b)}.`]], why, p.f);
};
const same = (...ks: Kind[]): Gen => (rnd, level) => {
  const p = pr(rnd, ks), n = nOf(rnd, p, 0), x = n * p.f, why = `${one(p)}: ${n} × ${cm(p.f)} = ${cm(x)}.`;
  return tq(level, `Which is the same as ${A(n, p.b)}?`, A(x, p.s), shuffled(rnd, [[A(n * wf(p), p.s), wfT(p)], [A(n + p.f, p.s), "Multiply; do not add."], [A(x + p.f, p.s), `That is ${A(n + 1, p.b)}.`], [A(x - p.f, p.s), `That is ${A(n - 1, p.b)}.`]] as TCand[]), why);
};
const s2b = (...ks: Kind[]): Gen => (rnd, level) => {
  const p = pr(rnd, ks), n = nOf(rnd, p, 1), x = n * p.f, why = `Each ${cm(p.f)} ${p.s.p} make 1 ${p.b.s}: ${n} × ${cm(p.f)} = ${cm(x)}.`;
  return nq(level, `How many ${p.b.p} are in ${A(x, p.s)}?`, n, [[x / wf(p), wfT(p)], [x, `That is the number of ${p.s.p}; find how many groups of ${cm(p.f)} it makes.`], [x - p.f, `Find how many groups of ${cm(p.f)}; do not take ${cm(p.f)} away.`]], why);
};
const mix2s = (...ks: Kind[]): Gen => (rnd, level) => {
  const p = pr(rnd, ks), a = nOf(rnd, p, 1), b = rem(rnd, p), x = a * p.f + b, why = `${A(a, p.b)} is ${cm(a * p.f)} ${p.s.p}; add ${cm(b)} more: ${cm(x)}.`;
  return nq(level, `How many ${p.s.p} are in ${MX(a, b, p)}?`, x, shuffled(rnd, [[a * p.f, `Add the ${A(b, p.s)} too.`], [a * wf(p) + b, wfT(p)], [a * p.f - b, `Add the ${p.s.p}; do not take them away.`], [a + b, `Change the ${p.b.p} into ${p.s.p} first.`]] as Cand[]), why);
};
const s2mix = (...ks: Kind[]): Gen => (rnd, level) => {
  const p = pr(rnd, ks), a = nOf(rnd, p, 2), b = rem(rnd, p), x = a * p.f + b, why = `${A(a, p.b)} is ${cm(a * p.f)} ${p.s.p}, and ${cm(x)} − ${cm(a * p.f)} = ${cm(b)} ${b === 1 ? p.s.s : p.s.p} left.`;
  const q = Math.floor(x / wf(p)), r = x % wf(p), c: TCand[] = [];
  if (q >= 1 && r < p.f && q * p.f + r !== x) c.push([MX(q, r, p), wfT(p)]);
  if (a >= 2) c.push([MX(a - 1, b, p), `That is only ${A(x - p.f, p.s)}.`]);
  if (a < p.f && b !== a && b * p.f + a !== x) c.push([MX(b, a, p), `The ${p.b.p} come first: ${cm(x)} ${p.s.p} make ${A(a, p.b)}.`]);
  c.push([MX(a + 1, b, p), `That is ${A(x + p.f, p.s)}, too much.`], [MX(a, b + 1 < p.f ? b + 1 : b - 1, p), `Check the ${p.s.p} left over.`]);
  return tq(level, `Write ${A(x, p.s)} in ${p.b.p} and ${p.s.p}.`, MX(a, b, p), c, why);
};
const most = (...ks: Kind[]): Gen => (rnd, level) => {
  const p = pr(rnd, ks), a = nOf(rnd, p, 1), b = rem(rnd, p), x = a * p.f + b, hi = rnd() < 0.5, w = KW(p.s.k);
  const ds = shuffled(rnd, [1, b, p.f, p.f + 1, 2 * p.f, Math.ceil(p.f / 2)]), vs: number[] = [];
  for (const d of ds) { const v = hi ? x - d : x + d; if (v > 0 && v !== x && !vs.includes(v) && vs.length < 3) vs.push(v); }
  const why = `Write each in ${p.s.p}: ${MX(a, b, p)} is ${A(x, p.s)}, the ${hi ? "most" : "least"}.`;
  return tq(level, `Which ${w} is the ${hi ? "greatest" : "least"}?`, rnd() < 0.5 ? MX(a, b, p) : A(x, p.s), vs.map((v): TCand => [rep(rnd, v, p), `${cap(A(v, p.s))} is ${hi ? "less" : "more"} than ${A(x, p.s)}.`]), why);
};
const SG = (a: number, b: number) => (a < b ? "<" : a > b ? ">" : "=");
const cmpT = (...ks: Kind[]): Gen => (rnd, level) => {
  const p = pr(rnd, ks);
  return re(() => {
    const os = [0, 1, 2, 3].map((i) => {
      const a = nOf(rnd, p, 1), b = rnd() < 0.4 ? 0 : rem(rnd, p), L = a * p.f + b, R = Math.max(1, L + pick(rnd, [-1, 0, 1]) * pick(rnd, [1, p.f, b || 1])), t = SG(L, R);
      const s = i === 0 ? t : pick(rnd, ["<", ">", "="].filter((x) => x !== t));
      return { o: `${MX(a, b, p)} ${s} ${A(R, p.s)}`, t: `${MX(a, b, p)} is ${A(L, p.s)}, so the true sign is ${t}.`, L };
    });
    if (new Set(os.map((x) => x.o)).size < 4) return undefined;
    return tq(level, "Which comparison is true?", os[0].o, os.slice(1).map((x): TCand => [x.o, x.t]), `${MX(Math.floor(os[0].L / p.f), os[0].L % p.f, p)} is ${A(os[0].L, p.s)}.`);
  });
};
const dif = (...ks: Kind[]): Gen => (rnd, level) => {
  const p = pr(rnd, ks), a = nOf(rnd, p, 2), b = rnd() < 0.5 ? 0 : rem(rnd, p), X = a * p.f + b, Y = re(() => { const y = int(rnd, Math.max(1, X - 2 * p.f), X - 1); return y % p.f ? y : undefined; });
  const why = `${MX(a, b, p)} is ${A(X, p.s)}: ${cm(X)} − ${cm(Y)} = ${cm(X - Y)}.`;
  return nq(level, `What is the difference between ${MX(a, b, p)} and ${A(Y, p.s)}, in ${p.s.p}?`, X - Y, [[X + Y, "That adds them; subtract."], [a * wf(p) + b - Y, wfT(p)], [X - Y + p.f, `That is 1 ${p.b.s} too much.`]], why);
};
/** two steps: kilometers to centimeters, miles to inches */
const two: Gen = (rnd, level) => {
  const [b, m, s] = US ? [MI, YD, IN] : [KM, ME, CM], n = int(rnd, 2, 9), f1 = b.v / m.v, f2 = m.v / s.v, x = n * f1 * f2;
  const why = `${A(n, b)} is ${cm(n * f1)} ${m.p}, and each ${m.s} is ${f2} ${s.p}: ${cm(n * f1)} × ${f2} = ${cm(x)}.`;
  return nq(level, `How many ${s.p} are in ${A(n, b)}?`, x, [[n * f1, `That is the number of ${m.p}; change them into ${s.p} too.`], [n * f2, `Change the ${b.p} into ${m.p} first.`], [x / 10, "That is 10 times too little."], [x * 10, "That is 10 times too much."]], why);
};
/** how many more smaller units make a bigger amount */
const mkUp = (...ks: Kind[]): Gen => (rnd, level) => {
  const p = pr(rnd, ks), n = nOf(rnd, p, 0), y = re(() => { const y = int(rnd, Math.max(1, (n - 2) * p.f + 1), n * p.f - 1); return y % p.f ? y : undefined; }), x = n * p.f - y;
  const why = `${A(n, p.b)} is ${A(n * p.f, p.s)}: ${cm(n * p.f)} − ${cm(y)} = ${cm(x)}.`;
  return nq(level, `How many more ${p.s.p} does ${A(y, p.s)} need to make ${A(n, p.b)}?`, x, [[n * wf(p) - y, wfT(p)], [n * p.f + y, "That adds; find the difference."], [x + p.f, `That is 1 ${p.b.s} too much.`]], why);
};

// ---- conversion tables (rows of the bigger unit, each with its smaller units) ----
const tab = (p: Pr, rows: (number | "?")[], vals: number[], ask?: number): CountPic => ({ kind: "table", head: [cap(p.b.p), cap(p.s.p)], rows: rows.map((r, i): [string, number] => [r === "?" ? "?" : cm(r), vals[i]]), ...(ask === undefined ? {} : { ask }), comma: true });
const TS = (p: Pr) => `The table shows ${p.b.p} and ${p.s.p}.`;
const rowsAt = (rnd: Rnd, p: Pr, skip: boolean) => {
  const st = skip ? pick(rnd, [2, 3, 4, 5]) : 1, k = skip ? int(rnd, 1, 4) : int(rnd, 1, Math.max(1, Math.min(6, p.hi - 3)));
  return [0, 1, 2, 3].map((i) => k + st * i);
};
const tMiss = (skip: boolean, ...ks: Kind[]): Gen => (rnd, level) => {
  const p = pr(rnd, ks), r = rowsAt(rnd, p, skip), i = int(rnd, 1, 3), x = r[i] * p.f, why = `Each row is the ${p.b.p} times ${cm(p.f)}: ${r[i]} × ${cm(p.f)} = ${cm(x)}.`;
  return nq(level, `${TS(p)} What number goes in place of the question mark?`, x, [[r[i] + p.f, "Multiply by the rule; do not add."], [r[i] * wf(p), wfT(p)], [r[i - 1] * p.f + (r[i] - r[i - 1]), `The ${p.s.p} grow by ${cm((r[i] - r[i - 1]) * p.f)} from row to row, not by ${r[i] - r[i - 1]}.`]], why, p.f, { pic: tab(p, r, r.map((v) => v * p.f), i) });
};
const tExt = (...ks: Kind[]): Gen => (rnd, level) => {
  const p = pr(rnd, ks), n = int(rnd, 6, Math.max(7, Math.min(15, p.hi))), x = n * p.f, why = `The rule is × ${cm(p.f)}: ${n} × ${cm(p.f)} = ${cm(x)}.`;
  return nq(level, `Use the table. How many ${p.s.p} are in ${A(n, p.b)}?`, x, [[4 * p.f + (n - 4), `Each ${p.b.s} past 4 adds ${cm(p.f)}, not 1.`], [n * wf(p), wfT(p)], [n + p.f, "Multiply; do not add."]], why, p.f, { pic: tab(p, [1, 2, 3, 4], [1, 2, 3, 4].map((v) => v * p.f)) });
};
const tLeft = (skip: boolean, ...ks: Kind[]): Gen => (rnd, level) => {
  const p = pr(rnd, ks), r = rowsAt(rnd, p, skip), i = int(rnd, 1, 3), x = r[i] * p.f, why = `${cm(x)} ÷ ${cm(p.f)} = ${r[i]}, because ${r[i]} × ${cm(p.f)} = ${cm(x)}.`;
  return nq(level, `${TS(p)} What number of ${p.b.p} goes in place of the question mark?`, r[i], [[x / wf(p), wfT(p)], [r[i - 1] + 1 !== r[i] ? r[i - 1] + 1 : r[i] + 1, "The rows do not always go up by 1; use the rule."]], why, 1, { pic: tab(p, r.map((v, j) => (j === i ? "?" : v)), r.map((v) => v * p.f)) });
};
const tRev = (...ks: Kind[]): Gen => (rnd, level) => {
  const p = pr(rnd, ks), n = int(rnd, 6, Math.max(7, Math.min(15, p.hi))), x = n * p.f, why = `Each ${p.b.s} is ${cm(p.f)} ${p.s.p}, and ${n} × ${cm(p.f)} = ${cm(x)}.`;
  return nq(level, `Use the table. How many ${p.b.p} are in ${A(x, p.s)}?`, n, [[x / wf(p), wfT(p)], [x - p.f, `Find how many groups of ${cm(p.f)}; do not take ${cm(p.f)} away.`], [4 + (x - 4 * p.f), `Count groups of ${cm(p.f)} past the table, not single ${p.s.p}.`]], why, 1, { pic: tab(p, [1, 2, 3, 4], [1, 2, 3, 4].map((v) => v * p.f)) });
};
const tRule = (...ks: Kind[]): Gen => (rnd, level) => {
  const p = pr(rnd, ks), r = rowsAt(rnd, p, false), why = `Each number of ${p.s.p} is the number of ${p.b.p} times ${cm(p.f)}.`;
  return tq(level, `Which rule changes the ${p.b.p} into the ${p.s.p}?`, `× ${cm(p.f)}`, shuffled(rnd, [[`+ ${cm(p.f * r[0] - r[0])}`, "That works for the first row only."], [`× ${cm(wf(p))}`, wfT(p)], [`÷ ${cm(p.f)}`, `That changes ${p.s.p} into ${p.b.p}.`]] as TCand[]), why, { pic: tab(p, r, r.map((v) => v * p.f)) });
};
const tMix = (...ks: Kind[]): Gen => (rnd, level) => {
  const p = pr(rnd, ks), a = int(rnd, 5, Math.max(6, Math.min(12, p.hi))), b = rem(rnd, p), x = a * p.f + b, why = `${a} × ${cm(p.f)} = ${cm(a * p.f)}, and ${cm(a * p.f)} + ${cm(b)} = ${cm(x)}.`;
  return nq(level, `Use the table. How many ${p.s.p} are in ${MX(a, b, p)}?`, x, [[a * p.f, `Add the ${A(b, p.s)} too.`], [a * wf(p) + b, wfT(p)], [4 * p.f + b, `That is ${MX(4, b, p)}.`]], why, 1, { pic: tab(p, [1, 2, 3, 4], [1, 2, 3, 4].map((v) => v * p.f)) });
};
const tWrong = (...ks: Kind[]): Gen => (rnd, level) => {
  const p = pr(rnd, ks), r = rowsAt(rnd, p, rnd() < 0.5), i = int(rnd, 0, 3), v = r.map((x) => x * p.f);
  const bad = re(() => { const d = pick(rnd, v[i] >= 30 ? [-2, -1, 1, 2, 10, -10] : [-2, -1, 1, 2]) * (p.f >= 100 ? 10 : 1), w = v[i] + d; return w > 0 && !v.includes(w) && w % p.f ? w : undefined; });
  const shown = v.map((x, j) => (j === i ? bad : x)), why = `${r[i]} × ${cm(p.f)} = ${cm(v[i])}, not ${cm(bad)}.`;
  return nq(level, `${TS(p)} One number of ${p.s.p} in the table is wrong. Which number is it?`, bad, shown.filter((_, j) => j !== i).map((x, j): Cand => { const k = j >= i ? j + 1 : j; return [x, `${cm(x)} is right: ${r[k]} × ${cm(p.f)} = ${cm(x)}.`]; }), why, 1, { pic: tab(p, r, shown) });
};

// ---- the right unit: things with an estimate in each system (only where one unit clearly fits) ----
type Est = [Un, number, string];
type Ob = { k: Kind; w: [string, string]; m?: Est; u?: Est };
const LO = (w: string, s: string, m?: [Un, number], u?: [Un, number]): Ob => ({ k: "L", w: [w, w], ...(m ? { m: [m[0], m[1], s] as Est } : {}), ...(u ? { u: [u[0], u[1], s] as Est } : {}) });
const VO = (w: string, s: string, m?: [Un, number], u?: [Un, number]): Ob => ({ k: "V", w: [w, w], ...(m ? { m: [m[0], m[1], s] as Est } : {}), ...(u ? { u: [u[0], u[1], s] as Est } : {}) });
const WO = (a: string, m?: [Un, number], u?: [Un, number]): Ob => ({ k: "W", w: [`the mass of ${a}`, `the weight of ${a}`], ...(m ? { m: [m[0], m[1], `${cap(a)} has a mass of about # ___.`] as Est } : {}), ...(u ? { u: [u[0], u[1], `${cap(a)} weighs about # ___.`] as Est } : {}) });
const OBS: Ob[] = [
  LO("the length of a pencil", "A pencil is about # ___ long.", [CM, 18], [IN, 7]),
  LO("the length of a crayon", "A crayon is about # ___ long.", [CM, 9], [IN, 4]),
  LO("the height of a door", "A door is about # ___ tall.", [ME, 2], [FT, 7]),
  LO("the length of a bike trail", "A bike trail is about # ___ long.", [KM, 12], [MI, 8]),
  LO("the length of a ladybug", "A ladybug is about # ___ long.", [MM, 7]),
  LO("the thickness of a coin", "A coin is about # ___ thick.", [MM, 2]),
  LO("the length of an ant", "An ant is about # ___ long.", [MM, 4]),
  LO("the length of a car", "A car is about # ___ long.", [ME, 4], [FT, 15]),
  LO("the length of a soccer field", "A soccer field is about # ___ long.", [ME, 100], [YD, 100]),
  LO("the length of a river", "The river is about # ___ long.", [KM, 400], [MI, 250]),
  LO("the width of a book", "A book is about # ___ wide.", [CM, 20], [IN, 8]),
  LO("the height of a giraffe", "A giraffe is about # ___ tall.", [ME, 5], [FT, 18]),
  VO("how much water a bathtub holds", "A bathtub holds about # ___ of water.", [LI, 150], [GA, 40]),
  VO("how much medicine a spoon holds", "A spoon holds about # ___ of medicine.", [ML, 5]),
  VO("how much juice a glass holds", "A glass holds about # ___ of juice.", [ML, 250], [FO, 8]),
  VO("how much water a bottle holds", "A water bottle holds about # ___.", [ML, 500], [FO, 16]),
  VO("how much water a fish tank holds", "A fish tank holds about # ___ of water.", [LI, 40]),
  VO("how much soup a pot holds", "A pot holds about # ___ of soup.", [LI, 4], [QT, 4]),
  WO("an orange", [GR, 150], [OZ, 5]),
  WO("a dog", [KG, 20], [LB, 45]),
  WO("a watermelon", [KG, 5], [LB, 10]),
  WO("a strawberry", [GR, 15], [OZ, 1]),
  WO("a car", [KG, 1500], [TN, 2]),
  WO("an elephant", [KG, 5000], [TN, 6]),
  WO("a bike", [KG, 12], [LB, 25]),
  WO("a pencil", [GR, 6]),
  WO("a backpack", [KG, 4], [LB, 9]),
];
const obs = (ks: Kind[]) => OBS.filter((o) => ks.includes(o.k) && (US ? o.u : o.m));
const est = (o: Ob) => (US ? o.u! : o.m!);
const what = (o: Ob) => o.w[US ? 1 : 0];
/** wrong units for a thing: units of its kind at least 8 times bigger or smaller (a pint and a quart are too close to
 * judge), then units of other kinds; `kind` only: units of other kinds */
function wrongUnits(rnd: Rnd, o: Ob, kind = false): Un[] {
  const R = est(o)[0], near = kind ? [] : shuffled(rnd, units(o.k).filter((u) => u !== R && Math.max(u.v / R.v, R.v / u.v) >= 8));
  const other = shuffled(rnd, (["L", "V", "W"] as Kind[]).filter((k) => k !== o.k).flatMap((k) => units(k)));
  return [...near, ...other].slice(0, 3);
}
/** "A car is about 4 meters long." */
const said = (o: Ob) => { const [R, n, s] = est(o); return s.replace("#", cm(n)).replace("___", n === 1 ? R.s : R.p); };
const unitWhy = (o: Ob, u: Un, n?: number) => {
  const R = est(o)[0];
  if (u.k !== o.k) return `${cap(u.p)} measure ${KW(u.k)}, not ${KW(o.k)}.`;
  return n === undefined ? `${cap(u.p)} are too ${u.v > R.v ? "big" : "small"} for ${what(o)}.` : `${A(n, u)} is far too ${u.v > R.v ? "much" : "little"} for ${what(o)}.`;
};
const unitQ = (kind: boolean, ...ks: Kind[]): Gen => (rnd, level) => {
  const o = pick(rnd, obs(ks)), [R] = est(o), why = said(o);
  return tq(level, kind ? `Which unit would you use to measure ${what(o)}?` : `Which unit is best to measure ${what(o)}?`, R.p, wrongUnits(rnd, o, kind).map((u): TCand => [u.p, unitWhy(o, u)]), why);
};
const estU = (...ks: Kind[]): Gen => (rnd, level) => {
  const o = pick(rnd, obs(ks)), [R, n, s] = est(o), why = said(o);
  return tq(level, `${s.replace("#", cm(n))} Which unit makes sense?`, R.p, wrongUnits(rnd, o).map((u): TCand => [u.p, unitWhy(o, u, n)]), why);
};
const bestE = (...ks: Kind[]): Gen => (rnd, level) => {
  const o = pick(rnd, obs(ks)), [R, n] = est(o), why = said(o);
  return tq(level, `Which is the best estimate for ${what(o)}?`, A(n, R), wrongUnits(rnd, o).map((u): TCand => [A(n, u), unitWhy(o, u, n)]), why);
};
/** which thing an amount fits: the other things are at least 5 times bigger or smaller, or of another kind */
const fit = (...ks: Kind[]): Gen => (rnd, level) => {
  const o = pick(rnd, obs(ks)), [R, n] = est(o), v = n * R.v;
  const far = shuffled(rnd, obs([o.k]).filter((x) => { const [U, m] = est(x), y = m * U.v; return Math.max(y / v, v / y) >= 5; }));
  const other = shuffled(rnd, obs((["L", "V", "W"] as Kind[]).filter((k) => k !== o.k)));
  const why = said(o);
  return tq(level, `Which is about ${A(n, R)}?`, what(o), [...far, ...other].slice(0, 3).map((x): TCand => [what(x), x.k !== o.k ? `That is a ${KW(x.k)}; ${R.p} measure ${KW(o.k)}.` : said(x)]), why);
};

// ---- 13-6: missing sides of rectangles (not drawn to scale) ----
type Pt = [number, number];
const rectPts = (l: number, w: number): Pt[] => { const h = Math.max(0.45, Math.min(0.8, w / l)); return [[0, 0], [1, 0], [1, h], [0, h]]; };
const SQ: Pt[] = [[0, 0], [1, 0], [1, 1], [0, 1]];
const peri = (rnd: Rnd, pts: Pt[], labels: string[]): CountPic => ({ kind: "peri", pts, labels, c: int(rnd, 0, 5) });
const ru = (rnd: Rnd) => pick(rnd, US ? [FT, IN, YD] : [ME, CM]);
const lab = (n: number, u: Un) => `${n} ${u.ab}`;
const sqU = (u: Un) => `square ${u.p}`;
const sideA = (big: boolean): Gen => (rnd, level) => {
  const u = ru(rnd), l = int(rnd, 3, 9), w = big ? int(rnd, 41, 250) : int(rnd, 12, 40), a = l * w, why = `Area = length × width, so divide: ${cm(a)} ÷ ${l} = ${w}.`;
  return nq(level, `The area of the rectangle is ${cm(a)} ${sqU(u)}. What is the length of the missing side, in ${u.p}?`, w, [[a - l, "That takes the side away from the area; divide instead."], [a / 2 - l, "That uses the area as a perimeter."], [l, "That is the side you already know."]], why, 1, { pic: peri(rnd, rectPts(w, l), ["?", lab(l, u), "", ""]) });
};
const sideP: Gen = (rnd, level) => {
  const u = ru(rnd), L = int(rnd, 20, 60), W = int(rnd, 11, L - 1), P = 2 * (L + W), why = `Two sides are ${L}: ${P} − ${2 * L} = ${P - 2 * L}, and the other 2 sides share it: ${P - 2 * L} ÷ 2 = ${W}.`;
  return nq(level, `The perimeter of the rectangle is ${P} ${u.p}. What is the length of the missing side, in ${u.p}?`, W, [[P - L, `Two sides are ${L} ${u.p} long, not one.`], [P - 2 * L, "Two sides are left; halve what is left."], [P / 2, "Half the perimeter is one length and one width; take the length away."], [P / 4, "Only a square has 4 equal sides."]], why, 1, { pic: peri(rnd, rectPts(L, W), [lab(L, u), "?", "", ""]) });
};
const sideSq: Gen = (rnd, level) => {
  const u = ru(rnd), s = int(rnd, 26, 99), P = 4 * s, why = `A square has 4 equal sides: ${P} ÷ 4 = ${s}.`;
  return nq(level, `A square has a perimeter of ${P} ${u.p}. How long is each side, in ${u.p}?`, s, [[P / 2, "A square has 4 sides; divide by 4, not 2."], [P - 4, "Divide by 4; do not subtract."], [s * 2, "That is 2 sides."]], why, 1, { pic: peri(rnd, SQ, ["?", "", "", ""]) });
};
const aToP: Gen = (rnd, level) => {
  const u = ru(rnd), l = int(rnd, 3, 9), w = int(rnd, 12, 99), a = l * w, P = 2 * (l + w), why = `The other side is ${cm(a)} ÷ ${l} = ${w}. Perimeter: ${l} + ${w} + ${l} + ${w} = ${P}.`;
  return nq(level, `The area of the rectangle is ${cm(a)} ${sqU(u)}. What is its perimeter, in ${u.p}?`, P, [[l + w, "That is only 2 sides; add all 4."], [a, "That is the area, not the perimeter."], [2 * l + w, `Both ${w}-${u.s} sides count.`], [l + 2 * w, `Both ${l}-${u.s} sides count.`]], why, 2, { pic: peri(rnd, rectPts(w, l), ["", lab(l, u), "", ""]) });
};
const pToA: Gen = (rnd, level) => {
  const u = ru(rnd), L = int(rnd, 15, 40), W = int(rnd, 11, L - 1), P = 2 * (L + W), a = L * W, why = `The other side is (${P} − ${2 * L}) ÷ 2 = ${W}. Area: ${L} × ${W} = ${cm(a)}.`;
  return nq(level, `The perimeter of the rectangle is ${P} ${u.p}. What is its area, in ${sqU(u)}?`, a, [[W, `That is the missing side; multiply it by ${L}.`], [L + W, "That is half the perimeter, not the area."], [2 * a, "Halve what is left before you multiply."], [L * P, "Find the missing side first; do not multiply by the perimeter."]], why, L, { pic: peri(rnd, rectPts(L, W), [lab(L, u), "", "", ""]) });
};

// ---- 13-6: word problems ----
const THING = () => (US ? [["garden", FT], ["patio", FT], ["rug", FT], ["poster", IN], ["playground", YD], ["deck", FT]] : [["garden", ME], ["patio", ME], ["rug", ME], ["poster", CM], ["playground", ME], ["field", ME]]) as [string, Un][];
const wA: Gen = (rnd, level) => {
  const [t, u] = pick(rnd, THING()), p = who(rnd), l = int(rnd, 3, 9), w = int(rnd, 12, 60), a = l * w, why = `Area = length × width, so ${cm(a)} ÷ ${l} = ${w}.`;
  return nq(level, `${p}'s ${t} has an area of ${cm(a)} ${sqU(u)}. It is ${l} ${u.p} wide. How long is it, in ${u.p}?`, w, [[a - l, "That takes the width away from the area; divide instead."], [a / 2 - l, "That uses the area as a perimeter."], [a * l, "Divide the area by the width; do not multiply."]], why);
};
const wP: Gen = (rnd, level) => {
  const [t, u] = pick(rnd, THING()), p = who(rnd), L = int(rnd, 20, 70), W = int(rnd, 11, L - 1), P = 2 * (L + W), why = `${P} − ${L} − ${L} = ${P - 2 * L}, and ${P - 2 * L} ÷ 2 = ${W}.`;
  return nq(level, `${p} puts a border around a rectangular ${t}. The border is ${P} ${u.p} long. The ${t} is ${L} ${u.p} long. How wide is it, in ${u.p}?`, W, [[P - L, `The ${t} has two sides of ${L}.`], [P - 2 * L, "Two widths are left; halve what is left."], [P / 2, "Half the border is one length and one width; take the length away."]], why);
};
const wSq: Gen = (rnd, level) => {
  const [t, u] = pick(rnd, THING()), p = who(rnd), s = int(rnd, 26, 99), P = 4 * s, why = `A square has 4 equal sides: ${P} ÷ 4 = ${s}.`;
  return nq(level, `${p} puts a border around a square ${t}. The border is ${P} ${u.p} long. How long is each side of the ${t}, in ${u.p}?`, s, [[P / 2, "A square has 4 sides; divide by 4, not 2."], [P - 4, "Divide by 4; do not subtract."], [s * 2, "That is 2 sides."]], why);
};
const wAP: Gen = (rnd, level) => {
  const [t, u] = pick(rnd, THING()), l = int(rnd, 3, 9), w = int(rnd, 12, 99), a = l * w, P = 2 * (l + w), why = `The other side is ${cm(a)} ÷ ${l} = ${w}; around it: ${l} + ${w} + ${l} + ${w} = ${P}.`;
  return nq(level, `A rectangular ${t} has an area of ${cm(a)} ${sqU(u)}. One side is ${l} ${u.p} long. How long is a border all the way around it, in ${u.p}?`, P, [[l + w, "That is only 2 sides; add all 4."], [a, "That is the area, not the border."], [2 * l + w, `Both ${w}-${u.s} sides count.`]], why, 2);
};
const wPA: Gen = (rnd, level) => {
  const [t, u] = pick(rnd, THING()), L = int(rnd, 15, 40), W = int(rnd, 11, L - 1), P = 2 * (L + W), a = L * W, why = `The width is (${P} − ${2 * L}) ÷ 2 = ${W}; the area is ${L} × ${W} = ${cm(a)}.`;
  return nq(level, `A rectangular ${t} has a perimeter of ${P} ${u.p}. It is ${L} ${u.p} long. What is its area, in ${sqU(u)}?`, a, [[W, `That is the width; multiply it by ${L}.`], [L + W, "That is half the perimeter, not the area."], [2 * a, "Halve what is left before you multiply."]], why, L);
};
const wSame: Gen = (rnd, level) => {
  const [t, u] = pick(rnd, THING()), p = who(rnd), q = re(() => { const q = who(rnd); return q !== p ? q : undefined; });
  const [l1, w1, l2] = re(() => { const l1 = int(rnd, 3, 9), w1 = int(rnd, 12, 40), l2 = int(rnd, 2, 9); return l2 !== l1 && (l1 * w1) % l2 === 0 && (l1 * w1) / l2 >= 10 && (l1 * w1) / l2 !== w1 ? [l1, w1, l2] : undefined; });
  const a = l1 * w1, x = a / l2, why = `${p}'s ${t} has an area of ${l1} × ${w1} = ${cm(a)}; ${cm(a)} ÷ ${l2} = ${x}.`;
  return nq(level, `${p}'s ${t} is ${l1} ${u.p} by ${w1} ${u.p}. ${q}'s ${t} has the same area. It is ${l2} ${u.p} wide. How long is ${q}'s ${t}, in ${u.p}?`, x, [[a, `That is the area; divide it by ${l2}.`], [w1, `That is ${p}'s length; the widths are not the same.`], [l1 + w1 - l2, "That keeps the perimeter, not the area."]], why);
};

// ---- 13-7: multi-step stories in one unit ----
const LS = () => (US ? IN : CM), WS = () => (US ? OZ : GR), VS = () => (US ? FO : ML), LB_ = () => (US ? YD : ME);
const has = (n: number, u: Un) => (US ? `weighs ${A(n, u)}` : `has a mass of ${A(n, u)}`);
const ribbons: Gen = (rnd, level) => {
  const u = LS(), p = who(rnd), k = int(rnd, 3, 6), a = US ? int(rnd, 12, 40) : int(rnd, 25, 95), b = int(rnd, a + 1, k * a - 1), x = k * a - b, why = `${k} × ${a} = ${k * a} in all, and ${k * a} − ${b} = ${x}.`;
  return nq(level, `${p} has ${k} ribbons. Each ribbon is ${A(a, u)} long. ${p} uses ${A(b, u)} of ribbon. How many ${u.p} of ribbon are left?`, x, [[k * a + b, "That adds what was used; take it away."], [k * a, `Take away the ${A(b, u)} that ${p} used.`], [(k - 1) * a - b, `There are ${k} ribbons, not ${k - 1}.`]], why);
};
const jars: Gen = (rnd, level) => {
  const u = WS(), k = int(rnd, 4, 9), a = US ? int(rnd, 8, 24) : int(rnd, 15, 45) * 10, b = US ? int(rnd, 10, 30) : int(rnd, 20, 60) * 10, x = k * a + b, why = `${k} × ${a} = ${cm(k * a)}, and ${cm(k * a)} + ${b} = ${cm(x)}.`;
  return nq(level, `A box holds ${k} jars of jam. Each jar ${has(a, u)}. The empty box ${has(b, u)}. What is the ${KW("W")} of the box with the jars, in ${u.p}?`, x, [[k * a, "Add the empty box too."], [a + b, `There are ${k} jars, not 1.`], [k * (a + b), "There is only 1 box."]], why);
};
const jug: Gen = (rnd, level) => {
  const u = VS(), p = who(rnd), k = int(rnd, 3, 8), a = US ? int(rnd, 6, 12) : int(rnd, 15, 35) * 10, J = US ? int(rnd, k * a + 5, 128) : int(rnd, Math.ceil((k * a + 50) / 100), 30) * 100, x = J - k * a, why = `${k} × ${a} = ${cm(k * a)} poured, and ${cm(J)} − ${cm(k * a)} = ${cm(x)}.`;
  return nq(level, `A jug holds ${A(J, u)} of water. ${p} fills ${k} glasses with ${A(a, u)} each. How many ${u.p} are left in the jug?`, x, [[J - a, `${p} fills ${k} glasses, not 1.`], [k * a, "That is what was poured; take it from the jug."], [J + k * a, "Take the water poured away; do not add it."]], why);
};
const laps: Gen = (rnd, level) => {
  const u = LB_(), p = who(rnd), q = re(() => { const q = who(rnd); return q !== p ? q : undefined; });
  const [k, a, j, b] = re(() => { const k = int(rnd, 3, 9), a = int(rnd, 20, 80) * 10, j = int(rnd, 2, 9), b = int(rnd, 20, 80) * 10; return k * a > j * b && j !== k && a !== b ? [k, a, j, b] : undefined; });
  const x = k * a - j * b, why = `${p}: ${k} × ${a} = ${cm(k * a)}. ${q}: ${j} × ${b} = ${cm(j * b)}. ${cm(k * a)} − ${cm(j * b)} = ${cm(x)}.`;
  return nq(level, `${p} runs ${k} laps of ${A(a, u)}. ${q} runs ${j} laps of ${A(b, u)}. How many more ${u.p} does ${p} run than ${q}?`, x, [[k * a + j * b, "That adds them; subtract."], [Math.abs(a - b), "Find each total first."], [k * a - b, `${q} runs ${j} laps.`]], why);
};
const flour: Gen = (rnd, level) => {
  const u = WS(), p = who(rnd), k = int(rnd, 2, 5), a = US ? int(rnd, 16, 40) : int(rnd, 40, 90) * 10, j = int(rnd, 2, 5), b = US ? int(rnd, 5, 15) : int(rnd, 10, 35) * 10, c = int(rnd, Math.ceil((k * a) / 3), k * a - 1), x = k * a + j * b - c;
  const why = `${k} × ${a} = ${cm(k * a)} and ${j} × ${b} = ${cm(j * b)}: ${cm(k * a + j * b)} in all, and ${cm(k * a + j * b)} − ${cm(c)} = ${cm(x)}.`;
  return nq(level, `${p} buys ${k} bags of flour of ${A(a, u)} each and ${j} bags of ${A(b, u)} each. ${p} uses ${A(c, u)}. How many ${u.p} of flour are left?`, x, [[k * a + j * b, `Take away the ${A(c, u)} used.`], [k * a + b - c, `There are ${j} small bags, not 1.`], [a + j * b - c, `There are ${k} big bags, not 1.`]], why);
};
const share: Gen = (rnd, level) => {
  const u = LS(), p = who(rnd), [T, k, a, n] = re(() => { const k = int(rnd, 2, 5), a = US ? int(rnd, 10, 30) : int(rnd, 20, 60), n = int(rnd, 3, 6), e = US ? int(rnd, 8, 30) : int(rnd, 15, 80); return [k * a + n * e, k, a, n]; });
  const x = (T - k * a) / n, why = `${k} × ${a} = ${k * a}; ${T} − ${k * a} = ${T - k * a}; ${T - k * a} ÷ ${n} = ${x}.`;
  return nq(level, `${p} has ${A(T, u)} of rope. ${p} cuts ${k} pieces of ${A(a, u)} and shares the rest equally among ${n} friends. How many ${u.p} does each friend get?`, x, [[T - k * a, `Share the rest among ${n} friends.`], [(T - a) / n, `${p} cuts ${k} pieces, not 1.`], [T / n, "Take the pieces away first."]], why);
};

// ---- 13-7: fractions of units ----
const FR: Record<"m" | "u", [Un, Un, number[]][]> = {
  m: [[ME, CM, [2, 4, 5, 10]], [KG, GR, [2, 4, 5, 8, 10]], [LI, ML, [2, 4, 5, 8, 10]], [KM, ME, [2, 4, 5, 8, 10]]],
  u: [[FT, IN, [2, 3, 4, 6]], [YD, IN, [2, 3, 4, 6, 9]], [LB, OZ, [2, 4, 8]], [GA, QT, [2, 4]], [GA, CU, [2, 4, 8]], [TN, LB, [2, 4, 5, 8, 10]]],
};
/** n/d as a mixed number, not simplified (the denominator stays): "4 2/4", "3/4", "5" */
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
/** a numerator for d in simplest form */
const numOf = (rnd: Rnd, d: number, lo = 1) => re(() => { const n = int(rnd, lo, d - 1); return gcd(n, d) === 1 ? n : undefined; });
const mxT = (t: number, d: number) => { const w = Math.floor(t / d), r = t % d; return r === 0 ? `${w}` : w === 0 ? `${r}/${d}` : `${w} ${r}/${d}`; };
const fu: Gen = (rnd, level) => {
  const [b, s, ds] = pick(rnd, FR[sys()]), d = pick(rnd, ds), n = numOf(rnd, d), f = b.v / s.v, x = (n * f) / d, why = n === 1 ? `1/${d} of ${cm(f)} is ${cm(x)}.` : `1/${d} of ${cm(f)} is ${cm(f / d)}, so ${n}/${d} is ${n} × ${cm(f / d)} = ${cm(x)}.`;
  return nq(level, `How many ${s.p} are in ${n}/${d} of a ${b.s}?`, x, [[f / d, `That is only 1/${d}.`], [f - x, `That is the part left over, ${d - n}/${d}.`], [n * d, `Find 1/${d} of ${cm(f)} first.`]], why, f / d);
};
const fm: Gen = (rnd, level) => {
  const d = pick(rnd, [3, 4, 5, 6, 8]), n = numOf(rnd, d, 2), k = int(rnd, 3, 9), t = k * n;
  const [u, q] = pick(rnd, US
    ? [[YD, `Each piece of ribbon is ${n}/${d} yard long. How long are ${k} pieces, in yards?`], [CU, `Each muffin needs ${n}/${d} cup of milk. How many cups of milk do ${k} muffins need?`]]
    : [[ME, `Each piece of ribbon is ${n}/${d} meter long. How long are ${k} pieces, in meters?`], [LI, `Each jar holds ${n}/${d} liter of juice. How many liters do ${k} jars hold?`]]) as [Un, string];
  const why = `${k} × ${n}/${d} = ${t}/${d} = ${mxT(t, d)}.`;
  return tq(level, q, mxT(t, d), [[`${n}/${d}`, "That is only one of them."], ...(t > d ? [[mxT(t - d, d), `That is 1 ${u.s} too little.`] as TCand] : []), [mxT(t + d, d), `That is 1 ${u.s} too much.`], [`${t}/${k * d}`, "Multiply the top number only; the bottom number stays."]], why);
};
const fa: Gen = (rnd, level) => {
  const p = who(rnd), u = US ? MI : KM, d = pick(rnd, [3, 4, 5, 6, 10]), [A1, B1] = re(() => { const a = int(rnd, 1, 9) * d + int(rnd, 1, d - 1), b = int(rnd, 1, 9) * d + int(rnd, 1, d - 1); return (a % d) + (b % d) > d ? [a, b] : undefined; });
  const t = A1 + B1, why = `Add the wholes and the parts: ${mxT(A1, d)} + ${mxT(B1, d)} = ${Math.floor(A1 / d) + Math.floor(B1 / d)} ${(A1 % d) + (B1 % d)}/${d} = ${mxT(t, d)}.`;
  return tq(level, `${p} walks ${mxT(A1, d)} ${u.p} on Monday and ${mxT(B1, d)} ${u.p} on Tuesday. How far does ${p} walk in all, in ${u.p}?`, mxT(t, d), [[mxT(t - d, d), `${(A1 % d) + (B1 % d)}/${d} is more than 1 whole: add 1 to the wholes.`], [`${Math.floor(A1 / d) + Math.floor(B1 / d)} ${(A1 % d) + (B1 % d)}/${2 * d}`, "The bottom numbers were added too; they stay the same."], [mxT(t + d, d), `That is 1 ${u.s} too much.`]], why);
};
const fs: Gen = (rnd, level) => {
  const p = who(rnd), u = US ? YD : ME, d = pick(rnd, [3, 4, 5, 6, 8]), [A1, B1] = re(() => { const a = int(rnd, 5, 12) * d + int(rnd, 1, d - 1), b = int(rnd, 1, 4) * d + int(rnd, 1, d - 1); return a % d < b % d ? [a, b] : undefined; });
  const t = A1 - B1, wA = Math.floor(A1 / d) - Math.floor(B1 / d), why = `Rename 1 whole as ${d}/${d}: ${mxT(A1, d)} is ${Math.floor(A1 / d) - 1} ${(A1 % d) + d}/${d}; take away ${mxT(B1, d)}: ${mxT(t, d)}.`;
  return tq(level, `A rope is ${mxT(A1, d)} ${u.p} long. ${p} cuts off ${mxT(B1, d)} ${u.p}. How long is the rope now, in ${u.p}?`, mxT(t, d), [[`${wA} ${(B1 % d) - (A1 % d)}/${d}`, "The smaller part was taken from the bigger one; rename 1 whole instead."], [mxT(t + d, d), "Take 1 from the wholes when you rename it."], [mxT(A1 + B1, d), "That adds; take away."], ...(t > d ? [[mxT(t - d, d), "That takes away 1 whole too many."] as TCand] : []), [mxT(t + 1, d), `Check the parts: ${(A1 % d) + d}/${d} − ${B1 % d}/${d}.`], [mxT(t - 1, d), `Check the parts: ${(A1 % d) + d}/${d} − ${B1 % d}/${d}.`]], why);
};
const fc: Gen = (rnd, level) => {
  const [b, s, ds] = pick(rnd, FR[sys()].filter(([b]) => b !== KM)), f = b.v / s.v, p = who(rnd), q = re(() => { const q = who(rnd); return q !== p ? q : undefined; });
  const [d, n, X] = re(() => { const d = pick(rnd, ds), n = numOf(rnd, d), X = int(rnd, 1, Math.max(1, (n * f) / d - 1)); return X < (n * f) / d && X % (f / d) ? [d, n, X] : undefined; });
  const x = (n * f) / d - X, why = `${n}/${d} of a ${b.s} is ${cm((n * f) / d)} ${s.p}, and ${cm((n * f) / d)} − ${cm(X)} = ${cm(x)}.`;
  return nq(level, `${p} has ${n}/${d} of a ${b.s} of ${b.k === "L" ? "ribbon" : b.k === "V" ? "juice" : b === TN ? "sand" : "flour"}. ${q} has ${A(X, s)}. How many more ${s.p} does ${p} have than ${q}?`, x, [[(n * f) / d + X, "That adds; subtract."], [f - X, `${p} has ${n}/${d} of a ${b.s}, not a whole one.`], [Math.abs(n - X), `Change ${n}/${d} of a ${b.s} into ${s.p} first.`]], why);
};
const fk: Gen = (rnd, level) => {
  const [b, s, ds] = US ? [LB, OZ, [2, 4, 8]] : pick(rnd, [[KG, GR, [2, 4, 5, 8, 10]], [LI, ML, [2, 4, 5, 8, 10]]] as [Un, Un, number[]][]), f = b.v / s.v, d = pick(rnd, ds), n = numOf(rnd, d), k = int(rnd, 3, 9), x = (k * n * f) / d;
  const stuff = b.k === "W" ? "flour" : "milk", why = `${n}/${d} of a ${b.s} is ${cm((n * f) / d)} ${s.p}, and ${k} × ${cm((n * f) / d)} = ${cm(x)}.`;
  return nq(level, `A recipe uses ${n}/${d} ${b.s} of ${stuff} for each cake. How many ${s.p} of ${stuff} are needed for ${k} cakes?`, x, [[(n * f) / d, `That is for 1 cake; ${k} cakes need ${k} times as much.`], [k * f, `Each cake uses ${n}/${d} of a ${b.s}, not a whole one.`], [(k * f) / d, `Each cake uses ${n}/${d}, not 1/${d}.`]], why, (n * f) / d);
};

// ---- 13-7: with conversions ----
const MXP = (): Pr[] => (US ? [P_(FT, IN, 2, 9), P_(LB, OZ, 2, 9), P_(YD, FT, 2, 9), P_(GA, QT, 2, 9)] : [P_(ME, CM, 2, 9), P_(KG, GR, 2, 9), P_(LI, ML, 2, 9)]);
const TH: Record<Kind, [string, string, string]> = { L: ["boards", "A ribbon is", "long. NAME cuts off"], W: ["bags of sand", "A bag holds", "of rice. NAME uses"], V: ["jugs of water", "A tank holds", "of water. NAME uses"] };
const remX = (rnd: Rnd, p: Pr, lo: number) => (p.f >= 1000 ? int(rnd, Math.ceil(lo / 10), 99) * 10 : int(rnd, lo, p.f - 1));
const cAdd: Gen = (rnd, level) => {
  const p = pick(rnd, MXP()), [a1, b1, a2, b2] = re(() => { const a1 = int(rnd, 2, 9), b1 = remX(rnd, p, 1), a2 = int(rnd, 1, 6), b2 = remX(rnd, p, 1); return b1 + b2 > p.f ? [a1, b1, a2, b2] : undefined; });
  const A2 = a1 + a2 + 1, B2 = b1 + b2 - p.f, things = TH[p.b.k][0], why = `${cm(b1)} + ${cm(b2)} = ${A(b1 + b2, p.s)} = ${MX(1, B2, p)}; ${a1} + ${a2} + 1 = ${A(A2, p.b)}.`;
  const c: TCand[] = [[MX(A2 - 1, B2, p), `${cm(b1 + b2)} ${p.s.p} make 1 ${p.b.s} more.`], [MX(A2 + 1, B2, p), `Only 1 ${p.b.s} is carried.`]];
  const r = b1 + b2 - wf(p); if (r > 0 && r < p.f && r !== B2) c.push([MX(A2, r, p), wfT(p)]);
  c.push([MX(A2, B2 + 1 < p.f ? B2 + 1 : B2 - 1, p), `Check the ${p.s.p}: ${cm(b1)} + ${cm(b2)} = ${cm(b1 + b2)}.`]);
  return tq(level, `Two ${things}: one is ${MX(a1, b1, p)} and the other is ${MX(a2, b2, p)}. What is the total?`, MX(A2, B2, p), c, why);
};
const cSub: Gen = (rnd, level) => {
  const p = pick(rnd, MXP()), who_ = who(rnd), [a1, b1, a2, b2] = re(() => { const a1 = int(rnd, 4, 9), b1 = remX(rnd, p, 1), a2 = int(rnd, 1, a1 - 2), b2 = remX(rnd, p, 1); return b1 < b2 ? [a1, b1, a2, b2] : undefined; });
  const A2 = a1 - a2 - 1, B2 = b1 + p.f - b2, [, t1, t2] = TH[p.b.k], why = `Rename 1 ${p.b.s}: ${MX(a1, b1, p)} is ${MX(a1 - 1, b1 + p.f, p)}; take away ${MX(a2, b2, p)}: ${MX(A2, B2, p)}.`;
  const c: TCand[] = [[MX(a1 - a2, b2 - b1, p), `The smaller number of ${p.s.p} was taken from the bigger one; rename 1 ${p.b.s} instead.`], [MX(a1 - a2, B2, p), `Take away the ${p.b.s} you renamed.`]];
  const r = b1 + wf(p) - b2; if (r > 0 && r < p.f && r !== B2) c.push([MX(A2, r, p), wfT(p)]);
  for (const d of [1, -1]) if (B2 + d > 0 && B2 + d < p.f) c.push([MX(A2, B2 + d, p), `Check the ${p.s.p}: ${cm(b1 + p.f)} − ${cm(b2)} = ${cm(B2)}.`]);
  return tq(level, `${t1} ${MX(a1, b1, p)} ${t2.replace("NAME", who_)} ${MX(a2, b2, p)}. How much is left?`, MX(A2, B2, p), c, why);
};
const cDiv: Gen = (rnd, level) => {
  const p = who(rnd), [b, s, gs] = US ? pick(rnd, [[GA, FO, [8, 16]], [QT, FO, [4, 8, 16]]] as [Un, Un, number[]][]) : [LI, ML, [100, 125, 200, 250, 500]] as [Un, Un, number[]], f = b.v / s.v, g = pick(rnd, gs), n = int(rnd, 2, 9), x = (n * f) / g;
  const why = `${A(n, b)} is ${cm(n * f)} ${s.p}, and ${cm(n * f)} ÷ ${g} = ${x}.`;
  return nq(level, `${p} pours ${A(n, b)} of juice into glasses. Each glass holds ${A(g, s)}. How many glasses does ${p} fill?`, x, [[f / g, `That fills from 1 ${b.s} only; there are ${n}.`], [(n * WF[f]) / g, `There are ${cm(f)} ${s.p} in 1 ${b.s}, not ${cm(WF[f])}.`], [n * f, "That is the juice; divide it by the glass."]], why);
};
const cLeft: Gen = (rnd, level) => {
  const p = who(rnd), [b, s] = US ? [LB, OZ] : [KG, GR], f = b.v / s.v, n = US ? int(rnd, 3, 12) : int(rnd, 2, 9), k = int(rnd, 2, 6), g = re(() => { const g = US ? int(rnd, 3, 15) : int(rnd, 12, 80) * 10; return k * g < n * f && g % (US ? 4 : 100) ? g : undefined; }), x = n * f - k * g;
  const why = `${A(n, b)} is ${cm(n * f)} ${s.p}; ${k} × ${g} = ${cm(k * g)}; ${cm(n * f)} − ${cm(k * g)} = ${cm(x)}.`;
  return nq(level, `${p} has ${A(n, b)} of rice. ${p} fills ${k} bags with ${A(g, s)} each. How many ${s.p} of rice are left?`, x, [[n * wf(P_(b, s, 1, 1)) - k * g, wfT(P_(b, s, 1, 1))], [n * f - g, `${p} fills ${k} bags, not 1.`], [k * g, "That is the rice in the bags; take it away."]], why);
};
const cCmp: Gen = (rnd, level) => {
  const p = who(rnd), q = re(() => { const q = who(rnd); return q !== p ? q : undefined; }), [b, s] = US ? [MI, YD] : [KM, ME], f = b.v / s.v, a = int(rnd, 2, 6), y = re(() => { const y = int(rnd, (a - 1) * f + 1, a * f - 1); return y % 10 ? y : undefined; }), x = a * f - y;
  const why = `${A(a, b)} is ${cm(a * f)} ${s.p}, and ${cm(a * f)} − ${cm(y)} = ${cm(x)}.`;
  return nq(level, `${p} ran ${A(a, b)}. ${q} ran ${A(y, s)}. How many more ${s.p} did ${p} run than ${q}?`, x, [[a * WF[f] - y, `There are ${cm(f)} ${s.p} in 1 ${b.s}, not ${cm(WF[f])}.`], [a * f + y, "That adds; subtract."], [x + f, `That is 1 ${b.s} too much.`]], why);
};
const cCut: Gen = (rnd, level) => {
  const p = who(rnd), [b, s, thing] = US ? pick(rnd, [[YD, IN, "rope"], [FT, IN, "board"]] as [Un, Un, string][]) : pick(rnd, [[ME, CM, "rope"], [ME, CM, "board"]] as [Un, Un, string][]), f = b.v / s.v;
  const [n, k] = re(() => { const n = int(rnd, 2, 9), k = int(rnd, 3, 9); return (n * f) % k === 0 && k !== n && (n * f) / k !== n ? [n, k] : undefined; });
  const x = (n * f) / k, why = `${A(n, b)} is ${n * f} ${s.p}, and ${n * f} ÷ ${k} = ${x}.`;
  return nq(level, `A ${thing} is ${A(n, b)} long. ${p} cuts it into ${k} equal pieces. How many ${s.p} long is each piece?`, x, [[n * f, `Share the ${n * f} ${s.p} among ${k} pieces.`], [f / k, `That shares only 1 ${b.s}.`], [n * f - k, "Divide; do not subtract."]], why);
};

const T13 = {
  cvL: Q6(b2s("L"), same("L"), mix2s("L"), most("L"), cmpT("L"), s2mix("L")),
  tbL: Q6(tMiss(false, "L"), tExt("L"), tLeft(false, "L"), tRule("L"), tMix("L"), tWrong("L")),
  cvV: Q6(b2s("V"), same("V"), mix2s("V"), most("V"), cmpT("V"), s2mix("V")),
  tbV: Q6(tMiss(false, "V"), tExt("V"), tLeft(false, "V"), tRule("V"), tMix("V"), tWrong("V")),
  cvW: Q6(b2s("W"), same("W"), mix2s("W"), most("W"), cmpT("W"), s2mix("W")),
  tbW: Q6(tMiss(false, "W"), tExt("W"), tLeft(false, "W"), tRule("W"), tMix("W"), tWrong("W")),
  u33: Q6(unitQ(true, "L", "V", "W"), unitQ(true, "L", "V", "W"), estU("L", "V", "W"), estU("L", "V", "W"), bestE("L", "V", "W"), fit("L", "V", "W")),
  m41: Q6(b2s("L"), s2b("L"), mix2s("L"), mkUp("L"), s2mix("L"), two),
  u42: Q6(unitQ(false, "L"), unitQ(false, "L"), estU("L"), bestE("L"), fit("L"), fit("L")),
  t43: Q6(tMiss(true, "L"), tRev("L"), tLeft(true, "L"), tRule("L"), tWrong("L"), tMix("L")),
  m51: Q6(b2s("V"), b2s("W"), s2b("V", "W"), mix2s("V", "W"), s2mix("V", "W"), dif("V", "W")),
  u52: Q6(unitQ(false, "V"), unitQ(false, "V"), estU("V"), bestE("V"), fit("V"), fit("V")),
  u53: Q6(unitQ(false, "W"), unitQ(false, "W"), estU("W"), bestE("W"), fit("W"), fit("W")),
  t54: Q6(tMiss(false, "V", "W"), tExt("V", "W"), tRev("V", "W"), tRule("V", "W"), tLeft(true, "V", "W"), tWrong("V", "W")),
  r61: Q6(sideA(false), sideP, sideSq, sideA(true), aToP, pToA),
  w62: Q6(wA, wP, wSq, wAP, wPA, wSame),
  m71: Q6(ribbons, jug, jars, laps, flour, share),
  f72: Q6(fu, fm, fa, fs, fk, fc),
  c73: Q6(cDiv, cCmp, cAdd, cSub, cLeft, cCut),
};

// ---- the introductions: one Metric and one US text for each chapter; their numbers are past the questions' ranges ----
type Sys = "m" | "u";
const FX: Record<Sys, Record<Kind, string>> = {
  m: { L: "1 kilometer = 1,000 meters, 1 meter = 100 centimeters, 1 centimeter = 10 millimeters", V: "1 liter = 1,000 milliliters", W: "1 kilogram = 1,000 grams" },
  u: { L: "1 foot = 12 inches, 1 yard = 3 feet = 36 inches, 1 mile = 1,760 yards = 5,280 feet", V: "1 cup = 8 fluid ounces, 1 pint = 2 cups, 1 quart = 2 pints, 1 gallon = 4 quarts", W: "1 pound = 16 ounces, 1 ton = 2,000 pounds" },
};
/** each kind's example: a bigger unit, a smaller unit, a whole number and a leftover past every question's range */
const EX: Record<Sys, Record<Kind, [Un, Un, number, number]>> = {
  m: { L: [ME, CM, 150, 25], V: [LI, ML, 50, 300], W: [KG, GR, 50, 300] },
  u: { L: [FT, IN, 50, 7], V: [GA, QT, 60, 3], W: [LB, OZ, 40, 9] },
};
const KN: Record<Kind, string> = { L: "length", V: "capacity", W: "weight" };
function intros(s: Sys) {
  const kw = (k: Kind) => (k === "W" && s === "m" ? "mass" : KN[k]);
  const cv = (k: Kind): IntroPart[] => {
    const [b, u, a, r] = EX[s][k], f = b.v / u.v, x = a * f + r;
    return I(`Convert and compare units of ${kw(k)}`, `${FX[s][k]}. A bigger unit holds many smaller ones. To change ${b.p} into ${u.p}, multiply by ${cm(f)}: ${a} ${b.p} = ${cm(a * f)} ${u.p}. For a mixed amount, change the ${b.p} and add the ${u.p}: ${a} ${b.p} ${r} ${u.p} = ${cm(x)} ${u.p}. To go back, take out as many groups of ${cm(f)} as you can: ${cm(x)} ${u.p} = ${a} ${b.p} ${r} ${u.p}. To compare, write both amounts in the smaller unit, then compare the numbers: a big number of a small unit can still be less.`, `${cm(a * f - 1)} ${u.p} < ${a} ${b.p}.`);
  };
  const tb = (ks: Kind[]): IntroPart[] => {
    const [b, u, a, r] = EX[s][ks[0]], f = b.v / u.v;
    return I(`Conversion tables of ${ks.map(kw).join(" and ")}`, `${ks.map((k) => FX[s][k]).join(". ")}. A conversion table lists ${b.p} beside the same amounts in ${u.p}: 100, 200 and 300 ${b.p} are ${cm(100 * f)}, ${cm(200 * f)} and ${cm(300 * f)} ${u.p}. The rule is "× ${cm(f)}": each number of ${u.p} is its ${b.p} times ${cm(f)}, even when rows skip. A missing ${u.s} number: multiply. A missing ${b.s} number: find how many groups of ${cm(f)} make it (÷ ${cm(f)}). Past the table, use the rule: ${a} ${b.p} = ${cm(a * f)} ${u.p}; add any leftover ${u.p}. A number that breaks the rule is wrong.`, `${a} ${b.p} ${r} ${u.p} = ${cm(a * f + r)} ${u.p}.`);
  };
  const BM: Record<Sys, Record<Kind, string>> = {
    m: { L: "1 millimeter is about as thick as a fingernail, 1 centimeter about as wide as a fingertip, 1 meter about the length of a baseball bat, and 1 kilometer about a 12-minute walk", V: "1 milliliter is about 20 drops, and 1 liter fills a big milk carton", W: "1 gram is about a paper clip, and 1 kilogram about a pineapple" },
    u: { L: "1 inch is about the length of a paper clip, 1 foot about a sheet of paper's long side, 1 yard about a baseball bat, and 1 mile about a 20-minute walk", V: "1 fluid ounce is about 2 spoonfuls, 1 cup fills a mug, 1 quart a big carton of milk, and 1 gallon a big jug", W: "1 ounce is about a slice of bread, 1 pound about a loaf of bread, and 1 ton about a big truck's load" },
  };
  const un = (ks: Kind[], h: string): IntroPart[] => I(h, `${ks.map((k) => `${cap(kw(k))}: ${BM[s][k]}.`).join(" ")} Choose a unit of the right kind${ks.length > 1 ? `: length, capacity (how much something holds) or ${kw("W")}` : ""}, then one that fits the size: small units for small things, big units for big things. When a sentence gives a number, try each unit with it: in "A bed is about 2 ___ long", only ${s === "m" ? "meters" : "yards"} make sense, since 2 of a smaller unit is tiny and 2 of a bigger one is far too long.`, s === "m" ? "A pineapple has a mass of about 1 kilogram." : "A loaf of bread weighs about 1 pound.");
  const [lb, ls] = s === "m" ? [ME, CM] : [FT, IN];
  return {
    cvL: cv("L"), tbL: tb(["L"]), cvV: cv("V"), tbV: tb(["V"]), cvW: cv("W"), tbW: tb(["W"]),
    u33: un(["L", "V", "W"], "Choose the right unit"),
    m41: I("Convert units of length", `${FX[s].L}. To change a bigger unit into a smaller one, multiply: ${s === "m" ? "150 meters = 15,000 centimeters" : "120 yards = 360 feet"}. A mixed amount: change the bigger unit and add the rest. To go back, take out groups. How many more to make a bigger unit: change it, then subtract. Two steps: ${s === "m" ? "1 kilometer = 1,000 meters = 100,000 centimeters" : "1 mile = 1,760 yards = 63,360 inches"}; multiply by both.`, s === "m" ? "100,000 centimeters = 1 kilometer." : "1,000 feet = 12,000 inches."),
    u42: un(["L"], "Choose a unit of length"),
    t43: tb(["L"]),
    m51: I(`Convert units of capacity and ${kw("W")}`, `${FX[s].V}. ${FX[s].W}. To change a bigger unit into a smaller one, multiply: ${s === "m" ? "50 liters = 50,000 milliliters" : "60 gallons = 240 quarts"}. To go back, find how many groups: ${s === "m" ? "50,000 grams = 50 kilograms" : "640 ounces = 40 pounds"}. A mixed amount: change the bigger unit and add the rest; back again, take out groups and keep what is left. To find a difference, write both amounts in the smaller unit, then subtract.`, s === "m" ? "50 kilograms 300 grams = 50,300 grams." : "40 pounds 9 ounces = 649 ounces."),
    u52: un(["V"], "Choose a unit of capacity"),
    u53: un(["W"], `Choose a unit of ${kw("W")}`),
    t54: tb(["V", "W"]),
    r61: I("Find a missing side", `Area = length × width, so a missing side is the area ÷ the side you know: an area of 3,600 square ${lb.p} with a side of 9 ${lb.p} has another side of 400 ${lb.p}. Perimeter: two lengths and two widths. Take the two known sides away, then halve: a perimeter of 1,000 ${lb.p} with a length of 300 leaves 400 for two widths, 200 each. A square has 4 equal sides: divide its perimeter by 4. Two steps: find the missing side first, then the area or the perimeter.`, `3,600 square ${lb.p}, side 9: perimeter 2 × 9 + 2 × 400 = 818 ${lb.p}.`),
    w62: I("Missing sides in stories", `Draw the rectangle and write what you know. An area and one side: divide to find the other side. A perimeter (a fence, a border) and one side: take two of that side away, then halve. A square border: divide by 4. Then answer the question: a border all around is the perimeter; covering it is the area. Two rectangles with the same area: find the area of the first, then divide by the side you know of the second.`, `A ${s === "m" ? "pool" : "lawn"} of 5,000 square ${lb.p}, 50 ${lb.p} wide, is 100 ${lb.p} long.`),
    m71: I("Multi-step measurement problems", `Plan the steps before you work. Find what you need first: the total of equal pieces (multiply), the total of two groups (multiply each, then add). Then use it: take away what was used, compare two totals, or share the rest equally (divide). Keep the same unit all the way, and check that every amount in the story was used.`, `5 boxes of 1,000 ${s === "m" ? "grams" : "ounces"} and 1 of 999: 5,999 ${s === "m" ? "grams" : "ounces"}.`),
    f72: I("Measurement with fractions", `A fraction of a unit is a number of smaller units: find 1 part, then take as many parts as the top number says. ${s === "m" ? "1/100 of a meter is 1 centimeter, so 37/100 of a meter is 37 centimeters" : "1/12 of a foot is 1 inch, so 7/12 of a foot is 7 inches"}. To add or subtract mixed numbers with the same bottom number, work on the wholes and the parts; 8/8 is 1 whole, and a whole can be renamed as parts to subtract. Equal pieces: multiply the top number, keep the bottom one. To compare, change the fraction into smaller units first.`, "7 7/8 + 1 1/8 = 8 8/8 = 9."),
    c73: I("Problems with conversions", `Add mixed amounts unit by unit: when the smaller units make a whole bigger unit or more, regroup: ${s === "m" ? `13 ${lb.p} 75 ${ls.p} + 11 ${lb.p} 50 ${ls.p} = 24 ${lb.p} 125 ${ls.p} = 25 ${lb.p} 25 ${ls.p}` : `13 ${lb.p} 9 ${ls.p} + 11 ${lb.p} 5 ${ls.p} = 24 ${lb.p} 14 ${ls.p} = 25 ${lb.p} 2 ${ls.p}`}. To subtract when there are too few smaller units, rename 1 bigger unit. When a story mixes units, change everything into the smaller unit first, then add, subtract, multiply or divide.`, s === "m" ? "20 liters fill 200 glasses of 100 milliliters." : "20 quarts fill 80 glasses of 8 fluid ounces."),
  };
}
const IM = intros("m"), IU = intros("u");

/** Each chapter, and each US version, reads the seed with its own stride, so neighboring chapters and the two systems
 * show other numbers. */
const by = (j: number, quiz: GkChapter["quiz"]): GkChapter["quiz"] => (rnd) => quiz(() => { for (let i = 1; i < j; i++) rnd(); return rnd(); });
const usQuiz = (quiz: GkChapter["quiz"]): GkChapter["quiz"] => (rnd) => { US = true; try { return quiz(rnd); } finally { US = false; } };
let J = 0;
const CH = (id: string, k: keyof typeof T13): GkChapter => {
  J++;
  return { ...C(id, IM[k], by(J, T13[k])), us: { intro: IU[k], quiz: C(id, IU[k], usQuiz(by(J + 3, T13[k]))).quiz } };
};

export const CHAPTERS: GkChapter[] = [
  CH("13.1.1", "cvL"), CH("13.1.2", "tbL"),
  CH("13.2.1", "cvV"), CH("13.2.2", "tbV"),
  CH("13.3.1", "cvW"), CH("13.3.2", "tbW"), CH("13.3.3", "u33"),
  CH("13.4.1", "m41"), CH("13.4.2", "u42"), CH("13.4.3", "t43"),
  CH("13.5.1", "m51"), CH("13.5.2", "u52"), CH("13.5.3", "u53"), CH("13.5.4", "t54"),
  CH("13.6.1", "r61"), CH("13.6.2", "w62"),
  CH("13.7.1", "m71"), CH("13.7.2", "f72"), CH("13.7.3", "c73"),
];
