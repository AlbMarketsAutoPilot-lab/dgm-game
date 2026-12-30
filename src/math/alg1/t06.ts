// Math mode M9, Algebra 1 Topic 6
// ==== Topic 6: Exponents and Exponential Functions (Common Core N-RN.A.1, A.2, F-IF.C.7e, C.8b, F-BF.A.1, A.2, B.3, F-LE.A.1 to A.3, B.5,
// A-SSE.B.3c). Grade 8 knows whole exponents, also negative ones, √ and ∛, and simple interest comes from Grade 7; Topic 3 has arithmetic
// sequences only. Topic 6 adds: fractions as exponents and roots with any number, the laws of exponents for them, equations with x in the
// exponent, f(x) = a × b^x as rule, table, graph and story, growth and decay by a percent, half-lives, interest added several times a year,
// linear or exponential, geometric sequences (explicit and recursive), and moved and reflected exponential graphs. Metric and US: 6.3.1.
// Texts: x^(2/3) and 2^(x + 1) are drawn with raised exponents (`raised` in src/ui/quiz.ts), ⁴√(x³) as a root with a small 4; `W` in the shared
// file knows their values, so `wq` leaves out wrong options that are the same expression. An exponential function is an `Ef` (`eB` its text,
// `eV` a value, `wG` its graph with two dots); a geometric sequence is a `Gs`. Pictures: the new kind `win` (a plane with a scale for y). ====
import { type GkChapter, int, pick, type Rnd } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import type { CountPic } from "../../render/art-count";
import { cm, D, eqW, ex, form, fr, gcd, type Gen, half, I, M, makers, minus, nb, neg, nrm, nu, nv, over, pickQ, plus, Q6, type R, type RC, re, retry, rf, some, sq, T, type TCand, times, txt, u, wq, X, Z, z } from "./shared";
import { tab } from "../g8/t02";
import { picQ } from "../g7/t02";

type Ex = Partial<Question>;
type XY = [number, number];
type Pic = { t: string; pic: CountPic };
type NCs = [number, string][];
const abs = Math.abs, isI = Number.isInteger, i1 = (n: number): R => [n, 1], r3 = (n: number) => Math.round(n * 1000) / 1000 + 0;
/** a whole number as the answer, positive or with any sign; a fraction as the answer */
const nQ = (r: Rnd, l: Level, q: string, v: number, c: NCs, w: string, e?: Ex) => nu(r, l, q, v, c.filter(([n]) => isI(n) && n > 0), w, e ? { ex: e } : {});
const iQ = (r: Rnd, l: Level, q: string, v: number, c: NCs, w: string, e?: Ex) => sq(r, l, q, i1(v), c.filter(([n]) => isI(n)).map(([n, t]): RC => [i1(n + 0), t]), w, "i", e ? { ex: e } : {});
const fQ = (r: Rnd, l: Level, q: string, v: R, c: RC[], w: string, pos = false) => sq(r, l, q, v, c.filter(([x]) => x[1] && (!pos || x[0] > 0)), w, "f", { dmax: 1000, f: rf, ...(pos ? { pos: true } : {}) });

// ---- powers and roots as texts ----
const bs = (b: string | R) => { const t = typeof b === "string" ? b : rf(b); return /^(\d[\d,.]*|[a-z])$/.test(t) ? t : `(${t})`; };
/** a power; the exponent is a fraction, a whole number or a text; the exponent 1 is not written */
const pE = (b: string | number | R, e: string | number | R): string => {
  const B = bs(typeof b === "number" ? i1(b) : b); if (typeof e === "string") return `${B}^(${e})`;
  const k = nrm(typeof e === "number" ? i1(e) : e); return k[1] > 1 ? `${B}^(${rf(k)})` : k[0] === 1 ? B : `${B}${ex(k[0])}`;
};
const rad = (n: number, t: string) => `${n === 2 ? "√" : n === 3 ? "∛" : `${ex(n)}√`}${/^(\d+|[a-z])$/.test(t) ? t : `(${t})`}`;
const PW = (b: R, n: number): R => (n < 0 ? nrm([b[1] ** -n, b[0] ** -n]) : nrm([b[0] ** n, b[1] ** n]));
const add = (a: R, b: R) => `${rf(a)} ${b[0] < 0 ? M : "+"} ${rf([abs(b[0]), b[1]])}`, sub = (a: R, b: R) => (b[0] < 0 ? add(a, neg(b)) : `${rf(a)} ${M} ${rf(b)}`), mul = (a: R, b: R) => `${rf(a)} ${X} ${b[0] < 0 ? `(${rf(b)})` : rf(b)}`;
const f1 = (r: Rnd, dens = [2, 3, 4, 5, 6], hi = 0): R => fr(r, dens, 0, hi, 1), LT = ["x", "y", "a", "n"];
/** q^n = v */
const RO = [2, 3, 4, 5, 6, 7, 8, 9, 10].flatMap((q) => [2, 3, 4, 5].map((n) => ({ q, n, v: q ** n }))).filter((o) => o.v <= 1000);
const ro = (r: Rnd, ok: (o: { q: number; n: number; v: number }) => boolean = () => true) => pick(r, RO.filter(ok));
const nth = (n: number) => (n === 2 ? "square root" : n === 3 ? "cube root" : `${n}th root`);

// ======================= 6.1.1 convert between rational exponents and radicals =======================
const cre: Gen[] = [
  retry((r, l) => {
    const n = int(r, 3, 7), b = half(r) ? pick(r, LT) : String(int(r, 11, 97)), e = pE(b, [1, n]);
    return wq(r, l, form(r, `Which expression is the same as ${e}?`, `How do you write ${e} without an exponent?`), rad(n, b), [[`${b}/${n}`, `The exponent 1/${n} asks for a root. It does not divide by ${n}.`], [`1/${pE(b, n)}`, `That is the exponent ${M}${n}, not 1/${n}.`], [`${rad(2, b)}/${n}`, `1/${n} is one root, the ${nth(n)}, with no division after it.`], [rad(n === 3 ? 4 : n - 1, b), `Read the number under the line of 1/${n} again.`], [`${n}√${b}`, `The ${n} is the small number at the root. It does not multiply.`]], `The exponent 1/${n} means the ${nth(n)}.`);
  }),
  retry((r, l) => {
    const n = int(r, 3, 6), m = int(r, 2, 8), b = pick(r, LT); if (gcd(m, n) > 1) return undefined; const e = rad(n, pE(b, m));
    return wq(r, l, form(r, `Which power is the same as ${e}?`, `How do you write ${e} with one exponent?`), pE(b, [m, n]), [[pE(b, [n, m]), "The two numbers are switched. The number at the root goes under the line."], [pE(b, m * n), `A root divides the exponent by ${n}. It does not multiply it.`], [pE(b, m - n), `A root divides the exponent by ${n}. It does not subtract.`], [pE(b, [-m, n]), "A minus sign would mean 1 divided by the root."], [pE(b, [m, n + 1]), "Read the small number at the root again."]], `The exponent ${m} stands above the line, and the number at the root, ${n}, under it.`);
  }),
  retry((r, l) => {
    const { q, n, v } = ro(r), m = int(r, 2, 5), a = q ** m; if (gcd(m, n) > 1 || a > 1000 || q ** m === v) return undefined;
    return nQ(r, l, form(r, `What is the value of ${pE(v, [m, n])}?`, `Work out ${pE(v, [m, n])} without a calculator. What do you get?`), a, [[(v * m) / n, `That is ${v} ${X} ${m}/${n}. The exponent asks for a root and a power.`], [q, `That is only the ${nth(n)}. Now raise it to the power ${m}.`], [q * m, `Raise ${q} to the power ${m}. Do not multiply by ${m}.`], [v * m, `${v} is not multiplied by ${m}. Take the ${nth(n)} first.`], [n ** m, `The ${n} is the number of the root, not the base.`]], `The ${nth(n)} of ${v} is ${q}, and ${pE(q, m)} = ${a}.`);
  }),
  retry((r, l) => {
    if (half(r)) {
      const { q, n, v } = ro(r), m = int(r, 1, 4), a = q ** m; if (gcd(m, n) > 1 || a > 400) return undefined; const e = pE(v, [-m, n]);
      return fQ(r, l, form(r, `What is the value of ${e}?`, `Write ${e} as a fraction. Which one is it?`), [1, a], [[i1(-a), "A negative exponent does not make the number negative. It gives 1 divided by the power."], [i1(a), "The minus sign of the exponent is missing: it means 1 divided by the power."], [[1, q], m > 1 ? `That is only the ${nth(n)}. Raise it to the power ${m}, too.` : "Work out the root again."], [[m, a], `${m} belongs to the exponent. It does not multiply.`], [[1, q * m], `Raise ${q} to the power ${m}. Do not multiply by ${m}.`], [[1, v], `Take the ${nth(n)} of ${v} first.`]], `The ${nth(n)} of ${v} is ${q}.${m > 1 ? ` ${pE(q, m)} = ${a}, and` : " The"} the minus sign means 1 divided by it.`.replace("The the", "The"));
    }
    const n = int(r, 2, 4), p = int(r, 2, 5), q = int(r, 2, 5), m = int(r, 1, 3); if (p === q || gcd(p, q) > 1 || gcd(m, n) > 1 || Math.max(p, q) ** n > 625) return undefined; const P = p ** n, Q = q ** n, e = pE([P, Q], [m, n]);
    return fQ(r, l, form(r, `What is the value of ${e}?`, `Work out ${e}. Which fraction is it?`), [p ** m, q ** m], [[[q ** m, p ** m], "Only a negative exponent turns the fraction over."], [[p, q], `That is only the ${nth(n)}. Raise both numbers to the power ${m}, too.`], [[P * m, Q * n], "The exponent is not multiplied with the fraction. It asks for a root and a power."], [[p ** m, Q], `Take the ${nth(n)} of the number under the line, too.`], [[P, q ** m], `Take the ${nth(n)} of the number above the line, too.`], [[p * m, q * m + 1], `Raise both numbers to the power ${m}.`]], `The ${nth(n)} of ${P} is ${p}, and that of ${Q} is ${q}.${m > 1 ? ` Then raise both to the power ${m}.` : ""}`, true);
  }),
  retry((r, l) => {
    const n = pick(r, [2, 3]), m = pick(r, n === 2 ? [3, 5, 7] : [2, 4, 5, 7]), k = int(r, 2, 9), b = pick(r, LT), inn = half(r), t = inn ? rad(n, pE(`${k}${b}`, m)) : `${k}${rad(n, pE(b, m))}`, a = inn ? pE(`${k}${b}`, [m, n]) : `${k}${pE(b, [m, n])}`;
    return wq(r, l, form(r, `Which expression is the same as ${t}?`, `How do you write ${t} with a fraction as the exponent?`), a, [[inn ? `${k}${pE(b, [m, n])}` : pE(`${k}${b}`, [m, n]), inn ? `The ${k} stands under the root, too, so it belongs in the parentheses.` : `The ${k} stands in front of the root, so the exponent does not belong to it.`], [pE(`${k}${b}`, [n, m]), `The number at the root, ${n}, goes under the line of the exponent.`], [`${k}${pE(b, [n, m])}`, `The number at the root, ${n}, goes under the line of the exponent.`], [`${k}${pE(b, m * n)}`, `A root divides the exponent. It does not multiply it.`]], `The exponent is ${m}/${n}, and ${inn ? "the root covers both the number and the letter" : `the root covers only ${b}`}.`, {}, 1);
  }),
  retry((r, l) => {
    const b = pick(r, LT); if (half(r)) {
      const [i, j] = some(r, [2, 3, 4, 5], 2), m = pick(r, [1, 2, 3, 5]), e: R = nrm([m, i * j]), t = rad(i, rad(j, pE(b, m))); if (e[1] === 1) return undefined;
      return fQ(r, l, form(r, `${t} is a root of a root. Which exponent of ${b} means the same?`, `Write ${t} as one power of ${b}. What is the exponent?`), e, [[[m, i + j], `The two roots divide one after the other: divide by ${i} ${X} ${j}, not by ${i} + ${j}.`], [[m, j], "That is only the inner root. The outer one divides again."], [[m, i], "That is only the outer root. The inner one divides, too."], [[i * j, m], "The numbers at the roots go under the line."], [i1(m * i * j), "Roots divide the exponent. They do not multiply it."]], `The inner root gives ${rf([m, j])}, and the outer one divides that by ${i}: ${rf([m, j])} ${X} 1/${i} = ${rf(e)}.`, true);
    }
    const n = int(r, 2, 6), m = int(r, 1, 7); if (gcd(m, n) > 1) return undefined; const t = `1/${rad(n, pE(b, m))}`;
    return fQ(r, l, form(r, `${t} is a power of ${b}. What is its exponent?`, `Write ${t} as one power of ${b}. What is the exponent?`), [-m, n], [[[m, n], "The root stands under the line, so the exponent is negative."], [[-n, m], "The number at the root goes under the line of the exponent."], [[n, m], "The root stands under the line, and its number goes under the line of the exponent."], [i1(-m * n), "A root divides the exponent. It does not multiply it."]], `The root is ${pE(b, [m, n])}, and 1 divided by it turns the sign of the exponent.`);
  }),
];

// ======================= 6.1.2 solve exponential equations by rewriting the base =======================
const lx = (a: number, b: number) => txt([T(a, "x"), T(b)]), eqT = (a: string, b: string) => nb(`${a} = ${b}`);
const SOL = (r: Rnd, e: string) => form(r, `${e}. What is x?`, `Solve ${e}. What is x?`);
const seqn: Gen[] = [
  retry((r, l) => {
    const b = int(r, 2, 7), k = int(r, 2, 6), c = z(r, 1, 6), v = b ** k, x = k - c; if (v > 1000 || !x) return undefined;
    if (half(r)) { const a = int(r, 2, 9); if (a === b || a * v > 999) return undefined; return nQ(r, l, SOL(r, eqT(`${a} ${X} ${pE(b, "x")}`, cm(a * v))), k, [[v, `That is the value of ${pE(b, "x")}, not x.`], [v / b, `Do not divide by ${b}. Ask which power of ${b} is ${v}.`], [a * k, `Divide by ${a} first.`], [k + a, `Divide by ${a}. Do not add it.`]], `Divide by ${a}: ${pE(b, "x")} = ${v}, and ${v} = ${pE(b, k)}.`); }
    return iQ(r, l, SOL(r, eqT(pE(b, lx(1, c)), cm(v))), x, [[k, `${k} is the value of the whole exponent, ${lx(1, c)}. Now solve for x.`], [k + c, `Undo the ${abs(c)}: ${c > 0 ? "subtract it" : "add it"}.`], [v / b - c, `Do not divide by ${b}. Ask which power of ${b} is ${v}.`]], `${v} = ${pE(b, k)}, so ${lx(1, c)} = ${k}.`);
  }),
  retry((r, l) => {
    const b = int(r, 3, 19), a = int(r, 2, 9), d = int(r, 1, 7), x = z(r, 1, 8), p = z(r, 1, 12), q0 = a * x + p - d * x; if (a <= d || !q0 || abs(q0) > 40) return undefined; const S = q0 - p;
    return iQ(r, l, SOL(r, eqT(pE(b, lx(a, p)), pE(b, lx(d, q0)))), x, [[(q0 + p) / (a - d), `Take the ${Z(p)} to the other side with the opposite sign.`], [S / (a + d), `Subtract ${lx(d, 0)} on both sides. Do not add it.`], [S, `Divide by ${a - d} at the end.`], [q0 - p + (a - d), "Work out the last step again: divide."]], `The bases are equal, so the exponents are equal, too: ${lx(a, p)} = ${lx(d, q0)}. That gives ${a - d === 1 ? "x" : `${a - d}x`} = ${Z(S)}.`);
  }),
  retry((r, l) => {
    const b = pick(r, [2, 2, 3, 5, 6, 10]), i = int(r, 2, 6), j = int(r, 2, 9), B = b ** i, v = b ** j; if (i === j || j % i === 0 || B > 1000 || v > 1000) return undefined;
    return fQ(r, l, SOL(r, eqT(pE(B, "x"), cm(v))), [j, i], [[[i, j], `${cm(B)} = ${pE(b, i)}, so the exponent of ${b} is ${i}x. Then ${i}x = ${j}.`], [i1(j - i), `Divide the exponents. Do not subtract them.`], [i1(j), `That is the exponent for the base ${b}, not for ${cm(B)}.`], [[v, B], `Do not divide the numbers. Write both with the base ${b}.`], [i1(i * j), `${i}x = ${j}, so divide by ${i}.`]], `With the base ${b}, it is ${pE(b, `${i}x`)} = ${pE(b, j)}. So ${i}x = ${j}.`, true);
  }),
  retry((r, l) => {
    const b = int(r, 2, 6), c = z(r, 1, 6), k = int(r, 2, 5), v = b ** k; if (v > 1000) return undefined;
    if (half(r)) { const x = -k - c; if (!x) return undefined; return iQ(r, l, SOL(r, eqT(pE([1, b], lx(1, c)), cm(v))), x, [[k - c, `1/${b} is ${pE(b, -1)}, so the exponent is ${Z(-k)}, not ${k}.`], [-k + c, `Undo the ${abs(c)}: ${c > 0 ? "subtract it" : "add it"}.`], [-k, `That is the value of the whole exponent. Now solve for x.`], [k + c, "Watch the signs in both steps."]], `1/${b} to the power ${Z(-k)} is ${cm(v)}, so ${lx(1, c)} = ${Z(-k)}.`); }
    const i = int(r, 2, 3), t = int(r, 1, 3), B = b ** i, V = B ** t, x = -t - c; if (V > 1000 || !x || B > 130) return undefined;
    return iQ(r, l, SOL(r, eqT(pE(B, lx(1, c)), `1/${V}`)), x, [[t - c, `1 divided by a power has a negative exponent: 1/${V} is ${B}${ex(-t)}.`], [-t + c, `Undo the ${abs(c)}: ${c > 0 ? "subtract it" : "add it"}.`], [-t, "That is the value of the whole exponent. Now solve for x."], [t + c, "Watch the signs in both steps."]], `1/${V} = ${B}${ex(-t)}, so ${lx(1, c)} = ${Z(-t)}.`);
  }),
  retry((r, l) => {
    const b = pick(r, [2, 3, 5]), [i, j] = some(r, [1, 2, 3, 4, 5], 2), c = z(r, 1, 7), d = pick(r, [0, z(r, 1, 7)]), t = j * d - i * c, x = t / (i - j); if (!isI(x) || !x || abs(x) > 20 || Math.max(b ** i, b ** j) > 250) return undefined;
    const L = lx(i, i * c), Rr = lx(j, j * d);
    return iQ(r, l, SOL(r, eqT(pE(b ** i, lx(1, c)), pE(b ** j, lx(1, d)))), x, [[(d - c) / (i - j), `Multiply the whole exponent, also the number after x.`], [-c, "The bases are different, so first write both with the same base."], [(j * d + i * c) / (i - j), "Watch the sign when a number goes to the other side."], [t, `Divide by ${Z(i - j)} at the end.`], [d - c, "The exponents are equal only after both sides have the same base."]], `With the base ${b}, the exponents are ${L} and ${Rr}. They are equal for x = ${Z(x)}.`);
  }),
  retry((r, l) => {
    const b = pick(r, [2, 3, 5]), [i, j] = some(r, [2, 3, 4], 2), c = z(r, 1, 5), a = int(r, 1, 4), d = pick(r, [0, z(r, 1, 4)]); if (Math.max(b ** i, b ** j) > 130 || (a * j === i && i * c === j * d)) return undefined;
    const e = eqT(pE(b ** i, lx(1, c)), pE(b ** j, lx(a, d))), o = (p: string, q: string) => eqT(pE(b, p), pE(b, q));
    return pickQ(r, l, form(r, `Write both sides of ${e} with the base ${b}. What do you get?`, `${e}. Which equation shows this with the base ${b} on both sides?`), o(lx(i, i * c), lx(j * a, j * d)), [[o(lx(i, c), lx(j * a, d || j)), "Multiply the whole exponent, also the number after x."], [o(lx(1, c + i), lx(a, d + j)), "A power of a power: multiply the exponents. Do not add them."], [o(lx(j, j * c), lx(i * a, i * d)), `The two exponents are switched: ${b ** i} = ${pE(b, i)} and ${b ** j} = ${pE(b, j)}.`], [o(lx(1, c), lx(a, d)), `The base changes, so the exponents change, too.`]], `${b ** i} = ${pE(b, i)} and ${b ** j} = ${pE(b, j)}, so multiply the exponents by ${i} and by ${j}.`);
  }),
];

// ======================= 6.1.3 multiplication with rational exponents =======================
const SIM = (r: Rnd, e: string) => form(r, `Which expression is the same as ${e}?`, `Write ${e} with one exponent. What do you get?`), SI2 = (r: Rnd, e: string) => form(r, `Simplify ${e}. What do you get?`, `Which expression is equal to ${e}?`);
const whA = (a: R, b: R) => `The bases are equal, so add the exponents: ${add(a, b)} = ${rf(plus(a, b))}.`, whS = (a: R, b: R) => `The bases are equal, so subtract the exponents: ${sub(a, b)} = ${rf(minus(a, b))}.`, whM = (a: R, b: R) => `A power of a power: multiply the exponents, ${mul(a, b)} = ${rf(times(a, b))}.`;
const both = (r: Rnd, dens?: number[], hi = 0) => re(() => { const a = f1(r, dens, hi), b = f1(r, dens, hi); return a[1] !== b[1] && nv(a) !== nv(b) ? [a, b] : undefined; });
/** two exponents with the same number under the line */
const twin = (r: Rnd) => re(() => { const n = int(r, 3, 9), [p, q] = some(r, [1, 2, 3, 4, 5, 6, 7, 8], 2); return gcd(p, n) === 1 && gcd(q, n) === 1 && p % q && p > q ? [[p, n], [q, n]] as R[] : undefined; });
const mrx: Gen[] = [
  retry((r, l) => {
    const [a, b] = twin(r), s = plus(a, b), num = half(r), B = num ? String(int(r, 3, 15)) : pick(r, LT); if (s[1] === 1) return undefined;
    return wq(r, l, SIM(r, nb(`${pE(B, a)} ${X} ${pE(B, b)}`)), pE(B, s), [[pE(B, times(a, b)), "Add the exponents. Multiply them only for a power of a power."], [pE(B, [a[0] + b[0], a[1] * 2]), `Both exponents have ${a[1]} under the line, and so does the sum.`], [num ? pE(Number(B) ** 2, s) : `2${pE(B, s)}`, num ? "The base stays the same. Only the exponents are added." : "The letter is not added to itself. There is no 2 in front."], [pE(B, minus(a, b)), "For a multiplication, add the exponents. Do not subtract them."]], whA(a, b));
  }),
  retry((r, l) => {
    const [a, b] = both(r), s = plus(a, b), B = pick(r, LT); if (s[1] === 1) return undefined;
    return wq(r, l, SIM(r, nb(`${pE(B, a)} ${X} ${pE(B, b)}`)), pE(B, s), [[pE(B, times(a, b)), "Add the exponents. Multiply them only for a power of a power."], [pE(B, [a[0] + b[0], a[1] + b[1]]), "Find a common denominator first. Do not add the numbers under the line."], [pE(B, minus(a, b)), "For a multiplication, add the exponents. Do not subtract them."], [`2${pE(B, s)}`, "The letter is not added to itself. There is no 2 in front."]], whA(a, b));
  }),
  retry((r, l) => {
    const [a, b] = both(r, [2, 3, 4, 5]), s = plus(a, b), B = pick(r, LT), p = int(r, 2, 9), q = int(r, 2, 9), c = (k: number, e: R) => `${k}${pE(B, e)}`; if (p + q === p * q || s[1] === 1) return undefined;
    return wq(r, l, SI2(r, nb(`${c(p, a)} ${X} ${c(q, b)}`)), c(p * q, s), [[c(p + q, s), `Multiply the numbers in front: ${p} ${X} ${q}. Only the exponents are added.`], [c(p * q, times(a, b)), "Add the exponents. Do not multiply them."], [c(p + q, times(a, b)), "Multiply the numbers in front, and add the exponents."], [c(p * q, [a[0] + b[0], a[1] + b[1]]), "Find a common denominator first. Do not add the numbers under the line."]], `${p} ${X} ${q} = ${p * q}. Add the exponents: ${add(a, b)} = ${rf(s)}.`);
  }),
  retry((r, l) => {
    const [a, s] = both(r, [2, 3, 4, 5, 6], 2), k = minus(s, a), B = pick(r, LT); if (k[1] === 1 || nv(s) <= 0) return undefined; const S = half(r) ? s : i1(int(r, 1, 3)), K = minus(S, a);
    return fQ(r, l, form(r, `${nb(`${pE(B, a)} ${X} ${pE(B, "k")} = ${pE(B, S)}`)}. What is k?`, `Which number is k in ${nb(`${pE(B, a)} ${X} ${pE(B, "k")} = ${pE(B, S)}`)}?`), K, [[plus(S, a), `The two exponents on the left add up to ${rf(S)}. Subtract to find k.`], [over(S, a), "Exponents are added here, not multiplied. So subtract, do not divide."], [minus(a, S), `Subtract the other way around: ${sub(S, a)}.`], [[S[0] - a[0], Math.max(1, abs(S[1] - a[1]))], "Find a common denominator first."]], `${rf(a)} + k = ${rf(S)}, so k = ${sub(S, a)} = ${rf(K)}.`);
  }),
  retry((r, l) => {
    const { q, n, v } = ro(r), m = int(r, 1, 4), a = f1(r, [2, 3, 4, 6, 8]), b = minus([m, n], a), w = q ** m; if (gcd(m, n) > 1 || b[0] <= 0 || b[1] > 12 || nv(a) === nv(b) || w > 1000 || b[1] === 1) return undefined;
    return nQ(r, l, form(r, `What is the value of ${nb(`${pE(v, a)} ${X} ${pE(v, b)}`)}?`, `Work out ${nb(`${pE(v, a)} ${X} ${pE(v, b)}`)}. Which number is it?`), w, [[v, "The base stays, but the exponents still have to be added and worked out."], [v * m, `The exponent ${rf([m, n])} asks for a root${m > 1 ? " and a power" : ""}, not for a multiplication.`], [q, `That is only the ${nth(n)}. Raise it to the power ${m}, too.`], [(v * m) / n, `The exponent ${rf([m, n])} does not multiply ${v}.`], [q * m, `Raise ${q} to the power ${m}. Do not multiply by ${m}.`], [w * w, "Multiply the powers, not the value by itself: add the exponents first."]], `${add(a, b)} = ${rf([m, n])}. The ${nth(n)} of ${v} is ${q}${m > 1 ? `, and ${pE(q, m)} = ${w}` : ""}.`);
  }),
  retry((r, l) => {
    if (half(r)) {
      const [i, j] = some(r, [2, 3, 4, 5], 2), p = pick(r, [1, 1, 2, 3]), q = pick(r, [1, 2, 3]), a: R = [p, i], b: R = [q, j], B = pick(r, LT); if (gcd(p, i) > 1 || gcd(q, j) > 1) return undefined; const s = plus(a, b), e = nb(`${rad(i, pE(B, p))} ${X} ${rad(j, pE(B, q))}`);
      return wq(r, l, form(r, `Write ${e} as one power. What do you get?`, `Which power is equal to ${e}?`), pE(B, s), [[pE(B, [p + q, i * j]), "Write both roots as powers. Then add the two fractions with a common denominator."], [pE(B, [p + q, i + j]), "Find a common denominator. Do not add the numbers of the roots."], [pE(B, times(a, b)), "Add the exponents. Do not multiply them."], [pE(B, plus([i, p], [j, q])), "The number at the root goes under the line of the exponent."]], `The exponents are ${rf(a)} and ${rf(b)}: ${add(a, b)} = ${rf(s)}.`);
    }
    const [a, c] = both(r, [2, 3, 4]), [b, d] = both(r, [2, 3, 5, 6]), s = plus(a, c), t = plus(b, d), k = (e: R, f: R) => `${pE("x", e)}${pE("y", f)}`; if (s[1] === 1 || t[1] === 1) return undefined;
    return wq(r, l, SI2(r, `${k(a, b)} ${X} ${k(c, d)}`), k(s, t), [[k(times(a, c), times(b, d)), "Add the exponents of each letter. Do not multiply them."], [pE("xy", plus(s, t)), "x and y are different bases, so their exponents stay apart."], [k(t, s), "The exponents of x and y are switched."], [k([a[0] + c[0], a[1] + c[1]], [b[0] + d[0], b[1] + d[1]]), "Find a common denominator first. Do not add the numbers under the line."]], `For x: ${add(a, c)} = ${rf(s)}. For y: ${add(b, d)} = ${rf(t)}.`);
  }),
];

// ======================= 6.1.4 division with rational exponents =======================
const drx: Gen[] = [
  retry((r, l) => {
    const [a, b] = twin(r), s = minus(a, b), num = half(r), B = num ? String(int(r, 3, 15)) : pick(r, LT); if (s[1] === 1) return undefined;
    return wq(r, l, SIM(r, nb(`${pE(B, a)} ${D} ${pE(B, b)}`)), pE(B, s), [[pE(B, over(a, b)), "Subtract the exponents. Do not divide them."], [pE(B, plus(a, b)), "Adding belongs to a multiplication. Here, subtract the exponents."], [pE(B, minus(b, a)), "Subtract the second exponent from the first one, not the other way around."], ...(num ? [["1", `The bases are not divided by each other. The base ${B} stays.`] as TCand] : [])], whS(a, b));
  }),
  retry((r, l) => {
    const [a, b] = both(r), s = minus(a, b), B = pick(r, LT), ov = b[0] === 0; if (ov) return undefined;
    return wq(r, l, SIM(r, nb(`${pE(B, a)} ${D} ${pE(B, b)}`)), pE(B, s), [[pE(B, over(a, b)), "Subtract the exponents. Do not divide them."], [pE(B, plus(a, b)), "Adding belongs to a multiplication. Here, subtract the exponents."], [pE(B, minus(b, a)), "Subtract the second exponent from the first one. The result can be negative."], [pE(B, times(a, b)), "Subtract the exponents. Do not multiply them."]], whS(a, b));
  }),
  retry((r, l) => {
    const [a, b] = both(r, [2, 3, 4, 5], 1), s = minus(a, b), B = pick(r, LT), q = int(r, 2, 9), k = int(r, 2, 9), c = (n: number, e: R) => `${n}${pE(B, e)}`, p = q * k; if (nv(s) <= 0 || p - q === k || s[1] === 1) return undefined;
    return wq(r, l, SI2(r, nb(`${c(p, a)} ${D} (${c(q, b)})`)), c(k, s), [[c(p - q, s), `Divide the numbers in front: ${p} ${D} ${q}. Only the exponents are subtracted.`], [c(k, over(a, b)), "Subtract the exponents. Do not divide them."], [c(k, plus(a, b)), "Subtract the exponents. Adding belongs to a multiplication."], [c(p - q, over(a, b)), "Divide the numbers in front, and subtract the exponents."]], `${p} ${D} ${q} = ${k}. Subtract the exponents: ${sub(a, b)} = ${rf(s)}.`);
  }),
  retry((r, l) => {
    const [a, s] = both(r, [2, 3, 4, 5, 6], 1), B = pick(r, LT), up = half(r), k = up ? plus(s, a) : minus(a, s), e = nb(up ? `${pE(B, "k")} ${D} ${pE(B, a)} = ${pE(B, s)}` : `${pE(B, a)} ${D} ${pE(B, "k")} = ${pE(B, s)}`); if (!k[0]) return undefined;
    return fQ(r, l, form(r, `${e}. What is k?`, `Which number is k in ${e}?`), k, [[up ? minus(s, a) : minus(s, a), up ? `k ${M} ${rf(a)} is ${rf(s)}, so add ${rf(a)}.` : `Check it: ${rf(a)} ${M} k must be ${rf(s)}.`], [up ? minus(a, s) : plus(a, s), up ? `k ${M} ${rf(a)} is ${rf(s)}, so add ${rf(a)}.` : `${rf(a)} ${M} k is ${rf(s)}, so k is the difference.`], [times(a, s), "The exponents are subtracted, not multiplied."], [over(s, a), "The exponents are subtracted, not divided."]], up ? `k ${M} ${rf(a)} = ${rf(s)}, so k = ${add(s, a)} = ${rf(k)}.` : `${rf(a)} ${M} k = ${rf(s)}, so k = ${sub(a, s)} = ${rf(k)}.`);
  }),
  retry((r, l) => {
    const { q, n, v } = ro(r), m = int(r, 1, 4), b = f1(r, [2, 3, 4, 6]), a = plus([m, n], b), w = q ** m; if (gcd(m, n) > 1 || a[1] > 12 || w > 1000 || a[1] === 1) return undefined;
    return nQ(r, l, form(r, `What is the value of ${nb(`${pE(v, a)} ${D} ${pE(v, b)}`)}?`, `Work out ${nb(`${pE(v, a)} ${D} ${pE(v, b)}`)}. Which number is it?`), w, [[v, "The base stays, but the exponents still have to be subtracted and worked out."], [v * m, `The exponent ${rf([m, n])} asks for a root${m > 1 ? " and a power" : ""}, not for a multiplication.`], [q, `That is only the ${nth(n)}. Raise it to the power ${m}, too.`], [(v * m) / n, `The exponent ${rf([m, n])} does not multiply ${v}.`], [q * m, `Raise ${q} to the power ${m}. Do not multiply by ${m}.`], [1, "The bases are not divided by each other. Subtract the exponents."]], `${sub(a, b)} = ${rf([m, n])}. The ${nth(n)} of ${v} is ${q}${m > 1 ? `, and ${pE(q, m)} = ${w}` : ""}.`);
  }),
  retry((r, l) => {
    if (half(r)) {
      const [i, j] = some(r, [2, 3, 4, 5], 2), p = pick(r, [1, 2, 3, 5]), q = pick(r, [1, 1, 2, 3]), a: R = [p, i], b: R = [q, j], B = pick(r, LT); if (gcd(p, i) > 1 || gcd(q, j) > 1) return undefined; const s = minus(a, b), e = nb(`${rad(i, pE(B, p))} ${D} ${rad(j, pE(B, q))}`); if (!s[0]) return undefined;
      return wq(r, l, form(r, `Write ${e} as one power. What do you get?`, `Which power is equal to ${e}?`), pE(B, s), [[pE(B, over(a, b)), "Subtract the exponents. Do not divide them."], [pE(B, plus(a, b)), "That is the product of the two roots. For a division, subtract."], [pE(B, neg(s)), "Subtract the second exponent from the first one."], [pE(B, minus([i, p], [j, q])), "The number at the root goes under the line of the exponent."]], `The exponents are ${rf(a)} and ${rf(b)}: ${sub(a, b)} = ${rf(s)}.`);
    }
    const [a, c] = both(r, [2, 3, 4], 1), [d, b] = both(r, [2, 3, 5, 6], 1), s = minus(a, c), t = minus(d, b); if (nv(s) <= 0 || nv(t) <= 0) return undefined; const k = (e: R, f: R) => `${pE("x", e)}${pE("y", f)}`;
    return wq(r, l, `${form(r, "Simplify", "Divide")} ${nb(`${k(a, b)} ${D} (${k(c, d)})`)}, with positive exponents only. What do you get?`, `${pE("x", s)}/${pE("y", t)}`, [[k(s, t), `y has the greater exponent in the second part: ${sub(b, d)} is negative, so y goes under the line.`], [`${pE("y", t)}/${pE("x", s)}`, "x has the greater exponent in the first part, so x stays above the line."], [k(plus(a, c), plus(b, d)), "Subtract the exponents. Adding belongs to a multiplication."], [`${pE("x", over(a, c))}/${pE("y", over(d, b))}`, "Subtract the exponents. Do not divide them."]], `For x: ${sub(a, c)} = ${rf(s)}. For y: ${sub(b, d)} = ${rf(neg(t))}, so y goes under the line.`);
  }),
];

// ======================= 6.1.5 power rule with rational exponents =======================
const prx: Gen[] = [
  retry((r, l) => {
    const a = f1(r, [2, 3, 4, 5, 6, 8, 9]), n = int(r, 2, 12), p = times(a, i1(n)), B = pick(r, LT); if (gcd(n, a[1]) === 1 || n === p[0]) return undefined;
    return wq(r, l, SIM(r, `(${pE(B, a)})${ex(n)}`), pE(B, p), [[pE(B, plus(a, i1(n))), "Multiply the exponents. Add them only when two powers are multiplied."], [pE(B, [a[0] * n, a[1] * n + 1]), `Multiply only the number above the line by ${n}.`], [pE(B, over(a, i1(n))), `Multiply by ${n}. Do not divide by it.`], [`${n}${pE(B, a)}`, `The ${n} is an exponent. It does not multiply the power.`]], whM(a, i1(n)));
  }),
  retry((r, l) => {
    const [a, b] = both(r, [2, 3, 4, 5, 6, 7], 1), s = half(r) ? -1 : 1, c: R = [b[0] * s, b[1]], p = times(a, c), B = pick(r, LT);
    return wq(r, l, SIM(r, pE(pE(B, a), c)), pE(B, p), [[pE(B, plus(a, c)), "Multiply the exponents. Add them only when two powers are multiplied."], [pE(B, over(a, c)), "Multiply the exponents. Do not divide them."], [pE(B, neg(p)), s < 0 ? "One exponent is negative, so the product is negative." : "Both exponents are positive, so the product is positive."], [pE(B, over(c, a)), "Multiply the exponents. Do not divide them."]], whM(a, c));
  }),
  retry((r, l) => {
    const { q, n, v } = ro(r, (o) => o.v > 7), m = int(r, 1, 3), t = int(r, 1, 4), p = n * t, B = pick(r, LT), k = q ** m; if (gcd(m, n) > 1 || k > 400 || m * t === p) return undefined; const e = pE(`${v}${pE(B, p)}`, [m, n]), c = (a: number | string, x: R | number) => `${a}${pE(B, x)}`;
    return wq(r, l, SI2(r, e), c(k, m * t), [[c(v, m * t), `The exponent belongs to ${v}, too: take the ${nth(n)} of ${v}${m > 1 ? ` and raise it to the power ${m}` : ""}.`], ...((v * m) % n ? [] : [[c((v * m) / n, m * t), `${v} is not multiplied by ${m}/${n}. Take the ${nth(n)}.`] as TCand]), [c(k, plus(i1(p), [m, n])), "A power of a power: multiply the exponents. Do not add them."], [c(k, p), `The exponent of ${B} changes, too: multiply it by ${m}/${n}.`], [c(q * m + 1, m * t), `Raise the root to the power ${m}, step by step.`]], `The ${nth(n)} of ${v} is ${q}${m > 1 ? `, and ${pE(q, m)} = ${k}` : ""}. For ${B}: ${mul(i1(p), [m, n])} = ${m * t}.`);
  }),
  retry((r, l) => {
    const b = int(r, 2, 9), k = int(r, 2, 5), a = f1(r, [2, 3, 4, 5, 6, 7, 8], 1), c = over(i1(k), a), v = b ** k; if (v > 1000 || c[1] === 1 || c[0] > 30) return undefined;
    return nQ(r, l, form(r, `What is the value of ${pE(pE(b, a), c)}?`, `Work out ${pE(pE(b, a), c)}. Which number is it?`), v, [[b * k, `Raise ${b} to the power ${k}. Do not multiply by ${k}.`], [k, `${k} is the exponent. The base ${b} is missing.`], [b, `The two exponents do not cancel completely: ${mul(a, c)} = ${k}.`], [k ** b, "The base and the exponent are switched."], [b ** (k - 1), `Work out ${pE(b, k)} again, factor by factor.`], [b ** (k + 1), `Work out ${pE(b, k)} again, factor by factor.`]], `${mul(a, c)} = ${k}, and ${pE(b, k)} = ${cm(v)}.`);
  }),
  retry((r, l) => {
    const [a, p] = both(r, [2, 3, 4, 5, 6], 1), B = pick(r, LT), K = over(p, a), fst = half(r), e = nb(`${fst ? pE(pE(B, "k"), a) : pE(pE(B, a), "k")} = ${pE(B, p)}`); if (K[1] > 20) return undefined;
    return fQ(r, l, form(r, `${e}. What is k?`, `Which number is k in ${e}?`), K, [[minus(p, a), "The exponents are multiplied, not added. So divide to find k."], [times(p, a), `k ${X} ${rf(a)} must be ${rf(p)}. Divide, do not multiply.`], [over(a, p), `Divide the other way around: ${rf(p)} by ${rf(a)}.`], [plus(p, a), "Divide the exponents. Do not add them."]], `k ${X} ${rf(a)} = ${rf(p)}, so k = ${rf(p)} ${X} ${rf(over(i1(1), a))} = ${rf(K)}.`, true);
  }),
  retry((r, l) => {
    const { q, n, v } = ro(r, (o) => o.n > 1 && o.v > 7), m = int(r, 1, 3), s = int(r, 1, 4), t = int(r, 1, 3), k = q ** m; if (gcd(m, n) > 1 || k > 400 || s === t || m === n) return undefined; const e = pE(`${v}${pE("x", n * s)}/${pE("y", n * t)}`, [m, n]), o = (c: number, a: R | number, b: R | number) => `${c}${pE("x", a)}/${pE("y", b)}`;
    return wq(r, l, SI2(r, e), o(k, m * s, m * t), [[o(k, m * s, n * t), "The exponent belongs to the part under the line, too."], [o(v, m * s, m * t), `The exponent belongs to ${v}, too: take its ${nth(n)}.`], [o(k, m * t, m * s), "The exponents of x and y are switched."], [o(k, plus(i1(n * s), [m, n]), plus(i1(n * t), [m, n])), "A power of a power: multiply the exponents. Do not add them."], [o(k, n * s, n * t), "The exponents of x and y change, too."]], `The ${nth(n)} of ${v} is ${q}${m > 1 ? `, and ${pE(q, m)} = ${k}` : ""}. Multiply the exponents of x and y by ${m}/${n}.`);
  }),
];

// ======================= 6.1.6 simplify expressions involving rational exponents =======================
const POS = (r: Rnd, e: string) => form(r, `Simplify ${e}, with positive exponents only. What do you get?`, `Which expression with positive exponents is equal to ${e}?`);
const sim: Gen[] = [
  retry((r, l) => {
    const [a, b] = both(r), c = f1(r), s = plus(a, b), t = minus(s, c), B = pick(r, LT); if (t[0] <= 0 || nv(c) === nv(a) || nv(c) === nv(b) || t[1] > 30) return undefined;
    return wq(r, l, SI2(r, nb(`${pE(B, a)} ${X} ${pE(B, b)} ${D} ${pE(B, c)}`)), pE(B, t), [[pE(B, plus(s, c)), "The last part is a division, so subtract its exponent."], [pE(B, over(times(a, b), c)), "Add for a multiplication and subtract for a division. Do not multiply the exponents."], [pE(B, s), `The last part is still missing: subtract ${rf(c)}.`], [pE(B, minus(minus(a, b), c)), `The first sign is a multiplication, so add ${rf(b)}.`]], `Add, then subtract: ${add(a, b)} = ${rf(s)}, and ${sub(s, c)} = ${rf(t)}.`);
  }),
  retry((r, l) => {
    const [a, b] = both(r), d = minus(a, b), B = pick(r, LT); if (d[0] <= 0) return undefined; const e = nb(half(r) ? `${pE(B, neg(a))} ${X} ${pE(B, b)}` : `${pE(B, b)} ${D} ${pE(B, a)}`);
    return wq(r, l, POS(r, e), `1/${pE(B, d)}`, [[pE(B, d), `The exponent is ${rf(neg(d))}. The minus sign means 1 divided by the power.`], [`${M}${pE(B, d)}`, "A negative exponent does not make the value negative. It means 1 divided by the power."], [`1/${pE(B, plus(a, b))}`, `The exponents have different signs, so subtract: ${sub(b, a)}.`], [`1/${pE(B, times(a, b))}`, "Do not multiply the exponents here."]], `The exponent is ${sub(b, a)} = ${rf(neg(d))}, so it is 1 divided by ${pE(B, d)}.`);
  }),
  retry((r, l) => {
    const a = f1(r, [2, 3, 4, 5, 6]), n = int(r, 2, 6), b = f1(r, [2, 3, 4]), p = times(a, i1(n)), t = plus(p, b), B = pick(r, LT), dv = half(r), R0 = dv ? minus(p, b) : t; if (R0[0] <= 0 || nv(p) === nv(b)) return undefined;
    return wq(r, l, SI2(r, nb(`(${pE(B, a)})${ex(n)} ${dv ? D : X} ${pE(B, b)}`)), pE(B, R0), [[pE(B, dv ? minus(plus(a, i1(n)), b) : plus(plus(a, i1(n)), b)), "A power of a power: multiply the exponents. Do not add them."], [pE(B, dv ? plus(p, b) : minus(p, b)), dv ? "For a division, subtract the exponents." : "For a multiplication, add the exponents."], [pE(B, dv ? over(p, b) : times(p, b)), `First multiply by ${n}. Then ${dv ? "subtract" : "add"} the exponents.`], [pE(B, times(dv ? minus(a, b) : plus(a, b), i1(n))), `The exponent ${n} belongs only to the part in the parentheses.`]], `${mul(a, i1(n))} = ${rf(p)}, and ${dv ? sub(p, b) : add(p, b)} = ${rf(R0)}.`);
  }),
  retry((r, l) => {
    const { q, n, v } = ro(r, (o) => o.v > 7), m = int(r, 1, 3), b = f1(r, [2, 3, 4, 5], 1), B = pick(r, LT), k = q ** m, s = plus([m, n], b); if (gcd(m, n) > 1 || k > 400) return undefined; const c = (a: number, x: R) => `${a}${pE(B, x)}`;
    return wq(r, l, SI2(r, nb(`${pE(`${v}${B}`, [m, n])} ${X} ${pE(B, b)}`)), c(k, s), [[c(v, s), `The exponent ${m}/${n} belongs to ${v}, too: take its ${nth(n)}.`], [pE(`${v}${B}`, s), `The second part has only ${B} as its base, so add the exponents of ${B} only.`], [c(k, times([m, n], b)), "Add the exponents. Do not multiply them."], ...((v * m) % n ? [] : [[c((v * m) / n, s), `${v} is not multiplied by ${m}/${n}. Take the ${nth(n)}.`] as TCand])], `The ${nth(n)} of ${v} is ${q}${m > 1 ? `, and ${pE(q, m)} = ${k}` : ""}. For ${B}: ${add([m, n], b)} = ${rf(s)}.`);
  }),
  retry((r, l) => {
    const [a, b] = both(r, [2, 3, 4, 6]), n = pick(r, [4, 6, 8, 12]), p = times(a, i1(n)), q = times(b, i1(n)), c = f1(r, [2, 3, 4], 2), s = minus(p, c); if (p[1] > 1 || q[1] > 1 || s[0] <= 0) return undefined; const k = (e: R, f: R) => `${pE("x", e)}${pE("y", f)}`;
    return wq(r, l, SI2(r, nb(`(${k(a, b)})${ex(n)} ${D} ${pE("x", c)}`)), k(s, q), [[k(s, b), `The exponent ${n} belongs to y, too.`], [k(minus(plus(a, i1(n)), c), plus(b, i1(n))), "A power of a power: multiply the exponents. Do not add them."], [k(plus(p, c), q), `For a division, subtract the exponents of x.`], [k(s, minus(q, c)), "Only x is divided. The exponent of y stays."], [k(over(p, c), q), "Subtract the exponents of x. Do not divide them."]], `For x: ${mul(a, i1(n))} = ${rf(p)}, and ${sub(p, c)} = ${rf(s)}. For y: ${mul(b, i1(n))} = ${rf(q)}.`);
  }),
  retry((r, l) => {
    const { q, n, v } = ro(r, (o) => o.v > 7), m = int(r, 1, 3), t = int(r, 1, 4), k = q ** m, B = pick(r, LT), nn = half(r); if (gcd(m, n) > 1 || k > 400) return undefined;
    const P = pE(B, m * t), a = nn ? `${P}/${k}` : `${k}/${P}`, E = rf([nn ? -m : m, n]);
    return wq(r, l, POS(r, `(${v}${B}${ex(-n * t)})^(${E})`), a, [[`${k}${P}`, nn ? `The exponent ${E} is negative, so the ${k} goes under the line.` : `The exponent of ${B} is negative, so ${B} goes under the line.`], [nn ? `${k}/${P}` : `${P}/${k}`, nn ? "Two negative exponents of the letter multiply to a positive one." : `Only ${B} has a negative exponent. The ${k} stays above the line.`], [nn ? `${P}/${v}` : `${v}/${P}`, `Take the ${nth(n)} of ${v}, too.`], [`${M}${k}${P}`, "Negative exponents do not make the value negative."]], `For ${B}: ${mul(i1(-n * t), [nn ? -m : m, n])} = ${Z(nn ? m * t : -m * t)}. For ${v}: the ${nth(n)} is ${q}${m > 1 ? `, and ${pE(q, m)} = ${k}` : ""}.`);
  }),
];

// ---- exponential functions a × b^(x − h) + k ----
type Ef = { a: R; b: R; h?: number; k?: number };
const ef = (a: number | R, b: number | R, h = 0, k = 0): Ef => ({ a: typeof a === "number" ? i1(a) : nrm(a), b: typeof b === "number" ? i1(b) : nrm(b), h: h + 0, k: k + 0 });
const front = (a: R) => (nv(a) === 1 ? "" : nv(a) === -1 ? M : `${rf(a)} ${X} `), tail = (k = 0) => (k ? ` ${k < 0 ? M : "+"} ${cm(abs(k))}` : "");
/** 3 × 2^(x − 1) + 4 */
const eB = (E: Ef, v = "x") => nb(`${front(E.a)}${pE(E.b, txt([T(1, v), T(-(E.h ?? 0))]))}${tail(E.k)}`), eT = (E: Ef, f = "f", v = "x") => nb(`${f}(${v}) = ${eB(E, v)}`);
const eV = (E: Ef, x: number): R => plus(times(E.a, PW(E.b, x - (E.h ?? 0))), i1(E.k ?? 0));
const lT = (m: number, b: number, v = "x") => nb(txt([T(m, v), T(b)]));
type Bad = [Ef, string][];

/** the part of the graph that lies in the window */
const curve = (E: Ef, wx: XY, wy: XY): XY[] => {
  const a = nv(E.a), b = nv(E.b), h = E.h ?? 0, k = E.k ?? 0, f = (x: number) => a * b ** (x - h) + k, inv = (y: number) => { const q = (y - k) / a; return q > 0 ? h + Math.log(q) / Math.log(b) : NaN; }, xs = new Set<number>();
  for (let x = wx[0] * 10; x <= wx[1] * 10; x++) xs.add(x / 10); for (const y of wy) { const x = inv(y); if (x > wx[0] && x < wx[1]) xs.add(x); }
  return [...xs].sort((p, q) => p - q).map((x): XY => [r3(x), r3(f(x))]).filter(([, y]) => y >= wy[0] - 0.02 && y <= wy[1] + 0.02);
};
/** the places on the grid where a point can be read */
const spots = (E: Ef, wx: XY, wy: XY, sy = 1): XY[] => { const o: XY[] = []; for (let x = wx[0]; x <= wx[1]; x++) { const y = nv(eV(E, x)); if (isI(y / sy) && y >= wy[0] && y <= wy[1]) o.push([x, y]); } return o; };
const pT = ([x, y]: XY) => `(${Z(x)}, ${Z(y)})`, S3: XY = [-3, 3];
/** a graph as an answer: its name tells two points and the level it comes close to */
const wG = (E: Ef, wx: XY, wy: XY): Pic | undefined => {
  const h = E.h ?? 0, s = spots(E, wx, wy), p = s.filter(([x]) => x === h), q = s.filter(([x]) => abs(x - h) === 1).slice(-1), d = [...p, ...q].sort((a, b) => a[0] - b[0]), c = curve(E, wx, wy); if (d.length < 2 || c.length < 20) return undefined;
  return { t: nb(`Through ${d.map(pT).join(" and ")}`) + (E.k ? `, close to y = ${Z(E.k)} on the ${nv(E.b) > 1 ? "left" : "right"}` : ""), pic: { kind: "win", x: wx, y: wy, crv: [c], pts: d, sm: true } };
};
const wQ = (r: Rnd, l: Level, q: string, A: Ef, c: Bad, w: string, wx: XY, wy: XY) => { const a = wG(A, wx, wy), o = c.flatMap(([e, t]): [Pic, string][] => { const g = wG(e, wx, wy); return g && !eqW(eB(e), eB(A)) ? [[g, t]] : []; }); return a ? picQ(r, l, q, a, o, w) : undefined; };
/** a graph beside a question, with its dots at the places `at` */
const wB = (E: Ef, at: number[], wx: XY, wy: XY, sy = 1): CountPic | undefined => { const s = spots(E, wx, wy, sy).filter(([x]) => at.includes(x)), c = curve(E, wx, wy); return s.length < at.length || c.length < 12 ? undefined : { kind: "win", x: wx, y: wy, ...(sy > 1 ? { sy } : {}), crv: [c], pts: s }; };
const GR = (r: Rnd, f: string) => form(r, `Which graph shows ${f}?`, `Which picture is the graph of ${f}?`), RUL = (r: Rnd) => form(r, "This is the graph of f. What is f(x)?", "Which rule for f(x) gives this graph?"), TRL = (r: Rnd) => form(r, "Which rule gives the values f(x) in this table?", "What is the rule for f(x) in this table?");
const inv = (b: R) => over(i1(1), b), stp = (E: Ef) => `At x = 0, the value is ${rf(E.a)}, and each step to the right multiplies it by ${rf(E.b)}.`;

// ======================= 6.2.1 graph exponential functions =======================
const gex: Gen[] = [
  retry((r, l) => {
    const up = half(r), b = pick(r, [2, 3, 4]), B: R = up ? i1(b) : [1, b], o = pick(r, [2, 3, 4].filter((x) => x !== b)), O: R = up ? i1(o) : [1, o], A = ef(1, B);
    return wQ(r, l, GR(r, eT(A)), A, [[ef(1, inv(B)), up ? `${b} is greater than 1, so the graph rises to the right.` : `1/${b} is less than 1, so the graph falls to the right.`], [ef(1, O), `At x = ${Z(up ? 1 : -1)}, the value must be ${b}.`], [ef(1, inv(O)), `At x = ${Z(up ? 1 : -1)}, the value must be ${b}.`], [ef(2, B), "At x = 0, the value is 1, as for every power with the exponent 0."]], `The graph goes through (0, 1), and each step to the right multiplies the height by ${rf(B)}.`, S3, [0, 9]);
  }),
  retry((r, l) => {
    const a = z(r, 2, 12), b = half(r) ? i1(int(r, 2, 6)) : ([1, int(r, 2, 4)] as R), E = ef(a, b), ab = nv(eV(E, 1)), P = (x: number, y: number): string => pT([x, y]);
    return pickQ(r, l, form(r, `Where does the graph of ${eT(E)} cross the y-axis?`, `At which point does the graph of ${eT(E)} meet the y-axis?`), P(0, a), [...(isI(ab) ? [[P(0, ab), `That is the value for x = 1. On the y-axis, x is 0.`] as TCand] : []), [P(0, 1), `The power is 1 for x = 0, but it is still multiplied by ${Z(a)}.`], [P(a, 0), "The x-coordinate comes first. On the y-axis, it is 0."], [P(0, 0), `A power with the exponent 0 is 1, not 0.`], [P(0, -a), "Look at the sign of the number in front."], ...(b[1] === 1 ? [[P(0, b[0]), `${b[0]} is the factor for each step, not the start.`] as TCand] : [])], `For x = 0, the power is 1, and ${Z(a)} ${X} 1 is ${Z(a)}.`);
  }),
  retry((r, l) => {
    const a = pick(r, [2, 3, 4]), up = half(r), b = pick(r, [2, 3]), B: R = up ? i1(b) : [1, b], A = ef(a, B); if (a === b || a * b > 9) return undefined;
    return wQ(r, l, GR(r, eT(A)), A, [[ef(a, inv(B)), up ? `${b} is greater than 1, so the graph rises to the right.` : `1/${b} is less than 1, so the graph falls to the right.`], [ef(1, B), `At x = 0, the value is ${a}, not 1.`], [ef(b, up ? a : [1, a]), `${a} is the value at x = 0, and ${rf(B)} is the factor. They are switched here.`], [ef(1, up ? a * b : [1, a * b]), `Do not multiply ${a} by the base first. The exponent belongs to the base only.`]], stp(A), S3, [0, 9]);
  }),
  retry((r, l) => {
    const a = z(r, 2, 9), b = int(r, 2, 5), n = int(r, 1, 3), E = ef(a, b), y = eV(E, -n), P = (v: R) => nb(`(${Z(-n)}, ${rf(v)})`), v = b ** n;
    return pickQ(r, l, form(r, `Which point is on the graph of ${eT(E)}?`, `The graph of ${eT(E)} goes through one of these points. Which one?`), P(y), [[P(i1(-a * v)), "A negative exponent gives 1 divided by the power. It does not change the sign."], [P(i1(a * v)), `The exponent is ${Z(-n)}, so divide by ${v}. Do not multiply.`], [P(neg(y)), a > 0 ? "A power of a positive number is always positive." : "The number in front is negative, so the value is negative."], [P(nrm([1, abs(a) * v])), `Only the power goes under the line: ${Z(a)} stays above it.`]].filter(([t]) => t !== P(y)) as TCand[], `${pE(b, -n)} = 1/${v}, and ${Z(a)} ${X} 1/${v} = ${rf(y)}.`);
  }),
  retry((r, l) => {
    const a = z(r, 2, 12), up = half(r), n = int(r, 2, 5), b: R = up ? (half(r) ? i1(n) : [n + 1, n]) : half(r) ? [1, n] : [n, n + 1], E = ef(a, b), S = (rise: boolean, pos: boolean) => `It ${rise ? "rises" : "falls"} from left to right and stays ${pos ? "above" : "below"} the x-axis`, rise = up === a > 0, pos = a > 0, k = "Try x = 0 and x = 1.";
    return pickQ(r, l, form(r, `What is true of the graph of ${eT(E)}?`, `Which sentence describes the graph of ${eT(E)}?`), S(rise, pos), [[S(!rise, pos), `${k} The value goes ${rise ? "up" : "down"}.`], [S(rise, !pos), `The number in front is ${pos ? "positive" : "negative"}, and so are all values.`], [S(!rise, !pos), `${k} Look at the sign and at the direction.`]], `For x = 0, the value is ${Z(a)}, and for x = 1, it is ${rf(eV(E, 1))}. No power is ever 0.`);
  }),
  retry((r, l) => {
    const a = pick(r, [1, 2, 3, 4, 5]), b = int(r, 2, 5), n = int(r, 4, 6), E = ef(a, b), sy = a * b > 10 ? 5 : a * b > 8 ? 2 : 1, pic = wB(E, [0, 1], [-2, 3], [0, sy * 8]), v = a * b ** n; if (!pic || v > 5000 || a % sy) return undefined;
    return nQ(r, l, form(r, `This is the graph of f(x) = a ${X} b^(x). What is f(${n})?`, `f(x) = a ${X} b^(x) has this graph. What is f(${n})?`), v, [[b ** n, `Multiply by the value at x = 0, too: ${a}.`], [a * b * n, `Each step multiplies by ${b}. The graph is no straight line.`], [a * b ** (n - 1), `From x = 0 to x = ${n}, there are ${n} steps.`], [a * b ** (n + 1), `From x = 0 to x = ${n}, there are ${n} steps.`], [a + n * (a * b - a), `The value does not grow by the same amount. Each step multiplies by ${b}.`]], `f(0) = ${a} and f(1) = ${a * b}, so each step multiplies by ${b}: ${a} ${X} ${pE(b, n)} = ${cm(v)}.`, { pic: { ...pic, ...(sy > 1 ? { sy } : {}) } as CountPic });
  }),
];

// ======================= 6.2.2 write linear and exponential functions from tables =======================
const ft = (xs: number[], ys: number[]) => tab(xs, ys, ["x", "f(x)"]), run = (a: number, n: number, d = 1) => Array.from({ length: n }, (_, i) => a + i * d);
const linS = (a: number, y1: number): TCand => [lT(y1 - a, a), "That fits only the first two columns. The values do not grow by the same amount."];
const wlt: Gen[] = [
  retry((r, l) => {
    const a = int(r, 2, 9), b = int(r, 2, 5), E = ef(a, b), xs = run(0, 4); if (a === b || a * b ** 3 > 999) return undefined;
    return wq(r, l, TRL(r), eB(E), [linS(a, a * b), [eB(ef(b, a)), `${a} is the value at x = 0, and ${b} is the factor. They are switched here.`], [eB(ef(1, a * b)), `The exponent belongs to the ${b} only. For x = 0, this rule gives 1.`], [eB(ef(a * b, b)), `For x = 0, the value is ${a}.`]], stp(E), { pic: ft(xs, xs.map((x) => nv(eV(E, x)))) });
  }),
  retry((r, l) => {
    const k = int(r, 2, 5), b = int(r, 2, 12), m = b * (k - 1), xs = run(0, 4); if (m === b && k === 2 && m > 9) return undefined;
    return wq(r, l, TRL(r), lT(m, b), [[eB(ef(b, k)), `That fits only the first two columns. Each step adds ${m}.`], [lT(b, m), `${b} is the value at x = 0, and ${m} is the change for each step.`], [eB(ef(b, m)), `Each step adds ${m}. It does not multiply by ${m}.`], [lT(m, b + m), `For x = 0, the value is ${b}.`], [lT(m, 0), `For x = 0, the value is ${b}, not 0.`]], `Each step adds ${m}, so the function is linear. At x = 0, the value is ${b}.`, { pic: ft(xs, xs.map((x) => m * x + b)) });
  }),
  retry((r, l) => {
    const B = pick(r, [[1, 2], [1, 3], [1, 4], [2, 3], [3, 4], [1, 5]] as R[]), a = B[1] ** 3 * int(r, 1, B[1] > 3 ? 4 : 9), E = ef(a, B), xs = run(0, 4), y = nv(eV(E, 1)); if (a > 900 || !isI(nv(eV(E, 3)))) return undefined;
    return wq(r, l, TRL(r), eB(E), [[eB(ef(a, inv(B))), `The values get smaller, so the factor is less than 1: ${y} ${D} ${a} = ${rf(B)}.`], [lT(y - a, a), "That fits only the first two columns. The values do not fall by the same amount."], [eB(ef(y, B)), `For x = 0, the value is ${a}.`], [eB(ef(a, minus(i1(1), B))), `Divide a value by the one before it: ${y} ${D} ${a}.`], [eB(ef(neg(i1(a)), inv(B))), "All values are positive."]], stp(E), { pic: ft(xs, xs.map((x) => nv(eV(E, x)))) });
  }),
  retry((r, l) => {
    const b = int(r, 2, 4), x0 = pick(r, [1, 1, 2, -1, -2]), a = int(r, 2, 9) * (x0 < 0 ? b ** -x0 : 1), E = ef(a, b), xs = run(x0, 4), ys = xs.map((x) => nv(eV(E, x))), f = ys[0]; if (ys[3] > 2000 || a === b || a > 60) return undefined;
    return wq(r, l, TRL(r), eB(E), [[eB(ef(f, b)), `${f} is the value for x = ${Z(x0)}, not for x = 0.`], [eB(ef(b, a)), `The factor for each step is ${b}, not ${a}.`], [lT(ys[1] - f, f), "The values do not grow by the same amount, so the function is not linear."], [eB(ef(f, b, -x0)), `Watch the sign: for x = ${Z(x0)}, the value is ${f}.`], [eB(ef(x0 > 0 ? f * b : a * b, b)), `Go ${x0 > 0 ? "back" : "on"} to x = 0. There the value is ${a}.`]], `Each step multiplies by ${b}. ${x0 > 0 ? "Going back" : "Going on"} to x = 0 gives ${a}.`, { pic: ft(xs, ys) });
  }),
  retry((r, l) => {
    const b = pick(r, [2, 3, 4, 5]), d = b > 3 ? 2 : pick(r, [2, 2, 3]), a = int(r, 1, 7), E = ef(a, b), xs = run(0, 3, d).concat(b ** d < 10 ? [3 * d] : []), ys = xs.map((x) => nv(eV(E, x))), q = b ** d; if (a === b || Math.max(...ys) > 5000 || xs.length < 3) return undefined;
    return wq(r, l, TRL(r), eB(E), [[eB(ef(a, q)), `${q} is the factor for ${d} steps, because x grows by ${d}. For one step, it is ${b}.`], ...(isI(q / d) ? [[eB(ef(a, q / d)), `${q} belongs to ${d} equal factors: ${d === 2 ? `${b} ${X} ${b}` : `${b} ${X} ${b} ${X} ${b}`}. Do not divide by ${d}.`] as TCand] : []), ...(isI((ys[1] - a) / d) ? [[lT((ys[1] - a) / d, a), "That fits only the first two columns."] as TCand] : []), [eB(ef(q, b)), `For x = 0, the value is ${a}.`], [eB(ef(b, a === 1 ? q : a)), `The factor for one step is ${b}.`]], `x grows by ${d}, and the values are multiplied by ${q} = ${pE(b, d)}. So one step multiplies by ${b}.`, { pic: ft(xs, ys) });
  }),
  retry((r, l) => {
    const b = int(r, 2, 6), a = int(r, 2, 12), i = int(r, 1, 2), d = int(r, 2, 3), E = ef(a, b), p = nv(eV(E, i)), q = nv(eV(E, i + d)), k = q / p; if (a === b || q > 9000) return undefined;
    return wq(r, l, form(r, `For f(x) = a ${X} b^(x) with b > 0, f(${i}) = ${cm(p)} and f(${i + d}) = ${cm(q)}. What is f(x)?`, `f(x) = a ${X} b^(x) with b > 0 has the values f(${i}) = ${cm(p)} and f(${i + d}) = ${cm(q)}. Which rule is it?`), eB(E), [[eB(ef(p, b)), `${cm(p)} is the value for x = ${i}, not for x = 0.`], [eB(ef(a, k)), `${k} is the factor for ${d} steps. One step multiplies by ${b}.`], [eB(ef(p, k)), `${k} is the factor for ${d} steps, and ${cm(p)} is the value for x = ${i}.`], [eB(ef(b, a)), `The factor is ${b}, and the value at x = 0 is ${a}.`]], `${cm(q)} ${D} ${cm(p)} = ${k} = ${pE(b, d)}, so the factor is ${b}. Then a = ${cm(p)} ${D} ${b ** i} = ${a}.`);
  }),
];

// ======================= 6.2.3 match exponential functions and graphs I =======================
const mat: Gen[] = [
  retry((r, l) => {
    const a = pick(r, [1, 1, 2, 3, 4]), b = int(r, 2, 5), E = ef(a, b), pic = wB(E, [0, 1], [-3, 2], [0, 8]); if (!pic || a === b) return undefined;
    return wq(r, l, RUL(r), eB(E), [[eB(ef(a, inv(i1(b)))), "The graph rises to the right, so the base is greater than 1."], a > 1 ? [eB(ef(b, a)), `${a} is the value at x = 0, and ${b} is the factor.`] : [eB(ef(b, b)), "At x = 0, the value is 1, so there is no other number in front."], [eB(ef(1, a * b)), `At x = 0, the value is ${a}.`], [eB(ef(a, b + 1)), `From x = 0 to x = 1, the value is multiplied by ${b}.`], [eB(ef(a, a * b)), `${a * b} is the value at x = 1. Divide it by ${a} to find the factor.`]], stp(E), { pic });
  }),
  retry((r, l) => {
    const b = pick(r, [2, 3, 4]), a = pick(r, [1, 2, 3, 4]), A = ef(a, [1, b]); if (a * b > 9 || a === b) return undefined;
    return wQ(r, l, GR(r, eT(A)), A, [[ef(a, b), `1/${b} is less than 1, so the graph falls to the right.`], [ef(a === 1 ? 2 : 1, [1, b]), `At x = 0, the value is ${a}.`], [ef(a, [1, b === 2 ? 3 : 2]), `One step to the left multiplies by ${b}: at x = ${M}1, the value is ${a * b}.`], [ef(b, a === 1 ? 2 : [1, a]), `At x = 0, the value is ${a}.`], [ef(a, b === 2 ? 3 : 2), "The base is less than 1, so the graph falls to the right."]], stp(A), S3, [0, 9]);
  }),
  retry((r, l) => {
    const B = pick(r, [[1, 2], [1, 3], [1, 4], [2, 3], [3, 4]] as R[]), a = B[1] * int(r, 1, 4), E = ef(a, B), pic = wB(E, [0, 1], [-1, 4], [0, 8]); if (a > 8 || !pic) return undefined; const y = nv(eV(E, 1));
    return wq(r, l, RUL(r), eB(E), [[eB(ef(a, inv(B))), "The graph falls to the right, so the base is less than 1."], [eB(ef(y, B)), `At x = 0, the value is ${a}.`], [eB(ef(a, minus(i1(1), B))), `From x = 0 to x = 1, the value goes from ${a} to ${y}. Divide ${y} by ${a}.`], [eB(ef(-a, inv(B))), "All values are positive, so the number in front is positive."], [lT(y - a, a), "The graph is a curve, not a straight line."]], stp(E), { pic });
  }),
  retry((r, l) => {
    const a = pick(r, [1, 2, 3]), b = pick(r, [2, 3]), up = half(r), B: R = up ? i1(b) : [1, b], A = ef(-a, B); if (a * b > 6 || a === b) return undefined;
    return wQ(r, l, GR(r, eT(A)), A, [[ef(a, B), "The number in front is negative, so all values are negative."], [ef(-a, inv(B)), `The base is ${rf(B)}, so the distance from the x-axis ${up ? "grows" : "shrinks"} to the right.`], [ef(a, inv(B)), "The minus sign makes the values negative. It does not turn the base over."], [ef(-a, up ? (b === 2 ? 3 : 2) : [1, b === 2 ? 3 : 2]), `At x = ${Z(up ? 1 : -1)}, the value must be ${Z(-a * b)}.`]], stp(A), S3, [-6, 6]);
  }),
  retry((r, l) => {
    const mk = () => { const b = pick(r, [2, 3, 4]); return ef(pick(r, [1, 2, 3, 4, 6]), half(r) ? b : [1, b]); }, A = mk(), B = mk(), wx: XY = [-3, 3], wy: XY = [0, 8], dt = (E: Ef) => spots(E, wx, wy).filter(([x]) => abs(x) <= 1), [p, q] = [dt(A), dt(B)]; if (nv(A.a) === nv(B.a) || p.length !== 2 || q.length !== 2 || p.some(([x, y]) => q.some(([u, v]) => u === x && v === y))) return undefined;
    const w = half(r), [E, O] = w ? [A, B] : [B, A], pic: CountPic = { kind: "win", x: wx, y: wy, crv: [curve(A, wx, wy), curve(B, wx, wy)], n: ["A", "B"], pts: p, pt2: q }, e = pic.crv.map((c) => { const s = [c[0], c[c.length - 1]]; return s.sort((a, b) => b[1] - a[1])[0]; }); if (Math.hypot(e[0][0] - e[1][0], (e[0][1] - e[1][1]) * 0.6) < 1) return undefined;
    return wq(r, l, form(r, `Two graphs: which rule belongs to curve ${w ? "A" : "B"}?`, `What is the rule of curve ${w ? "A" : "B"}?`), eB(E), [[eB(O), `That is curve ${w ? "B" : "A"}. Look at the height at x = 0.`], [eB(ef(E.a, inv(E.b))), `Curve ${w ? "A" : "B"} ${nv(E.b) > 1 ? "rises" : "falls"} to the right, so the base is ${nv(E.b) > 1 ? "greater" : "less"} than 1.`], [eB(ef(O.a, E.b)), `At x = 0, the height of curve ${w ? "A" : "B"} is ${rf(E.a)}.`], [eB(ef(E.a, O.b)), `From one x to the next, curve ${w ? "A" : "B"} is multiplied by ${rf(E.b)}.`]], stp(E), { pic });
  }),
  retry((r, l) => {
    const sy = pick(r, [5, 10, 20, 50]), b = int(r, 2, 4), a = sy * pick(r, [1, 2, 0.5]), E = ef(a, b), pic = wB(E, [1, 2], [-1, 3], [0, sy * 8], sy); if (pic?.kind !== "win" || !isI(a)) return undefined; pic.low = true; const [p, q] = [a * b, a * b * b];
    return wq(r, l, form(r, "x = 1 and x = 2 are marked on the graph of f. What is f(x)?", "Two points of f are marked. Which rule gives this curve?"), eB(E), [[eB(ef(p, b)), `${p} is the value for x = 1. For x = 0, divide it by ${b}.`], [eB(ef(a, b + 1)), `Divide the two marked values: ${q} ${D} ${p}.`], [eB(ef(p, inv(i1(b)))), "The graph rises to the right, so the base is greater than 1."], [lT(q - p, 2 * p - q), "The graph is a curve, not a straight line."], [eB(ef(a / b, b)), `Go back only one step from x = 1 to x = 0.`]], `${q} ${D} ${p} = ${b}, so the factor is ${b}. At x = 0, the value is ${p} ${D} ${b} = ${a}.`, { pic });
  }),
];

// ======================= 6.2.4 compare linear and exponential growth =======================
const t3 = (xs: number[], rows: [string, number[]][]): CountPic => ({ kind: "rtab", heads: ["x", ...rows.map((w) => w[0])], rows: [xs, ...rows.map((w) => w[1])].map((w) => w.map((v) => Z(v))), xy: true });
const cle: Gen[] = [
  retry((r, l) => {
    const m = int(r, 2, 12) * 5, b = int(r, 2, 5), n = int(r, 2, 8), f = m * n, g = b ** n, d = abs(g - f); if (g > 5000 || !d || g < 20) return undefined; const w = g > f;
    return nQ(r, l, form(r, `f(x) = ${m}x and g(x) = ${pE(b, "x")}. How much greater is ${w ? "g" : "f"}(${n}) than ${w ? "f" : "g"}(${n})?`, `Compare f(x) = ${m}x and g(x) = ${pE(b, "x")} at x = ${n}. How great is the difference of the two values?`), d, [[abs(b * n - f), `${pE(b, n)} is ${n} equal factors, not ${b} ${X} ${n}.`], [g, `That is g(${n}). Compare it with f(${n}) = ${f}.`], [f + g, "Subtract the two values. Do not add them."], [abs(b ** (n - 1) - f), `Work out ${pE(b, n)} again: it has ${n} factors.`], [f, `That is f(${n}). Compare it with g(${n}) = ${cm(g)}.`]], `f(${n}) = ${f} and g(${n}) = ${cm(g)}, so the difference is ${cm(d)}.`);
  }),
  retry((r, l) => {
    const m = int(r, 2, 9), c = int(r, 2, 9), a = int(r, 2, 9), b = int(r, 2, 9); if (new Set([m, c, a, b]).size < 4) return undefined; const S = (p: string, q: string) => `f(x) ${p}, and g(x) ${q}`, A = (k: number) => `grows by ${k}`, P = (k: number) => `is multiplied by ${k}`;
    return pickQ(r, l, form(r, `f(x) = ${lT(m, c)} and g(x) = ${eB(ef(a, b))}. What happens each time x grows by 1?`, `x grows by 1. What happens to f(x) = ${lT(m, c)} and to g(x) = ${eB(ef(a, b))}?`), S(A(m), P(b)), [[S(P(m), A(b)), "It is the other way around: a linear function adds, and an exponential one multiplies."], [S(A(c), P(a)), "Those are the values at x = 0, not the changes."], [S(A(m), A(b)), "g(x) is a power, so each step multiplies it."], [S(P(m), P(b)), "f(x) is linear, so each step adds the same number."], [S(A(m), P(a)), `${a} is the value of g(x) at x = 0. The base is ${b}.`]], `The number in front of x, ${m}, is added in each step. The base, ${b}, is multiplied in each step.`);
  }),
  retry((r, l) => {
    const m = int(r, 2, 20) * 5, c = int(r, 1, 20) * 10, b = pick(r, [2, 2, 3, 4, 5]), f = (x: number) => m * x + c, g = (x: number) => b ** x; let x = 0; while (g(x) <= f(x)) x++; if (x < 3 || g(x) > 5000) return undefined;
    let y = 0; while (g(y) <= m * y || y < 1) y++;
    return nQ(r, l, form(r, `f(x) = ${lT(m, c)} and g(x) = ${pE(b, "x")}. What is the first whole number x for which g(x) is greater?`, `From which whole number x on is ${pE(b, "x")} greater than ${lT(m, c)}?`), x, [[x - 1, `At x = ${x - 1}, the values are still ${cm(f(x - 1))} and ${cm(g(x - 1))}.`], [x + 1, `Already at x = ${x}, the power is greater.`], [y, `Do not forget the ${c}.`], [x + 2, `Already at x = ${x}, the power is greater.`], [x - 2, `At x = ${x - 2}, the values are still ${cm(f(x - 2))} and ${cm(g(x - 2))}.`]], `At x = ${x - 1}: ${cm(f(x - 1))} and ${cm(g(x - 1))}. At x = ${x}: ${cm(f(x))} and ${cm(g(x))}.`);
  }),
  retry((r, l) => {
    const a = int(r, 1, 6), b = int(r, 2, 3), m = int(r, 3, 30), c = int(r, 5, 60), n = int(r, 5, 7), F0 = (x: number) => m * x + c, G = (x: number) => a * b ** x, xs = run(0, 4), v = G(n) - F0(n); if (v <= 0 || v > 5000 || G(3) - G(2) === m) return undefined;
    return nQ(r, l, form(r, `f is linear and g is exponential. What is g(${n}) ${M} f(${n})?`, `f goes on as a line, g by a factor. What is g(${n}) ${M} f(${n})?`), v, [[abs(G(3) + (n - 3) * (G(3) - G(2)) - F0(n)), `g does not grow by the same amount. Each step multiplies it by ${b}.`], [G(n), `That is g(${n}). Now subtract f(${n}) = ${F0(n)}.`], [abs(G(n - 1) - F0(n)), `From x = 3 to x = ${n}, there are ${n - 3} steps.`], [G(n) + F0(n), "Subtract the two values. Do not add them."], [abs(G(n) - F0(n - 1)), `From x = 3 to x = ${n}, there are ${n - 3} steps for f, too.`]], `f grows by ${m} each step: f(${n}) = ${F0(n)}. g is multiplied by ${b}: g(${n}) = ${cm(G(n))}.`, { pic: t3(xs, [["f(x)", xs.map(F0)], ["g(x)", xs.map(G)]]) });
  }),
  retry((r, l) => {
    const a = int(r, 1, 6), b = int(r, 2, 4), w = int(r, 1, 3), p = int(r, 0, 2), s = int(r, 2, 4), v = b ** s, q = p + s; if (v > 300) return undefined; const E = eB(ef(a, b)), I0 = (x: number) => nb(`x = ${x} to x = ${x + w}`);
    return nQ(r, l, form(r, `f(x) = ${E}. How many times as great is the average rate of change from ${I0(q)} as the one from ${I0(p)}?`, `By which number is the average rate of change of f(x) = ${E} multiplied, if you go from "${I0(p)}" to "${I0(q)}"?`), v, [[1, "The rate stays the same only for a linear function."], [b * s, `Each step to the right multiplies the rate by ${b}. ${s} steps give ${pE(b, s)}.`], [s, `${s} is the number of steps between the two parts.`], [b, `That is the factor for one step. Here there are ${s} steps.`], [b ** (s + 1), `From x = ${p} to x = ${q}, there are ${s} steps.`], [a * v, `The ${a} is in both rates, so it cancels.`]], `Every value is multiplied by ${b} for each step, and so is every change. ${s} steps give ${pE(b, s)} = ${v}.`);
  }),
  retry((r, l) => {
    const p = int(r, 5, 20) * 10, d = int(r, 1, 10) * 10, a = int(r, 1, 10), b = pick(r, [2, 2, 3]), A = (n: number) => p + d * (n - 1), B = (n: number) => a * b ** (n - 1); let n = 1; while (B(n) <= A(n)) n++; if (n < 4 || B(n) > 5000) return undefined; const [P, Q] = some(r, ["Ana", "Tao", "Kai", "Lea", "Mei", "Sam"], 2), dbl = b === 2 ? "twice as much" : "3 times as much";
    return nQ(r, l, form(r, `${P} earns $${p} in week 1 and then $${d} more each week. ${Q} earns $${a} in week 1 and then ${dbl} each week. In which week does ${Q} earn more for the first time?`, `Plan A pays $${p} in week 1 and $${d} more in each week after it. Plan B pays $${a} in week 1 and ${dbl} in each week after it. What is the first week in which plan B pays more?`), n, [[n - 1, `In week ${n - 1}, it is still $${cm(A(n - 1))} and $${cm(B(n - 1))}.`], [n + 1, `Week ${n} is already enough: $${cm(A(n))} and $${cm(B(n))}.`], [n - 2, `In week ${n - 2}, it is still $${cm(A(n - 2))} and $${cm(B(n - 2))}.`], [n + 2, `Week ${n} is already enough: $${cm(A(n))} and $${cm(B(n))}.`]], `Week ${n - 1}: $${cm(A(n - 1))} and $${cm(B(n - 1))}. Week ${n}: $${cm(A(n))} and $${cm(B(n))}.`);
  }),
];

// ======================= 6.2.5 identify linear and exponential functions from graphs and tables =======================
const KL = (m: R | number) => `Linear, rate ${typeof m === "number" ? Z(m) : rf(m)}`, KE = (b: R | number) => `Exponential, factor ${typeof b === "number" ? Z(b) : rf(b)}`;
const WHK = (r: Rnd) => form(r, "Is this function linear or exponential?", "Which kind of function is this?");
const ile: Gen[] = [
  retry((r, l) => {
    const e = half(r), k = int(r, 2, 5), a = int(r, 2, 12), d = a * (k - 1), xs = run(int(r, 0, 3), 4), ys = xs.map((_, i) => (e ? a * k ** i : a + d * i)); if (d === k || ys[3] > 2000) return undefined;
    return pickQ(r, l, WHK(r), e ? KE(k) : KL(d), [[e ? KL(d) : KE(k), e ? `Only the first step adds ${d}. The next one adds ${d * k}.` : `Only the first step multiplies by ${k}. After that, ${d} is added.`], [e ? KE(d) : KL(k), e ? `${d} is the first difference. The factor is ${ys[1]} ${D} ${a}.` : `The difference of two values is ${d}.`], [e ? KL(k) : KE(d), e ? `The values are multiplied by ${k}. They do not grow by ${k}.` : `The values grow by ${d}. They are not multiplied by ${d}.`]], e ? `Each value is the one before it times ${k}.` : `Each value is the one before it plus ${d}.`, { pic: ft(xs, ys) });
  }),
  retry((r, l) => {
    const e = half(r), sy = pick(r, [1, 1, 2, 5, 10]), a = pick(r, [1, 2, 3, 4]), b = int(r, 2, 4), n = e ? 2 : 3, wx: XY = [0, 4], wy: XY = [0, 8 * sy]; if (e) {
      const A = a * sy, E = ef(A, b), s = spots(E, wx, wy, sy); if (s.length < 3) return undefined; const d = A * (b - 1); if (d === b) return undefined;
      return pickQ(r, l, WHK(r), KE(b), [[KL(d), `Only the first step adds ${d}. The graph is no straight line.`], [KE(d), `${d} is the first difference. Divide instead: ${A * b} ${D} ${A}.`], [KL(b), `The heights are multiplied by ${b}. They do not grow by ${b}.`], [KE(b + 1), `Divide two heights next to each other: ${A * b} ${D} ${A}.`]], `The heights ${s.slice(0, n + 1).map(([, y]) => y).join(", ")} are multiplied by ${b} each time.`, { pic: { kind: "win", low: true, x: wx, y: wy, ...(sy > 1 ? { sy } : {}), crv: [curve(E, wx, wy)], pts: s } });
    }
    const m = pick(r, [1, 2]) * sy, A = a * sy, f = (x: number) => A + m * x, X1 = Math.min(4, (8 * sy - A) / m); if (!isI(X1) || X1 < 3 || !isI(f(1) / A) || f(1) / A === m) return undefined; const k = f(1) / A;
    return pickQ(r, l, WHK(r), KL(m), [[KE(k), `Only the first step multiplies by ${k}. The graph is a straight line.`], [KL(A), `${A} is the height at x = 0. The rate is the change for each step.`], [KE(m), `The heights grow by ${m}. They are not multiplied by ${m}.`], [KL(k), `The heights grow by ${m} for each step.`]], `The graph is a straight line, and each step adds ${m}.`, { pic: { kind: "win", low: true, x: wx, y: wy, ...(sy > 1 ? { sy } : {}), crv: [[[0, A], [X1, f(X1)]]], pts: run(0, X1 + 1).map((x): XY => [x, f(x)]) } });
  }),
  retry((r, l) => {
    const e = half(r), a = int(r, 2, 9), k = int(r, 2, 4), d = int(r, 2, 15), L = (v: number[]) => nb(v.map(cm).join(", ")), g = [0, 1, 2, 3].map((i) => a * k ** i), ln = [0, 1, 2, 3].map((i) => a + d * i), c = int(r, 1, 6), sq2 = [1, 2, 3, 4].map((i) => (i + c - 1) ** 2), gap = [0, 1, 2, 3].map((i) => a + 1 + (d * i * (i + 1)) / 2), tw = [0, 1, 2, 3].map((i) => [a, a * k, a * k + a * (k - 1) * k, a * k + 2 * a * (k - 1) * k][i]); if (g[3] > 999) return undefined;
    if (e) return pickQ(r, l, form(r, "Four functions have these values for x = 0, 1, 2, 3. Which one is exponential?", "Which values for x = 0, 1, 2, 3 belong to an exponential function?"), L(g), [[L(ln), `Each step adds ${d}, so this function is linear.`], [L(sq2), "Those are square numbers. Their quotients are not equal."], [L(gap), "The differences grow, but the quotients are not equal."], [L(tw), `The factor ${k} fits only at the start. The last step breaks the rule.`]], `Each step multiplies by ${k}.`);
    return pickQ(r, l, form(r, "Four functions have these values for x = 0, 1, 2, 3. Which one is linear?", "Which values for x = 0, 1, 2, 3 belong to a linear function?"), L(ln), [[L(g), `Each step multiplies by ${k}, so this function is exponential.`], [L(sq2), "Those are square numbers. Their differences are not equal."], [L(gap), "The differences grow, so the function is not linear."], [L([ln[0], ln[1], ln[2], ln[2] + 2 * d]), "The last difference is greater than the others."]], `Each step adds ${d}.`);
  }),
  retry((r, l) => {
    const wx: XY = [0, 4], wy: XY = [0, 9], mk = (f: (x: number) => number, cv?: XY[]): Pic | undefined => { const p = run(0, 5).map((x): XY => [x, f(x)]).filter(([, y]) => y >= 0 && y <= 9 && isI(y)); if (p.length < 3) return undefined; const c = cv ?? Array.from({ length: 41 }, (_, i): XY => [i / 10, r3(f(i / 10))]).filter(([, y]) => y >= 0 && y <= 9); return { t: nb(`Through ${p.slice(0, 4).map(pT).join(", ")}`), pic: { kind: "win", x: wx, y: wy, crv: [c], pts: p, sm: true } }; };
    const [a, B] = pick(r, [[1, i1(2)], [2, i1(2)], [1, i1(3)], [8, [1, 2]], [4, [1, 2]], [9, [1, 3]]] as [number, R][]), A = mk((x) => a * nv(B) ** x), m = pick(r, [1, 2, -1, -2]), s = m > 0 ? int(r, 0, 3) : int(r, 6, 9), c = int(r, 0, 3), v = int(r, 1, 3), top = int(r, 7, 9); if (!A) return undefined;
    const o: [Pic | undefined, string][] = [[mk((x) => s + m * x), "This is a straight line: each step adds the same number."], [mk((x) => x * x + c), "The heights do not have equal quotients. Divide each dot by the one before it."], [mk((x) => (x - v) * (x - v) + c), "This graph falls and then rises. An exponential graph never turns."], [mk((x) => top - x * x / 1), "The heights do not have equal quotients. Divide each dot by the one before it."]], g = o.filter((x): x is [Pic, string] => !!x[0]);
    return picQ(r, l, form(r, "Which graph shows an exponential function?", "One of these functions is exponential. Which graph is it?"), A, g, `The height is multiplied by ${rf(B)} in each step.`);
  }),
  retry((r, l) => {
    const b = pick(r, [2, 3, 2]), a = int(r, 1, 6), xs = pick(r, [[0, 1, 3, 4], [0, 2, 3, 5], [1, 2, 4, 5], [0, 1, 3, 6], [0, 2, 3, 6]]), d = int(r, 2, 9), e = r() < 0.6, ys = xs.map((x) => (e ? a * b ** x : a + 2 + d * x)), n = xs[1] - xs[0], q = ys[1] / ys[0], df = ys[1] - ys[0], g2 = xs[2] - xs[1]; if (Math.max(...ys) > 999 || d === b) return undefined; const NO = "Neither of the two";
    return pickQ(r, l, form(r, "x does not grow evenly. Which kind of function is it?", "Look at the x-values, too. Which kind of function fits?"), e ? KE(b) : KL(d), e ? [[NO, `x grows by ${n} and then by ${g2}. For ${g2} steps, the factor is ${pE(b, g2)} = ${b ** g2}.`.replace(/For 1 steps, the factor is \S+ = /, "For 1 step, the factor is ")], [n > 1 ? KE(q) : KE(b ** g2), `That is the factor for ${n > 1 ? n : g2} steps. One step multiplies by ${b}.`], [KL(over(i1(df), i1(n))), "The change for each step is not the same everywhere."]] : [[NO, `Divide each change by the steps of x: it is always ${d}.`], [KL(d * Math.max(n, g2)), `That is the change for ${Math.max(n, g2)} steps. One step adds ${d}.`], [KE(d), `The values grow by ${d} for each step. They are not multiplied.`]], e ? `For each step of x, the value is multiplied by ${b}.` : `For each step of x, the value grows by ${d}.`, { pic: ft(xs, ys) });
  }),
  retry((r, l) => {
    const e = half(r), p = int(r, 2, 9), b = int(r, 2, 6), A = p, k = p * b, C2 = p * b * b, xs = [0, 1, 2]; if ((A + C2) % 2 || C2 > 400) return undefined; const lin = (A + C2) / 2, v = e ? k : lin;
    return nQ(r, l, form(r, `For which positive number k is this table ${e ? "exponential" : "linear"}?`, `The function is ${e ? "exponential" : "linear"}, and k is positive. What is k?`), v, [[e ? lin : k, e ? "That makes the two differences equal, so the function would be linear." : "That makes the two quotients equal, so the function would be exponential."], [C2 - A, `That is the difference of ${C2} and ${A}.`], [C2 / A, `That is the factor for two steps.`], [b, "That is the factor for one step, not the value."], [A * C2, `k ${X} k is ${A * C2}.`]], e ? `k ${D} ${A} must be equal to ${C2} ${D} k. With k = ${k}, both are ${b}.` : `Both differences must be equal. With k = ${lin}, both are ${lin - A}.`, { pic: { kind: "rtab", heads: ["x", "f(x)"], rows: [xs.map(String), [String(A), "k", String(C2)]], xy: true } });
  }),
];

// ======================= 6.2.6 write exponential functions: word problems =======================
/** things that grow or shrink by a factor: a sentence for the start, the thing that changes and the unit of time */
const GRO: [string, string, string][] = [["A dish holds N bacteria", "Their number", "hour"], ["A video has N views", "The number of views", "day"], ["An app has N users", "The number of users", "month"], ["There are N rabbits on an island", "Their number", "year"], ["A rumor is known to N people", "Their number", "day"]];
const FAL: [string, string, string][] = [["A website has N visitors a day", "The number", "month"], ["A tree farm has N sick trees", "Their number", "year"], ["A treatment starts with N bacteria", "Their number", "hour"], ["A lake holds N fish of one kind", "Their number", "year"]];
const TIM = (b: number) => (b === 2 ? "doubles" : b === 3 ? "triples" : `becomes ${b} times as large`), PRT = (b: number) => (b === 2 ? "is halved" : `falls to ${b === 3 ? "a third" : b === 4 ? "a quarter" : "a fifth"} of its size`);
const FT = (r: Rnd, un: string) => form(r, `Which function gives the number after t ${un}s?`, `What is the number f(t) after t ${un}s?`), fT0 = (e: string) => nb(`f(t) = ${e}`);
const ft1 = (E: Ef) => fT0(eB(E, "t"));
const wew: Gen[] = [
  retry((r, l) => {
    const [s, t, un] = pick(r, GRO), a = int(r, 2, 60) * 5, b = int(r, 2, 6), E = ef(a, b);
    return wq(r, l, `${s.replace("N", String(a))}. ${t} ${TIM(b)} every ${un}. ${FT(r, un)}`, ft1(E), [[fT0(lT(b, a, "t")), `${TIM(b)[0].toUpperCase() + TIM(b).slice(1)} means times ${b}, not plus ${b}.`], [fT0(eB(ef(b, a), "t")), `${a} is the start, and ${b} is the factor for each ${un}.`], [fT0(eB(ef(1, a * b), "t")), `The exponent belongs to the ${b} only. For t = 0, the value must be ${a}.`], [fT0(`${a * b}t`), `Each ${un} multiplies by ${b} again, so t is an exponent.`]], `The start is ${a}, and every ${un} multiplies it by ${b}.`);
  }),
  retry((r, l) => {
    const [s, t, un] = pick(r, FAL), b = int(r, 2, 5), a = b * b * int(r, 5, 60), E = ef(a, [1, b]);
    return wq(r, l, `${s.replace("N", cm(a))}. ${t} ${PRT(b)} every ${un}. ${FT(r, un)}`, ft1(E), [[ft1(ef(a, b)), `The number gets smaller, so the factor is 1/${b}, not ${b}.`], [fT0(lT(-b, a, "t")), `Each ${un} divides by ${b}. It does not subtract ${b}.`], [ft1(ef(a / b, [1, b])), `For t = 0, the value must be ${cm(a)}.`], [fT0(`${cm(a / b)}t`), `Each ${un} divides by ${b} again, so t is an exponent.`], ...(b > 2 ? [[ft1(ef(a, [b - 1, b])), `It falls to 1/${b}, not by 1/${b}.`] as TCand] : [])], `The start is ${cm(a)}, and every ${un} multiplies it by 1/${b}.`);
  }),
  retry((r, l) => {
    const up = half(r), [s, t, un] = pick(r, up ? GRO : FAL), b = int(r, 2, 4), n = int(r, 2, 9), a = b * int(r, 5, 60), B: R = up ? i1(b) : [1, b], e = (k: string, base: R = B) => fT0(`${cm(a)} ${X} ${pE(base, k)}`); if (n === b) return undefined;
    return wq(r, l, `${s.replace("N", String(a))}. ${t} ${up ? TIM(b) : PRT(b)} every ${n} ${un}s. ${FT(r, un)}`, e(`t/${n}`), [[e(`${n}t`), `That would be ${n} times in one ${un}. Here one step takes ${n} ${un}s, so divide t by ${n}.`], [e("t"), `That would be every ${un}. Here it happens only every ${n} ${un}s.`], [e(`t/${b}`, up ? i1(n) : [1, n]), `The factor is ${rf(B)}, and ${n} is the time for one step.`], [e(`t/${n}`, inv(B)), up ? "The number grows, so the base is greater than 1." : "The number falls, so the base is less than 1."], [e(`t ${M} ${n}`), `t is divided into steps of ${n} ${un}s. Do not subtract.`]], `In t ${un}s, there are t/${n} steps, and each one multiplies by ${rf(B)}.`);
  }),
  retry((r, l) => {
    const [s, , un] = pick(r, GRO), b = int(r, 2, 5), a = int(r, 2, 30) * 5, n = int(r, 2, 3), q = b ** n, v = a * q, E = ef(a, b); if (v > 9000 || a === b) return undefined;
    return wq(r, l, `${s.replace("N", String(a))}, and ${n} ${un}s later ${cm(v)}. The factor is the same every ${un}. ${FT(r, un)}`, ft1(E), [[ft1(ef(a, q)), `${q} is the factor for ${n} ${un}s. For one ${un}, it is ${b}.`], ...(isI((v - a) / n) ? [[fT0(lT((v - a) / n, a, "t")), "The same factor means multiplying, not adding the same number."] as TCand] : []), ...(isI(q / n) ? [[ft1(ef(a, q / n)), `${n} equal factors make ${q}. Do not divide it by ${n}.`] as TCand] : []), [ft1(ef(v, b)), `At t = 0, the value is ${a}.`], [ft1(ef(v, [1, b])), "At t = 0, the value is the first number, and the values grow."]], `${cm(v)} ${D} ${a} = ${q} = ${pE(b, n)}, so the factor for one ${un} is ${b}.`);
  }),
  retry((r, l) => {
    const up = half(r), un = pick(r, ["hour", "day", "week", "month", "year"]), b = int(r, 2, 3), n = int(r, 2, 9), a = b * int(r, 5, 90), th = pick(r, ["users", "views", "fish", "bacteria", "visitors"]), V = up ? TIM(b) : PRT(b), S = (st: number, k: string, e: string) => `There are ${st} at first, and the number ${k} ${e}`, E = nb(`f(t) = ${a} ${X} ${pE(up ? i1(b) : [1, b], `t/${n}`)}`);
    return pickQ(r, l, form(r, `${E} gives the number of ${th} after t ${un}s. What does the function say?`, `The number of ${th} after t ${un}s is ${E}. Which sentence fits?`), S(a, V, `every ${n} ${un}s`), [[S(a, V, `${n} times each ${un}`), `t is divided by ${n}, so one step takes ${n} ${un}s.`], [S(a, V, `every ${un}`), `t/${n} grows by 1 only after ${n} ${un}s.`], [S(a, up ? PRT(b) : TIM(b), `every ${n} ${un}s`), `The base is ${up ? b : `1/${b}`}, so the number gets ${up ? "larger" : "smaller"}.`], [S(up ? a * b : a / b, V, `every ${n} ${un}s`), `For t = 0, the power is 1, so the start is ${a}.`]], `For t = 0, the value is ${a}. After ${n} ${un}s, the exponent is 1.`);
  }),
  retry((r, l) => {
    const [, , un] = pick(r, GRO), b = int(r, 2, 4), n = int(r, 2, 4), a = int(r, 2, 40), v = a * b ** n, E = ef(a, b); if (v > 5000 || a === b) return undefined;
    return wq(r, l, form(r, `${n} ${un}s after the start, there are ${cm(v)} bacteria. Their number ${TIM(b)} every ${un}. Which function gives the number t ${un}s after the start?`, `A post has ${cm(v)} likes, ${n} ${un}s after its start. The number ${TIM(b)} every ${un}. Which function counts the likes t ${un}s after the start?`), ft1(E), [[ft1(ef(v, b)), `${cm(v)} is the value for t = ${n}, not for t = 0.`], [ft1(ef(v, b, -n)), `Test it with t = ${n}: the exponent must be 0 there.`], [ft1(ef(v / b, b)), `Go back ${n} ${un}s, not only one.`], [fT0(lT(b, v, "t")), "Each step multiplies. It does not add."], [ft1(ef(a, b ** n)), `One ${un} multiplies by ${b}.`]], `Going back ${n} ${un}s divides by ${pE(b, n)} = ${b ** n}: ${cm(v)} ${D} ${b ** n} = ${a}.`);
  }),
];

// ---- a percent for each step ----
/** 1.05 for 5 percent more, 0.95 for 5 percent less */
const dcm = (n: number) => String(Math.round(n * 1e6) / 1e6), pf = (p: number) => dcm(1 + p / 100);
/** a × 1.05^(t), with a decimal as the base */
const eD = (a: number, b: string, t = "t") => nb(`${cm(a)} ${X} ${pE(b, t)}`), pct = (n: number) => `${dcm(n)}%`;
/** a after n steps of p percent, only if every step is a whole number */
const after = (a: number, p: number, n: number): number | undefined => { let v = a; for (let i = 0; i < n; i++) { v = (v * (100 + p)) / 100; if (!isI(v)) return undefined; } return v; };
const wAf = (a: number, p: number, n: number) => run(1, n).map((i) => `${cm(after(a, p, i - 1)!)} ${X} ${pf(p)} = ${cm(after(a, p, i)!)}`).join(", then ");
const UPS2: [string, string, string][] = [["A town has N people", "gains", "year"], ["A channel has N followers", "gains", "month"], ["A club has N members", "gains", "year"], ["A game has N players", "gains", "week"]];
const DNS: [string, string, string][] = [["A car is worth N dollars", "loses", "year"], ["A village has N people", "loses", "year"], ["A magazine has N readers", "loses", "month"], ["A machine is worth N dollars", "loses", "year"]];
/** what is asked for: people, followers, dollars */
const thg = (s: string) => /(\w+)$/.exec(s)![1];
const HWM = (r: Rnd, s: string, n: number, un: string) => { const k = thg(s), it = s.split(" ")[1]; return k === "dollars" ? form(r, `How many dollars is it worth after ${n} ${un}s?`, `What is its value in dollars after ${n} ${un}s?`) : form(r, `How many ${k} does the ${it} have after ${n} ${un}s?`, `What is the number of ${k} after ${n} ${un}s?`); };
const pcS = (a: number, p: number, n: number, v: number): NCs => [[a + (a * p * n) / 100, `The ${abs(p)}% are taken from the new number each time, not always from ${cm(a)}.`], [a + (a * p) / 100, "That is the number after only one step."], [abs(v - a), "That is the change. Now find the new number."], [a + p * n, `${abs(p)} is a percent, not a number of its own.`], [after(a, p, n + 1) ?? NaN, `That is one step too many: only ${n}.`], [after(a, -p, n) ?? NaN, `The number gets ${p > 0 ? "larger" : "smaller"}.`]];

// ======================= 6.3.1 exponential growth and decay: word problems (Metric and US) =======================
const gdw: Gen[] = [
  retry((r, l) => {
    const [s, g, un] = pick(r, UPS2), p = pick(r, [5, 10, 20, 25, 30, 40, 50]), n = p === 5 ? 2 : int(r, 2, 3), a = int(r, 2, 90) * 100, v = after(a, p, n); if (!v || v > 30000) return undefined;
    return nQ(r, l, `${s.replace("N", cm(a))} and ${g} ${p}% each ${un}. ${HWM(r, s.replace("N", ""), n, un)}`, v, pcS(a, p, n, v), `${wAf(a, p, n)}.`);
  }),
  retry((r, l) => {
    const [s, g, un] = pick(r, DNS), p = pick(r, [5, 10, 20, 25, 30, 40]), n = p === 5 ? 2 : int(r, 2, 3), a = int(r, 2, 90) * 100, v = after(a, -p, n); if (!v) return undefined;
    return nQ(r, l, `${s.replace("N", cm(a))} and ${g} ${p}% each ${un}. ${HWM(r, s.replace("N", ""), n, un)}`, v, [...pcS(a, -p, n, v), [Math.round((a * (p / 100) ** n) * 1e6) / 1e6, `${p}% go away, so ${100 - p}% are left each time.`]], `${100 - p}% are left each time: ${wAf(a, -p, n)}.`);
  }),
  retry((r, l) => {
    const up = half(r), [s, g, un] = pick(r, up ? UPS2 : DNS), p = pick(r, [2, 3, 4, 5, 6, 7, 8, 9, 12, 15, 18]), a = int(r, 2, 90) * 100, P = up ? p : -p, k = thg(s);
    return wq(r, l, `${s.replace("N", cm(a))} and ${g} ${p}% each ${un}. ${form(r, `Which function gives the number of ${k} after t ${un}s?`, `What is f(t), the number of ${k} after t ${un}s?`)}`, fT0(eD(a, pf(P))), [[fT0(eD(a, pf(-P))), `The number gets ${up ? "larger, so the factor is greater" : "smaller, so the factor is less"} than 1.`], [fT0(eD(a, dcm(p / 100))), up ? `That keeps only the ${p}%. The old 100% stay, too.` : `That keeps only ${p}%. In fact, ${100 - p}% are left.`], [fT0(`${cm(a)} ${up ? "+" : M} ${dcm(p / 100)}t`), "The change is a percent of the number at that time, so each step multiplies."], [fT0(eD(a, p < 10 ? pf(P * 10) : pf(P / 10))), `${p}% is ${dcm(p / 100)}.`]], `Each ${un}, ${100 + P}% of the number before are there. That is the factor ${pf(P)}.`);
  }),
  retry((r, l) => {
    const h = int(r, 2, 12), k = int(r, 2, 5), a = pick(r, u([80, 160, 240, 320, 400, 480, 640, 800, 960], [32, 64, 96, 128, 192, 224, 288, 352, 416])), v = a / 2 ** k, un = pick(r, ["hour", "day", "year"]), w = u("grams", "ounces"); if (!isI(v) || v < 3) return undefined;
    return nQ(r, l, form(r, `A sample has ${a} ${w} of a substance. Its half-life is ${h} ${un}s. How many ${w} are left after ${h * k} ${un}s?`, `Half of a substance breaks down every ${h} ${un}s. At first there are ${a} ${w}. How many ${w} are there after ${h * k} ${un}s?`), v, [[a / 2, `That is after only ${h} ${un}s, one half-life.`], [a / (2 * k), `Halve it ${k} times, one after the other: divide by ${pE(2, k)}, not by 2 ${X} ${k}.`], [a / k, `There are ${k} half-lives. Each one halves the amount.`], [v * 2, `${h * k} ${D} ${h} = ${k}, so halve it ${k} times.`], [v / 2, `${h * k} ${D} ${h} = ${k}, so halve it only ${k} times.`], [a - v, "That is the part that is gone."]], `${h * k} ${D} ${h} = ${k} half-lives, and ${a} ${D} ${2 ** k} = ${v}.`);
  }),
  retry((r, l) => {
    const h = int(r, 2, 15), k = int(r, 2, 6), v = pick(r, u([5, 10, 20, 25, 50], [3, 6, 7, 12, 14])), a = v * 2 ** k, un = pick(r, ["hour", "day", "year"]), w = u("grams", "ounces"), S2 = u("liters", "gallons"), wt = half(r); if (a > 2000) return undefined;
    return nQ(r, l, wt ? form(r, `A tank holds ${cm(a)} ${S2}. Every ${h} minutes, half of the water in it runs out. After how many minutes are ${v} ${S2} left?`, `Every ${h} minutes, a tank loses half of its water. It starts with ${cm(a)} ${S2}. How many minutes does it take until ${v} ${S2} are left?`) : form(r, `The half-life of a substance is ${h} ${un}s. After how many ${un}s are only ${v} of ${cm(a)} ${w} left?`, `A substance has a half-life of ${h} ${un}s. How many ${un}s does it take to go from ${cm(a)} ${w} to ${v} ${w}?`), h * k, [[k, `That is the number of halvings. Each one takes ${h}.`], [h * 2 ** k, `${2 ** k} is the whole factor. It takes ${k} halvings.`], [h * (k + 1), `Count the halvings again: ${cm(a)} ${D} ${2 ** k} = ${v}.`], [h * (k - 1), `Count the halvings again: ${cm(a)} ${D} ${2 ** k} = ${v}.`], [2 * h, "Half is gone after one step, but not everything after two."]], `${cm(a)} ${D} ${v} = ${2 ** k} = ${pE(2, k)}, so it is halved ${k} times, and ${k} ${X} ${h} = ${h * k}.`);
  }),
  retry((r, l) => {
    const up = half(r), [s, , un] = pick(r, up ? UPS2 : DNS.filter(([x]) => !x.endsWith("dollars"))), p = pick(r, [10, 20, 25, 50, 60]) * (up ? 1 : -1), a = int(r, 2, 90) * 100, v = after(a, p, 2); if (!v || p === -60) return undefined; const k = thg(s), Q = Math.round(((100 + p) / 100) ** 2 * 1e6) / 1e6;
    return nQ(r, l, form(r, `For 2 ${un}s, a number of ${k} ${up ? "rose" : "fell"} by ${abs(p)}% each ${un}. Now it is ${cm(v)}. What was it at the start?`, `A number of ${k} ${up ? "grew" : "went down"} by ${abs(p)}% in each of 2 ${un}s, to ${cm(v)}. How many ${k} were there at first?`), a, [[after(v, -p, 2) ?? NaN, `The ${abs(p)}% were taken from the smaller or larger number before. Divide by ${pf(p)} instead.`], [v - (v * 2 * p) / 100, `Divide by ${pf(p)} two times. The percents belong to other numbers.`], [(v * 100) / (100 + p), "That is only one step back. There are two."], [after(v, p, 2) ?? NaN, "That goes on into the future. Go back to the start."], [v / (1 + (2 * p) / 100), `Two steps multiply by ${pf(p)} ${X} ${pf(p)} = ${dcm(Q)}.`]], `Two steps multiply by ${pf(p)} ${X} ${pf(p)} = ${dcm(Q)}, and ${cm(v)} ${D} ${dcm(Q)} = ${cm(a)}.`);
  }),
];

// ======================= 6.3.2 compound interest: word problems =======================
const NTM: [number, string][] = [[2, "twice a year"], [4, "4 times a year"], [12, "every month"]];
const cin: Gen[] = [
  retry((r, l) => {
    const p = pick(r, [2, 3, 4, 5, 6, 8, 10]), n = p === 10 ? int(r, 2, 3) : 2, a = int(r, 1, 30) * (p % 5 ? 2500 : 400), v = after(a, p, n); if (!v || a > 50000) return undefined;
    return nQ(r, l, form(r, `You save $${cm(a)} at ${p}% interest a year. The interest stays in the account. How many dollars are there after ${n} years?`, `An account pays ${p}% compound interest once a year. How many dollars does $${cm(a)} become in ${n} years?`), v, [[a + (a * p * n) / 100, "That is simple interest. The interest of the first year earns interest, too."], [v - a, "That is only the interest. Add the money you saved."], [a + (a * p) / 100, "That is the amount after one year."], [after(a, p, n + 1) ?? NaN, `That is one year too many: only ${n}.`], [a + (a * p * n) / 100 + p, "The interest is a percent of the amount, so multiply."]], `${wAf(a, p, n)}.`);
  }),
  retry((r, l) => {
    const p = int(r, 2, 9), n = int(r, 3, 15), a = int(r, 2, 40) * 250;
    return wq(r, l, form(r, `$${cm(a)} earns ${p}% interest, added once a year. Which expression gives the dollars after ${n} years?`, `A bank adds ${p}% interest at the end of each year. What does $${cm(a)} become in ${n} years?`), eD(a, pf(p), String(n)).replace(`^(${n})`, ex(n)), [[nb(`${cm(a)} ${X} ${dcm(p / 100)}${ex(n)}`), `That keeps only the ${p}%. The old 100% stay, too.`], [nb(`${cm(a)} ${X} ${dcm(1 + (p * n) / 100)}`), "That is simple interest. Here the interest earns interest, too."], [nb(`${cm(a)} ${X} ${pf(p)} ${X} ${n}`), `The factor is multiplied ${n} times, so ${n} is an exponent.`], [nb(`${cm(a)} ${X} ${dcm(1 + p / 10)}${ex(n)}`), `${p}% is ${dcm(p / 100)}, so the factor is ${pf(p)}.`]], `Each year multiplies by ${pf(p)}, ${n} times.`);
  }),
  retry((r, l) => {
    const p = pick(r, [4, 6, 8, 10, 12, 20]), a = int(r, 1, 40) * (p % 20 ? 500 : 100), v = after(a, p / 2, 2); if (!v || a > 20000) return undefined;
    return nQ(r, l, form(r, `A yearly rate of ${p}% is paid in two parts: ${p / 2}% after each half year. How many dollars does $${cm(a)} become in 1 year, if the interest stays in the account?`, `$${cm(a)} is saved at ${p}% a year, compounded twice a year. How many dollars are there after 1 year?`), v, [[a + (a * p) / 100, `The first ${p / 2}% earn interest in the second half year, too.`], [after(a, p, 2) ?? NaN, `Each half year brings only half of the yearly rate, ${p / 2}%.`], [a + (a * p) / 200, "That is the amount after the first half year."], [v - a, "That is only the interest. Add the money you saved."]], `Two times ${p / 2}%: ${wAf(a, p / 2, 2)}.`);
  }),
  retry((r, l) => {
    const [n, w] = pick(r, NTM), p = int(r, 2, 9), t = int(r, 2, 6), a = int(r, 2, 40) * 500, d = dcm(p / 100), e = (x: string, k: number) => nb(`${cm(a)}(1 + ${x})${ex(k)}`); if (n === t) return undefined;
    return wq(r, l, form(r, `$${cm(a)} is saved at a yearly rate of ${p}%, compounded ${w}. Which expression gives the dollars after ${t} years?`, `An account with ${p}% a year adds the interest ${w}. What does $${cm(a)} become in ${t} years?`), e(`${d}/${n}`, n * t), [[e(d, n * t), `Each time, only a part of the yearly rate is paid: ${d}/${n}.`], [e(`${d}/${n}`, t), `The interest is added ${n} times in each of the ${t} years, so ${n * t} times.`], [e(d, t), `That is once a year. Here it is ${w}.`], [e(`${d}/${n}`, n), `That is only one year. There are ${t}.`]], `Each time, it is ${d}/${n} of the amount, and that happens ${n} ${X} ${t} = ${n * t} times.`);
  }),
  retry((r, l) => {
    const p = pick(r, [2, 3, 4, 5, 6, 8, 10, 20]), a = int(r, 1, 50) * 500, n = p > 9 && half(r) ? 3 : 2, v = after(a, p, n), s = a + (a * p * n) / 100; if (!v || a > 20000 || v - s < 4) return undefined;
    return nQ(r, l, form(r, `$${cm(a)} is saved for ${n} years at ${p}% a year. How many dollars more does compound interest bring than simple interest?`, `Bank A pays ${p}% simple interest a year, and bank B ${p}% compound interest. You save $${cm(a)} for ${n} years. How many dollars more does bank B bring?`), v - s, [[v - a, "That is all of the compound interest. Subtract the simple interest."], [s - a, "That is the simple interest. How much more does compound interest bring?"], [(a * p) / 100, "That is the interest of one year."], [v - s + p, "The rate is a percent, not a number of dollars."], [(v - s) * 2, "Work out both amounts again, year by year."]], `Compound: $${cm(v)}. Simple: $${cm(s)}. The difference is $${cm(v - s)}.`);
  }),
  retry((r, l) => {
    const p = int(r, 2, 15) * 2, h = p / 2, y = p + (h * h) / 100;
    return pickQ(r, l, form(r, `A loan costs ${h}% interest every half year, and you pay nothing back during the year. By which percent has the debt grown after 1 year?`, `An account adds ${h}% after each half year. Which rate, paid once a year, brings the same?`), pct(y), [[pct(p), `The second ${h}% are taken from a larger amount.`], [pct(h), `That is only one half year.`], [pct(2 * p), `Each half year brings ${h}%, not ${p}%.`], [pct(h * h), `Percents are not multiplied like that. Multiply the factors: ${pf(h)} ${X} ${pf(h)}.`], [pct(p + h), `The interest on the first ${h}% is much smaller.`], [pct(p + h / 10 + 0.5), `Multiply the factors: ${pf(h)} ${X} ${pf(h)}.`]], `${pf(h)} ${X} ${pf(h)} = ${dcm(1 + y / 100)}, so it is ${pct(y)} more.`);
  }),
];

// ======================= 6.3.3 exponential growth and decay =======================
const GD = (up: boolean, p: number) => `${up ? "Growth" : "Decay"} of ${pct(p)}`, SHW = (r: Rnd, f: string) => form(r, `${f}. What happens in each step of t?`, `What does ${f} show for each step of t?`);
const egd: Gen[] = [
  retry((r, l) => {
    const p = int(r, 1, 60), a = int(r, 2, 90) * 10, f = fT0(eD(a, pf(p)));
    return pickQ(r, l, SHW(r, f), GD(true, p), [[GD(true, 100 + p), `${pf(p)} is ${100 + p}% of the old value. So it grows by only ${p}%.`], [GD(false, p), "The factor is greater than 1, so the value grows."], [GD(true, p < 10 ? p * 10 : p / 10), `${pf(p)} is 1 + ${dcm(p / 100)}, and ${dcm(p / 100)} is ${p}%.`], [GD(false, 100 - p), "The factor is greater than 1, so the value grows."]], `The factor is ${pf(p)} = 1 + ${dcm(p / 100)}.`);
  }),
  retry((r, l) => {
    const p = int(r, 1, 95), a = int(r, 2, 90) * 10, f = fT0(eD(a, pf(-p))); if (p === 50) return undefined;
    return pickQ(r, l, SHW(r, f), GD(false, p), [[GD(false, 100 - p), `${100 - p}% are left, so ${p}% go away.`], [GD(true, 100 - p), "The factor is less than 1, so the value gets smaller."], [GD(true, p), "The factor is less than 1, so the value gets smaller."]], `The factor is ${pf(-p)} = 1 ${M} ${dcm(p / 100)}.`);
  }),
  retry((r, l) => {
    const up = half(r), p = pick(r, [int(r, 1, 9), int(r, 11, 48), int(r, 1, 9) + 0.5]), P = up ? p : -p, R1000 = (n: number): R => [Math.round(n * 1000), 1000];
    return sq(r, l, form(r, `A value ${up ? "grows" : "falls"} by ${pct(p)} in each step. By which number is it multiplied?`, `Each year, a price goes ${up ? "up" : "down"} by ${pct(p)}. What is the yearly factor?`), R1000(1 + P / 100), [[R1000(1 - P / 100), `The value gets ${up ? "larger" : "smaller"}, so the factor is ${up ? "greater" : "less"} than 1.`], [R1000(p / 100), up ? `That is only the change. The old 100% stay, too.` : `That is the part that goes away. The factor is the part that is left.`], ...(p < 10 ? [[R1000(1 + P / 10), `${pct(p)} is ${dcm(p / 100)}, not ${dcm(p / 10)}.`] as RC] : []), [R1000(1 + P / 1000), `${pct(p)} is ${dcm(p / 100)}.`], [R1000(1 + p), `${pct(p)} is ${dcm(p / 100)}, not ${dcm(p)}.`]], `100% ${up ? "+" : M} ${pct(p)} = ${pct(100 + P)}, and that is ${pf(P)}.`, "d", { pos: true });
  }),
  retry((r, l) => {
    const n = int(r, 2, 9), k = int(r, 1, n - 1), up = half(r), a = int(r, 2, 40) * n; if (gcd(k, n) > 1) return undefined; const b: R = [up ? n + k : n - k, n], F0 = `${k}/${n}`, o = (g: boolean, f: string) => `It ${g ? "grows" : "falls"} by ${f} of its value`;
    return pickQ(r, l, form(r, `${ft1(ef(a, b))}. What happens to f(t) in each step of t?`, `How does ${ft1(ef(a, b))} change in each step of t?`), o(up, F0), [[o(!up, F0), `The factor ${rf(b)} is ${up ? "greater" : "less"} than 1.`], [o(up, rf(b)), `${rf(b)} is the whole new value. The change is the difference to 1.`], [o(!up, rf(b)), `The factor ${rf(b)} is ${up ? "greater" : "less"} than 1, and the change is the difference to 1.`], [o(up, up ? rf([k, n + k]) : rf([n - k, n])), "The change is the difference between the factor and 1."], ...(k === 1 ? [] : [[o(up, `1/${n}`), `The difference between ${rf(b)} and 1 is ${F0}.`] as TCand])].filter(([t]) => !String(t).endsWith("by 1 of its value")) as TCand[], `The factor is ${rf(b)} = 1 ${up ? "+" : M} ${F0}.`);
  }),
  retry((r, l) => {
    const up = r() < 0.6, p = pick(r, [10, 20, 30, 40, 50, 60]), P = up ? p : -p, a = int(r, 1, 40) * 25, v = after(a, P, 2); if (!v || v > 3000) return undefined; const all = Math.round((abs(v - a) / a) * 1e4) / 100;
    return nQ(r, l, form(r, `f is exponential with f(0) = ${cm(a)} and f(2) = ${cm(v)}. By how many percent does it ${up ? "grow" : "fall"} in each step?`, `An exponential function goes from ${cm(a)} to ${cm(v)} in 2 steps. What is the percent of ${up ? "growth" : "decay"} for one step?`), p, [[all, "That is the change in both steps together."], [all / 2, "Do not halve the whole change. Find a number that gives the quotient if you multiply it by itself."], [abs(v - a) / 2, "That is a number, not a percent."], [100 + P, `The factor is ${pf(P)}. The change is its difference to 1.`], [p + 5, "Test it: take the percent from the new value in the second step."], [p - 5, "Test it: take the percent from the new value in the second step."]], `${cm(v)} ${D} ${cm(a)} = ${dcm(v / a)} = ${pf(P)} ${X} ${pf(P)}, so the factor for one step is ${pf(P)}.`);
  }),
  retry((r, l) => {
    const up = half(r), n = pick(r, [2, 2, 3]), p = pick(r, [2, 3, 4, 5, 10, 15, 20, 25, 30, 40, 50].filter((x) => n === 2 || x % 10 === 0)), P = up ? p : -p, F0 = Math.round((1 + P / 100) ** n * 1e6) / 1e6, w = n === 2 ? "half year" : "4 months", a = int(r, 2, 90) * 10, all = Math.round(abs(F0 - 1) * 1e6) / 1e4, th = dcm(Math.round((all / n) * 100) / 100);
    return pickQ(r, l, form(r, `${fT0(eD(a, dcm(F0)))} describes a value after t years. By which percent does it ${up ? "grow" : "fall"} in each ${w}?`, `A value is ${eD(a, dcm(F0))} after t years. What is its ${up ? "growth" : "decay"} in each ${w}?`), pct(p), [[pct(all), `That is the change in a whole year.`], [`${th}%`, `The factors are multiplied, so do not divide the ${pct(all)} by ${n}.`], [pct(100 + P), `The factor is ${pf(P)}. The change is its difference to 1.`], [pct(all * n), `A ${n === 2 ? "half year" : "third of a year"} changes less than a whole year.`], [pct(p + 1), `Test it: ${n} equal factors must give ${dcm(F0)}.`]], `${pf(P)}${ex(n)} = ${dcm(F0)}, so the factor for each ${w} is ${pf(P)}.`);
  }),
];

// ======================= 6.3.4 describe linear and exponential growth and decay =======================
const K4 = (e: boolean, up: boolean) => `${e ? "Exponential" : "Linear"} ${up ? "growth" : "decay"}`;
const k4Q = (r: Rnd, l: Level, q: string, e: boolean, up: boolean, w: string, x: Ex = {}) => pickQ(r, l, q, K4(e, up), [[K4(!e, up), e ? "The change is not the same number each time. It is the same factor." : "The change is the same number each time, not the same factor."], [K4(e, !up), `The values get ${up ? "larger" : "smaller"}.`], [K4(!e, !up), `The values get ${up ? "larger" : "smaller"}, and the ${e ? "factor" : "difference"} stays the same.`]], w, x);
const DS = (r: Rnd) => form(r, "Which words describe this?", "What kind of change is it?");
/** what happens to a thing in each step, by a number or by a percent: [grows, falls] */
const THS: [string, string, string][] = [["The rent of an apartment", "goes up", "goes down"], ["The number of fans of a band", "goes up", "goes down"], ["The price of a phone", "rises", "falls"], ["The number of bees in a hive", "grows", "shrinks"], ["The debt of a company", "grows", "shrinks"], ["The number of trees in a park", "grows", "shrinks"]];
const dle: Gen[] = [
  retry((r, l) => {
    const e = half(r), up = half(r), [s, g, f] = pick(r, THS), n = int(r, 2, 30), v = up ? g : f, un = pick(r, ["month", "year", "week"]), D0 = /rent|price|debt/.test(s), c = e ? pick(r, [`${n}%`, `1/${int(r, 3, 9)} of what it was before`]) : D0 ? `$${n * 5}` : String(n * 5);
    return k4Q(r, l, `${s} ${v} by ${c} each ${un}. ${DS(r)}`, e, up, e ? "A percent or a part of the last value means the same factor each time." : "The same number is added or subtracted each time.");
  }),
  retry((r, l) => {
    const e = half(r), up = half(r), k = int(r, 2, 4), a = int(r, 1, 9), d = int(r, 2, 25), g = e ? run(0, 4).map((i) => a * k ** i) : run(0, 4).map((i) => a * 3 + d * i), ys = up ? g : [...g].reverse(), h = e ? `Each value is the one before it ${up ? "times" : "divided by"} ${k}.` : `Each value is the one before it ${up ? "plus" : "minus"} ${d}.`, xs = run(int(r, 0, 4), 4);
    return k4Q(r, l, form(r, "Which words describe these values?", "What kind of change does the table show?"), e, up, h, { pic: tab(xs, ys, ["t", "f(t)"]) });
  }),
  retry((r, l) => {
    const e = half(r), up = half(r), a = int(r, 20, 90) * 10, p = int(r, 2, 45), f = e ? fT0(eD(a, pf(up ? p : -p))) : fT0(up ? `${a} + ${p}t` : `${a} ${M} ${p}t`), o = (g: boolean, t: string) => `It ${g ? "grows" : "falls"} by ${t} in each step`;
    return pickQ(r, l, form(r, `${f}. How does the value change?`, `Which sentence describes ${f}?`), o(up, e ? `${p}%` : `${p}`), [[o(!up, e ? `${p}%` : `${p}`), e ? `The factor ${pf(up ? p : -p)} is ${up ? "greater" : "less"} than 1.` : `${p}t is ${up ? "added" : "subtracted"}.`], [o(up, e ? `${p}` : `${p}%`), e ? "The factor changes the value by a percent, not by the same number." : "The same number is added or subtracted each time. That is no percent."], [o(up, e ? `${up ? 100 + p : 100 - p}%` : `${a}`), e ? `${up ? 100 + p : 100 - p}% is the whole new value, not the change.` : `${a} is the value at the start.`], [o(!up, e ? `${p}` : `${p}%`), "Look at the direction and at the kind of change."]], e ? `The factor is ${pf(up ? p : -p)}, and that is 1 ${up ? "+" : M} ${dcm(p / 100)}.` : `The number in front of t is the change for each step.`);
  }),
  retry((r, l) => {
    const e = half(r), up = half(r), wx: XY = [0, 4], sy = pick(r, [1, 5, 10, 50]), wy: XY = [0, 8 * sy]; let pic: CountPic | undefined, h = "";
    if (e) { const b = int(r, 2, 3), a = up ? pick(r, [1, 2]) * sy : (b === 2 ? 8 : 6) * sy, E = ef(a, up ? b : [1, b]), s = spots(E, wx, wy).filter(([x, y]) => x < 4 && y > 0 && isI(y)); if (s.length < 3) return undefined; pic = { kind: "win", low: true, x: wx, y: wy, ...(sy > 1 ? { sy } : {}), crv: [curve(E, wx, wy)], pts: s }; h = `The heights ${s.map(([, y]) => y).join(", ")} are ${up ? "multiplied" : "divided"} by ${b} each time.`; }
    else { const m = int(r, 1, 2), a = up ? int(r, 0, 8 - 4 * m) : int(r, 4 * m, 8), f = (x: number) => (a + (up ? m : -m) * x) * sy; pic = { kind: "win", low: true, x: wx, y: wy, ...(sy > 1 ? { sy } : {}), crv: [[[0, f(0)], [4, f(4)]]], pts: run(0, 5).map((x): XY => [x, f(x)]) }; h = `The graph is a straight line, and each step ${up ? "adds" : "subtracts"} ${m * sy}.`; }
    return k4Q(r, l, form(r, "Which words describe this graph?", "What kind of change does the graph show?"), e, up, h, { pic });
  }),
  retry((r, l) => {
    const e = half(r), up = half(r), t = some(r, THS, 4), un = pick(r, ["month", "year", "week"]), n = int(r, 2, 19), m = int(r, 2, 40) * 5, S = (i: number, E: boolean, U: boolean) => { const [s, g, f] = t[i]; return `${s} ${U ? g : f} by ${E ? `${n}%` : /rent|price|debt/.test(s) ? `$${m}` : m} each ${un}`; }, k = K4(e, up).toLowerCase();
    return pickQ(r, l, form(r, `Which of these is ${k}?`, `Which sentence describes ${k}?`), S(0, e, up), [[S(1, !e, up), `That is ${K4(!e, up).toLowerCase()}: ${e ? "the same number" : "a percent of the last value"} each time.`], [S(2, e, !up), `That is ${K4(e, !up).toLowerCase()}. The direction is wrong.`], [S(3, !e, !up), `That is ${K4(!e, !up).toLowerCase()}.`]], e ? "The same percent each time means the same factor." : "The same number each time means a linear change.");
  }),
  retry((r, l) => {
    const up = half(r), b = int(r, 2, 4), n = int(r, 2, 10), a = int(r, 1, 12) * 5, g = [0, 1, 2, 3].map((i) => a * b ** i), ys = up ? g : [...g].reverse(), d = abs(ys[1] - ys[0]), un = pick(r, ["years", "days", "hours"]), one = un.slice(0, -1), w = up ? (b === 2 ? "doubles" : b === 3 ? "triples" : "is multiplied by 4") : b === 2 ? "is halved" : `is divided by ${b}`, wo = up ? (b === 2 ? "is halved" : `is divided by ${b}`) : b === 2 ? "doubles" : `is multiplied by ${b}`; if (ys[0] > 5000 || g[3] > 5000) return undefined;
    return pickQ(r, l, form(r, `The table shows a value after t ${un}. Which sentence is true?`, `t counts the ${un}. What does the table show?`), `It ${w} every ${n} ${un}`, [[`It ${w} every ${one}`, `From one column to the next, ${n} ${un} go by.`], [`It ${up ? "grows" : "falls"} by ${cm(d)} every ${n} ${un}`, `Only the first change is ${cm(d)}. The others are different.`], [`It ${wo} every ${n} ${un}`, `The values get ${up ? "larger" : "smaller"}.`], ...(n === b || n * b === 8 ? [] : [[`It is ${up ? "multiplied" : "divided"} by ${n} every ${b} ${un}`, `The columns are ${n} ${un} apart, and each value is ${up ? "multiplied" : "divided"} by ${b}.`] as TCand])], `t grows by ${n}, and the value is ${up ? "multiplied" : "divided"} by ${b} each time.`, { pic: tab(run(0, 4, n), ys, ["t", "value"]) });
  }),
];

// ======================= 6.3.5 write linear and exponential functions: word problems =======================
const lD = (a: number, m: string) => nb(`${cm(a)} ${m[0] === M ? M : "+"} ${m.replace(M, "")}t`);
const wlw: Gen[] = [
  retry((r, l) => {
    const up = half(r), [s, g, un] = pick(r, up ? UPS2 : DNS), a = int(r, 10, 90) * 100, m = int(r, 2, 40) * 10, sg = up ? "" : M;
    return wq(r, l, `${s.replace("N", cm(a))} and ${g} ${m} ${thg(s)} each ${un}. ${FT(r, un)}`, fT0(lD(a, `${sg}${m}`)), [[fT0(eD(a, String(m))), `${m} is ${up ? "added" : "subtracted"} each ${un}. It does not multiply.`], [fT0(lD(a, `${up ? M : ""}${m}`)), `The number ${up ? "gets larger" : "gets smaller"} each ${un}.`], [fT0(nb(`${m} ${up ? "+" : M} ${cm(a)}t`)), `${cm(a)} is the start, and ${m} is the change for each ${un}.`], [fT0(eD(a, dcm(1 + ((up ? 1 : -1) * m) / 1000))), `The change is the same number each ${un}, not a percent.`]], `The start is ${cm(a)}, and each ${un} ${up ? "adds" : "subtracts"} ${m}.`);
  }),
  retry((r, l) => {
    const up = half(r), [s, g, un] = pick(r, up ? UPS2 : DNS), a = int(r, 10, 90) * 100, p = int(r, 2, 35), P = up ? p : -p;
    return wq(r, l, `${s.replace("N", cm(a))}. ${form(r, `It ${g} ${p}% of them each ${un}.`, `Each ${un}, it ${g} ${p}%.`).replace("of them ", thg(s) === "dollars" ? "of its value " : "of them ")} ${FT(r, un)}`, fT0(eD(a, pf(P))), [[fT0(lD(a, `${up ? "" : M}${cm((a * p) / 100)}`)), `${p}% is ${cm((a * p) / 100)} only in the first ${un}. After that, it is taken from another number.`], [fT0(eD(a, pf(-P))), `The number gets ${up ? "larger" : "smaller"}, so the factor is ${up ? "greater" : "less"} than 1.`], [fT0(eD(a, dcm(p / 100))), up ? "That keeps only the new part. The old 100% stay, too." : `That keeps only ${p}%. In fact, ${100 - p}% are left.`], [fT0(lD(a, `${up ? "" : M}${p}`)), `${p} is a percent, not a number of ${thg(s)}.`]], `Each ${un}, ${100 + P}% of the last number are there, so the factor is ${pf(P)}.`);
  }),
  retry((r, l) => {
    const e = half(r), up = r() < 0.7, p = pick(r, [5, 10, 20, 25, 30, 40, 50]) * (up ? 1 : -1), a = int(r, 2, 60) * 20, v = after(a, p, 1), [s, , un] = pick(r, up ? UPS2 : DNS); if (!v) return undefined; const d = v - a, L = fT0(lD(a, `${d < 0 ? M : ""}${abs(d)}`)), E = fT0(eD(a, pf(p))), k = thg(s);
    return wq(r, l, `${s.replace("N", cm(a))}, and one ${un} later ${cm(v)}. It ${up ? "gains" : "loses"} the same ${e ? "percent" : `number of ${k}`} each ${un}. ${FT(r, un)}`, e ? E : L, [[e ? L : E, e ? "The same percent means the same factor, not the same number." : "The same number is added or subtracted each time, so the function is linear."], [e ? fT0(eD(a, pf(-p))) : fT0(lD(a, `${d < 0 ? "" : M}${abs(d)}`)), `The number gets ${up ? "larger" : "smaller"}.`], [e ? fT0(eD(v, pf(p))) : fT0(lD(v, `${d < 0 ? M : ""}${abs(d)}`)), `At t = 0, the number is ${cm(a)}.`], [e ? fT0(eD(a, dcm(abs(p) / 100))) : fT0(eD(a, String(abs(d)))), e ? `Divide the two numbers: ${cm(v)} ${D} ${cm(a)}.` : `${abs(d)} is a change, not a factor.`]], e ? `${cm(v)} ${D} ${cm(a)} = ${pf(p)}, the factor for each ${un}.` : `${cm(v)} ${M} ${cm(a)} = ${Z(d)}, the change for each ${un}.`, {}, 1);
  }),
  retry((r, l) => {
    const n = int(r, 3, 9), k = int(r, 1, n - 1), up = half(r), a = int(r, 5, 60) * n; if (gcd(k, n) > 1) return undefined; const b: R = [up ? n + k : n - k, n], un = pick(r, ["year", "month"]), F0 = `${k}/${n}`;
    return wq(r, l, form(r, `A ${up ? "savings plan" : "painting"} is worth $${cm(a)}. Each ${un}, its value ${up ? "grows" : "falls"} by ${F0} of what it was before. ${form(r, `Which function gives the value after t ${un}s?`, `What is its value f(t) after t ${un}s?`)}`, `A company starts with ${cm(a)} orders. Each ${un}, the number ${up ? "rises" : "drops"} by ${F0} of the last number. ${FT(r, un)}`), ft1(ef(a, b)), [[ft1(ef(a, [k, n])), up ? `That keeps only ${F0}. The old value stays, too.` : `${F0} goes away. The part that is left is ${rf(b)}.`], [ft1(ef(a, [up ? n - k : n + k, n])), `It gets ${up ? "larger" : "smaller"}, so the factor is ${up ? "greater" : "less"} than 1.`], [fT0(lD(a, `${up ? "" : M}${cm((a * k) / n)}`)), `${F0} is ${cm((a * k) / n)} only in the first ${un}. After that, it is taken from another value.`], [ft1(ef(a, up ? [n + k, k] : [n, n - k])), `The factor is 1 ${up ? "+" : M} ${F0}.`]], `The factor is 1 ${up ? "+" : M} ${F0} = ${rf(b)}.`);
  }),
  retry((r, l) => {
    const a = int(r, 2, 40) * 50, m = int(r, 2, 30) * 5, b = int(r, 2, 40) * 50, p = int(r, 2, 25), un = pick(r, ["month", "year"]); if (a === b) return undefined; const o = (x: string, y: string) => fT0(`${x} + ${y}`);
    return wq(r, l, form(r, `Shop A has ${cm(a)} customers and gains ${m} each ${un}. Shop B has ${cm(b)} and gains ${p}% each ${un}. Which function gives all customers of both after t ${un}s?`, `Club A has ${cm(a)} members and gets ${m} more each ${un}. Club B has ${cm(b)} and grows by ${p}% each ${un}. What is the number f(t) of members in both clubs after t ${un}s?`), o(lD(a, String(m)), eD(b, pf(p))), [[o(eD(a, pf(p)), lD(b, String(m))), "The two rules are switched: A gains the same number, and B a percent."], [o(lD(a, String(m)), eD(b, dcm(p / 100))), `B keeps its 100% and gains ${p}%, so the factor is ${pf(p)}.`], [o(lD(a, String(m)), lD(b, dcm((b * p) / 100))), "A percent of a growing number is no fixed number. B is exponential."], [fT0(`${cm(a + b)} + ${m}t ${X} ${pE(pf(p), "t")}`), "Write the rule of each one first. Then add the two rules."]], `A: ${lD(a, String(m))}. B: ${eD(b, pf(p))}. Add the two.`, {}, 1);
  }),
  retry((r, l) => {
    const up = half(r), p = pick(r, [10, 20, 25, 30, 40, 50]) * (up ? 1 : -1), a = int(r, 2, 60) * 100, u1 = after(a, p, 1), v = after(a, p, 3), un = pick(r, ["year", "month"]); if (!u1 || !v || v > 20000) return undefined; const q = Math.round((v / u1) * 1e6) / 1e6, th = pick(r, ["users", "subscribers", "visitors", "readers"]);
    return wq(r, l, form(r, `After 1 ${un}, a website has ${cm(u1)} ${th}, and after 3 ${un}s ${cm(v)}. The percent of ${up ? "growth" : "decay"} is the same each ${un}. ${FT(r, un)}`, `The number of ${th} changes by the same percent each ${un}. It is ${cm(u1)} after 1 ${un} and ${cm(v)} after 3 ${un}s. ${FT(r, un)}`), fT0(eD(a, pf(p))), [[fT0(eD(u1, pf(p))), `${cm(u1)} is the number after 1 ${un}, not at t = 0.`], [fT0(eD(a, dcm(q))), `${dcm(q)} is the factor for 2 ${un}s.`], [fT0(eD(u1, dcm(q))), `${dcm(q)} is the factor for 2 ${un}s, and ${cm(u1)} is not the start.`], [fT0(lD(a, `${up ? "" : M}${cm(abs(u1 - a))}`)), "The same percent means the same factor, so the function is exponential."], [fT0(eD(a, pf(-p))), `The number gets ${up ? "larger" : "smaller"}.`]], `${cm(v)} ${D} ${cm(u1)} = ${dcm(q)} = ${pf(p)} ${X} ${pf(p)}. The factor is ${pf(p)}, and ${cm(u1)} ${D} ${pf(p)} = ${cm(a)}.`);
  }),
];

// ---- geometric sequences ----
/** first term and ratio */
type Gs = { a: R; q: R };
const gs = (a: number | R, q: number | R): Gs => ({ a: typeof a === "number" ? i1(a) : nrm(a), q: typeof q === "number" ? i1(q) : nrm(q) });
const gN = (s: Gs, n: number) => times(s.a, PW(s.q, n - 1)), lst = (l: R[]) => l.map(rf).join(", "), gL = (s: Gs, n = 4) => `${lst(run(1, n).map((i) => gN(s, i)))}, …`;
/** aₙ = 5 × 3^(n − 1) */
const gX = (a: R, q: R, e = `n ${M} 1`) => nb(`aₙ = ${front(a)}${pE(q, e)}`), gE = (s: Gs) => gX(s.a, s.q);
/** a₁ = 5, aₙ = 3 × aₙ₋₁; and the arithmetic one */
const gR = (a: R, q: R) => `${nb(`a₁ = ${rf(a)}`)}, ${nb(`aₙ = ${rf(q)} ${X} aₙ₋₁`)}`, aRc = (a: R, d: R) => `${nb(`a₁ = ${rf(a)}`)}, ${nb(`aₙ = aₙ₋₁ ${nv(d) < 0 ? M : "+"} ${rf([abs(d[0]), d[1]])}`)}`;
const SB = (n: number | string) => `a${[...String(n)].map((c) => "₀₁₂₃₄₅₆₇₈₉"[Number(c)]).join("")}`, STA = "A sequence starts with", QN = (r: Rnd) => form(r, "Which formula gives aₙ?", "What is the explicit formula?"), QR = (r: Rnd) => form(r, "Which recursive formula fits?", "What is the recursive formula?");
/** whole terms: `kind` w whole ratio, n negative ratio, f a fraction (also a negative one) */
const gGen = (r: Rnd, kind: "w" | "n" | "f", len = 4): Gs => re(() => {
  const s = kind === "f" ? (() => { const q = pick(r, [[1, 2], [1, 3], [1, 4], [1, 5], [2, 3], [3, 2], [3, 4], [4, 3], [5, 2], [-1, 2], [-1, 3], [-3, 2], [-2, 3]] as R[]); return gs(q[1] ** (len - 1) * int(r, 1, 6), q); })() : gs(int(r, 1, 12), (kind === "n" ? -1 : 1) * int(r, 2, 6));
  return nv(s.a) === nv(s.q) || run(1, len).some((n) => abs(nv(gN(s, n))) > 1500) ? undefined : s;
});
const kd = (r: Rnd) => pick(r, ["w", "w", "n", "f"] as const);
const exC = (s: Gs): TCand[] => [[gX(s.a, s.q, "n"), `For n = 1, the exponent must be 0. Test it: the first term is ${rf(s.a)}.`], [gX(s.q, s.a), `${rf(s.a)} is the first term, and ${rf(s.q)} is the ratio. They are switched here.`], [nb(`aₙ = ${txt([T(minus(gN(s, 2), s.a), "n"), T(minus(s.a, minus(gN(s, 2), s.a)))])}`), "That is an arithmetic sequence. It fits only the first two terms."], [gX(i1(1), times(s.a, s.q)), `The exponent belongs to the ratio ${rf(s.q)} only.`], [gX(s.a, over(i1(1), s.q)), `The ratio is a term divided by the one before it: ${rf(gN(s, 2))} ${D} ${rf(s.a)}.`], ...(s.q[0] < 0 ? [[gX(s.a, neg(s.q)), "The signs change from term to term, so the ratio is negative."] as TCand] : [])];
const reC = (s: Gs): TCand[] => { const d = minus(gN(s, 2), s.a); return [[aRc(s.a, d), `Only the first step adds ${rf(d)}. Each term is multiplied by the same number.`], [gR(s.q, s.a), "The first term and the ratio are switched."], [gR(s.a, over(i1(1), s.q)), `Divide a term by the one before it: ${rf(gN(s, 2))} ${D} ${rf(s.a)}.`], [gR(gN(s, 2), s.q), `${rf(gN(s, 2))} is the second term. a₁ is ${rf(s.a)}.`], ...(s.q[0] < 0 ? [[gR(s.a, neg(s.q)), "The signs change from term to term, so the ratio is negative."] as TCand] : [])]; };
const gW = (s: Gs) => `The first term is ${rf(s.a)}, and each term is the one before it times ${rf(s.q)}.`;
const dv2 = (a: R, b: R) => `${rf(a)} ${D} ${b[0] < 0 ? `(${rf(b)})` : rf(b)}`;

// ======================= 6.4.1 identify arithmetic and geometric sequences =======================
const KA = (d: R) => `Arithmetic, difference ${rf(d)}`, KG = (q: R) => `Geometric, ratio ${rf(q)}`, WHS = (r: Rnd) => form(r, "Which kind of sequence is it?", "What kind of sequence is this?");
const iag: Gen[] = [
  retry((r, l) => {
    const e = half(r), s = gGen(r, "w"), d = minus(gN(s, 2), s.a), L = e ? gL(s) : `${lst([0, 1, 2, 3].map((i) => plus(s.a, times(d, i1(i)))))}, …`; if (nv(d) === nv(s.q)) return undefined;
    return pickQ(r, l, `${L} ${WHS(r)}`, e ? KG(s.q) : KA(d), [[e ? KA(d) : KG(s.q), e ? `Only the first step adds ${rf(d)}.` : `Only the first step multiplies by ${rf(s.q)}.`], [e ? KG(d) : KA(s.q), e ? `${rf(d)} is the first difference. Divide instead: ${dv2(gN(s, 2), s.a)}.` : `The difference of the first two terms is ${rf(d)}.`], [e ? KA(s.q) : KG(d), e ? `Each term is multiplied by ${rf(s.q)}. Nothing is added.` : `${rf(d)} is added each time. It does not multiply.`]], e ? `Each term is the one before it times ${rf(s.q)}.` : `Each term is the one before it plus ${rf(d)}.`);
  }),
  retry((r, l) => {
    const s = gGen(r, half(r) ? "n" : "f"), d = minus(gN(s, 2), s.a), q = s.q;
    return pickQ(r, l, `${gL(s)} ${WHS(r)}`, KG(q), [[KA(d), `Only the first step changes the term by ${rf(d)}.`], [KG(over(i1(1), q)), `Divide a term by the one before it, not the other way around: ${dv2(gN(s, 2), s.a)}.`], [KG(neg(q)), q[0] < 0 ? "The signs change from term to term, so the ratio is negative." : "All terms have the same sign, so the ratio is positive."], [KG(minus(q, i1(1))), "The ratio is the quotient of two terms, not the change."]], `${dv2(gN(s, 2), s.a)} = ${rf(q)}, and ${dv2(gN(s, 3), gN(s, 2))} = ${rf(q)}.`);
  }),
  retry((r, l) => {
    const s = gGen(r, kd(r)), a = int(r, 3, 9), d = z(r, 2, 12), c = int(r, 1, 5), L = (v: R[]) => lst(v), k = int(r, 2, 5), g = half(r), A = L([0, 1, 2, 3].map((i) => i1(a + d * i))), G = L(run(1, 4).map((n) => gN(s, n)));
    return pickQ(r, l, form(r, `Which of these sequences is ${g ? "geometric" : "arithmetic"}?`, `One of these sequences is ${g ? "geometric" : "arithmetic"}. Which one?`), g ? G : A, [[g ? A : G, g ? `The same number, ${Z(d)}, is added each time. That is arithmetic.` : `Each term is multiplied by ${rf(s.q)}. That is geometric.`], [L([0, 1, 2, 3].map((i) => i1((i + c) ** 2))), "Those are square numbers. They have no equal differences and no equal quotients."], [L([i1(a), i1(a * k), i1(a * k + k), i1((a * k + k) * k)]), `Here "times ${k}" and "plus ${k}" take turns.`], [L([i1(a), i1(a + 1), i1(a + 3), i1(a + 6)]), "The differences are 1, 2 and 3. They are not equal, and the quotients are not, either."]], g ? `Each term is the one before it times ${rf(s.q)}.` : `Each term is the one before it ${d < 0 ? "minus" : "plus"} ${abs(d)}.`);
  }),
  retry((r, l) => {
    const k = int(r, 0, 3), s = gGen(r, kd(r)), a = z(r, 1, 30), d = z(r, 2, 12), O = ["Only arithmetic", "Only geometric", "Both", "Neither of the two"], c = int(r, 1, 6), b = int(r, 1, 12), t = [[0, 1, 2, 3].map((i) => i1(a + d * i)), run(1, 4).map((n) => gN(s, n)), [a, a, a, a].map(i1), pick(r, [[0, 1, 2, 3].map((i) => (i + c) ** 2), [b, b + c, 2 * b + c, 3 * b + 2 * c], [b, b + 1, b + 3, b + 6], [b, 2 * b, 6 * b, 24 * b]]).map(i1)][k];
    const W = ["The differences of the terms are equal.", "The quotients of the terms are equal.", "The difference is always 0, and the ratio is always 1.", "The differences are not equal, and the quotients are not equal, either."], no = ["The differences are not all equal here.", "The quotients are not all equal here.", "Check the differences and the quotients one by one.", "Check the differences and the quotients one by one."];
    if (k === 1 && nv(s.q) === 1) return undefined; const ar = (i: number) => (k === 2 ? (i === 0 ? "The quotients are equal, too: each one is 1." : i === 1 ? "The differences are equal, too: each one is 0." : no[i]) : no[i]);
    return pickQ(r, l, `${lst(t)}, … ${form(r, "Is this sequence arithmetic or geometric?", "Does it have equal differences (arithmetic) or equal quotients (geometric)?")}`, O[k], O.map((o, i): TCand => [o, ar(i)]).filter((_, i) => i !== k), W[k]);
  }),
  retry((r, l) => {
    const a = int(r, 1, 9), q = int(r, 2, 6), m = a * q, e = a * q * q, c = pick(r, [0, z(r, 1, 9)]), g = half(r), mid = (a + e) / 2, v = (g ? m : mid) - c; if ((a + e) % 2 || v <= 0 || e > 400) return undefined;
    return nQ(r, l, form(r, `${a}, ${lx(1, c).replace("x", "k")}, ${e} are positive terms of ${g ? "a geometric" : "an arithmetic"} sequence. What is k?`, `For which k is ${a}, ${lx(1, c).replace("x", "k")}, ${e} ${g ? "a geometric" : "an arithmetic"} sequence of positive numbers?`), v, [[(g ? mid : m) - c, g ? "Then the differences would be equal. That is arithmetic." : "Then the quotients would be equal. That is geometric."], [g ? m : mid, c ? `That is the middle term, ${lx(1, c).replace("x", "k")}. Now solve for k.` : "Test the three terms again."], [(g ? m : mid) + c, `Undo the ${abs(c)} the other way around.`], [e - a, `That is the difference of the first and the last term.`], [q, "That is the ratio, not k."]], g ? `The middle term must be ${m}: ${m} ${D} ${a} = ${q}, and ${e} ${D} ${m} = ${q}.${c ? ` So k = ${v}.` : ""}` : `The middle term must be ${mid}, because ${mid} ${M} ${a} = ${mid - a} and ${e} ${M} ${mid} = ${mid - a}.${c ? ` So k = ${v}.` : ""}`);
  }),
  retry((r, l) => {
    const e = r() < 0.6, a = int(r, 2, 9), q = int(r, 2, 9), h = pick(r, [0, 1, -1, 2]); if (a === q) return undefined; const f = e ? gX(i1(a), i1(q), txt([T(1, "n"), T(h)])) : nb(`aₙ = ${txt([T(q, "n"), T(a)])}`);
    return pickQ(r, l, `${f}. ${WHS(r)}`, e ? KG(i1(q)) : KA(i1(q)), [[e ? KA(i1(q)) : KG(i1(q)), e ? "n is an exponent, so each step multiplies." : `n is multiplied by ${q}, so each step adds ${q}.`], [e ? KG(i1(a)) : KA(i1(a)), e ? `${a} is only a number in front. The base of the power is the ratio.` : `${a} is in every term. The number in front of n is the difference.`], [e ? KA(i1(a)) : KG(i1(a)), e ? "n is an exponent, so each step multiplies." : `n is multiplied by ${q}, so each step adds ${q}.`], [e ? KG(i1(a * q)) : KA(i1(a + q)), e ? `The exponent belongs to the ${q} only.` : `That is the first term.`]], `If n grows by 1, the term is ${e ? "multiplied by" : "greater by"} ${q}.`);
  }),
];

// ======================= 6.4.2 write variable expressions for geometric sequences =======================
const wvg: Gen[] = [
  retry((r, l) => { const s = gGen(r, "w"); return wq(r, l, `${STA} ${gL(s)} ${QN(r)}`, gE(s), exC(s), gW(s)); }),
  retry((r, l) => { const s = gGen(r, "f"); if (s.q[0] < 0) return undefined; return wq(r, l, `${STA} ${gL(s)} ${QN(r)}`, gE(s), exC(s), gW(s)); }),
  retry((r, l) => { const s = gGen(r, half(r) ? "n" : "f"); if (s.q[0] > 0) return undefined; return wq(r, l, `${STA} ${gL(s)} ${QN(r)}`, gE(s), exC(s), gW(s), {}, 1); }),
  retry((r, l) => {
    const s = gGen(r, half(r) ? "w" : "f", 6), f = int(r, 2, 3), ns = run(f, 4), t = ns.map((n) => gN(s, n)); if (s.q[0] < 0 || t.some((x) => x[1] > 1)) return undefined;
    return wq(r, l, form(r, "The terms aₙ are geometric. Which formula fits?", "Which formula gives this geometric sequence?"), gE(s), [[gX(t[0], s.q), `${rf(t[0])} is the term for n = ${f}, not for n = 1.`], [gX(s.a, s.q, "n"), `Test it with n = ${f}: the term must be ${rf(t[0])}.`], [gX(t[0], s.q, "n"), `Test it with n = ${f}: the term must be ${rf(t[0])}.`], [gX(s.a, over(i1(1), s.q)), `Divide a term by the one before it: ${dv2(t[1], t[0])}.`], [gX(gN(s, 2), s.q), `Go back to n = 1. There the term is ${rf(s.a)}.`]], `The ratio is ${dv2(t[1], t[0])} = ${rf(s.q)}. Going back to n = 1 gives ${rf(s.a)}.`, { pic: tab(ns, t, ["n", "aₙ"]) });
  }),
  retry((r, l) => {
    const s = gGen(r, pick(r, ["w", "n"] as const), 5), i = int(r, 1, 2), p = gN(s, i + 0), t = gN(s, i + 3), k = PW(s.q, 3); if (i === 1 && half(r)) return undefined;
    return wq(r, l, `${form(r, "In a geometric sequence,", "A sequence has the same ratio everywhere, and")} ${nb(`${SB(i)} = ${rf(p)}`)} and ${nb(`${SB(i + 3)} = ${rf(t)}`)}. ${QN(r)}`, gE(s), [[gX(s.a, k), `${rf(k)} is the factor for 3 steps. One step multiplies by ${rf(s.q)}.`], [gX(p, s.q, i === 1 ? "n" : `n ${M} 1`), i === 1 ? `For n = 1, the exponent must be 0.` : `${rf(p)} is the term for n = ${i}, not for n = 1.`], [gX(s.a, neg(s.q)), s.q[0] < 0 ? "Three equal factors have a negative product, so the ratio is negative." : "Three equal factors have a positive product, so the ratio is positive."], [gX(s.a, over(k, i1(3))), "Three equal factors make the quotient. Do not divide it by 3."], [gX(s.a, s.q, "n"), `For n = ${i}, the term must be ${rf(p)}.`]], `${dv2(t, p)} = ${rf(k)} = ${pE(s.q, 3)}, so the ratio is ${rf(s.q)}. The first term is ${rf(s.a)}.`);
  }),
  retry((r, l) => {
    const q = int(r, 2, 6), c = int(r, 2, 9), up = half(r), s = gs(up ? c * q : c, q), T0 = up ? gX(i1(c), i1(q), "n") : gX(i1(c * q), i1(q), `n ${M} 2`), F0 = gE(s); if (c === q) return undefined; const fl = half(r), [G, A] = fl ? [F0, T0] : [T0, F0], f1st = rf(s.a);
    return wq(r, l, form(r, `Which formula gives the same sequence as ${G}?`, `${G} can be written in another way. Which formula is equal?`), A, [[gX(i1(c), i1(q), up ? `n ${M} 2` : "n"), `Test it with n = 1: the first term is ${f1st}.`], [gX(i1(c * q), i1(q), up ? "n" : `n ${M} 1`), `Test it with n = 1: the first term is ${f1st}.`], [gX(i1(1), i1(up ? c * q : c * q), `n ${M} 1`), `The exponent belongs to the ${q} only.`], [gX(i1(c * q), i1(q * q), `n ${M} 1`), `The ratio stays ${q}.`]], `${up ? `${c} ${X} ${q} = ${c * q}` : `${c * q} ${D} ${q} = ${c}`}, and one factor ${q} changes the exponent by 1. The first term is ${f1st} in both.`);
  }),
];

// ======================= 6.4.3 write a recursive formula: geometric sequences =======================
const rQ = (r: Rnd, l: Level, q: string, s: Gs, c: TCand[], w: string, x: Ex = {}) => pickQ(r, l, q, gR(s.a, s.q), c, w, x);
const rcg: Gen[] = [
  retry((r, l) => { const s = gGen(r, "w"); return rQ(r, l, `${STA} ${gL(s)} ${QR(r)}`, s, reC(s), gW(s)); }),
  retry((r, l) => { const s = gGen(r, half(r) ? "n" : "f"); return rQ(r, l, `${STA} ${gL(s)} ${QR(r)}`, s, reC(s), gW(s)); }),
  retry((r, l) => {
    const b = int(r, 2, 5), a = int(r, 2, 40), s = gs(a, b), w = b === 2 ? "twice" : `${b} times`; if (a === b) return undefined;
    return rQ(r, l, form(r, `On day 1, ${a} people share a photo. On each day after it, ${w} as many people share it as on the day before. Which recursive formula gives the number aₙ on day n?`, `A shop sells ${a} lamps in month 1, and in each later month ${w} as many as in the month before. Which recursive formula gives the number aₙ in month n?`), s, [[aRc(s.a, s.q), `${w[0].toUpperCase() + w.slice(1)} as many means multiplying by ${b}, not adding ${b}.`], [gR(s.q, s.a), `${a} is the first term, and ${b} is the ratio.`], [gR(i1(a * b), s.q), `${a * b} is the second term. a₁ is ${a}.`], [gR(s.a, [1, b]), "The number grows, so the ratio is greater than 1."]], `It starts with ${a}, and each term is the one before it times ${b}.`);
  }),
  retry((r, l) => {
    const s = gGen(r, half(r) ? "w" : "f", 6), f = int(r, 2, 3), ns = run(f, 4), t = ns.map((n) => gN(s, n)); if (t.some((x) => x[1] > 1)) return undefined;
    return rQ(r, l, form(r, "The terms aₙ are geometric. Which recursive formula fits?", "Which recursive formula gives this geometric sequence?"), s, [[gR(t[0], s.q), `${rf(t[0])} is the term for n = ${f}, not for n = 1.`], [gR(s.a, over(i1(1), s.q)), `Divide a term by the one before it: ${dv2(t[1], t[0])}.`], [gR(times(t[0], s.q), s.q), `Go back to n = 1, not on.`], [aRc(s.a, minus(gN(s, 2), s.a)), "The differences are not equal. Each term is multiplied by the same number."], ...(f === 3 ? [[gR(gN(s, 2), s.q), "Go back two steps from n = 3 to n = 1."] as TCand] : [])], `The ratio is ${dv2(t[1], t[0])} = ${rf(s.q)}. Going back to n = 1 gives ${rf(s.a)}.`, { pic: tab(ns, t, ["n", "aₙ"]) });
  }),
  retry((r, l) => {
    const s = gGen(r, pick(r, ["w", "n"] as const), 5), p = gN(s, 2), t = gN(s, 5), k = PW(s.q, 3);
    return rQ(r, l, `${form(r, "The 2nd term of a geometric sequence is", "A geometric sequence has the 2nd term")} ${rf(p)}, and the 5th term is ${rf(t)}. ${QR(r)}`, s, [[gR(p, s.q), `${rf(p)} is the second term. Go back one step.`], [gR(s.a, k), `${rf(k)} is the factor for 3 steps, from the 2nd to the 5th term.`], [gR(s.a, neg(s.q)), s.q[0] < 0 ? "Three equal factors have a negative product, so the ratio is negative." : "Three equal factors have a positive product, so the ratio is positive."], [gR(p, k), `${rf(k)} is the factor for 3 steps, and ${rf(p)} is the second term.`]], `${dv2(t, p)} = ${rf(k)} = ${pE(s.q, 3)}, so the ratio is ${rf(s.q)}. The first term is ${dv2(p, s.q)} = ${rf(s.a)}.`);
  }),
  retry((r, l) => {
    const q = z(r, 2, 6), a = int(r, 2, 9), j = pick(r, [4, 4, 6]), v = nv(gN(gs(a, q), j)), n = j - 1; if (abs(v) > 9000) return undefined;
    return iQ(r, l, form(r, `A sequence has a₁ = ${a} and aₙ = k ${X} aₙ₋₁. Its term ${SB(j)} is ${Z(v)}. What is k?`, `In aₙ = k ${X} aₙ₋₁ with a₁ = ${a}, the term ${SB(j)} is ${Z(v)}. Which number is k?`), q, [[v / a, `That is the factor for ${n} steps together.`], [v / a / n, `${n} equal factors make the quotient. Do not divide it by ${n}.`], [q + 1, `Test it: multiply ${a} by k, ${n} times.`], [q - 1, `Test it: multiply ${a} by k, ${n} times.`], [a, `${a} is the first term, not the factor.`]], `${dv2(i1(v), i1(a))} = ${Z(v / a)}, and that is ${pE(i1(q), n)}, for ${n} steps.`);
  }),
];

// ======================= 6.4.4 convert between explicit and recursive formulas: geometric sequences =======================
const TOR = (r: Rnd, f: string) => form(r, `${f}. Which recursive formula gives the same sequence?`, `Write ${f} as a recursive formula. Which one is right?`), TOE = (r: Rnd, f: string) => form(r, `${f}. Which explicit formula gives the same sequence?`, `${f}. How do you write aₙ with n only?`);
const cer: Gen[] = [
  retry((r, l) => { const s = gGen(r, "w"); return rQ(r, l, TOR(r, gE(s)), s, reC(s), `For n = 1, the exponent is 0, so a₁ = ${rf(s.a)}. The base ${rf(s.q)} is the ratio.`); }),
  retry((r, l) => { const s = gGen(r, "w"); return wq(r, l, TOE(r, gR(s.a, s.q)), gE(s), exC(s), gW(s)); }),
  retry((r, l) => { const s = gGen(r, half(r) ? "n" : "f"); return wq(r, l, TOE(r, gR(s.a, s.q)), gE(s), exC(s), gW(s)); }),
  retry((r, l) => {
    const c = int(r, 2, 12), q = int(r, 2, 7), h = pick(r, [0, 0, 1]), s = gs(c * q ** (1 + h), q); if (c === q) return undefined; const f = gX(i1(c), i1(q), h ? "n + 1" : "n");
    return rQ(r, l, TOR(r, f), s, [[gR(i1(c), s.q), `For n = 1, the exponent is ${1 + h}, not 0.`], [gR(i1(q), i1(c)), `${q} is the base of the power, so it is the ratio.`], [gR(s.q, s.a), "The first term and the ratio are switched."], [gR(i1(c), i1(c * q)), `The ratio is the base, ${q}.`], [aRc(s.a, s.q), `Each step multiplies by ${q}. It does not add ${q}.`]], `For n = 1, the term is ${c} ${X} ${pE(q, 1 + h)} = ${rf(s.a)}. The base ${q} is the ratio.`);
  }),
  retry((r, l) => {
    const s = gGen(r, pick(r, ["w", "n"] as const), 4), n = int(r, 5, 8), v = nv(gN(s, n)), q = nv(s.q), a = nv(s.a); if (abs(v) > 9000) return undefined;
    return iQ(r, l, form(r, `${gR(s.a, s.q)}. Write the explicit formula first. What is ${SB(n)}?`, `Which number is ${SB(n)} in the sequence ${gR(s.a, s.q)}?`), v, [[v * q, `The exponent is n ${M} 1 = ${n - 1}, because the first term has no factor ${bs(s.q)}.`], [v / q, `From ${SB(1)} to ${SB(n)}, there are ${n - 1} steps.`], [a * q * (n - 1), `${bs(s.q)} is multiplied ${n - 1} times, so it is a power.`], [a + (n - 1) * q, "Each step multiplies. It does not add."]], `${gE(s)}, so ${SB(n)} = ${rf(s.a)} ${X} ${pE(s.q, n - 1)} = ${Z(v)}.`);
  }),
  retry((r, l) => {
    const c = int(r, 2, 9), q = int(r, 2, 5), j = int(r, 3, 4), s = gs(c, q), t = c * q ** (j - 1); if (c === q || t > 2000) return undefined; const e = `n ${M} ${j}`;
    return wq(r, l, form(r, `A sequence has ${SB(j)} = ${cm(t)} and aₙ = ${q} ${X} aₙ₋₁. Which formula with n only is right for every term?`, `aₙ = ${q} ${X} aₙ₋₁, and ${SB(j)} = ${cm(t)}. What is the explicit formula?`), half(r) ? gE(s) : gX(i1(t), i1(q), e), [[gX(i1(t), i1(q)), `${cm(t)} is the term for n = ${j}, not for n = 1.`], [gX(i1(c), i1(q), "n"), `Test it with n = ${j}: the term must be ${cm(t)}.`], [gX(i1(t), i1(q), "n"), `Test it with n = ${j}: the term must be ${cm(t)}.`], [gX(i1(c), i1(q), e), `Test it with n = ${j}: the term must be ${cm(t)}.`]], `For n = ${j}, the term is ${cm(t)}. ${j - 1} steps back, a₁ is ${c}. Each step multiplies by ${q}.`);
  }),
];

// ======================= 6.4.5 geometric sequences =======================
const gsq: Gen[] = [
  retry((r, l) => {
    const s = gGen(r, kd(r), 5), t = run(1, 5).map((n) => gN(s, n)), v = nv(t[4]), p = nv(t[3]), o = nv(t[2]);
    return iQ(r, l, form(r, `${gL(s)} is a geometric sequence. What is the next term?`, `The sequence ${gL(s)} has the same ratio everywhere. Which term comes next?`), v, [[p + (p - o), "That adds the last difference again. Here each term is multiplied."], [p + nv(t[1]) - nv(t[0]), "That adds the first difference. Here each term is multiplied."], [p * nv(over(i1(1), s.q)), "That is the term before. Go on, not back."], [v * nv(s.q), "That is one term too far."]], `The ratio is ${dv2(t[1], t[0])} = ${rf(s.q)}, and ${rf(t[3])} ${X} ${bs(s.q) === rf(s.q) || s.q[0] > 0 ? rf(s.q) : `(${rf(s.q)})`} = ${rf(t[4])}.`);
  }),
  retry((r, l) => {
    const s = gGen(r, "w", 4), n = int(r, 5, 9), v = nv(gN(s, n)), a = nv(s.a), q = nv(s.q); if (v > 20000) return undefined;
    return nQ(r, l, form(r, `A geometric sequence has the first term ${a} and the ratio ${q}. What is the ${n}th term?`, `The first term is ${a}, and each term is ${q} times the one before it. What is ${SB(n)}?`), v, [[v * q, `The first term has no factor ${q}, so the exponent is ${n - 1}, not ${n}.`], [v / q, `From the first to the ${n}th term, there are ${n - 1} steps.`], [a * q * (n - 1), `${n - 1} equal factors make a power, not a product with ${n - 1}.`], [a + q * (n - 1), "Each step multiplies. It does not add."]], `${a} ${X} ${pE(q, n - 1)} = ${cm(v)}.`);
  }),
  retry((r, l) => {
    const a = int(r, 1, 12), q = int(r, 2, 6), e = a * q ** 3, d = (e - a) / 3, P = (x: number, y: number) => `${cm(x)} and ${cm(y)}`; if (e > 2000) return undefined;
    return pickQ(r, l, form(r, `${a}, ?, ?, ${cm(e)} is a geometric sequence. Which two terms are missing?`, `Two terms are missing in the geometric sequence ${a}, ?, ?, ${cm(e)}. Which ones?`), P(a * q, a * q * q), [...(isI(d) ? [[P(a + d, a + 2 * d), "Then the differences would be equal. That is an arithmetic sequence."] as TCand] : []), [P(a * (q + 1), a * (q + 1) ** 2), `The last step does not fit: it must lead to ${cm(e)}.`], [P(a * q * q, a * q), "The terms grow, so the smaller one comes first."], [P(a + q, a + 2 * q), `${q} is the ratio, so multiply by it. Do not add it.`], ...(q > 2 ? [[P(a * (q - 1), a * (q - 1) ** 2), `The last step does not fit: it must lead to ${cm(e)}.`] as TCand] : [])], `There are 3 steps, and ${cm(e)} ${D} ${a} = ${q ** 3} = ${pE(q, 3)}. So the ratio is ${q}.`);
  }),
  retry((r, l) => {
    const s = gGen(r, "w", 3), n = int(r, 5, 9), v = nv(gN(s, n)), a = nv(s.a), q = nv(s.q); if (v > 60000) return undefined;
    return nQ(r, l, form(r, `Which term of the geometric sequence ${gL(s, 3)} is ${cm(v)}? Give its place n.`, `${gL(s, 3)} is geometric. For which n is aₙ = ${cm(v)}?`), n, [[n - 1, `${n - 1} is the exponent n ${M} 1. The place is one more.`], [n + 1, `The exponent is n ${M} 1, so add 1 to it only once.`], [n - 2, `Count from the first term: ${a} has the place 1.`], [n + 2, `Count from the first term: ${a} has the place 1.`]], `${cm(v)} ${D} ${a} = ${cm(v / a)} = ${pE(q, n - 1)}. So n ${M} 1 = ${n - 1}.`);
  }),
  retry((r, l) => {
    const s = gGen(r, half(r) ? "f" : pick(r, ["w", "n"] as const), 6), i = int(r, 2, 3), p = gN(s, i), t = gN(s, i + 1), a = nv(s.a), w = half(r) ? 2 : 1; if (w === 2 && i + 2 > 6) return undefined;
    return iQ(r, l, form(r, `In a geometric sequence, ${SB(i)} = ${rf(p)} and ${SB(i + 1)} = ${rf(t)}. What is a₁?`, `${SB(i)} = ${rf(p)} and ${SB(i + 1)} = ${rf(t)} are two terms of a geometric sequence. What is its first term?`), a, [[nv(p) - (nv(t) - nv(p)) * (i - 1), "That subtracts the difference. Divide by the ratio instead."], [nv(over(p, s.q)), `That is ${SB(i - 1)}. Go back one more step.`], [nv(times(p, PW(s.q, i - 1))), "Go back to the first term: divide by the ratio. Do not multiply."], [nv(over(p, PW(s.q, i))), `From ${SB(i)} back to ${SB(1)}, there ${i === 2 ? "is only 1 step" : "are only 2 steps"}.`]], `The ratio is ${dv2(t, p)} = ${rf(s.q)}. Divide ${rf(p)} by it${i === 3 ? " two times" : ""}: ${rf(s.a)}.`);
  }),
  retry((r, l) => {
    if (half(r)) { const b = pick(r, [2, 3, 4]), k = int(r, 3, 5), v = int(r, 1, 9), a = v * b ** k; if (a > 9000) return undefined; const w = b === 2 ? "half" : b === 3 ? "a third" : "a quarter";
      return nQ(r, l, form(r, `A quiz contest starts with ${cm(a)} players. After each round, only ${w} of them stay. How many are left after round ${k}?`, `${cm(a)} people apply for a job. In each step, only ${w} of them go on. How many are left after ${k} steps?`), v, [[v * b, `The first cut is already after round 1, so there are ${k} cuts, not ${k - 1}.`], [a / (b * k), `Divide by ${b} again and again, ${k} times.`], [v * b * b, `Count the cuts: there are ${k}.`], [a / k, `Each cut divides by ${b}, not by ${k}.`], [v + b, `Divide by ${b} again and again, ${k} times.`]], `${k} cuts divide by ${pE(b, k)} = ${cm(b ** k)}: ${cm(a)} ${D} ${cm(b ** k)} = ${v}.`); }
    const a = int(r, 2, 9), b = int(r, 2, 5), n = int(r, 4, 6), v = a * b ** (n - 1); if (v > 9000) return undefined;
    return nQ(r, l, form(r, `On day 1, ${a} people hear a secret. On the next day, each of them tells it to ${b} new people, and so on. How many new people hear it on day ${n}?`, `${a} people get a message on day 1. Each one sends it to ${b} new people on the next day, and it goes on like this. How many new people get it on day ${n}?`), v, [[v * b, `On day 1 there is no factor ${b} yet, so there are ${n - 1} factors.`], [v / b, `From day 1 to day ${n}, there are ${n - 1} steps.`], [a * b * (n - 1), `Each day multiplies by ${b} again. That is a power.`], [a + b * (n - 1), "Every one of them tells it, so multiply."]], `${a} ${X} ${pE(b, n - 1)} = ${cm(v)}.`);
  }),
];

// ======================= 6.5.1 match exponential functions and graphs II =======================
const W2X: XY = [-4, 4];
/** a moved graph beside a question */
const mB = (E: Ef) => { const h = E.h ?? 0, k = E.k ?? 0, up = nv(E.a) > 0, wy: XY = up ? [Math.min(-1, k - 1), Math.max(6, k + 5)] : [Math.min(-5, k - 5), Math.max(1, k + 1)]; return wB(E, [h, nv(E.b) > 1 ? h + 1 : h - 1], W2X, wy); };
const lv = (k: number, b: R) => `Far to the ${nv(b) > 1 ? "left" : "right"}, the graph comes close to y = ${Z(k)}`;
const ma2: Gen[] = [
  retry((r, l) => {
    const b = int(r, 2, 3), up = half(r), B: R = up ? i1(b) : [1, b], k = z(r, 1, 3), A = ef(1, B, 0, k);
    return wQ(r, l, GR(r, eT(A)), A, [[ef(1, B, 0, -k), `${k > 0 ? "+" : M} ${abs(k)} at the end moves the graph ${k > 0 ? "up" : "down"}.`], [ef(1, B, -k, 0), "The number stands after the power, not in the exponent. So the graph moves up or down."], [ef(1, inv(B), 0, k), `The base is ${up ? "greater" : "less"} than 1, so the graph ${up ? "rises" : "falls"} to the right.`], [ef(1, B), `Do not forget the ${k > 0 ? "+" : M} ${abs(k)}.`]], `The graph of ${pE(B, "x")} moves ${k > 0 ? "up" : "down"} by ${abs(k)}. ${lv(k, B)}.`, S3, [-4, 8]);
  }),
  retry((r, l) => {
    const b = int(r, 2, 4), up = half(r), B: R = up ? i1(b) : [1, b], k = z(r, 1, 4), a = pick(r, [1, 1, 2, 3]), E = ef(a, B, 0, k), pic = mB(E); if (!pic || a === b) return undefined;
    return wq(r, l, RUL(r), eB(E), [[eB(ef(a, B, 0, -k)), `${lv(k, B)}, so ${abs(k)} is ${k > 0 ? "added" : "subtracted"}.`], [eB(ef(a, inv(B), 0, k)), `The graph ${up ? "rises" : "falls"} to the right, so the base is ${up ? "greater" : "less"} than 1.`], [eB(ef(a, B, -k)), "The graph moves up or down, so the number stands after the power."], ...(a + k > 0 ? [[eB(ef(a + k, B)), `${lv(k, B)}, not to the x-axis.`] as TCand] : [[eB(ef(a, B)), `${lv(k, B)}, not to the x-axis.`] as TCand])], `${lv(k, B)}. At x = 0, the height is ${Z(a + k)}, so ${a} above that level.`.replace(`so ${a} above`, `that is ${a} above`), { pic });
  }),
  retry((r, l) => {
    const b = int(r, 2, 4), up = r() < 0.6, B: R = up ? i1(b) : [1, b], h = z(r, 1, 3), E = ef(1, B, h), pic = mB(E); if (!pic) return undefined;
    return wq(r, l, RUL(r), eB(E), [[eB(ef(1, B, -h)), `The graph has the height 1 at x = ${Z(h)}, so there the exponent must be 0.`], [eB(ef(1, B, 0, -h)), "The graph still comes close to the x-axis, so it moves left or right."], [eB(ef(1, B, 0, h)), "The graph still comes close to the x-axis, so it moves left or right."], [eB(ef(1, inv(B), h)), `The graph ${up ? "rises" : "falls"} to the right, so the base is ${up ? "greater" : "less"} than 1.`], [eB(ef(1, B)), `At x = 0, that rule gives 1. Here the height 1 is at x = ${Z(h)}.`]], `The height is 1 at x = ${Z(h)}, so the graph of ${pE(B, "x")} moves ${abs(h)} to the ${h > 0 ? "right" : "left"}.`, { pic });
  }),
  retry((r, l) => {
    const b = int(r, 2, 3), up = half(r), B: R = up ? i1(b) : [1, b], k = int(r, -2, 5), A = ef(-1, B, 0, k);
    return wQ(r, l, GR(r, eT(A)), A, [[ef(1, B, 0, k), `The minus sign turns the graph upside down.`], [ef(-1, inv(B), 0, k), "The minus sign and the base are two things. Try x = 1."], [ef(-1, B, 0, -k), `The level it comes close to is y = ${Z(k)}.`], [ef(1, inv(B), 0, k), "The minus sign turns the graph upside down, not from left to right."], [ef(-1, B, 0, k ? 0 : 2), `The level it comes close to is y = ${Z(k)}.`]], `The minus sign reflects the graph over the x-axis.${k ? ` Then it moves ${k > 0 ? "up" : "down"} by ${abs(k)}.` : ""} At x = 0, the height is ${Z(k - 1)}.`, S3, [-6, 6]);
  }),
  retry((r, l) => {
    if (half(r)) {
      const b = int(r, 2, 5), h = z(r, 1, 4), v = b ** abs(h), E = ef(1, b, -h), A: R = h > 0 ? i1(v) : [1, v]; if (v > 125) return undefined;
      return wq(r, l, form(r, `Which function has the same graph as ${eT(E)}?`, `Which rule describes the same graph as ${eT(E)}?`), eT(ef(A, b), "g"), [[eT(ef(b * h, b), "g"), `${pE(b, abs(h))} is ${v}. Do not multiply ${b} by ${abs(h)}.`], [eT(ef(1, b, 0, h > 0 ? v : -v), "g"), "Adding in the exponent means multiplying the powers. Nothing is added to the power."], [eT(ef(over(i1(1), A), b), "g"), `The exponent ${lx(1, h)} is ${h > 0 ? "greater" : "less"} than x, so the values are ${h > 0 ? "larger" : "smaller"}.`], [eT(ef(1, b, 0, h), "g"), "A number in the exponent moves the graph left or right, not up or down."]], `${pE(b, lx(1, h))} = ${pE(b, "x")} ${X} ${pE(b, h)}, and ${pE(b, h)} = ${rf(A)}.`);
    }
    const a = z(r, 1, 6), b = int(r, 2, 5), h = pick(r, [0, z(r, 1, 5)]), k = z(r, 1, 12), E = ef(a, half(r) ? b : [1, b], h, k), o = (s: string, n: number) => nb(`y ${s} ${Z(n)}`); if (a === k) return undefined;
    return pickQ(r, l, form(r, `Which y-values does the graph of ${eT(E)} have?`, `What is the range of ${eT(E)}?`), o(a > 0 ? ">" : "<", k), [[o(a > 0 ? "<" : ">", k), `The number in front is ${a > 0 ? "positive" : "negative"}, so the graph stays ${a > 0 ? "above" : "below"} the level y = ${Z(k)}.`], [o(a > 0 ? "≥" : "≤", k), "A power is never 0, so the graph never reaches this level."], [o(a > 0 ? ">" : "<", 0), `The whole graph moves ${k > 0 ? "up" : "down"} by ${abs(k)}.`], [o(a > 0 ? ">" : "<", a), `${Z(a)} stretches the graph. The number at the end gives the level.`], [o(a > 0 ? ">" : "<", -k), `The number at the end is ${Z(k)}. Look at its sign.`]], `The power is always positive, so ${a === 1 ? "it" : `${Z(a)} times it`} is ${a > 0 ? "greater" : "less"} than 0. Then ${Z(k)} is added.`);
  }),
  retry((r, l) => {
    const b = int(r, 2, 3), up = half(r), B: R = up ? i1(b) : [1, b], h = z(r, 1, 2), k = z(r, 1, 4), a = pick(r, [1, -1, -1, 2, -2]), E = ef(a, B, h, k), pic = mB(E); if (!pic) return undefined;
    return wq(r, l, form(r, "This graph was moved. What is f(x)?", "Which rule gives this moved graph?"), eB(E), [[eB(ef(a, B, -h, k)), `${lx(1, h)} moves the graph to the ${h > 0 ? "left" : "right"}. Here it moved to the ${h > 0 ? "right" : "left"}.`], [eB(ef(a, B, h, -k)), `${lv(k, B)}.`], [eB(ef(-a, B, h, k)), `The graph stays ${a > 0 ? "above" : "below"} its level, so the number in front is ${a > 0 ? "positive" : "negative"}.`], [eB(ef(a, inv(B), h, k)), "Look at the side on which the graph comes close to its level."], [eB(ef(a, B, k, h)), "The number in the exponent moves it left or right, and the last one up or down."]], `${lv(k, B)}. At x = ${Z(h)}, it is ${abs(a)} ${a > 0 ? "above" : "below"} this level, so there the exponent is 0.`, { pic });
  }),
];

const QZ = { cre: Q6(...cre), seqn: Q6(...seqn), mrx: Q6(...mrx), drx: Q6(...drx), prx: Q6(...prx), sim: Q6(...sim), gex: Q6(...gex), wlt: Q6(...wlt), mat: Q6(...mat), cle: Q6(...cle), ile: Q6(...ile), wew: Q6(...wew), gdw: Q6(...gdw), cin: Q6(...cin), egd: Q6(...egd), dle: Q6(...dle), wlw: Q6(...wlw), iag: Q6(...iag), wvg: Q6(...wvg), rcg: Q6(...rcg), cer: Q6(...cer), gsq: Q6(...gsq), ma2: Q6(...ma2) };
const IM: Record<keyof typeof QZ, IntroPart[]> = {
  cre: I("A fraction as an exponent is a root", "The number under the line tells which root: x^(1/2) is √x, and x^(1/3) is ∛x. The number above the line is an ordinary power, so x^(2/3) is ∛(x²). You can take the root first and then the power. That keeps the numbers small. A minus sign means 1 divided by the power. In front of a root, a number has its own exponent 1, but under the root it belongs to the power. For a root of a root, multiply the numbers of the two roots.", "1,024^(3/10): the 10th root of 1,024 is 2, and 2³ is 8. For 10,000^(−3/4), the 4th root is 10, so the value is **1/1,000**."),
  seqn: I("Make the bases equal", "If two powers with the same base are equal, their exponents are equal, too. So write both sides with the same base first. For example, 8 and 32 are both powers of 2. A number under the line gives a negative exponent. When you change the base, multiply the whole exponent, also the number after x. If a number stands in front of the power, divide by it first. Then solve the equation of the two exponents. The answer can be a fraction.", "100^(x + 30) = 1,000^(x): with the base 10, the exponents are 2x + 60 and 3x. They are equal for **x = 60**."),
  mrx: I("Multiply powers: add the exponents", "The law of exponents also holds for fractions: if the bases are equal, keep the base and add the exponents. Find a common denominator first. Numbers in front are multiplied as usual, and each letter has its own sum. Roots become powers first: √x is x^(1/2). If an exponent is missing, subtract the one you know from the total. If the sum gives a root you know, work out the value.", "x^(1/20) × x^(7/20): the sum is 8/20, which is 2/5. The result is **x^(2/5)**, the 5th root of x²."),
  drx: I("Divide powers: subtract the exponents", "If the bases are equal, keep the base and subtract the second exponent from the first one. Find a common denominator first. The result can be negative: then the power belongs under the line. Numbers in front are divided as usual, and each letter has its own difference. Roots become powers first. If the first exponent is missing, add. If the second one is missing, subtract the result from the first one.", "50x^(9/10) ÷ (2x^(3/10)): divide 50 by 2, and subtract the exponents. 9/10 − 3/10 is 6/10, so the result is **25x^(3/5)**."),
  prx: I("A power of a power: multiply", "In (x^(2/5))³, the power x^(2/5) stands there three times, so its exponent is multiplied by 3. The same law holds for fractions and negative numbers. In a product or a quotient, the outer exponent belongs to every part: to the number, to each letter, and to what stands under the line. For the number, take the root and then the power. If an exponent is missing, divide the result by the exponent you know.", "(1,024x^(170))^(3/10): the 10th root of 1,024 is 2, and 2³ is 8. For x, 170 × 3/10 is 51. The result is **8x⁵¹**."),
  sim: I("Use the laws one after the other", "Do the outer exponents first: multiply the exponents inside the parentheses, and do not forget the number. Then add the exponents where equal bases are multiplied, and subtract them where they are divided. At the end, look at the signs. A negative exponent means 1 divided by the power, so x^(−1/2) is 1/x^(1/2). It does not make the value negative. Each letter keeps its own exponent.", "(100x)^(1/2) × x^(1/10) is 10 times x^(1/2) times x^(1/10). The exponents add up to 6/10, so the result is **10x^(3/5)**."),
  gex: I("The shape of a × b^(x)", "For x = 0, every power is 1, so the graph of f(x) = a × b^(x) crosses the y-axis at a. Each step to the right multiplies the height by b, and each step to the left divides it by b. If a is positive and b is greater than 1, the graph rises. If b is between 0 and 1, it falls. It comes very close to the x-axis but never touches it. If a is negative, the whole graph lies below the x-axis.", "f(x) = 7 × 10^(x) goes through (0, 7) and (1, 70). For x = −2, the exponent means 1/100, so the height is **7/100**."),
  wlt: I("Differences or quotients?", "Look at x first: does it grow by the same number each time? If the values then grow by the same number, the function is linear: f(x) = mx + b. If they are multiplied by the same number, it is exponential: f(x) = a × b^(x). The value at x = 0 is a. If the table starts at another place, go back or on to x = 0. If x grows by 2, the quotient belongs to two steps, so find the number that gives it when you multiply it by itself.", "x = 0, 2, 4 with the values 3, 300, 30,000: two steps multiply by 100, so one step multiplies by 10. The rule is **f(x) = 3 × 10^(x)**."),
  mat: I("Two points are enough", "To match a rule and a graph, read the height at x = 0 first: this is the number in front. Then go one step to the right and divide the new height by the old one: this is the base. A graph that falls has a base between 0 and 1. If all heights are negative, the number in front is negative, too. If x = 0 is hard to read, divide the heights at two other places, and go back step by step.", "Heights 60 at x = 1 and 600 at x = 2: the base is 10, and at x = 0 the height is 6. The rule is **6 × 10^(x)**."),
  cle: I("Adding against multiplying", "A linear function adds the same number in each step. An exponential function multiplies by the same number. At the start, the linear one can be far ahead. But a factor greater than 1 makes the steps larger and larger, so in the end the exponential function always wins. To find the place where it passes, work out both values step by step. The average rate of change of a line never changes. For an exponential function, it is multiplied by the base in each step.", "f(x) = 1,000x and g(x) = 10^(x): at x = 3, they are 3,000 and 1,000. At x = 4, they are 4,000 and **10,000**."),
  ile: I("Test the steps", "For steps of 1 in x, compare neighboring values. Equal differences mean a linear function, and its graph is a straight line. Equal quotients mean an exponential function, and its graph is a curve that never turns. Some tables are neither of the two. One step is not enough, because it always fits both. If x grows by 2 or 3, share the change among the steps: a line adds it in equal parts, and an exponential function multiplies by equal factors.", "x = 0, 1, 3 with the values 1, 10, 1,000: from 1 to 3, there are two steps with the factor 10. It is **exponential, with the factor 10**."),
  wew: I("Start and factor", "In f(t) = a × b^(t), a is the number at the start, when t is 0, and b is the factor for each step of time. \"Doubles\" means the factor 2, and \"is halved\" means 1/2. If the change happens only every 3 hours, there are t/3 steps in t hours, so the exponent is t/3. If you know two values, divide them: the quotient is the product of all factors between them. If the first value is not from the start, go back.", "7 bacteria become 10 times as many every 20 hours. After t hours, there are **7 × 10^(t/20)**."),
  gdw: I("A percent of the last number", "If a number grows by 7% each year, 107% of the old number are there after one year. So multiply by 1.07 each year. If it falls by 7%, 93% are left, so multiply by 0.93. The percent is always taken from the last number, not from the first one. A half-life is the time in which half of something goes away. Divide the whole time by the half-life to find how many times you halve. To go back to the start, divide by the factors.", "1,000,000 falls by 1% each year: after one year it is 990,000, and after two years **980,100**."),
  cin: I("Interest on interest", "With compound interest, the bank adds the interest to the account, and it earns interest, too. At 7% a year, each year multiplies the money by 1.07, so after t years it is P × 1.07^(t). If interest is added n times a year, each time brings only a part of the yearly rate, but it happens more often: P(1 + r/n)^(nt), with r as a decimal. Simple interest is always taken from the first amount, so it brings less.", "$100,000 at 1% for 2 years: simple interest brings $2,000. Compound interest brings $1,000 and then $1,010, so **$2,010**."),
  egd: I("Read the factor", "In f(t) = a × b^(t), compare b with 1. If b is greater than 1, the value grows, and if b is less than 1, it decays. The difference between b and 1 is the rate as a decimal: move the point two places to get the percent. The factor for two steps is b × b, so to find the rate for one step, look for the number that gives the whole factor when it is multiplied by itself. Never divide the percent by the number of steps.", "A value is multiplied by 1.0201 in 2 steps. 1.01 multiplied by itself gives 1.0201, so the growth is **1%** in each step."),
  dle: I("Two questions: how and where to?", "First ask how the value changes. If the same number is added or taken away in each step, the change is linear. If it is the same percent, the same part or the same factor, the change is exponential. Then ask where it goes: larger values mean growth, and smaller values mean decay. In a table, test the differences and the quotients. In a graph, a straight line is linear. Look at the time, too: a change can take several years.", "1,000 falls to 900, 810 and 729: each value is 90% of the one before it. That is a decay by **10% in each step**."),
  wlw: I("A number or a percent?", "Read the change first. \"300 more each year\" is linear: write start + 300t. \"3% more each year\" is exponential: write start × 1.03^(t). A loss is a minus sign in a linear function, but a factor less than 1 in an exponential one. If two values are given, the words tell you what to do: subtract them for the same number, and divide them for the same percent. If two things grow, write a rule for each and add them.", "A tree is worth 100 dollars and gains 1% each year. After t years, it is worth **100 × 1.01^(t)** dollars."),
  iag: I("Differences and quotients", "In an arithmetic sequence, the difference of two neighboring terms is always the same. In a geometric sequence, the quotient is always the same. It is called the ratio. To find it, divide a term by the one before it. If the signs change from term to term, the ratio is negative. If the terms shrink, it is a fraction. Test more than one step. A sequence can also be neither of the two. In a formula, look at n: as a factor, it adds; as an exponent, it multiplies.", "100, −1,000, 10,000: divide −1,000 by 100. The sequence is **geometric with the ratio −10**."),
  wvg: I("One factor less than the place", "The first term a₁ has no factor yet. The second term has one, the third term has two, and the term at the place n has n − 1 factors r. So aₙ = a₁ × r^(n − 1). Write a negative ratio or a fraction in parentheses. If the first term is missing, go back by dividing by the ratio. If you know two terms three places apart, their quotient is r × r × r. The same sequence can have two formulas, because one factor r can move into the exponent.", "7, 70, 700: the first term is 7, and the ratio is 10. The formula is **aₙ = 7 × 10^(n − 1)**."),
  rcg: I("From one term to the next", "A recursive formula has two parts: the first term a₁, and a rule that makes each term from the one before it. In aₙ = r × aₙ₋₁, the term before is called aₙ₋₁, and r is the ratio. To find r, divide a term by the one before it. Without the first term, the rule fits many sequences, so you always need both parts. If a₁ is missing, go back: divide by the ratio for each step.", "7, 70, 700: the first term is 7, and each term is 10 times the one before it. The formula is **a₁ = 7, aₙ = 10 × aₙ₋₁**."),
  cer: I("The same two numbers", "Both formulas need the first term and the ratio. In aₙ = a₁ × r^(n − 1), they stand in front and as the base. In the recursive formula, they stand in its two parts. If the exponent is only n, put in n = 1 to find the first term: it already has one factor r. To find a far term, the explicit formula is faster, because you need no terms between. If the known term is not the first one, count the steps from its place.", "aₙ = 7 × 10^(n): for n = 1, the term is 70. So the recursive formula is **a₁ = 70, aₙ = 10 × aₙ₋₁**."),
  gsq: I("Steps between the terms", "In a geometric sequence, each step multiplies by the ratio r. From the first to the 10th term, there are only 9 steps. To find a term, multiply the first one by r for each step. To go back, divide. If terms are missing, count the steps between the terms you know: their quotient has one factor r for each step. In a story, ask when the first change happens: does the start have the place 1, or does the first step come before it?", "The first term is 7, and the ratio is 10. The 6th term has 5 factors 10, so it is **700,000**."),
  ma2: I("Move, reflect, stretch", "In f(x) = a × b^(x − h) + k, each number changes the graph of b^(x). k moves it up or down, and the graph then comes close to the line y = k instead of the x-axis. h moves it left or right: x − 3 means 3 to the right, and x + 3 means 3 to the left. At x = h, the exponent is 0, so the height is a + k. If a is negative, the graph is upside down and stays below its level. b^(x + 2) is also b² times b^(x).", "f(x) = −10^(x) + 50 comes close to y = 50 and stays below it. Its y-values are **y < 50**."),
};
const { CH, CU } = makers(QZ, IM);
export const CHAPTERS: GkChapter[] = [
  CH("6.1.1", "cre"), CH("6.1.2", "seqn"), CH("6.1.3", "mrx"), CH("6.1.4", "drx"), CH("6.1.5", "prx"), CH("6.1.6", "sim"),
  CH("6.2.1", "gex"), CH("6.2.2", "wlt"), CH("6.2.3", "mat"), CH("6.2.4", "cle"), CH("6.2.5", "ile"), CH("6.2.6", "wew"),
  CU("6.3.1", "gdw"), CH("6.3.2", "cin"), CH("6.3.3", "egd"), CH("6.3.4", "dle"), CH("6.3.5", "wlw"),
  CH("6.4.1", "iag"), CH("6.4.2", "wvg"), CH("6.4.3", "rcg"), CH("6.4.4", "cer"), CH("6.4.5", "gsq"), CH("6.5.1", "ma2"),
];
// for later Topics: powers and roots as texts, exponential functions with their graphs, geometric sequences
export { iQ, nQ, eB, type Ef, ef, eT, eV, type Gs, gR, gs, gX, pE, rad, wB, wG };
