// Math mode M9, Grade 6 Topic 4
// ==== Topic 4: Represent and Solve Equations and Inequalities (Common Core 6.EE.B.5 to B.8, 6.EE.C.9). Grade 5 Topic 17 tests
// whole numbers in equations (does x fit, which x fits), Topic 15 makes tables from rules and reads graphs of ordered pairs,
// and Topic 3 works with expressions. Topic 4 goes on: decimals and fractions tested in equations, equation or expression, the
// properties of equality (with a balance), one-step equations solved with inverse operations for whole numbers, decimals
// and fractions, written from stories and from bars; inequalities with whole numbers, negative numbers and decimals, their
// graphs with open and closed circles; independent and dependent variables; tables, equations and graphs of two variables
// (y = kx, y = x + b, y = kx + b). 4.5.3, 4.9.3 and 4.10.5 have units: Metric and US, each with its own numbers.
// An equation is kept as x, a, b with x (op) a = b, so its solution, its slips and its corrections come from the numbers. ====
import { type GkChapter, int, pick, type Rnd, shuffled } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import type { CountPic } from "../../render/art-count";
import { alt, am, cm, D, fAdd, fMul, form, fSub, gcd, type Gen, I, makers, many, NB, one, type R, type RC, re, red, S, type TCand, two, u, who, X } from "./shared";
import { aq, dec, eqR, type Kd, M, nb, nq, po, put, Q6, tm, tq, vq6, wr } from "./expr";

const W = (n: number): R => [n, 1], T10 = (n: number): R => red([n, 10]);
const Z = (n: number | string) => String(n).replace("-", M);
type Op = "+" | "−" | "×" | "÷";
const PM: Op[] = ["+", "−"], MD: Op[] = ["×", "÷"], ALL4: Op[] = [...PM, ...MD];
const DO: Record<Op, (a: R, b: R) => R> = { "+": (a, b) => red(fAdd(a, b)), "−": (a, b) => { const [t, n] = fSub(a, b); return t < 0 ? [-red([-t, n])[0], red([-t, n])[1]] : red([t, n]); }, "×": (a, b) => red(fMul(a, b)), "÷": (a, b) => red([a[0] * b[1], a[1] * b[0]]) };
const INV: Record<Op, Op> = { "+": "−", "−": "+", "×": "÷", "÷": "×" };
const LT = ["x", "n", "y", "p", "k", "m", "c", "w"];

// ---- one-step equations: x (o) a = b ----
type E1 = { e: string; l: string; v: string; o: Op; k: Kd; x: R; a: R; b: R; X: string; A: string; B: string };
const side = (v: string, o: Op, a: R, k: Kd, sw = false) => { const A = wr(a, k)!; return o === "+" ? (sw ? `${A} + ${v}` : `${v} + ${A}`) : o === "−" ? `${v} ${M} ${A}` : o === "×" ? (k === "f" ? tm(a, v) : `${A}${v}`) : k === "w" ? `${v}/${A}` : `${v} ${D} ${A}`; };
/** a fraction or mixed number; `w` the greatest whole part */
const fr = (r: Rnd, w: number, dens = [2, 3, 4, 5, 6, 8, 10, 12]): R => { const n = pick(r, dens), t = re(() => { const t = int(r, 1, n - 1); return gcd(t, n) === 1 ? t : undefined; }); return [int(r, 0, w) * n + t, n]; };
const tens = (r: Rnd, lo: number, hi: number): R => re(() => { const n = int(r, lo, hi); return n % 10 ? T10(n) : undefined; });
const hund = (r: Rnd, lo: number, hi: number): R => re(() => { const n = int(r, lo, hi); return n % 10 ? red([n, 100]) : undefined; });
/** x and a for each kind of number and operation */
const NUM: Record<Kd, Record<Op, (r: Rnd) => [R, R]>> = {
  w: {
    "+": (r) => [W(int(r, 38, 480)), W(int(r, 36, 390))], "−": (r) => { const a = int(r, 36, 380); return [W(a + int(r, 38, 490)), W(a)]; },
    "×": (r) => [W(int(r, 13, 48)), W(int(r, 4, 16))], "÷": (r) => { const a = int(r, 4, 16); return [W(a * int(r, 13, 48)), W(a)]; },
  },
  d: {
    "+": (r) => (r() < 0.5 ? [tens(r, 13, 190), hund(r, 105, 990)] : [hund(r, 105, 990), tens(r, 13, 190)]), "−": (r) => { const a = r() < 0.5 ? tens(r, 13, 99) : hund(r, 105, 890); return [DO["+"](a, r() < 0.5 ? tens(r, 13, 99) : hund(r, 105, 990)), a]; },
    "×": (r) => (r() < 0.5 ? [tens(r, 13, 95), W(int(r, 3, 12))] : [W(int(r, 6, 45)), tens(r, 3, 45)]), "÷": (r) => { const a = tens(r, 2, 45); return [DO["×"](a, r() < 0.5 ? W(int(r, 3, 24)) : tens(r, 12, 65)), a]; },
  },
  f: {
    "+": (r) => [fr(r, 5), fr(r, 3)], "−": (r) => { const a = fr(r, 2); return [DO["+"](a, fr(r, 5)), a]; },
    "×": (r) => { const a = fr(r, 0); return [r() < 0.6 ? W(a[1] * int(r, 1, 6)) : fr(r, 2), a]; }, "÷": (r) => { const a = fr(r, 0); return [DO["×"](a, r() < 0.6 ? W(int(r, 2, 9)) : fr(r, 1, [2, 3, 4, 5])), a]; },
  },
};
const okF = (q: R, k: Kd) => (k === "f" ? red(q)[1] <= 24 && q[0] / q[1] < 60 : true);
const eq1 = (v: string, o: Op, x: R, a: R, k: Kd, flip = false, sw = false): E1 | undefined => {
  const b = DO[o](x, a); if (b[0] <= 0) return undefined;
  const [s, t, q] = [x, a, b].map((z) => wr(red(z), k));
  if (!s || !t || !q || ![x, a, b].every((z) => okF(z, k)) || eqR(x, b) || eqR(red(a), b)) return undefined;
  const l = side(v, o, red(a), k, sw);
  return { e: nb(flip ? `${q} = ${l}` : `${l} = ${q}`), l, v, o, k, x: red(x), a: red(a), b, X: s, A: t, B: q };
};
/** an equation with one of the operations and one of the kinds of numbers */
const E = (r: Rnd, os: Op[], ks: Kd[] = ["w"], flip = false, v = pick(r, LT)): E1 => re(() => { const o = pick(r, os), k = pick(r, ks), [x, a] = NUM[k][o](r); return eq1(v, o, x, a, k, flip, r() < 0.35); });
const STEP: Record<Op, (a: string) => string> = { "+": (a) => `Add ${a} to both sides`, "−": (a) => `Subtract ${a} from both sides`, "×": (a) => `Multiply both sides by ${a}`, "÷": (a) => `Divide both sides by ${a}` };
/** how it is solved: "Subtract 48 from both sides: 135 − 48 = 87." */
const sol = (e: E1) => `${STEP[INV[e.o]](e.A)}: ${e.B} ${INV[e.o]} ${e.A} = ${e.X}.`;
/** the left side with a number for the letter: "87 + 48" */
const put1 = (e: E1, t: string) => { const s = put(e.l, { [e.v]: t }); return e.k === "f" && e.o === "×" ? `${e.A} ${X} ${t}` : s; };
const NOTOP: Record<Op, (e: E1) => string> = { "+": (e) => `${e.A} is added to ${e.v}, so the inverse step is to subtract it.`, "−": (e) => `${e.A} is taken away from ${e.v}, so the inverse step is to add it.`, "×": (e) => `${e.v} is multiplied by ${e.A}, so the inverse step is to divide by it.`, "÷": (e) => `${e.v} is divided by ${e.A}, so the inverse step is to multiply by it.` };
/** the values that real mistakes lead to */
function slips(r: Rnd, e: E1): RC[] {
  const t = NOTOP[e.o](e), other: RC[] = (e.o === "+" || e.o === "−" ? [e.o] : [e.o, e.o === "×" ? "−" : "+"] as Op[]).map((o): RC => [DO[o](e.b, e.a), t]), ten = (k: number): R => DO["+"](e.x, k < 0 ? [k, 1] : W(k)), out: RC[] = [];
  if (e.k === "w") out.push([ten(10), e.o === "+" ? "Look at the tens again: you may have to regroup." : "Check the tens."], [ten(-10), "Check the tens."], ...(e.o === "+" || e.o === "−" ? [[ten(100), "Check the hundreds."], [ten(-100), "Check the hundreds."]] as RC[] : []));
  if (e.k === "d") out.push([DO["×"](e.x, W(10)), "The decimal point is in the wrong place."], [DO["÷"](e.x, W(10)), "The decimal point is in the wrong place."], ...(e.o === "+" || e.o === "−" ? [[ten(1), "Check the ones: you may have to regroup."], [ten(-1), "Check the ones."]] as RC[] : []));
  if (e.k === "f" && (e.o === "×" || e.o === "÷")) { // only one half of the reciprocal, or of the fraction, was used
    const [t1, n1] = e.a, m = e.o === "×", [f, g] = m ? [n1, t1] : [t1, n1];
    out.push([DO["×"](e.b, W(f)), g > 1 ? `Divide by ${g} too.` : "Work it out again."], [DO["÷"](e.b, W(g)), f > 1 ? `Multiply by ${f} too.` : "Work it out again."], [DO["+"](e.b, W(f)), `Multiply by ${f}, do not add it.`]);
  }
  if (e.k === "f") { const [p, q] = [e.b, e.a]; if (e.o === "+" && p[1] !== q[1]) out.push([[p[0] - q[0], Math.abs(p[1] - q[1])], "Fractions need a common denominator before you subtract."]); if (e.o === "−" && p[1] !== q[1]) out.push([[p[0] + q[0], p[1] + q[1]], "Fractions need a common denominator before you add."]); if (e.o === "×" || e.o === "÷") out.push([DO["÷"](e.a, e.b), "The two numbers change places in that division."]); else out.push([ten(1), "Check the whole numbers."], [ten(-1), "Check the whole numbers."]); }
  // likely mistakes on both sides of the solution: a number of the equation taken for the solution, or a step done twice
  if (e.k === "w") other.push(...shuffled(r, (e.o === "+" ? [[e.b, `${e.B} is ${e.v} and ${e.A} together.`], [e.a, `${e.A} is what is added to ${e.v}.`]] : e.o === "−" ? [[e.b, `${e.B} is what is left after ${e.A} is taken away.`], [DO["+"](e.x, e.a), `Add ${e.A} only once.`]] : e.o === "×" ? [[e.a, `${e.A} is the number that multiplies ${e.v}, not ${e.v} itself.`], [e.b, `${e.B} is the whole product.`]] : [[e.b, `${e.B} is what comes out after the division.`], [DO["+"](e.x, e.b), `That is ${e.B} ${X} ${e.a[0] + 1}, not ${e.B} ${X} ${e.A}.`]]) as RC[]));
  return [...other, ...shuffled(r, out)];
}
const solveQ = (r: Rnd, l: Level, e: E1, q: string, ex: Partial<Question> = {}, pre = "") => vq6(l, q, e.x, slips(r, e), pre + sol(e), e.k, ex);
const solve = (os: Op[], ks: Kd[] = ["w"], flip = false): Gen => (r, l) => { const e = E(r, os, ks, flip); return solveQ(r, l, e, form(r, `Solve ${e.e}. What is ${e.v}?`, `What is the solution of ${e.e}?`, `Find ${e.v} if ${e.e}.`)); };
/** which step solves it at once */
const stepQ = (os: Op[], ks: Kd[] = ["w"]): Gen => (r, l) => {
  const e = E(r, os, ks, r() < 0.4), g = STEP[INV[e.o]](e.A);
  const inv = `The inverse of ${DID[e.o](e.A)} is ${DID[INV[e.o]](e.A)}.`;
  return tq(l, form(r, `Which step gives you ${e.v} alone in ${e.e}?`, `You want to solve ${e.e} in one step. What do you do?`), g, [[STEP[e.o](e.A), inv], ...shuffled(r, [[STEP[INV[e.o]](e.B), `Then ${e.v} still does not stand alone.`], ...ALL4.filter((o) => o !== e.o && o !== INV[e.o]).map((o) => [STEP[o](e.A), inv])] as TCand[])], `${NOTOP[e.o](e)} Then ${e.v} = ${e.X}.`);
};
const DID: Record<Op, (a: string) => string> = { "+": (a) => `adding ${a}`, "−": (a) => `subtracting ${a}`, "×": (a) => `multiplying by ${a}`, "÷": (a) => `dividing by ${a}` };
const cap1 = (s: string) => s[0].toUpperCase() + s.slice(1);
/** what went wrong in a solution, or nothing */
const wrongQ = (os: Op[], ks: Kd[] = ["w"]): Gen => (r, l) => {
  const n = who(r), [e, op, res] = re(() => { const e = E(r, os, ks), op = r() < 0.25 ? INV[e.o] : pick(r, ALL4.filter((o) => o !== INV[e.o])), v = DO[op](e.b, e.a), t = v[0] > 0 && okF(v, e.k) ? wr(v, e.k) : undefined; return t && ALL4.filter((o) => eqR(DO[o](e.b, e.a), v)).length === 1 ? [e, op, t] as [E1, Op, string] : undefined; });
  const tx = (o: Op) => (o === INV[e.o] ? `Nothing: ${res} is the solution` : `${cap1(DID[o](e.A))}; the right step is ${DID[INV[e.o]](e.A)}`);
  return tq(l, form(r, `${n} solves ${e.e} and gets ${e.v} = ${res}. What went wrong?`, `For ${e.e}, ${n} finds ${e.v} = ${res}. Where is the mistake?`), tx(op), shuffled(r, ALL4.filter((o) => o !== op)).map((o): TCand => [tx(o), o === INV[e.o] ? "Put the number in to check it: the two sides are not equal." : `That would not lead to ${res}.`]), `${n} wrote ${e.B} ${op} ${e.A} = ${res}.${op === INV[e.o] ? "" : ` The solution is ${e.v} = ${e.X}.`}`);
};
/** which other equation has the same solution */
const sameQ = (os: Op[], ks: Kd[] = ["w"]): Gen => (r, l) => {
  const [e, g, w] = re(() => {
    const e = E(r, os, ks), mk = (x: R) => { const o = pick(r, os), [, a] = NUM[e.k][o](r); return eq1(e.v, o, x, a, e.k); }, g = mk(e.x);
    if (!g || g.e === e.e) return undefined;
    const bad = [DO[e.o](e.b, e.a), DO["+"](e.x, W(1)), DO["+"](e.x, W(e.k === "w" ? 10 : 2)), DO["−"](e.x, W(1))].filter((x) => x[0] > 0).map(mk).filter((x): x is E1 => !!x && !eqR(x.x, e.x));
    const w = bad.filter((x, i) => bad.findIndex((y) => y.e === x.e) === i); return w.length >= 3 ? [e, g, w] as [E1, E1, E1[]] : undefined;
  });
  return tq(l, form(r, `Which equation has the same solution as ${e.e}?`, `Solve ${e.e}. Which other equation has this solution?`), g.e, shuffled(r, w).map((x): TCand => [x.e, `Its solution is ${x.X}.`]), `Both have the solution ${e.X}.`);
};
/** a value for the letter tested: yes, or what the left side is */
const isQ = (r: Rnd, l: Level, e: E1, t: R, q: (t: string) => string): Question | undefined => {
  const T = wr(t, e.k), L = DO[e.o](t, e.a), Lt = L[0] > 0 && okF(L, e.k) ? wr(L, e.k) : undefined; if (!T || !Lt) return undefined;
  const ok = eqR(L, e.b), yes = `Yes, the left side is ${e.B}`, no = (v: R) => { const s = v[0] > 0 && okF(v, e.k) ? wr(red(v), e.k) : undefined; return s ? `No, the left side is ${s}` : undefined; };
  const c: [R, string][] = [[DO[INV[e.o]](t, e.a), e.o === "×" ? `${nb(e.l)} means ${e.A} times ${e.v}.` : e.o === "÷" ? `${nb(e.l)} means ${e.v} divided by ${e.A}.` : e.o === "+" ? "Add, do not subtract." : "Subtract, do not add."], ...shuffled(r, (e.k === "w" ? [1, 10, -1, -10].map(W) : e.k === "d" ? [1, -1, 2, -2].map(W) : [W(1), W(-1), [1, L[1]], [-1, L[1]], [2, L[1]], W(2), [1, 2], e.a] as R[]).map((d): [R, string] => [fAdd(L, d), "Work out the left side again."]))];
  const w = c.filter(([v]) => !eqR(v, L) && !eqR(v, e.b)).map(([v, s]) => [no(v), s] as [string | undefined, string]).filter((x): x is TCand => !!x[0]);
  return tq(l, q(T), ok ? yes : no(L)!, ok ? w : [[yes, `The two sides must be equal, and ${Lt} is not ${e.B}.`], ...w], `${put1(e, T)} = ${Lt}${ok ? ", and that is the right side too" : `, but the right side is ${e.B}`}.`);
};
const near = (r: Rnd, e: E1): R => (r() < 0.45 ? e.x : pick(r, [DO["+"](e.x, W(1)), DO["−"](e.x, W(1)), DO["+"](e.x, W(e.k === "w" ? 10 : 2)), DO[e.o](e.b, e.a), ...(e.k === "d" ? [DO["+"](e.x, T10(1))] : [])]));
const testQ = (os: Op[], ks: Kd[]): Gen => (r, l) => re(() => { const e = E(r, os, ks); return isQ(r, l, e, near(r, e), (t) => form(r, `Is ${e.v} = ${t} a solution of ${e.e}? Find out.`, `Put ${t} in for ${e.v} in ${e.e}. Is it a solution?`)); });

// ======================= 4.1.1 is it a solution? =======================
const a1E: Gen = (r, l) => {
  const [n, m] = two(r), [e, p, q] = re(() => { const e = E(r, ALL4, ["w", "d"]), k = int(r, 0, 2), o = () => near(r, { ...e }), bad = () => re(() => { const x = o(); return eqR(x, e.x) ? undefined : x; }), p = k === 0 ? e.x : bad(), q = k === 1 ? e.x : bad(), P = p[0] > 0 && wr(p, e.k), Q = q[0] > 0 && wr(q, e.k); return P && Q && P !== Q ? [e, P, Q] : undefined; });
  const A = `Only ${n}`, B = `Only ${m}`, g = p === e.X ? A : q === e.X ? B : "Neither of them";
  return tq(l, form(r, `${n} tries ${e.v} = ${p}, and ${m} tries ${e.v} = ${q}. Who finds a solution of ${e.e}?`, `Is ${e.v} = ${p}, as ${n} says, or ${e.v} = ${q}, as ${m} says, a solution of ${e.e}?`), g, ([[A, `Put ${p} in: the two sides are not equal.`], [B, `Put ${q} in: the two sides are not equal.`], ["Neither of them", "One of the two numbers makes the sides equal."], ["Both of them", "Only one number can make the two sides equal."]] as TCand[]).filter(([o]) => o !== g), `The two sides are equal only for ${e.v} = ${e.X}: ${put1(e, e.X)} = ${e.B}.`);
};
const GOOD = ["notebook", "ticket", "sandwich", "poster", "smoothie", "bus ride"], many1 = (s: string) => (s.endsWith("h") ? `${s}es` : `${s}s`);
const a1F: Gen = (r, l) => {
  const g = pick(r, GOOD), [c, n, t] = re(() => { const c = pick(r, [125, 150, 175, 225, 250, 275, 325, 350, 375, 450]), n = int(r, 4, 16), t = r() < 0.45 ? n : n + pick(r, [-2, -1, 1, 2]); return (c * n) % 50 === 0 && (c * t) % 50 === 0 ? [c, n, t] : undefined; });
  const $ = (v: number) => (v % 100 ? `$${Math.floor(v / 100)}.${String(v % 100).padStart(2, "0")}` : `$${v / 100}`), C = dec([c, 100])!, B = dec([c * n, 100])!, no = (v: number) => `No: they cost ${$(v)}`, yes = `Yes: they cost ${$(c * n)}`;
  return tq(l, `One ${g} costs ${$(c)}. In ${C}n = ${B}, n is the number of ${many1(g)} for ${$(c * n)}. ${form(r, `Is n = ${t} a solution?`, `Does n = ${t} fit?`)}`, t === n ? yes : no(c * t), [...(t === n ? [] : [[yes, `${t} ${many1(g)} cost a different amount.`] as TCand]), ...shuffled(r, [c * (t + 1), c * (t - 1), c * t + 100, c * t - 50].filter((v) => v !== c * n)).map((v): TCand => [no(v), "Work out the product again."])], `${C} ${X} ${t} = ${dec([c * t, 100])}.`);
};

// ======================= 4.1.2 which value is a solution? =======================
/** the options are tried one by one: each correction puts its number in */
const whichQ = (os: Op[], ks: Kd[]): Gen => (r, l) => {
  const e = E(r, os, ks, r() < 0.3), tryIt = ([v, t]: RC): RC => { const T = v[0] > 0 && okF(v, e.k) ? wr(red(v), e.k) : undefined, L = v[0] > 0 ? DO[e.o](v, e.a) : undefined, Lt = L && L[0] > 0 && okF(L, e.k) ? wr(L, e.k) : undefined; return [v, T && Lt ? `Put it in: ${put1(e, T)} = ${Lt}, not ${e.B}.` : t]; };
  return vq6(l, form(r, `Which value of ${e.v} makes ${e.e} true?`, `Try the four numbers in ${e.e}. Which one is a solution?`), e.x, slips(r, e).map(tryIt), `${put1(e, e.X)} = ${e.B}.`, e.k);
};
const a2E: Gen = (r, l) => {
  const [g, w] = re(() => {
    const k = pick(r, ["w", "d", "f"] as Kd[]), f = E(r, ALL4, [k]), mk = () => { const o = pick(r, ALL4), [, a] = NUM[k][o](r); return eq1(f.v, o, f.x, a, k); }, l3 = [mk(), mk(), mk()];
    if (l3.some((x) => !x)) return undefined;
    const w = (l3 as E1[]).map((e) => { const b = pick(r, [DO[INV[e.o]](e.x, e.a), DO["+"](e.b, W(1)), DO["−"](e.b, W(1))]), B = b[0] > 0 && !eqR(b, e.b) && okF(b, k) ? wr(b, k) : undefined; return B ? { e, t: nb(`${e.l} = ${B}`), B } : undefined; });
    return w.every((x) => x) && new Set([f.l, ...w.map((x) => x!.e.l)]).size === 4 ? [f, w as { e: E1; t: string; B: string }[]] as const : undefined;
  });
  return tq(l, form(r, `${g.v} = ${g.X} is a solution of only one of these equations. Which one?`, `Put ${g.v} = ${g.X} in. Which equation is true?`), nb(`${g.l} = ${g.B}`), w.map((x): TCand => [x.t, `${put1(x.e, g.X)} = ${x.e.B}, not ${x.B}.`]), `${put1(g, g.X)} = ${g.B}.`);
};
const a2F: Gen = (r, l) => {
  const [e, g] = re(() => { const e = E(r, MD), [, a] = NUM.w[pick(r, PM)](r), g = eq1(e.v, pick(r, PM), e.x, a, "w"); return g ? [e, g] : undefined; });
  return vq6(l, form(r, `One value of ${e.v} is a solution of both ${e.e} and ${g.e}. Which value?`, `Which number makes ${e.e} true, and ${g.e} too?`), e.x, shuffled(r, [slips(r, e)[0], slips(r, g)[0], ...slips(r, e).slice(1, 4)]), `${put1(e, e.X)} = ${e.B}, and ${put1(g, g.X)} = ${g.B}.`);
};

// ======================= 4.1.3 expressions and equations =======================
const exprs = (r: Rnd, v: string): string => { const [a, b] = [int(r, 2, 19), int(r, 3, 40)]; return nb(pick(r, [`${a}${v} + ${b}`, `${b} ${M} ${v}`, `${a}(${v} + ${b})`, `${v}/${a}`, `${v}² + ${b}`, `${a + 1} ${X} ${b} + 6`, `(${v} + ${b}) ${D} ${a}`])); };
const equas = (r: Rnd, v: string): string => { const [a, b] = [int(r, 2, 12), int(r, 3, 40)]; return nb(pick(r, [`${a}${v} = ${a * b}`, `${b + 20} = ${v} + ${b}`, `${v}/${a} = ${b}`, `${a} ${X} ${b} = ${a * b}`, `${v} = ${b}`, `${a}${v} ${M} ${b} = ${a}`])); };
const four = <T,>(r: Rnd, n: number, f: (r: Rnd) => T): T[] => re(() => { const l = Array.from({ length: n }, () => f(r)); return new Set(l).size === n ? l : undefined; });
const shape = (s: string) => s.replace(/\d+/g, "#");
const a3A = (eqn: boolean): Gen => (r, l) => {
  const v = pick(r, LT), g = eqn ? equas(r, v) : exprs(r, v), w = re(() => { const w = four(r, 3, (q) => (eqn ? exprs(q, v) : equas(q, v))); return new Set(w.map(shape)).size === 3 ? w : undefined; });
  return eqn ? tq(l, form(r, "Which one is an equation?", "Three of these are expressions. Which one is an equation?"), g, w.map((x): TCand => [x, "It has no equal sign, so it is an expression."]), "An equation has an equal sign between two sides.")
    : tq(l, form(r, "Which one is an expression, not an equation?", "Three of these are equations. Which one is an expression?"), g, w.map((x): TCand => [x, "It has an equal sign, so it is an equation."]), "An expression has no equal sign.");
};
const PHR: Record<Op, (v: string, a: string) => string> = { "+": (v, a) => `a number ${v} increased by ${a}`, "−": (v, a) => `${a} less than a number ${v}`, "×": (v, a) => `${a} times a number ${v}`, "÷": (v, a) => `a number ${v} divided by ${a}` };
const a3C = (full: boolean): Gen => (r, l) => {
  const e = E(r, ALL4), ph = PHR[e.o](e.v, e.A) + (full ? ` is ${e.B}` : ""), bad = e.o === "+" ? "−" : e.o === "−" ? "+" : e.o === "×" ? "÷" : "×", L = nb(side(e.v, e.o, e.a, "w")), N = nb(side(e.v, bad, e.a, "w")), q = `= ${e.B}`;
  const g = full ? `Equation: ${L} ${q}` : `Expression: ${L}`;
  return tq(l, form(r, `“${cap1(ph)}”: is this an expression or an equation, and how do you write it?`, `Write “${ph}” with numbers and signs. What do you get?`), g, shuffled(r, full ? [[`Expression: ${L}`, `“Is ${e.B}” belongs to it too: that is an equal sign.`], [`Equation: ${N} ${q}`, `The operation is wrong: the words say “${ph.split(" is ")[0]}”.`], [`Expression: ${N}`, "“Is” means an equal sign."]] : [[`Equation: ${L} = ${e.v}`, "Nothing says what it is equal to."], [`Expression: ${N}`, "The operation is wrong."], [`Equation: ${e.v} = ${e.A}`, "The words name an operation, and nothing is equal."]] as TCand[]), full ? "The word “is” stands for the equal sign." : "Without “is” or “equals” there is no equal sign.");
};
const a3D: Gen = (r, l) => {
  const v = pick(r, LT), k = int(r, 2, 4), list = shuffled(r, [...four(r, k, (q) => equas(q, v)), ...four(r, 6 - k, (q) => exprs(q, v))]), eqs = r() < 0.5, n = eqs ? k : 6 - k, noL = list.filter((x) => x.includes("=") && !/[a-z]/.test(x)).length;
  return nq(l, `${form(r, "Look at this list", "Read the list")}: ${list.join("; ")}. How many are ${eqs ? "equations" : "expressions"}?`, n, shuffled(r, [[6 - n, `That is the number of ${eqs ? "expressions" : "equations"}.`], [6, "They are not all of the same kind."], ...(noL && eqs ? [[n - noL, "An equation may have no letter at all."] as [number, string]] : [])]), eqs ? `${n} of them have an equal sign.` : `${n} of them have no equal sign.`);
};
const a3F: Gen = (r, l) => {
  const v = pick(r, LT), n = who(r), k = int(r, 0, 3), [s, says] = k === 0 ? [re(() => { const x = equas(r, v); return /[a-z]/.test(x) ? x : undefined; }), "an expression, because it has a letter"] : k === 1 ? [nb(`${int(r, 6, 19)} ${X} 3 + ${int(r, 3, 9)}`), "an equation, because you can work it out"] : k === 2 ? [exprs(r, v), "an equation"] : [re(() => { const x = equas(r, v); return /[a-z]/.test(x) ? x : undefined; }), "an equation"];
  const O = { eq: "No: it has an equal sign, so it is an equation", ex: "No: it has no equal sign, so it is an expression", ye: "Yes: it has an equal sign", yn: "Yes: it has a letter or a sign, and that is enough" }, g = k === 0 ? O.eq : k === 3 ? O.ye : O.ex, has = s.includes("=");
  return tq(l, form(r, `${n} says: ${s} is ${says}. Is that right?`, `“${s} is ${says}”, says ${n}. Do you agree?`), g, Object.values(O).filter((o) => o !== g).map((o): TCand => [o, o === O.yn ? "Letters and signs can be in both." : has ? "There is an equal sign in it." : "There is no equal sign in it."]), "Only the equal sign tells an equation from an expression.");
};

// ======================= 4.2.1 properties of equality =======================
const PROP: Record<Op, string> = { "+": "Addition property of equality", "−": "Subtraction property of equality", "×": "Multiplication property of equality", "÷": "Division property of equality" };
const p1A: Gen = (r, l) => {
  const v = pick(r, LT), [a, x] = re(() => { const a = int(r, 2, 6), x = int(r, 2, 9); return a + x <= 12 && a !== x ? [a, x] : undefined; }), pic: Partial<Question> = { pic: { kind: "bal", left: [v, ...Array(a).fill("1")], right: Array(a + x).fill("1") } };
  return tq(l, form(r, `Only the box ${v} should stay on the left. What keeps the balance level?`, `You want ${v} alone on the left. What do you do so that the balance stays level?`), `Take ${a} from both sides`, shuffled(r, [[`Take ${a} from the left only`, "Then the right side is heavier."], [`Take ${a + x} from both sides`, `There are only ${a} small boxes on the left.`], [`Take ${a} from the left and add ${a} on the right`, "Do the same on both sides."], [`Add ${a} on both sides`, `Then ${v} does not stand alone.`]] as TCand[]), `Then ${v} is as heavy as ${x} small boxes, because ${a + x} ${M} ${a} = ${x}.`, pic);
};
const p1B: Gen = (r, l) => {
  const e = E(r, ALL4), o = r() < 0.6 ? INV[e.o] : pick(r, ALL4), c = o === INV[e.o] ? e.A : String(int(r, 2, 12)), L = e.o === "+" || e.o === "−" ? (o === "×" || o === "÷" ? `(${e.l})` : e.l) : e.l;
  return tq(l, `${form(r, "Which property is used here?", "Which property says that this is allowed?")} If ${nb(`${e.l} = ${e.B}`)}, then ${nb(`${L} ${o} ${c} = ${e.B} ${o} ${c}`)}.`, PROP[o], shuffled(r, ALL4.filter((q) => q !== o)).map((q): TCand => [PROP[q], `Look at what happens to both sides: ${DID[o](c)}.`]), `Both sides are changed by ${DID[o](c)}.`);
};
const p1C: Gen = (r, l) => {
  const e = E(r, ALL4), o = INV[e.o], f = (p: Op, a: string, q: Op, b: string) => nb(`${e.l} ${p} ${a} = ${e.B} ${q} ${b}`), g = f(o, e.A, o, e.A);
  return tq(l, form(r, `${nb(`${e.l} = ${e.B}`)} is true. Which equation must be true too?`, `Start with ${nb(`${e.l} = ${e.B}`)}. Which equation keeps both sides equal?`), g, shuffled(r, [[nb(`${e.l} ${o} ${e.A} = ${e.B}`), "Only the left side was changed."], [f(o, e.A, e.o, e.A), "The two sides were changed in different ways."], [f(o, e.A, o, e.B), "The two sides were changed by different numbers."]] as TCand[]), `Both sides are changed by ${DID[o](e.A)}.`);
};
const p1D: Gen = (r, l) => {
  const [e, c, o] = re(() => { const e = E(r, ALL4), o = pick(r, ALL4), c = int(r, 2, 15), v = DO[o](e.b, W(c)); return o !== INV[e.o] && v[0] > 0 && v[1] === 1 && v[0] < 3000 ? [e, c, o] : undefined; }), L = (e.o === "+" || e.o === "−") && (o === "×" || o === "÷") ? `(${e.l})` : e.l, v = DO[o](e.b, W(c));
  return vq6(l, form(r, `If ${nb(`${e.l} = ${e.B}`)}, then ${nb(`${L} ${o} ${c} = ___`)}. Which number is missing?`, `You know that ${nb(`${e.l} = ${e.B}`)}. What is ${nb(`${L} ${o} ${c}`)}?`), v, [[e.b, "The right side must change too."], [DO[INV[o]](e.b, W(c)), `Do the same on both sides: ${DID[o](String(c))}.`], [e.x, `That is ${e.v} alone.`]], `${cap1(DID[o](String(c)))} on both sides: ${e.B} ${o} ${c} = ${wr(v, "w")}.`);
};
const p1E: Gen = (r, l) => {
  const e = E(r, ALL4), n = who(r), o = INV[e.o], k = int(r, 0, 2), c = pick(r, [2, 3, 4].map((d) => e.a[0] + d)), [s, g] = ([[`${n} changes the left side by ${DID[o](e.A)}, and leaves the right side as it is.`, "Only one side was changed"], [`${n} changes the left side by ${DID[o](e.A)} and the right side by ${DID[o](String(c))}.`, "The two sides were changed by different numbers"], [`${n} changes both sides by ${DID[o](String(c))}.`, "Nothing: both sides stay equal"]] as const)[k];
  const O: TCand[] = [["Only one side was changed", "Both sides were changed."], ["The two sides were changed by different numbers", k ? "It is the same number on both sides." : "The right side was not changed at all."], ["Nothing: both sides stay equal", "The two sides must be changed in the same way."], ["The two sides were changed with different operations", k ? "The operation is the same on both sides." : "The right side was not changed at all."]];
  return tq(l, `${nb(`${e.l} = ${e.B}`)}. ${s} ${form(r, "What breaks the balance?", "What is wrong?")}`, g, shuffled(r, O.filter(([x]) => x !== g)), k === 2 ? "The same step on both sides keeps an equation true, also when it does not solve it." : "Always do exactly the same on both sides.");
};
const p1F: Gen = (r, l) => {
  const [p, q] = pick(r, [["p", "q"], ["m", "n"], ["x", "y"], ["a", "b"]]), a = int(r, 2, 15), c = int(r, 2, 9), s = r() < 0.5 ? "+" : M, k = r() < 0.6;
  return k ? aq(l, form(r, `If ${p} = ${nb(`${q} ${s} ${a}`)}, what is ${c}${p} equal to?`, `${p} = ${nb(`${q} ${s} ${a}`)}. Multiply both sides by ${c}. What is ${c}${p}?`), `${c}${q} ${s} ${c * a}`, shuffled(r, [[`${c}${q} ${s} ${a}`, `The ${a} must be multiplied too.`], [`${q} ${s} ${c * a}`, `The ${q} must be multiplied too.`], [`${c}${q} ${s} ${c + a}`, `Multiply the ${a} by ${c}, do not add.`], [`${c * a}${q}`, "These are not like terms."]] as TCand[]), `Both sides times ${c}: ${c}(${q} ${s} ${a}) = ${c}${q} ${s} ${c * a}.`)
    : aq(l, form(r, `If ${p} = ${nb(`${q} + ${a}`)}, what is ${p} + ${c} equal to?`, `${p} = ${nb(`${q} + ${a}`)}. Add ${c} to both sides. What is ${p} + ${c}?`), `${q} + ${a + c}`, shuffled(r, [[`${q} + ${a}`, "The right side must change too."], [`${q} + ${a * c}`, `Add ${c}, do not multiply.`], [`${c}${q} + ${a}`, `Add ${c}, do not multiply.`], [`${q} + ${a + c + 1}`, "Add the two numbers again."]] as TCand[]), `Add ${c} on both sides: ${a} + ${c} = ${a + c}.`);
};

// ======================= stories with one unknown number =======================
/** `t`: the story with its two numbers; `ask`: the question; `x`: what the letter stands for; `no`: a wrong meaning; `rg`: x and a */
type Story = { o: Op; t: (n: string, a: string, b: string) => string; ask: string; x: string; no: string[]; $?: true };
const AS: Story[] = [
  { o: "+", t: (n, a, b) => `${n} has read ${a} pages of a book with ${b} pages.`, ask: "How many pages are left?", x: "the number of pages left", no: ["the number of pages in the book", "the number of pages read", "the number of books"] },
  { o: "−", t: (n, a, b) => `${n} spends $${a} on a bike and has $${b} left.`, ask: "How many dollars were there before?", x: "the money before buying the bike", no: ["the money left", "the price of the bike", "the number of bikes"], $: true },
  { o: "+", t: (_, a, b) => `A stadium has ${b} seats. That is ${a} more than an arena has.`, ask: "How many seats does the arena have?", x: "the number of seats in the arena", no: ["the number of seats in the stadium", "the difference of the seats", "all the seats together"] },
  { o: "−", t: (_, a, b) => `A band sells ${b} tickets for Friday, ${a} fewer than for Sunday.`, ask: "How many tickets does it sell for Sunday?", x: "the number of tickets for Sunday", no: ["the number of tickets for Friday", "the difference of the tickets", "all the tickets together"] },
  { o: "+", t: (n, a, b) => `${n}'s video gets ${a} new views today and has ${b} views now.`, ask: "How many views did it have yesterday?", x: "the number of views yesterday", no: ["the number of views now", "the number of new views", "the number of videos"] },
  { o: "−", t: (_, a, b) => `${a} fans leave a game early, and ${b} fans stay until the end.`, ask: "How many fans came to the game?", x: "the number of fans who came", no: ["the number of fans who stayed", "the number of fans who left", "the number of games"] },
  { o: "+", t: (n, a, b) => `${n} needs ${b} points for the next level and has ${a} points so far.`, ask: "How many points are missing?", x: "the number of points missing", no: ["the points for the next level", "the points so far", "the number of levels"] },
  { o: "−", t: (_, a, b) => `A library lends out ${a} books and still has ${b} books on its shelves.`, ask: "How many books were on the shelves before?", x: "the number of books before", no: ["the number of books left", "the number of books lent out", "the number of shelves"] },
];
const BARS: Story[] = [
  { o: "+", t: (_, a, b) => `A choir has ${b} singers. ${a} of them are adults, and the others are children.`, ask: "How many children sing in the choir?", x: "the children", no: [] },
  { o: "+", t: (_, a, b) => `A garage has ${b} parking spaces, and ${a} of them are taken.`, ask: "How many spaces are free?", x: "the free spaces", no: [] },
  { o: "−", t: (_, a, b) => `A bakery sells ${a} of its rolls and has ${b} rolls left.`, ask: "How many rolls did it bake?", x: "all the rolls", no: [] },
  { o: "−", t: (_, a, b) => `A museum gives ${a} of its paintings away and keeps ${b}.`, ask: "How many paintings did it have before?", x: "all the paintings", no: [] },
];
const EQ: Story[] = [
  { o: "×", t: (_, a, b) => `${a} buses carry the same number of students, ${b} students in all.`, ask: "How many students are on each bus?", x: "the number of students on each bus", no: ["the number of buses", "the number of all students", "the number of seats on a bus"] },
  { o: "÷", t: (n, a, b) => `${n} shares all the beads in a box equally among ${a} bracelets. Each bracelet gets ${b} beads.`, ask: "How many beads were in the box?", x: "the number of beads in the box", no: ["the number of beads in each bracelet", "the number of bracelets", "the number of boxes"] },
  { o: "×", t: (_, a, b) => `A printer prints ${a} pages every minute. It has to print ${b} pages.`, ask: "How many minutes does it take?", x: "the number of minutes", no: ["the number of pages in one minute", "the number of all pages", "the number of printers"] },
  { o: "÷", t: (_, a, b) => `A team wins prize money and splits it equally among its ${a} players. Each player gets $${b}.`, ask: "How many dollars is the prize?", x: "the prize money of the team", no: ["the money of each player", "the number of players", "the number of teams"], $: true },
  { o: "×", t: (_, a, b) => `${b} runners start in a marathon. That is ${a} times as many as in the fun run.`, ask: "How many runners start in the fun run?", x: "the number of runners in the fun run", no: ["the number of runners in the marathon", "the number of all the runners", "the number of runs"] },
  { o: "÷", t: (_, a, b) => `A farmer puts all the eggs of a day into cartons of ${a} eggs and fills ${b} cartons.`, ask: "How many eggs are there on that day?", x: "the number of eggs on that day", no: ["the number of cartons", "the number of eggs in a carton", "the number of days"] },
  { o: "×", t: (_, a, b) => `A theater has ${a} equal rows and ${b} seats in all.`, ask: "How many seats are in each row?", x: "the number of seats in each row", no: ["the number of rows", "the number of all seats", "the number of theaters"] },
  { o: "÷", t: (n, a, b) => `${n} cuts a long roll of stickers into ${a} equal strips. Each strip has ${b} stickers.`, ask: "How many stickers were on the roll?", x: "the number of stickers on the roll", no: ["the number of stickers on each strip", "the number of strips", "the number of rolls"] },
];
const BARM: Story[] = [
  { o: "×", t: (_, a, b) => `${a} equal tables seat ${b} guests.`, ask: "How many guests sit at each table?", x: "one table", no: [] },
  { o: "×", t: (n, a, b) => `${n} saves the same amount every week and has $${b} after ${a} weeks.`, ask: "How many dollars is that every week?", x: "one week", no: [] },
  { o: "÷", t: (n, a, b) => `All of ${n}'s photos fill ${a} pages, with ${b} photos on each page.`, ask: "How many photos are there?", x: "all the photos", no: [] },
  { o: "÷", t: (_, a, b) => `${a} friends share the price of a gift equally. Each of them pays $${b}.`, ask: "How many dollars does the gift cost?", x: "the whole price", no: [] },
];
const tell = (r: Rnd, s: Story, e: E1) => s.t(who(r), e.A, e.B);
const WHYO: Record<Op, (e: E1) => string> = { "+": (e) => `That adds ${e.A} to ${e.v}.`, "−": (e) => `That takes ${e.A} away from ${e.v}.`, "×": (e) => `That is ${e.A} times ${e.v}.`, "÷": (e) => `That divides ${e.v} by ${e.A}.` };
/** the other equations with the same numbers, never one with the same solution */
const others = (r: Rnd, e: E1): TCand[] => {
  const l = (["+", "−", "×", "÷"] as Op[]).map((o): [string, R, string] => [nb(`${side(e.v, o, e.a, e.k)} = ${e.B}`), DO[INV[o]](e.b, e.a), WHYO[o](e)]);
  l.push([nb(`${e.v} + ${e.B} = ${e.A}`), DO["−"](e.a, e.b), "The two numbers have changed places."], [nb(`${e.B}${e.v} = ${e.A}`), DO["÷"](e.a, e.b), "The two numbers have changed places."]);
  const ok = l.filter(([t, v]) => !eqR(v, e.x) && t !== e.e && !(e.k !== "w" && /^\d+ \d.*[a-z]/.test(t)));
  return shuffled(r, ok).sort((p, q) => Number(q[1][0] > 0) - Number(p[1][0] > 0)).map(([t, , y]): TCand => [t, y]);
};
const small = (r: Rnd, s: Story, lo: number, hi: number, k0 = 3, k1 = 8): E1 => re(() => { const md = s.o === "×" || s.o === "÷", a = md ? int(r, k0, k1) : int(r, lo, hi), q = int(r, lo, hi); return q !== a ? eq1("x", s.o, W(s.o === "÷" ? a * q : s.o === "−" ? a + q : q), W(a), "w") : undefined; });
const LET4 = ["x", "n", "p", "m"];
const storyE = (r: Rnd, s: Story, v = pick(r, LET4)): E1 => { const e = s.o === "+" || s.o === "−" ? small(r, s, 38, 460) : small(r, s, 13, 48, 4, 16); return eq1(v, s.o, e.x, e.a, "w")!; };
/** the answer of a story */
const storyA = (l0: Story[]): Gen => (r, l) => { const s = pick(r, l0), e = storyE(r, s); return vq6(l, `${tell(r, s, e)} ${s.ask}`, e.x, slips(r, e).map(([x, t], i): RC => [x, i < 1 || t.includes("inverse") ? `Write the equation first: ${e.e}.` : t]), `${e.e}. ${sol(e)}`); };
/** the equation of a story */
const storyQ = (l0: Story[]): Gen => (r, l) => { const s = pick(r, l0), e = storyE(r, s); return tq(l, `${tell(r, s, e)} ${form(r, `Which equation helps you find ${s.x}, ${e.v}?`, `Let ${e.v} be ${s.x}. Which equation fits?`)}`, e.e, others(r, e), `Here ${e.v} is ${s.x}, and ${e.v} = ${e.X}.`); };
/** equation and solution together */
const storyB = (l0: Story[]): Gen => (r, l) => {
  const s = pick(r, l0), e = storyE(r, s), o = others(r, e), z = slips(r, e)[0], p = (t: string, x: string) => `${t}, so ${e.v} = ${x}`, Q = (t: string) => { const m = ALL4.find((q) => nb(`${side(e.v, q, e.a, "w")} = ${e.B}`) === t); const v = m && DO[INV[m]](e.b, e.a); return v && v[0] > 0 && v[1] === 1 ? cm(v[0]) : undefined; };
  const w = o.map(([t, y]): TCand | undefined => { const x = Q(t); return x ? [p(t, x), y] : undefined; }).filter((x): x is TCand => !!x);
  return tq(l, `${tell(r, s, e)} ${form(r, `Which equation and solution show ${s.x}, ${e.v}?`, `Let ${e.v} be ${s.x}. Which line is right?`)}`, p(e.e, e.X), [[p(e.e, cm(z[0][0])), z[1]], ...w, [p(e.e, cm(e.x[0] + 10)), "Check the tens."], [p(e.e, cm(e.x[0] + 1)), "Put the number in to check it."]].filter(([t]) => /= \d/.test(t.split("so ")[1])) as TCand[], `${sol(e)}`);
};

// ======================= 4.3 and 4.4: solve =======================
const n3F: Gen = (r, l) => {
  const v = pick(r, LT), [a, c, x] = [int(r, 24, 190), int(r, 24, 190), int(r, 35, 380)], up = r() < 0.5, b = up ? x + a + c : x, y = up ? x : x + a + c;
  return nq(l, form(r, `Solve ${nb(`${v} ${up ? "+" : M} ${a} ${up ? "+" : M} ${c} = ${b}`)}.`, `What is ${v} if ${nb(`${v} ${up ? "+" : M} ${a} ${up ? "+" : M} ${c} = ${b}`)}?`), y, shuffled(r, [[up ? b - a : b + a, `The ${c} is still there.`], [up ? b + a + c : Math.abs(b - a - c), `Both numbers are ${up ? "added to" : "taken away from"} ${v}, so do the inverse.`], [up ? b - a + c : b + Math.abs(a - c), `Both numbers are ${up ? "added, so subtract both" : "subtracted, so add both"}.`], [y + 10, "Check the tens."]]), `Put the two numbers together: ${a} + ${c} = ${a + c}. Then ${b} ${up ? M : "+"} ${a + c} = ${y}.`);
};
const n3G = (os: Op[]): Gen => (r, l) => {
  const [e, op, c] = re(() => { const e = E(r, os), md = e.o === "×" || e.o === "÷", op: Op = md ? pick(r, ["×", "+", "−"]) : pick(r, ["+", "−"]), c = op === "×" ? int(r, 2, 5) : int(r, 12, 60), v = DO[op](e.x, W(c)); return v[0] > 0 && v[0] < 3000 ? [e, op, c] : undefined; }), v = DO[op](e.x, W(c)), T = op === "×" ? `${c}${e.v}` : nb(`${e.v} ${op} ${c}`), bad = slips(r, e)[0][0];
  return vq6(l, form(r, `If ${e.e}, what is ${T}?`, `You know that ${e.e}. Find the value of ${T}.`), v, [[e.x, `That is ${e.v}, not yet ${T}.`], [DO[op](bad, W(c)), slips(r, e)[0][1]], [DO[op](e.b, W(c)), `${e.B} is not ${e.v}. First solve the equation.`], [DO[op](e.a, W(c)), `${e.A} is not ${e.v}. First solve the equation.`], [W(c), `That is only the ${c} in ${T}.`], [DO[INV[op]](e.x, W(c)), `Use the sign in ${T}.`]], `First ${e.v} = ${e.X}, because ${e.B} ${INV[e.o]} ${e.A} = ${e.X}. Then ${e.X} ${op} ${c} = ${wr(v, "w")}.`);
};
// diagrams: the whole above, its parts below
const barOf = (e: E1, top = "", parts: string[] = []): Partial<Question> => ({ pic: barPic(e, top, parts) });
const barPic = (e: E1, top = "", parts: string[] = []): CountPic => {
  if (e.o === "×" || e.o === "÷") return { kind: "ebar", top: top || (e.o === "×" ? e.B : e.v), parts: parts.length ? parts : Array(e.a[0]).fill(e.o === "×" ? e.v : e.B) };
  const cut = e.o === "+" ? e.x[0] / e.b[0] : e.b[0] / e.x[0];
  return { kind: "ebar", top: top || (e.o === "+" ? e.B : e.v), parts: parts.length ? parts : e.o === "+" ? [e.v, e.A] : [e.B, e.A], cut: Math.round(100 * Math.min(0.78, Math.max(0.22, cut))) / 100 };
};
const barE = (r: Rnd, s: Story, v = pick(r, LET4)): E1 => { const e = s.o === "+" || s.o === "−" ? small(r, s, 27, 290) : small(r, s, 12, 46); return eq1(v, s.o, e.x, e.a, "w")!; };
const anyS = (r: Rnd, md: boolean, o?: Op): Story => pick(r, (md ? BARM : BARS).filter((s) => !o || s.o === o));
const g3A = (md: boolean): Gen => (r, l) => { const e = barE(r, anyS(r, md)); return tq(l, form(r, "The two bars have the same length. Which equation do they show?", "Which equation fits this diagram?"), e.e, others(r, e), md ? `There are ${e.A} equal parts, and ${e.o === "×" ? `the whole is ${e.B}` : `each part is ${e.B}`}.` : e.o === "+" ? `The parts ${e.v} and ${e.A} make the whole, ${e.B}.` : `If you take ${e.A} away from the whole, ${e.v}, then ${e.B} is left.`, barOf(e)); };
const g3B = (md: boolean): Gen => (r, l) => { const e = barE(r, anyS(r, md)); return solveQ(r, l, e, form(r, `What number is ${e.v} in this diagram?`, `Both bars are equally long. Find ${e.v}.`), barOf(e), `${e.e}. `); };
const g3C = (md: boolean): Gen => (r, l) => {
  const s = anyS(r, md), e = barE(r, s), tp = r() < 0.5, full = barPic(e) as Extract<CountPic, { kind: "ebar" }>, i = md ? int(r, 0, e.a[0] - 1) : r() < 0.5 ? 0 : 1, g = tp ? full.top : full.parts[i], pic = tp ? { ...full, top: "?" } : { ...full, parts: full.parts.map((t, j) => (j === i ? "?" : t)) };
  const sum = cm(e.a[0] + e.b[0]), c: TCand[] = [[e.v, `${e.v} stands for ${s.x}.`], [e.A, md ? `${e.A} is the number of equal parts.` : `${e.A} is only one of the parts.`], [e.B, e.o === "+" || e.o === "×" ? `${e.B} is the whole.` : md ? `${e.B} is one part.` : `${e.B} is only one of the parts.`], [md ? cm(e.a[0] * e.b[0]) : sum, "This number is not in the story."], [sum, "This number is not in the story."]];
  return tq(l, `${tell(r, s, e)} In the diagram, ${e.v} stands for ${s.x}. ${form(r, "What belongs in the red box?", "What does the question mark stand for?")}`, g, c.filter(([t]) => t !== g), tp ? "The upper bar is the whole." : md ? "All the parts below are equal." : "The two parts below make the whole.", { pic });
};
const g3D = (r: Rnd, l: Level): Question => {
  const [A, B] = pick(r, [["Reds", "Blues"], ["Lions", "Hawks"], ["Stars", "Foxes"], ["Bears", "Sharks"]]), v = pick(r, LET4), big = r() < 0.5, d = int(r, 27, 74), x = int(r, 78, 260), e = eq1(v, big ? "−" : "+", W(big ? x + d : x), W(d), "w")!;
  return solveQ(r, l, e, `The ${A} score ${d} points more than the ${B}. The ${big ? B : A} score ${e.B} points. ${form(r, `How many points do the ${big ? A : B} score?`, `Find ${v}, the points of the ${big ? A : B}.`)}`, { pic: { kind: "ebar", top: big ? v : e.B, parts: [big ? e.B : v, String(d)], cut: 0.68, names: [A, B] } }, `${e.e}. `);
};
/** which diagram shows the story */
const g3E = (md: boolean): Gen => (r, l) => {
  const s = anyS(r, md), e = barE(r, s), v = e.v, P = (top: string, parts: string[], cut?: number): [string, CountPic] => [`Whole ${top}; parts ${md ? `${parts.length} times ${parts[0]}` : parts.join(" and ")}`, { kind: "ebar", top, parts, ...(cut ? { cut } : {}) }];
  const rep = (t: string, k: number) => Array(k).fill(t) as string[], k = e.a[0], o = e.o;
  const all: [string, CountPic, string][] = md ? [[...P(e.B, rep(v, k)), `${v} would be one of the equal parts.`], [...P(v, rep(e.B, k)), `${v} would be the whole.`], [...P(e.B, rep(v, k === 8 ? 7 : k + 1)), "Count the equal parts."], [...P(v, rep(e.B, k === 3 ? 4 : k - 1)), "Count the equal parts."], [...P(e.A, rep(v, k)), `${e.A} is the number of parts, not the whole.`]]
    : [[...P(e.B, [v, e.A], 0.6), `${e.B} would be the whole.`], [...P(v, [e.B, e.A], 0.6), `${v} would be the whole.`], [...P(e.A, [v, e.B], 0.6), `${e.A} is not the whole.`], [...P(e.B, [v, v], 0.5), `The ${e.A} is missing.`]];
  const gi = o === "+" || o === "×" ? 0 : 1, [t, pic] = all[gi], w = all.filter((_, i) => i !== gi).slice(0, 3), used = [[t, pic] as const, ...w.map(([a, b]) => [a, b] as const)];
  return tq(l, `${tell(r, s, e)} ${form(r, `Which diagram fits, if ${v} stands for ${s.x}?`, `Let ${v} be ${s.x}. Which diagram shows this?`)}`, t, shuffled(r, w).map(([a, , y]): TCand => [a, y]), gi ? `${v} is the whole.` : `${v} is ${md ? "one of the equal parts" : "one of the two parts"}, and ${e.B} is the whole.`, { optionPics: Object.fromEntries(used) });
};
const g3F = (md: boolean): Gen => (r, l) => { const s = anyS(r, md), e = barE(r, s); return vq6(l, `${tell(r, s, e)} ${form(r, `The diagram shows this story. ${s.ask}`, `Use the diagram. ${s.ask}`)}`, e.x, slips(r, e).map(([x, t], i): RC => [x, i < 1 || t.includes("inverse") ? `Write the equation first: ${e.e}.` : t]), `${e.e}. ${sol(e)}`, "w", barOf(e)); };
/** the equation of a diagram and its solution */
const g3H: Gen = (r, l) => {
  const e = barE(r, anyS(r, true)), p = (t: string, x: R) => `${t}, so ${e.v} = ${wr(red(x), "w")}`, inv2 = e.o === "×" ? "÷" : "×", oth = nb(`${side(e.v, inv2, e.a, "w")} = ${e.B}`), T = DO[INV[e.o]](e.b, e.a);
  return tq(l, form(r, "Which equation and solution belong to this diagram?", "Write the equation for the diagram and solve it. Which line is right?"), p(e.e, T), shuffled(r, [[p(oth, e.o === "×" ? DO["×"](e.b, e.a) : DO["×"](e.x, W(1))), e.o === "×" ? "The whole is the number, not the letter." : "The whole is the letter, not the number."], [p(e.e, DO["+"](T, W(10))), "Put the number in to check it."], [p(nb(`${e.v} + ${e.A} = ${cm(e.b[0] + (e.o === "×" ? 0 : e.a[0]))}`), W(e.o === "×" ? e.b[0] - e.a[0] : e.b[0])), "The parts are equal, so multiply or divide."]] as TCand[]), sol(e), barOf(e));
};
/** two groups taken away, or two that come: one equation, two steps to simplify */
const w3F: Gen = (r, l) => {
  const n = who(r), [a, c, x] = [int(r, 28, 160), int(r, 28, 160), int(r, 45, 320)], k = int(r, 0, 2), out = k !== 1, b = out ? x : x + a + c, y = out ? x + a + c : x;
  const q = [`A library lends out ${a} books in the morning and ${c} in the afternoon. In the evening, ${b} books are on the shelves. How many were there before?`, `${n} scores ${a} points in the second round and ${c} in the third, and has ${b} points then. How many points did ${n} have after the first round?`, `From a roll of tickets, ${a} are sold on Saturday and ${c} on Sunday. Then ${b} tickets are left. How many tickets were on the roll?`][k];
  return nq(l, q, y, shuffled(r, [[out ? b + a : b - a, `The ${c} is missing.`], [out ? b + c : b - c, `The ${a} is missing.`], [a + c, `That is only the ${out ? "part that is gone" : "part that was added"}.`], [out ? Math.abs(b - a - c) : b + a + c, `Think back to the start: there were ${out ? "more" : "fewer"}.`]]), `x ${out ? M : "+"} ${a + c} = ${b}, because ${a} + ${c} = ${a + c}. Then ${b} ${out ? "+" : M} ${a + c} = ${y}.`);
};
/** three factors or two divisors in a story */
const w4F: Gen = (r, l) => {
  const n = who(r), [a, c, x] = [int(r, 3, 9), int(r, 3, 8), int(r, 7, 24)], k = int(r, 0, 2), b = k === 1 ? x : a * c * x, y = k === 1 ? a * c * x : x;
  const q = [`${a} classes each send ${c} teams with the same number of players to a sports day. There are ${b} players in all. How many players are in each team?`, `${n} packs pencils in boxes of ${a}, and puts ${c} boxes in each carton. The pencils fill ${b} cartons. How many pencils are there?`, `${n} practices the same number of minutes every day, ${a} days a week. After ${c} weeks, that is ${cm(b)} minutes. How many minutes is it every day?`][k];
  return nq(l, q, y, shuffled(r, [[k === 1 ? b * c : b / a, `The ${k === 1 ? a : c} is missing.`], [k === 1 ? b * a : b / c, `The ${k === 1 ? c : a} is missing.`], [k === 1 ? b * (a + c) : Math.round(b / (a + c)), `Multiply ${a} and ${c}, do not add them.`], [a * c, "That is only the product of the two smaller numbers."]]), `${a} ${X} ${c} = ${a * c}. Then ${cm(b)} ${k === 1 ? X : D} ${a * c} = ${cm(y)}.`);
};

// ======================= 4.4.4 all four operations =======================
const m4D: Gen = (r, l) => {
  const v = pick(r, LT), es = re(() => { const l = shuffled(r, ALL4).map((o) => E(r, [o], ["w"], false, v)); const x = l.map((e) => e.x[0]).sort((p, q) => p - q); return x.every((p, i) => !i || p - x[i - 1] > 3) ? l : undefined; }), max = r() < 0.5, s = [...es].sort((p, q) => (q.x[0] - p.x[0]) * (max ? 1 : -1));
  return tq(l, form(r, `Which equation has the ${max ? "greatest" : "least"} solution?`, `Solve all four equations. Which one has the ${max ? "greatest" : "least"} value of ${v}?`), s[0].e, shuffled(r, s.slice(1)).map((e): TCand => [e.e, `Its solution is ${e.X}.`]), `${s[0].e} has the solution ${s[0].X}: ${s[0].B} ${INV[s[0].o]} ${s[0].A} = ${s[0].X}.`);
};
const m4F: Gen = (r, l) => {
  const [e, g] = re(() => { const e = E(r, PM, ["w"], false, "x"), g = E(r, MD, ["w"], false, "y"); return e.x[0] - g.x[0] > 12 ? [e, g] : undefined; }), d = e.x[0] - g.x[0], s = r() < 0.5, y = s ? d : e.x[0] + g.x[0];
  return nq(l, `${e.e}, and ${g.e}. ${s ? form(r, "What is x − y?", "How much greater than y is x?") : form(r, "What is x + y?", "What is the sum of x and y?")}`, y, shuffled(r, [[e.x[0], "That is only x."], [s ? e.x[0] + g.x[0] : d, s ? "Subtract at the end, do not add." : "Add at the end, do not subtract."], [y + 10, "Check the tens."], [y - 10, "Check the tens."]]), `x = ${e.X} and y = ${g.X}, and ${e.X} ${s ? M : "+"} ${g.X} = ${cm(y)}.`);
};

// ======================= 4.4.5 which word problem matches? =======================
type Th = { th: string; u: string; s: Record<Op, (n: string, v: string, a: string, b: string) => string> };
const TH: Th[] = [
  { th: "stickers", u: "", s: { "+": (n, v, a, b) => `${n} has ${v} stickers, gets ${a} more, and has ${b} then.`, "−": (n, v, a, b) => `${n} has ${v} stickers, gives ${a} away, and has ${b} left.`, "×": (n, v, a, b) => `${n} has ${a} packs with ${v} stickers each, ${b} in all.`, "÷": (n, v, a, b) => `${n} shares ${v} stickers among ${a} friends. Each gets ${b}.` } },
  { th: "players", u: "", s: { "+": (_, v, a, b) => `${v} players train, ${a} more join them, and then there are ${b}.`, "−": (_, v, a, b) => `${v} players train, ${a} of them go home, and ${b} are left.`, "×": (_, v, a, b) => `${a} teams with ${v} players each have ${b} players in all.`, "÷": (_, v, a, b) => `${v} players make ${a} equal teams of ${b} players each.` } },
  { th: "dollars", u: "$", s: { "+": (n, v, a, b) => `${n} has ${v} dollars, earns $${a}, and then has $${b}.`, "−": (n, v, a, b) => `${n} has ${v} dollars, spends $${a}, and has $${b} left.`, "×": (n, v, a, b) => `${n} buys ${a} tickets for ${v} dollars each and pays $${b}.`, "÷": (n, v, a, b) => `${n} splits ${v} dollars equally among ${a} people. Each gets $${b}.` } },
];
const thE = (r: Rnd, os: Op[]): E1 => { const a = int(r, 4, 9), b = a * int(r, 6, 19), o = pick(r, os), v = pick(r, LT); return eq1(v, o, DO[INV[o]](W(b), W(a)), W(a), "w")!; };
const MEAN: Record<Op, string> = { "+": "Here something is added.", "−": "Here something is taken away.", "×": "Here equal groups are put together.", "÷": "Here something is shared into equal parts." };
const y5A = (os: Op[]): Gen => (r, l) => { const e = thE(r, os), t = pick(r, TH), n = who(r), g = t.s[e.o](n, e.v, e.A, e.B); return tq(l, form(r, `Which story matches ${e.e}?`, `Which word problem fits the equation ${e.e}?`), g, shuffled(r, ALL4.filter((o) => o !== e.o)).map((o): TCand => [t.s[o](n, e.v, e.A, e.B), MEAN[o]]), MEAN[e.o]); };
const y5C: Gen = (r, l) => { const e = thE(r, ALL4), t = pick(r, TH); return tq(l, `${t.s[e.o](who(r), e.v, e.A, e.B)} ${form(r, "Which equation matches this story?", "Which equation tells the same?")}`, e.e, others(r, e), MEAN[e.o]); };
const y5D: Gen = (r, l) => { const s = pick(r, [...AS, ...EQ]), e = storyE(r, s); return tq(l, `${tell(r, s, e)} ${form(r, `The equation is ${e.e}. What does ${e.v} stand for?`, `${e.e} matches this story. What is ${e.v}?`)}`, cap1(s.x), shuffled(r, s.no).map((t): TCand => [cap1(t), `The letter stands for the number that the story does not tell.`]), `${s.ask.replace(/\?$/, "")}: that is the question.`); };
const y5E: Gen = (r, l) => {
  const e = thE(r, ALL4), t = pick(r, TH), n = who(r), g = t.s[e.o](n, e.v, "#", "@").replace("#", "___").replace("@", "___"), bA = t.s[e.o](n, e.v, "#", "@"), sw = bA.indexOf("@") < bA.indexOf("#"), P = (a: string, b: string) => (sw ? `${b} and ${a}` : `${a} and ${b}`), c = e.x[1] === 1 ? e.X : cm(e.b[0] + e.a[0]);
  return tq(l, `${e.e}: “${g}” ${form(r, "Which numbers fill the blanks, in this order?", "Which two numbers are missing, in this order?")}`, P(e.A, e.B), [[P(e.B, e.A), "The two numbers have changed places."], ...shuffled(r, [[P(e.A, c), `${c} is not in the equation.`], [P(c, e.B), `${c} is not in the equation.`], [P(e.A, cm(e.b[0] + e.a[0] + 1)), "The second number is not in the equation."]] as TCand[])], `${MEAN[e.o]} The equation has ${e.A} and ${e.B} in the same roles.`);
};
/** a question about the story: which one can the equation answer? */
const y5F: Gen = (r, l) => {
  const fam = r() < 0.5 ? EQ : AS, s = pick(r, fam), e = storyE(r, s), n = who(r), pool = shuffled(r, [...AS, ...EQ].filter((z) => z.o !== s.o)), w = pool.filter((z, i) => pool.findIndex((y) => y.o === z.o) === i);
  return tq(l, form(r, `Only one of these word problems is solved by ${e.e}. Which one?`, `Read the word problems. Which one leads to ${e.e}?`), s.t(n, e.A, e.B), w.map((z): TCand => [z.t(n, e.A, e.B), `That is ${nb(`${side(e.v, z.o, e.a, "w")} = ${e.B}`)}.`]), `Here ${e.v} is ${s.x}.`);
};

// ======================= 4.5 decimals and fractions =======================
const recQ: Gen = (r, l) => {
  const e = E(r, ["×"], ["f"], r() < 0.4), i = S([e.a[1], e.a[0]]), g = `Multiply both sides by ${i}`;
  return tq(l, form(r, `Which step solves ${e.e} at once?`, `How do you get ${e.v} alone in ${e.e}?`), g, shuffled(r, [[`Multiply both sides by ${e.A}`, `That makes the number in front of ${e.v} ${e.A} ${X} ${e.A}, not 1.`], [`Divide both sides by ${i}`, `Dividing by ${i} is the same as multiplying by ${e.A}.`], [`Subtract ${e.A} from both sides`, `${e.v} is multiplied by ${e.A}; nothing is added.`]] as TCand[]), `${e.A} ${X} ${i} = 1, so ${e.v} = ${e.X}.`);
};
type US3 = { o: Op; k: Kd; t: () => string; q: string; x: R; a: R; un?: (s: string) => string };
/** stories with decimals or fractions; the unit is Metric or US */
const DS: ((r: Rnd) => US3)[] = [
  (r) => { const [x, a] = [tens(r, 13, u(48, 58)), tens(r, 12, u(65, 75))], b = DO["+"](x, a); return { o: "+", k: "d", x, a, t: () => `A board is ${am(dec(b)!, "m")} long. After ${who(r)} cuts off a piece, ${am(dec(a)!, "m")} are left.`, q: `How many ${many("m")} long is the piece?` }; },
  (r) => { const [a, y] = [tens(r, 23, 98), tens(r, 12, 87)], x = DO["+"](a, y); return { o: "−", k: "d", x, a, t: () => `${who(r)} has hiked ${am(dec(a)!, "km")} of a trail and still has ${am(dec(y)!, "km")} to go.`, q: `How many ${many("km")} long is the trail?` }; },
  (r) => { const x = tens(r, 21, u(95, 64)), a = W(int(r, 4, 9)); return { o: "×", k: "d", x, a, t: () => `${who(r)} rides the same distance on each of ${a[0]} days, ${am(dec(DO["×"](x, a))!, "km")} in all.`, q: `How many ${many("km")} is that every day?` }; },
  (r) => { const a = tens(r, 2, 9), n = W(int(r, 12, 48)); return { o: "÷", k: "d", x: DO["×"](a, n), a, t: () => `A cook fills ${n[0]} bowls with ${am(dec(a)!, "L")} of soup each, and the pot is empty.`, q: `How many ${many("L")} of soup were in the pot?` }; },
  (r) => { const a = pick(r, [[2, 3], [3, 4], [2, 5], [3, 5], [5, 6], [3, 8], [5, 8]] as R[]), x = W(a[1] * int(r, u(2, 3), u(9, 8))); return { o: "×", k: "f", x, a, t: () => `A tank is ${S(a)} full. There are ${am(S(DO["×"](a, x)), "L")} of water in it.`, q: `How many ${many("L")} does the full tank hold?` }; },
  (r) => { const a = fr(r, 1, [2, 4, 8]), y = fr(r, 4, [2, 4]), b = DO["+"](a, y); return { o: "+", k: "f", x: y, a, t: () => `A bag of rice weighs ${am(S(b), "kg")}. ${who(r)} takes out ${am(S(a), "kg")} for a party.`, q: `How many ${many("kg")} of rice are left?` }; },
  (r) => { const a = pick(r, [[1, 2], [2, 3], [3, 4], [2, 5], [3, 8]] as R[]), x = W(a[1] * int(r, 1, 6) + (a[0] === 1 ? 5 : 0)), b = DO["×"](x, a); return { o: "×", k: "f", x, a, t: () => `One large cake needs ${am(S(a), "kg")} of flour. A baker uses ${am(S(b), "kg")}.`, q: "How many cakes is that?" }; },
  (r) => { const a = fr(r, 1, [2, 3, 4]), y = fr(r, 3, [2, 3, 4]), x = DO["+"](a, y); return { o: "−", k: "f", x, a, t: () => `A ribbon gets ${am(S(a), "m")} shorter when ${who(r)} cuts it. Then it is ${am(S(y), "m")} long.`, q: `How many ${many("m")} long was it before?` }; },
];
const dsE = (r: Rnd, is: number[], v = "x"): [US3, E1] => re(() => { const s = DS[pick(r, is)](r), e = eq1(v, s.o, s.x, s.a, s.k); return e && !eqR(e.a, e.x) ? [s, e] : undefined; });
const u5S = (is: number[]): Gen => (r, l) => { const [s, e] = dsE(r, is); return vq6(l, `${s.t()} ${s.q}`, e.x, slips(r, e).map(([x, t]): RC => [x, t.includes("inverse") ? `Write the equation first: ${e.e}.` : t]), `${e.e}. ${sol(e)}`, e.k); };
const u5Q = (is: number[]): Gen => (r, l) => { const [s, e] = dsE(r, is, pick(r, LET4)); return tq(l, `${s.t()} ${s.q} ${form(r, `Which equation has this answer as ${e.v}?`, `Which equation do you solve for ${e.v}?`)}`, e.e, others(r, e), `Then ${e.v} = ${e.X}.`); };

// ======================= inequalities: v (rel) n/d =======================
type Rel = ">" | "<" | "≥" | "≤";
const RELS: Rel[] = [">", "<", "≥", "≤"], isOpen = (q: Rel) => q === ">" || q === "<", up = (q: Rel) => q === ">" || q === "≥";
const TURN: Record<Rel, Rel> = { ">": "<", "<": ">", "≥": "≤", "≤": "≥" }, EDGE: Record<Rel, Rel> = { ">": "≥", "≥": ">", "<": "≤", "≤": "<" };
const SAYR: Record<Rel, string> = { ">": "greater than", "<": "less than", "≥": "greater than or equal to", "≤": "less than or equal to" };
type IQ = { v: string; q: Rel; n: number; d: number };
const nt = (n: number, d = 1) => Z(Math.round((n / d) * 1000) / 1000);
const it = (i: IQ, q = i.q, n = i.n) => `${i.v}${NB}${q}${NB}${nt(n, i.d)}`;
const sat = (i: IQ, n: number) => (i.q === ">" ? n > i.n : i.q === "<" ? n < i.n : i.q === "≥" ? n >= i.n : n <= i.n);
const iq = (r: Rnd, lo: number, hi: number, d = 1, q = pick(r, RELS)): IQ => ({ v: pick(r, LT), q, n: re(() => { const n = int(r, lo, hi); return n !== 0 && (d === 1 || n % d) ? n : undefined; }), d });
/** which number is (not) a solution */
const inQ = (lo: number, hi: number, d: number, not: boolean, steps: number[]): Gen => (r, l) => {
  const i = iq(r, lo, hi, d), all = [0, ...steps, ...steps.map((k) => -k)].map((k) => i.n + k), yes = all.filter((n) => sat(i, n) !== not), no = all.filter((n) => sat(i, n) === not);
  const g = isOpen(i.q) === not && r() < 0.55 ? i.n : pick(r, yes.filter((n) => n !== i.n)), why = (n: number) => (n === i.n ? (isOpen(i.q) ? `${nt(n, d)} is equal to ${nt(n, d)}, not ${SAYR[i.q]} it.` : `The sign ${i.q} includes ${nt(n, d)} itself.`) : `${nt(n, d)} is ${n > i.n ? "greater" : "less"} than ${nt(i.n, d)}.`);
  const w = shuffled(r, no.filter((n) => n !== i.n)); if (no.includes(i.n)) w.unshift(i.n);
  return tq(l, not ? form(r, `Which number is NOT a solution of ${it(i)}?`, `Three of these numbers are solutions of ${it(i)}. Which one is not?`) : form(r, `Which number is a solution of ${it(i)}?`, `Which of these numbers makes ${it(i)} true?`), nt(g, d), w.map((n): TCand => [nt(n, d), why(n)]), why(g), { shuffle: true });
};
const i6D: Gen = (r, l) => {
  const i = iq(r, -8, 12), s = re(() => { const s = [...four(r, 6, (q) => i.n + int(q, -7, 7)), i.n].filter((x, j, a) => a.indexOf(x) === j); return s.length >= 6 && s.filter((x) => sat(i, x)).length >= 2 && s.filter((x) => sat(i, x)).length < s.length ? s.slice().sort((a, b) => a - b) : undefined; }), g = s.filter((x) => sat(i, x)), e = isOpen(i.q) ? 1 : -1;
  return nq(l, `Look at these numbers: ${s.map((x) => nt(x)).join("; ")}. ${form(r, `How many of them are solutions of ${it(i)}?`, `How many of them make ${it(i)} true?`)}`, g.length, shuffled(r, [[g.length + e, `${nt(i.n)} is ${isOpen(i.q) ? "not a solution" : "a solution too"}.`], [s.length - g.length, "Those are the numbers that do not fit."]]), `The solutions are ${g.map((x) => nt(x)).join(", ")}.`);
};
const PH: [Rel, string][] = [["≥", "at least"], ["≤", "at most"], [">", "more than"], ["<", "less than"], ["≤", "no more than"], ["≥", "no less than"], [">", "over"], ["<", "under"]];
const relW = (r: Rnd, i: IQ, why = ""): TCand[] => shuffled(r, [[it(i, EDGE[i.q]), `${why}${nt(i.n, i.d)} itself ${isOpen(i.q) ? "does not belong" : "belongs"} to the solutions.`], [it(i, TURN[i.q]), `${why}The solutions are ${up(i.q) ? "greater" : "less"}, not ${up(i.q) ? "less" : "greater"}.`], [it(i, TURN[EDGE[i.q]]), `${why}The solutions are ${up(i.q) ? "greater" : "less"}, not ${up(i.q) ? "less" : "greater"}.`]] as TCand[]);
const i6E: Gen = (r, l) => { const [q, w] = pick(r, PH), i = iq(r, 6, 90, 1, q); return tq(l, form(r, `Which inequality says: ${i.v} is ${w} ${i.n}?`, `“The number ${i.v} is ${w} ${i.n}.” How do you write this?`), it(i), relW(r, i), `“${cap1(w)} ${i.n}” means ${SAYR[q]} ${i.n}.`); };
const i6F: Gen = (r, l) => {
  if (r() < 0.5) { // two inequalities at once
    const v = pick(r, LT), a = int(r, -9, 30), b = a + int(r, 3, 6), [p, q] = [pick(r, [">", "≥"] as Rel[]), pick(r, ["<", "≤"] as Rel[])], ok = (n: number) => sat({ v, q: p, n: a, d: 1 }, n) && sat({ v, q, n: b, d: 1 }, n), all = Array.from({ length: b - a + 5 }, (_, k) => a - 2 + k), g = pick(r, all.filter(ok)), t1 = `${v}${NB}${p}${NB}${nt(a)}`, t2 = `${v}${NB}${q}${NB}${nt(b)}`;
    return tq(l, form(r, `Which number is a solution of both ${t1} and ${t2}?`, `Which number makes ${t1} true, and ${t2} too?`), nt(g), shuffled(r, all.filter((n) => !ok(n))).map((n): TCand => [nt(n), sat({ v, q: p, n: a, d: 1 }, n) ? `It does not fit ${t2}.` : `It does not fit ${t1}.`]), `${nt(g)} is ${SAYR[p]} ${nt(a)} and ${SAYR[q]} ${nt(b)}.`, { shuffle: true });
  }
  const [e, q] = [E(r, ["+", "×"], ["w"], false), pick(r, RELS)], i: IQ = { v: e.v, q, n: e.x[0], d: 1 }, L = (n: number) => DO[e.o](W(n), e.a)[0], c = [0, 1, 2, 10, -1, -2, -10].map((k) => i.n + k), g = !isOpen(q) && r() < 0.5 ? i.n : pick(r, c.filter((n) => n !== i.n && sat(i, n)));
  const w = shuffled(r, c.filter((n) => n !== i.n && !sat(i, n))); if (isOpen(q)) w.unshift(i.n);
  return tq(l, form(r, `Which number is a solution of ${nb(`${e.l} ${q} ${e.B}`)}?`, `Put the numbers in. Which one makes ${nb(`${e.l} ${q} ${e.B}`)} true?`), cm(g), w.map((n): TCand => [cm(n), `${put1(e, String(n))} = ${cm(L(n))}, and that is not ${SAYR[q]} ${e.B}.`]), `${put1(e, String(g))} = ${cm(L(g))}, and that is ${SAYR[q]} ${e.B}.`, { shuffle: true });
};

// ======================= 4.7 graphs of inequalities =======================
type RayP = Extract<CountPic, { kind: "ray" }>;
const rayT = (i: IQ, q: Rel, n = i.n) => `${isOpen(q) ? "Open" : "Closed"} circle at ${nt(n, i.d)}, arrow to the ${up(q) ? "right" : "left"}`;
/** the window on the number line, 6 or 8 marks wide */
const rayOf = (i: IQ, lo: number, q = i.q, n = i.n): RayP => ({ kind: "ray", lo, hi: lo + (i.d > 1 ? 8 : 6), ...(i.d > 1 ? { den: i.d } : {}), at: n, open: isOpen(q), dir: up(q) ? 1 : -1 });
const win = (r: Rnd, i: IQ) => i.n - (i.d > 1 ? int(r, 3, 5) : int(r, 2, 4));
const RIQ = (r: Rnd, k: 0 | 1 | 2): IQ => (k === 0 ? iq(r, 3, 40) : k === 1 ? iq(r, -7, -1) : iq(r, -15, 21, pick(r, [2, 4])));
const CIRC = (q: Rel) => (isOpen(q) ? `The sign ${q} leaves the number out, so the circle is open.` : `The sign ${q} includes the number, so the circle is closed.`), ARR = (q: Rel) => `The solutions are ${up(q) ? "greater, so the arrow goes to the right" : "less, so the arrow goes to the left"}.`;
const g7P = (k: 0 | 1 | 2, sw = false): Gen => (r, l) => {
  const i = RIQ(r, k), lo = win(r, i), sg = sw ? TURN[i.q] : i.q, t = sw ? `${nt(i.n, i.d)}${NB}${TURN[i.q]}${NB}${i.v}` : it(i), w: [Rel, string][] = shuffled(r, [[EDGE[i.q], "Look at the circle again."], [TURN[i.q], "Look at the arrow again."], [TURN[EDGE[i.q]], "Look at the arrow again."]]);
  return tq(l, form(r, `Which graph shows ${t}?`, `Which number line shows all the solutions of ${t}?`), rayT(i, i.q), w.map(([q, y]): TCand => [rayT(i, q), y]), `${sw ? `${t} says the same as ${it(i)}. ` : ""}${CIRC(sg)} ${ARR(i.q)}`, { optionPics: Object.fromEntries([[rayT(i, i.q), rayOf(i, lo)], ...w.map(([q]) => [rayT(i, q), rayOf(i, lo, q)])]) });
};
const g7B: Gen = (r, l) => {
  const i = iq(r, -30, 40); return tq(l, form(r, `How do you graph ${it(i)} on a number line?`, `You draw the graph of ${it(i)}. What does it look like?`), rayT(i, i.q), shuffled(r, [[rayT(i, EDGE[i.q]), "Look at the circle again."], [rayT(i, TURN[i.q]), "Look at the arrow again."], [rayT(i, TURN[EDGE[i.q]]), "Look at the arrow again."]] as TCand[]), `${CIRC(i.q)} ${ARR(i.q)}`);
};
const g7D: Gen = (r, l) => {
  const i = RIQ(r, pick(r, [0, 1])), k = int(r, 0, 3), n = who(r), lo = win(r, i), off = i.n + pick(r, [-1, 1]), pic = k === 0 ? rayOf(i, lo, EDGE[i.q]) : k === 1 ? rayOf(i, lo, TURN[i.q]) : k === 2 ? rayOf(i, lo) : rayOf(i, lo, i.q, off), cq = pic.open ? "closed" : "open", ad = pic.dir > 0 ? "left" : "right";
  const O: TCand[] = [[`The circle must be ${cq}`, "The circle fits the sign already."], [`The arrow must go to the ${ad}`, "The arrow has the right direction already."], ["Nothing: the graph is right", "Compare the circle and the arrow with the inequality."], [`The circle must be at ${nt(k === 3 ? i.n : off)}`, `The circle stands at the number in the inequality, ${nt(i.n)}.`]];
  return tq(l, form(r, `${n} draws this graph for ${it(i)}. What is wrong?`, `This is ${n}'s graph of ${it(i)}. Which mistake do you see?`), O[k][0], shuffled(r, O.filter((_, j) => j !== k)), k === 0 ? CIRC(i.q) : k === 1 ? ARR(i.q) : k === 2 ? `${CIRC(i.q)} ${ARR(i.q)}` : O[k][1], { pic });
};
const g7E: Gen = (r, l) => {
  const i = iq(r, -45, 85, 10), g = !isOpen(i.q) && r() < 0.5 ? i.n : i.n + (up(i.q) ? 1 : -1) * pick(r, [1, 2, 5, 10]), w = shuffled(r, [1, 2, 5, 10].map((k) => i.n - (up(i.q) ? k : -k))); if (isOpen(i.q)) w.unshift(i.n);
  return tq(l, form(r, `On the graph of ${it(i)}, which number is covered by the ${isOpen(i.q) ? "arrow" : "closed circle or the arrow"}?`, `Which of these numbers belongs to the graph of ${it(i)}?`), nt(g, 10), w.map((n): TCand => [nt(n, 10), n === i.n ? `The open circle leaves ${nt(n, 10)} out.` : `${nt(n, 10)} lies to the ${up(i.q) ? "left" : "right"} of ${nt(i.n, 10)}.`]), g === i.n ? `The closed circle includes ${nt(g, 10)}.` : `${nt(g, 10)} lies to the ${up(i.q) ? "right" : "left"} of ${nt(i.n, 10)}.`, { shuffle: true });
};
const seen = (i: IQ) => `The circle at ${nt(i.n, i.d)} is ${isOpen(i.q) ? "open" : "closed"}, and the arrow goes to the ${up(i.q) ? "right" : "left"}.`;
const h7A = (k: 0 | 1 | 2): Gen => (r, l) => { const i = RIQ(r, k); return tq(l, form(r, "Which inequality does this graph show?", `The solutions for ${i.v} are drawn here. Which inequality is it?`), it(i), relW(r, i).map(([o]): TCand => [o, o.includes(EDGE[i.q]) ? `Look at the circle: ${isOpen(i.q) ? "open means that the number is left out" : "closed means that the number belongs to it"}.` : `The arrow goes to the ${up(i.q) ? "right, to the greater numbers" : "left, to the smaller numbers"}.`]), seen(i), { pic: rayOf(i, win(r, i)) }); };
const h7D: Gen = (r, l) => {
  const i = RIQ(r, pick(r, [0, 1])), not = r() < 0.4, cs = [0, 1, 2, 9, 20, -1, -2, -9, -20].map((k) => i.n + k), yes = cs.filter((n) => sat(i, n) !== not), no = cs.filter((n) => sat(i, n) === not), g = yes.includes(i.n) && r() < 0.5 ? i.n : pick(r, yes.filter((n) => n !== i.n)), w = shuffled(r, no.filter((n) => n !== i.n)); if (no.includes(i.n)) w.unshift(i.n);
  const y = (n: number) => (n === i.n ? `The circle at ${nt(n)} is ${isOpen(i.q) ? "open, so this number is left out" : "closed, so this number belongs to it"}.` : `${nt(n)} lies ${sat(i, n) ? "on the side of the arrow" : "on the other side"}.`);
  return tq(l, not ? form(r, "Which number is NOT a solution in this graph?", "Which of these numbers does the graph leave out?") : form(r, "Which number is a solution in this graph?", "The arrow never ends. Which of these numbers belongs to the graph?"), nt(g), w.map((n): TCand => [nt(n), y(n)]), y(g), { pic: rayOf(i, win(r, i)), shuffle: true });
};
const h7E: Gen = (r, l) => {
  const i = RIQ(r, pick(r, [1, 2])), T = (q: Rel) => `${nt(i.n, i.d)}${NB}${TURN[q]}${NB}${i.v}`;
  return tq(l, form(r, `Here the number stands first. Which inequality fits the graph?`, `Which inequality, with ${i.v} on the right side, fits the graph?`), T(i.q), shuffled(r, [[T(TURN[i.q]), `Read it from ${i.v}: here ${i.v} is ${SAYR[i.q]} the number.`], [T(EDGE[i.q]), `The circle is ${isOpen(i.q) ? "open" : "closed"}.`], [T(TURN[EDGE[i.q]]), `Read it from ${i.v}: here ${i.v} is ${SAYR[i.q]} the number.`]] as TCand[]), `It says the same as ${it(i)}.`, { pic: rayOf(i, win(r, i)) });
};
const h7F: Gen = (r, l) => {
  const i = RIQ(r, pick(r, [0, 1])), one1 = (q: Rel) => pick(r, PH.filter(([p, w]) => p === q && !["over", "under"].includes(w)))[1], T = (q: Rel) => `The number ${i.v} is ${one1(q)} ${nt(i.n)}`;
  return tq(l, form(r, "Which sentence says the same as the graph?", "Read the graph. Which sentence is true for all the solutions?"), T(i.q), shuffled(r, [[T(TURN[i.q]), ARR(i.q)], [T(EDGE[i.q]), `The circle is ${isOpen(i.q) ? "open, so the number is left out" : "closed, so the number belongs to it"}.`], [T(TURN[EDGE[i.q]]), ARR(i.q)]] as TCand[]), `${seen(i)}`, { pic: rayOf(i, win(r, i)) });
};
// stories
type IS = { q: Rel; t: (n: string) => string; v: string; x: string; lo: number; hi: number };
const IST: IS[] = [
  { q: "≥", t: (n) => `Climbers must be at least ${n} years old.`, v: "a", x: "the age of a climber in years", lo: 9, hi: 18 }, { q: "≤", t: (n) => `An elevator may carry at most ${n} people.`, v: "p", x: "the number of people in it", lo: 8, hi: 24 },
  { q: ">", t: (n) => `A player needs more than ${n} points to win.`, v: "s", x: "the points of a winner", lo: 20, hi: 90 }, { q: "<", t: (n) => `Fewer than ${n} seats are still free.`, v: "f", x: "the number of free seats", lo: 12, hi: 60 },
  { q: "≤", t: (n) => `A gift may cost no more than $${n}.`, v: "c", x: "the price of a gift in dollars", lo: 15, hi: 60 }, { q: "≥", t: (n) => `A tour starts only with ${n} or more visitors.`, v: "k", x: "the number of visitors on a tour", lo: 6, hi: 25 },
  { q: ">", t: (n) => `In this cave, it is always warmer than ${n} degrees.`, v: "t", x: "the temperature in degrees", lo: -8, hi: 9 }, { q: "<", t: (n) => `A freezer must stay below ${n} degrees.`, v: "t", x: "its temperature in degrees", lo: -9, hi: -2 },
];
const isE = (r: Rnd): [IS, IQ] => { const s = pick(r, IST); return [s, { v: s.v, q: s.q, n: re(() => int(r, s.lo, s.hi) || undefined), d: 1 }]; };
const j7A: Gen = (r, l) => { const [s, i] = isE(r); return tq(l, `${s.t(nt(i.n))} ${form(r, `Which inequality fits ${s.x}, ${i.v}?`, `Let ${i.v} be ${s.x}. Which inequality is right?`)}`, it(i), relW(r, i), `The words mean: ${SAYR[i.q]} ${nt(i.n)}.`); };
const j7B: Gen = (r, l) => {
  const [s, i] = isE(r), lo = win(r, i), w: [Rel, string][] = shuffled(r, [[EDGE[i.q], CIRC(i.q)], [TURN[i.q], ARR(i.q)], [TURN[EDGE[i.q]], ARR(i.q)]]);
  return tq(l, `${s.t(nt(i.n))} ${form(r, `Which graph shows ${s.x}?`, `Which number line fits ${s.x}?`)}`, rayT(i, i.q), w.map(([q, y]): TCand => [rayT(i, q), y]), `That is ${it(i)}.`, { optionPics: Object.fromEntries([[rayT(i, i.q), rayOf(i, lo)], ...w.map(([q]) => [rayT(i, q), rayOf(i, lo, q)])]) });
};
const TPL = [(p: string, n: string) => `The club has ${p} ${n} members`, (p: string, n: string) => `The trip takes ${p} ${n} days`, (p: string, n: string) => `A team needs ${p} ${n} goals`, (p: string, n: string) => `The box holds ${p} ${n} books`];
const PW4 = (r: Rnd, q: Rel) => pick(r, { "≥": ["at least", "no fewer than"], "≤": ["at most", "no more than"], ">": ["more than"], "<": ["fewer than"] }[q]);
const j7C: Gen = (r, l) => { const i = iq(r, 4, 30), t = pick(r, TPL), T = (q: Rel) => t(PW4(r, q), String(i.n)); return tq(l, form(r, "Which sentence does this graph show?", "Which sentence fits the graph?"), T(i.q), shuffled(r, [[T(TURN[i.q]), ARR(i.q)], [T(EDGE[i.q]), `The circle is ${isOpen(i.q) ? "open, so the number is left out" : "closed, so the number belongs to it"}.`], [T(TURN[EDGE[i.q]]), ARR(i.q)]] as TCand[]), seen(i), { pic: rayOf(i, win(r, i)) }); };
const REST: { q: Rel; t: (n: string, T: number, k: number) => string; x: string }[] = [
  { q: "≤", t: (_, T, k) => `A boat may carry at most ${T} people, and ${k} are on it now.`, x: "the number of people who may still get on" }, { q: "≥", t: (n, T, k) => `${n} needs at least ${T} points for a medal and has ${k} points now.`, x: "the points still needed" },
  { q: ">", t: (n, T, k) => `${n} wants to read more than ${T} pages this week and has read ${k} so far.`, x: "the pages still to read" }, { q: "<", t: (n, T, k) => `${n} must spend less than $${T} in all and has spent $${k} so far.`, x: "the dollars that may still be spent" },
];
const j7D: Gen = (r, l) => {
  const s = pick(r, REST), k = int(r, 12, 60), n = re(() => { const n = int(r, 7, 48); return n !== k ? n : undefined; }), T = n + k, i: IQ = { v: "x", q: s.q, n, d: 1 };
  return tq(l, `${s.t(who(r), T, k)} ${form(r, `Which inequality gives ${s.x}, x?`, `Let x be ${s.x}. Which inequality is right?`)}`, it(i), [[it(i, i.q, T), `The ${k} count already, so subtract them.`], ...shuffled(r, [...relW(r, i).slice(0, 2), [it(i, i.q, T + k), `Subtract the ${k}, do not add them.`]] as TCand[])], `x + ${k} ${s.q} ${T}, and ${T} ${M} ${k} = ${n}.`);
};
const j7E: Gen = (r, l) => {
  const [s, i] = isE(r), cs = [0, 1, 2, 3, 5, -1, -2, -3, -5].map((k) => i.n + k).filter((n) => s.v === "t" || n > 0), g = !isOpen(i.q) && r() < 0.6 ? i.n : pick(r, cs.filter((n) => n !== i.n && sat(i, n))), w = shuffled(r, cs.filter((n) => n !== i.n && !sat(i, n))); if (isOpen(i.q)) w.unshift(i.n);
  return tq(l, `${s.t(nt(i.n))} ${form(r, `Which number can be ${s.x}?`, `${it(i)} is the inequality. Which value of ${i.v} is possible?`)}`, nt(g), w.map((n): TCand => [nt(n), n === i.n ? `“${cap1(SAYR[i.q])}” leaves ${nt(n)} out.` : `${nt(n)} is ${n > i.n ? "greater" : "less"} than ${nt(i.n)}.`]), g === i.n ? `${nt(g)} itself belongs to the solutions.` : `${nt(g)} is ${g > i.n ? "greater" : "less"} than ${nt(i.n)}.`, { shuffle: true });
};
const CNT = [(p: string, q: string) => `A game is for ${p} and ${q} players.`, (p: string, q: string) => `Each group must have ${p} and ${q} students.`, (p: string, q: string) => `The password has ${p} and ${q} letters.`];
const j7F: Gen = (r, l) => {
  const a = int(r, 3, 14), b = a + int(r, 5, 12), [p, q] = [pick(r, [">", "≥"] as Rel[]), pick(r, ["<", "≤"] as Rel[])], lo = p === ">" ? a + 1 : a, hi = q === "<" ? b - 1 : b, n = hi - lo + 1;
  return nq(l, `${pick(r, CNT)(`${PW4(r, p)} ${a}`, `${PW4(r, q)} ${b}`)} ${form(r, "How many different whole numbers are possible?", "How many whole numbers fit both rules?")}`, n, shuffled(r, [[b - a, "Count again from the first to the last possible number."], [b - a + 1, `Look at the words: does ${isOpen(p) ? a : b} belong to it?`], [b - a - 1, `Look at the words: does ${isOpen(p) ? b : a} belong to it?`], [n + 1, "Count again from the first to the last possible number."]]), `The whole numbers from ${lo} to ${hi} fit.`);
};

// ======================= 4.8 independent and dependent variables =======================
/** `s`: the story with its rate k; names of the independent and the dependent variable and of what stays the same; letters; short names */
type Pr = { s: (n: string, k: number) => string; i: string; d: string; c: string; il: string; dl: string; ih: string; dh: string; lo: number; hi: number };
const PRS: Pr[] = [
  { s: (_, k) => `Every ticket costs $${k}.`, i: "the number of tickets", d: "the total cost", c: "the price of one ticket", il: "t", dl: "c", ih: "Tickets", dh: "Cost ($)", lo: 4, hi: 15 },
  { s: (n, k) => `${n} earns $${k} for every hour of work.`, i: "the number of hours", d: "the money earned", c: "the pay for one hour", il: "h", dl: "m", ih: "Hours", dh: "Money ($)", lo: 11, hi: 25 },
  { s: (_, k) => `There are ${k} pencils in every box.`, i: "the number of boxes", d: "the number of all pencils", c: "the number of pencils in one box", il: "b", dl: "p", ih: "Boxes", dh: "Pencils", lo: 8, hi: 24 },
  { s: (_, k) => `A printer prints ${k} pages every minute.`, i: "the number of minutes", d: "the number of printed pages", c: "the pages printed in one minute", il: "m", dl: "p", ih: "Minutes", dh: "Pages", lo: 12, hi: 35 },
  { s: (_, k) => `A hall is filled row by row, with ${k} chairs in every row.`, i: "the number of rows", d: "the number of all chairs", c: "the number of chairs in one row", il: "r", dl: "c", ih: "Rows", dh: "Chairs", lo: 9, hi: 28 },
  { s: (_, k) => `A class washes cars and gets $${k} for every car.`, i: "the number of cars", d: "the money raised", c: "the price for one car", il: "n", dl: "m", ih: "Cars", dh: "Money ($)", lo: 5, hi: 14 },
  { s: (_, k) => `A soccer club gets ${k} points for every win.`, i: "the number of wins", d: "the number of points", c: "the points for one win", il: "w", dl: "p", ih: "Wins", dh: "Points", lo: 2, hi: 5 },
];
const prE = (r: Rnd): [Pr, number, string] => { const p = pick(r, PRS), k = int(r, p.lo, p.hi); return [p, k, p.s(who(r), k)]; };
const DEP = (p: Pr) => `${cap1(p.d)} depends on ${p.i}.`;
const k8A = (dep: boolean): Gen => (r, l) => {
  const [p, , s] = prE(r), g = dep ? p.d : p.i, w = dep ? p.i : p.d, kd1 = dep ? "dependent" : "independent";
  return tq(l, `${s} ${form(r, `Which quantity is the ${kd1} variable?`, dep ? "Which quantity depends on the other one?" : "Which quantity decides how large the other one is?")}`, cap1(g), [[cap1(w), `That is the ${dep ? "independent" : "dependent"} variable.`], ...shuffled(r, [[cap1(p.c), "That stays the same, so it is not a variable."], ["Both of them", "One of the two depends on the other."]] as TCand[])], DEP(p));
};
const k8C: Gen = (r, l) => {
  const [p, k, s] = prE(r), dep = r() < 0.5, e = nb(`${p.dl} = ${k}${p.il}`), g = dep ? p.dl : p.il, o = dep ? p.il : p.dl, kd1 = dep ? "dependent" : "independent";
  const T = (a: string, b: string, c: string) => `${a}, because ${b} depends on ${c}`;
  return tq(l, `${s} In ${e}, ${p.dl} is ${p.d}, and ${p.il} is ${p.i}. Which letter is the ${kd1} variable?`, T(g, p.dl, p.il), shuffled(r, [[T(o, p.il, p.dl), "It is the other way around."], [T(o, p.dl, p.il), `The reason is right, but ${o} is the ${dep ? "independent" : "dependent"} variable.`], [T(g, p.il, p.dl), "The letter is right, but the reason is turned around."]] as TCand[]), `${DEP(p)}`);
};
const k8D: Gen = (r, l) => {
  const [p, , s] = prE(r), T = (a: string, b: string) => `${cap1(a)} depends on ${b}`;
  return tq(l, `${s} ${form(r, "Which sentence is right?", "Which sentence tells how the quantities belong together?")}`, T(p.d, p.i), shuffled(r, [[T(p.i, p.d), "It is the other way around."], [T(p.c, p.i), `${cap1(p.c)} stays the same.`], [T(p.c, p.d), `${cap1(p.c)} stays the same.`], [T(p.i, p.c), "This number can be chosen freely."]] as TCand[]), `If ${p.i} changes, ${p.d} changes too.`);
};
/** the same two quantities, with changed roles */
const ROLE = [["distance", "time", "rides a bike at a steady speed", "how far the ride gets in 2, 3 or 4 hours", "how long rides over different distances take", "speed"], ["number of pages", "time", "reads at a steady speed", "how many pages can be read in 20, 40 or 60 minutes", "how long books with different numbers of pages take", "speed"], ["number of cards", "money", "buys cards that all cost the same", "how many cards different amounts of money can buy", "how much money different numbers of cards cost", "price of one card"]];
const k8E: Gen = (r, l) => {
  const [a, b, s, q1, q2, c] = pick(r, ROLE), f = r() < 0.5, [dep, ind] = f ? [a, b] : [b, a], T = (x: string, y: string) => `Independent: ${x}; dependent: ${y}`;
  return tq(l, `${who(r)} ${s} and wants to know ${f ? q1 : q2}. ${form(r, "Which variables are they?", "What are the two variables here?")}`, T(ind, dep), [[T(dep, ind), `Here the ${ind} is chosen first.`], ...shuffled(r, [[T(c, dep), `The ${c} stays the same, so it is not a variable.`], [T(ind, c), `The ${c} stays the same, so it is not a variable.`]] as TCand[])], `The ${ind} is chosen, and the ${dep} follows from it.`);
};
const CAUSE: [string, string, string[]][] = [
  ["the water used for a shower", "the length of the shower", ["the color of the towel", "the age of the house", "the temperature outside"]], ["the cost of a taxi ride", "the length of the ride", ["the color of the taxi", "the name of the driver", "the number of taxis in the city"]],
  ["the time to download a file", "the size of the file", ["the name of the file", "the color of the screen", "the number of files next to it"]], ["the height of a sunflower in its first weeks", "the number of days since it was planted", ["the price of the seeds", "the name of the gardener", "the color of the pot"]],
  ["the number of tiles for a floor", "the area of the floor", ["the color of the tiles", "the number of doors", "the height of the room"]], ["the weight of a full crate of apples", "the number of apples in it", ["the color of the crate", "the price of the apples", "the name of the farm"]],
];
const k8F: Gen = (r, l) => {
  const f = r() < 0.5, i = int(r, 0, CAUSE.length - 1), [d, c, no] = CAUSE[i];
  if (f) return tq(l, form(r, `${cap1(d)} is the dependent variable. Which one can be its independent variable?`, `What does ${d} depend on?`), cap1(c), shuffled(r, no).map((t): TCand => [cap1(t), `It does not change ${d}.`]), `If ${c} changes, ${d} changes too.`);
  const o = shuffled(r, CAUSE.filter((_, j) => j !== i)).slice(0, 3);
  return tq(l, form(r, `${cap1(c)} is the independent variable. Which one can be its dependent variable?`, `Which quantity depends on ${c}?`), cap1(d), o.map(([t]): TCand => [cap1(t), `It does not depend on ${c}.`]), `If ${c} changes, ${d} changes too.`);
};

// ======================= two variables: y = kx + b =======================
type Lin = { k: R; b: number };
const at1 = (f: Lin, x: number): R => fAdd(fMul(f.k, W(x)), W(f.b));
/** a value, also a negative one, as a whole number or a decimal of at most 3 places */
const sg = (v: R): string | undefined => { const p = red(v), t = dec([Math.abs(p[0]), p[1]]); return t && (t.split(".")[1] ?? "").length <= 3 ? (p[0] < 0 ? M : "") + t : undefined; };
/** the right side: "3x + 2", "x − 5", "x/4", "0.5x", "60 − 4x" */
const rhs = (f: Lin, x: string) => (f.k[0] === 1 && f.k[1] > 1 && !f.b ? `${x}/${f.k[1]}` : f.k[0] < 0 ? `${cm(f.b)} ${M} ${tm([-f.k[0], f.k[1]], x, f.k[1] > 1)}` : po([[f.k, x], [f.b, ""]], f.k[1] > 1));
const yt = (f: Lin, x: string, y: string) => nb(`${y} = ${rhs(f, x)}`);
const eqL = (f: Lin, g: Lin) => eqR(red(f.k), red(g.k)) && f.b === g.b;
/** the equations that real mistakes lead to; each correction puts in a pair that does not fit */
function eqc(r: Rnd, f: Lin, xs: number[], x: string, y: string, first: Lin[] = []): TCand[] {
  const [x0, y0] = [xs[0], at1(f, xs[0])], kw = f.k[1] === 1, k = f.k[0], c: Lin[] = [];
  if (f.b && kw) c.push({ k: W(f.b), b: k }, { k: f.k, b: -f.b }, { k: f.k, b: 0 });
  if (f.b === 0 && kw && x0) c.push({ k: W(1), b: (y0[0] / y0[1]) - x0 }, { k: [1, k], b: 0 }, { k: W(1), b: k });
  if (k === 1 && kw && f.b > 0) c.push({ k: W(f.b), b: 0 });
  if (k === 1 && kw && f.b) c.push({ k: W(1), b: -f.b });
  if (!kw) c.push({ k: [f.k[1], f.k[0]], b: f.b }, { k: W(f.k[1]), b: 0 }, { k: W(1), b: (y0[0] / y0[1]) - x0 }, { k: W(1), b: f.b || -f.k[1] });
  const more: Lin[] = [{ k: DO["+"](f.k, W(1)), b: f.b }, ...(k > f.k[1] ? [{ k: fSub(f.k, W(1)), b: f.b }] : []), { k: f.k, b: f.b + 1 }, { k: f.k, b: f.b + 2 }];
  const seen1: string[] = [];
  return [...first, ...shuffled(r, c), ...more].filter((g) => g.k[0] !== 0 && Number.isInteger(g.b) && (g.k[0] > 0 || g.b > 0) && !eqL(f, g) && !(g.k[1] > 1 && g.k[0] > 1 && !dec(red(g.k)))).flatMap((g): TCand[] => {
    const t = yt({ k: red(g.k), b: g.b }, x, y), p = xs.map((q) => [q, sg(at1(g, q)), sg(at1(f, q))] as const).find(([, v, w]) => v !== undefined && v !== w);
    if (!p || seen1.includes(t)) return []; seen1.push(t);
    return [[t, `For ${x}${NB}=${NB}${p[0]} it gives ${y}${NB}=${NB}${p[1]}, not ${p[2]}.`]];
  });
}
const VX = [["x", "y"], ["n", "p"], ["a", "b"], ["m", "k"], ["s", "t"]];
type Tk = Op | "lin" | "dec";
const FN: Record<Tk, (r: Rnd) => Lin> = { "+": (r) => ({ k: W(1), b: int(r, 6, 45) }), "−": (r) => ({ k: W(1), b: -int(r, 4, 12) }), "×": (r) => ({ k: W(int(r, 3, 15)), b: 0 }), "÷": (r) => ({ k: [1, int(r, 2, 9)], b: 0 }), lin: (r) => ({ k: W(int(r, 2, 9)), b: re(() => { const b = int(r, 1, 15); return b; }) }), dec: (r) => ({ k: pick(r, [[1, 2], [3, 2], [5, 2], [7, 2], [1, 4], [5, 4]] as R[]), b: pick(r, [0, 0, 3, 5, 8]) }) };
/** x-values from small to great, not always one apart, so that the rule must be found across, not along the row */
const xsOf = (r: Rnd, f: Lin, n: number): number[] => { const q = f.k[1], lo = f.b < 0 ? Math.ceil((1 - f.b) / q) : 1, st = pick(r, [1, 2, 3]), a = lo + int(r, 0, 5); return Array.from({ length: n }, (_, i) => (a + i * st + (i === n - 1 && st < 3 ? int(r, 1, 4) : 0)) * q); };
const num = (v: R) => v[0] / v[1];
const tabP = (hx: string, hy: string, xs: (number | "?")[], ys: (number | "?")[]): Partial<Question> => ({ pic: { kind: "rtab", heads: [hx, hy], rows: [xs, ys], xy: true } });
type T2 = { f: Lin; x: string; y: string; xs: number[]; ys: number[] };
const tb = (r: Rnd, ks: Tk[], n = 4): T2 => re(() => { const f = FN[pick(r, ks)](r), [x, y] = pick(r, VX), xs = xsOf(r, f, n), ys = xs.map((q) => num(at1(f, q))); return ys.every((v) => v > 0 && v < 1000 && Number.isInteger(v * 100)) && !(f.k[0] === f.b && f.k[1] === 1) ? { f, x, y, xs, ys } : undefined; });
const rk = (v: number): R => red([Math.round(v * 100), 100]);
/** a missing number in the table of an equation */
const t9 = (ks: Tk[], back = false): Gen => (r, l) => {
  const t = tb(r, ks), i = int(r, 1, 3), { f } = t, [X0, Y0] = [t.xs[i], t.ys[i]], kd1: Kd = t.ys.some((v) => v % 1) && !back ? "d" : "w", e = yt(f, t.x, t.y), v = back ? X0 : Y0, k = num(f.k), diff = t.ys[i - 1] + (t.ys[1] - t.ys[0]) * (i > 1 ? 1 : 0);
  const c: [number, string][] = back ? [[Y0, "That is the other variable."], [k * Y0 + f.b, `The ${Y0} is ${t.y}, not ${t.x}.`], [f.b ? (Y0 + f.b) / k : Y0 * k, "Do the inverse operation."], [f.b ? Y0 / k : Y0 - k, "Do every step backward."], [(t.xs[i - 1] ?? 0) + 1, `The values of ${t.x} need not go up by 1.`]]
    : [[f.b ? k * (X0 + f.b) : X0 + k, f.b ? `Multiply first, then ${f.b > 0 ? "add" : "subtract"}.` : `${rhs(f, t.x)} means ${f.k[0] === 1 && f.k[1] > 1 ? `${t.x} divided by ${f.k[1]}` : `${dec(f.k)} times ${t.x}`}.`], [k * X0 - f.b, `Look at the sign in ${e}.`], [f.b ? k * X0 : X0 / k, f.b ? `The ${Math.abs(f.b)} is missing.` : "Use the operation of the equation."], [diff, `Do not only go on along the row: put ${t.x} = ${X0} in.`], [f.b && k !== 1 ? k + X0 + f.b : X0, `Put ${t.x} = ${X0} into the equation.`], [Y0 + k, `That is for ${t.x} = ${X0 + 1}.`], [Y0 - k, `That is for ${t.x} = ${X0 - 1}.`]];
  const show = put(rhs(f, t.x), { [t.x]: String(X0) });
  return vq6(l, form(r, `The table belongs to ${e}. Which number is missing?`, `Complete the table for ${e}. What is the missing number?`), rk(v), c.filter(([x]) => x > 0 && Number.isInteger(Math.round(x * 1e6) / 1e4)).map(([x, y]): RC => [rk(x), y]), `${show} = ${dec(rk(Y0))}${back ? `, so ${t.x} = ${X0}` : ""}.`, kd1, tabP(t.x, t.y, t.xs.map((q, j) => (back && j === i ? "?" : q)), t.ys.map((q, j) => (!back && j === i ? "?" : q))));
};
const t9F: Gen = (r, l) => {
  const t = tb(r, ["lin", "×"]), i = int(r, 0, 3), { f } = t, bad = re(() => { const v = t.ys[i] + pick(r, [-2, -1, 1, 2, num(f.k)]); return v > 0 && !t.ys.includes(v) ? v : undefined; }), ys = t.ys.map((v, j) => (j === i ? bad : v)), e = yt(f, t.x, t.y), ln = (j: number) => `${put(rhs(f, t.x), { [t.x]: String(t.xs[j]) })} = ${cm(t.ys[j])}`;
  return tq(l, form(r, `One value of ${t.y} in the table does not fit ${e}. Which one?`, `${who(r)} made this table for ${e}. One value of ${t.y} is wrong. Which one?`), cm(bad), t.ys.map((v, j): TCand => [cm(v), `This one is right: ${ln(j)}.`]).filter((_, j) => j !== i), `The right value is ${cm(t.ys[i])}: ${ln(i)}.`, tabP(t.x, t.y, t.xs, ys));
};
const e9 = (ks: Tk[]): Gen => (r, l) => {
  const t = tb(r, ks), x0 = t.xs[0], g = yt(t.f, t.x, t.y);
  return tq(l, form(r, "Which equation fits all the pairs in the table?", `Which equation gives ${t.y} for every ${t.x} in the table?`), g, eqc(r, t.f, t.xs, t.x, t.y), `For example, ${put(rhs(t.f, t.x), { [t.x]: String(x0) })} = ${dec(rk(t.ys[0]))}, and the other pairs fit too.`, tabP(t.x, t.y, t.xs, t.ys));
};
const e9F: Gen = (r, l) => {
  const t = tb(r, ["×", "lin", "+"]), q = re(() => { const q = int(r, 20, 60); return q > t.xs[3] + 3 ? q : undefined; }), k = num(t.f.k), v = k * q + t.f.b, d = t.ys[1] - t.ys[0];
  return nq(l, form(r, `The table goes on with the same rule. What is ${t.y} for ${t.x} = ${q}?`, `Find the rule of the table. Which ${t.y} belongs to ${t.x} = ${q}?`), v, shuffled(r, [[t.ys[3] + d, `That is only one step further; ${t.x} jumps to ${q}.`], [t.ys[3] + q - t.xs[3], k === 1 ? "Use the rule from the table." : `${t.y} does not grow by 1 when ${t.x} grows by 1.`], ...(t.f.b && k !== 1 ? [[k * q, `The ${t.f.b} is missing.`], [k * (q + t.f.b), "Multiply first, then add."]] : [[q + (t.ys[0] - t.xs[0]), "This rule fits only the first pair."], [q * (t.f.b || 1), "This rule does not fit the pairs."]]) as [number, string][]]), `The rule is ${yt(t.f, t.x, t.y)}, and ${put(rhs(t.f, t.x), { [t.x]: String(q) })} = ${cm(v)}.`, 1, tabP(t.x, t.y, t.xs, t.ys));
};

// ======================= 4.8.2 variables in tables and graphs =======================
const prT = (r: Rnd) => { const [p, k, s] = prE(r), a = int(r, 1, 3), xs = [a, a + 1, a + 2, a + 4]; return { p, k, s, xs, ys: xs.map((x) => x * k) }; };
const prG = (r: Rnd, k0 = 0) => { const p = pick(r, PRS), k = k0 || re(() => { const k = pick(r, [5, 6, 8, 10, 12, 15, 20, 25]); return k >= p.lo && k <= p.hi ? k : undefined; }), g: Partial<Question> = { pic: { kind: "plane", x: 6, y: 6, sy: k, lns: [{ p: [0, 1, 2, 3, 4, 5, 6].map((x) => [x, k * x] as [number, number]) }], xl: p.il, yl: p.dl } }; return { p, k, g }; };
const q8A: Gen = (r, l) => {
  const { p, k, s, xs, ys } = prT(r), dep = r() < 0.5, g = dep ? p.dh : p.ih, kd1 = dep ? "dependent" : "independent"; void k;
  return tq(l, `${s} The table shows ${p.i} and ${p.d}. ${form(r, `Which row holds the ${kd1} variable?`, `Where do you find the ${kd1} variable?`)}`, `The row “${g}”`, shuffled(r, [[`The row “${dep ? p.ih : p.dh}”`, `That is the ${dep ? "independent" : "dependent"} variable.`], ["Both rows", "One of the two depends on the other."], ["Neither row", "Both rows hold a variable, and one of them depends on the other."]] as TCand[]), DEP(p), tabP(p.ih, p.dh, xs, ys));
};
const q8B: Gen = (r, l) => {
  const { p, g } = prG(r), ax = r() < 0.5, N = `${p.dl} is ${p.d}, and ${p.il} is ${p.i}.`, T = (h: boolean, d: string) => `The ${h ? "horizontal" : "vertical"} axis, with ${d}`;
  return tq(l, `In this graph, ${N} ${form(r, `Which axis shows the ${ax ? "independent" : "dependent"} variable?`, `Where do you read the ${ax ? "independent" : "dependent"} variable?`)}`, T(ax, ax ? p.il : p.dl), shuffled(r, [[T(!ax, ax ? p.dl : p.il), `That is the ${ax ? "dependent" : "independent"} variable.`], [T(ax, ax ? p.dl : p.il), "Read the letter at the end of this axis again."], [T(!ax, ax ? p.il : p.dl), "Read the letter at the end of this axis again."]] as TCand[]), `${DEP(p)} The independent variable stands on the horizontal axis.`, g);
};
const q8C: Gen = (r, l) => {
  const { p, k, xs, ys } = prT(r), i = int(r, 1, 3), dep = r() < 0.6, v = dep ? ys[i] : xs[i];
  return nq(l, `The table shows ${p.i} and ${p.d}. ${dep ? form(r, `What is the dependent variable when the independent variable is ${xs[i]}?`, `The independent variable is ${xs[i]}. How large is the dependent variable?`) : form(r, `What is the independent variable when the dependent variable is ${ys[i]}?`, `The dependent variable is ${ys[i]}. How large is the independent variable?`)}`, v, shuffled(r, [[dep ? xs[i] : ys[i], `That is the ${dep ? "independent" : "dependent"} variable itself.`], [dep ? ys[i - 1] : xs[i - 1], "Look at the right column."], [dep ? ys[i] + k : xs[(i + 1) % 4], "Look at the right column."], [dep ? xs[i] + k : ys[i] - k, "Read the number in the table."]]), DEP(p), 1, tabP(p.ih, p.dh, xs, ys));
};
const q8D: Gen = (r, l) => {
  const { p, k, g } = prG(r), x = int(r, 2, 6), dep = r() < 0.6, v = dep ? k * x : x;
  return nq(l, `The graph shows how ${p.d}, ${p.dl}, depends on ${p.i}, ${p.il}. ${dep ? form(r, `What is ${p.dl} when ${p.il} is ${x}?`, `Read ${p.dl} for ${p.il} = ${x}.`) : form(r, `What is ${p.il} when ${p.dl} is ${k * x}?`, `For which ${p.il} is ${p.dl} = ${k * x}?`)}`, v, shuffled(r, dep ? [[k * (x - 1), "Go up from the right number on the horizontal axis."], [k * (x + 1), "Go up from the right number on the horizontal axis."], [x + k, "Read the number on the vertical axis."], [x, `That is ${p.il}.`]] : [[x - 1, "Go down from the point to the horizontal axis."], [x + 1, "Go down from the point to the horizontal axis."], [k, `That is ${p.dl} for ${p.il} = 1.`]]), `The point (${x},${NB}${k * x}) is on the line.`, 1, g);
};
const q8E: Gen = (r, l) => {
  const { p, k, xs, ys } = prT(r), j = int(r, 2, 4);
  return nq(l, `The table shows ${p.i} and ${p.d}. ${form(r, `The independent variable grows by ${j}. By how much does the dependent variable grow?`, `How much does the dependent variable change when the independent variable goes up by ${j}?`)}`, k * j, shuffled(r, [[k, "That is for a change of 1."], [j, "That is the change of the independent variable."], [k + j, `Multiply ${k} by ${j}, do not add.`], [ys[1], "That is a value, not a change."], [k * (j + 1), `That is for a change of ${j + 1}.`]]), `For 1 more, it grows by ${k}, and ${j} ${X} ${k} = ${k * j}.`, 1, tabP(p.ih, p.dh, xs, ys));
};
const q8F: Gen = (r, l) => {
  const { p, k, s, xs, ys } = prT(r), i = pick(r, [0, 1, 2]), T = (h: string, v: string) => `${cap1(h)} across, ${v} up`, sh = (t: string) => t.replace("the number of ", "").replace("all ", "").replace("the ", ""), [a, b] = [sh(p.i), sh(p.d)], [c, d] = [xs[i], ys[i]];
  if (r() < 0.5) return tq(l, `${s} ${form(r, "You draw a graph of this table. What goes on the two axes?", "How do you label the axes for a graph of this table?")}`, T(a, b), shuffled(r, [[T(b, a), "The independent variable goes across."], [T(a, sh(p.c)), `${cap1(p.c)} stays the same.`], [T(sh(p.c), b), `${cap1(p.c)} stays the same.`]] as TCand[]), DEP(p), tabP(p.ih, p.dh, xs, ys));
  return tq(l, `The table shows ${p.i} and ${p.d}. ${form(r, `The independent variable is ${c}. Which point do you draw?`, `Which point stands for the column with ${c} ${p.ih.toLowerCase()}?`)}`, `(${c}, ${d})`, shuffled(r, [[`(${d}, ${c})`, "The independent variable comes first."], [`(${c}, ${d + k})`, "Look at the right column."], [`(${c}, ${c + k})`, "Read the number in the table."], [`(${c + 1}, ${d})`, "Look at the right column."]] as TCand[]), "The independent variable goes across, so it comes first.", tabP(p.ih, p.dh, xs, ys));
};

// ======================= 4.9.3 a value from an equation, in stories (Metric and US) =======================
type Fm = { f: Lin; x: string; y: string; t: string; fw: (x: string) => string; bk: (y: string) => string; more: (d: number) => string; xs: [number, number] };
const FMS: ((r: Rnd) => Fm)[] = [
  (r) => ({ f: { k: W(int(r, u(11, 6), u(19, 12)) * 5), b: 0 }, x: "t", y: "d", t: `# gives the distance d in ${many("km")} that a train goes in t hours.`, fw: (x) => `How many ${many("km")} does it go in ${x} hours?`, bk: (y) => `How many hours does it need for ${am(y, "km")}?`, more: (d) => `How many ${many("km")} more does it go if it drives ${d} hours longer?`, xs: [3, 9] }),
  (r) => ({ f: { k: W(int(r, u(12, 7), u(28, 11))), b: 0 }, x: "t", y: "w", t: `# gives the water w in ${many("L")} that a pump moves in t minutes.`, fw: (x) => `How many ${many("L")} does it move in ${x} minutes?`, bk: (y) => `How many minutes does it need for ${am(y, "L")}?`, more: (d) => `How many ${many("L")} more does it move in ${d} extra minutes?`, xs: [6, 30] }),
  (r) => ({ f: { k: pick(r, [[7, 2], [9, 2], [11, 2], [13, 2], [5, 2]] as R[]), b: 0 }, x: "h", y: "d", t: `# gives the distance d in ${many("km")} that a hiker walks in h hours.`, fw: (x) => `How many ${many("km")} does the hiker walk in ${x} hours?`, bk: (y) => `How many hours does the hiker need for ${am(y, "km")}?`, more: (d) => `How many ${many("km")} more does the hiker walk in ${d} extra hours?`, xs: [2, 8] }),
];
const FM2: ((r: Rnd) => Fm)[] = [
  (r) => ({ f: { k: W(int(r, 2, 6)), b: int(r, 12, 45) }, x: "d", y: "c", t: `# gives the cost c in dollars for a van that is rented for a trip of d ${many("km")}.`, fw: (x) => `How many dollars does a trip of ${am(x, "km")} cost?`, bk: (y) => `How many ${many("km")} long is a trip that costs $${y}?`, more: (d) => `How many dollars more does a trip cost that is ${am(String(d), "km")} longer?`, xs: [8, 40] }),
  (r) => ({ f: { k: W(int(r, u(4, 2), u(9, 4))), b: int(r, u(12, 4), u(30, 11)) }, x: "w", y: "h", t: `# gives the height h of a plant in ${many("cm")} after w weeks.`, fw: (x) => `How many ${many("cm")} tall is the plant after ${x} weeks?`, bk: (y) => `After how many weeks is the plant ${am(y, "cm")} tall?`, more: (d) => `How many ${many("cm")} does the plant grow in ${d} weeks?`, xs: [3, 12] }),
  (r) => ({ f: { k: W(int(r, 3, 9)), b: int(r, 15, 60) }, x: "m", y: "w", t: `# gives the water w in ${many("L")} in a tank after m minutes.`, fw: (x) => `How many ${many("L")} are in the tank after ${x} minutes?`, bk: (y) => `After how many minutes are there ${am(y, "L")} in the tank?`, more: (d) => `How many ${many("L")} flow into the tank in ${d} minutes?`, xs: [5, 25] }),
];
const fmE = (r: Rnd, l: typeof FMS) => { const m = pick(r, l)(r), x = int(r, ...m.xs), v = at1(m.f, x), e = yt(m.f, m.x, m.y); return { m, x, v: red(v), e, T: `The equation ${m.t.replace("#", e)}`, k: m.f.k, b: m.f.b }; };
const f9 = (l0: typeof FMS): Gen => (r, l) => {
  const { m, x, v, e, T, k, b } = fmE(r, l0), kd1: Kd = k[1] > 1 ? "d" : "w", kt = dec(k)!;
  return vq6(l, `${T} ${m.fw(String(x))}`, v, shuffled(r, b ? [[fMul(k, W(x)), `The ${b} is missing.`], [fMul(k, W(x + b)), "Multiply first, then add."], [W(k[0] + b + x), `${rhs(m.f, m.x)} means ${kt} times ${m.x}, plus ${b}.`], [W(b * x + k[0]), "The two numbers of the equation are switched."]] : [[fAdd(k, W(x)), `${kt}${m.x} means ${kt} times ${m.x}, not ${kt} plus ${m.x}.`], [fMul(k, W(x + 1)), `Put ${x} in for ${m.x}, not ${x + 1}.`], [fMul(k, W(x - 1)), `Put ${x} in for ${m.x}, not ${x - 1}.`], [DO["×"](v, W(10)), "Check the place value."]] as RC[]), `Put ${m.x} = ${x} into ${e}: ${put(rhs(m.f, m.x), { [m.x]: String(x) })} = ${dec(v)}.`, kd1);
};
const b9 = (l0: typeof FMS): Gen => (r, l) => {
  const { m, x, v, e, T, k, b } = re(() => { const z = fmE(r, l0); return z.k[1] === 1 || z.x % 2 === 0 ? z : undefined; }), y = num(v), kn = num(k), kt = dec(k)!, y1 = y - b;
  return nq(l, `${T} ${m.bk(cm(y))}`, x, shuffled(r, [[y * kn, `Divide by ${kt}, do not multiply.`], ...(b ? [[Math.round(y / kn), `First subtract the ${b}.`], [y1, `Divide by ${kt} too.`], [Math.round((y + b) / kn), `Subtract the ${b}, do not add it.`]] : [[y - kn, `${kt}${m.x} means ${kt} times ${m.x}, so divide.`], [x + 10, "Check the tens."]]) as [number, string][], ...[x > 4 ? x - 2 : x - 1, x > 4 ? x - 3 : x + 3, x + 2].map((z): [number, string] => [z, `Put it in: for ${m.x} = ${z}, ${m.y} is ${cm(kn * z + b)}.`])]), `${b ? `${cm(y)} ${M} ${b} = ${cm(y1)}, and ${cm(y1)}` : cm(y)} ${D} ${kt} = ${x}. So ${e} is true for ${m.x} = ${x}.`);
};
const m9: Gen = (r, l) => {
  const { m, T, k, b } = fmE(r, FM2), d = int(r, 3, 9), kn = num(k);
  return nq(l, `${T} ${m.more(d)}`, kn * d, shuffled(r, [[kn * d + b, `The ${b} is there from the start, so it is not part of the change.`], [kn, "That is for 1 only."], [b, "That is the amount at the start."], [kn + d, `Multiply ${kn} by ${d}, do not add.`], [b * d, `The ${b} does not change with ${m.x}.`]]), `For 1 more, ${m.y} grows by ${kn}, and ${kn} ${X} ${d} = ${kn * d}.`);
};

/** two vans for the same trip */
const o9: Gen = (r, l) => {
  const [k1, b1, k2, b2, x] = re(() => { const [k1, k2, b1, b2, x] = [int(r, 2, 5), int(r, 3, 8), int(r, 20, 60), int(r, 5, 40), int(r, 8, 30)]; return k2 > k1 && b1 > b2 + 5 && Math.abs(k1 * x + b1 - k2 * x - b2) > 4 ? [k1, b1, k2, b2, x] : undefined; }), [p, q] = [k1 * x + b1, k2 * x + b2], d = Math.abs(p - q);
  return nq(l, `For a trip of d ${many("km")}, van A costs ${k1}d + ${b1} dollars and van B costs ${k2}d + ${b2} dollars. ${form(r, `How many dollars do you save with the cheaper van on a trip of ${am(String(x), "km")}?`, `What is the difference between the two costs, in dollars, for ${am(String(x), "km")}?`)}`, d, shuffled(r, [[(k2 - k1) * x, "That compares only the cost of the distance."], [b1 - b2, "That compares only the fixed costs."], [k2 - k1, `That is the difference for 1 ${many("km") === "miles" ? "mile" : "kilometer"} only.`], [Math.min(p, q), "That is the cost of the cheaper van."], [Math.max(p, q), "That is the cost of the other van."]]), `Van A: ${k1} ${X} ${x} + ${b1} = ${p}. Van B: ${k2} ${X} ${x} + ${b2} = ${q}. The difference is ${Math.max(p, q)} ${M} ${Math.min(p, q)} = ${d}.`);
};

// ======================= 4.9.4 write a two-variable equation =======================
type Sw = { f: Lin; t: string; x: string; y: string };
const SWM: ((r: Rnd) => Sw)[] = PRS.map((p) => (r: Rnd): Sw => { const k = int(r, p.lo, p.hi); return { f: { k: W(k), b: 0 }, t: `${p.s(who(r), k)} Let ${p.il} be ${p.i} and ${p.dl} ${p.d}.`, x: p.il, y: p.dl }; });
const SWA: ((r: Rnd) => Sw)[] = [
  (r) => { const b = int(r, 5, 15); return { f: { k: W(1), b }, t: `An online store adds $${b} for shipping to every order of p dollars. Let c be the total cost.`, x: "p", y: "c" }; },
  (r) => { const b = int(r, 3, 12), n = who(r); return { f: { k: W(1), b: -b }, t: `${n}'s sister is ${b} years younger than ${n}. Let n be ${n}'s age and s the sister's age.`, x: "n", y: "s" }; },
  (r) => { const b = int(r, 5, 25); return { f: { k: W(1), b: -b }, t: `With a coupon, every pair of shoes costs $${b} less. Let p be the old price and n the new price.`, x: "p", y: "n" }; },
  (r) => { const b = int(r, 12, 40), n = who(r); return { f: { k: W(1), b }, t: `${n} always scores ${b} points more than the computer. Let c be the computer's points and s ${n}'s points.`, x: "c", y: "s" }; },
];
const SWD: ((r: Rnd) => Sw)[] = [
  (r) => { const k = int(r, 3, 12); return { f: { k: [1, k], b: 0 }, t: `${k} friends share every bill equally. Let b be the bill and p the part of each friend.`, x: "b", y: "p" }; },
  (r) => { const k = int(r, 3, 12); return { f: { k: [1, k], b: 0 }, t: `A factory packs its balls into boxes of ${k}. Let n be the number of balls and b the number of full boxes.`, x: "n", y: "b" }; },
  (r) => { const k = int(r, 3, 12); return { f: { k: [1, k], b: 0 }, t: `One adult goes with every ${k} children on a trip. Let c be the number of children and a the number of adults.`, x: "c", y: "a" }; },
];
const SWL: ((r: Rnd) => Sw)[] = [
  (r) => { const [k, b] = [int(r, 2, 6), int(r, 7, 18)]; return { f: { k: W(k), b }, t: `Entry to a fair costs $${b}, and every ride costs $${k}. Let r be the number of rides and c the total cost.`, x: "r", y: "c" }; },
  (r) => { const [k, b] = [int(r, 5, 18), int(r, 20, 75)]; return { f: { k: W(k), b }, t: `${who(r)} has $${b} and saves $${k} every week. Let w be the number of weeks and s the savings.`, x: "w", y: "s" }; },
  (r) => { const [k, b] = [int(r, 4, 12), int(r, 13, 40)]; return { f: { k: W(k), b }, t: `A climbing club takes $${b} once and then $${k} for every visit. Let v be the number of visits and c the total cost.`, x: "v", y: "c" }; },
];
const SWN: ((r: Rnd) => Sw)[] = [
  (r) => { const [k, b] = [int(r, 12, 25), int(r, 25, 48) * 10]; return { f: { k: W(-k), b }, t: `A book has ${b} pages, and ${who(r)} reads ${k} pages every day. Let d be the number of days and p the pages that are left.`, x: "d", y: "p" }; },
  (r) => { const [k, b] = [int(r, 3, 7), int(r, 8, 20) * 5]; return { f: { k: W(-k), b }, t: `There are $${b} on a gift card, and every snack costs $${k}. Let n be the number of snacks and m the money left on the card.`, x: "n", y: "m" }; },
  (r) => { const [k, b] = [int(r, 4, 9), int(r, 12, 30) * 5]; return { f: { k: W(-k), b }, t: `A printer has ${b} sheets of paper and uses ${k} sheets every minute. Let m be the number of minutes and s the sheets that are left.`, x: "m", y: "s" }; },
];
const swQ = (l0: typeof SWM): Gen => (r, l) => {
  const s = pick(r, l0)(r), k = s.f.k[1] > 1 ? s.f.k[1] : 1, kk = s.f.k[0], b = s.f.b, xs = [2, 5, 9].map((x) => (x + (b < 0 ? -b : 0)) * k), sw: Lin[] = kk < 0 ? [{ k: W(-kk), b }, { k: W(-kk), b: -b }, { k: W(-b), b: -kk }] : [];
  const good = (c: TCand[]) => c.filter(([o]) => !(kk < 0 && o === `${s.y} = ${rhs({ k: W(-b), b: -kk }, s.x)}`));
  const rev = yt(s.f, s.y, s.x), x0 = xs[0], y0 = sg(at1(s.f, x0));
  const c = good(eqc(r, s.f, xs, s.x, s.y, sw)); if (r() < 0.6) c.splice(int(r, 0, 1), 0, [rev, `The two variables are switched: ${s.y} depends on ${s.x}.`]);
  return tq(l, `${s.t} ${form(r, "Which equation is right?", `Which equation gives ${s.y} for every ${s.x}?`)}`, yt(s.f, s.x, s.y), c, `For example, ${s.x} = ${x0} gives ${put(rhs(s.f, s.x), { [s.x]: String(x0) })} = ${y0}.`);
};
const PHY: ((r: Rnd) => [Lin, string])[] = [
  (r) => { const [k, b] = [int(r, 2, 9), int(r, 3, 20)]; return [{ k: W(k), b }, `${b} more than ${k} times #`]; }, (r) => { const [k, b] = [int(r, 2, 9), int(r, 3, 20)]; return [{ k: W(k), b: -b }, `${b} less than ${k} times #`]; },
  (r) => { const [k, b] = [int(r, 2, 9), int(r, 3, 20)]; return [{ k: W(k), b }, `the sum of ${b} and the product of ${k} and #`]; }, (r) => { const [k, b] = [int(r, 2, 6), int(r, 3, 9)]; return [{ k: W(k), b: k * b }, `${k} times the sum of # and ${b}`]; },
];
const w9F: Gen = (r, l) => {
  const [x, y] = pick(r, VX), [f, t] = pick(r, PHY)(r), sum = t.includes("the sum of #"), k = f.k[0], b = f.b, xs = [4, 7, 11], fp = sum ? nb(`${y} = ${k}(${x} + ${b / k})`) : yt(f, x, y), xw = sum ? [{ k: f.k, b: b / k }, { k: W(1), b }] as Lin[] : [{ k: W(1), b: k * b }] as Lin[];
  const c = eqc(r, f, xs, x, y, xw); if (!sum && b > 0) c.unshift([nb(`${y} = ${k}(${x} + ${b})`), `Only ${x} is multiplied by ${k}, not the ${b}.`]); if (!sum && b < 0) c.unshift([nb(`${y} = ${-b} ${M} ${k}${x}`), `“${-b} less than” means that ${-b} is subtracted.`]);
  return tq(l, form(r, `“The number ${y} is ${t.replace("#", x)}.” Which equation says this?`, `Write as an equation: ${y} is ${t.replace("#", x)}.`), fp, shuffled(r, c.slice(0, 4)), sum ? `First comes the sum ${x} + ${b / k}, and then all of it is multiplied by ${k}.` : `First ${k} times ${x}, and then ${b > 0 ? `add ${b}` : `subtract ${-b}`}.`);
};

// ======================= 4.9.5 relationships in stories =======================
const r5A: Gen = (r, l) => {
  const s = pick(r, SWL)(r), x = int(r, 4, 15), k = s.f.k[0], b = s.f.b, v = k * x + b;
  return nq(l, `${s.t} ${form(r, `What is ${s.y} for ${s.x} = ${x}?`, `How large is ${s.y} if ${s.x} = ${x}?`)}`, v, shuffled(r, [[k * x, `The ${b} at the start is missing.`], [(k + b) * x, `The ${b} is there only once.`], [k + b + x, `The ${k} is there for each one, so multiply.`], [b * x + k, "The two numbers are switched."]]), `${yt(s.f, s.x, s.y)}, and ${put(rhs(s.f, s.x), { [s.x]: String(x) })} = ${v}.`);
};
const r5B: Gen = (r, l) => {
  const s = pick(r, [...SWL, ...SWN])(r), k = Math.abs(s.f.k[0]), dn = s.f.k[0] < 0, j = int(r, 2, 6), T = (n: number, d: boolean) => `It ${d ? "falls" : "grows"} by ${n}`;
  return tq(l, `${s.t} ${form(r, `How does ${s.y} change when ${s.x} grows by ${j}?`, `What happens to ${s.y} if ${s.x} grows by ${j}?`)}`, T(k * j, dn), shuffled(r, [[T(k * j, !dn), `It becomes ${dn ? "less" : "more"}.`], [T(k, dn), "That is for a change of 1."], [T(k * j + s.f.b, dn), `The ${s.f.b} is there from the start and does not change.`], [T(j, dn), `Each step of 1 changes ${s.y} by ${k}.`]] as TCand[]), `Each step of 1 changes ${s.y} by ${k}, and ${j} ${X} ${k} = ${j * k}.`);
};
const KS: [string, string, string, string, number, number, string][] = [["tickets cost $", "", "t", "c", 6, 18, "the cost in dollars"], ["boxes hold ", " pencils", "b", "p", 8, 36, "the number of pencils"], ["pages have ", " lines", "p", "n", 21, 45, "the number of lines"], ["crates weigh as much as ", " bricks", "c", "b", 7, 25, "the number of bricks"], ["rows have ", " seats", "r", "s", 11, 32, "the number of seats"]];
const r5C: Gen = (r, l) => {
  const [t, un, x, y, lo, hi, res] = pick(r, KS), th = t.split(" ")[0], k = int(r, lo, hi), n = re(() => { const n = int(r, 3, 12); return n !== k ? n : undefined; }), f: Lin = { k: W(k), b: 0 };
  return tq(l, `${n} equal ${t}${cm(n * k)}${un}. ${form(r, `Which equation gives ${res}, ${y}, for ${x} ${th}?`, `Let ${y} be ${res} for ${x} ${th}. Which equation is right?`)}`, yt(f, x, y), shuffled(r, [[yt({ k: W(n), b: 0 }, x, y), `First find the number for 1: ${cm(n * k)} ${D} ${n}.`], [yt({ k: W(1), b: n * k - n }, x, y), "That fits this one pair only."], [nb(`${x} = ${k}${y}`), "The two variables are switched."], [yt({ k: W(n * k), b: 0 }, x, y), `The ${cm(n * k)} belongs to ${n}, not to 1.`]] as TCand[]), `For 1 it is ${cm(n * k)} ${D} ${n} = ${k}.`);
};
const r5D: Gen = (r, l) => {
  const [t, un, , , lo, hi, res] = pick(r, KS), k = int(r, lo, hi), n = int(r, 3, 9), m = re(() => { const m = int(r, 4, 21); return m % n && m !== n ? m : undefined; }), th = t.split(" ")[0];
  return nq(l, `${n} equal ${t}${cm(n * k)}${un}. ${form(r, `What is ${res} for ${m} ${th}?`, `Find ${res} for ${m} ${th}.`)}`, m * k, shuffled(r, [[n * k + m - n, "Adding the difference does not work here: every one counts the same."], [k, "That is for 1 only."], [m * n, `First find the number for 1: ${cm(n * k)} ${D} ${n}.`], [(m + 1) * k, `That is for ${m + 1}.`], [(m - 1) * k, `That is for ${m - 1}.`]]), `For 1 it is ${cm(n * k)} ${D} ${n} = ${k}, and ${m} ${X} ${k} = ${cm(m * k)}.`);
};
const TWO: [string, string, string][] = [["skating rink", "hour", "hours"], ["trampoline park", "visit", "visits"], ["video game club", "game", "games"]];
const r5E: Gen = (r, l) => {
  const [t, s, p] = pick(r, TWO), [k, d, n] = [int(r, 2, 6), int(r, 2, 4), int(r, 3, 12)], b = d * n;
  return nq(l, `One ${t} takes $${b} for entry and $${k} for every ${s}. Another one has no entry fee and takes $${k + d} for every ${s}. ${form(r, `For how many ${p} is the cost the same?`, `After how many ${p} have both cost the same?`)}`, n, shuffled(r, [[b, "That is the entry fee."], [Math.round(b / (k + d)), `The first one also takes $${k} for every ${s}.`], [Math.round(b / k), `Compare the two prices for one ${s}.`], [d, `That is the difference for one ${s}.`]]), `Every ${s}, the second one costs $${d} more. ${b} ${D} ${d} = ${n}.`);
};
const r5F: Gen = (r, l) => {
  const s = pick(r, SWN)(r), k = -s.f.k[0], b = s.f.b, x = re(() => { const x = int(r, 3, 14); return b - k * x > 5 ? x : undefined; }), v = b - k * x;
  return nq(l, `${s.t} ${form(r, `For which ${s.x} is ${s.y} = ${v}?`, `What is ${s.x} when ${s.y} is ${v}?`)}`, x, shuffled(r, [[Math.round(v / k), `${v} is what is left, not what was used.`], [b - v, `Divide by ${k} too.`], [Math.round((b + v) / k), `Subtract ${v} from ${b}, do not add.`], [Math.round(b / k), `Then nothing would be left.`]]), `${b} ${M} ${v} = ${b - v}, and ${b - v} ${D} ${k} = ${x}.`);
};

// ======================= 4.10 tables, graphs, equations =======================
type Gr = { f: Lin; sx: number; sy: number; p: [number, number][] };
/** a line through points of the grid, 6 spaces up */
const gr = (r: Rnd, o: { b: boolean; sx?: number[]; sy?: number[]; n?: number; k?: number[]; bs?: number[] }): Gr => re(() => {
  const k = pick(r, o.k ?? [1, 2, 3]), b = o.b ? pick(r, o.bs ?? [1, 2, 3]) : 0, sx = pick(r, o.sx ?? [1]), sy = pick(r, o.sy ?? [1]), X1 = o.n ?? 6, p = Array.from({ length: X1 + 1 }, (_, i) => [i, k * i + b]).filter(([, y]) => y <= 6), f = { k: red([k * sy, sx]), b: b * sy };
  return p.length >= 3 && f.k[1] <= 2 && !(f.k[0] === f.k[1] && !b) && !(f.k[1] === 1 && f.k[0] === f.b) ? { f, sx, sy, p: p.map(([x, y]) => [x * sx, y * sy] as [number, number]) } : undefined;
});
const plG = (g: Gr, more: object = {}, X1 = 6): CountPic => ({ kind: "plane", x: X1, y: 6, ...(g.sx > 1 ? { sx: g.sx } : {}), ...(g.sy > 1 ? { sy: g.sy } : {}), lns: [{ p: g.p }], ...more });
const pr = ([x, y]: [number, number]) => `(${x},${NB}${y})`;
const exPt = (f: Lin, x: string, [a, b]: [number, number]) => `The point ${pr([a, b])} fits: ${put(rhs(f, x), { [x]: String(a) })} = ${b}.`;
const SYS = [1, 2, 5, 10];
const x1A = (b: boolean, sy: number[], sx: number[], tab: boolean): Gen => (r, l) => {
  const g = gr(r, { b, sy, sx, ...(b ? {} : { k: [1, 2, 3] }) }), pts = g.p.filter(([x]) => x > 0), rows = (b ? g.p : pts).slice(0, 4);
  return tq(l, tab ? form(r, "The table shows points of the line. Which equation belongs to the graph?", "Use the table to find the equation of the graph. Which one is it?") : form(r, "Make a table from the points of this line. Which equation do you find?", "Which equation belongs to this graph?"), yt(g.f, "x", "y"), eqc(r, g.f, [...pts.map(([x]) => x), 0], "x", "y"), exPt(g.f, "x", pts[1] ?? pts[0]), { pic: plG(g, tab ? { tab: { head: ["x", "y"], rows } } : {}) });
};
const x1C: Gen = (r, l) => {
  const g = gr(r, { b: r() < 0.6, sy: SYS }), i = int(r, 1, Math.min(3, g.p.length - 1)), rows = g.p.slice(0, 4), [x, y] = rows[i], dx = r() < 0.35 && x > 0;
  return nq(l, form(r, "The table and the graph belong together. Which number is missing?", "Read the graph. Which number belongs in the red box?"), dx ? x : y, shuffled(r, dx ? [[y, "That is y."], [x + 1, "Go straight down from the point."], [x - 1, "Go straight down from the point."]] : [[y + g.sy, "Go straight to the left from the point."], [y - g.sy, "Go straight to the left from the point."], [x, "That is x."]]), `The point ${pr([x, y])} is on the line.`, 1, { pic: plG(g, { tab: { head: ["x", "y"], rows, ask: [i, dx ? 0 : 1] } }) });
};
const x1F: Gen = (r, l) => {
  const g = gr(r, { b: r() < 0.6, sy: [1, 2, 5] }), x = int(r, 12, 40), k = num(g.f.k), v = k * x + g.f.b, last = g.p[g.p.length - 1];
  return nq(l, form(r, `The line goes on in the same way. What is y for x = ${x}?`, `Find the rule of this graph. Which y belongs to x = ${x}?`), v, shuffled(r, [[last[1] + x - last[0], "Here y does not grow by 1 when x grows by 1."], ...(g.f.b ? [[k * x, `At x = 0, y is already ${g.f.b}.`], [k * (x + g.f.b), "Multiply first, then add."]] : [[x + k, `Here y is ${k} times x.`]]) as [number, string][], [v + k, `That is for x = ${x + 1}.`], [v - k, `That is for x = ${x - 1}.`]].filter(([, t]) => !(k === 1 && String(t).includes("not grow by 1"))) as [number, string][]), `The equation is ${yt(g.f, "x", "y")}, and ${put(rhs(g.f, "x"), { x: String(x) })} = ${v}.`, 1, { pic: plG(g) });
};
const LK = (r: Rnd): Lin => ({ k: W(int(r, 2, 8)), b: pick(r, [0, 1, 2, 3, 4, 5, 7]) });
const x2B = (not: boolean): Gen => (r, l) => {
  const f = re(() => { const f = LK(r); return f.b !== f.k[0] ? f : undefined; }), e = yt(f, "x", "y"), k = f.k[0], xs = four(r, 4, (q) => int(q, 1, 9)), y = (x: number) => k * x + f.b, s = (x: number) => `${put(rhs(f, "x"), { x: String(x) })} = ${y(x)}`;
  if (not) { const b = y(xs[0]) + pick(r, [-1, 1, f.b || 2]); return tq(l, form(r, `Which point does NOT lie on the graph of ${e}?`, `Three of these points are on the graph of ${e}. Which one is not?`), pr([xs[0], b]), xs.slice(1).map((x): TCand => [pr([x, y(x)]), `This point fits: ${s(x)}.`]), `${s(xs[0])}, not ${b}.`); }
  const [a, c, d, g] = xs, bad: [number, number][] = [[y(a), a], [c, f.b ? k * c : c + k], [d, f.b ? k * (d + f.b) : y(d) + 1], [g, y(g) - 1]];
  return tq(l, form(r, `Which point lies on the graph of ${e}?`, `You plot a table for ${e}. Which point do you draw?`), pr([a, y(a)]), shuffled(r, bad.filter(([p, q]) => q !== y(p))).map((p): TCand => [pr(p), p[0] === y(a) && p[1] === a ? "The two numbers are switched: x comes first." : `${s(p[0])}, not ${p[1]}.`]), `${s(a)}.`);
};
const x2C: Gen = (r, l) => {
  const f = re(() => { const f = LK(r); return f.b ? f : undefined; }), k = f.k[0], x0 = pick(r, [[0, 1, 2, 3], [1, 2, 3, 4], [0, 1, 2, 4], [1, 3, 5, 7], [0, 2, 4, 6]]), i = int(r, 1, 3), y = (x: number) => k * x + f.b, x = x0[i];
  return tq(l, form(r, `Complete the table for ${yt(f, "x", "y")}. Which point does the column with the question mark give?`, `The table is for ${yt(f, "x", "y")}. Find the missing y. Which point do you plot?`), pr([x, y(x)]), shuffled(r, [[pr([y(x), x]), "The two numbers are switched: x comes first."], [pr([x, k * x]), `The ${f.b} is missing.`], [pr([x, k * (x + f.b)]), "Multiply first, then add."], [pr([x, y(x) + 1]), "Work out y again."]] as TCand[]), `${put(rhs(f, "x"), { x: String(x) })} = ${y(x)}.`, tabP("x", "y", x0, x0.map((q, j) => (j === i ? "?" : y(q)))));
};
/** graphs as answers: a line through grid points, on a small plane */
type Go = { t: string; pic: CountPic };
const PX = 5, goOf = (p: [number, number][], sx = 1, sy = 1, more: object = {}): Go | undefined => { const q = p.filter(([x, y]) => x >= 0 && y >= 0 && x <= PX * sx && y <= 6 * sy && x % sx === 0 && y % sy === 0); return q.length >= 3 || (q.length === 2 && p.length > 3) ? { t: `Line through ${q.slice(0, 3).map(pr).join(", ")}`, pic: { kind: "plane", x: PX, y: 6, ...(sx > 1 ? { sx } : {}), ...(sy > 1 ? { sy } : {}), lns: [{ p: q }], ...more } } : undefined; };
/** four graphs, one of them for y = kx + b */
const goQ = (r: Rnd, l: Level, q: string, g: Gr, why: string, more: object = {}): Question | undefined => {
  const { f, sx, sy } = g, k = num(f.k) * sx / sy, b = f.b / sy, xs = [0, 1, 2, 3, 4, 5], P = (k1: number, b1: number) => goOf(xs.map((x) => [x * sx, (k1 * x + b1) * sy]), sx, sy, more), ok = P(k, b); if (!ok) return undefined;
  const c: [Go | undefined, string][] = shuffled(r, [[goOf(xs.map((x) => [(k * x + b) * sx, x * sy] as [number, number]), sx, sy, more), "Here x and y are switched."], [b && b !== k ? P(b, k) : undefined, "Here the two numbers are switched."], [b ? P(k, 0) : P(k, 1), `At x = 0, y must be ${f.b}.`], [P(1, k), k === 1 ? `At x = 0, y must be ${f.b}.` : "Look how much y grows from one point to the next."], [P(k === 1 ? 2 : k - 1, b), "Look how much y grows from one point to the next."], [P(k, b + 1), `At x = 0, y must be ${f.b}.`]]);
  const w = c.filter(([o], i) => o && o.t !== ok.t && c.findIndex(([p]) => p?.t === o.t) === i).slice(0, 3) as [Go, string][]; if (w.length < 3) return undefined;
  return tq(l, q, ok.t, w.map(([o, t]): TCand => [o.t, t]), why, { optionPics: Object.fromEntries([[ok.t, ok.pic], ...w.map(([o]) => [o.t, o.pic])]) });
};
const idG = (o: Parameters<typeof gr>[1], word: string[]): Gen => (r, l) => re(() => { const g = gr(r, { ...o, n: PX }), e = yt(g.f, "x", "y"), p = g.p.find(([x]) => x > 0)!; return goQ(r, l, pick(r, word).replace("#", e), g, exPt(g.f, "x", p)); });
const x2E: Gen = (r, l) => {
  const f = re(() => { const f = LK(r); return f.b && f.b !== f.k[0] ? { ...f, b: f.b + int(r, 0, 9) } : undefined; }), k = f.k[0], b = f.b;
  return tq(l, form(r, `Where does the graph of ${yt(f, "x", "y")} meet the y-axis?`, `The graph of ${yt(f, "x", "y")} starts on the y-axis. At which point?`), pr([0, b]), shuffled(r, [[pr([b, 0]), "On the y-axis, x is 0, not y."], [pr([0, k]), `Put x = 0 in: ${k} ${X} 0 is 0.`], [pr([1, k + b]), "This point is on the graph, but not on the y-axis."], [pr([0, 0]), `For x = 0, y is ${b}, not 0.`]] as TCand[]), `On the y-axis, x is 0, and ${k} ${X} 0 + ${b} = ${b}.`);
};
const x2F: Gen = (r, l) => {
  const f = re(() => { const f = LK(r); return f.b !== f.k[0] ? f : undefined; }), k = f.k[0], b = f.b, x = int(r, 6, 24), y = k * x + b;
  return nq(l, form(r, `The point (?,${NB}${y}) lies on the graph of ${yt(f, "x", "y")}. What is its x-coordinate?`, `On the graph of ${yt(f, "x", "y")}, which x belongs to y = ${y}?`), x, shuffled(r, [[k * y + b, `Here ${y} is y, not x.`], ...(b ? [[Math.round(y / k), `First subtract the ${b}.`], [y - b, `Divide by ${k} too.`], [Math.round((y + b) / k), `Subtract the ${b}, do not add it.`]] : [[y - k, `Divide by ${k}, do not subtract.`]]) as [number, string][], [x + 1, `Put it in: ${k} ${X} ${x + 1}${b ? ` + ${b}` : ""} = ${y + k}.`]]), `${b ? `${y} ${M} ${b} = ${y - b}, and ${y - b}` : y} ${D} ${k} = ${x}.`);
};
// 4.10.3: from a story to a graph
const GS: { s: (n: string, k: number, b: number) => string; x: string; y: string; xl: string; yl: string; b: boolean }[] = [
  { s: (_, k) => `Every bus ticket costs $${k}.`, x: "the number of tickets", y: "the total cost", xl: "t", yl: "c", b: false }, { s: (n, k) => `${n} reads ${k} pages every minute.`, x: "the minutes", y: "the pages", xl: "m", yl: "p", b: false },
  { s: (_, k) => `A machine makes ${k} toys every hour.`, x: "the hours", y: "the toys", xl: "h", yl: "t", b: false }, { s: (_, k, b) => `A game costs $${b} to join and $${k} for every round.`, x: "the rounds", y: "the total cost", xl: "r", yl: "c", b: true },
  { s: (n, k, b) => `${n} has ${b} shells and finds ${k} more every day.`, x: "the days", y: "the shells", xl: "d", yl: "s", b: true }, { s: (_, k, b) => `There are ${b} cans in a store room, and ${k} more come every hour.`, x: "the hours", y: "the cans", xl: "h", yl: "c", b: true },
];
const gsE = (r: Rnd, b: boolean, sy: number[]) => { const s = pick(r, GS.filter((g) => g.b === b)), g = gr(r, { b, n: PX, sy }); return { s, g, k: num(g.f.k), t: s.s(who(r), num(g.f.k), g.f.b) }; };
const x3P = (b: boolean, sy: number[]): Gen => (r, l) => re(() => { const { s, g, k, t } = gsE(r, b, sy), N = `${s.xl} is ${s.x}, and ${s.yl} is ${s.y}`; return k < 2 ? undefined : goQ(r, l, `${t} ${form(r, `Which graph shows this, if ${N}?`, `Here ${N}. Which graph fits?`)}`, g, `${yt(g.f, s.xl, s.yl)}, so the point ${pr(g.p.find(([x]) => x > 0)!)} is on the line.`, { xl: s.xl, yl: s.yl }); });
const x3A: Gen = (r, l) => {
  const b0 = r() < 0.6, s = pick(r, GS.filter((g) => g.b === b0)), k = int(r, 3, 15), b = b0 ? re(() => { const b = int(r, 5, 30); return b !== k ? b : undefined; }) : 0, x = re(() => { const x = int(r, 3, 9); return x !== k ? x : undefined; }), y = k * x + b;
  return tq(l, `${s.s(who(r), k, b)} You graph ${s.x} across and ${s.y} up. ${form(r, "Which point is on the graph?", "Which of these points do you plot?")}`, pr([x, y]), shuffled(r, [[pr([y, x]), `The first number belongs to ${s.x}.`], [pr([x, b ? k * x : k + x]), b ? `The ${b} at the start is missing.` : `For ${x}, multiply ${x} by ${k}.`], [pr([x, b ? (k + b) * x : k * (x + 1)]), b ? `The ${b} is there only once.` : `Work out ${x} ${X} ${k} again.`], [pr([x, y + k]), "That is one step too far up."]] as TCand[]), `${x} ${X} ${k}${b ? ` + ${b}` : ""} = ${y}.`);
};
const x3C: Gen = (r, l) => {
  const { s, g, t } = re(() => { const z = gsE(r, r() < 0.5, SYS); return z.k >= 2 && Number.isInteger(z.k) ? z : undefined; }), k = num(g.f.k), rows = g.p.slice(0, 4), i = int(r, 1, rows.length - 1), [x, y] = rows[i];
  return nq(l, `${t} ${form(r, "Complete the table for its graph. Which number is missing?", "The table is for its graph. What belongs in the red box?")}`, y, shuffled(r, [[y + k, "That is one step too far."], [y - k, "That is one step too few."], [k * x, `The ${g.f.b} at the start is missing.`], [x + k, `Multiply ${x} by ${k}.`]]), `${x} ${X} ${k}${g.f.b ? ` + ${g.f.b}` : ""} = ${y}.`, 1, tabP(s.xl, s.yl, rows.map((p) => p[0]), rows.map((p, j) => (j === i ? "?" : p[1]))));
};
const x3F: Gen = (r, l) => {
  const [s, k, x, g, less, m1, m2] = re(() => { const k = int(r, 6, 24), x = int(r, 7, 12), c = [5, 10, 15, 20, 25, 30, 40, 50, 60], i = c.findIndex((v) => v * 6 >= k * x); return i > 0 && i < c.length - 2 && c[i] * 6 !== k * x ? [pick(r, GS.filter((g) => !g.b)), k, x, c[i], c[i - 1], c[i + 1], c[i + 2]] as const : undefined; }), top = k * x;
  return tq(l, `${s.s(who(r), k, 0)} The graph must go up to ${s.xl} = ${x}, and the vertical axis has 6 spaces. ${form(r, "Which of these is the smallest number that a space can stand for?", "Which number for each space is just large enough?")}`, String(g), [[String(less), `6 ${X} ${less} = ${6 * less}, and that is not enough.`], [String(m1), "A smaller number is enough too."], [String(m2), "A smaller number is enough too."]], `The greatest value is ${x} ${X} ${k} = ${top}, and 6 ${X} ${g} = ${6 * g} is enough.`, { shuffle: true });
};
/** somebody's graph of a story: right, or with one mistake */
const x3G: Gen = (r, l) => {
  const { s, g, k, t } = re(() => { const z = gsE(r, true, [2, 5, 10]); return z.k >= 2 && z.g.p.length >= 3 ? z : undefined; }), b = g.f.b, n = who(r), sy = g.sy, m = int(r, 0, 3), pts = (k1: number, b1: number) => [0, 1, 2, 3, 4, 5].map((x) => [x, k1 * x + b1] as [number, number]).filter(([, y]) => y <= 6 * sy);
  const b1 = m === 1 ? (b + sy <= 3 * sy && r() < 0.5 ? b + sy : b - sy) : b, k1 = m === 2 ? k + sy : k, O: TCand[] = [["Nothing: the graph is right", "Compare the start and the steps with the story."], ["The line starts at the wrong point", `At ${s.xl} = 0, the line is at ${b}, as it must be.`], ["The line grows by the wrong amount", `The line grows by ${k} each time, as it must.`], ["The names of the axes are switched", `The name ${s.xl} stands on the horizontal axis, as it must.`]];
  return tq(l, `${t} ${form(r, `${n} graphs ${s.yl}, ${s.y}, for ${s.xl}, ${s.x}. What is wrong?`, `This is ${n}'s graph of ${s.yl}, ${s.y}, for ${s.xl}, ${s.x}. Which mistake is there?`)}`, O[m][0], shuffled(r, O.filter((_, i) => i !== m)).map(([o, y]): TCand => [o, m === 3 ? "Look at the names of the two axes first." : y]), m === 3 ? `The variable ${s.xl} belongs across, and ${s.yl} up.` : `The line must start at ${b} and grow by ${k} each time.`, { pic: { kind: "plane", x: PX, y: 6, sy, lns: [{ p: pts(k1, b1) }], xl: m === 3 ? s.yl : s.xl, yl: m === 3 ? s.xl : s.yl } });
};
// 4.10.4
const x4D: Gen = (r, l) => {
  const [g, h] = re(() => { const g = gr(r, { b: r() < 0.6, k: [1, 2] }), h = gr(r, { b: r() < 0.6, k: [1, 2] }); return !eqL(g.f, h.f) && num(at1(g.f, g.p[g.p.length - 1][0])) !== num(at1(h.f, g.p[g.p.length - 1][0])) ? [g, h] : undefined; }), k = int(r, 0, 2), other: Lin = { k: DO["+"](g.f.k, W(1)), b: h.f.b + 1 }, f = k === 0 ? g.f : k === 1 ? h.f : other, O = ["Line A", "Line B", "Neither of them", "Both of them"], e = yt(f, "x", "y");
  return tq(l, form(r, `Which line is the graph of ${e}?`, `Where do you see the graph of ${e}?`), O[k], O.filter((_, i) => i !== k).map((o): TCand => [o, o === "Neither of them" ? "One of the lines fits all its points." : o === "Both of them" ? "The two lines have different points." : `Line ${o.slice(-1)} is the graph of ${yt(o === "Line A" ? g.f : h.f, "x", "y")}.`]), k < 2 ? exPt(f, "x", (k ? h : g).p[1]) : `For x = 1, y must be ${num(at1(f, 1))}.`, { pic: { kind: "plane", x: 6, y: 6, lns: [{ p: g.p, n: "A" }, { p: h.p, n: "B" }] } });
};
const x4F: Gen = (r, l) => {
  const f = re(() => { const f = LK(r); return f.b && f.b !== f.k[0] ? f : undefined; }), a = int(r, 1, 4), c = a + int(r, 2, 5), y = (x: number) => num(at1(f, x));
  return tq(l, form(r, `A line goes through ${pr([a, y(a)])} and ${pr([c, y(c)])}. Which equation does it have?`, `The graph of which equation goes through ${pr([a, y(a)])} and ${pr([c, y(c)])}?`), yt(f, "x", "y"), eqc(r, f, [c, a], "x", "y", [{ k: W(1), b: y(a) - a }, ...(y(a) % a === 0 ? [{ k: W(y(a) / a), b: 0 }] : [])]), `${put(rhs(f, "x"), { x: String(a) })} = ${y(a)}, and ${put(rhs(f, "x"), { x: String(c) })} = ${y(c)}.`);
};

// ======================= 4.10.5 interpret a graph (Metric and US) =======================
type Ig = { t: (n: string) => string; xl: string; yl: () => string; xu: [string, string]; yk: "km" | "L"; rate: () => string; sy: () => number[]; b: boolean; at: (x: string) => string; when: (y: string) => string };
const IG: Ig[] = [
  { t: (n) => `The graph shows how far ${n} rides a bike.`, xl: "h", yl: () => u("km", "mi"), xu: ["hour", "hours"], yk: "km", rate: () => `How many ${many("km")} is that every hour?`, sy: () => u([4, 5, 6, 8], [3, 4, 5]), b: false, at: (x) => `How many ${many("km")} is it after ${x}?`, when: (y) => `After how many hours is it ${y}?` },
  { t: () => "The graph shows the water in a pool while it is filled.", xl: "min", yl: () => u("L", "gal"), xu: ["minute", "minutes"], yk: "L", rate: () => `How many ${many("L")} come in every minute?`, sy: () => u([10, 20, 25, 50], [5, 10, 15]), b: true, at: (x) => `How many ${many("L")} are in it after ${x}?`, when: (y) => `After how many minutes are there ${y} in it?` },
  { t: () => "The graph shows how far a boat goes on a river.", xl: "h", yl: () => u("km", "mi"), xu: ["hour", "hours"], yk: "km", rate: () => `How many ${many("km")} does it go every hour?`, sy: () => u([8, 10, 12, 15], [5, 6, 10]), b: false, at: (x) => `How many ${many("km")} has it gone after ${x}?`, when: (y) => `After how many hours has it gone ${y}?` },
];
const igE = (r: Rnd, b?: boolean) => { const s = pick(r, b === undefined ? IG : IG.filter((x) => x.b === b)), sy = pick(r, s.sy()), g = gr(r, { b: s.b, sy: [sy], k: [1, 2], bs: [1, 2] }); return { s, g, sy, T: s.t(who(r)), k: num(g.f.k), pic: { pic: plG(g, { xl: s.xl, yl: s.yl() }) } as Partial<Question>, X: (n: number) => `${n}${NB}${s.xu[n === 1 ? 0 : 1]}`, Y: (n: number) => am(cm(n), s.yk) }; };
const x5A = (back: boolean): Gen => (r, l) => {
  const { s, g, sy, T, pic, X: xt, Y } = igE(r), [x, y] = g.p[int(r, 1, g.p.length - 1)];
  return nq(l, `${T} ${back ? s.when(Y(y)) : s.at(xt(x))}`, back ? x : y, shuffled(r, back ? [[x + 1, "Go straight down from the point."], [x - 1, "Go straight down from the point."], [y / sy, "Read the number below the point, do not count the lines up."]] : [[y + sy, "Go straight to the left from the point."], [y - sy, "Go straight to the left from the point."], [y / sy, `One space up is ${sy}, not 1.`], [x, `That is the time.`]]), `The point ${pr([x, y])} is on the line.`, 1, pic);
};
const x5C: Gen = (r, l) => {
  const { s, g, sy, T, k, pic } = igE(r), [x, y] = g.p[g.p.length - 1], b = g.f.b;
  return nq(l, `${T} ${s.rate()}`, k, shuffled(r, [[y, `That is after ${x} ${s.xu[1]}.`], [b ? k + b : k / 2, b ? `The ${b} at the start do not count.` : "Compare the points above 0 and 1."], [b ? y / x : k + 1, b ? `Subtract the ${b} at the start first.` : "Compare the points above 0 and 1."], [k === sy ? 2 * sy : sy, `Look how much the line goes up in one ${s.xu[0]}.`], [1, `One space up is ${sy}, not 1.`]]), b ? `From 0 to 1, the line goes from ${b} to ${b + k}, and ${b + k} ${M} ${b} = ${k}.` : `At 1 ${s.xu[0]}, the line is at ${k}.`, 1, pic);
};
const x5D: Gen = (r, l) => {
  const { s, g, T, pic, X: xt, Y } = igE(r), [x, y] = g.p[int(r, 1, g.p.length - 1)], m = (a: number, b: number) => `After ${xt(a)}, it is ${Y(b)}`, b = g.f.b, sy = g.sy;
  return tq(l, `${T} ${form(r, `What does the point ${pr([x, y])} mean?`, `What do you know from the point ${pr([x, y])}?`)}`, m(x, y), shuffled(r, [[m(y, x), "The time goes across, so it comes first."], [`Every ${s.xu[0]}, it is ${Y(y)} more`, `That is the amount after ${xt(x)}.`], [m(x, b ? y - b : y + sy), "The second number is what you read on the vertical axis."], [`It takes ${xt(x)} more for each ${one(s.yk)}`, "The point does not tell a change."]].filter(([t]) => !(x === 1 && !b && t.startsWith("Every"))) as TCand[]), "The first number is the time, and the second one is the amount.", pic);
};
const x5E: Gen = (r, l) => {
  const sy = pick(r, u([4, 5, 6, 10], [3, 4, 5])), [n, m] = two(r), [ka, kb] = pick(r, [[2, 1], [3, 1], [3, 2]]), ln = (k: number): [number, number][] => [0, 1, 2, 3, 4, 5, 6].filter((x) => k * x <= 6).map((x) => [x, k * x * sy]), h = r() < 0.5 ? int(r, 1, Math.floor(6 / ka)) : int(r, 4, 9), d = (ka - kb) * sy * h;
  return nq(l, `Line A shows ${n}'s bike ride, and line B shows ${m}'s. ${form(r, `How many ${many("km")} is ${n} ahead after ${h}${NB}${h === 1 ? "hour" : "hours"}?`, `Both keep their speed. By how many ${many("km")} does ${n} lead after ${h}${NB}${h === 1 ? "hour" : "hours"}?`)}`, d, shuffled(r, [[ka * sy * h, `That is how far ${n} is.`], [kb * sy * h, `That is how far ${m} is.`], [(ka + kb) * sy * h, "Subtract the two distances, do not add them."], [(ka - kb) * sy * (h + 1), "Look at the time again."], [(ka - kb) * h, `One space up is ${sy}, not 1.`]]), `${n}: ${h} ${X} ${ka * sy} = ${ka * sy * h}. ${m}: ${h} ${X} ${kb * sy} = ${kb * sy * h}. The difference is ${ka * sy * h} ${M} ${kb * sy * h} = ${d}.`, 1, { pic: { kind: "plane", x: 6, y: 6, sy, xl: "h", yl: u("km", "mi"), lns: [{ p: ln(ka), n: "A" }, { p: ln(kb), n: "B" }] } });
};
const x5F: Gen = (r, l) => {
  const { s, g, T, k, pic, X: xt, Y } = igE(r), b = g.f.b, x = int(r, 9, 20), v = k * x + b, bk = r() < 0.4, last = g.p[g.p.length - 1];
  return nq(l, `${T} It goes on like this. ${bk ? s.when(Y(v)) : s.at(xt(x))}`, bk ? x : v, shuffled(r, bk ? [[b ? Math.round(v / k) : x + 2, b ? `There were ${b} at the start already.` : "Divide by the amount for 1."], [x + 1, "Check it with the amount for 1."], [last[0] * 2, "The graph does not end there."]] : [[last[1] + x - last[0], "Look how much it grows from one mark to the next."], [b ? k * x : k + x, b ? `There were ${b} at the start already.` : "Multiply the time by the amount for 1."], [v + k, `That is after ${xt(x + 1)}.`], [v - k, `That is after ${xt(x - 1)}.`]]), bk ? `${b ? `${v} ${M} ${b} = ${v - b}, and ${v - b}` : v} ${D} ${k} = ${x}.` : `${x} ${X} ${k}${b ? ` + ${b}` : ""} = ${cm(v)}.`, 1, pic);
};

const QZ = {
  is: Q6(testQ(PM, ["w"]), testQ(MD, ["w"]), testQ(ALL4, ["d"]), testQ(ALL4, ["f"]), a1E, a1F), wh: Q6(whichQ(PM, ["w"]), whichQ(MD, ["w"]), whichQ(ALL4, ["d"]), whichQ(ALL4, ["f"]), a2E, a2F), ee: Q6(a3A(true), a3A(false), a3C(true), a3C(false), a3D, a3F),
  pe: Q6(p1A, p1B, p1C, p1D, p1E, p1F),
  as: Q6(solve(["+"]), solve(["−"]), solve(PM, ["w"], true), stepQ(PM), wrongQ(PM), alt(n3F, n3G(PM))), aw: Q6(storyA(AS.filter((s) => s.o === "+")), storyA(AS.filter((s) => s.o === "−")), storyQ(AS), storyA(AS), storyB(AS), w3F), ad: Q6(g3A(false), g3B(false), g3C(false), g3F(false), g3D, g3E(false)),
  ms: Q6(solve(["×"]), solve(["÷"]), solve(MD, ["w"], true), stepQ(MD), wrongQ(MD), n3G(MD)), md: Q6(g3A(true), g3B(true), g3C(true), g3F(true), g3E(true), g3H), mw: Q6(storyA(EQ.filter((s) => s.o === "×")), storyA(EQ.filter((s) => s.o === "÷")), storyQ(EQ), storyA(EQ), storyB(EQ), w4F),
  al: Q6(solve(ALL4), stepQ(ALL4), solve(ALL4, ["w"], true), sameQ(ALL4), m4D, m4F), wp: Q6(y5C, y5A(PM), y5D, y5A(MD), y5E, y5F),
  da: Q6(solve(["+"], ["d"]), solve(["−"], ["d"]), solve(["+"], ["f"]), solve(["−"], ["f"]), wrongQ(PM, ["d", "f"]), sameQ(PM, ["d"])), dm: Q6(solve(["×"], ["d"]), solve(["÷"], ["d"]), solve(["×"], ["f"]), recQ, solve(["÷"], ["f"], true), wrongQ(MD, ["d", "f"])), dw: Q6(u5S([0, 1]), u5S([2, 3]), u5Q([0, 1, 2, 3]), u5S([5, 7]), u5S([4, 6]), u5Q([4, 5, 6, 7])),
  si: Q6(inQ(5, 90, 1, false, [1, 2, 3, 5, 10]), i6E, inQ(11, 95, 10, false, [1, 2, 5, 10]), alt(inQ(-12, -2, 1, false, [1, 2, 3, 5]), inQ(-12, 30, 1, true, [1, 2, 3, 5])), i6D, i6F),
  gi: Q6(g7P(0), g7B, g7P(1), g7D, g7P(2), alt(g7E, g7P(1, true))), wi: Q6(h7A(0), h7D, h7A(1), h7F, h7A(2), h7E), iw: Q6(j7A, j7E, j7B, j7C, j7D, j7F),
  dv: Q6(k8A(false), k8A(true), k8C, k8D, k8E, k8F), dt: Q6(q8A, q8C, q8B, q8D, q8E, q8F),
  ct: Q6(t9(["+", "−"]), t9(["×"]), t9(["lin"]), t9(["÷", "dec"]), t9(["+", "×", "lin"], true), t9F), et: Q6(e9(["+"]), e9(["×"]), e9(["−"]), e9(["÷", "dec"]), e9(["lin"]), e9F), fv: Q6(f9(FMS), b9(FMS), f9(FM2), m9, b9(FM2), o9),
  w2: Q6(swQ(SWM), swQ(SWA), swQ(SWD), swQ(SWL), swQ(SWN), w9F), rv: Q6(r5A, r5C, r5D, r5B, r5E, r5F),
  eg: Q6(x1A(false, [1, 2], [1], true), x1A(true, [1], [1], true), x1C, x1A(true, [2, 5, 10], [1], true), x1A(true, [1, 2, 5], [1, 2], false), x1F), tg: Q6(x2C, x2B(false), idG({ b: true }, ["Make a table for #. Which graph do you get?", "Plot the pairs of #. Which graph is it?"]), x2B(true), x2E, x2F),
  gr: Q6(x3A, x3C, x3P(false, [2, 5, 10]), x3F, x3P(true, [2, 5, 10]), x3G), ig: Q6(idG({ b: false, k: [2, 3], sy: [1, 2] }, ["Which graph belongs to #?", "Which one is the graph of #?"]), idG({ b: true, k: [1], bs: [1, 2, 3] }, ["Which graph belongs to #?", "Which one is the graph of #?"]), idG({ b: true, k: [2, 3] }, ["Which graph shows #?", "Where is the graph of #?"]), x4D, idG({ b: true, k: [1, 2], sx: [2], sy: [1] }, ["The axes count by different steps. Which graph shows #?", "Look at the numbers on the axes. Which one is the graph of #?"]), x4F),
  gw: Q6(x5A(false), x5A(true), x5C, x5D, x5E, x5F),
} satisfies Record<string, GkChapter["quiz"]>;
const IM: Record<keyof typeof QZ, IntroPart[]> = {
  is: I("Put it in and compare", "An equation says that two sides are equal. A solution is a value for the letter that makes this true. To test a value, put it in for the letter, and work out this side. Then compare it with the other side. If both sides are equal, the value is a solution. If not, it is no solution, even if it is very close. Remember what is written in a short way: 1,000n means 1,000 times n, and n/1,000 means n divided by 1,000. Decimals and fractions are tested in the same way. A one-step equation has only one solution.", "1,000n = 7,000: put in 8, and the left side is 8,000. That is not 7,000, so 8 is not a solution."),
  wh: I("Test, or think backward", "If you can choose from several values, put them in one after the other. Work out the side with the letter each time. Only one value makes both sides equal. If the result is too small, try a value that brings you closer. With n + 2,000 or 2,000n, a greater n gives a greater result. You can also think backward and check your idea. In every case, the last step is the same: put the value in, and see if the equation is true. If two equations have the same solution, test the value in both.", "n + 2,000 = 9,000: 6,000 gives 8,000, which is too small. 7,000 gives 9,000, so 7,000 is the solution."),
  ee: I("Look for the equal sign", "An expression is made of numbers, letters and operations. It names a value, and that is all. An equation says that two expressions have the same value, so it always has an equal sign. A letter does not decide it: an equation may have no letter at all, and an expression may have several. In words, “is”, “equals” or “gives” stands for the equal sign. “900 more than a number” is only an expression. “900 more than a number is 5,000” is an equation. You can work out or simplify an expression, and you can solve an equation.", "z + 900 is an expression. z + 900 = 5,000 is an equation."),
  pe: I("Keep the balance", "Think of an equation as a balance. Both sides are equally heavy. If you change only one side, the balance tips. If you do exactly the same to both sides, it stays level. This is what the properties of equality say: you may add the same number to both sides, subtract the same number, multiply both sides by the same number, or divide both by the same number, as long as it is not 0. Each property has the name of its operation. The number must be the same on both sides. If a side is a sum, multiply all of it.", "If z + 600 = 1,500, then z = 900. The number 600 was taken from both sides: this is the subtraction property of equality."),
  as: I("Undo it", "Adding and subtracting undo each other: they are inverse operations. To solve an equation, get the letter alone. See what is done to it, and do the inverse on both sides. If a number is added to the letter, subtract this number. If a number is subtracted from the letter, add it. The letter may also stand on the right side; the steps are the same. If two numbers are added one after the other, put them together first. At the end, put your solution into the equation and check it.", "z + 1,200 = 5,000: subtract 1,200 from both sides, and z = 3,800. Check: 3,800 and 1,200 make 5,000."),
  aw: I("Tell the story with a letter", "First ask which number the story does not tell. Give it a letter. Then write what happens, in the order of the story: something is added to it, or taken away from it. The result stands after the equal sign. Be careful with the words “more” and “fewer”: they do not always tell you to add or to subtract. Ask which of the two amounts is greater. Then solve the equation with the inverse operation, and answer the question of the story. If two amounts are taken away, put them together first.", "A city gives away 1,500 trees and has 2,500 left. n − 1,500 = 2,500, so there were 4,000 trees."),
  ad: I("One whole, two parts", "Two bars of the same length show one equation. The upper bar is the whole. The lower bar shows its parts, and together they are just as long. Put a letter in the place that you do not know. If a part is unknown, add: the letter plus the other part is the whole. To find it, subtract. If the whole is unknown, take one part away from it: the letter minus this part is the other part. To find the whole, add the parts. A bar can also compare two amounts: the shorter one and the difference make the longer one.", "Whole 9,000, parts z and 4,000: z + 4,000 = 9,000, so z = 5,000."),
  ms: I("Multiply or divide on both sides", "Multiplying and dividing undo each other. If the letter is multiplied by a number, as in 500z, divide both sides by this number. If the letter is divided by a number, as in z/500, multiply both sides by it. Do not subtract the number in front of a letter: it is a factor, and nothing was added. The letter may stand on the right side too. Check the solution: put it in for the letter, and see if both sides are equal. If you need more than the letter, such as 2z, find z first.", "500z = 4,000: divide both sides by 500, and z = 8. z/500 = 9: multiply both sides by 500, and z = 4,500."),
  md: I("Equal parts of a whole", "If all the parts of a bar are equal, the diagram shows multiplication or division. The upper bar is the whole. Count the parts below. If the letter stands in every part, the number of parts times the letter is the whole. Divide the whole by the number of parts to find one part. If the letter is the whole, then the letter divided by the number of parts gives one part. Multiply to find the whole. So first ask: does the letter stand for the whole, or for one of the equal parts?", "20 equal parts z make 6,000: 20z = 6,000, so z = 300."),
  mw: I("Equal groups in stories", "Many stories have equal groups. Three numbers belong to them: how many groups, how many in each group, and how many in all. Which one is not told? Give it a letter. If you know the total, write a multiplication equation, and divide to solve it. If the total is unknown and is shared equally, write a division equation, and multiply to solve it. “Times as many” is multiplication too: the greater amount is the product. If there are groups inside groups, multiply the two numbers of groups first.", "30 trucks carry 6,000 boxes. 30n = 6,000, so there are 200 boxes on each truck."),
  al: I("Four operations, one idea", "Every one-step equation is solved in the same way. Look at the letter and ask: what is done to it? Then do the inverse on both sides. Added? Subtract. Subtracted? Add. Multiplied? Divide. Divided? Multiply. So the sign in the equation tells you which operation you must not repeat. The letter can be on either side. If you compare several equations, solve each one first: large numbers in an equation do not mean a large solution. Two equations can look different and have the same solution.", "z − 700 = 1,000 and z/2 = 850 have the same solution: 1,700."),
  wp: I("The story behind the signs", "Each operation tells its own kind of story. The letter plus a number: something comes to an unknown amount. The letter minus a number: something is taken away from it. A number times the letter: there are equal groups, and the letter is the size of one. The letter divided by a number: an unknown amount is shared equally. The number after the equal sign is always the result. To find the right story, ask three things: what is unknown, what happens to it, and what comes out at the end?", "z/40 = 200 fits this story: z coins are put into 40 bags, and there are 200 coins in each bag."),
  da: I("Add or subtract parts of a whole", "Equations with decimals and fractions are solved like those with whole numbers: do the inverse operation on both sides. When you add or subtract decimals, write the decimal points under each other, and fill up with zeros. When you add or subtract fractions, first give them a common denominator. With mixed numbers, you may have to take 1 whole apart to subtract. Simplify the answer. Then check it: put it in for the letter, and work out the side. It is also good to estimate with whole numbers first.", "z + 700.25 = 900.5: subtract 700.25 from both sides, and z = 200.25."),
  dm: I("Use the reciprocal", "If the letter is multiplied by a decimal, divide both sides by this decimal. If it is divided by a decimal, multiply. With a fraction in front of the letter, dividing means multiplying by its reciprocal: turn the fraction around. A fraction times its reciprocal is 1, so the letter stands alone. If the letter is divided by a fraction, multiply both sides by the fraction itself. Be careful with the size of the answer: dividing by a number less than 1 makes the result greater, not smaller.", "5/7 z = 500: multiply both sides by 7/5, and z = 700."),
  dw: I("Real amounts are not always whole", "Lengths, weights and prices are often decimals or fractions. The way from the story to the equation stays the same. Find what is unknown, and give it a letter. Is something cut off, added, repeated, or shared? Write the equation, and solve it with the inverse operation. “A part of” an amount means multiplying by a fraction: if you know the part and look for the whole, divide by the fraction. At the end, ask if the answer makes sense: a whole must be greater than its part.", "One third of a lake trip is 90 minutes. 1/3 z = 90, so the whole trip takes 270 minutes."),
  si: I("More than one solution", "An inequality compares two values. The signs > and < mean greater than and less than. The signs ≥ and ≤ also let the two values be equal: at least, and at most. An inequality has many solutions, not only one. Every number that makes it true is a solution, also decimals and fractions. The number in the inequality itself is a solution only with ≥ or ≤. With negative numbers, think of the number line: a number farther to the left is less. If there is an operation, work out that side first.", "z > 500: 501, 500.5 and 9,000 are solutions, but 500 is not."),
  gi: I("A circle and an arrow", "The solutions of an inequality fill a part of the number line. First draw a circle at the number in the inequality. With > or <, this number is not a solution, so the circle stays open. With ≥ or ≤, it is a solution, so the circle is filled: a closed circle. Then draw an arrow over all the other solutions. Greater numbers lie on the right, and smaller numbers lie on the left. If the letter stands on the right side, read the inequality from the letter: 500 < z means that z is greater than 500.", "z ≤ 500: a closed circle at 500, and an arrow to the left."),
  wi: I("Read the graph", "A graph tells you an inequality in two steps. Look at the circle first: it shows the number. If it is open, this number is left out, and the sign is > or <. If it is closed, the number belongs to the solutions, and the sign is ≥ or ≤. Then look at the arrow. If it goes to the right, the letter is greater than the number. If it goes to the left, it is less. You can also write the number first; then the sign turns around, and its open side still points to the greater value.", "An open circle at 800 and an arrow to the left: z < 800, or 800 > z."),
  iw: I("Words for a border", "Rules in real life often have a border. “At least” and “no less than” mean: this number or more, so write ≥. “At most” and “no more than” mean: this number or less, so write ≤. “More than”, “over” and “above” leave the number out, and so do “less than”, “fewer than”, “under” and “below”. Then graph it: a closed circle if the border itself is allowed, an open one if it is not. If a part is used already, subtract it from the border first. Count people and things only with whole numbers.", "“A plane carries at most 300 people”: p ≤ 300, a closed circle at 300 and an arrow to the left."),
  dv: I("Which one follows from the other?", "In many stories, two quantities change together. One of them can be chosen, or goes on by itself, like the time. It is the independent variable. The other one follows from it: it is the dependent variable. Say it as a sentence: the dependent variable depends on the independent variable. A number that always stays the same, such as the price of one thing, is not a variable. In an equation such as y = 900x, the letter y depends on x. Read the question: in another story, the roles can be the other way around.", "The more hours a lamp burns, the more power it uses. The hours are independent; the power is dependent."),
  dt: I("First row, first number, across", "In a table of two variables, each column is a pair. The independent variable usually stands in the first row, and the dependent one below it. Do not rely on that: ask which one depends on the other. In a graph, the independent variable goes across, on the horizontal axis, and the dependent variable goes up, on the vertical axis. So in an ordered pair, the independent value comes first. To see how one variable changes with the other, compare two columns, or two points of the line.", "A lamp uses 600 units in 1 hour and 1,200 in 2 hours: the points are (1, 600) and (2, 1,200)."),
  ct: I("Every column follows the rule", "An equation with two letters is a rule. For each value of x, it gives one value of y. To complete a table, put the x of this column into the equation, and work out y. If the rule has two steps, multiply first, and then add or subtract. If x is missing, go backward: do the inverse operations, the last step first. Do not only look along the row, because the values of x do not always go up by the same step. You can check any column by putting both numbers into the equation.", "y = 100x + 700: for x = 9, y is 900 + 700, and that is 1,600."),
  et: I("Find the rule across the rows", "To find the equation of a table, compare each x with its y. Is y always the same amount greater or less? Then you add or subtract. Is y always the same number of times x? Then you multiply, or divide. If neither fits, there may be two steps: look how much y grows when x grows by 1. That is the number in front of x. Then see what must still be added. One column is not enough, because many rules fit a single pair. Test your equation in all the columns.", "x: 1, 2, 3 and y: 500, 700, 900. y grows by 200 each time, so y = 200x + 300."),
  fv: I("Two letters, one is known", "An equation such as d = 700t connects two quantities. If the story tells you one of them, you can find the other. If you know t, put it in and work out d. If you know d, put it in, and you have an equation with one letter: solve it with the inverse operation. If the equation has two steps, subtract the number that is added first, and then divide. Check what each letter means before you put a number in. A number that is added is there only once, from the start.", "d = 700t: for t = 20, d is 14,000. For d = 2,100, t is 3."),
  w2: I("From words to y =", "First decide which quantity depends on the other. The dependent variable stands alone on one side. Then think of one example: what do you do with the number to get the result? Do the same with the letter. An amount for each one is multiplied by the letter. An amount that is there once is added. If something is used up, start with the full amount and subtract. If something is shared equally, divide. “300 less than 20 times x” is 20x − 300: the 300 comes last, although you read it first.", "A tour costs $900 once and $200 for each person: c = 200p + 900."),
  rv: I("How they change together", "An equation shows how two quantities belong together. The number in front of the letter tells how much the result changes for each 1 more. A number that is added is there at the start and does not change. If you know one pair, such as the price of several equal things, first find the number for 1. With it, you can find every other pair. If two offers cost the same somewhere, look at the difference: what one costs more at the start, the other must catch up step by step.", "30 equal boxes weigh as much as 6,000 books. For 1 box that is 200 books, so b = 200x."),
  eg: I("Points, table, equation", "The points of a line are pairs of x and y. To find its equation, choose points that lie exactly on the grid, and write them in a table: x first, then y. Look at the numbers on both axes, because one space can stand for more than 1. Then find the rule of the table. How much does y grow when x grows by 1? That is the number in front of x. Where does the line meet the y-axis? There x is 0, and you see what is added. Check the equation with another point.", "Points (0, 400), (1, 700), (2, 1,000): y grows by 300 and starts at 400, so y = 300x + 400."),
  tg: I("From the rule to the line", "To graph an equation with two letters, first make a table. Choose small values of x, such as 0, 1 and 2, and work out y for each one. Every column gives a point: go across to x, and then up to y. The points lie on a straight line; join them. A point is on the graph if its two numbers make the equation true, so you can test any point without drawing. On the y-axis, x is always 0. Be careful with the order: in a pair, x comes first.", "y = 400x + 500: (0, 500), (1, 900) and (2, 1,300) are points of the graph."),
  gr: I("Draw a story", "A graph can show how two quantities of a story belong together. Put the independent variable across and the dependent variable up, and write the names on the axes. Then make a table. What is there at the start, for 0? This is where the line begins. How much comes for each 1 more? So high the line climbs with every step. Choose the numbers on the axis so that the greatest value fits: with 6 spaces, each one must stand for at least one sixth of it. Then draw the points and join them.", "A truck brings 700 stones every day, and 200 are there: the line starts at (0, 200) and goes through (1, 900)."),
  ig: I("Test a few points", "You need not draw to find the graph of an equation. Put x = 0 in: this tells you where the line meets the y-axis. Then put another x in, and check the point above it. If both points are on the line, you have found the graph. The number in front of x tells how fast the line climbs. The number that is added tells where it starts. Look at the numbers on the axes, because the spaces may not count by 1. A line through (0, 0) belongs to an equation in which nothing is added.", "y = 300x + 100: the graph starts at (0, 100) and goes through (1, 400)."),
  gw: I("Read what the line tells", "Before you read a graph, look at the names and the numbers on both axes. To find the amount for a time, go up from the time to the line, and then to the left. To find the time for an amount, go the other way. A point has two numbers: the first one tells the time, the second one the amount. If the line starts at 0, the amount above 1 is the amount for each unit of time. If it starts higher, subtract the start first. The steeper line is the faster one.", "The point (2, 900) in a graph of time and visitors says: after 2 hours, there are 900 visitors."),
};
const { CH, CU } = makers(QZ, IM);
export const CHAPTERS: GkChapter[] = [
  CH("4.1.1", "is"), CH("4.1.2", "wh"), CH("4.1.3", "ee"), CH("4.2.1", "pe"), CH("4.3.1", "as"), CH("4.3.2", "aw"), CH("4.3.3", "ad"),
  CH("4.4.1", "ms"), CH("4.4.2", "md"), CH("4.4.3", "mw"), CH("4.4.4", "al"), CH("4.4.5", "wp"), CH("4.5.1", "da"), CH("4.5.2", "dm"), CU("4.5.3", "dw"),
  CH("4.6.1", "si"), CH("4.7.1", "gi"), CH("4.7.2", "wi"), CH("4.7.3", "iw"), CH("4.8.1", "dv"), CH("4.8.2", "dt"),
  CH("4.9.1", "ct"), CH("4.9.2", "et"), CU("4.9.3", "fv"), CH("4.9.4", "w2"), CH("4.9.5", "rv"),
  CH("4.10.1", "eg"), CH("4.10.2", "tg"), CH("4.10.3", "gr"), CH("4.10.4", "ig"), CU("4.10.5", "gw"),
];
