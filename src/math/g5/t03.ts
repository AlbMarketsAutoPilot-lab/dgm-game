// Math mode M9, Grade 5 Topic 3
// ==== Topic 3: Fluently Multiply Multi-Digit Whole Numbers. Grade 4 multiplies up to four digits by one digit and two
// digits by two digits with strategies (area models, partial products, patterns to thousands, estimates by rounding to
// tens). Topic 3 is Common Core 5.NBT.B.5 (the standard algorithm), with 5.NBT.A.2 (zeros and powers of ten) and
// 5.OA.A.1 (parentheses): patterns with both factors growing and with exponents, the zeros of a basic fact, missing
// factors, products of numbers that end in zeros (25 × 4 = 100 too), estimates of three- and four-digit by two-digit
// numbers (rounding to the greatest place, between which two products, more or less, compatible numbers), five- and
// six-digit numbers times one digit, area models read backward (hidden tops and sides, a wrong part, a part from the
// product), partial products (which four, the multiplication they come from, a wrong one), the standard algorithm with
// two-, three- and four-digit numbers, zeros inside a factor, the missing steps of the algorithm, missing digits, which
// mistake was made, and word problems: one and two steps, times as many, how many more, money left, and which answer is
// reasonable by an estimate. No measurement units (counts and money), so no Metric and US versions. Introductions write
// the operations in words; no whole number of an introduction is an answer. The wrong answers are the slips named.
import { type GkChapter, int, pick, type Rnd, shuffled } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import type { CountPic } from "../../render/art-count";
import { by, C, type Cand, cm, form, type Gen, I, nq, Q6, re, sup, type TCand, tq, who, X } from "./shared";

const dg = (n: number) => String(n).length;
/** n rounded to its greatest place: 487 → 500, 6,215 → 6,000 */
const lead = (n: number) => { const p = 10 ** (dg(n) - 1); return Math.round(n / p) * p; };
/** a d-digit number whose last digit is not 0 */
const nz = (rnd: Rnd, d: number) => re(() => { const n = int(rnd, 10 ** (d - 1), 10 ** d - 1); return n % 10 ? n : undefined; });
/** a d-digit number with no 0 and no 1 among its digits (every place regroups or multiplies) */
const full = (rnd: Rnd, d: number, lo = 2) => re(() => { const n = int(rnd, 10 ** (d - 1), 10 ** d - 1); return String(n).split("").every((c) => Number(c) >= lo) ? n : undefined; });
/** the zeros at the end of n */
const zc = (n: number) => { let k = 0; while (n > 0 && n % 10 === 0) { n /= 10; k++; } return k; };
/** a basic fact a × b (2 to 9, a ≠ b); z0: its product ends in 0 */
const fact = (rnd: Rnd, z0?: boolean): [number, number] => re(() => { const a = int(rnd, 2, 9), b = int(rnd, 2, 9); return a !== b && (z0 === undefined || ((a * b) % 10 === 0) === z0) ? [a, b] : undefined; });
const $ = (n: number) => `$${cm(n)}`;
const money = (q: Question): Question => ({ ...q, answer: `$${q.answer}`, right: `$${q.right}`, wrong: q.wrong.map((w) => ({ ...w, option: `$${w.option}` })) });
const mx = (a: number, b: number) => `${cm(a)} ${X} ${cm(b)}`;
const T = (n: number) => n - (n % 10), O = (n: number) => n % 10;
const digitsOf = (n: number) => String(n).split("").reverse().map(Number);
/** one-digit multiplier, the regrouped digits not added */
const noCarry = (a: number, m: number) => { const d = digitsOf(a); return d.reduce((t, x, i) => t + (i === d.length - 1 ? x * m : (x * m) % 10) * 10 ** i, 0); };
/** one-digit multiplier, the regrouped digit added before multiplying */
const carryFirst = (a: number, m: number) => { let c = 0, t = 0; digitsOf(a).forEach((x, i) => { const v = (x + c) * m; t += (v % 10) * 10 ** i; c = Math.floor(v / 10); }); return t + c * 10 ** dg(a); };
/** a × b with b of two digits: the two rows of the standard algorithm */
const rows = (a: number, b: number) => [a * O(b), a * T(b)];
const how2 = (a: number, b: number) => { const [r1, r2] = rows(a, b); return `${mx(a, O(b))} = ${cm(r1)} and ${mx(a, T(b))} = ${cm(r2)}; ${cm(r1)} + ${cm(r2)} = ${cm(a * b)}.`; };
/** the slips of the standard algorithm with a two-digit multiplier */
const slips2 = (a: number, b: number): Cand[] => {
  const [r1, r2] = rows(a, b), t = T(b) / 10;
  return [
    [r1 + a * t, `The tens row needs its zero: ${mx(a, T(b))} = ${cm(r2)}, not ${cm(a * t)}.`],
    [noCarry(a, O(b)) + noCarry(a, t) * 10, "That forgets to add the regrouped digits."],
    [r2, `That is only the tens row: add the ones row, ${cm(r1)}, too.`],
    [a * b * 10, "That has one zero too many."],
    [r1, `That is only the ones row: add the tens row, ${cm(r2)}, too.`],
  ];
};
/** answer f·10^k; the slips are zeros too many or too few */
function zq(level: Level, question: string, f: number, k: number, how: string, lost = ""): Question {
  const c: Cand[] = [-1, 1, -2, 2].filter((j) => k + j >= 0).map((j): Cand => [f * 10 ** (k + j), j === -1 && lost ? lost : `That has ${Math.abs(j) === 1 ? "one zero" : "two zeros"} too ${j > 0 ? "many" : "few"}.`]);
  return nq(level, question, f * 10 ** k, c, how, 10 ** k);
}
/** No whole number of 100 or more written in a chapter's introduction is one of its answers. */
const banW = (parts: IntroPart[], quiz: GkChapter["quiz"]): GkChapter["quiz"] => {
  const ban = new Set(parts.flatMap((p) => [...p.text.replace(/(\d),(?=\d{3})/g, "$1").matchAll(/\d+/g)].map((x) => x[0]).filter((x) => Number(x) >= 100)));
  const bad = (q: Question) => ban.has(q.answer.replace(/[$,]/g, ""));
  return (rnd) => re(() => { const qs = quiz(rnd); return qs.some(bad) ? undefined : qs; });
};
/** a category question: what is true of a worked product (the options are fixed sentences) */
const catQ = (level: Level, question: string, opts: string[], k: number, why: string, wrongWhy: string[]) =>
  tq(level, question, opts[k], opts.map((o, i): TCand => [o, wrongWhy[i]]).filter((_, i) => i !== k), why);

// ======================= 3.1.1 multiplication patterns over increasing place values =======================
const ptStep: Gen = (rnd, level) => {
  const [a, b] = fact(rnd), f = a * b, k = int(rnd, 4, 5);
  return zq(level, form(rnd, `${mx(a, b)} = ${f}, ${mx(a, b * 10)} = ${cm(f * 10)}, ${mx(a, b * 100)} = ${cm(f * 100)}. What is ${mx(a, b * 10 ** k)}?`, `Continue the pattern: ${mx(a, b * 10)} = ${cm(f * 10)}, ${mx(a, b * 100)} = ${cm(f * 100)}. What is ${mx(a, b * 10 ** k)}?`),
    f, k, `${mx(a, b)} = ${f}, and ${cm(b * 10 ** k)} has ${k} zeros, so the product is ${f} with ${k} more zeros: ${cm(f * 10 ** k)}.`, f % 10 ? "" : `That loses the zero of the basic fact ${mx(a, b)} = ${f}.`);
};
const ptBoth: Gen = (rnd, level) => {
  const [a, b] = fact(rnd), f = a * b, i = int(rnd, 1, 3), j = int(rnd, 2, 3), A = a * 10 ** i, B = b * 10 ** j;
  return zq(level, form(rnd, `${mx(a, b)} = ${f} and ${mx(a * 10, b * 10)} = ${cm(f * 100)}. What is ${mx(A, B)}?`, `Use ${mx(a, b)} = ${f}: what is ${mx(A, B)}?`), f, i + j,
    `${mx(a, b)} = ${f}; the factors have ${i} + ${j} = ${i + j} zeros, so the product is ${cm(f * 10 ** (i + j))}.`, f % 10 ? "" : `That loses the zero of the basic fact ${mx(a, b)} = ${f}.`);
};
const ptMiss: Gen = (rnd, level) => {
  const [a, b] = fact(rnd), f = a * b, i = int(rnd, 1, 3), j = int(rnd, 2, 3), A = a * 10 ** i, Pr = cm(f * 10 ** (i + j)), first = rnd() < 0.5;
  return zq(level, form(rnd, `What number makes this true? ${first ? `${cm(A)} ${X} ___` : `___ ${X} ${cm(A)}`} = ${Pr}`, `Find the missing factor: ${first ? `${cm(A)} ${X} ___` : `___ ${X} ${cm(A)}`} = ${Pr}`), b, j,
    `${mx(a, b)} = ${f}, so the missing factor is ${b} with ${j} zeros: ${mx(A, b * 10 ** j)} = ${Pr}.`, f % 10 ? "" : `${mx(a, b)} = ${f} already ends in 0: that zero is not the factor's.`);
};
const ptZeros: Gen = (rnd, level) => {
  const [a, b] = fact(rnd, rnd() < 0.5), f = a * b, i = int(rnd, 2, 3), j = int(rnd, 3, 4), n = i + j + zc(f);
  const c: Cand[] = [[f % 10 ? i + j + 1 : i + j, f % 10 ? `${mx(a, b)} = ${f} has no zero of its own.` : `That forgets the zero of ${mx(a, b)} = ${f}.`], [j, "That counts the zeros of one factor only."], [i + j + zc(f) + 1, "That counts one zero too many."], [n - 1, "That counts one zero too few."]];
  return nq(level, form(rnd, `How many zeros are at the end of the product ${mx(a * 10 ** i, b * 10 ** j)}?`, `${mx(a * 10 ** i, b * 10 ** j)}: how many zeros does the product end with?`), n, c,
    `${mx(a, b)} = ${f}, and the factors have ${i + j} zeros: ${mx(a * 10 ** i, b * 10 ** j)} = ${cm(f * 10 ** (i + j))}, which ends with ${n} zeros.`);
};
const ptWhich: Gen = (rnd, level) => re(() => {
  const [a, b] = fact(rnd), f = a * b, i = int(rnd, 1, 3), j = int(rnd, 1, 3), Pv = f * 10 ** (i + j), b2 = b === 9 ? 8 : b + 1;
  const opt = (x: number, y: number): TCand => [mx(x, y), `${mx(x, y)} = ${cm(x * y)}.`];
  const w = [opt(a * 10 ** (i + 1), b * 10 ** j), opt(a * 10 ** i, b * 10 ** (j - 1)), opt(a * 10 ** i, b2 * 10 ** j), opt(a * 10 ** (i + 1), b * 10 ** (j + 1))];
  if (w.some(([o]) => { const [x, y] = o.split(` ${X} `).map((s) => Number(s.replace(/,/g, ""))); return x * y === Pv; })) return undefined;
  return tq(level, form(rnd, `Which multiplication has a product of ${cm(Pv)}?`, `${cm(Pv)} is the product of which two factors?`), mx(a * 10 ** i, b * 10 ** j), shuffled(rnd, w), `${mx(a, b)} = ${f}, with ${i + j} more zeros: ${cm(Pv)}.`);
});
const ptPow: Gen = (rnd, level) => {
  const [a, b] = fact(rnd), f = a * b, i = int(rnd, 2, 4), j = int(rnd, 1, 3);
  return zq(level, form(rnd, `What is (${a} ${X} 10${sup(i)}) ${X} (${b} ${X} 10${sup(j)})?`, `Write the product in standard form: (${a} ${X} 10${sup(i)}) ${X} (${b} ${X} 10${sup(j)}). What is it?`), f, i + j,
    `${mx(a, b)} = ${f} and 10${sup(i)} ${X} 10${sup(j)} = 10${sup(i + j)}: ${f} ${X} 10${sup(i + j)} = ${cm(f * 10 ** (i + j))}.`, f % 10 ? "" : `That loses the zero of the basic fact ${mx(a, b)} = ${f}.`);
};

// ======================= 3.1.2 multiply numbers ending in zeros =======================
const ezTwo: Gen = (rnd, level) => {
  const A = nz(rnd, 2), b = int(rnd, 2, 9), j = int(rnd, 2, 3), f = A * b;
  return zq(level, form(rnd, `What is ${mx(A, b * 10 ** j)}?`, `Multiply: what is ${mx(b * 10 ** j, A)}?`), f, j, `${mx(A, b)} = ${cm(f)}, then ${j} zeros: ${cm(f * 10 ** j)}.`);
};
const ezBoth: Gen = (rnd, level) => {
  const a = int(rnd, 2, 9), i = int(rnd, 1, 2), c = nz(rnd, 2), j = int(rnd, 2, 3), f = a * c;
  return zq(level, form(rnd, `What is ${mx(a * 10 ** i, c * 10 ** j)}?`, `Find the product: what is ${mx(c * 10 ** j, a * 10 ** i)}?`), f, i + j, `${mx(a, c)} = ${cm(f)}, and the factors have ${i + j} zeros: ${cm(f * 10 ** (i + j))}.`);
};
const ezMiss: Gen = (rnd, level) => {
  const c = nz(rnd, 2), i = int(rnd, 0, 1), b = int(rnd, 2, 9), j = int(rnd, 2, 3), A = c * 10 ** i, Pv = A * b * 10 ** j;
  return zq(level, form(rnd, `What number makes this true? ${cm(A)} ${X} ___ = ${cm(Pv)}`, `Find the missing factor: ___ ${X} ${cm(A)} = ${cm(Pv)}`), b, j,
    `${mx(A, b)} = ${cm(A * b)}, so the missing factor is ${b} with ${j} zeros: ${mx(A, b * 10 ** j)} = ${cm(Pv)}.`);
};
const FRIEND: [number, number][] = [[25, 4], [25, 8], [50, 4], [50, 6], [50, 8], [75, 4], [125, 8], [25, 6], [75, 8]];
const ezFriend: Gen = (rnd, level) => {
  const [c, b] = pick(rnd, FRIEND), i = int(rnd, 1, 2), j = int(rnd, 2, 3), f = c * b;
  return zq(level, form(rnd, `What is ${mx(c * 10 ** i, b * 10 ** j)}?`, `Find the product: what is ${mx(b * 10 ** j, c * 10 ** i)}?`), f, i + j,
    `${mx(c, b)} = ${cm(f)}, which has its own zeros; then ${i + j} more: ${cm(f * 10 ** (i + j))}.`, `That loses a zero of ${mx(c, b)} = ${cm(f)}.`);
};
const ezSame: Gen = (rnd, level) => {
  const c = nz(rnd, 2), i = int(rnd, 0, 1), b = int(rnd, 2, 9), j = int(rnd, 2, 3), A = c * 10 ** i, B = b * 10 ** j, Pv = A * B;
  const opt = (x: number, y: number): TCand => [mx(x, y), `${mx(x, y)} = ${cm(x * y)}, which is ${x * y > Pv ? cm((x * y) / Pv) : `1/${cm(Pv / (x * y))}`} times ${cm(Pv)}.`];
  return tq(level, form(rnd, `Which product is the same as ${mx(A, B)}?`, `${mx(A, B)} = ${cm(Pv)}. Which other multiplication has the same product?`), mx(A * 10, B / 10),
    shuffled(rnd, [opt(A * 10, B), opt(A, B / 10), opt(A * 10, B * 10)]), `One factor 10 times as great and the other 10 times as small keep the product: ${mx(A * 10, B / 10)} = ${cm(Pv)}.`);
};
const ZCAT = ["It has one zero too few", "It has one zero too many", "Its basic fact is wrong", "It is right"];
const ezCheck: Gen = (rnd, level) => {
  const [a, b] = fact(rnd), f = a * b, i = int(rnd, 1, 3), j = int(rnd, 1, 3), A = a * 10 ** i, B = b * 10 ** j, Pv = A * B, k = int(rnd, 0, 3), n = who(rnd);
  const W = [Pv / 10, Pv * 10, (f + a) * 10 ** (i + j), Pv][k];
  return catQ(level, form(rnd, `Check ${n}'s product: ${mx(A, B)} = ${cm(W)}. Which is true?`, `${n} wrote ${mx(A, B)} = ${cm(W)}. Which is true of ${n}'s product?`), ZCAT, k,
    `${mx(a, b)} = ${f} and the factors have ${i + j} zeros: ${mx(A, B)} = ${cm(Pv)}.`, ["Count the zeros again.", "Count the zeros again.", `The basic fact ${mx(a, b)} = ${f} is right in it.`, `${cm(W)} is not the product.`]);
};

// ======================= word problems (3.1.3, 3.2.2, 3.3.2, 3.8.1, 3.9) =======================
/** equal groups: [the set-up, what is asked after "How many"/"How much"] */
type St = (g: number, n: number) => [string, string];
const GROUPS: St[] = [
  (g, n) => [`A stadium has ${cm(g)} sections. Each section has ${cm(n)} seats.`, "seats are there in all"],
  (g, n) => [`A factory fills ${cm(g)} crates. Each crate holds ${cm(n)} bottles.`, "bottles are there in all"],
  (g, n) => [`An orchard has ${cm(g)} rows of trees. Each row has ${cm(n)} trees.`, "trees are there in all"],
  (g, n) => [`A printer prints ${cm(n)} pages each hour. It prints for ${cm(g)} hours.`, "pages does it print in all"],
  (g, n) => [`A school orders ${cm(g)} boxes of pencils. Each box has ${cm(n)} pencils.`, "pencils are there in all"],
];
const COSTS: St[] = [
  (g, p) => [`A school buys ${cm(g)} laptops at ${$(p)} each.`, "do the laptops cost in all"],
  (g, p) => [`A club orders ${cm(g)} jackets for ${$(p)} each.`, "does the order cost in all"],
  (g, p) => [`A town buys ${cm(g)} benches. Each bench costs ${$(p)}.`, "do the benches cost in all"],
];
/** the fewer things are the groups, the more are in each group */
const grp = (f: St): St => (g, n) => f(Math.min(g, n), Math.max(g, n));
const askMany = (s: [string, string], about = false) => `${s[0]} ${about ? "About how" : "How"} many ${s[1]}?`;
const askMuch = (s: [string, string], about = false) => `${s[0]} ${about ? "About how" : "How"} much ${s[1]}?`;
/** the slips of a product in a story */
const storySlips = (g: number, n: number): Cand[] => [[g + n, "That adds the numbers: equal groups are multiplied."], [g * n * 10, "That has one zero too many."], [g * n / 10, "That has one zero too few."]];
/** a one-step product story (counts or money) */
function prodStory(rnd: Rnd, level: Level, g: number, n: number, cost: boolean, how: string, extra: Cand[] = []): Question {
  const q = nq(level, cost ? askMuch(pick(rnd, COSTS)(g, n)) : askMany(grp(pick(rnd, GROUPS))(g, n)), g * n, [...extra, ...storySlips(g, n)], how, 10 ** Math.max(0, zc(g * n)));
  return cost ? money(q) : q;
}
const ewOne: Gen = (rnd, level) => { const g = int(rnd, 2, 9) * 10, n = int(rnd, 2, 9) * 100; return prodStory(rnd, level, g, n, false, `${mx(g, n)} = ${cm(g * n)}.`); };
const ewCost: Gen = (rnd, level) => { const g = int(rnd, 2, 9) * 10, p = nz(rnd, 2) * 10; return prodStory(rnd, level, g, p, true, `${mx(g, p)} = ${cm(g * p)}.`); };
const ewThree: Gen = (rnd, level) => {
  const a = int(rnd, 2, 9) * 100, b = int(rnd, 2, 9) * 10, c = int(rnd, 2, 9) * 10, s = a * b * c;
  return nq(level, form(rnd, `A plant fills ${cm(a)} boxes a day. Each box holds ${b} bottles. How many bottles does it fill in ${c} days in all?`, `A bakery packs ${cm(a)} trays a day. Each tray holds ${b} rolls. How many rolls does it pack in ${c} days in all?`), s,
    [[a * b, `That is one day only: multiply by ${c} too.`], [a * b + c, `That adds the days: multiply by ${c}.`], [s / 10, "That has one zero too few."], [s * 10, "That has one zero too many."]], `${mx(a, b)} = ${cm(a * b)} a day; ${mx(a * b, c)} = ${cm(s)}.`, 10 ** zc(s));
};
const ewMore: Gen = (rnd, level) => re(() => {
  const a = int(rnd, 2, 9) * 10, b = int(rnd, 2, 9) * 100, c = int(rnd, 2, 9) * 10, d = int(rnd, 2, 9) * 100, x = a * b, y = c * d;
  if (x === y || Math.abs(x - y) < 2000) return undefined;
  const big = x > y ? "A" : "B", diff = Math.abs(x - y);
  return nq(level, `Truck A carries ${a} crates of ${cm(b)} cans. Truck B carries ${c} crates of ${cm(d)} cans. How many more cans does Truck ${big} carry?`, diff,
    [[Math.max(x, y), "That is one truck's cans: subtract the other truck's."], [x + y, "That adds the two trucks: compare by subtracting."], [diff * 10, "That has one zero too many."], [diff / 10, "That has one zero too few."]],
    `Truck A: ${mx(a, b)} = ${cm(x)}; Truck B: ${mx(c, d)} = ${cm(y)}; ${cm(Math.max(x, y))} − ${cm(Math.min(x, y))} = ${cm(diff)}.`, 10 ** zc(diff));
});
const ewEach: Gen = (rnd, level) => {
  const g = int(rnd, 2, 9) * 10, n = int(rnd, 2, 9) * 100, Pv = g * n;
  return zq(level, form(rnd, `An orchard plants ${cm(Pv)} trees in ${g} rows, with the same number of trees in each row. How many trees are in each row?`, `A theater has ${cm(Pv)} seats in ${g} rows, with the same number of seats in each row. How many seats are in each row?`),
    n / 100, 2, `${mx(g, n)} = ${cm(Pv)}, so each row has ${cm(n)}.`);
};
const ewExpr: Gen = (rnd, level) => {
  const g = int(rnd, 2, 9) * 10, n = int(rnd, 2, 9) * 100, s = grp(pick(rnd, GROUPS))(g, n), o = (e: string, t: string): TCand => [e, t];
  return tq(level, `${s[0]} Which expression gives how many ${s[1].replace(/ (are there|does it print) in all$/, "")} there are in all?`, mx(g, n),
    shuffled(rnd, [o(`${cm(g)} + ${cm(n)}`, "Equal groups are multiplied, not added."), o(mx(g / 10, n), `The story has ${g}, not ${g / 10}.`), o(mx(g, n * 10), `The story has ${cm(n)}, not ${cm(n * 10)}.`)]),
    `${cm(g)} groups of ${cm(n)}: ${mx(g, n)} = ${cm(g * n)}.`);
};

// ======================= 3.2.1 estimate products =======================
const estHow = (A: number, B: number) => `${cm(A)} rounds to ${cm(lead(A))} and ${cm(B)} to ${cm(lead(B))}: ${mx(lead(A), lead(B))} = ${cm(lead(A) * lead(B))}.`;
/** the other way of rounding n at its greatest place */
const other = (n: number) => { const p = 10 ** (dg(n) - 1); return lead(n) > n ? lead(n) - p : lead(n) + p; };
const estQ = (level: Level, question: string, A: number, B: number) => {
  const e = lead(A) * lead(B);
  return nq(level, question, e, [[other(A) * lead(B), `${cm(A)} rounds to ${cm(lead(A))}, not ${cm(other(A))}.`], [lead(A) * other(B), `${cm(B)} rounds to ${cm(lead(B))}, not ${cm(other(B))}.`], [e * 10, "That has one zero too many."], [e / 10, "That has one zero too few."]], estHow(A, B), 10 ** zc(e));
};
/** a factor that does not sit halfway (its second digit is not 5) */
const clear = (rnd: Rnd, d: number) => re(() => { const n = nz(rnd, d); return String(n)[1] !== "5" ? n : undefined; });
const esRound: Gen = (rnd, level) => { const A = clear(rnd, 3), B = clear(rnd, 2); return estQ(level, form(rnd, `Estimate ${mx(A, B)} by rounding each factor to its greatest place.`, `Round each factor to its greatest place to estimate ${mx(A, B)}.`), A, B); };
const esFour: Gen = (rnd, level) => { const A = clear(rnd, 4), B = clear(rnd, 2); return estQ(level, form(rnd, `Estimate ${mx(A, B)} by rounding each factor to its greatest place.`, `Round each factor to its greatest place to estimate ${mx(A, B)}.`), A, B); };
const esWhich: Gen = (rnd, level) => re(() => {
  const A = clear(rnd, 3), B = clear(rnd, 2);
  if (Math.round(A / 10) * 10 === lead(A)) return undefined;
  const o = (x: number, y: number, t: string): TCand => [mx(x, y), t];
  return tq(level, `Which expression rounds each factor of ${mx(A, B)} to its greatest place?`, mx(lead(A), lead(B)), shuffled(rnd, [
    o(other(A), lead(B), `${cm(A)} rounds to ${cm(lead(A))}, not ${cm(other(A))}.`), o(lead(A), other(B), `${cm(B)} rounds to ${cm(lead(B))}, not ${cm(other(B))}.`), o(Math.round(A / 10) * 10, lead(B), `${cm(Math.round(A / 10) * 10)} is ${cm(A)} rounded to the tens, not to its greatest place.`)]),
  estHow(A, B));
});
const esBetween: Gen = (rnd, level) => {
  const A = nz(rnd, 3), B = nz(rnd, 2), h = A - (A % 100), t = T(B), lo = h * t, hi = (h + 100) * (t + 10), r = (x: number, y: number) => `${cm(x)} and ${cm(y)}`;
  return tq(level, form(rnd, `Between which two numbers is the product ${mx(A, B)}?`, `${mx(A, B)} is between which two numbers?`), r(lo, hi), shuffled(rnd, [
    [r(lo / 10, hi / 10), "Those have one zero too few."], [r(lo * 10, hi * 10), "Those have one zero too many."], [r(hi, (h + 200) * (t + 20)), `${mx(A, B)} is less than ${mx(h + 100, t + 10)} = ${cm(hi)}.`]] as TCand[]),
  `${mx(h, t)} = ${cm(lo)} and ${mx(h + 100, t + 10)} = ${cm(hi)}; ${cm(A)} is between ${cm(h)} and ${cm(h + 100)}, and ${B} is between ${t} and ${t + 10}.`);
};
const OVER = ["More, because both factors were rounded up", "Less, because both factors were rounded down", "The same, because rounding keeps the product", "No one can tell without multiplying"];
const esOver: Gen = (rnd, level) => {
  const up = rnd() < 0.5, A = re(() => { const n = clear(rnd, 3); return (lead(n) > n) === up ? n : undefined; }), B = re(() => { const n = clear(rnd, 2); return (lead(n) > n) === up ? n : undefined; });
  return catQ(level, form(rnd, `Is the estimate ${mx(lead(A), lead(B))} more or less than the exact product ${mx(A, B)}?`, `Kai estimates ${mx(A, B)} as ${mx(lead(A), lead(B))}. Is the estimate more or less than the exact product?`), OVER, up ? 0 : 1,
    `${cm(A)} was rounded ${up ? "up" : "down"} to ${cm(lead(A))} and ${B} ${up ? "up" : "down"} to ${lead(B)}, so the estimate is ${up ? "more" : "less"}.`,
    ["Look at which way each factor was rounded.", "Look at which way each factor was rounded.", "Rounding changes the factors, so the product changes too.", "The way the factors were rounded tells it."]);
};
const C25 = [125, 150, 175, 225, 250, 275, 325, 350, 375, 425, 450, 475, 525, 550, 575, 625, 650, 675, 725, 750, 775, 825, 850, 875, 925, 950, 975];
const esCompat: Gen = (rnd, level) => re(() => {
  const c = pick(rnd, C25), t = int(rnd, 2, 9) * 10, A = c + pick(rnd, [-3, -2, -1, 1, 2, 3]), B = t + pick(rnd, [-2, -1, 1, 2]);
  if (Math.round(A / 100) * 100 === c || Math.abs(B - t) > 2 || c + 25 === lead(A)) return undefined;
  const o = (x: number, y: number, s: string): TCand => [mx(x, y), s];
  return tq(level, form(rnd, `Which compatible numbers are closest to the factors of ${mx(A, B)}?`, `To estimate ${mx(A, B)} with compatible numbers, which numbers are closest to its factors?`), mx(c, t), shuffled(rnd, [
    o(Math.round(A / 100) * 100, t, `${cm(Math.round(A / 100) * 100)} is ${A} rounded to the hundreds, farther than ${c}.`), o(c, t + 10, `${B} is closer to ${t} than to ${t + 10}.`), o(c + 25, t, `${A} is closer to ${c} than to ${c + 25}.`)]),
  `${A} is close to ${c} and ${B} to ${t}: ${mx(c, t)} = ${cm(c * t)} is easy to work out.`);
});

// ======================= 3.2.2 estimate products: word problems =======================
const epAbout: Gen = (rnd, level) => {
  const g = clear(rnd, 3), n = clear(rnd, 2), s = grp(pick(rnd, GROUPS))(g, n), e = lead(g) * lead(n);
  return nq(level, askMany(s, true), e, [[other(g) * lead(n), `${cm(g)} rounds to ${cm(lead(g))}, not ${cm(other(g))}.`], [lead(g) * other(n), `${n} rounds to ${lead(n)}, not ${other(n)}.`], [e * 10, "That has one zero too many."], [e / 10, "That has one zero too few."]], estHow(g, n), 10 ** zc(e));
};
const epCost: Gen = (rnd, level) => {
  const g = clear(rnd, 2), p = clear(rnd, 3), s = pick(rnd, COSTS)(g, p), e = lead(g) * lead(p);
  return money(nq(level, askMuch(s, true), e, [[other(g) * lead(p), `${g} rounds to ${lead(g)}, not ${other(g)}.`], [lead(g) * other(p), `${$(p)} rounds to ${$(lead(p))}, not ${$(other(p))}.`], [e * 10, "That has one zero too many."], [e / 10, "That has one zero too few."]], `${g} rounds to ${lead(g)} and ${$(p)} to ${$(lead(p))}: ${mx(lead(g), lead(p))} = ${cm(e)}.`, 10 ** zc(e)));
};
const epEnough: Gen = (rnd, level) => re(() => {
  const r = clear(rnd, 2), s = clear(rnd, 2), e = lead(r) * lead(s), x = r * s, yes = rnd() < 0.5, need = yes ? Math.floor((Math.min(e, x) * 0.7) / 100) * 100 : Math.ceil((Math.max(e, x) * 1.3) / 100) * 100;
  if (need < 300 || lead(r) === other(r) || other(r) * lead(s) === e) return undefined;
  const a = (y: boolean, v: number) => `${y ? "Yes" : "No"}: there are about ${cm(v)} seats`, ok = (v: number) => v >= need;
  const w: TCand[] = [[a(!yes, e), `About ${cm(e)} seats ${yes ? "are more" : "are fewer"} than ${cm(need)} people.`], [a(ok(other(r) * lead(s)), other(r) * lead(s)), `${r} rounds to ${lead(r)}, not ${other(r)}.`], [a(ok(e / 10), e / 10), "That estimate has one zero too few."]];
  return tq(level, `A hall has ${r} rows of ${s} seats. ${cm(need)} people come to a concert. Estimate: are there enough seats?`, a(yes, e), w, `${r} rounds to ${lead(r)} and ${s} to ${lead(s)}: about ${cm(e)} seats, ${yes ? "more" : "fewer"} than ${cm(need)}.`);
});
const epMore: Gen = (rnd, level) => re(() => {
  const a = clear(rnd, 3), b = clear(rnd, 2), c = clear(rnd, 3), d = clear(rnd, 2), x = lead(a) * lead(b), y = lead(c) * lead(d);
  if (x <= y || a * b <= c * d) return undefined;
  const e = x - y;
  return nq(level, `Store A sold ${a} packs of ${b} pens. Store B sold ${c} packs of ${d} pens. About how many more pens did Store A sell?`, e,
    [[x, "That is Store A's estimate only: subtract Store B's."], [x + y, "That adds the stores: compare by subtracting."], [e * 10, "That has one zero too many."], [e / 10, "That has one zero too few."]],
    `About ${mx(lead(a), lead(b))} = ${cm(x)} and ${mx(lead(c), lead(d))} = ${cm(y)}; ${cm(x)} − ${cm(y)} = ${cm(e)}.`, 10 ** zc(e));
});
const epTotal: Gen = (rnd, level) => {
  const a = clear(rnd, 3), b = clear(rnd, 2), c = clear(rnd, 3), d = clear(rnd, 2), x = lead(a) * lead(b), y = lead(c) * lead(d), e = x + y;
  return money(nq(level, `A theater sells ${a} tickets at ${$(b)} on Friday and ${c} tickets at ${$(d)} on Saturday. About how much money is that in all?`, e,
    [[x, "That is Friday only: add Saturday."], [y, "That is Saturday only: add Friday."], [e * 10, "That has one zero too many."], [e / 10, "That has one zero too few."]],
    `About ${mx(lead(a), lead(b))} = ${cm(x)} and ${mx(lead(c), lead(d))} = ${cm(y)}; ${cm(x)} + ${cm(y)} = ${cm(e)}.`, 10 ** zc(e)));
};
const epLeft: Gen = (rnd, level) => re(() => {
  const g = clear(rnd, 2), p = clear(rnd, 3), e = lead(g) * lead(p), B = (Math.floor(e / 10000) + int(rnd, 1, 3)) * 10000, n = who(rnd);
  if (B - g * p < 1000) return undefined;
  return money(nq(level, `${n} has ${$(B)}. ${n} buys ${g} bikes at ${$(p)} each. About how much money is left?`, B - e,
    [[e, "That is the cost: subtract it from the money."], [B + e, "That adds the cost: what is spent is subtracted."], [B - e / 10, "The cost estimate has one zero too few."], [B - other(g) * lead(p), `${g} rounds to ${lead(g)}, not ${other(g)}.`]],
    `The bikes cost about ${mx(lead(g), lead(p))} = ${cm(e)}; ${cm(B)} − ${cm(e)} = ${cm(B - e)}.`, 1000));
});

// ======================= 3.3.1 multiply by 1-digit numbers =======================
const how1 = (a: number, m: number) => `Multiply each place by ${m}, from the ones, and add the regrouped digits: ${mx(a, m)} = ${cm(a * m)}.`;
const slips1 = (a: number, m: number): Cand[] => [[noCarry(a, m), "That forgets to add the regrouped digits."], [carryFirst(a, m), "That adds a regrouped digit before multiplying."], [a * m * 10, "That has one zero too many."], [a * m + m, `That is ${m} too many: ${mx(a, m)} is ${cm(a)} added ${m} times.`]];
const m1Five: Gen = (rnd, level) => { const a = full(rnd, 5), m = int(rnd, 3, 9); return nq(level, form(rnd, `What is ${mx(a, m)}?`, `Use the standard algorithm: what is ${mx(a, m)}?`), a * m, slips1(a, m), how1(a, m), 10); };
const m1Zero: Gen = (rnd, level) => {
  const a = re(() => { const n = nz(rnd, 5), s = String(n); return s.slice(1, -1).includes("0") ? n : undefined; }), m = int(rnd, 3, 9);
  return nq(level, form(rnd, `What is ${mx(a, m)}?`, `Multiply. Watch the zero: what is ${mx(a, m)}?`), a * m,
    [[Number(String(a).replace(/0/g, "")) * m, `That leaves out the 0 of ${cm(a)}: it holds its place.`], ...slips1(a, m)], `${how1(a, m)} A 0 times ${m} is 0, plus any regrouped digit.`, 10);
};
/** a box for one digit of a factor; the options are digits from both sides of it */
function boxQ(rnd: Rnd, level: Level, a: number, b: number, i: number, prompt: string): Question {
  const s = cm(a), at = s.length - 1 - (i + Math.floor(i / 3)), d = Number(s[at]), box = s.slice(0, at) + "□" + s.slice(at + 1), r = int(rnd, Math.max(0, 3 - (9 - d)), Math.min(3, d - (at === 0 ? 1 : 0)));
  const os = [...Array(r)].map((_, k) => d - 1 - k).concat([...Array(3 - r)].map((_, k) => d + 1 + k));
  return tq(level, `${prompt} ${box} ${X} ${cm(b)} = ${cm(a * b)}`, String(d), os.map((o): TCand => [String(o), `With ${o}, the product would be ${cm((a + (o - d) * 10 ** i) * b)}.`]), `${mx(a, b)} = ${cm(a * b)}.`);
}
const m1Box: Gen = (rnd, level) => { const a = full(rnd, 5), m = int(rnd, 3, 9); return boxQ(rnd, level, a, m, int(rnd, 1, 3), form(rnd, "What digit goes in the box?", "Find the missing digit:")); };
const MIST1 = ["The regrouped digits were not added", "A regrouped digit was added before multiplying", "It has one zero too many", "It is right"];
const m1Err: Gen = (rnd, level) => re(() => {
  const a = full(rnd, 5), m = int(rnd, 3, 9), k = int(rnd, 0, 3), W = [noCarry(a, m), carryFirst(a, m), a * m * 10, a * m][k], n = who(rnd);
  if (new Set([noCarry(a, m), carryFirst(a, m), a * m * 10, a * m]).size < 4) return undefined;
  return catQ(level, form(rnd, `${n} worked out ${mx(a, m)} and got ${cm(W)}. Which is true?`, `Check ${n}'s work: ${mx(a, m)} = ${cm(W)}. Which is true?`), MIST1, k, how1(a, m),
    [`Adding them gives ${cm(a * m)}.`, `Multiplying first gives ${cm(a * m)}.`, `It has the right number of digits for ${cm(a * m)}.`, `${cm(W)} is not ${cm(a * m)}.`]);
});
const m1Six: Gen = (rnd, level) => { const a = full(rnd, 6), m = int(rnd, 4, 9); return nq(level, form(rnd, `What is ${mx(a, m)}?`, `Use the standard algorithm: what is ${mx(a, m)}?`), a * m, slips1(a, m), how1(a, m), 10); };
const m1Rel: Gen = (rnd, level) => {
  const a = full(rnd, 5), [m, d] = pick(rnd, [[6, 3], [8, 4], [9, 3], [8, 2], [6, 2], [4, 2]] as [number, number][]), k = m / d;
  return nq(level, form(rnd, `What number makes this true? ${mx(a, m)} = ___ ${X} ${d}`, `Find the missing number: ${mx(a, m)} = ___ ${X} ${d}`), a * k,
    [[a * m, `That is the product: the blank is multiplied by ${d} too.`], [a * d, `That is ${mx(a, d)}: ${m} is ${k} times ${d}, so the blank is ${k} times ${cm(a)}.`], [a * (m - d), `That subtracts ${d} from ${m}: ${m} is ${k} times ${d}.`], [a * (k + 1), `That is ${cm(a)} times ${k + 1}, not ${k}.`]],
    `${m} = ${k} ${X} ${d}, so ${mx(a, m)} = ${mx(a * k, d)}.`, 10);
};

// ======================= 3.3.2 multiply by 1-digit numbers: word problems =======================
const w1One: Gen = (rnd, level) => { const n = full(rnd, 4), g = int(rnd, 3, 9); return prodStory(rnd, level, g, n, false, `${mx(n, g)} = ${cm(g * n)}.`, slips1(n, g)); };
const w1Cost: Gen = (rnd, level) => { const p = full(rnd, 4), g = int(rnd, 3, 9); return prodStory(rnd, level, g, p, true, `${mx(p, g)} = ${cm(g * p)}.`, slips1(p, g)); };
const w1Left: Gen = (rnd, level) => re(() => {
  const q = int(rnd, 4, 9), s = full(rnd, 4), u = nz(rnd, 4), tot = q * s;
  if (u >= tot - 500) return undefined;
  return nq(level, form(rnd, `A print shop buys ${q} boxes of ${cm(s)} sheets. It uses ${cm(u)} sheets. How many sheets are left?`, `A farm packs ${q} bins of ${cm(s)} apples. It sells ${cm(u)} apples. How many apples are left?`), tot - u,
    [[tot, `That is how many there were: subtract the ${cm(u)}.`], [tot + u, `That adds the ${cm(u)}: they are taken away.`], [s - u > 0 ? (s - u) * q : tot - u + 1000, s - u > 0 ? `That subtracts before multiplying: first find ${mx(q, s)}.` : "That is 1,000 too many."], [noCarry(s, q) - u, "That forgets the regrouped digits in the product."]],
    `${mx(q, s)} = ${cm(tot)}; ${cm(tot)} − ${cm(u)} = ${cm(tot - u)}.`);
});
const TIMES: ((n: number, k: number) => [string, string])[] = [
  (n, k) => [`A town library has ${cm(n)} books. The city library has ${k} times as many books.`, "books"],
  (n, k) => [`A small farm has ${cm(n)} chickens. A big farm has ${k} times as many chickens.`, "chickens"],
];
const w1Times: Gen = (rnd, level) => {
  const n = full(rnd, 4), k = int(rnd, 3, 9), [s, t] = pick(rnd, TIMES)(n, k), more = rnd() < 0.5, ans = more ? n * (k - 1) : n * k;
  return nq(level, `${s} How many ${more ? "more " : ""}${t} does the ${t === "books" ? "city library" : "big farm"} have?`, ans,
    more ? [[n * k, `That is how many it has: subtract the ${cm(n)} to find how many more.`], [n * k + n, "That adds one more group."], [n + k, `That adds ${k}: ${k} times as many is multiplied.`]] : [[n * (k - 1), `That is how many more: it has ${k} times as many, ${mx(n, k)}.`], [n + k, `That adds ${k}: ${k} times as many is multiplied.`], [noCarry(n, k), "That forgets the regrouped digits."]],
    more ? `${mx(n, k)} = ${cm(n * k)}; ${cm(n * k)} − ${cm(n)} = ${cm(ans)}.` : `${mx(n, k)} = ${cm(ans)}.`);
};
const w1Two: Gen = (rnd, level) => {
  const a = full(rnd, 4), b = int(rnd, 3, 9), c = full(rnd, 3), d = int(rnd, 3, 9), s = a * b + c * d;
  return money(nq(level, `A theater sells ${cm(a)} tickets at ${$(b)} on Friday and ${c} tickets at ${$(d)} on Saturday. How much money is that in all?`, s,
    [[a * b, "That is Friday only: add Saturday."], [c * d, "That is Saturday only: add Friday."], [(a + c) * b, `That uses ${$(b)} for every ticket.`], [noCarry(a, b) + c * d, "That forgets the regrouped digits in Friday's money."]],
    `${mx(a, b)} = ${cm(a * b)} and ${mx(c, d)} = ${cm(c * d)}; ${cm(a * b)} + ${cm(c * d)} = ${cm(s)}.`));
};
const w1More: Gen = (rnd, level) => re(() => {
  const a = full(rnd, 4), b = int(rnd, 3, 9), c = full(rnd, 4), d = int(rnd, 3, 9), x = a * b, y = c * d;
  if (Math.abs(x - y) < 1000) return undefined;
  const big = x > y ? "A" : "B", diff = Math.abs(x - y);
  return nq(level, `Store A sells ${b} packs of ${cm(a)} beads. Store B sells ${d} packs of ${cm(c)} beads. How many more beads does Store ${big} sell?`, diff,
    [[Math.max(x, y), "That is one store's beads: subtract the other store's."], [x + y, "That adds the stores: compare by subtracting."], [Math.abs(a - c) * Math.max(b, d), "That subtracts before multiplying: find each store's beads first."]],
    `Store A: ${mx(a, b)} = ${cm(x)}; Store B: ${mx(c, d)} = ${cm(y)}; ${cm(Math.max(x, y))} − ${cm(Math.min(x, y))} = ${cm(diff)}.`);
});

// ======================= 3.4.1 area models (2 digits by 2 digits) =======================
const four = (a: number, b: number) => [T(a) * T(b), T(a) * O(b), O(a) * T(b), O(a) * O(b)];
/** an area model of a × b: b split on top, a split at the side (Grade 4's split model) */
const am = (a: number, b: number, o: Partial<CountPic & { kind: "amodel" }> = {}): CountPic => ({ kind: "amodel", top: [T(b), O(b)], side: a, left: [T(a), O(a)], show: four(a, b), wide: true, ...o });
const PART = (a: number, b: number) => [`${T(a)} ${X} ${T(b)}`, `${T(a)} ${X} ${O(b)}`, `${O(a)} ${X} ${T(b)}`, `${O(a)} ${X} ${O(b)}`];
const two2 = (rnd: Rnd) => [full(rnd, 2), full(rnd, 2)];
const amProd: Gen = (rnd, level) => {
  const [a, b] = two2(rnd), p = four(a, b), Pv = a * b, nm = PART(a, b);
  return nq(level, form(rnd, `The area model shows ${mx(a, b)}. What is the product?`, `Add the parts of the area model: what is ${mx(a, b)}?`), Pv,
    [[Pv - p[1], `That leaves out the part ${nm[1]} = ${p[1]}.`], [Pv - p[2], `That leaves out the part ${nm[2]} = ${p[2]}.`], [Pv - p[0] + p[0] / 10, `${nm[0]} is ${cm(p[0])}, not ${p[0] / 10}.`], [Pv + p[3] * 9, `${nm[3]} is ${p[3]}, not ${p[3] * 10}.`]],
    `${p.map(cm).join(" + ")} = ${cm(Pv)}.`, 1, { pic: am(a, b) });
};
const amTwo: Gen = (rnd, level) => re(() => {
  const [a, b] = two2(rnd), p = four(a, b);
  if (p[1] === p[2]) return undefined;
  const r = (x: number, y: number) => `${cm(x)} and ${cm(y)}`;
  return tq(level, form(rnd, "Two parts of the area model are hidden. What are they, top row first?", "What numbers go in the two parts with a question mark, top row first?"), r(p[1], p[2]), shuffled(rnd, [
    [r(p[1] / 10, p[2] / 10), "Those lose the zeros of the tens."], [r(p[2], p[1]), "Those are in the wrong rows: the top row is the tens of the side."], [r(p[1] * 10, p[2] * 10), "Those have one zero too many."]] as TCand[]),
  `${PART(a, b)[1]} = ${p[1]} and ${PART(a, b)[2]} = ${p[2]}.`, { pic: am(a, b, { show: [p[0], null, null, p[3]] }) });
});
const amFactors: Gen = (rnd, level) => re(() => {
  const [a, b] = two2(rnd), o = (x: number, y: number, t: string): TCand => [mx(x, y), t];
  const w = [o(a, T(b) / 10 + O(b), `The hidden top is ${T(b)}, a number of tens, not ${T(b) / 10}.`), o(a, b + 10, `The parts ${cm(T(a) * T(b))} and ${O(a) * T(b)} need a top of ${T(b)}.`), o(a + 1, b, `The parts ${O(a) * T(b)} and ${O(a) * O(b)} need a side of ${O(a)}.`)];
  if (w.some(([x]) => x === mx(a, b))) return undefined;
  return tq(level, form(rnd, "Which multiplication does the area model show?", "Find the hidden numbers. Which multiplication is it?"), mx(a, b), shuffled(rnd, w),
    `${cm(T(a) * T(b))} ÷ ${T(a)} = ${T(b)} at the top and ${O(a) * O(b)} ÷ ${O(b)} = ${O(a)} at the side: ${mx(a, b)}.`, { pic: am(a, b, { askTop: 0, askLeft: 1 }) });
});
const amTop: Gen = (rnd, level) => {
  const [a, b] = two2(rnd), p = four(a, b), Pv = a * b;
  return nq(level, form(rnd, `The product is ${cm(Pv)}. What number is hidden at the top?`, `The area model shows a product of ${cm(Pv)}. What number goes at the top with the question mark?`), O(b),
    [[O(b) * 10, "The parts left over are only ones times the side: the top is a one-digit number."], [O(b) + 1, `With ${O(b) + 1}, the product would be ${cm(a * (T(b) + O(b) + 1))}.`], [O(b) - 1, `With ${O(b) - 1}, the product would be ${cm(a * (T(b) + O(b) - 1))}.`]],
    `${cm(Pv)} − ${cm(p[0])} − ${p[2]} = ${cm(p[1] + p[3])}, and ${cm(p[1] + p[3])} ÷ ${a} = ${O(b)}.`, 1, { pic: am(a, b, { askTop: 1, show: [p[0], null, p[2], null] }) });
};
const amWrong: Gen = (rnd, level) => re(() => {
  const [a, b] = two2(rnd), p = four(a, b), i = int(rnd, 0, 2), s = p.map((x, k) => (k === i ? x / 10 : x)), nm = PART(a, b);
  if (new Set(s).size < 4) return undefined;
  return tq(level, form(rnd, "One part of this area model is wrong. Which one?", "Which part of the area model has a mistake?"), cm(s[i]), s.map((x, k): TCand => [cm(x), `${nm[k]} = ${cm(x)} is right.`]).filter((_, k) => k !== i),
    `${nm[i]} = ${cm(p[i])}, not ${cm(s[i])}: a zero was lost.`, { pic: am(a, b, { show: s }) });
});
const amDiff: Gen = (rnd, level) => {
  const [a, b] = two2(rnd), p = four(a, b);
  return nq(level, form(rnd, `How much greater is ${mx(a, b)} than ${mx(a, T(b))}? Use the area model.`, `Use the area model: how much greater is ${mx(a, b)} than ${mx(a, T(b))}?`), a * O(b),
    [[p[1], `That is only ${PART(a, b)[1]}: add ${PART(a, b)[3]} = ${p[3]} too.`], [p[3], `That is only ${PART(a, b)[3]}: add ${PART(a, b)[1]} = ${p[1]} too.`], [O(b), `That is how much greater the factor is: the product grows by ${a} groups of ${O(b)}.`], [a * b, "That is the whole product."]],
    `The difference is the ones column: ${p[1]} + ${p[3]} = ${a * O(b)}, which is ${mx(a, O(b))}.`, 1, { pic: am(a, b) });
};

// ======================= 3.4.2 partial products =======================
const plus = (l: number[]) => l.map(cm).join(" + ");
const ppFour: Gen = (rnd, level) => {
  const [a, b] = two2(rnd), p = four(a, b), alt = (i: number, v: number) => plus(p.map((x, k) => (k === i ? v : x)));
  return tq(level, form(rnd, `Which partial products add up to ${mx(a, b)}?`, `${mx(a, b)}: which four partial products are right?`), plus(p), shuffled(rnd, [
    [alt(1, p[1] / 10), `${PART(a, b)[1]} is ${p[1]}, not ${p[1] / 10}.`], [alt(0, p[0] / 10), `${PART(a, b)[0]} is ${cm(p[0])}, not ${p[0] / 10}.`], [alt(3, p[3] * 10), `${PART(a, b)[3]} is ${p[3]}, not ${p[3] * 10}.`]] as TCand[]),
  `${PART(a, b).map((x, k) => `${x} = ${cm(p[k])}`).join(", ")}.`);
};
const ppMiss: Gen = (rnd, level) => {
  const [a, b] = two2(rnd), [r1, r2] = rows(a, b);
  return nq(level, form(rnd, `Split ${b} into ${T(b)} and ${O(b)}: ${mx(a, b)} = ___ + ${cm(r1)}. What is the missing partial product?`, `What is the missing partial product? ${mx(a, b)} = ___ + ${cm(r1)}`), r2,
    [[r2 / 10, `${mx(a, T(b))} is ${cm(r2)}, not ${r2 / 10}: ${T(b)} is tens.`], [T(a) * T(b), `That is only ${T(a)} ${X} ${T(b)}: multiply all of ${a} by ${T(b)}.`], [a * b, "That is the whole product."], [r2 + r1, "That adds the ones part again."]],
    `${mx(a, T(b))} = ${cm(r2)}, and ${cm(r2)} + ${cm(r1)} = ${cm(a * b)}.`, 10);
};
const ppSum: Gen = (rnd, level) => {
  const [a, b] = two2(rnd), p = four(a, b), Pv = a * b;
  return nq(level, form(rnd, `The partial products of ${mx(a, b)} are ${cm(p[0])}, ${p[1]}, ${p[2]} and ${p[3]}. What is the product?`, `Add the partial products ${cm(p[0])}, ${p[1]}, ${p[2]} and ${p[3]}: what is ${mx(a, b)}?`), Pv,
    [[Pv - p[1], `That leaves out ${p[1]}.`], [Pv - p[3], `That leaves out ${p[3]}.`], [Pv + 100, "That regroups one hundred too many."], [Pv - 100, "That forgets to regroup a hundred."]], `${plus(p)} = ${cm(Pv)}.`, 10);
};
const ppFrom: Gen = (rnd, level) => re(() => {
  const [a, b] = two2(rnd), p = four(a, b), key = (x: number, y: number) => four(x, y).sort((u, v) => u - v).join(), K = key(a, b);
  const sw = (n: number) => O(n) * 10 + T(n) / 10, cand: [number, number][] = [[a, sw(b)], [sw(a), b], [a + 1, b], [a, b + 1], [a + 10, b]];
  const w = cand.filter(([x, y]) => O(x) && O(y) && x < 100 && y < 100 && key(x, y) !== K).slice(0, 3);
  if (w.length < 3) return undefined;
  return tq(level, form(rnd, `${cm(p[0])}, ${p[1]}, ${p[2]} and ${p[3]} are the partial products of which multiplication?`, `Which multiplication has the partial products ${cm(p[0])}, ${p[1]}, ${p[2]} and ${p[3]}?`), mx(a, b),
    w.map(([x, y]): TCand => [mx(x, y), `Its partial products are ${plus(four(x, y))}.`]), `${PART(a, b).map((x, k) => `${x} = ${cm(p[k])}`).join(", ")}.`);
});
const ppWrong: Gen = (rnd, level) => re(() => {
  const [a, b] = two2(rnd), p = four(a, b), i = int(rnd, 0, 2), s = p.map((x, k) => (k === i ? x / 10 : x)), nm = PART(a, b), n = who(rnd);
  if (new Set(s).size < 4) return undefined;
  return tq(level, form(rnd, `${n} found the partial products of ${mx(a, b)}: ${s.map(cm).join(", ")}. Which one is wrong?`, `${n} wrote ${s.map(cm).join(", ")} for the partial products of ${mx(a, b)}. Which partial product is wrong?`), cm(s[i]),
    s.map((x, k): TCand => [cm(x), `${nm[k]} = ${cm(x)} is right.`]).filter((_, k) => k !== i), `${nm[i]} = ${cm(p[i])}, not ${cm(s[i])}.`);
});
const ppJoin: Gen = (rnd, level) => {
  const a = full(rnd, 2), c = int(rnd, 2, 8), b = re(() => { const x = int(rnd, 2, 8) * 10 + (10 - c); return x < 100 ? x : undefined; }), s = b + c;
  return nq(level, form(rnd, `What is ${mx(a, b)} + ${mx(a, c)}?`, `Use the Distributive Property: what is ${mx(a, b)} + ${mx(a, c)}?`), a * s,
    [[a * b + c, `That adds ${c}, not ${mx(a, c)}.`], [a * b, `That leaves out ${mx(a, c)}.`], [a * s + a, `${b} + ${c} = ${s}, not ${s + 1}.`], [a * s - a, `${b} + ${c} = ${s}, not ${s - 1}.`]],
    `${a} groups of ${b} and ${a} groups of ${c} are ${a} groups of ${s}: ${mx(a, s)} = ${cm(a * s)}.`, 10);
};

// ======================= 3.4.3 multiply 2 digits by 2 digits (standard algorithm) =======================
const big2 = (rnd: Rnd) => [full(rnd, 2, 4), full(rnd, 2, 4)];
const m2Prod: Gen = (rnd, level) => { const [a, b] = big2(rnd); return nq(level, form(rnd, `Use the standard algorithm: what is ${mx(a, b)}?`, `Multiply with the standard algorithm. What is ${mx(a, b)}?`), a * b, slips2(a, b), how2(a, b), 10); };
const m2Row: Gen = (rnd, level) => {
  const [a, b] = big2(rnd), [r1, r2] = rows(a, b);
  return nq(level, form(rnd, `${mx(a, b)} is worked the standard way. What is the second row, ${mx(a, T(b))}?`, `In the standard algorithm for ${mx(a, b)}, what is the tens row?`), r2,
    [[r2 / 10, `That forgets the zero: the tens row is ${mx(a, T(b))}, not ${mx(a, T(b) / 10)}.`], [r1, `That is the ones row, ${mx(a, O(b))}.`], [noCarry(a, T(b) / 10) * 10, "That forgets to add the regrouped digit."], [a * b, "That is the whole product."]],
    `${mx(a, T(b))} = ${cm(r2)}.`, 10);
};
/** two boxes: the tens digit of a and the ones digit of b; exactly one pair of digits fits the product */
const m2Box: Gen = (rnd, level) => re(() => {
  const [a, b] = big2(rnd), Pv = a * b, x = Math.floor(a / 10), y = O(b), fits: number[][] = [];
  for (let u = 1; u <= 9; u++) for (let v = 0; v <= 9; v++) if ((u * 10 + O(a)) * (T(b) + v) === Pv) fits.push([u, v]);
  if (fits.length !== 1) return undefined;
  const r = (u: number, v: number) => `${u} and ${v}`, c: [number, number][] = [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1], [y, x], [x + 1, y + 1], [x - 1, y - 1]];
  const w = c.filter(([u, v], i) => u >= 1 && u <= 9 && v >= 0 && v <= 9 && !(u === x && v === y) && c.findIndex(([p, q]) => p === u && q === v) === i).slice(0, 3);
  if (w.length < 3) return undefined;
  return tq(level, form(rnd, `What digits go in the boxes, in order? □${O(a)} ${X} ${T(b) / 10}□ = ${cm(Pv)}`, `Find the two missing digits, in order: □${O(a)} ${X} ${T(b) / 10}□ = ${cm(Pv)}`), r(x, y),
    w.map(([u, v]): TCand => [r(u, v), `${mx(u * 10 + O(a), T(b) + v)} = ${cm((u * 10 + O(a)) * (T(b) + v))}.`]), `${mx(a, b)} = ${cm(Pv)}; the ones digits ${O(a)} ${X} ${y} give the ones digit of the product.`);
});
const m2Near: Gen = (rnd, level) => {
  const [a, b] = big2(rnd), up = rnd() < 0.5, c = up ? b + 1 : b - 1;
  return nq(level, `${mx(a, b)} = ${cm(a * b)}. How much ${up ? "greater" : "less"} is ${mx(a, c)}?`, a,
    [[1, `That is how much the factor changes: the product changes by a whole group of ${a}.`], [c, `${c} is the new factor; the product changes by one group of ${a}.`], [a * 2, "That counts two groups; only one group changes."]],
    `${mx(a, c)} has one group of ${a} ${up ? "more" : "fewer"} than ${mx(a, b)}: the product is ${a} ${up ? "greater" : "less"}.`);
};
const MIST2 = ["The tens row is missing its zero", "The regrouped digits were not added", "Only one row was found", "It is right"];
const m2Err: Gen = (rnd, level) => re(() => {
  const [a, b] = big2(rnd), [r1, r2] = rows(a, b), k = int(rnd, 0, 3), t = T(b) / 10, n = who(rnd);
  const W = [r1 + a * t, noCarry(a, O(b)) + noCarry(a, t) * 10, rnd() < 0.5 ? r1 : r2, a * b][k];
  if (new Set([r1 + a * t, noCarry(a, O(b)) + noCarry(a, t) * 10, r1, r2, a * b]).size < 5) return undefined;
  return catQ(level, form(rnd, `${n} worked out ${mx(a, b)} and got ${cm(W)}. Which is true?`, `Check ${n}'s work: ${mx(a, b)} = ${cm(W)}. Which is true?`), MIST2, k, how2(a, b),
    [`With its zero the product would be right only if ${cm(W)} were ${cm(a * b)}.`, `Adding them gives ${cm(a * b)}.`, `Both rows give ${cm(a * b)}.`, `${cm(W)} is not ${cm(a * b)}.`]);
});
const m2Big: Gen = (rnd, level) => { const a = full(rnd, 2, 6), b = full(rnd, 2, 6); return nq(level, form(rnd, `Use the standard algorithm: what is ${mx(a, b)}?`, `What is ${mx(a, b)}? Use the standard algorithm.`), a * b, slips2(a, b), how2(a, b), 10); };

// ======================= 3.5.1 multiply 3 digits by 2 digits =======================
const m3 = (rnd: Rnd) => [full(rnd, 3), full(rnd, 2)];
const m3Prod: Gen = (rnd, level) => { const [a, b] = m3(rnd); return nq(level, form(rnd, `What is ${mx(a, b)}?`, `Multiply: ${mx(b, a)} = ___`), a * b, slips2(a, b), how2(a, b), 10); };
const m3Row: Gen = (rnd, level) => {
  const [a, b] = m3(rnd), [r1, r2] = rows(a, b);
  return nq(level, form(rnd, `${mx(a, b)} is worked the standard way. What is the second row, ${mx(a, T(b))}?`, `In the standard algorithm for ${mx(a, b)}, what is the tens row?`), r2,
    [[r2 / 10, `That forgets the zero: the tens row is ${mx(a, T(b))}.`], [r1, `That is the ones row, ${mx(a, O(b))}.`], [noCarry(a, T(b) / 10) * 10, "That forgets to add the regrouped digits."], [a * b, "That is the whole product."]],
    `${mx(a, T(b))} = ${cm(r2)}.`, 10);
};
const m3Box: Gen = (rnd, level) => { const [a, b] = m3(rnd); return boxQ(rnd, level, a, b, int(rnd, 0, 2), form(rnd, "What digit goes in the box?", "Find the missing digit:")); };
const m3Near: Gen = (rnd, level) => {
  const [a, b] = m3(rnd), up = rnd() < 0.5, c = up ? b + 1 : b - 1;
  return nq(level, `What number makes this true? ${mx(a, b)} = ${mx(a, c)} ${up ? "−" : "+"} ___`, a,
    [[1, `The factors differ by 1, but the products differ by a group of ${a}.`], [b, `That is the factor ${b}: the products differ by one group of ${a}.`], [a * 2, "Only one group of the number changes, not two."]],
    `${mx(a, c)} has one group of ${a} ${up ? "more" : "fewer"} than ${mx(a, b)}, so the blank is ${a}.`);
};
const m3Err: Gen = (rnd, level) => re(() => {
  const [a, b] = m3(rnd), [r1, r2] = rows(a, b), k = int(rnd, 0, 3), t = T(b) / 10, n = who(rnd);
  const W = [r1 + a * t, noCarry(a, O(b)) + noCarry(a, t) * 10, rnd() < 0.5 ? r1 : r2, a * b][k];
  if (new Set([r1 + a * t, noCarry(a, O(b)) + noCarry(a, t) * 10, r1, r2, a * b]).size < 5) return undefined;
  return catQ(level, form(rnd, `${n} worked out ${mx(a, b)} and got ${cm(W)}. Which is true?`, `Check ${n}'s work: ${mx(a, b)} = ${cm(W)}. Which is true?`), MIST2, k, how2(a, b),
    [`With its zero the product would be right only if ${cm(W)} were ${cm(a * b)}.`, `Adding them gives ${cm(a * b)}.`, `Both rows give ${cm(a * b)}.`, `${cm(W)} is not ${cm(a * b)}.`]);
});
const m3Big: Gen = (rnd, level) => { const a = full(rnd, 3, 5), b = full(rnd, 2, 6); return nq(level, form(rnd, `What is ${mx(a, b)}?`, `Use the standard algorithm: what is ${mx(a, b)}?`), a * b, slips2(a, b), how2(a, b), 10); };

// ======================= 3.6.1 multiply whole numbers with zeros (created: Lesson 3-6 lists no chapter) =======================
/** d digits, a 0 inside (not first, not last) */
const inner = (rnd: Rnd, d: number) => re(() => { const n = nz(rnd, d), s = String(n); return s.slice(1, -1).includes("0") && !/00/.test(s) ? n : undefined; });
const dropZ = (n: number) => Number(String(n).replace(/0/g, ""));
const wzIn: Gen = (rnd, level) => {
  const a = inner(rnd, 3), b = full(rnd, 2);
  return nq(level, form(rnd, `What is ${mx(a, b)}?`, `Multiply. Keep the zero in its place: ${mx(a, b)} = ___`), a * b, [[dropZ(a) * b, `That leaves out the 0 of ${a}: it holds the tens place.`], ...slips2(a, b)], how2(a, b), 10);
};
const wzEnd: Gen = (rnd, level) => {
  const a = inner(rnd, 3), t = int(rnd, 3, 9) * 10;
  return nq(level, form(rnd, `What is ${mx(a, t)}?`, `Find the product: ${mx(t, a)} = ___`), a * t,
    [[a * (t / 10), `That loses the zero of ${t}.`], [dropZ(a) * t, `That leaves out the 0 inside ${a}.`], [a * t * 10, "That has one zero too many."]], `${mx(a, t / 10)} = ${cm(a * (t / 10))}, then one zero: ${cm(a * t)}.`, 10);
};
const wzFour: Gen = (rnd, level) => {
  const a = inner(rnd, 4), b = full(rnd, 2);
  return nq(level, form(rnd, `What is ${mx(a, b)}?`, `Use the standard algorithm: what is ${mx(a, b)}?`), a * b, [[dropZ(a) * b, `That leaves out the 0 of ${cm(a)}: it holds its place.`], ...slips2(a, b)], how2(a, b), 10);
};
const wzMiss: Gen = (rnd, level) => {
  const a = inner(rnd, 3), t = int(rnd, 3, 9) * 10, Pv = a * t;
  return nq(level, form(rnd, `What number makes this true? ___ ${X} ${t} = ${cm(Pv)}`, `Find the missing factor: ${t} ${X} ___ = ${cm(Pv)}`), a,
    [[dropZ(a), `That leaves out the 0 inside: ${mx(dropZ(a), t)} = ${cm(dropZ(a) * t)}.`], [a * 10, `That has one zero too many: ${mx(a * 10, t)} = ${cm(a * 10 * t)}.`], [a + 10, `${mx(a + 10, t)} = ${cm((a + 10) * t)}.`], [a - 10, `${mx(a - 10, t)} = ${cm((a - 10) * t)}.`]],
    `${mx(a, t)} = ${cm(Pv)}.`, 10);
};
const MISTZ = ["The 0 inside the factor was left out", "The tens row is missing its zero", "Only one row was found", "It is right"];
const wzErr: Gen = (rnd, level) => re(() => {
  const a = inner(rnd, 4), b = full(rnd, 2), [r1, r2] = rows(a, b), k = int(rnd, 0, 3), n = who(rnd), W = [dropZ(a) * b, r1 + a * (T(b) / 10), rnd() < 0.5 ? r1 : r2, a * b][k];
  if (new Set([dropZ(a) * b, r1 + a * (T(b) / 10), r1, r2, a * b]).size < 5) return undefined;
  return catQ(level, form(rnd, `${n} worked out ${mx(a, b)} and got ${cm(W)}. Which is true?`, `Check ${n}'s work: ${mx(a, b)} = ${cm(W)}. Which is true?`), MISTZ, k, how2(a, b),
    [`Even with ${cm(a)} the product is ${cm(a * b)}.`, `With its zero the product is ${cm(a * b)}.`, `Both rows give ${cm(a * b)}.`, `${cm(W)} is not ${cm(a * b)}.`]);
});
const wzBig: Gen = (rnd, level) => {
  const a = inner(rnd, 4), t = int(rnd, 3, 9) * 10;
  return nq(level, form(rnd, `What is ${mx(a, t)}?`, `Find the product: ${mx(t, a)} = ___`), a * t,
    [[a * (t / 10), `That loses the zero of ${t}.`], [dropZ(a) * t, `That leaves out the 0 inside ${cm(a)}.`], [a * t * 10, "That has one zero too many."]], `${mx(a, t / 10)} = ${cm(a * (t / 10))}, then one zero: ${cm(a * t)}.`, 10);
};

// ======================= 3.7.1 multiply by 2-digit numbers: complete the missing steps =======================
const steps = (a: number, b: number, k: number) => {
  const [r1, r2] = rows(a, b), s = [`${cm(a)} ${X} ${O(b)} = ${cm(r1)}`, `${cm(a)} ${X} ${T(b)} = ${cm(r2)}`, `${cm(r1)} + ${cm(r2)} = ${cm(a * b)}`];
  if (k === 0) s[0] = `${cm(a)} ${X} ${O(b)} = ___`, s[2] = "add the two rows";
  if (k === 1) s[1] = `${cm(a)} ${X} ${T(b)} = ___`, s[2] = "add the two rows";
  if (k === 2) s[2] = `${cm(r1)} + ${cm(r2)} = ___`;
  if (k === 3) s[0] = `___ ${X} ${O(b)} = ${cm(r1)}`, s[1] = `___ ${X} ${T(b)} = ${cm(r2)}`;
  return `Complete the steps of ${mx(a, b)}. Ones row: ${s[0]}. Tens row: ${s[1]}. Product: ${s[2]}.`;
};
const msOne: Gen = (rnd, level) => {
  const a = full(rnd, 3), b = full(rnd, 2), [r1, r2] = rows(a, b);
  return nq(level, steps(a, b, 0), r1, [[noCarry(a, O(b)), "That forgets to add the regrouped digits."], [carryFirst(a, O(b)), "That adds a regrouped digit before multiplying."], [r2, "That is the tens row."]], `${mx(a, O(b))} = ${cm(r1)}.`, 10);
};
const msTen: Gen = (rnd, level) => {
  const a = full(rnd, 3), b = full(rnd, 2), [r1, r2] = rows(a, b);
  return nq(level, steps(a, b, 1), r2, [[r2 / 10, `That forgets the zero: ${T(b)} is ${T(b) / 10} tens.`], [noCarry(a, T(b) / 10) * 10, "That forgets to add the regrouped digits."], [r1, "That is the ones row."], [r2 * 10, "That has one zero too many."]], `${mx(a, T(b))} = ${cm(r2)}.`, 10);
};
const msSum: Gen = (rnd, level) => {
  const a = full(rnd, 4), b = full(rnd, 2), [r1, r2] = rows(a, b);
  return nq(level, steps(a, b, 2), a * b, [[r1 + r2 / 10, "That adds the tens row without its zero."], [a * b - 1000, "That forgets to regroup a thousand."], [a * b + 1000, "That regroups one thousand too many."], [a * b - 100, "That forgets to regroup a hundred."]], `${cm(r1)} + ${cm(r2)} = ${cm(a * b)}.`, 10);
};
const msTop: Gen = (rnd, level) => {
  const a = full(rnd, 4), b = full(rnd, 2);
  return nq(level, steps(a, b, 3), a, [[a * 10, `With ${cm(a * 10)}, the ones row would be ${cm(a * 10 * O(b))}.`], [a + 1, `${mx(a + 1, O(b))} = ${cm((a + 1) * O(b))}.`], [a - 1, `${mx(a - 1, O(b))} = ${cm((a - 1) * O(b))}.`], [a + 10, `${mx(a + 10, O(b))} = ${cm((a + 10) * O(b))}.`]],
    `${mx(a, O(b))} = ${cm(a * O(b))} and ${mx(a, T(b))} = ${cm(a * T(b))}: the factor is ${cm(a)}.`, 10);
};
const msCarry: Gen = (rnd, level) => {
  const a = full(rnd, 4), m = int(rnd, 3, 9), c = Math.floor((O(a) * m) / 10);
  return nq(level, form(rnd, `${mx(a, m)} is worked the standard way. ${O(a)} ${X} ${m} = ${O(a) * m}: what digit is regrouped to the tens?`, `In ${mx(a, m)}, the ones give ${O(a)} ${X} ${m} = ${O(a) * m}. What digit is regrouped to the tens?`), c,
    [[(O(a) * m) % 10, `${(O(a) * m) % 10} is written in the ones; the tens digit is regrouped.`], [c + 1, `${O(a) * m} has ${c} tens, not ${c + 1}.`], [m, `${m} is the factor, not the regrouped digit.`]],
    `${O(a) * m} = ${c} tens and ${(O(a) * m) % 10} ones: write ${(O(a) * m) % 10}, regroup ${c}.`);
};
const msTen4: Gen = (rnd, level) => {
  const a = full(rnd, 4), b = full(rnd, 2), [r1, r2] = rows(a, b);
  return nq(level, steps(a, b, 1), r2, [[r2 / 10, `That forgets the zero: ${T(b)} is ${T(b) / 10} tens.`], [noCarry(a, T(b) / 10) * 10, "That forgets to add the regrouped digits."], [r1, "That is the ones row."], [r2 * 10, "That has one zero too many."]], `${mx(a, T(b))} = ${cm(r2)}.`, 10);
};

// ======================= 3.7.2 multiply by 2-digit numbers =======================
const mbThree: Gen = (rnd, level) => { const a = full(rnd, 3), b = full(rnd, 2); return nq(level, form(rnd, `Multiply: what is ${mx(a, b)}?`, `What is the product of ${cm(a)} and ${b}?`), a * b, slips2(a, b), how2(a, b), 10); };
const mbFour: Gen = (rnd, level) => { const a = full(rnd, 4), b = full(rnd, 2); return nq(level, form(rnd, `Multiply: what is ${mx(a, b)}?`, `What is the product of ${cm(a)} and ${b}?`), a * b, slips2(a, b), how2(a, b), 10); };
const mbMost: Gen = (rnd, level) => re(() => {
  const l = [0, 1, 2, 3].map(() => [full(rnd, 4), full(rnd, 2)]), v = l.map(([x, y]) => x * y), top = Math.max(...v), i = v.indexOf(top), most = rnd() < 0.5;
  const pickV = most ? top : Math.min(...v), j = v.indexOf(pickV);
  if (new Set(v).size < 4 || i < 0) return undefined;
  return tq(level, `Which product is the ${most ? "greatest" : "least"}?`, mx(l[j][0], l[j][1]), l.filter((_, k) => k !== j).map(([x, y]): TCand => [mx(x, y), `${mx(x, y)} = ${cm(x * y)}, ${most ? "less" : "more"} than ${cm(pickV)}.`]), `${mx(l[j][0], l[j][1])} = ${cm(pickV)}.`);
});
const mbMiss: Gen = (rnd, level) => {
  const a = full(rnd, 4), b = full(rnd, 2);
  return nq(level, form(rnd, `What number makes this true? ___ ${X} ${b} = ${cm(a * b)}`, `Find the missing factor: ${b} ${X} ___ = ${cm(a * b)}`), a,
    [[a * 10, `${mx(a * 10, b)} = ${cm(a * 10 * b)}.`], [a + 1, `${mx(a + 1, b)} = ${cm((a + 1) * b)}.`], [a - 1, `${mx(a - 1, b)} = ${cm((a - 1) * b)}.`], [a + 10, `${mx(a + 10, b)} = ${cm((a + 10) * b)}.`]],
    `${mx(a, b)} = ${cm(a * b)}.`, 10);
};
const mbErr: Gen = (rnd, level) => re(() => {
  const a = full(rnd, 4), b = full(rnd, 2), [r1, r2] = rows(a, b), k = int(rnd, 0, 3), t = T(b) / 10, n = who(rnd);
  const W = [r1 + a * t, noCarry(a, O(b)) + noCarry(a, t) * 10, rnd() < 0.5 ? r1 : r2, a * b][k];
  if (new Set([r1 + a * t, noCarry(a, O(b)) + noCarry(a, t) * 10, r1, r2, a * b]).size < 5) return undefined;
  return catQ(level, form(rnd, `${n} worked out ${mx(a, b)} and got ${cm(W)}. Which is true?`, `Check ${n}'s work: ${mx(a, b)} = ${cm(W)}. Which is true?`), MIST2, k, how2(a, b),
    [`With its zero the product would be right only if ${cm(W)} were ${cm(a * b)}.`, `Adding them gives ${cm(a * b)}.`, `Both rows give ${cm(a * b)}.`, `${cm(W)} is not ${cm(a * b)}.`]);
});
const mbComp: Gen = (rnd, level) => {
  const a = full(rnd, 4), t = int(rnd, 3, 9) * 10, d = int(rnd, 1, 3), b = t - d;
  return nq(level, form(rnd, `What number makes this true? ${mx(a, b)} = ${mx(a, t)} − ___`, `Use compensation: ${mx(a, b)} = ${mx(a, t)} − ___. What is the missing number?`), a * d,
    [[d, `That takes away ${d}; ${mx(a, t)} has ${d} more groups of ${cm(a)}.`], [a, `That takes away one group of ${cm(a)}; there are ${d} more.`], [a * (d + 1), `${t} − ${b} = ${d}, not ${d + 1}.`]].filter(([x]) => x !== a * d) as Cand[],
    `${t} is ${d} more than ${b}: ${mx(a, t)} has ${d} more ${d === 1 ? "group" : "groups"} of ${cm(a)}, ${mx(a, d)} = ${cm(a * d)}.`, 10);
};

// ======================= 3.8.1 multiply multi-digit numbers: word problems =======================
const wmOne: Gen = (rnd, level) => { const n = full(rnd, 4), g = full(rnd, 2); return prodStory(rnd, level, g, n, false, `${mx(n, g)} = ${cm(g * n)}.`, slips2(n, g)); };
const wmCost: Gen = (rnd, level) => { const p = full(rnd, 3), g = full(rnd, 2); return prodStory(rnd, level, g, p, true, `${mx(p, g)} = ${cm(g * p)}.`, slips2(p, g)); };
const wmTwo: Gen = (rnd, level) => {
  const a = full(rnd, 3), b = full(rnd, 2), c = full(rnd, 3), d = full(rnd, 2), s = a * b + c * d;
  return nq(level, `A store gets ${a} boxes of ${b} cans and ${c} boxes of ${d} cans. How many cans does it get in all?`, s,
    [[a * b, `That is the first order only: add ${mx(c, d)}.`], [c * d, `That is the second order only: add ${mx(a, b)}.`], [(a + c) * b, `That uses ${b} cans for every box.`], [rows(a, b)[0] + a * (T(b) / 10) + c * d, "That forgets a zero in a tens row."]],
    `${mx(a, b)} = ${cm(a * b)} and ${mx(c, d)} = ${cm(c * d)}; ${cm(a * b)} + ${cm(c * d)} = ${cm(s)}.`, 10);
};
const wmLeft: Gen = (rnd, level) => re(() => {
  const g = full(rnd, 2), p = full(rnd, 3), cost = g * p, B = (Math.floor(cost / 10000) + int(rnd, 1, 2)) * 10000, n = who(rnd);
  if (B - cost < 1000) return undefined;
  return money(nq(level, `${n} has ${$(B)}. ${n} buys ${g} computers at ${$(p)} each. How much money is left?`, B - cost,
    [[cost, "That is the cost: subtract it from the money."], [B - (rows(p, g)[0] + p * (T(g) / 10)), "That cost forgets the zero of the tens row."], [B - cost + 1000, "That is 1,000 too much."], [B - cost - 100, "That is 100 too little."]],
    `${mx(g, p)} = ${cm(cost)}; ${cm(B)} − ${cm(cost)} = ${cm(B - cost)}.`, 10));
});
const wmMore: Gen = (rnd, level) => re(() => {
  const a = full(rnd, 3), b = full(rnd, 2), c = full(rnd, 3), d = full(rnd, 2), x = a * b, y = c * d;
  if (Math.abs(x - y) < 1000) return undefined;
  const big = x > y ? "A" : "B", diff = Math.abs(x - y);
  return nq(level, `Truck A carries ${a} crates of ${b} cans. Truck B carries ${c} crates of ${d} cans. How many more cans does Truck ${big} carry?`, diff,
    [[Math.max(x, y), "That is one truck's cans: subtract the other truck's."], [x + y, "That adds the trucks: compare by subtracting."], [diff + 1000, "That is 1,000 too many."], [diff - 100, "That is 100 too few."]],
    `Truck A: ${mx(a, b)} = ${cm(x)}; Truck B: ${mx(c, d)} = ${cm(y)}; ${cm(Math.max(x, y))} − ${cm(Math.min(x, y))} = ${cm(diff)}.`, 10);
});
const wmThree: Gen = (rnd, level) => {
  const a = full(rnd, 2), b = full(rnd, 2), c = full(rnd, 3), s = a * b * c;
  return nq(level, form(rnd, `A school has ${a} classes. Each class reads ${b} books, and each book has ${c} pages. How many pages are read in all?`, `A factory has ${a} machines. Each machine fills ${b} boxes, and each box holds ${c} beads. How many beads are there in all?`), s,
    [[a * b, `That is ${mx(a, b)} only: multiply by ${c} too.`], [b * c, `That is ${mx(b, c)} only: multiply by ${a} too.`], [a * b + c, `That adds ${c}: multiply by it.`], [s * 10, "That has one zero too many."]],
    `${mx(a, b)} = ${cm(a * b)}; ${mx(a * b, c)} = ${cm(s)}.`, 10);
};

// ======================= 3.9 critique reasoning: reasonable answers =======================
/** |x − e| compared with e */
const off = (x: number, e: number) => Math.abs(x - e) / e;
/** a "which answer is reasonable" question: the exact answer is near the estimate; every slip is far from it */
function reasonQ(level: Level, question: string, exact: number, e: number, slips: Cand[], how: string, $m = false): Question | undefined {
  if (off(exact, e) >= 0.25) return undefined;
  const far = slips.filter(([x]) => x > 0 && Number.isInteger(x) && x !== exact && off(x, e) > 0.4);
  if (new Set(far.map(([x]) => x)).size < 3) return undefined;
  const q = nq(level, question, exact, far.map(([x, t]): Cand => [x, `${t} It is far from the estimate, ${cm(e)}.`]), how);
  return $m ? money(q) : q;
}
const YN = (y: boolean, e: number) => `${y ? "Yes" : "No"}: the estimate is ${cm(e)}`;
function ynQ(rnd: Rnd, level: Level, setup: string, shown: number, e: number, exact: number, eWrong: number): Question | undefined {
  const ok = off(shown, e) < 0.25, n = who(rnd);
  if (off(exact, e) >= 0.25 || (shown !== exact && off(shown, e) <= 0.4) || eWrong === e) return undefined;
  return tq(level, `${setup} ${n}'s answer is ${cm(shown)}. Is it reasonable?`, YN(ok, e), [[YN(!ok, e), `${cm(shown)} is ${ok ? "close to" : "far from"} ${cm(e)}.`], [YN(ok, e * 10), "That estimate has one zero too many."], [YN(!ok, eWrong), `That estimate rounds a factor the wrong way.`]],
    `Round to the greatest place: about ${cm(e)}, ${ok ? "close to" : "far from"} ${cm(shown)}.`);
}
const raWhich: Gen = (rnd, level) => re(() => {
  const g = nz(rnd, 3), n = nz(rnd, 2), s = grp(pick(rnd, GROUPS))(g, n), e = lead(g) * lead(n), x = g * n, [r1] = rows(g, n);
  return reasonQ(level, `${askMany(s)} Which answer is reasonable?`, x, e, [[r1 + g * (T(n) / 10), "That loses the zero of the tens row."], [x * 10, "That has one zero too many."], [r1, "That is only the ones row."], [g + n, "That adds the numbers."]], `About ${mx(lead(g), lead(n))} = ${cm(e)}; exactly ${mx(g, n)} = ${cm(x)}.`);
});
const raCost: Gen = (rnd, level) => re(() => {
  const g = nz(rnd, 2), p = nz(rnd, 3), s = pick(rnd, COSTS)(g, p), e = lead(g) * lead(p), x = g * p, [r1] = rows(p, g);
  return reasonQ(level, `${askMuch(s)} Which answer is reasonable?`, x, e, [[r1 + p * (T(g) / 10), "That loses the zero of the tens row."], [x * 10, "That has one zero too many."], [r1, "That is only the ones row."], [g + p, "That adds the numbers."]], `About ${mx(lead(g), lead(p))} = ${cm(e)}; exactly ${mx(g, p)} = ${cm(x)}.`, true);
});
const raYes: Gen = (rnd, level) => re(() => {
  const g = clear(rnd, 3), n = clear(rnd, 2), s = grp(pick(rnd, GROUPS))(g, n), e = lead(g) * lead(n), x = g * n, [r1] = rows(g, n), shown = rnd() < 0.5 ? x : r1 + g * (T(n) / 10);
  return ynQ(rnd, level, askMany(s), shown, e, x, other(g) * lead(n));
});
const raWho: Gen = (rnd, level) => re(() => {
  const g = nz(rnd, 4), n = nz(rnd, 2), s = grp(pick(rnd, GROUPS))(g, n), e = lead(g) * lead(n), x = g * n, [r1] = rows(g, n), slip = r1 + g * (T(n) / 10);
  const [p, q] = re(() => { const a = who(rnd), b = who(rnd); return a !== b ? [a, b] : undefined; }), k = int(rnd, 0, 2), say = [[x, slip], [slip, x], [slip, x * 10]][k];
  if (off(x, e) >= 0.25 || off(slip, e) <= 0.4) return undefined;
  const ans = k === 0 ? p : k === 1 ? q : "Neither";
  return tq(level, `${askMany(s)} ${p} says ${cm(say[0])}. ${q} says ${cm(say[1])}. Whose answer is reasonable?`, ans, [p, q, "Both", "Neither"].filter((o) => o !== ans).map((o): TCand => [o, o === "Both" ? "The two answers are far apart: they cannot both be close." : `Check that answer with the estimate.`]),
    `About ${mx(lead(g), lead(n))} = ${cm(e)}: ${cm(say[0])} is ${off(say[0], e) < 0.25 ? "close to it" : "far from it"} and ${cm(say[1])} is ${off(say[1], e) < 0.25 ? "close to it" : "far from it"}.`);
});
const raFour: Gen = (rnd, level) => re(() => {
  const g = nz(rnd, 4), n = nz(rnd, 2), s = grp(pick(rnd, GROUPS))(g, n), e = lead(g) * lead(n), x = g * n, [r1] = rows(g, n);
  return reasonQ(level, `${askMany(s)} Which answer is reasonable?`, x, e, [[r1 + g * (T(n) / 10), "That loses the zero of the tens row."], [x * 10, "That has one zero too many."], [r1, "That is only the ones row."], [x / 10, "That has one zero too few."]], `About ${mx(lead(g), lead(n))} = ${cm(e)}; exactly ${mx(g, n)} = ${cm(x)}.`);
});
const raYes4: Gen = (rnd, level) => re(() => {
  const g = clear(rnd, 4), n = clear(rnd, 2), s = grp(pick(rnd, GROUPS))(g, n), e = lead(g) * lead(n), x = g * n, shown = rnd() < 0.5 ? x : x * 10;
  return ynQ(rnd, level, askMany(s), shown, e, x, other(g) * lead(n));
});
// ---- 3.9.2 multi-step ----
const rmSum: Gen = (rnd, level) => re(() => {
  const a = nz(rnd, 2), b = nz(rnd, 3), c = nz(rnd, 2), d = nz(rnd, 3), x = a * b + c * d, e = lead(a) * lead(b) + lead(c) * lead(d);
  return reasonQ(level, `A store gets ${a} boxes of ${b} cans and ${c} boxes of ${d} cans. How many cans does it get in all? Which answer is reasonable?`, x, e,
    [[a * b, "That is the first order only."], [c * d, "That is the second order only."], [x * 10, "That has one zero too many."], [(a + c) * (b + d), "That adds before multiplying."]], `About ${mx(lead(a), lead(b))} + ${mx(lead(c), lead(d))} = ${cm(e)}; exactly ${cm(a * b)} + ${cm(c * d)} = ${cm(x)}.`);
});
const rmLeft: Gen = (rnd, level) => re(() => {
  const g = nz(rnd, 2), p = nz(rnd, 3), cost = g * p, ec = lead(g) * lead(p), B = (Math.floor(Math.max(cost, ec) / 10000) + 2) * 10000, n = who(rnd);
  return reasonQ(level, `${n} has ${$(B)}. ${n} buys ${g} computers at ${$(p)} each. How much money is left? Which answer is reasonable?`, B - cost, B - ec,
    [[cost, "That is the cost, not what is left."], [B + cost, "That adds the cost."], [(B - cost) * 10, "That has one zero too many."], [B - cost * 10, "That cost has one zero too many."]], `About ${cm(B)} − ${mx(lead(g), lead(p))} = ${cm(B - ec)}; exactly ${cm(B)} − ${cm(cost)} = ${cm(B - cost)}.`, true);
});
const rmYes: Gen = (rnd, level) => re(() => {
  const a = clear(rnd, 2), b = clear(rnd, 3), c = clear(rnd, 2), d = clear(rnd, 3), x = a * b + c * d, e = lead(a) * lead(b) + lead(c) * lead(d), shown = rnd() < 0.5 ? x : a * b;
  return ynQ(rnd, level, `A store gets ${a} boxes of ${b} cans and ${c} boxes of ${d} cans. How many cans does it get in all?`, shown, e, x, other(a) * lead(b) + lead(c) * lead(d));
});
const rmWho: Gen = (rnd, level) => re(() => {
  const a = nz(rnd, 3), b = nz(rnd, 2), c = nz(rnd, 3), d = nz(rnd, 2), x = a * b - c * d, ex = lead(a) * lead(b) - lead(c) * lead(d);
  if (x <= 0 || ex <= 0) return undefined;
  const slip = a * b + c * d, [p, q] = re(() => { const u = who(rnd), v = who(rnd); return u !== v ? [u, v] : undefined; }), k = int(rnd, 0, 2), say = [[x, slip], [slip, x], [slip, a * b]][k];
  if (off(x, ex) >= 0.25 || off(slip, ex) <= 0.4 || off(a * b, ex) <= 0.4) return undefined;
  const ans = k === 0 ? p : k === 1 ? q : "Neither";
  return tq(level, `Truck A carries ${a} crates of ${b} cans. Truck B carries ${c} crates of ${d} cans. How many more cans does Truck A carry? ${p} says ${cm(say[0])}. ${q} says ${cm(say[1])}. Whose answer is reasonable?`, ans,
    [p, q, "Both", "Neither"].filter((o) => o !== ans).map((o): TCand => [o, o === "Both" ? "The two answers are far apart: they cannot both be close." : "Check that answer with the estimate."]),
    `About ${mx(lead(a), lead(b))} − ${mx(lead(c), lead(d))} = ${cm(ex)}: ${cm(say[0])} is ${off(say[0], ex) < 0.25 ? "close to it" : "far from it"} and ${cm(say[1])} is ${off(say[1], ex) < 0.25 ? "close to it" : "far from it"}.`);
});
const rmThree: Gen = (rnd, level) => re(() => {
  const a = nz(rnd, 2), b = nz(rnd, 2), c = nz(rnd, 3), x = a * b * c, e = lead(a) * lead(b) * lead(c);
  return reasonQ(level, `A school has ${a} classes. Each class reads ${b} books, and each book has ${c} pages. How many pages are read in all? Which answer is reasonable?`, x, e,
    [[a * b * c / 10, "That has one zero too few."], [x * 10, "That has one zero too many."], [b * c, "That is one class only."], [a * b + c, "That adds the pages."]], `About ${lead(a)} ${X} ${lead(b)} ${X} ${cm(lead(c))} = ${cm(e)}; exactly ${cm(x)}.`);
});
const rmTwo: Gen = (rnd, level) => re(() => {
  const a = nz(rnd, 4), b = int(rnd, 3, 9), c = nz(rnd, 3), d = int(rnd, 3, 9), x = a * b + c * d, e = lead(a) * b + lead(c) * d;
  return reasonQ(level, `A theater sells ${cm(a)} tickets at ${$(b)} on Friday and ${c} tickets at ${$(d)} on Saturday. How much money is that in all? Which answer is reasonable?`, x, e,
    [[a * b, "That is Friday only."], [x * 10, "That has one zero too many."], [c * d, "That is Saturday only."], [(a + c) + (b + d), "That adds all the numbers."]], `About ${mx(lead(a), b)} + ${mx(lead(c), d)} = ${cm(e)}; exactly ${cm(a * b)} + ${cm(c * d)} = ${cm(x)}.`, true);
});

// ======================= chapters =======================
const T3 = {
  pt: Q6(ptStep, ptBoth, ptMiss, ptZeros, ptWhich, ptPow),
  ez: Q6(ezTwo, ezBoth, ezMiss, ezFriend, ezSame, ezCheck),
  ew: Q6(ewOne, ewCost, ewThree, ewMore, ewEach, ewExpr),
  es: Q6(esRound, esWhich, esBetween, esOver, esFour, esCompat),
  ep: Q6(epAbout, epCost, epEnough, epMore, epTotal, epLeft),
  m1: Q6(m1Five, m1Zero, m1Box, m1Err, m1Six, m1Rel),
  w1: Q6(w1One, w1Cost, w1Left, w1Times, w1Two, w1More),
  am: Q6(amProd, amTwo, amFactors, amTop, amWrong, amDiff),
  pp: Q6(ppFour, ppMiss, ppSum, ppFrom, ppWrong, ppJoin),
  m2: Q6(m2Prod, m2Row, m2Box, m2Near, m2Err, m2Big),
  m3: Q6(m3Prod, m3Row, m3Box, m3Near, m3Err, m3Big),
  wz: Q6(wzIn, wzEnd, wzFour, wzMiss, wzErr, wzBig),
  ms: Q6(msOne, msTen, msSum, msCarry, msTop, msTen4),
  mb: Q6(mbThree, mbFour, mbMost, mbMiss, mbErr, mbComp),
  wm: Q6(wmOne, wmCost, wmTwo, wmLeft, wmMore, wmThree),
  ra: Q6(raWhich, raCost, raYes, raWho, raFour, raYes4),
  rm: Q6(rmSum, rmLeft, rmYes, rmWho, rmThree, rmTwo),
};
const IM: Record<keyof typeof T3, IntroPart[]> = {
  pt: I("Patterns with zeros", "Use a basic fact, then count zeros. 4 times 9 is 36, so 4 times 90 is 360, 4 times 900 is 3,600, and 40 times 900 is 36,000: each zero in a factor puts one more zero in the product. When the basic fact ends in zero, keep its zero too: 5 times 6 is 30, so 50 times 600 is 30,000, which ends with four zeros. A power of ten is 1 with zeros: 10 to the third power is 1,000. So 3 times 10 to the second, times 7 times 10 to the third, is 21 times 10 to the fifth, 2,100,000. For a missing factor, find the fact, then count the zeros still needed.", "8 times 7,000: 8 times 7 is 56, then three zeros: 56,000."),
  ez: I("Multiply numbers that end in zeros", "Multiply the numbers without their end zeros, then write all the end zeros after the product. For 23 times 400, 23 times 4 is 92, then two zeros: 9,200. For 70 times 1,800, 7 times 18 is 126, then three zeros: 126,000. Some products make zeros of their own: 25 times 4 is 100, so 250 times 40 is 10,000, with four zeros. Making one factor 10 times as great and the other 10 times as small keeps the product: 30 times 500 is the same as 300 times 50. To check a product, see whether its fact is right and count its zeros.", "64 times 300: 64 times 3 is 192, then two zeros: 19,200."),
  ew: I("Word problems with zeros", "Equal groups are multiplied: the number of groups times the number in each group. 30 boxes with 800 cups each hold 30 times 800, which is 24,000 cups. With three numbers, multiply two of them first, then the third: 200 trays a day of 30 cookies for 40 days is 6,000 a day, then 240,000 in all. To compare, find each total, then subtract. When the total and the number of rows are known, find the missing factor: 32,000 seats in 40 rows is 800 seats in each row, because 40 times 800 is 32,000.", "A shop sells 50 games at $300 each: 50 times 300 is $15,000."),
  es: I("Estimate products", "To estimate, round each factor to its greatest place, then multiply. 362 times 58 is about 400 times 60, which is 24,000. 7,129 times 41 is about 7,000 times 40, 280,000. The exact product is between the products of the rounded-down and rounded-up factors: 362 times 58 is between 300 times 50 and 400 times 60. If both factors are rounded up, the estimate is more than the exact product; if both are rounded down, it is less. Compatible numbers are easy to multiply: 25, 50, 75 with 4 or 8, and tens. 247 times 39 is about 250 times 40, which is 10,000.", "923 times 18 is about 900 times 20, which is 18,000."),
  ep: I("Estimate in word problems", "When a problem asks about how many or about how much, round each number to its greatest place and work with the rounded numbers. 612 rows of 38 plants are about 600 times 40, 24,000 plants. To see if there is enough, compare the estimate with what is needed. To find about how many more, estimate each total, then subtract. For two totals in all, estimate each, then add. For money left, estimate the cost, then subtract it from the money there is: $9,000 minus about 30 times $200, which is $6,000, leaves about $3,000.", "41 bikes at $289 each cost about 40 times $300, which is $12,000."),
  m1: I("Multiply by a one-digit number", "The standard algorithm multiplies each place by the one-digit number, from the ones to the left. Write the ones digit of each product and regroup its tens to the next place: they are added after that place is multiplied, not before. For 47,286 times 3: 6 times 3 is 18, write 8, regroup 1; 8 times 3 is 24, plus 1 is 25, write 5, regroup 2; 2 times 3 is 6, plus 2 is 8; 7 times 3 is 21, write 1, regroup 2; 4 times 3 is 12, plus 2 is 14. So the product is 141,858. A zero in a place gives 0, plus any regrouped digit. Factors can be changed: 6 is 2 times 3, so a number times 6 is twice the number, times 3.", "30,615 times 4 is 122,460."),
  w1: I("Word problems: one-digit factors", "Find what is multiplied: equal groups, or times as many. A school has 4 buses of 1,375 riders a week: 4 times 1,375 is 5,500. Times as many means multiply: 8 times as many as 2,145 is 17,160. How many more is the difference: 17,160 minus 2,145 is 15,015. Two-step problems need a plan: find each product, then add them, or subtract what is used or sold. Use the standard algorithm and check with an estimate.", "6 crates of 2,418 apples, 3,500 sold: 6 times 2,418 is 14,508, and 14,508 minus 3,500 leaves 11,008."),
  am: I("Area models", "An area model splits each factor into tens and ones. For 36 times 74, split 74 into 70 and 4 on top and 36 into 30 and 6 at the side. The four parts are 30 times 70, 2,100; 30 times 4, 120; 6 times 70, 420; and 6 times 4, 24. Their sum is the product: 2,664. A hidden part is the side number times the top number. A hidden top or side is a part divided by the other number: 2,100 divided by 30 is 70. If the product is known, subtract the parts you have to find the rest. The ones column of the model, 120 plus 24, is 36 times 4.", "52 times 41: 2,000, 50, 80 and 2 make 2,132."),
  pp: I("Partial products", "Partial products multiply each place of one factor by each place of the other. For 63 times 28: 60 times 20 is 1,200; 60 times 8 is 480; 3 times 20 is 60; 3 times 8 is 24. Add them: 1,764. You can also split only one factor: 63 times 28 is 63 times 20, 1,260, plus 63 times 8, 504. A tens times a tens part is hundreds, so never drop its zeros. The Distributive Property joins products with the same factor: 63 times 28 plus 63 times 2 is 63 times 30, which is 1,890.", "45 times 31: 1,200, 40, 150 and 5 add to 1,395."),
  m2: I("The standard algorithm", "The standard algorithm for 2-digit factors has two rows. For 86 times 47: the ones row is 86 times 7, which is 602. The tens row is 86 times 40, which is 3,440: write a 0 in the ones place first, because you multiply by tens. Add the rows: 602 plus 3,440 is 4,042. Regroup in each row and add the regrouped digits after multiplying. One more group changes the product by the other factor: 86 times 48 is 86 more than 86 times 47. To check work, find which step went wrong: a lost zero, regrouping, or a row left out.", "79 times 63: 237 plus 4,740 is 4,977."),
  m3: I("Three digits by two digits", "Multiply a three-digit number by a two-digit number in two rows. For 638 times 47: the ones row is 638 times 7, 4,466. The tens row is 638 times 40, 25,520, with its 0 in the ones place. Add: 4,466 plus 25,520 is 29,986. Each row may regroup in every place. The product of 638 times 48 is 638 more than 638 times 47, so a missing number in such an equation is the three-digit factor. A digit in a box is found by trying the digits that fit the product.", "527 times 36: 3,162 plus 15,810 is 18,972."),
  wz: I("Factors with zeros", "A zero inside a factor holds its place: multiply it like any digit. 0 times a number is 0, but add any regrouped digit to it. For 704 times 38: 704 times 8 is 5,632, and 704 times 30 is 21,120; add them: 26,752. Leaving out the zero would multiply 74 instead, a much smaller number. For a factor that ends in zero, multiply without it, then write the zero: 605 times 70 is 605 times 7, 4,235, then a zero: 42,350. A missing factor is checked by multiplying it back.", "3,090 times 21: 3,090 plus 61,800 is 64,890."),
  ms: I("The steps of the algorithm", "The standard algorithm for a two-digit factor has three steps. Step 1, the ones row: multiply by the ones digit. Step 2, the tens row: multiply by the tens, a number like 30, so the row ends in 0. Step 3: add the two rows. For 2,946 times 37: 2,946 times 7 is 20,622; 2,946 times 30 is 88,380; and 20,622 plus 88,380 is 109,002. In each place, write the ones digit and regroup the tens digit to the next place: 6 times 7 is 42, so write 2 and regroup 4. A missing factor can be found from a row: the row divided by the digit.", "4,123 times 32: 8,246 plus 123,690 is 131,936."),
  mb: I("Multiply by two-digit numbers", "Multiply by a two-digit number in two rows, the ones row and the tens row, then add. For 3,804 times 26: 3,804 times 6 is 22,824; 3,804 times 20 is 76,080; the product is 98,904. To compare products, estimate first, then multiply the close ones. A missing factor is checked by multiplying back. Compensation changes a factor to a ten: 3,804 times 26 is 3,804 times 30, minus 4 groups of 3,804, which is 15,216.", "1,375 times 42: 2,750 plus 55,000 is 57,750."),
  wm: I("Multi-digit word problems", "Read the problem, find the groups and what is in each, then multiply with the standard algorithm. 186 buses carry 47 riders each: 186 times 47 is 8,742 riders. For two orders in all, find each product and add. For money left, find the cost and subtract it from the money there is. To compare, find each total and subtract. With three numbers, multiply two, then the third. Check that the answer makes sense with an estimate.", "A club has $30,000 and buys 24 tablets at $615: 24 times 615 is $14,760, so $15,240 is left."),
  ra: I("Is the answer reasonable?", "An estimate tells whether an answer makes sense. Round each factor to its greatest place and multiply: 417 boxes of 62 cups are about 400 times 60, 24,000 cups. An answer close to the estimate is reasonable; an answer far from it has a mistake. A tens row without its zero, a row left out or an extra zero gives an answer far away. 417 times 62 is 25,854: close to 24,000, so it is reasonable. 3,276 would be far too small.", "6,184 times 39 is about 6,000 times 40, which is 240,000."),
  rm: I("Reasonable answers in two steps", "In a problem with more than one step, estimate each step the same way as the exact work. Two orders, 48 boxes of 315 and 23 boxes of 287, are about 50 times 300 plus 20 times 300, which is 21,000. For money left, estimate the cost and subtract. For how many more, estimate both products and subtract. With three factors, round each one. Then compare: an answer close to the estimate is reasonable; one that is far from it, like one order only, a sum instead of a product, or an extra zero, is not.", "$40,000 minus 37 laptops at $812 is about $40,000 minus $32,000, which is $8,000."),
};
let J = 50;
const CH = (id: string, k: keyof typeof T3): GkChapter => { J++; return C(id, IM[k], banW(IM[k], by(J, T3[k]))); };
export const CHAPTERS: GkChapter[] = [
  CH("3.1.1", "pt"), CH("3.1.2", "ez"), CH("3.1.3", "ew"),
  CH("3.2.1", "es"), CH("3.2.2", "ep"),
  CH("3.3.1", "m1"), CH("3.3.2", "w1"),
  CH("3.4.1", "am"), CH("3.4.2", "pp"), CH("3.4.3", "m2"),
  CH("3.5.1", "m3"),
  CH("3.6.1", "wz"),
  CH("3.7.1", "ms"), CH("3.7.2", "mb"),
  CH("3.8.1", "wm"),
  CH("3.9.1", "ra"), CH("3.9.2", "rm"),
];
