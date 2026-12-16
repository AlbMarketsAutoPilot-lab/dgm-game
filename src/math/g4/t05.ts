// Math mode M9, Grade 4 Topic 5
// ==== Topic 5: Use Strategies and Properties to Divide by 1-Digit Numbers. Grade 3 divides with the facts to 81 ÷ 9 and,
// in Topic 17, finds a quotient and a remainder to 99 ÷ 9 (quotients to 12: what is 37 ÷ 6, the remainder, the check, the
// missing dividend, the remainder in a story: round up, leave out, the remainder itself). Topic 5 goes further (Common
// Core 4.NBT.B.6, 4.OA.A.3, 4.OA.A.2): division patterns to thousands (42 ÷ 6, 420 ÷ 6, 4,200 ÷ 6, 42,000 ÷ 6) and
// facts whose dividend ends in 0 (4,000 ÷ 5 = 800); numbers ending in zeros divided mentally, how many tens, a missing
// dividend or divisor, a child's extra zero, stories (equal shares, how many groups, times as many, two steps);
// estimates with compatible numbers for 3-digit and 4-digit dividends (the estimate, the best compatible numbers,
// between which two numbers, more or less than the estimate, how many digits, stories, is an answer reasonable);
// remainders with Grade 4 forms (between which two multiples, the greatest remainder possible, a missing divisor, which
// division, a child's remainder that is too big, the greatest remainder of four) and stories with quotients past 10
// (one more group, full groups only, the remainder, how many more to fill a group; what the remainder means);
// partial quotients (what is left, how many more groups, which partial quotients, the quotient and remainder, the
// check); area models for 2-digit and 3-digit dividends (a top, a part, the side, the dividend, which division, the
// quotient); arrays of dots split into tens and ones (division sentences, the parts, the split); sharing by place
// value with regrouping (how many tens each group gets, how many digits, a child's answer without regrouping);
// in-and-out tables with "divide by" (a missing out, a missing in, the rule); 4-digit dividends (the place of the
// first digit, a 0 in the quotient, a digit in a box); multi-step stories with remainders. No measurement units, so no
// Metric and US versions. New picture: `darray` (an array of dots); the in-and-out table (`io`) gained "divide by". The
// wrong answers are the common slips: a zero lost or one too many, the 0 of the fact counted twice, the remainder not
// less than the divisor, the remainder ignored or used the wrong way, only one partial quotient, the leftover tens not
// regrouped, a 0 in the quotient left out, multiplying or subtracting instead of dividing. ====
import { ex, type GkChapter, int, pick, type Rnd } from "../gk";
import type { IntroPart, Question } from "../course";
import { textQ } from "../g1";
import type { CountPic } from "../../render/art-count";
import { type Cand, C, cm, D, type Gen, nqC, Q6, re, type TCand, who, X } from "./shared";

const M = "−";
const I = (heading: string, text: string, e: string): IntroPart[] => [{ heading, text }, ex(e)];
const two = (rnd: Rnd) => { const a = who(rnd); return [a, re(() => { const b = who(rnd); return b !== a ? b : undefined; })]; };

// ---- the introductions never answer: no question shows a sum, difference, product or quotient written in one ----
const BAN: string[] = [];
const dc = (t: string) => t.replace(/(\d),(?=\d{3})/g, "$1");
const esc = (e: string) => e.replace(/[+]/g, "\\+");
const hit = (q: Question) => { const t = dc(q.question), a = dc(q.answer); return BAN.some((e) => new RegExp(`(?:^|[^\\d])${esc(e)}(?!\\d)`).test(t) || new RegExp(`^${esc(e)}(?!\\d)`).test(a)); };
const G = (g: Gen): Gen => (rnd, level) => re(() => { const q = g(rnd, level); return hit(q) ? undefined : q; });
const Q = (...f: Gen[]) => Q6(...f.map(G));

const tens = (n: number) => n - (n % 10), ones = (n: number) => n % 10;
/** A quotient and a remainder: "21 R 3". */
const R = (q: number, r: number) => `${cm(q)} R ${r}`;
const dv = (a: string | number, d: number) => `${typeof a === "number" ? cm(a) : a} ${D} ${d}`;
/** The place values of a number that are not 0: 182 → [100, 80, 2]. */
const parts = (n: number) => String(n).split("").map((c, i, s) => Number(c) * 10 ** (s.length - 1 - i)).filter((x) => x > 0);
/** The answer of a child who divides digit by digit and never regroups what is left over (96 ÷ 4 → 2 and 1: 21). */
const noRegroup = (N: number, d: number) => Number(String(N).split("").map((c) => String(Math.floor(Number(c) / d))).join(""));
const MORE = ["More: the dividend was made smaller", "Less: the dividend was made larger", "More: the dividend was made larger", "Less: the dividend was made smaller"];

// ---- 5-1: division patterns and numbers ending in zeros ----
/** A basic fact N ÷ d = f (d and f from 2 to 9, not the same); `z0`: N ends in 0 (40 ÷ 5 = 8). */
const dfact = (rnd: Rnd, z0: boolean) => re((): [number, number, number] | undefined => { const d = int(rnd, 3, 9), f = int(rnd, 3, 9); return d !== f && ((d * f) % 10 === 0) === z0 ? [d * f, d, f] : undefined; });
const UNIT: Record<number, string> = { 10: "tens", 100: "hundreds", 1000: "thousands" };
const ptw = (N: number, d: number, f: number, m: number) => `${cm(N * m)} is ${N} ${UNIT[m]}, and ${dv(N, d)} = ${f}, so ${dv(N * m, d)} = ${f} ${UNIT[m]} = ${cm(f * m)}.`;
const pat = (N: number, d: number, f: number, k: number) => Array.from({ length: k }, (_, i) => `${dv(N * 10 ** i, d)} = ${cm(f * 10 ** i)}`).join(", ");
/** "42 ÷ 6 = 7, 420 ÷ 6 = 70. What is 4,200 ÷ 6?" */
const ptNext = (k: number): Gen => (rnd, level) => {
  const [N, d, f] = dfact(rnd, pick(rnd, [false, false, true])), m = 10 ** k, w = ptw(N, d, f, m);
  return nqC(level, `${pat(N, d, f, k)}. What is ${dv(N * m, d)}?`, f * m, [[f * m * 10, `That is one zero too many. ${w}`], [f * m / 10, `That is the quotient before it: a zero was lost. ${w}`], [N * m / 10, `That is a dividend of the pattern, not a quotient. ${w}`]], w, m);
};
/** "42 ÷ 6 = 7, 420 ÷ 6 = ___, 4,200 ÷ 6 = 700. What number goes in the blank?" */
const ptMid: Gen = (rnd, level) => {
  const [N, d, f] = dfact(rnd, pick(rnd, [false, true])), w = ptw(N, d, f, 10);
  return nqC(level, `${dv(N, d)} = ${f}, ${dv(N * 10, d)} = ___, ${dv(N * 100, d)} = ${cm(f * 100)}. What number goes in the blank?`, f * 10, [[f * 100, `That is the next quotient. ${w}`], [f, `That is the first quotient: ${N * 10} has one zero more than ${N}. ${w}`], [N, `${N} is a dividend, not a quotient. ${w}`]], w, 10);
};
/** "42 ÷ 6 = 7. ___ ÷ 6 = 700. What number goes in the blank?" */
const ptDiv: Gen = (rnd, level) => {
  const [N, d, f] = dfact(rnd, false), m = pick(rnd, [100, 1000]), w = `${cm(f * m)} is ${f} ${UNIT[m]}; ${f} ${UNIT[m]} ${X} ${d} = ${N} ${UNIT[m]}, so the dividend is ${cm(N * m)}.`;
  return nqC(level, `${dv(N, d)} = ${f}. ___ ${D} ${d} = ${cm(f * m)}. What number goes in the blank?`, N * m, [[N * m / 10, `A zero was lost: ${dv(N * m / 10, d)} = ${cm(f * m / 10)}. ${w}`], [N * m * 10, `That is one zero too many. ${w}`], [f * m + d, `Multiply the quotient by the divisor; do not add. ${w}`]], w, m);
};
/** "Use the fact 40 ÷ 5 = 8. What is 4,000 ÷ 5?" (the fact's own 0) */
const ptZero: Gen = (rnd, level) => {
  const [N, d, f] = dfact(rnd, true), m = pick(rnd, [100, 1000]), w = `The 0 of ${N} belongs to the fact. ${ptw(N, d, f, m)}`;
  return nqC(level, `Use the fact ${dv(N, d)} = ${f}. What is ${dv(N * m, d)}?`, f * m, [[f * m * 10, `The 0 of ${N} was counted twice. ${w}`], [f * m / 10, `A zero was lost. ${w}`], [f * m * 100, `That is two zeros too many. ${w}`]], w, m);
};
/** "Which division has the quotient 700?" */
const ptWhich: Gen = (rnd, level) => {
  const [N, d, f] = dfact(rnd, pick(rnd, [false, true])), m = pick(rnd, [100, 1000]), P = f * m, Rr = dv(N * m, d), w = `${ptw(N, d, f, m)}`;
  return textQ(level, `Which division has the quotient ${cm(P)}?`, Rr, [[dv(N * m / 10, d), `${dv(N * m / 10, d)} = ${cm(P / 10)}. ${w}`], [dv(N * m * 10, d), `${dv(N * m * 10, d)} = ${cm(P * 10)}. ${w}`], [dv(N * m, f), `${dv(N * m, f)} = ${cm(d * m)}: that divides by ${f}. ${w}`]], `${Rr}. ${w}`);
};

/** "Find 2,400 ÷ 6." */
const zq = (m: number): Gen => (rnd, level) => {
  const [N, d, f] = dfact(rnd, pick(rnd, [false, false, true])), w = `${N} ${UNIT[m]} ${D} ${d} = ${f} ${UNIT[m]}: ${dv(N * m, d)} = ${cm(f * m)}.`;
  return nqC(level, `Find ${dv(N * m, d)}.`, f * m, [[f * m / 10, `A zero was lost. ${w}`], [f * m * 10, (N % 10 ? "That is one zero too many. " : `The 0 of ${N} was counted twice. `) + w], [N * m - d, `That subtracts ${d}; divide instead. ${w}`]], w, m);
};
/** "240 ÷ 6 is 24 tens ÷ 6. How many tens is the quotient?" */
const zrTens: Gen = (rnd, level) => {
  const [N, d, f] = dfact(rnd, false), m = pick(rnd, [10, 100]), u = UNIT[m], w = `${N} ${u} ${D} ${d} = ${f} ${u}, because ${dv(N, d)} = ${f}: ${dv(N * m, d)} = ${cm(f * m)}.`;
  return nqC(level, `${dv(N * m, d)} is ${N} ${u} ${D} ${d}. How many ${u} is the quotient?`, f, [[f * m, `${cm(f * m)} is the quotient; count it in ${u}. ${w}`], [N, `${N} ${u} is the dividend. ${w}`], [N - d, `Divide; do not subtract. ${w}`]], w, 1);
};
/** "___ ÷ 7 = 600" or "4,200 ÷ ___ = 600. What number goes in the blank?" */
const zrMiss: Gen = (rnd, level) => {
  const [N, d, f] = dfact(rnd, pick(rnd, [false, true])), m = pick(rnd, [10, 100, 1000]);
  if (pick(rnd, [true, false])) {
    const w = `The dividend is the quotient times the divisor: ${cm(f * m)} ${X} ${d} = ${cm(N * m)}.`;
    return nqC(level, `___ ${D} ${d} = ${cm(f * m)}. What number goes in the blank?`, N * m, [[N * m * 10, `That is one zero too many. ${w}`], [N * m / 10, `A zero was lost. ${w}`], [f * m + d, `Multiply; do not add. ${w}`]], w, m);
  }
  const w = `${cm(N * m)} is ${N} ${UNIT[m]} and ${cm(f * m)} is ${f} ${UNIT[m]}: ${dv(N, d)} = ${f}, so the divisor is ${d}.`;
  return nqC(level, `${cm(N * m)} ${D} ___ = ${cm(f * m)}. What number goes in the blank?`, d, [[d * 10, `${dv(N * m, d * 10)} = ${cm(f * m / 10)}. ${w}`], [f, `${dv(N * m, f)} = ${cm(d * m)}. ${w}`], [N * m - f * m, `That subtracts; think of the fact ${dv(N, d)} = ${f}. ${w}`]], w, 1);
};
/** "Ana says 3,000 ÷ 5 = 6,000. What is the right quotient?" */
const zrErr: Gen = (rnd, level) => {
  const [N, d, f] = dfact(rnd, true), m = pick(rnd, [100, 1000]), s = who(rnd), w = `The 0 of ${N} belongs to the fact ${dv(N, d)} = ${f}. ${ptw(N, d, f, m)}`;
  return nqC(level, `${s} says ${dv(N * m, d)} = ${cm(f * m * 10)}. What is the right quotient?`, f * m, [[f * m * 10, `That is ${s}'s answer: the 0 of ${N} was counted twice. ${w}`], [f * m / 10, `A zero was lost. ${w}`], [f * m * 100, `That is two zeros too many. ${w}`]], w, m);
};
/** "How much greater is 4,800 ÷ 6 than 2,400 ÷ 6?" */
const zrCmp: Gen = (rnd, level) => {
  const d = int(rnd, 3, 9), [a, b] = re((): [number, number] | undefined => { const x = int(rnd, 3, 9), y = int(rnd, 2, 8); return x > y && x !== d && y !== d ? [x, y] : undefined; }), m = pick(rnd, [10, 100]);
  const A = a * d * m, B = b * d * m, w = `${dv(A, d)} = ${cm(a * m)} and ${dv(B, d)} = ${cm(b * m)}; ${cm(a * m)} ${M} ${cm(b * m)} = ${cm((a - b) * m)}.`;
  return nqC(level, `How much greater is ${dv(A, d)} than ${dv(B, d)}?`, (a - b) * m, [[(a + b) * m, `That adds the quotients; subtract. ${w}`], [a * m, `That is only ${dv(A, d)}. ${w}`], [A - B, `That is the difference of the dividends; divide it by ${d}. ${w}`]], w, m);
};

const ZS_SHARE = [
  (T: string, d: number) => `A school shares ${T} sheets of paper equally among ${d} classes. How many sheets does each class get?`,
  (T: string, d: number) => `A farm packs ${T} eggs equally into ${d} trucks. How many eggs go in each truck?`,
  (T: string, d: number) => `A zoo has ${T} visitors in ${d} days, the same number each day. How many visitors come each day?`,
];
const ZS_GROUPS = [
  (T: string, d: number) => `A printer has ${T} stickers. It puts ${d} stickers on each sheet. How many sheets does it fill?`,
  (T: string, d: number) => `A team sells ${T} raffle tickets in packs of ${d}. How many packs does it sell?`,
  (T: string, d: number) => `A garden center plants ${T} seeds, ${d} in each pot. How many pots does it fill?`,
];
/** Equal shares or equal groups of a number ending in zeros. */
const zsEq = (L: ((T: string, d: number) => string)[], m: number): Gen => (rnd, level) => {
  const [N, d, f] = dfact(rnd, pick(rnd, [false, false, true])), w = `${dv(N * m, d)}: ${N} ${UNIT[m]} ${D} ${d} = ${f} ${UNIT[m]} = ${cm(f * m)}.`;
  return nqC(level, pick(rnd, L)(cm(N * m), d), f * m, [[f * m / 10, `A zero was lost. ${w}`], [f * m * 10, `That is one zero too many. ${w}`], [N * m * d, `Equal groups from a total means divide, not multiply. ${w}`]], w, m);
};
/** "A city library has 2,800 books. That is 4 times as many books as a school library has. How many ...?" */
const zsTimes: Gen = (rnd, level) => {
  const [N, d, f] = dfact(rnd, false), m = pick(rnd, [10, 100]), T = N * m, w = `The city library has ${d} times as many, so the school library has ${dv(T, d)} = ${cm(f * m)}.`;
  return nqC(level, `A city library has ${cm(T)} books. That is ${d} times as many books as a school library has. How many books does the school library have?`, f * m, [[T * d, `The school library has fewer books: divide. ${w}`], [T - d, `"${d} times as many" means divide by ${d}, not subtract ${d}. ${w}`], [f * m * 10, `That is one zero too many. ${w}`]], w, m);
};
/** "A zoo has 3,000 visitors in 5 days, the same number each day. How many visitors come in 2 days?" */
const zsTwo: Gen = (rnd, level) => {
  const [N, d, f] = re((): [number, number, number] | undefined => { const x = dfact(rnd, pick(rnd, [false, true])); return x[1] >= 3 ? x : undefined; }), m = pick(rnd, [10, 100]), T = N * m, k = int(rnd, 2, d - 1), E = f * m;
  const w = `${dv(T, d)} = ${cm(E)} each day; ${cm(E)} ${X} ${k} = ${cm(E * k)}.`;
  return nqC(level, `A zoo has ${cm(T)} visitors in ${d} days, the same number each day. How many visitors come in ${k} days?`, E * k, [[E, `That is one day; the question asks for ${k} days. ${w}`], [T - E * k, `That is the other ${d - k} days. ${w}`], [E + k, `Multiply by ${k}; do not add. ${w}`]], w, m);
};

// ---- 5-2, 5-3: estimates with compatible numbers ----
type Cp = { N: number; d: number; f: number; Cn: number; off: number; s: number };
/** A dividend near a compatible number Cn = d × f × s (s = 10: three digits; s = 100: four digits), never a multiple of d. */
const comp = (rnd: Rnd, s: number, d0 = 3, d1 = 9): Cp => re(() => {
  const d = int(rnd, d0, d1), f = int(rnd, 2, 9), Cn = d * f * s, lim = (14 * s) / 10, off = int(rnd, -lim, lim), N = Cn + off;
  return Math.abs(off) >= (3 * s) / 10 && N % d !== 0 && N >= s * 10 && N < s * 100 ? { N, d, f, Cn, off, s } : undefined;
});
const cpw = ({ N, d, f, Cn, s }: Cp) => `${cm(N)} is close to ${cm(Cn)}, which is ${d * f} ${UNIT[s]}; ${dv(d * f, d)} = ${f}, so ${dv(Cn, d)} = ${cm(f * s)}.`;
/** "Use compatible numbers to estimate 248 ÷ 6. What is the estimate?" */
const cpEst = (s: number, d0 = 3, d1 = 9): Gen => (rnd, level) => {
  const c = comp(rnd, s, d0, d1), { N, d, f, off } = c, E = f * s, w = cpw(c), C2 = c.Cn + (off > 0 ? d * s : -d * s);
  return nqC(level, `Use compatible numbers to estimate ${dv(N, d)}. What is the estimate?`, E, [[E / 10, `A zero was lost. ${w}`], [E * 10, `That is one zero too many. ${w}`], [C2 / d, `${cm(C2)} is farther from ${cm(N)} than ${cm(c.Cn)}. ${w}`]], w, s);
};
/** "About how much is 3,820 ÷ 8? Choose the closest estimate." */
const egClose = (s: number, d0 = 3, d1 = 9): Gen => (rnd, level) => {
  const c = comp(rnd, s, d0, d1), { N, d, f, off } = c, E = f * s, w = cpw(c), C2 = c.Cn + (off > 0 ? d * s : -d * s);
  return nqC(level, `About how much is ${dv(N, d)}? Choose the closest estimate.`, E, [[E * 10, `That is about ten times too much. ${w}`], [E / 10, `That is about ten times too little. ${w}`], [C2 / d, `${cm(C2)} is farther from ${cm(N)} than ${cm(c.Cn)}. ${w}`]], w, s);
};
const near = (n: number, s: number) => Math.round(n / s) * s;
/** "Which compatible numbers give the best estimate for 248 ÷ 6?" */
const cpWhich = (s: number): Gen => (rnd, level) => {
  const c = comp(rnd, s), { N, d, Cn, off } = c, Rr = dv(Cn, d), C2 = Cn + (off > 0 ? d * s : -d * s), w = cpw(c), rr = near(N, s), dd = d === 9 ? 8 : d + 1;
  const cands: TCand[] = [[dv(C2, d), `${cm(C2)} is also easy to divide by ${d}, but it is farther from ${cm(N)} than ${cm(Cn)}. ${w}`]];
  if (rr % (d * s)) cands.push([dv(rr, d), `${cm(rr)} is near ${cm(N)}, but ${rr / s} ${D} ${d} is not a basic fact. ${w}`]);
  cands.push([dv(Cn, dd), `Keep the divisor ${d}; change only the dividend. ${w}`], [dv(Cn * 10, d), `${cm(Cn * 10)} is about ten times ${cm(N)}. ${w}`]);
  return textQ(level, `Which compatible numbers give the best estimate for ${dv(N, d)}?`, Rr, cands, `${Rr}. ${w}`);
};
/** "248 ÷ 6 is between which two numbers?" */
const cpBetween = (s: number): Gen => (rnd, level) => {
  const c = comp(rnd, s), { N, d, f, off } = c, lo = (off > 0 ? f : f - 1) * s, hi = lo + s, Rr = `${cm(lo)} and ${cm(hi)}`, q = N / d;
  const w = `${dv(lo * d, d)} = ${cm(lo)} and ${dv(hi * d, d)} = ${cm(hi)}; ${cm(N)} is between ${cm(lo * d)} and ${cm(hi * d)}.`;
  const o = [[lo / 10, hi / 10], [lo * 10, hi * 10], [hi, hi + s], [lo - s, lo]].filter(([x, y]) => x > 0 && Number.isInteger(x) && !(x < q && q < y)).map(([x, y]): TCand => [`${cm(x)} and ${cm(y)}`, `${dv(N, d)} is not between ${cm(x)} and ${cm(y)}. ${w}`]);
  return textQ(level, `${dv(N, d)} is between which two numbers?`, Rr, o, `${Rr}. ${w}`);
};
/** "Mia estimates 248 ÷ 6 with 240 ÷ 6 = 40. Is the exact quotient more or less than 40?" */
const cpMore = (s: number): Gen => (rnd, level) => {
  const c = comp(rnd, s), { N, d, f, Cn, off } = c, E = f * s, Rr = MORE[off > 0 ? 0 : 1], w = `${cm(N)} was changed to ${cm(Cn)}, ${off > 0 ? "a smaller" : "a larger"} dividend, so the exact quotient is ${off > 0 ? "more" : "less"} than ${cm(E)}.`;
  return textQ(level, `${who(rnd)} estimates ${dv(N, d)} with ${dv(Cn, d)} = ${cm(E)}. Is the exact quotient more or less than ${cm(E)}?`, Rr, MORE.filter((x) => x !== Rr).map((x): TCand => [x, `Compare ${cm(N)} with ${cm(Cn)}. ${w}`]), `${Rr}. ${w}`);
};
/** "How many digits does the quotient 3,820 ÷ 8 have?" (dividends of 3 or 4 digits) */
const digits = (big: boolean): Gen => (rnd, level) => {
  const [N, d] = re((): [number, number] | undefined => { const d = int(rnd, 3, 9), N = big ? int(rnd, 1000, 9999) : int(rnd, 100, 999); return Math.floor(N / d) >= (big ? 100 : 10) && N % 10 !== 0 ? [N, d] : undefined; });
  const k = String(Math.floor(N / d)).length, top = Number(String(N)[0]), pl = big ? "thousands" : "hundreds", nx = big ? "hundreds" : "tens";
  const w = top >= d ? `${top} ${pl} can be shared by ${d}, so the quotient starts in the ${pl} place: ${k} digits.` : `${top} ${pl} cannot be shared by ${d}; regroup them, so the quotient starts in the ${nx} place: ${k} digits.`;
  const o = (n: number) => `${n} digits`;
  return textQ(level, `How many digits does the quotient ${dv(N, d)} have?`, o(k), [[o(String(N).length), `That is how many digits the dividend has. ${w}`], [o(k + 1), `That is one digit too many. ${w}`], [o(k - 1), `That is one digit too few. ${w}`], [o(k + 2), `That is two digits too many. ${w}`]], `${o(k)}. ${w}`);
};

const EW = [
  (N: string, d: number) => `A school has ${N} books to share equally among ${d} classrooms. About how many books will each classroom get?`,
  (N: string, d: number) => `A farm packs ${N} apples equally into ${d} trucks. About how many apples are in each truck?`,
  (N: string, d: number) => `A bakery makes ${N} cookies in ${d} days, about the same number each day. About how many cookies does it make each day?`,
  (N: string, d: number) => `A theater sells ${N} tickets for ${d} shows, about the same number for each show. About how many tickets are sold for each show?`,
];
/** An equal-share story: about how many in each. */
const ewShare = (d0: number, d1: number): Gen => (rnd, level) => {
  const c = comp(rnd, 100, d0, d1), { N, d, f, off } = c, E = f * 100, w = cpw(c), C2 = c.Cn + (off > 0 ? d * 100 : -d * 100);
  return nqC(level, pick(rnd, EW)(cm(N), d), E, [[E / 10, `A zero was lost. ${w}`], [E * 10, `That is one zero too many. ${w}`], [C2 / d, `${cm(C2)} is farther from ${cm(N)} than ${cm(c.Cn)}. ${w}`]], w, 100);
};
/** "A toy factory puts 8 toys in each box. About how many boxes does it need for 4,150 toys?" */
const ewGroups: Gen = (rnd, level) => {
  const c = comp(rnd, 100), { N, d, f } = c, E = f * 100, w = cpw(c);
  return nqC(level, `A toy factory puts ${d} toys in each box. About how many boxes does it need for ${cm(N)} toys?`, E, [[E / 10, `A zero was lost. ${w}`], [E * 10, `That is one zero too many. ${w}`], [N * d, `Divide the toys into boxes of ${d}; do not multiply. ${w}`]], w, 100);
};
/** "A school shares 2,370 pencils equally among 6 classes. Leo says each class gets about 39 pencils. Use an estimate: is that reasonable?" */
const ewReason: Gen = (rnd, level) => {
  const c = comp(rnd, 100), { N, d, f } = c, E = f * 100, q = Math.floor(N / d), x = pick(rnd, [q, q, Math.floor(q / 10), q * 10]), yes = x === q;
  const o = (y: boolean, e: number) => `${y ? "Yes" : "No"}: the estimate is ${cm(e)}`, Rr = o(yes, E), w = `${cpw(c)} ${cm(x)} is ${yes ? "close to" : "far from"} ${cm(E)}.`;
  return textQ(level, `A school shares ${cm(N)} pencils equally among ${d} classes. ${who(rnd)} says each class gets about ${cm(x)} pencils. Use an estimate: is that reasonable?`, Rr, [[o(!yes, E), `Compare ${cm(x)} with the estimate. ${w}`], [o(yes, E / 10), `That estimate lost a zero. ${w}`], [o(!yes, E * 10), `That estimate has one zero too many. ${w}`]], `${Rr}. ${w}`);
};
/** "A farm packs 4,150 apples equally into 7 trucks. Kai estimates 4,200 ÷ 7 = 600. Is the exact number more or less than 600?" */
const ewMore: Gen = (rnd, level) => {
  const c = comp(rnd, 100), { N, d, f, Cn, off } = c, E = f * 100, Rr = MORE[off > 0 ? 0 : 1], w = `${cm(N)} was changed to ${cm(Cn)}, ${off > 0 ? "a smaller" : "a larger"} dividend, so the exact number is ${off > 0 ? "more" : "less"} than ${cm(E)}.`;
  return textQ(level, `A farm packs ${cm(N)} apples equally into ${d} trucks. ${who(rnd)} estimates ${dv(Cn, d)} = ${cm(E)}. Is the exact number in each truck more or less than ${cm(E)}?`, Rr, MORE.filter((x) => x !== Rr).map((x): TCand => [x, `Compare ${cm(N)} with ${cm(Cn)}. ${w}`]), `${Rr}. ${w}`);
};

// ---- 5-4: remainders ----
type Dv = { N: number; d: number; q: number; r: number };
/** N = q × d + r with q from q0 to q1, d from d0 to d1, r from r0 to d − 1, N from n0 to n1. */
const dvr = (rnd: Rnd, q0: number, q1: number, d0: number, d1: number, n0: number, n1: number, r0 = 1): Dv => re(() => {
  const d = int(rnd, d0, d1), q = int(rnd, q0, q1), r = int(rnd, Math.min(r0, d - 1), d - 1), N = q * d + r;
  return N >= n0 && N <= n1 ? { N, d, q, r } : undefined;
});
const dvw = ({ N, d, q, r }: Dv) => `${d} ${X} ${cm(q)} = ${cm(q * d)} and ${cm(N)} ${M} ${cm(q * d)} = ${r}, less than ${d}: ${R(q, r)}.`;
/** "47 is between which two multiples of 6?" */
const rqBetween: Gen = (rnd, level) => {
  const v = dvr(rnd, 2, 10, 3, 9, 10, 99), { N, d, q } = v, Rr = `${q * d} and ${(q + 1) * d}`, w = `${d} ${X} ${q} = ${q * d} and ${d} ${X} ${q + 1} = ${(q + 1) * d}: ${N} is between them, so ${dv(N, d)} = ${R(q, v.r)}.`;
  const o: TCand[] = [[`${(q + 1) * d} and ${(q + 2) * d}`, `${N} is less than ${(q + 1) * d}. ${w}`], [`${q} and ${q + 1}`, `${q} and ${q + 1} are how many groups of ${d}, not multiples. ${w}`], [`${(q - 1) * d} and ${q * d}`, `${N} is more than ${q * d}. ${w}`]];
  return textQ(level, `${N} is between which two multiples of ${d}?`, Rr, o, `${Rr}. ${w}`);
};
/** "When a number is divided by 7, what is the greatest remainder it can have?" */
const rqMax: Gen = (rnd, level) => {
  const d = int(rnd, 3, 9), w = `A remainder is always less than the divisor: with ${d} or more left, one more group of ${d} fits. The greatest is ${d - 1}.`;
  return nqC(level, `When a number is divided by ${d}, what is the greatest remainder it can have?`, d - 1, [[d, `${d} left over makes one more group of ${d}. ${w}`], [d + 1, `That is more than one more group. ${w}`], [1, `${1} is the smallest remainder that is not 0. ${w}`]], w, 1);
};
/** "47 ÷ ___ = 7 R 5. What number goes in the blank?" */
const rqDivisor: Gen = (rnd, level) => {
  const v = re(() => { const x = dvr(rnd, 3, 10, 3, 9, 20, 99); return x.q !== x.d && x.r !== x.d ? x : undefined; }), { N, d, q, r } = v, w = `Take away the remainder: ${N} ${M} ${r} = ${N - r}. ${N - r} is ${q} groups of ${d}, because ${q} ${X} ${d} = ${N - r}. The divisor is ${d}.`;
  return nqC(level, `${N} ${D} ___ = ${R(q, r)}. What number goes in the blank?`, d, [[q, `${q} is the quotient. ${w}`], [N - r, `${N - r} is ${q} times the divisor. ${w}`], [d + 1, `${dv(N, d + 1)} = ${R(Math.floor(N / (d + 1)), N % (d + 1))}. ${w}`]], w, 1);
};
/** "Which division has the quotient 7 and the remainder 5?" */
const rqWhich: Gen = (rnd, level) => {
  const v = dvr(rnd, 3, 9, 3, 9, 20, 90), { N, d, q, r } = v, Rr = dv(N, d), w = `${dv(N, d)} = ${R(q, r)}: ${d} ${X} ${q} = ${q * d}, and ${q * d} + ${r} = ${N}.`;
  const say = (n: number, e: number) => { const a = Math.floor(n / e), b = n % e; return b ? R(a, b) : String(a); };
  const o = [[N + d, d], [N + 1, d], [N - 1, d], [N, d + 1], [N, d - 1]].filter(([n, e]) => !(Math.floor(n / e) === q && n % e === r)).map(([n, e]): TCand => [dv(n, e), `${dv(n, e)} = ${say(n, e)}. ${w}`]);
  return textQ(level, `Which division has the quotient ${q} and the remainder ${r}?`, Rr, o, `${Rr}. ${w}`);
};
/** "Sam found 47 ÷ 6 = 6 R 11. What is the right answer?" */
const rqErr = (q0: number, q1: number, n0: number, n1: number): Gen => (rnd, level) => {
  const v = re(() => { const x = dvr(rnd, q0, q1, 3, 9, n0, n1); return x.d - x.r !== x.r ? x : undefined; }), { N, d, q, r } = v, s = who(rnd), w = dvw(v);
  return textQ(level, `${s} found ${dv(N, d)} = ${R(q - 1, r + d)}. What is the right answer?`, R(q, r), [[R(q - 1, r + d), `That is ${s}'s answer: the remainder ${r + d} is not less than ${d}, so one more group fits. ${w}`], [R(q, d - r), `${d - r} more would make another group; the remainder is what is left. ${w}`], [R(q + 1, r), `${cm(q + 1)} groups of ${d} make ${cm((q + 1) * d)}, more than ${cm(N)}. ${w}`]], `${R(q, r)}. ${w}`);
};
/** "Which division has the greatest remainder?" */
const rqGreatest: Gen = (rnd, level) => {
  const l = re(() => { const x = [0, 1, 2, 3].map(() => dvr(rnd, 2, 10, 3, 9, 20, 99, 0)); return new Set(x.map((y) => y.r)).size === 4 && new Set(x.map((y) => y.N)).size === 4 ? x : undefined; });
  const big = l.reduce((a, b) => (b.r > a.r ? b : a)), say = (v: Dv) => (v.r ? R(v.q, v.r) : String(v.q)), w = `${dv(big.N, big.d)} = ${say(big)}, so its remainder ${big.r} is the greatest.`;
  return textQ(level, "Which division has the greatest remainder?", dv(big.N, big.d), l.filter((v) => v !== big).map((v): TCand => [dv(v.N, v.d), `${dv(v.N, v.d)} = ${say(v)}: its remainder is ${v.r}, less than ${big.r}. ${w}`]), `${dv(big.N, big.d)}. ${w}`);
};

const UP = [
  (N: number, d: number) => `${N} students go to a museum. Each car holds ${d} students. How many cars are needed so every student has a seat?`,
  (N: number, d: number) => `A coach has ${N} tennis balls. Each can holds ${d} balls. How many cans are needed to hold all the balls?`,
];
const DOWN = [
  (N: number, d: number) => `A florist has ${N} roses and makes bunches of ${d} roses. How many full bunches can the florist make?`,
  (N: number, d: number) => `A class has ${N} stickers and gives ${d} stickers to each student. How many students get ${d} stickers?`,
];
const LEFT = [
  (N: number, d: number) => `A farmer packs ${N} eggs in cartons of ${d}, filling as many cartons as possible. How many eggs are left over?`,
  (N: number, d: number) => `${N} chairs are set out in rows of ${d}, as many full rows as possible. How many chairs are in the last row, which is not full?`,
];
const rsv = (rnd: Rnd, hard: boolean) => dvr(rnd, 11, 30, 3, 8, hard ? 61 : 34, hard ? 99 : 60);
/** One more group: everyone needs a place. */
const rsUp = (hard: boolean): Gen => (rnd, level) => {
  const v = rsv(rnd, hard), { N, d, q, r } = v, w = `${dv(N, d)} = ${R(q, r)}: ${q} full groups and ${r} left over, so one more is needed: ${q + 1}.`;
  return nqC(level, pick(rnd, UP)(N, d), q + 1, [[q, `${q} leaves ${r} without a place. ${w}`], [r, `${r} is how many are left over. ${w}`], [q + r, `Do not add the remainder to the quotient. ${w}`]], w, 1);
};
/** Only full groups count. */
const rsDown = (hard: boolean): Gen => (rnd, level) => {
  const v = rsv(rnd, hard), { N, d, q, r } = v, w = `${dv(N, d)} = ${R(q, r)}: ${q} full groups; the ${r} left over are not enough for another.`;
  return nqC(level, pick(rnd, DOWN)(N, d), q, [[q + 1, `The last group would have only ${r}. ${w}`], [r, `${r} is how many are left over. ${w}`], [q + r, `Do not add the remainder to the quotient. ${w}`]], w, 1);
};
/** The remainder itself. */
const rsLeft: Gen = (rnd, level) => {
  const v = rsv(rnd, pick(rnd, [true, false])), { N, d, q, r } = v, w = `${dv(N, d)} = ${R(q, r)}: ${q} full groups of ${d}, and ${r} left over.`;
  return nqC(level, pick(rnd, LEFT)(N, d), r, [[q, `${q} is how many full groups. ${w}`], [d - r, `${d - r} more are needed to fill another group. ${w}`], [d, `A full group has ${d}. ${w}`]], w, 1);
};
/** "How many more muffins are needed to fill one more box?" */
const rsMore: Gen = (rnd, level) => {
  const v = rsv(rnd, true), { N, d, q, r } = v, w = `${dv(N, d)} = ${R(q, r)}: the last box has ${r}, so ${d} ${M} ${r} = ${d - r} more fill it.`;
  return nqC(level, `A baker has ${N} muffins and fills boxes of ${d}. How many more muffins are needed to fill one more box?`, d - r, [[r, `${r} muffins are left over; the box needs ${d}. ${w}`], [d, `The box already has ${r}. ${w}`], [q + 1, `That is how many boxes in all. ${w}`]], w, 1);
};

/** The four ways to use a remainder, as options. */
const IRO = (q: number, r: number) => ({ up: `${q + 1}: add 1 to the quotient`, down: `${q}: the quotient`, rem: `${r}: the remainder`, add: `${q + r}: quotient + remainder` });
type Ir = "up" | "down" | "rem";
const IR: [Ir, (N: number, d: number, q: number, r: number) => string][] = [
  ["up", (N, d, q, r) => `${N} hikers cross a river in boats that carry ${d} hikers each. ${dv(N, d)} = ${R(q, r)}. How many boat trips are needed for everyone?`],
  ["down", (N, d, q, r) => `A gardener has ${N} seeds and plants ${d} in each pot. ${dv(N, d)} = ${R(q, r)}. How many pots get ${d} seeds?`],
  ["rem", (N, d, q, r) => `A library puts ${N} books on shelves, ${d} on each shelf, filling as many shelves as possible. ${dv(N, d)} = ${R(q, r)}. How many books are on the shelf that is not full?`],
  ["down", (N, d, q, r) => `${N} stickers are shared equally among ${d} friends, as many as possible each. ${dv(N, d)} = ${R(q, r)}. How many stickers does each friend get?`],
];
const IRW: Record<Ir, string> = { up: "the ones left over need one more", down: "only full groups count, so the remainder is left out", rem: "the question asks for what is left over" };
const irQ = (k: number): Gen => (rnd, level) => {
  const v = dvr(rnd, 11, 30, 3, 8, 34, 99, 2), { N, d, q, r } = v, [t, f] = IR[k], o = IRO(q, r), Rr = o[t], w = `Here ${IRW[t]}: ${Rr.split(":")[0]}.`;
  return textQ(level, f(N, d, q, r), Rr, (["up", "down", "rem", "add"] as const).filter((x) => x !== t).map((x): TCand => [o[x], x === "add" ? `The remainder is never added to the quotient. ${w}` : `Read what the question asks. ${w}`]), `${Rr}. ${w}`);
};

// ---- 5-5, 5-6: partial quotients and area models ----
/** N = d × q with no remainder, q with no 0 digit, N from n0 to n1, q at least q0. */
const exact = (rnd: Rnd, n0: number, n1: number, q0 = 12, d0 = 3, d1 = 9) => re((): [number, number, number] | undefined => {
  const d = int(rnd, d0, d1), q1 = Math.floor(n1 / d); if (q1 < q0) return undefined;
  const q = int(rnd, q0, q1), N = q * d;
  return N >= n0 && N <= n1 && !String(q).includes("0") ? [N, d, q] : undefined;
});
const pqw = (N: number, d: number, q: number) => { const p = parts(q); let L = N; return `${p.map((x) => { const t = `${cm(L)} ${M} ${cm(x * d)} = ${cm(L - x * d)} (${cm(x)} ${x === 1 ? "group" : "groups"} of ${d})`; L -= x * d; return t; }).join(", ")}; ${p.map(cm).join(" + ")} = ${cm(q)}.`; };
/** "To find 84 ÷ 6, first take away 10 groups of 6, which is 60. How much is left?" */
const pqLeft = (n0: number, n1: number, rem: boolean): Gen => (rnd, level) => {
  const v = rem ? re(() => { const x = dvr(rnd, 20, 99, 3, 9, n0, n1); return tens(x.q) && ones(x.q) ? x : undefined; }) : (([N, d, q]) => ({ N, d, q, r: 0 }))(exact(rnd, n0, n1));
  const { N, d, q } = v, p = parts(q)[0], L = N - p * d, w = `${cm(N)} ${M} ${cm(p * d)} = ${cm(L)}.`;
  return nqC(level, `To find ${dv(N, d)}, first take away ${p} groups of ${d}, which is ${cm(p * d)}. How much is left?`, L, [[N - d, `${p} groups of ${d} are ${cm(p * d)}, not ${d}. ${w}`], [N + p * d, `Take away; do not add. ${w}`], [p * d, `${cm(p * d)} is what is taken away. ${w}`]], w, 1);
};
/** "84 ÷ 6: 10 groups of 6 make 60, and 24 is left. How many more groups of 6 are in 24?" */
const pqNext = (n0: number, n1: number, rem: boolean): Gen => (rnd, level) => {
  const v = rem ? re(() => { const x = dvr(rnd, 21, 99, 3, 9, n0, n1); return tens(x.q) && ones(x.q) ? x : undefined; }) : (([N, d, q]) => ({ N, d, q, r: 0 }))(exact(rnd, n0, n1));
  const { N, d, q, r } = v, p = tens(q), L = N - p * d, k = ones(q), w = `${d} ${X} ${k} = ${k * d}${r ? `, and ${L} ${M} ${k * d} = ${r} is less than ${d}` : ""}: ${k} more groups.`;
  return nqC(level, `${dv(N, d)}: ${p} groups of ${d} make ${cm(p * d)}, and ${L} is left. How many more groups of ${d} are in ${L}?`, k, [[q, `${q} is the whole quotient. ${w}`], [L - d, `Divide ${L} by ${d}; do not subtract. ${w}`], [k + 1, `${d} ${X} ${k + 1} = ${(k + 1) * d}, more than ${L}. ${w}`]], w, 1);
};
/** "Use partial quotients to find 84 ÷ 6." */
const pqFind = (q0: number): Gen => (rnd, level) => {
  const [N, d, q] = exact(rnd, 33, 99, q0), w = pqw(N, d, q);
  return nqC(level, `Use partial quotients to find ${dv(N, d)}.`, q, [[tens(q), `That is only the first partial quotient. ${w}`], [ones(q) * d, `${ones(q) * d} is what was left; divide it by ${d}. ${w}`], [ones(q), `That is only the second partial quotient. ${w}`]], w, 1);
};
/** "Which partial quotients give 84 ÷ 6?" */
const pqWhich: Gen = (rnd, level) => {
  const [N, d, q] = exact(rnd, 33, 99), Rr = `${tens(q)} + ${ones(q)}`, w = pqw(N, d, q);
  return textQ(level, `Which partial quotients give ${dv(N, d)}?`, Rr, [[`${tens(q)} + ${ones(q) * d}`, `${ones(q) * d} is what was left; it must be divided by ${d}. ${w}`], [`${tens(q) * d} + ${ones(q) * d}`, `Those are the parts of the dividend, not the quotients. ${w}`], [`${tens(q) / 10} + ${ones(q)}`, `${tens(q) / 10} tens of groups is ${tens(q)} groups. ${w}`]], `${Rr}. ${w}`);
};
/** "Ana took away 10 groups of 6 from 84 and stopped with 24 left. What is 84 ÷ 6?" */
const pqErr: Gen = (rnd, level) => {
  const [N, d, q] = exact(rnd, 33, 99), s = who(rnd), L = ones(q) * d, w = pqw(N, d, q);
  return nqC(level, `${s} took away ${tens(q)} groups of ${d} from ${N} and stopped with ${L} left. What is ${dv(N, d)}?`, q, [[tens(q), `${L} is still ${ones(q)} groups of ${d}: keep going. ${w}`], [tens(q) + L, `${L} must be divided by ${d}. ${w}`], [ones(q), `Add the ${tens(q)} groups too. ${w}`]], w, 1);
};

/** The quotient and the remainder, with partial quotients (3-digit dividends). */
const prFind = (big: boolean): Gen => (rnd, level) => {
  const v = re(() => { const x = dvr(rnd, big ? 111 : 21, big ? 333 : 99, big ? 2 : 3, big ? 8 : 9, 100, 999); return !String(x.q).includes("0") && x.d - x.r !== x.r ? x : undefined; }), { N, d, q, r } = v, p = parts(q)[0], w = `${pqw(q * d + r, d, q)} ${r} is left: ${R(q, r)}.`;
  return textQ(level, `Use partial quotients to find ${dv(N, d)}.`, R(q, r), [[R(p, N - p * d), `${cm(N - p * d)} still holds more groups of ${d}: keep going. ${w}`], [R(q - 1, r + d), `The remainder ${r + d} is not less than ${d}: one more group fits. ${w}`], [R(q + 1, r), `${cm(q + 1)} groups of ${d} make ${cm((q + 1) * d)}, more than ${cm(N)}. ${w}`], [R(q, d - r), `The remainder is what is left: ${r}. ${w}`]], `${R(q, r)}. ${w}`);
};
/** "What is the remainder of 457 ÷ 6?" */
const prRem: Gen = (rnd, level) => {
  const v = re(() => { const x = dvr(rnd, 21, 99, 3, 9, 100, 999); return x.r !== x.d - x.r ? x : undefined; }), { N, d, q, r } = v, w = dvw(v);
  return nqC(level, `What is the remainder of ${dv(N, d)}?`, r, [[q, `${q} is the quotient. ${w}`], [r + d, `A remainder of ${r + d} is not less than ${d}. ${w}`], [d - r, `${d - r} more would make another group. ${w}`]], w, 1);
};
/** "Which equation checks 457 ÷ 6 = 76 R 1?" */
const prCheck: Gen = (rnd, level) => {
  const { N, d, q, r } = dvr(rnd, 21, 99, 3, 9, 100, 999), Rr = `${d} ${X} ${q} + ${r} = ${N}`, w = `Multiply the quotient by the divisor, then add the remainder: ${d} ${X} ${q} = ${q * d}, and ${q * d} + ${r} = ${N}.`;
  return textQ(level, `Which equation checks ${dv(N, d)} = ${R(q, r)}?`, Rr, [[`${d} ${X} ${q} = ${N}`, `${d} ${X} ${q} is ${q * d}: add the remainder. ${w}`], [`${d} ${X} ${q} ${M} ${r} = ${N}`, `The remainder is added, not taken away. ${w}`], [`${d} ${X} ${q + r} = ${N}`, `The remainder is added after multiplying. ${w}`]], `${Rr}. ${w}`);
};

/** A division area model: the quotient's parts on top, the divisor at the side, each part's dividend inside. */
const dmod = (q: number, d: number, o: Partial<CountPic & { kind: "amodel" }> = {}): CountPic => ({ kind: "amodel", top: parts(q), side: d, show: parts(q).map((p) => p * d), wide: true, ...o });
const amw = (N: number, d: number, q: number) => `${parts(q).map((p) => `${dv(p * d, d)} = ${cm(p)}`).join(", ")}; ${parts(q).map(cm).join(" + ")} = ${cm(q)}, so ${dv(N, d)} = ${cm(q)}.`;
const amv = (rnd: Rnd, three: boolean) => (three ? exact(rnd, 100, 999, pick(rnd, [21, 111]), 2, 9) : exact(rnd, 33, 99));
/** "The area model shows 84 ÷ 6. What number goes where the question mark is on top?" */
const amTop = (three: boolean, last?: boolean): Gen => (rnd, level) => {
  const [N, d, q] = amv(rnd, three), p = parts(q), j = last === undefined ? int(rnd, 0, p.length - 1) : last ? p.length - 1 : 0, v = p[j], w = `The part under the question mark is ${cm(v * d)} and the side is ${d}: ${dv(v * d, d)} = ${cm(v)}.`;
  return nqC(level, `The area model shows ${dv(N, d)}. What number goes where the question mark is on top?`, v, [[v * d, `${cm(v * d)} is the part inside, not the number on top. ${w}`], [v * d - d, `Divide by ${d}; do not subtract. ${w}`], [q, `${cm(q)} is the whole quotient. ${w}`]], w, v >= 100 ? 100 : v >= 10 ? 10 : 1, { pic: dmod(q, d, { askTop: j }) });
};
/** "The area model shows 84 ÷ 6. What number goes in the part with the question mark?" */
const amPart = (three: boolean): Gen => (rnd, level) => {
  const [N, d, q] = amv(rnd, three), p = parts(q), j = int(rnd, 0, p.length - 1), v = p[j] * d, w = `The part is ${cm(p[j])} wide and ${d} tall: ${cm(p[j])} ${X} ${d} = ${cm(v)}.`;
  return nqC(level, `The area model shows ${dv(N, d)}. What number goes in the part with the question mark?`, v, [[p[j] + d, `Multiply the top by the side; do not add. ${w}`], [v * 10, `That is one zero too many. ${w}`], [p[j], `${cm(p[j])} is the number on top. ${w}`]].filter(([x]) => x !== v) as Cand[], w, v >= 100 ? 10 : 1, { pic: dmod(q, d, { show: parts(q).map((x, i) => (i === j ? null : x * d)) }) });
};
/** "The area model shows 84 ÷ 6. What is the quotient?" (one number on top hidden) */
const amQuot = (three: boolean): Gen => (rnd, level) => {
  const [N, d, q] = amv(rnd, three), p = parts(q), j = int(rnd, 0, p.length - 1), w = amw(N, d, q);
  return nqC(level, `The area model shows ${dv(N, d)}. What is the quotient?`, q, [[q - p[j], `The number under the question mark must be found and added too. ${w}`], [N, `${cm(N)} is the dividend. ${w}`], [q * 10, `That is one zero too many. ${w}`]], w, 1, { pic: dmod(q, d, { askTop: j }) });
};
/** "The area model shows a division. What number goes where the question mark is at the side?" */
const amSide = (three: boolean): Gen => (rnd, level) => {
  const [, d, q] = amv(rnd, three), p = parts(q), w = `${cm(p[0] * d)} is ${cm(p[0])} times the side: ${dv(p[0] * d, p[0])} = ${d}.`;
  return nqC(level, "The area model shows a division. What number goes where the question mark is at the side?", d, [[q, `${cm(q)} is the quotient, on top. ${w}`], [p[0] * d - p[0], `Divide; do not subtract. ${w}`], [d + 1, `${cm(p[0])} ${X} ${d + 1} = ${cm(p[0] * (d + 1))}, not ${cm(p[0] * d)}. ${w}`]], w, 1, { pic: dmod(q, d, { askSide: true }) });
};
/** "This area model shows a division by 6. What is the dividend?" */
const amWhole = (three: boolean): Gen => (rnd, level) => {
  const [N, d, q] = amv(rnd, three), p = parts(q).map((x) => x * d), w = `The dividend is the whole area: ${p.map(cm).join(" + ")} = ${cm(N)}.`;
  return nqC(level, `This area model shows a division by ${d}. What is the dividend?`, N, [[q, `${cm(q)} is the quotient. ${w}`], [N - p[p.length - 1], `Add every part. ${w}`], [N * d, `The parts are already multiplied by ${d}. ${w}`]], w, 1, { pic: dmod(q, d) });
};
/** "Which division does this area model show?" */
const amWhich = (three: boolean): Gen => (rnd, level) => {
  const [N, d, q] = amv(rnd, three), p = parts(q), Rr = `${dv(N, d)} = ${cm(q)}`, dsum = p.reduce((a, x) => a + Number(String(x)[0]), 0), w = amw(N, d, q);
  return textQ(level, "Which division does this area model show?", Rr, [[`${dv(N, d)} = ${cm(p[0])}`, `${cm(p[0])} is only the first number on top. ${w}`], [`${dv(p[0] * d, d)} = ${cm(p[0])}`, `That is only the first part. ${w}`], [`${dv(N, d)} = ${dsum}`, `The tops are ${p.map(cm).join(" and ")}, not single digits. ${w}`], [`${dv(N, d)} = ${cm(q * 10)}`, `That is one zero too many. ${w}`]].filter(([o]) => o !== Rr), `${Rr}. ${w}`, { pic: dmod(q, d) });
};

// ---- 5-7: arrays ----
const arr = (rnd: Rnd, c0: number, c1: number) => re((): [number, number] | undefined => { const d = int(rnd, 3, 6), c = int(rnd, c0, c1); return c % 10 && d * c <= 99 ? [d, c] : undefined; });
const darr = (rows: number, cols: number, split = false): CountPic => ({ kind: "darray", rows, cols, split });
const arw = (d: number, c: number) => `The array has ${d} rows of ${c}, ${d * c} dots: ${dv(d * c, d)} = ${c} dots in each row, and ${dv(d * c, c)} = ${d} rows.`;
/** "___ ÷ 4 = 13 tells how many dots are in each row of this array. What number goes in the blank?" */
const arBlank = (k: 0 | 1 | 2): Gen => (rnd, level) => {
  const [d, c] = arr(rnd, 11, 19), T = d * c, e = [`___ ${D} ${d} = ${c}`, `${T} ${D} ___ = ${c}`, `${T} ${D} ${d} = ___`][k], n = [T, d, c][k], w = arw(d, c);
  const cs: Cand[][] = [[[T - c, `That leaves out one row. ${w}`], [T + d, `Multiply the rows by the dots in each row. ${w}`], [d + c, `Multiply; do not add. ${w}`]], [[c, `${c} is the number in each row. ${w}`], [10, `10 is only the first ten dots of a row. ${w}`], [T - c, `${T - c} is the dots of the other rows. ${w}`]], [[d, `${d} is the number of rows. ${w}`], [10, `Count the dots after the first ten too. ${w}`], [T - d, `Divide; do not subtract. ${w}`]]];
  return nqC(level, `${e} tells how many dots are in each row of this array. What number goes in the blank?`, n, cs[k], w, 1, { pic: darr(d, c) });
};
/** "Which division sentence tells how many dots are in each row of this array?" (or how many rows) */
const arWhich = (rows: boolean): Gen => (rnd, level) => {
  const [d, c] = arr(rnd, 11, 19), T = d * c, w = arw(d, c), Rr = rows ? `${T} ${D} ${c} = ${d}` : `${T} ${D} ${d} = ${c}`;
  const o: TCand[] = rows ? [[`${T} ${D} ${d} = ${c}`, `That tells how many dots are in each row. ${w}`], [`${c} ${X} ${d} = ${T}`, `That is a multiplication sentence. ${w}`], [`${T} ${M} ${c} = ${T - c}`, `Taking one row away does not count the rows. ${w}`]]
    : [[`${T} ${D} ${c} = ${d}`, `That tells how many rows there are. ${w}`], [`${d} ${X} ${c} = ${T}`, `That is a multiplication sentence. ${w}`], [`${T} ${D} ${d} = 10`, `10 is only the first ten dots of a row. ${w}`]];
  return textQ(level, `Which division sentence tells how many ${rows ? "rows this array has" : "dots are in each row of this array"}?`, Rr, o, `${Rr}. ${w}`, { pic: darr(d, c) });
};
const adw = (d: number, c: number) => `The tens part is ${d} ${X} ${tens(c)} = ${d * tens(c)} dots and the ones part is ${d} ${X} ${ones(c)} = ${d * ones(c)}: ${dv(d * tens(c), d)} = ${tens(c)} and ${dv(d * ones(c), d)} = ${ones(c)}; ${tens(c)} + ${ones(c)} = ${c}.`;
const adQ = (T: number, d: number) => `This array shows ${dv(T, d)}, split into a tens part and a ones part.`;
/** "How many dots are in the tens part?" / "in the ones part?" / "in each row of the ones part?" */
const adPart = (k: "tens" | "ones" | "row"): Gen => (rnd, level) => {
  const [d, c] = arr(rnd, 11, 19), T = d * c, w = adw(d, c);
  if (k === "row") return nqC(level, `${adQ(T, d)} How many dots are in each row of the ones part?`, ones(c), [[d * ones(c), `That is the whole ones part. ${w}`], [c, `${c} is a whole row. ${w}`], [d, `${d} is the number of rows. ${w}`]], w, 1, { pic: darr(d, c, true) });
  const n = k === "tens" ? d * tens(c) : d * ones(c), other = k === "tens" ? d * ones(c) : d * tens(c);
  return nqC(level, `${adQ(T, d)} How many dots are in the ${k} part?`, n, [[k === "tens" ? tens(c) : ones(c), `That is one row of the part. ${w}`], [other, `That is the ${k === "tens" ? "ones" : "tens"} part. ${w}`], [T, `${T} is the whole array. ${w}`]], w, 1, { pic: darr(d, c, true) });
};
/** "What is 52 ÷ 4?" with the split array */
const adEach = (c0: number): Gen => (rnd, level) => {
  const [d, c] = arr(rnd, c0, 19), T = d * c, w = adw(d, c);
  return nqC(level, `${adQ(T, d)} What is ${dv(T, d)}?`, c, [[tens(c), `That is only the tens part. ${w}`], [ones(c), `That is only the ones part. ${w}`], [tens(c) / 10 + ones(c), `The tens part is ${tens(c)} dots in each row. ${w}`]], w, 1, { pic: darr(d, c, true) });
};
/** "Which way of splitting 52 ÷ 4 matches this array?" */
const adSplit: Gen = (rnd, level) => {
  const [d, c] = arr(rnd, 11, 19), T = d * c, a = d * tens(c), b = d * ones(c), Rr = `(${a} ${D} ${d}) + (${b} ${D} ${d})`, w = adw(d, c);
  return textQ(level, `Which way of splitting ${dv(T, d)} matches this array?`, Rr, [[`(${a} ${D} ${d}) + ${b}`, `The ones part must be divided by ${d} too. ${w}`], [`(${a} ${D} ${d}) ${M} (${b} ${D} ${d})`, `The two parts are added. ${w}`], [`(${tens(c)} ${D} ${d}) + (${ones(c)} ${D} ${d})`, `The parts are ${a} and ${b} dots, not ${tens(c)} and ${ones(c)}. ${w}`]], `${Rr}. ${w}`, { pic: darr(d, c, true) });
};

// ---- 5-8, 5-9: sharing by place value; tables ----
const shw = (N: number, d: number, q: number, r = 0) => `${dv(N, d)} = ${r ? R(q, r) : cm(q)}: ${d} ${X} ${cm(q)} = ${cm(q * d)}${r ? ` and ${cm(q * d)} + ${r} = ${cm(N)}` : ""}.`;
/** An exact division whose digit-by-digit slip differs from the quotient (some tens or ones must be regrouped). */
const regr = (rnd: Rnd, n0: number, n1: number, q0 = 11, zero = false) => re((): [number, number, number] | undefined => {
  const d = int(rnd, 3, 9), q1 = Math.floor(n1 / d); if (q1 < q0) return undefined;
  const q = int(rnd, q0, q1), N = q * d, z = String(q).slice(1).includes("0");
  return N >= n0 && z === zero && noRegroup(N, d) !== q && N % 10 !== 0 ? [N, d, q] : undefined;
});
/** "Find 156 ÷ 4." */
const shQ = (n0: number, n1: number): Gen => (rnd, level) => {
  const [N, d, q] = regr(rnd, n0, n1), w = shw(N, d, q), b = noRegroup(N, d);
  return nqC(level, `Find ${dv(N, d)}.`, q, [[b, `What is left over in a place must be regrouped and shared with the next place. ${w}`], [q * 10, `That is one digit too many. ${w}`], [Math.floor(q / 10), `A digit is missing. ${w}`]], w, 1);
};
/** "156 is 15 tens and 6 ones. To find 156 ÷ 4, first share the 15 tens equally among 4 groups. How many tens does each group get?" */
const shFirst: Gen = (rnd, level) => {
  const [N, d] = re((): [number, number] | undefined => { const d = int(rnd, 3, 9), N = int(rnd, 100, 999); const h = Math.floor(N / 100); return h < d && Math.floor(N / 10) >= d && N % 10 && N % d === 0 ? [N, d] : undefined; });
  const T = Math.floor(N / 10), k = Math.floor(T / d), w = `${dv(T, d)} = ${T % d ? R(k, T % d) : k}: each group gets ${k} tens${T % d ? `, and ${T % d} ${T % d === 1 ? "ten is" : "tens are"} regrouped as ones` : ""}.`;
  return nqC(level, `${N} is ${T} tens and ${N % 10} ones. To find ${dv(N, d)}, first share the ${T} tens equally among ${d} groups. How many tens does each group get?`, k, [[T - d, `Share the tens; do not subtract ${d}. ${w}`], [Math.floor(N / 100), `Share all ${T} tens, not only the hundreds. ${w}`], [k * 10, `Count the tens each group gets, not the number they make. ${w}`]], w, 1);
};
/** "Find 157 ÷ 4." (a remainder) */
const shR = (n0: number, n1: number): Gen => (rnd, level) => {
  const v = re(() => { const x = dvr(rnd, 11, 999, 3, 9, n0, n1); return x.d - x.r !== x.r ? x : undefined; }), { N, d, q, r } = v, w = shw(N, d, q, r);
  return textQ(level, `Find ${dv(N, d)}.`, R(q, r), [[R(q - 1, r + d), `The remainder ${r + d} is not less than ${d}. ${w}`], [R(q + 1, r), `${cm(q + 1)} groups of ${d} make ${cm((q + 1) * d)}, more than ${cm(N)}. ${w}`], [R(q, d - r), `The remainder is what is left: ${r}. ${w}`], [R(q + 10, r), `That is one ten too many. ${w}`]], `${R(q, r)}. ${w}`);
};
/** "Lea found 156 ÷ 4 = 11. Check with multiplication. What is the right quotient?" */
const shErr = (n0: number, n1: number, zero: boolean): Gen => (rnd, level) => {
  const [N, d, q] = regr(rnd, n0, n1, 11, zero), s = who(rnd), b = zero ? Number(String(q).replace(/0/g, "")) : noRegroup(N, d), w = shw(N, d, q);
  return nqC(level, `${s} found ${dv(N, d)} = ${cm(b)}. Check with multiplication. What is the right quotient?`, q, [[b, `That is ${s}'s answer: ${d} ${X} ${cm(b)} = ${cm(d * b)}, not ${cm(N)}. ${w}`], [q * 10, `That is one digit too many. ${w}`], [noRegroup(N, d) === b ? Math.floor(q / 10) : noRegroup(N, d), `Check it: multiply by ${d}. ${w}`]], w, 1);
};
/** "Find 3,624 ÷ 6." (a 0 in the quotient) */
const lgZero: Gen = (rnd, level) => {
  const [N, d, q] = regr(rnd, 1000, 9999, 101, true), b = Number(String(q).replace(/0/g, "")), w = `${shw(N, d, q)} The 0 holds a place where nothing could be shared.`;
  return nqC(level, `Find ${dv(N, d)}.`, q, [[b, `The 0 in the quotient was left out. ${w}`], [q * 10, `That is one digit too many. ${w}`], [noRegroup(N, d) === b ? q + 10 : noRegroup(N, d), `Regroup what is left in each place. ${w}`]], w, 1);
};
/** "In 2,568 ÷ 6, which place does the first digit of the quotient go in?" */
const lgFirst: Gen = (rnd, level) => {
  const [N, d] = re((): [number, number] | undefined => { const d = int(rnd, 3, 9), N = int(rnd, 1000, 9999); return N % d && N % 10 ? [N, d] : undefined; });
  const t = Math.floor(N / 1000), Rr = t >= d ? "The thousands place" : "The hundreds place", w = t >= d ? `${t} thousands can be shared by ${d}, so the quotient starts in the thousands place.` : `${t} ${t === 1 ? "thousand" : "thousands"} cannot be shared by ${d}: regroup to ${Math.floor(N / 100)} hundreds, so the quotient starts in the hundreds place.`;
  return textQ(level, `In ${dv(N, d)}, which place does the first digit of the quotient go in?`, Rr, ["The thousands place", "The hundreds place", "The tens place", "The ones place"].filter((x) => x !== Rr).map((x): TCand => [x, `Look at the first digits of ${cm(N)}. ${w}`]), `${Rr}. ${w}`);
};
/** "What digit goes in the box? 2,568 ÷ 6 = 4□8" */
const lgBox: Gen = (rnd, level) => {
  const [N, d, q] = re(() => { const x = regr(rnd, 1000, 9999, 101); return x[2] < 1000 ? x : undefined; }), j = int(rnd, 1, String(q).length - 1), dg = Number(String(q)[j]), box = String(q).slice(0, j) + "□" + String(q).slice(j + 1), w = shw(N, d, q);
  const c = [1, -1, 2, -2, 3, -3, 4, -4].map((k) => dg + k).filter((x) => x >= 0 && x <= 9);
  return textQ(level, `What digit goes in the box? ${dv(N, d)} = ${box}`, String(dg), c.map((x): TCand => [String(x), `${d} ${X} ${box.replace("□", String(x))} = ${cm(d * Number(box.replace("□", String(x))))}, not ${cm(N)}. ${w}`]), `${dg}. ${w}`);
};

const SW_SHARE = [
  (N: string, d: number) => `A school shares ${N} crayons equally among ${d} tables. How many crayons does each table get?`,
  (N: string, d: number) => `A park has ${N} trees in ${d} equal rows. How many trees are in each row?`,
];
const SW_GROUPS = [
  (N: string, d: number) => `A bakery packs ${N} rolls in bags of ${d}. How many bags does it fill?`,
  (N: string, d: number) => `A coach puts ${N} cones in stacks of ${d}. How many stacks are there?`,
];
const LW_SHARE = [
  (N: string, d: number) => `A city plants ${N} trees equally in ${d} parks. How many trees does each park get?`,
  (N: string, d: number) => `A museum shares ${N} postcards equally among ${d} gift shops. How many postcards does each shop get?`,
];
const LW_GROUPS = [
  (N: string, d: number) => `A factory packs ${N} toy cars in boxes of ${d}. How many boxes does it fill?`,
  (N: string, d: number) => `A farm puts ${N} strawberries in baskets of ${d}. How many baskets does it fill?`,
];
/** Equal shares or equal groups, no remainder. */
const swEq = (L: ((N: string, d: number) => string)[], n0: number, n1: number): Gen => (rnd, level) => {
  const [N, d, q] = regr(rnd, n0, n1), w = shw(N, d, q);
  return nqC(level, pick(rnd, L)(cm(N), d), q, [[noRegroup(N, d), `Regroup what is left over in each place. ${w}`], [N * d, `Divide the total; do not multiply. ${w}`], [N - d, `Divide; do not subtract. ${w}`]], w, 1);
};
/** "Mia has 156 cards. That is 4 times as many cards as Leo has. How many cards does Leo have?" */
const swTimes = (n0: number, n1: number, stadium = false): Gen => (rnd, level) => {
  const [N, d, q] = regr(rnd, n0, n1), [a, b] = two(rnd), w = `${stadium ? "The stadium" : a} has ${d} times as many, so ${dv(N, d)} = ${cm(q)}: ${d} ${X} ${cm(q)} = ${cm(N)}.`;
  const Qs = stadium ? `A stadium has ${cm(N)} seats. That is ${d} times as many seats as a school gym has. How many seats does the gym have?` : `${a} has ${cm(N)} cards. That is ${d} times as many cards as ${b} has. How many cards does ${b} have?`;
  return nqC(level, Qs, q, [[N * d, `${stadium ? "The gym" : b} has fewer: divide. ${w}`], [N - d, `"${d} times as many" means divide by ${d}, not subtract ${d}. ${w}`], [noRegroup(N, d), `Regroup what is left over in each place. ${w}`]], w, 1);
};
/** "A teacher has 96 pencils and buys 60 more. ... shares all of them equally among 6 tables." */
const swTwo = (big: boolean): Gen => (rnd, level) => {
  const [N, d, q] = regr(rnd, big ? 1000 : 120, big ? 9999 : 999), A = re(() => { const x = int(rnd, Math.floor(N / 4), Math.floor((3 * N) / 4)); return x % 10 && (N - x) % 10 && x !== N - x ? x : undefined; }), B = N - A, w = `${cm(A)} + ${cm(B)} = ${cm(N)}; ${dv(N, d)} = ${cm(q)}.`;
  const Qs = big ? `A farm picks ${cm(A)} apples in the morning and ${cm(B)} apples in the afternoon. It packs all of them equally into ${d} crates. How many apples go in each crate?` : `A teacher has ${A} pencils and buys ${B} more. The teacher shares all of them equally among ${d} tables. How many pencils does each table get?`;
  return nqC(level, Qs, q, [[Math.floor(A / d), `Add both amounts first. ${w}`], [N, `${cm(N)} is the total; share it among ${d}. ${w}`], [noRegroup(N, d), `Regroup what is left over in each place. ${w}`]], w, 1);
};
/** Remainder stories with larger numbers: the remainder, or one more group. */
const lwLeft: Gen = (rnd, level) => {
  const v = dvr(rnd, 101, 3333, 3, 9, 1000, 9999), { N, d, q, r } = v, w = shw(N, d, q, r);
  return nqC(level, `A printer prints ${cm(N)} flyers and bundles them in stacks of ${d}, as many full stacks as possible. How many flyers are left over?`, r, [[q, `${cm(q)} is how many full stacks. ${w}`], [d - r, `${d - r} more would fill another stack. ${w}`], [d, `A full stack has ${d}. ${w}`]], w, 1);
};
const lwUp: Gen = (rnd, level) => {
  const v = dvr(rnd, 101, 3333, 3, 9, 1000, 9999), { N, d, q, r } = v, w = `${shw(N, d, q, r)} The ${r} left over need one more trip: ${cm(q + 1)}.`;
  return nqC(level, `${cm(N)} people take a boat tour. Each boat carries ${d} people. How many boat trips are needed to take everyone?`, q + 1, [[q, `${cm(q)} trips leave ${r} people behind. ${w}`], [r, `${r} is how many are left over. ${w}`], [q + r, `Do not add the remainder. ${w}`]], w, 1);
};
const swLeft: Gen = (rnd, level) => {
  const v = dvr(rnd, 11, 333, 3, 9, 100, 999), { N, d, q, r } = v, w = shw(N, d, q, r);
  return nqC(level, `${N} stickers are shared equally among ${d} players, as many as possible each. How many stickers are left over?`, r, [[q, `${q} is how many each player gets. ${w}`], [d - r, `${d - r} more would give each one more. ${w}`], [d, `There are ${d} players. ${w}`]], w, 1);
};

/** An in-and-out table that divides by d: outs from q0 to q1, ins below n1. */
const tab = (rnd: Rnd, q0: number, q1: number, d0: number, d1: number, n1: number) => re((): [number, number[]] | undefined => {
  const d = int(rnd, d0, d1), hi = Math.min(q1, Math.floor(n1 / d)); if (hi - q0 < 6) return undefined;
  const s = new Set<number>(); while (s.size < 4) s.add(int(rnd, q0, hi));
  const o = [...s].sort((a, b) => a - b); return o.every((x) => x % 10) ? [d, o] : undefined;
});
const tio = (d: number, outs: number[], ask?: ["in" | "out", number], hide = false): CountPic => ({ kind: "io", rule: hide ? undefined : d, ins: outs.map((x) => x * d), outs, ask, op: "÷" });
/** "The rule is divide by 4. What number goes where the question mark is in the Out row?" */
const tbOut = (q0: number, q1: number, d0: number, d1: number, n1: number): Gen => (rnd, level) => {
  const [d, o] = tab(rnd, q0, q1, d0, d1, n1), j = int(rnd, 0, 3), N = o[j] * d, w = `${dv(N, d)} = ${cm(o[j])}, because ${d} ${X} ${cm(o[j])} = ${cm(N)}.`;
  return nqC(level, `The rule is divide by ${d}. What number goes where the question mark is in the Out row?`, o[j], [[N - d, `The rule divides; it does not subtract. ${w}`], [noRegroup(N, d) === o[j] ? o[j] * 10 : noRegroup(N, d), `Regroup what is left over in each place. ${w}`], [N * d, `The rule divides; it does not multiply. ${w}`]], w, 1, { pic: tio(d, o, ["out", j]) });
};
/** "The rule is divide by 4. What number goes where the question mark is in the In row?" */
const tbIn = (q0: number, q1: number, d0: number, d1: number, n1: number): Gen => (rnd, level) => {
  const [d, o] = tab(rnd, q0, q1, d0, d1, n1), j = int(rnd, 0, 3), N = o[j] * d, w = `In ${D} ${d} = Out, so In = Out ${X} ${d}: ${cm(o[j])} ${X} ${d} = ${cm(N)}.`;
  return nqC(level, `The rule is divide by ${d}. What number goes where the question mark is in the In row?`, N, [[o[j] + d, `Undo the division by multiplying, not adding. ${w}`], [o[j], `${cm(o[j])} is the Out number. ${w}`], [N + o[j], `That is ${cm(o[j])} ${X} ${d + 1}. ${w}`]].filter(([x]) => x !== N) as Cand[], w, 1, { pic: tio(d, o, ["in", j]) });
};
/** "Rule: divide by ___. What number goes in the blank?" */
const tbRule = (q0: number, q1: number, d0: number, d1: number, n1: number): Gen => (rnd, level) => {
  const [d, o] = tab(rnd, q0, q1, d0, d1, n1), N = o[0] * d, w = `${dv(N, d)} = ${cm(o[0])}, and every column works the same way: the rule is divide by ${d}.`;
  return nqC(level, "This table has the rule divide by ___. What number goes in the blank?", d, [[N - o[0], `${cm(N)} ${M} ${cm(o[0])} = ${cm(N - o[0])}: the rule divides, it does not subtract. ${w}`], [o[0], `${cm(o[0])} is an Out number. ${w}`], [d + 1, `${dv(N, d + 1)} is not ${cm(o[0])}. ${w}`]], w, 1, { pic: tio(d, o, undefined, true) });
};

// ---- 5-10: multi-step stories with remainders ----
const ms = (rnd: Rnd, ok: (T: number, d: number) => boolean) => re((): [number, number, number, number] | undefined => { const k = int(rnd, 2, 6), n = int(rnd, 12, 39), d = int(rnd, 3, 9), T = k * n; return T % d && n % 10 && ok(T, d) ? [k, n, d, T] : undefined; });
const msw = (a: string, T: number, d: number) => `${a} = ${cm(T)}; ${dv(T, d)} = ${R(Math.floor(T / d), T % d)}.`;
const mrUp: Gen = (rnd, level) => {
  const [k, n, d, T] = ms(rnd, () => true), q = Math.floor(T / d), r = T % d, w = `${msw(`${k} ${X} ${n}`, T, d)} The ${r} left over need one more van: ${q + 1}.`;
  return nqC(level, `A school has ${k} classes of ${n} students. Each van holds ${d} students. How many vans are needed to take all the students?`, q + 1, [[q, `${q} vans leave ${r} students behind. ${w}`], [r, `${r} is how many are left over. ${w}`], [Math.ceil(n / d), `That is one class only; first find all the students. ${w}`]], w, 1);
};
const mrDown: Gen = (rnd, level) => {
  const [k, n, d, T] = ms(rnd, () => true), q = Math.floor(T / d), r = T % d, w = `${msw(`${k} ${X} ${n}`, T, d)} Only ${q} boxes are full.`;
  return nqC(level, `A baker makes ${k} trays of ${n} cookies. Each box holds ${d} cookies. How many boxes can be filled?`, q, [[q + 1, `The last box would have only ${r}. ${w}`], [r, `${r} is how many are left over. ${w}`], [Math.floor(n / d), `That is one tray only; first find all the cookies. ${w}`]], w, 1);
};
const mrLeft: Gen = (rnd, level) => {
  const [k, n, d, T] = ms(rnd, (T, d) => T % d !== d - (T % d)), q = Math.floor(T / d), r = T % d, w = `${msw(`${k} ${X} ${n}`, T, d)} ${r} are left over.`;
  return nqC(level, `A club buys ${k} boxes of ${n} pencils. It gives ${d} pencils to each member, as many members as possible. How many pencils are left over?`, r, [[q, `${q} is how many members get pencils. ${w}`], [d - r, `${d - r} more would give one more member pencils. ${w}`], [n % d === r ? T - d : n % d, `First find all the pencils: ${k} ${X} ${n}. ${w}`]], w, 1);
};
const mrAdd: Gen = (rnd, level) => {
  const [A, B, d] = re((): [number, number, number] | undefined => { const a = int(rnd, 21, 79), b = int(rnd, 12, 49), d = int(rnd, 4, 9); return (a + b) % d && a !== b ? [a, b, d] : undefined; }), T = A + B, q = Math.floor(T / d), r = T % d, w = `${msw(`${A} + ${B}`, T, d)} The ${r} left over need one more van: ${q + 1}.`;
  return nqC(level, `${A} players and ${B} parents go to a game. Each van holds ${d} people. How many vans are needed?`, q + 1, [[q, `${q} vans leave ${r} people behind. ${w}`], [Math.ceil(A / d), `That takes only the players. ${w}`], [r, `${r} is how many are left over. ${w}`]], w, 1);
};
const mrSub: Gen = (rnd, level) => {
  const [A, B, d] = re((): [number, number, number] | undefined => { const a = int(rnd, 120, 240), b = int(rnd, 11, 39), d = int(rnd, 4, 9); return (a - b) % d && Math.floor(a / d) !== Math.floor((a - b) / d) && a % 10 && b % 10 ? [a, b, d] : undefined; }), T = A - B, q = Math.floor(T / d), r = T % d, w = `${msw(`${A} ${M} ${B}`, T, d)} Only ${q} boxes are full.`;
  return nqC(level, `A farm collects ${A} eggs, and ${B} of them break. The rest are packed in boxes of ${d}. How many boxes are filled?`, q, [[Math.floor(A / d), `The broken eggs are not packed: take them away first. ${w}`], [q + 1, `The last box would have only ${r}. ${w}`], [r, `${r} is how many are left over. ${w}`]], w, 1);
};
const mrMore: Gen = (rnd, level) => {
  const [k, n, d, T] = ms(rnd, (T, d) => T % d !== d - (T % d)), q = Math.floor(T / d), r = T % d, w = `${msw(`${k} ${X} ${n}`, T, d)} The last table has ${r}, so ${d} ${M} ${r} = ${d - r} more could sit there.`;
  return nqC(level, `A school has ${k} classes of ${n} students. Each table seats ${d} students. All tables are full except the last one. How many more students could sit at the last table?`, d - r, [[r, `${r} students sit at the last table. ${w}`], [q + 1, `That is how many tables. ${w}`], [d, `The last table already has ${r}. ${w}`]], w, 1);
};

const T5 = {
  pt: Q(ptNext(2), ptMid, ptNext(3), ptDiv, ptZero, ptWhich),
  zr: Q(zq(10), zrTens, zq(100), zrMiss, zrErr, zrCmp),
  zs: Q(zsEq(ZS_SHARE, 10), zsEq(ZS_GROUPS, 10), zsEq(ZS_SHARE, 100), zsEq(ZS_GROUPS, 100), zsTimes, zsTwo),
  cp: Q(cpEst(10, 3, 5), cpWhich(10), cpEst(10, 3, 9), cpBetween(10), cpMore(10), cpEst(10, 6, 9)),
  eg: Q(cpEst(100, 3, 5), digits(true), cpWhich(100), cpBetween(100), cpMore(100), egClose(100, 6, 9)),
  ew: Q(ewShare(3, 5), ewGroups, ewShare(3, 9), ewReason, ewMore, ewShare(6, 9)),
  rq: Q(rqBetween, rqMax, rqDivisor, rqWhich, rqErr(2, 10, 10, 99), rqGreatest),
  rs: Q(rsUp(false), rsDown(false), rsLeft, rsUp(true), rsMore, rsDown(true)),
  ir: Q(irQ(0), irQ(1), irQ(2), irQ(3), irQ(0), irQ(2)),
  pq: Q(pqLeft(33, 99, false), pqNext(33, 99, false), pqFind(11), pqWhich, pqErr, pqFind(20)),
  a2: Q(amTop(false, true), amPart(false), amTop(false, false), amWhich(false), amSide(false), amQuot(false)),
  pr: Q(pqLeft(100, 999, true), pqNext(100, 999, true), prFind(false), prRem, prCheck, prFind(true)),
  a3: Q(amPart(true), amTop(true), amWhole(true), amWhich(true), amSide(true), amQuot(true)),
  ar: Q(arBlank(2), arBlank(1), arWhich(false), arBlank(0), arWhich(true), arWhich(false)),
  ad: Q(adPart("tens"), adPart("ones"), adEach(11), adSplit, adPart("row"), adEach(15)),
  sh: Q(shQ(34, 99), shFirst, shQ(100, 999), digits(false), shR(100, 999), shErr(100, 999, false)),
  sw: Q(swEq(SW_SHARE, 34, 99), swEq(SW_GROUPS, 34, 99), swEq(SW_SHARE, 100, 999), swEq(SW_GROUPS, 100, 999), swLeft, swTwo(false)),
  tb: Q(tbOut(10, 33, 3, 5, 99), tbOut(10, 33, 3, 6, 99), tbIn(10, 33, 3, 6, 99), tbRule(10, 33, 3, 6, 99), tbOut(10, 33, 5, 6, 99), tbIn(10, 33, 5, 6, 99)),
  lg: Q(lgFirst, shQ(1000, 9999), lgZero, lgBox, shR(1000, 9999), shErr(1000, 9999, true)),
  lw: Q(swEq(LW_SHARE, 1000, 9999), swEq(LW_GROUPS, 1000, 9999), swTimes(1000, 9999, true), lwLeft, lwUp, swTwo(true)),
  tl: Q(tbOut(101, 999, 3, 5, 9999), tbIn(101, 999, 3, 5, 9999), tbOut(101, 999, 3, 9, 9999), tbRule(101, 999, 3, 9, 9999), tbIn(101, 999, 6, 9, 9999), tbOut(101, 999, 6, 9, 9999)),
  mr: Q(mrUp, mrDown, mrLeft, mrAdd, mrSub, mrMore),
};

const T5I = {
  pt: I("Division patterns", "A basic fact helps you divide tens, hundreds and thousands. When 7 groups share 63 ones, each gets 9. Share 63 tens and each gets 9 tens, which is 90; share 63 hundreds and each gets 900; share 63 thousands and each gets 9,000. Each time the dividend gets one more zero, so does the quotient. When the fact's own dividend ends in 0, like fifty shared by five, that 0 belongs to the fact: fifty thousand shared by five is ten thousand. To find a missing dividend, multiply the quotient by the divisor.", "63 ÷ 7 = 9, 630 ÷ 7 = 90, 6,300 ÷ 7 = 900, 63,000 ÷ 7 = 9,000."),
  zr: I("Divide numbers ending in zeros", "Read the dividend in tens, hundreds or thousands, then use a basic fact. 5,600 is 56 hundreds, and 56 shared by 8 is 7, so the quotient is 7 hundreds. When the first digit is less than the divisor, read more digits: 490 is 49 tens. If the fact's dividend ends in 0 itself, that 0 is already used by the fact. A missing dividend is the quotient times the divisor; a missing divisor comes from the fact. To compare two quotients, find both and subtract.", "5,600 ÷ 8: 56 hundreds ÷ 8 = 7 hundreds = 700. 490 ÷ 7: 49 tens ÷ 7 = 7 tens = 70."),
  zs: I("Stories with zeros", "When a total is shared equally, or put into equal groups, divide. Find the basic fact inside the numbers, then count the zeros. \"Times as many\" works backward: if one has 7 times as many as another, the other has the total divided by 7. Some stories need two steps: find how many in one group or one day, then multiply for several.", "A town has 5,600 flags for 8 streets, the same number on each: 56 hundreds ÷ 8 = 7 hundreds, so 700 flags on each street. For 3 streets: 700 × 3 = 2,100."),
  cp: I("Estimate with compatible numbers", "Compatible numbers are easy to divide in your head. Change the dividend to the nearest number that is a basic fact times ten, keep the divisor, and divide. The exact quotient is between two such quotients. If you made the dividend smaller, the exact quotient is more than the estimate; if you made it larger, it is less.", "To estimate 562 ÷ 8, think 560 ÷ 8: 56 tens ÷ 8 = 7 tens = 70. 562 is between 560 and 640, so 562 ÷ 8 is between 70 and 80."),
  eg: I("Estimate greater quotients", "With a 4-digit dividend, use a compatible number in hundreds: a basic fact times 100, the nearest one to the dividend. The estimate tells how big the quotient is. Look at the first digit: if it can be shared by the divisor, the quotient starts in the thousands place; if not, regroup and start in the hundreds place. The quotient is between two compatible quotients.", "9,820 ÷ 2 is about 10,000 ÷ 2 = 5,000. 1,610 ÷ 2: 1 thousand cannot be shared by 2, so start with 16 hundreds: about 800, three digits."),
  ew: I("Estimates in stories", "Stories that ask \"about how many\" need an estimate. Find the total and the number of equal groups, change the total to a compatible number, then divide. To check an answer, compare it with your estimate: an answer about ten times too big or too small is not reasonable. A smaller compatible dividend means the exact answer is more.", "A stadium sells 9,940 tickets for 2 games: about 10,000 ÷ 2 = 5,000 tickets for each game."),
  rq: I("Remainders", "When the dividend is not a multiple of the divisor, it lies between two multiples. The smaller one gives the quotient, and what is left is the remainder. A remainder is always less than the divisor: with as many as the divisor left, one more group fits. So the greatest remainder is one less than the divisor. To find a missing divisor, take away the remainder and divide by the quotient. Check: quotient times divisor, plus the remainder, is the dividend.", "Divide 101 by 2: 50 twos make 100, and 1 is left: 50 R 1. 102 is the next multiple of 2."),
  rs: I("Remainder stories", "Divide, then read the question again to decide what the remainder means. If everyone or everything needs a place, add 1 to the quotient. If only full groups count, use the quotient and leave the remainder out. If the question asks how many are left over, the answer is the remainder. To fill one more group, take the remainder from the divisor.", "101 people, 2 to a rowboat: 101 ÷ 2 = 50 R 1, so 51 boats are needed; 50 boats are full; 1 person is left over; 1 more person fills the last boat."),
  ir: I("What the remainder means", "A remainder can change the answer. When all must be taken, the remainder needs one more: add 1 to the quotient. When only full groups count, the answer is the quotient. When the question asks what is left, the answer is the remainder itself. The remainder is never added to the quotient.", "103 ÷ 2 = 51 R 1: 52 boats carry everyone, 51 boats are full, and 1 person is left over."),
  pq: I("Partial quotients", "To divide, take away easy groups of the divisor, one step at a time. First take away tens of groups: ten groups of the divisor is the divisor with a 0. Then divide what is left. Each step's number of groups is a partial quotient; add them to find the quotient. If something is still left that holds a group, keep going.", "98 ÷ 2: take away 40 groups of 2 = 80, leaving 18; then 9 groups of 2 = 18, leaving 0. 40 + 9 = 49."),
  a2: I("Area models for division", "An area model shows a division as a rectangle. The divisor is the height at the side. The dividend is split into parts that are easy to divide, written inside. The number on top of each part is that part divided by the divisor. Add the numbers on top to find the quotient. A part inside is its top times the side; the dividend is all the parts added.", "98 ÷ 2: side 2; parts 80 and 18 inside; tops 40 and 9; quotient 49."),
  pr: I("Partial quotients with remainders", "Take away groups of the divisor in big steps: hundreds of groups, tens of groups, then ones. Write how many groups each step takes. Stop when what is left is less than the divisor: that is the remainder. Add the groups to find the quotient. Check: the divisor times the quotient, plus the remainder, is the dividend.", "999 ÷ 2: 400 groups use 800, 199 left; 90 groups use 180, 19 left; 9 groups use 18, 1 left: 499 R 1."),
  a3: I("Area models: 3-digit dividends", "Split the dividend into hundreds, tens and ones that the divisor shares easily. Write each part inside the rectangle and the divisor at the side. Each number on top is a part divided by the divisor. The quotient is the sum of the numbers on top; the dividend is the sum of the parts inside; the side is a part divided by its top.", "998 ÷ 2: parts 800, 180 and 18; tops 400, 90 and 9; quotient 499."),
  ar: I("Division sentences for arrays", "An array has equal rows. The total number of dots divided by the number of rows tells how many are in each row. The total divided by the number in each row tells how many rows there are. Count a row by its tens first: the small gap marks each ten. In a division sentence the total comes first.", "An array of 2 rows with 49 dots in each row has 98 dots: 98 ÷ 2 = 49 in each row, and 98 ÷ 49 = 2 rows."),
  ad: I("Divide with arrays", "Split each row of an array into tens and ones. The tens part and the ones part each have the same number of rows. Divide each part by the number of rows, then add: the tens part gives the tens of the quotient and the ones part gives the ones. Both parts must be divided.", "98 dots in 2 rows: the tens part has 80 dots, 80 ÷ 2 = 40; the ones part has 18, 18 ÷ 2 = 9; 40 + 9 = 49."),
  sh: I("Share by place value", "Share the biggest place first. If a place cannot be shared, or something is left over, regroup it into the next place: 1 hundred is 10 tens, 1 ten is 10 ones. Then share that place. The quotient's first digit is in the first place that can be shared. Check with multiplication: the divisor times the quotient is the dividend.", "996 ÷ 2: 9 hundreds give 4 hundreds each, 1 hundred left = 10 tens; 19 tens give 9 tens each, 1 ten left = 10 ones; 16 ones give 8 each: 498."),
  sw: I("Sharing stories", "Equal shares and equal groups both mean divide the total. Share the hundreds, then the tens, then the ones, regrouping what is left over. When a story has two steps, add first, then divide. If the question asks what is left over, the answer is the remainder.", "A shop has 998 buttons for 2 jars, the same in each jar: 998 ÷ 2 = 499 buttons in each jar."),
  tb: I("Division tables", "In this table, each In number divided by the rule gives the Out number below it. To find an Out number, divide. To find an In number, undo the division: multiply the Out number by the rule. To find the rule, take any column: what number divides In to give Out? Check it in every column.", "Rule: divide by 2. In 98, Out 49. If Out is 46, In is 46 × 2 = 92."),
  lg: I("Divide larger numbers", "Start where the first digits can be shared. If the thousands digit is less than the divisor, regroup the thousands as hundreds; the quotient starts in the hundreds place. Share each place, regroup what is left, and go on to the next place. If a place cannot be shared, write 0 in the quotient to hold the place. Check with multiplication.", "9,996 ÷ 2 = 4,998. 1,214 ÷ 2: 12 hundreds, then 1 ten cannot be shared: 0 tens, then 14 ones: 607."),
  lw: I("Stories with larger numbers", "Find the total and how many groups or how many in each group, then divide, place by place. \"Times as many\" works backward: divide by how many times. If something is left over, read the question: is the answer the remainder, the quotient, or one more?", "9,996 seeds in 2 equal bags: 9,996 ÷ 2 = 4,998 seeds in each bag."),
  tl: I("Tables with larger numbers", "Each Out number is its In number divided by the rule. To find an In number, multiply the Out number by the rule. To find the rule, divide an In number by its Out number, then check another column. Share place by place and regroup.", "Rule: divide by 2. In 9,996, Out 4,998. If Out is 4,997, In is 9,994."),
  mr: I("Multi-step remainder stories", "First find the total: multiply equal groups, add two amounts, or take away what is lost. Then divide and decide what the remainder means. If everyone needs a place, add 1 to the quotient. If only full groups count, use the quotient. If the question asks what is left, use the remainder; to fill the last group, take the remainder from the divisor.", "7 teams of 15 players is 105 players; 105 ÷ 2 = 52 R 1, so 53 rowboats are needed."),
};
for (const parts_ of Object.values(T5I)) for (const p of parts_) for (const m of dc(p.text).matchAll(/(?=(?<!\d)(\d+ [+−×÷] \d+)(?!\d))/g)) BAN.push(m[1]);

export const CHAPTERS: GkChapter[] = [
  C("5.1.1", T5I.pt, T5.pt), C("5.1.2", T5I.zr, T5.zr), C("5.1.3", T5I.zs, T5.zs),
  C("5.2.1", T5I.cp, T5.cp),
  C("5.3.1", T5I.eg, T5.eg), C("5.3.2", T5I.ew, T5.ew),
  C("5.4.1", T5I.rq, T5.rq), C("5.4.2", T5I.rs, T5.rs), C("5.4.3", T5I.ir, T5.ir),
  C("5.5.1", T5I.pq, T5.pq), C("5.5.2", T5I.a2, T5.a2),
  C("5.6.1", T5I.pr, T5.pr), C("5.6.2", T5I.a3, T5.a3),
  C("5.7.1", T5I.ar, T5.ar), C("5.7.2", T5I.ad, T5.ad),
  C("5.8.1", T5I.sh, T5.sh), C("5.8.2", T5I.sw, T5.sw), C("5.8.3", T5I.tb, T5.tb),
  C("5.9.1", T5I.lg, T5.lg), C("5.9.2", T5I.lw, T5.lw), C("5.9.3", T5I.tl, T5.tl),
  C("5.10.1", T5I.mr, T5.mr),
];
