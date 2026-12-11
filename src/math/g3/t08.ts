// Math mode M9, Grade 3 Topic 8
// ==== Topic 8: Use Strategies and Properties to Add and Subtract. Grade 2 Topics 10, 11 and 16 add and subtract
// three-digit numbers with blocks, open number lines, expanded form and columns, balance equations to 1,000 and round to
// the nearest hundred to estimate; Grade 3 Topic 4 asks which sum or difference is even or odd. Topic 8 goes further
// (Common Core 3.NBT.A.1, 3.NBT.A.2, 3.OA.D.8, 3.OA.D.9): the properties of addition named and used (commutative,
// associative, identity; subtraction has no commutative property), friendly pairs among three or four addends, missing
// numbers found by a property, even and odd sums predicted without adding (the rule with its reason, three addends, the
// pattern of sums that grow by 1 or 2), expanded form with a new ten and a new hundred (the parts, a blank part), open
// number lines through the next hundred, compensation both ways (fix the change, give and take, the same change to both
// numbers), place value with a missing digit, sentences with the unknown in every place and on both sides, rounding to
// the nearest ten and hundred (number lines, halfway rounds up, the greatest and least number that rounds to a number,
// tables), estimates of sums and differences (by rounding, more or less than the exact sum, which has a given estimate,
// whether an answer is reasonable, compatible numbers ending in 00, 25, 50 or 75) and two-step word problems to 100 with
// a letter for the unknown. Common mistakes are the wrong answers: digits for values, the new ten or hundred forgotten,
// the smaller digit taken from the bigger, the change fixed the wrong way, rounding to the other place, halfway rounded
// down, the exact answer for the estimate, one step only. Grade 3's own story sentences; the introductions use numbers
// past 1,000, with no sum or difference of a question and no result in bold. `line` (art-count.ts) now draws its dot
// between two ticks too (a number on a line counting by 10). ====
import type { CountPic } from "../../render/art-count";
import { ex, type GkChapter, int, NAMES, pick, type Rnd, shuffled, six } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import { numQ, textQ } from "../g1";
import { C, M, nq as nq0, re } from "./shared";

type Gen = (rnd: Rnd, level: Level) => Question;
type Cand = [number, string];
type TCand = [string, string];
const Q6 = (...f: Gen[]) => (rnd: Rnd): Question[] => six((i, level) => f[i](rnd, level));
const L3 = <T>(lv: Level, e: T, m: T, h: T) => (lv === "easy" ? e : lv === "medium" ? m : h);
const sum = (l: number[]) => l.reduce((a, b) => a + b, 0);
const who = (rnd: Rnd) => pick(rnd, NAMES);
const two = (rnd: Rnd) => shuffled(rnd, NAMES).slice(0, 2);
/** Hundreds, tens and ones digits. */
const d3 = (n: number) => [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10];
/** A number answer within 1000 (Grade 3 adds and subtracts within 1000, 3.NBT.A.2). */
const nq = (level: Level, question: string, n: number, cands: Cand[], right: string, extra: Partial<Question> = {}) => nq0(level, question, n, cands, right, extra, 1000);
/** A digit answer: the options are digits too. */
const dq = (level: Level, question: string, n: number, cands: Cand[], right: string) => nq0(level, question, n, cands.map(([x, t]): Cand => [((x % 10) + 10) % 10, t]), right, {}, 9);
const PL = ["hundreds", "tens", "ones"];
/** A rounded answer (a ten, a hundred, or a number ending in 00, 25, 50 or 75): its near mistakes are steps of u, never 1 or 2. */
const nqU = (level: Level, question: string, n: number, cands: Cand[], right: string, u: number, name: string, extra: Partial<Question> = {}) => {
  const how = right.replace(/^\d+\. /, ""), near = [1, -1, 2, -2, 3, -3].map((k): Cand => [n + k * u, `That is ${Math.abs(k * u)} too ${k > 0 ? "many" : "few"}${name ? `: a ${name} off` : ""}. ${how}`]);
  return numQ(level, question, n, [...cands, ...near], right, { shuffle: true, ...extra }, 1000);
};

// ---- 8-1, 8-2: properties of addition ----
type Prop = "comm" | "assoc" | "ident";
const PNAME = { comm: "Commutative property", assoc: "Associative property", ident: "Identity property", dist: "Distributive property" };
const PWHY: Record<Prop, string> = {
  comm: "Commutative property: changing the order of the addends does not change the sum.",
  assoc: "Associative property: changing the grouping of the addends does not change the sum.",
  ident: "Identity property: adding 0 to a number gives the same number.",
};
const sentence = (p: Prop, a: number, b: number, c: number) => (p === "comm" ? `${a} + ${b} = ${b} + ${a}` : p === "assoc" ? `(${a} + ${b}) + ${c} = ${a} + (${b} + ${c})` : `${a} + 0 = ${a}`);
/** Three different addends: two-digit at the easy level, three-digit after, all together at most 1000. */
const abc = (rnd: Rnd, level: Level) => re(() => {
  const [lo, hi] = L3(level, [12, 99], [101, 499], [101, 399]), l = [int(rnd, lo, hi), int(rnd, lo, hi), int(rnd, lo, hi)];
  return new Set(l).size === 3 && sum(l) <= 1000 ? l : undefined;
});
/** "Which property of addition does this number sentence show? 245 + 318 = 318 + 245" */
const pName = (only?: Prop): Gen => (rnd, level) => {
  const p = only ?? pick(rnd, ["comm", "assoc", "ident"] as Prop[]), [a, b, c] = abc(rnd, level);
  const not = { comm: "The order of the addends does not change here.", assoc: "No parentheses move here.", ident: "No 0 is added here.", dist: "The distributive property breaks apart a factor in multiplication; this sentence only adds." };
  const w = (["comm", "assoc", "ident", "dist"] as const).filter((x) => x !== p).map((x): TCand => [PNAME[x], `${not[x]} ${PWHY[p]}`]);
  return textQ(level, `Which property of addition does this number sentence show? ${sentence(p, a, b, c)}`, PNAME[p], shuffled(rnd, w), `${PNAME[p]}. ${PWHY[p]}`);
};
/** "Which number sentence shows the associative property of addition?" (a plain sum, and a subtraction with its order
 * changed, which is false; no option adds 0) */
const pSent: Gen = (rnd, level) => {
  const p = pick(rnd, ["comm", "assoc"] as Prop[]), [a, b, c] = abc(rnd, level), name = PNAME[p].toLowerCase(), o: Prop = p === "comm" ? "assoc" : "comm";
  const w: TCand[] = [[sentence(o, a, b, c), `That shows the ${PNAME[o].toLowerCase()}. ${PWHY[p]}`], [`${a} + ${b} = ${a + b}`, `That is only a sum; no addend moves. ${PWHY[p]}`],
    [`${a} ${M} ${b} = ${b} ${M} ${a}`, `Order matters in subtraction: ${a} ${M} ${b} and ${b} ${M} ${a} are not equal. ${PWHY[p]}`]];
  return textQ(level, `Which number sentence shows the ${name} of addition?`, sentence(p, a, b, c), shuffled(rnd, w), `${sentence(p, a, b, c)}. ${PWHY[p]}`);
};

const PAIRS: [number, number][] = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
/** Addends where the first and the third make a whole ten (two-digit) or hundred (three-digit); four at the hard level. */
function friendly(rnd: Rnd, level: Level): number[] {
  const pair = (big: boolean): [number, number] => {
    const a = big ? int(rnd, 101, 389) : int(rnd, 11, 79), t = big ? (Math.floor(a / 100) + int(rnd, 1, 3)) * 100 : (Math.floor(a / 10) + int(rnd, 1, 3)) * 10;
    return [a, t - a];
  };
  return re(() => {
    if (level === "hard") {
      const [a, c] = pair(true), [b, d] = pair(false), l = [a, b, c, d];
      return l.every((x) => x % 10 && x > 5) && sum(l) <= 1000 && new Set(l).size === 4 ? l : undefined;
    }
    const [a, c] = pair(level === "medium"), b = level === "medium" ? int(rnd, 101, 499) : int(rnd, 11, 99), l = [a, b, c];
    return l.every((x) => x % 10 && x > 5) && sum(l) <= 1000 && new Set(l).size === 3 && (a + b) % 10 && (b + c) % 10 ? l : undefined;
  });
}
/** "Use properties of addition to add 37 + 125 + 63. What is the sum?" */
const apSum: Gen = (rnd, level) => {
  const l = friendly(rnd, level), S = sum(l), [a, b, c, d] = l, p = a + c;
  const how = d === undefined ? `${a} + ${c} = ${p} first, then ${p} + ${b} = ${S}.` : `${a} + ${c} = ${p} and ${b} + ${d} = ${b + d} first, then ${p} + ${b + d} = ${S}.`;
  const why = `Change the order and the grouping: ${how}`;
  return nq(level, `Use properties of addition to add ${l.join(" + ")}. What is the sum?`, S, [[S - b, `${b} is left out. ${why}`], [S - 10, `A ten is lost. ${why}`], [S + 10, `One ten too many. ${why}`], [S - 100, `A hundred is lost. ${why}`]], `${S}. ${why}`);
};
/** "Which two addends are best to add first in 38 + 17 + 62 + 45? They make a whole ten or hundred." */
const apPair: Gen = (rnd, level) => {
  const [lo, hi] = L3(level, [11, 99], [21, 199], [101, 249]);
  const [l, i, j] = re(() => {
    const l = [0, 1, 2, 3].map(() => int(rnd, lo, hi));
    if (new Set(l).size < 4 || sum(l) > 1000 || l.some((x) => x % 10 === 0)) return undefined;
    const ok = PAIRS.filter(([x, y]) => (l[x] + l[y]) % 10 === 0);
    return ok.length === 1 ? ([l, ok[0][0], ok[0][1]] as const) : undefined;
  });
  const R = `${l[i]} + ${l[j]}`, why = `${R} = ${l[i] + l[j]}: the ones make a ten.`;
  const w = PAIRS.filter(([x, y]) => !(x === i && y === j)).map(([x, y]): TCand => [`${l[x]} + ${l[y]}`, `${l[x]} + ${l[y]} = ${l[x] + l[y]}, not a whole ten. ${why}`]);
  return textQ(level, `Which two addends are best to add first in ${l.join(" + ")}? They make a whole ten or hundred.`, R, shuffled(rnd, w), `${R}. ${why}`);
};

/** "Use a property of addition. What number makes the equation true? (124 + ___) + 315 = 124 + (206 + 315)" */
type CE = "comm" | "comm3" | "assoc" | "group" | "ident";
const ceQ = (k: CE): Gen => (rnd, level) => {
  const [a, b, c] = abc(rnd, level), Q = (eq: string) => `Use a property of addition. What number makes the equation true? ${eq}`;
  if (k === "comm") { const why = `${PWHY.comm} The same addends are on both sides: ${a} and ${b}.`; return nq(level, Q(`${a} + ___ = ${b} + ${a}`), b, [[a, `${a} is already on the left. ${why}`], [a + b, `${a + b} is the sum, not an addend. ${why}`]], `${b}. ${why}`); }
  if (k === "comm3") { const why = `${PWHY.comm} The same three addends are on both sides: ${a}, ${b} and ${c}.`; return nq(level, Q(`${a} + ${b} + ${c} = ${c} + ___ + ${b}`), a, [[b, `${b} is already on the right. ${why}`], [c, `${c} is already on the right. ${why}`], [a + b, `${a + b} is a sum, not an addend. ${why}`]], `${a}. ${why}`); }
  if (k === "assoc") { const why = `${PWHY.assoc} The same addends, ${a}, ${b} and ${c}, are on both sides.`; return nq(level, Q(`(${a} + ${b}) + ${c} = ${a} + (___ + ${c})`), b, [[a, `${a} is already on the right. ${why}`], [c, `${c} is already in the parentheses. ${why}`], [a + b, `${a + b} is the sum in the parentheses, not an addend. ${why}`]], `${b}. ${why}`); }
  if (k === "group") { const why = `${PWHY.assoc} ${b} and ${c} are grouped on the right: ${b} + ${c} = ${b + c}.`; return nq(level, Q(`(${a} + ${b}) + ${c} = ${a} + ___`), b + c, [[b, `${c} goes with ${b} too. ${why}`], [c, `${b} goes with ${c} too. ${why}`], [a + b, `${a} is already on the right; group ${b} and ${c}. ${why}`]], `${b + c}. ${why}`); }
  const why = `${PWHY.ident} Only 0 added to ${a} gives ${a}.`;
  return nq(level, Q(`___ + ${a} = ${a}`), 0, [[a, `${a} + ${a} = ${2 * a}, not ${a}. ${why}`], [1, `${a} + 1 is one more than ${a}. ${why}`], [10, `${a} + 10 is ten more than ${a}. ${why}`]], `0. ${why}`);
};

const isEven = (n: number) => n % 2 === 0;
const eo = (n: number) => (isEven(n) ? "even" : "odd");
const Cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const flip = (p: string) => (p === "even" ? "odd" : "even");
const RULE = "Even + even and odd + odd are even; even + odd is odd. Look at the ones digits.";
/** "Without adding, is 457 + 286 even or odd?" (the rule with its reason) */
const eoTwo: Gen = (rnd, level) => {
  const [a, b] = re(() => { const a = int(rnd, L3(level, 101, 201, 301), 799), b = int(rnd, 101, 699); return a !== b ? [a, b] : undefined; }), pa = eo(a), pb = eo(b), p = eo(a + b);
  const R = `${Cap(p)}: ${pa} + ${pb} is ${p}`, why = `${a} ends in ${a % 10}, ${pa}; ${b} ends in ${b % 10}, ${pb}. ${RULE}`;
  const w: TCand[] = [
    [`${Cap(flip(p))}: ${pa} + ${pb} is ${flip(p)}`, `${Cap(pa)} + ${pb} is ${p}, not ${flip(p)}. ${why}`],
    [`${Cap(flip(p))}: ${flip(pa)} + ${pb} is ${flip(p)}`, `${a} is ${pa}: look at its ones digit, ${a % 10}. ${why}`],
    [`${Cap(flip(p))}: ${pa} + ${flip(pb)} is ${flip(p)}`, `${b} is ${pb}: look at its ones digit, ${b % 10}. ${why}`],
  ];
  return textQ(level, `Without adding, is ${a} + ${b} even or odd?`, R, shuffled(rnd, w), `${R}. ${why}`);
};
const oddsW = (k: number) => `${k} odd number${k === 1 ? "" : "s"}`;
/** "Without adding, is 135 + 247 + 309 even or odd?" (count the odd addends) */
const eoThree: Gen = (rnd, level) => {
  const l = re(() => { const l = [int(rnd, 101, 399), int(rnd, 101, 299), int(rnd, 101, 299)]; return new Set(l).size === 3 ? l : undefined; }), k = l.filter((x) => !isEven(x)).length, p = eo(sum(l));
  const R = `${Cap(p)}: it has ${oddsW(k)}`, odd = l.filter((x) => !isEven(x));
  const why = `${k ? `${odd.join(" and ")} ${k === 1 ? "is" : "are"} odd` : "No addend is odd"}: ${oddsW(k)}. 0 or 2 odd addends make an even sum; 1 or 3 make an odd sum.`;
  const w: TCand[] = [[`${Cap(flip(p))}: it has ${oddsW(k)}`, `${oddsW(k)} make${k === 1 ? "s" : ""} an ${p} sum. ${why}`]];
  for (const j of [k - 1, k + 1, k + 2, k - 2, k + 3, k - 3]) if (j >= 0 && j <= 3) w.push([`${Cap(j % 2 ? "odd" : "even")}: it has ${oddsW(j)}`, `Count the odd addends again. ${why}`]);
  return textQ(level, `Without adding, is ${l.join(" + ")} even or odd?`, R, w, `${R}. ${why}`);
};
const PATS = ["Odd, even, odd, even", "Even, odd, even, odd", "Even, even, even, even", "Odd, odd, odd, odd"];
/** "Kai adds 1 more to the second number each time: 246 + 131, 246 + 132, … Which pattern do the sums make?" */
const eoPat = (how: "one" | "two" | "both"): Gen => (rnd, level) => {
  const a = int(rnd, L3(level, 101, 201, 301), 599), b = int(rnd, 101, 299), nm = who(rnd);
  const l = [0, 1, 2, 3].map((i): [number, number] => (how === "both" ? [a + i, b + i] : [a, b + (how === "two" ? 2 * i : i)]));
  const R = l.map(([x, y]) => Cap(eo(x + y))).join(", ").replace(/, (\w)/g, (_, c: string) => `, ${c.toLowerCase()}`);
  const said = { one: "adds 1 more to the second number each time", two: "adds 2 more to the second number each time", both: "adds 1 more to both numbers each time" }[how];
  const why = how === "one" ? `Adding 1 more changes even to odd and odd to even, so the sums take turns. The first sum, ${a} + ${b}, is ${eo(a + b)}.` : `Each sum is 2 more than the one before, and 2 more keeps an even number even and an odd number odd. The first sum, ${a} + ${b}, is ${eo(a + b)}.`;
  return textQ(level, `${nm} ${said}: ${l.map(([x, y]) => `${x} + ${y}`).join(", ")}. Which pattern do the sums make?`, R, PATS.filter((x) => x !== R).map((x): TCand => [x, why]), `${R}. ${why}`);
};

// ---- 8-3: mental math, addition ----
/** Two three-digit addends, every digit 1 or more: the ones make a new ten; at medium and hard the tens make a new hundred too. */
const add3 = (rnd: Rnd, level: Level) => re((): [number, number] | undefined => {
  const a = int(rnd, L3(level, 111, 211, 311), 899), b = int(rnd, 111, 699), [ah, at, ao] = d3(a), [bh, bt, bo] = d3(b), S = a + b;
  if (S > 999 || a === b || !ah || !at || !ao || !bh || !bt || !bo || ao + bo < 10) return undefined;
  const tens = at + bt + 1 >= 10;
  if (level === "easy" ? tens : !tens) return undefined;
  return level === "hard" && S < 700 ? undefined : [a, b];
});
const parts = (a: number, b: number) => { const [ah, at, ao] = d3(a), [bh, bt, bo] = d3(b); return [(ah + bh) * 100, (at + bt) * 10, ao + bo]; };
const exWhy = (a: number, b: number) => { const [ah, at, ao] = d3(a), [bh, bt, bo] = d3(b), [hs, ts, os] = parts(a, b); return `Hundreds: ${ah * 100} + ${bh * 100} = ${hs}. Tens: ${at * 10} + ${bt * 10} = ${ts}. Ones: ${ao} + ${bo} = ${os}.`; };
/** "Use expanded form to add 468 + 375. What is the sum?" */
const exSum: Gen = (rnd, level) => {
  const [a, b] = add3(rnd, level), S = a + b, [hs, ts, os] = parts(a, b), why = `${exWhy(a, b)} ${hs} + ${ts} + ${os} = ${S}.`;
  const c: Cand[] = [[S - 10, `The ${os} ones make a new ten; it was left out. ${why}`], ...(ts >= 100 ? [[S - 100, `The ${ts / 10} tens make a new hundred; it was left out. ${why}`], [S - 110, `The new ten and the new hundred were both left out. ${why}`]] as Cand[] : []), [S + 100, `One hundred too many. ${why}`]];
  return nq(level, `Use expanded form to add ${a} + ${b}. What is the sum?`, S, c, `${S}. ${why}`);
};
/** "Which shows 468 + 375 added place by place?" */
const exWhich: Gen = (rnd, level) => {
  const [a, b] = add3(rnd, level), [hs, ts, os] = parts(a, b), [ah, at, ao] = d3(a), [bh, bt, bo] = d3(b), R = `${hs} + ${ts} + ${os}`, why = exWhy(a, b);
  const w: TCand[] = [...(os > 10 ? [[`${hs} + ${ts} + ${os - 10}`, `The ones are ${ao} + ${bo} = ${os}, not ${os - 10}. ${why}`]] as TCand[] : []), [`${hs} + ${at + bt} + ${os}`, `${at} tens and ${bt} tens are ${ts}, not ${at + bt}. ${why}`],
    [`${hs + 100} + ${ts} + ${os}`, `The hundreds are ${ah * 100} and ${bh * 100}: ${hs}. ${why}`], [`${hs} + ${ts + 10} + ${os}`, `The tens are ${at * 10} and ${bt * 10}: ${ts}. ${why}`]];
  return textQ(level, `Which shows ${a} + ${b} added place by place?`, R, shuffled(rnd, w), `${R}. ${why}`);
};
/** "Add in expanded form: 468 + 375 = 700 + ___ + 13. What number goes in the blank?" */
const exBlank: Gen = (rnd, level) => {
  const [a, b] = add3(rnd, level), v = parts(a, b), [ah, at, ao] = d3(a), [bh, bt, bo] = d3(b), k = level === "hard" ? pick(rnd, [0, 1, 2]) : pick(rnd, [1, 2]), n = v[k], why = exWhy(a, b);
  const l = v.map((x, i) => (i === k ? "___" : String(x))).join(" + ");
  const c: Cand[] = k === 0 ? [[ah + bh, `${ah + bh} is the hundreds digits added; ${ah} hundreds and ${bh} hundreds are ${v[0]}. ${why}`], [v[0] + 100, `One hundred too many. ${why}`], [v[0] - 100, `One hundred too few. ${why}`]]
    : k === 1 ? [[at + bt, `${at + bt} is the tens digits added; ${at} tens and ${bt} tens are ${v[1]}. ${why}`], [v[1] + 10, `The new ten stays in the ones part here. ${why}`], [v[1] - 10, `One ten too few. ${why}`]]
      : [[v[2] - 10, `The ones are ${ao} + ${bo} = ${v[2]}; keep all of them here. ${why}`], [v[2] + 10, `One ten too many. ${why}`], [ao * bo, `Add the ones, do not multiply them. ${why}`]];
  return nq(level, `Add in expanded form: ${a} + ${b} = ${l}. What number goes in the blank?`, n, c, `${n}. ${why}`);
};

const up100 = (n: number) => Math.ceil(n / 100) * 100;
/** a and b for an open number line: a not a whole hundred, b at least 100 past the next hundred's jump. */
const nlAB = (rnd: Rnd, level: Level) => re((): [number, number] | undefined => {
  const a = int(rnd, L3(level, 121, 221, 321), 789), b = int(rnd, 111, 689), d = up100(a) - a;
  return a + b <= 1000 && a % 10 && b % 10 && d >= 3 && b - d >= 100 ? [a, b] : undefined;
});
/** The jumps: by place (hundreds, tens, ones), or to the next hundred first and then the rest. */
const nlSteps = (a: number, b: number, hund: boolean) => {
  if (!hund) return [Math.floor(b / 100) * 100, (Math.floor(b / 10) % 10) * 10, b % 10].filter((x) => x);
  const d = up100(a) - a, r = b - d;
  return [d, Math.floor(r / 100) * 100, r % 100].filter((x) => x);
};
/** "The open number line shows 356 + 248. Where does it end?" */
const nlEnd: Gen = (rnd, level) => {
  const [a, b] = nlAB(rnd, level), st = nlSteps(a, b, level !== "easy"), S = a + b, last = st[st.length - 1];
  const why = `Start at ${a} and jump ${st.join(", then ")}: the jumps make ${b}. ${a} + ${b} = ${S}.`;
  return nq(level, `The open number line shows ${a} + ${b}. Where does it end?`, S, [[S - last, `That is the stop before the last jump of ${last}. ${why}`], [S - 10, `One ten too few. ${why}`], [S + 10, `One ten too many. ${why}`], [S + 100, `One hundred too many. ${why}`]], `${S}. ${why}`, { pic: { kind: "open", start: a, steps: st } as CountPic });
};
/** "Mei adds 356 + 248 on an open number line. The first jump of 44 lands on 400. How long is the next jump, to the end?" */
const nlJump: Gen = (rnd, level) => {
  const [a, b] = nlAB(rnd, level), h = up100(a), d = h - a, r = b - d, S = a + b;
  const why = `The jumps together make ${b}: ${b} ${M} ${d} = ${r}. From ${h}, a jump of ${r} ends at ${S}.`;
  return nq(level, `${who(rnd)} adds ${a} + ${b} on an open number line. The first jump of ${d} lands on ${h}. How long is the next jump, to the end?`, r, [[b, `${b} is all the jumps together; the first jump of ${d} is done. ${why}`], [S, `${S} is where the line ends, not a jump. ${why}`], [d, `${d} is the first jump. ${why}`], [r + 10, `One ten too many. ${why}`]], `${r}. ${why}`, { pic: { kind: "open", start: a, steps: [d, r], end: true, askStep: 1 } as CountPic });
};
/** "Which addition does the open number line show?" */
const nlWhich: Gen = (rnd, level) => {
  const [a, b] = nlAB(rnd, level), st = nlSteps(a, b, level !== "easy"), S = a + b, last = st[st.length - 1], s1 = a + st[0], R = `${a} + ${b}`;
  const why = `The line starts at the dot, ${a}. The jumps ${st.join(", ")} make ${b}, and it ends at ${S}.`;
  return textQ(level, "Which addition does the open number line show?", R, [[`${a} + ${b - last}`, `The last jump of ${last} is left out. ${why}`], [`${a} + ${S}`, `${S} is where the line ends, not the number added. ${why}`], [`${s1} + ${b}`, `${s1} is the first stop; the line starts at the dot. ${why}`]], `${R}. ${why}`, { pic: { kind: "open", start: a, steps: st, end: true } as CountPic });
};

/** a near a round number r: a ten for a two-digit a (easy), a hundred after; below: a is k less than r. */
function nearR(rnd: Rnd, level: Level, both = false) {
  const k = int(rnd, 1, level === "hard" ? 4 : 3), below = both || level !== "easy" ? rnd() < 0.6 : true;
  const r = level === "easy" ? int(rnd, 3, 9) * 10 : int(rnd, 2, 6) * 100;
  return { a: below ? r - k : r + k, r, k, below };
}
const plusB = (rnd: Rnd, a: number, r: number, k: number) => re(() => { const b = int(rnd, 112, 699); return r + b + k <= 1000 && a + b <= 1000 && b % 10 && b > 10 * k + 10 ? b : undefined; });
/** "Use compensation to add 398 + 245: add 400 + 245 first, then fix the change. What is the sum?" */
const coSum: Gen = (rnd, level) => {
  const { a, r, k, below } = nearR(rnd, level), b = plusB(rnd, a, r, k), S = a + b;
  const why = `${a} is ${k} ${below ? "less" : "more"} than ${r}: ${r} + ${b} = ${r + b}, then ${below ? "take away" : "add"} ${k}: ${S}.`;
  return nq(level, `Use compensation to add ${a} + ${b}: add ${r} + ${b} first, then fix the change. What is the sum?`, S, [[r + b, `That is ${r} + ${b}; the change is not fixed. ${why}`], [below ? r + b + k : r + b - k, `The change is fixed the wrong way. ${why}`], [S + 10, `One ten too many. ${why}`], [S - 10, `One ten too few. ${why}`]], `${S}. ${why}`);
};
const fixOpts = (k: number, add: string, take: string) => [`${add} ${k}`, `${take} ${k}`, `${add} ${10 * k}`, `${take} ${10 * k}`];
/** "To add 398 + 245, Mei adds 400 + 245 first. What must Mei do next to find the sum?" */
const coNext: Gen = (rnd, level) => {
  const { a, r, k, below } = nearR(rnd, level, true), b = plusB(rnd, a, r, k), nm = who(rnd), R = below ? `Take away ${k}` : `Add ${k}`;
  const why = `${a} is ${k} ${below ? "less" : "more"} than ${r}, so ${r} + ${b} is ${k} too ${below ? "many" : "few"}: ${below ? "take away" : "add"} ${k}. ${a} + ${b} = ${a + b}.`;
  const w = fixOpts(k, "Add", "Take away").filter((x) => x !== R).map((x): TCand => [x, x.endsWith(` ${10 * k}`) ? `The change is ${k}, not ${10 * k}. ${why}` : `That fixes the change the wrong way. ${why}`]);
  return textQ(level, `To add ${a} + ${b}, ${nm} adds ${r} + ${b} first. What must ${nm} do next to find the sum?`, R, w, `${R}. ${why}`);
};
/** "Which sum is equal to 398 + 245?" (give and take) */
const coEq: Gen = (rnd, level) => {
  const { a, r, k, below } = nearR(rnd, level, true), b = plusB(rnd, a, r, k), R = `${r} + ${below ? b - k : b + k}`;
  const why = `Give and take: ${a} gets ${k} ${below ? "more" : "less"} to make ${r}, so ${b} gets ${k} ${below ? "less" : "more"}. The sum stays ${a + b}.`;
  return textQ(level, `Which sum is equal to ${a} + ${b}?`, R, [[`${r} + ${below ? b + k : b - k}`, `${b} changed the wrong way. ${why}`], [`${r} + ${b}`, `Only ${a} changed; that sum is ${r + b}. ${why}`], [`${r} + ${below ? b - 10 * k : b + 10 * k}`, `${b} changes by ${k}, not ${10 * k}. ${why}`]], `${R}. ${why}`);
};

/** Addends for place value: one new ten or hundred (easy, a two-digit b), both (medium), a new ten that makes a new hundred (hard). */
const pvAB = (rnd: Rnd, level: Level) => re((): [number, number] | undefined => {
  const a = int(rnd, L3(level, 101, 101, 301), 899), b = level === "easy" ? int(rnd, 12, 98) : int(rnd, 101, 699), S = a + b, [, at, ao] = d3(a), [, bt, bo] = d3(b);
  if (S > 999 || b % 10 === 0 || a === b) return undefined;
  const c1 = ao + bo >= 10, c2 = at + bt + (c1 ? 1 : 0) >= 10;
  return (level === "easy" ? c1 !== c2 : level === "medium" ? c1 && c2 && at + bt !== 9 : c1 && at + bt === 9) ? [a, b] : undefined;
});
const pvWhy = (a: number, b: number) => {
  const [ah, at, ao] = d3(a), [bh, bt, bo] = d3(b), o = ao + bo, c1 = o >= 10 ? 1 : 0, t = at + bt + c1, c2 = t >= 10 ? 1 : 0, h = ah + bh + c2;
  return `Ones: ${ao} + ${bo} = ${o}${c1 ? `, write ${o % 10} and a new ten` : ""}. Tens: ${at} + ${bt}${c1 ? " + 1" : ""} = ${t}${c2 ? `, write ${t % 10} and a new hundred` : ""}. Hundreds: ${ah} + ${bh}${c2 ? " + 1" : ""} = ${h}. The sum is ${a + b}.`;
};
/** "Add by place value: 468 + 375. What is the sum?" */
const pvSum: Gen = (rnd, level) => {
  const [a, b] = pvAB(rnd, level), S = a + b, [, at, ao] = d3(a), [, bt, bo] = d3(b), c1 = ao + bo >= 10, c2 = at + bt + (c1 ? 1 : 0) >= 10, why = pvWhy(a, b);
  const c: Cand[] = [...(c1 ? [[S - 10, `The new ten from the ones was not added to the tens. ${why}`]] as Cand[] : []), ...(c2 ? [[S - 100, `The new hundred from the tens was not added to the hundreds. ${why}`]] as Cand[] : []),
    ...(c1 && c2 ? [[S - 110, `The new ten and the new hundred were both left out. ${why}`]] as Cand[] : []), [S + 10, `The new ten was added twice. ${why}`], [S + 100, `One hundred too many. ${why}`]];
  return nq(level, `Add by place value: ${a} + ${b}. What is the sum?`, S, c, `${S}. ${why}`);
};
/** "In 468 + 375, what digit is in the tens place of the sum?" */
const pvDigit: Gen = (rnd, level) => {
  const [a, b] = pvAB(rnd, level), S = a + b, i = level === "hard" ? pick(rnd, [0, 1]) : 1, n = d3(S)[i], why = pvWhy(a, b);
  const slip = (d3(a)[i] + d3(b)[i]) % 10;
  return dq(level, `In ${a} + ${b}, what digit is in the ${PL[i]} place of the sum?`, n, [[slip, `The new ${i ? "ten" : "hundred"} was not counted in the ${PL[i]}. ${why}`], [d3(S)[2], `That is the ones digit. ${why}`], [d3(S)[1 - i], `That is the ${PL[1 - i]} digit. ${why}`], [n + 1, `One too many in the ${PL[i]}. ${why}`], [n - 1, `One too few in the ${PL[i]}. ${why}`], [n + 2, `Two too many in the ${PL[i]}. ${why}`]], `${n}. ${why}`);
};
/** "4?6 + 275 = 721. What digit is missing?" */
const pvMiss: Gen = (rnd, level) => {
  const [a, b] = pvAB(rnd, level), S = a + b, i = level === "hard" ? pick(rnd, [0, 1]) : 1, n = d3(a)[i], shown = d3(a).map((x, j) => (j === i ? "?" : String(x))).join(""), why = pvWhy(a, b);
  return dq(level, `${shown} + ${b} = ${S}. What digit is missing?`, n, [[n + 1, `The new ${i ? "ten" : "hundred"} that comes into the ${PL[i]} was not counted. ${why}`], [d3(S)[i], `That is the ${PL[i]} digit of the sum. ${why}`], [d3(b)[i], `That is the ${PL[i]} digit of ${b}. ${why}`], [n - 1, `One too few in the ${PL[i]}. ${why}`], [n + 2, `Two too many in the ${PL[i]}. ${why}`]], `${n}. ${why}`);
};

/** "Complete the addition sentence: ___ + 268 = 705. What number goes in the blank?" */
const csAdd = (k: "a" | "b" | "s" | "two"): Gen => (rnd, level) => {
  const [a, b] = re((): [number, number] | undefined => { const a = int(rnd, L3(level, 101, 201, 301), 799), b = level === "easy" ? int(rnd, 12, 98) : int(rnd, 101, 599); return a + b <= 1000 && a !== b && (a % 10) + (b % 10) >= 10 ? [a, b] : undefined; }), s = a + b;
  const Q = (eq: string) => `Complete the addition sentence: ${eq}. What number goes in the blank?`, miss = `The missing addend is the sum take away the addend you know: ${s} ${M} `;
  if (k === "a") { const why = `${miss}${b} = ${a}. Check: ${a} + ${b} = ${s}.`; return nq(level, Q(`___ + ${b} = ${s}`), a, [[s + b, `Do not add ${b} to the sum. ${why}`], [a + 10, `A broken ten was not taken from the tens. ${why}`], [a - 10, `One ten too few. ${why}`], [a + 100, `One hundred too many. ${why}`]], `${a}. ${why}`); }
  if (k === "b") { const why = `${miss}${a} = ${b}. Check: ${a} + ${b} = ${s}.`; return nq(level, Q(`${a} + ___ = ${s}`), b, [[s + a, `Do not add ${a} to the sum. ${why}`], [b + 10, `A broken ten was not taken from the tens. ${why}`], [b - 10, `One ten too few. ${why}`], [s, `${s} is the sum itself. ${why}`]], `${b}. ${why}`); }
  if (k === "s") { const why = `Add: ${a} + ${b} = ${s}.`; return nq(level, Q(`${a} + ${b} = ___`), s, [[s - 10, `The new ten from the ones was left out. ${why}`], [s + 10, `One ten too many. ${why}`], [s - 100, `One hundred too few. ${why}`]], `${s}. ${why}`); }
  const c = re(() => { const c = int(rnd, 101, s - 101); return c !== a && c !== b && c % 10 && (s - c) % 10 ? c : undefined; }), d = s - c;
  const why = `The right side is ${c} + ${d} = ${s}. ${miss}${a} = ${b}.`;
  return nq(level, Q(`${a} + ___ = ${c} + ${d}`), b, [[s, `${s} is the right side's sum, not the missing addend. ${why}`], [b + 10, `One ten too many. ${why}`], [b - 10, `One ten too few. ${why}`], [d, `${d} is an addend of the right side. ${why}`]], `${b}. ${why}`);
};

// ---- 8-4: mental math, subtraction ----
/** b near a round number r (a ten for a two-digit b at easy, a hundred after); below: b is k less than r. */
function nearSub(rnd: Rnd, level: Level, both = false) {
  const k = int(rnd, 1, level === "hard" ? 4 : 3), below = both || level !== "easy" ? rnd() < 0.6 : true;
  const r = level === "easy" ? int(rnd, 3, 9) * 10 : int(rnd, 2, 6) * 100, b = below ? r - k : r + k;
  const a = re(() => { const a = int(rnd, L3(level, 201, 501, 601), 989); return a - b >= 50 && a % 10 && a % 10 !== b % 10 && a + 10 * k <= 1000 && a - r - k >= 0 ? a : undefined; });
  return { a, b, r, k, below };
}
/** "Use compensation to subtract 724 − 298: take away 300 first, then fix the change. What is the difference?" */
const cmDiff: Gen = (rnd, level) => {
  const { a, b, r, k, below } = nearSub(rnd, level), d = a - b;
  const why = `${b} is ${k} ${below ? "less" : "more"} than ${r}: ${a} ${M} ${r} = ${a - r}, then ${below ? `add ${k} back` : `take away ${k} more`}: ${d}.`;
  return nq(level, `Use compensation to subtract ${a} ${M} ${b}: take away ${r} first, then fix the change. What is the difference?`, d, [[a - r, `That is ${a} ${M} ${r}; the change is not fixed. ${why}`], [below ? a - r - k : a - r + k, `The change is fixed the wrong way. ${why}`], [d + 10, `One ten too many. ${why}`], [d - 10, `One ten too few. ${why}`]], `${d}. ${why}`);
};
/** "To find 724 − 298, Tao takes away 300 first. What must Tao do next?" */
const cmNext: Gen = (rnd, level) => {
  const { a, b, r, k, below } = nearSub(rnd, level, true), nm = who(rnd), R = below ? `Add ${k} back` : `Take away ${k} more`;
  const why = `${b} is ${k} ${below ? "less" : "more"} than ${r}, so taking away ${r} takes ${k} too ${below ? "many" : "few"}: ${below ? `add ${k} back` : `take away ${k} more`}. ${a} ${M} ${b} = ${a - b}.`;
  const opts = [`Add ${k} back`, `Take away ${k} more`, `Add ${10 * k} back`, `Take away ${10 * k} more`];
  return textQ(level, `To find ${a} ${M} ${b}, ${nm} takes away ${r} first. What must ${nm} do next?`, R, opts.filter((x) => x !== R).map((x): TCand => [x, x.includes(` ${10 * k} `) ? `The change is ${k}, not ${10 * k}. ${why}` : `That fixes the change the wrong way. ${why}`]), `${R}. ${why}`);
};
/** "Which difference is equal to 724 − 298?" (the same change to both numbers) */
const cmEq: Gen = (rnd, level) => {
  const { a, b, r, k, below } = nearSub(rnd, level, true), R = `${below ? a + k : a - k} ${M} ${r}`;
  const why = `Change both numbers the same way: ${b} ${below ? "gets" : "loses"} ${k} to make ${r}, so ${a} ${below ? "gets" : "loses"} ${k} too. The difference stays ${a - b}.`;
  return textQ(level, `Which difference is equal to ${a} ${M} ${b}?`, R, [[`${below ? a - k : a + k} ${M} ${r}`, `${a} changed the wrong way. ${why}`], [`${a} ${M} ${r}`, `Only ${b} changed; that difference is ${a - r}. ${why}`], [`${below ? a + 10 * k : a - 10 * k} ${M} ${r}`, `${a} changes by ${k}, not ${10 * k}. ${why}`]], `${R}. ${why}`);
};

/** a − b with one break (easy, a two-digit b), two breaks (medium), across a 0 in the tens (hard). */
const sbAB = (rnd: Rnd, level: Level) => re((): [number, number] | undefined => {
  const a = level === "hard" ? int(rnd, 3, 9) * 100 + pick(rnd, [0, int(rnd, 1, 8)]) : int(rnd, L3(level, 201, 301, 301), 989), b = level === "easy" ? int(rnd, 12, 98) : int(rnd, 101, a - 11), [ah, at, ao] = d3(a), [bh, bt, bo] = d3(b);
  if (b % 10 === 0 || a - b < 11 || ah < bh) return undefined;
  const b1 = ao < bo, b2 = at - (b1 ? 1 : 0) < bt;
  return (level === "easy" ? b1 !== b2 : level === "medium" ? b1 && b2 && at > 0 : at === 0 && b1) ? [a, b] : undefined;
});
const sbWhy = (a: number, b: number) => {
  const [ah, at, ao] = d3(a), [bh, bt, bo] = d3(b), b1 = ao < bo, o = ao + (b1 ? 10 : 0), t0 = at - (b1 ? 1 : 0), b2 = t0 < bt, t = t0 + (b2 ? 10 : 0), h = ah - (b2 ? 1 : 0);
  if (b1 && at === 0) return `Ones: there are no tens, so break a hundred into 10 tens, then a ten into 10 ones: ${o} ${M} ${bo} = ${o - bo}. Tens: 9 ${M} ${bt} = ${9 - bt}. Hundreds: ${ah - 1} ${M} ${bh} = ${ah - 1 - bh}. The difference is ${a - b}.`;
  return `Ones: ${b1 ? `break a ten, ` : ""}${o} ${M} ${bo} = ${o - bo}. Tens: ${b2 ? `break a hundred, ` : ""}${t} ${M} ${bt} = ${t - bt}. Hundreds: ${h} ${M} ${bh} = ${h - bh}. The difference is ${a - b}.`;
};
/** "Subtract by place value: 503 − 268. What is the difference?" */
const sbDiff: Gen = (rnd, level) => {
  const [a, b] = sbAB(rnd, level), d = a - b, [ah, at, ao] = d3(a), [bh, bt, bo] = d3(b), slip = 100 * Math.abs(ah - bh) + 10 * Math.abs(at - bt) + Math.abs(ao - bo), why = sbWhy(a, b);
  return nq(level, `Subtract by place value: ${a} ${M} ${b}. What is the difference?`, d, [[slip, `The smaller digit was taken from the bigger one; break a ten or a hundred instead. ${why}`], [d + 10, `A ten was broken, but the tens were not made one less. ${why}`], [d + 100, `A hundred was broken, but the hundreds were not made one less. ${why}`], [d - 10, `One ten too few. ${why}`]], `${d}. ${why}`);
};
/** "In 724 − 358, what digit is in the tens place of the difference?" */
const sbDigit: Gen = (rnd, level) => {
  const [a, b] = sbAB(rnd, level), d = a - b, n = d3(d)[1], why = sbWhy(a, b);
  return dq(level, `In ${a} ${M} ${b}, what digit is in the tens place of the difference?`, n, [[Math.abs(d3(a)[1] - d3(b)[1]), `The smaller digit was taken from the bigger one. ${why}`], [n + 1, `A ten was broken for the ones, so the tens are one less. ${why}`], [d3(d)[2], `That is the ones digit. ${why}`], [d3(d)[0], `That is the hundreds digit. ${why}`], [n - 1, `One too few in the tens. ${why}`], [n + 2, `Two too many in the tens. ${why}`]], `${n}. ${why}`);
};
/** "724 − 3?8 = 366. What digit is missing?" */
const sbMiss: Gen = (rnd, level) => {
  const [a, b] = sbAB(rnd, level), d = a - b, i = level === "hard" ? pick(rnd, [0, 1, 2]) : 1, n = d3(b)[i], shown = d3(b).map((x, j) => (j === i ? "?" : String(x))).join(""), why = sbWhy(a, b);
  return dq(level, `${a} ${M} ${shown} = ${d}. What digit is missing?`, n, [[n + 1, `A broken ${i === 2 ? "ten" : "hundred"} was not counted. ${why}`], [d3(a)[i], `That is the ${PL[i]} digit of ${a}. ${why}`], [d3(d)[i], `That is the ${PL[i]} digit of the difference. ${why}`], [n - 1, `One too few in the ${PL[i]}. ${why}`], [n + 2, `Two too many in the ${PL[i]}. ${why}`]], `${n}. ${why}`);
};

/** "Complete the subtraction sentence: ___ − 247 = 386. What number goes in the blank?" */
const csSub = (k: "a" | "b" | "d" | "two"): Gen => (rnd, level) => {
  const [a, b] = sbAB(rnd, level === "hard" ? "medium" : level), d = a - b, Q = (eq: string) => `Complete the subtraction sentence: ${eq}. What number goes in the blank?`;
  if (k === "a") { const why = `Work back: add the difference and the number taken away. ${d} + ${b} = ${a}.`; return nq(level, Q(`___ ${M} ${b} = ${d}`), a, [[Math.abs(d - b), `Do not subtract; add ${d} and ${b}. ${why}`], [a - 10, `The new ten was left out. ${why}`], [a + 10, `One ten too many. ${why}`], [d, `${d} is the difference. ${why}`]], `${a}. ${why}`); }
  if (k === "b") { const why = `The number taken away is the first number take away the difference: ${a} ${M} ${d} = ${b}. Check: ${a} ${M} ${b} = ${d}.`; return nq(level, Q(`${a} ${M} ___ = ${d}`), b, [[a + d, `Do not add; take ${d} from ${a}. ${why}`], [d, `${d} is the difference. ${why}`], [b + 10, `One ten too many. ${why}`], [b - 10, `One ten too few. ${why}`]], `${b}. ${why}`); }
  if (k === "d") { const why = sbWhy(a, b); return nq(level, Q(`${a} ${M} ${b} = ___`), d, [[d + 10, `A ten was broken, but the tens were not made one less. ${why}`], [d - 10, `One ten too few. ${why}`], [d + 100, `One hundred too many. ${why}`]], `${d}. ${why}`); }
  const [x, c, e] = re((): [number, number, number] | undefined => { const c = int(rnd, 21, 199), e = int(rnd, 21, 199), x = int(rnd, 101, 499); return x + c + e <= 1000 && c !== e && c % 10 && e % 10 ? [x, c, e] : undefined; }), s = x + c + e;
  const why = `Work back: add both numbers taken away to the difference. ${x} + ${c} + ${e} = ${s}.`;
  return nq(level, Q(`___ ${M} ${c} ${M} ${e} = ${x}`), s, [[x + c, `${e} must be added back too. ${why}`], [x + e, `${c} must be added back too. ${why}`], [s - 10, `One ten too few. ${why}`], [s + 10, `One ten too many. ${why}`]], `${s}. ${why}`);
};

/** "Balance the equation: 534 − 128 = 564 − ___. What number goes in the blank?" */
const balQ = (k: 1 | 2 | 3 | 4): Gen => (rnd, level) => {
  const Q = (eq: string) => `Balance the equation: ${eq}. What number goes in the blank?`;
  const [a, b, j] = re((): [number, number, number] | undefined => { const a = int(rnd, 301, 899), b = int(rnd, 102, a - 101), j = level === "easy" ? 10 * int(rnd, 1, 5) : int(rnd, 11, 59); return a + j <= 1000 && b - j > 10 && b % 10 && a % 10 ? [a, b, j] : undefined; }), d = a - b;
  if (k === 1) { const why = `${a + j} is ${j} more than ${a}, so the number taken away is ${j} more than ${b}: ${b + j}. Both sides are ${d}.`; return nq(level, Q(`${a} ${M} ${b} = ${a + j} ${M} ___`), b + j, [[b - j, `It moves the same way as the first number, not the other way. ${why}`], [b, `Then the right side would be ${d + j}. ${why}`], [d, `${d} is the difference. ${why}`]], `${b + j}. ${why}`); }
  if (k === 2) { const why = `${b - j} is ${j} less than ${b}, so the first number is ${j} less than ${a}: ${a - j}. Both sides are ${d}.`; return nq(level, Q(`${a} ${M} ${b} = ___ ${M} ${b - j}`), a - j, [[a + j, `It moves the same way as the number taken away, not the other way. ${why}`], [a, `Then the right side would be ${d + j}. ${why}`], [d, `${d} is the difference. ${why}`]], `${a - j}. ${why}`); }
  if (k === 3) {
    const [c, e] = re((): [number, number] | undefined => { const c = int(rnd, 201, 989), e = int(rnd, 101, c - 11); return c - e < a && c !== a && e % 10 && c - e !== b ? [c, e] : undefined; }), r = c - e, x = a - r;
    const why = `The right side is ${c} ${M} ${e} = ${r}. ${a} ${M} ${r} = ${x}, so ${a} ${M} ${x} = ${r}.`;
    return nq(level, Q(`${a} ${M} ___ = ${c} ${M} ${e}`), x, [[r, `${r} is the right side, not the number taken away. ${why}`], [x + 10, `One ten too many. ${why}`], [x - 10, `One ten too few. ${why}`]], `${x}. ${why}`);
  }
  const e = re(() => { const e = int(rnd, 11, d - 11); return e % 10 ? e : undefined; }), x = d - e, why = `The left side is ${a} ${M} ${b} = ${d}. ${d} ${M} ${e} = ${x}, so ${x} + ${e} = ${d}.`;
  return nq(level, Q(`${a} ${M} ${b} = ___ + ${e}`), x, [[d + e, `Take ${e} away from ${d}, do not add it. ${why}`], [d, `${d} is the left side; ${e} is added on the right. ${why}`], [x + 10, `One ten too many. ${why}`]], `${x}. ${why}`);
};

// ---- 8-5: rounding ----
const r10 = (n: number) => Math.floor((n + 5) / 10) * 10;
const r100 = (n: number) => Math.floor((n + 50) / 100) * 100;
type U = 10 | 100;
const rnd_ = (u: U) => (u === 10 ? r10 : r100);
const uw = (u: U) => (u === 10 ? "ten" : "hundred");
const rWhy = (n: number, u: U) => {
  const lo = Math.floor(n / u) * u, hi = lo + u, R = rnd_(u)(n);
  return n - lo === u / 2 ? `${n} is halfway between ${lo} and ${hi}; a number halfway rounds up: ${R}.` : `${n} is between ${lo} and ${hi}, nearer to ${R}${u === 10 ? `: look at the ones digit, ${n % 10}` : `: look at the tens digit, ${Math.floor(n / 10) % 10}`}.`;
};
/** A three-digit number not on a ten (u = 10) or not on a whole hundred or halfway (u = 100); half: exactly halfway. */
const rNum = (rnd: Rnd, u: U, half = false) => re(() => { const n = u === 10 ? int(rnd, 131, 964) : int(rnd, 250, 749); if (half) return n % u === u / 2 ? n : undefined; return n % u && n % u !== u / 2 && (u === 10 || n % 10) ? n : undefined; });
const rCands = (n: number, u: U): Cand[] => {
  const R = rnd_(u)(n), lo = Math.floor(n / u) * u, other = R === lo ? lo + u : lo, why = rWhy(n, u);
  const far = R === lo ? lo - u : lo + 2 * u;
  return [[other, `${n} is nearer to ${R} than to ${other}. ${why}`], [rnd_(u === 10 ? 100 : 10)(n), `That is the nearest ${uw(u === 10 ? 100 : 10)}, not ${uw(u)}. ${why}`], [n, `Rounding gives a ${uw(u)}; ${n} is the number itself. ${why}`],
    [far, `${n} is not between ${far} and ${R}. ${why}`], [R === lo ? lo + 2 * u : lo - u, `${n} is not near that ${uw(u)}. ${why}`]];
};
const linePic = (n: number, u: U): CountPic => { const lo = Math.floor(n / u) * u; return { kind: "line", from: lo, to: lo + u, labels: [lo, lo + u / 2, lo + u], box: -1, dot: n, by: u / 10 }; };
/** "The dot on the number line is at 347. Round 347 to the nearest ten." */
const rlLine = (u: U): Gen => (rnd, level) => {
  const n = rNum(rnd, u), R = rnd_(u)(n);
  return nqU(level, `The dot on the number line is at ${n}. Round ${n} to the nearest ${uw(u)}.`, R, rCands(n, u), `${R}. ${rWhy(n, u)}`, u, uw(u), { pic: linePic(n, u) });
};
/** "345 is halfway between 340 and 350 on the number line. Round 345 to the nearest ten." */
const rlHalf = (u: U): Gen => (rnd, level) => {
  const n = rNum(rnd, u, true), lo = n - u / 2, R = lo + u;
  return nqU(level, `${n} is halfway between ${lo} and ${R} on the number line. Round ${n} to the nearest ${uw(u)}.`, R, [[lo, `A number halfway between two ${uw(u)}s rounds up, not down. ${rWhy(n, u)}`], ...rCands(n, u).slice(1)], `${R}. ${rWhy(n, u)}`, u, uw(u), { pic: linePic(n, u) });
};
/** "Round 648 to the nearest hundred." */
const rPlain = (u: U): Gen => (rnd, level) => { const n = rNum(rnd, u, rnd() < 0.15), R = rnd_(u)(n); return nqU(level, `Round ${n} to the nearest ${uw(u)}.`, R, rCands(n, u), `${R}. ${rWhy(n, u)}`, u, uw(u)); };
/** "Which number rounds to 350 when rounded to the nearest ten?" */
const rWhich = (u: U): Gen => (rnd, level) => {
  const R = u === 10 ? int(rnd, 11, 97) * 10 : int(rnd, 2, 9) * 100, h = u / 2, n = re(() => { const n = int(rnd, R - h, R + h - 1); return n !== R && n % 10 ? n : undefined; });
  const far = R + u + h <= 1000 ? R + u + int(rnd, 1, h - 1) : R - u - int(rnd, 1, h - 1), why = `The numbers from ${R - h} to ${R + h - 1} round to ${R}. ${rWhy(n, u)}`;
  return nq(level, `Which number rounds to ${R} when rounded to the nearest ${uw(u)}?`, n, [[R + h, `${R + h} is halfway and rounds up to ${R + u}. ${why}`], [R - h - 1, `${R - h - 1} rounds down to ${R - u}. ${why}`], [far, `${far} rounds to ${rnd_(u)(far)}. ${why}`]], `${n}. ${why}`);
};
/** "What is the greatest number that rounds to 350 when rounded to the nearest ten?" (or the least) */
const rEdge = (u: U): Gen => (rnd, level) => {
  const R = u === 10 ? int(rnd, 11, 98) * 10 : int(rnd, 2, 9) * 100, h = u / 2, most = rnd() < 0.5, n = most ? R + h - 1 : R - h;
  const why = `The numbers from ${R - h} to ${R + h - 1} round to ${R}: ${R - h} is halfway and rounds up, ${R + h} is halfway to the next ${uw(u)} and rounds up to ${R + u}.`;
  const c: Cand[] = most ? [[R + h, `${R + h} is halfway and rounds up to ${R + u}. ${why}`], [R + u - 1, `${R + u - 1} rounds to ${R + u}. ${why}`], [R + h - 2, `A greater number still rounds to ${R}. ${why}`]]
    : [[R - h - 1, `${R - h - 1} rounds down to ${R - u}. ${why}`], [R - h + 1, `A smaller number still rounds to ${R}. ${why}`], [R - u + 1, `${R - u + 1} rounds to ${R - u}. ${why}`]];
  return nq(level, `What is the ${most ? "greatest" : "least"} number that rounds to ${R} when rounded to the nearest ${uw(u)}?`, n, c, `${n}. ${why}`);
};

type Tab = { about: string; head: [string, string]; labels: string[]; row: string };
const TABS: Tab[] = [
  { about: "the lanterns sold at four stalls", head: ["Stall", "Lanterns"], labels: ["Moon", "Star", "River", "Bamboo"], row: "stall" },
  { about: "the people at the lantern fair each day", head: ["Day", "People"], labels: ["Monday", "Tuesday", "Friday", "Sunday"], row: "day" },
  { about: "the pages four friends read", head: ["Name", "Pages"], labels: ["Mei", "Tao", "Ana", "Kai"], row: "friend" },
  { about: "the boats on the river each month", head: ["Month", "Boats"], labels: ["March", "April", "May", "June"], row: "month" },
];
const tabPic = (t: Tab, v: number[]): CountPic => ({ kind: "table", head: t.head, rows: t.labels.map((l, i) => [l, v[i]] as [string, number]) });
/** "The table shows …. Round the number for Tuesday to the nearest hundred." */
const tRound = (u: U): Gen => (rnd, level) => {
  const t = pick(rnd, TABS), v = re(() => { const v = t.labels.map(() => rNum(rnd, u, rnd() < 0.15)); return new Set(v).size === 4 ? v : undefined; }), i = int(rnd, 0, 3), n = v[i], R = rnd_(u)(n);
  const c = rCands(n, u).map(([x, w]): Cand => [x, `The ${t.labels[i]} row shows ${n}. ${w}`]);
  return nqU(level, `The table shows ${t.about}. Round the number for ${t.labels[i]} to the nearest ${uw(u)}.`, R, [...c, ...v.filter((_, j) => j !== i).map((x): Cand => [rnd_(u)(x), `That is another row rounded; the ${t.labels[i]} row shows ${n}. ${rWhy(n, u)}`])], `${R}. The ${t.labels[i]} row shows ${n}. ${rWhy(n, u)}`, u, uw(u), { pic: tabPic(t, v) });
};
/** "The table shows …. Which day has a number that rounds to 400 when rounded to the nearest hundred?" */
const tWhich = (u: U): Gen => (rnd, level) => {
  const t = pick(rnd, TABS), [v, i] = re((): [number[], number] | undefined => { const v = t.labels.map(() => rNum(rnd, u)), i = int(rnd, 0, 3), R = rnd_(u)(v[i]); return new Set(v).size === 4 && v.filter((x) => rnd_(u)(x) === R).length === 1 && v.some((x, j) => j !== i && Math.abs(x - R) < u) ? [v, i] : undefined; }), R = rnd_(u)(v[i]);
  const w = t.labels.filter((_, j) => j !== i).map((l, j0): TCand => { const j = j0 >= i ? j0 + 1 : j0; return [l, `${v[j]} rounds to ${rnd_(u)(v[j])}. ${rWhy(v[i], u)}`]; });
  return textQ(level, `The table shows ${t.about}. Which ${t.row} has a number that rounds to ${R} when rounded to the nearest ${uw(u)}?`, t.labels[i], w, `${t.labels[i]}. ${rWhy(v[i], u)}`, { pic: tabPic(t, v) });
};
/** "The table shows …. How many stalls have numbers that round to 300 when rounded to the nearest hundred?" */
const tCount = (u: U): Gen => (rnd, level) => {
  const t = pick(rnd, TABS), R = u === 10 ? int(rnd, 12, 97) * 10 : int(rnd, 2, 9) * 100, h = u / 2, c = int(rnd, 1, 3);
  const v = re(() => { const v = shuffled(rnd, [...Array.from({ length: c }, () => int(rnd, R - h, R + h - 1)), ...Array.from({ length: 4 - c }, () => (rnd() < 0.5 ? int(rnd, R + h, R + h + 4) : int(rnd, R - h - 5, R - h - 1)))]); return new Set(v).size === 4 && v.every((x) => x % u && x >= 101) ? v : undefined; });
  const ok = t.labels.filter((_, j) => rnd_(u)(v[j]) === R), why = `${ok.map((l) => `${l} (${v[t.labels.indexOf(l)]})`).join(", ")} round${ok.length === 1 ? "s" : ""} to ${R}. The numbers from ${R - h} to ${R + h - 1} round to ${R}.`;
  return nq(level, `The table shows ${t.about}. How many ${t.row}s have numbers that round to ${R} when rounded to the nearest ${uw(u)}?`, c, [[4, `Not every row rounds to ${R}. ${why}`], [c + 1, `A number halfway rounds up; check each row. ${why}`], [c - 1, `One row was missed. ${why}`], [4 - c, `That counts the rows that do not round to ${R}. ${why}`]], `${c}. ${why}`, { pic: tabPic(t, v) });
};

// ---- 8-6, 8-7: estimating sums and differences ----
type Op = "+" | "−";
const doOp = (op: Op, x: number, y: number) => (op === "+" ? x + y : x - y);
const opW = (op: Op) => (op === "+" ? "sum" : "difference");
/** a op b: three-digit (a two-digit b for differences at the easy level is allowed), neither on a whole u, the estimate within 0..1000. */
const estAB = (rnd: Rnd, level: Level, op: Op, u: U) => re((): [number, number] | undefined => {
  const R = rnd_(u), a = op === "+" ? int(rnd, L3(level, 101, 151, 251), 799) : int(rnd, L3(level, 301, 401, 501), 989), b = op === "+" ? int(rnd, 101, 699) : int(rnd, u === 100 ? 151 : L3(level, 41, 101, 151), a - 51);
  const E = doOp(op, R(a), R(b)), X = doOp(op, a, b);
  return a % u && b % u && a !== b && E !== X && E >= 3 * u && E <= 1000 - 3 * u && R(b) > 0 && E <= 980 && X <= 980 && R(a) <= 1000 ? [a, b] : undefined;
});
const estWhy = (op: Op, a: number, b: number, u: U) => { const R = rnd_(u); return `${a} rounds to ${R(a)} and ${b} to ${R(b)}: ${R(a)} ${op} ${R(b)} = ${doOp(op, R(a), R(b))}.`; };
/** "Estimate 347 + 286: round each number to the nearest ten first. What is the estimate?" */
const esRound = (op: Op): Gen => (rnd, level) => {
  const u: U = level === "medium" ? 10 : level === "easy" ? 100 : pick(rnd, [10, 100] as U[]), [a, b] = estAB(rnd, level, op, u), R = rnd_(u), E = doOp(op, R(a), R(b)), X = doOp(op, a, b), why = estWhy(op, a, b, u);
  const ou: U = u === 10 ? 100 : 10, other = doOp(op, rnd_(ou)(a), rnd_(ou)(b)), slipA = R(a) > a ? R(a) - u : R(a) + u;
  return nqU(level, `Estimate ${a} ${op} ${b}: round each number to the nearest ${uw(u)} first. What is the estimate?`, E, [[X, `${X} is the exact ${opW(op)}; an estimate uses the rounded numbers. ${why}`], [doOp(op, slipA, R(b)), `${a} rounds to ${R(a)}, not ${slipA}. ${why}`], [other, `That rounds to the nearest ${uw(ou)}, not ${uw(u)}. ${why}`], [doOp(op, R(a), b), `Round ${b} too. ${why}`], [E + u, `One ${uw(u)} too many: round each number again. ${why}`], [E - u, `One ${uw(u)} too few: round each number again. ${why}`]], `${E}. ${why}`, u, uw(u));
};
/** "Rounded to the nearest hundred, 342 + 413 is about 700. Is the exact sum more or less than 700?" */
const esMore: Gen = (rnd, level) => {
  const u: U = level === "hard" ? 10 : 100, R = rnd_(u), [a, b] = re((): [number, number] | undefined => { const [a, b] = estAB(rnd, level, "+", u); return Math.sign(a - R(a)) === Math.sign(b - R(b)) ? [a, b] : undefined; }), E = R(a) + R(b), down = a > R(a);
  const ans = `${down ? "More" : "Less"}: both numbers were rounded ${down ? "down" : "up"}`, why = `${a} was rounded ${down ? "down" : "up"} to ${R(a)} and ${b} ${down ? "down" : "up"} to ${R(b)}, so the estimate is ${down ? "less" : "more"} than the exact sum, ${a + b}.`;
  const w = ["More: both numbers were rounded down", "Less: both numbers were rounded up", "More: both numbers were rounded up", "Less: both numbers were rounded down"].filter((x) => x !== ans).map((x): TCand => [x, `Look at how each number was rounded. ${why}`]);
  return textQ(level, `Rounded to the nearest ${uw(u)}, ${a} + ${b} is about ${E}. Is the exact sum more or less than ${E}?`, ans, w, `${ans}. ${why}`);
};
/** "Which sum has an estimate of 600 when each number is rounded to the nearest hundred?" */
const esWhich = (op: Op): Gen => (rnd, level) => {
  const E = op === "+" ? int(rnd, L3(level, 4, 5, 6), 9) * 100 : int(rnd, 2, 6) * 100, est = (a: number, b: number) => doOp(op, r100(a), r100(b));
  const pair = (ok: boolean) => re((): [number, number] | undefined => {
    const a = op === "+" ? int(rnd, 101, E - 51) : int(rnd, E + 51, 989), b = op === "+" ? E + int(rnd, -60, 60) - a : a - E - int(rnd, -60, 60), X = doOp(op, a, b);
    return b >= 101 && a % 100 && b % 100 && a !== b && X !== E && X <= 1000 && (est(a, b) === E) === ok ? [a, b] : undefined;
  });
  const [a, b] = pair(true), R = `${a} ${op} ${b}`, why = `${a} rounds to ${r100(a)} and ${b} to ${r100(b)}: ${r100(a)} ${op} ${r100(b)} = ${E}.`;
  const w = re(() => { const l = [pair(false), pair(false), pair(false)].map(([x, y]): TCand => [`${x} ${op} ${y}`, `${x} rounds to ${r100(x)} and ${y} to ${r100(y)}: the estimate is ${est(x, y)}. ${why}`]); return new Set([R, ...l.map(([o]) => o)]).size === 4 ? l : undefined; });
  return textQ(level, `Which ${opW(op)} has an estimate of ${E} when each number is rounded to the nearest hundred?`, R, w, `${R}. ${why}`);
};

type Story = (a: number, b: number, nm: string) => [string, string];
const ADD: Story[] = [
  (a, b) => [`The school library lent ${a} books in May and ${b} books in June.`, "how many books did it lend in all?"],
  (a, b) => [`A farm picked ${a} apples on Saturday and ${b} apples on Sunday.`, "how many apples did it pick in all?"],
  (a, b) => [`A boat carried ${a} people in the morning and ${b} people in the afternoon.`, "how many people did it carry in all?"],
  (a, b, nm) => [`${nm} walked ${a} steps to school and ${b} steps to the park.`, `how many steps did ${nm} walk in all?`],
];
const SUB: Story[] = [
  (a, b) => [`A shop had ${a} lanterns and sold ${b} of them.`, "how many lanterns are left?"],
  (a, b) => [`A boat carried ${a} people on Saturday and ${b} people on Sunday.`, "how many more people did it carry on Saturday?"],
  (a, b, nm) => [`${nm}'s book has ${a} pages. ${nm} has read ${b} of them.`, "how many pages are left to read?"],
  (a, b) => [`A farm picked ${a} pears and ${b} plums.`, "how many more pears than plums did it pick?"],
];
/** "The school library lent 347 books in May and 286 books in June. About how many books did it lend in all? Round each number to the nearest ten." */
const ewRound = (op: Op): Gen => (rnd, level) => {
  const u: U = level === "medium" ? 100 : 10, [a, b] = estAB(rnd, level, op, u), R = rnd_(u), E = doOp(op, R(a), R(b)), X = doOp(op, a, b), [s, ask] = pick(rnd, op === "+" ? ADD : SUB)(a, b, who(rnd)), why = estWhy(op, a, b, u);
  const slipA = R(a) > a ? R(a) - u : R(a) + u, ou: U = u === 10 ? 100 : 10;
  return nqU(level, `${s} About ${ask} Round each number to the nearest ${uw(u)}.`, E, [[X, `${X} is the exact answer; round first. ${why}`], [doOp(op, slipA, R(b)), `${a} rounds to ${R(a)}, not ${slipA}. ${why}`], [doOp(op, rnd_(ou)(a), rnd_(ou)(b)), `That rounds to the nearest ${uw(ou)}, not ${uw(u)}. ${why}`], [doOp(op, R(a), b), `Round ${b} too. ${why}`], [E + u, `One ${uw(u)} too many: round each number again. ${why}`], [E - u, `One ${uw(u)} too few: round each number again. ${why}`]], `${E}. ${why}`, u, uw(u));
};
/** "… How many books did it lend in all? Tao says 533. Round each number to the nearest ten. Is 533 a reasonable answer?" */
const ewReason = (op: Op): Gen => (rnd, level) => {
  const [a, b] = estAB(rnd, level, op, 10), E = doOp(op, r10(a), r10(b)), X = doOp(op, a, b), [n1, n2] = two(rnd), [s, ask] = pick(rnd, op === "+" ? ADD : SUB)(a, b, n1);
  const ok = rnd() < 0.5, S = ok ? X : re(() => { const S = X + pick(rnd, [100, -100, 110, -110]); return S > 0 && S <= 1000 ? S : undefined; }), E2 = E + pick(rnd, E > 100 ? [10, -10, 100, -100] : [10, 100]);
  const R = `${ok ? "Yes" : "No"}: the estimate is ${E}`, why = `${estWhy(op, a, b, 10)} ${S} is ${ok ? "close to" : "far from"} ${E}.`;
  const w: TCand[] = [[`${ok ? "No" : "Yes"}: the estimate is ${E}`, `${S} is ${ok ? "close to" : "far from"} the estimate. ${why}`], [`Yes: the estimate is ${E2}`, `The estimate is ${E}, not ${E2}. ${why}`], [`No: the estimate is ${E2}`, `The estimate is ${E}, not ${E2}. ${why}`]];
  return textQ(level, `${s} ${Cap(ask)} ${n2} says ${S}. Round each number to the nearest ten. Is ${S} a reasonable answer?`, R, w, `${R}. ${why}`);
};

const c25 = (n: number) => Math.round(n / 25) * 25;
/** a op b whose nearest compatible numbers (ending in 00, 25, 50, 75) differ from the nearest hundreds. */
const cmpAB = (rnd: Rnd, level: Level, op: Op) => re((): [number, number] | undefined => {
  const [a, b] = estAB(rnd, level, op, 10), E = doOp(op, c25(a), c25(b));
  return a % 25 && b % 25 && E !== doOp(op, r100(a), r100(b)) && E >= 75 && E <= 925 && c25(a) <= 1000 ? [a, b] : undefined;
});
const cWhy = (op: Op, a: number, b: number) => `The nearest numbers ending in 00, 25, 50 or 75: ${a} is nearest to ${c25(a)}, ${b} to ${c25(b)}. ${c25(a)} ${op} ${c25(b)} = ${doOp(op, c25(a), c25(b))}.`;
const COMPAT = "the nearest numbers ending in 00, 25, 50 or 75";
/** "Estimate 248 + 527 with compatible numbers: …. What is the estimate?" (or a story) */
const ecEst = (op: Op, story: boolean): Gen => (rnd, level) => {
  const [a, b] = cmpAB(rnd, level, op), E = doOp(op, c25(a), c25(b)), X = doOp(op, a, b), why = cWhy(op, a, b);
  const q = story ? (() => { const [s, ask] = pick(rnd, op === "+" ? ADD : SUB)(a, b, who(rnd)); return `${s} About ${ask} Use compatible numbers: ${COMPAT}.`; })() : `Estimate ${a} ${op} ${b} with compatible numbers: change each number to ${COMPAT}. What is the estimate?`;
  return nqU(level, q, E, [[X, `${X} is the exact ${opW(op)}. ${why}`], [doOp(op, r100(a), r100(b)), `That uses the nearest hundreds; ${COMPAT} are closer. ${why}`], [E + 25, `25 too many. ${why}`], [E - 25, `25 too few. ${why}`], [doOp(op, c25(a), b), `Change ${b} too. ${why}`], [E + 50, `50 too many. ${why}`], [E - 50, `50 too few. ${why}`]], `${E}. ${why}`, 25, "");
};
/** "Which compatible numbers give the closest estimate of 248 + 527?" */
const ecWhich = (op: Op): Gen => (rnd, level) => {
  const [a, b] = cmpAB(rnd, level, op), X = doOp(op, a, b), [x0, y0] = [c25(a), c25(b)], dist = (x: number, y: number) => Math.abs(doOp(op, x, y) - X), best = dist(x0, y0), R = `${x0} ${op} ${y0}`, why = cWhy(op, a, b);
  const w = ([[r100(a), r100(b), "The nearest hundreds are farther away."], [x0 + 25, y0, `${a} is nearer to ${x0}.`], [x0 - 25, y0, `${a} is nearer to ${x0}.`], [x0, y0 + 25, `${b} is nearer to ${y0}.`], [x0, y0 - 25, `${b} is nearer to ${y0}.`], [x0 + 50, y0 - 25, "Both numbers moved too far."], [x0 - 25, y0 - 25, "Both numbers moved too far."], [x0 + 25, y0 + 25, "Both numbers moved too far."]] as [number, number, string][])
    .filter(([x, y]) => x > 0 && y > 0 && dist(x, y) > best && doOp(op, x, y) >= 0).map(([x, y, t]): TCand => [`${x} ${op} ${y}`, `${t} ${why}`]);
  return textQ(level, `Which compatible numbers give the closest estimate of ${a} ${op} ${b}?`, R, shuffled(rnd, w), `${R}. ${why}`);
};

// ---- 8-8: word problems to 100 (two steps, a letter for the unknown) ----
type WP = { text: string; n: number; c: Cand[]; why: string; eq?: [string, string[]] };
/** Two-step stories: [kind 0] got more then gave away, [1] off and on a bus, [2] sold twice. */
function twoStep(rnd: Rnd, level: Level, kind = int(rnd, 0, 2)): WP {
  const top = L3(level, 60, 80, 100), nm = who(rnd);
  const [a, b, c] = re((): [number, number, number] | undefined => { const a = int(rnd, 21, top - 10), b = int(rnd, 6, 39), c = int(rnd, 6, 39); const ok = kind === 0 ? a + b <= top && a + b - c > 0 : kind === 1 ? a - b > 0 && a - b + c <= top : a - b - c > 0; return ok && b !== c && a % 10 && b % 10 && c % 10 ? [a, b, c] : undefined; });
  if (kind === 0) { const n = a + b - c, why = `Step 1: ${a} + ${b} = ${a + b}. Step 2: ${a + b} ${M} ${c} = ${n}.`; return { text: `${nm} had ${a} stickers. ${nm} got ${b} more, then gave ${c} away.`, n, why, c: [[a + b, `${a + b} is step 1 only. ${why}`], [a + b + c, `Giving away takes away. ${why}`], [n + 10, `One ten too many. ${why}`]], eq: [`${a} + ${b} ${M} ${c} = n`, [`${a} + ${b} + ${c} = n`, `${a} ${M} ${b} ${M} ${c} = n`, `${a} ${M} ${b} + ${c} = n`]] }; }
  if (kind === 1) { const n = a - b + c, why = `Step 1: ${a} ${M} ${b} = ${a - b}. Step 2: ${a - b} + ${c} = ${n}.`; return { text: `A bus had ${a} people on it. At the first stop, ${b} people got off and ${c} people got on.`, n, why, c: [[a - b, `${a - b} is step 1 only. ${why}`], [a - b - c, `People who got on are added. ${why}`], [a + b + c, `People who got off are taken away. ${why}`]], eq: [`${a} ${M} ${b} + ${c} = n`, [`${a} + ${b} + ${c} = n`, `${a} ${M} ${b} ${M} ${c} = n`, `${a} + ${b} ${M} ${c} = n`]] }; }
  const n = a - b - c, why = `Step 1: ${a} ${M} ${b} = ${a - b}. Step 2: ${a - b} ${M} ${c} = ${n}.`;
  return { text: `A shop had ${a} kites. It sold ${b} in the morning and ${c} in the afternoon.`, n, why, c: [[a - b, `${a - b} is step 1 only. ${why}`], [b + c, `${b + c} kites were sold; take them away from ${a}. ${why}`], [a - b + c, `Both sales are taken away. ${why}`]], eq: [`${a} ${M} ${b} ${M} ${c} = n`, [`${a} ${M} ${b} + ${c} = n`, `${a} + ${b} ${M} ${c} = n`, `${b} + ${c} ${M} ${a} = n`]] };
}
const ASK2 = ["", "How many people are on the bus now?", "How many kites are left?"];
/** "Mei had 34 stickers. Mei got 25 more, then gave 18 away. How many stickers does Mei have now?" */
const wpTwo: Gen = (rnd, level) => {
  const k = int(rnd, 0, 2), w = twoStep(rnd, level, k), ask = k === 0 ? `How many stickers does ${w.text.split(" ")[0]} have now?` : ASK2[k];
  return nq(level, `${w.text} ${ask}`, w.n, w.c, `${w.n}. ${w.why}`);
};
/** Start unknown: [0] found more, [1] lost some. */
function startUnknown(rnd: Rnd, level: Level) {
  const top = L3(level, 60, 80, 100), nm = who(rnd), found = rnd() < 0.5;
  const [b, s] = re((): [number, number] | undefined => { const b = int(rnd, 6, 39), s = int(rnd, 21, top); return (found ? s - b > 5 : s + b <= top) && b % 10 && s % 10 && s !== b ? [b, s] : undefined; });
  const n = found ? s - b : s + b, t = found ? "shells" : "marbles";
  const text = found ? `${nm} had some shells. ${nm} found ${b} more and now has ${s}.` : `${nm} had some marbles. ${nm} lost ${b} of them and now has ${s}.`;
  const why = found ? `Work back: take away the ${b} found. ${s} ${M} ${b} = ${n}.` : `Work back: add back the ${b} lost. ${s} + ${b} = ${n}.`;
  const eq: [string, string[]] = found ? [`n + ${b} = ${s}`, [`n ${M} ${b} = ${s}`, `${b} + ${s} = n`, `${s} + n = ${b}`]] : [`n ${M} ${b} = ${s}`, [`n + ${b} = ${s}`, `${s} ${M} ${b} = n`, `${s} + n = ${b}`]];
  return { nm, t, text, n, why, eq, c: [[found ? s + b : s - b, `Work back the other way: ${found ? "found ones are taken away" : "lost ones are added back"}. ${why}`], [s, `${s} is how many ${nm} has now. ${why}`], [b, `${b} is how many ${nm} ${found ? "found" : "lost"}. ${why}`], [n + 10, `One ten too many. ${why}`]] as Cand[] };
}
/** "Kai had some shells. Kai found 26 more and now has 61. How many shells did Kai have at first?" */
const wpStart: Gen = (rnd, level) => { const w = startUnknown(rnd, level); return nq(level, `${w.text} How many ${w.t} did ${w.nm} have at first?`, w.n, w.c, `${w.n}. ${w.why}`); };
/** "… Which equation finds n, the number of shells Kai had at first?" (or the stickers, people or kites at the end) */
const wpEq: Gen = (rnd, level) => {
  if (level === "hard") {
    const k = int(rnd, 0, 2), w = twoStep(rnd, level, k), what = k === 0 ? `the number of stickers ${w.text.split(" ")[0]} has now` : k === 1 ? "the number of people on the bus now" : "the number of kites left";
    const [R, wr] = w.eq!;
    return textQ(level, `${w.text} Which equation finds n, ${what}?`, R, wr.map((x): TCand => [x, `With n = ${w.n} this is not true. ${w.why}`]), `${R}. ${w.why}`);
  }
  const w = startUnknown(rnd, level), [R, wr] = w.eq;
  return textQ(level, `${w.text} Which equation finds n, the number of ${w.t} ${w.nm} had at first?`, R, wr.map((x): TCand => [x, `With n = ${w.n} this is not true. ${w.why}`]), `${R}. ${w.why}`);
};
/** "Ana has 46 cards. Sam has 18 fewer cards than Ana. How many cards do they have together?" */
const wpCmp: Gen = (rnd, level) => {
  const [n1, n2] = two(rnd), fewer = rnd() < 0.5, top = L3(level, 60, 80, 100);
  const [a, b] = re((): [number, number] | undefined => { const a = int(rnd, 21, 49), b = int(rnd, 6, 29); return (fewer ? a - b > 5 : 2 * a + b <= top) && 2 * a - b <= top && a % 10 && b % 10 ? [a, b] : undefined; });
  const o = fewer ? a - b : a + b, n = a + o, why = `Step 1: ${n2} has ${a} ${fewer ? M : "+"} ${b} = ${o}. Step 2: ${a} + ${o} = ${n}.`;
  return nq(level, `${n1} has ${a} cards. ${n2} has ${b} ${fewer ? "fewer" : "more"} cards than ${n1}. How many cards do they have together?`, n, [[o, `${o} is ${n2}'s cards only. ${why}`], [fewer ? 2 * a + b : 2 * a - b, `${fewer ? "Fewer means take away" : "More means add"}. ${why}`], [2 * a, `${n2} does not have ${a}. ${why}`], [a + b, `Put both children's cards together. ${why}`]], `${n}. ${why}`);
};

const T8 = {
  pr: Q6(pName(), pSent, pName(), pSent, pName("assoc"), pSent),
  ap: Q6(apSum, apPair, apSum, apPair, apSum, apPair),
  ce: Q6(ceQ("comm"), ceQ("ident"), ceQ("assoc"), ceQ("comm3"), ceQ("group"), ceQ("assoc")),
  eo: Q6(eoTwo, eoPat("one"), eoTwo, eoPat("two"), eoThree, eoPat("both")),
  ex: Q6(exSum, exWhich, exBlank, exSum, exBlank, exWhich),
  nl: Q6(nlEnd, nlJump, nlWhich, nlEnd, nlJump, nlWhich),
  co: Q6(coSum, coNext, coEq, coSum, coNext, coEq),
  pv: Q6(pvSum, pvDigit, pvSum, pvMiss, pvDigit, pvMiss),
  cs: Q6(csAdd("s"), csAdd("b"), csAdd("a"), csAdd("b"), csAdd("two"), csAdd("a")),
  cm: Q6(cmDiff, cmNext, cmEq, cmDiff, cmNext, cmEq),
  sb: Q6(sbDiff, sbDigit, sbDiff, sbMiss, sbDiff, sbMiss),
  css: Q6(csSub("d"), csSub("b"), csSub("a"), csSub("b"), csSub("two"), csSub("a")),
  bal: Q6(balQ(1), balQ(2), balQ(1), balQ(3), balQ(3), balQ(4)),
  rl: Q6(rlLine(10), rlHalf(10), rlLine(100), rlLine(10), rlLine(100), rlHalf(100)),
  rr: Q6(rPlain(10), rWhich(10), rPlain(100), rEdge(10), rWhich(100), rEdge(100)),
  rt: Q6(tRound(10), tWhich(10), tRound(100), tCount(10), tWhich(100), tCount(100)),
  es: Q6(esRound("+"), esMore, esRound("+"), esWhich("+"), esRound("+"), esWhich("+")),
  ew: Q6(ewRound("+"), ewReason("+"), ewRound("+"), ewReason("+"), ewRound("+"), ewReason("+")),
  ec: Q6(ecEst("+", false), ecWhich("+"), ecEst("+", true), ecWhich("+"), ecEst("+", true), ecWhich("+")),
  ed: Q6(esRound("−"), esWhich("−"), esRound("−"), esWhich("−"), esRound("−"), esWhich("−")),
  edw: Q6(ewRound("−"), ewReason("−"), ewRound("−"), ewReason("−"), ewRound("−"), ewReason("−")),
  edc: Q6(ecEst("−", false), ecWhich("−"), ecEst("−", true), ecWhich("−"), ecEst("−", true), ecWhich("−")),
  wp: Q6(wpStart, wpTwo, wpEq, wpCmp, wpTwo, wpEq),
};

// ---- Topic 8 introductions (numbers past 1000, worked in words: never a question's sum, difference or answer) ----
const I = (heading: string, text: string, e: string): IntroPart[] => [{ heading, text }, ex(e)];
const T8I = {
  pr: I("Properties of addition", "Commutative property: change the order of the addends and the sum stays the same. Associative property: change the grouping, shown by parentheses, and the sum stays the same. Identity property: add 0 and the number stays the same. The distributive property is about multiplication. Subtraction has no commutative property: there the order matters.", "2150 and 3400 in either order make the same sum: commutative. Grouping 2150 and 3400 first, or 3400 and 1600 first: associative. 4300 and 0 make 4300: identity."),
  ap: I("Add using properties", "With three or four addends you may change the order and the grouping. Look for two addends whose ones make a ten, or that make a whole hundred, and add them first. Then add the others. The sum stays the same.", "1460, 2175 and 1540: 1460 and 1540 make 3000 first, then 3000 and 2175 make 5175."),
  ce: I("Complete equations with properties", "Both sides of an equation are equal. If the order changed, the missing number is the addend that moved. If the grouping changed, the same three addends are on both sides. If two addends were grouped and added, the missing number is their sum. If a number and the missing number give the same number, the missing number is 0.", "2300 plus a blank equals 1700 plus 2300: the blank is 1700. 1200, 1300 and 1400 grouped as 1200 and a blank: the blank is 2700."),
  eo: I("Even and odd sums", "A number is even when its ones digit is 0, 2, 4, 6 or 8, and odd when it is 1, 3, 5, 7 or 9. Look only at the ones digits. Even and even make even, odd and odd make even, even and odd make odd. With three addends, count the odd ones: 0 or 2 make an even sum, 1 or 3 an odd sum. When an addend grows by 1 each time, the sums take turns: odd, even, odd, even. When it grows by 2, or both grow by 1, the sums stay all even or all odd.", "1357 and 2468: 1357 ends in 7, odd; 2468 ends in 8, even; odd and even make an odd sum."),
  ex: I("Add with expanded form", "Write each number in expanded form: hundreds, tens and ones. Add the hundreds, then the tens, then the ones. The tens part is a number of tens, not a digit: 6 tens and 7 tens are 130. If the ones make 10 or more, they hold a new ten; if the tens make 100 or more, they hold a new hundred. Put the three parts together.", "2468 and 1375: thousands 3000, hundreds 700, tens 130, ones 13. Together they make 3843."),
  nl: I("Add on an open number line", "Put a dot at the first number. Jump by the hundreds, then the tens, then the ones of the number you add. Or jump to the next hundred first, then jump the rest. The jumps together are the number added; the last stop is the sum. To find a missing jump, take the jumps you know from the number added.", "1460 plus 1275: jump 40 to 1500, then 1200 to 2700, then 35 to 2735. The jumps 40, 1200 and 35 make 1275."),
  co: I("Add with compensation", "Change one addend to a nearby ten or hundred that is easy to add. Add, then fix the change: if you added too much, take the extra away; if you added too little, add the rest. Or give and take: what one addend gets, the other gives, and the sum stays the same.", "1998 plus 2345: 2000 and 2345 make 4345; 2000 is 2 too many, so take 2 away: 4343. Give and take: 2000 and 2343 make the same sum."),
  pv: I("Add by place value", "Line up the ones, tens and hundreds. Add the ones first; 10 or more ones make a new ten: write the ones and carry the ten. Add the tens and the new ten; 10 or more tens make a new hundred. Add the hundreds and the new hundred. For a missing digit, work out that place and remember the new ten or hundred.", "1468 and 2375: 8 and 5 ones are 13, write 3 and carry a ten; 6 and 7 tens and the new ten are 14 tens, write 4 and carry a hundred; 4 and 3 hundreds and the new one are 8: 3843."),
  cs: I("Complete addition sentences", "When the sum is missing, add. When an addend is missing, find the part: take the addend you know from the sum, or count on from it to the sum. Check by adding. When both sides have sums, work out the side you know first, then find the missing addend.", "A blank and 1250 make 4000: count on from 1250 to 4000, which is 2750. Check: 2750 and 1250 make 4000."),
  cm: I("Subtract with compensation", "Change the number you take away to a nearby ten or hundred. If you took away too much, add the extra back; if you took away too little, take away the rest. Or change both numbers by the same amount: the difference stays the same.", "5234 minus 1998: take away 2000 to get 3234; that took 2 too many, so add 2 back: 3236. Same change to both: 5236 minus 2000 is also 3236."),
  sb: I("Subtract by place value", "Line up the places and start with the ones. Not enough ones: break a ten into 10 ones. Not enough tens: break a hundred into 10 tens. With a 0 in the tens, break a hundred first, then a ten. Never take the smaller digit from the bigger one. Check: the difference and the number taken away make the first number.", "1503 minus 268: break a hundred into tens, then a ten into ones. 13 ones minus 8 is 5, 9 tens minus 6 is 3, 14 hundreds minus 2 is 12 hundreds: 1235."),
  css: I("Complete subtraction sentences", "When the difference is missing, subtract. When the first number is missing, work back: add the difference and the number taken away. When the number taken away is missing, take the difference from the first number. With two numbers taken away, add both back to the difference.", "A blank minus 1250 is 2400: 2400 and 1250 make 3650. Check: 3650 minus 1250 is 2400."),
  bal: I("Balance subtraction equations", "Both sides of a balanced equation have the same value. In subtraction, if the first number grows, the number taken away must grow by the same amount to keep the difference; if one shrinks, so does the other. If one side has no blank, work it out first, then find the missing number.", "5000 minus 1200 equals 5300 minus a blank: 5300 is 300 more than 5000, so the blank is 300 more than 1200: 1500."),
  rl: I("Rounding on a number line", "To round to the nearest ten, find the two tens the number is between and see which one it is nearer to. To round to the nearest hundred, use the two hundreds the same way. A number exactly halfway between them rounds up.", "1347 is between 1340 and 1350 and nearer to 1350. It is between 1300 and 1400 and nearer to 1300. 1250 is halfway between 1200 and 1300: it rounds up to 1300."),
  rr: I("Rounding", "To the nearest ten, look at the ones digit: 0 to 4 rounds down, 5 to 9 rounds up. To the nearest hundred, look at the tens digit the same way. The numbers that round to a ten go from 5 less than it to 4 more; to a hundred, from 50 less to 49 more.", "1384 rounds to 1380 (ten) and to 1400 (hundred). The numbers from 1375 to 1384 round to 1380; from 1350 to 1449 round to 1400."),
  rt: I("Rounding in a table", "Find the row the question names and read its number. Round it: to the nearest ten look at the ones digit, to the nearest hundred at the tens digit; 5 or more rounds up. To find which rows round to a number, round every row.", "A row of 1462 rounds to 1460 (ten) and to 1500 (hundred); a row of 1449 rounds to 1400 (hundred)."),
  es: I("Estimating sums", "To estimate, round each addend, then add the rounded numbers. Rounding to the nearest hundred gives an easier sum; to the nearest ten, a closer one. If both numbers were rounded down, the exact sum is more than the estimate; if both were rounded up, it is less.", "1462 and 2318: to the nearest hundred, 1500 and 2300 make 3800; to the nearest ten, 1460 and 2320 make 3780."),
  ew: I("Estimating sums in stories", "Find the two numbers in the story. Round each one as the question says, then add. An estimate also checks an answer: an answer close to the estimate is reasonable; an answer far from it is not.", "A shop sold 1462 cups and then 2318 cups: about 1460 and 2320, so about 3780 in all. An answer of 4780 is far from 3780: not reasonable."),
  ec: I("Compatible numbers for sums", "Compatible numbers are nearby numbers that are easy to add, like numbers ending in 00, 25, 50 or 75. Change each number to the nearest of them, then add. The nearest compatible numbers give the closest estimate.", "1262 and 2389: 1262 is nearest to 1250 and 2389 to 2400; 1250 and 2400 make 3650."),
  ed: I("Estimating differences", "To estimate a difference, round both numbers, then subtract the rounded numbers. Round to the nearest hundred for an easy estimate, to the nearest ten for a closer one. The estimate is not the exact difference.", "4462 minus 2318: to the nearest hundred, 4500 minus 2300 is 2200; to the nearest ten, 4460 minus 2320 is 2140."),
  edw: I("Estimating differences in stories", "Find the two numbers in the story: what there was and what was taken, or the two amounts to compare. Round each one, then subtract. An answer close to the estimate is reasonable; an answer far from it is not.", "A shop had 4462 cups and sold 2318: about 4460 minus 2320, so about 2140 are left. An answer of 3140 is far from 2140: not reasonable."),
  edc: I("Compatible numbers for differences", "Change each number to the nearest number ending in 00, 25, 50 or 75, then subtract. The nearest compatible numbers give the closest estimate.", "4262 minus 2389: 4262 is nearest to 4250 and 2389 to 2400; 4250 minus 2400 is 1850."),
  wp: I("Two-step word problems", "Read the story and plan the steps. Got more or got on: add. Gave away, sold, lost or got off: subtract. When the start is missing, work back: undo the change. A letter such as n can stand for the unknown number in an equation. For 'fewer than' or 'more than', find the second amount first, then put both together.", "Tao had 120 cards, got 35 more and gave 40 away: 155 after step 1, 115 after step 2. As an equation: 120 plus 35 minus 40 = n."),
};

export const CHAPTERS: GkChapter[] = [
  C("8.1.1", T8I.pr, T8.pr), C("8.1.2", T8I.ap, T8.ap),
  C("8.2.1", T8I.ce, T8.ce), C("8.2.2", T8I.eo, T8.eo),
  C("8.3.1", T8I.ex, T8.ex), C("8.3.2", T8I.nl, T8.nl), C("8.3.3", T8I.co, T8.co), C("8.3.4", T8I.pv, T8.pv), C("8.3.5", T8I.cs, T8.cs),
  C("8.4.1", T8I.cm, T8.cm), C("8.4.2", T8I.sb, T8.sb), C("8.4.3", T8I.css, T8.css), C("8.4.4", T8I.bal, T8.bal),
  C("8.5.1", T8I.rl, T8.rl), C("8.5.2", T8I.rr, T8.rr), C("8.5.3", T8I.rt, T8.rt),
  C("8.6.1", T8I.es, T8.es), C("8.6.2", T8I.ew, T8.ew), C("8.6.3", T8I.ec, T8.ec),
  C("8.7.1", T8I.ed, T8.ed), C("8.7.2", T8I.edw, T8.edw), C("8.7.3", T8I.edc, T8.edc),
  C("8.8.1", T8I.wp, T8.wp),
];
