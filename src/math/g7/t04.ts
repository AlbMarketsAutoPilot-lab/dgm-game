// Math mode M9, Grade 7 Topic 4
// ==== Topic 4: Generate Equivalent Expressions (Common Core 7.EE.A.1, 7.EE.A.2, 7.NS.A.1d, 7.NS.A.2c). Grade 6 Topic 3 evaluates,
// expands, factors and simplifies with positive whole numbers. Topic 4 goes on with numbers with a sign, decimals and fractions:
// values for negative letters, also with two letters; expressions for stories with fixed amounts, percents and two steps; the
// properties with negative numbers, and what is not a property; algebra tiles with zero pairs; like terms with rational
// coefficients; a negative factor, and factoring one out; which expressions are factors; sums and differences of linear
// expressions, also with a missing one; two ways to write the same amount in a story (p + 0.08p = 1.08p). No measurement units.
// Expressions are texts, compared by src/math/g6/expr.ts. Pictures: `amod` and `xbar` (algebra tiles: "−x" and "−1" are red). ====
import { type GkChapter, int, pick, type Rnd, shuffled } from "../gk";
import type { IntroPart, Level } from "../course";
import { abs, alt, cm, D, df, form, fr, gcd, type Gen, I, type K, M, makers, minus, nb, neg, nrm, nv, over, P, plus, pn, type R, type RC, Rn, sg, sq, type TCand, times, tq, two, X, Z, zi } from "./shared";
import { po, pw, same as eqe, type Tm, V } from "../g6/expr";
import { half } from "../g6/t05";
import { type Ex, names, pickQ, Q6, retry, some } from "./t02";

// ---- small helpers: a linear expression is a list of terms [coefficient, letter] ----
const VS = ["x", "n", "a", "k", "m", "t", "y", "p"], LET: [string, string][] = [["x", "y"], ["a", "b"], ["m", "n"], ["p", "q"], ["s", "t"]];
const rr = (c: number | R): R => (typeof c === "number" ? [c, 1] : nrm(c));
export const zn = (r: Rnd, lo: number, hi: number) => zi(r, lo, hi)[0];
/** n different whole numbers from lo to hi */
export const dst = (r: Rnd, n: number, lo: number, hi: number) => some(r, Array.from({ length: hi - lo + 1 }, (_, i) => lo + i), n);
/** like terms put together, the number last */
export const cmb = (l: Tm[]): Tm[] => { const vs = [...new Set(l.map((t) => t[1]))]; return [...vs.filter(Boolean), ...(vs.includes("") ? [""] : [])].map((v): Tm => [plus(...l.filter((t) => t[1] === v).map((t) => rr(t[0]))), v]); };
export const mulT = (k: number | R, l: Tm[]): Tm[] => l.map(([c, v]): Tm => [times(rr(k), rr(c)), v]);
const negT = (l: Tm[]) => mulT(-1, l);
/** the work: "5x − 9x = −4x and 3 − 8 = −5." */
const cwk = (l: Tm[], d: boolean) => { const g = [...new Set(l.map((t) => t[1]))].map((v) => l.filter((t) => t[1] === v)).filter((x) => x.length > 1).map((x) => `${nb(po(x, d))} = ${po(cmb(x), d)}`); return `${g.length > 2 ? `${g.slice(0, -1).join(", ")}, and ${g[g.length - 1]}` : g.join(" and ")}.`; };
/** a question answered by an expression; options with the value of the answer or of another option are left out */
const eqv = (r: Rnd, l: Level, q: string, a: string, c: TCand[], why: string, ex: Ex = {}, more: TCand[] = []) => {
  const out: TCand[] = []; for (const [o, t] of [...shuffled(r, c), ...more]) if (o !== a && !eqe(o, a) && !out.some(([p]) => p === o || eqe(p, o))) out.push([o, t]);
  return out.length < 3 ? undefined : tq(l, q, a, out.slice(0, 3), why, ex);
};
const TM = (v: string) => (v ? `term with ${v}` : "number without a letter");
/** each term of the answer with the wrong sign */
const flips = (a: Tm[], d: boolean): TCand[] => a.map((t, i): TCand => [po(a.map((z, j): Tm => (i === j ? [neg(rr(z[0])), z[1]] : z)), d), `The ${TM(t[1])} has the wrong sign.`]);
/** the slips when like terms are put together */
const cS = (l: Tm[], d: boolean): TCand[] => {
  const a = cmb(l), all = plus(...l.map((t) => rr(t[0]))), v = a[0][1], out: TCand[] = [];
  l.forEach((t, i) => { if (l.filter((z) => z[1] === t[1]).length > 1 && (i || nv(rr(t[0])) < 0)) { const w = nv(rr(t[0])) < 0; out.push([po(cmb(l.map((z, j): Tm => (i === j ? [neg(rr(z[0])), z[1]] : z))), d), w ? `The sign in front belongs to the term: it is ${po([t], d)}.` : `${po([t], d)} is added, not subtracted.`]); } });
  if (a.length > 1) out.push([po([[all, v]], d), a[1][1] ? `Terms with ${v} and terms with ${a[1][1]} are not like terms.` : "A term with a letter and a number are not like terms."]);
  return out;
};
/** the slips of k(…) */
const dS = (k: number | R, l: Tm[], d: boolean): TCand[] => {
  const f = po([[k, ""]], d), a = mulT(k, l), n = l.length - 1, last = po([l[n]], d), out: TCand[] = [[po([a[0], ...l.slice(1)], d), `Every term in the parentheses is multiplied by ${f}, not only the first one.`]];
  out.push([po([...a.slice(0, n), [neg(rr(a[n][0])), a[n][1]]], d), `${nb(`${f} ${X} ${nv(rr(l[n][0])) < 0 ? `(${last})` : last}`)} is ${po([a[n]], d)}. Look at the signs.`]);
  if (nv(rr(k)) < 0) out.push([po(negT(a), d), `The factor is ${f}, not ${po([[neg(rr(k)), ""]], d)}.`]);
  if (!l[n][1]) out.push([po([...a.slice(0, n), [plus(rr(k), rr(l[n][0])), ""]], d), `Multiply ${last} by ${f}, do not add.`]);
  if (l[0][1] && l[n][1] !== l[0][1]) out.push([po([l[0], ...a.slice(1)], d), `The first term is multiplied by ${f} too.`]);
  return out;
};
/** the work of k(…): "−4 × 3x = −12x and −4 × (−7) = 28." */
const dwk = (k: number | R, l: Tm[], d: boolean) => { const f = po([[k, ""]], d), w = l.map((t) => { const s = po([t], d); return `${nb(`${f} ${X} ${s.startsWith(M) ? `(${s})` : s}`)} = ${po(mulT(k, [t]), d)}`; }); return `${w.slice(0, -1).join(", ")}${l.length > 2 ? "," : ""} and ${w[w.length - 1]}.`; };
/** k(…) as text; −1 is only a minus sign */
export const prod = (k: number | R, l: Tm[], d = false) => { const x = rr(k), f = x[0] === -1 && x[1] === 1 ? M : po([[x, ""]], d); return `${f}(${po(l, d)})`; };
const isZ = (l: Tm[]) => l.some((t) => rr(t[0])[0] === 0);
const askEq = (r: Rnd, e: string) => form(r, `Which expression is equivalent to ${nb(e)}?`, `Which expression always has the same value as ${nb(e)}?`);

// ---- values ----
type Vals = Record<string, R>;
const valT = (l: Tm[], w: Vals) => plus(...l.map(([c, v]) => (v ? times(rr(c), w[v]) : rr(c))));
const gv = (w: Vals, k: K) => Object.entries(w).map(([v, x]) => nb(`${v} = ${sg(x, k)}`)).join(" and ");
/** "7 × (−8) − 12 = −56 − 12 = −68." */
const vWhy = (l: Tm[], w: Vals, k: K) => {
  const f = (deep: boolean) => l.map(([c0, v], i) => { const c = rr(c0), n = c[0] < 0, a = abs(c), x = v ? (deep ? times(a, w[v]) : w[v]) : a, one = a[0] === a[1]; if (deep && !i) return sg(n ? neg(x) : x, k); return (i ? (n ? ` ${M} ` : " + ") : n ? M : "") + (!deep && v && !one ? `${sg(a, k)} ${X} ` : "") + (i || (!deep && v && (n || !one)) ? pn(x, k) : sg(x, k)); }).join("");
  const a = f(false), b = f(true); return `${a}${a === b ? "" : ` = ${b}`} = ${sg(valT(l, w), k)}.`;
};
/** the slips of a value: a sign of a letter lost, letters switched, 5x read as 5 + x, a term with the wrong sign */
const vS = (l: Tm[], w: Vals, k: K): RC[] => {
  const ls = Object.keys(w), out: RC[] = [];
  for (const v of ls) if (nv(w[v]) < 0) out.push([valT(l, { ...w, [v]: abs(w[v]) }), `The value of ${v} is ${sg(w[v], k)}, not ${sg(abs(w[v]), k)}.`]);
  if (ls.length > 1) out.push([valT(l, { [ls[0]]: w[ls[1]], [ls[1]]: w[ls[0]] }), `The values of ${ls[0]} and ${ls[1]} are switched.`]);
  const i = l.findIndex((t) => t[1] && Math.abs(nv(rr(t[0]))) !== 1), [c, v] = l[i], a = abs(rr(c)), s: Tm = [plus(a, w[v]), ""];
  out.push([valT(l.map((t, j): Tm => (i === j ? [nv(rr(c)) < 0 ? neg(s[0] as R) : s[0], ""] : t)), w), `${po([[a, v]], k === "d")} means ${sg(a, k)} times ${v}, not ${sg(a, k)} plus ${v}.`]);
  l.forEach((t, j) => { if (j) out.push([valT(l.map((z, h): Tm => (h === j ? [neg(rr(z[0])), z[1]] : z)), w), nv(rr(t[0])) < 0 ? "The last part is subtracted. Look at the signs again.".replace("last", j === l.length - 1 ? "last" : "middle") : `The ${j === l.length - 1 ? "last" : "middle"} part is added, not subtracted.`]); });
  return out;
};
const askV = (r: Rnd, e: string, g: string) => form(r, `What is the value of ${nb(e)} for ${g}?`, `Work out ${nb(e)} for ${g}.`);
const vq = (r: Rnd, l: Level, t: Tm[], w: Vals, k: K = "i", more: RC[] = []) => sq(r, l, askV(r, po(t, k === "d"), gv(w, k)), valT(t, w), [...more, ...vS(t, w, k)], vWhy(t, w, k), k);

// ======================= 4.1.1 values of linear expressions =======================
const evA: Gen = (r, l) => { const v = pick(r, VS), a = int(r, 3, 12), x = -int(r, 3, 12), b = zn(r, 5, 40); return vq(r, l, [[a, v], [b, ""]], { [v]: Rn(x) }, "i", [[Rn(a * (x + b)), "Multiply first, then add or subtract."]]); };
const evB: Gen = (r, l) => { const v = pick(r, VS), a = int(r, 3, 12), x = zn(r, 3, 12), b = zn(r, 6, 40); return vq(r, l, [[b, ""], [-a, v]], { [v]: Rn(x) }, "i", [[Rn((b - a) * x), "Multiply before you subtract."]]); };
const evC: Gen = (r, l) => { const v = pick(r, VS), a = df(r, 1, 5), x = -int(r, 2, 9), b = df(r, 1, 15); return vq(r, l, [[a, v], [b, ""]], { [v]: Rn(x) }, "d"); };
const evD: Gen = (r, l) => { const v = pick(r, VS), n = pick(r, [3, 4, 5, 6, 8]), a = fr(r, [n], 0, 0), x = -int(r, 2, 12), b = fr(r, [n], 1, 6); return vq(r, l, [[a, v], [b, ""]], { [v]: Rn(x) }, "f"); };
const evE: Gen = (r, l) => {
  const v = pick(r, VS), a = zn(r, 2, 9), b = zn(r, 2, 12), c = zn(r, 5, 40), x = zn(r, 2, 12), s = x + b, e = `${prod(a, [[1, v], [b, ""]])} ${c < 0 ? M : "+"} ${Math.abs(c)}`;
  return sq(r, l, askV(r, e, gv({ [v]: Rn(x) }, "i")), Rn(a * s + c), [[Rn(a * x + b + c), `Work out the parentheses first: ${a < 0 ? `${Z(a)} multiplies` : `${a} multiplies`} all of it.`], [Rn(-a * s + c), `The factor in front is ${Z(a)}, not ${Z(-a)}.`], [Rn(a * (x - b) + c), `In the parentheses, ${Math.abs(b)} is ${b < 0 ? "subtracted, not added" : "added, not subtracted"}.`], [Rn(a * (-x + b) + c), `The value of ${v} is ${Z(x)}, not ${Z(-x)}.`], [Rn(a * s - c), `At the end, ${Math.abs(c)} is ${c < 0 ? "subtracted, not added" : "added, not subtracted"}.`]], `${nb(`${Z(x)} ${b < 0 ? M : "+"} ${Math.abs(b)}`)} = ${Z(s)}, then ${nb(`${Z(a)} ${X} ${P(s)}`)} = ${Z(a * s)}, and ${nb(`${Z(a * s)} ${c < 0 ? M : "+"} ${Math.abs(c)}`)} = ${Z(a * s + c)}.`);
};
const evF1: Gen = (r, l) => {
  const v = pick(r, VS), a = zn(r, 3, 12), x = zn(r, 3, 15), b = zn(r, 5, 40), y = a * x + b, t: Tm[] = [[a, v], [b, ""]], w = (z: number) => valT(t, { [v]: Rn(z) })[0];
  const c = [-x, x + 1, x - 1, x + 2, x - 2].map((z): RC => [Rn(z), `For ${nb(`${v} = ${Z(z)}`)} the value is ${Z(w(z))}, not ${Z(y)}.`]);
  if ((y + b) % a === 0) c.push([Rn((y + b) / a), `Then ${Math.abs(b)} is ${b < 0 ? "subtracted" : "added"} on the wrong side. Put it in and check.`]);
  return sq(r, l, form(r, `For which value of ${v} is ${nb(po(t))} equal to ${Z(y)}?`, `The value of ${nb(po(t))} is ${Z(y)}. Which number is ${v}?`), Rn(x), c, vWhy(t, { [v]: Rn(x) }, "i"));
};
const evF2: Gen = (r, l) => {
  const v = pick(r, VS), a = -int(r, 2, 9), b = zn(r, 5, 30), top = half(r), xs = dst(r, 4, 0, 22).map((z) => z - 11).sort((p, q) => (top ? p - q : q - p)), t: Tm[] = [[a, v], [b, ""]], w = (z: number) => Z(a * z + b);
  return tq(l, form(r, `Which value of ${v} gives ${nb(po(t))} the ${top ? "greatest" : "least"} value?`, `For which number ${v} is ${nb(po(t))} the ${top ? "greatest" : "least"}?`), Z(xs[0]), xs.slice(1).map((z): TCand => [Z(z), `For ${nb(`${v} = ${Z(z)}`)} the value is ${w(z)}. Another number gives ${top ? "more" : "less"}.`]), `The factor ${Z(a)} is negative, so the ${top ? "least" : "greatest"} number gives the ${top ? "greatest" : "least"} value: ${w(xs[0])}.`);
};

// ======================= 4.1.2 values with two letters =======================
const tvA: Gen = (r, l) => { const [x, y] = pick(r, LET), [a, b] = dst(r, 2, 2, 9), s = half(r) ? 1 : -1, p = int(r, 2, 11), q = int(r, 2, 11); return p === q ? tvA(r, l) : vq(r, l, [[a, x], [b, y]], { [x]: Rn(-s * p), [y]: Rn(s * q) }); };
const tvB: Gen = (r, l) => { const [x, y] = pick(r, LET), [a, b] = dst(r, 2, 2, 9), [p, q] = dst(r, 2, 2, 11); return vq(r, l, [[a, x], [-b, y]], { [x]: Rn(half(r) ? p : -p), [y]: Rn(-q) }); };
const tvC: Gen = (r, l) => { const [x, y] = pick(r, LET), [p, q] = dst(r, 2, 2, 9); return vq(r, l, [[df(r, 1, 4), x], [df(r, 1, 4, 1, -1), y], [zn(r, 2, 15), ""]], { [x]: Rn(p), [y]: Rn(-q) }, "d"); };
const tvD: Gen = (r, l) => {
  const [x, y] = pick(r, LET), [n, m] = some(r, [2, 3, 4, 5, 6, 8], 2), a = fr(r, [n], 0, 0), b = fr(r, [m], 0, 0), p = zn(r, 1, 5) * n, q = zn(r, 1, 5) * m;
  return p === q || (p > 0 && q > 0) ? tvD(r, l) : vq(r, l, [[a, x], [b, y]], { [x]: Rn(p), [y]: Rn(q) }, "f");
};
const tvE: Gen = (r, l) => {
  const [x, y] = pick(r, LET), a = zn(r, 2, 8), b = int(r, 2, 9), [p, q0] = dst(r, 2, 2, 11), q = -q0, s = p - q, e = `${prod(a, [[1, x], [-1, y]])} + ${b}${y}`;
  return sq(r, l, askV(r, e, gv({ [x]: Rn(p), [y]: Rn(q) }, "i")), Rn(a * s + b * q), [[Rn(a * (p + q) + b * q), `Subtracting ${P(q)} is adding ${q0}.`], [Rn(a * p - q + b * q), `${Z(a)} multiplies all of the parentheses.`], [Rn(a * s - b * q), `The last part, ${nb(`${b} ${X} ${P(q)}`)}, is negative.`], [Rn(a * (q - p) + b * q), `That is ${y} ${M} ${x} in the parentheses.`], [Rn((a + b) * s), `The last part has only ${y}, not the parentheses.`]], `${nb(`${p} ${M} ${P(q)}`)} = ${s}. Then ${nb(`${Z(a)} ${X} ${s} + ${b} ${X} ${P(q)}`)} = ${nb(`${Z(a * s)} + ${P(b * q)}`)} = ${Z(a * s + b * q)}.`);
};
const tvF: Gen = (r, l) => {
  const [x, y] = pick(r, LET), a = int(r, 2, 6), b = int(r, 2, 9), [p, q] = [zn(r, 2, 9), zn(r, 2, 9)]; if (p === q || (p > 0 && q > 0)) return tvF(r, l);
  const A = a * p * q, B = b * p;
  return sq(r, l, askV(r, `${a}${x}${y} ${M} ${b}${x}`, gv({ [x]: Rn(p), [y]: Rn(q) }, "i")), Rn(A - B), [[Rn(-A - B), `${nb(`${a} ${X} ${P(p)} ${X} ${P(q)}`)} is ${Z(A)}, not ${Z(-A)}.`], [Rn(A + B), `Subtract ${nb(`${b} ${X} ${P(p)}`)}: look at the signs.`], [Rn(a * (p + q) - B), `${x}${y} means ${x} times ${y}, not ${x} plus ${y}.`], [Rn(A - b * q), `The second part has ${x}, not ${y}.`], [Rn(A - b), `The second part is ${b} times ${x}, not only ${b}.`], [Rn(A), `Then ${b}${x} is still to be subtracted.`]], `${nb(`${a} ${X} ${P(p)} ${X} ${P(q)}`)} = ${Z(A)} and ${nb(`${b} ${X} ${P(p)}`)} = ${Z(B)}. ${nb(`${Z(A)} ${M} ${P(B)}`)} = ${Z(A - B)}.`);
};

// ======================= 4.1.3 expressions for stories =======================
/** cents as they stand in an expression: 12.50, 45 */
const mf = (c: number) => (c % 100 ? (c / 100).toFixed(2) : String(c / 100));
const dc = (v: number) => sg(Rn(Math.round(v * 1e4), 1e4), "d");
const wvA: Gen = retry((r, l) => {
  const k = 25 * int(r, 9, 79), f = 100 * int(r, 15, 60), [s, v] = pick(r, [[`A gym costs $${mf(f)} to join and then $${mf(k)} per month. Which expression is the cost of m months?`, "m"], [`A phone plan has a fee of $${mf(f)} once and costs $${mf(k)} per month. Which expression is the price of n months?`, "n"], [`A band sells shirts for $${mf(k)} each and has $${mf(f)} already. Which expression is its money after s sales?`, "s"]] as [string, string][]);
  if (k % 100 === 0) return undefined;
  return eqv(r, l, s, `${mf(k)}${v} + ${mf(f)}`, [[`${mf(f)}${v} + ${mf(k)}`, `$${mf(f)} counts only once, and $${mf(k)} counts ${v} times.`], [`${mf(k + f)}${v}`, `$${mf(f)} counts only once, not ${v} times.`], [`${mf(k)}${v} ${M} ${mf(f)}`, `$${mf(f)} is added, not subtracted.`], [`${mf(k)} + ${v} + ${mf(f)}`, `Multiply $${mf(k)} by ${v}, do not add ${v}.`]], `${v} times $${mf(k)} is ${mf(k)}${v}, and $${mf(f)} is added once.`);
});
const wvB: Gen = retry((r, l) => {
  const k = 25 * int(r, 5, 39), f = 1000 * int(r, 3, 9), [s, v] = pick(r, [[`A bus card holds $${mf(f)}. Each ride costs $${mf(k)}. Which expression is the money left after r rides?`, "r"], [`Lea has $${mf(f)} for snacks and spends $${mf(k)} each day. Which expression is the money left after d days?`, "d"], [`A class has $${mf(f)} and buys b balls for $${mf(k)} each. Which expression is the money it keeps?`, "b"]] as [string, string][]);
  if (k % 100 === 0) return undefined;
  return eqv(r, l, s, `${mf(f)} ${M} ${mf(k)}${v}`, [[`${mf(k)}${v} ${M} ${mf(f)}`, "Start with the money there is, and subtract what is spent."], [`${mf(f - k)}${v}`, `Only $${mf(k)} is multiplied by ${v}, not the money at the start.`], [`${mf(f)} + ${mf(k)}${v}`, "The money gets less, so subtract."], [`${mf(f)} ${M} ${mf(k)} ${M} ${v}`, `Multiply $${mf(k)} by ${v}, do not subtract ${v}.`]], `${v} times $${mf(k)} is ${mf(k)}${v}, and that is taken away from $${mf(f)}.`);
});
const wvC: Gen = retry((r, l) => {
  const p = int(r, 6, 65), up = half(r), q = up ? 100 + p : 100 - p, [s, v] = pick(r, up ? [[`Last year a club had c members. Now it has ${p}% more. Which expression is the number of members now?`, "c"], [`A ticket cost t dollars. The price went up by ${p}%. Which expression is the new price?`, "t"]] : [[`A coat costs c dollars. In a sale it is ${p}% off. Which expression is the sale price?`, "c"], [`A lake had f fish. Now it has ${p}% fewer. Which expression is the number of fish now?`, "f"]] as [string, string][]);
  if (p % 10 === 0) return undefined;
  return eqv(r, l, s, `${dc(q / 100)}${v}`, [[`${dc(p / 100)}${v}`, `That is only the ${p}% that ${up ? "is added" : "goes away"}.`], [`${v} ${up ? "+" : M} ${p}`, `${p}% is a part of ${v}, not the number ${p}.`], [`${dc((up ? 100 - p : 100 + p) / 100)}${v}`, up ? "The amount gets greater, so the factor is more than 1." : "The amount gets smaller, so the factor is less than 1."], [`${v} ${up ? "+" : M} ${dc(p / 100)}`, `Take ${p}% of ${v}: that is ${dc(p / 100)}${v}.`]], `100% ${up ? "+" : M} ${p}% = ${q}%, and ${q}% of ${v} is ${dc(q / 100)}${v}.`);
});
const wvD: Gen = retry((r, l) => {
  const [a, b] = [25 * int(r, 30, 70), 25 * int(r, 15, 29)], c = 100 * int(r, 4, 12), [s, x, y] = pick(r, [[`Adults pay $${mf(a)} and children $${mf(b)}. A group with a adults and c children has a coupon for $${mf(c)} off. Which expression is the total?`, "a", "c"], [`Pizzas cost $${mf(a)} and salads $${mf(b)}. Mei orders p pizzas and s salads and gets $${mf(c)} off. Which expression is what she pays?`, "p", "s"]] as [string, string, string][]);
  if (a % 100 === 0 || b % 100 === 0) return undefined; const A = mf(a), B = mf(b), C = mf(c);
  return eqv(r, l, s, `${A}${x} + ${B}${y} ${M} ${C}`, [[`${B}${x} + ${A}${y} ${M} ${C}`, "The two prices are switched."], [`${A}${x} + ${B}${y} + ${C}`, `$${C} off makes the total smaller.`], [`${mf(a + b)}(${x} + ${y}) ${M} ${C}`, "The two prices belong to different numbers."], [`${A}${x} + (${B} ${M} ${C})${y}`, `$${C} is taken off once, from the whole total.`]], `${x} times $${A} and ${y} times $${B}, and then $${C} is taken off once.`);
});
const wvE: Gen = retry((r, l) => {
  const k = int(r, 2, 5), b = int(r, 4, 28), mo = half(r), kt = ["", "", "twice", "3 times", "4 times", "5 times"][k], [s, v] = pick(r, [[`Ana reads p pages on Monday. On Tuesday, Ana reads ${b} pages ${mo ? "more" : "fewer"} than ${kt} as many. Which expression is the number of pages on both days?`, "p"], [`Tao has s stamps. Kai has ${b} stamps ${mo ? "more" : "fewer"} than ${kt} as many. Which expression is the number of stamps they have together?`, "s"]] as [string, string][]), o = mo ? "+" : M, g = mo ? M : "+", w = v === "p" ? "Monday" : "Tao's stamps";
  return eqv(r, l, s, `${k + 1}${v} ${o} ${b}`, [[`${k}${v} ${o} ${b}`, `That is only the second number. ${v === "p" ? w : "Add"} ${v === "p" ? "is missing" : w}.`], [`${k + 1}${v} ${g} ${b}`, `${mo ? "More" : "Fewer"} means that ${b} is ${mo ? "added" : "subtracted"}.`], [`${k + 1}(${v} ${o} ${b})`, `${b} is ${mo ? "added" : "subtracted"} only once.`], [`${2 * k}${v} ${o} ${b}`, `${v} and ${k}${v} make ${k + 1}${v}.`], [`${k}${v} ${o} ${2 * b}`, `${v} and ${k}${v} make ${k + 1}${v}, and ${b} counts once.`]], `The second number is ${k}${v} ${o} ${b}. ${v} + ${k}${v} ${o} ${b} = ${k + 1}${v} ${o} ${b}.`);
});
const wvF: Gen = retry((r, l) => {
  const S = 5 * int(r, 5, 24), k = int(r, 6, 24), n = int(r, 4, 9), b = S - k * n, [N] = names(r, 1), $m = (v: number) => `${v < 0 ? M : ""}$${cm(Math.abs(v))}`; if (b > -4 || b === -S) return undefined;
  const [s, w] = pick(r, [[`${N}'s account holds $${S}. Every week $${k} is taken out, and nothing is paid in. Which expression is the balance after w weeks, and what is it after ${n} weeks?`, "w"], [`A game starts at $${S} of play money, and each turn costs $${k}. Debts are allowed. Which expression is the money after t turns, and how much is it after ${n} turns?`, "t"]] as [string, string][]), t = (e: string, v: number) => `${e} and ${$m(v)}`, good = `${S} ${M} ${k}${w}`;
  return pickQ(r, l, s, t(good, b), [[t(good, -b), `$${S} is less than ${nb(`${n} ${X} $${k}`)}, so the result is negative.`], [t(`${k}${w} ${M} ${S}`, -b), "Start with the money there is, and subtract what goes away."], [t(`${S} + ${k}${w}`, S + k * n), "The money gets less, so subtract."], [t(good, -k * n), `That is only what goes away. Start with $${S}.`], [t(`${S - k > 0 ? S - k : `(${S} ${M} ${k})`}${w}`, (S - k) * n), `Only $${k} is multiplied, not the $${S} at the start.`]], `${nb(`${S} ${M} ${k} ${X} ${n}`)} = ${nb(`${S} ${M} ${k * n}`)} = ${Z(b)}.`);
});

// ======================= 4.2.1 equivalent expressions =======================
const idA: Gen = retry((r, l) => { const v = pick(r, VS), a = -int(r, 2, 12), t: Tm[] = [[1, v], [zn(r, 2, 12), ""]], A = mulT(a, t); return eqv(r, l, askEq(r, prod(a, t)), po(A), dS(a, t, false), dwk(a, t, false)); });
const idB: Gen = retry((r, l) => {
  const v = pick(r, VS), a = int(r, 2, 15), b = -int(r, 2, 25), t: Tm[] = [[a, v], [b, ""]], B = -b; if (a === B) return undefined;
  return eqv(r, l, askEq(r, po(t)), po([[b, ""], [a, v]]), [[`${B} ${M} ${a}${v}`, `Then ${a}${v} is subtracted, and ${B} is not.`], [`${M}${B} ${M} ${a}${v}`, `The sign of ${a}${v} is plus, not minus.`], [`${a}(${v} ${M} ${B})`, `That is ${a}${v} ${M} ${a * B}.`], [`${B} + ${a}${v}`, `The minus sign belongs to ${B} and moves with it.`], [`${B}${v} ${M} ${a}`, "The number and the coefficient are switched."]], `${po(t)} is ${a}${v} + (${M}${B}), and in a sum the order can change.`);
});
const idC: Gen = retry((r, l) => {
  const v = pick(r, VS), [k, n] = pick(r, [[0.5, 2], [0.25, 4], [0.2, 5], [0.1, 10]]), [p, q] = dst(r, 2, 2, 12), up = half(r), b = up ? q * n : -q * n, t: Tm[] = [[p * n, v], [b, ""]], e = `${k}(${po(t)})`, a: Tm[] = [[p, v], [b / n, ""]], w = po(a);
  const ok = [w, po([a[1], a[0]]), `(${po(t)}) ${D} ${n}`, `${k}(${po([t[1], t[0]])})`, `${k} ${X} ${p * n}${v} ${up ? "+" : M} ${k} ${X} ${q * n}`], [bad, why] = pick(r, [[po([a[0], t[1]]), `${po([a[0], t[1]])} multiplies only the first term by ${k}.`], [po([a[0], [-b / n, ""]]), `${po([a[0], [-b / n, ""]])} has the wrong sign: ${w} is right.`], [po([t[0], a[1]]), `${po([t[0], a[1]])} multiplies only the second term by ${k}.`]] as [string, string][]);
  return tq(l, form(r, `Which expression is not equivalent to ${nb(e)}?`, `Three of these are the same as ${nb(e)} for every ${v}. Which one is not?`), bad, some(r, ok, 3).map((o): TCand => [o, `This one is equivalent: it can be written as ${w}.`]), why);
});
const idD: Gen = retry((r, l) => {
  const v = pick(r, VS), n = pick(r, [2, 3, 4, 5, 6, 8]), a = int(r, 2, 11), b = zn(r, 2, 9), t: Tm[] = [[a, v], [b * n, ""]]; if (gcd(a, n) > 1) return undefined; const c: R = [a, n];
  return eqv(r, l, askEq(r, `(${po(t)}) ${D} ${n}`), po([[c, v], [b, ""]]), [[po([[c, v], [b * n, ""]]), `${Math.abs(b * n)} is divided by ${n} too.`], [po([[a, v], [b, ""]]), `${a}${v} is divided by ${n} too.`], [po([[c, v], [-b, ""]]), `${Z(b * n)} divided by ${n} is ${Z(b)}. Look at the sign.`], [po([[[n, a], v], [b, ""]]), `${a} divided by ${n} is ${po([[c, ""]])}, not the other way around.`]], `Divide each term by ${n}: ${nb(`${a}${v} ${D} ${n}`)} = ${po([[c, v]])} and ${nb(`${Z(b * n)} ${D} ${n}`)} = ${Z(b)}.`);
});
const E1 = ["No, other values give different results", "Yes, one equal value is enough", "Yes, the distributive property shows it", "No, they do not look the same"];
const idE: Gen = retry((r, l) => {
  const v = pick(r, VS), yes = half(r), x = zn(r, 2, 6), a = zn(r, 2, 9), b = zn(r, 2, 9); let e: string, f: string, y: number;
  if (yes) { e = prod(a, [[1, v], [b, ""]]); f = po([[a, v], [a * b, ""]]); y = a * (x + b); }
  else { const c = zn(r, 2, 9), d = (a - c) * x + b; if (a === c || !d || d === b || Math.abs(d) > 40) return undefined; e = po([[a, v], [b, ""]]); f = po([[c, v], [d, ""]]); y = a * x + b; }
  const T = ["Try another number: the two results are equal again.", "One equal value is never enough. They must be equal for every number.", "There is no common factor taken out here. Try another number.", "Equivalent expressions can look different."];
  const i = yes ? 2 : 0;
  return tq(l, `For ${nb(`${v} = ${Z(x)}`)}, both ${nb(e)} and ${nb(f)} have the value ${Z(y)}. ${form(r, "Are the two expressions equivalent?", "Does this mean that they are equivalent?")}`, E1[i], shuffled(r, [0, 1, 2, 3].filter((j) => j !== i)).map((j): TCand => [E1[j], T[j]]), yes ? `${nb(e)} = ${nb(f)} for every ${v}.` : `For ${v} = 0 the values are ${sg(V(e, { [v]: [0, 1] }))} and ${sg(V(f, { [v]: [0, 1] }))}.`);
});
const idF: Gen = retry((r, l) => {
  const v = pick(r, VS), a = -int(r, 2, 12), b = int(r, 2, 9), c = zn(r, 2, 14), R0 = po([[a * b, v], [a * c, ""]]), L = `${Z(a)}(${b}${v} + ___)`;
  return sq(r, l, form(r, `Which number makes ${nb(L)} equivalent to ${nb(R0)}?`, `${nb(L)} is the same as ${nb(R0)} for every ${v}. What is the missing number?`), Rn(c), [[Rn(a * c), `${Z(a * c)} is the product. Divide it by ${Z(a)}.`], [Rn(a * c - a), `Divide by ${Z(a)}, do not subtract it.`], [Rn(-a * c), `Divide ${Z(a * c)} by ${Z(a)}.`]], `${nb(`${Z(a)} ${X} ${P(c)}`)} = ${Z(a * c)}.`);
});

// ======================= 4.2.2 properties =======================
const PR = { CA: "Commutative property of addition", AA: "Associative property of addition", CM: "Commutative property of multiplication", AM: "Associative property of multiplication", DP: "Distributive property" };
type PK = keyof typeof PR;
const PK5 = Object.keys(PR) as PK[];
const PW: Record<PK, string> = { CA: "It changes the order of the numbers that are added.", AA: "It changes which numbers are added first.", CM: "It changes the order of the factors.", AM: "It changes which factors are multiplied first.", DP: "It multiplies each term of a sum by the factor." };
const PN: Record<PK, string> = { CA: "This one swaps two numbers that are added.", AA: "This one moves the parentheses in a sum.", CM: "This one swaps two factors.", AM: "This one moves the parentheses in a product.", DP: "This one multiplies each term of a sum." };
const eqP = (r: Rnd, p: PK, v: string): string => {
  const a = -int(r, 2, 15), b = zn(r, 2, 15), s = half(r);
  return p === "CA" ? (s ? `${v} + ${P(a)} = ${Z(a)} + ${v}` : `${Z(a)}${v} + ${P(b)} = ${Z(b)} + (${Z(a)}${v})`) : p === "AA" ? (s ? `(${v} + ${P(a)}) + ${P(b)} = ${v} + (${Z(a)} + ${P(b)})` : `${Z(a)} + (${P(b)} + ${v}) = (${Z(a)} + ${P(b)}) + ${v}`)
    : p === "CM" ? (s ? `${v} ${X} ${P(a)} = ${Z(a)} ${X} ${v}` : `(${v} + ${P(b)}) ${X} ${P(a)} = ${Z(a)} ${X} (${v} + ${P(b)})`) : p === "AM" ? (s ? `${Z(a)} ${X} (${P(b)} ${X} ${v}) = (${Z(a)} ${X} ${P(b)}) ${X} ${v}` : `(${v} ${X} ${P(a)}) ${X} ${P(b)} = ${v} ${X} (${Z(a)} ${X} ${P(b)})`)
      : `${Z(a)} ${X} (${v} + ${P(b)}) = ${Z(a)} ${X} ${v} + (${Z(a)}) ${X} ${P(b)}`;
};
const prA: Gen = (r, l) => { const p = pick(r, PK5), e = eqP(r, p, pick(r, VS)); return tq(l, form(r, `Which property does ${e} show?`, `${e}. Which property is this?`), PR[p], some(r, PK5.filter((z) => z !== p), 3).map((z): TCand => [PR[z], `${{ CA: "Then the numbers of a sum would change places.", AA: "Then only the parentheses in a sum would move.", CM: "Then two factors would change places.", AM: "Then only the parentheses in a product would move.", DP: "Then a factor would multiply each term of a sum." }[z]}`]), PW[p]); };
const prB: Gen = (r, l) => { const p = pick(r, PK5), v = pick(r, VS); return tq(l, form(r, `Which equation is an example of the ${PR[p][0].toLowerCase()}${PR[p].slice(1)}?`, `Find the example of the ${PR[p][0].toLowerCase()}${PR[p].slice(1)}.`), eqP(r, p, v), some(r, PK5.filter((z) => z !== p), 3).map((z): TCand => [eqP(r, z, v), `${PN[z]} It is the ${PR[z][0].toLowerCase()}${PR[z].slice(1)}.`]), PW[p]); };
const prC: Gen = (r, l) => {
  const v = pick(r, VS), a = -int(r, 3, 25), b = int(r, 2, 12), add = half(r), i = int(r, 0, add ? 2 : 1), Z0 = "Opposite numbers add up to 0";
  const st = add ? [`${Z(a)} + (${v} + ${-a}) = ${Z(a)} + (${-a} + ${v})`, `= (${Z(a)} + ${-a}) + ${v}`, `= 0 + ${v}`] : [`(${Z(a)} ${X} ${v}) ${X} ${b} = ${b} ${X} (${Z(a)} ${X} ${v})`, `= (${b} ${X} ${P(a)}) ${X} ${v}`, `= ${Z(a * b)}${v}`];
  const A = add ? [PR.CA, PR.AA, Z0] : [PR.CM, PR.AM], W: Record<string, string> = { [PR.CA]: "In this step no numbers of a sum change places.", [PR.AA]: "In this step no parentheses move in a sum.", [PR.CM]: "In this step no factors change places.", [PR.AM]: "In this step no parentheses move in a product.", [PR.DP]: "No sum is multiplied by a factor here.", [Z0]: "In this step the opposite numbers are not added yet." };
  const right = [add ? `${v} and ${-a} change places.` : "The two factors change places.", "Only the parentheses move.", `${Z(a)} and ${-a} are opposites.`];
  return tq(l, `Step 1: ${st[0]}. Step 2: ${st[1]}. Step 3: ${st[2]}. ${form(r, `Which rule is used in step ${i + 1}?`, `What makes step ${i + 1} right?`)}`, A[i], [...A.filter((_, j) => j !== i), PR.DP, ...(add ? [] : [PR.CA])].slice(0, 3).map((z): TCand => [z, W[z]]), right[i]);
};
const prD: Gen = retry((r, l) => {
  if (half(r)) {
    const [p, q, t] = pick(r, [[25, 4, 10], [125, 8, 100], [2, 5, 1], [5, 20, 10], [25, 40, 100]]), a = Rn(-p, 10), n = int(r, 11, 49), m = half(r) ? n : -n, e = `(${sg(a, "d")} ${X} ${P(m)}) ${X} ${q}`, v = Rn(-t * m); if (n % 10 === 0) return undefined;
    return sq(r, l, form(r, `Change the order to make it easy: what is ${nb(e)}?`, `Which number is ${nb(e)}? Look for two factors that fit together.`), v, [[times(v, [10, 1]), `${nb(`${sg(a, "d")} ${X} ${q}`)} is ${Z(-t)}.`], [times(v, [1, 10]), `${nb(`${sg(a, "d")} ${X} ${q}`)} is ${Z(-t)}.`], [plus(Rn(-t), Rn(m)), `Multiply ${Z(-t)} by ${Z(m)}, do not add.`]], `${nb(`${sg(a, "d")} ${X} ${q}`)} = ${Z(-t)}, and ${nb(`${Z(-t)} ${X} ${P(m)}`)} = ${sg(v)}.`, "d");
  }
  const T = 10 * int(r, 1, 5), a = df(r, 1, T - 1, 1, 1), b = minus(Rn(T), a), m = int(r, 6, 85), v = Rn(m - T), e = `${sg(neg(a), "d")} + ${m} + (${sg(neg(b), "d")})`; if (m === T || m % 10 === 0) return undefined;
  return sq(r, l, form(r, `Change the order to make it easy: what is ${nb(e)}?`, `Which number is ${nb(e)}? Look for two numbers that fit together.`), v, [[Rn(m + T), `The two decimals are negative: together ${Z(-T)}.`], [Rn(-m - T), `${m} is positive.`], [plus(Rn(m), minus(b, a)), "Both decimals are negative, so add them first."], [Rn(m - T + 1), `The two decimals make exactly ${Z(-T)}.`]], `${nb(`${sg(neg(a), "d")} + (${sg(neg(b), "d")})`)} = ${Z(-T)}, and ${nb(`${Z(-T)} + ${m}`)} = ${sg(v)}.`, "d");
});
const prE: Gen = (r, l) => {
  const v = pick(r, VS), [a, b] = dst(r, 2, 2, 12), [bad, why] = pick(r, [[`${v} ${M} ${a} = ${a} ${M} ${v}`, "In a difference the order cannot change."], [`${v} ${D} ${a} = ${a} ${D} ${v}`, "In a quotient the order cannot change."], [`(${v} ${M} ${a}) ${M} ${b} = ${v} ${M} (${a} ${M} ${b})`, "In a difference the parentheses cannot move."], [`${M}${a}(${v} + ${b}) = ${M}${a}${v} + ${b}`, `${b} must be multiplied by ${M}${a} too.`], [`${a} ${M} (${v} + ${b}) = ${a} ${M} ${v} + ${b}`, `${b} is subtracted too.`]] as [string, string][]);
  return tq(l, form(r, `Which equation is not true for every number ${v}?`, `Three equations are always true, whatever ${v} is. Which one is not?`), bad, some(r, PK5, 3).map((z): TCand => [eqP(r, z, v), `This is always true: it is the ${PR[z][0].toLowerCase()}${PR[z].slice(1)}.`]), why);
};
const prF: Gen = retry((r, l) => {
  const v = pick(r, VS), n = pick(r, [2, 3, 4, 5, 6, 8, 9]), k = int(r, 2, 9), s = half(r) ? 1 : -1, a = fr(r, [n], 0, 0, -1), t = -a[0], m = s * n * k, c = -t * k * s, e = `${sg(a)} ${X} (${v} ${X} ${P(m)})`;
  return eqv(r, l, form(r, `Change the order and the parentheses in ${nb(e)}. Which expression do you get?`, `Which expression is the shortest way to write ${nb(e)}?`), po([[c, v]]), [[po([[-c, v]]), `${nb(`${sg(a)} ${X} ${P(m)}`)} is ${Z(c)}. Look at the signs.`], [po([[plus(a, Rn(m)), v]]), "Multiply the two numbers, do not add them."], [po([[a, v], [c, ""]]), "There is no sum here, so each factor counts only once."], [po([[Rn(m), v], [a, ""]]), "Everything here is multiplied, nothing is added."], [po([[c * n, v]]), `Divide by ${n} too.`]], `${nb(`${sg(a)} ${X} ${P(m)}`)} = ${Z(c)}, so it is ${po([[c, v]])}.`);
});

// ======================= 4.3.1 algebra tiles =======================
export const tl = (n: number, t: string) => Array.from({ length: Math.abs(n) }, () => (n < 0 ? M : "") + t);
export const TP = (rows: string[][], ns?: string[]): Ex => ({ pic: { kind: "xbar", rows, ...(ns ? { names: ns } : {}) } });
const L2 = (a: number, b: number): Tm[] => [[a, "x"], [b, ""]];
const tlS = (a: number, b: number): TCand[] => [[po(L2(-a, b)), `${a < 0 ? "The tiles with x are red: they count −x." : "The tiles with x are blue: they count x."}`], [po(L2(a, -b)), `${b < 0 ? "The small tiles that count here are red, so they stand for −1." : "The small tiles that count here are yellow, so they stand for 1."}`]];
const tlM = (a: number, b: number): TCand[] => [[po(L2(-a, -b)), "Both signs are wrong. Red tiles are negative."], [po(L2(b, a)), "The numbers of long and small tiles are switched."], [po([[a + b, "x"]]), "Tiles with x and tiles with 1 cannot be counted together."]];
const tlA: Gen = retry((r, l) => { const a = zn(r, 2, 5), b = a < 0 ? zn(r, 2, 8) : -int(r, 2, 8); return Math.abs(a) === Math.abs(b) ? undefined : eqv(r, l, form(r, "Which expression do these algebra tiles show?", "Count the tiles. Which expression is it?"), po(L2(a, b)), [...tlS(a, b), ...tlM(a, b)], `There are ${Math.abs(a)} tiles with ${po([[a < 0 ? -1 : 1, "x"]])} and ${Math.abs(b)} tiles with ${b < 0 ? "−1" : "1"}.`, TP([tl(a, "x"), tl(b, "1")])); });
const tlB: Gen = retry((r, l) => {
  const a = zn(r, 2, 5), [p, q] = dst(r, 2, 1, 6), b = p - q; if (p + q > 9 || p + q < 5) return undefined;
  return eqv(r, l, form(r, "A 1 and a −1 make 0. Which expression is left?", "Take away every pair of 1 and −1. What is left?"), po(L2(a, b)), [...tlS(a, b), [po(L2(a, p + q)), "A 1 and a −1 make 0, not 2."], [po(L2(a, p)), `The ${q} red tiles with −1 count too.`], [po(L2(a, -q)), `The ${p} yellow tiles with 1 count too.`]], `${p} ${M} ${q} = ${Z(b)}, and the tiles with x are ${po([[a, "x"]])}.`, TP([tl(a, "x"), [...tl(p, "1"), ...tl(-q, "1")]]));
});
/** both kinds of tiles, mixed */
const mix = (r: Rnd) => { for (;;) { const [p, q] = dst(r, 2, 1, 5), [s, t] = dst(r, 2, 1, 6); if (p + q <= 7 && s + t <= 9 && s + t > 4) return { p, q, s, t, a: p - q, b: s - t, rows: [shuffled(r, [...tl(p, "x"), ...tl(-q, "x")]), shuffled(r, [...tl(s, "1"), ...tl(-t, "1")])] }; } };
const tlC: Gen = retry((r, l) => { const { p, q, s, t, a, b, rows } = mix(r); return eqv(r, l, form(r, "Opposite tiles make 0. What is the simplest form?", "Take away all zero pairs. Which expression is left?"), po(L2(a, b)), [...tlS(a, b), [po(L2(p + q, b)), "A tile with x and a tile with −x make 0."], [po(L2(a, s + t)), "A 1 and a −1 make 0, not 2."], [po(L2(-a, -b)), "Both signs are wrong. Red tiles are negative."]], `${nb(po([[p, "x"], [-q, "x"]]))} = ${po([[a, "x"]])} and ${s} ${M} ${t} = ${Z(b)}.`, TP(rows)); });
const tlD: Gen = (r, l) => {
  const { p, q, s, t, a, b, rows } = mix(r), A = Math.abs(a), B = Math.abs(b), pr = Math.min(p, q) + Math.min(s, t);
  return sq(r, l, form(r, "Take away all zero pairs. How many tiles are left?", "x and −x make 0, and so do 1 and −1. How many tiles stay?"), Rn(A + B), [[Rn(p + q + s + t), "Those are all tiles, before the zero pairs are taken away."], [Rn(p + q + s + t - pr), "Every zero pair takes away 2 tiles, not 1."], [Rn(2 * pr), "Those are the tiles that go away."], [Rn(A), "The small tiles that are left count too."], [Rn(B), "The tiles with x that are left count too."]], `The zero pairs are ${pr} ${X} 2 = ${2 * pr} tiles, and ${p + q + s + t} ${M} ${2 * pr} = ${A + B}.`, "i", { pos: true, ex: TP(rows) });
};
const tlE: Gen = retry((r, l) => {
  const a = zn(r, 1, 4), b = zn(r, 1, 5), c = zn(r, 1, 4), d = zn(r, 1, 5); if (a * c > 0 && b * d > 0 || a + c === 0 || b + d === 0) return undefined;
  return eqv(r, l, form(r, "Put the tiles of A and B together. Which sum do you get?", "Add A and B. Which expression is the sum in simplest form?"), po(L2(a + c, b + d)), [[po(L2(a - c, b - d)), "That is A minus B. Add the tiles."], [po(L2(Math.abs(a) + Math.abs(c), b + d)), "Red tiles with −x count as negative."], [po(L2(a + c, Math.abs(b) + Math.abs(d))), "Red tiles with −1 count as negative."], [po(L2(-a - c, -b - d)), "Both signs are wrong. Red tiles are negative."], ...flips(L2(a + c, b + d), false)], `A is ${nb(po(L2(a, b)))} and B is ${nb(po(L2(c, d)))}. ${cwk([...L2(a, b), ...L2(c, d)].sort((x, y) => y[1].length - x[1].length), false)}`, TP([[...tl(a, "x"), ...tl(b, "1")], [...tl(c, "x"), ...tl(d, "1")]], ["A", "B"]));
});
const tlF: Gen = retry((r, l) => {
  const a = zn(r, 1, 5), b = zn(r, 1, 7), c = zn(r, 1, 6), d = zn(r, 1, 9), p = c - a, q = d - b; if (!p || !q || (a * c > 0 && b * d > 0)) return undefined;
  return eqv(r, l, `${form(r, "Which tiles must be added to get", "What is missing here to make")} ${nb(po(L2(c, d)))}?`, po(L2(p, q)), [[po(L2(-p, -q)), "Adding these goes the wrong way: all signs are wrong."], [po(L2(c + a, d + b)), "That adds the two expressions. Look for the difference."], [po(L2(c, d)), "That is the goal. Some tiles are there already."], ...flips(L2(p, q), false)], `The tiles show ${nb(po(L2(a, b)))}. From ${po([[a, "x"]])} to ${po([[c, "x"]])} it is ${po([[p, "x"]])}, and from ${Z(b)} to ${Z(d)} it is ${Z(q)}.`, TP([tl(a, "x"), tl(b, "1")]));
});

// ======================= 4.3.2 simplify with properties =======================
const askS = (r: Rnd, e: string) => form(r, `Simplify ${nb(e)}.`, `Which expression is the simplest form of ${nb(e)}?`);
const spA: Gen = retry((r, l) => {
  const v = pick(r, VS), a = -int(r, 3, 25), c = zn(r, 2, 9), b = zn(r, 3, 25), t: Tm[] = [[c, v], [a + b, ""]]; if (!(a + b) || a + c === 0) return undefined;
  return eqv(r, l, askS(r, `${Z(a)} + (${po([[c, v], [b, ""]])})`), po(t), [[po([[c, v], [-a + b, ""]]), `The first number is ${Z(a)}, not ${-a}.`], [po([[a + c, v], [b, ""]]), `${Z(a)} has no ${v}, so it cannot go to ${po([[c, v]])}.`], [po([[a * c, v], [a * b, ""]]), "There is a plus sign in front of the parentheses, so nothing is multiplied."], [po([[c, v], [a - b, ""]]), `The sign in front belongs to the number: it is ${Z(b)}.`], ...flips(t, false).slice(1)], `Only the numbers belong together: ${nb(`${Z(a)} ${b < 0 ? M : "+"} ${Math.abs(b)}`)} = ${Z(a + b)}.`);
});
const spB: Gen = retry((r, l) => {
  const v = pick(r, VS), a = zn(r, 2, 12), b = zn(r, 2, 12), left = half(r); if (a > 0 && b > 0) return undefined; const bt = po([[b, v]]), e = left ? `${Z(a)} ${X} ${b < 0 ? `(${bt})` : bt}` : `(${bt}) ${X} ${P(a)}`;
  return eqv(r, l, askS(r, e), po([[a * b, v]]), [[po([[-a * b, v]]), a < 0 && b < 0 ? "Two negative factors make a positive product." : "One negative factor makes the product negative."], [po([[a + b, v]]), "Multiply the numbers, do not add them."], [po([[a * b, ""], [1, v]]), `${v} is a factor, it is not added.`], [`${Z(a * b)}${v}²`, `There is only one factor ${v}.`]], `${nb(`${Z(a)} ${X} ${P(b)}`)} = ${Z(a * b)}, and ${v} stays as a factor.`);
});
const spC: Gen = retry((r, l) => {
  const v = pick(r, VS), d = half(r), k = int(r, 2, 9), n = d ? 5 : pick(r, [3, 4, 5, 6, 8]), a: R = d ? pick(r, [[-2, 5], [-1, 2], [-3, 2], [-1, 5], [-5, 2], [-3, 5]] as R[]) : fr(r, [n], 0, 0, -1), b = (half(r) ? 1 : -1) * k * a[1] * (d && a[1] === 2 ? 2 : 1), c = times(a, Rn(b)), A = sg(a, d ? "d" : "f"), bt = po([[b, v]]);
  return eqv(r, l, askS(r, `${A} ${X} ${b < 0 ? `(${bt})` : bt}`), po([[c, v]]), [[po([[neg(c), v]]), b < 0 ? "Two negative factors make a positive product." : "One negative factor makes the product negative."], [po([[plus(a, Rn(b)), v]], d), "Multiply the numbers, do not add them."], [po([[c, ""], [1, v]]), `${v} is a factor, it is not added.`], [po([[times(c, d ? Rn(10) : Rn(a[1])), v]]), d ? "The decimal point is one place too far to the right." : `Divide by ${a[1]} too.`], [po([[over(Rn(b), abs(a)), v]]), "That divides by the first number. Multiply."]].filter(([o]) => !/\/\d{2,}/.test(o)) as TCand[], `${nb(`${A} ${X} ${P(b)}`)} = ${sg(c)}, and ${v} stays as a factor.`);
});
const spD: Gen = retry((r, l) => {
  const v = pick(r, VS), c = df(r, 1, 6), b = df(r, 1, 9), a = df(r, 1, 9, 1, -1), s = plus(a, b), t: Tm[] = [[c, v], [s, ""]]; if (!s[0] || !plus(a, c)[0]) return undefined;
  return eqv(r, l, askS(r, `(${po([[c, v], [b, ""]], true)}) ${M} ${sg(abs(a), "d")}`), po(t, true), [[po([[c, v], [minus(b, a), ""]], true), `${sg(abs(a), "d")} is subtracted, not added.`], [po([[plus(a, c), v], [b, ""]], true), `${sg(abs(a), "d")} has no ${v}, so it goes to the other number.`], [po([[c, v], [neg(s), ""]], true), "The number at the end has the wrong sign."], [po([[c, v], [minus(a, b), ""]], true), `The number in the parentheses is ${sg(b, "d")}.`], [po([[plus(c, s), v]], true), "A term with a letter and a number are not like terms."]], `${nb(`${sg(b, "d")} ${M} ${sg(abs(a), "d")}`)} = ${sg(s, "d")}, and the term with ${v} stays the same.`);
});
const spE: Gen = retry((r, l) => {
  const v = pick(r, VS), n = zn(r, 2, 9), a = zn(r, 2, 9), b = zn(r, 2, 12), t: Tm[] = [[a * n, v], [b * n, ""]], A: Tm[] = [[a, v], [b, ""]]; if (n > 0 && a > 0 && b > 0) return undefined;
  return eqv(r, l, askS(r, `(${po(t)}) ${D} ${P(n)}`), po(A), [[po([[a, v], [b * n, ""]]), `The number ${Z(b * n)} is divided by ${Z(n)} too.`], [po([[a * n, v], [b, ""]]), `The term with ${v} is divided by ${Z(n)} too.`], [po([[-a, v], [-b, ""]]), `Look at the sign of ${Z(n)} again.`], ...flips(A, false)], `${nb(`${Z(a * n)} ${D} ${P(n)}`)} = ${Z(a)} and ${nb(`${Z(b * n)} ${D} ${P(n)}`)} = ${Z(b)}.`);
});
const spF: Gen = retry((r, l) => {
  const v = pick(r, VS), a = zn(r, 2, 20), k = int(r, 2, 8), c = -int(r, 2, 9), b = zn(r, 2, 25), s = a + b, t: Tm[] = [[k * c, v], [s, ""]], B = `${b < 0 ? M : "+"} ${Math.abs(b)}`; if (!s || a + k === 0) return undefined;
  return eqv(r, l, askS(r, `${Z(a)} + ${k} ${X} (${Z(c)}${v}) ${B}`), po(t), [[po([[(a + k) * c, v], [b, ""]]), `Multiply before you add: ${k} multiplies ${Z(c)}${v} first.`], [po([[-k * c, v], [s, ""]]), `${nb(`${k} ${X} (${Z(c)}${v})`)} is negative.`], [po([[k * c, v], [a - b, ""]]), `The last number is ${Z(b)}.`], [po([[k * c + s, v]]), "A term with a letter and a number are not like terms."], [po([[k + c, v], [s, ""]]), `Multiply ${k} and ${Z(c)}, do not add them.`]], `${nb(`${k} ${X} (${Z(c)}${v})`)} = ${po([[k * c, v]])} and ${nb(`${Z(a)} ${B}`)} = ${Z(s)}.`);
});

// ======================= 4.3.3 like terms =======================
const lk = (r: Rnd, l: Level, t: Tm[], d: boolean, q = askS(r, po(t, d))) => { const a = cmb(t); return isZ(a) ? undefined : eqv(r, l, q, po(a, d), cS(t, d), cwk(t, d), {}, flips(a, d)); };
const ctA: Gen = retry((r, l) => { const v = pick(r, VS), a = int(r, 2, 15), c = -int(r, 2, 20), b = zn(r, 2, 20); return lk(r, l, half(r) ? [[a, v], [b, ""], [c, v]] : [[c, v], [b, ""], [a, v]], false); });
const ctB: Gen = retry((r, l) => { const [x, y] = pick(r, LET), z = () => zn(r, 2, 14), t: Tm[] = [[z(), x], [z(), y], [z(), x], [z(), y]]; return t.filter((k) => (k[0] as number) < 0).length < 2 ? undefined : lk(r, l, t, false); });
const ctC: Gen = retry((r, l) => { const v = pick(r, VS); return lk(r, l, [[df(r, 1, 7, 1, 1), v], [zn(r, 2, 12), ""], [df(r, 1, 7, 1, -1), v], [df(r, 1, 9), ""]], true); });
const ctD: Gen = retry((r, l) => { const v = pick(r, VS), [n, m] = pick(r, [[2, 4], [4, 2], [3, 6], [6, 3], [2, 8], [4, 8], [8, 4], [5, 10], [2, 6], [2, 3]]); return lk(r, l, [[fr(r, [n], 0, 0), v], [zn(r, 2, 15), ""], [fr(r, [m], 0, 0), v], [zn(r, 2, 15), ""]], false); });
const ctE: Gen = retry((r, l) => {
  const v = pick(r, VS), a = zn(r, 2, 14), b = zn(r, 2, 14), p = zn(r, 2, 15), q = zn(r, 2, 15); if (!(a + b) || !(p + q)) return undefined; const c = a + b, L = `${po([[a, v], [p, ""]])} + ___${v} ${q < 0 ? M : "+"} ${Math.abs(q)}`, A = po([[c, v], [p + q, ""]]);
  return sq(r, l, form(r, `The simplest form of ${L} is ${nb(A)}. Which number belongs in the blank?`, `${L} = ${nb(A)} is true for every ${v}. What is the missing number?`), Rn(b), [[Rn(c), `${po([[c, v]])} is the result. ${po([[a, v]])} is there already.`], [Rn(c + a), `Look for the way from ${po([[a, v]])} to ${po([[c, v]])}: subtract ${Z(a)}.`], [Rn(a - c), `That is the way from ${po([[c, v]])} back to ${po([[a, v]])}.`], [Rn(p + q), `That is the number without ${v}.`]], `${nb(`${Z(a)} + ${P(b)}`)} = ${Z(c)}, so the missing term is ${po([[b, v]])}.`);
});
const ctF: Gen = retry((r, l) => {
  const v = pick(r, VS), s = zn(r, 2, 8), a = df(r, 1, 9), c = minus(Rn(s), a), p = zn(r, 2, 20), q = zn(r, 2, 20), x = zn(r, 2, 9), t: Tm[] = [[a, v], [p, ""], [c, v], [q, ""]], S1 = p + q, y = s * x + S1; if (!S1 || Math.abs(nv(c)) < 1) return undefined;
  return sq(r, l, form(r, `Simplify ${po(t, true)} first. What is its value for ${gv({ [v]: Rn(x) }, "i")}?`, `What is ${po(t, true)} for ${gv({ [v]: Rn(x) }, "i")}? Combine like terms first.`), Rn(y), [[Rn(-s * x + S1), `${nb(`${Z(s)} ${X} ${P(x)}`)} is ${Z(s * x)}. Look at the signs.`], [Rn(s * x + p - q), `The last number is ${Z(q)}.`], [Rn((s + S1) * x), `${po([[s, v]])} and ${Z(S1)} are not like terms.`], [Rn(s + x + S1), `${po([[s, v]])} means ${Z(s)} times ${v}.`]], `It is ${nb(po(cmb(t), true))}. ${vWhy(cmb(t), { [v]: Rn(x) }, "i")}`);
});

// ======================= 4.4.1 area models: multiply =======================
const am = (side: string, tops: string[], parts: string[] = tops.map(() => "")): Ex => ({ pic: { kind: "amod", side, tops, parts } });
const tx = (t: Tm, d = false) => po([t], d), txs = (l: Tm[], d = false) => l.map((t) => tx(t, d));
const amQ = (r: Rnd, l: Level, q: string, k: number | R, t: Tm[], d = false) => { const f = po([[k, ""]], d); return eqv(r, l, q, po(mulT(k, t), d), dS(k, t, d), dwk(k, t, d), am(f, txs(t, d)), flips(mulT(k, t), d)); };
const askA = (r: Rnd) => form(r, "Multiply the side by each top. Which sum do you get?", "Every part is side × top. Which expression is the whole?");
const amA: Gen = retry((r, l) => { const v = pick(r, VS); return amQ(r, l, askA(r), int(r, 3, 12), [[int(r, 2, 9), v], [-int(r, 2, 12), ""]]); });
const amB: Gen = retry((r, l) => {
  const v = pick(r, VS), d = half(r), k: R = d ? pick(r, [[1, 2], [1, 4], [1, 5], [3, 2], [5, 2]] as R[]) : pick(r, [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5]] as R[]), [p, q] = dst(r, 2, 2, 9), m = k[1] * (d && k[1] === 2 && k[0] > 1 ? 2 : 1);
  return amQ(r, l, askA(r), k, [[p * m, v], [zn(r, q, q) * m, ""]], d);
});
const amC: Gen = retry((r, l) => {
  const v = pick(r, VS), a = -int(r, 2, 12), t: Tm[] = [[zn(r, 2, 9), v], [zn(r, 2, 12), ""]], i = int(r, 0, 1), A = mulT(a, t), f = Z(a), s = tx(t[i]), c = t[i][0] as number, w = i ? "" : v;
  return eqv(r, l, form(r, "Which term belongs in the part with the question mark?", "Every part is side × top. Which part is missing?"), tx(A[i]), [[tx([-a * c, w]), `${nb(`${f} ${X} ${P(c)}`)} is ${Z(a * c)}. Look at the signs.`], [tx([a + c || 1, w]), "Multiply the side by the top, do not add them."], [s, "That is the top, not the part."], [i ? tx([a * c, v]) : tx([a * c, ""]), i ? `The top of this part has no ${v}.` : `The letter ${v} is missing.`]], `${nb(`${f} ${X} ${s.startsWith(M) ? `(${s})` : s}`)} = ${tx(A[i])}.`, am(f, txs(t), A.map((z, j) => (i === j ? "?" : tx(z)))));
});
const amD: Gen = retry((r, l) => {
  const v = pick(r, VS), a = zn(r, 2, 9), b = int(r, 2, 9), c = zn(r, 2, 12), t: Tm[] = [[b, v], [c, ""]]; if (a > 0 && c > 0) return undefined;
  return eqv(r, l, form(r, "Which multiplication does this area model stand for?", "Which product belongs to this area model?"), prod(a, t), [[prod(-a, t), `The side is ${Z(a)}, not ${Z(-a)}.`], [prod(a, [[b, v], [-c, ""]]), `The second top is ${Z(c)}.`], [prod(b, [[a, v], [c, ""]]), `The side on the left is ${Z(a)}.`], [prod(a, [[a * b, v], [a * c, ""]]), "Those are the parts. The tops belong in the parentheses."], [prod(a, [[c, v], [b, ""]]), `The letter ${v} belongs to the first top.`]], `The side ${Z(a)} multiplies the tops ${b}${v} and ${Z(c)}.`, am(Z(a), txs(t), txs(mulT(a, t))));
});
const amE: Gen = retry((r, l) => { const [x, y] = pick(r, LET), d = half(r), m = d ? 2 : 1, t: Tm[] = [[zn(r, 2, 8) * m, x], [zn(r, 2, 8) * m, y], [zn(r, 2, 9) * m, ""]]; return t.every((z) => (z[0] as number) > 0) ? undefined : amQ(r, l, form(r, "This model has three parts. Which sum do they make?", "Multiply all three tops by the side. What do you get?"), d ? pick(r, [[-1, 2], [-3, 2]] as R[]) : -int(r, 2, 7), t, d); });
const amF: Gen = retry((r, l) => {
  const v = pick(r, VS), a = -int(r, 2, 12), t: Tm[] = [[zn(r, 2, 9), v], [zn(r, 2, 12), ""]], i = int(r, 0, 1), A = mulT(a, t), c = t[i][0] as number, w = i ? "" : v, sl = half(r), bad = sl ? tx([-a * c, w]) : tx([a + c, w]); if (!(a + c) || a + c === a * c) return undefined;
  return eqv(r, l, form(r, "One part is wrong. What must stand there?", "Find the mistake inside. Which term is right there?"), tx(A[i]), [[bad, "This one stands there now, and it is the wrong one."], [sl ? tx([a + c, w]) : tx([-a * c, w]), sl ? "Multiply the side by the top, do not add them." : `Look at the signs of ${Z(a)} and ${Z(c)}.`], [tx(A[1 - i]), "This part is right already."], [tx(t[i]), "That is the top, not the part."]], `${nb(`${Z(a)} ${X} ${c < 0 ? `(${tx(t[i])})` : tx(t[i])}`)} = ${tx(A[i])}, not ${bad}.`, am(Z(a), txs(t), A.map((z, j) => (i === j ? bad : tx(z)))));
});

// ======================= 4.4.2 the distributive property =======================
const askX = (r: Rnd, e: string) => form(r, `Expand ${nb(e)}.`, `Multiply out ${nb(e)}. Which expression is it?`);
const dq = (r: Rnd, l: Level, k: number | R, t: Tm[], d = false, e = prod(k, t, d)) => eqv(r, l, askX(r, e), po(mulT(k, t), d), dS(k, t, d), dwk(k, t, d), {}, flips(mulT(k, t), d));
const dpA: Gen = retry((r, l) => { const v = pick(r, VS), a = -int(r, 2, 12); return dq(r, l, a, [[int(r, 2, 9), v], [zn(r, 2, 12), ""]]); });
const dpB: Gen = retry((r, l) => { const v = pick(r, VS), a = zn(r, 2, 9), t: Tm[] = [[int(r, 2, 15), ""], [-int(r, 2, 9), v]]; return dq(r, l, a, t, false, `(${po(t)}) ${X} ${P(a)}`); });
const dpC: Gen = retry((r, l) => {
  const [x, y] = pick(r, LET), t: Tm[] = [[zn(r, 2, 15), x], [zn(r, 2, 15), y], [zn(r, 2, 20), ""]], a = negT(t); if (t.every((z) => (z[0] as number) > 0)) return undefined;
  return eqv(r, l, askX(r, prod(-1, t)), po(a), [[po([a[0], t[1], t[2]]), "The minus sign changes every sign, not only the first one."], [po([a[0], a[1], t[2]]), "The last sign changes too."], [po([t[0], a[1], a[2]]), "The first sign changes too."], [po(t), "The minus sign in front changes every sign."]], `The minus sign means times ${M}1, so every sign changes.`);
});
const dpD: Gen = retry((r, l) => {
  const [x, y] = pick(r, LET), d = half(r), k: R = d ? pick(r, [[-1, 2], [-1, 5], [2, 5], [-3, 5], [-1, 4], [6, 5]] as R[]) : fr(r, [3, 4, 5, 6, 8], 0, 0), [p, q] = dst(r, 2, 2, 9), t: Tm[] = [[p * k[1], x], [(half(r) ? 1 : -1) * q * k[1], half(r) ? y : ""]];
  return k[0] > 0 && (t[1][0] as number) > 0 ? undefined : dq(r, l, k, t, d);
});
const dpE: Gen = retry((r, l) => { const [x, y] = pick(r, LET), d = half(r), k: R | number = d ? df(r, 1, 2, 1, -1) : -int(r, 3, 12), z = () => zn(r, 2, 12), t: Tm[] = [[z(), x], [z(), y], [z(), ""]]; return t.every((q) => (q[0] as number) > 0) ? undefined : dq(r, l, k, t, d); });
const dpF: Gen = retry((r, l) => {
  const v = pick(r, VS), a = zn(r, 2, 12), b = int(r, 2, 9), c = zn(r, 2, 12), A = po([[a * b, v], [a * c, ""]]), t = nb(po([[b, v], [c, ""]])); if (a > 0 && c > 0) return undefined;
  return sq(r, l, form(r, `Which number multiplied by (${t}) gives ${nb(A)}?`, `___(${t}) = ${nb(A)} is true for every ${v}. Which number is missing?`), Rn(a), [[Rn(a * b - b), `Divide ${Z(a * b)} by ${b}, do not subtract.`], [Rn(a * c), "That is a term of the result, not the factor."], [Rn(a * b), "That is a coefficient of the result, not the factor."], [Rn(a + 1), `${nb(`${Z(a + 1)} ${X} ${b}`)} is ${Z((a + 1) * b)}, not ${Z(a * b)}.`], [Rn(a - 1), `${nb(`${Z(a - 1)} ${X} ${b}`)} is ${Z((a - 1) * b)}, not ${Z(a * b)}.`]], `${nb(`${Z(a)} ${X} ${b}`)} = ${Z(a * b)} and ${nb(`${Z(a)} ${X} ${P(c)}`)} = ${Z(a * c)}.`);
});

// ======================= 4.5.1 area models: factor =======================
const cop = (r: Rnd, lo: number, hi: number): [number, number] => { for (;;) { const [a, b] = dst(r, 2, lo, hi); if (gcd(a, b) === 1) return [a, b]; } };
const divs = (n: number) => Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0);
/** the slips of g(…) from a sum */
const fS = (g: number | R, t: Tm[], d = false): TCand[] => {
  const n = t.length - 1, A = mulT(g, t), out: TCand[] = [[prod(g, [...t.slice(0, n), A[n]], d), `The last term is divided by ${po([[g, ""]], d)} too.`], [prod(g, [...t.slice(0, n), [neg(rr(t[n][0])), t[n][1]]], d), `${po([[g, ""]], d)} times the last term must give ${tx(A[n], d)}.`], [prod(g, [A[0], ...t.slice(1)], d), `The first term is divided by ${po([[g, ""]], d)} too.`]];
  if (nv(rr(g)) < 0) out.push([prod(neg(rr(g)), t, d), `The factor is ${po([[g, ""]], d)}, so the signs would all be wrong.`]);
  return out;
};
const fwk = (g: number | R, t: Tm[], d = false) => `Check: ${dwk(g, t, d)}`;
const afA: Gen = retry((r, l) => {
  const v = pick(r, VS), a = int(r, 3, 12), t: Tm[] = [[int(r, 2, 9), v], [-int(r, 2, 12), ""]], i = int(r, 0, 1), c = t[i][0] as number, w = i ? "" : v, A = mulT(a, t);
  return eqv(r, l, form(r, "Every part is side × top. Which top is missing?", "Divide the part by the side. Which top belongs there?"), tx(t[i]), [[tx(A[i]), "That is the part. Divide it by the side."], [tx([-c, w]), `Look at the sign of the part: ${a} times the top gives ${tx(A[i])}.`], [tx([a * c - a, w]), "Divide the part by the side, do not subtract."], [i ? tx([c, v]) : tx([c, ""]), i ? `This part has no ${v}.` : `The letter ${v} is missing.`]], `${nb(`${tx(A[i])} ${D} ${a}`)} = ${tx(t[i])}.`, am(String(a), t.map((z, j) => (i === j ? "?" : tx(z))), txs(A)));
});
const afB: Gen = (r, l) => {
  const v = pick(r, VS), a = zn(r, 2, 12), b = int(r, 2, 9), c = zn(r, 2, 12), t: Tm[] = [[b, v], [c, ""]];
  return a > 0 && c > 0 ? afB(r, l) : sq(r, l, form(r, "Every part is side × top. Which number is the side?", "The tops and the parts are known. What is the side?"), Rn(a), [[Rn(a * c - c), "Divide a part by its top, do not subtract."], [Rn(c), "That is a top, not the side."], [Rn(a * c), "That is a part, not the side."], [Rn(a + 1), `${nb(`${Z(a + 1)} ${X} ${b}${v}`)} would be ${tx([(a + 1) * b, v])}.`], [Rn(a - 1), `${nb(`${Z(a - 1)} ${X} ${b}${v}`)} would be ${tx([(a - 1) * b, v])}.`]], `${dwk(a, t, false)}`, "i", { ex: am("?", txs(t), txs(mulT(a, t))) });
};
/** the greatest common factor taken out: products of the same value with a smaller factor are wrong, too */
const gq = (r: Rnd, l: Level, q: string, g: number, t: Tm[], ex: Ex = {}) => {
  const a = prod(g, t), s = divs(g).filter((d) => d > 1 && d < g), d = s.length ? pick(r, s) : 0;
  const o: TCand[] = [...(d ? [[prod(d, mulT(g / d, t)), `The value is right, but ${d} is not the greatest common factor.`] as TCand] : []), ...shuffled(r, fS(g, t)), [prod(g, t.map(([c], i): Tm => [c, i ? t[i][1] : ""])), "The letter of the first term is lost."]];
  return tq(l, q, a, o.filter(([z], i) => z !== a && o.findIndex((y) => y[0] === z) === i).slice(0, 3), fwk(g, t), ex);
};
const afC: Gen = (r, l) => { const v = pick(r, VS), g = pick(r, [4, 6, 8, 9, 10, 12, 14, 15, 16, 18]), [a, b] = cop(r, 2, 9), t: Tm[] = [[a, v], [-b, ""]]; return gq(r, l, form(r, "Factor: the side is the greatest common factor.", "Take out the greatest common factor. Which product fits?"), g, t, am("?", ["?", "?"], txs(mulT(g, t)))); };
const afD: Gen = retry((r, l) => { const v = pick(r, VS), a = -int(r, 2, 12), [p, q] = cop(r, 2, 11), t: Tm[] = [[p, v], [zn(r, q, q), ""]]; return eqv(r, l, form(r, "The side is negative. Which product do the two parts make?", "Find the tops. Which product is the sum of the parts?"), prod(a, t), fS(a, t), fwk(a, t), am(Z(a), ["?", "?"], txs(mulT(a, t)))); });
const afE: Gen = retry((r, l) => { const v = pick(r, VS), d = half(r), k: R = d ? pick(r, [[1, 2], [3, 2], [1, 5], [2, 5], [1, 4]] as R[]) : pick(r, [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5]] as R[]), [p, q] = cop(r, 1, 9), t: Tm[] = [[p, v], [zn(r, q, q), ""]]; return eqv(r, l, form(r, `The side is ${d ? "a decimal" : "a fraction"}. Which product is the whole?`, `Take out ${po([[k, ""]], d)} from both parts. What do you get?`), prod(k, t, d), fS(k, t, d), fwk(k, t, d), am(po([[k, ""]], d), ["?", "?"], txs(mulT(k, t), d)), [[prod(k, [t[0], [times(k, rr(mulT(k, t)[1][0])), ""]], d), "Divide the last part by the side, do not multiply it."]]); });
const afF: Gen = retry((r, l) => {
  const [x, y] = pick(r, LET), a = -int(r, 2, 9), t: Tm[] = [[zn(r, 2, 9), x], [zn(r, 2, 9), y], [zn(r, 2, 12), ""]], A = mulT(a, t);
  return eqv(r, l, form(r, "Divide each part by the side. What do the three tops make?", "Which expression belongs at the top, over all three parts?"), po(t), [[po(negT(t)), `The side is negative: ${nb(`${tx(A[0])} ${D} (${Z(a)})`)} = ${tx(t[0])}.`], [po([t[0], t[1], A[2]]), "The last part is divided by the side too."], [po([t[0], t[1], [neg(rr(t[2][0])), ""]]), `${nb(`${tx(A[2])} ${D} (${Z(a)})`)} is ${tx(t[2])}.`], [po([t[0], [neg(rr(t[1][0])), y], t[2]]), `${nb(`${tx(A[1])} ${D} (${Z(a)})`)} is ${tx(t[1])}.`]], `${A.map((z, i) => `${nb(`${tx(z)} ${D} (${Z(a)})`)} = ${tx(t[i])}`).join(", ")}.`, am(Z(a), ["?", "?", "?"], txs(A)));
});

// ======================= 4.5.2 factors of linear expressions =======================
const flA: Gen = (r, l) => { const v = pick(r, VS), g = int(r, 6, 24), [a, b] = cop(r, 2, 9), t: Tm[] = [[a, v], [-b, ""]], e = nb(po(mulT(g, t))); return gq(r, l, form(r, `Factor ${e}. Use the greatest common factor.`, `Take the greatest common factor out of ${e}. What do you get?`), g, t); };
const flB: Gen = retry((r, l) => {
  const v = pick(r, VS), g = zn(r, 3, 12), [a, b0] = cop(r, 2, 9), b = half(r) ? b0 : -b0, t: Tm[] = [[a, v], [b, ""]], [p, q] = [g * a, g * b], T = (x: number, y: number) => po([[x, v], [y, ""]]);
  const c = ([[a, -b, `${Z(g)} times that has the wrong sign at the end.`], [a, q, "Only the first term was divided."], [p, b, "Only the second term was divided."], [b0, a * Math.sign(b), "The two numbers are switched."], [1, b, `No integer times ${nb(T(1, b))} gives both terms.`], [a + 1, b, `No integer times ${nb(T(a + 1, b))} gives both terms.`]] as [number, number, string][]).filter(([x, y]) => x * b !== a * y).map(([x, y, s]): TCand => [T(x, y), s]);
  return eqv(r, l, form(r, `Which expression is a factor of ${nb(po(mulT(g, t)))}?`, `${nb(po(mulT(g, t)))} is a whole number times one of these. Which one?`.replace("a whole number", "an integer")), T(a, b), c, `${nb(po(mulT(g, t)))} = ${prod(g, t)}.`);
});
const flC: Gen = retry((r, l) => { const v = pick(r, VS), a = -int(r, 2, 15), [p, q] = cop(r, 2, 11), t: Tm[] = [[p, v], [zn(r, q, q), ""]], e = nb(po(mulT(a, t))); return eqv(r, l, form(r, `Factor out ${Z(a)} from ${e}.`, `Write ${e} as a product with the factor ${Z(a)}.`), prod(a, t), fS(a, t), fwk(a, t)); });
const flD: Gen = retry((r, l) => { const v = pick(r, VS), k = fr(r, [2, 3, 4, 5, 6, 8], 0, 0), [p, q] = cop(r, 1, 12), t: Tm[] = [[p, v], [zn(r, q, q), ""]], e = nb(po(mulT(k, t))), f = sg(k); return eqv(r, l, form(r, `Factor out ${f} from ${e}.`, `Write ${e} as a product with the factor ${f}.`), prod(k, t), fS(k, t), fwk(k, t), {}, [[prod(k, [t[0], [rr(mulT(k, mulT(k, [t[1]]))[0][0]), ""]]), `Divide the last term by ${f}, do not multiply it.`]]); });
const g3 = (r: Rnd): [number, number, number] => { for (;;) { const a = int(r, 2, 9), b = zn(r, 2, 9), c = zn(r, 2, 9); if (gcd(gcd(a, Math.abs(b)), Math.abs(c)) === 1 && (b < 0 || c < 0)) return [a, b, c]; } };
const flE: Gen = (r, l) => { const [x, y] = pick(r, LET), g = pick(r, [4, 6, 8, 9, 10, 12, 14, 15]), [a, b, c] = g3(r), t: Tm[] = [[a, x], [b, y], [c, ""]], e = po(mulT(g, t)); return gq(r, l, form(r, `Factor ${e}. Take out the greatest common factor.`, `Which product has the greatest common factor of ${e} in front?`), g, t); };
const flF: Gen = (r, l) => {
  const [x, y] = pick(r, LET), g = pick(r, [12, 16, 18, 20, 24, 28, 30, 36]), [a, b0] = cop(r, 2, 9), b = half(r) ? b0 : -b0, t: Tm[] = [[a, x], [b, y]], e = nb(po(mulT(g, t)));
  return tq(l, form(r, `Which way to write ${e} is factored completely?`, `All four products are equal to ${e}. Which one cannot be factored any more?`), prod(g, t), some(r, divs(g).filter((d) => d > 1 && d < g), 3).map((d): TCand => [prod(d, mulT(g / d, t)), `The terms in the parentheses still have the common factor ${g / d}.`]), `${a} and ${b0} have no common factor but 1.`);
};

// ======================= 4.5.3 greatest common factor =======================
/** a number with a property: only real mistakes, as another near number could have the property, too */
const pickN = (r: Rnd, l: Level, q: string, v: number, c: [number, string][], why: string) => {
  const o = shuffled(r, c).filter(([x], i, a) => x !== v && a.findIndex((y) => y[0] === x) === i), L = o.filter(([x]) => x < v), H = o.filter(([x]) => x > v); if (o.length < 3) return undefined;
  const low = Math.max(3 - H.length, Math.min(L.length, int(r, 0, 3))); return tq(l, q, String(v), [...L.slice(0, low), ...H.slice(0, 3 - low)].map(([x, t]): TCand => [String(x), t]), why);
};
const gfC0 = (g: number, L: number[]): RC[] => [...divs(g).filter((d) => d > 1 && d < g).slice(-3).map((d): RC => [Rn(d), `${d} is a common factor, but not the greatest one.`]), [Rn(2 * g), `${2 * g} does not go into ${L.find((x) => x % (2 * g))}.`], [Rn(3 * g), `${3 * g} does not go into ${L.find((x) => x % (3 * g))}.`], ...[g - 2, g + 2, g + 3].map((d): RC => [Rn(d), `${d} does not go into ${L.find((x) => x % d)}.`])].filter(([, t]) => !(t as string).includes("undefined")) as RC[];
const gfA: Gen = (r, l) => { const g = pick(r, [18, 20, 21, 22, 24, 26, 27, 28, 30, 32, 33, 34, 35, 36]), [a, b] = cop(r, 5, 13), L = [g * a, g * b]; if (Math.max(...L) < 220) return gfA(r, l); return sq(r, l, form(r, `What is the greatest common factor of ${L[0]} and ${L[1]}?`, `Which is the greatest number that goes into both ${L[0]} and ${L[1]}?`), Rn(g), gfC0(g, L), `${L[0]} = ${g} ${X} ${a} and ${L[1]} = ${g} ${X} ${b}, and ${a} and ${b} have no common factor but 1.`, "i", { pos: true }); };
const gfB: Gen = (r, l) => { const g = int(r, 12, 24), [a, b, c] = dst(r, 3, 2, 9); if (gcd(gcd(a, b), c) > 1) return gfB(r, l); const L = [g * a, g * b, g * c], h = gcd(L[0], L[1]); return sq(r, l, form(r, `What is the greatest common factor of ${L[0]}, ${L[1]}, and ${L[2]}?`, `Find the greatest number that goes into ${L[0]}, ${L[1]}, and ${L[2]}.`), Rn(g), [...(h > g ? [[Rn(h), `${h} does not go into ${L[2]}.`] as RC] : []), ...gfC0(g, L)], `${L[0]} = ${g} ${X} ${a}, ${L[1]} = ${g} ${X} ${b}, and ${L[2]} = ${g} ${X} ${c}.`, "i", { pos: true }); };
const mono = (c: number, i: number, j: number, [x, y]: [string, string]) => `${c === 1 && i + j ? "" : c}${i ? (i > 1 ? pw(x, i) : x) : ""}${j ? (j > 1 ? pw(y, j) : y) : ""}`;
const gcfM = (r: Rnd, l: Level, L: [string, string], g: number, a: number, b: number, [i, j]: number[], [p, q]: number[]) => {
  const x = Math.min(i, p), y = Math.min(j, q), A = mono(g * a, i, j, L), B = mono(g * b, p, q, L), ans = mono(g, x, y, L), d = divs(g).filter((z) => z > 1 && z < g).pop()!, X1 = Math.max(i, p), Y1 = Math.max(j, q);
  return pickQ(r, l, form(r, `What is the greatest common factor of ${A} and ${B}?`, `Which term is the greatest common factor of ${A} and ${B}?`), ans, [[mono(d, x, y, L), `${g} goes into ${g * a} and ${g * b} too, and it is greater than ${d}.`], [mono(g, X1, Y1, L), "A letter can be there only as often as in both terms."], [mono(g, 0, 0, L), "Both terms have a letter in common too."], [mono(g * a * b, X1, Y1, L), "That is a common multiple, not a common factor."], ...(x + y > 1 ? [[mono(g, x, 0, L), `Both terms have ${L[1]} too.`], [mono(g, 0, y, L), `Both terms have ${L[0]} too.`]] as TCand[] : [])], `The greatest common factor of ${g * a} and ${g * b} is ${g}, and both terms have ${mono(1, x, y, L)}.`);
};
const gfC: Gen = retry((r, l) => { const [a, b] = cop(r, 2, 9), s = half(r), k = half(r) ? [1, 1] : [2, 0]; return gcfM(r, l, pick(r, LET), pick(r, [6, 8, 9, 12, 14, 15, 16, 18]), a, b, s ? [1, 0] : k, s ? k : [1, 0]); });
const gfD: Gen = retry((r, l) => { const [a, b] = cop(r, 2, 9), [u, w] = pick(r, [[[2, 1], [1, 2]], [[2, 1], [1, 1]], [[1, 1], [1, 2]], [[2, 2], [2, 1]], [[3, 1], [1, 2]]]); return gcfM(r, l, pick(r, LET), pick(r, [6, 8, 9, 12, 14, 15, 16, 18]), a, b, u, w); });
const gfE: Gen = retry((r, l) => {
  const g = pick(r, [12, 14, 15, 16, 18, 20, 21, 24]), a = int(r, 8, 15), N = g * a, lo = g * int(r, 7, 14), ok = (n: number) => gcd(N, n) === g, all = Array.from({ length: 5 * g }, (_, i) => lo + i).filter((n) => n !== N && gcd(N, n) > 1), good = all.filter(ok), bad = all.filter((n) => !ok(n)); if (N < 160 || !good.length || bad.length < 3) return undefined;
  const v = pick(r, good), o = [...bad.filter((n) => n % g === 0), ...some(r, bad.filter((n) => n % g), 5)];
  return pickN(r, l, form(r, `The greatest common factor of ${N} and n is ${g}. Which number can n be?`, `Which number has the greatest common factor ${g} with ${N}?`), v, o.map((n) => [n, `The greatest common factor of ${N} and ${n} is ${gcd(N, n)}.`]), `${N} = ${g} ${X} ${a} and ${v} = ${g} ${X} ${v / g}, and ${a} and ${v / g} have no common factor but 1.`);
});
const gfF: Gen = (r, l) => {
  const g = pick(r, [12, 14, 15, 16, 18, 21, 24]), [a, b, c] = dst(r, 3, 2, 11); if (gcd(gcd(a, b), c) > 1) return gfF(r, l);
  const [t, u, w, box, who] = pick(r, [["pens", "books", "rulers", "bag", "A school packs"], ["apples", "nuts", "cookies", "box", "A baker packs"], ["roses", "tulips", "lilies", "bunch", "A florist uses"]]), d = divs(g).filter((z) => z > 1 && z < g).pop()!;
  return sq(r, l, `${who} ${g * a} ${t}, ${g * b} ${u}, and ${g * c} ${w}. Every ${box} gets the same, nothing is left, and there are as many ${box === "bunch" ? "bunches" : box === "box" ? "boxes" : "bags"} as possible. ${form(r, `How many ${t} are in one ${box}?`, `How many ${t} does each ${box} get?`)}`, Rn(a), [[Rn(g), `That is the number of ${box === "bunch" ? "bunches" : box === "box" ? "boxes" : "bags"}.`], [Rn(b), `That is the number of ${u}.`], [Rn(c), `That is the number of ${w}.`], [Rn((g * a) / d), `More than ${d} are possible.`], [Rn(a + b + c), `Those are all things in one ${box}.`]], `The greatest common factor of ${g * a}, ${g * b}, and ${g * c} is ${g}. ${g * a} ${D} ${g} = ${a}.`, "i", { pos: true });
};

// ======================= 4.5.4 sort factors =======================
type Mo = [number, number, number];
const goes = ([c, i, j]: Mo, [C, I1, J]: Mo) => C % c === 0 && i <= I1 && j <= J;
/** why a term is not a factor of another one */
const noF = (m: Mo, T: Mo, L: [string, string]) => (T[0] % m[0] ? `${m[0]} does not go into ${T[0]}.` : m[1] > T[1] ? `${mono(...T, L)} does not have ${T[1] ? "that many factors" : "the factor"} ${L[0]}.` : `${mono(...T, L)} does not have ${T[2] ? "that many factors" : "the factor"} ${L[1]}.`);
const yesF = (m: Mo, T: Mo, L: [string, string]) => { const k: Mo = [T[0] / m[0], T[1] - m[1], T[2] - m[2]], a = mono(...m, L), b = mono(...k, L); return `${a} ${X} ${b} = ${mono(...T, L)}.`; };
const NC = [12, 16, 18, 20, 24, 28, 30, 32, 36, 40, 42, 45, 48, 50, 54, 56, 60, 63, 64, 66, 70, 72];
/** terms that go in or do not: `n` of each */
const cards = (r: Rnd, T: Mo, y: number, n: number): [Mo[], Mo[]] | undefined => {
  const Y: Mo[] = [], N: Mo[] = [], key = new Set<string>();
  for (let k = 0; k < 200 && (Y.length < y || N.length < n); k++) { const m: Mo = [half(r) ? pick(r, divs(T[0])) : pick(r, [int(r, 2, 15), T[0] * 2, T[0] / 2 + 1, T[0] / 2]), int(r, 0, T[1] + (r() < 0.3 ? 1 : 0)), T[2] ? int(r, 0, T[2]) : r() < 0.12 ? 1 : 0]; if (m[0] % 1 || (m[0] === 1 && !m[1] && !m[2]) || key.has(m.join())) continue; const g = goes(m, T), Q = g ? Y : N; if (Q.length < (g ? y : n)) { key.add(m.join()); Q.push(m); } }
  return Y.length === y && N.length === n ? [Y, N] : undefined;
};
const sfA: Gen = retry((r, l) => { const L = pick(r, LET), T: Mo = [pick(r, NC), 1, 0], c = cards(r, T, 1, 3); if (!c) return undefined; const [[y], n] = c; return y[0] === T[0] && y[1] ? undefined : tq(l, form(r, `Which of these is a factor of ${mono(...T, L)}?`, `Which term goes into ${mono(...T, L)} without a remainder?`), mono(...y, L), n.map((m): TCand => [mono(...m, L), noF(m, T, L)]), yesF(y, T, L)); });
const sfB: Gen = retry((r, l) => { const L = pick(r, LET), T: Mo = [pick(r, NC), 1, 1], c = cards(r, T, 3, 1); if (!c) return undefined; const [y, [n]] = c; return tq(l, form(r, `Which of these is not a factor of ${mono(...T, L)}?`, `Three of these are factors of ${mono(...T, L)}. Which one is not?`), mono(...n, L), y.map((m): TCand => [mono(...m, L), `It is a factor: ${yesF(m, T, L)}`]), noF(n, T, L)); });
const sfC: Gen = retry((r, l) => {
  const L = pick(r, LET), g = pick(r, [6, 8, 10, 12, 14, 15, 18]), [a, b] = cop(r, 2, 7), A: Mo = [g * a, 1, 0], B: Mo = [g * b, 1, 1], y: Mo = [pick(r, divs(g).filter((d) => d > 2)), int(r, 0, 1), 0], N: [Mo, Mo][] = [];
  for (const m of shuffled(r, [...divs(g * a).map((d): Mo => [d, 1, 0]), ...divs(g * b).map((d): Mo => [d, 1, 0]), ...divs(g).map((d): Mo => [d, 0, 1]), ...divs(g * b).map((d): Mo => [d, 0, 0]), ...divs(g * a).map((d): Mo => [d, 0, 0])])) { const p = goes(m, A), q = goes(m, B); if (m[0] > 2 && p !== q && N.length < 3 && !N.some(([z]) => z[0] === m[0]) && m[0] !== y[0]) N.push([m, p ? B : A]); }
  return N.length < 3 ? undefined : tq(l, form(r, `Which of these is a factor of both ${mono(...A, L)} and ${mono(...B, L)}?`, `Which term is a common factor of ${mono(...A, L)} and ${mono(...B, L)}?`), mono(...y, L), N.map(([m, z]): TCand => [mono(...m, L), `It is a factor of only one of them. ${noF(m, z, L)}`]), `${yesF(y, A, L)} ${yesF(y, B, L)}`);
});
const sfD: Gen = retry((r, l) => {
  const v = pick(r, VS), g = pick(r, [12, 15, 18, 20, 21, 24, 28, 30]), c = zn(r, 2, 9), e = po([[g, v], [g * c, ""]]), f = po([[1, v], [c, ""]]), ds = divs(g).filter((d) => d > 1), no = [7, 8, 9, 10, 11, 14, 16].filter((d) => g % d), P2 = () => some(r, ds, 2).sort((a, b) => a - b), J = (n: (number | string)[]) => n.join(", "), k = pick(r, no);
  return pickQ(r, l, form(r, `Which list has only factors of ${nb(e)}?`, `In which list is everything a factor of ${nb(e)}?`), J([...P2(), f]), [[J([P2()[0], v, f]), `${v} alone does not go into ${Math.abs(g * c)}.`], [J([...P2(), po([[1, v], [g * c, ""]])]), `${g} multiplies both terms: the factor is ${nb(f)}.`], [J([...[P2()[0], k].sort((a, b) => a - b), f]), `${k} does not go into ${g}${v}.`], [J([...P2(), po([[1, v], [-c, ""]])]), `The factor in parentheses is ${nb(f)}. Look at the sign.`]], `${nb(e)} = ${g}(${f}), so all factors of ${g} and ${nb(f)} are factors.`);
});
const sfE: Gen = retry((r, l) => {
  const L = pick(r, LET), T: Mo = [pick(r, NC), 1, half(r) ? 1 : 0], n = int(r, 1, 5), c = cards(r, T, n, 6 - n); if (!c) return undefined; const [y, no] = c, all = shuffled(r, [...y, ...no]), s = all.map((m) => mono(...m, L)).join(", ");
  return sq(r, l, form(r, `Look at these six terms: ${s}. How many of them are factors of ${mono(...T, L)}?`, `How many of these terms go into ${mono(...T, L)}: ${s}?`), Rn(n), [[Rn(6 - n), "That is how many are not factors."], [Rn(n + 1), "One of them does not go in. Check the numbers and the letters."], [Rn(n - 1), "One more goes in. Check the numbers and the letters."], [Rn(n + 2), "Two of them do not go in. Check the numbers and the letters."]], `${n === 1 ? "Only" : "The factors are"} ${y.map((m) => mono(...m, L)).join(", ")}${n === 1 ? " is a factor" : ""}.`, "i", { pos: true });
});
const sfF: Gen = retry((r, l) => {
  const v = pick(r, VS), [p, q] = some(r, [6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 21, 24], 2), [a, b0] = cop(r, 2, 5), b = half(r) ? b0 : -b0, A = po([[-p * a, v], [-p * b, ""]]), B = po([[q * a, v], [q * b, ""]]), n = Array.from({ length: 23 }, (_, i) => i + 2);
  const f = (x: boolean, y: boolean) => n.filter((d) => (p % d === 0) === x && (q % d === 0) === y), y = f(true, false), both = f(true, true), only = f(false, true); if (!y.length || !both.length || !only.length || gcd(p * a, p * b0) !== p) return undefined;
  const u = pick(r, y), nn = f(false, false).filter((d) => d < 13);
  return pickN(r, l, form(r, `Which number is a factor of ${nb(A)}, but not of ${nb(B)}?`, `Which number goes into ${nb(A)}, but does not go into ${nb(B)}?`), u, [...some(r, both, 2).map((d): [number, string] => [d, `${d} is a factor of both expressions.`]), ...some(r, only, 2).map((d): [number, string] => [d, `${d} is a factor of only the other expression.`]), ...some(r, nn, 2).map((d): [number, string] => [d, `${d} is a factor of neither of them.`])], `The greatest common factor of the terms is ${p} in the first and ${q} in the second. ${u} goes into ${p}, but not into ${q}.`);
});

// ======================= 4.6.1 add expressions =======================
const par = (l: Tm[], d = false) => `(${po(l, d)})`;
const askP = (r: Rnd, e: string) => form(r, `Add: ${e}. Which sum do you get?`, `Which expression is the sum ${e}?`);
const adQ = (r: Rnd, l: Level, a: Tm[], b: Tm[], d: boolean) => lk(r, l, [...a, ...b], d, askP(r, `${par(a, d)} + ${par(b, d)}`));
const zz = (r: Rnd, v: string[], lo: number, hi: number): Tm[] => v.map((x): Tm => [zn(r, lo, hi), x]);
const some0 = (l: Tm[]) => l.filter((t) => nv(rr(t[0])) < 0).length;
const adA: Gen = retry((r, l) => { const v = pick(r, VS), a = zz(r, [v, ""], 2, 12), b = zz(r, [v, ""], 2, 12); return some0([...a, ...b]) < 2 ? undefined : adQ(r, l, a, b, false); });
const adB: Gen = retry((r, l) => { const [x, y] = pick(r, LET), a = zz(r, [x, y], 2, 14), b = zz(r, [x, y], 2, 14); return some0([...a, ...b]) < 2 ? undefined : adQ(r, l, a, b, false); });
const adC: Gen = retry((r, l) => { const v = pick(r, VS), a: Tm[] = [[df(r, 1, 9), v], [df(r, 1, 9), ""]], b: Tm[] = [[df(r, 1, 9), v], [zn(r, 2, 12), ""]]; return some0([...a, ...b]) < 2 ? undefined : adQ(r, l, a, b, true); });
const FP: [number, number][] = [[2, 4], [4, 2], [3, 6], [6, 3], [2, 8], [4, 8], [8, 4], [5, 10], [2, 6], [2, 3]];
const adD: Gen = retry((r, l) => { const v = pick(r, VS), [n, m] = pick(r, FP), a: Tm[] = [[fr(r, [n], 0, 0), v], [zn(r, 2, 12), ""]], b: Tm[] = [[fr(r, [m], 0, 0), v], [zn(r, 2, 12), ""]]; return some0([...a, ...b]) < 2 ? undefined : adQ(r, l, a, b, false); });
const adE: Gen = retry((r, l) => {
  const v = pick(r, VS), s = [0, 1, 2].map((): Tm[] => [[int(r, 1, 7), v], [zn(r, 1, 12), ""]]), t = s.flat(), T = s.map((z) => nb(po(z))), a = cmb(t); if (some0(t) < 1 || new Set(T).size < 3 || isZ(a)) return undefined; const [p, q] = a.map((z) => rr(z[0])[0]);
  return eqv(r, l, form(r, `The sides of a triangle are ${T[0]}, ${T[1]}, and ${T[2]} long. What is its perimeter?`, `A triangle has the sides ${T[0]}, ${T[1]}, and ${T[2]}. Which expression is the distance around it?`), po(a), [...cS(t, false), [po(cmb([...s[0], ...s[1]])), "That is the sum of only two sides."], [po([[p, v], [-q, ""]]), "The number at the end has the wrong sign."]], `Add the three sides: ${cwk(t, false)}`);
});
const adF: Gen = retry((r, l) => {
  const v = pick(r, VS), a = zz(r, [v, ""], 2, 12), b = zz(r, [v, ""], 2, 12), c = cmb([...a, ...b]); if (isZ(c) || some0([...a, ...c]) < 2) return undefined; const A = nb(po(a)), C = nb(po(c));
  return eqv(r, l, form(r, `Which expression must be added to ${A} to get ${C}?`, `(${A}) + (___) = ${C}. Which expression is missing?`), po(b), [[po(negT(b)), `That goes the wrong way, from ${C} to ${A}.`], [po(cmb([...c, ...a])), `Subtract ${A} from ${C}, do not add it.`], [po([b[0], cmb([c[1], a[1]])[0]]), `The number has to go from ${Z(a[1][0] as number)} to ${Z(rr(c[1][0])[0])}.`], [po([cmb([c[0], a[0]])[0], b[1]]), `The term with ${v} has to go from ${tx(a[0])} to ${tx(c[0])}.`], ...flips(b, false)].filter(([o]) => o !== "0") as TCand[], `Check: ${cwk([...a, ...b], false)}`);
});

// ======================= 4.7.1 subtract expressions =======================
const askM = (r: Rnd, e: string) => form(r, `Subtract: ${e}. Which expression do you get?`, `Which expression is the difference ${e}?`);
/** the slips of a − b for expressions: only the first sign changes, adding, the other way around */
const mSl = (a: Tm[], b: Tm[], d: boolean): TCand[] => { const n = negT(b); return [[po(cmb([...a, n[0], ...b.slice(1)]), d), "Subtract every term of the second expression, not only the first one."], [po(cmb([...a, ...b]), d), "That adds the second expression. Change its signs."], [po(cmb([...b, ...negT(a)]), d), "That is the second expression minus the first one."], [po(cmb([...a, b[0], ...n.slice(1)]), d), "The first term is subtracted too."]]; };
const mwk = (a: Tm[], b: Tm[], d: boolean) => `Change every sign in the second expression: ${nb(po([...a, ...negT(b)], d))}. ${cwk([...a, ...negT(b)], d)}`;
const mQ = (r: Rnd, l: Level, q: string, a: Tm[], b: Tm[], d = false) => { const c = cmb([...a, ...negT(b)]); return isZ(c) || c.length < 2 ? undefined : eqv(r, l, q, po(c, d), mSl(a, b, d), mwk(a, b, d), {}, flips(c, d)); };
const sbQ = (r: Rnd, l: Level, a: Tm[], b: Tm[], d = false) => mQ(r, l, askM(r, `${par(a, d)} ${M} ${par(b, d)}`), a, b, d);
const sbA: Gen = retry((r, l) => { const v = pick(r, VS); return sbQ(r, l, zz(r, [v, ""], 2, 12), [[int(r, 2, 12), v], [zn(r, 2, 12), ""]]); });
const sbB: Gen = retry((r, l) => { const L = pick(r, LET), a = zz(r, L, 2, 14), b = zz(r, L, 2, 14); return some0(b) ? sbQ(r, l, a, b) : undefined; });
const sbC: Gen = retry((r, l) => { const v = pick(r, VS); if (half(r)) return sbQ(r, l, [[df(r, 1, 9), v], [zn(r, 2, 12), ""]], [[df(r, 1, 9), v], [df(r, 1, 9), ""]], true); const [n, m] = pick(r, FP); return sbQ(r, l, [[fr(r, [n], 0, 0), v], [zn(r, 2, 12), ""]], [[fr(r, [m], 0, 0), v], [zn(r, 2, 12), ""]]); });
const sbD: Gen = retry((r, l) => {
  const i = int(r, 0, 2), v = ["n", "c", "t"][i], p = int(r, 8, 25), k = int(r, 2, p - 2), f = 5 * int(r, 4, 30), g = int(r, 3, 40), a: Tm[] = i === 0 ? [[p, v], [g, ""]] : [[p, v], [zn(r, 3, 40), ""]], b: Tm[] = i === 0 ? [[k, v], [f, ""]] : [[k, v], [zn(r, 3, 40), ""]], A = nb(po(a)), B = nb(po(b));
  return mQ(r, l, [`For n shirts, a team takes in ${A} dollars and spends ${B} dollars. Which expression is what it earns?`, `Stage A has ${A} seats and stage B has ${B} seats. Which expression tells how many more seats stage A has?`, `After t minutes, Mei has ${A} points and Sam has ${B} points. Which expression is Mei's lead?`][i], a, b);
});
const sbE: Gen = retry((r, l) => {
  const v = pick(r, VS), [m, n] = dst(r, 2, 2, 7), a: Tm[] = [[int(r, 1, 6), v], [zn(r, 2, 9), ""]], b: Tm[] = [[int(r, 1, 6), v], [zn(r, 2, 9), ""]], A = mulT(m, a), B = mulT(n, b), c = cmb([...A, ...negT(B)]), e = `${prod(m, a)} ${M} ${prod(n, b)}`; if (isZ(c)) return undefined;
  return eqv(r, l, form(r, `Simplify ${e}.`, `Expand and subtract: ${e}. Which expression do you get?`), po(c), [[po(cmb([...A, ...negT([B[0]]), B[1]])), `${M}${n} multiplies both terms in the second parentheses.`], [po(cmb([A[0], a[1], ...negT([B[0], b[1]])])), "The numbers in the parentheses are multiplied too."], [po(cmb([...A, ...B])), "The second product is subtracted, not added."], [po(cmb([...a, ...negT(b)])), "The factors in front of the parentheses are missing."]], `It is ${nb(po([...A, ...negT(B)]))}. ${cwk([...A, ...negT(B)], false)}`, {}, flips(c, false));
});
const sbF: Gen = retry((r, l) => {
  const v = pick(r, VS), a = zz(r, [v, ""], 2, 12), b = zz(r, [v, ""], 2, 12), c = cmb([...a, ...negT(b)]); if (isZ(c)) return undefined; const A = nb(po(a)), C = nb(po(c));
  return eqv(r, l, form(r, `Which expression must be subtracted from ${A} to get ${C}?`, `(${A}) ${M} (___) = ${C}. Which expression is missing?`), po(b), [[po(negT(b)), "Those are the opposite terms. They would have to be added."], [po(cmb([...a, ...c])), "That adds the two expressions. Look for the difference."], [po([b[0], neg1(b[1])]), "The number has the wrong sign: subtract it and check."], [po([neg1(b[0]), b[1]]), `The term with ${v} has the wrong sign: subtract it and check.`]].filter(([o]) => o !== "0") as TCand[], `Check: ${cwk([...a, ...negT(b)], false)}`);
});
function neg1([c, v]: Tm): Tm { return [neg(rr(c)), v]; }

// ======================= 4.8.1 equivalent expressions in stories =======================
const ewA: Gen = retry((r, l) => {
  const up = half(r), p = int(r, 4, 35), q = up ? 100 + p : 100 - p, o = up ? "+" : M, [N] = names(r, 1), [s, v] = pick(r, up ? [[`A meal costs m dollars. With a tip of ${p}%, ${N} pays`, "m"], [`A game costs g dollars, and the tax is ${p}%. ${N} pays`, "g"]] : [[`A bike costs b dollars. In a sale of ${p}% off, ${N} pays`, "b"], [`A trip costs t dollars. With a student discount of ${p}%, ${N} pays`, "t"]] as [string, string][]); if (p % 10 === 0) return undefined;
  return eqv(r, l, `${s} ${nb(`${v} ${o} ${dc(p / 100)}${v}`)}. ${form(r, "Which expression shows the same amount?", "Which expression is another way to write it?")}`, `${dc(q / 100)}${v}`, [[`${dc(p / 100)}${v}`, `That is only the ${up ? "part that is added" : "part that is taken off"}.`], [`${v} ${o} ${dc(p / 100)}`, `${dc(p / 100)} must be multiplied by ${v}.`], [`${dc((200 - q) / 100)}${v}`, up ? "The amount gets greater, so the factor is more than 1." : "The amount gets smaller, so the factor is less than 1."], [`${v} ${o} ${p}`, `${p}% is not the number ${p}.`]], `${v} is 1${v}, and ${nb(`1 ${o} ${dc(p / 100)}`)} = ${dc(q / 100)}.`);
});
const ewB: Gen = retry((r, l) => {
  const k = int(r, 4, 18), c = 50 * int(r, 3, 25), off = half(r), [N] = names(r, 1), [s, v] = pick(r, off ? [[`Each of ${k} tickets costs t dollars, and a coupon takes $${mf(c)} off every ticket.`, "t"], [`${k} children pay p dollars each for a trip, and each gets $${mf(c)} back.`, "p"]] : [[`Each of ${k} players gets a shirt for s dollars and a cap for $${mf(c)}.`, "s"], [`${k} friends each buy a ticket for t dollars and a snack for $${mf(c)}.`, "t"]] as [string, string][]), o = off ? M : "+";
  if (c * k > 90000) return undefined;
  return eqv(r, l, `${s} ${N} writes ${nb(`${k}(${v} ${o} ${mf(c)})`)} for the total. ${form(r, "Which expression is equivalent?", "Which other expression is right?")}`, `${k}${v} ${o} ${mf(c * k)}`, [[`${k}${v} ${o} ${mf(c)}`, `$${mf(c)} counts ${k} times, not once.`], [`${v} ${o} ${mf(c * k)}`, `${v} dollars count ${k} times too.`], [`${k}${v} ${off ? "+" : M} ${mf(c * k)}`, off ? "This amount is taken off, not added." : "This amount is added, not subtracted."], [`${k}${v} ${o} ${mf(c + k * 100)}`, `Multiply ${mf(c)} by ${k}, do not add.`]], `${nb(`${k} ${X} ${v}`)} = ${k}${v} and ${nb(`${k} ${X} ${mf(c)}`)} = ${mf(c * k)}.`);
});
const ewC: Gen = retry((r, l) => {
  const k = int(r, 2, 6), b = zn(r, 2, 12), v = pick(r, ["w", "x", "s"]), h = po([[k, v], [b, ""]]), o = b < 0 ? M : "+", B = Math.abs(b), P0 = po([[2 * k + 2, v], [2 * b, ""]]);
  const ok = [P0, `2(${k + 1}${v} ${o} ${B})`, `2${v} + 2(${h})`, `${v} + ${v} + ${2 * k}${v} ${o} ${2 * B}`], bad = pick(r, [[`${k + 1}${v} ${o} ${B}`, `${k + 1}${v} ${o} ${B} has only one width and one height.`], [`2${v} + ${h}`, `2${v} + ${h} has only one height.`], [po([[2 * k + 2, v], [b, ""]]), `In ${po([[2 * k + 2, v], [b, ""]])}, ${B} should count twice, once for each height.`], [`${2 * k}${v} ${o} ${2 * B}`, `In ${2 * k}${v} ${o} ${2 * B}, the two widths are missing.`]] as [string, string][]);
  return tq(l, form(r, `A frame is ${v} wide and ${nb(h)} high. Which expression is not its perimeter?`, `A poster has the width ${v} and the height ${nb(h)}. Three of these are the distance around it. Which one is not?`), bad[0], some(r, ok, 3).map((z): TCand => [z, `This is the perimeter: it can be written as ${P0}.`]), bad[1]);
});
const ewD: Gen = retry((r, l) => {
  const up = half(r), p = int(r, 6, 45), q = up ? 100 + p : 100 - p, [t, v] = pick(r, [["lamp", "p"], ["tent", "c"], ["desk", "d"], ["drum", "r"]]); if (p % 10 === 0) return undefined; const S = (x: number, u: boolean) => `${x}% ${u ? "more" : "less"} than before`;
  const other = up ? q : 100 - p; return tq(l, `A ${t} cost ${v} dollars. Now it costs ${dc(q / 100)}${v} dollars. ${form(r, "What is the new price?", "How has the price changed?")}`, S(p, up), [[S(p, !up), `${dc(q / 100)}${v} is ${up ? "more" : "less"} than ${v}.`], [S(other, up), `The new price is ${q}% of the old one. The change is ${p}%.`], [S(up ? q : 100 - p, !up), up ? "The factor is more than 1, so the price went up." : "The factor is less than 1, so the price went down."]], `${dc(q / 100)}${v} = ${nb(`${v} ${up ? "+" : M} ${dc(p / 100)}${v}`)}.`);
});
const ewE: Gen = retry((r, l) => {
  const a = int(r, 6, 20), b = int(r, 2, 5), k = int(r, 2, 6), c = b * k, [N, O] = two(r), A = a + b; if (a === c || A <= c) return undefined;
  const good = [`${A}n ${M} ${c}`, `${a}n + ${b}(n ${M} ${k})`, `${a}n + ${b}n ${M} ${c}`, `${M}${c} + ${A}n`], bad: [string, string][] = [[`${A}(n ${M} ${c})`, `$${c} is taken off only once.`], [`${A - c}n`, `$${c} is taken off only once, not for every shirt.`], [`${a}n + ${b} ${M} ${c}`, `The print costs $${b} for every shirt.`], [`${A}n + ${c}`, `$${c} is taken off, not added.`]];
  const pk = (): [string, string] => (half(r) ? [pick(r, good), ""] : pick(r, bad)), [e, x] = pk(), [f, y] = pk(); if (e === f) return undefined; const i = !x && !y ? 2 : x && y ? 3 : x ? 1 : 0, T = [`Only ${N}`, `Only ${O}`, "Both of them", "Neither of them"], g = `${A}n ${M} ${c}`, W = `The cost is ${nb(g)}.`;
   const sm = (z: string) => (z === g ? `the cost is ${nb(g)}` : `${nb(z)} is the same as ${nb(g)}`);
  const txt = (j: number) => (j === 0 ? (x ? `${N} is wrong: ${x.replace(/^T/, "t")}` : `${O} is right too: ${sm(f)}.`) : j === 1 ? (y ? `${O} is wrong: ${y.replace(/^T/, "t")}` : `${N} is right too: ${sm(e)}.`) : j === 2 ? `${x ? N : O} is wrong: ${(x || y).replace(/^T/, "t")}` : `${x ? O : N} is right: ${sm(x ? f : e)}.`);
  return tq(l, `A club buys n shirts for $${a} each, pays $${b} for the print on each shirt, and gets $${c} off the total. ${N} writes ${nb(e)}, ${O} writes ${nb(f)}. ${form(r, "Who has the right cost?", "Whose expression is right?")}`, T[i], [0, 1, 2, 3].filter((j) => j !== i).map((j): TCand => [T[j], txt(j)]), `${W}${x ? ` ${x}` : ""}${y && y !== x ? ` ${y}` : ""}`);
});
const ewF: Gen = retry((r, l) => {
  const p = 5 * int(r, 3, 16), q = 5 * int(r, 1, 8), f = ((100 + p) * (100 - q)) / 1e4, v = pick(r, ["c", "x", "d"]), t = pick(r, ["bag", "watch", "chair", "coat"]); if (p === q || Math.abs(f - 1) < 0.005) return undefined;
  return eqv(r, l, `A store buys a ${t} for ${v} dollars and adds ${p}%. Later it takes ${q}% off that price. ${form(r, `The new price is ${dc(1 - q / 100)}(${v} + ${dc(p / 100)}${v}). Which expression is the same?`, "Which expression is the price now?")}`, `${dc(f)}${v}`, [[`${dc(1 + (p - q) / 100)}${v}`, `The ${q}% is taken from the higher price, so the percents cannot be subtracted.`], [`${dc(((100 + p) * q) / 1e4)}${v}`, `That is only the part that is taken off.`], [`${dc(1 + p / 100)}${v}`, `That is the price before the ${q}% off.`], [`${dc(((100 + p) * (100 + q)) / 1e4)}${v}`, `The ${q}% is taken off, not added.`], [`${dc(((100 - q) * p) / 1e4)}${v}`, `The price before was ${dc(1 + p / 100)}${v}, not ${dc(p / 100)}${v}.`]], `${nb(`${dc(1 + p / 100)} ${X} ${dc(1 - q / 100)}`)} = ${dc(f)}.`);
});

// ======================= quizzes, introductions, chapters =======================
const QZ = {
  ev: Q6(evA, evB, evC, evD, evE, alt(evF1, evF2)), tv: Q6(tvA, tvB, tvC, tvD, tvE, tvF), wv: Q6(wvA, wvB, wvC, wvD, wvE, wvF),
  id: Q6(idA, idB, idC, idD, idE, idF), pr: Q6(prA, prB, prC, prD, prE, prF),
  tl: Q6(tlA, tlB, tlC, tlD, tlE, tlF), sp: Q6(spA, spB, spC, spD, spE, spF), ct: Q6(ctA, ctB, ctC, ctD, ctE, ctF),
  am: Q6(amA, amB, amC, amD, amE, amF), dp: Q6(dpA, dpB, dpC, dpD, dpE, dpF),
  af: Q6(afA, afB, afC, afD, afE, afF), fl: Q6(flA, flB, flC, flD, flE, flF), gf: Q6(gfA, gfB, gfC, gfD, gfE, gfF), sf: Q6(sfA, sfB, sfC, sfD, sfE, sfF),
  ad: Q6(adA, adB, adC, adD, adE, adF), sb: Q6(sbA, sbB, sbC, sbD, sbE, sbF), ew: Q6(ewA, ewB, ewC, ewD, ewE, ewF),
};
const IM: Record<keyof typeof QZ, IntroPart[]> = {
  ev: I("Put the number in", "To find the value of an expression, write the number in place of the letter. A letter right after a number means “times”. If the number is negative, put it in parentheses, so that its sign does not get lost. Then follow the usual order: parentheses first, then multiply, and add or subtract at the end. Subtracting a negative number is the same as adding its opposite. If the factor in front of the letter is negative, a greater number gives a smaller value.", `60x ${M} 45 for x = ${M}20: 60 ${X} (${M}20) ${M} 45 = ${M}1,200 ${M} 45 = **${M}1,245**.`),
  tv: I("Two letters, two numbers", "Every letter has its own value. Write each number in place of its letter, and put negative numbers in parentheses. Two letters side by side are multiplied. Work out all products first and look at their signs: two negative factors make a positive product, one makes it negative. Then add or subtract from left to right. If you subtract a negative product, add its opposite. Parentheses always come first.", `30a ${M} 25b for a = ${M}40 and b = ${M}16: ${M}1,200 ${M} (${M}400) = ${M}1,200 + 400 = **${M}800**.`),
  wv: I("From a story to an expression", "Look for what repeats: “per month”, “each” or “every” means that this amount is multiplied by the letter. An amount that counts only once is added, or subtracted if it goes away. A percent is a part of the amount itself: 100% and the percent more give a factor greater than 1, a percent less gives a factor smaller than 1. If a second number depends on the first, write the first with a letter and build the second from it. Then add them.", `A pool costs $95 once and $88.40 per month. The cost of m months is **88.40m + 95** dollars.`),
  id: I("The same for every number", "Two expressions are equivalent if they have the same value for every number you put in. One number that fits is not enough. But one number that does not fit shows that they are different. You can change an expression with the properties: change the order of a sum, with each sign staying at its term; or multiply every term in the parentheses by the factor in front. A negative factor changes all the signs. To divide a sum, divide each term.", `${M}30(x ${M} 50): ${M}30 times x and ${M}30 times ${M}50 give **${M}30x + 1,500**.`),
  pr: I("Rules that always work", "Commutative: the order can change, in a sum or in a product. Associative: the parentheses can move, in a sum or in a product. Distributive: a factor in front of a sum multiplies each term. These rules also work with negative numbers, decimals and letters. They do not work for subtracting and dividing, but you can add the opposite instead of subtracting. Use the rules to put numbers side by side that fit well, such as opposites or numbers that make 10 or 100.", `(${M}0.5 ${X} 780) ${X} 200: first ${M}0.5 ${X} 200 = ${M}100, then ${M}100 ${X} 780 = **${M}78,000**.`),
  tl: I("Tiles that cancel out", "A blue tile stands for x, a yellow one for 1. Red tiles are their opposites: −x and −1. A tile and its opposite make 0, so you can take away such a zero pair, and the value stays the same. Always take away both tiles of a pair. Tiles with x never make a pair with tiles with 1. What is left shows the simplest form: count the tiles with x first, then the small ones. Red tiles give a minus sign. To add two groups, put all tiles together.", `10 tiles with x, 12 with ${M}1 and 1 with 1: one zero pair goes away. **10x ${M} 11** is left.`),
  sp: I("Shorter, but equal", "In a sum you may change the order and move the parentheses if there is only a plus sign in front of them. So numbers go to numbers. In a product, multiply the numbers, and the letter stays as a factor. Look at the signs: one negative factor makes the product negative, two make it positive. If a sum is divided, every term is divided. Multiply before you add. A term with a letter and a number alone can never be put together.", `${M}70 + (15x + 120): ${M}70 + 120 = 50, so it is **15x + 50**.`),
  ct: I("Like goes with like", "Like terms have the same letter. Add their coefficients and keep the letter. The sign in front of a term belongs to it, also when you change the order. A letter alone has the coefficient 1. Numbers without a letter are like terms too. Terms with different letters stay apart. The coefficients can be decimals or fractions: add them as you add such numbers, with a common denominator if you need one. If you look for a value, simplify first: then there is less to work out.", `30x ${M} 24 ${M} 75x + 60: 30 ${M} 75 = ${M}45 and ${M}24 + 60 = 36, so it is **${M}45x + 36**.`),
  am: I("A model with signs", "In an area model every part is the side times its top. The tops are the terms of the sum in the parentheses, and the side is the factor in front. Here the numbers can also be negative, fractions or decimals. Then the model is a table that helps you to forget nothing. Multiply the side by each top and look at both signs: equal signs give plus, different signs give minus. Add the parts to get the whole expression.", `Side ${M}20, tops 6x and ${M}35: the parts are ${M}120x and 700. The whole is **${M}120x + 700**.`),
  dp: I("Everyone gets the factor", "A factor in front of parentheses multiplies every term inside. It can also stand behind them. If the factor is negative, each term changes its sign. A minus sign alone means times negative one, so all signs change and the numbers stay. With a fraction or a decimal, multiply each coefficient by it. To find a missing factor, divide a term of the result by the matching term in the parentheses, and check it with the other term.", `${M}15(20x ${M} 8): ${M}15 ${X} 20 = ${M}300 and ${M}15 ${X} (${M}8) = 120, so it is **${M}300x + 120**.`),
  af: I("From the parts to the product", "Now the parts are known, and you go back to the side and the tops. Every part is side times top, so divide a part by the side to find its top, or divide a part by its top to find the side. Look at the signs: a negative side changes them all. If only the parts are given, look for the greatest common factor of the numbers and use it as the side. Then write the side in front of the sum of the tops. Multiply again to check.", `Parts ${M}150x and 390, side ${M}30: the tops are 5x and ${M}13. The product is **${M}30(5x ${M} 13)**.`),
  fl: I("Pull out a factor", "To factor means to write a sum as a product. Find the greatest common factor of all the terms, divide every term by it, and put the results in parentheses. You can also take out a negative number: then every sign changes. Or take out a fraction: dividing by a fraction is multiplying by its reciprocal. An expression is factored completely if the terms in the parentheses have no common factor but 1. Both parts of the product are factors: the number and the sum.", `130x ${M} 390y + 260: the greatest common factor is 130. **130(x ${M} 3y + 2)**.`),
  gf: I("The greatest one they share", "The greatest common factor is the greatest number that goes into all the numbers. Write them as products of primes and take the primes they share. Or start with any common factor, divide, and go on until nothing is shared. For terms with letters, do the numbers first. Then take every letter that is in all the terms, as often as it is in the term that has it least. In stories about equal groups with nothing left over, it gives the greatest number of groups.", `390xy and 520x: 390 = 130 ${X} 3 and 520 = 130 ${X} 4, and both have x. It is **130x**.`),
  sf: I("Does it go in?", "A factor of a term goes into it without a remainder. Check two things: the number must go into the number, and each letter must be in the term often enough. So 1, single letters, and products of them can be factors. A sum has factors too: a number is a factor of a sum if it goes into every term. If you write the sum as a number times parentheses, the sum in the parentheses is also a factor. A letter that is not in every term is not one.", `100x has the factors 4, 25x and 50, but not 200. **100x + 300 has the factor x + 3.**`),
  ad: I("Add whole expressions", "With a plus sign in front, you can leave out the parentheses: no sign changes. Then put like terms together: terms with the same letter, and numbers without a letter. Keep the sign in front of each term. Decimals and fractions as coefficients are added as usual. For the perimeter of a shape, add all its sides. If one of the expressions is missing, ask for each kind of term: how do I get from the first number to the result?", `(40x ${M} 90) + (${M}65x + 30): 40 ${M} 65 = ${M}25 and ${M}90 + 30 = ${M}60. The sum is **${M}25x ${M} 60**.`),
  sb: I("Change all the signs", "To subtract an expression, add its opposite. The minus sign in front of the parentheses changes the sign of every term inside, not only of the first one. Then leave out the parentheses and put like terms together. If there is a number in front of the parentheses, multiply first, and take its minus sign with it. In stories, “how many more”, “lead” or “what is left” means the first expression minus the second. Write the second one in parentheses, so that no term is forgotten.", `(50x + 20) ${M} (80x ${M} 35): 50x + 20 ${M} 80x + 35 gives **${M}30x + 55**.`),
  ew: I("Two ways to say it", "The same amount can be written in different ways, and each way tells something else. The price and 8% of it is the same as 1.08 times the price, because the price is 100% of itself. A price less 8% is 0.92 times the price. If many people each pay for two things, you can add first and then multiply, or multiply each and then add. To check two expressions, expand them and put like terms together. If a second percent is taken later, multiply the factors.", `A price p with 8% tax: p + 0.08p = **1.08p**.`),
};
const { CH } = makers(QZ, IM);
export const CHAPTERS: GkChapter[] = [
  CH("4.1.1", "ev"), CH("4.1.2", "tv"), CH("4.1.3", "wv"),
  CH("4.2.1", "id"), CH("4.2.2", "pr"),
  CH("4.3.1", "tl"), CH("4.3.2", "sp"), CH("4.3.3", "ct"),
  CH("4.4.1", "am"), CH("4.4.2", "dp"),
  CH("4.5.1", "af"), CH("4.5.2", "fl"), CH("4.5.3", "gf"), CH("4.5.4", "sf"),
  CH("4.6.1", "ad"), CH("4.7.1", "sb"), CH("4.8.1", "ew"),
];
