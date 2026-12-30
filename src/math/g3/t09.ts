// Math mode M9, Grade 3 Topic 9
// ==== Topic 9: Fluently Add and Subtract Within 1,000. Grade 2 Topics 10 and 11 add and subtract three-digit numbers
// with blocks, open number lines, expanded form and columns (one trade or break at a time, the blocks named), and Grade
// 3 Topic 8 adds and subtracts by place value, by compensation and with properties, rounds and estimates. Topic 9 makes
// it fluent (Common Core 3.NBT.A.2, 3.OA.D.8): partial sums with every part named and a part to find, blocks with every
// trade (which trades, the rods and flats after them, more blocks put on), the expanded form of a sum regrouped, the
// column method with its carries (where they go, a child's sum with a carry forgotten), sums compared and checked,
// missing digits (one, or two at once), input/output tables to 1,000 (an Out, an In or the rule), three and four
// addends, partial differences on open number lines (back by places, counting up), blocks crossed out (what is left,
// more crossed out, what must be broken), expanded forms written again to subtract, a child's difference with its
// mistake named, subtraction across zeros (written again, 1 taken from both numbers, 1,000), checks by addition,
// sentences with both sides worked out, Grade 3's own stories (one and two steps, every unknown), arguments about a
// claim, and two numbers found from their sum and difference. The common mistakes are the wrong answers: the new ten or
// hundred forgotten, the smaller digit taken from the bigger, a broken ten or hundred not made one less, the digits not
// lined up, one addend or one step only, adding instead of subtracting. The introductions use numbers past 1,000, with
// no sum or difference of a question and no result in bold. No new picture kind: place2, placeSub, col, open and io. ====
import type { CountPic } from "../../render/art-count";
import { ex, type GkChapter, int, NAMES, pick, type Rnd, shuffled, six } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import { textQ } from "../g1";
import { C, M, nq as nq0, re } from "./shared";

type Gen = (rnd: Rnd, level: Level) => Question;
type Cand = [number, string];
type TCand = [string, string];
type P = [number, number];
type D3 = [number, number, number];
const Q6 = (...f: Gen[]) => (rnd: Rnd): Question[] => six((i, level) => f[i](rnd, level));
const L3 = <T>(lv: Level, e: T, m: T, h: T) => (lv === "easy" ? e : lv === "medium" ? m : h);
const who = (rnd: Rnd) => pick(rnd, NAMES);
const two = (rnd: Rnd) => shuffled(rnd, NAMES).slice(0, 2);
/** Hundreds, tens and ones digits. */
const dg = (n: number): D3 => [Math.floor(n / 100) % 10, Math.floor(n / 10) % 10, n % 10];
const und = (d: D3) => 100 * d[0] + 10 * d[1] + d[2];
/** No digit 0 (so no expanded form has a part 0). */
const nz = (n: number) => !String(n).includes("0");
/** "400 + 60 + 8" */
const expd = (n: number) => { const [h, t, o] = dg(n); return `${h * 100} + ${t * 10} + ${o}`; };
const swapTO = (n: number) => { const [h, t, o] = dg(n); return h * 100 + o * 10 + t; };
const pl = (k: number, one: string, many: string) => `${k} ${k === 1 ? one : many}`;
const blocksW = ([h, t, o]: D3) => `${pl(h, "flat", "flats")}, ${pl(t, "rod", "rods")} and ${pl(o, "cube", "cubes")}`;
const PL = ["hundreds", "tens", "ones"];
/** A number answer within 1000. */
const nq = (level: Level, question: string, n: number, cands: Cand[], right: string, extra: Partial<Question> = {}) => nq0(level, question, n, cands, right, extra, 1000);
/** A digit answer: the options are digits too. */
const dq = (level: Level, question: string, n: number, cands: Cand[], right: string) => {
  const how = right.replace(/^\d+\. /, "");
  return nq0(level, question, n, [...cands, ...[3, -3, 4, -4].map((k): Cand => [n + k, `${Math.abs(k)} too ${k > 0 ? "many" : "few"}. ${how}`])].filter(([x]) => x >= 0 && x <= 9), right, {}, 9);
};

// ---- adding: carries ----
const carries = (a: number, b: number) => { const [, at, ao] = dg(a), [, bt, bo] = dg(b), co = ao + bo >= 10; return { co, ct: at + bt + (co ? 1 : 0) >= 10 }; };
/** Column addition with the new ten or the new hundred kept or forgotten (a child's slips). */
const colAdd = (a: number, b: number, ten: boolean, hund: boolean) => {
  const [ah, at, ao] = dg(a), [bh, bt, bo] = dg(b), o = ao + bo, t = at + bt + (ten && o >= 10 ? 1 : 0), h = ah + bh + (hund && t >= 10 ? 1 : 0);
  return 100 * h + 10 * (t % 10) + (o % 10);
};
type AddOpt = { lo: number; two?: boolean; min?: number; max?: number; sNz?: boolean; want: (co: boolean, ct: boolean) => boolean };
/** Two addends, every digit 1 or more: a from lo to 899, b three-digit (two-digit with `two`), the carries wanted. */
const addAB = (rnd: Rnd, o: AddOpt): P => re((): P | undefined => {
  const a = int(rnd, o.lo, 899), b = o.two ? int(rnd, 11, 99) : int(rnd, 111, 899), s = a + b, { co, ct } = carries(a, b);
  return a !== b && nz(a) && nz(b) && s <= (o.max ?? 999) && s >= (o.min ?? 0) && (!o.sNz || nz(s)) && o.want(co, ct) ? [a, b] : undefined;
});
const noCarry = (rnd: Rnd, level: Level, two = false): P => addAB(rnd, { lo: L3(level, 111, 211, 311), two, min: L3(level, 0, 400, 700), max: L3(level, 699, 899, 999), want: (co, ct) => !co && !ct });
/** One trade (easy), one or both (medium), both (hard); `any`: any trade at every level, the numbers still climbing. */
const withCarry = (rnd: Rnd, level: Level, o: { any?: boolean; co?: boolean; sNz?: boolean; two?: boolean } = {}): P => addAB(rnd, {
  lo: L3(level, 111, 211, 311), two: o.two, min: L3(level, 0, 400, 700), sNz: o.sNz,
  want: (co, ct) => (o.co && !co ? false : o.any ? co || ct : level === "easy" ? co !== ct : level === "medium" ? co || ct : co && ct),
});
const addWhy = (a: number, b: number) => {
  const [ah, at, ao] = dg(a), [bh, bt, bo] = dg(b);
  return `Hundreds: ${bh ? `${ah * 100} + ${bh * 100} = ${(ah + bh) * 100}` : `${ah * 100}`}. Tens: ${at * 10} + ${bt * 10} = ${(at + bt) * 10}. Ones: ${ao} + ${bo} = ${ao + bo}. Together: ${a + b}.`;
};
const colWhy = (a: number, b: number) => {
  const [ah, at, ao] = dg(a), [bh, bt, bo] = dg(b), o = ao + bo, c1 = o >= 10 ? 1 : 0, t = at + bt + c1, c2 = t >= 10 ? 1 : 0, h = ah + bh + c2;
  return `Ones: ${ao} + ${bo} = ${o}${c1 ? `: write ${o % 10}, carry 1 ten` : ""}. Tens: ${at} + ${bt}${c1 ? " + 1" : ""} = ${t}${c2 ? `: write ${t % 10}, carry 1 hundred` : ""}. Hundreds: ${ah}${bh ? ` + ${bh}` : ""}${c2 ? " + 1" : ""} = ${h}. The sum is ${a + b}.`;
};
const addSlips = (a: number, b: number, why: string): Cand[] => {
  const S = a + b, { co, ct } = carries(a, b), l: Cand[] = [];
  if (co) l.push([colAdd(a, b, false, true), `The new ten from the ones was not carried. ${why}`]);
  if (ct) l.push([colAdd(a, b, true, false), `The new hundred from the tens was not carried. ${why}`]);
  if (co && ct) l.push([colAdd(a, b, false, false), `Neither the new ten nor the new hundred was carried. ${why}`]);
  return [...l, [S + 10, `One ten too many. ${why}`], [S + 100, `One hundred too many. ${why}`], [S - 100, `One hundred too few. ${why}`]];
};
const pl2 = (a: number, b: number): CountPic => ({ kind: "place2", a: dg(a), b: dg(b) });
const colPic = (nums: number[], op?: "−"): CountPic => ({ kind: "col", nums, below: ["?"], ...(op ? { op } : {}) });

// ---- 9-1: partial sums ----
/** "462 is 400 + 60 + 2 and 315 is 300 + 10 + 5. Add the hundreds, the tens and the ones. What is 462 + 315?" */
const enSum: Gen = (rnd, level) => {
  const [a, b] = noCarry(rnd, level), S = a + b, why = addWhy(a, b);
  return nq(level, `${a} is ${expd(a)} and ${b} is ${expd(b)}. Add the hundreds, the tens and the ones. What is ${a} + ${b}?`, S, [[swapTO(S), `The tens and the ones changed places. ${why}`], [a, `${a} is only the first number. ${why}`], [S + 100, `One hundred too many. ${why}`], [S - 10, `One ten too few. ${why}`], [S - 100, `One hundred too few. ${why}`]], `${S}. ${why}`);
};
/** "Write 462 + 315 in expanded form: 700 + ___ + 7. What is the missing part?" */
const enPart: Gen = (rnd, level) => {
  const [a, b] = noCarry(rnd, level), S = a + b, [ah, at, ao] = dg(a), [bh, bt, bo] = dg(b), k = L3(level, 1, pick(rnd, [1, 2]), pick(rnd, [0, 1, 2])), v = dg(S).map((x, i) => x * [100, 10, 1][i]), n = v[k], why = addWhy(a, b);
  const shown = v.map((x, i) => (i === k ? "___" : String(x))).join(" + ");
  const c: Cand[] = k === 0 ? [[ah + bh, `${ah + bh} is the hundreds digits added; ${ah + bh} hundreds are ${n}. ${why}`], [ah * 100, `That is only the hundreds of ${a}. ${why}`], [bh * 100, `That is only the hundreds of ${b}. ${why}`], [n + 100, `One hundred too many. ${why}`]]
    : k === 1 ? [[at + bt, `${at + bt} is the tens digits added; ${at + bt} tens are ${n}. ${why}`], [at * 10, `That is only the tens of ${a}. ${why}`], [bt * 10, `That is only the tens of ${b}. ${why}`], [n + 10, `One ten too many. ${why}`]]
      : [[(ao + bo) * 10, `The ones part is ${ao} + ${bo} ones, not tens. ${why}`], [ao, `That is only the ones of ${a}. ${why}`], [bo, `That is only the ones of ${b}. ${why}`]];
  return nq(level, `Write ${a} + ${b} in expanded form: ${shown}. What is the missing part?`, n, c, `${n}. ${why}`);
};
/** "Find the missing part: 400 + 60 + 2 + (300 + ___ + 5) = 777." */
const enMiss: Gen = (rnd, level) => {
  const [a, b] = noCarry(rnd, level), S = a + b, [, at] = dg(a), [bh, bt, bo] = dg(b), n = bt * 10, why = `${a} + ${b} = ${S}: the tens of ${S} are ${dg(S)[1] * 10}, and ${at * 10} of them come from ${a}, so ${b} has ${n}.`;
  return nq(level, `Find the missing part: ${expd(a)} + (${bh * 100} + ___ + ${bo}) = ${S}.`, n, [[bt, `The part is ${bt} tens, which is ${n}. ${why}`], [dg(S)[1] * 10, `That is all the tens of the sum. ${why}`], [at * 10, `That is the tens of the first number. ${why}`], [n + 10, `One ten too many. ${why}`]], `${n}. ${why}`);
};

/** "The mat shows two numbers in blocks. What is their sum?" */
const moSum: Gen = (rnd, level) => {
  const [a, b] = noCarry(rnd, level), S = a + b, why = `The top row shows ${a} and the bottom row ${b}. ${addWhy(a, b)}`;
  return nq(level, "The mat shows two numbers in blocks. What is their sum?", S, [[a, `${a} is only the top row. ${why}`], [b, `${b} is only the bottom row. ${why}`], [swapTO(S), `Rods are tens and cubes are ones; they changed places. ${why}`], [S + 10, `One rod too many. ${why}`], [S - 100, `One flat too few. ${why}`]], `${S}. ${why}`, { pic: pl2(a, b) });
};
/** "Which addition do the blocks on the mat show?" */
const moWhich: Gen = (rnd, level) => {
  const [a, b] = noCarry(rnd, level), R = `${a} + ${b}`, why = `Each flat is 100, each rod 10 and each cube 1. The top row shows ${a} and the bottom row ${b}.`;
  const w: TCand[] = [[`${a} + ${swapTO(b)}`, `Rods are tens and cubes are ones. ${why}`], [`${swapTO(a)} + ${b}`, `Rods are tens and cubes are ones. ${why}`], [`${a} + ${b + 10}`, `Count the rods of the bottom row again. ${why}`], [`${a + 100} + ${b}`, `Count the flats of the top row again. ${why}`], [`${a} + ${b - 1}`, `Count the cubes of the bottom row again. ${why}`]];
  return textQ(level, "Which addition do the blocks on the mat show?", R, shuffled(rnd, w), `${R}. ${why}`, { pic: pl2(a, b) });
};
/** "The mat shows 243 + 325. Put all the blocks together. How many flats, rods and cubes are there?" */
const moAll: Gen = (rnd, level) => {
  const [a, b] = noCarry(rnd, level), s = dg(a + b), R = blocksW(s), why = `Flats: ${dg(a)[0]} + ${dg(b)[0]} = ${s[0]}. Rods: ${dg(a)[1]} + ${dg(b)[1]} = ${s[1]}. Cubes: ${dg(a)[2]} + ${dg(b)[2]} = ${s[2]}.`;
  const w: TCand[] = [[blocksW([s[0], s[2], s[1]]), `The rods and the cubes changed places. ${why}`], [blocksW([s[0] + 1, s[1], s[2]]), `One flat too many. ${why}`], [blocksW([s[0], s[1] - 1, s[2]]), `One rod too few. ${why}`], [blocksW([s[0], s[1], s[2] + 1]), `One cube too many. ${why}`]];
  return textQ(level, `The mat shows ${a} + ${b}. Put all the blocks together. How many flats, rods and cubes are there?`, R, shuffled(rnd, w), `${R}. ${why}`, { pic: pl2(a, b) });
};
/** "The mat shows 243 + 325. Ana puts 1 more flat and 2 more rods on the mat. What number do all the blocks show now?" */
const moMore: Gen = (rnd, level) => {
  const [a, b, x, y] = re((): [number, number, number, number] | undefined => { const [a, b] = noCarry(rnd, level), [h, t] = dg(a + b), x = int(rnd, 1, 2), y = int(rnd, 1, 3); return h + x <= 9 && t + y <= 9 && x !== y ? [a, b, x, y] : undefined; });
  const S = a + b, n = S + 100 * x + 10 * y, why = `The blocks show ${S}. ${pl(x, "flat is", "flats are")} ${100 * x} more and ${pl(y, "rod is", "rods are")} ${10 * y} more: ${S} + ${100 * x + 10 * y} = ${n}.`;
  return nq(level, `The mat shows ${a} + ${b}. ${who(rnd)} puts ${pl(x, "more flat", "more flats")} and ${pl(y, "more rod", "more rods")} on the mat. What number do all the blocks show now?`, n, [[S, `${S} is the sum before the new blocks. ${why}`], [S + 10 * x + 100 * y, `A flat is 100 and a rod is 10, not the other way. ${why}`], [S + 100 * x, `The new rods were left out. ${why}`], [S + 10 * y, `The new flats were left out. ${why}`]], `${n}. ${why}`, { pic: pl2(a, b) });
};

/** "Find the sum: 432 + 56." (a two-digit addend lined up wrong is the first mistake) */
const naFind: Gen = (rnd, level) => {
  const [a, b] = noCarry(rnd, level, level === "easy"), S = a + b, why = addWhy(a, b).replace("Hundreds: 0 + ", "Hundreds: ");
  const c: Cand[] = [...(b < 100 && a + 10 * b <= 1000 ? [[a + 10 * b, `The digits of ${b} were not lined up: put ones under ones and tens under tens. ${why}`]] as Cand[] : []), [swapTO(S), `The tens and the ones changed places. ${why}`], [S + 100, `One hundred too many. ${why}`], [S - 10, `One ten too few. ${why}`], [a, `${a} is only the first number. ${why}`]];
  return nq(level, `Find the sum: ${a} + ${b}.`, S, c, `${S}. ${why}`);
};
/** "The columns add 432 + 256. No place makes a new ten or hundred. What sum goes in the box?" */
const naCol: Gen = (rnd, level) => {
  const [a, b] = noCarry(rnd, level), S = a + b, why = colWhy(a, b);
  return nq(level, `The columns add ${a} + ${b}. No place makes a new ten or hundred. What sum goes in the box?`, S, [[swapTO(S), `The tens and the ones changed places. ${why}`], [S + 10, `One ten too many. ${why}`], [S - 100, `One hundred too few. ${why}`], [S + 100, `One hundred too many. ${why}`]], `${S}. ${why}`, { pic: colPic([a, b]) });
};
/** "Find the missing digit: 432 + 256 = 6?8." */
const naDigit: Gen = (rnd, level) => {
  const [a, b] = noCarry(rnd, level), S = a + b, i = level === "hard" ? pick(rnd, [0, 1, 2]) : 1, n = dg(S)[i], shown = dg(S).map((x, j) => (j === i ? "?" : String(x))).join(""), why = addWhy(a, b);
  return dq(level, `Find the missing digit: ${a} + ${b} = ${shown}.`, n, [[dg(a)[i], `That is the ${PL[i]} digit of ${a}. ${why}`], [dg(b)[i], `That is the ${PL[i]} digit of ${b}. ${why}`], [n + 1, `One too many in the ${PL[i]}. ${why}`], [n - 1, `One too few in the ${PL[i]}. ${why}`], [n + 2, `Two too many in the ${PL[i]}. ${why}`]], `${n}. ${why}`);
};
/** "Which addition needs no new ten or hundred?" */
const naWhich: Gen = (rnd, level) => {
  const [a, b] = noCarry(rnd, level), R = `${a} + ${b}`, lo = L3(level, 111, 211, 311);
  const w = (co: boolean, ct: boolean, t: string): TCand => { const [x, y] = addAB(rnd, { lo, min: L3(level, 0, 400, 600), want: (p, q) => p === co && q === ct }); return [`${x} + ${y}`, `${t} The ones of ${R} make ${dg(a)[2] + dg(b)[2]} and the tens ${dg(a)[1] + dg(b)[1]}: less than 10 each.`]; };
  return textQ(level, "Which addition needs no new ten or hundred?", R, [w(true, false, "Its ones make 10 or more: a new ten."), w(false, true, "Its tens make 10 or more: a new hundred."), w(true, true, "Its ones and its tens make 10 or more.")], `${R}. Its ones make ${dg(a)[2] + dg(b)[2]} and its tens ${dg(a)[1] + dg(b)[1]}: less than 10 each.`);
};
/** "What number added to 256 makes 688?" */
const naMiss: Gen = (rnd, level) => {
  const [a, b] = noCarry(rnd, level), S = a + b, why = `Take ${b} from ${S} place by place: ${S} ${M} ${b} = ${a}. Check: ${a} + ${b} = ${S}.`;
  return nq(level, `What number added to ${b} makes ${S}?`, a, [[S, `${S} is the sum itself. ${why}`], [a + 10, `One ten too many. ${why}`], [a - 100, `One hundred too few. ${why}`], [a + 100, `One hundred too many. ${why}`]], `${a}. ${why}`);
};

// ---- 9-2: regrouping to add ----
/** "The mat shows two numbers in blocks. Make every trade you can. What is their sum?" */
const rmSum: Gen = (rnd, level) => {
  const [a, b] = withCarry(rnd, level), S = a + b, why = `The top row shows ${a} and the bottom row ${b}. ${colWhy(a, b)}`;
  return nq(level, "The mat shows two numbers in blocks. Make every trade you can. What is their sum?", S, [...addSlips(a, b, why), [a, `${a} is only the top row. ${why}`]], `${S}. ${why}`, { pic: pl2(a, b) });
};
const TRADES = ["10 cubes for 1 rod only", "10 rods for 1 flat only", "Both trades", "No trade"];
/** "The mat shows 268 + 357 in blocks. Which trades does the sum need?" */
const rmTrade: Gen = (rnd, level) => {
  const [a, b] = withCarry(rnd, level, { any: true }), { co, ct } = carries(a, b), [, at, ao] = dg(a), [, bt, bo] = dg(b), R = TRADES[co && ct ? 2 : co ? 0 : 1];
  const why = `Cubes: ${ao} + ${bo} = ${ao + bo}${co ? ", 10 or more: trade 10 cubes for 1 rod" : ", less than 10"}. Rods: ${at} + ${bt}${co ? " + 1" : ""} = ${at + bt + (co ? 1 : 0)}${ct ? ", 10 or more: trade 10 rods for 1 flat" : ", less than 10"}.`;
  return textQ(level, `The mat shows ${a} + ${b} in blocks. Which trades does the sum need?`, R, TRADES.filter((x) => x !== R).map((x): TCand => [x, `Count the cubes, then the rods with any new rod. ${why}`]), `${R}. ${why}`, { pic: pl2(a, b) });
};
/** "The mat shows 268 + 357. After every trade, how many rods are on the mat?" */
const rmRods: Gen = (rnd, level) => {
  const [a, b] = withCarry(rnd, level, { co: level !== "easy" }), { co, ct } = carries(a, b), [, at] = dg(a), [, bt] = dg(b), n = dg(a + b)[1], why = colWhy(a, b).replace(/write|carry/g, (x) => (x === "write" ? "keep" : "trade for"));
  const all = at + bt + (co ? 1 : 0);
  return nq(level, `The mat shows ${a} + ${b}. After every trade, how many rods are on the mat?`, n, [...(ct ? [[all, `${all} rods is before 10 rods are traded for a flat. ${why}`]] as Cand[] : []), ...(co ? [[n === 0 ? 9 : n - 1, `The new rod from the cubes was not counted. ${why}`]] as Cand[] : []), [at, `${at} rods are only in the top row. ${why}`], [bt, `${bt} rods are only in the bottom row. ${why}`], [n + 1, `One rod too many. ${why}`]], `${n}. ${why}`, { pic: pl2(a, b) });
};
/** "The mat shows 468 + 357. After every trade, how many flats are on the mat?" */
const rmFlats: Gen = (rnd, level) => {
  const [a, b] = withCarry(rnd, level), { ct } = carries(a, b), [ah] = dg(a), [bh] = dg(b), n = dg(a + b)[0], why = colWhy(a, b);
  return nq(level, `The mat shows ${a} + ${b}. After every trade, how many flats are on the mat?`, n, [...(ct ? [[ah + bh, `The new flat from 10 rods was not counted. ${why}`]] as Cand[] : [[ah + bh + 1, `The rods make less than 10: there is no new flat. ${why}`]] as Cand[]), [ah, `${ah} flats are only in the top row. ${why}`], [bh, `${bh} flats are only in the bottom row. ${why}`], [n + 1, `One flat too many. ${why}`]], `${n}. ${why}`, { pic: pl2(a, b) });
};

const parts = (a: number, b: number) => { const [ah, at, ao] = dg(a), [bh, bt, bo] = dg(b); return [(ah + bh) * 100, (at + bt) * 10, ao + bo]; };
/** "In expanded form, 468 + 375 = 700 + 130 + 13. What is the sum?" */
const erSum: Gen = (rnd, level) => {
  const [a, b] = withCarry(rnd, level), S = a + b, [h, t, o] = parts(a, b), why = `${h} + ${t} + ${o}: ${o >= 10 ? `the ${o} ones hold a new ten, ` : ""}${t + (o >= 10 ? 10 : 0) >= 100 ? `the tens hold a new hundred, ` : ""}so the sum is ${S}.`;
  return nq(level, `In expanded form, ${a} + ${b} = ${h} + ${t} + ${o}. What is the sum?`, S, addSlips(a, b, `${why} ${addWhy(a, b)}`), `${S}. ${why}`);
};
/** "468 + 375 = 700 + 130 + 13. Which shows the sum regrouped, with one digit in each place?" */
const erRegroup: Gen = (rnd, level) => {
  const [a, b] = withCarry(rnd, level, { sNz: true }), S = a + b, [h, t, o] = parts(a, b), { co, ct } = carries(a, b), [sh, st, so] = dg(S), R = expd(S);
  const T = t + (co ? 10 : 0), why = `${co ? `${o} ones are 1 ten and ${pl(o - 10, "one", "ones")}; ${t} and the new ten make ${T}. ` : ""}${ct ? `${T} is 1 hundred and ${T - 100}. ` : ""}So ${S} = ${R}.`;
  const tri: [D3, string][] = [[[sh, st - (co ? 1 : 0), so], "The new ten was left out."], [[sh - (ct ? 1 : 0), st, so], "The new hundred was left out."], [[sh - (ct ? 1 : 0), st - (co ? 1 : 0), so], "The new ten and the new hundred were left out."], [[sh + 1, st, so], "One hundred too many."], [[sh, st + 1, so], "One ten too many."], [[sh, st, so + 1], "One too many."], [[sh, st, so - 1], "One too few."], [[sh - 1, st, so], "One hundred too few."], [[sh, st - 1, so], "One ten too few."]];
  const w = tri.filter(([d]) => d.every((x) => x >= 1 && x <= 9) && und(d) !== S).map(([d, x]): TCand => [`${d[0] * 100} + ${d[1] * 10} + ${d[2]}`, `${x} ${why}`]);
  return textQ(level, `${a} + ${b} = ${h} + ${t} + ${o}. Which shows the sum regrouped, with one digit in each place?`, R, w, `${R}. ${why}`);
};
/** "468 + 375 = 700 + 130 + 13. Regroup the 13 ones. How many tens are there then?" */
const erTens: Gen = (rnd, level) => {
  const [a, b] = withCarry(rnd, level, { co: true }), [h, t, o] = parts(a, b), n = t / 10 + 1, why = `${o} ones are 1 ten and ${pl(o - 10, "one", "ones")}. ${t} is ${t / 10} tens, and 1 more ten makes ${n} tens.`;
  return nq(level, `${a} + ${b} = ${h} + ${t} + ${o}. Regroup the ${o} ones. How many tens are there then?`, n, [[t / 10, `The new ten from the ${o} ones was not added. ${why}`], [o, `${o} is the ones. ${why}`], [n * 10, `${n * 10} is the value of the tens; the question asks how many tens. ${why}`], [n + 1, `One ten too many. ${why}`]], `${n}. ${why}`);
};
/** "468 + ___ = 700 + 130 + 13. What number goes in the blank?" */
const erMiss: Gen = (rnd, level) => {
  const [a, b] = withCarry(rnd, level), S = a + b, [h, t, o] = parts(a, b), why = `${h} + ${t} + ${o} = ${S}, and ${S} ${M} ${a} = ${b}. Check: ${a} + ${b} = ${S}.`;
  return nq(level, `${a} + ___ = ${h} + ${t} + ${o}. What number goes in the blank?`, b, [[S, `${S} is the whole sum. ${why}`], [b + 10, `One ten too many. ${why}`], [b - 10, `One ten too few. ${why}`], [b + 100, `One hundred too many. ${why}`]], `${b}. ${why}`);
};

/** "The columns show 468 + 375. Carry each new ten and hundred. What sum goes in the box?" */
const caCol: Gen = (rnd, level) => {
  const [a, b] = withCarry(rnd, level), S = a + b, why = colWhy(a, b);
  return nq(level, `The columns show ${a} + ${b}. Carry each new ten and hundred. What sum goes in the box?`, S, addSlips(a, b, why), `${S}. ${why}`, { pic: colPic([a, b]) });
};
const WHERE = ["Over the tens only", "Over the hundreds only", "Over the tens and the hundreds", "Nowhere: nothing is carried"];
/** "When you add 468 + 375 in columns, where do you write a carried 1?" */
const caWhere: Gen = (rnd, level) => {
  const [a, b] = level === "hard" && rnd() < 0.3 ? noCarry(rnd, level) : withCarry(rnd, level, { any: true }), { co, ct } = carries(a, b), R = WHERE[co && ct ? 2 : co ? 0 : ct ? 1 : 3], why = colWhy(a, b);
  return textQ(level, `When you add ${a} + ${b} in columns, where do you write a carried 1?`, R, WHERE.filter((x) => x !== R).map((x): TCand => [x, `A new ten goes over the tens; a new hundred over the hundreds. ${why}`]), `${R}. ${why}`);
};
const FORGOT = ["The new ten", "The new hundred", "The new ten and the new hundred"];
/** "Kai adds 468 + 375 and writes 733. What did Kai forget?" */
const caError: Gen = (rnd, level) => {
  const [a, b, k] = re((): [number, number, number] | undefined => {
    const [a, b] = withCarry(rnd, level, { any: level !== "hard" }), ws = [colAdd(a, b, false, true), colAdd(a, b, true, false), colAdd(a, b, false, false)], ok = [0, 1, 2].filter((j) => ws[j] !== a + b);
    return new Set(ws).size === 3 && ok.length ? [a, b, pick(rnd, ok)] : undefined;
  });
  const w = [colAdd(a, b, false, true), colAdd(a, b, true, false), colAdd(a, b, false, false)][k], nm = who(rnd), R = FORGOT[k], why = colWhy(a, b);
  const opts: TCand[] = [...FORGOT.filter((x) => x !== R).map((x): TCand => [x, `${w} is ${a + b - w} less than the sum, ${a + b}. ${why}`]), ["Nothing: the sum is right", `${w} is not the sum. ${why}`]];
  return textQ(level, `${nm} adds ${a} + ${b} and writes ${w}. What did ${nm} forget?`, R, opts, `${R}. ${why}`);
};
/** "Add: 468 + 375. What is the sum?" */
const caPlain: Gen = (rnd, level) => {
  const [a, b] = withCarry(rnd, level), S = a + b, why = colWhy(a, b);
  return nq(level, `Add: ${a} + ${b}. What is the sum?`, S, addSlips(a, b, why), `${S}. ${why}`);
};

type Story = { text: (a: number, b: number, nm: string, nm2: string) => string; ask: string; what: string };
const ADD9: Story[] = [
  { text: (a, b) => `A lantern shop made ${a} red lanterns and ${b} gold lanterns.`, ask: "How many lanterns did it make in all?", what: "the number of lanterns it made" },
  { text: (a, b) => `A train had ${a} people on it. At the next station, ${b} more people got on.`, ask: "How many people are on the train now?", what: "the number of people on the train now" },
  { text: (a, b) => `A school planted ${a} tulip bulbs in the fall and ${b} tulip bulbs in the spring.`, ask: "How many tulip bulbs did it plant in all?", what: "the number of tulip bulbs planted" },
];
const MORE9: Story[] = [
  { text: (a, b) => `The museum had ${a} visitors on Saturday. On Sunday it had ${b} more visitors than on Saturday.`, ask: "How many visitors came on Sunday?", what: "the number of visitors on Sunday" },
  { text: (a, b, n1, n2) => `${n1}'s class collected ${a} bottle caps. ${n2}'s class collected ${b} more bottle caps than ${n1}'s class.`, ask: "", what: "" },
];
const askMore = (k: number, n2: string) => (k === 0 ? MORE9[0].ask : `How many bottle caps did ${n2}'s class collect?`);
const whatMore = (k: number, n2: string) => (k === 0 ? MORE9[0].what : `the number of bottle caps ${n2}'s class collected`);
/** "A lantern shop made 368 red lanterns and 275 gold lanterns. How many lanterns did it make in all?" */
const wSum: Gen = (rnd, level) => {
  const [a, b] = withCarry(rnd, level, { any: true }), S = a + b, s = pick(rnd, ADD9), [n1, n2] = two(rnd), why = `Put both numbers together: ${a} + ${b} = ${S}.`;
  return nq(level, `${s.text(a, b, n1, n2)} ${s.ask}`, S, [...addSlips(a, b, why), [a > b ? a - b : b - a, `Put the numbers together; do not subtract. ${why}`]], `${S}. ${why}`);
};
/** "The museum had 486 visitors on Saturday. On Sunday it had 157 more visitors than on Saturday. How many visitors came on Sunday?" */
const wMore: Gen = (rnd, level) => {
  const [a, b] = withCarry(rnd, level, { any: true }), S = a + b, k = int(rnd, 0, 1), [n1, n2] = two(rnd), why = `"More than" means add: ${a} + ${b} = ${S}.`;
  return nq(level, `${MORE9[k].text(a, b, n1, n2)} ${askMore(k, n2)}`, S, [[a - b > 0 ? a - b : S - 10, a - b > 0 ? `"More than" means add, not take away. ${why}` : `The new ten was not carried. ${why}`], ...addSlips(a, b, why), [b, `${b} is how many more, not the total. ${why}`]], `${S}. ${why}`);
};
/** "… Which equation finds n, the number of lanterns it made?" */
const wEq: Gen = (rnd, level) => {
  const [a, b] = withCarry(rnd, level, { any: true }), S = a + b, [n1, n2] = two(rnd), more = rnd() < 0.5, k = int(rnd, 0, more ? 1 : 2);
  const [text, what] = more ? [MORE9[k].text(a, b, n1, n2), whatMore(k, n2)] : [ADD9[k].text(a, b, n1, n2), ADD9[k].what];
  const R = `${a} + ${b} = n`, why = `The unknown n is the total: ${a} + ${b} = ${S}.`;
  return textQ(level, `${text} Which equation finds n, ${what}?`, R, [[`${a} ${M} ${b} = n`, `Put the numbers together; do not take away. ${why}`], [`n + ${a} = ${b}`, `The total is more than ${b}, not less. ${why}`], [`${a} + n = ${b}`, `The unknown n is the total, not a part. ${why}`]], `${R}. ${why}`);
};
/** "The museum had 486 visitors on Saturday … How many visitors came on the two days together?" */
const wTwoDays: Gen = (rnd, level) => {
  const [a, b] = re((): P | undefined => { const a = int(rnd, 211, 449), b = int(rnd, 21, 189); return 2 * a + b <= 999 && nz(a) && nz(b) && (a % 10) + (b % 10) >= 10 ? [a, b] : undefined; }), sun = a + b, n = a + sun;
  const why = `Step 1: Sunday had ${a} + ${b} = ${sun}. Step 2: both days, ${a} + ${sun} = ${n}.`;
  return nq(level, `The museum had ${a} visitors on Saturday. On Sunday it had ${b} more visitors than on Saturday. How many visitors came on the two days together?`, n, [[sun, `${sun} is Sunday only. ${why}`], [a + b, `${a} + ${b} is Sunday, not both days. ${why}`], [n - 10, `The new ten was not carried. ${why}`], [n + 10, `One ten too many. ${why}`]], `${n}. ${why}`);
};

/** "Find the sum of 468 and 375." */
const fFind: Gen = (rnd, level) => {
  const [a, b] = withCarry(rnd, level, { two: level === "easy", any: level !== "hard" }), S = a + b, why = colWhy(a, b);
  return nq(level, `Find the sum of ${a} and ${b}.`, S, [...(b < 100 && a + 10 * b <= 1000 ? [[a + 10 * b, `The digits of ${b} were not lined up: ones go under ones. ${why}`]] as Cand[] : []), ...addSlips(a, b, why)], `${S}. ${why}`);
};
/** "Which number sentence is true?" (sums with slips) */
const fTrue: Gen = (rnd, level) => {
  const l = re(() => { const l = [0, 1, 2, 3].map(() => withCarry(rnd, level, { any: true })); return new Set(l.map(([a, b]) => a + b)).size === 4 && new Set(l.flat()).size === 8 ? l : undefined; });
  const [[a, b], ...rest] = l, R = `${a} + ${b} = ${a + b}`;
  const w = rest.map(([x, y]): TCand => { const ws = [colAdd(x, y, false, true), colAdd(x, y, true, false), x + y + 100].filter((z) => z !== x + y), z = ws[0]; return [`${x} + ${y} = ${z}`, `${x} + ${y} = ${x + y}, not ${z}.`]; });
  return textQ(level, "Which number sentence is true?", R, w, `${R}. ${colWhy(a, b)}`);
};
/** "Which sum is the greatest?" */
const fGreatest: Gen = (rnd, level) => {
  const l = re(() => { const l = [0, 1, 2, 3].map(() => withCarry(rnd, level, { any: true })), s = l.map(([a, b]) => a + b), m = Math.max(...s); return new Set(s).size === 4 && m - Math.max(...s.filter((x) => x !== m)) <= 60 ? l : undefined; });
  const s = l.map(([a, b]) => a + b), i = s.indexOf(Math.max(...s)), R = `${l[i][0]} + ${l[i][1]}`, why = `The sums are ${l.map(([a, b]) => `${a} + ${b} = ${a + b}`).join(", ")}. The greatest is ${s[i]}.`;
  return textQ(level, "Which sum is the greatest?", R, l.filter((_, j) => j !== i).map(([a, b]): TCand => [`${a} + ${b}`, `${a} + ${b} = ${a + b}, less than ${s[i]}. ${why}`]), `${R}. ${why}`);
};

/** "Find the missing digit: 468 + 375 = 8?3." (or in an addend) */
const mdOne = (where: "s" | "a" | "b"): Gen => (rnd, level) => {
  const [a, b] = withCarry(rnd, level), S = a + b, i = where === "s" ? (level === "hard" ? pick(rnd, [0, 1]) : 1) : where === "a" ? 2 : level === "hard" ? 0 : 1;
  const nums = [a, b, S], j = where === "s" ? 2 : where === "a" ? 0 : 1, n = dg(nums[j])[i], why = colWhy(a, b);
  const shown = nums.map((x, k) => (k === j ? dg(x).map((d, p) => (p === i ? "?" : String(d))).join("") : String(x)));
  const slip = j === 2 ? (dg(a)[i] + dg(b)[i]) % 10 : n + 1;
  return dq(level, `Find the missing digit: ${shown[0]} + ${shown[1]} = ${shown[2]}.`, n, [[slip, `The new ${i === 0 ? "hundred" : "ten"} carried into the ${PL[i]} was not counted. ${why}`], [n - 1, `One too few in the ${PL[i]}. ${why}`], [dg(S)[i], `That is the ${PL[i]} digit of the sum. ${why}`], [dg(a)[i], `That is the ${PL[i]} digit of ${a}. ${why}`], [n + 2, `Two too many in the ${PL[i]}. ${why}`], [n + 1, `One too many in the ${PL[i]}. ${why}`]].filter(([x]) => j !== 2 || x !== dg(S)[i]) as Cand[], `${n}. ${why}`);
};
/** "Find the missing digits: 4?8 + ?75 = 843. Which digits go in the boxes, in order?" */
const mdTwo = (op: "+" | "−"): Gen => (rnd, level) => {
  const [a, b] = op === "+" ? withCarry(rnd, level) : subAB(rnd, level === "easy" ? "medium" : level, "both"), r = op === "+" ? a + b : a - b, [i, j] = pick(rnd, [[1, 0], [2, 1], [0, 2], [1, 2]] as [number, number][]), x = dg(a)[i], y = dg(b)[j];
  const A = dg(a).map((d, p) => (p === i ? "?" : String(d))).join(""), B = dg(b).map((d, p) => (p === j ? "?" : String(d))).join(""), R = `${x} and ${y}`;
  const why = op === "+" ? `${a} + ${b} = ${r}. ${colWhy(a, b)}` : `${a} ${M} ${b} = ${r}. Check by adding: ${r} + ${b} = ${a}.`;
  const cand: [number, number][] = [[y, x], [x + 1, y], [x, y + 1], [x - 1, y], [x, y - 1], [x + 1, y - 1], [x - 1, y + 1], [x + 2, y], [x, y + 2], [x - 2, y], [x, y - 2], [x + 1, y + 1], [x - 1, y - 1]];
  const ok = (p: number, q: number) => { const aa = und(dg(a).map((d, k) => (k === i ? p : d)) as D3), bb = und(dg(b).map((d, k) => (k === j ? q : d)) as D3); return (op === "+" ? aa + bb : aa - bb) === r; };
  const w = cand.filter(([p, q]) => p >= 0 && p <= 9 && q >= 0 && q <= 9 && !(p === 0 && i === 0) && !(q === 0 && j === 0) && !ok(p, q)).map(([p, q]): TCand => [`${p} and ${q}`, `With ${p} and ${q} the sentence is not true. ${why}`]);
  return textQ(level, `Find the missing digits: ${A} ${op === "+" ? "+" : M} ${B} = ${r}. Which digits go in the boxes, in order?`, R, w, `${R}. ${why}`);
};

/** In/Out tables: four In numbers, a rule that adds r (two-digit, then three-digit), at least one Out with a new ten. */
function ioNums(rnd: Rnd, level: Level): [number, number[]] {
  return re((): [number, number[]] | undefined => {
    const r = level === "easy" ? int(rnd, 21, 98) : int(rnd, 111, L3(level, 99, 399, 599)), top = 999 - r;
    if (top < 150) return undefined;
    const ins = shuffled(rnd, Array.from({ length: 4 }, () => int(rnd, 101, top))).sort((x, y) => x - y);
    return new Set(ins).size === 4 && r % 10 && ins.some((x) => carries(x, r).co) && ins.every((x) => x % 10) ? [r, ins] : undefined;
  });
}
const IO = "Each Out number is its In number plus the rule.";
/** "Each Out number is its In number plus the rule. What Out number is hidden by the question mark?" */
const ioOut: Gen = (rnd, level) => {
  const [r, ins] = ioNums(rnd, level), c = int(rnd, 0, 3), x = ins[c], n = x + r, why = `In ${x}, rule: add ${r}. ${x} + ${r} = ${n}.`;
  return nq(level, `${IO} What Out number is hidden by the question mark?`, n, [...addSlips(x, r, why).slice(0, 2), ...(x > r ? [[x - r, `The rule adds; do not take away. ${why}`]] as Cand[] : []), [n + 10, `One ten too many. ${why}`], [n - 10, `One ten too few. ${why}`]], `${n}. ${why}`, { pic: { kind: "io", rule: r, ins, outs: ins.map((v) => v + r), ask: ["out", c] } });
};
/** "Each Out number is its In number plus the rule. What In number is hidden by the question mark?" */
const ioIn: Gen = (rnd, level) => {
  const [r, ins] = ioNums(rnd, level), c = int(rnd, 0, 3), x = ins[c], o = x + r, why = `Work back: take the rule from the Out number. ${o} ${M} ${r} = ${x}. Check: ${x} + ${r} = ${o}.`;
  return nq(level, `${IO} What In number is hidden by the question mark?`, x, [...(o + r <= 1000 ? [[o + r, `Going back from Out to In, take the rule away. ${why}`]] as Cand[] : []), [x + 10, `One ten too many. ${why}`], [x - 10, `One ten too few. ${why}`], [x + 100, `One hundred too many. ${why}`], [o, `${o} is the Out number. ${why}`]], `${x}. ${why}`, { pic: { kind: "io", rule: r, ins, outs: ins.map((v) => v + r), ask: ["in", c] } });
};
/** "Each Out number is its In number plus the rule. The rule is missing. What number does the rule add?" */
const ioRule: Gen = (rnd, level) => {
  const [r, ins] = ioNums(rnd, level), outs = ins.map((v) => v + r), why = `Out take away In: ${outs[0]} ${M} ${ins[0]} = ${r}. Check another column: ${ins[1]} + ${r} = ${outs[1]}.`;
  return nq(level, `${IO} The rule is missing. What number does the rule add?`, r, [[r + 10, `One ten too many: check a column. ${why}`], [r - 10, `One ten too few: check a column. ${why}`], [r + 100, `One hundred too many. ${why}`], [r > 100 ? r - 100 : r + 1, `Check a column. ${why}`]], `${r}. ${why}`, { pic: { kind: "io", ins, outs } });
};

// ---- 9-3: three or more addends ----
/** k addends: two-digit or three-digit (easy), three-digit after; every digit 1 or more, the sum within 999 and climbing. */
const addends = (rnd: Rnd, level: Level, k = 3) => re(() => {
  const l = Array.from({ length: k }, () => (level === "easy" ? int(rnd, 21, 249) : int(rnd, 111, k === 4 ? 299 : 399))), s = l.reduce((x, y) => x + y, 0);
  return new Set(l).size === k && l.every(nz) && s <= 999 && s >= L3(level, 300, 500, 650) && l.reduce((x, y) => x + (y % 10), 0) >= 10 ? l : undefined;
});
const sumL = (l: number[]) => l.reduce((x, y) => x + y, 0);
const manyWhy = (l: number[]) => {
  const o = sumL(l.map((x) => x % 10)), t = sumL(l.map((x) => Math.floor(x / 10) % 10)), h = sumL(l.map((x) => Math.floor(x / 100))), S = sumL(l);
  const c1 = Math.floor(o / 10), t1 = t + c1, c2 = Math.floor(t1 / 10);
  return `Ones: ${l.map((x) => x % 10).join(" + ")} = ${o}: write ${o % 10}, carry ${c1}. Tens: ${t} + ${c1} = ${t1}${c2 ? `: write ${t1 % 10}, carry ${c2}` : ""}. Hundreds: ${h}${c2 ? ` + ${c2} = ${h + c2}` : ""}. The sum is ${S}.`;
};
/** "Add the three numbers: 125 + 236 + 148. What is the sum?" (four at the hard level) */
const t3Sum = (k: 3 | 4): Gen => (rnd, level) => {
  const l = addends(rnd, level, k), S = sumL(l), carry = Math.floor(sumL(l.map((x) => x % 10)) / 10), why = manyWhy(l);
  return nq(level, `Add the ${k === 3 ? "three" : "four"} numbers: ${l.join(" + ")}. What is the sum?`, S, [[S - 10 * carry, `The ${carry === 1 ? "new ten" : `${carry} new tens`} from the ones ${carry === 1 ? "was" : "were"} not carried. ${why}`], [S - l[k - 1], `${l[k - 1]} was left out. ${why}`], [S + 10, `One ten too many. ${why}`], [S - 100, `One hundred too few. ${why}`], [S + 100, `One hundred too many. ${why}`]], `${S}. ${why}`, { pic: colPic(l) });
};
/** "125 + ___ + 148 = 509. What number goes in the blank?" */
const t3Miss: Gen = (rnd, level) => {
  const l = addends(rnd, level), S = sumL(l), [a, b, c] = l, why = `${a} + ${c} = ${a + c}, and ${S} ${M} ${a + c} = ${b}. Check: ${a} + ${b} + ${c} = ${S}.`;
  return nq(level, `${a} + ___ + ${c} = ${S}. What number goes in the blank?`, b, [[S - a, `${c} must be taken away too. ${why}`], [S - c, `${a} must be taken away too. ${why}`], [b + 10, `One ten too many. ${why}`], [b - 10, `One ten too few. ${why}`]], `${b}. ${why}`);
};
/** "Which three numbers have a sum of 509?" */
const t3Which: Gen = (rnd, level) => {
  const l = addends(rnd, level), S = sumL(l), R = l.join(" + ");
  const w = [10, -10, 100, -100, 20, -20, 1, -1].flatMap((d) => [0, 1, 2].map((i): number[] => l.map((x, j) => (j === i ? x + d : x)))).filter((m) => m.every((x) => x > 10 && nz(x))).map((m): TCand => [m.join(" + "), `${m.join(" + ")} = ${sumL(m)}, not ${S}.`]);
  return textQ(level, `Which three numbers have a sum of ${S}?`, R, shuffled(rnd, w), `${R}. ${manyWhy(l)}`);
};

type Story3 = { text: (l: number[]) => string; ask: string; what: string; miss: (l: number[], S: number) => string; missAsk: string };
const ADD3: Story3[] = [
  { text: ([a, b, c]) => `A school collected ${a} cans on Monday, ${b} cans on Tuesday and ${c} cans on Wednesday.`, ask: "How many cans did it collect in all?", what: "the number of cans collected", miss: ([a, b], S) => `In three days a school collected ${S} cans. It collected ${a} cans on Monday and ${b} cans on Tuesday.`, missAsk: "How many cans did it collect on Wednesday?" },
  { text: ([a, b, c]) => `A farm has ${a} hens, ${b} ducks and ${c} geese.`, ask: "How many birds does the farm have in all?", what: "the number of birds", miss: ([a, b], S) => `A farm has ${S} hens, ducks and geese. ${a} are hens and ${b} are ducks.`, missAsk: "How many geese are there?" },
  { text: ([a, b, c]) => `Three classes folded paper cranes: ${a}, ${b} and ${c}.`, ask: "How many paper cranes did they fold in all?", what: "the number of paper cranes", miss: ([a, b], S) => `Three classes folded ${S} paper cranes. The first class folded ${a} and the second ${b}.`, missAsk: "How many paper cranes did the third class fold?" },
];
/** "A school collected 245 cans on Monday, … How many cans did it collect in all?" */
const w3Sum: Gen = (rnd, level) => {
  const l = addends(rnd, level), S = sumL(l), s = pick(rnd, ADD3), carry = Math.floor(sumL(l.map((x) => x % 10)) / 10), why = `Add all three: ${l.join(" + ")} = ${S}.`;
  return nq(level, `${s.text(l)} ${s.ask}`, S, [[S - l[2], `${l[2]} was left out. ${why}`], [S - 10 * carry, `The new ten${carry > 1 ? "s" : ""} from the ones ${carry > 1 ? "were" : "was"} not carried. ${why}`], [S + 10, `One ten too many. ${why}`], [S - 100, `One hundred too few. ${why}`]], `${S}. ${why}`);
};
/** "In three days a school collected 743 cans. … How many cans did it collect on Wednesday?" */
const w3Miss: Gen = (rnd, level) => {
  const l = addends(rnd, level), S = sumL(l), [a, b, c] = l, s = pick(rnd, ADD3), why = `Step 1: ${a} + ${b} = ${a + b}. Step 2: ${S} ${M} ${a + b} = ${c}.`;
  return nq(level, `${s.miss(l, S)} ${s.missAsk}`, c, [[a + b, `${a + b} is the first two together. ${why}`], [S - a, `${b} must be taken away too. ${why}`], [S - b, `${a} must be taken away too. ${why}`], [c + 10, `One ten too many. ${why}`]], `${c}. ${why}`);
};
/** "… Which equation finds n, the number of cans collected?" */
const w3Eq: Gen = (rnd, level) => {
  const l = addends(rnd, level), [a, b, c] = l, S = sumL(l), s = pick(rnd, ADD3), R = `${a} + ${b} + ${c} = n`, why = `The unknown n is all three together: ${a} + ${b} + ${c} = ${S}.`;
  return textQ(level, `${s.text(l)} Which equation finds n, ${s.what}?`, R, [[`${a} + ${b} ${M} ${c} = n`, `Nothing is taken away. ${why}`], [`${a} ${M} ${b} + ${c} = n`, `Nothing is taken away. ${why}`], [`${a} + ${b} = n + ${c}`, `All three are added to make n. ${why}`]], `${R}. ${why}`);
};

// ---- subtracting: breaks ----
const breaks = (a: number, b: number) => { const [, at, ao] = dg(a), [, bt, bo] = dg(b), bt1 = ao < bo; return { bt1, bh1: at - (bt1 ? 1 : 0) < bt }; };
type Brk = "none" | "ten" | "hund" | "one" | "both" | "any";
/** a − b, a's tens 1 or more, b's digits 1 or more: the breaks asked ("one": a ten or a hundred). */
function subAB(rnd: Rnd, level: Level, k: Brk, two = false, dNz = false): P {
  return re((): P | undefined => {
    const a = int(rnd, L3(level, 311, 411, 611), 989), b = two ? int(rnd, 11, 99) : int(rnd, 111, a - 50), d = a - b, { bt1, bh1 } = breaks(a, b), [ah, at] = dg(a), [bh] = dg(b);
    if (!nz(b) || at === 0 || d < (two ? 100 : 50) || ah < bh || (dNz && !nz(d))) return undefined;
    const ok = k === "none" ? !bt1 && !bh1 && nz(a) : k === "ten" ? bt1 && !bh1 : k === "hund" ? !bt1 && bh1 : k === "one" ? bt1 !== bh1 : k === "both" ? bt1 && bh1 : bt1 || bh1;
    return ok && (k !== "none" || nz(d)) ? [a, b] : undefined;
  });
}
const lvBrk = (level: Level): Brk => L3(level, "one", "any", "both");
/** Column subtraction with a child's slips: the smaller digit from the bigger, a broken ten or hundred not made one less. */
const slipAbs = (a: number, b: number) => { const x = dg(a), y = dg(b); return und([Math.abs(x[0] - y[0]), Math.abs(x[1] - y[1]), Math.abs(x[2] - y[2])]); };
const subWhy = (a: number, b: number) => {
  const [ah, at, ao] = dg(a), [bh, bt, bo] = dg(b), { bt1, bh1 } = breaks(a, b), o = ao + (bt1 ? 10 : 0), t0 = at - (bt1 ? 1 : 0), t = t0 + (bh1 ? 10 : 0), h = ah - (bh1 ? 1 : 0);
  return `Ones: ${bt1 ? "break a ten, " : ""}${o} ${M} ${bo} = ${o - bo}. Tens: ${bh1 ? "break a hundred, " : ""}${t} ${M} ${bt} = ${t - bt}. Hundreds: ${bh ? `${h} ${M} ${bh} = ${h - bh}` : bh1 ? `${ah} less the broken hundred is ${h}` : `${h}`}. The difference is ${a - b}.`;
};
const subSlips = (a: number, b: number, why: string): Cand[] => {
  const d = a - b, { bt1, bh1 } = breaks(a, b), l: Cand[] = [];
  if (bt1 || bh1) l.push([slipAbs(a, b), `The smaller digit was taken from the bigger one; break a ten or a hundred instead. ${why}`]);
  if (bt1) l.push([d + 10, `A ten was broken, but the tens were not made one less. ${why}`]);
  if (bh1) l.push([d + 100, `A hundred was broken, but the hundreds were not made one less. ${why}`]);
  return [...l, [d - 10, `One ten too few. ${why}`], [d + 10, `One ten too many. ${why}`], [d - 100, `One hundred too few. ${why}`]];
};
const ps = (a: number, b: number, brk = false): CountPic => { const { bt1, bh1 } = breaks(a, b); return { kind: "placeSub", a: dg(a), away: dg(b), ...(brk && (bt1 || bh1) ? { brk: [bh1, bt1] as [boolean, boolean] } : {}) }; };

// ---- 9-4: partial differences ----
const backSteps = (b: number) => dg(b).map((x, i) => -x * [100, 10, 1][i]).filter((x) => x);
/** "The open number line takes 325 from 746: back by hundreds, then tens, then ones. Where does it end?" */
const nbEnd: Gen = (rnd, level) => {
  const [a, b] = subAB(rnd, level, L3(level, "none", "one", "both")), d = a - b, st = backSteps(b), why = `Start at ${a}. Back ${st.map((x) => -x).join(", then ")}: ${a} ${M} ${b} = ${d}.`;
  return nq(level, `The open number line takes ${b} from ${a}: back by hundreds, then tens, then ones. Where does it end?`, d, [[d + (b % 10), `That is the stop before the last jump. ${why}`], ...(a + b <= 1000 ? [[a + b, `The jumps go back, so take away. ${why}`]] as Cand[] : []), [d + 10, `One ten too many. ${why}`], [d - 10, `One ten too few. ${why}`], [d + 100, `One hundred too many. ${why}`]], `${d}. ${why}`, { pic: { kind: "open", start: a, steps: st } });
};
/** "Which subtraction does the open number line show?" */
const nbWhich: Gen = (rnd, level) => {
  const [a, b] = subAB(rnd, level, L3(level, "none", "one", "both")), d = a - b, st = backSteps(b), R = `${a} ${M} ${b}`, last = b % 10;
  const why = `The line starts at the dot, ${a}, and jumps back ${st.map((x) => -x).join(", ")}: ${b} in all. It ends at ${d}.`;
  return textQ(level, "Which subtraction does the open number line show?", R, [[`${a} ${M} ${b - last}`, `The last jump of ${last} is left out. ${why}`], [`${a} ${M} ${d}`, `${d} is where the line ends, not the number taken away. ${why}`], [`${a} ${M} ${b + 10}`, `Count the tens jump again. ${why}`], [`${d} ${M} ${b}`, `The line starts at ${a}, not at ${d}. ${why}`]], `${R}. ${why}`, { pic: { kind: "open", start: a, steps: st, end: true } });
};
/** "The open number line shows 746 − 325. How long is the jump with the question mark?" */
const nbJump: Gen = (rnd, level) => {
  const [a, b] = subAB(rnd, level, L3(level, "none", "one", "both")), st = backSteps(b), [bh, bt, bo] = dg(b), k = pick(rnd, [0, 1]), n = -st[k], why = `The jumps together take away ${b}: ${bh * 100}, ${bt * 10} and ${bo}. The ${k ? "tens" : "hundreds"} jump is ${n}.`;
  return nq(level, `The open number line shows ${a} ${M} ${b}. How long is the jump with the question mark?`, n, k ? [[bt, `The jump is ${bt} tens, which is ${n}. ${why}`], [bh * 100, `That is the hundreds jump. ${why}`], [n + 10, `One ten too many. ${why}`], [b, `${b} is all the jumps together. ${why}`]] : [[bh, `The jump is ${bh} hundreds, which is ${n}. ${why}`], [bt * 10, `That is the tens jump. ${why}`], [n + 100, `One hundred too many. ${why}`], [b, `${b} is all the jumps together. ${why}`]], `${n}. ${why}`, { pic: { kind: "open", start: a, steps: st, end: true, askStep: k } });
};
/** "Lea finds 712 − 486 by counting up on the open number line, from 486 to 712. What is the difference?" */
const nbUp: Gen = (rnd, level) => {
  const [a, b] = re((): P | undefined => { const [a, b] = subAB(rnd, level, "both"), h = Math.ceil(b / 100) * 100; return b % 10 && a - h >= 30 && (a - h) % 100 && Math.floor(b / 10) % 10 !== 9 ? [a, b] : undefined; });
  const t = Math.ceil(b / 10) * 10, h = Math.ceil(b / 100) * 100, st = [t - b, h - t, a - h], d = a - b, why = `The jumps are ${st.join(", ")}: ${st.join(" + ")} = ${d}. Check: ${b} + ${d} = ${a}.`;
  return nq(level, `${who(rnd)} finds ${a} ${M} ${b} by counting up on the open number line, from ${b} to ${a}. What is the difference?`, d, [[a, `${a} is where the jumps end, not the difference. ${why}`], [st[2], `That is only the last jump. ${why}`], [slipAbs(a, b), `The smaller digit was taken from the bigger one. ${why}`], [d + 10, `One ten too many. ${why}`], [d - 10, `One ten too few. ${why}`]], `${d}. ${why}`, { pic: { kind: "open", start: b, steps: st, end: true } });
};

/** "Find the difference: 768 − 325." */
const snFind: Gen = (rnd, level) => {
  const [a, b] = subAB(rnd, level, "none", level === "easy"), d = a - b, why = subWhy(a, b);
  return nq(level, `Find the difference: ${a} ${M} ${b}.`, d, [...(b < 100 && a - 10 * b >= 0 ? [[a - 10 * b, `The digits of ${b} were not lined up: ones go under ones. ${why}`]] as Cand[] : []), ...(a + b <= 1000 ? [[a + b, `Take away; do not add. ${why}`]] as Cand[] : []), [d + 10, `One ten too many. ${why}`], [d - 100, `One hundred too few. ${why}`], [b, `${b} is the number taken away. ${why}`]], `${d}. ${why}`);
};
/** "The columns take 325 from 768. No ten or hundred needs breaking. What difference goes in the box?" */
const snCol: Gen = (rnd, level) => {
  const [a, b] = subAB(rnd, level, "none"), d = a - b, why = subWhy(a, b);
  return nq(level, `The columns take ${b} from ${a}. No ten or hundred needs breaking. What difference goes in the box?`, d, [[swapTO(d), `The tens and the ones changed places. ${why}`], [d + 10, `One ten too many. ${why}`], [d - 100, `One hundred too few. ${why}`], [d + 100, `One hundred too many. ${why}`]], `${d}. ${why}`, { pic: colPic([a, b], "−") });
};
/** "Subtract place by place: 768 − 325 = 400 + ___ + 3. What number goes in the blank?" */
const snPart: Gen = (rnd, level) => {
  const [a, b] = subAB(rnd, level, "none"), d = a - b, k = L3(level, 1, pick(rnd, [0, 2]), pick(rnd, [0, 1, 2])), v = dg(d).map((x, i) => x * [100, 10, 1][i]), n = v[k], [ah, at, ao] = dg(a), [bh, bt, bo] = dg(b);
  const why = `Hundreds: ${ah * 100} ${M} ${bh * 100} = ${v[0]}. Tens: ${at * 10} ${M} ${bt * 10} = ${v[1]}. Ones: ${ao} ${M} ${bo} = ${v[2]}.`, u = [100, 10, 1][k];
  return nq(level, `Subtract place by place: ${a} ${M} ${b} = ${v.map((x, i) => (i === k ? "___" : String(x))).join(" + ")}. What number goes in the blank?`, n, [[n / u, k === 2 ? `One too few. ${why}` : `The part is ${n / u} ${PL[k]}, which is ${n}. ${why}`], [dg(a)[k] * u + dg(b)[k] * u, `Take away; do not add. ${why}`], [n + u, `One ${["hundred", "ten", ""][k] || "one"} too many. ${why}`], [dg(a)[k] * u, `That is the ${PL[k]} of ${a}. ${why}`]], `${n}. ${why}`);
};
/** "Which addition is the check for 768 − 325 = 443?" */
const snCheck: Gen = (rnd, level) => {
  const [a, b] = subAB(rnd, level, level === "hard" ? "any" : "none"), d = a - b, R = `${d} + ${b} = ${a}`, why = `The difference and the number taken away make the first number: ${d} + ${b} = ${a}.`;
  return textQ(level, `Which addition is the check for ${a} ${M} ${b} = ${d}?`, R, shuffled(rnd, [[`${a} + ${b} = ${a + b}`, `That adds the two numbers of the subtraction. ${why}`], [`${d} + ${a} = ${d + a}`, `That adds the difference to the first number. ${why}`], [`${a} ${M} ${d} = ${b}`, `That is a subtraction, not an addition. ${why}`]] as TCand[]), `${R}. ${why}`);
};
/** "768 − ___ = 443. What number goes in the blank?" */
const snMissB: Gen = (rnd, level) => {
  const [a, b] = subAB(rnd, level, level === "hard" ? "one" : "none"), d = a - b, why = `The number taken away is ${a} ${M} ${d} = ${b}. Check: ${a} ${M} ${b} = ${d}.`;
  return nq(level, `${a} ${M} ___ = ${d}. What number goes in the blank?`, b, [[d, `${d} is the difference. ${why}`], ...(a + d <= 1000 ? [[a + d, `Take ${d} from ${a}; do not add. ${why}`]] as Cand[] : []), [b + 10, `One ten too many. ${why}`], [b - 10, `One ten too few. ${why}`], [b + 100, `One hundred too many. ${why}`]], `${b}. ${why}`);
};

const PS = "The mat shows a number in blocks, and some blocks are crossed out.";
/** "The mat shows a number in blocks, and some blocks are crossed out. What number do the blocks that are not crossed out show?" */
const psLeft: Gen = (rnd, level) => {
  const [a, b] = subAB(rnd, level, "none"), d = a - b, why = `The mat shows ${a}; ${b} is crossed out. ${a} ${M} ${b} = ${d}.`;
  return nq(level, `${PS} What number do the blocks that are not crossed out show?`, d, [[a, `${a} is all the blocks. ${why}`], [b, `${b} is the crossed-out blocks. ${why}`], [d + 10, `One rod too many. ${why}`], [d - 100, `One flat too few. ${why}`], [swapTO(d), `Rods are tens and cubes are ones. ${why}`]], `${d}. ${why}`, { pic: ps(a, b) });
};
/** "Which subtraction do the blocks show?" */
const psWhich: Gen = (rnd, level) => {
  const [a, b] = subAB(rnd, level, "none"), d = a - b, R = `${a} ${M} ${b}`, why = `All the blocks show ${a}; the crossed-out ones show ${b}.`;
  return textQ(level, "Which subtraction do the blocks show?", R, shuffled(rnd, [[`${a} ${M} ${d}`, `${d} is what is left, not what is crossed out. ${why}`], [`${a} ${M} ${b + 10}`, `Count the crossed-out rods again. ${why}`], [`${a} ${M} ${b - 1}`, `Count the crossed-out cubes again. ${why}`], [`${a - 100} ${M} ${b}`, `Count every flat, crossed out or not. ${why}`]] as TCand[]), `${R}. ${why}`, { pic: ps(a, b) });
};
/** "The mat shows 768 − 325. How many flats, rods and cubes are not crossed out?" */
const psCount: Gen = (rnd, level) => {
  const [a, b] = subAB(rnd, level, "none"), d = dg(a - b), R = blocksW(d), why = `Flats: ${dg(a)[0]} ${M} ${dg(b)[0]} = ${d[0]}. Rods: ${dg(a)[1]} ${M} ${dg(b)[1]} = ${d[1]}. Cubes: ${dg(a)[2]} ${M} ${dg(b)[2]} = ${d[2]}.`;
  return textQ(level, `The mat shows ${a} ${M} ${b}. How many flats, rods and cubes are not crossed out?`, R, shuffled(rnd, [[blocksW(dg(b)), `Those are the crossed-out blocks. ${why}`], [blocksW(dg(a)), `Those are all the blocks. ${why}`], [blocksW([d[0], d[1] + 1, d[2]]), `One rod too many. ${why}`], [blocksW([d[0], d[2], d[1]]), `The rods and the cubes changed places. ${why}`], [blocksW([d[0], d[1], d[2] + 1]), `One cube too many. ${why}`], [blocksW([d[0] + 1, d[1], d[2]]), `One flat too many. ${why}`]] as TCand[]), `${R}. ${why}`, { pic: ps(a, b) });
};
/** "The mat shows 768 − 325. Tao crosses out 1 more flat and 2 more rods. What number is left now?" */
const psMore: Gen = (rnd, level) => {
  const [a, b, x, y] = re((): [number, number, number, number] | undefined => { const [a, b] = subAB(rnd, level, "none"), [h, t] = dg(a - b), x = int(rnd, 1, 2), y = int(rnd, 1, 3); return h > x && t > y && x !== y ? [a, b, x, y] : undefined; });
  const d = a - b, n = d - 100 * x - 10 * y, why = `${d} is left. ${pl(x, "more flat is", "more flats are")} ${100 * x} and ${pl(y, "more rod is", "more rods are")} ${10 * y}: ${d} ${M} ${100 * x + 10 * y} = ${n}.`;
  return nq(level, `The mat shows ${a} ${M} ${b}. ${who(rnd)} crosses out ${pl(x, "more flat", "more flats")} and ${pl(y, "more rod", "more rods")}. What number is left now?`, n, [[d, `${d} is what was left before. ${why}`], [d - 10 * x - 100 * y, `A flat is 100 and a rod is 10, not the other way. ${why}`], [d - 100 * x, `The new rods crossed out were left out. ${why}`], [d - 10 * y, `The new flats crossed out were left out. ${why}`]], `${n}. ${why}`, { pic: ps(a, b) });
};

// ---- 9-5: regrouping to subtract ----
/** "… A rod or a flat was broken where needed. What number do the blocks that are not crossed out show?" */
const prLeft: Gen = (rnd, level) => {
  const [a, b] = subAB(rnd, level, lvBrk(level)), d = a - b, why = subWhy(a, b);
  return nq(level, `${PS} A rod or a flat was broken where it was needed. What number do the blocks that are not crossed out show?`, d, [...subSlips(a, b, why), [a, `${a} is all the blocks. ${why}`]], `${d}. ${why}`, { pic: ps(a, b, true) });
};
const BREAKS = ["A rod into 10 cubes", "A flat into 10 rods", "A rod and a flat", "Nothing"];
/** "To take 325 from 742 with blocks, what must be broken?" */
const prBreak: Gen = (rnd, level) => {
  const [a, b] = level === "easy" && rnd() < 0.25 ? subAB(rnd, level, "none") : subAB(rnd, level, level === "hard" ? pick(rnd, ["both", "one"] as Brk[]) : "one"), { bt1, bh1 } = breaks(a, b), R = BREAKS[bt1 && bh1 ? 2 : bt1 ? 0 : bh1 ? 1 : 3];
  const [, at, ao] = dg(a), [, bt, bo] = dg(b), why = `Cubes: ${ao} ${bt1 ? "is less than" : "is enough for"} ${bo}${bt1 ? ", so break a rod" : ""}. Rods: ${at - (bt1 ? 1 : 0)}${bt1 ? " are left after that" : ""}, ${bh1 ? "less than" : "enough for"} ${bt}${bh1 ? ", so break a flat" : ""}.`;
  return textQ(level, `To take ${b} from ${a} with blocks, what must be broken?`, R, BREAKS.filter((x) => x !== R).map((x): TCand => [x, `Check the cubes, then the rods. ${why}`]), `${R}. ${why}`);
};
/** "After the break, how many rods are not crossed out?" */
const prRods: Gen = (rnd, level) => {
  const [a, b] = re((): P | undefined => { const [a, b] = subAB(rnd, level, level === "easy" ? "ten" : lvBrk(level)); return dg(a - b)[1] >= 2 ? [a, b] : undefined; }), n = dg(a - b)[1], [, at] = dg(a), [, bt] = dg(b), why = subWhy(a, b);
  return nq(level, `The mat shows ${a} ${M} ${b}. After the breaks, how many rods are not crossed out?`, n, [[Math.abs(at - bt), `The smaller digit was taken from the bigger one. ${why}`], [n + 1, `The rod broken into cubes is not a rod any more. ${why}`], [at, `${at} rods were there before. ${why}`], [bt, `${bt} rods are crossed out. ${why}`], [n - 1, `One rod too few. ${why}`]], `${n}. ${why}`, { pic: ps(a, b, true) });
};
/** "After the breaks, how many flats are not crossed out?" */
const prFlats: Gen = (rnd, level) => {
  const [a, b] = re((): P | undefined => { const [a, b] = subAB(rnd, level, "both"); return a - b >= 200 ? [a, b] : undefined; }), n = dg(a - b)[0], [ah] = dg(a), [bh] = dg(b), why = subWhy(a, b);
  return nq(level, `The mat shows ${a} ${M} ${b}. After the breaks, how many flats are not crossed out?`, n, [[ah - bh, `The flat broken into rods is not a flat any more. ${why}`], [ah, `${ah} flats were there before. ${why}`], [bh, `${bh} flats are crossed out. ${why}`], [n + 2, `Two flats too many. ${why}`]], `${n}. ${why}`, { pic: ps(a, b, true) });
};

/** "Use expanded form to subtract 742 − 325. What is the difference?" */
const xfDiff: Gen = (rnd, level) => {
  const [a, b] = subAB(rnd, level, lvBrk(level)), d = a - b, why = subWhy(a, b);
  return nq(level, `Use expanded form to subtract ${a} ${M} ${b}. What is the difference?`, d, subSlips(a, b, why), `${d}. ${why}`);
};
/** a written again for b: [hundreds, tens, ones] values, only the breaks needed. */
const renamed = (a: number, b: number): D3 => { const [ah, at, ao] = dg(a), { bt1, bh1 } = breaks(a, b); return [(ah - (bh1 ? 1 : 0)) * 100, (at - (bt1 ? 1 : 0) + (bh1 ? 10 : 0)) * 10, ao + (bt1 ? 10 : 0)]; };
/** "To subtract 742 − 358, write 742 again so each place has enough. Which is right?" */
const xfRename: Gen = (rnd, level) => {
  const [a, b] = re((): P | undefined => { const [a, b] = subAB(rnd, level, lvBrk(level)), r = renamed(a, b); return r.every((x) => x > 0) ? [a, b] : undefined; }), r = renamed(a, b), [ah, at, ao] = dg(a), { bt1, bh1 } = breaks(a, b), R = r.join(" + ");
  const why = `${a} = ${expd(a)}. ${bt1 ? `Break a ten: ${ao} ones become ${ao + 10}. ` : ""}${bh1 ? `Break a hundred: the tens become ${r[1] / 10} tens. ` : ""}${R} is still ${a}, with enough in each place to take ${b}.`;
  const w: [D3, string][] = [[[ah * 100, at * 10, ao + 10], "The ones got 10 more, but the tens did not lose a ten."], [[ah * 100, (at + 10) * 10, ao], "The tens got 10 more, but the hundreds did not lose a hundred."], [[r[0], r[1], ao], "A ten was broken, but the ones did not get 10 more."], [[ah * 100, r[1], r[2]], "A hundred was broken, but the hundreds did not lose one."], [[ah * 100, at * 10, ao], `That is ${a} as it was: not enough in every place.`], [[r[0], r[1] - 10, r[2]], `That is not ${a} any more: a ten is missing.`], [[r[0], r[1], r[2] + 10], `That is not ${a} any more: 10 ones too many.`], [[r[0] - 100, r[1], r[2]], `That is not ${a} any more: a hundred is missing.`]];
  return textQ(level, `To subtract ${a} ${M} ${b}, write ${a} again so each place has enough. Which is right?`, R, shuffled(rnd, w.filter(([d]) => d.every((x) => x > 0) && d.join(" + ") !== R).map(([d, t]): TCand => [d.join(" + "), `${t} ${why}`])), `${R}. ${why}`);
};
/** "Subtract in expanded form: 742 − 325 = 400 + ___ + 7. What number goes in the blank?" */
const xfBlank: Gen = (rnd, level) => {
  const [a, b] = subAB(rnd, level, lvBrk(level), false, true), d = a - b, k = level === "hard" ? pick(rnd, [0, 1]) : 1, v = dg(d).map((x, i) => x * [100, 10, 1][i]), n = v[k], u = [100, 10][k], why = subWhy(a, b);
  return nq(level, `Subtract in expanded form: ${a} ${M} ${b} = ${v.map((x, i) => (i === k ? "___" : String(x))).join(" + ")}. What number goes in the blank?`, n, [[Math.abs(dg(a)[k] - dg(b)[k]) * u, `The smaller digit was taken from the bigger one. ${why}`], [n + u, k === 1 ? `A ten was broken for the ones, so the tens are one less. ${why}` : `A hundred was broken for the tens, so the hundreds are one less. ${why}`], [n / u, `The part is ${n / u} ${PL[k]}, which is ${n}. ${why}`], [n - u, `One ${k ? "ten" : "hundred"} too few. ${why}`]], `${n}. ${why}`);
};

/** "The columns show 742 − 358. Break a ten and a hundred. What difference goes in the box?" */
const rgCol: Gen = (rnd, level) => {
  const [a, b] = subAB(rnd, level, "both"), d = a - b, why = subWhy(a, b);
  return nq(level, `The columns show ${a} ${M} ${b}. Break a ten and a hundred. What difference goes in the box?`, d, subSlips(a, b, why), `${d}. ${why}`, { pic: colPic([a, b], "−") });
};
const MISTAKE = ["The smaller digit was taken from the bigger one", "A ten was broken, but the tens were not made one less", "A hundred was broken, but the hundreds were not made one less"];
/** "Lea subtracts 742 − 358 and writes 416. What mistake did Lea make?" (across zeros too) */
const subError = (zero: boolean): Gen => (rnd, level) => {
  const [a, b] = re((): P | undefined => { const [a, b] = zero ? zeroAB(rnd, level === "hard" ? "medium" : level) : subAB(rnd, level, "both"), d = a - b; return new Set([d, slipAbs(a, b), d + 10, d + 100]).size === 4 ? [a, b] : undefined; });
  const d = a - b, ws = [slipAbs(a, b), d + 10, d + 100], k = int(rnd, 0, 2), w = ws[k], nm = who(rnd), why = zero ? zeroWhy(a, b) : subWhy(a, b);
  return textQ(level, `${nm} subtracts ${a} ${M} ${b} and writes ${w}. What mistake did ${nm} make?`, MISTAKE[k], [...MISTAKE.filter((_, j) => j !== k).map((x): TCand => [x, `That mistake gives ${ws[MISTAKE.indexOf(x)]}, not ${w}. ${why}`]), [`No mistake: ${w} is right`, `${w} + ${b} = ${w + b}, not ${a}. ${why}`]], `${MISTAKE[k]}. ${why}`);
};
/** "Take 358 away from 742. What is left?" */
const rgPlain: Gen = (rnd, level) => {
  const [a, b] = subAB(rnd, level, "both"), d = a - b, why = subWhy(a, b);
  return nq(level, `Take ${b} away from ${a}. What is left?`, d, subSlips(a, b, why), `${d}. ${why}`);
};

/** "Find the missing digit: 7?2 − 358 = 384." (in the first number, the number taken away or the difference) */
const smOne = (where: "a" | "b" | "d"): Gen => (rnd, level) => {
  const [a, b] = re((): P | undefined => { const [a, b] = subAB(rnd, level, lvBrk(level)); return a - b >= 100 ? [a, b] : undefined; }), d = a - b, nums = [a, b, d], j = where === "a" ? 0 : where === "b" ? 1 : 2, i = level === "hard" ? (where === "d" ? 1 : 0) : where === "a" ? 1 : where === "b" ? 2 : 1;
  const n = dg(nums[j])[i], shown = nums.map((x, k) => (k === j ? dg(x).map((q, p) => (p === i ? "?" : String(q))).join("") : String(x))), why = `${subWhy(a, b)} Check: ${d} + ${b} = ${a}.`;
  const slip = j === 2 ? Math.abs(dg(a)[i] - dg(b)[i]) : n + 1;
  return dq(level, `Find the missing digit: ${shown[0]} ${M} ${shown[1]} = ${shown[2]}.`, n, [[slip, j === 2 ? `The smaller digit was taken from the bigger one. ${why}` : `A ten or a hundred broken in the ${PL[i]} was not counted. ${why}`], [n - 1, `One too few in the ${PL[i]}. ${why}`], [n + 2, `Two too many in the ${PL[i]}. ${why}`], [n + 1, `One too many in the ${PL[i]}. ${why}`], [dg(d)[i], `That is the ${PL[i]} digit of the difference. ${why}`]], `${n}. ${why}`);
};

/** "Which subtraction has a difference of 384?" */
const rhWhich: Gen = (rnd, level) => {
  const [a, b] = subAB(rnd, level, "both"), d = a - b, R = `${a} ${M} ${b}`, why = subWhy(a, b);
  const w = ([[a + 10, b], [a, b + 10], [a + 100, b], [a, b - 100], [a - 10, b], [a, b - 10], [a - 100, b], [a, b + 100]] as P[]).filter(([x, y]) => x <= 999 && y > 100 && x - y > 0).map(([x, y]): TCand => [`${x} ${M} ${y}`, `${x} ${M} ${y} = ${x - y}, not ${d}. ${why}`]);
  return textQ(level, `Which subtraction has a difference of ${d}?`, R, shuffled(rnd, w), `${R}. ${why}`);
};
/** "Which difference is the greatest?" */
const rhGreatest: Gen = (rnd, level) => {
  const l = re(() => { const l = [0, 1, 2, 3].map(() => subAB(rnd, level, "both")), s = l.map(([a, b]) => a - b), m = Math.max(...s); return new Set(s).size === 4 && m - Math.max(...s.filter((x) => x !== m)) <= 60 ? l : undefined; });
  const s = l.map(([a, b]) => a - b), i = s.indexOf(Math.max(...s)), R = `${l[i][0]} ${M} ${l[i][1]}`, why = `The differences are ${l.map(([a, b]) => `${a} ${M} ${b} = ${a - b}`).join(", ")}. The greatest is ${s[i]}.`;
  return textQ(level, "Which difference is the greatest?", R, l.filter((_, j) => j !== i).map(([a, b]): TCand => [`${a} ${M} ${b}`, `${a} ${M} ${b} = ${a - b}, less than ${s[i]}. ${why}`]), `${R}. ${why}`);
};
/** "Which number sentence is true?" (differences with slips) */
const rhTrue: Gen = (rnd, level) => {
  const l = re(() => { const l = [0, 1, 2, 3].map(() => subAB(rnd, level, "both")); return new Set(l.map(([a, b]) => a - b)).size === 4 && new Set(l.flat()).size === 8 ? l : undefined; });
  const [[a, b], ...rest] = l, R = `${a} ${M} ${b} = ${a - b}`;
  const w = rest.map(([x, y], j): TCand => { const z = [slipAbs(x, y), x - y + 10, x - y + 100][j]; return [`${x} ${M} ${y} = ${z}`, `${x} ${M} ${y} = ${x - y}, not ${z}.`]; });
  return textQ(level, "Which number sentence is true?", R, w, `${R}. ${subWhy(a, b)}`);
};
/** "What is the difference between 742 and 358?" */
const rhPlain: Gen = (rnd, level) => {
  const [a, b] = subAB(rnd, level, "both"), d = a - b, why = subWhy(a, b);
  return nq(level, `What is the difference between ${a} and ${b}?`, d, subSlips(a, b, why), `${d}. ${why}`);
};

// ---- 9-6: strategies ----
/** "Subtract: 642 − 78." (a two-digit number at the easy level) */
const dFind: Gen = (rnd, level) => {
  const [a, b] = subAB(rnd, level, L3(level, "any", "one", "both"), level === "easy"), d = a - b, why = subWhy(a, b);
  return nq(level, `Subtract: ${a} ${M} ${b}.`, d, [...(b < 100 && a - 10 * b > 0 ? [[a - 10 * b, `The digits of ${b} were not lined up: ones go under ones. ${why}`]] as Cand[] : []), ...subSlips(a, b, why)], `${d}. ${why}`);
};
/** "Sam says 642 − 378 = 274. Check with addition. Is Sam right?" */
const dCheck: Gen = (rnd, level) => {
  const [a, b] = subAB(rnd, level, lvBrk(level)), d = a - b, nm = who(rnd), D = rnd() < 0.4 ? d : pick(rnd, subSlips(a, b, "").map(([x]) => x).filter((x) => x > 0 && x !== d && x + b <= 1000).slice(0, 3)), T = D + b;
  const R = D === d ? `Yes: ${D} + ${b} = ${a}` : `No: ${D} + ${b} = ${T}`, why = `Add the difference and the number taken away: ${D} + ${b} = ${T}${T === a ? ", the first number" : `, not ${a}`}. ${a} ${M} ${b} = ${d}.`;
  const w: TCand[] = D === d ? [[`No: ${D} + ${b} = ${a + 10}`, `${D} + ${b} = ${a}. ${why}`], [`No: ${D} + ${b} = ${a - 100}`, `${D} + ${b} = ${a}. ${why}`], [`Yes: ${D} + ${b} = ${a + 10}`, `${D} + ${b} = ${a}, not ${a + 10}. ${why}`]]
    : [[`Yes: ${D} + ${b} = ${a}`, `${D} + ${b} = ${T}, not ${a}. ${why}`], [`No: ${D} + ${b} = ${T - 100}`, `${D} + ${b} = ${T}. ${why}`], [`Yes: ${D} + ${b} = ${T}`, `${T} is not ${a}, so ${D} is wrong. ${why}`]];
  return textQ(level, `${nm} says ${a} ${M} ${b} = ${D}. Check with addition. Is ${nm} right?`, R, w, `${R}. ${why}`);
};
/** "Take 378 away from a number and 264 is left. What is the number?" */
const dMiss: Gen = (rnd, level) => {
  const [a, b] = re((): P | undefined => { const [a, b] = subAB(rnd, level, lvBrk(level)); return a - b !== b ? [a, b] : undefined; }), d = a - b, why = `Work back: add. ${d} + ${b} = ${a}. Check: ${a} ${M} ${b} = ${d}.`;
  return nq(level, `Take ${b} away from a number and ${d} is left. What is the number?`, a, [[Math.abs(b - d), `Add ${d} and ${b}; do not subtract. ${why}`], [a - 10, `The new ten was not carried. ${why}`], [a + 10, `One ten too many. ${why}`], [a - 100, `One hundred too few. ${why}`]], `${a}. ${why}`);
};

/** Across zeros: a whole hundred (easy), a 0 in the tens (medium), 1,000 or either (hard). */
function zeroAB(rnd: Rnd, level: Level): P {
  return re((): P | undefined => {
    const k = level === "easy" ? 0 : level === "medium" ? 1 : int(rnd, 0, 2), a = k === 2 ? 1000 : int(rnd, 3, 9) * 100 + (k ? int(rnd, 1, 7) : 0), b = int(rnd, 111, a - 60);
    return nz(b) && b % 10 > a % 10 && a - b >= 50 ? [a, b] : undefined;
  });
}
const zeroWhy = (a: number, b: number) => {
  const [bh, bt, bo] = dg(b), H = Math.floor(a / 100) - 1, O = (a % 10) + 10, d = a - b;
  return `${a} has no tens: break a hundred into 10 tens, then a ten into 10 ones. ${a} is ${H} hundreds, 9 tens and ${O} ones. Ones: ${O} ${M} ${bo} = ${O - bo}. Tens: 9 ${M} ${bt} = ${9 - bt}. Hundreds: ${H} ${M} ${bh} = ${H - bh}. The difference is ${d}.`;
};
/** "Subtract across zeros: 600 − 274. What is the difference?" */
const zFind: Gen = (rnd, level) => {
  const [a, b] = zeroAB(rnd, level), d = a - b, why = zeroWhy(a, b);
  return nq(level, `Subtract across zeros: ${a} ${M} ${b}. What is the difference?`, d, [...(a < 1000 ? [[slipAbs(a, b), `The smaller digit was taken from the bigger one. ${why}`]] as Cand[] : []), [d + 10, `The tens were left as 10; one ten was broken into ones, so 9 tens are left. ${why}`], [d + 100, `A hundred was broken, but the hundreds were not made one less. ${why}`], [d - 10, `One ten too few. ${why}`], [d - 100, `One hundred too few. ${why}`]], `${d}. ${why}`);
};
/** "To subtract 600 − 274, how can you write 600 so every place has enough?" */
const zRename: Gen = (rnd, level) => {
  const [a, b] = zeroAB(rnd, level === "hard" ? "medium" : level), H = Math.floor(a / 100), O = a % 10, R = `${H - 1} hundreds, 9 tens, ${O + 10} ones`, why = zeroWhy(a, b);
  const w: TCand[] = [[`${H - 1} hundreds, 10 tens, ${O + 10} ones`, `One of the 10 tens was broken into ones: 9 tens are left. ${why}`], [`${H} hundreds, 9 tens, ${O + 10} ones`, `A hundred was broken, so the hundreds are one less. ${why}`], [`${H - 1} hundreds, 10 tens, ${O} ones`, `That is still ${a}, but ${O} ones are not enough to take ${b % 10}. ${why}`], [`${H - 1} hundreds, 9 tens, ${O} ones`, `The ones get the broken ten: ${O + 10}. ${why}`]];
  return textQ(level, `To subtract ${a} ${M} ${b}, how can you write ${a} so every place has enough?`, R, w, `${R}. ${why}`);
};
/** "Kai finds 700 − 268 by taking 1 from both numbers: 699 − 267. What is the difference?" */
const zSame: Gen = (rnd, level) => {
  const [a, b] = zeroAB(rnd, level === "hard" ? "hard" : "easy"), d = a - b, nm = who(rnd), why = `Taking 1 from both numbers keeps the difference: ${a - 1} ${M} ${b - 1} needs no breaking, and it is ${d}.`;
  return nq(level, `${nm} finds ${a} ${M} ${b} by taking 1 from both numbers: ${a - 1} ${M} ${b - 1}. What is the difference?`, d, [[d - 1, `Both numbers lost 1, so the difference does not change. ${why}`], [d + 1, `Both numbers lost 1, so the difference does not change. ${why}`], [d + 10, `One ten too many. ${why}`], [d - 10, `One ten too few. ${why}`], [d + 100, `One hundred too many. ${why}`]], `${d}. ${why}`);
};

type SubStory = { text: (a: number, b: number, nm: string, nm2: string) => string; ask: (nm: string, nm2: string) => string };
const TAKE9: SubStory[] = [
  { text: (a, b) => `A concert hall had ${a} chairs set out. Then ${b} chairs were put away.`, ask: () => "How many chairs are still set out?" },
  { text: (a, b) => `A shop had ${a} paper fans and sold ${b} of them.`, ask: () => "How many paper fans does the shop have left?" },
];
const CMP9: SubStory[] = [
  { text: (a, b) => `A bakery baked ${a} buns and ${b} rolls.`, ask: () => "How many more buns than rolls did it bake?" },
  { text: (a, b, n1, n2) => `${n1}'s team scored ${a} points. ${n2}'s team scored ${b} points.`, ask: (_, n2) => `How many fewer points did ${n2}'s team score?` },
];
/** "A concert hall had 812 chairs set out. Then 345 chairs were put away. How many chairs are still set out?" */
const wsStory = (k: "take" | "cmp"): Gen => (rnd, level) => {
  const [a, b] = subAB(rnd, level, lvBrk(level)), d = a - b, s = pick(rnd, k === "take" ? TAKE9 : CMP9), [n1, n2] = two(rnd), why = `${k === "take" ? "Take away" : "Compare: subtract"}: ${a} ${M} ${b} = ${d}.`;
  return nq(level, `${s.text(a, b, n1, n2)} ${s.ask(n1, n2)}`, d, [...(a + b <= 1000 ? [[a + b, `${k === "take" ? "Taking away" : "Finding how many more or fewer"} means subtract, not add. ${why}`]] as Cand[] : []), ...subSlips(a, b, why)], `${d}. ${why}`);
};
/** "A box had 812 beads. After Mei used some, 345 beads are left. How many beads did Mei use?" */
const wsChange: Gen = (rnd, level) => {
  const [a, b] = subAB(rnd, level, lvBrk(level)), d = a - b, nm = who(rnd), why = `Used and left make all the beads: ${a} ${M} ${d} = ${b}. Check: ${b} + ${d} = ${a}.`;
  return nq(level, `A box had ${a} beads. After ${nm} used some, ${d} beads are left. How many beads did ${nm} use?`, b, [[d, `${d} beads are left, not used. ${why}`], [b + 10, `One ten too many. ${why}`], [b - 10, `One ten too few. ${why}`], [b + 100, `One hundred too many. ${why}`], [a, `${a} is all the beads. ${why}`]], `${b}. ${why}`);
};
/** "Lea gave away 345 stamps and has 467 stamps left. How many stamps did Lea have at first?" */
const wsStart: Gen = (rnd, level) => {
  const [a, b] = subAB(rnd, level, lvBrk(level)), d = a - b, nm = who(rnd), why = `Work back: add the stamps given away to the stamps left. ${d} + ${b} = ${a}.`;
  return nq(level, `${nm} gave away ${b} stamps and has ${d} stamps left. How many stamps did ${nm} have at first?`, a, [[Math.abs(b - d), `Work back by adding, not subtracting. ${why}`], [a - 10, `The new ten was not carried. ${why}`], [a - 100, `The new hundred was not carried. ${why}`], [a + 10, `One ten too many. ${why}`]], `${a}. ${why}`);
};

/** "The same number goes in both blanks: 386 + ___ = 621 and 621 − ___ = 386. What is the number?" */
const famQ: Gen = (rnd, level) => {
  const [s, x] = subAB(rnd, level, lvBrk(level)), y = s - x, why = `Both sentences are in one fact family: ${y} + ${x} = ${s} and ${s} ${M} ${x} = ${y}. ${s} ${M} ${y} = ${x}.`;
  return nq(level, `The same number goes in both blanks: ${y} + ___ = ${s} and ${s} ${M} ___ = ${y}. What is the number?`, x, [...(s + y <= 1000 ? [[s + y, `Find the part: take ${y} from ${s}. ${why}`]] as Cand[] : []), [x + 10, `One ten too many. ${why}`], [x - 10, `One ten too few. ${why}`], [y, `${y} is already in both sentences. ${why}`], [x + 100, `One hundred too many. ${why}`]], `${x}. ${why}`);
};
/** "What number makes the sentence true? ___ + 247 = 900 − 128" (and the other mixed forms) */
const mixQ = (k: 1 | 2 | 3): Gen => (rnd, level) => {
  const Q = (eq: string) => `What number makes the sentence true? ${eq}`;
  if (k === 1) {
    const [c, e] = subAB(rnd, level, lvBrk(level)), r = c - e, [b, x] = re((): P | undefined => { const b = int(rnd, 21, r - 21); return b % 10 && (r - b) % 10 ? [b, r - b] : undefined; });
    const why = `The right side is ${c} ${M} ${e} = ${r}. ${r} ${M} ${b} = ${x}, so ${x} + ${b} = ${r}.`;
    return nq(level, Q(`___ + ${b} = ${c} ${M} ${e}`), x, [[r, `${r} is the right side; ${b} is added to the blank. ${why}`], ...(r + b <= 1000 ? [[r + b, `Take ${b} from ${r}; do not add it. ${why}`]] as Cand[] : []), [x + 10, `One ten too many. ${why}`], [x - 10, `One ten too few. ${why}`]], `${x}. ${why}`);
  }
  if (k === 2) {
    const [c, e, a] = re((): [number, number, number] | undefined => { const c = int(rnd, 111, 499), e = int(rnd, 21, 299), a = int(rnd, c + e + 21, 989); return a % 10 && c % 10 && e % 10 && (c % 10) + (e % 10) >= 10 ? [c, e, a] : undefined; }), r = c + e, x = a - r;
    const why = `The right side is ${c} + ${e} = ${r}. ${a} ${M} ${r} = ${x}, so ${a} ${M} ${x} = ${r}.`;
    return nq(level, Q(`${a} ${M} ___ = ${c} + ${e}`), x, [[r, `${r} is the right side, not the number taken away. ${why}`], [a - c, `Add ${c} and ${e} first. ${why}`], [x + 10, `The new ten in ${c} + ${e} was not carried. ${why}`], [x - 10, `One ten too few. ${why}`]], `${x}. ${why}`);
  }
  const [a, c, t] = re((): [number, number, number] | undefined => { const a = int(rnd, 211, 599), c = int(rnd, 111, 399), t = int(rnd, Math.max(111, a - c + 21), 989); return t + c - a > 20 && t + c <= 1000 && a % 10 && c % 10 && t % 10 ? [a, c, t] : undefined; }), x = t + c - a;
  const why = `Work back: ${t} + ${c} = ${t + c}, then ${t + c} ${M} ${a} = ${x}. Check: ${a} + ${x} ${M} ${c} = ${t}.`;
  return nq(level, Q(`${a} + ___ ${M} ${c} = ${t}`), x, [[t - a, `${c} is taken away, so add it back first. ${why}`], [t + c, `${a} must be taken away too. ${why}`], [x + 10, `One ten too many. ${why}`], [x - 10, `One ten too few. ${why}`]], `${x}. ${why}`);
};

// ---- 9-7: construct arguments ----
type W2 = { text: string; ask: string; n: number; c: Cand[]; why: string };
/** Two-step stories to 1,000: [0] seats left, [1] bought then gave, [2] sold then made. */
function twoStep9(rnd: Rnd, level: Level): W2 {
  const k = int(rnd, 0, 2), nm = who(rnd), top = L3(level, 600, 800, 999);
  const [a, b, c] = re((): [number, number, number] | undefined => { const a = int(rnd, 211, top), b = int(rnd, 41, 399), c = int(rnd, 41, 299); const ok = k === 0 ? a - b - c > 20 : k === 1 ? a + b <= top && a + b - c > 20 : a - b > 20 && a - b + c <= top; return ok && b !== c && nz(a) && nz(b) && nz(c) ? [a, b, c] : undefined; });
  if (k === 0) { const n = a - b - c, why = `Step 1: ${a} ${M} ${b} = ${a - b}. Step 2: ${a - b} ${M} ${c} = ${n}.`; return { text: `A theater has ${a} seats. ${b} people sat down before the show, and ${c} more came in later.`, ask: "How many seats are still empty?", n, why, c: [[a - b, `${a - b} is step 1 only. ${why}`], [b + c, `${b + c} seats are full; take them from ${a}. ${why}`], [a - b + c, `The people who came later fill seats too. ${why}`]] }; }
  if (k === 1) { const n = a + b - c, why = `Step 1: ${a} + ${b} = ${a + b}. Step 2: ${a + b} ${M} ${c} = ${n}.`; return { text: `${nm} had ${a} stamps, bought ${b} more, then gave ${c} to a friend.`, ask: `How many stamps does ${nm} have now?`, n, why, c: [[a + b, `${a + b} is step 1 only. ${why}`], [a + b + c, `Giving away takes away. ${why}`], [a - b + c, `Buying adds and giving takes away. ${why}`]] }; }
  const n = a - b + c, why = `Step 1: ${a} ${M} ${b} = ${a - b}. Step 2: ${a - b} + ${c} = ${n}.`;
  return { text: `A shop had ${a} paper cranes. It sold ${b} of them and then made ${c} more.`, ask: "How many paper cranes does it have now?", n, why, c: [[a - b, `${a - b} is step 1 only. ${why}`], [a - b - c, `Making more adds. ${why}`], [a + b + c, `Selling takes away. ${why}`]] };
}
/** "A theater has 845 seats. 368 people sat down before the show, and 219 more came in later. How many seats are still empty?" */
const w2: Gen = (rnd, level) => { const w = twoStep9(rnd, level); return nq(level, `${w.text} ${w.ask}`, w.n, [...w.c, [w.n + 10, `One ten too many. ${w.why}`], [w.n - 10, `One ten too few. ${w.why}`]], `${w.n}. ${w.why}`); };
/** "Ana says: '712 − 486 is more than 300.' Is Ana right?" (an answer and its reason) */
const arg: Gen = (rnd, level) => {
  const plus = rnd() < 0.4, [a, b] = plus ? withCarry(rnd, level, { any: true }) : subAB(rnd, level, lvBrk(level)), v = plus ? a + b : a - b, op = plus ? "+" : M;
  const wrong = plus ? colAdd(a, b, false, true) !== v ? colAdd(a, b, false, true) : v + 100 : slipAbs(a, b) !== v ? slipAbs(a, b) : v + 100;
  const k = re(() => { const k = Math.floor(v / 100) * 100 + pick(rnd, [0, 100]); return k > 0 && k !== v && k <= 1000 ? k : undefined; });
  const more = rnd() < 0.5, nm = who(rnd), yes = more ? v > k : v < k, word = more ? "more" : "less", R = `${yes ? "Yes" : "No"}: ${a} ${op} ${b} = ${v}`;
  const why = `${a} ${op} ${b} = ${v}, and ${v} is ${v > k ? "more" : "less"} than ${k}.`;
  const w: TCand[] = [[`${yes ? "No" : "Yes"}: ${a} ${op} ${b} = ${v}`, `${v} is ${v > k ? "more" : "less"} than ${k}. ${why}`], [`${yes ? "No" : "Yes"}: ${a} ${op} ${b} = ${wrong}`, `${a} ${op} ${b} is not ${wrong}. ${why}`], [`${yes ? "Yes" : "No"}: ${a} ${op} ${b} = ${wrong}`, `${a} ${op} ${b} is not ${wrong}. ${why}`]];
  return textQ(level, `${nm} says ${a} ${op} ${b} is ${word} than ${k}. Is ${nm} right?`, R, w, `${R}. ${why}`);
};

/** "Add or subtract: 468 + 275 = ___. What number goes in the blank?" */
const mxPlain: Gen = (rnd, level) => {
  const plus = rnd() < 0.5, [a, b] = plus ? withCarry(rnd, level, { any: true }) : subAB(rnd, level, lvBrk(level)), v = plus ? a + b : a - b, why = plus ? colWhy(a, b) : subWhy(a, b);
  return nq(level, `Add or subtract: ${a} ${plus ? "+" : M} ${b} = ___. What number goes in the blank?`, v, [...(plus ? (a > b ? [[a - b, `The sign is +: add. ${why}`]] as Cand[] : []) : a + b <= 1000 ? [[a + b, `The sign is ${M}: subtract. ${why}`]] as Cand[] : []), ...(plus ? addSlips(a, b, why) : subSlips(a, b, why))], `${v}. ${why}`);
};
/** "What number is 245 more than 368?" (or less than) */
const mxMoreLess: Gen = (rnd, level) => {
  const more = rnd() < 0.5, [a, b] = more ? withCarry(rnd, level, { any: true }) : subAB(rnd, level, lvBrk(level)), v = more ? a + b : a - b, why = more ? `"More than" means add: ${a} + ${b} = ${v}.` : `"Less than" means subtract: ${a} ${M} ${b} = ${v}.`;
  return nq(level, `What number is ${b} ${more ? "more" : "less"} than ${a}?`, v, [...(more ? (a > b ? [[a - b, `"More than" means add. ${why}`]] as Cand[] : []) : a + b <= 1000 ? [[a + b, `"Less than" means subtract. ${why}`]] as Cand[] : []), ...(more ? addSlips(a, b, why) : subSlips(a, b, why))], `${v}. ${why}`);
};
/** "Which has the greatest value?" (two sums and two differences) */
const mxGreatest: Gen = (rnd, level) => {
  const l = re(() => { const l: [number, number, string][] = [...[0, 1].map((): [number, number, string] => [...withCarry(rnd, level, { any: true }), "+"]), ...[0, 1].map((): [number, number, string] => [...subAB(rnd, level, lvBrk(level)), M])]; const v = l.map(([a, b, o]) => (o === "+" ? a + b : a - b)), m = Math.max(...v); return new Set(v).size === 4 && m - Math.max(...v.filter((x) => x !== m)) <= 80 && v.indexOf(m) >= 0 ? l : undefined; });
  const v = l.map(([a, b, o]) => (o === "+" ? a + b : a - b)), i = v.indexOf(Math.max(...v)), s = l.map(([a, b, o]) => `${a} ${o} ${b}`), why = `${s.map((x, j) => `${x} = ${v[j]}`).join(", ")}. The greatest is ${v[i]}.`;
  return textQ(level, "Which has the greatest value?", s[i], shuffled(rnd, s.filter((_, j) => j !== i).map((x): TCand => [x, `${x} = ${v[s.indexOf(x)]}, less than ${v[i]}. ${why}`])), `${s[i]}. ${why}`);
};
/** "Start at 368. Add 245, then subtract 179. Where do you end?" */
const mxChain: Gen = (rnd, level) => {
  const [a, b, c] = re((): [number, number, number] | undefined => { const a = int(rnd, 211, 599), b = int(rnd, 111, 399), c = int(rnd, 111, 499); return a + b <= 999 && a + b - c > 50 && nz(a) && nz(b) && nz(c) && b !== c ? [a, b, c] : undefined; }), n = a + b - c;
  const why = `${a} + ${b} = ${a + b}, then ${a + b} ${M} ${c} = ${n}.`;
  return nq(level, `Start at ${a}. Add ${b}, then subtract ${c}. Where do you end?`, n, [[a + b, `${a + b} is after adding only. ${why}`], ...(a - b + c > 0 ? [[a - b + c, `Add ${b} and subtract ${c}, not the other way. ${why}`]] as Cand[] : []), [n + 10, `One ten too many. ${why}`], [n - 10, `One ten too few. ${why}`], [n + 100, `One hundred too many. ${why}`]], `${n}. ${why}`);
};

/** Two numbers from their sum and difference: the sum within 100 (easy), 400 (medium), 1,000 (hard). */
const sumDiff = (rnd: Rnd, level: Level) => re((): P | undefined => {
  const top = L3(level, 100, 400, 1000), S = int(rnd, L3(level, 12, 41, 111), Math.floor(top / 2) - 10), d = int(rnd, 4, Math.min(L3(level, 60, 200, 400), top - 2 * S));
  return d % 10 && S % 10 && S + d !== 2 * S && (2 * S + d) % 10 ? [S + d, S] : undefined;
});
const sdWhy = (L: number, S: number) => `Take the difference from the sum: ${L + S} ${M} ${L - S} = ${2 * S}, two equal parts of ${S}. The smaller number is ${S} and the greater ${S} + ${L - S} = ${L}. Check: ${L} + ${S} = ${L + S} and ${L} ${M} ${S} = ${L - S}.`;
/** "Two numbers have a sum of 85 and a difference of 23. What is the greater number?" (or the smaller) */
const tnOne = (big: boolean): Gen => (rnd, level) => {
  const [L, S] = sumDiff(rnd, level), s = L + S, d = L - S, n = big ? L : S, why = sdWhy(L, S);
  return nq(level, `Two numbers have a sum of ${s} and a difference of ${d}. What is the ${big ? "greater" : "smaller"} number?`, n, [[big ? S : L, `That is the ${big ? "smaller" : "greater"} number. ${why}`], [2 * S, `${2 * S} is the two equal parts together; take half of it. ${why}`], [d, `${d} is the difference. ${why}`], [n + 10, `With ${n + 10} the sum or the difference is wrong. ${why}`]], `${n}. ${why}`);
};
/** "Which two numbers have a sum of 85 and a difference of 23?" */
const tnPair: Gen = (rnd, level) => {
  const [L, S] = sumDiff(rnd, level), s = L + S, d = L - S, R = `${L} and ${S}`, why = sdWhy(L, S);
  const c: [number, number][] = [[L + 1, S - 1], [L + 5, S + 5], [s - d, d], [L - 1, S + 1], [L + 10, S - 10], [L - 5, S - 5]];
  const w = c.filter(([x, y]) => x > 0 && y > 0 && x !== y && !(x + y === s && Math.abs(x - y) === d)).map(([x, y]): TCand => [`${x} and ${y}`, `${x} + ${y} = ${x + y} and ${Math.max(x, y)} ${M} ${Math.min(x, y)} = ${Math.abs(x - y)}. ${why}`]);
  return textQ(level, `Which two numbers have a sum of ${s} and a difference of ${d}?`, R, w, `${R}. ${why}`);
};
/** "Mei and Tao have 85 shells together. Mei has 23 more shells than Tao. How many shells does Tao have?" */
const tnStory: Gen = (rnd, level) => {
  const [L, S] = sumDiff(rnd, level), s = L + S, d = L - S, [n1, n2] = two(rnd), big = rnd() < 0.5, n = big ? L : S, why = sdWhy(L, S);
  return nq(level, `${n1} and ${n2} have ${s} shells together. ${n1} has ${d} more shells than ${n2}. How many shells does ${big ? n1 : n2} have?`, n, [[big ? S : L, `That is how many ${big ? n2 : n1} has. ${why}`], [2 * S, `Take half of ${2 * S}. ${why}`], [s - d === n ? s + d : s - d, `Take half: the two equal parts. ${why}`], [d, `${d} is how many more. ${why}`]], `${n}. ${why}`);
};

const T9 = {
  en: Q6(enSum, enPart, enSum, enPart, enMiss, enPart),
  mo: Q6(moSum, moWhich, moAll, moSum, moMore, moWhich),
  na: Q6(naFind, naCol, naDigit, naWhich, naFind, naMiss),
  rm: Q6(rmSum, rmTrade, rmRods, rmSum, rmFlats, rmTrade),
  er: Q6(erSum, erRegroup, erTens, erSum, erMiss, erRegroup),
  ca: Q6(caCol, caWhere, caCol, caError, caPlain, caError),
  wa: Q6(wSum, wMore, wSum, wEq, wMore, wTwoDays),
  fa: Q6(fFind, fTrue, fFind, fGreatest, fFind, fTrue),
  md: Q6(mdOne("s"), mdOne("b"), mdOne("a"), mdOne("s"), mdTwo("+"), mdTwo("+")),
  io: Q6(ioOut, ioIn, ioOut, ioRule, ioIn, ioRule),
  t3: Q6(t3Sum(3), t3Miss, t3Sum(3), t3Which, t3Sum(4), t3Miss),
  w3: Q6(w3Sum, w3Miss, w3Sum, w3Eq, w3Miss, w3Eq),
  nb: Q6(nbEnd, nbWhich, nbEnd, nbJump, nbUp, nbUp),
  sn: Q6(snFind, snCol, snPart, snCheck, snPart, snMissB),
  ps: Q6(psLeft, psWhich, psCount, psLeft, psMore, psWhich),
  pr: Q6(prLeft, prBreak, prLeft, prRods, prBreak, prFlats),
  xf: Q6(xfDiff, xfRename, xfBlank, xfDiff, xfRename, xfBlank),
  rg: Q6(rgCol, subError(false), rgCol, subError(false), rgPlain, subError(false)),
  sm: Q6(smOne("d"), smOne("a"), smOne("b"), smOne("d"), mdTwo("−"), mdTwo("−")),
  rh: Q6(rhPlain, rhTrue, rhWhich, rhPlain, rhGreatest, rhTrue),
  ds: Q6(dFind, dCheck, dFind, dMiss, dFind, dCheck),
  z: Q6(zFind, zRename, zFind, zSame, zFind, subError(true)),
  ws: Q6(wsStory("take"), wsStory("cmp"), wsStory("take"), wsChange, wsStory("cmp"), wsStart),
  cs: Q6(famQ, mixQ(1), famQ, mixQ(2), mixQ(1), mixQ(3)),
  wp: Q6(w2, arg, w2, arg, w2, arg),
  mx: Q6(mxPlain, mxMoreLess, mxGreatest, mxPlain, mxChain, mxGreatest),
  tn: Q6(tnOne(true), tnPair, tnOne(false), tnStory, tnPair, tnStory),
};

// ---- Topic 9 introductions (numbers past 1000, worked in words: never a question's sum, difference or answer) ----
const I = (heading: string, text: string, e: string): IntroPart[] => [{ heading, text }, ex(e)];
const T9I = {
  en: I("Partial sums", "Write each number in expanded form: its hundreds, tens and ones. Add the hundreds, then the tens, then the ones: these are the partial sums. The tens part is a number of tens, so 3 tens and 4 tens make 70, not 7. Put the parts together for the sum. To find a missing part, see what the sum's part needs.", "4231 and 2546: thousands 6000, hundreds 700, tens 70, ones 7. Together they make 6777."),
  mo: I("Add with blocks", "A flat is 100, a rod is 10 and a cube is 1. Put the two numbers' blocks together: count the flats, then the rods, then the cubes. When no place has 10 or more, the blocks read as the sum: flats are the hundreds digit, rods the tens digit, cubes the ones digit. More blocks put on add their value.", "Blocks for 2341 and 1425 together: 3 thousands, 7 flats, 6 rods and 6 cubes show 3766."),
  na: I("Add without regrouping", "Line up the numbers: ones under ones, tens under tens, hundreds under hundreds. Add the ones, the tens, then the hundreds. If each place makes less than 10, there is no new ten or hundred to carry. To find a missing number, take the number you know from the sum.", "3412 and 2365: ones 2 and 5 make 7, tens 1 and 6 make 7, hundreds 4 and 3 make 7, thousands 3 and 2 make 5: 5777."),
  rm: I("Trade blocks to add", "Put the blocks together. If there are 10 cubes or more, trade 10 cubes for 1 rod. Then if there are 10 rods or more, trade 10 rods for 1 flat. After every trade, count the flats, rods and cubes: they show the sum.", "1 flat, 8 rods and 6 cubes with 2 flats, 5 rods and 7 cubes: 13 cubes become 1 rod and 3 cubes; 14 rods become 1 flat and 4 rods; 4 flats, 4 rods, 3 cubes: 443."),
  er: I("Regroup in expanded form", "Add the hundreds, the tens and the ones. If the ones are 10 or more, they hold a new ten: move it to the tens. If the tens are 100 or more, they hold a new hundred: move it to the hundreds. Then each place has one digit, and you can read the sum.", "1568 and 2475: 3000, 900, 130 and 13. 13 ones are 1 ten and 3 ones; the 140 of the tens is 1 hundred and 40. So the sum is 4043: 4 thousands, 4 tens and 3 ones."),
  ca: I("Add in columns", "Line up the places and start with the ones. If the ones make 10 or more, write the ones digit and carry 1 ten: write a small 1 over the tens. Add the tens with the carried ten; 10 or more tens: write the digit and carry 1 hundred over the hundreds. Then add the hundreds. Forgetting a carried 1 makes the sum 10 or 100 too small.", "2468 and 1375: 8 and 5 make 13, write 3 and carry 1; 6, 7 and 1 make 14, write 4 and carry 1; 4, 3 and 1 make 8; 2 and 1 make 3: 3843."),
  wa: I("Addition stories", "Read the story and find the two numbers. Put together, got more, got on, in all: add. 'More than' tells you to add the extra to the first amount. A letter such as n can stand for the unknown total in an equation. Two questions in one story need two steps.", "A shop sold 1240 cups on Monday and 365 more on Tuesday than on Monday: Tuesday is 1240 plus 365, which is 1605. Both days: 1240 plus 1605, which is 2845."),
  fa: I("Add three-digit numbers", "Line up the places, add the ones, the tens and the hundreds, and carry each new ten and hundred. A two-digit number goes under the tens and the ones, not under the hundreds. To compare sums or check one, work each one out.", "3456 and 78: 6 and 8 make 14, carry 1; 5, 7 and 1 make 13, carry 1; 4 and 1 make 5: 3534, not 4236."),
  md: I("Missing digits in addition", "Work place by place from the ones. Find what the missing digit must be so that the place adds up, and remember a carried 1 from the place before. Check by adding the whole numbers.", "2?47 and 1365 make 4012: ones 7 and 5 make 12, carry 1; tens 4, 6 and 1 make 11, carry 1; hundreds: ? and 3 and 1 must end in 0, so ? is 6. Check: 2647 and 1365 make 4012."),
  io: I("Input and output tables", "The rule says what to do to each In number. Here it adds the same number: In plus the rule gives Out. To find an In number, work back: take the rule from the Out number. To find the rule, take an In number from its Out number, then check another column.", "Rule: add 1250. In 2340 gives Out 3590. Out 4600 comes from In 3350. In 1100 and Out 2350: the rule adds 1250."),
  t3: I("Add three or more numbers", "Line up all the numbers. Add the ones of every number; they may make one or two new tens: carry them all. Add the tens with the carried tens, then the hundreds. You may add in any order. For a missing addend, take the others from the sum.", "1235, 2146 and 1318: ones 5, 6 and 8 make 19, write 9 and carry 1; tens 3, 4, 1 and 1 make 9; hundreds 2, 1, 3 make 6; thousands 4: 4699."),
  w3: I("Stories with three numbers", "Find all the numbers that are put together and add them. When the total is given and one part is missing, add the parts you know, then take them from the total. An equation with n shows the plan.", "A fair had 1200 visitors on Friday, 1350 on Saturday and 1425 on Sunday: 1200, 1350 and 1425 make 3975. If 3975 came in all and Friday and Saturday had 2550, Sunday had 1425."),
  nb: I("Subtract on an open number line", "Put a dot at the first number and jump back by the hundreds, then the tens, then the ones of the number taken away; the last stop is the difference. Or count up from the smaller number to the bigger: to the next ten, the next hundred, then the rest; the jumps added together are the difference.", "4725 minus 1312: back 1000 to 3725, back 300 to 3425, back 10 to 3415, back 2 to 3413. Counting up from 1312 to 4725 gives jumps that make 3413 too."),
  sn: I("Subtract without regrouping", "Line up the places. Take the ones from the ones, the tens from the tens and the hundreds from the hundreds: these are partial differences. When every digit on top is at least the one under it, nothing needs breaking. Check: the difference and the number taken away make the first number.", "4768 minus 2325: thousands 2000, hundreds 400, tens 40, ones 3: 2443. Check: 2443 and 2325 make 4768."),
  ps: I("Subtract with blocks", "Show the first number in flats, rods and cubes. Cross out the flats, rods and cubes of the number taken away. Count the blocks that are not crossed out: they show the difference. Crossing out more blocks takes away their value too.", "4 thousands, 6 flats, 8 rods, 7 cubes with 1 thousand, 2 flats, 5 rods, 3 cubes crossed out: 3 thousands, 4 flats, 3 rods, 4 cubes are left: 3434."),
  pr: I("Break blocks to subtract", "Look at the cubes first. Too few cubes: break a rod into 10 cubes. Then the rods: too few rods: break a flat into 10 rods. A broken rod is no longer a rod and a broken flat no longer a flat. Then cross out the blocks taken away and count what is left.", "2 flats, 3 rods, 4 cubes take away 1 flat, 5 rods, 7 cubes: break a rod (14 cubes), break a flat (12 rods). Left: 0 flats, 7 rods, 7 cubes: 77."),
  xf: I("Subtract with expanded form", "Write both numbers in expanded form. If a place on top is too small, write the top number again: take 1 ten from the tens and give 10 ones to the ones, or take 1 hundred and give 10 tens. The value stays the same. Then subtract place by place and put the parts together.", "1742 minus 1358: 1742 is 1000, 600, 130 and 12. 12 minus 8 is 4, 130 minus 50 is 80, 600 minus 300 is 300, 1000 minus 1000 is 0: 384."),
  rg: I("Regroup tens and hundreds", "Start with the ones. Not enough ones: break a ten, so the tens are one less. Not enough tens: break a hundred, so the hundreds are one less. Common mistakes: taking the smaller digit from the bigger one, and breaking a ten or a hundred without making its place one less.", "3742 minus 1358: 12 minus 8 is 4; 13 tens minus 5 is 8; 6 hundreds minus 3 is 3; 2 thousands minus 1 is 1: 2384."),
  sm: I("Missing digits in subtraction", "Work place by place from the ones, and remember any ten or hundred that was broken. A subtraction can be checked by adding: the difference and the number taken away make the first number, so a missing digit can also be found by adding.", "4?12 minus 1358 is 3054: 3054 and 1358 make 4412, so the missing digit is 4."),
  rh: I("Subtract with regrouping", "Line up the places. Break a ten when the ones are too few and a hundred when the tens are too few, and make that place one less. To compare differences or check one, work each one out, or add the difference to the number taken away.", "2613 minus 1475: 13 minus 5 is 8; 0 tens is too few, so break a hundred: 10 minus 7 is 3; 5 minus 4 is 1; 1 minus 1 is 0: 1138."),
  ds: I("Subtract with regrouping, and check", "Subtract place by place and break a ten or a hundred when needed. A two-digit number goes under the tens and ones. To check, add the difference and the number taken away: if you get the first number, the difference is right.", "Is 4642 minus 1378 equal to 3264? 3264 and 1378 make 4642: yes."),
  z: I("Subtract across zeros", "When the tens are 0, break a hundred into 10 tens first, then a ten into 10 ones: 600 becomes 5 hundreds, 9 tens and 10 ones. Or take 1 from both numbers: the difference stays the same and nothing needs breaking.", "3000 minus 1268: take 1 from both, 2999 minus 1267, no breaking: 1732."),
  ws: I("Subtraction stories", "Took away, sold, used, left: subtract. How many more or how many fewer: compare by subtracting the smaller number from the bigger. When the part taken is missing, take what is left from what there was. When the start is missing, add back what was taken.", "A hall had 1450 seats and 1215 were filled: 235 are empty. Had 1450, now 235: 1215 were used. Gave 1215 and has 235: had 1450."),
  cs: I("Complete the sentence", "An equation is true when both sides are equal. Work out the side with no blank first. Then find the blank: a missing addend is the total take away the other addend; a missing number taken away is the first number take away the result. Addition and subtraction of the same three numbers make a fact family.", "A blank and 1200 equal 3000 minus 500: the right side is 2500, so the blank is 1300."),
  wp: I("Stories and arguments", "Plan each step: got more or came, add; gave, sold or filled, subtract. To judge a claim, work out the answer first and compare it with the claim; say why with the numbers. An answer with a forgotten carry or break is a wrong answer.", "Kai says 2712 minus 1486 is more than 1300. 2712 minus 1486 is 1226, which is less than 1300: Kai is wrong."),
  mx: I("Add and subtract to 1,000", "Look at the sign first: + means add, − means subtract. '245 more than' means add 245; '245 less than' means subtract 245. In a chain, work from left to right. To find the greatest, work each one out and compare.", "Start at 2368, add 1245 to get 3613, then take 1179 to get 2434."),
  tn: I("Two numbers from their sum and difference", "Take the difference away from the sum: what is left is two equal parts, each the smaller number. Add the difference to the smaller number to get the greater. Or guess and check: try two numbers with the right sum and see if the difference is right. Check both the sum and the difference.", "A sum of 1500 and a difference of 300: 1500 minus 300 is 1200, two parts of 600. The numbers are 900 and 600."),
};

export const CHAPTERS: GkChapter[] = [
  C("9.1.1", T9I.en, T9.en), C("9.1.2", T9I.mo, T9.mo), C("9.1.3", T9I.na, T9.na),
  C("9.2.1", T9I.rm, T9.rm), C("9.2.2", T9I.er, T9.er), C("9.2.3", T9I.ca, T9.ca), C("9.2.4", T9I.wa, T9.wa), C("9.2.5", T9I.fa, T9.fa), C("9.2.6", T9I.md, T9.md), C("9.2.7", T9I.io, T9.io),
  C("9.3.1", T9I.t3, T9.t3), C("9.3.2", T9I.w3, T9.w3),
  C("9.4.1", T9I.nb, T9.nb), C("9.4.2", T9I.sn, T9.sn), C("9.4.3", T9I.ps, T9.ps),
  C("9.5.1", T9I.pr, T9.pr), C("9.5.2", T9I.xf, T9.xf), C("9.5.3", T9I.rg, T9.rg), C("9.5.4", T9I.sm, T9.sm), C("9.5.5", T9I.rh, T9.rh),
  C("9.6.1", T9I.ds, T9.ds), C("9.6.2", T9I.z, T9.z), C("9.6.3", T9I.ws, T9.ws), C("9.6.4", T9I.cs, T9.cs),
  C("9.7.1", T9I.wp, T9.wp), C("9.7.2", T9I.mx, T9.mx), C("9.7.3", T9I.tn, T9.tn),
];
