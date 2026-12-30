// Math mode M9, Grade 2: the second chapters of a skill in Topics 12 and 14 (owner, 25 Dec 2026: "no two lessons should be
// equal is the rule"). The course teaches measuring twice, in inches and in centimeters. A player sees one system only, so
// the second chapter of each pair was the first one again. These makers give it its own questions, pictures and
// introduction, in both systems: s "c" (inches, feet, yards) or "m" (centimeters, meters).
import { cap, ex, type GkChapter, int, NAMES, pick, type Rnd, shuffled, six } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import type { LenThing } from "../../render/art-count";
import { textQ } from "../g1";
import { C, nq9, re9 } from "./shared";
import { A12, a12, COL12, F12, fit12, L12, type Ob12, OB12, obs12, pl12, rep12, rPic12, some12, type Sys12, type U12, unit12, vals12 } from "./length12";

type Mk = (rnd: Rnd, level: Level, s: Sys12) => Question;
type Cand = [number, string];
const THINGS: LenThing[] = ["comb", "spoon", "key", "toothbrush", "feather"];
const SM: Record<Sys12, "in" | "cm"> = { c: "in", m: "cm" }, BG: Record<Sys12, U12> = { c: "ft", m: "m" }, MARKS: Record<Sys12, number> = { c: 10, m: 12 };
/** Four unit names: the units of length of the system (metric: and one that weighs). */
const UNITS: Record<Sys12, string[]> = { c: ["inches", "feet", "yards", "miles"], m: ["centimeters", "meters", "kilometers", "kilograms"] };
const S6 = (s: Sys12, l: Mk[]) => (rnd: Rnd): Question[] => six((i, level) => l[i](rnd, level, s));
/** Two-digit numbers a > b that need a broken ten (or not), none of them a ten. */
const pr = (rnd: Rnd, lo: number, hi: number, brk: boolean, min = 12) => re9(() => { const a = int(rnd, lo, hi), b = int(rnd, min, a - 11); return a % 10 && b % 10 && (a % 10 < b % 10) === brk ? [a, b] : undefined; });
const words = (l: string[]) => l.map((t) => `the ${t}`);
const rows = (ts: LenThing[], ls: number[], fs: number[] = ls.map(() => 0)) => ts.map((t, i) => ({ t, from: fs[i], len: ls[i] }));

// ---- 12.5.1: marks on a ruler ----
/** "Which thing is 6 inches long?" (four things from the 0 mark). */
const markWhich: Mk = (rnd, level, s) => {
  const u = SM[s], ts = some12(rnd, THINGS, 4), ls = some12(rnd, Array.from({ length: MARKS[s] - 3 }, (_, i) => i + 2), 4), i = int(rnd, 0, 3), say = (j: number) => `The ${ts[j]} starts at 0 and ends at ${ls[j]}: ${L12(ls[j], u)}.`;
  return textQ(level, `Which thing is ${L12(ls[i], u)} long?`, `the ${ts[i]}`, [0, 1, 2, 3].filter((j) => j !== i).map((j) => [`the ${ts[j]}`, `${say(j)} ${say(i)}`]), `the ${ts[i]}. ${say(i)}`, { pic: rPic12(rnd, u, rows(ts, ls)) });
};
/** "A comb is 6 inches long. It starts at the 3 mark of a ruler. At which mark does it end?" */
const markEnd: Mk = (rnd, level, s) => {
  const t = pick(rnd, THINGS), L = int(rnd, 3, s === "c" ? 7 : 12), f = int(rnd, 2, s === "c" ? 5 : 9), e = f + L, why = `Count on ${L} spaces from ${f}: ${f} + ${L} = ${e}.`;
  return nq9(level, `${A12(t)} is ${L12(L, SM[s])} long. It starts at the ${f} mark of a ruler. At which mark does it end?`, e, [[L, `${L} is the length. It does not start at 0. ${why}`], [e - 1, `Start counting after ${f}: the first space ends at ${f + 1}. ${why}`], [e + 1, `One space too many. ${why}`], [Math.abs(L - f), `Go on from ${f}, not back. ${why}`]], `${e}. ${why}`, {}, 100);
};
/** "How many inches is it from the end of the key to the start of the spoon?" */
const markGap: Mk = (rnd, level, s) => {
  const u = SM[s], [A, B] = some12(rnd, THINGS, 2);
  const [a, L, g, M] = re9(() => { const v = [int(rnd, 0, 2), int(rnd, 2, 4), int(rnd, 2, 4), int(rnd, 2, 4)]; return v.reduce((x, y) => x + y) <= MARKS[s] && v[2] !== v[1] ? v : undefined; }), e = a + L, st = e + g;
  const why = `The ${A} ends at ${e} and the ${B} starts at ${st}: ${st} − ${e} = ${g}.`;
  return nq9(level, `How many ${pl12(u)} is it from the end of the ${A} to the start of the ${B}?`, g, [[st, `${st} is where the ${B} starts. ${why}`], [e, `${e} is where the ${A} ends. ${why}`], [g + 1, `Count the spaces, not the marks. ${why}`], [L, `${L} is how long the ${A} is. ${why}`]], `${g}. ${why}`, { pic: rPic12(rnd, u, rows([A, B], [L, M], [a, st])) }, 100);
};
/** "The first part of a ruler is broken off. A comb lies from the 4 mark to the 11 mark. How many inches long is the comb?" */
const markBroken: Mk = (rnd, level, s) => {
  const t = pick(rnd, THINGS), f = int(rnd, 3, 6), L = int(rnd, 4, s === "c" ? 6 : 14), e = f + L, why = `From ${f} to ${e} there are ${e} − ${f} = ${L} spaces.`;
  return nq9(level, `The first part of a ruler is broken off. ${A12(t)} lies from the ${f} mark to the ${e} mark. How many ${pl12(SM[s])} long is the ${t}?`, L, [[e, `${e} is where it ends, but it starts at ${f}. ${why}`], [L + 1, `Those are the marks. Count the spaces between them. ${why}`], [e + f, `Do not add the marks. ${why}`], [f, `${f} is where it starts. ${why}`]], `${L}. ${why}`, {}, 100);
};
/** "The feather slides along the ruler until it starts at 0. At which mark does it end then?" */
const markSlide: Mk = (rnd, level, s) => {
  const u = SM[s], t = pick(rnd, THINGS), f = int(rnd, 2, s === "c" ? 4 : 5), L = re9(() => { const L = int(rnd, 3, MARKS[s] - f); return L !== f ? L : undefined; }), e = f + L, why = `It is ${e} − ${f} = ${L12(L, u)} long, so from 0 it ends at ${L}.`;
  return nq9(level, `The ${t} slides along the ruler until it starts at 0. At which mark does it end then?`, L, [[e, `It ends at ${e} now. When it slides, both ends move. ${why}`], [f, `${f} is where it starts now. ${why}`], [L + 1, `Count the spaces, not the marks. ${why}`], [e - 1, `It slides ${f} marks, not 1. ${why}`]], `${L}. ${why}`, { pic: rPic12(rnd, u, rows([t], [L], [f])) }, 100);
};
/** "Kai lays a 6-inch spoon so that it ends at the 11 mark. At which mark does it start?" */
const markStart: Mk = (rnd, level, s) => {
  const N = pick(rnd, NAMES), t = pick(rnd, THINGS), L = int(rnd, 3, s === "c" ? 6 : 13), f = re9(() => { const f = int(rnd, 2, 6); return f !== L ? f : undefined; }), e = f + L, why = `Go back ${L} spaces from ${e}: ${e} − ${L} = ${f}.`;
  return nq9(level, `${N}'s ${t} is ${L12(L, SM[s])} long. ${N} lays it so that it ends at the ${e} mark. At which mark does it start?`, f, [[e + L, `The start comes before the end: go back. ${why}`], [L, `${L} is the length. ${why}`], [f + 1, `Count the spaces, not the marks. ${why}`], [0, `From 0 it would end at ${L}. ${why}`]], `${f}. ${why}`, {}, 100);
};

// ---- 12.6.1: does the unit fit the number? ----
const small = (s: Sys12) => obs12(s, [SM[s]]), big = (s: Sys12) => obs12(s, s === "c" ? ["ft", "yd"] : ["m"]);
const val = (rnd: Rnd, o: Ob12, s: Sys12) => pick(rnd, vals12(o, s).filter((v) => v > 1));
const some2 = (l: Ob12[], s: Sys12) => l.filter((o) => vals12(o, s).some((v) => v > 1));
/** Why a unit does not fit a thing. */
const noFit = (w: string, o: Ob12, s: Sys12) => (w === "kilograms" ? `Kilograms tell how heavy a thing is. ${fit12(o, s)}` : `That would be far too ${F12[(Object.keys(F12) as U12[]).find((k) => pl12(k) === w) ?? "mi"] > F12[unit12(o, s)!] || w === "kilometers" ? "long" : "short"}. ${fit12(o, s)}`);
/** "A crayon is 9 ___ long. Which unit fits?" */
const unitGap = (l: (s: Sys12) => Ob12[]): Mk => (rnd, level, s) => {
  const o = pick(rnd, some2(l(s), s)), v = val(rnd, o, s), r = pl12(unit12(o, s)!);
  return textQ(level, `${A12(o.n)} is ${v} ___ ${o.d}. Which unit fits?`, r, UNITS[s].filter((w) => w !== r).map((w) => [w, noFit(w, o, s)]), `${r}. ${A12(o.n)} is about ${v} ${r} ${o.d}.`);
};
/** A thing with a length in the wrong unit: a small thing in the big unit, a big thing in the small one. */
const badLen = (rnd: Rnd, o: Ob12, s: Sys12): [number, U12] => [val(rnd, o, s), F12[unit12(o, s)!] === 1 ? BG[s] : SM[s]];
/** "Which sentence can be true?" */
const unitTrue: Mk = (rnd, level, s) => {
  const ok = pick(rnd, some2([...small(s), ...big(s)], s)), v = val(rnd, ok, s), [b1, b2] = some12(rnd, some2(small(s), s).filter((o) => o !== ok), 2), b3 = pick(rnd, some2(big(s), s).filter((o) => o !== ok && vals12(o, s).every((x) => x < 60)));
  const say = (o: Ob12, x: number, u: U12) => `${A12(o.n)} is ${L12(x, u)} ${o.d}.`, r = say(ok, v, unit12(ok, s)!);
  return textQ(level, "Which sentence can be true?", r, [b1, b2, b3].map((o) => { const [x, u] = badLen(rnd, o, s); return [say(o, x, u), `That is far too ${u === BG[s] ? "long" : "short"}. ${fit12(o, s)}`]; }), `${r} ${fit12(ok, s)}`);
};
/** "Which could be 2 meters long?" */
const unitWhich: Mk = (rnd, level, s) => {
  const o = pick(rnd, some2([...small(s), ...big(s)], s).filter((x) => x.d === "long")), v = val(rnd, o, s), u = unit12(o, s)!, V = v * F12[u];
  const far = OB12.filter((x) => x.d === "long" && vals12(x, s).length && vals12(x, s).every((y) => { const z = y * F12[unit12(x, s)!]; return z * 2.6 < V || z > 2.6 * V; })), w = some12(rnd, far, 3);
  return textQ(level, `Which could be ${L12(v, u)} long?`, A12(o.n), w.map((x) => [A12(x.n), `${A12(x.n)} is about ${L12(vals12(x, s)[0], unit12(x, s)!)} long.`]), `${A12(o.n)}. ${fit12(o, s)}`);
};
/** "Tao writes that a door is 2 centimeters tall. What should Tao change?" */
const unitFix: Mk = (rnd, level, s) => {
  const N = pick(rnd, NAMES), o = pick(rnd, some2([...small(s), ...big(s)], s).filter((x) => vals12(x, s).every((v) => v < 60) && unit12(x, s) !== "yd")), [v, wu] = badLen(rnd, o, s), u = unit12(o, s)!, no = wu === SM[s] ? 1 : v + 10, r = `The unit: it is ${pl12(u)}`, why = `${A12(o.n)} is about ${L12(v, u)} ${o.d}.`;
  return textQ(level, `${N} writes that ${a12(o.n)} is ${L12(v, wu)} ${o.d}. What should ${N} change?`, r, [[`The number: it is ${no}`, `${L12(no, wu)} does not fit either. ${why}`], [`The unit: it is ${UNITS[s][s === "c" ? 3 : 2]}`, `Those are for trips from town to town. ${why}`], ["Nothing: it is right", `${L12(v, wu)} is far too ${wu === SM[s] ? "short" : "long"}. ${why}`]], `${r}. ${why}`);
};
/** "A ribbon is 9 centimeters long. A rope is 2 meters long. Which is longer, and why?" */
const unitCmp: Mk = (rnd, level, s) => {
  const [a, b] = [int(rnd, 5, s === "c" ? 11 : 60), int(rnd, 2, 4)], x = pick(rnd, ["ribbon", "string", "stick"]), y = pick(rnd, ["rope", "fence", "path"]), A = L12(a, SM[s]), B = L12(b, BG[s]), f = F12[BG[s]], why = `1 ${BG[s] === "m" ? "meter" : "foot"} is ${f} ${pl12(SM[s])}, so ${B} is far more than ${A}.`;
  const r = `The ${y}: ${B} is more`, w: [string, string][] = [[`The ${x}: ${a} is more than ${b}`, `Look at the units too, not only at the numbers. ${why}`], ["They are the same length", `${B} and ${A} are not the same. ${why}`], ["Nobody can tell", `The units tell it. ${why}`]];
  return textQ(level, `The ${x} is ${A} long. The ${y} is ${B} long. Which is longer, and why?`, r, w, `${r}. ${why}`);
};

// ---- 12.3.1 in the Metric version: centimeters, meters or kilometers (its US version asks inches, feet or yards) ----
const FAR = ["the road to the next town", "a long river", "a train trip to another city", "a bike tour of a whole day", "the way between two islands"];
const farWhy = (x: string) => `${cap(x)} is very long: measure it in kilometers. 1 kilometer is 1,000 meters.`;
const kmUnit = (l: (s: Sys12) => Ob12[]): Mk => (rnd, level, s) => {
  const o = pick(rnd, l(s)), r = cap(pl12(unit12(o, s)!));
  return textQ(level, `Which unit is best to measure how ${o.d} ${a12(o.n)} is?`, r, UNITS.m.map(cap).filter((w) => w !== r).map((w) => [w, noFit(w.toLowerCase(), o, s)]), `${r}. ${fit12(o, s)}`);
};
const kmWhich: Mk = (rnd, level, s) => {
  const x = pick(rnd, FAR), w = some12(rnd, [...small(s), ...big(s)], 3);
  return textQ(level, "Which would you measure in kilometers?", cap(x), w.map((o) => [A12(o.n), fit12(o, s)]), `${cap(x)}. ${farWhy(x)}`);
};
const kmOrder: Mk = (rnd, level) => {
  const up = rnd() < 0.5, why = "A centimeter is the shortest; 100 centimeters make a meter; 1,000 meters make a kilometer.", l = up ? ["centimeter", "meter", "kilometer"] : ["kilometer", "meter", "centimeter"], r = l.join(", ");
  return textQ(level, `Which list goes from the ${up ? "shortest" : "longest"} unit to the ${up ? "longest" : "shortest"}?`, r, shuffled(rnd, [[l[1], l[0], l[2]], [l[2], l[1], l[0]], [l[0], l[2], l[1]]]).map((x) => [x.join(", "), `Check each step. ${why}`]), `${r}. ${why}`);
};
const kmGap: Mk = (rnd, level) => {
  const x = pick(rnd, FAR), v = int(rnd, 11, 48);
  return textQ(level, `${cap(x)} is ${v} ___ long. Which unit fits?`, "kilometers", [["meters", `${v} meters is only as long as a street. ${farWhy(x)}`], ["centimeters", `${v} centimeters is shorter than a big step. ${farWhy(x)}`], ["kilograms", `Kilograms tell how heavy a thing is. ${farWhy(x)}`]], `kilometers. ${farWhy(x)}`);
};
const kmPair: Mk = (rnd, level, s) => {
  const f = rnd() < 0.4, x = pick(rnd, FAR), [a, a2] = some12(rnd, small(s), 2), [b, b2] = some12(rnd, big(s), 2), right = f ? `${cap(x)}: kilometers` : rnd() < 0.5 ? `${A12(a.n)}: centimeters` : `${A12(b.n)}: meters`;
  const w: [string, string][] = [[`${A12(a2.n)}: meters`, fit12(a2, s)], [`${A12(b2.n)}: kilometers`, fit12(b2, s)], f ? [`${A12(b.n)}: centimeters`, fit12(b, s)] : [`${cap(x)}: centimeters`, farWhy(x)]];
  return textQ(level, "Which thing has the unit that fits?", right, w, `${right}. ${f ? farWhy(x) : fit12(right.startsWith(A12(a.n)) ? a : b, s)}`);
};

// ---- 12.6.2: estimate by looking, and check an estimate ----
/** "The key is about 3 inches long. About how long is the comb?" (both drawn from one start line). */
const estLook = (half: boolean): Mk => (rnd, level, s) => {
  // lengths these things really have; the picture shows one 2 or 3 times as long as the other
  const u = SM[s], key = rnd() < 0.6, sh: LenThing = key ? "key" : "crayon", lg = pick(rnd, ["comb", "spoon", "toothbrush", "feather"] as LenThing[]), k = half || !key ? 2 : int(rnd, 2, 3), a = s === "c" ? int(rnd, key ? 2 : 3, key ? 3 : 4) : int(rnd, key ? 5 : 7, key ? 7 : 9), b = k * a;
  const [A, B, v, r] = half ? [lg, sh, b, a] : [sh, lg, a, b];
  const why = half ? `The ${B} is half as long as the ${A}: half of ${b} is ${a}.` : `The ${A} fits ${k} times along the ${B}: ${rep12(k, a)} = ${b}.`;
  return textQ(level, `The ${A} is about ${L12(v, u)} long. About how long is the ${B}?`, L12(r, u), [[L12(v, u), `That is the ${A}. The ${B} is ${half ? "shorter" : "longer"}. ${why}`], [L12(half ? 2 * b : 5 * a, u), `That is far too long. ${why}`], [L12(r, BG[s]), `Keep the unit. ${why}`], [L12(half ? b + 1 : 7 * a, u), `That is far too long. ${why}`]], `${L12(r, u)}. ${why}`,
    { pic: { kind: "lengths", items: [{ t: A, len: half ? 9 : 9 / k, off: 0 }, { t: B, len: half ? 9 / k : 9, off: 0 }] } });
};
/** "Mia guesses that a ribbon is 23 inches long. It is 31 inches long. How many inches off is the guess?" */
const estOff: Mk = (rnd, level, s) => {
  const N = pick(rnd, NAMES), u = SM[s], x = pick(rnd, ["ribbon", "string", "scarf"]), t = int(rnd, 31, 79), d = int(rnd, 3, 12), low = rnd() < 0.5, g = low ? t - d : t + d, [hi, lo] = [Math.max(t, g), Math.min(t, g)], why = `Compare the guess and the length: ${hi} − ${lo} = ${d}.`;
  return nq9(level, `${N} guesses that a ${x} is ${L12(g, u)} long. It is ${L12(t, u)} long. How many ${pl12(u)} off is the guess?`, d, [[t + g, `How far off is a difference: subtract. ${why}`], [g, `That is the guess. ${why}`], [d + 1, `Count on from ${lo} to ${hi} again. ${why}`], [d + 10, `Check the tens. ${why}`]], `${d}. ${why}`, {}, 200);
};
/** "A rope is 48 feet long. Ana guesses 40, Ben 55, Kai 62 and Mei 30. Whose guess is closest?" */
const estClosest: Mk = (rnd, level, s) => {
  const ns = some12(rnd, NAMES, 4), u = BG[s], t = int(rnd, 41, 69), ds = shuffled(rnd, [int(rnd, 2, 4), int(rnd, 6, 8), int(rnd, 10, 13), int(rnd, 15, 19)]).map((d) => (rnd() < 0.5 ? d : -d)), i = ds.map(Math.abs).indexOf(Math.min(...ds.map(Math.abs))), g = ds.map((d) => t + d);
  const why = `${ns[i]}'s guess is only ${Math.abs(ds[i])} away from ${t}.`;
  return textQ(level, `A rope is ${L12(t, u)} long. ${ns[0]} guesses ${g[0]}, ${ns[1]} ${g[1]}, ${ns[2]} ${g[2]}, and ${ns[3]} ${g[3]}. Whose guess is closest?`, ns[i], ns.map((n, j): [string, string] => [n, `${n}'s guess is ${Math.abs(ds[j])} away from ${t}. ${why}`]).filter((_, j) => j !== i), `${ns[i]}. ${why}`);
};
/** "One bench is about 3 meters long. 4 benches stand in a row with no space between them. About how many meters long is the row?" */
const estRow: Mk = (rnd, level, s) => {
  const u = BG[s], x = pick(rnd, [["bench", "benches"], ["table", "tables"], ["mat", "mats"], ["shelf", "shelves"]]), v = int(rnd, 2, 5), n = re9(() => { const n = int(rnd, 3, 5); return n !== v ? n : undefined; }), r = v * n, why = `Add ${v} once for each: ${rep12(n, v)} = ${r}.`;
  return nq9(level, `One ${x[0]} is about ${L12(v, u)} long. ${n} ${x[1]} stand in a row with no space between them. About how many ${pl12(u)} long is the row?`, r, [[v + n, `Do not add ${v} and ${n}. ${why}`], [r - v, `One ${x[0]} was missed. ${why}`], [r + v, `One ${x[0]} too many. ${why}`], [n, `${n} is how many ${x[1]} there are. ${why}`]], `${r}. ${why}`, {}, 100);
};
/** "A scarf is longer than 52 inches and shorter than 60 inches. Which is a good estimate of its length?" */
const estBetween: Mk = (rnd, level, s) => {
  const u = SM[s], x = pick(rnd, ["scarf", "belt", "rope", "ribbon"]), lo = int(rnd, 41, 74), hi = lo + int(rnd, 7, 11), m = lo + int(rnd, 3, 5), why = `It must be more than ${lo} and less than ${hi}: ${m} fits.`;
  return textQ(level, `A ${x} is longer than ${L12(lo, u)} and shorter than ${L12(hi, u)}. Which is a good estimate of its length?`, L12(m, u), [[L12(lo - int(rnd, 3, 8), u), `That is less than ${lo}. ${why}`], [L12(hi + int(rnd, 3, 8), u), `That is more than ${hi}. ${why}`], [L12(lo + hi, u), `Do not add the two lengths. ${why}`]], `${L12(m, u)}. ${why}`);
};

// ---- 12.7.1: work with the tools ----
const RUL: Record<Sys12, number> = { c: 12, m: 30 }, STK: Record<Sys12, [string, number]> = { c: ["yardstick", 36], m: ["meter stick", 100] };
/** "Kai has only a ruler, 12 inches long. Which can Kai measure without moving the ruler?" */
const toolOnce: Mk = (rnd, level, s) => {
  const N = pick(rnd, NAMES), u = SM[s], R = RUL[s], o = pick(rnd, small(s).filter((x) => vals12(x, s).every((v) => v < R))), w = some12(rnd, big(s), 3);
  return textQ(level, `${N} has only a ruler, ${L12(R, u)} long. Which can ${N} measure without moving the ruler?`, A12(o.n), w.map((x) => [A12(x.n), `${A12(x.n)} is far longer than ${L12(R, u)}.`]), `${A12(o.n)}. ${A12(o.n)} is shorter than ${L12(R, u)}.`);
};
/** "Mei puts a string once around a jar. Then Mei lays that string along a ruler, from the 0 mark to the 9 mark. How many inches is it around the jar?" */
const toolString: Mk = (rnd, level, s) => {
  const N = pick(rnd, NAMES), x = pick(rnd, ["jar", "cup", "ball", "can", "candle"]), n = s === "c" ? int(rnd, 6, 11) : int(rnd, 14, 29), why = `The string is as long as the way around the ${x}: ${L12(n, SM[s])}.`;
  return nq9(level, `${N} puts a string once around a ${x}. Then ${N} lays that string along a ruler, from the 0 mark to the ${n} mark. How many ${pl12(SM[s])} is it around the ${x}?`, n, [[2 * n, `The string goes around once, not twice. ${why}`], [n + 1, `Count the spaces, not the marks. ${why}`], [n - 1, `The string starts at 0. ${why}`]], `${n}. ${why}`, {}, 100);
};
/** "Sam needs a tool that is longer than a ruler and does not bend. Which one fits?" */
const toolNeed: Mk = (rnd, level, s) => {
  const N = pick(rnd, NAMES), Y = STK[s][0], k = int(rnd, 0, 2), ask = ["is longer than a ruler and does not bend", "can bend around a corner", "is short and fits into a pencil case"][k], T = [cap(a12(Y)), "A measuring tape", "A ruler"];
  const say = [`${cap(a12(Y))} is ${L12(STK[s][1], SM[s])} long and stiff.`, "A measuring tape is long and bends.", `A ruler is ${L12(RUL[s], SM[s])} long and stiff.`];
  return textQ(level, `${N} needs a tool to measure length that ${ask}. Which one fits?`, T[k], [...T.map((t, i): [string, string] => [t, `${say[i]} ${say[k]}`]).filter((_, i) => i !== k), ["A balance scale", `A balance scale tells which is heavier, not how long. ${say[k]}`]], `${T[k]}. ${say[k]}`);
};
/** "A shelf is 90 centimeters long. A ruler is 30 centimeters long. How many times must Sam lay the ruler down to reach the end?" */
const toolTimes: Mk = (rnd, level, s) => {
  const N = pick(rnd, NAMES), x = pick(rnd, ["shelf", "bench", "table", "window"]), R = RUL[s], u = SM[s], k = int(rnd, 2, s === "c" ? 5 : 6), T = R * k, why = `Count by ${R}s to ${T}: ${Array.from({ length: k }, (_, i) => R * (i + 1)).join(", ")}. That is ${k} times.`;
  return nq9(level, `A ${x} is ${L12(T, u)} long. A ruler is ${L12(R, u)} long. How many times must ${N} lay the ruler down to reach the end?`, k, [[k - 1, `Count the first time too. ${why}`], [k + 1, `One time too many. ${why}`], [T - R, `That is what is left after the first time. ${why}`]], `${k}. ${why}`, {}, 1000);
};
/** "Lea lays a yardstick (36 inches) down 2 times and then a ruler (12 inches) 1 time along a wall. How many inches long is the wall?" */
const toolBoth: Mk = (rnd, level, s) => {
  const N = pick(rnd, NAMES), [Y, y] = STK[s], R = RUL[s], u = SM[s], a = int(rnd, 1, s === "c" ? 2 : 4), b = int(rnd, 1, 3), r = a * y + b * R, x = pick(rnd, ["wall", "rug", "counter", "path"]), tm = (n: number) => (n === 1 ? "1 time" : `${n} times`);
  const why = `The ${Y}: ${a === 1 ? y : `${rep12(a, y)} = ${a * y}`}. The ruler: ${b === 1 ? R : `${rep12(b, R)} = ${b * R}`}. Together: ${a * y} + ${b * R} = ${r}.`;
  return nq9(level, `${N} lays a ${Y} (${L12(y, u)}) down ${tm(a)} and then a ruler (${L12(R, u)}) ${tm(b)} along the ${x}, and reaches its end. How many ${pl12(u)} long is the ${x}?`, r, [[a * y, `The ruler counts too. ${why}`], [y + R, `Count every time a tool is laid down. ${why}`], [a + b, `That counts the times, not the ${pl12(u)}. ${why}`], [r + R, `One ruler too many. ${why}`]], `${r}. ${why}`, {}, 1000);
};
/** "Ben wants to know how long it is around a melon. Ben has a string and a ruler. What should Ben do?" */
const toolAround: Mk = (rnd, level) => {
  const N = pick(rnd, NAMES), x = pick(rnd, ["melon", "pumpkin", "ball", "vase", "lamp"]), r = "Put the string around it, then measure the string", why = `A ruler does not bend, but a string does. Laid out straight, the string shows the length around the ${x}.`;
  return textQ(level, `${N} wants to know how long it is around a ${x}. ${N} has a string and a ruler. What should ${N} do?`, r, [["Hold the ruler against one side of it", `That shows how wide it is, not how long it is around. ${why}`], ["Measure the whole string only", `The whole string can be longer than the way around. ${why}`], ["Ask how heavy it is", `How heavy a thing is does not tell its length. ${why}`]], `${r}. ${why}`);
};

// ---- 12.7.2: one length, two units ----
/** Unit pairs: the big one, the small one, and how many big ones. */
const pairs = (rnd: Rnd, s: Sys12): [U12, U12, number, number] => { const [b, sm, lo, hi] = s === "m" ? (["m", "cm", 2, 6] as const) : pick(rnd, [["ft", "in", 2, 4], ["yd", "ft", 2, 6]] as const); return [b, sm, int(rnd, lo, hi), F12[b] / F12[sm]]; };
const fact = (b: U12, sm: U12, f: number) => `${L12(1, b)} is ${L12(f, sm)}.`;
/** "A rug is 2 meters long. The same rug is 200 ___ long. Which unit fits?" */
const twoUnit: Mk = (rnd, level, s) => {
  const [b, sm, k, f] = pairs(rnd, s), x = pick(rnd, ["rug", "board", "rope", "fence"]), down = rnd() < 0.5, [u1, v1, u2, v2] = down ? [b, k, sm, k * f] : [sm, k * f, b, k], r = pl12(u2), why = `${fact(b, sm, f)} So ${L12(k, b)} is ${L12(k * f, sm)}.`;
  return textQ(level, `A ${x} is ${L12(v1, u1)} long. The same ${x} is ${v2} ___ long. Which unit fits?`, r, UNITS[s].filter((w) => w !== r).map((w) => [w, `${w === "kilograms" ? "Kilograms tell how heavy a thing is." : `${v2} ${w} is not the same length.`} ${why}`]), `${r}. ${why}`);
};
/** "Which sum tells how many inches are in 3 feet?" */
const twoSum: Mk = (rnd, level, s) => {
  const [b, sm, k, f] = re9(() => { const p = pairs(rnd, s); return p[2] !== p[3] && p[2] < 6 ? p : undefined; }), r = rep12(k, f), why = `${fact(b, sm, f)} Add ${f} once for each ${b === "m" ? "meter" : b === "ft" ? "foot" : "yard"}: ${r} = ${k * f}.`;
  return textQ(level, `Which sum tells how many ${pl12(sm)} are in ${L12(k, b)}?`, r, [[`${k} + ${f}`, `Do not add ${k} and ${f}. ${why}`], [rep12(k, 10), `It is ${f}, not 10. ${why}`], [rep12(k + 1, f), `That is ${L12(k + 1, b)}. ${why}`]], `${r}. ${why}`);
};
/** "A ribbon is 1 meter long. Mei cuts off 35 centimeters. How many centimeters are left?" */
const twoCut: Mk = (rnd, level, s) => {
  const N = pick(rnd, NAMES), x = pick(rnd, ["ribbon", "string", "scarf"]), b = BG[s], sm = SM[s], k = s === "m" ? 1 : int(rnd, 2, 3), T = k * F12[b], c = int(rnd, 7, T - 8), r = T - c, why = `${L12(k, b)} is ${L12(T, sm)}: ${T} − ${c} = ${r}.`;
  return nq9(level, `A ${x} is ${L12(k, b)} long. ${N} cuts off ${L12(c, sm)}. How many ${pl12(sm)} are left?`, r, [[T + c, `Cutting off makes it shorter: subtract. ${why}`], [Math.abs(10 * k - c), `Change ${L12(k, b)} to ${pl12(sm)} first. ${why}`], [c, `That is the piece cut off. ${why}`], [r + 10, `Check the tens. ${why}`]], `${r}. ${why}`, {}, 1000);
};
/** "A rope is 64 centimeters long. How many more centimeters make it 1 meter long?" */
const twoMore: Mk = (rnd, level, s) => {
  const x = pick(rnd, ["rope", "paper chain", "string", "scarf"]), [b, sm] = [s === "m" ? "m" : "yd", SM[s]] as [U12, U12], T = F12[b], v = int(rnd, s === "m" ? 31 : 11, T - 7), r = T - v, why = `${fact(b, sm, T)} Count on from ${v} to ${T}: ${T} − ${v} = ${r}.`;
  return nq9(level, `A ${x} is ${L12(v, sm)} long. How many more ${pl12(sm)} make it ${L12(1, b)} long?`, r, [[T + v, `Find what is missing: subtract. ${why}`], [T, `That is all of ${L12(1, b)}. ${why}`], [r + 10, `Check the tens. ${why}`], [r - 1, `Count on again. ${why}`]], `${r}. ${why}`, {}, 1000);
};
/** "Which list goes from the shortest to the longest?" */
const twoOrder: Mk = (rnd, level, s) => {
  const [b, sm] = s === "m" ? (["m", "cm"] as U12[]) : (["ft", "in"] as U12[]), k = s === "m" ? 1 : int(rnd, 1, 2), T = k * F12[b], d = s === "m" ? 40 : 5, lo = L12(T - int(rnd, 2, d), sm), hi = L12(T + int(rnd, 2, d), sm), m = L12(k, b), why = `${m} is ${L12(T, sm)}, so it lies between ${lo} and ${hi}.`;
  return textQ(level, "Which list goes from the shortest to the longest?", [lo, m, hi].join(", "), shuffled(rnd, [[m, lo, hi], [lo, hi, m], [hi, lo, m], [hi, m, lo]]).map((l) => [l.join(", "), `Change ${m} to ${pl12(sm)} first. ${why}`]), `${[lo, m, hi].join(", ")}. ${why}`);
};
/** "Which two are NOT the same length?" */
const twoNot: Mk = (rnd, level, s) => {
  const [b, sm, f] = s === "m" ? (["m", "cm", 100] as const) : pick(rnd, [["ft", "in", 12], ["yd", "ft", 3]] as const), ks = some12(rnd, [1, 2, 3, 4], 4), bad = 10, t = (k: number, g: number) => `${L12(k, b)} and ${L12(k * g, sm)}`, r = t(ks[0], bad), why = `${fact(b, sm, f)} ${L12(ks[0], b)} is ${L12(ks[0] * f, sm)}, not ${ks[0] * bad}.`;
  return textQ(level, "Which two are NOT the same length?", r, ks.slice(1).map((k) => [t(k, f), `These are the same: ${rep12(k, f)}${k > 1 ? ` = ${k * f}` : ""} ${pl12(sm)}. ${why}`]), `${r}. ${why}`);
};

// ---- 12.8.3: compare more than two lengths ----
const cmpU = (rnd: Rnd, s: Sys12): U12 => pick(rnd, [SM[s], BG[s]]);
/** Colored ribbons with their lengths in a table: how much longer is one than another, or the longest than the shortest. */
const cmpTable = (all: boolean): Mk => (rnd, level, s) => {
  const u = cmpU(rnd, s), cs = some12(rnd, COL12, 4), x = pick(rnd, ["ribbon", "rope", "string"]);
  const vs = re9(() => { const v = cs.map(() => int(rnd, 23, 88)), [a, b] = all ? [Math.max(...v), Math.min(...v)] : v; return new Set(v).size === 4 && v.every((n) => n % 10) && a - b > 10 && a % 10 !== b % 10 && (a % 10 < b % 10) === all && (all || (Math.max(...v) !== a && Math.min(...v) !== b)) ? v : undefined; });
  const a = all ? Math.max(...vs) : vs[0], b = all ? Math.min(...vs) : vs[1], ca = cs[vs.indexOf(a)], cb = cs[vs.indexOf(b)], d = a - b, why = `${cap(ca)}: ${a}. ${cap(cb)}: ${b}. ${a} − ${b} = ${d}.`, other = vs.find((v) => v !== a && v !== b)!;
  const q = all ? `How many ${pl12(u)} longer is the longest ${x} than the shortest?` : `How many ${pl12(u)} longer is the ${ca} ${x} than the ${cb} one?`;
  return nq9(level, `The table shows the lengths of four ${x}s. ${q}`, d, [[a + b, `How much longer: subtract. ${why}`], [Math.abs(a - other), `Read the right rows. ${why}`], [d + 10, `Check the tens. ${why}`], [a, `That is the ${ca} ${x} alone. ${why}`]], `${d}. ${why}`, { pic: { kind: "table", head: [cap(x), cap(pl12(u))], rows: cs.map((c, i): [string, number] => [c, vs[i]]) } }, 200);
};
/** "The red rope is 45 inches long. The blue rope is 12 inches shorter. How many inches long is the blue rope?" */
const cmpLess: Mk = (rnd, level, s) => {
  const u = cmpU(rnd, s), [a, d] = pr(rnd, 34, 79, false), [c1, c2] = some12(rnd, COL12, 2), x = pick(rnd, ["rope", "scarf", "cord"]), r = a - d, why = `Shorter means less: ${a} − ${d} = ${r}.`;
  return nq9(level, `The ${c1} ${x} is ${L12(a, u)} long. The ${c2} ${x} is ${L12(d, u)} shorter. How many ${pl12(u)} long is the ${c2} ${x}?`, r, [[a + d, `Shorter is less, not more. ${why}`], [d, `${d} is how much shorter it is. ${why}`], [r + 10, `Subtract the tens too. ${why}`], [r - 1, `Check the ones. ${why}`]], `${r}. ${why}`, {}, 200);
};
/** "The green string is longer than the red one and shorter than the blue one. Red: 34 inches. Blue: 52 inches. How long can the green string be?" */
const cmpBetween: Mk = (rnd, level, s) => {
  const u = cmpU(rnd, s), [c1, c2, c3] = some12(rnd, COL12, 3), x = pick(rnd, ["string", "cord", "ribbon"]), lo = int(rnd, 23, 60), hi = lo + int(rnd, 8, 19), m = lo + int(rnd, 3, hi - lo - 3), why = `It must be more than ${lo} and less than ${hi}.`;
  return textQ(level, `The ${c1} ${x} is longer than the ${c2} one and shorter than the ${c3} one. The ${c2} one is ${L12(lo, u)}, and the ${c3} one is ${L12(hi, u)}. How long can the ${c1} ${x} be?`, L12(m, u), [[L12(lo - int(rnd, 2, 9), u), `That is shorter than the ${c2} one. ${why}`], [L12(hi + int(rnd, 2, 9), u), `That is longer than the ${c3} one. ${why}`], [L12(lo + hi, u), `Do not add them. ${why}`]], `${L12(m, u)}. ${why}`);
};
/** "The red cord is 12 inches longer than the blue one. The blue one is 19 inches longer than the green one. The green one is 35 inches long. How many inches long is the red cord?" */
const cmpChain: Mk = (rnd, level, s) => {
  const u = cmpU(rnd, s), [A, B, G] = some12(rnd, COL12, 3), x = pick(rnd, ["cord", "rope", "scarf"]);
  const [p, q, g] = re9(() => { const v = [int(rnd, 12, 19), int(rnd, 13, 28), int(rnd, 23, 46)]; return v.every((n) => n % 10) && v[0] !== v[1] && (v[1] % 10) + (v[2] % 10) > 9 && v[0] + v[1] + v[2] < 100 ? v : undefined; }), b = g + q, r = b + p, why = `First the ${B} one: ${g} + ${q} = ${b}. Then the ${A} one: ${b} + ${p} = ${r}.`;
  return nq9(level, `The ${A} ${x} is ${L12(p, u)} longer than the ${B} one. The ${B} one is ${L12(q, u)} longer than the ${G} one. The ${G} one is ${L12(g, u)} long. How many ${pl12(u)} long is the ${A} ${x}?`, r, [[b, `That is the ${B} one. ${why}`], [g + p, `The ${B} one is longer than the ${G} one too. ${why}`], [r - 10, `The ones make a new ten. ${why}`], [p + q, `Start from ${g}. ${why}`]], `${r}. ${why}`, {}, 200);
};
/** "The red rope is 62 inches long and the blue rope 38 inches. How many inches must Ben cut off the red rope so that both are the same length?" */
const cmpCut: Mk = (rnd, level, s) => {
  const N = pick(rnd, NAMES), u = cmpU(rnd, s), [a, b] = pr(rnd, 51, 95, true, 23), [c1, c2] = some12(rnd, COL12, 2), x = pick(rnd, ["rope", "cord", "ribbon"]), d = a - b, why = `The part that is too long is ${a} − ${b} = ${d}.`;
  return nq9(level, `The ${c1} ${x} is ${L12(a, u)} long, and the ${c2} ${x} is ${L12(b, u)} long. How many ${pl12(u)} must ${N} cut off the ${c1} ${x} so that both are the same length?`, d, [[a + b, `Cut off only the part that is too long. ${why}`], [b, `Then only ${d} would be left. ${why}`], [d + 10, `Break a ten, and the tens have 1 fewer. ${why}`], [d - 1, `Check the ones. ${why}`]], `${d}. ${why}`, {}, 200);
};

// ---- 12.8.4: three and four things on one ruler ----
const len3 = (rnd: Rnd, s: Sys12, n: number) => some12(rnd, Array.from({ length: MARKS[s] - 2 }, (_, i) => i + 2), n);
const lensWhy = (ts: LenThing[], ls: number[]) => `${ts.map((t, i) => `the ${t} is ${ls[i]}`).join(", ")} long`.replace(/^./, (c) => c.toUpperCase());
/** "How much longer is the longest thing than the shortest?" */
const rcMost: Mk = (rnd, level, s) => {
  const u = SM[s], ts = some12(rnd, THINGS, 3), ls = re9(() => { const l = len3(rnd, s, 3), d = Math.max(...l) - Math.min(...l); return d > 2 && !l.includes(d) ? l : undefined; }), a = Math.max(...ls), b = Math.min(...ls), m = ls.find((v) => v !== a && v !== b)!, d = a - b, why = `${lensWhy(ts, ls)}: ${a} − ${b} = ${d}.`;
  return textQ(level, "How much longer is the longest thing than the shortest?", L12(d, u), [[L12(a, u), `That is the longest alone. ${why}`], [L12(a - m === d ? d + 1 : a - m, u), `Compare with the shortest, not the middle one. ${why}`], [L12(d + 1, u), `Count the spaces, not the marks. ${why}`], [L12(b, u), `That is the shortest alone. ${why}`]], `${L12(d, u)}. ${why}`, { pic: rPic12(rnd, u, rows(ts, ls)) });
};
/** "Which list goes from the longest to the shortest?" */
const rcOrder: Mk = (rnd, level, s) => {
  const ts = some12(rnd, THINGS, 3), ls = len3(rnd, s, 3), up = rnd() < 0.5, o = [0, 1, 2].sort((i, j) => (up ? ls[i] - ls[j] : ls[j] - ls[i])), nm = (l: number[]) => l.map((i) => ts[i]).join(", "), r = nm(o), why = `${lensWhy(ts, ls)}.`;
  return textQ(level, `Which list goes from the ${up ? "shortest to the longest" : "longest to the shortest"}?`, r, shuffled(rnd, [[o[1], o[0], o[2]], [o[0], o[2], o[1]], [o[2], o[1], o[0]], [o[1], o[2], o[0]]]).map((l) => [nm(l), `Compare their ends. ${why}`]), `${r}. ${why}`, { pic: rPic12(rnd, SM[s], rows(ts, ls)) });
};
/** "Which thing is 3 inches longer than the key?" */
const rcBy: Mk = (rnd, level, s) => {
  const ts = some12(rnd, THINGS, 4), ls = len3(rnd, s, 4), [i, j] = re9(() => { const [i, j] = [int(rnd, 0, 3), int(rnd, 0, 3)]; return ls[j] - ls[i] >= 2 ? [i, j] : undefined; }), k = ls[j] - ls[i], w = ts.map((_, x) => x).filter((x) => x !== i && x !== j), why = `The ${ts[i]} is ${ls[i]}; ${ls[i]} + ${k} = ${ls[j]}, and the ${ts[j]} is ${ls[j]}.`;
  return textQ(level, `Which thing is ${L12(k, SM[s])} longer than the ${ts[i]}?`, `the ${ts[j]}`, [...w.map((x): [string, string] => [`the ${ts[x]}`, `The ${ts[x]} is ${ls[x]}. ${why}`]), ["none of them", `One of them fits. ${why}`]], `the ${ts[j]}. ${why}`, { pic: rPic12(rnd, SM[s], rows(ts, ls)) });
};
/** "Which two things are the same length?" (they start at different marks). */
const rcSame: Mk = (rnd, level, s) => {
  const M = MARKS[s], ts = some12(rnd, THINGS, 4);
  const [ls, fs] = re9(() => { const L = int(rnd, 3, 6), o = some12(rnd, [2, 3, 4, 5, 6, 7].filter((v) => v !== L), 2), l = [L, L, ...o], f = l.map((v) => int(rnd, 0, Math.min(4, M - v))); return f[0] !== f[1] && l.some((v, i) => i > 1 && (f[i] + v === f[0] + L || f[i] === f[0])) ? [l, f] : undefined; });
  const ord = shuffled(rnd, [0, 1, 2, 3]), two = (i: number, j: number) => { const [a, b] = ord.indexOf(i) < ord.indexOf(j) ? [i, j] : [j, i]; return `the ${ts[a]} and the ${ts[b]}`; }, why = `Count the spaces, not where they end: ${words(ts).map((t, i) => `${t} is ${ls[i]}`).join(", ")} long.`;
  return textQ(level, "Which two things are the same length?", two(0, 1), shuffled(rnd, [[0, 2], [0, 3], [1, 2], [1, 3], [2, 3]]).slice(0, 3).map(([i, j]) => [two(i, j), why]), `${two(0, 1)}. ${why}`, { pic: rPic12(rnd, SM[s], rows(ord.map((i) => ts[i]), ord.map((i) => ls[i]), ord.map((i) => fs[i]))) });
};
/** "The key and the spoon are laid end to end. How much longer is the comb than both together?" */
const rcBoth: Mk = (rnd, level, s) => {
  const u = SM[s], ts = some12(rnd, THINGS, 3), [a, b, c] = re9(() => { const a = int(rnd, 2, 4), b = int(rnd, 2, 4), c = int(rnd, a + b + 1, MARKS[s]); return a !== b && c - a - b !== a && c - a - b !== b ? [a, b, c] : undefined; }), d = c - a - b, why = `Together the ${ts[0]} and the ${ts[1]} are ${a} + ${b} = ${a + b}. The ${ts[2]} is ${c}: ${c} − ${a + b} = ${d}.`;
  return textQ(level, `The ${ts[0]} and the ${ts[1]} are laid end to end. How much longer is the ${ts[2]} than both together?`, L12(d, u), [[L12(a + b, u), `That is both together. ${why}`], [L12(c - a, u), `Take away the ${ts[1]} too. ${why}`], [L12(c - b, u), `Take away the ${ts[0]} too. ${why}`], [L12(c, u), `That is the ${ts[2]} alone. ${why}`], [L12(d + 1, u), `Count the spaces again. ${why}`]], `${L12(d, u)}. ${why}`, { pic: rPic12(rnd, u, shuffled(rnd, rows(ts, [a, b, c]))) });
};
/** "How many inches longer must the key be to be as long as the comb?" (they start at different marks). */
const rcGrow: Mk = (rnd, level, s) => {
  const u = SM[s], M = MARKS[s], [A, B] = some12(rnd, THINGS, 2);
  const [a, b, f, g] = re9(() => { const a = int(rnd, 2, 5), b = int(rnd, a + 2, M - 1), f = int(rnd, 1, 4), g = int(rnd, 0, M - b); return f + a <= M && f !== g && g + b !== f + a && Math.abs(g + b - f - a) !== b - a ? [a, b, f, g] : undefined; }), d = b - a, e = Math.abs(g + b - f - a), why = `The ${A} is ${a} long and the ${B} is ${b}: ${b} − ${a} = ${d}.`;
  return nq9(level, `How many ${pl12(u)} longer must the ${A} be to be as long as the ${B}?`, d, [[e, `That compares where they end, but they do not start at the same mark. ${why}`], [b, `That is all of the ${B}. ${why}`], [d + 1, `Count the spaces, not the marks. ${why}`], [a + b, `Do not add them. ${why}`]], `${d}. ${why}`, { pic: rPic12(rnd, u, rows([A, B], [a, b], [f, g])) }, 100);
};

// ---- 14.1.3: stories of moving, growing and missing pieces ----
const stU = (rnd: Rnd, s: Sys12): U12 => pick(rnd, [SM[s], BG[s]]);
const stQ = (level: Level, q: string, r: number, w: Cand[], why: string) => nq9(level, q, r, w, `${r}. ${why}`, {}, 200);
const up = (rnd: Rnd) => re9(() => { const a = int(rnd, 23, 49), b = int(rnd, 13, 39); return a % 10 && b % 10 && (a % 10) + (b % 10) < 10 && a !== b ? [a, b] : undefined; });
const stSnail: Mk = (rnd, level, s) => {
  const u = SM[s], x = pick(rnd, ["snail", "turtle", "beetle", "caterpillar"]), [a, b] = up(rnd), r = a + b, why = `Both parts of the way: ${a} + ${b} = ${r}.`;
  return stQ(level, `A ${x} crawls ${L12(a, u)}, rests, and crawls ${L12(b, u)} more. How many ${pl12(u)} does it crawl in all?`, r, [[a, `It crawls on after the rest. ${why}`], [a - b > 0 ? a - b : r + 10, `Add both parts. ${why}`], [r + 10, `Check the tens. ${why}`]], why);
};
const stGrow: Mk = (rnd, level, s) => {
  const u = SM[s], x = pick(rnd, ["sunflower", "bean plant", "corn plant", "tomato plant"]), [m1, m2] = pick(rnd, [["May", "June"], ["June", "July"], ["July", "August"]]), [b, a] = pr(rnd, 41, 89, false), d = b - a, why = `How much it grew is the difference: ${b} − ${a} = ${d}.`;
  return stQ(level, `In ${m1}, a ${x} is ${L12(a, u)} tall. In ${m2}, it is ${L12(b, u)} tall. How many ${pl12(u)} did it grow?`, d, [[a + b, `Find the difference, not the sum. ${why}`], [b, `That is how tall it is in ${m2}. ${why}`], [d + 10, `Check the tens. ${why}`]], why);
};
const stNeed: Mk = (rnd, level, s) => {
  const u = stU(rnd, s), N = pick(rnd, NAMES), x = pick(rnd, ["tape", "lace", "wire"]), [n, h] = pr(rnd, 52, 96, true, 23), d = n - h, why = `What is missing: ${n} − ${h} = ${d}. Check: ${h} + ${d} = ${n}.`;
  return stQ(level, `${N} needs ${L12(n, u)} of ${x} and has ${L12(h, u)}. How many more ${pl12(u)} of ${x} does ${N} need?`, d, [[n + h, `${N} has some already: subtract. ${why}`], [h, `That is what ${N} has. ${why}`], [d + 10, `Break a ten, and the tens have 1 fewer. ${why}`]], why);
};
const stFirst: Mk = (rnd, level, s) => {
  const u = stU(rnd, s), N = pick(rnd, NAMES), x = pick(rnd, ["wire", "lace", "yarn"]);
  const [a, b] = re9(() => { const a = int(rnd, 24, 49), b = int(rnd, 14, 48); return (a % 10) + (b % 10) > 10 && a !== b && a % 10 && b % 10 ? [a, b] : undefined; }), r = a + b, why = `Used and left together make the whole roll: ${a} + ${b} = ${r}.`;
  return stQ(level, `${N} uses ${L12(a, u)} from a new roll of ${x}. ${L12(b, u)} are left. How many ${pl12(u)} of ${x} were on the roll at first?`, r, [[Math.abs(a - b), `At first there was more: add. ${why}`], [r - 10, `The ones make a new ten. ${why}`], [a, `What is left counts too. ${why}`]], why);
};
const stKite: Mk = (rnd, level, s) => {
  const u = BG[s], x = pick(rnd, ["kite", "balloon", "toy plane"]);
  const [a, d, g] = re9(() => { const a = int(rnd, 42, 78), d = int(rnd, 13, 29), g = int(rnd, 14, 38); return a % 10 < d % 10 && a % 10 && g % 10 && d !== g && a - d + g < 100 ? [a, d, g] : undefined; }), m = a - d, r = m + g, why = `Down: ${a} − ${d} = ${m}. Then up: ${m} + ${g} = ${r}.`;
  return stQ(level, `A ${x} is ${L12(a, u)} high. It goes down ${L12(d, u)} and then up ${L12(g, u)}. How many ${pl12(u)} high is it now?`, r, [[m, `It goes up again after that. ${why}`], [a + d + g, `Going down makes it less high. ${why}`], [r + 10, `Check the tens. ${why}`], [Math.abs(a + d - g), `First down, then up. ${why}`]], why);
};
const stTwice: Mk = (rnd, level, s) => {
  const u = stU(rnd, s), N = pick(rnd, NAMES), x = pick(rnd, ["wire", "lace", "yarn"]), p = re9(() => { const p = int(rnd, 13, 34); return p % 10 ? p : undefined; }), T = int(rnd, 2 * p + 11, 98), r = T - 2 * p, why = `Two pieces: ${p} + ${p} = ${2 * p}. Then ${T} − ${2 * p} = ${r}.`;
  return stQ(level, `${N} has ${L12(T, u)} of ${x} and cuts off 2 pieces, each ${L12(p, u)} long. How many ${pl12(u)} of ${x} are left?`, r, [[T - p, `There are 2 pieces, not 1. ${why}`], [2 * p, `That is what is cut off. ${why}`], [T + 2 * p, `Cutting off leaves less. ${why}`], [r + 10, `Check the tens. ${why}`]], why);
};

const P = (heading: string, text: string): IntroPart => ({ heading, text });
const sy = (s: Sys12, c: string, m: string) => (s === "c" ? c : m);
/** The questions and the introduction of each second chapter, for one system. */
const B: Record<string, { quiz: Mk[]; intro: (s: Sys12) => IntroPart[] }> = {
  "12.5.1": { quiz: [markWhich, markEnd, markGap, markBroken, markSlide, markStart], intro: (s) => [
    P("Working with the marks", `The numbers on a ruler count the spaces from 0. A thing that starts at 0 ends at the mark of its length. A thing that starts at another mark ends that many spaces later: start and length together make the end. So the end minus the start is the length, and the end minus the length is the start. This works on a broken ruler too. The space between two things goes from the end of one to the start of the other. If a thing slides along the ruler, its length stays the same.`),
    ex(sy(s, "A pen is 8 inches long and starts at the 9 mark: count on 8 from 9, so **it ends at the 17 mark**.", "A pen is 16 centimeters long and starts at the 20 mark: count on 16 from 20, so **it ends at the 36 mark**."))] },
  "12.6.1": { quiz: [unitGap(small), unitGap(big), unitTrue, unitWhich, unitFix, unitCmp], intro: (s) => [
    P("Do the number and the unit fit?", `A length is a number and a unit, and both must fit the thing. ${sy(s, "Short things have a few inches, long things have feet. 12 inches make 1 foot, 3 feet make 1 yard, and miles are for trips from town to town.", "Short things have some centimeters, long things have meters. 100 centimeters make 1 meter, and kilometers are for trips from town to town. Kilograms tell how heavy a thing is, not how long.")} Picture the thing: could it be that long? If not, the unit or the number is wrong. To compare two lengths, look at the units first: a small number of a long unit can be more than a big number of a short unit.`),
    ex(sy(s, "A cat 20 feet long? That is as long as a truck. **A cat is about 20 inches long**.", "A cat 50 meters long? That is as long as a big pool. **A cat is about 50 centimeters long**."))] },
  "12.3.1": { quiz: [kmUnit(small), kmUnit(big), kmWhich, kmOrder, kmGap, kmPair], intro: () => [
    P("Centimeters, meters or kilometers?", "From the shortest unit to the longest: centimeters, then meters, then kilometers. 100 centimeters make 1 meter, and 1,000 meters make 1 kilometer. Centimeters are for short things, like a phone. Meters are for long or tall things, like a fence. Kilometers are for very long ways, like the way to another town. Kilograms are not for lengths: they tell how heavy a thing is. Check each thing on its own."),
    ex("A walk through a big forest is very long: **use kilometers for it**. A ring is short: use centimeters.")] },
  "12.6.2": { quiz: [estLook(false), estLook(true), estOff, estClosest, estRow, estBetween], intro: (s) => [
    P("Estimate by looking", "An estimate is a good guess. If you know how long one thing is, look how many times it fits along another thing, and add its length that many times. Is the other thing half as long? Then take half. After measuring, check the guess: how far off it is, is the difference between the guess and the length. The closest guess has the smallest difference. An estimate between two lengths must be more than one and less than the other."),
    ex(sy(s, "A pen is about 6 inches long and fits 4 times along a tray: 6 + 6 + 6 + 6, so **the tray is about 24 inches long**.", "A pen is about 15 centimeters long and fits 3 times along a tray: 15 + 15 + 15, so **the tray is about 45 centimeters long**."))] },
  "12.7.1": { quiz: [toolOnce, toolString, toolNeed, toolTimes, toolBoth, toolAround], intro: (s) => [
    P("Working with tools", `A ruler is ${sy(s, "12 inches", "30 centimeters")} long and stiff. ${sy(s, "A yardstick is 36 inches", "A meter stick is 100 centimeters")} long and stiff. A measuring tape is long and bends. A thing shorter than the ruler is measured in one go. For a longer thing, lay the tool down again and again, and add its length each time. No tape? Put a string once around a round thing, lay the string out straight, and measure that part of the string.`),
    ex(sy(s, "A yardstick laid down 3 times and a ruler once: 36 + 36 + 36 + 12, so **the hall is 120 inches long**.", "A meter stick laid down 5 times and a ruler once: 500 + 30, so **the hall is 530 centimeters long**."))] },
  "12.7.2": { quiz: [twoUnit, twoSum, twoCut, twoMore, twoOrder, twoNot], intro: (s) => [
    P("One length, two units", `${sy(s, "1 foot is 12 inches. 1 yard is 3 feet, or 36 inches.", "1 meter is 100 centimeters.")} The same length can be told in both units: the small unit needs the bigger number. Add ${sy(s, "12 for each foot, or 3 for each yard", "100 for each meter")}. To compare, to cut off, or to find what is missing, first write both lengths in the small unit. Then subtract, or count on.`),
    ex(sy(s, "A 5-foot board has 5 groups of 12 inches: 60 inches. Cut off 50 inches, and **10 inches are left**.", "A 7-meter rope is 700 centimeters. Cut off 650 centimeters, and **50 centimeters are left**."))] },
  "12.8.3": { quiz: [cmpTable(false), cmpLess, cmpBetween, cmpTable(true), cmpChain, cmpCut], intro: (s) => [
    P("More than two lengths", `Read each length and its unit first. In a table, every row is one thing. How much longer: the longer length minus the shorter one. Some ${sy(s, "inches", "centimeters")} shorter: subtract; longer: add. A length between two others is more than one and less than the other. If one thing is compared with a second, and the second with a third, start with the length you know and go step by step. To make two things equal, cut off the part that is too long.`),
    ex(sy(s, "Ropes of 120, 105 and 98 inches: the longest is 120 − 98 = **22 inches longer than the shortest**.", "Ropes of 120, 105 and 98 centimeters: the longest is 120 − 98 = **22 centimeters longer than the shortest**."))] },
  "12.8.4": { quiz: [rcMost, rcOrder, rcBy, rcSame, rcBoth, rcGrow], intro: (s) => [
    P("Many things on one ruler", "Find the length of each thing first: the spaces from its start to its end. Then compare the lengths. To put things in order, start with the longest or the shortest, as asked. Two things can be the same length and end at different marks, because they start at different marks. For two things end to end, add their lengths, then compare. How much longer one must be to be as long as another: the difference of the two lengths."),
    ex(sy(s, "A pen of 14 inches, a stick of 5 and a straw of 6: together the last two are 11, so **the pen is 3 inches longer than both together**.", "A pen of 20 centimeters, a stick of 9 and a straw of 8: together the last two are 17, so **the pen is 3 centimeters longer than both together**."))] },
  "14.1.3": { quiz: [stSnail, stGrow, stNeed, stFirst, stKite, stTwice], intro: (s) => [
    P("Stories of moving and growing", "Ask what happens in the story. One way and then more of it: add. Growing from one height to another: the difference tells how much. Something needed and something there already: the difference is missing. What was used and what is left make what there was at first: add. Up means more, down means less, one step after the other. Two pieces of the same length are both cut off: add them first, then subtract."),
    ex(sy(s, "A tree house is 105 inches up and a bird sits 17 inches higher: 105 + 17 = 122, so **the bird is 122 inches up**.", "A tree house is 305 centimeters up and a bird sits 17 centimeters higher: 305 + 17 = 322, so **the bird is 322 centimeters up**."))] },
};
/** The second chapter of a skill, `us` only when the chapter's US version is one of these too. */
export const second = (id: string, ownUs?: GkChapter["us"]): GkChapter => {
  const b = B[id];
  return { ...C(id, b.intro("m"), S6("m", b.quiz)), us: ownUs ?? { intro: b.intro("c"), quiz: C(id, b.intro("c"), S6("c", b.quiz)).quiz } };
};
