// Math mode M9, Algebra 1 Topic 7
// ==== Topic 7: Polynomials and Factoring (Common Core A-APR.A.1, A-SSE.A.1a, A.2, B.3a, A-CED.A.1). Grade 7 Topic 4 adds, expands and factors linear
// expressions, also with a common number, and finds common factors of small monomials. Topic 7 adds: the names of polynomials (degree, terms,
// standard form), sums, differences and products of polynomials of any degree, also with two letters; squares and x² tiles; special products, also
// for mental arithmetic; perimeters and areas with polynomials; factoring: a monomial, x² + bx + c, ax² + bx + c, by grouping, special cases, and
// several of these one after the other. Metric and US: 7.1.4 and 7.3.2.
// A polynomial is a list of terms [coefficient, exponent of the first letter, exponent of the second letter] (`Po`): `pt` is its text, `pr` the text of
// a product, `nm` combines like terms in standard form, `mu` multiplies. `ml` has the four products of two binomials with the slips, `mg` those of
// any two polynomials; `why2` says what a wrong pair of factors gives. `wq` leaves out wrong options with the value of the answer; `cq` ("factored
// completely") keeps those that could go on. Pictures: the new kinds `atiles` and `agrid` (src/render/art-poly.ts), and `afig`. ====
import { type GkChapter, int, pick, type Rnd, shuffled } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import type { CountPic } from "../../render/art-count";
import { cm, eqW, ex, form, gcd, type Gen, half, I, M, makers, Q6, pickQ, retry, some, type TCand, u, wq, X, Z, z } from "./shared";
import { iQ, nQ } from "./t06";
import { picQ } from "../g7/t02";

type Ex = Partial<Question>;
type Tm = [number, number, number];
type Po = Tm[];
type LV = [string, string];
const abs = Math.abs, isI = Number.isInteger, XY0: LV = ["x", "y"], V2: LV[] = [["x", "y"], ["a", "b"], ["m", "n"], ["p", "q"]];
const v1 = (r: Rnd): LV => [pick(r, ["x", "x", "n", "a", "k", "m", "t", "y"]), ""], v2 = (r: Rnd) => pick(r, V2);

// ---- polynomials ----
const up = (v: string, i: number) => (i === 0 ? "" : i === 1 ? v : v + ex(i));
const tt = ([c, i, j]: Tm, V: LV = XY0) => { const s = up(V[0], i) + up(V[1], j); return `${c < 0 ? M : ""}${abs(c) === 1 && s ? "" : cm(abs(c))}${s}`; };
const pt = (p: Po, V: LV = XY0) => (p.length ? p.map((t, k) => (k ? ` ${t[0] < 0 ? M : "+"} ${tt([abs(t[0]), t[1], t[2]], V)}` : tt(t, V))).join("") : "0");
/** like terms combined, the highest degree first */
const nm = (p: Po): Po => { const m = new Map<string, Tm>(); for (const [c, i, j] of p) { const o = m.get(`${i},${j}`); if (o) o[0] += c; else m.set(`${i},${j}`, [c, i, j]); } return [...m.values()].filter((t) => t[0]).sort((a, b) => b[1] + b[2] - a[1] - a[2] || b[1] - a[1]); };
const add = (...p: Po[]) => nm(p.flat()), sc = (k: number, p: Po): Po => p.map(([c, i, j]) => [k * c, i, j]), sub = (p: Po, q: Po) => add(p, sc(-1, q));
const tm = (s: Tm, t: Tm): Tm => [s[0] * t[0], s[1] + t[1], s[2] + t[2]], prods = (a: Po, b: Po): Po => a.flatMap((s) => b.map((t) => tm(s, t))), mu = (a: Po, b: Po) => nm(prods(a, b)), mus = (...f: Po[]) => f.reduce(mu);
/** coefficients, the highest exponent first; a x + b; a x + b y */
const po = (...c: number[]): Po => c.map((x, i): Tm => [x, c.length - 1 - i, 0]).filter((t) => t[0]), bi = (a: number, b: number) => po(a, b), b2 = (a: number, b: number): Po => [[a, 1, 0], [b, 0, 1]], one = (c: number, i = 0, j = 0): Po => [[c, i, j]];
const br = (p: Po, V?: LV) => `(${pt(p, V)})`;
/** a product: a single term stands in front without parentheses, two equal factors become a square */
const pr = (V: LV, ...f: Po[]) => {
  const c = f.filter((p) => p.length === 1), l = f.filter((p) => p.length > 1).map((p) => br(p, V)), k = c.length ? tt(c.map((p) => p[0]).reduce(tm), V) : "", out: string[] = [];
  for (const t of l) { const i = out.indexOf(t); if (i >= 0) out[i] = `${t}²`; else out.push(t); } return `${k === "1" ? "" : k === `${M}1` ? M : k}${out.join("")}`;
};
const val = (p: Po, x: number) => p.reduce((a, [c, i]) => a + c * x ** i, 0);
const cont = (p: Po) => p.reduce((a, t) => gcd(a, abs(t[0])), 0), prim = (p: Po) => cont(p) === 1;
const list = (l: string[]) => (l.length < 2 ? l[0] : `${l.slice(0, -1).join(", ")} and ${l[l.length - 1]}`);
const paren = (t: string) => (t.startsWith(M) ? `(${t})` : t);
/** a polynomial as the answer: the first mistakes are real ones, `more` fills up */
const pq = (r: Rnd, l: Level, q: string, a: string, real: TCand[], why: string, x: Ex = {}, more: TCand[] = []) => { const c = [...shuffled(r, real), ...shuffled(r, more)].filter(([t]) => t !== "0"); return wq(r, l, q, a, c, why, x, c.length); };
const nameT = ([, i, j]: Tm, V: LV) => (i + j ? `term with ${up(V[0], i) + up(V[1], j)}` : "number without a letter");
const flips = (a: Po, V: LV = XY0): TCand[] => a.map((t, i): TCand => [pt(a.map((s, k): Tm => (k === i ? [-s[0], s[1], s[2]] : s)), V), `Check the sign of the ${nameT(t, V)}.`]);
/** "3x² − 5x² = −2x²" for all like terms */
const likes = (p: Po, V: LV = XY0) => { const g = nm(p.map((t): Tm => [1, t[1], t[2]])).map((k) => p.filter((t) => t[1] === k[1] && t[2] === k[2])).filter((x) => x.length > 1); return `${list(g.map((x) => `${pt(x, V)} = ${pt(nm(x), V)}`))}.`; };
const rnd3 = (r: Rnd, hi: number, lead = 9): Po => po(half(r) ? int(r, 1, lead) : z(r, 1, lead), z(r, 1, hi), z(r, 1, hi));

// ---- products ----
/** two binomials: the answer, the slips, the four products in words */
const ml = (f: Po, g: Po, V: LV = XY0) => {
  const P = prods(f, g), [F, O, N, L] = P, n = (t: Tm): Tm => [-t[0], t[1], t[2]], t = (p: Po) => pt(nm(p), V), like = O[1] === N[1] && O[2] === N[2], mid = nm([O, N]);
  const c: TCand[] = [[t([F, L]), "Only the first terms and the last terms are multiplied. The two middle products are missing."], [t([F, n(O), N, L]), `One middle product is ${tt(O, V)}. Check its sign.`], [t([F, O, n(N), L]), `One middle product is ${tt(N, V)}. Check its sign.`], [t([F, O, N, n(L)]), `The last product is ${tt(L, V)}. Check its sign.`]];
  if (abs(f[1][0] + g[1][0]) && f[1][1] === g[1][1] && f[1][2] === g[1][2]) c.push([t([F, O, N, [f[1][0] + g[1][0], L[1], L[2]]]), "The last terms are multiplied, not added."]);
  c.push([t([F, half0(P) ? O : N, L]), "One of the four products is missing."]);
  return { a: nm(P), c, w: `The four products are ${list(P.map((x) => tt(x, V)))}.${like ? ` The two middle ones add up to ${pt(mid, V)}.` : ""}` };
};
const half0 = (p: Po) => (abs(p[0][0]) + abs(p[3][0])) % 2 === 0;
/** any two polynomials */
const mg = (r: Rnd, f: Po, g: Po, V: LV = XY0) => {
  const P = prods(f, g), i = int(r, 1, P.length - 1), k = int(r, 1, P.length - 1), t = (p: Po) => pt(nm(p), V);
  const c: TCand[] = [[t(P.filter((_, j) => j !== i)), `The product ${tt(P[i], V)} is missing.`], [t(P.map((x, j): Tm => (j === k ? [-x[0], x[1], x[2]] : x))), `One of the products is ${tt(P[k], V)}. Check its sign.`], [t(prods(f.slice(0, 1), g)), `Multiply ${tt(f[1] ?? f[0], V)} by every term, too.`]];
  return { P, a: nm(P), c: f.length > 1 ? c : c.slice(0, 2), w: `The products are ${list(P.map((x) => tt(x, V)))}.` };
};

// ---- factoring ----
/** what a wrong product of two binomials gives */
const why2 = (f: Po, g: Po, T: Po, V: LV) => {
  const p = mu(f, g), at = (q: Po, i: number) => q.find((t) => t[1] === i)?.[0] ?? 0, top = T[0][1], md = T.find((t) => t[1] === top / 2 && t !== T[0]) ?? [0, top / 2, 0], end = T[T.length - 1];
  if (at(p, top) === T[0][0] && at(p, 0) === at(T, 0)) return !at(p, top / 2) ? "The first and the last term fit, but the middle terms would cancel." : `The first and the last term fit, but the middle term would be ${tt([at(p, top / 2), top / 2, V[1] ? md[2] || end[2] / 2 : 0], V)}.`;
  if (at(p, top) === T[0][0] && at(p, top / 2) === at(T, top / 2)) return `The middle term fits, but the last term would be ${tt([at(p, 0), 0, end[2]], V)}.`;
  return `Multiplied out, that is ${pt(p, V)}.`;
};
const pairs = (n: number): [number, number][] => { const o: [number, number][] = []; for (let a = 1; a * a <= abs(n); a++) if (n % a === 0) o.push([a, n / a], [-a, -n / a]); return o; };
/** (ax + p)(cx + q) as the answer; `j` 1: the second terms have the second letter */
const fQ = (r: Rnd, l: Level, q: string, [a, p, c, s]: number[], V: LV, k = 1, x: Ex = {}, w = "") => {
  const mk = V[1] ? b2 : bi, f = mk(a, p), g = mk(c, s), T = mu(f, g), A = pr(V, one(k), f, g), sw = (m: number[]): TCand => { const F = mk(m[0], m[1]), G = mk(m[2], m[3]); return [pr(V, one(k), F, G), why2(F, G, T, V)]; };
  const real = [sw([a, -p, c, -s]), sw([a, -p, c, s]), sw([a, p, c, -s]), ...(a !== c && p !== s ? [sw([a, s, c, p]), sw([a, -s, c, -p])] : [])], more = shuffled(r, pairs(p * s).flatMap(([m, n]) => [[a, m, c, n], [a, n, c, m]])).filter((m) => abs(m[1]) !== abs(p)).slice(0, 4).map(sw), c0 = [...shuffled(r, more).slice(0, 2), ...shuffled(r, real)];
  return wq(r, l, q, A, c0, w || (a * c === 1 ? `You need two numbers with the product ${Z(p * s)} and the sum ${Z(p + s)}: ${Z(p)} and ${Z(s)}.` : `Multiplied out, the middle terms are ${tt(prods(f, g)[1], V)} and ${tt(prods(f, g)[2], V)}. Together they give ${pt(nm(prods(f, g).slice(1, 3)), V)}.`), x, c0.length);
};
const askF = (r: Rnd, p: string) => form(r, `Factor ${p}. Which product is it?`, `Which product is equal to ${p}?`, `How do you factor ${p}?`);
const askX = (r: Rnd, p: string) => form(r, `Multiply ${p}. Which polynomial do you get?`, `Which polynomial is the product ${p}?`, `Expand ${p}. What is it in standard form?`);
const askC = (r: Rnd, p: string) => form(r, `Factor ${p} completely.`, `Which product is ${p}, factored completely?`);
/** "completely": options with the same value that can go on are mistakes, too */
const cq = (r: Rnd, l: Level, q: string, a: string, part: TCand[], bad: TCand[], why: string) => pickQ(r, l, q, a, [...part, ...shuffled(r, bad.filter(([t]) => !eqW(t, a))).slice(0, 3)], why);
/** a perfect-square discriminant: a x² + b x + c can be factored */
const can = (a: number, b: number, c: number) => { const d = b * b - 4 * a * c; return d >= 0 && isI(Math.sqrt(d)); };

// ======================= 7.1.1 polynomial vocabulary =======================
const DEG = ["", "linear", "quadratic", "cubic"], NUMT = ["", "monomial", "binomial", "trinomial"];
const degs = (r: Rnd, n: number, hi: number, lo = 0) => some(r, Array.from({ length: hi - lo + 1 }, (_, i) => i + lo), n);
const nameQ = (r: Rnd, l: Level, q: string, d: number, n: number, d2: number, w: string) => {
  const N = (a: number, b: number) => `${DEG[a]} ${NUMT[b]}`, n2 = pick(r, [1, 2, 3].filter((x) => x !== n)), W1 = `The highest exponent is ${d}, so it is ${DEG[d]}.`, W2 = `It has ${n} ${n === 1 ? "term" : "terms"}, so it is a ${NUMT[n]}.`;
  return pickQ(r, l, q, N(d, n), [[N(d2, n), W1], [N(d, n2), W2], [N(d2, n2), "Both the degree and the number of terms are wrong."]], w || `${W1} ${W2}`);
};
const pvo: Gen[] = [
  retry((r, l) => {
    const V = v1(r), D = degs(r, 3, 7), d = Math.max(...D); if (D[0] === d || d < 3) return undefined; const p: Po = D.map((k): Tm => [z(r, 2, 12), k, 0]), P = pt(p, V), L = p.find((t) => t[1] === d)![0];
    if (half(r)) return nQ(r, l, form(r, `What is the degree of ${P}?`, `Which degree does the polynomial ${P} have?`), d, [[D[0], "That is the exponent of the first term. The highest exponent counts."], [D.reduce((a, b) => a + b), "The exponents are not added. The highest one counts."], [3, "That is the number of terms, not the degree."], [abs(L), "That number stands in front of the letter. The degree is an exponent."]], `The highest exponent is ${d}, in the term ${tt([L, d, 0], V)}.`);
    return iQ(r, l, form(r, `What is the leading coefficient of ${P}?`, `Which number is the leading coefficient of ${P}?`), L, [[p[0][0], "That is the number of the first term. The term with the highest exponent leads."], [-L, "Take the sign in front of the term, too."], [d, "That is the highest exponent. The coefficient stands in front of the letter."], [p[2][0], "Look for the term with the highest exponent."], [p[1][0], "Look for the term with the highest exponent."]], `The highest exponent is ${d}. Its term is ${tt([L, d, 0], V)}.`);
  }),
  retry((r, l) => {
    const V = v1(r), n = int(r, 1, 3), d = int(r, n === 3 ? 2 : 1, 3), D = [d, ...degs(r, n - 1, d - 1)]; if (D.length < n) return undefined; const p: Po = D.map((k): Tm => [z(r, 2, 15), k, 0]);
    return nameQ(r, l, form(r, `Which name fits ${pt(p, V)}?`, `${pt(p, V)} is a polynomial. What is it called?`), d, n, pick(r, [1, 2, 3].filter((x) => x !== d)), "");
  }),
  retry((r, l) => {
    const V = v1(r), n = int(r, 3, 4), D = degs(r, n, 6), p: Po = D.map((k): Tm => [z(r, 1, 12), k, 0]), s = nm(p), P = pt(p, V), A = pt(s, V), b = p.map((t) => t[0]).sort((x, y) => y - x).map((c, i): Tm => [c, s[i][1], 0]), g = nm(p.map((t, i): Tm => [abs(t[0]) * Math.sign(p[(i + 1) % n][0]), t[1], 0])); if (P === A) return undefined;
    return pickQ(r, l, form(r, `How do you write ${P} in standard form?`, `Which one is ${P} in standard form?`), A, [[pt(b, V), "The numbers in front are moved without their powers. Each number stays with its own power."], [pt(g, V), "Each sign belongs to the term behind it. It moves together with that term."], ...s.slice(1).map((_, i): TCand => [pt(s.map((t, k) => (k === i ? [s[i + 1][0], t[1]] : k === i + 1 ? [s[i][0], t[1]] : t)) as typeof s, V), "Two numbers in front are switched. Each number stays with its own power."]), [pt(s.slice(0, -1), V), "One term is missing."]], "The exponents go down from left to right, and each term keeps its sign.");
  }),
  retry((r, l) => {
    const v = pick(r, ["x", "n", "t", "a"]), a = int(r, 2, 9), b = int(r, 2, 15), c = int(r, 2, 9), s = pick(r, ["+", M]), k = int(r, 2, 4);
    const good: TCand[] = [[`${a}${up(v, k)} ${s} ${b}`, "All exponents are whole numbers."], [`${v}/${a} ${s} ${b}`, `${v}/${a} is 1/${a} times ${v}. A fraction in front of the letter is allowed.`], [`${up(v, k)} ${s} √${pick(r, [2, 3, 5, 7])}`, "The root belongs to a number, not to the letter."], [`0.${c}${v} ${s} ${up(v, k + 1)}`, "A decimal in front of the letter is allowed."]];
    const bad: TCand[] = [[`${a}/${v} ${s} ${b}`, "A letter under the line means a negative exponent."], [`${a}√${v} ${s} ${b}`, "The root of the letter means the exponent 1/2."], [`${b}${v}⁻${ex(k)} ${s} ${c}`, "A negative exponent is not allowed."], [`${c}^(${v}) ${s} ${b}`, "The letter stands in the exponent."], [`|${v}| ${s} ${c}`, "An absolute value is no power of the letter."]];
    const no = half(r), [G, B] = no ? [bad, good] : [good, bad], g = pick(r, G);
    return pickQ(r, l, no ? form(r, "Which expression is not a polynomial?", "Three of these are polynomials. Which one is not?") : form(r, "Which expression is a polynomial?", "Only one of these is a polynomial. Which one?"), g[0], some(r, B, 3), `${g[1]} In a polynomial, the exponents are 0, 1, 2 and so on.`);
  }),
  retry((r, l) => {
    const V = v1(r), a = z(r, 2, 9), b = z(r, 2, 12), c = z(r, 2, 12), e = z(r, 1, 9), f = z(r, 1, 9), three = half(r), p: Po = shuffled(r, [[a, 3, 0], [-a, 3, 0], [b, 2, 0], ...(three ? [[c, 1, 0], [e, 0, 0], [f, 0, 0]] : [[c, 1, 0], [e, 1, 0]])] as Po), s = nm(p); if (s.length !== (three ? 3 : 2) || p[0][0] < 0) return undefined;
    return nameQ(r, l, form(r, `Combine like terms in ${pt(p, V)}. Which name fits then?`, `What is ${pt(p, V)} called after you combine like terms?`), 2, s.length, 3, `It is ${pt(s, V)}: the terms with ${up(V[0], 3)} add up to 0. The highest exponent is 2, and there are ${s.length} terms.`);
  }),
  retry((r, l) => {
    const V = v2(r); if (half(r)) {
      const p = shuffled(r, Array.from({ length: 3 }, (): Tm => [z(r, 2, 9), int(r, 1, 6), int(r, 0, 5)])), D = p.map((t) => t[1] + t[2]), d = Math.max(...D), hi = Math.max(...p.map((t) => Math.max(t[1], t[2]))); if (nm(p).length < 3 || D.filter((x) => x === d).length > 1 || d === hi || d < 5) return undefined; const t = p[D.indexOf(d)];
      return nQ(r, l, form(r, `What is the degree of ${pt(p, V)}?`, `Which degree does the polynomial ${pt(p, V)} have?`), d, [[hi, "With two letters, add the exponents in each term first."], [D.reduce((x, y) => x + y), "Add the exponents only inside one term. The highest sum counts."], [D[0] === d ? D[1] : D[0], "Another term has a higher sum of exponents."], [3, "That is the number of terms, not the degree."]], `In ${tt(t, V)}, the exponents add up to ${t[1]} + ${t[2]} = ${d}. No other term has more.`);
    }
    const j = int(r, 2, 5), k = int(r, 2, 7), d = j + k, e = int(r, 2, d - 1), a = int(r, 2, 9), b = int(r, 2, 9), P = `${a}${V[0]}^(${"k"})${up(V[1], j)} ${pick(r, ["+", M])} ${b}${up(V[0], e)}`;
    return nQ(r, l, form(r, `The polynomial ${P} has the degree ${d}. What is k?`, `For which k does ${P} have the degree ${d}?`), k, [[d, `The exponent ${j} of ${V[1]} counts, too.`], [d - 1, `The exponent of ${V[1]} is ${j}, not 1.`], [d + j, `Subtract ${j} from the degree. Do not add it.`], [abs(d - e) || 1, `${e} is the degree of the other term.`], [j, `That is the exponent of ${V[1]}.`]], `The exponents of the first term add up to the degree: k + ${j} = ${d}.`);
  }),
];

// ======================= 7.1.2 add and subtract polynomials =======================
const askS = (r: Rnd, e: string) => form(r, `Add: ${e}. Which polynomial do you get?`, `Which polynomial is equal to ${e}?`), askD = (r: Rnd, e: string) => form(r, `Subtract: ${e}. Which polynomial do you get?`, `Which polynomial is equal to ${e}?`);
const upx = (p: Po, q: Po, V: LV): TCand => { const s = add(p, q); return [pt(nm(s.map((t): Tm => (t[1] + t[2] ? [t[0], t[1] * 2, t[2] * 2] : t))), V), "Like terms keep their exponent. Only the numbers in front are added."]; };
const adQ = (r: Rnd, l: Level, p: Po, q: Po, V: LV) => pq(r, l, askS(r, `${br(p, V)} + ${br(q, V)}`), pt(add(p, q), V), [upx(p, q, V), ...flips(add(p, q), V), [pt(add(p, [q[0]], sc(-1, q.slice(1))), V), "Add every term of the second polynomial. Only its own signs count."]], likes([...p, ...q], V));
const dfS = (p: Po, q: Po, V: LV): TCand[] => [[pt(add(p, sc(-1, [q[0]]), q.slice(1)), V), "The minus sign belongs to every term in the second parentheses, not only to the first one."], [pt(add(p, q), V), "That is the sum. Here the second polynomial is subtracted."], [pt(sub(q, p), V), "The order is switched: the second polynomial is subtracted from the first one."]];
const dfQ = (r: Rnd, l: Level, p: Po, q: Po, V: LV) => pq(r, l, askD(r, `${br(p, V)} ${M} ${br(q, V)}`), pt(sub(p, q), V), dfS(p, q, V), `Change every sign of the second polynomial, then combine: ${likes([...p, ...sc(-1, q)], V)}`, {}, flips(sub(p, q), V));
const asp: Gen[] = [
  retry((r, l) => { const V = v1(r), p = rnd3(r, 15), q = rnd3(r, 15); return add(p, q).length < 3 ? undefined : adQ(r, l, p, q, V); }),
  retry((r, l) => { const V = v1(r), p = rnd3(r, 15), q = rnd3(r, 15); return sub(p, q).length < 3 ? undefined : dfQ(r, l, p, q, V); }),
  retry((r, l) => {
    const V = v1(r), [d, e] = [pick(r, [4, 3]), 3], mk = (D: number[]): Po => D.map((k): Tm => [z(r, 2, 12), k, 0]), p = mk(shuffled(r, [d, 1, 0])), q = mk(shuffled(r, [e, d === 3 ? 2 : 1, d === 3 ? 1 : 0])), s = half(r), a = s ? add(p, q) : sub(p, q); if (a.length < 4 && !(d === 4 && a.length === 4)) return undefined;
    return s ? adQ(r, l, p, q, V) : dfQ(r, l, p, q, V);
  }),
  retry((r, l) => {
    const V = v1(r), p = rnd3(r, 12), q = rnd3(r, 12), s = add(p, q), m = half(r); if (s.length < 3) return undefined;
    if (m) return pq(r, l, form(r, `Which polynomial do you add to ${pt(p, V)} to get ${pt(s, V)}?`, `${br(p, V)} + ? = ${pt(s, V)}. Which polynomial is missing?`), pt(q, V), [[pt(add(s, p), V), "Subtract the known polynomial from the sum. Do not add it."], [pt(sub(p, s), V), "The order is switched: start with the sum, and subtract the known polynomial."], [pt(add(s, sc(-1, [p[0]]), p.slice(1)), V), "Subtract every term of the known polynomial, not only the first one."]], `Subtract the known polynomial from the sum: ${likes([...s, ...sc(-1, p)], V)}`, {}, flips(q, V));
    return pq(r, l, form(r, `Which polynomial do you subtract from ${pt(s, V)} to get ${pt(p, V)}?`, `${br(s, V)} ${M} ? = ${pt(p, V)}. Which polynomial is missing?`), pt(q, V), [[pt(add(s, p), V), "Take the result away from the first polynomial. Do not add it."], [pt(sub(p, s), V), "All signs are the other way around. Start with the first polynomial, and subtract the result."], [pt(add(s, sc(-1, [p[0]]), p.slice(1)), V), "Subtract every term of the result, not only the first one."]], `Subtract the result from the first polynomial: ${likes([...s, ...sc(-1, p)], V)}`, {}, flips(q, V));
  }),
  retry((r, l) => {
    const V = v2(r), mk = (): Po => [[z(r, 2, 12), 2, 0], [z(r, 2, 12), 1, 1], [z(r, 2, 12), 0, 2]], p = mk(), q = mk(), a = sub(p, q); if (a.length < 3) return undefined;
    return dfQ(r, l, p, shuffled(r, q), V);
  }),
  retry((r, l) => {
    if (half(r)) {
      const V = v1(r), p = rnd3(r, 9, 6), q = rnd3(r, 9, 6), w = rnd3(r, 9, 6), a = add(p, sc(-1, q), w); if (a.length < 3) return undefined; const e = `${br(p, V)} ${M} ${br(q, V)} + ${br(w, V)}`;
      return pq(r, l, form(r, `Which polynomial is equal to ${e}?`, `Combine ${e}. What do you get?`), pt(a, V), [[pt(sub(p, add(q, w)), V), "The minus sign belongs only to the second polynomial. The third one is added."], [pt(add(p, q, w), V), "The second polynomial is subtracted, not added."], [pt(add(p, sc(-1, [q[0]]), q.slice(1), w), V), "The minus sign belongs to every term of the second polynomial."]], `Change every sign of the second polynomial, then combine: ${likes([...p, ...sc(-1, q), ...w], V)}`, {}, flips(a, V));
    }
    const [n, , w] = pick(r, [["x phone cases", 0, "A company"], ["x bikes", 0, "A factory"], ["x concert tickets", 0, "A theater"], ["x game licenses", 0, "A studio"]] as const), a = int(r, 2, 6), b = int(r, 20, 60), c = int(r, 1, a - 1), d = int(r, 5, b - 5), f = 50 * int(r, 3, 18), R = po(a, b, 0), K = po(c, d, f), A = sub(R, K);
    return pq(r, l, form(r, `${w} sells ${n}. It takes in ${pt(R)} dollars and spends ${pt(K)} dollars. Which polynomial is the profit?`, `For ${n}, ${w.toLowerCase()} gets ${pt(R)} dollars and pays ${pt(K)} dollars. How much is left?`), pt(A), [[pt(add(R, sc(-1, [K[0]]), K.slice(1))), "The minus sign belongs to every term of the costs, not only to the first one."], [pt(add(R, K)), "The costs are taken away, not added."], [pt(add(R, sc(-1, K.slice(0, 2)), K.slice(2))), "The fixed costs are taken away, too."], [pt(sub(K, R)), "The order is switched: take the costs away from the money that comes in."]], `Take the costs away from the money that comes in: ${br(R)} ${M} ${br(K)}.`);
  }),
];

// ======================= 7.1.3 add and subtract polynomials using algebra tiles =======================
type T3 = [number, number, number];
const t3 = (t: T3) => po(...t), cnt = (t: T3, zp: T3 = [0, 0, 0]) => t.flatMap((n, i) => [Math.max(n, 0) + zp[i], Math.max(-n, 0) + zp[i]]), S3 = (sets: number[][], names?: string[]): CountPic => ({ kind: "atiles", sets, ...(names ? { names } : {}) });
const s3 = (r: Rnd, a: number, b: number, c: number): T3 => [z(r, 1, a), z(r, 1, b), z(r, 1, c)], p3 = (a: T3, b: T3, k = 1): T3 => [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2]];
const full = (t: T3) => t.every((x) => x);
const ast: Gen[] = [
  retry((r, l) => {
    const t = s3(r, 2, 3, 4), zp: T3 = [0, int(r, 1, 2), int(r, 0, 1)], n = cnt(t, zp), all: T3 = [t[0], n[2] + n[3], n[4] + n[5]];
    return pq(r, l, form(r, "Which polynomial do these algebra tiles show?", "Remove the zero pairs. Which polynomial is left?"), pt(t3(t)), [[pt(t3(all)), "A blue or green tile and a red one of the same size make 0. Remove these pairs first."], [pt(t3([t[0], -t[1], t[2]])), "Count the long tiles again. Red ones are negative."], [pt(t3([t[0], t[2], t[1]])), "The long tiles are x, and the small squares are 1."], [pt(t3([t[0], t[1], -t[2]])), "Count the small squares again. Red ones are negative."]], `After removing the pairs, these are left: ${list(t3(t).map((x) => tt(x)))}.`, { pic: S3([n]) }, flips(t3(t)));
  }),
  retry((r, l) => {
    const a = s3(r, 2, 4, 5), b = s3(r, 2, 4, 5), s = p3(a, b); if (!full(s)) return undefined;
    return pq(r, l, form(r, "Put both rows together. Which polynomial is the sum?", "Which polynomial is the sum of the two rows?"), pt(t3(s)), [[pt(t3(p3(a, b, -1))), "That is the difference. Here the rows are put together."], [pt(t3([s[0], abs(a[1]) + abs(b[1]), s[2]])), "Red tiles are negative. They cancel the same number of others."], [pt(t3([s[0], s[1], abs(a[2]) + abs(b[2])])), "Red squares are negative. They cancel the same number of others."]], `The rows show ${pt(t3(a))} and ${pt(t3(b))}. ${likes([...t3(a), ...t3(b)])}`, { pic: S3([cnt(a), cnt(b)], ["First", "Second"]) }, flips(t3(s)));
  }),
  retry((r, l) => {
    const a = s3(r, 2, 4, 5), b = s3(r, 2, 4, 5), m = a.map((x, i) => (x * b[i] < 0 ? Math.min(abs(x), abs(b[i])) : 0)), v = m[0] + m[1] + m[2], opp = m.filter(Boolean).length; if (v < 2 || opp < 2) return undefined;
    return nQ(r, l, form(r, "How many zero pairs do the two rows make together?", "Put the rows together. How many zero pairs can you remove?"), v, [[2 * v, "That is the number of single tiles. Two tiles make one zero pair."], [Math.max(...m), "There are zero pairs of more than one size."], [cnt(a).filter((_, i) => i % 2).reduce((x, y) => x + y, 0) + cnt(b).filter((_, i) => i % 2).reduce((x, y) => x + y, 0), "That is the number of red tiles. Not every red tile has a partner."]], `Pairs of the same size: ${list([["large squares", m[0]], ["long tiles", m[1]], ["small squares", m[2]]].filter((x) => x[1]).map(([t, n]) => `${n} of ${t}`))}.`, { pic: S3([cnt(a), cnt(b)], ["First", "Second"]) });
  }),
  retry((r, l) => {
    const a = s3(r, 3, 4, 5), b = s3(r, 2, 4, 5), s = p3(a, b, -1); if (!full(s)) return undefined;
    return pq(r, l, form(r, "Which polynomial is the first row minus the second?", "Subtract the second row from the first. What is left?"), pt(t3(s)), dfS(t3(a), t3(b), XY0), `The rows show ${pt(t3(a))} and ${pt(t3(b))}. Turn every tile of the second row over, then add: ${likes([...t3(a), ...sc(-1, t3(b))])}`, { pic: S3([cnt(a), cnt(b)], ["First", "Second"]) }, flips(t3(s)));
  }),
  retry((r, l) => {
    const a = s3(r, 2, 3, 4), b = s3(r, 2, 4, 6), s = p3(a, b); if (!full(s) || abs(s[0]) > 3 || abs(s[1]) > 5 || abs(s[2]) > 7) return undefined;
    return pq(r, l, form(r, "The rows show one polynomial and a sum. What was added?", "Which polynomial do you add to the first to get the sum?"), pt(t3(b)), [[pt(t3(p3(a, s))), "Subtract the first polynomial from the sum. Do not add them."], [pt(t3(p3(a, s, -1))), "The signs are the other way around: start with the sum."], [pt(t3([b[0], s[1] + a[1], s[2] + a[2]])), "Subtract every kind of tile, not only the large squares."]], `The sum is ${pt(t3(s))}, and the first polynomial is ${pt(t3(a))}. ${likes([...t3(s), ...sc(-1, t3(a))])}`, { pic: S3([cnt(a), cnt(s)], ["First", "Sum"]) }, flips(t3(b)));
  }),
  retry((r, l) => {
    const a = s3(r, 3, 6, 6), b = s3(r, 3, 6, 6), k = pick(r, [1, -1]), s = p3(a, b, k), sm = (t: T3) => full(t) && abs(t[0]) <= 2 && abs(t[1]) <= 3 && abs(t[2]) <= 4; if (!sm(s)) return undefined;
    const P = (t: T3) => ({ t: `Tiles for ${pt(t3(t))}`, pic: { kind: "atiles", sets: [cnt(t)], sm: true } as CountPic }), o = p3(a, b, -k), e = `${br(t3(a))} ${k > 0 ? "+" : M} ${br(t3(b))}`, w: [ReturnType<typeof P>, string][] = [];
    if (sm(o)) w.push([P(o), k > 0 ? "That is the difference, not the sum." : "That is the sum, not the difference."]); w.push([P([s[0], -s[1], s[2]]), "Look at the long tiles again. Their sign is wrong."], [P([s[0], s[1], -s[2]]), "Look at the small squares again. Their sign is wrong."], [P([-s[0], s[1], s[2]]), "Look at the large squares again. Their sign is wrong."]);
    return picQ(r, l, form(r, `Which tiles show ${e}?`, `Which tiles show the result of ${e}?`), P(s), w, `The result is ${pt(t3(s))}.`);
  }),
];

// ======================= 7.1.4 add polynomials to find perimeter =======================
type D2 = { a: [number, number]; b: [number, number]; t: string; at: "n" | "e" | "s" | "w" };
const afg = (polys: [[number, number][], 0 | 1 | 2][], dims: D2[]): Ex => ({ pic: { kind: "afig", polys, dims } as CountPic });
const rect = (w: string, h: string, W = 5, H = 2.6): Ex => afg([[[[0, 0], [W, 0], [W, H], [0, H]], 0]], [{ a: [0, H], b: [W, H], t: w, at: "n" }, { a: [0, 0], b: [0, H], t: h, at: "w" }]);
const trig = (b: string, l: string, r: string): Ex => afg([[[[0, 0], [5, 0], [1.9, 2.5]], 0]], [{ a: [0, 0], b: [5, 0], t: b, at: "s" }, { a: [0, 0], b: [1.9, 2.5], t: l, at: "w" }, { a: [5, 0], b: [1.9, 2.5], t: r, at: "e" }]);
/** an L: the whole width and height, and the two sides of the corner that is missing */
const lsh = (w: string, h: string, p: string, q: string): Ex => afg([[[[0, 0], [6, 0], [6, 1.7], [3.4, 1.7], [3.4, 3.9], [0, 3.9]], 0]], [{ a: [0, 0], b: [6, 0], t: w, at: "s" }, { a: [0, 0], b: [0, 3.9], t: h, at: "w" }, ...(p ? [{ a: [3.4, 1.7], b: [6, 1.7], t: p, at: "n" } as D2, { a: [3.4, 1.7], b: [3.4, 3.9], t: q, at: "e" } as D2] : [])]);
const len = (r: Rnd, a = 5, b = 9) => bi(int(r, 1, a), int(r, 1, 4) === 1 ? -int(r, 1, 4) : int(r, 1, b));
const mt = () => u("meters", "feet");
const askP = (r: Rnd, f: string) => form(r, `Which polynomial is the perimeter of this ${f}?`, `What is the perimeter of this ${f}?`);
const per: Gen[] = [
  retry((r, l) => {
    const w = len(r, 6, 12), h = half(r) ? len(r, 4, 9) : po(int(r, 1, 3), 0, int(r, 1, 9)), S = add(w, h), A = sc(2, S);
    return pq(r, l, askP(r, "rectangle"), pt(A), [[pt(S), "That is only one length and one width. A rectangle has two of each."], [pt(add(w, S)), "The two widths and the two lengths all count. One width is missing."], [pt(add(h, S)), "The two widths and the two lengths all count. One length is missing."], [pt(mu(w, h)), "That is the area. For the perimeter, add the four sides."]], `One length and one width together are ${pt(S)}. The perimeter is twice as much.`, rect(pt(w), pt(h)), [[pt(add(sc(2, [S[0]]), S.slice(1))), "Take every term twice, not only the first one."]]);
  }),
  retry((r, l) => {
    const [a, b, c] = [len(r, 6, 12), len(r), len(r)], A = add(a, b, c);
    return pq(r, l, askP(r, "triangle"), pt(A), [[pt(add(a, b)), "One side is missing. A triangle has three."], [pt(add(b, c)), "One side is missing. A triangle has three."], [pt(sc(2, A)), "Each side counts only once."], [pt(po(A[0][0] * 1, 0, 0).concat(A.slice(1))), "Adding terms with x gives terms with x, not with x²."]], `${likes([...a, ...b, ...c])}`, trig(pt(a), pt(b), pt(c)), flips(A));
  }),
  retry((r, l) => {
    const [a, b, c] = [len(r, 6, 12), len(r), len(r, 6, 12)], A = add(a, b, c), q = half(r);
    if (q) return pq(r, l, form(r, `The perimeter is ${pt(A)}. How long is the red side?`, `All sides together are ${pt(A)}. What is the red side?`), pt(c), [[pt(sub(A, a)), "Take away both sides you know, not only one of them."], [pt(sub(A, b)), "Take away both sides you know, not only one of them."], [pt(add(a, b)), "These are the two sides you know. Take them away from the perimeter."], [pt(add(A, sc(-1, a), b)), "Take away both sides you know."]], `The two known sides are ${pt(add(a, b))} together. Take that away from the perimeter.`, trig(pt(a), pt(b), "?"), flips(c));
    const P = sc(2, add(a, c));
    return pq(r, l, form(r, `The perimeter of a rectangle is ${pt(P)}. One side is ${pt(a)}. How long is the side next to it?`, `A rectangle has the perimeter ${pt(P)} and a side of ${pt(a)}. What is its other side?`), pt(c), [[pt(sub(P, a)), "Take away two sides of this length, and then take half of the rest."], [pt(sub(P, sc(2, a))), "That is two sides together. Take half of it."], [pt(add(a, c)), "That is half of the perimeter. Take away the side you know."]], `Half of the perimeter is ${pt(add(a, c))}. Take away ${pt(a)}.`, {}, flips(c));
  }),
  retry((r, l) => {
    const m = mt(), a = len(r, 6, u(12, 30)), b = len(r, 5, u(12, 30)), g = int(r, 2, u(4, 9)), S = sc(2, add(a, b)), A = sub(S, one(g)), [w, d, f] = pick(r, [["garden", "fence", "A gate"], ["dog park", "fence", "An entrance"], ["patio", "railing", "A door"], ["parking lot", "wall", "A driveway"]]); if (A.length < 2) return undefined;
    return pq(r, l, form(r, `A ${w} is (${pt(a)}) ${m} long and (${pt(b)}) ${m} wide. ${f} of ${g} ${m} needs no ${d}. How many ${m} of ${d} go around it?`, `A ${d} goes around a ${w} of (${pt(a)}) by (${pt(b)}) ${m}, but not across ${f.toLowerCase()} of ${g} ${m}. How many ${m} of ${d} are needed?`), pt(A), [[pt(S), `${f} needs no ${d}. Take away ${g}.`], [pt(sub(add(a, b), one(g))), "That is only one length and one width. Take two of each."], [pt(add(S, one(g))), `${f} is taken away, not added.`], [pt(sc(2, sub(add(a, b), one(g)))), `Take away the ${g} only once.`]], `The whole way around is ${pt(S)}. ${f} takes away ${g}.`, {}, flips(A));
  }),
  retry((r, l) => {
    const w = half(r) ? len(r, 7, 12) : po(int(r, 1, 4), int(r, 1, 6), int(r, 1, 9)), h = len(r, 6, 9), p = bi(1, int(r, 1, 6)), q = bi(1, int(r, 1, 6)), A = sc(2, add(w, h)); if (w[0][1] === 1 && (w[0][0] < 3 || h[0][0] < 3)) return undefined; if (h[0][0] < 3) return undefined;
    return pq(r, l, form(r, "All corners are right angles. What is the perimeter?", "Which polynomial is the perimeter? All corners are square."), pt(A), [[pt(add(w, h, p, q)), "Two sides have no label. They count, too."], [pt(sub(A, add(p, q))), "The missing corner does not make the way around shorter."], [pt(add(A, sc(2, add(p, q)))), "The two sides of the corner are parts of the whole width and height."], [pt(add(w, h)), "That is only half of the way around."]], `The sides on top add up to the whole width, and the sides on the right to the whole height. So it is twice ${pt(add(w, h))}.`, lsh(pt(w), pt(h), pt(p), pt(q)));
  }),
  retry((r, l) => {
    const m = mt(), a = bi(int(r, 2, 6), int(r, 1, 12)), b = half(r) ? bi(int(r, 1, 5), int(r, 1, 12)) : bi(int(r, 1, 5), -int(r, 1, 4)), x = int(r, 4, u(12, 25)), S = sc(2, add(a, b)), P = val(S, x), long = val(a, x), w = val(b, x), t = pick(r, ["sports field", "stage", "swimming pool", "store room", "courtyard"]); if (w < 3 || long <= w || P > 900) return undefined;
    const W = `The perimeter is ${pt(S)}, and ${pt(S)} = ${P} gives x = ${x}.`;
    if (half(r)) return nQ(r, l, form(r, `A ${t} is (${pt(a)}) ${m} long and (${pt(b)}) ${m} wide. Its perimeter is ${P} ${m}. What is x?`, `The sides of a ${t} are ${pt(a)} and ${pt(b)}, in ${m}. The way around it is ${P} ${m}. Find x.`), x, [[2 * x + (S[1]?.[0] ?? 0) / S[0][0], "Two lengths and two widths make the perimeter, not one of each."], [long, "That is the length. The question asks for x."], [w, "That is the width. The question asks for x."], [P / S[0][0], "Take away the number without x first."]], W);
    return nQ(r, l, form(r, `A ${t} is (${pt(a)}) ${m} long and (${pt(b)}) ${m} wide. Its perimeter is ${P} ${m}. How many ${m} long is it?`, `The sides of a ${t} are ${pt(a)} and ${pt(b)}, in ${m}. The way around it is ${P} ${m}. How many ${m} is the longer side?`), long, [[x, "That is x. Put it into the length."], [w, "That is the width, the shorter side."], [P / 2, "That is one length and one width together."], [a[0][0] * x, "The length also has a number without x."]], W);
  }),
];

// ======================= 7.2.1 multiply polynomials using area models =======================
const ag = (tops: string[], sides: string[], parts: string[][]): Ex => ({ pic: { kind: "agrid", tops, sides, parts } as CountPic }), tx = (p: Po) => p.map((t) => tt(t)), nil = (n: number, k: number) => Array.from({ length: n }, () => Array.from({ length: k }, () => ""));
const askA = (r: Rnd) => form(r, "Multiply the sides. Which polynomial is the whole area?", "Which polynomial is the sum of all parts?");
const bn = (r: Rnd, a: number, b: number) => bi(int(r, 1, a), z(r, 1, b));
const mam: Gen[] = [
  retry((r, l) => {
    const k = one(int(r, 2, 9), int(r, 1, 2)), p = rnd3(r, 9, 6), m = mg(r, k, p);
    return pq(r, l, askA(r), pt(m.a), [[pt([m.P[0], p[1], p[2]]), "Every part has the same height. Multiply it by each length above."], [pt(nm(p.map((t, i): Tm => [k[0][0] * t[0], i ? t[1] : t[1] + k[0][1], 0]))), "Multiply the letters, too: x times x is x²."], [pt(p.map((t): Tm => [k[0][0] + t[0] || 1, t[1] + k[0][1], 0])), "The numbers in front are multiplied, not added."]], m.w, ag(tx(p), tx(k), nil(1, 3)), flips(m.a));
  }),
  retry((r, l) => {
    const f = bn(r, 6, 9), g = half(r) ? bn(r, 6, 9) : po(int(r, 1, 5), 0, z(r, 1, 9)), i = int(r, 0, 1), j = int(r, 0, 1), P = f.map((s) => g.map((t) => tm(s, t))), A = P[i][j], c = P.map((q, a) => q.map((t, b) => (a === i && b === j ? "?" : tt(t)))), S = f[i], T = g[j];
    if (abs(A[0]) < 2) return undefined;
    return pq(r, l, form(r, "Which term belongs in the red box?", "One part of the area is missing. Which term is it?"), tt(A), [[tt([-A[0], A[1], 0]), "Check the signs of the two sides."], [tt([S[0] + T[0] || 2 * A[0], A[1], 0]), "The two sides are multiplied, not added."], [tt([A[0], A[1] ? A[1] - 1 : 1, 0]), "Look at the letters of the two sides again."], [tt([A[0], A[1] + 1, 0]), "Look at the letters of the two sides again."]], `The side on the left is ${tt(S)}, and the length above is ${tt(T)}. Multiply them.`, ag(tx(g), tx(f), c));
  }),
  retry((r, l) => { const f = bn(r, 5, 9), g = bn(r, 5, 9), m = ml(f, g); if (f[1][0] > 0 && g[1][0] > 0 && half(r)) return undefined; return pq(r, l, askA(r), pt(m.a), m.c, m.w, ag(tx(g), tx(f), nil(2, 2)), flips(m.a)); }),
  retry((r, l) => {
    const f = bn(r, 6, 9), g = half(r) ? bn(r, 6, 9) : po(int(r, 2, 6), 0, z(r, 2, 9)), P = f.map((s) => g.map((t) => tt(tm(s, t)))), top = half(r), i = int(r, 0, 1), A = top ? g[i] : f[i], o = top ? f[1 - 0] : g[1], s = tx(f), t = tx(g), c0 = top ? P[0][i] : P[i][0], d0 = top ? f[0] : g[0]; if (top) t[i] = "?"; else s[i] = "?"; if (abs(A[0]) < 2) return undefined;
    return pq(r, l, form(r, "Which term belongs at the red box?", "One side of the model is missing. Which term is it?"), tt(A), [[tt([-A[0], A[1], 0]), "Check the sign: side times side must give the part inside."], [tt([A[0], A[1] + 1, 0]), "Divide the letters, too: count how many factors x are left."], [tt([A[0], A[1] ? A[1] - 1 : 1, 0]), "Divide the letters, too: count how many factors x are left."], [tt([A[0] * d0[0] || 1, A[1], 0]), `Divide by the ${abs(d0[0])}, too.`], [tt(o), "That side is already there. Another one is missing."]], `The part ${c0} is ${paren(tt(d0))} times the missing side.`, ag(t, s, P));
  }),
  retry((r, l) => { const f = bn(r, 4, 6), g = rnd3(r, 7, 4), m = mg(r, f, g); if (m.a.length < 4) return undefined; return pq(r, l, askA(r), pt(m.a), m.c, m.w, ag(tx(g), tx(f), nil(2, 3)), flips(m.a)); }),
  retry((r, l) => {
    const f = bn(r, 5, 9), g = bn(r, 5, 9), P = f.map((s) => g.map((t) => tt(tm(s, t)))); if (!prim(f) || !prim(g) || pt(f) === pt(g)) return undefined; const [a, p, c, s] = [f[0][0], f[1][0], g[0][0], g[1][0]];
    return fQ(r, l, form(r, "Which product does this area model show?", "The sides are missing. Which product fits the four parts?"), [a, p, c, s], ["x", ""], 1, ag(["", ""], ["", ""], P), `The terms in each row have the factor on the left in common: ${tt(f[0])} and ${tt(f[1])}. Above stand ${tt(g[0])} and ${tt(g[1])}.`);
  }),
];

// ======================= 7.2.2 multiply polynomials =======================
const mpo: Gen[] = [
  retry((r, l) => {
    const V = v1(r), k = one(z(r, 2, 9), int(r, 1, 4)), p = nm(degs(r, 3, 4).map((d): Tm => [z(r, 1, 9), d, 0])), m = mg(r, k, p, V), e = `${tt(k[0], V)}${br(p, V)}`;
    return pq(r, l, askX(r, e), pt(m.a, V), [[pt([m.P[0], ...p.slice(1)], V), `Multiply ${tt(k[0], V)} by every term in the parentheses.`], [pt(nm(p.map((t): Tm => [k[0][0] * t[0], t[1] * k[0][1], 0])), V), "The exponents are added, not multiplied."], [pt(nm(p.map((t): Tm => [abs(k[0][0]) * t[0], t[1] + k[0][1], 0])), V), "The sign of the factor in front counts for every term."]], m.w, {}, flips(m.a, V));
  }),
  retry((r, l) => {
    const V = v2(r), k = one(z(r, 2, 9), int(r, 1, 3), int(r, 1, 3)), p: Po = [[int(r, 2, 9), int(r, 1, 3), int(r, 0, 2)], [z(r, 2, 9), int(r, 0, 2), int(r, 1, 3)]], a = nm(prods(k, p)); if (a.length < 2 || nm(p).length < 2) return undefined; const P = prods(k, p), t = (q: Po) => pt(nm(q), V);
    return pq(r, l, form(r, `Multiply ${tt(k[0], V)}${br(p, V)}. Which polynomial do you get?`, `Which polynomial is the product ${tt(k[0], V)}${br(p, V)}?`), t(P), [[t([P[0], p[1]]), `Multiply ${tt(k[0], V)} by both terms.`], [t(p.map((s): Tm => [s[0] * k[0][0], s[1] * k[0][1], s[2] * k[0][2]])), "The exponents of equal letters are added, not multiplied."], [t(p.map((s): Tm => [s[0] + k[0][0] || 1, s[1] + k[0][1], s[2] + k[0][2]])), "The numbers in front are multiplied, not added."]], `The products are ${list(tx2(P, V))}.`, {}, flips(a, V));
  }),
  retry((r, l) => { const V = v1(r), f = bn(r, 4, 7), g = rnd3(r, 7, 4), m = mg(r, f, g, V); if (m.a.length < 4) return undefined; return pq(r, l, askX(r, `${br(f, V)}${br(g, V)}`), pt(m.a, V), m.c, m.w, {}, flips(m.a, V)); }),
  retry((r, l) => {
    const V = v1(r), f = bn(r, 6, 9), g = rnd3(r, 9, 5), k = int(r, 1, 2), P = prods(f, g), h = P.filter((t) => t[1] === k), v = h[0][0] + h[1][0], T = up(V[0], k), e = `${br(f, V)}${br(g, V)}`; if (!v) return undefined;
    return iQ(r, l, form(r, `What is the coefficient of ${T} in the product ${e}?`, `Multiply ${e}. Which number stands in front of ${T}?`), v, [[h[0][0], `Two products give a term with ${T}. This is only one of them.`], [h[1][0], `Two products give a term with ${T}. This is only one of them.`], [h[0][0] - h[1][0], `Check the sign of the second product, ${tt(h[1], V)}.`], [-v, `The two terms with ${T} are ${tt(h[0], V)} and ${tt(h[1], V)}. Check the signs.`]], `The terms with ${T} are ${tt(h[0], V)} and ${tt(h[1], V)}. Together they are ${tt([v, k, 0], V)}.`);
  }),
  retry((r, l) => {
    const V = v1(r), F = [z(r, 1, 6), z(r, 1, 6), z(r, 1, 6)], a0 = pick(r, [1, 1, 2]), f = bi(a0, F[0]), g = bi(1, F[1]), h = bi(1, F[2]), q = mu(f, g), m = mg(r, h, q, V), n = F[0] * F[1] * F[2]; if (new Set(F).size < 3 || q.length < 3 || m.a.length < 4 || !prim(f)) return undefined;
    return pq(r, l, askX(r, `${br(f, V)}${br(g, V)}${br(h, V)}`), pt(m.a, V), [[pt(po(a0, 0, 0, n), V), "Only the first terms and the last terms are multiplied. Many products are missing."], ...m.c, [pt(q, V), "Those are only the first two factors. Multiply by the third one, too."]], `The first two factors give ${pt(q, V)}. Then multiply each of its terms by ${V[0]} and by ${Z(F[2])}.`, {}, flips(m.a, V));
  }),
  retry((r, l) => {
    const V = v1(r), a = int(r, 2, 6), b = z(r, 1, 9), f = bi(1, z(r, 1, 9)), g = bi(1, z(r, 1, 9)), A = mu(one(a, 1), bi(1, b)), B = mu(f, g), R = sub(A, B), e = `${tt([a, 1, 0], V)}${br(bi(1, b), V)} ${M} ${br(f, V)}${br(g, V)}`; if (B.length < 3 || R.length < 3) return undefined;
    return pq(r, l, form(r, `Which polynomial is equal to ${e}?`, `Simplify ${e}. What do you get?`), pt(R, V), [[pt(add(A, sc(-1, [B[0]]), B.slice(1)), V), "The minus sign belongs to every term of the second product."], [pt(add(A, B), V), "The second product is subtracted, not added."], [pt(sub(A, nm([B[0], B[2]])), V), "The middle terms of the second product are missing."], [pt(sub(nm([[a, 2, 0], [b, 0, 0]]), B), V), `Multiply ${tt([a, 1, 0], V)} by both terms.`]], `The products are ${pt(A, V)} and ${pt(B, V)}. Subtract every term of the second one.`, {}, flips(R, V));
  }),
];
function tx2(p: Po, V: LV) { return p.map((t) => tt(t, V)); }

// ======================= 7.2.3 multiply two binomials using algebra tiles =======================
type N2 = [number, number];
const RT = (top: N2, left: N2, o: { bare?: true; open?: true; sm?: true } = {}): CountPic => ({ kind: "atiles", top, left, ...o });
const b2n = (n: N2) => bi(n[0], n[1]);
/** the sides of a rectangle of tiles, the wider one on top */
const side2 = (r: Rnd, neg = 0): [N2, N2] => { const t: N2 = [int(r, 1, 3), int(r, 1, 4)], s: N2 = [int(r, 1, t[0] > 2 ? 1 : 2), int(r, 1, 3)]; if (neg) { if (neg > 1 || half(r)) t[1] *= -1; if (neg > 1 || t[1] > 0) s[1] *= -1; } return [t, s]; };
const okS = ([t, s]: [N2, N2]) => (t[0] > s[0] || (t[0] === s[0] && abs(t[1]) >= abs(s[1]))) && prim(b2n(t)) && prim(b2n(s)) && s[0] * 2 + abs(s[1]) <= 5 && t[0] * 2 + abs(t[1]) <= 7 && (t[0] !== s[0] || t[1] !== s[1]);
const mbt: Gen[] = [
  retry((r, l) => {
    const S = side2(r), [t, s] = S; if (!okS(S)) return undefined; const A = pr(XY0, b2n(t), b2n(s)), P = (a: N2, b: N2) => pr(XY0, b2n(a), b2n(b));
    return pq(r, l, form(r, "Which product do these algebra tiles show?", "Read the two sides. Which product is it?"), A, [[P([t[1], t[0]], s), "The long tiles are x, and the small squares are 1. Read the top side again."], [P(t, [s[1], s[0]]), "The long tiles are x, and the small squares are 1. Read the left side again."], [P([t[0], s[1]], [s[0], t[1]]), "The numbers of small squares are switched between the two sides."], [P([t[0], t[1] + 1], s), "Count the small squares on the top side again."], [`${pt(b2n(t))} + ${pt(b2n(s))}`, "That adds the two sides. The area is their product."]], `The top side is ${pt(b2n(t))}, and the left side is ${pt(b2n(s))}.`, { pic: RT(t, s) });
  }),
  retry((r, l) => {
    const S = side2(r), [t, s] = S; if (!okS(S)) return undefined; const m = ml(b2n(t), b2n(s)), [a, b, c] = m.a.map((x) => x[0]);
    return pq(r, l, form(r, "Count the tiles. Which polynomial is the whole area?", "Which polynomial do all these tiles show together?"), pt(m.a), [m.c[0], [pt(po(a, c, b)), "The long tiles are x, and the small squares are 1."], [pt(po(a, t[0] * s[1], c)), "There are long tiles that stand and long tiles that lie. Count both."], [pt(po(a, t[1] * s[0], c)), "There are long tiles that stand and long tiles that lie. Count both."], [pt(po(a, b, t[1] + s[1])), "Count all small squares inside the rectangle."]], `There are ${a} large, ${b} long and ${c} small tiles.`.replace("There are 1 large", "There is 1 large"), { pic: RT(t, s, { bare: true }) });
  }),
  retry((r, l) => {
    const S = side2(r), [t, s] = S; if (!okS(S)) return undefined; const lo = half(r), o = t[0] * s[1], n = t[1] * s[0], v = lo ? o + n : t[1] * s[1]; if (v < 3) return undefined;
    return nQ(r, l, lo ? form(r, "How many x-tiles belong in the empty rectangle?", "Fill the rectangle. How many x-tiles do you need?") : form(r, "How many 1-tiles belong in the empty rectangle?", "Fill the rectangle. How many 1-tiles do you need?"), v, lo ? [[o, "These are only the x-tiles that lie below each other. The others stand side by side."], [n, "These are only the x-tiles of one kind. The others count, too."], [t[0] + s[0], "Those x-tiles stand at the sides. Count the ones inside."], [t[1] * s[1], "That is the number of 1-tiles."], [t[0] * s[0], "That is the number of x²-tiles."]] : [[t[1] + s[1], "The 1-tiles inside make a small rectangle. Multiply its sides."], [o + n, "That is the number of x-tiles."], [t[0] * s[0], "That is the number of x²-tiles."]], `The sides are ${pt(b2n(t))} and ${pt(b2n(s))}, so the area is ${pt(mu(b2n(t), b2n(s)))}.`, { pic: RT(t, s, { open: true }) });
  }),
  retry((r, l) => {
    const S = side2(r, pick(r, [1, 1, 2])), [t, s] = S; if (!okS(S)) return undefined; const m = ml(b2n(t), b2n(s)); if (m.a.length < 3) return undefined;
    return pq(r, l, form(r, "Red tiles are negative. Which polynomial fills the space?", "Multiply the two sides. Which polynomial is the area?"), pt(m.a), m.c, `The sides are ${pt(b2n(t))} and ${pt(b2n(s))}. ${m.w}`, { pic: RT(t, s, { open: true }) }, flips(m.a));
  }),
  retry((r, l) => {
    const num = half(r), S = side2(r, num ? 1 : pick(r, [1, 2])), [t, s] = S; if (!okS(S)) return undefined; const m = ml(b2n(t), b2n(s)), o = t[0] * s[1], n = t[1] * s[0], v = Math.min(abs(o), abs(n));
    if (num) return v < 2 ? undefined : nQ(r, l, form(r, "How many zero pairs of x-tiles are inside the rectangle?", "How many pairs of x and −x can you remove inside?"), v, [[Math.max(abs(o), abs(n)), "Each pair needs one x and one −x. Count the kind that has fewer tiles."], [abs(o) + abs(n), "That is the number of single x-tiles. A pair has two of them."], [abs(t[1] * s[1]), "That is the number of small squares."], [abs(o + n), "That many x-tiles are left after removing the pairs."]], `Inside are ${o > 0 ? o : n} tiles with x and ${abs(o > 0 ? n : o)} with −x.`, { pic: RT(t, s) });
    if (m.a.length < 3) return undefined;
    return pq(r, l, form(r, "Remove the zero pairs. Which polynomial is the product?", "Which polynomial do all tiles inside show together?"), pt(m.a), [m.c[0], [pt(po(m.a[0][0], abs(o) + abs(n), t[1] * s[1])), "Red tiles are negative. Do not count them as positive ones."], [pt(po(m.a[0][0], o + n, -t[1] * s[1])), "Look at the color of the small squares inside again."], [pt(po(m.a[0][0], -(o + n), t[1] * s[1])), "Look at the color of the x-tiles inside again."], [pt(po(m.a[0][0], o, t[1] * s[1])), "Count the x-tiles that stand and those that lie."]], m.w, { pic: RT(t, s) });
  }),
  retry((r, l) => {
    const neg = half(r) ? 1 : 0, t: N2 = [int(r, 1, 2), int(r, 1, 3)], s: N2 = [1, int(r, 1, 3)]; if (neg) { if (half(r)) t[1] *= -1; else s[1] *= -1; } if (!prim(b2n(t)) || (t[0] === 1 && abs(t[1]) === abs(s[1]))) return undefined;
    const P = (a: N2, b: N2) => ({ t: `Tiles with the sides ${pt(b2n(a))} and ${pt(b2n(b))}`, pic: RT(a, b, { sm: true }) }), e = pr(XY0, b2n(t), b2n(s)), w: [ReturnType<typeof P>, string][] = [[P([t[0], -t[1]], s), "Look at the color of the small tiles on the top side."], [P(t, [1, -s[1]]), "Look at the color of the small tiles on the left side."]];
    if (abs(t[1]) !== abs(s[1]) && t[0] > 1) w.push([P([t[0], s[1]], [1, t[1]]), "The small tiles are switched between the two sides."]); w.push([P([3 - t[0], t[1]], s), "Count the x-tiles on the top side."]);
    return picQ(r, l, form(r, `Which tiles show the product ${e}?`, `You multiply ${e} with tiles. Which picture is right?`), P(t, s), w, `One side must be ${pt(b2n(t))}, and the other one ${pt(b2n(s))}.`);
  }),
];

// ======================= 7.2.4 multiply two binomials =======================
const mbi: Gen[] = [
  retry((r, l) => { const V = v1(r), f = bi(1, z(r, 2, 12)), g = bi(1, z(r, 2, 12)), m = ml(f, g, V); return m.a.length < 3 ? undefined : pq(r, l, askX(r, `${br(f, V)}${br(g, V)}`), pt(m.a, V), m.c, m.w); }),
  retry((r, l) => { const V = v1(r), f = bi(int(r, 2, 7), z(r, 1, 9)), g = bi(int(r, 1, 6), z(r, 1, 9)), m = ml(f, g, V); return m.a.length < 3 || pt(f) === pt(g) ? undefined : pq(r, l, askX(r, `${br(f, V)}${br(g, V)}`), pt(m.a, V), m.c, m.w); }),
  retry((r, l) => { const V = v2(r), f = b2(int(r, 1, 6), z(r, 1, 7)), g = b2(int(r, 1, 6), z(r, 1, 7)), m = ml(f, g, V); return m.a.length < 3 || pt(f) === pt(g) ? undefined : pq(r, l, form(r, `Multiply ${br(f, V)}${br(g, V)}. Which polynomial do you get?`, `Which polynomial is the product ${br(f, V)}${br(g, V)}?`), pt(m.a, V), m.c, m.w); }),
  retry((r, l) => {
    const c = int(r, 1, 4), k = z(r, 2, 12), s = z(r, 2, 12), f = `(${c === 1 ? "" : c}x + k)`, T = mu(bi(c, k), bi(1, s)); if (T.length < 3) return undefined; const e = `${f}${br(bi(1, s))} = ${pt(T)}`;
    return iQ(r, l, form(r, `For which k is ${e} always true?`, `Which number must k be, so that ${e}?`), k, [[-k, `k times ${paren(Z(s))} must give ${Z(k * s)}. Check the sign.`], [T[1][0], "That is the number of the middle term. It is the sum of two products."], [k * s, `That is the last number. Divide it by ${Z(s)}.`], [T[1][0] - c * s === k ? k * s - s : T[1][0] - s, `Take ${tt([c * s, 1, 0])} away from the middle term.`], [k * s - s, `The last number is a product: divide it by ${Z(s)}, do not subtract.`]], `The last number is ${paren(Z(k))} ${X} ${paren(Z(s))} = ${Z(k * s)}.`);
  }),
  retry((r, l) => {
    const V = v1(r), a = int(r, 1, 5), b = z(r, 1, 9), c = int(r, 1, 5), d = z(r, 1, 9), n = int(r, 2, 3), q = half(r), f: Po = [[a, n, 0], [b, 0, 0]], g: Po = q ? [[c, n, 0], [d, 0, 0]] : [[c, 1, 0], [d, 0, 0]], m = ml(f, g, V); if (m.a.length < (q ? 3 : 4) || pt(f) === pt(g)) return undefined;
    return pq(r, l, askX(r, `${br(f, V)}${br(g, V)}`), pt(m.a, V), [m.c[0], ...m.c.slice(1, 4), [pt(nm(prods(f, g).map((t, i): Tm => (i ? t : [t[0], q ? n * n + (n === 2 ? -1 : 0) : n, 0]))), V), "The exponents of the first terms are added."]], m.w);
  }),
  retry((r, l) => {
    if (half(r)) {
      const x = z(r, 2, 12), a = z(r, 2, 9), b = z(r, 2, 9), s = a + b, N = s * x + a * b; if (!s || !N || abs(s) < 2 || x === -a || x === -b) return undefined; const R = `x² ${N < 0 ? M : "+"} ${abs(N)}`;
      return iQ(r, l, form(r, `Solve ${pr(["x", ""], bi(1, a), bi(1, b))} = ${R}. What is x?`, `For which x is ${pr(["x", ""], bi(1, a), bi(1, b))} equal to ${R}?`), x, [[s * x, `That is ${tt([s, 1, 0])}. Divide by ${Z(s)}.`], [-x, "Check the signs when you solve for x."], [(N + a * b) / s, `Take the product ${Z(a * b)} away from both sides.`], [N - a * b - s, `Divide by ${Z(s)}. Do not subtract it.`]], `The left side is ${pt(mu(bi(1, a), bi(1, b)))}. The x² cancels, so ${tt([s, 1, 0])} = ${Z(s * x)}.`);
    }
    const c = int(r, 1, 4), a = z(r, 2, 9), b = z(r, 2, 9), f = bi(c, a), g = bi(1, b), T = mu(f, g); if (T.length < 3) return undefined; const e = `${br(f)}${br(g)}`, W = pt([T[0], T[2]]), n = pick(r, ["Kim", "Omar", "Ella", "Ravi"]);
    return pq(r, l, form(r, `${n} writes ${e} = ${W}. Which term is missing?`, `${n} multiplies ${e} and gets ${W}. Which term did ${n} forget?`), tt(T[1]), [[tt([-T[1][0], 1, 0]), "Check the signs of the two middle products."], [tt([c * b, 1, 0]), "There are two middle products. This is only one of them."], [tt([a, 1, 0]), "There are two middle products. This is only one of them."], [tt([c * b - a || 2 * a, 1, 0]), "The two middle products are added."], [tt([T[2][0], 1, 0]), "That is the product of the last numbers."]], `The middle products are ${tt([c * b, 1, 0])} and ${tt([a, 1, 0])}. Together they are ${tt(T[1])}.`);
  }),
];

// ======================= 7.3.1 multiply two binomials: special cases =======================
const sq2 = (f: Po, V: LV) => { const [F, , , L] = prods(f, f), m = prods(f, f)[1], T = nm(prods(f, f)); return { a: T, c: [[pt([F, L], V), "The middle term is missing: twice the product of the two terms."], [pt(nm([F, m, L]), V), `The middle term is twice the product: take ${tt(m, V)} two times.`], [pt(nm([F, [-2 * m[0], m[1], m[2]], L]), V), "Check the sign of the middle term."], [pt(nm([F, [2 * m[0], m[1], m[2]], [-L[0], L[1], L[2]]]), V), "The last term is a square, so it is positive."]] as TCand[], w: `The squares are ${tt(F, V)} and ${tt(L, V)}, and twice the product is ${tt([2 * m[0], m[1], m[2]], V)}.` }; };
const dq2 = (f: Po, V: LV) => { const [A, B] = f, F = tm(A, A), L = tm(B, B), m = tm(A, B), T: Po = [F, [-L[0], L[1], L[2]]]; return { a: T, c: [[pt([F, L], V), "One of the last terms is negative, so their product is negative."], [pt(nm([F, [-2 * abs(m[0]), m[1], m[2]], L]), V), "That is the square of the difference. Here one sign is plus."], [pt(nm([F, [2 * abs(m[0]), m[1], m[2]], [-L[0], L[1], L[2]]]), V), "The two middle products cancel. There is no middle term."], ...(abs(A[0]) > 1 ? [[pt([[abs(A[0]), F[1], F[2]], [-L[0], L[1], L[2]]], V), `Square the ${abs(A[0])}, too.`] as TCand] : []), ...(abs(B[0]) > 2 ? [[pt([F, [-2 * abs(B[0]), L[1], L[2]]], V), `Square the ${abs(B[0])}. Do not double it.`] as TCand] : [])] as TCand[], w: `The middle products cancel. The square of the first term minus the square of the second one is left.` }; };
const conj = (f: Po): Po => [f[0], [-f[1][0], f[1][1], f[1][2]]];
const msp: Gen[] = [
  retry((r, l) => { const V = v1(r), f = bi(int(r, 1, 7), z(r, 2, 12)), m = sq2(f, V); return prim(f) ? pq(r, l, askX(r, `${br(f, V)}²`), pt(m.a, V), m.c, m.w) : undefined; }),
  retry((r, l) => { const V = v1(r), f = bi(int(r, 1, 9), int(r, 2, 12)), m = dq2(f, V), [g, h] = shuffled(r, [f, conj(f)]); return prim(f) ? pq(r, l, askX(r, `${br(g, V)}${br(h, V)}`), pt(m.a, V), m.c, m.w) : undefined; }),
  retry((r, l) => {
    const V = v2(r), n = int(r, 1, 3), k = int(r, 1, 2), f: Po = [[int(r, 1, 6), n, 0], [z(r, 2, 7), 0, k]], s = half(r); if (!prim(f) || (abs(f[0][0]) === 1 && n === 1 && k === 1 && s)) return undefined; const m = s ? sq2(f, V) : dq2(f, V), T = s ? prods(f, f) : [], a = s ? pt([T[0], [2 * T[1][0], T[1][1], T[1][2]], T[3]], V) : pt(m.a, V);
    return pq(r, l, form(r, `Multiply ${s ? `${br(f, V)}²` : `${br(f, V)}${br(conj(f), V)}`}. Which polynomial do you get?`, `Which polynomial is equal to ${s ? `${br(f, V)}²` : `${br(conj(f), V)}${br(f, V)}`}?`), a, m.c, m.w);
  }),
  retry((r, l) => {
    const n = 10 * int(r, 3, 12), d = int(r, 1, 6), a = n - d, b = n + d, v = a * b;
    if (half(r)) return nQ(r, l, form(r, `Work out ${a} ${X} ${b} with a special product. What do you get?`, `${a} ${X} ${b} is a sum times a difference. What is its value?`), v, [[n * n + d * d, `Subtract the square of ${d}. Do not add it.`], [n * n, `That is ${n} ${X} ${n}. The square of ${d} is still missing.`], [n * n - 2 * d, `Subtract the square of ${d}, not twice ${d}.`], [v + 2 * d * d + 10, "Work out the two squares again."], [v - 10 * d, "The two middle products cancel. Only the squares count."]], `It is (${n} ${M} ${d})(${n} + ${d}), so ${cm(n * n)} ${M} ${d * d}.`);
    const s = pick(r, [1, -1]), m = n + s * d, w = m * m;
    return nQ(r, l, form(r, `Work out ${m}² with a special product. What do you get?`, `Write ${m} as ${n} ${s > 0 ? "+" : M} ${d} and square it. What is the value?`), w, [[n * n + d * d, `The middle term is missing: 2 ${X} ${n} ${X} ${d}.`], [n * n + s * n * d + d * d, `Take the product of ${n} and ${d} twice.`], [n * n - s * 2 * n * d + d * d, "Check the sign of the middle term."], [n * n + s * 2 * n * d - d * d, `The square of ${d} is added.`]], `It is ${cm(n * n)} ${s > 0 ? "+" : M} ${cm(2 * n * d)} + ${d * d}.`);
  }),
  retry((r, l) => {
    const a = int(r, 1, 6), k = z(r, 2, 12), T = mu(bi(a, k), bi(a, k)), A = a === 1 ? "x" : `${a}x`; if (a > 1 && gcd(a, abs(k)) > 1) return undefined;
    if (half(r)) return iQ(r, l, form(r, `For which k is (${A} + k)² = ${pt(T)} always true?`, `(${A} + k)² is ${pt(T)}. Which number is k?`), k, [[-k, `The middle term is 2 ${X} ${a === 1 ? "k" : `${a}k`} times x. Its sign is the sign of k.`], [T[1][0], "That is the number of the middle term, not k."], [T[1][0] / 2, a === 1 ? "Check the last number: it is the square of k." : `The middle term also has the factor ${a}.`], [T[2][0], "That is the square of k."], [2 * k, "The middle term has k twice. Take half."]], `The square of k is ${T[2][0]}, and the middle term is ${tt(T[1])}.`);
    const b = abs(k), P = `(${A} + ${b})(${A} ${M} ${b})`;
    return nQ(r, l, form(r, `${P} = ${tt([a * a, 2, 0])} ${M} n is always true. Which number is n?`, `For which n is ${P} equal to ${tt([a * a, 2, 0])} ${M} n for every x?`), b * b, [[b, `Square the ${b}.`], [2 * b, `Square the ${b}. Do not double it.`], [a * a * b * b, `The ${a} belongs to the first square only.`], [2 * a * b, "The two middle products cancel. The last number is a square."]], `The last numbers are ${b} and ${M}${b}. Their product is ${M}${b * b}, so n is ${b * b}.`);
  }),
  retry((r, l) => {
    const V = pick(r, [["x", "y"], ["a", "b"], ["m", "n"]] as LV[]), [x, y] = V, p = int(r, 2, 14), q = z(r, 2, 12), s = p + q, d = p - q, k = int(r, 0, 2), v = p * p + q * q; if (s < 3 || d === 0) return undefined;
    if (k === 0) return nQ(r, l, form(r, `${x} + ${y} = ${s} and ${x}${y} = ${Z(p * q)}. What is ${x}² + ${y}²?`, `Two numbers ${x} and ${y} have the sum ${s} and the product ${Z(p * q)}. What is ${x}² + ${y}²?`), v, [[s * s, `That is (${x} + ${y})². It also has the middle term 2${x}${y}.`], [s * s - p * q, `Take ${x}${y} away twice.`], [s * s + 2 * p * q, `Take 2${x}${y} away. Do not add it.`], [2 * s, "Squaring is not doubling."]], `(${x} + ${y})² is ${x}² + 2${x}${y} + ${y}². So take ${Z(2 * p * q)} away from ${s * s}.`);
    if (k === 1) { if (d < 2 || d === s) return undefined; return nQ(r, l, form(r, `${x} + ${y} = ${s} and ${x} ${M} ${y} = ${d}. What is ${x}² ${M} ${y}²?`, `Two numbers ${x} and ${y} have the sum ${s} and the difference ${d}. What is ${x}² ${M} ${y}²?`), s * d, [[s * s - d * d, `Multiply ${s} and ${d}. Do not square them.`], [s + d, `Multiply ${s} and ${d}. Do not add them.`], [d * d, `That is (${x} ${M} ${y})².`], [s * s, `That is (${x} + ${y})².`]], `${x}² ${M} ${y}² is the sum times the difference: ${s} ${X} ${d}.`); }
    const a = int(r, 2, 9), c = int(r, 1, 3), f = bi(c, a), e = `${br(f, [x, ""])}² ${M} ${br(conj(f), [x, ""])}²`, A = 4 * a * c, D = c * c;
    return pq(r, l, form(r, `Simplify ${e}. What do you get?`, `Which expression is equal to ${e}?`), `${A}${x}`, [[String(2 * a * a), `The squares of ${a} cancel. The middle terms are left.`], [`${A / 2}${x}`, "There are two middle terms, and the second one is subtracted with its minus sign."], [`${A}${x} + ${2 * a * a}`, `The squares of ${a} cancel, too.`], [`${2 * D}${x}² + ${2 * a * a}`, "That is the sum of the two squares. Here the second one is subtracted."]], `The squares cancel. What is left is ${A / 2}${x} minus ${M}${A / 2}${x}.`);
  }),
];

// ======================= 7.3.2 multiply polynomials to find area =======================
const cmt = () => u("centimeters", "inches");
const mar: Gen[] = [
  retry((r, l) => {
    const tr = half(r), k = int(r, 1, 4), b = tr ? bi(2 * k, 2 * z(r, 1, 6)) : bn(r, 6, u(9, 12)), h = bn(r, 5, u(9, 12)), m = ml(b, h), A = tr ? m.a.map((t): Tm => [t[0] / 2, t[1], t[2]]) : m.a; if (m.a.length < 3) return undefined;
    const pic = tr ? afg([[[[0, 0], [5, 0], [0, 2.6]], 0]], [{ a: [0, 0], b: [5, 0], t: pt(b), at: "s" }, { a: [0, 0], b: [0, 2.6], t: pt(h), at: "w" }]) : rect(pt(b), pt(h)); if (tr) (pic.pic as { rt?: unknown }).rt = [[[0, 0], [5, 0], [0, 2.6]]];
    return pq(r, l, form(r, `Which polynomial is the area of this ${tr ? "right triangle" : "rectangle"}?`, `What is the area of this ${tr ? "right triangle" : "rectangle"}?`), pt(A), tr ? [[pt(m.a), "That is the area of the whole rectangle. The triangle is half of it."], [pt(nm([A[0], A[2]])), "The middle terms are missing."], [pt([[A[0][0], 2, 0], ...m.a.slice(1)]), "Take half of every term."]] : [...m.c, [pt(sc(2, add(b, h))), "That is the perimeter. For the area, multiply the sides."]], tr ? `Half of the base is ${pt(sc(0.5, b))}. Multiply it by ${pt(h)}.` : m.w, pic, flips(A));
  }),
  retry((r, l) => {
    const [t, m] = pick(r, [["photo", cmt()], ["mirror", cmt()], ["screen", cmt()], ["room", mt()], ["terrace", mt()], ["solar panel", mt()]] as const), a = int(r, 1, 6), b = z(r, 1, u(9, 12)), f = bi(a, b), s = sq2(f, XY0); if (!prim(f)) return undefined;
    return pq(r, l, form(r, `The sides of a square ${t} are (${pt(f)}) ${m} long. What is its area in square ${m}?`, `A square ${t} is (${pt(f)}) ${m} wide. Which polynomial is its area in square ${m}?`), pt(s.a), [...s.c, [pt(sc(4, f)), "That is the perimeter. For the area, multiply the side by itself."]], s.w);
  }),
  retry((r, l) => {
    const w = bi(int(r, 2, 5), int(r, 2, u(9, 12))), h = bi(int(r, 1, 4), int(r, 2, u(9, 12))), hs = half(r) ? po(1, 0) : one(int(r, 2, 6)), T = mu(w, h), H = mu(hs, hs), A = sub(T, H); if (h[0][0] < 2 && hs[0][1]) return undefined; if (A.length < 3) return undefined;
    return pq(r, l, form(r, `A square with sides ${pt(hs)} is cut out. What area is left?`, `The white square has sides ${pt(hs)}. What is the blue area?`), pt(A), [[pt(T), "The square is cut out. Take its area away."], [pt(add(T, H)), "The area of the square is taken away, not added."], [pt(sub(T, sc(hs[0][1] ? 4 : 1, hs))), `The area of the square is ${pt(H)}.`], [pt(sub(nm([T[0], T[2]]), H)), "The middle terms of the large area are missing."]], `The whole rectangle is ${pt(T)}. Take away ${pt(H)}.`, afg([[[[0, 0], [5.4, 0], [5.4, 2.8], [0, 2.8]], 0], [[[2.1, 0.8], [3.3, 0.8], [3.3, 2], [2.1, 2]], 2]], [{ a: [0, 2.8], b: [5.4, 2.8], t: pt(w), at: "n" }, { a: [0, 0], b: [0, 2.8], t: pt(h), at: "w" }]));
  }),
  retry((r, l) => {
    const [t, e, m] = pick(r, [["pool", "path", mt()], ["lawn", "path", mt()], ["picture", "frame", cmt()], ["flower bed", "border", mt()]] as const), a = int(r, u(7, 12), u(20, 40)), b = int(r, 3, a - 2), T = mu(bi(2, a), bi(2, b)), all = half(r), A = all ? T : T.slice(0, 2), S = mu(bi(1, a), bi(1, b)), W = `With the ${e}, the sides are ${pt(bi(2, a))} and ${pt(bi(2, b))}.`;
    const q = form(r, `A ${t} is ${a} ${m} long and ${b} ${m} wide. A ${e} x ${m} wide goes all around it.`, `A ${e} x ${m} wide goes all around a ${t} of ${a} by ${b} ${m}.`);
    return pq(r, l, `${q} ${all ? `Which polynomial is the area of both together, in square ${m}?` : `Which polynomial is the area of the ${e} alone, in square ${m}?`}`, pt(A), [[pt(all ? S : S.slice(0, 2)), `The ${e} is on both sides, so each length grows by 2x.`], [pt(all ? T.slice(0, 2) : T), all ? `That is the area of the ${e} alone.` : `That is the area of both together. Take away the ${t}.`], [pt(all ? [T[0], T[2]] : T.slice(1, 2)), all ? "The middle terms are missing." : "The four corners are missing."], [pt([[1, 2, 0], ...A.slice(1)]), "2x times 2x is 4x²."]], all ? `${W} Multiply them.` : `${W} Together that is ${pt(T)}. Take away ${a * b} for the ${t}.`);
  }),
  retry((r, l) => {
    const w = bi(int(r, 2, 5), int(r, 2, 9)), h = bi(int(r, 2, 4), int(r, 2, 9)), xs = half(r), p = xs ? po(1, 0) : one(int(r, 2, 6)), q = xs ? bi(1, int(r, 1, 6)) : one(int(r, 2, 6)), T = mu(w, h), N = mu(p, q), A = sub(T, N); if (A.length < 3 || pt(p) === pt(q)) return undefined;
    return pq(r, l, form(r, "All corners are right angles. What is the area?", "Which polynomial is the area? All corners are square."), pt(A), [[pt(T), "One corner is missing. Take its area away."], [pt(add(T, N)), "The missing corner is taken away, not added."], [pt(sub(T, add(p, q))), "Multiply the two sides of the missing corner. Do not add them."], [pt(sub(nm([T[0], T[2]]), N)), "The middle terms of the large area are missing."]], `The full rectangle is ${pt(T)}, and the missing corner is ${pt(N)}.`, lsh(pt(w), pt(h), pt(p), pt(q)));
  }),
  retry((r, l) => {
    const m = mt(), t = pick(r, ["garden", "field", "courtyard", "playground"]), x = int(r, 5, u(20, 40)), a = int(r, 2, 9), b = int(r, 2, 9); if (a === b) return undefined; const les = half(r), B = les ? -Math.min(a, b) : b, s = (les ? Math.max(a, b) : a), S = s + B, N = S * x + s * B; if (N < 5 || S < 2 || x <= -B) return undefined;
    return nQ(r, l, les ? form(r, `A square ${t} gets ${s} ${m} longer and ${-B} ${m} narrower. Its area grows by ${N} square ${m}. How many ${m} long was each side?`, `One side of a square ${t} grows by ${s} ${m}, and the other one shrinks by ${-B} ${m}. The area grows by ${N} square ${m}. How long was a side, in ${m}?`) : form(r, `A square ${t} gets ${s} ${m} longer and ${B} ${m} wider. Its area grows by ${N} square ${m}. How many ${m} long was each side?`, `One side of a square ${t} grows by ${s} ${m}, and the other one by ${B} ${m}. The area grows by ${N} square ${m}. How long was a side, in ${m}?`), x, [[x + s, "That is the new length. The question asks for the old side."], [(N + s * B) / S, `The new area also has the product ${Z(s * B)}. Take it away.`], [N / S, `The new area also has the product ${Z(s * B)}.`], [x + B, "That is the new width. The question asks for the old side."], [S * x, `That is ${tt([S, 1, 0])}. Divide by ${S}.`]], `The new area minus x² is ${pt(bi(S, s * B))}. So ${tt([S, 1, 0])} = ${S * x}.`);
  }),
];

// ======================= 7.4.1 GCF of monomials =======================
const gM = (...m: Tm[]): Tm => m.reduce((a, b): Tm => [gcd(abs(a[0]), abs(b[0])), Math.min(a[1], b[1]), Math.min(a[2], b[2])]);
const gS = (m: Tm[], V: LV): TCand[] => {
  const g = gM(...m), hi = m.reduce((a, b): Tm => [1, Math.max(a[1], b[1]), Math.max(a[2], b[2])]), d = [2, 3, 5, 7].find((x) => g[0] % x === 0);
  return [[tt([g[0], hi[1], hi[2]], V), "Take the lowest exponent of each letter. The highest one does not divide every term."], [tt([m.reduce((a, t) => (a * t[0]) / gcd(a, t[0]), 1), g[1], g[2]], V), "That number is a common multiple. A common factor must divide every number."], ...(d ? [[tt([g[0] / d, g[1], g[2]], V), `That is a common factor, but the numbers have ${d} more in common.`] as TCand] : []), ...(g[1] > 1 ? [[tt([g[0], g[1] - 1, g[2]], V), `That is a common factor, but every term has one more ${V[0]}.`] as TCand] : []), [tt([g[0], 0, 0], V), "That is only the number. The letters have a common factor, too."]];
};
const mon = (r: Rnd, g: number, k: number[], hi: number, two = true): Tm => [g * pick(r, k), int(r, 1, hi), two ? int(r, 1, hi) : 0];
const askG = (r: Rnd, l: string[]) => form(r, `Which monomial is the GCF of ${list(l)}?`, `Find the greatest common factor (GCF) of ${list(l)}.`);
const lowW = (m: Tm[], V: LV) => { const g = gM(...m); return `The greatest number that divides ${list(m.map((t) => String(abs(t[0]))))} is ${g[0]}. ${g[2] ? `The lowest exponents are ${g[1]} for ${V[0]} and ${g[2]} for ${V[1]}` : `The lowest exponent of ${V[0]} is ${g[1]}`}.`; };
const gcm: Gen[] = [
  retry((r, l) => { const V = v1(r), g = int(r, 4, 15), a = mon(r, g, [2, 3, 4, 5, 7], 9, false), b = mon(r, g, [2, 3, 4, 5, 7], 9, false); if (gcd(a[0], b[0]) !== g || a[1] === b[1] || Math.min(a[1], b[1]) < 2) return undefined; return pq(r, l, askG(r, [tt(a, V), tt(b, V)]), tt(gM(a, b), V), gS([a, b], V), lowW([a, b], V)); }),
  retry((r, l) => { const V = v2(r), g = int(r, 3, 12), a = mon(r, g, [2, 3, 5, 7], 8), b = mon(r, g, [2, 3, 5, 7], 8); if (gcd(a[0], b[0]) !== g || (a[1] - b[1]) * (a[2] - b[2]) >= 0) return undefined; return pq(r, l, askG(r, [tt(a, V), tt(b, V)]), tt(gM(a, b), V), gS([a, b], V), lowW([a, b], V)); }),
  retry((r, l) => {
    const V = v2(r), g = int(r, 2, 12), K = some(r, [2, 3, 4, 5, 6, 7], 3), m = K.map((k): Tm => [g * k, int(r, 1, 7), int(r, 0, 5)]), G = gM(...m); if (G[0] !== g || G[1] < 2 || new Set(m.map((t) => t[1])).size < 2) return undefined;
    return pq(r, l, askG(r, m.map((t) => tt(t, V))), tt(G, V), [...gS(m, V), ...(m.some((t) => t[2]) && !G[2] ? [[tt([G[0], G[1], 1], V), `Not every term has the letter ${V[1]}.`] as TCand] : [])], lowW(m, V));
  }),
  retry((r, l) => {
    const V = v2(r), g = int(r, 3, 9), a: Tm = [g * pick(r, [2, 3, 4, 5]), int(r, 3, 8), int(r, 2, 6)], b: Tm = [g * pick(r, [2, 3, 5, 7]), int(r, 1, 8), int(r, 1, 6)], G = gM(a, b); if (G[0] !== g || (a[1] - b[1]) * (a[2] - b[2]) >= 0) return undefined;
    const o: Tm[] = [[b[0], a[1] + 1, b[2]], [b[0], b[1], a[2] + 1], [2 * a[0], b[1], b[2]], [g * 11, b[1] === a[1] ? 1 : b[1], b[2] + 1], [b[0] + 1, b[1], b[2]], [b[0], Math.max(1, b[1] - 1), b[2]]].map((t) => t as Tm).filter((t) => tt(gM(a, t)) !== tt(G));
    return pq(r, l, form(r, `The GCF of ${tt(a, V)} and a second monomial is ${tt(G, V)}. Which one can be the second?`, `Which monomial has the GCF ${tt(G, V)} with ${tt(a, V)}?`), tt(b, V), o.map((t): TCand => [tt(t, V), `Its GCF with ${tt(a, V)} is ${tt(gM(a, t), V)}.`]), lowW([a, b], V));
  }),
  retry((r, l) => {
    const V = v2(r), k = int(r, 2, 6), m = int(r, 1, 6), i = k + int(r, 1, 4), j = m + int(r, 1, 4), g = int(r, 3, 9), [c, d] = some(r, [2, 3, 5, 7], 2), A = `${c * g}${V[0]}^(k)${up(V[1], j)}`, B = `${d * g}${up(V[0], i)}${V[1]}^(p)`, G = tt([g, k, m], V); if (V[0] === "p") return undefined;
    return nQ(r, l, form(r, `The GCF of ${A} and ${B} is ${G}. What is k + p?`, `${A} and ${B} have the GCF ${G}. Find the sum k + p.`), k + m, [[i + j, "Those are the higher exponents. The GCF has the lower ones."], [k + j, `The exponent of ${V[1]} in the GCF is ${m}. That is p.`], [i + m, `The exponent of ${V[0]} in the GCF is ${k}. That is k.`], [k * m, "Add the two exponents. Do not multiply them."], [k, "That is only k. Add p, too."]], `The GCF has the lowest exponents. ${i} and ${j} are too high, so k = ${k} and p = ${m}.`);
  }),
  retry((r, l) => {
    const V = v1(r), g = int(r, 3, 12), a = mon(r, g, [2, 3, 5, 7, 8], 7, false), b = mon(r, g, [2, 3, 5, 7, 9], 7, false), G = gM(a, b), Q: Tm = [a[0] / G[0], a[1] - G[1], 0]; if (gcd(a[0], b[0]) !== g || a[1] <= b[1]) return undefined; const t = pick(r, ["rectangles", "posters", "fields"]);
    return pq(r, l, form(r, `Two ${t} have the areas ${tt(a, V)} and ${tt(b, V)}. Their common width is the GCF. How long is the first one?`, `The width of two ${t} is the GCF of their areas, ${tt(a, V)} and ${tt(b, V)}. What is the length of the first one?`), tt(Q, V), [[tt(G, V), "That is the width. Divide the first area by it."], [tt([b[0] / G[0], b[1] - G[1], 0], V), "That is the length of the second one."], [tt([Q[0], a[1], 0], V), "Divide the letters, too: subtract the exponents."], [tt([Q[0], Q[1] + 1, 0], V), `${V[0]} stands ${a[1]} times in the area and ${G[1]} ${G[1] === 1 ? "time" : "times"} in the width. Subtract.`], [tt([a[0] - G[0], Q[1], 0], V), "The numbers are divided, not subtracted."]], `The GCF is ${tt(G, V)}. Divide ${tt(a, V)} by it.`);
  }),
];

// ======================= 7.4.2 factor out a monomial =======================
const outS = (g: Tm, q: Po, V: LV): TCand[] => {
  const T = q.map((t) => tm(g, t)), G = tt(g, V), w = (p: Po) => `${G}${br(p, V)}`, o: TCand[] = [[w([q[0], ...T.slice(1)]), `Divide every term by ${G}, not only the first one.`]];
  const e = q.map((t, i): Tm => (i === 0 ? [t[0], t[1] + 1, t[2]] : t)); o.push([w(e), "Subtract the exponents of the first term again."]);
  for (const [t, m] of flips(q, V)) o.push([`${G}(${t})`, m]);
  o.push([w(q.map((t, i): Tm => [t[0], T[i][1], T[i][2]])), "Divide the letters, too: subtract the exponents."]);
  if (q.length > 2 || abs(q[q.length - 1][0]) !== 1) o.push([w(q.map((t, i): Tm => (i === q.length - 1 ? [t[0] + Math.sign(t[0]), t[1], t[2]] : t))), "Divide the last term again."]);
  const L = q[q.length - 1]; if (abs(L[0]) === 1 && !L[1] && !L[2]) o.unshift([q.length > 2 ? w(q.slice(0, -1)) : `${G} ${X} ${tt(q[0], V)}`, `${tt(T[T.length - 1], V)} divided by ${G} is ${tt(L)}. This term may not disappear.`]);
  return o;
};
const outW = (g: Tm, q: Po, V: LV) => `The GCF is ${tt(g, V)}. Divide each term by it: ${list(q.map((t) => tt(t, V)))}.`;
const askO = (r: Rnd, p: string) => form(r, `Factor out the GCF of ${p}. Which product do you get?`, `Which product shows ${p} with the GCF in front?`);
/** what stays in the parentheses has no common factor */
const rest = (r: Rnd, D: number[][], hi = 7): Po | undefined => { const q = D.map(([i, j], k): Tm => [k ? z(r, 1, hi) : int(r, 1, hi), i, j ?? 0]); return prim(q) ? q : undefined; };
const fom: Gen[] = [
  retry((r, l) => { const V = v1(r), g: Tm = [int(r, 2, 12), int(r, 1, 4), 0], q = rest(r, [[int(r, 1, 3)], [0]], 9); if (!q) return undefined; const T = q.map((t) => tm(g, t)); return pq(r, l, askO(r, pt(T, V)), `${tt(g, V)}${br(q, V)}`, outS(g, q, V), outW(g, q, V)); }),
  retry((r, l) => { const V = v1(r), g: Tm = [int(r, 2, 9), int(r, 1, 4), 0], q = rest(r, pick(r, [[[2], [1], [0]], [[3], [1], [0]], [[3], [2], [0]]]), 7); if (!q) return undefined; const T = q.map((t) => tm(g, t)); return pq(r, l, askO(r, pt(T, V)), `${tt(g, V)}${br(q, V)}`, outS(g, q, V), outW(g, q, V)); }),
  retry((r, l) => { const V = v2(r), g: Tm = [int(r, 2, 9), int(r, 1, 3), int(r, 1, 3)], q = rest(r, half(r) ? [[int(r, 1, 3), 0], [0, int(r, 1, 3)]] : [[2, 0], [1, 1], [0, 2]], 8); if (!q) return undefined; const T = q.map((t) => tm(g, t)); return pq(r, l, askO(r, pt(T, V)), `${tt(g, V)}${br(q, V)}`, outS(g, q, V), outW(g, q, V)); }),
  retry((r, l) => {
    const V = v1(r), g: Tm = [int(r, 2, 12), int(r, 1, 4), 0], q = rest(r, [[int(r, 2, 4)], [1], [0]], 8); if (!q) return undefined; if (half(r)) q[2][0] = Math.sign(q[2][0]); const T = q.map((t) => tm(g, t)), G = tt(g, V), L = q[2];
    return pq(r, l, form(r, `${pt(T, V)} = ${G}( ? ). Which polynomial belongs in the parentheses?`, `You take ${G} out of ${pt(T, V)}. What stays in the parentheses?`), pt(q, V), [...(abs(L[0]) === 1 ? [[pt(q.slice(0, 2), V), `${tt(T[2], V)} divided by ${G} is ${tt(L)}. This term may not disappear.`] as TCand] : []), [pt([q[0], ...T.slice(1)], V), `Divide every term by ${G}, not only the first one.`], [pt(q.map((t, i): Tm => [t[0], T[i][1], 0]), V), "Divide the letters, too: subtract the exponents."], [pt([[q[0][0], q[0][1] + 1, 0], ...q.slice(1)], V), "Subtract the exponents of the first term again."]], `Divide each term by ${G}.`, {}, flips(q, V));
  }),
  retry((r, l) => {
    const V = v1(r), g: Tm = [-int(r, 2, 9), int(r, 1, 3), 0], q = rest(r, [[2], [1], [0]], 8); if (!q || (q[1][0] > 0 && q[2][0] > 0)) return undefined; const T = q.map((t) => tm(g, t)), G = tt(g, V), W = (p: Po, k = g) => `${tt(k, V)}${br(p, V)}`;
    return pq(r, l, form(r, `Factor out ${G} from ${pt(T, V)}. Which product do you get?`, `Write ${pt(T, V)} as a product with ${G} in front. Which one is right?`), W(q), [[W([q[0], ...sc(-1, q.slice(1))]), "A negative factor in front changes every sign in the parentheses."], [W(q, [-g[0], g[1], 0]), "The factor in front is negative."], [W([q[0], ...T.slice(1)]), `Divide every term by ${G}, not only the first one.`], [W([q[0], q[1], [-q[2][0], 0, 0]]), "Check the sign of the last term."]], `Divide each term by ${G}: ${list(q.map((t) => tt(t, V)))}.`, {}, [[W([q[0], [-q[1][0], 1, 0], q[2]]), "Check the sign of the middle term."]]);
  }),
  retry((r, l) => {
    const V = v1(r), n = pick(r, [4, 6, 8, 10, 12, 15, 18, 20]), g: Tm = [n, int(r, 2, 4), 0], q = rest(r, [[int(r, 1, 2)], [0]], 7); if (!q || dsq(q)) return undefined; const T = q.map((t) => tm(g, t)), P = pt(T, V), d = [2, 3, 5].find((k) => n % k === 0)!;
    if (half(r)) { const W = (p: Tm): string => `${tt([n / p[0], g[1] - p[1], 0], V)}${br(q.map((t) => tm(p, t)), V)}`; return pickQ(r, l, form(r, `Which product is ${P}, factored completely?`, `All four products are equal to ${P}. Which one is factored completely?`), W([1, 0, 0]), [[W([d, 0, 0]), `The terms in the parentheses still have the factor ${d} in common.`], [W([1, 1, 0]), `The terms in the parentheses still have the factor ${V[0]} in common.`], [W([d, 1, 0]), `The terms in the parentheses still have ${d}${V[0]} in common.`]], outW(g, q, V)); }
    const w: Tm = [d * pick(r, [1, 2]), pick(r, [1, 2]), 0]; if (n % w[0] || w[1] > g[1]) return undefined; const Q = q.map((t) => tm([n / w[0], g[1] - w[1], 0], t)), s = tt(w, V);
    return pq(r, l, form(r, `A rectangle has the area ${P} and the width ${s}. Which polynomial is its length?`, `The area of a rectangle is ${P}. One side is ${s}. How long is the other side?`), pt(Q, V), [[pt([Q[0], T[1]], V), "Divide both terms of the area by the width."], [pt(sub(T, [w]), V), "Divide the area by the width. Do not subtract."], [pt(Q.map((t, i): Tm => [t[0], T[i][1], 0]), V), "Divide the letters, too: subtract the exponents."], [pt(q, V), `That is what is left after taking out ${tt(g, V)}. The width is only ${s}.`]], `Divide both terms by ${s}.`, {}, flips(Q, V));
  }),
];

// ======================= 7.5.1 factor quadratics with leading coefficient 1 =======================
/** three near numbers that do not work, 0 to 3 of them below v */
const side4 = (r: Rnd, v: number, ok: (n: number) => boolean) => { const k = pick(r, [0, 1, 2, 3]), f = (s: number, n: number) => [1, 2, 3, 4, 5, 6, 7, 8].map((i) => v + s * i).filter((x) => x && ok(x)).slice(0, n), l = [...f(-1, k), ...f(1, 3 - k)]; return l.length < 3 ? [] : l; };
const fq1: Gen[] = [
  retry((r, l) => { const V = v1(r), p = int(r, 2, 12), q = int(r, 2, 12), s = pick(r, [1, 1, -1]); return p === q ? undefined : fQ(r, l, askF(r, pt(mu(bi(1, s * p), bi(1, s * q)), V)), [1, s * p, 1, s * q], V); }),
  retry((r, l) => { const V = v1(r), p = int(r, 1, 12), q = -int(r, 1, 12); return p === -q ? undefined : fQ(r, l, askF(r, pt(mu(bi(1, p), bi(1, q)), V)), [1, p, 1, q], V); }),
  retry((r, l) => {
    const V = v1(r), p = z(r, 2, 14), q = z(r, 2, 14), T = mu(bi(1, p), bi(1, q)); if (abs(p) === abs(q)) return undefined; const P = pt(T, V), F = (n: number) => pt(bi(1, n), V);
    if (half(r)) return pq(r, l, form(r, `One factor of ${P} is ${F(p)}. Which is the other one?`, `${P} is ${br(bi(1, p), V)} times another binomial. Which one?`), F(q), [[F(-q), `Then the last number would be ${Z(-p * q)}.`], [F(p + q), `That uses the middle term. The product of the two numbers must be ${Z(p * q)}.`], [F(p * q), `Divide the last number by ${Z(p)}.`], [F(q + p > 0 ? q + 1 : q - 1), `Multiply back: ${Z(p)} times this number is not ${Z(p * q)}.`]], `The product of the two numbers is ${Z(p * q)}, so the second one is ${Z(q)}. The sum is ${Z(p + q)}, as it must be.`);
    const o = shuffled(r, [...new Set([-p, -q, p + q, ...pairs(p * q).flat()])]).filter((n) => n !== p && n !== q && n !== 0);
    return pq(r, l, form(r, `Which binomial is a factor of ${P}?`, `${P} is a product of two binomials. Which one is a factor of it?`), F(p), o.slice(0, 5).map((n): TCand => [F(n), p * q % n === 0 ? `The other number would be ${Z((p * q) / n)}, but then the sum is ${Z(n + (p * q) / n)}, not ${Z(p + q)}.` : `${Z(p * q)} cannot be divided by ${Z(n)}.`]), `It is ${pr(V, bi(1, p), bi(1, q))}: the numbers have the product ${Z(p * q)} and the sum ${Z(p + q)}.`);
  }),
  retry((r, l) => {
    const p = z(r, 2, 15), q = z(r, 1, 15), c = p * q, b = p + q; if (abs(p) === abs(q) || abs(c) < 12) return undefined; const P = pt(po(1, b, c)), A = `${Z(p)} and ${Z(q)}`, w = (x: number, y: number, t: string): TCand => [`${Z(x)} and ${Z(y)}`, t];
    const o = pairs(c).filter(([x, y]) => x + y !== b && !(x === -p && y === -q) && !(x === -q && y === -p)), s = int(r, 1, 3);
    return pickQ(r, l, form(r, `To factor ${P}, you need two numbers. Which ones?`, `Which two numbers help you factor ${P}?`), A, [w(-p, -q, `Their product is ${Z(c)}, but their sum is ${Z(-b)}.`), ...some(r, o, 2).map(([x, y]) => w(x, y, `Their product is ${Z(c)}, but their sum is ${Z(x + y)}.`)), ...(p + s && q - s && p + s !== q ? [w(p + s, q - s, `Their sum is ${Z(b)}, but their product is ${Z((p + s) * (q - s))}.`)] : [])], `Their product is ${Z(c)}, and their sum is ${Z(b)}.`);
  }),
  retry((r, l) => { const V = v2(r), p = z(r, 2, 12), q = z(r, 2, 12), T = mu(b2(1, p), b2(1, q)); return abs(p) === abs(q) ? undefined : fQ(r, l, askF(r, pt(T, V)), [1, p, 1, q], V); }),
  retry((r, l) => {
    const p = z(r, 2, 12), q = z(r, 2, 12), b = p + q, c = p * q; if (!b || abs(p) === abs(q)) return undefined;
    if (half(r)) {
      const o: [number, string][] = side4(r, b, (n) => !can(1, n, c)).map((n): [number, string] => [n, `No two whole numbers have the product ${Z(c)} and the sum ${Z(n)}.`]);
      return o.length < 3 ? undefined : pickQ(r, l, form(r, `For which b can x² + bx ${c < 0 ? M : "+"} ${abs(c)} be factored with whole numbers?`, `x² + bx ${c < 0 ? M : "+"} ${abs(c)} is a product of two binomials with whole numbers. Which value can b have?`), Z(b), shuffled(r, o).map(([n, t]): TCand => [Z(n), t]), `${Z(p)} and ${Z(q)} have the product ${Z(c)} and the sum ${Z(b)}.`);
    }
    const o: [number, string][] = side4(r, c, (n) => !can(1, b, n) && n * c > 0).map((n): [number, string] => [n, `No two whole numbers have the sum ${Z(b)} and the product ${Z(n)}.`]);
    return o.length < 3 ? undefined : pickQ(r, l, form(r, `For which c can ${pt(po(1, b, 0))} + c be factored with whole numbers?`, `${pt(po(1, b, 0))} + c is a product of two binomials with whole numbers. Which value can c have?`), Z(c), shuffled(r, o).map(([n, t]): TCand => [Z(n), t]), `${Z(p)} and ${Z(q)} have the sum ${Z(b)} and the product ${Z(c)}.`);
  }),
];

// ======================= 7.6.1 factor quadratics with other leading coefficients =======================
/** four numbers for (ax + p)(cx + q) with a middle term, no common factor */
const four = (r: Rnd, A: number[], C: number[], hi: number, sg: () => number): number[] | undefined => { const a = pick(r, A), c = pick(r, C), p = sg() * int(r, 1, hi), q = sg() * int(r, 1, hi); return prim(bi(a, p)) && prim(bi(c, q)) && a * q + c * p && !(a === c && p === q) ? [a, p, c, q] : undefined; };
const T4 = ([a, p, c, q]: number[]) => mu(bi(a, p), bi(c, q)), sgn = (r: Rnd) => () => (half(r) ? 1 : -1);
const fqa: Gen[] = [
  retry((r, l) => { const V = v1(r), n = four(r, [2, 3, 5, 7], [1], 9, () => 1); return n && fQ(r, l, askF(r, pt(T4(n), V)), n, V); }),
  retry((r, l) => { const V = v1(r), n = four(r, [2, 3, 5, 7], [1], 9, sgn(r)); return n && (n[1] < 0 || n[3] < 0) ? fQ(r, l, askF(r, pt(T4(n), V)), n, V) : undefined; }),
  retry((r, l) => { const V = v1(r), n = four(r, [2, 3, 4, 5], [2, 3, 4], 7, sgn(r)); return n && fQ(r, l, askF(r, pt(T4(n), V)), n, V); }),
  retry((r, l) => {
    const n = four(r, [2, 3, 4], [1, 2, 3], 7, sgn(r)); if (!n) return undefined; const [a, p, c, q] = n, T = T4(n), P = pt(T), A = a * c, C = p * q, m = a * q, k = c * p, b = m + k; if (m === -k || abs(m) === abs(k) || T.length < 3) return undefined;
    if (half(r)) {
      const w = (x: number, y: number): TCand => [`${Z(x)} and ${Z(y)}`, x * y === A * C ? `Their product is ${Z(A * C)}, but their sum is ${Z(x + y)}.` : `Their product is ${Z(x * y)}. It must be ${A} times ${Z(C)}.`], o = pairs(A * C).filter(([x, y]) => x + y !== b && x + y !== -b);
      return pickQ(r, l, form(r, `To factor ${P}, you split the middle term. Which two numbers do you use?`, `You factor ${P} by splitting ${tt(T[1])}. Which two numbers do you need?`), `${Z(m)} and ${Z(k)}`, [w(-m, -k), ...some(r, o, 2).map(([x, y]) => w(x, y)), ...(m - 1 && k + 1 && m - 1 !== k ? [w(m - 1, k + 1)] : [])].filter(([, t]) => t) as TCand[], `The product must be ${A} times ${paren(Z(C))}, so ${Z(A * C)}, and the sum must be ${Z(b)}.`);
    }
    const F = (x: number, y: number) => pt(bi(x, y));
    return pq(r, l, form(r, `One factor of ${P} is ${F(a, p)}. Which is the other one?`, `${P} is (${F(a, p)}) times another binomial. Which one?`), F(c, q), [[F(c, -q), `Then the last number would be ${Z(-C)}.`], [F(c + 1, q), `The first terms must give ${tt(T[0])}.`], [F(A, q), `Divide ${tt(T[0])} by ${tt([a, 1, 0])}.`], [F(c, C), `Divide the last number by ${Z(p)}.`], [F(c, q + Math.sign(q)), `${Z(p)} times the missing number must be ${Z(C)}.`]], `The first terms give ${tt(T[0])}, and the last ones ${Z(C)}. The middle term is ${tt(T[1])}, as it must be.`);
  }),
  retry((r, l) => {
    const V = v1(r), n = four(r, [2, 3, 5], [1, 1, 2], 7, sgn(r)); if (!n) return undefined; const k = pick(r, [-1, -1, 2, 3, -2, 4]), T = sc(k, T4(n)); if (T.length < 3) return undefined;
    return fQ(r, l, askC(r, pt(T, V)), n, V, k, {}, `First take ${k === -1 ? "the minus sign" : Z(k)} out: ${pt(T4(n), V)} is left. The middle terms of its product are ${tt([n[0] * n[3], 1, 0], V)} and ${tt([n[1] * n[2], 1, 0], V)}.`);
  }),
  retry((r, l) => {
    if (half(r)) { const V = v2(r), n = four(r, [2, 3, 5], [1, 2, 3], 7, sgn(r)); return n && fQ(r, l, askF(r, pt(mu(b2(n[0], n[1]), b2(n[2], n[3])), V)), n, V); }
    const n = four(r, [2, 3, 4, 5], [1, 2, 3], 9, () => 1); if (!n) return undefined; const T = T4(n), F = (x: number, y: number) => pt(bi(x, y)), [a, p, c, q] = n, t = pick(r, ["rectangular park", "rectangular roof", "rectangular stage", "rectangular field"]);
    return pq(r, l, form(r, `A ${t} has the area ${pt(T)} and the width ${F(a, p)}. Which binomial is its length?`, `The area of a ${t} is ${pt(T)}. It is ${F(a, p)} wide. How long is it?`), F(c, q), [[F(c, q + p), "The last numbers are multiplied: divide by the number in the width."], [F(abs(a * c - a) || c + 1, q), "The first terms are multiplied: divide, do not subtract."], [F(c, q + 1), `The product of the last numbers must be ${p * q}.`], [F(q, c), "The two numbers of the length are switched."], [F(c, -q), `Then the last number of the area would be ${M}${p * q}.`]], `${tt([a, 1, 0])} times ${tt([c, 1, 0])} is ${tt(T[0])}, and ${p} times ${q} is ${p * q}. The middle term fits, too.`);
  }),
];

// ======================= 7.6.2 factor by grouping =======================
/** (a x² + b)(c x + d): four terms */
const grp = (r: Rnd, A: number, B: number, D: number, sg: () => number) => { const f: Po = [[int(r, 1, A), 2, 0], [sg() * int(r, 2, B), 0, 0]], g = bi(int(r, 1, A), sg() * int(r, 1, D)); return prim(f) && prim(g) && !dsq(f) ? { f, g, T: prods(f, g).sort((s, t) => t[1] - s[1]) } : undefined; };
const gBad = (f: Po, g: Po, V: LV): TCand[] => [[pr(V, conj(f), g), `Check the sign of ${tt(f[1], V)}: it comes from the last two terms.`], [pr(V, f, conj(g)), `Check the sign of ${tt(g[1], V)}: it stands in both groups.`], [pr(V, conj(f), conj(g)), "Both signs are wrong. Multiply back to check."], [pr(V, [f[0], g[1]], [g[0], f[1]]), "The two numbers are switched. Multiply back to check."]];
const gW = (f: Po, g: Po, V: LV) => `The groups are ${tt(f[0], V)}${br(g, V)} and ${tt(f[1], V)}${br(g, V)}. Take the common factor ${pt(g, V)} out.`;
const fgr: Gen[] = [
  retry((r, l) => { const V = v1(r), a = int(r, 2, 9), b = z(r, 2, 9), c = int(r, 1, 5), f = bi(c, b), g = bi(1, z(r, 1, 1) * a); if (pt(f) === pt(g) || !prim(f)) return undefined; const e = `${tt([c, 1, 0], V)}${br(g, V)} ${b < 0 ? M : "+"} ${abs(b)}${br(g, V)}`; return pq(r, l, askF(r, e), pr(V, f, g), [[`${pr(V, f, g)}²`, "The common factor is taken out once. It does not stay twice."], [pr(V, conj(f), g), `The second group has the factor ${Z(b)}.`], [pr(V, f, conj(g)), `The common factor is ${pt(g, V)}.`], [pr(V, one(c * b, 1), g), "The two factors in front are added, not multiplied."]], `Both parts have the factor ${pt(g, V)}. In front of it stand ${tt([c, 1, 0], V)} and ${Z(b)}.`); }),
  retry((r, l) => { const V = v1(r), G = grp(r, 1, 9, 9, () => 1); if (!G || abs(G.f[1][0]) === abs(G.g[1][0])) return undefined; return pq(r, l, form(r, `Factor ${pt(G.T, V)} by grouping. Which product is it?`, `Which product do you get for ${pt(G.T, V)} by grouping?`), pr(V, G.f, G.g), gBad(G.f, G.g, V), gW(G.f, G.g, V)); }),
  retry((r, l) => { const V = v1(r), G = grp(r, 4, 7, 7, sgn(r)); if (!G || (G.f[1][0] > 0 && G.g[1][0] > 0) || G.f[0][0] * G.g[0][0] === 1) return undefined; return pq(r, l, form(r, `Factor ${pt(G.T, V)} by grouping. Which product is it?`, `Which product do you get for ${pt(G.T, V)} by grouping?`), pr(V, G.f, G.g), gBad(G.f, G.g, V), gW(G.f, G.g, V)); }),
  retry((r, l) => {
    const V = v1(r), G = grp(r, 3, 9, 9, sgn(r)); if (!G) return undefined; const { f, g, T } = G, b = f[1][0], P = pt(T, V), k = half(r), F = tt(f[0], V);
    if (k) return pq(r, l, form(r, `${P} = ${F}${br(g, V)} ${b < 0 ? M : "+"} ${abs(b)}( ? ). What belongs in the second parentheses?`, `You group ${P} as ${F}${br(g, V)} ${b < 0 ? M : "+"} ${abs(b)}( ? ). Which binomial is missing?`), pt(g, V), [[pt(conj(g), V), b < 0 ? "A minus sign in front changes both signs in the parentheses." : "Check the sign of the last term."], [pt(T.slice(2), V), `Divide both terms by ${Z(b)}.`], [pt([g[0], T[3]], V), `Divide the last term by ${Z(b)}, too.`], [pt([T[2], g[1]], V), `Divide the term with ${V[0]} by ${Z(b)}, too.`]], `The last two terms are ${pt(T.slice(2), V)}. Divided by ${Z(b)}, they give the same binomial as in the first group.`);
    return iQ(r, l, form(r, `You group ${P} as ${F}${br(g, V)} + n${br(g, V)}. Which number is n?`, `${P} = ${F}${br(g, V)} + n${br(g, V)}. What is n?`), b, [[-b, `n times ${pt(g, V)} must give ${pt(T.slice(2), V)}. Check the sign.`], [T[2][0], `Then the term with ${V[0]} fits only if the binomial starts with ${V[0]} alone.`], [T[3][0], `That is the last number. Divide it by ${Z(g[1][0])}.`], [g[1][0], "That number stands in the parentheses."], [T[2][0] + g[0][0], `The term with ${V[0]} is a product.`]], `n times ${pt(g, V)} must give ${pt(T.slice(2), V)}.`);
  }),
  retry((r, l) => {
    const V = v2(r), a = int(r, 1, 4), b = z(r, 2, 9), c = int(r, 1, 4), d = z(r, 2, 9), f = bi(a, b), g: Po = [[c, 0, 1], [d, 0, 0]]; if (!prim(f) || !prim(g) || abs(b) === abs(d)) return undefined; const P = prods(f, g), T = half(r) ? P : [P[0], P[2], P[1], P[3]];
    return pq(r, l, form(r, `Factor ${pt(T, V)} by grouping. Which product is it?`, `Which product do you get for ${pt(T, V)} by grouping?`), pr(V, f, g), [[pr(V, conj(f), g), `Check the sign of the term with ${V[1]}.`], [pr(V, f, conj(g)), `Check the sign of the term with ${V[0]}.`], [pr(V, conj(f), conj(g)), "Both signs are wrong. Multiply back to check."], [pr(V, [f[0], g[1]], [g[0], f[1]]), "The two numbers are switched. Multiply back to check."]], `The terms with ${V[1]} give ${tt(g[0], V)}${br(f, V)}, and the others ${tt(g[1], V)}${br(f, V)}.`);
  }),
  retry((r, l) => {
    const a = int(r, 1, 3), k = z(r, 2, 9), d = z(r, 2, 9), t = k * d, s = a * d;
    if (half(r)) return iQ(r, l, form(r, `For which k is ${pt(bi(1, d))} a factor of ${pt([[a, 3, 0], [s, 2, 0]])} + kx ${t < 0 ? M : "+"} ${abs(t)}?`, `${pt([[a, 3, 0], [s, 2, 0]])} + kx ${t < 0 ? M : "+"} ${abs(t)} has the factor ${pt(bi(1, d))}. What is k?`), k, [[-k, `k times ${Z(d)} must give ${Z(t)}. Check the sign.`], [t, `That is the last number. Divide it by ${Z(d)}.`], [d, "That number stands in the common factor."], [t - d, `Divide ${Z(t)} by ${Z(d)}. Do not subtract.`], [s, "That number stands in front of x²."]], `The first group is ${tt([a, 2, 0])}${br(bi(1, d))}. So the last two terms are k${br(bi(1, d))}, and k is ${Z(t)} ÷ ${paren(Z(d))}.`);
    const m = pick(r, [2, 3, 4, 5]), V = v1(r), G = grp(r, 2, 7, 7, sgn(r)); if (!G) return undefined; const x = int(r, 0, 1), K = one(m, x), T = mu(K, G.T), pre = tt([m, x, 0], V);
    if (G.f[0][0] === 1 && G.f[1][0] < 0 && isI(Math.sqrt(-G.f[1][0]))) return undefined;
    return pq(r, l, askC(r, pt(T, V)), pr(V, K, G.f, G.g), gBad(G.f, G.g, V).map(([o, w]): TCand => [`${pre}${o}`, w]), `First take ${pre} out: ${pt(G.T, V)} is left. ${gW(G.f, G.g, V)}`);
  }),
];

// ======================= 7.6.3 factor quadratics using algebra tiles =======================
const loose = (t: N2, s: N2) => { const p = mu(b2n(t), b2n(s)); return S3([cnt([p[0][0], p[1][0], p[2][0]])]); };
const facT = (r: Rnd, l: Level, q: string, t: N2, s: N2, pic: CountPic, w: string) => { const Q = mu(b2n(t), b2n(s)), P = (a: N2, b: N2): TCand => [pr(XY0, b2n(a), b2n(b)), why2(b2n(a), b2n(b), Q, ["x", ""])], c = t[1] * s[1], o = pairs(c).filter(([x, y]) => abs(x) !== abs(t[1]) && abs(x) !== abs(s[1]) && x * t[1] > 0 && y).map(([x, y]) => P([t[0], x], [s[0], y])); return pq(r, l, q, pr(XY0, b2n(t), b2n(s)), [P([t[0], s[1]], [s[0], t[1]]), ...o, P([t[0], t[1] + 1], s), P(t, [s[0], s[1] + 1])], w, { pic }, [P([t[0], -t[1]], [s[0], -s[1]]), P([t[0] + 1, t[1]], s)]); };
const fqt: Gen[] = [
  retry((r, l) => { const S = side2(r), [t, s] = S; if (!okS(S)) return undefined; return facT(r, l, form(r, "Which factors are the two sides of this rectangle?", "Read the sides of the rectangle. Which product is it?"), t, s, RT(t, s, { bare: true }), `The top side is ${pt(b2n(t))}, and the left side is ${pt(b2n(s))}.`); }),
  retry((r, l) => { const t: N2 = [1, int(r, 2, 5)], s: N2 = [1, int(r, 1, 3)]; if (t[1] <= s[1] || t[1] * s[1] > 10) return undefined; return facT(r, l, form(r, "All these tiles make one rectangle. What are its sides?", "Build a rectangle from all tiles. Which product is it?"), t, s, loose(t, s), `The tiles show ${pt(mu(b2n(t), b2n(s)))}. Its small squares make a rectangle of ${t[1]} by ${s[1]}, and ${t[1]} + ${s[1]} = ${t[1] + s[1]} long tiles stand at its sides.`); }),
  retry((r, l) => { const t: N2 = [int(r, 2, 3), int(r, 1, 5)], s: N2 = [1, int(r, 1, 4)], b = t[0] * s[1] + t[1]; if (!prim(b2n(t)) || b > 9 || t[1] * s[1] > 8) return undefined; return facT(r, l, form(r, "All these tiles make one rectangle. What are its sides?", "Build a rectangle from all tiles. Which product is it?"), t, s, loose(t, s), `The tiles show ${pt(mu(b2n(t), b2n(s)))}. One side has ${t[0]} long tiles, and the other one has 1.`); }),
  retry((r, l) => {
    const m = int(r, 2, 4), v = m * m, h = int(r, 0, Math.min(4, v - 3)), n = v - h; if (n < 3) return undefined;
    return nQ(r, l, form(r, `How many ${h ? "more " : ""}1-tiles make a full square with these?`, `These tiles become a square. How many 1-tiles are missing?`), n, [[v, h ? `Some 1-tiles are already there: ${h}. Count only the missing ones.` : "Work out the square again."].filter(() => h > 0) as [number, string], [2 * m, "That is the number of long tiles. Half of them stand on each side."], [4 * v - h, "Half of the long tiles stand on each side of the large square."], [m, "That is the number of long tiles on one side. The gap is a square with this side."]].filter((x) => x.length) as [number, string][], `Put ${m} long tiles on each side of the large square. The corner needs ${m} by ${m} small squares, so ${v}.${h ? ` There are already ${h}.` : ""}`, { pic: S3([[1, 0, 2 * m, 0, h, 0]]) });
  }),
  retry((r, l) => { const S = side2(r, pick(r, [1, 2])), [t, s] = S; if (!okS(S)) return undefined; const Q = mu(b2n(t), b2n(s)); if (Q.length < 3) return undefined; const P = (a: N2, b: N2): TCand => [pr(XY0, b2n(a), b2n(b)), why2(b2n(a), b2n(b), Q, ["x", ""])]; return pq(r, l, form(r, "Red tiles are negative. Which product has this area?", "Which factors belong to the sides of this rectangle?"), pr(XY0, b2n(t), b2n(s)), [P([t[0], -t[1]], [s[0], -s[1]]), P([t[0], abs(t[1])], [s[0], abs(s[1])]), P([t[0], -t[1]], s), P(t, [s[0], -s[1]]), P([t[0], s[1]], [s[0], t[1]])], `The top side is ${pt(b2n(t))}, and the left side is ${pt(b2n(s))}. Together the tiles show ${pt(Q)}.`, { pic: RT(t, s, { bare: true }) }); }),
  retry((r, l) => {
    const t: N2 = [int(r, 1, 2), int(r, 1, 4)], s: N2 = [1, int(r, 1, 3)], Q = mu(b2n(t), b2n(s)); if (!prim(b2n(t)) || (t[0] === 1 && t[1] <= s[1])) return undefined; const c = t[1] * s[1], b = Q[1][0];
    const P = (a: N2, d: N2) => ({ t: `Rectangle with the sides ${pt(b2n(a))} and ${pt(b2n(d))}`, pic: RT(a, d, { bare: true, sm: true }) }), W = (a: N2, d: N2): [ReturnType<typeof P>, string] => [P(a, d), `This rectangle shows ${pt(mu(b2n(a), b2n(d)))}.`], w = [W([t[0], s[1]], [1, t[1]]), W([t[0], t[1] + 1], s), W(t, [1, s[1] + 1]), W([t[0], c], [1, 1]), W([3 - t[0], t[1]], s)].filter(([p]) => { const k = /sides (.+) and (.+)/.exec(p.t)!; return !eqW(`(${k[1]})(${k[2]})`, pt(Q)); }).filter(([p]) => { const q = p.pic as { top: N2; left: N2 }; return q.top[1] <= 5 && q.left[1] <= 4; });
    return w.length < 3 ? undefined : picQ(r, l, form(r, `Which rectangle shows the factors of ${pt(Q)}?`, `You factor ${pt(Q)} with tiles. Which rectangle is right?`), P(t, s), w, `It needs ${Q[0][0]} large, ${b} long and ${c} small tiles.`);
  }),
];

// ======================= 7.7.1 factor quadratics: special cases =======================
const dS = (A: Tm, B: Tm, V: LV, k = 1): TCand[] => { const f: Po = [A, B], K = one(k), n = (p: Po) => pr(V, K, p, p), F = tm(A, A), L = tm(B, B); return [[n(conj(f)), `That has a middle term, ${tt([-2 * A[0] * B[0], A[1], B[2]], V)}.`], [n(f), `That has a middle term, ${tt([2 * A[0] * B[0], A[1], B[2]], V)}, and the last term is positive.`], ...(A[0] > 1 ? [[pr(V, K, [F0(F, A), B], conj([F0(F, A), B])), `Take the square root of ${F[0]}.`] as TCand] : []), ...(B[0] > 1 ? [[pr(V, K, [A, [L[0], B[1], B[2]]], conj([A, [L[0], B[1], B[2]]])), `Take the square root of ${L[0]}.`] as TCand] : [])]; };
const F0 = (F: Tm, A: Tm): Tm => [F[0], A[1], A[2]];
const fsp: Gen[] = [
  retry((r, l) => { const V = v1(r), f = bi(int(r, 1, 9), int(r, 2, 12)); if (!prim(f)) return undefined; return pq(r, l, askF(r, pt(mu(f, conj(f)), V)), pr(V, f, conj(f)), dS(f[0], f[1], V), `Both terms are squares: of ${tt(f[0], V)} and of ${tt(f[1], V)}. A difference of squares is a sum times a difference.`); }),
  retry((r, l) => { const V = v1(r), f = bi(int(r, 1, 7), z(r, 2, 12)); if (!prim(f)) return undefined; const T = mu(f, f), a = abs(f[1][0]), n = f[0][0]; return pq(r, l, askF(r, pt(T, V)), pr(V, f, f), [[pr(V, conj(f), conj(f)), `The sign of the middle term is the sign in the parentheses.`], [pr(V, f, conj(f)), "That has no middle term, and the last number is negative."], [pr(V, bi(n, a * a), bi(n, Math.sign(f[1][0]) * a * a)), `Take the square root of ${a * a}.`], [pr(V, bi(n, Math.sign(f[1][0]) * (a + 1)), bi(n, Math.sign(f[1][0]) * (a - 1))), "The first and the middle term fit, but not the last one."]], `The ends are squares: of ${tt(f[0], V)} and of ${a}. The middle term is twice their product, with ${f[1][0] < 0 ? "a minus" : "a plus"} sign.`); }),
  retry((r, l) => {
    const V = v2(r), s = half(r), n = int(r, 1, 2), A: Tm = [int(r, 1, 7), n, 0], B: Tm = [int(r, 2, 9), 0, 1], f: Po = [A, B]; if (!prim(f)) return undefined;
    if (s) return pq(r, l, askF(r, pt([tm(A, A), [-B[0] * B[0], 0, 2]], V)), pr(V, f, conj(f)), dS(A, B, V), `Both terms are squares: of ${tt(A, V)} and of ${tt(B, V)}. A difference of squares is a sum times a difference.`);
    const g = half(r) ? f : conj(f), T = [tm(g[0], g[0]), [2 * g[0][0] * g[1][0], n, 1] as Tm, tm(g[1], g[1])]; return pq(r, l, askF(r, pt(T, V)), pr(V, g, g), [[pr(V, conj(g), conj(g)), "The sign of the middle term is the sign in the parentheses."], [pr(V, g, conj(g)), "That has no middle term, and the last term is negative."], [pr(V, [g[0], [g[1][0] * B[0], 0, 1]], [g[0], [g[1][0] * B[0], 0, 1]]), `Take the square root of ${B[0] * B[0]}.`], [pr(V, [[A[0] + 1, n, 0], g[1]], [[A[0] + 1, n, 0], g[1]]), `Take the square root of ${tt(T[0], V)} again.`]], `The ends are squares: of ${tt(A, V)} and of ${tt(B, V)}. The middle term is twice their product.`);
  }),
  retry((r, l) => {
    const a = int(r, 1, 6), b = int(r, 2, 12), k = 2 * a * b; if (gcd(a, b) > 1) return undefined;
    if (half(r)) return nQ(r, l, form(r, `For which positive k is ${tt([a * a, 2, 0])} + kx + ${b * b} the square of a binomial?`, `${tt([a * a, 2, 0])} + kx + ${b * b} is a perfect square, and k is positive. What is k?`), k, [[a * b, "The middle term is twice the product."], [b, a === 1 ? "The middle term is twice this number." : `The middle term has the factors 2 and ${a}, too.`], [b * b, "That is the last number. Use its square root."], [2 * b * a * a, `Use the square root of ${a * a}.`], [2 * k, "The middle term has the product only twice."]], `The roots of the ends are ${tt([a, 1, 0])} and ${b}. The middle term is twice their product.`);
    const s = pick(r, ["+", M]); return nQ(r, l, form(r, `Which number c makes ${tt([a * a, 2, 0])} ${s} ${k}x + c a perfect square?`, `${tt([a * a, 2, 0])} ${s} ${k}x + c is the square of a binomial. What is c?`), b * b, [[b, "That is the number in the parentheses. Square it."], [(k / 2) ** 2, a === 1 ? "Work out half of the middle number again." : `The middle number also has the factor ${a}. Divide by it first.`], [k * k, "Take half of the middle number before you square it."], [2 * b, "Square the number. Do not double it."]], `The middle number is 2 ${X} ${a} ${X} ${b}, so c is the square of ${b}.`);
  }),
  retry((r, l) => {
    const V = v1(r); if (half(r)) {
      const a = int(r, 2, 5), b = pick(r, [1, 1, 1, 2, 3]), A: Tm = [b, 1, 0], f: Po = [A, [a, 0, 0]], G: Po = [[b * b, 2, 0], [a * a, 0, 0]], H = conj(G), T: Po = [[b ** 4, 4, 0], [-(a ** 4), 0, 0]]; if (!prim(f)) return undefined;
      return cq(r, l, askC(r, pt(T, V)), pr(V, G, f, conj(f)), [[pr(V, G, H), `That is right so far, but ${pt(H, V)} is a difference of squares, too.`]], [[pr(V, f, conj(f), f, conj(f)), `${pt(G, V)} is a sum of squares. It has no factors with whole numbers.`], [pr(V, H, f, conj(f)), "One factor has a plus sign between the squares."], [pr(V, G, f, f), "The last two factors need different signs."], [pr(V, G, conj(f), conj(f)), "The last two factors need different signs."]], `It is a difference of squares, ${pr(V, G, H)}, and ${pt(H, V)} is one again.`);
    }
    const k = int(r, 2, 7), f = bi(int(r, 1, 4), int(r, 2, 9)); if (!prim(f) || isI(Math.sqrt(k))) return undefined; const d = half(r), g = half(r) ? f : conj(f), T = sc(k, d ? mu(f, conj(f)) : mu(g, g)), I2 = T.map((t): Tm => [t[0] / k, t[1], 0]), A = d ? pr(V, one(k), f, conj(f)) : pr(V, one(k), g, g);
    return cq(r, l, askC(r, pt(T, V)), A, [[pr(V, one(k), I2), `That is right so far, but ${pt(I2, V)} can be factored, too.`]], d ? [...dS(f[0], f[1], V, k), [pr(V, f, conj(f)), `The common factor ${k} is missing.`]] : [[pr(V, one(k), conj(g), conj(g)), "The sign of the middle term is the sign in the parentheses."], [pr(V, one(k), g, conj(g)), "That has no middle term."], [pr(V, g, g), `The common factor ${k} is missing.`]], `First take ${k} out: ${pt(I2, V)} is left. That is a ${d ? "difference of squares" : "perfect square"}.`);
  }),
  retry((r, l) => {
    if (half(r)) { const n = pick(r, [50, 100, 200, 40, 60, 80, 90]), d = 2 * int(r, 2, 19), a = (n + d) / 2, b = (n - d) / 2; if (b < 5) return undefined; return nQ(r, l, form(r, `Work out ${a}² ${M} ${b}² by factoring. What do you get?`, `${a}² ${M} ${b}² is a difference of squares. What is its value?`), n * d, [[d * d, `That is the square of ${d}. Multiply the difference by the sum.`], [n + d, "Multiply the sum and the difference. Do not add them."], [2 * n, "The squares are not doubled. Multiply the sum and the difference."], [n * d + 100, "Work out the sum and the difference again."], [n * d - 100, "Work out the sum and the difference again."], [n * n, `That is the square of the sum, ${n}.`]], `The sum is ${n}, and the difference is ${d}. Multiply them.`); }
    const V = v1(r), a = int(r, 1, 5), b = int(r, 2, 9), c = int(r, 2, 9), d = int(r, 2, 9); if (gcd(a, b) > 1 || c === d) return undefined; const S: Po = [[a * a, 2, 0], [b * b, 0, 0]], f = bi(1, c), g = bi(1, z(r, 1, 1) * d), h = bi(a, z(r, 1, 1) * b);
    return pickQ(r, l, form(r, "Which polynomial cannot be factored with whole numbers?", "Three of these can be factored with whole numbers. Which one cannot?"), pt(S, V), [[pt(mu(f, conj(f)), V), `It is a difference of squares: ${pr(V, f, conj(f))}.`], [pt(mu(g, g), V), `It is a perfect square: ${pr(V, g, g)}.`], [pt(mu(h, conj(h)), V), `It is a difference of squares: ${pr(V, h, conj(h))}.`], [pt(mu(h, h), V), `It is a perfect square: ${pr(V, h, h)}.`]], "It is a sum of two squares without a common factor. No product of two binomials gives it.");
  }),
];

// ======================= 7.7.2 factor polynomials =======================
const dsq = (p: Po) => { const [A, B] = p; return p.length === 2 && A[1] === 2 && B[0] < 0 && isI(Math.sqrt(A[0])) && isI(Math.sqrt(-B[0])); };
const fpo: Gen[] = [
  retry((r, l) => { const V = v1(r), k = one(int(r, 2, 8), int(r, 1, 3)), f = bi(int(r, 1, 3), int(r, 1, 9)); if (!prim(f)) return undefined; const D = mu(f, conj(f)), T = mu(k, D), K = tt(k[0], V); return cq(r, l, askC(r, pt(T, V)), pr(V, k, f, conj(f)), [[pr(V, k, D), `That is right so far, but ${pt(D, V)} is a difference of squares.`]], [[pr(V, k, conj(f), conj(f)), "A difference of squares needs a plus sign and a minus sign."], [pr(V, k, f, f), "A difference of squares needs a plus sign and a minus sign."], [pr(V, f, conj(f)), `The common factor ${K} is missing.`]], `First take ${K} out: ${pt(D, V)} is left. That is a difference of squares.`); }),
  retry((r, l) => { const V = v1(r), k = one(int(r, 2, 7), int(r, 0, 3)), p = z(r, 1, 9), q = z(r, 1, 9); if (abs(p) === abs(q)) return undefined; const f = bi(1, p), g = bi(1, q), Q = mu(f, g), T = mu(k, Q), K = tt(k[0], V); return cq(r, l, askC(r, pt(T, V)), pr(V, k, f, g), [[pr(V, k, Q), `That is right so far, but ${pt(Q, V)} can be factored, too.`]], [[pr(V, k, conj(f), conj(g)), `The sum of the two numbers must be ${Z(p + q)}.`], [pr(V, k, conj(f), g), `The product of the two numbers must be ${Z(p * q)}.`], [pr(V, k, f, conj(g)), `The product of the two numbers must be ${Z(p * q)}.`], [pr(V, f, g), `The common factor ${K} is missing.`]], `First take ${K} out: ${pt(Q, V)} is left. The numbers ${Z(p)} and ${Z(q)} have the product ${Z(p * q)} and the sum ${Z(p + q)}.`); }),
  retry((r, l) => {
    const V = v1(r), p = z(r, 2, 12), q = z(r, 2, 12); if (abs(p) === abs(q)) return undefined; const f: Po = [[1, 2, 0], [p, 0, 0]], g: Po = [[1, 2, 0], [q, 0, 0]], T = mu(f, g); if (dsq(f) || dsq(g)) return undefined; const b = (a: number, c: number): TCand => { const F: Po = [[1, 2, 0], [a, 0, 0]], G: Po = [[1, 2, 0], [c, 0, 0]]; return [pr(V, F, G), why2(F, G, T, V)]; };
    return pq(r, l, askF(r, pt(T, V)), pr(V, f, g), [b(-p, -q), b(-p, q), b(p, -q), ...some(r, pairs(p * q).filter(([x]) => abs(x) !== abs(p) && abs(x) !== abs(q)), 1).map(([x, y]) => b(x, y)), [pr(V, bi(1, p), bi(1, q)), `Then the first term would be ${up(V[0], 2)}, not ${up(V[0], 4)}.`]], `Think of ${up(V[0], 2)} as one letter. The numbers ${Z(p)} and ${Z(q)} have the product ${Z(p * q)} and the sum ${Z(p + q)}.`);
  }),
  retry((r, l) => {
    const V = v1(r), k = int(r, 2, 5), p = z(r, 1, 8), q = z(r, 1, 8); if (abs(p) === abs(q)) return undefined; const T = mus(one(k, 1), bi(1, p), bi(1, q)), P = pt(T, V), F = (n: number) => pt(bi(1, n), V), A = pr(V, one(k, 1), bi(1, p), bi(1, q)), no = half(r), bad = [-p, -q].filter((n) => n !== p && n !== q);
    if (no) { const n = pick(r, bad); return pickQ(r, l, form(r, `Which of these is not a factor of ${P}?`, `Three of these are factors of ${P}. Which one is not?`), F(n), ([[F(p), ""], [F(q), ""], [tt([k, 1, 0], V), ""]] as TCand[]).map(([t]): TCand => [t, `${t} is a factor: ${P} is ${A}.`]), `Factored completely, it is ${A}.`); }
    const n = pick(r, [p, q]), o = shuffled(r, [...bad, p + q, p * q]).filter((x) => x && x !== p && x !== q); return pq(r, l, form(r, `Which binomial is a factor of ${P}?`, `Only one of these binomials is a factor of ${P}. Which one?`), F(n), o.map((x): TCand => [F(x), `Factored completely, the polynomial is ${A}. This binomial is not there.`]), `First take ${tt([k, 1, 0], V)} out. Factored completely, it is ${A}.`);
  }),
  retry((r, l) => {
    const V = v1(r), a = int(r, 2, 7), b = z(r, 2, 9), c = pick(r, [1, 1, 1, 2, 3]), f = bi(c, a), g = bi(1, b), D = mu(f, conj(f)); if (!prim(f) || (c === 1 && abs(b) === a)) return undefined; const T = prods(D, g).sort((s, t) => t[1] - s[1]);
    return cq(r, l, askC(r, pt(T, V)), pr(V, f, conj(f), g), [[pr(V, D, g), `That is right so far, but ${pt(D, V)} is a difference of squares.`]], [[pr(V, f, conj(f), conj(g)), `Check the sign of ${tt(g[1], V)}. It stands in both groups.`], [pr(V, f, f, g), `${pt(D, V)} needs a plus sign and a minus sign.`], [pr(V, conj(f), conj(f), g), `${pt(D, V)} needs a plus sign and a minus sign.`]], `Grouping gives ${pr(V, D, g)}, and ${pt(D, V)} is a difference of squares.`);
  }),
  retry((r, l) => {
    const k = int(r, 2, 6), p = int(r, 1, 9), q = int(r, 1, 9), c = pick(r, [1, 1, 2, 3]), f = bi(c, p), g = bi(1, q); if (!prim(f) || (c === 1 && p === q)) return undefined; const T = mus(one(k, 1), f, g), P = pt(T), h = tt([k, 1, 0]), t = pick(r, ["A box", "An aquarium", "A crate", "A container"]);
    return pq(r, l, form(r, `${t} has the volume ${P}. It is ${h} high and ${pt(g)} wide. How long is it?`, `The volume of ${t.toLowerCase()} is ${P}, its height ${h}, and its width ${pt(g)}. Which binomial is its length?`), pt(f), [[pt(mu(f, g)), "That is the length times the width. Divide by the width, too."], [pt(conj(f)), "All terms of the volume are positive, so the length has a plus sign."], [pt(bi(c, p * q)), `Divide by the ${q} of the width, too.`], [pt(bi(c, p + q)), "The last numbers are multiplied, not added."], [pt(bi(k * c, k * p)), `Divide by the ${k} of the height, too.`]], `Divided by ${h}, the volume gives ${pt(mu(f, g))}. That is the length times ${br(g)}.`);
  }),
];

const QZ = { pvo: Q6(...pvo), asp: Q6(...asp), ast: Q6(...ast), per: Q6(...per), mam: Q6(...mam), mpo: Q6(...mpo), mbt: Q6(...mbt), mbi: Q6(...mbi), msp: Q6(...msp), mar: Q6(...mar), gcm: Q6(...gcm), fom: Q6(...fom), fq1: Q6(...fq1), fqa: Q6(...fqa), fgr: Q6(...fgr), fqt: Q6(...fqt), fsp: Q6(...fsp), fpo: Q6(...fpo) };
const IM: Record<keyof typeof QZ, IntroPart[]> = {
  pvo: I("Terms, degree and standard form", "A polynomial is a sum of terms. In each term, a number stands in front of powers of letters, and all exponents are whole numbers: no letter under a line, under a root or in an exponent. One term is a monomial, two are a binomial, and three are a trinomial. The degree is the highest exponent. Degree 1 is called linear, 2 is quadratic, and 3 is cubic. If a term has two letters, add its exponents. Standard form starts with the highest exponent, and its number is the leading coefficient. Combine like terms before you name a polynomial.", "100x − 30x⁸ + 70 has the degree 8. In standard form, it is **−30x⁸ + 100x + 70**."),
  asp: I("Combine like terms", "Like terms have the same letters with the same exponents. To add polynomials, add the numbers in front of like terms. The exponents do not change: 3x² and 4x² make 7x². To subtract a polynomial, change the sign of every term in its parentheses, and then add. If a polynomial is missing in a sum, subtract the one you know from the sum. For a profit, subtract the costs from the money that comes in.", "(100x² − 20x) − (30x² − 50x + 40): the signs change to −30x², +50x and −40. The result is **70x² + 30x − 40**."),
  ast: I("Tiles for x², x and 1", "The large square is x², the long tile is x, and the small square is 1. Red tiles are negative. A tile and a red tile of the same size make a zero pair: together they are 0, so you can remove them. To add, put all tiles together and remove the zero pairs. To subtract, turn every tile of the second polynomial over, so that its sign changes, and then add. What is left shows the result.", "10 long tiles and 30 red long tiles: 10 zero pairs go away, and 20 red ones are left. They show **−20x**."),
  per: I("Once around", "The perimeter is the sum of all sides. Add the polynomials of the sides and combine like terms. A rectangle has two lengths and two widths, so add one of each and double every term. If a side is missing, subtract the sides you know from the perimeter. In a shape with a missing corner, the short sides add up to the long side across from them. So the way around is the same as for the full rectangle. If the perimeter is a number, solve the equation for x.", "A rectangle with the sides 50x + 30 and 20x + 40: one of each makes 70x + 70, so the perimeter is **140x + 140**."),
  mam: I("Every part is side times side", "Write the terms of one factor above the rectangle and the terms of the other factor on the left. Each part inside is the product of its two sides: multiply the numbers, and add the exponents of x. A negative side gives negative parts. Then add all parts and combine like terms. They often stand on a diagonal. If a side is missing, divide a part by the side you know. If both sides are missing, look for what the parts of a row have in common.", "The sides x + 100 and x + 20: the parts are x², 20x, 100x and 2,000. Together they are **x² + 120x + 2,000**."),
  mpo: I("Each term times each term", "To multiply two polynomials, multiply every term of the first one by every term of the second one. Multiply the numbers with their signs, and add the exponents of equal letters. Two terms times three terms give six products. Then combine like terms. With three factors, multiply two of them first. If you need only one term of the result, look for the products that give its exponent. If a product is subtracted, keep it in parentheses and change every sign.", "20x²(5x³ − 30x): the products are 100x⁵ and −600x³. So the result is **100x⁵ − 600x³**."),
  mbt: I("A rectangle of tiles", "Put the tiles of one factor along the top and the tiles of the other factor along the left side. Then fill the rectangle: x times x is a large square, x times 1 is a long tile, and 1 times 1 is a small square. Red sides are negative. A red side and another side give red tiles, but two red sides give positive ones. Count the tiles inside, and remove zero pairs of x and −x. What is left is the product.", "The sides x + 20 and x + 30 need one large square, 50 long tiles and 600 small ones: **x² + 50x + 600**."),
  mbi: I("Four products", "In (a + b)(c + d), each term of the first binomial is multiplied by each term of the second one. That gives four products: first times first, the two middle ones, and last times last. Mind the signs. The two middle products are often like terms, so combine them. Never forget them: (x + 20)(x + 30) is more than x² + 600. If a number is missing in a factor, use the last number, which is the product of the two last terms.", "(10x − 7)(10x + 20): the products are 100x², 200x, −70x and −140. The result is **100x² + 130x − 140**."),
  msp: I("Squares and differences", "Two patterns save work. The square of a sum: (a + b)² = a² + 2ab + b². For (a − b)², the middle term is negative, but the last one stays positive. The middle term is twice the product, so never leave it out. The sum times the difference: (a + b)(a − b) = a² − b². The two middle products cancel. Both patterns also help with numbers: write them as a round number plus or minus a small one.", "(x + 100)² is x² + 200x + 10,000. And 998 × 1,002 is 1,000,000 minus 4, so **999,996**."),
  mar: I("Multiply the sides", "The area of a rectangle is its length times its width, also if both are polynomials. Multiply every term by every term. A square has the side times itself, and a right triangle is half of a rectangle. If a piece is cut out, subtract its area from the whole. A path of the width x around a rectangle makes each length longer by 2x, because it is on both sides. If you know how much an area grows, write the new area minus the old one and solve for x.", "A rectangle of 100 by 70 with a border of x: the new sides are 2x + 100 and 2x + 70. The whole area is **4x² + 340x + 7,000**."),
  gcm: I("Largest number, lowest exponents", "The GCF is the greatest common factor: the largest monomial that divides all the given ones. Find the greatest number that divides all numbers in front. Then look at each letter: take its lowest exponent, because x² divides x⁵, but x⁵ does not divide x². A letter that is missing in one of the monomials does not belong to the GCF. To find the other factor, divide the monomial by the GCF: divide the numbers and subtract the exponents.", "100x⁹y² and 150x⁷y³: the number is 50, and the lowest exponents are 7 and 2. The GCF is **50x⁷y²**."),
  fom: I("The GCF goes in front", "Factoring is multiplying backward. Find the GCF of all terms and write it in front of parentheses. Then divide each term by it: divide the numbers and subtract the exponents. If a term is equal to the GCF, a 1 stays in its place. If you take out a negative factor, every sign in the parentheses changes. A polynomial is factored completely when the terms in the parentheses have nothing in common any more. Multiply back to check.", "700x⁵ − 300x³: the greatest number is 100, and the lowest exponent is 3. The GCF is 100x³, so it is **100x³(7x² − 3)**."),
  fq1: I("Product and sum", "In (x + p)(x + q), the last number is the product of p and q, and the number in front of x is their sum. So to factor x² + bx + c, look for two numbers with the product c and the sum b. If c is positive, both have the same sign, the sign of b. If c is negative, the signs are different, and the larger number has the sign of b. List the pairs of factors of c and test their sums. Multiply back to check.", "x² + 90x − 1,000: the numbers 100 and −10 have the product −1,000 and the sum 90. It is **(x + 100)(x − 10)**."),
  fqa: I("Split the middle term", "To factor ax² + bx + c, take out a common factor first, also a minus sign in front. Then multiply a and c, and look for two numbers with this product and the sum b. Split the middle term into these two parts. Group the first two terms and the last two terms, and take out what each group has in common. Both groups then have the same binomial, and it is one of the factors. Multiply back to check the middle term.", "10x² + 107x + 70: 10 times 70 is 700, and 100 and 7 have the sum 107. The groups 10x(x + 10) and 7(x + 10) give **(10x + 7)(x + 10)**."),
  fgr: I("Two groups, one common factor", "With four terms, make two groups of two. Take the GCF out of each group. If both groups now have the same binomial in parentheses, it is a common factor: take it out, too. What stood in front of the parentheses makes the second factor. If the third term is negative, take out a negative number, and mind the signs. If the binomials are not equal, change the order of the terms. Take out a factor that all four terms have first.", "x³ + 20x² + 30x + 600: the groups are x²(x + 20) and 30(x + 20). So it is **(x² + 30)(x + 20)**."),
  fqt: I("From tiles to sides", "Take the tiles of a polynomial and build one full rectangle. The large squares go into one corner and the small squares into the opposite one. The long tiles fill the two other corners. The small squares must make a rectangle whose sides fit the long tiles. Then read the two sides: they are the factors. If the rectangle is a square, both factors are equal. Red tiles are negative, and so are the parts of the sides that belong to them.", "x², 30 long tiles and 200 small ones: the small ones lie 20 by 10, and 20 and 10 have the sum 30. The sides are **(x + 20)(x + 10)**."),
  fsp: I("Look for squares", "A difference of two squares is a sum times a difference: a² − b² = (a + b)(a − b). A perfect square has a square at each end, and its middle term is twice the product of the two roots: a² + 2ab + b² = (a + b)². With a minus sign in the middle, it is (a − b)². A sum of two squares cannot be factored with whole numbers. Take out a common factor first, and look at the end whether a factor can be factored again.", "10,000x² − 169: the squares belong to 100x and 13. So it is **(100x + 13)(100x − 13)**."),
  fpo: I("Step by step to the end", "First take out the GCF of all terms. Then count the terms that are left. With two terms, look for a difference of squares. With three terms, look for a perfect square or for two numbers with the right product and sum. In x⁴ + 5x² + 6, treat x² like one letter. With four terms, make groups. After each step, look at every factor again: a difference of squares can hide there. It is factored completely when no factor can be split any more.", "10x³ − 1,000x: take out 10x, and x² − 100 is left. That is a difference of squares, so it is **10x(x + 10)(x − 10)**."),
};
const { CH, CU } = makers(QZ, IM);
export const CHAPTERS: GkChapter[] = [
  CH("7.1.1", "pvo"), CH("7.1.2", "asp"), CH("7.1.3", "ast"), CU("7.1.4", "per"),
  CH("7.2.1", "mam"), CH("7.2.2", "mpo"), CH("7.2.3", "mbt"), CH("7.2.4", "mbi"),
  CH("7.3.1", "msp"), CU("7.3.2", "mar"), CH("7.4.1", "gcm"), CH("7.4.2", "fom"), CH("7.5.1", "fq1"),
  CH("7.6.1", "fqa"), CH("7.6.2", "fgr"), CH("7.6.3", "fqt"), CH("7.7.1", "fsp"), CH("7.7.2", "fpo"),
];
// for later Topics: polynomials as lists of terms, their products and factors
export { add, bi, can, conj, fQ, type LV, ml, mu, nm, one, type Po, po, pq, pr, pt, sc, sq2, sub, type Tm, tt };
