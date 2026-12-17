// Math mode M9, Grade 4 Topic 12
// ==== Topic 12: Understand and Compare Decimals. Grade 3 writes fractions as "k/n" on strips and number lines, and Grade
// 4 Topic 8 shows tenths as hundredths in a 10 × 10 square; money stops at whole dollars (Grade 3) or at cents to $1
// (Grade 2). Topic 12 goes further (Common Core 4.NF.C.5-7, 4.MD.A.2): decimal notation for tenths and hundredths, read
// from models (squares cut into 10 strips or 100 small squares, one square a whole) and number lines (tenths, hundredths,
// lines that cross a whole, steps of 0.02, 0.05, 0.25); fractions and mixed numbers with 10 and 100 written as decimals
// and back; comparing decimals to hundredths (models, the digits place by place, number lines, money), with the comparison
// written with >, < or =; adding tenths and hundredths (a/10 renamed 10a/100), sums past 1, mixed numbers, which
// expression has a sum; money in dollars and cents: word problems that add and subtract, change, price or amount paid,
// price lists, multi-step problems. Money is the only unit: dollars and cents, no Metric and US versions. The
// introductions use their own numbers and write "plus" and "minus" in words; no decimal, fraction or price of an
// introduction is an answer. The wrong answers are the slips: tenths read as hundredths, the zero in the tenths place
// left out, the part not shaded, one tick too far, counting from the wrong end, 0.7 taken as less than 0.62 because 62 is
// more than 7, tenths added as hundredths, the bottom numbers added, the regrouped dollar forgotten, the smaller digit
// taken from the larger, one step of a multi-step problem left out. ====
import { ex, type GkChapter, int, type Opt, pick, pickOne, type Rnd, shuffled } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import { textQ } from "../g1";
import type { CountPic } from "../../render/art-count";
import type { Coin } from "../../render/art-time";
import { decText } from "../../render/art-frac";
import { C, type Cand, type Gen, nqC, Q6, re, type TCand, who } from "./shared";

const I = (heading: string, text: string, e: string): IntroPart[] => [{ heading, text }, ex(e)];

// ---- decimals are counted in hundredths (v = 235 is 2.35), money in cents (c = 405 is $4.05) ----
const D = decText;
const usd = (c: number) => `$${Math.floor(c / 100)}.${String(c % 100).padStart(2, "0")}`;
const f10 = (v: number) => `${v / 10}/10`, f100 = (v: number) => `${v}/100`;
const rev = (k: number) => (k % 10) * 10 + Math.floor(k / 10);
const two = (rnd: Rnd) => { const a = who(rnd); return [a, re(() => { const b = who(rnd); return b !== a ? b : undefined; })]; };
const sgn = (x: number, y: number) => (x > y ? ">" : x < y ? "<" : "=");
/** "3/10", "2 45/100" read back as [top, bottom] */
const fv = (s: string): [number, number] => { const m = /^(?:(\d+) )?(\d+)\/(\d+)$/.exec(s); return m ? [+(m[1] ?? 0) * +m[3] + +m[2], +m[3]] : [0, 1]; };

/** A decimal answer (hundredths): the slips that are decimals above 0 and differ from the answer and from each other;
 * each correction ends with the worked answer. */
function dq(level: Level, question: string, ans: number, cands: Cand[], why: string, extra: Partial<Question> = {}): Question {
  const seen = new Set([ans]), out: TCand[] = [];
  for (const [v, t] of cands) { if (v <= 0 || !Number.isInteger(v) || seen.has(v)) continue; seen.add(v); out.push([D(v), `${t} ${why}`]); }
  return textQ(level, question, D(ans), out, `${D(ans)}. ${why}`, extra);
}
/** A money answer (cents), as dq. */
function mq(level: Level, question: string, ans: number, cands: Cand[], why: string, extra: Partial<Question> = {}): Question {
  const seen = new Set([ans]), out: TCand[] = [];
  for (const [v, t] of cands) { if (v <= 0 || !Number.isInteger(v) || seen.has(v)) continue; seen.add(v); out.push([usd(v), `${t} ${why}`]); }
  return textQ(level, question, usd(ans), out, `${usd(ans)}. ${why}`, extra);
}
/** A fraction answer: the slips whose size differs from the answer's and from each other's. */
function fq(level: Level, question: string, answer: string, cands: TCand[], why: string, extra: Partial<Question> = {}): Question {
  const seen: [number, number][] = [fv(answer)], out: TCand[] = [];
  for (const [o, t] of cands) { const v = fv(o); if (v[0] <= 0 || seen.some((s) => s[0] * v[1] === v[0] * s[1])) continue; seen.push(v); out.push([o, `${t} ${why}`]); }
  return textQ(level, question, answer, out, `${answer}. ${why}`, extra);
}
/** Text answers: the first three different slips. */
const tq = (level: Level, question: string, answer: string, cands: TCand[], why: string, extra: Partial<Question> = {}) =>
  textQ(level, question, answer, cands.filter(([o]) => o !== answer).map(([o, t]): TCand => [o, `${t} ${why}`]), `${answer}. ${why}`, extra);
/** A whole-number answer: the slips above 0, each correction ending with the worked answer. */
const nq = (level: Level, question: string, ans: number, cands: Cand[], why: string, extra: Partial<Question> = {}) =>
  nqC(level, question, ans, cands.filter(([x], i) => x > 0 && x !== ans && cands.findIndex(([y]) => y === x) === i).map(([x, t]): Cand => [x, `${t} ${why}`]), why, 1, extra);

// ---- pictures ----
const grid = (n: 10 | 100, ks: number[], labs?: string[]): CountPic => ({ kind: "dgrid", n, ks, ...(labs ? { labs } : {}) });
const lineP = (a: number, b: number, by: number, more: object = {}): CountPic => ({ kind: "dline", a, b, by, ...more });
const ticksOf = (a: number, b: number, by: number) => Array.from({ length: (b - a) / by + 1 }, (_, i) => a + i * by);
const LET = ["A", "B", "C", "D"];
/** "Which point shows …?": four points on ticks (letters from the left), the target and three slips. */
function ptsQ(rnd: Rnd, level: Level, question: string, a: number, b: number, by: number, t: number, slips: number[], why: string): Question | undefined {
  const ok = [...new Set(slips)].filter((v) => v !== t && v >= a && v <= b && (v - a) % by === 0);
  const near = shuffled(rnd, ticksOf(a, b, by).filter((v) => v !== t && !ok.includes(v)));
  const vs = [t, ...ok.slice(0, 3), ...near].slice(0, 4).sort((x, y) => x - y);
  const L = (v: number) => LET[vs.indexOf(v)];
  return tq(level, question, L(t), vs.filter((v) => v !== t).map((v): TCand => [L(v), `Point ${L(v)} is at ${D(v)}.`]), `Point ${L(t)} is at ${D(t)}. ${why}`, { pic: lineP(a, b, by, { pts: vs.map((v): [number, string] => [v, L(v)]) }) });
}
const tickWhy = (by: number, a: number) => `Each tick is ${D(by)}: count on from ${D(a)}.`;
/** The slips of a decimal read from a line: one or two ticks off, counted from the other end, the wrong tick size. */
const lineSlips = (a: number, b: number, by: number, t: number): Cand[] => [
  [b - (t - a), "That counts the ticks from the other end."], [t + by, "That is one tick too far."], [t - by, "That is one tick too short."],
  [a + ((t - a) / by) * (by === 10 ? 1 : 10), by === 10 ? "That counts each tick as a hundredth; here each tick is a tenth." : "That counts each tick as a tenth."],
  [t + 2 * by, "That is two ticks too far."], [t - 2 * by, "That is two ticks too short."],
];

// ==== 12.1.1 Model decimals and fractions ====
const tenK = (rnd: Rnd) => int(rnd, 1, 9);
const hunK = (rnd: Rnd, lo = 11) => re(() => { const k = int(rnd, lo, 99); return k % 10 && rev(k) !== k ? k : undefined; });
const dmTenths: Gen = (rnd, level) => {
  const k = re(() => { const x = tenK(rnd); return x !== 5 ? x : undefined; });
  return dq(level, "What decimal does the model show?", 10 * k, [[k, `That is ${k} hundredths; the square is cut into 10 strips, so each strip is one tenth.`], [10 * (10 - k), "That counts the strips that are not shaded."], [100 * k, `That is ${k} wholes; each strip is only one tenth of the square.`], [10 * k + 10, "That is one strip too many."]], `${k} of the 10 strips are shaded: ${f10(10 * k)}, which is ${D(10 * k)}.`, { pic: grid(10, [k]) });
};
const dmFrac: Gen = (rnd, level) => {
  const k = hunK(rnd), t = Math.floor(k / 10);
  return fq(level, "What fraction does the model show?", f100(k), [[f100(100 - k), "That counts the small squares that are not shaded."], [`${t}/10`, `That counts only the ${t} full columns and leaves out the other small squares.`], [`${k}/10`, "Each small square is one hundredth, so the bottom number is 100."], [f100(k + 10), "That is one column too many."]], `${k} of the 100 small squares are shaded: ${f100(k)}.`, { pic: grid(100, [k]) });
};
const dmBoth: Gen = (rnd, level) => {
  const k = hunK(rnd), r = rev(k);
  return tq(level, "Which decimal and fraction does the model show?", `${D(k)} = ${f100(k)}`, shuffled(rnd, [[`${D(10 * k)} = ${k}/10`, "That makes each small square one tenth; there are 100 of them, so each is one hundredth."], [`${D(100 - k)} = ${f100(100 - k)}`, "That is the part not shaded."], [`${D(r)} = ${f100(r)}`, "That swaps the tenths digit and the hundredths digit."]] as TCand[]), `${k} small squares of 100 are shaded: ${f100(k)}, which is ${D(k)}.`, { pic: grid(100, [k]) });
};
const dmPick: Gen = (rnd, level) => {
  const k = hunK(rnd), t = Math.floor(k / 10), r = rev(k);
  const o = (x: number, n: 10 | 100, why: string, ok = false): Opt => ({ label: `${x} of ${n === 10 ? "10 strips" : "100 small squares"} shaded`, pic: grid(n, [x]), ok, why });
  return pickOne(rnd, level, `Which model shows ${D(k)}?`, [o(k, 100, `${D(k)} is ${k} hundredths: ${k} of the 100 small squares.`, true), o(100 - k, 100, `It shows ${D(100 - k)}: the shaded and the white parts are swapped.`), o(r, 100, `It shows ${D(r)}: the digits are swapped.`), o(t, 10, `It shows ${D(10 * t)}, only the tenths.`)]);
};
const dmWhole: Gen = (rnd, level) => {
  const w = int(rnd, 1, 2), k = hunK(rnd), v = 100 * w + k;
  return dq(level, "Each square is one whole. What decimal does the model show?", v, [[k, "That leaves out the whole squares."], [100 * (w + 1) + k, "That counts the partly shaded square as a whole too."], [100 * w + 100 - k, "That counts the small squares that are not shaded."], [10 * v, "That puts the decimal point in the wrong place."]], `${w} whole ${w === 1 ? "square" : "squares"} and ${k} hundredths: ${D(v)}.`, { pic: grid(100, [...Array(w).fill(100), k]) });
};
const dmBlank: Gen = (rnd, level) => {
  const w = int(rnd, 2, 9), k = tenK(rnd);
  return nq(level, `${D(100 * w + 10 * k)} = ${w} ___/100. What number goes in the blank?`, 10 * k, [[k, `That keeps ${k}; each tenth is 10 hundredths.`], [k + 10, `That adds 10; multiply ${k} by 10.`], [100 * k, "That multiplies by 100; each tenth is only 10 hundredths."], [10 * k + w, "That adds the whole number."]], `${D(10 * k)} is ${k} tenths, and ${k} tenths are ${10 * k} hundredths: ${D(100 * w + 10 * k)} = ${w} ${f100(10 * k)}.`);
};

// ==== 12.1.2 Convert fractions and mixed numbers to decimals ====
const cvTenths: Gen = (rnd, level) => {
  const k = re(() => { const x = tenK(rnd); return x !== 1 ? x : undefined; });
  return dq(level, `Write ${k}/10 as a decimal.`, 10 * k, [[k, "That makes it hundredths; a bottom number of 10 means tenths, one place after the point."], [100 * k + 10, "That writes the top and the bottom numbers with a point between them."], [100 * k, `That leaves out the decimal point: ${k} is ${k} wholes.`], [10 * k + 10, "That is one tenth too many."]], `${k}/10 is ${k} tenths: ${D(10 * k)}.`);
};
const cvHund: Gen = (rnd, level) => {
  const k = hunK(rnd);
  return dq(level, `Write ${k}/100 as a decimal.`, k, [[10 * k, `That makes it tenths: ${k}/100 is hundredths, two places after the point.`], [rev(k), "That swaps the two digits."], [100 * k + 10, "That writes the top and the bottom numbers with a point between them."], [k + 10, "That is one tenth too many."]], `${k}/100 is ${k} hundredths: ${D(k)}.`);
};
const cvZero: Gen = (rnd, level) => {
  const k = re(() => { const x = tenK(rnd); return x !== 1 ? x : undefined; });
  return dq(level, `Write ${k}/100 as a decimal.`, k, [[10 * k, `That leaves out the zero: ${k} hundredths need a 0 in the tenths place.`], [100 * k, `That is ${k} wholes.`], [100 * k + 10, "That writes the top and the bottom numbers with a point between them."], [k + 10, "That is one tenth too many."]], `${k}/100 is 0 tenths and ${k} hundredths: ${D(k)}.`);
};
const cvMixT: Gen = (rnd, level) => {
  const w = int(rnd, 2, 9), t = re(() => { const x = tenK(rnd); return x !== w ? x : undefined; });
  return dq(level, `Write ${w} ${t}/10 as a decimal.`, 100 * w + 10 * t, [[100 * w + t, `That puts ${t} in the hundredths place; ${t}/10 is ${t} tenths.`], [10 * w + t, "That puts the whole number after the point."], [100 * t + 10 * w, "That swaps the whole number and the tenths."], [100 * w + 10 * t + 10, "That is one tenth too many."]], `${w} wholes and ${t} tenths: ${D(100 * w + 10 * t)}.`);
};
const cvMixH: Gen = (rnd, level) => {
  const w = int(rnd, 10, 19), r = tenK(rnd);
  return dq(level, `Write ${w} ${r}/100 as a decimal.`, 100 * w + r, [[100 * w + 10 * r, `That leaves out the zero: ${r} hundredths need a 0 in the tenths place.`], [100 * r + w, "That swaps the whole number and the hundredths."], [10 * w + r, "That puts the decimal point one place too far left."], [100 * w + r + 10, "That is one tenth too many."]], `${w} wholes, 0 tenths and ${r} hundredths: ${D(100 * w + r)}.`);
};
const cvBack: Gen = (rnd, level) => {
  const w = int(rnd, 2, 9), k = hunK(rnd), t = Math.floor(k / 10);
  return fq(level, `Write ${D(100 * w + k)} as a mixed number.`, `${w} ${f100(k)}`, [[`${w} ${k}/10`, "Two places after the point are hundredths, so the bottom number is 100."], [`${10 * w + t} ${k % 10}/10`, "That moves the decimal point."], [`${w} ${f100(rev(k))}`, "That swaps the digits after the point."], [`${w + 1} ${f100(k)}`, "That is one whole too many."]], `${D(100 * w + k)} is ${w} wholes and ${k} hundredths: ${w} ${f100(k)}.`);
};

// ==== 12.1.3 What decimal number is illustrated? ====
const ilTenW: Gen = (rnd, level) => {
  const w = int(rnd, 1, 2), k = tenK(rnd), v = 100 * w + 10 * k;
  return dq(level, "Each square is one whole. What decimal is shown?", v, [[10 * k, "That leaves out the whole squares."], [100 * (w + 1) + 10 * k, "That counts the partly shaded square as a whole too."], [100 * w + k, "That reads the strips as hundredths; each strip is one tenth."], [v + 10, "That is one strip too many."]], `${w} whole ${w === 1 ? "square" : "squares"} and ${k} tenths: ${D(v)}.`, { pic: grid(10, [...Array(w).fill(10), k]) });
};
const ilZero: Gen = (rnd, level) => {
  const k = re(() => { const x = tenK(rnd); return x !== 1 ? x : undefined; });
  return dq(level, "What decimal is shown?", k, [[10 * k, `That leaves out the zero: ${k} small squares are ${k} hundredths, not ${k} tenths.`], [100 - k, "That counts the small squares that are not shaded."], [100 * k, `That is ${k} wholes.`], [k + 10, "That is one column too many."]], `${k} of 100 small squares: ${f100(k)}, which is ${D(k)}.`, { pic: grid(100, [k]) });
};
const ilWZero: Gen = (rnd, level) => {
  const w = int(rnd, 1, 2), k = re(() => { const x = tenK(rnd); return x !== 1 ? x : undefined; }), v = 100 * w + k;
  return dq(level, "Each square is one whole. What decimal is shown?", v, [[100 * w + 10 * k, "That leaves out the zero in the tenths place."], [k, "That leaves out the whole squares."], [100 * (w + 1) + k, "That counts the partly shaded square as a whole too."], [v + 10, "That is one column too many."]], `${w} whole ${w === 1 ? "square" : "squares"}, 0 tenths and ${k} hundredths: ${D(v)}.`, { pic: grid(100, [...Array(w).fill(100), k]) });
};
const ilDot: Gen = (rnd, level) => {
  const w = int(rnd, 1, 9), k = re(() => { const x = tenK(rnd); return x !== 5 ? x : undefined; }), a = 100 * w, t = a + 10 * k;
  return dq(level, "What decimal does the dot show?", t, lineSlips(a, a + 100, 10, t), `${tickWhy(10, a)} The dot is ${k} ${k === 1 ? "tick" : "ticks"} past ${D(a)}: ${D(t)}.`, { pic: lineP(a, a + 100, 10, { dot: t }) });
};
const ilWhite: Gen = (rnd, level) => {
  const k = hunK(rnd, 21), u = 100 - k;
  return dq(level, "What decimal of the square is NOT shaded?", u, [[k, "That is the shaded part."], [u + 10, "That is one column too many."], [u - 10, "That is one column too few."], [rev(u), "That swaps the two digits."], [u + 1, "That is one small square too many."], [u - 1, "That is one small square too few."]], `${k} of the 100 small squares are shaded, so ${u} are white: ${D(u)}.`, { pic: grid(100, [k]) });
};
const ilTenHund: Gen = (rnd, level) => {
  const k = re(() => { const x = tenK(rnd); return x !== 5 ? x : undefined; });
  return fq(level, "Which fraction with a bottom number of 100 does the model show?", f100(10 * k), [[f100(k), "That reads each strip as one hundredth; each strip is 10 hundredths."], [f100(100 - 10 * k), "That is the part not shaded."], [f100(10 * k + 10), "That is one strip too many."], [f100(10 * k - 10), "That is one strip too few."]], `${k} tenths are shaded, and each tenth is 10 hundredths: ${f10(10 * k)} = ${f100(10 * k)}.`, { pic: grid(10, [k]) });
};

// ==== 12.2.1 Graph decimals on number lines ====
const tenthSlips = (a: number, t: number) => [t + 10, t - 10, a + 100 - (t - a), a + (t - a) / 10, t + 20, t - 20];
const gdTen0: Gen = (rnd, level) => re(() => { const k = tenK(rnd), t = 10 * k; return ptsQ(rnd, level, `Which point shows ${D(t)}?`, 0, 100, 10, t, tenthSlips(0, t), tickWhy(10, 0)); });
const gdTenW: Gen = (rnd, level) => re(() => { const w = int(rnd, 2, 9), a = 100 * w, t = a + 10 * tenK(rnd); return ptsQ(rnd, level, `Which point shows ${D(t)}?`, a, a + 100, 10, t, tenthSlips(a, t), tickWhy(10, a)); });
/** "What decimal does point B show?" on a line: the other points are slips too. */
function readPt(rnd: Rnd, level: Level, a: number, b: number, by: number, t: number): Question | undefined {
  const others = shuffled(rnd, ticksOf(a, b, by).filter((v) => v !== t && v !== a && v !== b)).slice(0, 2), vs = [t, ...others].sort((x, y) => x - y), L = LET[vs.indexOf(t)];
  return dq(level, `What decimal does point ${L} show?`, t, [...lineSlips(a, b, by, t).slice(0, 4), ...others.map((v): Cand => [v, `That is point ${LET[vs.indexOf(v)]}.`])], `${tickWhy(by, a)} Point ${L} is ${(t - a) / by} ticks past ${D(a)}: ${D(t)}.`, { pic: lineP(a, b, by, { pts: vs.map((v, i): [number, string] => [v, LET[i]]) }) });
}
const gdRead: Gen = (rnd, level) => re(() => { const a = 100 * int(rnd, 1, 9), t = a + 10 * int(rnd, 2, 8); return readPt(rnd, level, a, a + 100, 10, t); });
const hunSlips = (a: number, t: number) => [t + 1, t - 1, a + 10 - (t - a), t + 2, t - 2, t + 10];
const gdHund: Gen = (rnd, level) => re(() => { const a = 10 * int(rnd, 1, 8), t = a + int(rnd, 1, 9); return ptsQ(rnd, level, `Which point shows ${D(t)}?`, a, a + 10, 1, t, hunSlips(a, t), tickWhy(1, a)); });
const gdTwo: Gen = (rnd, level) => re(() => { const t = 100 + 10 * tenK(rnd); return ptsQ(rnd, level, `Which point shows ${D(t)}?`, 0, 200, 10, t, [t - 100, 200 - t, t + 10, t - 10, t + 100], tickWhy(10, 0)); });
const gdReadH: Gen = (rnd, level) => re(() => { const a = 100 * int(rnd, 2, 9) + 10 * int(rnd, 1, 8), t = a + int(rnd, 2, 8); return readPt(rnd, level, a, a + 10, 1, t); });

// ==== 12.2.2 Decimal number lines ====
const box = (a: number, b: number, by: number, t: number, why: string, level: Level, labs?: number[]) =>
  dq(level, "What decimal goes in the box?", t, lineSlips(a, b, by, t), `${why} The box is ${(t - a) / by} ${(t - a) / by === 1 ? "tick" : "ticks"} past ${D(a)}: ${D(t)}.`, { pic: lineP(a, b, by, { ask: t, ...(labs ? { labs } : {}) }) });
const dlTen0: Gen = (rnd, level) => { const k = re(() => { const x = int(rnd, 2, 9); return x !== 5 ? x : undefined; }); return box(0, 100, 10, 10 * k, tickWhy(10, 0), level); };
const dlTenW: Gen = (rnd, level) => { const a = 100 * int(rnd, 2, 9), k = re(() => { const x = int(rnd, 2, 9); return x !== 5 ? x : undefined; }); return box(a, a + 100, 10, a + 10 * k, tickWhy(10, a), level); };
const dlHund: Gen = (rnd, level) => { const a = 10 * int(rnd, 1, 9), j = re(() => { const x = int(rnd, 2, 8); return x !== 5 ? x : undefined; }); return box(a, a + 10, 1, a + j, tickWhy(1, a), level); };
const dlOff: Gen = (rnd, level) => { const a = 100 * int(rnd, 1, 8) + 10 * int(rnd, 1, 5), j = re(() => { const x = int(rnd, 2, 8); return (a + 10 * x) % 100 ? x : undefined; }); return box(a, a + 100, 10, a + 10 * j, `${tickWhy(10, a)} Look for the whole number on the way.`, level); };
const dlHund20: Gen = (rnd, level) => { const a = 100 * int(rnd, 1, 9) + 10 * int(rnd, 1, 7), j = re(() => { const x = int(rnd, 3, 17); return x !== 10 ? x : undefined; }); return box(a, a + 20, 1, a + j, tickWhy(1, a), level); };
const dlCount: Gen = (rnd, level) => {
  const x = re(() => { const v = 10 * int(rnd, 1, 7) + int(rnd, 1, 9); return v; }), y = 10 * int(rnd, Math.floor(x / 10) + 1, Math.min(9, Math.floor(x / 10) + 3)), d = y - x;
  return nq(level, `How many hundredths are there from ${D(x)} to ${D(y)}?`, d, [[Math.abs(y / 10 - x), `That reads ${D(y)} as ${y / 10} hundredths; it is ${y} hundredths.`], [d + 1, "That counts the ticks, not the spaces between them."], [Math.floor(y / 10) - Math.floor(x / 10), "That counts only the tenths."], [d + 10, "That is one tenth too many."]], `${D(y)} is ${y} hundredths and ${D(x)} is ${x} hundredths: ${y} minus ${x} is ${d}.`);
};

// ==== 12.2.3 Graph fractions as decimals on number lines ====
const gfTen: Gen = (rnd, level) => re(() => { const k = tenK(rnd), t = 10 * k; return ptsQ(rnd, level, `Which point shows ${f10(t)}?`, 0, 100, 10, t, tenthSlips(0, t), `${f10(t)} is ${D(t)}. ${tickWhy(10, 0)}`); });
const gfName: Gen = (rnd, level) => {
  const k = re(() => { const x = int(rnd, 2, 8); return x !== 5 ? x : undefined; }), t = 10 * k;
  return fq(level, "Point A shows a fraction. Which fraction is it?", f10(t), [[f100(k), "Each tick is a tenth, not a hundredth."], [f10(100 - t), "That counts the ticks from 1."], [f10(t + 10), "That is one tick too far."], [f10(t - 10), "That is one tick too short."]], `Point A is ${k} ticks past 0, and each tick is ${D(10)}: ${D(t)}, which is ${f10(t)}.`, { pic: lineP(0, 100, 10, { pts: [[t, "A"]] }) });
};
const gfMixT: Gen = (rnd, level) => re(() => { const w = int(rnd, 1, 9), a = 100 * w, k = tenK(rnd), t = a + 10 * k; return ptsQ(rnd, level, `Which point shows ${w} ${f10(10 * k)}?`, a, a + 100, 10, t, tenthSlips(a, t), `${w} ${f10(10 * k)} is ${D(t)}. ${tickWhy(10, a)}`); });
const gfHund: Gen = (rnd, level) => re(() => { const a = 10 * int(rnd, 1, 8), t = a + int(rnd, 1, 9); return ptsQ(rnd, level, `Which point shows ${f100(t)}?`, a, a + 10, 1, t, hunSlips(a, t), `${f100(t)} is ${D(t)}. ${tickWhy(1, a)}`); });
const gfMixH: Gen = (rnd, level) => re(() => { const w = int(rnd, 1, 9), a = 100 * w + 10 * int(rnd, 1, 8), t = a + int(rnd, 1, 9); return ptsQ(rnd, level, `Which point shows ${w} ${f100(t - 100 * w)}?`, a, a + 10, 1, t, hunSlips(a, t), `${w} ${f100(t - 100 * w)} is ${D(t)}. ${tickWhy(1, a)}`); });
const gfHundOnTen: Gen = (rnd, level) => re(() => { const k = tenK(rnd), t = 10 * k; return ptsQ(rnd, level, `Which point shows ${f100(t)}?`, 0, 100, 10, t, [t + 10, t - 10, 100 - t, t + 20, t - 20], `${f100(t)} = ${f10(t)}, which is ${D(t)}. ${tickWhy(10, 0)}`); });

// ==== 12.3.1 Compare decimals using models ====
/** "x > y": the true comparison of the two models (in the order A, B) and its false forms. */
const cmpQ = (level: Level, question: string, x: number, y: number, why: string, extra: Partial<Question>) => {
  const s = sgn(x, y), o = s === ">" ? "<" : ">";
  return tq(level, question, `${D(x)} ${s} ${D(y)}`, [[`${D(x)} ${o} ${D(y)}`, "The sign points the wrong way."], [`${D(y)} ${s} ${D(x)}`, "That swaps the numbers but keeps the sign."], [`${D(x)} = ${D(y)}`, "The two decimals are not equal."]], why, extra);
};
const cmWhy = (x: number, y: number) => `${D(x)} is ${x} hundredths and ${D(y)} is ${y} hundredths, so ${D(x)} ${sgn(x, y)} ${D(y)}.`;
const AB = ["A", "B"];
const cmTen: Gen = (rnd, level) => { const [x, y] = shuffled(rnd, [1, 2, 3, 4, 5, 6, 7, 8, 9]); return cmpQ(level, "Model A and model B show two decimals. Which comparison is true?", 10 * x, 10 * y, `Model A shows ${x} tenths and model B ${y} tenths, so ${D(10 * x)} ${sgn(x, y)} ${D(10 * y)}.`, { pic: grid(10, [x, y], AB) }); };
const cmHund: Gen = (rnd, level) => { const x = hunK(rnd), y = re(() => { const v = hunK(rnd); return v !== x && Math.abs(v - x) < 40 ? v : undefined; }); return cmpQ(level, "Model A and model B show two decimals. Which comparison is true?", x, y, cmWhy(x, y), { pic: grid(100, [x, y], AB) }); };
const cmMore: Gen = (rnd, level) => {
  const [x, y] = re(() => { const p = hunK(rnd), q = hunK(rnd); return p - q >= 12 && Math.floor(p / 10) !== Math.floor(q / 10) ? [p, q] : undefined; }), d = x - y;
  return nq(level, "How many more hundredths are shaded in model A than in model B?", d, [[x + y, "That adds the two models."], [Math.floor(x / 10) - Math.floor(y / 10), "That counts only the full columns."], [d + 10, "That is one column too many."], [d - 10, "That is one column too few."]], `Model A has ${x} hundredths and model B ${y}: ${x} minus ${y} is ${d}.`, { pic: grid(100, [x, y], AB) });
};
const cmTenHund: Gen = (rnd, level) => {
  const [x, y] = re(() => { const t = int(rnd, 2, 8), h = hunK(rnd); return h % 10 > t && Math.floor(h / 10) !== t ? [10 * t, h] : undefined; });
  const [p, q] = rnd() < 0.5 ? [x, y] : [y, x];
  return cmpQ(level, `Model A and model B show two decimals. Is ${D(p)} greater or less than ${D(q)}? Which comparison is true?`, p, q, `${cmWhy(p, q)} Compare the tenths first.`, { pic: grid(100, [p, q], AB) });
};
/** "Which decimal is between x and y?": one inside, three outside or on the ends. */
function between(rnd: Rnd, level: Level, question: string, x: number, y: number, extra: Partial<Question>): Question | undefined {
  if (y - x < 3) return undefined;
  const r = x + int(rnd, 1, y - x - 1), outs: Cand[] = shuffled(rnd, [[x - int(rnd, 1, 4), `It is less than ${D(x)}.`], [y + int(rnd, 1, 4), `It is greater than ${D(y)}.`], [x, `It is ${D(x)} itself, not between.`], [y, `It is ${D(y)} itself, not between.`], [r % 10 ? 100 * Math.floor(r / 100) + rev(r % 100) : 0, "Its digits are swapped, and it is not between."]] as Cand[]);
  const ok = outs.filter(([v]) => v > 0 && (v <= x || v >= y));
  if (ok.length < 3) return undefined;
  return dq(level, question, r, ok, `${D(x)} < ${D(r)} < ${D(y)}: ${r} hundredths is between ${x} and ${y} hundredths.`, extra);
}
const cmBetween: Gen = (rnd, level) => re(() => { const x = hunK(rnd), y = hunK(rnd); return x < y && y - x <= 30 ? between(rnd, level, "Which decimal is greater than model A and less than model B?", x, y, { pic: grid(100, [x, y], AB) }) : undefined; });
const cmWho: Gen = (rnd, level) => {
  const [A, B] = two(rnd), [x, y] = re(() => { const t = int(rnd, 3, 9), h = hunK(rnd); return h < 10 * t && h % 10 > t && 10 * t - h >= 2 ? [10 * t, h] : undefined; }), d = x - y;
  return tq(level, `${A} shaded ${D(x)} of square A. ${B} shaded ${D(y)} of square B, the same size. Who shaded more, and by how many hundredths?`, `${A}, by ${d}`, [[`${B}, by ${d}`, `${B} shaded less.`], [`${B}, by ${y - x / 10}`, `That reads ${D(x)} as ${x / 10} hundredths; it is ${x} hundredths.`], [`${A}, by ${d + 10}`, "That is one tenth too many."], [`${A}, by ${d + 1}`, "That is one hundredth too many."]], `${D(x)} is ${x} hundredths and ${D(y)} is ${y}: ${A} shaded ${d} hundredths more.`, { pic: grid(100, [x, y], AB) });
};

// ==== 12.3.2 Compare decimal numbers ====
const cpTrue: Gen = (rnd, level) => {
  const [x, y] = re(() => { const w = int(rnd, 1, 9), t = int(rnd, 1, 8), h = hunK(rnd); return h % 10 > t && Math.floor(h / 10) < t ? [100 * w + 10 * t, 100 * w + h] : undefined; });
  const [p, q] = rnd() < 0.5 ? [x, y] : [y, x];
  return cmpQ(level, "Which comparison is true?", p, q, `Compare place by place: the wholes are the same, then the tenths: ${D(p)} ${sgn(p, q)} ${D(q)}.`, {});
};
const cpMost: Gen = (rnd, level) => {
  const t = int(rnd, 3, 8), h = re(() => { const v = hunK(rnd); return Math.floor(v / 10) === t - 1 && v % 10 > t ? v : undefined; });
  const vs = [10 * t, h, h % 10, 10 * (t - 1)];
  return tq(level, `Which decimal is the greatest: ${shuffled(rnd, vs).map(D).join(", ")}?`, D(10 * t), vs.slice(1).map((v): TCand => [D(v), `${D(v)} is ${v} hundredths, less than ${D(10 * t)}, which is ${10 * t} hundredths.`]), `Compare the tenths first: ${t} tenths is the most.`);
};
const cpLess: Gen = (rnd, level) => {
  const w = int(rnd, 1, 9), s = int(rnd, 2, 8), t = 100 * w + 10 * s, r = t - int(rnd, 1, 9);
  const big: Cand[] = shuffled(rnd, [[t + int(rnd, 1, 9), `${D(t)} has ${s} tenths, the same as it, and then more hundredths.`], [t + 10, `It has more tenths than ${D(t)}.`], [100 * (w + 1), `It has more wholes than ${D(t)}.`], [t + 20 + int(rnd, 1, 9), `It has more tenths than ${D(t)}.`]] as Cand[]);
  return dq(level, `Which decimal is less than ${D(t)}?`, r, big, `${D(r)} has fewer tenths than ${D(t)}: ${D(r)} < ${D(t)}.`);
};
const order = (vs: number[], up: boolean, money = false) => [...vs].sort((x, y) => (up ? x - y : y - x)).map(money ? usd : D).join(", ");
function orderQ(rnd: Rnd, level: Level, vs: number[], up: boolean, money: boolean): Question {
  const F = money ? usd : D, right = order(vs, up, money), s = [...vs].sort((x, y) => (up ? x - y : y - x));
  const byDigits = [...vs].sort((x, y) => (up ? 1 : -1) * (+String(x % 100).replace(/0$/, "") - +String(y % 100).replace(/0$/, "")) || x - y).map(F).join(", ");
  const c: TCand[] = shuffled(rnd, [[byDigits, "That orders the digits after the point as whole numbers; compare the tenths first."], [order(vs, !up, money), `That is from ${up ? "greatest to least" : "least to greatest"}.`], [[s[1], s[0], s[2]].map(F).join(", "), "The first two are swapped."], [[s[0], s[2], s[1]].map(F).join(", "), "The last two are swapped."]] as TCand[]);
  return tq(level, `Which list is in order from ${up ? "least to greatest" : "greatest to least"}?`, right, c, `Compare place by place: ${right}.`);
}
const cpOrder: Gen = (rnd, level) => re(() => {
  const w = int(rnd, 0, 4), a = int(rnd, 3, 8), vs = [100 * w + 10 * a, 100 * w + 10 * (a - 2) + int(rnd, 1, 9), 100 * w + 10 * (a - 1) + int(rnd, 1, 9)];
  return new Set(vs).size === 3 && vs.every((v) => v > 0) ? orderQ(rnd, level, vs, rnd() < 0.5, false) : undefined;
});
const cpDigit: Gen = (rnd, level) => re(() => {
  const w = int(rnd, 1, 9), a = int(rnd, 3, 7), b = int(rnd, 0, 9), h = int(rnd, 1, 9), t = 100 * w + 10 * a + b, ans = h < b ? a : a - 1;
  if (ans < 3 || ans > 6) return undefined;
  const cs: Cand[] = [a + 1, ans === a ? a - 1 : a, ans + 1, ans - 1, ans + 2, ans - 2, ans + 3, ans - 3].filter((d) => d >= 0 && d <= 9 && d !== ans).map((d): Cand => [d, d > ans ? `${w}.${d}${h} is not less than ${D(t)}.` : `A greater digit still works: ${w}.${ans}${h} < ${D(t)}.`]);
  return nq(level, `${w}.□${h} < ${D(t)}. What is the greatest digit that can go in the box?`, ans, cs, `Try the digits from 9 down: ${w}.${ans}${h} < ${D(t)} is the first true one.`);
});
const cpLeast: Gen = (rnd, level) => re(() => {
  const w = int(rnd, 1, 9), p = int(rnd, 1, 8), q = re(() => { const x = int(rnd, 1, 9); return x !== p ? x : undefined; });
  const vs = [100 * w + p, 100 * w + 10 * p, 100 * w + 10 * p + q, 100 * w + 10 * q + p];
  if (new Set(vs).size < 4) return undefined;
  const lo = Math.min(...vs);
  return tq(level, `Which is the least: ${shuffled(rnd, vs).map(D).join(", ")}?`, D(lo), vs.filter((v) => v !== lo).map((v): TCand => [D(v), `${D(v)} is greater than ${D(lo)}: compare the tenths, then the hundredths.`]), `${D(lo)} has the fewest tenths and hundredths.`);
});

// ==== 12.3.3 Compare money amounts ====
const mGreat: Gen = (rnd, level) => re(() => {
  const w = int(rnd, 2, 9), a = int(rnd, 1, 8), b = re(() => { const x = int(rnd, 1, 9); return x !== a ? x : undefined; });
  const vs = [100 * w + 10 * a + b, 100 * w + 10 * b + a, 100 * w + a, 100 * (w - 1) + 90 + int(rnd, 1, 9)], hi = Math.max(...vs);
  if (new Set(vs).size < 4) return undefined;
  return tq(level, `Which amount is the greatest: ${shuffled(rnd, vs).map(usd).join(", ")}?`, usd(hi), vs.filter((v) => v !== hi).map((v): TCand => [usd(v), `${usd(v)} is less than ${usd(hi)}.`]), "Compare the dollars first, then the dimes, then the pennies.");
});
const BILLS = [1, 5, 10];
const COINS: Coin[] = ["q", "d", "n", "p"];
const VAL: Record<string, number> = { q: 25, d: 10, n: 5, p: 1 };
const mCash: Gen = (rnd, level) => re(() => {
  const [A, B] = two(rnd), bills = shuffled(rnd, [...BILLS, 1, 5]).slice(0, int(rnd, 2, 3)).sort((x, y) => y - x), coins = Array.from({ length: int(rnd, 3, 5) }, () => pick(rnd, COINS)).sort((x, y) => COINS.indexOf(x) - COINS.indexOf(y));
  const x = bills.reduce((s, v) => s + 100 * v, 0) + coins.reduce((s, c) => s + VAL[c], 0), d = int(rnd, 3, 60), y = rnd() < 0.5 ? x + d : x - d;
  if (y <= 0 || coins.filter((c) => c === "p").length > 2) return undefined;
  const [W, Lo] = x > y ? [A, B] : [B, A];
  return tq(level, `${A} has the money in the picture. ${B} has ${usd(y)}. Who has more money, and how much more?`, `${W}, ${usd(d)}`, [[`${Lo}, ${usd(d)}`, `${Lo} has less money.`], [`${W}, ${usd(d + 10)}`, "That is 10 cents too much."], [`${W}, ${usd(d + 100)}`, "That is one dollar too much."], [`${Lo}, ${usd(d + 10)}`, `${Lo} has less money.`]], `${A} has ${usd(x)}: ${x > y ? `${usd(x)} − ${usd(y)}` : `${usd(y)} − ${usd(x)}`} = ${usd(d)}.`, { pic: { kind: "cash", bills, coins } });
});
const mDiff: Gen = (rnd, level) => re(() => {
  const [A, B] = two(rnd), w = int(rnd, 10, 30), a = int(rnd, 1, 9), b = int(rnd, 1, 9);
  if (a === b) return undefined;
  const [x, y] = 10 * a > b ? [100 * w + 10 * a, 100 * w + b] : [100 * w + b, 100 * w + 10 * a], d = x - y;
  return mq(level, `${A} has ${usd(x)}. ${B} has ${usd(y)}. How much more money does ${A} have?`, d, [[x + y, "That adds the two amounts."], [d + 10, "That is 10 cents too much."], [d - 10, "That is 10 cents too little."], [d + 100, "That is one dollar too much."]], `${usd(x)} − ${usd(y)} = ${usd(d)}.`);
});
const ITEMS = ["pen", "notebook", "kite", "ball", "yo-yo", "puzzle", "cap", "book", "paint set", "lantern", "flashlight", "game", "mug", "toy car", "jump rope", "card set"];
const BIG = ["backpack", "lamp", "chess set", "jacket", "tent", "telescope", "keyboard", "guitar"];
const priceList = (rnd: Rnd, n: number, lo: number, hi: number, ok: (ps: number[]) => boolean = () => true): [string[], number[]] => re(() => {
  const its = shuffled(rnd, ITEMS).slice(0, n), ps = its.map(() => 5 * int(rnd, lo / 5, hi / 5) + (rnd() < 0.5 ? int(rnd, 0, 4) : 0));
  return new Set(ps).size === n && ok(ps) ? [its, ps] : undefined;
});
const tableP = (its: string[], ps: number[]): CountPic => ({ kind: "table", head: ["Item", "Price"], rows: its.map((t, i): [string, number] => [t, ps[i]]), money: true });
const mLeast: Gen = (rnd, level) => re(() => {
  const w = int(rnd, 2, 8), a = int(rnd, 1, 8), b = re(() => { const x = int(rnd, 1, 9); return x !== a ? x : undefined; });
  const ps = shuffled(rnd, [100 * w + b, 100 * w + 10 * a, 100 * w + 10 * b + a, 100 * w + 10 * a + b]);
  if (new Set(ps).size < 4) return undefined;
  const its = shuffled(rnd, ITEMS).slice(0, 4), lo = ps.indexOf(Math.min(...ps));
  return tq(level, "Use the price list. Which item costs the least?", `the ${its[lo]}`, its.filter((_, i) => i !== lo).map((t): TCand => [`the ${t}`, `The ${t} costs ${usd(ps[its.indexOf(t)])}, more than ${usd(ps[lo])}.`]), `The ${its[lo]} costs ${usd(ps[lo])}: compare the dollars, then the dimes, then the pennies.`, { pic: tableP(its, ps) });
});
const mBetween: Gen = (rnd, level) => re(() => {
  const x = 100 * int(rnd, 10, 40) + 10 * int(rnd, 1, 5), y = x + 10 * int(rnd, 2, 4), r = x + int(rnd, 1, y - x - 1);
  const c: Cand[] = shuffled(rnd, [[x - int(rnd, 1, 9), `It is less than ${usd(x)}.`], [y + int(rnd, 1, 9), `It is more than ${usd(y)}.`], [r + 100, "It has one dollar too many."], [r - 100, "It has one dollar too few."]] as Cand[]);
  return mq(level, `Which amount is more than ${usd(x)} and less than ${usd(y)}?`, r, c, `${usd(x)} < ${usd(r)} < ${usd(y)}.`);
});
const mOrder: Gen = (rnd, level) => re(() => {
  const w = int(rnd, 5, 40), a = int(rnd, 3, 8), vs = [100 * w + 10 * a, 100 * w + 10 * (a - 2) + int(rnd, 1, 9), 100 * w + 10 * (a - 1) + int(rnd, 1, 9)];
  return new Set(vs).size === 3 ? orderQ(rnd, level, vs, false, true) : undefined;
});

// ==== 12.3.4 Compare decimals on number lines ====
const lnTrue: Gen = (rnd, level) => {
  const w = int(rnd, 0, 5), [x, y] = shuffled(rnd, [1, 2, 3, 4, 6, 7, 8, 9]).map((k) => 100 * w + 10 * k);
  return cmpQ(level, "Point A and point B show two decimals. Which comparison is true?", x, y, `The point farther right is greater: ${D(x)} ${sgn(x, y)} ${D(y)}.`, { pic: lineP(100 * w, 100 * w + 100, 10, { pts: [[x, "A"], [y, "B"]] }) });
};
const lnMost: Gen = (rnd, level) => {
  const w = int(rnd, 1, 9), a = 100 * w, vs = shuffled(rnd, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4).map((k) => a + 10 * k).sort((x, y) => x - y), most = rnd() < 0.5;
  const t = most ? vs[3] : vs[0], L = (v: number) => LET[vs.indexOf(v)];
  return tq(level, `Which point shows the ${most ? "greatest" : "least"} decimal?`, L(t), vs.filter((v) => v !== t).map((v): TCand => [L(v), `Point ${L(v)} is at ${D(v)}.`]), `On a number line, decimals grow to the right: point ${L(t)}, at ${D(t)}, is the ${most ? "farthest right" : "farthest left"}.`, { pic: lineP(a, a + 100, 10, { pts: vs.map((v): [number, string] => [v, L(v)]) }) });
};
const lnBetween: Gen = (rnd, level) => re(() => { const a = 10 * int(rnd, 1, 8), x = a + int(rnd, 1, 3), y = a + int(rnd, 6, 9); return between(rnd, level, "Which decimal is greater than point A and less than point B?", x, y, { pic: lineP(a, a + 10, 1, { pts: [[x, "A"], [y, "B"]] }) }); });
const lnLess: Gen = (rnd, level) => {
  const k = int(rnd, 3, 8), t = 100 + 10 * k, r = t - 10 * int(rnd, 1, 2) - int(rnd, 1, 9);
  return dq(level, "Which decimal is less than the decimal at point A?", r, shuffled(rnd, [[t + int(rnd, 1, 9), `It is ${D(t)} and some hundredths more, so it is greater.`], [t + 10, "It is one tick to the right of point A."], [200, "It is farther right on the line."], [t + 20 + int(rnd, 1, 9), "It is farther right on the line."]] as Cand[]), `Point A is at ${D(t)}; ${D(r)} is to its left, so ${D(r)} < ${D(t)}.`, { pic: lineP(0, 200, 10, { pts: [[t, "A"]] }) });
};
const lnApart: Gen = (rnd, level) => {
  const a = 100 * int(rnd, 1, 9) + 10 * int(rnd, 1, 7), x = a + int(rnd, 1, 6), y = a + int(rnd, 12, 19), d = y - x;
  return nq(level, "How many hundredths apart are point A and point B?", d, [[d + 1, "That counts the ticks, not the spaces."], [Math.abs((y % 10) - (x % 10)), "That takes only the hundredths digits."], [d + 10, "That is one tenth too many."], [d - 10, "That is one tenth too few."]], `Point A is at ${D(x)}, which is ${x} hundredths, and point B at ${D(y)}, ${y} hundredths: ${y} minus ${x} is ${d}.`, { pic: lineP(a, a + 20, 1, { pts: [[x, "A"], [y, "B"]] }) });
};
const lnNext: Gen = (rnd, level) => re(() => { const k = int(rnd, 1, 8), x = 10 * k; return between(rnd, level, "Point A and point B are next to each other. Which decimal is between them?", x, x + 10, { pic: lineP(0, 100, 10, { pts: [[x, "A"], [x + 10, "B"]] }) }); });

// ==== 12.4.1 Add fractions: denominators 10 and 100 ====
const addSlips = (a: number, b: number): TCand[] => [[`${a + b}/110`, "That adds the bottom numbers too; rename the tenths as hundredths first."], [f100(a + b), `That adds ${a} tenths as if they were ${a} hundredths: ${a}/10 = ${10 * a}/100.`], [`${a + b}/10`, "That makes the answer tenths; the sum is in hundredths."], [f100(10 * a + b + 10), "That is one tenth too many."]];
const afSum: Gen = (rnd, level) => { const a = int(rnd, 1, 7), b = re(() => { const x = int(rnd, 11, 99 - 10 * a); return x % 10 ? x : undefined; }); return fq(level, `What is ${a}/10 + ${b}/100?`, f100(10 * a + b), addSlips(a, b), `${a}/10 = ${10 * a}/100, and ${10 * a} plus ${b} is ${10 * a + b}: ${f100(10 * a + b)}.`); };
const afRen: Gen = (rnd, level) => { const a = re(() => { const x = tenK(rnd); return x !== 1 ? x : undefined; }); return nq(level, `${a}/10 = ___/100. What number goes in the blank?`, 10 * a, [[a, `That keeps ${a}; each tenth is 10 hundredths.`], [a + 90, `That adds 90 to the top; multiply the top and the bottom by 10.`], [100 * a, "That multiplies by 100; multiply the top by 10, like the bottom."], [a + 10, "That adds 10; multiply by 10."]], `Multiply the top and the bottom by 10: ${a}/10 = ${10 * a}/100.`); };
const afPast: Gen = (rnd, level) => {
  const a = int(rnd, 5, 9), b = re(() => { const x = int(rnd, 101 - 10 * a, 99); return x % 10 && (10 * a + x) % 100 ? x : undefined; }), s = 10 * a + b;
  return fq(level, `What is ${a}/10 + ${b}/100? Write it as a mixed number.`, `1 ${f100(s - 100)}`, [[`2 ${f100(s - 100)}`, "That is one whole too many."], [`1 ${s - 100}/10`, "The part after the whole is in hundredths."], [`1 ${f100(s - 90)}`, "That is one tenth too many."], [`1 ${f100(s - 110)}`, "That is one tenth too few."]], `${a}/10 = ${10 * a}/100, and ${10 * a} plus ${b} is ${s} hundredths: ${f100(s)} = 1 ${f100(s - 100)}.`);
};
const afRevd: Gen = (rnd, level) => { const a = int(rnd, 1, 7), b = re(() => { const x = int(rnd, 11, 99 - 10 * a); return x % 10 ? x : undefined; }); return fq(level, `What is ${b}/100 + ${a}/10?`, f100(10 * a + b), addSlips(a, b), `${a}/10 = ${10 * a}/100, and ${b} plus ${10 * a} is ${10 * a + b}: ${f100(10 * a + b)}.`); };
const afMixed: Gen = (rnd, level) => {
  const w1 = int(rnd, 1, 6), w2 = int(rnd, 1, 6), a = int(rnd, 1, 7), b = re(() => { const x = int(rnd, 11, 99 - 10 * a); return x % 10 ? x : undefined; }), W = w1 + w2, s = 10 * a + b;
  return fq(level, `What is ${w1} ${a}/10 + ${w2} ${b}/100?`, `${W} ${f100(s)}`, [[`${W} ${f100(a + b)}`, `That adds ${a} tenths as ${a} hundredths.`], [`${W} ${a + b}/110`, "That adds the bottom numbers too."], [`${W + 1} ${f100(s)}`, "That is one whole too many."], [`${W - 1} ${f100(s)}`, "That is one whole too few."]], `Add the wholes: ${w1} plus ${w2} is ${W}. Then ${a}/10 = ${10 * a}/100, and ${10 * a} plus ${b} is ${s}: ${W} ${f100(s)}.`);
};
const afStory: Gen = (rnd, level) => {
  const [A, B] = two(rnd), a = int(rnd, 1, 6), b = re(() => { const x = int(rnd, 11, 99 - 10 * a); return x % 10 && 10 * a + x < 100 ? x : undefined; }), s = 10 * a + b, th = pick(rnd, ["fence", "wall", "mural", "banner"]);
  return dq(level, `${A} painted ${a}/10 of a ${th}. ${B} painted ${b}/100 of the same ${th}. What part of the ${th} did they paint in all? Write it as a decimal.`, s, [[a + b, `That adds ${a} tenths as ${a} hundredths.`], [100 - s, "That is the part not painted."], [s + 10, "That is one tenth too many."], [s - 10, "That is one tenth too few."]], `${a}/10 = ${10 * a}/100, and ${10 * a} plus ${b} is ${s}: ${f100(s)}, which is ${D(s)}.`);
};

// ==== 12.4.2 Identify fraction expressions with a particular sum ====
const expr = (a: number, b: number, da = 10, db = 100) => `${a}/${da} + ${b}/${db}`;
const exVal = (a: number, b: number, da: number, db: number) => (a * 100) / da + (b * 100) / db;
/** "Which expression has a sum of T hundredths?" a/10 + (T − 10a)/100 and the slips, each with another sum. */
function exQ(rnd: Rnd, level: Level, T: number, name: string): Question | undefined {
  const a = int(rnd, Math.max(1, Math.ceil((T - 99) / 10)), Math.min(9, Math.floor((T - 1) / 10))), b = T - 10 * a;
  if (b <= 0 || b > 99 || b % 10 === 0 || T - a > 99) return undefined;
  const c: [string, number, string][] = [
    [expr(a, T - a), exVal(a, T - a, 10, 100), `It adds ${a} tenths as ${a} hundredths.`], [expr(a + 1, b), exVal(a + 1, b, 10, 100), "It has one tenth too many."],
    [expr(a, b, 100, 100), exVal(a, b, 100, 100), `${a}/100 is ${a} hundredths, not ${a} tenths.`], [expr(a - 1, b), exVal(a - 1, b, 10, 100), "It has one tenth too few."],
  ];
  const ok = c.filter(([o, v]) => v !== T && !/^0\//.test(o) && !/ \+ 0\//.test(o)).map(([o, v, t]): TCand => [o, `${t} Its sum is ${D(v)}.`]);
  return ok.length >= 3 ? tq(level, `Which expression has a sum of ${name}?`, expr(a, b), shuffled(rnd, ok), `${a}/10 = ${10 * a}/100, and ${10 * a} plus ${b} is ${T} hundredths.`) : undefined;
}
const exHund: Gen = (rnd, level) => re(() => { const T = hunK(rnd, 21); return exQ(rnd, level, T, f100(T)); });
const exBlank: Gen = (rnd, level) => {
  const a = int(rnd, 1, 7), b = re(() => { const x = int(rnd, 11, 99 - 10 * a); return x % 10 ? x : undefined; }), T = 10 * a + b;
  return nq(level, `${a}/10 + ___/100 = ${f100(T)}. What number goes in the blank?`, b, [[T - a, `That takes away ${a} hundredths; ${a}/10 is ${10 * a} hundredths.`], [T, "That is the whole sum."], [T + 10 * a, "That adds instead of taking away."], [b + 10, "That is one tenth too many."]], `${a}/10 = ${10 * a}/100, and ${T} minus ${10 * a} is ${b}.`);
};
const exTenth: Gen = (rnd, level) => re(() => {
  const t = int(rnd, 3, 9), a = int(rnd, 1, t - 1), b = 10 * (t - a), c: TCand[] = shuffled(rnd, [[expr(a, t - a), `It adds ${a} tenths and ${t - a} hundredths: ${D(10 * a + t - a)}.`], [expr(a, b, 10, 10), `${b}/10 is ${b} tenths: the sum is ${D(10 * a + 10 * b)}.`], [expr(a, b, 100, 100), `${a}/100 is ${a} hundredths: the sum is ${D(a + b)}.`], [expr(a + 1, b), `It has one tenth too many: ${D(10 * a + 10 + b)}.`]] as TCand[]);
  return tq(level, `Which expression has a sum of ${f10(10 * t)}?`, expr(a, b), c, `${f10(10 * t)} = ${f100(10 * t)}, and ${a}/10 + ${b}/100 is ${10 * a} plus ${b} hundredths.`);
});
const exDec: Gen = (rnd, level) => re(() => { const T = hunK(rnd, 21); return exQ(rnd, level, T, D(T)); });
const exMixed: Gen = (rnd, level) => re(() => { const r = re(() => { const x = int(rnd, 1, 89); return x % 10 ? x : undefined; }); return exQ(rnd, level, 100 + r, `1 ${f100(r)}`); });
const exTens: Gen = (rnd, level) => {
  const a = int(rnd, 2, 8), b = re(() => { const x = int(rnd, 11, 99 - 10 * a); return x % 10 && x !== 10 * a ? x : undefined; }), T = 10 * a + b;
  return nq(level, `___/10 + ${b}/100 = ${f100(T)}. What number goes in the blank?`, a, [[T - b, `That is ${T - b} hundredths; write it as tenths.`], [a + 1, "That is one tenth too many."], [a - 1, "That is one tenth too few."], [Math.floor(T / 10), "That leaves out the hundredths you take away."]], `${T} minus ${b} is ${10 * a} hundredths, which is ${a}/10.`);
};

// ==== money word problems: stories, slips ====
const cents = (rnd: Rnd, lo: number, hi: number) => 5 * int(rnd, Math.ceil(lo / 5), Math.floor(hi / 5)) + int(rnd, 0, 4);
/** the smaller digit taken from the larger in every place */
const naive = (x: number, y: number) => +String(x).padStart(5, "0").split("").map((d, i) => Math.abs(+d - +String(y).padStart(5, "0")[i])).join("");
const addS = (p: number, q: number): Cand[] => [[(p % 100) + (q % 100) >= 100 ? p + q - 100 : p + q + 100, (p % 100) + (q % 100) >= 100 ? "That forgets the dollar made from the cents." : "That is one dollar too much."], [Math.abs(p - q), "That subtracts; this needs adding."], [p + q + 10, "That is 10 cents too much."], [p + q - 10, "That is 10 cents too little."]];
const subS = (p: number, q: number): Cand[] => [[naive(p, q), "That takes the smaller digit from the larger in each place; regroup instead."], [p + q, "That adds; this needs subtracting."], [p - q + 100, "That is one dollar too much."], [p - q - 10, "That is 10 cents too little."], [p - q + 10, "That is 10 cents too much."]];
const msAdd: Gen = (rnd, level) => { const A = who(rnd), [x, y] = shuffled(rnd, ITEMS), p = cents(rnd, 120, 690), q = cents(rnd, 120, 690); return mq(level, `${A} buys a ${x} for ${usd(p)} and a ${y} for ${usd(q)}. How much does ${A} spend in all?`, p + q, addS(p, q), `${usd(p)} + ${usd(q)} = ${usd(p + q)}.`); };
const msSub: Gen = (rnd, level) => re(() => { const A = who(rnd), x = pick(rnd, ITEMS), p = cents(rnd, 400, 990), q = cents(rnd, 110, p - 50); return p - q > 0 && naive(p, q) !== p - q ? mq(level, `${A} has ${usd(p)}. ${A} spends ${usd(q)} on a ${x}. How much money is left?`, p - q, subS(p, q), `${usd(p)} − ${usd(q)} = ${usd(p - q)}.`) : undefined; });
const msMore: Gen = (rnd, level) => { const [x, y] = shuffled(rnd, BIG), p = cents(rnd, 1210, 3490), q = cents(rnd, 860, 2490); return mq(level, `A ${x} costs ${usd(p)}. A ${y} costs ${usd(q)} more than the ${x}. How much does the ${y} cost?`, p + q, addS(p, q), `${usd(p)} + ${usd(q)} = ${usd(p + q)}.`); };
const msSaved: Gen = (rnd, level) => re(() => { const [A, B] = two(rnd), p = cents(rnd, 3010, 6090), q = cents(rnd, 1220, p - 300); return naive(p, q) !== p - q ? mq(level, `${A} saved ${usd(p)}. ${B} saved ${usd(q)}. How much more did ${A} save than ${B}?`, p - q, subS(p, q), `${usd(p)} − ${usd(q)} = ${usd(p - q)}.`) : undefined; });
const msPart: Gen = (rnd, level) => re(() => { const A = who(rnd), [x, y] = shuffled(rnd, ITEMS), p = cents(rnd, 210, 890), q = cents(rnd, 210, 890), T = p + q; return naive(T, p) !== q ? mq(level, `${A} spent ${usd(T)} on a ${x} and a ${y}. The ${x} cost ${usd(p)}. How much did the ${y} cost?`, q, [...subS(T, p).slice(0, 2), [T + p, "That adds; the price of the other item is what is left."], ...subS(T, p).slice(2)], `${usd(T)} − ${usd(p)} = ${usd(q)}.`) : undefined; });
const msZeros: Gen = (rnd, level) => { const A = who(rnd), x = pick(rnd, BIG), m = 100 * pick(rnd, [20, 30, 40, 50]), p = cents(rnd, 1110, m - 210); return mq(level, `${A} has ${usd(m)}. ${A} buys a ${x} for ${usd(p)}. How much money does ${A} have left?`, m - p, subS(m, p), `Regroup across the zeros: ${usd(m)} − ${usd(p)} = ${usd(m - p)}.`); };

// ==== 12.5.2 Find the change, price, or amount paid ====
const chg = (bill: number): Gen => (rnd, level) => re(() => { const A = who(rnd), x = pick(rnd, bill > 2000 ? BIG : ITEMS), p = cents(rnd, Math.max(110, bill / 5), bill - 60); return naive(bill, p) !== bill - p ? mq(level, `${A} buys a ${x} for ${usd(p)} and pays with a $${bill / 100} bill. How much change does ${A} get?`, bill - p, subS(bill, p), `The change is the bill minus the price: ${usd(bill)} − ${usd(p)} = ${usd(bill - p)}.`) : undefined; });
const chPrice: Gen = (rnd, level) => re(() => { const A = who(rnd), x = pick(rnd, ITEMS), c = cents(rnd, 120, 1690); return naive(2000, c) !== 2000 - c ? mq(level, `${A} pays for a ${x} with a $20 bill and gets ${usd(c)} in change. What is the price of the ${x}?`, 2000 - c, [[2000 + c, "That adds the change; the price is the bill minus the change."], ...subS(2000, c).slice(0, 1), ...subS(2000, c).slice(2)], `The price is the bill minus the change: $20.00 − ${usd(c)} = ${usd(2000 - c)}.`) : undefined; });
const chPaid: Gen = (rnd, level) => { const A = who(rnd), x = pick(rnd, ITEMS), b = 100 * pick(rnd, [5, 10, 20]), p = cents(rnd, Math.max(110, b / 4), b - 40), c = b - p; return mq(level, `A ${x} costs ${usd(p)}. ${A} pays and gets ${usd(c)} in change. How much did ${A} pay?`, b, [[Math.abs(p - c), "That subtracts; the amount paid is the price plus the change."], [b + 100, "That is one dollar too much."], [b - 100, "That forgets the dollar made from the cents."], [b + 10, "That is 10 cents too much."]], `The amount paid is the price plus the change: ${usd(p)} + ${usd(c)} = ${usd(b)}.`); };
const chTwoBills: Gen = (rnd, level) => re(() => { const A = who(rnd), x = pick(rnd, BIG), c = cents(rnd, 110, 990); return naive(2500, c) !== 2500 - c ? mq(level, `${A} pays for a ${x} with a $20 bill and a $5 bill and gets ${usd(c)} back. What is the price of the ${x}?`, 2500 - c, [[2000 - c, "That leaves out the $5 bill."], [2500 + c, "That adds the change; the price is the money paid minus the change."], ...subS(2500, c).slice(0, 1), ...subS(2500, c).slice(2)], `${A} pays $20.00 + $5.00 = $25.00, and the price is $25.00 − ${usd(c)} = ${usd(2500 - c)}.`) : undefined; });

// ==== 12.5.3 Price lists with addition and subtraction ====
const plTwo: Gen = (rnd, level) => { const [its, ps] = priceList(rnd, 4, 110, 790), [i, j] = shuffled(rnd, [0, 1, 2, 3]); return mq(level, `Use the price list. How much do a ${its[i]} and a ${its[j]} cost together?`, ps[i] + ps[j], addS(ps[i], ps[j]), `${usd(ps[i])} + ${usd(ps[j])} = ${usd(ps[i] + ps[j])}.`, { pic: tableP(its, ps) }); };
const plMore: Gen = (rnd, level) => re(() => { const [its, ps] = priceList(rnd, 4, 110, 790), [i, j] = shuffled(rnd, [0, 1, 2, 3]); return ps[i] - ps[j] >= 50 && naive(ps[i], ps[j]) !== ps[i] - ps[j] ? mq(level, `Use the price list. How much more does a ${its[i]} cost than a ${its[j]}?`, ps[i] - ps[j], subS(ps[i], ps[j]), `${usd(ps[i])} − ${usd(ps[j])} = ${usd(ps[i] - ps[j])}.`, { pic: tableP(its, ps) }) : undefined; });
const plChange: Gen = (rnd, level) => re(() => { const A = who(rnd), [its, ps] = priceList(rnd, 4, 110, 790), i = int(rnd, 0, 3); return naive(1000, ps[i]) !== 1000 - ps[i] ? mq(level, `Use the price list. ${A} buys a ${its[i]} and pays with a $10 bill. How much change does ${A} get?`, 1000 - ps[i], subS(1000, ps[i]), `$10.00 − ${usd(ps[i])} = ${usd(1000 - ps[i])}.`, { pic: tableP(its, ps) }) : undefined; });
const PAIRS = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
const plWhich: Gen = (rnd, level) => re(() => {
  const [its, ps] = priceList(rnd, 4, 110, 790, (p) => new Set(PAIRS.map(([i, j]) => p[i] + p[j])).size === 6), [i, j] = pick(rnd, PAIRS), T = ps[i] + ps[j], nm = ([x, y]: number[]) => `the ${its[x]} and the ${its[y]}`;
  return tq(level, `Use the price list. Which two items cost ${usd(T)} together?`, nm([i, j]), shuffled(rnd, PAIRS.filter(([x, y]) => x !== i || y !== j)).map((p): TCand => [nm(p), `Together they cost ${usd(ps[p[0]] + ps[p[1]])}.`]), `${usd(ps[i])} + ${usd(ps[j])} = ${usd(T)}.`, { pic: tableP(its, ps) });
});
const plThree: Gen = (rnd, level) => { const A = who(rnd), [its, ps] = priceList(rnd, 4, 110, 790), [i, j, k] = shuffled(rnd, [0, 1, 2, 3]), T = ps[i] + ps[j] + ps[k]; return mq(level, `Use the price list. ${A} buys a ${its[i]}, a ${its[j]} and a ${its[k]}. How much does ${A} spend?`, T, [[ps[i] + ps[j], `That leaves out the ${its[k]}.`], [T - 100, "That forgets a dollar made from the cents."], [T + 100, "That is one dollar too much."], [T + 10, "That is 10 cents too much."]], `${usd(ps[i])} + ${usd(ps[j])} + ${usd(ps[k])} = ${usd(T)}.`, { pic: tableP(its, ps) }); };
const plNeed: Gen = (rnd, level) => re(() => {
  const A = who(rnd), [its, ps] = priceList(rnd, 4, 210, 790), [i, j] = shuffled(rnd, [0, 1, 2, 3]), M = 100 * int(rnd, Math.ceil((ps[i] + 10) / 100), Math.floor((ps[i] + ps[j] - 10) / 100)), need = ps[i] + ps[j] - M;
  if (M <= ps[i] || need <= 0) return undefined;
  return mq(level, `Use the price list. ${A} has ${usd(M)} and buys a ${its[i]}. How much more money does ${A} need to buy a ${its[j]} too?`, need, [[M - ps[i], `That is what is left after the ${its[i]}; the ${its[j]} costs more.`], [ps[j], `That is the price of the ${its[j]}; ${A} still has some money.`], [need + 100, "That is one dollar too much."], [need + 10, "That is 10 cents too much."]], `${A} has ${usd(M)} − ${usd(ps[i])} = ${usd(M - ps[i])} left, and ${usd(ps[j])} − ${usd(M - ps[i])} = ${usd(need)}.`, { pic: tableP(its, ps) });
});

// ==== 12.6.1 Decimal number lines II ====
const d2Cross: Gen = (rnd, level) => { const w = int(rnd, 1, 9), a = 100 * w - 10, j = re(() => { const x = int(rnd, 2, 18); return x !== 10 ? x : undefined; }); return box(a, a + 20, 1, a + j, `${tickWhy(1, a)} After ${D(a + 9)} comes ${D(a + 10)}.`, level); };
const d2Half: Gen = (rnd, level) => { const x = 100 * int(rnd, 0, 9) + 10 * int(rnd, 1, 8); return dq(level, `What decimal is halfway between ${D(x)} and ${D(x + 10)}?`, x + 5, [[x + 1, "That is only 1 hundredth past the first number."], [x + 50, "That adds 5 tenths; halfway is 5 hundredths."], [x + 15, "That is past the second number."], [x + 6, "That is one hundredth too many."]], `${D(x)} is ${x % 100} hundredths past ${Math.floor(x / 100)}, and ${D(x + 10)} is 10 hundredths more: halfway is 5 hundredths past ${D(x)}.`); };
const stepBox = (rnd: Rnd, level: Level, steps: number[]) => re(() => {
  const by = pick(rnd, steps), T = Math.min(12, Math.floor(400 / by) || 12), n = int(rnd, Math.min(6, T), T), a = by * int(rnd, 1, Math.floor(600 / by)), b = a + n * by, j = int(rnd, 2, n - 1), t = a + j * by;
  if (b > 1000) return undefined;
  return dq(level, "Each tick is the same step. What decimal goes in the box?", t, [[a + j, "That counts each tick as one hundredth."], [a + 10 * j, "That counts each tick as one tenth."], [t + by, "That is one tick too far."], [t - by, "That is one tick too short."]], `From ${D(a)} to ${D(b)} there are ${n} steps, each ${D(by)}: the box is ${j} steps past ${D(a)}, ${D(t)}.`, { pic: lineP(a, b, by, { ask: t }) });
});
const d2Five: Gen = (rnd, level) => stepBox(rnd, level, [5]);
const d2Step: Gen = (rnd, level) => re(() => {
  const by = pick(rnd, [2, 5, 20, 25]), n = int(rnd, 4, by >= 20 ? 6 : 10), a = by * int(rnd, 1, Math.floor(300 / by)), b = a + n * by;
  const c: Cand[] = [[(b - a) / (n + 1), "That divides by the number of ticks; count the spaces."], [10 * by, "That is 10 times too big."], [b - a, "That is the whole length, not one step."], [by + 5, "That is too big a step."], [by * 2, "That is two steps."], [by + 1, "That is one hundredth too big."], [by - 1, "That is one hundredth too small."]];
  return dq(level, `Each tick is the same step. What is the step?`, by, c, `From ${D(a)} to ${D(b)} is ${b - a} hundredths in ${n} equal steps: each step is ${D(by)}.`, { pic: lineP(a, b, by) });
});
const d2Odd: Gen = (rnd, level) => stepBox(rnd, level, [2, 20, 25]);
const d2Ticks: Gen = (rnd, level) => {
  const by = pick(rnd, [2, 5, 20, 25]), a = by * int(rnd, 1, Math.floor(400 / by)), j = int(rnd, 3, 9), t = a + j * by;
  return dq(level, `A number line starts at ${D(a)} and has a tick every ${D(by)}. What decimal is ${j} ticks to the right of ${D(a)}?`, t, [[a + j, "That counts each tick as one hundredth."], [a + 10 * j, "That counts each tick as one tenth."], [t + by, "That is one tick too far."], [t - by, "That is one tick too short."]], `${j} ticks of ${D(by)} are ${j * by} hundredths: ${D(a)} and ${D(j * by)} make ${D(t)}.`);
};

// ==== 12.6.2 Multi-step word problems with money ====
const mmTwo20: Gen = (rnd, level) => re(() => { const A = who(rnd), [x, y] = shuffled(rnd, ITEMS), p = cents(rnd, 210, 890), q = cents(rnd, 210, 890), s = p + q; return s < 1900 ? mq(level, `${A} buys a ${x} for ${usd(p)} and a ${y} for ${usd(q)}. ${A} pays with a $20 bill. How much change does ${A} get?`, 2000 - s, [[s, "That is what the two items cost; take it from $20.00."], [2000 - p, `That leaves out the ${y}.`], [naive(2000, s), "That takes the smaller digit from the larger in each place."], [2000 - s + 100, "That is one dollar too much."], [2000 - s - 10, "That is 10 cents too little."], [2000 - s + 10, "That is 10 cents too much."]], `The items cost ${usd(p)} + ${usd(q)} = ${usd(s)}, and $20.00 − ${usd(s)} = ${usd(2000 - s)}.`) : undefined; });
const mmEarn: Gen = (rnd, level) => re(() => { const A = who(rnd), m = cents(rnd, 510, 1990), e = cents(rnd, 210, 990), s = cents(rnd, 310, 1290), r = m + e - s; return r > 0 && s < m + e ? mq(level, `${A} has ${usd(m)}. ${A} earns ${usd(e)} and then spends ${usd(s)}. How much money does ${A} have now?`, r, [[m + e, `That leaves out the ${usd(s)} spent.`], [m - s, `That leaves out the ${usd(e)} earned.`], [m + e + s, "That adds what was spent; take it away."], [r + 100, "That is one dollar too much."]], `${usd(m)} + ${usd(e)} = ${usd(m + e)}, and ${usd(m + e)} − ${usd(s)} = ${usd(r)}.`) : undefined; });
const mmNeed: Gen = (rnd, level) => re(() => { const A = who(rnd), x = pick(rnd, BIG), P = cents(rnd, 3010, 7990), h = cents(rnd, 1010, 3490), g = cents(rnd, 510, 1990), n = P - h - g; return n > 50 ? mq(level, `${A} wants a ${x} that costs ${usd(P)}. ${A} has ${usd(h)} and gets ${usd(g)} more. How much more money does ${A} need?`, n, [[P - h, `That leaves out the ${usd(g)} ${A} gets.`], [h + g, `That is what ${A} has now.`], [n + 100, "That is one dollar too much."], [n - 10, "That is 10 cents too little."]], `${A} has ${usd(h)} + ${usd(g)} = ${usd(h + g)}, and ${usd(P)} − ${usd(h + g)} = ${usd(n)}.`) : undefined; });
const mmCompare: Gen = (rnd, level) => re(() => { const [A, B] = two(rnd), [x, y, z] = shuffled(rnd, ITEMS), p = cents(rnd, 210, 690), q = cents(rnd, 210, 690), r = cents(rnd, 210, 990), d = p + q - r; return d > 50 ? mq(level, `${A} buys a ${x} for ${usd(p)} and a ${y} for ${usd(q)}. ${B} buys a ${z} for ${usd(r)}. How much more does ${A} spend than ${B}?`, d, [[p + q, `That is what ${A} spends; take away what ${B} spends.`], [Math.abs(p - r), `That leaves out the ${y}.`], [p + q + r, "That adds everything."], [d + 100, "That is one dollar too much."]], `${A} spends ${usd(p)} + ${usd(q)} = ${usd(p + q)}, and ${usd(p + q)} − ${usd(r)} = ${usd(d)}.`) : undefined; });
const mmThree: Gen = (rnd, level) => re(() => { const A = who(rnd), [x, y, z] = shuffled(rnd, ITEMS), p = cents(rnd, 510, 1490), q = cents(rnd, 510, 1490), r = cents(rnd, 510, 1490), s = p + q + r; return s < 4900 ? mq(level, `${A} buys a ${x} for ${usd(p)}, a ${y} for ${usd(q)} and a ${z} for ${usd(r)}. ${A} pays with a $50 bill. How much change does ${A} get?`, 5000 - s, [[s, "That is what the items cost; take it from $50.00."], [5000 - p - q, `That leaves out the ${z}.`], [5000 - s + 100, "That is one dollar too much."], [5000 - s - 10, "That is 10 cents too little."]], `The items cost ${usd(s)}, and $50.00 − ${usd(s)} = ${usd(5000 - s)}.`) : undefined; });
const mmFound: Gen = (rnd, level) => re(() => { const [A, B] = two(rnd), x = pick(rnd, ITEMS), m = cents(rnd, 2010, 4990), p = cents(rnd, 510, 1490), g = cents(rnd, 210, 990), f = cents(rnd, 110, 590), r = m - p - g + f; return r > 0 && m - p - g > 0 ? mq(level, `${A} had ${usd(m)}. ${A} bought a ${x} for ${usd(p)} and gave ${B} ${usd(g)}. Then ${A} found ${usd(f)}. How much money does ${A} have now?`, r, [[m - p - g, `That leaves out the ${usd(f)} ${A} found.`], [m - p + f, `That leaves out the ${usd(g)} given to ${B}.`], [m - p - g - f, `That takes away the ${usd(f)} found; add it.`], [r + 100, "That is one dollar too much."]], `${usd(m)} − ${usd(p)} − ${usd(g)} = ${usd(m - p - g)}, and ${usd(m - p - g)} + ${usd(f)} = ${usd(r)}.`) : undefined; });

const T12 = {
  dm: Q6(dmTenths, dmFrac, dmBoth, dmPick, dmWhole, dmBlank),
  cv: Q6(cvTenths, cvHund, cvZero, cvMixT, cvMixH, cvBack),
  il: Q6(ilTenW, ilZero, ilWZero, ilDot, ilWhite, ilTenHund),
  gd: Q6(gdTen0, gdTenW, gdRead, gdHund, gdTwo, gdReadH),
  dl: Q6(dlTen0, dlTenW, dlHund, dlOff, dlHund20, dlCount),
  gf: Q6(gfTen, gfName, gfMixT, gfHund, gfMixH, gfHundOnTen),
  cm: Q6(cmTen, cmHund, cmMore, cmTenHund, cmBetween, cmWho),
  cp: Q6(cpTrue, cpMost, cpLess, cpOrder, cpDigit, cpLeast),
  mc: Q6(mGreat, mCash, mDiff, mLeast, mBetween, mOrder),
  ln: Q6(lnTrue, lnMost, lnBetween, lnLess, lnApart, lnNext),
  af: Q6(afSum, afRen, afPast, afRevd, afMixed, afStory),
  ex: Q6(exHund, exBlank, exTenth, exDec, exMixed, exTens),
  ms: Q6(msAdd, msSub, msMore, msSaved, msPart, msZeros),
  ch: Q6(chg(1000), chg(500), chPrice, chPaid, chg(10000), chTwoBills),
  pl: Q6(plTwo, plMore, plChange, plWhich, plThree, plNeed),
  d2: Q6(d2Cross, d2Half, d2Five, d2Step, d2Odd, d2Ticks),
  mm: Q6(mmTwo20, mmEarn, mmNeed, mmCompare, mmThree, mmFound),
};

// ---- the introductions: their own numbers, "plus" and "minus" in words; none of their decimals, fractions or prices
// is an answer ----
const IN: Record<keyof typeof T12, IntroPart[]> = {
  dm: I("Decimals and fractions", "A decimal is another way to write a fraction with a bottom number of 10 or 100. Cut a square (one whole) into 10 equal strips: each strip is 1/10, one tenth, written 0.1. Cut it into 100 small squares: each is 1/100, one hundredth, written 0.01. One place after the point is tenths, two places are hundredths. 1 tenth is 10 hundredths, so 0.5 = 50/100. When there are whole squares too, write the wholes before the point: 2 whole squares and 9 hundredths make 2.09. Count only the shaded parts.", "Strips: 0.9 is 9/10. Small squares: 0.83 is 83/100."),
  cv: I("Fractions as decimals", "The bottom number tells the place. Tenths take one place after the point: 9/10 = 0.9. Hundredths take two places: 83/100 = 0.83, and 8/100 = 0.08, with a 0 in the tenths place. A mixed number keeps its whole number before the point: 6 9/10 = 6.9 and 21 8/100 = 21.08. To go back, read the places: 5.83 is 5 wholes and 83 hundredths, 5 83/100. Never write the top and the bottom numbers with a point between them.", "70 1/100 = 70.01: 70 wholes, 0 tenths, 1 hundredth."),
  il: I("What decimal is shown?", "First see what one whole is: a square cut into 10 strips counts tenths, a square cut into 100 small squares counts hundredths. Write the whole squares before the point, then the shaded parts after it: 3 whole squares and 9 strips make 3.9; 3 whole squares and 9 small squares make 3.09, with a 0 in the tenths place. On a number line, find the size of a tick first, then count on. The part NOT shaded is what is left of 100: if 12 small squares are shaded, 88 are white.", "1 strip of 10 is 0.1; it is also 10/100."),
  gd: I("Decimals on number lines", "A number line from one whole number to the next, cut into 10 equal parts, has a tick every 0.1. From 6 to 7 the ticks are 6.1, 6.2, 6.3 and so on, up to 6.9 and then 7. A line cut into hundredths has a tick every 0.01: from 0.9 to 1 the ticks are 0.91, 0.92, and on. To place a decimal, find the size of a tick, then count on from the left end. To read a point, count the ticks from the left end and add.", "On a line from 0 to 2 by tenths, 1.1 is 1 tick past 1."),
  dl: I("Read decimal number lines", "Find the size of each tick first: when a line goes from 6 to 7 in 10 parts, each tick is 0.1; from 0.9 to 1 in 10 parts, each tick is 0.01. Then count the ticks from the left end. A line can start between whole numbers, such as 6.95: count on carefully past the whole number. To find how many hundredths are from one decimal to another, write both as hundredths and subtract: from 0.11 to 0.2 is 20 minus 11, 9 hundredths.", "On a line from 6 to 7 by tenths, 4 ticks past 6 is 6.4."),
  gf: I("Fractions as decimals on lines", "A fraction with 10 or 100 on the bottom has a place on a decimal number line. Write it as a decimal first: 1/10 is 0.1, and 9/100 is 0.09. A mixed number such as 6 1/10 is 6.1, one tick past 6 on a line by tenths. On a line by tenths, a fraction in hundredths can also have a tick: 10/100 = 1/10 = 0.1. Then find the size of a tick and count on from the left end.", "11 1/100 is 11.01: 1 hundredth past 11."),
  cm: I("Compare with models", "Squares of the same size can be compared: the one with more shaded is greater. Write both as hundredths: 0.9 is 90 hundredths, so 0.9 is greater than 0.89, even though 89 is more than 9. Write the comparison with a sign: 0.9 > 0.89 and 0.89 < 0.9; the open side faces the greater number. To find how many more hundredths one model shows, subtract. A decimal between two others is greater than the first and less than the second.", "0.91 > 0.19: 91 hundredths is more than 19."),
  cp: I("Compare decimals", "Compare place by place, from the left: first the wholes, then the tenths, then the hundredths. 0.9 and 0.89: the tenths are 9 and 8, so 0.9 > 0.89. A longer decimal is not always greater. To order a list, compare two at a time. To find the greatest digit for a box, try the digits from 9 down until the comparison is true. Compare only decimals of the same whole.", "11.1 > 11.09, because 1 tenth is more than 0 tenths."),
  mc: I("Compare money", "Money amounts are decimals of a dollar: $1.99 is 1 dollar and 99 cents. Compare the dollars first, then the dimes (the tenths), then the pennies (the hundredths): $9.90 > $9.09. To find who has more, compare, then subtract the smaller amount from the larger: $9.90 minus $9.09 is 81 cents. To count money, add the bills, then the coins: a quarter is $0.25, a dime $0.10, a nickel $0.05, a penny $0.01.", "$99.10 > $99.01: 1 dime is more than 1 penny."),
  ln: I("Compare on number lines", "On a number line, decimals grow from left to right. A point farther right shows a greater decimal: if A is left of B, then A < B. A decimal between two points is right of the first and left of the second. To find how far apart two points are, count the spaces between them, not the ticks: from 0.91 to 0.99 is 8 hundredths. Between two ticks of tenths, such as 0.9 and 1, are the hundredths 0.91 to 0.99.", "0.95 is between 0.9 and 1."),
  af: I("Add tenths and hundredths", "To add tenths and hundredths, make the bottom numbers the same first. Rename the tenths: multiply the top and the bottom by 10, so 9/10 = 90/100. Then add the tops and keep 100 on the bottom: 9/10 plus 1/100 is 90/100 plus 1/100, which is 91/100. Never add the bottom numbers. When the sum is 100/100 or more, take out 1 whole. For mixed numbers, add the wholes, then the fractions.", "1 9/10 plus 1 1/100 is 2 91/100."),
  ex: I("Which expression makes the sum?", "To check an expression, rename the tenths as hundredths, then add: 9/10 + 1/100 is 90/100 plus 1/100, a sum of 91/100. A sum in tenths can be written in hundredths: 1/10 = 10/100. To find a missing number, take the part you know away from the sum: if 9/10 and some hundredths make 99/100, take 90 hundredths from 99, which leaves 9. A missing number of tenths is the hundredths left, divided by 10.", "9/10 plus 9/100 is 99/100."),
  ms: I("Add and subtract money", "Line up the decimal points, so dollars are under dollars and cents under cents. Add or subtract the cents, then the dollars. When the cents add up to 100 or more, regroup 100 cents as 1 dollar: $9.75 plus $1.50 is $10.25. When there are too few cents to subtract, regroup 1 dollar as 100 cents: $10.25 minus $1.50 is $8.75. From whole dollars, regroup across the zeros. To find a missing price, subtract the price you know from the total.", "$99.99 plus $0.01 is $100.00."),
  ch: I("Change, price and amount paid", "Three amounts go together: the amount paid is the price plus the change. So the change is the amount paid minus the price, and the price is the amount paid minus the change. Paying $100.00 for something that costs $99.25 gives $0.75 in change. When the payment is made of bills, add the bills first. Regroup when there are too few cents.", "Price $8.80 and change $0.20 make $9.00 paid."),
  pl: I("Price lists", "A price list shows what each item costs. Find the prices of the items the question names, then add or subtract. Two items together: add the two prices. How much more: subtract the smaller price from the larger. Change: the bill minus the price. Which two items make a total: add pairs of prices until one matches. For three items, add two prices, then the third. To find how much more money is needed, find what is left, then subtract it from the next price.", "$9.95 and $9.05 together cost $19.00."),
  d2: I("Number lines with steps", "A number line can count by hundredths, by tenths, or by other steps, such as 0.04 or 0.5. Find the step first: take the left end from the right end and divide by the number of spaces (the ticks minus 1). Then count on step by step. A line by hundredths can cross a whole number: after 6.99 comes 7. Halfway between two tenths, such as 6.9 and 7, is 6.95.", "From 9 to 11 in 4 spaces: each step is 0.5."),
  mm: I("Multi-step money problems", "Read the whole story and plan the steps. First find what you need to know before you can answer: the cost of all the items, the money someone has after earning, the total spent by each person. Then use it in the next step: subtract to find change, what is left or how much more is needed; add to find a total. Check that every amount in the story was used once.", "$99.00 earned plus $1.00 found make $100.00."),
};

/** No decimal, fraction or price of a chapter's introduction is one of its answers. */
const banOf = (parts: IntroPart[]) => new Set(parts.flatMap((p) => [...p.text.matchAll(/\$?\d+(?:\.\d+)?(?: \d+\/\d+)?(?:\/\d+)?/g)].map((m) => m[0]).filter((x) => /[./$]/.test(x))));
const noBan = (parts: IntroPart[], quiz: GkChapter["quiz"]): GkChapter["quiz"] => {
  const ban = banOf(parts), banned = (q: Question) => [q.answer, ...q.answer.split(/ = |, | [<>=] /)].some((a) => ban.has(a));
  return (rnd) => re(() => { const qs = quiz(rnd); return qs.some(banned) ? undefined : qs; });
};
/** Each chapter reads the seed with its own stride, so neighboring chapters show other numbers. */
const by = (j: number, quiz: GkChapter["quiz"]): GkChapter["quiz"] => (rnd) => quiz(() => { for (let i = 1; i < j; i++) rnd(); return rnd(); });
let J = 0;
const CC = (id: string, k: keyof typeof T12): GkChapter => { J++; return C(id, IN[k], noBan(IN[k], by(J, T12[k]))); };

export const CHAPTERS: GkChapter[] = [
  CC("12.1.1", "dm"), CC("12.1.2", "cv"), CC("12.1.3", "il"),
  CC("12.2.1", "gd"), CC("12.2.2", "dl"), CC("12.2.3", "gf"),
  CC("12.3.1", "cm"), CC("12.3.2", "cp"), CC("12.3.3", "mc"), CC("12.3.4", "ln"),
  CC("12.4.1", "af"), CC("12.4.2", "ex"),
  CC("12.5.1", "ms"), CC("12.5.2", "ch"), CC("12.5.3", "pl"),
  CC("12.6.1", "d2"), CC("12.6.2", "mm"),
];
