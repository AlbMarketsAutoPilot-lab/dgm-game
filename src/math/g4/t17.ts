// Math mode M9, Grade 4 Topic 17
// ==== Topic 17: Step-Up to Grade 5. Grade 4 Topic 12 reads tenths and hundredths (models, number lines, fractions with
// 10 and 100, comparing to hundredths, adding tenths and hundredths as fractions, money); Topics 8 to 10 rename
// fractions to compare them, add and subtract fractions with the same bottom number and multiply a fraction by a whole
// number (k × a/n). Topic 17 starts Grade 5 (Common Core 5.NBT.A.3, 5.NBT.B.7, 5.NF.A.1-2, 5.NF.B.4a, 5.NF.B.7b-c,
// 5.MD.C.3-5): decimals to thousandths in standard, expanded and word form, equivalent decimals (zeros at the end),
// comparing and ordering to thousandths (a longer decimal is not always greater), adding and subtracting decimals with
// models (squares of 100 parts, a second color added, parts crossed out) and with the points lined up, estimating a
// whole number times a decimal, the least common denominator of two or three fractions, adding and subtracting
// fractions with unlike bottom numbers (with strips renamed to a common bottom number, then without models, mixed
// numbers and renaming a whole), a fraction of a whole number (a/b × q), dividing a whole number by a unit fraction
// (area models, stories, checking by multiplying) and the volume of boxes (unit cubes, layers, length × width ×
// height, a missing edge, two boxes). Only volume has units: Metric (centimeters, cubic centimeters) and US (inches,
// cubic inches), each with its own numbers. Introductions write the operations in words; no decimal or fraction of an
// introduction is an answer. The wrong answers are the slips: a digit in the wrong place, a zero left out or added
// inside, the longer decimal taken as greater, the last digits lined up instead of the points, the smaller digit taken
// from the larger, the regrouped whole forgotten, a factor rounded the wrong way, the top and bottom numbers added, the
// bottom numbers changed but not the tops, a common denominator that is not the least, multiplying instead of dividing,
// one layer of cubes, the cubes that can be seen, the edges added. ====
import { ex, type GkChapter, int, type Opt, pick, pickOne, type Rnd, shuffled } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import { textQ } from "../g1";
import type { CountPic } from "../../render/art-count";
import type { FBar } from "../../render/art-frac";
import { decText } from "../../render/art-frac";
import { C, type Cand, D as DIV, type Gen, nqC, Q6, re, type TCand, who, words, X } from "./shared";

let US = false;
const I = (heading: string, text: string, e: string): IntroPart[] => [{ heading, text }, ex(e)];
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const lcm = (a: number, b: number) => (a / gcd(a, b)) * b;
const $ = (c: number) => `$${(c / 100).toFixed(2)}`;
const pl = (x: string) => (/(ch|sh)$/.test(x) ? `${x}es` : `${x}s`);
/** picture options with different labels only */
const uniq = (os: Opt[]) => os.filter((o, i) => os.findIndex((p) => p.label === o.label) === i);

// ---- numbers as text ----
/** a decimal from thousandths: 34507 → "34.507", 2060 → "2.06", 3000 → "3" */
const D3 = (v: number) => { const w = Math.floor(v / 1000), r = v % 1000; return r ? `${w}.${String(r).padStart(3, "0").replace(/0+$/, "")}` : String(w); };
/** a decimal from thousandths with p places after the point: (2500, 2) → "2.50" */
const Dp = (v: number, p: number) => `${Math.floor(v / 1000)}.${String(v % 1000).padStart(3, "0").slice(0, p)}`;
/** a decimal from hundredths: 235 → "2.35" */
const DH = decText;
/** t/n in simplest form ("7/12", "3"); a mixed number in simplest form ("1 5/12") */
const fs = (t: number, n: number) => { const g = gcd(t, n); return n / g === 1 ? String(t / g) : `${t / g}/${n / g}`; };
const mx = (t: number, n: number) => { const w = Math.floor(t / n), r = t % n; if (!r) return String(w); const g = gcd(r, n); return w ? `${w} ${r / g}/${n / g}` : `${r / g}/${n / g}`; };
/** t parts of n as written, not simplified ("4/6"); as a mixed number in parts of n ("1 3/12") */
const fr = (t: number, n: number) => `${t}/${n}`;
const mxn = (t: number, n: number) => { const w = Math.floor(t / n), r = t % n; return r ? (w ? `${w} ${r}/${n}` : `${r}/${n}`) : String(w); };
const FN: Record<number, [string, string]> = { 2: ["half", "halves"], 3: ["third", "thirds"], 4: ["fourth", "fourths"], 5: ["fifth", "fifths"], 6: ["sixth", "sixths"], 7: ["seventh", "sevenths"], 8: ["eighth", "eighths"], 9: ["ninth", "ninths"], 10: ["tenth", "tenths"], 12: ["twelfth", "twelfths"] };

/** The value of an option: "0.405", "$21", "3/4", "2 1/3" (null for other text). */
const valOf = (s: string): number | null => {
  let m: RegExpExecArray | null;
  if ((m = /^\$?(\d+)(?:\.(\d+))?$/.exec(s))) return Number(m[1]) + (m[2] ? Number(m[2]) / 10 ** m[2].length : 0);
  if ((m = /^(?:(\d+) )?(\d+)\/(\d+)$/.exec(s))) return Number(m[3]) > 0 ? Number(m[1] ?? 0) + Number(m[2]) / Number(m[3]) : null;
  return null;
};
const eqv = (a: number, b: number) => Math.abs(a - b) < 1e-9;
/** A text answer: the slips whose value is above 0 and differs from the answer's and from each other's (text slips
 * by their words); each correction ends with the worked answer. */
function vq(level: Level, question: string, answer: string, cands: TCand[], why: string, extra: Partial<Question> = {}): Question {
  const seen: number[] = [], st = new Set([answer]), out: TCand[] = [], a = valOf(answer);
  if (a !== null) seen.push(a);
  for (const [o, t] of cands) {
    if (st.has(o) || o.includes("/0") || /(^|[^\d])-\d/.test(o)) continue;
    const v = valOf(o);
    if (v !== null && (v <= 0 || seen.some((s) => eqv(s, v)))) continue;
    if (v !== null) seen.push(v);
    st.add(o); out.push([o, `${t} ${why}`]);
  }
  return textQ(level, question, answer, out, `${answer}. ${why}`, extra);
}
/** Text answers kept as they are (for "NOT equal" and true/false lists): the first three different slips. */
const tq = (level: Level, question: string, answer: string, cands: TCand[], why: string, extra: Partial<Question> = {}) =>
  textQ(level, question, answer, cands.filter(([o]) => o !== answer).map(([o, t]): TCand => [o, `${t} ${why}`]), `${answer}. ${why}`, extra);
/** A whole-number answer (answer places spread, rule 11): the slips above 0, each correction ending with the worked answer. */
const nq = (level: Level, question: string, ans: number, cands: Cand[], why: string, extra: Partial<Question> = {}) =>
  nqC(level, question, ans, cands.filter(([x], i) => x > 0 && Number.isInteger(x) && x !== ans && cands.findIndex(([y]) => y === x) === i).map(([x, t]): Cand => [x, `${t} ${why}`]), why, 1, extra);
/** decimals in thousandths and hundredths as answers */
const d3q = (level: Level, question: string, ans: number, cands: Cand[], why: string, extra: Partial<Question> = {}) =>
  vq(level, question, D3(ans), cands.filter(([v]) => v > 0 && Number.isInteger(v)).map(([v, t]): TCand => [D3(v), t]), why, extra);
const dhq = (level: Level, question: string, ans: number, cands: Cand[], why: string, extra: Partial<Question> = {}) =>
  vq(level, question, DH(ans), cands.filter(([v]) => v > 0 && Number.isInteger(v)).map(([v, t]): TCand => [DH(v), t]), why, extra);

// ---- pictures ----
/** decimal squares of 100 small squares: ks blue, k2 the next ones orange, x the last shaded ones crossed out */
const grid = (ks: number[], more: { k2?: number[]; x?: number[]; labs?: string[]; n?: 10 | 100 } = {}): CountPic => ({ kind: "dgrid", n: more.n ?? 100, ks, ...(more.labs ? { labs: more.labs } : {}), ...(more.k2 ? { k2: more.k2 } : {}), ...(more.x ? { x: more.x } : {}) });
const bars = (bs: FBar[]): CountPic => ({ kind: "fbar", bars: bs });

// ======================= 17.1.1 standard and expanded form (thousandths) =======================
const dg = (v: number) => ({ T: Math.floor(v / 10000) % 10, O: Math.floor(v / 1000) % 10, t: Math.floor(v / 100) % 10, h: Math.floor(v / 10) % 10, k: v % 10 });
const mk = (T: number, O: number, t: number, h: number, k: number) => T * 10000 + O * 1000 + t * 100 + h * 10 + k;
/** expanded form: "30 + 4 + 0.5 + 0.007" */
const expd = (v: number) => { const d = dg(v); return [d.T * 10000, d.O * 1000, d.t * 100, d.h * 10, d.k].filter((x) => x > 0).map(D3).join(" + "); };
/** expanded form with digits times place values: "3 × 10 + 4 × 1 + 5 × 0.1 + 7 × 0.001" */
const PV = [10000, 1000, 100, 10, 1];
const expX = (v: number) => { const d = dg(v), ds = [d.T, d.O, d.t, d.h, d.k]; return ds.map((x, i) => (x ? `${x} ${X} ${D3(PV[i])}` : "")).filter(Boolean).join(" + "); };
const PLACE = ["tens", "ones", "tenths", "hundredths", "thousandths"];
const swapP = (v: number, i: number, j: number) => { const d = dg(v), ds = [d.T, d.O, d.t, d.h, d.k]; [ds[i], ds[j]] = [ds[j], ds[i]]; return mk(ds[0], ds[1], ds[2], ds[3], ds[4]); };

const exToExp: Gen = (rnd, level) => {
  const v = re(() => { const O = int(rnd, 1, 9), t = int(rnd, 1, 9), h = int(rnd, 0, 9), k = int(rnd, 1, 9); return t !== h && h !== k && t !== k ? mk(0, O, t, h, k) : undefined; });
  const d = dg(v);
  return vq(level, `Write ${D3(v)} in expanded form.`, expd(v), [
    [expd(swapP(v, 2, 3)), "That swaps the tenths and the hundredths."], [expd(swapP(v, 3, 4)), "That swaps the hundredths and the thousandths."],
    [expd(mk(d.O, 0, d.t, d.h, d.k)), `That makes ${d.O} a tens digit; it is in the ones place.`], [expd(mk(0, d.O, 0, d.t, d.k)), `That puts the ${d.t} in the hundredths place.`],
  ], `${D3(v)} is ${expd(v)}: each digit times the value of its place.`);
};
const exToStd: Gen = (rnd, level) => {
  const v = re(() => { const O = int(rnd, 1, 9), z = int(rnd, 0, 1), t = z ? 0 : int(rnd, 1, 9), h = z ? int(rnd, 1, 9) : 0, k = int(rnd, 1, 9); const x = mk(0, O, t, h, k); return x % 1000 > 9 && t + h !== k ? x : undefined; });
  const d = dg(v), sq = d.t ? mk(0, d.O, d.t, d.k, 0) : mk(0, d.O, d.h, d.k, 0);
  return d3q(level, `Write ${expd(v)} in standard form.`, v, [[sq, `That leaves out the 0 in the ${d.t ? "hundredths" : "tenths"} place.`], [d.t ? swapP(v, 2, 4) : swapP(v, 3, 4), "That swaps two digits after the point."], [v + 100, "That is one tenth too many."], [v + 1, "That is one thousandth too many."]], `${D3(v)}: ${d.O} ones, ${d.t} tenths, ${d.h} hundredths, ${d.k} thousandths.`);
};
const exValue: Gen = (rnd, level) => {
  const ds = shuffled(rnd, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 5), v = mk(ds[0], ds[1], ds[2], ds[3], ds[4]), p = int(rnd, 1, 4), dd = ds[p];
  return vq(level, `What is the value of the ${dd} in ${D3(v)}?`, D3(dd * PV[p]), [0, 1, 2, 3, 4].filter((i) => i !== p).map((i): TCand => [D3(dd * PV[i]), `That is the value of a ${dd} in the ${PLACE[i]} place.`]), `The ${dd} is in the ${PLACE[p]} place: ${dd} ${X} ${D3(PV[p])} = ${D3(dd * PV[p])}.`);
};
const exFromX: Gen = (rnd, level) => {
  const v = re(() => { const T = int(rnd, 1, 9), O = int(rnd, 1, 9), z = int(rnd, 0, 1), t = z ? 0 : int(rnd, 1, 9), h = z ? int(rnd, 1, 9) : 0, k = int(rnd, 1, 9); return T !== O && (t || h) !== k ? mk(T, O, t, h, k) : undefined; });
  const d = dg(v), sq = d.t ? mk(d.T, d.O, d.t, d.k, 0) : mk(d.T, d.O, d.h, d.k, 0);
  return d3q(level, `Which number is ${expX(v)}?`, v, [[sq, `That leaves out the 0 in the ${d.t ? "hundredths" : "tenths"} place.`], [swapP(v, 0, 1), "That swaps the tens and the ones."], [v + 1000, "That is one too many in the ones."], [d.t ? swapP(v, 2, 4) : swapP(v, 3, 4), "That swaps two digits after the point."]], `${expX(v)} is ${D3(v)}.`);
};
const exMixed: Gen = (rnd, level) => {
  const v = re(() => { const T = int(rnd, 1, 9), O = int(rnd, 0, 9), t = int(rnd, 1, 9), h = int(rnd, 1, 9), k = int(rnd, 1, 9); return new Set([t, h, k]).size === 3 ? mk(T, O, t, h, k) : undefined; });
  const d = dg(v), terms = [d.T * 10000, d.O * 1000, d.t * 100, d.h * 10, d.k].filter((x) => x > 0);
  const order = re(() => { const o = shuffled(rnd, terms); return o[0] !== terms[0] ? o : undefined; });
  return d3q(level, `Write ${order.map(D3).join(" + ")} in standard form.`, v, [[swapP(v, 2, 3), "That swaps the tenths and the hundredths."], [swapP(v, 3, 4), "That swaps the hundredths and the thousandths."], [d.O ? swapP(v, 0, 1) : mk(0, d.T, d.t, d.h, d.k), d.O ? "That swaps the tens and the ones." : `${D3(d.T * 10000)} is ${d.T} tens, not ${d.T} ones.`], [v + 10, "That is one hundredth too many."], [v + 100, "That is one tenth too many."]], `Put each part in its place: ${D3(v)}.`);
};
const exWords: Gen = (rnd, level) => {
  const w = int(rnd, 2, 99), z = int(rnd, 0, 1), r = z ? re(() => { const x = int(rnd, 11, 99); return x % 10 ? x : undefined; }) : 100 * int(rnd, 1, 9) + int(rnd, 1, 9), v = w * 1000 + r;
  const say = `${words(w)} and ${words(r)} thousandths`;
  const c: TCand[] = r < 100
    ? [[DH(w * 100 + r), `That is ${words(r)} hundredths: thousandths take three places.`], [D3(w * 1000 + Math.floor(r / 10) * 100 + (r % 10)), "That puts the 0 in the wrong place."], [D3(w * 1000 + (r % 10) * 10 + Math.floor(r / 10)), "That swaps the two digits."], [D3(v + 100), "That is one tenth too many."]]
    : [[D3(w * 1000 + Math.floor(r / 100) * 100 + (r % 10) * 10), "That leaves out the 0 in the hundredths place."], [D3(w * 1000 + Math.floor(r / 100) * 10 + (r % 10)), "That puts the 0 in the tenths place."], [D3(w * 1000 + (r % 10) * 100 + Math.floor(r / 100)), "That swaps the tenths and the thousandths."], [D3(v + 10), "That is one hundredth too many."]];
  return vq(level, `Write ${say} in standard form.`, D3(v), c, `${say[0].toUpperCase()}${say.slice(1)}: ${D3(v)}, ${r < 100 ? "a 0 in the tenths place" : "a 0 in the hundredths place"}.`);
};

// ======================= 17.1.2 equivalent decimals =======================
const eqEqual: Gen = (rnd, level) => {
  const w = int(rnd, 0, 9), t = int(rnd, 1, 9), v = w * 1000 + t * 100, p = pick(rnd, [2, 3]);
  return vq(level, `Which decimal is equal to ${D3(v)}?`, Dp(v, p), [[D3(w * 1000 + t * 10), `That puts the ${t} in the hundredths place.`], [D3(w * 1000 + t), `That puts the ${t} in the thousandths place.`], [D3(v * 10), "That moves the point."], [D3(v + 10), "That is one hundredth more."]], `Zeros at the end of a decimal do not change it: ${D3(v)} = ${Dp(v, p)}.`);
};
const eqNot: Gen = (rnd, level) => {
  const w = int(rnd, 1, 9), t = int(rnd, 1, 9), v = w * 1000 + t * 100;
  return tq(level, `Which decimal is NOT equal to ${D3(v)}?`, Dp(w * 1000 + t * 10, 2), shuffled(rnd, [[Dp(v, 2), `${Dp(v, 2)} is equal to ${D3(v)}: a 0 at the end does not change it.`], [Dp(v, 3), `${Dp(v, 3)} is equal to ${D3(v)}: zeros at the end do not change it.`], [`${w} ${t}/10`, `${w} ${t}/10 is ${D3(v)} written as a mixed number.`]] as TCand[]), `${Dp(w * 1000 + t * 10, 2)} has ${t} hundredths, not ${t} tenths.`);
};
const eqThou: Gen = (rnd, level) => {
  const p = int(rnd, 1, 2), v = p === 1 ? 100 * int(rnd, 1, 9) : re(() => { const x = 10 * int(rnd, 11, 99); return x % 100 ? x : undefined; });
  return nq(level, `${D3(v)} = ___ thousandths. What number goes in the blank?`, v, [[v / 100, "That counts tenths."], [v / 10, "That counts hundredths."], [v * 10, "That is ten times too many."], [v + 100, "That is 100 thousandths too many."]], `${D3(v)} = ${Dp(v, 3)}: ${v} thousandths.`);
};
const eqPair: Gen = (rnd, level) => {
  const t = int(rnd, 1, 9), h = int(rnd, 1, 9), w = int(rnd, 0, 4), v = mk(0, w, t, h, 0), a = Dp(v, 2);
  return tq(level, "Which pair shows equivalent decimals?", `${a} and ${Dp(v, 3)}`, shuffled(rnd, [[`${a} and ${D3(mk(0, w, t, 0, h))}`, "A 0 inside the number changes it."], [`${a} and ${D3(mk(0, w, 0, t, h))}`, "Those digits moved one place to the right."], [`${a} and ${D3(mk(w, t, h, 0, 0))}`, "Those digits moved one place to the left."]] as TCand[]), `A 0 written at the end does not change a decimal: ${a} = ${Dp(v, 3)}.`);
};
const eqHund: Gen = (rnd, level) => {
  const r = re(() => { const x = int(rnd, 11, 99); return x % 10 ? x : undefined; });
  return vq(level, `Which decimal is equal to ${r} hundredths?`, Dp(r * 10, 3), [[D3(r), `That is ${r} thousandths.`], [D3(r * 100), `That is ${r} tenths.`], [D3(Math.floor(r / 10) * 100 + (r % 10)), "That puts a 0 inside the number."]], `${r} hundredths is ${DH(r)}, and ${DH(r)} = ${Dp(r * 10, 3)}.`);
};
const eqClaim: Gen = (rnd, level) => {
  const A = who(rnd), t = int(rnd, 1, 9), a = D3(t * 100), b = Dp(t * 100, 2);
  return tq(level, `${A} says ${a} and ${b} are not equal, because ${t * 10} is more than ${t}. Which is true?`, `${a} = ${b}`, [[`${b} > ${a}`, `${t * 10} hundredths are the same as ${t} tenths.`], [`${a} > ${b}`, "Tenths and hundredths can name the same amount."], [`${a} < ${b}`, "More digits do not make a decimal greater."]], `${t} tenths are ${t * 10} hundredths: ${a} = ${b}.`);
};

// ======================= 17.2.1 compare and order decimals (thousandths) =======================
const sgn = (x: number, y: number) => (x > y ? ">" : x < y ? "<" : "=");
/** a decimal with p places (no 0 at the end) */
const decP = (rnd: Rnd, w: number, p: number) => w * 1000 + (p === 1 ? 100 * int(rnd, 1, 9) : p === 2 ? 10 * re(() => { const x = int(rnd, 11, 99); return x % 10 ? x : undefined; }) : re(() => { const x = int(rnd, 101, 999); return x % 10 ? x : undefined; }));
const coTrue: Gen = (rnd, level) => {
  const w = int(rnd, 0, 9), [a, b, c] = re(() => { const a = decP(rnd, w, 2), b = decP(rnd, w, 3), c = decP(rnd, w, 3); return Math.floor(a / 100) === Math.floor(b / 100) && a !== b && c !== a && c !== b ? [a, b, c] : undefined; });
  const s = sgn(a, b), wrong = (x: number, y: number) => (["<", ">", "="] as const).find((o) => o !== sgn(x, y) && o !== "=")!;
  return tq(level, "Which comparison is true?", `${D3(a)} ${s} ${D3(b)}`, shuffled(rnd, [[`${D3(a)} ${s === ">" ? "<" : ">"} ${D3(b)}`, "Compare place by place: the tenths match, so look at the hundredths."], [`${D3(a)} = ${D3(b)}`, "The two decimals are not equal."], [`${D3(a)} ${wrong(a, c)} ${D3(c)}`, `That is false: ${D3(a)} ${sgn(a, c)} ${D3(c)}.`]] as TCand[]), `${D3(a)} = ${Dp(a, 3)}; compare it with ${D3(b)} place by place.`);
};
const four = (rnd: Rnd, w: number) => re(() => { const xs = [decP(rnd, w, 1), decP(rnd, w, 2), decP(rnd, w, 3), decP(rnd, w, 3)]; return new Set(xs).size === 4 && new Set(xs.map((x) => Math.floor(x / 100))).size >= 2 ? shuffled(rnd, xs) : undefined; });
const coMost: Gen = (rnd, level) => {
  const xs = four(rnd, int(rnd, 0, 9)), m = Math.max(...xs);
  return tq(level, "Which decimal is the greatest?", D3(m), xs.filter((x) => x !== m).map((x): TCand => [D3(x), `${D3(x)} < ${D3(m)}: a longer decimal is not always greater.`]), `Compare the tenths first, then the hundredths, then the thousandths: ${D3(m)} is the greatest.`);
};
const coLeast: Gen = (rnd, level) => {
  const xs = four(rnd, int(rnd, 1, 9)), m = Math.min(...xs);
  return tq(level, "Which decimal is the least?", D3(m), xs.filter((x) => x !== m).map((x): TCand => [D3(x), `${D3(x)} > ${D3(m)}: compare the tenths first.`]), `Compare place by place from the tenths: ${D3(m)} is the least.`);
};
const coOrder: Gen = (rnd, level) => {
  const w = int(rnd, 0, 9), xs = re(() => { const xs = [decP(rnd, w, 1), decP(rnd, w, 2), decP(rnd, w, 3)]; return new Set(xs).size === 3 && Math.max(...xs) !== xs[2] ? xs : undefined; });
  const up = [...xs].sort((a, b) => a - b), byLen = [...xs].sort((a, b) => D3(a).length - D3(b).length), L = (l: number[]) => l.map(D3).join(", ");
  const perms = [[0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]].map((p) => p.map((i) => up[i]));
  return tq(level, "Which list is in order from least to greatest?", L(up), [...(L(byLen) !== L(up) ? [[L(byLen), "That puts the shorter decimals first; a longer decimal is not always greater."] as TCand] : []), ...shuffled(rnd, perms).map((l): TCand => [L(l), "Those are not in order."])], `Compare the tenths, then the hundredths, then the thousandths: ${L(up)}.`);
};
const coBox: Gen = (rnd, level) => {
  const [w, t, h, k, k2, d] = re(() => { const w = int(rnd, 0, 9), t = int(rnd, 1, 9), h = int(rnd, 2, 7), k = int(rnd, 1, 8), k2 = int(rnd, 1, 9); if (k2 === k) return undefined; const d = k2 < k ? h : h - 1; return d >= 1 && d <= 6 ? [w, t, h, k, k2, d] : undefined; });
  const b = mk(0, w, t, h, k), box = `${w}.${t}□${k2}`;
  return nq(level, `What is the greatest digit that can go in the box? ${box} < ${D3(b)}`, d, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => x !== d).map((x): Cand => [x, x > d ? `With ${x}, ${w}.${t}${x}${k2} is not less than ${D3(b)}.` : `${x} works, but a greater digit works too.`]), `Try the digits from 9 down: ${w}.${t}${d}${k2} < ${D3(b)}${d + 1 <= 9 ? `, but ${w}.${t}${d + 1}${k2} is not` : ""}.`);
};
const coBetween: Gen = (rnd, level) => {
  const [lo, hi, x] = re(() => { const w = int(rnd, 1, 9), lo = decP(rnd, w, 2), hi = lo + 10 * int(rnd, 3, 8); const x = int(rnd, lo + 1, hi - 1); return x % 10 && hi < (w + 1) * 1000 ? [lo, hi, x] : undefined; });
  return d3q(level, `Which decimal is between ${D3(lo)} and ${D3(hi)}?`, x, [[lo - 5 - 10 * int(rnd, 0, 2), `That is less than ${D3(lo)}.`], [hi + 5 + 10 * int(rnd, 0, 2), `That is greater than ${D3(hi)}.`], [Math.floor(lo / 1000) * 1000 + (x % 100), "That is less than both: look at the tenths."], [hi + 100, `That is greater than ${D3(hi)}.`]], `${D3(lo)} = ${Dp(lo, 3)} and ${D3(hi)} = ${Dp(hi, 3)}: ${D3(x)} is between them.`);
};

// ======================= 17.3.1 add decimals using blocks (hundredths) =======================
const nonTen = (rnd: Rnd, lo: number, hi: number) => re(() => { const x = int(rnd, lo, hi); return x % 10 ? x : undefined; });
const abOne: Gen = (rnd, level) => {
  const [a, b] = re(() => { const a = nonTen(rnd, 11, 69), b = nonTen(rnd, 11, 69); return a + b < 100 && (a % 10) + (b % 10) < 10 && a !== b ? [a, b] : undefined; }), s = a + b;
  return dhq(level, `The blue part shows ${DH(a)} and the orange part shows ${DH(b)}. What is ${DH(a)} + ${DH(b)}?`, s, [[s + 10, "That is one strip of 10 too many."], [s - 1, "That is one small square too few."], [100 - s, "That counts the white part."], [s + 1, "That is one small square too many."]], `Count all the shaded small squares: ${s} hundredths, ${DH(s)}.`, { pic: grid([a], { k2: [b] }) });
};
const abTenths: Gen = (rnd, level) => {
  const [a, b] = re(() => { const a = int(rnd, 3, 9), b = int(rnd, 3, 9); return a + b > 10 ? [a, b] : undefined; }), s = a + b;
  return dhq(level, `Each square is one whole. What is ${DH(10 * a)} + ${DH(10 * b)}?`, 10 * s, [[s, `That writes ${s} tenths as ${s} hundredths.`], [10 * (s - 10), "That leaves out the whole square."], [10 * s + 10, "That is one strip too many."], [10 * s - 10, "That is one strip too few."]], `${a} tenths and ${b} tenths are ${s} tenths: 1 whole and ${s - 10} tenths, ${DH(10 * s)}.`, { pic: grid([a, 0], { n: 10, k2: [10 - a, s - 10] }) });
};
const abPast: Gen = (rnd, level) => {
  const [a, b] = re(() => { const a = nonTen(rnd, 41, 89), b = nonTen(rnd, 31, 89); return a + b > 100 && a + b < 200 && (a % 10) + (b % 10) >= 10 && (a + b) % 10 ? [a, b] : undefined; }), s = a + b;
  return dhq(level, `Each square is one whole. What is ${DH(a)} + ${DH(b)}?`, s, [[s - 100, "That leaves out the whole square."], [s - 10, "That forgets the tenth made from 10 hundredths."], [s + 10, "That is one strip too many."], [200 - s, "That counts the white parts."]], `${a} hundredths and ${b} hundredths are ${s} hundredths: 1 whole and ${s - 100} hundredths, ${DH(s)}.`, { pic: grid([a, 0], { k2: [100 - a, s - 100] }) });
};
const abPick: Gen = (rnd, level) => {
  const [a, b] = re(() => { const a = nonTen(rnd, 12, 49), b = nonTen(rnd, 21, 49), ra = (a % 10) * 10 + Math.floor(a / 10), rb = (b % 10) * 10 + Math.floor(b / 10); return a + b + 10 < 100 && ra !== a && rb !== b && ra + b < 100 && a + rb < 100 && a !== b ? [a, b] : undefined; });
  const ra = (a % 10) * 10 + Math.floor(a / 10), rb = (b % 10) * 10 + Math.floor(b / 10);
  const o = (x: number, y: number, why: string, ok = false): Opt => ({ label: `${x} blue + ${y} orange`, pic: grid([x], { k2: [y] }), ok, why });
  return pickOne(rnd, level, `Which model shows ${DH(a)} + ${DH(b)}?`, uniq([o(a, b, `${DH(a)} is ${a} small squares, and ${DH(b)} is ${b} more.`, true), o(a, rb, `The orange part shows ${DH(rb)}: the digits are swapped.`), o(ra, b, `The blue part shows ${DH(ra)}: the digits are swapped.`), o(a, b - 10, `The orange part shows ${DH(b - 10)}: one strip too few.`), o(a, b + 10, `The orange part shows ${DH(b + 10)}: one strip too many.`)]));
};
const abWhole: Gen = (rnd, level) => {
  const [r, b] = re(() => { const r = nonTen(rnd, 21, 69), b = nonTen(rnd, 51, 98); return r + b > 100 && (r % 10) + (b % 10) >= 10 && (r + b) % 10 ? [r, b] : undefined; }), a = 100 + r, s = a + b;
  return dhq(level, `Each square is one whole. What is ${DH(a)} + ${DH(b)}?`, s, [[s - 100, "That leaves out one whole square."], [s - 10, "That forgets the tenth made from 10 hundredths."], [s + 10, "That is one strip too many."], [s + 100, "That counts one whole too many."]], `${DH(a)} and ${DH(b)}: 1 whole, then ${r} and ${b} hundredths make ${r + b} hundredths, ${DH(r + b)}. In all ${DH(s)}.`, { pic: grid([100, r, 0], { k2: [0, 100 - r, s - 200] }) });
};
const abMissing: Gen = (rnd, level) => {
  const a = nonTen(rnd, 21, 79), T = 100 + 10 * int(rnd, 1, 9), d = T - a;
  return dhq(level, `The blue part shows ${DH(a)}. How much must be shaded in orange to make ${DH(T)} in all?`, d, [[100 - a, `That only fills the first square; ${DH(T)} is more than 1.`], [T + a, "That adds; find the part that is missing."], [d + 10, "That is one strip too many."], [d - 10, "That is one strip too few."]], `From ${DH(a)} to 1 is ${DH(100 - a)}, and from 1 to ${DH(T)} is ${DH(T - 100)}: ${DH(d)} in all.`, { pic: grid([a, 0]) });
};

// ======================= 17.3.2 subtract decimals using blocks =======================
/** naive subtraction: the smaller digit taken from the larger in each place (hundredths) */
const naive = (a: number, b: number) => { let r = 0, p = 1; for (let i = 0; i < 5; i++) { const x = Math.floor(a / p) % 10, y = Math.floor(b / p) % 10; r += Math.abs(x - y) * p; p *= 10; } return r; };
const sbOne: Gen = (rnd, level) => {
  const [a, b] = re(() => { const a = nonTen(rnd, 41, 99), b = nonTen(rnd, 11, a - 11); return a % 10 > b % 10 ? [a, b] : undefined; }), d = a - b;
  return dhq(level, `The model shows ${DH(a)}, and ${DH(b)} is crossed out. What is ${DH(a)} − ${DH(b)}?`, d, [[a + b, "That adds; take the crossed-out part away."], [d + 10, "That is one strip too many."], [d - 1, "That is one small square too few."], [100 - a, "That counts the white part."]], `Count the shaded small squares that are not crossed out: ${d} hundredths, ${DH(d)}.`, { pic: grid([a], { x: [b] }) });
};
const sbTenths: Gen = (rnd, level) => {
  const [a, b] = re(() => { const a = int(rnd, 1, 7), b = int(rnd, a + 1, 9); return [a, b]; }), A = 10 + a, d = A - b;
  return dhq(level, `Each square is one whole. What is ${DH(10 * A)} − ${DH(10 * b)}?`, 10 * d, [[10 * naive(A, b), "That takes the smaller digit from the larger."], [d, `That writes ${d} tenths as ${d} hundredths.`], [10 * (A + b), "That adds; take the crossed-out part away."], [10 * d + 10, "That is one strip too many."]], `Take ${a} tenths from the second square and ${b - a} from the whole: ${A} tenths minus ${b} tenths is ${d} tenths, ${DH(10 * d)}.`, { pic: grid([10, a], { n: 10, x: [b - a, a] }) });
};
const sbRegroup: Gen = (rnd, level) => {
  const [a, b] = re(() => { const a = nonTen(rnd, 52, 98), b = nonTen(rnd, 13, a - 11); return a % 10 < b % 10 ? [a, b] : undefined; }), d = a - b;
  return dhq(level, `The model shows ${DH(a)}, and ${DH(b)} is crossed out. What is ${DH(a)} − ${DH(b)}?`, d, [[naive(a, b), "That takes the smaller digit from the larger."], [d + 10, "That forgets that a tenth was broken into 10 hundredths."], [d - 1, "That is one small square too few."], [a + b, "That adds; take the crossed-out part away."]], `There are too few hundredths, so break a tenth into 10 hundredths: ${a} − ${b} = ${d} hundredths, ${DH(d)}.`, { pic: grid([a], { x: [b] }) });
};
const sbWhole: Gen = (rnd, level) => {
  const W = int(rnd, 2, 3), b = nonTen(rnd, 12, 89), A = 100 * W, d = A - b;
  return dhq(level, `Each square is one whole. What is ${W} − ${DH(b)}?`, d, [[A + b, "That adds; take the crossed-out part away."], [d + 100, "That forgets the whole that was opened."], [d - 100, "That crosses out one whole too many."], [d + 10, "That is one strip too many."]], `Open one whole into 100 hundredths and take ${b} away: ${100 - b} hundredths are left with ${W - 1} ${W - 1 === 1 ? "whole" : "wholes"}, ${DH(d)}.`, { pic: grid(Array(W).fill(100), { x: [...Array(W - 1).fill(0), b] }) });
};
const sbAcross: Gen = (rnd, level) => {
  const [r, b] = re(() => { const r = nonTen(rnd, 21, 69), b = nonTen(rnd, r + 11, 95); return b % 10 !== r % 10 && naive(100 + r, b) !== 100 + r - b ? [r, b] : undefined; }), A = 100 + r, d = A - b;
  return dhq(level, `Each square is one whole. What is ${DH(A)} − ${DH(b)}?`, d, [[naive(A, b), "That takes the smaller digit from the larger."], [d + 100, "That leaves the opened whole in."], [d + 10, "That is one strip too many."], [A + b, "That adds; take the crossed-out part away."]], `Cross out the ${r} hundredths of the second square, then ${b - r} more from the whole: ${DH(d)} is left.`, { pic: grid([100, r], { x: [b - r, r] }) });
};
const sbAB: Gen = (rnd, level) => {
  const [a, b] = re(() => { const a = nonTen(rnd, 41, 98), b = nonTen(rnd, 12, a - 12); return a % 10 < b % 10 ? [a, b] : undefined; }), d = a - b;
  return dhq(level, "Model A and model B show two decimals. What is A − B?", d, [[naive(a, b), "That takes the smaller digit from the larger."], [a + b, "That adds the two models."], [d + 10, "That forgets that a tenth was broken into 10 hundredths."], [100 - a, "That counts the white part of A."]], `A shows ${DH(a)} and B shows ${DH(b)}: ${a} − ${b} = ${d} hundredths, ${DH(d)}.`, { pic: grid([a, b], { labs: ["A", "B"] }) });
};

// ======================= 17.3.3 add and subtract decimals (no models; in hundredths) =======================
const asAdd: Gen = (rnd, level) => {
  const a = 100 * int(rnd, 2, 9) + nonTen(rnd, 11, 89), b = 10 * re(() => { const x = int(rnd, 11, 89); return x % 10 && (a % 100) + (x % 10) * 10 < 100 ? x : undefined; }), s = a + b;
  return dhq(level, `What is ${DH(a)} + ${DH(b)}?`, s, [[a + b / 10, "That lines up the last digits; line up the points."], [s - 100, "That is one whole too few."], [s + 10, "That is one tenth too many."], [s - 1, "That is one hundredth too few."]], `Line up the points: ${DH(b)} = ${(b / 100).toFixed(2)}, so add hundredths, tenths, then ones: ${DH(s)}.`);
};
const asSub: Gen = (rnd, level) => {
  const [a, b] = re(() => { const a = 10 * int(rnd, 31, 99), b = nonTen(rnd, 111, a - 50); return b % 10 && a - b > 0 ? [a, b] : undefined; }), d = a - b;
  return dhq(level, `What is ${DH(a)} − ${DH(b)}?`, d, [[naive(a, b), "That takes the smaller digit from the larger."], [a + b, "That adds."], [d + 10, "That forgets a regrouped tenth."], [d + 100, "That is one whole too many."]], `Write ${DH(a)} as ${(a / 100).toFixed(2)}, line up the points and regroup: ${DH(d)}.`);
};
const asAdd2: Gen = (rnd, level) => {
  const [a, b] = re(() => { const a = 100 * int(rnd, 10, 29) + nonTen(rnd, 11, 89), b = 10 * int(rnd, 11, 99); return b % 100 && (a % 100) + (b % 100) >= 100 && Math.floor(b / 100) > 0 && (a % 100) + (b % 10) !== 0 ? [a, b] : undefined; }), s = a + b;
  return dhq(level, `What is ${DH(a)} + ${DH(b)}?`, s, [[a + b / 10, "That lines up the last digits; line up the points."], [s - 100, "That forgets the whole made from 10 tenths."], [s + 10, "That is one tenth too many."], [s + 100, "That is one whole too many."]], `Line up the points; 10 tenths make 1 whole: ${DH(s)}.`);
};
const asZeros: Gen = (rnd, level) => {
  const W = int(rnd, 11, 30), b = re(() => { const x = 100 * int(rnd, 2, 9) + nonTen(rnd, 11, 89); return x < 100 * W ? x : undefined; }), a = 100 * W, d = a - b;
  return dhq(level, `What is ${W} − ${DH(b)}?`, d, [[naive(a, b), "That takes the smaller digit from the larger."], [d + 100, "That forgets the whole that was regrouped."], [a + b, "That adds."], [d + 10, "That is one tenth too many."]], `Write ${W} as ${W}.00, then regroup across the zeros: ${DH(d)}.`);
};
const asMissing: Gen = (rnd, level) => {
  const b = 100 * int(rnd, 1, 6) + nonTen(rnd, 11, 89), T = 10 * re(() => { const x = int(rnd, 51, 129); return x % 10 && 10 * x > b + 100 ? x : undefined; }), d = T - b;
  return dhq(level, `___ + ${DH(b)} = ${DH(T)}. What number goes in the blank?`, d, [[T + b, "That adds; take the part you know away from the sum."], [naive(T, b), "That takes the smaller digit from the larger."], [d + 10, "That is one tenth too many."], [d + 100, "That is one whole too many."]], `${DH(T)} − ${DH(b)} = ${DH(d)}; check: ${DH(d)} + ${DH(b)} = ${DH(T)}.`);
};
const asTwo: Gen = (rnd, level) => {
  const [a, b, c] = re(() => { const a = 10 * int(rnd, 41, 99), b = 100 * int(rnd, 1, 3) + nonTen(rnd, 11, 89), c = 10 * int(rnd, 11, 39); return a - b > 0 && c % 100 && a - b - c > 0 ? [a, b, c] : undefined; }), r = a - b + c;
  return dhq(level, `What is ${DH(a)} − ${DH(b)} + ${DH(c)}?`, r, [[a - b - c, `That takes ${DH(b)} and ${DH(c)} away; add ${DH(c)}.`], [a - (b + c) > 0 ? a - (b + c) : r + 100, "That adds the last two first; work from left to right."], [r + 10, "That is one tenth too many."], [r - 100, "That is one whole too few."]], `From left to right: ${DH(a)} − ${DH(b)} = ${DH(a - b)}, and ${DH(a - b)} + ${DH(c)} = ${DH(r)}.`);
};

// ======================= 17.4.1 estimate products of whole numbers and decimals =======================
/** a decimal (hundredths) that rounds one clear way: its hundredths and tenths never make exactly a half */
const roundD = (h: number) => Math.round(h / 100);
const clearD = (rnd: Rnd, lo: number, hi: number, p: 1 | 2) => re(() => { const x = p === 1 ? 10 * int(rnd, lo * 10 + 1, hi * 10 - 1) : int(rnd, lo * 100 + 1, hi * 100 - 1); return x % 100 !== 50 && x % 100 && (p === 1 || x % 10) ? x : undefined; });
const other = (h: number) => (roundD(h) * 100 > h ? Math.floor(h / 100) : Math.ceil(h / 100));
const esRound: Gen = (rnd, level) => {
  const m = int(rnd, 3, 9), d = clearD(rnd, 2, 9, 2), r = roundD(d), e = m * r;
  return nq(level, `Round ${DH(d)} to the nearest whole number to estimate ${m} ${X} ${DH(d)}. What is the estimate?`, e, [[m * other(d), `That rounds ${DH(d)} to ${other(d)}; it is nearer to ${r}.`], [m + r, "That adds; multiply."], [m * (r + 1), `That uses ${r + 1}.`], [m * (r - 1), `That uses ${r - 1}.`]], `${DH(d)} is about ${r}, and ${m} ${X} ${r} = ${e}.`);
};
const esAbout: Gen = (rnd, level) => {
  const m = int(rnd, 4, 9), d = clearD(rnd, 3, 12, 1), r = roundD(d), e = m * r;
  return nq(level, `About how much is ${DH(d)} ${X} ${m}? Round the decimal to the nearest whole number.`, e, [[m * other(d), `${DH(d)} is nearer to ${r} than to ${other(d)}.`], [m + r, "That adds; multiply."], [e + m, `That uses ${r + 1}.`], [e - m, `That uses ${r - 1}.`]], `${DH(d)} is about ${r}: ${r} ${X} ${m} = ${e}.`);
};
const esBoth: Gen = (rnd, level) => {
  const n = re(() => { const x = int(rnd, 12, 89); return x % 10 && x % 10 !== 5 ? x : undefined; }), d = clearD(rnd, 2, 9, 1), t = Math.round(n / 10) * 10, r = roundD(d), e = t * r;
  const tOther = Math.round(n / 10) * 10 > n ? t - 10 : t + 10;
  return nq(level, `Round ${n} to the nearest ten and ${DH(d)} to the nearest whole number. About how much is ${n} ${X} ${DH(d)}?`, e, [[tOther * r, `${n} is nearer to ${t} than to ${tOther}.`], [t * other(d), `${DH(d)} is nearer to ${r} than to ${other(d)}.`], [n * r, `That rounds only ${DH(d)}; round ${n} too.`], [t + r, "That adds; multiply."]], `${n} is about ${t} and ${DH(d)} is about ${r}: ${t} ${X} ${r} = ${e}.`);
};
const ITEMS = ["notebook", "pen", "sandwich", "book", "cap", "ball", "kite", "puzzle", "mug", "lantern"];
const esMoney: Gen = (rnd, level) => {
  const A = who(rnd), x = pick(rnd, ITEMS), m = int(rnd, 4, 9), p = clearD(rnd, 2, 12, 2), r = roundD(p), e = m * r;
  return nq(level, `${A} buys ${m} ${pl(x)} at ${$(p)} each. Round the price to the nearest dollar. About how many dollars does ${A} spend?`, e, [[m * other(p), `The price is nearer to $${r} than to $${other(p)}.`], [m + r, "That adds; multiply."], [r, `That is the cost of one ${x}.`], [e + m, `That uses $${r + 1}.`]], `The price is about $${r}: ${m} ${X} $${r} = $${e}.`);
};
const esWhy: Gen = (rnd, level) => {
  const m = int(rnd, 3, 9), d = clearD(rnd, 2, 9, 1), r = roundD(d), up = r * 100 > d, e = m * r;
  const L = (s: string, w: string) => `${s}: ${DH(d)} was rounded ${w}`;
  return tq(level, `The estimate of ${m} ${X} ${DH(d)} is ${m} ${X} ${r} = ${e}. Is the exact product greater or less than ${e}?`, L(up ? "Less" : "Greater", up ? "up" : "down"), shuffled(rnd, [[L(up ? "Greater" : "Less", up ? "up" : "down"), up ? "Rounding a factor up makes the estimate too big." : "Rounding a factor down makes the estimate too small."], [L(up ? "Greater" : "Less", up ? "down" : "up"), `${DH(d)} is ${up ? "less" : "more"} than ${r}, so it was rounded ${up ? "up" : "down"}.`], [L(up ? "Less" : "Greater", up ? "down" : "up"), `${DH(d)} is ${up ? "less" : "more"} than ${r}, so it was rounded ${up ? "up" : "down"}.`]] as TCand[]), `${DH(d)} is ${up ? "less" : "more"} than ${r}, so the exact product is ${up ? "less" : "greater"} than ${e}.`);
};
const esTwo: Gen = (rnd, level) => {
  const A = who(rnd), [x, y] = shuffled(rnd, ITEMS), m = int(rnd, 2, 6), n = int(rnd, 2, 6), p = clearD(rnd, 4, 12, 2), q = clearD(rnd, 1, 4, 2), rp = roundD(p), rq = roundD(q), e = m * rp + n * rq;
  return nq(level, `${A} buys ${m} ${pl(x)} at ${$(p)} each and ${n} ${pl(y)} at ${$(q)} each. Round each price to the nearest dollar. About how many dollars does ${A} spend?`, e, [[m * rp, `That leaves out the ${pl(y)}.`], [m * other(p) + n * rq, `${$(p)} is nearer to $${rp}.`], [rp + rq, "That adds one of each; multiply first."], [(m + n) * rp, `The ${pl(y)} cost about $${rq} each.`]], `${m} ${X} $${rp} = $${m * rp} and ${n} ${X} $${rq} = $${n * rq}: about $${e}.`);
};

// ======================= 17.5.1 least common denominator =======================
const topOf = (rnd: Rnd, n: number) => re(() => { const a = int(rnd, 1, n - 1); return gcd(a, n) === 1 ? a : undefined; });
const ldQ = (level: Level, a: number, m: number, b: number, n: number) => {
  const L = lcm(m, n);
  return nq(level, `What is the least common denominator of ${fr(a, m)} and ${fr(b, n)}?`, L, [[m * n, `${m * n} is a common denominator, but not the least one.`], [m + n, "That adds the bottom numbers."], [Math.max(m, n), `${m} and ${n} do not both divide ${Math.max(m, n)}.`], [2 * L, `${2 * L} is a common denominator, but not the least one.`]], `List the multiples of ${Math.max(m, n)} until ${Math.min(m, n)} divides one: ${L}.`);
};
const ldMult: Gen = (rnd, level) => { const m = int(rnd, 2, 6), n = m * int(rnd, 2, 4); return ldQ(level, topOf(rnd, m), m, topOf(rnd, n), n); };
const ldCop: Gen = (rnd, level) => { const [m, n] = re(() => { const m = int(rnd, 2, 7), n = int(rnd, m + 1, 9); return gcd(m, n) === 1 ? [m, n] : undefined; }); return ldQ(level, topOf(rnd, m), m, topOf(rnd, n), n); };
const SHARE = [[4, 6], [6, 8], [6, 9], [4, 10], [8, 12], [9, 12], [6, 10], [10, 12], [8, 10], [6, 15], [10, 15], [12, 18], [9, 15]];
const ldShare: Gen = (rnd, level) => { const [m, n] = pick(rnd, SHARE); return ldQ(level, topOf(rnd, m), m, topOf(rnd, n), n); };
const ldRename: Gen = (rnd, level) => {
  const [m, n] = pick(rnd, SHARE.filter(([m, n]) => lcm(m, n) <= 36)), a = topOf(rnd, m), b = topOf(rnd, n), L = lcm(m, n), P = (x: string, y: string) => `${x} and ${y}`;
  return tq(level, `Rename ${fr(a, m)} and ${fr(b, n)} with their least common denominator.`, P(fr((a * L) / m, L), fr((b * L) / n, L)), shuffled(rnd, [[P(fr(a, L), fr(b, L)), "That changes the bottom numbers but not the top numbers."], [P(fr(a * n, m * n), fr(b * m, m * n)), `${m * n} is a common denominator, but not the least one.`], [P(fr((a * L) / m, L), fr(b, L)), `Multiply the top of ${fr(b, n)} too.`]] as TCand[]), `The least common denominator is ${L}: ${fr(a, m)} = ${fr((a * L) / m, L)} and ${fr(b, n)} = ${fr((b * L) / n, L)}.`);
};
const TRIO = [[2, 3, 4], [2, 3, 6], [2, 4, 6], [3, 4, 6], [2, 5, 10], [2, 3, 8], [3, 4, 8], [2, 4, 5], [2, 6, 9], [3, 6, 8], [4, 6, 8], [2, 3, 9], [3, 4, 12], [4, 5, 10], [2, 6, 8]];
const ldThree: Gen = (rnd, level) => {
  const [m, n, p] = pick(rnd, TRIO), L = lcm(lcm(m, n), p), [a, b, c] = [topOf(rnd, m), topOf(rnd, n), topOf(rnd, p)];
  return nq(level, `What is the least common denominator of ${fr(a, m)}, ${fr(b, n)} and ${fr(c, p)}?`, L, [[m * n * p, `${m * n * p} is a common denominator, but not the least one.`], [m + n + p, "That adds the bottom numbers."], [p, `${m} and ${n} do not both divide ${p}.`], [lcm(m, n) !== L ? lcm(m, n) : 2 * L, lcm(m, n) !== L ? `${lcm(m, n)} works for ${fr(a, m)} and ${fr(b, n)}, but not for ${fr(c, p)}.` : `${2 * L} is a common denominator, but not the least one.`]], `List the multiples of ${p} until ${m} and ${n} both divide one: ${L}.`);
};
const ldWhich: Gen = (rnd, level) => {
  const T = pick(rnd, [12, 18, 20, 24, 30]), all: [number, number][] = [];
  for (let m = 2; m <= 12; m++) for (let n = m + 1; n <= 15; n++) all.push([m, n]);
  const right = pick(rnd, all.filter(([m, n]) => lcm(m, n) === T && m !== 1));
  const trap = all.filter(([m, n]) => m * n === T && lcm(m, n) < T), rest = shuffled(rnd, all.filter(([m, n]) => lcm(m, n) !== T && Math.abs(lcm(m, n) - T) <= 12 && lcm(m, n) <= 36));
  const P = ([m, n]: [number, number]) => `${fr(topOf(rnd, m), m)} and ${fr(topOf(rnd, n), n)}`;
  const w = [...(trap.length ? [pick(rnd, trap)] : []), ...rest].slice(0, 4).map((p): TCand => [P(p), `Their least common denominator is ${lcm(p[0], p[1])}${p[0] * p[1] === T ? `, not ${T}: ${p[0]} ${X} ${p[1]} is ${T}, but a smaller common multiple works` : ""}.`]);
  return tq(level, `Which pair of fractions has a least common denominator of ${T}?`, P(right), w, `${right[0]} and ${right[1]} both divide ${T}, and no smaller number.`);
};

// ======================= 17.6.1 add fractions with unlike denominators using models =======================
/** pairs [m, n] whose least common denominator is at most 12; `both`: neither bottom number is the common one */
const MP = (() => { const l: [number, number][] = []; for (let m = 2; m <= 6; m++) for (let n = m + 1; n <= 12; n++) if (lcm(m, n) <= 12) l.push([m, n]); return l; })();
const mpair = (rnd: Rnd, f: (m: number, n: number, L: number) => boolean, sum: (s: number, L: number) => boolean) => re(() => {
  const [m, n] = pick(rnd, MP), L = lcm(m, n); if (!f(m, n, L)) return undefined;
  const a = topOf(rnd, m), b = topOf(rnd, n), s = (a * L) / m + (b * L) / n; return sum(s, L) ? [a, m, b, n, L, s] : undefined;
});
const addBars = (a: number, m: number, b: number, n: number, L: number) => bars([{ n: m, k: a }, { n, k: 0, k2: b }, { n: L, k: (a * L) / m, k2: (b * L) / n }]);
const amWhy = (a: number, m: number, b: number, n: number, L: number) => `In ${FN[L][1]}: ${fr(a, m)} = ${fr((a * L) / m, L)} and ${fr(b, n)} = ${fr((b * L) / n, L)}, so the sum is ${fr((a * L) / m + (b * L) / n, L)}.`;
const amSlips = (a: number, m: number, b: number, n: number, L: number, s: number): TCand[] => [[fr(a + b, m + n), "That adds the top numbers and the bottom numbers."], [fr(a + b, L), "That adds the top numbers without renaming them."], [fr(s + 1, L), "That is one part too many."], [fr(s - 1, L), "That is one part too few."]];
const amMult: Gen = (rnd, level) => {
  const [a, m, b, n, L, s] = mpair(rnd, (_m, n, L) => L === n, (s, L) => s < L);
  return vq(level, `What is ${fr(a, m)} + ${fr(b, n)}? The last strip shows both in ${FN[L][1]}.`, fr(s, L), amSlips(a, m, b, n, L, s), amWhy(a, m, b, n, L), { pic: addBars(a, m, b, n, L) });
};
const amPick: Gen = (rnd, level) => {
  const [a, m, b, n, L] = mpair(rnd, (_m, n, L) => L > n, (s, L) => s < L - 1), A = (a * L) / m, B = (b * L) / n;
  const o = (x: number, y: number, why: string, ok = false): Opt => ({ label: `${x} blue + ${y} orange`, pic: bars([{ n: L, k: x, k2: y }]), ok, why });
  return pickOne(rnd, level, `Which strip shows ${fr(a, m)} + ${fr(b, n)} in ${FN[L][1]}?`, [o(A, B, `${fr(a, m)} = ${fr(A, L)} and ${fr(b, n)} = ${fr(B, L)}.`, true), o(a, b, `It shows ${fr(a, L)} + ${fr(b, L)}: the top numbers were not renamed.`), o(A, b, `It shows ${fr(A, L)} + ${fr(b, L)}: ${fr(b, n)} was not renamed.`), o(a, B, `It shows ${fr(a, L)} + ${fr(B, L)}: ${fr(a, m)} was not renamed.`)]);
};
const amBoth: Gen = (rnd, level) => {
  const [a, m, b, n, L, s] = mpair(rnd, (m, n, L) => L === m * n, (s, L) => s < L);
  return vq(level, `What is ${fr(a, m)} + ${fr(b, n)}? The last strip shows both in ${FN[L][1]}.`, fr(s, L), amSlips(a, m, b, n, L, s), amWhy(a, m, b, n, L), { pic: addBars(a, m, b, n, L) });
};
const amCount: Gen = (rnd, level) => {
  const [a, m, b, n, L, s] = mpair(rnd, (_m, n, L) => L > n, (s, L) => s < L);
  return nq(level, `The last strip shows ${fr(a, m)} + ${fr(b, n)} in ${FN[L][1]}. How many ${FN[L][1]} are shaded in all?`, s, [[a + b, "That adds the top numbers without renaming them."], [s + 1, "That is one part too many."], [s - 1, "That is one part too few."], [L - s, "That counts the white parts."]], amWhy(a, m, b, n, L), { pic: addBars(a, m, b, n, L) });
};
const amPast: Gen = (rnd, level) => {
  const [a, m, b, n, L, s] = mpair(rnd, (_m, n, L) => L > n, (s, L) => s > L && s < 2 * L), A = (a * L) / m;
  return vq(level, `What is ${fr(a, m)} + ${fr(b, n)}? Write it as a mixed number in ${FN[L][1]}.`, mxn(s, L), [[fr(a + b, m + n), "That adds the top numbers and the bottom numbers."], [mxn(s + 1, L), "That is one part too many."], [mxn(s - 1, L), "That is one part too few."], [fr(s - L, L), "That leaves out the whole strip."]], `${amWhy(a, m, b, n, L)} ${fr(s, L)} is 1 whole and ${fr(s - L, L)}.`, { pic: bars([{ n: m, k: a }, { n, k: 0, k2: b }, { n: L, k: A, k2: L - A }, { n: L, k: 0, k2: s - L }]) });
};
const amWhich: Gen = (rnd, level) => {
  const [a, m, b, n, L, s] = mpair(rnd, () => true, (s, L) => s < L), E = (r: string) => `${fr(a, m)} + ${fr(b, n)} = ${r}`;
  return tq(level, "Which addition does the model show?", E(fr(s, L)), shuffled(rnd, [[E(fr(a + b, m + n)), "Adding the bottom numbers is not how fractions add."], [E(fr(a + b, L)), "The top numbers must be renamed too."], [E(fr(s + 1, L)), "That is one part too many."]] as TCand[]), amWhy(a, m, b, n, L), { pic: addBars(a, m, b, n, L) });
};

// ======================= 17.6.2 add fractions with unlike denominators (simplest form) =======================
/** two fractions in simplest form with different bottom numbers */
const fpair = (rnd: Rnd, kind: "mult" | "cop" | "share", sum: (s: number, L: number) => boolean) => re(() => {
  let m: number, n: number;
  if (kind === "mult") { m = int(rnd, 2, 6); n = m * int(rnd, 2, 3); } else if (kind === "cop") { m = int(rnd, 2, 7); n = int(rnd, m + 1, 9); if (gcd(m, n) !== 1) return undefined; } else [m, n] = pick(rnd, SHARE);
  const a = topOf(rnd, m), b = topOf(rnd, n), L = lcm(m, n), s = (a * L) / m + (b * L) / n; return sum(s, L) ? [a, m, b, n, L, s] : undefined;
});
const afWhy = (a: number, m: number, b: number, n: number, L: number, s: number) => `${fr(a, m)} + ${fr(b, n)} = ${fr((a * L) / m, L)} + ${fr((b * L) / n, L)} = ${fr(s, L)}${fs(s, L) !== fr(s, L) && s < L ? `, which is ${fs(s, L)}` : s >= L && mx(s, L) !== fr(s, L) ? `, which is ${mx(s, L)}` : ""}.`;
const afQ = (level: Level, a: number, m: number, b: number, n: number, L: number, s: number, q?: string) => vq(level, q ?? `What is ${fr(a, m)} + ${fr(b, n)}? Write it in simplest form.`, fs(s, L), [[fs(a + b, m + n), "That adds the top numbers and the bottom numbers."], [fs(a + b, L), "That changes the bottom numbers but not the top numbers."], [fs((a * L) / m + b, L), `${fr(b, n)} was not renamed.`], [fs(s + 1, L), "That is one part too many."], [fs(L - s, L), "That is the part that is left."]], afWhy(a, m, b, n, L, s));
const afMult: Gen = (rnd, level) => { const [a, m, b, n, L, s] = fpair(rnd, "mult", (s, L) => s < L); return afQ(level, a, m, b, n, L, s); };
const afCop: Gen = (rnd, level) => { const [a, m, b, n, L, s] = fpair(rnd, "cop", (s, L) => s < L); return afQ(level, a, m, b, n, L, s); };
const afShare: Gen = (rnd, level) => { const [a, m, b, n, L, s] = fpair(rnd, "share", (s, L) => s < L); return afQ(level, a, m, b, n, L, s); };
const afMixed: Gen = (rnd, level) => {
  const [a, m, b, n, L, s] = fpair(rnd, pick(rnd, ["cop", "share"]), (s, L) => s < L), w1 = int(rnd, 1, 5), w2 = int(rnd, 1, 4), W = w1 + w2, M = (w: number, f: string) => `${w} ${f}`;
  return vq(level, `What is ${M(w1, fr(a, m))} + ${M(w2, fr(b, n))}? Write it in simplest form.`, M(W, fs(s, L)), [[M(W, fs(a + b, m + n)), "That adds the top numbers and the bottom numbers."], [M(W, fs(a + b, L)), "That changes the bottom numbers but not the top numbers."], [fs(s, L), "That leaves out the whole numbers."], [M(W + 1, fs(s, L)), "That is one whole too many."]], `Add the wholes: ${W}. Add the fractions: ${afWhy(a, m, b, n, L, s).replace(/\.$/, "")}. In all ${M(W, fs(s, L))}.`);
};
const afPast: Gen = (rnd, level) => {
  const [a, m, b, n, L, s] = fpair(rnd, pick(rnd, ["cop", "share"]), (s, L) => s > L && (s - L) > 0);
  return vq(level, `What is ${fr(a, m)} + ${fr(b, n)}? Write it as a mixed number in simplest form.`, mx(s, L), [[fs(a + b, m + n), "That adds the top numbers and the bottom numbers."], [fs(s - L, L), "That leaves out the whole."], [mx(s + L, L), "That counts one whole too many."], [mx(s + 1, L), "That is one part too many."]], afWhy(a, m, b, n, L, s));
};
const STORY = [["reads", "book"], ["paints", "fence"], ["plants", "garden"], ["cleans", "yard"], ["finishes", "puzzle"]];
const afStory: Gen = (rnd, level) => {
  const [a, m, b, n, L, s] = fpair(rnd, pick(rnd, ["cop", "share", "mult"]), (s, L) => s < L), A = who(rnd), [v, t] = pick(rnd, STORY);
  return afQ(level, a, m, b, n, L, s, `${A} ${v} ${fr(a, m)} of a ${t} on Monday and ${fr(b, n)} of it on Tuesday. What fraction of the ${t} is done? Write it in simplest form.`);
};

// ======================= 17.7.1 subtract fractions with unlike denominators using models =======================
const subBars = (a: number, m: number, b: number, n: number, L: number) => bars([{ n: m, k: a }, { n, k: b }, { n: L, k: (a * L) / m, x: (b * L) / n }]);
const smWhy = (a: number, m: number, b: number, n: number, L: number) => `In ${FN[L][1]}: ${fr(a, m)} = ${fr((a * L) / m, L)} and ${fr(b, n)} = ${fr((b * L) / n, L)}, so ${fr((a * L) / m - (b * L) / n, L)} is left.`;
/** a/m − b/n with a/m > b/n */
const spair = (rnd: Rnd, f: (m: number, n: number, L: number) => boolean) => re(() => {
  const [p, q] = pick(rnd, MP), [m, n] = rnd() < 0.5 ? [p, q] : [q, p], L = lcm(m, n); if (!f(m, n, L)) return undefined;
  const a = topOf(rnd, m), b = topOf(rnd, n), d = (a * L) / m - (b * L) / n; return d > 0 ? [a, m, b, n, L, d] : undefined;
});
const smSlips = (a: number, m: number, b: number, n: number, L: number, d: number): TCand[] => [[fr(Math.abs(a - b), Math.abs(m - n)), "That subtracts the top numbers and the bottom numbers."], [fr(Math.abs(a - b), L), "That subtracts the top numbers without renaming them."], [fr(d + 1, L), "That is one part too many."], [fr((b * L) / n, L), "That is the part crossed out."], [fr(d - 1, L), "That is one part too few."], [fr(d + 2, L), "That is two parts too many."], [fr((a * L) / m, L), "That leaves the crossed-out part in."], [fr(a + b, m + n), "That adds the top numbers and the bottom numbers."]];
const smMult: Gen = (rnd, level) => {
  const [a, m, b, n, L, d] = spair(rnd, (m, n, L) => L === Math.max(m, n));
  return vq(level, `What is ${fr(a, m)} − ${fr(b, n)}? The last strip shows it in ${FN[L][1]}.`, fr(d, L), smSlips(a, m, b, n, L, d), smWhy(a, m, b, n, L), { pic: subBars(a, m, b, n, L) });
};
const smCross: Gen = (rnd, level) => {
  const [a, m, b, n, L] = re(() => { const p = spair(rnd, (m, n, L) => L > Math.max(m, n)); return (p[2] * p[4]) / p[3] >= 4 ? p : undefined; }), A = (a * L) / m, B = (b * L) / n;
  return nq(level, `The strip shows ${fr(a, m)} in ${FN[L][1]}. How many ${FN[L][1]} must be crossed out to take away ${fr(b, n)}?`, B, [[b, `That crosses out ${fr(b, L)}: rename ${fr(b, n)} first.`], [A - B, "That is what is left."], [B + 1, "That is one part too many."], [B - 1, "That is one part too few."]], `${fr(b, n)} = ${fr(B, L)}: cross out ${B} ${FN[L][1]}, and ${fr(A - B, L)} is left.`, { pic: bars([{ n: L, k: A }]) });
};
const smBoth: Gen = (rnd, level) => {
  const [a, m, b, n, L, d] = spair(rnd, (m, n, L) => L === m * n);
  return vq(level, `What is ${fr(a, m)} − ${fr(b, n)}? The last strip shows it in ${FN[L][1]}.`, fr(d, L), smSlips(a, m, b, n, L, d), smWhy(a, m, b, n, L), { pic: subBars(a, m, b, n, L) });
};
const smCount: Gen = (rnd, level) => {
  const [a, m, b, n, L, d] = spair(rnd, (m, n, L) => L > Math.max(m, n));
  return nq(level, `The last strip shows ${fr(a, m)} − ${fr(b, n)} in ${FN[L][1]}. How many ${FN[L][1]} are left?`, d, [[(b * L) / n, "That counts the parts crossed out."], [(a * L) / m, "That counts all the shaded parts; leave out the crossed-out ones."], [d + 1, "That is one part too many."], [d - 1, "That is one part too few."]], smWhy(a, m, b, n, L), { pic: subBars(a, m, b, n, L) });
};
const smWhole: Gen = (rnd, level) => {
  const [r, m, b, n, L, d] = re(() => { const [p, q] = pick(rnd, MP), [m, n] = rnd() < 0.5 ? [p, q] : [q, p], L = lcm(m, n); const r = topOf(rnd, m), b = topOf(rnd, n), R = (r * L) / m, B = (b * L) / n; return B > R ? [r, m, b, n, L, L + R - B] : undefined; });
  const R = (r * L) / m, B = (b * L) / n;
  return vq(level, `What is 1 ${fr(r, m)} − ${fr(b, n)}? The strips show 1 ${fr(r, m)} in ${FN[L][1]}.`, fr(d, L), [[`1 ${fr(B - R, L)}`, "That takes the smaller fraction from the larger one."], [fr(d + 1, L), "That is one part too many."], [fr(B, L), "That is the part crossed out."], [`1 ${fr(d, L)}`, "That forgets the whole that was used."], [fr(d - 1, L), "That is one part too few."]], `1 ${fr(r, m)} = ${fr(L + R, L)} and ${fr(b, n)} = ${fr(B, L)}: ${fr(L + R, L)} − ${fr(B, L)} = ${fr(d, L)}.`, { pic: bars([{ n: L, k: L, x: B - R }, { n: L, k: R, x: R }]) });
};
const smWhich: Gen = (rnd, level) => {
  const [a, m, b, n, L, d] = spair(rnd, () => true), E = (r: string) => `${fr(a, m)} − ${fr(b, n)} = ${r}`;
  return tq(level, "Which subtraction does the model show?", E(fr(d, L)), shuffled(rnd, [[E(fr(Math.abs(a - b) || d + 2, m === n ? L : Math.abs(m - n))), "Subtracting the bottom numbers is not how fractions subtract."], [E(fr((a * L) / m, L)), "That leaves the crossed-out part in."], [E(fr(d + 1, L)), "That is one part too many."], [E(fr(d + 2, L)), "That is two parts too many."]] as TCand[]), smWhy(a, m, b, n, L), { pic: subBars(a, m, b, n, L) });
};

// ======================= 17.7.2 subtract fractions with unlike denominators (simplest form) =======================
const dpair = (rnd: Rnd, kind: "mult" | "cop" | "share") => re(() => {
  let m: number, n: number;
  if (kind === "mult") { m = int(rnd, 2, 6); n = m * int(rnd, 2, 3); } else if (kind === "cop") { m = int(rnd, 2, 7); n = int(rnd, m + 1, 9); if (gcd(m, n) !== 1) return undefined; } else [m, n] = pick(rnd, SHARE);
  if (rnd() < 0.5) [m, n] = [n, m];
  const a = topOf(rnd, m), b = topOf(rnd, n), L = lcm(m, n), d = (a * L) / m - (b * L) / n; return d > 0 ? [a, m, b, n, L, d] : undefined;
});
const sfWhy = (a: number, m: number, b: number, n: number, L: number, d: number) => `${fr(a, m)} − ${fr(b, n)} = ${fr((a * L) / m, L)} − ${fr((b * L) / n, L)} = ${fr(d, L)}${fs(d, L) !== fr(d, L) ? `, which is ${fs(d, L)}` : ""}.`;
const sfQ = (level: Level, a: number, m: number, b: number, n: number, L: number, d: number, q?: string) => vq(level, q ?? `What is ${fr(a, m)} − ${fr(b, n)}? Write it in simplest form.`, fs(d, L), [[fs(Math.abs(a - b), Math.abs(m - n)), "That subtracts the top numbers and the bottom numbers."], [fs(Math.abs(a - b), L), "That changes the bottom numbers but not the top numbers."], [fs((a * L) / m + (b * L) / n, L), "That adds."], [fs(d + 1, L), "That is one part too many."], [fs(d + 2, L), "That is two parts too many."], [fs(d + 3, L), "That is three parts too many."], [fr(a, m), "That is the fraction you start with."]], sfWhy(a, m, b, n, L, d));
const sfMult: Gen = (rnd, level) => { const [a, m, b, n, L, d] = dpair(rnd, "mult"); return sfQ(level, a, m, b, n, L, d); };
const sfCop: Gen = (rnd, level) => { const [a, m, b, n, L, d] = dpair(rnd, "cop"); return sfQ(level, a, m, b, n, L, d); };
const sfShare: Gen = (rnd, level) => { const [a, m, b, n, L, d] = dpair(rnd, "share"); return sfQ(level, a, m, b, n, L, d); };
const sfMixed: Gen = (rnd, level) => {
  const [a, m, b, n, L, d] = dpair(rnd, pick(rnd, ["cop", "share"])), w1 = int(rnd, 3, 8), w2 = int(rnd, 1, w1 - 1), W = w1 - w2, M = (w: number, f: string) => `${w} ${f}`;
  return vq(level, `What is ${M(w1, fr(a, m))} − ${M(w2, fr(b, n))}? Write it in simplest form.`, M(W, fs(d, L)), [[M(W, fs(Math.abs(a - b), Math.abs(m - n))), "That subtracts the top numbers and the bottom numbers."], [M(W, fs(Math.abs(a - b), L)), "That changes the bottom numbers but not the top numbers."], [M(w1 + w2, fs(d, L)), "That adds the whole numbers."], [M(W - 1, fs(d, L)), "That takes one whole too many."]], `Subtract the wholes: ${W}. Subtract the fractions: ${sfWhy(a, m, b, n, L, d).replace(/\.$/, "")}. In all ${M(W, fs(d, L))}.`);
};
const sfRename: Gen = (rnd, level) => {
  const [r, m, b, n, L, w1, w2] = re(() => { let [m, n] = pick(rnd, [...SHARE.filter(([x, y]) => lcm(x, y) <= 24), [2, 3], [3, 4], [2, 5], [4, 5], [3, 5]]); if (rnd() < 0.5) [m, n] = [n, m]; const r = topOf(rnd, m), b = topOf(rnd, n), L = lcm(m, n); if ((r * L) / m >= (b * L) / n) return undefined; const w1 = int(rnd, 3, 7); return [r, m, b, n, L, w1, int(rnd, 1, w1 - 2)]; });
  const R = (r * L) / m, B = (b * L) / n, t = (w1 - w2) * L + R - B, M = (w: number, f: string) => `${w} ${f}`;
  return vq(level, `What is ${M(w1, fr(r, m))} − ${M(w2, fr(b, n))}? Write it as a mixed number in simplest form.`, mx(t, L), [[mx((w1 - w2) * L + B - R, L), "That takes the smaller fraction from the larger one."], [mx(t + L, L), "That forgets the whole that was renamed."], [mx(t + 1, L), "That is one part too many."], [mx(t - L > 0 ? t - L : t + 2, L), t - L > 0 ? "That takes one whole too many." : "That is two parts too many."]], `${fr(R, L)} is less than ${fr(B, L)}, so rename a whole: ${M(w1, fr(r, m))} = ${M(w1 - 1, fr(L + R, L))}; then ${M(w1 - 1, fr(L + R, L))} − ${M(w2, fr(B, L))} = ${mxn(t, L)}${mx(t, L) !== mxn(t, L) ? `, which is ${mx(t, L)}` : ""}.`);
};
const LEFT = [["bag of rice", "uses"], ["jar of honey", "uses"], ["box of crackers", "eats"], ["bottle of juice", "drinks"], ["can of paint", "uses"]];
const sfStory: Gen = (rnd, level) => {
  const [a, m, b, n, L, d] = dpair(rnd, pick(rnd, ["cop", "share", "mult"])), A = who(rnd), [t, v] = pick(rnd, LEFT);
  return sfQ(level, a, m, b, n, L, d, `${A} has ${fr(a, m)} of a ${t} and ${v} ${fr(b, n)} of the whole ${t.split(" ")[0]}. What fraction of the ${t.split(" ")[0]} is left? Write it in simplest form.`);
};

// ======================= 17.8.1 multiply fractions by whole numbers II (a/b × q) =======================
const mwUnit: Gen = (rnd, level) => {
  const n = int(rnd, 3, 9), k = int(rnd, 2, 9), q = n * k;
  return nq(level, `What is ${fr(1, n)} ${X} ${q}?`, k, [[q * n, `That multiplies by ${n}; ${fr(1, n)} of ${q} divides ${q} into ${n} equal parts.`], [q - n, `That takes ${n} away.`], [q + n, `That adds ${n}.`], [q, "That is the whole number itself."]], `${fr(1, n)} ${X} ${q} = ${q} ${DIV} ${n} = ${k}.`);
};
const mwOf: Gen = (rnd, level) => {
  const n = int(rnd, 3, 8), a = re(() => { const a = int(rnd, 2, n - 1); return gcd(a, n) === 1 ? a : undefined; }), k = int(rnd, 2, 9), q = n * k, r = a * k;
  return nq(level, `What is ${fr(a, n)} of ${q}?`, r, [[k, `That is only ${fr(1, n)} of ${q}.`], [a * q, `That multiplies by ${a} but does not divide by ${n}.`], [q - r, `That is the part that is left: ${fr(n - a, n)} of ${q}.`], [r + k, `That is ${fr(a + 1, n)} of ${q}.`]], `${fr(1, n)} of ${q} is ${q} ${DIV} ${n} = ${k}, so ${fr(a, n)} of ${q} is ${a} ${X} ${k} = ${r}.`);
};
const mwBig: Gen = (rnd, level) => {
  const n = int(rnd, 4, 12), a = re(() => { const a = int(rnd, 2, n - 1); return gcd(a, n) === 1 ? a : undefined; }), k = int(rnd, 4, 12), q = n * k, r = a * k;
  return nq(level, `What is ${fr(a, n)} ${X} ${q}?`, r, [[k, `That is only ${fr(1, n)} of ${q}.`], [a * q, `That multiplies by ${a} but does not divide by ${n}.`], [q - r, `That is ${fr(n - a, n)} of ${q}.`], [r - k, `That is ${fr(a - 1, n)} of ${q}.`]], `${q} ${DIV} ${n} = ${k}, and ${a} ${X} ${k} = ${r}.`);
};
const mwMixed: Gen = (rnd, level) => {
  const [a, n, q] = re(() => { const n = int(rnd, 3, 8), a = int(rnd, 2, n - 1), q = int(rnd, 2, 9); return gcd(a, n) === 1 && (a * q) % n && a * q > n ? [a, n, q] : undefined; }), t = a * q;
  return vq(level, `What is ${fr(a, n)} ${X} ${q}? Write it as a mixed number.`, mx(t, n), [[fr(a, n * q), `That multiplies the bottom number by ${q} too.`], [`${q} ${fr(a, n)}`, `That writes ${q} and ${fr(a, n)} side by side.`], [mx(t + 1, n), `That is ${fr(1, n)} too much.`], [mx(t - 1, n), `That is ${fr(1, n)} too little.`]], `${fr(a, n)} ${X} ${q} = ${fr(t, n)} = ${mx(t, n)}.`);
};
const MW = [["marbles", "red", "are red"], ["students", "on the bus", "ride the bus"], ["apples", "green", "are green"], ["books", "about animals", "are about animals"], ["seats", "taken", "are taken"]];
const mwStory: Gen = (rnd, level) => {
  const n = int(rnd, 3, 10), a = re(() => { const a = int(rnd, 2, n - 1); return gcd(a, n) === 1 ? a : undefined; }), k = int(rnd, 3, 9), q = n * k, r = a * k, [t, , v] = pick(rnd, MW);
  return nq(level, `There are ${q} ${t}. ${fr(a, n)} of them ${v}. How many ${t} ${v}?`, r, [[k, `That is only ${fr(1, n)} of them.`], [q - r, `That counts the ${t} that are not.`], [a * q, `That multiplies by ${a} but does not divide by ${n}.`], [r + k, `That is ${fr(a + 1, n)} of them.`]], `${fr(a, n)} of ${q}: ${q} ${DIV} ${n} = ${k}, and ${a} ${X} ${k} = ${r}.`);
};
const mwBlank: Gen = (rnd, level) => {
  const n = int(rnd, 3, 9), a = re(() => { const a = int(rnd, 2, n - 1); return gcd(a, n) === 1 ? a : undefined; }), k = int(rnd, 2, 9), q = n * k, r = a * k;
  return nq(level, `${fr(a, n)} ${X} ___ = ${r}. What number goes in the blank?`, q, [[r * a, `That multiplies by ${a}.`], [k, `${k} is ${fr(1, n)} of the number.`], [r * n, `That multiplies by ${n} but does not divide by ${a}.`], [r + n, `That adds ${n}.`]], `${r} is ${a} parts, so one part is ${r} ${DIV} ${a} = ${k}, and ${n} parts make ${q}. Check: ${fr(a, n)} ${X} ${q} = ${r}.`);
};

// ======================= 17.9.1 divide whole numbers by unit fractions using area models =======================
const wholes = (w: number, n: number): CountPic => bars(Array.from({ length: w }, () => ({ n, k: n, lab: true })));
const dmWhy = (w: number, n: number) => `Each whole has ${n} ${FN[n][1]}, and there are ${w} wholes: ${w} ${X} ${n} = ${w * n}, so ${w} ${DIV} ${fr(1, n)} = ${w * n}.`;
const dmCands = (w: number, n: number): Cand[] => [[w + n, "That adds."], [n, `That counts the ${FN[n][1]} in one whole.`], [w * n + n, "That counts one whole too many."], [w * n - n, "That leaves out one whole."], [w * n + 1, "That is one part too many."]];
const dmEasy: Gen = (rnd, level) => { const w = int(rnd, 2, 3), n = int(rnd, 2, 4); return nq(level, `Each rectangle is 1 whole. What is ${w} ${DIV} ${fr(1, n)}?`, w * n, dmCands(w, n), dmWhy(w, n), { pic: wholes(w, n) }); };
const dmHow: Gen = (rnd, level) => { const w = int(rnd, 2, 3), n = int(rnd, 3, 5); return nq(level, `Each rectangle is 1 whole. How many ${FN[n][1]} are in ${w}?`, w * n, dmCands(w, n), dmWhy(w, n), { pic: wholes(w, n) }); };
const dmWhich: Gen = (rnd, level) => {
  const [w, n] = re(() => { const w = int(rnd, 2, 4), n = int(rnd, 3, 6); return w !== n ? [w, n] : undefined; }), E = (a: number | string, b: number | string, c: number) => `${a} ${DIV} ${b} = ${c}`;
  return tq(level, "Each rectangle is 1 whole. Which division does the model show?", E(w, fr(1, n), w * n), shuffled(rnd, [[E(n, fr(1, w), w * n), `The model has ${w} wholes cut into ${FN[n][1]}, not ${n} wholes.`], [E(w, fr(1, n), w + n), "The parts are counted, not added."], [E(fr(1, n), w, w * n), "The whole number comes first."]] as TCand[]), dmWhy(w, n), { pic: wholes(w, n) });
};
const dmMid: Gen = (rnd, level) => { const w = int(rnd, 3, 4), n = int(rnd, 4, 6); return nq(level, `Each rectangle is 1 whole. What is ${w} ${DIV} ${fr(1, n)}?`, w * n, dmCands(w, n), dmWhy(w, n), { pic: wholes(w, n) }); };
const PIE = [["pizza", "pizzas", "friend"], ["pie", "pies", "child"], ["cake", "cakes", "guest"], ["sandwich", "sandwiches", "player"]];
const dmStory: Gen = (rnd, level) => {
  const w = int(rnd, 3, 4), n = int(rnd, 3, 6), A = who(rnd), [o, os, p] = pick(rnd, PIE);
  return nq(level, `${A} has ${w} ${os}. Each ${p} gets ${fr(1, n)} of a ${o}. How many ${p === "child" ? "children" : `${p}s`} get some?`, w * n, dmCands(w, n), dmWhy(w, n), { pic: wholes(w, n) });
};
const dmOne: Gen = (rnd, level) => {
  const n = int(rnd, 3, 6), w = int(rnd, 5, 9);
  return nq(level, `The rectangle is 1 whole. What is ${w} ${DIV} ${fr(1, n)}?`, w * n, dmCands(w, n), `1 whole has ${n} ${FN[n][1]}, so ${w} wholes have ${w} ${X} ${n} = ${w * n}: ${w} ${DIV} ${fr(1, n)} = ${w * n}.`, { pic: wholes(1, n) });
};

// ======================= 17.9.2 divide whole numbers by unit fractions =======================
const dvWhy = (w: number, n: number) => `There are ${n} ${FN[n][1]} in each whole: ${w} ${DIV} ${fr(1, n)} = ${w} ${X} ${n} = ${w * n}.`;
const dvEasy: Gen = (rnd, level) => { const w = int(rnd, 4, 9), n = int(rnd, 2, 5); return nq(level, `What is ${w} ${DIV} ${fr(1, n)}?`, w * n, [[w + n, "That adds."], [w * n + n, "That counts one whole too many."], [w * n - n, "That leaves out one whole."], [n, "That counts one whole only."]], dvWhy(w, n)); };
const dvHow: Gen = (rnd, level) => { const w = int(rnd, 5, 9), n = pick(rnd, [3, 4, 5, 6, 8]); return nq(level, `How many ${FN[n][1]} are in ${w} wholes?`, w * n, [[w + n, "That adds."], [w * n + n, "That counts one whole too many."], [w * n - n, "That leaves out one whole."], [w * n + 1, "That is one part too many."]], dvWhy(w, n)); };
const dvMid: Gen = (rnd, level) => { const w = int(rnd, 6, 12), n = int(rnd, 5, 10); return nq(level, `What is ${w} ${DIV} ${fr(1, n)}?`, w * n, [[w + n, "That adds."], [w * n + n, "That counts one whole too many."], [w * n - n, "That leaves out one whole."], [w * n + w, "That counts one part too many in each whole."]], dvWhy(w, n)); };
const dvBlank: Gen = (rnd, level) => { const w = int(rnd, 3, 12), n = int(rnd, 3, 9), r = w * n; return nq(level, `___ ${DIV} ${fr(1, n)} = ${r}. What number goes in the blank?`, w, [[r * n, `That multiplies by ${n}; divide.`], [r + n, `That adds ${n}.`], [r - n, `That takes ${n} away.`], [w + 1, `That is one whole too many: ${w + 1} ${X} ${n} = ${(w + 1) * n}.`]], `Each whole has ${n} ${FN[n][1]}: ${r} ${DIV} ${n} = ${w}. Check: ${w} ${DIV} ${fr(1, n)} = ${r}.`); };
const LOAF = [["loaves of bread", "loaf", "person", "people"], ["pans of cornbread", "pan", "child", "children"], ["melons", "melon", "friend", "friends"], ["pizzas", "pizza", "player", "players"]];
const dvStory: Gen = (rnd, level) => {
  const w = int(rnd, 4, 12), n = int(rnd, 2, 8), A = who(rnd), [os, o, p, ps] = pick(rnd, LOAF);
  return nq(level, `${A} has ${w} ${os}. Each ${p} gets ${fr(1, n)} of a ${o}. How many ${ps} get some?`, w * n, [[w + n, "That adds."], [w * n - n, "That leaves out one whole."], [w * n + n, "That counts one whole too many."], [w * n - 1, "That is one too few."]], dvWhy(w, n));
};
const dvCheck: Gen = (rnd, level) => {
  const w = int(rnd, 3, 9), n = int(rnd, 3, 9), r = w * n;
  return tq(level, `Which multiplication checks ${w} ${DIV} ${fr(1, n)} = ${r}?`, `${r} ${X} ${fr(1, n)} = ${w}`, shuffled(rnd, [[`${w} ${X} ${fr(1, n)} = ${r}`, `${w} ${X} ${fr(1, n)} is ${fr(w, n)}, not ${r}.`], [`${r} ${X} ${n} = ${w}`, `${r} ${X} ${n} is ${r * n}.`], [`${fr(1, n)} ${X} ${w} = ${r}`, `${fr(1, n)} ${X} ${w} is ${fr(w, n)}.`]] as TCand[]), `The quotient times the divisor gives the number divided: ${r} ${X} ${fr(1, n)} = ${fr(r, n)} = ${w}.`);
};

// ======================= 17.10.1 volume (Metric and US) =======================
const LU = () => (US ? "in." : "cm"), LW = () => (US ? "inches" : "centimeters"), VU = () => (US ? "cubic inches" : "cubic centimeters"), V1 = () => (US ? "cubic inch" : "cubic centimeter");
const box = (l: number, w: number, h: number): CountPic => { const cells: [number, number, number][] = []; for (let z = 0; z < h; z++) for (let y = 0; y < w; y++) for (let x = 0; x < l; x++) cells.push([x, y, z]); return { kind: "build", cells }; };
const seen = (l: number, w: number, h: number) => l * w * h - (l - 1) * (w - 1) * (h - 1);
const voCubes: Gen = (rnd, level) => {
  const [l, w, h] = US ? [int(rnd, 3, 5), int(rnd, 2, 3), int(rnd, 2, 3)] : [int(rnd, 2, 4), int(rnd, 2, 3), int(rnd, 2, 4)], V = l * w * h;
  return nq(level, `Each small cube is 1 ${V1()}. What is the volume of the box, in ${VU()}?`, V, [[seen(l, w, h), "That counts only the cubes you can see."], [l * w, "That is one layer."], [l + w + h, "That adds the edges."], [V - l * w, "That leaves out one layer."]], `Each layer has ${l} ${X} ${w} = ${l * w} cubes, and there are ${h} layers: ${l * w} ${X} ${h} = ${V}.`, { pic: box(l, w, h) });
};
const voLayer: Gen = (rnd, level) => {
  const [l, w, h] = US ? [int(rnd, 2, 4), int(rnd, 2, 3), int(rnd, 3, 4)] : [int(rnd, 3, 5), int(rnd, 2, 3), int(rnd, 2, 3)];
  return nq(level, `Each small cube is 1 ${V1()}. What is the volume of one layer of the box, in ${VU()}?`, l * w, [[l * w * h, "That is the whole box."], [l + w, "That adds the edges."], [l * h, "That is the front, not a layer."], [l * w + l, "That counts one row too many."]], `A layer is ${l} cubes long and ${w} cubes wide: ${l} ${X} ${w} = ${l * w}.`, { pic: box(l, w, h) });
};
const dims = (rnd: Rnd) => re(() => { const l = US ? int(rnd, 3, 10) : int(rnd, 4, 12), w = US ? int(rnd, 2, 6) : int(rnd, 2, 8), h = US ? int(rnd, 2, 7) : int(rnd, 2, 9); return new Set([l, w, h]).size === 3 && l * w * h < 1000 ? [l, w, h] : undefined; });
const L3 = (l: number, w: number, h: number) => `${l} ${LU()} long, ${w} ${LU()} wide and ${h} ${LU()} tall`;
const voCalc: Gen = (rnd, level) => {
  const [l, w, h] = dims(rnd), V = l * w * h;
  return nq(level, `A box is ${L3(l, w, h)}. What is its volume, in ${VU()}?`, V, [[l + w + h, "That adds the edges."], [l * w, "That is one layer."], [V + l * w, "That counts one layer too many."], [V - l * w, "That leaves out one layer."]], `Volume = length ${X} width ${X} height = ${l} ${X} ${w} ${X} ${h} = ${V}.`);
};
const voEdge: Gen = (rnd, level) => {
  const [l, w, h] = dims(rnd), V = l * w * h;
  return nq(level, `A box has a volume of ${V} ${VU()}. It is ${l} ${LU()} long and ${w} ${LU()} wide. How tall is it, in ${LW()}?`, h, [[V / l, `That divides by ${l} only.`], [V / w, `That divides by ${w} only.`], [V - l - w, "That subtracts; divide."], [h + 1, `That is 1 too many: ${l} ${X} ${w} ${X} ${h + 1} = ${l * w * (h + 1)}.`]], `One layer is ${l} ${X} ${w} = ${l * w}: ${V} ${DIV} ${l * w} = ${h}.`);
};
const B3 = (l: number, w: number, h: number) => `${l} ${LU()} by ${w} ${LU()} by ${h} ${LU()}`;
/** a sentence ends with one period, also after "in." */
const dot = (t: string) => (t.endsWith(".") ? t : `${t}.`);
const voTwo: Gen = (rnd, level) => {
  const [a, b] = re(() => { const a = dims(rnd), b = dims(rnd), Va = a[0] * a[1] * a[2], Vb = b[0] * b[1] * b[2]; return Va !== Vb && Va + Vb < 1000 ? [a, b] : undefined; }), Va = a[0] * a[1] * a[2], Vb = b[0] * b[1] * b[2], S = Va + Vb;
  return nq(level, `A shape is made of two boxes. One box is ${B3(a[0], a[1], a[2])}, the other is ${dot(B3(b[0], b[1], b[2]))} What is the volume of the shape, in ${VU()}?`, S, [[Va, "That is only the first box."], [Vb, "That is only the second box."], [Math.abs(Va - Vb), "That subtracts; add the two volumes."], [S + 10, "That is 10 too many."]], `${a.join(` ${X} `)} = ${Va} and ${b.join(` ${X} `)} = ${Vb}: ${Va} + ${Vb} = ${S}.`);
};
const voMore: Gen = (rnd, level) => {
  const [a, b] = re(() => { const a = dims(rnd), b = dims(rnd), Va = a[0] * a[1] * a[2], Vb = b[0] * b[1] * b[2]; return Va > Vb + 2 ? [a, b] : undefined; }), Va = a[0] * a[1] * a[2], Vb = b[0] * b[1] * b[2], d = Va - Vb;
  const ea = a[0] + a[1] + a[2], eb = b[0] + b[1] + b[2];
  return nq(level, `Box A is ${dot(B3(a[0], a[1], a[2]))} Box B is ${dot(B3(b[0], b[1], b[2]))} How many ${VU()} greater is the volume of box A?`, d, [[Va, "That is the volume of box A."], [Va + Vb, "That adds; subtract."], [ea !== eb ? Math.abs(ea - eb) : d + 10, ea !== eb ? "That compares the edges added." : "That is 10 too many."], [d + 1, "That is 1 too many."]], `Box A: ${a.join(` ${X} `)} = ${Va}; box B: ${b.join(` ${X} `)} = ${Vb}; ${Va} − ${Vb} = ${d}.`);
};

const T17 = {
  ex: Q6(exToExp, exToStd, exValue, exFromX, exMixed, exWords),
  eq: Q6(eqEqual, eqNot, eqThou, eqPair, eqHund, eqClaim),
  co: Q6(coTrue, coMost, coLeast, coOrder, coBox, coBetween),
  ab: Q6(abOne, abTenths, abPast, abPick, abWhole, abMissing),
  sb: Q6(sbOne, sbTenths, sbRegroup, sbWhole, sbAcross, sbAB),
  as: Q6(asAdd, asSub, asAdd2, asZeros, asMissing, asTwo),
  es: Q6(esRound, esAbout, esBoth, esMoney, esWhy, esTwo),
  ld: Q6(ldMult, ldCop, ldShare, ldRename, ldThree, ldWhich),
  am: Q6(amMult, amPick, amBoth, amCount, amPast, amWhich),
  af: Q6(afMult, afCop, afShare, afMixed, afPast, afStory),
  sm: Q6(smMult, smCross, smBoth, smCount, smWhole, smWhich),
  sf: Q6(sfMult, sfCop, sfShare, sfMixed, sfRename, sfStory),
  mw: Q6(mwUnit, mwOf, mwBig, mwMixed, mwStory, mwBlank),
  dm: Q6(dmEasy, dmHow, dmWhich, dmMid, dmStory, dmOne),
  dv: Q6(dvEasy, dvHow, dvMid, dvBlank, dvStory, dvCheck),
  vo: Q6(voCubes, voLayer, voCalc, voEdge, voTwo, voMore),
};

// ---- the introductions: operations in words, their own numbers; none of their decimals or fractions is an answer ----
const IN = (us: boolean): Record<keyof typeof T17, IntroPart[]> => ({
  ex: I("Standard and expanded form", "Each digit of a decimal has a place: tens, ones, then after the point tenths, hundredths and thousandths. Standard form is the number itself, such as 80.906. Expanded form adds the value of each digit: 80 plus 0.9 plus 0.006. It can also be written with each digit times its place: 8 times 10, plus 9 times 0.1, plus 6 times 0.001. A 0 holds its place: 80.906 has 0 hundredths. In words, the point is read as \"and\": eighty and nine hundred six thousandths.", "0.001 is one thousandth: a tenth cut into 100 parts."),
  eq: I("Equivalent decimals", "Zeros at the end of a decimal do not change its value: 0.9 = 0.90 = 0.900. Nine tenths are ninety hundredths, and nine hundred thousandths. A zero inside a number does change it: 0.09 is only nine hundredths. To write a decimal in thousandths, give it three places after the point: 0.9 is 900 thousandths. More digits do not make a decimal greater.", "8.8 = 8.80 = 8.800, but 8.08 is less."),
  co: I("Compare and order decimals", "Line up the points and compare place by place from the left: first the wholes, then the tenths, the hundredths and the thousandths. 0.9 and 0.898: the tenths are 9 and 8, so 0.9 > 0.898, even though 898 is more than 9. Write zeros at the end to give both decimals the same number of places: 0.900 and 0.898. To order a list, find the least, then the next. To fill a box, try the digits from 9 down.", "0.9 > 0.899 > 0.809."),
  ab: I("Add decimals with models", "Each big square is one whole, cut into 100 small squares: each small square is one hundredth, and each column of 10 is one tenth. The blue part shows the first decimal, the orange part the one added. Count all the shaded small squares. When 10 hundredths fill a column, they make one tenth; when 100 fill a square, they make one whole. A strip model is cut into 10 strips, each one tenth.", "Ninety-nine hundredths plus one hundredth fill one whole square: 1."),
  sb: I("Subtract decimals with models", "Shade the first decimal, then cross out the part taken away, starting from the last shaded small square. Count what is shaded and not crossed out. When there are too few hundredths, break a tenth into 10 hundredths; when there are too few tenths, break a whole into 10 tenths. To compare two models, take the smaller from the larger.", "One whole minus one hundredth leaves 99 hundredths: 0.99."),
  as: I("Add and subtract decimals", "Line up the decimal points, so that wholes are under wholes, tenths under tenths and hundredths under hundredths. Write zeros so both numbers have the same places: 9 is 9.00 and 9.9 is 9.90. Then add or subtract as with whole numbers, regrouping 10 hundredths as 1 tenth and 10 tenths as 1 whole, and put the point in the answer under the others. Work from left to right.", "9.99 plus 0.01 is 10.00; 10 minus 0.01 is 9.99."),
  es: I("Estimate products", "To estimate a whole number times a decimal, round the decimal to the nearest whole number: 9.71 rounds to 10, because 0.71 is more than one half. Round a two-digit whole number to the nearest ten. Then multiply the rounded numbers. When a factor is rounded up, the estimate is more than the exact product; when it is rounded down, the estimate is less. For prices, round to the nearest dollar.", "Ninety-nine times 9.98 is about one hundred times ten: 1,000."),
  ld: I("Least common denominator", "A common denominator is a number that both bottom numbers divide. The least common denominator is the smallest one. List the multiples of the larger bottom number until the other divides one: for 1/14 and 1/21, the multiples of 21 are 21, 42; 14 divides 42, so it is 42. When one bottom number divides the other, the larger one is the least. Multiplying the two bottom numbers gives a common denominator, but not always the least.", "For 1/16 and 1/24: 48."),
  am: I("Add with strip models", "Fractions with different bottom numbers are added by renaming them. The first strip shows the first fraction, the second strip the other one, in orange. The last strip is cut into parts that fit both: the least common denominator. Rename each fraction in those parts, then count all the shaded parts: that is the sum, written in those parts. When the sum is more than one strip, write a mixed number.", "One seventh plus one fourteenth: in fourteenths, two plus one is 3/14."),
  af: I("Add fractions with unlike denominators", "Find the least common denominator, rename both fractions, then add the top numbers and keep the bottom number. Never add the bottom numbers. Write the sum in simplest form: divide the top and the bottom by a number that divides both. A sum of more than 1 becomes a mixed number. For mixed numbers, add the wholes, then the fractions.", "One seventh plus one fourteenth: two fourteenths plus one fourteenth is 3/14."),
  sm: I("Subtract with strip models", "The first strip shows the fraction you start with, the second strip the fraction taken away. The last strip is cut into parts that fit both. Rename the first fraction in those parts, then cross out the second, renamed too. Count what is shaded and not crossed out. To take a fraction from a mixed number, rename the whole as parts as well.", "Two sevenths minus one fourteenth: four fourteenths minus one is 3/14."),
  sf: I("Subtract fractions with unlike denominators", "Rename both fractions with the least common denominator, subtract the top numbers and keep the bottom number. Write the answer in simplest form. For mixed numbers, subtract the wholes and the fractions. When the first fraction is smaller, rename one whole as parts: 5 1/7 is 4 8/7.", "Two sevenths minus one fourteenth is 3/14."),
  mw: I("A fraction of a whole number", "A fraction times a whole number is that fraction of the number. Divide the whole number by the bottom number to find one part, then multiply by the top number: three sevenths of 77 is 77 divided by 7, which is 11, times 3, which is 33. When the bottom number does not divide the whole number, multiply the top by the whole number and write a mixed number. To find a missing number, find one part first.", "One eleventh of 121 is 11."),
  dm: I("Divide with area models", "Dividing a whole number by a unit fraction asks how many of those parts fit in it. Draw each whole as a rectangle and cut it into equal parts: 7 wholes cut into thirds hold 7 times 3 parts, so 7 divided by one third is 21. Count all the parts, or multiply the number of wholes by the parts in each whole.", "One whole cut into tenths has 10 parts."),
  dv: I("Divide by unit fractions", "Each whole holds as many unit-fraction parts as the bottom number: 1 whole is 11 elevenths. So a whole number divided by a unit fraction is the whole number times the bottom number. Check by multiplying: the answer times the unit fraction gives the whole number back. To find a missing whole number, divide by the bottom number.", "Eleven divided by one eleventh is 121."),
  vo: I("Volume", `Volume is the space inside a solid. It is measured in unit cubes: a cube with edges of 1 ${us ? "inch" : "centimeter"} has a volume of 1 ${us ? "cubic inch" : "cubic centimeter"}. A box is built of layers. Each layer has length times width cubes, and there are as many layers as the height. So the volume is length times width times height. Count all the cubes, also those you cannot see. To find a missing edge, divide the volume by the other two edges. Two boxes together have the sum of their volumes.`, us ? "A box 10 inches long, 10 wide and 11 tall: 1,100 cubic inches." : "A box 20 centimeters long, 10 wide and 11 tall: 2,200 cubic centimeters."),
});
const IM = IN(false), IU = IN(true);

/** No decimal or fraction of a chapter's introduction is one of its answers. */
const banOf = (parts: IntroPart[]) => new Set(parts.flatMap((p) => [...p.text.matchAll(/\d+(?:\.\d+)?(?: \d+\/\d+)?(?:\/\d+)?/g)].map((m) => m[0]).filter((x) => /[./]/.test(x))));
const noBan = (parts: IntroPart[], quiz: GkChapter["quiz"]): GkChapter["quiz"] => {
  const ban = banOf(parts), banned = (q: Question) => [q.answer, ...q.answer.split(/ = |, | and /)].some((a) => ban.has(a));
  return (rnd) => re(() => { const qs = quiz(rnd); return qs.some(banned) ? undefined : qs; });
};
/** Each chapter (and the US version) reads the seed with its own stride, so neighboring chapters show other numbers. */
const by = (j: number, quiz: GkChapter["quiz"]): GkChapter["quiz"] => (rnd) => quiz(() => { for (let i = 1; i < j; i++) rnd(); return rnd(); });
const usQuiz = (quiz: GkChapter["quiz"]): GkChapter["quiz"] => (rnd) => { US = true; try { return quiz(rnd); } finally { US = false; } };
let J = 0;
const CH = (id: string, k: keyof typeof T17): GkChapter => { J++; return C(id, IM[k], noBan(IM[k], by(J, T17[k]))); };
const CU = (id: string, k: keyof typeof T17): GkChapter => { J++; return { ...C(id, IM[k], noBan(IM[k], by(J, T17[k]))), us: { intro: IU[k], quiz: C(id, IU[k], usQuiz(noBan(IU[k], by(J + 3, T17[k])))).quiz } }; };

export const CHAPTERS: GkChapter[] = [
  CH("17.1.1", "ex"), CH("17.1.2", "eq"),
  CH("17.2.1", "co"),
  CH("17.3.1", "ab"), CH("17.3.2", "sb"), CH("17.3.3", "as"),
  CH("17.4.1", "es"),
  CH("17.5.1", "ld"),
  CH("17.6.1", "am"), CH("17.6.2", "af"),
  CH("17.7.1", "sm"), CH("17.7.2", "sf"),
  CH("17.8.1", "mw"),
  CH("17.9.1", "dm"), CH("17.9.2", "dv"),
  CU("17.10.1", "vo"),
];
