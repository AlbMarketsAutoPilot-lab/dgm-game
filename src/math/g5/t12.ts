// Math mode M9, Grade 5 Topic 12
// ==== Topic 12: Convert Measurements (Common Core 5.MD.A.1). Grade 4 Topic 13 changes bigger units into smaller ones, whole
// amounts back, mixed amounts, conversion tables, and fractions below 1. Topic 12 goes on: smaller units into bigger ones
// with larger numbers, three units at once ("5 yards 2 feet 7 inches"), a bigger unit opened again ("7 feet 4 inches = 6
// feet ___ inches"), the step or the expression that changes a unit (powers of ten, chains such as × 3 × 12), which
// mistake someone made, amounts in three units put in order; answers that are fractions or mixed numbers (45 inches is
// 3 3/4 feet) and decimals (75 grams is 0.075 kilograms; 2.4 hours is 2 hours 24 minutes, not 2 hours 40); stories with
// two to four steps (cost, panels, packs, lamps on a path, two shops) and precise answers (what a number stands for, the
// first wrong line, how many fit and how much is left, enough or short by how much).
// Every chapter but 12.7.1 (time) has a Metric and a US version, each with its own numbers: a chapter whose title names one
// system ("customary" or "metric") keeps its title, and its other version practices the same skill in the other system, as
// in Grade 4: the fraction chapters use fractions of metric units too, the decimal chapters decimals of US units (halves,
// fourths, eighths, tenths). Options use abbreviations only where three amounts stand in one option. ====
import { cap, type GkChapter, int, pick, type Rnd, shuffled } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import { by, C, type Cand, cm, D, form, type Gen, I, noBan, nq, Q6, re, type TCand, tq, vq, who, X } from "./shared";
import { gcd, type R, S, two, v } from "./t08";

// ---- the units; v is the size in the kind's smallest unit ----
let US = false;
type Kind = "L" | "V" | "W";
type Un = { s: string; p: string; ab: string; v: number };
const u_ = (s: string, ab: string, v: number, p = `${s}s`): Un => ({ s, p, ab, v });
const MM = u_("millimeter", "mm", 1), CE = u_("centimeter", "cm", 10), ME = u_("meter", "m", 1000), KM = u_("kilometer", "km", 1_000_000);
const ML = u_("milliliter", "mL", 1), LI = u_("liter", "L", 1000);
const MG = u_("milligram", "mg", 1), GR = u_("gram", "g", 1000), KG = u_("kilogram", "kg", 1_000_000);
const IN = u_("inch", "in.", 1, "inches"), FT = u_("foot", "ft", 12, "feet"), YD = u_("yard", "yd", 36), MI = u_("mile", "mi", 63360);
const FO = u_("fluid ounce", "fl oz", 1), CU = u_("cup", "c", 8), PT = u_("pint", "pt", 16), QT = u_("quart", "qt", 32), GA = u_("gallon", "gal", 128);
const OZ = u_("ounce", "oz", 1), LB = u_("pound", "lb", 16), TN = u_("ton", "T", 32000);
const SE = u_("second", "s", 1), MN = u_("minute", "min", 60), HR = u_("hour", "h", 3600), DY = u_("day", "days", 86400), WK = u_("week", "weeks", 604800);
const KW = (k: Kind) => (k === "L" ? "length" : k === "V" ? "volume" : US ? "weight" : "mass");
const an = (u: Un) => (/^(inch|ounce|hour)/.test(u.s) ? `an ${u.s}` : `a ${u.s}`);
const pl = (n: number, w: string, ws = `${w}s`) => `${cm(n)} ${n === 1 ? w : ws}`;
/** "1 foot", "1,250 meters" */
const A = (n: number, u: Un) => pl(n, u.s, u.p);
/** "4 yards 2 feet", without the units there are none of */
const AA = (...l: [number, Un][]) => l.filter(([n]) => n).map(([n, u]) => A(n, u)).join(" ");
/** short, for options with several amounts: "4 yd 2 ft" */
const B = (n: number | string, u: Un) => `${typeof n === "number" ? cm(n) : n} ${u.ab}`;

type Pr = { b: Un; s: Un; f: number; lo: number; hi: number };
const P_ = (b: Un, s: Un, lo: number, hi: number): Pr => ({ b, s, f: b.v / s.v, lo, hi });
const PAIRS: Record<"m" | "u", Record<Kind, Pr[]>> = {
  m: { L: [P_(ME, CE, 12, 95), P_(KM, ME, 12, 90), P_(CE, MM, 25, 99), P_(ME, MM, 11, 60)], V: [P_(LI, ML, 12, 95)], W: [P_(KG, GR, 12, 95), P_(GR, MG, 4, 60)] },
  u: {
    L: [P_(FT, IN, 12, 60), P_(YD, FT, 35, 200), P_(YD, IN, 6, 40), P_(MI, YD, 4, 12), P_(MI, FT, 4, 12)],
    V: [P_(GA, QT, 15, 90), P_(QT, PT, 25, 90), P_(PT, CU, 25, 90), P_(CU, FO, 12, 60), P_(QT, CU, 12, 60), P_(GA, CU, 6, 40), P_(GA, PT, 8, 60)],
    W: [P_(LB, OZ, 12, 60), P_(TN, LB, 4, 30)],
  },
};
/** three units, each a whole number of the next */
const TRI: Record<"m" | "u", Record<Kind, [Un, Un, Un][]>> = {
  m: { L: [[ME, CE, MM], [KM, ME, CE]], V: [], W: [[KG, GR, MG]] },
  u: { L: [[YD, FT, IN]], V: [[GA, QT, CU], [GA, QT, PT], [QT, PT, CU]], W: [[TN, LB, OZ]] },
};
const sys = () => (US ? "u" : "m");
const pairs = (k: Kind) => PAIRS[sys()][k];
const pr = (rnd: Rnd, k: Kind, ok: (p: Pr) => boolean = () => true) => pick(rnd, pairs(k).filter(ok));
/** the factor children mix up with the right one */
const WF: Record<number, number> = { 10: 100, 100: 10, 1000: 100, 12: 10, 3: 12, 36: 12, 1760: 5280, 5280: 1760, 4: 2, 2: 4, 8: 16, 16: 8, 32: 16, 2000: 1000, 60: 100, 24: 60, 7: 5 };
const wf = (p: Pr) => WF[p.f];
const one = (p: { b: Un; s: Un; f: number }) => `1 ${p.b.s} is ${A(p.f, p.s)}`;
const wfT = (p: Pr) => `There are ${cm(p.f)} ${p.s.p} in 1 ${p.b.s}, not ${cm(wf(p))}.`;
const alt = (...f: Gen[]): Gen => (rnd, level) => pick(rnd, f)(rnd, level);
/** one maker for Metric, one for US */
const sw = (m: Gen, u: Gen): Gen => (rnd, level) => (US ? u : m)(rnd, level);

/** a thing that long, that full or that heavy */
const say = (rnd: Rnd, k: Kind, p: Pr, t: string) => {
  if (k === "L") return p.b.v >= 60000 ? form(rnd, `A trail is ${t} long.`, `A road is ${t} long.`, `A bike path is ${t} long.`) : p.b === CE ? form(rnd, `A strip of paper is ${t} long.`, `A shell necklace is ${t} long.`) : form(rnd, `A rope is ${t} long.`, `A fence is ${t} long.`, `A roll of tape is ${t} long.`);
  if (k === "V") return p.b === CU || p.b === PT ? form(rnd, `A pot holds ${t} of soup.`, `A pitcher holds ${t} of tea.`) : form(rnd, `A tank holds ${t} of water.`, `A barrel holds ${t} of apple juice.`);
  if (p.b === GR) return form(rnd, `A sample of sand has a mass of ${t}.`, `A pile of salt has a mass of ${t}.`);
  if (p.b === TN) return form(rnd, `A load of bricks weighs ${t}.`, `The boxes on a ship weigh ${t}.`);
  return US ? form(rnd, `A crate weighs ${t}.`, `A sack of rice weighs ${t}.`) : form(rnd, `A crate has a mass of ${t}.`, `A sack of rice has a mass of ${t}.`);
};
type VC = [string, number, string];
/** An answer with units: slips of another size than the answer's and each other's; the first is always used. */
const uq = (rnd: Rnd, level: Level, q: string, a: string, val: number, cands: VC[], why: string): Question | undefined => {
  const ok = cands.filter(([o, x], i) => x > 0 && o !== a && Math.abs(x - val) > 1e-9 && cands.findIndex(([f, y]) => f === o || Math.abs(y - x) < 1e-9) === i).map(([o, , t]): TCand => [o, t]);
  return ok.length < 3 ? undefined : tq(level, q, a, [ok[0], ...shuffled(rnd, ok.slice(1))], why);
};

// ======================= whole amounts =======================
const wUp = (k: Kind): Gen => (rnd, level) => {
  const p = pr(rnd, k), n = int(rnd, p.lo, p.hi), x = n * p.f;
  return nq(level, `${say(rnd, k, p, A(x, p.s))} ${form(rnd, `How many ${p.b.p} is that?`, `What is that in ${p.b.p}?`)}`, n, [[x / wf(p), wfT(p)], [x * p.f, `That multiplies; ${p.b.p} are bigger, so there are fewer of them.`], [x - p.f, `That takes away ${cm(p.f)}; divide by ${cm(p.f)}.`], [n * 10, "That is 10 times too many."], [n - 1, `That is 1 ${p.b.s} too few.`]], `${one(p)}, so divide: ${cm(x)} ${D} ${cm(p.f)} = ${cm(n)}.`);
};
const wSum = (k: Kind): Gen => (rnd, level) => {
  const p = pr(rnd, k, (p) => p.f > 3), n = p.f === 10 ? int(rnd, 15, 60) : int(rnd, p.f < 10 ? 12 : 5, 20), x = n * p.f, st = p.f >= 100 ? p.f / 20 : 1;
  const a = re(() => { const a = int(rnd, Math.ceil((0.25 * x) / st), Math.floor((0.7 * x) / st)) * st; return a % p.f && a * 2 !== x ? a : undefined; }), b = x - a, m = p.b.v >= 60000, two_ = k === "L" ? (m ? "Two parts of a trail are" : "Two pieces of rope are") : k === "V" ? "Two cans hold" : US ? "Two boxes weigh" : "Two boxes have masses of";
  return nq(level, `${two_} ${cm(a)} and ${A(b, p.s)}${k === "L" ? " long" : ""}. ${form(rnd, `How many ${p.b.p} is that together?`, `What is the total in ${p.b.p}?`)}`, n, [[x, `That is the total in ${p.s.p}; change it into ${p.b.p}.`], [x / wf(p), wfT(p)], [Math.floor(a / p.f) + Math.floor(b / p.f), `The ${p.s.p} left over from both make 1 more ${p.b.s}.`], [n * 10, "That is 10 times too many."], [Math.abs(a - b), "That subtracts; add the two amounts."]], `${cm(a)} + ${cm(b)} = ${cm(x)}, and ${cm(x)} ${D} ${cm(p.f)} = ${n}.`);
};
const wChain = (k: Kind): Gen => (rnd, level) => {
  const [b, m, s] = pick(rnd, TRI[sys()][k].filter(([b]) => b !== TN)), f1 = b.v / m.v, f2 = m.v / s.v, a = int(rnd, 3, 12), c = re(() => { const c = int(rnd, 1, Math.min(f1 - 1, 80)); return c !== a ? c : undefined; }), y = a * f1 + c, x = y * f2;
  return nq(level, `${AA([a, b], [c, m])} = ___ ${s.p}. What number goes in the blank?`, x, [[y, `That is the number of ${m.p}; change them into ${s.p} too.`], [a * f1 * f2 + c, `Change the ${A(c, m)} into ${s.p} too.`], [(a + c) * f2, `Change the ${b.p} into ${m.p} first.`], [a * f1 * f2, `That leaves out the ${A(c, m)}.`], [x + f2, `That is 1 ${m.s} too many.`]], `${A(a, b)} is ${A(a * f1, m)}: ${cm(a * f1)} + ${c} = ${cm(y)} ${m.p}. Then ${cm(y)} ${X} ${cm(f2)} = ${cm(x)}.`, f2);
};
const wTri = (k: Kind): Gen => (rnd, level) => re(() => {
  const T = TRI[sys()][k].filter(([b]) => b !== TN && b !== KG && b !== KM), [b, m, s] = pick(rnd, T), f1 = b.v / m.v, f2 = m.v / s.v;
  const a = int(rnd, 2, 9), c = int(rnd, 1, Math.min(f1 - 1, 60)), d = int(rnd, 1, f2 - 1), val = (a * f1 + c) * f2 + d, o = (a: number, c: number, d: number, t: string): VC => [`${B(a, b)} ${B(c, m)} ${B(d, s)}`, (a * f1 + c) * f2 + d, t];
  const cs = [o(a + 1, c, d, `That is 1 ${b.s} too many.`), o(a, c === 1 ? 2 : c - 1, d, `Take out the ${b.p} first, then count the ${m.p} again.`), o(a - 1, c, d, `That is 1 ${b.s} too few.`), o(c, a, d, `The ${b.p} and the ${m.p} are swapped.`), o(a, d, c, `The ${m.p} and the ${s.p} are swapped.`), o(a, c, d === 1 ? 2 : d - 1, `Check the ${s.p} left over.`)].filter(([, x]) => x % (f1 * f2) !== 0);
  return uq(rnd, level, `Write ${A(val, s)} in ${b.p}, ${m.p}, and ${s.p}.`, o(a, c, d, "")[0], val, shuffled(rnd, cs.filter(([t]) => { const n = t.match(/\d+/g)!.map(Number); return n[1] < f1 && n[2] < f2 && n[2] > 0; })), `${A(a, b)} is ${A(a * f1 * f2, s)}, and ${A(val - a * f1 * f2, s)} are left. That is ${AA([c, m], [d, s])}.`);
});
const wOpen = (k: Kind): Gen => (rnd, level) => {
  const p = pr(rnd, k, (p) => p.b !== MI && p.b !== KM && p.f > 2), a = int(rnd, 4, 30), j = rnd() < 0.6 || p.f >= 1000 ? 1 : 2, c = p.f < 4 ? 1 : p.f >= 1000 ? int(rnd, 1, 19) * 50 : int(rnd, 1, p.f - 1), x = j * p.f + c;
  return nq(level, `${AA([a, p.b], [c, p.s])} = ${A(a - j, p.b)} ___ ${p.s.p}. What number goes in the blank?`, x, [[c, `The ${p.b.p} went down by ${j}, so the ${p.s.p} must go up.`], [j * wf(p) + c, wfT(p)], [c + j, `${A(j, p.b)} ${j === 1 ? "is" : "are"} ${A(j * p.f, p.s)}, not ${j}.`], [j * p.f, `Keep the ${A(c, p.s)} too.`], [x + p.f, `That opens 1 ${p.b.s} too many.`]], `${A(j, p.b)} ${j === 1 ? "is" : "are"} opened into ${A(j * p.f, p.s)}: ${cm(j * p.f)} + ${cm(c)} = ${cm(x)}.`);
};
const wRule = (k: Kind): Gen => (rnd, level) => {
  const p = pr(rnd, k), up = rnd() < 0.6, [g, h] = up ? ["Divide", "Multiply"] : ["Multiply", "Divide"], [x, y] = up ? [p.s, p.b] : [p.b, p.s];
  const w = `${one(p)}. ${cap(y.p)} are ${up ? "bigger, so there are fewer of them: divide" : "smaller, so there are more of them: multiply"} by ${cm(p.f)}.`;
  return tq(level, form(rnd, `Which step changes a number of ${x.p} into ${y.p}?`, `A list gives sizes in ${x.p}. Which step changes each of them into ${y.p}?`), `${g} by ${cm(p.f)}`, [[`${h} by ${cm(p.f)}`, `That goes the other way, from ${y.p} to ${x.p}.`], [`${g} by ${cm(wf(p))}`, wfT(p)], [`${h} by ${cm(wf(p))}`, `The step and the number are both wrong.`]], w);
};
const wExpr = (k: Kind): Gen => sw((rnd, level) => {
  const p = pr(rnd, k), e = Math.round(Math.log10(p.f)), up = rnd() < 0.5, n = int(rnd, 3, 98) * (up ? 100 : 1), [x, y] = up ? [p.s, p.b] : [p.b, p.s], [g, h] = up ? [D, X] : [X, D], pw = (k: number) => `10${"⁰¹²³⁴"[k]}`, e2 = e === 1 ? 2 : e - 1;
  const o = (g: string, k: number) => `${cm(n)} ${g} ${pw(k)}`;
  return tq(level, form(rnd, `Which expression changes ${A(n, x)} into ${y.p}?`, `${who(rnd)} wants to write ${A(n, x)} in ${y.p}. Which expression works?`), o(g, e), [[o(h, e), `That goes the other way: ${y.p} are ${up ? "bigger, so divide" : "smaller, so multiply"}.`], [o(g, e2), `${pw(e2)} is ${cm(10 ** e2)}, but ${one(p)}.`], [o(h, e2), "The step and the power of ten are both wrong."]], `${one(p)}, and ${cm(p.f)} is ${pw(e)}.`);
}, (rnd, level) => {
  const [b, m, s] = pick(rnd, TRI.u[k]), f1 = b.v / m.v, f2 = m.v / s.v, up = rnd() < 0.5, n = int(rnd, 2, 9), [F1, F2] = [cm(f1), cm(f2)];
  if (up) { const x = cm(n * f1 * f2); return tq(level, `Which expression changes ${x} ${s.p} into ${b.p}?`, `${x} ${D} ${F2} ${D} ${F1}`, [[`${x} ${X} ${F2} ${X} ${F1}`, `${cap(b.p)} are bigger, so there are fewer: divide.`], [`${x} ${D} ${F2}`, `That gives ${m.p} only.`], [`${x} ${D} ${F2} ${X} ${F1}`, `Divide both times: ${s.p} to ${m.p}, then ${m.p} to ${b.p}.`]], `First ${s.p} to ${m.p} (${D} ${F2}), then ${m.p} to ${b.p} (${D} ${F1}).`); }
  return tq(level, `Which expression changes ${A(n, b)} into ${s.p}?`, `${n} ${X} ${F1} ${X} ${F2}`, [[`${n} ${X} ${F1} + ${F2}`, `Each ${m.s} is ${F2} ${s.p}: multiply again.`], [`${n} ${X} ${F1}`, `That gives ${m.p} only.`], [`${n} ${D} ${F1} ${D} ${F2}`, `${cap(s.p)} are smaller, so there are more: multiply.`]], `First ${b.p} to ${m.p} (${X} ${F1}), then ${m.p} to ${s.p} (${X} ${F2}).`);
});
const wMist = (k: Kind): Gen => (rnd, level) => re(() => {
  const p = pr(rnd, k, (p) => p.f <= 100 || pairs(k).every((q) => q.f >= 100) || p.f >= 1760), up = rnd() < 0.5, c = pick(rnd, ["ok", "op", "fac"]), n = up ? int(rnd, 2, 9) * p.f * (p.f < 5 ? 4 : 1) : c === "op" ? int(rnd, 2, 9) * p.f : int(rnd, 6, 40), g = (f: number, m: boolean) => (m ? n * f : n / f), y = c === "ok" ? g(p.f, !up) : c === "op" ? g(p.f, up) : g(wf(p), !up);
  if (!Number.isInteger(y) || y > 999_999 || y < 2) return undefined;
  const w = who(rnd), [a, b] = up ? [p.s, p.b] : [p.b, p.s], N = g(p.f, !up), R1 = "It is right", M1 = "Multiply, do not divide", D1 = "Divide, do not multiply", F1 = `Use ${cm(p.f)}, not ${cm(wf(p))}`, ans = c === "ok" ? R1 : c === "op" ? (up ? D1 : M1) : F1;
  const T: Record<string, string> = { [R1]: `${A(n, a)} is not ${A(y, b)}.`, [M1]: up ? `${cap(b.p)} are bigger, so there are fewer of them.` : `${w} did multiply.`, [D1]: up ? `${w} did divide.` : `${cap(b.p)} are smaller, so there are more of them.`, [F1]: `${w} did use ${cm(p.f)}.` };
  return tq(level, `${w} writes: ${A(n, a)} = ${A(y, b)}. What do you say about it?`, ans, shuffled(rnd, [R1, M1, D1, F1].filter((o) => o !== ans)).map((o): TCand => [o, T[o]]), `${one(p)}, and ${cm(n)} ${up ? D : X} ${cm(p.f)} = ${cm(N)}, so ${A(n, a)} ${c === "ok" ? "is" : "should be"} ${A(N, b)}.`);
});
const wBet = (k: Kind): Gen => (rnd, level) => re(() => {
  const p = pr(rnd, k, (p) => p.f >= 4), n = int(rnd, 3, 12), st = p.f >= 1000 ? 10 : 1, r = () => int(rnd, 1, p.f / st - 1) * st, x = n * p.f + r(), w = wf(p);
  const inside = (y: number) => y >= n * p.f && y <= (n + 1) * p.f, hi = (n + 1) * p.f + r(), lo = n * p.f - r(), bad = n * w + Math.min(r(), w - 1);
  if ([hi, lo, bad].some((y) => y <= 0 || inside(y))) return undefined;
  return uq(rnd, level, `Which ${KW(k)} is more than ${A(n, p.b)} but less than ${A(n + 1, p.b)}?`, A(x, p.s), x, [[A(bad, p.s), bad, wfT(p)], [A(hi, p.s), hi, `That is more than ${A(n + 1, p.b)}.`], [A(lo, p.s), lo, `That is less than ${A(n, p.b)}.`]], `${A(n, p.b)} is ${A(n * p.f, p.s)}, and ${A(n + 1, p.b)} is ${A((n + 1) * p.f, p.s)}.`);
});

// ---- order: three amounts, compared in the smallest of their units (a no-break space keeps a unit beside its number) ----
type Am = { t: string; v: number; n: number };
const ordQ = (rnd: Rnd, level: Level, ams: Am[], s: Un): Question | undefined => {
  if (new Set(ams.map((a) => a.v)).size < 3 || new Set(ams.map((a) => a.n)).size < 3) return undefined;
  const up = rnd() < 0.6, dir = up ? 1 : -1, L = (l: Am[]) => l.map((a) => a.t.replace(/ /g, "\u00a0")).join(", "), right = [...ams].sort((a, b) => dir * (a.v - b.v)), byN = [...ams].sort((a, b) => dir * (a.n - b.n)), back = [...right].reverse();
  if (L(byN) === L(right)) return undefined;
  const why = `In ${s.p}: ${right.map((a) => cm(a.v / s.v)).join(up ? " < " : " > ")}.`, [x, y, z] = right, rest = shuffled(rnd, [[y, x, z], [x, z, y], [z, x, y], [y, z, x]]).filter((l) => L(l) !== L(byN));
  const cs: TCand[] = [[L(byN), "That looks at the numbers only, not at the units."], ...(L(back) === L(byN) ? [] : [[L(back), `That goes from the ${up ? "greatest to the least" : "least to the greatest"}.`] as TCand]), ...rest.map((l): TCand => { const i = l[0] === right[0] ? 1 : 0; return [L(l), `${l[i].t} is ${up ? "more" : "less"} than ${right[i].t}.`]; })];
  return tq(level, form(rnd, `Which list goes from the ${up ? "least to the greatest" : "greatest to the least"}?`, `Which list is in order, the ${up ? "least" : "greatest"} first?`), L(right), cs, why);
};
/** the units of a list: three, or two where a system has no more */
const ORD: Record<"m" | "u", Record<Kind, Un[][]>> = { m: { L: [[ME, CE, MM], [KM, ME, CE]], V: [[LI, ML]], W: [[KG, GR], [GR, MG]] }, u: { L: [[YD, FT, IN]], V: [[GA, QT, CU], [QT, PT, CU], [PT, CU, FO], [GA, QT, PT]], W: [[LB, OZ], [TN, LB]] } };
const wOrd = (k: Kind): Gen => (rnd, level) => re(() => {
  const us = pick(rnd, ORD[sys()][k]), s = us[us.length - 1], b = us[0], f = b.v / s.v, base = int(rnd, 2, 9) * b.v, near = (u: Un) => { const q = u.v / s.v, st = q === 1 && f >= 1000 ? 50 : q === 1 && f >= 100 ? 5 : 1, n = Math.round((base * (0.75 + 0.5 * rnd())) / u.v / st) * st; return { t: B(n, u), v: n * u.v, n }; };
  if (f > 50_000) return undefined;
  const l = us.map((u, i) => (i ? near(u) : { t: B(base / b.v, b), v: base, n: base / b.v }));
  if (us.length === 2) { const w = pick(rnd, [-1, 0]) + base / b.v, r = f >= 1000 ? int(rnd, 1, 19) * 50 : int(rnd, 1, f - 1); if (w < 1) return undefined; l.push({ t: `${B(w, b)} ${B(r, s)}`, v: w * b.v + r * s.v, n: w + 0.5 }); }
  return l.some((a) => a.t.length > 11) ? undefined : ordQ(rnd, level, shuffled(rnd, l), s);
});
const wDiff = (k: Kind): Gen => (rnd, level) => {
  const p = pr(rnd, k, (p) => p.f >= 4 && p.b !== MI && p.b !== KM && p.b !== TN && p.b !== GR), [a, b] = two(rnd), n = int(rnd, 5, 20), st = p.f >= 1000 ? 50 : 1, c = int(rnd, 1, p.f / st - 1) * st, x = n * p.f + c, y = re(() => { const y = int(rnd, Math.ceil(((n - 3) * p.f) / st), Math.floor((x - 4) / st)) * st; return y % p.f ? y : undefined; }), of = k === "L" ? "ribbon" : k === "V" ? "lemonade" : "clay";
  return nq(level, `${a} has ${AA([n, p.b], [c, p.s])} of ${of}. ${b} has ${A(y, p.s)}. How many ${p.s.p} more does ${a} have?`, x - y, [[n * wf(p) + c - y, wfT(p)], [x - y - c, `Add the ${A(c, p.s)} of ${a} too.`], [x + y, "That adds the two; find how much more."], [x, `That is all of ${a}'s ${of}.`], [x - y + p.f, `That is 1 ${p.b.s} too much.`]], `${a} has ${cm(n)} ${X} ${cm(p.f)} + ${cm(c)} = ${cm(x)} ${p.s.p}. ${cm(x)} − ${cm(y)} = ${cm(x - y)}.`, st);
};

// ======================= fractions and decimals of a unit =======================
let FR = true; // set by fr() and dec()
/** a whole number, a fraction or mixed number in simplest form, or a decimal ("" when it needs more than 3 places) */
const N = (r: R): string => { if (FR) return S(r); const x = v(r), y = Math.round(x * 1000); return Math.abs(x * 1000 - y) > 1e-9 ? "" : `${cm(Math.floor(y / 1000))}${y % 1000 ? `.${String(y % 1000).padStart(3, "0").replace(/0+$/, "")}` : ""}`; };
/** "3/4 foot", "2 3/4 feet", "0.75 feet" */
const NA = (r: R, u: Un) => `${N(r)} ${v(r) === 1 || (FR && v(r) < 1) ? u.s : u.p}`;
const mode = (fr: boolean, g: Gen): Gen => (rnd, level) => { FR = fr; try { return g(rnd, level); } finally { FR = true; } };
const DEN: Record<number, number[]> = { 10: [2, 5, 10], 100: [2, 4, 5, 10, 20], 1000: [2, 4, 5, 8, 10], 12: [2, 3, 4, 6, 12], 3: [3], 36: [2, 3, 4, 6, 9, 12], 1760: [2, 4, 5, 8, 10], 5280: [2, 3, 4, 5, 8, 10], 4: [2, 4], 2: [2], 8: [2, 4, 8], 16: [2, 4, 8, 16], 32: [2, 4, 8], 2000: [2, 4, 5, 8, 10], 60: [2, 3, 4, 5, 6, 10, 12] };
const DDEN: Record<number, number[]> = { 12: [2, 4], 36: [2, 4], 1760: [2, 4, 5, 10], 5280: [2, 4, 5, 10], 4: [2, 4], 2: [2], 8: [2, 4, 8], 16: [2, 4, 8], 32: [2, 4, 8], 2000: [2, 4, 5, 10], 60: [2, 4, 5, 10] };
/** a part below 1 of the bigger unit that is a whole number of the smaller one */
const part = (rnd: Rnd, f: number): R => {
  if (!FR && f % 10 === 0 && !DDEN[f]) return re(() => { const t = f === 1000 ? int(rnd, 1, 199) * 5 : int(rnd, 1, f - 1); return [t, f] as R; });
  const n = pick(rnd, FR ? DEN[f] : DDEN[f]);
  return re(() => { const t = int(rnd, 1, n - 1); return gcd(t, n) === 1 ? [t, n] : undefined; });
};
/** pairs whose bigger unit has parts in this mode, and an amount w + part */
type Xa = { p: Pr; w: number; r: R; n: number; c: number; x: number };
const okP = (p: Pr) => p.f !== 7 && (FR || p.f !== 3);
const xa = (rnd: Rnd, p: Pr, lo = 1, hi = 9): Xa => { const w = int(rnd, lo, p.b === MI ? Math.min(hi, 4) : hi), [t, n] = part(rnd, p.f), c = (t * p.f) / n; return { p, w, r: [w * n + t, n], n: t, c, x: w * p.f + c }; };
const xk = (rnd: Rnd, k: Kind, lo = 1, hi = 9, ok: (p: Pr) => boolean = () => true) => xa(rnd, pr(rnd, k, (p) => okP(p) && ok(p)), lo, hi);
/** the digits after the point: 2.05 → 5, 2.5 → 5, 2.25 → 25 */
const tail = (r: R) => Number(N(r).split(".")[1] ?? 0);
const downWhy = ({ p, w, r, c, x }: Xa) => (FR ? `${w ? `${A(w, p.b)} is ${A(w * p.f, p.s)}, and ` : ""}${N([c, p.f])} of ${an(p.b)} is ${A(c, p.s)}${w ? `: ${cm(w * p.f)} + ${cm(c)} = ${cm(x)}` : ""}.` : `${one(p)}, so multiply: ${N(r)} ${X} ${cm(p.f)} = ${cm(x)}.`);
const upWhy = ({ p, w, r, c, x }: Xa) => (FR ? `${cm(p.f)} ${p.s.p} make 1 ${p.b.s}. ${w ? `Take out ${A(w, p.b)}: ${A(c, p.s)} ${c === 1 ? "is" : "are"} left, and that` : `${A(c, p.s)}`} is ${S([c, p.f])} of ${an(p.b)}.` : `${one(p)}, so divide: ${cm(x)} ${D} ${cm(p.f)} = ${N(r)}.`);
const downSlips = ({ p, w, r, n, c, x }: Xa): Cand[] => [
  ...(w ? [[w * p.f, `That leaves out the part after ${A(w, p.b)}.`] as Cand] : []),
  FR ? [w * p.f + n, `${N([c, p.f])} of ${an(p.b)} is ${A(c, p.s)}, not ${n}.`] : [w * p.f + tail(r), `0.${N(r).split(".")[1]} of ${an(p.b)} is ${A(c, p.s)}, not ${cm(tail(r))}.`],
  [v(r) * wf(p), wfT(p)], ...(!US && p.f >= 10 ? [[x * 10, "That is 10 times too many."], [x / 10, "That is 10 times too few."]] as Cand[] : []), [x + p.f, `That is 1 ${p.b.s} too much.`], [x - p.f, `That is 1 ${p.b.s} too little.`],
];
const xDown = (k: Kind): Gen => (rnd, level) => {
  const a = re(() => { const a = xk(rnd, k); return a.x >= 4 ? a : undefined; }), { p, r, x } = a;
  return nq(level, `${say(rnd, k, p, NA(r, p.b))} ${form(rnd, `How many ${p.s.p} is that?`, `What is that in ${p.s.p}?`)}`, x, downSlips(a), downWhy(a), p.f >= 100 ? 10 : 1);
};
/** number answers in this mode: fewer than three slips means other numbers */
const xq = (rnd: Rnd, level: Level, q: string, r: R, cands: [R, string][], why: string): Question | undefined => {
  const a = v(r), ok = cands.filter(([y], i) => v(y) > 0 && N(y) !== "" && Math.abs(v(y) - a) > 1e-9 && cands.findIndex(([z]) => Math.abs(v(z) - v(y)) < 1e-9) === i).map(([y, t]): TCand => [N(y), t]);
  if (ok.length < 3 || N(r) === "" || [N(r), ...ok.slice(0, 5).map(([o]) => o)].some((o) => Number(/\/([\d,]+)/.exec(o)?.[1].replace(",", "") ?? 1) > 100)) return undefined;
  return vq(level, q, N(r), [ok[0], ...shuffled(rnd, ok.slice(1, 5))], why);
};
/** the amount written as if the units were tens: 2 feet 6 inches → 2.6 */
const badTen = (w: number, c: number): R => (c < 10 ? [w * 10 + c, 10] : c < 100 ? [w * 100 + c, 100] : c < 1000 ? [w * 1000 + c, 1000] : [w * 10000 + c, 10000]);
const upSlips = ({ p, w, c, x }: Xa): [R, string][] => {
  const t = badTen(w, c);
  return [[t, `${A(c, p.s)} ${c === 1 ? "is" : "are"} not ${FR ? S([c, t[1]]) : `0.${c}`} of ${an(p.b)}: 1 ${p.b.s} has ${cm(p.f)} ${p.s.p}.`], ...(!US ? [[[x * 10, p.f], "That is 10 times too much."], [[x, p.f * 10], "That is 10 times too little."]] as [R, string][] : []), [[w, 1], `That leaves out the last ${A(c, p.s)}.`], [[w * p.f + p.f - c, p.f], `Use the ${p.s.p} left over, not the ${p.s.p} missing.`], [[x + p.f, p.f], `That is 1 ${p.b.s} too much.`], [[x, wf(p)], wfT(p)], [[x - p.f, p.f], `That is 1 ${p.b.s} too little.`]];
};
const xUp = (k: Kind): Gen => (rnd, level) => re(() => {
  const a = xk(rnd, k, !FR && !US ? 0 : 1);
  return xq(rnd, level, `${say(rnd, k, a.p, A(a.x, a.p.s))} ${form(rnd, `How many ${a.p.b.p} is that, written as a ${FR ? "mixed number" : "decimal"}?`, `Write it in ${a.p.b.p}, as a ${FR ? "mixed number" : "decimal"}.`)}`, a.r, upSlips(a), upWhy(a));
});
const xPart = (k: Kind): Gen => (rnd, level) => re(() => {
  const p = pr(rnd, k, (p) => p.f >= 4), [t, n] = part(rnd, p.f), c = (t * p.f) / n;
  return xq(rnd, level, form(rnd, `What fraction of ${an(p.b)} is ${A(c, p.s)}, in simplest form?`, `${A(c, p.s)} ${c === 1 ? "is" : "are"} a part of ${an(p.b)}. Which part, in simplest form?`), [t, n], [[[c, wf(p)], wfT(p)], [[p.f - c, p.f], `That is the part missing to 1 ${p.b.s}.`], [[1, n], t > 1 ? `That is ${A(p.f / n, p.s)} only.` : "Check the fraction again."], [[c, p.f * 2], `That is out of 2 ${p.b.p}.`], [[t, n + 1], `Simplify ${cm(c)}/${cm(p.f)}: divide the top and the bottom by the same number.`], [[t + 1, n + 1], "Adding 1 to the top and the bottom changes the fraction."]].filter(([y]) => v(y as R) < 1) as [R, string][], `1 ${p.b.s} has ${cm(p.f)} ${p.s.p}, so ${A(c, p.s)} ${c === 1 ? "is" : "are"} ${cm(c)}/${cm(p.f)} of ${an(p.b)}${gcd(c, p.f) > 1 ? `, or ${S([t, n])}` : ""}.`);
});
/** 2 3/4 feet = 2 feet 9 inches; 2.05 meters = 2 meters 5 centimeters */
const xMix = (k: Kind): Gen => (rnd, level) => re(() => {
  const a = xk(rnd, k, 2, 12, (p) => p.f >= 4 && p.b !== MI), { p, w, r, n, c, x } = a, d = r[1], o = (w: number, c: number, t: string): VC => [AA([w, p.b], [c, p.s]), w * p.f + c, t], T = `${N([c, p.f])} of ${an(p.b)} is ${A(c, p.s)}.`;
  const cs = (FR ? [o(w, n, `${n} is only the top number of the fraction.`), o(w, d, `${d} is only the bottom number of the fraction.`), o(w, p.f - c, "That is the part that is missing."), o(w + 1, c, `That is 1 ${p.b.s} too many.`), o(w, c * 2, "That counts the part twice."), o(c, w, `The ${p.b.p} come first.`)]
    : [...(tail(r) < 100 ? [o(w, tail(r), `The digits after the point are parts of ${an(p.b)}, not ${p.s.p}.`)] : []), ...(!US ? [o(w, c * 10, "That is 10 times too much after the point."), o(w, c / 10, "That is 10 times too little after the point.")] : []), o(w, p.f - c, "That is the part that is missing."), o(w + 1, c, `That is 1 ${p.b.s} too many.`), o(w, c * 2, "That counts the part twice.")]).filter(([, y]) => Number.isInteger(y) && y % p.f && Math.floor(y / p.f) < 100);
  return uq(rnd, level, `How do you write ${NA(r, p.b)} in ${p.b.p} and ${p.s.p}?`, o(w, c, "")[0], x, cs.filter(([, y], i) => y !== x && (i < 3 || y < (w + 2) * p.f)), T);
});
/** 2 feet 6 inches is 2.5 feet, not 2.6 */
const xJoin = (k: Kind): Gen => (rnd, level) => re(() => {
  const a = xk(rnd, k, 1, 12, (p) => p.f >= 4 && p.b !== MI && p.b !== KM), { p, w, r, c } = a;
  return xq(rnd, level, form(rnd, `How do you write ${AA([w, p.b], [c, p.s])} in ${p.b.p} only?`, `Which number of ${p.b.p} is the same as ${AA([w, p.b], [c, p.s])}?`), r, upSlips(a), `${A(c, p.s)} ${c === 1 ? "is" : "are"} ${N([c, p.f])} of ${an(p.b)}.`);
});
const xFix = (k: Kind): Gen => (rnd, level) => re(() => {
  const a = xk(rnd, k, 1, 12, (p) => p.f >= 4 && p.b !== MI && p.b !== KM), { p, w, r, c } = a, bad = badTen(w, c), b = FR ? `${w} ${c}/${bad[1] / 1}` : N(bad), n = who(rnd);
  if (Math.abs(v(bad) - v(r)) < 1e-9 || c >= (FR ? 100 : 1000)) return undefined;
  return xq(rnd, level, `${n} writes ${AA([w, p.b], [c, p.s])} as ${b} ${p.b.p}. That is wrong. What is the right number of ${p.b.p}?`, r, upSlips(a).slice(1).filter(([y]) => Math.abs(v(y) - v(bad)) > 1e-9), `1 ${p.b.s} has ${cm(p.f)} ${p.s.p}, not ${cm(bad[1])}, so ${A(c, p.s)} ${c === 1 ? "is" : "are"} ${N([c, p.f])} of ${an(p.b)}.`);
});
/** the point moves 1, 2 or 3 places */
const xMove = (k: Kind): Gen => (rnd, level) => {
  const p = pr(rnd, k), e = Math.round(Math.log10(p.f)), up = rnd() < 0.5, pc = (n: number, l: boolean) => `${pl(n, "place")} to the ${l ? "left" : "right"}`, [x, y] = up ? [p.s, p.b] : [p.b, p.s], e2 = e === 1 ? 2 : e - 1;
  return tq(level, form(rnd, `You change ${x.p} into ${y.p}. How does the decimal point move?`, `A number of ${x.p} becomes a number of ${y.p}. How does the decimal point move?`), pc(e, up), [[pc(e, !up), `That goes the other way: ${y.p} are ${up ? "bigger, so the number gets smaller" : "smaller, so the number gets bigger"}.`], [pc(e2, up), `That is for a factor of ${cm(10 ** e2)}.`], [pc(e2, !up), "The direction and the number of places are both wrong."]], `${one(p)}: ${up ? "divide" : "multiply"} by ${cm(p.f)}.`);
};
/** 0.35 kilometers = 35,000 centimeters: another unit, chosen among several */
const xEq = (k: Kind): Gen => (rnd, level) => re(() => {
  const ps = pairs(k).filter((p) => okP(p) && p.f !== 5280), p0 = pick(rnd, ps), low = ps.filter((p) => p.b === p0.b), { p, r, x } = xa(rnd, p0, US ? 1 : 0, US ? 9 : 12), fs = [...new Set([...low.map((q) => q.f), ...(US ? low.map(wf) : [10, 100, 1000, 10_000])])];
  const cs = shuffled(rnd, low.flatMap((q) => fs.filter((f) => f !== q.f).flatMap((f): VC[] => { const y: R = [r[0] * f, r[1]]; return N(y) === "" || v(y) * q.s.v < 1 ? [] : [[`${N(y)} ${q.s.p}`, v(y) * q.s.v, `1 ${q.b.s} is ${A(q.f, q.s)}, not ${cm(f)}.`]]; })));
  if (US) cs.push([A(x + p.f, p.s), (x + p.f) * p.s.v, `That is 1 ${p.b.s} too much.`], [A(p.f * Math.floor(v(r)), p.s), p.f * Math.floor(v(r)) * p.s.v, `That leaves out the part after ${A(Math.floor(v(r)), p.b)}.`], [`${cm(p.f * Math.floor(v(r)) + tail(r))} ${p.s.p}`, (p.f * Math.floor(v(r)) + tail(r)) * p.s.v, `0.${N(r).split(".")[1]} of ${an(p.b)} is ${A(x - p.f * Math.floor(v(r)), p.s)}, not ${cm(tail(r))}.`]);
  return x < 4 ? undefined : uq(rnd, level, form(rnd, `Which amount equals ${NA(r, p.b)}?`, `Which is another way to write ${NA(r, p.b)}?`), A(x, p.s), x * p.s.v, cs, `1 ${p.b.s} is ${A(p.f, p.s)}: ${N(r)} ${X} ${cm(p.f)} = ${cm(x)}.`);
});
const xOrd = (k: Kind): Gen => (rnd, level) => re(() => {
  const us = pick(rnd, ORD[sys()][k].filter(([b, m]) => okP({ f: b.v / m.v } as Pr) || !FR)), b = us[0], s = us[us.length - 1], cent = us.length > 2 ? us[1] : s, f = b.v / s.v;
  if (f > 50_000) return undefined;
  const one_ = (u: Un, lo: number, hi: number): Am => { const fs = u === s ? undefined : u.v / s.v, w = int(rnd, lo, hi); if (!fs || (!FR && fs === 3)) { const st = f >= 1000 ? 10 : 1, n = Math.max(1, Math.round((w + rnd()) * (u.v / s.v) / st) * st); return { t: B(n, u), v: n * u.v, n }; } const q = part(rnd, fs), r: R = [w * q[1] + q[0], q[1]]; return { t: B(N(r), u), v: v(r) * u.v, n: v(r) }; };
  const x = one_(b, 1, 6), g = (u: Un) => Math.floor(x.v / u.v), near = (u: Un) => one_(u, Math.max(1, Math.floor(g(u) * 0.8)), Math.max(2, Math.ceil(g(u) * 1.2))), y = cent === s ? one_(b, Math.max(1, Math.floor(x.n) - 1), Math.floor(x.n) + 1) : near(cent), sm = near(s);
  const l = [x, y, sm];
  return l.some((a) => a.t.length > 12) || l.reduce((n, a) => n + a.t.length, 4) > 31 || Math.max(...l.map((a) => a.v)) > 1.6 * Math.min(...l.map((a) => a.v)) ? undefined : ordQ(rnd, level, shuffled(rnd, l), s);
});

// ---- stories with a part of a unit ----
type Th = { o: string; os: string; of: string };
const th = (k: Kind, p: Pr): Th => (k === "L" ? { o: "bow", os: "bows", of: "ribbon" } : k === "V" ? (p.b === GA ? { o: "bucket", os: "buckets", of: "water" } : { o: "bowl", os: "bowls", of: "soup" }) : { o: "loaf", os: "loaves", of: "flour" });
const small_ = (p: Pr) => p.b !== MI && p.b !== KM && p.b !== TN && p.b !== GR && p.b !== CE && p.s !== MM;
const xTimes = (k: Kind): Gen => (rnd, level) => {
  const a = xk(rnd, k, 1, 3, small_), { p, w, r, c, x } = a, m = int(rnd, 3, 9), T = th(k, p);
  return nq(level, `Each ${T.o} takes ${NA(r, p.b)} of ${T.of}. How many ${p.s.p} of ${T.of} do ${m} ${T.os} take?`, m * x, [[x, `That is for 1 ${T.o} only.`], [m * w * p.f, `That leaves out the ${N([c, p.f])} of ${an(p.b)} for each ${T.o}.`], [m * w * p.f + c, `Every ${T.o} takes the extra ${A(c, p.s)}, not only one.`], [(m - 1) * x, `That is for ${m - 1} ${T.os}.`], [(m + 1) * x, `That is for ${m + 1} ${T.os}.`]], `${downWhy(a)} ${m} ${X} ${cm(x)} = ${cm(m * x)}.`, x >= 100 ? 10 : 1);
};
const xMake = (k: Kind): Gen => (rnd, level) => re(() => {
  const { p, w, r, c, x } = xk(rnd, k, 1, 9, small_), m = int(rnd, 3, 12), T = th(k, p), y = x / m;
  if (!Number.isInteger(y) || y < 2 || y >= p.f || (!US && y % 5)) return undefined;
  return xq(rnd, level, `Each ${T.o} takes ${A(y, p.s)} of ${T.of}. ${form(rnd, `How many ${p.b.p} of ${T.of} do ${m} ${T.os} take?`, `How much ${T.of} do ${m} ${T.os} take, in ${p.b.p}?`)}`, r, [...upSlips({ p, w, r, n: 0, c, x }), [[(m + 1) * y, p.f], `That is for ${m + 1} ${T.os}.`]], `${m} ${X} ${cm(y)} = ${cm(x)} ${p.s.p}. ${upWhy({ p, w, r, n: 0, c, x })}`);
});
const xLeft = (k: Kind): Gen => (rnd, level) => re(() => {
  const a = xk(rnd, k, 2, 9, small_), { p, w, r, x } = a, m = int(rnd, 2, 6), T = th(k, p), st = US ? 1 : 5, y = int(rnd, 2, Math.floor((x * 0.8) / m / st)) * st, n = who(rnd), L = x - m * y;
  if (L < 4 || y < 2) return undefined;
  return nq(level, `${n} has ${NA(r, p.b)} of ${T.of} and makes ${m} ${T.os} with ${A(y, p.s)} each. How many ${p.s.p} of ${T.of} are left?`, L, [[m * y, "That is what is used, not what is left."], [x - y, `That takes away 1 ${T.o} only.`], [w * p.f - m * y, `${n} has ${NA(r, p.b)}, not only ${w}.`], [x, `That is all the ${T.of} before.`], [Math.abs(w * p.f + tail(r) - m * y), `Change ${NA(r, p.b)} into ${p.s.p} again.`]], `${downWhy(a)} ${m} ${X} ${cm(y)} = ${cm(m * y)}, and ${cm(x)} − ${cm(m * y)} = ${cm(L)}.`, st);
});
const fr = (g: Gen) => mode(true, g), dc = (g: Gen) => mode(false, g);

// ======================= time (the same in both systems) =======================
const T_HM = P_(HR, MN, 1, 9), T_MS = P_(MN, SE, 1, 9);
const THING: [string, Pr][] = [["A bus trip takes", T_HM], ["A soccer camp lasts", T_HM], ["A flight takes", T_HM], ["Baking the bread takes", T_HM], ["A song lasts", T_MS], ["A race takes", T_MS], ["An ad for a movie lasts", T_MS]];
const tDown: Gen = (rnd, level) => {
  const [th, p] = pick(rnd, THING), a = xa(rnd, p, 1, p === T_MS ? 5 : 9);
  return nq(level, `${th} ${NA(a.r, p.b)}. How many ${p.s.p} is that?`, a.x, downSlips(a), downWhy(a), 5);
};
const tUp: Gen = (rnd, level) => re(() => {
  const [th, p] = pick(rnd, THING), a = xa(rnd, p, 1, p === T_MS ? 5 : 9);
  return xq(rnd, level, `${th} ${A(a.x, p.s)}. How many ${p.b.p} is that, written as a mixed number?`, a.r, upSlips(a), upWhy(a));
});
const tChain: Gen = (rnd, level) => {
  const [b, m, s] = pick(rnd, [[HR, MN, SE], [DY, HR, MN], [WK, DY, HR]]), f1 = b.v / m.v, f2 = m.v / s.v, n = int(rnd, 2, 9), x = n * f1 * f2;
  return nq(level, form(rnd, `How many ${s.p} are there in ${A(n, b)}?`, `A clock runs for ${A(n, b)}. How many ${s.p} is that?`), x, [[n * f1, `That is the number of ${m.p}; change them into ${s.p} too.`], [n * f2, `Change the ${b.p} into ${m.p} first: 1 ${b.s} is ${f1} ${m.p}.`], [n * f1 * (f2 === 24 ? 12 : 100), `1 ${m.s} is ${f2} ${s.p}, not ${f2 === 24 ? 12 : 100}.`], [(n + 1) * f1 * f2, `That is for ${n + 1} ${b.p}.`], [(n - 1) * f1 * f2, `That is for ${A(n - 1, b)}.`]], `${A(n, b)} is ${A(n * f1, m)}, and ${cm(n * f1)} ${X} ${f2} = ${cm(x)}.`, f2);
};
/** 2.4 hours is 2 hours 24 minutes */
const tTenth: Gen = (rnd, level) => mode(false, (rnd, level) => re(() => {
  const p = pick(rnd, [T_HM, T_MS]), t = int(rnd, 1, 9), w = int(rnd, 1, 9), c = t * 6, r: R = [w * 10 + t, 10], o = (w: number, c: number, s: string): VC => [AA([w, p.b], [c, p.s]), w * 60 + c, s];
  return uq(rnd, level, form(rnd, `How long is ${NA(r, p.b)}, in ${p.b.p} and ${p.s.p}?`, `A stopwatch app shows ${NA(r, p.b)}. What is that in ${p.b.p} and ${p.s.p}?`), o(w, c, "")[0], w * 60 + c, [...(t < 6 ? [o(w, t * 10, `0.${t} of ${an(p.b)} is ${t} tenths of 60 ${p.s.p}, not of 100.`)] : []), o(w, t, `0.${t} is ${t} tenths of ${an(p.b)}, not ${A(t, p.s)}.`), ...(c !== 30 ? [o(w, 60 - c, `That is what is missing to the next ${p.b.s}.`)] : []), o(w + 1, c, `That is 1 ${p.b.s} too much.`), o(w, 10 + t, `0.${t} of ${an(p.b)} is ${t} ${X} 6 ${p.s.p}.`)], `One tenth of ${an(p.b)} is 6 ${p.s.p}, so 0.${t} is ${t} ${X} 6 = ${c} ${p.s.p}.`);
}))(rnd, level);
const tTri: Gen = (rnd, level) => re(() => {
  const [b, m, s] = pick(rnd, [[HR, MN, SE], [DY, HR, MN]]), f1 = b.v / m.v, f2 = 60, a = int(rnd, 1, 4), c = int(rnd, 1, f1 - 1), d = int(rnd, 1, 59), V = (a: number, c: number, d: number) => (a * f1 + c) * f2 + d, x = V(a, c, d), ab = (n: number, u: Un) => `${n} ${u === DY ? (n === 1 ? "day" : "days") : u.ab}`, o = (a: number, c: number, d: number, t: string): VC => [`${ab(a, b)} ${ab(c, m)} ${ab(d, s)}`, a > 0 && c > 0 && c < f1 && d > 0 && d < 60 ? V(a, c, d) : -1, t];
  return uq(rnd, level, `Write ${A(x, s)} in ${b.p}, ${m.p}, and ${s.p}.`, o(a, c, d, "")[0], x, [o(a, d, c, `The ${m.p} and the ${s.p} are swapped.`), o(a + 1, c, d, `That is 1 ${b.s} too many.`), o(a, c - 1, d, `That is 1 ${m.s} too few.`), o(a, c + 1, d, `That is 1 ${m.s} too many.`), o(a, c, 60 - d, `Those are the ${s.p} missing to the next ${m.s}.`)], `${A(a, b)} is ${A(a * f1 * f2, s)}, and ${A(x - a * f1 * f2, s)} are left: ${AA([c, m], [d, s])}.`);
});
const tOrd: Gen = (rnd, level) => re(() => {
  const h: R = pick(rnd, [[3, 2], [5, 2], [5, 4], [7, 4], [9, 4], [4, 3], [5, 3], [7, 3], [7, 2]]), m = Math.round((v(h) * 60 * (0.8 + 0.4 * rnd())) / 5) * 5, s = Math.round((v(h) * 36 * (0.8 + 0.4 * rnd()))) * 100;
  if (s % 60 && rnd() < 0.5) return undefined;
  return ordQ(rnd, level, shuffled(rnd, [{ t: B(S(h), HR), v: v(h) * 3600, n: v(h) }, { t: B(m, MN), v: m * 60, n: m }, { t: B(s, SE), v: s, n: s }]), SE);
});
const tDiff: Gen = (rnd, level) => re(() => {
  const [p, q] = two(rnd), a = xa(rnd, T_HM, 2, 6), y = int(rnd, 12, 70) * 5, d = Math.abs(a.x - y), more = a.x > y;
  if (d < 10 || d > 150 || y % 60 === 0) return undefined;
  return nq(level, `${p}'s hike takes ${NA(a.r, HR)}. ${q}'s hike takes ${A(y, MN)}. How many minutes ${more ? "longer" : "shorter"} is ${p}'s hike?`, d, [[Math.abs(v(a.r) * 100 - y), "1 hour is 60 minutes, not 100."], [Math.abs(a.w * 60 - y), `${p}'s hike takes ${NA(a.r, HR)}, not only ${a.w}.`], [a.x + y, "That adds the two times; subtract."], [a.x, `That is ${p}'s hike in minutes.`], [Math.abs(a.w * 60 + a.n - y), `Change ${NA(a.r, HR)} into minutes again.`]], `${downWhy(a)} ${cm(Math.max(a.x, y))} − ${cm(Math.min(a.x, y))} = ${d}.`, 5);
});
const tPrac: Gen = (rnd, level) => {
  const [m, d, w] = re((): number[] | undefined => { const m = pick(rnd, [20, 25, 30, 35, 40, 45, 50]), d = int(rnd, 3, 6), w = int(rnd, 2, 8), x = m * d * w; return x % 60 === 0 && x >= 240 && x / 60 !== d * w ? [m, d, w] : undefined; }), x = m * d * w, n = who(rnd);
  return nq(level, form(rnd, `${n} practices the violin ${m} minutes a day, ${d} days a week. How many hours is that in ${w} weeks?`, `${n} swims for ${m} minutes on ${d} days of each week. How many hours does ${n} swim in ${w} weeks?`), x / 60, [[x, "That is the time in minutes; change it into hours."], [(m * 7 * w) / 60, `It is ${d} days a week, not 7.`], [(m * d) / 60, "That is for 1 week only."], [x / 100, "1 hour is 60 minutes, not 100."], [d * w, "That is the number of days."]], `${m} ${X} ${d} ${X} ${w} = ${cm(x)} minutes, and ${cm(x)} ${D} 60 = ${x / 60}.`);
};
const tMach: Gen = (rnd, level) => {
  const s = pick(rnd, [5, 6, 10, 12, 15, 20, 30]), a = xa(rnd, T_HM, 1, 4), x = (a.x * 60) / s, [o, vb] = pick(rnd, [["bottle", "fills"], ["box", "packs"], ["jar", "closes"]]);
  return nq(level, `A machine ${vb} one ${o} every ${s} seconds. How many ${o === "box" ? "boxes" : `${o}s`} does it ${vb.slice(0, -1)} in ${NA(a.r, HR)}?`, x, [[60 / s, "That is for 1 minute only."], [3600 / s, "That is for 1 hour only."], [a.x * s, `Divide the seconds by ${s}; do not multiply the minutes by ${s}.`], [a.x, "That is the number of minutes."], [(a.w * 3600) / s, `That leaves out the part after ${A(a.w, HR)}.`]], `${downWhy(a)} In 1 minute it does ${60 / s === 1 ? "1" : `60 ${D} ${s} = ${60 / s}`}, and ${cm(a.x)} ${X} ${60 / s} = ${cm(x)}.`, 10);
};

// ======================= stories with more steps =======================
const t = <Y,>(m: Y, us: Y): Y => (US ? us : m);
const usd = (n: number) => `$${cm(n)}`;
/** dollars: whole amounts, their slips in dollars too */
const dq = (rnd: Rnd, level: Level, q: string, a: number, cands: Cand[], why: string) => {
  const ok = cands.filter(([x], i) => x > 0 && Number.isInteger(x) && x !== a && cands.findIndex(([y]) => y === x) === i).map(([x, t]): TCand => [usd(x), t]);
  return ok.length < 3 ? undefined : tq(level, q, usd(a), [ok[0], ...shuffled(rnd, ok.slice(1))], why);
};
const aCost: Gen = (rnd, level) => re(() => {
  const [b, s] = t([KG, GR], [LB, OZ]), f = b.v / s.v, q = int(rnd, 5, 19), x = (q * f) / 4, c = int(rnd, 1, 6) * 4, w = Math.floor(q / 4), n = who(rnd), of = pick(rnd, ["cheese", "nuts", "tea", "honey", "chocolate"]);
  if (q % 4 === 0) return undefined;
  return dq(rnd, level, `${n} buys ${A(x, s)} of ${of}. The price is ${usd(c)} for each ${b.s}. How much does ${n} pay?`, (c * q) / 4, [[c * w, `That pays for ${A(w, b)} only.`], [c * (w + 1), `That pays for ${A(w + 1, b)}.`], [c * q, `That pays ${usd(c)} for each fourth of ${an(b)}.`], [c, `That is the price of 1 ${b.s}.`], [(c * q) / 4 + c, `That is 1 ${b.s} too many.`]], `${A(x, s)} is ${S([q, 4])} ${b.p}, and ${S([q, 4])} ${X} ${c} = ${(c * q) / 4}.`);
});
const aLaps: Gen = (rnd, level) => {
  const [b, s] = t([KM, ME], [MI, YD]), f = b.v / s.v, [x, l, d] = re((): number[] | undefined => { const x = pick(rnd, t([200, 250, 400, 500, 750, 800], [220, 440, 880, 1320])), l = int(rnd, 2, 8), d = int(rnd, 3, 7), T = x * l * d; return T % f === 0 && T / f >= 4 ? [x, l, d] : undefined; }), T = x * l * d, n = who(rnd);
  return nq(level, `One lap around a park is ${A(x, s)}. ${n} runs ${l} laps a day for ${d} days. How many ${b.p} does ${n} run?`, T / f, [[T, `That is in ${s.p}; change it into ${b.p}.`], [(x * d) / f, "That counts 1 lap a day only."], [(x * l) / f, "That is for 1 day only."], [l * d, "That is the number of laps."], [(T / f) * 2, "That is twice as far."], [(x * (l + d)) / f, `Multiply ${l} laps by ${d} days; do not add.`]], `${cm(x)} ${X} ${l} ${X} ${d} = ${cm(T)} ${s.p}, and ${cm(T)} ${D} ${cm(f)} = ${T / f}.`);
};
const aPunch: Gen = (rnd, level) => {
  const n = who(rnd);
  const [q0, x, e, n1, parts, slip] = re((): [string, number, number, number, string, Cand[]] | undefined => {
    const a = int(rnd, 1, 4), k = int(rnd, 6, 18);
    if (US) { const b = int(rnd, 1, 5), c = int(rnd, 2, 7), e = pick(rnd, [2, 3]), T = 4 * a + 2 * b + c; return T === e * k ? [`${A(a, QT)} of juice, ${A(b, PT)} of water, and ${A(c, CU)} of lemonade`, T, e, k, `${4 * a} + ${2 * b} + ${c}`, [[(a + b + c) / e, "That adds the numbers without changing the units."], [(T - 2 * b) / e, `That leaves out the ${A(b, PT)} of water.`], [(T - 4 * a) / e, `That leaves out the ${A(a, QT)} of juice.`]]] : undefined; }
    const b = int(rnd, 5, 19) * 50, e = pick(rnd, [200, 250, 300, 500]), c = e * k - a * 1000 - b; return c >= 100 && c <= 950 && c !== b ? [`${A(a, LI)} of juice, ${A(b, ML)} of water, and ${A(c, ML)} of lemonade`, e * k, e, k, `${cm(a * 1000)} + ${b} + ${c}`, [[(b + c) / e, `That leaves out the ${A(a, LI)} of juice.`], [(a * 100 + b + c) / e, "1 liter is 1,000 milliliters, not 100."]]] : undefined;
  }), s = t(ML, CU);
  return nq(level, `${n} mixes ${q0}. How many bottles of ${A(e, s)} can ${n} fill?`, n1, [...slip, [x, `That is the number of ${s.p}; share it into bottles.`], [n1 + 1, "There is not enough for one more bottle."], [n1 - 1, "There is enough for one more bottle."]], `In ${s.p}: ${parts} = ${cm(x)}. Then ${cm(x)} ${D} ${e} = ${n1}.`);
};
const aBows: Gen = (rnd, level) => {
  const [b, s] = t([ME, CE], [YD, IN]), f = b.v / s.v, [x, k1, k2] = re((): number[] | undefined => { const x = pick(rnd, t([25, 35, 45, 60, 75, 80, 90], [9, 12, 15, 18, 27, 30, 45])), k1 = int(rnd, 4, 16), k2 = int(rnd, 3, 15), T = x * (k1 + k2); return k1 !== k2 && T % f === 0 && T / f >= 4 ? [x, k1, k2] : undefined; }), k = k1 + k2, T = x * k, n = who(rnd);
  return nq(level, `${n} makes ${k1} red bows and ${k2} blue bows. Each bow takes ${A(x, s)} of ribbon. How many ${b.p} of ribbon does ${n} need?`, T / f, [[T, `That is in ${s.p}; change it into ${b.p}.`], [T / t(10, 12), t("1 meter is 100 centimeters, not 10.", "That is in feet; 1 yard is 36 inches.")], [(x * k1) / f, "That is for the red bows only."], [(x * k2) / f, "That is for the blue bows only."], [k, "That is the number of bows."]], `${k1} + ${k2} = ${k} bows, ${k} ${X} ${x} = ${cm(T)} ${s.p}, and ${cm(T)} ${D} ${f} = ${T / f}.`);
};
const aFence: Gen = (rnd, level) => {
  const [b, s] = t([ME, CE], [FT, IN]), f = b.v / s.v, [l, w, e] = re((): number[] | undefined => { const e = pick(rnd, t([40, 50, 80, 150], [18, 24, 30, 48])), l = int(rnd, 8, 30), w = int(rnd, 5, 20); return w < l && (l * f) % e === 0 && (w * f) % e === 0 ? [l, w, e] : undefined; }), P = 2 * (l + w), n = (P * f) / e;
  return nq(level, `A garden is a rectangle ${A(l, b)} long and ${A(w, b)} wide. A fence of panels, each ${A(e, s)} wide, goes all around it. How many panels are needed?`, n, [[n / 2, "That is for one long and one short side; there are two of each."], [(l * f) / e, "That is for one long side only."], [P, `That is the distance around in ${b.p}.`], [(l * w * f) / e, "That uses the area; the fence goes around."], [n + 4, "The panels meet at the corners; do not add more."]], `Around: 2 ${X} (${l} + ${w}) = ${P} ${b.p}, or ${cm(P * f)} ${s.p}. ${cm(P * f)} ${D} ${e} = ${n}.`);
};
const aLoad: Gen = (rnd, level) => {
  const [b, s] = t([KG, GR], [TN, LB]), f = b.v / s.v, [T, k1, x1, k2, x2] = re((): number[] | undefined => { const T = US ? int(rnd, 2, 4) : int(rnd, 20, 50), k1 = int(rnd, 12, 40), k2 = int(rnd, 10, 30), x1 = US ? int(rnd, 25, 60) : int(rnd, 6, 18) * 50, x2 = US ? int(rnd, 20, 50) : int(rnd, 5, 15) * 50, L = T * f - k1 * x1 - k2 * x2; return x1 !== x2 && L >= 100 && L < T * f * 0.4 ? [T, k1, x1, k2, x2] : undefined; }), [p1, p2] = [k1 * x1, k2 * x2], L = T * f - p1 - p2;
  return nq(level, `A ${t("cart", "truck")} can carry ${A(T, b)}. On it are ${k1} boxes of ${A(x1, s)} each and ${k2} bags of ${A(x2, s)} each. How many more ${s.p} can it carry?`, L, [[p1 + p2, "That is what is on it already."], [T * f - p1, "That leaves out the bags."], [T * f - p2, "That leaves out the boxes."], [T * f - x1 - x2, "That takes away 1 box and 1 bag only."], [T * wf({ f } as Pr) - p1 - p2, `1 ${b.s} is ${cm(f)} ${s.p}, not ${cm(wf({ f } as Pr))}.`]], `${cm(k1)} ${X} ${x1} = ${cm(p1)} and ${k2} ${X} ${x2} = ${cm(p2)}. ${cm(T * f)} − ${cm(p1)} − ${cm(p2)} = ${cm(L)}.`, 10);
};
const bDrink: Gen = (rnd, level) => {
  const [b, s] = t([LI, ML], [QT, FO]), f = b.v / s.v, [g, k, d] = re((): number[] | undefined => { const g = pick(rnd, t([200, 250, 300, 350, 400], [8, 12, 16])), k = int(rnd, 3, 8), d = int(rnd, 4, 14), T = g * k * d; return T % f === 0 && T / f >= 4 && k !== d ? [g, k, d] : undefined; }), T = g * k * d, n = who(rnd);
  return nq(level, `${n} drinks ${k} glasses of water a day. Each glass holds ${A(g, s)}. How many ${b.p} of water does ${n} drink in ${d} days?`, T / f, [[T, `That is in ${s.p}; change it into ${b.p}.`], [T / t(100, 16), t("1 liter is 1,000 milliliters, not 100.", "That is in pints; 1 quart is 32 fluid ounces.")], [(g * k) / f, "That is for 1 day only."], [(g * d) / f, "That counts 1 glass a day only."], [k * d, "That is the number of glasses."]], `${k} ${X} ${d} = ${k * d} glasses, ${k * d} ${X} ${g} = ${cm(T)} ${s.p}, and ${cm(T)} ${D} ${cm(f)} = ${T / f}.`);
};
const bBooks: Gen = (rnd, level) => {
  const [b, s] = t([CE, MM], [FT, IN]), f = b.v / s.v, [x, l, k] = re((): number[] | undefined => { const x = pick(rnd, t([15, 16, 18, 24, 25, 32, 35], [2, 3, 4])), l = US ? int(rnd, 2, 6) : int(rnd, 5, 12) * 10 + pick(rnd, [0, 2, 4, 5, 6, 8]), k = int(rnd, 3, 8); return (l * f) % x === 0 && (l * f) / x >= 8 ? [x, l, k] : undefined; }), q = (l * f) / x;
  return nq(level, `Books ${A(x, s)} thick stand side by side on a shelf ${A(l, b)} long. How many books fill ${k} such shelves?`, q * k, [[q, "That is for 1 shelf only."], [q + k, `Each of the ${k} shelves holds ${q} books: multiply.`], [(l * k) / x, `Change the ${b.p} into ${s.p} first.`], [q * (k - 1), `That is for ${k - 1} shelves.`], [q * (k + 1), `That is for ${k + 1} shelves.`]], `A shelf is ${cm(l * f)} ${s.p} long: ${cm(l * f)} ${D} ${x} = ${q} books. ${q} ${X} ${k} = ${q * k}.`);
};
const bTap: Gen = (rnd, level) => {
  const [b, s] = t([LI, ML], [GA, QT]), f = b.v / s.v, [g, l, k] = re((): number[] | undefined => { const g = pick(rnd, t([125, 200, 250, 400, 500], [2, 3, 5, 6])), l = int(rnd, 6, 25), k = int(rnd, 2, 6); return (l * f) % g === 0 ? [g, l, k] : undefined; }), T = l * k * f;
  return nq(level, `${A(g, s)} of water flow out of a hose each second. ${form(rnd, `How many seconds does it take to fill ${k} tubs of ${A(l, b)} each?`, `${k} tubs hold ${A(l, b)} each. How many seconds does it take to fill them all?`)}`, T / g, [[(l * f) / g, "That fills 1 tub only."], [l * k, `That is the number of ${b.p}.`], [T, `That is the number of ${s.p}.`], [(l * k * wf({ f } as Pr)) / g, `1 ${b.s} is ${A(f, s)}, not ${wf({ f } as Pr)}.`], [T / g + k, "That adds the tubs again."]], `${k} ${X} ${l} = ${k * l} ${b.p}, or ${cm(T)} ${s.p}. ${cm(T)} ${D} ${g} = ${cm(T / g)}.`);
};
const bCook: Gen = (rnd, level) => {
  const [b, s] = t([KG, GR], [LB, OZ]), f = b.v / s.v, [x, e, j] = re((): number[] | undefined => { const x = pick(rnd, t([250, 300, 350, 400, 450, 600, 750], [6, 10, 12, 14, 18, 20])), e = pick(rnd, [4, 5, 6, 8]), j = int(rnd, 5, 20); return (x * j) % f === 0 && (x * j) / f >= 4 ? [x, e, j] : undefined; }), T = x * j, of = pick(rnd, ["pasta", "rice", "beans", "potatoes"]);
  return nq(level, `A recipe for ${e} people takes ${A(x, s)} of ${of}. A camp cooks it for ${e * j} people. How many ${b.p} of ${of} does the camp need?`, T / f, [[T, `That is in ${s.p}; change it into ${b.p}.`], [(T * e) / f, `${cm(x)} ${s.p} is for ${e} people, not for 1.`], [j, `That is how many times the recipe is made.`], [T / wf({ f } as Pr), `1 ${b.s} is ${cm(f)} ${s.p}, not ${wf({ f } as Pr)}.`], [T / f + 1, `That is 1 ${b.s} too much.`]], `${e * j} ${D} ${e} = ${j} recipes, ${j} ${X} ${x} = ${cm(T)} ${s.p}, and ${cm(T)} ${D} ${cm(f)} = ${T / f}.`);
};
const bShops: Gen = (rnd, level) => re(() => {
  const [b, s] = t([KG, GR], [LB, OZ]), f = b.v / s.v, m = pick(rnd, [2, 4]), pa = int(rnd, 2, 6), pb = int(rnd, 6, 40), N_ = int(rnd, 2, 5) * 2, ca = N_ * m * pa, cb = (N_ / 2) * pb, d = Math.abs(ca - cb), n = who(rnd), of = pick(rnd, ["rice", "oats", "flour", "sugar"]);
  if (d < 2 || d > 0.4 * ca) return undefined;
  return dq(rnd, level, `Shop A sells ${of} at ${usd(pa)} for ${A(f / m, s)}. Shop B sells ${A(2, b)} for ${usd(pb)}. ${n} needs ${A(N_, b)}. How much does ${n} save in the cheaper shop?`, d, [[Math.abs(2 * m * pa - pb), `That is for ${A(2, b)} only.`], [Math.min(ca, cb), "That is what the cheaper shop asks."], [Math.max(ca, cb), "That is what the other shop asks."], [Math.abs(pa - pb), `The prices are for different amounts of ${of}.`], [d + pa, "Work out both prices again."]], `Shop A: ${N_ * m} ${X} ${pa} = ${ca} dollars. Shop B: ${N_ / 2} ${X} ${pb} = ${cb} dollars. ${Math.max(ca, cb)} − ${Math.min(ca, cb)} = ${d}.`);
});
const bBoard: Gen = (rnd, level) => {
  const [b, s] = t([ME, CE], [FT, IN]), f = b.v / s.v, [T, k, x, m] = re((): number[] | undefined => { const T = int(rnd, t(2, 6), t(6, 20)), k = int(rnd, 2, 6), x = int(rnd, t(3, 9), t(18, 30)) * t(5, 1), m = int(rnd, 3, 8), L = T * f - k * x; return L > 0 && L % m === 0 && L / m >= t(12, 5) && L / m < x && m !== k ? [T, k, x, m] : undefined; }), L = T * f - k * x, n = who(rnd);
  return nq(level, `A board is ${A(T, b)} long. ${n} cuts off ${k} shelves of ${A(x, s)} each and then cuts the rest into ${m} equal blocks. How many ${s.p} long is each block?`, L / m, [[L, `That is the whole rest; it is cut into ${m} blocks.`], [(T * f - x) / m, "That takes away 1 shelf only."], [(T * f) / m, "That forgets the shelves."], [k * x, "That is the length of all the shelves."], [L / m + m, `Share the rest among ${m} blocks again.`]], `${cm(T * f)} − ${k} ${X} ${x} = ${cm(L)} ${s.p} are left, and ${cm(L)} ${D} ${m} = ${L / m}.`);
};
const bLamps: Gen = (rnd, level) => {
  const [b, s] = t([ME, CE], [YD, IN]), f = b.v / s.v, [l, e] = re((): number[] | undefined => { const l = int(rnd, 6, 40), e = pick(rnd, t([40, 75, 80, 125, 150, 250], [24, 27, 45, 48, 54, 60])); return (l * f) % e === 0 && (l * f) / e >= 5 ? [l, e] : undefined; }), q = (l * f) / e;
  return nq(level, `A path is ${A(l, b)} long. Lamps stand along it, ${A(e, s)} apart, with one lamp at each end. How many lamps are there?`, q + 1, [[q, "That counts the spaces; there is one more lamp than spaces."], [q - 1, "That leaves out the lamps at both ends."], [q + 2, "That is one lamp too many."], [2 * (q + 1), "The lamps stand on one line only."], [l, `That is the length in ${b.p}.`]], `${cm(l * f)} ${D} ${e} = ${q} spaces, and one lamp more than spaces: ${q} + 1 = ${q + 1}.`);
};

// ---- precise answers ----
const prK = (rnd: Rnd): [Pr, Kind] => pick(rnd, [t(P_(ME, CE, 0, 0), P_(FT, IN, 0, 0)), t(P_(LI, ML, 0, 0), P_(QT, FO, 0, 0)), t(P_(KG, GR, 0, 0), P_(LB, OZ, 0, 0))].map((p, i): [Pr, Kind] => [p, (["L", "V", "W"] as Kind[])[i]]));
const cMean: Gen = (rnd, level) => {
  const [p, k] = prK(rnd), [n, x] = re((): number[] | undefined => { const n = int(rnd, 4, 16), x = US ? int(rnd, 3, 28) : int(rnd, 3, 19) * (p.f / 20), y = (n * x) / p.f; return Number.isInteger(y) && y >= 2 && y !== n && x !== p.f && x !== y && x !== n ? [n, x] : undefined; }), T = n * x, y = T / p.f, w = who(rnd), th = k === "L" ? "ribbons" : k === "V" ? "bottles" : "bags", last = rnd() < 0.6;
  const o = [`${cap(p.b.p)} in all ${n} ${th}`, `${cap(p.s.p)} in all ${n} ${th}`, `${cap(p.b.p)} in 1 ${th.slice(0, -1)}`, `${cap(p.s.p)} in 1 ${th.slice(0, -1)}`], a = last ? 0 : 1, z = last ? y : T;
  return tq(level, `For ${n} ${th} of ${A(x, p.s)} each, ${w} writes ${n} ${X} ${cm(x)} = ${cm(T)} and ${cm(T)} ${D} ${cm(p.f)} = ${y}. What does the ${cm(z)} stand for?`, o[a], [0, 1, 2, 3].filter((i) => i !== a).map((i): TCand => [o[i], [`Those are ${y}, not ${cm(z)}.`, `Those are ${cm(T)}, not ${cm(z)}.`, `The ${cm(z)} is for all the ${th} together.`, `Those are ${cm(x)}, not ${cm(z)}.`][i]]), `${cm(T)} is the number of ${p.s.p} in all; dividing by ${cm(p.f)} makes ${p.b.p}.`);
};
const cPipe: Gen = (rnd, level) => re(() => {
  const [p, k] = prK(rnd), st = p.f >= 1000 ? 50 : p.f === 100 ? 5 : 1, m = int(rnd, 3, 8), a = int(rnd, 1, 4), c = int(rnd, 1, p.f / st - 1) * st, x = m * (a * p.f + c), [w, r] = [Math.floor(x / p.f), x % p.f];
  if (!r || m * c <= p.f) return undefined;
  const o = (w: number, r: number, t: string): VC => [AA([w, p.b], [r, p.s]), r > 0 && r < p.f ? w * p.f + r : -1, t], tn = m * v(badTen(a, c)), tr = Math.round((tn - Math.floor(tn)) * badTen(0, c)[1]);
  return uq(rnd, level, `${k === "L" ? `${who(rnd)} joins ${m} pipes, each ${AA([a, p.b], [c, p.s])} long. How long are they` : k === "V" ? `${who(rnd)} fills ${m} jugs with ${AA([a, p.b], [c, p.s])} of water each. How much water is that` : `${who(rnd)} packs ${m} bags of ${AA([a, p.b], [c, p.s])} each. How ${US ? "much do they weigh" : "great is their mass"}`} in all, in ${p.b.p} and ${p.s.p}?`, o(w, r, "")[0], x, [o(Math.floor(tn), tr, `There are ${cm(p.f)} ${p.s.p} in 1 ${p.b.s}, not ${cm(badTen(0, c)[1])}.`), o(m * a, r, `The ${p.s.p} together make more ${p.b.p}: add them.`), o(m * a, c, `Take the ${A(c, p.s)} ${m} times too.`), o(w + 1, r, `That is 1 ${p.b.s} too much.`), o(w - 1, r, `That is 1 ${p.b.s} too little.`)], `${m} ${X} ${a} = ${m * a} ${p.b.p} and ${m} ${X} ${c} = ${cm(m * c)} ${p.s.p}. ${A(m * c, p.s)} is ${AA([Math.floor((m * c) / p.f), p.b], [r, p.s])}.`);
});
const cFit: Gen = (rnd, level) => re(() => {
  const [b, s] = t([ME, CE], [FT, IN]), f = b.v / s.v, a = int(rnd, 2, 8), c = int(rnd, 1, f - 1), e = int(rnd, t(18, 7), t(65, 20)), x = a * f + c, [q, r] = [Math.floor(x / e), x % e];
  if (q < 4 || q > 20 || r < 1 || r * 2 === e || q === r) return undefined;
  const o = (q: number, r: number, t: string): VC => [`${q} boxes, ${A(r, s)} left`, r > 0 && q > 1 ? q * 1000 + r : -1, t], bad = a * wf({ f } as Pr) + c;
  return uq(rnd, level, `A shelf is ${AA([a, b], [c, s])} long. Boxes ${A(e, s)} wide stand on it side by side. How many boxes fit, and how much room is left?`, o(q, r, "")[0], q * 1000 + r, [o(q + 1, e - r, `${q + 1} boxes are ${A((q + 1) * e, s)} wide: too much.`), o(q - 1, r + e, "There is still room for one more box."), o(Math.floor(bad / e), bad % e, `1 ${b.s} is ${A(f, s)}, not ${wf({ f } as Pr)}.`), o(q, e - r, "That is what is missing for one more box."), o(Math.floor((a * f) / e), (a * f) % e, `The shelf is ${A(c, s)} longer.`)], `The shelf is ${cm(x)} ${s.p} long. ${q} ${X} ${e} = ${cm(q * e)}, and ${cm(x)} − ${cm(q * e)} = ${r}.`);
});
const cBuy: Gen = (rnd, level) => {
  const [p, k] = prK(rnd), [T, x] = re((): number[] | undefined => { const T = int(rnd, 3, 15), x = US ? (p.f === 12 ? int(rnd, 7, 11) : pick(rnd, [5, 6, 7, 9, 10, 11, 12, 14])) : pick(rnd, [30, 35, 40, 45, 60, 65, 70, 75, 80]) * (p.f / 100), n = (T * p.f) / x; return n > 4 && n % 1 ? [T, x] : undefined; }), q = Math.floor((T * p.f) / x), [o, of] = k === "L" ? ["roll", "tape"] : k === "V" ? ["carton", "milk"] : ["bag", "rice"];
  return nq(level, `A camp needs ${A(T, p.b)} of ${of}. ${cap(of)} is sold in ${o}s of ${A(x, p.s)}. How many ${o}s must the camp buy to have enough?`, q + 1, [[q, `${q} ${o}s have ${cm(q * x)} ${p.s.p}: not enough.`], [q + 2, `${q + 1} ${o}s are enough.`], [T * p.f, `That is the number of ${p.s.p}.`], [T, `That is the number of ${p.b.p}; a ${o} is not 1 ${p.b.s}.`], [q - 1, `${q - 1} ${o}s have ${cm((q - 1) * x)} ${p.s.p}: not enough.`]], `The camp needs ${cm(T * p.f)} ${p.s.p}. ${q} ${X} ${cm(x)} = ${cm(q * x)} is too little, and ${q + 1} ${X} ${cm(x)} = ${cm((q + 1) * x)} is enough.`);
};
const cLine: Gen = (rnd, level) => re(() => {
  const [p] = prK(rnd), a = int(rnd, 2, 6), c = US ? int(rnd, 1, p.f - 1) : int(rnd, 1, 19) * (p.f / 20), m = int(rnd, 3, 8), bad = int(rnd, 0, 3), w = who(rnd), F = bad === 1 ? wf(p) : p.f, y1 = a * F, y2 = bad === 2 ? y1 - c : y1 + c, y3 = bad === 3 ? y2 + m : y2 * m;
  if (y2 < 2 || c === m || a === m) return undefined;
  const o = ["There is no mistake", "Line 1", "Line 2", "Line 3"], L = [`${a} ${X} ${cm(F)} = ${cm(y1)}`, `${cm(y1)} ${bad === 2 ? "−" : "+"} ${cm(c)} = ${cm(y2)}`, `${cm(y2)} ${bad === 3 ? "+" : X} ${m} = ${cm(y3)}`];
  const W = [`Every line is right: ${m} ${X} ${cm(a * p.f + c)} = ${cm(m * (a * p.f + c))}.`, wfT(p), `The ${A(c, p.s)} must be added to the ${p.b.p}, not taken away.`, `There are ${m} pieces: multiply by ${m}, do not add ${m}.`], G = ["", `Line 1 is right: ${one(p)}.`, `Line 2 is right: it adds the ${A(c, p.s)}.`, `Line 3 is right: it takes the amount ${m} times.`];
  return tq(level, `${w} works out ${m} times ${AA([a, p.b], [c, p.s])}, in ${p.s.p}. Line 1: ${L[0]}. Line 2: ${L[1]}. Line 3: ${L[2]}. Where is the mistake?`, o[bad], [0, 1, 2, 3].filter((i) => i !== bad).map((i): TCand => [o[i], i === 0 ? "Check each line against the units and the story." : bad && i > bad ? `Line ${i} is the right step; look for the first wrong step.` : G[i]]), W[bad]);
});
const cHas: Gen = (rnd, level) => re(() => {
  const [p, k] = prK(rnd), st = p.f >= 1000 ? 50 : p.f === 100 ? 5 : 1, m = int(rnd, 3, 9), x = int(rnd, 3, Math.floor(p.f / st) + 8) * st, T = int(rnd, 2, 9), H = T * p.f, d = H - m * x, n = who(rnd), [o, of] = k === "L" ? ["kites", "string"] : k === "V" ? ["vases", "water"] : ["cakes", "sugar"];
  if (!d || Math.abs(d) > p.f || Math.abs(d) < 2) return undefined;
  const E = (d: number) => (d > 0 ? `${cm(d)} ${p.s.p} left over` : `Short by ${cm(-d)} ${p.s.p}`), w = T * wf(p) - m * x;
  return uq(rnd, level, `${n} makes ${m} ${o} with ${A(x, p.s)} of ${of} each and has ${A(T, p.b)} of ${of}. Is that enough?`, E(d), d + 1e6, [[E(-d), -d + 1e6, `${n} needs ${cm(m * x)} ${p.s.p} and has ${cm(H)}: ${d > 0 ? "more" : "less"} than needed.`], ...(Math.abs(w) > 1 ? [[E(w), w + 1e6, wfT(p)] as VC] : []), [E(d + x), d + x + 1e6, `That is for ${m - 1} ${o} only.`], [E(d - x), d - x + 1e6, `That is for ${m + 1} ${o}.`], ["Exactly enough", 1e6, `${n} needs ${cm(m * x)} ${p.s.p}, not ${cm(H)}.`]].filter(([o]) => !/(^| )(0|1) /.test(o as string)) as VC[], `${n} has ${cm(H)} ${p.s.p} and needs ${m} ${X} ${cm(x)} = ${cm(m * x)}. The difference is ${cm(Math.abs(d))}.`);
});

// ======================= chapters =======================
const tri = (k: Kind, g: (k: Kind) => Gen, other: (k: Kind) => Gen): Gen => (rnd, level) => (TRI[sys()][k].some(([b]) => b !== TN && (g !== wTri || (b !== KG && b !== KM))) ? g : other)(k)(rnd, level);
const cu = (k: Kind) => Q6(wUp(k), wRule(k), wOpen(k), alt(tri(k, wChain, wSum), wMist(k)), alt(wDiff(k), tri(k, wTri, wDiff)), wOrd(k));
const mt = (k: Kind) => Q6(wSum(k), wExpr(k), wBet(k), wMist(k), alt(tri(k, wChain, wOpen), wDiff(k)), alt(wOrd(k), tri(k, wTri, wOrd)));
const fx = (k: Kind) => Q6(...[xDown(k), xPart(k), xUp(k), sw(xMix(k), alt(xMix(k), xFix(k))), xOrd(k), alt(xTimes(k), xMake(k))].map(fr));
const dx = (k: Kind) => Q6(...[xDown(k), alt(xJoin(k), xMix(k)), xUp(k), sw(xMove(k), xFix(k)), alt(xOrd(k), xEq(k)), alt(xLeft(k), xMake(k))].map(dc));
const T12 = {
  L1: cu("L"), L2: fx("L"), V1: cu("V"), V2: fx("V"), W1: cu("W"), W2: fx("W"),
  l1: mt("L"), l2: dx("L"), v1: mt("V"), v2: dx("V"), w1: mt("W"), w2: dx("W"),
  tm: Q6(tDown, tUp, tTenth, alt(tChain, tDiff), alt(tOrd, tTri), alt(tPrac, tMach)),
  sa: Q6(aCost, aLaps, aPunch, aBows, aFence, aLoad),
  sb: Q6(bDrink, bBooks, bTap, bCook, alt(bBoard, bShops), bLamps),
  sc: Q6(cMean, cBuy, cPipe, cFit, cLine, cHas),
};
const EQ = (k: Kind) => ({ L: t("1 kilometer (km) = 1,000 meters (m), 1 meter = 100 centimeters (cm), 1 centimeter = 10 millimeters (mm).", "1 foot (ft) = 12 inches (in.), 1 yard (yd) = 3 feet, 1 mile (mi) = 1,760 yards = 5,280 feet."), V: t("1 liter (L) = 1,000 milliliters (mL).", "1 cup (c) = 8 fluid ounces (fl oz), 1 pint (pt) = 2 cups, 1 quart (qt) = 2 pints, 1 gallon (gal) = 4 quarts."), W: t("1 kilogram (kg) = 1,000 grams (g), 1 gram = 1,000 milligrams (mg).", "1 pound (lb) = 16 ounces (oz), 1 ton (T) = 2,000 pounds.") })[k];
const intros = (): Record<keyof typeof T12, IntroPart[]> => ({
  L1: I("Bigger unit, smaller number", `${EQ("L")} To change a small unit into a bigger one, divide: you need fewer big units. To change a big unit into a smaller one, multiply. For two steps, go through the unit in between. You can also open one big unit into small ones: the length stays the same. To put lengths in order, write all of them in the smallest unit first. A big number does not always mean a long length: look at the unit.`, t("30,000 centimeters are 300 meters.", "3,600 inches are 300 feet, or 100 yards.")),
  L2: I("Parts of a unit", `${EQ("L")} When a length does not make whole ${t("meters", "feet")}, the rest is a fraction. Write what is left over the number that makes a whole one, then simplify. To go back, find the fraction of ${t("100 centimeters", "12 inches")} and add it to the whole ${t("meters", "feet")}. Be careful: ${t("5 centimeters are 5/100 of a meter, not 5/10", "7 inches are 7/12 of a foot, not 7/10")}. The bottom number tells how many small units make one big unit.`, t("2,007 centimeters are 20 7/100 meters.", "247 inches are 20 feet and 7 inches, or 20 7/12 feet.")),
  V1: I("Full measures", `${EQ("V")} ${t("To change milliliters into liters, divide by 1,000; to change liters into milliliters, multiply by 1,000.", "To change a small unit into a bigger one, divide; into a smaller one, multiply. From gallons to cups, go step by step: gallons, quarts, pints, cups.")} Think first: will there be more units or fewer? The bigger the unit, the fewer you need. One big unit can be opened into small ones and the volume stays the same. To compare, write every volume in the smallest unit.`, t("200,000 milliliters are 200 liters.", "100 gallons are 400 quarts, 800 pints, or 1,600 cups.")),
  V2: I("Parts of a full measure", `${EQ("V")} A volume that is not a whole number of ${t("liters", "gallons, quarts, or cups")} can be written with a fraction. The small units left over go on top, and the number of small units in one big unit goes at the bottom. Then simplify. To change a mixed number into the smaller unit, change the whole part, change the fraction part, and add. In a story, first find the total in the small unit, then change it once at the end.`, t("20,003 milliliters are 20 3/1,000 liters.", "323 fluid ounces are 40 cups and 3 fluid ounces, or 40 3/8 cups.")),
  W1: I("Heavy and light units", `${EQ("W")} To change a small unit into a bigger one, divide; to change a big unit into a smaller one, multiply. Before you work, ask: more units or fewer? ${t("A gram is light, so many grams make a kilogram.", "An ounce is light, so many ounces make a pound.")} When someone's work looks strange, check two things: the step (multiply or divide) and the number of small units in the big one. To put amounts in order, write them all in the smallest unit.`, t("200,000 grams are 200 kilograms.", "1,600 ounces are 100 pounds.")),
  W2: I("Parts of a heavy unit", `${EQ("W")} What is left over after the whole ${t("kilograms", "pounds")} is a fraction of ${t("a kilogram", "a pound")}. Put the ${t("grams", "ounces")} left on top and ${t("1,000", "16")} at the bottom, then simplify. ${t("3 grams are 3/1,000 of a kilogram.", "3 ounces are 3/16 of a pound, not 3/10.")} To go the other way, find that fraction of ${t("1,000 grams", "16 ounces")}. When things are made several times, multiply the whole amount, also its fraction part.`, t("20,003 grams are 20 3/1,000 kilograms.", "323 ounces are 20 pounds and 3 ounces, or 20 3/16 pounds.")),
  l1: I(t("Powers of ten at work", "One step or two"), `${EQ("L")} ${t("Each step is a power of ten, so you can write it with an exponent: from kilometers to meters, multiply by ten to the third power.", "Some changes need two steps. From yards to inches, multiply by 3 to get feet, then by 12 to get inches. To go back, divide by 12, then by 3.")} Divide to get a bigger unit, multiply to get a smaller one. To see between which whole numbers a length lies, change both of them into the small unit.`, t("200 meters are 20,000 centimeters, or 200,000 millimeters.", "200 yards are 600 feet, or 7,200 inches.")),
  l2: I("Lengths with a decimal point", `${EQ("L")} ${t("The units are powers of ten, so the digits stay and only the decimal point moves: 1 place for a factor of 10, 2 places for 100, 3 places for 1,000. To a bigger unit it moves left, to a smaller unit right. A zero can hold an empty place: 7 centimeters are 0.07 meters.", "A decimal part of a foot is a part of 12 inches, not of 10: half a foot is 6 inches. So multiply the decimal by 12. To go back, divide the inches by 12.")} To put lengths in order, write all of them in one unit.`, t("20 meters and 7 centimeters are 20.07 meters.", "20 feet and 6 inches are 20.5 feet.")),
  v1: I(t("Liters and milliliters", "Small and big measures"), `${EQ("V")} ${t("A thousand is ten to the third power, so multiply or divide by that power of ten.", "Some changes need more steps: from gallons to cups, multiply by 4 to get quarts, then by 4 again. To go back, divide.")} Divide to get a bigger unit, multiply to get a smaller one. Add two amounts in the same unit before you change it. If an amount lies between two whole numbers, change both of them into the small unit and compare. Check someone's work by asking: should there be more units or fewer?`, t("300 liters are 300,000 milliliters.", "200 gallons are 800 quarts, or 3,200 cups.")),
  v2: I("Volumes with a decimal point", `${EQ("V")} ${t("The factor is 1,000, so the decimal point moves 3 places: left from milliliters to liters, right from liters to milliliters. Fill empty places with zeros: 7 milliliters are 0.007 liters.", "A decimal part of a gallon is a part of 4 quarts, and a decimal part of a cup is a part of 8 fluid ounces. Multiply the decimal by that number. To go back, divide.")} In stories, change everything into the small unit first, then multiply, add, or subtract. Change back at the end if the question asks for it.`, t("20 liters and 7 milliliters are 20.007 liters.", "20 gallons and 2 quarts are 20.5 gallons.")),
  w1: I(t("Grams by the thousand", "Ounces, pounds, tons"), `${EQ("W")} ${t("A thousand is ten to the third power, so from kilograms to grams you multiply by that power, and from grams to kilograms you divide by it.", "From tons to ounces there are two steps: multiply by 2,000 to get pounds, then by 16 to get ounces. To go back, divide.")} A bigger unit means a smaller number. If you add two amounts, use the same unit for both. To see between which whole numbers an amount lies, change both numbers into the small unit.`, t("300 kilograms are 300,000 grams.", "200 pounds are 3,200 ounces.")),
  w2: I(t("Masses with a decimal point", "Weights with a decimal point"), `${EQ("W")} ${t("The factor is 1,000, so the decimal point moves 3 places: left to a bigger unit, right to a smaller one. Zeros hold the empty places: 7 grams are 0.007 kilograms.", "A decimal part of a pound is a part of 16 ounces, not of 10: half a pound is 8 ounces. Multiply the decimal by 16. To go back, divide the ounces by 16.")} Write all amounts in one unit before you compare, add, or subtract them.`, t("20 kilograms and 7 grams are 20.007 kilograms.", "20 pounds and 8 ounces are 20.5 pounds.")),
  tm: I("Sixty, not a hundred", "1 minute (min) = 60 seconds (s), 1 hour (h) = 60 minutes, 1 day = 24 hours, 1 week = 7 days. Time does not go by tens: the decimal part of an hour is a part of 60 minutes. One tenth of an hour is 6 minutes. To change minutes into hours, divide by 60 and write what is left as a fraction of an hour. For two steps, such as hours to seconds, multiply twice. To compare times, write all of them in the smallest unit. In a story, first find the whole time in minutes, then change it into hours.", "601 minutes are 10 hours and 1 minute, or 10 1/60 hours."),
  sa: I("Change, then solve", `Long stories mix units. Read the end first: which unit does the question ask for? Write down what you know, and change the units so that they match. ${EQ("L")} ${EQ("W")} Then go step by step: multiply for equal groups, add the parts, subtract what is used, and divide to share or to count how many fit. Work in the small unit as long as you can: the numbers stay whole.`, t("40 pieces of 50 centimeters are 2,000 centimeters, or 20 meters.", "40 pieces of 18 inches are 720 inches, or 20 yards.")),
  sb: I("Plan the steps", `Before you calculate, make a plan. What is one day, one shelf, one recipe? Then what are all of them? Change units where two amounts must match. ${EQ("V")} ${EQ("W")} For things that stand in a line with equal spaces, count the spaces first: there is one more thing than spaces. When you compare two shops, find the price for the same amount in both. At the end, look at the unit of your answer.`, t("50 glasses of 200 milliliters are 10,000 milliliters, or 10 liters.", "50 glasses of 16 fluid ounces are 800 fluid ounces, or 25 quarts.")),
  sc: I("Say it exactly", `A number without its unit says little. Be precise: say what the number counts, in which unit, and for how many things. Check each line of the work: is the number of small units right, is the step right? If things must fit, the answer is a whole number, and the rest is room left over. If you must buy enough, take one more pack when something is missing. ${EQ("L")} Never say "about right" when you can say how much is left or missing.`, t("A shelf 3 meters long holds 14 boxes of 21 centimeters. 6 centimeters are left.", "A shelf 10 feet long holds 5 boxes of 23 inches. 5 inches are left.")),
});
const IM = intros(); US = true; const IU = intros(); US = false;
/** "6 in." at the end of a sentence has one period only */
const dot = (t: string) => t.replace(/in\.\.(?=\s|$)/g, "in.");
const neat = (q: Question): Question => ({ ...q, right: dot(q.right), wrong: q.wrong.map((w) => ({ ...w, text: dot(w.text) })) });
const run = (us: boolean, quiz: GkChapter["quiz"]): GkChapter["quiz"] => (rnd) => { US = us; try { return quiz(rnd).map(neat); } finally { US = false; } };
let J = 0; // small strides through the seed, as in Topic 8
const CH = (id: string, k: keyof typeof T12): GkChapter => { J = (J % 10) + 1; return C(id, IM[k], by(J, noBan(IM[k], run(false, T12[k])))); };
const CM2 = (id: string, k: keyof typeof T12): GkChapter => { const c = CH(id, k); return { ...c, us: { intro: IU[k], quiz: C(id, IU[k], by(J + 3, noBan(IU[k], run(true, T12[k])))).quiz } }; };
export const CHAPTERS: GkChapter[] = [
  CM2("12.1.1", "L1"), CM2("12.1.2", "L2"), CM2("12.2.1", "V1"), CM2("12.2.2", "V2"), CM2("12.3.1", "W1"), CM2("12.3.2", "W2"),
  CM2("12.4.1", "l1"), CM2("12.4.2", "l2"), CM2("12.5.1", "v1"), CM2("12.5.2", "v2"), CM2("12.6.1", "w1"), CM2("12.6.2", "w2"),
  CH("12.7.1", "tm"),
  CM2("12.8.1", "sa"), CM2("12.8.2", "sb"), CM2("12.9.1", "sc"),
];
