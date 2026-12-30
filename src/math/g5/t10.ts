// Math mode M9, Grade 5 Topic 10
// ==== Topic 10: Represent and Interpret Data (Common Core 5.MD.B.2). Grade 2 reads line plots of whole lengths, Grade 3 in
// halves and fourths, Grade 4 Topic 11 in eighths (counts, a column's total, line plots from lists in simplest form). Topic
// 10 goes on: line plots of whole numbers where each X stands for a group (how many things in all, "at least" and "at
// most", a fraction of the groups, equal amounts with the same total); line plots in eighths and sixths from lists that
// mix 3/4 and 6/8, marks for unlike denominators, X's worked out first; line plots used with all four operations on
// fractions (cut into unit fractions, a part of a column, the same amount for each one, prices); which mistake someone
// made; and frequency tables (new in the course), read, completed and made from lists, with groups such as 20–29.
// 10.2.1, 10.3.1 and 10.4.1 have units: Metric (meters, liters, kilograms) and US (yards, quarts, pounds), each with its
// own numbers. Introductions use tenths and whole numbers from 11 on. ====
import { type GkChapter, int, pick, type Rnd, shuffled } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import type { CountPic } from "../../render/art-count";
import { by, C, type Cand, cm, D, form, type Gen, I, noBan, Q6, re, type TCand, tq, who, X } from "./shared";
import { add, ans, gcd, K, mul, num, type R, type RC, red, S, small, sub, v } from "./t08";

const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
/** one of two or three question types in the same place of the quiz */
const alt = (...f: Gen[]): Gen => (rnd, level) => pick(rnd, f)(rnd, level);
type Cmp = "at least" | "at most" | "more than" | "less than" | "fewer than";
const hits = (w: Cmp, x: number, t: number) => (w === "at least" ? x >= t : w === "at most" ? x <= t : w === "more than" ? x > t : x < t);
/** the same words with the number itself counted the other way */
const flip = (w: Cmp): Cmp => (w === "at least" ? "more than" : w === "more than" ? "at least" : w === "at most" ? "less than" : "at most");
const incl = (w: Cmp, t: string) => (w === "at least" || w === "at most" ? `"${w[0].toUpperCase()}${w.slice(1)} ${t}" counts ${t} too.` : `"${w[0].toUpperCase()}${w.slice(1)} ${t}" does not count ${t} itself.`);

// ======================= whole numbers: things in groups (line plots and frequency tables) =======================
type G = { e: string; es: string; o: string; os: string; at: string; in: string; sell?: boolean; cut?: boolean };
const GR: G[] = [
  { e: "bag", es: "bags", o: "marble", os: "marbles", at: "in each bag", in: "in", sell: true },
  { e: "tray", es: "trays", o: "muffin", os: "muffins", at: "on each tray", in: "on", sell: true, cut: true },
  { e: "box", es: "boxes", o: "book", os: "books", at: "in each box", in: "in", sell: true },
  { e: "plate", es: "plates", o: "pancake", os: "pancakes", at: "on each plate", in: "on", sell: true, cut: true },
  { e: "game", es: "games", o: "goal", os: "goals", at: "in each game", in: "in" },
  { e: "nest", es: "nests", o: "egg", os: "eggs", at: "in each nest", in: "in" },
  { e: "page", es: "pages", o: "photo", os: "photos", at: "on each page", in: "on" },
];
const grp = (rnd: Rnd, ok: (g: G) => boolean = () => true) => pick(rnd, GR.filter(ok));
/** xs[i] groups have from + i things */
type W = { from: number; xs: number[] };
const N = (P: W) => sum(P.xs), T = (P: W) => sum(P.xs.map((k, i) => k * (P.from + i))), vals = (P: W) => P.xs.flatMap((k, i) => (k ? [P.from + i] : []));
const at = (P: W, n: number) => P.xs[n - P.from] ?? 0;
const cnt = (P: W, w: Cmp, t: number) => sum(P.xs.filter((_, i) => hits(w, P.from + i, t)));
const plot = (rnd: Rnd, ok: (P: W) => boolean = () => true): W => re(() => {
  const P = { from: int(rnd, 0, 4), xs: Array.from({ length: int(rnd, 6, 8) }, () => (rnd() < 0.2 ? 0 : int(rnd, 1, 5))) };
  if (P.from === 0) P.xs[0] = 0;
  return vals(P).length >= 4 && P.xs[P.xs.length - 1] > 0 && N(P) >= 9 && N(P) <= 20 && ok(P) ? P : undefined;
});
const tab = (rnd: Rnd, hi = 12, ok: (P: W) => boolean = () => true): W => re(() => {
  const P = { from: int(rnd, 1, 6), xs: Array.from({ length: int(rnd, 5, 6) }, () => int(rnd, 2, hi)) };
  return ok(P) ? P : undefined;
});
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
type Src = { g: G; P: W; head: string; ex: Partial<Question>; where: string };
const wSrc = (g: G, P: W): Src => ({ g, P, head: `The line plot shows the ${g.os} ${g.at}.`, where: "line plot", ex: { pic: { kind: "flplot", q: 1, from: P.from, to: P.from + P.xs.length - 1, xs: P.xs, w: g.os, of: g.es, flat: true } } });
const freqPic = (g: G, P: W, ask?: number): CountPic => ({ kind: "freq", head: [cap(g.os), "Frequency"], rows: P.xs.map((k, i): [string, number] => [String(P.from + i), k]), ...(ask !== undefined ? { ask } : {}) });
const tSrc = (g: G, P: W, ask?: number): Src => ({ g, P, head: `The frequency table shows the ${g.os} ${g.at}.`, where: "table", ex: { pic: freqPic(g, P, ask) } });
type Mk = (rnd: Rnd, g?: (g: G) => boolean, ok?: (P: W) => boolean) => Src;
const LP: Mk = (rnd, g, ok) => wSrc(grp(rnd, g), plot(rnd, ok));
const FT: Mk = (rnd, g, ok) => tSrc(grp(rnd, g), tab(rnd, 12, ok));
const th = (g: G, n: number) => `${n} ${n === 1 ? g.o : g.os}`;
const allHow = (P: W) => `${vals(P).map((x) => `${at(P, x)} ${X} ${x}`).join(" + ")} = ${T(P)}`;
/** a number of things with enough groups: for a column */
const col = (rnd: Rnd, P: W, lo = 2) => pick(rnd, vals(P).filter((x) => x >= 2 && at(P, x) >= lo));
const hasCol = (lo = 2, n = 1) => (P: W) => vals(P).filter((x) => x >= 2 && at(P, x) >= lo).length >= n;

const wCmp = (mk: Mk): Gen => (rnd, level) => {
  const w = pick<Cmp>(rnd, ["at least", "at most", "more than", "fewer than"]);
  const ok = (P: W) => vals(P).filter((x) => cnt(P, w, x) > 0 && cnt(P, w, x) < N(P) && x > 1);
  const { g, P, head, ex } = mk(rnd, undefined, (P) => ok(P).length > 0), t = pick(rnd, ok(P)), r = cnt(P, w, t);
  const in_ = vals(P).filter((x) => hits(w, x, t));
  return num(level, `${head} How many ${g.es} have ${w} ${t} ${g.os}?`, r, [[cnt(P, flip(w), t), incl(w, String(t))], [N(P) - r, "Those are the others."], [N(P), `That is all the ${g.es}.`], [at(P, t), `That is only the ${g.es} with exactly ${t}.`]], `${in_.length === 1 ? `Only ${in_[0]} fits, and it stands for` : `${in_.join(", ")} fit: ${in_.map((x) => at(P, x)).join(" + ")} =`} ${r} ${r === 1 ? g.e : g.es}.`, ex);
};
const wCol = (mk: Mk): Gen => (rnd, level) => {
  const { g, P, head, ex } = mk(rnd, undefined, hasCol()), t = col(rnd, P), k = at(P, t);
  return num(level, `${head} How many ${g.os} are ${g.in} all the ${g.es} with exactly ${t} ${g.os} together?`, k * t, [[k, `That is the number of ${g.es}, not of ${g.os}.`], [t, `That is one ${g.e} only.`], [k + t, "That adds the two numbers; multiply them."], [(k + 1) * t, `That is one ${g.e} too many.`], [(k - 1) * t, `That is one ${g.e} too few.`]], `${k} ${g.es} have ${t} ${g.os} each: ${k} ${X} ${t} = ${k * t}.`, ex);
};
const wAll = (mk: Mk): Gen => (rnd, level) => {
  const { g, P, head, ex } = mk(rnd), t = T(P), last = vals(P)[vals(P).length - 1];
  return num(level, `${head} How many ${g.os} are ${g.in} all the ${g.es} together?`, t, [[N(P), `That is the number of ${g.es}, not of ${g.os}.`], [sum(vals(P)), `That adds each number only once.`], [t - at(P, last) * last, `That leaves out the ${g.es} with ${last}.`], [t + last, `That is one ${g.e} too many.`], [t + N(P), `That is one too many in each ${g.e}.`]], `${allHow(P)}.`, ex);
};
const wTwo = (mk: Mk): Gen => (rnd, level) => {
  const pr = (P: W) => vals(P).flatMap((a) => vals(P).filter((b) => b !== a && a >= 2 && b >= 1 && at(P, a) >= 2 && at(P, b) >= 2 && at(P, a) * a > at(P, b) * b).map((b) => [a, b]));
  const { g, P, head, ex } = mk(rnd, undefined, (P) => pr(P).length > 0), [a, b] = pick(rnd, pr(P)), [A, B] = [at(P, a) * a, at(P, b) * b];
  return num(level, `${head} How many more ${g.os} are ${g.in} all the ${g.es} with ${th(g, a)} together than ${g.in} all the ${g.es} with ${th(g, b)} together?`, A - B, [[a - b, `That compares one ${g.e} of each kind.`], [at(P, a) - at(P, b), `That compares the numbers of ${g.es}.`], [A, "That is the first total only."], [A + B, "That adds the totals; subtract."], [B, "That is the second total only."]], `${at(P, a)} ${X} ${a} = ${A} and ${at(P, b)} ${X} ${b} = ${B}. ${A} − ${B} = ${A - B}.`, ex);
};
const wFrac = (mk: Mk): Gen => (rnd, level) => {
  const w = pick<Cmp>(rnd, ["at least", "at most", "more than", "fewer than"]);
  const ok = (P: W) => vals(P).filter((x) => { const r = cnt(P, w, x), f = cnt(P, flip(w), x); return x > 1 && r > 0 && r < N(P) && f > 0 && f < N(P); });
  const { g, P, head, ex } = mk(rnd, undefined, (P) => N(P) <= 40 && ok(P).length > 0), t = pick(rnd, ok(P)), r = cnt(P, w, t), n = N(P);
  return ans(level, `${head} What fraction of the ${g.es} have ${w} ${t} ${g.os}?`, [r, n], [[[cnt(P, flip(w), t), n], incl(w, String(t))], [[n - r, n], "That is the fraction of the others."], [[r, n - r], `The denominator is all the ${g.es}, not only the others.`], [[1, vals(P).length], "That counts the numbers, not how often they come."]].filter(([f]) => (f as R)[0] < (f as R)[1]) as RC[], `${r} of the ${n} ${g.es}: ${r}/${n}${gcd(r, n) > 1 ? ` = ${S([r, n])}` : ""}.`, ex);
};
const wShare = (mk: Mk): Gen => (rnd, level) => {
  const { g, P, head, ex } = mk(rnd, (g) => g.e !== "game" && g.e !== "nest", (P) => T(P) % N(P) === 0), t = T(P), n = N(P), vs = vals(P), m = vs.reduce((a, b) => (at(P, b) > at(P, a) ? b : a));
  return num(level, `${head} ${form(rnd, `The ${g.os} are shared equally among the same ${g.es}. How many ${g.os} are ${g.in} each ${g.e} then?`, `The ${g.os} are moved until every ${g.e} has the same number. How many ${g.os} does each ${g.e} have then?`)}`, t / n, [[m, "That is the most common number, not the equal share."], [vs[vs.length - 1], "That is the greatest number, not the equal share."], [vs[0], "That is the least number, not the equal share."], [t / vs.length, `That divides by the number of columns, not by the number of ${g.es}.`]], `${allHow(P)} ${g.os} in ${n} ${g.es}: ${t} ${D} ${n} = ${t / n}.`, ex);
};
const wNew = (mk: Mk): Gen => (rnd, level) => {
  const { g, P, head, ex } = mk(rnd), t = T(P), x = int(rnd, 5, 12), n = N(P);
  return num(level, `${head} One more ${g.e} is not on it yet. With it, there are ${t + x} ${g.os} in all. How many ${g.os} does it have?`, x, [[t + x - n, `That subtracts the number of ${g.es}, not of ${g.os}.`], [t, `That is how many ${g.os} the line plot shows.`], [x + vals(P)[0], `That leaves out one ${g.e} on the line plot.`], [Math.abs(x - vals(P)[0]), `That counts one ${g.e} twice.`]], `The line plot shows ${allHow(P)}. ${t + x} − ${t} = ${x}.`, ex);
};

// ======================= frequency tables, one step =======================
const fMost: Gen = (rnd, level) => {
  const lo = rnd() < 0.4, best = (P: W) => (lo ? Math.min : Math.max)(...P.xs);
  const { g, P, head, ex } = FT(rnd, undefined, (P) => P.xs.filter((k) => k === best(P)).length === 1), m = P.from + P.xs.indexOf(best(P)), other = P.from + P.xs.indexOf((lo ? Math.max : Math.min)(...P.xs));
  return num(level, `${head} Which number of ${g.os} is the ${lo ? "least" : "most"} frequent?`, m, [[best(P), `That is the frequency of ${m}, not the number of ${g.os}.`], [lo ? P.from : P.from + P.xs.length - 1, `That is the ${lo ? "least" : "greatest"} number of ${g.os}, but look at the frequencies.`], [other, `That is the ${lo ? "most" : "least"} frequent one.`]], `The ${lo ? "least" : "greatest"} frequency is ${best(P)}, and it stands under ${m}.`, ex);
};
const fDiff: Gen = (rnd, level) => {
  const pr = (P: W) => vals(P).flatMap((a) => vals(P).filter((b) => at(P, a) > at(P, b) + 1).map((b) => [a, b]));
  const { g, P, head, ex } = FT(rnd, undefined, (P) => pr(P).length > 0), [a, b] = pick(rnd, pr(P)), [A, B] = [at(P, a), at(P, b)];
  return num(level, `${head} How many more ${g.es} have ${th(g, a)} than ${th(g, b)}?`, A - B, [[Math.abs(a - b), `That compares the numbers of ${g.os}; compare the frequencies.`], [A + B, "That adds the frequencies; subtract."], [A, `That is the frequency of ${a} only.`], [B, `That is the frequency of ${b} only.`]], `The frequencies are ${A} and ${B}: ${A} − ${B} = ${A - B}.`, ex);
};
const fN: Gen = (rnd, level) => {
  const { g, P, head, ex } = FT(rnd), n = N(P), k = P.xs[P.xs.length - 1];
  return num(level, `${head} ${form(rnd, `How many ${g.es} are there in all?`, `How many ${g.es} were counted for the table?`)}`, n, [[P.xs.length, "That counts the columns of the table."], [sum(vals(P)), `That adds the numbers of ${g.os}; add the frequencies.`], [T(P), `That is the number of all the ${g.os}, not of the ${g.es}.`], [n - k, "That leaves out the last frequency."]], `Add the frequencies: ${P.xs.join(" + ")} = ${n}.`, ex);
};
const fMiss: Gen = (rnd, level) => {
  const g = grp(rnd), P = tab(rnd), i = int(rnd, 0, P.xs.length - 1), s = tSrc(g, P, i), n = N(P), k = P.xs[i], j = (i + 1) % P.xs.length;
  return num(level, `${s.head} There are ${n} ${g.es} in all. Which frequency is missing?`, k, [[n - k, "That is the sum of the other frequencies."], [k + P.xs[j], `That leaves out the frequency ${P.xs[j]}.`], [P.from + i, `That is the number of ${g.os}, not the frequency.`]], `The other frequencies make ${n - k}, and ${n} − ${n - k} = ${k}.`, s.ex);
};
const fBack: Gen = (rnd, level) => {
  const g = grp(rnd), P = tab(rnd), i = int(rnd, P.from === 1 ? 1 : 0, P.xs.length - 1), s = tSrc(g, P, i), k = P.xs[i], t = P.from + i;
  return num(level, `${s.head} There are ${k * t} ${g.os} ${g.in} all the ${g.es} with ${t} ${g.os} together. Which frequency is missing?`, k, [[k * t, `That is the number of ${g.os}, not of ${g.es}.`], [k * t - t, `That subtracts ${t}; divide by ${t}.`], [t, `That is the number of ${g.os} ${g.in} one ${g.e}.`], [k + 1, `${k + 1} ${X} ${t} is ${(k + 1) * t}, too many.`], [k - 1, `${k - 1} ${X} ${t} is ${(k - 1) * t}, too few.`]], `${k * t} ${D} ${t} = ${k} ${g.es}.`, s.ex);
};

// ======================= frequency tables, more steps =======================
const mOr: Gen = (rnd, level) => {
  const { g, P, head, ex } = FT(rnd), [a, b] = re(() => { const a = pick(rnd, vals(P)), b = pick(rnd, vals(P)); return a < b && a > 1 ? [a, b] : undefined; }), [A, B] = [at(P, a) * a, at(P, b) * b];
  return num(level, `${head} How many ${g.os} are ${g.in} all the ${g.es} with ${a} or ${b} ${g.os} together?`, A + B, [[at(P, a) + at(P, b), `That is the number of ${g.es}, not of ${g.os}.`], [A, `That leaves out the ${g.es} with ${b}.`], [B, `That leaves out the ${g.es} with ${a}.`], [(at(P, a) + at(P, b)) * (a + b), "Multiply each number by its own frequency, then add."], [(at(P, a) + at(P, b)) * b, `Not all of them have ${b}.`]], `${at(P, a)} ${X} ${a} = ${A} and ${at(P, b)} ${X} ${b} = ${B}. ${A} + ${B} = ${A + B}.`, ex);
};
const mShare: Gen = (rnd, level) => {
  const g = grp(rnd, (g) => !!g.cut), P = tab(rnd, 4, (P) => small(12)([T(P), N(P)]) && N(P) <= 16), s = tSrc(g, P), t = T(P), n = N(P);
  return ans(level, `${s.head} All the ${g.os} are shared equally among the same ${g.es}, and a ${g.o} can be cut. How many ${g.os} are ${g.in} each ${g.e} then?`, [t, n], [[[t, P.xs.length], `That divides by the number of columns, not by the number of ${g.es}.`], [[sum(vals(P)), P.xs.length], "That takes each number only once and forgets the frequencies."], [K(Math.floor(t / n)), "The rest must be shared too."], [[t, n + 1], `That shares among ${n + 1} ${g.es}.`]], `${allHow(P)} ${g.os} on ${n} ${g.es}: ${t} ${D} ${n} = ${S([t, n])}.`, s.ex);
};
const mMoney: Gen = (rnd, level) => {
  const w = pick<Cmp>(rnd, ["at least", "more than"]), fit = (P: W) => vals(P).filter((x) => { const f = vals(P).filter((y) => hits(w, y, x)).length; return f === 2 || f === 3; });
  const { g, P, head, ex } = FT(rnd, (g) => !!g.sell, (P) => fit(P).length > 0), t = pick(rnd, fit(P)), c = int(rnd, 2, 5), l = vals(P).filter((x) => hits(w, x, t)), all = sum(l.map((x) => x * at(P, x))), k = cnt(P, w, t);
  const f = vals(P).filter((x) => hits(flip(w), x, t)), other = sum(f.map((x) => x * at(P, x)));
  return num(level, `${head} Each ${g.o} costs $${c}. How many dollars do all the ${g.os} ${g.in} the ${g.es} with ${w} ${t} ${g.os} cost together?`, all * c, [[k * c, `That pays for ${g.es}, not for ${g.os}.`], [all, `That is the number of ${g.os}, not the dollars.`], [other * c, incl(w, String(t))], [T(P) * c, `That is the price of all the ${g.os}.`]], `${l.map((x) => `${at(P, x)} ${X} ${x}`).join(" + ")} = ${all} ${g.os}, and ${all} ${X} ${c} = ${cm(all * c)}.`, ex);
};
const mMiss: Gen = (rnd, level) => {
  const g = grp(rnd), P = tab(rnd, 9), i = int(rnd, P.from === 1 ? 1 : 0, P.xs.length - 1), s = tSrc(g, P, i), t = T(P), k = P.xs[i], x = P.from + i;
  return num(level, `${s.head} There are ${t} ${g.os} ${g.in} all the ${g.es} together. Which frequency is missing?`, k, [[k * x, `That is how many ${g.os} are missing; divide by ${x}.`], [t - (N(P) - k), `That subtracts the numbers of ${g.es}, not of ${g.os}.`], [x, `That is the number of ${g.os}, not the frequency.`], [k + 1, `Then there would be ${t + x} ${g.os}.`], [k - 1, `Then there would be ${t - x} ${g.os}.`]], `The other ${g.es} have ${t - k * x} ${g.os}. ${t} − ${t - k * x} = ${k * x}, and ${k * x} ${D} ${x} = ${k}.`, s.ex);
};

// ======================= frequency tables from lists =======================
const small5 = (rnd: Rnd): W => re(() => { const P = { from: int(rnd, 2, 14), xs: Array.from({ length: 4 }, () => int(rnd, 1, 5)) }; return N(P) >= 10 && N(P) <= 14 && new Set(P.xs).size >= 3 ? P : undefined; });
const listW = (rnd: Rnd, P: W) => shuffled(rnd, P.xs.flatMap((k, i) => Array.from({ length: k }, () => P.from + i)));
const LH = (g: G, l: number[]) => `These are the numbers of ${g.os} ${g.at}: ${l.join(", ")}.`;
const cOne: Gen = (rnd, level) => {
  const g = grp(rnd), P = small5(rnd), t = pick(rnd, vals(P)), k = at(P, t), n = at(P, t + 1) || at(P, t - 1);
  return num(level, `${LH(g, listW(rnd, P))} ${form(rnd, `In a frequency table, what is the frequency of ${t}?`, `Which frequency goes under ${t} in a frequency table?`)}`, k, [[t, "That is the number itself, not how often it comes."], [n, `That is the frequency of ${at(P, t + 1) ? t + 1 : t - 1}.`], [N(P), "That counts the whole list."], [k + 1, "That is one too many."]], `${t} is in the list ${k} ${k === 1 ? "time" : "times"}.`);
};
const cRow: Gen = (rnd, level) => {
  const g = grp(rnd), P = re(() => { const P = small5(rnd); return P.xs.join() !== [...P.xs].reverse().join() ? P : undefined; }), j = int(rnd, 0, 2), s = (x: number[]) => x.join(", ");
  const mv = (d: number) => P.xs.map((k, i) => (i === j ? k + d : i === j + 1 ? k - d : k)), l = [P.from, P.from + 1, P.from + 2];
  const cs = ([[s([...P.xs].reverse()), "The frequencies are in the opposite order."], [s(mv(1)), `One ${P.from + j + 1} was counted as ${P.from + j}.`], [s(mv(-1)), `One ${P.from + j} was counted as ${P.from + j + 1}.`], [s(P.xs.map((k, i) => (i === j ? k + 1 : k))), `${P.from + j} was counted once too often.`], [s(P.xs.map((k, i) => (i === 3 ? k + 1 : k))), `${P.from + 3} was counted once too often.`]] as TCand[]).filter(([o]) => !/\b0\b/.test(o));
  return tq(level, `${LH(g, listW(rnd, P))} A frequency table has the columns ${s(l)} and ${P.from + 3}. Which frequencies go under them, in this order?`, s(P.xs), cs.filter(([o], i) => o !== s(P.xs) && cs.findIndex(([y]) => y === o) === i), `Count each number in the list. The frequencies add up to ${N(P)}, as many as the list has numbers.`);
};
const cWrong: Gen = (rnd, level) => {
  const g = grp(rnd), P = small5(rnd), i = int(rnd, 0, 3), d = P.xs[i] > 1 && rnd() < 0.5 ? -1 : 1, B = { ...P, xs: P.xs.map((k, j) => (j === i ? k + d : k)) };
  return num(level, `${LH(g, listW(rnd, P))} One frequency in the table is wrong. Under which number of ${g.os} is it?`, P.from + i, shuffled(rnd, [0, 1, 2, 3].filter((j) => j !== i).map((j): Cand => [P.from + j, `${P.from + j} is in the list ${P.xs[j]} ${P.xs[j] === 1 ? "time" : "times"}, as the table says.`])), `${P.from + i} is in the list ${P.xs[i]} ${P.xs[i] === 1 ? "time" : "times"}, but the table says ${B.xs[i]}.`, { pic: freqPic(g, B) });
};
const cLeft: Gen = (rnd, level) => {
  const g = grp(rnd), P = small5(rnd), i = re(() => { const i = int(rnd, 0, 3); return P.xs[i] > 1 ? i : undefined; }), B = { ...P, xs: P.xs.map((k, j) => (j === i ? k - 1 : k)) };
  return num(level, `${LH(g, listW(rnd, P))} The table is not finished: one number of the list is not counted yet. Which number is it?`, P.from + i, shuffled(rnd, [0, 1, 2, 3].filter((j) => j !== i).map((j): Cand => [P.from + j, `Every ${P.from + j} of the list is in the table.`])), `${P.from + i} is in the list ${P.xs[i]} times, but the table says ${B.xs[i]}.`, { pic: freqPic(g, B) });
};
// groups of ten: 20–29 holds 20 and 29
const WHO10 = [["the points of a basketball team in its games", "Points"], ["the ages of the singers in a choir", "Age"], ["the minutes some students read on Sunday", "Minutes"]];
const gName = (a: number) => `${a}–${a + 9}`;
type Ten = { a: number; l: number[]; xs: number[] };
const tens = (rnd: Rnd, n: number, i0?: number): Ten => re(() => {
  const a = 10 * int(rnd, 1, 4), l = Array.from({ length: n }, () => { const d = int(rnd, 0, 3), r = rnd(); return a + 10 * d + (r < 0.25 ? 0 : r < 0.45 ? 9 : int(rnd, 1, 8)); });
  const xs = [0, 1, 2, 3].map((d) => l.filter((x) => Math.floor((x - a) / 10) === d).length);
  return xs.every((k) => k > 0) && (i0 === undefined || (l.includes(a + 10 * i0) && l.includes(a + 10 * i0 + 10))) ? { a, l, xs } : undefined;
});
const tPic = (h: string, t: Ten, ask?: number): CountPic => ({ kind: "freq", head: [h, "Frequency"], rows: t.xs.map((k, i): [string, number] => [gName(t.a + 10 * i), k]), ...(ask !== undefined ? { ask } : {}) });
const cGroup: Gen = (rnd, level) => {
  const [w, h] = pick(rnd, WHO10), i = int(rnd, 0, 2), t = tens(rnd, int(rnd, 10, 12), i), lo = t.a + 10 * i, k = t.xs[i], no = (y: number) => t.l.filter((x) => x === y).length;
  return num(level, `These are ${w}: ${t.l.join(", ")}. The frequency table puts them into groups. Which frequency is missing?`, k, [[k - no(lo), `${lo} belongs to the group ${gName(lo)} too.`], [k + no(lo + 10), `${lo + 10} belongs to the next group.`], [k - no(lo + 9), `${lo + 9} belongs to the group ${gName(lo)} too.`], [t.xs[i + 1], `That is the frequency of ${gName(lo + 10)}.`]], `The group ${gName(lo)} has ${t.l.filter((x) => x >= lo && x <= lo + 9).sort((a, b) => a - b).join(", ")}: ${k} ${k === 1 ? "number" : "numbers"}.`, { pic: tPic(h, t, i) });
};
const cMore: Gen = (rnd, level) => {
  const [w, h] = pick(rnd, WHO10), t = tens(rnd, int(rnd, 14, 24)), i = int(rnd, 0, 2), lo = t.a + 10 * i;
  const nw = re(() => { const l = shuffled(rnd, [pick(rnd, [lo, lo + 9]), lo + 10, int(rnd, t.a, t.a + 39), int(rnd, t.a, t.a + 39)]); return new Set(l).size === 4 ? l : undefined; }), up = nw.filter((x) => x >= lo && x <= lo + 9).length, k = t.xs[i];
  return num(level, `The frequency table shows ${w}. Then 4 more numbers come: ${nw.join(", ")}. What is the new frequency of the group ${gName(lo)}?`, k + up, [[k, "The new numbers must be counted too."], [k + 4, "Not all the new numbers belong to this group."], [k + up + 1, `${lo + 10} belongs to the next group.`], [up, "That counts only the new numbers."], [k + up - 1, `The group goes from ${lo} to ${lo + 9}, and both belong to it.`]], `${up} of the new numbers ${up === 1 ? "is" : "are"} from ${lo} to ${lo + 9}: ${k} + ${up} = ${k + up}.`, { pic: tPic(h, t) });
};

// ======================= line plots with fractions =======================
let US = false;
type Fc = { e: string; es: string; p: string; u: string; us: string; st: string };
const c_ = (e: string, p: string, m: string, y: string, st: string): Fc => ({ e, es: e === "box" ? "boxes" : `${e}s`, p, u: US ? y : m, us: `${US ? y : m}s`, st });
const fc = (rnd: Rnd) => pick(rnd, [c_("piece", "of", "meter", "yard", "ribbon"), c_("piece", "of", "meter", "yard", "wire"), c_("jug", "with", "liter", "quart", "juice"), c_("can", "with", "liter", "quart", "paint"), c_("bag", "of", "kilogram", "pound", "rice"), c_("box", "of", "kilogram", "pound", "clay")]);
/** xs[i] X's over (from + i)/q, 9 marks from a whole number on */
type Fp = { q: number; from: number; xs: number[] };
const ts = (F: Fp) => F.xs.flatMap((k, i) => Array.from({ length: k }, () => F.from + i)), fN_ = (F: Fp) => sum(F.xs), fT = (F: Fp): R => [sum(ts(F)), F.q];
const cols = (F: Fp) => F.xs.flatMap((k, i) => (k ? [F.from + i] : [])), kAt = (F: Fp, t: number) => F.xs[t - F.from] ?? 0;
const fplot = (rnd: Rnd, lo: number, hi: number, ok: (F: Fp) => boolean = () => true, q0?: number): Fp => re(() => {
  const q = q0 ?? pick(rnd, [8, 6]), from = q * pick(rnd, US ? [0, 2] : [0, 1]), xs = Array.from({ length: 9 }, (_, i) => (from + i === 0 || rnd() < 0.45 ? 0 : int(rnd, 1, 3))), F = { q, from, xs };
  return sum(xs) >= lo && sum(xs) <= hi && cols(F).length >= 3 && ok(F) ? F : undefined;
});
const V = (F: Fp, t: number) => S([t, F.q]);
const amt = (c: Fc, r: R) => `${S(r)} ${v(r) <= 1 ? c.u : c.us}`;
const of = (c: Fc, F: Fp, t: number) => `${c.es} ${c.p} ${amt(c, [t, F.q])}`;
const fpic = (c: Fc, F: Fp): Partial<Question> => ({ pic: { kind: "flplot", q: F.q, from: F.from, to: F.from + 8, xs: F.xs, w: c.us, of: "amounts", flat: true } });
/** a measurement as people write it down: 6/8 for 3/4 now and then */
const rough = (rnd: Rnd, F: Fp, t: number, p = 0.5) => { const w = Math.floor(t / F.q), r = t % F.q, d = pick(rnd, F.q === 8 ? [8, 4] : [6]); return r && rnd() < p && (r * d) % F.q === 0 ? `${w ? `${w} ` : ""}${(r * d) / F.q}/${d}` : V(F, t); };
const listF = (rnd: Rnd, F: Fp) => shuffled(rnd, ts(F)).map((t) => rough(rnd, F, t)).join(", ");
const FH = (c: Fc) => `The line plot shows the ${c.us} of ${c.st} in each ${c.e}.`;
const FL = (c: Fc, p: string, n: number, l: string) => `${p} measures ${n} ${c.es} of ${c.st}, in ${c.us}: ${l}.`;
/** the data as a picture or as a list to make a line plot from */
const fsrc = (rnd: Rnd, c: Fc, F: Fp): [string, Partial<Question>] => (rnd() < 0.5 ? [FH(c), fpic(c, F)] : [`${FL(c, who(rnd), fN_(F), listF(rnd, F))} Make a line plot of the data.`, {}]);
const fHow = (F: Fp, l = cols(F)) => { const tot: R = [sum(l.map((t) => t * kAt(F, t))), F.q]; return l.length === 1 && kAt(F, l[0]) === 1 ? S(tot) : `${l.map((t) => (kAt(F, t) === 1 ? V(F, t) : `${kAt(F, t)} ${X} ${V(F, t)}`)).join(" + ")} = ${S(tot)}`; };
const big = (F: Fp) => cols(F).filter((t) => kAt(F, t) >= 2);
const one = (F: Fp): R => [1, F.q];

// ---- 10.2.1 make line plots ----
const kOver: Gen = (rnd, level) => {
  const c = fc(rnd), F = fplot(rnd, 7, 9, (F) => big(F).some((t) => t % F.q && gcd(t % F.q, F.q) > 1)), t = pick(rnd, big(F).filter((t) => t % F.q && gcd(t % F.q, F.q) > 1)), k = kAt(F, t);
  const oth = rough(rnd, { ...F }, t, 1), alt2 = oth === V(F, t) ? `${Math.floor(t / F.q) ? `${Math.floor(t / F.q)} ` : ""}${t % F.q}/${F.q}` : oth, s = int(rnd, 1, k - 1);
  const l = shuffled(rnd, [...ts(F).filter((x) => x !== t).map((x) => rough(rnd, F, x)), ...Array.from({ length: k }, (_, i) => (i < s ? V(F, t) : alt2))]);
  const nb = [t - 1, t + 1].filter((x) => kAt(F, x) > 0).map((x): Cand => [kAt(F, x), `That is how many go over ${V(F, x)}.`]);
  return num(level, `${FL(c, who(rnd), l.length, l.join(", "))} In a line plot with a mark every ${S(one(F))} ${c.u}, how many X's go over ${V(F, t)}?`, k, [[s, `${alt2} is the same amount as ${V(F, t)}.`], [l.length, "That is the whole list."], ...nb], `${V(F, t)} and ${alt2} are equal, so the list has this amount ${k} times.`);
};
const kList: Gen = (rnd, level) => {
  const c = fc(rnd), F = fplot(rnd, 4, 4, (F) => big(F).length === 1), l = ts(F), d = big(F)[0], s = (x: number[], r = shuffled(rnd, x)) => r.map((t) => V(F, t)).join(", "), key = (x: number[]) => [...x].sort((a, b) => a - b).join();
  // one measurement of the list changed into another one: the same amount as another X, or one or two marks beside
  const rep = (a: number, b: number): [number[], string] => { const x = [...l]; x[x.indexOf(a)] = b; return [x, `This list has ${V(F, b)} once too often and ${V(F, a)} once too few.`]; };
  const cs = shuffled(rnd, cols(F).flatMap((a) => [...cols(F).filter((b) => b !== a), a - 1, a + 1, a - 2, a + 2].filter((b) => b > F.from && b <= F.from + 8).map((b) => rep(a, b))));
  const ok = cs.filter(([x], i) => key(x) !== key(l) && cs.findIndex(([y]) => key(y) === key(x)) === i).map(([x, t]): TCand => [s(x), t]);
  return tq(level, `${FH(c)} Which list of measurements does it show?`, s(l), ok, `There are 2 X's over ${V(F, d)} and 1 X over ${cols(F).filter((t) => t !== d).map((t) => V(F, t)).join(" and ")}.`, fpic(c, F));
};
const kStep: Gen = (rnd, level) => {
  const c = fc(rnd), [a, b] = pick(rnd, [[2, 3], [3, 4], [4, 6], [2, 5], [3, 8], [6, 8], [4, 5]]), L = (a * b) / gcd(a, b);
  const l = re(() => { const x = [a, a, b, b, a, b].map((n): R => re(() => { const t = int(rnd, 1, 2 * n - 1); return gcd(t, n) === 1 ? [t, n] : undefined; })); return new Set(x.map(S)).size >= 4 && x.map(([t, n]) => (t * L) / n).reduce(gcd) === 1 ? shuffled(rnd, x) : undefined; });
  const miss = (n: number) => { const x = l.find(([t, d]) => (t * n) % d)!; return `${S(x)} would fall between two marks.`; };
  return ans(level, `${FL(c, who(rnd), l.length, l.map(S).join(", "))} The line plot starts at 0, every measurement must be on a mark, and the marks are as far apart as possible. How far apart are they, in ${c.us}?`, [1, L], [[[1, b], miss(b)], [[1, a], miss(a)], ...(a * b !== L ? [[[1, a * b], "Every measurement fits, but the marks can be farther apart."] as RC] : []), [[1, 2 * L], "Every measurement fits, but the marks can be farther apart."], ...((a + b) % L && l.some(([t, d]) => (t * (a + b)) % d) ? [[[1, a + b], miss(a + b)] as RC] : [])], `${L} is the least common multiple of the denominators, so every measurement is a number of parts of ${S([1, L])}.`);
};
const kPut: Gen = (rnd, level) => {
  const c = fc(rnd), nm = who(rnd), q = pick(rnd, [8, 6]), F = { q } as Fp, mk = `On a line plot, there is a mark every ${S([1, q])} ${c.u}.`;
  if (rnd() < 0.5) {
    const [a, b] = re(() => { const a = int(rnd, q + 1, 3 * q - 1), b = int(rnd, 1, q - 1); return a % q && red([a, q])[1] !== red([b, q])[1] && a - b > 1 ? [a, b] : undefined; });
    return ans(level, `${mk} ${nm} takes ${amt(c, [b, q])} of ${c.st} from a ${c.e} ${c.p} ${amt(c, [a, q])}. Over which mark does the X for the rest go?`, [a - b, q], [[[a + b, q], "That adds; the rest is smaller."], [[a, q], "That is the amount before."], [[a - b - 1, q], "That is one mark too far to the left."], [[a - b + 1, q], "That is one mark too far to the right."]], `${V(F, a)} − ${V(F, b)} = ${V(F, a - b)}.`);
  }
  const [w, n] = re(() => { const w = int(rnd, 2, 9), n = int(rnd, 3, 8); return w % n && (w * q) % n === 0 ? [w, n] : undefined; });
  return ans(level, `${mk} ${w} ${c.us} of ${c.st} are divided equally into ${n} ${c.es}. Over which mark do the ${n} X's for these ${c.es} go?`, [w, n], [[[n, w], `That is ${n} ${D} ${w}: the numbers are swapped.`], [[1, n], `That is the share of 1 ${c.u}, not of ${w}.`], [K(w), "That is the amount of all of them together."], [[w, n + 1], `That divides by ${n + 1}.`]], `${w} ${D} ${n} = ${S([w, n])}, the same for each ${c.e}.`);
};
const kWrong: Gen = (rnd, level) => {
  const c = fc(rnd), F = fplot(rnd, 6, 8), i = re(() => { const i = int(rnd, 0, 8); return F.xs[i] ? i : undefined; }), j = re(() => { const j = i + pick(rnd, [-2, -1, 1, 2]); return j >= 0 && j <= 8 && F.from + j > 0 ? j : undefined; });
  const B = { ...F, xs: F.xs.map((k, x) => (x === i ? k - 1 : x === j ? k + 1 : k)) }, t = F.from + i, z = F.from + j;
  return ans(level, `${FL(c, who(rnd), fN_(F), listF(rnd, F))} One X is over the wrong mark. Over which mark should it be?`, [t, F.q], [[[z, F.q], "The wrong X is there now; it must move."], ...shuffled(rnd, cols(F).filter((x) => x !== t && x !== z).map((x): RC => [[x, F.q], `${V(F, x)} already has all its X's.`]))], `In the list, ${V(F, t)} stands ${kAt(F, t) === 1 ? "once" : `${kAt(F, t)} times`}, but the line plot shows ${kAt(B, t) === 0 ? "no X" : kAt(B, t) === 1 ? "1 X" : `${kAt(B, t)} X's`} there.`, fpic(c, B));
};
const kLast: Gen = (rnd, level) => {
  const c = fc(rnd), F = fplot(rnd, 3, 5), t = F.from + int(rnd, 1, 8), all: R = add(fT(F), [t, F.q]), n = fN_(F) + 1;
  return ans(level, `${FH(c)} One X is missing. All ${n} ${c.es} together have ${amt(c, all)}. Over which mark does the last X go?`, [t, F.q], [[fT(F), "That is the total of the X's you see."], [sub(all, [sum(cols(F)), F.q]), "That adds each mark only once; add every X."], [sub(all, sub(fT(F), [cols(F)[0], F.q])), "That leaves out one X."], [[t + 1, F.q], "That is one mark too far to the right."], [[t - 1, F.q], "That is one mark too far to the left."]], `The X's you see make ${fHow(F)}. ${S(all)} − ${S(fT(F))} = ${V(F, t)}.`, fpic(c, F));
};

// ---- 10.3.1 make and use line plots: the four operations ----
const inAll = (c: Fc, w: string) => `How many ${c.us} of ${c.st} are in all the ${w} together?`;
const iDiff: Gen = (rnd, level) => {
  const c = fc(rnd), F = fplot(rnd, 7, 9, (F) => { const l = cols(F); return l[l.length - 1] - l[0] >= 3; }), l = cols(F), h = l[l.length - 1], o = l[0];
  return ans(level, `${FL(c, who(rnd), fN_(F), listF(rnd, F))} Make a line plot of the data. How many ${c.us} are between the first X and the last X?`, [h - o, F.q], [[[h - o + 1, F.q], "That counts the marks; count the spaces between them."], [[h, F.q], "That is the greatest amount itself."], [[h + o, F.q], "That adds them; subtract."], [[h - o - 1, F.q], "That is one space too few."]], `The first X is over ${V(F, o)} and the last over ${V(F, h)}: ${V(F, h)} − ${V(F, o)} = ${S([h - o, F.q])}.`);
};
const iCol: Gen = (rnd, level) => {
  const c = fc(rnd), F = fplot(rnd, 7, 9, (F) => big(F).some((t) => t % F.q)), [h, x] = fsrc(rnd, c, F), t = pick(rnd, big(F).filter((t) => t % F.q)), k = kAt(F, t);
  return ans(level, `${h} ${inAll(c, of(c, F, t))}`, [k * t, F.q], [[[t, F.q], `That is one ${c.e}; there are ${k}.`], [[(k + 1) * t, F.q], `That is one ${c.e} too many.`], [add(K(k), [t, F.q]), "That adds the two numbers; multiply them."], [[t, k * F.q], `That divides by ${k}; multiply.`]], `${k} ${X} ${V(F, t)} = ${S([k * t, F.q])}.`, x);
};
const iCut: Gen = (rnd, level) => {
  const c = fc(rnd), dens = (F: Fp) => (F.q === 8 ? [4, 8] : [3, 6]), fit = (F: Fp) => big(F).flatMap((t) => dens(F).filter((d) => t % F.q && (t * d) % F.q === 0 && t * d !== F.q).map((d) => [t, d]));
  const F = fplot(rnd, 7, 9, (F) => fit(F).length > 0), [h, x] = fsrc(rnd, c, F), [t, d] = pick(rnd, fit(F)), k = kAt(F, t), n = (t * d) / F.q;
  return num(level, `${h} The ${c.st} from all the ${of(c, F, t)} is divided into parts of 1/${d} ${c.u}. How many parts are there?`, k * n, [[n, `That is from one ${c.e}; there are ${k}.`], [k * d, `That is as if each ${c.e} had 1 ${c.u}.`], [k * n + d, `That is one ${c.u} too much.`], [k * n - n, `That leaves out one ${c.e}.`], [k + d, "That adds."]], `${k} ${X} ${V(F, t)} = ${S([k * t, F.q])}, and ${S([k * t, F.q])} ${D} 1/${d} = ${k * n}.`, x);
};
const iPart: Gen = (rnd, level) => {
  const c = fc(rnd), nm = who(rnd), F = fplot(rnd, 7, 9, (F) => big(F).some((t) => t % F.q)), [h, x] = [FH(c), fpic(c, F)], t = pick(rnd, big(F).filter((t) => t % F.q)), k = kAt(F, t), A: R = [k * t, F.q];
  const f = re(() => { const n = int(rnd, 3, 5), f: R = [int(rnd, 2, n - 1), n]; return red(mul(f, A))[1] <= 24 ? f : undefined; });
  return ans(level, `${h} ${nm} uses ${S(f)} of the ${c.st} from all the ${of(c, F, t)}. How many ${c.us} does ${nm} use?`, mul(f, A), [[mul(f, [t, F.q]), `That is ${S(f)} of one ${c.e}; there are ${k}.`], [mul(sub(K(1), f), A), "That is the part that is left."], [A, `That is all of it, not ${S(f)} of it.`], [mul([1, f[1]], A), `That is only 1/${f[1]} of it.`]], `${k} ${X} ${V(F, t)} = ${S(A)}, and ${S(f)} ${X} ${S(A)} = ${S(mul(f, A))}.`, x);
};
const shareQ = (c: Fc) => `If the same total were shared equally, how many ${c.us} would each ${c.e} have?`;
const iShare: Gen = (rnd, level) => {
  const c = fc(rnd), F = fplot(rnd, 5, 8, (F) => { const s = red([sum(ts(F)), F.q * fN_(F)]); return s[1] > 1 && s[1] <= 24; }), n = fN_(F), l = cols(F), m = l.reduce((a, b) => (kAt(F, b) > kAt(F, a) ? b : a)), T_ = fT(F);
  return ans(level, `${FH(c)} ${shareQ(c)}`, mul(T_, [1, n]), [[mul(T_, [1, l.length]), `That divides by the ${l.length} marks with X's, not by the ${n} X's.`], [[m, F.q], "That is the amount with the most X's, not the equal share."], [T_, "That is the total; now divide it."], [[l[0] + l[l.length - 1], 2 * F.q], "That is halfway between the least and the greatest amount."]], `The total is ${fHow(F)}, and there are ${n} X's: ${S(T_)} ${D} ${n} = ${S(mul(T_, [1, n]))}.`, fpic(c, F));
};
const iCost: Gen = (rnd, level) => {
  const c = fc(rnd), F = fplot(rnd, 7, 9, (F) => big(F).some((t) => t % F.q)), [h, x] = fsrc(rnd, c, F), t = pick(rnd, big(F).filter((t) => t % F.q)), k = kAt(F, t), g = red([k * t, F.q]);
  const p = re(() => { const p = int(rnd, 2, 24); return p % g[1] === 0 ? p : undefined; }), a = (p * g[0]) / g[1];
  return num(level, `${h} One ${c.u} of ${c.st} costs $${p}. How many dollars does the ${c.st} from all the ${of(c, F, t)} cost?`, a, [[k * p, `That is as if each ${c.e} had 1 ${c.u}.`], [(p * t) / F.q, `That is the price of one ${c.e}; there are ${k}.`], [p * k * Math.ceil(t / F.q), "That rounds each amount up to a whole number."], [a + p, `That is one ${c.u} too much.`], [a - p, `That is one ${c.u} too little.`]], `${k} ${X} ${V(F, t)} = ${S(g)}, and ${S(g)} ${X} ${p} = ${a}.`, x);
};

// ---- 10.4.1 more steps, and which mistake? ----
const CMPS: Cmp[] = ["at least", "at most", "more than", "less than"];
const fcnt = (F: Fp, w: Cmp, t: number) => ts(F).filter((x) => hits(w, x, t)).length;
const rTrue: Gen = (rnd, level) => {
  const c = fc(rnd), use = (F: Fp) => cols(F).filter((t) => CMPS.every((w) => fcnt(F, w, t) > 0)), F = fplot(rnd, 8, 11, (F) => use(F).length >= 2);
  const g = re(() => { const w = pick(rnd, CMPS), t = pick(rnd, use(F)); return { w, t }; }), s = (w: Cmp, t: number, n: number) => `${cap(w)} ${amt(c, [t, F.q])}: ${n}`;
  const bad = shuffled(rnd, CMPS.filter((w) => w !== g.w)).map((w): TCand => { const t = pick(rnd, use(F)); return [s(w, t, fcnt(F, flip(w), t)), `${incl(w, V(F, t))} It is ${fcnt(F, w, t)}.`]; });
  return tq(level, `${FH(c)} Which count of the ${c.es} is right?`, s(g.w, g.t, fcnt(F, g.w, g.t)), bad, incl(g.w, V(F, g.t)), fpic(c, F));
};
const rSide: Gen = (rnd, level) => {
  const c = fc(rnd), w = pick(rnd, CMPS), fit = (F: Fp) => cols(F).filter((t) => { const n = fcnt(F, w, t); return n >= 2 && n <= 4 && cols(F).filter((x) => hits(w, x, t)).length >= 2; });
  const F = fplot(rnd, 7, 10, (F) => fit(F).length > 0), t = pick(rnd, fit(F)), l = ts(F).filter((x) => hits(w, x, t)), o = ts(F).filter((x) => hits(flip(w), x, t)), all = sum(ts(F));
  return ans(level, `${FH(c)} ${inAll(c, `${c.es} ${c.p} ${w} ${amt(c, [t, F.q])}`)}`, [sum(l), F.q], [[[sum(o), F.q], incl(w, V(F, t))], [[all - sum(l), F.q], "Those are the others."], [[sum([...new Set(l)]), F.q], "That adds each mark only once; add every X."], [[all, F.q], `That is the total of all the ${c.es}.`]], `Add ${l.length} X's: ${fHow(F, cols(F).filter((x) => hits(w, x, t)))}.`, fpic(c, F));
};
const distinct = (l: R[]) => l.every((a, i) => a[0] > 0 && l.every((b, j) => i === j || Math.abs(v(a) - v(b)) > 1e-9));
/** a worked answer of someone and four texts: which mistake is it, or none? */
const which = (rnd: Rnd, level: Level, q: (x: R) => string, l: [R, string, string][], end: string, extra: Partial<Question>) => {
  const [x, a, w] = pick(rnd, l);
  return tq(level, q(x), a, shuffled(rnd, l.filter(([, b]) => b !== a)).map(([y, b]): TCand => [b, `Then the answer would be ${S(y)}.`]), `${w} ${end}`, extra);
};
const rTotal: Gen = (rnd, level) => {
  const c = fc(rnd), nm = who(rnd), mk = (F: Fp): R[] => { const l = cols(F); return [fT(F), [sum(l), F.q], K(fN_(F)), [sum(ts(F)) - l[l.length - 1], F.q]]; }, F = fplot(rnd, 5, 8, (F) => distinct(mk(F))), [a, b, d, e] = mk(F);
  return which(rnd, level, (x) => `${FH(c)} ${nm} says that the total is ${amt(c, x)}. What is ${nm}'s mistake?`, [[a, "There is no mistake", "This is the right total."], [b, "Each mark was added only once", "Marks with more X's must be added more than once."], [d, "The X's were counted, not added", `${S(d)} is only the number of ${c.es}.`], [e, "The last X was left out", `The X over ${V(F, cols(F)[cols(F).length - 1])} is missing.`]], `The total is ${fHow(F)}.`, fpic(c, F));
};
const rShare: Gen = (rnd, level) => {
  const c = fc(rnd), nm = who(rnd), mk = (F: Fp): R[] => { const l = cols(F), t = fT(F); return [mul(t, [1, fN_(F)]), mul(t, [1, l.length]), [l[0] + l[l.length - 1], 2 * F.q], t]; }, F = fplot(rnd, 5, 8, (F) => distinct(mk(F)) && mk(F).every((r) => red(r)[1] <= 24) && cols(F).length < fN_(F)), [a, b, d, e] = mk(F), n = fN_(F);
  return which(rnd, level, (x) => `${FH(c)} ${nm} shares the total equally among the ${c.es} and gets ${amt(c, x)} for each. What is ${nm}'s mistake?`, [[a, "There is no mistake", "This is the right share."], [b, "Divided by the marks with X's", "Each X is one share, not each mark."], [d, "Took the middle of the two ends", "The X's between the ends count too."], [e, "Did not divide the total", "This is the total, not one share."]], `The total is ${fHow(F)}, and ${S(e)} ${D} ${n} = ${S(a)}.`, fpic(c, F));
};
const rNeed: Gen = (rnd, level) => {
  const c = fc(rnd), F = fplot(rnd, 4, 6), T_ = fT(F), w = Math.ceil(v(T_)) + int(rnd, 1, 3);
  return ans(level, `${FH(c)} How many more ${c.us} are needed to have ${w} ${c.us} in all?`, sub(K(w), T_), [[sub(K(w), [sum(cols(F)), F.q]), "That adds each mark only once; add every X."], [T_, "That is what is there now, not what is needed."], [add(sub(K(w), T_), K(1)), `That is 1 ${c.u} too much.`], [K(Math.abs(w - fN_(F))), `That subtracts the number of ${c.es}.`]], `Now there are ${fHow(F)}. ${w} − ${S(T_)} = ${S(sub(K(w), T_))}.`, fpic(c, F));
};
const rMore: Gen = (rnd, level) => {
  const c = fc(rnd), F = fplot(rnd, 4, 7), n = fN_(F), T_ = fT(F), a: R = pick(rnd, F.q === 8 ? [[1, 2], [1, 4], [3, 4], [1, 3]] : [[1, 2], [1, 3], [2, 3], [1, 4]]), r = add(T_, mul(K(n), a));
  return ans(level, `${FH(c)} Then each ${c.e} gets ${amt(c, a)} more. How many ${c.us} are there in all now?`, r, [[add(T_, a), `That adds ${S(a)} only once, but there are ${n} ${c.es}.`], [T_, "That is the total before."], [mul(K(n), a), "That is only what was added."], [add(T_, mul(K(cols(F).length), a)), `That adds it once for each mark, not for each ${c.e}.`]], `Before: ${fHow(F)}. ${n} ${X} ${S(a)} = ${S(mul(K(n), a))} is added. ${S(T_)} + ${S(mul(K(n), a))} = ${S(r)}.`, fpic(c, F));
};
const rSell: Gen = (rnd, level) => {
  const c = fc(rnd), w = pick<Cmp>(rnd, ["at least", "more than"]), fit = (F: Fp) => cols(F).filter((t) => { const n = fcnt(F, w, t); return n >= 2 && n <= 4; });
  const F = fplot(rnd, 7, 10, (F) => fit(F).length > 0), t = pick(rnd, fit(F)), l = ts(F).filter((x) => hits(w, x, t)), o = ts(F).filter((x) => hits(flip(w), x, t)), n = sum(l), p = int(rnd, 2, 5);
  return num(level, `${FH(c)} The ${c.st} from all the ${c.es} ${c.p} ${w} ${amt(c, [t, F.q])} is sold in parts of 1/${F.q} ${c.u} for $${p} each. How many dollars is that?`, n * p, [[sum(o) * p, incl(w, V(F, t))], [n, "That is the number of small parts, not the dollars."], [l.length * p, `That pays for ${c.es}, not for small parts.`], [sum(ts(F)) * p, `That sells the ${c.st} from all the ${c.es}.`]], `${fHow(F, cols(F).filter((x) => hits(w, x, t)))}. ${S([n, F.q])} ${D} 1/${F.q} = ${n} small parts, and ${n} ${X} ${p} = ${n * p}.`, fpic(c, F));
};

const T10 = {
  wh: Q6(wCmp(LP), wCol(LP), wAll(LP), alt(wTwo(LP), wFrac(LP)), wShare(LP), wNew(LP)),
  mk: Q6(kOver, kList, kStep, kPut, kWrong, kLast),
  ci: Q6(iDiff, iCol, iCut, iPart, iShare, iCost),
  f1: Q6(fMost, fDiff, fN, wCol(FT), fMiss, fBack),
  f2: Q6(wCmp(FT), mOr, wAll(FT), alt(wFrac(FT), wTwo(FT)), alt(mShare, mMoney), mMiss),
  fc: Q6(cOne, cRow, cWrong, cLeft, cGroup, cMore),
  cr: Q6(rTrue, rSide, rTotal, rNeed, alt(rShare, rMore), rSell),
};
const IM: Record<keyof typeof T10, IntroPart[]> = {
  wh: I("Each X is one group", "In this line plot each X stands for one crate, and the number under it tells how many melons are in the crate. 3 X's over 11 mean 3 crates with 11 melons each, so 33 melons, not 3. For all the melons, do this for every mark and add. \"At least 12\" means 12 or more, \"at most 12\" means 12 or fewer; \"more than\" and \"fewer than\" leave out the number itself. For a fraction of the crates, the denominator is the number of all X's. To give every crate the same number, find all the melons first, then divide by the number of crates.", "2 X's over 11 and 1 X over 14: 36 melons in 3 crates, or 12 in each if they are shared equally."),
  mk: I("One X for each measurement", "First choose the marks. Every measurement must be on a mark: for fifths and halves, use tenths, because 10 is the least common multiple of 5 and 2. Then put one X over its mark for each measurement. Equal fractions share a mark: 8/10 and 4/5 are the same place. Sometimes you must calculate first, for example subtract what was taken away or divide a total into equal parts. At the end, check: there are as many X's as measurements, and each mark has as many X's as the list says. If one X is missing and you know the total, add the X's you see and subtract.", "The list 2/5, 7/10, 4/10 needs a mark every 1/10. Two X's go over 2/5 and one over 7/10."),
  ci: I("Read the plot, then calculate", "A line plot tells you two things: the amount under each mark, and how many times it comes. 3 X's over 7/10 are 3 times 7/10, so 2 1/10 in all. Then use what you know about fractions. How many parts of 1/10 are in it? Divide by 1/10: 21 parts. What is a part of it? Multiply by the fraction. What does it cost? Multiply by the price for 1 whole. If everything were shared equally, add all the X's and divide by the number of X's, not by the number of marks. From the first to the last X, count spaces, not marks.", "9/10, 9/10 and 3/10 make 2 1/10. Shared equally by 3, each one has 7/10."),
  f1: I("What is a frequency?", "A frequency table has two rows. The first row shows a number, and the row under it shows its frequency: how many times this number comes. If 14 is in the row \"Apples\" and 20 is its frequency, then 20 trees have 14 apples each. Do not mix up the two rows! The most frequent number has the greatest frequency. Add all the frequencies to find how many trees there are. Multiply a number by its frequency to find how many apples these trees have together. If a frequency is missing, work backward: subtract from the sum, or divide.", "Under 15 the frequency is 20: 20 trees with 15 apples each have 300 apples."),
  f2: I("Two or more steps", "Plan before you calculate. For all the things in a table, multiply each number by its frequency, then add the products. Never add the top row alone: it shows each number only once. For a fraction, the denominator is the sum of all the frequencies. For equal shares, divide all the things by the sum of the frequencies; the answer can be a mixed number. If a frequency is missing and you know how many things there are, find how many are missing first, then divide by the number above it. \"At least\" and \"at most\" count the number itself.", "13 with frequency 20 and 16 with frequency 10: 260 and 160 make 420 things in 30 groups, so 14 each."),
  fc: I("From a list to a table", "Write every number of the list once in the top row, in order. Go through the list and make a tally mark for each number; cross it out in the list. Then count the marks: that is the frequency. Check: the frequencies together are as many as the numbers in the list. If one is missing or wrong, the sum shows it. When there are many different numbers, use groups such as 70–79 and 80–89. The first and the last number both belong to the group: 70 and 79 are in 70–79, but 80 is in the next group.", "The list 71, 79, 80, 70, 84: the group 70–79 has 3 numbers, and 80–89 has 2."),
  cr: I("Check the steps", "Before you believe an answer, work it out yourself. With line plots, some mistakes come again and again. Someone adds each mark once, but 3 X's mean three times. Someone counts the X's, but wants the total of the amounts. Someone divides by the number of marks, but every X is one share. Someone forgets that \"at least\" counts the number itself and \"more than\" does not. Try each mistake: which one gives the wrong answer you see? If none does and your answer is the same, there is no mistake. In long problems, write down every step.", "Two X's over 3/10 and one over 9/10 make 1 1/2, not 1 1/5."),
};
const usQuiz = (quiz: GkChapter["quiz"]): GkChapter["quiz"] => (rnd) => { US = true; try { return quiz(rnd); } finally { US = false; } };
let J = 0; // small strides through the seed, as in Topic 8
const CH = (id: string, k: keyof typeof T10): GkChapter => { J = (J % 10) + 1; return C(id, IM[k], noBan(IM[k], by(J, T10[k]))); };
const CU = (id: string, k: keyof typeof T10): GkChapter => { const c = CH(id, k); return { ...c, us: { intro: c.intro, quiz: C(id, c.intro, usQuiz(noBan(c.intro, by(J + 3, T10[k])))).quiz } }; };
export const CHAPTERS: GkChapter[] = [
  CH("10.1.1", "wh"),
  CU("10.2.1", "mk"),
  CU("10.3.1", "ci"), CH("10.3.2", "f1"), CH("10.3.3", "f2"), CH("10.3.4", "fc"),
  CU("10.4.1", "cr"),
];
