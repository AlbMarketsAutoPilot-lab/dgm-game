// Math mode M9, Grade 7 Topic 7
// ==== Topic 7: Probability (Common Core 7.SP.C.5, 7.SP.C.6, 7.SP.C.7a-b, 7.SP.C.8a-c). The grades below ask no probability; they
// give fractions, percents, ratios and frequency tables. Topic 7 builds on them: a probability as a number from 0 to 1, as a fraction,
// a decimal or a percent; theoretical probability of simple events, the event that does not happen, unknown counts; predictions
// for many tries, prizes and money; experimental probability, compared with the theory, put together from two series, and what
// many tries do; probability models from data, fair or not; sample spaces; the outcomes of compound events counted by
// multiplying, by trees and tables; their probabilities; simulations with coins, cubes, spinners, cards and random digits.
// No measurement units, so no Metric and US versions. Pictures: `spin`, `otree`, `ogrid` (new, src/render/art-prob.ts), `fline`,
// `freq`, `rtab`. ====
import { type GkChapter, int, pick, type Rnd, shuffled } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import type { CountPic } from "../../render/art-count";
import { alt, cm, D, form, gcd, I, M, makers, type RC, re, Rn, sg, sq, type TCand, tq, who, X } from "./shared";
import { cap, F, half, isInt, type NC, nu } from "../g6/t05";
import { type Ex, nm, pickQ, Q6, retry, some } from "./t02";

type L = number[];
const abs = Math.abs, sum = (l: L) => l.reduce((a, b) => a + b, 0), seq = (a: number, b: number): L => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const and = (l: (string | number)[], w = "and") => (l.length < 2 ? `${l[0]}` : l.length === 2 ? `${l[0]} ${w} ${l[1]}` : `${l.slice(0, -1).join(", ")}, ${w} ${l[l.length - 1]}`);
const an = (s: string) => `${/^[aeiou]/.test(s) ? "an" : "a"} ${s}`, one = (n: number, s: string) => `${n} ${n === 1 ? s : `${s}s`}`;
/** a probability k/n in simplest form, and with its work: "6/20 = 3/10" */
const fq = (k: number, n: number) => sg(Rn(k, n), "f"), fw = (k: number, n: number) => (gcd(k, n) > 1 && k ? `${k}/${n} = ${fq(k, n)}` : `${k}/${n}`);
const less1 = (q: Question) => [q.answer, ...q.wrong.map((w) => w.option)].every((o) => /^\d+\/\d+$/.test(o));
/** a probability as a fraction: every option lies between 0 and 1 */
const pf = (r: Rnd, l: Level, q: string, v: L, c: [L, string][], why: string, ex?: Ex) => {
  if (v[0] <= 0 || v[0] >= v[1]) return undefined;
  const x = sq(r, l, q, Rn(v[0], v[1]), c.filter(([y]) => y[0] > 0 && y[0] < y[1]).map(([y, t]): RC => [[y[0], y[1]], t]), why, "f", { pos: true, ...(ex ? { ex } : {}) });
  return less1(x) ? x : undefined;
};
/** a percent as the answer, every option under 100% */
const pc = (r: Rnd, l: Level, q: string, v: number, c: NC[], why: string, ex?: Ex) => {
  if (v <= 0 || v >= 100) return undefined;
  const x = nu(r, l, q, v, c.filter(([y]) => y > 0 && y < 100), why, { p: true, ...(ex ? { ex } : {}) });
  return x.wrong.every((w) => parseFloat(w.option) < 100) ? x : undefined;
};
/** a count as the answer: whole numbers only */
const nc = (r: Rnd, l: Level, q: string, v: number, c: NC[], why: string, ex?: Ex) => (isInt(v) && v > 0 ? nu(r, l, q, Math.round(v), c, why, ex ? { ex } : {}) : undefined);

// ---- marbles, spinners, cards and number cubes ----
const COL = ["red", "blue", "green", "yellow"], LET: Record<string, string> = { red: "R", blue: "B", green: "G", yellow: "Y" };
type Bag = { c: string[]; n: L; T: number };
const bag = (r: Rnd, k: number, lo: number, hi: number, ok: (b: Bag) => boolean = () => true): Bag => re(() => { const c = some(r, COL, k), n = c.map(() => int(r, lo, hi)), b = { c, n, T: sum(n) }; return new Set(n).size === k && ok(b) ? b : undefined; });
const marbles = (b: Bag) => `A bag has ${and(b.c.map((x, i) => `${b.n[i]} ${x}`))} marbles.`;
const TAKE = "You take one without looking.";
/** a spinner with n[i] parts of color c[i], the colors mixed */
const parts = (r: Rnd, c: string[], n: L) => shuffled(r, c.flatMap((x, i) => Array.from({ length: n[i] }, () => LET[x])));
const wheel = (...s: string[][]): Ex => ({ pic: { kind: "spin", s } as CountPic });
/** events about a number: their words, the test, near mistakes with the reason */
type Ev = { t: string; f: (x: number) => boolean; w?: [(x: number) => boolean, string] };
const isP = (n: number) => n > 1 && seq(2, n - 1).every((d) => n % d);
const events = (n: number): Ev[] => [
  ...seq(2, n - 2).map((k): Ev => ({ t: `a number greater than ${k}`, f: (x) => x > k, w: [(x) => x >= k, `${k} itself is not greater than ${k}.`] })),
  ...seq(3, n - 1).map((k): Ev => ({ t: `a number less than ${k}`, f: (x) => x < k, w: [(x) => x <= k, `${k} itself is not less than ${k}.`] })),
  ...[2, 3, 4, 5, 6, 7].filter((k) => k * 2 <= n).flatMap((k): Ev[] => Array.from({ length: k < 5 ? 3 : 1 }, () => ({ t: `a multiple of ${k}`, f: (x) => x % k === 0, w: [(x) => k % x === 0, `Those are the factors of ${k}, not its multiples.`] }))),
  ...[0, 1, 2].map((): Ev => ({ t: "a prime number", f: isP, w: [(x) => x === 1 || isP(x), "1 is not a prime number."] })),
];
const hits = (n: number, f: (x: number) => boolean) => seq(1, n).filter(f);
const naming = (l: L) => (l.length > 7 ? `${l.length} numbers, from ${l[0]} to ${l[l.length - 1]}` : `${one(l.length, "number")}: ${l.join(", ")}`);

// ======================= 7.1.1: understanding probability =======================
const EVT = ["it rains tomorrow", "a train is late", "a team wins its next game", "it snows tonight", "a seed grows", "a new lamp is broken", "a call is from a friend", "a bus is full"];
/** a probability of p percent, written as a decimal, a percent or a fraction */
const wr = (r: Rnd, p: number, k = int(r, 0, 2)): string => (k === 0 ? F(p / 100) : k === 1 ? `${p}%` : p % 100 ? fq(p, 100) : F(p / 100));
const WORDS: [string, string][] = [["Impossible", "Impossible fits only a probability of 0."], ["Unlikely", "Unlikely fits a probability near 0, but not 0 itself."], ["As likely as not", "As likely as not fits a probability of one half."], ["Likely", "Likely fits a probability near 1, but not 1 itself."], ["Certain", "Certain fits only a probability of 1."]];
const upA = retry((r, l) => {
  const k = pick(r, [0, 1, 1, 1, 2, 3, 3, 3, 4]), p = [0, int(r, 3, 24), 50, int(r, 76, 97), 100][k], s = wr(r, p), e = pick(r, EVT), y = ["It can never happen.", `${s} is near 0.`, `${s} is exactly in the middle between 0 and 1.`, `${s} is near 1.`, "It happens for sure."][k];
  return pickQ(r, l, form(r, `The probability that ${e} is ${s}. How likely is it?`, `${cap(e)} with a probability of ${s}. Which words fit?`), WORDS[k][0], WORDS.filter((_, i) => i !== k), y);
});
const upB = retry((r, l) => {
  const bad = pick(r, [() => `${F(int(r, 11, 48) / 10)}`, () => `${M}${F(int(r, 1, 9) / 10)}`, () => { const n = int(r, 4, 9), k = n + int(r, 1, 3); return gcd(k, n) === 1 ? `${k}/${n}` : ""; }, () => `${5 * int(r, 21, 50)}%`])();
  const n = int(r, 5, 12), k = int(r, 1, n - 1), good = some(r, [`${fq(k, n)}`, F(int(r, 1, 99) / 100), `${int(r, 1, 99)}%`, pick(r, ["0", "1"]), pick(r, ["0%", "100%"])], 3);
  if (!bad || new Set(good).size < 3) return undefined;
  return pickQ(r, l, form(r, "Which number cannot be a probability?", "One of these is not a probability. Which one?"), bad, good.map((g): TCand => [g, `${g} is a probability: it is not less than 0 and not greater than 1.`]), bad.startsWith(M) ? "A probability is never less than 0." : bad.endsWith("%") ? "A probability is never greater than 1, and 1 is 100%." : "A probability is never greater than 1.");
});
const upC = retry((r, l) => {
  const most = half(r), ps = some(r, [4, 5, 6, 8, 12, 14, 15, 16, 20, 24, 25, 28, 30, 32, 35, 36, 38, 40, 42, 44, 45, 48, 52, 55, 56, 58, 60, 62, 64, 65, 68, 70, 72, 75, 76, 80, 84, 85, 88, 90, 92], 4), s = [...ps].sort((a, b) => (most ? b - a : a - b)), ks = shuffled(r, [0, 1, 2, pick(r, [0, 1, 2])]);
  if (Math.max(...ps) - Math.min(...ps) > 26 || s.some((x, i) => i > 0 && abs(x - s[i - 1]) < 3)) return undefined;
  const nm4 = shuffled(r, ["A", "B", "C", "D"]), T = s.map((p, i) => `Team ${nm4[i]}: ${wr(r, p, ks[i])}`), dec = s.map((p) => F(p / 100));
  return pickQ(r, l, `Four teams have these probabilities to win. ${form(r, `Which team is the ${most ? "most" : "least"} likely to win?`, `Who has the ${most ? "best" : "worst"} chance?`)}`, T[0], T.slice(1).map((t, i): TCand => [t, `As a decimal, that is ${dec[i + 1]}, and ${dec[0]} is ${most ? "more" : "less"}.`]), `Write all of them as decimals: ${dec[0]} is the ${most ? "greatest" : "least"}.`);
});
const upD = retry((r, l) => {
  const n = pick(r, [5, 6, 8, 10]), t = some(r, seq(1, n - 1), 4), m = pick(r, [2, 3, 4, 5]), k = t[0]; if (2 * k === n) return undefined;
  if (!t.includes(n - k)) t[1] = n - k;
  if (new Set(t).size < 4) return undefined;
  const o = [...t].sort((a, b) => a - b), P = (x: number) => `Point ${"ABCD"[o.indexOf(x)]}`, w = pick(r, ["tickets win", "doors have a prize", "seeds grow"]);
  return pickQ(r, l, `${k * m} of ${n * m} ${w}. ${form(r, "Which point shows this?", "Where is the probability?")}`, P(k), t.slice(1).map((x): TCand => [P(x), x === n - k ? "That is the probability that it does not happen." : `This point stands at ${fq(x, n)}.`]), `${k * m}/${n * m} = ${fq(k, n)}, and the line has ${n} equal parts from 0 to 1.`, { pic: { kind: "fline", n, to: 1, pts: o.map((x, i): [number, string] => [x, "ABCD"[i]]) } as CountPic });
});
const upE = retry((r, l) => {
  const e = pick(r, EVT), k = int(r, 0, 2), Q = (s: string) => `The probability that ${e} is ${s}. ${form(r, "What is the probability that this does not happen?", "How great is the probability that it does not happen?")}`;
  if (k === 2) { const n = pick(r, [7, 9, 11, 12, 15, 16, 20, 25]), t = int(r, 2, n - 2); return gcd(t, n) > 1 || 2 * t === n ? undefined : pf(r, l, Q(`${t}/${n}`), [n - t, n], [[[t, n], "That is the probability that it happens."], [[n - t - 1, n], "Subtract again: both together must be 1."], [[n - t + 1, n], "Subtract again: both together must be 1."], [[1, n], "That is only one part of the whole."], [[t, 2 * n], "The two probabilities add to 1. Do not take half."]], `The two probabilities add to 1: 1 ${M} ${t}/${n} = ${n - t}/${n}.`); }
  const p = int(r, 11, 89); if (p % 10 === 0 || p === 50) return undefined;
  const v = 100 - p, c: NC[] = [[p, "That is the probability that it happens."], [v + 10, `Subtract again: ${v + 10} and ${p} are ${v + 10 + p}, not 100.`], [v - 10, `Subtract again: ${v - 10} and ${p} are ${v - 10 + p}, not 100.`], [p / 2, "The two probabilities together are the whole. Do not take half."], [v + 1, `Subtract again: ${v + 1} and ${p} are 101, not 100.`]];
  if (k === 1) return pc(r, l, Q(`${p}%`), v, c.filter(([x]) => isInt(x)), `The two probabilities together are 100%, and 100 ${M} ${p} = ${v}.`);
  const x = nu(r, l, Q(F(p / 100)), v / 100, c.filter(([y]) => isInt(y) && y < 100).map(([y, t]): NC => [y / 100, t.replace(/\d+/g, (z) => F(Number(z) / 100))]), `The two probabilities add to 1: 1 ${M} ${F(p / 100)} = ${F(v / 100)}.`);
  return [x.answer, ...x.wrong.map((w) => w.option)].every((o) => Number(o) < 1) ? x : undefined;
});
const upF1 = retry((r, l) => {
  const b = bag(r, 2, 3, 28, (b) => b.n[1] - b.n[0] >= 4 && b.n[1] !== 2 * b.n[0] && b.T % 2 === 0), [x, y] = b.n, [c, d] = b.c, v = y - x;
  return nc(r, l, `${marbles(b)} ${form(r, `How many ${c} marbles must you add so that ${c} is as likely as ${d}?`, `You add ${c} marbles until ${c} and ${d} are equally likely. How many do you add?`)}`, v, [[y, `There are already ${x} ${c} marbles.`], [x, `That would make ${2 * x} ${c} marbles, not ${y}.`], [v / 2, `Then there are ${F(x + v / 2)} ${c} and still ${y} ${d} marbles.`], [b.T / 2, "Half of all marbles is not the number to add."], [b.T, "That is the number of all marbles."]], `As likely means the same number: ${y} ${M} ${x} = ${v}.`);
});
const upF2 = retry((r, l) => {
  const b = bag(r, 2, 4, 20, (b) => b.n.every((x) => x % 2 === 0) && gcd(b.n[0], b.n[1]) < Math.min(...b.n)), [x, y] = b.n, [c, d] = b.c, k = int(r, 2, Math.min(x, y) - 1), g = pick(r, [1, -1, 0]), p0 = x / b.T;
  const ch: [string, number, number][] = [[`Add ${k} ${c} marbles`, x + k, y], [`Take out ${k} ${d} marbles`, x, y - k], [`Add ${k} ${d} marbles`, x, y + k], [`Take out ${k} ${c} marbles`, x - k, y], [`Add ${x} ${c} and ${y} ${d} marbles`, 2 * x, 2 * y], [`Take out ${x / 2} ${c} and ${y / 2} ${d} marbles`, x / 2, y / 2], [`Add ${k} marbles of each color`, x + k, y + k]];
  const z = ch.map(([t, a, e]) => ({ t, s: Math.sign(Math.round((a / (a + e) - p0) * 1e6)), a, e })), good = z.filter((q) => q.s === g), bad = z.filter((q) => q.s !== g);
  const a = pick(r, good);
  return pickQ(r, l, `${marbles(b)} ${g ? `Which change makes ${c} ${g > 0 ? "more" : "less"} likely?` : `Which change keeps the probability of ${c} the same?`}`, a.t, bad.map((q): TCand => [q.t, `Then ${q.a} of ${q.a + q.e} marbles are ${c}. That makes ${c} ${q.s > 0 ? "more likely" : q.s < 0 ? "less likely" : "exactly as likely as before"}.`]), `Before, ${x} of ${b.T} marbles are ${c}. Then it is ${a.a} of ${a.a + a.e}.`);
});

// ======================= 7.2.1: probability of simple events =======================
const seA = retry((r, l) => {
  const b = bag(r, 3, 4, 15), [x, y, z] = b.n, c = b.c[0];
  return pf(r, l, `${marbles(b)} ${TAKE} ${form(r, `What is the probability of ${c}?`, `How great is the probability that it is ${c}?`)}`, [x, b.T], [[[x, y + z], `Divide by all ${b.T} marbles, not by the others.`], [[y, b.T], `That is the probability of ${b.c[1]}.`], [[z, b.T], `That is the probability of ${b.c[2]}.`], [[1, 3], "There are 3 colors, but not the same number of each."], [[y + z, b.T], `That is the probability that it is not ${c}.`], [[1, b.T], `There are ${x} ${c} marbles, not only one.`]], `${x} of ${b.T} marbles are ${c}, so it is ${fw(x, b.T)}.`);
});
/** the slips of k good outcomes of n */
const slipK = (k: number, n: number, e: Ev): [L, string][] => [[[n - k, n], "That is the probability that it does not happen."], [[1, n], "That is the probability of a single number."], [[k, n - k], `Divide by all ${n} numbers, not only by the others.`], ...(e.w ? [[[hits(n, e.w[0]).length, n], e.w[1]] as [L, string]] : [])];
const seB = retry((r, l) => {
  const n = pick(r, [8, 9, 10, 12]), e = pick(r, events(n)), h = hits(n, e.f), k = h.length; if (k < 2 || k > n - 2) return undefined;
  return pf(r, l, form(r, `What is the probability of ${e.t}?`, `How likely is ${e.t}? Give the probability.`), [k, n], slipK(k, n, e), `${n} equal parts, and ${naming(h)}. So it is ${fw(k, n)}.`, wheel(seq(1, n).map(String)));
});
const seC = retry((r, l) => {
  const n = int(r, 15, 50), e = pick(r, events(n).filter((e) => /multiple|prime/.test(e.t))), h = hits(n, e.f), k = n - h.length; if (h.length > 12) return undefined;
  return pf(r, l, `Cards show the whole numbers from 1 to ${n}. One is picked by chance. ${form(r, `What is the probability that it is not ${e.t}?`, `How great is the probability that the number is not ${e.t}?`)}`, [k, n], [[[h.length, n], `That is the probability of ${e.t}.`], [[1, n], "That is the probability of a single card."], [[k + 1, n], `Count again: ${h.length} cards show ${e.t}.`], [[k - 1, n], `Count again: ${h.length} cards show ${e.t}.`], [[h.length, k], `Divide by all ${n} cards.`]], `${h.length} of the ${n} numbers fit “${e.t}”: ${h.join(", ")}. The other ${k} do not: ${fw(k, n)}.`);
});
const WRD = ["STATISTICS", "TENNESSEE", "MISSISSIPPI", "BASKETBALL", "COMMITTEE", "BANANAS", "ALABAMA", "BOOKKEEPER", "PINEAPPLE", "ENGINEER", "PARALLELOGRAM", "KANGAROO", "ADDRESSES", "MASSACHUSETTS"];
const seD = retry((r, l) => {
  const w = pick(r, WRD), n = w.length, ds = [...new Set(w)], c = pick(r, ds), k = [...w].filter((x) => x === c).length, vo = r() < 0.35, vs = [...w].filter((x) => "AEIOU".includes(x)).length, t = vo ? "a vowel (A, E, I, O, U)" : `the letter ${c}`, v = vo ? vs : k; if (v < 2 || v > n - 2) return undefined;
  const dv = vo ? ds.filter((x) => "AEIOU".includes(x)).length : 1;
  return pf(r, l, `Each letter of the word ${w} is on a card. One card is picked by chance. ${form(r, `What is the probability of ${t}?`, `How great is the probability of ${t}?`)}`, [v, n], [[[dv, ds.length], `Count every card. The same letter is on more than one of the ${n} cards.`], [[v, 26], "Divide by the number of cards, not by the letters of the alphabet."], [[dv, n], "The same letter is on more than one card. Count each of them."], [[n - v, n], "That is the probability of the other letters."], [[v, ds.length], `There are ${n} cards, not only ${ds.length}.`], [[v, n - v], `Divide by all ${n} cards.`]], `${v} of the ${n} cards show ${vo ? "a vowel" : `the letter ${c}`}: ${fw(v, n)}.`);
});
const seE1 = retry((r, l) => {
  const [a, b, c] = some(r, COL, 3), [p, q] = [pick(r, [[1, 3], [1, 4], [2, 5], [3, 8], [1, 6], [3, 10], [2, 7], [2, 9]]), pick(r, [[1, 3], [1, 4], [1, 5], [3, 8], [5, 12], [3, 10], [2, 7], [4, 9]])], n = (p[1] * q[1]) / gcd(p[1], q[1]), x = (p[0] * n) / p[1], y = (q[0] * n) / q[1], v = n - x - y; if (p[1] === q[1] || v <= 0) return undefined;
  return pf(r, l, `In a bag of ${a}, ${b}, and ${c} marbles, the probability of ${a} is ${p.join("/")} and of ${b} ${q.join("/")}. ${form(r, `What is the probability of ${c}?`, `How likely is ${c}? Give the probability.`)}`, [v, n], [[[x + y, n], `That is the probability of ${a} or ${b}.`], [[p[0] + q[0], p[1] + q[1]], "Do not add the numerators and the denominators. Find a common denominator."], [[p[1] + q[1] - p[0] - q[0], p[1] + q[1]], "Find a common denominator before you add."], [[1, 3], "The three colors do not have the same probability."], [[n - x, n], `The probability of ${b} must be subtracted, too.`], [[n - y, n], `The probability of ${a} must be subtracted, too.`]], `All three add to 1: ${p.join("/")} + ${q.join("/")} = ${fq(x + y, n)}, and 1 ${M} ${fq(x + y, n)} = ${fq(v, n)}.`);
});
const seE2 = retry((r, l) => {
  const [a, b, c] = some(r, COL, 3), p = int(r, 8, 55), q = pick(r, [5, 10, 15, 20, 25, 30, 35, 40, 45]), v = 100 - p - q; if (v < 6 || v === p || v === q) return undefined;
  return pc(r, l, `In a bag of ${a}, ${b}, and ${c} marbles, the probability of ${a} is ${p}% and of ${b} ${fq(q, 100)}. ${form(r, `What is the probability of ${c}?`, `How many percent is the probability of ${c}?`)}`, v, [[p + q, `That is the probability of ${a} or ${b}.`], [100 - p, `The probability of ${b} must be subtracted, too.`], [100 - q, `The probability of ${a} must be subtracted, too.`], [v + 10, "The three probabilities must add to 100%."], [v - 10, "The three probabilities must add to 100%."]], `${fq(q, 100)} is ${q}%. All three add to 100%: 100 ${M} ${p} ${M} ${q} = ${v}.`);
});
const seF1 = retry((r, l) => {
  const q = pick(r, [5, 7, 8, 9, 10, 12]), p = int(r, 2, q - 2), k = int(r, 3, 9), N = q * k, x = p * k, y = N - x, [c, d] = some(r, COL, 2); if (gcd(p, q) > 1 || 2 * p === q) return undefined;
  return nc(r, l, `A bag has ${y} ${d} marbles, and the rest are ${c}. The probability of ${c} is ${p}/${q}. ${form(r, `How many ${c} marbles are in the bag?`, `How many marbles are ${c}?`)}`, x, [[N, "That is the number of all marbles."], [(y * p) / q, `${p}/${q} is a part of all marbles, not of the ${y} ${d} ones.`], [y - p, "Do not subtract. Think of equal parts."], [p * (k + 1), `The ${d} marbles are ${q - p} equal parts. Find one part first.`], [p * (k - 1), `The ${d} marbles are ${q - p} equal parts. Find one part first.`], [p, `That is right only for a bag of ${q} marbles.`], [y, `Those are the ${d} marbles.`]], `The ${y} ${d} marbles are ${q - p}/${q} of all. One part is ${y} ${D} ${q - p} = ${k}, so ${p} ${X} ${k} = ${x}.`);
});
const seF2 = retry((r, l) => {
  const b = bag(r, 2, 6, 24), [x, y] = b.n, [c, d] = b.c, k = int(r, 3, 12), T = b.T + k; if (gcd(x + k, T) < 2) return undefined;
  return pf(r, l, `${marbles(b)} Then ${k} more ${c} marbles are put in. ${form(r, `What is the probability of ${c} now?`, `How great is the probability of ${c} now?`)}`, [x + k, T], [[[x, b.T], `That was before the ${k} marbles came.`], [[x + k, b.T], `The ${k} new marbles belong to all marbles, too.`], [[x, T], `The ${k} new marbles are ${c}, too.`], [[y, T], `That is the probability of ${d} now.`], [[x + k, y], `Divide by all ${T} marbles.`]], `Now ${x} + ${k} = ${x + k} of ${b.T} + ${k} = ${T} marbles are ${c}: ${fw(x + k, T)}.`);
});

// ======================= 7.2.2: predictions with theoretical probability =======================
const CUBE = "A number cube has the faces 1 to 6.";
const cubeE = (r: Rnd): Ev => pick(r, [...events(6).filter((e) => !/^a multiple of [45]/.test(e.t)), ...seq(1, 6).map((k): Ev => ({ t: `a ${k}`, f: (x) => x === k }))]);
const ptA = retry((r, l) => {
  const e = cubeE(r), h = hits(6, e.f), k = h.length, N = 6 * int(r, 8, 60), v = (N * k) / 6; if (k > 4) return undefined;
  return nc(r, l, `${CUBE} You roll it ${N} times. ${form(r, `About how many times do you expect ${e.t}?`, `How often do you expect ${e.t}?`)}`, v, [[N / 6, `That is for one face. Here ${one(k, "face")} fit.`], [N - v, "That is how often it does not happen."], ...(e.w ? [[(N * hits(6, e.w[0]).length) / 6, e.w[1]] as NC] : []), [N / k, `Do not divide by ${k}. Multiply by the probability.`], [N / 2, "Not half of the faces fit."], [v * 2, "That is twice too much."], [v / 2, "That is only half of it."]], `${k} of 6 faces fit: ${naming(h).replace(/^\d+ numbers?: /, "")}. ${k}/6 ${X} ${N} = ${v}.`);
});
/** a spinner with 2 to 4 colors in n parts, color 0 in k of them */
const spinner = (r: Rnd, ns: L, ok: (k: number, n: number) => boolean = () => true) => re(() => { const n = pick(r, ns), c = some(r, COL, pick(r, [2, 3, 3])), k = c.map(() => int(r, 1, n - 2)); return sum(k) === n && ok(k[0], n) && 2 * k[0] !== n ? { n, c, k, s: parts(r, c, k) } : undefined; });
const ptB = retry((r, l) => {
  const { n, c, k, s } = spinner(r, [5, 6, 8, 10, 12], (a) => a > 1), N = n * int(r, 8, 50), v = (N * k[0]) / n;
  return nc(r, l, form(r, `About how many of ${N} spins will land on ${c[0]}?`, `You spin ${N} times. How often do you expect ${c[0]}?`), v, [[N / c.length, `The ${c.length} colors do not have the same number of parts.`], [N / n, `That is for one part. ${cap(c[0])} has ${k[0]} parts.`], [N - v, `Those are the spins that do not land on ${c[0]}.`], [(N * k[1]) / n, `That is for ${c[1]}.`], [N / k[0], "Multiply by the probability. Do not divide by the number of parts."]], `${k[0]} of ${n} equal parts are ${c[0]}: ${k[0]}/${n} ${X} ${N} = ${v}.`, wheel(s));
});
const ptC = retry((r, l) => {
  const b = bag(r, 3, 2, 14, (b) => b.n[0] > b.n[1] + 1 && [20, 24, 25, 30, 40].includes(b.T)), N = b.T * int(r, 4, 25), [x, y] = b.n, v = ((x - y) * N) / b.T;
  return nc(r, l, `${marbles(b)} You take one ${N} times and always put it back. ${form(r, `How many more ${b.c[0]} than ${b.c[1]} marbles do you expect?`, `About how many more times is it ${b.c[0]} than ${b.c[1]}?`)}`, v, [[(x * N) / b.T, `That is how often it is ${b.c[0]}.`], [(y * N) / b.T, `That is how often it is ${b.c[1]}.`], [x - y, `That is for ${b.T} tries.`], [((x + y) * N) / b.T, "That adds the two. Subtract them."], [((x - b.n[2]) * N) / b.T, `That compares ${b.c[0]} with ${b.c[2]}.`], [v * 2, "That is twice too much."]].filter(([z]) => z !== v) as NC[], `${cap(b.c[0])}: ${x}/${b.T} ${X} ${N} = ${(x * N) / b.T}. ${cap(b.c[1])}: ${y}/${b.T} ${X} ${N} = ${(y * N) / b.T}. ${(x * N) / b.T} ${M} ${(y * N) / b.T} = ${v}.`);
});
const ptD = retry((r, l) => {
  const n = pick(r, [6, 8, 9, 12, 15, 20]), k = int(r, 1, 3), g = int(r, 3, 12), m = int(r, 12, 60), N = n * m, w = k * m, v = w * g; if (gcd(k, n) > 1) return undefined;
  return nm(r, l, `${k} of every ${n} tickets ${k === 1 ? "wins" : "win"} a prize that costs $${g}. ${cm(N)} tickets are sold. ${form(r, "About how much do all the prizes cost?", "How much money do you expect to pay for the prizes?")}`, v, [[N * g, "Not every ticket wins."], [m * g * (k === 1 ? 2 : 1), k === 1 ? "That is for twice as many prizes." : `That is for 1 of every ${n} tickets.`], [w, "That is the number of prizes, not their cost."], [(N - w) * g, "That counts the tickets that do not win."], [N * k * g / n / 2, "That is only half of the cost."], [v + g * 10, "That is for 10 prizes too many."], [v - g * 10, "That is for 10 prizes too few."]], `${k}/${n} ${X} ${cm(N)} = ${w} prizes, and ${w} ${X} ${g} = ${cm(v)}.`);
});
const ptE = retry((r, l) => {
  const { n, c, k } = spinner(r, [5, 7, 8, 9, 10, 12], (a, n) => a > 1 && gcd(a, n) === 1), m = int(r, 6, 40), v = n * m, w = k[0] * m;
  return nc(r, l, `${k[0]} of the ${n} equal parts of a spinner are ${c[0]}. ${form(r, `How many spins do you need to expect ${c[0]} about ${w} times?`, `After how many spins do you expect ${c[0]} about ${w} times?`)}`, v, [[(w * k[0]) / n, `That is how often ${c[0]} comes in ${w} spins.`], [w * n, `That is right only if one part is ${c[0]}.`], [w * k[0], `Do not multiply by ${k[0]}. Think of one part first.`], [v - w, `Those are the spins that do not land on ${c[0]}.`], [w + n, "Do not add. Think of equal parts."], [v + n, `In ${v + n} spins you expect it ${w + k[0]} times.`], [v - n, `In ${v - n} spins you expect it ${w - k[0]} times.`]], `${k[0]}/${n} of the spins are ${w}. ${w} ${D} ${k[0]} = ${m}, and ${m} ${X} ${n} = ${v}.`);
});
const ptF = retry((r, l) => {
  const n = pick(r, [4, 5, 6, 8, 10]), c = int(r, 2, 4), g = int(r, 5, 18), m = int(r, 10, 40), N = n * m, v = N * c - m * g, t = pick(r, ["At a school fair, a game", "At a town party, a game", "On a sports day, a game"]); if (v < 40 || g <= c) return undefined;
  return nm(r, l, `${t} costs $${c}. The probability to win is 1/${n}, and a winner gets $${g}. ${N} people play. ${form(r, "About how much money is left for the organizers?", "How much do you expect the organizers to keep?")}`, v, [[N * c, "The prizes are not paid yet."], [m * g, "That is the money for the prizes."], [N * c + m * g, "The prizes cost money. Subtract them."], [abs(N * c - g), `That is for only one winner. Expect ${m} winners.`], [(N - m) * c, `Each of the ${m} winners gets $${g}, not only $${c}.`], [v + 2 * g, "That is for 2 winners too few."], [v - 2 * g, "That is for 2 winners too many."]].filter(([x]) => (x as number) > 0) as NC[], `They take in ${N} ${X} ${c} = ${cm(N * c)} dollars. Expect ${N} ${D} ${n} = ${m} winners, ${m} ${X} ${g} = ${m * g} dollars. ${cm(N * c)} ${M} ${m * g} = ${cm(v)}.`);
});

// ======================= 7.3.1: experimental probability =======================
/** things, what some of them do, one thing, what it does, after "will", what the others do */
type Tr = { n: string; v: string; s: string; vs: string; w: string; no: string };
const TR: Tr[] = [
  { n: "free throws", v: "go in", s: "free throw", vs: "goes in", w: "go in", no: "miss" }, { n: "seeds", v: "grow", s: "seed", vs: "grows", w: "grow", no: "do not grow" }, { n: "buses", v: "are late", s: "bus", vs: "is late", w: "be late", no: "are on time" },
  { n: "penalty kicks", v: "are stopped", s: "penalty kick", vs: "is stopped", w: "be stopped", no: "are not stopped" }, { n: "paper cups", v: "land on the side", s: "paper cup", vs: "lands on the side", w: "land on the side", no: "do not land on the side" }, { n: "emails", v: "are spam", s: "email", vs: "is spam", w: "be spam", no: "are not spam" },
  { n: "darts", v: "hit the center", s: "dart", vs: "hits the center", w: "hit the center", no: "do not hit the center" }, { n: "visitors", v: "buy a snack", s: "visitor", vs: "buys a snack", w: "buy a snack", no: "buy no snack" },
];
const PCT = [4, 5, 8, 10, 12, 14, 15, 16, 18, 20, 22, 24, 25, 28, 30, 32, 34, 35, 36, 38, 40, 42, 44, 45, 46, 48, 52, 54, 55, 56, 58, 60, 62, 64, 65, 66, 68, 70, 72, 74, 75, 76, 78, 80, 82, 84, 85, 86, 88, 90];
const epA = retry((r, l) => {
  const t = pick(r, TR), N = pick(r, [20, 25, 40, 50, 60, 75, 80, 125, 150, 200, 250]), p = pick(r, PCT), k = (N * p) / 100; if (!isInt(k) || k < 3) return undefined;
  return pc(r, l, `Of ${N} ${t.n}, ${k} ${t.v}. ${form(r, `What is the experimental probability that ${an(t.s)} ${t.vs}?`, `Use this to find the experimental probability that ${an(t.s)} ${t.vs}.`)}`, p, [[100 - p, `That is the part of the ${t.n} that ${t.no}.`], [k, `That is a count. Divide it by ${N}.`], [N - k, `Those are the ${t.n} that ${t.no}.`], [Math.round((100 * k) / (N - k)), `Divide by all ${N} ${t.n}, not only by the others.`], [p / 2, "That is only half of it."], [2 * p, "That is twice too much."], [50, "Two results are possible, but they are not equally likely."]], `${k} ${D} ${N} = ${F(p / 100)}, and that is ${p}%.`);
});
/** what 4 colors did in T spins */
const data = (r: Rnd, Ts: L, k = 4, ok: (b: Bag) => boolean = () => true): Bag => { return re(() => { const T = pick(r, Ts), c = some(r, COL, k), n = c.slice(1).map(() => int(r, 3, Math.floor(T / 2))); n.push(T - sum(n)); const b = { c, n: shuffled(r, n), T }; return Math.min(...n) >= 3 && new Set(n).size === k && ok(b) ? b : undefined; }); };
const tab = (h: [string, string], rows: [string, number][]): Ex => ({ pic: { kind: "freq", head: h, rows } as CountPic });
const colorTab = (b: Bag, h = "Spins") => tab(["Color", h], b.c.map((c, i): [string, number] => [cap(c), b.n[i]]));
const epB = retry((r, l) => {
  const b = data(r, [30, 40, 50, 60, 80]), i = int(r, 0, 3), k = b.n[i], c = b.c[i];
  return pf(r, l, form(r, `What is the experimental probability of ${c}?`, `Find the experimental probability of ${c} from the table.`), [k, b.T], [[[1, 4], "That is right only if all 4 colors are equally likely. Use the results."], [[b.T - k, b.T], `That is the probability that it is not ${c}.`], [[k, b.T - k], `Divide by all ${b.T} spins, not only by the others.`], [[k, 100], `There were ${b.T} spins, not 100.`], [[b.n[(i + 1) % 4], b.T], `That is for ${b.c[(i + 1) % 4]}.`]], `All spins: ${b.n.join(" + ")} = ${b.T}. ${cap(c)}: ${fw(k, b.T)}.`, colorTab(b));
});
const epC = retry((r, l) => {
  const n = pick(r, [4, 5, 6, 8]), N = n * pick(r, [5, 6, 8, 10, 12, 15, 20]), e = N / n, d = int(r, 2, Math.max(3, Math.round(e * 0.7))), up = half(r), k = up ? e + d : e - d, c = pick(r, COL); if (k < 2 || N > 160 || gcd(d, N) < 2) return undefined;
  return pf(r, l, `One of ${n} equal parts of a spinner is ${c}. In ${N} spins it lands on ${c} ${k} times. ${form(r, `By how much is the experimental probability ${up ? "greater" : "less"} than the theoretical one?`, `How much ${up ? "greater" : "less"} than the theoretical probability is the experimental one?`)}`, [d, N], [[[k, N], "That is the experimental probability."], [[1, n], "That is the theoretical probability."], [[k + e, N], "That adds the two probabilities. Subtract them."], [[d, e], `Divide by the ${N} spins.`], [[d, n], `Divide by the ${N} spins, not by the ${n} parts.`]], `In theory it is 1/${n} = ${e}/${N}. The experiment gives ${k}/${N}. ${up ? `${k}/${N} ${M} ${e}/${N}` : `${e}/${N} ${M} ${k}/${N}`} = ${fq(d, N)}.`);
});
const epD = retry((r, l) => {
  const t = pick(r, TR), [n1, n2] = [pick(r, [20, 25, 40, 50, 60, 80]), pick(r, [20, 25, 40, 50, 60, 80, 100, 120])], k1 = int(r, 3, n1 - 3), k2 = int(r, 3, n2 - 3), N = n1 + n2, p = (100 * (k1 + k2)) / N, m = (50 * k1) / n1 + (50 * k2) / n2; if (n1 === n2 || !isInt(p) || !isInt(m) || abs(m - p) < 2 || p < 5) return undefined;
  return pc(r, l, `On Monday, ${k1} of ${n1} ${t.n} ${t.v}. On Tuesday, ${k2} of ${n2} ${t.v}. ${form(r, "What is the experimental probability for both days together?", "Put both days together. What is the experimental probability?")}`, p, [[m, "The two days do not have the same number of tries. Add the counts first."], [(100 * k1) / n1, "That is only for Monday."], [(100 * k2) / n2, "That is only for Tuesday."], [100 - p, `That is the part of the ${t.n} that ${t.no}.`], [(100 * k1) / n1 + (100 * k2) / n2, "Do not add the two percents."]], `Together, ${k1} + ${k2} = ${k1 + k2} of ${n1} + ${n2} = ${N}. ${k1 + k2} ${D} ${N} = ${F(p / 100)}, and that is ${p}%.`);
});
const epE = retry((r, l) => {
  const N = pick(r, [10, 20, 25, 30, 40, 50]), k = Math.round(N * pick(r, [0.65, 0.7, 0.75, 0.8, 0.3, 0.35, 0.25])), h = half(r), a = h ? "heads" : "tails", b = h ? "tails" : "heads", B = 100 * pick(r, [10, 20, 30, 50, 80]), hi = k > N / 2;
  return pickQ(r, l, `A fair coin lands on ${a} ${k} times in ${N} flips. Then it is flipped ${cm(B)} more times. ${form(r, "What do you expect?", "Which sentence is the best prediction?")}`, "The part of " + a + " gets close to 1/2", [
    [`The part of ${a} stays at ${k} of ${N}`, `${N} flips are few. The coin is fair, so the part moves toward one half.`], [`${cap(hi ? b : a)} must now come more often than ${hi ? a : b}`, "A coin has no memory. Each flip has the same probability as before."], [`${cap(a)} comes exactly ${cm(B / 2)} times`, "Chance almost never gives exactly half. Expect about half."], [`${cap(hi ? a : b)} is now more likely, because it came more often`, "A coin has no memory. Each flip has the same probability as before."],
  ], "With many tries, the experimental probability comes close to the theoretical one.");
});
const epF = retry((r, l) => {
  const N = pick(r, [20, 25, 30, 40, 50, 60, 80]), p = pick(r, PCT), k = (N * p) / 100, m = pick(r, [5, 10, 15, 20]), x = int(r, 0, m), T = N + m, v = (100 * (k + x)) / T, n = who(r); if (!isInt(k) || !isInt(v) || p < 30 || p > 80 || v === p || (x !== m && x < m / 2)) return undefined;
  return pc(r, l, `After ${N} shots, the experimental probability that ${n} scores is ${p}%. ${n} scores ${x === m ? `with all of the next ${m} shots` : `with ${x} of the next ${m} shots`}. ${form(r, "What is the experimental probability now?", "How great is the experimental probability after all shots?")}`, v, [[p, "The new shots change the result."], [(100 * (k + x)) / N, `There are ${T} shots now.`], [(100 * k) / T, "The new goals are missing."], [(100 * x) / m, "That is only for the new shots."], [(p + (100 * x) / m) / 2, `The ${N} old shots count more than the ${m} new ones. Add the counts first.`], [p + x, "Do not add goals to a percent."], [v + 5, "Find the goals before, add the new ones, and divide by all shots."], [v - 5, "Find the goals before, add the new ones, and divide by all shots."]].filter(([z]) => isInt(z as number)) as NC[], `Before: ${F(p / 100)} ${X} ${N} = ${k} goals. Now it is ${k} + ${x} = ${k + x} goals in ${N} + ${m} = ${T} shots. ${k + x} ${D} ${T} = ${F(v / 100)}, and that is ${v}%.`);
});

// ======================= 7.3.2: predictions with experimental probability =======================
const pxA = retry((r, l) => {
  const t = pick(r, TR), N = pick(r, [15, 20, 25, 30, 40, 50, 60, 80]), k = int(r, 3, N - 3), B = 10 * int(r, 12, 90), v = (k * B) / N; if (!isInt(v) || 2 * k === N || B % N === 0 && B / N < 3) return undefined;
  return nc(r, l, `Of ${N} ${t.n}, ${k} ${t.v}. ${form(r, `About how many of the next ${B} ${t.n} will ${t.w}?`, `How many of the next ${B} do you expect to ${t.w}?`)}`, v, [[B - v, `That is how many will not ${t.w}.`], [B - (N - k), `Do not subtract. Take ${k}/${N} of ${B}.`], [(B * k) / (N - k), `Divide by all ${N} ${t.n}.`], [B / 2, `The results are not half and half.`], [k * 10, `${B} is not 10 times ${N}.`], [B / k, "Multiply by the probability. Do not divide."]].filter(([x]) => x !== v) as NC[], `The experimental probability is ${fw(k, N)}. ${fq(k, N)} ${X} ${B} = ${v}.`);
});
const pxB = retry((r, l) => {
  const b = data(r, [40, 50, 60, 80]), i = int(r, 0, 3), k = b.n[i], c = b.c[i], B = 20 * int(r, 6, 60), v = (k * B) / b.T; if (!isInt(v) || B % 100 && r() < 0.5) return undefined;
  return nc(r, l, form(r, `About how many of the next ${B} spins will be ${c}?`, `How many times will ${c} come in ${B} more spins?`), v, [[B / 4, "The 4 colors did not come equally often. Use the results."], [B - v, `Those are the spins that are not ${c}.`], [k, `That is for ${b.T} spins.`], [(b.n[(i + 1) % 4] * B) / b.T, `That is for ${b.c[(i + 1) % 4]}.`], [(k * B) / 100, `There were ${b.T} spins, not 100.`], [(b.n[(i + 2) % 4] * B) / b.T, `That is for ${b.c[(i + 2) % 4]}.`]].filter(([x]) => x !== v) as NC[], `All spins: ${b.T}. ${cap(c)}: ${fw(k, b.T)}, and ${fq(k, b.T)} ${X} ${cm(B)} = ${v}.`, colorTab(b));
});
const pxC = retry((r, l) => {
  const t = pick(r, TR), q = pick(r, [4, 5, 7, 8, 9, 10]), p = int(r, 2, q - 1), a = int(r, 3, 9), m = int(r, 11, 45), N = q * a, k = p * a, w = p * m, v = q * m; if (gcd(p, q) > 1 || m % a === 0) return undefined;
  return nc(r, l, `Of ${N} ${t.n}, ${k} ${t.v}. ${form(r, `How many ${t.n} do you need until about ${w} ${t.v}?`, `After how many ${t.n} do you expect that about ${w} ${t.v}?`)}`, v, [[(w * p) / q, `That is how many of ${w} ${t.n} ${t.v}.`], [w + N - k, "Do not add the difference. Use the probability."], [v - w, `Those are the ${t.n} that ${t.no}.`], [v + N, `Of ${v + N} ${t.n}, about ${w + k} ${t.v}.`], [v - N, `Of ${v - N} ${t.n}, about ${w - k} ${t.v}.`], [w * p, `Do not multiply by ${p}. Find one part first.`]], `The experimental probability is ${fw(k, N)}. ${w} is ${p} of ${q} equal parts: ${w} ${D} ${p} = ${m}, and ${m} ${X} ${q} = ${v}.`);
});
/** made things: the bad ones and the good ones */
const MADE: [string, string, string][] = [["batteries", "fail", "work"], ["light bulbs", "are broken", "work"], ["bottles", "leak", "do not leak"], ["phone screens", "have a scratch", "have no scratch"], ["zippers", "jam", "do not jam"], ["balloons", "burst", "do not burst"]];
const pxD = retry((r, l) => {
  const [n, bad, good] = pick(r, MADE), N = pick(r, [80, 120, 125, 150, 200, 250, 300, 400]), k = int(r, 3, 24), B = 500 * int(r, 3, 20), x = (k * B) / N, v = B - x; if (!isInt(x)) return undefined;
  return nc(r, l, `In a test of ${N} ${n}, ${k} ${bad}. ${form(r, `About how many of ${cm(B)} ${n} ${good}?`, `A shop gets ${cm(B)} of these ${n}. About how many ${good}?`)}`, v, [[x, `That is how many ${bad}.`], [B - k, `That subtracts only the ${k} from the test.`], [B - N, "Do not subtract the number of the test."], [N - k, "That is for the test only."], [B - 2 * x, `That takes away twice as many as expected.`], [B - x / 2, "That takes away only half as many as expected."], [B + x, "Subtract, do not add."]], `In the test, ${fw(k, N)} ${bad}, and ${fq(k, N)} ${X} ${cm(B)} = ${cm(x)}. ${cm(B)} ${M} ${cm(x)} = ${cm(v)}.`);
});
const pxE = retry((r, l) => {
  const n = pick(r, [4, 5, 6, 8, 10]), N = n * pick(r, [10, 12, 15, 20, 25]), e = N / n, d = int(r, 3, Math.round(e * 0.8)), k = e + d, B = N * int(r, 2, 8), v = (d * B) / N, c = pick(r, COL); if (B < 200 || B > 1500) return undefined;
  return nc(r, l, `One of ${n} equal parts of a spinner is ${c}. In ${N} spins, ${c} came ${k} times. Now predict ${cm(B)} spins both ways. ${form(r, `How many more times ${c} does the experiment predict than the theory?`, "By how much is the prediction from the experiment greater than from the theory?")}`, v, [[(k * B) / N, "That is the prediction from the experiment."], [B / n, "That is the prediction from the theory."], [d, `That is the difference for ${N} spins.`], [(k * B) / N + B / n, "That adds the two predictions. Subtract them."], [v * 2, "That is twice too much."], [v / 2, "That is only half of it."], [v + N / n, "Find both predictions first, then subtract."]], `Experiment: ${k}/${N} ${X} ${cm(B)} = ${(k * B) / N}. Theory: 1/${n} ${X} ${cm(B)} = ${B / n}. ${(k * B) / N} ${M} ${B / n} = ${v}.`);
});
const PAY: [string, string, string, string][] = [["riders", "a day pass", "a single ticket", "All of them pay for one of the two."], ["guests", "a pizza", "a sandwich", ""], ["visitors", "a guided tour", "a normal ticket", ""], ["customers", "a large juice", "a small juice", ""], ["fans", "a seat", "a standing place", ""]];
const pxF = retry((r, l) => {
  const [n, a, b] = pick(r, PAY), N = pick(r, [40, 50, 60, 80]), k = int(r, 8, N - 8), x = int(r, 6, 14), y = int(r, 2, 5), B = N * int(r, 3, 12), p = (k * B) / N, v = p * x + (B - p) * y; if (2 * k === N) return undefined;
  return nm(r, l, `Of ${N} ${n}, ${k} buy ${a} for $${x}, and the others buy ${b} for $${y}. ${form(r, `About how much will the next ${B} ${n} pay?`, `How much money do you expect from the next ${B} ${n}?`)}`, v, [[p * x, `The ${n} who buy ${b} are missing.`], [(B - p) * y, `The ${n} who buy ${a} are missing.`], [p * y + (B - p) * x, "The two prices are switched."], [(B * (x + y)) / 2, "The two groups are not equally large."], [B * x, `Not all of them buy ${a}.`], [B * y, `Not all of them buy ${b}.`], [k * x + (N - k) * y, `That is for the first ${N} ${n}.`], [k * x + (B - k) * y, `Of ${B} ${n}, expect more than ${k} to buy ${a}.`]], `${k}/${N} ${X} ${B} = ${p} buy ${a}, and ${B} ${M} ${p} = ${B - p} do not. ${p} ${X} ${x} + ${B - p} ${X} ${y} = ${cm(v)}.`);
});

// ======================= 7.4.1: collected data, probabilities and predictions =======================
const CNT: [string, string, string][] = [["Pets", "Students", "pets"], ["Books", "Readers", "books"], ["Goals", "Games", "goals"], ["Calls", "Days", "calls"], ["Trips", "Families", "trips"]];
const cdA = retry((r, l) => {
  const [h1, h2, w] = pick(r, CNT), T = pick(r, [30, 40, 50, 60]), n4 = Array.from({ length: 4 }, () => int(r, 2, 20)), n = shuffled(r, [...n4, T - sum(n4)]); if (Math.min(...n) < 2 || Math.max(...n) > 20) return undefined;
  const up = half(r), i = up ? int(r, 1, 3) : int(r, 2, 4), at = (a: number, b: number) => sum(n.slice(a, b)), v = up ? at(i, 5) : at(0, i), k = up ? at(i + 1, 5) : at(0, i + 1), u = one(i, w.slice(0, -1));
  return pf(r, l, up ? form(r, `What is the probability of ${i} or more ${w}?`, `How great is the probability of at least ${u}?`) : form(r, `What is the probability of fewer than ${i} ${w}?`, `How great is the probability of fewer than ${i} ${w}?`), [v, T], [[[k, T], up ? `${u} ${i === 1 ? "belongs" : "belong"} to it, too.` : `${i} ${w} are not fewer than ${i}.`], [[n[i], T], `That is for exactly ${u}.`], [[T - v, T], "That is the probability that it does not happen."], [[up ? 5 - i : i, 5], `Count the ${h2.toLowerCase()} in the second row, not the columns.`], [[v, T - v], `Divide by all ${T} ${h2.toLowerCase()}.`]], `${v} of all ${T} ${h2.toLowerCase()}: ${fw(v, T)}.`, tab([h1, h2], n.map((x, j): [string, number] => [String(j), x])));
});
const cdB = retry((r, l) => {
  const p3 = [0, 0, 0].map(() => int(r, 4, 52)), p = shuffled(r, [...p3, 100 - sum(p3)]), c = some(r, COL, 4), i = int(r, 0, 3), pct = half(r); if (Math.min(...p) < 4 || Math.max(...p) > 52 || new Set(p).size < 4 || p.every((x) => x % 5 === 0)) return undefined;
  const v = p[i], z = (x: number) => (pct ? `${x}%` : F(x / 100)), rest = p.filter((_, j) => j !== i), pic = { pic: { kind: "rtab", heads: c.map(cap), rows: p.map((x, j) => [j === i ? "?" : z(x)]), xy: true } as CountPic };
  const w: NC[] = [[100 - v, "That is the sum of the other three."], [25, "The colors are not equally likely here."], [v + 10, `Then the sum is ${z(110)}.`], [v - 10, `Then the sum is ${z(90)}.`], [v + 1, `Then the sum is ${z(101)}.`], [v - 1, `Then the sum is ${z(99)}.`], [100 - rest[0] - rest[1], `Subtract ${z(rest[2])}, too.`]], q = form(r, "Which probability is missing in this model?", `What is the probability of ${c[i]} in this model?`);
  const why = pct ? `All probabilities add to 100%. 100 ${M} ${rest.join(` ${M} `)} = ${v}.` : `All probabilities add to 1. 1 ${M} ${rest.map((x) => F(x / 100)).join(` ${M} `)} = ${F(v / 100)}.`;
  if (pct) return pc(r, l, q, v, w, why, pic);
  const x = nu(r, l, q, v / 100, w.filter(([y]) => y < 100 && y > 0).map(([y, t]): NC => [y / 100, t]), why, { ex: pic });
  return x.wrong.every((o) => Number(o.option) < 1) ? x : undefined;
});
const TWO: [string, string][][] = [[["Walk", "walks"], ["Bike", "bikes"], ["Skate", "skates"]], [["Swim", "swims"], ["Run", "runs"], ["Row", "rows"]], [["Sing", "sings"], ["Dance", "dances"], ["Paint", "paints"]]];
const cdC = retry((r, l) => {
  const w = pick(r, TWO), Ts = [pick(r, [20, 24, 25, 30, 40, 50]), pick(r, [20, 24, 25, 30, 40, 50])], g = int(r, 0, 1), i = int(r, 0, 2), n = Ts.map((T) => { const a = int(r, 2, 25), b = int(r, 2, 25); return shuffled(r, [a, b, T - a - b]); }); if (n.some((x) => Math.min(...x) < 2 || Math.max(...x) > 25) || new Set(n.flat()).size < 5) return undefined;
  const a = n[g], b = n[1 - g], T = Ts[g], G = [7, 8][g], k = a[i];
  return pf(r, l, form(r, `What is the probability that a grade ${G} student ${w[i][1]}?`, `A grade ${G} student is picked. How likely is “${w[i][0]}”?`), [k, T], [[[k, Ts[0] + Ts[1]], `Divide by the ${T} students of grade ${G}, not by all students.`], [[b[i], Ts[1 - g]], `That is for grade ${15 - G}.`], [[k, k + b[i]], `That divides by all who chose “${w[i][0]}”. Divide by the students of grade ${G}.`], [[T - k, T], "That is the probability of the other two."], [[1, 3], "The three are not equally likely. Use the numbers."]], `Grade ${G} has ${a.join(" + ")} = ${T} students. “${w[i][0]}”: ${fw(k, T)}.`, { pic: { kind: "rtab", heads: ["", "Grade 7", "Grade 8"], rows: [w.map((x) => x[0]), n[0], n[1]], xy: true } as CountPic });
});
const cdD = retry((r, l) => {
  const b = data(r, [40, 50, 60, 80]), [i, j] = some(r, [0, 1, 2, 3], 2), k = b.n[i] + b.n[j], B = 20 * int(r, 6, 45), f = B / b.T, v = k * f; if (![0, 1, 2, 3].every((q) => isInt(b.n[q] * f)) || 2 * k === b.T) return undefined;
  return nc(r, l, form(r, `About how many of the next ${B} will be ${b.c[i]} or ${b.c[j]}?`, `How many of ${B} more do you expect ${b.c[i]} or ${b.c[j]}?`), v, [[b.n[i] * f, `That is only for ${b.c[i]}.`], [b.n[j] * f, `That is only for ${b.c[j]}.`], [B - v, "That is for the other two colors."], [B / 2, "Two of 4 colors are not half of the results here."], [k, `That is for ${b.T} T-shirts.`]], `${b.n[i]} + ${b.n[j]} = ${k} of ${b.T} T-shirts, and ${k}/${b.T} ${X} ${B} = ${v}.`, colorTab(b, "T-shirts"));
});
/** the likelihood of counts x for parts p of 8 */
const like = (x: L, p: L) => sum(x.map((k, i) => k * Math.log(p[i] / 8)));
const DIST = seq(1, 6).flatMap((a) => seq(1, 7 - a).map((b) => [a, b, 8 - a - b]));
const cdE = retry((r, l) => {
  const c = some(r, COL, 3), p = pick(r, DIST), m = pick(r, [8, 10, 12, 15, 20]), e1 = int(r, -3, 3), e2 = int(r, -3, 3), x = p.map((k, i) => k * m + [e1, e2, -e1 - e2][i]), T = 8 * m; if (abs(e1 + e2) > 3 || x.some((k) => k < 3) || p.every((k, i) => x[i] === k * m)) return undefined;
  const w = some(r, DIST.filter((q) => q.some((k, i) => k !== p[i]) && like(x, p) - like(x, q) > 3 && sum(q.map((k, i) => abs(k - p[i]))) <= 6), 3); if (w.length < 3) return undefined;
  const N = (q: L) => and(q.map((k, i) => `${k} ${c[i]}`)), pic = (q: L): CountPic => ({ kind: "spin", s: [parts(r, c, q)], sm: true });
  const far = (q: L) => { const i = [0, 1, 2].sort((a, b) => abs(q[b] - p[b]) - abs(q[a] - p[a]))[0]; return `This one should give ${c[i]} about ${q[i] * m} times.`; };
  return tq(l, `In ${T} spins, ${and(c.map((z, i) => `${z} came ${x[i]} times`))}. ${form(r, "Which spinner was probably used?", "Which spinner fits these results best?")}`, N(p), w.map((q): TCand => [N(q), far(q)]), `With these 8 equal parts you expect about ${and(p.map((k) => k * m))}.`, { optionPics: Object.fromEntries([p, ...w].map((q) => [N(q), pic(q)])) });
});
const cdF = retry((r, l) => {
  const fair = half(r), N = pick(r, [120, 150, 180, 240, 300]), e = N / 6, k = fair ? e + int(r, -3, 3) : Math.round(e * pick(r, [1.9, 2.1, 2.3])), f = int(r, 1, 6), n = who(r); if (k === e) return undefined;
  const ok = `It is probably fair, because about ${e} are expected`, no = `It is probably not fair, because about ${e} are expected`;
  return pickQ(r, l, `${n} rolls a number cube ${N} times. The ${f} comes ${k} times. ${form(r, "What is the best conclusion about the cube?", "What do you think about the cube?")}`, fair ? ok : no, [
    fair ? [no, `${k} is close to ${e}. Chance alone makes such small differences.`] : [ok, `${k} is far from ${e}. With so many rolls, chance alone almost never does that.`], [`It is surely fair, because every cube is fair`, "The results decide. A cube can be damaged or loaded."], [`The ${f} will ${k > e ? "not come" : "always come"} in the next rolls`, "A cube has no memory. The results before do not change the next roll."],
  ], `1/6 ${X} ${N} = ${e}, and ${k} is ${fair ? "close to" : "far from"} ${e}.`);
});

// ======================= 7.4.2: sample spaces of simple events =======================
const LETS = "ABCDEFGHJKLMNPRSTUVWXYZ".split("");
const ssA = retry((r, l) => {
  const n = pick(r, [5, 6, 8]), num = half(r), all = num ? some(r, seq(11, 49), n + 1) .sort((a, b) => a - b).map(String) : some(r, LETS, n + 1).sort(), x = int(r, 0, n), s = all.filter((_, i) => i !== x), J = (l2: string[]) => l2.join(", "), k = int(r, 0, n - 1), y = all[x];
  return pickQ(r, l, form(r, "Which list is the sample space of this spinner?", "Which list shows all outcomes of one spin?"), J(s), [[J(s.filter((_, i) => i !== k)), `${s[k]} is missing.`], [J(all), `${y} is not on the spinner.`], [J(s.map((z, i) => (i === k ? y : z)).sort((a, b) => (num ? Number(a) - Number(b) : a < b ? -1 : 1))), `${y} is not on the spinner, and ${s[k]} is missing.`]], `The sample space has every possible outcome: all ${n} parts of the spinner.`, wheel(shuffled(r, s)));
});
/** a range of whole, even or odd numbers: its words and its count */
type Rg = { t: string; l: L };
const range = (r: Rnd, k = int(r, 0, 2), lo = 11, hi = 90): Rg => re(() => { const a = int(r, lo, hi - 10), b = a + int(r, 7, Math.min(44, hi - a)); if (k && (a % 2 !== k - 1 || (b - a) % 2)) return undefined; return { t: `${["a whole", "an even", "an odd"][k]} number from ${a} to ${b}`, l: seq(a, b).filter((x) => !k || (x - a) % 2 === 0) }; });
const ssB = retry((r, l) => {
  const k = int(r, 0, 2), g = range(r, k), v = g.l.length, a = g.l[0], b = g.l[v - 1];
  return nc(r, l, form(r, `You pick ${g.t} by chance. How many outcomes are in the sample space?`, `A computer picks ${g.t}. How many outcomes are possible?`), v, [[v - 1, `Count both ends: ${a} and ${b}.`], [v + 1, "That is one too many."], [b, `The numbers before ${a} do not belong to it.`], [b - a, k ? `That counts every number, not only the ${k === 1 ? "even" : "odd"} ones.` : `Count ${a} itself, too.`], ...(k ? [[b - a + 1, `That counts every number, not only the ${k === 1 ? "even" : "odd"} ones.`] as NC] : [])], k ? `${b} ${M} ${a} = ${b - a}, in steps of 2 that are ${(b - a) / 2} steps, and with the first number ${v} outcomes.` : `${b} ${M} ${a} + 1 = ${v}, because both ends belong to it.`);
});
const ssC = retry((r, l) => {
  const a = int(r, 1, 30), n = int(r, 10, 16), b = a + n, k = pick(r, [3, 4, 5, 6, 7, 0, 0]), f = (x: number) => (k ? x % k === 0 : isP(x)), h = seq(a, b).filter(f), J = (z: L) => z.join(", "), out = seq(a, b).filter((x) => !f(x)); if (h.length < 3 || h.length > 5 || (a === 1 && k === 0)) return undefined;
  const i = int(r, 0, h.length - 1), odd = k ? out.filter((x) => h.some((y) => abs(x - y) <= 2)) : out.filter((x) => x % 2 && x > 3); if (!odd.length) return undefined;
  const y = pick(r, odd), up = (z: L) => [...z].sort((p, q) => p - q), t = k ? `a multiple of ${k}` : "a prime number";
  return pickQ(r, l, `One card with a whole number from ${a} to ${b} is picked. ${form(r, `Which outcomes belong to the event “${t}”?`, `The event is “${t}”. Which outcomes does it have?`)}`, J(h), [[J(h.filter((_, j) => j !== i)), `${h[i]} is missing.`], [J(up([...h, y])), `${y} is not ${t}.`], [J(up(h.map((x, j) => (j === i ? y : x)))), `${y} is not ${t}, and ${h[i]} is missing.`]], k ? `These are all multiples of ${k} from ${a} to ${b}.` : `These are all prime numbers from ${a} to ${b}. They have only two factors.`);
});
const FAIRX = (r: Rnd): string => pick(r, [() => "Roll a number cube and read the number", () => `Pick one of the cards from 1 to ${int(r, 12, 40)}`, () => `Spin a spinner with ${int(r, 5, 9)} equal parts in different colors`, () => "Flip a coin and read the side", () => { const k = int(r, 4, 9); return `Take a marble from ${k} red and ${k} blue ones, read the color`; }, () => "Pick a letter of the word NUMBER by chance"])();
const UNFX = (r: Rnd): TCand => pick(r, [
  (): TCand => { const [a, b] = some(r, seq(3, 12), 2); return [`Take a marble from ${a} red and ${b} blue ones, read the color`, `${a > b ? "Red" : "Blue"} is more likely, because there are more of these marbles.`]; }, (): TCand => ["Roll a number cube and see if it is a 6 or not", "A 6 is one face, and “not a 6” is five faces."], (): TCand => { const n = int(r, 5, 9); return [`Spin a spinner with 1 red and ${n - 1} blue equal parts`, "Blue has more parts, so it is more likely."]; },
  (): TCand => { const w = pick(r, ["BANANA", "KANGAROO", "PEPPER"]); return [`Pick a letter of the word ${w} by chance`, "Some letters are in the word more than once, so they are more likely."]; }, (): TCand => ["Drop a paper cup and see how it lands", "A paper cup lands on its side more often than on its top."], (): TCand => { const n = 2 * int(r, 5, 12) + 1; return [`Pick a card from 1 to ${n}, see if it is even or odd`, `From 1 to ${n} there is one odd number more than even ones.`]; },
])();
const ssD = retry((r, l) => {
  const eqL = half(r), f = [FAIRX(r), FAIRX(r), FAIRX(r)], w = [UNFX(r), UNFX(r), UNFX(r)], key = (t: string) => t.slice(0, 12); if ((eqL ? w.map((x) => x[0]) : f).some((x, i, a) => a.findIndex((y) => key(y) === key(x)) !== i)) return undefined;
  return eqL ? pickQ(r, l, form(r, "In which experiment are all outcomes equally likely?", "Which experiment has equally likely outcomes?"), f[0], w, "Here every outcome has the same probability.") : pickQ(r, l, form(r, "In which experiment are the outcomes not equally likely?", "Which experiment has outcomes that are not equally likely?"), w[0][0], f.map((x): TCand => [x, "Here every outcome has the same probability."]), w[0][1]);
});
const ssE = retry((r, l) => {
  const gs = [0, 1, 2, pick(r, [0, 1, 2])].map((k) => range(r, k)), o = shuffled(r, gs), v = o[0].l.length, w = o.slice(1); if (w.some((x) => x.l.length === v || abs(x.l.length - v) > 3) || new Set(gs.map((x) => x.t)).size < 4) return undefined;
  return pickQ(r, l, form(r, `Which experiment has exactly ${v} outcomes in its sample space?`, `The sample space has ${v} outcomes. Which experiment is it?`), `Pick ${o[0].t}`, w.map((x): TCand => [`Pick ${x.t}`, `That has ${x.l.length} outcomes. Count both ends.`]), `Count from ${o[0].l[0]} to ${o[0].l[v - 1]} with both ends.`);
});
const ssF = retry((r, l) => {
  const n = int(r, 18, 60), [a, b] = pick(r, [[2, 5], [3, 5], [4, 5], [2, 7], [3, 4], [5, 6], [3, 7], [2, 9], [4, 7]]), c = (f: (x: number) => boolean) => hits(n, f).length, A = c((x) => x % a === 0), B = c((x) => x % b === 0), C = c((x) => x % (a * b) === 0), v = n - A - B + C; if (!C) return undefined;
  return nc(r, l, `A card from 1 to ${n} is picked. ${form(r, `How many outcomes are neither a multiple of ${a} nor of ${b}?`, `The event is “not a multiple of ${a} and not of ${b}”. How many outcomes does it have?`)}`, v, [[n - A - B, `The multiples of ${a * b} are taken away twice.`], [A + B - C, `Those are the multiples of ${a} or ${b}.`], [n - A, `The multiples of ${b} must be taken away, too.`], [n - B, `The multiples of ${a} must be taken away, too.`], [n - C, `Those are only not multiples of ${a * b}.`], [C, `Those are the multiples of both numbers.`]], `${A} multiples of ${a} and ${B} of ${b}, but ${C} ${C === 1 ? "belongs" : "belong"} to both. ${A} + ${B} ${M} ${C} = ${A + B - C}, and ${n} ${M} ${A + B - C} = ${v}.`);
});

// ======================= 7.5.1: number of outcomes of compound events =======================
const MENU: [string, string, string[]][] = [["A café offers", "lunches of one each", ["soups", "main dishes", "desserts"]], ["A store sells bikes in", "bikes", ["colors", "sizes", "models"]], ["A closet has", "outfits of one each", ["shirts", "pairs of pants", "pairs of shoes"]], ["For a trip there are", "trips with one of each", ["trains", "hotels", "tours"]], ["A phone comes in", "phones", ["colors", "sizes", "memory sizes"]]];
const noA = retry((r, l) => {
  const [s, w, t] = pick(r, MENU), [a, b, c] = [int(r, 3, 9), int(r, 3, 9), int(r, 3, 9)], v = a * b * c; if (new Set([a, b, c]).size < 3) return undefined;
  return nc(r, l, `${s} ${a} ${t[0]}, ${b} ${t[1]}, and ${c} ${t[2]}. ${form(r, `How many different ${w} are possible?`, `How many ${w} can you choose from?`)}`, v, [[a + b + c, "Do not add. Each choice goes with every other choice."], [a * b, `The ${t[2]} are missing.`], [b * c, `The ${t[0]} are missing.`], [a * b + c, `Every one of the ${a * b} goes with each of the ${c} ${t[2]}. Multiply.`], [v + a * b, `That is for ${c + 1} ${t[2]}.`], [v - a * b, `That is for ${c - 1} ${t[2]}.`]], `${a} ${X} ${b} ${X} ${c} = ${v}.`);
});
/** what the two rows of a tree diagram are: the tags of the first and of the second event */
const treeOf = (r: Rnd, max = 9) => re(() => { const m = int(r, 2, 3), n = int(r, 2, 4), num = half(r), A = shuffled(r, [["H", "T"], some(r, ["K", "L", "M", "N", "P"], m).sort(), some(r, ["A", "B", "C", "D"], m).sort()])[0], B = num ? seq(1, n).map(String) : some(r, ["V", "W", "X", "Y", "Z"], n).sort(); return A.length * n <= max && A.length * n > 3 ? { A, B } : undefined; });
const noB = retry((r, l) => {
  const { A, B } = treeOf(r), k = int(r, 2, 8), a = A.length * B.length, v = a * k; if (k === a) return undefined;
  return nc(r, l, form(r, `Then one of ${k} cards is picked. How many outcomes in all?`, `A third event has ${k} outcomes. How many are there in all?`), v, [[a, "That is without the third event."], [a + k, `Each of the ${a} paths gets ${k} new branches. Multiply.`], [A.length + B.length + k, "Do not add the outcomes of the events. Multiply them."], [A.length * k, "The second row of the tree is missing."], [B.length * k, "The first row of the tree is missing."], [v + a, `That is for ${k + 1} outcomes in the third event.`], [v - a, `That is for ${k - 1} outcomes in the third event.`]].filter(([x]) => x !== v) as NC[], `The tree has ${A.length} ${X} ${B.length} = ${a} paths, and ${a} ${X} ${k} = ${v}.`, { pic: { kind: "otree", a: A, b: B } as CountPic });
});
const noC = retry((r, l) => {
  const k = int(r, 0, 2), b = [2, 6, pick(r, [3, 4, 5, 7])][k], n = k === 0 ? int(r, 4, 8) : k === 1 ? int(r, 2, 3) : int(r, 3, 4), v = b ** n; if (v > 700) return undefined;
  const s = [`A coin is flipped ${n} times.`, `A number cube is rolled ${n} times.`, `A spinner with ${b} different parts is spun ${n} times.`][k], pw = Array.from({ length: n }, () => b).join(` ${X} `);
  return nc(r, l, `${s} ${form(r, "How many outcomes are possible, in order?", "How many different results, in order, are possible?")}`, v, [[b * n, `Do not multiply ${b} by ${n}. Every try has ${b} outcomes again.`], [v / b, `That is for ${n - 1} tries.`], [v * b, `That is for ${n + 1} tries.`], [b + n, "Do not add. Multiply the outcomes of all tries."], [n ** b, `That multiplies ${n} by itself. Each try has ${b} outcomes.`], [v / 2, "That is only half of them."]].filter(([x]) => x !== v) as NC[], `Every try has ${b} outcomes: ${pw} = ${v}.`);
});
const noD = retry((r, l) => {
  const m = int(r, 4, 9), a = int(r, 1, 2), z = int(r, 1, 2), L1 = "ABCDEFGHI"[m - 1], v = m ** a * 10 ** z, f = [...Array.from({ length: a }, () => m), ...Array.from({ length: z }, () => 10)], w = pick(r, ["A locker code", "A door code", "A ticket code"]); if (a + z < 3) return undefined;
  return nc(r, l, `${w} has ${one(a, "letter")} from A to ${L1}, then ${one(z, "digit")} from 0 to 9. Letters and digits can repeat. ${form(r, "How many codes are possible?", "How many different codes are there?")}`, v, [[m ** a * 9 ** z, "From 0 to 9 there are 10 digits, not 9."], [a === 2 ? m * (m - 1) * 10 ** z : m * 90, "Letters and digits can repeat, so no choice gets smaller."], [sum(f), "Do not add the choices. Multiply them."], [m * 10, "Every place of the code has its own choices."], [m * a * 10 * z, `Multiply one factor for each place of the code.`], [v / 10, "One digit is missing."]].filter(([x]) => x !== v) as NC[], `One factor for each place: ${f.join(` ${X} `)} = ${cm(v)}.`);
});
const noE = retry((r, l) => {
  const n = int(r, 5, 12), k = int(r, 2, 3), v = k === 2 ? n * (n - 1) : n * (n - 1) * (n - 2), who3 = k === 2 ? "a president and a vice president" : "first, second, and third place", s = k === 2 ? `A club has ${n} members. It chooses ${who3}, not the same person.` : `${n} runners are in a race.`;
  return nc(r, l, `${s} ${k === 2 ? form(r, "How many results are possible?", "In how many ways can it choose?") : form(r, `In how many ways can they take ${who3}?`, `How many results are possible for ${who3}?`)}`, v, [[n ** k, "Nobody can be chosen twice, so there is one less to choose from each time."], [n * k, `Do not multiply ${n} by ${k}. Think of each place.`], [k === 2 ? v / 2 : n * (n - 1), k === 2 ? "It matters who gets which place." : "That is for the first two places only."], [k === 2 ? 2 * n - 1 : 3 * n - 3, "Do not add the choices. Multiply them."], [k === 2 ? (n - 1) * (n - 2) : (n - 1) * (n - 2) * (n - 3), `For the first place there are ${n} choices, not ${n - 1}.`], [k === 2 ? n * (n + 1) : v / 6, k === 2 ? "There is one less to choose from, not one more." : "It matters who gets which place."]], `${k === 2 ? `${n} ${X} ${n - 1}` : `${n} ${X} ${n - 1} ${X} ${n - 2}`} = ${cm(v)}, because nobody can take two places.`);
});
const noF1 = retry((r, l) => {
  const [s, w, t] = pick(r, MENU), [a, b, v] = [int(r, 3, 9), int(r, 3, 9), int(r, 3, 12)], T = a * b * v; if (a === b || v === a || v === b) return undefined;
  return nc(r, l, `${s} ${a} ${t[0]}, ${b} ${t[1]}, and some ${t[2]}. There are ${T} different ${w}. ${form(r, `How many ${t[2]} are there?`, `What is the number of ${t[2]}?`)}`, v, [[T - a - b, `Do not subtract. ${a} ${X} ${b} ${X} the number of ${t[2]} is ${T}.`], [T / a, `Divide by ${b}, too.`], [T / b, `Divide by ${a}, too.`], [a * b, `That is without the ${t[2]}.`], [v + 1, `Check: ${a} ${X} ${b} ${X} ${v + 1} = ${a * b * (v + 1)}.`], [v - 1, `Check: ${a} ${X} ${b} ${X} ${v - 1} = ${a * b * (v - 1)}.`]], `${a} ${X} ${b} = ${a * b}, and ${T} ${D} ${a * b} = ${v}.`);
});
const noF2 = retry((r, l) => {
  const [s, w, t] = pick(r, MENU), [a, b, c] = [int(r, 3, 9), int(r, 3, 9), int(r, 3, 9)], k = int(r, 2, 3), v = a * b * k; if (new Set([a, b, c]).size < 3) return undefined;
  return nc(r, l, `${s} ${a} ${t[0]}, ${b} ${t[1]}, and ${c} ${t[2]}. Then ${k} more ${t[2]} are added. ${form(r, `How many more ${w} are possible now?`, `By how many does the number of ${w} grow?`)}`, v, [[k, `Each new one goes with all the ${t[0]} and ${t[1]}.`], [a * b * (c + k), "That is the new number of all. The question asks how many more."], [a * b * c, "That is the number before."], [a * k, `The ${t[1]} are missing.`], [b * k, `The ${t[0]} are missing.`], [a * b, `That is for one more. Here ${k} are added.`]], `Each new one goes with ${a} ${X} ${b} = ${a * b} others, and ${a * b} ${X} ${k} = ${v}.`);
});

// ======================= 7.5.2: sample spaces of compound events =======================
const scA = retry((r, l) => {
  const { A, B } = treeOf(r, 6), all = A.flatMap((a) => B.map((b) => a + b)), J = (x: string[]) => x.join(", "), i = int(r, 0, all.length - 1);
  return pickQ(r, l, `First you get ${and(A, "or")}, then ${and(B, "or")}. ${form(r, "Which list is the whole sample space?", "Which list has all outcomes?")}`, J(all), [[J(all.filter((_, j) => j !== i)), `${all[i]} is missing.`], [J([...all.slice(0, -1), A[0] + A[1]]), `${A[0] + A[1]} takes both parts from the first event.`], [J([...A, ...B]), "An outcome has two parts: one from the first event and one from the second."], [J(B.map((b, j) => A[j % A.length] + b)), `Every one of ${and(A)} goes with every one of ${and(B)}.`], [J(B.map((b) => A[0] + b)), `Those are only the outcomes with ${A[0]}.`]], `${A.length} ${X} ${B.length} = ${all.length} outcomes: each first part with each second part.`);
});
const scB = retry((r, l) => {
  const { A, B } = treeOf(r), n = A.length * B.length, m = int(r, 0, n - 1), i = Math.floor(m / B.length), j = m % B.length, v = A[i] + B[j], o = (a: number, b: number) => A[(a + A.length) % A.length] + B[(b + B.length) % B.length];
  return pickQ(r, l, form(r, "Which outcome belongs at the question mark?", "Follow the path to the question mark. Which outcome is it?"), v, [[o(i + 1, j), `This path starts at ${A[i]}.`], [o(i, j + 1), `This path ends at ${B[j]}.`], [B[j] + A[i], "The first event comes first in the outcome."], [o(i + 1, j + 1), `This path goes over ${A[i]} to ${B[j]}.`]], `The path goes over ${A[i]} to ${B[j]}.`, { pic: { kind: "otree", a: A, b: B, outs: true, miss: m } as CountPic });
});
type Grid = { op: "+" | "×"; a: L; b: L; v: L };
const gridOf = (r: Rnd): Grid => { const op = half(r) ? "+" as const : "×" as const, hi = op === "+" ? 15 : 9, a = some(r, seq(1, hi), int(r, 3, 4)).sort((x, y) => x - y), b = some(r, seq(1, hi), int(r, 4, 5)).sort((x, y) => x - y); return { op, a, b, v: a.flatMap((x) => b.map((y) => (op === "+" ? x + y : x * y))) }; };
const gp = (g: Grid): Ex => ({ pic: { kind: "ogrid", op: g.op, a: g.a, b: g.b } as CountPic });
/** an event about the numbers in the table */
const gridE = (r: Rnd, g: Grid): Ev => { const m = pick(r, g.v), k = pick(r, [3, 4, 5]); return pick(r, [{ t: `greater than ${m}`, f: (x) => x > m, w: [(x) => x >= m, `${m} itself is not greater than ${m}.`] }, { t: `less than ${m}`, f: (x) => x < m, w: [(x) => x <= m, `${m} itself is not less than ${m}.`] }, { t: "even", f: (x) => x % 2 === 0, w: [(x) => x % 2 > 0, "Those are odd."] }, { t: `a multiple of ${k}`, f: (x) => x % k === 0 }] as Ev[]); };
const scC = retry((r, l) => {
  const g = gridOf(r), e = gridE(r, g), v = g.v.filter(e.f).length, n = g.v.length, w = g.op === "+" ? "sum" : "product", ds = new Set(g.v.filter(e.f)).size; if (v < 3 || v > n - 3) return undefined;
  return nc(r, l, form(r, `In how many outcomes is the ${w} ${e.t}?`, `How many of the outcomes have a ${w} that is ${e.t}?`), v, [[n - v, "Those are the other outcomes."], ...(e.w ? [[g.v.filter(e.w[0]).length, e.w[1]] as NC] : []), [ds, "The same number in two cells means two outcomes. Count both."], [n, "Those are all the outcomes."], [v + 1, "Count the white cells again."], [v - 1, "Count the white cells again."], [v + 2, "Count the white cells again."]], `Go through all ${n} white cells and count: ${v} fit.`, gp(g));
});
/** the 36 pairs of two number cubes, and events about them */
const PAIRS = seq(1, 6).flatMap((a) => seq(1, 6).map((b) => [a, b]));
type E2 = { t: string; f: (a: number, b: number) => boolean };
const TWOE: E2[] = [
  ...seq(3, 11).map((s): E2 => ({ t: `the sum is ${s}`, f: (a, b) => a + b === s })), ...seq(4, 6).map((s): E2 => ({ t: `the sum is less than ${s}`, f: (a, b) => a + b < s })), ...seq(8, 10).map((s): E2 => ({ t: `the sum is greater than ${s}`, f: (a, b) => a + b > s })),
  ...seq(1, 3).map((d): E2 => ({ t: `the numbers differ by ${d}`, f: (a, b) => abs(a - b) === d })), ...[4, 6, 12].map((p): E2 => ({ t: `the product is ${p}`, f: (a, b) => a * b === p })), { t: "both numbers are the same", f: (a, b) => a === b }, { t: "both numbers are greater than 4", f: (a, b) => a > 4 && b > 4 }, { t: "both numbers are less than 4", f: (a, b) => a < 4 && b < 4 },
];
const cnt2 = (e: E2) => PAIRS.filter(([a, b]) => e.f(a, b)), show2 = (p: number[][]) => p.map(([a, b]) => `(${a}, ${b})`).join(", ");
const scD = retry((r, l) => {
  const e = pick(r, TWOE), p = cnt2(e), v = p.length, u = p.filter(([a, b]) => a <= b).length, d = p.filter(([a, b]) => a === b).length;
  return nc(r, l, `A red and a blue number cube are rolled. ${form(r, `In how many outcomes is it true that ${e.t}?`, `The event is: ${e.t}. How many outcomes does it have?`)}`, v, [[u, "The red and the blue number can be switched. That is another outcome."], [v + d, "Two equal numbers cannot be switched. Count them once."], [36 - v, "Those are the other outcomes."], [v + 1, `Write all pairs in order. There are ${v}.`], [v - 1, `Write all pairs in order. There are ${v}.`], [v + 2, `Write all pairs in order. There are ${v}.`], [v * 2, "Each pair is already counted in both orders."]].filter(([x]) => x !== v) as NC[], v > 8 ? `Count for each red number from 1 to 6, and add: ${v} in all.` : `Red first, then blue: ${show2(p)}.`);
});
const scE = retry((r, l) => {
  const most = half(r), es = some(r, TWOE, 4).map((e) => ({ t: cap(e.t), n: cnt2(e).length })).sort((a, b) => (most ? b.n - a.n : a.n - b.n)); if (es[0].n === es[1].n) return undefined;
  return pickQ(r, l, `Two number cubes are rolled. ${form(r, `Which event has the ${most ? "most" : "fewest"} outcomes?`, `Which event is the ${most ? "most" : "least"} likely?`)}`, es[0].t, es.slice(1).map((e): TCand => [e.t, `This event has ${e.n} of the 36 outcomes.`]), `This event has ${es[0].n} of the 36 outcomes.`);
});
const scF = retry((r, l) => {
  const n = int(r, 5, 12), v = (n * (n - 1)) / 2, k = int(r, 0, 2), s = [`${n} teams play a tournament. Each team plays every other team once.`, `2 of ${n} students are picked to carry the flag.`, `${n} friends meet, and each one shakes hands with every other one.`][k], q = [form(r, "How many games are there?", "How many different games is that?"), form(r, "How many different pairs are possible?", "How many pairs are in the sample space?"), form(r, "How many handshakes are there?", "How many different handshakes is that?")][k];
  return nc(r, l, `${s} ${q}`, v, [[n * (n - 1), "Each pair is counted twice, because the order does not matter."], [n * n, "Nobody makes a pair with themselves, and the order does not matter."], [n * 2, `Do not multiply by 2. Each of the ${n} goes with ${n - 1} others.`], [n / 2, `Each of the ${n} goes with every other one, not with only one.`], [v + n, `Each one goes with ${n - 1} others, not with ${n + 1}.`], [v - (n - 1), "One of them is left out."], [n - 1, "That is for only one of them."]].filter(([x]) => x !== v) as NC[], `${n} ${X} ${n - 1} = ${n * (n - 1)} counts every pair twice, and ${n * (n - 1)} ${D} 2 = ${v}.`);
});

// ======================= 7.6.1: probability of compound events =======================
const pcA = retry((r, l) => {
  const [a, b] = [spinner(r, [4, 5, 6, 8], () => true), spinner(r, [3, 4, 5, 6], () => true)], c = pick(r, a.c.filter((x) => b.c.includes(x)).length ? a.c.filter((x) => b.c.includes(x)) : [""]); if (!c) return undefined;
  const k = a.k[a.c.indexOf(c)], m = b.k[b.c.indexOf(c)], N = a.n * b.n; if (k * m < 2) return undefined;
  return pf(r, l, form(r, `What is the probability that both land on ${c}?`, `Both are spun. How great is the probability of ${c} twice?`), [k * m, N], [[[k + m, a.n + b.n], "Do not add the parts of the two spinners. Multiply the probabilities."], [[k, a.n], "That is for the first spinner only."], [[m, b.n], "That is for the second spinner only."], [[1, N], `More than one part is ${c}. Count all pairs of them.`], [[k + m, N], `${k} parts go with each of ${m} parts. Multiply them.`]], `${k}/${a.n} ${X} ${m}/${b.n} = ${fq(k * m, N)}.`, wheel(a.s, b.s));
});
const pcB = retry((r, l) => {
  const coin = half(r), n = pick(r, [8, 9, 10, 12, 15]), e = coin ? pick(r, events(n)) : cubeE(r), nn = coin ? n : 6, h = hits(nn, e.f), k = h.length, N = 2 * nn, side = pick(r, ["heads", "tails"]); if (k < 2 || k > nn - 2) return undefined;
  return pf(r, l, `${coin ? `A coin is flipped, and a card from 1 to ${n} is picked.` : "A coin is flipped, and a number cube from 1 to 6 is rolled."} ${form(r, `What is the probability of ${side} and ${e.t}?`, `How great is the probability of ${side} together with ${e.t}?`)}`, [k, N], [[[k, nn], `The coin must show ${side}, too.`], [[1, 2], "That is for the coin only."], [[k + 1, nn + 2], "Do not add the outcomes. Multiply the probabilities."], [[1, N], `${k} numbers fit, not only one.`], ...(e.w ? [[[hits(nn, e.w[0]).length, N], e.w[1]] as [L, string]] : []), [[nn - k, N], "That is for the numbers that do not fit."]], `1/2 for the coin, and ${k} of ${nn} for the number (${h.length > 7 ? `from ${h[0]} to ${h[h.length - 1]}` : h.join(", ")}): 1/2 ${X} ${k}/${nn} = ${fq(k, N)}.`);
});
const pcC = retry((r, l) => {
  const g = gridOf(r), e = gridE(r, g), v = g.v.filter(e.f).length, n = g.v.length, w = g.op === "+" ? "sum" : "product"; if (v < 2 || v > n - 3) return undefined;
  return pf(r, l, form(r, `What is the probability that the ${w} is ${e.t}?`, `How likely is a ${w} that is ${e.t}?`), [v, n], [[[n - v, n], "That is the probability that it does not happen."], ...(e.w ? [[[g.v.filter(e.w[0]).length, n], e.w[1]] as [L, string]] : []), [[v, n - v], `Divide by all ${n} outcomes.`], [[1, n], `${v} outcomes fit, not only one.`], [[v, g.a.length + g.b.length], `The table has ${g.a.length} ${X} ${g.b.length} = ${n} outcomes.`], [[v + 1, n], "Count the white cells again."], [[v - 1, n], "Count the white cells again."]], `${v} of the ${n} white cells fit: ${fw(v, n)}.`, gp(g));
});
const pcD = retry((r, l) => {
  const e = pick(r, TWOE), p = cnt2(e), v = p.length, u = p.filter(([a, b]) => a <= b).length;
  return pf(r, l, `Two number cubes are rolled. ${form(r, `What is the probability that ${e.t}?`, `How great is the probability that ${e.t}?`)}`, [v, 36], [[[u, 36], "The two numbers can be switched. That is another outcome."], [[v, 12], `Two number cubes have 6 ${X} 6 = 36 outcomes, not 12.`], [[1, 11], "The sums from 2 to 12 are not equally likely."], [[1, 6], "That is not true for this event. Count the pairs."], [[36 - v, 36], "That is the probability that it does not happen."], [[v + 1, 36], `Write all pairs in order. There are ${v}.`], [[v, 6], `Two number cubes have 6 ${X} 6 = 36 outcomes.`]], `${v} of 6 ${X} 6 = 36 outcomes fit${v > 6 ? "" : `, ${show2(p)}`}: ${fw(v, 36)}.`);
});
const pcE = retry((r, l) => {
  const b = bag(r, 2, 2, 9, (b) => gcd(b.n[0], b.n[1]) === 1), [x, y] = b.n, [c, d] = b.c, T = b.T, N = T * T, k = int(r, 0, 1), v = k ? 2 * x * y : x * x + y * y; if (T > 11) return undefined;
  const S = `${marbles(b)} You take one, put it back, and take one again.`;
  return pf(r, l, `${S} ${k ? form(r, "What is the probability of one marble of each color?", "How great is the probability that the two colors are different?") : form(r, "What is the probability of the same color twice?", "How great is the probability that both have the same color?")}`, [v, N], [[[N - v, N], k ? "That is the probability of the same color twice." : "That is the probability of two different colors."], [[x * y, N], k ? `That is only ${c} first, then ${d}. The other order counts, too.` : `That is ${c} first, then ${d}.`], [[x * x, N], `That is ${c} twice.`], [[y * y, N], `That is ${d} twice.`], [[1, 2], "The two are not equally likely. Multiply the probabilities."], [[2 * x * y, T * (T - 1)], "The first marble is put back, so there are always the same number of marbles."]], k ? `${cap(c)} then ${d}: ${x}/${T} ${X} ${y}/${T} = ${fq(x * y, N)}. The other order is the same, so together ${fq(v, N)}.` : `${cap(c)} twice: ${x}/${T} ${X} ${x}/${T} = ${x * x}/${N}. ${cap(d)} twice: ${y}/${T} ${X} ${y}/${T} = ${y * y}/${N}. Together ${fq(v, N)}.`);
});
const pcF = retry((r, l) => {
  const k = int(r, 0, 2), q = [2, 6, pick(r, [3, 4, 5, 7, 8])][k], n = k ? 2 : int(r, 3, 4), N = q ** n, no = (q - 1) ** n, v = N - no, s = [`A coin is flipped ${n} times.`, "A number cube is rolled twice.", `A game has a winning probability of 1/${q}. You play it twice.`][k], w = [pick(r, ["heads", "tails"]), `a ${int(r, 1, 6)}`, "a win"][k];
  return pf(r, l, `${s} ${form(r, `What is the probability of at least one ${w.replace(/^a /, "")}?`, `How great is the probability that ${w} comes at least once?`)}`, [v, N], [[[no, N], `That is the probability of no ${w.replace(/^a /, "")} at all.`], [[1, N], "That is the probability that it happens every time."], [[n, q], "Do not add the probabilities. Both can happen together."], [[1, q], "That is for one try only."], [[n * (q - 1) ** (n - 1), N], "That is for exactly once. More than once also counts."], [[v - 1, N], "Every time also counts as at least once."]], `Not once: ${Array.from({ length: n }, () => `${q - 1}/${q}`).join(` ${X} `)} = ${no}/${N}. So at least once: 1 ${M} ${no}/${N} = ${v}/${N}.`);
});

// ======================= 7.7.1: which simulation represents the situation? =======================
/** a situation with probability p, the word for it, one try, many tries */
type Si = { s: (p: string) => string; w: string; o: string; n: string };
const SI: Si[] = [
  { s: (p) => `A team wins ${p} of its games.`, w: "a win", o: "one game", n: "games" }, { s: (p) => `A bus is late on ${p} of all days.`, w: "a late bus", o: "one day", n: "days" }, { s: (p) => `A player hits ${p} of all free throws.`, w: "a hit", o: "one free throw", n: "free throws" },
  { s: (p) => `In a city it rains on ${p} of all days.`, w: "rain", o: "one day", n: "days" }, { s: (p) => `At a store, ${p} of all cereal boxes have a toy inside.`, w: "a toy", o: "one cereal box", n: "cereal boxes" },
];
/** a device with n equally likely outcomes, k of them mean yes */
type Dv = { d: string; k: number; n: number };
const DVS: Dv[] = [{ d: "coin", k: 1, n: 2 }, ...seq(1, 5).map((k) => ({ d: "cube", k, n: 6 })), ...[3, 4, 5, 8, 10].flatMap((n) => seq(1, n - 1).map((k) => ({ d: "spin", k, n }))), ...[10, 12, 15, 20].flatMap((n) => seq(2, n - 1).map((k) => ({ d: "card", k, n })))];
const upto = (k: number, a = 1) => (k === 1 ? `${a}` : k === 2 ? `${a} or ${a + 1}` : `${a} to ${a + k - 1}`), means = (k: number) => (k === 1 ? "means" : "mean");
/** "Roll a number cube 4 times: 1 or 2 means a win" */
const dvT = (v: Dv, w: string, t = 1) => { const x = t > 1 ? ` ${t} times` : ""; return v.d === "coin" ? `Flip a coin${x}: heads means ${w}` : v.d === "cube" ? `Roll a number cube${x}: ${upto(v.k)} means ${w}` : v.d === "spin" ? `Spin a spinner${x}: ${v.k} of ${v.n} equal parts ${means(v.k)} ${w}` : `Pick a card from 1 to ${v.n}: ${upto(v.k)} means ${w}`; };
const pOf = (k: number, n: number) => (2 * k === n ? "half" : isInt((100 * k) / n) ? `${Math.round((100 * k) / n)}%` : fq(k, n));
const smA = retry((r, l) => {
  const s = pick(r, SI), a = pick(r, DVS), p = a.k / a.n, w = shuffled(r, DVS).filter((x) => abs(x.k / x.n - p) > 0.04), wr3 = [w.find((x) => x.d === a.d && (x.k === a.n - a.k || x.k === a.k + 1 || x.k === a.k - 1)), ...["coin", "cube", "spin", "card"].filter((d) => d !== a.d).map((d) => w.find((x) => x.d === d))].filter((x): x is Dv => !!x);
  if (p < 0.1 || p > 0.9) return undefined;
  return pickQ(r, l, `${s.s(pOf(a.k, a.n))} ${form(r, `Which simulation represents ${s.o}?`, `How can you simulate ${s.o}?`)}`, dvT(a, s.w), wr3.map((x): TCand => [dvT(x, s.w), `Here the probability is ${x.k} of ${x.n}.`]), `The probability is ${a.k} of ${a.n}, the same as in the situation.`);
});
const smB = retry((r, l) => {
  const s = pick(r, SI), a = pick(r, DVS.filter((x) => x.d !== "card")), t = int(r, 3, 9), t2 = pick(r, [a.n, t + 1, t + 2, 2 * t].filter((x) => x !== t && x > 1)), b = pick(r, DVS.filter((x) => x.d === (a.d === "coin" ? "cube" : a.d) && abs(x.k / x.n - a.k / a.n) > 0.04)), c = pick(r, DVS.filter((x) => x.d !== "card" && x.d !== a.d && abs(x.k / x.n - a.k / a.n) > 0.04));
  return pickQ(r, l, `${s.s(pOf(a.k, a.n))} ${form(r, `Which simulation represents the next ${t} ${s.n}?`, `How can you simulate ${t} ${s.n}?`)}`, dvT(a, s.w, t), [[dvT(a, s.w, t2), `That simulates ${t2} ${s.n}, not ${t}.`], [dvT(b, s.w, t), `The number of tries fits, but the probability is ${b.k} of ${b.n}.`], [dvT(c, s.w, t), `The number of tries fits, but the probability is ${c.k} of ${c.n}.`], [dvT(b, s.w, t2), `That simulates ${t2} ${s.n}, and the probability is ${b.k} of ${b.n}.`]], `Each try stands for ${s.o}, and the probability is ${a.k} of ${a.n}.`);
});
const smC = retry((r, l) => {
  const s = pick(r, SI), k = int(r, 2, 8), a = pick(r, [0, 0, 1, 10 - k]), J = (x: number, n: number) => (n === 1 ? `Only ${x}` : n === 2 ? `${x} and ${x + 1}` : `${x} to ${x + n - 1}`), ok = (x: number, n: number) => n >= 1 && x >= 0 && x + n <= 10 && n !== k;
  if (a + k > 10) return undefined;
  const c: [number, number, string][] = [[a, k + 1, ""], [a, k - 1, ""], [a + 1, k - 1, ""], [a + k, 10 - a - k, ""], [0, 10 - k, "Those digits stand for the other result."], [0, k + 1, "0 is a digit, too."]];
  return pickQ(r, l, `${s.s(`${10 * k}%`)} You simulate ${s.o} with a random digit from 0 to 9. ${form(r, `Which digits can stand for ${s.w}?`, `Which digits should mean ${s.w}?`)}`, J(a, k), c.filter(([x, n]) => ok(x, n)).map(([x, n, t]): TCand => [J(x, n), `${t} ${n === 1 ? "That is 1 digit" : `Those are ${n} digits`}, or ${10 * n}%.`.trim()]), `Those are ${k} of the 10 digits, so the probability is ${10 * k}%.`);
});
const REDS: [(p: string) => string, string][] = [[(p) => `A team wins ${p} games.`, "a win"], [(p) => `A train is late on ${p} days.`, "a late train"], [(p) => `A player hits ${p} shots.`, "a hit"], [(p) => `${cap(p)} seeds grow.`, "a seed that grows"]];
const smD = retry((r, l) => {
  const [s, w] = pick(r, REDS), n = pick(r, [4, 5, 6, 8, 10]), k = int(r, 1, n - 1), m = pick(r, [2, 3, 4, 5]), [K, N] = [k * m, n * m]; if (2 * k === n) return undefined;
  const o = shuffled(r, [[n - k, n], [k + 1, n], [k - 1, n], [k, n + 1], [k, n - 1], [k, n + 2]]).filter(([a, b]) => a > 0 && a < b && b <= 10 && b > 2 && abs(a / b - k / n) > 0.05), c: L[] = []; for (const x of [[n - k, n], ...o]) if (!c.some((y) => y[0] === x[0] && y[1] === x[1]) && c.length < 3) c.push(x);
  if (c.length < 3) return undefined;
  const N2 = ([a, b]: L) => `${a} of ${b} parts red`, pic = ([a, b]: L): CountPic => ({ kind: "spin", s: [parts(r, ["red", "blue"], [a, b - a])], sm: true });
  return tq(l, `${s(`${K} of ${N}`)} Red means ${w}. ${form(r, "Which spinner represents this?", "Which spinner can you use for a simulation?")}`, N2([k, n]), c.map((x): TCand => [N2(x), x[0] === n - k && x[1] === n ? "Here blue has the right probability, not red." : `The probability of red is ${fq(x[0], x[1])} here.`]), `${K}/${N} = ${fq(k, n)}, and ${k} of ${n} parts are red.`, { optionPics: Object.fromEntries([[k, n], ...c].map((x) => [N2(x), pic(x)])) });
});
const smE = retry((r, l) => {
  const s = pick(r, SI), k = int(r, 3, 7), g = Array.from({ length: 10 }, () => Array.from({ length: 3 }, () => int(r, 0, 9))), y = g.map((x) => x.filter((d) => d < k).length), kind = int(r, 0, 2), f = [(n: number) => n >= 2, (n: number) => n === 3, (n: number) => n >= 1][kind], v = y.filter(f).length;
  const cnt = (h: (n: number) => boolean) => y.filter(h).length * 10, T = [`${s.w} at least twice`, `${s.w} three times`, `${s.w} at least once`][kind], y1 = g.map((x) => x.filter((d) => d > 0 && d <= k).length), low = g.map((x) => x.filter((d) => d <= k).length); if (v < 1 || v > 9) return undefined;
  const c = ([[100 - 10 * v, "Those are the groups that do not fit."], [cnt((n) => n === 2), "Those are the groups with exactly two such digits."], [cnt((n) => n >= 2), "Those are the groups with two or three such digits."], [cnt((n) => n === 3), "Those are the groups with three such digits."], [cnt((n) => n >= 1), "Those are the groups with one or more such digits."], [cnt((n) => n === 1), "Those are the groups with exactly one such digit."], [10 * low.filter(f).length, `The digit ${k} does not count.`], [10 * y1.filter(f).length, `0 counts, and ${k} does not.`], [10 * k, "That is the probability for one digit, not for a group of three."]] as NC[]).filter(([x]) => x !== 10 * v && x > 0 && x < 100);
  if (new Set(c.map(([x]) => x)).size < 3) return undefined;
  const q = pc(r, l, `Digits from 0 to ${k - 1} mean ${s.w}, and each group stands for 3 ${s.n}: ${g.map((x) => x.join("")).join(", ")}. ${form(r, `How likely is ${T} in this simulation?`, `What probability of ${T} does this simulation give?`)}`, 10 * v, c, `${v} of the 10 groups fit, and that is ${10 * v}%.`);
  return q && q.wrong.every((w) => parseFloat(w.option) % 10 === 0) ? q : undefined;
});
const smF1 = retry((r, l) => {
  const n = pick(r, [20, 25, 50]), k = int(r, 3, n - 3), p = (100 * k) / n, s = pick(r, [["A team that wins", "of its games", "a win"], ["A bus late on", "of all days", "a late bus"], ["A player who hits", "of all shots", "a hit"], ["Rain on", "of all days", "rain"]]), T = (x: number) => `${s[0]} ${x}% ${s[1]}`; if (2 * k === n || p === k) return undefined;
  return pickQ(r, l, `A computer picks a whole number from 1 to ${n}. The numbers 1 to ${k} mean ${s[2]}. ${form(r, "Which situation does this simulation represent?", "What does this simulation represent?")}`, T(p), [[T(k), `${k} is the number of good outcomes. Divide it by ${n}.`], [T(100 - p), `That is the probability of the numbers from ${k + 1} to ${n}.`], [T(n - k), `That is the number of the other outcomes, not a percent.`], [T(p + 10), `${k} ${D} ${n} = ${F(k / n)}, and that is less.`]].filter(([t]) => !/ 1[0-9]{2}%/.test(t)) as TCand[], `${k} ${D} ${n} = ${F(k / n)}, and that is ${p}%.`);
});
const smF2 = retry((r, l) => {
  const s = pick(r, SI), a = pick(r, DVS), eqs = shuffled(r, DVS.filter((x) => x.k * a.n === a.k * x.n)), bad = pick(r, DVS.filter((x) => abs(x.k / x.n - a.k / a.n) > 0.04 && (x.k === a.k || x.n === a.n || x.d === a.d))); if (eqs.length < 3) return undefined;
  return pickQ(r, l, `${s.s(pOf(a.k, a.n))} ${form(r, `Which simulation does not represent ${s.o}?`, `Three of these simulate ${s.o} correctly. Which one does not?`)}`, dvT(bad, s.w), eqs.slice(0, 3).map((x): TCand => [dvT(x, s.w), `${x.k} of ${x.n} is the right probability, so this simulation fits.`]), `Its probability is ${bad.k} of ${bad.n}, and that is not ${pOf(a.k, a.n)}.`);
});

const QZ = {
  up: Q6(upA, upB, upC, upD, upE, alt(upF1, upF2)), se: Q6(seA, seB, seC, seD, alt(seE1, seE2), alt(seF1, seF2)), pt: Q6(ptA, ptB, ptC, ptD, ptE, ptF),
  ep: Q6(epA, epB, epC, epD, epE, epF), px: Q6(pxA, pxB, pxC, pxD, pxE, pxF), cd: Q6(cdA, cdB, cdC, cdD, cdE, cdF), ss: Q6(ssA, ssB, ssC, ssD, ssE, ssF),
  no: Q6(noA, noB, noC, noD, noE, alt(noF1, noF2)), sc: Q6(scA, scB, scC, scD, scE, scF), pc: Q6(pcA, pcB, pcC, pcD, pcE, pcF), sm: Q6(smA, smB, smC, smD, smE, alt(smF1, smF2)),
};
const IM: Record<keyof typeof QZ, IntroPart[]> = {
  up: I("A number from 0 to 1", "Probability tells how likely something is. It is a number from 0 to 1, written as a fraction, a decimal or a percent. 0 means impossible, 1 or 100% means certain, and one half means as likely as not. The nearer to 1, the more likely. To compare probabilities, write all of them in the same form. Something happens or it does not, so these two probabilities add to 1. If you count things, divide the number of good ones by the number of all. When you add or take away some, both numbers can change.", "13 of 65 lamps are red. The probability of red is 13/65 = 1/5, so the probability of another color is **4/5**."),
  se: I("Good outcomes over all outcomes", "If all outcomes are equally likely, the probability of an event is the number of outcomes that fit, divided by the number of all outcomes. Do not divide by the outcomes that do not fit. Write the fraction in simplest form. For “not”, count the outcomes that do not fit, or subtract from 1. The probabilities of all possible results add to 1, so you can find a missing one. If you know the probability, you can also find a missing number: think of equal parts.", "A box has 34 pens, and 14 of them are black. The probability of black is 14/34 = **7/17**, and of another color 10/17."),
  pt: I("What to expect", "With a probability you can predict what happens in many tries. Multiply the probability by the number of tries. This is what you expect, not what happens for sure: the real number is often a little higher or lower. If you know how often something should happen, you can find the number of tries, too: find one equal part first. For games with prizes, find the number of winners you expect, and then the money. A game keeps what the players pay minus what the winners get.", "The probability to win is 2/13. In 13,000 games you expect 13,000 ÷ 13 × 2 = **2,000** wins."),
  ep: I("Try it and count", "Theoretical probability comes from thinking: how many of the equally likely outcomes fit? Experimental probability comes from trying: divide how often something happened by the number of all tries. The two are often not the same, because chance plays a part. With many tries, the experimental probability comes close to the theoretical one. A coin or a number cube has no memory: what came before does not change the next try. To put two series together, add the counts first, never the percents.", "A cap falls 3,000 times, and 21 times it lands on its edge. The experimental probability is 21 ÷ 3,000 = 0.007, or **0.7%**."),
  px: I("From the past to the next tries", "Often you cannot work out a probability by thinking: how many seeds grow, or how many buses are late? Then use what happened before. Divide how often it happened by the number of all tries. That is the experimental probability. Multiply it by the number of the next tries to predict what will happen. For things that do not happen, subtract. The other way around, find one equal part first. The prediction is an estimate, and it is better if it comes from many tries.", "11 of 70 trains are late. Of 70,000 trains, expect 11/70 × 70,000 = **11,000** late ones."),
  cd: I("A model made from data", "A probability model lists all possible results with their probabilities. If the results are equally likely, each one has the same probability. If not, take the probabilities from data: divide each number in a table by the total. All probabilities of a model add to 1, or 100%. In a table with two groups, divide by the total of the group that the question is about. Then use the model to predict. If many results are far from what a model says, the model is probably wrong: the cube or the spinner is not fair.", "A table shows 23 cats, 40 dogs, and 37 birds. The total is 100, so the probability of a cat is 23/100, and of 30,000 pets about **6,900** are cats."),
  ss: I("All that can happen", "The sample space is the list of all outcomes that are possible, each one once. An event is a part of it: the outcomes that fit. When you count the numbers from one number to another, both ends belong to it, so subtract and add 1. Even or odd numbers come in steps of 2. Outcomes are equally likely only if each of them has the same chance. Five red marbles and one blue one give two colors, but not equally likely. If a number fits two rules, do not count it twice.", "From 105 to 190 there are 190 − 105 + 1 = **86** whole numbers, so the sample space has 86 outcomes."),
  no: I("Multiply the choices", "A compound event has two or more parts, for example a coin and then a number cube. A tree diagram shows all outcomes: every branch of the first event gets all branches of the second. So multiply the numbers of outcomes, never add them. If the same event is repeated, multiply the same number again and again. If nobody can be chosen twice, there is one less to choose from each time. If you know the number of all outcomes and one part is missing, divide.", "13 colors, 2 sizes, and 5 shapes make 13 × 2 × 5 = **130** different kites."),
  sc: I("Lists, trees, and tables", "An outcome of a compound event has a part from each event, such as H4 for heads and a 4. To find the whole sample space, go in order: take the first part, put every second part with it, then take the next one. A tree diagram shows this as paths, and a table as cells. In a table of sums the same number can stand in several cells, and each cell is one outcome. A red 2 with a blue 5 is not the same as a red 5 with a blue 2. If the order does not matter, as in a team of two, count each pair only once.", "Of 20 players, 2 are picked. 20 × 19 = 380 counts each pair twice, so there are 380 ÷ 2 = **190** pairs."),
  pc: I("Two events together", "For a compound event, count the outcomes in a list, a tree or a table, and divide by the number of all outcomes. If the first event does not change the second, you can also multiply the two probabilities: that one happens and then the other. If two orders are possible, such as red then blue or blue then red, add both. For “at least once”, find the probability that it does not happen at all, and subtract it from 1. That is faster than counting everything.", "The probability to win is 3/11. Winning twice has the probability 3/11 × 3/11 = **9/121**."),
  sm: I("Let chance play", "A simulation copies a real situation with something simple: a coin, a number cube, a spinner, cards or random digits. First, the probability must be the same as in the situation. Half fits a coin, thirds and sixths fit a number cube, tenths fit the digits from 0 to 9, where 0 counts, too. Second, the number of tries must fit: five games need five tries. Then repeat the whole thing many times, count how often the event comes, and divide by the number of all repeats.", "A bird sings on 90% of all mornings. The digits 0 to 8 mean that it sings, and 9 means that it does not. **9 of 10** digits fit."),
};
const { CH } = makers(QZ, IM);
export const CHAPTERS: GkChapter[] = [
  CH("7.1.1", "up"), CH("7.2.1", "se"), CH("7.2.2", "pt"), CH("7.3.1", "ep"), CH("7.3.2", "px"), CH("7.4.1", "cd"), CH("7.4.2", "ss"), CH("7.5.1", "no"), CH("7.5.2", "sc"), CH("7.6.1", "pc"), CH("7.7.1", "sm"),
];
