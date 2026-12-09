// Math mode M9: Grade 2 (docs/prompts/MathMode.md, Step M9; prompt docs/prompts/MathMode_M9_G2.md). Same method as
// Kindergarten and Grade 1: every chapter has a generator, its pictures drawn from its numbers, and the tests work every
// answer out again (test/math-g2.test.ts). No audio in Grade 2 (children read): no question has `say` or `speak`. Owner,
// 3 Dec 2026: word problems use generators, like Kindergarten and Grade 1 (fixed Grade 2 story sentences, only names,
// things and numbers change). Set 1 of each chapter (data/math/g2/<number>.json, written by tools/math/make-gk.mjs) is its
// generator with seed 1. Each chapter goes past Grade 1 (pedagogical rule 2): two steps, three and four numbers,
// equations with numbers on both sides, strategies chosen and checked, mistakes explained, open number lines and bar
// diagrams as models (Common Core 2.OA.A.1, 2.OA.B.2, 2.NBT.B.6).
import type { IntroPart, Level, Question } from "./course";
import type { CountPic, CubeColour, LenThing, Share, SolidKind, Thing, VennItem } from "../render/art-count";
import { type GkChapter, type Opt, type Rnd, NOUN, NAMES, MINUS, make, six, pick, int, shuffled, many, cap, ex, pickOne, W, WORD } from "./gk";
import type { Coin } from "../render/art-time";
import { numQ, textQ, SH14, OPEN14, CURVE14, COL14, corners14, sides14, lens14, sq14, equal14, convex14, turn14, turns14, VEF14, SNAME14 } from "./g1";

const M = MINUS;

// ---- equations: written, worked out and checked (shared by every Grade 2 Topic) ----
/** "8 + 5 − 3" from 8, 5, −3. */
const E = (...t: number[]) => t.map((v, i) => (i === 0 ? String(v) : v < 0 ? `${M} ${-v}` : `+ ${v}`)).join(" ");
const total = (t: number[]) => t.reduce((a, b) => a + b, 0);
/** The value of "8 + 5 − 3" (left to right). */
const ev = (s: string): number => { const t = s.trim().split(" "); let v = Number(t[0]); for (let i = 1; i < t.length; i += 2) v += (t[i] === "+" ? 1 : -1) * Number(t[i + 1]); return v; };
const single = (s: string) => !s.trim().includes(" ");
const fillIn = (eq: string, x: number) => eq.split("___").join(String(x));
const holds = (eq: string) => { const [l, r] = eq.split(" = "); return ev(l) === ev(r); };
/** What the two sides make: "8 + 7 = 15, not 14." or "8 + 7 = 15, but 5 + 9 = 14." */
function sides(eq: string): string {
  const [l, r] = eq.split(" = "), lv = ev(l), rv = ev(r);
  return single(r) ? `${l} = ${lv}, not ${r}.` : single(l) ? `${r} = ${rv}, not ${l}.` : `${l} = ${lv}, but ${r} = ${rv}.`;
}
/** A true equation, checked: "8 + 7 = 15." or "8 + 7 = 15 and 6 + 9 = 15: both sides are the same." */
function checked(eq: string): string { const [l, r] = eq.split(" = "); return single(l) || single(r) ? `${eq}.` : `${l} = ${ev(l)} and ${r} = ${ev(r)}: both sides are the same.`; }
function solve(eq: string): number { for (let x = 0; x <= 100; x++) if (holds(fillIn(eq, x))) return x; throw new Error(`no answer: ${eq}`); }

/** A missing number anywhere in an equation; the question ends with the equation. `pre`: a sentence or a fact before it;
 * `mist`: the likely mistakes, each with what went wrong; `how`: the strategy, said in the right answer. */
function eqQ(rnd: Rnd, level: Level, eq: string, mist: [number, string][] = [], how = "", pre = "", extra: Partial<Question> = {}, hi = 40): Question {
  const n = solve(eq), f = (o: number) => fillIn(eq, o);
  const cands = [...mist.map(([o, t]) => [o, `${t} ${sides(f(o))}`]), ...shuffled(rnd, [n + 1, n - 1, n + 2, n - 2, n + 3, n - 3]).map((o) => [o, `With ${o}: ${sides(f(o))}`])];
  return numQ(level, pre ? `${pre} ${eq}` : eq, n, cands, `${n}. ${how ? `${how} ` : ""}${checked(f(n))}`, { shuffle: true, ...extra }, hi);
}
/** One true equation among false ones (or, with `notTrue`, one false among true ones). */
function trueQ(level: Level, question: string, right: string, others: string[], notTrue = false): Question {
  if (holds(right) === notTrue) throw new Error(`trueQ: ${right}`);
  const wrong = others.filter((o) => holds(o) === notTrue && o !== right).map((o) => [o, notTrue ? `This one is true: ${checked(o)}` : `This one is false: ${sides(o)}`]);
  return textQ(level, question, right, wrong, notTrue ? `${right}. It is false: ${sides(right)}` : `${right}. It is true: ${checked(right)}`);
}
/** Equations that are false by a little: the same left side with a total 1 or 2 away. */
const offBy = (rnd: Rnd, expr: string) => shuffled(rnd, [1, -1, 2, -2]).map((d) => `${expr} = ${ev(expr) + d}`);

// ---- numbers by level ----
const lv = (i: number) => Math.floor(i / 2);
const by = (rnd: Rnd, i: number, r: [number, number][]) => int(rnd, ...r[lv(i)]);
/** Two one-digit parts (3 to 9), the sum easy 11 to 13, medium 13 to 16, hard 15 to 18 (always past 10). */
function pp(rnd: Rnd, i: number, diff = true): [number, number] {
  for (;;) { const s = by(rnd, i, [[11, 13], [13, 16], [15, 18]]), a = int(rnd, Math.max(3, s - 9), Math.min(9, s - 3)); if (!diff || 2 * a !== s) return [a, s - a]; }
}
/** A teen number and a one-digit number to take away past ten (n easy 11 to 13, medium 13 to 16, hard 15 to 18). */
function nk(rnd: Rnd, i: number): [number, number] { const n = by(rnd, i, [[11, 13], [13, 16], [15, 18]]); return [n, int(rnd, Math.max(3, n - 9), 9)]; }
/** `k` numbers from lo to hi (all different with `diff`) whose sum lies in [s0, s1]. */
function parts(rnd: Rnd, k: number, lo: number, hi: number, [s0, s1]: [number, number], diff = false): number[] {
  for (;;) { const l = Array.from({ length: k }, () => int(rnd, lo, hi)), s = total(l); if (s >= s0 && s <= s1 && (!diff || new Set(l).size === k)) return l; }
}
/** Three one-digit numbers: easy 11 to 14 in all, medium 14 to 17, hard 16 to 20. */
const tri = (rnd: Rnd, i: number, diff = true) => parts(rnd, 3, 2, 9, ([[11, 14], [14, 17], [16, 20]] as [number, number][])[lv(i)], diff);
/** Four numbers: easy 12 to 14 in all, medium 14 to 17, hard 17 to 20. */
const quad = (rnd: Rnd, i: number) => parts(rnd, 4, 1, 8, ([[12, 14], [14, 17], [17, 20]] as [number, number][])[lv(i)]);

// ---- pictures ----
const PICT: Thing[] = ["star", "heart", "coin", "mooncake", "lantern"];
const nm = (t: Thing, n: number) => NOUN[t][n === 1 ? 0 : 1];
/** Things in rows, one kind a row. */
const rowsPic = (ts: Thing[], ns: number[]): CountPic => ({ kind: "group", rows: ns.map((n, i) => many(n, ts[i])), bg: "card" });
/** Two ten frames, one above the other: a things on the top frame, b on the bottom one. */
const frames = (t: Thing, a: number, b: number): CountPic => ({ kind: "frame", cells: [...many(a, t), ...many(10 - a, null), ...many(b, t), ...many(10 - b, null)] });
const open = (start: number, steps: number[], o: { end?: boolean; askStep?: number; hide?: number[] } = {}): CountPic => ({ kind: "open", start, steps, ...o });
/** Make-ten jumps from a for b: to 10, then the rest. */
const tenSteps = (a: number, b: number) => [10 - a, b - (10 - a)];

// ==== Topic 1: Fluently Add and Subtract Within 20. Grade 1 Topics 2 to 5 already add and subtract within 20 with every
// strategy (counting on and back, doubles, make ten, related facts, fact families, true or false, balance with two numbers on
// a side, stories with the unknown anywhere). Grade 2 goes further (Common Core 2.OA.B.2 fluency, 2.OA.A.1 one- and two-step
// problems, 2.NBT.B.6 four numbers): three and four numbers, two steps, equations with three numbers on a side, the steps of
// a strategy chosen and checked, mistakes explained, patterns, fact families reasoned about, open number lines with jumps
// of any size and bar diagrams; story sentences of their own ====

// ---- adding in any order, three and four numbers ----
/** All the orders of three different numbers but the one given. */
const orders = (t: number[]) => [[t[0], t[2], t[1]], [t[1], t[0], t[2]], [t[1], t[2], t[0]], [t[2], t[0], t[1]], [t[2], t[1], t[0]]];
/** "Which is equal to 4 + 9 + 6?" (the same numbers in another order; the others have one number changed). */
function sameAs1(rnd: Rnd, level: Level, t: number[]): Question {
  const s = total(t), [r, ...o] = shuffled(rnd, orders(t)), right = E(...r);
  const wrong = shuffled(rnd, o.flatMap((x) => [0, 1, 2].flatMap((j) => [1, -1].map((d) => ({ y: x.map((v, k) => (k === j ? v + d : v)), j })))))
    .filter(({ y }) => y.every((v) => v >= 1 && v <= 9)).map(({ y, j }) => [E(...y), `${E(...y)} makes ${total(y)}, not ${s}: ${y[j]} is not one of the numbers.`]);
  return textQ(level, `Which is equal to ${E(...t)}?`, right, wrong, `${right}. The same numbers in another order make the same sum, ${s}.`);
}
/** "Which is NOT equal to 8 + 7 + 2?" */
function notSame1(rnd: Rnd, level: Level, t: number[]): Question {
  const s = total(t), o = shuffled(rnd, orders(t)), j = int(rnd, 0, 2), d = pick(rnd, [1, -1, 2]), y = o[3].map((v, k) => (k === j ? v + d : v)), right = E(...y);
  return textQ(level, `Which is NOT equal to ${E(...t)}?`, right, o.slice(0, 3).map((x) => [E(...x), `${E(...x)} has the same numbers in another order: it makes ${s} too.`]),
    `${right}. It makes ${total(y)}, not ${s}: ${y[j]} is not one of the numbers.`);
}

// ---- facts to 10, Grade 2 forms ----
/** "Which two numbers make 9? 2, 4, 5, 7" (only one pair of the four does). */
function pair4(rnd: Rnd, level: Level, n: number): Question {
  for (;;) {
    const a = int(rnd, 1, n - 1), l = shuffled(rnd, [a, n - a, int(rnd, 1, 9), int(rnd, 1, 9)]);
    const pairs: [number, number][] = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]].map(([i, j]) => [l[i], l[j]]);
    if (new Set(l).size < 4 || pairs.filter(([x, y]) => x + y === n).length !== 1) continue;
    const [r, ...w] = [pairs.find(([x, y]) => x + y === n)!, ...shuffled(rnd, pairs.filter(([x, y]) => x + y !== n))];
    return textQ(level, `Which two numbers make ${n}? ${l.join(", ")}`, `${r[0]} and ${r[1]}`, w.slice(0, 3).map(([x, y]) => [`${x} and ${y}`, `${x} + ${y} = ${x + y}, not ${n}.`]), `${r[0]} and ${r[1]}. ${r[0]} + ${r[1]} = ${n}.`);
  }
}
/** "Which two sums both make 9?" */
function twoFacts(rnd: Rnd, level: Level, n: number, lo = 1): Question {
  const ways = shuffled(rnd, Array.from({ length: n - 2 * lo + 1 }, (_, k) => k + lo).filter((a) => a <= 9 && n - a <= 9 && a >= lo && n - a >= lo)), f = (a: number, d = 0) => `${a} + ${n - a + d}`;
  const [a, b, c, e] = ways, right = `${f(a)} and ${f(b)}`, wrong: string[][] = [];
  for (const [x, y, d] of [[c, e, 1], [a, c, -1], [b, e, 1], [c, a, -1], [e, b, -1], [a, e, 1]] as number[][]) { const z = n - y + d; if (wrong.length < 3 && x !== y && z >= 1 && z <= 9) wrong.push([`${f(x)} and ${f(y, d)}`, `${f(y, d)} makes ${n + d}, not ${n}.`]); }
  return textQ(level, `Which two sums both make ${n}?`, right, wrong, `${right}. ${f(a)} = ${n} and ${f(b)} = ${n}.`);
}
/** "Two numbers make 9. One is 3 more than the other. Which are they?" */
function relPair(rnd: Rnd, level: Level, n: number, d: number): Question {
  const y = (n - d) / 2, x = y + d, l = (p: number, q: number) => `${p} and ${q}`;
  const cands: [string, string][] = shuffled(rnd, [[x + 1, y - 1], [x - 1, y + 1], [x + 2, y - 2]]).filter(([p, q]) => q >= 1 && p !== q).map(([p, q]) => [l(p, q), `${p} + ${q} = ${n}, but ${p} is ${Math.abs(p - q)} more than ${q}, not ${d}.`]);
  const more: [string, string][] = [[l(x + 1, y + 1), `${x + 1} is ${d} more than ${y + 1}, but ${x + 1} + ${y + 1} = ${n + 2}, not ${n}.`], [l(x - 1, y - 1), `${x - 1} is ${d} more than ${y - 1}, but ${x - 1} + ${y - 1} = ${n - 2}, not ${n}.`]];
  return textQ(level, `Two numbers make ${n}. One is ${d} more than the other. Which are they?`, l(x, y), [...cands.slice(0, 2), ...shuffled(rnd, more)].filter(([o]) => !o.includes("-")), `${l(x, y)}. ${x} + ${y} = ${n}, and ${x} is ${d} more than ${y}.`);
}
/** "Which three numbers make 10?" */
function three10(rnd: Rnd, level: Level): Question {
  const r = parts(rnd, 3, 1, 7, [10, 10], true), l = (x: number[]) => x.join(", "), wrong: string[][] = [];
  while (wrong.length < 3) { const w = parts(rnd, 3, 1, 7, pick(rnd, [[9, 9], [11, 11], [8, 8]] as [number, number][]), true); if (!wrong.some(([o]) => o === l(w))) wrong.push([l(w), `${E(...w)} = ${total(w)}, not 10.`]); }
  return textQ(level, "Which three numbers make 10?", l(r), wrong, `${l(r)}. ${E(...r)} = 10.`);
}

// ---- models of addition: rows of things, cube trains, open number lines ----
/** "Which equation matches the model?": the parts (in the model's order) and their total; `first`: the total first. */
function modelEq(rnd: Rnd, level: Level, question: string, ps: number[], pic: CountPic, first: boolean): Question {
  const s = total(ps), say = (l: number[], t: number) => (first ? `${t} = ${E(...l)}` : `${E(...l)} = ${t}`), right = say(ps, s), wrong: [string, string][] = [];
  const tries: [number[], number, string][] = [
    [ps, s + 1, `${E(...ps)} makes ${s}, not ${s + 1}.`], [ps, s - 1, `${E(...ps)} makes ${s}, not ${s - 1}.`],
    ...ps.map((p, j): [number[], number, string] => { const l = ps.map((v, k) => (k === j ? v + 1 : v)); return [l, s + 1, `It is true, but the model shows ${p}, not ${p + 1}.`]; }),
    [ps.slice(0, -1), s - ps[ps.length - 1], `It leaves out the ${ps[ps.length - 1]}: the model shows ${ps.length} parts.`],
  ];
  for (const [l, t, w] of shuffled(rnd, tries)) { const o = say(l, t); if (wrong.length < 3 && o !== right && !wrong.some(([x]) => x === o)) wrong.push([o, w]); }
  return make(level, question, right, wrong, `${right}. The model shows ${ps.join(", ")}: ${E(...ps)} = ${s}.`, { pic });
}
/** "Which equation does NOT match the picture?" (two kinds: the true one with other numbers does not match). */
function notMatch(rnd: Rnd, level: Level, a: number, b: number, pic: CountPic): Question {
  const s = a + b, d = pick(rnd, [1, 2]), right = `${a} + ${b + d} = ${s + d}`;
  const ok = shuffled(rnd, [`${a} + ${b} = ${s}`, `${b} + ${a} = ${s}`, `${s} = ${a} + ${b}`, `${s} ${M} ${a} = ${b}`, `${s} ${M} ${b} = ${a}`]).slice(0, 3);
  return textQ(level, "Which equation does NOT match the picture?", right, ok.map((o) => [o, `It matches: it uses ${a}, ${b} and ${s}, the numbers in the picture.`]), `${right}. It is true, but the picture shows ${b}, not ${b + d}.`, { pic });
}
/** "Then 2 more stars come. Which equation tells how many there are now?" */
function morePic(rnd: Rnd, level: Level, ts: Thing[], ns: number[], c: number): Question {
  const all = [...ns, c], s = total(all), right = `${E(...all)} = ${s}`, t = ts[0], wrong: [string, string][] = [];
  for (const [o, w] of shuffled(rnd, [[`${E(...ns)} = ${total(ns)}`, `That is before the ${c} more come.`], [`${E(...ns, -c)} = ${total(ns) - c}`, `The ${c} ${nm(t, c)} come: add them, do not take them away.`],
    [`${E(...ns.slice(1), c)} = ${total(ns.slice(1)) + c}`, "It leaves out the first row of the picture."], [`${E(...all)} = ${s + 1}`, `${E(...all)} makes ${s}, not ${s + 1}.`]] as [string, string][])) wrong.push([o, w]);
  wrong.push([`${E(...ns, c + 1)} = ${s + 1}`, `It is true, but ${c} more come, not ${c + 1}.`], [`${E(...all)} = ${s - 1}`, `${E(...all)} makes ${s}, not ${s - 1}.`]);
  return textQ(level, `Then ${c} more ${nm(t, c)} come. Which equation tells how many there are now?`, right, wrong, `${right}. Add the rows, then the ${c} more.`, { pic: rowsPic(ts, ns) });
}
const things = (rnd: Rnd, k: number) => shuffled(rnd, PICT).slice(0, k);
const cubes3 = (ns: number[]): CountPic => ({ kind: "cubes", towers: [ns.flatMap((n, i) => many(n, (["red", "blue", "yellow"] as CubeColour[])[i]))], across: true, slots: 10 });

// ---- true and false with three and four numbers ----
function trueAdd(rnd: Rnd, level: Level, k: number, both: boolean, notTrue = false): Question {
  const mk = () => { const l = parts(rnd, k, 2, 9, [11, 20]); if (!both) return E(...l); const s = total(l), key = (x: number[]) => [...x].sort().join(); for (;;) { const r = parts(rnd, s > 18 ? 3 : 2 + int(rnd, 0, 1), 2, 9, [s, s]); if (key(r) !== key(l)) return `${E(...l)} = ${E(...r)}`; } };
  const fix = (x: string) => (x.includes("=") ? x : `${x} = ${ev(x)}`), bad = (x: string) => (x.includes("=") ? `${x.split(" = ")[0]} = ${E(...x.split(" = ")[1].split(" + ").map(Number).map((v, j) => (j === 0 ? v + pick(rnd, [1, -1]) : v)))}` : offBy(rnd, x)[0]);
  const q = notTrue ? "Which equation is NOT true?" : "Which equation is true?";
  const more = (f: () => string) => Array.from({ length: 8 }, f);
  return notTrue ? trueQ(level, q, bad(mk()), more(() => fix(mk())), true) : trueQ(level, q, fix(mk()), more(() => bad(mk())));
}
/** Subtraction (or mixed) equations, true or not: "17 − 8 − 2 = 7". */
function chainExpr(rnd: Rnd, kind: "sub" | "mix", k: number): string {
  for (;;) {
    const n = int(rnd, 12, 20), l = [n, ...Array.from({ length: k - 1 }, () => (kind === "sub" || rnd() < 0.5 ? -int(rnd, 2, 9) : int(rnd, 2, 9)))];
    if (kind === "mix" && l.slice(1).every((v) => v < 0)) l[1] = -l[1];
    if (l.some((v, j) => j > 1 && v === -l[j - 1])) continue;
    let ok = true, v = 0; for (const x of l) { v += x; if (v < 0 || v > 20) ok = false; }
    if (ok && v >= 1) return E(...l);
  }
}
function trueChain(rnd: Rnd, level: Level, kind: "sub" | "mix", k: number, both: boolean, notTrue = false): Question {
  const mk = () => { const x = chainExpr(rnd, kind, k); if (!both) return `${x} = ${ev(x)}`; for (;;) { const y = chainExpr(rnd, kind, 2 + int(rnd, 0, 1)); if (ev(y) === ev(x)) return `${x} = ${y}`; } };
  const step = (v: number, ds: number[]) => v + pick(rnd, ds.filter((d) => v + d >= 1 && v + d <= 20));
  const bad = (eq: string) => { const [l, r] = eq.split(" = "); return single(r) ? `${l} = ${step(ev(l), [1, -1, 2])}` : `${l} = ${r.replace(/^\d+/, (m) => String(step(Number(m), [1, -1])))}`; };
  const q = notTrue ? "Which equation is NOT true?" : `Which ${kind === "sub" ? "subtraction " : ""}equation is true?`;
  const more = (f: () => string) => Array.from({ length: 8 }, f);
  return notTrue ? trueQ(level, q, bad(mk()), more(mk), true) : trueQ(level, q, mk(), more(() => bad(mk())));
}

// ---- counting on and back in jumps ----
/** "To add 7 + 6, count on to 10 first. Which jumps?" ("+3, then +3") */
function jumpsOn(rnd: Rnd, level: Level, a: number, b: number): Question {
  const x = 10 - a, y = b - x, j = (p: number, q: number) => `+${p}, then +${q}`;
  const w = shuffled(rnd, [[x, y + 1, `${a} + ${x} = 10, but ${x} + ${y + 1} = ${b + 1}: one jump too many.`], [x + 1, y - 1, `${a} + ${x + 1} = ${a + x + 1}: that jumps past 10.`], [x, y - 1, `${x} + ${y - 1} = ${b - 1}, not ${b}.`], [x - 1, y + 1, `${a} + ${x - 1} = ${a + x - 1}: that stops before 10.`],
    [x, b, `${x} of the ${b} is used to reach 10: only ${y} is left for the second jump.`], [y, x, `${a} + ${y} = ${a + y}: the first jump must reach 10.`], [x + 2, y - 2, `${a} + ${x + 2} = ${a + x + 2}: that jumps past 10.`]] as [number, number, string][])
    .filter(([p, q]) => p > 0 && q > 0 && !(p === x && q === y)).map(([p, q, t]) => [j(p, q), t]);
  return textQ(level, `To add ${a} + ${b}, count on to 10 first. Which jumps?`, j(x, y), w, `${j(x, y)}. ${a} + ${x} = 10, then ${y} more: ${x} + ${y} = ${b}.`);
}
/** "To find 15 − 7, count on from 7 to 15. Which jumps?" */
function onJumps(rnd: Rnd, level: Level, n: number, k: number): Question {
  const x = 10 - k, y = n - 10, j = (p: number, q: number) => `+${p}, then +${q}`;
  const w = shuffled(rnd, [[x, y + 1, `${k} + ${x} = 10, then +${y + 1} lands on ${n + 1}, not ${n}.`], [x + 1, y, `${k} + ${x + 1} = ${k + x + 1}: that jumps past 10.`], [x, y - 1, `From 10, +${y - 1} lands on ${n - 1}, not ${n}.`], [x - 1, y, `${k} + ${x - 1} = ${k + x - 1}: that stops before 10.`],
    [y, x, `${k} + ${y} = ${k + y}: the first jump must reach 10.`], [x, n - k, `The jumps together are ${n - k}: the second jump is only from 10 to ${n}.`], [x, y + 2, `From 10, +${y + 2} lands on ${n + 2}, not ${n}.`], [x + 2, y, `${k} + ${x + 2} = ${k + x + 2}: that jumps past 10.`], [x + 1, y - 1, `${k} + ${x + 1} = ${k + x + 1}: that jumps past 10.`]] as [number, number, string][])
    .filter(([p, q]) => p > 0 && q > 0 && !(p === x && q === y)).map(([p, q, t]) => [j(p, q), t]);
  return textQ(level, `To find ${n} ${M} ${k}, count on from ${k} to ${n}. Which jumps?`, j(x, y), w, `${j(x, y)}. From ${k} to 10 is ${x}, from 10 to ${n} is ${y}: ${n} ${M} ${k} = ${x + y}.`);
}
/** "Which jumps show 13 − 5 by counting back to 10 first?" ("−3, then −2") */
function backJumps(rnd: Rnd, level: Level, n: number, k: number): Question {
  const x = n - 10, y = k - x, j = (p: number, q: number) => `${M}${p}, then ${M}${q}`;
  const w = shuffled(rnd, [[x, y + 1, `${x} + ${y + 1} = ${k + 1}: one jump too many.`], [x + 1, y - 1, `${n} ${M} ${x + 1} = ${n - x - 1}: that jumps past 10.`], [x, y - 1, `${x} + ${y - 1} = ${k - 1}, not ${k}.`], [x - 1, y + 1, `${n} ${M} ${x - 1} = ${n - x + 1}: that stops before 10.`],
    [x, k, `${x} of the ${k} is used to reach 10: only ${y} is left for the second jump.`], [y, x, `${n} ${M} ${y} = ${n - y}: the first jump must reach 10.`], [x + 2, y - 2, `${n} ${M} ${x + 2} = ${n - x - 2}: that jumps past 10.`]] as [number, number, string][])
    .filter(([p, q]) => p > 0 && q > 0 && !(p === x && q === y)).map(([p, q, t]) => [j(p, q), t]);
  return textQ(level, `Which jumps show ${n} ${M} ${k} by counting back to 10 first?`, j(x, y), w, `${j(x, y)}. ${n} ${M} ${x} = 10, then ${y} more: ${x} + ${y} = ${k}.`);
}
/** "Which equation does the open number line show?" (`back`: jumps back). */
function lineEq(rnd: Rnd, level: Level, start: number, steps: number[], form: "two" | "all"): Question {
  const back = steps[0] < 0, k = Math.abs(total(steps)), end = start + total(steps), say = (t: number[], e: number) => `${E(start, ...t)} = ${e}`;
  const right = form === "two" ? say([total(steps)], end) : say(steps, end);
  const cand: [string, string][] = [
    [say(form === "two" ? [total(steps) + (back ? -1 : 1)] : steps.map((s, j) => (j === 0 ? s + (back ? -1 : 1) : s)), end + (back ? -1 : 1)), `It is true, but the jumps are ${steps.map(Math.abs).join(" and ")}: ${k} in all.`],
    [say(form === "two" ? [total(steps)] : steps, end + 1), `It is false: ${E(start, ...steps)} = ${end}.`],
    [say(form === "two" ? [total(steps)] : steps, end - 1), `It is false: ${E(start, ...steps)} = ${end}.`],
    [say([steps[0]], start + steps[0]), `That is only the first jump; the line goes on to ${end}.`],
  ];
  return textQ(level, "Which equation does the open number line show?", right, shuffled(rnd, cand).filter(([o]) => o !== right), `${right}. It starts at ${start} and jumps ${steps.map((s) => (s < 0 ? `back ${-s}` : `${s}`)).join(", then ")}.`, { pic: open(start, steps) });
}
/** "Kai counts on to add 8 + 5: he says 8, 9, 10, 11, 12 and gets 12. What did Kai do wrong?" (he said the start) */
function countErr(rnd: Rnd, level: Level, a: number, b: number, sub: boolean): Question {
  const N = pick(rnd, NAMES), said = Array.from({ length: b }, (_, k) => (sub ? a - k : a + k)), got = said[b - 1];
  const q = sub ? `${N} counts back ${b} from ${a}: ${N} says ${said.join(", ")} and gets ${got}. What went wrong?` : `${N} counts on to add ${a} + ${b}: ${N} says ${said.join(", ")} and gets ${got}. What went wrong?`;
  const right = `${N} said ${a} as a count`, real = sub ? a - b : a + b;
  return textQ(level, q, right, [[`${N} should start at ${b}`, `Starting at ${a} is fine. Say the next number first: ${sub ? a - 1 : a + 1}.`], [`${N} counted ${b + 1} numbers`, `${N} said ${b} numbers, but the first was ${a} itself.`],
    [`Nothing: ${got} is right`, `${a} ${sub ? M : "+"} ${b} = ${real}, not ${got}.`]], `${right}. Start at ${a} and say the next number first: the last number is ${real}.`);
}

/** "Ana counts on from 8 to 13 to find 13 − 8: Ana says 8, 9, 10, 11, 12, 13 and gets 6. What went wrong?" */
function subOnErr(rnd: Rnd, level: Level, n: number, k: number): Question {
  const N = pick(rnd, NAMES), said = Array.from({ length: n - k + 1 }, (_, j) => k + j), r = n - k, right = `${N} counted ${k} too`;
  return textQ(level, `${N} counts on from ${k} to ${n} to find ${n} ${M} ${k}: ${N} says ${said.join(", ")} and gets ${r + 1}. What went wrong?`, right,
    [[`${N} should count back`, `Counting on from ${k} to ${n} works too; just do not count ${k}.`], [`${N} should stop at ${n - 1}`, `Stop at ${n}, but start counting at ${k + 1}.`], [`Nothing: ${r + 1} is right`, `${n} ${M} ${k} = ${r}, not ${r + 1}.`]],
    `${right}. Start at ${k} and count ${k + 1}, ${k + 2} … up to ${n}: that is ${r}.`);
}

// ---- doubles and near doubles ----
const dbl = (a: number) => `${a} + ${a}`;
function notDouble(rnd: Rnd, level: Level): Question {
  const odd = 2 * int(rnd, 5, 9) + 1, ev2 = shuffled(rnd, [10, 12, 14, 16, 18, 20].filter((x) => Math.abs(x - odd) < 7)).slice(0, 3);
  return textQ(level, "Which number is NOT a double?", String(odd), ev2.map((x) => [String(x), `${x} = ${dbl(x / 2)}: it is a double.`]), `${odd}. ${odd} = ${(odd - 1) / 2} + ${(odd + 1) / 2}: no number added to itself makes it.`);
}
/** "A double plus 3 makes 17. Which double?" */
function dblPlus(rnd: Rnd, level: Level, h: number, k: number): Question {
  const t = 2 * h + k;
  return textQ(level, `A double plus ${k} makes ${t}. Which double?`, dbl(h), shuffled(rnd, [[h + 1, `${dbl(h + 1)} = ${2 * h + 2}, and ${2 * h + 2} + ${k} = ${2 * h + 2 + k}, not ${t}.`], [h - 1, `${dbl(h - 1)} = ${2 * h - 2}, and ${2 * h - 2} + ${k} = ${2 * h - 2 + k}, not ${t}.`],
    [h + 2, `${dbl(h + 2)} = ${2 * h + 4}: that is more than ${t} already.`]] as [number, string][]).map(([x, w]) => [dbl(x), w]), `${dbl(h)}. ${dbl(h)} = ${2 * h}, and ${2 * h} + ${k} = ${t}.`);
}
/** "Which near double makes 17?" */
function nearPick(rnd: Rnd, level: Level, h: number): Question {
  const t = 2 * h + 1;
  return textQ(level, `Which near double makes ${t}?`, `${h} + ${h + 1}`, shuffled(rnd, [[`${h - 1} + ${h + 2}`, `It makes ${t}, but ${h - 1} and ${h + 2} are not next to each other.`], [dbl(h), `That is a double: it makes ${2 * h}.`], [`${h + 1} + ${h + 2}`, `It is a near double, but it makes ${t + 2}.`], [`${h - 1} + ${h}`, `It is a near double, but it makes ${t - 2}.`]]).slice(0, 3),
    `${h} + ${h + 1}. ${h} and ${h + 1} are next to each other: ${dbl(h)} = ${2 * h}, and 1 more is ${t}.`);
}
/** "Lea uses 9 + 9 = 18 to find 9 + 8. What does Lea do next?" */
function nextStep(rnd: Rnd, level: Level, b: number, d: 1 | -1): Question {
  const N = pick(rnd, NAMES), s = 2 * b, c = b + d, o = (x: string) => x;
  const opts: [string, string][] = shuffled(rnd, [[`${s} ${d > 0 ? M : "+"} 1`, `${c} is 1 ${d > 0 ? "more" : "less"} than ${b}, so the sum is 1 ${d > 0 ? "more" : "less"}.`], [`${s} ${d > 0 ? "+" : M} ${c}`, `${N} already added ${b}; only the 1 ${d > 0 ? "more" : "less"} is left to change.`], [`${s} + 2`, `${c} is only 1 ${d > 0 ? "more" : "less"} than ${b}.`]] as [string, string][]);
  return textQ(level, `${N} uses ${dbl(b)} = ${s} to find ${b} + ${c}. What does ${N} do next?`, o(`${s} ${d > 0 ? "+" : M} 1`), opts, `${s} ${d > 0 ? "+" : M} 1. ${c} is 1 ${d > 0 ? "more" : "less"} than ${b}: ${b} + ${c} = ${s + d}.`);
}
/** "Which double and 1 more does the model show?" (two ten frames, a and a + 1) */
function modelNear(rnd: Rnd, level: Level, a: number, topMore: boolean): Question {
  const t = pick(rnd, PICT), s = 2 * a + 1, l = (x: number, y: number, z: number) => `${x} + ${y} + ${z}`;
  return textQ(level, "Which double and 1 more does the model show?", l(a, a, 1), shuffled(rnd, [[l(a, a, 2), `${l(a, a, 2)} = ${s + 1}, but the model shows ${s}.`], [l(a + 1, a + 1, 1), `${l(a + 1, a + 1, 1)} = ${s + 2}, but the model shows ${s}.`],
    [l(a, a + 1, 1), `${a} and ${a + 1} are not a double, and that makes ${s + 1}.`], [l(a - 1, a - 1, 1), `${l(a - 1, a - 1, 1)} = ${s - 2}, but the model shows ${s}.`]] as [string, string][]).slice(0, 3),
  `${l(a, a, 1)}. One frame has ${a}, the other ${a + 1}: ${dbl(a)} and 1 more is ${s}.`, { pic: topMore ? frames(t, a + 1, a) : frames(t, a, a + 1) });
}

// ---- ten frames ----
function frameEq(rnd: Rnd, level: Level, a: number, b: number): Question {
  const s = a + b, r = s - 10, t = pick(rnd, PICT), right = `10 + ${r} = ${s}`;
  return textQ(level, `The ten frames show ${a} + ${b}. Fill the top frame first. Which equation shows it?`, right, shuffled(rnd, [[`10 + ${b} = ${10 + b}`, `${10 - a} of the ${b} moved up to fill the top frame: only ${r} are left below.`], [`10 + ${r + 1} = ${s + 1}`, `${10 - a} moved up, so ${b} ${M} ${10 - a} = ${r} are left, not ${r + 1}.`],
    [`${a} + ${10 - a} = 10`, `That only fills the top frame. The ${r} below are still to add.`], [`10 + ${r - 1} = ${s - 1}`, `${b} ${M} ${10 - a} = ${r} are left below, not ${r - 1}.`],
    [`10 + ${r + 2} = ${s + 2}`, `${10 - a} moved up, so ${b} ${M} ${10 - a} = ${r} are left, not ${r + 2}.`], [`${a} + ${b} = ${s + 1}`, `It is false: ${a} + ${b} = ${s}.`]] as [string, string][]).filter(([o]) => !o.startsWith("10 + 0 ") && o !== right),
  `${right}. Move ${10 - a} up to fill the top frame: ${b} ${M} ${10 - a} = ${r} are left. 10 + ${r} = ${s}.`, { pic: frames(t, a, b) });
}
function frameSteps(rnd: Rnd, level: Level, a: number, b: number): Question {
  const x = 10 - a, r = b - x;
  const say = (p: number, z: number) => `${a} + ${p} + ${z} = ${a + p + z}`;
  return textQ(level, `The ten frames show ${a} + ${b}. Which equation fills the top frame first?`, say(x, r), shuffled(rnd, [[say(x, b), `${x} of the ${b} are already used to fill the top: add only ${r} more.`], [say(x + 1, r - 1), `${a} + ${x + 1} = ${a + x + 1}: that is more than a full frame.`], [say(x - 1, r + 1), `${a} + ${x - 1} = ${a + x - 1}: the top frame is not full yet.`],
    [say(x, r + 1), `${x} + ${r + 1} = ${b + 1}: one more than the ${b} below.`], [say(x, r - 1), `${x} + ${r - 1} = ${b - 1}: one fewer than the ${b} below.`], [say(r, x), `${a} + ${r} = ${a + r}: that does not fill the top frame.`], [say(x + 2, r - 2), `${a} + ${x + 2} = ${a + x + 2}: that is more than a full frame.`]] as [string, string][])
    .filter(([o]) => !/ \+ 0 | \+ -/.test(o) && o !== say(x, r)), `${say(x, r)}. ${a} + ${x} = 10, and ${x} + ${r} = ${b}.`, { pic: frames(pick(rnd, PICT), a, b) });
}
const frameMore = (rnd: Rnd, level: Level, a: number, b: number): Question => numQ(level, "How many more counters would fill both ten frames?", 20 - a - b,
  [[10 - a, `${10 - a} fills only the top frame.`], [10 - b, `${10 - b} fills only the bottom frame.`], [a + b, `${a + b} are already there. Count the empty boxes.`], [21 - a - b, "Count the empty boxes again: there is one fewer."], [19 - a - b, "Count the empty boxes again: there is one more."]],
  `${20 - a - b}. Two full ten frames hold 20: ${a + b} + ${20 - a - b} = 20.`, { pic: frames(pick(rnd, PICT), a, b), shuffle: true }, 20);
function frameThen(rnd: Rnd, level: Level, a: number, b: number, c: number): Question {
  const t = pick(rnd, PICT), s = a + b + c;
  return numQ(level, `The ten frames show ${a} + ${b}. Then ${c} more ${nm(t, c)} come. How many are there now?`, s, [[a + b, `That is before the ${c} more come.`], [a + c, `Add both frames and the ${c} more.`], [b + c, `Add both frames and the ${c} more.`], [s + 2, `${a} + ${b} + ${c} = ${s}, not ${s + 2}.`], [s + 1, `${a} + ${b} + ${c} = ${s}, not ${s + 1}.`], [s - 1, `${a} + ${b} + ${c} = ${s}, not ${s - 1}.`]],
    `${s}. ${a} + ${b} = ${a + b}, and ${a + b} + ${c} = ${s}.`, { pic: frames(t, a, b), shuffle: true }, 20);
}
/** Teen frames: a full top frame and n − 10 below. */
const teen = (t: Thing, n: number) => frames(t, 10, n - 10);
function frameSubEq(rnd: Rnd, level: Level, n: number, k: number): Question {
  const x = n - 10, y = k - x, r = n - k, say = (p: number, q: number) => `${n} ${M} ${p} ${M} ${q} = ${n - p - q}`;
  return textQ(level, `The ten frames show ${n}. Take away ${k}. Which equation takes away to 10 first?`, say(x, y), shuffled(rnd, [[say(x, k), `${x} of the ${k} are already taken: take away only ${y} more.`], [say(x + 1, y - 1), `${n} ${M} ${x + 1} = ${n - x - 1}: that goes past 10.`], [say(x - 1, y + 1), `${n} ${M} ${x - 1} = ${n - x + 1}: that does not reach 10.`], [say(x, y + 1), `${x} + ${y + 1} = ${k + 1}: one too many taken away.`]] as [string, string][])
    .concat(y !== x ? [[say(y, x), `${n} ${M} ${y} = ${n - y}: take the ${x} below first to reach 10.`]] : [], [[say(x, y + 2), `${x} + ${y + 2} = ${k + 2}: too many taken away.`]]).filter(([o]) => !/ 0 /.test(o) && o !== say(x, y) && !o.includes("-")), `${say(x, y)}. Take the ${x} below first to reach 10, then ${y} more: ${x} + ${y} = ${k}. ${r} are left.`, { pic: teen(pick(rnd, PICT), n) });
}
function frameBack(rnd: Rnd, level: Level, n: number, k: number, j: number): Question {
  const r = n - k + j;
  return numQ(level, `The ten frames show ${n}. Take away ${k}, then put back ${j}. How many are there now?`, r, [[n - k, `That is before ${j} are put back.`], [n - k - j, `Put back means add ${j}, not take away.`], [r + 1, `${n} ${M} ${k} + ${j} = ${r}, not ${r + 1}.`], [r - 1, `${n} ${M} ${k} + ${j} = ${r}, not ${r - 1}.`]],
    `${r}. ${n} ${M} ${k} = ${n - k}, and ${n - k} + ${j} = ${r}.`, { pic: teen(pick(rnd, PICT), n), shuffle: true }, 20);
}
function frameTake2(rnd: Rnd, level: Level, n: number, a: number, b: number): Question {
  const r = n - a - b;
  return numQ(level, `The ten frames show ${n}. Take away ${a}, then ${b} more. How many are left?`, r, [[n - a, `Take away the ${b} more too.`], [n - b, `Take away the ${a} too.`], [r + 1, `${n} ${M} ${a} ${M} ${b} = ${r}, not ${r + 1}.`], [r - 1, `${n} ${M} ${a} ${M} ${b} = ${r}, not ${r - 1}.`]],
    `${r}. ${n} ${M} ${a} = ${n - a}, and ${n - a} ${M} ${b} = ${r}.`, { pic: teen(pick(rnd, PICT), n), shuffle: true }, 20);
}
function frameCmp2(rnd: Rnd, level: Level, n: number, a: number, b: number): Question {
  const [N, P] = shuffled(rnd, NAMES), d = a - b;
  return numQ(level, `The ten frames show ${n}. ${N} takes away ${a}. ${P} takes away ${b}. How many more are left for ${P} than for ${N}?`, d, [[n - b, `${n - b} is what is left for ${P}. Compare it with ${N}'s ${n - a}.`], [n - a, `${n - a} is what is left for ${N}. Compare it with ${P}'s ${n - b}.`], [d + 1, `${n - b} ${M} ${n - a} = ${d}, not ${d + 1}.`], [a + b, `Do not add what they took. Compare what is left.`], [d - 1, `${n - b} ${M} ${n - a} = ${d}, not ${d - 1}.`], [d + 2, `${n - b} ${M} ${n - a} = ${d}, not ${d + 2}.`]],
    `${d}. ${P} has ${n} ${M} ${b} = ${n - b} left, ${N} has ${n} ${M} ${a} = ${n - a}: ${n - b} ${M} ${n - a} = ${d}.`, { pic: teen(pick(rnd, PICT), n), shuffle: true }, 20);
}

// ---- make ten ----
/** "Which shows a way to make 10 to add 7 + 8?" ("8 + 2 + 5"): fill the greater number (or `small`: the smaller one). */
function tenWay(rnd: Rnd, level: Level, a: number, b: number, small: boolean): Question {
  const [g, o] = (a > b) !== small ? [a, b] : [b, a], x = 10 - g, r = o - x, s = a + b, l = (p: number, q: number, z: number) => `${p} + ${q} + ${z}`;
  return textQ(level, `Which shows a way to make 10 to add ${a} + ${b}?`, l(g, x, r), shuffled(rnd, [[l(g, x + 1, r - 1), `${g} + ${x + 1} = ${g + x + 1}, not 10.`], [l(g, x, r + 1), `It makes 10 first, but ${x} + ${r + 1} is more than the ${o}: the sum is ${s + 1}.`],
    [l(o, 10 - o, g - (10 - o) - 1), `${o} + ${10 - o} = 10, but then ${10 - o} + ${g - (10 - o) - 1} must be ${g}: the sum is ${s - 1}.`], [l(g, x - 1, r + 1), `${g} + ${x - 1} = ${g + x - 1}, not 10.`],
    [l(g, x, o), `${x} of the ${o} already made 10: only ${r} of it is left to add.`], [l(g, r, x), `${g} + ${r} = ${g + r}, not 10: add ${x} first.`], [l(g, x, r - 1), `${x} + ${r - 1} = ${o - 1}: the sum is ${s - 1}.`]] as [string, string][]).filter(([t]) => !/ \+ 0\b|-/.test(t) && t !== l(g, x, r)),
  `${l(g, x, r)}. ${g} + ${x} = 10, and ${x} + ${r} = ${o}: 10 + ${r} = ${s}.`);
}
/** "To add 9 + 8, Lea makes 10 with the 8. Which equation is Lea's?" */
function leaTao(rnd: Rnd, level: Level, a: number, b: number): Question {
  const [N, P] = shuffled(rnd, NAMES), s = a + b, say = (p: number, q: number, z: number) => `${p} + ${q} + ${z} = ${p + q + z}`;
  return textQ(level, `To add ${a} + ${b}, ${N} makes 10 with the ${b}. ${P} makes 10 with the ${a}. Which equation is ${N}'s?`, say(b, 10 - b, a - (10 - b)), shuffled(rnd, [[say(a, 10 - a, b - (10 - a)), `That is ${P}'s: it makes 10 with the ${a}.`], [say(b, 10 - b, a - (10 - b) + 1), `It makes 10, but ${10 - b} + ${a - (10 - b) + 1} = ${a + 1}, not ${a}.`],
    [say(b, 10 - b - 1, a - (10 - b) + 1), `${b} + ${10 - b - 1} = ${9}, not 10.`]] as [string, string][]), `${say(b, 10 - b, a - (10 - b))}. ${b} + ${10 - b} = 10, and ${10 - b} + ${a - (10 - b)} = ${a}: ${s} in all.`);
}

// ---- comparing sums and differences ----
/** "Which sum is the greatest?" / "Which difference is the least?" (exprs: 4 expressions with different values). */
function extreme(_rnd: Rnd, level: Level, what: string, most: boolean, exprs: string[]): Question {
  const v = exprs.map(ev), best = exprs[v.indexOf(most ? Math.max(...v) : Math.min(...v))];
  return textQ(level, `Which ${what} is the ${most ? "greatest" : "least"}?`, best, exprs.filter((x) => x !== best).map((x) => [x, `${x} = ${ev(x)}, and ${best} = ${ev(best)}: ${ev(x)} is ${most ? "less" : "more"}.`]), `${best}. It makes ${ev(best)}; the others make ${exprs.filter((x) => x !== best).map(ev).join(", ")}.`);
}
function distinct4(_rnd: Rnd, mk: () => string): string[] { for (;;) { const l = [mk(), mk(), mk(), mk()]; if (new Set(l.map(ev)).size === 4) return l; } }
/** "8 + ___ is more than 15 and less than 17. What is the missing number?" */
function between(_rnd: Rnd, level: Level, a: number, x: number, sub: boolean): Question {
  const v = sub ? a - x : a + x, e = (o: number) => (sub ? `${a} ${M} ${o}` : `${a} + ${o}`);
  return numQ(level, `${sub ? `${a} ${M} ___` : `${a} + ___`} is more than ${v - 1} and less than ${v + 1}. What is the missing number?`, x,
    [[x - 1, `${e(x - 1)} = ${sub ? v + 1 : v - 1}: it is not ${sub ? "less than" : "more than"} ${sub ? v + 1 : v - 1}.`], [x + 1, `${e(x + 1)} = ${sub ? v - 1 : v + 1}: it is not ${sub ? "more than" : "less than"} ${sub ? v - 1 : v + 1}.`], [v, `${v} is the only number between ${v - 1} and ${v + 1}; ${e(v)} = ${sub ? a - v : a + v}.`], [x + 2, `${e(x + 2)} = ${sub ? a - x - 2 : a + x + 2}: that is not between ${v - 1} and ${v + 1}.`]],
    `${x}. The only number more than ${v - 1} and less than ${v + 1} is ${v}, and ${e(x)} = ${v}.`, { shuffle: true }, 20);
}
/** "Which two make the same number?" (pairs of expressions; exactly one pair is equal). */
function sameTwo(_rnd: Rnd, level: Level, mk: () => string, what = "Which two make the same number?"): Question {
  for (;;) {
    const a = mk(), b = mk(), c = mk(), d = mk(), e = mk(), f = mk(), g = mk();
    if (ev(a) !== ev(b) || a === b) continue;
    const w = [[c, d], [e, f], [g, a]].filter(([x, y]) => ev(x) !== ev(y));
    if (w.length < 3 || new Set([a, b, c, d, e, f, g]).size < 7) continue;
    return textQ(level, what, `${a} and ${b}`, w.map(([x, y]) => [`${x} and ${y}`, `${x} = ${ev(x)}, but ${y} = ${ev(y)}.`]), `${a} and ${b}. Both make ${ev(a)}.`);
  }
}
/** Two one-digit numbers (2 to 9) that make lo to hi. */
const addExpr = (rnd: Rnd, lo = 11, hi = 18) => { const s = int(rnd, Math.max(lo, 4), Math.min(hi, 18)), a = int(rnd, Math.max(2, s - 9), Math.min(9, s - 2)); return `${a} + ${s - a}`; };
/** A teen number minus a one-digit number past ten, the difference lo to hi (2 to 9). */
const subExpr = (rnd: Rnd, lo = 3, hi = 9) => { const r = int(rnd, Math.max(lo, 2), Math.min(hi, 9)), k = int(rnd, Math.max(3, 11 - r), Math.min(9, 18 - r)); return `${r + k} ${M} ${k}`; };
/** An addition, a subtraction past ten or 20 minus a number, making lo to hi (only the forms that can). */
const mixExpr = (rnd: Rnd, lo: number, hi: number) => {
  const forms = [Math.max(lo, 4) <= Math.min(hi, 18) && (() => addExpr(rnd, lo, hi)), Math.max(lo, 2) <= Math.min(hi, 18) && (() => `20 ${M} ${20 - int(rnd, Math.max(lo, 2), Math.min(hi, 18))}`), Math.max(lo, 2) <= Math.min(hi, 9) && (() => subExpr(rnd, lo, hi))].filter((f): f is () => string => !!f);
  if (!forms.length) throw new Error(`mixExpr ${lo} ${hi}`);
  return pick(rnd, forms)();
};

// ---- patterns and ways to make a number ----
/** "0 + 8, 1 + 7, 2 + 6, ___, 4 + 4. What is missing?" (`down`: the first number counts down). */
function patList(rnd: Rnd, level: Level, n: number, len: number, at: number, down: boolean, from: number): Question {
  const it = (k: number) => { const x = down ? from - k : from + k; return [x, n - x]; }, f = (k: number) => `${it(k)[0]} + ${it(k)[1]}`, [x, y] = it(at);
  const list = Array.from({ length: len }, (_, k) => (k === at ? "___" : f(k))).join(", ");
  return textQ(level, `Ways to make ${n}: ${list}. What is missing?`, `${x} + ${y}`, shuffled(rnd, [[`${x} + ${y + 1}`, `${x} + ${y + 1} = ${n + 1}, not ${n}.`], [`${y} + ${x}`, `It makes ${n}, but the first number goes ${down ? "down" : "up"} by 1 each time: ${x} comes first.`], [`${x} + ${y - 1}`, `${x} + ${y - 1} = ${n - 1}, not ${n}.`], [`${x + 1} + ${y + 1}`, `${x + 1} + ${y + 1} = ${n + 2}, not ${n}.`], [`${x - 1} + ${y - 1}`, `${x - 1} + ${y - 1} = ${n - 2}, not ${n}.`]] as [string, string][]).filter(([o]) => o !== `${x} + ${y}` && !/-| 0$/.test(o)),
  `${x} + ${y}. The first number goes ${down ? "down" : "up"} by 1 and the second ${down ? "up" : "down"} by 1, so the sum stays ${n}.`);
}
/** "How many ways can you make 7 by adding two numbers from 0 to 7? 0 + 7 and 7 + 0 are two ways." */
function waysCount(_rnd: Rnd, level: Level, n: number, oneDigit: boolean): Question {
  const k = oneDigit ? 19 - n : n + 1, from = oneDigit ? n - 9 : 0;
  const q = oneDigit ? `How many ways can you make ${n} by adding two one-digit numbers? ${from} + 9 and 9 + ${from} are two ways.` : `How many ways can you make ${n} by adding two numbers from 0 to ${n}? 0 + ${n} and ${n} + 0 are two ways.`;
  return numQ(level, q, k, [[k - 1, `Count ${oneDigit ? `9 + ${from}` : `${n} + 0`} too: the first number goes from ${from} to ${oneDigit ? 9 : n}.`], [Math.ceil(k / 2), `${from} + ${oneDigit ? 9 : n} and ${oneDigit ? `9 + ${from}` : `${n} + 0`} are two ways: count both orders.`], [k + 1, `The first number goes from ${from} to ${oneDigit ? 9 : n}: that is ${k} numbers.`], [k - 2, `List them: the first number goes from ${from} to ${oneDigit ? 9 : n}.`]],
    `${k}. The first number can be ${from}, ${from + 1}, … up to ${oneDigit ? 9 : n}: ${k} ways.`, { shuffle: true }, 20);
}
/** "Here are ways to make 15 with two one-digit numbers: 6 + 9, 7 + 8, 9 + 6. Which way is missing?" */
function waysMissing(rnd: Rnd, level: Level, n: number): Question {
  const all = Array.from({ length: 19 - n }, (_, k) => n - 9 + k), miss = pick(rnd, all), f = (x: number) => `${x} + ${n - x}`, shown = all.filter((x) => x !== miss).map(f).join(", ");
  return textQ(level, `Here are ways to make ${n} with two one-digit numbers: ${shown}. Which way is missing?`, f(miss), shuffled(rnd, [[`${miss} + ${n - miss + 1}`, `It makes ${n + 1}, not ${n}.`], [`${miss - 1} + ${n - miss}`, `It makes ${n - 1}, not ${n}.`], ...all.filter((x) => x !== miss).slice(0, 2).map((x) => [f(x), `${f(x)} is already in the list.`])] as [string, string][]).filter(([o]) => !/\b1\d \+|\+ 1\d|\+ 0|^0/.test(o)).slice(0, 3),
  `${f(miss)}. The first number goes from ${n - 9} to 9; ${miss} is the one not in the list.`);
}
/** "Which is a way to make 12?" / "Which is NOT a way to make 12?" (mixed + and −, two or three numbers). */
function wayMix(rnd: Rnd, level: Level, n: number, not: boolean, k3: boolean): Question {
  const mk = (v: number) => { for (;;) { const x = k3 && rnd() < 0.6 ? chainExpr(rnd, rnd() < 0.5 ? "mix" : "sub", 3) : mixExpr(rnd, Math.max(1, v), Math.min(20, v)); if (ev(x) === v) return x; } };
  const off = () => n + pick(rnd, [1, -1, 2, -2].filter((d) => n + d >= 2 && n + d <= 18)), seen = new Set<string>(), uniq = (f: () => string) => { for (;;) { const x = f(); if (!seen.has(x)) { seen.add(x); return x; } } };
  if (not) { const r = uniq(() => mk(off())); return textQ(level, `Which is NOT a way to make ${n}?`, r, [0, 1, 2].map(() => { const x = uniq(() => mk(n)); return [x, `${x} = ${n}: it is a way.`]; }), `${r}. It makes ${ev(r)}, not ${n}.`); }
  const r = uniq(() => { for (;;) { const x = mk(n); if (x.includes(M)) return x; } });
  return textQ(level, `Which is a way to make ${n}?`, r, [0, 1, 2].map(() => { const x = uniq(() => mk(off())); return [x, `${x} = ${ev(x)}, not ${n}.`]; }), `${r}. ${r} = ${n}.`);
}
/** "Which is a way to make 16 with three numbers?" */
function wayThree(rnd: Rnd, level: Level, n: number): Question {
  const r = parts(rnd, 3, 2, 9, [n, n]), seen = new Set([E(...r)]), wrong: string[][] = [];
  while (wrong.length < 3) { const w = parts(rnd, 3, 2, 9, pick(rnd, [[n - 1, n - 1], [n + 1, n + 1], [n + 2, n + 2]] as [number, number][])); if (!seen.has(E(...w))) { seen.add(E(...w)); wrong.push([E(...w), `${E(...w)} = ${total(w)}, not ${n}.`]); } }
  return textQ(level, `Which is a way to make ${n} with three numbers?`, E(...r), wrong, `${E(...r)}. ${E(...r)} = ${n}.`);
}
/** "Tao says 7 + 6 and 20 − 7 make the same number. Which is right?" */
function argue(rnd: Rnd, level: Level, x: string, y: string): Question {
  const N = pick(rnd, NAMES), vx = ev(x), vy = ev(y), same = vx === vy;
  const yes = (v: number) => `Right: both make ${v}`, no = (p: number, q: number) => `Wrong: ${p} and ${q}`;
  const right = same ? yes(vx) : no(vx, vy);
  const wrong: [string, string][] = same ? [[yes(vx + 1), `Both make ${vx}, not ${vx + 1}.`], [no(vx, vx + 1), `${y} = ${vy}, not ${vx + 1}.`], [no(vx - 1, vy), `${x} = ${vx}, not ${vx - 1}.`]]
    : [[yes(vx), `${y} = ${vy}, not ${vx}.`], [yes(vy), `${x} = ${vx}, not ${vy}.`], [no(vx, vy + (vy + 1 === vx ? 2 : 1)), `${y} = ${vy}, not ${vy + (vy + 1 === vx ? 2 : 1)}.`]];
  return textQ(level, `${N} says ${x} and ${y} make the same number. Is ${N} right?`, right, wrong, `${right}. ${x} = ${vx} and ${y} = ${vy}.`);
}

// ---- fact families ----
function famMissing(rnd: Rnd, level: Level, a: number, b: number): Question {
  const s = a + b, facts = shuffled(rnd, [`${a} + ${b} = ${s}`, `${b} + ${a} = ${s}`, `${s} ${M} ${a} = ${b}`, `${s} ${M} ${b} = ${a}`]), miss = facts[3];
  return textQ(level, `Three facts of a fact family: ${facts.slice(0, 3).join(", ")}. Which fact is missing?`, miss, shuffled(rnd, [[`${Math.max(a, b)} ${M} ${Math.min(a, b)} = ${Math.abs(a - b)}`, `It is true, but it uses ${Math.abs(a - b)}: the family's numbers are ${a}, ${b} and ${s}.`], [`${s} + ${a} = ${s + a}`, `It uses ${s + a}: the family's numbers are ${a}, ${b} and ${s}.`],
    [miss.replace(/\d+$/, (m) => String(Number(m) + 1)), `It is false: ${sides(miss.replace(/\d+$/, (m) => String(Number(m) + 1)))}`]] as [string, string][]), `${miss}. A fact family of ${a}, ${b} and ${s} has two additions and two subtractions; this one is not in the list.`);
}
function famThird(_rnd: Rnd, level: Level, a: number, s: number): Question {
  const b = s - a;
  return numQ(level, `A fact family has the numbers ${a} and ${s}. ${s} is the greatest. What is the third number?`, b, [[s + a, `${s} is the greatest, so it is the whole: take ${a} away, do not add.`], [b + 1, `${a} + ${b + 1} = ${s + 1}, not ${s}.`], [b - 1, `${a} + ${b - 1} = ${s - 1}, not ${s}.`], [a, `The family has ${a} once; find the part that goes with ${a} to make ${s}.`]],
    `${b}. ${a} + ${b} = ${s}, so the family is ${a}, ${b} and ${s}.`, { shuffle: true }, 40);
}
function famGreatest(_rnd: Rnd, level: Level, a: number, b: number): Question {
  const s = a + b;
  return numQ(level, `A fact family has the numbers ${a} and ${b}, and one number greater than both. What is it?`, s, [[Math.abs(a - b), `${Math.abs(a - b)} is less than ${a} and ${b}: the greatest number is the whole.`], [s + 1, `${a} + ${b} = ${s}, not ${s + 1}.`], [s - 1, `${a} + ${b} = ${s}, not ${s - 1}.`], [a * 2, `${a} + ${a} uses ${a} twice. Add ${a} and ${b}.`]],
    `${s}. The greatest number of a fact family is the whole: ${a} + ${b} = ${s}.`, { shuffle: true }, 40);
}
function famTwo(rnd: Rnd, level: Level, h: number): Question {
  const l = (x: number, y: number) => `${x}, ${y}, ${x + y}`, others = shuffled(rnd, [[h - 1, h + 1], [h - 2, h + 2], [h + 1, h - 1 + 2], [h - 1, h + 2]]).filter(([x, y]) => x !== y && x > 0).slice(0, 3);
  return textQ(level, "Which fact family has only two facts?", l(h, h), others.map(([x, y]) => [l(x, y), `${x} and ${y} are different, so there are four facts: ${x} + ${y}, ${y} + ${x}, ${x + y} ${M} ${x} and ${x + y} ${M} ${y}.`]),
    `${l(h, h)}. ${h} + ${h} = ${2 * h} and ${2 * h} ${M} ${h} = ${h}: turning them around gives the same facts.`);
}
/** "Which addition checks 15 − 8 = 7?" */
function addCheck(rnd: Rnd, level: Level, n: number, k0: number): Question {
  const k = 2 * k0 === n ? k0 - 1 : k0, r = n - k;
  return textQ(level, `Which addition checks ${n} ${M} ${k} = ${r}?`, `${r} + ${k} = ${n}`, shuffled(rnd, [[`${n} + ${k} = ${n + k}`, `It is true, but it does not give back ${n}: add what is left and what was taken.`], [`${r} + ${k} = ${n + 1}`, `It is false: ${r} + ${k} = ${n}.`], [`${n} + ${r} = ${n + r}`, `It is true, but it does not give back ${n}: add what is left and what was taken.`]] as [string, string][]),
    `${r} + ${k} = ${n}. What is left and what was taken make what you started with.`);
}
/** "Which subtraction has the same answer as 13 − 5?" */
function sameDiff(rnd: Rnd, level: Level, n: number, k: number): Question {
  const r = n - k, d = pick(rnd, [1, 2]), right = `${n - d} ${M} ${k - d}`;
  return textQ(level, `Which subtraction has the same answer as ${n} ${M} ${k}?`, right, shuffled(rnd, [[`${n - d} ${M} ${k}`, `${n - d} ${M} ${k} = ${r - d}: only the first number changed.`], [`${n + d} ${M} ${k - d}`, `${n + d} ${M} ${k - d} = ${r + 2 * d}: one went up and the other down.`], [`${n} ${M} ${k - d}`, `${n} ${M} ${k - d} = ${r + d}: only the second number changed.`]] as [string, string][]),
    `${right}. Both numbers are ${d} less, so the difference stays ${r}.`);
}

// ---- Grade 2 story sentences (pedagogical rule 6: none of Kindergarten's or Grade 1's) ----
const OBJ: [string, string][] = [["marble", "marbles"], ["stamp", "stamps"], ["bead", "beads"], ["kite", "kites"], ["paper boat", "paper boats"], ["book", "books"]];
const COLOURED: [string, string][] = [["marble", "marbles"], ["bead", "beads"], ["kite", "kites"], ["paper boat", "paper boats"]];
interface Story2 { q: string; eq: string; pic: CountPic; how: string }
type Kind = "addTo" | "together" | "change" | "start" | "apart" | "takeFrom" | "fell" | "startTake" | "fewer" | "moreBig" | "moreSmall" | "twoAdd" | "bag" | "redBlue" | "giveTwo" | "inAll" | "three";
/** A story of the given kind with its numbers (the unknown is never given). */
function story(rnd: Rnd, kind: Kind, x: number, y: number, z = 0): Story2 {
  const [N, P, Q] = shuffled(rnd, NAMES), o = pick(rnd, kind === "apart" || kind === "redBlue" ? COLOURED : OBJ), w = (n: number) => o[n === 1 ? 0 : 1], O = o[1];
  const pw = (a: number, b: number, ask: number): CountPic => ({ kind: "bar", parts: [a, b], ask });
  switch (kind) {
    case "addTo": return { q: `There are ${x} ${w(x)} on the shelf. ${N} brings ${y} more. How many ${O} are on the shelf now?`, eq: `${x} + ${y} = ___`, pic: pw(x, y, -1), how: `Add the ${y} that came: ` };
    case "together": return { q: `${N} finds ${x} ${w(x)} on Monday and ${y} on Tuesday. How many ${O} does ${N} find in all?`, eq: `${x} + ${y} = ___`, pic: pw(x, y, -1), how: "Put both days together: " };
    case "change": return { q: `${N} had ${x} ${w(x)}. After the fair, ${N} has ${x + y}. How many ${O} did ${N} win at the fair?`, eq: `${x} + ___ = ${x + y}`, pic: pw(x, y, 1), how: `Count on from ${x} to ${x + y}: ` };
    case "start": return { q: `${N} buys ${y} ${w(y)} at the market. Now ${N} has ${x + y}. How many ${O} did ${N} have before?`, eq: `___ + ${y} = ${x + y}`, pic: pw(x, y, 0), how: `Take away the ${y} bought: ` };
    case "apart": return { q: `A box holds ${x + y} ${O}. ${x} are red and the rest are blue. How many ${O} are blue?`, eq: `${x} + ___ = ${x + y}`, pic: pw(x, y, 1), how: "The red and the blue make the whole: " };
    case "takeFrom": return { q: `There are ${x} ${w(x)} in a jar. ${N} takes out ${y}. How many ${O} are still in the jar?`, eq: `${x} ${M} ${y} = ___`, pic: pw(y, x - y, 1), how: `Take away the ${y}: ` };
    case "fell": return { q: `There were ${x} ${w(x)} on the table. Some fell on the floor. ${y} are still on the table. How many ${O} fell?`, eq: `${x} ${M} ___ = ${y}`, pic: pw(y, x - y, 1), how: `What fell and what is still there make ${x}: ` };
    case "startTake": return { q: `Some ${O} were in a basket. ${N} took ${y} of them. Now ${x} are left in the basket. How many ${O} were in the basket at first?`, eq: `___ ${M} ${y} = ${x}`, pic: pw(y, x, -1), how: `Put back the ${y} taken: ` };
    case "fewer": return { q: `${N} has ${x} ${w(x)}. ${P} has ${y} ${w(y)}. How many fewer ${O} does ${P} have than ${N}?`, eq: `${x} ${M} ${y} = ___`, pic: { kind: "barCmp", big: x, small: y, ask: "diff", names: [N, P] }, how: "Compare: " };
    case "moreBig": return { q: `${P} has ${x} ${w(x)}. ${P} has ${y} fewer ${O} than ${N}. How many ${O} does ${N} have?`, eq: `${x} + ${y} = ___`, pic: { kind: "barCmp", big: x + y, small: x, ask: "big", names: [N, P] }, how: `${N} has ${y} more than ${P}: ` };
    case "moreSmall": return { q: `${N} has ${x} ${w(x)}. ${N} has ${y} more ${O} than ${P}. How many ${O} does ${P} have?`, eq: `${x} ${M} ${y} = ___`, pic: { kind: "barCmp", big: x, small: x - y, ask: "small", names: [N, P] }, how: `${P} has ${y} fewer than ${N}: ` };
    case "twoAdd": return { q: `${N} has ${x} ${w(x)}. ${N} gets ${y} more, then gives ${z} to ${P}. How many ${O} does ${N} have now?`, eq: `${x} + ${y} ${M} ${z} = ___`, pic: pw(x, y, -1), how: "Two steps, add then take away: " };
    case "bag": return { q: `There are ${x} ${w(x)} in a bag. ${N} takes out ${y}, then puts back ${z}. How many ${O} are in the bag now?`, eq: `${x} ${M} ${y} + ${z} = ___`, pic: pw(y, x - y, 1), how: "Two steps, take away then add: " };
    case "redBlue": return { q: `${N} has ${x} red ${O} and ${y} blue ${O}. ${P} has ${z} ${O}. How many more ${O} does ${N} have than ${P}?`, eq: `${x} + ${y} ${M} ${z} = ___`, pic: pw(x, y, -1), how: `Two steps: ${N}'s ${O} in all, then compare: ` };
    case "giveTwo": return { q: `${N} has ${x} ${w(x)}. ${N} gives ${y} to ${P} and ${z} to ${Q}. How many ${O} does ${N} have left?`, eq: `${x} ${M} ${y} ${M} ${z} = ___`, pic: pw(y, x - y, 1), how: "Take away both: " };
    case "inAll": return { q: `${N} has ${x} ${w(x)}. ${P} has ${y} more ${O} than ${N}. How many ${O} do they have in all?`, eq: `${x} + ${x} + ${y} = ___`, pic: { kind: "barCmp", big: x + y, small: x, ask: "big", names: [P, N] }, how: `Two steps: ${P} has ${x} + ${y} = ${x + y}, then add ${N}'s ${x}: ` };
    case "three": return { q: `${N} reads ${x} pages on Monday, ${y} on Tuesday and ${z} on Wednesday. How many pages does ${N} read in all?`, eq: `${x} + ${y} + ${z} = ___`, pic: pw(x, y, -1), how: "Add the three days: " };
  }
}
/** The numbers of a story of each kind, by level (one step: sums past 10; two steps: every step within 20). */
function storyNums(rnd: Rnd, kind: Kind, i: number): [number, number, number] {
  for (;;) {
    const [a, b] = pp(rnd, i), s = a + b, z = int(rnd, 2, 9), d = int(rnd, 2, 8);
    switch (kind) {
      case "takeFrom": case "fell": case "fewer": return [s, b, 0];
      case "startTake": return [a, b, 0];
      case "moreBig": return [a, b, 0];
      case "moreSmall": if (s - d >= 2) return [s, d, 0]; break;
      case "twoAdd": if (z < s && z !== a && z !== b && s <= 20) return [a, b, z]; break;
      case "bag": if (z < b && z !== s - b) return [s, b, z]; break;
      case "redBlue": if (z < s && s - z !== z && z !== a && z !== b) return [a, b, z]; break;
      case "giveTwo": { const [n, k] = nk(rnd, i), j = int(rnd, 2, 5); if (n - k - j >= 1 && j !== k) return [n, k, j]; break; }
      case "inAll": { const x = by(rnd, i, [[4, 6], [5, 7], [6, 8]]), y = int(rnd, 2, 5); if (2 * x + y <= 20) return [x, y, 0]; break; }
      case "three": { const t = tri(rnd, i); return [t[0], t[1], t[2]]; }
      default: return [a, b, 0];
    }
  }
}
/** Solve a story (a number). */
function storyNum(rnd: Rnd, level: Level, kind: Kind, i: number, withPic: boolean): Question {
  const [x, y, z] = storyNums(rnd, kind, i), st = story(rnd, kind, x, y, z), n = solve(st.eq), nums = (st.q.match(/\d+/g) ?? []).map(Number), [p, q] = [nums[0], nums[1]];
  const two = /^(twoAdd|bag|redBlue|giveTwo|inAll|three)$/.test(kind), done = fillIn(st.eq, n);
  const first = kind === "inAll" ? x + y : ev(st.eq.split(" = ")[0].split(" ").slice(0, 3).join(" "));
  const cands: [number, string][] = [
    ...(two ? [[first, "That is only the first step; there is one more step to do."] as [number, string]] : []),
    [p + q, `${p} + ${q} = ${p + q}: adding the numbers you see does not fit this story.`], [Math.abs(p - q), `${Math.max(p, q)} ${M} ${Math.min(p, q)} = ${Math.abs(p - q)}: taking away does not fit this story.`],
    ...[1, -1, 2, -2].map((d): [number, string] => [n + d, `Check it in the equation: ${sides(fillIn(st.eq, n + d))}`]),
  ];
  return numQ(level, st.q, n, cands.filter(([o]) => o !== n), `${n}. ${st.how}${checked(done)}`, { shuffle: true, ...(withPic ? { pic: st.pic } : {}) }, 40);
}
/** "Which equation can you use to solve the story?" / "Which equation matches the story?" (exactly one is true with
 * the story's answer in the blank). */
function storyEq(rnd: Rnd, level: Level, kind: Kind, i: number, question = "Which equation can you use to solve the story?"): Question {
  const [x, y, z] = storyNums(rnd, kind, i), st = story(rnd, kind, x, y, z), n = solve(st.eq), nums = (st.q.match(/\d+/g) ?? []).map(Number), [p, q] = [nums[0], nums[1]];
  const terms = st.eq.split(" = ")[0].split(" ").length > 3;
  const forms = terms && nums.length >= 3 ? (() => { const [a, b, c] = nums; return [`${a} + ${b} + ${c} = ___`, `${a} ${M} ${b} + ${c} = ___`, `${a} + ${b} ${M} ${c} = ___`, `${a} ${M} ${b} ${M} ${c} = ___`, `${a} + ${b} = ___`, `${b} + ${c} = ___`, `${a} + ${c} = ___`, `${a} ${M} ${c} = ___`, `${a} + ${c} ${M} ${b} = ___`, `${b} ${M} ${c} = ___`]; })()
    : terms ? [`${p} + ${q} = ___`, `${p} + ${q} + ${q} = ___`, `${p} ${M} ${q} = ___`, `${p} + ${p} ${M} ${q} = ___`, `${p} + ${p} = ___`]
    : [`${p} + ${q} = ___`, `${q} + ${p} = ___`, `${p} ${M} ${q} = ___`, `${q} ${M} ${p} = ___`, `${p} + ___ = ${q}`, `___ ${M} ${p} = ${q}`, `${q} + ___ = ${p}`, `___ + ${p} = ${q}`, `${p} ${M} ___ = ${q}`, `${q} ${M} ___ = ${p}`, `___ ${M} ${q} = ${p}`, `___ = ${q} ${M} ${p}`, `___ = ${p} ${M} ${q}`];
  const ok = (e: string) => [...e.matchAll(/(\d+) − (\d+)/g)].every((m) => Number(m[1]) > Number(m[2]));
  const wrong = shuffled(rnd, forms.filter((e) => e !== st.eq && ok(e) && !holds(fillIn(e, n)) && solve2(e) !== null)).slice(0, 3)
    .map((e) => [e, `With this equation the answer would be ${solve2(e)}, and that does not fit the story. ${cap(st.how.trim().replace(/:$/, "."))}`]);
  return textQ(level, `${st.q} ${question}`, st.eq, wrong, `${st.eq}. ${st.how}${checked(fillIn(st.eq, n))}`);
}
function solve2(eq: string): number | null { for (let x = 0; x <= 40; x++) if (holds(fillIn(eq, x))) return x; return null; }
/** "Which bar diagram shows the story?" (picture answers). */
function barPick(rnd: Rnd, level: Level, kind: Kind, i: number): Question {
  const [x, y, z] = storyNums(rnd, kind, i), st = story(rnd, kind, x, y, z), p = st.pic, opts: Opt[] = [];
  const say = (c: CountPic) => (c.kind === "bar" ? `${c.parts.map((v, j) => (j === c.ask ? "?" : v)).join(" and ")} make ${c.ask === -1 ? "?" : total(c.parts)}` : c.kind === "barCmp" ? `${c.names[0]} ${c.ask === "big" ? "?" : c.big}, ${c.names[1]} ${c.ask === "small" ? "?" : c.small}, ${c.ask === "diff" ? "? more" : `${c.big - c.small} more`}` : "");
  opts.push({ label: say(p), pic: p, ok: true, why: "It shows the numbers of the story and puts the question mark on what the story asks." });
  if (p.kind === "bar") {
    const n = solve(st.eq), whole = total(p.parts), known = p.parts.filter((_, j) => j !== p.ask);
    const alt: CountPic[] = p.ask === -1 ? [{ kind: "bar", parts: [p.parts[0], whole], ask: 1 }, { kind: "bar", parts: [p.parts[0] + 1, p.parts[1]], ask: -1 }, { kind: "bar", parts: [Math.abs(p.parts[0] - p.parts[1]) || 1, Math.min(...p.parts)], ask: 0 }]
      : [{ kind: "bar", parts: [known[0], whole], ask: -1 }, { kind: "bar", parts: [known[0], n + 1], ask: 1 }, { kind: "bar", parts: [whole, n], ask: 1 }];
    for (const c of alt) { const l = say(c); if (!opts.some((o) => o.label === l)) opts.push({ label: l, pic: c, ok: false, why: c.kind === "bar" && total(c.parts) !== whole ? `Its numbers do not fit the story: the whole is ${whole}.` : "It puts the question mark on the wrong part: look at what the story asks." }); }
  } else if (p.kind === "barCmp") {
    const alt: CountPic[] = [{ ...p, ask: p.ask === "diff" ? "big" : "diff", big: p.ask === "diff" ? p.big + p.small : p.big }, { ...p, names: [p.names[1], p.names[0]], big: p.big, small: p.small, ask: p.ask === "big" ? "small" : p.ask === "small" ? "big" : "diff" }, { ...p, small: p.small + 1, big: p.big + 1 }];
    for (const c of alt) { const l = say(c); if (!opts.some((o) => o.label === l)) opts.push({ label: l, pic: c, ok: false, why: "It does not show the story: check who has more and what is asked." }); }
  }
  return pickOne(rnd, level, `${st.q} Which bar diagram shows the story?`, opts);
}
/** "Which equation matches the bar diagram?" (no story: the diagram alone). */
function barEq(rnd: Rnd, level: Level, a: number, b: number, ask: number): Question {
  const s = a + b, pic: CountPic = { kind: "bar", parts: [a, b], ask }, n = ask === -1 ? s : ask === 0 ? a : b, p = ask === 0 ? b : a;
  const right = ask === -1 ? `${a} + ${b} = ___` : ask === 0 ? `___ + ${b} = ${s}` : `${a} + ___ = ${s}`;
  const forms = ask === -1 ? [`${a} ${M} ${b} = ___`, `${b} ${M} ${a} = ___`, `${a} + ___ = ${b}`, `${b} + ___ = ${a}`, `${a} + ${a} = ___`, `${b} + ${b} = ___`, `${a} ${M} ___ = ${b}`, `${b} ${M} ___ = ${a}`]
    : [`${p} + ${s} = ___`, `___ ${M} ${p} = ${s}`, `___ ${M} ${s} = ${p}`, `${s} + ${p} = ___`, `${p} + ${p} = ___`, `${s} ${M} ___ = ${s - p + 1}`];
  const said = ask === -1 ? `the parts ${a} and ${b} make the whole, which is missing` : `the whole is ${s}, and the part you know is ${p}`;
  const wrong = shuffled(rnd, forms.filter((e) => e !== right && !holds(fillIn(e, n)) && solve2(e) !== null && [...e.matchAll(/(\d+) − (\d+)/g)].every((m) => Number(m[1]) > Number(m[2]))))
    .map((e) => [e, `In the diagram ${said}. This equation would give ${solve2(e)} for the blank.`]);
  return textQ(level, "Which equation matches the bar diagram?", right, wrong, `${right}. The two parts make the whole: ${said}.`, { pic });
}
/** "Mei writes 8 + 6 = 14 for the picture. Tao writes 6 + 8 = 14. Who is right?" (sum or crossed-out pictures) */
function argueBoth(rnd: Rnd, level: Level, pic: CountPic, nums: number[], good: string[], bad: string[]): Question {
  good = good.filter((e) => okFit(e, nums)); bad = bad.filter((e) => !okFit(e, nums));
  const [N, P] = shuffled(rnd, NAMES), okN = rnd() < 0.5, okP = rnd() < 0.6, e1 = okN ? pick(rnd, good) : pick(rnd, bad), e2 = okP ? pick(rnd, good.filter((g) => g !== e1)) : pick(rnd, bad.filter((g) => g !== e1));
  const fits = (e: string) => `${e} ${okFit(e, nums) ? "fits" : "does not fit"}`;
  const ans = okN && okP ? "Both are right" : okN ? `Only ${N}` : okP ? `Only ${P}` : "Neither is right";
  const all = ["Both are right", `Only ${N}`, `Only ${P}`, "Neither is right"];
  return textQ(level, `${N} writes ${e1} for the picture. ${P} writes ${e2}. Who is right?`, ans, all.filter((x) => x !== ans).map((x) => [x, `${cap(fits(e1))} the picture, and ${fits(e2)} it.`]), `${ans}. ${cap(fits(e1))} the picture, and ${fits(e2)} it.`, { pic });
}
/** An equation fits a picture when it is true and uses exactly the picture's numbers. */
function okFit(e: string, nums: number[]): boolean { return holds(e) && (e.match(/\d+/g) ?? []).map(Number).sort((a, b) => a - b).join() === [...nums].sort((a, b) => a - b).join(); }
/** "Which two subtraction equations describe the picture?" (two kinds of things) */
function twoSub(rnd: Rnd, level: Level, a: number, b: number): Question {
  const [t, u] = shuffled(rnd, PICT), s = a + b, f = (x: number) => `${s} ${M} ${x} = ${s - x}`;
  return textQ(level, "Which two subtraction equations describe the picture?", `${f(a)} and ${f(b)}`, shuffled(rnd, [[`${f(a)} and ${s} ${M} ${b} = ${a + 1}`, `${s} ${M} ${b} = ${a}, not ${a + 1}.`], [`${f(a)} and ${b + a} = ${s}`.replace(`${b + a} = ${s}`, `${b} + ${a} = ${s}`), `${b} + ${a} = ${s} is an addition.`],
    [`${f(b)} and ${Math.max(a, b)} ${M} ${Math.min(a, b)} = ${Math.abs(a - b)}`, `${Math.max(a, b)} ${M} ${Math.min(a, b)} does not start from all ${s}.`], [`${s + 1} ${M} ${a} = ${b + 1} and ${f(b)}`, `There are ${s} in all, not ${s + 1}.`]] as [string, string][]).slice(0, 3),
  `${f(a)} and ${f(b)}. All ${s} take away the ${a} ${nm(t, a)} leaves the ${b} ${nm(u, b)}, and the other way.`, { pic: { kind: "sum", a: many(a, t), b: many(b, u) } });
}
/** Crossed-out pictures, two steps: "Then 4 more are crossed out." / "Then 3 come back." */
function awayTwo(rnd: Rnd, level: Level, n: number, k: number, j: number, back: boolean): Question {
  const t = pick(rnd, PICT), r = back ? n - k + j : n - k - j, right = back ? `${n} ${M} ${k} + ${j} = ${r}` : `${n} ${M} ${k} ${M} ${j} = ${r}`;
  const cands: [string, string][] = [[`${n} ${M} ${k} = ${n - k}`, `That is only the picture; the ${j} more still ${back ? "come back" : "go"}.`], [back ? `${n} ${M} ${k} ${M} ${j} = ${n - k - j}` : `${n} ${M} ${k} + ${j} = ${n - k + j}`, back ? `They come back: add ${j}.` : `They are crossed out too: take ${j} away.`],
    [`${n} ${M} ${j} = ${n - j}`, `It leaves out the ${k} crossed out in the picture.`], [back ? `${n} ${M} ${k} + ${j} = ${r + 1}` : `${n} ${M} ${k} ${M} ${j} = ${r + 1}`, `Work it out again: it makes ${r}, not ${r + 1}.`]];
  cands.push([`${n} ${M} ${k} = ${n - k + 1}`, `It is false: ${n} ${M} ${k} = ${n - k}.`]);
  return textQ(level, `Then ${back ? `${j} of them come back` : `${j} more are crossed out`}. Which equation tells how many there are now?`, right, shuffled(rnd, cands).filter(([o]) => !o.includes("-")), `${right}. ${n} ${M} ${k} = ${n - k}, then ${back ? `${j} come back` : `${j} more go`}.`, { pic: { kind: "away", t, n, k } });
}
function awayNot(rnd: Rnd, level: Level, n: number, k: number): Question {
  const r = n - k, d = pick(rnd, [1, 2, -1].filter((x) => k + x !== r && r - x >= 1 && k + x >= 1)), right = `${n} ${M} ${k + d} = ${r - d}`;
  return textQ(level, "Which equation does NOT describe the picture?", right, shuffled(rnd, [`${n} ${M} ${k} = ${r}`, `${r} = ${n} ${M} ${k}`, `${r} + ${k} = ${n}`, `${n} ${M} ${r} = ${k}`, `${k} + ${r} = ${n}`]).map((o) => [o, `It describes the picture: it uses ${n}, ${k} and ${r}.`]),
    `${right}. It is true, but ${k} are crossed out, not ${k + d}.`, { pic: { kind: "away", t: pick(rnd, PICT), n, k } });
}

// ---- generators of Topic 1 ----
const pre = (eq: string) => `${eq}. So`;
const T1 = {
  anyOrder: (rnd: Rnd): Question[] => six((i, level) => {
    const t = tri(rnd, i);
    switch (i) {
      case 0: return sameAs1(rnd, level, t);
      case 1: return eqQ(rnd, level, `${E(...t)} = ${E(t[0], t[2])} + ___`, [[t[2], `${t[2]} is already on the right side.`], [t[0], `${t[0]} is already on the right side.`]], "The same numbers make the same sum.");
      case 2: { const a = int(rnd, 2, 8), [b, c] = parts(rnd, 2, 2, 7, [5, 9]); return eqQ(rnd, level, `${E(a, b, 10 - a, c)} = 10 + ___`, [[b, `${a} + ${10 - a} make the 10, but ${b} and ${c} are both left.`], [c, `${a} + ${10 - a} make the 10, but ${b} and ${c} are both left.`]], `${a} + ${10 - a} = 10, so ${b} + ${c} = ${b + c} is left to add.`); }
      case 3: return notSame1(rnd, level, t);
      case 4: { const q = quad(rnd, i); return eqQ(rnd, level, `${E(...q)} = ___`, [[total(q.slice(0, 3)), `Add all four numbers, the ${q[3]} too.`]], "Look for two that make 10 or a double, then add the rest."); }
      default: { const q = parts(rnd, 4, 2, 7, [16, 20], true); return eqQ(rnd, level, `${E(...q)} = ${E(q[2], q[0])} + ___`, [[q[1], `Both ${q[1]} and ${q[3]} are still to add.`], [q[3], `Both ${q[1]} and ${q[3]} are still to add.`]], `${q[1]} and ${q[3]} are the numbers not yet on the right: ${q[1]} + ${q[3]} = ${q[1] + q[3]}.`); }
    }
  }),
  add10: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return pair4(rnd, level, int(rnd, 7, 9));
      case 1: return twoFacts(rnd, level, int(rnd, 7, 9));
      case 2: { const n = int(rnd, 8, 10), d = pick(rnd, n % 2 ? [1, 3, 5] : [2, 4, 6]); return relPair(rnd, level, n, d); }
      case 3: { const [a, b] = parts(rnd, 2, 2, 6, [7, 9]); return eqQ(rnd, level, `${10 + a} + ${b} = ___`, [[a + b, `That is ${a} + ${b}. The ten of ${10 + a} is still there.`]], `${a} + ${b} = ${a + b}, and the ten makes it ${10 + a + b}.`, pre(`${a} + ${b} = ${a + b}`)); }
      case 4: return three10(rnd, level);
      default: { const q = parts(rnd, 4, 1, 4, [10, 10]), j = int(rnd, 1, 3), eq = `${q.map((v, k) => (k === j ? "___" : String(v))).join(" + ")} = 10`; return eqQ(rnd, level, eq, [[10 - total(q) + q[j] + 1, ""].map((v) => v) as [number, string]].filter(() => false), `Add the numbers you know: ${total(q) - q[j]}. ${total(q) - q[j]} + ${q[j]} = 10.`); }
    }
  }),
  models10: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const ns = parts(rnd, 3, 1, 4, [6, 8]); return modelEq(rnd, level, "Which equation matches the model?", ns, rowsPic(things(rnd, 3), ns), false); }
      case 1: { const ns = parts(rnd, 3, 1, 4, [6, 8]); return modelEq(rnd, level, "Which equation matches the cube train?", ns, cubes3(ns), true); }
      case 2: { const [a, b] = parts(rnd, 2, 2, 6, [8, 9], true), [t, u] = things(rnd, 2); return notMatch(rnd, level, a, b, { kind: "sum", a: many(a, t), b: many(b, u) }); }
      case 3: { const a = int(rnd, 1, 4), ns = parts(rnd, 2, 2, 4, [8 - a, 10 - a]); return modelEq(rnd, level, "Which equation does the open number line show?", [a, ...ns], open(a, ns), false); }
      case 4: { const ns = parts(rnd, 3, 2, 5, [9, 10]); return modelEq(rnd, level, "Which equation matches the cube train?", ns, cubes3(ns), true); }
      default: { const ns = parts(rnd, 4, 1, 4, [9, 10]); return modelEq(rnd, level, "Which equation matches the model?", ns, rowsPic(things(rnd, 4), ns), false); }
    }
  }),
  relatedAdd: (rnd: Rnd): Question[] => six((i, level) => {
    const [a, b] = pp(rnd, i), s = a + b;
    switch (i) {
      case 0: return eqQ(rnd, level, `${a} + ${b + 1} = ___`, [[s, `${b + 1} is 1 more than ${b}, so the sum is 1 more.`], [s + 2, `Only 1 more is added.`]], `${b + 1} is 1 more than ${b}, so the sum is 1 more.`, pre(`${a} + ${b} = ${s}`));
      case 1: { const t = tri(rnd, i), u = [t[2], t[0], t[1]]; return eqQ(rnd, level, `${E(...u)} = ___`, [[total(t) + 1, "The same numbers in another order make the same sum."]], "The same numbers in another order make the same sum.", pre(`${E(...t)} = ${total(t)}`)); }
      case 2: return eqQ(rnd, level, `${a} + ${b - 2} = ___`, [[s + 2, `${b - 2} is 2 less than ${b}: take 2 away, do not add.`], [s - 1, `${b - 2} is 2 less, not 1 less.`]], `${b - 2} is 2 less than ${b}, so the sum is 2 less.`, pre(`${a} + ${b} = ${s}`));
      case 3: { const [x, y] = a + 1 === b ? [b, a] : [a, b], right = `${x + 1} + ${y - 1}`;
        return textQ(level, `${x} + ${y} = ${s}. Which sum is also ${s}?`, right, shuffled(rnd, [[`${x + 1} + ${y}`, `${x + 1} + ${y} = ${s + 1}: only one number changed.`], [`${x} + ${y - 1}`, `${x} + ${y - 1} = ${s - 1}: only one number changed.`], [`${x - 1} + ${y - 1}`, `${x - 1} + ${y - 1} = ${s - 2}: both numbers went down.`]] as [string, string][]), `${right}. One number is 1 more and the other 1 less, so the sum stays ${s}.`); }
      case 4: { const c = int(rnd, 2, Math.min(5, 20 - s)); return eqQ(rnd, level, `${a} + ${b} + ${c} = ___`, [[s, `Add the ${c} too.`], [a + c, `Start from ${s}: ${a} + ${b} is already known.`]], `Start from ${s} and add ${c}.`, pre(`${a} + ${b} = ${s}`)); }
      default: { const x = by(rnd, i, [[4, 6], [5, 8], [6, 9]]); return eqQ(rnd, level, `${x} + 9 = ${x - 1} + ___`, [[9, `${x - 1} is 1 less than ${x}, so the other number must be 1 more.`], [8, `${x - 1} is 1 less than ${x}: the other number is 1 more, not 1 less.`]], `Move 1 from the ${x} to the 9: ${x - 1} + 10.`, pre(`${x} + 9 = ${x + 9}`)); }
    }
  }),
  pics10: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const ns = parts(rnd, 3, 1, 5, [7, 9], true); return modelEq(rnd, level, "Which equation describes the picture?", ns, rowsPic(things(rnd, 3), ns), false); }
      case 1: { const ns = parts(rnd, 3, 1, 5, [7, 9], true); return modelEq(rnd, level, "Which equation describes the picture?", ns, rowsPic(things(rnd, 3), ns), true); }
      case 2: { const ns = parts(rnd, 2, 2, 4, [5, 7]); return morePic(rnd, level, things(rnd, 2), ns, int(rnd, 2, 10 - total(ns))); }
      case 3: { const [a, b] = parts(rnd, 2, 2, 6, [8, 9], true), ts = things(rnd, 2); return notMatch(rnd, level, a, b, rowsPic(ts, [a, b])); }
      case 4: { const ns = parts(rnd, 4, 1, 4, [9, 10]); return modelEq(rnd, level, "Which equation describes the picture?", ns, rowsPic(things(rnd, 4), ns), false); }
      default: { const ns = parts(rnd, 3, 1, 3, [6, 7]); return morePic(rnd, level, things(rnd, 3), ns, int(rnd, 2, 10 - total(ns))); }
    }
  }),
  trueAdd20: (rnd: Rnd): Question[] => six((i, level) => [() => trueAdd(rnd, level, 3, false), () => trueAdd(rnd, level, 2, true), () => trueAdd(rnd, level, 3, false, true), () => trueAdd(rnd, level, 4, false), () => trueAdd(rnd, level, 3, true), () => trueAdd(rnd, level, 3, true, true)][i]()),
  countOn20: (rnd: Rnd): Question[] => six((i, level) => {
    const [a, b] = ((x) => (x[0] >= x[1] ? x : [x[1], x[0]]))(pp(rnd, i)) as [number, number];
    switch (i) {
      case 0: return jumpsOn(rnd, level, a, b);
      case 1: { const st = tenSteps(a, b); return numQ(level, `The open number line shows ${a} + ${b}. How long is the second jump?`, st[1], [[b, `The whole ${b} is both jumps together: ${st[0]} of it is the first jump.`], [st[0], `${st[0]} is the first jump, to 10.`], [10, "10 is where the first jump lands, not a jump."], [a + b, `${a + b} is where the line ends, not a jump.`], [st[1] + 1, `${st[0]} + ${st[1] + 1} = ${b + 1}, not ${b}.`], [st[1] - 1, `${st[0]} + ${st[1] - 1} = ${b - 1}, not ${b}.`]], `${st[1]}. The first jump is ${st[0]} to reach 10; ${b} ${M} ${st[0]} = ${st[1]} is left.`, { pic: open(a, st, { askStep: 1, end: true }), shuffle: true }, 20); }
      case 2: { const [x, y, z] = parts(rnd, 3, 3, 8, [14, 17]); return numQ(level, `Start at ${x}. Count on ${y}, then count on ${z}. Where do you land?`, x + y + z, [[x + y, `That is after the first count; count on ${z} more.`], [x + z, `Count on the ${y} too.`], [x + y + z - 1, `You said ${x} as a count. Start with the next number.`], [x + y + z + 1, `${E(x, y, z)} = ${x + y + z}, not ${x + y + z + 1}.`]], `${x + y + z}. ${x} + ${y} = ${x + y}, then ${x + y} + ${z} = ${x + y + z}.`, { shuffle: true }, 20); }
      case 3: return lineEq(rnd, level, a, tenSteps(a, b), "two");
      case 4: { const x = int(rnd, 2, 5), st = parts(rnd, 3, 3, 6, [13, 20 - x]); return lineEq(rnd, level, x, st, "all"); }
      default: return countErr(rnd, level, a, b, false);
    }
  }),
  doubles: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const h = int(rnd, 6, 9); return eqQ(rnd, level, `___ + ___ = ${2 * h}`, [[2 * h, `${2 * h} is the sum.`], [h + 2, ""]].filter(([, t]) => t) as [number, string][], `Find the number that added to itself makes ${2 * h}.`, "Both numbers are the same."); }
      case 1: { const a = int(rnd, 2, 4); return numQ(level, `Double ${a}, then double the answer. What do you get?`, 4 * a, [[2 * a, `${2 * a} is ${a} doubled once. Double it again.`], [3 * a, `Double means add to itself: ${2 * a} + ${2 * a}.`], [4 * a + 2, `${2 * a} + ${2 * a} = ${4 * a}, not ${4 * a + 2}.`], [4 * a - 2, `${2 * a} + ${2 * a} = ${4 * a}, not ${4 * a - 2}.`]], `${4 * a}. ${dbl(a)} = ${2 * a}, and ${dbl(2 * a)} = ${4 * a}.`, { shuffle: true }, 20); }
      case 2: return notDouble(rnd, level);
      case 3: { const a = int(rnd, 6, 9); return eqQ(rnd, level, `${dbl(a)} = ___ + ${a - 1}`, [[a, `${a - 1} is 1 less than ${a}, so the other number is 1 more.`], [a - 1, `${dbl(a - 1)} is less than ${dbl(a)}.`]], `${a - 1} is 1 less than ${a}, so the other number is 1 more: ${a + 1}.`); }
      case 4: return dblPlus(rnd, level, int(rnd, 6, 8), int(rnd, 2, 3));
      default: { const a = int(rnd, 6, 8); return eqQ(rnd, level, `${dbl(a + 1)} = ___`, [[2 * a + 1, "Each number is 1 more, so the sum is 2 more."]], `Each number is 1 more, so the sum is 2 more than ${2 * a}.`, pre(`${dbl(a)} = ${2 * a}`)); }
    }
  }),
  doublesComplete: (rnd: Rnd): Question[] => six((i, level) => {
    const a = by(rnd, i, [[6, 7], [6, 8], [7, 9]]);
    switch (i) {
      case 0: { const k = int(rnd, 2, 3); return eqQ(rnd, level, `${dbl(a)} + ${k} = 10 + ___`, [[2 * a - 10, `${dbl(a)} = ${2 * a} = 10 + ${2 * a - 10}, and the ${k} is still to add.`], [a + k, `${dbl(a)} = ${2 * a}: that is 10 and ${2 * a - 10} more, then ${k} more.`]], `${dbl(a)} = ${2 * a}, and ${2 * a} + ${k} = ${2 * a + k} = 10 + ${2 * a + k - 10}.`); }
      case 1: return eqQ(rnd, level, `${dbl(a)} + ___ = 20`, [[20 - a, `Both ${a}s are already added.`], [2 * a, `${2 * a} is the double, not what is missing.`]], `${dbl(a)} = ${2 * a}, and ${2 * a} + ${20 - 2 * a} = 20.`);
      case 2: return eqQ(rnd, level, `${dbl(a)} = ${a + 1} + ___`, [[a, `${a + 1} is 1 more than ${a}, so the other number is 1 less.`], [a + 1, `${dbl(a + 1)} is more than ${dbl(a)}.`]], `${a + 1} is 1 more than ${a}, so the other number is 1 less.`);
      case 3: { const k = int(rnd, 2, 4); return eqQ(rnd, level, `___ + ___ + ${k} = ${2 * a + k}`, [[a + k, `Take away the ${k} first: ${2 * a}.`]], `Take away ${k}: ${2 * a} is left, and ${dbl(a)} = ${2 * a}.`, "Both blanks are the same number."); }
      case 4: return eqQ(rnd, level, `${dbl(a)} = 20 ${M} ___`, [[a, `${dbl(a)} = ${2 * a}; find what takes 20 down to ${2 * a}.`], [2 * a, `${2 * a} is the double; take away ${20 - 2 * a} from 20 to get it.`]], `${dbl(a)} = ${2 * a}, and 20 ${M} ${20 - 2 * a} = ${2 * a}.`);
      default: { const b = a - int(rnd, 2, 3); return eqQ(rnd, level, `${dbl(a)} = ${dbl(b)} + ___`, [[a - b, `Each number is ${a - b} less, so ${a - b} twice is missing.`]], `${dbl(a)} = ${2 * a} and ${dbl(b)} = ${2 * b}: ${2 * a} ${M} ${2 * b} = ${2 * (a - b)}.`); }
    }
  }),
  nearDoubles: (rnd: Rnd): Question[] => six((i, level) => {
    const a = by(rnd, i, [[6, 8], [6, 8], [6, 8]]), use = (x: number, y: number) => `Use ${dbl(a)} = ${2 * a} to find ${x} + ${y}.`;
    switch (i) {
      case 0: return eqQ(rnd, level, `${a} + ${a - 1} = ___`, [[2 * a, `That is ${dbl(a)}. ${a - 1} is 1 less than ${a}.`], [2 * a + 1, `${a - 1} is 1 less than ${a}: take 1 away, do not add.`]], `${a - 1} is 1 less than ${a}, so the sum is 1 less.`, use(a, a - 1));
      case 1: return eqQ(rnd, level, `${a} + ${a + 2} = ___`, [[2 * a + 1, `${a + 2} is 2 more than ${a}, not 1 more.`], [2 * a, `That is ${dbl(a)}. ${a + 2} is 2 more than ${a}.`]], `${a + 2} is 2 more than ${a}, so the sum is 2 more.`, use(a, a + 2));
      case 2: return eqQ(rnd, level, `${a - 1} + ${a + 1} = ___`, [[2 * a + 1, `One number is 1 less and the other 1 more: the sum stays the same.`], [2 * a - 1, `One number is 1 less and the other 1 more: the sum stays the same.`]], `${a - 1} is 1 less and ${a + 1} is 1 more than ${a}: the sum stays ${2 * a}.`, use(a - 1, a + 1));
      case 3: return nextStep(rnd, level, int(rnd, 7, 9), pick(rnd, [1, -1]));
      case 4: return nearPick(rnd, level, int(rnd, 6, 9));
      default: return eqQ(rnd, level, `${a - 1} + ${a + 2} = ___`, [[2 * a, `${a - 1} is 1 less and ${a + 2} is 2 more: 1 more in all.`], [2 * a + 2, `${a - 1} is 1 less, so take 1 back.`]], `${a - 1} is 1 less and ${a + 2} is 2 more than ${a}: the sum is 1 more than ${2 * a}.`, use(a - 1, a + 2));
    }
  }),
  doublesModels: (rnd: Rnd): Question[] => six((i, level) => {
    const a = by(rnd, i, [[6, 7], [6, 8], [7, 8]]), t = pick(rnd, PICT);
    switch (i) {
      case 0: return modelNear(rnd, level, a, false);
      case 1: return numQ(level, "The ten frames show a double. If 1 more goes in each ten frame, how many are there in all?", 2 * a + 2, [[2 * a + 1, "1 more goes in EACH frame: that is 2 more."], [2 * a, "That is before; 1 more goes in each frame."], [a + 1, "Count both frames."], [2 * a + 4, `Each frame now has ${a + 1}: ${dbl(a + 1)} = ${2 * a + 2}.`]], `${2 * a + 2}. ${dbl(a)} = ${2 * a}, and 1 more in each makes ${dbl(a + 1)} = ${2 * a + 2}.`, { pic: frames(t, a, a), shuffle: true }, 20);
      case 2: return frameMore(rnd, level, a, a);
      case 3: return modelNear(rnd, level, a, true);
      case 4: { const k = int(rnd, 2, 3); return numQ(level, `The ten frames show a double. Take ${k} from each ten frame. How many are left in all?`, 2 * a - 2 * k, [[2 * a - k, `${k} go from EACH frame: ${2 * k} in all.`], [a - k, "Count both frames."], [2 * a - 2 * k + 1, `Each frame has ${a - k} left: ${dbl(a - k)} = ${2 * a - 2 * k}.`], [2 * a - 2 * k - 2, `Each frame has ${a - k} left: ${dbl(a - k)} = ${2 * a - 2 * k}.`]], `${2 * a - 2 * k}. Each frame has ${a} ${M} ${k} = ${a - k} left: ${dbl(a - k)} = ${2 * a - 2 * k}.`, { pic: frames(t, a, a), shuffle: true }, 20); }
      default: { const b = a - 1; return textQ(level, "Move 1 counter from the bottom ten frame to the top one. Which double do you get?", dbl(a), shuffled(rnd, [[dbl(b), `The top gets 1 more: ${b + 1}.`], [dbl(a + 1), `The bottom gives 1 away: it has ${a + 1} ${M} 1 = ${a}.`], [`${a} + ${a + 1}`, "That is before; after the move, both frames have the same number."]] as [string, string][]), `${dbl(a)}. The top has ${b} + 1 = ${a} and the bottom ${a + 1} ${M} 1 = ${a}.`, { pic: frames(t, b, a + 1) }); }
    }
  }),
  framesAdd: (rnd: Rnd): Question[] => six((i, level) => {
    const [a, b] = ((x) => (x[0] >= x[1] ? x : [x[1], x[0]]))(pp(rnd, i)) as [number, number];
    switch (i) {
      case 0: return frameEq(rnd, level, a, b);
      case 1: return frameMore(rnd, level, a, b);
      case 2: return frameThen(rnd, level, a, b, int(rnd, 2, 20 - a - b));
      case 3: return frameSteps(rnd, level, a, b);
      case 4: { const [x, y] = pp(rnd, 2); return frameThen(rnd, level, x, y, int(rnd, Math.max(2, 17 - x - y), 20 - x - y)); }
      default: return frameSteps(rnd, level, a, b);
    }
  }),
  makeTen: (rnd: Rnd): Question[] => six((i, level) => {
    const [a, b] = pp(rnd, i);
    switch (i) {
      case 0: return tenWay(rnd, level, a, b, false);
      case 1: return eqQ(rnd, level, `${a} + ${b} = ${b} + ${10 - b} + ___`, [[a, `${10 - b} of the ${a} went to make 10 with ${b}.`], [10 - b, `${10 - b} is already there.`]], `${b} + ${10 - b} = 10, and ${a} ${M} ${10 - b} = ${a - (10 - b)} is left.`);
      case 2: return leaTao(rnd, level, Math.max(a, b), Math.min(a, b));
      case 3: return tenWay(rnd, level, a, b, true);
      case 4: { for (;;) { const t = tri(rnd, i), [x, y, z] = t; if (x + y > 10 && x !== 10 - y && x + z !== 10 && y + z !== 10) return eqQ(rnd, level, `${E(x, y, z)} = 10 + ___`, [[x + y + z - 10 + 1, `${E(x, y, z)} = ${total(t)}: ${total(t) - 10} more than 10.`]], `${x} + ${10 - x} = 10; then ${y} ${M} ${10 - x} = ${y - (10 - x)} and ${z} are left: ${total(t) - 10}.`); } }
      default: return leaTao(rnd, level, Math.max(a, b), Math.min(a, b));
    }
  }),
  add20: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return extreme(rnd, level, "sum", true, distinct4(rnd, () => addExpr(rnd, 11, 16)));
      case 1: return sameTwo(rnd, level, () => addExpr(rnd, 11, 16), "Which two sums are the same?");
      case 2: { const [a, b] = pp(rnd, i), c = pick(rnd, [3, 4, 5, 6, 7, 8, 9].filter((v) => v !== a && v !== b)); return eqQ(rnd, level, `${a} + ${b} ${M} ${c} = ___`, [[a + b + c, `Take the ${c} away, do not add it.`], [a + b, `Then take away ${c}.`]], `${a} + ${b} = ${a + b}, then take away ${c}.`); }
      case 3: { const [a, b] = pp(rnd, i); return between(rnd, level, a, b, false); }
      case 4: { const q = quad(rnd, i); return eqQ(rnd, level, `${E(...q)} = ___`, [[total(q) - q[3], `Add the ${q[3]} too.`]], "Add two at a time; look for 10 or a double."); }
      default: return extreme(rnd, level, "sum", false, distinct4(rnd, () => addExpr(rnd, 13, 18)));
    }
  }),
  ways10: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const n = int(rnd, 6, 8); return patList(rnd, level, n, 5, int(rnd, 2, 4), false, 0); }
      case 1: return waysCount(rnd, level, int(rnd, 5, 7), false);
      case 2: { const n = int(rnd, 8, 9); return patList(rnd, level, n, 4, 3, false, int(rnd, 1, 3)); }
      case 3: { const n = int(rnd, 8, 10); return patList(rnd, level, n, 5, int(rnd, 1, 3), true, n); }
      case 4: return waysCount(rnd, level, int(rnd, 8, 10), false);
      default: { const n = int(rnd, 8, 10), d = pick(rnd, n % 2 ? [1, 3, 5] : [2, 4, 6]); return relPair(rnd, level, n, d); }
    }
  }),
  ways20: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return wayThree(rnd, level, int(rnd, 12, 15));
      case 1: return twoFacts(rnd, level, int(rnd, 11, 14), 2);
      case 2: return waysMissing(rnd, level, int(rnd, 13, 15));
      case 3: { const n = int(rnd, 13, 17), d = pick(rnd, n % 2 ? [1, 3, 5] : [2, 4, 6]); return relPair(rnd, level, n, d); }
      case 4: return waysCount(rnd, level, int(rnd, 12, 15), true);
      default: return wayMix(rnd, level, int(rnd, 14, 18), true, true);
    }
  }),
  complete20: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const q = quad(rnd, i), j = int(rnd, 1, 3); return eqQ(rnd, level, `${q.map((v, k) => (k === j ? "___" : String(v))).join(" + ")} = ${total(q)}`, [], `Add the numbers you know: ${total(q) - q[j]}; ${total(q) - q[j]} + ${q[j]} = ${total(q)}.`); }
      case 1: { const t = tri(rnd, i), a = int(rnd, 2, Math.min(9, total(t) - 2)); return eqQ(rnd, level, `${a} + ___ = ${E(...t)}`, [[total(t), `${total(t)} is the right side's sum; ${a} is already there.`]], `The right side makes ${total(t)}.`); }
      case 2: { const t = tri(rnd, i), a = int(rnd, 2, Math.min(9, total(t) - 2)); return eqQ(rnd, level, `___ + ${a} = ${E(...t)}`, [[total(t) + a, `Take the ${a} away from ${total(t)}, do not add it.`]], `The right side makes ${total(t)}.`); }
      case 3: { const r = tri(rnd, i), l = parts(rnd, 2, 2, 9, [total(r) - 9, total(r) - 2]); return eqQ(rnd, level, `${E(...l)} + ___ = ${E(...r)}`, [[total(r), `${total(r)} is the right side; ${E(...l)} is already there.`]], `The right side makes ${total(r)}, and ${E(...l)} = ${total(l)}.`); }
      case 4: { const r = tri(rnd, i), [a, c] = parts(rnd, 2, 2, 8, [total(r) - 9, total(r) - 2]); return eqQ(rnd, level, `${a} + ___ + ${c} = ${E(...r)}`, [[total(r) - a, `Take away the ${c} too.`]], `The right side makes ${total(r)}; ${a} + ${c} = ${a + c}.`); }
      default: { const c = int(rnd, 2, 6), [a, b] = parts(rnd, 2, 2, 9, [11, 18 - c]); return eqQ(rnd, level, `${a} + ___ + ${b} = 20 ${M} ${c}`, [[20 - c, `${20 - c} is the right side; ${a} + ${b} are already there.`]], `20 ${M} ${c} = ${20 - c}, and ${a} + ${b} = ${a + b}.`); }
    }
  }),
  subCountOn: (rnd: Rnd): Question[] => six((i, level) => {
    const [n, k] = nk(rnd, i);
    switch (i) {
      case 0: return numQ(level, `The jumps go from ${k} to ${n}. What is ${n} ${M} ${k}?`, n - k, [[10 - k, `${10 - k} is only the first jump.`], [n - 10, `${n - 10} is only the second jump.`], [n - k + 1, `Add the two jumps: ${10 - k} + ${n - 10} = ${n - k}.`], [n + k, `Count the jumps between ${k} and ${n}; do not add the numbers.`]], `${n - k}. ${10 - k} + ${n - 10} = ${n - k}.`, { pic: open(k, [10 - k, n - 10], { end: true }), shuffle: true }, 40);
      case 1: return onJumps(rnd, level, n, k);
      case 2: return subOnErr(rnd, level, n, k);
      case 3: { const N = pick(rnd, NAMES), o = pick(rnd, OBJ); return numQ(level, `${N} has ${k} ${o[1]}. How many more ${o[1]} does ${N} need to have ${n}?`, n - k, [[n, `${n} is how many ${N} wants. Count on from ${k} to ${n}.`], [n - k + 1, `Do not count the ${k} itself. Count on from ${k} to ${n}.`], [n + k, `Do not add. Count on from ${k} to ${n}.`], [10 - k, `That only reaches 10. Go on to ${n}.`]], `${n - k}. From ${k} to 10 is ${10 - k}, and from 10 to ${n} is ${n - 10}.`, { shuffle: true }, 40); }
      case 4: return onJumps(rnd, level, n, k);
      default: { const N = pick(rnd, NAMES), o = pick(rnd, OBJ); return numQ(level, `${N} has ${k} ${o[1]}. How many more ${o[1]} does ${N} need to have ${n}?`, n - k, [[n, `${n} is how many ${N} wants. Count on from ${k} to ${n}.`], [n - k + 1, `Do not count the ${k} itself.`], [n + k, `Do not add. Count on from ${k} to ${n}.`], [n - 10, `That is from 10 to ${n}. Start at ${k}.`]], `${n - k}. From ${k} to 10 is ${10 - k}, and from 10 to ${n} is ${n - 10}.`, { shuffle: true }, 40); }
    }
  }),
  subCountBack: (rnd: Rnd): Question[] => six((i, level) => {
    const [n, k] = nk(rnd, i), x = n - 10, y = k - x;
    switch (i) {
      case 0: return numQ(level, `The open number line shows ${n} ${M} ${k}. Where does it land?`, n - k, [[10, "10 is where the first jump lands."], [n - k + 1, `${x} + ${y} = ${k}: jump back ${k} in all.`], [n - k - 1, `${x} + ${y} = ${k}: jump back ${k} in all.`], [n + k, "The jumps go back: take away, do not add."], [n - k - 2, `${x} + ${y} = ${k}: jump back ${k} in all.`]], `${n - k}. ${n} ${M} ${x} = 10, and 10 ${M} ${y} = ${n - k}.`, { pic: open(n, [-x, -y]), shuffle: true }, 20);
      case 1: return backJumps(rnd, level, n, k);
      case 2: { const a = int(rnd, 2, 5), b = int(rnd, 2, 5); return numQ(level, `Start at ${n + 2}. Count back ${a}, then count back ${b}. Where do you land?`, n + 2 - a - b, [[n + 2 - a, `Count back the ${b} too.`], [n + 2 - b, `Count back the ${a} too.`], [n + 3 - a - b, `You said ${n + 2} as a count. Start with the number before it.`], [n + 2 - a - b - 1, `Work it out again: ${n + 2} ${M} ${a} ${M} ${b} = ${n + 2 - a - b}.`]], `${n + 2 - a - b}. ${n + 2} ${M} ${a} = ${n + 2 - a}, then ${n + 2 - a} ${M} ${b} = ${n + 2 - a - b}.`, { shuffle: true }, 20); }
      case 3: return lineEq(rnd, level, n, [-x, -y], "two");
      case 4: return countErr(rnd, level, n, k, true);
      default: { const a = int(rnd, 2, 5), b = int(rnd, 3, 6), c = int(rnd, 2, 5); return numQ(level, `Start at 20. Count back ${a}, then ${b}, then ${c}. Where do you land?`, 20 - a - b - c, [[20 - a - b, `Count back the ${c} too.`], [20 - a - b - c + 1, `Work it out again: 20 ${M} ${a} ${M} ${b} ${M} ${c} = ${20 - a - b - c}.`], [20 - a - b - c - 1, `Work it out again: 20 ${M} ${a} ${M} ${b} ${M} ${c} = ${20 - a - b - c}.`], [20 - b - c, `Count back the ${a} too.`]], `${20 - a - b - c}. 20 ${M} ${a} = ${20 - a}, ${20 - a} ${M} ${b} = ${20 - a - b}, ${20 - a - b} ${M} ${c} = ${20 - a - b - c}.`, { shuffle: true }, 20); }
    }
  }),
  addLines: (rnd: Rnd): Question[] => six((i, level) => {
    const [a, b] = ((x) => (x[0] >= x[1] ? x : [x[1], x[0]]))(pp(rnd, i)) as [number, number];
    switch (i) {
      case 0: return lineEq(rnd, level, a, tenSteps(a, b), "two");
      case 1: { const st = tenSteps(a, b); return numQ(level, `The open number line shows ${a} + ${b}. How long is the second jump?`, st[1], [[b, `${b} is both jumps together.`], [st[0], `${st[0]} is the first jump.`], [a + b, `${a + b} is where the line ends, not a jump.`], [st[1] + 1, `${st[0]} + ${st[1] + 1} = ${b + 1}, not ${b}.`], [10, "10 is where the first jump lands."]], `${st[1]}. ${b} ${M} ${st[0]} = ${st[1]}.`, { pic: open(a, st, { askStep: 1, end: true }), shuffle: true }, 20); }
      case 2: { const x = int(rnd, 2, 6), st = parts(rnd, 2, 3, 7, [9, 16 - x]); return lineEq(rnd, level, x, st, "all"); }
      case 3: { const x = int(rnd, 2, 5), st = parts(rnd, 3, 2, 6, [10, 17 - x]); return numQ(level, "Where does the last jump land?", x + total(st), [[x + total(st) - st[2], "That is where the second jump lands."], [total(st), `Start at ${x}, not at 0.`], [x + total(st) + 1, `${E(x, ...st)} = ${x + total(st)}.`], [x + total(st) - 1, `${E(x, ...st)} = ${x + total(st)}.`]], `${x + total(st)}. ${E(x, ...st)} = ${x + total(st)}.`, { pic: open(x, st), shuffle: true }, 20); }
      case 4: { const j = int(rnd, 3, 5), x = int(rnd, 1, 20 - 3 * j); return lineEq(rnd, level, x, [j, j, j], "all"); }
      default: { const x = int(rnd, 2, 5), st = parts(rnd, 3, 2, 6, [11, 17 - x]); return numQ(level, `The open number line shows ${E(x, ...st)} = ${x + total(st)}. How long is the second jump?`, st[1], [[st[0], `${st[0]} is the first jump.`], [st[2], `${st[2]} is the third jump.`], [x, `${x} is where the line starts, not a jump.`], [total(st), `${total(st)} is all three jumps together.`], [st[1] + 1, `${E(x, st[0], st[1] + 1, st[2])} = ${x + total(st) + 1}.`], [st[1] - 1, `${E(x, st[0], st[1] - 1, st[2])} = ${x + total(st) - 1}.`]], `${st[1]}. The jumps are ${st.join(", ")}.`, { pic: open(x, st, { askStep: 1, end: true }), shuffle: true }, 20); }
    }
  }),
  subLines: (rnd: Rnd): Question[] => six((i, level) => {
    const [n, k] = nk(rnd, i), x = n - 10, y = k - x;
    switch (i) {
      case 0: return lineEq(rnd, level, n, [-x, -y], "two");
      case 1: return numQ(level, "Where does the last jump land?", n - k, [[10, "10 is where the first jump lands."], [n - k + 1, `Jump back ${k} in all: ${x} + ${y}.`], [n - k - 1, `Jump back ${k} in all: ${x} + ${y}.`], [n + k, "The jumps go back: take away."]], `${n - k}. ${n} ${M} ${x} = 10, and 10 ${M} ${y} = ${n - k}.`, { pic: open(n, [-x, -y]), shuffle: true }, 40);
      case 2: { const s = int(rnd, 15, 19), st = parts(rnd, 2, 2, 5, [6, 9]); return lineEq(rnd, level, s, st.map((v) => -v), "all"); }
      case 3: { const r = n - k, right = `${n} ${M} ${k} = ${r}`; return textQ(level, "The open number line counts on. Which subtraction does it solve?", right, shuffled(rnd, [[`${n} ${M} ${k} = ${r + 1}`, `It is false: ${n} ${M} ${k} = ${r}.`], [`${n} ${M} ${k} = ${10 - k}`, `${10 - k} is only the first jump; add the second.`], [`${n} ${M} ${k} = ${n - 10}`, `${n - 10} is only the second jump; add the first.`], [`${n} ${M} ${k} = ${r - 1}`, `It is false: ${n} ${M} ${k} = ${r}.`], [`${n} ${M} ${k} = ${n + k}`, `The jumps are the difference: do not add ${n} and ${k}.`]] as [string, string][]).filter(([o]) => o !== right), `${right}. From ${k} to ${n} is ${10 - k} + ${n - 10} = ${r}.`, { pic: open(k, [10 - k, n - 10], { end: true }) }); }
      case 4: { const st = parts(rnd, 3, 2, 6, [9, 15]); return lineEq(rnd, level, 20, st.map((v) => -v), "all"); }
      default: return numQ(level, `The open number line shows ${n} ${M} ${k}. How long is the second jump?`, y, [[k, `${k} is both jumps together.`], [x, `${x} is the first jump, to 10.`], [10, "10 is where the first jump lands, not a jump."], [y + 1, `${x} + ${y + 1} = ${k + 1}, not ${k}.`], [n - k, `${n - k} is where it lands, not a jump.`]], `${y}. The first jump is ${x}, to 10; ${k} ${M} ${x} = ${y}.`, { pic: open(n, [-x, -y], { askStep: 1, end: true }), shuffle: true }, 20);
    }
  }),
  relateAS: (rnd: Rnd): Question[] => six((i, level) => {
    const [a, b] = pp(rnd, i), s = a + b, [n, k] = nk(rnd, i);
    switch (i) {
      case 0: return famThird(rnd, level, a, s);
      case 1: return addCheck(rnd, level, n, k);
      case 2: return famGreatest(rnd, level, a, b);
      case 3: return addCheck(rnd, level, n, k);
      case 4: { const c = int(rnd, 2, a - 1); return eqQ(rnd, level, `${s} ${M} ${b} ${M} ${c} = ___`, [[a, `${s} ${M} ${b} = ${a}; then take away ${c} more.`], [a + c, `Take away the ${c}, do not add.`]], `${s} ${M} ${b} = ${a} (from ${a} + ${b} = ${s}), then ${a} ${M} ${c}.`, pre(`${a} + ${b} = ${s}`)); }
      default: return famTwo(rnd, level, int(rnd, 6, 9));
    }
  }),
  completeSub: (rnd: Rnd): Question[] => six((i, level) => {
    const [n, k] = nk(rnd, i);
    switch (i) {
      case 0: { const a = int(rnd, 2, k - 1), r = n - k; return eqQ(rnd, level, `${n} ${M} ${a} ${M} ___ = ${r}`, [[k, `${a} is already taken away.`], [r, `${r} is what is left.`]], `${n} ${M} ${a} = ${n - a}, and ${n - a} ${M} ${k - a} = ${r}.`); }
      case 1: { const [a, b] = [int(rnd, 2, 6), int(rnd, 2, 6)], r = int(rnd, 3, 8); return eqQ(rnd, level, `___ ${M} ${a} ${M} ${b} = ${r}`, [[r + a, `Add back the ${b} too.`], [r - a - b, "Add back what was taken away; do not take it away again."]], `Add back both: ${r} + ${a} + ${b} = ${r + a + b}.`); }
      case 2: { const t = parts(rnd, 3, 2, 6, [9, 15]); return eqQ(rnd, level, `20 ${M} ___ = ${E(...t)}`, [[total(t), `${total(t)} is the right side; find what takes 20 down to it.`]], `The right side makes ${total(t)}; 20 ${M} ${20 - total(t)} = ${total(t)}.`); }
      case 3: { for (;;) { const [a, b] = parts(rnd, 2, 3, 9, [11, 16]), c = int(rnd, 3, 9), v = a + b - c; if (c === a || c === b || v < 3 || v > 9) continue; const m = int(rnd, Math.max(11, v + 3), Math.min(18, v + 9)); return eqQ(rnd, level, `${m} ${M} ___ = ${a} + ${b} ${M} ${c}`, [[v, `${v} is the right side; find what takes ${m} down to it.`]], `The right side makes ${v}.`); } }
      case 4: { const a = int(rnd, 2, 5), m = int(rnd, 11, 15), b = int(rnd, 3, 8), v = m - b, xv = 19 - a - v; return eqQ(rnd, level, `19 ${M} ${a} ${M} ___ = ${m} ${M} ${b}`, [[v, `${v} is the right side.`], [xv + 1, ""]].filter(([, t]) => t) as [number, string][], `${m} ${M} ${b} = ${v}, and 19 ${M} ${a} = ${19 - a}: ${19 - a} ${M} ${xv} = ${v}.`); }
      default: { const j = int(rnd, 2, 6), t = n - k + j; return eqQ(rnd, level, `${n} ${M} ___ + ${j} = ${t}`, [[k + j, `The ${j} is added back after.`], [k - j, `Take away first, then add ${j}.`]], `${t} ${M} ${j} = ${n - k}, and ${n} ${M} ${k} = ${n - k}.`); }
    }
  }),
  relatedSub: (rnd: Rnd): Question[] => six((i, level) => {
    const [n, k] = nk(rnd, i), r = n - k, fact = pre(`${n} ${M} ${k} = ${r}`);
    switch (i) {
      case 0: return eqQ(rnd, level, `${n + 1} ${M} ${k + 1} = ___`, [[r + 1, "Both numbers went up by 1: the difference stays the same."], [r + 2, "Both numbers went up by 1: the difference stays the same."]], "Both numbers are 1 more: the difference stays the same.", fact);
      case 1: return eqQ(rnd, level, `${n} ${M} ${k + 1} = ___`, [[r + 1, "Taking away 1 more leaves 1 less."], [r, "Taking away 1 more leaves 1 less."]], "Taking away 1 more leaves 1 less.", fact);
      case 2: return sameDiff(rnd, level, n, k);
      case 3: return eqQ(rnd, level, `${n + 2 > 20 ? n - 2 : n + 2} ${M} ${k} = ___`, [[r, "The first number changed, so the answer changes too."]], `Starting from ${n + 2 > 20 ? "2 less" : "2 more"}, ${n + 2 > 20 ? "2 less" : "2 more"} is left.`, fact);
      case 4: return sameTwo(rnd, level, () => subExpr(rnd, 4, 9), "Which two subtractions have the same answer?");
      default: return eqQ(rnd, level, `${n - 1} ${M} ${k + 1} = ___`, [[r, "Start 1 lower and take 1 more: 2 less in all."], [r - 1, "Start 1 lower and take 1 more: 2 less in all."]], "Starting 1 lower and taking 1 more leaves 2 less.", fact);
    }
  }),
  families: (rnd: Rnd): Question[] => six((i, level) => {
    const [a, b] = pp(rnd, i), s = a + b;
    switch (i) {
      case 0: return famMissing(rnd, level, a, b);
      case 1: return famThird(rnd, level, a, s);
      case 2: return famGreatest(rnd, level, a, b);
      case 3: return famMissing(rnd, level, a, b);
      case 4: return famTwo(rnd, level, int(rnd, 6, 9));
      default: return famThird(rnd, level, b, s);
    }
  }),
  trueSub: (rnd: Rnd): Question[] => six((i, level) => [() => trueChain(rnd, level, "sub", 3, false), () => trueChain(rnd, level, "sub", 2, true), () => trueChain(rnd, level, "sub", 3, false, true), () => trueChain(rnd, level, "sub", 4, false), () => trueChain(rnd, level, "sub", 3, true), () => trueChain(rnd, level, "sub", 3, true, true)][i]()),
  framesSub: (rnd: Rnd): Question[] => six((i, level) => {
    const [n, k] = nk(rnd, i);
    switch (i) {
      case 0: return frameSubEq(rnd, level, n, k);
      case 1: { const a = int(rnd, 2, n - 12), b = int(rnd, 2, 4); return frameTake2(rnd, level, n, Math.max(2, a), b); }
      case 2: return frameBack(rnd, level, n, k, int(rnd, 2, 4));
      case 3: return frameSubEq(rnd, level, n, k);
      case 4: { const a = int(rnd, 3, 6), b = int(rnd, 3, 6); return frameTake2(rnd, level, n, a, b); }
      default: { const a = int(rnd, 6, 9), b = int(rnd, 3, a - 1); return frameCmp2(rnd, level, n, a, b); }
    }
  }),
  sub1digit: (rnd: Rnd): Question[] => six((i, level) => {
    const [n, k] = nk(rnd, i);
    switch (i) {
      case 0: { const b = int(rnd, 2, Math.max(2, n - k - 1)); return eqQ(rnd, level, `${n} ${M} ${k} ${M} ${b} = ___`, [[n - k, `Then take away ${b} too.`], [n - k + b, `Take away the ${b}, do not add it.`]], `${n} ${M} ${k} = ${n - k}, then take away ${b}.`); }
      case 1: return extreme(rnd, level, "difference", true, distinct4(rnd, () => subExpr(rnd, 3, 9)));
      case 2: { const r = n - k, right = `${n} ${M} ${k}`, seen = new Set([right]), w: string[][] = []; while (w.length < 3) { const e = subExpr(rnd, 2, 9); if (!seen.has(e) && ev(e) !== r) { seen.add(e); w.push([e, `${e} = ${ev(e)}, not ${r}.`]); } } return textQ(level, `Which subtraction makes ${r}?`, right, w, `${right}. ${right} = ${r}.`); }
      case 3: return between(rnd, level, n, k, true);
      case 4: { const b = int(rnd, 2, 7), c = int(rnd, 2, Math.min(9, n - k + b - 1)); return eqQ(rnd, level, `${E(n, -k, b, -c)} = ___`, [[n - k + b + c, `Take away the ${c}, do not add it.`], [n - k - b - c > 0 ? n - k - b - c : n - k + b, `Add the ${b}, take away the ${c}.`]], "Work from left to right."); }
      default: { const N = pick(rnd, NAMES), r = n - k; return numQ(level, `${N} thinks of a number. ${N} takes away ${k} and gets ${r}. What is the number?`, n, [[r - k > 0 ? r - k : r + 1, "Add back the number taken away; do not take it away again."], [k - r > 0 ? k - r : n + 1, `Add back what was taken away: ${r} + ${k}.`], [n + 1, `${n + 1} ${M} ${k} = ${r + 1}, not ${r}.`], [n - 1, `${n - 1} ${M} ${k} = ${r - 1}, not ${r}.`]], `${n}. ${r} + ${k} = ${n}, and ${n} ${M} ${k} = ${r}.`, { shuffle: true }, 20); }
    }
  }),
  tenSub: (rnd: Rnd): Question[] => six((i, level) => {
    const [n, k] = nk(rnd, i), x = n - 10, y = k - x, l = (p: number, q: number) => `${n} ${M} ${p} ${M} ${q}`;
    const way = (lvl: Level) => textQ(lvl, `Which shows a way to use 10 to find ${n} ${M} ${k}?`, l(x, y), shuffled(rnd, [[l(x, k), `${x} of the ${k} is already taken away: take only ${y} more.`], [l(x + 1, y - 1), `${n} ${M} ${x + 1} = ${9}, not 10.`], [l(x, y + 1), `${x} + ${y + 1} = ${k + 1}, not ${k}.`], [l(x - 1, y + 1), `${n} ${M} ${x - 1} = 11, not 10.`]] as [string, string][]).concat([[l(y, x), `${n} ${M} ${y} = ${n - y}: take the ${x} ones first to reach 10.`], [l(x, y + 2), `${x} + ${y + 2} = ${k + 2}, not ${k}.`], [l(x + 2, y - 2), `${n} ${M} ${x + 2} = ${n - x - 2}, not 10.`]]).filter(([o]) => !/ 0\b|-/.test(o) && o !== l(x, y)), `${l(x, y)}. ${n} ${M} ${x} = 10, and ${x} + ${y} = ${k}.`);
    const fromTen = (lvl: Level) => { const right = `${10 - k} + ${x} = ${n - k}`; return textQ(lvl, `To find ${n} ${M} ${k}, take ${k} from the 10, then add the ${x} ${x === 1 ? "one" : "ones"}. Which equation shows it?`, right, shuffled(rnd, [[`${10 - k} + ${k} = 10`, `That is only the 10 again: add the ${x} ones to what is left.`], [`${k} + ${x} = ${k + x}`, `${k} is what you take away, not what is left.`], [`${10 - k} + ${x} = ${n - k + 1}`, `It is false: ${10 - k} + ${x} = ${n - k}.`], [`10 ${M} ${k} = ${10 - k}`, `That is only the first step: add the ${x} ones too.`], [`${10 - k} + ${n} = ${10 - k + n}`, `Add only the ${x} ones, not all of ${n}.`]] as [string, string][]).filter(([o]) => o !== right), `${right}. 10 ${M} ${k} = ${10 - k}, and ${10 - k} + ${x} = ${n - k}.`); };
    switch (i) {
      case 0: return way(level);
      case 1: return eqQ(rnd, level, `${n} ${M} ${k} = ${10 - k} + ___`, [[k, `${k} is taken away from the 10.`], [10 - k, `${10 - k} is what is left of the 10; add the ${x} ${x === 1 ? "one" : "ones"}.`]], `10 ${M} ${k} = ${10 - k}, and the ${x} ${x === 1 ? "one is" : "ones are"} still there.`);
      case 2: return fromTen(level);
      case 3: return way(level);
      case 4: { const j = int(rnd, 2, n - k - 1); return eqQ(rnd, level, `${n} ${M} ${k} ${M} ${j} = ___`, [[n - k, `Then take away ${j} more.`], [n - k + j, `Take away the ${j}, do not add it.`]], `${n} ${M} ${k} = ${n - k}, then ${n - k} ${M} ${j}.`); }
      default: return fromTen(level);
    }
  }),
  mixed: (rnd: Rnd): Question[] => six((i, level) => {
    const [a, b] = pp(rnd, i), [n, k] = nk(rnd, i);
    switch (i) {
      case 0: { const c = pick(rnd, [3, 4, 5, 6, 7, 8, 9].filter((v) => v !== a && v !== b)); return eqQ(rnd, level, `${a} + ${b} ${M} ${c} = ___`, [[a + b + c, `Take the ${c} away, do not add it.`], [a + b, `Then take away ${c}.`]], `${a} + ${b} = ${a + b}, then take away ${c}.`); }
      case 1: return extreme(rnd, level, "one", true, distinct4(rnd, () => mixExpr(rnd, 5, 18)));
      case 2: { const c = int(rnd, 2, 20 - n + k); return eqQ(rnd, level, `${n} ${M} ${k} + ${c} = ___`, [[n - k - c > 0 ? n - k - c : n - k + c + 1, `Add the ${c}, do not take it away.`], [n - k, `Then add ${c}.`]], `${n} ${M} ${k} = ${n - k}, then add ${c}.`); }
      case 3: return sameTwo(rnd, level, () => mixExpr(rnd, 6, 16));
      case 4: { for (;;) { const x = chainExpr(rnd, "mix", 4); if (ev(x) >= 3) return eqQ(rnd, level, `${x} = ___`, [], "Work from left to right."); } }
      default: { const c = int(rnd, 2, 9); return numQ(level, `What number is ${c} more than ${n} ${M} ${k}?`, n - k + c, [[n - k, `${n - k} is ${n} ${M} ${k}. Then add ${c}.`], [n - k - c > 0 ? n - k - c : n + c, `${c} more means add ${c}, not take it away.`], [n + c, `First ${n} ${M} ${k}, then ${c} more.`], [n - k + c + 1, `Work it out again: ${n - k} + ${c} = ${n - k + c}.`]], `${n - k + c}. ${n} ${M} ${k} = ${n - k}, and ${n - k} + ${c} = ${n - k + c}.`, { shuffle: true }, 40); }
    }
  }),
  trueMix: (rnd: Rnd): Question[] => six((i, level) => {
    if (i === 3) { for (;;) { const [n, k] = nk(rnd, i), r = n - k, p = int(rnd, Math.ceil(r / 2), r - 1), q = r - p; if (p === q) continue; const ops = [["−", "+"], ["+", "+"], ["−", "−"], ["+", "−"]] as const, say = ([o1, o2]: readonly string[]) => `${n} ${o1 === "−" ? M : "+"} ${k} = ${p} ${o2 === "−" ? M : "+"} ${q}`;
      const all = ops.map(say), right = all[0]; if (all.slice(1).some(holds)) continue; return textQ(level, "Which equation uses the right signs?", right, all.slice(1).map((o) => [o, `It is false: ${sides(o)}`]), `${right}. ${checked(right)}`); } }
    return [() => trueChain(rnd, level, "mix", 3, false), () => trueChain(rnd, level, "mix", 2, true), () => trueChain(rnd, level, "mix", 3, false, true), () => null, () => trueChain(rnd, level, "mix", 4, false), () => trueChain(rnd, level, "mix", 3, true, true)][i]()!;
  }),
  balance: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = pp(rnd, i), [c, d] = parts(rnd, 2, 2, 6, [a + b - 9, a + b - 2]); return eqQ(rnd, level, `${a} + ${b} = ___ + ${c} + ${d}`, [[a + b, `${a + b} is the left side; ${c} and ${d} are already on the right.`]], `${a} + ${b} = ${a + b}, and ${c} + ${d} = ${c + d}.`); }
      case 1: { const [n, k] = nk(rnd, i), r = n - k, d = int(rnd, 2, 4), c = int(rnd, 2, 6), x = r - c + d; if (x < 1) return eqQ(rnd, level, `${n} ${M} ${k} = ___ + ${r - 1} ${M} 1`.replace(" + 0 ", " + "), [], `${n} ${M} ${k} = ${r}.`); return eqQ(rnd, level, `${n} ${M} ${k} = ___ + ${c} ${M} ${d}`, [[r, `${r} is the left side; the right side also adds ${c} and takes ${d}.`]], `${n} ${M} ${k} = ${r}.`); }
      case 2: { const t = parts(rnd, 3, 2, 5, [8, 12]), k = int(rnd, 3, 8); return eqQ(rnd, level, `___ ${M} ${k} = ${E(...t)}`, [[total(t) - k, "Add back the number taken away."]], `The right side makes ${total(t)}; ${total(t)} + ${k} = ${total(t) + k}.`); }
      case 3: { const [a, b] = pp(rnd, i), c = int(rnd, 3, 8), v = a + b - c; return eqQ(rnd, level, `${a} + ${b} ${M} ${c} = 20 ${M} ___`, [[v, `${v} is the left side; find what takes 20 down to it.`]], `The left side makes ${v}; 20 ${M} ${20 - v} = ${v}.`); }
      case 4: { const t = parts(rnd, 3, 2, 6, [12, 17]), [n, k] = nk(rnd, i), v = n - k; return eqQ(rnd, level, `${n} ${M} ${k} + ___ = ${E(...t)}`, [[total(t), `${total(t)} is the right side; ${n} ${M} ${k} is already on the left.`]], `${n} ${M} ${k} = ${v}, and the right side makes ${total(t)}.`); }
      default: { const a = int(rnd, 5, 9), b = int(rnd, 2, 5), n = int(rnd, 16, 20), c = int(rnd, 2, 5), d = int(rnd, 2, 5), v = n - c - d, x = v - a + b; if (x < 1) return eqQ(rnd, level, `___ + ${b} ${M} ${a} = ${n} ${M} ${c} ${M} ${d}`, [], `The right side makes ${v}.`); return eqQ(rnd, level, `___ + ${a} ${M} ${b} = ${n} ${M} ${c} ${M} ${d}`, [[v, `${v} is the right side; the left side still adds ${a} and takes ${b}.`]], `The right side makes ${v}.`); }
    }
  }),
  addWords: (rnd: Rnd): Question[] => six((i, level) => storyEq(rnd, level, (["addTo", "change", "start", "moreBig", "three", "inAll"] as Kind[])[i], i)),
  subWords: (rnd: Rnd): Question[] => six((i, level) => storyEq(rnd, level, (["takeFrom", "fell", "startTake", "fewer", "moreSmall", "giveTwo"] as Kind[])[i], i)),
  solveWords: (rnd: Rnd): Question[] => six((i, level) => storyNum(rnd, level, (["moreBig", "startTake", "twoAdd", "redBlue", "inAll", "bag"] as Kind[])[i], i, false)),
  modelWords: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return storyNum(rnd, level, "change", i, true);
      case 1: return barPick(rnd, level, "together", i);
      case 2: return storyNum(rnd, level, "fewer", i, true);
      case 3: { const [a, b] = pp(rnd, i); return barEq(rnd, level, a, b, pick(rnd, [0, 1])); }
      case 4: return barPick(rnd, level, "moreSmall", i);
      default: return storyNum(rnd, level, "moreBig", i, true);
    }
  }),
  matchWords: (rnd: Rnd): Question[] => six((i, level) => storyEq(rnd, level, ([pick(rnd, ["together", "takeFrom"]), "fell", pick(rnd, ["start", "apart"]), "redBlue", "twoAdd", pick(rnd, ["giveTwo", "bag"])] as Kind[])[i], i, "Which equation matches the story?")),
  waysMix: (rnd: Rnd): Question[] => six((i, level) => {
    const n = by(rnd, i, [[8, 12], [10, 15], [12, 17]]);
    switch (i) {
      case 0: return wayMix(rnd, level, n, false, false);
      case 1: return sameTwo(rnd, level, () => mixExpr(rnd, 6, 14));
      case 2: return wayMix(rnd, level, n, true, false);
      case 3: { const x = addExpr(rnd, 11, 16), v = ev(x), y = rnd() < 0.5 ? `20 ${M} ${20 - v}` : `20 ${M} ${20 - v + pick(rnd, [1, -1])}`; return argue(rnd, level, x, y); }
      case 4: { let x = chainExpr(rnd, "mix", 3); while (ev(x) > 17 || ev(x) < 3) x = chainExpr(rnd, "mix", 3); const v = ev(x); for (;;) { const y = mixExpr(rnd, v - 1, v + 1); if (y !== x) return argue(rnd, level, x, y); } }
      default: return wayMix(rnd, level, n, true, true);
    }
  }),
  pics20: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const ns = parts(rnd, 3, 2, 7, [12, 15]); return modelEq(rnd, level, "Which equation describes the picture?", ns, rowsPic(things(rnd, 3), ns), false); }
      case 1: { const [a, b] = pp(rnd, i), [t, u] = things(rnd, 2), s = a + b; return argueBoth(rnd, level, { kind: "sum", a: many(a, t), b: many(b, u) }, [a, b, s], [`${a} + ${b} = ${s}`, `${b} + ${a} = ${s}`, `${s} = ${a} + ${b}`], [`${a} + ${b} = ${s + 1}`, `${a} + ${b + 1} = ${s + 1}`, `${a} + ${s} = ${a + s}`]); }
      case 2: { const ns = parts(rnd, 2, 3, 8, [10, 14]); return morePic(rnd, level, things(rnd, 2), ns, int(rnd, 2, 20 - total(ns))); }
      case 3: { const [a, b] = pp(rnd, i), ts = things(rnd, 2); return notMatch(rnd, level, a, b, rowsPic(ts, [a, b])); }
      case 4: { const ns = parts(rnd, 4, 2, 7, [16, 20]); return modelEq(rnd, level, "Which equation describes the picture?", ns, rowsPic(things(rnd, 4), ns), false); }
      default: { const ns = parts(rnd, 3, 2, 6, [11, 15]); return morePic(rnd, level, things(rnd, 3), ns, int(rnd, 2, 20 - total(ns))); }
    }
  }),
  pics18: (rnd: Rnd): Question[] => six((i, level) => {
    const n = by(rnd, i, [[11, 13], [13, 16], [15, 18]]), k = int(rnd, 3, n - 3);
    switch (i) {
      case 0: { const [a, b] = parts(rnd, 2, 3, 9, [11, 13], true); return twoSub(rnd, level, a, b); }
      case 1: return awayNot(rnd, level, n, k);
      case 2: return awayTwo(rnd, level, n, k, int(rnd, 2, Math.max(2, n - k - 1)), false);
      case 3: { let j = int(rnd, 2, Math.min(k, 5, n - k - 1)); if (j === k) j = j > 2 ? j - 1 : j + 1; return awayTwo(rnd, level, n, k, j, true); }
      case 4: { const r = n - k; return argueBoth(rnd, level, { kind: "away", t: pick(rnd, PICT), n, k }, [n, k, r], [`${n} ${M} ${k} = ${r}`, `${n} ${M} ${r} = ${k}`, `${r} + ${k} = ${n}`], [`${n} ${M} ${k} = ${r + 1}`, `${n} ${M} ${k + 1} = ${r - 1}`, `${n} + ${k} = ${n + k}`]); }
      default: { const [a, b] = parts(rnd, 2, 4, 9, [14, 18], true); return twoSub(rnd, level, a, b); }
    }
  }),
};

// ==== Topic 2: Work with Equal Groups. Grade 1 Topic 16 already finds even and odd numbers to 100 (in pairs, by a double,
// by the ones digit, on a number line, just before or after) and writes the addition sentence of an array's rows or
// columns, its total and the number in each row. Grade 2 goes further (Common Core 2.OA.C.3, 2.OA.C.4, with reasoning):
// two kinds of shapes, equations for a picture's number as a double, claims to judge, sums that must come out even or
// odd and the rules behind them, jumps counted, the second or third even or odd number, place-value clues; arrays chosen
// from their addition, read both ways, with an error to explain, rows hidden under a card, a row added, two arrays
// compared, and stories with two steps ====
const par = (n: number) => (n % 2 ? "odd" : "even");
type Par = "even" | "odd";
const other = (p: Par): Par => (p === "even" ? "odd" : "even");
const SHAPES: Thing[] = ["circle", "square", "triangle", "star", "heart"];
const ARRT: Thing[] = ["star", "heart", "coin", "mooncake", "circle", "square", "triangle", "dot"];
const prs = (k: number) => `${k} ${k === 1 ? "pair" : "pairs"}`;
/** "7 pairs and none left over, so 14 is even" / "6 pairs and 1 left over, so 13 is odd". */
const paired = (n: number) => (n % 2 ? `${prs((n - 1) / 2)} and 1 left over, so ${n} is odd` : `${prs(n / 2)} and none left over, so ${n} is even`);
/** Why a number is even or odd by its ones digit. */
const onesWhy = (n: number) => `${n} is ${par(n)}: its ones digit, ${n % 10}, is ${par(n % 10)}`;
const why = (n: number) => (n > 20 ? onesWhy(n) : `${n} is ${par(n)}: ${paired(n).replace(/, so .*/, "")}`);
/** "7 + 7" or "7 + 7 + 1": a number as a double, or a double and 1 more. */
const dbl2 = (n: number) => `${Math.floor(n / 2)} + ${Math.floor(n / 2)}${n % 2 ? " + 1" : ""}`;
/** Things scattered on a card. */
const scat = (rnd: Rnd, ts: Thing[]): CountPic => ({ kind: "group", rows: [shuffled(rnd, ts)], bg: "card", scatter: int(rnd, 1, 9999) });
const pairsPic = (t: Thing, n: number): CountPic => ({ kind: "pairs", t, n });
/** A number from lo to hi of the kind `p`. */
const ofPar = (rnd: Rnd, p: Par, lo: number, hi: number) => { for (;;) { const x = int(rnd, lo, hi); if (par(x) === p) return x; } };
const pk = (rnd: Rnd): Par => pick(rnd, ["even", "odd"] as Par[]);

// ---- 2-1: shapes ----
/** "How many triangles are there, and is that number even or odd?" (scattered). */
function countPar(rnd: Rnd, level: Level, t: Thing, n: number): Question {
  const pl = nm(t, 2), o = (x: number) => `${x}, ${par(x)}`;
  const wrong = [[`${n}, ${par(n + 1)}`, `${n} is not ${par(n + 1)}: ${paired(n)}.`], ...shuffled(rnd, [n + 1, n - 1, n + 2].map((x) => [o(x), `Count again: there are ${n} ${pl}, not ${x}.`]))];
  return textQ(level, `How many ${pl} are there, and is that number even or odd?`, o(n), wrong, `${o(n)}. ${paired(n)}.`, { pic: scat(rnd, many(n, t)) });
}
/** "Can the stars be put in pairs with none left over?" */
function canPair(rnd: Rnd, level: Level, t: Thing, n: number, pic: CountPic): Question {
  const pl = nm(t, 2), o = (x: number) => (x % 2 ? `No: ${prs((x - 1) / 2)} and 1 left over` : `Yes: ${prs(x / 2)}`);
  const wrong = shuffled(rnd, [n - 1, n + 1, n - 2, n + 2]).map((x) => [o(x), `That would be ${x} ${pl}. Count again: there are ${n}.`]);
  return textQ(level, `Can the ${pl} be put in pairs with none left over?`, o(n), wrong, `${o(n)}. There are ${n} ${pl}: ${paired(n)}.`, { pic });
}
/** "Which equation shows how many stars there are as a double, or a double and 1 more?" */
function picDouble(rnd: Rnd, level: Level, t: Thing, n: number, pic: CountPic): Question {
  const pl = nm(t, 2), h = Math.floor(n / 2), e = (x: number) => `${dbl2(x)} = ${x}`;
  return textQ(level, `Which equation shows how many ${pl} there are as a double, or a double and 1 more?`, e(n), [
    ...(n % 2 ? [[`${h} + ${h + 1} = ${n}`, `${h} + ${h + 1} is true, but ${h} and ${h + 1} are not a double. ${n} = ${dbl2(n)}.`]] : [[`${h - 1} + ${h + 1} = ${n}`, `${h - 1} + ${h + 1} is true, but ${h - 1} and ${h + 1} are not a double. ${n} = ${dbl2(n)}.`]]),
    ...shuffled(rnd, [[e(n + 1), `That would be ${n + 1} ${pl}. Count again: there are ${n}.`], [e(n - 1), `That would be ${n - 1} ${pl}. Count again: there are ${n}.`], [`${dbl2(n)} = ${n + 1}`, `${dbl2(n)} = ${n}, not ${n + 1}.`]])],
  `${e(n)}. There are ${n} ${pl}: ${paired(n)}.`, { pic });
}
/** "Count each kind of shape. Which kind has an even number?" (two kinds scattered). */
function kindPar(rnd: Rnd, level: Level, want: Par, a: number, b: number): Question {
  const [t, u] = shuffled(rnd, SHAPES).slice(0, 2), A = `Only the ${nm(t, 2)}`, B = `Only the ${nm(u, 2)}`;
  const ok = [par(a) === want, par(b) === want], right = ok[0] && ok[1] ? "Both" : ok[0] ? A : ok[1] ? B : "Neither";
  const say = `There are ${a} ${nm(t, 2)}, ${par(a)}, and ${b} ${nm(u, 2)}, ${par(b)}`;
  return textQ(level, `Count each kind of shape. Which kind has an ${want} number?`, right, [A, B, "Both", "Neither"].map((x) => [x, `${say}.`]), `${right}. ${say}.`, { pic: scat(rnd, [...many(a, t), ...many(b, u)]) });
}
/** "How many shapes are there in all, and is that number even or odd?" (two kinds scattered). */
function allPar(rnd: Rnd, level: Level, a: number, b: number): Question {
  const [t, u] = shuffled(rnd, SHAPES).slice(0, 2), n = a + b, o = (x: number) => `${x}, ${par(x)}`, say = `${a} ${nm(t, 2)} and ${b} ${nm(u, 2)} make ${a} + ${b} = ${n}`;
  return textQ(level, "How many shapes are there in all, and is that number even or odd?", o(n), [[`${n}, ${par(n + 1)}`, `${say}: ${paired(n)}.`], ...shuffled(rnd, [[o(a), `That counts only the ${nm(t, 2)}. ${say}.`], [o(b), `That counts only the ${nm(u, 2)}. ${say}.`], [o(n + 1), `${say}, not ${n + 1}.`]])],
    `${o(n)}. ${say}: ${paired(n)}.`, { pic: scat(rnd, [...many(a, t), ...many(b, u)]) });
}

// ---- 2-1: numbers to 20 ----
/** "Which two numbers are both even?" (to 100 the wrong pairs look right by their tens digit). */
function bothPar(rnd: Rnd, level: Level, want: Par, lo: number, hi: number): Question {
  const big = hi > 20;
  const two = (p: Par, q: Par) => { for (;;) { const a = ofPar(rnd, p, lo, hi), b = ofPar(rnd, q, lo, hi); if (a !== b && (!big || Math.floor(a / 10) !== Math.floor(b / 10))) return a < b ? [a, b] : [b, a]; } };
  const s = (x: number[]) => `${x[0]} and ${x[1]}`, [a, b] = two(want, want);
  const bad = (x: number[]) => { const o = x.filter((v) => par(v) !== want); return o.length === 2 ? `Both are ${other(want)}: ${why(o[0])}, and ${o[1]} too.` : `${why(o[0])}.`; };
  const cands = [two(want, other(want)), two(other(want), want), two(other(want), other(want)), two(want, other(want)), two(other(want), want), two(other(want), other(want))].map((x) => [s(x), bad(x)]);
  return textQ(level, `Which two numbers are both ${want}?`, s([a, b]), cands, `${s([a, b])}. ${why(a)}, and ${b} is ${want} too.`);
}
/** Six or seven different numbers from lo to hi, at least two even and two odd, in order. */
function listOf(rnd: Rnd, k: number, lo: number, hi: number): number[] {
  for (;;) { const l = [...new Set(Array.from({ length: k }, () => int(rnd, lo, hi)))].sort((x, y) => x - y); const e = l.filter((x) => x % 2 === 0).length; if (l.length === k && e >= 2 && k - e >= 2) return l; }
}
/** "Pick all the even numbers from 23, 36, 41, 58, 64, 77. Which list is right?" */
function selectPar(rnd: Rnd, level: Level, want: Par, k: number, lo: number, hi: number): Question {
  const l = listOf(rnd, k, lo, hi), r = l.filter((x) => par(x) === want), not = l.filter((x) => par(x) !== want), s = (x: number[]) => [...x].sort((p, q) => p - q).join(", ");
  const tens = l.filter((x) => par(Math.floor(x / 10)) === want);
  const cands = shuffled(rnd, [...r.map((x) => [s(r.filter((y) => y !== x)), `${x} is ${want} too: ${why(x).replace(/^\d+ is \w+: /, "")}.`]), ...not.map((x) => [s([...r, x]), `${why(x)}.`])]);
  if (hi > 20 && tens.length) cands.unshift([s(tens), `This picks the numbers by their tens digit. Only the ones digit tells: ${s(r)} end in ${want} digits.`]);
  return textQ(level, `Pick all the ${want} numbers from ${l.join(", ")}. Which list is right?`, s(r), cands, `${s(r)}. ${hi > 20 ? `Their ones digits are ${want}.` : `Each is ${want}; the others have ${want === "even" ? "1 left over in pairs" : "none left over in pairs"}.`}`);
}
/** "Which number is even and greater than 12?" */
function parAnd(rnd: Rnd, level: Level, want: Par, more: boolean, k: number): Question {
  const side = (x: number) => (more ? x > k : x < k), w = more ? "greater" : "less";
  const pickIn = (p: Par, inside: boolean) => { for (;;) { const x = int(rnd, Math.max(1, k - 6), Math.min(20, k + 6)); if (x !== k && par(x) === p && side(x) === inside) return x; } };
  const r = pickIn(want, true);
  const cands = [[pickIn(other(want), true), (x: number) => `${x} is ${w} than ${k}, but it is ${other(want)}.`], [pickIn(want, false), (x: number) => `${x} is ${want}, but it is not ${w} than ${k}.`], [pickIn(other(want), false), (x: number) => `${x} is ${other(want)}, and it is not ${w} than ${k}.`]] as [number, (x: number) => string][];
  for (let j = 0; j < 4; j++) cands.push([pickIn(other(want), j % 2 === 0), (x) => `${why(x)}.`]);
  return numQ(level, `Which number is ${want} and ${w} than ${k}?`, r, cands.map(([x, f]) => [x, f(x)]), `${r}. It is ${want}, and it is ${w} than ${k}.`);
}
/** "Mei says 15 is even. Is Mei right?" (answers: a verdict and the number as a double, or a double and 1 more). */
function claimPar(rnd: Rnd, level: Level, n: number): Question {
  const who = pick(rnd, NAMES), said = pk(rnd), ok = said === par(n), v = (b: boolean) => (b ? "Yes" : "No"), h = Math.floor(n / 2), plus = n % 2 ? " + 1" : "";
  const e = `${n} = ${dbl2(n)}`;
  return textQ(level, `${who} says ${n} is ${said}. Is ${who} right?`, `${v(ok)}: ${e}`, shuffled(rnd, [
    [`${v(!ok)}: ${e}`, `${e} shows that ${n} is ${par(n)}, so ${who} is ${ok ? "right" : "wrong"}.`],
    [`${v(ok)}: ${n} = ${h + 1} + ${h + 1}${plus}`, `${h + 1} + ${h + 1}${plus} = ${n + 2}, not ${n}.`],
    [`${v(!ok)}: ${n} = ${h - 1} + ${h - 1}${plus}`, `${h - 1} + ${h - 1}${plus} = ${n - 2}, not ${n}.`],
  ]), `${v(ok)}: ${e}. ${n} is ${par(n)}, so ${who} is ${ok ? "right" : "wrong"}.`);
}
/** "I am an even number between 13 and 17. I am not 14. What number am I?" */
function riddle(rnd: Rnd, level: Level, want: Par, a: number): Question {
  if (par(a) === want) a++;
  const b = a + 4, [x, r] = shuffled(rnd, [a + 1, a + 3]), out = pick(rnd, [a, b]);
  return numQ(level, `I am an ${want} number between ${a} and ${b}. I am not ${x}. What number am I?`, r, shuffled(rnd, [[x, `It says: I am not ${x}.`], [a + 2, `${a + 2} is between them, but it is ${other(want)}.`], [out, `${out} is not between ${a} and ${b}, and it is ${other(want)}.`]]), `${r}. Between ${a} and ${b} the ${want} numbers are ${a + 1} and ${a + 3}, and it is not ${x}.`);
}
/** "How many odd numbers are between 6 and 17?" (the two ends left out). */
function countBetween(rnd: Rnd, level: Level, want: Par, a: number, b: number): Question {
  const l = Array.from({ length: b - a - 1 }, (_, j) => a + 1 + j).filter((x) => par(x) === want), c = l.length, ends = [a, b].filter((x) => par(x) === want);
  return numQ(level, `How many ${want} numbers are between ${a} and ${b}?`, c, shuffled(rnd, [
    ...(ends.length ? [[c + ends.length, `Between leaves out ${ends.join(" and ")}: they are ${l.join(", ")}.`]] : []),
    [c + 1, `Too many: they are ${l.join(", ")}.`], [c - 1, `One is missing: they are ${l.join(", ")}.`], [b - a - 1, `That counts every number between ${a} and ${b}. Count only the ${want} ones.`], [c + 2, `Too many: they are ${l.join(", ")}.`]]),
  `${c}. They are ${l.join(", ")}.`);
}

// ---- 2-1: equal numbers, sums that are even or odd ----
/** "Which sum of two equal numbers makes 14?" */
function equalSum(rnd: Rnd, level: Level, n: number): Question {
  const h = n / 2;
  return textQ(level, `Which sum of two equal numbers makes ${n}?`, `${h} + ${h}`, [[`${h - 1} + ${h + 1}`, `${h - 1} + ${h + 1} makes ${n}, but ${h - 1} and ${h + 1} are not equal.`], ...shuffled(rnd, [
    [`${h + 1} + ${h + 1}`, `${h + 1} + ${h + 1} = ${n + 2}, not ${n}.`], [`${h - 1} + ${h - 1}`, `${h - 1} + ${h - 1} = ${n - 2}, not ${n}.`], [`${n} + ${n}`, `${n} + ${n} = ${2 * n}: that doubles ${n}.`]])], `${h} + ${h}. ${h} + ${h} = ${n}: ${n} is even.`);
}
const BEADS = ["beads", "shells", "buttons", "stickers", "cubes"];
/** "Mei puts 12 shells in two equal rows. How many shells are in each row?" */
function twoRows(rnd: Rnd, level: Level, n: number): Question {
  const who = pick(rnd, NAMES), w = pick(rnd, BEADS), h = n / 2;
  return numQ(level, `${who} puts ${n} ${w} in two equal rows. How many ${w} are in each row?`, h, shuffled(rnd, [h - 1, h + 1, h - 2, h + 2]).map((x) => [x, `Two rows of ${x} make ${x} + ${x} = ${2 * x}, not ${n}.`]), `${h}. ${h} + ${h} = ${n}.`);
}
/** "Kai has 7 red beads and 9 blue beads. Kai puts all of them in two equal rows. How many beads are in each row?" */
function twoColours(rnd: Rnd, level: Level, a: number, b: number): Question {
  const who = pick(rnd, NAMES), w = pick(rnd, BEADS), n = a + b, h = n / 2;
  return numQ(level, `${who} has ${a} red ${w} and ${b} blue ${w}. ${who} puts all of them in two equal rows. How many ${w} are in each row?`, h, shuffled(rnd, [
    [n, `${n} is all of them: ${a} + ${b} = ${n}. Two equal rows: ${h} + ${h}.`], [h + 1, `Two rows of ${h + 1} make ${2 * h + 2}, not ${n}.`], [h - 1, `Two rows of ${h - 1} make ${2 * h - 2}, not ${n}.`], [a, `${a} is only the red ${w}. In all ${a} + ${b} = ${n}: ${h} + ${h}.`]]), `${h}. ${a} + ${b} = ${n}, and ${n} = ${h} + ${h}.`);
}
/** "Which shows that 15 is odd: a double and 1 more?" */
function doublePlus1(rnd: Rnd, level: Level, n: number): Question {
  const h = (n - 1) / 2;
  return textQ(level, `Which shows that ${n} is odd: a double and 1 more?`, `${h} + ${h} + 1`, shuffled(rnd, [
    [`${h} + ${h}`, `${h} + ${h} = ${n - 1}: that is the double without 1 more.`], [`${h + 1} + ${h + 1} + 1`, `${h + 1} + ${h + 1} + 1 = ${n + 2}, not ${n}.`], [`${h - 1} + ${h - 1} + 1`, `${h - 1} + ${h - 1} + 1 = ${n - 2}, not ${n}.`]]), `${h} + ${h} + 1. ${h} + ${h} = ${n - 1}, and 1 more makes ${n}.`);
}
/** "7 + ___ makes an even number. Which number can go in the blank?" (one option does). */
function blankPar(rnd: Rnd, level: Level, a: number, want: Par): Question {
  const ok = shuffled(rnd, [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => par(a + x) === want && x !== a)), no = shuffled(rnd, [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => par(a + x) !== want && x !== a));
  return numQ(level, `${a} + ___ makes an ${want} number. Which number can go in the blank?`, ok[0], no.map((x) => [x, `${a} + ${x} = ${a + x}, which is ${par(a + x)}.`]), `${ok[0]}. ${a} + ${ok[0]} = ${a + ok[0]}, which is ${want}: ${par(a)} and ${par(ok[0])} make ${want}.`, {}, 9);
}
const RULES: [string, number, string][] = [["two odd numbers", 2, "3 + 5 = 8"], ["two even numbers", 0, "4 + 6 = 10"], ["an odd number and an even number", 1, "3 + 4 = 7"], ["three odd numbers", 3, "1 + 3 + 5 = 9"]];
/** "Kai adds two odd numbers. Is the sum even or odd?" (`odds`: how many of the numbers are odd). */
function ruleQ(rnd: Rnd, level: Level, j: number): Question {
  const who = pick(rnd, NAMES), [what, odds, egs] = RULES[j], r = `Always ${odds % 2 ? "odd" : "even"}`, why_ = odds % 2 ? "one number is left over after the odd numbers pair up their extra ones" : odds ? "the 1 left over of each odd number make a pair" : "every number makes pairs with none left over";
  return textQ(level, `${who} adds ${what}. Is the sum even or odd?`, r, ["Always even", "Always odd", "Sometimes even and sometimes odd", "Even only when the numbers are equal"].map((x) => [x, `It is always the same: ${egs}. ${cap(why_)}.`]), `${r}: ${why_}. For example ${egs}.`);
}

// ---- 2-1, also: jumps of 2 on a number line ----
/** "The jumps of 2 start at 0. Where does the last jump land, and is that number even or odd?" (or go back). */
function jumps2(rnd: Rnd, level: Level, start: number, k: number, back = false): Question {
  const d = back ? -2 : 2, e = start + d * k, o = (x: number) => `${x}, ${par(x)}`;
  return textQ(level, `The jumps of 2 ${back ? "go back" : "start at"} ${back ? "from " : ""}${start}. Where does the last jump land, and is that number even or odd?`, o(e), [[`${e}, ${par(e + 1)}`, `Jumps of 2 from an ${par(start)} number land on ${par(start)} numbers: ${e} is ${par(e)}.`], ...shuffled(rnd, [
    [o(e - d), `That is one jump short: there are ${k} jumps of 2.`], [o(start + (back ? -k : k)), `Each jump is 2, not 1: ${k} jumps of 2 from ${start} land on ${e}.`]])], `${o(e)}. ${Array.from({ length: k + 1 }, (_, j) => start + d * j).join(", ")}: ${par(start)} numbers all the way.`, { pic: open(start, many(k, d)) });
}
/** "Jumps of 2 go from 5 to 15. How many jumps are there?" */
function jumpCount(rnd: Rnd, level: Level, a: number, k: number): Question {
  const b = a + 2 * k, l = Array.from({ length: k + 1 }, (_, j) => a + 2 * j).join(", ");
  return numQ(level, `Jumps of 2 go from ${a} to ${b}. How many jumps are there?`, k, shuffled(rnd, [[2 * k, `${b} − ${a} = ${2 * k} is how far it is; each jump is 2: ${l}.`], [k + 1, `That counts the numbers ${l}, with the start. Count the jumps between them.`], [k - 1, `One jump is missing: ${l}.`], [k + 2, `Too many: ${l}.`]]), `${k}. ${l}: ${k} jumps of 2.`);
}
/** "Start at 16 and jump back 2 at a time. Which number will you land on?" */
function landOn(rnd: Rnd, level: Level, s: number, back: boolean, j: number): Question {
  const r = back ? s - 2 * j : s + 2 * j, way = back ? " back" : "";
  const cands = shuffled(rnd, [r - 1, r + 1, r - 3, r + 3, r + 5, r - 5]).filter((x) => (back ? x >= 0 && x < s : x > s && x <= 20)).map((x) => [x, `${x} is ${par(x)}: jumps of 2 from ${s} land only on ${par(s)} numbers.`]);
  return numQ(level, `Start at ${s} and jump${way} 2 at a time. Which number will you land on?`, r, cands, `${r}. ${Array.from({ length: j + 1 }, (_, k) => (back ? s - 2 * k : s + 2 * k)).join(", ")}: jumps of 2 land on ${par(s)} numbers.`);
}

// ---- 2-2: to 100 ----
/** "Which digit makes 5___ an even number?" */
function digitPar(rnd: Rnd, level: Level, want: Par, t: number): Question {
  const r = pick(rnd, want === "even" ? [0, 2, 4, 6, 8] : [1, 3, 5, 7, 9]), ds = shuffled(rnd, want === "even" ? [1, 3, 5, 7, 9] : [0, 2, 4, 6, 8]);
  return numQ(level, `Which digit makes ${t}___ an ${want} number?`, r, ds.map((d) => [d, `${t}${d} ends in ${d}, which is ${other(want)}: ${t}${d} is ${other(want)}.`]), `${r}. ${t}${r} ends in ${r}, so it is ${want}.`, {}, 9);
}
/** "Kai says 58 is odd because 5 is odd. Is Kai right?" (the tens digit never tells; the ones digit does). */
function claimTens(rnd: Rnd, level: Level): Question {
  const who = pick(rnd, NAMES), byOnes = rnd() < 0.5;
  let n: number; do n = int(rnd, 21, 98); while (par(Math.floor(n / 10)) === par(n));
  const t = Math.floor(n / 10), o = n % 10, d = byOnes ? o : t, said = par(d), ok = said === par(n), v = (b: boolean) => (b ? "Yes" : "No");
  const R = (b: boolean, x: number) => `${v(b)}: ${n} ends in ${x}, which is ${par(x)}`;
  return textQ(level, `${who} says ${n} is ${said} because ${d} is ${said}. Is ${who} right?`, R(ok, o), shuffled(rnd, [
    [R(!ok, o), `${n} ends in ${o}, so it is ${par(n)}: ${who} is ${ok ? "right" : "wrong"}.`], [R(!ok, t), `${n} ends in ${o}, not ${t}: ${t} is the tens digit.`], [R(ok, t), `${n} ends in ${o}, not ${t}: ${t} is the tens digit.`]]),
  `${R(ok, o)}. Only the ones digit tells: ${n} is ${par(n)}${byOnes ? "" : `, whatever its tens digit is`}.`);
}
/** "List with only even numbers" (three numbers past 40; a wrong list has one number 1 away). */
function onlyPar(rnd: Rnd, level: Level, want: Par, lo: number, hi: number): Question {
  let l: number[];
  do l = [ofPar(rnd, want, lo, hi), ofPar(rnd, want, lo, hi), ofPar(rnd, want, lo, hi)].sort((x, y) => x - y); while (new Set(l).size < 3);
  const cands = shuffled(rnd, [0, 1, 2].flatMap((j) => [1, -1].map((d) => { const y = l.map((v, k) => (k === j ? v + d : v)); return { y, x: y[j] }; })))
    .filter(({ y }) => new Set(y).size === 3).map(({ y, x }) => [y.join(", "), `${why(x)}, so this list is not only ${want} numbers.`]);
  return textQ(level, `Which list has only ${want} numbers?`, l.join(", "), cands, `${l.join(", ")}. Their ones digits, ${l.map((v) => v % 10).join(", ")}, are all ${want}.`);
}
/** "What is the greatest even number with 4 tens?" */
function extremeTens(rnd: Rnd, level: Level, want: Par, t: number, greatest: boolean): Question {
  const lo = 10 * t, hi = lo + 9, r = greatest ? (par(hi) === want ? hi : hi - 1) : par(lo) === want ? lo : lo + 1, w = greatest ? "greatest" : "least";
  const end = greatest ? (r === hi ? hi - 1 : hi) : r === lo ? lo + 1 : lo, far = greatest ? (par(lo) === want ? lo : lo + 1) : par(hi) === want ? hi : hi - 1, next = greatest ? hi + 1 : lo - 1;
  return numQ(level, `What is the ${w} ${want} number with ${t} tens?`, r, shuffled(rnd, [[end, `${end} has ${t} tens, but it is ${other(want)}.`], [far, `${far} is ${want} with ${t} tens, but it is the ${greatest ? "least" : "greatest"} one.`], [next, `${next} has ${Math.floor(next / 10)} tens, not ${t}.`], [greatest ? r - 2 : r + 2, `${greatest ? r - 2 : r + 2} is ${want}, but ${r} is ${greatest ? "greater" : "less"}.`]]),
    `${r}. The numbers with ${t} tens go from ${lo} to ${hi}; the ${w} ${want} one is ${r}.`);
}
/** "A number has 8 tens. Its ones digit is odd and less than 3. What is the number?" */
function onesRiddle(rnd: Rnd, level: Level): Question {
  const [want, w, k, d, near] = pick(rnd, [["odd", "less", 3, 1, 3], ["odd", "greater", 7, 9, 7], ["even", "less", 2, 0, 2], ["even", "greater", 6, 8, 6]] as [Par, string, number, number, number][]);
  let t: number; do t = int(rnd, 2, 9); while (t === d);
  const r = 10 * t + d, flip = d === 9 ? 8 : d === 0 ? 1 : d + 1, swap = 10 * d + t;
  return numQ(level, `A number has ${t} tens. Its ones digit is ${want} and ${w} than ${k}. What is the number?`, r, [[10 * t + flip, `Its ones digit, ${flip}, is ${other(want)}.`], [10 * t + near, `Its ones digit, ${near}, is not ${w} than ${k}.`], [swap, swap < 10 ? `${swap} has no tens; the number has ${t} tens.` : `${swap} has ${d} tens and ${t} ones: the tens and ones are swapped.`]], `${r}. ${t} tens, and the only ${want} digit ${w} than ${k} is ${d}.`);
}
/** "Which of these is an even number?" ("7 tens and 6 ones"; the wrong ones have a tens digit that looks right). */
function tensOnes(rnd: Rnd, level: Level, want: Par): Question {
  const tens = (p: Par) => ofPar(rnd, p, 2, 9), ones = (p: Par) => pick(rnd, p === "even" ? [0, 2, 4, 6, 8] : [1, 3, 5, 7, 9]);
  const s = (t: number, o: number) => `${t} tens and ${o} ${o === 1 ? "one" : "ones"}`, t = tens(other(want)), o = ones(want);
  const cands = Array.from({ length: 12 }, () => [tens(want), ones(other(want))]).map(([x, y]) => [s(x, y), `That is ${10 * x + y}: its ones digit, ${y}, is ${other(want)}.`]);
  return textQ(level, `Which of these is an ${want} number?`, s(t, o), cands, `${s(t, o)}. That is ${10 * t + o}: its ones digit, ${o}, is ${want}.`);
}
/** "How many of these numbers are even: 12, 37, 50, 68, 81, 94, 25?" */
function howManyPar(rnd: Rnd, level: Level, want: Par, k: number, lo: number, hi: number): Question {
  const l = shuffled(rnd, listOf(rnd, k, lo, hi)), r = l.filter((x) => par(x) === want), c = r.length;
  return numQ(level, `How many of these numbers are ${want}: ${l.join(", ")}?`, c, [[k - c, `That counts the ${other(want)} numbers. The ${want} ones are ${r.join(", ")}.`], [c + 1, `Too many: the ${want} ones are ${r.join(", ")}.`], [c - 1, `One is missing: the ${want} ones are ${r.join(", ")}.`], [c + 2, `Too many: the ${want} ones are ${r.join(", ")}.`], [k, `Not all of them: the ${want} ones are ${r.join(", ")}.`]], `${c}. The ${want} ones are ${r.join(", ")}.`);
}

// ---- 2-2, also: even or odd numbers before and after ----
const ORD = ["", "first", "second", "third", "fourth", "fifth", "sixth"];
/** "What is the third even number after 46?" (or before). */
function kthPar(rnd: Rnd, level: Level, want: Par, n: number, k: number, before: boolean): Question {
  const d = before ? -1 : 1, first = par(n + d) === want ? n + d : n + 2 * d, l = Array.from({ length: k + 1 }, (_, j) => first + 2 * d * j), r = l[k - 1], w = before ? "before" : "after";
  return numQ(level, `What is the ${ORD[k]} ${want} number ${w} ${n}?`, r, shuffled(rnd, [[l[k - 2], `That is the ${ORD[k - 1]}: ${l.slice(0, k).join(", ")}.`], [l[k], `That is the ${ORD[k + 1]}: ${l.slice(0, k).join(", ")}.`], [n + d * k, `That counts by 1s. The ${want} numbers ${w} ${n}: ${l.slice(0, k).join(", ")}.`], [r + d, `${r + d} is ${par(r + d)}: ${l.slice(0, k).join(", ")}.`]]),
    `${r}. The ${want} numbers ${w} ${n}: ${l.slice(0, k).join(", ")}.`);
}
/** "Which even numbers come just before and just after 57?" */
function aroundPar(rnd: Rnd, level: Level, want: Par, n: number): Question {
  const s = (a: number, b: number) => `${a} and ${b}`, same = par(n) === want, g = same ? 2 : 1, [a, b] = [n - g, n + g];
  const cands = shuffled(rnd, same
    ? [[s(n - 1, n + 1), `${n - 1} and ${n + 1} are ${other(want)}.`], [s(n - 4, n + 2), `${n - 2} comes just before ${n}, not ${n - 4}.`], [s(n - 2, n + 4), `${n + 2} comes just after ${n}, not ${n + 4}.`], [s(n, n + 2), `${n} is the number itself.`]]
    : [[s(n - 2, n + 2), `${n - 2} and ${n + 2} are ${other(want)}, like ${n}.`], [s(n - 3, n + 1), `${n - 1} comes just before ${n}, not ${n - 3}.`], [s(n - 1, n + 3), `${n + 1} comes just after ${n}, not ${n + 3}.`]]);
  return textQ(level, `Which ${want} numbers come just before and just after ${n}?`, s(a, b), cands, `${s(a, b)}. ${a}, ${n}, ${b}${same ? `: ${want} numbers are 2 apart` : ""}.`);
}
/** "Kai counts the odd numbers from 81: 81, 83 and so on. What is the fifth number Kai says?" */
function countSay(rnd: Rnd, level: Level, want: Par, s: number, k: number): Question {
  const who = pick(rnd, NAMES), r = s + 2 * (k - 1), l = Array.from({ length: k }, (_, j) => s + 2 * j);
  return numQ(level, `${who} counts the ${want} numbers from ${s}: ${s}, ${s + 2} and so on. What is the ${ORD[k]} number ${who} says?`, r, [[r - 2, `That is the ${ORD[k - 1]} number: ${l.join(", ")}.`], [r + 2, `That is one more: ${l.join(", ")}. The ${ORD[k]} is ${r}.`], [s + k - 1, `That counts by 1s. Count by 2s: ${l.join(", ")}.`], [r + 1, `${r + 1} is ${par(r + 1)}: ${l.join(", ")}.`]], `${r}. ${l.join(", ")}.`);
}

// ---- 2-3 to 2-5: arrays ----
const rep = (a: number, k: number) => many(k, a).join(" + ");
const arr = (t: Thing, rows: number, cols: number, cover = 0): CountPic => ({ kind: "array", t, rows, cols, ...(cover ? { cover } : {}) });
/** Rows and columns with rows from r0 to r1, columns from c0 to c1, rows × columns from t0 to t1 (`diff`: not square). */
function dims(rnd: Rnd, [r0, r1]: [number, number], [c0, c1]: [number, number], [t0, t1]: [number, number], diff = false): [number, number] {
  for (;;) { const r = int(rnd, r0, r1), c = int(rnd, c0, c1); if (r * c >= t0 && r * c <= t1 && (!diff || r !== c)) return [r, c]; }
}
const rowsEq = (r: number, c: number) => `${rep(c, r)} = ${r * c}`, colsEq = (r: number, c: number) => `${rep(r, c)} = ${r * c}`;
const rowsOfS = (x: number, y: number) => `${x} rows of ${y}`;
/** "How many rows are there, and how many are in each row?" */
function rowsOf(rnd: Rnd, level: Level, r: number, c: number): Question {
  const o = rowsOfS;
  const cands = shuffled(rnd, [[o(c, r), `There are ${r} rows going across, with ${c} in each row.`], [o(r + 1, c), `Count the rows again: there are ${r}.`], [o(r, c + 1), `Count one row again: it has ${c}.`], [o(r - 1, c), `Count the rows again: there are ${r}.`], [o(r, c - 1), `Count one row again: it has ${c}.`]]).filter(([x]) => !/^1 rows|of 1$/.test(x));
  return textQ(level, "How many rows are there, and how many are in each row?", o(r, c), cands, `${o(r, c)}. Each row goes across and has ${c}.`, { pic: arr(pick(rnd, ARRT), r, c) });
}
/** "Each row is one number. Which array shows 4 + 4?" (or each column; picture answers, never the same array turned,
 * which shows it the other way). */
function whichArr(rnd: Rnd, level: Level, r: number, c: number, cols = false): Question {
  const t = pick(rnd, ARRT), o = rowsOfS, pics: Record<string, CountPic> = { [o(r, c)]: arr(t, r, c) }, show = (x: number, y: number) => (cols ? rep(x, y) : rep(y, x)), by = cols ? "column" : "row";
  const wrong = [...shuffled(rnd, [[r, c + 1], [r, c - 1], [r + 1, c], [r - 1, c]]), ...shuffled(rnd, [[r + 1, c + 1], [r - 1, c - 1], [r + 1, c - 1], [r - 1, c + 1]])]
    .filter(([x, y]) => x >= 2 && y >= 2 && x <= 5 && y <= 5 && !(x === c && y === r)).slice(0, 3)
    .map(([x, y]) => { pics[o(x, y)] = arr(t, x, y); return [o(x, y), `Its ${by}s show ${show(x, y)}, not ${show(r, c)}.`]; });
  return textQ(level, `Each ${by} is one number. Which array shows ${show(r, c)}?`, o(r, c), wrong, `${o(r, c)}. ${cols ? `${c} columns with ${r} in each` : `${r} rows with ${c} in each`}: ${show(r, c)}.`, { optionPics: pics });
}
/** "Kai says the array shows 4 + 3. What did Kai do wrong?" */
const ERRS = ["Kai added the rows and the number in a row", "Kai left out a row", "Kai added one row too many", "Kai counted one too many in each row"];
const errClaim = (j: number, r: number, c: number) => [`${c} + ${r}`, r > 2 ? rep(c, r - 1) : "", rep(c, r + 1), rep(c + 1, r)][j];
function errArr(rnd: Rnd, level: Level, r: number, c: number): Question {
  const who = pick(rnd, NAMES), claims = [0, 1, 2, 3].map((j) => errClaim(j, r, c)), ok = [0, 1, 2, 3].filter((j) => claims[j] && claims.indexOf(claims[j]) === claims.lastIndexOf(claims[j]) && claims[j] !== rep(c, r) && claims[j] !== rep(r, c));
  const j = pick(rnd, ok), E = ERRS.map((e) => e.replace("Kai", who));
  return textQ(level, `${who} says the array shows ${claims[j]}. What did ${who} do wrong?`, E[j], E.filter((_, k) => k !== j).map((e) => [e, `The array has ${rowsOfS(r, c)}: ${rep(c, r)}. ${claims[j]} ${j === 0 ? "adds the rows to the number in a row" : j === 1 ? `has ${r - 1} rows` : j === 2 ? `has ${r + 1} rows` : `has ${c + 1} in each row`}.`]),
    `${E[j]}. The array has ${rowsOfS(r, c)}: ${rep(c, r)} = ${r * c}.`, { pic: arr(pick(rnd, ARRT), r, c) });
}
/** "Each row has the same number. A card covers 2 rows. How many stars are there in all?" (or the addition sentence). */
function coverArr(rnd: Rnd, level: Level, r: number, c: number, h: number, sentence: boolean): Question {
  const t = pick(rnd, ARRT), pl = nm(t, 2), n = r * c, pre = `Each row has the same number. A card covers ${h} ${h === 1 ? "row" : "rows"}.`, pic = arr(t, r, c, h), seen = r - h;
  if (!sentence) return numQ(level, `${pre} How many ${pl} are there in all?`, n, shuffled(rnd, [[seen * c, `That counts only the rows you can see: ${h} more ${h === 1 ? "is" : "are"} under the card.`], [n + c, `There are ${seen} + ${h} = ${r} rows, not ${r + 1}.`], [n - 1, `${rep(c, r)} = ${n}, not ${n - 1}.`], [n + 1, `${rep(c, r)} = ${n}, not ${n + 1}.`]]), `${n}. ${seen} rows + ${h} under the card = ${r} rows of ${c}: ${rep(c, r)} = ${n}.`, { pic });
  return textQ(level, `${pre} Which addition sentence shows how many ${pl} there are in all?`, rowsEq(r, c), shuffled(rnd, [[rowsEq(seen, c), `That adds only the rows you can see: ${h} more ${h === 1 ? "is" : "are"} under the card.`], [rowsEq(r + 1, c), `There are ${seen} + ${h} = ${r} rows, not ${r + 1}.`], [`${rep(c, r)} = ${n + 1}`, `${rep(c, r)} = ${n}, not ${n + 1}.`], [`${rep(c, seen)} + ${h} = ${seen * c + h}`, `${h} more ${h === 1 ? "row" : "rows"}, not ${h} more ${pl}: add ${c} for each row.`]]),
    `${rowsEq(r, c)}. ${seen} rows + ${h} under the card = ${r} rows of ${c}.`, { pic });
}
/** "Then 1 more row is added. Which addition sentence shows how many stars there are now?" */
function addRow(rnd: Rnd, level: Level, r: number, c: number): Question {
  const t = pick(rnd, ARRT), pl = nm(t, 2);
  return textQ(level, `Then 1 more row is added to the array. Which addition sentence shows how many ${pl} there are now?`, rowsEq(r + 1, c), shuffled(rnd, [[rowsEq(r, c), "That is before the new row came."], [`${rep(c, r)} + 1 = ${r * c + 1}`, `1 more row, not 1 more ${nm(t, 1)}: the new row has ${c}.`], [rowsEq(r, c + 1), `That adds 1 to each row. The new row is one more ${c}.`], [rowsEq(r + 2, c), `That is 2 more rows. Only 1 came: ${r + 1} rows.`]]),
    `${rowsEq(r + 1, c)}. ${r} rows and 1 more make ${r + 1} rows of ${c}.`, { pic: arr(t, r, c) });
}
/** "Mei has 3 rows of 4 stickers. Kai has 2 rows of 5 stickers. Who has more stickers, and how many more?" (more rows or
 * longer rows is not always more). */
function compareArr(rnd: Rnd, level: Level, [r0, r1]: [number, number], [c0, c1]: [number, number], max: number): Question {
  const [A, B] = shuffled(rnd, NAMES).slice(0, 2), w = pick(rnd, BEADS);
  for (;;) {
    const r = int(rnd, r0, r1), c = int(rnd, c0, c1), s = int(rnd, r0, r1), d = int(rnd, c0, c1), n = r * c, m = s * d;
    if (n === m || n > max || m > max || ((r - s) * (n - m) >= 0 && (c - d) * (n - m) >= 0)) continue;
    const [win, lose] = n > m ? [A, B] : [B, A], g = Math.abs(n - m), say = `${A} has ${rep(c, r)} = ${n}, ${B} has ${rep(d, s)} = ${m}`;
    return textQ(level, `${A} has ${rowsOfS(r, c)} ${w}. ${B} has ${rowsOfS(s, d)} ${w}. Who has more ${w}, and how many more?`, `${win}, ${g} more`, shuffled(rnd, [
      [`${lose}, ${g} more`, `${say}. More rows or longer rows is not always more.`], [`${win}, ${g + 1} more`, `${say}: ${Math.max(n, m)} − ${Math.min(n, m)} = ${g}.`], ...(g > 1 ? [[`${win}, ${g - 1} more`, `${say}: ${Math.max(n, m)} − ${Math.min(n, m)} = ${g}.`]] : []), ["They have the same", `${say}: not the same.`]]),
    `${win}, ${g} more. ${say}, and ${Math.max(n, m)} − ${Math.min(n, m)} = ${g}.`);
  }
}
/** "Add the rows of the array. 4 + 4 + ___ = 12" (a missing row), or "___ = 3 + 3 + 3" (the total first). */
function blankArr(rnd: Rnd, level: Level, r: number, c: number, first: boolean): Question {
  const n = r * c, pic = arr(pick(rnd, ARRT), r, c);
  if (first) return eqQ(rnd, level, `___ = ${rep(c, r)}`, [[n - c, "That leaves out a row."], [r + c, "That adds the rows to the number in a row."]], `${r} rows of ${c}.`, "Add the rows of the array.", { pic });
  return eqQ(rnd, level, `${rep(c, r - 1)} + ___ = ${n}`, [[n, "That is the total, not one row."], [r, "That is the number of rows, not the number in a row."]], `Each row has ${c}.`, "Add the rows of the array.", { pic });
}
/** "Which addition sentence does NOT match the array?" (rows and columns both match; the array is not square). */
function notArr(rnd: Rnd, level: Level, r: number, c: number): Question {
  const n = r * c, ok = shuffled(rnd, [[rowsEq(r, c), "It matches: it adds the rows."], [colsEq(r, c), "It matches: it adds the columns."], [`${n} = ${rep(c, r)}`, "It matches: it adds the rows, with the total first."], [`${n} = ${rep(r, c)}`, "It matches: it adds the columns, with the total first."]]);
  const [right, why_] = pick(rnd, [[`${c} + ${r} = ${c + r}`, "It adds the number of rows and the number in a row, not the things in the array."], [`${rep(c, r + 1)} = ${c * (r + 1)}`, `It adds ${r + 1} rows, but the array has ${r}.`], [`${rep(r, c + 1)} = ${r * (c + 1)}`, `It adds ${c + 1} columns, but the array has ${c}.`]]);
  return textQ(level, "Which addition sentence does NOT match the array?", right, ok, `${right}. ${why_}`, { pic: arr(pick(rnd, ARRT), r, c) });
}
/** "Kai writes 4 + 3 = 7 for the array. Which addition sentence is right?" (the columns' sentence is never an answer). */
function fixSent(rnd: Rnd, level: Level, r: number, c: number): Question {
  const who = pick(rnd, NAMES), n = r * c, bad = shuffled(rnd, [[`${c} + ${r} = ${c + r}`, "adds the number of rows and the number in a row"], [`${rep(c, r)} = ${n + 1}`, "is not true"], [rowsEq(r + 1, c), `adds ${r + 1} rows`]]), [kai, how] = bad[0];
  return textQ(level, `${who} writes ${kai} for the array. Which addition sentence is right?`, rowsEq(r, c), [[kai, `That is ${who}'s sentence: it ${how}.`], ...bad.slice(1).map(([o, h]) => [o, `It ${h}. The array has ${rowsOfS(r, c)}.`]), [rowsEq(r, c + 1), `Each row has ${c}, not ${c + 1}.`]],
    `${rowsEq(r, c)}. The array has ${rowsOfS(r, c)}.`, { pic: arr(pick(rnd, ARRT), r, c) });
}
/** "Add the rows: 3 + 3 = 6. Which addition sentence adds the columns?" (or the other way). */
function otherWay(rnd: Rnd, level: Level, r: number, c: number, fromCols: boolean): Question {
  const given = fromCols ? colsEq(r, c) : rowsEq(r, c), right = fromCols ? rowsEq(r, c) : colsEq(r, c), [a, k] = fromCols ? [c, r] : [r, c], by = fromCols ? "row" : "column";
  const cands = shuffled(rnd, [[given, `That adds the ${fromCols ? "columns" : "rows"} again. Add the ${by}s: ${right}.`], [`${rep(a, k + 1)} = ${a * (k + 1)}`, `That is one ${by} too many: there are ${k} ${by}s.`], ...(k > 2 ? [[`${rep(a, k - 1)} = ${a * (k - 1)}`, `That is one ${by} too few: there are ${k} ${by}s.`]] : []), [`${rep(a, k)} = ${r * c + 1}`, `${rep(a, k)} = ${r * c}, not ${r * c + 1}.`]]);
  return textQ(level, `Add the ${fromCols ? "columns" : "rows"}: ${given}. Which addition sentence adds the ${by}s?`, right, cands, `${right}. ${k} ${by}s of ${a}: the same total, ${r * c}.`, { pic: arr(pick(rnd, ARRT), r, c) });
}
/** "Which two addition sentences both match the array?" */
function twoWays(rnd: Rnd, level: Level, r: number, c: number): Question {
  const n = r * c, R = rowsEq(r, c), K = colsEq(r, c), s = (x: string, y: string) => `${x} and ${y}`;
  const cands = shuffled(rnd, [[s(R, `${rep(r, c + 1)} = ${r * (c + 1)}`), `The second one adds ${c + 1} columns, but there are ${c}.`], [s(`${rep(c, r + 1)} = ${c * (r + 1)}`, K), `The first one adds ${r + 1} rows, but there are ${r}.`], [s(R, `${c} + ${r} = ${c + r}`), "The second one adds the number of rows and the number in a row."], [s(`${rep(c, r)} = ${n + 1}`, K), `The first one is not true: ${rep(c, r)} = ${n}.`]]);
  return textQ(level, "Which two addition sentences both match the array?", s(R, K), cands, `${s(R, K)}. The rows and the columns give the same total, ${n}.`, { pic: arr(pick(rnd, ARRT), r, c) });
}
/** "Which array has rows that make 4 + 4 and columns that make 2 + 2 + 2 + 2?" (picture answers). */
function bothArr(rnd: Rnd, level: Level, r: number, c: number): Question {
  const t = pick(rnd, ARRT), o = rowsOfS, pics: Record<string, CountPic> = { [o(r, c)]: arr(t, r, c) };
  const wrong = [[c, r], ...shuffled(rnd, [[r, c + 1], [r, c - 1], [r + 1, c], [r - 1, c]])].filter(([x, y]) => x >= 2 && y >= 2 && x <= 5 && y <= 5 && !(x === r && y === c)).slice(0, 3)
    .map(([x, y]) => { pics[o(x, y)] = arr(t, x, y); return [o(x, y), `Its rows make ${rep(y, x)} and its columns make ${rep(x, y)}.`]; });
  return textQ(level, `Which array has rows that make ${rep(c, r)} and columns that make ${rep(r, c)}?`, o(r, c), wrong, `${o(r, c)}. ${r} rows of ${c}, and ${c} columns of ${r}.`, { optionPics: pics });
}
/** "An array has 3 rows of 4. Which addition sentence adds its columns?" */
function colsNoPic(rnd: Rnd, level: Level, r: number, c: number): Question {
  return textQ(level, `An array has ${r} rows of ${c}. Which addition sentence adds its columns?`, colsEq(r, c), shuffled(rnd, [[rowsEq(r, c), "That adds the rows. Each column has one thing from each row."], [`${rep(r, r)} = ${r * r}`, `There are ${c} columns, one for each thing in a row, not ${r}.`], [`${rep(c, c)} = ${c * c}`, `Each column has ${r}, one from each row, not ${c}.`], [`${rep(r, c)} = ${r * c + 1}`, `${rep(r, c)} = ${r * c}, not ${r * c + 1}.`]]), `${colsEq(r, c)}. ${c} columns, each with one thing from each of the ${r} rows.`);
}
/** "An array has 5 rows and 20 stars in all. Which addition sentence adds its rows?" */
function rowsFromTotal(rnd: Rnd, level: Level, r: number, c: number): Question {
  const t = pick(rnd, ARRT), n = r * c;
  return textQ(level, `An array has ${r} rows and ${n} ${nm(t, 2)} in all. Which addition sentence adds its rows?`, rowsEq(r, c), shuffled(rnd, [[colsEq(r, c), `That adds the columns: it has ${c} numbers, but there are ${r} rows.`], [`${rep(c, r - 1)} = ${c * (r - 1)}`, `That adds ${r - 1} rows, and ${c * (r - 1)} is not ${n}.`], [`${rep(c + 1, r)} = ${(c + 1) * r}`, `That makes ${(c + 1) * r}, not ${n}: each row has ${c}.`], [`${rep(r, r)} = ${r * r}`, `That makes ${r * r}, not ${n}: each row has ${c}.`]].filter(([x]) => x !== rowsEq(r, c))), `${rowsEq(r, c)}. ${r} rows of ${c} make ${n}.`);
}

// ---- 2-4: stories with arrays ----
const ROWS_OF = ["chairs", "flower pots", "desks", "cupcakes", "lanterns", "kites", "apples"];
/** "Mei puts chairs in 4 rows. Each row has 5 chairs. How many chairs are there in all?" */
function storyTotal(rnd: Rnd, level: Level, r: number, c: number): Question {
  const who = pick(rnd, NAMES), w = pick(rnd, ROWS_OF), n = r * c;
  return numQ(level, `${who} puts ${w} in ${r} rows. Each row has ${c} ${w}. How many ${w} are there in all?`, n, shuffled(rnd, [[r + c, `That adds the number of rows and the number in a row. Add ${r} rows of ${c}: ${rep(c, r)}.`], [n - c, `That leaves out a row: ${rep(c, r)} = ${n}.`], [n + c, `That adds a row too many: ${rep(c, r)} = ${n}.`], [n + 1, `${rep(c, r)} = ${n}, not ${n + 1}.`]]), `${n}. ${rep(c, r)} = ${n}.`);
}
/** "Kai puts 20 chairs in rows of 5. How many rows does Kai make?" */
function rowsStory(rnd: Rnd, level: Level, r: number, c: number): Question {
  const who = pick(rnd, NAMES), w = pick(rnd, ROWS_OF), n = r * c;
  return numQ(level, `${who} puts ${n} ${w} in rows of ${c}. How many rows does ${who} make?`, r, [...(c !== r ? [[c, `${c} is the number in each row. ${rep(c, r)} = ${n}: ${r} rows.`]] : []), ...shuffled(rnd, [r + 1, r - 1, r + 2, r - 2, r + 3]).filter((x) => x >= 2).map((x) => [x, `${x} rows of ${c} make ${rep(c, x)} = ${x * c}, not ${n}.`])], `${r}. ${rep(c, r)} = ${n}.`);
}
/** "There are 4 rows of 5 chairs. Mei takes away 3 chairs. How many chairs are left?" (or brings more). */
function changeStory(rnd: Rnd, level: Level, r: number, c: number, k: number, more: boolean): Question {
  const who = pick(rnd, NAMES), w = pick(rnd, ROWS_OF), n = r * c, m = more ? n + k : n - k, sign = more ? "+" : M;
  return numQ(level, `There are ${r} rows of ${c} ${w}. ${who} ${more ? "brings" : "takes away"} ${k} ${more ? "more " : ""}${w}. How many ${w} are ${more ? "there now" : "left"}?`, m, shuffled(rnd, [
    [n, `${n} were in the rows. Then ${k} ${more ? "more came" : "were taken"}: ${n} ${sign} ${k} = ${m}.`], [more ? n - k : n + k, `${more ? "More came: add" : "Some were taken: take away"} ${k}. ${n} ${sign} ${k} = ${m}.`], [r + c + (more ? k : -k), `${r} rows of ${c} is ${rep(c, r)} = ${n}, not ${r} + ${c}.`], [m + 1, `${n} ${sign} ${k} = ${m}, not ${m + 1}.`], [m - 1, `${n} ${sign} ${k} = ${m}, not ${m - 1}.`]]),
  `${m}. ${rep(c, r)} = ${n}, and ${n} ${sign} ${k} = ${m}.`);
}
/** "Mei has 2 rows of 5 stickers and 3 rows of 4 stickers. How many stickers does Mei have in all?" */
function twoArrStory(rnd: Rnd, level: Level, [r, c]: [number, number], [s, d]: [number, number]): Question {
  const who = pick(rnd, NAMES), w = pick(rnd, BEADS), n = r * c, m = s * d, t = n + m;
  return numQ(level, `${who} has ${rowsOfS(r, c)} ${w} and ${rowsOfS(s, d)} ${w}. How many ${w} does ${who} have in all?`, t, shuffled(rnd, [[n, `That is only the ${rowsOfS(r, c)}. Add the ${rowsOfS(s, d)}: ${m} more.`], [m, `That is only the ${rowsOfS(s, d)}. Add the ${rowsOfS(r, c)}: ${n} more.`], [r + c + s + d, "That adds the rows and the numbers in a row. Add each array first."], [t + 1, `${n} + ${m} = ${t}, not ${t + 1}.`], [t - 1, `${n} + ${m} = ${t}, not ${t - 1}.`]]),
    `${t}. ${rep(c, r)} = ${n}, ${rep(d, s)} = ${m}, and ${n} + ${m} = ${t}.`);
}
/** "There are 3 rows of 4 chairs and 2 more chairs. Which addition sentence shows how many chairs there are?" */
function storySent(rnd: Rnd, level: Level, r: number, c: number, k: number): Question {
  const w = pick(rnd, ROWS_OF), n = r * c, t = n + k;
  return textQ(level, `There are ${rowsOfS(r, c)} ${w} and ${k} more ${w}. Which addition sentence shows how many ${w} there are?`, `${rep(c, r)} + ${k} = ${t}`, shuffled(rnd, [[rowsEq(r, c), `That leaves out the ${k} more.`], [`${rep(c, r + 1)} = ${c * (r + 1)}`, `The ${k} more are not a row of ${c}: add ${k}.`], [`${r} + ${c} + ${k} = ${r + c + k}`, `That adds the number of rows and the number in a row. ${rowsOfS(r, c)} is ${rep(c, r)}.`], [`${rep(c, r)} + ${k} = ${t + 1}`, `${rep(c, r)} + ${k} = ${t}, not ${t + 1}.`]]),
    `${rep(c, r)} + ${k} = ${t}. ${rowsOfS(r, c)} and ${k} more.`);
}

const T2 = {
  shapesPar: (rnd: Rnd): Question[] => six((i, level) => {
    const t = pick(rnd, SHAPES);
    switch (i) {
      case 0: { const n = int(rnd, 8, 13); return canPair(rnd, level, t, n, pairsPic(t, n)); }
      case 1: { const n = int(rnd, 8, 13); return picDouble(rnd, level, t, n, pairsPic(t, n)); }
      case 2: return countPar(rnd, level, t, int(rnd, 11, 16));
      case 3: { const n = int(rnd, 11, 16); return picDouble(rnd, level, t, n, scat(rnd, many(n, t))); }
      case 4: { const a = int(rnd, 5, 11), b = int(rnd, 5, Math.min(11, 20 - a)); return kindPar(rnd, level, pk(rnd), a, b); }
      default: { const a = int(rnd, 5, 11), b = int(rnd, 5, Math.min(11, 20 - a)); return allPar(rnd, level, a, b); }
    }
  }),
  numbersPar: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return bothPar(rnd, level, pk(rnd), 2, 20);
      case 1: return selectPar(rnd, level, pk(rnd), 6, 1, 20);
      case 2: return parAnd(rnd, level, pk(rnd), rnd() < 0.5, int(rnd, 9, 14));
      case 3: return claimPar(rnd, level, int(rnd, 11, 19));
      case 4: return riddle(rnd, level, pk(rnd), int(rnd, 8, 15));
      default: { const a = int(rnd, 2, 9); return countBetween(rnd, level, pk(rnd), a, a + int(rnd, 8, 11)); }
    }
  }),
  sumsPar: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return equalSum(rnd, level, 2 * int(rnd, 4, 7));
      case 1: return twoRows(rnd, level, 2 * int(rnd, 3, 6));
      case 2: return doublePlus1(rnd, level, 2 * int(rnd, 5, 8) + 1);
      case 3: return blankPar(rnd, level, int(rnd, 3, 9), pk(rnd));
      case 4: { for (;;) { const a = int(rnd, 5, 11), b = int(rnd, 5, 11); if (a !== b && (a + b) % 2 === 0 && a + b <= 20) return twoColours(rnd, level, a, b); } }
      default: return ruleQ(rnd, level, int(rnd, 0, 3));
    }
  }),
  linePar: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return jumps2(rnd, level, int(rnd, 0, 4), int(rnd, 3, 4));
      case 1: return jumps2(rnd, level, int(rnd, 13, 20), int(rnd, 3, 4), true);
      case 2: return jumpCount(rnd, level, int(rnd, 0, 6), int(rnd, 3, 5));
      case 3: return landOn(rnd, level, int(rnd, 14, 20), true, int(rnd, 2, 4));
      case 4: return landOn(rnd, level, int(rnd, 1, 7), false, int(rnd, 4, 6));
      default: return jumpCount(rnd, level, int(rnd, 1, 5), int(rnd, 6, 7));
    }
  }),
  par100: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return digitPar(rnd, level, pk(rnd), int(rnd, 2, 9));
      case 1: return claimTens(rnd, level);
      case 2: return onlyPar(rnd, level, pk(rnd), 40, 99);
      case 3: return extremeTens(rnd, level, pk(rnd), int(rnd, 2, 8), rnd() < 0.5);
      case 4: return onesRiddle(rnd, level);
      default: return tensOnes(rnd, level, pk(rnd));
    }
  }),
  select100: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return bothPar(rnd, level, "even", 21, 69);
      case 1: return bothPar(rnd, level, "odd", 21, 69);
      case 2: return selectPar(rnd, level, "even", 6, 20, 79);
      case 3: return selectPar(rnd, level, "odd", 6, 20, 79);
      case 4: return howManyPar(rnd, level, pk(rnd), 7, 10, 99);
      default: return selectPar(rnd, level, pk(rnd), 7, 40, 100);
    }
  }),
  beforeAfter: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return kthPar(rnd, level, pk(rnd), int(rnd, 10, 45), 2, false);
      case 1: return kthPar(rnd, level, pk(rnd), int(rnd, 15, 50), 2, true);
      case 2: return kthPar(rnd, level, pk(rnd), 10 * int(rnd, 4, 8) + int(rnd, 5, 9), 3, false);
      case 3: return kthPar(rnd, level, pk(rnd), 10 * int(rnd, 5, 9) + int(rnd, 0, 3), 3, true);
      case 4: return aroundPar(rnd, level, pk(rnd), int(rnd, 50, 97));
      default: { const k = int(rnd, 4, 6), want = pk(rnd); return countSay(rnd, level, want, ofPar(rnd, want, 41, 100 - 2 * k), k); }
    }
  }),
  arrAdd10: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [r, c] = dims(rnd, [2, 3], [2, 4], [6, 10]); return whichArr(rnd, level, r, c); }
      case 1: { const [r, c] = dims(rnd, [2, 5], [2, 5], [6, 10]); return rowsOf(rnd, level, r, c); }
      case 2: { const [r, c] = dims(rnd, [2, 5], [2, 4], [6, 10]); return errArr(rnd, level, r, c); }
      case 3: { const [r, c] = dims(rnd, [2, 3], [2, 4], [6, 10]); return whichArr(rnd, level, r, c, true); }
      case 4: { const [r, c] = dims(rnd, [3, 5], [2, 3], [6, 10]); return coverArr(rnd, level, r, c, int(rnd, 1, r - 2), false); }
      default: return compareArr(rnd, level, [2, 5], [2, 5], 10);
    }
  }),
  arrSent10: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [r, c] = dims(rnd, [2, 3], [2, 4], [6, 10], true); return blankArr(rnd, level, r, c, false); }
      case 1: { const [r, c] = dims(rnd, [2, 4], [2, 4], [6, 10]); return blankArr(rnd, level, r, c, true); }
      case 2: { const [r, c] = dims(rnd, [2, 5], [2, 5], [6, 10], true); return notArr(rnd, level, r, c); }
      case 3: { const [r, c] = dims(rnd, [2, 4], [2, 4], [6, 10]); return fixSent(rnd, level, r, c); }
      case 4: { const [r, c] = dims(rnd, [3, 5], [2, 3], [6, 10]); return coverArr(rnd, level, r, c, int(rnd, 1, r - 2), true); }
      default: { const [r, c] = dims(rnd, [2, 4], [2, 3], [6, 9]); return addRow(rnd, level, r, c); }
    }
  }),
  arrTwoWays: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return otherWay(rnd, level, 2, int(rnd, 3, 5), false);
      case 1: { const [r, c] = dims(rnd, [3, 4], [2, 3], [6, 10], true); return otherWay(rnd, level, r, c, true); }
      case 2: { const [r, c] = dims(rnd, [2, 4], [2, 4], [6, 12], true); return bothArr(rnd, level, r, c); }
      case 3: { const [r, c] = dims(rnd, [2, 3], [2, 5], [6, 10], true); return twoWays(rnd, level, r, c); }
      case 4: { const [r, c] = dims(rnd, [3, 4], [2, 4], [8, 12], true); return colsNoPic(rnd, level, r, c); }
      default: { const [r, c] = dims(rnd, [3, 4], [3, 5], [12, 15], true); return twoWays(rnd, level, r, c); }
    }
  }),
  arrAdd25: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [r, c] = dims(rnd, [2, 3], [3, 5], [9, 15]); return whichArr(rnd, level, r, c); }
      case 1: { const [r, c] = dims(rnd, [3, 4], [3, 5], [9, 20]); return rowsOf(rnd, level, r, c); }
      case 2: { const [r, c] = dims(rnd, [3, 5], [3, 5], [12, 25]); return errArr(rnd, level, r, c); }
      case 3: { const [r, c] = dims(rnd, [3, 4], [3, 4], [9, 16]); return whichArr(rnd, level, r, c, true); }
      case 4: { const [r, c] = dims(rnd, [4, 5], [3, 5], [12, 25]); return coverArr(rnd, level, r, c, int(rnd, 1, 2), false); }
      default: return compareArr(rnd, level, [2, 5], [3, 5], 25);
    }
  }),
  arrStories: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [r, c] = dims(rnd, [2, 3], [3, 5], [6, 15]); return storyTotal(rnd, level, r, c); }
      case 1: { const [r, c] = dims(rnd, [2, 3], [2, 5], [6, 15]); return rowsStory(rnd, level, r, c); }
      case 2: { const [r, c] = dims(rnd, [3, 4], [3, 5], [12, 20]); return changeStory(rnd, level, r, c, int(rnd, 2, 5), false); }
      case 3: return compareArr(rnd, level, [2, 5], [2, 5], 20);
      case 4: { const [r, c] = dims(rnd, [3, 5], [3, 5], [12, 20]); return changeStory(rnd, level, r, c, int(rnd, 2, 5), true); }
      default: return twoArrStory(rnd, level, dims(rnd, [2, 3], [3, 5], [6, 15]), dims(rnd, [2, 4], [2, 4], [4, 12]));
    }
  }),
  arrModel: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [r, c] = dims(rnd, [2, 3], [3, 5], [9, 15]); return fixSent(rnd, level, r, c); }
      case 1: { const [r, c] = dims(rnd, [3, 4], [3, 5], [12, 20], true); return blankArr(rnd, level, r, c, false); }
      case 2: { const [r, c] = dims(rnd, [3, 5], [3, 5], [12, 20], true); return notArr(rnd, level, r, c); }
      case 3: { const [r, c] = dims(rnd, [3, 4], [3, 5], [12, 20]); return storySent(rnd, level, r, c, int(rnd, 2, 4)); }
      case 4: { const [r, c] = dims(rnd, [4, 5], [3, 5], [12, 25], true); return twoWays(rnd, level, r, c); }
      default: { const [r, c] = dims(rnd, [4, 5], [3, 5], [15, 25], true); return rowsFromTotal(rnd, level, r, c); }
    }
  }),
};

// ==== Topic 3: Add Within 100 Using Strategies. Grade 1 Topics 9, 10 and 16 already find 1 and 10 more, add tens, move on
// the hundred chart, add with jumps of 10 and 1, make a ten with a one-digit number, break a two-digit number into tens and
// ones and solve one-step stories. Grade 2 goes further (Common Core 2.NBT.B.5, 2.NBT.B.6, 2.NBT.B.9, 2.OA.A.1): counting on
// by tens and ones read back as an addition, a part of the hundred chart with one number shown, patterns and their rules,
// mistakes named, open number lines with any jumps (through a ten, ahead to a ten and back), compensation, both numbers
// broken apart, ways to make a number, input/output tables, two-step stories, three one-digit numbers past 20, and
// addition sentences argued and fitted to stories and pictures ====
const dT = (n: number) => Math.floor(n / 10), dO = (n: number) => n % 10;
const tensW = (k: number) => `${k} ${k === 1 ? "ten" : "tens"}`, onesW = (k: number) => `${k} ${k === 1 ? "one" : "ones"}`;
/** The next ten after n. */
const up10 = (n: number) => 10 * dT(n) + 10;
/** Two different two-digit numbers (no tens), the sum in [s0, s1]; `carry`: the ones make a new ten (true), never (false)
 * or either. */
function two(rnd: Rnd, [s0, s1]: [number, number], carry?: boolean, lo = 12): [number, number] {
  for (;;) {
    const a = int(rnd, lo, 88), b = int(rnd, lo, 88), s = a + b;
    if (s < s0 || s > s1 || !dO(a) || !dO(b) || a === b) continue;
    if (carry !== undefined && (dO(a) + dO(b) >= 10) !== carry) continue;
    return [a, b];
  }
}
const jumpsW = (l: number[]) => l.map((k) => (k < 0 ? `${M}${-k}` : `+${k}`)).join(", ");
const stopsOf = (a: number, l: number[]) => l.reduce((s, k) => [...s, s[s.length - 1] + k], [a]);

// ---- 3-1: one more, ten more, on the hundred chart ----
/** "Start at 46 and count on: 56, 66, 67, 68. Which addition did you do?" */
function countOn3(rnd: Rnd, level: Level, a: number, t: number, o: number): Question {
  const l = [...Array.from({ length: t }, (_, j) => a + 10 * (j + 1)), ...Array.from({ length: o }, (_, j) => a + 10 * t + j + 1)], b = 10 * t + o, f = (x: number) => `${a} + ${x}`;
  const cands: [number, string][] = [[10 * o + t, `The jumps of 10 are the tens: ${tensW(t)} and ${onesW(o)} make ${b}, not ${10 * o + t}.`], [t + o, `From ${a} to ${l[0]} is 10 more, not 1 more: ${tensW(t)} and ${onesW(o)} make ${b}.`],
    [b + 10, `It counts on by 10 only ${t === 1 ? "once" : `${t} times`}: ${tensW(t)} and ${onesW(o)} make ${b}.`], [b + 1, `From ${a} to ${l[l.length - 1]} is ${tensW(t)} and ${onesW(o)}: ${b}, not ${b + 1}.`], [b + 2, `From ${a} to ${l[l.length - 1]} is ${tensW(t)} and ${onesW(o)}: ${b}, not ${b + 2}.`]];
  return textQ(level, `Start at ${a} and count on: ${l.join(", ")}. Which addition did you do?`, f(b), shuffled(rnd, cands.filter(([x]) => x !== b && x > 0)).map(([x, w]) => [f(x), w]), `${f(b)}. ${cap(tensW(t))} and ${onesW(o)} more: ${a} + ${b} = ${a + b}.`);
}
const MOVES: [string, number][] = [["1 more", 1], ["10 more", 10], ["1 less", -1], ["10 less", -10], ["11 more", 11]];
/** "Mei says 1 more than 59 is 69. What did Mei do?" */
function wrongMove(rnd: Rnd, level: Level, n: number, asked: 1 | 10): Question {
  const who = pick(rnd, NAMES), A = `${asked} more`, ops = MOVES.filter(([, d]) => d !== asked), [w, d] = pick(rnd, ops), claim = n + d;
  return textQ(level, `${who} says ${A} than ${n} is ${claim}. What did ${who} do?`, `${who} found ${w}, not ${A}`, ops.filter(([x]) => x !== w).map(([x, e]) => [`${who} found ${x}, not ${A}`, `${cap(x)} than ${n} is ${n + e}, not ${claim}.`]),
    `${who} found ${w}, not ${A}: ${w} than ${n} is ${claim}. ${cap(A)} than ${n} is ${n + asked}.`);
}
/** A part of the hundred chart (3 rows) with one number shown: "Which number goes in the box with the question mark?" */
function chartPiece(rnd: Rnd, level: Level, top: [number, number]): Question {
  for (;;) {
    const from = 10 * int(rnd, ...top) + 1, kr = int(rnd, 0, 2), ar = int(rnd, 0, 2), kc = int(rnd, 0, 9), ac = int(rnd, 0, 9), dr = ar - kr, dc = ac - kc;
    if (!dr || !dc || Math.abs(dc) > 4) continue;
    const k = from + 10 * kr + kc, n = from + 10 * ar + ac, hide = Array.from({ length: 30 }, (_, j) => from + j).filter((x) => x !== k && x !== n);
    const rows = `${Math.abs(dr)} ${Math.abs(dr) === 1 ? "row" : "rows"} ${dr > 0 ? "down" : "up"} (${10 * Math.abs(dr)} ${dr > 0 ? "more" : "less"})`, cols = `${Math.abs(dc)} ${Math.abs(dc) === 1 ? "box" : "boxes"} to the ${dc > 0 ? "right" : "left"} (${Math.abs(dc)} ${dc > 0 ? "more" : "less"})`;
    const why = (x: number) => `The box is ${rows} and ${cols} from ${k}: ${n}, not ${x}.`;
    return numQ(level, "Only one number is shown on this part of the hundred chart. Which number goes in the box with the question mark?", n,
      shuffled(rnd, [k + dr + 10 * dc, k + 10 * dr - dc, k - 10 * dr + dc, n + 10, n - 10, n + 1, n - 1]).map((x) => [x, why(x)]), `${n}. The box is ${rows} and ${cols} from ${k}: ${k}, ${k + 10 * dr}, ${n}.`,
      { pic: { kind: "chart", hide, mark: [k], to: from + 29, from, ask: n } }, 100);
  }
}
const RULE3: [number, string][] = [[11, "10 more and 1 more"], [12, "10 more and 2 more"], [21, "20 more and 1 more"], [9, "10 more and 1 less"], [10, "10 more"], [1, "1 more"], [22, "20 more and 2 more"]];
const ruleW = (d: number) => RULE3.find(([x]) => x === d)![1];
/** "What comes next? 27, 38, 49, 60, ___" */
function patNext(rnd: Rnd, level: Level, d: number): Question {
  const a = int(rnd, 12, 99 - 4 * d), l = [0, 1, 2, 3].map((j) => a + j * d), n = a + 4 * d, z = l[3];
  return numQ(level, `What comes next? ${l.join(", ")}, ___`, n, shuffled(rnd, [[z + 10, `${z} + 10 = ${z + 10}: the rule is ${ruleW(d)}.`], [z + 1, `${z} + 1 = ${z + 1}: the rule is ${ruleW(d)}.`], [n + 10, `${z} + ${d} = ${n}, not ${n + 10}.`], [n + 1, `${z} + ${d} = ${n}, not ${n + 1}.`], [n - 1, `${z} + ${d} = ${n}, not ${n - 1}.`]]),
    `${n}. Each number is ${ruleW(d)} than the one before: ${z} + ${d} = ${n}.`, {}, 100);
}
/** "Which rule makes the pattern 34, 45, 56, 67?" */
function patRule(rnd: Rnd, level: Level, d: number): Question {
  const a = int(rnd, 12, 99 - 3 * d), l = [0, 1, 2, 3].map((j) => a + j * d), r = (x: string) => `${cap(x)} each time`;
  return textQ(level, `Which rule makes the pattern ${l.join(", ")}?`, r(ruleW(d)), shuffled(rnd, RULE3.filter(([x]) => x !== d)).map(([x, w]) => [r(w), `${w}: ${l[0]} + ${x} = ${l[0] + x}, not ${l[1]}.`.replace(/^./, (c) => c.toUpperCase())]),
    `${r(ruleW(d))}. ${l[0]} + ${d} = ${l[1]}, ${l[1]} + ${d} = ${l[2]}, ${l[2]} + ${d} = ${l[3]}.`);
}
/** "___ + 10 + 10 + 1 = 79" */
function missStart(rnd: Rnd, level: Level, t: number, o: number, n: number): Question {
  const eq = `___ + ${[...Array(t).fill(10), ...Array(o).fill(1)].join(" + ")} = ${n}`, b = 10 * t + o;
  return eqQ(rnd, level, eq, [[n + b, "Adding goes past the number: count back from it."], [n - 10 * t, `That counts back only the tens; count back ${onesW(o)} too.`], [n - t - o, `The jumps of 10 are tens: count back ${tensW(t)} and ${onesW(o)}.`]], `${n} ${M} ${b} = ${n - b}:`, "", {}, 100);
}

// ---- 3-2: open number lines ----
/** "The open number line adds 46 + 27. Where does the last jump land?" */
function lineLand(rnd: Rnd, level: Level, a: number, b: number): Question {
  const t = dT(b), o = dO(b), s = a + b, carry = dO(a) + o >= 10;
  return numQ(level, `The open number line adds ${a} + ${b}. Where does the last jump land?`, s, shuffled(rnd, [
    ...(carry ? [[s - 10, `${dO(a)} + ${o} ones make a new ten: ${s}, not ${s - 10}.`]] : []), [a + 10 * t, `That is where the jump of ${10 * t} lands; then jump ${o} more.`], [a + t + o, `The first jump is ${tensW(t)}: +${10 * t}, not +${t}.`], [s + 10, `The jumps are +${10 * t} and +${o}: ${a + 10 * t}, then ${s}, not ${s + 10}.`], [s + 1, `${a + 10 * t} + ${o} = ${s}, not ${s + 1}.`], [s - 1, `${a + 10 * t} + ${o} = ${s}, not ${s - 1}.`]]),
    `${s}. ${a} + ${10 * t} = ${a + 10 * t}, then + ${o} = ${s}.`, { pic: open(a, [10 * t, o]) }, 100);
}
/** The jumps through the next ten: the tens, to the ten, the rest (the ones of a and b make more than 10). */
const viaTen = (a: number, b: number) => [10 * dT(b), 10 - dO(a), dO(b) - (10 - dO(a))];
/** "Which number was added to 46 on the open number line?" (the end shown). */
function lineAdded(rnd: Rnd, level: Level, a: number, b: number): Question {
  const st = viaTen(a, b), s = a + b;
  return numQ(level, `Which number was added to ${a} on the open number line?`, b, shuffled(rnd, [[st[0], `That is only the first jump; add all the jumps: ${E(...st)} = ${b}.`], [st[1] + st[2], `That leaves out the jump of ${st[0]}: ${E(...st)} = ${b}.`], [s, `${s} is where the line ends; what was added is the jumps: ${E(...st)} = ${b}.`], [b + 10, `${E(...st)} = ${b}, not ${b + 10}.`], [b - 1, `${E(...st)} = ${b}, not ${b - 1}.`]]),
    `${b}. The jumps are ${E(...st)} = ${b}: ${a} + ${b} = ${s}.`, { pic: open(a, st, { end: true }) }, 100);
}
/** "One stop on the open number line has no number. Which number goes there?" (the ten on the way). */
function lineHidden(rnd: Rnd, level: Level, a: number, b: number): Question {
  const st = viaTen(a, b), stops = stopsOf(a, st), n = stops[2];
  return numQ(level, "One stop on the open number line has no number. Which number goes there?", n, shuffled(rnd, [[n + 10, `${stops[1]} + ${st[1]} = ${n}, not ${n + 10}.`], [n - 10, `${stops[1]} + ${st[1]} = ${n}, not ${n - 10}.`], [n + 1, `${stops[1]} + ${st[1]} = ${n}, not ${n + 1}.`], [a + st[1], `First comes the jump of ${st[0]} to ${stops[1]}, then +${st[1]}.`], [n - 1, `${stops[1]} + ${st[1]} = ${n}, not ${n - 1}.`]]),
    `${n}. ${stops[1]} + ${st[1]} = ${n}, a ten; then ${n} + ${st[2]} = ${stops[3]}.`, { pic: open(a, st, { end: true, hide: [2] }) }, 100);
}
/** "The open number line adds 27 to 46. How big is the jump with the question mark?" */
function lineJump(rnd: Rnd, level: Level, a: number, b: number, via: boolean): Question {
  const st = via ? viaTen(a, b) : [10 * dT(b), dO(b)], j = int(rnd, 0, st.length - 1), k = st[j], others = st.filter((_, x) => x !== j), rest = total(others);
  return numQ(level, `The open number line adds ${b} to ${a}. How big is the jump with the question mark?`, k, shuffled(rnd, [[b, `${b} is all the jumps together; the others are ${E(...others)} = ${rest}.`], [k + 10, `${E(...others)} = ${rest}, and ${rest} + ${k + 10} is not ${b}.`], [k + 1, `${rest} + ${k + 1} = ${b + 1}, not ${b}.`], [Math.abs(k - 10), `${rest} + ${Math.abs(k - 10)} is not ${b}.`], [k + 2, `${rest} + ${k + 2} = ${b + 2}, not ${b}.`]] as [number, string][]).filter(([x]) => x !== k && x > 0),
    `${k}. All the jumps add ${b}: ${b} ${M} ${rest} = ${k}.`, { pic: open(a, st, { end: true, askStep: j }) }, 100);
}
/** "Tao adds 46 + 27 on an open number line with a jump of +30 and a jump of +7. Is one of the jumps wrong?" */
function lineWrong(rnd: Rnd, level: Level, a: number, b: number): Question {
  const who = pick(rnd, NAMES), T = 10 * dT(b), o = dO(b), kind = pick(rnd, ["tens", "ones", "none"] as const);
  const x = kind === "tens" ? pick(rnd, [T + 10, T - 10].filter((v) => v >= 10)) : T, y = kind === "ones" ? pick(rnd, [o + 1, o - 1, o + 2].filter((v) => v >= 1 && v <= 9)) : o;
  const F = (j: number, v: number) => `The +${j === 0 ? x : y}: it should be +${v}`, both = "Both jumps are right", s = a + b;
  const ans = kind === "tens" ? F(0, T) : kind === "ones" ? F(1, o) : both;
  const cands: [string, string][] = [
    [both, `${a} + ${x} + ${y} = ${a + x + y}, not ${s}: a jump is wrong.`],
    ...[x + 10, x - 10, x + 20].filter((v) => v >= 10 && v + y !== b).map((v): [string, string] => [F(0, v), `With +${v} the line ends at ${a + v + y}, not ${s}.`]),
    ...[y + 1, y - 1, y + 2, y - 2].filter((v) => v >= 1 && v <= 9 && x + v !== b).map((v): [string, string] => [F(1, v), `With +${v} the line ends at ${a + x + v}, not ${s}.`]),
  ];
  return textQ(level, `${who} adds ${a} + ${b} on an open number line with a jump of +${x} and a jump of +${y}. Is one of the jumps wrong?`, ans, shuffled(rnd, cands), `${ans}. ${b} is ${tensW(dT(b))} and ${onesW(o)}: jumps of +${T} and +${o} end at ${s}.`);
}
/** "Which jumps add 27 to 46 and stop on a ten on the way?" */
function whichVia(rnd: Rnd, level: Level, a: number, b: number): Question {
  const [t, u, r] = viaTen(a, b), J = (l: number[]) => jumpsW(l), right = J([t, u, r]);
  const cands: [string, string][] = shuffled(rnd, [
    [J([t, r, u]), `${a} + ${t} = ${a + t}, then + ${r} = ${a + t + r}: no stop is a ten.`], [J([t, u, r + 1]), `${E(t, u, r + 1)} = ${t + u + r + 1}, not ${b}.`], [J([t + 10, u, r]), `${E(t + 10, u, r)} = ${b + 10}, not ${b}.`],
    [J([t, u + 1, r - 1]), `${a + t} + ${u + 1} = ${a + t + u + 1}: not a ten.`], [J([t, u - 1, r + 1]), `${a + t} + ${u - 1} = ${a + t + u - 1}: not a ten.`],
  ]).filter(([o]) => !/\+0\b/.test(o) && o !== right) as [string, string][];
  return textQ(level, `Which jumps add ${b} to ${a} and stop on a ten on the way?`, right, cands, `${right}. ${a} + ${t} = ${a + t}, + ${u} = ${a + t + u}, a ten, + ${r} = ${a + b}.`);
}

// ---- 3-2, also: adding tens ----
/** "Sam says 36 + 40 = 40. What did Sam do wrong?" */
function errTens(rnd: Rnd, level: Level, a: number, k: number): Question {
  const who = pick(rnd, NAMES), E4: [string, number][] = [[`${who} added ${onesW(k)}, not ${tensW(k)}`, a + k], [`${who} added ${tensW(k - 1)}, not ${tensW(k)}`, a + 10 * (k - 1)], [`${who} added ${tensW(k + 1)}, not ${tensW(k)}`, a + 10 * (k + 1)], [`${who} left out the ${tensW(dT(a))} of ${a}`, 10 * k + dO(a)]];
  const [w, claim] = pick(rnd, E4), s = a + 10 * k;
  return textQ(level, `${who} says ${a} + ${10 * k} = ${claim}. What did ${who} do wrong?`, w, E4.filter(([x]) => x !== w).map(([x, v]) => [x, `That would give ${v}, not ${claim}.`]), `${w}. ${a} + ${10 * k} = ${s}: ${tensW(dT(a))} + ${tensW(k)} = ${tensW(dT(s))}, and the ${onesW(dO(a))} stay.`);
}
/** "Which addition has the same sum as 46 + 30?" (a ten moved from one number to the other). */
function sameSumT(rnd: Rnd, level: Level, a: number, k: number): Question {
  const s = a + 10 * k, j = pick(rnd, [1, 2].filter((x) => k - x >= 1 || a - 10 * x >= 11)), up = k - j >= 1 && (a + 10 * j <= 89) && (rnd() < 0.5 || a - 10 * j < 11);
  const right = up ? `${a + 10 * j} + ${10 * (k - j)}` : `${a - 10 * j} + ${10 * (k + j)}`;
  const w = [`${a + 10 * j} + ${10 * k}`, `${a - 10 * j} + ${10 * k}`, `${a} + ${10 * (k + j)}`, `${a + 10 * j} + ${10 * (k + j)}`, `${a} + ${10 * (k - j)}`, `${a + 1} + ${10 * k}`, `${a - 1} + ${10 * k}`].filter((o) => termsOf(o).every((x) => x >= 10) && ev(o) !== s && ev(o) <= 100);
  return textQ(level, `Which addition has the same sum as ${a} + ${10 * k}?`, right, shuffled(rnd, w).map((o) => [o, `${o} = ${ev(o)}, not ${s}.`]), `${right}. One number has ${tensW(j)} more and the other ${tensW(j)} fewer: both make ${s}.`);
}
const termsOf = (s: string) => s.split(" ").filter((_, i) => i % 2 === 0).map(Number);
/** "Ana has 43 marbles. Ana buys 3 bags of 10 marbles, then 2 more bags of 10. How many marbles does Ana have now?" */
function tensStory(rnd: Rnd, level: Level, a: number, k1: number, k2: number): Question {
  const N = pick(rnd, NAMES), O = pick(rnd, OBJ)[1], s = a + 10 * (k1 + k2), b = (k: number) => `${k} ${k === 1 ? "bag" : "bags"}`;
  return numQ(level, `${N} has ${a} ${O}. ${N} buys ${b(k1)} of 10 ${O}, then ${k2} more ${k2 === 1 ? "bag" : "bags"} of 10. How many ${O} does ${N} have now?`, s, shuffled(rnd, [
    [a + k1 + k2, `Each bag has 10: ${b(k1 + k2)} of 10 are ${10 * (k1 + k2)}, not ${k1 + k2}.`], [a + 10 * k1, `That is only the first ${b(k1)}; then ${10 * k2} more.`], [s + 10, `${b(k1 + k2)} of 10 are ${10 * (k1 + k2)}: ${s}, not ${s + 10}.`], [s - 10, `${b(k1 + k2)} of 10 are ${10 * (k1 + k2)}: ${s}, not ${s - 10}.`], [s + 1, `${a} + ${10 * (k1 + k2)} = ${s}, not ${s + 1}.`], [s - 1, `${a} + ${10 * (k1 + k2)} = ${s}, not ${s - 1}.`]]),
    `${s}. ${b(k1 + k2)} of 10 are ${tensW(k1 + k2)}: ${a} + ${10 * (k1 + k2)} = ${s}.`, {}, 100);
}

// ---- 3-3: break apart to add ----
/** "To add 47 + 8, Lea breaks apart 8 to make the next ten first. Which parts does Lea add, in order?" */
function whichBreak(rnd: Rnd, level: Level, a: number, k: number): Question {
  const who = pick(rnd, NAMES), u = 10 - dO(a), r = k - u, P = (x: number, y: number) => `${x}, then ${y}`;
  return textQ(level, `To add ${a} + ${k}, ${who} breaks apart ${k} to make the next ten first. Which parts does ${who} add, in order?`, P(u, r), shuffled(rnd, [
    [P(r, u), `${a} + ${r} = ${a + r}: that is not the next ten.`], [P(u + 1, r - 1), `${a} + ${u + 1} = ${a + u + 1}: that is past the next ten.`], [P(u - 1, r + 1), `${a} + ${u - 1} = ${a + u - 1}: that is not yet the next ten.`], [P(u, r + 1), `${u} and ${r + 1} make ${k + 1}, not ${k}.`]].filter(([o]) => !/\b0\b/.test(o) && o !== P(u, r))),
    `${P(u, r)}. ${a} + ${u} = ${up10(a)}, the next ten; then ${up10(a)} + ${r} = ${a + k}.`);
}
/** "The open number line adds 7 to 56 by making the next ten. How big is the jump with the question mark?" */
function lineTen(rnd: Rnd, level: Level, a: number, k: number): Question {
  const u = 10 - dO(a), r = k - u;
  return numQ(level, `The open number line adds ${k} to ${a} by making the next ten. How big is the jump with the question mark?`, r, shuffled(rnd, [[k, `${k} is both jumps together; the first is ${u}.`], [u, `The first jump is ${u}, to ${up10(a)}; the rest of ${k} is ${r}.`], [r + 1, `${u} + ${r + 1} = ${k + 1}, not ${k}.`], [r + 10, `The rest of ${k} is ${r}, not ${r + 10}.`]]),
    `${r}. ${a} + ${u} = ${up10(a)}, then ${r} more: ${u} + ${r} = ${k}.`, { pic: open(a, [u, r], { end: true, askStep: 1 }) }, 100);
}
/** "Which addition can you do by breaking apart 9 into 4 first, then 5, to make the next ten?" */
function revBreak(rnd: Rnd, level: Level, a: number, k: number): Question {
  const u = 10 - dO(a), f = (x: number) => `${x} + ${k}`;
  const w = shuffled(rnd, [a - 1, a + 1, a - 2, a + 2, a - 3, a + 3, a + 4, a - 4].filter((x) => dO(x) && dT(x) === dT(a) && 10 - dO(x) !== u && 10 - dO(x) < k));
  return textQ(level, `Which addition can you do by breaking apart ${k} into ${u} first, then ${k - u}, to make the next ten?`, f(a), w.map((x) => [f(x), `${x} needs ${10 - dO(x)} to make ${up10(x)}, not ${u}.`]), `${f(a)}. ${a} needs ${u} to make ${up10(a)}: ${a} + ${u} + ${k - u} = ${a + k}.`);
}
/** "Kai adds 48 + 6 as 48 + 3 + 3. That does not make the next ten. Which way does?" */
function fixBreak(rnd: Rnd, level: Level, a: number, k: number): Question {
  const who = pick(rnd, NAMES), u = 10 - dO(a), r = k - u, x = pick(rnd, [u + 1, u - 1, u + 2, u - 2].filter((v) => v >= 1 && v < k && v !== r)), f = (p: number, q: number) => `${a} + ${p} + ${q}`;
  return textQ(level, `${who} adds ${a} + ${k} as ${f(x, k - x)}. That does not make the next ten. Which way does?`, f(u, r), shuffled(rnd, [
    [f(x, k - x), `That is ${who}'s way: ${a} + ${x} = ${a + x}, not a ten.`], [f(r, u), `${a} + ${r} = ${a + r}: not a ten.`], [f(u, r + 1), `${u} + ${r + 1} = ${k + 1}, not ${k}.`], [f(u, r - 1), `${u} + ${r - 1} = ${k - 1}, not ${k}.`]].filter(([o]) => o !== f(u, r) && !/ \+ 0\b/.test(o))),
    `${f(u, r)}. ${a} + ${u} = ${up10(a)}, then + ${r} = ${a + k}.`);
}
/** "Mei adds 9 to a number in the 60s by breaking 9 into 3 and 6 to make the next ten. What is the sum?" */
function mystery(rnd: Rnd, level: Level, d: number, k: number, u: number): Question {
  const who = pick(rnd, NAMES), a = 10 * d + 10 - u, s = a + k;
  return numQ(level, `${who} adds ${k} to a number in the ${d}0s by breaking ${k} into ${u} and ${k - u} to make the next ten. What is the sum?`, s, shuffled(rnd, [
    [10 * d + 10, `That is the ten ${who} makes first; then ${k - u} more.`], [a, `${a} is the number; add ${k} to it.`], [10 * d + k, `The number is not ${10 * d}: it needs ${u} to make ${10 * d + 10}, so it is ${a}.`], [s + 10, `${10 * d + 10} + ${k - u} = ${s}, not ${s + 10}.`], [s - 1, `${10 * d + 10} + ${k - u} = ${s}, not ${s - 1}.`]]),
    `${s}. The number needs ${u} to make ${10 * d + 10}, so it is ${a}; ${10 * d + 10} + ${k - u} = ${s}.`, {}, 100);
}
/** "To add 46 + 37, Tao adds 30 first, then 7. Which number does Tao have after adding 30?" */
function afterTens(rnd: Rnd, level: Level, a: number, b: number): Question {
  const who = pick(rnd, NAMES), T = 10 * dT(b), n = a + T;
  return numQ(level, `To add ${a} + ${b}, ${who} adds ${T} first, then ${dO(b)}. Which number does ${who} have after adding ${T}?`, n, shuffled(rnd, [
    [a + dT(b), `${T} is ${tensW(dT(b))}, not ${onesW(dT(b))}.`], [a + b, `That is after adding ${dO(b)} too.`], [a + dO(b), `First comes the ${T}, then the ${dO(b)}.`], [n + 10, `${a} + ${T} = ${n}, not ${n + 10}.`], [n - 10, `${a} + ${T} = ${n}, not ${n - 10}.`]]),
    `${n}. ${a} + ${T} = ${n}; then ${n} + ${dO(b)} = ${a + b}.`, {}, 100);
}
/** "Which shows 58 + 26 with both numbers broken into tens and ones?" */
function showBoth(rnd: Rnd, level: Level, a: number, b: number): Question {
  const R = E(10 * dT(a), 10 * dT(b), dO(a), dO(b)), s = a + b;
  const w = [E(10 * dT(a), 10 * dO(b), dO(a), dT(b)), E(dT(a), dT(b), dO(a), dO(b)), E(10 * dT(a), 10 * dT(b) + 10, dO(a), dO(b)), E(10 * dT(a), 10 * dT(b), dO(a), dO(b) + 1), E(10 * dT(a), 10 * dT(b), dO(a) + 1, dO(b))].filter((o) => ev(o) !== s);
  return textQ(level, `Which shows ${a} + ${b} with both numbers broken into tens and ones?`, R, shuffled(rnd, w).map((o) => [o, `${o} = ${ev(o)}, not ${s}: ${a} is ${10 * dT(a)} + ${dO(a)} and ${b} is ${10 * dT(b)} + ${dO(b)}.`]), `${R}. ${a} is ${10 * dT(a)} + ${dO(a)} and ${b} is ${10 * dT(b)} + ${dO(b)}: ${R} = ${s}.`);
}
/** "Ana adds 47 + 36: 40 + 30 = 70 and 7 + 6 = 13. Ana writes 73. What is the right sum?" */
function forgotTen(rnd: Rnd, level: Level, a: number, b: number): Question {
  const who = pick(rnd, NAMES), T = 10 * (dT(a) + dT(b)), o = dO(a) + dO(b), s = a + b, claim = T + o - 10;
  return numQ(level, `${who} adds ${a} + ${b}: ${10 * dT(a)} + ${10 * dT(b)} = ${T} and ${dO(a)} + ${dO(b)} = ${o}. ${who} writes ${claim}. What is the right sum?`, s, shuffled(rnd, [
    [claim, `${o} is a ten and ${onesW(o - 10)}: ${who} left out that ten.`], [s + 10, `${T} + ${o} = ${s}, not ${s + 10}.`], [s - 1, `${T} + ${o} = ${s}, not ${s - 1}.`], [s + 1, `${T} + ${o} = ${s}, not ${s + 1}.`]]),
    `${s}. ${o} is a ten and ${onesW(o - 10)}: ${T} + ${o} = ${s}.`, {}, 100);
}
/** "Which two numbers make 100? 36, 64, 46, 74" (exactly one pair does). */
function make100(rnd: Rnd, level: Level): Question {
  for (;;) {
    const x = int(rnd, 12, 88), l = shuffled(rnd, [x, 100 - x, 110 - x, 90 - x]);
    if (!dO(x) || new Set(l).size < 4 || l.some((v) => v > 99 || v < 11)) continue;
    const pairs: [number, number][] = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]].map(([i, j]) => [l[i], l[j]]);
    if (pairs.filter(([p, q]) => p + q === 100).length !== 1) continue;
    const [r, ...w] = [pairs.find(([p, q]) => p + q === 100)!, ...shuffled(rnd, pairs.filter(([p, q]) => p + q !== 100))];
    return textQ(level, `Which two numbers make 100? ${l.join(", ")}`, `${r[0]} and ${r[1]}`, w.map(([p, q]) => [`${p} and ${q}`, `${p} + ${q} = ${p + q}, not 100.`]), `${r[0]} and ${r[1]}. The ones make 10, a new ten: ${r[0]} + ${r[1]} = 100.`);
  }
}

// ---- 3-4: compensation ----
/** a + b with b just under a ten: a jump to that ten, then back. */
const compSteps = (b: number) => [up10(b), b - up10(b)];
/** "The open number line adds 47 + 29: ahead 30, then back 1. Where does the last jump land?" */
function compLand(rnd: Rnd, level: Level, a: number, b: number): Question {
  const [t, d] = compSteps(b), s = a + b;
  return numQ(level, `The open number line adds ${a} + ${b}: ahead ${t}, then back ${-d}. Where does the last jump land?`, s, shuffled(rnd, [[a + t, `That is where the jump of ${t} lands; ${b} is ${-d} less than ${t}, so jump back ${-d}.`], [a + t - d, `The last jump goes back, not ahead: ${a + t} ${M} ${-d} = ${s}.`], [s - 10, `${a} + ${t} = ${a + t}, not ${a + t - 10}.`], [s + 10, `${a} + ${t} = ${a + t}, not ${a + t + 10}.`], [s - 1, `${a + t} ${M} ${-d} = ${s}, not ${s - 1}.`]]),
    `${s}. ${a} + ${t} = ${a + t}, then back ${-d}: ${s}.`, { pic: open(a, [t, d]) }, 100);
}
/** "The open number line jumps ahead to a ten, then back. Which number was added to 45?" */
function compAdded(rnd: Rnd, level: Level, a: number, b: number): Question {
  const [t, d] = compSteps(b);
  return numQ(level, `The open number line jumps ahead, then back. Which number was added to ${a}?`, b, shuffled(rnd, [[t, `That leaves out the jump back: ${t} ${M} ${-d} = ${b}.`], [t - d, `The jump of ${-d} goes back, so take it away: ${t} ${M} ${-d} = ${b}.`], [a + b, `${a + b} is where the line ends; what was added is ${t} ${M} ${-d} = ${b}.`], [b - 10, `${t} ${M} ${-d} = ${b}, not ${b - 10}.`]]),
    `${b}. Ahead ${t}, back ${-d}: ${t} ${M} ${-d} = ${b}, so ${a} + ${b} = ${a + b}.`, { pic: open(a, [t, d], { end: true }) }, 100);
}
/** "Lea adds 37 + 38 with a jump of +40. How far back is the jump with the question mark?" */
function compBack(rnd: Rnd, level: Level, a: number, b: number): Question {
  const who = pick(rnd, NAMES), [t, d] = compSteps(b), k = -d;
  return numQ(level, `${who} adds ${a} + ${b} with a jump of +${t}. How far back is the jump with the question mark?`, k, shuffled(rnd, [[10 - k, `${t} ${M} ${10 - k} = ${t - 10 + k}, not ${b}.`], [k + 1, `${t} ${M} ${k + 1} = ${b - 1}, not ${b}.`], [k + 2, `${t} ${M} ${k + 2} = ${b - 2}, not ${b}.`], [k + 10, `${t} ${M} ${k + 10} = ${b - 10}, not ${b}.`]] as [number, string][]).filter(([x]) => x !== k && x > 0),
    `${k}. ${t} is ${k} more than ${b}, so jump back ${k}: ${a + t} ${M} ${k} = ${a + b}.`, { pic: open(a, [t, d], { end: true, askStep: 1 }) }, 100);
}
/** "Which jumps add 39 to 26 with a jump of tens, then a jump back?" */
function compWhich(rnd: Rnd, level: Level, a: number, b: number): Question {
  const [t, d] = compSteps(b), right = jumpsW([t, d]);
  const w: [string, string][] = shuffled(rnd, [[jumpsW([t, -d]), `${t} + ${-d} = ${t - d}, not ${b}: the second jump goes back.`], [jumpsW([t - 10, d]), `${t - 10} ${M} ${-d} = ${t - 10 + d}, not ${b}.`], [jumpsW([t + 10, d]), `${t + 10} ${M} ${-d} = ${t + 10 + d}, not ${b}.`], [jumpsW([t, -(10 + d)]), `${t} ${M} ${10 + d} = ${t - 10 - d}, not ${b}.`]]);
  return textQ(level, `Which jumps add ${b} to ${a} with a jump of tens, then a jump back?`, right, w.filter(([o]) => !/[+−]0\b/.test(o)), `${right}. ${b} is ${-d} less than ${t}: ${a} + ${t} = ${a + t}, back ${-d} is ${a + b}.`);
}
/** "Sam adds 47 + 28 with a jump of +30, then a jump of +2. Which jump is wrong?" */
function compFix(rnd: Rnd, level: Level, a: number, b: number): Question {
  const who = pick(rnd, NAMES), [t, d] = compSteps(b), k = -d, s = a + b;
  const ans = `The +${k}: it should be ${M}${k}`;
  return textQ(level, `${who} adds ${a} + ${b} with a jump of +${t}, then a jump of +${k}. Which jump is wrong?`, ans, shuffled(rnd, [
    [`The +${t}: it should be +${t - 10}`, `${a} + ${t - 10} + ${k} = ${a + t - 10 + k}, not ${s}.`], [`The +${k}: it should be +${10 - k}`, `${a} + ${t} + ${10 - k} = ${a + t + 10 - k}, not ${s}.`], ["Both jumps are right", `${a} + ${t} + ${k} = ${a + t + k}, not ${s}.`], [`The +${t}: it should be +${t + 10}`, `${a} + ${t + 10} + ${k} = ${a + t + 10 + k}, not ${s}.`]]),
    `${ans}. +${t} is ${k} too many, so the next jump goes back ${k}: ${a + t} ${M} ${k} = ${s}.`);
}
/** "38 + 26 = 40 + ___" (give 2 to 38 to make a ten). */
function giveTake(rnd: Rnd, level: Level, a: number, b: number): Question {
  const u = 10 - dO(a);
  return eqQ(rnd, level, `${a} + ${b} = ${up10(a)} + ___`, [[b, `${a} became ${up10(a)}: that took ${u} from ${b}.`], [b + u, `The ${u} for ${a} comes from ${b}: take it away, not add it.`]], `${a} gets ${u} from ${b}:`, "", {}, 100);
}
/** "Which addition has the same sum as 49 + 35, and starts with a ten?" */
function easySame(rnd: Rnd, level: Level, a: number, b: number): Question {
  const u = 10 - dO(a), A = up10(a), s = a + b, R = `${A} + ${b - u}`;
  const w = [`${A} + ${b}`, `${A} + ${b + u}`, `${A - 10} + ${b}`, `${A} + ${b - u - 1}`, `${A} + ${b - u + 1}`].filter((o) => ev(o) !== s);
  return textQ(level, `Which addition has the same sum as ${a} + ${b}, and starts with a ten?`, R, shuffled(rnd, w).map((o) => [o, `${o} = ${ev(o)}, not ${s}.`]), `${R}. ${a} takes ${u} from ${b}: ${A} + ${b - u} = ${s}.`);
}
/** "Kai adds 46 + 29 by adding 30 instead: 46 + 30 = 76. What must Kai do next?" */
function compNext(rnd: Rnd, level: Level, a: number, b: number): Question {
  const who = pick(rnd, NAMES), B = up10(b), d = B - b, t = a + B, s = a + b, R = `Take away ${d}: ${s}`;
  return textQ(level, `${who} adds ${a} + ${b} by adding ${B} instead: ${a} + ${B} = ${t}. What must ${who} do next?`, R, shuffled(rnd, [
    [`Add ${d}: ${t + d}`, `${B} is ${d} more than ${b}, so ${t} is ${d} too many: take ${d} away.`], [`Nothing: ${t}`, `${who} added ${B}, ${d} more than ${b}: take ${d} away.`], [`Take away ${10 - d}: ${t - 10 + d}`, `${B} is ${d} more than ${b}, not ${10 - d} more.`]]),
    `${R}. ${B} is ${d} more than ${b}: ${t} ${M} ${d} = ${s}.`);
}
/** "57 + 28 = ___ + 30" (give 2 to 28 to make a ten). */
function eqMove(rnd: Rnd, level: Level, a: number, b: number): Question {
  const u = 10 - dO(b);
  return eqQ(rnd, level, `${a} + ${b} = ___ + ${up10(b)}`, [[a, `${b} became ${up10(b)}: that took ${u} from ${a}.`], [a + u, `The ${u} for ${b} comes from ${a}: take it away, not add it.`]], `${b} gets ${u} from ${a}:`, "", {}, 100);
}
/** "Ana says 39 + 45 = 40 + 46. Is Ana right?" */
function claimComp(rnd: Rnd, level: Level, a: number, b: number): Question {
  const who = pick(rnd, NAMES), u = 10 - dO(a), A = up10(a), s = a + b, c = pick(rnd, [b - u, b + u, b]), ok = c === b - u;
  const No = (x: number) => `No: ${a} + ${b} = ${A} + ${x}`, yes = `Yes: both sides make ${s}`;
  const ans = ok ? yes : No(b - u), all: [string, string][] = [[yes, `${A} + ${c} = ${A + c}, but ${a} + ${b} = ${s}.`], [No(b - u), `${who} is right: ${A} + ${b - u} = ${s} too.`], [No(b + u), `${A} + ${b + u} = ${A + b + u}, not ${s}.`], [No(b), `${A} + ${b} = ${A + b}, not ${s}.`]];
  return textQ(level, `${who} says ${a} + ${b} = ${A} + ${c}. Is ${who} right?`, ans, all.filter(([o]) => o !== ans), ok ? `${yes}. ${a} gets ${u} and ${b} gives ${u}: ${A} + ${c} = ${s}.` : `${ans}. ${a} gets ${u}, so ${b} must give ${u}: ${A} + ${b - u} = ${s}.`);
}
/** "To add 68 + 27, Mei adds 2 to 68 and takes 2 from 27. Which addition does Mei do, and what is the sum?" */
function bothChange(rnd: Rnd, level: Level, a: number, b: number): Question {
  const who = pick(rnd, NAMES), d = 10 - dO(a), s = a + b, R = `${a + d} + ${b - d} = ${s}`;
  return textQ(level, `To add ${a} + ${b}, ${who} adds ${d} to ${a} and takes ${d} from ${b}. Which addition does ${who} do, and what is the sum?`, R, shuffled(rnd, [
    [`${a + d} + ${b + d} = ${s + 2 * d}`, `${who} takes ${d} from ${b}: ${b - d}, not ${b + d}.`], [`${a + d} + ${b} = ${s + d}`, `${who} also takes ${d} from ${b}: ${b - d}.`], [`${a + d} + ${b - d} = ${s - 10}`, `${a + d} + ${b - d} = ${s}, not ${s - 10}.`], [`${a + d} + ${b - d} = ${s + 10}`, `${a + d} + ${b - d} = ${s}, not ${s + 10}.`]]),
    `${R}. What one number gets, the other gives: the sum stays ${s}.`);
}

// ---- 3-5: ways to make a number, input and output tables ----
/** "Which is NOT a way to make 64?" (three two-digit sums make it; one is 10 or 1 off). */
function notWay(rnd: Rnd, level: Level, n: number): Question {
  const ways: string[] = [];
  while (ways.length < 3) { const a = int(rnd, 12, n - 12); if (dO(a) && dO(n - a) && !ways.includes(`${a} + ${n - a}`)) ways.push(`${a} + ${n - a}`); }
  let bad = "";
  while (!bad) { const a = int(rnd, 12, n - 12), d = pick(rnd, [10, -10, 1]); if (dO(a) && dO(n - a + d) && n - a + d >= 11) bad = `${a} + ${n - a + d}`; }
  return textQ(level, `Which is NOT a way to make ${n}?`, bad, ways.map((o) => [o, `${o} = ${n}: it is a way.`]), `${bad}. It makes ${ev(bad)}, not ${n}.`);
}
/** "Which two numbers make 64? 27, 37, 18, 46" */
function pair2(rnd: Rnd, level: Level, n: number): Question {
  for (;;) {
    const x = int(rnd, 12, n - 12), l = shuffled(rnd, [x, n - x, n - x + 10, int(rnd, 12, n - 12)]);
    if (!dO(x) || new Set(l).size < 4 || l.some((v) => v > 99 || v < 11)) continue;
    const pairs: [number, number][] = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]].map(([i, j]) => [l[i], l[j]]);
    if (pairs.filter(([p, q]) => p + q === n).length !== 1) continue;
    const [r, ...w] = [pairs.find(([p, q]) => p + q === n)!, ...shuffled(rnd, pairs.filter(([p, q]) => p + q !== n))];
    return textQ(level, `Which two numbers make ${n}? ${l.join(", ")}`, `${r[0]} and ${r[1]}`, w.map(([p, q]) => [`${p} and ${q}`, `${p} + ${q} = ${p + q}, not ${n}.`]), `${r[0]} and ${r[1]}. ${r[0]} + ${r[1]} = ${n}.`);
  }
}
/** "How many ways can you make 70 by adding two numbers from 10, 20, 30 … 90? …" */
function waysTens(rnd: Rnd, level: Level, n: number): Question {
  const l = Array.from({ length: n / 20 }, (_, j) => `${10 * (j + 1)} + ${n - 10 * (j + 1)}`).filter((e) => !e.endsWith(" 0")), k = l.length, dbl = n % 20 === 0;
  return numQ(level, `How many ways can you make ${n} by adding two of the numbers 10, 20, 30, 40, 50, 60, 70, 80, 90? A number may be used twice, and two numbers in the other order count as the same way.`, k, shuffled(rnd, [
    [2 * k - (dbl ? 1 : 0), `Two numbers in the other order are the same way: ${l.join(", ")}.`], [k - 1, `There is one more: ${l.join(", ")}.`], [k + 1, `Only ${k}: ${l.join(", ")}.`], [n / 10 - 1, `Count the sums, not the tens: ${l.join(", ")}.`], [k + 2, `Only ${k}: ${l.join(", ")}.`]]),
    `${k}. ${l.join(", ")}${dbl ? ` (${n / 2} + ${n / 2} uses one number twice)` : ""}.`, {}, 100);
}
/** "Which three numbers make 72?" */
function threeMake(rnd: Rnd, level: Level, n: number): Question {
  const pick3 = (m: number) => { for (;;) { const a = int(rnd, 11, 45), b = int(rnd, 11, 45), c = m - a - b; if (c >= 11 && c <= 60 && dO(a) && dO(b) && dO(c) && new Set([a, b, c]).size === 3) return [a, b, c]; } };
  const r = pick3(n), l = (x: number[]) => x.join(", "), wrong: string[][] = [];
  for (const d of shuffled(rnd, [10, -10, 1, -1, 2])) { const w = pick3(n + d); if (wrong.length < 3) wrong.push([l(w), `${E(...w)} = ${n + d}, not ${n}.`]); }
  return textQ(level, `Which three numbers make ${n}?`, l(r), wrong, `${l(r)}. ${E(...r)} = ${n}.`);
}
/** "Mei makes 64 with 38 + 26. Lea starts with 40 instead of 38. What must Lea add to 40 to make 64?" */
function sameWay(rnd: Rnd, level: Level, a: number, b: number): Question {
  const [N, P] = shuffled(rnd, NAMES), A = up10(a), u = A - a, n = a + b, k = n - A;
  return numQ(level, `${N} makes ${n} with ${a} + ${b}. ${P} starts with ${A} instead of ${a}. What must ${P} add to ${A} to make ${n}?`, k, shuffled(rnd, [
    [b, `${A} + ${b} = ${A + b}, not ${n}: ${A} is ${u} more than ${a}.`], [b + u, `${A} is ${u} more than ${a}, so add ${u} less, not ${u} more.`], [k + 10, `${A} + ${k + 10} = ${n + 10}, not ${n}.`], [k - 1, `${A} + ${k - 1} = ${n - 1}, not ${n}.`]]),
    `${k}. ${A} is ${u} more than ${a}, so add ${u} less than ${b}: ${A} + ${k} = ${n}.`, {}, 100);
}
const ioPic = (rule: number | undefined, ins: number[], outs: number[], ask?: ["in" | "out", number]): CountPic => ({ kind: "io", ...(rule === undefined ? {} : { rule }), ins, outs, ...(ask ? { ask } : {}) });
/** Four In numbers (two-digit) and a rule (add r), every Out at most 99; `carry`: at least one Out makes a new ten. */
function ioNums(rnd: Rnd, r: [number, number], hi = 99): [number, number[]] {
  for (;;) {
    const k = int(rnd, ...r), ins = shuffled(rnd, Array.from({ length: hi - k - 10 }, (_, j) => j + 11)).slice(0, 4).sort((x, y) => x - y);
    if (dO(k) && ins.some((x) => dO(x) + dO(k) >= 10) && ins.every((x) => dO(x))) return [k, ins];
  }
}
/** "Use the rule. Which number goes in the box with the question mark?" (an Out, or with `inBox` an In). */
function ioBox(rnd: Rnd, level: Level, r: [number, number], inBox: boolean, findRule = false): Question {
  const [k, ins] = ioNums(rnd, r), outs = ins.map((x) => x + k), j = int(rnd, 0, 3), x = ins[j], y = outs[j];
  const n = inBox ? x : y, pic = ioPic(findRule ? undefined : k, ins, outs, [inBox ? "in" : "out", j]), how = findRule ? `The rule is add ${k}: ${ins[(j + 1) % 4]} + ${k} = ${outs[(j + 1) % 4]}. ` : "";
  const cands: [number, string][] = inBox ? [[y + k, "The In number is the smaller one: take the rule away, do not add it."], [x + 10, `${x + 10} + ${k} = ${y + 10}, not ${y}.`], [x - 10, `${x - 10} + ${k} = ${y - 10}, not ${y}.`], [x + 1, `${x + 1} + ${k} = ${y + 1}, not ${y}.`]]
    : [[y - 10, `${x} + ${k}: the ones make a new ten, so ${y}.`], [y + 10, `${x} + ${k} = ${y}, not ${y + 10}.`], [x + dT(k) + dO(k), `${k} is ${tensW(dT(k))} and ${onesW(dO(k))}: ${x} + ${k} = ${y}.`], [y + 1, `${x} + ${k} = ${y}, not ${y + 1}.`], [y - 1, `${x} + ${k} = ${y}, not ${y - 1}.`]];
  return numQ(level, findRule ? "Find the rule first. Which number goes in the box with the question mark?" : "Use the rule. Which number goes in the box with the question mark?", n, shuffled(rnd, cands.filter(([v]) => v !== n && v > 0)),
    `${n}. ${how}${x} + ${k} = ${y}.`, { pic }, 100);
}
/** "What is the rule of the table?" */
function ioRule(rnd: Rnd, level: Level, r: [number, number]): Question {
  const [k, ins] = ioNums(rnd, r), outs = ins.map((x) => x + k), R = (v: number) => `Add ${v}`;
  return textQ(level, "What is the rule of the table?", R(k), shuffled(rnd, [k + 10, k - 10, k + 1, k - 1].filter((v) => v > 0)).map((v) => [R(v), `${ins[0]} + ${v} = ${ins[0] + v}, not ${outs[0]}.`]), `${R(k)}. ${ins[0]} + ${k} = ${outs[0]}, ${ins[1]} + ${k} = ${outs[1]}, and so on.`, { pic: ioPic(undefined, ins, outs) });
}
/** "One Out number does not follow the rule. Which one?" (the options are the four Out numbers). */
function ioWrong(rnd: Rnd, level: Level, r: [number, number]): Question {
  for (;;) {
    const [k, ins] = ioNums(rnd, r), j = int(rnd, 0, 3), outs = ins.map((x) => x + k), d = dO(ins[j]) + dO(k) >= 10 ? -10 : pick(rnd, [10, 1, -1]);
    outs[j] += d;
    if (new Set(outs).size < 4 || outs[j] > 99) continue;
    return textQ(level, "One Out number does not follow the rule. Which one?", String(outs[j]), outs.filter((_, x) => x !== j).map((o, x) => { const i = x < j ? x : x + 1; return [String(o), `${ins[i]} + ${k} = ${o}: it follows the rule.`]; }),
      `${outs[j]}. ${ins[j]} + ${k} = ${ins[j] + k}, not ${outs[j]}.`, { pic: ioPic(k, ins, outs) });
  }
}

// ---- 3-6: stories with two-digit numbers, and with three one-digit numbers ----
/** A Grade 2 story (Topic 1's sentences) with two-digit numbers. */
function story3(rnd: Rnd, level: Level, kind: Kind, x: number, y: number, z: number, withPic: boolean): Question {
  const st = story(rnd, kind, x, y, z), n = solve(st.eq), nums = (st.q.match(/\d+/g) ?? []).map(Number), [p, q] = [nums[0], nums[1]], done = fillIn(st.eq, n);
  const two = kind === "inAll" || kind === "three", first = kind === "inAll" ? x + y : x + y;
  const cands: [number, string][] = [
    ...(two ? [[first, "That is only the first step; there is one more step to do."] as [number, string]] : []),
    ...(kind === "start" || kind === "change" ? [[p + q, `${p} + ${q} = ${p + q}: adding the numbers you see does not fit this story.`] as [number, string]] : [[Math.abs(p - q), `${Math.max(p, q)} ${M} ${Math.min(p, q)} = ${Math.abs(p - q)}: taking away does not fit this story.`] as [number, string]]),
    [n - 10, `${dO(p) + dO(q) >= 10 && kind !== "start" && kind !== "change" ? "The ones make a new ten" : "Check it in the equation"}: ${sides(fillIn(st.eq, n - 10))}`], [n + 10, `Check it in the equation: ${sides(fillIn(st.eq, n + 10))}`], [n + 1, `Check it in the equation: ${sides(fillIn(st.eq, n + 1))}`], [n - 1, `Check it in the equation: ${sides(fillIn(st.eq, n - 1))}`],
  ];
  return numQ(level, st.q, n, cands.filter(([o]) => o !== n), `${n}. ${st.how}${checked(done)}`, { shuffle: true, ...(withPic ? { pic: st.pic } : {}) }, 100);
}
/** Three one-digit numbers in all past 20 (a ten is made inside when `ten`: exactly one pair makes 10). */
function three9(rnd: Rnd, [s0, s1]: [number, number], ten = false): number[] {
  for (;;) {
    const l = [int(rnd, 3, 9), int(rnd, 3, 9), int(rnd, 3, 9)], s = total(l), tens = [[0, 1], [0, 2], [1, 2]].filter(([i, j]) => l[i] + l[j] === 10).length;
    if (s >= s0 && s <= s1 && new Set(l).size === 3 && (ten ? tens === 1 : true)) return l;
  }
}
const COL3 = ["red", "blue", "green"];
/** "Mei has 7 red beads, 9 blue beads and 8 green beads. How many beads does Mei have in all?" (or which sentence tells it). */
function threeStory(rnd: Rnd, level: Level, l: number[], sentence: boolean): Question {
  const N = pick(rnd, NAMES), O = pick(rnd, COLOURED)[1], s = total(l), q = `${N} has ${l.map((v, j) => `${v} ${COL3[j]} ${O}`).join(", ").replace(/, ([^,]+)$/, " and $1")}.`;
  if (!sentence) return numQ(level, `${q} How many ${O} does ${N} have in all?`, s, shuffled(rnd, [[l[0] + l[1], `That leaves out the ${l[2]} green ${O}.`], [l[1] + l[2], `That leaves out the ${l[0]} red ${O}.`], [s + 1, `${E(...l)} = ${s}, not ${s + 1}.`], [s - 1, `${E(...l)} = ${s}, not ${s - 1}.`], [s + 10, `${E(...l)} = ${s}, not ${s + 10}.`]]), `${s}. ${E(...l)} = ${s}.`, {}, 100);
  const R = `${E(...l)} = ${s}`;
  return textQ(level, `${q} Which addition sentence tells the story?`, R, shuffled(rnd, [[`${E(l[0], l[1])} = ${l[0] + l[1]}`, `That leaves out the ${l[2]} green ${O}.`], [`${E(...l)} = ${s + 1}`, `${E(...l)} = ${s}, not ${s + 1}.`], [`${E(...l)} = ${s - 1}`, `${E(...l)} = ${s}, not ${s - 1}.`], [`${E(l[0], l[1], l[2] + 1)} = ${s + 1}`, `There are ${l[2]} green ${O}, not ${l[2] + 1}.`]]), `${R}. Add the three colours.`);
}
/** "Kai has 9 red marbles, some blue marbles and 7 green marbles: 23 in all. How many blue marbles does Kai have?" */
function threeMiss(rnd: Rnd, level: Level, l: number[]): Question {
  const N = pick(rnd, NAMES), O = pick(rnd, COLOURED)[1], s = total(l), y = l[1];
  return numQ(level, `${N} has ${l[0]} red ${O}, some blue ${O} and ${l[2]} green ${O}, ${s} ${O} in all. How many blue ${O} does ${N} have?`, y, shuffled(rnd, [[s - l[0], `That leaves out the ${l[2]} green ${O}.`], [s - l[2], `That leaves out the ${l[0]} red ${O}.`], [y + 1, `${l[0]} + ${y + 1} + ${l[2]} = ${s + 1}, not ${s}.`], [y - 1, `${l[0]} + ${y - 1} + ${l[2]} = ${s - 1}, not ${s}.`], [y + 2, `${l[0]} + ${y + 2} + ${l[2]} = ${s + 2}, not ${s}.`]]),
    `${y}. ${l[0]} + ${l[2]} = ${l[0] + l[2]}, and ${l[0] + l[2]} + ${y} = ${s}.`, {}, 100);
}
/** "… To add, which two numbers make 10 first?" (exactly one pair does). */
function threeTen(rnd: Rnd, level: Level, l: number[]): Question {
  const N = pick(rnd, NAMES), O = pick(rnd, COLOURED)[1], pr = (i: number, j: number) => `${l[i]} and ${l[j]}`, P = [[0, 1], [0, 2], [1, 2]], [i, j] = P.find(([x, y]) => l[x] + l[y] === 10)!, k = 3 - i - j;
  return textQ(level, `${N} has ${l[0]} red ${O}, ${l[1]} blue ${O} and ${l[2]} green ${O}. To add them, which two numbers make 10 first?`, pr(i, j), [...P.filter(([x, y]) => x !== i || y !== j).map(([x, y]) => [pr(x, y), `${l[x]} + ${l[y]} = ${l[x] + l[y]}, not 10.`]), ["No two of them make 10", `${l[i]} + ${l[j]} = 10: those two make 10.`]],
    `${pr(i, j)}. ${l[i]} + ${l[j]} = 10, then 10 + ${l[k]} = ${10 + l[k]}.`);
}
/** "Ana has 8, 9 and 7 shells in three bags. Sam has 9, 6 and 8. Who has more shells, and how many more?" */
function threeCmp(rnd: Rnd, level: Level, s: [number, number]): Question {
  for (;;) {
    const a = three9(rnd, s), b = three9(rnd, s), d = total(a) - total(b);
    if (!d || Math.abs(d) > 5) continue;
    const [N, P] = shuffled(rnd, NAMES), O = pick(rnd, OBJ)[1], who = d > 0 ? N : P, oth = d > 0 ? P : N, k = Math.abs(d), R = (w: string, v: number) => `${w}, ${v} more`;
    return textQ(level, `${N} has ${a.join(", ").replace(/, (\d+)$/, " and $1")} ${O} in three bags. ${P} has ${b.join(", ").replace(/, (\d+)$/, " and $1")}. Who has more ${O}, and how many more?`, R(who, k), shuffled(rnd, [
      [R(oth, k), `${N} has ${total(a)} and ${P} has ${total(b)}: ${who} has more.`], [R(who, k + 1), `${Math.max(total(a), total(b))} ${M} ${Math.min(total(a), total(b))} = ${k}, not ${k + 1}.`], ["They have the same number", `${N} has ${total(a)} and ${P} has ${total(b)}.`], [R(who, k + 2), `${Math.max(total(a), total(b))} ${M} ${Math.min(total(a), total(b))} = ${k}, not ${k + 2}.`]]),
      `${R(who, k)}. ${N}: ${E(...a)} = ${total(a)}. ${P}: ${E(...b)} = ${total(b)}. ${Math.max(total(a), total(b))} ${M} ${Math.min(total(a), total(b))} = ${k}.`);
  }
}
/** "Lea has 8 red beads, 9 blue beads and 7 green beads. Lea gives 6 beads to Kai. How many beads does Lea have now?" */
function threeGive(rnd: Rnd, level: Level, l: number[], k: number): Question {
  const [N, P] = shuffled(rnd, NAMES), O = pick(rnd, COLOURED)[1], s = total(l), n = s - k;
  return numQ(level, `${N} has ${l[0]} red ${O}, ${l[1]} blue ${O} and ${l[2]} green ${O}. ${N} gives ${k} ${O} to ${P}. How many ${O} does ${N} have now?`, n, shuffled(rnd, [[s, `That is before ${N} gives ${k} away: take ${k} away.`], [s + k, `${N} gives ${k} away: take it away, not add it.`], [n + 1, `${s} ${M} ${k} = ${n}, not ${n + 1}.`], [n - 1, `${s} ${M} ${k} = ${n}, not ${n - 1}.`], [n + 10, `${s} ${M} ${k} = ${n}, not ${n + 10}.`]]),
    `${n}. Two steps: ${E(...l)} = ${s}, then ${s} ${M} ${k} = ${n}.`, {}, 100);
}

// ---- 3-7: addition sentences for stories and pictures, and arguing ----
const numsIn3 = (o: string) => (o.match(/\d+/g) ?? []).map(Number);
/** A sentence fits a story when it is true and its numbers are the story's numbers and its answer. */
function storySent3(rnd: Rnd, level: Level, kind: Kind, x: number, y: number, z: number, question: string, writer = false): Question {
  const st = story(rnd, kind, x, y, z), n = solve(st.eq), nums = (st.q.match(/\d+/g) ?? []).map(Number), R = fillIn(st.eq, n).replace(/^(\d+) = (.+)$/, "$2 = $1");
  const [p, q] = nums, w = pick(rnd, NAMES.filter((v) => !st.q.includes(v)));
  const pre = writer ? ` ${w} writes ${p} ${M} ${q} = ${p - q}.` : "";
  const F = (v: number) => fillIn(st.eq, v).replace(/^(\d+) = (.+)$/, "$2 = $1"), ten = dO(p) + dO(q) >= 10 && /^(together|addTo|moreBig)$/.test(kind);
  const cands: [string, string][] = shuffled(rnd, [
    [F(n - 10), `${ten ? "The ones make a new ten: " : ""}${sides(F(n - 10))}`], [F(n + 10), sides(F(n + 10))], [F(n + 1), sides(F(n + 1))],
    [`${Math.abs(p - q)} + ${Math.min(p, q)} = ${Math.max(p, q)}`, `That sentence does not give the story's answer, ${n}.`],
    [`${p} + ${q} = ${p + q}`, `That adds the two numbers, but ${n} is the answer: the sentence must have ${n} in it.`],
  ] as [string, string][]).filter(([o]) => o !== R && !o.includes("-") && numsIn3(o).every((v) => v > 0 && v <= 100));
  if (kind === "inAll") cands.unshift([`${x} + ${y} = ${x + y}`, `${x + y} is only how many one of them has; add the other's ${x} too.`]);
  return textQ(level, `${st.q}${pre} ${question}`, R, cands, `${R}. ${st.how}${checked(fillIn(st.eq, n))}`);
}
/** "Kai says 46 + 38 = 74. Is Kai right?" */
function claimSum(rnd: Rnd, level: Level, a: number, b: number): Question {
  const who = pick(rnd, NAMES), s = a + b, c = pick(rnd, [s, s - 10, s + 10, s + 1]), ok = c === s, Y = (v: number) => `Yes: the sum is ${v}`, No = (v: number) => `No: the sum is ${v}`, ans = ok ? Y(s) : No(s);
  const why = `${10 * dT(a)} + ${10 * dT(b)} = ${10 * (dT(a) + dT(b))} and ${dO(a)} + ${dO(b)} = ${dO(a) + dO(b)}: ${s}.`;
  const all: [string, string][] = [[Y(c), `The sum is ${s}, not ${c}.`], [No(s + 10), `${why.replace(/\.$/, "")}, not ${s + 10}.`], [No(s - 1), `${why.replace(/\.$/, "")}, not ${s - 1}.`], [No(c), `${who} says ${c} too; the sum is ${s}.`], [No(s - 10), `${why.replace(/\.$/, "")}, not ${s - 10}.`]];
  return textQ(level, `${who} says ${a} + ${b} = ${c}. Is ${who} right?`, ans, shuffled(rnd, all.filter(([o]) => o !== ans && !(ok && o === No(c)))), `${ans}. ${why}`);
}
/** "Which addition sentence describes the …?" for a picture: its numbers from the picture, the sum worked out. */
function picSent(rnd: Rnd, level: Level, what: string, ps: number[], pic: CountPic, near: [number, number][] = []): Question {
  const s = total(ps), R = `${E(...ps)} = ${s}`, ch = (j: number, d: number) => ps.map((v, i) => (i === j ? v + d : v));
  const cands: [string, string][] = [
    ...near.map(([j, d]): [string, string] => [`${E(...ch(j, d))} = ${s + d}`, `The ${what} ${what === "blocks" ? "show" : "shows"} ${ps[j]}, not ${ps[j] + d}.`]),
    [`${E(...ps)} = ${s - 10}`, `${E(...ps)} = ${s}, not ${s - 10}.`], [`${E(...ps)} = ${s + 10}`, `${E(...ps)} = ${s}, not ${s + 10}.`], [`${E(...ps)} = ${s + 1}`, `${E(...ps)} = ${s}, not ${s + 1}.`],
    ...(ps.length > 2 ? [[`${E(ps[0], ps[1])} = ${ps[0] + ps[1]}`, `That leaves out the ${ps[2]}.`] as [string, string]] : []),
  ];
  return textQ(level, `Which addition sentence describes the ${what}?`, R, shuffled(rnd, cands).filter(([o]) => o !== R && !o.includes("-")), `${R}. ${what === "blocks" ? `Count the rods and the cubes: ${E(...ps)} = ${s}.` : `${E(...ps)} = ${s}.`}`, { pic });
}
const blocksOf = (a: number, b: number): CountPic => ({ kind: "blocks2", a: [dT(a), dO(a)], b: [dT(b), dO(b)], op: "+" });

const T3 = {
  oneTen: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return countOn3(rnd, level, int(rnd, 21, 60), int(rnd, 1, 2), int(rnd, 1, 2));
      case 1: return wrongMove(rnd, level, pick(rnd, [int(rnd, 21, 88), 10 * int(rnd, 2, 8) + 9]), pick(rnd, [1, 10] as const));
      case 2: return chartPiece(rnd, level, [1, 6]);
      case 3: return patNext(rnd, level, pick(rnd, [11, 12, 9]));
      case 4: return patRule(rnd, level, pick(rnd, [11, 12, 21, 9, 22]));
      default: { const t = int(rnd, 2, 3), o = int(rnd, 1, 3); return missStart(rnd, level, t, o, int(rnd, 50, 99)); }
    }
  }),
  lineAdd: (rnd: Rnd): Question[] => six((i, level) => {
    const via = (r: [number, number]) => { for (;;) { const [a, b] = two(rnd, r, true); if (dO(a) + dO(b) > 10 && dT(b) >= 1) return [a, b]; } };
    switch (i) {
      case 0: { const [a, b] = two(rnd, [40, 70]); return lineLand(rnd, level, a, b); }
      case 1: { const [a, b] = via([45, 75]); return lineAdded(rnd, level, a, b); }
      case 2: { const [a, b] = via([55, 85]); return lineHidden(rnd, level, a, b); }
      case 3: { const [a, b] = via([55, 85]); return lineJump(rnd, level, a, b, true); }
      case 4: { for (;;) { const [a, b] = two(rnd, [65, 99]); if (b >= 21) return lineWrong(rnd, level, a, b); } }
      default: { for (;;) { const [a, b] = via([65, 99]); if (viaTen(a, b)[1] !== viaTen(a, b)[2] && viaTen(a, b)[2] >= 2) return whichVia(rnd, level, a, b); } }
    }
  }),
  addTens: (rnd: Rnd): Question[] => six((i, level) => {
    const a = int(rnd, 21, 49);
    switch (i) {
      case 0: { const k1 = int(rnd, 1, 2), k2 = int(rnd, 1, 2); return eqQ(rnd, level, `${a} + ${10 * k1} + ${10 * k2} = ___`, [[a + k1 + k2, `${10 * k1} and ${10 * k2} are tens, not ones.`], [a + 10 * k1, `That leaves out the ${10 * k2}.`]], `${a} + ${10 * k1} = ${a + 10 * k1}, then + ${10 * k2}:`, "", {}, 100); }
      case 1: { const k = int(rnd, 2, 4); return errTens(rnd, level, int(rnd, 21, Math.min(49, 89 - 10 * (k + 1))), k); }
      case 2: { const k = int(rnd, 2, 4); return sameSumT(rnd, level, int(rnd, 31, Math.min(49, 89 - 10 * k)), k); }
      case 3: { const j = int(rnd, 1, 2), k = int(rnd, j + 1, 5), x = int(rnd, 21, Math.min(49, 99 - 10 * k)); return eqQ(rnd, level, `${x} + ${10 * k} = ${x + 10 * j} + ___`, [[10 * k, `${x + 10 * j} already has ${tensW(j)} more than ${x}.`], [10 * (k + j), `${x + 10 * j} has ${tensW(j)} more than ${x}: add ${tensW(j)} fewer, not more.`]], `${x} + ${10 * k} = ${x + 10 * k}:`, "", {}, 100); }
      case 4: { const k1 = int(rnd, 2, 3), k2 = int(rnd, 1, 2); return tensStory(rnd, level, int(rnd, 21, 99 - 10 * (k1 + k2)), k1, k2); }
      default: { const k = int(rnd, 2, 4), j = int(rnd, 1, 2), x = int(rnd, 21, 99 - 10 * (k + j)), s = x + 10 * (k + j); return eqQ(rnd, level, `${x} + ___ + ${10 * j} = ${s}`, [[k, `The missing number is tens: ${tensW(k)} is ${10 * k}.`], [s - x, `That leaves out the ${10 * j}.`]], `${x} + ${10 * j} = ${x + 10 * j}, and ${s} ${M} ${x + 10 * j} = ${10 * k}:`, "", {}, 100); }
    }
  }),
  breakOne: (rnd: Rnd): Question[] => six((i, level) => {
    const ak = (lo: number, hi: number) => { for (;;) { const a = int(rnd, lo, hi), k = int(rnd, 4, 9), u = 10 - dO(a); if (dO(a) >= 2 && u < k && u !== k - u) return [a, k]; } };
    switch (i) {
      case 0: { const [a, k] = ak(21, 59); return whichBreak(rnd, level, a, k); }
      case 1: { const [a, k] = ak(21, 59); return lineTen(rnd, level, a, k); }
      case 2: { const [a, k] = ak(41, 79), u = 10 - dO(a); return eqQ(rnd, level, `${a} + ${k} = ${up10(a)} + ___`, [[k, `${a} became ${up10(a)}: that used ${u} of the ${k}.`], [u, `${u} makes ${up10(a)}; the rest of ${k} is ${k - u}.`]], `${a} + ${u} = ${up10(a)}, and ${k} ${M} ${u} = ${k - u}:`, "", {}, 100); }
      case 3: { const [a, k] = ak(41, 79); return fixBreak(rnd, level, a, k); }
      case 4: { for (;;) { const [a, k] = ak(51, 89); if (k >= 6) return revBreak(rnd, level, a, k); } }
      default: { for (;;) { const k = int(rnd, 5, 9), u = int(rnd, 2, k - 1); if (u !== k - u) return mystery(rnd, level, int(rnd, 5, 8), k, u); } }
    }
  }),
  breakTwo: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = two(rnd, [45, 75]); return afterTens(rnd, level, a, b); }
      case 1: { const [a, b] = two(rnd, [45, 75]); return eqQ(rnd, level, `${a} + ${b} = ${10 * dT(a)} + ${10 * dT(b)} + ${dO(a)} + ___`, [[b, `${b} is ${10 * dT(b)} + ${dO(b)}: the ${10 * dT(b)} is already there.`], [dO(b) + 10, `Only the ones of ${b} are missing: ${dO(b)}.`]], `${b} is ${10 * dT(b)} + ${dO(b)}:`, "", {}, 100); }
      case 2: { for (;;) { const [a, b] = two(rnd, [55, 90], true); if (dT(b) !== dO(b)) return showBoth(rnd, level, a, b); } }
      case 3: { const [a, b] = two(rnd, [55, 95], true); return forgotTen(rnd, level, a, b); }
      case 4: { for (;;) { const [a, b] = two(rnd, [65, 99]), u = 10 - dO(a); if (b - u >= 11) return eqQ(rnd, level, `${a} + ${b} = ${a} + ___ + ${b - u}`, [[dO(b), `${b} is ${b - u} and ${u}: the part that makes ${up10(a)} is ${u}.`], [10 - u, `${a} needs ${u} to make ${up10(a)}, not ${10 - u}.`]], `${a} + ${u} = ${up10(a)}, and ${u} + ${b - u} = ${b}:`, "", {}, 100); } }
      default: return make100(rnd, level);
    }
  }),
  compLine: (rnd: Rnd): Question[] => six((i, level) => {
    const ab = (r: [number, number], ends = [9, 8]) => { for (;;) { const [a, b] = two(rnd, r); if (ends.includes(dO(b)) && b < 90) return [a, b]; } };
    switch (i) {
      case 0: { const [a, b] = ab([40, 70], [9]); return compLand(rnd, level, a, b); }
      case 1: { const [a, b] = ab([45, 75]); return compAdded(rnd, level, a, b); }
      case 2: { const [a, b] = ab([55, 85]); return compBack(rnd, level, a, b); }
      case 3: { const [a, b] = ab([55, 85]); return compWhich(rnd, level, a, b); }
      case 4: { const [a, b] = ab([65, 99], [9, 8, 7]); return compWhich(rnd, level, a, b); }
      default: { const [a, b] = ab([65, 99], [9, 8, 7]); return compFix(rnd, level, a, b); }
    }
  }),
  compAdd: (rnd: Rnd): Question[] => six((i, level) => {
    const ab = (r: [number, number], ends = [9, 8]) => { for (;;) { const [a, b] = two(rnd, r); if (ends.includes(dO(a)) && b - (10 - dO(a)) >= 11) return [a, b]; } };
    switch (i) {
      case 0: { const [a, b] = ab([40, 70], [9, 8]); return giveTake(rnd, level, a, b); }
      case 1: { const [a, b] = ab([45, 75]); return easySame(rnd, level, a, b); }
      case 2: { const [b, a] = ab([55, 85]); return compNext(rnd, level, a, b); }
      case 3: { const [b, a] = ab([55, 85], [7, 8, 9]); return eqMove(rnd, level, a, b); }
      case 4: { const [a, b] = ab([65, 99], [7, 8, 9]); return claimComp(rnd, level, a, b); }
      default: { const [a, b] = ab([65, 99], [6, 7, 8, 9]); return bothChange(rnd, level, a, b); }
    }
  }),
  ways: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return notWay(rnd, level, int(rnd, 45, 75));
      case 1: return pair2(rnd, level, int(rnd, 45, 75));
      case 2: return waysTens(rnd, level, 10 * int(rnd, 5, 10));
      case 3: return threeMake(rnd, level, int(rnd, 55, 85));
      case 4: { for (;;) { const a = int(rnd, 12, 40), c = int(rnd, 12, 30), b = int(rnd, 12, 45); if (a + b + c <= 99 && dO(b)) return eqQ(rnd, level, `${a} + ___ + ${c} = ${a + b + c}`, [[a + b + c - a, `That leaves out the ${c}.`], [a + b + c - c, `That leaves out the ${a}.`]], `${a} + ${c} = ${a + c}, and ${a + b + c} ${M} ${a + c} = ${b}:`, "", {}, 100); } }
      default: { for (;;) { const [a, b] = two(rnd, [65, 99]); if (dO(a) >= 6 && b - (10 - dO(a)) >= 11) return sameWay(rnd, level, a, b); } }
    }
  }),
  ioTable: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return ioBox(rnd, level, [11, 25], false);
      case 1: return ioRule(rnd, level, [11, 25]);
      case 2: return ioBox(rnd, level, [15, 35], true);
      case 3: return ioBox(rnd, level, [15, 35], false);
      case 4: return ioBox(rnd, level, [21, 45], false, true);
      default: return ioWrong(rnd, level, [21, 45]);
    }
  }),
  wordAdd: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = two(rnd, [40, 70]); return story3(rnd, level, "together", a, b, 0, true); }
      case 1: { const [a, b] = two(rnd, [45, 75], true); return story3(rnd, level, "addTo", a, b, 0, false); }
      case 2: { const [a, b] = two(rnd, [55, 85], true); return story3(rnd, level, "moreBig", a, b, 0, true); }
      case 3: { const [a, b] = two(rnd, [55, 85]); return story3(rnd, level, "start", a, b, 0, false); }
      case 4: { const x = int(rnd, 21, 38), y = int(rnd, 11, 99 - 2 * x); return story3(rnd, level, "inAll", x, Math.min(y, 29), 0, false); }
      default: { for (;;) { const l = [int(rnd, 12, 35), int(rnd, 12, 35), int(rnd, 12, 35)]; if (total(l) <= 99 && total(l) >= 60 && l.every(dO)) return story3(rnd, level, "three", l[0], l[1], l[2], false); } }
    }
  }),
  wordThree: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return threeStory(rnd, level, three9(rnd, [19, 21]), false);
      case 1: return threeStory(rnd, level, three9(rnd, [19, 22]), true);
      case 2: return threeMiss(rnd, level, three9(rnd, [20, 23]));
      case 3: return threeTen(rnd, level, three9(rnd, [16, 19], true));
      case 4: return threeCmp(rnd, level, [20, 26]);
      default: return threeGive(rnd, level, three9(rnd, [22, 26]), int(rnd, 4, 9));
    }
  }),
  writeSent: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = two(rnd, [45, 75], true); return storySent3(rnd, level, pick(rnd, ["together", "addTo"] as Kind[]), a, b, 0, "Which addition sentence tells the story?"); }
      case 1: { const [a, b] = two(rnd, [45, 75], true); return claimSum(rnd, level, a, b); }
      case 2: { const [a, b] = two(rnd, [55, 85], true); return picSent(rnd, level, "bar diagram", [a, b], { kind: "bar", parts: [a, b], ask: -1 }, [[1, 10], [0, -10]]); }
      case 3: { for (;;) { const x = int(rnd, 21, 35), y = int(rnd, 11, Math.min(29, 99 - 2 * x)); if (x !== y) return storySent3(rnd, level, "inAll", x, y, 0, "Which addition sentence shows how many they have in all?"); } }
      case 4: { const [a, b] = two(rnd, [65, 99], true); return storySent3(rnd, level, "moreBig", Math.max(a, b), Math.min(a, b), 0, "Which addition sentence is right?", true); }
      default: { const [a, b] = two(rnd, [65, 99], true); return storySent3(rnd, level, "start", a, b, 0, "Which addition sentence tells the story, with the answer in it?"); }
    }
  }),
  picSent: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = two(rnd, [40, 70], false); return picSent(rnd, level, "blocks", [a, b], blocksOf(a, b), [[1, 10], [1, 1], [0, -1]]); }
      case 1: { const l = three9(rnd, [19, 23]), ts = shuffled(rnd, PICT).slice(0, 3) as Thing[]; return picSent(rnd, level, "picture", l, rowsPic(ts, l), [[2, 1], [0, -1]]); }
      case 2: { const [a, b] = two(rnd, [50, 80], true); return picSent(rnd, level, "blocks", [a, b], blocksOf(a, b), [[1, 10], [0, 1]]); }
      case 3: { const [a, b] = two(rnd, [50, 80]); return picSent(rnd, level, "open number line", [a, b], open(a, [10 * dT(b), dO(b)], { end: true }), [[1, -dO(b)], [1, 10]]); }
      case 4: { for (;;) { const l = [int(rnd, 12, 35), int(rnd, 12, 35), int(rnd, 12, 35)]; if (total(l) <= 99 && total(l) >= 60 && l.every(dO)) return picSent(rnd, level, "bar diagram", l, { kind: "bar", parts: l, ask: -1 }, [[2, 10], [1, -1]]); } }
      default: { const [a, b] = two(rnd, [75, 99], true); return picSent(rnd, level, "blocks", [a, b], blocksOf(a, b), [[0, 10], [1, -1]]); }
    }
  }),
};

// ==== Topic 4: Fluently Add Within 100. Grade 1 Topic 10 already adds two two-digit numbers with blocks (a new rod from
// 10 cubes, tens and ones, the tens first), and Topic 3 adds with open number lines, breaking apart and compensation. Topic
// 4 goes further (Common Core 2.NBT.B.5, 2.NBT.B.6, 2.NBT.B.9, 2.OA.A.1): which additions need a trade, trades checked and
// mistakes named, column additions with the new tens written over the tens, partial sums, digits of a sum, missing
// digits, sums of exactly 100, steps in the head checked, missing numbers anywhere in a sentence, three and four two-digit
// numbers (ones that make tens, 2 new tens), stories with three and four numbers and two steps, addition sentences, and
// bar diagrams to choose and to solve with ====
const RC = (t: number, o: number) => `${t} ${t === 1 ? "rod" : "rods"} and ${o} ${o === 1 ? "cube" : "cubes"}`;
const colPic = (nums: number[], below: (number | "?")[] = ["?"], carry?: number | "?"): CountPic => ({ kind: "col", nums, below, ...(carry === undefined ? {} : { carry }) });
const onesOf = (l: number[]) => total(l.map(dO)), tensOf = (l: number[]) => total(l.map(dT));
/** A two-digit number (no ten) and a one-digit number, the sum in [s0, s1]; `carry`: the ones make a new ten (and the sum
 * is not a ten), or not. */
function twoOne(rnd: Rnd, [s0, s1]: [number, number], carry: boolean): [number, number] {
  for (;;) { const a = int(rnd, 12, 98), k = int(rnd, 2, 9), s = a + k; if (dO(a) && dO(s) && s >= s0 && s <= s1 && (dO(a) + k >= 10) === carry) return [a, k]; }
}
/** Two two-digit numbers for a picture of blocks: the sum not a ten. */
function twoB(rnd: Rnd, r: [number, number], carry: boolean): [number, number] { for (;;) { const [a, b] = two(rnd, r, carry); if (dO(a + b)) return [a, b]; } }
/** k two-digit numbers (no tens, all different) from lo to hi, the sum in [s0, s1]; `nt`: how many new tens the ones make. */
function many2(rnd: Rnd, k: number, lo: number, hi: number, [s0, s1]: [number, number], nt?: number): number[] {
  for (;;) { const l = Array.from({ length: k }, () => int(rnd, lo, hi)), s = total(l); if (s >= s0 && s <= s1 && l.every(dO) && new Set(l).size === k && (nt === undefined || Math.floor(onesOf(l) / 10) === nt)) return l; }
}
const solveN = (eq: string): number | null => { for (let x = 0; x <= 200; x++) if (holds(fillIn(eq, x))) return x; return null; };

// ---- 4-1 and 4-2: blocks (rods are tens, cubes are ones) ----
/** "Which addition needs a trade, 10 cubes for 1 new rod?" (or "no trade"): exactly one of the four. */
function needTrade(rnd: Rnd, level: Level, want: boolean, oneDigit: boolean, r: [number, number]): Question {
  const pairOf = (c: boolean) => (oneDigit ? twoOne(rnd, r, c) : two(rnd, r, c)), f = (p: number[]) => `${p[0]} + ${p[1]}`;
  const why = (p: number[]) => `${dO(p[0])} + ${dO(p[1])} = ${dO(p[0]) + dO(p[1])} cubes: ${dO(p[0]) + dO(p[1]) >= 10 ? "10 of them make a new rod" : "fewer than 10, so no new rod"}.`;
  const R = pairOf(want), w: [string, string][] = [];
  while (w.length < 3) { const p = pairOf(!want); if (!w.some(([o]) => o === f(p))) w.push([f(p), why(p)]); }
  return textQ(level, `Which addition needs ${want ? "a trade" : "no trade"}, 10 cubes for 1 new rod?`, f(R), w, `${f(R)}. ${why(R)}`);
}
/** "Ana puts the blocks for 47 and the blocks for 8 together. … How many rods and cubes are there then?" */
function rodsCubes(rnd: Rnd, level: Level, a: number, b: number): Question {
  const who = pick(rnd, NAMES), s = a + b, T = dT(a) + dT(b), O = dO(a) + dO(b), R = RC(dT(s), dO(s)), how = `${a} + ${b} = ${s}: ${R}.`;
  const cands: [string, string][] = [
    ...(O >= 10 ? [[RC(T, O), `That is before the trade: 10 of the ${O} cubes make 1 new rod.`], [RC(T, O - 10), "The 10 cubes became 1 new rod: count it with the other rods."]] as [string, string][] : []),
    ...(b < 10 ? [[RC(dT(a) + b, dO(a)), `The ${b} are cubes, not rods: they are ${onesW(b)}.`]] as [string, string][] : []),
    ...shuffled(rnd, [[RC(dT(s) + 1, dO(s)), `Count the rods again: ${how}`], ...(dO(s) < 9 ? [[RC(dT(s), dO(s) + 1), `Count the cubes again: ${how}`]] : []), [RC(dT(s), dO(s) - 1), `Count the cubes again: ${how}`], ...(dT(s) > 1 ? [[RC(dT(s) - 1, dO(s)), `Count the rods again: ${how}`]] : [])] as [string, string][]),
  ];
  return textQ(level, `${who} puts the blocks for ${a} and the blocks for ${b} together. ${who} trades 10 cubes for 1 rod if there are 10 or more. How many rods and cubes are there then?`, R, cands.filter(([o]) => !/^0 rods| 0 cubes/.test(o)),
    `${R}. ${O >= 10 ? `${dO(a)} + ${dO(b)} = ${O} cubes: 10 of them make 1 new rod, and ${dO(s)} ${dO(s) === 1 ? "is" : "are"} left. ` : ""}${how}`);
}
/** "The blocks show 47 + 8. Trade 10 cubes for 1 rod if you can. How many single cubes are left?" */
function blkLeft(rnd: Rnd, level: Level, a: number, b: number): Question {
  const s = a + b, O = dO(a) + dO(b), n = dO(s), how = `${dO(a)} + ${dO(b)} = ${O} cubes${O >= 10 ? `: 10 become a rod and ${n} are left` : ", fewer than 10: no trade"}.`;
  return numQ(level, `The blocks show ${a} + ${b}. Trade 10 cubes for 1 rod if you can. How many single cubes are left?`, n, shuffled(rnd, [
    ...(O >= 10 ? [[O, `That is before the trade: 10 of the ${O} cubes become a rod.`]] : []), [dT(s), `${dT(s)} is how many rods there are; count the cubes. ${how}`], [n + 1, `Count again: ${how}`], [n - 1, `Count again: ${how}`], [n + 2, `Count again: ${how}`]] as [number, string][]).filter(([x]) => x > 0),
  `${n}. ${how}`, { pic: blocksOf(a, b) }, 100);
}
/** "The blocks show 47 + 25. Put them together, trading if you can. How many more cubes would make the next rod?" */
function blkNext(rnd: Rnd, level: Level, a: number, b: number): Question {
  const s = a + b, n = 10 - dO(s), O = dO(a) + dO(b);
  return numQ(level, `The blocks show ${a} + ${b}. Put them together and trade 10 cubes for 1 rod if you can. How many more cubes would make the next rod?`, n, shuffled(rnd, [
    [dO(s), `${dO(s)} cubes are there; the next rod needs 10.`], [10 - dO(a), `That fills a rod with the cubes of ${a} only; put all the cubes together first.`], [n + 1, `${dO(s)} + ${n + 1} = ${dO(s) + n + 1}, not 10.`], [n - 1, `${dO(s)} + ${n - 1} = ${dO(s) + n - 1}, not 10.`], [n + 2, `${dO(s)} + ${n + 2} = ${dO(s) + n + 2}, not 10.`],
    ...(O >= 10 ? [[20 - O, `${20 - O} would make 20 cubes; after the trade there are ${dO(s)}, and 10 make a rod.`]] : [])] as [number, string][]).filter(([x]) => x > 0 && x !== n),
  `${n}. ${a} + ${b} = ${s}: ${RC(dT(s), dO(s))}, and ${dO(s)} + ${n} = 10 cubes make the next rod.`, { pic: blocksOf(a, b) }, 100);
}
/** "Kai adds 47 + 38 with blocks and gets 7 rods and 15 cubes. Kai writes 715. What is the right sum?" */
function tradeErr(rnd: Rnd, level: Level, a: number, b: number): Question {
  const who = pick(rnd, NAMES), s = a + b, T = dT(a) + dT(b), O = dO(a) + dO(b), w = Number(`${T}${O}`);
  return numQ(level, `${who} adds ${a} + ${b} with blocks and gets ${RC(T, O)}. ${who} writes ${w}. What is the right sum?`, s, shuffled(rnd, [
    [w, `${RC(T, O)} is not ${w}: ${O} cubes are 1 ten and ${onesW(O - 10)}.`], [s - 10, `${O} cubes make 1 new rod: ${RC(T + 1, O - 10)}, not ${T} rods.`], [s + 10, `Only 1 new rod comes from ${O} cubes: ${RC(T + 1, O - 10)}.`], [s + 1, `${RC(T + 1, O - 10)} is ${s}, not ${s + 1}.`], [T + O, `Rods are tens: ${T} rods are ${10 * T}, not ${T}.`]] as [number, string][]),
  `${s}. Trade 10 of the ${O} cubes for 1 rod: ${RC(T + 1, O - 10)} is ${s}.`, {}, 999);
}
/** "Lea has the blocks for 47. Lea adds some cubes and trades … Now Lea has 5 rods and 5 cubes. Which number did Lea add?" */
function blkMiss(rnd: Rnd, level: Level, a: number, b: number): Question {
  const who = pick(rnd, NAMES), s = a + b, dig = 10 * Math.abs(dT(s) - dT(a)) + Math.abs(dO(s) - dO(a));
  return numQ(level, `${who} has the blocks for ${a}. ${who} adds some ${b < 10 ? "cubes" : "rods and cubes"} and trades 10 cubes for 1 rod if there are 10 or more. Now ${who} has ${RC(dT(s), dO(s))}. Which number did ${who} add?`, b, shuffled(rnd, [
    ...(dig !== b ? [[dig, dO(s) < dO(a) ? `${dO(s)} ${dO(s) === 1 ? "cube is" : "cubes are"} fewer than ${dO(a)}: a trade was made. ${a} + ${b} = ${s}.` : `${a} + ${dig} = ${a + dig}, not ${s}.`]] : []), [s, `${s} is what ${who} has now; the ${a} were there at the start.`], [b + 10, `${a} + ${b + 10} = ${s + 10}, not ${s}.`], [b + 1, `${a} + ${b + 1} = ${s + 1}, not ${s}.`], [b - 1, `${a} + ${b - 1} = ${s - 1}, not ${s}.`]] as [number, string][]).filter(([x]) => x > 0 && x !== b),
  `${b}. ${RC(dT(s), dO(s))} is ${s}; count up from ${a} to ${s}: ${a} + ${b} = ${s}.`, {}, 100);
}
/** "Ana's blocks show 47 + 8. Ben's blocks show 39 + 15. Whose blocks make more, and how many more?" */
function cmpModels(rnd: Rnd, level: Level, p: [number, number], q: [number, number]): Question {
  const [N, P] = shuffled(rnd, NAMES), x = p[0] + p[1], y = q[0] + q[1], k = Math.abs(x - y), who = x > y ? N : P, oth = x > y ? P : N, R = (w: string, v: number) => `${w}'s, ${v} more`;
  const said = `${N}'s make ${p[0]} + ${p[1]} = ${x} and ${P}'s make ${q[0]} + ${q[1]} = ${y}`;
  return textQ(level, `${N}'s blocks show ${p[0]} + ${p[1]}. ${P}'s blocks show ${q[0]} + ${q[1]}. Whose blocks make more, and how many more?`, R(who, k), shuffled(rnd, [
    [R(oth, k), `${cap(said)}: ${who}'s make more.`], [R(who, k + 10), `${cap(said)}: ${Math.max(x, y)} ${M} ${Math.min(x, y)} = ${k}.`], ["They make the same", `${cap(said)}.`], [R(who, k + 1), `${cap(said)}: ${Math.max(x, y)} ${M} ${Math.min(x, y)} = ${k}.`]]),
  `${R(who, k)}. ${cap(said)}: ${Math.max(x, y)} ${M} ${Math.min(x, y)} = ${k}.`);
}

// ---- 4-3 and 4-4: column additions and partial sums ----
/** "Add the ones first, then the tens. What number goes in the box?" (a column addition of two to four numbers). */
function colSum(rnd: Rnd, level: Level, nums: number[]): Question {
  const s = total(nums), O = onesOf(nums), T = tensOf(nums), nt = Math.floor(O / 10), cat = Number(`${T}${O}`), how = `Ones: ${E(...nums.map(dO))} = ${O}${nt ? `: write ${dO(O)} and put ${nt} over the tens` : ""}. Tens: ${E(...nums.map(dT))}${nt ? ` and ${nt} new` : ""} make ${T + nt}.`;
  return numQ(level, "Add the ones first, then the tens. What number goes in the box?", s, shuffled(rnd, [
    ...(nt ? [[s - 10 * nt, `The ones make ${O}: ${nt === 1 ? "a new ten goes" : `${nt} new tens go`} over the tens and must be added.`], [cat, `${O} ones do not fit under the ones: write ${dO(O)} and put ${nt} over the tens.`]] : []),
    [s + 10, `${how.split(". ")[1]} The sum is ${s}, not ${s + 10}.`], [s + 1, `${how.split(". ")[0]}. The sum is ${s}, not ${s + 1}.`], [s - 1, `${how.split(". ")[0]}. The sum is ${s}, not ${s - 1}.`], ...(dO(s) && dO(s) !== dT(s) && s < 100 ? [[10 * dO(s) + dT(s), "The tens digit is on the left and the ones digit on the right."]] : [])] as [number, string][]),
  `${s}. ${how}`, { pic: colPic(nums) }, 999);
}
/** Partial sums in a column: the tens, the ones, then the two together; one of them a box. */
function partialQ(rnd: Rnd, level: Level, nums: number[], j: number): Question {
  const T = 10 * tensOf(nums), O = onesOf(nums), s = T + O, below: (number | "?")[] = [T, O, s].map((v, i) => (i === j ? "?" : v)), n = [T, O, s][j];
  const cands: [number, string][] = j === 0 ? [[T / 10, `${T / 10} is the number of tens: ${tensW(T / 10)} is ${T}.`], [T + 10, `The tens are ${E(...nums.map((v) => 10 * dT(v)))} = ${T}, not ${T + 10}.`], [T - 10, `The tens are ${E(...nums.map((v) => 10 * dT(v)))} = ${T}, not ${T - 10}.`], [s, `${s} is the sum; this box is the tens.`]]
    : j === 1 ? [[O + 1, `The ones are ${E(...nums.map(dO))} = ${O}, not ${O + 1}.`], [O - 1, `The ones are ${E(...nums.map(dO))} = ${O}, not ${O - 1}.`], [O + 10, `The ones are ${E(...nums.map(dO))} = ${O}, not ${O + 10}.`], ...(O >= 10 ? [[dO(O), `Write all the ones here: ${E(...nums.map(dO))} = ${O}.`]] : []) as [number, string][]]
    : [...(O >= 10 ? [[T + dO(O), `${T} + ${O} = ${s}: the ${O} ones hold a ten too.`]] : []) as [number, string][], [s + 10, `${T} + ${O} = ${s}, not ${s + 10}.`], [s + 1, `${T} + ${O} = ${s}, not ${s + 1}.`], [s - 1, `${T} + ${O} = ${s}, not ${s - 1}.`]];
  return numQ(level, "Partial sums: add the tens, then the ones, then the two together. What number goes in the box?", n, shuffled(rnd, cands), `${n}. Tens: ${E(...nums.map((v) => 10 * dT(v)))} = ${T}. Ones: ${E(...nums.map(dO))} = ${O}. ${T} + ${O} = ${s}.`, { pic: colPic(nums, below) }, 100);
}
/** "The ones make 23. Which number goes in the small box over the tens?" */
function colCarry(rnd: Rnd, level: Level, nums: number[]): Question {
  const O = onesOf(nums), nt = Math.floor(O / 10);
  return numQ(level, `The ones make ${O}. Which number goes in the small box over the tens?`, nt, shuffled(rnd, [
    [O, `${O} is all the ones: only the new tens go over the tens, and ${dO(O)} is written under the ones.`], [10 * nt, `${O} ones are ${tensW(nt)} and ${onesW(dO(O))}: write ${nt}, the number of new tens.`], ...(dO(O) !== nt ? [[dO(O), `${dO(O)} is written under the ones; the ${nt === 1 ? "new ten goes" : "new tens go"} on top.`]] : []), [nt + 1, `${O} ones are ${tensW(nt)} and ${onesW(dO(O))}, not ${tensW(nt + 1)}.`], [nt === 1 ? 2 : 1, `${O} ones are ${tensW(nt)} and ${onesW(dO(O))}.`]] as [number, string][]),
  `${nt}. ${O} ones are ${tensW(nt)} and ${onesW(dO(O))}: write ${dO(O)} under the ones and ${nt} over the tens.`, { pic: colPic(nums, [], "?") }, 100);
}
/** "What is the tens digit of 47 + 38?" */
function digitQ(rnd: Rnd, level: Level, a: number, b: number, which: "tens" | "ones"): Question {
  const s = a + b, O = dO(a) + dO(b), n = which === "tens" ? dT(s) : dO(s), why = `${a} + ${b} = ${s}`;
  const cands: [number, string][] = which === "tens" ? [...(O >= 10 ? [[dT(a) + dT(b), `The ones make ${O}, a new ten: ${dT(a)} + ${dT(b)} + 1 = ${dT(s)} tens.`]] as [number, string][] : []), [dO(s), `${dO(s)} is the ones digit: ${why}.`], [n + 1, `${why}: ${tensW(dT(s))}.`], [n - 1, `${why}: ${tensW(dT(s))}.`], [n + 2, `${why}: ${tensW(dT(s))}.`]]
    : [...(O >= 10 ? [[O, `${O} ones are 1 ten and ${onesW(dO(O))}: the ones digit is ${dO(O)}.`]] as [number, string][] : []), [dT(s), `${dT(s)} is the tens digit: ${why}.`], [n + 1, `${dO(a)} + ${dO(b)} = ${O}: the ones digit is ${n}.`], [Math.abs(dO(a) - dO(b)), `Add the ones, do not take them away: ${dO(a)} + ${dO(b)} = ${O}.`], [n + 2, `${dO(a)} + ${dO(b)} = ${O}: the ones digit is ${n}.`]];
  return numQ(level, `What is the ${which} digit of ${a} + ${b}?`, n, shuffled(rnd, cands).filter(([x]) => x !== n), `${n}. ${why}${which === "tens" && O >= 10 ? `: the ones made a new ten` : ""}.`, {}, 100);
}
/** "Lea adds 47 + 38 and writes 75. What did Lea do wrong?" (or nothing). */
function colErr(rnd: Rnd, level: Level, a: number, b: number): Question {
  const who = pick(rnd, NAMES), s = a + b, T = dT(a) + dT(b), O = dO(a) + dO(b);
  const all: [string, number][] = [[`${who} forgot the new ten`, s - 10], [`${who} wrote all ${O} ones under the ones`, Number(`${T}${O}`)], [`${who} added the new ten twice`, s + 10], [`Nothing: ${s} is right`, s]];
  const [ans, w] = pick(rnd, all);
  return textQ(level, `${who} adds ${a} + ${b} and writes ${w}. What did ${who} do wrong?`, ans, all.filter(([o]) => o !== ans).map(([o, v]) => [o, `That would give ${v}, not ${w}.`]),
    `${ans}. ${a} + ${b} = ${s}: the ones make ${O}, 1 new ten and ${onesW(O - 10)}.`);
}
/** "Which digit is missing? 4? + 38 = 85" (or the tens digit: "47 + ?8 = 85"). */
function missDigit(rnd: Rnd, level: Level, a: number, b: number, tens = false): Question {
  const s = a + b, n = tens ? dT(b) : dO(a), eq = tens ? `${a} + ?${dO(b)} = ${s}` : `${dT(a)}? + ${b} = ${s}`, val = (d: number) => (tens ? a + 10 * d + dO(b) : 10 * dT(a) + d + b);
  const naive = tens ? Math.abs(dT(s) - dT(a)) : Math.abs(dO(s) - dO(b));
  const ds = [...(naive !== n ? [naive] : []), ...shuffled(rnd, [n + 1, n - 1, n + 2, n - 2, n + 3, n - 3])].filter((d) => d >= 0 && d <= 9 && d !== n && !(tens && d === 0));
  return numQ(level, `Which digit is missing? ${eq}`, n, ds.map((d) => [d, d === naive && (tens ? dO(a) + dO(b) >= 10 : true) ? `${eq.replace("?", String(d))} is not true: ${val(d)}, not ${s}.${dO(a) + dO(b) >= 10 ? " The ones make a new ten." : ""}` : `${eq.replace("?", String(d))} is not true: ${val(d)}, not ${s}.`]),
    `${n}. ${eq.replace("?", String(n))}.`, {}, 9);
}
/** "What must you add to 37 to make 100?" */
function to100(rnd: Rnd, level: Level, a: number): Question {
  const n = 100 - a, both = Number(`${10 - dT(a)}${10 - dO(a)}`);
  return numQ(level, `What must you add to ${a} to make 100?`, n, shuffled(rnd, [
    ...(both !== n && both < 100 ? [[both, `${a} + ${both} = ${a + both}: the ones make 10, a new ten, so the tens need only ${9 - dT(a)} more.`]] : []), [99 - a, `${a} + ${99 - a} = 99, not 100.`], [n + 10, `${a} + ${n + 10} = ${110}, not 100.`], [n - 10, `${a} + ${n - 10} = 90, not 100.`], [n + 1, `${a} + ${n + 1} = 101, not 100.`]] as [number, string][]),
  `${n}. ${dO(a)} + ${dO(n)} = 10 ones, a new ten, and ${dT(a)} + ${dT(n)} + 1 = 10 tens: ${a} + ${n} = 100.`, {}, 100);
}
/** "Which addition makes exactly 100?" */
function exact100(rnd: Rnd, level: Level): Question {
  const x = () => { for (;;) { const v = int(rnd, 12, 78); if (dO(v)) return v; } }, a = x(), R = `${a} + ${100 - a}`;
  const sumTo = (t: number) => { for (;;) { const v = x(), u = t - v; if (u >= 11 && u <= 99 && dO(u)) return `${v} + ${u}`; } };
  const w = [110, 90, 99, 101].map(sumTo);
  return textQ(level, "Which addition makes exactly 100?", R, shuffled(rnd, w).map((o) => [o, `${o} = ${ev(o)}, not 100.`]), `${R}. The ones make 10, a new ten, and with the tens that is 10 tens: ${R} = 100.`);
}
/** "Which addition has the same sum as 34 + 52?" (one number up by k, the other down by k: 45 + 41). */
function sameSum2(rnd: Rnd, level: Level, a: number, b: number): Question {
  const s = a + b, ok = (x: number) => x >= 11 && x <= 99 && dO(x) > 0;
  const k = pick(rnd, [1, 2, 10, 11, 12, 21].filter((x) => ok(a + x) && ok(b - x)).concat([...(ok(a - 10) && ok(b + 10) ? [-10] : [])]));
  const right = `${a + k} + ${b - k}`, w = [`${a + k} + ${b + k}`, `${a + k} + ${b}`, `${a} + ${b - k}`, `${a - k} + ${b - k}`, `${a + k} + ${b - k + 10}`, `${a + k} + ${b - k - 1}`].filter((o) => termsOf(o).every(ok) && ev(o) !== s);
  return textQ(level, `Which addition has the same sum as ${a} + ${b}?`, right, shuffled(rnd, w).map((o) => [o, `${o} = ${ev(o)}, not ${s}.`]),
    `${right}. ${a + k} is ${Math.abs(k)} ${k > 0 ? "more" : "less"} than ${a}, and ${b - k} is ${Math.abs(k)} ${k > 0 ? "less" : "more"} than ${b}: both make ${s}.`);
}
/** "Mei adds 58 + 37 in steps: 58 + 30 = 88, then 88 + 7 = 95. Which step is wrong?" */
function stepWrong(rnd: Rnd, level: Level, a: number, b: number): Question {
  const who = pick(rnd, NAMES), T = 10 * dT(b), O = dO(b), kind = pick(rnd, ["first", "second", "none"] as const);
  const X = kind === "first" ? a + T + pick(rnd, [10, -10]) : a + T, Y = kind === "second" ? X + O + pick(rnd, dO(a) + O >= 10 ? [-10, 10] : [1, -1, 10]) : X + O;
  const s1 = X === a + T, s2 = Y === X + O, A = ["The first step", "The second step", "Neither: both steps are right", "Both steps"], ans = !s1 && !s2 ? A[3] : !s1 ? A[0] : !s2 ? A[1] : A[2];
  const f1 = `${a} + ${T} = ${a + T}${s1 ? "" : `, not ${X}`}`, f2 = `${X} + ${O} = ${X + O}${s2 ? "" : `, not ${Y}`}`;
  return textQ(level, `${who} adds ${a} + ${b} in steps: ${a} + ${T} = ${X}, then ${X} + ${O} = ${Y}. Which step is wrong?`, ans, A.filter((o) => o !== ans).map((o) => [o, `${f1}; ${f2}.`]), `${ans}. ${f1}; ${f2}.`);
}
/** "To add three numbers, which two have ones that make a ten?" (one pair, or none). */
function pairTen3(rnd: Rnd, level: Level, l: number[]): Question {
  const P = [[0, 1], [0, 2], [1, 2]], pr = ([i, j]: number[]) => `${l[i]} and ${l[j]}`, ok = P.filter(([i, j]) => dO(l[i]) + dO(l[j]) === 10), R = ok.length ? pr(ok[0]) : "No two of them";
  const why = ([i, j]: number[]) => `${dO(l[i])} + ${dO(l[j])} = ${dO(l[i]) + dO(l[j])}${dO(l[i]) + dO(l[j]) === 10 ? "" : ", not 10"}.`;
  return textQ(level, `To add ${E(...l)}, which two numbers have ones that make a ten?`, R, shuffled(rnd, [...P.filter((p) => pr(p) !== R).map((p) => [pr(p), `The ones: ${why(p)}`]), ...(ok.length ? [["No two of them", `${pr(ok[0])}: ${why(ok[0])}`]] : [])]),
    ok.length ? `${R}. The ones: ${why(ok[0])} Add them first: ${l[ok[0][0]]} + ${l[ok[0][1]]} = ${l[ok[0][0]] + l[ok[0][1]]}.` : `${R}. ${P.map(why).join(" ")}`);
}
/** "To add four numbers, which two pairs have ones that make tens?" (one way, or none). */
function pairTen4(rnd: Rnd, level: Level, l: number[]): Question {
  const W = [[[0, 1], [2, 3]], [[0, 2], [1, 3]], [[0, 3], [1, 2]]], pr = (w: number[][]) => w.map(([i, j]) => `${l[i]} and ${l[j]}`).join(", "), ten = ([i, j]: number[]) => dO(l[i]) + dO(l[j]) === 10;
  const ok = W.filter((w) => w.every(ten)), R = ok.length ? pr(ok[0]) : "No pairs do";
  const why = (w: number[][]) => w.map(([i, j]) => `${dO(l[i])} + ${dO(l[j])} = ${dO(l[i]) + dO(l[j])}`).join(" and ");
  return textQ(level, `To add ${E(...l)}, which two pairs have ones that make tens?`, R, shuffled(rnd, [...W.filter((w) => pr(w) !== R).map((w) => [pr(w), `The ones: ${why(w)}; both must make 10.`]), ...(ok.length ? [["No pairs do", `${pr(ok[0])}: ${why(ok[0])}.`]] : [])]),
    `${R}. The ones: ${why(ok[0])}. Add the pairs: ${l[ok[0][0][0]] + l[ok[0][0][1]]} + ${l[ok[0][1][0]] + l[ok[0][1][1]]} = ${total(l)}.`);
}
/** "Kai adds 38 + 27 + 19 in a column. The ones make 24, and Kai writes 1 over the tens. What is the right sum?" */
function carryErr(rnd: Rnd, level: Level, l: number[]): Question {
  const who = pick(rnd, NAMES), s = total(l), O = onesOf(l), nt = Math.floor(O / 10);
  return numQ(level, `${who} adds ${E(...l)} in a column. The ones make ${O}, and ${who} writes 1 over the tens. What is the right sum?`, s, shuffled(rnd, [
    [s - 10, `${O} ones are ${tensW(nt)} and ${onesW(dO(O))}: write ${nt} over the tens, not 1.`], [s + 10, `${O} ones are ${tensW(nt)}, not ${tensW(nt + 1)}: the sum is ${s}.`], [s - 20, `The ${tensW(nt)} from the ones must be added to the tens.`], [s + 1, `The sum is ${s}, not ${s + 1}.`], [s - 1, `The sum is ${s}, not ${s - 1}.`]] as [number, string][]),
  `${s}. ${O} ones are ${tensW(nt)} and ${onesW(dO(O))}: write ${dO(O)}, put ${nt} over the tens, then ${E(...l.map(dT))} + ${nt} = ${tensOf(l) + nt} tens.`, {}, 100);
}

// ---- 4-8 and 4-9: stories with three and four numbers, two steps, sentences and bar diagrams ----
const COL4 = ["red", "blue", "green", "yellow"];
const listW = (l: (number | string)[]) => l.join(", ").replace(/, ([^,]+)$/, " and $1");
/** "Ana has 24 red beads, 13 blue beads, 31 green beads and 15 yellow beads." with a question: in all, the sentence, a
 * missing colour (`miss`), or some given away (`give`). */
function colour4(rnd: Rnd, level: Level, l: number[], mode: "sum" | "sent" | "miss" | "give", k = 0): Question {
  const [N, P] = shuffled(rnd, NAMES), O = pick(rnd, COLOURED)[1], s = total(l), j = int(rnd, 0, 3), q = (m?: number) => `${N} has ${listW(l.map((v, i) => (i === m ? `some ${COL4[i]} ${O}` : `${v} ${COL4[i]} ${O}`)))}`;
  const lo = (i: number) => `That leaves out the ${l[i]} ${COL4[i]} ${O}.`;
  if (mode === "sum") return numQ(level, `${q()}. How many ${O} does ${N} have in all?`, s, shuffled(rnd, [[s - l[3], lo(3)], [s - l[0], lo(0)], [s + 10, `${E(...l)} = ${s}, not ${s + 10}.`], [s - 10, `${E(...l)} = ${s}, not ${s - 10}: the ones make ${onesOf(l)}.`], [s + 1, `${E(...l)} = ${s}, not ${s + 1}.`]]), `${s}. ${E(...l)} = ${s}.`, {}, 100);
  if (mode === "sent") { const R = `${E(...l)} = ${s}`; return textQ(level, `${q()}. Which addition sentence tells the story?`, R, shuffled(rnd, [[`${E(...l.slice(0, 3))} = ${s - l[3]}`, lo(3)], [`${E(...l)} = ${s - 10}`, `${E(...l)} = ${s}, not ${s - 10}.`], [`${E(...l)} = ${s + 1}`, `${E(...l)} = ${s}, not ${s + 1}.`], [`${E(...l.map((v, i) => (i === 1 ? v + 10 : v)))} = ${s + 10}`, `There are ${l[1]} blue ${O}, not ${l[1] + 10}.`]]), `${R}. Add the four colours.`); }
  if (mode === "miss") { const y = l[j], known = s - y; return numQ(level, `${q(j)}, ${s} ${O} in all. How many ${COL4[j]} ${O} does ${N} have?`, y, shuffled(rnd, [[known, `${known} is all the others together; take it away from ${s}.`], [y + 10, `${known} + ${y + 10} = ${s + 10}, not ${s}.`], [y - 10, `${known} + ${y - 10} = ${s - 10}, not ${s}.`], [y + 1, `${known} + ${y + 1} = ${s + 1}, not ${s}.`], [s, `${s} is all of them; the ${COL4[j]} ones are part of it.`]] as [number, string][]).filter(([x]) => x > 0), `${y}. The others make ${E(...l.filter((_, i) => i !== j))} = ${known}, and ${known} + ${y} = ${s}.`, {}, 100); }
  const n = s - k;
  return numQ(level, `${q()}. ${N} gives ${k} ${O} to ${P}. How many ${O} does ${N} have now?`, n, shuffled(rnd, [[s, `That is before ${N} gives ${k} away: take ${k} away.`], [n + 10, `${s} ${M} ${k} = ${n}, not ${n + 10}.`], [n - 10, `${s} ${M} ${k} = ${n}, not ${n - 10}.`], [n + 1, `${s} ${M} ${k} = ${n}, not ${n + 1}.`]]), `${n}. Two steps: ${E(...l)} = ${s}, then ${s} ${M} ${k} = ${n}.`, {}, 100);
}
/** "Ana reads 12 pages on Monday, 23 on Tuesday, 15 on Wednesday and 21 on Thursday. How many pages does Ana read in all?" */
function fourDays(rnd: Rnd, level: Level, l: number[]): Question {
  const N = pick(rnd, NAMES), s = total(l);
  return numQ(level, `${N} reads ${l[0]} pages on Monday, ${l[1]} on Tuesday, ${l[2]} on Wednesday and ${l[3]} on Thursday. How many pages does ${N} read in all?`, s, shuffled(rnd, [
    [s - l[3], `That leaves out Thursday's ${l[3]} pages.`], [s - l[0], `That leaves out Monday's ${l[0]} pages.`], [s - 10, `The ones make ${onesOf(l)}: ${E(...l)} = ${s}.`], [s + 10, `${E(...l)} = ${s}, not ${s + 10}.`], [s + 1, `${E(...l)} = ${s}, not ${s + 1}.`]]), `${s}. Add the four days: ${E(...l)} = ${s}.`, {}, 100);
}
/** "Ana has 24 stamps. Ben has 15 more stamps than Ana. Cal has 12 more stamps than Ben. How many stamps does Cal have?" */
function chain3(rnd: Rnd, level: Level, x: number, y: number, z: number): Question {
  const [N, P, Q] = shuffled(rnd, NAMES), O = pick(rnd, OBJ)[1], s = x + y + z;
  return numQ(level, `${N} has ${x} ${O}. ${P} has ${y} more ${O} than ${N}. ${Q} has ${z} more ${O} than ${P}. How many ${O} does ${Q} have?`, s, shuffled(rnd, [
    [x + y, `${x + y} is how many ${P} has; ${Q} has ${z} more.`], [x + z, `${Q} has ${z} more than ${P}, not than ${N}: ${P} has ${x + y}.`], [y + z, `Start from ${N}'s ${x}: ${x} + ${y} + ${z}.`], [s - 10, `${x} + ${y} + ${z} = ${s}, not ${s - 10}.`], [s + 10, `${x} + ${y} + ${z} = ${s}, not ${s + 10}.`]]),
  `${s}. Two steps: ${P} has ${x} + ${y} = ${x + y}, and ${Q} has ${x + y} + ${z} = ${s}.`, {}, 100);
}
/** "Ana has 24 and 31 marbles in two bags. Ben has 18, 12 and 25. Who has more marbles, and how many more?" */
function cmpBags(rnd: Rnd, level: Level, a: number[], b: number[]): Question {
  const [N, P] = shuffled(rnd, NAMES), O = pick(rnd, OBJ)[1], x = total(a), y = total(b), k = Math.abs(x - y), who = x > y ? N : P, oth = x > y ? P : N, R = (w: string, v: number) => `${w}, ${v} more`;
  const B = ["", "one", "two", "three", "four"], said = `${N}: ${E(...a)} = ${x}. ${P}: ${E(...b)} = ${y}.`;
  return textQ(level, `${N} has ${listW(a)} ${O} in ${B[a.length]} bags. ${P} has ${listW(b)}. Who has more ${O}, and how many more?`, R(who, k), shuffled(rnd, [
    [R(oth, k), `${said} ${who} has more.`], [R(who, k + 10), `${said} ${Math.max(x, y)} ${M} ${Math.min(x, y)} = ${k}.`], ["They have the same number", said], [R(who, k + 1), `${said} ${Math.max(x, y)} ${M} ${Math.min(x, y)} = ${k}.`]]),
  `${R(who, k)}. ${said} ${Math.max(x, y)} ${M} ${Math.min(x, y)} = ${k}.`);
}
/** "A jar holds 100 marbles. Mei has put 37 marbles in it. How many more marbles fit in the jar?" */
function jar100(rnd: Rnd, level: Level, a: number): Question {
  const N = pick(rnd, NAMES), O = pick(rnd, OBJ)[1], n = 100 - a, both = Number(`${10 - dT(a)}${10 - dO(a)}`);
  return numQ(level, `A jar holds 100 ${O}. ${N} has put ${a} ${O} in it. How many more ${O} fit in the jar?`, n, shuffled(rnd, [
    ...(both !== n && both < 100 ? [[both, `${a} + ${both} = ${a + both}, not 100: the ones make a new ten.`]] : []), [99 - a, `${a} + ${99 - a} = 99, not 100.`], [n + 10, `${a} + ${n + 10} = 110, not 100.`], [n - 10, `${a} + ${n - 10} = 90, not 100.`], [n + 1, `${a} + ${n + 1} = 101, not 100.`]] as [number, string][]),
  `${n}. Count up from ${a} to 100: ${a} + ${n} = 100.`, {}, 100);
}
/** The addition sentence of a story (its parts, then the whole), among wrong ones. */
function addSent(rnd: Rnd, level: Level, kind: Kind, x: number, y: number, z: number, question: string, writer = false): Question {
  const st = story(rnd, kind, x, y, z), n = solve(st.eq), parts = kind === "inAll" ? [x, x, y] : kind === "three" ? [x, y, z] : [x, y], R = `${E(...parts)} = ${n}`, w = pick(rnd, NAMES.filter((v) => !st.q.includes(v)));
  const ten = onesOf(parts) >= 10, pre = writer ? ` ${w} writes ${x} ${M} ${y} = ${x - y}.` : "";
  const cands: [string, string][] = shuffled(rnd, [
    [`${E(...parts)} = ${n - 10}`, `${ten ? "The ones make a new ten: " : ""}${E(...parts)} = ${n}, not ${n - 10}.`], [`${E(...parts)} = ${n + 10}`, `${E(...parts)} = ${n}, not ${n + 10}.`], [`${E(...parts)} = ${n + 1}`, `${E(...parts)} = ${n}, not ${n + 1}.`],
    ...(kind === "inAll" ? [[`${x} + ${y} = ${x + y}`, `${x + y} is only how many one of them has; add the other's ${x} too.`]] : []) as [string, string][],
    ...(kind === "three" ? [[`${x} + ${y} = ${x + y}`, `That leaves out the ${z}.`]] : []) as [string, string][],
    ...(kind !== "inAll" && kind !== "three" ? [[`${n} ${M} ${y} = ${x}`, "That is a subtraction sentence; the question asks for an addition sentence."]] : []) as [string, string][],
  ]);
  return textQ(level, `${st.q}${pre} ${question}`, R, cands, `${R}. ${st.how}${E(...parts)} = ${n}.`);
}
/** "Which bar diagram shows the story?" with two-digit numbers. */
function barPick4(rnd: Rnd, level: Level, kind: Kind, x: number, y: number): Question {
  const st = story(rnd, kind, x, y), p = st.pic, opts: Opt[] = [];
  const say = (c: CountPic) => (c.kind === "bar" ? `${c.parts.map((v, j) => (j === c.ask ? "?" : v)).join(" and ")} make ${c.ask === -1 ? "?" : total(c.parts)}` : c.kind === "barCmp" ? `${c.names[0]} ${c.ask === "big" ? "?" : c.big}, ${c.names[1]} ${c.ask === "small" ? "?" : c.small}, ${c.ask === "diff" ? "? more" : `${c.big - c.small} more`}` : "");
  opts.push({ label: say(p), pic: p, ok: true, why: "It shows the numbers of the story and puts the question mark on what the story asks." });
  const alt: CountPic[] = p.kind === "bar" ? [{ kind: "bar", parts: [p.parts[0], p.parts[1]], ask: 1 }, { kind: "bar", parts: [p.parts[0] + 10, p.parts[1]], ask: -1 }, { kind: "bar", parts: [p.parts[1], Math.abs(p.parts[0] - p.parts[1]) || 1], ask: 0 }]
    : p.kind === "barCmp" ? [{ ...p, ask: "diff", big: p.big + p.small }, { ...p, names: [p.names[1], p.names[0]], ask: "small" }, { ...p, small: p.small + 10, big: p.big + 10 }] : [];
  for (const c of alt) { const l = say(c); if (!opts.some((o) => o.label === l)) opts.push({ label: l, pic: c, ok: false, why: c.kind === "bar" && p.kind === "bar" && total(c.parts) !== total(p.parts) ? `Its numbers do not fit the story: the whole is ${total(p.parts)}.` : "It does not show the story: check the numbers, who has more and what is asked." }); }
  return pickOne(rnd, level, `${st.q} Which bar diagram shows the story?`, opts);
}
/** "Which equation can you use to solve the story?" with two-digit numbers. */
function storyEq4(rnd: Rnd, level: Level, kind: Kind, x: number, y: number): Question {
  const st = story(rnd, kind, x, y), n = solve(st.eq), [p, q] = (st.q.match(/\d+/g) ?? []).map(Number);
  const forms = [`${p} + ${q} = ___`, `${q} + ${p} = ___`, `${p} ${M} ${q} = ___`, `${q} ${M} ${p} = ___`, `${p} + ___ = ${q}`, `___ ${M} ${p} = ${q}`, `${q} + ___ = ${p}`, `___ + ${p} = ${q}`, `${p} ${M} ___ = ${q}`, `${q} ${M} ___ = ${p}`, `___ ${M} ${q} = ${p}`];
  const ok = (e: string) => [...e.matchAll(/(\d+) − (\d+)/g)].every((m) => Number(m[1]) > Number(m[2]));
  const wrong = shuffled(rnd, forms.filter((e) => e !== st.eq && ok(e) && !holds(fillIn(e, n)) && solveN(e) !== null)).map((e) => [e, `With this equation the answer would be ${solveN(e)}, and that does not fit the story. ${cap(st.how.trim().replace(/:$/, "."))}`]);
  return textQ(level, `${st.q} Which equation can you use to solve the story?`, st.eq, wrong, `${st.eq}. ${st.how}${checked(fillIn(st.eq, n))}`);
}

const T4 = {
  modOne: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = twoOne(rnd, [20, 60], false); return blkLeft(rnd, level, a, b); }
      case 1: { const [a, b] = twoOne(rnd, [20, 60], false); return rodsCubes(rnd, level, a, b); }
      case 2: return needTrade(rnd, level, false, true, [30, 80]);
      case 3: { const [a, b] = twoOne(rnd, [40, 80], false); return blkMiss(rnd, level, a, b); }
      case 4: { const [a, b] = twoOne(rnd, [50, 99], false); return blkNext(rnd, level, a, b); }
      default: { for (;;) { const p = twoOne(rnd, [50, 99], false), q = twoOne(rnd, [50, 99], false), d = Math.abs(p[0] + p[1] - q[0] - q[1]); if (d >= 2 && d <= 9) return cmpModels(rnd, level, p, q); } }
    }
  }),
  modTwo: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = twoB(rnd, [30, 60], false); return blkLeft(rnd, level, a, b); }
      case 1: { const [a, b] = twoB(rnd, [30, 60], false); return rodsCubes(rnd, level, a, b); }
      case 2: return needTrade(rnd, level, false, false, [40, 90]);
      case 3: { const [a, b] = twoB(rnd, [50, 90], false); return blkMiss(rnd, level, a, b); }
      case 4: { const [a, b] = twoB(rnd, [60, 99], false); return blkNext(rnd, level, a, b); }
      default: { for (;;) { const p = twoB(rnd, [60, 99], false), q = twoB(rnd, [60, 99], false), d = Math.abs(p[0] + p[1] - q[0] - q[1]); if (d >= 2 && d <= 19) return cmpModels(rnd, level, p, q); } }
    }
  }),
  modOneR: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = twoOne(rnd, [20, 60], true); return blkLeft(rnd, level, a, b); }
      case 1: { const [a, b] = twoOne(rnd, [20, 60], true); return rodsCubes(rnd, level, a, b); }
      case 2: return needTrade(rnd, level, true, true, [30, 80]);
      case 3: { const [a, b] = twoOne(rnd, [40, 80], true); return blkMiss(rnd, level, a, b); }
      case 4: { const [a, b] = twoOne(rnd, [50, 99], true); return tradeErr(rnd, level, a, b); }
      default: { for (;;) { const p = twoOne(rnd, [50, 99], true), q = twoOne(rnd, [50, 99], true), d = Math.abs(p[0] + p[1] - q[0] - q[1]); if (d >= 2 && d <= 9) return cmpModels(rnd, level, p, q); } }
    }
  }),
  modTwoR: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = twoB(rnd, [30, 65], true); return rodsCubes(rnd, level, a, b); }
      case 1: { const [a, b] = twoB(rnd, [30, 65], true); return blkLeft(rnd, level, a, b); }
      case 2: return needTrade(rnd, level, true, false, [40, 90]);
      case 3: { const [a, b] = twoB(rnd, [50, 90], true); return blkNext(rnd, level, a, b); }
      case 4: { const [a, b] = twoB(rnd, [60, 99], true); return tradeErr(rnd, level, a, b); }
      default: { const [a, b] = twoB(rnd, [60, 99], true); return blkMiss(rnd, level, a, b); }
    }
  }),
  pvNo: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return colSum(rnd, level, two(rnd, [30, 60], false));
      case 1: return partialQ(rnd, level, two(rnd, [30, 60], false), 2);
      case 2: return partialQ(rnd, level, two(rnd, [40, 80], false), int(rnd, 0, 1));
      case 3: { const [a, b] = two(rnd, [40, 80], false); return digitQ(rnd, level, a, b, pick(rnd, ["tens", "ones"] as const)); }
      case 4: { const [a, b] = two(rnd, [60, 99], false); return eqQ(rnd, level, `${a} + ${b} = ${10 * (dT(a) + dT(b))} + ___`, [[dO(a), `The ones of ${b} are missing too: ${dO(a)} + ${dO(b)}.`], [b, `${10 * (dT(a) + dT(b))} already holds the tens of both numbers; only the ones are missing.`]], `${10 * dT(a)} + ${10 * dT(b)} = ${10 * (dT(a) + dT(b))}, and the ones make ${dO(a)} + ${dO(b)}:`, "", {}, 100); }
      default: { const [a, b] = two(rnd, [60, 99], false); return missDigit(rnd, level, a, b, rnd() < 0.5); }
    }
  }),
  addNo: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = two(rnd, [40, 70], false); return eqQ(rnd, level, `${a} + ${b} = ___`, [[a + dT(b) + dO(b), `${b} is ${10 * dT(b)} + ${dO(b)}: add ${tensW(dT(b))}, not ${onesW(dT(b))}.`]], `${a} + ${10 * dT(b)} = ${a + 10 * dT(b)}, then + ${dO(b)}:`, "Add in your head:", {}, 100); }
      case 1: return colSum(rnd, level, two(rnd, [50, 80], false));
      case 2: { const [a, b] = two(rnd, [55, 90], false); return stepWrong(rnd, level, a, b); }
      case 3: { const [a, b] = two(rnd, [55, 90], false); return missDigit(rnd, level, a, b, true); }
      case 4: { const [a, b] = two(rnd, [70, 99], false); return sameSum2(rnd, level, a, b); }
      default: { for (;;) { const [a, b] = two(rnd, [70, 99], false), c = int(rnd, 12, 88); if (c !== a && c !== b && a + b - c >= 11 && dO(c) && c > dO(a + b)) return eqQ(rnd, level, `${a} + ${b} = ___ + ${c}`, [[a + b + c, `Both sides must make ${a + b}: take ${c} away, do not add it.`], [a + b, `${a + b} + ${c} is more than ${a + b}.`]], `${a} + ${b} = ${a + b}, and ${a + b} ${M} ${c} = ${a + b - c}:`, "", {}, 100); } }
    }
  }),
  pvR: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return colSum(rnd, level, two(rnd, [40, 70], true));
      case 1: return partialQ(rnd, level, two(rnd, [40, 70], true), 2);
      case 2: return colCarry(rnd, level, two(rnd, [50, 85], true));
      case 3: { const [a, b] = two(rnd, [50, 85], true); return digitQ(rnd, level, a, b, pick(rnd, ["tens", "ones"] as const)); }
      case 4: { const [a, b] = two(rnd, [65, 99], true); return colErr(rnd, level, a, b); }
      default: { const [a, b] = two(rnd, [65, 99], true); return missDigit(rnd, level, a, b, rnd() < 0.5); }
    }
  }),
  addR: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = two(rnd, [40, 70], true); return eqQ(rnd, level, `${a} + ${b} = ___`, [[a + b - 10, "The ones make a new ten:"]], `${a} + ${10 * dT(b)} = ${a + 10 * dT(b)}, then + ${dO(b)}:`, "Add in your head:", {}, 100); }
      case 1: return colSum(rnd, level, two(rnd, [60, 100], true));
      case 2: return partialQ(rnd, level, two(rnd, [55, 95], true), 1);
      case 3: { const [a, b] = two(rnd, [60, 99], true); return stepWrong(rnd, level, a, b); }
      case 4: return exact100(rnd, level);
      default: { for (;;) { const a = int(rnd, 21, 79); if (dO(a)) return to100(rnd, level, a); } }
    }
  }),
  add100: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = two(rnd, [45, 75], true); return eqQ(rnd, level, `${a} + ${10 * dT(b)} + ${dO(b)} = ___`, [[a + 10 * dT(b), `That leaves out the ${dO(b)}.`], [a + b - 10, "The ones make a new ten:"]], `${a} + ${10 * dT(b)} = ${a + 10 * dT(b)}, then + ${dO(b)}:`, `Break apart ${b} to add ${a} + ${b}:`, {}, 100); }
      case 1: { for (;;) { const a = int(rnd, 21, 69); if (dO(a)) return jar100(rnd, level, a); } }
      case 2: { const [a, b] = two(rnd, [70, 100], true); return stepWrong(rnd, level, a, b); }
      case 3: { const [a, b] = two(rnd, [70, 99], true); return eqQ(rnd, level, `${a} + ${b} = ${10 * (dT(a) + dT(b))} + ___`, [[dO(a) + dO(b) - 10, `The ones are ${dO(a)} + ${dO(b)} = ${dO(a) + dO(b)}: all of them go in the blank.`], [b, `${10 * (dT(a) + dT(b))} already holds the tens of both numbers.`]], `The ones make ${dO(a)} + ${dO(b)}:`, "", {}, 100); }
      case 4: { for (;;) { const a = int(rnd, 21, 89), b = 100 - a; if (dO(a) && dT(b)) return missDigit(rnd, level, a, b, rnd() < 0.5); } }
      default: return exact100(rnd, level);
    }
  }),
  complete: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = two(rnd, [45, 80], true); return eqQ(rnd, level, `${a} + ___ = ${a + b}`, [[2 * a + b, `Adding goes past ${a + b}: count up from ${a} instead.`]], `Count up from ${a} to ${a + b}:`, "", {}, 100); }
      case 1: { const [a, b] = two(rnd, [45, 75], true); return eqQ(rnd, level, `___ + ${b} = ${a + b}`, [[a + 10, `${a + 10} + ${b} = ${a + b + 10}: the ones made a new ten, so the tens of the blank are one fewer.`]], `${a + b} ${M} ${b} = ${a}:`, "", {}, 100); }
      case 2: { for (;;) { const [a, b] = two(rnd, [55, 85], true), c = int(rnd, 12, 88); if (c !== a && c !== b && a + b - c >= 11 && dO(c)) return eqQ(rnd, level, `${a} + ${b} = ___ + ${c}`, [[a + b + c, `Both sides must make ${a + b}: take ${c} away, do not add it.`], [a + b, `${a + b} + ${c} is more than ${a + b}.`]], `${a} + ${b} = ${a + b}, and ${a + b} ${M} ${c} = ${a + b - c}:`, "", {}, 100); } }
      case 3: { const [a, b, c] = many2(rnd, 3, 11, 45, [55, 85]), s = a + b + c; return eqQ(rnd, level, `${a} + ___ + ${c} = ${s}`, [[s - a, `That leaves out the ${c}.`], [s - c, `That leaves out the ${a}.`]], `${a} + ${c} = ${a + c}, and ${s} ${M} ${a + c} = ${b}:`, "", {}, 100); }
      case 4: { for (;;) { const [a, b] = two(rnd, [65, 99], true), c = int(rnd, 11, 40), d = int(rnd, 11, 40), r = a + b - c - d; if (r >= 2 && dO(c) && dO(d) && c !== d) return eqQ(rnd, level, `${a} + ${b} = ${c} + ${d} + ___`, [[a + b - c, `That leaves out the ${d}.`], [a + b - d, `That leaves out the ${c}.`]], `${a} + ${b} = ${a + b}, ${c} + ${d} = ${c + d}, and ${a + b} ${M} ${c + d} = ${r}:`, "", {}, 100); } }
      default: { for (;;) { const x = int(rnd, 12, 39), c = int(rnd, 12, 40), s = 2 * x + c; if (s <= 99 && dO(c) && dO(x) && c !== x) return eqQ(rnd, level, `___ + ___ + ${c} = ${s}`, [[s - c, `The two blanks together make ${s - c}; each one is half of it.`], [x + 10, `Each blank is ${x}: ${x + 10} is 10 too many for each.`]], `${s} ${M} ${c} = ${s - c}, and ${x} + ${x} = ${s - c}:`, "Both blanks are the same number.", {}, 100); } }
    }
  }),
  three: (rnd: Rnd): Question[] => six((i, level) => {
    const ten3 = (r: [number, number]) => { for (;;) { const l = many2(rnd, 3, 11, 45, r); if ([[0, 1], [0, 2], [1, 2]].filter(([x, y]) => dO(l[x]) + dO(l[y]) === 10).length === 1) return l; } };
    switch (i) {
      case 0: return colSum(rnd, level, many2(rnd, 3, 11, 35, [45, 75], 1));
      case 1: return pairTen3(rnd, level, ten3([45, 80]));
      case 2: return colCarry(rnd, level, many2(rnd, 3, 11, 35, [50, 85], pick(rnd, [1, 2])));
      case 3: return partialQ(rnd, level, many2(rnd, 3, 11, 35, [50, 85], 1), int(rnd, 0, 2));
      case 4: return notSame1(rnd, level, many2(rnd, 3, 12, 40, [60, 95]));
      default: return carryErr(rnd, level, many2(rnd, 3, 11, 40, [65, 99], 2));
    }
  }),
  four: (rnd: Rnd): Question[] => six((i, level) => {
    const pairs = () => { for (;;) { const l = many2(rnd, 4, 11, 30, [60, 99]), W = [[[0, 1], [2, 3]], [[0, 2], [1, 3]], [[0, 3], [1, 2]]]; if (W.filter((w) => w.every(([x, y]) => dO(l[x]) + dO(l[y]) === 10)).length === 1) return l; } };
    switch (i) {
      case 0: return colSum(rnd, level, many2(rnd, 4, 11, 25, [50, 80], 1));
      case 1: return pairTen4(rnd, level, pairs());
      case 2: return colCarry(rnd, level, many2(rnd, 4, 11, 25, [60, 90], 2));
      case 3: return partialQ(rnd, level, many2(rnd, 4, 11, 25, [60, 90]), int(rnd, 0, 2));
      case 4: { const [a, b, c, d] = many2(rnd, 4, 11, 30, [65, 99]), s = a + b + c + d; return eqQ(rnd, level, `${a} + ${b} + ___ + ${d} = ${s}`, [[s - a - b, `That leaves out the ${d}.`], [s - d, `That leaves out the ${a} and the ${b}.`]], `${a} + ${b} + ${d} = ${a + b + d}, and ${s} ${M} ${a + b + d} = ${c}:`, "", {}, 100); }
      default: return carryErr(rnd, level, many2(rnd, 4, 11, 30, [70, 99], 2));
    }
  }),
  word3: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [x, y, z] = many2(rnd, 3, 11, 35, [45, 75]); return story3(rnd, level, "three", x, y, z, false); }
      case 1: return threeStory(rnd, level, many2(rnd, 3, 11, 35, [45, 80]), false);
      case 2: return threeStory(rnd, level, many2(rnd, 3, 11, 35, [55, 85]), true);
      case 3: return threeMiss(rnd, level, many2(rnd, 3, 11, 35, [55, 85]));
      case 4: { const [x, y, z] = many2(rnd, 3, 11, 35, [65, 99]); return chain3(rnd, level, x, y, z); }
      default: { for (;;) { const a = many2(rnd, 3, 11, 35, [60, 99]), b = many2(rnd, 3, 11, 35, [60, 99]), d = Math.abs(total(a) - total(b)); if (d >= 2 && d <= 15) return cmpBags(rnd, level, a, b); } }
    }
  }),
  word4: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return fourDays(rnd, level, many2(rnd, 4, 11, 25, [50, 80]));
      case 1: return colour4(rnd, level, many2(rnd, 4, 11, 25, [50, 85]), "sum");
      case 2: return colour4(rnd, level, many2(rnd, 4, 11, 25, [60, 90]), "sent");
      case 3: return colour4(rnd, level, many2(rnd, 4, 11, 25, [60, 90]), "miss");
      case 4: { const l = many2(rnd, 4, 11, 25, [70, 99]); return colour4(rnd, level, l, "give", int(rnd, 11, Math.min(39, total(l) - 11))); }
      default: { for (;;) { const a = many2(rnd, 2, 21, 48, [60, 99]), b = many2(rnd, 4, 11, 25, [60, 99]), d = Math.abs(total(a) - total(b)); if (d >= 2 && d <= 15) return cmpBags(rnd, level, a, b); } }
    }
  }),
  sent: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = two(rnd, [45, 75], true); return addSent(rnd, level, "together", a, b, 0, "Which addition sentence tells the story?"); }
      case 1: { const [a, b] = two(rnd, [50, 80], true); return picSent(rnd, level, "bar diagram", [a, b], { kind: "bar", parts: [a, b], ask: -1 }, [[1, 10], [0, -10]]); }
      case 2: { const [a, b] = two(rnd, [55, 85], true); return addSent(rnd, level, "startTake", a, b, 0, "Which addition sentence tells the story?"); }
      case 3: { const [a, b] = two(rnd, [60, 90], true); return addSent(rnd, level, "moreBig", Math.max(a, b), Math.min(a, b), 0, "Which addition sentence is right?", true); }
      case 4: { for (;;) { const x = int(rnd, 21, 38), y = int(rnd, 11, 29); if (x !== y && 2 * x + y <= 99 && dO(x) && dO(y)) return addSent(rnd, level, "inAll", x, y, 0, "Which addition sentence shows how many they have in all?"); } }
      default: { const [x, y, z] = many2(rnd, 3, 11, 35, [65, 99]); return addSent(rnd, level, "three", x, y, z, "Which addition sentence tells the story?"); }
    }
  }),
  model: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = two(rnd, [40, 70], true); return story3(rnd, level, "together", a, b, 0, true); }
      case 1: { const [a, b] = two(rnd, [40, 75], true); return barPick4(rnd, level, "addTo", a, b); }
      case 2: { const [a, b] = two(rnd, [55, 85], true); return story3(rnd, level, "moreBig", a, b, 0, true); }
      case 3: { const [a, b] = two(rnd, [55, 85], true); return story3(rnd, level, "startTake", a, b, 0, true); }
      case 4: { const [x, y, z] = many2(rnd, 3, 11, 35, [65, 99]); return { ...story3(rnd, level, "three", x, y, z, false), pic: { kind: "bar", parts: [x, y, z], ask: -1 } }; }
      default: { const [a, b] = two(rnd, [65, 99], true); return barPick4(rnd, level, "moreBig", a, b); }
    }
  }),
  situ: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = two(rnd, [40, 70], true); return story3(rnd, level, "addTo", a, b, 0, false); }
      case 1: { const [a, b] = two(rnd, [45, 75], true); return story3(rnd, level, "startTake", a, b, 0, false); }
      case 2: { const [a, b] = two(rnd, [55, 85], true); return story3(rnd, level, "moreBig", a, b, 0, false); }
      case 3: { for (;;) { const x = int(rnd, 21, 38), y = int(rnd, 11, 29); if (x !== y && 2 * x + y <= 99 && 2 * x + y >= 60 && dO(x) && dO(y)) return story3(rnd, level, "inAll", x, y, 0, false); } }
      case 4: { const [x, y, z] = many2(rnd, 3, 11, 35, [65, 99]); return chain3(rnd, level, x, y, z); }
      default: { const [a, b] = two(rnd, [65, 99], true); return storyEq4(rnd, level, pick(rnd, ["together", "addTo", "moreBig", "startTake"] as Kind[]), a, b); }
    }
  }),
};

// ==== Topic 5: Subtract Within 100 Using Strategies. Grade 1 Topics 11 and 16 already take away tens, subtract on the
// hundred chart (rows up, −9 and −19), take away with and without breaking a ten, break apart a one-digit number to get to a
// ten, find a missing part or start, and solve one-step stories. Topic 5 goes further (Common Core 2.NBT.B.5, 2.NBT.B.8,
// 2.NBT.B.9, 2.OA.A.1): counting back read as a subtraction, paths on the hundred chart, patterns that go down, open number
// lines back with any jumps (through a ten, a hidden stop, a jump to find, a wrong jump), a multiple of 10 in one jump and
// the same difference, counting on to subtract, checks and fact families with two-digit numbers, breaking apart read
// backwards, compensation (a ten taken away, then the extra added back; both numbers moved), ways to make a number with
// subtraction, subtraction tables, one- and two-step stories, and subtraction sentences for stories and pictures, critiqued ====
const B5 = (k: number) => `${k} ${k === 1 ? "bag" : "bags"}`;
/** a − b, both two-digit (no tens), a from a0 to a1, at least `dLo` left; `reg`: a ten must be broken (the ones of a are
 * fewer than the ones of b), or not. */
function subP(rnd: Rnd, [a0, a1]: [number, number], reg?: boolean, dLo = 11, bLo = 12): [number, number] {
  for (;;) {
    const a = int(rnd, a0, a1), b = int(rnd, bLo, Math.max(bLo, a - dLo));
    if (!dO(a) || !dO(b) || a - b < dLo || b === a - b) continue;
    if (reg !== undefined && (dO(a) < dO(b)) !== reg) continue;
    return [a, b];
  }
}
/** a − k, k one-digit and at least 2 more than the ones of a (a ten is broken; both parts 2 or more), a from a0 to a1. */
function subP1(rnd: Rnd, [a0, a1]: [number, number]): [number, number] {
  for (;;) { const a = int(rnd, a0, a1), k = int(rnd, 5, 9); if (dO(a) >= 2 && k - dO(a) >= 2 && dO(a) !== k - dO(a)) return [a, k]; }
}
/** b just under a ten (its ones 7, 8 or 9) and a − b at least 11. */
function subNear(rnd: Rnd, [a0, a1]: [number, number]): [number, number] {
  for (;;) { const a = int(rnd, a0, a1), b = int(rnd, 17, 89); if (dO(b) >= 7 && dO(a) && a - b >= 11 && a - up10(b) >= 1) return [a, b]; }
}

// ---- 5-1: one less, ten less, on the hundred chart ----
/** "Start at 86 and count back: 76, 66, 65, 64. Which subtraction did you do?" */
function countBack5(rnd: Rnd, level: Level, a: number, t: number, o: number): Question {
  const l = [...Array.from({ length: t }, (_, j) => a - 10 * (j + 1)), ...Array.from({ length: o }, (_, j) => a - 10 * t - j - 1)], b = 10 * t + o, f = (x: number) => `${a} ${M} ${x}`, end = l[l.length - 1];
  const cands: [number, string][] = [[10 * o + t, `The jumps of 10 are the tens: ${tensW(t)} and ${onesW(o)} make ${b}, not ${10 * o + t}.`], [t + o, `From ${a} to ${l[0]} is 10 less, not 1 less: ${tensW(t)} and ${onesW(o)} make ${b}.`],
    [b + 10, `It counts back by 10 only ${t === 1 ? "once" : `${t} times`}: ${tensW(t)} and ${onesW(o)} make ${b}.`], [b + 1, `From ${a} back to ${end} is ${tensW(t)} and ${onesW(o)}: ${b}, not ${b + 1}.`], [b - 1, `From ${a} back to ${end} is ${tensW(t)} and ${onesW(o)}: ${b}, not ${b - 1}.`]];
  return textQ(level, `Start at ${a} and count back: ${l.join(", ")}. Which subtraction did you do?`, f(b), shuffled(rnd, cands.filter(([x]) => x !== b && x > 0 && x < a)).map(([x, w]) => [f(x), w]), `${f(b)}. ${cap(tensW(t))} and ${onesW(o)} less: ${a} ${M} ${b} = ${a - b}.`);
}
const LESS: [string, number][] = [["1 less", -1], ["10 less", -10], ["1 more", 1], ["10 more", 10], ["11 less", -11]];
/** "Mei says 10 less than 64 is 63. What did Mei do?" */
function wrongLess(rnd: Rnd, level: Level, n: number, asked: 1 | 10): Question {
  const who = pick(rnd, NAMES), A = `${asked} less`, ops = LESS.filter(([, d]) => d !== -asked), [w, d] = pick(rnd, ops), claim = n + d;
  return textQ(level, `${who} says ${A} than ${n} is ${claim}. What did ${who} do?`, `${who} found ${w}, not ${A}`, ops.filter(([x]) => x !== w).map(([x, e]) => [`${who} found ${x}, not ${A}`, `${cap(x)} than ${n} is ${n + e}, not ${claim}.`]),
    `${who} found ${w}, not ${A}: ${w} than ${n} is ${claim}. ${cap(A)} than ${n} is ${n - asked}.`);
}
/** A part of the hundred chart (3 rows), the start shown and a box asked above it: "Which subtraction …?" */
function chartBack(rnd: Rnd, level: Level, top: [number, number]): Question {
  for (;;) {
    const from = 10 * int(rnd, ...top) + 1, kr = int(rnd, 1, 2), ar = int(rnd, 0, kr - 1), kc = int(rnd, 0, 9), ac = int(rnd, 0, 9), R = kr - ar, dc = ac - kc;
    if (!dc || Math.abs(dc) > 4) continue;
    const k = from + 10 * kr + kc, n = from + 10 * ar + ac, b = k - n, hide = Array.from({ length: 30 }, (_, j) => from + j).filter((x) => x !== k && x !== n), f = (x: number) => `${k} ${M} ${x}`;
    const path = `${R} ${R === 1 ? "row" : "rows"} up is ${10 * R} less, and ${Math.abs(dc)} ${Math.abs(dc) === 1 ? "box" : "boxes"} to the ${dc < 0 ? "left is" : "right is"} ${Math.abs(dc)} ${dc < 0 ? "less" : "more"}`;
    const cands = [...new Set([10 * R + dc, 10 * Math.abs(dc) + R, b + 10, b - 10, b + 1, b - 1])].filter((x) => x > 0 && x !== b && x < k);
    return textQ(level, "Which subtraction goes from the number shown to the box with the question mark?", f(b), shuffled(rnd, cands).map((x) => [f(x), `That lands on ${k - x}. ${cap(path)}: take away ${b}.`]), `${f(b)}. ${cap(path)}: ${k} ${M} ${b} = ${n}.`,
      { pic: { kind: "chart", hide, mark: [k], to: from + 29, from, ask: n } });
  }
}
const RULE5: [number, string][] = [[11, "10 less and 1 less"], [12, "10 less and 2 less"], [21, "20 less and 1 less"], [9, "10 less and 1 more"], [10, "10 less"], [1, "1 less"], [22, "20 less and 2 less"]];
const ruleW5 = (d: number) => RULE5.find(([x]) => x === d)![1];
/** "What comes next? 96, 85, 74, 63, ___" */
function patDown(rnd: Rnd, level: Level, d: number): Question {
  const a = int(rnd, 4 * d + 12, 99), l = [0, 1, 2, 3].map((j) => a - j * d), n = a - 4 * d, z = l[3];
  return numQ(level, `What comes next? ${l.join(", ")}, ___`, n, shuffled(rnd, [[z - 10, `${z} ${M} 10 = ${z - 10}: the rule is ${ruleW5(d)}.`], [z - 1, `${z} ${M} 1 = ${z - 1}: the rule is ${ruleW5(d)}.`], [z + d, `The numbers go down: take ${d} away, do not add it.`], [n + 10, `${z} ${M} ${d} = ${n}, not ${n + 10}.`], [n + 1, `${z} ${M} ${d} = ${n}, not ${n + 1}.`], [n - 1, `${z} ${M} ${d} = ${n}, not ${n - 1}.`]]),
    `${n}. Each number is ${ruleW5(d)} than the one before: ${z} ${M} ${d} = ${n}.`, {}, 100);
}
/** "Which rule makes the pattern 96, 85, 74, 63?" */
function patRuleDown(rnd: Rnd, level: Level, d: number): Question {
  const a = int(rnd, 3 * d + 12, 99), l = [0, 1, 2, 3].map((j) => a - j * d), r = (x: string) => `${cap(x)} each time`;
  return textQ(level, `Which rule makes the pattern ${l.join(", ")}?`, r(ruleW5(d)), shuffled(rnd, RULE5.filter(([x]) => x !== d)).map(([x, w]) => [r(w), `${cap(w)} than ${l[0]} is ${l[0] - x}, not ${l[1]}.`]), `${r(ruleW5(d))}. ${l[0]} ${M} ${d} = ${l[1]}, ${l[1]} ${M} ${d} = ${l[2]}, ${l[2]} ${M} ${d} = ${l[3]}.`);
}
/** "___ − 10 − 10 − 1 = 52" */
function missStartB(rnd: Rnd, level: Level, t: number, o: number, n: number): Question {
  const eq = `___ ${M} ${[...Array(t).fill(10), ...Array(o).fill(1)].join(` ${M} `)} = ${n}`, b = 10 * t + o;
  return eqQ(rnd, level, eq, [[n - b, "Taking away again goes below the number: add back to find the start."], [n + 10 * t, `That adds back only the tens; add back ${onesW(o)} too.`], [n + t + o, `The jumps of 10 are tens: add back ${tensW(t)} and ${onesW(o)}.`]], `${n} + ${b} = ${n + b}:`, "", {}, 100);
}

// ---- 5-2: open number lines back, and multiples of 10 ----
/** The jumps back through the ten on the way: the tens, back to the ten, the rest (the ones of b are more than those of a). */
const viaTenB = (a: number, b: number) => [-10 * dT(b), -dO(a), -(dO(b) - dO(a))];
/** "The open number line subtracts 74 − 25. Where does the last jump land?" (or with compensation: back 30, then ahead 1) */
function lineLandB(rnd: Rnd, level: Level, a: number, b: number, comp = false): Question {
  const s = a - b;
  if (comp) {
    const B = up10(b), u = B - b;
    return numQ(level, `The open number line subtracts ${a} ${M} ${b}: back ${B}, then ahead ${u}. Where does the last jump land?`, s, shuffled(rnd, [[a - B, `That is where the jump back of ${B} lands; ${B} is ${u} more than ${b}, so jump ahead ${u}.`], [a - B - u, `The last jump goes ahead, not back: ${a - B} + ${u} = ${s}.`], [s + 10, `${a} ${M} ${B} = ${a - B}, not ${a - B + 10}.`], [s - 10, `${a} ${M} ${B} = ${a - B}, not ${a - B - 10}.`], [s + 1, `${a - B} + ${u} = ${s}, not ${s + 1}.`]]),
      `${s}. ${a} ${M} ${B} = ${a - B}, then ahead ${u}: ${s}.`, { pic: open(a, [-B, u]) }, 100);
  }
  const T = 10 * dT(b), o = dO(b), reg = dO(a) < o;
  return numQ(level, `The open number line subtracts ${a} ${M} ${b}. Where does the last jump land?`, s, shuffled(rnd, [
    ...(reg ? [[s + 10, `${a - T} ${M} ${o} goes past the ten ${10 * dT(a - T)}: ${s}, not ${s + 10}.`]] as [number, string][] : []), [a - T, `That is where the jump of ${M}${T} lands; then jump back ${o} more.`], [a - dT(b) - o, `The first jump is ${tensW(dT(b))}: ${M}${T}, not ${M}${dT(b)}.`],
    [s - 10, `The jumps are ${M}${T} and ${M}${o}: ${a - T}, then ${s}, not ${s - 10}.`], [s + 1, `${a - T} ${M} ${o} = ${s}, not ${s + 1}.`], [s - 1, `${a - T} ${M} ${o} = ${s}, not ${s - 1}.`]]),
    `${s}. ${a} ${M} ${T} = ${a - T}, then ${a - T} ${M} ${o} = ${s}.`, { pic: open(a, [-T, -o]) }, 100);
}
/** "Which number was taken away from 74 on the open number line?" (the end shown). */
function lineTakenB(rnd: Rnd, level: Level, a: number, b: number, via: boolean): Question {
  const st = via ? viaTenB(a, b) : [-10 * dT(b), -dO(b)], J = st.map((x) => -x), s = a - b, rest = total(J.slice(1));
  return numQ(level, `Which number was taken away from ${a} on the open number line?`, b, shuffled(rnd, [[J[0], `That is only the first jump; take all the jumps: ${E(...J)} = ${b}.`], [rest, `That leaves out the jump of ${M}${J[0]}: ${E(...J)} = ${b}.`], [s, `${s} is where the line ends; what was taken away is the jumps: ${E(...J)} = ${b}.`],
    [b + 10, `${E(...J)} = ${b}, not ${b + 10}.`], [b - 1, `${E(...J)} = ${b}, not ${b - 1}.`], [b + 1, `${E(...J)} = ${b}, not ${b + 1}.`]]),
    `${b}. The jumps back are ${E(...J)} = ${b}: ${a} ${M} ${b} = ${s}.`, { pic: open(a, st, { end: true }) }, 100);
}
/** "One stop on the open number line has no number. Which number goes there?" (any stop, the start too). */
function stopHidden(rnd: Rnd, level: Level, a: number, st: number[], j: number): Question {
  const stops = stopsOf(a, st), n = stops[j], step = j === 0 ? (st[0] > 0 ? `${stops[1]} ${M} ${st[0]}` : `${stops[1]} + ${-st[0]}`) : st[j - 1] < 0 ? `${stops[j - 1]} ${M} ${-st[j - 1]}` : `${stops[j - 1]} + ${st[j - 1]}`;
  const back = j === 0 ? (st[0] > 0 ? stops[1] + st[0] : stops[1] + st[0]) : stops[j - 1] - st[j - 1];
  const cands: [number, string][] = [[n + 10, `${step} = ${n}, not ${n + 10}.`], [n - 10, `${step} = ${n}, not ${n - 10}.`], [n + 1, `${step} = ${n}, not ${n + 1}.`], [n - 1, `${step} = ${n}, not ${n - 1}.`],
    [back, j === 0 ? `The first jump starts at the missing stop: go from ${stops[1]} the other way, ${step} = ${n}.` : `The jump ${jumpsW([st[j - 1]])} goes ${st[j - 1] < 0 ? "back" : "ahead"}: ${step} = ${n}.`]];
  return numQ(level, "One stop on the open number line has no number. Which number goes there?", n, shuffled(rnd, cands).filter(([x]) => x > 0),
    `${n}. ${step} = ${n}${j === 0 ? `; from ${n} the jumps reach ${stops[stops.length - 1]}` : ""}.`, { pic: open(a, st, { end: true, hide: [j] }) }, 100);
}
/** "The open number line takes 27 away from 74. How big is the jump with the question mark?" */
function lineJumpB(rnd: Rnd, level: Level, a: number, b: number): Question {
  const st = viaTenB(a, b), j = int(rnd, 0, 2), k = -st[j], others = st.filter((_, x) => x !== j).map((x) => -x), rest = total(others);
  return numQ(level, `The open number line takes ${b} away from ${a}. How big is the jump with the question mark?`, k, shuffled(rnd, [[b, `${b} is all the jumps together; the others are ${E(...others)} = ${rest}.`], [k + 10, `${rest} + ${k + 10} = ${rest + k + 10}, not ${b}.`], [k + 1, `${rest} + ${k + 1} = ${b + 1}, not ${b}.`], [Math.abs(k - 10), `${rest} + ${Math.abs(k - 10)} = ${rest + Math.abs(k - 10)}, not ${b}.`], [k + 2, `${rest} + ${k + 2} = ${b + 2}, not ${b}.`]] as [number, string][]).filter(([x]) => x !== k && x > 0),
    `${k}. All the jumps take away ${b}: ${b} ${M} ${rest} = ${k}.`, { pic: open(a, st, { end: true, askStep: j }) }, 100);
}
/** "Which jumps take 27 away from 74 and stop on a ten on the way?" */
function whichViaB(rnd: Rnd, level: Level, a: number, b: number): Question {
  const [t, u, r] = viaTenB(a, b).map((x) => -x), J = (l: number[]) => jumpsW(l.map((x) => -x)), right = J([t, u, r]);
  const ok = (l: number[]) => total(l) === b && stopsOf(a, l.map((x) => -x)).slice(1, -1).some((x) => x % 10 === 0);
  const cands = shuffled(rnd, [[t, r, u], [t, u, r + 1], [t + 10, u, r], [t, u + 1, r - 1], [t, u - 1, r + 1], [t - 10, u, r], [t, u, r + 2], [t, u, r - 1]]).filter((l) => l.every((x) => x > 0) && !ok(l))
    .map((l): [string, string] => [J(l), total(l) !== b ? `${E(...l)} = ${total(l)}, not ${b}.` : `${a} ${M} ${l[0]} = ${a - l[0]}, then ${M} ${l[1]} = ${a - l[0] - l[1]}: no stop is a ten.`]);
  return textQ(level, `Which jumps take ${b} away from ${a} and stop on a ten on the way?`, right, cands, `${right}. ${a} ${M} ${t} = ${a - t}, ${M} ${u} = ${a - t - u}, a ten, ${M} ${r} = ${a - b}.`);
}
/** "Tao subtracts 74 − 25 on an open number line with a jump of −30 and a jump of −5. Is one of the jumps wrong?" */
function lineWrongB(rnd: Rnd, level: Level, a: number, b: number): Question {
  const who = pick(rnd, NAMES), T = 10 * dT(b), o = dO(b), kind = pick(rnd, ["tens", "ones", "none"] as const), s = a - b;
  const x = kind === "tens" ? pick(rnd, [T + 10, T - 10].filter((v) => v >= 10 && a - v - o > 0)) : T, y = kind === "ones" ? pick(rnd, [o + 1, o - 1, o + 2].filter((v) => v >= 1 && v <= 9)) : o;
  const F = (j: number, v: number) => `The ${M}${j === 0 ? x : y}: it should be ${M}${v}`, both = "Both jumps are right";
  const ans = kind === "tens" ? F(0, T) : kind === "ones" ? F(1, o) : both;
  const cands: [string, string][] = [[both, `${a} ${M} ${x} ${M} ${y} = ${a - x - y}, not ${s}: a jump is wrong.`],
    ...[x + 10, x - 10, x + 20].filter((v) => v >= 10 && v + y !== b && a - v - y > 0).map((v): [string, string] => [F(0, v), `With ${M}${v} the line ends at ${a - v - y}, not ${s}.`]),
    ...[y + 1, y - 1, y + 2, y - 2].filter((v) => v >= 1 && v <= 9 && x + v !== b).map((v): [string, string] => [F(1, v), `With ${M}${v} the line ends at ${a - x - v}, not ${s}.`])];
  return textQ(level, `${who} subtracts ${a} ${M} ${b} on an open number line with a jump of ${M}${x} and a jump of ${M}${y}. Is one of the jumps wrong?`, ans, shuffled(rnd, cands), `${ans}. ${b} is ${tensW(dT(b))} and ${onesW(o)}: jumps of ${M}${T} and ${M}${o} end at ${s}.`);
}
/** "The open number line takes 40 away from 76 in one jump. Where does it land?" */
function oneJumpT(rnd: Rnd, level: Level, a: number, k: number): Question {
  const s = a - 10 * k;
  return numQ(level, `The open number line takes ${10 * k} away from ${a} in one jump. Where does it land?`, s, shuffled(rnd, [[a - k, `${10 * k} is ${tensW(k)}, not ${onesW(k)}: ${a} ${M} ${10 * k} = ${s}.`], [s + 10, `${tensW(dT(a))} take away ${tensW(k)} is ${tensW(dT(a) - k)}: ${s}, not ${s + 10}.`], [s - 10, `${tensW(dT(a))} take away ${tensW(k)} is ${tensW(dT(a) - k)}: ${s}, not ${s - 10}.`], [s + 1, `Only the tens change; the ${onesW(dO(a))} stay: ${s}.`], [a + 10 * k, `The jump goes back: take ${10 * k} away, do not add it.`]]),
    `${s}. ${cap(tensW(dT(a)))} take away ${tensW(k)} is ${tensW(dT(a) - k)}, and the ${onesW(dO(a))} stay: ${s}.`, { pic: open(a, [-10 * k]) }, 100);
}
/** "What is the tens digit of 76 − 40?" (or the ones digit). */
function digitSubT(rnd: Rnd, level: Level, a: number, k: number, which: "tens" | "ones"): Question {
  const t = dT(a), o = dO(a), n = which === "tens" ? t - k : o, why = `${a} ${M} ${10 * k} = ${a - 10 * k}`;
  const cands: [number, string][] = which === "tens" ? [[t, `Taking away tens changes the tens digit: ${why}.`], [o, `${o} is the ones digit: ${why}.`], [n + 1, `${t} tens take away ${k} tens is ${t - k} tens: ${why}.`], [n - 1, `${t} tens take away ${k} tens is ${t - k} tens: ${why}.`], [k, `${k} is how many tens are taken away: ${why}.`]]
    : [[Math.abs(o - k), `${10 * k} has no ones: the ones digit stays ${o}. ${cap(why)}.`], [t - k, `${t - k} is the tens digit: ${why}.`], [o + 1, `The ones do not change: ${why}.`], [o - 1, `The ones do not change: ${why}.`], [0, `The ones of ${a} stay: ${why}.`], [t, `${t} is the tens digit of ${a}; the ones stay: ${why}.`], [o + 2, `The ones do not change: ${why}.`]];
  return numQ(level, `What is the ${which} digit of ${a} ${M} ${10 * k}?`, n, shuffled(rnd, cands).filter(([x]) => x !== n), `${n}. ${cap(why)}: ${which === "tens" ? `${tensW(t)} take away ${tensW(k)} is ${tensW(t - k)}` : "taking away tens leaves the ones as they are"}.`, {}, 9);
}
/** "Which subtraction has the same answer as 76 − 40?" (both numbers 10 more or 10 less). */
function sameDiffT(rnd: Rnd, level: Level, a: number, k: number): Question {
  const d = a - 10 * k, up = a + 10 <= 99 && (rnd() < 0.5 || k < 2), R = up ? `${a + 10} ${M} ${10 * (k + 1)}` : `${a - 10} ${M} ${10 * (k - 1)}`;
  const w = [`${a + 10} ${M} ${10 * k}`, `${a} ${M} ${10 * (k + 1)}`, `${a - 10} ${M} ${10 * k}`, `${a} ${M} ${10 * (k - 1)}`, `${a + 10} ${M} ${10 * (k - 1)}`, `${a - 10} ${M} ${10 * (k + 1)}`].filter((o) => { const [x, y] = termsOf(o); return y >= 10 && x <= 99 && x > y && ev(o) !== d; });
  return textQ(level, `Which subtraction has the same answer as ${a} ${M} ${10 * k}?`, R, shuffled(rnd, w).map((o) => [o, `${o} = ${ev(o)}, not ${d}: both numbers must be 10 ${up ? "more" : "less"}.`]), `${R}. Both numbers are 10 ${up ? "more" : "less"}, so the difference stays ${d}.`);
}
/** "Ana has 85 stamps. Ana gives away 2 bags of 10 stamps, then 3 more bags of 10. How many stamps does Ana have now?" */
function tensStoryB(rnd: Rnd, level: Level, a: number, k1: number, k2: number): Question {
  const N = pick(rnd, NAMES), O = pick(rnd, OBJ)[1], s = a - 10 * (k1 + k2);
  return numQ(level, `${N} has ${a} ${O}. ${N} gives away ${B5(k1)} of 10 ${O}, then ${k2} more ${k2 === 1 ? "bag" : "bags"} of 10. How many ${O} does ${N} have now?`, s, shuffled(rnd, [
    [a - k1 - k2, `Each bag has 10: ${B5(k1 + k2)} of 10 are ${10 * (k1 + k2)}, not ${k1 + k2}.`], [a - 10 * k1, `That is only the first ${B5(k1)}; then ${10 * k2} more go.`], [s + 10, `${B5(k1 + k2)} of 10 are ${10 * (k1 + k2)}: ${s}, not ${s + 10}.`], [s - 10, `${B5(k1 + k2)} of 10 are ${10 * (k1 + k2)}: ${s}, not ${s - 10}.`], [s + 1, `${a} ${M} ${10 * (k1 + k2)} = ${s}, not ${s + 1}.`]]),
    `${s}. ${cap(B5(k1 + k2))} of 10 are ${tensW(k1 + k2)}: ${a} ${M} ${10 * (k1 + k2)} = ${s}.`, {}, 100);
}
/** "Mei has 86 kites. Tao has 20 fewer kites than Mei. Kai has 30 fewer kites than Tao. How many kites does Kai have?" */
function chainLess(rnd: Rnd, level: Level, a: number, k: number, j: number): Question {
  const [N, P, Q] = shuffled(rnd, NAMES), O = pick(rnd, OBJ)[1], s = a - 10 * k - 10 * j;
  return numQ(level, `${N} has ${a} ${O}. ${P} has ${10 * k} fewer ${O} than ${N}. ${Q} has ${10 * j} fewer ${O} than ${P}. How many ${O} does ${Q} have?`, s, shuffled(rnd, [
    [a - 10 * k, `${a - 10 * k} is how many ${P} has; ${Q} has ${10 * j} fewer.`], [a - 10 * j, `${Q} has ${10 * j} fewer than ${P}, not than ${N}: ${P} has ${a - 10 * k}.`], [a - k - j, `${10 * k} and ${10 * j} are tens: take away ${tensW(k + j)}.`], [s + 10, `${a} ${M} ${10 * k} ${M} ${10 * j} = ${s}, not ${s + 10}.`], [s - 10, `${a} ${M} ${10 * k} ${M} ${10 * j} = ${s}, not ${s - 10}.`]]),
    `${s}. Two steps: ${P} has ${a} ${M} ${10 * k} = ${a - 10 * k}, and ${Q} has ${a - 10 * k} ${M} ${10 * j} = ${s}.`, {}, 100);
}

// ---- 5-3: count on to subtract, and addition with subtraction ----
/** The jumps up from b to a: to the next ten, the tens, the ones. */
const upSteps = (b: number, a: number) => [up10(b) - b, 10 * dT(a) - up10(b), dO(a)].filter((x) => x > 0);
/** b and a two-digit (no tens), at least 2 tens apart, so counting on has three jumps. */
function upPair(rnd: Rnd, [a0, a1]: [number, number]): [number, number] {
  for (;;) { const a = int(rnd, a0, a1), b = int(rnd, 12, a - 11); if (dO(a) && dO(b) && dT(a) - dT(b) >= 2 && a - b !== b) return [a, b]; }
}
/** "The jumps go from 46 to 72. What is 72 − 46?" */
function upDiff(rnd: Rnd, level: Level, a: number, b: number): Question {
  const st = upSteps(b, a), d = a - b;
  return numQ(level, `The jumps go from ${b} to ${a}. What is ${a} ${M} ${b}?`, d, shuffled(rnd, [[a, `${a} is where the jumps end; the difference is the jumps: ${E(...st)} = ${d}.`], [st[1], `That is only the jump of ${st[1]}; add all the jumps: ${E(...st)} = ${d}.`], [st[0] + st[2], `That leaves out the jump of ${st[1]}: ${E(...st)} = ${d}.`], [d + 10, `${E(...st)} = ${d}, not ${d + 10}.`], [d - 10, `${E(...st)} = ${d}, not ${d - 10}.`], [d + 1, `${E(...st)} = ${d}, not ${d + 1}.`]]),
    `${d}. Add the jumps: ${E(...st)} = ${d}.`, { pic: open(b, st, { end: true }) }, 100);
}
/** "To find 72 − 46, Lea counts on from 46 to the next ten first. How big is that first jump?" */
function firstUp(rnd: Rnd, level: Level, a: number, b: number): Question {
  const who = pick(rnd, NAMES), u = up10(b) - b;
  return numQ(level, `To find ${a} ${M} ${b}, ${who} counts on from ${b} to the next ten first. How big is that first jump?`, u, shuffled(rnd, [[dO(b), `${dO(b)} is the ones of ${b}; ${b} needs ${u} to make ${up10(b)}.`], [10 - dO(a), `${b} + ${10 - dO(a)} = ${b + 10 - dO(a)}: not a ten.`], [u + 1, `${b} + ${u + 1} = ${up10(b) + 1}: past the ten.`], [u - 1, `${b} + ${u - 1} = ${up10(b) - 1}: not yet the ten.`], [10, `${b} + 10 = ${b + 10}: not a ten.`]] as [number, string][]).filter(([x]) => x > 0 && x !== u),
    `${u}. ${b} + ${u} = ${up10(b)}, the next ten; then jump on to ${a}.`, {}, 10);
}
/** "The open number line counts on from 38 to 75. How big is the jump with the question mark?" */
function upAsk(rnd: Rnd, level: Level, a: number, b: number): Question {
  const st = upSteps(b, a), j = int(rnd, 0, st.length - 1), k = st[j], d = a - b, others = st.filter((_, x) => x !== j);
  return numQ(level, `The open number line counts on from ${b} to ${a}. How big is the jump with the question mark?`, k, shuffled(rnd, [[d, `${d} is all the jumps together; this is one of them.`], [k + 10, `${E(...others)} + ${k + 10} = ${d + 10}, not ${d}.`], [k - 10, `${E(...others)} + ${k - 10} = ${d - 10}, not ${d}.`], [k + 1, `${E(...others)} + ${k + 1} = ${d + 1}, not ${d}.`], [k - 1, `${E(...others)} + ${k - 1} = ${d - 1}, not ${d}.`]] as [number, string][]).filter(([x]) => x > 0 && x !== k),
    `${k}. From ${b} to ${a} is ${d}: ${d} ${M} ${total(others)} = ${k}.`, { pic: open(b, st, { end: true, askStep: j }) }, 100);
}
/** "Which jumps count on from 46 to 72 and stop on tens?" */
function whichUp(rnd: Rnd, level: Level, a: number, b: number): Question {
  const [u, T, o] = upSteps(b, a), d = a - b, right = jumpsW([u, T, o]);
  const ok = (l: number[]) => total(l) === d && stopsOf(b, l).slice(1, -1).every((x) => x % 10 === 0);
  const cands = shuffled(rnd, [[u + 1, T, o - 1], [u, T + 10, o], [o, T, u], [u, T, o + 1], [u - 1, T, o + 1], [u, T - 10, o], [u, T, o - 1], [u + 1, T, o], [u, T, o + 2], [u + 2, T, o - 2]]).filter((l, j, all) => l.every((x) => x > 0) && !ok(l) && all.findIndex((x) => x.join() === l.join()) === j)
    .map((l): [string, string] => [jumpsW(l), total(l) !== d ? `${E(...l)} = ${total(l)}: they do not reach ${a}.` : `${b} + ${l[0]} = ${b + l[0]}: not a ten.`]);
  return textQ(level, `Which jumps count on from ${b} to ${a} and stop on tens?`, right, cands, `${right}. ${b} + ${u} = ${up10(b)}, + ${T} = ${up10(b) + T}, + ${o} = ${a}: ${a} ${M} ${b} = ${d}.`);
}
/** "Mei has 46 stamps. How many more stamps does Mei need to have 72?" */
function storyUp(rnd: Rnd, level: Level, a: number, b: number): Question {
  const N = pick(rnd, NAMES), O = pick(rnd, OBJ)[1], d = a - b, st = upSteps(b, a);
  return numQ(level, `${N} has ${b} ${O}. How many more ${O} does ${N} need to have ${a}?`, d, shuffled(rnd, [[a, `${a} is how many ${N} wants. Count on from ${b} to ${a}.`], [a + b, `Do not add: count on from ${b} to ${a}.`], [d + 10, `Count on from ${b}: ${E(...st)} = ${d}, not ${d + 10}.`], [d - 10, `Count on from ${b}: ${E(...st)} = ${d}, not ${d - 10}.`], [d + 1, `Do not count the ${b} itself: ${E(...st)} = ${d}.`]]),
    `${d}. Count on from ${b} to ${a}: ${E(...st)} = ${d}.`, {}, 100);
}
/** "Which addition checks 72 − 46 = 26?" */
function addCheck5(rnd: Rnd, level: Level, n: number, k: number): Question {
  const r = n - k;
  return textQ(level, `Which addition checks ${n} ${M} ${k} = ${r}?`, `${r} + ${k} = ${n}`, shuffled(rnd, [[`${r} + ${k} = ${n + 10}`, `It is false: ${r} + ${k} = ${n}.`], [`${r + 1} + ${k} = ${n + 1}`, `It uses ${r + 1}: add what is left, ${r}, and what was taken, ${k}.`], [`${r} + ${k - 10} = ${n - 10}`, `It uses ${k - 10}: what was taken is ${k}.`], [`${r} + ${k} = ${n - 1}`, `It is false: ${r} + ${k} = ${n}.`]].filter(([o]) => !/(^|\s)-?\d*-|\b0\b/.test(o.replace(/ = .*/, "")) && termsOf(o.split(" = ")[0]).every((x) => x > 0)) as [string, string][]),
    `${r} + ${k} = ${n}. What is left and what was taken make what there was at the start.`);
}
/** "Three facts of a fact family: … Which fact is missing?" with two-digit numbers. */
function famMissing5(rnd: Rnd, level: Level, a: number, b: number): Question {
  const s = a + b, facts = shuffled(rnd, [`${a} + ${b} = ${s}`, `${b} + ${a} = ${s}`, `${s} ${M} ${a} = ${b}`, `${s} ${M} ${b} = ${a}`]), miss = facts[3], bump = (f: string, d: number) => f.replace(/\d+$/, (x) => String(Number(x) + d));
  return textQ(level, `Three facts of a fact family: ${facts.slice(0, 3).join(", ")}. Which fact is missing?`, miss, shuffled(rnd, [[`${Math.max(a, b)} ${M} ${Math.min(a, b)} = ${Math.abs(a - b)}`, `It is true, but it uses ${Math.abs(a - b)}: the family's numbers are ${a}, ${b} and ${s}.`], [bump(miss, 10), `It is false: ${sides(bump(miss, 10))}`], [bump(miss, -1), `It is false: ${sides(bump(miss, -1))}`]] as [string, string][]),
    `${miss}. A fact family of ${a}, ${b} and ${s} has two additions and two subtractions; this one is not in the list.`);
}
/** "46 + 26 = 72. Use it: 72 − 26 = ___" */
function useAdd(rnd: Rnd, level: Level, a: number, b: number): Question {
  const s = a + b;
  return eqQ(rnd, level, `${s} ${M} ${b} = ___`, [[b, `${s} take away ${b} leaves the other part, not ${b}.`], [s + b, "Take away, do not add."], [a + 10, `${a} + ${b} = ${s}, so the part left is ${a}.`]], `${a} + ${b} = ${s}, so`, `${a} + ${b} = ${s}. Use it:`, {}, 100);
}
/** "Which subtraction fact goes with 38 + 25 = 63?" */
function famGoes(rnd: Rnd, level: Level, a: number, b: number): Question {
  const s = a + b, [x, y] = rnd() < 0.5 ? [a, b] : [b, a], R = `${s} ${M} ${x} = ${y}`;
  return textQ(level, `Which subtraction fact goes with ${a} + ${b} = ${s}?`, R, shuffled(rnd, [[`${Math.max(a, b)} ${M} ${Math.min(a, b)} = ${Math.abs(a - b)}`, `It is true, but it uses ${Math.abs(a - b)}: the facts use ${a}, ${b} and ${s}.`], [`${s} ${M} ${x} = ${y + 10}`, `It is false: ${s} ${M} ${x} = ${y}.`], [`${s} ${M} ${x + 10} = ${y - 10}`, `It is true, but it uses ${x + 10} and ${y - 10}: the facts use ${a}, ${b} and ${s}.`], [`${s} ${M} ${x} = ${y - 1}`, `It is false: ${s} ${M} ${x} = ${y}.`]].filter(([o]) => numsIn5(o).every((v) => v > 0)) as [string, string][]),
    `${R}. ${a} + ${b} = ${s}, so ${s} take away one part leaves the other.`);
}
const numsIn5 = (o: string) => (o.match(/\d+/g) ?? []).map(Number);
/** "Mei says 72 − 46 = 36. Check with addition: is Mei right?" */
function claimSub(rnd: Rnd, level: Level, n: number, k: number): Question {
  const who = pick(rnd, NAMES), r = n - k, c = pick(rnd, [r, r + 10, r - 10, r + 1].filter((x) => x > 0)), ok = c === r, A = (y: string, v: number) => `${y}: ${k} + ${c} = ${v}`;
  const ans = ok ? A("Yes", n) : A("No", k + c);
  const w: [string, string][] = ok ? [[A("No", n + 10), `${k} + ${c} = ${n}, not ${n + 10}: ${who} is right.`], [A("No", n - 1), `${k} + ${c} = ${n}, not ${n - 1}: ${who} is right.`], [A("No", n + 1), `${k} + ${c} = ${n}, not ${n + 1}: ${who} is right.`]]
    : [[A("Yes", n), `${k} + ${c} = ${k + c}, not ${n}: ${who} is not right.`], [A("No", k + c + 10), `${k} + ${c} = ${k + c}, not ${k + c + 10}.`], [A("No", k + c - 1), `${k} + ${c} = ${k + c}, not ${k + c - 1}.`]];
  return textQ(level, `${who} says ${n} ${M} ${k} = ${c}. Check with addition: is ${who} right?`, ans, w, `${ans}. What is left and what was taken must make ${n}: ${ok ? "they do" : `${n} ${M} ${k} = ${r}`}.`);
}
/** "Which does NOT belong to the fact family of 38, 25 and 63?" */
function famNot(rnd: Rnd, level: Level, a: number, b: number): Question {
  const s = a + b, R = `${Math.max(a, b)} ${M} ${Math.min(a, b)} = ${Math.abs(a - b)}`, fam = shuffled(rnd, [`${a} + ${b} = ${s}`, `${b} + ${a} = ${s}`, `${s} ${M} ${a} = ${b}`, `${s} ${M} ${b} = ${a}`]).slice(0, 3);
  return textQ(level, `Which does NOT belong to the fact family of ${a}, ${b} and ${s}?`, R, fam.map((f) => [f, `It belongs: it is true and uses ${a}, ${b} and ${s}.`]), `${R}. It is true, but it uses ${Math.abs(a - b)}, not ${s}.`);
}

// ---- 5-4: break apart a one-digit number to subtract ----
/** "To subtract 63 − 8, Lea breaks apart 8 to get to a ten first. Which parts does Lea take away, in order?" */
function breakParts(rnd: Rnd, level: Level, a: number, k: number): Question {
  const who = pick(rnd, NAMES), u = dO(a), r = k - u, P = (x: number, y: number) => `${x}, then ${y}`;
  return textQ(level, `To subtract ${a} ${M} ${k}, ${who} breaks apart ${k} to get to a ten first. Which parts does ${who} take away, in order?`, P(u, r), shuffled(rnd, [
    [P(r, u), `${a} ${M} ${r} = ${a - r}: that is not a ten.`], [P(u + 1, r - 1), `${a} ${M} ${u + 1} = ${a - u - 1}: that is past the ten.`], [P(u - 1, r + 1), `${a} ${M} ${u - 1} = ${a - u + 1}: that is not yet the ten.`], [P(u, r + 1), `${u} and ${r + 1} make ${k + 1}, not ${k}.`], [P(u, r - 1), `${u} and ${r - 1} make ${k - 1}, not ${k}.`]].filter(([o]) => !/\b0\b/.test(o) && o !== P(u, r)) as [string, string][]),
    `${P(u, r)}. ${a} ${M} ${u} = ${a - u}, the ten; then ${a - u} ${M} ${r} = ${a - k}.`);
}
/** "The open number line takes 8 from 63 by getting to a ten first. How big is the jump with the question mark?" */
function lineTenB(rnd: Rnd, level: Level, a: number, k: number): Question {
  const u = dO(a), r = k - u;
  return numQ(level, `The open number line takes ${k} from ${a} by getting to a ten first. How big is the jump with the question mark?`, r, shuffled(rnd, [[k, `${k} is both jumps together; the first is ${u}.`], [u, `The first jump is ${u}, to ${a - u}; the rest of ${k} is ${r}.`], [r + 1, `${u} + ${r + 1} = ${k + 1}, not ${k}.`], [r + 10, `The rest of ${k} is ${r}, not ${r + 10}.`], [10 - r, `${u} + ${10 - r} = ${u + 10 - r}, not ${k}.`]] as [number, string][]).filter(([x]) => x > 0 && x !== r),
    `${r}. ${a} ${M} ${u} = ${a - u}, then ${r} more: ${u} + ${r} = ${k}.`, { pic: open(a, [-u, -r], { end: true, askStep: 1 }) }, 100);
}
/** "Which subtraction can you do by breaking apart 8 into 3 first, then 5, to get to a ten?" */
function revBreakB(rnd: Rnd, level: Level, a: number, k: number): Question {
  const u = dO(a), f = (x: number) => `${x} ${M} ${k}`;
  const w = shuffled(rnd, [a - 1, a + 1, a - 2, a + 2, a - 3, a + 3, a + 4, a - 4].filter((x) => dO(x) && dT(x) === dT(a) && dO(x) !== u && dO(x) < k));
  return textQ(level, `Which subtraction can you do by breaking apart ${k} into ${u} first, then ${k - u}, to get to a ten?`, f(a), w.map((x) => [f(x), `${x} ${M} ${u} = ${x - u}: not a ten. ${x} needs ${dO(x)} taken away first.`]), `${f(a)}. ${a} ${M} ${u} = ${a - u}, a ten; then ${a - u} ${M} ${k - u} = ${a - k}.`);
}
/** "63 − 8 = ___ − 5" (Grade 1 asks "43 − 7 = 40 − ___"; here the ten on the way is the unknown). */
function eqBreak(rnd: Rnd, level: Level, a: number, k: number): Question {
  const u = dO(a), r = k - u;
  return eqQ(rnd, level, `${a} ${M} ${k} = ___ ${M} ${r}`, [[a, `${a} ${M} ${r} takes away only part of ${k}: take the ${u} first.`], [a - u + 10, `Taking ${u} from ${a} goes down to ${a - u}, not up to ${a - u + 10}.`], [a - k, `${a - k} is the difference; the blank is the ten on the way.`]], `${k} is ${u} and ${r}, and ${a} ${M} ${u} = ${a - u}:`, "", {}, 100);
}
/** "Mei takes 8 away from a number in the 60s by breaking 8 into 3 and 5 to get to a ten. What is the difference?" */
function mysteryB(rnd: Rnd, level: Level, d: number, k: number, u: number): Question {
  const who = pick(rnd, NAMES), a = 10 * d + u, s = a - k, r = k - u;
  return numQ(level, `${who} takes ${k} away from a number in the ${d}0s by breaking ${k} into ${u} and ${r} to get to a ten. What is the difference?`, s, shuffled(rnd, [
    [10 * d, `That is the ten ${who} reaches first; then ${r} more go.`], [a, `${a} is the number; take ${k} away from it.`], [10 * d - k, `The number is not ${10 * d}: taking ${u} reaches ${10 * d}, so it is ${a}.`], [s + 10, `${10 * d} ${M} ${r} = ${s}, not ${s + 10}.`], [s + 1, `${10 * d} ${M} ${r} = ${s}, not ${s + 1}.`]]),
    `${s}. Taking ${u} reaches ${10 * d}, so the number is ${a}; ${10 * d} ${M} ${r} = ${s}.`, {}, 100);
}
/** "Ana takes 8 from 63: 63 − 3 = 60, then 60 − 5 = 45. What is the right difference?" */
function errBreak(rnd: Rnd, level: Level, a: number, k: number): Question {
  const who = pick(rnd, NAMES), u = dO(a), r = k - u, s = a - k, w = pick(rnd, [s - 10, s + 1, s - 1, a - u + r]);
  return numQ(level, `${who} takes ${k} from ${a}: ${a} ${M} ${u} = ${a - u}, then ${a - u} ${M} ${r} = ${w}. What is the right difference?`, s, shuffled(rnd, [
    [w, `${a - u} ${M} ${r} = ${s}, not ${w}.`], [a - u, `${a - u} is the ten on the way; ${r} more must go.`], [s + 10, `${a - u} ${M} ${r} = ${s}, not ${s + 10}.`], [s - 10, `Taking ${r} from ${a - u} does not take a ten: ${s}.`], [s + 1, `${a - u} ${M} ${r} = ${s}, not ${s + 1}.`], [s - 1, `${a - u} ${M} ${r} = ${s}, not ${s - 1}.`]]),
    `${s}. The first step is right; ${a - u} ${M} ${r} = ${s}.`, {}, 100);
}

// ---- 5-5: compensation ----
/** "The open number line jumps back, then ahead. Which number was taken away from 74?" */
function compTakenB(rnd: Rnd, level: Level, a: number, b: number): Question {
  const B = up10(b), u = B - b;
  return numQ(level, `The open number line jumps back, then ahead. Which number was taken away from ${a}?`, b, shuffled(rnd, [[B, `That leaves out the jump ahead: ${B} ${M} ${u} = ${b}.`], [B + u, `The jump of ${u} goes ahead, so it gives back ${u}: ${B} ${M} ${u} = ${b}.`], [a - b, `${a - b} is where the line ends; what was taken away is ${B} ${M} ${u} = ${b}.`], [b - 10, `${B} ${M} ${u} = ${b}, not ${b - 10}.`], [b + 10, `${B} ${M} ${u} = ${b}, not ${b + 10}.`]]),
    `${b}. Back ${B}, ahead ${u}: ${B} ${M} ${u} = ${b}, so ${a} ${M} ${b} = ${a - b}.`, { pic: open(a, [-B, u], { end: true }) }, 100);
}
/** "Lea subtracts 74 − 29 with a jump of −30. How far ahead is the jump with the question mark?" */
function compAheadB(rnd: Rnd, level: Level, a: number, b: number): Question {
  const who = pick(rnd, NAMES), B = up10(b), u = B - b;
  return numQ(level, `${who} subtracts ${a} ${M} ${b} with a jump of ${M}${B}. How far ahead is the jump with the question mark?`, u, shuffled(rnd, [[10 - u, `${B} ${M} ${10 - u} = ${B - 10 + u}, not ${b}.`], [u + 1, `${B} ${M} ${u + 1} = ${b - 1}, not ${b}.`], [u + 2, `${B} ${M} ${u + 2} = ${b - 2}, not ${b}.`], [u + 10, `${B} ${M} ${u + 10} = ${b - 10}, not ${b}.`]] as [number, string][]).filter(([x]) => x !== u && x > 0),
    `${u}. ${B} is ${u} more than ${b}, so jump ahead ${u}: ${a - B} + ${u} = ${a - b}.`, { pic: open(a, [-B, u], { end: true, askStep: 1 }) }, 100);
}
/** "Which jumps take 29 away from 74 with a jump of tens back, then a jump ahead?" */
function compWhichB(rnd: Rnd, level: Level, a: number, b: number): Question {
  const B = up10(b), u = B - b, right = jumpsW([-B, u]);
  const w: [string, string][] = shuffled(rnd, [[jumpsW([-B, -u]), `${B} + ${u} = ${B + u}, not ${b}: the second jump goes ahead.`], [jumpsW([-(B - 10), u]), `${B - 10} ${M} ${u} = ${B - 10 - u}, not ${b}.`], ...(a - B - 10 >= 0 ? [[jumpsW([-(B + 10), u]), `${B + 10} ${M} ${u} = ${B + 10 - u}, not ${b}.`]] as [string, string][] : []), [jumpsW([-B, 10 - u]), `${B} ${M} ${10 - u} = ${B - 10 + u}, not ${b}.`]]);
  return textQ(level, `Which jumps take ${b} away from ${a} with a jump of tens back, then a jump ahead?`, right, w.filter(([o]) => !/[+−]0\b/.test(o) && o !== right), `${right}. ${b} is ${u} less than ${B}: ${a} ${M} ${B} = ${a - B}, ahead ${u} is ${a - b}.`);
}
/** "Sam subtracts 74 − 28 with a jump of −30, then a jump of −2. Which jump is wrong?" */
function compFixB(rnd: Rnd, level: Level, a: number, b: number): Question {
  const who = pick(rnd, NAMES), B = up10(b), u = B - b, s = a - b, ans = `The ${M}${u}: it should be +${u}`;
  return textQ(level, `${who} subtracts ${a} ${M} ${b} with a jump of ${M}${B}, then a jump of ${M}${u}. Which jump is wrong?`, ans, shuffled(rnd, [
    [`The ${M}${B}: it should be ${M}${B - 10}`, `${a} ${M} ${B - 10} ${M} ${u} = ${a - B + 10 - u}, not ${s}.`], [`The ${M}${u}: it should be ${M}${10 - u}`, `${a} ${M} ${B} ${M} ${10 - u} = ${a - B - 10 + u}, not ${s}.`], ["Both jumps are right", `${a} ${M} ${B} ${M} ${u} = ${a - B - u}, not ${s}.`], [`The ${M}${B}: it should be ${M}${B + 10}`, `${a} ${M} ${B + 10} ${M} ${u} = ${a - B - 10 - u}, not ${s}.`]].filter(([o]) => !/[−]0\b/.test(o)) as [string, string][]),
    `${ans}. ${M}${B} takes away ${u} too many, so the next jump gives ${u} back: ${a - B} + ${u} = ${s}.`);
}
/** "Kai subtracts 74 − 28 by taking away 30 instead: 74 − 30 = 44. What must Kai do next?" */
function compNextB(rnd: Rnd, level: Level, a: number, b: number): Question {
  const who = pick(rnd, NAMES), B = up10(b), u = B - b, t = a - B, s = a - b, R = `Add ${u}: ${s}`;
  return textQ(level, `${who} subtracts ${a} ${M} ${b} by taking away ${B} instead: ${a} ${M} ${B} = ${t}. What must ${who} do next?`, R, shuffled(rnd, [
    [`Take away ${u}: ${t - u}`, `${B} is ${u} more than ${b}, so ${who} took away ${u} too many: add ${u} back.`], [`Nothing: ${t}`, `${who} took away ${B}, ${u} more than ${b}: add ${u} back.`], [`Add ${10 - u}: ${t + 10 - u}`, `${B} is ${u} more than ${b}, not ${10 - u} more.`]]),
    `${R}. ${B} is ${u} more than ${b}: ${t} + ${u} = ${s}.`);
}
/** "74 − 28 = 74 − 30 + ___" */
function eqComp1(rnd: Rnd, level: Level, a: number, b: number): Question {
  const B = up10(b), u = B - b;
  return eqQ(rnd, level, `${a} ${M} ${b} = ${a} ${M} ${B} + ___`, [[10 - u, `${B} is ${u} more than ${b}, not ${10 - u} more.`], [b, `Only the extra taken away comes back: ${B} ${M} ${b} = ${u}.`], [u + 10, `${B} is ${u} more than ${b}, not ${u + 10} more.`]], `${B} takes away ${u} too many, so add ${u} back:`, "", {}, 100);
}
/** "Which subtraction has the same answer as 74 − 28, and takes away a ten?" */
function sameDiffB(rnd: Rnd, level: Level, a: number, b: number): Question {
  const B = up10(b), u = B - b, d = a - b, R = `${a + u} ${M} ${B}`;
  const w = [`${a - u} ${M} ${B}`, `${a} ${M} ${B}`, `${a + u} ${M} ${B + 10}`, `${a + u + 1} ${M} ${B}`, `${a + u - 1} ${M} ${B}`].filter((o) => ev(o) !== d && termsOf(o)[0] <= 99);
  return textQ(level, `Which subtraction has the same answer as ${a} ${M} ${b}, and takes away a ten?`, R, shuffled(rnd, w).map((o) => [o, `${o} = ${ev(o)}, not ${d}: add the same number to both.`]), `${R}. Both numbers are ${u} more, so the difference stays ${d}.`);
}
/** "74 − 28 = ___ − 30" */
function eqComp2(rnd: Rnd, level: Level, a: number, b: number): Question {
  const B = up10(b), u = B - b;
  return eqQ(rnd, level, `${a} ${M} ${b} = ___ ${M} ${B}`, [[a - u, `${b} became ${B}, ${u} more: the first number must be ${u} more too, not less.`], [a, `${a} ${M} ${B} takes away ${u} too many.`]], `${b} gets ${u} more, so ${a} gets ${u} more:`, "", {}, 100);
}
/** "Ana says 83 − 47 = 86 − 50. Is Ana right?" */
function claimCompB(rnd: Rnd, level: Level, a: number, b: number): Question {
  const who = pick(rnd, NAMES), B = up10(b), u = B - b, d = a - b, c = pick(rnd, [a + u, a - u, a]), ok = c === a + u;
  const No = (x: number) => `No: ${a} ${M} ${b} = ${x} ${M} ${B}`, yes = `Yes: both sides make ${d}`;
  const ans = ok ? yes : No(a + u), all: [string, string][] = [[yes, `${c} ${M} ${B} = ${c - B}, but ${a} ${M} ${b} = ${d}.`], [No(a + u), `${who} is right: ${a + u} ${M} ${B} = ${d} too.`], [No(a - u), `${a - u} ${M} ${B} = ${a - u - B}, not ${d}.`], [No(a), `${a} ${M} ${B} = ${a - B}, not ${d}.`]];
  return textQ(level, `${who} says ${a} ${M} ${b} = ${c} ${M} ${B}. Is ${who} right?`, ans, all.filter(([o]) => o !== ans), ok ? `${yes}. Both numbers got ${u} more: ${a + u} ${M} ${B} = ${d}.` : `${ans}. ${b} got ${u} more, so ${a} must get ${u} more: ${a + u} ${M} ${B} = ${d}.`);
}
/** "To subtract 83 − 47, Mei adds 3 to both numbers. Which subtraction does Mei do, and what is the difference?" */
function bothChangeB(rnd: Rnd, level: Level, a: number, b: number): Question {
  const who = pick(rnd, NAMES), B = up10(b), u = B - b, d = a - b, R = `${a + u} ${M} ${B} = ${d}`;
  return textQ(level, `To subtract ${a} ${M} ${b}, ${who} adds ${u} to both numbers. Which subtraction does ${who} do, and what is the difference?`, R, shuffled(rnd, [
    [`${a - u} ${M} ${B} = ${d - 2 * u}`, `${who} adds ${u} to ${a} too: ${a + u}, not ${a - u}.`], [`${a} ${M} ${B} = ${d - u}`, `${who} adds ${u} to ${a} too: ${a + u}.`], [`${a + u} ${M} ${B} = ${d + 10}`, `${a + u} ${M} ${B} = ${d}, not ${d + 10}.`], [`${a + u} ${M} ${B} = ${d - 10}`, `${a + u} ${M} ${B} = ${d}, not ${d - 10}.`]]),
    `${R}. When both numbers get the same more, the difference stays ${d}.`);
}

// ---- 5-6: ways to make a number with subtraction, subtraction tables ----
/** "Which subtraction makes 36?" */
function subMakes(rnd: Rnd, level: Level, n: number): Question {
  for (;;) {
    const b = int(rnd, 12, 99 - n), a = n + b; if (!dO(b) || !dO(a) || a > 99) continue;
    const R = `${a} ${M} ${b}`, w = [`${a} ${M} ${b + 10}`, `${a + 10} ${M} ${b}`, `${a} ${M} ${b - 1}`, `${a - 1} ${M} ${b}`, `${a} ${M} ${b + 1}`].filter((o) => { const [x, y] = termsOf(o); return x <= 99 && y >= 11 && x > y; });
    return textQ(level, `Which subtraction makes ${n}?`, R, shuffled(rnd, w).map((o) => [o, `${o} = ${ev(o)}, not ${n}.`]), `${R}. ${a} ${M} ${b} = ${n}: check with addition, ${n} + ${b} = ${a}.`);
  }
}
/** "Which is NOT a way to make 36?" (three subtractions make it; one is 10 or 1 off). */
function notWayB(rnd: Rnd, level: Level, n: number): Question {
  const ways: string[] = [];
  while (ways.length < 3) { const b = int(rnd, 12, 99 - n), o = `${n + b} ${M} ${b}`; if (dO(b) && n + b <= 99 && !ways.includes(o)) ways.push(o); }
  let bad = "";
  while (!bad) { const b = int(rnd, 12, 99 - n), d = pick(rnd, [10, -10, 1]), a = n + b; if (dO(b) && a <= 99 && b + d >= 11 && b + d < a) bad = `${a} ${M} ${b + d}`; }
  return textQ(level, `Which is NOT a way to make ${n}?`, bad, ways.map((o) => [o, `${o} = ${n}: it is a way.`]), `${bad}. It makes ${ev(bad)}, not ${n}.`);
}
/** "Which two numbers have a difference of 27? 64, 37, 47, 91" */
function pairDiff(rnd: Rnd, level: Level, n: number): Question {
  for (;;) {
    const x = int(rnd, n + 12, 99), l = shuffled(rnd, [x, x - n, int(rnd, 12, 99), int(rnd, 12, 99)]);
    if (new Set(l).size < 4 || l.some((v) => v < 11)) continue;
    const pairs: [number, number][] = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]].map(([i, j]) => [Math.max(l[i], l[j]), Math.min(l[i], l[j])]);
    if (pairs.filter(([p, q]) => p - q === n).length !== 1 || pairs.some(([p, q]) => p - q === n + 10 || p - q === n - 10) === false) continue;
    const r = pairs.find(([p, q]) => p - q === n)!, w = shuffled(rnd, pairs.filter(([p, q]) => p - q !== n)).sort((p, q) => Math.abs(p[0] - p[1] - n) - Math.abs(q[0] - q[1] - n));
    return textQ(level, `Which two numbers have a difference of ${n}? ${l.join(", ")}`, `${r[0]} and ${r[1]}`, w.map(([p, q]) => [`${p} and ${q}`, `${p} ${M} ${q} = ${p - q}, not ${n}.`]), `${r[0]} and ${r[1]}. ${r[0]} ${M} ${r[1]} = ${n}.`);
  }
}
/** "Ways to make 36 with subtraction: 96 − 60, 86 − 50, ___, 66 − 30. What is missing?" */
function waysPatB(rnd: Rnd, level: Level, n: number, s: number): Question {
  for (;;) {
    const a0 = int(rnd, n + 3 * s + 11, 99), firsts = [0, 1, 2, 3].map((j) => a0 - j * s), at = int(rnd, 1, 2), f = (x: number) => `${x} ${M} ${x - n}`, x = firsts[at];
    if (firsts.some((v) => v - n < 10)) continue;
    const l = firsts.map((v, j) => (j === at ? "___" : f(v))).join(", ");
    const w: [string, string][] = [[`${x} ${M} ${x - n + 10}`, `${x} ${M} ${x - n + 10} = ${n - 10}, not ${n}.`], [`${x + (s === 1 ? 5 : 1)} ${M} ${x + (s === 1 ? 5 : 1) - n}`, `It makes ${n}, but the first numbers go down by ${s} each time: ${x}.`], [`${x} ${M} ${x - n - 1}`, `${x} ${M} ${x - n - 1} = ${n + 1}, not ${n}.`], [`${x - 1} ${M} ${x - n}`, `${x - 1} ${M} ${x - n} = ${n - 1}, not ${n}.`]];
    return textQ(level, `Ways to make ${n} with subtraction: ${l}. What is missing?`, f(x), shuffled(rnd, w.filter(([o]) => o !== f(x) && termsOf(o)[1] > 0 && termsOf(o)[0] <= 99)), `${f(x)}. Both numbers go down by ${s} each time, so the difference stays ${n}.`);
  }
}
/** "Which is a way to make 36 with three numbers?" (three-number subtractions). */
function threeWayB(rnd: Rnd, level: Level, n: number): Question {
  const mk = (m: number) => { for (;;) { const b = int(rnd, 11, 30), c = int(rnd, 11, 30), a = m + b + c; if (a <= 99 && b !== c && dO(b) && dO(c)) return `${a} ${M} ${b} ${M} ${c}`; } };
  const R = mk(n), w = [10, -10, 1].map((d) => mk(n + d)).filter((o) => ev(o) > 0);
  return textQ(level, `Which is a way to make ${n} with three numbers?`, R, w.map((o) => [o, `${o} = ${ev(o)}, not ${n}.`]), `${R}. ${termsOf(R)[0]} ${M} ${termsOf(R)[1]} = ${termsOf(R)[0] - termsOf(R)[1]}, then ${M} ${termsOf(R)[2]} = ${n}.`);
}
/** "How many ways can you make 30 by taking one of the numbers 10, 20 … 90 away from another?" */
function waysTensB(rnd: Rnd, level: Level, n: number): Question {
  const l = Array.from({ length: (90 - n) / 10 }, (_, j) => `${n + 10 * (j + 1)} ${M} ${10 * (j + 1)}`), k = l.length;
  return numQ(level, `How many ways can you make ${n} by taking one of the numbers 10, 20, 30, 40, 50, 60, 70, 80, 90 away from another one of them?`, k, shuffled(rnd, [[k + 1, `Only ${k}: ${l.join(", ")}.`], [k - 1, `There is one more: ${l.join(", ")}.`], [2 * k, `Each way is counted once: ${l.join(", ")}.`], [n / 10, `Count the subtractions, not the tens of ${n}: ${l.join(", ")}.`], [k + 2, `Only ${k}: ${l.join(", ")}.`]]),
    `${k}. ${l.join(", ")}.`, {}, 100);
}
const ioPicB = (rule: number | undefined, ins: number[], outs: number[], ask?: ["in" | "out", number]): CountPic => ({ kind: "io", op: "−", ...(rule === undefined ? {} : { rule }), ins, outs, ...(ask ? { ask } : {}) });
/** Four In numbers and a rule (take away k), every Out two-digit and not a ten; at least one In needs a ten broken. */
function ioNumsB(rnd: Rnd, r: [number, number]): [number, number[]] {
  for (;;) {
    const k = int(rnd, ...r), ins = shuffled(rnd, Array.from({ length: 99 - k - 10 }, (_, j) => j + k + 11)).slice(0, 4).sort((x, y) => x - y);
    if (dO(k) && ins.some((x) => dO(x) < dO(k)) && ins.every((x) => dO(x) && dO(x - k))) return [k, ins];
  }
}
/** "Use the rule. Which number goes in the box with the question mark?" (an Out, or with `inBox` an In). */
function ioBoxB(rnd: Rnd, level: Level, r: [number, number], inBox: boolean, findRule = false): Question {
  const [k, ins] = ioNumsB(rnd, r), outs = ins.map((x) => x - k), j = int(rnd, 0, 3), x = ins[j], y = outs[j], reg = dO(x) < dO(k);
  const n = inBox ? x : y, pic = ioPicB(findRule ? undefined : k, ins, outs, [inBox ? "in" : "out", j]), how = findRule ? `The rule is subtract ${k}: ${ins[(j + 1) % 4]} ${M} ${k} = ${outs[(j + 1) % 4]}. ` : "";
  const cands: [number, string][] = inBox ? [[y - k, "The In number is the bigger one: add the rule back, do not take it away."], [x + 10, `${x + 10} ${M} ${k} = ${y + 10}, not ${y}.`], [x - 10, `${x - 10} ${M} ${k} = ${y - 10}, not ${y}.`], [x + 1, `${x + 1} ${M} ${k} = ${y + 1}, not ${y}.`]]
    : [[y + 10, reg ? `${dO(x)} ones are fewer than ${dO(k)}: break a ten. ${x} ${M} ${k} = ${y}.` : `${x} ${M} ${k} = ${y}, not ${y + 10}.`], [y - 10, `${x} ${M} ${k} = ${y}, not ${y - 10}.`], [x - dT(k) - dO(k), `${k} is ${tensW(dT(k))} and ${onesW(dO(k))}: ${x} ${M} ${k} = ${y}.`], [x + k, "The rule takes away: do not add."], [y + 1, `${x} ${M} ${k} = ${y}, not ${y + 1}.`], [y - 1, `${x} ${M} ${k} = ${y}, not ${y - 1}.`]];
  return numQ(level, findRule ? "Find the rule first. Which number goes in the box with the question mark?" : "Use the rule. Which number goes in the box with the question mark?", n, shuffled(rnd, cands.filter(([v]) => v !== n && v > 0)),
    `${n}. ${how}${x} ${M} ${k} = ${y}.`, { pic }, 100);
}
/** "What is the rule of the table?" (subtract a number). */
function ioRuleB(rnd: Rnd, level: Level, r: [number, number]): Question {
  const [k, ins] = ioNumsB(rnd, r), outs = ins.map((x) => x - k), S = (v: number) => `Subtract ${v}`;
  return textQ(level, "What is the rule of the table?", S(k), shuffled(rnd, [[`Add ${k}`, `The Out numbers are smaller: the rule takes away. ${ins[0]} ${M} ${k} = ${outs[0]}.`], ...[k + 10, k - 10, k + 1, k - 1].filter((v) => v > 0).map((v): [string, string] => [S(v), `${ins[0]} ${M} ${v} = ${ins[0] - v}, not ${outs[0]}.`])]),
    `${S(k)}. ${ins[0]} ${M} ${k} = ${outs[0]}, ${ins[1]} ${M} ${k} = ${outs[1]}, and so on.`, { pic: ioPicB(undefined, ins, outs) });
}
/** "One Out number does not follow the rule. Which one?" */
function ioWrongB(rnd: Rnd, level: Level, r: [number, number]): Question {
  for (;;) {
    const [k, ins] = ioNumsB(rnd, r), j = int(rnd, 0, 3), outs = ins.map((x) => x - k), d = dO(ins[j]) < dO(k) ? 10 : pick(rnd, [10, 1, -1]);
    outs[j] += d;
    if (new Set(outs).size < 4 || outs[j] > 99 || outs[j] < 1) continue;
    return textQ(level, "One Out number does not follow the rule. Which one?", String(outs[j]), outs.filter((_, x) => x !== j).map((o, x) => { const i = x < j ? x : x + 1; return [String(o), `${ins[i]} ${M} ${k} = ${o}: it follows the rule.`]; }),
      `${outs[j]}. ${ins[j]} ${M} ${k} = ${ins[j] - k}, not ${outs[j]}.`, { pic: ioPicB(k, ins, outs) });
  }
}

// ---- 5-7 and 5-8: subtraction stories, sentences for stories and pictures ----
/** A Grade 2 subtraction story with two-digit numbers (the answer, its mistakes named). */
function subStory(rnd: Rnd, level: Level, kind: Kind, x: number, y: number, z = 0): Question {
  const st = story(rnd, kind, x, y, z), n = solve(st.eq), done = fillIn(st.eq, n), chk = (v: number) => `Check it in the equation: ${sides(fillIn(st.eq, v))}`;
  const c: [number, string][] = kind === "giveTwo" ? [[x - y, "That is only the first step: the second gift goes too."], [x - y + z, "Both are given away: take away both."], [x - z, `That leaves out the ${y} given first.`]]
    : kind === "bag" ? [[x - y, `That is only the first step: ${z} are put back.`], [x - y - z, `The ${z} are put back: add them, do not take them away.`]]
    : kind === "moreSmall" ? [[x + y, `"More" is about the one who has more: the other has ${y} fewer, so take away.`]]
    : [[x + y, kind === "fewer" ? "To compare, take the smaller number from the bigger one." : "Some are taken away: adding does not fit this story."]];
  const reg = kind !== "giveTwo" && kind !== "bag" && dO(x) < dO(y);
  c.push([n + 10, reg ? `The ones of ${y} are more than the ones of ${x}: break a ten. ${chk(n + 10)}` : chk(n + 10)], [n - 10, chk(n - 10)], [n + 1, chk(n + 1)], [n - 1, chk(n - 1)]);
  return numQ(level, st.q, n, c.filter(([o]) => o !== n && o > 0), `${n}. ${st.how}${checked(done)}`, { shuffle: true }, 100);
}
/** The subtraction sentence of a story (its numbers and its answer), among wrong ones; `writer`: someone wrote an addition. */
function subSent(rnd: Rnd, level: Level, kind: Kind, x: number, y: number, z: number, writer = false): Question {
  const st = story(rnd, kind, x, y, z), n = solve(st.eq), R = fillIn(st.eq, n), [L, v] = R.split(" = "), F = (d: number) => `${L} = ${Number(v) + d}`;
  const w = pick(rnd, NAMES.filter((q) => !st.q.includes(q))), pre = writer ? ` ${w} writes ${x} + ${y} = ${x + y}.` : "";
  const add = kind === "giveTwo" ? `${n} + ${y} + ${z} = ${x}` : kind === "startTake" ? `${x} + ${y} = ${n}` : kind === "fell" ? `${n} + ${y} = ${x}` : `${n} + ${y} = ${x}`;
  const cands: [string, string][] = shuffled(rnd, [[F(10), `${L} = ${v}, not ${Number(v) + 10}.`], [F(-10), `${L} = ${v}, not ${Number(v) - 10}.`], [F(1), `${L} = ${v}, not ${Number(v) + 1}.`],
    [add, "That is an addition sentence; the question asks for a subtraction sentence."],
    ...(kind === "giveTwo" ? [[`${x} ${M} ${y} = ${x - y}`, `That leaves out the ${z} given to the second friend.`]] as [string, string][] : []),
    ...(kind === "startTake" ? [[`${x} ${M} ${y} = ${x - y}`, `That takes the numbers you see away; the story asks how many there were at first: ${n}.`]] as [string, string][] : [])]);
  return textQ(level, `${st.q}${pre} Which subtraction sentence ${writer ? "is right" : "tells the story"}?`, R, cands.filter(([o]) => o !== R && !/(^|[^\d])-\d/.test(o)), `${R}. ${st.how}${checked(R)}`);
}
/** Blocks for a − b, b crossed out (rods and cubes), no ten broken. */
const blocksAway = (a: number, b: number): CountPic => ({ kind: "blocks", tens: dT(a), ones: dO(a), away: dT(b), awayOnes: dO(b) });
/** "Which subtraction sentence describes the blocks?" (or the open number line, the bar diagram, the bars). */
function picSub(rnd: Rnd, level: Level, what: string, a: number, b: number, pic: CountPic): Question {
  const d = a - b, R = `${a} ${M} ${b} = ${d}`, see = what.endsWith("s") ? "show" : "shows";
  const cands: [string, string][] = [[`${a} ${M} ${b} = ${d + 10}`, `${a} ${M} ${b} = ${d}, not ${d + 10}.`], [`${a} ${M} ${b} = ${d - 10}`, `${a} ${M} ${b} = ${d}, not ${d - 10}.`], [`${a} ${M} ${b + 10} = ${d - 10}`, `The ${what} ${see} ${b}, not ${b + 10}.`], [`${a + 10} ${M} ${b} = ${d + 10}`, `The ${what} ${see} ${a} at the start, not ${a + 10}.`], [`${a} ${M} ${b} = ${d + 1}`, `${a} ${M} ${b} = ${d}, not ${d + 1}.`]];
  return textQ(level, `Which subtraction sentence describes the ${what}?`, R, shuffled(rnd, cands).filter(([o]) => o !== R && numsIn5(o).every((x) => x > 0) && termsOf(o.split(" = ")[0])[0] <= 99), `${R}. ${what === "blocks" ? `There are ${a}, and ${b} are crossed out: ${d} are left.` : `${a} take away ${b} leaves ${d}.`}`, { pic });
}
/** "Which subtraction sentence does NOT describe the blocks?" */
function picSubNot(rnd: Rnd, level: Level, a: number, b: number): Question {
  const d = a - b, R = d - 10 >= 1 && b + 10 !== d ? `${a} ${M} ${b + 10} = ${d - 10}` : `${a} ${M} ${b + 1} = ${d - 1}`;
  return textQ(level, "Which subtraction sentence does NOT describe the blocks?", R, shuffled(rnd, [`${a} ${M} ${b} = ${d}`, `${a} ${M} ${d} = ${b}`, `${d} = ${a} ${M} ${b}`, `${b} = ${a} ${M} ${d}`]).slice(0, 3).map((o) => [o, `It describes the blocks: it uses ${a}, ${b} and ${d}.`]),
    `${R}. It is true, but ${b} are crossed out, not ${termsOf(R.split(" = ")[0])[1]}.`, { pic: blocksAway(a, b) });
}
/** a − b for crossed-out blocks: no ten broken, b has tens and ones. */
function blkPair(rnd: Rnd, [a0, a1]: [number, number]): [number, number] {
  for (;;) { const a = int(rnd, a0, a1), b = int(rnd, 11, a - 11); if (dO(b) && dO(a) > dO(b) && dT(b) < dT(a) && a - b !== b) return [a, b]; }
}

const T5 = {
  oneTen: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return countBack5(rnd, level, int(rnd, 45, 79), 1 + int(rnd, 0, 1), int(rnd, 1, 2));
      case 1: return wrongLess(rnd, level, int(rnd, 22, 88), pick(rnd, [1, 10] as const));
      case 2: return chartBack(rnd, level, [2, 4]);
      case 3: return patDown(rnd, level, pick(rnd, [11, 9]));
      case 4: return patRuleDown(rnd, level, pick(rnd, [21, 12, 22, 9]));
      default: { const t = int(rnd, 2, 3), o = int(rnd, 1, 3); return missStartB(rnd, level, t, o, int(rnd, 21, 99 - 10 * t - o)); }
    }
  }),
  lineSub: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = subP(rnd, [45, 75], false); return lineLandB(rnd, level, a, b); }
      case 1: { const [a, b] = subP(rnd, [45, 79], false); return lineTakenB(rnd, level, a, b, false); }
      case 2: { const [a, b] = subP(rnd, [55, 89], true); return stopHidden(rnd, level, a, viaTenB(a, b), 2); }
      case 3: { const [a, b] = subP(rnd, [55, 89], true); return lineJumpB(rnd, level, a, b); }
      case 4: { const [a, b] = subP(rnd, [65, 99], true); return whichViaB(rnd, level, a, b); }
      default: { const [a, b] = subP(rnd, [65, 99], undefined, 15); return lineWrongB(rnd, level, a, b); }
    }
  }),
  subTens: (rnd: Rnd): Question[] => six((i, level) => {
    const ak = (lo: number, hi: number, k0: number, k1: number): [number, number] => { for (;;) { const a = int(rnd, lo, hi), k = int(rnd, k0, k1); if (dO(a) && a - 10 * k >= 11) return [a, k]; } };
    switch (i) {
      case 0: { const [a, k] = ak(45, 79, 2, 4); return oneJumpT(rnd, level, a, k); }
      case 1: { const [a, k] = ak(45, 79, 2, 4); return digitSubT(rnd, level, a, k, pick(rnd, ["tens", "ones"] as const)); }
      case 2: { const [a, k] = ak(52, 89, 2, 5); return sameDiffT(rnd, level, a, k); }
      case 3: { const a = int(rnd, 61, 89), k1 = int(rnd, 1, 2), k2 = int(rnd, 1, 2); return dO(a) && a - 10 * (k1 + k2) >= 11 ? tensStoryB(rnd, level, a, k1, k2) : tensStoryB(rnd, level, 87, k1, k2); }
      case 4: { for (;;) { const [a, k] = ak(55, 89, 3, 6), j = int(rnd, 1, 2); if (a + 10 * j <= 99) return eqQ(rnd, level, `${a} ${M} ${10 * k} = ___ ${M} ${10 * (k + j)}`, [[a - 10 * j, `${10 * (k + j)} is ${10 * j} more than ${10 * k}, so the first number must be ${10 * j} more too, not less.`], [a, `${a} ${M} ${10 * (k + j)} takes away ${10 * j} too many.`]], `${a} ${M} ${10 * k} = ${a - 10 * k}, and ${a - 10 * k} + ${10 * (k + j)} = ${a + 10 * j}:`, "", {}, 100); } }
      default: { for (;;) { const a = int(rnd, 71, 99), k = int(rnd, 2, 4), j = int(rnd, 1, 3); if (dO(a) && a - 10 * (k + j) >= 11 && k !== j) return chainLess(rnd, level, a, k, j); } }
    }
  }),
  countOn: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = upPair(rnd, [45, 75]); return upDiff(rnd, level, a, b); }
      case 1: { const [a, b] = upPair(rnd, [45, 79]); return firstUp(rnd, level, a, b); }
      case 2: { const [a, b] = upPair(rnd, [55, 89]); return upAsk(rnd, level, a, b); }
      case 3: { const [a, b] = upPair(rnd, [55, 89]); return whichUp(rnd, level, a, b); }
      case 4: { const [a, b] = upPair(rnd, [65, 99]); return stopHidden(rnd, level, b, upSteps(b, a), 0); }
      default: { const [a, b] = upPair(rnd, [65, 99]); return storyUp(rnd, level, a, b); }
    }
  }),
  relate: (rnd: Rnd): Question[] => six((i, level) => {
    const ab = (r: [number, number]): [number, number] => { for (;;) { const [s, b] = subP(rnd, r, true); const a = s - b; if (a !== 2 * b && b !== 2 * a && Math.abs(a - b) >= 11) return [a, b]; } };
    switch (i) {
      case 0: { const [n, k] = subP(rnd, [45, 75], true, 21, 21); return addCheck5(rnd, level, n, k); }
      case 1: { const [a, b] = ab([45, 79]); return famMissing5(rnd, level, a, b); }
      case 2: { const [a, b] = ab([55, 89]); return useAdd(rnd, level, a, b); }
      case 3: { const [a, b] = ab([55, 89]); return famGoes(rnd, level, a, b); }
      case 4: { const [n, k] = subP(rnd, [65, 89], true); return claimSub(rnd, level, n, k); }
      default: { const [a, b] = ab([65, 99]); return famNot(rnd, level, a, b); }
    }
  }),
  breakOne: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, k] = subP1(rnd, [31, 59]); return breakParts(rnd, level, a, k); }
      case 1: { const [a, k] = subP1(rnd, [31, 59]); return lineTenB(rnd, level, a, k); }
      case 2: { const [a, k] = subP1(rnd, [51, 79]); return revBreakB(rnd, level, a, k); }
      case 3: { const [a, k] = subP1(rnd, [51, 79]); return eqBreak(rnd, level, a, k); }
      case 4: { const [a, k] = subP1(rnd, [61, 99]); return mysteryB(rnd, level, dT(a), k, dO(a)); }
      default: { const [a, k] = subP1(rnd, [61, 99]); return errBreak(rnd, level, a, k); }
    }
  }),
  compLine: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = subNear(rnd, [45, 79]); return lineLandB(rnd, level, a, b, true); }
      case 1: { const [a, b] = subNear(rnd, [45, 79]); return compTakenB(rnd, level, a, b); }
      case 2: { const [a, b] = subNear(rnd, [55, 89]); return compAheadB(rnd, level, a, b); }
      case 3: { const [a, b] = subNear(rnd, [55, 89]); return stopHidden(rnd, level, a, [-up10(b), up10(b) - b], 1); }
      case 4: { const [a, b] = subNear(rnd, [65, 99]); return compWhichB(rnd, level, a, b); }
      default: { const [a, b] = subNear(rnd, [65, 99]); return compFixB(rnd, level, a, b); }
    }
  }),
  compSub: (rnd: Rnd): Question[] => six((i, level) => {
    const nr = (r: [number, number]): [number, number] => { for (;;) { const [a, b] = subNear(rnd, r); if (a + up10(b) - b <= 99) return [a, b]; } };
    switch (i) {
      case 0: { const [a, b] = subNear(rnd, [45, 79]); return compNextB(rnd, level, a, b); }
      case 1: { const [a, b] = subNear(rnd, [45, 79]); return eqComp1(rnd, level, a, b); }
      case 2: { const [a, b] = nr([55, 89]); return sameDiffB(rnd, level, a, b); }
      case 3: { const [a, b] = nr([55, 89]); return eqComp2(rnd, level, a, b); }
      case 4: { const [a, b] = nr([65, 96]); return claimCompB(rnd, level, a, b); }
      default: { const [a, b] = nr([65, 96]); return bothChangeB(rnd, level, a, b); }
    }
  }),
  waysSub: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return subMakes(rnd, level, int(rnd, 21, 49));
      case 1: return notWayB(rnd, level, int(rnd, 21, 49));
      case 2: return pairDiff(rnd, level, int(rnd, 21, 49));
      case 3: return waysPatB(rnd, level, int(rnd, 21, 45), pick(rnd, [10, 1]));
      case 4: return threeWayB(rnd, level, int(rnd, 21, 45));
      default: return waysTensB(rnd, level, 10 * int(rnd, 2, 6));
    }
  }),
  ioSub: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return ioBoxB(rnd, level, [11, 25], false);
      case 1: return ioBoxB(rnd, level, [12, 29], false);
      case 2: return ioRuleB(rnd, level, [13, 35]);
      case 3: return ioBoxB(rnd, level, [13, 35], true);
      case 4: return ioBoxB(rnd, level, [21, 45], pick(rnd, [true, false]), true);
      default: return ioWrongB(rnd, level, [21, 45]);
    }
  }),
  wordSub: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = subP(rnd, [40, 70], false); return subStory(rnd, level, "takeFrom", a, b); }
      case 1: { const [a, b] = subP(rnd, [45, 75], true); return subStory(rnd, level, "fell", a, a - b); }
      case 2: { const [a, b] = subP(rnd, [55, 89], true); return subStory(rnd, level, "fewer", a, b); }
      case 3: { const [a, b] = subP(rnd, [55, 89], true); return subStory(rnd, level, "moreSmall", a, b); }
      case 4: { for (;;) { const x = int(rnd, 70, 99), y = int(rnd, 12, 35), z = int(rnd, 12, 35); if (x - y - z >= 11 && y !== z && dO(x) && dO(y) && dO(z)) return subStory(rnd, level, "giveTwo", x, y, z); } }
      default: { for (;;) { const x = int(rnd, 60, 95), y = int(rnd, 21, 45), z = int(rnd, 11, 25); if (x - y + z <= 99 && z < y && x - y >= 11 && dO(x) && dO(y) && dO(z) && z !== x - y) return subStory(rnd, level, "bag", x, y, z); } }
    }
  }),
  writeSub: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = subP(rnd, [40, 70], undefined); return subSent(rnd, level, "takeFrom", a, b, 0); }
      case 1: { const [a, b] = subP(rnd, [45, 75], undefined); return subSent(rnd, level, "fewer", a, b, 0); }
      case 2: { const [a, b] = subP(rnd, [55, 89], true); return subSent(rnd, level, "fell", a, a - b, 0); }
      case 3: { const [a, b] = subP(rnd, [55, 89], true); return subSent(rnd, level, "moreSmall", a, b, 0, true); }
      case 4: { for (;;) { const x = int(rnd, 21, 60), y = int(rnd, 12, 38); if (x + y <= 99 && x + y >= 50 && x !== y && dO(x) && dO(y)) return subSent(rnd, level, "startTake", x, y, 0); } }
      default: { for (;;) { const x = int(rnd, 70, 99), y = int(rnd, 12, 35), z = int(rnd, 12, 35); if (x - y - z >= 11 && y !== z && dO(x) && dO(y) && dO(z)) return subSent(rnd, level, "giveTwo", x, y, z); } }
    }
  }),
  picSub: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = blkPair(rnd, [35, 69]); return picSub(rnd, level, "blocks", a, b, blocksAway(a, b)); }
      case 1: { const [a, b] = subP(rnd, [45, 79], false); return picSub(rnd, level, "open number line", a, b, open(a, [-10 * dT(b), -dO(b)], { end: true })); }
      case 2: { const [a, b] = subP(rnd, [55, 89], true); return picSub(rnd, level, "bar diagram", a, b, { kind: "bar", parts: [b, a - b], ask: 1 }); }
      case 3: { const [a, b] = subP(rnd, [55, 89], true), [N, P] = shuffled(rnd, NAMES); return picSub(rnd, level, "bars", a, b, { kind: "barCmp", big: a, small: b, ask: "diff", names: [N, P] }); }
      case 4: { const [a, b] = blkPair(rnd, [55, 89]), d = a - b; return argueBoth(rnd, level, blocksAway(a, b), [a, b, d], [`${a} ${M} ${b} = ${d}`, `${a} ${M} ${d} = ${b}`, `${d} = ${a} ${M} ${b}`], [`${a} ${M} ${b} = ${d + 10}`, `${a} ${M} ${b + 1} = ${d - 1}`, `${a} ${M} ${b} = ${d - 1}`, `${a + 10} ${M} ${b} = ${d + 10}`]); }
      default: { const [a, b] = blkPair(rnd, [55, 89]); return picSubNot(rnd, level, a, b); }
    }
  }),
};

// ==== Topic 6: Fluently Subtract Within 100. Grade 1 Topics 8, 11 and 16 already break a ten into 10 ones (2 tens and 17
// ones), take away tens with rods and subtract on the hundred chart; Grade 2 Topic 5 takes away on open number lines, by
// breaking apart a one-digit number, by counting on and with compensation. Topic 6 goes further (Common Core 2.NBT.B.5,
// 2.NBT.B.9, 2.OA.A.1): when a rod or a ten must be broken and why, blocks after the break (rods and cubes), what was
// crossed out, the mistakes children make (the small ones taken from the big ones, the broken ten kept or lost) named,
// column subtractions with the broken ten written over the tens, tens and ones taken away by place value, missing digits,
// partial differences (a two-digit number broken apart, stopping on a ten, and the wrong step), differences compared,
// missing numbers anywhere in a subtraction sentence, and one- and two-step stories with Grade 2's own sentences, solved
// with bar diagrams ====
/** A column subtraction a − b; `trade`: the broken ten written over the first number (new tens, new ones). */
const colSub = (a: number, b: number, below: (number | "?")[] = ["?"], trade?: [number | "?", number | "?"]): CountPic => ({ kind: "col", nums: [a, b], below, op: "−", ...(trade ? { trade } : {}) });
/** Blocks for a − b, b crossed out; with `brk` one rod of a is shown broken into 10 single cubes. */
const blocksSub = (a: number, b: number, brk: boolean): CountPic => (brk ? { kind: "blocks", tens: dT(a) - 1, ones: dO(a), broke: 1, away: dT(b), awayOnes: dO(b) } : { kind: "blocks", tens: dT(a), ones: dO(a), away: dT(b), awayOnes: dO(b) });
/** What children get when they take the smaller ones from the bigger ones instead of breaking a ten. */
const rodsW = (k: number) => `${k} ${k === 1 ? "rod" : "rods"}`, cubesW = (k: number) => `${k} ${k === 1 ? "cube" : "cubes"}`;
const backW = (a: number, b: number) => 10 * (dT(a) - dT(b)) + Math.abs(dO(a) - dO(b));
const tO = (t: number, o: number) => `${tensW(t)} and ${onesW(o)}`;
/** a − k, k one-digit (2 to 9) and less than the ones of a: no ten is broken. */
function sub1(rnd: Rnd, [a0, a1]: [number, number], oLo = 3): [number, number] {
  for (;;) { const a = int(rnd, a0, a1), k = int(rnd, 2, 9); if (dO(a) >= oLo && k < dO(a)) return [a, k]; }
}
/** a − b, both two-digit, no ten broken: the ones of a more than the ones of b, at least 11 left. */
function sub2(rnd: Rnd, r: [number, number]): [number, number] { for (;;) { const [a, b] = subP(rnd, r, false); if (dO(a) > dO(b) && dT(a) > dT(b) + 1) return [a, b]; } }
/** a − b, both two-digit, a ten broken, at least 11 left. */
const sub2R = (rnd: Rnd, r: [number, number]): [number, number] => subP(rnd, r, true);

// ---- 6-1 and 6-2: blocks (rods are tens, cubes are ones); a rod broken into 10 cubes ----
/** "The blocks show 47 − 5. How many rods and cubes are left?" (or 68 − 23). */
function leftRC(rnd: Rnd, level: Level, a: number, b: number): Question {
  const n = a - b, t = dT(n), o = dO(n), R = RC(t, o), how = `${a} ${M} ${b} = ${n}: ${R}.`;
  const cands: [string, string][] = [
    ...(dT(b) ? [[RC(dT(a) - dT(b), dO(a)), `The ${dO(b)} crossed-out ${dO(b) === 1 ? "cube is" : "cubes are"} gone too: ${how}`], [RC(dT(a), o), `The ${dT(b)} crossed-out ${dT(b) === 1 ? "rod is" : "rods are"} gone too: ${how}`]] as [string, string][]
      : [[RC(dT(a), dO(a)), `That is before taking away: ${cubesW(b)} ${b === 1 ? "is" : "are"} crossed out. ${how}`], ...(t > 1 ? [[RC(t - 1, o), `Only cubes are crossed out; all ${rodsW(dT(a))} ${dT(a) === 1 ? "stays" : "stay"}. ${how}`]] : []), ...(dT(a) > b ? [[RC(dT(a) - b, dO(a)), `${cubesW(b)} ${b === 1 ? "is" : "are"} crossed out, not ${rodsW(b)}. ${how}`]] : [])] as [string, string][]),
    [RC(t, o + 1), `Count the cubes left again: ${how}`], [RC(t + 1, o), `Count the rods left again: ${how}`], ...(o > 1 ? [[RC(t, o - 1), `Count the cubes left again: ${how}`]] : []) as [string, string][]];
  return textQ(level, `The blocks show ${a} ${M} ${b}. How many rods and cubes are left?`, R, shuffled(rnd, cands).filter(([x]) => !/^0 rods| 0 cubes/.test(x)), `${R}. ${dT(b) ? `Cross out ${RC(dT(b), dO(b))}: ` : ""}${how}`, { pic: blocksSub(a, b, false) });
}
/** "Which number of cubes can you take away from 46 without breaking a rod?" */
function noBreakK(rnd: Rnd, level: Level, a: number): Question {
  const o = dO(a), k = int(rnd, 2, o), w = shuffled(rnd, Array.from({ length: 9 - o }, (_, j) => o + 1 + j));
  return numQ(level, `Which number of cubes can you take away from ${a} without breaking a rod?`, k, w.map((x) => [x, `${a} has only ${o} single cubes, and ${x} is more: a rod must be broken.`]), `${k}. ${a} has ${o} single cubes, enough to take ${k}: ${a} ${M} ${k} = ${a - k}.`, {}, 9);
}
/** "Mei has the blocks for 68. Mei crosses out some cubes. Now 6 rods and 3 cubes are left. How many cubes did Mei cross out?" (or rods and cubes: the number taken away). */
function crossedOut(rnd: Rnd, level: Level, a: number, b: number): Question {
  const who = pick(rnd, NAMES), n = a - b, two = b >= 10, how = `${a} ${M} ${n} = ${b}`;
  const cands: [number, string][] = [[n, `${n} is what is left; ${who} crossed out the rest: ${how}.`], [b + 1, `${n} + ${b + 1} = ${n + b + 1}, not ${a}.`], [b - 1, `${n} + ${b - 1} = ${n + b - 1}, not ${a}.`], ...(two ? [[b + 10, `${n} + ${b + 10} = ${n + b + 10}, not ${a}.`], [b - 10, `${n} + ${b - 10} = ${n + b - 10}, not ${a}.`], [10 * dO(b) + dT(b), `That swaps the rods and the cubes: ${how}.`]] : [[dO(a), `${dO(a)} is all the cubes at the start; ${dO(n)} are left.`], [dO(n), `${dO(n)} ${dO(n) === 1 ? "cube is" : "cubes are"} left; count the ones crossed out.`]]) as [number, string][]];
  return numQ(level, `${who} has the blocks for ${a}. ${who} crosses out some ${two ? "rods and cubes" : "cubes"}. Now ${RC(dT(n), dO(n))} are left. ${two ? `Which number did ${who} take away?` : `How many cubes did ${who} cross out?`}`, b, shuffled(rnd, cands).filter(([x]) => x > 0 && x !== b && (two || x < 10 || x === n)),
    `${b}. ${RC(dT(n), dO(n))} is ${n}, and ${how}.`, {}, 100);
}
/** "Which subtraction leaves 6 rods and 3 cubes?" */
function leavesRC(rnd: Rnd, level: Level, a: number, k: number): Question {
  const n = a - k, R = `${a} ${M} ${k}`, w = [`${a + 10} ${M} ${k}`, `${a - 10} ${M} ${k}`, `${a} ${M} ${k + 1}`, `${a} ${M} ${k - 1}`, `${a + 1} ${M} ${k}`, `${a - 1} ${M} ${k}`].filter((o) => { const [x, y] = termsOf(o); return x <= 99 && x >= 12 && y >= 1 && y <= 9 && ev(o) !== n; });
  return textQ(level, `Which subtraction leaves ${RC(dT(n), dO(n))}?`, R, shuffled(rnd, w).map((o) => [o, `${o} = ${ev(o)}, which is ${dO(ev(o)) ? RC(dT(ev(o)), dO(ev(o))) : `${rodsW(dT(ev(o)))} and no cubes`}.`]), `${R}. ${R} = ${n}: ${RC(dT(n), dO(n))}.`);
}
/** "The blocks show 87. Cross out 3 cubes, then 4 more cubes. How many are left?" */
function twoCross(rnd: Rnd, level: Level, a: number, k1: number, k2: number): Question {
  const n = a - k1 - k2;
  return numQ(level, `The blocks show ${a}. Cross out ${cubesW(k1)}, then ${k2} more cubes. How many are left?`, n, shuffled(rnd, [[a - k1, `That is only the first step; then ${k2} more go.`], [a - k1 + k2, `The ${k2} are crossed out too: take them away.`], [n - 10, `Only cubes are crossed out; the ${tensW(dT(a))} stay.`], [n + 1, `${a} ${M} ${k1} ${M} ${k2} = ${n}, not ${n + 1}.`], [n - 1, `${a} ${M} ${k1} ${M} ${k2} = ${n}, not ${n - 1}.`]]),
    `${n}. ${a} ${M} ${k1} = ${a - k1}, then ${a - k1} ${M} ${k2} = ${n}.`, { pic: { kind: "blocks", tens: dT(a), ones: dO(a) } }, 100);
}
/** "How many of these can you do without breaking a rod: 74 − 3, 74 − 5, 74 − 4 and 74 − 8?" */
function countNoBreak(rnd: Rnd, level: Level, a: number): Question {
  for (;;) {
    const ks = shuffled(rnd, [2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4), ok = ks.filter((k) => k <= dO(a)), c = ok.length;
    if (c < 1 || c > 3) continue;
    const l = listW(ks.map((k) => `${a} ${M} ${k}`)), why = `${a} has ${dO(a)} single cubes: ${listW(ok)} ${c === 1 ? "is" : "are"} not more than ${dO(a)}.`;
    return numQ(level, `How many of these can you do without breaking a rod: ${l}?`, c, shuffled(rnd, [[4 - c, `That counts the ones that need a broken rod. ${why}`], [c + 1, why], [c - 1, why], [4, why], [0, why]] as [number, string][]).filter(([x]) => x !== c), `${c}. ${why}`, {}, 4);
  }
}
/** "Ana has the blocks for 52. To take away 7 cubes, Ana breaks 1 rod into 10 cubes. How many rods and cubes does Ana have now, before taking any away?" */
function brokeRC(rnd: Rnd, level: Level, a: number, b: number): Question {
  const who = pick(rnd, NAMES), t = dT(a) - 1, o = dO(a) + 10, R = RC(t, o), what = b >= 10 ? String(b) : `${cubesW(b)}`;
  return textQ(level, `${who} has the blocks for ${a}. To take away ${what}, ${who} breaks 1 rod into 10 cubes. How many rods and cubes does ${who} have now, before taking any away?`, R, shuffled(rnd, [
    [RC(t + 1, o), `The broken rod is not a rod any more: ${rodsW(t)} ${t === 1 ? "is" : "are"} left.`], [RC(t, dO(a)), `The broken rod became 10 cubes: ${dO(a)} + 10 = ${cubesW(o)}.`], [RC(t, 10), `The ${cubesW(dO(a))} ${dO(a) === 1 ? "is" : "are"} still there too: ${dO(a)} + 10 = ${cubesW(o)}.`], [RC(t + 1, dO(a)), "That is before breaking the rod."]]),
  `${R}. 1 rod becomes 10 cubes: ${rodsW(t)}, and ${dO(a)} + 10 = ${cubesW(o)}. It is still ${a}.`);
}
/** "The blocks show 52 − 7: a rod was broken into 10 cubes, and 7 cubes are crossed out. How many are left?" (or 63 − 27). */
function brokeLeft(rnd: Rnd, level: Level, a: number, b: number): Question {
  const n = a - b, ob = dO(b), oa = dO(a), what = b >= 10 ? RC(dT(b), ob) : `${cubesW(b)}`;
  return numQ(level, `The blocks show ${a} ${M} ${b}: a rod was broken into 10 cubes, and ${what} are crossed out. How many are left?`, n, shuffled(rnd, [
    [backW(a, b), `Take ${ob} from the ${cubesW(oa + 10)}, not ${oa} from ${ob}: ${oa + 10} ${M} ${ob} = ${dO(n)}.`], [n + 10, `The broken rod is cubes now: ${RC(dT(n), dO(n))} are left.`], [n - 10, `Only 1 rod was broken: ${RC(dT(n), dO(n))} are left.`], [n + 1, `${oa + 10} ${M} ${ob} = ${dO(n)}: ${n}, not ${n + 1}.`], [n - 1, `${oa + 10} ${M} ${ob} = ${dO(n)}: ${n}, not ${n - 1}.`]] as [number, string][]).filter(([x]) => x !== n && x > 0),
  `${n}. ${cubesW(oa + 10)} take away ${ob} leaves ${dO(n)}, and ${dT(n)} ${dT(n) === 1 ? "rod is" : "rods are"} left: ${n}.`, { pic: blocksSub(a, b, true) }, 100);
}
/** "Which subtraction needs a broken rod?" (or "no broken rod"): exactly one of the four. */
function needBreak(rnd: Rnd, level: Level, want: boolean, oneDigit: boolean, r: [number, number]): Question {
  const pr = (c: boolean): [number, number] => { for (;;) { const a = int(rnd, ...r), b = oneDigit ? int(rnd, 2, 9) : int(rnd, 12, a - 11); if (dO(a) && dO(b) && a - b >= 11 && dO(a) !== dO(b) && (dO(a) < dO(b)) === c) return [a, b]; } };
  const f = (p: number[]) => `${p[0]} ${M} ${p[1]}`, why = (p: number[]) => `${p[0]} has ${dO(p[0])} single ${dO(p[0]) === 1 ? "cube" : "cubes"} and ${p[1]} has ${dO(p[1])}: ${dO(p[0]) < dO(p[1]) ? "too few, so a rod is broken" : "enough, so no rod is broken"}.`;
  const R = pr(want), w: [string, string][] = [];
  while (w.length < 3) { const p = pr(!want); if (!w.some(([o]) => o === f(p))) w.push([f(p), why(p)]); }
  return textQ(level, `Which subtraction needs ${want ? "a" : "no"} broken rod?`, f(R), w, `${f(R)}. ${why(R)}`);
}
/** "After breaking a rod, Lea has 3 rods and 15 cubes. Lea crosses out 8 cubes. How many are left?" */
function afterBreak(rnd: Rnd, level: Level, a: number, k: number): Question {
  const who = pick(rnd, NAMES), t = dT(a) - 1, o = dO(a) + 10, n = a - k;
  return numQ(level, `After breaking a rod, ${who} has ${RC(t, o)}. ${who} crosses out ${cubesW(k)}. How many are left?`, n, shuffled(rnd, [[n + 10, `The rod was broken: ${rodsW(t)} ${t === 1 ? "is" : "are"} left, not ${t + 1}.`], [o - k, `The ${rodsW(t)} ${t === 1 ? "is" : "are"} still there: ${10 * t} + ${o - k} = ${n}.`], [n - 10, `${o} ${M} ${k} = ${cubesW(o - k)} and ${rodsW(t)}: ${n}.`], [n + 1, `${o} ${M} ${k} = ${o - k}, not ${o - k + 1}.`], [n - 1, `${o} ${M} ${k} = ${o - k}, not ${o - k - 1}.`]] as [number, string][]).filter(([x]) => x > 0 && x !== n),
    `${n}. ${o} ${M} ${k} = ${cubesW(o - k)}, and ${rodsW(t)}: ${n}.`, {}, 100);
}
/** "Tao takes 8 away from 63 and gets 65. What did Tao do?" (blocks or a column; one mistake, or none). */
function whatDid(rnd: Rnd, level: Level, a: number, b: number, col: boolean): Question {
  const who = pick(rnd, NAMES), n = a - b, oa = dO(a), ob = dO(b), u = col ? "ten" : "rod";
  const all: [string, number][] = [[`Took ${oa} from ${ob}, no ${u} broken`, backW(a, b)], [col ? "Broke a ten, then took one ten too many" : "Broke a rod, then lost its 10 cubes", n - 10], [col ? "Took away 1 one too few" : "Crossed out 1 cube too few", n + 1], [`Nothing: ${n} is right`, n]];
  const [ans, w] = pick(rnd, all);
  return textQ(level, `${who} takes ${b} away from ${a} and gets ${w}. What did ${who} do?`, ans, all.filter(([o]) => o !== ans).map(([o, v]) => [o, `That would give ${v}, not ${w}.`]),
    `${ans}. ${a} ${M} ${b} = ${n}: break a ${u}, then ${oa + 10} ${M} ${ob} = ${dO(n)}.`);
}
/** "Kai has the blocks for 72. Kai takes away 5 cubes, then 6 more cubes. How many are left?" (or 25, then 38 more). */
function twoTake(rnd: Rnd, level: Level, a: number, b: number, c: number): Question {
  const who = pick(rnd, NAMES), n = a - b - c, cb = b >= 10 ? "" : " cubes", cc = c >= 10 ? "" : " cubes";
  return numQ(level, `${who} has the blocks for ${a}. ${who} takes away ${b}${cb}, then ${c} more${cc}. How many are left?`, n, shuffled(rnd, [[a - b, `That is only the first step; then ${c} more go.`], [n + 10, `When a rod is broken, one rod fewer is left: ${a} ${M} ${b} = ${a - b}, then ${a - b} ${M} ${c} = ${n}.`], [n - 10, `${a} ${M} ${b} = ${a - b}, then ${a - b} ${M} ${c} = ${n}, not ${n - 10}.`], [n + 1, `${a - b} ${M} ${c} = ${n}, not ${n + 1}.`], [n - 1, `${a - b} ${M} ${c} = ${n}, not ${n - 1}.`]] as [number, string][]).filter(([x]) => x > 0),
    `${n}. ${a} ${M} ${b} = ${a - b}, then ${a - b} ${M} ${c} = ${n}.`, {}, 100);
}
/** "To take 23 away from 68 with blocks, what do you cross out?" */
function crossWhat(rnd: Rnd, level: Level, a: number, b: number): Question {
  const n = a - b, R = RC(dT(b), dO(b));
  return textQ(level, `To take ${b} away from ${a} with blocks, what do you cross out?`, R, shuffled(rnd, [...(dO(b) !== dT(b) ? [[RC(dO(b), dT(b)), `That swaps them: ${b} is ${tO(dT(b), dO(b))}.`]] : []), [RC(dT(n), dO(n)), `That is what is left: ${a} ${M} ${b} = ${n}.`], [RC(dT(a), dO(a)), `That is all the blocks for ${a}.`], [RC(dT(b) + 1, dO(b)), `${b} is ${tO(dT(b), dO(b))}: ${rodsW(dT(b))}.`], [RC(dT(b), dO(b) + 1), `${b} is ${tO(dT(b), dO(b))}: ${cubesW(dO(b))}.`]] as [string, string][]),
    `${R}. ${b} is ${tO(dT(b), dO(b))}: cross out ${RC(dT(b), dO(b))}.`);
}
/** "Ana's blocks show 87 − 25. Ben's blocks show 79 − 34. Whose blocks have more left, and how many more?" */
function cmpLeft(rnd: Rnd, level: Level, p: [number, number], q: [number, number]): Question {
  const [N, P] = shuffled(rnd, NAMES), x = p[0] - p[1], y = q[0] - q[1], k = Math.abs(x - y), who = x > y ? N : P, oth = x > y ? P : N, R = (w: string, v: number) => `${w}'s, ${v} more`;
  const said = `${N}'s leave ${p[0]} ${M} ${p[1]} = ${x} and ${P}'s leave ${q[0]} ${M} ${q[1]} = ${y}`;
  return textQ(level, `${N}'s blocks show ${p[0]} ${M} ${p[1]}. ${P}'s blocks show ${q[0]} ${M} ${q[1]}. Whose blocks have more left, and how many more?`, R(who, k), shuffled(rnd, [
    [R(oth, k), `${cap(said)}: ${who}'s have more.`], [R(who, k + 10), `${cap(said)}: ${Math.max(x, y)} ${M} ${Math.min(x, y)} = ${k}.`], ["The same number is left", `${cap(said)}.`], [R(who, k + 1), `${cap(said)}: ${Math.max(x, y)} ${M} ${Math.min(x, y)} = ${k}.`]]),
  `${R(who, k)}. ${cap(said)}: ${Math.max(x, y)} ${M} ${Math.min(x, y)} = ${k}.`);
}
/** "The blocks show 96. Cross out 3 rods and 4 cubes, then 2 more rods. How many are left?" */
function crossThen(rnd: Rnd, level: Level, a: number, b: number, j: number): Question {
  const n = a - b - 10 * j, R2 = `${j} more ${j === 1 ? "rod" : "rods"}`;
  return numQ(level, `The blocks show ${a}. Cross out ${RC(dT(b), dO(b))}, then ${R2}. How many are left?`, n, shuffled(rnd, [[a - b, `That is only the first step; then ${R2} go.`], [a - b - j, `Rods are tens: ${j} ${j === 1 ? "rod is" : "rods are"} ${10 * j}, not ${j}.`], [n + 10, `${a} ${M} ${b} = ${a - b}, then ${a - b} ${M} ${10 * j} = ${n}.`], [n - 10, `${a} ${M} ${b} = ${a - b}, then ${a - b} ${M} ${10 * j} = ${n}.`], [n + 1, `${a - b} ${M} ${10 * j} = ${n}, not ${n + 1}.`]] as [number, string][]).filter(([x]) => x > 0),
    `${n}. ${a} ${M} ${b} = ${a - b}, then ${a - b} ${M} ${10 * j} = ${n}.`, { pic: { kind: "blocks", tens: dT(a), ones: dO(a) } }, 100);
}
/** "To take 27 from 63 with blocks, Lea breaks 1 rod into 10 cubes. How many single cubes does Lea have then?" */
function cubesAfter(rnd: Rnd, level: Level, a: number, b: number): Question {
  const who = pick(rnd, NAMES), n = dO(a) + 10;
  return numQ(level, `To take ${b} from ${a} with blocks, ${who} breaks 1 rod into 10 cubes. How many single cubes does ${who} have then?`, n, shuffled(rnd, [[dO(a), `That is before breaking the rod: 10 more cubes come.`], [10, `The ${cubesW(dO(a))} ${dO(a) === 1 ? "is" : "are"} still there too: 10 + ${dO(a)} = ${n}.`], [n - dO(b), `That is after crossing out ${dO(b)}; the question asks before.`], [n + 1, `10 + ${dO(a)} = ${n}, not ${n + 1}.`], [n - 1, `10 + ${dO(a)} = ${n}, not ${n - 1}.`]] as [number, string][]).filter(([x]) => x > 0 && x !== n),
    `${n}. The ${cubesW(dO(a))} and the 10 cubes of the broken rod: ${dO(a)} + 10 = ${n}.`, {}, 100);
}
/** "Kai has 8 rods and 4 cubes. Kai gives away 3 rods and 9 cubes. How many rods and cubes does Kai have left?" */
function rodsLeftR(rnd: Rnd, level: Level, a: number, b: number): Question {
  const who = pick(rnd, NAMES), n = a - b, R = RC(dT(n), dO(n));
  return textQ(level, `${who} has ${RC(dT(a), dO(a))}. ${who} gives away ${RC(dT(b), dO(b))}. How many rods and cubes does ${who} have left?`, R, shuffled(rnd, [
    [RC(dT(a) - dT(b), dO(b) - dO(a)), `${cubesW(dO(a))} ${dO(a) === 1 ? "is" : "are"} fewer than ${dO(b)}: break a rod, do not take ${dO(a)} from ${dO(b)}.`], [RC(dT(n), dO(a) + 10), `After the break there are ${cubesW(dO(a) + 10)}; ${dO(b)} of them are given away.`], [RC(dT(n) + 1, dO(n)), `One rod was broken into cubes: ${rodsW(dT(n))} ${dT(n) === 1 ? "is" : "are"} left.`], [RC(dT(n), dO(n) + 1), `${dO(a) + 10} ${M} ${dO(b)} = ${cubesW(dO(n))}.`]].filter(([o]) => !/^0 rods| 0 cubes/.test(o)) as [string, string][]),
  `${R}. Break a rod: ${RC(dT(a) - 1, dO(a) + 10)}. Take away ${RC(dT(b), dO(b))}: ${R}, ${n}.`);
}

// ---- 6-3: one-digit numbers, partial differences ----
/** "Subtract the ones, then the tens. What number goes in the box?" (a column subtraction; with `trade` the broken ten is shown). */
function colBox(rnd: Rnd, level: Level, a: number, b: number, trade: boolean, hint: string): Question {
  const n = a - b, reg = dO(a) < dO(b), how = reg ? `Break a ten: ${dO(a) + 10} ${M} ${dO(b)} = ${onesW(dO(n))}, and ${dT(b) ? `${dT(a) - 1} ${M} ${dT(b)} = ${tensW(dT(n))}` : `${tensW(dT(n))} stay`}.` : `Ones: ${dO(a)} ${M} ${dO(b)} = ${dO(n)}. ${dT(b) ? `Tens: ${dT(a)} ${M} ${dT(b)} = ${dT(n)}` : `The ${tensW(dT(n))} stay`}.`;
  const first: [number, string][] = reg ? [[backW(a, b), `The ones on top are fewer: break a ten, do not take ${dO(a)} from ${dO(b)}.`], [n + 10, `A ten was broken: ${tensW(dT(a) - 1)} ${dT(a) - 1 === 1 ? "is" : "are"} left on top, not ${dT(a)}.`]]
    : dT(b) ? [[a + b, "Subtract, do not add."], [10 * dT(n) + dO(a), `Take away the ones too: ${dO(a)} ${M} ${dO(b)} = ${dO(n)}.`], [10 * dT(a) + dO(n), `Take away the tens too: ${dT(a)} ${M} ${dT(b)} = ${dT(n)}.`]] : [[a + b, "Subtract, do not add."], [a - 10 * b, `${b} is ${onesW(b)}, not ${tensW(b)}.`]];
  const cands: [number, string][] = [...first, ...shuffled(rnd, [[n - 10, how], [n + 1, how], [n - 1, how], ...(dO(n) && dO(n) !== dT(n) ? [[10 * dO(n) + dT(n), "The tens digit is on the left and the ones digit on the right."]] : [])] as [number, string][])];
  return numQ(level, `${hint}What number goes in the box?`, n, cands.filter(([x]) => x > 0 && x !== n), `${n}. ${how}`, { pic: colSub(a, b, ["?"], trade ? [dT(a) - 1, dO(a) + 10] : undefined) }, 200);
}
/** "Which digit is missing? 87 − 4 = 8?" (or "6? − 27 = 36", "63 − ?7 = 36"). */
function missDigitSub(rnd: Rnd, level: Level, a: number, b: number, where: "n1" | "a1" | "b10"): Question {
  const n = a - b, eq = where === "n1" ? `${a} ${M} ${b} = ${dT(n)}?` : where === "a1" ? `${dT(a)}? ${M} ${b} = ${n}` : `${a} ${M} ?${dO(b)} = ${n}`, d = where === "n1" ? dO(n) : where === "a1" ? dO(a) : dT(b);
  const naive = where === "n1" ? dO(a) + dO(b) : where === "a1" ? Math.abs(dO(n) - dO(b)) : Math.abs(dT(a) - dT(n));
  const told = (x: number) => eq.replace("?", String(x));
  const ds = [...new Set([naive, ...shuffled(rnd, [d + 1, d - 1, d + 2, d - 2, d + 3, d - 3])])].filter((x) => x >= 0 && x <= 9 && x !== d && !(where === "b10" && x === 0) && (where === "n1" || ev(told(x).split(" = ")[0]) > 0));
  return numQ(level, `Which digit is missing? ${eq}`, d, ds.map((x) => [x, `${told(x)} is not true: ${where === "n1" ? `${a} ${M} ${b} = ${n}` : `${told(x).split(" = ")[0]} = ${ev(told(x).split(" = ")[0])}, not ${n}`}.`]),
    `${d}. ${told(d)}.`, {}, 9);
}
/** "Which is the same as 87 − 4?" (the tens stay, the ones are taken). */
function sameAs6(rnd: Rnd, level: Level, a: number, k: number): Question {
  const T = 10 * dT(a), o = dO(a) - k, n = a - k, R = `${T} + ${o}`;
  const w = [`${T} + ${dO(a) + k}`, `${dT(a)} + ${o}`, `${T} + ${k}`, `${T - 10} + ${o}`, `${T} + ${dO(a)}`].filter((x) => ev(x) !== n && termsOf(x).every((v) => v > 0));
  return textQ(level, `Which is the same as ${a} ${M} ${k}?`, R, shuffled(rnd, w).map((x) => [x, `${x} = ${ev(x)}, but ${a} ${M} ${k} = ${n}: the ${tensW(dT(a))} stay, and ${dO(a)} ${M} ${k} = ${onesW(o)}.`]), `${R}. The ${tensW(dT(a))} stay, and ${dO(a)} ${M} ${k} = ${o}: ${T} + ${o} = ${n}.`);
}
/** "Mei takes the same one-digit number away from 58 and from 78. The first difference is 53. What is the second difference?" */
function sameK(rnd: Rnd, level: Level, a1: number, a2: number, k: number): Question {
  const who = pick(rnd, NAMES), d1 = a1 - k, n = a2 - k;
  return numQ(level, `${who} takes the same one-digit number away from ${a1} and from ${a2}. The first difference is ${d1}. What is the second difference?`, n, shuffled(rnd, [[d1, `The start numbers are different, so the differences are too: ${a2} is ${a2 - a1} more than ${a1}.`], [n + 10, `${a1} ${M} ${d1} = ${k}, so ${a2} ${M} ${k} = ${n}.`], [n - 10, `${a1} ${M} ${d1} = ${k}, so ${a2} ${M} ${k} = ${n}.`], [n + 1, `${a2} ${M} ${k} = ${n}, not ${n + 1}.`], [a2 - d1, `That is ${a2} ${M} ${d1}; the number taken is ${a1} ${M} ${d1} = ${k}.`]] as [number, string][]).filter(([x]) => x > 0 && x !== n),
    `${n}. The number taken is ${a1} ${M} ${d1} = ${k}, and ${a2} ${M} ${k} = ${n}: ${a2 - a1} more, like the start.`, {}, 100);
}
/** "Start at 99. Take away 4, then 3, then 2. Where do you end?" */
function chainK(rnd: Rnd, level: Level, a: number, ks: number[]): Question {
  const stops = stopsOf(a, ks.map((k) => -k)), n = stops[stops.length - 1], steps = ks.map((k, j) => `${stops[j]} ${M} ${k} = ${stops[j + 1]}`).join(", ");
  const reg = ks.some((k, j) => dO(stops[j]) < k);
  return numQ(level, `Start at ${a}. Take away ${ks.join(", then ")}. Where do you end?`, n, shuffled(rnd, [[stops[1], `That is only the first step: ${steps}.`], [stops[ks.length - 1], `That leaves out the last step: ${steps}.`], [reg ? n + 10 : n - 10, reg ? `Break a ten when the ones are too few: ${steps}.` : `No ten is taken away: ${steps}.`], [n + 1, `${steps}.`], [n - 1, `${steps}.`]] as [number, string][]).filter(([x]) => x > 0 && x !== n),
    `${n}. ${steps}.`, {}, 100);
}
/** "How many of the numbers 2, 3, 4, 5, 6, 7, 8, 9 need a broken ten to be taken away from 64?" */
function countBreak(rnd: Rnd, level: Level, a: number): Question {
  const o = dO(a), n = 9 - o, l = Array.from({ length: n }, (_, j) => o + 1 + j), why = `${a} has ${onesW(o)}: ${listW(l)} ${n === 1 ? "is" : "are"} more than ${o}.`;
  return numQ(level, `How many of the numbers 2, 3, 4, 5, 6, 7, 8, 9 need a broken ten to be taken away from ${a}?`, n, shuffled(rnd, [[o - 1, `That counts the numbers that need no broken ten. ${why}`], [n + 1, why], [n - 1, why], [10 - o, why], [o, why], [n + 2, why], [n - 2, why]] as [number, string][]).filter(([x]) => x >= 0 && x <= 8 && x !== n), `${n}. ${why}`, {}, 8);
}

/** "To take 7 from 63, Kai first takes away 3 to get to 60. How much more must Kai take away?" */
function toTenRest(rnd: Rnd, level: Level, a: number, k: number): Question {
  const who = pick(rnd, NAMES), u = dO(a), r = k - u;
  return numQ(level, `To take ${k} from ${a}, ${who} first takes away ${u} to get to ${a - u}. How much more must ${who} take away?`, r, shuffled(rnd, [[k, `${k} is all of it; ${u} is already taken.`], [u, `${u} is already taken; ${k} is ${u} and ${r}.`], [r + 1, `${u} + ${r + 1} = ${k + 1}, not ${k}.`], [r - 1, `${u} + ${r - 1} = ${k - 1}, not ${k}.`], [10 - r, `${a - u} ${M} ${10 - r} = ${a - u - 10 + r}, but ${a} ${M} ${k} = ${a - k}.`]] as [number, string][]).filter(([x]) => x > 0 && x !== r),
    `${r}. ${k} is ${u} and ${r}: ${a} ${M} ${u} = ${a - u}, then ${a - u} ${M} ${r} = ${a - k}.`, {}, 9);
}
/** "To take 8 from 63, a ten is broken. Which number goes in the small box over the ones?" (or over the tens). */
function colTrade(rnd: Rnd, level: Level, a: number, b: number, which: "ones" | "tens"): Question {
  const t = dT(a) - 1, o = dO(a) + 10, n = which === "ones" ? o : t;
  const cands: [number, string][] = which === "ones" ? [[dO(a), "That is before the ten is broken: 10 more ones come."], [10, `The ${onesW(dO(a))} ${dO(a) === 1 ? "is" : "are"} still there: 10 + ${dO(a)} = ${o}.`], [o - dO(b), `That is after taking away ${dO(b)}; the box shows the ones before.`], [o + 1, `10 + ${dO(a)} = ${o}, not ${o + 1}.`], [o - 1, `10 + ${dO(a)} = ${o}, not ${o - 1}.`]]
    : [[dT(a), `One ten was broken: ${dT(a)} ${M} 1 = ${t}.`], [t - 1, `Only one ten is broken: ${dT(a)} ${M} 1 = ${t}.`], [1, `1 ten is broken; the box shows the tens left: ${t}.`], [t + 2, `One ten is broken: ${dT(a)} ${M} 1 = ${t}.`], [10, `The box shows the tens left, ${t}; the 10 went to the ones.`]];
  return numQ(level, `To take ${b} from ${a}, a ten is broken. Which number goes in the small box over the ${which}?`, n, shuffled(rnd, cands).filter(([x]) => x > 0 && x !== n),
    `${n}. ${which === "ones" ? `The broken ten is 10 ones: 10 + ${dO(a)} = ${o}.` : `One ten is broken: ${dT(a)} ${M} 1 = ${tensW(t)}.`}`, { pic: colSub(a, b, [], which === "ones" ? [t, "?"] : ["?", o]) }, 100);
}
/** "To subtract 63 − 27, write 63 as 5 tens and some ones. How many ones?" */
function regroupOnes(rnd: Rnd, level: Level, a: number, b: number): Question {
  const n = dO(a) + 10;
  return numQ(level, `To subtract ${a} ${M} ${b}, write ${a} as ${tensW(dT(a) - 1)} and some ones. How many ones?`, n, shuffled(rnd, [[dO(a), `With ${tensW(dT(a) - 1)} and ${onesW(dO(a))} you have only ${a - 10}: the broken ten adds 10 ones.`], [10, `The ${onesW(dO(a))} ${dO(a) === 1 ? "is" : "are"} still there: 10 + ${dO(a)} = ${n}.`], [n - dO(b), `That is after taking away ${dO(b)}; count the ones before.`], [n + 1, `${tensW(dT(a) - 1)} and ${onesW(n + 1)} make ${a + 1}, not ${a}.`], [n - 1, `${tensW(dT(a) - 1)} and ${onesW(n - 1)} make ${a - 1}, not ${a}.`]] as [number, string][]).filter(([x]) => x > 0 && x !== n),
    `${n}. One ten is broken into 10 ones: ${tensW(dT(a) - 1)} and ${onesW(n)} is still ${a}.`, {}, 100);
}

// ---- 6-4: place value, breaking apart a two-digit number, two-digit subtraction ----
/** "87 − 34: 8 tens take away 3 tens, and 7 ones take away 4 ones. How many tens and ones are left?" (or with a ten broken first). */
function tensOnesLeft(rnd: Rnd, level: Level, a: number, b: number): Question {
  const n = a - b, reg = dO(a) < dO(b), R = tO(dT(n), dO(n)), ta = reg ? dT(a) - 1 : dT(a), oa = reg ? dO(a) + 10 : dO(a);
  const pre = reg ? `Write ${a} as ${tO(ta, oa)}. Take away ${tO(dT(b), dO(b))}.` : `${a} ${M} ${b}: ${tensW(dT(a))} take away ${tensW(dT(b))}, and ${onesW(dO(a))} take away ${onesW(dO(b))}.`;
  const cands: [string, string][] = reg ? [[tO(dT(a) - dT(b), dO(b) - dO(a)), `Take ${dO(b)} from ${onesW(oa)}, not ${dO(a)} from ${dO(b)}.`], [tO(dT(a) - dT(b), dO(n)), `A ten was broken: ${tensW(ta)} take away ${dT(b)} is ${dT(n)}.`], [tO(dT(n), dO(n) + 1), `The ones: ${oa} ${M} ${dO(b)} = ${onesW(dO(n))}.`], [tO(dT(n), oa), `${onesW(dO(b))} ${dO(b) === 1 ? "is" : "are"} taken away too: ${oa} ${M} ${dO(b)} = ${dO(n)}.`]]
    : [[tO(dO(n), dT(n)), "That swaps the tens and the ones."], [tO(dT(a) + dT(b), dO(a) + dO(b)), "That adds; take away."], [tO(dT(n), dO(n) + 1), `The ones: ${dO(a)} ${M} ${dO(b)} = ${onesW(dO(n))}.`], [tO(dT(n) + 1, dO(n)), `The tens: ${dT(a)} ${M} ${dT(b)} = ${tensW(dT(n))}.`]];
  return textQ(level, `${pre} How many tens and ones are left?`, R, shuffled(rnd, cands.filter(([o]) => o !== R && !/^0 tens/.test(o))), `${R}. ${reg ? `${oa} ${M} ${dO(b)} = ${onesW(dO(n))} and ${ta} ${M} ${dT(b)} = ${tensW(dT(n))}` : `${dT(a)} ${M} ${dT(b)} = ${tensW(dT(n))} and ${dO(a)} ${M} ${dO(b)} = ${onesW(dO(n))}`}: ${n}.`);
}
/** "Which subtraction has a difference of 53 and needs no broken ten?" (one other has 53 with a ten broken; the rest are 10 or 1 off). */
function diffIs(rnd: Rnd, level: Level, n: number): Question {
  for (;;) {
    const b = int(rnd, 12, 99 - n), a = n + b; if (!dO(b) || a > 99 || dO(a) < dO(b)) continue;
    const o2 = int(rnd, 10 - dO(n), 9), t2 = int(rnd, 1, Math.max(1, Math.floor((99 - n - o2) / 10))), b2 = 10 * t2 + o2, a2 = n + b2;
    if (!dO(n) || a2 > 99 || a2 === a) continue;
    const R = `${a} ${M} ${b}`, S = `${a2} ${M} ${b2}`, w = [`${a} ${M} ${b + 10}`, `${a + 10} ${M} ${b}`, `${a} ${M} ${b + 1}`, `${a + 1} ${M} ${b}`, `${a} ${M} ${b - 1}`, `${a - 10} ${M} ${b}`].filter((o) => { const [x, y] = termsOf(o); return x <= 99 && y >= 11 && x - y >= 1; });
    return textQ(level, `Which subtraction has a difference of ${n} and needs no broken ten?`, R, [[S, `${S} = ${n} too, but ${dO(a2) ? `${onesW(dO(a2))} ${dO(a2) === 1 ? "is" : "are"} fewer than ${dO(b2)}` : `${a2} has no ones to take ${dO(b2)} from`}: a ten is broken.`], ...shuffled(rnd, w).map((o) => [o, `${o} = ${ev(o)}, not ${n}.`])], `${R}. Tens: ${dT(a)} ${M} ${dT(b)} = ${dT(n)}; ones: ${dO(a)} ${M} ${dO(b)} = ${dO(n)}: ${n}, and no ten is broken.`);
  }
}
/** "Lea works out 87 − 34 and gets 121. What did Lea do?" */
function errType(rnd: Rnd, level: Level, a: number, b: number): Question {
  const who = pick(rnd, NAMES), n = a - b, all: [string, number][] = [["Added instead of subtracting", a + b], ["Took away only the tens", a - 10 * dT(b)], ["Took away only the ones", a - dO(b)], [`Nothing: ${n} is right`, n]];
  const [ans, w] = pick(rnd, all);
  return textQ(level, `${who} works out ${a} ${M} ${b} and gets ${w}. What did ${who} do?`, ans, all.filter(([o]) => o !== ans).map(([o, v]) => [o, `That would give ${v}, not ${w}.`]), `${ans}. ${a} ${M} ${b} = ${n}: take away ${tensW(dT(b))} and ${onesW(dO(b))}.`);
}
/** "To take 24 away from 67, Mei first takes away 20. How much must Mei take away next?" */
function nextPart(rnd: Rnd, level: Level, a: number, b: number): Question {
  const who = pick(rnd, NAMES), T = 10 * dT(b), o = dO(b);
  return numQ(level, `To take ${b} away from ${a}, ${who} first takes away ${T}. How much must ${who} take away next?`, o, shuffled(rnd, [[b, `${b} is all of it; ${T} is already taken.`], [dT(b), `${dT(b)} is the tens digit; the tens are already taken. ${b} is ${T} and ${o}.`], [T, `${T} is already taken; ${b} is ${T} and ${o}.`], [o + 1, `${T} + ${o + 1} = ${b + 1}, not ${b}.`], [o - 1, `${T} + ${o - 1} = ${b - 1}, not ${b}.`], [10 - o, `${T} + ${10 - o} = ${T + 10 - o}, not ${b}.`]] as [number, string][]).filter(([x]) => x > 0 && x !== o),
    `${o}. ${b} is ${T} and ${o}: ${a} ${M} ${T} = ${a - T}, then ${a - T} ${M} ${o} = ${a - b}.`, {}, 100);
}
/** "Sam finds 63 − 27 in steps: 63 − 20 = 43, 43 − 3 = 40, 40 − 3 = 37. Which step is wrong?" */
function stepWrong3(rnd: Rnd, level: Level, a: number, b: number): Question {
  const who = pick(rnd, NAMES), T = 10 * dT(b), o = dO(b), kind = pick(rnd, (a - T - dO(a) - 10 > o ? ["first", "second", "third", "none"] : ["first", "third", "none"]) as ("first" | "second" | "third" | "none")[]);
  const X = kind === "first" ? a - T + pick(rnd, [10, -10].filter((d) => a - T + d > o + 10)) : a - T, u = dO(X), Y = kind === "second" ? X - u - 10 : X - u, r = kind === "third" ? (o - u !== u ? u : o - u + 1) : o - u, Z = Y - r;
  const A = ["The first step", "The second step", "The third step", "No step is wrong"], ans = A[["first", "second", "third", "none"].indexOf(kind)];
  const f = `${a} ${M} ${T} = ${a - T}; ${X} ${M} ${u} = ${X - u}; ${T} + ${u} + ${r} ${T + u + r === b ? "=" : "is not"} ${b}`;
  return textQ(level, `${who} finds ${a} ${M} ${b} in steps: ${a} ${M} ${T} = ${X}, ${X} ${M} ${u} = ${Y}, ${Y} ${M} ${r} = ${Z}. Which step is wrong?`, ans, A.filter((x) => x !== ans).map((x) => [x, `Check each step: ${f}.`]), `${ans}. ${f}.`);
}
/** "Lea breaks apart 27 as 20, 3 and 4. Kai breaks it apart as 20 and 7. Do they get the same answer for 63 − 27?" */
function twoWays6(rnd: Rnd, level: Level, a: number, b: number): Question {
  const [N, P] = shuffled(rnd, NAMES), T = 10 * dT(b), o = dO(b), u = dO(a), p1 = [T, u, o - u], p2 = pick(rnd, [[T, o], [T, o], [T, o - 1], [T, o + 1], [T - 10, o]].filter((l) => l.every((x) => x > 0))), v1 = a - total(p1), v2 = a - total(p2);
  const same = v1 === v2, Y = (v: number) => `Yes: both get ${v}`, No = (x: number, y: number) => `No: ${N} gets ${x}, ${P} gets ${y}`, ans = same ? Y(v1) : No(v1, v2);
  const w: [string, string][] = same ? [[Y(v1 + 10), `Both ways make ${b}: ${a} ${M} ${b} = ${v1}.`], [No(v1, v1 + 10), `${listW(p2)} make ${b} too, so ${P} also gets ${v1}.`], [No(v1 - 10, v1), `${listW(p1)} make ${b}, so ${N} gets ${v1}.`]]
    : [[Y(v1), `${listW(p2)} make ${total(p2)}, not ${b}: ${P} gets ${v2}.`], [No(v2, v1), `${N}'s parts make ${b}: ${N} gets ${v1}, and ${P} gets ${v2}.`], [Y(v2), `${listW(p1)} make ${b}: ${N} gets ${v1}.`]];
  return textQ(level, `${N} breaks apart ${b} as ${listW(p1)}. ${P} breaks it apart as ${listW(p2)}. Do they get the same answer for ${a} ${M} ${b}?`, ans, w, same ? `${ans}. Both ways of breaking apart make ${b}, so both get ${a} ${M} ${b} = ${v1}.` : `${ans}. ${listW(p2)} make ${total(p2)}, not ${b}: ${a} ${M} ${total(p2)} = ${v2}.`);
}
/** "What is 86 − 43?" (the mistakes children make named). */
function plainSub(rnd: Rnd, level: Level, a: number, b: number): Question {
  const n = a - b, reg = dO(a) < dO(b), how = reg ? `Break a ten: ${dO(a) + 10} ${M} ${dO(b)} = ${onesW(dO(n))}, ${dT(a) - 1} ${M} ${dT(b)} = ${tensW(dT(n))}.` : `${dT(a)} ${M} ${dT(b)} = ${tensW(dT(n))}, ${dO(a)} ${M} ${dO(b)} = ${onesW(dO(n))}.`;
  const cands: [number, string][] = reg ? [[backW(a, b), `${onesW(dO(a))} ${dO(a) === 1 ? "is" : "are"} fewer than ${dO(b)}: break a ten, do not take ${dO(a)} from ${dO(b)}.`], [n + 10, `A ten was broken: ${tensW(dT(a) - 1)} ${dT(a) - 1 === 1 ? "is" : "are"} left, not ${dT(a)}.`]] : [[10 * dT(n) + dO(a), `Take away the ones too: ${dO(a)} ${M} ${dO(b)} = ${dO(n)}.`], [10 * dT(a) + dO(n), `Take away the tens too: ${dT(a)} ${M} ${dT(b)} = ${dT(n)}.`]];
  cands.push(...shuffled(rnd, [[n - 10, how], [n + 1, how], [n - 1, how]] as [number, string][]));
  return numQ(level, `What is ${a} ${M} ${b}?`, n, cands.filter(([x]) => x > 0 && x !== n), `${n}. ${how}`, {}, 100);
}
/** "What is 70 − 8?" (from a ten: break it). */
function fromTen(rnd: Rnd, level: Level, a: number, b: number): Question {
  const n = a - b;
  return numQ(level, `What is ${a} ${M} ${b}?`, n, shuffled(rnd, [[backW(a, b), `0 take away ${dO(b)} is not ${dO(b)}: break a ten, 10 ${M} ${dO(b)} = ${10 - dO(b)}.`], [n + 10, `A ten was broken: ${tensW(dT(n))} ${dT(n) === 1 ? "is" : "are"} left, not ${dT(n) + 1}.`], [n - 10, `${onesW(10 - dO(b))} and ${tensW(dT(n))}: ${n}.`], [n + 1, `10 ${M} ${dO(b)} = ${10 - dO(b)}, not ${11 - dO(b)}.`], [n - 1, `10 ${M} ${dO(b)} = ${10 - dO(b)}, not ${9 - dO(b)}.`]] as [number, string][]).filter(([x]) => x > 0 && x !== n),
    `${n}. Break a ten: 10 ${M} ${dO(b)} = ${onesW(10 - dO(b))}, and ${tensW(dT(n))} ${dT(n) === 1 ? "is" : "are"} left.`, {}, 100);
}
/** "Which difference is between 40 and 50?" (one of four). */
function between6(rnd: Rnd, level: Level, k: number, reg: boolean): Question {
  const inR = (v: number) => v > 10 * k && v < 10 * k + 10;
  const mk = (good: boolean): string => { for (;;) { const [a, b] = reg ? sub2R(rnd, [41, 99]) : sub2(rnd, [41, 99]); if (inR(a - b) === good && a - b !== 10 * k && a - b !== 10 * k + 10) return `${a} ${M} ${b}`; } };
  const R = mk(true), w: string[] = [];
  while (w.length < 3) { const o = mk(false); if (!w.includes(o) && Math.abs(ev(o) - 10 * k - 5) <= 25) w.push(o); }
  return textQ(level, `Which difference is between ${10 * k} and ${10 * k + 10}?`, R, w.map((o) => [o, `${o} = ${ev(o)}: not between ${10 * k} and ${10 * k + 10}.`]), `${R}. ${R} = ${ev(R)}.`);
}
/** "Which difference is the greatest?" (or least): four subtractions, all different. */
function bestDiff(rnd: Rnd, level: Level, most: boolean, reg: boolean, r: [number, number]): Question {
  for (;;) {
    const l = Array.from({ length: 4 }, () => (reg ? sub2R(rnd, r) : sub2(rnd, r))), v = l.map(([a, b]) => a - b);
    if (new Set(v).size < 4 || Math.max(...v) - Math.min(...v) > 30) continue;
    const best = most ? Math.max(...v) : Math.min(...v), f = (p: number[]) => `${p[0]} ${M} ${p[1]}`, R = f(l[v.indexOf(best)]);
    return textQ(level, `Which difference is the ${most ? "greatest" : "least"}?`, R, l.filter((_, j) => v[j] !== best).map((p) => [f(p), `${f(p)} = ${p[0] - p[1]}, ${most ? "less" : "more"} than ${R} = ${best}.`]), `${R}. ${R} = ${best}; ${l.filter((_, j) => v[j] !== best).map((p) => `${f(p)} = ${p[0] - p[1]}`).join(", ")}.`);
  }
}
/** "The difference of two numbers is 32. The bigger number is 87. What is the smaller number?" (or the smaller one is given). */
function twoNums(rnd: Rnd, level: Level, a: number, d: number, findBig: boolean): Question {
  const s = a - d, n = findBig ? a : s, given = findBig ? `The smaller number is ${s}` : `The bigger number is ${a}`;
  const cands: [number, string][] = findBig ? [[Math.abs(d - s), `The bigger number is the smaller one and the difference together: ${s} + ${d} = ${a}.`], [a - 10, `${dO(s)} + ${dO(d)} = ${onesW(dO(s) + dO(d))}, a new ten: ${s} + ${d} = ${a}.`], [a + 10, `${s} + ${d} = ${a}, not ${a + 10}.`], [a + 1, `${s} + ${d} = ${a}, not ${a + 1}.`], [a - 1, `${s} + ${d} = ${a}, not ${a - 1}.`]]
    : [[a + d, `The smaller number is less than ${a}: take away, ${a} ${M} ${d} = ${s}.`], [d, `${d} is the difference; the smaller number is ${a} ${M} ${d} = ${s}.`], [s + 10, `${a} ${M} ${d} = ${s}, not ${s + 10}.`], [s - 10, `${a} ${M} ${d} = ${s}, not ${s - 10}.`], [s + 1, `${a} ${M} ${d} = ${s}, not ${s + 1}.`]];
  return numQ(level, `The difference of two numbers is ${d}. ${given}. What is the ${findBig ? "bigger" : "smaller"} number?`, n, shuffled(rnd, cands).filter(([x]) => x > 0 && x !== n), `${n}. ${findBig ? `${s} + ${d} = ${a}` : `${a} ${M} ${d} = ${s}`}; check: ${a} ${M} ${s} = ${d}.`, {}, 200);
}
/** "Which is greater, 82 − 47 or 61 − 29, and by how much?" */
function cmpDiff(rnd: Rnd, level: Level, p: [number, number], q: [number, number]): Question {
  const e1 = `${p[0]} ${M} ${p[1]}`, e2 = `${q[0]} ${M} ${q[1]}`, x = p[0] - p[1], y = q[0] - q[1], k = Math.abs(x - y), big = x > y ? e1 : e2, small = x > y ? e2 : e1, R = (e: string, v: number) => `${e}, by ${v}`, said = `${e1} = ${x} and ${e2} = ${y}`;
  return textQ(level, `Which is greater, ${e1} or ${e2}, and by how much?`, R(big, k), shuffled(rnd, [[R(small, k), `${cap(said)}: ${big} is greater.`], [R(big, k + 10), `${cap(said)}: ${Math.max(x, y)} ${M} ${Math.min(x, y)} = ${k}.`], ["They are the same", `${cap(said)}.`], [R(big, k + 1), `${cap(said)}: ${Math.max(x, y)} ${M} ${Math.min(x, y)} = ${k}.`]]),
    `${R(big, k)}. ${cap(said)}: ${Math.max(x, y)} ${M} ${Math.min(x, y)} = ${k}.`);
}
/** "Tao takes a number away from 92 and gets 37. Which number did Tao take away?" */
function whatTaken(rnd: Rnd, level: Level, a: number, n: number): Question {
  const who = pick(rnd, NAMES), b = a - n;
  return numQ(level, `${who} takes a number away from ${a} and gets ${n}. Which number did ${who} take away?`, b, shuffled(rnd, [[a + n, `Do not add: count on from ${n} to ${a}, or take ${n} from ${a}.`], [n, `${n} is what is left; what was taken is ${a} ${M} ${n} = ${b}.`], [b + 10, `${a} ${M} ${b + 10} = ${n - 10}, not ${n}.`], [b - 10, `${a} ${M} ${b - 10} = ${n + 10}, not ${n}.`], [b + 1, `${a} ${M} ${b + 1} = ${n - 1}, not ${n}.`]] as [number, string][]).filter(([x]) => x > 0 && x !== b),
    `${b}. ${a} ${M} ${n} = ${b}; check: ${n} + ${b} = ${a}.`, {}, 200);
}

// ---- 6-6 and 6-7: Grade 2's own subtraction stories (one and two steps), solved with bar diagrams ----
type Kind6 = "sell" | "jump" | "broken" | "gave" | "seats" | "fewerAll" | "moreThan" | "spend";
const SHOP: string[] = ["kites", "lanterns", "paper fans", "mooncakes"];
function story6(rnd: Rnd, kind: Kind6, x: number, y: number, z = 0): { q: string; eq: string; pic?: CountPic; how: string } {
  const [N, P] = shuffled(rnd, NAMES), O = pick(rnd, OBJ)[1], S = pick(rnd, SHOP), bar = (parts: number[], ask: number): CountPic => ({ kind: "bar", parts, ask });
  switch (kind) {
    case "sell": return { q: `A shop has ${x} ${S}. It sells ${y} of them. How many ${S} does the shop have left?`, eq: `${x} ${M} ${y} = ___`, pic: bar([y, x - y], 1), how: `Take away the ${y} sold: ` };
    case "jump": return { q: `${N} jumps rope ${x} times. ${P} jumps rope ${y} times. How many more times does ${N} jump than ${P}?`, eq: `${x} ${M} ${y} = ___`, pic: { kind: "barCmp", big: x, small: y, ask: "diff", names: [N, P] }, how: "Compare: take the smaller number from the bigger one: " };
    case "broken": return { q: `A tub holds ${x} crayons. ${y} of them are broken. How many crayons are not broken?`, eq: `${x} ${M} ${y} = ___`, pic: bar([y, x - y], 1), how: `The broken ones and the others make ${x}: ` };
    case "gave": return { q: `${N} gave ${y} stickers to friends. Now ${N} has ${x} stickers. How many stickers did ${N} have at first?`, eq: `___ ${M} ${y} = ${x}`, pic: bar([x, y], -1), how: `Put back the ${y} given away: ${x} + ${y} = ${x + y}. ` };
    case "seats": return { q: `A bus has ${x} seats. ${y} children and ${z} grown-ups sit down. How many seats are empty?`, eq: `${x} ${M} ${y} ${M} ${z} = ___`, pic: bar([y, z, x - y - z], 2), how: "Two steps: take away the children, then the grown-ups: " };
    case "fewerAll": return { q: `${N} has ${x} ${O}. ${P} has ${y} fewer ${O} than ${N}. How many ${O} do they have in all?`, eq: `${x} + ${x - y} = ___`, how: `Two steps: ${P} has ${x} ${M} ${y} = ${x - y}, then add what ${N} has: ` };
    case "moreThan": return { q: `${N} has ${x} ${O}. That is ${y} more than ${P} has. How many ${O} does ${P} have?`, eq: `${x} ${M} ${y} = ___`, pic: { kind: "barCmp", big: x, small: x - y, ask: "small", names: [N, P] }, how: `${P} has ${y} fewer than ${N}: ` };
    case "spend": return { q: `${N} has ${x}¢. ${N} buys a pen for ${y}¢ and a ruler for ${z}¢. How many cents does ${N} have left?`, eq: `${x} ${M} ${y} ${M} ${z} = ___`, pic: bar([y, z, x - y - z], 2), how: "Two steps: take away the pen, then the ruler: " };
  }
}
/** A Topic 6 story solved (with its bar diagram when `withPic`). */
function storyQ6(rnd: Rnd, level: Level, kind: Kind6, x: number, y: number, z: number, withPic: boolean): Question {
  const st = story6(rnd, kind, x, y, z), n = solve(st.eq), done = fillIn(st.eq, n), chk = (v: number) => `Check it in the equation: ${sides(fillIn(st.eq, v))}`;
  const c: [number, string][] = kind === "seats" || kind === "spend" ? [[x - y, "That is only the first step: take away both."], [x - y + z, `Both are taken away: ${x} ${M} ${y} ${M} ${z}.`], [x - z, `That leaves out the ${y}.`]]
    : kind === "fewerAll" ? [[x - y, `That is only the first step: then add ${x}.`], [2 * x + y, `${y} fewer: take ${y} away, do not add it.`], [x + y, `Two steps: ${x} ${M} ${y} = ${x - y}, then add ${x}.`]]
    : kind === "gave" ? [[x - y, `${y} were given away, so there were more at first: add them back.`], [x, `${x} is how many there are now; at first there were more.`]]
    : [[x + y, kind === "jump" ? "To compare, take the smaller number from the bigger one." : kind === "moreThan" ? `"More" is about ${st.q.split(" ")[0]}: the other has ${y} fewer, so take away.` : "Some are taken away: adding does not fit this story."]];
  const reg = dO(x) < dO(y) && kind !== "gave" && kind !== "fewerAll" && kind !== "seats" && kind !== "spend", carry = kind === "gave" && dO(x) + dO(y) >= 10;
  c.push([n + 10, reg ? `A ten is broken for the ones, so one ten fewer is left. ${chk(n + 10)}` : chk(n + 10)], [n - 10, carry ? `The ones make a new ten: ${x} + ${y} = ${n}. ${chk(n - 10)}` : chk(n - 10)], [n + 1, chk(n + 1)], [n - 1, chk(n - 1)]);
  return numQ(level, st.q, n, c.filter(([o]) => o !== n && o > 0), `${n}. ${st.how}${checked(done)}`, { shuffle: true, ...(withPic && st.pic ? { pic: st.pic } : {}) }, 200);
}
/** "Which equation matches the story?" (exactly one is true with the story's answer in the blank). */
function storyEq6(rnd: Rnd, level: Level, kind: Kind6, x: number, y: number): Question {
  const st = story6(rnd, kind, x, y), n = solve(st.eq), [p, q] = (st.q.match(/\d+/g) ?? []).map(Number);
  const forms = [`${p} ${M} ${q} = ___`, `${q} ${M} ${p} = ___`, `${p} + ${q} = ___`, `___ + ${p} = ${q}`, `${p} ${M} ___ = ${q}`, `___ ${M} ${p} = ${q}`, `${q} ${M} ___ = ${p}`, `___ ${M} ${q} = ${p}`, `${p} + ___ = ${q}`, `___ = ${p} ${M} ${q}`];
  const ok = (e: string) => [...e.matchAll(/(\d+) − (\d+)/g)].every((m) => Number(m[1]) > Number(m[2]));
  const wrong = shuffled(rnd, forms.filter((e) => e !== st.eq && ok(e) && !holds(fillIn(e, n)) && solveN(e) !== null)).slice(0, 3).map((e) => [e, `With this equation the blank would be ${solveN(e)}, and that does not fit the story. ${cap(st.how.trim())}`]);
  return textQ(level, `${st.q} Which equation matches the story?`, st.eq, wrong, `${st.eq}. ${st.how}${checked(fillIn(st.eq, n))}`);
}
/** "Which bar diagram shows the story?" (picture answers; a take-away or part-unknown story). */
function barPick6(rnd: Rnd, level: Level, kind: Kind6, x: number, y: number): Question {
  const st = story6(rnd, kind, x, y), p = st.pic as Extract<CountPic, { kind: "bar" }>, n = solve(st.eq), whole = total(p.parts), known = p.parts.filter((_, j) => j !== p.ask)[0];
  const say = (c: Extract<CountPic, { kind: "bar" }>) => `${c.parts.map((v, j) => (j === c.ask ? "?" : v)).join(" and ")} make ${c.ask === -1 ? "?" : total(c.parts)}`;
  const opts: Opt[] = [{ label: say(p), pic: p, ok: true, why: "It shows the numbers of the story and puts the question mark on what the story asks." }];
  const alt: Extract<CountPic, { kind: "bar" }>[] = [{ kind: "bar", parts: [known, whole], ask: -1 }, { kind: "bar", parts: [known, n + 10], ask: 1 }, { kind: "bar", parts: [whole, n], ask: 1 }, { kind: "bar", parts: [known, n + 1], ask: 1 }];
  for (const c of alt) { const l = say(c); if (!opts.some((o) => o.label === l)) opts.push({ label: l, pic: c, ok: false, why: total(c.parts) !== whole ? `Its numbers do not fit the story: the whole is ${whole}, and ${known} is a part.` : "It puts the question mark on the wrong part: look at what the story asks." }); }
  return pickOne(rnd, level, `${st.q} Which bar diagram shows the story?`, opts.slice(0, 4));
}

const T6 = {
  modOne: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, k] = sub1(rnd, [31, 59]); return leftRC(rnd, level, a, k); }
      case 1: { for (;;) { const a = int(rnd, 31, 69); if (dO(a) >= 3 && dO(a) <= 6) return noBreakK(rnd, level, a); } }
      case 2: { const [a, k] = sub1(rnd, [51, 79]); return crossedOut(rnd, level, a, k); }
      case 3: { const [a, k] = sub1(rnd, [51, 79]); return leavesRC(rnd, level, a, k); }
      case 4: { for (;;) { const a = int(rnd, 71, 99), k1 = int(rnd, 2, 4), k2 = int(rnd, 2, 4); if (k1 + k2 < dO(a) && k1 !== k2) return twoCross(rnd, level, a, k1, k2); } }
      default: { for (;;) { const a = int(rnd, 71, 99); if (dO(a) >= 3 && dO(a) <= 7) return countNoBreak(rnd, level, a); } }
    }
  }),
  modOneR: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, k] = subP1(rnd, [31, 59]); return brokeRC(rnd, level, a, k); }
      case 1: { const [a, k] = subP1(rnd, [31, 59]); return brokeLeft(rnd, level, a, k); }
      case 2: return needBreak(rnd, level, true, true, [41, 79]);
      case 3: { const [a, k] = subP1(rnd, [51, 79]); return afterBreak(rnd, level, a, k); }
      case 4: { const [a, k] = subP1(rnd, [61, 99]); return whatDid(rnd, level, a, k, false); }
      default: { for (;;) { const [a, k1] = subP1(rnd, [71, 99]), k2 = int(rnd, 3, 9); if (dO(a - k1) < k2 && k2 !== k1 && a - k1 - k2 >= 11) return twoTake(rnd, level, a, k1, k2); } }
    }
  }),
  modTwo: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = sub2(rnd, [45, 69]); return leftRC(rnd, level, a, b); }
      case 1: { const [a, b] = sub2(rnd, [45, 69]); return crossWhat(rnd, level, a, b); }
      case 2: { const [a, b] = sub2(rnd, [55, 89]); return crossedOut(rnd, level, a, b); }
      case 3: return needBreak(rnd, level, false, false, [55, 89]);
      case 4: { for (;;) { const p = sub2(rnd, [65, 99]), q = sub2(rnd, [65, 99]); if (p[0] - p[1] !== q[0] - q[1] && p[0] !== q[0]) return cmpLeft(rnd, level, p, q); } }
      default: { for (;;) { const [a, b] = sub2(rnd, [75, 99]), j = int(rnd, 1, 3); if (a - b - 10 * j >= 11) return crossThen(rnd, level, a, b, j); } }
    }
  }),
  modTwoR: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = sub2R(rnd, [41, 69]); return brokeLeft(rnd, level, a, b); }
      case 1: { const [a, b] = sub2R(rnd, [41, 69]); return cubesAfter(rnd, level, a, b); }
      case 2: return needBreak(rnd, level, true, false, [55, 89]);
      case 3: { const [a, b] = sub2R(rnd, [55, 89]); return whatDid(rnd, level, a, b, false); }
      case 4: { const [a, b] = sub2R(rnd, [65, 99]); return rodsLeftR(rnd, level, a, b); }
      default: { for (;;) { const [a, b] = sub2R(rnd, [75, 99]), c = int(rnd, 12, 39); if (dO(c) > dO(a - b) && a - b - c >= 11) return twoTake(rnd, level, a, b, c); } }
    }
  }),
  pdOne: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, k] = sub1(rnd, [31, 59]); return colBox(rnd, level, a, k, false, "Subtract the ones, then write the tens. "); }
      case 1: { const [a, k] = sub1(rnd, [31, 59]); return missDigitSub(rnd, level, a, k, "n1"); }
      case 2: { const [a, k] = sub1(rnd, [91, 99]); return eqQ(rnd, level, `${a} ${M} ___ = ${a - k}`, [[a - k, `${a - k} is what is left; the blank is what is taken.`], [dO(a - k), `${dO(a - k)} is the ones digit left.`], [k + 10, `${k + 10} is a ten too many.`]], `Only the ones change: ${dO(a)} ${M} ${k} = ${dO(a - k)}, so`, "", {}, 100); }
      case 3: { const [a, k] = sub1(rnd, [51, 79]); return sameAs6(rnd, level, a, k); }
      case 4: { for (;;) { const [a1, k] = sub1(rnd, [21, 69]), j = int(rnd, 2, 3); if (a1 + 10 * j <= 99) return sameK(rnd, level, a1, a1 + 10 * j, k); } }
      default: { for (;;) { const a = int(rnd, 71, 99), ks = [int(rnd, 1, 3), int(rnd, 1, 3), int(rnd, 1, 3)]; if (total(ks) <= dO(a) - 1) return chainK(rnd, level, a, ks); } }
    }
  }),
  pdOneR: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, k] = subP1(rnd, [31, 59]); return colBox(rnd, level, a, k, true, "A ten was broken. Subtract the ones, then the tens. "); }
      case 1: { const [a, k] = subP1(rnd, [31, 59]); return colTrade(rnd, level, a, k, "ones"); }
      case 2: { const [a, k] = subP1(rnd, [51, 79]); return toTenRest(rnd, level, a, k); }
      case 3: { for (;;) { const a = int(rnd, 51, 79); if (dO(a) >= 2 && dO(a) <= 7) return countBreak(rnd, level, a); } }
      case 4: { for (;;) { const a = int(rnd, 61, 99), k1 = int(rnd, 3, 9), k2 = int(rnd, 3, 9), n = a - k1 - k2; if (dO(a) && dO(a) < k1 + k2 && k1 + k2 !== 10 && k1 !== k2 && n >= 11) return eqQ(rnd, level, `___ ${M} ${k1} ${M} ${k2} = ${n}`, [...(n - k1 - k2 > k1 + k2 ? [[n - k1 - k2, "Add back, do not take away again."]] as [number, string][] : []), [n + k1, `${k2} was taken away too: add back both.`], [a - 10, `The ones make a new ten when you add back: ${n} + ${k1} + ${k2} = ${a}.`]], `Add back both: ${n} + ${k1} + ${k2} = ${a}:`, "", {}, 100); } }
      default: { for (;;) { const [a, k1] = subP1(rnd, [61, 99]), k2 = int(rnd, 3, 9); if (dO(a - k1) < k2 && a - k1 - k2 >= 11 && k2 !== k1) return chainK(rnd, level, a, [k1, k2]); } }
    }
  }),
  pvNo: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = sub2(rnd, [45, 69]); return colBox(rnd, level, a, b, false, "Subtract the ones, then the tens. "); }
      case 1: { const [a, b] = sub2(rnd, [45, 69]); return tensOnesLeft(rnd, level, a, b); }
      case 2: { const [a, b] = sub2(rnd, [55, 89]); return missDigitSub(rnd, level, a, b, pick(rnd, ["a1", "b10"] as const)); }
      case 3: { for (;;) { const n = int(rnd, 21, 59); if (dO(n) >= 1 && dO(n) <= 7) return diffIs(rnd, level, n); } }
      case 4: { const [a, b] = sub2(rnd, [65, 99]); return errType(rnd, level, a, b); }
      default: { for (;;) { const a = int(rnd, 75, 99), b = int(rnd, 11, 35), c = int(rnd, 11, 35); if (dO(b) && dO(c) && dO(b) + dO(c) < dO(a) && a - b - c >= 11 && b !== c) return eqQ(rnd, level, `${a} ${M} ${b} ${M} ${c} = ___`, [[a - b, `That is only the first step: then take away ${c}.`], [a - b + c, `${c} is taken away too.`], [a - b - c + 10, `${a} ${M} ${b} = ${a - b}, then ${a - b} ${M} ${c} = ${a - b - c}.`]], `${a} ${M} ${b} = ${a - b}, then ${a - b} ${M} ${c}:`, "", {}, 100); } }
    }
  }),
  pvR: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = sub2R(rnd, [41, 69]); return colBox(rnd, level, a, b, true, "A ten was broken. Subtract the ones, then the tens. "); }
      case 1: { const [a, b] = sub2R(rnd, [41, 69]); return regroupOnes(rnd, level, a, b); }
      case 2: { const [a, b] = sub2R(rnd, [55, 89]); return colTrade(rnd, level, a, b, "tens"); }
      case 3: { const [a, b] = sub2R(rnd, [55, 89]); return tensOnesLeft(rnd, level, a, b); }
      case 4: { const [a, b] = sub2R(rnd, [65, 99]); return whatDid(rnd, level, a, b, true); }
      default: { const [a, b] = sub2R(rnd, [65, 99]); return missDigitSub(rnd, level, a, b, pick(rnd, ["a1", "b10"] as const)); }
    }
  }),
  breakTwo: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = sub2(rnd, [45, 69]), T = 10 * dT(b); return eqQ(rnd, level, `${a - T} ${M} ${dO(b)} = ___`, [[a - T, `That is after the first step; take ${dO(b)} more.`], [a - T + dO(b), "Take away, do not add."]], "", `Break apart ${b} into ${T} and ${dO(b)}: ${a} ${M} ${T} = ${a - T}, then`, {}, 100); }
      case 1: { const [a, b] = sub2(rnd, [45, 69]); return nextPart(rnd, level, a, b); }
      case 2: { const [a, b] = sub2R(rnd, [55, 89]), T = 10 * dT(b), X = a - T, u = dO(a), r = dO(b) - u; return eqQ(rnd, level, `${X - u} ${M} ___ = ${a - b}`, [[dO(b), `${dO(b)} is all the ones of ${b}; ${u} ${u === 1 ? "is" : "are"} already taken.`], [u, `${u} took ${X} to ${X - u}; the rest of ${dO(b)} is ${r}.`], [r + 10, `${r + 10} is a ten too many.`]], `${T} + ${u} + ${r} = ${b}:`, `${a} ${M} ${b}: ${a} ${M} ${T} = ${X}, ${X} ${M} ${u} = ${X - u}, then`, {}, 100); }
      case 3: { const [a, b] = sub2R(rnd, [55, 89]), T = 10 * dT(b), X = a - T; return eqQ(rnd, level, `${X} ${M} ${dO(b)} = ___`, [[backW(X, dO(b)), `${onesW(dO(X))} ${dO(X) === 1 ? "is" : "are"} fewer than ${dO(b)}: stop on the ten, ${X} ${M} ${dO(X)} = ${X - dO(X)}, then ${dO(b) - dO(X)} more.`], [X, `That is after the first step; take ${dO(b)} more.`]], `${X} ${M} ${dO(X)} = ${X - dO(X)}, then ${M} ${dO(b) - dO(X)}:`, `${a} ${M} ${b}: ${a} ${M} ${T} = ${X}, then`, {}, 100); }
      case 4: { const [a, b] = sub2R(rnd, [65, 99]); return stepWrong3(rnd, level, a, b); }
      default: { const [a, b] = sub2R(rnd, [65, 99]); return twoWays6(rnd, level, a, b); }
    }
  }),
  subNo: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = sub2(rnd, [45, 69]); return plainSub(rnd, level, a, b); }
      case 1: { const [a, b] = sub2(rnd, [45, 69]); return colBox(rnd, level, a, b, false, "Subtract the ones, then the tens. "); }
      case 2: return bestDiff(rnd, level, true, false, [55, 89]);
      case 3: return between6(rnd, level, int(rnd, 2, 5), false);
      case 4: { const [a, b] = sub2(rnd, [65, 99]), n = a - b, bad = pick(rnd, [n + 10, n - 10, n + 1, n - 1]); const tr: string[] = []; while (tr.length < 3) { const [x, y] = sub2(rnd, [65, 99]), e = `${x} ${M} ${y} = ${x - y}`; if (!tr.includes(e) && x !== a) tr.push(e); } return trueQ(level, "Which subtraction equation is NOT true?", `${a} ${M} ${b} = ${bad}`, tr, true); }
      default: { const [a, d] = sub2(rnd, [65, 99]); return twoNums(rnd, level, a, d, false); }
    }
  }),
  subR: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = sub2R(rnd, [41, 69]); return plainSub(rnd, level, a, b); }
      case 1: { const [a, b] = sub2R(rnd, [41, 69]); return colBox(rnd, level, a, b, false, "Break a ten if you need to. Subtract the ones, then the tens. "); }
      case 2: return bestDiff(rnd, level, false, true, [55, 89]);
      case 3: { const [a, b] = sub2R(rnd, [55, 89]), n = a - b; return eqQ(rnd, level, `${a} ${M} ___ = ${n}`, [[n, `${n} is the difference; the blank is what is taken.`], [backW(a, n), `${onesW(dO(a))} ${dO(a) === 1 ? "is" : "are"} fewer than ${dO(n)}: break a ten.`]], `${a} ${M} ${n} = ${b}, so`, "", {}, 100); }
      case 4: { const [a, b] = sub2R(rnd, [65, 99]), n = a - b; return trueQ(level, "Which subtraction equation is true?", `${a} ${M} ${b} = ${n}`, shuffled(rnd, [`${a} ${M} ${b} = ${backW(a, b)}`, `${a} ${M} ${b} = ${n + 10}`, `${a} ${M} ${b} = ${n - 1}`, `${a} ${M} ${b} = ${n + 1}`])); }
      default: { for (;;) { const s = int(rnd, 21, 59), d = int(rnd, 21, 49); if (dO(s) + dO(d) > 10 && s + d <= 99 && s !== d) return twoNums(rnd, level, s + d, d, true); } }
    }
  }),
  fromTwo: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return fromTen(rnd, level, 10 * int(rnd, 4, 7), int(rnd, 2, 9));
      case 1: { for (;;) { const a = 10 * int(rnd, 5, 9), b = int(rnd, 12, a - 11); if (dO(b)) return fromTen(rnd, level, a, b); } }
      case 2: { for (;;) { const p = sub2R(rnd, [55, 89]), q = sub2R(rnd, [55, 89]); if (p[0] - p[1] !== q[0] - q[1] && Math.abs(p[0] - p[1] - q[0] + q[1]) < 30) return cmpDiff(rnd, level, p, q); } }
      case 3: { for (;;) { const [a, b] = sub2R(rnd, [61, 99]), c = int(rnd, 12, 29); if (dO(c) && a - b - c >= 11 && c !== b) return eqQ(rnd, level, `${a} ${M} ${b} ${M} ${c} = ___`, [[a - b, `That is only the first step: then take away ${c}.`], [backW(a, b) - c, `${onesW(dO(a))} ${dO(a) === 1 ? "is" : "are"} fewer than ${dO(b)}: break a ten. ${a} ${M} ${b} = ${a - b}.`]], `${a} ${M} ${b} = ${a - b}, then ${a - b} ${M} ${c}:`, "", {}, 100); } }
      case 4: { for (;;) { const [a, b] = sub2R(rnd, [65, 99]), c = int(rnd, a - b + 11, 99); if (c !== a && dO(c) && c - (a - b) !== b && c > b) return eqQ(rnd, level, `${a} ${M} ${b} = ${c} ${M} ___`, [[b, `${b} is taken from ${a}; ${c} needs a different number to leave ${a - b}.`], [a - b, `${a - b} is the difference; the blank is what is taken from ${c}.`]], "", "", {}, 100); } }
      default: { const [a, b] = sub2R(rnd, [65, 99]); return whatTaken(rnd, level, a, a - b); }
    }
  }),
  complete: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = sub2(rnd, [91, 99]), n = a - b; return eqQ(rnd, level, `${a} ${M} ___ = ${n}`, [[n, `${n} is the difference; the blank is what is taken.`], [b + 10, `${b + 10} is a ten too many.`]], `${a} ${M} ${n} = ${b}, so`, "", {}, 200); }
      case 1: { for (;;) { const [a, b] = sub2(rnd, [45, 79]), c = int(rnd, 2, 9), n = a - b - c; if (dO(a) - dO(b) > c && n >= 11) return eqQ(rnd, level, `___ ${M} ${b} ${M} ${c} = ${n}`, [...(n - b - c > b + c ? [[n - b - c, "Add back, do not take away again."]] as [number, string][] : []), [n + b, `${c} was taken away too: add back both.`], ...(n > b ? [[n + c, `${b} was taken away too: add back both.`]] as [number, string][] : [])], `Add back both: ${n} + ${b} + ${c} = ${a}:`, "", {}, 100); } }
      case 2: { const [a, b] = sub2R(rnd, [55, 89]), n = a - b; return eqQ(rnd, level, `${a} ${M} ___ = ${n}`, [[n, `${n} is the difference; the blank is what is taken.`], [backW(a, n), `${onesW(dO(a))} ${dO(a) === 1 ? "is" : "are"} fewer than ${dO(n)}: break a ten.`]], `${a} ${M} ${n} = ${b}, so`, "", {}, 100); }
      case 3: { const [a, b] = sub2R(rnd, [55, 89]), n = a - b; return eqQ(rnd, level, `___ ${M} ${b} = ${n}`, [...(n - b > b ? [[n - b, "Add back, do not take away again."]] as [number, string][] : []), [a - 10, `${dO(n)} + ${dO(b)} = ${onesW(dO(n) + dO(b))}, a new ten: ${n} + ${b} = ${a}.`]], `Add back: ${n} + ${b} = ${a}:`, "", {}, 100); }
      case 4: { for (;;) { const [c, d] = sub2R(rnd, [65, 99]), a = int(rnd, c - d + 12, 99); if (a !== c && dO(a) && a - (c - d) !== d && d < a) return eqQ(rnd, level, `${a} ${M} ___ = ${c} ${M} ${d}`, [[d, `${d} is taken from ${c}; ${a} needs a different number to leave ${c - d}.`], [c - d, `${c - d} is what both sides make; the blank is what is taken from ${a}.`]], "", "", {}, 100); } }
      default: { for (;;) { const a = int(rnd, 71, 99), b = int(rnd, 12, 29), c = int(rnd, 12, 29), n = a - b - c; if (n >= 11 && dO(a) && dO(b) && dO(c) && b !== c && dO(a) < dO(b) + dO(c)) return eqQ(rnd, level, `${a} ${M} ___ ${M} ${c} = ${n}`, [...(n > c ? [[b + c, `${a} ${M} ${n} = ${b + c}: that is both numbers taken; take away ${c} to find the blank.`]] as [number, string][] : [])], `${a} ${M} ${n} = ${b + c} is taken in all, and ${b + c} ${M} ${c} = ${b}:`, "", {}, 100); } }
    }
  }),
  word: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = sub2(rnd, [41, 69]); return storyQ6(rnd, level, "sell", a, b, 0, false); }
      case 1: { const [a, b] = sub2R(rnd, [41, 69]); return storyQ6(rnd, level, "jump", a, b, 0, false); }
      case 2: { const [a, b] = sub2R(rnd, [55, 89]); return storyQ6(rnd, level, "broken", a, b, 0, false); }
      case 3: { for (;;) { const x = int(rnd, 21, 59), y = int(rnd, 12, 38); if (x + y <= 99 && dO(x) + dO(y) > 10 && x !== y) return storyQ6(rnd, level, "gave", x, y, 0, false); } }
      case 4: { for (;;) { const x = int(rnd, 60, 90), y = int(rnd, 12, 35), z = int(rnd, 12, 35); if (x - y - z >= 11 && y !== z && dO(y) && dO(z)) return storyQ6(rnd, level, pick(rnd, ["seats", "spend"] as const), x, y, z, false); } }
      default: { for (;;) { const x = int(rnd, 31, 55), y = int(rnd, 12, 19); if (2 * x - y <= 99 && dO(x) && dO(x) < dO(y)) return storyQ6(rnd, level, "fewerAll", x, y, 0, false); } }
    }
  }),
  model: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = sub2(rnd, [41, 69]); return storyQ6(rnd, level, "sell", a, b, 0, true); }
      case 1: { const [a, b] = sub2R(rnd, [41, 69]); return barPick6(rnd, level, "broken", a, b); }
      case 2: { const [a, b] = sub2R(rnd, [55, 89]); return storyQ6(rnd, level, "jump", a, b, 0, true); }
      case 3: { const [a, b] = sub2R(rnd, [55, 89]); return storyQ6(rnd, level, "moreThan", a, b, 0, true); }
      case 4: { for (;;) { const x = int(rnd, 31, 59), y = int(rnd, 12, 38); if (x + y <= 99 && dO(x) + dO(y) > 10 && x !== y) return storyEq6(rnd, level, "gave", x, y); } }
      default: { for (;;) { const x = int(rnd, 60, 95), y = int(rnd, 12, 35), z = int(rnd, 12, 35); if (x - y - z >= 11 && y !== z && dO(y) && dO(z)) return storyQ6(rnd, level, pick(rnd, ["seats", "spend"] as const), x, y, z, true); } }
    }
  }),
};

// ==== Topic 7: More Solving Problems Involving Addition and Subtraction. Grade 1 Topic 5 already solves one-step stories
// to 20 (start and change unknown, compare), makes true equations to 20 ("4 + 9 = 6 + ___") and picks the signs of
// "8 ___ 5 ___ 13"; Grade 2 Topics 1 to 6 solve one- and two-step stories with Topic 1's sentences, balance equations to
// 20 and write two-digit sentences with a blank on one side. Topic 7 goes further (Common Core 2.OA.A.1, 2.NBT.B.5,
// 2.NBT.B.9): Grade 2's own stories for every situation (add to, take from, put together, take apart, compare) with the
// unknown in every place, models (bar diagrams, compare bars) chosen and read, two-step stories with the start or the
// change unknown and the hidden first step, equations balanced with two-digit numbers on both sides (by working out a side,
// or by seeing how the numbers change), the mistakes children make with = named, the signs that make a sentence true, and
// number sentences that tell a story (an addition and a subtraction both can), checked and argued about ====
type Kind7 = "cart" | "shells" | "birds" | "train" | "album" | "ducks" | "choir" | "cars" | "pts" | "ptsFewer" | "ptsMore" | "ptsLess" | "kiteLow" | "kiteHigh" | "kiteDiff"
  | "bus" | "garden" | "shelf" | "fish" | "teams" | "teamsAll" | "cookies" | "book";
interface Story7 { q: string; eq: string; pic?: CountPic; how: string; first?: number }
/** A Topic 7 story (Grade 2's own sentences); x, y, z as each kind says; `first`: the answer of the hidden first step. */
function story7(rnd: Rnd, kind: Kind7, x: number, y: number, z = 0): Story7 {
  const [N, P] = shuffled(rnd, NAMES), b2 = (parts: number[], ask: number): CountPic => ({ kind: "bar", parts, ask });
  const cmp = (big: number, small: number, ask: "big" | "small" | "diff"): CountPic => ({ kind: "barCmp", big, small, ask, names: [N, P] });
  switch (kind) {
    case "cart": return { q: `A library cart holds ${x} books. A teacher puts ${y} more books on it. How many books are on the cart now?`, eq: `${x} + ${y} = ___`, pic: b2([x, y], -1), how: `Add the ${y} books put on: ` };
    case "shells": return { q: `${N} had ${x} shells in a box. After a day at the beach, the box holds ${x + y} shells. How many shells did ${N} find at the beach?`, eq: `${x} + ___ = ${x + y}`, pic: b2([x, y], 1), how: `Count up from ${x} to ${x + y}: ` };
    case "birds": return { q: `Some birds sat in a tree. Then ${y} more birds flew in. Now ${x + y} birds sit in the tree. How many birds sat in the tree at first?`, eq: `___ + ${y} = ${x + y}`, pic: b2([x, y], 0), how: `Take away the ${y} birds that flew in: ` };
    case "train": return { q: `${x} people ride on a train. At the station, ${y} people get off. How many people are still on the train?`, eq: `${x} ${M} ${y} = ___`, pic: b2([y, x - y], 1), how: `Take away the ${y} people who got off: ` };
    case "album": return { q: `${N} had ${x} stickers. ${N} put some of them in an album. ${x - y} stickers are not in the album. How many stickers did ${N} put in the album?`, eq: `${x} ${M} ___ = ${x - y}`, pic: b2([y, x - y], 0), how: `The stickers in the album and the others make ${x}: ` };
    case "ducks": return { q: `Some ducks swam on a pond. ${y} ducks flew away. Now ${x - y} ducks swim on the pond. How many ducks swam on the pond at first?`, eq: `___ ${M} ${y} = ${x - y}`, pic: b2([y, x - y], -1), how: `Put back the ${y} ducks that flew away: ` };
    case "choir": return { q: `A school choir has ${x} girls and ${y} boys. How many children sing in the choir?`, eq: `${x} + ${y} = ___`, pic: b2([x, y], -1), how: "Put the girls and the boys together: " };
    case "cars": return { q: `There are ${x + y} cars in a parking lot. ${x} of them are red. The rest are white. How many cars are white?`, eq: `${x} + ___ = ${x + y}`, pic: b2([x, y], 1), how: "The red and the white cars make all the cars: " };
    case "pts": return { q: `${N} scores ${x} points in a game. ${P} scores ${y} points. How many more points does ${N} score than ${P}?`, eq: `${x} ${M} ${y} = ___`, pic: cmp(x, y, "diff"), how: "Compare: take the smaller score from the bigger one: " };
    case "ptsFewer": return { q: `${N} scores ${x} points in a game. ${P} scores ${y} points. How many fewer points does ${P} score than ${N}?`, eq: `${x} ${M} ${y} = ___`, pic: cmp(x, y, "diff"), how: "Compare: take the smaller score from the bigger one: " };
    case "ptsMore": return { q: `${P} scores ${x} points in a game. ${N} scores ${y} more points than ${P}. How many points does ${N} score?`, eq: `${x} + ${y} = ___`, pic: cmp(x + y, x, "big"), how: `${N} scores ${y} more, so add: ` };
    case "ptsLess": return { q: `${N} scores ${x} points in a game. ${P} scores ${y} fewer points than ${N}. How many points does ${P} score?`, eq: `${x} ${M} ${y} = ___`, pic: cmp(x, x - y, "small"), how: `${P} scores ${y} fewer, so take away: ` };
    case "kiteLow": return { q: `${P}'s kite flies ${x} feet high. That is ${y} feet lower than ${N}'s kite. How high does ${N}'s kite fly?`, eq: `${x} + ${y} = ___`, pic: cmp(x + y, x, "big"), how: `${N}'s kite is the higher one, ${y} feet higher, so add: ` };
    case "kiteHigh": return { q: `${N}'s kite flies ${x} feet high. That is ${y} feet higher than ${P}'s kite. How high does ${P}'s kite fly?`, eq: `${x} ${M} ${y} = ___`, pic: cmp(x, x - y, "small"), how: `${P}'s kite is the lower one, ${y} feet lower, so take away: ` };
    case "kiteDiff": return { q: `${N}'s kite flies ${x} feet high. ${P}'s kite flies ${y} feet high. How much higher does ${N}'s kite fly than ${P}'s kite?`, eq: `${x} ${M} ${y} = ___`, pic: cmp(x, y, "diff"), how: "Compare: take the lower from the higher: " };
    case "bus": return { q: `${x} people sit on a bus. At the first stop, ${y} people get on. At the next stop, ${z} people get off. How many people are on the bus now?`, eq: `${x} + ${y} ${M} ${z} = ___`, how: `Two steps: ${x} + ${y} = ${x + y} after the first stop, then take away the ${z} who get off: `, first: x + y };
    case "garden": return { q: `A garden has ${x} red flowers and ${y} yellow flowers. ${N} picks ${z} of them. How many flowers are still in the garden?`, eq: `${x} + ${y} ${M} ${z} = ___`, how: `Two steps: ${x} + ${y} = ${x + y} flowers, then take away the ${z} picked: `, first: x + y };
    case "shelf": return { q: `A shelf holds ${x} jars. ${N} takes ${y} jars off it, then puts ${z} new jars on it. How many jars are on the shelf now?`, eq: `${x} ${M} ${y} + ${z} = ___`, how: `Two steps: ${x} ${M} ${y} = ${x - y}, then add the ${z} new jars: `, first: x - y };
    case "fish": { const r = x + y - z; return { q: `Some fish swam in a pond. ${y} more fish swam in, then ${z} fish swam away. Now ${r} fish swim in the pond. How many fish swam in the pond at first?`, eq: `___ + ${y} ${M} ${z} = ${r}`, how: `Work backwards: put back the ${z} that swam away, ${r} + ${z} = ${r + z}, then take away the ${y} that swam in: `, first: r + z }; }
    case "teams": return { q: `The red team scores ${x} points. The blue team scores ${y} more points than the red team. The green team scores ${z} fewer points than the blue team. How many points does the green team score?`, eq: `${x} + ${y} ${M} ${z} = ___`, how: `Two steps: the blue team scores ${x} + ${y} = ${x + y}, and the green team ${z} fewer: `, first: x + y };
    case "teamsAll": return { q: `The red team scores ${x} points. The blue team scores ${y} fewer points than the red team. How many points do the two teams score in all?`, eq: `${x} ${M} ${y} + ${x} = ___`, how: `Two steps: the blue team scores ${x} ${M} ${y} = ${x - y}, then add the red team's ${x}: `, first: x - y };
    case "cookies": { const r = x - y + z; return { q: `A box has ${x} cookies. ${N} eats ${y} of them. Then ${P} puts in some more cookies. Now the box has ${r} cookies. How many cookies did ${P} put in?`, eq: `${x} ${M} ${y} + ___ = ${r}`, how: `Two steps: ${x} ${M} ${y} = ${x - y} were left, then count up from ${x - y} to ${r}: `, first: x - y }; }
    case "book": return { q: `A book has ${x} pages. ${N} reads ${y} pages on Monday and ${z} pages on Tuesday. How many pages are still to read?`, eq: `${x} ${M} ${y} ${M} ${z} = ___`, pic: b2([y, z, x - y - z], 2), how: `Two steps: ${x} ${M} ${y} = ${x - y}, then take away the ${z} pages of Tuesday: `, first: x - y };
  }
}
const why7 = (st: Story7) => cap(st.how.trim().replace(/:$/, "."));
const known7 = (st: Story7) => numsIn3(st.q);
/** A number sentence tells a story: true, with the story's answer, only the story's numbers, and all of them. */
const fit7 = (o: string, kn: number[], n: number) => { const l = numsIn3(o); return holds(o) && l.includes(n) && l.every((v) => v === n || kn.includes(v)) && kn.every((v) => l.includes(v)); };
/** An equation with one blank that has an answer and never goes below 0 on the way. */
const nonNeg = (e: string) => e.split(" = ").every((s) => { const w = s.split(" "); let r = Number(w[0]); for (let i = 1; i < w.length; i += 2) { r += (w[i] === "+" ? 1 : -1) * Number(w[i + 1]); if (r < 0) return false; } return true; });
function fair(e: string): boolean { const v = solveN(e); return v !== null && nonNeg(fillIn(e, v)); }

/** A Topic 7 story solved: the answer is a number (with its bar diagram when `withPic`). */
function solve7(rnd: Rnd, level: Level, kind: Kind7, x: number, y: number, z: number, withPic: boolean, hi = 100): Question {
  const st = story7(rnd, kind, x, y, z), n = solve(st.eq), [p, q] = known7(st), w = why7(st), chk = (v: number) => `Check it in the equation: ${sides(fillIn(st.eq, v))}`, c: [number, string][] = [];
  if (st.first !== undefined) {
    c.push([st.first, `${st.first} is only the first step; there is one more step to do. ${w}`]);
    switch (kind) {
      case "bus": case "garden": case "teams": c.push([x + y + z, `The ${z} must be taken away, not added. ${w}`], [x - z, `That leaves out the ${y}. ${w}`]); break;
      case "shelf": c.push([x - y - z, `The ${z} new jars are put on the shelf: add them. ${w}`], [x + z, `That leaves out the ${y} jars taken off. ${w}`]); break;
      case "book": c.push([x - y + z, `Tuesday's ${z} pages are read too: take them away. ${w}`], [x - z, `That leaves out Monday's ${y} pages. ${w}`]); break;
      case "fish": { const r = x + y - z; c.push([r + y - z, `That does the story's steps again; work backwards instead. ${w}`], [r + y + z, `The ${y} fish swam in, so there were fewer at first: take them away. ${w}`], [r, `${r} is how many swim now; work backwards to the start. ${w}`]); break; }
      case "teamsAll": c.push([2 * x + y, `The blue team scores ${y} fewer: take ${y} away, do not add it. ${w}`], [2 * x, `The blue team scores ${y} fewer than ${x}, not ${x}. ${w}`]); break;
      case "cookies": { const r = x - y + z; c.push([r, `${r} is how many are in the box now; only some of them were put in. ${w}`], [r - x, `${y} cookies were eaten first, so take them away before you count up. ${w}`], [r + y - x + 10, chk(r + y - x + 10)]); break; }
    }
  } else if (kind === "ducks") c.push([Math.abs(p - q), `The ducks flew away, so there were more at first: add them back. ${w}`]);
  else if (st.eq.endsWith("___") && st.eq.includes("+")) c.push([Math.abs(p - q), `${Math.max(p, q)} ${M} ${Math.min(p, q)} = ${Math.abs(p - q)}: taking away does not fit this story. ${w}`]);
  else c.push([p + q, `${p} + ${q} = ${p + q}: adding does not fit this story. ${w}`]);
  const near = (hi > 20 ? [10, -10] : [2, -2]).map((d): [number, string] => [n + d, chk(n + d)]);
  const rest = shuffled(rnd, [...near, [n + 1, chk(n + 1)], [n - 1, chk(n - 1)], [n + 2, chk(n + 2)], [n - 2, chk(n - 2)]] as [number, string][]);
  return numQ(level, st.q, n, [...c, ...rest].filter(([o]) => o > 0 && o !== n), `${n}. ${st.how}${checked(fillIn(st.eq, n))}`, { shuffle: true, ...(withPic && st.pic ? { pic: st.pic } : {}) }, hi);
}
/** "Which equation matches the story?" (exactly one is true with the story's answer in the blank). */
function storyEq7(rnd: Rnd, level: Level, kind: Kind7, x: number, y: number, z = 0): Question {
  const st = story7(rnd, kind, x, y, z), n = solve(st.eq), [p, q, r] = known7(st);
  const forms = r !== undefined ? [`${p} + ${q} ${M} ${r} = ___`, `${p} ${M} ${q} + ${r} = ___`, `${p} + ${q} + ${r} = ___`, `${p} ${M} ${q} ${M} ${r} = ___`, `___ + ${p} ${M} ${q} = ${r}`, `___ ${M} ${p} + ${q} = ${r}`, `${p} ${M} ${q} + ___ = ${r}`, `${p} + ${q} ${M} ___ = ${r}`, `___ ${M} ${p} ${M} ${q} = ${r}`, `___ + ${p} + ${q} = ${r}`]
    : [`${p} + ${q} = ___`, `${q} + ${p} = ___`, `${p} ${M} ${q} = ___`, `${q} ${M} ${p} = ___`, `${p} + ___ = ${q}`, `___ ${M} ${p} = ${q}`, `${q} + ___ = ${p}`, `___ + ${p} = ${q}`, `${p} ${M} ___ = ${q}`, `${q} ${M} ___ = ${p}`, `___ ${M} ${q} = ${p}`, `___ + ${q} = ${p}`];
  const wrong = shuffled(rnd, forms.filter((e) => e !== st.eq && fair(e) && !holds(fillIn(e, n)))).map((e) => [e, `With this equation the blank would be ${solveN(e)}, and that does not fit the story. ${why7(st)}`]);
  return textQ(level, `${st.q} Which equation matches the story?`, st.eq, wrong, `${st.eq}. ${st.how}${checked(fillIn(st.eq, n))}`);
}
const say7 = (c: CountPic) => (c.kind === "bar" ? `${c.parts.map((v, j) => (j === c.ask ? "?" : v)).join(" and ")} make ${c.ask === -1 ? "?" : total(c.parts)}` : c.kind === "barCmp" ? `${c.names[0]} ${c.ask === "big" ? "?" : c.big}, ${c.names[1]} ${c.ask === "small" ? "?" : c.small}, ${c.ask === "diff" ? "? more" : `${c.big - c.small} more`}` : "");
/** "Which bar diagram shows the story?" (bar diagrams or compare bars as the answers). */
function barPick7(rnd: Rnd, level: Level, kind: Kind7, x: number, y: number): Question {
  const st = story7(rnd, kind, x, y), p = st.pic!, n = solve(st.eq), opts: Opt[] = [{ label: say7(p), pic: p, ok: true, why: "It shows the numbers of the story and puts the question mark on what the story asks." }];
  const alt: [CountPic, string][] = [];
  if (p.kind === "bar") {
    const whole = total(p.parts), [a, b] = p.parts, k = p.parts.filter((_, j) => j !== p.ask)[0];
    if (p.ask === -1) alt.push([{ kind: "bar", parts: [a, b], ask: 1 }, `It shows the whole as known, but the story asks for it: the whole is ${a} + ${b}.`], [{ kind: "bar", parts: [Math.min(a, b), Math.abs(a - b)], ask: 1 }, `${Math.max(a, b)} is a part, not the whole: the parts are ${a} and ${b}.`], [{ kind: "bar", parts: [a + 10, b], ask: -1 }, `Its numbers do not fit the story: the parts are ${a} and ${b}.`], [{ kind: "bar", parts: [a, b + 1], ask: -1 }, `Its numbers do not fit the story: the parts are ${a} and ${b}.`]);
    else alt.push([{ kind: "bar", parts: [k, whole], ask: -1 }, `${whole} is the whole, not a part: the story gives the whole and one part.`], [{ kind: "bar", parts: p.parts, ask: 1 - p.ask }, `It puts the question mark on ${k}, a number the story gives: the missing part is the other one.`], [{ kind: "bar", parts: [k, n + 10], ask: 1 }, `Its numbers do not fit the story: the whole is ${whole}.`], [{ kind: "bar", parts: [k, n + 1], ask: 1 }, `Its numbers do not fit the story: the whole is ${whole}.`]);
  } else if (p.kind === "barCmp") {
    const sw: [string, string] = [p.names[1], p.names[0]];
    if (p.ask === "big") alt.push([{ ...p, big: p.small, small: p.small - (p.big - p.small), ask: "small" }, `${p.names[0]} has the bigger number, not ${p.small}: add the difference.`], [{ ...p, names: sw }, `It swaps the names: ${p.names[0]} has the bigger number.`], [{ ...p, big: p.big + 10, small: p.small + 10 }, `Its numbers do not fit the story: ${p.names[1]} has ${p.small}.`], [{ ...p, big: p.big + 1, small: p.small + 1 }, `Its numbers do not fit the story: ${p.names[1]} has ${p.small}.`]);
    else if (p.ask === "small") alt.push([{ ...p, big: p.big + p.big - p.small, small: p.big, ask: "big" }, `${p.names[1]} has the smaller number, not more than ${p.big}: take the difference away.`], [{ ...p, names: sw }, `It swaps the names: ${p.names[0]} has the bigger number, ${p.big}.`], [{ ...p, big: p.big + 10, small: p.small + 10 }, `Its numbers do not fit the story: ${p.names[0]} has ${p.big}.`], [{ ...p, big: p.big + 1, small: p.small + 1 }, `Its numbers do not fit the story: ${p.names[0]} has ${p.big}.`]);
    else alt.push([{ ...p, names: sw }, `It swaps the names: ${p.names[0]} has ${p.big}.`], [{ ...p, big: p.big + p.small, small: p.big, ask: "big" }, `The story asks how many more, not what both make.`], [{ ...p, big: p.big + 10 }, `Its numbers do not fit the story: ${p.names[0]} has ${p.big}.`], [{ ...p, small: p.small + 1 }, `Its numbers do not fit the story: ${p.names[1]} has ${p.small}.`]);
  }
  for (const [c, why] of alt) { const l = say7(c); if (opts.length < 4 && !opts.some((o) => o.label === l) && !/-|\b0\b/.test(l)) opts.push({ label: l, pic: c, ok: false, why }); }
  return pickOne(rnd, level, `${st.q} Which bar diagram shows the story?`, opts);
}
/** "Which equation matches the bar diagram?" (two-digit parts; the whole or a part asked). */
function barEq7(rnd: Rnd, level: Level, a: number, b: number, ask: number): Question {
  const s = a + b, pic: CountPic = { kind: "bar", parts: [a, b], ask }, n = ask === -1 ? s : ask === 0 ? a : b, k = ask === 0 ? b : a;
  const right = ask === -1 ? `${a} + ${b} = ___` : ask === 0 ? `___ + ${b} = ${s}` : `${a} + ___ = ${s}`;
  const forms = ask === -1 ? [`${a} ${M} ${b} = ___`, `${b} ${M} ${a} = ___`, `${a} + ___ = ${b}`, `${b} + ___ = ${a}`, `${a} ${M} ___ = ${b}`, `${b} ${M} ___ = ${a}`]
    : [`${k} + ${s} = ___`, `${s} + ${k} = ___`, `___ ${M} ${k} = ${s}`, `___ ${M} ${s} = ${k}`, `${k} ${M} ___ = ${s}`, `${s} ${M} ___ = ${k + 10}`];
  const said = ask === -1 ? `the parts ${a} and ${b} make the whole, which is missing` : `the whole is ${s}, and the part you know is ${k}`;
  const wrong = shuffled(rnd, forms.filter((e) => e !== right && fair(e) && !holds(fillIn(e, n)))).map((e) => [e, `In the diagram ${said}. This equation would give ${solveN(e)} for the blank.`]);
  return textQ(level, "Which equation matches the bar diagram?", right, wrong, `${right}. In the diagram ${said}.`, { pic });
}
/** "Which number sentence tells the story?" (the sentence with the answer in it, true). */
function sent7(rnd: Rnd, level: Level, kind: Kind7, x: number, y: number, z = 0): Question {
  const st = story7(rnd, kind, x, y, z), n = solve(st.eq), R = fillIn(st.eq, n), kn = known7(st), [p, q, r] = kn, f = (v: number) => fillIn(st.eq, v);
  const idea: [string, string][] = r === undefined ? [[`${p} + ${q} = ${p + q}`, `It is true, but it does not tell this story. ${why7(st)}`], [`${Math.max(p, q)} ${M} ${Math.min(p, q)} = ${Math.abs(p - q)}`, `It is true, but it does not tell this story. ${why7(st)}`]]
    : [[`${p} + ${q} = ${p + q}`, `That is only one step, and it leaves out the ${r}.`], [`${st.first} ${st.eq.split(" ").slice(3, 5).join(" ")} = ${ev(`${st.first} ${st.eq.split(" ").slice(3, 5).join(" ")}`)}`, `That is only the second step: the sentence must use all the story's numbers. ${why7(st)}`], [`${p} + ${q} + ${r} = ${p + q + r}`, `It is true, but it adds every number. ${why7(st)}`]];
  const slips: [string, string][] = [10, -10, 1, -1].map((d): [string, string] => [f(n + d), `It is false: ${sides(f(n + d))}`]);
  const cands = [...shuffled(rnd, idea), ...shuffled(rnd, slips)].filter(([o]) => !fit7(o, kn, n) && numsIn3(o).every((v) => v > 0 && v <= 100) && !o.includes("-") && !o.includes("undefined"));
  return textQ(level, `${st.q} Which number sentence tells the story?`, R, cands, `${R}. ${st.how}${checked(R)}`);
}
/** The four sentences of a story's fact family (a + b = c and its turn-around, c − a = b, c − b = a). */
function family7(st: Story7, n: number): [number, number, number, string[]] {
  const [c, a, b] = [...known7(st), n].sort((u, v) => v - u);
  return [c, a, b, [`${a} + ${b} = ${c}`, `${b} + ${a} = ${c}`, `${c} ${M} ${a} = ${b}`, `${c} ${M} ${b} = ${a}`]];
}
/** "Which number sentence does NOT tell the story?" (three of the fact family, and one that is false or uses other numbers). */
function notSent7(rnd: Rnd, level: Level, kind: Kind7, x: number, y: number): Question {
  const st = story7(rnd, kind, x, y), n = solve(st.eq), kn = known7(st), [c, a, b, fam] = family7(st, n);
  const bad = pick(rnd, [`${c} + ${a} = ${c + a}`, `${a} + ${b} = ${c + 10}`, `${c} ${M} ${a} = ${b + 1}`, `${c} ${M} ${b} = ${a + 10}`].filter((o) => !fit7(o, kn, n) && numsIn3(o).every((v) => v <= 100)));
  return textQ(level, `${st.q} Which number sentence does NOT tell the story?`, bad, shuffled(rnd, fam).slice(0, 3).map((e) => [e, `It tells the story: it is true and uses ${listW([a, b, c])}. An addition and a subtraction can tell the same story.`]),
    `${bad}. ${holds(bad) ? `It is true, but it does not use the story's answer, ${n}.` : `It is false: ${sides(bad)}`}`);
}
/** "Mei writes 45 + 23 = 68 for the story. Tao writes 68 − 45 = 23. Who is right?" */
function who7(rnd: Rnd, level: Level, kind: Kind7, x: number, y: number): Question {
  const st = story7(rnd, kind, x, y), n = solve(st.eq), kn = known7(st), [c, a, b, good] = family7(st, n);
  const bad = [`${a} + ${b} = ${c + 10}`, `${c} ${M} ${a} = ${b + 1}`, `${c} + ${a} = ${c + a}`, `${c} ${M} ${b} = ${a - 10}`, `${a} + ${b} = ${c - 1}`].filter((o) => !fit7(o, kn, n) && numsIn3(o).every((v) => v > 0 && v <= 100) && !o.includes("-"));
  const [W1, W2] = shuffled(rnd, NAMES.filter((v) => !st.q.includes(v))), ok1 = rnd() < 0.5, ok2 = rnd() < 0.6;
  const e1 = ok1 ? pick(rnd, good) : pick(rnd, bad), e2 = ok2 ? pick(rnd, good.filter((g) => g !== e1)) : pick(rnd, bad.filter((g) => g !== e1));
  const tell = (e: string) => `${e} ${fit7(e, kn, n) ? "tells the story" : holds(e) ? "is true but does not use the story's answer" : "is false"}`;
  const ans = ok1 && ok2 ? "Both are right" : ok1 ? `Only ${W1}` : ok2 ? `Only ${W2}` : "Neither is right", said = `${cap(tell(e1))}, and ${tell(e2)}.`;
  return textQ(level, `${st.q} ${W1} writes ${e1} for the story. ${W2} writes ${e2}. Who is right?`, ans, ["Both are right", `Only ${W1}`, `Only ${W2}`, "Neither is right"].filter((v) => v !== ans).map((v) => [v, said]), `${ans}. ${said}`);
}
/** "Kai says the answer is 45. Is Kai right?" */
function says7(rnd: Rnd, level: Level, kind: Kind7, x: number, y: number): Question {
  const st = story7(rnd, kind, x, y), n = solve(st.eq), [p, q] = known7(st), W = pick(rnd, NAMES.filter((v) => !st.q.includes(v))), opp = [p + q, Math.abs(p - q)].find((v) => v !== n)!;
  const w = rnd() < 0.4 ? n : pick(rnd, [opp, n + 10, n - 10].filter((v) => v > 0 && v <= 100 && v !== n)), yes = `Yes: ${w} fits the story`, no = (v: number) => `No: the answer is ${v}`;
  const ans = w === n ? yes : no(n), right = `${st.how}${checked(fillIn(st.eq, n))}`;
  const pool: [string, string][] = [...(w === n ? [] : [[yes, `${w} does not fit: ${sides(fillIn(st.eq, w))}`] as [string, string]]),
    ...shuffled(rnd, [opp, n + 10, n - 10, n + 1, n - 1].filter((v) => v > 0 && v <= 100 && v !== n)).map((v): [string, string] => [no(v), w === n ? `${W} is right: ${checked(fillIn(st.eq, n))}` : `The answer is ${n}, not ${v}: ${sides(fillIn(st.eq, v))}`])];
  return textQ(level, `${st.q} ${W} says the answer is ${w}. Is ${W} right?`, ans, pool.filter(([o]) => o !== ans), `${ans}. ${right}`);
}
/** "The answer is 45. Which addition checks it?" (a take-away or compare story: the answer and the number taken make the start). */
function check7(rnd: Rnd, level: Level, kind: Kind7, x: number, y: number): Question {
  const st = story7(rnd, kind, x, y), n = solve(st.eq), [p, q] = known7(st), R = `${n} + ${q} = ${p}`;
  const cands: [string, string][] = shuffled(rnd, [[`${p} + ${q} = ${p + q}`, `It adds the two numbers of the story; add the answer and ${q} instead: ${R}.`], [`${n} + ${p} = ${n + p}`, `It adds the answer to ${p}; add it to ${q} instead: ${R}.`],
    [`${n} + ${q} = ${p + 10}`, `${n} + ${q} = ${p}, not ${p + 10}.`], [`${n} + ${q} = ${p - 10}`, `${n} + ${q} = ${p}, not ${p - 10}.`], [`${n} + ${q} = ${p + 1}`, `${n} + ${q} = ${p}, not ${p + 1}.`], [`${n} + ${q} = ${p - 1}`, `${n} + ${q} = ${p}, not ${p - 1}.`]] as [string, string][]);
  return textQ(level, `${st.q} The answer is ${n}. Which addition checks it?`, R, cands.filter(([o]) => numsIn3(o).every((v) => v <= 100)), `${R}. The answer and ${q} make ${p} again, so the answer is right.`);
}
/** "Which two steps solve the story?" ("12 + 5 = 17, then 17 − 4 = 13"): the hidden first step, then the second. */
function twoEq7(rnd: Rnd, level: Level, kind: Kind7, x: number, y: number, z: number): Question {
  const st = story7(rnd, kind, x, y, z), n = solve(st.eq), kn = known7(st), A = "+", S = M;
  const plan: [number, string, number, string, number, boolean] = kind === "shelf" ? [x, S, y, A, z, true] : kind === "book" ? [x, S, y, S, z, true] : kind === "fish" ? [x + y - z, A, z, S, y, true]
    : kind === "cookies" ? [x, S, y, S, x - y + z, false] : [x, A, y, S, z, true];
  const V = (a: number, o: string, b: number) => (o === A ? a + b : a - b), flip = (o: string) => (o === A ? S : A);
  const say = (a: number, o1: string, b: number, o2: string, c: number, tF: boolean, s1 = 0, s2 = 0) => { const t = V(a, o1, b) + s1; return `${a} ${o1} ${b} = ${t}, then ${tF ? `${t} ${o2} ${c}` : `${c} ${o2} ${t}`} = ${(tF ? V(t, o2, c) : V(c, o2, t)) + s2}`; };
  const [a, o1, b, o2, c, tF] = plan, right = say(a, o1, b, o2, c, tF);
  const ok = (o: string) => { const [e1, e2] = o.split(", then "); if (!holds(e1) || !holds(e2)) return false; const t = Number(e1.split(" = ")[1]), u = numsIn3(e2.split(" = ")[0]); if (!u.includes(t) || Number(e2.split(" = ")[1]) !== n) return false; const used = [...numsIn3(e1.split(" = ")[0]), ...u.filter((_, j) => j !== u.indexOf(t))]; return used.every((v) => kn.includes(v)) && kn.every((v) => used.includes(v)); };
  const cands: [string, string][] = shuffled(rnd, [[say(a, o1, b, flip(o2), c, tF), `The second step must ${o2 === A ? "add" : "take away"} ${c}. ${why7(st)}`], [say(a, flip(o1), b, o2, c, tF), `The first step must ${o1 === A ? "add" : "take away"} ${b}. ${why7(st)}`],
    [say(a, o1, b, o2, c, tF, 10), `${a} ${o1} ${b} = ${V(a, o1, b)}, not ${V(a, o1, b) + 10}.`], [say(a, o1, b, o2, c, tF, 0, 1), `The second step makes ${n}, not ${n + 1}.`], [say(a, o1, b, o2, b, tF), `That uses ${b} twice and leaves out ${c}. ${why7(st)}`]] as [string, string][]);
  return textQ(level, `${st.q} Which two steps solve the story?`, right, cands.filter(([o]) => !ok(o) && !/-\d/.test(o)), `${right}. ${why7(st)}`);
}

// ---- 7-6 and 7-7: balancing equations, the mistakes with =, the signs ----
/** "Tao fills the blank in 35 + 28 = ___ + 30 with 63. What did Tao do?" (the other side's total, a copied number, a slip
 * of 10, or right); null when the numbers let two of these happen at once. */
const WHAT7 = { side: "Wrote what the other side makes", copy: "Copied a number from the other side", slip: "Made a slip of 10", right: "Nothing: it is right" };
function whatWrong7(rnd: Rnd, level: Level, eq: string): Question | null {
  const n = solveN(eq)!, [l, r] = eq.split(" = "), other = l.includes("___") ? r : l, ov = ev(other), copies = numsIn3(other), T = pick(rnd, NAMES);
  const cats = (w: number) => (Object.keys(WHAT7) as (keyof typeof WHAT7)[]).filter((k) => (k === "side" ? w === ov : k === "copy" ? copies.includes(w) : k === "slip" ? Math.abs(w - n) === 10 : w === n));
  const k = pick(rnd, ["side", "side", "copy", "slip", "right"] as (keyof typeof WHAT7)[]), w = k === "side" ? ov : k === "copy" ? pick(rnd, copies) : k === "slip" ? (n > 20 && rnd() < 0.5 ? n - 10 : n + 10) : n;
  const f = fillIn(eq, w);
  if (cats(w).length !== 1 || w > 100 || !nonNeg(f)) return null;
  const said = k === "side" ? `${other} = ${ov}, and ${T} wrote ${ov} in the blank. Then the sides are not the same: ${sides(f)} The blank is ${n}.` : k === "copy" ? `${T} copied ${w} from ${other}. ${sides(f)} The blank is ${n}.`
    : k === "slip" ? `${T} was 10 off: ${sides(f)} The blank is ${n}.` : `${checked(f)} ${T} is right.`;
  return textQ(level, `${T} fills the blank in ${eq} with ${w}. What did ${T} do?`, WHAT7[k], Object.values(WHAT7).filter((v) => v !== WHAT7[k]).map((v) => [v, said]), `${WHAT7[k]}. ${said}`);
}
const SIGN1 = ["+ (plus)", `${M} (minus)`, `Both + and ${M}`, `Neither + nor ${M}`];
/** "Which sign makes the number sentence true? 64 ___ 18 = 46" */
function sign1(level: Level, eq: string): Question {
  const pl = eq.replace("___", "+"), mi = eq.replace("___", M), p = holds(pl), m = holds(mi), ans = SIGN1[p && m ? 2 : p ? 0 : m ? 1 : 3];
  const said = `With +: ${p ? checked(pl) : sides(pl)} With ${M}: ${m ? checked(mi) : sides(mi)}`;
  return textQ(level, `Which sign makes the number sentence true? ${eq}`, ans, SIGN1.filter((v) => v !== ans).map((v) => [v, said]), `${ans}. ${said}`);
}
const fillSigns = (eq: string, s: string[]) => { let j = 0; return eq.replace(/___/g, () => s[j++]); };
const signsW = (s: string[]) => (s.length === 2 ? `${s[0]} and ${s[1]}` : `${s[0]}, ${s[1]} and ${s[2]}`);
/** "Which signs make the number sentence true? 64 ___ 18 = 50 ___ 4" (4 choices of signs, exactly one true); null if not. */
function signsQ(rnd: Rnd, level: Level, eq: string): Question | null {
  const k = (eq.match(/___/g) ?? []).length, all = k === 2 ? [["+", "+"], ["+", M], [M, "+"], [M, M]] : [["+", "+", "+"], ["+", "+", M], ["+", M, "+"], ["+", M, M], [M, "+", "+"], [M, "+", M], [M, M, "+"], [M, M, M]];
  const good = all.filter((s) => holds(fillSigns(eq, s))), right = good[0], bad = shuffled(rnd, all.filter((s) => s !== right && nonNeg(fillSigns(eq, s)))).slice(0, 3);
  if (good.length !== 1 || !nonNeg(fillSigns(eq, right)) || bad.length < 3) return null;
  return textQ(level, `Which signs make the number sentence true? ${eq}`, signsW(right), bad.map((s) => [signsW(s), `With ${signsW(s)} it is false: ${sides(fillSigns(eq, s))}`]), `${signsW(right)}. ${checked(fillSigns(eq, right))}`);
}
/** "Which goes in the blank to make it true? 45 + 27 = 80 ___" (a sign and a number). */
function blankSN(rnd: Rnd, level: Level, eq: string, k: number, sign: string): Question {
  const right = `${sign} ${k}`, other = sign === "+" ? M : "+";
  const cands: [string, string][] = shuffled(rnd, [[`${other} ${k}`, `With ${other} ${k}: ${sides(eq.replace("___", `${other} ${k}`))}`], [`${sign} ${k + 10}`, `With ${sign} ${k + 10}: ${sides(eq.replace("___", `${sign} ${k + 10}`))}`],
    [`${sign} ${k - 10}`, `With ${sign} ${k - 10}: ${sides(eq.replace("___", `${sign} ${k - 10}`))}`], [`${other} ${k + 10}`, `With ${other} ${k + 10}: ${sides(eq.replace("___", `${other} ${k + 10}`))}`], [`${sign} ${k + 1}`, `With ${sign} ${k + 1}: ${sides(eq.replace("___", `${sign} ${k + 1}`))}`]] as [string, string][]);
  return textQ(level, `Which goes in the blank to make it true? ${eq}`, right, cands.filter(([o]) => !/-/.test(o) && Number(o.split(" ")[1]) > 0 && nonNeg(eq.replace("___", o)) && !holds(eq.replace("___", o))), `${right}. ${checked(eq.replace("___", right))}`);
}

// ---- Topic 7 numbers ----
/** Two-step story numbers within 20 (every step and every number). */
function n20(rnd: Rnd, kind: Kind7): [number, number, number] {
  for (;;) {
    const x = int(rnd, 4, 15), y = int(rnd, 2, 8), z = int(rnd, 2, 9);
    if (y === z || x === y || x === z) continue;
    switch (kind) {
      case "bus": case "garden": case "teams": case "fish": if (x + y <= 20 && z < x + y && x + y - z >= 2) return [x, y, z]; break;
      case "shelf": case "cookies": if (y < x && x - y + z <= 20 && x - y >= 2 && x - y + z !== x) return [x, y, z]; break;
      case "book": if (x >= 10 && x - y - z >= 2) return [x, y, z]; break;
      default: if (y < x && 2 * x - y <= 20 && x - y >= 2) return [x, y, 0];
    }
  }
}
/** Two-step story numbers within 100 (two-digit numbers, at least 11 left). */
function n100(rnd: Rnd, kind: Kind7): [number, number, number] {
  for (;;) {
    const x = int(rnd, 21, 79), y = int(rnd, 12, 39), z = int(rnd, 12, 39);
    if (y === z || !dO(x) || !dO(y) || !dO(z) || x === y || x === z) continue;
    switch (kind) {
      case "bus": case "garden": case "teams": case "fish": if (x + y <= 99 && x + y - z >= 11) return [x, y, z]; break;
      case "shelf": case "cookies": if (x - y >= 11 && x - y + z <= 99) return [x, y, z]; break;
      case "book": if (x >= 60 && x - y - z >= 11) return [x, y, z]; break;
      default: if (x - y >= 11 && 2 * x - y <= 99) return [x, y, 0];
    }
  }
}
const k7 = (rnd: Rnd, l: Kind7[]) => pick(rnd, l);

const T7 = {
  modelsAS: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = two(rnd, [40, 70]); return solve7(rnd, level, "cart", a, b, 0, true); }
      case 1: { const [a, b] = subP(rnd, [45, 75]); return solve7(rnd, level, "train", a, b, 0, true); }
      case 2: { const [a, b] = two(rnd, [55, 85]); return barPick7(rnd, level, "cars", a, b); }
      case 3: { const [a, b] = subP(rnd, [55, 89]); return solve7(rnd, level, "album", a, b, 0, true); }
      case 4: { const [a, b] = subP(rnd, [65, 99]); return solve7(rnd, level, "ducks", a, b, 0, true); }
      default: { const [a, b] = two(rnd, [65, 99]); return barEq7(rnd, level, a, b, pick(rnd, [0, 1])); }
    }
  }),
  modelsCmp: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = subP(rnd, [40, 70]); return solve7(rnd, level, "pts", a, b, 0, true); }
      case 1: { const [a, b] = two(rnd, [40, 75]); return solve7(rnd, level, "ptsMore", a, b, 0, true); }
      case 2: { const [a, b] = subP(rnd, [55, 89]); return solve7(rnd, level, "ptsLess", a, b, 0, true); }
      case 3: { const [a, b] = two(rnd, [55, 89]); return barPick7(rnd, level, k7(rnd, ["ptsMore", "kiteLow"]), a, b); }
      case 4: { const [a, b] = subP(rnd, [65, 99]); return solve7(rnd, level, "kiteHigh", a, b, 0, true); }
      default: { if (rnd() < 0.5) { const [a, b] = two(rnd, [65, 99]); return barPick7(rnd, level, "kiteLow", a, b); } const [a, b] = subP(rnd, [65, 99]); return barPick7(rnd, level, k7(rnd, ["kiteHigh", "kiteDiff"]), a, b); }
    }
  }),
  wordMix: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = two(rnd, [45, 75], true); return solve7(rnd, level, k7(rnd, ["cart", "choir"]), a, b, 0, false); }
      case 1: { const [a, b] = subP(rnd, [45, 75], true); return solve7(rnd, level, "train", a, b, 0, false); }
      case 2: { const [a, b] = two(rnd, [55, 90], true); return solve7(rnd, level, "cars", a, b, 0, false); }
      case 3: { const [a, b] = subP(rnd, [55, 90], true); return solve7(rnd, level, "ptsFewer", a, b, 0, false); }
      case 4: { const [a, b] = subP(rnd, [65, 99], true); return storyEq7(rnd, level, k7(rnd, ["ptsLess", "kiteDiff", "train", "album"]), a, b); }
      default: { const [a, b] = two(rnd, [65, 99], true); return solve7(rnd, level, k7(rnd, ["kiteLow", "ptsMore"]), a, b, 0, false); }
    }
  }),
  unknown: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = two(rnd, [40, 70]); return solve7(rnd, level, "shells", a, b, 0, false); }
      case 1: { const [a, b] = subP(rnd, [45, 75]); return solve7(rnd, level, "album", a, b, 0, false); }
      case 2: { const [a, b] = two(rnd, [55, 89]); return solve7(rnd, level, "birds", a, b, 0, false); }
      case 3: { const [a, b] = subP(rnd, [55, 89]); return solve7(rnd, level, "ducks", a, b, 0, false); }
      case 4: { const k = k7(rnd, ["birds", "ducks", "album", "shells"]), [a, b] = k === "birds" || k === "shells" ? two(rnd, [65, 99]) : subP(rnd, [65, 99]); return storyEq7(rnd, level, k, a, b); }
      default: { if (rnd() < 0.5) { const [a, b] = two(rnd, [65, 99]); return solve7(rnd, level, "kiteLow", a, b, 0, false); } const [a, b] = subP(rnd, [65, 99]); return solve7(rnd, level, "kiteHigh", a, b, 0, false); }
    }
  }),
  two20: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const k = k7(rnd, ["bus", "garden"]), [x, y, z] = n20(rnd, k); return solve7(rnd, level, k, x, y, z, false, 20); }
      case 1: { const [x, y, z] = n20(rnd, "shelf"); return solve7(rnd, level, "shelf", x, y, z, false, 20); }
      case 2: { const k = k7(rnd, ["bus", "garden", "book"]), [x, y, z] = n20(rnd, k); return twoEq7(rnd, level, k, x, y, z); }
      case 3: { const k = k7(rnd, ["teams", "book"]), [x, y, z] = n20(rnd, k); return solve7(rnd, level, k, x, y, z, false, 20); }
      case 4: { const [x, y, z] = n20(rnd, "fish"); return solve7(rnd, level, "fish", x, y, z, false, 20); }
      default: { const [x, y, z] = n20(rnd, "cookies"); return solve7(rnd, level, "cookies", x, y, z, false, 20); }
    }
  }),
  two100: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const k = k7(rnd, ["bus", "garden"]), [x, y, z] = n100(rnd, k); return solve7(rnd, level, k, x, y, z, false); }
      case 1: { const [x, y, z] = n100(rnd, "book"); return solve7(rnd, level, "book", x, y, z, true); }
      case 2: { const k = k7(rnd, ["shelf", "bus", "teams"]), [x, y, z] = n100(rnd, k); return twoEq7(rnd, level, k, x, y, z); }
      case 3: { const [x, y] = n100(rnd, "teamsAll"); return solve7(rnd, level, "teamsAll", x, y, 0, false); }
      case 4: { const [x, y, z] = n100(rnd, "fish"); return solve7(rnd, level, "fish", x, y, z, false); }
      default: { const [x, y, z] = n100(rnd, "cookies"); return solve7(rnd, level, "cookies", x, y, z, false); }
    }
  }),
  balAdd: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { for (;;) { const a = int(rnd, 21, 48), b = int(rnd, 21, 48), k = int(rnd, 1, 3); if (dO(a) && dO(b) && a !== b && a + k !== b) return eqQ(rnd, level, `${a} + ${b} = ${a + k} + ___`, [[a + b, `${a + b} is what ${a} + ${b} makes; the blank and ${a + k} must make it together.`], [b, `${b} is copied from the left side, but ${a + k} is ${k} more than ${a}.`], [b + k, `${a + k} is ${k} more than ${a}, so the blank is ${k} less than ${b}, not more.`]], `${a + k} is ${k} more than ${a}, so the blank is ${k} less than ${b}:`, "", {}, 100); } }
      case 1: { const [a, b] = two(rnd, [45, 80]), k = int(rnd, 2, 9), c = a + k, d = b - k; return trueQ(level, "Which equation is true?", `${a} + ${b} = ${c} + ${d}`, shuffled(rnd, [`${a} + ${b} = ${a + b} + ${d}`, `${a} + ${b} = ${c} + ${b}`, `${a} + ${b} = ${c} + ${d + 10}`, `${a} + ${b} = ${c} + ${d + 1}`, `${a} + ${b} = ${a - k} + ${d}`])); }
      case 2: { for (;;) { const [c, d] = two(rnd, [55, 89], true), b = int(rnd, 12, 48); if (b !== c && b !== d && c + d - b >= 11 && dO(b) && c + d - b !== c && c + d - b !== d) return eqQ(rnd, level, `___ + ${b} = ${c} + ${d}`, [[c + d, `${c + d} is what the right side makes; the blank and ${b} must make it together.`], [c + d + b, `Take ${b} away from ${c + d}, do not add it.`]], `${c} + ${d} = ${c + d}, and ${c + d} ${M} ${b} = ${c + d - b}:`, "", {}, 100); } }
      case 3: { for (;;) { const [a, b] = two(rnd, [55, 89]), c = int(rnd, 12, 39); if (a + b - c >= 11 && dO(c) && c !== a && c !== b) { const q = whatWrong7(rnd, level, `${a} + ${b} = ___ + ${c}`); if (q) return q; } } }
      case 4: { for (;;) { const [a, b, c] = many2(rnd, 3, 11, 35, [65, 99]), d = 10 * int(rnd, 3, 6), n = a + b + c - d; if (n >= 11 && n !== a && n !== b && n !== c) return eqQ(rnd, level, `${a} + ${b} + ${c} = ${d} + ___`, [[a + b + c, `${a + b + c} is what the left side makes; the blank and ${d} must make it together.`], [a + b - d > 0 ? a + b - d : n + 20, `Add all three numbers on the left first: ${a} + ${b} + ${c} = ${a + b + c}.`]], `${a} + ${b} + ${c} = ${a + b + c}, and ${a + b + c} ${M} ${d} = ${n}:`, "", {}, 100); } }
      default: { for (;;) { const [a, b] = two(rnd, [45, 80]), k = int(rnd, 2, 9); if (a > 20 && b > 20) return trueQ(level, "Which equation is NOT true?", `${a} + ${b} = ${a + k} + ${b + k}`, shuffled(rnd, [`${a} + ${b} = ${a + k} + ${b - k}`, `${a} + ${b} = ${b} + ${a}`, `${a} + ${b} = ${a - 10} + ${b + 10}`, `${a} + ${b} = ${a - k} + ${b + k}`]), true); } }
    }
  }),
  balSub: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { for (;;) { const [a, b] = subP(rnd, [45, 79]), k = int(rnd, 1, 4); if (a + k <= 99 && b + k !== a - b) return eqQ(rnd, level, `${a} ${M} ${b} = ${a + k} ${M} ___`, [[b - k, `Both numbers must change the same way: ${a + k} is ${k} more than ${a}, so the blank is ${k} more than ${b}.`], [a - b, `${a - b} is what ${a} ${M} ${b} makes; take the blank from ${a + k} to get it.`], [b, `${b} is copied, but ${a + k} is ${k} more than ${a}.`]], `${a + k} is ${k} more than ${a}, so the blank is ${k} more than ${b}:`, "", {}, 100); } }
      case 1: { for (;;) { const [a, b] = subP(rnd, [45, 80]), k = int(rnd, 2, 9); if (a + k <= 99) return trueQ(level, "Which subtraction equation is true?", `${a} ${M} ${b} = ${a + k} ${M} ${b + k}`, shuffled(rnd, [`${a} ${M} ${b} = ${a + k} ${M} ${b - k}`, `${a} ${M} ${b} = ${a + k} ${M} ${b}`, `${a} ${M} ${b} = ${a + k} ${M} ${b + k + 1}`, `${a} ${M} ${b} = ${a} ${M} ${b + k}`])); } }
      case 2: { for (;;) { const [c, d] = subP(rnd, [55, 89], true), b = int(rnd, 12, 39), n = c - d + b; if (n <= 99 && dO(b) && b !== d && b !== c - d && n !== c) return eqQ(rnd, level, `___ ${M} ${b} = ${c} ${M} ${d}`, [...(c - d >= b ? [[c - d, `${c - d} is what the right side makes; the blank take away ${b} must make it.`] as [number, string]] : []), ...(c - d - 2 * b >= 0 ? [[c - d - b, `Add ${b} back, do not take it away.`] as [number, string]] : []), [c, `${c} is copied from the right side.`]], `${c} ${M} ${d} = ${c - d}, and ${c - d} + ${b} = ${n}:`, "", {}, 100); } }
      case 3: { for (;;) { const [a, b] = subP(rnd, [55, 89]), c = int(rnd, 12, 39), n = a - b + c; if (n <= 99 && dO(c) && c !== a && c !== b) { const q = whatWrong7(rnd, level, `${a} ${M} ${b} = ___ ${M} ${c}`); if (q) return q; } } }
      case 4: { for (;;) { const a = int(rnd, 71, 99), b = int(rnd, 11, 25), c = int(rnd, 11, 25), v = a - b - c, d = int(rnd, v + 11, 99), n = d - v; if (dO(a) && dO(b) && dO(c) && dO(d) && b !== c && n !== b && n !== c && d !== a) return eqQ(rnd, level, `${a} ${M} ${b} ${M} ${c} = ${d} ${M} ___`, [[v, `${v} is what the left side makes; ${d} take away the blank must make it.`], [d - (a - b), `Take away both ${b} and ${c} on the left: ${a} ${M} ${b} ${M} ${c} = ${v}.`]], `${a} ${M} ${b} ${M} ${c} = ${v}, and ${d} ${M} ${n} = ${v}:`, "", {}, 100); } }
      default: { for (;;) { const [a, b] = subP(rnd, [45, 85]), k = int(rnd, 2, 9); if (a + k <= 99 && a + 10 <= 99 && b - k >= 2 && b > 12) return trueQ(level, "Which subtraction equation is NOT true?", `${a} ${M} ${b} = ${a + k} ${M} ${b - k}`, shuffled(rnd, [`${a} ${M} ${b} = ${a + k} ${M} ${b + k}`, `${a} ${M} ${b} = ${a - k} ${M} ${b - k}`, `${a} ${M} ${b} = ${a + 10} ${M} ${b + 10}`, `${a} ${M} ${b} = ${a - 10} ${M} ${b - 10}`]), true); } }
    }
  }),
  balMix: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { for (;;) { const [a, b] = two(rnd, [35, 70]), c = int(rnd, a + b + 11, 99), n = c - a - b; if (n !== a && n !== b) return eqQ(rnd, level, `${a} + ${b} = ${c} ${M} ___`, [[a + b, `${a + b} is what the left side makes; ${c} take away the blank must make it.`], [c, `${c} is already on the right side; take the blank away from it.`]], `${a} + ${b} = ${a + b}, and ${c} ${M} ${n} = ${a + b}:`, "", {}, 100); } }
      case 1: { for (;;) { const [a, b] = subP(rnd, [45, 80]), c = int(rnd, 12, 39), n = a - b - c; if (n >= 11 && dO(c) && c !== b && n !== c) return eqQ(rnd, level, `${a} ${M} ${b} = ___ + ${c}`, [[a - b, `${a - b} is what the left side makes; the blank and ${c} must make it together.`], [a - b + c, `Take ${c} away from ${a - b}, do not add it.`]], `${a} ${M} ${b} = ${a - b}, and ${a - b} ${M} ${c} = ${n}:`, "", {}, 100); } }
      case 2: { for (;;) { const [a, b] = two(rnd, [45, 80]), s = a + b, c = int(rnd, s + 11, 99), d = c - s; if (d !== a && d !== b && a !== b) return trueQ(level, "Which equation is true?", `${a} + ${b} = ${c} ${M} ${d}`, shuffled(rnd, [...(c + d <= 100 ? [`${a} + ${b} = ${c} + ${d}`] : []), `${a} + ${b} = ${c} ${M} ${d + 10}`, `${a} + ${b} = ${c} ${M} ${d + 1}`, `${a} + ${b} = ${c} ${M} ${d - 1}`, ...(a > b ? [`${a} ${M} ${b} = ${c} ${M} ${d}`] : [])])); } }
      case 3: { for (;;) { const [a, b] = two(rnd, [35, 70]), c = int(rnd, 12, 29); if (a + b + c <= 99 && dO(c) && c !== a && c !== b) { const q = whatWrong7(rnd, level, `___ ${M} ${c} = ${a} + ${b}`); if (q) return q; } } }
      case 4: { for (;;) { const [a, b] = two(rnd, [65, 99]), c = int(rnd, 12, 29), d = int(rnd, 12, 29), n = a + b - c - d; if (n >= 11 && dO(c) && dO(d) && c !== d && n !== d) return eqQ(rnd, level, `${a} + ${b} ${M} ${c} = ___ + ${d}`, [[a + b - c, `${a + b - c} is what the left side makes; the blank and ${d} must make it together.`], [a + b - c + d, `Take ${d} away from ${a + b - c}, do not add it.`]], `${a} + ${b} ${M} ${c} = ${a + b - c}, and ${a + b - c} ${M} ${d} = ${n}:`, "", {}, 100); } }
      default: { for (;;) { const x = int(rnd, 21, 39), c = int(rnd, 12, 29), a = 2 * x + c; if (a <= 99 && dO(x) && dO(c) && c !== x) return eqQ(rnd, level, `${a} ${M} ___ = ___ + ${c}`, [[a - c, `${a - c} is both blanks together: each blank is half of it.`], [x + 10, `Each blank is ${x}: ${x + 10} is 10 too many.`], [x + c, `Try it: the blanks must be the same number on both sides.`]], `${a} ${M} ${c} = ${a - c}, and ${x} + ${x} = ${a - c}:`, "Both blanks are the same number.", {}, 100); } }
    }
  }),
  signs: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { for (;;) { const a = int(rnd, 31, 79), b = int(rnd, 12, 39), c = rnd() < 0.5 ? a + b : a - b; if (dO(a) && dO(b) && c >= 11 && c <= 99 && a > b) return sign1(level, `${a} ___ ${b} = ${c}`); } }
      case 1: { for (;;) { const [a, b] = two(rnd, [45, 80]), s = a + b, d = int(rnd, 12, 39), plus = rnd() < 0.5, c = plus ? s - d : s + d; if (dO(d) && c >= 11 && c <= 99 && c > d && d !== a && d !== b) return sign1(level, `${a} + ${b} = ${c} ___ ${d}`); } }
      case 2: { for (;;) { const a = int(rnd, 31, 79), b = int(rnd, 12, 39), s1 = pick(rnd, ["+", M]), l = s1 === "+" ? a + b : a - b, d = int(rnd, 2, 19), s2 = pick(rnd, ["+", M]), c = s2 === "+" ? l - d : l + d; if (!dO(a) || !dO(b) || l > 99 || l < 11 || c < 11 || c > 99) continue; const q = signsQ(rnd, level, `${a} ___ ${b} = ${c} ___ ${d}`); if (q) return q; } }
      case 3: { for (;;) { const a = int(rnd, 41, 89), b = int(rnd, 12, 39), c = int(rnd, 12, 39), ss = [pick(rnd, ["+", M]), pick(rnd, ["+", M])], d = ev(`${a} ${ss[0]} ${b} ${ss[1]} ${c}`); if (!dO(a) || !dO(b) || !dO(c) || b === c || d < 11 || d > 99 || ev(`${a} ${ss[0]} ${b}`) > 99 || ev(`${a} ${ss[0]} ${b}`) < 1) continue; const q = signsQ(rnd, level, `${a} ___ ${b} ___ ${c} = ${d}`); if (q) return q; } }
      case 4: { for (;;) { const [a, b] = two(rnd, [45, 85]), s = a + b, c = int(rnd, 21, 99), k = Math.abs(c - s); if (k >= 12 && dO(k) && dO(c) && c !== s) return blankSN(rnd, level, `${a} + ${b} = ${c} ___`, k, c > s ? M : "+"); } }
      default: { for (;;) { const a = int(rnd, 41, 89), b = int(rnd, 12, 39), s1 = pick(rnd, ["+", M]), l = s1 === "+" ? a + b : a - b, c = int(rnd, 21, 79), d = int(rnd, 12, 29), s2 = pick(rnd, ["+", M]), m = s2 === "+" ? c + d : c - d, e = Math.abs(l - m); if (!dO(a) || !dO(b) || !dO(c) || !dO(d) || l > 99 || l < 11 || m > 99 || m < 1 || e < 2 || e > 39 || e === d || e === b) continue; const q = signsQ(rnd, level, `${a} ___ ${b} = ${c} ___ ${d} ___ ${e}`); if (q) return q; } }
    }
  }),
  noReg: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = two(rnd, [35, 69], false); return solve7(rnd, level, k7(rnd, ["cart", "choir"]), a, b, 0, false); }
      case 1: { const [a, b] = subP(rnd, [45, 79], false); return solve7(rnd, level, "train", a, b, 0, false); }
      case 2: { const k = k7(rnd, ["ptsMore", "ptsLess", "cars"]), [a, b] = k === "ptsLess" ? subP(rnd, [55, 89], false) : two(rnd, [55, 89], false); return says7(rnd, level, k, a, b); }
      case 3: { const k = k7(rnd, ["album", "shells", "birds"]), [a, b] = k === "album" ? subP(rnd, [55, 89], false) : two(rnd, [55, 89], false); return storyEq7(rnd, level, k, a, b); }
      case 4: { const [a, b] = subP(rnd, [65, 99], false); return check7(rnd, level, k7(rnd, ["train", "ptsLess", "kiteHigh"]), a, b); }
      default: { for (;;) { const k = k7(rnd, ["bus", "garden"]), [x, y, z] = n100(rnd, k); if (dO(x) + dO(y) < 10 && dO(x + y) >= dO(z) && x + y - z >= 11) return solve7(rnd, level, k, x, y, z, false); } }
    }
  }),
  writeSent: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const k = k7(rnd, ["cart", "train"]), [a, b] = k === "cart" ? two(rnd, [40, 75]) : subP(rnd, [40, 75]); return sent7(rnd, level, k, a, b); }
      case 1: { const k = k7(rnd, ["choir", "ptsLess"]), [a, b] = k === "choir" ? two(rnd, [40, 75]) : subP(rnd, [40, 75]); return sent7(rnd, level, k, a, b); }
      case 2: { const [a, b] = two(rnd, [55, 89]); return notSent7(rnd, level, k7(rnd, ["cars", "shells"]), a, b); }
      case 3: { const [a, b] = subP(rnd, [55, 89]); return who7(rnd, level, k7(rnd, ["album", "ducks"]), a, b); }
      case 4: { const k = k7(rnd, ["bus", "shelf"]), [x, y, z] = n100(rnd, k); return sent7(rnd, level, k, x, y, z); }
      default: { if (rnd() < 0.5) { const [a, b] = two(rnd, [65, 99]); return who7(rnd, level, "kiteLow", a, b); } const [a, b] = subP(rnd, [65, 99]); return notSent7(rnd, level, "kiteHigh", a, b); }
    }
  }),
};

// ==== Topic 8: Work with Time and Money. Grade 1 Topic 13 already names the penny, nickel, dime and quarter, counts
// coins to 99¢, buys with dimes and pennies, and tells time to the hour and half hour; Grade 1 Topic 16 adds the half
// dollar and the dollar coin, counts mixed coins with quarters, trades coins of one kind, and solves one-step money
// stories to 99¢. Topic 8 goes further (Common Core 2.MD.C.7, 2.MD.C.8): coins compared by value and found from clues,
// groups worth exactly $1, counting checked for a mistake, money equations and two-step stories with ¢ and $, trades
// into two kinds of coins or the fewest coins, making change (counting up, the fewest coins, checking the clerk), dollar
// bills to $100, time to five minutes on clock faces and digital clocks, minutes after and before the hour, quarter
// past and quarter to, end times and elapsed times, and a.m. and p.m. (crossing noon) ====
const CV8: Record<Coin, number> = { p: 1, n: 5, d: 10, q: 25, h: 50, u: 100 };
const CN8: Record<Coin, [string, string]> = { p: ["penny", "pennies"], n: ["nickel", "nickels"], d: ["dime", "dimes"], q: ["quarter", "quarters"], h: ["half dollar", "half dollars"], u: ["dollar coin", "dollar coins"] };
const BIG8: Coin[] = ["u", "h", "q", "d", "n", "p"];
type Grp = Partial<Record<Coin, number>>;
const ct = (n: number) => `${n}¢`;
const dl = (n: number) => `$${n}`;
const aC = (c: Coin) => `a ${CN8[c][0]}`;
const nC8 = (k: number, c: Coin) => `${k} ${CN8[c][k === 1 ? 0 : 1]}`;
const val8 = (g: Grp) => BIG8.reduce((a, c) => a + (g[c] ?? 0) * CV8[c], 0);
const size8 = (g: Grp) => BIG8.reduce((a, c) => a + (g[c] ?? 0), 0);
const list8 = (g: Grp): Coin[] => BIG8.flatMap((c) => Array<Coin>(g[c] ?? 0).fill(c));
const and8 = (l: string[]) => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} and ${l[l.length - 1]}`);
/** "2 quarters, 1 dime and 3 pennies" (biggest first, only the coins there are). */
const said8 = (g: Grp) => and8(BIG8.filter((c) => (g[c] ?? 0) > 0).map((c) => nC8(g[c]!, c)));
/** "Count on from the biggest coin: 50, 75, 85, 90." */
const on8 = (g: Grp) => { let v = 0; return `Count on from the biggest coin: ${list8(g).map((c) => (v += CV8[c])).join(", ")}.`; };
const kinds8 = (g: Grp) => BIG8.filter((c) => (g[c] ?? 0) > 0).length;
const cache8 = new Map<string, Grp[]>();
/** Every group of 1 to `max` coins of `kinds` (each kind at most `each` times). */
function groups8(kinds: Coin[], max: number, each = 20): Grp[] {
  const key = `${kinds.join("")}:${max}:${each}`;
  if (cache8.has(key)) return cache8.get(key)!;
  const out: Grp[] = [];
  const rec = (i: number, cur: Grp, n: number) => {
    if (i === kinds.length) { if (n > 0) out.push({ ...cur }); return; }
    for (let k = 0; k <= Math.min(each, max - n); k++) rec(i + 1, k ? { ...cur, [kinds[i]]: k } : cur, n + k);
  };
  rec(0, {}, 0);
  cache8.set(key, out);
  return out;
}
/** The fewest coins (of h, q, d, n, p) worth v: biggest first works for these coins. */
function fewest8(v: number, kinds: Coin[] = ["h", "q", "d", "n", "p"]): Grp {
  const g: Grp = {};
  for (const c of kinds) { const k = Math.floor(v / CV8[c]); if (k) { g[c] = k; v -= k * CV8[c]; } }
  return g;
}
/** A money answer and the first 3 usable mistakes (above 0, at most `hi`), written by `f` (¢ or $). */
function money8(level: Level, question: string, n: number, cands: [number, string][], right: string, how: string, f = ct, hi = 100, extra: Partial<Question> = {}): Question {
  const all: [number, string][] = [...cands, ...[n + 10, n - 10, n + 5, n - 5, n + 1, n - 1].map((x): [number, string] => [x, `Check it again. ${how}`])];
  return textQ(level, question, f(n), all.filter(([x]) => x > 0 && x <= hi && x !== n).map(([x, w]) => [f(x), w]), `${f(n)}. ${right}`, extra);
}
/** Retry until `f` gives a question (no retry through a whole quiz). */
const re8 = <T>(f: () => T | undefined): T => { for (;;) { const x = f(); if (x !== undefined) return x; } };
const grpCache8 = new Map<string, Grp[]>();
/** Every group of coins of `kinds` (each at least 1; a half dollar once, up to 3 quarters, up to 4 of the others), worth lo to hi, with n0 to n1 coins. */
function grpAll8(kinds: Coin[], lo: number, hi: number, n0: number, n1: number): Grp[] {
  const key = `${kinds.join("")}|${lo}|${hi}|${n0}|${n1}`, hit = grpCache8.get(key);
  if (hit) return hit;
  const out: Grp[] = [], go = (i: number, g: Grp) => {
    if (i === kinds.length) { const v = val8(g), n = size8(g); if (v >= lo && v <= hi && n >= n0 && n <= n1) out.push({ ...g }); return; }
    const c = kinds[i];
    for (let k = 1; k <= (c === "h" ? 1 : c === "q" ? 3 : 4); k++) { g[c] = k; go(i + 1, g); }
    delete g[c];
  };
  go(0, {});
  grpCache8.set(key, out);
  return out;
}
/** A group of coins of `kinds` (or of kinds drawn by `kinds()` until such a group exists), worth lo to hi, with n0 to n1 coins. */
function grp8(rnd: Rnd, kinds: Coin[] | (() => Coin[]), lo: number, hi: number, n0: number, n1: number): Grp {
  for (let t = 0; t < 500; t++) {
    const all = grpAll8(typeof kinds === "function" ? kinds() : kinds, lo, hi, n0, n1);
    if (all.length) return pick(rnd, all);
    if (typeof kinds !== "function") break;
  }
  throw new Error(`grp8: no group worth ${lo} to ${hi}`);
}
/** The usual mistakes of counting a group: the number of coins, a coin taken for another one, a slip. */
function coinWrongs8(rnd: Rnd, g: Grp): [number, string][] {
  const v = val8(g), how = on8(g), l: [number, string][] = [];
  if (g.h) l.push([v - 25 * g.h, `A half dollar is worth 50¢, not 25¢. ${how}`]);
  if (g.q) l.push([v - 5 * g.q, `A quarter is worth 25¢, not 20¢. ${how}`]);
  if (g.n) l.push([v + 5 * g.n, `A nickel is worth 5¢, not 10¢. ${how}`]);
  if (g.d) l.push([v - 5 * g.d, `A dime is worth 10¢, not 5¢. ${how}`]);
  return [...shuffled(rnd, l), [size8(g), `${size8(g)} is how many coins there are; each coin has its own value. ${how}`]];
}

// ---- 8-1: names and values; counting to $1 ----
const NEAR8: [Coin, Coin][] = [["n", "d"], ["n", "q"], ["d", "q"], ["p", "n"], ["p", "d"], ["q", "h"], ["h", "u"], ["d", "h"], ["n", "h"], ["q", "u"]];
/** "Which coin is worth 15¢ more than a dime?" (or less than). */
function coinDiff8(rnd: Rnd, level: Level): Question {
  const [s, b] = pick(rnd, NEAR8), more = rnd() < 0.5, d = CV8[b] - CV8[s], base = more ? s : b, r = more ? b : s, op = more ? "+" : M;
  const fact = `${cap(aC(base))} is worth ${ct(CV8[base])}, and ${ct(CV8[base])} ${op} ${ct(d)} = ${ct(CV8[r])}.`;
  return textQ(level, `Which coin is worth ${ct(d)} ${more ? "more" : "less"} than ${aC(base)}?`, aC(r), shuffled(rnd, BIG8.filter((c) => c !== r && c !== base)).map((c) => [aC(c), `${cap(aC(c))} is worth ${ct(CV8[c])}. ${fact}`]), `${aC(r)}. ${fact}`, { shuffle: true });
}
const SAME8: [Coin, Grp][] = [["q", { d: 2, n: 1 }], ["q", { d: 1, n: 3 }], ["q", { d: 2, p: 5 }], ["h", { q: 1, d: 2, n: 1 }], ["h", { q: 1, d: 1, n: 3 }], ["h", { d: 4, n: 2 }], ["h", { q: 1, n: 5 }], ["d", { n: 1, p: 5 }],
  ["u", { h: 1, q: 1, d: 2, n: 1 }], ["u", { q: 3, d: 2, n: 1 }], ["u", { h: 1, d: 4, n: 2 }]];
/** "Which coin is worth the same as 2 dimes and 1 nickel?" */
function coinSame8(rnd: Rnd, level: Level): Question {
  const [c, g] = pick(rnd, SAME8), v = val8(g);
  return textQ(level, `Which coin is worth the same as ${said8(g)}?`, aC(c), shuffled(rnd, BIG8.filter((x) => x !== c)).map((x) => [aC(x), `${cap(aC(x))} is worth ${ct(CV8[x])}, but ${said8(g)} make ${ct(v)}. ${on8(g)}`]),
    `${aC(c)}. ${on8(g)} ${cap(aC(c))} is worth ${ct(v)} too.`, { shuffle: true });
}
/** "Which three coins together are worth 40¢?" (only one way with three coins). */
function three8(rnd: Rnd, level: Level): Question {
  const all = groups8(["h", "q", "d", "n", "p"], 3).filter((g) => size8(g) === 3);
  for (;;) {
    const r = pick(rnd, all), v = val8(r);
    if (v < 20 || v > 100 || all.filter((g) => val8(g) === v).length !== 1) continue;
    const bad = shuffled(rnd, all.filter((g) => val8(g) !== v && Math.abs(val8(g) - v) <= 20));
    if (bad.length < 3) continue;
    return textQ(level, `Which three coins together are worth ${ct(v)}?`, said8(r), bad.map((g) => [said8(g), `${cap(said8(g))} make ${ct(val8(g))}, not ${ct(v)}. ${on8(g)}`]), `${said8(r)}. ${on8(r)}`);
  }
}
/** "Which is worth more, 3 quarters or 8 dimes, and by how much?" */
function cmpBy8(rnd: Rnd, level: Level): Question {
  for (;;) {
    const [a, b] = pick(rnd, [["q", "d"], ["q", "n"], ["h", "q"], ["h", "d"], ["d", "n"], ["d", "p"]] as [Coin, Coin][]);
    const ka = int(rnd, 1, a === "h" ? 2 : 4), kb = int(rnd, 2, 9), va = ka * CV8[a], vb = kb * CV8[b];
    if (va === vb || va > 100 || vb > 100 || Math.abs(va - vb) > 30 || ka >= kb) continue;
    const A = nC8(ka, a), B = nC8(kb, b), [more, less] = va > vb ? [A, B] : [B, A], d = Math.abs(va - vb), hiV = Math.max(va, vb), loV = Math.min(va, vb);
    const why = `${A} make ${ct(va)} and ${B} make ${ct(vb)}.`, lab = (w: string, x: number) => `${w}, by ${ct(x)}`;
    const [x, y] = rnd() < 0.5 ? [A, B] : [B, A];
    return textQ(level, `Which is worth more, ${x} or ${y}, and by how much?`, lab(more, d), [[lab(less, d), `More coins is not always more money. ${why}`], ["They are worth the same", `${why} That is not the same.`],
      ...shuffled(rnd, [d + 5, d + 10, d - 5].filter((z) => z > 0)).map((z) => [lab(more, z), `${why} ${ct(hiV)} ${M} ${ct(loV)} = ${ct(d)}, not ${ct(z)}.`])], `${lab(more, d)}. ${why} ${ct(hiV)} ${M} ${ct(loV)} = ${ct(d)}.`);
  }
}
/** "Kai has 4 coins worth 70¢ in all. None of them is a penny. Which coins does Kai have?" (only one way). */
function riddle8(rnd: Rnd, level: Level): Question {
  for (;;) {
    const k = int(rnd, 3, 5), all = groups8(["h", "q", "d", "n"], k).filter((g) => size8(g) === k && val8(g) <= 100), r = pick(rnd, all), v = val8(r);
    if (kinds8(r) < 2 || all.filter((g) => val8(g) === v).length !== 1) continue;
    const same = shuffled(rnd, groups8(["h", "q", "d", "n"], k + 1).filter((g) => val8(g) === v && Math.abs(size8(g) - k) === 1)).slice(0, 1)
      .map((g) => [said8(g), `${cap(said8(g))} make ${ct(v)}, but that is ${size8(g)} coins, not ${k}.`]);
    const bad = shuffled(rnd, all.filter((g) => val8(g) !== v && Math.abs(val8(g) - v) <= 15)).map((g) => [said8(g), `${cap(said8(g))} make ${ct(val8(g))}, not ${ct(v)}. ${on8(g)}`]);
    if (same.length + bad.length < 3) continue;
    const N = pick(rnd, NAMES);
    return textQ(level, `${N} has ${k} coins worth ${ct(v)} in all. None of them is a penny. Which coins does ${N} have?`, said8(r), [...same, ...bad], `${said8(r)}. ${on8(r)} That is ${k} coins.`);
  }
}
/** "Mei has 4 coins: 1 half dollar, 2 dimes and one more coin. They make 95¢ in all. Which coin is the last one?" */
function missing8(rnd: Rnd, level: Level): Question {
  for (;;) {
    const g: Grp = {};
    for (const c of shuffled(rnd, ["h", "q", "d", "n"] as Coin[]).slice(0, 2)) g[c] = int(rnd, 1, c === "h" ? 1 : 3);
    const c = pick(rnd, ["h", "q", "d", "n", "p"] as Coin[]), w = val8(g), v = w + CV8[c];
    if (v > 100 || v < 30) continue;
    const N = pick(rnd, NAMES);
    return textQ(level, `${N} has ${size8(g) + 1} coins: ${said8(g)}, and one more coin. They make ${ct(v)} in all. Which coin is the last one?`, aC(c),
      shuffled(rnd, BIG8.filter((x) => x !== c && x !== "u")).map((x) => [aC(x), `With ${aC(x)}, ${N} would have ${ct(w + CV8[x])}, not ${ct(v)}.`]),
      `${aC(c)}. ${cap(said8(g))} make ${ct(w)}, and ${ct(v)} ${M} ${ct(w)} = ${ct(CV8[c])}.`);
  }
}
/** "What is the total value of these coins?" (in order, or `mixed` up). */
function total8(rnd: Rnd, level: Level, kinds: Coin[] | (() => Coin[]), lo: number, hi: number, n0: number, n1: number, mixed: boolean): Question {
  const g = grp8(rnd, kinds, lo, hi, n0, n1), v = val8(g), list = mixed ? shuffled(rnd, list8(g)) : list8(g);
  return money8(level, "What is the total value of these coins?", v, coinWrongs8(rnd, g), `${on8(g)}${v === 100 ? " 100¢ is one dollar, $1." : ""}`, on8(g), ct, 100, { pic: { kind: "coins", list } });
}
/** "Count on from the biggest coin: 50¢, 75¢, 85¢, ___. What comes next?" (the coins in order in the picture). */
function next8(rnd: Rnd, level: Level): Question {
  for (;;) {
    const g = grp8(rnd, () => [pick(rnd, ["h", "q"] as Coin[]), ...shuffled(rnd, ["d", "n", "p"] as Coin[]).slice(0, 2)], 45, 100, 5, 8), l = list8(g), k = int(rnd, 3, l.length - 1);
    const sums = l.map((_, i) => val8(fromList8(l.slice(0, i + 1)))), c = l[k], r = sums[k], prev = sums[k - 1];
    if (l[k - 1] === c && rnd() < 0.5) continue;
    const how = `The next coin is ${aC(c)}: ${ct(prev)} + ${ct(CV8[c])} = ${ct(r)}.`;
    const cands: [number, string][] = [[prev + 1, `Not every coin is a penny. ${how}`], [prev + (c === "n" ? 10 : 5), `${cap(aC(c))} is worth ${ct(CV8[c])}. ${how}`], [r + 10, how], [r - 1, how]];
    return money8(level, `Count on from the biggest coin: ${sums.slice(0, k).map(ct).join(", ")}, ___. What comes next?`, r, cands, how, how, ct, 100, { pic: { kind: "coins", list: l } });
  }
}
const fromList8 = (l: Coin[]): Grp => { const g: Grp = {}; for (const c of l) g[c] = (g[c] ?? 0) + 1; return g; };
/** "Which group of coins makes exactly $1?" */
function dollar8(rnd: Rnd, level: Level): Question {
  const all = groups8(["h", "q", "d", "n"], 8);
  for (;;) {
    const ok = all.filter((g) => val8(g) === 100 && kinds8(g) >= 3), r = pick(rnd, ok);
    const bad = shuffled(rnd, all.filter((g) => [90, 95, 105, 110].includes(val8(g)) && kinds8(g) >= 2 && Math.abs(size8(g) - size8(r)) <= 1));
    if (bad.length < 3) continue;
    return textQ(level, "Which group of coins makes exactly $1?", said8(r), bad.map((g) => [said8(g), `${cap(said8(g))} make ${ct(val8(g))}, and $1 is 100¢. ${on8(g)}`]), `${said8(r)}. ${on8(r)} 100¢ is $1.`);
  }
}
/** "Kai counts these coins: 50¢, 60¢, 70¢, 80¢, 81¢. What did Kai do wrong?" (each coin of one kind taken for another, or one coin skipped). */
const SLIP8: Partial<Record<Coin, number>> = { h: 25, q: 10, d: 5, n: 10 };
function slip8(rnd: Rnd, level: Level): Question {
  for (;;) {
    const g = grp8(rnd, () => { const k = shuffled(rnd, ["h", "q", "d", "n"] as Coin[]).slice(0, 3); return rnd() < 0.5 ? [...k, "p"] : k; }, 50, 100, 5, 8), kinds = (["h", "q", "d", "n"] as Coin[]).filter((c) => g[c]), l = list8(g), N = pick(rnd, NAMES);
    const opts = kinds.map((c) => ({ lab: `${N} counted each ${CN8[c][0]} as ${ct(SLIP8[c]!)}`, seq: count8(l, c) }));
    opts.push({ lab: `${N} skipped one coin`, seq: count8(l.slice(1)) });
    const pickI = int(rnd, 0, opts.length - 1), said = opts[pickI].seq;
    if (opts.some((o, i) => i !== pickI && o.seq.join() === said.join())) continue;
    const right = count8(l), how = `The right count: ${right.map(ct).join(", ")}, so the coins make ${ct(val8(g))}.`;
    return textQ(level, `${N} counts these coins: ${said.map(ct).join(", ")}. What did ${N} do wrong?`, opts[pickI].lab, opts.filter((_, i) => i !== pickI).map((o) => [o.lab, `That would give ${o.seq.map(ct).join(", ")}. ${how}`]), `${opts[pickI].lab}. ${how}`, { pic: { kind: "coins", list: l } });
  }
}
/** The counts of a list of coins, with each coin of kind `bad` worth its slip value. */
const count8 = (l: Coin[], bad?: Coin) => { let v = 0; return l.map((c) => (v += c === bad ? SLIP8[c]! : CV8[c])); };

// ---- 8-2: adding and subtracting to $1, stories, trading, making change ----
/** Two two-digit numbers (not tens): sum lo to hi, with a new ten or not. */
function addP8(rnd: Rnd, lo: number, hi: number, newTen: boolean, min = 12): [number, number] {
  for (;;) { const s = int(rnd, lo, hi), a = int(rnd, min, s - min), b = s - a; if (a % 10 && b % 10 && (a % 10) + (b % 10) >= 10 === newTen) return [a, b]; }
}
/** a − b: a from lo to hi, b two-digit (not a ten), with a broken ten or not; at least 5 left. */
function subP8(rnd: Rnd, lo: number, hi: number, broken: boolean): [number, number] {
  for (;;) { const a = int(rnd, lo, hi), b = int(rnd, 11, a - 5); if (b % 10 && (a % 10 < b % 10) === broken) return [a, b]; }
}
/** The ones taken the wrong way round: 52 − 27 worked as 35. */
const swapOnes8 = (a: number, b: number) => (Math.floor(a / 10) - Math.floor(b / 10)) * 10 + Math.abs((a % 10) - (b % 10));
/** An equation with money: numbers written by `f` ("45¢ + 38¢ = ___" or "$45 + $38 = ___"). */
function moneyEq8(rnd: Rnd, level: Level, eq: string, mist: [number, string][], how: string, f: (s: string) => string, hi = 100): Question {
  const n = solve(eq), w = (o: number) => f(sides(fillIn(eq, o))), g = (o: number) => f(String(o));
  const cands = [...mist.map(([o, t]): [number, string] => [o, `${t} ${w(o)}`]), ...shuffled(rnd, [n + 10, n - 10, n + 1, n - 1, n + 5]).map((o): [number, string] => [o, `With ${g(o)}: ${w(o)}`])];
  return textQ(level, f(eq), g(n), cands.filter(([o]) => o > 0 && o <= hi && o !== n && !/(^|[^\d])-\d/.test(sides(fillIn(eq, o)))).map(([o, t]) => [g(o), t]), `${g(n)}. ${how} ${f(checked(fillIn(eq, n)))}`, { shuffle: true });
}
const fC = (s: string) => s.replace(/\d+/g, (x) => `${x}¢`);
const fD = (s: string) => s.replace(/\d+/g, (x) => `$${x}`);
/** Money equations of every kind: `i` from 0 (easy) to 5 (hard); `f` cents or dollars. */
function moneyEqs8(rnd: Rnd, i: number, level: Level, f: (s: string) => string): Question {
  const cents = f === fC;
  switch (i) {
    case 0: { const [a, b] = addP8(rnd, cents ? 40 : 60, cents ? 89 : 99, !cents); return moneyEq8(rnd, level, `${a} + ${b} = ___`, cents ? [] : [[a + b - 10, "The ones make a new ten: add it to the tens."]], cents ? "Add the tens, then the ones." : "Add the ones, make a ten, then add the tens.", f); }
    case 1: { const [a, b] = subP8(rnd, cents ? 45 : 60, cents ? 89 : 99, !cents); return moneyEq8(rnd, level, `${a} ${M} ${b} = ___`, cents ? [[a + b, "That adds; the sign is −."]] : [[swapOnes8(a, b), `Break a ten: ${a % 10} ones are too few to take ${b % 10}.`]], cents ? "Take the tens, then the ones." : "Break a ten when the ones are too few.", f); }
    case 2: {
      if (cents) { const [a, b] = addP8(rnd, 55, 99, true); return moneyEq8(rnd, level, `${a} + ${b} = ___`, [[a + b - 10, "The ones make a new ten: add it to the tens."]], "Add the ones, make a ten, then add the tens.", f); }
      const b = int(rnd, 21, 79); if (b % 10 === 0) return moneyEqs8(rnd, i, level, f);
      return moneyEq8(rnd, level, `100 ${M} ${b} = ___`, [[110 - b, "100 has no ones: count up from the number to 100."]], "Count up to the next ten, then to 100.", f);
    }
    case 3: {
      if (cents) { const b = int(rnd, 21, 79); if (b % 10 === 0) return moneyEqs8(rnd, i, level, f); return moneyEq8(rnd, level, `100 ${M} ${b} = ___`, [[110 - b, "100 has no ones: count up from the number to 100."]], "Count up to the next ten, then to 100: 100¢ is $1.", f); }
      const l = [int(rnd, 12, 35), int(rnd, 12, 35), int(rnd, 12, 29)]; if (total(l) > 100 || l.some((x) => x % 10 === 0)) return moneyEqs8(rnd, i, level, f);
      return moneyEq8(rnd, level, `${E(...l)} = ___`, [[l[0] + l[1], "That adds only the first two amounts."]], "Add two amounts, then the third.", f);
    }
    case 4: {
      if (rnd() < 0.5) { const [a, b] = addP8(rnd, 60, 99, true); return moneyEq8(rnd, level, `___ + ${b} = ${a + b}`, [[a + b, "That copies the total; the blank is a part of it."], [a + b + b, "The blank and the number make the total: take the number away."]], "Take the known part from the total.", f); }
      const [a, b] = subP8(rnd, 60, 99, true); return moneyEq8(rnd, level, `${a} ${M} ___ = ${a - b}`, [[a - b, "That copies what is left; the blank is what was taken away."], [swapOnes8(a, a - b), "Count up from what is left to the start."]], "Count up from what is left to the start.", f);
    }
    default: {
      if (rnd() < 0.5) { const l = [int(rnd, 21, 39), int(rnd, 15, 35), int(rnd, 12, 29)]; if (total(l) > 100 || total(l) < 70 || l.some((x) => x % 10 === 0)) return moneyEqs8(rnd, i, level, f); return moneyEq8(rnd, level, `${E(...l)} = ___`, [[l[0] + l[1], "That adds only the first two amounts."]], "Add two amounts, then the third.", f); }
      const [a, b] = [int(rnd, 21, 45), int(rnd, 15, 35)]; if (a + b > 85 || a % 10 === 0 || b % 10 === 0) return moneyEqs8(rnd, i, level, f);
      return moneyEq8(rnd, level, `100 ${M} ${a} ${M} ${b} = ___`, [[100 - a, "Take both amounts away, not only the first."]], "Take away one amount, then the other.", f);
    }
  }
}

type St8 = "spentBefore" | "lessCost" | "three" | "gift" | "twoBuys" | "moreBoth" | "bike" | "save" | "shoes" | "shirt" | "lampRug" | "tent";
/** A Topic 8 money story (Grade 2's own sentences): the question, its answer, how, and the first step of a two-step one. */
function story8(rnd: Rnd, kind: St8, x: number, y: number, z = 0): { q: string; n: number; how: string; first?: number; op?: number } {
  const N = pick(rnd, NAMES), c = ct, d = dl;
  switch (kind) {
    case "spentBefore": return { q: `${N} spends ${c(x)} on a pencil. Now ${N} has ${c(y)} left. How much money did ${N} have before?`, n: x + y, how: `Put back what ${N} spent: ${c(y)} + ${c(x)} = ${c(x + y)}.`, op: Math.abs(y - x) };
    case "lessCost": return { q: `A notebook costs ${c(x)}. A pen costs ${c(y)} less than the notebook. How much does the pen cost?`, n: x - y, how: `Less means take away: ${c(x)} ${M} ${c(y)} = ${c(x - y)}.`, op: x + y };
    case "three": return { q: `At the school fair, ${N} buys a juice for ${c(x)}, a cookie for ${c(y)} and a sticker for ${c(z)}. How much does ${N} spend in all?`, n: x + y + z, how: `Add all three: ${c(x)} + ${c(y)} = ${c(x + y)}, and ${c(x + y)} + ${c(z)} = ${c(x + y + z)}.`, first: x + y };
    case "gift": return { q: `${N} has ${c(x)}. Grandpa gives ${N} some money. Now ${N} has ${c(y)}. How much money did Grandpa give?`, n: y - x, how: `Count up from ${c(x)} to ${c(y)}: ${c(y)} ${M} ${c(x)} = ${c(y - x)}.`, op: x + y };
    case "twoBuys": return { q: `${N} has ${c(x)}. ${N} buys a ruler for ${c(y)} and a pencil for ${c(z)}. How much money does ${N} have left?`, n: x - y - z, how: `Two steps: ${c(x)} ${M} ${c(y)} = ${c(x - y)}, then ${c(x - y)} ${M} ${c(z)} = ${c(x - y - z)}.`, first: x - y };
    case "moreBoth": return { q: `A ball costs ${c(x)}. A kite costs ${c(y)} more than the ball. How much do the ball and the kite cost together?`, n: 2 * x + y, how: `Two steps: the kite costs ${c(x)} + ${c(y)} = ${c(x + y)}, then ${c(x)} + ${c(x + y)} = ${c(2 * x + y)}.`, first: x + y };
    case "bike": return { q: `A bike costs ${d(x)}. A scooter costs ${d(y)}. How much more does the bike cost than the scooter?`, n: x - y, how: `Compare: ${d(x)} ${M} ${d(y)} = ${d(x - y)}.`, op: x + y };
    case "save": return { q: `${N} saves ${d(x)} in March and ${d(y)} in April. How much does ${N} save in all?`, n: x + y, how: `Put together: ${d(x)} + ${d(y)} = ${d(x + y)}.`, op: Math.abs(x - y) };
    case "shoes": return { q: `${N} had some money. ${N} spent ${d(y)} on shoes. Now ${N} has ${d(x)}. How much money did ${N} have at first?`, n: x + y, how: `Put back what ${N} spent: ${d(x)} + ${d(y)} = ${d(x + y)}.`, op: Math.abs(x - y) };
    case "shirt": return { q: `A jacket costs ${d(x)}. A shirt costs ${d(y)} less than the jacket. How much does the shirt cost?`, n: x - y, how: `Less means take away: ${d(x)} ${M} ${d(y)} = ${d(x - y)}.`, op: x + y };
    case "lampRug": return { q: `${N} has ${d(x)}. ${N} buys a lamp for ${d(y)} and a rug for ${d(z)}. How much money does ${N} have left?`, n: x - y - z, how: `Two steps: ${d(x)} ${M} ${d(y)} = ${d(x - y)}, then ${d(x - y)} ${M} ${d(z)} = ${d(x - y - z)}.`, first: x - y };
    case "tent": return { q: `${N} has ${d(x)}. A tent costs ${d(z)}. Grandma gives ${N} ${d(y)}. How much more money does ${N} need for the tent?`, n: z - x - y, how: `Two steps: ${d(x)} + ${d(y)} = ${d(x + y)}, then ${d(z)} ${M} ${d(x + y)} = ${d(z - x - y)}.`, first: z - x };
  }
}
/** A money story solved: the mistakes are the other operation, the first step only, and a slip of a ten. */
function solve8(rnd: Rnd, level: Level, kind: St8, x: number, y: number, z = 0): Question {
  const st = story8(rnd, kind, x, y, z), f = ["bike", "save", "shoes", "shirt", "lampRug", "tent"].includes(kind) ? dl : ct, c: [number, string][] = [];
  if (st.first !== undefined) c.push([st.first, `That is only the first step; there is one more. ${st.how}`]);
  if (st.op !== undefined) c.push([st.op, `That is the other operation. ${st.how}`]);
  c.push(...shuffled(rnd, [[st.n + 10, `Check the tens. ${st.how}`], [st.n - 10, `Check the tens. ${st.how}`]] as [number, string][]));
  return money8(level, st.q, st.n, c, st.how, st.how, f);
}

/** "How many nickels can you trade for 1 quarter and 1 dime?" (or dimes, or quarters). */
function tradeFor8(rnd: Rnd, level: Level, to: Coin, from: Coin[], lo: number, hi: number): Question {
  for (;;) {
    const g = grp8(rnd, from, lo, hi, 2, 9), v = val8(g), k = v / CV8[to];
    if (v % CV8[to] || k < 2) continue;
    const how = `${cap(said8(g))} make ${ct(v)}. Count by ${CV8[to]}s to ${v}: that is ${k} ${CN8[to][1]}.`;
    return numQ(level, `How many ${CN8[to][1]} can you trade for ${said8(g)}?`, k, [[size8(g), `${size8(g)} is how many coins you give. ${how}`], [v, `${v} is the cents, not the ${CN8[to][1]}. ${how}`], [k + 1, how], [k - 1, how], [k + 2, how]], `${k}. ${how}`, {}, 120);
  }
}
const TRADE8: [Coin, Grp, Coin][] = [["q", { d: 1 }, "n"], ["q", { d: 2 }, "p"], ["d", { n: 1 }, "p"], ["q", { n: 3 }, "p"], ["q", { d: 1, n: 1 }, "p"],
  ["h", { q: 1, d: 1 }, "n"], ["h", { q: 1 }, "n"], ["u", { q: 2 }, "d"], ["u", { h: 1 }, "d"], ["u", { h: 1, d: 2 }, "n"], ["u", { q: 3 }, "n"], ["u", { h: 1, q: 1 }, "n"], ["h", { d: 3 }, "n"]];
/** "Mei trades 1 quarter for 1 dime and some nickels. How many nickels does Mei get?" */
function tradeSome8(rnd: Rnd, level: Level, big: boolean): Question {
  const [b, g, c] = pick(rnd, TRADE8.filter(([x]) => (x === "h" || x === "u") === big)), N = pick(rnd, NAMES), rest = CV8[b] - val8(g), k = rest / CV8[c];
  const how = `${cap(aC(b))} is ${ct(CV8[b])}. ${cap(said8(g))} make ${ct(val8(g))}, so ${ct(rest)} is left: ${k} ${CN8[c][k === 1 ? 0 : 1]}.`;
  return numQ(level, `${N} trades 1 ${CN8[b][0]} for ${said8(g)} and some ${CN8[c][1]}. How many ${CN8[c][1]} does ${N} get?`, k, [[CV8[b] / CV8[c], `That is for the whole ${CN8[b][0]}; ${N} also gets ${said8(g)}. ${how}`], [rest, `${rest} is the cents left, not the ${CN8[c][1]}. ${how}`], [k + 1, how], [k + 2, how], [k - 1, how]].filter(([x]) => x !== 0) as [number, string][], `${k}. ${how}`, {}, 120);
}
/** "Mei trades 8 dimes for the fewest coins she can get. Which coins does Mei get?" */
function fewTrade8(rnd: Rnd, level: Level): Question {
  for (;;) {
    const c = pick(rnd, ["d", "n"] as Coin[]), k = c === "d" ? int(rnd, 4, 9) : int(rnd, 7, 18), v = k * CV8[c], r = fewest8(v, ["h", "q", "d", "n"]), N = pick(rnd, NAMES);
    if (size8(r) < 2) continue;
    const all = groups8(["h", "q", "d", "n"], size8(r) + 3);
    const more = shuffled(rnd, all.filter((g) => val8(g) === v && size8(g) > size8(r) && (g[c] ?? 0) === 0)).slice(0, 2).map((g) => [said8(g), `${cap(said8(g))} make ${ct(v)} too, but that is ${size8(g)} coins; ${said8(r)} is only ${size8(r)}.`]);
    const off = shuffled(rnd, all.filter((g) => size8(g) === size8(r) && val8(g) !== v && Math.abs(val8(g) - v) <= 10)).map((g) => [said8(g), `${cap(said8(g))} make ${ct(val8(g))}, not ${ct(v)}.`]);
    if (more.length + off.length < 3) continue;
    return textQ(level, `${N} trades ${nC8(k, c)} for the fewest coins possible. Which coins does ${N} get?`, said8(r), [...more, ...off], `${said8(r)}. ${nC8(k, c)} make ${ct(v)}. Take the biggest coins first: ${on8(r).replace("Count on from the biggest coin: ", "")}`);
  }
}
/** "A sticker costs 36¢. Tao pays with 2 quarters. How much change does Tao get?" (`up`: the clerk counts up). */
function change8(rnd: Rnd, level: Level, pay: Grp, lo: number, hi: number, up: boolean): Question {
  const p = val8(pay), c = int(rnd, lo, Math.min(hi, p - 3)), r = p - c, N = pick(rnd, NAMES), t = pick(rnd, ["sticker", "pencil", "eraser", "bookmark", "juice", "muffin"]);
  const seq = countUp8(c, p), how = `Count up from ${ct(c)} to ${ct(p)}: ${ct(p)} ${M} ${ct(c)} = ${ct(r)}.`;
  const q = up ? `A ${t} costs ${ct(c)}. ${N} pays with ${said8(pay)}. The clerk counts up: ${seq.map(ct).join(", ")}. How much change does ${N} get?` : `A ${t} costs ${ct(c)}. ${N} pays with ${said8(pay)}. How much change does ${N} get?`;
  const cands: [number, string][] = up ? [[seq.length - 1, `${seq.length - 1} is how many coins the clerk gives. ${how}`], [p - seq[seq.length - 2], `That is only the last coin. ${how}`]] : [[c, `${ct(c)} is the price. ${how}`], [swapOnes8(p, c), `Break a ten: ${p} has ${p % 10} ones. ${how}`]];
  return money8(level, q, r, cands, how, how);
}
/** The clerk's count from the price up to what was paid: pennies to a 5, a nickel to a 10, dimes to a 25 or 50 or the end, quarters. */
function countUp8(c: number, p: number): number[] {
  const l = [c]; let v = c;
  while (v < p) {
    const step = v % 5 ? 1 : v % 10 ? (v + 5 <= p ? 5 : 1) : v % 25 && v + 10 <= p ? 10 : v + 25 <= p ? 25 : v + 10 <= p ? 10 : v + 5 <= p ? 5 : 1;
    v += step; l.push(v);
  }
  return l;
}
/** "A ruler costs 58¢. Mei pays with 3 quarters. The clerk gives the change with the fewest coins. Which coins does Mei get?" */
function fewChange8(rnd: Rnd, level: Level): Question {
  for (;;) {
    const pay = pick(rnd, [{ q: 2 }, { q: 3 }, { h: 1 }, { u: 1 }] as Grp[]), p = val8(pay), c = int(rnd, p - 45, p - 7), r = p - c, best = fewest8(r), N = pick(rnd, NAMES);
    if (c < 15 || size8(best) < 2) continue;
    const all = groups8(["q", "d", "n", "p"], size8(best) + 4, 9);
    const more = shuffled(rnd, all.filter((g) => val8(g) === r && size8(g) > size8(best))).slice(0, 2).map((g) => [said8(g), `${cap(said8(g))} make ${ct(r)} too, but with ${size8(g)} coins; ${said8(best)} is only ${size8(best)}.`]);
    const off = shuffled(rnd, all.filter((g) => size8(g) === size8(best) && val8(g) !== r && Math.abs(val8(g) - r) <= 10)).map((g) => [said8(g), `${cap(said8(g))} make ${ct(val8(g))}, but the change is ${ct(p)} ${M} ${ct(c)} = ${ct(r)}.`]);
    if (more.length + off.length < 3) continue;
    return textQ(level, `A ruler costs ${ct(c)}. ${N} pays with ${said8(pay)}. The clerk gives the change with the fewest coins. Which coins does ${N} get?`, said8(best), [...more, ...off],
      `${said8(best)}. The change is ${ct(p)} ${M} ${ct(c)} = ${ct(r)}; the biggest coins first give the fewest coins.`);
  }
}
/** "A pen costs 28¢ and an eraser 35¢. Lea pays with a $1 bill. How much change does Lea get?" */
function change2_8(rnd: Rnd, level: Level): Question {
  const a = int(rnd, 21, 45), b = int(rnd, 15, 39), s = a + b, r = 100 - s, N = pick(rnd, NAMES);
  if (s > 92 || a % 10 === 0 || b % 10 === 0) return change2_8(rnd, level);
  const how = `Two steps: ${ct(a)} + ${ct(b)} = ${ct(s)}, then ${ct(100)} ${M} ${ct(s)} = ${ct(r)}.`;
  return money8(level, `A pen costs ${ct(a)} and an eraser costs ${ct(b)}. ${N} pays for both with a $1 bill. How much change does ${N} get?`, r, [[100 - a, `That is the change for the pen only. ${how}`], [s, `${ct(s)} is the price of both. ${how}`], [110 - s, `$1 is 100¢: count up from ${ct(s)} to 100¢. ${how}`]], how, how);
}
/** "A toy costs 47¢. Kai pays with 3 quarters. The clerk gives Kai 1 quarter and 3 pennies. Is the change right?" */
function clerk8(rnd: Rnd, level: Level): Question {
  for (;;) {
    const pay = pick(rnd, [{ q: 3 }, { h: 1 }, { u: 1 }, { h: 1, q: 1 }] as Grp[]), p = val8(pay), c = int(rnd, p - 40, p - 6), r = p - c, ok = rnd() < 0.4, N = pick(rnd, NAMES);
    if (c < 12) continue;
    const given = ok ? fewest8(r) : fewest8(r + pick(rnd, [10, -10, 5, -5, 1, -1]));
    if (val8(given) <= 0 || (!ok && val8(given) === r)) continue;
    const how = `${ct(p)} ${M} ${ct(c)} = ${ct(r)}, and ${said8(given)} make ${ct(val8(given))}.`, yes = "Yes, it is right", no = (x: number) => `No, it should be ${ct(x)}`;
    const cands = [...(ok ? [] : [[yes, `${how} That is not the same.`]]), ...shuffled(rnd, [r + 10, r - 10, r + 1, r - 1, r + 5].filter((x) => x > 0 && x !== val8(given) && x !== r)).map((x) => [no(x), `The change is ${ct(r)}: ${how}`])];
    return textQ(level, `A toy costs ${ct(c)}. ${N} pays with ${said8(pay)}. The clerk gives ${N} ${said8(given)}. Is the change right?`, ok ? yes : no(r), cands, `${ok ? yes : no(r)}. ${how}`);
  }
}

// ---- 8-3 and 8-4: dollar bills ----
const BILLS8 = [100, 50, 20, 10, 5, 1];
type Bl = Record<number, number>;
const valB = (b: Bl) => BILLS8.reduce((a, v) => a + (b[v] ?? 0) * v, 0);
const sizeB = (b: Bl) => BILLS8.reduce((a, v) => a + (b[v] ?? 0), 0);
const listB = (b: Bl) => BILLS8.flatMap((v) => Array<number>(b[v] ?? 0).fill(v));
const saidB = (b: Bl) => and8(BILLS8.filter((v) => (b[v] ?? 0) > 0).map((v) => `${b[v]} ${dl(v)} bill${b[v] === 1 ? "" : "s"}`));
const onB = (b: Bl) => { let v = 0; return `Count on from the biggest bill: ${listB(b).map((x) => dl((v += x))).join(", ")}.`; };
/** Bills of `kinds` (each at least 1), worth lo to hi, at most n1 bills. */
function bills8(rnd: Rnd, kinds: number[], lo: number, hi: number, n1: number): Bl {
  for (;;) { const b: Bl = {}; for (const v of kinds) b[v] = int(rnd, 1, v >= 20 ? 2 : 4); if (valB(b) >= lo && valB(b) <= hi && sizeB(b) <= n1) return b; }
}
const cashPic = (b: Bl, mixed: boolean, rnd: Rnd): CountPic => ({ kind: "cash", bills: mixed ? shuffled(rnd, listB(b)) : listB(b) });
function billWrongs8(rnd: Rnd, b: Bl): [number, string][] {
  const v = valB(b), how = onB(b), l: [number, string][] = [];
  if (b[5]) l.push([v + 5 * b[5], `A $5 bill is $5, not $10. ${how}`]);
  if (b[20]) l.push([v - 10 * b[20], `A $20 bill is $20, not $10. ${how}`]);
  if (b[1] && b[10]) l.push([(b[1] ?? 0) * 10 + (b[10] ?? 0) + (b[20] ?? 0) * 20 + (b[5] ?? 0) * 5, `The $10 bills are tens and the $1 bills ones. ${how}`]);
  return [...shuffled(rnd, l), [sizeB(b), `${sizeB(b)} is how many bills there are. ${how}`]];
}
/** "How much money do the bills show?" */
function billTotal8(rnd: Rnd, level: Level, kinds: number[], lo: number, hi: number, n1: number, mixed: boolean): Question {
  const b = bills8(rnd, kinds, lo, hi, n1);
  return money8(level, "How much money do the bills show?", valB(b), billWrongs8(rnd, b), onB(b), onB(b), dl, 100, { pic: cashPic(b, mixed, rnd) });
}
/** "Kai has 3 $10 bills and 4 $1 bills. How much money does Kai have?" */
function billWords8(rnd: Rnd, level: Level): Question {
  const t = int(rnd, 3, 8), o = int(rnd, 2, 9), N = pick(rnd, NAMES), b: Bl = { 10: t, 1: o }, how = `${t} $10 bills make ${dl(10 * t)}, and ${o} $1 bills make ${dl(o)}: ${dl(10 * t + o)}.`;
  if (t === o) return billWords8(rnd, level);
  return money8(level, `${N} has ${saidB(b)}. How much money does ${N} have?`, 10 * t + o, [[10 * o + t, `The $10 bills are the tens and the $1 bills the ones. ${how}`], [t + o, `${t + o} is how many bills there are. ${how}`]], how, how, dl);
}
/** "Count on from the biggest bill: $20, $40, $50, ___. What comes next?" */
function billNext8(rnd: Rnd, level: Level): Question {
  for (;;) {
    const b = bills8(rnd, [20, 10, 5, 1], 50, 99, 8), l = listB(b), k = int(rnd, 2, l.length - 1);
    let s = 0; const sums = l.map((x) => (s += x)), r = sums[k], prev = sums[k - 1], how = `The next bill is a ${dl(l[k])} bill: ${dl(prev)} + ${dl(l[k])} = ${dl(r)}.`;
    if (l[k] === l[k - 1] && rnd() < 0.5) continue;
    return money8(level, `Count on from the biggest bill: ${sums.slice(0, k).map(dl).join(", ")}, ___. What comes next?`, r, [[prev + 1, `Not every bill is a $1 bill. ${how}`], [prev + (l[k] === 5 ? 10 : l[k] === 10 ? 5 : l[k] === 20 ? 10 : 5), `Look at the next bill. ${how}`]], how, how, dl, 100, { pic: cashPic(b, false, rnd) });
  }
}
/** "The bills show some money. How many more dollars make $100?" */
function billTo100(rnd: Rnd, level: Level): Question {
  const b = bills8(rnd, [20, 10, 5, 1], 51, 94, 8), v = valB(b), r = 100 - v, how = `The bills make ${dl(v)}. Count up from ${dl(v)} to $100: ${dl(r)}.`;
  if (v % 10 === 0) return billTo100(rnd, level);
  return money8(level, "The bills show some money. How many more dollars make $100?", r, [[v, `${dl(v)} is what the bills show. ${how}`], [110 - v, `Count up to the next ten first. ${how}`]], how, how, dl, 100, { pic: cashPic(b, true, rnd) });
}
/** "Which bills make $68 with the fewest bills?" */
function fewBills8(rnd: Rnd, level: Level, v: number, q: string, extra: string): Question {
  const best: Bl = {}; let w = v;
  for (const x of [50, 20, 10, 5, 1]) { const k = Math.floor(w / x); if (k) { best[x] = k; w -= k * x; } }
  const alts: Bl[] = [];
  const swap = (from: number, to: Bl) => { if (best[from]) { const b: Bl = { ...best, [from]: best[from] - 1 }; for (const [x, k] of Object.entries(to)) b[Number(x)] = (b[Number(x)] ?? 0) + k; if (!b[from]) delete b[from]; alts.push(b); } };
  swap(50, { 20: 2, 10: 1 }); swap(20, { 10: 2 }); swap(10, { 5: 2 }); swap(5, { 1: 5 }); swap(50, { 20: 1, 10: 3 });
  const off: Bl[] = [{ ...best, 1: (best[1] ?? 0) + 1 }, { ...best, 10: (best[10] ?? 0) + 1 }, { ...best, 5: (best[5] ?? 0) + 1 }].filter((b) => valB(b) <= 100);
  const cands = [...shuffled(rnd, alts).slice(0, 2).map((b) => [saidB(b), `${cap(saidB(b))} make ${dl(v)} too, but that is ${sizeB(b)} bills; the fewest is ${sizeB(best)}.`]), ...shuffled(rnd, off).map((b) => [saidB(b), `${cap(saidB(b))} make ${dl(valB(b))}, not ${dl(v)}.`])];
  return textQ(level, q, saidB(best), cands, `${saidB(best)}. ${extra}Take the biggest bills first: ${onB(best).replace("Count on from the biggest bill: ", "")}`);
}
/** "A game costs $36. Kai pays with a $50 bill. How much change does Kai get?" */
function billChange8(rnd: Rnd, level: Level, pay: number[], lo: number, hi: number): Question {
  const p = total(pay), c = int(rnd, lo, Math.min(hi, p - 3)), r = p - c, N = pick(rnd, NAMES), t = pick(rnd, ["book", "cap", "game", "helmet", "backpack", "lamp"]);
  if (c % 10 === 0) return billChange8(rnd, level, pay, lo, hi);
  const how = `Count up from ${dl(c)} to ${dl(p)}: ${dl(p)} ${M} ${dl(c)} = ${dl(r)}.`, payW = and8(pay.map((x) => `a ${dl(x)} bill`));
  return money8(level, `A ${t} costs ${dl(c)}. ${N} pays with ${payW}. How much change does ${N} get?`, r, [[swapOnes8(p, c), `Break a ten: ${dl(p)} has ${p % 10} ones. ${how}`], [c, `${dl(c)} is the price. ${how}`], [r + 10, `Check the tens. ${how}`]], how, how, dl);
}
/** "A ball costs $12 and a bat costs $25. Sam pays with a $50 bill. How much change does Sam get?" */
function billChange2_8(rnd: Rnd, level: Level): Question {
  const p = pick(rnd, [50, 100]), a = int(rnd, 11, p === 50 ? 25 : 45), b = int(rnd, 12, p === 50 ? 22 : 45), s = a + b, r = p - s, N = pick(rnd, NAMES);
  if (r < 4 || a % 10 === 0 || b % 10 === 0 || a === b) return billChange2_8(rnd, level);
  const how = `Two steps: ${dl(a)} + ${dl(b)} = ${dl(s)}, then ${dl(p)} ${M} ${dl(s)} = ${dl(r)}.`;
  return money8(level, `A ball costs ${dl(a)} and a bat costs ${dl(b)}. ${N} pays for both with a ${dl(p)} bill. How much change does ${N} get?`, r, [[p - a, `That is the change for the ball only. ${how}`], [s, `${dl(s)} is the price of both. ${how}`], [p - b, `That is the change for the bat only. ${how}`]], how, how, dl);
}
/** "How many $5 bills make $35?" */
function billCount8(rnd: Rnd, level: Level): Question {
  const x = pick(rnd, [5, 10, 20]), k = x === 20 ? int(rnd, 2, 5) : int(rnd, 3, 9), v = k * x, how = `Count by ${x}s to ${v}: that is ${k} bills.`;
  return numQ(level, `How many ${dl(x)} bills make ${dl(v)}?`, k, [[v, `${v} is the dollars, not the bills. ${how}`], [k + 1, how], [k - 1, how], [k + 2, how]], `${k}. ${how}`, {}, 120);
}
/** "How many $10 bills can you trade for 1 $50 bill and 2 $20 bills?" */
function billTrade8(rnd: Rnd, level: Level): Question {
  for (;;) {
    const b: Bl = {}; for (const x of shuffled(rnd, [50, 20])) b[x] = int(rnd, 1, x === 50 ? 1 : 2);
    const v = valB(b), k = v / 10, how = `${cap(saidB(b))} make ${dl(v)}. Count by 10s to ${v}: ${k} bills.`;
    if (v > 100) continue;
    return numQ(level, `How many $10 bills can you trade for ${saidB(b)}?`, k, [[sizeB(b), `${sizeB(b)} is how many bills you give. ${how}`], [v, `${v} is the dollars. ${how}`], [k + 1, how], [k - 1, how]], `${k}. ${how}`, {}, 120);
  }
}
const BTRADE8: [number, Bl, number][] = [[20, { 10: 1 }, 1], [20, { 10: 1 }, 5], [50, { 20: 2 }, 5], [50, { 20: 1, 10: 2 }, 5], [50, { 20: 2 }, 1], [100, { 50: 1, 20: 2 }, 5], [100, { 50: 1 }, 10], [100, { 50: 1, 20: 1 }, 10], [50, { 10: 3 }, 5], [20, { 5: 2 }, 1], [100, { 20: 4 }, 5]];
/** "Mei trades a $20 bill for 1 $10 bill and some $1 bills. How many $1 bills does Mei get?" */
function billSome8(rnd: Rnd, level: Level): Question {
  const [b, g, c] = pick(rnd, BTRADE8), N = pick(rnd, NAMES), rest = b - valB(g), k = rest / c, how = `${cap(saidB(g))} make ${dl(valB(g))}, so ${dl(rest)} is left: ${k} ${dl(c)} bills.`;
  return numQ(level, `${N} trades a ${dl(b)} bill for ${saidB(g)} and some ${dl(c)} bills. How many ${dl(c)} bills does ${N} get?`, k, [[b / c, `That is for the whole ${dl(b)}; ${N} also gets ${saidB(g)}. ${how}`], [rest, `${rest} is the dollars left, not the bills. ${how}`], [k + 1, how], [k - 1, how], [k + 2, how]].filter(([x]) => x !== 0) as [number, string][], `${k}. ${how}`, {}, 120);
}
/** "How many quarters make $3?" */
function coinsDollars8(rnd: Rnd, level: Level): Question {
  const [c, per] = pick(rnd, [["q", 4], ["d", 10], ["h", 2]] as [Coin, number][]), k = int(rnd, 2, c === "d" ? 5 : c === "q" ? 4 : 6), r = k * per, how = `$1 is ${per} ${CN8[c][1]}, so ${dl(k)} is ${k} groups of ${per}: ${Array(k).fill(per).join(" + ")} = ${r}.`;
  return numQ(level, `How many ${CN8[c][1]} make ${dl(k)}?`, r, [[per, `${per} ${CN8[c][1]} make only $1. ${how}`], [k * 100, `${k * 100} is the cents. ${how}`], [k, `${k} is the dollars, not the ${CN8[c][1]}. ${how}`], [r + per, `Check it again. ${how}`], [r - per, `Check it again. ${how}`], [r + 1, `Check it again. ${how}`], [r - 1, `Check it again. ${how}`]], `${r}. ${how}`, {}, 120);
}
/** "Sam trades 3 $20 bills for $5 bills. How many $5 bills does Sam get?" */
function billBreak8(rnd: Rnd, level: Level): Question {
  const [x, k] = pick(rnd, [[20, int(rnd, 2, 4)], [50, 1], [10, int(rnd, 3, 6)]] as [number, number][]), v = x * k, r = v / 5, N = pick(rnd, NAMES), how = `${k} ${dl(x)} bill${k === 1 ? " is" : "s make"} ${dl(v)}. Count by 5s to ${v}: ${r} bills.`;
  return numQ(level, `${N} trades ${k} ${dl(x)} bill${k === 1 ? "" : "s"} for $5 bills. How many $5 bills does ${N} get?`, r, [[v, `${v} is the dollars. ${how}`], [v / 10, `Those would be $10 bills. ${how}`], [r + 1, how], [r - 1, how], [k, how]], `${r}. ${how}`, {}, 120);
}

// ---- 8-5: equal amounts, enough money ----
/** "Which group is worth the same as 1 half dollar and 1 dime?" (or the coins in the picture). */
function sameGroup8(rnd: Rnd, level: Level, pic: boolean): Question {
  for (;;) {
    const g = pic ? grp8(rnd, () => shuffled(rnd, ["h", "q", "d", "n"] as Coin[]).slice(0, 3), 55, 100, 4, 7) : grp8(rnd, ["h", pick(rnd, ["q", "d", "n"] as Coin[])], 55, 95, 2, 5), v = val8(g);
    const all = groups8(["q", "d", "n"], 9, 6).filter((x) => kinds8(x) >= 2);
    const ok = all.filter((x) => val8(x) === v && size8(x) <= 8 && said8(x) !== said8(g)), r = ok.length ? pick(rnd, ok) : undefined;
    if (!r) continue;
    const bad = shuffled(rnd, all.filter((x) => val8(x) !== v && Math.abs(val8(x) - v) <= 10 && Math.abs(size8(x) - size8(r)) <= 1));
    if (bad.length < 3) continue;
    const of = pic ? "these coins" : said8(g);
    return textQ(level, `Which group is worth the same as ${of}?`, said8(r), bad.map((x) => [said8(x), `${cap(said8(x))} make ${ct(val8(x))}, but ${of} make ${ct(v)}.`]), `${said8(r)}. Both make ${ct(v)}: ${on8(r).replace("Count on from the biggest coin: ", "")}`, pic ? { pic: { kind: "coins", list: shuffled(rnd, list8(g)) } } : {});
  }
}
/** "2 quarters and ___ dimes are worth 90¢. How many dimes?" */
function blank8(rnd: Rnd, level: Level): Question {
  const [a, b] = pick(rnd, [["q", "d"], ["h", "n"], ["h", "d"], ["q", "n"]] as [Coin, Coin][]), ka = a === "h" ? 1 : int(rnd, 1, 3), kb = int(rnd, 2, b === "n" ? 8 : 6), v = ka * CV8[a] + kb * CV8[b];
  if (v > 100) return blank8(rnd, level);
  const how = `${nC8(ka, a)} make ${ct(ka * CV8[a])}; count on by ${CV8[b]}s to ${ct(v)}: ${kb} ${CN8[b][1]}.`;
  return numQ(level, `${nC8(ka, a)} and ___ ${CN8[b][1]} are worth ${ct(v)}. How many ${CN8[b][1]}?`, kb, [[v - ka * CV8[a], `That is the cents still needed, not the ${CN8[b][1]}. ${how}`], [kb + 1, how], [kb - 1, how], [Math.round(v / CV8[b]), `The ${CN8[a][1]} are part of the ${ct(v)} too. ${how}`]], `${kb}. ${how}`, {}, 120);
}
/** "Tao has 7 dimes. Ana has 2 quarters and 4 nickels. Do they have the same amount?" */
function sameAmt8(rnd: Rnd, level: Level): Question {
  for (;;) {
    const [A, B] = shuffled(rnd, NAMES), ga = grp8(rnd, () => shuffled(rnd, ["h", "q", "d", "n"] as Coin[]).slice(0, 2), 40, 100, 2, 6), gb = grp8(rnd, () => shuffled(rnd, ["q", "d", "n"] as Coin[]).slice(0, 2), 40, 100, 2, 7), va = val8(ga), vb = val8(gb);
    const d = Math.abs(va - vb);
    if (d > 15 || said8(ga) === said8(gb) || (d && rnd() < 0.35)) continue;
    const why = `${A}: ${ct(va)}. ${B}: ${ct(vb)}.`, lab = (w: string, x: number) => `No, ${w} has ${ct(x)} more`, yes = `Yes, both have ${ct(va)}`;
    const r = d === 0 ? yes : lab(va > vb ? A : B, d);
    const cands = d === 0 ? [[lab(A, 5), why], [lab(B, 5), why], [lab(A, 10), why]] : [[va > vb ? lab(B, d) : lab(A, d), `Look again at who has more. ${why}`], [`Yes, both have ${ct(Math.max(va, vb))}`, `They do not have the same. ${why}`], [lab(va > vb ? A : B, d + 5), `${ct(Math.max(va, vb))} ${M} ${ct(Math.min(va, vb))} = ${ct(d)}. ${why}`], [lab(va > vb ? A : B, d === 5 ? 10 : d - 5), `${ct(Math.max(va, vb))} ${M} ${ct(Math.min(va, vb))} = ${ct(d)}. ${why}`]];
    return textQ(level, `${A} has ${said8(ga)}. ${B} has ${said8(gb)}. Do they have the same amount?`, r, cands, `${r}. ${why}`);
  }
}
/** "Which group is NOT worth 85¢?" */
function notWorth8(rnd: Rnd, level: Level): Question {
  const all = groups8(["h", "q", "d", "n"], 7);
  for (;;) {
    const v = pick(rnd, [80, 85, 90, 95, 100]), good = shuffled(rnd, all.filter((x) => val8(x) === v && kinds8(x) >= 2)).slice(0, 3), bad = pick(rnd, all.filter((x) => [v - 5, v + 5, v - 10, v + 10].includes(val8(x)) && kinds8(x) >= 2));
    if (good.length < 3 || !good.some((x) => x.h)) continue;
    return textQ(level, `Which group is NOT worth ${ct(v)}?`, said8(bad), good.map((x) => [said8(x), `${cap(said8(x))} make ${ct(v)}. ${on8(x)}`]), `${said8(bad)}. ${cap(said8(bad))} make ${ct(val8(bad))}. ${on8(bad)}`);
  }
}
/** "Group A: … Group B: … Which two groups are worth the same?" */
function pairSame8(rnd: Rnd, level: Level): Question {
  const all = groups8(["h", "q", "d", "n"], 6).filter((x) => kinds8(x) >= 2 && val8(x) <= 100 && val8(x) >= 40);
  for (;;) {
    const x = pick(rnd, all), y = pick(rnd, all.filter((z) => val8(z) === val8(x) && said8(z) !== said8(x)));
    if (!y) continue;
    const rest = shuffled(rnd, all.filter((z) => Math.abs(val8(z) - val8(x)) <= 15 && val8(z) !== val8(x)));
    if (rest.length < 2) continue;
    const [u, w] = rest; if (val8(u) === val8(w)) continue;
    const gs = shuffled(rnd, [x, y, u, w]), L = ["A", "B", "C", "D"], ix = gs.indexOf(x), iy = gs.indexOf(y), pr = (i: number, j: number) => `${L[Math.min(i, j)]} and ${L[Math.max(i, j)]}`;
    const vals = gs.map((g, i) => `${L[i]}: ${ct(val8(g))}`).join(", ");
    const pairs = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]].filter(([i, j]) => pr(i, j) !== pr(ix, iy));
    return textQ(level, `Group A: ${said8(gs[0])}. Group B: ${said8(gs[1])}. Group C: ${said8(gs[2])}. Group D: ${said8(gs[3])}. Which two groups are worth the same?`, pr(ix, iy), shuffled(rnd, pairs).map(([i, j]) => [pr(i, j), `Those are not worth the same. ${vals}.`]), `${pr(ix, iy)}. ${vals}.`);
  }
}
const enough8 = (d: number) => (d > 0 ? `Yes, ${ct(d)} left` : d < 0 ? `Need ${ct(-d)} more` : "Just enough");
/** Enough for a price: the answers say how much is left or still needed. */
function enoughQ8(rnd: Rnd, level: Level, q: string, have: number, cost: number, why: string, extra: Partial<Question> = {}): Question {
  const d = have - cost, how = `${why} ${d >= 0 ? `${ct(have)} ${M} ${ct(cost)} = ${ct(d)}` : `${ct(cost)} ${M} ${ct(have)} = ${ct(-d)}`}.`;
  const cands = [...(d ? [[enough8(-d), `Look again at which is more. ${how}`], [enough8(0), `${ct(have)} and ${ct(cost)} are not the same. ${how}`]] : []),
    ...shuffled(rnd, [d + 10, d - 10, d + 5, d - 5, d + 1].filter((x) => x && Math.sign(x) === Math.sign(d || 1))).map((x) => [enough8(x), `Count up from the smaller amount. ${how}`]), [enough8(d + 2), how], [enough8(d - 2 || -1), how]];
  return textQ(level, q, enough8(d), cands, `${enough8(d)}. ${how}`, extra);
}
/** "Can you buy a pen for 34¢ and a ruler for 25¢ with these coins?" (or a group named in words). */
function enoughTwo8(rnd: Rnd, level: Level, words: boolean): Question {
  for (;;) {
    const g = grp8(rnd, () => shuffled(rnd, ["h", "q", "d", "n", "p"] as Coin[]).slice(0, 3), 50, 100, 3, 8), have = val8(g), d = pick(rnd, [-9, -7, -6, -4, -3, -2, 0, 2, 3, 4, 6, 8]), cost = have - d, a = int(rnd, 12, cost - 12), b = cost - a, N = pick(rnd, NAMES);
    if (cost > 100 || cost < 30 || a % 5 === 0 || b === a) continue;
    const why = `The two cost ${ct(a)} + ${ct(b)} = ${ct(cost)}, and ${words ? `${N} has` : "the coins make"} ${ct(have)}.`;
    return words ? enoughQ8(rnd, level, `${N} has ${said8(g)}. ${N} wants a juice for ${ct(a)} and a muffin for ${ct(b)}. Does ${N} have enough money?`, have, cost, why)
      : enoughQ8(rnd, level, `Can you buy a pen for ${ct(a)} and a ruler for ${ct(b)} with these coins?`, have, cost, why, { pic: { kind: "coins", list: shuffled(rnd, list8(g)) } });
  }
}
/** "How many stickers at 15¢ each can you buy with these coins?" */
function howMany8(rnd: Rnd, level: Level): Question {
  for (;;) {
    const g = grp8(rnd, () => shuffled(rnd, ["h", "q", "d", "n"] as Coin[]).slice(0, 3), 50, 100, 3, 7), have = val8(g), p = pick(rnd, [12, 15, 18, 20, 22, 25, 30, 35]), k = Math.floor(have / p);
    if (k < 2 || k > 6 || (have % p === 0 && rnd() < 0.6)) continue;
    const steps = Array.from({ length: k }, (_, j) => (j + 1) * p), how = `The coins make ${ct(have)}. Count by ${p}s: ${steps.map(ct).join(", ")}; ${ct((k + 1) * p)} would be too much, so ${k} stickers.`;
    return numQ(level, `Stickers cost ${ct(p)} each. How many stickers can you buy with these coins?`, k, [[k + 1, `${k + 1} stickers cost ${ct((k + 1) * p)}: more than ${ct(have)}. ${how}`], [k - 1, `There is money for one more. ${how}`], [size8(g), `${size8(g)} is how many coins there are. ${how}`], [k + 2, how]], `${k}. ${how}`, { pic: { kind: "coins", list: shuffled(rnd, list8(g)) } }, 30);
  }
}
const ITEMS8 = ["pen", "ruler", "pad", "cap", "ball", "kite"];
/** "A pen costs 35¢, a ruler 28¢, a pad 46¢ and a cap 52¢. Which two can you buy together with these coins?" */
function twoBuy8(rnd: Rnd, level: Level): Question {
  for (;;) {
    const g = grp8(rnd, () => shuffled(rnd, ["h", "q", "d", "n", "p"] as Coin[]).slice(0, 3), 60, 100, 3, 8), have = val8(g), ts = shuffled(rnd, ITEMS8).slice(0, 4), ps = ts.map(() => int(rnd, 18, 62));
    const all: [number, number][] = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]], sum = ([i, j]: [number, number]) => ps[i] + ps[j], ok = all.filter((p) => sum(p) <= have);
    if (ok.length !== 1 || new Set(ps).size !== 4 || all.filter((p) => sum(p) > have).length < 3) continue;
    const lab = ([i, j]: [number, number]) => `the ${ts[i]} and the ${ts[j]}`;
    return textQ(level, `A ${ts[0]} costs ${ct(ps[0])}, a ${ts[1]} ${ct(ps[1])}, a ${ts[2]} ${ct(ps[2])} and a ${ts[3]} ${ct(ps[3])}. Which two can you buy together with these coins?`, lab(ok[0]),
      all.filter((p) => sum(p) > have).map((p) => [lab(p), `${ct(ps[p[0]])} + ${ct(ps[p[1]])} = ${ct(sum(p))}: more than the ${ct(have)} the coins make.`]), `${lab(ok[0])}. ${ct(ps[ok[0][0]])} + ${ct(ps[ok[0][1]])} = ${ct(sum(ok[0]))}, and the coins make ${ct(have)}.`, { pic: { kind: "coins", list: shuffled(rnd, list8(g)) } });
  }
}
/** "You buy a pen for 38¢ with these coins. Is there enough left for an eraser for 29¢?" */
function thenEnough8(rnd: Rnd, level: Level): Question {
  for (;;) {
    const g = grp8(rnd, () => shuffled(rnd, ["h", "q", "d", "n", "p"] as Coin[]).slice(0, 3), 60, 100, 3, 8), have = val8(g), a = int(rnd, 21, 45), left = have - a, d = pick(rnd, [-8, -6, -4, -3, -2, 0, 2, 3, 5, 7]), b = left - d;
    if (b < 12 || a % 5 === 0) continue;
    return enoughQ8(rnd, level, `You buy a pen for ${ct(a)} with these coins. Is there enough left for an eraser for ${ct(b)}?`, left, b, `The coins make ${ct(have)}; after the pen, ${ct(have)} ${M} ${ct(a)} = ${ct(left)} is left.`, { pic: { kind: "coins", list: shuffled(rnd, list8(g)) } });
  }
}
/** "Mei has 2 quarters and 3 dimes. A book costs 95¢. Mei finds 2 more dimes. Does Mei have enough now?" */
function found8(rnd: Rnd, level: Level): Question {
  for (;;) {
    const g = grp8(rnd, () => shuffled(rnd, ["h", "q", "d", "n"] as Coin[]).slice(0, 2), 40, 80, 2, 6), f: Grp = { [pick(rnd, ["d", "n", "q"] as Coin[])]: int(rnd, 1, 3) }, have = val8(g) + val8(f), d = pick(rnd, [-7, -5, -3, -2, 0, 2, 3, 5, 6]), cost = have - d, N = pick(rnd, NAMES);
    if (cost > 100 || cost <= val8(g)) continue;
    return enoughQ8(rnd, level, `${N} has ${said8(g)}. A book costs ${ct(cost)}. ${N} finds ${said8(f)} more. Does ${N} have enough money now?`, have, cost, `${cap(said8(g))} make ${ct(val8(g))}, and ${said8(f)} more make ${ct(have)}.`);
  }
}

// ---- 8-6 to 8-8: time to five minutes, time words, elapsed time, a.m. and p.m. ----
const pad8 = (m: number) => String(m).padStart(2, "0");
const tm8 = (h: number, m: number) => `${h}:${pad8(m)}`;
const nx8 = (h: number) => (h % 12) + 1, pv8 = (h: number) => ((h + 10) % 12) + 1;
const ck8 = (h: number, m: number, quarter = false): CountPic => ({ kind: "clock", hour: h + m / 60, minute: m, ...(quarter ? { nums: "quarter" as const } : {}) });
const dg8 = (h: number, m: number): CountPic => ({ kind: "digital", h, m });
/** A time `d` minutes later (or earlier, d < 0) on a 12-hour clock. */
function add8(h: number, m: number, d: number): [number, number] { const t = ((((h % 12) * 60 + m + d) % 720) + 720) % 720, hh = Math.floor(t / 60); return [hh || 12, t % 60]; }
/** "35 minutes", "1 hour", "2 hours 15 minutes". */
const dur8 = (d: number) => { const H = Math.floor(d / 60), r = d % 60, hs = H ? `${H} hour${H > 1 ? "s" : ""}` : ""; return H && r ? `${hs} ${r} minutes` : H ? hs : `${r} minutes`; };
const after8 = (h: number, m: number) => `${m} minutes after ${h}`;
const before8 = (h: number, m: number) => `${60 - m} minutes before ${nx8(h)}`;
/** "seven twenty-five", "seven oh five". */
const spoken8 = (h: number, m: number) => `${W(h)} ${m < 10 ? `oh ${W(m)}` : W(m)}`;
/** Quarter words: "3 o'clock", "quarter past 3", "half past 3", "quarter to 4". */
const qw8 = (h: number, m: number) => (m === 0 ? `${h} o'clock` : m === 15 ? `quarter past ${h}` : m === 30 ? `half past ${h}` : `quarter to ${nx8(h)}`);
const BY5 = (m: number) => `Count by 5s from the 12 to the long hand: ${Array.from({ length: m / 5 }, (_, j) => 5 * (j + 1)).join(", ")}.`;
const HOW8 = (h: number, m: number) => `The short hand has passed the ${h}, so the hour is ${h}. The long hand is on the ${m / 5 || 12}: ${m / 5 ? `${m} minutes` : "o'clock"}.`;
/** A five-minute time: minutes lo to hi (steps of 5), hours 1 to 11. */
const t5 = (rnd: Rnd, lo: number, hi: number): [number, number] => [int(rnd, 1, 11), 5 * int(rnd, lo / 5, hi / 5)];
/** The usual misreadings of a clock at h:m (each a time with its reason). */
function misreads8(h: number, m: number): [number, number, string][] {
  const k = m / 5, l: [number, number, string][] = [];
  if (k !== m && k > 0 && k < 60) l.push([h, k, `The long hand points at the ${k}, but each number is 5 minutes. ${BY5(m)}`]);
  if (m >= 30) l.push([nx8(h), m, `The short hand is close to the ${nx8(h)} but has not reached it: the hour is ${h}.`]);
  l.push([pv8(h), m, `The short hand has passed the ${h}, not the ${pv8(h)}.`]);
  if (k !== h && h * 5 < 60) l.push([k || 12, h * 5, `The short hand shows the hour and the long hand the minutes: the hands are not swapped.`]);
  if (m !== 30) l.push([h, (m + 30) % 60, `${BY5(m)}`]);
  return l;
}

/** "Which digital clock shows the time on this clock?" (picture answers). */
function clockToDig8(rnd: Rnd, level: Level, h: number, m: number, quarter: boolean): Question {
  const opts: Opt[] = [{ label: tm8(h, m), ok: true, why: HOW8(h, m), pic: dg8(h, m) }, ...misreads8(h, m).map(([a, b, w]) => ({ label: tm8(a, b), ok: false, why: w, pic: dg8(a, b) }))];
  return pickOne(rnd, level, "Which digital clock shows the time on this clock?", uniq8(opts), { pic: ck8(h, m, quarter) });
}
const uniq8 = (l: Opt[]) => l.filter((o, i) => l.findIndex((x) => x.label === o.label) === i);
/** "Which clock matches the digital clock?" (picture answers): the short hand moved too far, not at all, or the hands swapped. */
function digToClock8(rnd: Rnd, level: Level, h: number, m: number, quarter: boolean, q = "Which clock matches the digital clock?", pic: CountPic | undefined = dg8(h, m)): Question {
  const c = (hour: number, minute: number): CountPic => ({ kind: "clock", hour, minute, ...(quarter ? { nums: "quarter" as const } : {}) });
  const opts: Opt[] = [{ label: tm8(h, m), ok: true, why: HOW8(h, m), pic: c(h + m / 60, m) }];
  if (m >= 20) opts.push({ label: `short hand on the ${h}`, ok: false, why: `At ${tm8(h, m)} the short hand has moved past the ${h}, toward the ${nx8(h)}.`, pic: c(h, m) });
  opts.push({ label: tm8(nx8(h), m), ok: false, why: `That clock shows ${tm8(nx8(h), m)}: its short hand has passed the ${nx8(h)}.`, pic: c(nx8(h) + m / 60, m) });
  if (m / 5 !== h) opts.push({ label: "hands swapped", ok: false, why: `There the short hand points near the ${m / 5} and the long hand at the ${h}: the hands are swapped.`, pic: c(m / 5 + (h * 5) / 60, h * 5) });
  opts.push({ label: tm8(pv8(h), m), ok: false, why: `That clock shows ${tm8(pv8(h), m)}: its short hand has passed the ${pv8(h)}, not the ${h}.`, pic: c(pv8(h) + m / 60, m) });
  opts.push({ label: tm8(h, (m + 30) % 60), ok: false, why: `That clock shows ${tm8(h, (m + 30) % 60)}. ${BY5(m)}`, pic: c(h + ((m + 30) % 60) / 60, (m + 30) % 60) });
  return pickOne(rnd, level, q, uniq8(opts), pic ? { pic } : {});
}
/** "What time does the clock show?" (written h:mm). */
function readClock8(rnd: Rnd, level: Level, h: number, m: number, quarter: boolean, q = "What time does the clock show?"): Question {
  return textQ(level, q, tm8(h, m), shuffled(rnd, misreads8(h, m)).map(([a, b, w]) => [tm8(a, b), w]), `${tm8(h, m)}. ${HOW8(h, m)}`, { pic: ck8(h, m, quarter) });
}
/** "The long hand points to the 7. The short hand is between the 3 and the 4. What time is it?" */
function handsWords8(rnd: Rnd, level: Level, h: number, m: number): Question {
  const k = m / 5;
  return textQ(level, `The long hand points to the ${k}. The short hand is between the ${h} and the ${nx8(h)}. What time is it?`, tm8(h, m), shuffled(rnd, misreads8(h, m)).map(([a, b, w]) => [tm8(a, b), w]), `${tm8(h, m)}. The hour is the number the short hand has passed: ${h}. ${BY5(m)}`);
}
/** "Kai says the clock shows 6:08. What is the right time?" */
function sayClock8(rnd: Rnd, level: Level, h: number, m: number): Question {
  const N = pick(rnd, NAMES), k = m / 5;
  return textQ(level, `${N} says the clock shows ${tm8(h, k)}. What is the right time?`, tm8(h, m), [[tm8(h, k), `That is what ${N} said: the long hand on the ${k} means ${m} minutes, not ${k}. ${BY5(m)}`], ...shuffled(rnd, misreads8(h, m).filter(([a, b]) => !(a === h && b === k))).map(([a, b, w]) => [tm8(a, b), w])],
    `${tm8(h, m)}. ${N} read the ${k} as ${k} minutes. ${BY5(m)}`, { pic: ck8(h, m) });
}
/** Word answers for a time: the right words and the usual slips. `form`: spoken, after, before. */
function words8(h: number, m: number, form: "spoken" | "after" | "before"): [string, [string, string][]] {
  if (form === "spoken") return [spoken8(h, m), [[spoken8(nx8(h), m), `The hour is ${h}, the number before the dots.`], [spoken8(pv8(h), m), `The hour is ${h}, the number before the dots.`], [spoken8(h, m >= 50 ? m - 10 : m + 10), `The minutes are ${m}, the number after the dots.`], ...(m % 10 && Number(String(m).split("").reverse().join("")) < 60 && m > 9 ? [[spoken8(h, Number(String(m).split("").reverse().join(""))), `Read the minutes in order: ${m}.`] as [string, string]] : [])]];
  if (form === "after") return [after8(h, m), [[after8(nx8(h), m), `The hour has not changed yet: it is ${m} minutes after ${h}.`], [`${m} minutes before ${h}`, `Before ${h} would be earlier than ${h} o'clock; it is after.`], [after8(h, 60 - m), `${60 - m} minutes is how long until ${nx8(h)}. ${BY5(m)}`]]];
  return [before8(h, m), [[`${60 - m} minutes before ${h}`, `The next hour is ${nx8(h)}: ${tm8(h, m)} is ${60 - m} minutes before ${nx8(h)}.`], [`${60 - m} minutes after ${nx8(h)}`, `It is not yet ${nx8(h)} o'clock: it is before.`], [`${m} minutes before ${nx8(h)}`, `${m} minutes have passed since ${h}; ${60 - m} are left until ${nx8(h)}.`]]];
}
/** "Which words tell the time on the digital clock?" (or on the clock). */
function timeWords8(rnd: Rnd, level: Level, h: number, m: number, form: "spoken" | "after" | "before", pic: CountPic, on: string): Question {
  const [r, wr] = words8(h, m, form);
  return textQ(level, `Which words tell the time on the ${on}?`, r, shuffled(rnd, wr), `${r}. ${form === "spoken" ? `${tm8(h, m)} is read hour first, then the minutes.` : form === "after" ? `${tm8(h, m)}: ${m} minutes have passed since ${h} o'clock.` : `${tm8(h, m)}: ${60 - m} minutes are left until ${nx8(h)} o'clock.`}`, { pic });
}
/** "Which digital clock shows seven twenty-five?" (picture answers; digital clocks, or clock faces with `face`). */
function wordsToPic8(rnd: Rnd, level: Level, h: number, m: number, form: "spoken" | "after" | "before", face: boolean, quarter = false): Question {
  const say = form === "spoken" ? spoken8(h, m) : form === "after" ? after8(h, m) : before8(h, m);
  const wrongT: [number, number, string][] = form === "before" ? [[nx8(h), 60 - m, `That is ${60 - m} minutes after ${nx8(h)}, not before.`], [h, 60 - m, `That is ${60 - m} minutes after ${h}.`], [nx8(h), m, `That is ${60 - m} minutes before ${nx8(h) === 12 ? 1 : nx8(nx8(h))}.`]]
    : [[nx8(h), m, `The words say the hour is ${h}.`], [h, 60 - m, `That is ${60 - m} minutes after ${h}.`], [pv8(h), m, `The words say the hour is ${h}.`], [h, (m + 10) % 60, `The words say the minutes are ${m}.`]];
  if (!face) return pickOne(rnd, level, `Which digital clock shows ${say}?`, uniq8([{ label: tm8(h, m), ok: true, why: `${tm8(h, m)} is ${say}.`, pic: dg8(h, m) }, ...wrongT.map(([a, b, w]) => ({ label: tm8(a, b), ok: false, why: w, pic: dg8(a, b) }))]));
  return pickOne(rnd, level, `Which clock shows ${say}?`, uniq8([{ label: tm8(h, m), ok: true, why: `${say} is ${tm8(h, m)}. ${HOW8(h, m)}`, pic: ck8(h, m, quarter) }, ...wrongT.map(([a, b, w]) => ({ label: tm8(a, b), ok: false, why: w, pic: ck8(a, b, quarter) }))]));
}
/** "What time is quarter past 6?" / "quarter to 7?" */
function quarterTime8(rnd: Rnd, level: Level): Question {
  const h = int(rnd, 1, 11), m = pick(rnd, [15, 45]), w = qw8(h, m), H = m === 45 ? nx8(h) : h;
  return textQ(level, `What time is ${w}?`, tm8(h, m), [[tm8(h, 25), "A quarter of an hour is 15 minutes, not 25 like the coin."], ...(m === 45 ? [[tm8(H, 45), `Quarter to ${H} is before ${H} o'clock: 15 minutes before ${H} is ${tm8(h, 45)}.`], [tm8(H, 15), `Quarter to is before the hour; quarter past is after.`]] : [[tm8(h, 45), "Quarter past is 15 minutes after the hour; :45 is quarter to."], [tm8(pv8(h), 45), `Quarter past ${h} is after ${h} o'clock.`]])],
    `${tm8(h, m)}. ${m === 15 ? `Quarter past ${h} is 15 minutes after ${h} o'clock.` : `Quarter to ${H} is 15 minutes before ${H} o'clock.`}`, { shuffle: true });
}
/** "Which words tell the time?" for a clock or digital clock at :15 or :45. */
function quarterWords8(rnd: Rnd, level: Level, pic: "clock" | "digital"): Question {
  const h = int(rnd, 1, 11), m = pick(rnd, [15, 45]), r = qw8(h, m);
  const cands = m === 45 ? [[`quarter to ${h}`, `${tm8(h, 45)} is 15 minutes before ${nx8(h)}, not before ${h}.`], [`quarter past ${h}`, ":15 is quarter past; :45 is quarter to."], [`half past ${h}`, "Half past is :30."]] : [[`quarter to ${h}`, ":45 is quarter to; :15 is quarter past."], [`half past ${h}`, "Half past is :30."], [`quarter to ${nx8(h)}`, ":45 is quarter to; :15 is quarter past."], [`${h} o'clock`, "O'clock is :00, with the long hand on the 12."]];
  return textQ(level, `Which words tell the time on the ${pic === "clock" ? "clock" : "digital clock"}?`, r, shuffled(rnd, cands), `${r}. ${m === 15 ? "15 minutes after the hour is quarter past." : `15 minutes before ${nx8(h)} o'clock is quarter to ${nx8(h)}.`}`, { pic: pic === "clock" ? ck8(h, m) : dg8(h, m) });
}
/** "Which clock shows quarter to 3?" (picture answers). */
function quarterClock8(rnd: Rnd, level: Level): Question {
  const H = int(rnd, 2, 12), h = pv8(H), say = `quarter to ${H}`;
  const opts: Opt[] = [{ label: tm8(h, 45), ok: true, why: `${cap(say)} is 15 minutes before ${H}: ${tm8(h, 45)}.`, pic: ck8(h, 45) }, { label: tm8(H, 45), ok: false, why: `That is quarter to ${nx8(H)}.`, pic: ck8(H, 45) }, { label: tm8(H, 15), ok: false, why: `That is quarter past ${H}: after, not before.`, pic: ck8(H, 15) }, { label: tm8(h, 15), ok: false, why: `That is quarter past ${h}.`, pic: ck8(h, 15) }];
  return pickOne(rnd, level, `Which clock shows ${say}?`, opts);
}
/** "It is quarter past 9. What time will it be in half an hour?" */
function quarterLater8(rnd: Rnd, level: Level): Question {
  const h = int(rnd, 1, 10), up = rnd() < 0.6;
  if (up) return textQ(level, `It is quarter past ${h}. What time will it be in half an hour?`, `quarter to ${nx8(h)}`, [[`quarter to ${h}`, `Half an hour after ${tm8(h, 15)} is ${tm8(h, 45)}: 15 minutes before ${nx8(h)}.`], [`half past ${h}`, `That is only 15 minutes later.`], [`quarter past ${nx8(h)}`, `That is a whole hour later.`]],
    `quarter to ${nx8(h)}. ${tm8(h, 15)} and 30 minutes is ${tm8(h, 45)}, 15 minutes before ${nx8(h)}.`);
  return textQ(level, `It is half past ${h}. What time was it a quarter of an hour ago?`, `quarter past ${h}`, [[`quarter to ${h}`, `15 minutes before ${tm8(h, 30)} is ${tm8(h, 15)}, after ${h} o'clock.`], [`quarter to ${nx8(h)}`, "That is 15 minutes later, not earlier."], [`${h} o'clock`, "That is half an hour earlier."]], `quarter past ${h}. ${tm8(h, 30)} take away 15 minutes is ${tm8(h, 15)}.`);
}
/** "Ana says 5:45 is quarter to 5. Is Ana right?" */
function quarterSays8(rnd: Rnd, level: Level): Question {
  const h = int(rnd, 1, 11), N = pick(rnd, NAMES), m = pick(rnd, [15, 45]), ok = rnd() < 0.35, said = ok ? qw8(h, m) : `quarter to ${h}`, yes = `Yes, ${N} is right`, no = (w: string) => `No, it is ${w}`;
  const r = ok ? yes : no(qw8(h, m)), others = [`quarter past ${h}`, `quarter to ${nx8(h)}`, `half past ${h}`, `quarter to ${h}`].filter((w) => w !== qw8(h, m) && w !== said);
  return textQ(level, `${N} says ${tm8(h, m)} is ${said}. Is ${N} right?`, r, [...(ok ? [] : [[yes, `${tm8(h, m)} is ${qw8(h, m)}, not ${said}.`]]), ...others.map((w) => [no(w), `${tm8(h, m)} is ${qw8(h, m)}. ${m === 15 ? "15 minutes after the hour is quarter past." : `It is 15 minutes before ${nx8(h)}.`}`])], `${r}. ${tm8(h, m)} is ${qw8(h, m)}.`);
}
/** End-time answers: the right time and the usual slips (the hour not changed, minutes added to the hour, a slip of 5 or 10). */
function endQ8(rnd: Rnd, level: Level, q: string, h: number, m: number, d: number, how: string, extra: Partial<Question> = {}): Question {
  const [eh, em] = add8(h, m, d), c: [string, string][] = [];
  if (m + (d % 60) >= 60) c.push([tm8(h + Math.floor(d / 60), (m + d) % 60), `Past 60 minutes the hour changes: ${how}`]);
  else c.push([tm8(nx8(eh), em), `The minutes stay under 60, so the hour does not change: ${how}`]);
  if (d >= 60) c.push([tm8(add8(h, m, d % 60)[0], add8(h, m, d % 60)[1]), `Add the hours too: ${how}`]);
  c.push(...shuffled(rnd, [add8(h, m, d + 10), add8(h, m, d - 10), add8(h, m, d + 5), add8(h, m, d - 5)]).map(([a, b]): [string, string] => [tm8(a, b), `Check the minutes again: ${how}`]));
  return textQ(level, q, tm8(eh, em), c.filter(([o]) => !o.startsWith("0:") && !o.startsWith("13:")), `${tm8(eh, em)}. ${how}`, extra);
}
const ACTS8: [string, string][] = [["reading", "reads"], ["painting", "paints"], ["swimming", "swims"], ["piano practice", "practices piano"], ["baking", "bakes"], ["homework", "does homework"]];
/** "Mei starts reading at 3:10. Mei reads for 20 minutes. What time does Mei finish?" (`clock`: the start on a clock face). */
function endTime8(rnd: Rnd, level: Level, h: number, m: number, d: number, clock = false): Question {
  const N = pick(rnd, NAMES), [a, v] = pick(rnd, ACTS8), [eh, em] = add8(h, m, d), how = `${tm8(h, m)} and ${dur8(d)} is ${tm8(eh, em)}.`;
  const q = clock ? `The clock shows when ${N} starts ${a}. ${N} ${v} for ${dur8(d)}. What time does ${N} finish?` : `${N} starts ${a} at ${tm8(h, m)}. ${N} ${v} for ${dur8(d)}. What time does ${N} finish?`;
  return endQ8(rnd, level, q, h, m, d, how, clock ? { pic: ck8(h, m) } : {});
}
/** "Ana starts at 3:50. Ana walks the dog for 25 minutes, then reads for 40 minutes. What time does Ana finish?" */
function endTwo8(rnd: Rnd, level: Level): Question {
  const [h, m] = t5(rnd, 5, 55), d1 = 5 * int(rnd, 3, 8), d2 = 5 * int(rnd, 4, 9), N = pick(rnd, NAMES), [fh, fm] = add8(h, m, d1), [eh, em] = add8(h, m, d1 + d2);
  if (h > 9) return endTwo8(rnd, level);
  const how = `Two steps: ${tm8(h, m)} and ${d1} minutes is ${tm8(fh, fm)}, then ${d2} minutes more is ${tm8(eh, em)}.`;
  const q = textQ(level, `${N} starts at ${tm8(h, m)}. ${N} walks the dog for ${d1} minutes, then reads for ${d2} minutes. What time does ${N} finish?`, tm8(eh, em), [[tm8(fh, fm), `That is only the end of the walk. ${how}`], ...endQ8(rnd, level, "x", h, m, d1 + d2, how).wrong.map((w): [string, string] => [w.option, w.text])], `${tm8(eh, em)}. ${how}`);
  return q;
}
/** Elapsed-time answers: "35 minutes", "1 hour 20 minutes", with the usual slips. */
function lenQ8(rnd: Rnd, level: Level, q: string, d: number, endM: number, how: string, extra: Partial<Question> = {}): Question {
  const c: [string, string][] = endM ? [[dur8(endM), `${endM} is the minutes of the end time. ${how}`]] : [];
  if (d >= 60) c.push([dur8(d + 60), `Count the hours again. ${how}`], [dur8(d - 60 > 0 ? d - 60 : d + 120), `Count the hours again. ${how}`]);
  c.push(...shuffled(rnd, [d + 5, d - 5, d + 10, d - 10].filter((x) => x > 0)).map((x): [string, string] => [dur8(x), `Count the minutes again. ${how}`]));
  return textQ(level, q, dur8(d), c.filter(([o]) => o !== dur8(d)), `${dur8(d)}. ${how}`, extra);
}
/** "Sam starts painting at 4:10 and finishes at 4:45. How long does Sam paint?" */
function howLong8(rnd: Rnd, level: Level, h: number, m: number, d: number, clock = false): Question {
  const N = pick(rnd, NAMES), [a] = pick(rnd, ACTS8), [eh, em] = add8(h, m, d), how = `Count on from ${tm8(h, m)} to ${tm8(eh, em)}: ${steps8(h, m, d)}.`;
  const q = clock ? `The clock shows when ${N} starts ${a}. ${N} finishes at ${tm8(eh, em)}. How long does ${N} spend on ${a}?` : `${N} starts ${a} at ${tm8(h, m)} and finishes at ${tm8(eh, em)}. How long does ${N} spend on ${a}?`;
  return lenQ8(rnd, level, q, d, em, how, clock ? { pic: ck8(h, m) } : {});
}
/** How to count on: whole hours first, then to the next hour, then the minutes. */
function steps8(h: number, m: number, d: number): string {
  const l: string[] = []; let [ch, cm] = [h, m], left = d;
  while (left >= 60) { const [a, b] = add8(ch, cm, 60); l.push(`1 hour to ${tm8(a, b)}`); [ch, cm] = [a, b]; left -= 60; }
  if (left && cm + left > 60 && cm) { const s = 60 - cm, [a, b] = add8(ch, cm, s); l.push(`${s} minutes to ${tm8(a, b)}`); [ch, cm] = [a, b]; left -= s; }
  if (left) { const [a, b] = add8(ch, cm, left); l.push(`${left} minutes to ${tm8(a, b)}`); }
  return l.join(", ");
}
// a.m. and p.m.: times as minutes after midnight
const ap8 = (t: number) => { const h = Math.floor(t / 60) % 12 || 12; return `${tm8(h, t % 60)} ${t % 1440 < 720 ? "a.m." : "p.m."}`; };
const EV8: [string, number, number][] = [["eats breakfast", 390, 510], ["walks to school", 450, 510], ["eats dinner", 1050, 1140], ["goes to bed", 1170, 1260], ["walks home from school", 900, 960], ["watches the sunrise", 330, 400]];
/** "Kai eats breakfast. Which time is it most likely?" */
function event8(rnd: Rnd, level: Level): Question {
  const [ev, lo, hi] = pick(rnd, EV8), t = 5 * int(rnd, lo / 5, hi / 5), N = pick(rnd, NAMES), o = (t + 720) % 1440;
  const far = shuffled(rnd, [60, 120, 180, 240, 780, 840, 1320, 1380].map((x) => x + (t % 60))).filter((x) => Math.abs(x - t) > 150 && Math.abs(x - o) > 60 && place8(x) !== place8(t) && !(ev === "goes to bed" && x >= 1260)).slice(0, 2);
  return textQ(level, `${N} ${ev}. Which time is it most likely?`, ap8(t), [[ap8(o), `Before noon is a.m.; after noon is p.m. ${N} ${ev} ${t < 720 ? "in the morning" : t < 1020 ? "in the afternoon" : "in the evening"}.`], ...far.map((x) => [ap8(x), `${ap8(x)} is ${place8(x)}: not when ${N} ${ev}.`])], `${ap8(t)}. ${N} ${ev} ${t < 720 ? "in the morning: a.m." : t < 1020 ? "in the afternoon: p.m." : "in the evening: p.m."}`);
}
const PART8: [string, number, number][] = [["in the morning", 360, 690], ["in the afternoon", 780, 1000], ["in the evening", 1080, 1250]];
/** Where a time falls: night before 6 a.m. and from 9 p.m., morning to noon, afternoon to 5 p.m., evening to 9 p.m. */
const place8 = (x: number) => (x < 360 || x >= 1260 ? "at night" : x < 720 ? "in the morning" : x < 1020 ? "in the afternoon" : "in the evening");
/** "Which time is in the afternoon?" */
function part8(rnd: Rnd, level: Level): Question {
  const k = int(rnd, 0, 2), [w, lo, hi] = PART8[k], t = 5 * int(rnd, lo / 5, hi / 5);
  const others = [(t + 720) % 1440, ...shuffled(rnd, [...PART8.filter((_, j) => j !== k).map(([, a, b]) => 5 * int(rnd, a / 5, b / 5)), 5 * int(rnd, 12, 60)])].filter((x) => place8(x) !== w);
  return textQ(level, `Which time is ${w}?`, ap8(t), others.map((x) => [ap8(x), `${ap8(x)} is ${place8(x)}.`]), `${ap8(t)}. ${t < 720 ? "The a.m. times are from midnight to noon." : "The p.m. times are from noon to midnight."}`);
}
/** "Which time comes first in the day?" (a p.m. time with a small hour is the trap). */
function first8(rnd: Rnd, level: Level): Question {
  for (;;) {
    const ts = [5 * int(rnd, 84, 140), 5 * int(rnd, 156, 210), 5 * int(rnd, 156, 270), 5 * int(rnd, 72, 140)], r = Math.min(...ts);
    if (new Set(ts.map((t) => t % 720)).size !== 4 || ts.filter((t) => t === r).length !== 1 || !ts.some((t) => t >= 720 && t % 720 < r % 720)) continue;
    return textQ(level, "Which time comes first in the day?", ap8(r), ts.filter((t) => t !== r).map((t) => [ap8(t), `${t >= 720 ? "All p.m. times come after the a.m. times." : `${ap8(r)} is earlier.`} ${ap8(r)} comes first.`]), `${ap8(r)}. The a.m. times come before the p.m. times, and ${ap8(r)} is the earliest a.m. time.`);
  }
}
/** "Which list goes from the earliest to the latest?" */
function order8(rnd: Rnd, level: Level): Question {
  for (;;) {
    const ts = [5 * int(rnd, 72, 140), 5 * int(rnd, 150, 200), 5 * int(rnd, 210, 260)];
    if (ts[1] % 720 >= ts[0] % 720 && rnd() < 0.7) continue;
    const lab = (l: number[]) => l.map(ap8).join(", "), [a, b, c] = ts;
    return textQ(level, "Which list goes from the earliest to the latest?", lab([a, b, c]), [[lab([b, a, c]), `${ap8(b)} is after noon, so it comes after ${ap8(a)}.`], [lab([c, b, a]), "That goes from the latest to the earliest."], [lab([a, c, b]), `${ap8(c)} is later than ${ap8(b)}.`]], `${lab([a, b, c])}. The a.m. times come first, then the p.m. times in order.`);
  }
}
/** "It is 11:40 a.m. What time will it be in 30 minutes?" (past noon) or "What time was it 3 hours before 1:15 p.m.?" */
function noon8(rnd: Rnd, level: Level, back: boolean): Question {
  if (!back) {
    const t = 5 * int(rnd, 135, 143), d = 5 * int(rnd, 3, 11), e = t + d;
    if (e < 725) return noon8(rnd, level, back);
    const how = `${ap8(t)} and ${d} minutes is ${tm8(Math.floor(e / 60) % 12 || 12, e % 60)}; after 12 noon it is p.m.`;
    return textQ(level, `It is ${ap8(t)}. What time will it be in ${d} minutes?`, ap8(e), [[ap8(e - 720), `At noon a.m. changes to p.m. ${how}`], [ap8(e + 60), `Add only ${d} minutes. ${how}`], [ap8(e - 60), `Past 60 minutes the hour changes. ${how}`]], `${ap8(e)}. ${how}`);
  }
  const t = 5 * int(rnd, 156, 191), k = int(rnd, 2, 4), e = t - 60 * k;
  if (e >= 720) return noon8(rnd, level, back);
  const how = `Count back ${k} hours from ${ap8(t)}: before 12 noon it is a.m.`;
  return textQ(level, `What time was it ${k} hours before ${ap8(t)}?`, ap8(e), [[ap8(e + 720), `Before noon the time is a.m., not p.m. ${how}`], [ap8(t + 60 * k), `That is ${k} hours later, not before. ${how}`], [ap8(e + 60), `Count back ${k} hours, not ${k - 1}. ${how}`]], `${ap8(e)}. ${how}`);
}
/** "The art class starts at 9:15 a.m. and ends at 9:50 a.m. How long is it?" */
function lenAP8(rnd: Rnd, level: Level, t: number, d: number): Question {
  const e = t + d, ev = pick(rnd, ["The art class", "The soccer game", "The school trip", "The music lesson", "The book fair", "The bus ride"]), how = `Count on from ${ap8(t)} to ${ap8(e)}${t < 720 && e >= 720 ? " (past 12 noon)" : ""}: ${steps8(Math.floor(t / 60) % 12 || 12, t % 60, d)}.`;
  return lenQ8(rnd, level, `${ev} starts at ${ap8(t)} and ends at ${ap8(e)}. How long is it?`, d, e % 60, how);
}
/** "Mei leaves home at 8:05 a.m. She walks to the park in 20 minutes and plays until 10:00 a.m. How long does she play?" */
function lenTwo8(rnd: Rnd, level: Level): Question {
  const t = 5 * int(rnd, 90, 130), w = 5 * int(rnd, 3, 7), e = t + w + 5 * int(rnd, 14, 30), N = pick(rnd, NAMES), d = e - t - w;
  if (e > 1260 || d % 60 === 0) return lenTwo8(rnd, level);
  const how = `Two steps: ${ap8(t)} and ${w} minutes is ${ap8(t + w)}; then count on to ${ap8(e)}: ${steps8(Math.floor((t + w) / 60) % 12 || 12, (t + w) % 60, d)}.`;
  return textQ(level, `${N} leaves home at ${ap8(t)}. ${N} walks to the park in ${w} minutes and plays there until ${ap8(e)}. How long does ${N} play?`, dur8(d), [[dur8(e - t), `That counts the walk too. ${how}`], ...lenQ8(rnd, level, "x", d, e % 60, how).wrong.map((x): [string, string] => [x.option, x.text])], `${dur8(d)}. ${how}`);
}

const T8 = {
  // 8-1
  coinNames: (rnd: Rnd): Question[] => six((i, level) => [coinDiff8, coinSame8, three8, cmpBy8, riddle8, missing8][i](rnd, level)),
  count1: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return total8(rnd, level, ["h", ...shuffled(rnd, ["q", "d", "n", "p"] as Coin[]).slice(0, 2)], 60, 99, 4, 7, false);
      case 1: return next8(rnd, level);
      case 2: return total8(rnd, level, () => shuffled(rnd, ["h", "q", "d", "n", "p"] as Coin[]).slice(0, 3), 70, 100, 6, 9, true);
      case 3: return dollar8(rnd, level);
      case 4: return total8(rnd, level, ["q", "d", "n", "p", ...(rnd() < 0.5 ? ["h" as Coin] : [])], 75, 100, 8, 11, true);
      default: return slip8(rnd, level);
    }
  }),
  // 8-2
  addSub1: (rnd: Rnd): Question[] => six((i, level) => moneyEqs8(rnd, i, level, fC)),
  word1: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = addP8(rnd, 45, 95, true); return solve8(rnd, level, "spentBefore", a, b); }
      case 1: { const [a, b] = subP8(rnd, 45, 95, true); return solve8(rnd, level, "lessCost", a, b); }
      case 2: return re8(() => { const l = [int(rnd, 21, 45), int(rnd, 15, 35), int(rnd, 12, 25)]; if (total(l) > 99 || l.some((x) => x % 10 === 0)) return undefined; return solve8(rnd, level, "three", l[0], l[1], l[2]); });
      case 3: { const [a, b] = subP8(rnd, 55, 99, true); return solve8(rnd, level, "gift", a - b, a); }
      case 4: return re8(() => { const x = int(rnd, 70, 99), y = int(rnd, 21, 39), z = int(rnd, 12, x - y - 8); if (y % 10 === 0 || z % 10 === 0) return undefined; return solve8(rnd, level, "twoBuys", x, y, z); });
      default: return re8(() => { const x = int(rnd, 21, 39), y = int(rnd, 11, 25); if (2 * x + y > 99 || x % 10 === 0 || y % 10 === 0) return undefined; return solve8(rnd, level, "moreBoth", x, y); });
    }
  }),
  exchange1: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return tradeFor8(rnd, level, "n", ["q", "d"], 35, 50);
      case 1: return tradeSome8(rnd, level, false);
      case 2: return tradeSome8(rnd, level, true);
      case 3: return tradeFor8(rnd, level, "d", pick(rnd, [["q", "n"], ["h", "n"], ["q", "d", "n"]] as Coin[][]), 40, 100);
      case 4: return fewTrade8(rnd, level);
      default: return tradeFor8(rnd, level, "q", ["d", "n"], 50, 100);
    }
  }),
  change1: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return change8(rnd, level, pick(rnd, [{ q: 2 }, { h: 1 }] as Grp[]), 31, 47, false);
      case 1: return change8(rnd, level, pick(rnd, [{ q: 2 }, { q: 3 }] as Grp[]), 26, 68, true);
      case 2: return change8(rnd, level, { u: 1 }, 35, 88, false);
      case 3: return fewChange8(rnd, level);
      case 4: return change2_8(rnd, level);
      default: return clerk8(rnd, level);
    }
  }),
  // 8-3 and 8-4
  bills: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return billTotal8(rnd, level, [10, 5, 1], 20, 60, 7, false);
      case 1: return billWords8(rnd, level);
      case 2: return billTotal8(rnd, level, [20, 10, 5, 1], 45, 99, 8, true);
      case 3: return billNext8(rnd, level);
      case 4: return billTo100(rnd, level);
      default: return re8(() => { const v = int(rnd, 36, 99); return v % 10 === 0 ? undefined : fewBills8(rnd, level, v, `Which bills make ${dl(v)} with the fewest bills?`, ""); });
    }
  }),
  changeB: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return billChange8(rnd, level, [20], 11, 17);
      case 1: return billChange8(rnd, level, [50], 21, 45);
      case 2: return billChange8(rnd, level, [100], 35, 86);
      case 3: return billChange8(rnd, level, [50, 20], 52, 66);
      case 4: return billChange2_8(rnd, level);
      default: return re8(() => { const p = pick(rnd, [50, 100]), c = int(rnd, p - 39, p - 11), N = pick(rnd, NAMES); return c % 10 === 0 ? undefined : fewBills8(rnd, level, p - c, `A puzzle costs ${dl(c)}. ${N} pays with a ${dl(p)} bill. The change comes in the fewest bills. Which bills does ${N} get?`, `The change is ${dl(p)} ${M} ${dl(c)} = ${dl(p - c)}. `); });
    }
  }),
  addSubD: (rnd: Rnd): Question[] => six((i, level) => moneyEqs8(rnd, i, level, fD)),
  wordD: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = subP8(rnd, 55, 99, true); return solve8(rnd, level, "bike", a, b); }
      case 1: { const [a, b] = addP8(rnd, 55, 99, true); return solve8(rnd, level, "save", a, b); }
      case 2: { const [a, b] = addP8(rnd, 60, 99, true); return solve8(rnd, level, "shoes", a, b); }
      case 3: { const [a, b] = subP8(rnd, 60, 99, true); return solve8(rnd, level, "shirt", a, b); }
      case 4: return re8(() => { const x = int(rnd, 75, 100), y = int(rnd, 21, 39), z = int(rnd, 12, x - y - 8); if (y % 10 === 0 || z % 10 === 0) return undefined; return solve8(rnd, level, "lampRug", x, y, z); });
      default: return re8(() => { const z = int(rnd, 75, 99), x = int(rnd, 21, 39), y = int(rnd, 12, z - x - 8); if (x % 10 === 0 || y % 10 === 0) return undefined; return solve8(rnd, level, "tent", x, y, z); });
    }
  }),
  // 8-5
  exchange2: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return billCount8(rnd, level);
      case 1: return billTrade8(rnd, level);
      case 2: return billSome8(rnd, level);
      case 3: return coinsDollars8(rnd, level);
      case 4: { const [x, k] = pick(rnd, [[10, int(rnd, 6, 9)], [5, int(rnd, 9, 19)], [20, 4]] as [number, number][]), N = pick(rnd, NAMES), v = x * k; return fewBills8(rnd, level, v, `${N} trades ${k} ${dl(x)} bills for the fewest bills possible. Which bills does ${N} get?`, `${k} ${dl(x)} bills make ${dl(v)}. `); }
      default: return billBreak8(rnd, level);
    }
  }),
  equal1: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return sameGroup8(rnd, level, false);
      case 1: return blank8(rnd, level);
      case 2: return sameGroup8(rnd, level, true);
      case 3: return sameAmt8(rnd, level);
      case 4: return notWorth8(rnd, level);
      default: return pairSame8(rnd, level);
    }
  }),
  enough1: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return enoughTwo8(rnd, level, false);
      case 1: return enoughTwo8(rnd, level, true);
      case 2: return howMany8(rnd, level);
      case 3: return twoBuy8(rnd, level);
      case 4: return thenEnough8(rnd, level);
      default: return found8(rnd, level);
    }
  }),
  // 8-6
  matchAD: (rnd: Rnd): Question[] => six((i, level) => {
    const [h, m] = t5(rnd, i < 2 ? 5 : 35, i < 2 ? 25 : 55);
    switch (i) {
      case 0: return clockToDig8(rnd, level, h, m, false);
      case 1: return digToClock8(rnd, level, h, m, false);
      case 2: return clockToDig8(rnd, level, h, m, false);
      case 3: return digToClock8(rnd, level, h, m, false);
      case 4: return clockToDig8(rnd, level, ...t5(rnd, 5, 55), true);
      default: return digToClock8(rnd, level, ...t5(rnd, 5, 55), true);
    }
  }),
  readWrite: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return readClock8(rnd, level, ...t5(rnd, 5, 25), false);
      case 1: return readClock8(rnd, level, ...t5(rnd, 35, 55), false);
      case 2: return handsWords8(rnd, level, ...t5(rnd, 5, 55));
      case 3: return readClock8(rnd, level, ...t5(rnd, 5, 55), true);
      case 4: return re8(() => { const [h, m] = t5(rnd, 5, 55); return m % 15 === 0 ? undefined : readClock8(rnd, level, h, m, true); });
      default: { const [h, m] = t5(rnd, 10, 55); return sayClock8(rnd, level, h, m); }
    }
  }),
  matchDW: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [h, m] = t5(rnd, 5, 55); return timeWords8(rnd, level, h, m, "spoken", dg8(h, m), "digital clock"); }
      case 1: return wordsToPic8(rnd, level, ...t5(rnd, 5, 55), "spoken", false);
      case 2: { const [h, m] = t5(rnd, 5, 25); return timeWords8(rnd, level, h, m, "after", dg8(h, m), "digital clock"); }
      case 3: return wordsToPic8(rnd, level, ...t5(rnd, 5, 25), "after", false);
      case 4: return wordsToPic8(rnd, level, ...t5(rnd, 35, 55), "before", false);
      default: { const [h, m] = t5(rnd, 35, 55); return timeWords8(rnd, level, h, m, "before", dg8(h, m), "digital clock"); }
    }
  }),
  matchCW: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [h, m] = t5(rnd, 5, 25); return timeWords8(rnd, level, h, m, "after", ck8(h, m), "clock"); }
      case 1: return wordsToPic8(rnd, level, ...t5(rnd, 5, 25), "after", true);
      case 2: { const [h, m] = t5(rnd, 35, 55); return timeWords8(rnd, level, h, m, "before", ck8(h, m), "clock"); }
      case 3: return wordsToPic8(rnd, level, ...t5(rnd, 35, 55), "before", true);
      case 4: return re8(() => { const [h, m] = t5(rnd, 5, 55), f = m < 30 ? "after" : "before"; return m === 30 ? undefined : timeWords8(rnd, level, h, m, f, ck8(h, m, true), "clock"); });
      default: return re8(() => { const [h, m] = t5(rnd, 5, 55); return m === 30 ? undefined : wordsToPic8(rnd, level, h, m, m < 30 ? "after" : "before", true, true); });
    }
  }),
  // 8-7
  quarters: (rnd: Rnd): Question[] => six((i, level) => [quarterTime8, (r: Rnd, l: Level) => quarterWords8(r, l, "clock"), quarterClock8, (r: Rnd, l: Level) => quarterWords8(r, l, "digital"), quarterLater8, quarterSays8][i](rnd, level)),
  endTime: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [h, m] = t5(rnd, 5, 30); return endTime8(rnd, level, Math.min(h, 9), m, 5 * int(rnd, 2, Math.min(5, (55 - m) / 5))); }
      case 1: { const [h, m] = t5(rnd, 5, 55); return endTime8(rnd, level, Math.min(h, 8), m, 60 * int(rnd, 1, 3)); }
      case 2: { const [h, m] = t5(rnd, 35, 55); return endTime8(rnd, level, Math.min(h, 9), m, 5 * int(rnd, Math.max(3, (65 - m) / 5), 9)); }
      case 3: { const [h, m] = t5(rnd, 20, 50); return endTime8(rnd, level, Math.min(h, 9), m, 5 * int(rnd, 3, 9), true); }
      case 4: { const [h, m] = t5(rnd, 5, 55); return endTime8(rnd, level, Math.min(h, 8), m, 60 + 5 * int(rnd, 3, 10)); }
      default: return endTwo8(rnd, level);
    }
  }),
  endOrLen: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [h, m] = t5(rnd, 5, 30); return howLong8(rnd, level, Math.min(h, 9), m, 5 * int(rnd, 3, Math.min(9, (55 - m) / 5))); }
      case 1: { const [h, m] = t5(rnd, 5, 30); return endTime8(rnd, level, Math.min(h, 9), m, 5 * int(rnd, 3, Math.min(9, (55 - m) / 5))); }
      case 2: { const [h, m] = t5(rnd, 30, 55); return howLong8(rnd, level, Math.min(h, 9), m, 5 * int(rnd, Math.max(2, (65 - m) / 5), 11)); }
      case 3: { const [h, m] = t5(rnd, 35, 55); return endTime8(rnd, level, Math.min(h, 9), m, 5 * int(rnd, Math.max(3, (65 - m) / 5), 11), true); }
      case 4: { const [h, m] = t5(rnd, 5, 55); return howLong8(rnd, level, Math.min(h, 8), m, 60 * int(rnd, 1, 2) + 5 * int(rnd, 2, 11)); }
      default: { const [h, m] = t5(rnd, 10, 50); return howLong8(rnd, level, Math.min(h, 8), m, 60 + 5 * int(rnd, 2, 11), true); }
    }
  }),
  // 8-8
  ampm: (rnd: Rnd): Question[] => six((i, level) => [event8, part8, first8, order8, (r: Rnd, l: Level) => noon8(r, l, false), (r: Rnd, l: Level) => noon8(r, l, true)][i](rnd, level)),
  lenAP: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return re8(() => { const t = 5 * int(rnd, 97, 130), d = 5 * int(rnd, 3, 9); return (t % 60) + d >= 60 ? undefined : lenAP8(rnd, level, t, d); });
      case 1: return lenAP8(rnd, level, 5 * int(rnd, 156, 190), 60 * int(rnd, 2, 4));
      case 2: return re8(() => { const t = 5 * int(rnd, 90, 135), d = 5 * int(rnd, 4, 11); return (t % 60) + d < 65 ? undefined : lenAP8(rnd, level, t, d); });
      case 3: return lenAP8(rnd, level, 5 * int(rnd, 156, 200), 60 * int(rnd, 1, 2) + 5 * int(rnd, 2, 11));
      case 4: return re8(() => { const t = 5 * int(rnd, 114, 140), d = 5 * int(rnd, 20, 50); return t + d < 735 ? undefined : lenAP8(rnd, level, t, d); });
      default: return lenTwo8(rnd, level);
    }
  }),
};

/** Tidy texts: one dot after a.m./p.m., "1 dime makes", a new sentence after a colon. */
const tidy8s = (t: string) => t.replace(/([ap])\.m\.\./g, "$1.m.").replace(/(?<!and |, )\b1 (penny|nickel|dime|quarter|half dollar|dollar coin|\$\d+ bill) make\b/g, "1 $1 makes").replace(/: Two steps/g, ". Two steps").replace(/\b([Aa]) (?=eraser)/g, "$1n ");
const tidy8 = (q: Question): Question => ({ ...q, question: tidy8s(q.question), right: tidy8s(q.right), wrong: q.wrong.map((w) => ({ ...w, text: tidy8s(w.text) })) });
for (const k of Object.keys(T8) as (keyof typeof T8)[]) { const f = T8[k]; T8[k] = (rnd: Rnd) => f(rnd).map(tidy8); }

// ==== Topic 9: Numbers to 1,000. Grade 1 Topic 16 already counts by hundreds (from hundreds and from any number), counts
// flats, finds the hundreds and the tens in a number of whole tens, reads and picks blocks (1 rod or 1 flat added), names
// the hundreds, tens and ones of a number, finds the digit in a place and its value, writes expanded form (and one part
// missing) and number words to 1,000. Topic 9 goes further (Common Core 2.NBT.A.1, 2.NBT.A.2, 2.NBT.A.3, 2.NBT.A.4):
// trading hundreds, tens and ones both ways and with two or three units, counting on by tens and hundreds across a
// hundred and how many tens were counted, blocks with zeros, with more than 9 rods, added to or made with fewer flats,
// digits from clues and digit cards, values compared, non-standard expanded forms, words with mistakes to fix and zeros
// to count, regrouping (ways and not ways to make a number), counting on across tens, hundreds and to 1,000, number
// lines counting by 5, 10 and 100 (the step to find), counting back by fives, tens and hundreds, skip-count rules,
// comparisons with >, < and =, a missing digit, ordering lists and the number between, and skip-counting stories ====
const h9 = (n: number) => Math.floor(n / 100), t9 = (n: number) => Math.floor(n / 10) % 10, o9 = (n: number) => n % 10;
const pl9 = (k: number, one: string, many: string) => `${k} ${k === 1 ? one : many}`;
const H9 = (k: number) => pl9(k, "hundred", "hundreds"), Tn9 = (k: number) => pl9(k, "ten", "tens"), On9 = (k: number) => pl9(k, "one", "ones");
const hto9 = (h: number, t: number, o: number) => `${H9(h)}, ${Tn9(t)} and ${On9(o)}`;
const fl9 = (h: number, t: number, o: number) => `${pl9(h, "flat", "flats")}, ${pl9(t, "rod", "rods")} and ${pl9(o, "cube", "cubes")}`;
const PLACE9 = ["hundreds", "tens", "ones"], PV9 = [100, 10, 1];
/** Number words to 1,000: "four hundred six", "one thousand". */
const name9 = (n: number) => (n === 1000 ? "one thousand" : n < 100 ? W(n) : `${WORD[h9(n)]} hundred${n % 100 ? ` ${W(n % 100)}` : ""}`);
/** Expanded form: "500 + 60 + 2" (no part for a 0 digit). */
const exp9 = (n: number) => [100 * h9(n), 10 * t9(n), o9(n)].filter((x) => x).join(" + ");
const blocks9 = (h: number, t: number, o: number, tall = false): CountPic => ({ kind: "place", h, t, o, ...(tall ? { tall } : {}) });
const re9 = <T>(f: () => T | undefined): T => { for (;;) { const x = f(); if (x !== undefined) return x; } };
/** A number question (answers shuffled): the right number and the first 3 usable mistakes. */
const nq9 = (level: Level, question: string, n: number, cands: [number, string][], right: string, extra: Partial<Question> = {}, hi = 1000) =>
  numQ(level, question, n, [...cands, ...[n + 1, n - 1, n + 2, n - 2, n + 3].map((x): [number, string] => [x, `Check each step again. ${right.replace(/^\d+\. /, "")}`])], right, { shuffle: true, ...extra }, hi);
/** A three-digit number from lo to hi with the test `ok`. */
const num9 = (rnd: Rnd, lo: number, hi: number, ok: (n: number) => boolean = () => true) => re9(() => { const n = int(rnd, lo, hi); return ok(n) ? n : undefined; });
const digits9 = (n: number) => String(n).split("").map(Number);
const distinct9 = (n: number) => new Set(String(n)).size === String(n).length;
const an9 = (d: number) => (d === 8 ? "an" : "a");
const seq9 = (a: number, step: number, k: number) => Array.from({ length: k }, (_, i) => a + step * i);

// ---- 9-1: hundreds, tens and ones; counting on by tens and hundreds ----
/** "6 hundreds = ___ tens" */
function hToT9(rnd: Rnd, level: Level): Question {
  const h = int(rnd, 2, 9), r = 10 * h, why = `1 hundred is 10 tens, so ${H9(h)} is ${r} tens.`;
  return nq9(level, `${H9(h)} = ___ tens`, r, [[h, `${h} is the number of hundreds. ${why}`], [100 * h, `${100 * h} is how many ones. ${why}`], ...shuffled(rnd, [r + 10, r - 10]).map((x): [number, string] => [x, `${x} tens make ${10 * x}, not ${100 * h}. ${why}`])], `${r}. ${why}`);
}
/** "60 tens = ___ hundreds" */
function tToH9(rnd: Rnd, level: Level): Question {
  const h = int(rnd, 2, 9), k = 10 * h, why = `10 tens make 1 hundred, so ${k} tens make ${H9(h)}.`;
  return nq9(level, `${k} tens = ___ hundreds`, h, [[k, `${k} is the number of tens. ${why}`], [100 * h, `${100 * h} is the number in ones. ${why}`], ...shuffled(rnd, [h + 1, h - 1]).map((x): [number, string] => [x, `${H9(x)} is ${10 * x} tens, not ${k}. ${why}`])], `${h}. ${why}`);
}
/** "4 hundreds and 3 tens = ___ tens" */
function htToT9(rnd: Rnd, level: Level): Question {
  const h = int(rnd, 2, 9), t = re9(() => { const x = int(rnd, 1, 9); return x !== h ? x : undefined; }), r = 10 * h + t, why = `${H9(h)} is ${10 * h} tens, and ${Tn9(t)} more make ${r} tens.`;
  return nq9(level, `${H9(h)} and ${Tn9(t)} = ___ tens`, r, [[h + t, `That adds the two numbers. ${why}`], [100 * h + 10 * t, `${100 * h + 10 * t} is the number in ones. ${why}`], [10 * t + h, `That swaps the hundreds and the tens. ${why}`], [10 * h, `The ${Tn9(t)} are left out. ${why}`]], `${r}. ${why}`);
}
/** "560 ones = ___ tens" */
function oToT9(rnd: Rnd, level: Level): Question {
  const k = num9(rnd, 21, 99, (x) => x % 10 !== 0), n = 10 * k, why = `10 ones make 1 ten: ${n} is ${H9(h9(n))} and ${Tn9(t9(n))}, and ${H9(h9(n))} is ${10 * h9(n)} tens, so ${k} tens.`;
  return nq9(level, `${n} ones = ___ tens`, k, [[h9(n), `${h9(n)} is the number of hundreds, not of tens. ${why}`], [t9(n), `${t9(n)} is only the tens digit. ${why}`], [n, `${n} is the number of ones again. ${why}`], [k + 10, `${k + 10} tens make ${n + 100}. ${why}`]], `${k}. ${why}`);
}
/** "Which is the same as 47 tens?" */
function sameTens9(rnd: Rnd, level: Level): Question {
  const k = num9(rnd, 21, 99, (x) => x % 10 !== 0 && t9(x) !== o9(x)), h = t9(k), t = o9(k), right = `${H9(h)} and ${Tn9(t)}`, why = `10 tens make 1 hundred: ${k} tens is ${right}, ${10 * k}.`;
  return textQ(level, `Which is the same as ${k} tens?`, right, shuffled(rnd, [[`${H9(t)} and ${Tn9(h)}`, `That swaps the hundreds and the tens: it is ${100 * t + 10 * h}. ${why}`], [`${Tn9(h)} and ${On9(t)}`, `That is only ${k} ones. ${why}`], [`${H9(h)} and ${On9(t)}`, `That is ${100 * h + t}: the ${t} must stay tens. ${why}`], [`${H9(k)}`, `${k} hundreds is much more. ${why}`]]), `${right}. ${why}`);
}
/** "3 hundreds, 2 tens and 40 ones = ___ tens" (or 3 hundreds and 40 ones). */
function mixToT9(rnd: Rnd, level: Level, three: boolean): Question {
  const h = int(rnd, 2, 8), t = three ? int(rnd, 1, 5) : 0, m = 10 * int(rnd, 2, 9), r = 10 * h + t + m / 10, n = 10 * r;
  const said = three ? `${H9(h)}, ${Tn9(t)} and ${m} ones` : `${H9(h)} and ${m} ones`, why = `${H9(h)} is ${10 * h} tens${three ? `, ${Tn9(t)} more` : ""}, and ${m} ones are ${m / 10} tens: ${r} tens.`;
  return nq9(level, `${said} = ___ tens`, r, [[10 * h + t + m, `The ${m} ones are ${m / 10} tens, not ${m} tens. ${why}`], [h + t + m / 10, `That adds the digits. ${why}`], [n, `${n} is the number in ones. ${why}`], [r - m / 10, `The ${m} ones are left out. ${why}`]], `${r}. ${why}`);
}
/** "Start at 426. Count forward 3 tens, then 2 hundreds. Where do you stop?" (`cross`: the tens pass a hundred). */
function countOnTH9(rnd: Rnd, level: Level, cross: boolean): Question {
  return re9(() => {
    const a = int(rnd, 210, 690), k = int(rnd, 2, 5), j = int(rnd, 1, 3), r = a + 10 * k + 100 * j;
    if (a % 10 === 0 || r > 999 || (t9(a) + k > 9) !== cross || k === j) return undefined;
    const mid = a + 10 * k, why = `By tens: ${seq9(a + 10, 10, k).join(", ")}. Then by hundreds: ${seq9(mid + 100, 100, j).join(", ")}.`;
    const c: [number, string][] = cross ? [[r - 100, `After 9 tens the hundreds digit goes up too. ${why}`], [mid, `That stops after the tens. ${why}`], [a + 100 * j, `The ${Tn9(k)} are left out. ${why}`]]
      : [[a + k + j, `Each ten is 10 and each hundred is 100, not 1. ${why}`], [mid, `That stops after the tens. ${why}`], [a + 100 * k + 10 * j, `That swaps the tens and the hundreds. ${why}`], [a + 100 * j, `The ${Tn9(k)} are left out. ${why}`]];
    return nq9(level, `Start at ${a}. Count forward ${Tn9(k)}, then ${H9(j)}. Where do you stop?`, r, c, `${r}. ${why}`);
  });
}
/** "Start at 285. Count forward by tens to 345. How many tens do you count?" */
function howManyT9(rnd: Rnd, level: Level): Question {
  return re9(() => {
    const k = int(rnd, 4, 9), a = int(rnd, 211, 890), b = a + 10 * k;
    if (a % 10 === 0 || h9(b) === h9(a) || b > 999) return undefined;
    const why = `Count the jumps of 10: ${seq9(a + 10, 10, k).join(", ")}. That is ${k} tens.`;
    return nq9(level, `Start at ${a}. Count forward by tens to ${b}. How many tens do you count?`, k, [[10 * k, `${10 * k} is how much more ${b} is. ${why}`], [k + 1, `Do not count ${a}: it is where you start. ${why}`], [k - 1, `Count every jump. ${why}`], [k + 10, `${b} is not ${k + 10} tens more. ${why}`]], `${k}. ${why}`);
  });
}
// ---- 9-2: models and digits ----
/** "Which number do these blocks show?" (a 0 rods or 0 cubes). */
function blocksZero9(rnd: Rnd, level: Level): Question {
  const h = int(rnd, 6, 9), zt = rnd() < 0.5, t = zt ? 0 : int(rnd, 1, 9), o = zt ? int(rnd, 1, 9) : 0, n = 100 * h + 10 * t + o, d = zt ? o : t;
  const why = `${cap(fl9(h, t, o))}: ${hto9(h, t, o)} is ${n}.`;
  return nq9(level, "Which number do these blocks show?", n, [[10 * h + d, `The 0 ${zt ? "tens" : "ones"} must be written. ${why}`], [zt ? 100 * h + 10 * o : 100 * h + t, `That puts the ${d} in the wrong place. ${why}`], [Number(`${100 * h}${d}`), `${100 * h} and ${zt ? o : 10 * t} are not written side by side. ${why}`], [h + d, `That counts each block as 1. ${why}`]], `${n}. ${why}`, { pic: blocks9(h, t, o) }, 9999);
}
/** "Which blocks make 507?" (a 0 in the number). */
function blocksPick9(rnd: Rnd, level: Level): Question {
  const h = int(rnd, 2, 5), zt = rnd() < 0.5, t = zt ? 0 : int(rnd, 1, 5), o = zt ? int(rnd, 1, 5) : 0, n = 100 * h + 10 * t + o;
  const lab = (x: number, y: number, z: number) => fl9(x, y, z), opts: Opt[] = [{ label: lab(h, t, o), pic: blocks9(h, t, o, true), ok: true, why: `${cap(hto9(h, t, o))}: ${n}.` }];
  for (const [x, y, z] of shuffled(rnd, [[h, o, t], [h, t + 1, o], [h + 1, t, o], [h - 1, t, o], [h, t, o + 1], [t || o, 0, h]] as [number, number, number][])) {
    if (opts.length === 5) break;
    if (x < 1 || x > 6 || y > 9 || z > 9 || 100 * x + 10 * y + z === n || opts.some((p) => p.label === lab(x, y, z))) continue;
    opts.push({ label: lab(x, y, z), pic: blocks9(x, y, z, true), ok: false, why: `These blocks show ${100 * x + 10 * y + z}, not ${n}.` });
  }
  return pickOne(rnd, level, `Which blocks make ${n}?`, opts);
}
/** "Add 2 flats, 1 rod and 3 cubes to these blocks. Which number do they show now?" */
function blocksAdd9(rnd: Rnd, level: Level): Question {
  return re9(() => {
    const h = int(rnd, 2, 4), t = int(rnd, 1, 5), o = int(rnd, 1, 5), a = int(rnd, 1, 3), b = int(rnd, 1, 3), c = int(rnd, 1, 3), n = 100 * h + 10 * t + o, add = 100 * a + 10 * b + c, r = n + add;
    if (b === c || h + a > 9) return undefined;
    const why = `The blocks show ${n}. ${cap(fl9(a, b, c))} are ${add} more: ${r}.`;
    return nq9(level, `Add ${fl9(a, b, c)} to these blocks. Which number do they show now?`, r, [[n + a + b + c, `Each flat is 100 and each rod is 10, not 1. ${why}`], [n + 100 * a + 10 * c + b, `That mixes up the rods and the cubes. ${why}`], [n, `${n} is before you add. ${why}`], [n + 100 * a, `Add the rods and the cubes too. ${why}`]], `${r}. ${why}`, { pic: blocks9(h, t, o) });
  });
}
/** "How many more rods do the blocks need to show 500?" */
function rodsToNext9(rnd: Rnd, level: Level): Question {
  const h = int(rnd, 2, 8), t = int(rnd, 2, 8), n = 100 * h + 10 * t, goal = 100 * (h + 1), r = 10 - t, why = `The blocks show ${n}. Count on by tens to ${goal}: ${seq9(n + 10, 10, r).join(", ")}. That is ${pl9(r, "rod", "rods")}.`;
  return nq9(level, `How many more rods do the blocks need to show ${goal}?`, r, [[goal - n, `${goal - n} is how many ones are missing. Each rod is 10. ${why}`], [t, `${t} is how many rods there are now. ${why}`], [r + 1, `Count again. ${why}`], [r - 1, `Count again. ${why}`]], `${r}. ${why}`, { pic: blocks9(h, t, 0) });
}
/** "Ana shows 365 with only 2 flats and 5 cubes. How many rods does Ana need?" */
function fewerFlats9(rnd: Rnd, level: Level): Question {
  const N = pick(rnd, NAMES), h = int(rnd, 2, 9), t = int(rnd, 1, 9), o = int(rnd, 1, 9), n = 100 * h + 10 * t + o, r = 10 + t;
  const why = `${n} is ${hto9(h, t, o)}. With 1 flat fewer, the missing 100 is 10 more rods: ${t} + 10 = ${r} rods.`;
  return nq9(level, `${N} shows ${n} with only ${pl9(h - 1, "flat", "flats")} and ${pl9(o, "cube", "cubes")}. How many rods does ${N} need?`, r, [[t, `That uses the rods of ${n}, but 1 flat is missing. ${why}`], [t + 1, `1 flat is 10 rods, not 1 rod. ${why}`], [t + 20, `Only 1 flat is missing, so only 10 more rods. ${why}`], [t + 100, `1 flat is 10 rods, not 100. ${why}`]], `${r}. ${why}`);
}
/** "Count the blocks. Which number do they show?" (more than 9 rods). */
function blocksMany9(rnd: Rnd, level: Level): Question {
  const h = int(rnd, 1, 3), t = int(rnd, 11, 13), o = int(rnd, 1, 8), n = 100 * h + 10 * t + o, why = `10 of the ${t} rods make another hundred: ${hto9(h, t, o)} is ${hto9(h + 1, t - 10, o)}, ${n}.`;
  return nq9(level, "Count the blocks. Which number do they show?", n, [[Number(`${h}${t}${o}`), `${H9(h)}, ${t} tens and ${On9(o)} are not written side by side. ${why}`], [n - 100, `Do not drop the ten rods. ${why}`], [h + t + o, `That counts each block as 1. ${why}`], [n + 100, `Count the flats again. ${why}`]], `${n}. ${why}`, { pic: blocks9(h, t, o, true) }, 9999);
}
/** "In 404, which digit is in the tens place?" (a repeated digit or a 0). */
function digitIn9(rnd: Rnd, level: Level): Question {
  const n = num9(rnd, 200, 999, (x) => !distinct9(x) || String(x).includes("0")), ds = digits9(n), i = int(rnd, 0, 2), d = ds[i], why = `Read ${n} from the left: ${H9(ds[0])}, ${Tn9(ds[1])}, ${On9(ds[2])}. The ${PLACE9[i]} digit is ${d}.`;
  const c: [number, string][] = [0, 1, 2].filter((j) => ds[j] !== d).map((j) => [ds[j], `The ${ds[j]} is in the ${PLACE9[j]} place. ${why}`]);
  if (d && i < 2) c.push([d * PV9[i], `${d * PV9[i]} is the value of the digit. ${why}`]);
  return nq9(level, `In ${n}, which digit is in the ${PLACE9[i]} place?`, d, [...c, ...[(d + 1) % 10, (d + 9) % 10, (d + 2) % 10].map((x): [number, string] => [x, `There is no ${x} in that place. ${why}`])], `${d}. ${why}`, {}, 999);
}
/** "Kai writes a number with 0 in the tens place, 4 in the ones place and 7 in the hundreds place. Which number is it?" */
function digitsSaid9(rnd: Rnd, level: Level): Question {
  return re9(() => {
    const N = pick(rnd, NAMES), h = int(rnd, 2, 9), zt = rnd() < 0.5, t = zt ? 0 : int(rnd, 1, 9), o = zt ? int(rnd, 1, 9) : 0, n = 100 * h + 10 * t + o, d = [h, t, o];
    const ord = shuffled(rnd, [0, 1, 2]);
    if (ord[0] === 0 || d[ord[0]] === 0) return undefined;
    const said = ord.map((j) => `${d[j]} in the ${PLACE9[j]} place`), inOrder = Number(ord.map((j) => d[j]).join("")), why = `The hundreds digit comes first, then the tens, then the ones: ${n}.`;
    return nq9(level, `${N} writes a number with ${said[0]}, ${said[1]} and ${said[2]}. Which number is it?`, n, [[inOrder, `That writes the digits in the order they are said. ${why}`], [10 * h + (t || o), `The 0 must be written. ${why}`], [100 * h + 10 * o + t, `That swaps the tens and the ones. ${why}`], [n + 100, `Look at the hundreds digit again. ${why}`]], `${n}. ${why}`);
  });
}
/** "Which number has a 4 in the tens place and a 7 in the hundreds place?" */
function twoClues9(rnd: Rnd, level: Level): Question {
  const [a, b, x] = shuffled(rnd, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3), [pa, pb] = shuffled(rnd, [0, 1, 2]).slice(0, 2), px = 3 - pa - pb;
  const mk = (ia: number, ib: number) => { const d = [0, 0, 0]; d[ia] = a; d[ib] = b; d[3 - ia - ib] = x; return Number(d.join("")); };
  const r = mk(pa, pb), why = (v: number) => { const s = String(v); return `In ${v} the ${a} is in the ${PLACE9[s.indexOf(String(a))]} place and the ${b} in the ${PLACE9[s.indexOf(String(b))]} place.`; };
  const others = [[pb, pa], [pa, px], [px, pb], [pb, px], [px, pa]].map(([i, j]) => mk(i, j)).filter((v) => v !== r);
  return textQ(level, `Which number has ${an9(a)} ${a} in the ${PLACE9[pa]} place and ${an9(b)} ${b} in the ${PLACE9[pb]} place?`, String(r), shuffled(rnd, others).map((v) => [String(v), why(v)]), `${r}. ${why(r)}`, { shuffle: true });
}
/** "Change the tens digit of 482 to 7. Which number do you get?" */
function changeDigit9(rnd: Rnd, level: Level): Question {
  const n = num9(rnd, 200, 999, (x) => distinct9(x) && !String(x).includes("0")), ds = digits9(n), d = re9(() => { const x = int(rnd, 1, 9); return ds.includes(x) ? undefined : x; }), i = int(rnd, 0, 2);
  const put = (j: number) => Number(ds.map((v, k) => (k === j ? d : v)).join("")), r = put(i), why = `Only the ${PLACE9[i]} digit changes: ${ds[i]} becomes ${d}, so ${n} becomes ${r}.`;
  return nq9(level, `Change the ${PLACE9[i]} digit of ${n} to ${d}. Which number do you get?`, r, [...[0, 1, 2].filter((j) => j !== i).map((j): [number, string] => [put(j), `That changes the ${PLACE9[j]} digit. ${why}`]), [n, `${n} is the number before the change. ${why}`]], `${r}. ${why}`);
}
/** "I am a 3-digit number. ..." (a riddle of digits). */
function riddle9(rnd: Rnd, level: Level): Question {
  return re9(() => {
    const h = int(rnd, 2, 7), k = int(rnd, 1, 9 - h), kind = int(rnd, 0, 1);
    const [t, o] = kind === 0 ? [h + k, 0] : [0, h + k], n = 100 * h + 10 * t + o;
    if (k === h || h + k === 0) return undefined;
    const said = kind === 0 ? `My tens digit is ${k} more than my hundreds digit. My ones digit is 0.` : `My tens digit is 0. My ones digit is ${k} more than my hundreds digit.`;
    const why = `The hundreds digit is ${h}, the ${kind === 0 ? "tens" : "ones"} digit is ${h} + ${k} = ${h + k} and the ${kind === 0 ? "ones" : "tens"} digit is 0: ${n}.`;
    return nq9(level, `I am a 3-digit number. My hundreds digit is ${h}. ${said} What number am I?`, n, [[kind === 0 ? 100 * h + h + k : 100 * h + 10 * (h + k), `That puts the ${h + k} in the wrong place. ${why}`], [kind === 0 ? 100 * h + 10 * k : 100 * h + k, `The digit is ${k} more than ${h}, not ${k}. ${why}`], [Number(`${h}${h + k}`), `A 3-digit number needs its 0. ${why}`], [n + 100, `The hundreds digit is ${h}. ${why}`]], `${n}. ${why}`);
  });
}
/** "Use the cards 3, 8, 1 and 6 to make the greatest 3-digit number. Which digit is in the ones place?" */
function cards9(rnd: Rnd, level: Level): Question {
  const cs = shuffled(rnd, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4), most = rnd() < 0.6, i = int(rnd, 1, 2);
  const use = [...cs].sort((x, y) => (most ? y - x : x - y)).slice(0, 3), n = Number(use.join("")), d = use[i], left = cs.find((x) => !use.includes(x))!;
  const why = `The ${most ? "greatest" : "least"} number puts the ${most ? "biggest" : "smallest"} cards first: ${n}. Its ${PLACE9[i]} digit is ${d}.`;
  return nq9(level, `Use the cards ${cs.slice(0, 3).join(", ")} and ${cs[3]} to make the ${most ? "greatest" : "least"} 3-digit number. Which digit is in the ${PLACE9[i]} place?`, d,
    cs.filter((x) => x !== d).map((x): [number, string] => [x, x === left ? `The ${x} is the card left out. ${why}` : `The ${x} is in the ${PLACE9[use.indexOf(x)]} place. ${why}`]), `${d}. ${why}`, {}, 9);
}
// ---- 9-3: values of digits; to and from a number ----
/** "Which digit in 389 has the greatest value?" */
function greatestDigit9(rnd: Rnd, level: Level): Question {
  const n = num9(rnd, 200, 899, (x) => distinct9(x) && !String(x).includes("0") && Math.max(...digits9(x)) !== h9(x)), [h, t, o] = digits9(n);
  const why = `The ${h} is in the hundreds place: it is worth ${100 * h}. The ${t} is worth ${10 * t} and the ${o} is worth ${o}.`;
  return textQ(level, `Which digit in ${n} has the greatest value?`, `The ${h}`, shuffled(rnd, [[`The ${t}`, `The ${t} is in the tens place: it is worth only ${10 * t}. ${why}`], [`The ${o}`, `The ${o} is in the ones place: it is worth only ${o}. ${why}`], ["All the same", `Each digit is worth its place. ${why}`]]), `The ${h}. ${why}`);
}
/** "40 is the value of which digit in 348?" */
function valueToDigit9(rnd: Rnd, level: Level): Question {
  const n = num9(rnd, 200, 999, (x) => distinct9(x) && !String(x).includes("0")), ds = digits9(n), i = int(rnd, 0, 1), d = ds[i], v = d * PV9[i], why = `The ${d} is in the ${PLACE9[i]} place: ${d} ${PLACE9[i]} is ${v}.`;
  return nq9(level, `${v} is the value of which digit in ${n}?`, d, [...[0, 1, 2].filter((j) => j !== i).map((j): [number, string] => [ds[j], `The ${ds[j]} is worth ${ds[j] * PV9[j]}. ${why}`]), [v, `${v} is the value. The question asks for the digit. ${why}`]], `${d}. ${why}`);
}
/** "What is the total value of the two 5s in 535?" */
function twoSame9(rnd: Rnd, level: Level): Question {
  return re9(() => {
    const d = int(rnd, 2, 8), x = int(rnd, 0, 9), j = int(rnd, 0, 2), ds = [d, d, d];
    ds[j] = x;
    if (x === d || ds[0] === 0) return undefined;
    const n = Number(ds.join("")), at = [0, 1, 2].filter((k) => k !== j), vals = at.map((k) => d * PV9[k]), r = vals[0] + vals[1], why = `One ${d} is worth ${vals[0]} and the other ${vals[1]}: ${vals[0]} + ${vals[1]} = ${r}.`;
    return nq9(level, `What is the total value of the two ${d}s in ${n}?`, r, [[2 * d, `That adds the digits. Each ${d} is worth its place. ${why}`], [11 * d, `That writes the two ${d}s side by side. ${why}`], [r === 110 * d ? 101 * d : 110 * d, `Look at the place of each ${d} again. ${why}`], [vals[0], `That is only the first ${d}. ${why}`]], `${r}. ${why}`);
  });
}
/** "How much more is the 7 in 372 worth than the 7 in 857?" (tens and ones, or `big`: hundreds and tens). */
function moreWorth9(rnd: Rnd, level: Level, big: boolean): Question {
  const d = int(rnd, 2, 9), [ia, ib] = big ? [0, 1] : [1, 2];
  const withAt = (i: number) => num9(rnd, 100, 999, (x) => digits9(x)[i] === d && digits9(x).filter((y) => y === d).length === 1);
  const a = withAt(ia), b = withAt(ib), va = d * PV9[ia], vb = d * PV9[ib], r = va - vb, why = `The ${d} in ${a} is worth ${va}; the ${d} in ${b} is worth ${vb}. ${va} − ${vb} = ${r}.`;
  return nq9(level, `How much more is the ${d} in ${a} worth than the ${d} in ${b}?`, r, [[0, `The digits are the same, but their places are not. ${why}`], [va, `${va} is the value of the first ${d}. Take away the other. ${why}`], [va + vb, `That adds the values. ${why}`], [r + d, `Look at each place again. ${why}`]], `${r}. ${why}`);
}
/** "Which number has a 3 worth 300 and a 6 worth 6?" */
function twoValues9(rnd: Rnd, level: Level): Question {
  const [a, b, x] = shuffled(rnd, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3), [pa, pb] = shuffled(rnd, [0, 1, 2]).slice(0, 2);
  const mk = (ia: number, ib: number) => { const d = [0, 0, 0]; d[ia] = a; d[ib] = b; d[3 - ia - ib] = x; return Number(d.join("")); };
  const r = mk(pa, pb), worth = (v: number, d: number) => d * PV9[String(v).indexOf(String(d))], why = (v: number) => `In ${v} the ${a} is worth ${worth(v, a)} and the ${b} is worth ${worth(v, b)}.`;
  const others = [[pb, pa], [pa, 3 - pa - pb], [3 - pa - pb, pb], [pb, 3 - pa - pb], [3 - pa - pb, pa]].map(([i, j]) => mk(i, j)).filter((v) => v !== r);
  return textQ(level, `Which number has ${an9(a)} ${a} worth ${a * PV9[pa]} and ${an9(b)} ${b} worth ${b * PV9[pb]}?`, String(r), shuffled(rnd, others).map((v) => [String(v), why(v)]), `${r}. ${why(r)}`, { shuffle: true });
}
/** "In 707, how much more is the first 7 worth than the last 7?" */
function firstLast9(rnd: Rnd, level: Level): Question {
  return re9(() => {
    const d = int(rnd, 2, 9), x = int(rnd, 0, 9), j = int(rnd, 1, 2), ds = [d, d, d];
    ds[j] = x;
    if (x === d) return undefined;
    const n = Number(ds.join("")), last = j === 2 ? 1 : 2, va = 100 * d, vb = d * PV9[last], r = va - vb, why = `The first ${d} is in the hundreds place: ${va}. The last ${d} is in the ${PLACE9[last]} place: ${vb}. ${va} − ${vb} = ${r}.`;
    return nq9(level, `In ${n}, how much more is the first ${d} worth than the last ${d}?`, r, [[0, `The digits are the same, but their places are not. ${why}`], [va, `${va} is the value of the first ${d}. Take away the last one. ${why}`], [va + vb, `That adds the values. ${why}`], [last === 2 ? 90 * d : 99 * d, `Look at the place of the last ${d} again. ${why}`]], `${r}. ${why}`);
  });
}
/** "6 ones and 4 hundreds make which number?" (two parts, a 0 between). */
function twoParts9(rnd: Rnd, level: Level): Question {
  const h = int(rnd, 2, 9), zt = rnd() < 0.5, t = zt ? 0 : int(rnd, 1, 9), o = zt ? int(rnd, 1, 9) : 0, n = 100 * h + 10 * t + o, d = zt ? o : t;
  const parts = shuffled(rnd, [H9(h), zt ? On9(o) : Tn9(t)]), why = `${cap(hto9(h, t, o))}: write the 0 to hold the empty place, ${n}.`;
  return nq9(level, `${parts[0]} and ${parts[1]} make which number?`.replace(/^./, (x) => x.toUpperCase()), n, [[10 * h + d, `The 0 must be written. ${why}`], [10 * d + h, `Write the hundreds first. ${why}`], [Number(`${100 * h}${zt ? o : 10 * t}`), `${100 * h} and ${zt ? o : 10 * t} are not written side by side. ${why}`], [zt ? 100 * h + 10 * o : 100 * h + t, `That puts the ${d} in the wrong place. ${why}`]], `${n}. ${why}`, {}, 9999);
}
/** "582 = ___ hundreds + 8 tens + 2 ones" (or "472 = 4 hundreds + ___ ones"). */
function blankParts9(rnd: Rnd, level: Level, ones: boolean): Question {
  const n = num9(rnd, 210, 999, (x) => t9(x) > 0 && o9(x) > 0 && t9(x) !== o9(x)), h = h9(n), t = t9(n), o = o9(n);
  if (ones) {
    const r = n % 100, why = `${n} is ${H9(h)} and ${r} more: ${r} ones.`;
    return nq9(level, `${n} = ${H9(h)} + ___ ones`, r, [[o, `${o} is only the ones digit. The ${Tn9(t)} are ${10 * t} ones too. ${why}`], [t, `${t} is the tens digit. ${why}`], [10 * o + t, `That swaps the tens and the ones. ${why}`], [10 * t, `The ${On9(o)} are left out. ${why}`]], `${r}. ${why}`);
  }
  const why = `${n}: ${h} hundreds, ${t} tens and ${o} ones.`;
  return nq9(level, `${n} = ___ hundreds + ${Tn9(t)} + ${On9(o)}`, h, [[100 * h, `${100 * h} is the value of the hundreds. Count the hundreds. ${why}`], [t, `${t} is the tens digit. ${why}`], [o, `${o} is the ones digit. ${why}`], [h + 1, `Count the hundreds again. ${why}`]], `${h}. ${why}`);
}
/** "34 tens and 5 ones make which number?" */
function tensOnes9(rnd: Rnd, level: Level): Question {
  const k = num9(rnd, 21, 79, (x) => x % 10 !== 0), o = int(rnd, 1, 9), n = 10 * k + o, why = `${k} tens is ${10 * k}, and ${On9(o)} more make ${n}.`;
  return nq9(level, `${k} tens and ${On9(o)} make which number?`, n, [[k + o, `That adds ${k} and ${o}. Each ten is 10. ${why}`], [Number(`${k}0${o}`), `${k} tens is ${10 * k}, not ${k}00. ${why}`], [10 * k, `The ${On9(o)} are left out. ${why}`], [10 * k + 10 * o, `The ${o} is ones, not tens. ${why}`]], `${n}. ${why}`, {}, 9999);
}
/** "5 hundreds + 2 tens + 14 ones = ___" (`both`: more than 9 tens too). */
function overParts9(rnd: Rnd, level: Level, both: boolean): Question {
  return re9(() => {
    const h = int(rnd, 2, 7), t = both ? int(rnd, 10, 15) : int(rnd, 1, 8), o = int(rnd, 10, 19), n = 100 * h + 10 * t + o;
    if (n > 999 || o === t) return undefined;
    const why = `${t} tens is ${10 * t} and ${o} ones is ${o}: ${100 * h} + ${10 * t} + ${o} = ${n}.`;
    return nq9(level, `${H9(h)} + ${Tn9(t)} + ${On9(o)} = ___`, n, [[Number(`${h}${t}${o}`), `The numbers are not written side by side. ${why}`], [n - 10, `${o} ones are 1 ten and ${On9(o - 10)}: do not drop the ten. ${why}`], [h + t + o, `That adds ${h}, ${t} and ${o}: each part has its own value. ${why}`], [n + 100, `Look at the hundreds again. ${why}`]], `${n}. ${why}`, {}, 99999);
  });
}
// ---- 9-4: expanded form and words ----
/** "___ + 70 + 3 = 573" */
function missHund9(rnd: Rnd, level: Level): Question {
  const n = num9(rnd, 210, 999, (x) => t9(x) > 0 && o9(x) > 0), h = h9(n), r = 100 * h, why = `${n} has ${H9(h)}: ${r} + ${10 * t9(n)} + ${o9(n)} = ${n}.`;
  return nq9(level, `___ + ${10 * t9(n)} + ${o9(n)} = ${n}`, r, [[h, `${h} is the digit. Its value is ${r}. ${why}`], [10 * h, `The ${h} is in the hundreds place, not the tens. ${why}`], [r + 100, `That makes ${n + 100}. ${why}`], [r - 100, `That makes ${n - 100}. ${why}`]], `${r}. ${why}`);
}
/** "4 + 70 + 300 = ___" (ones first). */
function scrambled9(rnd: Rnd, level: Level): Question {
  const n = num9(rnd, 210, 999, (x) => t9(x) > 0 && o9(x) > 0 && o9(x) !== h9(x)), [h, t, o] = digits9(n), why = `${100 * h} is ${H9(h)}, ${10 * t} is ${Tn9(t)} and ${o} is ${On9(o)}: ${n}.`;
  return nq9(level, `${o} + ${10 * t} + ${100 * h} = ___`, n, [[Number(`${o}${t}${h}`), `That writes the digits in the order of the parts. Each part has its own place. ${why}`], [h + t + o, `That adds the digits. ${why}`], [n + 10, `Count the tens again. ${why}`], [n - 100, `Count the hundreds again. ${why}`]], `${n}. ${why}`, {}, 9999);
}
/** "Which is NOT equal to 562?" */
function notEqual9(rnd: Rnd, level: Level): Question {
  const n = num9(rnd, 210, 999, (x) => t9(x) > 1 && o9(x) > 1 && t9(x) !== o9(x)), [h, t, o] = digits9(n), H = 100 * h, T = 10 * t;
  const trues = [`${o} + ${H} + ${T}`, `${T} + ${o} + ${H}`, `${H} + ${o} + ${T}`, `${T} + ${H} + ${o}`];
  const f = pick(rnd, [[`${H} + ${t} + ${o}`, H + t + o, `The ${t} is in the tens place: it is worth ${T}.`], [`${10 * h} + ${T} + ${o}`, 10 * h + T + o, `The ${h} is in the hundreds place: it is worth ${H}.`], [`${H} + ${10 * o} + ${t}`, H + 10 * o + t, `That swaps the tens and the ones.`]] as [string, number, string][]);
  return textQ(level, `Which is NOT equal to ${n}?`, f[0], shuffled(rnd, trues).map((e) => [e, `This one is ${n}: the parts are ${H}, ${T} and ${o}, in another order.`]), `${f[0]}. It makes ${f[1]}, not ${n}. ${f[2]}`);
}
/** "300 + 140 + 6 = ___" */
function nonStd9(rnd: Rnd, level: Level): Question {
  const h = int(rnd, 2, 7), t = int(rnd, 1, 8), o = int(rnd, 1, 9), n = 100 * (h + 1) + 10 * t + o, why = `${100 + 10 * t} is 1 hundred and ${Tn9(t)}: ${100 * h} + ${100 + 10 * t} = ${100 * (h + 1) + 10 * t}, and ${o} more make ${n}.`;
  return nq9(level, `${100 * h} + ${100 + 10 * t} + ${o} = ___`, n, [[n - 100, `The ${100 + 10 * t} has a hundred too. ${why}`], [Number(`${h}${100 + 10 * t + o}`), `The parts are not written side by side. ${why}`], [n + 100, `Count the hundreds again. ${why}`], [n - 10, `Count the tens again. ${why}`]], `${n}. ${why}`, {}, 99999);
}
/** "562 = 400 + ___ + 2" */
function missNonStd9(rnd: Rnd, level: Level): Question {
  const n = num9(rnd, 310, 999, (x) => t9(x) > 0 && o9(x) > 0), h = h9(n), t = t9(n), o = o9(n), r = 100 + 10 * t, why = `${100 * (h - 1)} is 1 hundred less than ${100 * h}, so the middle part takes that hundred: 100 + ${10 * t} = ${r}. ${100 * (h - 1)} + ${r} + ${o} = ${n}.`;
  return nq9(level, `${n} = ${100 * (h - 1)} + ___ + ${o}`, r, [[10 * t, `With only ${100 * (h - 1)}, 1 hundred is still missing. ${why}`], [10 + t, `${10 + t} tens is ${r}: write the value. ${why}`], [r + 100, `Only 1 hundred is missing. ${why}`], [r - 10, `Count the tens again. ${why}`]], `${r}. ${why}`);
}
/** "Which is the same as 562?" (non-standard parts). */
function sameNonStd9(rnd: Rnd, level: Level): Question {
  const n = num9(rnd, 310, 999, (x) => t9(x) > 0 && o9(x) > 0), h = h9(n), t = t9(n), o = o9(n), A = 100 * (h - 1), B = 100 + 10 * t, e = (a: number, b: number, c: number) => `${a} + ${b} + ${c}`;
  const wrongs: [string, number][] = [[e(A, 10 * t, o), A + 10 * t + o], [e(100 * h, B, o), 100 * h + B + o], [e(A, 10 + t, o), A + 10 + t + o], [e(A, B, 10 * o), A + B + 10 * o]];
  return textQ(level, `Which is the same as ${n}?`, e(A, B, o), shuffled(rnd, wrongs).map(([s, v]): [string, string] => [s, `This one makes ${v}, not ${n}.`]), `${e(A, B, o)}. ${B} is 1 hundred and ${Tn9(t)}, so ${A} + ${B} = ${A + B}, and ${o} more make ${n}.`);
}
/** The usual mistakes when words become digits: the 0 left out, the parts side by side, digits swapped, 10 or 100 off. */
function wordSlips9(n: number): number[] {
  const h = h9(n), r = n % 100, l: number[] = [];
  if (r && r < 10) l.push(10 * h + r, Number(`${100 * h}${r}`), 100 * h + 10 * r);
  else if (r % 10 === 0) l.push(10 * h + r / 10, Number(`${100 * h}${r}`), 100 * h + r / 10);
  else l.push(Number(`${100 * h}${r}`), 100 * h + 10 * o9(r) + t9(r));
  l.push(n + 10 < 1000 ? n + 10 : n - 10, n - 100, n + 1);
  return l.filter((x) => x !== n && x > 0);
}
const slipWhy9 = (n: number, x: number) => (x >= 1000 ? `${cap(name9(h9(n) * 100))} and ${W(n % 100)} are not written side by side.` : x < 100 ? `${cap(name9(n))} has hundreds: it has 3 digits.` : `That is ${name9(x)}.`);
/** "A book has four hundred sixty-two pages. How many pages is that?" (or beads counted). */
function wordsTo9(rnd: Rnd, level: Level, beads: boolean): Question {
  const n = beads ? 100 * int(rnd, 2, 9) + pick(rnd, [int(rnd, 1, 9), int(rnd, 11, 19)]) : num9(rnd, 210, 999, (x) => x % 10 !== 0 && x % 100 > 20), N = pick(rnd, NAMES), why = `${cap(name9(n))} is ${hto9(h9(n), t9(n), o9(n))}: ${n}.`;
  const q = beads ? `${N} counts ${name9(n)} beads. How many beads is that?` : `A book has ${name9(n)} pages. How many pages is that?`;
  return nq9(level, q, n, wordSlips9(n).map((x): [number, string] => [x, `${slipWhy9(n, x)} ${why}`]), `${n}. ${why}`, {}, 99999);
}
/** "Ana writes four hundred six as 46. What should Ana write?" */
function fixWords9(rnd: Rnd, level: Level): Question {
  const n = 100 * int(rnd, 2, 9) + pick(rnd, [int(rnd, 1, 9), 10 * int(rnd, 2, 9), int(rnd, 11, 19)]), N = pick(rnd, NAMES), slips = wordSlips9(n).filter((x) => x < 1000 || x !== n), bad = slips[0];
  const why = `${cap(name9(n))} is ${hto9(h9(n), t9(n), o9(n))}: ${n}.`;
  return nq9(level, `${N} writes ${name9(n)} as ${bad}. What should ${N} write?`, n, [[bad, `${bad} is what ${N} wrote: it is the mistake. ${why}`], ...slips.slice(1).map((x): [number, string] => [x, `${slipWhy9(n, x)} ${why}`])], `${n}. ${why}`, {}, 99999);
}
/** "How many zeros does seven hundred four have when you write it with digits?" */
function zerosQ9(rnd: Rnd, level: Level): Question {
  const z = int(rnd, 0, 3), h = int(rnd, 2, 9), n = z === 3 ? 1000 : z === 2 ? 100 * h : z === 1 ? 100 * h + pick(rnd, [int(rnd, 1, 9), 10 * int(rnd, 2, 9)]) : 100 * h + num9(rnd, 11, 99, (x) => x % 10 !== 0);
  const why = `Write it: ${n}. It has ${z === 0 ? "no zeros" : z === 1 ? "1 zero" : `${z} zeros`}.`;
  return nq9(level, `How many zeros does ${name9(n)} have when you write it with digits?`, z, [0, 1, 2, 3].filter((x) => x !== z).map((x): [number, string] => [x, `${x === 0 ? "A place with nothing" : "Only an empty place"} gets a 0. ${why}`]), `${z}. ${why}`, {}, 3);
}
/** "Which number is ten more than six hundred ninety-five?" (or one hundred more). */
function moreWords9(rnd: Rnd, level: Level): Question {
  const ten = rnd() < 0.6, n = ten ? num9(rnd, 290, 899, (x) => t9(x) === 9 && o9(x) > 0) : num9(rnd, 210, 899, (x) => x % 10 !== 0), step = ten ? 10 : 100, r = n + step;
  const why = `${cap(name9(n))} is ${n}, and ${step} more is ${r}${ten ? ": 9 tens and 1 more ten make a new hundred" : ""}.`;
  return nq9(level, `Which number is ${ten ? "ten" : "one hundred"} more than ${name9(n)}?`, r, [[n + 1, `That is one more. ${why}`], [ten ? n + 100 : n + 10, `That is ${ten ? "one hundred" : "ten"} more. ${why}`], [ten ? r - 100 : n, ten ? `When the tens pass 9, the hundreds digit goes up. ${why}` : `${n} is the number itself. ${why}`], [r + step, `That is ${2 * step} more. ${why}`]], `${r}. ${why}`);
}
/** "Sam writes eight hundred fifteen with digits. Which digit is in the tens place?" */
function wordDigit9(rnd: Rnd, level: Level): Question {
  const n = 100 * int(rnd, 2, 9) + pick(rnd, [int(rnd, 1, 9), int(rnd, 11, 19), 10 * int(rnd, 2, 9)]), N = pick(rnd, NAMES), i = int(rnd, 1, 2), ds = digits9(n), d = ds[i], why = `${cap(name9(n))} is ${n}: its ${PLACE9[i]} digit is ${d}.`;
  return nq9(level, `${N} writes ${name9(n)} with digits. Which digit is in the ${PLACE9[i]} place?`, d, [...[0, 1, 2].filter((j) => ds[j] !== d).map((j): [number, string] => [ds[j], `The ${ds[j]} is in the ${PLACE9[j]} place. ${why}`]), [n % 100, `${n % 100} is the tens and the ones together. ${why}`], ...[(d + 1) % 10, (d + 9) % 10].map((x): [number, string] => [x, `Write it with digits first. ${why}`])], `${d}. ${why}`, {}, 99);
}
/** Words that name a number wrongly: tens and teens mixed up, digits swapped, a 0 lost. */
function wrongNames9(n: number): number[] {
  const h = h9(n), r = n % 100, t = t9(n), o = o9(n), l: number[] = [];
  if (r >= 13 && r <= 19) l.push(100 * h + 10 * o);
  if (t >= 2 && o === 0) l.push(100 * h + 10 + t);
  if (o && t && o !== t) l.push(100 * h + 10 * o + t);
  if (r && r < 10) l.push(100 * h + 10 * r);
  l.push(100 * (h % 9 + 1) + r, n + 10 > 999 ? n - 20 : n + 10, n + 1, n - 1, n - 100);
  return l.filter((x) => x !== n && x >= 100 && x < 1000);
}
/** "Which word is missing? 462 is ___ hundred sixty-two." */
function missHWord9(rnd: Rnd, level: Level): Question {
  const n = num9(rnd, 210, 999, (x) => x % 100 > 0), h = h9(n), rest = W(n % 100), why = `${n} has ${H9(h)}: ${name9(n)}.`;
  const c: [string, string][] = [[W(10 * h), `${cap(W(10 * h))} is ${10 * h}, not ${100 * h}. ${why}`], [WORD[10 + h], `${cap(WORD[10 + h])} is ${10 + h}. ${why}`], ...[t9(n), o9(n), h % 9 + 1].filter((x) => x && x !== h).map((x): [string, string] => [WORD[x], `${cap(WORD[x])} hundred is ${100 * x}. ${why}`])];
  return textQ(level, `Which word is missing? ${n} is ___ hundred ${rest}.`, WORD[h], c, `${WORD[h]}. ${why}`);
}
/** "Mei writes 615 in words. Which words are right?" */
function digitsToWords9(rnd: Rnd, level: Level): Question {
  const n = 100 * int(rnd, 2, 9) + pick(rnd, [int(rnd, 1, 9), int(rnd, 13, 19), num9(rnd, 21, 99, (x) => x % 10 !== 0)]), N = pick(rnd, NAMES), why = `${n} is ${hto9(h9(n), t9(n), o9(n))}.`;
  return textQ(level, `${N} writes ${n} in words. Which words are right?`, name9(n), wrongNames9(n).map((x) => [name9(x), `${cap(name9(x))} is ${x}, not ${n}. ${why}`]), `${name9(n)}. ${why}`);
}
/** "Which words are missing? 617 is six hundred ___." */
function missEnd9(rnd: Rnd, level: Level): Question {
  const n = 100 * int(rnd, 2, 9) + pick(rnd, [int(rnd, 13, 19), num9(rnd, 21, 99, (x) => x % 10 !== 0 && t9(x) !== o9(x))]), h = h9(n), why = `${n} is ${H9(h)} and ${n % 100} more: ${name9(n)}.`;
  return textQ(level, `Which words are missing? ${n} is ${WORD[h]} hundred ___.`, W(n % 100), wrongNames9(n).filter((x) => h9(x) === h).map((x) => [W(x % 100), `${cap(W(x % 100))} is ${x % 100}, not ${n % 100}. ${why}`]).concat([[W(n % 100 + 10 > 99 ? n % 100 - 10 : n % 100 + 10), `That is ten off. ${why}`], [W(n % 100 === 99 ? 98 : n % 100 + 1), `That is one off. ${why}`]]), `${W(n % 100)}. ${why}`);
}
/** "Which words name 400 + 6?" (expanded form to words). */
function expToWords9(rnd: Rnd, level: Level): Question {
  const n = 100 * int(rnd, 2, 9) + pick(rnd, [int(rnd, 1, 9), num9(rnd, 21, 99, (x) => x % 10 !== 0)]), e = exp9(n), why = `${e} = ${n}: ${name9(n)}.`;
  return textQ(level, `Which words name ${e}?`, name9(n), wrongNames9(n).map((x) => [name9(x), `${cap(name9(x))} is ${x}. ${why}`]), `${name9(n)}. ${why}`);
}
/** "Which number name has a mistake?" */
function nameMistake9(rnd: Rnd, level: Level): Question {
  return re9(() => {
    const ns = [0, 1, 2, 3].map(() => 100 * int(rnd, 2, 9) + pick(rnd, [int(rnd, 1, 9), int(rnd, 11, 19), 10 * int(rnd, 2, 9), int(rnd, 21, 99)]));
    if (new Set(ns).size < 4) return undefined;
    const bad = wrongNames9(ns[0]).find((x) => x !== ns[0] && !ns.includes(x));
    if (bad === undefined) return undefined;
    const right = `${ns[0]} is ${name9(bad)}`;
    return textQ(level, "Which number name has a mistake?", right, ns.slice(1).map((x) => [`${x} is ${name9(x)}`, `This one is right: ${x} is ${hto9(h9(x), t9(x), o9(x))}.`]), `${right}. ${cap(name9(bad))} is ${bad}; ${ns[0]} is ${name9(ns[0])}.`);
  });
}
/** "Which words name the number 1 more than 459?" (crossing a ten or a hundred). */
function nextName9(rnd: Rnd, level: Level): Question {
  const step = pick(rnd, [1, 10]), n = step === 1 ? num9(rnd, 210, 989, (x) => o9(x) === 9) : num9(rnd, 210, 989, (x) => t9(x) === 9 && o9(x) > 0), r = n + step;
  const why = `${n} and ${step} more is ${r}: ${name9(r)}.`, c = [r - 10 * step, r + step, n, r + 100, r - 100 + (step === 1 ? 0 : 10)].filter((x) => x !== r && x >= 100 && x < 1000);
  return textQ(level, `Which words name the number ${step} more than ${n}?`, name9(r), c.map((x) => [name9(x), `${cap(name9(x))} is ${x}. ${why}`]), `${name9(r)}. ${why}`);
}
// ---- 9-5: regrouping ----
/** "534 is 5 hundreds, 3 tens and 4 ones. It is also 4 hundreds, ___ tens and 4 ones." (or the tens broken into ones) */
function regroup9(rnd: Rnd, level: Level, tens: boolean): Question {
  const n = num9(rnd, 210, 999, (x) => t9(x) > 0 && o9(x) > 0), h = h9(n), t = t9(n), o = o9(n);
  if (tens) {
    const r = 10 + t, why = `1 hundred is 10 tens: ${H9(h - 1)} and ${r} tens make ${n}.`;
    return nq9(level, `${n} is ${hto9(h, t, o)}. It is also ${H9(h - 1)}, ___ tens and ${On9(o)}.`, r, [[t, `1 hundred was taken apart, so there are 10 more tens. ${why}`], [t + 1, `1 hundred is 10 tens, not 1 ten. ${why}`], [t + 20, `Only 1 hundred was taken apart. ${why}`], [t + 100, `1 hundred is 10 tens, not 100 tens. ${why}`]], `${r}. ${why}`);
  }
  const r = 10 + o, why = `1 ten is 10 ones: ${Tn9(t - 1)} and ${r} ones make ${10 * t + o}, so it is still ${n}.`;
  return nq9(level, `${n} is ${hto9(h, t, o)}. It is also ${H9(h)}, ${Tn9(t - 1)} and ___ ones.`, r, [[o, `1 ten was taken apart, so there are 10 more ones. ${why}`], [o + 1, `1 ten is 10 ones, not 1 one. ${why}`], [o + 20, `Only 1 ten was taken apart. ${why}`], [o + 100, `1 ten is 10 ones, not 100 ones. ${why}`]], `${r}. ${why}`);
}
/** "Which is another way to make 345?" */
function anotherWay9(rnd: Rnd, level: Level): Question {
  const n = num9(rnd, 210, 899, (x) => t9(x) > 0 && o9(x) > 0), h = h9(n), t = t9(n), o = o9(n), w = (a: number, b: number, c: number) => `${hto9(a, b, c)}`;
  return textQ(level, `Which is another way to make ${n}?`, w(h - 1, t + 10, o), shuffled(rnd, [[w(h - 1, t + 1, o), `1 hundred is 10 tens, not 1 ten: this makes ${n - 90}.`], [w(h, t + 10, o), `The hundred was not taken away: this makes ${n + 100}.`], [w(h - 1, t, o + 10), `1 hundred is 100 ones, not 10 ones: this makes ${n - 90}.`]]), `${w(h - 1, t + 10, o)}. 1 hundred was traded for 10 tens: ${100 * (h - 1)} + ${10 * (t + 10)} + ${o} = ${n}.`);
}
/** "Trade 10 rods for 1 flat. How many flats, rods and cubes are there then?" */
function tradeRods9(rnd: Rnd, level: Level): Question {
  const h = int(rnd, 1, 3), t = int(rnd, 11, 14), o = int(rnd, 1, 8), why = `10 of the ${t} rods become 1 flat: ${pl9(h + 1, "flat", "flats")}, ${t - 10} ${t - 10 === 1 ? "rod" : "rods"} and the same ${pl9(o, "cube", "cubes")}, ${100 * h + 10 * t + o}.`;
  return textQ(level, "Trade 10 rods for 1 flat. How many flats, rods and cubes are there then?", fl9(h + 1, t - 10, o), shuffled(rnd, [[fl9(h + 1, t, o), `The 10 rods are traded away. ${why}`], [fl9(h, t - 10, o), `The 10 rods become a new flat. ${why}`], [fl9(h + 1, t - 1, o), `Trade 10 rods, not 1 rod. ${why}`], [fl9(h + 10, t - 10, o), `10 rods make 1 flat, not 10 flats. ${why}`]]), `${fl9(h + 1, t - 10, o)}. ${why}`, { pic: blocks9(h, t, o) });
}
/** "562 = 3 hundreds + ___ tens + 2 ones" (2 hundreds taken apart). */
function regroupTwo9(rnd: Rnd, level: Level): Question {
  const n = num9(rnd, 310, 999, (x) => t9(x) > 0 && o9(x) > 0), h = h9(n), t = t9(n), o = o9(n), r = 20 + t, why = `2 hundreds are 20 tens: ${100 * (h - 2)} + ${10 * r} + ${o} = ${n}.`;
  return nq9(level, `${n} = ${H9(h - 2)} + ___ tens + ${On9(o)}`, r, [[10 + t, `2 hundreds are missing, not 1: 20 more tens. ${why}`], [t + 2, `Each hundred is 10 tens, not 1 ten. ${why}`], [t, `2 hundreds were taken apart into tens. ${why}`], [200 + t, `2 hundreds are 20 tens, not 200 tens. ${why}`]], `${r}. ${why}`);
}
/** "Which is NOT a way to make 345?" */
function notWay9(rnd: Rnd, level: Level): Question {
  const n = num9(rnd, 210, 989, (x) => t9(x) > 0 && o9(x) > 0), h = h9(n), t = t9(n), o = o9(n), w = (a: number, b: number, c: number) => hto9(a, b, c);
  const bad = pick(rnd, [[w(h - 1, t + 1, o), n - 90, "1 hundred is 10 tens, not 1 ten"], [w(h, t - 1, o + 1), n - 9, "1 ten is 10 ones, not 1 one"], [w(h - 1, t, o + 10), n - 90, "1 hundred is 100 ones, not 10 ones"]] as [string, number, string][]);
  return textQ(level, `Which is NOT a way to make ${n}?`, bad[0], shuffled(rnd, [w(h, t, o), w(h - 1, t + 10, o), w(h, t - 1, o + 10), w(h - 1, t + 9, o + 10)]).map((x) => [x, `This one makes ${n}.`]), `${bad[0]}. It makes ${bad[1]}: ${bad[2]}.`);
}
// ---- 9-6, 9-7: counting ----
/** "Count by tens: 523, 533, ___, 553" — any blank, back or forward, by ones, fives, tens or hundreds. */
function seqQ9(level: Level, by: 1 | 5 | 10 | 100, back: boolean, l: number[], blank: number, cands: [number, string][]): Question {
  const word = { 1: "ones", 5: "fives", 10: "tens", 100: "hundreds" }[by], r = l[blank], shown = l.map((x, i) => (i === blank ? "___" : String(x))).join(", ");
  const prev = blank ? l[blank - 1] : l[1], why = blank ? `${prev} ${back ? M : "+"} ${by} = ${r}.` : `${prev} ${back ? "+" : M} ${by} = ${r}.`;
  return nq9(level, `Count ${back ? "back " : ""}by ${word}: ${shown}`, r, cands.map(([x, t]) => [x, `${t} ${why}`]), `${r}. ${why}`, {}, 9999);
}
/** A count forward or back: `k` numbers from a, the blank at `blank`. Usual slips: a step of 1 or of another size, the hundreds digit not changed, one step too far. */
function count9(rnd: Rnd, level: Level, by: 1 | 5 | 10 | 100, back: boolean, a: number, k = 4, blank = k - 1): Question {
  const s = back ? -by : by, l = seq9(a, s, k), r = l[blank], prev = blank ? l[blank - 1] : r;
  const c: [number, string][] = [];
  if (by !== 1) c.push([prev + (back ? -1 : 1), `That counts by 1.`]);
  if (by !== 100) c.push([r + (back ? -100 : 100), `That ${back ? "takes away" : "adds"} 100.`]);
  const key: [number, string][] = h9(prev) !== h9(r) ? [[r + (back ? 100 : -100), `The hundreds digit ${back ? "goes down" : "goes up"} too.`]] : [];
  if (by !== 10) c.push([prev + (back ? -10 : 10), `That counts by 10.`]);
  if (by === 10 && h9(prev) === h9(r)) c.push([r + s, `That skips a number.`]);
  c.push([r + s, `That skips a number.`], [r + 2 * s, `That skips two numbers.`], [r - s, `That number comes before.`]);
  return seqQ9(level, by, back, l, blank, [...key, ...shuffled(rnd, c)].filter(([x]) => !l.includes(x)));
}
/** "Which number comes right after 349?" */
function after9(rnd: Rnd, level: Level): Question {
  const n = num9(rnd, 210, 989, (x) => o9(x) === 9 && t9(x) < 9), r = n + 1, why = `After 9 ones comes a new ten: ${n} + 1 = ${r}.`;
  return nq9(level, `Which number comes right after ${n}?`, r, [[Number(`${Math.floor(n / 10)}10`), `There is no "10 ones" place. ${why}`], [n - 9, `The tens digit goes up, not down. ${why}`], [n + 10, `That is 10 more. ${why}`], [n - 1, `That comes right before ${n}. ${why}`]], `${r}. ${why}`, {}, 99999);
}
/** "Start at 396. Count forward 6 more. Where do you stop?" (`hund`: crossing a hundred). */
function countMore9(rnd: Rnd, level: Level, hund: boolean): Question {
  return re9(() => {
    const k = int(rnd, 4, 9), a = hund ? 100 * int(rnd, 2, 9) + 90 + int(rnd, 10 - k, 9) : num9(rnd, 210, 989, (x) => t9(x) < 9 && o9(x) >= 10 - k), r = a + k;
    if (r > 1000 || o9(a) + k < 10) return undefined;
    const why = `Count on from ${a}: ${seq9(a + 1, 1, k).join(", ")}.`;
    return nq9(level, `Start at ${a}. Count forward ${k} more. Where do you stop?`, r, [[r - 1, `Do not count ${a}: start counting after it. ${why}`], [r - 10, `When the ones pass 9, the tens digit goes up. ${why}`], ...(hund && r < 1000 ? [[r - 100, `When the tens pass 9, the hundreds digit goes up. ${why}`] as [number, string]] : []), [r + 1, `Count ${k}, not ${k + 1}. ${why}`]], `${r}. ${why}`, {}, 9999);
  });
}
/** "Which numbers are missing? 698, ___, ___, 701" */
function twoMissing9(rnd: Rnd, level: Level): Question {
  const a = pick(rnd, [100 * int(rnd, 2, 8) + 98, num9(rnd, 210, 980, (x) => o9(x) === 8 && t9(x) < 9)]), x = a + 1, y = a + 2, A = (p: number, q: number) => `${p} and ${q}`, why = `Count on by ones: ${a}, ${x}, ${y}, ${a + 3}.`;
  const c = [[A(x, y - 10), `After 9 ones the tens digit goes up. ${why}`], [A(x, Number(`${Math.floor(x / 10)}10`)), `There is no "10 ones" place. ${why}`], [A(y, a + 3), `${a + 3} is already shown. ${why}`], [A(x - 1, y - 1), `${a} is already shown. ${why}`]];
  if (y % 100 === 0) c.unshift([A(x, y - 100), `After 99 the hundreds digit goes up. ${why}`]);
  return textQ(level, `Which numbers are missing? ${a}, ___, ___, ${a + 3}`, A(x, y), c.filter(([o]) => o !== A(x, y)) as string[][], `${A(x, y)}. ${why}`);
}
/** "Count by tens: 523, 533, 543. Which digit changes each time?" */
function whichChanges9(rnd: Rnd, level: Level): Question {
  const a = num9(rnd, 210, 959, (x) => t9(x) <= 6 && o9(x) > 0), l = seq9(a, 10, 3), why = `Each number is 10 more: ${l.join(", ")}. Only the tens digit goes up.`;
  return textQ(level, `Count by tens: ${l.join(", ")}. Which digit changes each time?`, "The tens digit", shuffled(rnd, [["The ones digit", `The ones digit stays ${o9(a)}. ${why}`], ["The hundreds digit", `The hundreds digit stays ${h9(a)}. ${why}`], ["Every digit", `Only one digit changes. ${why}`]]), `The tens digit. ${why}`);
}
/** "What number is 4 tens more than 368?" */
function tensMore9(rnd: Rnd, level: Level): Question {
  return re9(() => {
    const k = int(rnd, 3, 7), a = num9(rnd, 210, 930, (x) => o9(x) > 0), r = a + 10 * k;
    if (r > 999) return undefined;
    const why = `Count on by tens from ${a}: ${seq9(a + 10, 10, k).join(", ")}.`, c: [number, string][] = [[a + k, `Each ten is 10, not 1. ${why}`], [a + 10 * (k - 1), `Count ${k} tens. ${why}`]];
    if (h9(r) !== h9(a)) c.unshift([r - 100, `When the tens pass 9, the hundreds digit goes up. ${why}`]);
    if (a + 100 * k <= 999) c.push([a + 100 * k, `That is ${k} hundreds more. ${why}`]);
    return nq9(level, `What number is ${k} tens more than ${a}?`, r, c, `${r}. ${why}`);
  });
}
/** "Which list counts by tens?" (crossing a hundred) */
function listTens9(rnd: Rnd, level: Level): Question {
  const a = 100 * int(rnd, 2, 8) + 10 * int(rnd, 7, 9) + int(rnd, 1, 9), L = (l: number[]) => l.join(", "), right = seq9(a, 10, 4);
  const at = right.findIndex((x, i) => i && h9(x) !== h9(right[i - 1]));
  const forgot = right.map((x, i) => (i >= at ? x - 100 : x)), round = right.map((x, i) => (i >= at ? x - o9(x) : x)), elev = seq9(a, 11, 4);
  return textQ(level, "Which list counts by tens?", L(right), shuffled(rnd, [[L(forgot), `After ${right[at - 1]} the hundreds digit goes up: ${right[at]}.`], [L(round), `The ones digit stays ${o9(a)} when you count by tens.`], [L(elev), `These numbers go up by 11.`]]), `${L(right)}. Each number is 10 more; after 9 tens the hundreds digit goes up.`);
}
/** "Count by tens from 483 to 553. Which number do you NOT say?" */
function notSaid9(rnd: Rnd, level: Level): Question {
  const a = 100 * int(rnd, 2, 8) + 10 * int(rnd, 6, 8) + int(rnd, 1, 9), b = a + 70, l = seq9(a + 10, 10, 6), over = l.find((x) => h9(x) > h9(a))!;
  const bad = pick(rnd, [over - 100 > a ? over - 100 : over + 5, l[2] + 5, l[4] + 1]), said = shuffled(rnd, l.filter((x) => x !== bad)).slice(0, 3);
  return textQ(level, `Count by tens from ${a} to ${b}. Which number do you NOT say?`, String(bad), said.map((x) => [String(x), `You say ${x}: it is ${Tn9((x - a) / 10)} after ${a}.`]), `${bad}. Counting by tens from ${a}: ${l.join(", ")}. ${bad} is not one of them.`, { shuffle: true });
}
// ---- 9-7: number lines, counting back, skip-count rules ----
/** A number line counting by `by` from `from`, `k` ticks, labels at the ticks `lab`, a box at the tick `box`. */
function lineQ9(rnd: Rnd, level: Level, by: 5 | 10 | 100, from: number, k: number, lab: number[], box: number, said: boolean): Question {
  const to = from + by * (k - 1), r = from + by * box, labels = lab.map((i) => from + by * i), near = lab.reduce((p, i) => (Math.abs(i - box) < Math.abs(p - box) ? i : p), lab[0]), L = from + by * near, d = box - near;
  const word = { 5: "fives", 10: "tens", 100: "hundreds" }[by], how = `Each tick is ${by} more. From ${L}, count ${d > 0 ? "on" : "back"} ${Math.abs(d)} ${Math.abs(d) === 1 ? "tick" : "ticks"} by ${word}: ${r}.`;
  const c: [number, string][] = [[L + d, `Each tick is ${by}, not 1. ${how}`], [r + by, `That is one tick too far. ${how}`], [r - by, `That is one tick too few. ${how}`], [L + d * (by === 10 ? 5 : 10), `The ticks count by ${word}. ${how}`]];
  return nq9(level, said ? `The number line counts by ${word}. Which number goes in the box?` : "The ticks count by the same number. Which number goes in the box?", r, shuffled(rnd, c), `${r}. ${how}`, { pic: { kind: "line", from, to, labels, box: r, by } });
}
// ---- 9-8, 9-9: comparing and ordering ----
const cmpS9 = (a: number, b: number) => (a > b ? ">" : a < b ? "<" : "=");
/** "Which comparison is true?" */
function cmpTrue9(rnd: Rnd, level: Level, same: boolean): Question {
  return re9(() => {
    const a = num9(rnd, 210, 989), b = same ? 100 * h9(a) + 10 * int(rnd, 0, 9) + o9(a) + int(rnd, -2, 2) : num9(rnd, 210, 989, (x) => h9(x) !== h9(a) && x % 100 > a % 100 === h9(x) < h9(a));
    if (a === b || b < 100 || b > 999 || (same && h9(b) !== h9(a))) return undefined;
    const s = cmpS9(a, b), all = [`${a} > ${b}`, `${a} < ${b}`, `${a} = ${b}`, `${b} ${s} ${a}`], right = `${a} ${s} ${b}`;
    const pl = [0, 1, 2].find((x) => digits9(a)[x] !== digits9(b)[x])!, why = `${pl ? `The ${PLACE9.slice(0, pl).join(" and the ")} are the same, so compare the ${PLACE9[pl]}` : "Compare the hundreds first"}: ${digits9(a)[pl]} ${PLACE9[pl]} ${s === ">" ? "is more than" : "is less than"} ${digits9(b)[pl]} ${PLACE9[pl]}, so ${a} ${s} ${b}.`;
    return textQ(level, "Which comparison is true?", right, all.filter((x) => x !== right).map((x) => [x, `This one is false. ${why}`]), `${right}. ${why}`);
  });
}
/** "Which number is greater than 463?" (the same hundreds; the ones digit can mislead). */
function greaterThan9(rnd: Rnd, level: Level): Question {
  return re9(() => {
    const a = num9(rnd, 220, 979, (x) => t9(x) >= 2 && t9(x) <= 7 && o9(x) >= 2 && o9(x) <= 7), h = h9(a), t = t9(a), o = o9(a), more = rnd() < 0.5;
    const r = more ? 100 * h + 10 * (t + 1) + int(rnd, 0, o - 1) : 100 * h + 10 * (t - 1) + int(rnd, o + 1, 9);
    const w = more ? [100 * h + 10 * (t - 1) + 9, 100 * h + 10 * t + o - 1, 100 * (h - 1) + 10 * t + 9, 100 * h + 10 * (t - 2) + o + 1] : [100 * h + 10 * (t + 1) + 0, 100 * h + 10 * t + o + 1, 100 * (h + 1) + 10 * t, 100 * h + 10 * (t + 2) + o - 1];
    if (w.some((x) => x < 100 || x > 999 || x === r || x === a)) return undefined;
    return nq9(level, `Which number is ${more ? "greater" : "less"} than ${a}?`, r, w.map((x): [number, string] => [x, `${x} is ${more ? "less" : "greater"} than ${a}. Compare the hundreds, then the tens, then the ones.`]), `${r}. ${r} ${cmpS9(r, a)} ${a}: the hundreds are the same, and ${t9(r)} tens ${more ? "is more than" : "is less than"} ${t} tens.`);
  });
}
/** "Which number is the greatest?" (four numbers of the same three digits; or `least`). */
function sameDigits9(rnd: Rnd, level: Level, least: boolean): Question {
  const ds = shuffled(rnd, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3), perms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]].map((p) => Number(p.map((i) => ds[i]).join("")));
  const four = shuffled(rnd, perms).slice(0, 4), r = least ? Math.min(...four) : Math.max(...four), why = `Compare the hundreds digits first, then the tens: ${[...four].sort((x, y) => (least ? x - y : y - x)).join(", ")}.`;
  return nq9(level, `Which number is the ${least ? "least" : "greatest"}?`, r, four.filter((x) => x !== r).map((x): [number, string] => [x, `${x} ${least ? ">" : "<"} ${r}. ${why}`]), `${r}. ${why}`);
}
/** "Which digit makes 5___3 > 578 true?" */
function missDigit9(rnd: Rnd, level: Level): Question {
  const h = int(rnd, 2, 9), t = int(rnd, 4, 8), b = 100 * h + 10 * t + int(rnd, 0, 9), o = int(rnd, 0, 9), ok = (d: number) => 100 * h + 10 * d + o > b;
  const good = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter(ok), bad = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => !ok(d)), r = pick(rnd, good.filter((d) => d > t)), wrong = shuffled(rnd, bad).slice(0, 3);
  const why = (d: number) => `With ${d}: ${100 * h + 10 * d + o} ${cmpS9(100 * h + 10 * d + o, b)} ${b}.`;
  return nq9(level, `Which digit makes ${h}___${o} > ${b} true?`, r, wrong.map((d): [number, string] => [d, `${why(d)} The hundreds are the same, so the tens decide: try each digit in the blank.`]), `${r}. ${why(r)}`, {}, 9);
}
/** "Which number is between 645 and 654?" */
function between9(rnd: Rnd, level: Level): Question {
  return re9(() => {
    const a = num9(rnd, 210, 980, (x) => o9(x) >= 3 && o9(x) <= 7 && t9(x) < 9), b = 100 * h9(a) + 10 * o9(a) + t9(a);
    if (b <= a + 3) return undefined;
    const r = int(rnd, a + 1, b - 1), w = [...new Set([a - int(rnd, 1, 5), b + int(rnd, 1, 5), Number(`${t9(a)}${h9(a)}${o9(a)}`), 100 * (h9(a) + 1) + a % 100].filter((x) => x >= 100 && x <= 999 && (x < a || x > b)))];
    if (w.length < 3) return undefined;
    return nq9(level, `Which number is between ${a} and ${b}?`, r, w.map((x): [number, string] => [x, `${x} is ${x < a ? `less than ${a}` : `greater than ${b}`}.`]), `${r}. ${a} < ${r} and ${r} < ${b}.`);
  });
}
/** "Which list is in order from least to greatest?" (or greatest to least) */
function orderList9(rnd: Rnd, level: Level, k: 3 | 4, up: boolean, hard: boolean): Question {
  return re9(() => {
    const ns = hard ? ((ds) => [[0, 1, 2], [0, 2, 1], [2, 0, 1], [2, 1, 0]].map((p) => Number(p.map((i) => ds[i]).join(""))))([int(rnd, 2, 9), 0, int(rnd, 1, 9)]) : k === 3 ? [int(rnd, 2, 4), int(rnd, 5, 7), int(rnd, 8, 9)].map((h) => 100 * h + int(rnd, 0, 99)) : ((h) => Array.from({ length: 4 }, () => 100 * h + int(rnd, 0, 99)))(int(rnd, 2, 9));
    if (new Set(ns).size !== ns.length || ns.some((x) => x < 100 || h9(x) === 0)) return undefined;
    const sorted = [...ns].sort((x, y) => (up ? x - y : y - x)), L = (l: number[]) => l.join(", "), right = L(sorted);
    const perms = new Set<string>();
    for (let g = 0; g < 40 && perms.size < 3; g++) { const p = L(shuffled(rnd, ns)); if (p !== right) perms.add(p); }
    if (perms.size < 3) return undefined;
    return textQ(level, `Which list is in order from ${up ? "least to greatest" : "greatest to least"}?`, right, [...perms].map((p) => [p, `Look again: compare the hundreds, then the tens, then the ones. In order: ${right}.`]), `${right}. Compare the hundreds first, then the tens, then the ones.`);
  });
}
/** "Put 452, 425, 524 and 542 in order from least to greatest. Which number comes second?" */
function second9(rnd: Rnd, level: Level): Question {
  const ns = re9(() => { const l = [0, 1, 2, 3].map(() => num9(rnd, 210, 989)); return new Set(l).size === 4 && l[1] !== [...l].sort((x, y) => x - y)[1] ? l : undefined; }), s = [...ns].sort((x, y) => x - y), r = s[1];
  const pos = ["first", "second", "third", "fourth"];
  return nq9(level, `Put ${ns.join(", ")} in order from least to greatest. Which number comes second?`, r, s.filter((x) => x !== r).map((x): [number, string] => [x, `${x} comes ${pos[s.indexOf(x)]}. In order: ${s.join(", ")}.`]), `${r}. In order: ${s.join(", ")}.`);
}
/** "These numbers are in order from least to greatest: 268, ___, 286, 302. Which number can go in the blank?" */
function blankOrder9(rnd: Rnd, level: Level): Question {
  return re9(() => {
    const a = num9(rnd, 210, 900, (x) => o9(x) >= 1 && t9(x) < 8), b = a + int(rnd, 8, 25), c = b + int(rnd, 10, 60), r = int(rnd, a + 1, b - 1);
    const w = [a - int(rnd, 1, 9), b + int(rnd, 1, 9), Number(`${h9(a)}${o9(a)}${t9(a)}`), c + 1].filter((x) => x >= 100 && x <= 999 && (x < a || x > b));
    if (c > 999 || new Set(w).size < 3) return undefined;
    return nq9(level, `These numbers are in order from least to greatest: ${a}, ___, ${b}, ${c}. Which number can go in the blank?`, r, w.map((x): [number, string] => [x, `${x} is ${x < a ? `less than ${a}` : `greater than ${b}`}: the blank is between ${a} and ${b}.`]), `${r}. It is between ${a} and ${b}: ${a} < ${r} < ${b}.`);
  });
}
// ---- 9-10: skip-counting stories ----
/** Grade 2's own skip-counting stories: forward or back by 5, 10 or 100, or how many steps. */
function story9(rnd: Rnd, level: Level, kind: "tens" | "hundreds" | "fives" | "sell" | "rounds" | "both"): Question {
  return re9(() => {
    const N = pick(rnd, NAMES);
    switch (kind) {
      case "tens": { const a = num9(rnd, 210, 949, (x) => o9(x) > 0 && t9(x) <= 5), k = int(rnd, 3, 4), r = a + 10 * k, why = `Count on by tens from ${a}: ${seq9(a + 10, 10, k).join(", ")}.`;
        return nq9(level, `${N} has ${a} beads. ${N} adds 10 beads each day for ${k} days. How many beads does ${N} have then?`, r, [[a + k, `Each day adds 10 beads, not 1. ${why}`], [a + 10, `That is after one day only. ${why}`], [a + 100 * k, `Each day adds 10, not 100. ${why}`], [r + 10, `Count ${k} days. ${why}`]], `${r}. ${why}`); }
      case "hundreds": { const k = int(rnd, 2, 4), a = num9(rnd, 210, 999 - 100 * k, (x) => x % 10 !== 0), r = a + 100 * k, why = `Count on by hundreds from ${a}: ${seq9(a + 100, 100, k).join(", ")}.`;
        return nq9(level, `A library has ${a} books. It gets a box of 100 books each week for ${k} weeks. How many books does it have then?`, r, [[a + k, `Each box holds 100 books, not 1. ${why}`], [a + 10 * k, `Each box holds 100 books, not 10. ${why}`], [a + 100, `That is after one week only. ${why}`], [r + 100, `Count ${k} weeks. ${why}`]], `${r}. ${why}`); }
      case "fives": { const a = 5 * int(rnd, 42, 190), k = int(rnd, 3, 6), r = a + 5 * k, why = `Count on by fives from ${a}: ${seq9(a + 5, 5, k).join(", ")}.`;
        if (r > 999 || t9(r) === t9(a)) return undefined;
        return nq9(level, `${N} saves 5 stamps each week. ${N} has ${a} stamps now. How many stamps will ${N} have in ${k} weeks?`, r, [[a + k, `Each week adds 5 stamps, not 1. ${why}`], [a + 10 * k, `Count by fives, not tens. ${why}`], [r - 5, `Count ${k} weeks. ${why}`], [r + 5, `Count ${k} weeks. ${why}`]], `${r}. ${why}`); }
      case "sell": { const k = int(rnd, 3, 6), a = num9(rnd, 210, 990, (x) => x % 10 !== 0 && t9(x) < k && h9(x) >= 2), r = a - 10 * k, why = `Count back by tens from ${a}: ${seq9(a - 10, -10, k).join(", ")}.`;
        return nq9(level, `A farm has ${a} apples. It sells 10 apples each hour for ${k} hours. How many apples are left?`, r, [[a - k, `Each hour takes 10 apples, not 1. ${why}`], [r + 100, `When you count back past a hundred, the hundreds digit goes down. ${why}`], [a + 10 * k, `The farm sells apples: count back. ${why}`], [r + 10, `Count ${k} hours. ${why}`]], `${r}. ${why}`); }
      case "rounds": { const k = int(rnd, 4, 9), a = num9(rnd, 210, 949, (x) => x % 10 !== 0), b = a + 10 * k;
        if (h9(b) === h9(a) || b > 999) return undefined;
        const why = `Count on by tens from ${a} to ${b}: ${seq9(a + 10, 10, k).join(", ")}. That is ${k} rounds.`;
        return nq9(level, `${N} has ${a} points in a game. Each round gives 10 more points. After how many rounds does ${N} have ${b} points?`, k, [[10 * k, `${10 * k} is how many points ${N} gets. Each round is 10 points. ${why}`], [k + 1, `Do not count the start. ${why}`], [k - 1, `Count every round. ${why}`], [k + 10, `Count the jumps of 10 again. ${why}`]], `${k}. ${why}`); }
      default: { const j = int(rnd, 1, 3), k = int(rnd, 2, 5), a = num9(rnd, 210, 690, (x) => x % 10 !== 0 && t9(x) + k > 9), r = a + 100 * j + 10 * k;
        if (r > 999) return undefined;
        const why = `${H9(j)} more: ${a + 100 * j}. Then count on by tens: ${seq9(a + 100 * j + 10, 10, k).join(", ")}.`;
        return nq9(level, `${N} has ${a} beads. ${N} gets ${pl9(j, "box", "boxes")} of 100 beads and ${pl9(k, "bag", "bags")} of 10 beads. How many beads does ${N} have now?`, r, [[a + 100 * j + k, `Each bag holds 10 beads, not 1. ${why}`], [r - 100, `When the tens pass 9, the hundreds digit goes up. ${why}`], [a + 10 * j + 100 * k, `The boxes hold 100 and the bags hold 10. ${why}`], [a + 100 * j, `Add the bags too. ${why}`]], `${r}. ${why}`); }
    }
  });
}

/** "Start at 734. Count back 2 hundreds, then forward 3 fives. Where do you stop?" */
function backForth9(rnd: Rnd, level: Level): Question {
  return re9(() => {
    const j = int(rnd, 1, 3), k = int(rnd, 2, 5), a = num9(rnd, 100 * j + 210, 989, (x) => x % 5 !== 0), m = a - 100 * j, r = m + 5 * k;
    if (r > 999 || t9(r) === t9(m)) return undefined;
    const why = `Back by hundreds: ${seq9(a - 100, -100, j).join(", ")}. Then on by fives: ${seq9(m + 5, 5, k).join(", ")}.`;
    return nq9(level, `Start at ${a}. Count back ${H9(j)}, then forward ${k} fives. Where do you stop?`, r, [[m - 5 * k, `After the hundreds, count forward, not back. ${why}`], [m + k, `Each five is 5, not 1. ${why}`], [a + 100 * j + 5 * k, `Count back the hundreds first. ${why}`], [a - 10 * j + 5 * k, `Each hundred is 100, not 10. ${why}`]], `${r}. ${why}`);
  });
}
const RULE9: Record<string, string> = { "5": "Count by fives", "10": "Count by tens", "100": "Count by hundreds", "-5": "Count back by fives", "-10": "Count back by tens", "-100": "Count back by hundreds" };
/** "What is the rule? 345, 355, 365, 375" */
function rule9(rnd: Rnd, level: Level, by: number, back: boolean): Question {
  const s = back ? -by : by, a = re9(() => { const x = by === 5 ? 5 * int(rnd, 42, 199) : int(rnd, 210, 989); const l = seq9(x, s, 4); return l.every((y) => y >= 100 && y <= 999) ? x : undefined; }), l = seq9(a, s, 4);
  const right = RULE9[String(s)], why = `Each number is ${by} ${back ? "less" : "more"}: ${l[0]} ${back ? M : "+"} ${by} = ${l[1]}.`;
  const others = [RULE9[String(-s)], ...shuffled(rnd, Object.values(RULE9).filter((x) => x !== right && x !== RULE9[String(-s)]))];
  return textQ(level, `What is the rule? ${l.join(", ")}`, right, others.map((x) => [x, `${x} does not fit. ${why}`]), `${right}. ${why}`);
}
/** "Start at 0 and count by fives. Which number do you say?" (or start at 3 and count by tens). */
function say9(rnd: Rnd, level: Level, s: number): Question {
  const by = s === 0 ? 5 : 10, ok = (x: number) => (x - s) % by === 0, r = num9(rnd, 210, 989, ok);
  const w = new Set<number>(); for (let g = 0; w.size < 3; g++) { const x = num9(rnd, Math.max(210, r - 40), Math.min(989, r + 40), (y) => !ok(y)); w.add(x); }
  const why = s === 0 ? "Counting by fives from 0, every number ends in 0 or 5." : `Counting by tens from ${s}, every number ends in ${s}.`;
  return textQ(level, `Start at ${s} and count by ${by === 5 ? "fives" : "tens"}. Which number do you say?`, String(r), [...w].map((x) => [String(x), `${x} ends in ${o9(x)}: you do not say it. ${why}`]), `${r}. ${why}`, { shuffle: true });
}

const T9 = {
  // 9-1
  units: (rnd: Rnd): Question[] => six((i, level) => [hToT9, tToH9, htToT9, oToT9, sameTens9, (r: Rnd, l: Level) => mixToT9(r, l, true)][i](rnd, level)),
  countTH: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return count9(rnd, level, 10, false, num9(rnd, 210, 959, (x) => o9(x) > 0 && t9(x) <= 5));
      case 1: return count9(rnd, level, 100, false, num9(rnd, 210, 699, (x) => x % 10 !== 0), 4, 1);
      case 2: return count9(rnd, level, 10, false, 100 * int(rnd, 3, 9) - 30 + int(rnd, 1, 9));
      case 3: return countOnTH9(rnd, level, false);
      case 4: return howManyT9(rnd, level);
      default: return countOnTH9(rnd, level, true);
    }
  }),
  // 9-2
  models: (rnd: Rnd): Question[] => six((i, level) => [blocksZero9, blocksPick9, blocksAdd9, rodsToNext9, fewerFlats9, blocksMany9][i](rnd, level)),
  digits: (rnd: Rnd): Question[] => six((i, level) => [digitIn9, digitsSaid9, twoClues9, changeDigit9, riddle9, cards9][i](rnd, level)),
  // 9-3
  values: (rnd: Rnd): Question[] => six((i, level) => [greatestDigit9, valueToDigit9, twoSame9, (r: Rnd, l: Level) => moreWorth9(r, l, false), twoValues9, firstLast9][i](rnd, level)),
  convert: (rnd: Rnd): Question[] => six((i, level) => [twoParts9, (r: Rnd, l: Level) => blankParts9(r, l, false), tensOnes9, (r: Rnd, l: Level) => blankParts9(r, l, true), (r: Rnd, l: Level) => overParts9(r, l, false), (r: Rnd, l: Level) => overParts9(r, l, true)][i](rnd, level)),
  // 9-4
  expanded: (rnd: Rnd): Question[] => six((i, level) => [missHund9, scrambled9, notEqual9, nonStd9, missNonStd9, sameNonStd9][i](rnd, level)),
  wordsToDig: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => wordsTo9(r, l, false), (r: Rnd, l: Level) => wordsTo9(r, l, true), fixWords9, zerosQ9, moreWords9, wordDigit9][i](rnd, level)),
  digToWords: (rnd: Rnd): Question[] => six((i, level) => [missHWord9, digitsToWords9, missEnd9, expToWords9, nameMistake9, nextName9][i](rnd, level)),
  // 9-5
  regroup: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => regroup9(r, l, true), (r: Rnd, l: Level) => regroup9(r, l, false), anotherWay9, tradeRods9, regroupTwo9, notWay9][i](rnd, level)),
  // 9-6
  countOn: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return count9(rnd, level, 1, false, num9(rnd, 210, 989, (x) => o9(x) <= 6));
      case 1: return after9(rnd, level);
      case 2: return count9(rnd, level, 1, false, 100 * int(rnd, 2, 8) + 97);
      case 3: return countMore9(rnd, level, false);
      case 4: return twoMissing9(rnd, level);
      default: return countMore9(rnd, level, true);
    }
  }),
  countTens: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return count9(rnd, level, 10, false, num9(rnd, 210, 959, (x) => o9(x) > 0 && t9(x) <= 6), 4, 2);
      case 1: return whichChanges9(rnd, level);
      case 2: return tensMore9(rnd, level);
      case 3: return count9(rnd, level, 10, false, 100 * int(rnd, 2, 8) + 80 + int(rnd, 1, 9));
      case 4: return listTens9(rnd, level);
      default: return notSaid9(rnd, level);
    }
  }),
  // 9-7
  lines: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return lineQ9(rnd, level, 10, 100 * int(rnd, 2, 8) + 10 * int(rnd, 0, 3), 7, [0, 6], int(rnd, 2, 4), true);
      case 1: return lineQ9(rnd, level, 5, 5 * int(rnd, 41, 185), 7, [0, 6], int(rnd, 2, 4), true);
      case 2: return lineQ9(rnd, level, 10, 100 * int(rnd, 2, 8), 11, [0, 10], int(rnd, 3, 7), true);
      case 3: return lineQ9(rnd, level, 5, 100 * int(rnd, 3, 9) - 20, 9, [0, 8], pick(rnd, [5, 6, 7]), true);
      case 4: { const by = pick(rnd, [5, 10] as const); return lineQ9(rnd, level, by, by * int(rnd, Math.ceil(210 / by), Math.floor(900 / by)), 8, [1, 3], int(rnd, 5, 7), false); }
      default: { const by = pick(rnd, [5, 10] as const); return lineQ9(rnd, level, by, by * int(rnd, Math.ceil(210 / by), Math.floor(900 / by)), 8, [4, 7], int(rnd, 0, 2), false); }
    }
  }),
  countFB: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return count9(rnd, level, 5, false, 5 * re9(() => { const x = int(rnd, 42, 190); return h9(5 * x + 15) === h9(5 * x) ? x : undefined; }));
      case 1: return count9(rnd, level, 10, true, num9(rnd, 240, 999, (x) => o9(x) > 0 && t9(x) >= 3));
      case 2: return count9(rnd, level, 100, true, num9(rnd, 410, 999, (x) => x % 10 !== 0));
      case 3: return count9(rnd, level, 5, true, 100 * int(rnd, 3, 9) + 10);
      case 4: return count9(rnd, level, 10, true, 100 * int(rnd, 3, 9) + 20 + int(rnd, 1, 9));
      default: return backForth9(rnd, level);
    }
  }),
  skip: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return count9(rnd, level, 5, false, 5 * re9(() => { const x = int(rnd, 42, 190); return h9(5 * x + 15) === h9(5 * x) ? x : undefined; }), 4, 2);
      case 1: return rule9(rnd, level, pick(rnd, [10, 100, 5]), false);
      case 2: return count9(rnd, level, 5, false, 100 * int(rnd, 2, 8) + 80, 5, 4);
      case 3: return rule9(rnd, level, pick(rnd, [5, 10]), true);
      case 4: return say9(rnd, level, 0);
      default: return say9(rnd, level, int(rnd, 1, 9));
    }
  }),
  // 9-8, 9-9
  compare: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => cmpTrue9(r, l, false), greaterThan9, (r: Rnd, l: Level) => cmpTrue9(r, l, true), (r: Rnd, l: Level) => sameDigits9(r, l, false), missDigit9, between9][i](rnd, level)),
  order: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => orderList9(r, l, 3, true, false), (r: Rnd, l: Level) => sameDigits9(r, l, true), (r: Rnd, l: Level) => orderList9(r, l, 4, false, false), second9, (r: Rnd, l: Level) => orderList9(r, l, 4, true, true), blankOrder9][i](rnd, level)),
  // 9-10
  stories: (rnd: Rnd): Question[] => six((i, level) => story9(rnd, level, (["tens", "hundreds", "fives", "sell", "rounds", "both"] as const)[i])),
};

// ==== Topic 10: Add Within 1,000 Using Models and Strategies. Grade 1 Topic 16 counts by hundreds and Grade 2 Topic 9
// counts on by tens and hundreds ("Start at 426. Count forward 3 tens, then 2 hundreds"); Topics 3 and 4 add two-digit
// numbers with open number lines, blocks, breaking apart, partial sums and columns. Topic 10 goes further (Common Core
// 2.NBT.B.7, 2.NBT.B.8, 2.NBT.B.9): 10 and 100 added as equations (across a hundred, the number added or the start to
// find, a hundred and some tens at once), open number lines with three-digit jumps (a jump or a stop to find, the next
// hundred first, a whole hundred and a little back), two three-digit numbers in blocks on a place-value mat (without a
// trade, with a trade of cubes, of rods or both, which addition needs a trade), breaking apart a three-digit number,
// expanded form of both numbers (a part of 10 tens or more), column additions with a new ten and a new hundred, three
// numbers, Grade 2's own three-digit stories (one and two steps), missing parts counted on, sentences for stories,
// blocks and number lines, and balanced equations to 1,000 ====
const D10 = (n: number): [number, number, number] => [h9(n), t9(n), o9(n)];
/** Whether adding a and b makes a new ten (the ones make 10 or more) and a new hundred (the tens, with that ten). */
const reg10 = (a: number, b: number) => { const co = o9(a) + o9(b) >= 10; return { co, ct: t9(a) + t9(b) + (co ? 1 : 0) >= 10 }; };
const sum10 = (l: number[]) => l.reduce((x, y) => x + y, 0);
const numsOf10 = (s: string) => (s.match(/\d+/g) ?? []).map(Number);
/** a (hundreds from aH) and b (hundreds from bH; 0 for a two-digit b), every other digit 1 to 9, with the trades asked. */
function pair10(rnd: Rnd, co: boolean, ct: boolean, aH: [number, number] = [2, 6], bH: [number, number] = [1, 3], max = 999): [number, number] {
  return re9(() => {
    const a = 100 * int(rnd, ...aH) + 10 * int(rnd, 1, 9) + int(rnd, 1, 9), b = 100 * int(rnd, ...bH) + 10 * int(rnd, 1, 9) + int(rnd, 1, 9), r = reg10(a, b);
    return r.co === co && r.ct === ct && a + b <= max && a !== b ? ([a, b] as [number, number]) : undefined;
  });
}
/** "Ones: 6 + 8 = 14, a new ten and 4 ones. Tens: 1 + 4 + 5 = 10, a new hundred and 0 tens. Hundreds: 1 + 2 + 3 = 6." */
function why10(a: number, b: number): string {
  const o = o9(a) + o9(b), co = o >= 10 ? 1 : 0, t = t9(a) + t9(b) + co, ct = t >= 10 ? 1 : 0, hs = [ct, h9(a), h9(b)].filter((x) => x > 0);
  return `Ones: ${o9(a)} + ${o9(b)} = ${o}${co ? `, a new ten and ${On9(o - 10)}` : ""}. Tens: ${co ? "1 + " : ""}${t9(a)} + ${t9(b)} = ${t}${ct ? `, a new hundred and ${Tn9(t - 10)}` : ""}. Hundreds: ${hs.join(" + ")}${hs.length > 1 ? ` = ${h9(a) + h9(b) + ct}` : ""}. So ${a + b}.`;
}
/** The usual mistakes in a sum: a new ten or a new hundred left out (or one made where there is none). */
function sumMist10(a: number, b: number): [number, string][] {
  const s = a + b, { co, ct } = reg10(a, b), l: [number, string][] = [];
  if (co && ct) l.push([s - 110, "Both new places are left out: 10 ones make a new ten, and 10 tens make a new hundred."]);
  if (co) l.push([s - 10, `The ones make ${o9(a) + o9(b)}: that is a new ten. Add it to the tens.`]);
  if (ct) l.push([s - 100, `The tens make ${t9(a) + t9(b) + (co ? 1 : 0)} tens: that is a new hundred. Add it to the hundreds.`]);
  if (!co) l.push([s + 10, `There is no new ten: the ones make only ${o9(a) + o9(b)}.`]);
  if (!ct) l.push([s + 100, `There is no new hundred: the tens make only ${t9(a) + t9(b) + (co ? 1 : 0)} tens.`]);
  return l;
}
/** A sum to find, with its usual mistakes first. */
const sumQ10 = (level: Level, question: string, a: number, b: number, more: [number, string][] = [], extra: Partial<Question> = {}) =>
  nq9(level, question, a + b, [...more.map(([x, t]): [number, string] => [x, `${t} ${why10(a, b)}`]), ...sumMist10(a, b).map(([x, t]): [number, string] => [x, `${t} ${why10(a, b)}`])], `${a + b}. ${why10(a, b)}`, extra);
/** An equation to 1,000 with one blank, worked out and checked (as eqQ). */
function eq10(rnd: Rnd, level: Level, eq: string, mist: [number, string][], how: string, pre = "", hi = 1000): Question {
  // the blank's side: the other side's value minus the numbers next to the blank (every sign is +)
  const [l, r] = eq.split(" = "), [bs, os] = l.includes("___") ? [l, r] : [r, l], n = ev(os) - sum10(numsOf10(bs));
  if (n < 0 || n > hi || !holds(fillIn(eq, n)) || eq.includes(M)) throw new Error(`eq10: ${eq}`);
  const f = (o: number) => fillIn(eq, o), big = (o: number) => f(o).split(" = ").some((x) => ev(x) > 1000), cands = [...mist, ...shuffled(rnd, [n + 10, n - 10, n + 1, n - 1, n + 100, n - 100]).map((o): [number, string] => [o, "Check it:"])];
  return numQ(level, pre ? `${pre} ${eq}` : eq, n, cands.filter(([o]) => o >= 0 && o <= hi && !big(o)).map(([o, t]) => [o, `${t} ${sides(f(o))}`]), `${n}. ${how ? `${how} ` : ""}${checked(f(n))}`, { shuffle: true }, hi);
}
const pl2 = (a: number, b: number): CountPic => ({ kind: "place2", a: D10(a), b: D10(b) });
const steps10 = (b: number) => [100 * h9(b), 10 * t9(b), o9(b)].filter((x) => x > 0);
/** Count on from a by the hundreds, the tens and the ones of x: "Count on from 287: 487, 527, then 532." */
const countOn10 = (a: number, x: number) => { const st = steps10(x), stops = st.map((_, i) => a + sum10(st.slice(0, i + 1))); return `Count on from ${a}: ${stops.length > 1 ? `${stops.slice(0, -1).join(", ")}, then ${stops[stops.length - 1]}` : stops[0]}, so ${x}.`; };

// ---- 10-1: adding 10 and 100 ----
/** "463 + 100 = ___" */
function plus100_10(rnd: Rnd, level: Level): Question {
  const a = num9(rnd, 210, 889, (x) => o9(x) > 0 && t9(x) > 0), r = a + 100, why = `100 is 1 hundred: the hundreds digit goes up by 1, from ${h9(a)} to ${h9(r)}. The tens and the ones stay.`;
  return nq9(level, `${a} + 100 = ___`, r, [[a + 10, `${a + 10} adds only 1 ten. ${why}`], [a + 1, `${a + 1} adds only 1 one. ${why}`], [a + 200, `${a + 200} adds 2 hundreds. ${why}`], [a + 110, `${a + 110} adds 1 hundred and 1 ten. ${why}`]], `${r}. ${why}`);
}
/** "463 + 10 = ___" (`cross`: 9 tens, so a new hundred). */
function plus10_10(rnd: Rnd, level: Level, cross: boolean): Question {
  const a = cross ? 100 * int(rnd, 2, 8) + 90 + int(rnd, 1, 9) : num9(rnd, 210, 989, (x) => o9(x) > 0 && t9(x) >= 1 && t9(x) <= 8), r = a + 10;
  const why = cross ? `9 tens and 1 more ten make 10 tens, a new hundred: the hundreds digit goes up from ${h9(a)} to ${h9(r)} and the tens digit becomes 0. The ones stay ${o9(a)}.` : `10 is 1 ten: the tens digit goes up by 1, from ${t9(a)} to ${t9(r)}. The hundreds and the ones stay.`;
  const c: [number, string][] = cross ? [[r - 100, `10 tens make a new hundred: the hundreds digit goes up too. ${why}`], [a + 100, `${a + 100} adds 1 hundred, not 1 ten. ${why}`], [a + 1, `${a + 1} adds only 1 one. ${why}`], [r + 10, `${r + 10} adds 2 tens. ${why}`]]
    : [[a + 100, `${a + 100} adds 1 hundred, not 1 ten. ${why}`], [a + 1, `${a + 1} adds only 1 one. ${why}`], [a + 20, `${a + 20} adds 2 tens. ${why}`], [a + 11, `${a + 11} adds 1 ten and 1 one. ${why}`]];
  return nq9(level, `${a} + 10 = ___`, r, c, `${r}. ${why}`);
}
/** "346 + ___ = 646" (some tens or some hundreds). */
function missAdd10(rnd: Rnd, level: Level): Question {
  const hund = rnd() < 0.5, k = int(rnd, 2, 5), d = (hund ? 100 : 10) * k;
  const a = num9(rnd, 210, 989 - d, (x) => o9(x) > 0 && t9(x) > 0 && (hund || t9(x) + k <= 9)), b = a + d;
  const how = hund ? `From ${a} to ${b} only the hundreds digit changes, from ${h9(a)} to ${h9(b)}: ${H9(k)} more, ${d}.` : `From ${a} to ${b} only the tens digit changes, from ${t9(a)} to ${t9(b)}: ${Tn9(k)} more, ${d}.`;
  return eq10(rnd, level, `${a} + ___ = ${b}`, [[k, `${k} is how much the digit changes, but the digit is ${hund ? "hundreds" : "tens"}.`], [hund ? 10 * k : 100 * k, `Look again at which digit changes: it is the ${hund ? "hundreds" : "tens"} digit.`], [b, `${b} is the total; the blank is the number added.`]], how);
}
/** "___ + 10 = 403" (the start: 10 back across a hundred). */
function start10(rnd: Rnd, level: Level): Question {
  const b = 100 * int(rnd, 3, 9) + int(rnd, 1, 9), r = b - 10, why = `Go back 10 from ${b}: there are 0 tens, so 1 hundred becomes 10 tens and 1 ten goes: ${r}. Check: ${r} + 10 = ${b}.`;
  return nq9(level, `___ + 10 = ${b}`, r, [[b + 10, `That adds 10 again; the start is 10 less than ${b}. ${why}`], [b - 100, `That takes away 100, not 10. ${why}`], [b + 90, `Going back past 0 tens, the hundreds digit goes down too. ${why}`], [b - 1, `That takes away 1, not 10. ${why}`]], `${r}. ${why}`);
}
/** "486 + 130 = ___" (a hundred or more and some tens; the tens pass 9). */
function plusHT10(rnd: Rnd, level: Level): Question {
  return re9(() => {
    const j = int(rnd, 1, 3), k = int(rnd, 2, 8), a = num9(rnd, 210, 890, (x) => o9(x) > 0 && t9(x) + k >= 10), r = a + 100 * j + 10 * k;
    if (r > 999 || j === k) return undefined;
    const why = `${100 * j + 10 * k} is ${H9(j)} and ${Tn9(k)}. ${cap(H9(j))} more: ${a + 100 * j}. ${cap(Tn9(k))} more: the tens pass 9, so a new hundred comes: ${r}.`;
    return nq9(level, `${a} + ${100 * j + 10 * k} = ___`, r, [[r - 100, `The tens make more than 9 tens: that is a new hundred. ${why}`], [a + 10 * j + 100 * k, `That swaps the hundreds and the tens. ${why}`], [a + 100 * j, `The ${Tn9(k)} are left out. ${why}`], [r + 10, `Count the tens again. ${why}`]], `${r}. ${why}`);
  });
}

// ---- 10-2: open number lines ----
const walk10 = (a: number, st: number[]) => st.map((x, i) => `jump ${x} to ${a + sum10(st.slice(0, i + 1))}`).join(", ");
/** "Where does the number line end?" */
function lineEnd10(rnd: Rnd, level: Level, co: boolean, ct: boolean): Question {
  const [a, b] = re9(() => { const p = pair10(rnd, co, ct, [2, 6], [1, 3]); return o9(p[1]) >= 4 ? p : undefined; }), st = steps10(b), why = `Start at ${a}: ${walk10(a, st)}.`;
  return nq9(level, "Where does the number line end?", a + b, [[a + b - o9(b), `The jump of ${o9(b)} is left out. ${why}`], [a + 100 * h9(b) + t9(b) + o9(b), `The jump of ${10 * t9(b)} is ${Tn9(t9(b))}, not ${On9(t9(b))}. ${why}`], ...sumMist10(a, b).map(([x, t]): [number, string] => [x, `${t} ${why}`])], `${a + b}. ${why}`, { pic: open(a, st) });
}
/** "Which addition does the number line show?" (the end shown). */
function lineWhich10(rnd: Rnd, level: Level): Question {
  const [a, b] = re9(() => { const p = pair10(rnd, false, false, [2, 6], [1, 3]); return o9(p[1]) >= 4 && t9(p[1]) !== o9(p[1]) && h9(p[1]) !== t9(p[1]) ? p : undefined; }), st = steps10(b), why = `It starts at ${a}, and the jumps ${st.join(", ")} make ${b}.`;
  const [h, t, o] = D10(b), c = [[100 * h + 10 * o + t, `The jumps are ${10 * t} and ${o}: the tens and the ones are swapped.`], [b - o, `The jump of ${o} is left out.`], [100 * t + 10 * h + o, `The jumps are ${100 * h} and ${10 * t}: the hundreds and the tens are swapped.`], [b + 100, `Count the hundreds jump: it is ${100 * h}.`]];
  return textQ(level, "Which addition does the number line show?", `${a} + ${b}`, c.map(([x, w]) => [`${a} + ${x}`, `${w} ${why}`]), `${a} + ${b}. ${why}`, { pic: open(a, st, { end: true }) });
}
/** "How big is the jump with the question mark?" (the tens or the hundreds jump; the end shown). */
function lineJump10(rnd: Rnd, level: Level): Question {
  const [a, b] = re9(() => { const p = pair10(rnd, true, false, [2, 6], [1, 3]); return o9(p[1]) >= 4 && h9(p[1]) !== t9(p[1]) ? p : undefined; }), st = steps10(b), k = int(rnd, 0, 1), x = st[k], d = k ? t9(b) : h9(b);
  const why = `From ${a} to ${a + b} is ${b} in all. The other jumps are ${st.filter((_, i) => i !== k).join(" and ")}, so this jump is ${x}.`;
  return nq9(level, "How big is the jump with the question mark?", x, [[d, `${d} is the digit, but the jump is ${k ? "tens" : "hundreds"}. ${why}`], [k ? 100 * d : 10 * d, `That is ${k ? "hundreds" : "tens"}, the wrong place. ${why}`], [b, `${b} is all the jumps together. ${why}`], [x + (k ? 10 : 100), `Look at the end again. ${why}`]], `${x}. ${why}`, { pic: open(a, st, { end: true, askStep: k }) });
}
/** "Which number belongs at the stop with no number?" (after the hundreds and the tens; the tens pass 9). */
function lineStop10(rnd: Rnd, level: Level): Question {
  const [a, b] = re9(() => { const p = pair10(rnd, false, true, [2, 6], [1, 3]); return o9(p[1]) >= 4 ? p : undefined; }), st = steps10(b), x = a + st[0] + st[1];
  const why = `Start at ${a}: jump ${st[0]} to ${a + st[0]}, then jump ${st[1]}: the tens pass 9, so ${x}.`;
  return nq9(level, "Which number belongs at the stop with no number?", x, [[x - 100, `The tens make a new hundred. ${why}`], [a + st[1], `The jump of ${st[0]} comes first. ${why}`], [a + b, `${a + b} is the end, after the jump of ${st[2]}. ${why}`], [x + 10, `Count the tens again. ${why}`]], `${x}. ${why}`, { pic: open(a, st, { end: true, hide: [2] }) });
}
/** "Sam adds 145 to 287. The first jump goes to the next hundred. How long is that jump?" */
function lineNextH10(rnd: Rnd, level: Level): Question {
  return re9(() => {
    const a = num9(rnd, 251, 897, (n) => n % 100 >= 51 && o9(n) > 0 && t9(n) < 9), x = 100 - (a % 100), y = 100 * int(rnd, 1, 3) + 10 * int(rnd, 1, 8) + int(rnd, 1, 9), b = x + y, N = pick(rnd, NAMES), nx = a + x;
    if (a + b > 999 || y % 100 === 0) return undefined;
    const why = `${a} needs ${x} more to make ${nx}: ${a} + ${x} = ${nx}.`, digits = 10 * (10 - t9(a)) + (10 - o9(a));
    const c: [number, string][] = [[10 - o9(a), `That reaches the next ten, ${a + 10 - o9(a)}, not the next hundred. ${why}`], [x + 100, `That goes to ${nx + 100}, past the next hundred. ${why}`], [a % 100, `${a % 100} is how far ${a} is past ${nx - 100}. ${why}`], [digits, `Count up to the next hundred: ${digits} goes too far. ${why}`]];
    return nq9(level, `${N} adds ${b} to ${a}. The first jump goes to the next hundred. How long is that jump?`, x, c, `${x}. ${why}`, { pic: open(a, [x, 100 * h9(y), y % 100], { end: true, askStep: 0 }) });
  });
}
/** "Add 298 to 431: jump 300 on, then 2 back. Where do you end?" */
function lineBack10(rnd: Rnd, level: Level): Question {
  return re9(() => {
    const m = int(rnd, 2, 4), k = int(rnd, 1, 4), b = 100 * m - k, a = num9(rnd, 210, 999 - b, (n) => o9(n) >= 1 && t9(n) >= 1), s = a + b;
    if (s > 999 || o9(a) === k) return undefined;
    const why = `${b} is ${k} less than ${100 * m}: jump ${100 * m} to ${a + 100 * m}, then ${k} back to ${s}.`;
    return nq9(level, `Add ${b} to ${a}: jump ${100 * m} on, then ${k} back. Where do you end?`, s, [[a + 100 * m, `Do not forget the jump of ${k} back. ${why}`], [s + 2 * k, `Jump ${k} back, not on. ${why}`], [s - k, `Jump back only ${k}. ${why}`], [s + 10, `Check the jumps again. ${why}`]], `${s}. ${why}`, { pic: open(a, [100 * m, -k]) });
  });
}

// ---- 10-3 and 10-4: blocks on a place-value mat ----
/** "What number do the blocks show in all?" */
function blocksSum10(rnd: Rnd, level: Level, co: boolean, ct: boolean): Question {
  const [a, b] = pair10(rnd, co, ct, [2, 4], [1, 3]), [H, T, O] = [h9(a) + h9(b), t9(a) + t9(b), o9(a) + o9(b)];
  const more: [number, string][] = co || ct ? [] : [[a, `${a} is only the top row. Add both rows.`], ...(T !== O ? [[100 * H + 10 * O + T, "The rods are tens and the cubes are ones: they are swapped."] as [number, string]] : [])];
  return sumQ10(level, "What number do the blocks show in all?", a, b, more, { pic: pl2(a, b) });
}
/** "How many rods are there in all?" */
function rodsAll10(rnd: Rnd, level: Level): Question {
  const [a, b] = pair10(rnd, false, false, [2, 4], [1, 3]), T = t9(a) + t9(b), why = `Count the rods of both rows: ${t9(a)} + ${t9(b)} = ${T} rods.`;
  return nq9(level, "How many rods are there in all?", T, [[10 * T, `Each rod is 10, but the question asks how many rods. ${why}`], [t9(a), `${cap(pl9(t9(a), "rod is", "rods are"))} only the top row. ${why}`], [t9(b), `${cap(pl9(t9(b), "rod is", "rods are"))} only the bottom row. ${why}`], [T + 1, `Count each rod once. ${why}`]], `${T}. ${why}`, { pic: pl2(a, b) }, 99);
}
/** "Which blocks show 243 + 135?" (picture answers). */
function blocksPick10(rnd: Rnd, level: Level): Question {
  const [a, b] = pair10(rnd, false, false, [2, 4], [1, 3]), s = a + b, [H, T, O] = D10(s);
  const opts: Opt[] = [{ label: fl9(H, T, O), pic: blocks9(H, T, O, true), ok: true, why: `${cap(fl9(h9(a), t9(a), o9(a)))} and ${fl9(h9(b), t9(b), o9(b))} together: ${s}.` }];
  const c: [number[], string][] = [[[H, O, T], "The rods and the cubes are swapped"], [[H - h9(b), T, O], `The flats of ${b} are left out`], [[H, T - t9(b), O], `The rods of ${b} are left out`], [[H, T, O - o9(b)], `The cubes of ${b} are left out`], [[H + 1, T, O], "There is 1 flat too many"]];
  for (const [[x, y, z], w] of shuffled(rnd, c)) {
    if (x < 1 || x > 9 || y < 0 || z < 0 || y > 9 || z > 9 || 100 * x + 10 * y + z === s || opts.some((p) => p.label === fl9(x, y, z))) continue;
    opts.push({ label: fl9(x, y, z), pic: blocks9(x, y, z, true), ok: false, why: `${w}: these blocks show ${100 * x + 10 * y + z}, not ${s}.` });
  }
  return pickOne(rnd, level, `Which blocks show ${a} + ${b}?`, opts);
}
/** "The blocks show 324. Which blocks do you add to show 567?" */
function addWhich10(rnd: Rnd, level: Level): Question {
  const [a, b] = re9(() => { const p = pair10(rnd, false, false, [2, 4], [1, 3]); return new Set(D10(p[1])).size === 3 ? p : undefined; }), s = a + b, [h, t, o] = D10(b);
  const why = `${s} has ${h9(s)} flats, ${t9(s)} rods and ${o9(s)} cubes; ${a} has ${h9(a)}, ${t9(a)} and ${o9(a)}. Add what is missing: ${fl9(h, t, o)}.`;
  return textQ(level, `The blocks show ${a}. Which blocks do you add to show ${s}?`, fl9(h, t, o), shuffled(rnd, [[fl9(t, h, o), `The flats and the rods are swapped. ${why}`], [fl9(h, o, t), `The rods and the cubes are swapped. ${why}`], [fl9(h9(s), t9(s), o9(s)), `That is all of ${s}; add only what is missing. ${why}`]]), `${fl9(h, t, o)}. ${why}`, { pic: blocks9(...D10(a)) });
}
/** What a trade needs, said for a correction. */
const tradeSaid10 = (a: number, b: number) => { const { co, ct } = reg10(a, b); return co && ct ? "both a trade of cubes and a trade of rods" : co ? `a trade of 10 cubes for 1 rod (the ones make ${o9(a) + o9(b)})` : ct ? `a trade of 10 rods for 1 flat (the tens make ${t9(a) + t9(b)} tens)` : "no trade"; };
/** "Which addition needs no trade?" or "Which addition needs a trade of 10 rods for 1 flat?" */
function tradeWhich10(rnd: Rnd, level: Level, rods: boolean): Question {
  const others: [boolean, boolean][] = rods ? [[true, false], [false, false], [true, false], [false, false]] : [[true, false], [false, true], [true, true], [true, false]];
  const [a, b] = pair10(rnd, false, rods, [2, 5], [1, 3]), wr = others.map(([x, y]) => pair10(rnd, x, y, [2, 5], [1, 3]));
  return textQ(level, rods ? "Which addition needs a trade of 10 rods for 1 flat?" : "Which addition needs no trade?", `${a} + ${b}`, wr.map(([x, y]) => [`${x} + ${y}`, `${x} + ${y} needs ${tradeSaid10(x, y)}.`]), `${a} + ${b}. It needs ${tradeSaid10(a, b)}.`);
}
/** "Which digit is missing? 243 + 1___5 = 378" (`co`: the ones make a new ten). */
function missDigit10(rnd: Rnd, level: Level, co: boolean): Question {
  const [a, b] = re9(() => { const p = pair10(rnd, co, false, [2, 6], [1, 3]); return t9(p[1]) >= 2 && t9(p[1]) <= 8 ? p : undefined; }), s = a + b, d = t9(b);
  const why = co ? `The ones make ${o9(a) + o9(b)}: a new ten. In the tens, 1 + ${t9(a)} + ${d} = ${t9(s)}, so the digit is ${d}.` : `In the tens, ${t9(a)} and the missing digit make ${t9(s)}: ${t9(a)} + ${d} = ${t9(s)}.`;
  const c: [number, string][] = [[t9(s), `${t9(s)} is the tens digit of the sum. ${why}`], [t9(a), `${t9(a)} is the tens digit of ${a}. ${why}`], ...(co ? [[d + 1, `The new ten from the ones counts in the tens too. ${why}`] as [number, string]] : []), [d - 1, `Check the tens again. ${why}`], [d + 2, `Check the tens again. ${why}`]];
  return nq9(level, `Which digit is missing? ${a} + ${h9(b)}___${o9(b)} = ${s}`, d, c, `${d}. ${why}`, {}, 9);
}
/** "The cubes make 13. Trade 10 cubes for 1 rod. How many cubes are left?" */
function cubesLeft10(rnd: Rnd, level: Level): Question {
  const [a, b] = pair10(rnd, true, false, [2, 4], [1, 3]), O = o9(a) + o9(b), why = `10 of the ${O} cubes become 1 rod: ${O} − 10 = ${O - 10}, so ${pl9(O - 10, "cube is", "cubes are")} left.`;
  return nq9(level, `The cubes make ${O}. Trade 10 cubes for 1 rod. How many cubes are left?`, O - 10, [[O, `Trade first: 10 of them go into the new rod. ${why}`], [10, `The 10 cubes go into the rod; count the others. ${why}`], [1, `1 is the new rod, not the cubes left. ${why}`], [O - 9, `Take away 10 cubes, not 9. ${why}`]], `${O - 10}. ${why}`, { pic: pl2(a, b) }, 20);
}
/** "Trade 10 rods for 1 flat. How many flats are there then?" */
function flatsAfter10(rnd: Rnd, level: Level): Question {
  const [a, b] = pair10(rnd, false, true, [2, 4], [1, 3]), H = h9(a) + h9(b), T = t9(a) + t9(b), why = `${H} flats, and the ${T} rods give 1 more flat: ${H + 1} flats and ${pl9(T - 10, "rod", "rods")}.`;
  return nq9(level, "Trade 10 rods for 1 flat. How many flats are there then?", H + 1, [[H, `The trade gives 1 more flat. ${why}`], [T - 10, `${T - 10} is how many rods are left. ${why}`], [T, `${T} is how many rods there are before the trade. ${why}`], [H + 2, `10 rods make only 1 flat. ${why}`]], `${H + 1}. ${why}`, { pic: pl2(a, b) }, 30);
}
/** "Add 458 and 427 with blocks and make every trade. Which blocks do you have then?" (both trades). */
function afterTrades10(rnd: Rnd, level: Level): Question {
  const [a, b] = re9(() => { const p = pair10(rnd, true, true, [2, 4], [1, 3]); return t9(p[0]) + t9(p[1]) >= 10 ? p : undefined; }), [H, T, O] = [h9(a) + h9(b), t9(a) + t9(b), o9(a) + o9(b)], s = a + b, why = `${O} cubes are 1 rod and ${pl9(O - 10, "cube", "cubes")}; then ${T + 1} rods are 1 flat and ${pl9(T - 9, "rod", "rods")}: ${fl9(...D10(s))}, ${s}.`;
  return textQ(level, `Add ${a} and ${b} with blocks and make every trade. Which blocks do you have then?`, fl9(...D10(s)), shuffled(rnd, [[fl9(H, T, O), `Those are the blocks before any trade. ${why}`], [fl9(H, T + 1, O - 10), `There are still ${T + 1} rods: trade 10 of them for a flat. ${why}`], [fl9(H + 1, T - 10, O), `There are still ${O} cubes: trade 10 of them for a rod. ${why}`]]), `${fl9(...D10(s))}. ${why}`);
}

// ---- 10-4, also: break apart a three-digit number ----
/** "452 + 237 = 452 + 200 + 30 + ___" (`part`: 0 the ones are missing, 2 the hundreds). */
function breakPart10(rnd: Rnd, level: Level, part: 0 | 2): Question {
  const [a, b] = pair10(rnd, false, false, [2, 6], [1, 3], 899), [h, t, o] = D10(b), terms = [100 * h, 10 * t, o].map((x, i) => (2 - i === part ? "___" : String(x)));
  const how = `${b} is ${H9(h)}, ${Tn9(t)} and ${On9(o)}: ${100 * h}, ${10 * t} and ${o}.`;
  const mist: [number, string][] = part === 0 ? [[10 * o, `${b} has ${On9(o)}, worth ${o}.`], [t, `${t} is the tens digit; the ones part is ${o}.`], [o9(a + b), "That is the ones digit of the sum."]]
    : [[h, `${h} is the digit; it is worth ${100 * h}.`], [10 * h, `The ${h} is in the hundreds place: ${100 * h}.`], [b, `${b} is the whole number; the blank is its hundreds part.`]];
  return eq10(rnd, level, `${a} + ${b} = ${a} + ${terms.join(" + ")}`, mist, how);
}
/** "Add 254 to 371 in steps: first 200, then 50, then 4. Where are you after adding 50?" (the tens pass 9). */
function breakSteps10(rnd: Rnd, level: Level): Question {
  const [a, b] = pair10(rnd, false, true, [2, 6], [1, 3]), [h, t, o] = D10(b), x = a + 100 * h + 10 * t, why = `${a} + ${100 * h} = ${a + 100 * h}. Then ${10 * t} more: the tens pass 9, so ${x}.`;
  return nq9(level, `Add ${b} to ${a} in steps: first ${100 * h}, then ${10 * t}, then ${o}. Where are you after adding ${10 * t}?`, x, [[x - 100, `The tens make a new hundred. ${why}`], [a + b, `${a + b} is after the last step, the ${o}. ${why}`], [a + 10 * t, `The ${100 * h} comes first. ${why}`], [a + 100 * h, `That is before the ${10 * t}. ${why}`]], `${x}. ${why}`);
}
/** "Which way breaks apart 243 to add it to 516?" */
function breakWhich10(rnd: Rnd, level: Level): Question {
  const [a, b] = re9(() => { const p = pair10(rnd, false, false, [2, 6], [1, 3]); return t9(p[1]) !== o9(p[1]) ? p : undefined; }), [h, t, o] = D10(b), s = a + b, why = `${b} is ${100 * h}, ${10 * t} and ${o}.`;
  const right = `${a} + ${100 * h} + ${10 * t} + ${o}`;
  const c: [string, string][] = [[`${a} + ${100 * h} + ${t} + ${o}`, `The ${t} is ${Tn9(t)}, worth ${10 * t}. ${why}`], [`${a} + ${10 * h} + ${10 * t} + ${o}`, `The ${h} is ${H9(h)}, worth ${100 * h}. ${why}`], [`${a} + ${100 * h} + ${10 * t} + ${10 * o}`, `The ${o} is ${On9(o)}, worth ${o}. ${why}`], [`${a} + ${100 * h} + ${10 * o} + ${t}`, `The tens and the ones are swapped. ${why}`]];
  return textQ(level, `Which way breaks apart ${b} to add it to ${a}?`, right, shuffled(rnd, c).filter(([x]) => ev(x) !== s), `${right}. ${why} So ${right} = ${s}.`);
}
/** "Add 368 to 457: add 300, then 60, then 8. Where do you end?" (both new places). */
function breakEnd10(rnd: Rnd, level: Level): Question {
  const [a, b] = pair10(rnd, true, true, [2, 6], [1, 3]), [h, t, o] = D10(b), x1 = a + 100 * h, x2 = x1 + 10 * t;
  return sumQ10(level, `Add ${b} to ${a}: add ${100 * h}, then ${10 * t}, then ${o}. Where do you end?`, a, b, [[x2, `${x2} is before the last step, the ${o}.`]]);
}
/** "Make the next hundred: 287 + 145 = 300 + ___" */
function breakNext10(rnd: Rnd, level: Level): Question {
  return re9(() => {
    const a = num9(rnd, 281, 898, (n) => n % 100 >= 81 && o9(n) > 0), x = 100 - (a % 100), b = num9(rnd, 110, 499, (n) => o9(n) > 0 && t9(n) > 0), H = a + x;
    if (a + b > 999 || b - x < 100) return undefined;
    const how = `${a} needs ${x} more to make ${H}. Take that ${x} from ${b}: ${b - x} is left.`;
    return eq10(rnd, level, `${a} + ${b} = ${H} + ___`, [[b + x, `The ${x} is taken from ${b}, not added to it.`], [b, `${x} of ${b} is already in ${H}.`], [x, `${x} makes the hundred; the blank is the rest of ${b}.`]], how, "Make the next hundred:");
  });
}

// ---- 10-5: expanded form and columns ----
const expOf10 = (n: number) => [100 * h9(n), 10 * t9(n), o9(n)];
/** "Which is 342 + 256 in expanded form?" */
function expWhich10(rnd: Rnd, level: Level): Question {
  const [a, b] = re9(() => { const p = pair10(rnd, false, false, [2, 6], [1, 3]); return new Set(D10(p[1])).size === 3 ? p : undefined; }), [x, y] = [expOf10(a), expOf10(b)], s = a + b, why = `${a} is ${x.join(" + ")} and ${b} is ${y.join(" + ")}.`;
  const right = [...x, ...y].join(" + ");
  const c: [string, string][] = [[[...x, y[0], t9(b), y[2]].join(" + "), `The ${t9(b)} of ${b} is ${Tn9(t9(b))}, worth ${y[1]}. ${why}`], [[10 * h9(a), x[1], x[2], ...y].join(" + "), `The ${h9(a)} of ${a} is ${H9(h9(a))}, worth ${x[0]}. ${why}`], [[...x, y[0], y[1], 10 * o9(b)].join(" + "), `The ${o9(b)} of ${b} is ${On9(o9(b))}, worth ${o9(b)}. ${why}`], [[...x, y[0], 10 * o9(b), t9(b)].join(" + "), `The tens and the ones of ${b} are swapped. ${why}`]];
  return textQ(level, `Which is ${a} + ${b} in expanded form?`, right, shuffled(rnd, c).filter(([o]) => ev(o) !== s), `${right}. ${why}`);
}
/** "342 + 256 = 500 + ___ + 8" (`ct`: the tens make 10 tens or more). */
function expTens10(rnd: Rnd, level: Level, ct: boolean): Question {
  const [a, b] = pair10(rnd, false, ct, [2, 6], [1, 3]), [H, T, O] = [h9(a) + h9(b), t9(a) + t9(b), o9(a) + o9(b)];
  const how = `Hundreds: ${100 * h9(a)} + ${100 * h9(b)} = ${100 * H}. Tens: ${10 * t9(a)} + ${10 * t9(b)} = ${10 * T}. Ones: ${o9(a)} + ${o9(b)} = ${O}.`;
  const mist: [number, string][] = ct ? [[10 * T - 100, `${T} tens are ${10 * T}: keep the hundred in it.`], [T, `${T} tens are worth ${10 * T}.`], [10 * T + 10, "Add the tens again."]] : [[T, `${T} tens are worth ${10 * T}.`], [100 * T, `The tens are worth ${10 * T}, not ${100 * T}.`], [10 * T + 10, "Add the tens again."]];
  return eq10(rnd, level, `${a} + ${b} = ${100 * H} + ___ + ${O}`, mist, how);
}
/** "357 + 225 is 500 + 70 + 12. What is the sum?" */
function expSum10(rnd: Rnd, level: Level, co: boolean, ct: boolean): Question {
  const [a, b] = pair10(rnd, co, ct, [2, 6], [1, 3]), [H, T, O] = [h9(a) + h9(b), t9(a) + t9(b), o9(a) + o9(b)];
  return sumQ10(level, `${a} + ${b} is ${100 * H} + ${10 * T} + ${O}. What is the sum?`, a, b, [[100 * H + 10 * T + o9(O), `${O} is 1 ten and ${On9(O - 10)}: the ten goes with the tens.`]].filter(() => co) as [number, string][]);
}
/** "Which addition has the sum 800 + 30 + 4?" */
function expMakes10(rnd: Rnd, level: Level): Question {
  const [a, b] = re9(() => { const p = pair10(rnd, true, true, [2, 5], [1, 3]); return t9(p[0] + p[1]) && o9(p[0] + p[1]) ? p : undefined; }), s = a + b, e = exp9(s), c: [number, number][] = [[a, b - 10], [a - 100, b], [a, b + 10], [a + 10, b + 100], [a - 10, b]];
  return textQ(level, `Which addition has the sum ${e}?`, `${a} + ${b}`, shuffled(rnd, c).filter(([x, y]) => x > 99 && y > 99 && x + y !== s && x + y <= 999).map(([x, y]) => [`${x} + ${y}`, `${x} + ${y} = ${x + y}, not ${s}.`]), `${a} + ${b}. ${why10(a, b)} ${e} is ${s}.`);
}
const colPic10 = (a: number, b: number, o: Partial<Extract<CountPic, { kind: "col" }>> = {}): CountPic => ({ kind: "col", nums: [a, b], below: ["?"], ...o });
const COLQ10 = "Add the ones, then the tens, then the hundreds. What number goes in the box?";
/** A column addition to work out (`carry`: the new ten shown over the tens). */
function colSum10(rnd: Rnd, level: Level, co: boolean, ct: boolean, carry = false): Question {
  const [a, b] = pair10(rnd, co, ct, [2, 6], [1, 3]);
  return sumQ10(level, COLQ10, a, b, [], { pic: colPic10(a, b, carry ? { carry: 1 } : {}) });
}
/** "The tens make 12 tens. Which number goes in the small box over the hundreds?" */
function carryH10(rnd: Rnd, level: Level): Question {
  const [a, b] = pair10(rnd, rnd() < 0.5, true, [2, 6], [1, 3]), { co } = reg10(a, b), T = t9(a) + t9(b) + (co ? 1 : 0), why = `${T} tens are 1 hundred and ${Tn9(T - 10)}: write ${T - 10} under the tens and the new hundred, 1, in the box.`;
  return nq9(level, `The tens make ${T} tens. Which number goes in the small box over the hundreds?`, 1, [[T, `${T} is all the tens; only the new hundred goes in the box. ${why}`], [T - 10, `${T - 10} is the tens digit of the sum. ${why}`], [0, `The tens make 10 tens or more: there is a new hundred. ${why}`], [2, `${T} tens make only 1 new hundred. ${why}`]], `1. ${why}`, { pic: colPic10(a, b, { below: [], carryH: "?", ...(co ? { carry: 1 } : {}) }) }, 20);
}
/** "Kai adds in columns and writes 724. What is the right sum?" */
function colFix10(rnd: Rnd, level: Level): Question {
  const [a, b] = pair10(rnd, true, true, [2, 6], [1, 3]), s = a + b, ten = rnd() < 0.5, w = ten ? s - 10 : s - 100, N = pick(rnd, NAMES);
  return sumQ10(level, `${N} adds in columns and writes ${w}. What is the right sum?`, a, b, [[w, `${w} is ${N}'s sum: the new ${ten ? "ten from the ones" : "hundred from the tens"} is missing.`]], { pic: colPic10(a, b, { below: [w] }) });
}
/** "468 + 235 + 47 = ___" */
function three3n10(rnd: Rnd, level: Level): Question {
  return re9(() => {
    const a = num9(rnd, 210, 599, (n) => o9(n) > 0 && t9(n) > 0), b = num9(rnd, 110, 299, (n) => o9(n) > 0 && t9(n) > 0), c = int(rnd, 21, 89), s = a + b + c;
    if (s > 999 || c % 10 === 0 || o9(a) + o9(b) + o9(c) < 10) return undefined;
    const why = `${a} + ${b} = ${a + b}, then ${a + b} + ${c} = ${s}.`;
    return nq9(level, `${a} + ${b} + ${c} = ___`, s, [[a + b, `The ${c} is left out. ${why}`], [s - 10, `The ones make a new ten. ${why}`], [s - 100, `Count the hundreds again. ${why}`], [s + 10, `Count the tens again. ${why}`]], `${s}. ${why}`);
  });
}
/** "Which two numbers add up to 734?" */
function whichTwo10(rnd: Rnd, level: Level): Question {
  const [a, b] = pair10(rnd, true, true, [2, 5], [1, 3]), s = a + b, c: [number, number][] = [[a, b - 10], [a - 100, b], [a, b + 10], [a + 10, b + 100], [a - 10, b]];
  return textQ(level, `Which two numbers add up to ${s}?`, `${a} and ${b}`, shuffled(rnd, c).filter(([x, y]) => x > 99 && y > 99 && x + y !== s && x + y <= 999).map(([x, y]) => [`${x} and ${y}`, `${x} + ${y} = ${x + y}, not ${s}.`]), `${a} and ${b}. ${why10(a, b)}`);
}

// ---- 10-6 and 10-7: Grade 2's own three-digit stories (none of the earlier sentences), sentences, balanced equations ----
type S10 = { text: string; known: number[]; ans: number; why: string; mist: [number, string][] };
/** A story: "add" (some come), "join" (two kinds together), "more" (more than), "three" (three days), "both" (more than,
 * then in all). The numbers have the trades asked. */
function story10(rnd: Rnd, kind: "add" | "join" | "more" | "three" | "both", co: boolean, ct: boolean): S10 {
  const [N, M] = shuffled(rnd, NAMES);
  switch (kind) {
    case "add": case "join": case "more": {
      const [a, b] = pair10(rnd, co, ct, [2, 6], [1, 3]), s = a + b, w = why10(a, b);
      const text = kind === "add" ? pick(rnd, [`A library has ${a} books. It gets ${b} new books. How many books does it have now?`, `A park has ${a} trees. Workers plant ${b} more trees. How many trees does the park have now?`])
        : kind === "join" ? pick(rnd, [`A school has ${a} girls and ${b} boys. How many children are in the school?`, `A farm has ${a} hens and ${b} ducks. How many birds are on the farm?`])
        : `${N} has ${a} stamps. ${M} has ${b} more stamps than ${N}. How many stamps does ${M} have?`;
      const mist: [number, string][] = kind === "more" ? [[a, `${a} is what ${N} has; ${M} has ${b} more.`], ...(a - b >= 100 ? [[a - b, `${M} has more, so add.`] as [number, string]] : [])] : a - b >= 100 ? [[a - b, "Both amounts are put together, so add."]] : [];
      return { text, known: [a, b], ans: s, why: w, mist: [...mist, ...sumMist10(a, b)] };
    }
    case "three": {
      return re9(() => {
        const a = num9(rnd, 210, 499, (n) => o9(n) > 0 && t9(n) > 0), b = num9(rnd, 110, 299, (n) => o9(n) > 0 && t9(n) > 0), c = num9(rnd, 110, 299, (n) => o9(n) > 0 && t9(n) > 0), s = a + b + c;
        if (s > 999 || b === c || o9(a) + o9(b) + o9(c) < 10) return undefined;
        return { text: `A shop sells ${a} kites on Monday, ${b} on Tuesday and ${c} on Wednesday. How many kites does it sell in all?`, known: [a, b, c], ans: s, why: `${a} + ${b} = ${a + b}, then ${a + b} + ${c} = ${s}.`, mist: [[a + b, `The ${c} kites of Wednesday are left out.`], [s - 10, "The ones make a new ten."], [s - 100, "Count the hundreds again."], [s + 10, "Count the tens again."]] as [number, string][] };
      });
    }
    default: {
      return re9(() => {
        const a = num9(rnd, 210, 350, (n) => o9(n) > 0 && t9(n) > 0), b = num9(rnd, 110, 290, (n) => o9(n) > 0 && t9(n) > 0), m = a + b, s = a + m;
        if (s > 999 || !reg10(a, m).co && !reg10(a, m).ct) return undefined;
        return { text: `${N} reads ${a} pages. ${M} reads ${b} more pages than ${N}. How many pages do they read in all?`, known: [a, b], ans: s, why: `${M} reads ${a} + ${b} = ${m} pages. In all: ${a} + ${m} = ${s}.`, mist: [[m, `${m} is what ${M} reads; add ${N}'s ${a} pages too.`], [a + b, `${M} reads ${b} more than ${N}: first find ${M}'s pages, ${m}.`], [s - 10, "The ones make a new ten."], [s - 100, "Count the hundreds again."]] as [number, string][] };
      });
    }
  }
}
function storyQ10(rnd: Rnd, level: Level, kind: Parameters<typeof story10>[1], co: boolean, ct: boolean): Question {
  const st = story10(rnd, kind, co, ct);
  return nq9(level, st.text, st.ans, st.mist.map(([x, t]): [number, string] => [x, `${t} ${st.why}`]), `${st.ans}. ${st.why}`);
}
/** Sentences that do not tell a story (or a picture): false sums, other numbers, a number left out. */
function sentQ10(level: Level, question: string, known: number[], ans: number, why: string, extra: Partial<Question> = {}): Question {
  const right = `${known.join(" + ")} = ${ans}`, last = known[known.length - 1], [h, t, o] = D10(last), sw = 100 * h + 10 * o + t, k0 = known.slice(0, -1);
  const both = reg10(known[0], known[1]).co && reg10(known[0], known[1]).ct && known.length === 2;
  const c: [string, string][] = [...(both ? [[`${known.join(" + ")} = ${ans - 110}`, `It is false: ${known.join(" + ")} = ${ans}, not ${ans - 110}.`] as [string, string]] : []), [`${known.join(" + ")} = ${ans - 10}`, `It is false: ${known.join(" + ")} = ${ans}, not ${ans - 10}.`], [`${known.join(" + ")} = ${ans + 10}`, `It is false: ${known.join(" + ")} = ${ans}, not ${ans + 10}.`], [`${known.join(" + ")} = ${ans - 100}`, `It is false: ${known.join(" + ")} = ${ans}, not ${ans - 100}.`], [`${known.join(" + ")} = ${ans + 100}`, `It is false: ${known.join(" + ")} = ${ans}, not ${ans + 100}.`]];
  if (t !== o && sum10(k0) + sw <= 999) c.unshift([`${[...k0, sw].join(" + ")} = ${sum10(k0) + sw}`, `It is true, but it has ${sw}, not ${last}.`]);
  if (known.length === 3) c.unshift([`${known[0]} + ${known[1]} = ${known[0] + known[1]}`, `It is true, but it leaves out ${known[2]}.`]);
  const f0 = known[0], s0 = 100 * h9(f0) + 10 * o9(f0) + t9(f0), r0 = [s0, ...known.slice(1)];
  if (s0 !== f0) c.push([`${r0.join(" + ")} = ${sum10(r0)}`, `It is true, but it has ${s0}, not ${f0}.`]);
  c.push([`${known.join(" + ")} = ${ans - 1}`, `It is false: ${known.join(" + ")} = ${ans}, not ${ans - 1}.`]);
  return textQ(level, question, right, c.filter(([x]) => x !== right && Math.max(...numsOf10(x)) <= 999), `${right}. ${why}`, extra);
}
function sentStory10(rnd: Rnd, level: Level, kind: "add" | "join" | "more" | "three", co: boolean, ct: boolean): Question {
  const st = story10(rnd, kind, co, ct);
  return sentQ10(level, `${st.text} Which addition sentence tells the story?`, st.known, st.ans, st.why);
}
function sentBlocks10(rnd: Rnd, level: Level): Question {
  const [a, b] = pair10(rnd, false, false, [2, 4], [1, 3]);
  return sentQ10(level, "Which addition sentence matches the blocks?", [a, b], a + b, `The top row shows ${a} and the bottom row ${b}. ${why10(a, b)}`, { pic: pl2(a, b) });
}
function sentLine10(rnd: Rnd, level: Level): Question {
  const [a, b] = re9(() => { const p = pair10(rnd, true, false, [2, 6], [1, 3]); return o9(p[1]) >= 4 ? p : undefined; }), st = steps10(b);
  return sentQ10(level, "Which addition sentence matches the number line?", [a, b], a + b, `It starts at ${a}; the jumps ${st.join(", ")} make ${b}; it ends at ${a + b}.`, { pic: open(a, st, { end: true }) });
}
/** "Complete" and "balance": a blank anywhere, counted on or worked out side by side. */
const absDig10 = (c: number, a: number) => 100 * Math.abs(h9(c) - h9(a)) + 10 * Math.abs(t9(c) - t9(a)) + Math.abs(o9(c) - o9(a));
function missPart10(rnd: Rnd, level: Level, form: "after" | "before" | "hund" | "three", co: boolean, ct: boolean): Question {
  if (form === "hund") {
    const a = num9(rnd, 210, 780, (n) => n % 10 > 0 && t9(n) > 0), c = 100 * (h9(a) + int(rnd, 1, 2)), x = c - a;
    return eq10(rnd, level, `${a} + ___ = ${c}`, [[absDig10(c, a), `Each place was taken smaller from bigger, but ${c} has 0 tens and 0 ones: count on instead.`], [c, `${c} is the total; the blank is the part added.`], [x + 100, "That counts one hundred too many."]], `${countOn10(a, x)}`);
  }
  if (form === "three") {
    return re9(() => {
      const a = num9(rnd, 210, 499, (n) => o9(n) > 0 && t9(n) > 0), d = int(rnd, 21, 89), x = num9(rnd, 110, 299, (n) => o9(n) > 0 && t9(n) > 0), c = a + x + d;
      if (c > 999 || d % 10 === 0) return undefined;
      return eq10(rnd, level, `${a} + ___ + ${d} = ${c}`, [[c - a, `The ${d} is not taken away yet.`], [x + d, `The ${d} is in the sentence already.`], [c, `${c} is the total; the blank is a part.`]], `${a} + ${d} = ${a + d}. ${countOn10(a + d, x)}`);
    });
  }
  const [a, x] = pair10(rnd, co, ct, [2, 6], [1, 3]), c = a + x, [k, u] = form === "after" ? [a, x] : [x, a];
  const mist: [number, string][] = [[absDig10(c, k), "Each place was taken smaller from bigger; when a place of the total is smaller, count on instead."], [c, `${c} is the total; the blank is a part.`], [u + 10, co ? "Count on again: the ones make a new ten." : "Count the tens again."]];
  return eq10(rnd, level, form === "after" ? `${a} + ___ = ${c}` : `___ + ${x} = ${c}`, mist, countOn10(k, u));
}
/** Balanced equations to 1,000. */
function balance10(rnd: Rnd, level: Level, form: 0 | 1 | 2 | 3 | 4 | 5): Question {
  return re9(() => {
    const a = num9(rnd, 210, 690, (n) => o9(n) > 0 && t9(n) > 0), b = num9(rnd, 110, 299, (n) => o9(n) > 0 && t9(n) > 0), s = a + b;
    if (s > 999) return undefined;
    switch (form) {
      case 0: return eq10(rnd, level, `${a} + ${b} = ${b} + ___`, [[s, `${s} is what each side makes; the blank is one number.`], [b, "The blank needs the other number."]], `The same two numbers in any order make the same sum.`);
      case 1: { const j = int(rnd, 2, 3), a2 = a + 100; if (a2 + 100 * (j - 1) > 999) return undefined; return eq10(rnd, level, `${a} + ${100 * j} = ${a2} + ___`, [[100 * j, `${100 * j} is copied; ${a2} is already 100 more than ${a}.`], [100 * j + 100, "When one number is 100 more, the other must be 100 less, not more."], [a + 100 * j, `${a + 100 * j} is what each side makes.`]], `${a2} is 100 more than ${a}, so the blank is 100 less than ${100 * j}.`); }
      case 2: { const k = int(rnd, 2, 5), a2 = a + 10 * k; if (t9(b) < k) return undefined; return eq10(rnd, level, `${a} + ${b} = ${a2} + ___`, [[b, `${b} is copied; ${a2} is already ${10 * k} more than ${a}.`], [b + 10 * k, `When one number is ${10 * k} more, the other must be ${10 * k} less.`], [s, `${s} is what each side makes.`]], `${a2} is ${10 * k} more than ${a}, so the blank is ${10 * k} less than ${b}.`); }
      case 3: { const d = int(rnd, 3, 9), b2 = b - d; return eq10(rnd, level, `${a} + ${b} = ___ + ${b2}`, [[a - d, `${b2} is ${d} less than ${b}, so the blank must be ${d} more, not less.`], [a, `${a} is copied; ${b2} is ${d} less than ${b}.`], [s, `${s} is what each side makes.`]], `${b2} is ${d} less than ${b}, so the blank is ${d} more than ${a}.`); }
      case 4: { const c = 100 * (h9(a) + 1), x = s - c; if (x < 100 || !reg10(a, b).co) return undefined; return eq10(rnd, level, `${a} + ${b} = ${c} + ___`, [[s, `${s} is the left side's total, not the blank.`], [b + c - a, `${c} is ${c - a} more than ${a}, so the blank is ${c - a} less than ${b}, not more.`], [x - 10, "The ones of the left side make a new ten."]], `${a} + ${b} = ${s}. ${countOn10(c, x)}`); }
      default: { const c = num9(rnd, 210, 690, (n) => o9(n) > 0 && t9(n) > 0 && n !== a), e = s - c; if (e < 110 || e > 899 || e === b || !reg10(c, e).co) return undefined; return eq10(rnd, level, `___ + ${b} = ${c} + ${e}`, [[s, `${s} is what each side makes, not the blank.`], [c, `${c} is copied from the other side.`], [e, `${e} is copied from the other side.`]], `${c} + ${e} = ${s}. ${countOn10(b, a)}`); }
    }
  });
}

const T10 = {
  // 10-1
  ten100: (rnd: Rnd): Question[] => six((i, level) => [plus100_10, (r: Rnd, l: Level) => plus10_10(r, l, false), (r: Rnd, l: Level) => plus10_10(r, l, true), missAdd10, start10, plusHT10][i](rnd, level)),
  // 10-2
  lines: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => lineEnd10(r, l, false, false), lineWhich10, lineJump10, lineStop10, lineNextH10, lineBack10][i](rnd, level)),
  // 10-3, 10-4
  modNo: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => blocksSum10(r, l, false, false), rodsAll10, blocksPick10, addWhich10, (r: Rnd, l: Level) => tradeWhich10(r, l, false), (r: Rnd, l: Level) => missDigit10(r, l, false)][i](rnd, level)),
  modR: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => blocksSum10(r, l, true, false), cubesLeft10, flatsAfter10, (r: Rnd, l: Level) => tradeWhich10(r, l, true), (r: Rnd, l: Level) => blocksSum10(r, l, true, true), afterTrades10][i](rnd, level)),
  breakApart: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => breakPart10(r, l, 0), (r: Rnd, l: Level) => breakPart10(r, l, 2), breakSteps10, breakWhich10, breakEnd10, breakNext10][i](rnd, level)),
  // 10-5
  expanded: (rnd: Rnd): Question[] => six((i, level) => [expWhich10, (r: Rnd, l: Level) => expTens10(r, l, false), (r: Rnd, l: Level) => expSum10(r, l, true, false), (r: Rnd, l: Level) => expTens10(r, l, true), (r: Rnd, l: Level) => expSum10(r, l, true, true), expMakes10][i](rnd, level)),
  columns: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => colSum10(r, l, false, false), (r: Rnd, l: Level) => colSum10(r, l, true, false, true), carryH10, (r: Rnd, l: Level) => missDigit10(r, l, true), (r: Rnd, l: Level) => colSum10(r, l, true, true), colFix10][i](rnd, level)),
  mixed: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = pair10(rnd, false, false); return sumQ10(level, `${a} + ${b} = ___`, a, b); }
      case 1: { const [a, b] = pair10(rnd, true, false, [2, 8], [0, 0]); return sumQ10(level, `${a} + ${b} = ___`, a, b); }
      case 2: { const [a, b] = pair10(rnd, false, true); return sumQ10(level, `${a} + ${b} = ___`, a, b); }
      case 3: return three3n10(rnd, level);
      case 4: { const [a, b] = pair10(rnd, true, true); return sumQ10(level, `${a} + ${b} = ___`, a, b); }
      default: return whichTwo10(rnd, level);
    }
  }),
  // 10-6
  word: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return storyQ10(rnd, level, "add", false, false);
      case 1: return storyQ10(rnd, level, "join", false, false);
      case 2: return storyQ10(rnd, level, "more", true, false);
      case 3: return storyQ10(rnd, level, "add", false, true);
      case 4: return storyQ10(rnd, level, "three", true, true);
      default: return storyQ10(rnd, level, "both", true, true);
    }
  }),
  complete: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return missPart10(rnd, level, "after", false, false);
      case 1: return missPart10(rnd, level, "before", false, false);
      case 2: return missPart10(rnd, level, "hund", false, false);
      case 3: return missPart10(rnd, level, "after", true, false);
      case 4: return missPart10(rnd, level, "before", true, true);
      default: return missPart10(rnd, level, "three", true, true);
    }
  }),
  // 10-7
  writeSent: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return sentBlocks10(rnd, level);
      case 1: return sentStory10(rnd, level, "join", false, false);
      case 2: return sentStory10(rnd, level, "add", true, false);
      case 3: return sentLine10(rnd, level);
      case 4: return sentStory10(rnd, level, "three", true, true);
      default: return sentStory10(rnd, level, "more", true, true);
    }
  }),
  balance: (rnd: Rnd): Question[] => six((i, level) => balance10(rnd, level, ([0, 1, 2, 3, 4, 5] as const)[i])),
};

// ==== Topic 11: Subtract Within 1,000 Using Models and Strategies. Grade 1 subtracts tens and two-digit numbers to 100;
// Grade 2 Topics 5 and 6 subtract two-digit numbers (open lines, a broken rod, columns), Topic 9 counts back by tens and
// hundreds, and Topic 10 adds within 1,000. Topic 11 goes further (Common Core 2.NBT.B.7, 2.NBT.B.8, 2.NBT.B.9,
// 2.OA.A.1): tens and hundreds taken away as equations (across a hundred, the number taken or the start to find, hundreds
// and tens at once), breaking apart the number taken away (its parts, the steps, back to a hundred first), open number
// lines going back (a jump or a stop to find, counting on to subtract, a whole hundred back and a little on), blocks on
// a mat with the blocks taken crossed out (without a break, with a broken rod, a broken flat or both), expanded form
// place by place (renaming a number with a broken ten or hundred), subtraction across zeros, a child's wrong difference
// explained, Grade 2's own three-digit stories (take from, take apart, compare, fewer, the change unknown, two steps),
// missing numbers anywhere, sentences for stories, blocks and number lines, and balanced subtraction equations ====
/** Whether a − b breaks a ten (the ones on top are fewer) and a hundred (the tens on top, after that, are fewer). */
const reg11 = (a: number, b: number) => { const ten = o9(a) < o9(b); return { ten, hund: t9(a) - (ten ? 1 : 0) < t9(b) }; };
/** a (hundreds from aH) and b (hundreds from bH; 0 for a two-digit b), every other digit 1 to 9, with the breaks asked
 *  and a difference of at least `min`. */
function pair11(rnd: Rnd, ten: boolean, hund: boolean, aH: [number, number] = [3, 8], bH: [number, number] = [1, 3], min = 100): [number, number] {
  return re9(() => {
    const a = 100 * int(rnd, ...aH) + 10 * int(rnd, 1, 9) + int(rnd, 1, 9), b = 100 * int(rnd, ...bH) + 10 * int(rnd, 1, 9) + int(rnd, 1, 9), r = reg11(a, b);
    return r.ten === ten && r.hund === hund && a - b >= min && o9(a - b) > 0 && t9(a - b) > 0 ? ([a, b] as [number, number]) : undefined;
  });
}
/** "Ones: 3 is less than 8: break a ten, 13 − 8 = 5. Tens: 4 − 1 = 3 after the break; 3 − 2 = 1. Hundreds: 6 − 2 = 4." */
function why11(a: number, b: number): string {
  const { ten, hund } = reg11(a, b), d = a - b, [ha, ta, oa] = D10(a), [hb, tb, ob] = D10(b), [hd, td, od] = D10(d);
  const hs = (h: number) => (hb ? `${h} − ${hb} = ${hd}` : `${H9(h)} ${h === 1 ? "stays" : "stay"}`);
  if (ten && ta === 0) return `Ones: ${oa} is less than ${ob}, and there are 0 tens: break a hundred into 10 tens, then a ten into 10 ones: 9 tens and ${oa + 10} ones. Ones: ${oa + 10} − ${ob} = ${od}. Tens: 9 − ${tb} = ${td}. Hundreds: ${ha} − 1 = ${ha - 1} after the break; ${hs(ha - 1)}. So ${d}.`;
  const ones = ten ? `Ones: ${oa} is less than ${ob}: break a ten, ${oa + 10} − ${ob} = ${od}.` : `Ones: ${oa} − ${ob} = ${od}.`;
  const t1 = ta - (ten ? 1 : 0), tens = `Tens: ${ten ? `${ta} − 1 = ${t1} after the break; ` : ""}${hund ? `${t1} is less than ${tb}: break a hundred, ${t1 + 10} − ${tb} = ${td}.` : `${t1} − ${tb} = ${td}.`}`;
  return `${ones} ${tens} Hundreds: ${hund ? `${ha} − 1 = ${ha - 1} after the break; ` : ""}${hs(ha - (hund ? 1 : 0))}. So ${d}.`;
}
/** Each smaller digit taken from the bigger one, place by place (the slip of a child who never breaks a ten). */
const absDig11 = (a: number, b: number) => absDig10(a, b);
/** The usual mistakes in a difference: a break never made, a broken place still counted, a break made where none is. */
function difMist11(a: number, b: number): [number, string][] {
  const d = a - b, { ten, hund } = reg11(a, b), l: [number, string][] = [];
  if (ten || hund) l.push([absDig11(a, b), "Each smaller digit was taken from the bigger one. When the top digit is smaller, break a ten or a hundred."]);
  if (ten) l.push([d + 10, "A ten was broken for the ones, so the tens have 1 ten fewer."]);
  if (hund) l.push([d + 100, "A hundred was broken for the tens, so the hundreds have 1 hundred fewer."]);
  if (ten && hund) l.push([d + 110, "Both broken places still count: the tens and the hundreds each have 1 fewer."]);
  if (!ten) l.push([d - 10, `No ten needs breaking: ${pl9(o9(a), "one is", "ones are")} enough to take ${o9(b)}.`]);
  if (!hund) l.push([d - 100, "No hundred needs breaking: there are enough tens."]);
  if (t9(d) !== o9(d)) l.push([100 * h9(d) + 10 * o9(d) + t9(d), "The tens and the ones are swapped."]);
  return l;
}
/** A difference to find, with its usual mistakes first. */
const difQ11 = (level: Level, question: string, a: number, b: number, more: [number, string][] = [], extra: Partial<Question> = {}) =>
  nq9(level, question, a - b, [...more, ...difMist11(a, b)].map(([x, t]): [number, string] => [x, `${t} ${why11(a, b)}`]), `${a - b}. ${why11(a, b)}`, extra);
/** No side goes below 0 on the way, and no side passes 1,000. */
const ok11 = (eq: string) => eq.split(" = ").every((s) => { const w = s.trim().split(" "); let r = Number(w[0]); for (let i = 1; i < w.length; i += 2) { r += (w[i] === "+" ? 1 : -1) * Number(w[i + 1]); if (r < 0) return false; } return r <= 1000 && Number(w[0]) <= 1000; });
/** An equation to 1,000 with one blank (+ and −), worked out and checked; the blank is found from two tries. */
function eq11(rnd: Rnd, level: Level, eq: string, mist: [number, string][], how: string, pre = "", hi = 1000): Question {
  const g = (x: number) => { const [l, r] = fillIn(eq, x).split(" = "); return ev(l) - ev(r); }, k = g(1) - g(0), n = -g(0) / k;
  if (!Number.isInteger(n) || n < 0 || n > hi || !holds(fillIn(eq, n)) || !ok11(fillIn(eq, n))) throw new Error(`eq11: ${eq}`);
  const f = (o: number) => fillIn(eq, o), cands = [...mist, ...shuffled(rnd, [n + 10, n - 10, n + 1, n - 1, n + 100, n - 100]).map((o): [number, string] => [o, "Check it:"])];
  return numQ(level, pre ? `${pre} ${eq}` : eq, n, cands.filter(([o]) => o >= 0 && o <= hi && ok11(f(o))).map(([o, t]) => [o, `${t} ${sides(f(o))}`]), `${n}. ${how ? `${how} ` : ""}${checked(f(n))}`, { shuffle: true }, hi);
}
/** The blocks of a with b crossed out, a ten or a hundred broken where the subtraction needs it. */
const ps11 = (a: number, b: number): CountPic => { const { ten, hund } = reg11(a, b); return { kind: "placeSub", a: D10(a), away: D10(b), ...(ten || hund ? { brk: [hund, ten] as [boolean, boolean] } : {}) }; };
/** Count on from b to a by the next hundred, the hundreds and the rest: "Count on from 387: 400, 600, then 612." */
const countOn11 = (b: number, a: number) => {
  const nx = 100 * (h9(b) + 1);
  if (a <= nx) return `Count on from ${b} to ${a}: ${a - b}.`;
  const m = h9(a - nx), j = [nx - b, 100 * m, a - nx - 100 * m].filter((v) => v > 0), stops = [nx, nx + 100 * m, a].filter((v, i, l) => !i || v !== l[i - 1]);
  return `Count on from ${b}: ${stops.join(", ")}. The jumps ${j.join(", ")} make ${a - b}.`;
};

// ---- 11-1: taking away tens and hundreds ----
/** "746 − 300 = ___" */
function minusH11(rnd: Rnd, level: Level): Question {
  const k = int(rnd, 1, 3), a = num9(rnd, 100 * (k + 2) + 11, 989, (x) => o9(x) > 0 && t9(x) > 0), r = a - 100 * k, why = `${100 * k} is ${H9(k)}: the hundreds digit goes down by ${k}, from ${h9(a)} to ${h9(r)}. The tens and the ones stay.`;
  return nq9(level, `${a} − ${100 * k} = ___`, r, [[a - 10 * k, `${a - 10 * k} takes away only ${Tn9(k)}. ${why}`], [a - k, `${a - k} takes away only ${On9(k)}. ${why}`], [r - 100, `${r - 100} takes away ${H9(k + 1)}. ${why}`], [r - 10, `${r - 10} takes away 1 ten too many. ${why}`]], `${r}. ${why}`);
}
/** "746 − 30 = ___" (`cross`: fewer tens than taken, so a hundred is broken). */
function minusT11(rnd: Rnd, level: Level, cross: boolean): Question {
  return re9(() => {
    const k = int(rnd, 2, 6), a = num9(rnd, 211, 989, (x) => o9(x) > 0 && (cross ? t9(x) < k : t9(x) >= k + 1)), r = a - 10 * k;
    const why = cross ? `${t9(a)} tens are fewer than ${k}: break a hundred, ${t9(a) + 10} tens − ${k} tens = ${t9(r)} tens. The hundreds go from ${h9(a)} to ${h9(r)}; the ones stay ${o9(a)}.` : `${10 * k} is ${Tn9(k)}: the tens digit goes down by ${k}, from ${t9(a)} to ${t9(r)}. The hundreds and the ones stay.`;
    const c: [number, string][] = cross ? [[r + 100, `A hundred was broken: the hundreds digit goes down too. ${why}`], [100 * h9(a) + 10 * (k - t9(a)) + o9(a), `${k} − ${t9(a)} takes the top digit from the bottom one. ${why}`], [a - 100 * k, `That takes away ${H9(k)}, not ${Tn9(k)}. ${why}`], [r - 10, `Count the tens again. ${why}`]]
      : [[a - 100 * k, `${a - 100 * k} takes away ${H9(k)}, not ${Tn9(k)}. ${why}`], [a - k, `${a - k} takes away only ${On9(k)}. ${why}`], [r - 10, `${r - 10} takes away ${Tn9(k + 1)}. ${why}`], [r + 10, `${r + 10} takes away ${Tn9(k - 1)}. ${why}`]];
    return r < 100 ? undefined : nq9(level, `${a} − ${10 * k} = ___`, r, c, `${r}. ${why}`);
  });
}
/** "746 − ___ = 446" (some tens or some hundreds). */
function missTake11(rnd: Rnd, level: Level): Question {
  const hund = rnd() < 0.5, k = int(rnd, 2, 5), d = (hund ? 100 : 10) * k;
  const a = num9(rnd, 100 + d + 11, 989, (x) => o9(x) > 0 && t9(x) > 0 && (hund || t9(x) - k >= 1)), b = a - d;
  const how = hund ? `From ${a} to ${b} only the hundreds digit changes, from ${h9(a)} to ${h9(b)}: ${H9(k)} less, ${d}.` : `From ${a} to ${b} only the tens digit changes, from ${t9(a)} to ${t9(b)}: ${Tn9(k)} less, ${d}.`;
  return eq11(rnd, level, `${a} − ___ = ${b}`, [[k, `${k} is how much the digit changes, but the digit is in the ${hund ? "hundreds" : "tens"} place.`], [hund ? 10 * k : 100 * k, `Look again at which digit changes: the ${hund ? "hundreds" : "tens"} digit.`], [b, `${b} is what is left; the blank is what is taken away.`]], how);
}
/** "___ − 40 = 386" (the start: add the tens back, across a hundred). */
function startT11(rnd: Rnd, level: Level): Question {
  return re9(() => {
    const k = int(rnd, 2, 7), b = num9(rnd, 211, 889, (x) => o9(x) > 0 && t9(x) + k >= 10 && t9(x) + k <= 18), s = b + 10 * k;
    if (s > 999 || t9(s) === 0) return undefined;
    const why = `Add back what was taken: ${b} + ${10 * k}. ${t9(b)} tens and ${k} tens make ${t9(b) + k} tens, a new hundred: ${s}. Check: ${s} − ${10 * k} = ${b}.`;
    return nq9(level, `___ − ${10 * k} = ${b}`, s, [[b - 10 * k, `That takes away again; the start is more than ${b}. ${why}`], [s - 100, `The tens make a new hundred. ${why}`], [b + 100 * k, `That adds ${H9(k)}, not ${Tn9(k)}. ${why}`], [s + 10, `Count the tens again. ${why}`]], `${s}. ${why}`);
  });
}
/** "735 − 240 = ___" (hundreds and tens at once; the tens break a hundred). */
function minusHT11(rnd: Rnd, level: Level): Question {
  return re9(() => {
    const j = int(rnd, 1, 3), k = int(rnd, 2, 8), a = num9(rnd, 311, 989, (x) => o9(x) > 0 && t9(x) < k && h9(x) > j + 1), r = a - 100 * j - 10 * k;
    if (j === k || t9(r) === 0) return undefined;
    const why = `${100 * j + 10 * k} is ${H9(j)} and ${Tn9(k)}. ${cap(H9(j))} less: ${a - 100 * j}. ${cap(Tn9(k))} less: there are only ${Tn9(t9(a))}, so a hundred is broken: ${r}.`;
    return nq9(level, `${a} − ${100 * j + 10 * k} = ___`, r, [[r + 100, `A hundred was broken for the tens: the hundreds digit goes down 1 more. ${why}`], [a - 10 * j - 100 * k, `That swaps the hundreds and the tens. ${why}`], [a - 100 * j, `The ${Tn9(k)} are left out. ${why}`], [100 * (h9(a) - j) + 10 * (k - t9(a)) + o9(a), `${k} − ${t9(a)} takes the top digit from the bottom one. ${why}`]], `${r}. ${why}`);
  });
}

// ---- 11-2: breaking apart the number taken away; open number lines going back ----
const parts11 = (b: number) => [100 * h9(b), 10 * t9(b), o9(b)].filter((x) => x > 0);
/** "687 − 254 = 687 − 200 − 50 − ___" (`part`: 0 the ones are missing, 2 the hundreds). */
function breakPart11(rnd: Rnd, level: Level, part: 0 | 2): Question {
  const [a, b] = pair11(rnd, false, false), [h, t, o] = D10(b), terms = [100 * h, 10 * t, o].map((x, i) => (2 - i === part ? "___" : String(x)));
  const how = `${b} is ${H9(h)}, ${Tn9(t)} and ${On9(o)}: take away ${100 * h}, ${10 * t} and ${o}.`;
  const mist: [number, string][] = part === 0 ? [[10 * o, `${b} has ${On9(o)}, worth ${o}.`], [t, `${t} is the tens digit; the ones part is ${o}.`], [o9(a - b), "That is the ones digit of the difference."]]
    : [[h, `${h} is the digit; it is worth ${100 * h}.`], [10 * h, `The ${h} is in the hundreds place: ${100 * h}.`], [b, `${b} is the whole number; the blank is its hundreds part.`]];
  return eq11(rnd, level, `${a} − ${b} = ${a} − ${terms.join(" − ")}`, mist, how);
}
/** "Take 254 from 637 in steps: first 200, then 50, then 4. Where are you after taking away 50?" (the tens break a hundred). */
function breakSteps11(rnd: Rnd, level: Level): Question {
  const [a, b] = pair11(rnd, false, true), [h, t, o] = D10(b), x = a - 100 * h - 10 * t, why = `${a} − ${100 * h} = ${a - 100 * h}. Then ${10 * t} less: there are only ${Tn9(t9(a))}, so a hundred is broken: ${x}.`;
  return nq9(level, `Take ${b} from ${a} in steps: first ${100 * h}, then ${10 * t}, then ${o}. Where are you after taking away ${10 * t}?`, x, [[x + 100, `A hundred was broken for the tens: the hundreds digit goes down too. ${why}`], [a - b, `${a - b} is after the last step, the ${o}. ${why}`], [a - 10 * t, `The ${100 * h} comes first. ${why}`], [a - 100 * h, `That is before the ${10 * t}. ${why}`]], `${x}. ${why}`);
}
/** "Which way breaks apart 243 to take it from 716?" */
function breakWhich11(rnd: Rnd, level: Level): Question {
  const [a, b] = re9(() => { const p = pair11(rnd, rnd() < 0.5, false); return t9(p[1]) !== o9(p[1]) ? p : undefined; }), [h, t, o] = D10(b), d = a - b, why = `${b} is ${100 * h}, ${10 * t} and ${o}.`;
  const right = `${a} − ${100 * h} − ${10 * t} − ${o}`;
  const c: [string, string][] = [[`${a} − ${100 * h} − ${t} − ${o}`, `The ${t} is ${Tn9(t)}, worth ${10 * t}. ${why}`], [`${a} − ${10 * h} − ${10 * t} − ${o}`, `The ${h} is ${H9(h)}, worth ${100 * h}. ${why}`], [`${a} − ${100 * h} − ${10 * t} − ${10 * o}`, `The ${o} is ${On9(o)}, worth ${o}. ${why}`], [`${a} − ${100 * h} − ${10 * o} − ${t}`, `The tens and the ones are swapped. ${why}`]];
  return textQ(level, `Which way breaks apart ${b} to take it from ${a}?`, right, shuffled(rnd, c).filter(([x]) => ev(x) !== d && ok11(`${x} = 0`)), `${right}. ${why} So ${right} = ${d}.`);
}
/** "Take 368 from 745: take away 300, then 60, then 8. Where do you end?" (both breaks). */
function breakEnd11(rnd: Rnd, level: Level): Question {
  const [a, b] = pair11(rnd, true, true, [5, 9]), [h, t] = D10(b), x2 = a - 100 * h - 10 * t;
  return difQ11(level, `Take ${b} from ${a}: take away ${100 * h}, then ${10 * t}, then ${o9(b)}. Where do you end?`, a, b, [[x2, `${x2} is before the last step, the ${o9(b)}.`]]);
}
/** "Back to a hundred first: 623 − 145 = 600 − ___" */
function breakBack11(rnd: Rnd, level: Level): Question {
  return re9(() => {
    const a = num9(rnd, 311, 989, (n) => n % 100 >= 11 && n % 100 <= 49 && o9(n) > 0), r = a % 100, b = num9(rnd, 110, 399, (n) => o9(n) > 0 && t9(n) > 0 && n % 100 > r), H = a - r;
    if (a - b < 100 || b - r < 100) return undefined;
    const how = `${a} − ${r} = ${H}: that is ${r} of ${b} taken away. ${b} − ${r} = ${b - r} is left to take away.`;
    return eq11(rnd, level, `${a} − ${b} = ${H} − ___`, [[b + r, `The ${r} is part of ${b}: take it away from ${b}, do not add it.`], [b, `${r} of ${b} is already taken away to get ${H}.`], [r, `${r} gets back to ${H}; the blank is the rest of ${b}.`]], how, "Back to a hundred first:");
  });
}
const walk11 = (a: number, st: number[]) => st.map((x, i) => `jump ${x < 0 ? "back" : "on"} ${Math.abs(x)} to ${a + total(st.slice(0, i + 1))}`).join(", ");
const back11 = (b: number) => parts11(b).map((x) => -x);
/** "Where does the number line end?" (jumps back by the hundreds, tens and ones of b). */
function lineEnd11(rnd: Rnd, level: Level): Question {
  const [a, b] = re9(() => { const p = pair11(rnd, false, false); return t9(p[1]) !== o9(p[1]) ? p : undefined; }), st = back11(b), why = `Start at ${a}: ${walk11(a, st)}.`;
  return nq9(level, "Where does the number line end?", a - b, [[a - b + o9(b), `The jump back of ${o9(b)} is left out. ${why}`], [a - 100 * h9(b) - t9(b) - 10 * o9(b), `The tens and the ones are swapped. ${why}`], [a + b, `The jumps go back: take away. ${why}`], [a - b - 10, `Count the tens again. ${why}`]], `${a - b}. ${why}`, { pic: open(a, st) });
}
/** "Which subtraction does the number line show?" (the end shown). */
function lineWhich11(rnd: Rnd, level: Level): Question {
  const [a, b] = re9(() => { const p = pair11(rnd, true, false); return t9(p[1]) !== o9(p[1]) && h9(p[1]) !== t9(p[1]) ? p : undefined; }), st = back11(b), why = `It starts at ${a}, and the jumps back ${parts11(b).join(", ")} make ${b}.`;
  const [h, t, o] = D10(b), c: [number, string][] = [[100 * h + 10 * o + t, `The jumps are ${10 * t} and ${o}: the tens and the ones are swapped.`], [b - o, `The jump of ${o} is left out.`], [100 * t + 10 * h + o, `The jumps are ${100 * h} and ${10 * t}: the hundreds and the tens are swapped.`], [a - b, `${a - b} is where it ends, not the number taken away.`]];
  return textQ(level, "Which subtraction does the number line show?", `${a} − ${b}`, c.filter(([x]) => x < a).map(([x, w]) => [`${a} − ${x}`, `${w} ${why}`]), `${a} − ${b}. ${why}`, { pic: open(a, st, { end: true }) });
}
/** "How big is the jump with the question mark?" (the hundreds or the tens jump back; the end shown). */
function lineJump11(rnd: Rnd, level: Level): Question {
  const [a, b] = re9(() => { const p = pair11(rnd, true, false); return h9(p[1]) !== t9(p[1]) ? p : undefined; }), st = back11(b), k = int(rnd, 0, 1), x = -st[k], dg = k ? t9(b) : h9(b);
  const why = `From ${a} back to ${a - b} is ${b} in all. The other jumps are ${parts11(b).filter((_, i) => i !== k).join(" and ")}, so this jump is ${x}.`;
  return nq9(level, "How big is the jump with the question mark?", x, [[dg, `${dg} is the digit, but the jump is ${k ? "tens" : "hundreds"}. ${why}`], [k ? 100 * dg : 10 * dg, `That is ${k ? "hundreds" : "tens"}, the wrong place. ${why}`], [b, `${b} is all the jumps together. ${why}`], [x + (k ? 10 : 100), `Look at the end again. ${why}`]], `${x}. ${why}`, { pic: open(a, st, { end: true, askStep: k }) });
}
/** "Which number belongs at the stop with no number?" (after the hundreds and the tens back; a hundred is broken). */
function lineStop11(rnd: Rnd, level: Level): Question {
  const [a, b] = pair11(rnd, false, true), st = back11(b), x = a + st[0] + st[1];
  const why = `Start at ${a}: jump back ${-st[0]} to ${a + st[0]}, then jump back ${-st[1]}: there are only ${Tn9(t9(a))}, so ${x}.`;
  return nq9(level, "Which number belongs at the stop with no number?", x, [[x + 100, `A hundred was broken for the tens. ${why}`], [a + st[1], `The jump of ${-st[0]} comes first. ${why}`], [a - b, `${a - b} is the end, after the jump of ${o9(b)}. ${why}`], [x - 10, `Count the tens again. ${why}`]], `${x}. ${why}`, { pic: open(a, st, { end: true, hide: [2] }) });
}
/** "The jumps count on from 387 to 612. What is 612 − 387?" (to the next hundred, the hundreds, the rest). */
function lineOn11(rnd: Rnd, level: Level): Question {
  return re9(() => {
    const b = num9(rnd, 151, 589, (n) => n % 100 >= 51 && o9(n) > 0 && t9(n) < 9), x = 100 - (b % 100), m = int(rnd, 1, 3), r = 10 * int(rnd, 1, 8) + int(rnd, 1, 9), a = b + x + 100 * m + r;
    if (a > 989 || reg11(a, b).ten === false) return undefined;
    const why = countOn11(b, a);
    return nq9(level, `The jumps count on from ${b} to ${a}. What is ${a} − ${b}?`, a - b, [[100 * m + r, `The first jump, ${x}, is left out. ${why}`], [x + r, `The jump of ${100 * m} is left out. ${why}`], ...difMist11(a, b).map(([v, t]): [number, string] => [v, `${t} ${why}`])], `${a - b}. ${why}`, { pic: open(b, [x, 100 * m, r], { end: true }) });
  });
}
/** "Take 298 from 743: jump 300 back, then 2 on. Where do you end?" */
function lineBack11(rnd: Rnd, level: Level): Question {
  return re9(() => {
    const m = int(rnd, 2, 4), k = int(rnd, 1, 4), b = 100 * m - k, a = num9(rnd, b + 111, 989, (n) => o9(n) >= 1 && t9(n) >= 1), d = a - b;
    if (o9(a) === k || t9(d) === 0) return undefined;
    const why = `${b} is ${k} less than ${100 * m}: jump back ${100 * m} to ${a - 100 * m}. That took ${k} too many, so jump on ${k} to ${d}.`;
    return nq9(level, `Take ${b} from ${a}: jump ${100 * m} back, then ${k} on. Where do you end?`, d, [[a - 100 * m, `Do not forget the jump of ${k} on. ${why}`], [d - 2 * k, `Jump ${k} on, not back. ${why}`], [d + k, `Jump on only ${k}. ${why}`], [d - 10, `Check the jumps again. ${why}`]], `${d}. ${why}`, { pic: open(a, [-100 * m, k]) });
  });
}

// ---- 11-3: blocks on a mat, the blocks taken away crossed out ----
const LEFT11 = "Take away the crossed-out blocks. What number is left?";
/** "Take away the crossed-out blocks. What number is left?" */
function blocksLeft11(rnd: Rnd, level: Level, ten: boolean, hund: boolean): Question {
  const [a, b] = pair11(rnd, ten, hund, [3, 6], [1, 2]);
  const more: [number, string][] = [[a, `${a} is all the blocks; take away the crossed-out ones.`], [b, `${b} is the crossed-out blocks; count what is left.`]];
  return difQ11(level, LEFT11, a, b, more, { pic: ps11(a, b) });
}
/** "How many rods are left?" (`hund`: a flat broken into 10 rods). */
function rodsLeft11(rnd: Rnd, level: Level, hund: boolean): Question {
  const [a, b] = pair11(rnd, false, hund, [3, 6], [1, 2]), T = t9(a - b), why = hund ? `${cap(pl9(t9(a), "rod", "rods"))} and the 10 rods of the broken flat make ${t9(a) + 10} rods; ${t9(b)} are crossed out: ${t9(a) + 10} − ${t9(b)} = ${T}.` : `${t9(a)} rods, ${t9(b)} crossed out: ${t9(a)} − ${t9(b)} = ${T}.`;
  const c: [number, string][] = hund ? [[t9(b) - t9(a), `That takes the top digit from the bottom one; count the rods of the broken flat too. ${why}`], [t9(b), `${t9(b)} rods are crossed out, not left. ${why}`], [t9(a) + 10, `That is every rod; take away the crossed-out ones. ${why}`], [T + 1, `Count again. ${why}`]]
    : [[t9(b), `${t9(b)} rods are crossed out, not left. ${why}`], [t9(a), `${t9(a)} is every rod; take away the crossed-out ones. ${why}`], [10 * T, `Each rod is 10, but the question asks how many rods. ${why}`], [T + 1, `Count again. ${why}`]];
  return nq9(level, "How many rods are left?", T, c, `${T}. ${why}`, { pic: ps11(a, b) }, 99);
}
/** "Which blocks are left after 587 − 243?" (picture answers). */
function blocksPick11(rnd: Rnd, level: Level): Question {
  const [a, b] = pair11(rnd, false, false, [3, 6], [1, 2]), d = a - b, [H, T, O] = D10(d);
  const opts: Opt[] = [{ label: fl9(H, T, O), pic: blocks9(H, T, O, true), ok: true, why: `${cap(fl9(...D10(a)))}, take away ${fl9(...D10(b))}: ${d}.` }];
  const c: [number[], string][] = [[[H, O, T], "The rods and the cubes are swapped"], [[H + h9(b), T, O], `The flats of ${b} are not taken away`], [[H, T + t9(b), O], `The rods of ${b} are not taken away`], [[H, T, O + o9(b)], `The cubes of ${b} are not taken away`], [[H - 1, T, O], "There is 1 flat too few"]];
  for (const [[x, y, z], w] of shuffled(rnd, c)) {
    if (x < 1 || x > 9 || y < 0 || z < 0 || y > 9 || z > 9 || 100 * x + 10 * y + z === d || opts.some((p) => p.label === fl9(x, y, z))) continue;
    opts.push({ label: fl9(x, y, z), pic: blocks9(x, y, z, true), ok: false, why: `${w}: these blocks show ${100 * x + 10 * y + z}, not ${d}.` });
  }
  return pickOne(rnd, level, `Which blocks are left after ${a} − ${b}?`, opts);
}
/** "The blocks show 586. Which blocks do you take away to leave 342?" */
function takeWhich11(rnd: Rnd, level: Level): Question {
  const [a, b] = re9(() => { const p = pair11(rnd, false, false, [3, 6], [1, 2]); return new Set(D10(p[1])).size === 3 && 2 * p[1] !== p[0] ? p : undefined; }), d = a - b, [h, t, o] = D10(b);
  const why = `${a} has ${h9(a)} flats, ${t9(a)} rods and ${o9(a)} cubes; ${d} has ${h9(d)}, ${t9(d)} and ${o9(d)}. Take away the difference: ${fl9(h, t, o)}.`;
  return textQ(level, `The blocks show ${a}. Which blocks do you take away to leave ${d}?`, fl9(h, t, o), shuffled(rnd, [[fl9(t, h, o), `The flats and the rods are swapped. ${why}`], [fl9(h, o, t), `The rods and the cubes are swapped. ${why}`], [fl9(...D10(d)), `That is what is left, ${d}; take away the rest. ${why}`], [fl9(...D10(a)), `That is every block, ${a}; then nothing is left. ${why}`]]), `${fl9(h, t, o)}. ${why}`, { pic: blocks9(...D10(a)) });
}
/** What a subtraction needs, said for a correction. */
const breakSaid11 = (a: number, b: number) => { const { ten, hund } = reg11(a, b); return ten && hund ? "a broken rod and a broken flat" : ten ? `a broken rod (${pl9(o9(a), "one is", "ones are")} fewer than ${o9(b)})` : hund ? `a broken flat (${pl9(t9(a), "ten is", "tens are")} fewer than ${t9(b)})` : "nothing broken"; };
/** "Which subtraction needs no broken rod or flat?" or "Which subtraction needs a broken flat?" */
function breakNeed11(rnd: Rnd, level: Level, flat: boolean): Question {
  const others: [boolean, boolean][] = flat ? [[true, false], [false, false], [true, false], [false, false]] : [[true, false], [false, true], [true, true], [true, false]];
  const [a, b] = pair11(rnd, false, flat, [3, 7], [1, 3]), wr = others.map(([x, y]) => pair11(rnd, x, y, [3, 7], [1, 3]));
  return textQ(level, flat ? "Which subtraction needs a broken flat?" : "Which subtraction needs no broken rod or flat?", `${a} − ${b}`, wr.map(([x, y]) => [`${x} − ${y}`, `${x} − ${y} needs ${breakSaid11(x, y)}.`]), `${a} − ${b}. It needs ${breakSaid11(a, b)}.`);
}
/** "Which digit is missing? 687 − 2___4 = 453" (`ten`: the ones break a ten). */
function missDigit11(rnd: Rnd, level: Level, ten: boolean): Question {
  const [a, b] = re9(() => { const p = pair11(rnd, ten, false); return t9(p[1]) >= 2 && t9(p[1]) <= 8 ? p : undefined; }), d = a - b, x = t9(b), t1 = t9(a) - (ten ? 1 : 0);
  const why = ten ? `The ones break a ten, so ${Tn9(t1)} are left on top: ${t1} − ${x} = ${t9(d)}, so the digit is ${x}.` : `In the tens, ${t9(a)} take away the missing digit leaves ${t9(d)}: ${t9(a)} − ${x} = ${t9(d)}.`;
  const c: [number, string][] = [[t9(d), `${t9(d)} is the tens digit of the difference. ${why}`], [t9(a), `${t9(a)} is the tens digit of ${a}. ${why}`], ...(ten ? [[x + 1, `A ten was broken for the ones: the top tens digit is 1 less. ${why}`] as [number, string]] : [[t9(a) + t9(d), `That adds the tens; take away instead. ${why}`] as [number, string]]), [x - 1, `Check the tens again. ${why}`], [x + 2, `Check the tens again. ${why}`]];
  return nq9(level, `Which digit is missing? ${a} − ${h9(b)}___${o9(b)} = ${d}`, x, c, `${x}. ${why}`, {}, 9);
}
/** "The blocks show 543. To take away 8 cubes, break 1 rod into 10 cubes. How many cubes are there then?" */
function cubesAfter11(rnd: Rnd, level: Level): Question {
  const [a, b] = pair11(rnd, true, false, [3, 6], [1, 2]), o = o9(a), why = `${cap(pl9(o, "cube", "cubes"))} and the 10 cubes of the broken rod: ${o} + 10 = ${o + 10} cubes.`;
  return nq9(level, `The blocks show ${a}. To take away ${o9(b)} cubes, break 1 rod into 10 cubes. How many cubes are there then?`, o + 10, [[o, `Break the rod first: its 10 cubes join the ${o}. ${why}`], [10, `The ${o} cubes are still there too. ${why}`], [o + 1, `1 rod is 10 cubes, not 1. ${why}`], [o + 10 - o9(b), `That already takes away the ${o9(b)}; the question asks before. ${why}`]], `${o + 10}. ${why}`, { pic: blocks9(...D10(a)) }, 20);
}
/** "Take 268 from 543 with blocks, breaking what you need. Which blocks are left?" (both breaks). */
function blocksAfter11(rnd: Rnd, level: Level): Question {
  const [a, b] = pair11(rnd, true, true, [4, 7], [1, 3]), d = a - b, [H, T, O] = D10(d), sm = D10(absDig11(a, b));
  const why = `Break a rod: ${o9(a) + 10} cubes − ${o9(b)} = ${O}. Break a flat: ${t9(a) + 9} rods − ${t9(b)} = ${T}. ${h9(a) - 1} flats − ${h9(b)} = ${H}. So ${fl9(H, T, O)}, ${d}.`;
  return textQ(level, `Take ${b} from ${a} with blocks, breaking what you need. Which blocks are left?`, fl9(H, T, O), shuffled(rnd, [[fl9(sm[0], sm[1], sm[2]), `That takes each smaller number of blocks from the bigger one; break a rod and a flat instead. ${why}`], [fl9(H + 1, T, O), `A flat was broken: there is 1 flat fewer. ${why}`], [fl9(H, T + 1, O), `A rod was broken: there is 1 rod fewer. ${why}`]]), `${fl9(H, T, O)}. ${why}`);
}

// ---- 11-4: expanded form, place by place ----
const pv11 = (n: number) => [100 * h9(n), 10 * t9(n), o9(n)];
/** "586 − 243 = 300 + ___ + 3" (`part` 1 the tens, 0 the hundreds; `ten`: the ones break a ten). */
function expPart11(rnd: Rnd, level: Level, part: 0 | 1 | 2, ten: boolean, hund: boolean): Question {
  const [a, b] = re9(() => { const p = pair11(rnd, ten, hund); return h9(p[0] - p[1]) > 0 ? p : undefined; }), d = a - b, v = pv11(d), terms = v.map((x, i) => (i === part ? "___" : String(x)));
  const how = ten || hund ? why11(a, b) : `Hundreds: ${pv11(a)[0]} − ${pv11(b)[0]} = ${v[0]}. Tens: ${pv11(a)[1]} − ${pv11(b)[1]} = ${v[1]}. Ones: ${o9(a)} − ${o9(b)} = ${v[2]}.`;
  const dg = D10(d)[part], m: [number, string][] = part === 0 ? [[dg, `${dg} is the digit; it is worth ${v[0]}.`], [10 * dg, `The ${dg} is in the hundreds place: ${v[0]}.`], [v[0] + 100, hund ? "A hundred was broken: there is 1 hundred fewer." : "Take away the hundreds again."]]
    : part === 1 ? [[dg, `${dg} is the digit; it is worth ${v[1]}.`], [100 * dg, `The tens are worth ${v[1]}.`], [v[1] + 10, ten ? "A ten was broken: there is 1 ten fewer." : "Take away the tens again."]]
    : [[absDig11(o9(a), o9(b)), `${o9(b)} − ${o9(a)} takes the top digit from the bottom one; break a ten.`], [o9(a) + 10, `${o9(a) + 10} is the ones after the break; take away ${o9(b)}.`], [v[2] + 1, "Take away the ones again."]];
  return eq11(rnd, level, `${a} − ${b} = ${terms.join(" + ")}`, m, how);
}
/** "Which shows 586 − 243 place by place?" */
function expWhich11(rnd: Rnd, level: Level): Question {
  const [a, b] = re9(() => { const p = pair11(rnd, false, false); return new Set(D10(p[1])).size === 3 && t9(p[0]) !== o9(p[0]) ? p : undefined; }), [x, y] = [pv11(a), pv11(b)], pr = (l: number[][]) => l.map(([p, q]) => `${p} − ${q}`).join(", ");
  const right = pr([[x[0], y[0]], [x[1], y[1]], [x[2], y[2]]]), why = `${a} is ${x.join(" + ")} and ${b} is ${y.join(" + ")}: take away hundreds from hundreds, tens from tens, ones from ones.`;
  const c: [string, string][] = [[pr([[x[0], y[0]], [t9(a), t9(b)], [x[2], y[2]]]), `The tens are worth ${x[1]} and ${y[1]}, not ${t9(a)} and ${t9(b)}. ${why}`], [pr([[10 * h9(a), 10 * h9(b)], [x[1], y[1]], [x[2], y[2]]]), `The hundreds are worth ${x[0]} and ${y[0]}. ${why}`], [pr([[x[0], y[0]], [x[1], 10 * o9(b)], [x[2], t9(b)]]), `The tens and the ones of ${b} are swapped. ${why}`], [pr([[x[0], y[0]], [x[1], y[1]], [10 * o9(a), 10 * o9(b)]]), `The ones are worth ${x[2]} and ${y[2]}. ${why}`]];
  return textQ(level, `Which shows ${a} − ${b} place by place?`, right, shuffled(rnd, c), `${right}. ${why}`);
}
/** "586 − 243: the hundreds make 300, the tens 40 and the ones 3. What is the difference?" */
function expDiff11(rnd: Rnd, level: Level): Question {
  const [a, b] = re9(() => { const p = pair11(rnd, false, false); return t9(p[0] - p[1]) !== o9(p[0] - p[1]) ? p : undefined; }), d = a - b, v = pv11(d);
  return difQ11(level, `${a} − ${b}: the hundreds make ${v[0]}, the tens ${v[1]} and the ones ${v[2]}. What is the difference?`, a, b, [[h9(d) + t9(d) + o9(d), "That adds the digits; put the parts together: hundreds, tens and ones."]]);
}
/** "586 − ___ = 300 + 40 + 3" or "___ − 243 = 300 + 40 + 3" (`ten`, `hund`: the breaks). */
function expMiss11(rnd: Rnd, level: Level, start: boolean, ten: boolean, hund: boolean): Question {
  const [a, b] = pair11(rnd, ten, hund), d = a - b, e = exp9(d);
  if (start) return eq11(rnd, level, `___ − ${b} = ${e}`, [[d, `${d} is what is left; the start is more.`], [d - b, "That takes away again; add back instead."], [a - 100, "Add the hundreds back again."]], `${e} is ${d}. Add back what was taken: ${d} + ${b} = ${a}.`);
  return eq11(rnd, level, `${a} − ___ = ${e}`, [[d, `${d} is what is left; the blank is what is taken away.`], ...(ten || hund ? [[absDig11(a, d), "Each smaller digit was taken from the bigger one; count on from what is left instead."] as [number, string]] : [[100 * t9(b) + 10 * h9(b) + o9(b), "The hundreds and the tens are swapped."] as [number, string]]), [b + 10, "Count the tens again."]], `${e} is ${d}. ${countOn11(d, a)}`);
}
/** "To take away 8 ones, break a ten: 543 = 500 + 30 + ___" (`hund`: break a hundred for the tens). */
function rename11(rnd: Rnd, level: Level, hund: boolean): Question {
  const [a, b] = re9(() => { const p = pair11(rnd, !hund, hund, [3, 8], [1, 3], 100); return (hund ? h9(p[0]) >= 3 : t9(p[0]) >= 2) ? p : undefined; }), [h, t, o] = D10(a);
  if (hund) return eq11(rnd, level, `${a} = ${100 * (h - 1)} + ___ + ${o}`, [[10 * t, `A hundred was broken into 10 tens: the tens are ${10 * t} + 100.`], [t + 10, `${t + 10} tens are worth ${10 * t + 100}.`], [10 * t + 10, "A hundred is 10 tens, not 1 ten."]], `${100 * h} is ${100 * (h - 1)} + 100: the broken hundred joins the tens, ${10 * t} + 100 = ${10 * t + 100}.`, `To take away ${Tn9(t9(b))}, break a hundred:`);
  return eq11(rnd, level, `${a} = ${100 * h} + ${10 * (t - 1)} + ___`, [[o, `A ten was broken into 10 ones: the ones are ${o} + 10.`], [10, `The ${On9(o)} are still there too.`], [o + 1, "A ten is 10 ones, not 1."]], `${10 * t} is ${10 * (t - 1)} + 10: the broken ten joins the ones, ${o} + 10 = ${o + 10}.`, `To take away ${On9(o9(b))}, break a ten:`);
}
/** "543 − 268 needs a broken ten and a broken hundred. Which is 543 then?" */
function renameBoth11(rnd: Rnd, level: Level): Question {
  const [a, b] = pair11(rnd, true, true, [4, 8], [1, 3]), [h, t, o] = D10(a), P = [100 * (h - 1), 10 * (t - 1) + 100, o + 10], right = P.join(" + ");
  const why = `Break a hundred into 10 tens and a ten into 10 ones: ${H9(h - 1)}, ${Tn9(t + 9)} and ${On9(o + 10)}. ${right} = ${a}.`;
  const c: [string, string][] = [[[100 * h, P[1], P[2]].join(" + "), `The broken hundred is still counted in the hundreds. ${why}`], [[P[0], P[1] + 10, P[2]].join(" + "), `The broken ten is still counted in the tens. ${why}`], [[P[0], P[1], o].join(" + "), `The broken ten's 10 ones are missing. ${why}`], [[P[0], 10 * t, P[2]].join(" + "), `The broken hundred's 10 tens are missing. ${why}`]];
  return textQ(level, `${a} − ${b} needs a broken ten and a broken hundred. Which is ${a} then?`, right, shuffled(rnd, c), `${right}. ${why}`);
}

// ---- 11-5: subtracting within 1,000; a child's slip explained ----
/** "604 − 258 = ___" (0 tens on top: a hundred and a ten broken at once). */
function zeroTens11(rnd: Rnd, level: Level): Question {
  const [a, b] = re9(() => { const a0 = 100 * int(rnd, 4, 9) + int(rnd, 1, 8), b0 = 100 * int(rnd, 1, 3) + 10 * int(rnd, 1, 9) + int(rnd, 1, 9); return o9(b0) > o9(a0) && a0 - b0 >= 100 && t9(a0 - b0) > 0 ? [a0, b0] : undefined; });
  return difQ11(level, `${a} − ${b} = ___`, a, b);
}
const SLIPS11: [string, (a: number, b: number) => number][] = [["Took each smaller digit from the bigger", absDig11], ["Forgot the ten that was broken", (a, b) => a - b + 10], ["Forgot the hundred that was broken", (a, b) => a - b + 100], ["Forgot both broken places", (a, b) => a - b + 110]];
/** "Kai finds 534 − 278 and gets 366. What went wrong?" */
function slip11(rnd: Rnd, level: Level): Question {
  const [a, b] = re9(() => { const p = pair11(rnd, true, true, [4, 9], [1, 3]), v = SLIPS11.map(([, f]) => f(...p)); return new Set([...v, p[0] - p[1]]).size === 5 ? p : undefined; }), N = pick(rnd, NAMES), k = int(rnd, 0, 3), w = SLIPS11[k][1](a, b);
  const why = why11(a, b);
  return textQ(level, `${N} finds ${a} − ${b} and gets ${w}. What went wrong?`, SLIPS11[k][0], SLIPS11.filter((_, i) => i !== k).map(([s, f]) => [s, `That slip gives ${f(a, b)}, not ${w}. ${why}`]), `${SLIPS11[k][0]}: that gives ${w}. ${why}`);
}

// ---- 11-5 and 11-6: Grade 2's own three-digit stories (none of the earlier sentences), sentences, balanced equations ----
type S11 = { text: string; known: number[]; ans: number; why: string; mist: [number, string][] };
/** A story: "take" (some go), "apart" (two kinds in a whole), "compare" (how many more), "fewer" (fewer than), "change"
 *  (how many went), "two" (two steps). The numbers have the breaks asked. */
function story11(rnd: Rnd, kind: "take" | "apart" | "compare" | "fewer" | "change" | "two", ten: boolean, hund: boolean): S11 {
  if (kind === "two") {
    return re9(() => {
      const a = num9(rnd, 511, 989, (n) => o9(n) > 0 && t9(n) > 0), b = num9(rnd, 110, 299, (n) => o9(n) > 0 && t9(n) > 0), c = num9(rnd, 110, 299, (n) => o9(n) > 0 && t9(n) > 0), r = a - b - c;
      if (r < 100 || b === c || !(reg11(a, b).ten || reg11(a - b, c).ten) || t9(r) === 0 || o9(r) === 0) return undefined;
      return { text: `A store has ${a} cans. It sells ${b} cans in the morning and ${c} cans in the afternoon. How many cans are left?`, known: [a, b, c], ans: r, why: `${a} − ${b} = ${a - b}, then ${a - b} − ${c} = ${r}.`, mist: [[a - b, `${a - b} is after the morning; take away the ${c} cans of the afternoon too.`], [b + c, `${b + c} is how many cans are sold; take them away from ${a}.`], [r + 10, "A ten was broken: check the tens."], [r - 10, "Check the tens again."]] as [number, string][] };
    });
  }
  const [a, b] = pair11(rnd, ten, hund, [4, 9], [1, 3]), d = a - b, w = why11(a, b);
  const text = kind === "take" ? pick(rnd, [`A bakery makes ${a} rolls. It sells ${b} rolls. How many rolls are left?`, `A cinema has ${a} seats. ${b} seats are full. How many seats are empty?`])
    : kind === "apart" ? `A bag holds ${a} marbles. ${b} are blue and the rest are green. How many marbles are green?`
    : kind === "compare" ? `The north field has ${a} sheep. The south field has ${b} sheep. How many more sheep are in the north field?`
    : kind === "fewer" ? `A red train carries ${a} people. A blue train carries ${b} fewer people. How many people does the blue train carry?`
    : `A truck had ${a} boxes. Some boxes were unloaded. Now ${b} boxes are on the truck. How many boxes were unloaded?`;
  const mist: [number, string][] = kind === "compare" ? [[b, "That is the south field; find how many more: subtract."]] : kind === "fewer" ? [[a, "That is the red train; the blue train carries fewer."]] : kind === "change" ? [[b, `${b} boxes are still on the truck; the question asks how many went.`]] : [[b, `${b} is the part you know; the question asks for the rest.`]];
  const add = { take: "Some are sold or taken: take away, not add.", apart: "The blue marbles are part of the bag: take them away, not add.", compare: "How many more is the difference: subtract, not add.", fewer: "Fewer means take away, not add.", change: "Some boxes left the truck: take away, not add." }[kind];
  if (a + b <= 999) mist.push([a + b, add]);
  return { text, known: [a, b], ans: d, why: w, mist: [...mist, ...difMist11(a, b)] };
}
function storyQ11(rnd: Rnd, level: Level, kind: Parameters<typeof story11>[1], ten: boolean, hund: boolean): Question {
  const st = story11(rnd, kind, ten, hund);
  return nq9(level, st.text, st.ans, st.mist.map(([x, t]): [number, string] => [x, `${t} ${st.why}`]), `${st.ans}. ${st.why}`);
}
/** Sentences that do not tell a story (or a picture): false differences, an addition, other numbers, a number left out. */
function sentQ11(level: Level, question: string, known: number[], ans: number, why: string, extra: Partial<Question> = {}): Question {
  const right = `${known.join(" − ")} = ${ans}`, ex1 = known.join(" − "), last = known[known.length - 1], [h, t, o] = D10(last), sw = 100 * h + 10 * o + t, k0 = known.slice(0, -1);
  const c: [string, string][] = [[`${ex1} = ${ans + 10}`, `It is false: ${ex1} = ${ans}, not ${ans + 10}.`], [`${ex1} = ${ans - 10}`, `It is false: ${ex1} = ${ans}, not ${ans - 10}.`], [`${ex1} = ${ans + 100}`, `It is false: ${ex1} = ${ans}, not ${ans + 100}.`], [`${ex1} = ${ans - 100}`, `It is false: ${ex1} = ${ans}, not ${ans - 100}.`]];
  if (known.length === 2) { const sm = absDig11(known[0], known[1]); if (sm !== ans) c.unshift([`${ex1} = ${sm}`, `It is false: ${sm} takes each smaller digit from the bigger one; ${ex1} = ${ans}.`]); }
  if (known.length === 2 && known[0] + known[1] <= 999) c.unshift([`${known[0]} + ${known[1]} = ${known[0] + known[1]}`, `It is true, but it adds; here some are taken away.`]);
  const s0 = ev(k0.join(" − ")) - sw;
  if (t !== o && s0 >= 0 && sw !== ans) c.unshift([`${[...k0, sw].join(" − ")} = ${s0}`, `It is true, but it has ${sw}, not ${last}.`]);
  if (known.length === 3) c.unshift([`${known[0]} − ${known[1]} = ${known[0] - known[1]}`, `It is true, but it leaves out ${known[2]}.`]);
  c.push([`${ex1} = ${ans + 1}`, `It is false: ${ex1} = ${ans}, not ${ans + 1}.`]);
  return textQ(level, question, right, c.filter(([x]) => x !== right && ok11(x) && Math.max(...numsOf10(x)) <= 999), `${right}. ${why}`, extra);
}
function sentStory11(rnd: Rnd, level: Level, kind: Parameters<typeof story11>[1], ten: boolean, hund: boolean): Question {
  const st = story11(rnd, kind, ten, hund);
  return sentQ11(level, `${st.text} Which subtraction sentence tells the story?`, st.known, st.ans, st.why);
}
function sentBlocks11(rnd: Rnd, level: Level): Question {
  const [a, b] = pair11(rnd, false, false, [3, 6], [1, 2]);
  return sentQ11(level, "Which subtraction sentence matches the blocks?", [a, b], a - b, `There are ${a} in blocks and ${b} are crossed out. ${why11(a, b)}`, { pic: ps11(a, b) });
}
function sentLine11(rnd: Rnd, level: Level): Question {
  const [a, b] = pair11(rnd, false, true), st = back11(b);
  return sentQ11(level, "Which subtraction sentence matches the number line?", [a, b], a - b, `It starts at ${a}; the jumps back ${parts11(b).join(", ")} make ${b}; it ends at ${a - b}.`, { pic: open(a, st, { end: true }) });
}
/** "Complete": a blank anywhere in a subtraction, counted on or added back. */
function missPart11(rnd: Rnd, level: Level, form: "take" | "start" | "hund" | "three", ten: boolean, hund: boolean): Question {
  if (form === "hund") {
    const H = 100 * int(rnd, 4, 9), c = num9(rnd, 111, H - 111, (n) => o9(n) > 0 && t9(n) > 0), x = H - c;
    return eq11(rnd, level, `${H} − ___ = ${c}`, [[absDig11(H, c), `Each smaller digit was taken from the bigger one, but ${H} has 0 tens and 0 ones: count on from ${c} instead.`], [c, `${c} is what is left; the blank is what is taken away.`], [x + 100, "That counts one hundred too many."]], countOn11(c, H));
  }
  if (form === "three") {
    return re9(() => {
      const a = num9(rnd, 611, 989, (n) => o9(n) > 0 && t9(n) > 0), dd = int(rnd, 21, 89), x = num9(rnd, 110, 299, (n) => o9(n) > 0 && t9(n) > 0), c = a - x - dd;
      if (c < 100 || dd % 10 === 0 || !reg11(a, x).ten) return undefined;
      return eq11(rnd, level, `${a} − ___ − ${dd} = ${c}`, [[a - c, `${a - c} is everything taken away; the ${dd} is already in the sentence.`], [x + dd + dd, `Take the ${dd} out of what is taken away, not add it.`], [c, `${c} is what is left; the blank is a part taken away.`]], `${a} − ${dd} = ${a - dd}. ${countOn11(c, a - dd)}`);
    });
  }
  const [a, x] = pair11(rnd, ten, hund, [3, 9], [1, 3]), c = a - x;
  if (form === "start") return eq11(rnd, level, `___ − ${x} = ${c}`, [[c - x >= 0 ? c - x : c + 1, "That takes away again; add back what was taken instead."], [c, `${c} is what is left; the start is more.`], [a - (ten ? 10 : 100), ten ? "Adding back, the ones make a new ten." : "Add the hundreds back again."]], `Add back what was taken: ${c} + ${x} = ${a}.`);
  return eq11(rnd, level, `${a} − ___ = ${c}`, [[absDig11(a, c), "Each smaller digit was taken from the bigger one; when a digit on top is smaller, count on instead."], [c, `${c} is what is left; the blank is what is taken away.`], [x + 10, ten ? "Count on again: the ones pass a ten." : "Count the tens again."]], countOn11(c, a));
}
/** Balanced subtraction equations to 1,000. */
function balance11(rnd: Rnd, level: Level, form: 0 | 1 | 2 | 3 | 4 | 5): Question {
  return re9(() => {
    const a = num9(rnd, 411, 889, (n) => o9(n) > 0 && t9(n) > 0), b = num9(rnd, 110, 299, (n) => o9(n) > 0 && t9(n) > 0), d = a - b;
    if (d < 110) return undefined;
    switch (form) {
      case 0: { const j = int(rnd, 1, 3); if (a + 100 > 999 || h9(a) <= j) return undefined; return eq11(rnd, level, `${a} − ${100 * j} = ${a + 100} − ___`, [[100 * j, `${100 * j} is copied; ${a + 100} is 100 more than ${a}.`], [100 * j - 100, "When the first number is 100 more, take away 100 more, not less."], [a - 100 * j, `${a - 100 * j} is what each side makes.`]], `${a + 100} is 100 more than ${a}, so take away 100 more than ${100 * j}: the difference stays the same.`); }
      case 1: { const k = int(rnd, 2, 5), a2 = a - 10 * k; if (t9(b) <= k) return undefined; return eq11(rnd, level, `${a} − ${b} = ${a2} − ___`, [[b, `${b} is copied; ${a2} is ${10 * k} less than ${a}.`], [b + 10 * k, `When the first number is ${10 * k} less, take away ${10 * k} less, not more.`], [d, `${d} is what each side makes.`]], `${a2} is ${10 * k} less than ${a}, so the blank is ${10 * k} less than ${b}: the difference stays the same.`); }
      case 2: { const k = int(rnd, 3, 9), b2 = b + k; return eq11(rnd, level, `${a} − ${b} = ___ − ${b2}`, [[a - k, `${b2} is ${k} more than ${b}, so the blank must be ${k} more, not less.`], [a, `${a} is copied; ${b2} is ${k} more than ${b}.`], [d, `${d} is what each side makes.`]], `${b2} is ${k} more than ${b}, so the blank is ${k} more than ${a}: the difference stays the same.`); }
      case 3: { if (d < 250) return undefined; const c = num9(rnd, 110, d - 11, (n) => o9(n) > 0 && t9(n) > 0), x = d - c; if (x < 11 || d + c > 999) return undefined; return eq11(rnd, level, `${a} − ${b} = ${c} + ___`, [[d, `${d} is the left side's value, not the blank.`], [d + c, `${c} and the blank make ${d}: take ${c} away from ${d}, do not add it.`], [x + 10, "Check the tens again."]], `${a} − ${b} = ${d}. ${countOn11(c, d)}`); }
      case 4: { const e = num9(rnd, d + 111, 989, (n) => o9(n) > 0 && t9(n) > 0 && n !== a); return eq11(rnd, level, `${a} − ${b} = ${e} − ___`, [[d, `${d} is what each side makes, not the blank.`], [b - (e - a), e > a ? `${e} is ${e - a} more than ${a}, so take away ${e - a} more, not less.` : `${e} is ${a - e} less than ${a}, so take away ${a - e} less, not more.`], [b, `${b} is copied from the other side.`]], `${a} − ${b} = ${d}. ${countOn11(d, e)}`); }
      default: { const c = num9(rnd, 110, 499, (n) => o9(n) > 0 && t9(n) > 0), e = num9(rnd, 110, 399, (n) => o9(n) > 0 && t9(n) > 0), s = c + e, st = s + b; if (st > 989 || c === e || !reg10(c, e).co) return undefined; return eq11(rnd, level, `___ − ${b} = ${c} + ${e}`, [[s, `${s} is what each side makes, not the blank.`], [s - b, "That takes away; add back what was taken instead."], [st - 10, "The ones make a new ten."]], `${c} + ${e} = ${s}. Add back what was taken: ${s} + ${b} = ${st}.`); }
    }
  });
}

const T11 = {
  // 11-1
  tens100: (rnd: Rnd): Question[] => six((i, level) => [minusH11, (r: Rnd, l: Level) => minusT11(r, l, false), (r: Rnd, l: Level) => minusT11(r, l, true), missTake11, startT11, minusHT11][i](rnd, level)),
  // 11-2
  breakApart: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => breakPart11(r, l, 0), (r: Rnd, l: Level) => breakPart11(r, l, 2), breakSteps11, breakWhich11, breakEnd11, breakBack11][i](rnd, level)),
  lines: (rnd: Rnd): Question[] => six((i, level) => [lineEnd11, lineWhich11, lineJump11, lineStop11, lineOn11, lineBack11][i](rnd, level)),
  // 11-3
  modNo: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => blocksLeft11(r, l, false, false), (r: Rnd, l: Level) => rodsLeft11(r, l, false), blocksPick11, takeWhich11, (r: Rnd, l: Level) => breakNeed11(r, l, false), (r: Rnd, l: Level) => missDigit11(r, l, false)][i](rnd, level)),
  modR: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => blocksLeft11(r, l, true, false), cubesAfter11, (r: Rnd, l: Level) => breakNeed11(r, l, true), (r: Rnd, l: Level) => rodsLeft11(r, l, true), (r: Rnd, l: Level) => blocksLeft11(r, l, true, true), blocksAfter11][i](rnd, level)),
  // 11-4
  expNo: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => expPart11(r, l, 1, false, false), (r: Rnd, l: Level) => expPart11(r, l, 0, false, false), expWhich11, expDiff11, (r: Rnd, l: Level) => expMiss11(r, l, false, false, false), (r: Rnd, l: Level) => expMiss11(r, l, true, false, false)][i](rnd, level)),
  expR: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => rename11(r, l, false), (r: Rnd, l: Level) => rename11(r, l, true), renameBoth11, (r: Rnd, l: Level) => expPart11(r, l, 2, true, false), (r: Rnd, l: Level) => expPart11(r, l, 0, true, true), (r: Rnd, l: Level) => expMiss11(r, l, false, true, true)][i](rnd, level)),
  // 11-5
  mixed: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = pair11(rnd, false, false); return difQ11(level, `${a} − ${b} = ___`, a, b); }
      case 1: { const [a, b] = pair11(rnd, true, false, [2, 8], [0, 0]); return difQ11(level, `${a} − ${b} = ___`, a, b); }
      case 2: { const [a, b] = pair11(rnd, false, true); return difQ11(level, `${a} − ${b} = ___`, a, b); }
      case 3: return zeroTens11(rnd, level);
      case 4: { const [a, b] = pair11(rnd, true, true, [5, 9], [2, 4]); return difQ11(level, `${a} − ${b} = ___`, a, b); }
      default: return slip11(rnd, level);
    }
  }),
  word: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return storyQ11(rnd, level, "take", false, false);
      case 1: return storyQ11(rnd, level, "apart", true, false);
      case 2: return storyQ11(rnd, level, "compare", false, true);
      case 3: return storyQ11(rnd, level, "change", true, false);
      case 4: return storyQ11(rnd, level, "fewer", true, true);
      default: return storyQ11(rnd, level, "two", true, false);
    }
  }),
  complete: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return missPart11(rnd, level, "take", false, false);
      case 1: return missPart11(rnd, level, "start", false, false);
      case 2: return missPart11(rnd, level, "take", true, false);
      case 3: return missPart11(rnd, level, "hund", false, false);
      case 4: return missPart11(rnd, level, "start", true, true);
      default: return missPart11(rnd, level, "three", true, false);
    }
  }),
  // 11-6
  writeSent: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: return sentBlocks11(rnd, level);
      case 1: return sentStory11(rnd, level, "take", false, false);
      case 2: return sentStory11(rnd, level, "compare", true, false);
      case 3: return sentLine11(rnd, level);
      case 4: return sentStory11(rnd, level, "fewer", true, true);
      default: return sentStory11(rnd, level, "two", true, false);
    }
  }),
  balance: (rnd: Rnd): Question[] => six((i, level) => balance11(rnd, level, ([0, 1, 2, 3, 4, 5] as const)[i])),
};

// ==== Topic 12: Measuring Length. Grade 1 Topic 12 measures with paper clips and cubes (units to 20, gaps and overlaps,
// a bigger unit fits fewer times, a tool among a scale, a cup and a clock). Topic 12 goes further (Common Core 2.MD.A.1-4,
// 2.MD.B.5, 2.MD.B.6): objects of known length as units (count by 2s, 3s, 5s and 12s), inches, feet and yards,
// centimeters and meters (the unit that fits, estimates from benchmarks, 12 inches in a foot, 3 feet in a yard, 100
// centimeters in a meter, one length in two units), rulers read from 0, from another mark and to the nearest unit, the
// best tool (ruler, yardstick or meter stick, measuring tape), comparing lengths by measuring and in stories (how much
// longer, the shorter length, two steps, mixed units, a number line) and measuring precisely ====
type U12 = "in" | "ft" | "yd" | "mi" | "cm" | "m";
type Sys12 = "c" | "m";
const UW12: Record<U12, [string, string]> = { in: ["inch", "inches"], ft: ["foot", "feet"], yd: ["yard", "yards"], mi: ["mile", "miles"], cm: ["centimeter", "centimeters"], m: ["meter", "meters"] };
/** How many inches (customary) or centimeters (metric) one unit is. */
const F12: Record<U12, number> = { in: 1, ft: 12, yd: 36, mi: 63360, cm: 1, m: 100 };
/** "7 inches", "1 foot". */
const L12 = (v: number, u: U12) => `${v} ${UW12[u][v === 1 ? 0 : 1]}`;
const pl12 = (u: U12) => UW12[u][1];
const a12 = (n: string) => `${/^[aeiou]/.test(n) ? "an" : "a"} ${n}`;
const A12 = (n: string) => cap(a12(n));
/** A thing to measure: long or tall, the customary unit that fits it and its usual lengths, the metric one and its lengths
 *  (none: the thing is not asked in that system). */
interface Ob12 { n: string; d: "long" | "tall"; c?: U12; cv?: number[]; m?: U12; mv?: number[] }
const OB12: Ob12[] = [
  { n: "paper clip", d: "long", c: "in", cv: [1, 2], m: "cm", mv: [3, 4] },
  { n: "eraser", d: "long", c: "in", cv: [2], m: "cm", mv: [5, 6] },
  { n: "key", d: "long", c: "in", cv: [2, 3], m: "cm", mv: [5, 6, 7] },
  { n: "crayon", d: "long", c: "in", cv: [3, 4], m: "cm", mv: [8, 9, 10] },
  { n: "marker", d: "long", c: "in", cv: [5], m: "cm", mv: [13, 14] },
  { n: "spoon", d: "long", c: "in", cv: [6], m: "cm", mv: [15, 16] },
  { n: "pencil", d: "long", c: "in", cv: [6, 7], m: "cm", mv: [16, 17, 18] },
  { n: "toothbrush", d: "long", c: "in", cv: [7], m: "cm", mv: [18, 19] },
  { n: "shoe", d: "long", c: "in", cv: [8, 9], m: "cm", mv: [20, 22, 24] },
  { n: "book", d: "long", c: "in", cv: [9, 10, 11], m: "cm", mv: [24, 26, 28] },
  { n: "bed", d: "long", c: "ft", cv: [6, 7], m: "m", mv: [2] },
  { n: "door", d: "tall", c: "ft", cv: [7], m: "m", mv: [2] },
  { n: "sofa", d: "long", c: "ft", cv: [6, 7], m: "m", mv: [2] },
  { n: "bike", d: "long", c: "ft", cv: [5, 6] },
  { n: "car", d: "long", c: "ft", cv: [13, 14, 15], m: "m", mv: [4, 5] },
  { n: "giraffe", d: "tall", c: "ft", cv: [15, 16, 17], m: "m", mv: [5] },
  { n: "school bus", d: "long", c: "ft", cv: [35, 40], m: "m", mv: [11, 12] },
  { n: "football field", d: "long", c: "yd", cv: [100] },
  { n: "soccer field", d: "long", c: "yd", cv: [100], m: "m", mv: [100] },
  { n: "classroom", d: "long", m: "m", mv: [9, 10] },
  { n: "swimming pool", d: "long", m: "m", mv: [25, 50] },
];
const unit12 = (o: Ob12, s: Sys12) => (s === "c" ? o.c : o.m);
const vals12 = (o: Ob12, s: Sys12) => (s === "c" ? o.cv : o.mv) ?? [];
const obs12 = (s: Sys12, us: U12[]) => OB12.filter((o) => us.includes(unit12(o, s) as U12));
const UNITS12: Record<Sys12, U12[]> = { c: ["in", "ft", "yd"], m: ["cm", "m"] };
const how12 = (o: Ob12) => `how ${o.d} ${a12(o.n)} is`;
/** "it is short", "it is long", "it is very long" (tall things: tall). */
const size12 = (o: Ob12, u: U12) => (u === "in" || u === "cm" ? "short" : u === "yd" ? `very ${o.d}` : o.d);
/** "A bed is long: measure it in feet." */
const fit12 = (o: Ob12, s: Sys12) => { const u = unit12(o, s)!; return `${A12(o.n)} is ${size12(o, u)}: measure it in ${pl12(u)}.`; };
/** Several different things from a list. */
const some12 = <T,>(rnd: Rnd, l: T[], k: number) => shuffled(rnd, l).slice(0, k);
const LT12: LenThing[] = ["pencil", "crayon", "ribbon", "chopstick", "paintbrush"];
const STUFF12 = ["ribbon", "rope", "string", "board"];
/** Things measured in a unit: short ones in inches or centimeters, long ones in feet, yards or meters. */
const stuff12 = (u: U12) => (u === "in" || u === "cm" ? ["ribbon", "string", "rope"] : ["rope", "hose"]);
const COL12 = ["red", "blue", "green", "yellow"];

// ---- 12-1: measuring with objects ----
/** "Each cube is 1 inch long. How long is the pencil?" (cubes under it). */
function cubeIn12(rnd: Rnd, level: Level): Question {
  const t = pick(rnd, LT12), n = int(rnd, 5, 9), why = `${n} cubes lie end to end under the ${t}, 1 inch for each cube: ${L12(n, "in")}.`;
  return textQ(level, `Each cube is 1 inch long. How long is the ${t}?`, L12(n, "in"), shuffled(rnd, [[L12(n + 1, "in"), `Count each cube once. ${why}`], [L12(n - 1, "in"), `A cube was missed. ${why}`], [L12(n, "ft"), `A cube is 1 inch, not 1 foot. ${why}`]]), `${L12(n, "in")}. ${why}`, { pic: { kind: "measure", t, n, unit: "cube", layout: "ok" } });
}
/** "Each paper clip is 2 inches long. How many inches long is the ribbon?" (clips under it). */
function clipIn12(rnd: Rnd, level: Level): Question {
  const t = pick(rnd, LT12), n = int(rnd, 5, 9), k = 2, r = n * k, why = `${n} clips, 2 inches each: count by 2s, ${Array.from({ length: n }, (_, i) => 2 * (i + 1)).join(", ")}.`;
  return nq9(level, `Each paper clip is ${k} inches long. How many inches long is the ${t}?`, r, [[n, `${n} counts the clips. Each clip is 2 inches: ${why}`], [n + k, `That adds 2 once. ${why}`], [r - k, `A clip was missed. ${why}`]], `${r}. ${why}`, { pic: { kind: "measure", t, n, unit: "clip", layout: "ok" } }, 100);
}
/** "Each craft stick is 5 inches long. The rope is 4 craft sticks long. How many inches long is the rope?" */
function stickIn12(rnd: Rnd, level: Level, ks: number[], ns: [number, number]): Question {
  const k = pick(rnd, ks), n = int(rnd, ...ns), x = pick(rnd, STUFF12), r = k * n, why = `Count by ${k}s, once for each stick: ${Array.from({ length: n }, (_, i) => k * (i + 1)).join(", ")}.`;
  return nq9(level, `Each craft stick is ${k} inches long. The ${x} is ${n} craft sticks long. How many inches long is the ${x}?`, r, [[n, `${n} counts the sticks, not the inches. ${why}`], [n + k, `Do not add ${k} and ${n}: each stick is ${k} inches. ${why}`], [r - k, `A stick was missed. ${why}`], [r + k, `One stick too many. ${why}`]], `${r}. ${why}`, {}, 100);
}
/** "The rug is 6 of Dad's steps long. One of Dad's steps is as long as 2 of Mia's steps. How many of Mia's steps long is the rug?" */
function steps12(rnd: Rnd, level: Level): Question {
  const N = pick(rnd, NAMES), n = int(rnd, 4, 9), k = pick(rnd, [2, 3]), r = n * k, x = pick(rnd, ["rug", "path", "hall", "garden"]), why = `Each of Dad's steps is ${k} of ${N}'s steps: count by ${k}s ${n} times, ${Array.from({ length: n }, (_, i) => k * (i + 1)).join(", ")}. A smaller step fits more times.`;
  return nq9(level, `The ${x} is ${n} of Dad's steps long. One of Dad's steps is as long as ${k} of ${N}'s steps. How many of ${N}'s steps long is the ${x}?`, r, [[n, `${N}'s steps are shorter, so more of them fit. ${why}`], [n + k, `Do not add ${n} and ${k}. ${why}`], [r - k, `A step was missed. ${why}`]], `${r}. ${why}`, {}, 100);
}
/** "A shelf is 3 rulers long and 5 inches more. Each ruler is 12 inches long. How many inches long is the shelf?" */
function rulers12(rnd: Rnd, level: Level): Question {
  const n = int(rnd, 2, 3), e = int(rnd, 2, 9), x = pick(rnd, ["shelf", "bench", "table", "window"]), r = 12 * n + e, why = `${Array.from({ length: n }, () => 12).join(" and ")} make ${12 * n}; ${e} more make ${r}.`;
  return nq9(level, `The ${x} is ${n} rulers long and ${e} inches more. Each ruler is 12 inches long. How many inches long is the ${x}?`, r, [[n + e, `${n} counts the rulers: each ruler is 12 inches. ${why}`], [12 * n, `The ${e} inches more are left out. ${why}`], [12 + e, `There are ${n} rulers, not 1. ${why}`], [12 * (n + 1) + e, `One ruler too many. ${why}`]], `${r}. ${why}`, {}, 100);
}

// ---- 12-1, 12-3, 12-6: the unit that fits ----
/** "Which would you measure in feet?" (one thing that fits the unit, three that do not). */
function inWhich12(rnd: Rnd, level: Level, s: Sys12, u: U12, others: U12[]): Question {
  const r = pick(rnd, obs12(s, [u])), w = some12(rnd, obs12(s, others), 3);
  return textQ(level, `Which would you measure in ${pl12(u)}?`, A12(r.n), w.map((o) => [A12(o.n), fit12(o, s)]), `${A12(r.n)}. ${fit12(r, s)}`);
}
/** "Inches or feet: which fits how long a bed is?" (four sentences: a unit and a reason). */
function why12(rnd: Rnd, level: Level, s: Sys12): Question {
  const [lo, hi] = s === "c" ? (["in", "ft"] as U12[]) : (["cm", "m"] as U12[]), o = pick(rnd, obs12(s, [lo, hi])), u = unit12(o, s)!, big = o.d, sm = "short";
  const opt = (x: U12, w: string) => `${cap(pl12(x))}: it is ${w}`, right = opt(u, u === lo ? sm : big);
  const all = [opt(lo, sm), opt(hi, big), opt(lo, big), opt(hi, sm)].filter((x) => x !== right);
  const why = (x: string) => (x.startsWith(cap(pl12(u))) ? `The unit is right, but the reason is not. ${fit12(o, s)}` : `${fit12(o, s)} ${cap(pl12(u === lo ? hi : lo))} are for ${u === lo ? `${big}er things` : "shorter things"}.`);
  return textQ(level, `${cap(pl12(lo))} or ${pl12(hi)}: which fits ${how12(o)}?`, right, all.map((x) => [x, why(x)]), `${right}. ${fit12(o, s)}`);
}
/** "Which unit is best to measure how long a bed is?" (inches, feet, yards, miles). */
function unitFor12(rnd: Rnd, level: Level, u: U12): Question {
  const o = pick(rnd, obs12("c", [u])), WHY: Record<string, string> = { in: "Inches are for short things", ft: "Feet are for longer things", yd: "Yards are for very long things", mi: "Miles are for trips from town to town" };
  return textQ(level, `Which unit is best to measure ${how12(o)}?`, cap(pl12(u)), (["in", "ft", "yd", "mi"] as U12[]).filter((x) => x !== u).map((x) => [cap(pl12(x)), `${WHY[x]}. ${fit12(o, "c")}`]), `${cap(pl12(u))}. ${fit12(o, "c")}`);
}
/** "Kim measured how long a crayon is in feet, and how tall a door is in feet. Which is true?" */
function mixed12(rnd: Rnd, level: Level, s: Sys12): Question {
  const N = pick(rnd, NAMES), [lo, ...big] = UNITS12[s], A = pick(rnd, obs12(s, [lo])), B = pick(rnd, obs12(s, big)), okA = rnd() < 0.5, okB = rnd() < 0.5;
  const uA = okA ? lo : pick(rnd, big), uB = okB ? unit12(B, s)! : lo;
  const opts = ["Both units fit", "Neither unit fits", `Only the ${A.n}'s unit fits`, `Only the ${B.n}'s unit fits`], r = opts[okA && okB ? 0 : !okA && !okB ? 1 : okA ? 2 : 3];
  const why = `${fit12(A, s)} ${fit12(B, s)}`;
  return textQ(level, `${N} measured ${how12(A)} in ${pl12(uA)}, and ${how12(B)} in ${pl12(uB)}. Which is true?`, r, opts.filter((x) => x !== r).map((x) => [x, `Check each one. ${why}`]), `${r}. ${why}`);
}
/** "Which two would you both measure in feet?" */
function list12(rnd: Rnd, level: Level, s: Sys12, u: U12): Question {
  const [r1, r2] = some12(rnd, obs12(s, [u]), 2), [b1, b2] = some12(rnd, obs12(s, UNITS12[s].filter((x) => x !== u)), 2), two = (x: Ob12, y: Ob12) => `${A12(x.n)} and ${a12(y.n)}`;
  return textQ(level, `Which two would you both measure in ${pl12(u)}?`, two(r1, r2), [[two(r1, b1), fit12(b1, s)], [two(b2, r2), fit12(b2, s)], [two(b1, b2), `${fit12(b1, s)} ${fit12(b2, s)}`]], `${two(r1, r2)}. Both are measured in ${pl12(u)}.`);
}
/** "Which list goes from the shortest unit to the longest?" */
function order12(rnd: Rnd, level: Level): Question {
  const why = "An inch is the shortest; 12 inches make a foot; 3 feet make a yard.";
  return textQ(level, "Which list goes from the shortest unit to the longest?", "inch, foot, yard", shuffled(rnd, [["foot, inch, yard", `A foot is longer than an inch. ${why}`], ["yard, foot, inch", `That goes from the longest to the shortest. ${why}`], ["inch, yard, foot", `A yard is longer than a foot. ${why}`]]), `inch, foot, yard. ${why}`);
}
/** "Which is the same length as 1 yard?" (36 inches), "... as 6 feet?" (2 yards), "... as 3 meters?" (300 centimeters). */
function same12(rnd: Rnd, level: Level, s: Sys12): Question {
  const FACT = s === "m" ? "100 centimeters make 1 meter." : "12 inches make 1 foot; 3 feet make 1 yard.";
  let q: string, r: string, w: [string, string][];
  if (s === "m") { const k = int(rnd, 2, 5); q = L12(k, "m"); r = L12(100 * k, "cm"); w = [[L12(10 * k, "cm"), `A meter is 100 centimeters, not 10. ${rep12(k, 100)} = ${100 * k}.`], [L12(k, "cm"), `${k} centimeters is far shorter. ${rep12(k, 100)} = ${100 * k}.`], [L12(100 + k, "cm"), `Count 100 for each meter: ${rep12(k, 100)} = ${100 * k}.`]]; }
  else if (rnd() < 0.5) { q = L12(1, "yd"); r = L12(36, "in"); w = [[L12(3, "in"), "3 feet make a yard, not 3 inches: 12 + 12 + 12 = 36."], [L12(12, "in"), "12 inches make a foot; a yard is 3 feet: 12 + 12 + 12 = 36."], [L12(30, "in"), "A foot is 12 inches, not 10: 12 + 12 + 12 = 36."]]; }
  else { const k = int(rnd, 2, 4); q = L12(3 * k, "ft"); r = L12(k, "yd"); w = [[L12(3 * k, "yd"), `A yard is 3 feet, so there are fewer yards than feet. ${rep12(k, 3)} = ${3 * k}.`], [L12(9 * k, "yd"), `A yard is longer than a foot, so the number is smaller. ${rep12(k, 3)} = ${3 * k}.`], [L12(k + 1, "yd"), `Count 3 for each yard: ${rep12(k, 3)} = ${3 * k}.`]]; }
  return textQ(level, `Which is the same length as ${q}?`, r, w.map(([o, t]) => [o, `${t} ${FACT}`]), `${r}. ${FACT}`);
}

// ---- 12-1, 12-6: estimating ----
/** "About how long is a pencil?" (the right unit and number; the same number in other units, ten times as much). */
function about12(rnd: Rnd, level: Level, s: Sys12, us: U12[]): Question {
  const o = pick(rnd, obs12(s, us).filter((x) => vals12(x, s).some((v) => v < 100 || unit12(x, s) !== "m"))), u = unit12(o, s)!, v = pick(rnd, vals12(o, s).filter((y) => y < 100 || u !== "m")), right = L12(v, u);
  const w: [number, U12][] = u === "in" ? [[v, "ft"], [v, "yd"], [10 * v, "in"]] : u === "ft" ? [[v, "in"], [v, "yd"], [10 * v, "ft"]] : u === "yd" ? [[v, "in"], [v, "ft"], [v / 10, "yd"]]
    : u === "cm" ? [[v, "m"], [10 * v, "cm"], [1, "m"]] : [[v, "cm"], [10 * v, "m"], [10 * v, "cm"]];
  const say = ([x, xu]: [number, U12]) => `${L12(x, xu)} is far too ${x * F12[xu] > v * F12[u] ? o.d : "short"} for ${a12(o.n)}. It is about ${right}: ${size12(o, u)} things are measured in ${pl12(u)}.`;
  return textQ(level, `About how ${o.d} is ${a12(o.n)}?`, right, w.map((x) => [L12(...x), say(x)]), `${right}. ${fit12(o, s)}`);
}
/** Benchmarks: things about 1 unit long. */
const BENCH12: Record<"in" | "ft" | "yd" | "cm" | "m", string[]> = { in: ["bottle cap", "button"], ft: ["school ruler", "loaf of bread"], yd: ["baseball bat", "guitar"], cm: ["bean", "bead"], m: ["guitar", "baseball bat"] };
/** "Which is about 1 foot long?" (the others are less than half or more than double). */
function bench12(rnd: Rnd, level: Level, s: Sys12, u: "in" | "ft" | "yd" | "cm" | "m"): Question {
  const b = pick(rnd, BENCH12[u]), V = F12[u], far = OB12.filter((o) => vals12(o, s).length && vals12(o, s).every((v) => v * F12[unit12(o, s)!] * 2 < V || v * F12[unit12(o, s)!] > 2 * V));
  const w = some12(rnd, far, 3), say = (o: Ob12) => { const x = vals12(o, s)[0] * F12[unit12(o, s)!]; return `${A12(o.n)} is about ${L12(vals12(o, s)[0], unit12(o, s)!)}: far ${x > V ? "longer" : "shorter"} than ${L12(1, u)}.`; };
  return textQ(level, `Which is about ${L12(1, u)} long?`, A12(b), w.map((o) => [A12(o.n), say(o)]), `${A12(b)}. ${A12(b)} is about ${L12(1, u)} long: a good thing to picture when you estimate.`);
}
/** "A small paper clip is about 1 inch long. The ribbon is about 7 paper clips long. About how long is the ribbon?" */
function benchCount12(rnd: Rnd, level: Level, s: Sys12, k: number): Question {
  const B: [string, U12, string, string[], [number, number]][] = s === "c"
    ? [["A small paper clip is about 1 inch long", "in", "paper clips", ["ribbon", "string", "stick"], [4, 9]], ["Dad's shoe is about 1 foot long", "ft", "of Dad's shoes", ["rug", "bench", "rope"], [4, 9]], ["A big step is about 1 yard long", "yd", "big steps", ["hall", "path", "garden"], [12, 30]]]
    : [["A fingertip is about 1 centimeter wide", "cm", "fingertips", ["eraser", "shell", "leaf"], [3, 9]], ["A big step is about 1 meter long", "m", "big steps", ["hall", "path", "garden"], [12, 40]]];
  const [b, u, un, xs, nr] = B[k % B.length], n = int(rnd, ...nr), x = pick(rnd, xs), right = L12(n, u), why = `Each of the ${n} ${un.replace(/^of /, "")} is about ${L12(1, u)}: about ${right}.`;
  const others: [string, string][] = s === "c" ? UNITS12.c.filter((y) => y !== u).map((y) => [L12(n, y), `The unit is ${pl12(u)}, not ${pl12(y)}. ${why}`]) : [[L12(n, u === "cm" ? "m" : "cm"), `The unit is ${pl12(u)}. ${why}`], [L12(n, u === "cm" ? "in" : "ft"), `That is not the unit of the ${un.replace(/^of /, "")}. ${why}`]];
  return textQ(level, `${b}. The ${x} is about ${n} ${un} long. About how long is the ${x}?`, right, [...others, [L12(1, u), `That is just one of them. ${why}`]], `${right}. ${why}`);
}
/** "A bed is about 6 feet long. A board is a little longer than the bed. About how long is the board?" */
function nearOne12(rnd: Rnd, level: Level, s: Sys12): Question {
  const o = pick(rnd, OB12.filter((x) => x.d === "long" && vals12(x, s).some((v) => v >= 5))), u = unit12(o, s)!, v = pick(rnd, vals12(o, s).filter((y) => y >= 5)), k = Math.max(1, Math.round(v / 10)), longer = rnd() < 0.5;
  const x = pick(rnd, u === "in" || u === "cm" ? ["ribbon", "string", "straw"] : ["rope", "fence", "path"]), r = longer ? v + k : v - k, wr = longer ? v - k : v + k, ou: U12 = u === "in" ? "ft" : u === "ft" ? "in" : u === "yd" ? "ft" : u === "cm" ? "m" : "cm";
  const why = `A little ${longer ? "longer" : "shorter"} than ${L12(v, u)} is a little ${longer ? "more" : "less"} than ${v}, in the same unit: about ${L12(r, u)}.`;
  return textQ(level, `${A12(o.n)} is about ${L12(v, u)} long. A ${x} is a little ${longer ? "longer" : "shorter"} than the ${o.n}. About how long is the ${x}?`, L12(r, u),
    [[L12(wr, u), `That is ${longer ? "shorter" : "longer"} than the ${o.n}. ${why}`], [L12(r, ou), `Keep the unit: ${pl12(ou)} are not ${pl12(u)}. ${why}`], [L12(10 * r, u), `That is far ${"longer"} than the ${o.n}. ${why}`]], `${L12(r, u)}. ${why}`);
}

// ---- 12-1, 12-7: different units ----
const rep12 = (k: number, f: number) => Array.from({ length: k }, () => f).join(" + ");
/** "A board is 2 feet long. How many inches long is it?" (and yards to feet, meters to centimeters, centimeters to meters). */
function conv12(rnd: Rnd, level: Level, from: U12, to: U12, ks: [number, number]): Question {
  const x = pick(rnd, STUFF12), k = int(rnd, ...ks);
  if (F12[from] < F12[to]) { // centimeters to meters
    const n = 100 * k, why = `100 centimeters make 1 meter: ${rep12(k, 100)} = ${n}, so ${L12(k, "m")}.`;
    return nq9(level, `The ${x} is ${n} centimeters long. How many meters long is it?`, k, [[n, `That is the number of centimeters. ${why}`], [10 * k, `Not 10 centimeters in a meter: 100. ${why}`], [k + 1, `Count the hundreds again. ${why}`]], `${k}. ${why}`, {}, 1000);
  }
  const f = F12[from] / F12[to], r = k * f, why = `${f} ${pl12(to)} make 1 ${UW12[from][0]}: ${rep12(k, f)} = ${r}.`;
  return nq9(level, `The ${x} is ${L12(k, from)} long. How many ${pl12(to)} long is it?`, r, [[k, `${k} is the number of ${pl12(from)}. Each is ${L12(f, to)}: ${why}`], [k + f, `Do not add ${k} and ${f}. ${why}`], [r - f, `One ${UW12[from][0]} was missed. ${why}`], [r + f, `One ${UW12[from][0]} too many. ${why}`]], `${r}. ${why}`, {}, 1000);
}
/** "The ribbon is 1 foot and 4 inches long. How many inches long is it?" */
function mix12(rnd: Rnd, level: Level, s: Sys12): Question {
  const x = pick(rnd, STUFF12);
  if (s === "m") {
    const k = int(rnd, 1, 2), c = int(rnd, 11, 89), r = 100 * k + c, why = `${L12(k, "m")} is ${100 * k} centimeters; ${100 * k} and ${c} make ${r}.`;
    return nq9(level, `The ${x} is ${L12(k, "m")} and ${c} centimeters long. How many centimeters long is it?`, r, [[k + c, `A meter is 100 centimeters, not 1. ${why}`], [10 * k + c, `A meter is 100 centimeters, not 10. ${why}`], [r + 100, `That counts one meter too many. ${why}`]], `${r}. ${why}`, {}, 1000);
  }
  if (rnd() < 0.5) {
    const k = int(rnd, 1, 2), e = int(rnd, 2, 10), r = 12 * k + e, why = `${L12(k, "ft")} is ${12 * k} inches; ${12 * k} and ${e} make ${r}.`;
    return nq9(level, `The ${x} is ${L12(k, "ft")} and ${e} inches long. How many inches long is it?`, r, [[k + e, `A foot is 12 inches, not 1. ${why}`], [10 * k + e, `A foot is 12 inches, not 10. ${why}`], [r + 12, `That counts one foot too many. ${why}`]], `${r}. ${why}`, {}, 100);
  }
  const k = int(rnd, 1, 3), e = int(rnd, 1, 2), r = 3 * k + e, why = `${L12(k, "yd")} is ${3 * k} feet; ${3 * k} and ${e} make ${r}.`;
  return nq9(level, `The ${x} is ${L12(k, "yd")} and ${L12(e, "ft")} long. How many feet long is it?`, r, [[k + e, `A yard is 3 feet, not 1. ${why}`], [12 * k + e, `A yard is 3 feet; 12 inches make a foot. ${why}`], [r + 3, `That counts one yard too many. ${why}`]], `${r}. ${why}`, {}, 100);
}
/** "Leo measures a desk in feet, then in inches. Which is true?" */
function bigger12(rnd: Rnd, level: Level, s: Sys12): Question {
  const N = pick(rnd, NAMES), [sm, bg]: U12[] = s === "c" ? pick(rnd, [["in", "ft"], ["ft", "yd"]] as U12[][]) : ["cm", "m"], x = pick(rnd, ["desk", "rug", "rope", "hall"]), first = rnd() < 0.5;
  const why = `${cap(pl12(sm))} are shorter than ${pl12(bg)}, so more of them fit: the number in ${pl12(sm)} is bigger. The ${x} stays the same.`;
  return textQ(level, `${N} measures the ${x} in ${pl12(first ? sm : bg)}, then in ${pl12(first ? bg : sm)}. Which is true?`, `More ${pl12(sm)} than ${pl12(bg)}`,
    [[`More ${pl12(bg)} than ${pl12(sm)}`, why], ["The same number of each", `The units are not the same size. ${why}`], ["You cannot tell", `You can tell from the sizes of the units. ${why}`]], `More ${pl12(sm)} than ${pl12(bg)}. ${why}`);
}
/** "A rope is 3 feet long. Ana says it is 36 inches. Ben says it is 3 yards. Who is right?" */
function both12(rnd: Rnd, level: Level, s: Sys12): Question {
  const [A, B] = some12(rnd, NAMES, 2), x = pick(rnd, STUFF12);
  let k: number, u: U12, claims: [string, boolean][];
  if (s === "m") { k = int(rnd, 2, 5); u = "m"; claims = [[L12(100 * k, "cm"), true], [L12(10 * k, "cm"), false], [L12(k, "cm"), false]]; }
  else { k = int(rnd, 2, 3); u = "ft"; claims = [[L12(12 * k, "in"), true], [L12(k, "yd"), false], [L12(k, "in"), false]]; if (k === 3) claims.push([L12(1, "yd"), true]); }
  const okA = rnd() < 0.5, okB = rnd() < 0.5, cA = pick(rnd, claims.filter((c) => c[1] === okA)), cBs = claims.filter((c) => c[1] === okB && c[0] !== cA[0]);
  if (!cBs.length) return both12(rnd, level, s);
  const cB = pick(rnd, cBs);
  const opts = [A, B, "Both", "Neither"], r = okA && okB ? "Both" : !okA && !okB ? "Neither" : okA ? A : B;
  const said = (n: string, c: [string, boolean]) => `${n}: ${c[0]} ${c[1] ? "is" : "is not"} ${L12(k, u)}.`, why = `${said(A, cA)} ${said(B, cB)} ${s === "m" ? "100 centimeters make 1 meter." : "12 inches make 1 foot; 3 feet make 1 yard."}`;
  return textQ(level, `The ${x} is ${L12(k, u)} long. ${A} says it is ${cA[0]}. ${B} says it is ${cB[0]}. Who is right?`, r, opts.filter((o) => o !== r).map((o) => [o, `Check each one. ${why}`]), `${r}. ${why}`);
}
/** "Which is the longest?" (a whole unit against a bigger number of smaller units). */
function cmpU12(rnd: Rnd, level: Level, s: Sys12): Question {
  return re9(() => {
    const [bu, su]: U12[] = s === "m" ? ["m", "cm"] : pick(rnd, [["ft", "in"], ["yd", "ft"], ["yd", "in"]] as U12[][]), f = F12[bu] / F12[su], k = s === "m" ? 1 : int(rnd, 1, 2), V = k * f;
    if (V < 6) return undefined;
    const lo = Math.max(2, Math.ceil(V / 2)), others = some12(rnd, Array.from({ length: V - lo }, (_, i) => lo + i), 3);
    if (others.length < 3) return undefined;
    const why = `${L12(k, bu)} is ${L12(V, su)}: more than ${others.map((o) => o).sort((a, b) => b - a)[0]}.`;
    return textQ(level, "Which is the longest?", L12(k, bu), others.map((o) => [L12(o, su), `${L12(o, su)} is less than ${L12(V, su)}. A bigger number of a smaller unit can be shorter. ${why}`]), `${L12(k, bu)}. ${why}`);
  });
}

// ---- 12-2, 12-5, 12-9: rulers ----
const TO12 = { in: 10, cm: 12 } as const;
type RU12 = "in" | "cm";
const otherU12 = (u: RU12): U12 => (u === "in" ? "cm" : "in");
/** A thing on a ruler: its length (whole units, or not with `near`) and its start. */
function onRuler12(rnd: Rnd, u: RU12, lens: [number, number], froms: [number, number], near = false, not?: LenThing) {
  return re9(() => {
    const t = pick(rnd, LT12.filter((x) => x !== not)), L = int(rnd, ...lens), f = int(rnd, ...froms), d = near ? pick(rnd, [-1, 1]) * (0.2 + 0.05 * int(rnd, 0, 3)) : 0, len = L + d;
    return L >= 2 && f + len <= TO12[u] - 0.3 ? { t, L, f, len, e: f + L } : undefined;
  });
}
/** The ruler drawn only as long as the question needs (1 to 3 units past the last end; at least 6 inches or 8
 *  centimeters), so the picture stays big on a phone. */
const rPic12 = (rnd: Rnd, u: RU12, items: { t: LenThing; from: number; len: number }[]): CountPic => ({ kind: "ruler", unit: u, to: Math.min(TO12[u], Math.max(u === "in" ? 6 : 8, Math.ceil(Math.max(...items.map((x) => x.from + x.len)) + int(rnd, 1, 3)))), items });
const rWhy12 = (L: number, f: number, u: RU12, near = false) => (f === 0 ? `It starts at 0 and ends ${near ? "nearest to" : "at"} ${L}: ${L12(L, u)}.` : `It starts at ${f} and ends ${near ? "nearest to" : "at"} ${f + L}: count the spaces from ${f} to ${f + L}, ${L12(L, u)}.`);
/** "How long is the pencil?" (`near`: "About how long ..., to the nearest inch?"). */
function readR12(rnd: Rnd, level: Level, u: RU12, lens: [number, number], froms: [number, number], near = false): Question {
  const { t, L, f, len, e } = onRuler12(rnd, u, lens, froms, near), why = rWhy12(L, f, u, near), c: [string, string][] = [];
  if (near) { const o = len > L ? L + 1 : L - 1; c.push([L12(o, u), `The end is nearer to the ${f + L} mark than to the ${f + o} mark. ${why}`]); }
  if (f > 0) c.push([L12(e, u), `${e} is where it ends, but it does not start at 0. ${why}`]);
  c.push([L12(L + 1, u), `Count the spaces between the marks, not the marks. ${why}`], [L12(L, otherU12(u)), `This ruler shows ${pl12(u)}, not ${pl12(otherU12(u))}. ${why}`], [L12(L - 1, u), `Count again. ${why}`]);
  return textQ(level, near ? `About how long is the ${t}, to the nearest ${UW12[u][0]}?` : `How long is the ${t}?`, L12(L, u), c, `${L12(L, u)}. ${why}`, { pic: rPic12(rnd, u, [{ t, from: f, len }]) });
}
/** "A string is 3 inches longer than the pencil. How long is the string?" (one thing on a ruler). */
function plusR12(rnd: Rnd, level: Level, u: RU12, longer: boolean, froms: [number, number]): Question {
  const { t, L, f, e } = onRuler12(rnd, u, longer ? [3, 6] : [5, 9], froms), k = int(rnd, 2, longer ? 5 : L - 2), r = longer ? L + k : L - k, why = `${rWhy12(L, f, u)} ${longer ? `${L} and ${k} more make ${r}` : `${k} less than ${L} is ${r}`}.`;
  const c: [string, string][] = [...(L - k > 0 || !longer ? [[L12(longer ? L - k : L + k, u), `${longer ? "Longer" : "Shorter"} means ${longer ? "more" : "less"}. ${why}`] as [string, string]] : []), [L12(L, u), `That is the ${t} alone. ${why}`]];
  if (f > 0) c.push([L12(longer ? e + k : e - k, u), `The ${t} is not ${L12(e, u)}: it starts at ${f}. ${why}`]);
  c.push([L12(r + 1, u), `Count the spaces, not the marks. ${why}`], [L12(k, u), `${L12(k, u)} is only how much ${longer ? "longer" : "shorter"} it is. ${why}`], [L12(r - 1, u), `Count again. ${why}`]);
  return textQ(level, `A string is ${L12(k, u)} ${longer ? "longer" : "shorter"} than the ${t}. How long is the string?`, L12(r, u), c, `${L12(r, u)}. ${why}`, { pic: rPic12(rnd, u, [{ t, from: f, len: L }]) });
}
/** "Kai says the pencil is 8 inches long. What did Kai do wrong?" */
function wrongR12(rnd: Rnd, level: Level, u: RU12): Question {
  return re9(() => {
    const N = pick(rnd, NAMES), kind = int(rnd, 0, 2), { t, L, f, e } = onRuler12(rnd, u, [3, 7], kind === 1 ? [0, 0] : [2, 5]);
    if (f === L + 1 || f === L) return undefined;
    const said = kind === 0 ? e : kind === 1 ? L + 1 : f, why = rWhy12(L, f, u);
    const opts = ["Read the end", "Counted marks", "Read the start", "Nothing wrong"], r = opts[kind];
    const T = [`${N} read only the end, but the ${t} does not start at 0. ${why}`, `${N} counted the marks: with 0, there is 1 more mark than spaces. ${why}`, `${N} read only the start, and the start is not the length. ${why}`, `${L12(said, u)} is not right. ${why}`];
    return textQ(level, `${N} says the ${t} is ${L12(said, u)} long. What did ${N} do wrong?`, r, opts.map((o, i): [string, string] => [o, T[i]]).filter(([o]) => o !== r), `${r}. ${why}`, { pic: rPic12(rnd, u, [{ t, from: f, len: L }]) });
  });
}
/** Two things on one ruler: how much longer, which and by how much, both end to end. */
function twoR12(rnd: Rnd, level: Level, u: RU12, form: "diff" | "which" | "sum", same: boolean): Question {
  return re9(() => {
    const [A, B] = some12(rnd, form === "which" ? LT12.slice(0, 3) : LT12, 2), L1 = int(rnd, 4, u === "in" ? 9 : 10), L2 = int(rnd, 2, L1 - 1), fa = same ? 0 : int(rnd, 0, TO12[u] - L1), fb = same ? 0 : int(rnd, 0, TO12[u] - L2);
    const D = L1 - L2, S = L1 + L2, ends = Math.abs(fa + L1 - (fb + L2));
    if (fa + L1 > TO12[u] || fb + L2 > TO12[u] || (!same && (fa === fb || ends === D || ends === 0))) return undefined;
    if (form === "sum" && S > (u === "in" ? 16 : 25)) return undefined;
    const items = shuffled(rnd, [{ t: A, from: fa, len: L1 }, { t: B, from: fb, len: L2 }]), lw = (x: string) => x[0].toLowerCase() + x.slice(1), why = `The ${A}: ${lw(rWhy12(L1, fa, u))} The ${B}: ${lw(rWhy12(L2, fb, u))}`, pic = rPic12(rnd, u, items);
    if (form === "sum") return textQ(level, `End to end, how long are the ${A} and the ${B}?`, L12(S, u), [[L12(D, u), `That is how much longer one is. End to end, add: ${L1} and ${L2} make ${S}. ${why}`], [L12(L1, u), `That is the ${A} alone. ${why}`], ...(same ? [] : [[L12(fa + L1 + fb + L2, u), `That adds where they end; they do not start at 0. ${why}`] as [string, string]]), [L12(S + 1, u), `Count again. ${why}`]], `${L12(S, u)}. ${why} ${L1} and ${L2} make ${S}.`, { pic });
    const cmp = `${L1} is ${D} more than ${L2}.`;
    if (form === "diff") return textQ(level, `How much longer is the ${A} than the ${B}?`, L12(D, u), [...(same ? [] : [[L12(ends, u), `That compares where they end, but they do not start at the same mark. ${why}`] as [string, string]]), [L12(L1, u), `That is the ${A} alone. ${why}`], [L12(S, u), `That adds them. ${why}`], [L12(D + 1, u), `Count the spaces, not the marks. ${why}`]], `${L12(D, u)}. ${why} ${cmp}`, { pic });
    const by = (x: string, n: number) => `${cap(x)}, by ${n}`;
    return textQ(level, `Which is longer, and by how many ${pl12(u)}?`, by(A, D), [[by(B, D), `The ${B} is shorter. ${why}`], ...(same ? [] : [[by(A, ends), `That compares where they end; they do not start at the same mark. ${why}`] as [string, string]]), [by(A, D + 1), `Count the spaces, not the marks. ${why}`], [by(B, D + 1), `The ${B} is shorter. ${why}`]], `${by(A, D)}. ${why} ${cmp}`, { pic });
  });
}
/** "Which tells how long the pencil is, precisely?" */
function precise12(rnd: Rnd, level: Level, u: RU12): Question {
  const { t, L, f, e } = onRuler12(rnd, u, [3, 7], [1, 3]), why = rWhy12(L, f, u);
  return textQ(level, `Which tells how long the ${t} is, precisely?`, L12(L, u), [[String(L), `A number alone does not say which unit. ${why}`], [L12(L, otherU12(u)), `This ruler shows ${pl12(u)}. ${why}`], [L12(e, u), `${e} is where it ends, but it starts at ${f}. ${why}`]], `${L12(L, u)}. ${why}`, { pic: rPic12(rnd, u, [{ t, from: f, len: L }]) });
}
/** "Where should the end of the pencil be, so its other end shows its length?" */
function lineUp12(rnd: Rnd, level: Level): Question {
  const t = pick(rnd, LT12), why = "Start at 0: then the mark at the other end is the length, with nothing to take away.";
  return textQ(level, `Where should one end of the ${t} be, so the mark at its other end is its length?`, "At the 0 mark", [["At the 1 mark", `From 1, the mark at the end is 1 more than the length. ${why}`], ["At the edge of the ruler", `The edge is not always 0: many rulers have a little space before 0. ${why}`], ["At any mark", `From another mark, the end is not the length. ${why}`]], `At the 0 mark. ${why}`);
}
/** "Kai measures a ribbon: about 1 foot. Mei measures it: 14 inches. Whose length is more precise?" */
function unitPrec12(rnd: Rnd, level: Level, s: Sys12): Question {
  const [A, B] = some12(rnd, NAMES, 2), x = pick(rnd, STUFF12), [bu, su]: U12[] = s === "m" ? ["m", "cm"] : ["ft", "in"], v = s === "m" ? int(rnd, 105, 140) : int(rnd, 13, 16);
  const why = `${cap(pl12(su))} are smaller than ${pl12(bu)}, so ${L12(v, su)} tells the length more exactly than about ${L12(1, bu)}.`;
  return textQ(level, `${A} measures a ${x}: about ${L12(1, bu)}. ${B} measures it: ${L12(v, su)}. Whose length is more precise?`, `${B}'s`, [[`${A}'s`, `A bigger unit is less exact. ${why}`], ["They are the same", `Both fit, but one unit is smaller. ${why}`], ["You cannot tell", `You can tell from the units. ${why}`]], `${B}'s. ${why}`);
}

// ---- 12-4, 12-7: tools ----
const TOOL12: Record<Sys12, [string, string, string, U12]> = { c: ["an inch ruler", "a yardstick", "a measuring tape", "in"], m: ["a centimeter ruler", "a meter stick", "a measuring tape", "cm"] };
const AROUND12 = ["around a pumpkin", "around a tree trunk", "around your head", "around a ball", "around a vase"];
const LONG12 = ["how long a rug is", "how tall a door is", "how long a bed is", "how wide a window is"];
const toolWhy12 = (s: Sys12) => { const [r, y] = TOOL12[s]; return `${cap(r)} is for short things, ${y} for longer straight things, and a measuring tape bends to go around things.`; };
/** "Which would you measure with an inch ruler?" */
function toolWhich12(rnd: Rnd, level: Level, s: Sys12): Question {
  const [r] = TOOL12[s], o = pick(rnd, obs12(s, [s === "c" ? "in" : "cm"]).filter((x) => vals12(x, s).every((v) => v * F12[unit12(x, s)!] <= (s === "c" ? 11 : 28)))), w = some12(rnd, obs12(s, s === "c" ? ["ft", "yd"] : ["m"]), 3);
  return textQ(level, `Which would you measure with ${r}?`, A12(o.n), w.map((x) => [A12(x.n), `${A12(x.n)} is far longer than ${r}. ${toolWhy12(s)}`]), `${A12(o.n)}. It is shorter than ${r}. ${toolWhy12(s)}`);
}
/** "Which tool is best to measure around a pumpkin?" / "... how long a rug is?" */
function toolFor12(rnd: Rnd, level: Level, s: Sys12, around: boolean): Question {
  const [r, y, tp] = TOOL12[s], what = pick(rnd, around ? AROUND12 : LONG12), right = around ? tp : y;
  const c: [string, string][] = around ? [[r, `A ruler cannot bend around it. ${toolWhy12(s)}`], [y, `A stick cannot bend around it. ${toolWhy12(s)}`], ["a balance scale", "A balance scale tells which is heavier, not how long."]]
    : [[r, `${cap(r)} is short: you would move it many times. ${toolWhy12(s)}`], ["a paper clip", `A paper clip is far too short to measure with. ${toolWhy12(s)}`], ["a balance scale", "A balance scale tells which is heavier, not how long."]];
  return textQ(level, `Which tool is best to measure ${what}?`, cap(right), c.map(([o, t]) => [cap(o), t]), `${cap(right)}. ${toolWhy12(s)}`);
}
/** "A yardstick is 3 feet long. The rug is 2 yardsticks long. How many feet long is the rug?" */
function toolLen12(rnd: Rnd, level: Level, s: Sys12): Question {
  const x = pick(rnd, ["rug", "hall", "fence", "path"]), [name, f, u, ks]: [string, number, U12, [number, number]] = s === "c" ? pick(rnd, [["yardstick", 3, "ft", [2, 6]], ["inch ruler", 12, "in", [2, 4]]] as [string, number, U12, [number, number]][]) : pick(rnd, [["meter stick", 100, "cm", [2, 6]], ["centimeter ruler", 30, "cm", [2, 3]]] as [string, number, U12, [number, number]][]);
  const k = int(rnd, ...ks), r = k * f, why = `Each ${name} is ${L12(f, u)}: ${rep12(k, f)} = ${r}.`;
  return nq9(level, `${A12(name)} is ${L12(f, u)} long. The ${x} is ${k} ${name}s long. How many ${pl12(u)} long is the ${x}?`, r, [[k, `${k} counts the ${name}s, not the ${pl12(u)}. ${why}`], [k + f, `Do not add ${k} and ${f}. ${why}`], [r - f, `One ${name} was missed. ${why}`], [r + f, `One ${name} too many. ${why}`]], `${r}. ${why}`, {}, 1000);
}
/** "Ben measures how long a rug is with an inch ruler. Why is a yardstick better?" */
function whyTool12(rnd: Rnd, level: Level, s: Sys12): Question {
  const N = pick(rnd, NAMES), [r, y] = TOOL12[s], what = pick(rnd, LONG12), right = "It needs fewer moves";
  return textQ(level, `${N} measures ${what} with ${r}. Why is ${y} better?`, right, [["It is shorter than the ruler", `${cap(y)} is longer than ${r}. ${toolWhy12(s)}`], ["It bends around things", `A measuring tape bends; ${y} does not. ${toolWhy12(s)}`], ["It makes the length longer", `The length stays the same with any tool. ${toolWhy12(s)}`]], `${right}. ${cap(y)} is longer than ${r}, so ${N} lays it down fewer times and makes fewer mistakes.`);
}
/** "Which can you measure only with a measuring tape, not with a ruler or a yardstick?" */
function toolPick12(rnd: Rnd, level: Level, s: Sys12): Question {
  const [r, y] = TOOL12[s], what = pick(rnd, AROUND12), w = some12(rnd, [...LONG12, `how long ${a12("crayon")} is`, `how long ${a12("book")} is`], 3);
  return textQ(level, `Which can you measure only with a measuring tape, not with ${r} or ${y}?`, cap(what), w.map((x) => [cap(x), `A straight length: ${r} or ${y} works. Only a measuring tape bends around things.`]), `${cap(what)}. Only a measuring tape bends around things.`);
}

// ---- 12-8: comparing lengths ----
/** Two lengths to compare (two-digit, d the difference, `brk` whether the ones need a broken ten). */
const pair12 = (rnd: Rnd, lo: number, hi: number, brk: boolean) => re9(() => { const a = int(rnd, lo, hi), b = int(rnd, 12, a - 11); return (a % 10 < b % 10) === brk && b % 10 !== 0 && a % 10 !== 0 ? [a, b] : undefined; });
const subWhy12 = (a: number, b: number, u: U12) => `${a} − ${b} = ${a - b}, so ${L12(a - b, u)}.`;
/** "The red ribbon is 45 centimeters long. The blue ribbon is 28 centimeters long. How many centimeters longer is the red ribbon?" */
function howMuch12(rnd: Rnd, level: Level, u: U12, lo: number, hi: number, brk: boolean, pic = false): Question {
  const [a, b] = pair12(rnd, lo, hi, brk), [c1, c2] = some12(rnd, COL12, 2), x = pick(rnd, stuff12(u)), d = a - b, why = subWhy12(a, b, u);
  return nq9(level, `The ${c1} ${x} is ${L12(a, u)} long. The ${c2} ${x} is ${L12(b, u)} long. How many ${pl12(u)} longer is the ${c1} ${x}?`, d, [[a + b, `"How much longer" compares: subtract. ${why}`], [absDig10(a, b), `Each smaller digit was taken from the bigger one; break a ten. ${why}`], [d + 10, brk ? `Break a ten, and the tens have 1 fewer. ${why}` : `Subtract the tens again. ${why}`], [b, `${b} is the ${c2} ${x}. ${why}`]], `${d}. ${why}`, pic ? { pic: { kind: "barCmp", big: a, small: b, ask: "diff", names: [c1, c2] } } : {}, 200);
}
/** "The rope is 64 inches long. It is 18 inches longer than the string. How long is the string?" */
function shorter12(rnd: Rnd, level: Level, u: U12): Question {
  const [a, d] = pair12(rnd, 51, 95, true), [c1, c2] = some12(rnd, COL12, 2), x = pick(rnd, stuff12(u)), b = a - d, why = `The ${c2} ${x} is the shorter one: ${subWhy12(a, d, u)}`;
  return nq9(level, `The ${c1} ${x} is ${L12(a, u)} long. It is ${L12(d, u)} longer than the ${c2} ${x}. How many ${pl12(u)} long is the ${c2} ${x}?`, b, [[a + d, `The ${c1} ${x} is longer, so the ${c2} one is shorter: subtract. ${why}`], [d, `${d} is how much longer, not the ${c2} ${x}. ${why}`], [absDig10(a, d), `Each smaller digit was taken from the bigger one; break a ten. ${why}`], [b + 10, `Break a ten, and the tens have 1 fewer. ${why}`]], `${b}. ${why}`, {}, 200);
}
/** "A board is 1 meter long. A stick is 75 centimeters long. How many centimeters longer is the board?" */
function cmpMix12(rnd: Rnd, level: Level, s: Sys12): Question {
  const [x, y] = some12(rnd, STUFF12, 2);
  const [k, bu, su, f] = s === "m" ? [1, "m", "cm", 100] as const : pick(rnd, [[2, "ft", "in", 12], [3, "ft", "in", 12], [1, "yd", "in", 36]] as const), V = k * f, b = int(rnd, Math.ceil(V / 2) + 1, V - 3), d = V - b;
  const why = `${L12(k, bu)} is ${L12(V, su)}: ${V} − ${b} = ${d}.`;
  return nq9(level, `The ${x} is ${L12(k, bu)} long. The ${y} is ${L12(b, su)} long. How many ${pl12(su)} longer is the ${x}?`, d, [[b - k, `${L12(k, bu)} is ${L12(V, su)}, not ${k}. ${why}`], [V + b, `How much longer: subtract. ${why}`], [d + 10, `Count on again from ${b} to ${V}. ${why}`], [d + 1, `Count on again from ${b} to ${V}. ${why}`]], `${d}. ${why}`, {}, 1000);
}
/** "A ribbon is 85 centimeters long. Mia cuts off 23 centimeters, then 18 centimeters. How long is it now?" or two lengths and both together. */
function twoStep12(rnd: Rnd, level: Level, u: U12, form: 0 | 1): Question {
  const N = pick(rnd, NAMES), x = pick(rnd, stuff12(u));
  if (form === 0) {
    return re9(() => {
      const a = int(rnd, 61, 99), p = int(rnd, 12, 29), q = int(rnd, 12, 29), r = a - p - q;
      if (r < 11 || a % 10 === 0) return undefined;
      const why = `${a} − ${p} = ${a - p}, then ${a - p} − ${q} = ${r}.`;
      return nq9(level, `A ${x} is ${L12(a, u)} long. ${N} cuts off ${L12(p, u)}, then ${L12(q, u)} more. How many ${pl12(u)} long is the ${x} now?`, r, [[a - p, `That is after the first cut only. ${why}`], [a - q, `Both pieces are cut off. ${why}`], [p + q, `That is what was cut off, not what is left. ${why}`]], `${r}. ${why}`, {}, 200);
    });
  }
  const [c1, c2] = some12(rnd, COL12, 2), a = int(rnd, 21, 45), k = int(rnd, 11, 29), b = a + k, r = a + b, why = `The ${c2} ${x}: ${a} + ${k} = ${b}. Both: ${a} + ${b} = ${r}.`;
  return nq9(level, `The ${c1} ${x} is ${L12(a, u)} long. The ${c2} ${x} is ${L12(k, u)} longer. How many ${pl12(u)} long are both together?`, r, [[b, `That is the ${c2} ${x} alone. ${why}`], [2 * a, `The ${c2} ${x} is longer than the ${c1} one. ${why}`], [r - 10, `Add the tens again. ${why}`]], `${r}. ${why}`, {}, 200);
}
/** "Kai's rope is 38 centimeters long. Kai ties on 25 centimeters more. How long is the rope now?" (an open number line). */
function lineCmp12(rnd: Rnd, level: Level, u: U12): Question {
  const N = pick(rnd, NAMES), a = int(rnd, 23, 58), k = int(rnd, 21, 39), r = a + k;
  if (a % 10 === 0 || k % 10 === 0 || (a % 10) + (k % 10) < 10) return lineCmp12(rnd, level, u);
  const why = `Start at ${a}, jump ${10 * Math.floor(k / 10)} to ${a + 10 * Math.floor(k / 10)}, then ${k % 10} to ${r}.`;
  return nq9(level, `${N}'s rope is ${L12(a, u)} long. ${N} ties on ${L12(k, u)} more, as the number line shows. How many ${pl12(u)} long is the rope now?`, r, [[r - 10, `The ones make a new ten. ${why}`], [k, `${k} is the piece tied on. ${why}`], [a + 10 * Math.floor(k / 10), `That is the first jump only. ${why}`]], `${r}. ${why}`, { pic: { kind: "open", start: a, steps: [10 * Math.floor(k / 10), k % 10] } }, 200);
}

const T12 = {
  // 12-1
  objects: (rnd: Rnd): Question[] => six((i, level) => [cubeIn12, (r: Rnd, l: Level) => benchCount12(r, l, "c", 0), (r: Rnd, l: Level) => stickIn12(r, l, [2, 3, 5], [3, 5]), steps12, clipIn12, rulers12][i](rnd, level)),
  inFt: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => inWhich12(r, l, "c", "in", ["ft"]), (r: Rnd, l: Level) => inWhich12(r, l, "c", "ft", ["in"]), (r: Rnd, l: Level) => why12(r, l, "c"), (r: Rnd, l: Level) => why12(r, l, "c"),
    (r: Rnd, l: Level) => mixed12(r, l, "c"), (r: Rnd, l: Level) => list12(r, l, "c", pick(r, ["in", "ft"] as U12[]))][i](rnd, level)),
  estC: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => about12(r, l, "c", ["in"]), (r: Rnd, l: Level) => bench12(r, l, "c", pick(r, ["in", "ft", "yd"] as const)), (r: Rnd, l: Level) => about12(r, l, "c", ["ft"]),
    (r: Rnd, l: Level) => benchCount12(r, l, "c", int(r, 0, 2)), (r: Rnd, l: Level) => about12(r, l, "c", ["yd", "ft"]), (r: Rnd, l: Level) => nearOne12(r, l, "c")][i](rnd, level)),
  diffC: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => same12(r, l, "c"), (r: Rnd, l: Level) => bigger12(r, l, "c"), (r: Rnd, l: Level) => conv12(r, l, "ft", "in", [2, 3]),
    (r: Rnd, l: Level) => conv12(r, l, "yd", "ft", [2, 6]), (r: Rnd, l: Level) => both12(r, l, "c"), (r: Rnd, l: Level) => (r() < 0.5 ? cmpU12(r, l, "c") : mix12(r, l, "c"))][i](rnd, level)),
  // 12-2
  inRuler: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => readR12(r, l, "in", [2, 5], [0, 0]), (r: Rnd, l: Level) => readR12(r, l, "in", [5, 9], [0, 0]), (r: Rnd, l: Level) => readR12(r, l, "in", [3, 6], [1, 3]),
    (r: Rnd, l: Level) => plusR12(r, l, "in", true, [0, 0]), (r: Rnd, l: Level) => readR12(r, l, "in", [4, 7], [2, 5]), (r: Rnd, l: Level) => wrongR12(r, l, "in")][i](rnd, level)),
  // 12-3
  inFtYd: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => unitFor12(r, l, "in"), (r: Rnd, l: Level) => unitFor12(r, l, "ft"), (r: Rnd, l: Level) => inWhich12(r, l, "c", "yd", ["in", "ft"]), order12,
    (r: Rnd, l: Level) => mixed12(r, l, "c"), (r: Rnd, l: Level) => list12(r, l, "c", pick(r, ["ft", "in"] as U12[]))][i](rnd, level)),
  // 12-4
  toolsC: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => toolWhich12(r, l, "c"), (r: Rnd, l: Level) => toolFor12(r, l, "c", true), (r: Rnd, l: Level) => toolFor12(r, l, "c", false),
    (r: Rnd, l: Level) => toolLen12(r, l, "c"), (r: Rnd, l: Level) => whyTool12(r, l, "c"), (r: Rnd, l: Level) => toolPick12(r, l, "c")][i](rnd, level)),
  // 12-5
  cmRuler: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => readR12(r, l, "cm", [3, 8], [0, 0]), (r: Rnd, l: Level) => readR12(r, l, "cm", [8, 11], [0, 0]), (r: Rnd, l: Level) => readR12(r, l, "cm", [4, 9], [1, 4]),
    (r: Rnd, l: Level) => plusR12(r, l, "cm", false, [0, 0]), (r: Rnd, l: Level) => readR12(r, l, "cm", [6, 10], [3, 6]), (r: Rnd, l: Level) => wrongR12(r, l, "cm")][i](rnd, level)),
  // 12-6
  cmM: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => inWhich12(r, l, "m", "cm", ["m"]), (r: Rnd, l: Level) => inWhich12(r, l, "m", "m", ["cm"]), (r: Rnd, l: Level) => why12(r, l, "m"), (r: Rnd, l: Level) => why12(r, l, "m"),
    (r: Rnd, l: Level) => mixed12(r, l, "m"), (r: Rnd, l: Level) => list12(r, l, "m", pick(r, ["cm", "m"] as U12[]))][i](rnd, level)),
  estM: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => about12(r, l, "m", ["cm"]), (r: Rnd, l: Level) => bench12(r, l, "m", pick(r, ["cm", "m"] as const)), (r: Rnd, l: Level) => about12(r, l, "m", ["m"]),
    (r: Rnd, l: Level) => benchCount12(r, l, "m", int(r, 0, 1)), (r: Rnd, l: Level) => nearOne12(r, l, "m"), (r: Rnd, l: Level) => nearOne12(r, l, "m")][i](rnd, level)),
  // 12-7
  toolsM: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => toolWhich12(r, l, "m"), (r: Rnd, l: Level) => toolFor12(r, l, "m", true), (r: Rnd, l: Level) => toolFor12(r, l, "m", false),
    (r: Rnd, l: Level) => toolLen12(r, l, "m"), (r: Rnd, l: Level) => whyTool12(r, l, "m"), (r: Rnd, l: Level) => toolPick12(r, l, "m")][i](rnd, level)),
  diffM: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => same12(r, l, "m"), (r: Rnd, l: Level) => bigger12(r, l, "m"), (r: Rnd, l: Level) => conv12(r, l, "m", "cm", [2, 9]),
    (r: Rnd, l: Level) => conv12(r, l, "cm", "m", [2, 9]), (r: Rnd, l: Level) => mix12(r, l, "m"), (r: Rnd, l: Level) => (r() < 0.5 ? cmpU12(r, l, "m") : both12(r, l, "m"))][i](rnd, level)),
  // 12-8
  cmpM: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => howMuch12(r, l, "cm", 31, 59, false), (r: Rnd, l: Level) => howMuch12(r, l, "cm", 31, 59, false, true), (r: Rnd, l: Level) => howMuch12(r, l, pick(r, ["cm", "m"] as U12[]), 51, 95, true),
    (r: Rnd, l: Level) => shorter12(r, l, "cm"), (r: Rnd, l: Level) => cmpMix12(r, l, "m"), (r: Rnd, l: Level) => (r() < 0.5 ? twoStep12(r, l, "cm", int(r, 0, 1) as 0 | 1) : lineCmp12(r, l, "cm"))][i](rnd, level)),
  rulerCm: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => twoR12(r, l, "cm", "diff", true), (r: Rnd, l: Level) => twoR12(r, l, "cm", "sum", true), (r: Rnd, l: Level) => twoR12(r, l, "cm", "which", true),
    (r: Rnd, l: Level) => plusR12(r, l, "cm", true, [1, 4]), (r: Rnd, l: Level) => twoR12(r, l, "cm", "diff", false), (r: Rnd, l: Level) => twoR12(r, l, "cm", "which", false)][i](rnd, level)),
  cmpC: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => howMuch12(r, l, "in", 31, 59, false), (r: Rnd, l: Level) => howMuch12(r, l, pick(r, ["ft", "yd"] as U12[]), 31, 59, false, true), (r: Rnd, l: Level) => howMuch12(r, l, pick(r, ["in", "ft"] as U12[]), 51, 95, true),
    (r: Rnd, l: Level) => shorter12(r, l, pick(r, ["in", "yd"] as U12[])), (r: Rnd, l: Level) => cmpMix12(r, l, "c"), (r: Rnd, l: Level) => (r() < 0.5 ? twoStep12(r, l, pick(r, ["in", "ft"] as U12[]), int(r, 0, 1) as 0 | 1) : lineCmp12(r, l, "in"))][i](rnd, level)),
  rulerIn: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => twoR12(r, l, "in", "diff", true), (r: Rnd, l: Level) => twoR12(r, l, "in", "sum", true), (r: Rnd, l: Level) => twoR12(r, l, "in", "which", true),
    (r: Rnd, l: Level) => plusR12(r, l, "in", false, [1, 3]), (r: Rnd, l: Level) => twoR12(r, l, "in", "diff", false), (r: Rnd, l: Level) => twoR12(r, l, "in", "which", false)][i](rnd, level)),
  // 12-9 (created)
  precise: (rnd: Rnd): Question[] => six((i, level) => [(r: Rnd, l: Level) => readR12(r, l, "in", [2, 7], [0, 0], true), (r: Rnd, l: Level) => precise12(r, l, pick(r, ["in", "cm"] as RU12[])), (r: Rnd, l: Level) => readR12(r, l, "cm", [4, 9], [1, 4], true),
    lineUp12, (r: Rnd, l: Level) => unitPrec12(r, l, pick(r, ["c", "m"] as Sys12[])), (r: Rnd, l: Level) => readR12(r, l, pick(r, ["in", "cm"] as RU12[]), [4, 8], [2, 5], true)][i](rnd, level)),
};

// ==== Topic 13: Shapes and Their Attributes. Grade 1 Topic 14 names triangles, squares, rectangles, pentagons, hexagons
// and octagons on dot paper, counts their sides, vertices and square corners, sorts them and counts the faces, edges and
// vertices of solids (one or two of them); Grade 1 Topic 15 cuts circles and rectangles into halves and fourths. Topic 13
// goes further (Common Core 2.G.A.1-3): the words polygon, quadrilateral and angle (a square and a rectangle are
// quadrilaterals too), polygons named, classified, sorted by rules and in two rings, compared by their numbers, square
// corners counted and reasoned about, polygons drawn and finished on dot paper, equal sides added and found, cubes built
// from small cubes in layers, solid shapes named from their numbers, edges meeting at a vertex, faces traced from several
// solids, rectangles tiled with squares and counted by rows and columns, thirds as well as halves and fourths, equal
// shares of different shapes, the part left and the whole found from one part ====
type P13 = [number, number][];
type S13 = { pts: P13; open?: boolean; curve?: boolean };
const NM13: Record<number, string> = { 3: "triangle", 4: "quadrilateral", 5: "pentagon", 6: "hexagon" };
const PLN13: Record<number, string> = { 3: "triangles", 4: "quadrilaterals", 5: "pentagons", 6: "hexagons" };
const a13 = (w: string) => (/^[aeiou]/.test(w) ? `an ${w}` : `a ${w}`);
const A13 = (w: string) => cap(a13(w));
/** "1 square corner", "3 square corners", "no square corner". */
const sqW13 = (k: number) => (k === 0 ? "no square corner" : `${k} square ${k === 1 ? "corner" : "corners"}`);
const vW13 = (k: number) => `${k} ${k === 1 ? "vertex" : "vertices"}`;
/** A hexagon with 6 equal slanted sides, a concave quadrilateral (an arrowhead), and polygons with straight sides along
 * the dots (a rectangle, an L-shaped hexagon), whose sides can be counted in units. */
const EQHEX13: P13 = [[1, 0], [3, 1], [4, 3], [3, 5], [1, 4], [0, 2]];
const DART13: P13 = [[0, 0], [2, 1], [4, 0], [2, 3]];
const POLY13: P13[] = [...SH14.filter((p) => sides14(p) <= 6), EQHEX13, DART13];
const CONVEX13 = POLY13.filter(convex14);
const rect13 = (w: number, h: number): P13 => [[0, 0], [w, 0], [w, h], [0, h]];
const ell13 = (a: number, b: number, c: number, d: number): P13 => [[0, 0], [a, 0], [a, b], [c, b], [c, d], [0, d]];
const lenOf13 = (p: P13) => lens14(p).map((x) => Math.sqrt(x));
const nOf13 = (p: P13) => sides14(p);
const ofN13 = (ns: number[], pool = POLY13) => pool.filter((p) => ns.includes(nOf13(p)));
/** A polygon of the pool with that many sides, turned or flipped. */
const any13 = (rnd: Rnd, ns: number[], pool = POLY13) => turn14(pick(rnd, ofN13(ns, pool)), int(rnd, 0, 7));
/** Different polygons of the pool (each turned). */
const some13 = (rnd: Rnd, pool: P13[], k: number) => shuffled(rnd, pool).slice(0, k).map((p) => turn14(p, int(rnd, 0, 7)));
const geo13 = (s: S13, c: number): CountPic => ({ kind: "geo", shape: { ...s, c } });
const many13 = (rnd: Rnd, items: S13[], letters = false): CountPic => { const cs = shuffled(rnd, [0, 1, 2, 3, 4, 5]); return { kind: "geoMany", items: items.map((s, i) => ({ ...s, c: cs[i % 6] })), ...(letters ? { letters: true, grid: true } : {}) }; };
const re13 = <T,>(f: () => T | undefined): T => { for (;;) { const x = f(); if (x !== undefined) return x; } };
const LET13 = ["A", "B", "C", "D", "E", "F"];
/** A question whose 4 answers are polygons on dot paper (each of its own colour). */
function pickPoly13(rnd: Rnd, level: Level, question: string, right: S13, why: string, wrongs: [S13, string][], extra: Partial<Question> = {}): Question {
  const cs = shuffled(rnd, [0, 1, 2, 3, 4, 5]), ws = wrongs.slice(0, 3);
  if (ws.length < 3) throw new Error(`pickPoly13: ${question}`);
  const opt = (s: S13, i: number, ok: boolean, w: string): Opt => ({ label: `the ${COL14[cs[i]]} shape`, pic: geo13(s, cs[i]), ok, why: w });
  return pickOne(rnd, level, question, [opt(right, 0, true, why), ...ws.map(([s, w], i) => opt(s, i + 1, false, w))], extra);
}
/** "It has 5 sides: it is a pentagon." */
const isW13 = (p: P13) => `It has ${nOf13(p)} sides: it is ${a13(NM13[nOf13(p)])}.`;
const inW13 = (p: P13) => (convex14(p) ? "" : " A corner pushed in is a vertex too.");

// ---- 13-1: naming polygons, counting sides, vertices and angles ----
/** "What is the name of this polygon?" (a square or a rectangle is a quadrilateral too). */
function name13(rnd: Rnd, level: Level, ns: number[]): Question {
  const p = any13(rnd, ns), n = nOf13(p), r = a13(NM13[n]);
  const extra = n === 4 && sq14(p) === 4 ? ` A ${equal14(p) ? "square" : "rectangle"} is a quadrilateral too.` : "";
  const cands = shuffled(rnd, [3, 4, 5, 6].filter((m) => m !== n)).map((m) => [a13(NM13[m]), `${A13(NM13[m])} has ${m} sides, but this polygon has ${n}. Count each side once.${inW13(p)}`]);
  return textQ(level, "What is the name of this polygon?", r, cands, `${r}. It has ${n} straight sides and ${vW13(n)}.${inW13(p)}${extra}`, { pic: geo13({ pts: p }, int(rnd, 0, 5)) });
}
/** "Which of these polygons is a quadrilateral?" */
function isQuad13(rnd: Rnd, level: Level): Question {
  const right = any13(rnd, [4]), ws = [3, 5, 6].map((m) => any13(rnd, [m]));
  return pickPoly13(rnd, level, "Which of these polygons is a quadrilateral?", { pts: right }, "It has 4 straight sides and 4 vertices: every polygon with 4 sides is a quadrilateral.", ws.map((p) => [{ pts: p }, isW13(p)]));
}
/** "Which shape is NOT a polygon?" (open, or with a curved line). */
function notPoly13(rnd: Rnd, level: Level): Question {
  const curve = rnd() < 0.5, odd: S13 = curve ? (() => { const c = pick(rnd, CURVE14); return { pts: turn14(c.pts, int(rnd, 0, 7)), curve: true, open: c.open }; })() : { pts: turn14(pick(rnd, OPEN14), int(rnd, 0, 7)), open: true };
  const why = odd.curve ? "It has a curved line: a polygon has only straight sides." : "It is open: a polygon is closed, its sides meet all the way around.";
  const ws = some13(rnd, POLY13, 3);
  return pickPoly13(rnd, level, "Which shape is NOT a polygon?", odd, why, ws.map((p) => [{ pts: p }, `It is closed and has ${nOf13(p)} straight sides: it is a polygon, ${a13(NM13[nOf13(p)])}.`]));
}
/** "Mei says this polygon is a hexagon. Is Mei right?" */
function says13(rnd: Rnd, level: Level): Question {
  const p = any13(rnd, [4, 5, 6]), n = nOf13(p), N = pick(rnd, NAMES), claim = rnd() < 0.4 ? n : pick(rnd, [n - 1, n + 1].filter((m) => m >= 3 && m <= 6));
  const say = (m: number) => `${m} sides`, fact = `It has ${n} sides and ${vW13(n)}: it is ${a13(NM13[n])}.${inW13(p)}`;
  const right = claim === n ? `Yes, ${say(n)}` : `No, ${say(n)}`;
  const others = [n - 1, n + 1, n + 2].filter((m) => m !== claim && m >= 3);
  const cands: string[][] = claim === n ? others.slice(0, 2).map((m) => [`No, ${say(m)}`, `Count again: ${fact}`]) : [[`Yes, ${say(claim)}`, `${A13(NM13[claim])} has ${claim} sides. ${fact}`], [`No, ${say(others[0])}`, `Count again: ${fact}`]];
  cands.push(["No, it is open", `It is closed: its sides meet all the way around. ${fact}`]);
  return textQ(level, `${N} says this polygon is ${a13(NM13[claim])}. Is ${N} right?`, right, shuffled(rnd, cands), `${right}. ${fact}`, { pic: geo13({ pts: p }, int(rnd, 0, 5)) });
}
/** "How many of these polygons are quadrilaterals?" (squares and rectangles count too). */
function cntQuad13(rnd: Rnd, level: Level): Question {
  const q = int(rnd, 2, 4), rects = ofN13([4]).filter((p) => sq14(p) === 4), others = ofN13([4]).filter((p) => sq14(p) < 4);
  const nr = int(rnd, 1, q - 1), quads = [...some13(rnd, rects, nr), ...some13(rnd, others, q - nr)], rest = some13(rnd, ofN13([3, 5, 6]), 6 - q);
  const items = shuffled(rnd, [...quads, ...rest]);
  return numQ(level, "How many of these polygons are quadrilaterals?", q, [[q - nr, `Squares and rectangles have 4 sides too: they are quadrilaterals. Count every polygon with 4 sides: ${q}.`], [q + 1, `Count only the polygons with exactly 4 sides: ${q}.`], [q - 1, `Count every polygon with 4 sides, squares and rectangles too: ${q}.`], [6 - q, `${6 - q} counts the polygons that are NOT quadrilaterals.`], [q + 2, `Count only the polygons with exactly 4 sides: ${q}.`], [q - 2, `Count every polygon with 4 sides, squares and rectangles too: ${q}.`]],
    `${q}. Every polygon with 4 sides is a quadrilateral, squares and rectangles too.`, { pic: many13(rnd, items.map((p) => ({ pts: p }))), shuffle: true });
}
/** "How many angles does this polygon have?" */
function angles13(rnd: Rnd, level: Level, ns: number[]): Question {
  const p = any13(rnd, ns), n = nOf13(p), why = `A polygon has an angle at each vertex: ${n} vertices, ${n} angles.${inW13(p)}`;
  return numQ(level, "How many angles does this polygon have?", n, [[n - 1, convex14(p) ? `An angle was missed. ${why}` : `The corner pushed in is an angle too. ${why}`], [n + 1, `Count each angle once: mark where you start. ${why}`], [2 * n, `${2 * n} counts the sides and the angles together. ${why}`], [n + 2, `Count each angle once. ${why}`]],
    `${n}. ${why}`, { pic: geo13({ pts: p }, int(rnd, 0, 5)), shuffle: true });
}
/** "A polygon has 5 vertices. How many sides does it have?" */
function svWords13(rnd: Rnd, level: Level, ns: number[]): Question {
  const n = pick(rnd, ns), [has, ask] = pick(rnd, [["vertices", "sides"], ["sides", "angles"], ["angles", "vertices"], ["sides", "vertices"]] as const);
  const why = `A polygon has as many sides as vertices and angles: ${n} ${has}, so ${n} ${ask}. It is ${a13(NM13[n])}.`;
  return numQ(level, `A polygon has ${n} ${has}. How many ${ask} does it have?`, n, [[n + 1, why], [n - 1, why], [2 * n, `Do not add: ${why}`], [n + 2, why]], `${n}. ${why}`, { shuffle: true });
}
/** "How many vertices do these 3 polygons have in all?" */
function sumV13(rnd: Rnd, level: Level): Question {
  const ps = some13(rnd, POLY13, 3), v = ps.map(nOf13), t = sum13(v), why = `${v.join(", ")}: add them, ${t} vertices.`;
  return numQ(level, "How many vertices do these 3 polygons have in all?", t, [[3, `3 counts the polygons; count their vertices. ${why}`], [v[0] + v[1], `Add the vertices of all 3 polygons: ${why}`], [t + 1, `Count each vertex once: ${why}`], [t - 1, `A vertex was missed: ${why}`]], `${t}. ${why}`, { pic: many13(rnd, ps.map((p) => ({ pts: p }))), shuffle: true });
}
const sum13 = (l: number[]) => l.reduce((a, b) => a + b, 0);
/** "How many sides, vertices and angles does this polygon have in all?" */
function sva13(rnd: Rnd, level: Level): Question {
  const p = any13(rnd, [5, 6]), n = nOf13(p), t = 3 * n, why = `${n} sides, ${n} vertices and ${n} angles: ${n}, ${2 * n}, ${t}.${inW13(p)}`;
  return numQ(level, "How many sides, vertices and angles does this polygon have in all?", t, [[2 * n, `The angles count too. ${why}`], [n, `${n} is only the sides. ${why}`], [t + 3, `Count each one once. ${why}`], [t - 3, `Each vertex has an angle. ${why}`]], `${t}. ${why}`, { pic: geo13({ pts: p }, int(rnd, 0, 5)), shuffle: true });
}
/** "Kai makes 4 pentagons with straws, 1 straw for each side. How many straws does Kai use?" */
function strawsFor13(rnd: Rnd, level: Level, ns: number[]): Question {
  const n = pick(rnd, ns), k = int(rnd, 3, 5), t = n * k, N = pick(rnd, NAMES), why = `${A13(NM13[n])} has ${n} sides: count by ${n}s ${k} times, ${Array.from({ length: k }, (_, i) => n * (i + 1)).join(", ")}.`;
  return numQ(level, `${N} makes ${k} ${PLN13[n]} with straws, 1 straw for each side. How many straws does ${N} use?`, t, [[k + n, `Do not add ${k} and ${n}. ${why}`], [t - n, `One ${NM13[n]} was missed. ${why}`], [t + n, `There are ${k} ${PLN13[n]}, not ${k + 1}. ${why}`], [k * (n - 1), `${A13(NM13[n])} has ${n} sides, not ${n - 1}. ${why}`]], `${t}. ${why}`, { shuffle: true });
}
/** "Tao has 18 straws, 1 for each side. How many triangles can Tao make with all of them?" */
function strawsHow13(rnd: Rnd, level: Level): Question {
  const n = pick(rnd, [3, 4, 5, 6]), k = int(rnd, 3, 6), t = n * k, N = pick(rnd, NAMES), why = `${A13(NM13[n])} uses ${n} straws: count by ${n}s to ${t}, ${Array.from({ length: k }, (_, i) => n * (i + 1)).join(", ")}: ${k} ${PLN13[n]}.`;
  return numQ(level, `${N} has ${t} straws and uses 1 straw for each side. How many ${PLN13[n]} can ${N} make with all the straws?`, k, [[t - n, `${t - n} straws are left after one ${NM13[n]}. ${why}`], [n, `${n} is the straws for one ${NM13[n]}. ${why}`], [k + 1, why], [k - 1, why]], `${k}. ${why}`, { shuffle: true });
}

// ---- 13-2: classifying, comparing, sorting, square corners ----
/** "Every polygon in this group has the same number of sides. What is the group's name?" */
function groupName13(rnd: Rnd, level: Level): Question {
  const n = pick(rnd, [3, 4, 5, 6]), ps = some13(rnd, ofN13([n]), 4);
  return textQ(level, "Every polygon in this group has the same number of sides. What is the group's name?", cap(PLN13[n]), shuffled(rnd, [3, 4, 5, 6].filter((m) => m !== n)).map((m) => [cap(PLN13[m]), `${cap(PLN13[m])} have ${m} sides, but these have ${n} each. Count the sides of one of them.`]),
    `${cap(PLN13[n])}. Each one has ${n} sides, however it looks.`, { pic: many13(rnd, ps.map((p) => ({ pts: p }))) });
}
/** "Which polygon belongs in the group of hexagons?" */
function belongs13(rnd: Rnd, level: Level): Question {
  const n = pick(rnd, [4, 5, 6]), right = any13(rnd, [n]), ws = [3, 4, 5, 6].filter((m) => m !== n).map((m) => any13(rnd, [m]));
  return pickPoly13(rnd, level, `Which polygon belongs in the group of ${PLN13[n]}?`, { pts: right }, `It has ${n} sides: it is ${a13(NM13[n])}.${inW13(right)}`, ws.map((p) => [{ pts: p }, isW13(p)]));
}
/** "These polygons were sorted as pentagons. Which one does NOT belong?" (letters). */
function oddOut13(rnd: Rnd, level: Level): Question {
  const n = pick(rnd, [4, 5, 6]), m = pick(rnd, [n - 1, n + 1].filter((x) => x >= 3 && x <= 6)), ps = some13(rnd, ofN13([n]), 3), odd = any13(rnd, [m]), j = int(rnd, 0, 3);
  const items = [...ps]; items.splice(j, 0, odd);
  return textQ(level, `These polygons were sorted as ${PLN13[n]}. Which one does NOT belong?`, LET13[j], [0, 1, 2, 3].filter((i) => i !== j).map((i) => [LET13[i], `Shape ${LET13[i]} has ${n} sides: it is ${a13(NM13[n])}, so it belongs.`]),
    `${LET13[j]}. It has ${m} sides: it is ${a13(NM13[m])}, not ${a13(NM13[n])}.`, { pic: many13(rnd, items.map((p) => ({ pts: p })), true) });
}
/** "A square, a trapezoid and a rhombus are all ___." / "A triangle, a pentagon and a hexagon are all ___." */
function allAre13(rnd: Rnd, level: Level): Question {
  if (rnd() < 0.5) {
    const l = shuffled(rnd, ["square", "rectangle", "rhombus", "trapezoid"]).slice(0, 3), odd = l.find((x) => x === "rhombus" || x === "trapezoid")!;
    return textQ(level, `${A13(l[0])}, ${a13(l[1])} and ${a13(l[2])} are all ___.`, "quadrilaterals", shuffled(rnd, [["rectangles", `${A13(odd)} has no 4 square corners: it is not a rectangle. All three have 4 sides.`], ["squares", "Only a square has 4 equal sides and 4 square corners. All three have 4 sides."], ["pentagons", "They have 4 sides each, not 5."]]),
      "quadrilaterals. Each one has 4 straight sides.");
  }
  const ns = shuffled(rnd, [3, 4, 5, 6]).slice(0, 3), l = ns.map((n) => NM13[n]);
  return textQ(level, `${A13(l[0])}, ${a13(l[1])} and ${a13(l[2])} are all ___.`, "polygons", shuffled(rnd, [3, 4, 6].map((m) => [PLN13[m], `They do not all have ${m} sides: ${a13(l[0])} has ${ns[0]}, ${a13(l[1])} ${ns[1]} and ${a13(l[2])} ${ns[2]}.`])),
    "polygons. Each one is closed with straight sides.");
}
/** "How many of these polygons have more than 4 angles?" */
function moreThan13(rnd: Rnd, level: Level): Question {
  const t = int(rnd, 2, 4), items = shuffled(rnd, [...some13(rnd, ofN13([5, 6]), t), ...some13(rnd, ofN13([3, 4]), 6 - t)]), four = items.filter((p) => nOf13(p) === 4).length;
  return numQ(level, "How many of these polygons have more than 4 angles?", t, [[t + four, `4 angles is not more than 4: count only the polygons with 5 or 6 angles, ${t}.`], [6 - t, `${6 - t} have 4 angles or fewer. Count the others.`], [t + 1, `Count the angles of each polygon: ${t} have 5 or more.`], [t - 1, `Count the angles of each polygon: ${t} have 5 or more.`], [t + 2, `Count the angles of each polygon: ${t} have 5 or more.`], [t - 2, `Count the angles of each polygon: ${t} have 5 or more.`]],
    `${t}. They are the pentagons and hexagons: 5 or 6 angles.`, { pic: many13(rnd, items.map((p) => ({ pts: p }))), shuffle: true });
}
/** All polygons of the pool by their number of sides and square corners. */
const BYNS13 = (n: number, k: number) => POLY13.filter((p) => nOf13(p) === n && sq14(p) === k);
/** "Which polygon is a pentagon with 2 square corners?" */
function twoAttr13(rnd: Rnd, level: Level, ns: number[], verb = ""): Question {
  const [n, k] = re13(() => { const n = pick(rnd, ns), k = int(rnd, 0, 4); return BYNS13(n, k).length ? [n, k] : undefined; });
  const right = turn14(pick(rnd, BYNS13(n, k)), int(rnd, 0, 7));
  const sameN = shuffled(rnd, POLY13.filter((p) => nOf13(p) === n && sq14(p) !== k)), sameK = shuffled(rnd, POLY13.filter((p) => nOf13(p) !== n && sq14(p) === k)), other = shuffled(rnd, POLY13.filter((p) => nOf13(p) !== n && sq14(p) !== k));
  const ws = [...sameN.slice(0, 2), ...sameK.slice(0, 1), ...other.slice(0, 2)].slice(0, 3).map((p) => turn14(p, int(rnd, 0, 7)));
  const say = (p: P13) => `It is ${a13(NM13[nOf13(p)])} with ${sqW13(sq14(p))}.`;
  const N = pick(rnd, NAMES), q = verb ? `${N} must draw ${a13(NM13[n])} with exactly ${sqW13(k)}. Which drawing is right?` : `Which polygon is ${a13(NM13[n])} with ${sqW13(k)}?`;
  return pickPoly13(rnd, level, q, { pts: right }, `${say(right)} A corner pushed in is not a square corner.`, ws.map((p) => [{ pts: p }, say(p)]));
}
/** "How many more sides does a hexagon have than a triangle?" */
function moreN13(rnd: Rnd, level: Level): Question {
  const [x, y] = shuffled(rnd, [3, 4, 5, 6]).slice(0, 2).sort(), [a, b] = [Math.min(x, y), Math.max(x, y)], w = pick(rnd, ["sides", "vertices", "angles"]), d = b - a, why = `${A13(NM13[b])} has ${b} ${w} and ${a13(NM13[a])} ${a}: ${b} take away ${a} is ${d}.`;
  return numQ(level, `How many more ${w} does ${a13(NM13[b])} have than ${a13(NM13[a])}?`, d, [[a + b, `That adds them; the question asks how many more. ${why}`], [b, `${b} is all of the ${NM13[b]}'s ${w}. ${why}`], [d + 1, why], [d + 2, why], [a, `${a} is the ${NM13[a]}'s ${w}. ${why}`]], `${d}. ${why}`, { shuffle: true });
}
/** "Which polygon has as many vertices as this one?" */
function sameV13(rnd: Rnd, level: Level): Question {
  const base = pick(rnd, POLY13.filter((p) => nOf13(p) >= 4)), n = nOf13(base), p = turn14(base, int(rnd, 0, 7));
  const right = turn14(pick(rnd, ofN13([n]).filter((q) => q !== base)), int(rnd, 0, 7)), ws = shuffled(rnd, [3, 4, 5, 6].filter((m) => m !== n));
  return pickPoly13(rnd, level, "Which polygon has as many vertices as this one?", { pts: right }, `It has ${n} vertices, like this one: both are ${PLN13[n]}.`, ws.slice(0, 3).map((m) => { const q = any13(rnd, [m]); return [{ pts: q }, `It has ${vW13(m)}, and this one has ${n}.`]; }), { pic: geo13({ pts: p }, 0) });
}
/** "Polygon A has ___ vertices than polygon B." */
function cmpAB13(rnd: Rnd, level: Level): Question {
  const [na, nb] = re13(() => { const a = int(rnd, 3, 6), b = int(rnd, 3, 6); return a !== b ? [a, b] : undefined; }), pa = any13(rnd, [na]), pb = any13(rnd, [nb]), d = na - nb;
  const f = (x: number) => (x > 0 ? `${x} more` : `${-x} fewer`), r = f(d), why = `Polygon A has ${na} vertices and polygon B ${nb}.`;
  const cands = [f(-d), f(d + (d > 0 ? 1 : -1)), f(d > 0 && d > 1 ? d - 1 : d < -1 ? d + 1 : -(Math.abs(d) + 1)), f(d + (d > 0 ? 2 : -2))].filter((o, i, l) => o !== r && l.indexOf(o) === i);
  return textQ(level, "Polygon A has ___ vertices than polygon B.", r, cands.map((o) => [o, `Count the vertices of each: ${why}`]), `${r}. ${why}`, { pic: many13(rnd, [{ pts: pa }, { pts: pb }], true) });
}
/** "Which polygon has 2 fewer angles than a hexagon?" */
function fewerName13(rnd: Rnd, level: Level): Question {
  const [b, r] = re13(() => { const b = int(rnd, 3, 6), r = int(rnd, 3, 6); return Math.abs(b - r) >= 1 && Math.abs(b - r) <= 2 ? [b, r] : undefined; }), k = Math.abs(b - r), w = pick(rnd, ["sides", "angles", "vertices"]);
  const sg = k === 1 ? (w === "vertices" ? "vertex" : w.slice(0, -1)) : w, dir = r > b ? "more" : "fewer";
  return textQ(level, `Which polygon has ${k} ${dir} ${sg} than ${a13(NM13[b])}?`, a13(NM13[r]), shuffled(rnd, [3, 4, 5, 6].filter((m) => m !== r)).map((m) => [a13(NM13[m]), `${A13(NM13[m])} has ${m} ${w}. ${A13(NM13[b])} has ${b}; ${k} ${dir} is ${r}.`]),
    `${a13(NM13[r])}. ${A13(NM13[b])} has ${b} ${w}; ${k} ${dir} is ${r}.`);
}
/** "Which two polygons have 9 sides in all?" */
function pairSum13(rnd: Rnd, level: Level): Question {
  const pairs: [number, number][] = [];
  for (let a = 3; a <= 6; a++) for (let b = a; b <= 6; b++) pairs.push([a, b]);
  const say = ([a, b]: [number, number]) => (a === b ? `2 ${PLN13[a]}` : `${a13(NM13[a])} and ${a13(NM13[b])}`);
  const right = pick(rnd, pairs), t = right[0] + right[1], ws = shuffled(rnd, pairs.filter((q) => q[0] + q[1] !== t));
  return textQ(level, `Which two polygons have ${t} sides in all?`, say(right), ws.map((q) => [say(q), `They have ${q[0]} and ${q[1]} sides: ${q[0] + q[1]} in all, not ${t}.`]), `${say(right)}. ${right[0]} sides and ${right[1]} sides make ${t}.`);
}
/** "How many more vertices does the polygon with the most vertices have than the one with the fewest?" */
function mostFewest13(rnd: Rnd, level: Level): Question {
  const ns = shuffled(rnd, [3, 4, 5, 6]).slice(0, 3), ps = ns.map((n) => any13(rnd, [n])), hi = Math.max(...ns), lo = Math.min(...ns), mid = ns.find((n) => n !== hi && n !== lo)!, d = hi - lo, why = `The most is ${hi} and the fewest ${lo}: ${hi} take away ${lo} is ${d}.`;
  return numQ(level, "How many more vertices does the polygon with the most vertices have than the one with the fewest?", d, [[hi, `${hi} is the most; compare it with the fewest. ${why}`], [hi - mid, `Compare with the fewest, not the middle one. ${why}`], [d + 1, why], [hi + lo, `That adds them. ${why}`], [d - 1, why]], `${d}. ${why}`, { pic: many13(rnd, ps.map((p) => ({ pts: p })), true), shuffle: true });
}
/** "Sort these polygons by their number of sides. Which two go in the same group?" */
function sameGroup13(rnd: Rnd, level: Level): Question {
  const [n, x, y] = shuffled(rnd, [3, 4, 5, 6]).slice(0, 3), items = shuffled(rnd, [n, n, x, y]).map((m) => m), ps = items.map((m) => any13(rnd, [m]));
  const pairs: [number, number][] = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]], ok = pairs.find(([i, j]) => items[i] === items[j])!, say = ([i, j]: [number, number]) => `${LET13[i]} and ${LET13[j]}`;
  return textQ(level, "Sort these polygons by their number of sides. Which two go in the same group?", say(ok), shuffled(rnd, pairs.filter((q) => q !== ok)).map((q) => [say(q), `${LET13[q[0]]} has ${items[q[0]]} sides and ${LET13[q[1]]} has ${items[q[1]]}: different groups.`]),
    `${say(ok)}. Both have ${n} sides: they are ${PLN13[n]}.`, { pic: many13(rnd, ps.map((p) => ({ pts: p })), true) });
}
/** Six polygons with the counts of each number of sides. */
const six13 = (rnd: Rnd, counts: Record<number, number>) => shuffled(rnd, Object.entries(counts).flatMap(([n, k]) => some13(rnd, ofN13([Number(n)]), k)));
/** "Sort these polygons by their number of sides. How many go in the group of pentagons?" */
function groupCnt13(rnd: Rnd, level: Level): Question {
  const n = pick(rnd, [3, 4, 5, 6]), k = int(rnd, 1, 3), rest = shuffled(rnd, [3, 4, 5, 6].filter((m) => m !== n)), c: Record<number, number> = { [n]: k, [rest[0]]: 6 - k - 1, [rest[1]]: 1 };
  const ps = six13(rnd, c);
  return numQ(level, `Sort these polygons by their number of sides. How many go in the group of ${PLN13[n]}?`, k, [[k + 1, `Count only the polygons with ${n} sides: ${k}.`], [6 - k, `${6 - k} are the other polygons.`], [k - 1, `Count every polygon with ${n} sides: ${k}.`], [c[rest[0]], `${c[rest[0]]} are the ${PLN13[rest[0]]}.`], [k + 2, `Count only the polygons with ${n} sides: ${k}.`]],
    `${k}. ${k === 1 ? "One polygon has" : `${k} polygons have`} ${n} sides.`, { pic: many13(rnd, ps.map((p) => ({ pts: p }))), shuffle: true });
}
/** "Sort these polygons by their number of sides. Which group has the most polygons?" */
function mostGroup13(rnd: Rnd, level: Level): Question {
  const ns = shuffled(rnd, [3, 4, 5, 6]), cs = pick(rnd, [[3, 2, 1, 0], [3, 1, 1, 1], [2, 1, 1, 0].map((x, i) => (i === 0 ? 4 : x))]), c: Record<number, number> = {};
  ns.forEach((n, i) => (c[n] = cs[i]));
  const ps = six13(rnd, c), say = (n: number) => `${c[n]} ${c[n] === 1 ? NM13[n] : PLN13[n]}`;
  return textQ(level, "Sort these polygons by their number of sides. Which group has the most polygons?", cap(PLN13[ns[0]]), ns.slice(1).map((n) => [cap(PLN13[n]), `There ${c[n] === 1 ? "is" : "are"} ${c[n] ? say(n) : `no ${PLN13[n]}`}, and ${say(ns[0])}.`]),
    `${cap(PLN13[ns[0]])}. There are ${say(ns[0])}, more than any other group.`, { pic: many13(rnd, ps.map((p) => ({ pts: p }))) });
}
/** Sorting rules: what each polygon of a group has. */
const RULE13: Record<string, (p: P13) => boolean> = { "4 sides": (p) => nOf13(p) === 4, "A square corner": (p) => sq14(p) > 0, "Equal sides": (p) => equal14(p), "Over 4 sides": (p) => nOf13(p) > 4 };
const RULEW13: Record<string, string> = { "4 sides": "4 sides", "A square corner": "a square corner", "Equal sides": "all sides the same length", "Over 4 sides": "more than 4 sides" };
/** "The polygons in the top row follow a rule. The polygons in the bottom row do not. What is the rule?" */
function rowRule13(rnd: Rnd, level: Level): Question {
  const names = Object.keys(RULE13);
  return re13(() => {
    const r = pick(rnd, names), f = RULE13[r], top = some13(rnd, CONVEX13.filter(f), 3), bot = some13(rnd, CONVEX13.filter((p) => !f(p)), 3);
    if (top.length < 3) return undefined;
    if (names.some((o) => o !== r && top.every(RULE13[o]) && !bot.some(RULE13[o]))) return undefined;
    const fails = (o: string) => { const t = top.find((p) => !RULE13[o](p)); return t ? `Not every polygon in the top row has ${RULEW13[o]}.` : `A polygon in the bottom row has ${RULEW13[o]} too.`; };
    return textQ(level, "The polygons in the top row follow a rule. The polygons in the bottom row do not. What is the rule?", r, names.filter((o) => o !== r).map((o) => [o, fails(o)]),
      `${r}. Every polygon in the top row has ${RULEW13[r]}, and none in the bottom row has.`, { pic: many13(rnd, [...top, ...bot].map((p) => ({ pts: p }))) });
  });
}
/** Two rings: "How many polygons have 4 sides but not a square corner?" */
const VPAIR13: [string, string][] = [["4 sides", "a square corner"], ["over 4 sides", "a square corner"], ["4 sides", "equal sides"]];
const VHAS13: Record<string, (p: P13) => boolean> = { "4 sides": (p) => nOf13(p) === 4, "a square corner": (p) => sq14(p) > 0, "equal sides": equal14, "over 4 sides": (p) => nOf13(p) > 4 };
function venn13(rnd: Rnd, level: Level, side: "L" | "R"): Question {
  const [ln, rn, items] = re13(() => {
    const [ln, rn] = pick(rnd, VPAIR13), cnt: Record<string, number> = { L: int(rnd, 1, 3), B: int(rnd, 1, 2), R: int(rnd, 1, 3), O: int(rnd, 0, 2) }, items: VennItem[] = [];
    for (const w of ["L", "B", "R", "O"] as const) {
      const inL = w === "L" || w === "B", inR = w === "R" || w === "B", pool = CONVEX13.filter((p) => VHAS13[ln](p) === inL && VHAS13[rn](p) === inR);
      for (const p of some13(rnd, pool, Math.min(cnt[w], pool.length))) { const c = int(rnd, 0, 5); items.push({ shape: { pts: p, c }, c, where: w }); }
    }
    return items.some((x) => x.where === side) && items.some((x) => x.where === "B") ? ([ln, rn, items] as [string, string, VennItem[]]) : undefined;
  });
  const c = (w: string) => items.filter((x) => x.where === w).length, [A, B] = side === "L" ? [ln, rn] : [rn, ln], me = c(side), both = c("B"), other = c(side === "L" ? "R" : "L");
  const say = (x: string) => (x === "over 4 sides" ? "more than 4 sides" : x);
  return numQ(level, `How many polygons have ${say(A)} but not ${say(B)}?`, me, [[me + both, `The polygons where the rings cross have ${say(B)} too: leave them out.`], [both, `${both} ${both === 1 ? "is" : "are"} where the rings cross: those have both.`], [other, `${other} ${other === 1 ? "is" : "are"} in the other ring only.`], [me + 1, `Count only the part of the "${A}" ring outside the other ring.`], [me + 2, `Count only the part of the "${A}" ring outside the other ring.`], [me + 3, `Count only the part of the "${A}" ring outside the other ring.`]],
    `${me}. They are in the "${A}" ring, outside the "${B}" ring.`, { pic: { kind: "venn2", left: ln, right: rn, items }, shuffle: true });
}
/** "How many angles of this polygon are NOT square corners?" */
function notSq13(rnd: Rnd, level: Level): Question {
  const p = turn14(pick(rnd, POLY13.filter((q) => nOf13(q) >= 4 && sq14(q) >= 1 && nOf13(q) - sq14(q) >= 1)), int(rnd, 0, 7)), n = nOf13(p), k = sq14(p), r = n - k, why = `It has ${n} angles; ${k} ${k === 1 ? "is a square corner" : "are square corners"}: ${n} take away ${k} is ${r}.`;
  return numQ(level, "How many angles of this polygon are NOT square corners?", r, [[k, `${k} counts the square corners. ${why}`], [n, `${n} counts every angle. ${why}`], [r + 1, why], [r - 1, why], [r + 2, why]], `${r}. ${why}`, { pic: geo13({ pts: p }, int(rnd, 0, 5)), shuffle: true });
}
/** "How many square corners do 3 rectangles have in all?" */
function rectSq13(rnd: Rnd, level: Level): Question {
  const k = int(rnd, 2, 4), w = pick(rnd, ["rectangles", "squares", "windows", "sheets of paper"]), t = 4 * k, why = `Each one has 4 square corners: count by 4s, ${Array.from({ length: k }, (_, i) => 4 * (i + 1)).join(", ")}.`;
  return numQ(level, `How many square corners do ${k} ${w} have in all?`, t, [[k + 4, `Do not add ${k} and 4. ${why}`], [4, `4 is for one of them. ${why}`], [t - 4, `One was missed. ${why}`], [t + 4, why]], `${t}. ${why}`, { shuffle: true });
}
/** "How many more square corners does polygon A have than polygon B?" */
function sqMore13(rnd: Rnd, level: Level): Question {
  const [pa, pb] = re13(() => { const a = pick(rnd, POLY13), b = pick(rnd, POLY13); return sq14(a) > sq14(b) && sq14(a) - sq14(b) <= 4 ? [a, b] : undefined; }).map((p) => turn14(p, int(rnd, 0, 7)));
  const a = sq14(pa), b = sq14(pb), d = a - b, why = `Polygon A has ${sqW13(a)} and polygon B ${sqW13(b)}.`;
  return numQ(level, "How many more square corners does polygon A have than polygon B?", d, [[a, `${a} is all of A's. ${why}`], [a + b, `That adds them. ${why}`], [d + 1, why], [d + 2, why], [b, `${b} is B's. ${why}`], [d + 3, why], [d - 1, why]], `${d}. ${why} A corner pushed in is not a square corner.`, { pic: many13(rnd, [{ pts: pa }, { pts: pb }], true), shuffle: true });
}
/** "Mei says every quadrilateral has 4 square corners. Which polygon shows that Mei is wrong?" */
function meiWrong13(rnd: Rnd, level: Level): Question {
  const N = pick(rnd, NAMES), right = any13(rnd, [4], ofN13([4]).filter((p) => sq14(p) < 4)), sq = any13(rnd, [4], ofN13([4]).filter((p) => sq14(p) === 4 && equal14(p))), rc = any13(rnd, [4], ofN13([4]).filter((p) => sq14(p) === 4 && !equal14(p)));
  const tri = any13(rnd, [3], ofN13([3]).filter((p) => sq14(p) === 1));
  return pickPoly13(rnd, level, `${N} says every quadrilateral has 4 square corners. Which polygon shows that ${N} is wrong?`, { pts: right }, `It has 4 sides, so it is a quadrilateral, and it has ${sqW13(sq14(right))}.`,
    [[{ pts: sq }, `It is a square: 4 square corners, as ${N} says.`], [{ pts: rc }, `It is a rectangle: 4 square corners, as ${N} says.`], [{ pts: tri }, "It has 3 sides: it is a triangle, not a quadrilateral."]]);
}
/** "How many square corners do these 4 polygons have in all?" */
function sqAll13(rnd: Rnd, level: Level): Question {
  const ps = re13(() => { const l = some13(rnd, POLY13.filter((p) => sq14(p) > 0), 4); return l.some((p) => !convex14(p)) || rnd() < 0.4 ? l : undefined; }), k = ps.map(sq14), t = sum13(k);
  const inward = ps.reduce((s, p) => s + turns14(p).filter(([u, v]) => u[0] * v[0] + u[1] * v[1] === 0).length - sq14(p), 0), why = `${k.join(", ")}: ${t} in all.`;
  const cands: [number, string][] = [...(inward ? [[t + inward, `A corner pushed in is not a square corner. ${why}`] as [number, string]] : []), [t + 1, `Count each square corner once: ${why}`], [t - 1, `A square corner was missed: ${why}`], [t - k[3], `Add the square corners of all 4 polygons: ${why}`], [t + 2, why]];
  return numQ(level, "How many square corners do these 4 polygons have in all?", t, cands, `${t}. ${why} A corner pushed in does not count.`, { pic: { ...many13(rnd, ps.map((p) => ({ pts: p }))), grid: true, two: true } as CountPic, shuffle: true });
}
/** "How many angles does this polygon have, and how many of them are square corners?" ("6 and 4"). */
function angSplit13(rnd: Rnd, level: Level): Question {
  const p = turn14(pick(rnd, POLY13.filter((q) => nOf13(q) >= 5 && sq14(q) >= 1)), int(rnd, 0, 7)), n = nOf13(p), k = sq14(p), r = `${n} and ${k}`, why = `It has ${n} angles, and ${k === 1 ? "1 is a square corner" : `${k} are square corners`}.${convex14(p) ? "" : " A corner pushed in is an angle, but not a square corner."}`;
  const cands = [`${n} and ${k + 1}`, `${n - 1} and ${k}`, `${n + 1} and ${k}`, `${n} and ${n}`, `${k} and ${n}`].filter((o, i, l) => o !== r && l.indexOf(o) === i);
  return textQ(level, "How many angles does this polygon have, and how many of them are square corners?", r, cands.map((o) => [o, `Count again: ${why}`]), `${r}. ${why}`, { pic: geo13({ pts: p }, int(rnd, 0, 5)) });
}

// ---- 13-3: drawing polygons, equal sides ----
/** "Ana is drawing a hexagon on dot paper. How many more sides must Ana draw?" (the sides drawn so far). */
function moreSides13(rnd: Rnd, level: Level, ns: number[]): Question {
  const n = pick(rnd, ns), c = corners14(any13(rnd, [n], CONVEX13)), k = int(rnd, 2, n - 2), N = pick(rnd, NAMES), r = n - k, why = `${A13(NM13[n])} has ${n} sides; ${k} are drawn: ${n} take away ${k} is ${r}.`;
  return numQ(level, `${N} is drawing ${a13(NM13[n])} on dot paper. How many more sides must ${N} draw?`, r, [[k, `${k} counts the sides already drawn. ${why}`], [n, `${n} is every side of ${a13(NM13[n])}. ${why}`], [r + 1, why], [r - 1, why], [r + 2, why]], `${r}. ${why}`, { pic: geo13({ pts: c.slice(0, k + 1), open: true }, int(rnd, 0, 5)), shuffle: true });
}
/** "Lea draws a polygon with 1 more angle than a quadrilateral. Which drawing is it?" */
function moreAngle13(rnd: Rnd, level: Level): Question {
  const [b, r] = re13(() => { const b = int(rnd, 3, 6), r = int(rnd, 3, 6); return b !== r && Math.abs(b - r) <= 2 ? [b, r] : undefined; }), k = Math.abs(r - b), N = pick(rnd, NAMES), dir = r > b ? "more" : "fewer";
  const right = any13(rnd, [r]), ws = [3, 4, 5, 6].filter((m) => m !== r).map((m) => any13(rnd, [m]));
  return pickPoly13(rnd, level, `${N} draws a polygon with ${k} ${dir} ${k === 1 ? "angle" : "angles"} than ${a13(NM13[b])}. Which drawing is it?`, { pts: right }, `${A13(NM13[b])} has ${b} angles; ${k} ${dir} is ${r}: this polygon has ${r} angles.`, ws.map((p) => [{ pts: p }, `It has ${nOf13(p)} angles, not ${r}.`]));
}
/** "How many straight lines does Sam draw to make 2 hexagons and a triangle?" */
function lines13(rnd: Rnd, level: Level): Question {
  const [x, y] = shuffled(rnd, [3, 4, 5, 6]).slice(0, 2), k = int(rnd, 2, 3), t = k * x + y, N = pick(rnd, NAMES), why = `${k} ${PLN13[x]} need ${k * x} lines and ${a13(NM13[y])} ${y}: ${t} in all.`;
  return numQ(level, `How many straight lines does ${N} draw to make ${k} ${PLN13[x]} and ${a13(NM13[y])}?`, t, [[x + y, `There are ${k} ${PLN13[x]}, each with ${x} sides. ${why}`], [k * x, `The ${NM13[y]} needs lines too. ${why}`], [t + 1, why], [t - 1, why], [k + x + y, `Each polygon needs one line for each side. ${why}`]], `${t}. ${why}`, { shuffle: true });
}
/** "Tao joins the two ends with one straight line. What polygon does Tao make?" (an open shape, one side missing). */
function close13(rnd: Rnd, level: Level): Question {
  const n = pick(rnd, [4, 5, 6]), c = corners14(any13(rnd, [n])), N = pick(rnd, NAMES), r = a13(NM13[n]), why = `${n - 1} lines are drawn, and the new line makes ${n}: ${n} sides make ${r}.`;
  return textQ(level, `${N} joins the two ends with one straight line. What polygon does ${N} make?`, r, shuffled(rnd, [3, 4, 5, 6].filter((m) => m !== n)).map((m) => [a13(NM13[m]), m === n - 1 ? `The new line is a side too. ${why}` : `Count the lines, then add the new one. ${why}`]), `${r}. ${why}`, { pic: geo13({ pts: c, open: true }, int(rnd, 0, 5)) });
}
/** Polygons with sides along the dots: rectangles and L-shaped hexagons (sides in whole units). */
function grid13(rnd: Rnd, rect: boolean): P13 {
  if (rect) { const [w, h] = re13(() => { const w = int(rnd, 2, 5), h = int(rnd, 1, 4); return w !== h ? [w, h] : undefined; }); return turn14(rect13(w, h), int(rnd, 0, 7)); }
  const a = int(rnd, 1, 3), c = int(rnd, a + 1, 4), b = int(rnd, 1, 3), d = int(rnd, b + 1, 4);
  return turn14(ell13(a, b, c, d), int(rnd, 0, 7));
}
/** "How many sides of this polygon are 2 units long?" */
function cntLen13(rnd: Rnd, level: Level, rect: boolean): Question {
  const p = grid13(rnd, rect), L = lenOf13(p), u = pick(rnd, L), k = L.filter((x) => x === u).length, n = L.length, other = L.filter((x) => x !== u).length;
  const why = `Count the spaces between the dots along each side: ${L.join(", ")}. ${k === 1 ? "One side is" : `${k} sides are`} ${u} ${u === 1 ? "unit" : "units"} long.`;
  return numQ(level, `How many sides of this polygon are ${u} ${u === 1 ? "unit" : "units"} long?`, k, [[k + 1, why], [n, `Not every side is ${u} long. ${why}`], [k - 1, why], [other, `${other} ${other === 1 ? "side is" : "sides are"} NOT ${u} long. ${why}`], [k + 2, why]], `${k}. ${why}`, { pic: geo13({ pts: p }, int(rnd, 0, 5)), shuffle: true });
}
/** "Which polygon has all its sides the same length?" */
function eqPick13(rnd: Rnd, level: Level): Question {
  const right = turn14(pick(rnd, POLY13.filter(equal14)), int(rnd, 0, 7)), ws = some13(rnd, POLY13.filter((p) => !equal14(p) && nOf13(p) >= 4), 3);
  return pickPoly13(rnd, level, "Which polygon has all its sides the same length?", { pts: right }, `All its ${nOf13(right)} sides are equal: each one goes across the same number of dots.`, ws.map((p) => [{ pts: p }, `Its sides are not all the same length: ${sq14(p) === 4 ? "2 are long and 2 are short." : "compare them across the dots."}`]));
}
/** "A hexagon has 6 equal sides. Each side is 4 inches long. How many inches long are all its sides together?" */
function eqSum13(rnd: Rnd, level: Level, ns: number[], ss: [number, number]): Question {
  const n = pick(rnd, ns), s = int(rnd, ...ss), t = n * s, w = n === 4 && rnd() < 0.5 ? "square" : NM13[n], why = `${n} sides, ${s} inches each: count by ${s}s, ${Array.from({ length: n }, (_, i) => s * (i + 1)).join(", ")}.`;
  return numQ(level, `${A13(w)} has ${n} equal sides. Each side is ${s} inches long. How many inches long are all its sides together?`, t, [[n + s, `Do not add ${n} and ${s}. ${why}`], [t - s, `One side was missed. ${why}`], [t + s, `There are ${n} sides, not ${n + 1}. ${why}`], [s, `${s} is one side. ${why}`]], `${t}. ${why}`, { shuffle: true });
}
/** "How many units long are all the sides of this rectangle together?" */
function rectAround13(rnd: Rnd, level: Level): Question {
  const p = grid13(rnd, true), [a, b] = [...new Set(lenOf13(p))].sort((x, y) => x - y), t = 2 * a + 2 * b, why = `A rectangle's opposite sides are equal: ${b}, ${a}, ${b} and ${a}, so ${b + a}, ${2 * b + a}, ${t}.`;
  return numQ(level, "How many units long are all the sides of this rectangle together?", t, [[a + b, `A rectangle has 4 sides, not 2. ${why}`], [4 * b, `Its sides are not all ${b} long. ${why}`], [t + 2, why], [t - 2, why], [4 * a, `Its sides are not all ${a} long. ${why}`]], `${t}. ${why}`, { pic: geo13({ pts: p }, int(rnd, 0, 5)), shuffle: true });
}
/** "A pentagon has 5 equal sides. All its sides together are 20 inches long. How long is each side?" */
function oneSide13(rnd: Rnd, level: Level): Question {
  const n = pick(rnd, [3, 4, 5, 6]), s = int(rnd, 2, 6), t = n * s, why = `Count by ${s}s, once for each of the ${n} sides: ${Array.from({ length: n }, (_, i) => s * (i + 1)).join(", ")}. Each side is ${s} inches.`;
  return numQ(level, `${A13(NM13[n])} has ${n} equal sides. All its sides together are ${t} inches long. How many inches long is each side?`, s, [[t - n, `Do not take ${n} away from ${t}. ${why}`], [n, `${n} is the number of sides. ${why}`], [s + 1, `${n} sides of ${s + 1} inches make ${n * (s + 1)}, not ${t}. ${why}`], [s - 1, `${n} sides of ${s - 1} inches make ${n * (s - 1)}, not ${t}. ${why}`], [s + 2, `${n} sides of ${s + 2} inches make ${n * (s + 2)}, not ${t}. ${why}`], [t, `${t} inches is all the sides together. ${why}`]], `${s}. ${why}`, { shuffle: true });
}
/** "Every side of a square and of a triangle is 4 inches long. How many inches are all their sides together?" */
function twoEq13(rnd: Rnd, level: Level): Question {
  const [x, y] = shuffled(rnd, [3, 4, 5, 6]).slice(0, 2), s = int(rnd, 2, 5), t = (x + y) * s, why = `${A13(NM13[x])} has ${x} sides and ${a13(NM13[y])} ${y}: ${x + y} sides of ${s} inches, ${t} inches.`;
  return numQ(level, `Every side of ${a13(NM13[x])} and of ${a13(NM13[y])} is ${s} inches long. How many inches are all their sides together?`, t, [[x * s, `The ${NM13[y]}'s sides count too. ${why}`], [x + y + s, `Each side is ${s} inches: count by ${s}s. ${why}`], [t - s, `A side was missed. ${why}`], [t + s, why]], `${t}. ${why}`, { shuffle: true });
}

// ---- 13-4: cubes and other solid shapes ----
type Sol13 = SolidKind;
const SN13 = (s: Sol13) => SNAME14[s];
/** Flat faces, vertices, edges (Grade 1's table: a cone's point and a cylinder's rims are not counted). */
const F13 = (s: Sol13) => VEF14[s][0], V13 = (s: Sol13) => VEF14[s][1], E13 = (s: Sol13) => VEF14[s][2];
/** "Which is true about every face of a cube?" */
function cubeFace13(rnd: Rnd, level: Level): Question {
  const q = pick(rnd, ["Which is true about every face of a cube?", "Which is true about every face of a number cube?"]);
  return textQ(level, q, "It is a square.", shuffled(rnd, [["It is a long rectangle.", "A cube's edges are all the same length, so every face is a square."], ["It is a triangle.", "A pyramid has triangle faces; a cube has none."], ["It is a circle.", "A cylinder has circle faces; a cube has none."]]),
    "It is a square. A cube has 6 faces, all squares of the same size.");
}
/** "What makes a cube different from other rectangular prisms?" */
function cubeOnly13(rnd: Rnd, level: Level): Question {
  return textQ(level, "What makes a cube different from other rectangular prisms?", "All its faces are squares.", shuffled(rnd, [["It has 8 vertices.", "Every rectangular prism has 8 vertices: a cereal box too."], ["It has 12 edges.", "Every rectangular prism has 12 edges: a cereal box too."], ["It has 6 faces.", "Every rectangular prism has 6 faces: a cereal box too."]]),
    "All its faces are squares. A cube is a rectangular prism whose 6 faces are all squares.");
}
/** "Which shape of small cubes is a cube?" ("2 long, 2 wide, 2 tall"). */
function isCube13(rnd: Rnd, level: Level): Question {
  const k = int(rnd, 2, 3), say = ([a, b, c]: number[]) => `${a} long, ${b} wide, ${c} tall`, r = say([k, k, k]);
  const ws = shuffled(rnd, [[k, k, k + 1], [k, k + 1, k], [k + 1, k, k], [k, k, k - 1], [k, k - 1, k]]).map((d) => [say(d), `It is not as long as it is wide and tall: a rectangular prism, but not a cube.`]);
  return textQ(level, "Which shape of small cubes is a cube?", r, ws, `${r}. A cube is as long as it is wide and as tall.`);
}
const cells13 = (x: number, y: number, z: number) => { const l: [number, number, number][] = []; for (let k = 0; k < z; k++) for (let j = 0; j < y; j++) for (let i = 0; i < x; i++) l.push([i, j, k]); return l; };
/** "Kai wants a big cube 3 small cubes long, 3 wide and 3 tall. The bottom layers are full. How many more small cubes does Kai need?" */
function needCube13(rnd: Rnd, level: Level, k: 2 | 3): Question {
  const layer = k * k, m = int(rnd, 1, layer - 2), top = shuffled(rnd, cells13(k, k, 1)).slice(0, m).map(([x, y]) => [x, y, k - 1] as [number, number, number]);
  const cells = [...cells13(k, k, k - 1), ...top], have = cells.length, all = k * layer, r = all - have, N = pick(rnd, NAMES), why = `A big cube ${k} long, ${k} wide and ${k} tall has ${k} layers of ${layer}: ${all} small cubes. ${have} are there: ${all} take away ${have} is ${r}.`;
  return numQ(level, `${N} wants a big cube ${k} small cubes long, ${k} wide and ${k} tall. The bottom ${k === 2 ? "layer is" : "layers are"} full. How many more small cubes does ${N} need?`, r, [[have, `${have} cubes are there already. ${why}`], [m, `${m} counts the cubes on top. ${why}`], [layer, `${layer} is a whole layer. ${why}`], [r + 1, why], [r - 1, why]],
    `${r}. ${why}`, { pic: { kind: "build", cells }, shuffle: true });
}
/** "This big cube is 3 small cubes long, 3 wide and 3 tall. How many small cubes is it made of?" */
function cube27_13(_rnd: Rnd, level: Level): Question {
  const why = "3 layers of 3 rows of 3: 9 in each layer, 9, 18, 27. Some are hidden inside and at the back.";
  return numQ(level, "This big cube is 3 small cubes long, 3 wide and 3 tall. How many small cubes is it made of?", 27, [[19, `19 counts only the cubes you can see. ${why}`], [9, `9 is one layer. ${why}`], [18, `18 is 2 layers. ${why}`], [26, why]], `27. ${why}`, { pic: { kind: "build", cells: cells13(3, 3, 3) }, shuffle: true });
}
/** "How many edges do 3 cubes have in all?" */
function kTimes13(rnd: Rnd, level: Level, ss: Sol13[]): Question {
  const s = pick(rnd, ss), [w, v] = pick(rnd, [["faces", F13(s)], ["vertices", V13(s)], ["edges", E13(s)]] as [string, number][]), k = int(rnd, 2, 3), t = k * v, why = `${A13(SN13(s))} has ${v} ${w}: ${Array.from({ length: k }, () => v).join(" and ")} make ${t}.`;
  return numQ(level, `How many ${w} do ${k} ${SN13(s)}s have in all?`, t, [[v, `${v} is for one ${SN13(s)}. ${why}`], [k + v, `Do not add ${k} and ${v}. ${why}`], [t - v, `One ${SN13(s)} was missed. ${why}`], [t + v, why]], `${t}. ${why}`, { shuffle: true });
}
/** Riddles from the numbers: what a solid shape has. */
const sing13 = (w: string) => (w === "vertices" ? "vertex" : w.replace(/s$/, ""));
type Att13 = { t: string; ok: (s: Sol13) => boolean };
const NUMA13 = (w: "flat faces" | "vertices" | "edges", n: number): Att13 => ({ t: n ? `${n} ${n === 1 ? sing13(w) : w}` : `no ${w}`, ok: (s) => (w === "flat faces" ? F13(s) : w === "vertices" ? V13(s) : E13(s)) === n });
const SQA13: Att13 = { t: "only square faces", ok: (s) => s === "cube" }, NSQA13: Att13 = { t: "faces that are not all squares", ok: (s) => s === "box" || s === "pyramid" }, CURV13: Att13 = { t: "a curved surface", ok: (s) => s === "sphere" || s === "cylinder" || s === "cone" };
const RID13: Record<string, Att13[][]> = {
  easy: [[NUMA13("flat faces", 5), NUMA13("vertices", 5)], [NUMA13("flat faces", 2), CURV13], [NUMA13("flat faces", 0), CURV13], [NUMA13("flat faces", 1), CURV13], [NUMA13("edges", 8)]],
  medium: [[NUMA13("flat faces", 6), SQA13], [NUMA13("vertices", 8), SQA13], [NUMA13("flat faces", 6), NSQA13], [NUMA13("vertices", 8), NUMA13("edges", 12), NSQA13], [NUMA13("edges", 12), SQA13]],
};
const SOLS13: Sol13[] = ["cube", "box", "pyramid", "cylinder", "cone", "sphere"];
/** "Which solid shape has 5 flat faces and 5 vertices?" */
function riddle13(rnd: Rnd, level: "easy" | "medium"): Question {
  const at = pick(rnd, RID13[level]), s = SOLS13.find((x) => at.every((a) => a.ok(x)))!, t = at.map((a) => a.t).join(" and ");
  const desc = (x: Sol13) => `${A13(SN13(x))} has ${F13(x) ? `${F13(x)} flat ${F13(x) === 1 ? "face" : "faces"}` : "no flat faces"}${V13(x) ? `, ${V13(x)} vertices and ${E13(x)} edges` : ""}${x === "cube" ? ", all squares" : x === "box" ? ", not all squares" : x === "pyramid" ? ": 1 square and 4 triangles" : ""}.`;
  return textQ(level, `Which solid shape has ${t}?`, a13(SN13(s)), shuffled(rnd, SOLS13.filter((x) => x !== s)).map((x) => [a13(SN13(x)), desc(x)]), `${a13(SN13(s))}. ${desc(s)}`);
}
/** "What is the name of this solid shape?" (a cube or another rectangular prism: the faces tell). */
function namePic13(rnd: Rnd, level: Level): Question {
  const s = pick(rnd, ["cube", "box"] as Sol13[]), o: Sol13 = s === "cube" ? "box" : "cube", r = a13(SN13(s));
  const why = s === "cube" ? "Its faces are all squares: a cube." : "Its faces are not all squares: some are long rectangles. It is a rectangular prism, not a cube.";
  return textQ(level, "What is the name of this solid shape?", r, shuffled(rnd, [[a13(SN13(o)), why], [a13(SN13("pyramid")), "A pyramid has triangle faces that meet at a point."], [a13(SN13("cylinder")), "A cylinder has 2 circle faces and a curved surface."]]), `${r}. ${why}`, { pic: { kind: "solid", s, c: int(rnd, 0, 5) } });
}
/** "Which two solid shapes both have 8 vertices?" */
function twoSolids13(rnd: Rnd, level: Level): Question {
  const [t, a, b] = pick(rnd, [["8 vertices", "cube", "box"], ["12 edges", "cube", "box"], ["6 flat faces", "cube", "box"], ["a curved surface and flat faces", "cylinder", "cone"]] as [string, Sol13, Sol13][]);
  const say = (x: Sol13, y: Sol13) => `${a13(SN13(x))} and ${a13(SN13(y))}`, pairs: [Sol13, Sol13][] = [];
  for (let i = 0; i < SOLS13.length; i++) for (let j = i + 1; j < SOLS13.length; j++) pairs.push([SOLS13[i], SOLS13[j]]);
  const has = (x: Sol13) => (t === "8 vertices" ? V13(x) === 8 : t === "12 edges" ? E13(x) === 12 : t === "6 flat faces" ? F13(x) === 6 : CURV13.ok(x) && F13(x) > 0);
  const ws = shuffled(rnd, pairs.filter(([x, y]) => !(has(x) && has(y)))).map(([x, y]) => [say(x, y), `${cap(a13(SN13(has(x) ? y : x)))} does not have ${t}.`]);
  return textQ(level, `Which two solid shapes both have ${t}?`, say(a, b), ws, `${say(a, b)}. Both have ${t}.`);
}
/** "Which solid shape has 4 fewer edges than a cube?" (the answer is the only solid with that number). */
function relSolid13(rnd: Rnd, level: Level): Question {
  const W: ["flat faces" | "vertices" | "edges", (s: Sol13) => number][] = [["flat faces", F13], ["vertices", V13], ["edges", E13]];
  return re13(() => {
    const [w, f] = pick(rnd, W), t = pick(rnd, SOLS13), ref = pick(rnd, SOLS13);
    const d = f(t) - f(ref);
    if (d === 0 || f(ref) === 0 || SOLS13.filter((x) => f(x) === f(t)).length !== 1 || Math.abs(d) > 6) return undefined;
    const k = Math.abs(d), dir = d > 0 ? "more" : "fewer", sg = k === 1 ? sing13(w) : w;
    const desc = (x: Sol13) => `${A13(SN13(x))} has ${f(x) || "no"} ${f(x) === 1 ? sing13(w) : w}.`;
    return textQ(level, `Which solid shape has ${k} ${dir} ${sg} than ${a13(SN13(ref))}?`, a13(SN13(t)), shuffled(rnd, SOLS13.filter((x) => x !== t)).map((x) => [a13(SN13(x)), `${desc(x)} ${A13(SN13(ref))} has ${f(ref)}, and ${k} ${dir} is ${f(t)}.`]),
      `${a13(SN13(t))}. ${A13(SN13(ref))} has ${f(ref)} ${f(ref) === 1 ? sing13(w) : w}; ${k} ${dir} is ${f(t)}, and only ${a13(SN13(t))} has ${f(t)}.`);
  });
}
/** "How many edges meet at each vertex of a cube?" */
function meet13(rnd: Rnd, level: Level): Question {
  const [q, n, why] = pick(rnd, [["How many edges meet at each vertex of a cube?", 3, "At each corner of a cube, 3 edges meet: one going across, one going back and one going up."],
    ["How many edges meet at the top vertex of a pyramid?", 4, "The 4 triangle faces meet at the top: 4 edges go up to it, one from each corner of the square."],
    ["How many faces meet at each edge of a cube?", 2, "An edge is where 2 faces meet."], ["How many faces meet at each vertex of a cube?", 3, "At each corner of a cube, 3 square faces meet."]] as [string, number, string][]);
  return numQ(level, q, n, [[n + 1, why], [n - 1, why], [n + 2, why], [8, why]], `${n}. ${why}`, { shuffle: true });
}
/** "A cube and a pyramid: which has more edges, and how many more?" ("Cube, 4 more"). */
function cmpSolid13(rnd: Rnd, level: Level): Question {
  const s = pick(rnd, ["cube", "box"] as Sol13[]), [w, f] = pick(rnd, [["edges", E13], ["vertices", V13], ["flat faces", F13]] as [string, (s: Sol13) => number][]), d = f(s) - f("pyramid"), big = s === "cube" ? "Cube" : "Prism", r = `${big}, ${d} more`;
  const why = `${A13(SN13(s))} has ${f(s)} ${w} and a pyramid ${f("pyramid")}: ${d} more.`, [x, y] = shuffled(rnd, [a13(SN13(s)), "a pyramid"]);
  return textQ(level, `${cap(x)} and ${y}: which has more ${w}, and how many more?`, r, shuffled(rnd, [[`Pyramid, ${d} more`, why], [`${big}, ${d + 1} more`, why], ["The same", why], [`${big}, ${f(s)} more`, `${f(s)} is all of its ${w}. ${why}`]]), `${r}. ${why}`);
}
/** "How many vertices, edges and faces does this solid shape have in all?" */
function vefAll13(rnd: Rnd, level: Level): Question {
  const s = pick(rnd, ["cube", "box", "pyramid"] as Sol13[]), t = F13(s) + V13(s) + E13(s), why = `${V13(s)} vertices, ${E13(s)} edges and ${F13(s)} faces, some at the back: ${t}.`;
  return numQ(level, "How many vertices, edges and faces does this solid shape have in all?", t, [[F13(s) + V13(s), `The edges count too. ${why}`], [V13(s) + E13(s), `The faces count too. ${why}`], [t + 1, why], [t - 1, why]], `${t}. ${why}`, { pic: { kind: "solid", s, c: int(rnd, 0, 5) }, shuffle: true });
}
/** "How many vertices do 2 cubes and a pyramid have in all?" */
function mixSum13(rnd: Rnd, level: Level): Question {
  const s = pick(rnd, ["cube", "box"] as Sol13[]), [w, f] = pick(rnd, [["edges", E13], ["vertices", V13], ["faces", F13]] as [string, (s: Sol13) => number][]), k = int(rnd, 2, 3), t = k * f(s) + f("pyramid");
  const why = `${k} ${SN13(s)}s have ${k * f(s)} ${w} and a pyramid ${f("pyramid")}: ${t}.`;
  return numQ(level, `How many ${w} do ${k} ${SN13(s)}s and a pyramid have in all?`, t, [[f(s) + f("pyramid"), `There are ${k} ${SN13(s)}s. ${why}`], [k * f(s), `The pyramid counts too. ${why}`], [t + 1, why], [t - 1, why], [t + f(s), why]], `${t}. ${why}`, { shuffle: true });
}
/** "How many more edges than vertices do 3 cubes have?" */
function diffAll13(rnd: Rnd, level: Level): Question {
  const [s, a, b] = pick(rnd, [["cube", "edges", "vertices"], ["cube", "edges", "faces"], ["cube", "vertices", "faces"], ["box", "edges", "vertices"], ["pyramid", "edges", "vertices"], ["pyramid", "edges", "faces"]] as [Sol13, string, string][]);
  const g = (w: string) => (w === "edges" ? E13(s) : w === "vertices" ? V13(s) : F13(s)), k = int(rnd, 2, 4), d = g(a) - g(b), t = k * d, why = `One ${SN13(s)} has ${g(a)} ${a} and ${g(b)} ${b}: ${d} more. ${k} ${SN13(s)}s: ${Array.from({ length: k }, () => d).join(" and ")} make ${t}.`;
  return numQ(level, `How many more ${a} than ${b} do ${k} ${SN13(s)}s have?`, t, [[d, `${d} is for one ${SN13(s)}. ${why}`], [k * g(a), `${k * g(a)} is all the ${a}. ${why}`], [t + k, why], [t - k, why], [t + 1, why]], `${t}. ${why}`, { shuffle: true });
}
/** Faces by kind: how many squares, triangles and circles each solid has (a rectangular prism: rectangles). */
const FK13: Partial<Record<Sol13, Record<string, number>>> = { cube: { squares: 6, triangles: 0, circles: 0 }, pyramid: { squares: 1, triangles: 4, circles: 0 }, cylinder: { squares: 0, triangles: 0, circles: 2 }, cone: { squares: 0, triangles: 0, circles: 1 } };
/** "How many triangle faces do 2 pyramids have in all?" */
function faceCnt13(rnd: Rnd, level: Level): Question {
  const [s, w] = pick(rnd, [["pyramid", "triangles"], ["cube", "squares"], ["cylinder", "circles"], ["pyramid", "squares"]] as [Sol13, string][]), n = FK13[s]![w], k = int(rnd, 2, 3), t = k * n, sg = w.replace(/s$/, "");
  const why = `${A13(SN13(s))} has ${n} ${n === 1 ? sg : w} as faces: ${Array.from({ length: k }, () => n).join(" and ")} make ${t}.`;
  return numQ(level, `How many ${sg} faces do ${k} ${SN13(s)}s have in all?`, t, [[n, `${n} is for one ${SN13(s)}. ${why}`], [k, `${k} counts the ${SN13(s)}s. ${why}`], [t + 1, why], [t - 1, why], [k * F13(s), `Count only the ${sg} faces. ${why}`]], `${t}. ${why}`, { shuffle: true });
}
/** "Which flat shape is a face of this solid shape?" */
function faceOfPic13(rnd: Rnd, level: Level): Question {
  const s = pick(rnd, ["cube", "pyramid", "cylinder", "cone"] as Sol13[]), r = s === "cube" ? "a square" : s === "pyramid" ? "a triangle" : "a circle", has = s === "pyramid" ? ["a square", "a triangle"] : [r];
  const ws = shuffled(rnd, ["a square", "a triangle", "a circle", "a hexagon", "a pentagon"].filter((x) => !has.includes(x))).map((x) => [x, `${A13(SN13(s))} has no face that is ${x}: its faces are ${s === "pyramid" ? "a square and 4 triangles" : s === "cube" ? "6 squares" : s === "cylinder" ? "2 circles" : "1 circle"}.`]);
  return textQ(level, "Which flat shape is a face of this solid shape?", r, ws, `${r}. Its faces are ${s === "pyramid" ? "a square and 4 triangles" : s === "cube" ? "6 squares" : s === "cylinder" ? "2 circles" : "1 circle, with a curved surface"}.`, { pic: { kind: "solid", s, c: int(rnd, 0, 5) } });
}
/** "Mei traces every face of a cube and a pyramid. How many squares does Mei draw?" */
function traceMix13(rnd: Rnd, level: Level): Question {
  const [a, b, w] = pick(rnd, [["cube", "pyramid", "squares"], ["pyramid", "pyramid", "triangles"], ["cylinder", "cone", "circles"], ["pyramid", "cube", "squares"], ["cylinder", "cylinder", "circles"]] as [Sol13, Sol13, string][]);
  const x = FK13[a]![w], y = FK13[b]![w], t = x + y, N = pick(rnd, NAMES), what = a === b ? `2 ${SN13(a)}s` : `${a13(SN13(a))} and ${a13(SN13(b))}`, why = `${A13(SN13(a))} gives ${x} and ${a13(SN13(b))} ${y}: ${t} ${w}.`;
  return numQ(level, `${N} traces every face of ${what}. How many ${w} does ${N} draw?`, t, [[x, `The ${a === b ? "other one" : SN13(b)} counts too. ${why}`], [y + 1, why], [t + 1, why], [t - 1, why], [F13(a) + F13(b), `Count only the ${w}. ${why}`], [t + 2, why], [y, `The ${a === b ? "other one" : SN13(a)} counts too. ${why}`]], `${t}. ${why}`, { shuffle: true });
}
/** "Ana has 3 cubes and 2 pyramids and traces the bottom face of each. How many squares does Ana draw?" */
function bottoms13(rnd: Rnd, level: Level): Question {
  const [a, b, w] = pick(rnd, [["cube", "pyramid", "squares"], ["cylinder", "cone", "circles"]] as [Sol13, Sol13, string][]), x = int(rnd, 2, 4), y = int(rnd, 1, 3), t = x + y, N = pick(rnd, NAMES);
  const why = `The bottom face of each ${SN13(a)} and of each ${SN13(b)} is one ${w.replace(/s$/, "")}: ${x} and ${y} make ${t}.`;
  return numQ(level, `${N} has ${x} ${SN13(a)}s and ${y} ${SN13(b)}${y === 1 ? "" : "s"} and traces the bottom face of each. How many ${w} does ${N} draw?`, t, [[x, `The ${SN13(b)}s have a ${w.replace(/s$/, "")} at the bottom too. ${why}`], [x * F13(a) + y * F13(b), `Only the bottom face is traced. ${why}`], [t + 1, why], [t - 1, why]], `${t}. ${why}`, { shuffle: true });
}
/** "Sam traces every face of 2 pyramids. How many more triangles than squares does Sam draw?" */
function triVsSq13(rnd: Rnd, level: Level): Question {
  const k = int(rnd, 2, 4), N = pick(rnd, NAMES), t = 3 * k, why = `Each pyramid gives 4 triangles and 1 square: ${4 * k} triangles and ${k} squares, ${t} more.`;
  return numQ(level, `${N} traces every face of ${k} pyramids. How many more triangles than squares does ${N} draw?`, t, [[4 * k, `${4 * k} is all the triangles. ${why}`], [3, `3 more is for one pyramid. ${why}`], [k, `${k} is the squares. ${why}`], [t + 1, why], [5 * k, `That is every face. ${why}`]], `${t}. ${why}`, { shuffle: true });
}
/** "Lea traces every face of a solid shape and gets 1 square and 4 triangles. How many vertices does the solid shape have?" */
function tracedCount13(rnd: Rnd, level: Level): Question {
  const [got, s] = pick(rnd, [["1 square and 4 triangles", "pyramid"], ["6 squares", "cube"], ["6 rectangles, not all squares", "box"]] as [string, Sol13][]), [w, f] = pick(rnd, [["vertices", V13], ["edges", E13]] as [string, (s: Sol13) => number][]), n = f(s), N = pick(rnd, NAMES);
  const why = `Those are the faces of ${a13(SN13(s))}, and ${a13(SN13(s))} has ${n} ${w}.`;
  return numQ(level, `${N} traces every face of a solid shape and gets ${got}. How many ${w} does the solid shape have?`, n, [[F13(s), `${F13(s)} counts the faces. ${why}`], [n + 1, why], [n - 1, why], [w === "vertices" ? E13(s) : V13(s), `${w === "vertices" ? E13(s) : V13(s)} counts the ${w === "vertices" ? "edges" : "vertices"}. ${why}`], [n + 2, why]], `${n}. ${why}`, { shuffle: true });
}

// ---- 13-5: tiling a rectangle with squares, counting them ----
const unitSq13 = (x: number, y: number, s = 1): P13 => [[x, y], [x + s, y], [x + s, y + s], [x, y + s]];
const tilesOf13 = (w: number, h: number) => { const l: P13[] = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) l.push(unitSq13(x, y)); return l; };
const shareP13 = (s: Share): CountPic => ({ kind: "share", s });
const gridPic13 = (w: number, h: number, extra: Partial<Share> = {}): CountPic => shareP13({ shape: "rect", w, h, parts: tilesOf13(w, h), ...extra } as Share);
const wh13 = (rnd: Rnd, ws: [number, number], hs: [number, number]) => re13(() => { const w = int(rnd, ...ws), h = int(rnd, ...hs); return w !== h ? [w, h] : undefined; });
/** "Ana covers this rectangle with squares, with no gaps and no overlaps. How many more squares does Ana need?" */
function tileNeed13(rnd: Rnd, level: Level): Question {
  const [w, h] = wh13(rnd, [3, 5], [2, 3]), all = w * h, m = int(rnd, 2, Math.min(5, all - 2)), gone = shuffled(rnd, Array.from({ length: all }, (_, i) => i)).slice(0, m), N = pick(rnd, NAMES), why = `Count the dashed places still empty: ${m}.`;
  return numQ(level, `${N} covers this rectangle with squares, with no gaps and no overlaps. How many more squares does ${N} need?`, m, [[all - m, `${all - m} squares are already there. ${why}`], [all, `${all} squares cover the whole rectangle; some are there already. ${why}`], [m + 1, why], [m - 1, why]], `${m}. ${why}`, { pic: gridPic13(w, h, { gone }), shuffle: true });
}
/** The first row and the first column of squares in place; the rest of the rectangle dashed. */
const rowCol13 = (w: number, h: number): CountPic => shareP13({ shape: "rect", w, h, parts: [...Array.from({ length: w }, (_, x) => unitSq13(x, 0)), ...Array.from({ length: h - 1 }, (_, y) => unitSq13(0, y + 1)), [[1, 1], [w, 1], [w, h], [1, h]]], gone: [w + h - 1] } as Share);
/** "Squares cover the first row and the first column of this rectangle. How many squares will cover the whole rectangle?" */
function rowColQ13(rnd: Rnd, level: Level, ws: [number, number], hs: [number, number]): Question {
  const [w, h] = wh13(rnd, ws, hs), t = w * h, why = `The first row shows ${w} squares in a row, and the first column ${h} rows: ${h} rows of ${w}, ${Array.from({ length: h }, (_, i) => w * (i + 1)).join(", ")}.`;
  return numQ(level, "Squares cover the first row and the first column of this rectangle. How many squares will cover the whole rectangle?", t, [[w + h - 1, `${w + h - 1} are the squares already there. ${why}`], [w + h, `Do not add ${w} and ${h}. ${why}`], [t - w, `A row was missed. ${why}`], [t + w, why]], `${t}. ${why}`, { pic: rowCol13(w, h), shuffle: true });
}
/** "Which rectangle is covered with squares of the same size, with no gaps?" */
function tileRight13(rnd: Rnd, level: Level): Question {
  const w = 4, h = pick(rnd, [2, 3]), cs = shuffled(rnd, [0, 1, 2, 3, 4, 5]), full = tilesOf13(w, h);
  const big = [unitSq13(0, 0, 2), ...full.filter((p) => !(p[0][0] < 2 && p[0][1] < 2))], dom: P13[] = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x += 2) dom.push([[x, y], [x + 2, y], [x + 2, y + 1], [x, y + 1]]);
  const opt = (parts: P13[], i: number, ok: boolean, why: string, gone?: number[]): Opt => ({ label: `the ${COL14[cs[i]]} rectangle`, pic: shareP13({ shape: "rect", w, h, parts, c: cs[i], ...(gone ? { gone } : {}) } as Share), ok, why });
  return pickOne(rnd, level, "Which rectangle is covered with squares of the same size, with no gaps?", [opt(full, 0, true, `${h} rows of ${w} squares, all the same size, and no gaps.`), opt(full, 1, false, "It has a gap: one square is missing.", [int(rnd, 0, w * h - 1)]),
    opt(big, 2, false, "One square is bigger than the others: the squares are not all the same size."), opt(dom, 3, false, "It is covered with long rectangles, not squares.")]);
}
/** "How many rows of squares cover this rectangle, and how many squares are in each row?" ("3 rows of 4"). */
function rowsOf13(rnd: Rnd, level: Level): Question {
  const [w, h] = wh13(rnd, [3, 5], [2, 4]), say = (r: number, c: number) => `${r} rows of ${c}`, r = say(h, w), why = `The rows go across: ${h} rows, each with ${w} squares.`;
  const cands = [say(w, h), say(h, w + 1), say(h + 1, w), say(h, w - 1), say(h - 1, w)].filter((o, i, l) => o !== r && l.indexOf(o) === i && !/ of 1$|^1 rows/.test(o));
  return textQ(level, "How many rows of squares cover this rectangle, and how many squares are in each row?", r, cands.map((o) => [o, o === say(w, h) ? `That reads the columns as rows. ${why}` : `Count again. ${why}`]), `${r}. ${why}`, { pic: gridPic13(w, h) });
}
/** "Rectangle A is covered by 3 rows of 5 squares. Rectangle B by 4 rows of 4 squares. How many more squares does B have?" */
function twoRect13(rnd: Rnd, level: Level): Question {
  const [[r1, c1], [r2, c2]] = re13(() => { const a = [int(rnd, 2, 5), int(rnd, 3, 6)], b = [int(rnd, 2, 5), int(rnd, 3, 6)]; return a[0] * a[1] > b[0] * b[1] && a[0] * a[1] - b[0] * b[1] <= 12 ? [a, b] : undefined; });
  const A = r1 * c1, B = r2 * c2, d = A - B, why = `Rectangle A has ${r1} rows of ${c1}: ${A} squares. Rectangle B has ${r2} rows of ${c2}: ${B} squares. ${A} take away ${B} is ${d}.`;
  return numQ(level, `Rectangle A is covered by ${r1} rows of ${c1} squares. Rectangle B is covered by ${r2} rows of ${c2} squares. How many more squares does rectangle A have?`, d, [[A, `${A} is all of A's squares. ${why}`], [B, `${B} is B's squares. ${why}`], [Math.abs(r1 + c1 - r2 - c2), `Do not add the rows and the squares in a row. ${why}`], [d + 1, why], [d - 1, why]], `${d}. ${why}`, { shuffle: true });
}
/** "How many squares are in this rectangle?" */
function cntSq13(rnd: Rnd, level: Level, ws: [number, number], hs: [number, number]): Question {
  const [w, h] = wh13(rnd, ws, hs), t = w * h, why = `${h} rows of ${w}: ${Array.from({ length: h }, (_, i) => w * (i + 1)).join(", ")}.`;
  return numQ(level, "How many squares are in this rectangle?", t, [[w + h, `Do not add the rows and the squares in a row. ${why}`], [t - w, `A row was missed. ${why}`], [t + 1, why], [t - 1, why], [t + w, why]], `${t}. ${why}`, { pic: gridPic13(w, h), shuffle: true });
}
/** "Which addition counts the squares in this rectangle row by row?" (or column by column). */
function addRC13(rnd: Rnd, level: Level, ws: [number, number], hs: [number, number], by: "row" | "column"): Question {
  const [w, h] = wh13(rnd, ws, hs), [each, times] = by === "row" ? [w, h] : [h, w], rep = (a: number, k: number) => Array.from({ length: k }, () => a).join(" + "), r = rep(each, times);
  const why = by === "row" ? `${h} rows, each with ${w} squares: add ${w} once for each row.` : `${w} columns, each with ${h} squares: add ${h} once for each column.`;
  const cands = [`${w} + ${h}`, rep(each, times - 1), rep(each, times + 1), rep(each + 1, times)].filter((o, i, l) => o !== r && l.indexOf(o) === i && o !== rep(times, each));
  return textQ(level, `Which addition counts the squares in this rectangle ${by} by ${by}?`, r, cands.map((o) => [o, `That is not ${by} by ${by}. ${why}`]), `${r}. ${why}`, { pic: gridPic13(w, h) });
}
/** "A rectangle is covered by 4 rows of squares, 20 squares in all. How many squares are in each row?" */
function eachRow13(rnd: Rnd, level: Level): Question {
  const h = int(rnd, 2, 5), w = int(rnd, 3, 6), t = w * h, why = `${h} rows of ${w} make ${t}: ${Array.from({ length: h }, (_, i) => w * (i + 1)).join(", ")}.`;
  return numQ(level, `A rectangle is covered by ${h} rows of squares, ${t} squares in all. How many squares are in each row?`, w, [[t - h, `Do not take ${h} away from ${t}. ${why}`], [h, `${h} is the number of rows. ${why}`], [w + 1, `${h} rows of ${w + 1} make ${h * (w + 1)}, not ${t}. ${why}`], [w - 1, `${h} rows of ${w - 1} make ${h * (w - 1)}, not ${t}. ${why}`], [w + 2, `${h} rows of ${w + 2} make ${h * (w + 2)}, not ${t}. ${why}`], [t, `${t} is all the squares. ${why}`]], `${w}. ${why}`, { shuffle: true });
}

// ---- 13-6 to 13-8: halves, thirds and fourths ----
const SG13: Record<number, [string, string]> = { 2: ["half", "halves"], 3: ["third", "thirds"], 4: ["fourth", "fourths"] };
const NW13 = ["", "one", "two", "three", "four"];
/** "one third", "two thirds", "three fourths", "the whole". */
const fr13 = (k: number, n: number) => (k === n ? "the whole" : `${NW13[k]} ${SG13[n][k === 1 ? 0 : 1]}`);
const aPart13 = (n: number) => `a ${SG13[n][0]}`;
/** Strips (fractions adding to 1) of a w × h rectangle, side by side (`across`) or one under the other. */
const strips13 = (w: number, h: number, fr: number[], across: boolean): P13[] => { let a = 0; return fr.map((f) => { const b = a + f, p: P13 = across ? [[a * w, 0], [b * w, 0], [b * w, h], [a * w, h]] : [[0, a * h], [w, a * h], [w, b * h], [0, b * h]]; a = b; return p; }); };
/** Unequal shares that look like cuts (no two neighbours alike). */
const UNEQ13: Record<number, number[][]> = { 2: [[0.3, 0.7], [0.35, 0.65]], 3: [[0.2, 0.3, 0.5], [0.25, 0.5, 0.25], [0.45, 0.2, 0.35]], 4: [[0.1, 0.2, 0.3, 0.4], [0.25, 0.4, 0.2, 0.15], [0.15, 0.35, 0.15, 0.35]] };
const ANG13: Record<number, number[][]> = { 2: [[140, 220], [110, 250]], 3: [[80, 120, 160], [70, 150, 140]], 4: [[60, 90, 120, 90], [50, 130, 70, 110]] };
/** n parts of a circle (equal or not), from the top. */
const sect13 = (angles: number[]): [number, number][] => { let a = -90; return angles.map((d) => { const p: [number, number] = [a, a + d]; a += d; return p; }); };
/** A shape cut into n parts, equal or not: a rectangle or a square in strips, a square in 4 small squares, a circle. */
function cut13(rnd: Rnd, n: number, fair: boolean, forms: ("rect" | "square" | "circle")[] = ["rect", "square", "circle"]): Share {
  const f = pick(rnd, forms);
  if (f === "circle") return { shape: "circle", parts: sect13(fair ? Array.from({ length: n }, () => 360 / n) : pick(rnd, ANG13[n])) };
  const [w, h] = f === "square" ? [n === 3 ? 6 : 4, n === 3 ? 6 : 4] : pick(rnd, [[6, 3], [3, 6], [8, 4], [6, 4]] as [number, number][]);
  if (fair && n === 4 && rnd() < 0.4) return { shape: "rect", w, h, parts: [[[0, 0], [w / 2, 0], [w / 2, h / 2], [0, h / 2]], [[w / 2, 0], [w, 0], [w, h / 2], [w / 2, h / 2]], [[0, h / 2], [w / 2, h / 2], [w / 2, h], [0, h]], [[w / 2, h / 2], [w, h / 2], [w, h], [w / 2, h]]] };
  return { shape: "rect", w, h, parts: strips13(w, h, fair ? Array.from({ length: n }, () => 1 / n) : pick(rnd, UNEQ13[n]), rnd() < 0.5) };
}
/** Thirds of a 3 × 3 square and fourths of a 4 × 2 rectangle in different ways (all fair), and look-alikes that are not. */
const WAYS13: Record<number, { w: number; h: number; fair: P13[][]; not: P13[][] }> = {
  3: { w: 3, h: 3, fair: [strips13(3, 3, [1 / 3, 1 / 3, 1 / 3], true), strips13(3, 3, [1 / 3, 1 / 3, 1 / 3], false),
    [[[0, 0], [3, 0], [3, 1], [0, 1]], [[0, 1], [1.5, 1], [1.5, 3], [0, 3]], [[1.5, 1], [3, 1], [3, 3], [1.5, 3]]], [[[0, 0], [1, 0], [1, 3], [0, 3]], [[1, 0], [3, 0], [3, 1.5], [1, 1.5]], [[1, 1.5], [3, 1.5], [3, 3], [1, 3]]],
    [[[0, 2], [3, 2], [3, 3], [0, 3]], [[0, 0], [1.5, 0], [1.5, 2], [0, 2]], [[1.5, 0], [3, 0], [3, 2], [1.5, 2]]]],
  not: [[[[0, 0], [3, 0], [3, 1], [0, 1]], [[0, 1], [1, 1], [1, 3], [0, 3]], [[1, 1], [3, 1], [3, 3], [1, 3]]], strips13(3, 3, [0.25, 0.25, 0.5], true), [[[0, 0], [1, 0], [1, 3], [0, 3]], [[1, 0], [3, 0], [3, 2], [1, 2]], [[1, 2], [3, 2], [3, 3], [1, 3]]]] },
  4: { w: 4, h: 2, fair: [strips13(4, 2, [0.25, 0.25, 0.25, 0.25], true), strips13(4, 2, [0.25, 0.25, 0.25, 0.25], false),
    [[[0, 0], [2, 0], [2, 1], [0, 1]], [[2, 0], [4, 0], [4, 1], [2, 1]], [[0, 1], [2, 1], [2, 2], [0, 2]], [[2, 1], [4, 1], [4, 2], [2, 2]]], [[[0, 0], [1, 0], [1, 2], [0, 2]], [[1, 0], [2, 0], [2, 2], [1, 2]], [[2, 0], [4, 0], [4, 1], [2, 1]], [[2, 1], [4, 1], [4, 2], [2, 2]]],
    [[[0, 0], [2, 0], [0, 2]], [[2, 0], [2, 2], [0, 2]], [[2, 0], [4, 0], [4, 2]], [[2, 0], [4, 2], [2, 2]]]],
  not: [[[[0, 0], [1, 0], [1, 2], [0, 2]], [[1, 0], [4, 0], [4, 1], [1, 1]], [[1, 1], [2.5, 1], [2.5, 2], [1, 2]], [[2.5, 1], [4, 1], [4, 2], [2.5, 2]]], strips13(4, 2, [0.1, 0.3, 0.3, 0.3], true), [[[0, 0], [2, 0], [2, 2], [0, 2]], [[2, 0], [4, 0], [4, 1], [2, 1]], [[2, 1], [3, 1], [3, 2], [2, 2]], [[3, 1], [4, 1], [4, 2], [3, 2]]]] },
};
/** Turn a way of cutting by a quarter turn or flip it (it stays inside the same w × h shape when it is a square). */
const flipW13 = (parts: P13[], w: number, h: number, k: number): P13[] => parts.map((p) => p.map(([x, y]) => [k & 1 ? w - x : x, k & 2 ? h - y : y] as [number, number]));
const way13 = (rnd: Rnd, n: 3 | 4, fair: boolean, i?: number): Share => { const W = WAYS13[n], l = fair ? W.fair : W.not; return { shape: "rect", w: W.w, h: W.h, parts: flipW13(l[i ?? int(rnd, 0, l.length - 1)], W.w, W.h, int(rnd, 0, 3)) }; };
/** A question whose 4 answers are shapes cut into parts (each of its own colour). */
function pickShare13(rnd: Rnd, level: Level, question: string, right: Share, why: string, wrongs: [Share, string][], extra: Partial<Question> = {}): Question {
  const cs = shuffled(rnd, [0, 1, 2, 3, 4, 5]);
  const opt = (s: Share, i: number, ok: boolean, w: string): Opt => ({ label: `the ${COL14[cs[i]]} shape`, pic: shareP13({ ...s, c: cs[i] } as Share), ok, why: w });
  return pickOne(rnd, level, question, [opt(right, 0, true, why), ...wrongs.slice(0, 3).map(([s, w], i) => opt(s, i + 1, false, w))], extra);
}
const sh13 = (s: Share, shade: number[]): Share => ({ ...s, shade } as Share);
/** "What are the equal parts of this shape called?" (or "Not equal parts"). */
function eqParts13(rnd: Rnd, level: Level): Question {
  const n = pick(rnd, [2, 3, 4]), fair = rnd() < 0.8, s = cut13(rnd, n, fair), r = fair ? SG13[n][1] : "Not equal parts", why = fair ? `It is cut into ${n} parts of the same size: ${SG13[n][1]}.` : `Its ${n} parts are not the same size, so they are not ${SG13[n][1]}.`;
  return textQ(level, "What are the equal parts of this shape called?", r, ["halves", "thirds", "fourths", "Not equal parts"].filter((o) => o !== r).map((o) => [o, o === "Not equal parts" ? `Compare the parts: they are all the same size. ${why}` : `${cap(o)} are ${o === "halves" ? 2 : o === "thirds" ? 3 : 4} equal parts. ${why}`]), `${r}. ${why}`, { pic: shareP13(s) });
}
/** "Which shape is cut into thirds?" (or, harder: "Only one of these is cut into fourths. Which one?"). */
function pickN13(rnd: Rnd, level: Level, n: 3 | 4, hard: boolean): Question {
  const right = cut13(rnd, n, true), m = n === 3 ? 4 : 3;
  const ws: [Share, string][] = [[cut13(rnd, n, false), `Its ${n} parts are not the same size.`], [hard ? cut13(rnd, n, false) : cut13(rnd, 2, true), hard ? `Its ${n} parts are not the same size.` : `It is cut into halves: 2 equal parts.`], [cut13(rnd, m, true), `It has ${m} equal parts: ${SG13[m][1]}.`]];
  return pickShare13(rnd, level, hard ? `Only one of these is cut into ${SG13[n][1]}. Which one?` : `Which shape is cut into ${SG13[n][1]}?`, right, `Its ${n} parts are all the same size: ${SG13[n][1]}.`, ws);
}
/** "How much of this shape is shaded?" (n equal parts, some shaded; `odd`: cut in a different way). */
function howShaded13(rnd: Rnd, level: Level, odd = false): Question {
  const [n, k] = pick(rnd, [[3, 1], [3, 2], [4, 1], [4, 3]] as [number, number][]), s0 = odd ? way13(rnd, n as 3 | 4, true) : cut13(rnd, n, true), shade = shuffled(rnd, Array.from({ length: n }, (_, i) => i)).slice(0, k), s = sh13(s0, shade);
  const r = fr13(k, n), why = `${n} equal parts, ${k} shaded: ${r}.${odd ? " The parts look different, but they are all the same size." : ""}`;
  const cands = [fr13(n - k, n), n === 3 ? fr13(k, 4) : fr13(k, 3), fr13(k === 1 ? 2 : 1, n), "one half", fr13(1, n === 3 ? 4 : 3), fr13(n - k, n === 3 ? 4 : 3)].filter((o, i, l) => o !== r && l.indexOf(o) === i && o !== "two fourths");
  return textQ(level, "How much of this shape is shaded?", r, cands.map((o) => [o, o === fr13(n - k, n) ? `That is the part NOT shaded. ${why}` : `Count the equal parts, then the shaded ones. ${why}`]), `${r}. ${why}`, { pic: shareP13(s) });
}
/** "How many more thirds must be shaded to shade the whole shape?" */
function toWhole13(rnd: Rnd, level: Level): Question {
  const n = pick(rnd, [3, 4]), k = int(rnd, 1, n - 1), s = sh13(cut13(rnd, n, true), shuffled(rnd, Array.from({ length: n }, (_, i) => i)).slice(0, k)), r = n - k, why = `The whole is ${n} ${SG13[n][1]}; ${k} ${k === 1 ? "is" : "are"} shaded: ${r} more.`;
  return numQ(level, `How many more ${SG13[n][1]} must be shaded to shade the whole shape?`, r, [[k, `${k} ${k === 1 ? "is" : "are"} shaded already. ${why}`], [n, `${n} is the whole. ${why}`], [r + 1, why], [r - 1, why], [r + 2, why]], `${r}. ${why}`, { pic: shareP13(s), shuffle: true });
}
/** "Which is the biggest part of the same cake: one half, one third or one fourth?" */
function biggest13(rnd: Rnd, level: Level): Question {
  const t = pick(rnd, ["cake", "pizza", "pie", "sandwich"]), most = rnd() < 0.5, ns = shuffled(rnd, [2, 3, 4]), r = fr13(1, most ? 2 : 4), list = ns.map((n) => fr13(1, n));
  const why = "The more equal parts a whole is cut into, the smaller each part: a half is bigger than a third, and a third is bigger than a fourth.";
  return textQ(level, `Which is the ${most ? "biggest" : "smallest"} part of the same ${t}: ${list[0]}, ${list[1]} or ${list[2]}?`, r, [...list.filter((o) => o !== r).map((o) => [o, why]), ["They are the same", `They are parts of the same ${t}, but not the same size. ${why}`]], `${r}. ${why}`);
}
/** "Mei cuts a long cake into thirds, in strips. How many straight cuts does Mei make?" */
function cutsStrips13(rnd: Rnd, level: Level): Question {
  const n = pick(rnd, [3, 4]), N = pick(rnd, NAMES), t = pick(rnd, ["long cake", "chocolate bar", "sheet of paper", "ribbon"]), r = n - 1, why = `Each cut adds one part: 1 cut makes 2 parts, 2 cuts make 3, 3 cuts make 4. ${n} ${SG13[n][1]} need ${r} cuts.`;
  return numQ(level, `${N} cuts a ${t} into ${SG13[n][1]}, in strips. How many straight cuts does ${N} make?`, r, [[n, `${n} counts the parts, not the cuts. ${why}`], [n + 1, why], [r - 1, why], [2 * n, why]], `${r}. ${why}`, { shuffle: true });
}
/** "Kai cuts a rectangle into thirds. Then Kai cuts each third into 2 equal parts. How many equal parts are there now?" */
function again13(rnd: Rnd, level: Level): Question {
  const n = pick(rnd, [3, 4]), k = pick(rnd, [2, 2, 3]), N = pick(rnd, NAMES), t = n * k, why = `${n} ${SG13[n][1]}, each cut into ${k}: ${Array.from({ length: n }, () => k).join(" and ")} make ${t}.`;
  return numQ(level, `${N} cuts a rectangle into ${SG13[n][1]}. Then ${N} cuts each ${SG13[n][0]} into ${k} equal parts. How many equal parts are there now?`, t, [[n + k, `Do not add ${n} and ${k}. ${why}`], [n, `${n} are the ${SG13[n][1]} before the new cuts. ${why}`], [t - 1, why], [t + k, why]], `${t}. ${why}`, { shuffle: true });
}
/** "Sam wants to cut this into thirds. What is wrong?" ("Unequal parts", "Too many parts", "Too few parts", "It is right"). */
function wrongCut13(rnd: Rnd, level: Level): Question {
  const n = pick(rnd, [3, 4]), kind = pick(rnd, ["right", "uneq", "many", "few"]), N = pick(rnd, NAMES);
  const s = kind === "right" ? cut13(rnd, n, true) : kind === "uneq" ? cut13(rnd, n, false) : cut13(rnd, kind === "many" ? n + 1 > 4 ? 4 : n + 1 : n - 1, true);
  const k = s.parts.length, fair = (() => { const z = s.shape === "circle" ? s.parts.map(([a, b]) => b - a) : (s.parts as P13[]).map((p) => Math.abs(p.reduce((t, a, i) => t + a[0] * p[(i + 1) % p.length][1] - a[1] * p[(i + 1) % p.length][0], 0)) / 2); return z.every((x) => Math.abs(x - z[0]) < 1e-6); })();
  const r = k > n ? "Too many parts" : k < n ? "Too few parts" : fair ? "It is right" : "Unequal parts", fact = `${SG13[n][1][0].toUpperCase() + SG13[n][1].slice(1)} are ${n} equal parts. This shape has ${k} ${fair ? "equal parts" : "parts that are not the same size"}.`;
  return textQ(level, `${N} wants to cut this into ${SG13[n][1]}. What is wrong?`, r, ["It is right", "Unequal parts", "Too many parts", "Too few parts"].filter((o) => o !== r).map((o) => [o, fact]), `${r}. ${fact}`, { pic: shareP13(s) });
}
/** "A rectangle of 12 squares is cut into fourths. How many squares are in each fourth?" / "Each fourth is 3 squares. How many squares make the whole?" */
function sqParts13(rnd: Rnd, level: Level, ask: "each" | "whole"): Question {
  const n = pick(rnd, [2, 3, 4]), m = int(rnd, 2, 6), t = n * m, why = `${n} ${SG13[n][1]} of ${m} squares each: ${Array.from({ length: n }, (_, i) => m * (i + 1)).join(", ")}.`;
  if (ask === "each") return numQ(level, `A rectangle of ${t} squares is cut into ${SG13[n][1]}. How many squares are in each ${SG13[n][0]}?`, m, [[t - n, `Do not take ${n} away from ${t}. ${why}`], [n, `${n} is the number of ${SG13[n][1]}. ${why}`], [m + 1, `${n} parts of ${m + 1} make ${n * (m + 1)}. ${why}`], [m - 1, `${n} parts of ${m - 1} make ${n * (m - 1)}. ${why}`], [m + 2, `${n} parts of ${m + 2} make ${n * (m + 2)}. ${why}`], [t, `${t} is the whole rectangle. ${why}`]], `${m}. ${why}`, { shuffle: true });
  return numQ(level, `Each ${SG13[n][0]} of a rectangle is ${m} squares. How many squares make the whole rectangle?`, t, [[n + m, `Do not add ${n} and ${m}. ${why}`], [m, `${m} is one ${SG13[n][0]}. ${why}`], [t - m, `One ${SG13[n][0]} was missed. ${why}`], [t + m, why], [t + 1, why], [t - 1, why]], `${t}. ${why}`, { shuffle: true });
}
/** "Here are 4 ways to cut a square. Which one does NOT make thirds?" */
function notThirds13(rnd: Rnd, level: Level): Question {
  const fair = shuffled(rnd, [0, 1, 2, 3, 4]).slice(0, 3).map((i) => way13(rnd, 3, true, i)), bad = way13(rnd, 3, false);
  return pickShare13(rnd, level, "Here are 4 ways to cut a square. Which one does NOT make thirds?", bad, "Its 3 parts are not the same size, so they are not thirds.", fair.map((s) => [s, "Its 3 parts look different, but each is the same size: one third of the square."]));
}
/** "Mei cuts square A into thirds one way. Tao cuts square B, the same size, into thirds another way. Whose thirds are bigger?" */
function sameSize13(rnd: Rnd, level: Level): Question {
  const n = pick(rnd, [3, 4]) as 3 | 4, [i, j] = shuffled(rnd, Array.from({ length: WAYS13[n].fair.length }, (_, x) => x)).slice(0, 2), [A, B] = shuffled(rnd, NAMES).slice(0, 2), sq = n === 3 ? "square" : "rectangle", w = SG13[n][1];
  const why = `Both are ${w} of shapes of the same size, so each part is the same size, whatever its shape.`;
  return textQ(level, `${A} cuts ${sq} A into ${w}. ${B} cuts ${sq} B, the same size, into ${w} another way. Whose ${w} are bigger?`, "The same size", [[`${A}'s`, why], [`${B}'s`, why], ["Cannot tell", `You can tell: ${why}`]], `The same size. ${why}`, { pic: { kind: "shares", items: [way13(rnd, n, true, i), way13(rnd, n, true, j)] } });
}
/** "How many of these squares are cut into thirds?" */
function cntThirds13(rnd: Rnd, level: Level): Question {
  const k = int(rnd, 1, 3), items = shuffled(rnd, [...shuffled(rnd, [0, 1, 2, 3, 4]).slice(0, k).map((i) => way13(rnd, 3, true, i)), ...shuffled(rnd, [0, 1, 2]).slice(0, 4 - k).map((i) => way13(rnd, 3, false, i))]);
  return numQ(level, "How many of these squares are cut into thirds?", k, [[4, `Not every one has 3 parts of the same size: compare the parts. ${k} ${k === 1 ? "has" : "have"}.`], [4 - k, `${4 - k} are NOT cut into thirds.`], [k + 1, `Some parts look alike but are not the same size: ${k}.`], [k - 1, `Parts can be thirds even when they look different: ${k}.`]], `${k}. ${k === 1 ? "Its" : "Their"} 3 parts are the same size, even when they look different.`, { pic: { kind: "shares", items }, shuffle: true });
}
/** "Which two squares are cut into thirds?" */
function twoThirds13(rnd: Rnd, level: Level): Question {
  const fair = shuffled(rnd, [0, 1, 2, 3, 4]).slice(0, 2).map((i) => way13(rnd, 3, true, i)), not = [way13(rnd, 3, false), cut13(rnd, 4, true, ["square"])], order = shuffled(rnd, [0, 1, 2, 3]), items: Share[] = [];
  order.forEach((o, i) => (items[i] = o < 2 ? fair[o] : not[o - 2]));
  const ok = [0, 1, 2, 3].filter((i) => order[i] < 2), say = (a: number, b: number) => `${LET13[a]} and ${LET13[b]}`, r = say(ok[0], ok[1]);
  const pairs = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]].filter(([a, b]) => say(a, b) !== r);
  return textQ(level, "Which two squares are cut into thirds?", r, shuffled(rnd, pairs).map(([a, b]) => [say(a, b), `Check each square: 3 parts of the same size. ${r} have them.`]), `${r}. Each has 3 parts of the same size, cut in different ways.`, { pic: { kind: "shares", items } });
}
/** "Which shape has three fourths shaded?" (fair parts cut in different ways). */
function pickShaded13(rnd: Rnd, level: Level, odd: boolean): Question {
  const [k, n] = pick(rnd, odd ? [[2, 3], [3, 4], [1, 3]] : [[1, 3], [1, 4], [1, 2]] as [number, number][]), sh = (s: Share, j: number) => sh13(s, shuffled(rnd, Array.from({ length: s.parts.length }, (_, i) => i)).slice(0, j));
  const make = (m: number, fair: boolean) => (odd && (m === 3 || m === 4) ? way13(rnd, m as 3 | 4, fair) : cut13(rnd, m, fair));
  const m = n === 3 ? 4 : n === 4 ? 3 : 3, kk = k + 1 < n ? k + 1 : k - 1;
  const q = `Which shape has ${odd ? fr13(k, n) : aPart13(n)} shaded?`;
  return pickShare13(rnd, level, q, sh(make(n, true), k), `${n} equal parts, ${k} shaded: ${fr13(k, n)}.`, [[sh(make(n, false), k), `Its ${n} parts are not the same size.`], [sh(make(m, true), Math.min(k, m - 1)), `It has ${m} equal parts: ${fr13(Math.min(k, m - 1), m)} ${Math.min(k, m - 1) === 1 ? "is" : "are"} shaded.`], ...(kk >= 1 && kk !== k ? [[sh(make(n, true), kk), `${cap(fr13(kk, n))} ${kk === 1 ? "is" : "are"} shaded, not ${fr13(k, n)}.`] as [Share, string]] : []), [sh(make(n, false), k), `Its ${n} parts are not the same size.`]]);
}
/** "What is the shaded part of this shape?" ("a third", or "Parts unequal"). */
function oneShaded13(rnd: Rnd, level: Level): Question {
  const n = pick(rnd, [2, 3, 4]), fair = rnd() < 0.8, s = sh13(cut13(rnd, n, fair), [int(rnd, 0, n - 1)]), r = fair ? aPart13(n) : "Parts unequal", why = fair ? `${n} equal parts, 1 shaded: ${aPart13(n)}.` : `Its ${n} parts are not the same size, so the shaded part is not ${aPart13(n)}.`;
  return textQ(level, "What is the shaded part of this shape?", r, ["a half", "a third", "a fourth", "Parts unequal"].filter((o) => o !== r).map((o) => [o, `Count the parts and compare their sizes. ${why}`]), `${r}. ${why}`, { pic: shareP13(s) });
}
/** "What part of this shape is NOT shaded?" */
function notShaded13(rnd: Rnd, level: Level): Question {
  const [n, k] = pick(rnd, [[3, 1], [3, 2], [4, 1], [4, 3], [2, 1]] as [number, number][]), s = sh13(cut13(rnd, n, true), shuffled(rnd, Array.from({ length: n }, (_, i) => i)).slice(0, k)), r = fr13(n - k, n), why = `${n} equal parts, ${k} shaded, so ${n - k} not shaded: ${r}.`;
  const cands = [fr13(k, n), fr13(n - k, n === 3 ? 4 : 3), "the whole", fr13(1, n === 2 ? 3 : 2), "one fourth", "two thirds"].filter((o, i, l) => o !== r && l.indexOf(o) === i);
  return textQ(level, "What part of this shape is NOT shaded?", r, cands.map((o) => [o, o === fr13(k, n) ? `That is the shaded part. ${why}` : `Count the equal parts, then those not shaded. ${why}`]), `${r}. ${why}`, { pic: shareP13(s) });
}
/** "Ana eats a third of a pizza. Kai eats a fourth of a pizza of the same size. Who eats less?" */
function whoMore13(rnd: Rnd, level: Level): Question {
  const [a, b] = shuffled(rnd, pick(rnd, [[2, 3], [3, 4]])), [A, B] = shuffled(rnd, NAMES).slice(0, 2), t = pick(rnd, ["pizza", "pie", "cake"]), more = rnd() < 0.5, big = a < b ? A : B, r = more ? big : big === A ? B : A;
  const why = `The more parts a whole is cut into, the smaller each part: ${aPart13(Math.min(a, b))} is bigger than ${aPart13(Math.max(a, b))}.`;
  return textQ(level, `${A} eats ${aPart13(a)} of a ${t}. ${B} eats ${aPart13(b)} of a ${t} of the same size. Who eats ${more ? "more" : "less"}?`, r, [[r === A ? B : A, why], ["They eat the same", `The parts are not the same size. ${why}`], ["Cannot tell", `You can tell: ${why}`]], `${r}. ${why}`);
}
/** "How many fourths of a cake are as much as one half of it?" */
function howManyParts13(rnd: Rnd, level: Level, hard: boolean): Question {
  const [p, amt, n] = pick(rnd, hard ? [["fourths", "2 whole cakes", 8, "cakes"], ["thirds", "2 whole pizzas", 6, "pizzas"], ["halves", "3 whole sandwiches", 6, "sandwiches"], ["fourths", "one half of a cake", 2, "cake"]] : [["fourths", "one half of a cake", 2, "cake"], ["thirds", "a whole pizza", 3, "pizza"], ["fourths", "a whole pie", 4, "pie"]] as [string, string, number, string][]);
  const per = p === "halves" ? 2 : p === "thirds" ? 3 : 4, why = amt.startsWith("one half") ? "A whole cake is 4 fourths, so half of it is 2 fourths." : `Each whole is ${per} ${p}: ${amt.startsWith("2") ? `${per} and ${per} make ${n}` : amt.startsWith("3") ? `${per}, ${2 * per}, ${3 * per}` : `${per} ${p}`}.`;
  return numQ(level, `How many ${p} are as much as ${amt}?`, n, [[per, `${per} ${p} make one whole. ${why}`], [n + 1, why], [n - 1, why], [n + per, why], [1, why]], `${n}. ${why}`, { shuffle: true });
}
/** "Kai says the shaded part is a third of the shape. Is Kai right?" */
function saysPart13(rnd: Rnd, level: Level): Question {
  const n = pick(rnd, [3, 4]), N = pick(rnd, NAMES), kind = pick(rnd, ["yes", "uneq", "other", "other"]), m = kind === "other" ? pick(rnd, [2, 3, 4].filter((x) => x !== n)) : n;
  const s = sh13(cut13(rnd, m, kind !== "uneq"), [int(rnd, 0, m - 1)]), r = kind === "yes" ? "Yes" : kind === "uneq" ? "No, unequal" : `No, ${aPart13(m)}`, why = kind === "uneq" ? `Its ${m} parts are not the same size.` : `It has ${m} equal parts, 1 shaded: ${aPart13(m)}.`;
  const cands = ["Yes", "No, unequal", ...[2, 3, 4].filter((x) => x !== n).map((x) => `No, ${aPart13(x)}`)].filter((o) => o !== r);
  return textQ(level, `${N} says the shaded part is ${aPart13(n)} of the shape. Is ${N} right?`, r, shuffled(rnd, cands).map((o) => [o, `Count the parts and compare their sizes. ${why}`]), `${r}. ${why}`, { pic: shareP13(s) });
}
/** Names: "Ana and Kai", "Ana, Kai and Mei". */
const list13 = (l: string[]) => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} and ${l[l.length - 1]}`);
const FOODS13 = ["pizza", "pie", "cake", "sandwich", "pancake"];
/** "Ana, Kai and Mei share a pie equally. What part of the pie does each child get?" */
function eachGets13(rnd: Rnd, level: Level): Question {
  const n = pick(rnd, [3, 4]), who = shuffled(rnd, NAMES).slice(0, n), t = pick(rnd, FOODS13), r = aPart13(n), why = `${n} children share it equally: ${n} equal parts, ${SG13[n][1]}.`;
  return textQ(level, `${list13(who)} share a ${t} equally. What part of the ${t} does each child get?`, r, [...[2, 3, 4].filter((x) => x !== n).map((x) => [aPart13(x), `Count the children: ${n}. ${why}`]), ["the whole", `The ${t} is shared: each child gets one part. ${why}`]], `${r}. ${why}`);
}
/** "A cake is cut into fourths. Lea eats one fourth. What part of the cake is left?" */
function left13(rnd: Rnd, level: Level): Question {
  const [n, k] = pick(rnd, [[3, 1], [3, 2], [4, 3]] as [number, number][]), t = pick(rnd, FOODS13), N = pick(rnd, NAMES), r = fr13(n - k, n), why = `${n} ${SG13[n][1]}, ${k} eaten: ${n - k} left, ${r}.`;
  const cands = [fr13(k, n), "the whole", fr13(n - k, n === 3 ? 4 : 3), "nothing"].filter((o, i, l) => o !== r && l.indexOf(o) === i);
  return textQ(level, `A ${t} is cut into ${SG13[n][1]}. ${N} eats ${fr13(k, n)}. What part of the ${t} is left?`, r, cands.map((o) => [o, o === fr13(k, n) ? `That is the part eaten. ${why}` : why]), `${r}. ${why}`);
}
/** "Tao shares a pizza equally with 2 friends. What part does each one get?" (count yourself). */
function withMe13(rnd: Rnd, level: Level): Question {
  const k = int(rnd, 1, 3), n = k + 1, N = pick(rnd, NAMES), t = pick(rnd, FOODS13), r = aPart13(n), why = `${N} and ${k} ${k === 1 ? "friend" : "friends"} are ${n} people: ${n} equal parts.`;
  return textQ(level, `${N} shares a ${t} equally with ${k} ${k === 1 ? "friend" : "friends"}. What part does each one get?`, r, [...[2, 3, 4].filter((x) => x !== n).map((x) => [aPart13(x), x === k ? `Count ${N} too. ${why}` : why]), ["the whole", `Each one gets one part. ${why}`]], `${r}. ${why}`);
}
/** "Mei cuts a pie into thirds and eats 1 third. Which picture shows what is left?" */
function storyPic13(rnd: Rnd, level: Level): Question {
  const n = pick(rnd, [3, 4]), k = int(rnd, 1, n - 2), N = pick(rnd, NAMES), [t, form] = pick(rnd, [["pizza", "circle"], ["pie", "circle"], ["cake", "rect"], ["pancake", "circle"]] as [string, "circle" | "rect"][]);
  const gone = (s: Share, j: number): Share => ({ ...s, gone: shuffled(rnd, Array.from({ length: s.parts.length }, (_, i) => i)).slice(0, j) } as Share);
  const right = gone(cut13(rnd, n, true, [form]), k);
  return pickShare13(rnd, level, `${N} cuts a ${t} into ${SG13[n][1]} and eats ${fr13(k, n)}. Which picture shows what is left?`, right, `${n} equal parts, ${k} eaten: ${fr13(n - k, n)} left.`, [[gone(cut13(rnd, n, true, [form]), k + 1), `${k + 1} parts are eaten there, not ${k}.`], [gone(cut13(rnd, n, false, [form]), k), `Its parts are not the same size: they are not ${SG13[n][1]}.`], [gone(cut13(rnd, n === 3 ? 4 : 3, true, [form]), k), `It is cut into ${SG13[n === 3 ? 4 : 3][1]}, not ${SG13[n][1]}.`]]);
}
/** "Ana has 2 cakes, each cut into thirds. Ana gives away 4 thirds. How many thirds are left?" */
function twoWholes13(rnd: Rnd, level: Level): Question {
  const n = pick(rnd, [3, 4]), w = int(rnd, 2, 3), all = n * w, g = int(rnd, n, all - 2), r = all - g, N = pick(rnd, NAMES), t = pick(rnd, ["cakes", "pizzas", "pies"]), why = `${w} ${t} of ${n} ${SG13[n][1]}: ${all} ${SG13[n][1]}. ${all} take away ${g} is ${r}.`;
  return numQ(level, `${N} has ${w} ${t}, each cut into ${SG13[n][1]}. ${N} gives away ${g} ${SG13[n][1]}. How many ${SG13[n][1]} are left?`, r, [[all, `${all} is all of them before any are given away. ${why}`], [r + n, `Take away only the ${g} given away. ${why}`], [r + 1, why], [r - 1, why], [g, `${g} are given away. ${why}`]], `${r}. ${why}`, { shuffle: true });
}
/** "One third of a garden is 5 squares. How many squares is the whole garden?" */
function wholeFrom13(rnd: Rnd, level: Level): Question {
  const n = pick(rnd, [2, 3, 4]), m = int(rnd, 3, 7), t = n * m, [q] = pick(rnd, [[`One ${SG13[n][0]} of a garden is ${m} squares. How many squares is the whole garden?`], [`Each ${SG13[n][0]} of a pizza has ${m} olives. How many olives are on the whole pizza?`], [`${cap(aPart13(n))} of a cake has ${m} berries on it, and every part has the same. How many berries are on the whole cake?`]] as [string][]);
  const why = `The whole is ${n} ${SG13[n][1]}, ${m} in each: ${Array.from({ length: n }, (_, i) => m * (i + 1)).join(", ")}.`;
  return numQ(level, q, t, [[n + m, `Do not add ${n} and ${m}. ${why}`], [m, `${m} is one part. ${why}`], [t - m, `One part was missed. ${why}`], [t + m, why]], `${t}. ${why}`, { shuffle: true });
}

const T13 = {
  // 13-1
  namePoly: (rnd: Rnd): Question[] => [name13(rnd, "easy", [3, 4]), isQuad13(rnd, "easy"), name13(rnd, "medium", [5, 6]), notPoly13(rnd, "medium"), says13(rnd, "hard"), cntQuad13(rnd, "hard")],
  countSV: (rnd: Rnd): Question[] => [angles13(rnd, "easy", [4, 5]), svWords13(rnd, "easy", [3, 4, 5, 6]), sumV13(rnd, "medium"), sva13(rnd, "medium"), strawsFor13(rnd, "hard", [5, 6]), strawsHow13(rnd, "hard")],
  // 13-2
  classify: (rnd: Rnd): Question[] => [groupName13(rnd, "easy"), belongs13(rnd, "easy"), oddOut13(rnd, "medium"), allAre13(rnd, "medium"), moreThan13(rnd, "hard"), twoAttr13(rnd, "hard", [4, 5, 6])],
  compareSV: (rnd: Rnd): Question[] => [moreN13(rnd, "easy"), sameV13(rnd, "easy"), cmpAB13(rnd, "medium"), fewerName13(rnd, "medium"), pairSum13(rnd, "hard"), mostFewest13(rnd, "hard")],
  sort2D: (rnd: Rnd): Question[] => [sameGroup13(rnd, "easy"), groupCnt13(rnd, "easy"), mostGroup13(rnd, "medium"), rowRule13(rnd, "medium"), venn13(rnd, "hard", "L"), venn13(rnd, "hard", "R")],
  squareCorners: (rnd: Rnd): Question[] => [notSq13(rnd, "easy"), rectSq13(rnd, "easy"), sqMore13(rnd, "medium"), meiWrong13(rnd, "medium"), sqAll13(rnd, "hard"), angSplit13(rnd, "hard")],
  // 13-3
  draw: (rnd: Rnd): Question[] => [moreSides13(rnd, "easy", [4, 5]), moreAngle13(rnd, "easy"), lines13(rnd, "medium"), twoAttr13(rnd, "medium", [4], "draw"), close13(rnd, "hard"), twoAttr13(rnd, "hard", [5, 6], "draw")],
  equalSides: (rnd: Rnd): Question[] => [cntLen13(rnd, "easy", true), eqPick13(rnd, "easy"), eqSum13(rnd, "medium", [3, 4, 5, 6], [2, 5]), cntLen13(rnd, "medium", false), oneSide13(rnd, "hard"), pick(rnd, [twoEq13, rectAround13])(rnd, "hard")],
  // 13-4
  cubes: (rnd: Rnd): Question[] => [cubeFace13(rnd, "easy"), cubeOnly13(rnd, "easy"), isCube13(rnd, "medium"), needCube13(rnd, "medium", 2), cube27_13(rnd, "hard"), needCube13(rnd, "hard", 3)],
  name3D: (rnd: Rnd): Question[] => [riddle13(rnd, "easy"), namePic13(rnd, "easy"), riddle13(rnd, "medium"), twoSolids13(rnd, "medium"), relSolid13(rnd, "hard"), relSolid13(rnd, "hard")],
  countVEF: (rnd: Rnd): Question[] => [meet13(rnd, "easy"), cmpSolid13(rnd, "easy"), vefAll13(rnd, "medium"), kTimes13(rnd, "medium", ["cube", "box", "pyramid"]), mixSum13(rnd, "hard"), diffAll13(rnd, "hard")],
  faces3D: (rnd: Rnd): Question[] => [faceOfPic13(rnd, "easy"), faceCnt13(rnd, "easy"), traceMix13(rnd, "medium"), bottoms13(rnd, "medium"), triVsSq13(rnd, "hard"), tracedCount13(rnd, "hard")],
  // 13-5
  tile: (rnd: Rnd): Question[] => [tileNeed13(rnd, "easy"), rowsOf13(rnd, "easy"), tileRight13(rnd, "medium"), rowColQ13(rnd, "medium", [3, 4], [2, 3]), rowColQ13(rnd, "hard", [5, 6], [3, 5]), twoRect13(rnd, "hard")],
  countSq: (rnd: Rnd): Question[] => [cntSq13(rnd, "easy", [3, 4], [2, 3]), addRC13(rnd, "easy", [3, 5], [2, 3], "row"), cntSq13(rnd, "medium", [5, 6], [3, 4]), addRC13(rnd, "medium", [3, 5], [2, 4], "column"), eachRow13(rnd, "hard"), twoRect13(rnd, "hard")],
  // 13-6
  identifyHTF: (rnd: Rnd): Question[] => [eqParts13(rnd, "easy"), pickN13(rnd, "easy", 3, false), howShaded13(rnd, "medium"), toWhole13(rnd, "medium"), biggest13(rnd, "hard"), pickN13(rnd, "hard", 4, true)],
  makeHTF: (rnd: Rnd): Question[] => [cutsStrips13(rnd, "easy"), pickN13(rnd, "easy", 3, false), again13(rnd, "medium"), wrongCut13(rnd, "medium"), sqParts13(rnd, "hard", "each"), sqParts13(rnd, "hard", "whole")],
  // 13-7
  differentWays: (rnd: Rnd): Question[] => [notThirds13(rnd, "easy"), sameSize13(rnd, "easy"), cntThirds13(rnd, "medium"), howShaded13(rnd, "medium", true), pickShaded13(rnd, "hard", true), twoThirds13(rnd, "hard")],
  identifyOne: (rnd: Rnd): Question[] => [oneShaded13(rnd, "easy"), pickShaded13(rnd, "easy", false), notShaded13(rnd, "medium"), whoMore13(rnd, "medium"), howManyParts13(rnd, "hard", true), saysPart13(rnd, "hard")],
  // 13-8
  stories: (rnd: Rnd): Question[] => [eachGets13(rnd, "easy"), left13(rnd, "easy"), withMe13(rnd, "medium"), storyPic13(rnd, "medium"), twoWholes13(rnd, "hard"), wholeFrom13(rnd, "hard")],
};

// ---- introductions (examples past every question: numbers above 20, so they never answer one) ----
const ORDER: IntroPart = { heading: "Any order", text: "Numbers can be added in any order: the sum stays the same. With three or four numbers, add two that are easy first, like two that make 10 or a double, then add the rest." };
const FACT10: IntroPart = { heading: "Facts to 10", text: "Know the pairs that make each number to 10 by heart. A fact helps with bigger numbers: if two ones make a sum, a ten and the same ones make that sum and ten more." };
const MODEL: IntroPart = { heading: "Models and equations", text: "A model shows parts: rows of things, colours in a cube train, or jumps on a number line. An equation for it adds every part, and = says both sides are the same. The total can be written first or last." };
const RELATED: IntroPart = { heading: "Facts that help", text: "Change one number and the sum changes the same way: 1 more gives a sum 1 more, 2 less gives a sum 2 less. Give 1 from one number to the other and the sum stays the same." };
const TRUE: IntroPart = { heading: "True or not?", text: "Work out each side of = from left to right. The equation is true only if both sides make the same number. With four numbers, add two at a time." };
const JUMPS: IntroPart = { heading: "Open number lines", text: "An open number line shows only the stops. Jump to 10 first, then jump the rest. The jumps together are the number you add or take away; the last stop is the answer." };
const DOUBLES: IntroPart = { heading: "Doubles", text: "A double adds a number to itself. Doubles are even numbers: an odd number is never a double. When each number grows by 1, a double grows by 2." };
const NEAR: IntroPart = { heading: "Near doubles", text: "Use a double you know. A number 1 more than the double's number adds 1; 1 less takes 1 away; 2 more adds 2. If one number is 1 less and the other 1 more, the sum does not change." };
const FRAMES: IntroPart = { heading: "Two ten frames", text: "Two full ten frames hold 20. Fill the top frame first: move counters up from the bottom frame. Then 10 and what is left below is the total. Count the empty boxes to find how many more fill both." };
const TEN: IntroPart = { heading: "Make 10 to add", text: "Break one number so the other one becomes 10. You can make 10 with either number. The two pieces of the broken number must add up to it." };
const MIX20: IntroPart = { heading: "Adding to 20", text: "Use the strategy that fits: make 10, a double or a near double. To compare sums, work each one out. More than 15 and less than 17 means 16." };
const WAYS: IntroPart = { heading: "Ways to make a number", text: "List the ways in order: the first number goes up by 1 and the second down by 1, so the sum stays the same. From 0 + a number to the number + 0, there is one way more than the number." };
const COUNTON: IntroPart = { heading: "Count on to subtract", text: "To take away, you can count on from the smaller number to the bigger one: jump to 10, then to the number. The jumps together are the difference. Never say the start number as a count." };
const COUNTBACK: IntroPart = { heading: "Count back to subtract", text: "Jump back to 10 first, then jump back the rest. Count back one step at a time and never say the start number as a count. Two jumps back in a row take away both numbers." };
const FAMILY: IntroPart = { heading: "Fact families", text: "Two parts and their whole make a fact family: two additions and two subtractions. The whole is the greatest number. A double has only two facts, because its two parts are the same." };
const SUBREL: IntroPart = { heading: "Facts that help to subtract", text: "If both numbers go up or down by the same amount, the difference stays the same. Taking away 1 more leaves 1 less. To check a subtraction, add what is left and what was taken." };
const SUBEQ: IntroPart = { heading: "Subtraction equations", text: "Work from left to right. A blank at the start is found by adding back what was taken away. When a side has three numbers, work it out first; then find the number that makes both sides the same." };
const USETEN: IntroPart = { heading: "Use 10 to subtract", text: "Take away the ones to get to 10, then take away the rest. Or take the whole number away from the 10 and add the ones that were not used." };
const STORY: IntroPart = { heading: "Story problems", text: "Read the story and find what is known and what is asked. Joining or more than: add. Taking away, what is left or how many fewer: subtract. Write an equation with a blank for the unknown; a story with two steps needs two operations." };
const COMPARE: IntroPart = { heading: "Comparing", text: "\"5 fewer than\" means the other has 5 more. Do not add just because you see the word more: ask who has more, then add to the smaller or take from the bigger." };
const BARS: IntroPart = { heading: "Bar diagrams", text: "The whole is the long bar on top; the parts are under it. Two bars compare: the dashed piece is how many more. The red question mark is what the story asks." };
const ARGUE: IntroPart = { heading: "Is it right?", text: "To decide, work out each side or each way. Say why: give the numbers each one makes. An equation fits a picture when it is true and uses the picture's numbers." };

const T1I = {
  anyOrder: [ORDER, ex("21 + 6 + 9 = 21 + 9 + 6: 21 + 9 = 30, and 30 + 6 = **36**.")],
  add10: [FACT10, { heading: "Pairs and clues", text: "To find two numbers in a list that make a sum, try each pair. If one number is some more than the other, take that amount off the sum and share the rest equally." }, ex("22 + 5: the ones make 7, and with the 20 that is **27**.")],
  models10: [MODEL, ex("A train of 21 red, 3 blue and 2 yellow cubes: 21 + 3 + 2 = **26**.")],
  relatedAdd: [RELATED, ORDER, ex("21 + 5 = 26, so 21 + 6 = **27** and 22 + 4 = **26**.")],
  pics10: [MODEL, { heading: "Pictures that change", text: "When more things come, add them as one more part. An equation that is true but uses other numbers does not match the picture." }, ex("Rows of 21 stars and 3 hearts, then 2 more come: 21 + 3 + 2 = **26**.")],
  trueAdd20: [TRUE, ex("21 + 3 + 4 = 28 is true; 21 + 3 + 4 = 29 is **not**.")],
  countOn20: [JUMPS, COUNTON, ex("28 + 5: jump +2 to 30, then +3 to **33**.")],
  doubles: [DOUBLES, ex("12 + 12 = 24, so 13 + 13 = **26**. Both numbers the same and 24 in all: **12**.")],
  doublesComplete: [DOUBLES, { heading: "Doubles in equations", text: "Work out the double first. A double is 10 and some more when it is past 10. Two blanks that are the same number: take away what is added, then halve." }, ex("12 + 12 = 20 + **4**.")],
  nearDoubles: [NEAR, ex("Use 12 + 12 = 24 to find 12 + 13: 24 + 1 = **25**.")],
  doublesModels: [DOUBLES, FRAMES, ex("Frames with 21 and 22 show 21 + 21 + **1**.")],
  framesAdd: [FRAMES, ex("29 + 5 on frames of ten: 29 + 1 + 4 = **34**.")],
  makeTen: [TEN, ex("29 + 6: 29 + 1 + 5 = 30 + 5 = **35**. Or 26 + 4 + 5, making 30 with the 26.")],
  add20: [MIX20, { heading: "Many numbers", text: "With four numbers or with + and − together, work two at a time from left to right." }, ex("21 + 8 is more than 28 and less than 30: **29**.")],
  ways10: [WAYS, ex("Ways to make 21: 0 + 21, 1 + 20, 2 + 19 … that is **22** ways.")],
  ways20: [WAYS, { heading: "One-digit numbers", text: "With two one-digit numbers, the first number of a sum past 10 starts at the sum minus 9 and goes to 9. Ways can use three numbers or + and − too." }, ex("Ways to make 24 with + and −: 21 + 3, 30 − 6, 20 + 2 + **2**.")],
  complete20: [{ heading: "Both sides", text: "Work out the side with no blank. Then find the number that makes the other side the same. Add the numbers you know first." }, ex("21 + ___ = 20 + 3 + 4: the right side is 27, so **6**.")],
  subCountOn: [COUNTON, ex("From 26 to 30 is 4 and from 30 to 33 is 3: 33 − 26 = **7**.")],
  subCountBack: [COUNTBACK, JUMPS, ex("33 − 5: jump back 3 to 30, then 2 more to **28**.")],
  addLines: [JUMPS, { heading: "More jumps", text: "Each jump is one number added. Read the start, then every jump; the stops show where each jump lands." }, ex("Start at 21, jump +3, +5: 21 + 3 + 5 = **29**.")],
  subLines: [JUMPS, COUNTBACK, { heading: "Counting on", text: "Jumps forward from the smaller number to the bigger one also solve a subtraction: the jumps together are the difference." }, ex("Start at 33, jump back 3, then 4: 33 − 3 − 4 = **26**.")],
  relateAS: [FAMILY, SUBREL, ex("The family of 21, 5 and 26: 26 − 5 = 21, checked by 21 + 5 = **26**.")],
  completeSub: [SUBEQ, ex("___ − 21 − 3 = 24: add back both, 24 + 21 + 3 = **48**.")],
  relatedSub: [SUBREL, ex("26 − 4 = 22, so 27 − 5 = **22** and 26 − 5 = **21**.")],
  families: [FAMILY, ex("A family has 21 and 26, and 26 is the greatest: the third number is **5**.")],
  trueSub: [TRUE, ex("29 − 4 − 3 = 22 is true; 29 − 4 − 3 = 23 is **not**.")],
  framesSub: [{ heading: "Ten frames", text: "A teen number fills the top frame and part of the bottom one. Take away the bottom counters first to get to 10, then take the rest from the full frame. Put back means add." }, USETEN, ex("26 − 8: 26 − 6 − 2 = **18**.")],
  sub1digit: [USETEN, { heading: "Comparing and reasoning", text: "Work out each difference to compare. A missing start is found by adding back. More than 6 and less than 8 means 7." }, ex("A number minus 4 is 22: 22 + 4 = **26**.")],
  tenSub: [USETEN, ex("23 − 8: 23 − 3 − 5 = **15**. Or take the 8 from 20 and add the 3 ones: **15**.")],
  mixed: [{ heading: "Adding and subtracting", text: "Work from left to right. Add when it says + or more; take away when it says − or less. To compare, work out each one." }, ex("21 + 5 − 3 = **23**. 4 more than 30 − 6 is **28**.")],
  trueMix: [TRUE, { heading: "Signs", text: "Try the signs in order and check both sides each time: only one way is true." }, ex("26 − 4 = 20 + 2 uses the right signs: **22** = **22**.")],
  balance: [{ heading: "Balance", text: "An equation is like a balance: both sides must be the same. Work out the side you can, then find the missing number on the other side." }, ex("21 + 5 = ___ + 20 + 2: the left is 26, so **4**.")],
  addWords: [STORY, COMPARE, ex("Kai has 21 shells. Lea has 4 fewer than Kai: 21 − 4 = ___ gives **17**.")],
  subWords: [STORY, COMPARE, ex("23 were in a jar; some were taken and 21 are left: 23 − ___ = 21, so **2**.")],
  solveWords: [STORY, COMPARE, ex("Kai has 21, gets 5, gives 3 away: 21 + 5 − 3 = **23**.")],
  modelWords: [BARS, STORY, ex("Parts 21 and ? make 26: ? is **5**.")],
  matchWords: [STORY, { heading: "Matching", text: "Put the numbers of the story in the order the story happens. The blank stands for what is asked. Check: put your answer in the blank; the equation must be true." }, ex("Kai had 25, gave some away and has 21: 25 − ___ = 21 matches; it is **4**.")],
  waysMix: [WAYS, ARGUE, ex("26 can be 21 + 5, 30 − 4 or 20 + 8 − 2: all make **26**.")],
  pics20: [MODEL, ARGUE, ex("Rows of 21 and 3 stars: 21 + 3 = 24 fits, and so does **3 + 21 = 24**.")],
  pics18: [{ heading: "Subtraction pictures", text: "Crossed out things are taken away. All of them minus those crossed out is what is left; all minus what is left is what was crossed out. Two kinds of things give two subtractions from the whole." }, ARGUE, ex("25 things, 4 crossed out: 25 − 4 = 21 and 25 − 21 = **4**.")],
};

// ---- Topic 2 introductions (examples past every question: numbers above the questions', or other numbers) ----
const EVENODD: IntroPart = { heading: "Even and odd", text: "Put the things in pairs. If none is left over, the number is even: it is a double, like 6 and 6. If 1 is left over, it is odd: a double and 1 more." };
const TURNS: IntroPart = { heading: "Even and odd numbers", text: "Even numbers: 0, 2, 4, 6, 8, 10, 12 and so on. Odd numbers are the ones between them. Even and odd numbers take turns, so even numbers are 2 apart, and odd numbers too." };
const CLUES: IntroPart = { heading: "Clues", text: "Check every clue. Between two numbers leaves out those two numbers. Greater than and less than leave out the number itself." };
const ONES: IntroPart = { heading: "The ones digit", text: "Only the ones digit tells. 0, 2, 4, 6 or 8 means even; 1, 3, 5, 7 or 9 means odd. The tens digit never tells: 30 is even and 31 is odd." };
const EQUAL: IntroPart = { heading: "Two equal numbers", text: "An even number is the sum of two equal numbers. An odd number is two equal numbers and 1 more. Two equal rows hold an even number." };
const SUMS: IntroPart = { heading: "Even and odd sums", text: "Even and even make even. Odd and odd make even too: the two left over make a pair. Even and odd make odd. Three odd numbers make odd: one is left over again." };
const JUMP2: IntroPart = { heading: "Jumps of 2", text: "Jumps of 2, forward or back, from an even number land on even numbers; from an odd number, on odd numbers. Each jump is 2: count the jumps, not the numbers you land on." };
const NEXT: IntroPart = { heading: "Before and after", text: "After an even number, the next even number is 2 more and the next odd number 1 more; after an odd number, the next odd number is 2 more. Then keep counting by 2s. Going back works the same way." };
const ARRAY: IntroPart = { heading: "Arrays", text: "An array has rows going across and columns going down. Each row has the same number. Add that number once for each row to find the total; never add the rows to the number in a row." };
const BOTHWAYS: IntroPart = { heading: "Rows and columns", text: "Add the rows: one number for each row. Add the columns: one number for each column, as many as there are things in a row. Both ways give the same total." };
const HIDDEN: IntroPart = { heading: "Hidden and new rows", text: "A row under a card still counts: every row has the same number. A new row adds one more of that number, not 1." };
const ASTORY: IntroPart = { heading: "Arrays in stories", text: "Find how many rows and how many in each row; add that number once for each row. Then add what comes or take away what goes. To compare, find each total first: more rows is not always more." };

const T2I = {
  shapesPar: [EVENODD, { heading: "Two kinds", text: "Count each kind on its own and think of its pairs. For all the shapes, add the two numbers first." }, ex("24 shells: 12 pairs, none left over: 24 = **12 + 12**, even. 25 shells: 25 = **12 + 12 + 1**, odd.")],
  numbersPar: [TURNS, CLUES, ex("Between 21 and 26 the even numbers are 22 and 24: there are **2**. 23 = 11 + 11 + 1, so 23 is **odd**.")],
  sumsPar: [EQUAL, SUMS, ex("22 = 11 + 11 is **even**. 23 = 11 + 11 + 1 is **odd**. 21 + 23 = 44 is even.")],
  linePar: [JUMP2, TURNS, ex("Jumps of 2 from 31: 33, 35, 37, all **odd**. From 31 to 37 is **3** jumps.")],
  par100: [ONES, CLUES, ex("158 ends in 8: **even**. The greatest odd number with 12 tens is **129**.")],
  select100: [ONES, { heading: "Pick them all", text: "Check the numbers one by one: only the ones digit says even or odd. Count only the numbers that fit, and pick every one of them." }, ex("In 112, 135 and 146 the even ones are **112** and **146**.")],
  beforeAfter: [NEXT, TURNS, ex("The second odd number after 130 is **133**: 131, 133. The even numbers just before and after 141 are **140** and **142**.")],
  arrAdd10: [ARRAY, HIDDEN, ex("3 rows of 7 stars: 7 + 7 + 7 = **21**. With one more row under a card: **28**.")],
  arrSent10: [ARRAY, HIDDEN, { heading: "Addition sentences", text: "Add the number in a row once for each row, then = and the total. The total can be written first too." }, ex("3 rows of 7: 7 + 7 + 7 = **21**, or 21 = 7 + 7 + 7.")],
  arrTwoWays: [BOTHWAYS, ex("2 rows of 7: the rows give 7 + 7 = **14**; the 7 columns of 2 give 14 too.")],
  arrAdd25: [ARRAY, HIDDEN, ex("4 rows of 7 hearts: 7 + 7 + 7 + 7 = **28**. 3 rows of 9 is 27: fewer, though it has longer rows.")],
  arrStories: [ASTORY, ex("Mei puts 21 chairs in rows of 7: 7, 14, 21 is **3** rows. Then 2 more come: **23**.")],
  arrModel: [ARRAY, BOTHWAYS, ASTORY, ex("3 rows of 7 and 2 more: 7 + 7 + 7 + 2 = **23**.")],
};

// ---- Topic 3 introductions (examples use doubles such as 38 + 38, numbers past the questions' ranges, or below 20, so
// they never answer a question) ----
const CHART100: IntroPart = { heading: "The hundred chart", text: "One box to the right is 1 more, one box to the left is 1 less. One row down is 10 more, one row up is 10 less. With one number shown, count the rows and the boxes from it." };
const COUNT3: IntroPart = { heading: "Tens and ones", text: "Counting on by 10 adds a ten; counting on by 1 adds a one. From 71: 81, 91, 92 is 2 tens and 1 one more, so 71 + 21 = 92. To find the start, count back." };
const PATTERN: IntroPart = { heading: "Patterns", text: "Find what is added from one number to the next (10 more and 1 more adds 11; 10 more and 1 less adds 9), then add it again for the next number." };
const OPEN2: IntroPart = { heading: "Open number lines", text: "Jump the tens first, then the ones: 38 + 38 is +30 to 68, then +8 to 76. Or stop on a ten: +30 to 68, +2 to 70, +6 to 76. All the jumps together are the number added." };
const CHECKJ: IntroPart = { heading: "Check the jumps", text: "The tens jump is the tens of the number added, the ones jumps make its ones. A missing jump or stop: what the other jumps leave." };
const TENS: IntroPart = { heading: "Adding tens", text: "Adding tens changes only the tens: 72 + 20 is 7 tens and 2 tens, 9 tens, and the 2 ones stay: 92. Bags of 10 are tens: 3 bags of 10 are 30." };
const MOVE: IntroPart = { heading: "The same sum", text: "Move a ten from one number to the other and the sum stays the same. In an equation, both sides make the same number: work out the side you can, then find the missing number." };
const NEXTTEN: IntroPart = { heading: "Make the next ten", text: "Break the one-digit number into what makes the next ten, then the rest. 18 + 7: 18 needs 2 to make 20, and 7 is 2 and 5, so 18 + 7 = 20 + 5 = 25." };
const BOTHTO: IntroPart = { heading: "Break apart both", text: "Break both numbers into tens and ones: 38 + 38 is 3 tens and 3 tens, 8 ones and 8 ones: 60 and 16 make 76: the ones made a new ten. Or add the tens first: 38 + 30 = 68, then + 8. Two numbers make 100 when the ones make 10 and the tens make 9 tens." };
const COMP: IntroPart = { heading: "Compensation", text: "To add a number just under a ten, add the ten, then take back what was too much. 47 + 47: add 50 (97), then back 3: 94. On an open number line: a jump ahead, then a jump back." };
const GIVE: IntroPart = { heading: "Give and take", text: "Give some of one number to the other to make a ten: 47 and 47 make as much as 50 and 44. What one number gets, the other gives, so the sum stays the same." };
const WAYS3: IntroPart = { heading: "Ways to make a number", text: "Many additions make the same number. Check each: add the tens, add the ones, make a new ten when the ones make 10 or more. If one number grows, the other must shrink by as much." };
const IO: IntroPart = { heading: "Input and output tables", text: "The rule says what to add: each In number plus the rule is its Out number. A missing In: the Out take away the rule. No rule shown: find it from a full column, then use it." };
const STORY3: IntroPart = { heading: "Two-digit stories", text: "Find what is known and what is asked. Together, more and \"fewer than\" (the other has more) often mean add. Two steps: first find the number you need, then use it." };
const THREE: IntroPart = { heading: "Three numbers", text: "Add three numbers in any order. Look for two that make 10 first: in 6, 4 and 5, the 6 and the 4 make 10, so the sum is 15. A missing part: the whole take away the parts you know. To compare, find each whole first." };
const SENT: IntroPart = { heading: "Addition sentences", text: "A sentence uses the story's or the picture's numbers and the answer: the parts, =, then the whole. Check that it is true: the ones may make a new ten. If someone writes a sum, work it out before you say yes or no." };

const T3I = {
  oneTen: [CHART100, COUNT3, PATTERN],
  lineAdd: [OPEN2, CHECKJ, ex("38 + 38 with a stop on a ten: **+30, +2, +6**.")],
  addTens: [TENS, MOVE, { heading: "Mistakes", text: "Adding 3 ones instead of 3 tens, or one ten too many or too few, gives a wrong sum. Check the tens digit." }],
  breakOne: [NEXTTEN, ex("To add 6 to a number in the 10s by making 20 with 4 first: the number is **16**, the sum **22**.")],
  breakTwo: [BOTHTO, ex("38 + 38: tens 60, ones 16, sum **76**.")],
  compLine: [COMP, ex("47 + 47 on an open number line: **+50, then back 3**.")],
  compAdd: [GIVE, COMP],
  ways: [WAYS3, ex("Tens that make 40: 10 and 30, 20 and 20 (30 and 10 is the same way): **2** ways.")],
  ioTable: [IO, ex("Rule add 47: In 47, Out **94**.")],
  wordAdd: [STORY3, ex("Mia has 38 shells and 38 more come: 38 + 38 = **76**.")],
  wordThree: [THREE, ex("Bags of 6, 4 and 9 shells and bags of 8, 7 and 2: **19** and **17**, so 2 more.")],
  writeSent: [SENT, STORY3, ex("38 and 38 more: 38 + 38 = **76**.")],
  picSent: [SENT, { heading: "Pictures", text: "Rods are tens and cubes are ones; ten cubes make a new rod. Count each part of the picture, then add." }, ex("3 rods and 8 cubes twice: 38 + 38 = **76**.")],
};

// ---- Topic 4 introductions (examples use doubles such as 46 + 46, or numbers past 99, so they never answer a question) ----
const BLOCKS4: IntroPart = { heading: "Rods and cubes", text: "A rod is a ten and a cube is a one. To add with blocks, put the rods together and the cubes together. A one-digit number is cubes only, never rods." };
const NOTRADE4: IntroPart = { heading: "Is there a trade?", text: "Add only the ones first. If they make 9 or fewer, there is no trade: the rods stay as they are. If they make 10 or more, trade 10 cubes for 1 new rod." };
const COUNTUP4: IntroPart = { heading: "What was added?", text: "To find the number that was added, count up from the start to what there is now: the rods, then the cubes. To compare two sums, find each one, then take the smaller from the bigger." };
const NEXTROD4: IntroPart = { heading: "The next rod", text: "After the blocks are put together and traded, count the single cubes. The next rod needs 10 cubes: find what is missing to make 10." };
const TRADE4: IntroPart = { heading: "Trade 10 cubes", text: "9 rods and 12 cubes is not 912: 12 cubes are 1 ten and 2 ones. Trade 10 cubes for 1 rod: 10 rods and 2 cubes. Always trade before you write the number." };
const COLUMN4: IntroPart = { heading: "Column addition", text: "Write the numbers one under another, ones under ones and tens under tens. Add the ones first. If they make 10 or more, write the ones digit under the ones and the new tens over the tens. Then add the tens and the new tens." };
const PARTIAL4: IntroPart = { heading: "Partial sums", text: "Add the tens: 46 + 46 has 40 and 40, which make 80. Add the ones: 6 and 6 make 12. Then add the two partial sums: 80 and 12 make 92." };
const DIGITS4: IntroPart = { heading: "Digits", text: "The tens digit is on the left, the ones digit on the right. When the ones make a new ten, the tens digit of the sum is one more. A missing digit: try the digit that makes the ones right, then check the tens." };
const MIST4: IntroPart = { heading: "Mistakes to check", text: "Forgetting the new ten makes a sum 10 too small; adding it twice makes it 10 too big. Writing all the ones under the ones gives a number far too big." };
const HEAD4: IntroPart = { heading: "In your head", text: "Break apart the second number into tens and ones: add the tens, then the ones. 46 + 46 is 46 and 40, which make 86, then 6 more: 92. Check each step." };
const TO1004: IntroPart = { heading: "Make 100", text: "Two numbers make 100 when their ones make 10 and their tens make 9 tens: the new ten makes 10 tens. Each digit made up to 10 gives 110, one ten too many." };
const COMPLETE4: IntroPart = { heading: "Complete the sentence", text: "Work out the side with no blank. Then find what makes the other side the same: count up, or take away what you know. Two blanks that are the same number: take away the rest, then halve." };
const THREE4: IntroPart = { heading: "Three or four numbers", text: "Add them in any order. Look for ones that make 10 and add those numbers first. In a column, the ones of three or four numbers can make 20 or more: then 2 new tens go over the tens, not 1." };
const WORD4: IntroPart = { heading: "Stories with many numbers", text: "Find every number the story gives and what it asks. In all means add them all. A missing part: the whole take away the others. Two steps: find the first answer, then use it. To compare, find each whole first." };
const SENT4: IntroPart = { heading: "Addition sentences", text: "Write the parts with + between them, then =, then the whole. A story where some are taken can still have an addition sentence: what is left and what was taken make what there was. Check that it is true." };
const MODEL4: IntroPart = { heading: "Bar diagrams", text: "The whole is the long bar on top; the parts are under it. To compare, the longer bar is the one who has more. The red question mark is what the story asks." };
const SITU4: IntroPart = { heading: "Addition situations", text: "Add when things are put together or more come, when you look for how many there were before some were taken, and when someone has some fewer than another: the other has more. An equation has a blank for what is asked." };
const CMP4: IntroPart = { heading: "Compare and balance", text: "Same sum: when one number gets some more and the other gets the same number fewer, the sum does not change. When both sides of = have numbers, work out the side you can; the blank makes the other side the same." };

const T4I = {
  modOne: [BLOCKS4, NOTRADE4, COUNTUP4, NEXTROD4],
  modTwo: [BLOCKS4, NOTRADE4, COUNTUP4, NEXTROD4],
  modOneR: [BLOCKS4, NOTRADE4, TRADE4, COUNTUP4],
  modTwoR: [NOTRADE4, TRADE4, COUNTUP4, NEXTROD4],
  pvNo: [COLUMN4, PARTIAL4, DIGITS4],
  addNo: [HEAD4, COLUMN4, DIGITS4, CMP4],
  pvR: [COLUMN4, PARTIAL4, DIGITS4, MIST4],
  addR: [HEAD4, COLUMN4, PARTIAL4, TO1004],
  add100: [HEAD4, TO1004, PARTIAL4, DIGITS4],
  complete: [COMPLETE4, ex("46 + ___ = 92: count up from 46 to 92, **46**.")],
  three: [THREE4, COLUMN4, PARTIAL4],
  four: [THREE4, COLUMN4, PARTIAL4, COMPLETE4],
  word3: [WORD4, ex("Bags of 46, 46 and 7: 46 + 46 = 92, and 7 more is **99**.")],
  word4: [WORD4, ex("Four days of 25 pages: two days make 50, and two more days make 50 again: **100** pages.")],
  sent: [SENT4, ex("46 kept and 46 taken: 46 + 46 = **92** were there.")],
  model: [MODEL4, SITU4],
  situ: [SITU4, WORD4, ex("46 left after 46 were taken: there were 46 + 46 = **92**.")],
};

// ---- Topic 5 introductions (examples start at 100 or above, so they never answer a question) ----
const CHART5: IntroPart = { heading: "Back on the hundred chart", text: "One box to the left is 1 less; one row up is 10 less. From a number to a box higher up, count the rows (tens) and the boxes to the left (ones): together they are what is taken away. A box to the right gives 1 back." };
const BACK5: IntroPart = { heading: "Count back", text: "Back by 10 three times and by 1 twice takes away 3 tens and 2 ones, 32: 100, 90, 80, 70, 69, 68. 10 less changes the tens digit, 1 less the ones digit. A blank at the start: add back all that was taken." };
const PATB5: IntroPart = { heading: "Patterns that go down", text: "Find what is taken from one number to the next, then keep taking it. 10 less and 1 less takes 11 each time; 10 less and 1 more takes 9. 1 more and 10 more go up, not down." };
const OPENB5: IntroPart = { heading: "Back on an open number line", text: "Start at the first number and jump back: the tens, then the ones. Or stop on a ten on the way: back the tens, back to the ten, then the rest. All the jumps together are the number taken away; the last stop is the answer." };
const CHECKB5: IntroPart = { heading: "Missing stops and jumps", text: "A missing stop: from the stop before it, make the jump. A missing jump: the number taken away, less the other jumps. A wrong jump: the jumps must be the tens and the ones of the number taken away." };
const TENSB5: IntroPart = { heading: "Take away tens", text: "Taking away tens changes only the tens digit; the ones stay. 110 take away 40 is 70 in one jump. When both numbers get 10 more or 10 less, the difference stays the same. \"Fewer than\" twice: take away one, then the other." };
const UPB5: IntroPart = { heading: "Count on to subtract", text: "To subtract, start at the smaller number and count on to the bigger one: to the next ten first, then the tens, then the ones. From 64 to 100: 6 to 70, then 30: 36. The jumps together are the difference, and how many more are needed." };
const RELB5: IntroPart = { heading: "Addition checks subtraction", text: "What is left and what was taken make what there was: 36 and 64 make 100, so 100 take away 36 leaves 64. Two parts and their whole make a fact family: two additions and two subtractions. The difference of the two parts does not belong." };
const BRKB5: IntroPart = { heading: "Break apart to get to a ten", text: "To take away a one-digit number, take away the ones first to get to a ten, then the rest. 103 take away 8: 3 to get to 100, then 5 more: 95. The parts are taken away in that order, and they make the number." };
const COMPB5: IntroPart = { heading: "Compensation", text: "To take away a number just under a ten, take away the ten, then add back the extra. 100 take away 29: back 30 to 70, then ahead 1 to 71. On an open number line: a jump back, then a jump ahead, never two jumps back." };
const SAMEB5: IntroPart = { heading: "Same difference", text: "Add the same number to both numbers and the difference stays the same: 100 take away 29 is like 101 take away 30, both 71. Add only to the number taken away, and the answer changes." };
const WAYSB5: IntroPart = { heading: "Ways with subtraction", text: "Many subtractions make one number: 100 take away 30, 99 take away 29 and 98 take away 28 all make 70. When both numbers go down by the same, the difference stays. Check each way with addition. With three numbers, take away one, then the next." };
const IOB5: IntroPart = { heading: "Subtraction tables", text: "The rule says what to take away: each In number take away the rule is its Out number. A missing In: the Out plus the rule. No rule shown: an In and its Out show it. Outs smaller than the Ins mean subtract." };
const STORYB5: IntroPart = { heading: "Subtraction stories", text: "Taken away, given away, fell, what is left or how many fewer: subtract. \"Has 12 more than\" says the other has 12 fewer: take away. Two steps: take away the first, then do the second; putting back adds. Break a ten when the ones are too few." };
const SENTB5: IntroPart = { heading: "Subtraction sentences", text: "Write what there was, take away, then = and what is left. If the start is unknown, the start is the answer, written first. Use the story's numbers and the answer, and check that it is true. An addition is not a subtraction sentence." };
const PICB5: IntroPart = { heading: "Pictures for subtraction", text: "Rods are tens and cubes are ones; crossed-out blocks are taken away. On an open number line the jumps back are taken away. A bar diagram shows the whole on top; two bars compare. A sentence fits when it is true and uses the picture's numbers." };

const T5I = {
  oneTen: [CHART5, BACK5, PATB5],
  lineSub: [OPENB5, CHECKB5, ex("112 take away 27, stopping on a ten: back 20 to 92, back 2 to 90, back 5 to **85**.")],
  subTens: [TENSB5, ex("110 take away 30, then 20 more: 80, then **60**.")],
  countOn: [UPB5, ex("From 64 to 100: **+6, +30**.")],
  relate: [RELB5, ex("100 take away 36 is 64; check: 64 and 36 make **100**.")],
  breakOne: [BRKB5, ex("103 take away 8 by getting to a ten: **3, then 5**.")],
  compLine: [COMPB5, ex("100 take away 29 on an open number line: **back 30, ahead 1**.")],
  compSub: [COMPB5, SAMEB5],
  waysSub: [WAYSB5, ex("Tens up to 90 that leave 70: 80 take away 10, 90 take away 20: **2** ways.")],
  ioSub: [IOB5, ex("Rule subtract 37: In 100, Out **63**.")],
  wordSub: [STORYB5, ex("100 shells, 30 given away and then 25: 70, then **45**.")],
  writeSub: [SENTB5, STORYB5],
  picSub: [PICB5, SENTB5],
};

// ---- Topic 6 introductions (examples start at 100 or above, so they never answer a question) ----
const BLK6: IntroPart = { heading: "Taking away with blocks", text: "Rods are tens and cubes are ones. To take away ones, cross out single cubes; to take away tens, cross out rods. Then count what is left: the rods by tens, then the cubes. 10 rods and 8 cubes take away 3 rods and 5 cubes leaves 7 rods and 3 cubes." };
const ENOUGH6: IntroPart = { heading: "Enough single cubes?", text: "If there are enough single cubes, no rod is broken: from 10 rods and 6 cubes you can take 2 to 6 cubes, but 7, 8 or 9 need a broken rod. To find what was crossed out, compare the start with what is left. Two steps: take the first number away, then the next from what is left." };
const BREAK6: IntroPart = { heading: "Break a rod", text: "Too few single cubes? Break 1 rod into 10 cubes: the number stays the same. 10 rods and 3 cubes, 103, is 9 rods and 13 cubes. Take away 8: 13 cubes take away 8 leaves 5, so 9 rods and 5 cubes are left, 95." };
const MIST6: IntroPart = { heading: "Mistakes to avoid", text: "Never take the small ones from the big ones (3 from 8) instead of breaking a rod. The broken rod is not a rod any more, and its 10 cubes are not lost. Check: what is left and what was taken make the start." };
const CMP6: IntroPart = { heading: "Compare, and take away twice", text: "To compare two pictures, work out what each one leaves, then take the smaller from the bigger. To take away twice, take the first number, then the second from what is left, and break a rod each time the cubes are too few." };
const COL6: IntroPart = { heading: "Subtract in a column", text: "Write tens under tens and ones under ones. Subtract the ones first, then the tens. If the ones on top are fewer, break a ten: cross out the tens digit and write 1 less over it, and write 10 more ones over the ones. 103 take away 8: 13 take away 8 is 5, and 9 tens are left: 95." };
const ONES6: IntroPart = { heading: "Only the ones change", text: "A one-digit number not more than the ones changes only the ones digit; the tens stay: 108 take away 5 is 100 and 3. The number taken is the start take away what is left. From two numbers 20 apart, the same number taken leaves differences 20 apart. Several steps: one at a time." };
const PD6: IntroPart = { heading: "Partial differences", text: "Take a one-digit number in parts to get to a ten: 105 take away 8 is 105 take away 5, 100, then 3 more, 97. The parts make the number taken. Numbers greater than the ones digit need a broken ten. A missing start: add back every number taken. Twice in a row: break a ten each time." };
const PV6: IntroPart = { heading: "Tens from tens, ones from ones", text: "Take tens from tens and ones from ones: 10 tens and 8 ones take away 4 tens and 5 ones leaves 6 tens and 3 ones. Too few ones? First write the number with one ten less and 10 more ones: 10 tens and 3 ones is 9 tens and 13 ones." };
const DIG6: IntroPart = { heading: "Missing digits and mistakes", text: "A missing digit: try digits in the sentence, or work backwards: what is left and what was taken make the start. Mistakes: adding, taking only the tens or only the ones, taking the small ones from the big ones, or breaking a ten and taking one too many." };
const BRK26: IntroPart = { heading: "Break apart the number you take", text: "Break the number you take away into tens and ones, and take them one at a time: 112 take away 24 is 112 take away 20, 92, then 4 more, 88. If the ones cross a ten, stop on the ten: 92 take away 7 is 2 to get to 90, then 5 more, 85. Any parts work if they make the number." };
const STEPS6: IntroPart = { heading: "Checking the steps", text: "Check each step: is the subtraction right, and do the parts make the number taken? A step that takes the wrong part gives a wrong answer even when its subtraction is right. Two ways give the same answer only if their parts make the same number." };
const PRAC6: IntroPart = { heading: "Comparing differences", text: "To find the greatest or least difference, or one between two tens, work out each one. A sentence is true only if both sides are the same. The difference and the smaller number make the bigger number; the bigger number take away the difference is the smaller one." };
const FROM6: IntroPart = { heading: "From a ten, and more steps", text: "A number like 100 or 90 has no ones: break a ten to take ones away. 100 take away 6: 10 take away 6 leaves 4, and 9 tens stay: 94. To compare two differences, work out both. The number taken is the start take away what is left. Numbers on both sides: work out one side first." };
const COMP6: IntroPart = { heading: "Complete the subtraction sentence", text: "The number taken is missing: take what is left from the start. The start is missing: add what is left and every number taken. Numbers on both sides: work out the side you can, then make the other side the same. Three numbers: take away one, then the next." };
const WORD6: IntroPart = { heading: "Subtraction stories", text: "Sells, broken, how many more, \"that is 12 more than\": subtract. Given away and you know what is left: add back to find the start. Two steps: take away one part, then the other; or find the second person's number, then add both. Break a ten when the ones are too few." };
const MODEL6: IntroPart = { heading: "Bar diagrams", text: "A bar diagram shows a whole and its parts: the whole on top, the parts below, and a question mark on what the story asks. A part is missing: the whole take away the other parts. Two bars compare: the difference is the bigger take away the smaller." };

const T6I = {
  modOne: [BLK6, ENOUGH6, ex("10 rods and 6 cubes take away 4 cubes: **10 rods and 2 cubes**, 102.")],
  modOneR: [BREAK6, MIST6, CMP6],
  modTwo: [BLK6, ENOUGH6, CMP6],
  modTwoR: [BREAK6, MIST6, CMP6],
  pdOne: [COL6, ONES6],
  pdOneR: [COL6, PD6],
  pvNo: [COL6, PV6, DIG6],
  pvR: [COL6, PV6, DIG6],
  breakTwo: [BRK26, STEPS6],
  subNo: [COL6, PRAC6, ex("108 take away 45 is **63**: 6 tens and 3 ones.")],
  subR: [COL6, DIG6, PRAC6],
  fromTwo: [FROM6, DIG6],
  complete: [COMP6, ex("Some take away 46 leaves 58: 58 and 46 make **104**.")],
  word: [WORD6, ex("110 kites, 45 sold: 110 take away 45 is **65** left.")],
  model: [MODEL6, WORD6],
};

const STORY7: IntroPart = { heading: "Read the story", text: "Find what is known and what the story asks. Put together, or more come: add. Some go away, what is left, or how many more: subtract. The unknown can be the start, the change or the end. Write an equation with a blank where the unknown is, solve it, then check it." };
const BAR7: IntroPart = { heading: "Bar diagrams", text: "The whole is the long bar on top; the parts are below it. The question mark sits on what the story asks. The whole is missing: add the parts. A part is missing: take the other part from the whole. In the equation, the blank goes where the question mark is." };
const CMP7: IntroPart = { heading: "Compare bars", text: "Two bars compare two numbers: the longer bar is the bigger number, and the dashed piece is how many more. \"Ana's kite is 20 feet lower than Kai's kite\" means Kai's kite is 20 feet higher. Find who has more, then add to the smaller number or take away from the bigger one." };
const MIX7: IntroPart = { heading: "Add or subtract?", text: "Do not choose by one word like more or less: picture the story. 145 take away 30 is 115, and 115 + 30 = 145 checks it. Make a ten when the ones are more than 9; break a ten when the ones are too few." };
const UNK7: IntroPart = { heading: "The unknown in any place", text: "The end is missing: add or take away. The change is missing: count up from the start to the end. The start is missing: undo what happened. 40 went away and 125 are left: ___ − 40 = 125, so 125 + 40 = 165 were there at first." };
const TWO7: IntroPart = { heading: "Two-step stories", text: "A two-step story hides a first question. Answer it first, then use its answer in the second step. When the start is missing, work backwards: undo the last step first, then the one before it. Check by working the story forwards." };
const BAL7: IntroPart = { heading: "Balance an equation", text: "= means both sides make the same number. Work out the side with no blank, then make the other side the same: in 125 + 30 = ___ + 50 the left makes 155, and 105 + 50 = 155, so the blank is 105, not 155. Or see how the numbers change: 127 is 2 more than 125, so the other number must be 2 less." };
const BALSUB7: IntroPart = { heading: "Balance a subtraction", text: "If both numbers of a subtraction go up or down by the same amount, the difference stays the same: 150 − 38 = 152 − 40. A blank at the start is found by adding back: in ___ − 25 = 130, 130 + 25 = 155." };
const ERR7: IntroPart = { heading: "Mistakes with =", text: "The blank is not always what one side makes. Do not write a side's total in the blank, and do not copy a number from the other side. Put your number in and check that both sides make the same number." };
const SIGN7: IntroPart = { heading: "Which sign?", text: "Try + and try −, and work out both sides each time. One sign may fit, both, or none. In 140 − 25 = 105 + 10 the left makes 115, and so does the right." };
const SENT7: IntroPart = { heading: "Number sentences for a story", text: "A number sentence tells a story when it is true and uses the story's numbers and its answer. An addition and a subtraction can tell the same story: 120 + 35 = 155 and 155 − 35 = 120. A true sentence with other numbers does not tell the story." };
const REASON7: IntroPart = { heading: "Reasoning", text: "Think first: is the answer more or less than the start? With no regrouping, add or take away the tens, then the ones. Check with the other operation: 168 take away 25 is 143, and 143 + 25 = 168. Say why an answer is right or wrong." };

const T7I = {
  modelsAS: [STORY7, BAR7, ex("A bar with the parts 120 and 45: the whole is **165**.")],
  modelsCmp: [CMP7, STORY7],
  wordMix: [MIX7, STORY7, ex("A shop had 150 pens and sold 25: 150 take away 25 is **125**.")],
  unknown: [UNK7, CMP7],
  two20: [TWO7, ex("26 people sit on a bus, 4 get on, then 7 get off: first 26 and 4 make **30**, then 30 take away 7 leaves **23**.")],
  two100: [TWO7, ex("A book has 190 pages. 30 are read, then 25 more: 190 take away 30 is 160, and 160 take away 25 leaves **135** to read.")],
  balAdd: [BAL7, ERR7],
  balSub: [BALSUB7, ERR7],
  balMix: [BAL7, ERR7, ex("130 − ___ = ___ + 30, both blanks the same: 130 take away 30 is 100, shared in two, each is **50**.")],
  signs: [SIGN7, ex("150 ___ 25 = 175: with + the left makes 175, so the sign is **+**.")],
  noReg: [REASON7, STORY7],
  writeSent: [SENT7, ex("Tao had 130 cards and gave away 45: 130 − 45 = **85**, and 85 + 45 = 130 checks it.")],
};

const COINS8: IntroPart = { heading: "Coins and their values", text: "A penny is 1¢, a nickel 5¢, a dime 10¢, a quarter 25¢, a half dollar 50¢ and a dollar coin 100¢, which is $1. The size of a coin does not tell its value: the dime is the smallest, but it is worth more than a nickel." };
const MORE8: IntroPart = { heading: "Which is worth more?", text: "More coins is not always more money. Find the value of each group, then take the smaller value from the bigger one to find how much more." };
const CLUES8: IntroPart = { heading: "Coin clues", text: "Try the biggest coins first and check both the total and the number of coins. To find a missing coin, take the coins you know away from the total." };
const COUNT8: IntroPart = { heading: "Counting coins", text: "Put the coins in order, the biggest value first, then count on: by 50s, by 25s, by 10s, by 5s, then by 1s. The last number is the total. Count every coin once, each with its own value." };
const DOLLAR8: IntroPart = { heading: "One dollar", text: "100¢ is one dollar, written $1. To check a count, count again in order: one coin taken for another, or one coin skipped, changes the total." };
const ADD8: IntroPart = { heading: "Adding and subtracting money", text: "Add and subtract amounts like other numbers, and write ¢ or $ with each one. When the ones make 10 or more, make a new ten; when the ones are too few, break a ten. From 100, count up to the next ten, then to 100. With three amounts, add two, then the third. A blank: use the other operation." };
const STORY8: IntroPart = { heading: "Money stories", text: "Find what is known and what is asked. Buying several things or getting more: add. Spending, change or a lower price: subtract. When the start is missing, put back what was spent. Two steps: answer the first question, then use its answer." };
const TRADE8I: IntroPart = { heading: "Trading money", text: "A trade gives money worth the same amount. Find the value first, then count by the value of the new coin or bill: by 5s, by 10s, by 25s. When part of the trade is given, take it away first. The fewest coins or bills: take the biggest first." };
const CHANGE8: IntroPart = { heading: "Making change", text: "Change is what you pay take away the price. The clerk counts up from the price: to the next 5 or 10, then on to what you paid. Two things: add the prices first. Check: the price and the change make what you paid." };
const BILLS8I: IntroPart = { heading: "Dollar bills", text: "Bills come as $1, $5, $10, $20, $50 and $100. Put them in order, the biggest first, and count on: by 20s, by 10s, by 5s, then by 1s. $10 bills are tens and $1 bills are ones." };
const EQUAL8: IntroPart = { heading: "Equal amounts", text: "Different coins can make the same amount. Find the value of each group by counting on from the biggest coin, then compare. To fill a blank, take the value of the known coins from the total, then count on by the missing coin." };
const ENOUGH8I: IntroPart = { heading: "Enough money?", text: "Find what the coins make and what the things cost. Money more than the cost: you have enough, and the difference is left. Less: the difference is what is still needed. How many can you buy: count by the price until the next one would cost too much." };
const CLOCK8: IntroPart = { heading: "Reading a clock", text: "The short hand shows the hour: the number it has passed. The long hand shows the minutes: count by 5s from the 12, one 5 for each number. A digital clock shows the hour before the dots and the minutes after them. On a clock with only 12, 3, 6 and 9, the 3 is 15 minutes, the 6 is 30 and the 9 is 45." };
const MIST8: IntroPart = { heading: "Mistakes to avoid", text: "The long hand on the 7 means 35 minutes, not 7. Near the end of an hour the short hand is close to the next number but has not reached it. Do not swap the hands." };
const WORDS8: IntroPart = { heading: "Times in words", text: "12:25 is read twelve twenty-five, and 12:05 twelve oh five. Up to half past, say the minutes after the hour: 12:20 is 20 minutes after 12. After half past, say the minutes before the next hour: 12:40 is 20 minutes before 1." };
const QUART8: IntroPart = { heading: "Quarter and half", text: "An hour has 60 minutes. Half an hour is 30 minutes; a quarter of an hour is 15 minutes, not 25 like the coin. At :00 it is o'clock, at :15 quarter past, at :30 half past, at :45 quarter to the next hour." };
const END8: IntroPart = { heading: "Finding the end time", text: "Start at the start time and count on: first the hours, then the minutes. When the minutes pass 60, the hour goes up by 1 and the minutes go on from 0. Two activities: add one, then the other." };
const LEN8: IntroPart = { heading: "Finding how long", text: "Count on from the start time to the end time: whole hours first, then the minutes to the next hour, then the minutes left. Add up the jumps." };
const AMPM8: IntroPart = { heading: "a.m. and p.m.", text: "The a.m. times are from midnight to noon: the night and the morning. The p.m. times are from noon to midnight: the afternoon and the evening. Breakfast is a.m.; dinner is p.m. At 12 noon a.m. changes to p.m., so the a.m. times come first in the day." };

const T8I = {
  coinNames: [COINS8, MORE8, CLUES8, ex("A dollar coin, a half dollar and a dime: 100, 150, 160, so they make **160¢**, more than $1.")],
  count1: [COUNT8, DOLLAR8, ex("2 half dollars, 1 quarter and 1 nickel: 50, 100, 125, 130. That is **130¢**, more than $1.")],
  addSub1: [ADD8, ex("120¢ + 135¢ = **255¢**, and 255¢ − 135¢ = 120¢ checks it.")],
  word1: [STORY8, ex("A kite costs 115¢. A ball costs 130¢ more than the kite: 245¢. Both cost 115¢ + 245¢ = **360¢**.")],
  exchange1: [TRADE8I, ex("A dollar coin and a half dollar are 150¢. For quarters, count by 25s: 25, 50, 75, 100, 125, 150, so **6** quarters.")],
  change1: [CHANGE8, ex("A book costs 135¢. You pay with 3 dollar coins, 300¢. Count up: 140¢, 150¢, 175¢, 200¢, 300¢. The change is **165¢**.")],
  bills: [BILLS8I, TRADE8I, ex("A $100 bill, a $20 bill and 2 $5 bills: $100, $120, $125, $130. That is **$130**.")],
  changeB: [CHANGE8, ex("A sofa costs $165. You pay with 3 $100 bills, $300. Count up to $170, $200, then $300: the change is **$135**.")],
  addSubD: [ADD8, ex("$120 + $135 = **$255**, and $255 − $135 = $120 checks it.")],
  wordD: [STORY8, ex("A boat costs $260. A tent costs $115 less than the boat: $260 − $115 = **$145**.")],
  exchange2: [TRADE8I, { heading: "Dollars in coins", text: "$1 is 4 quarters, 10 dimes or 2 half dollars. For more dollars, count the groups: $7 is 7 groups of 4 quarters, 28 quarters." }, ex("$150 in $10 bills: count by 10s to 150, so **15** bills.")],
  equal1: [EQUAL8, ex("1 dollar coin and 2 quarters make 150¢, and so do 3 half dollars: **150¢** each.")],
  enough1: [ENOUGH8I, ex("The coins make 210¢. Two books cost 160¢ and 170¢, 330¢ in all: **120¢** more is needed.")],
  matchAD: [CLOCK8, MIST8, ex("The short hand just past the 12 and the long hand on the 4: 5, 10, 15, 20, so it is **12:20**.")],
  readWrite: [CLOCK8, MIST8, ex("The short hand just past the 12 and the long hand on the 4: 5, 10, 15, 20, so it is **12:20**.")],
  matchDW: [CLOCK8, WORDS8, ex("12:35 is twelve thirty-five, or **25 minutes before 1**.")],
  matchCW: [CLOCK8, WORDS8, ex("The long hand on the 7 and the short hand past the 12: 12:35, or **25 minutes before 1**.")],
  quarters: [QUART8, ex("12:45 is **quarter to 1**, and 12:15 is quarter past 12. Half an hour after 12:15 is 12:45.")],
  endTime: [END8, ex("Start at 11:50 and go on for 25 minutes: 10 minutes to 12:00, then 15 more, so it ends at **12:15**.")],
  endOrLen: [END8, LEN8, ex("From 11:40 to 12:25: 20 minutes to 12:00, then 25 more, so it takes **45 minutes**.")],
  ampm: [AMPM8, ex("10 minutes after 11:55 p.m. it is **12:05 a.m.**, the next morning.")],
  lenAP: [AMPM8, LEN8, ex("From 11:30 p.m. to 1:15 a.m.: 30 minutes to 12:00 a.m., then 1 hour 15 minutes, so **1 hour 45 minutes**.")],
};

const PV9I: IntroPart = { heading: "Hundreds, tens and ones", text: "10 ones make 1 ten and 10 tens make 1 hundred, so 1 hundred is 10 tens or 100 ones. In a three-digit number the first digit tells the hundreds, the next the tens and the last the ones. A 0 holds an empty place." };
const TRADE9I: IntroPart = { heading: "Trading", text: "Hundreds into tens: each hundred gives 10 tens. Tens into hundreds: every 10 tens make 1 hundred. Ones into tens: every 10 ones make 1 ten. Then add what you traded to what is already there." };
const COUNT9I: IntroPart = { heading: "Counting on by tens and hundreds", text: "By tens, add 10 each time: only the tens digit goes up, until 9 tens and 1 more ten make a new hundred. By hundreds, add 100: only the hundreds digit goes up. To count on tens and then hundreds, do one part at a time. How many tens? Count the jumps, not the start." };
const MODEL9I: IntroPart = { heading: "Blocks", text: "A flat is 100, a rod is 10 and a cube is 1. Count the flats by hundreds, the rods by tens and the cubes by ones. 10 rods make a flat, so 12 rods are 1 hundred and 2 tens. With 1 flat fewer, 10 more rods show the same number. An empty place is written 0." };
const DIGIT9I: IntroPart = { heading: "Digits and places", text: "Read a three-digit number from the left: hundreds digit, tens digit, ones digit. To write a number from clues, put each digit in its place, whatever order the clues come in. Changing one digit changes only that place. For the greatest number from cards, put the biggest cards first; for the least, the smallest first." };
const VALUE9I: IntroPart = { heading: "The value of a digit", text: "A digit is worth its place: in 172 the 1 is worth 100, the 7 is worth 70 and the 2 is worth 2. The digit with the greatest value is the one furthest left, not the biggest digit. The same digit in two places has two values: add them for their total, subtract to find how much more one is worth." };
const CONV9I: IntroPart = { heading: "To and from a number", text: "Put the parts together: hundreds, then tens, then ones, whatever order they are said in; a part that is not there is a 0. More than 9 tens or 9 ones? Trade 10 of them for one of the next place first. To find a missing part, look at what is left when the other parts are taken away." };
const EXP9I: IntroPart = { heading: "Expanded form", text: "Expanded form adds the value of each digit: 174 is 100 + 70 + 4. In any order the parts make the same number. A part can hold more than one place: 160 is 1 hundred and 6 tens. So with 1 hundred less in the first part, the next part needs that hundred." };
const WORDS9I: IntroPart = { heading: "Number words", text: "Say the hundreds, then the rest: one hundred twelve. A 0 is never said: one hundred five is 105 and one hundred fifty is 150. Teens end in -teen, tens end in -ty. Count the empty places to know the zeros. Ten hundreds make one thousand, 1000." };
const REG9I: IntroPart = { heading: "Ways to make a number", text: "Take 1 hundred apart into 10 tens, or 1 ten apart into 10 ones: the number stays the same. 2 hundreds taken apart are 20 tens. A way is wrong if a hundred becomes only 1 ten, or a ten only 1 one. 10 rods traded for a flat: 1 flat more and 10 rods fewer." };
const COUNTON9I: IntroPart = { heading: "Counting on", text: "Count on one at a time and never count the start number. After 9 ones comes a new ten: 129, 130. After 99 comes a new hundred: 199, 200. After 999 comes one thousand, 1000." };
const TENS9I: IntroPart = { heading: "Counting by tens", text: "Counting by tens adds 10 each time: the tens digit goes up by 1 and the ones digit stays the same. After 9 tens the hundreds digit goes up and the tens digit starts again at 0. 4 tens more is 4 jumps of 10." };
const LINE9I: IntroPart = { heading: "Number lines", text: "A number line can count by fives, tens or hundreds. The ticks are equally far apart and each tick is the same amount more. When the step is not said, find it from two labels and the ticks between them. Then count on or back from the nearest label, one tick at a time." };
const BACK9I: IntroPart = { heading: "Counting back", text: "Counting back takes away the same amount each time: 5, 10 or 100. Back by tens, only the tens digit goes down, until 0 tens: then the hundreds digit goes down and the tens become 9. Back by fives from a hundred: 200, 195. Back, then on: do one part at a time." };
const SKIP9I: IntroPart = { heading: "Skip-counting", text: "Counting by fives from 0, every number ends in 5 or 0. Counting by tens, the ones digit never changes: from 0 every number ends in 0, from 3 every number ends in 3. To find the rule, see how much each number goes up or down." };
const CMP9I: IntroPart = { heading: "Comparing", text: "Compare the hundreds first. If they are the same, compare the tens; if those are the same too, compare the ones. A bigger ones digit does not help when the tens or hundreds are less. > means greater than, < means less than, = means the same. A missing digit: try digits in its place." };
const ORDER9I: IntroPart = { heading: "Putting numbers in order", text: "Compare the numbers two at a time, hundreds first, then tens, then ones. From least to greatest the smallest comes first; from greatest to least the biggest comes first. A number between two others is greater than one and less than the other." };
const STORY9I: IntroPart = { heading: "Skip-counting stories", text: "When the same amount comes again and again, skip-count: 10 each day means count on by tens, 100 each week by hundreds, 5 each week by fives. Taking away the same amount: count back. To find how many times, count the jumps. Hundreds and tens: do the hundreds, then the tens." };

const T9I = {
  units: [PV9I, TRADE9I, ex("1 hundred and 8 tens: 1 hundred is 10 tens, and 8 more make **18 tens**. So 18 tens is 1 hundred and 8 tens, 180, and 30 ones are 3 tens.")],
  countTH: [COUNT9I, ex("Start at 168. Count forward 4 tens: 178, 188, 198, **208**. That is 4 jumps of 10; 1 hundred more would be the next jump of 100.")],
  models: [MODEL9I, ex("1 flat, 14 rods and 3 cubes: 14 rods are 1 hundred and 4 tens, so the blocks show **2 hundreds, 4 tens and 3 ones**.")],
  digits: [DIGIT9I, ex("Cards 0, 5, 8 and 3: the greatest number takes the biggest cards first, **8, then 5, then 3**: 853. Its tens digit is 5, and a digit 3 more than 2 is 5.")],
  values: [VALUE9I, ex("In 121 the first 1 is worth 100 and the last 1 is worth 1: the first one is worth **99** more.")],
  convert: [PV9I, CONV9I, ex("1 hundred, 3 tens and 15 ones: 15 ones are 1 ten and 5 ones, so it is **145**.")],
  expanded: [EXP9I, ex("100 plus 150 plus 3: 150 is 1 hundred and 5 tens, so it makes **2 hundreds, 5 tens and 3 ones**.")],
  wordsToDig: [WORDS9I, ex("One hundred seventeen: 1 hundred, 1 ten and 7 ones, so **117**. Ten more than one hundred ninety-four is two hundred four.")],
  digToWords: [WORDS9I, ex("143 is 1 hundred and 43 more: **one hundred forty-three**. One more than 149 is one hundred fifty.")],
  regroup: [REG9I, ex("175 is 1 hundred, 7 tens and 5 ones. Take the hundred apart: it is also **17 tens and 5 ones**. Take a ten apart: 1 hundred, 6 tens and 15 ones.")],
  countOn: [COUNTON9I, ex("Start at 186. Count forward 6 more: 187, 188, 189, 190, 191, **192**.")],
  countTens: [TENS9I, ex("4 tens more than 167: 177, 187, 197, **207**. The ones digit stays 7.")],
  lines: [LINE9I, ex("Labels 150 and 170 are two ticks apart, so each tick is **10**. One tick after 170 is 180.")],
  countFB: [BACK9I, ex("Start at 185. Count back 4 tens: 175, 165, 155, 145. **Each jump back takes 10 away.** By fives from 120: 125, 130.")],
  skip: [SKIP9I, ex("190, 185, 180, 175: each number is 5 less, so the rule is **count back by fives**.")],
  compare: [CMP9I, ex("164 and 146: the hundreds are the same, and 6 tens is more than 4 tens, so **164 > 146**.")],
  order: [ORDER9I, ex("From least to greatest: **128, 182, 812**. The middle number is 182.")],
  stories: [STORY9I, ex("A jar has 135 shells. Kai adds 10 shells each day for 3 days: 145, 155, 165: **165 shells**.")],
};

const ADD10I: IntroPart = { heading: "Adding 10 and 100", text: "Adding 100 makes the hundreds digit 1 more; adding 10 makes the tens digit 1 more. The other digits stay. When 9 tens get 1 more ten, they make a new hundred: the tens digit becomes 0 and the hundreds digit goes up. To find the number added, see which digit changed and by how much. To find the start, go back. To add hundreds and tens, add the hundreds first, then the tens." };
const LINE10I: IntroPart = { heading: "Open number lines", text: "Break apart the number you add into hundreds, tens and ones, and make one jump for each: hundreds first, then tens, then ones. Each stop is the number so far, and the last stop is the sum. A missing jump is what the other jumps leave of the number added. You can also jump to the next hundred first, or jump a whole hundred and then a little back." };
const MOD10I: IntroPart = { heading: "Adding with blocks", text: "A flat is 100, a rod is 10 and a cube is 1. Put the two numbers on the mat: flats under hundreds, rods under tens, cubes under ones. To add, count the flats, the rods and the cubes of both rows. If the cubes and the rods each make 9 or fewer, no trade is needed. To find the blocks to add, see how many more flats, rods and cubes the sum has. A missing digit: its place and the other number's digit must make the sum's digit." };
const TRADE10I: IntroPart = { heading: "Trading blocks", text: "When the cubes make 10 or more, trade 10 cubes for 1 rod. When the rods make 10 or more, with that new rod, trade 10 rods for 1 flat. A trade of rods is needed when the tens make 10 or more. After every trade, no place has more than 9 blocks." };
const BREAK10I: IntroPart = { heading: "Break apart to add", text: "Break apart the number you add into its hundreds, tens and ones, and add one part at a time: the hundreds, then the tens, then the ones. Each part is worth its place: 3 hundreds is 300, 4 tens is 40. When the tens pass 9, the hundreds digit goes up; when the ones pass 9, the tens digit goes up. To make the next hundred first, take from the number you add what the first number needs, then add the rest." };
const EXP10I: IntroPart = { heading: "Expanded form", text: "Write both numbers in expanded form: each digit is worth its place. Add the hundreds, the tens and the ones: three parts. If the ones make 10 or more, one ten goes to the tens; if the tens make 100 or more, one hundred goes to the hundreds. Then put the parts together. To find which addition has a sum, add each one." };
const COL10I: IntroPart = { heading: "Adding in columns", text: "Write hundreds under hundreds, tens under tens and ones under ones. Add the ones first: with 10 or more, write the ones digit and put the new ten in the small box over the tens. Then add the tens with that ten: 10 tens or more make a new hundred for the box over the hundreds. Then add the hundreds. A sum 10 too small missed a new ten; 100 too small missed a new hundred." };
const MIX10I: IntroPart = { heading: "Adding to 1,000", text: "Use the way you like: blocks, a number line, expanded form or columns. Add the ones, the tens and the hundreds, and make a new ten or a new hundred when a place has 10 or more. With three numbers, add two, then the third. To find two numbers with a sum, add each pair." };
const STORY10I: IntroPart = { heading: "Story problems", text: "Find what is known and what is asked. Some come or two kinds are put together: add. \"More than\" another amount: add the more to it. Three amounts in all: add all three. \"In all\" after \"more than\": first find the bigger amount, then add both." };
const FILL10I: IntroPart = { heading: "Complete the sentence", text: "If the sum is missing, add. If a part is missing, count on from the part you know to the sum: hundreds, then tens, then ones. Taking each digit smaller from bigger is a mistake when a digit of the sum is smaller. With three numbers, add the two you know first. The blank is never the total. Check: put the number in the blank and add." };
const SENT10I: IntroPart = { heading: "Which sentence?", text: "An addition sentence tells a story when it is true and has the story's numbers and its answer. A sentence with a wrong sum is false. A sentence that leaves out a number, or has a number the story does not have, does not tell it. Blocks and number lines show their numbers too: the rows of blocks, the start and the jumps." };
const BAL10I: IntroPart = { heading: "Balance", text: "= means both sides make the same number. Order does not change a sum. Work out the side you know, then find the number that makes the other side the same. Or see how the numbers change: if a number on the other side is 100 more, the blank is 100 less; if it is 5 less, the blank is 5 more. The total is never the blank." };

const T10I = {
  ten100: [ADD10I, ex("196 + 10: 9 tens and 1 more ten make a new hundred, so it is **2 hundreds and 6 ones**. 175 and 1 hundred and 4 tens: 275, then 285, 295, 305, 315.")],
  lines: [LINE10I, ex("164 + 238: jump 200 to 364, jump 30 to 394, then jump 8 to **402, the end**. 199 more than 164: jump 200, then 1 back.")],
  modNo: [MOD10I, ex("143 and 125 on the mat: 2 flats, 6 rods and 8 cubes, so **2 hundreds, 6 tens and 8 ones** in all.")],
  modR: [MOD10I, TRADE10I, ex("158 and 167: 15 cubes are 1 rod and 5 cubes; 12 rods are 1 flat and 2 rods; so **3 hundreds, 2 tens and 5 ones**.")],
  breakApart: [BREAK10I, ex("176 + 248: add 2 hundreds to 376, then 4 tens to 416, then 8 ones to **424 at the end**. Or 24 of 248 make 200, and 224 is left.")],
  expanded: [EXP10I, ex("158 and 167: the hundreds make 200, the tens 110 and the ones 15. 200, 110 and 15 make **3 hundreds, 2 tens and 5 ones**.")],
  columns: [COL10I, ex("167 and 158 in columns: ones 15, write 5 and a new ten; tens 12, write 2 and a new hundred; hundreds 3: **3 hundreds, 2 tens, 5 ones**.")],
  mixed: [MIX10I, ex("149 + 176: 15 ones, 12 tens with the new ten, 3 hundreds with the new hundred: **3 hundreds, 2 tens and 5 ones**.")],
  word: [STORY10I, ex("A jar has 145 shells. A box has 128 more than the jar: 273. In all they have **418 shells**.")],
  complete: [FILL10I, ex("164 + ___ = 400: count on 36 to 200, then 200 more to 400, so **236 goes in the blank**.")],
  writeSent: [SENT10I, ex("A jar has 145 shells and a box has 128: **145 + 128 = 273** tells it.")],
  balance: [BAL10I, ex("146 + 125 = 150 + ___: 150 is 4 more than 146, so the blank is 4 less than 125: **121 goes in the blank**.")],
};

const TAKE11I: IntroPart = { heading: "Taking away 10 and 100", text: "Taking away 100 makes the hundreds digit 1 less; taking away 10 makes the tens digit 1 less. The other digits stay. When there are fewer tens than you take away, break a hundred into 10 tens: the hundreds digit goes down too. To find the number taken away, see which digit changed and by how much. To find the start, add back what was taken. To take away hundreds and tens, take the hundreds first, then the tens." };
const BREAK11I: IntroPart = { heading: "Break apart to subtract", text: "Break apart the number you take away into hundreds, tens and ones, and take away one part at a time: the hundreds, then the tens, then the ones. Each part is worth its place: 2 hundreds is 200, 5 tens is 50. When the tens on top run out, a hundred is broken and the hundreds digit goes down. You can also take away to a hundred first: take what is past the hundred, then the rest of the number." };
const LINE11I: IntroPart = { heading: "Open number lines going back", text: "Start at the first number and jump back: one jump for the hundreds, one for the tens and one for the ones of the number taken away. Each stop is the number so far; the last stop is the difference. A missing jump is what the other jumps leave of the number taken away. You can also count on from the smaller number to the bigger one: to the next hundred, then hundreds, then the rest. Or jump back a whole hundred, then a little on." };
const MOD11I: IntroPart = { heading: "Taking away with blocks", text: "A flat is 100, a rod is 10 and a cube is 1. Show the first number in blocks and cross out the blocks you take away: flats, rods and cubes. Count the rods and the blocks that are left. If each place has enough blocks, nothing is broken. To find the blocks to take away, compare the blocks of the number and of what is left. A missing digit: the top digit take away the missing digit must leave the difference's digit." };
const BRK11I: IntroPart = { heading: "Breaking blocks", text: "A flat is 100, a rod is 10 and a cube is 1. Show the first number in blocks and cross out the blocks you take away. Too few cubes: break a rod into 10 cubes. Too few rods: break a flat into 10 rods. After a break there is 1 rod or 1 flat fewer. A subtraction needs a broken flat when the tens on top, after any broken rod, are fewer than the tens taken away. Then count the rods and the blocks that are left." };
const EXP11I: IntroPart = { heading: "Expanded form", text: "Write both numbers in expanded form: each digit is worth its place. Take away place by place: hundreds from hundreds, tens from tens, ones from ones. Put the parts together for the difference, never adding the digits. To find the number taken away, count on from the difference to the start. To find the start, add back what was taken." };
const EXPR11I: IntroPart = { heading: "Renaming to subtract", text: "When a top digit is too small, rename the number. Break a ten: the ones get 10 more and the tens 10 less. Break a hundred: the tens get 100 more and the hundreds 100 less. The number stays the same. Then take away place by place. To find the number taken away, count on from the difference to the start." };
const MIX11I: IntroPart = { heading: "Subtracting to 1,000", text: "Use the way you like: blocks, a number line, expanded form or columns. Take away the ones, the tens and the hundreds; when a top digit is too small, break a ten or a hundred. With 0 tens on top, break a hundred into 9 tens and 10 ones. Usual slips: taking each smaller digit from the bigger one, or forgetting that a broken ten or hundred leaves 1 fewer. Check by adding back." };
const STORY11I: IntroPart = { heading: "Story problems", text: "Find what is known and what is asked. Some are sold or taken: subtract. A part of a whole is known: take it from the whole. \"How many more\" compares two amounts: subtract the smaller from the bigger. \"Fewer than\" another amount: take the fewer away from it. \"How many went\": take what is left from the start. Two steps: take away one after the other." };
const FILL11I: IntroPart = { heading: "Complete the sentence", text: "If the difference is missing, subtract. If the number taken away is missing, count on from what is left to the start. If the start is missing, add back what is left and what was taken. Taking each digit smaller from bigger is a mistake when a top digit is smaller. With three numbers, take away the one you know first. Check: put the number in the blank and work it out." };
const SENT11I: IntroPart = { heading: "Which sentence?", text: "A subtraction sentence tells a story when it is true and has the story's numbers and its answer: the start, then what is taken away, then what is left. A false difference does not tell it, and neither does an addition. A sentence with a number the story does not have, or one that leaves a number out, does not tell it. Blocks: all of them, then the crossed-out ones. Number lines: the start, then the jumps back." };
const BAL11I: IntroPart = { heading: "Balance", text: "= means both sides make the same number. Work out the side you know, then find the number that makes the other side the same. Or see how the numbers change: when the first number is 100 more, take away 100 more and the difference stays; when the number taken away is 5 more, the first number must be 5 more. With + on one side, find the part that makes the difference. The difference is never the blank." };

const T11I = {
  tens100: [TAKE11I, ex("164 take away 9 tens: 6 tens are too few, so break the hundred: 16 tens take away 9 tens leave **7 tens and 4 ones**. Adding back 4 tens to 82 gives the start, 122.")],
  breakApart: [BREAK11I, ex("163 take away 48: take away 4 tens to 123, then 8 ones to **115 at the end**. Back to a hundred first, 132 take away 57: take 32 to reach 100, then the 25 left.")],
  lines: [LINE11I, ex("186 take away 132: jump back 100 to 86, back 30 to 56, back 2 to **54, the end**. Counting on from 132 to 186 gives the same jumps in all.")],
  modNo: [MOD11I, ex("164 in blocks, 132 crossed out: 1 flat take away 1, 6 rods take away 3, 4 cubes take away 2: **3 rods and 2 cubes are left**.")],
  modR: [BRK11I, ex("152 take away 67: 2 cubes are too few, so break a rod: 12 cubes, take 7. 4 rods are too few for 6, so break the flat: 14 rods, take 6. So **8 rods and 5 cubes**.")],
  expNo: [EXP11I, ex("178 take away 143: 100 take away 100 leaves nothing, 70 take away 40 leaves 30, 8 take away 3 leaves 5: **3 tens and 5 ones**.")],
  expR: [EXPR11I, ex("152 take away 67: break a hundred and a ten, so 152 is 14 tens and 12 ones. 12 ones take away 7, 14 tens take away 6: **8 tens and 5 ones**.")],
  mixed: [MIX11I, ex("106 take away 48: 0 tens, so break the hundred into 9 tens and 16 ones. 16 ones take away 8, 9 tens take away 4: **5 tens and 8 ones**.")],
  word: [STORY11I, ex("A jar has 165 shells. 78 are given away: **87 shells are left**. If 20 more go the next day, take them away too.")],
  complete: [FILL11I, ex("164 take away ___ leaves 86: count on 14 to 100, then 64 to 164, so **78 is taken away**.")],
  writeSent: [SENT11I, ex("A jar has 165 shells and 78 are given away: **165 − 78 = 87** tells it.")],
  balance: [BAL11I, ex("146 − 52 = 156 − ___: 156 is 10 more than 146, so take away 10 more than 52: **62 goes in the blank**.")],
};

const OBJ12I: IntroPart = { heading: "Measuring with objects", text: "Lay objects of one size end to end, with no gaps, and count them. When you know how long one object is, count by its length: cubes 1 inch long count 1, 2, 3; clips 2 inches long count by 2s. A ruler is 12 inches: for a few rulers and some inches more, count 12 for each ruler, then add the inches. A benchmark helps: a small paper clip is about 1 inch, so 6 clips are about 6 inches. A smaller unit fits more times: if a big step is as long as 2 small steps, count 2 small steps for each big one." };
const INFT12I: IntroPart = { heading: "Inches or feet?", text: "Inches are for short things, like a phone or a fork. Feet are for longer things, like a fence or a tree: 12 inches make 1 foot. Choose the unit that fits: short things in inches, long or tall things in feet. Give the reason too: a unit fits because the thing is short or long. When two things are measured, check each one." };
const IFY12I: IntroPart = { heading: "Inches, feet or yards?", text: "From the shortest unit to the longest: inches, then feet, then yards. 12 inches make 1 foot, 3 feet make 1 yard. Inches are for short things, like a phone; feet for longer things, like a fence; yards for very long things, like a race track; miles for trips from town to town. Choose the unit that fits, and check each thing on its own." };
const CMM12I: IntroPart = { heading: "Centimeters or meters?", text: "Centimeters are for short things, like a phone or a fork. Meters are for long or tall things, like a fence or a tree: 100 centimeters make 1 meter. Choose the unit that fits, and give the reason: the thing is short, or it is long. When two things are measured, check each one." };
const EST12I: IntroPart = { heading: "Estimating", text: "To estimate, picture a thing you know. About 1 inch: a bottle cap. About 1 foot: a school ruler or a loaf of bread. About 1 yard: a baseball bat. A thing as long as 8 of them is about 8 of that unit. A thing a little longer than another is a little more, in the same unit; a little shorter is a little less. Check that the number and the unit make sense: a cat is not 2 inches long, and not 2 yards." };
const ESTM12I: IntroPart = { heading: "Estimating", text: "To estimate, picture a thing you know. About 1 centimeter: a bean, or the width of a fingertip. About 1 meter: a guitar, or a big step. A thing as long as 8 of them is about 8 of that unit. A thing a little longer than another is a little more, in the same unit; a little shorter is a little less. Check that the number and the unit make sense: a cat is not 4 centimeters long, and not 40 meters." };
const CONV12I: IntroPart = { heading: "One length, two units", text: "12 inches make 1 foot and 3 feet make 1 yard. To change feet to inches, count 12 for each foot; yards to feet, count 3 for each yard. A foot and some inches: 12 and the inches. A smaller unit fits more times, so the same length has a bigger number in inches than in feet. To check what someone says, change it to the same unit. A bigger number of a smaller unit can still be shorter." };
const CONVM12I: IntroPart = { heading: "Centimeters and meters", text: "100 centimeters make 1 meter. To change meters to centimeters, count 100 for each meter; centimeters to meters, count the hundreds. A meter and some centimeters: 100 and the centimeters. A centimeter is smaller, so the same length has a bigger number in centimeters than in meters. To compare, change both to centimeters: a bigger number of centimeters can still be shorter than a meter." };
const RULER12I = (u: "inch" | "centimeter", p: string): IntroPart => ({ heading: `Using a ${u} ruler`, text: `Line up one end of the thing with the 0 mark: the mark at the other end is its length in ${p}. The length is the number of spaces between the marks, not the number of marks. If the thing starts at another mark, count the spaces from its start to its end: the end alone, or the start alone, is not the length. A thing some units longer is that many more; some units shorter, that many less.` });
const TOOL12I = (s: Sys12): IntroPart => { const [r, y] = TOOL12[s], [rl, yl] = s === "c" ? ["12 inches", "3 feet"] : ["30 centimeters", "100 centimeters"];
  return { heading: "Choosing a tool", text: `${cap(r)} is ${rl} long: use it for short things. ${cap(y)} is ${yl} long: use it for longer straight things, like a table, so you move it fewer times. A measuring tape bends: it measures around things, like a jar; a ruler and a stick cannot. A balance scale weighs; it does not measure length. When a thing is a few tools long, count the tool's length once for each.` }; };
const CMP12I: IntroPart = { heading: "Comparing lengths", text: "Compare lengths in the same unit. How much longer: subtract the shorter from the longer, or count on from the shorter. If one is some units longer than another, the other is shorter: subtract, do not add. Change meters to centimeters (100 each), feet or yards to inches (12 or 36 each) first. Two steps: one step at a time. On a number line, start at the first length and jump on." };
const RCMP12I: IntroPart = { heading: "Measure, then compare", text: "Measure each thing: count the spaces from its start to its end. How much longer: the difference of the two lengths. End to end: add the two lengths. Which is longer: the one with more spaces. If they do not start at the same mark, compare the lengths, not where they end. A thing some units longer than the one shown is that many more." };
const PREC12I: IntroPart = { heading: "Measuring precisely", text: "Line up one end with 0, or count the spaces from where it starts. When the end is between two marks, the length is the nearer mark. Always write the unit: 9 alone does not say inches or centimeters. A smaller unit tells a length more exactly: 25 inches tells more than about 2 feet. Mistakes to avoid: reading only the end when it does not start at 0, or counting the marks instead of the spaces." };

const T12I = {
  objects: [OBJ12I, ex("A bench is 4 cardboard tubes long, and each tube is 10 inches: count 10, 20, 30, 40, so **the bench is 40 inches long**.")],
  inFt: [INFT12I, ex("A garden hose is long: **use feet, because it is long**. A ring is short: use inches.")],
  estC: [EST12I, ex("A fence is about 10 big steps long, and a big step is about 1 yard: **the fence is about 10 yards long**.")],
  diffC: [CONV12I, ex("A wall is 7 yards long: count 3 for each yard, 3, 6, 9, 12, 15, 18, 21, so **the wall is 21 feet long**.")],
  inRuler: [RULER12I("inch", "inches"), ex("A leaf lies from the 6 mark to the 9 mark: count the spaces, 7, 8, 9, so **the leaf is 3 inches long, not 9**.")],
  inFtYd: [IFY12I, ex("A race track is very long: **use yards for it**. A ring is short: use inches.")],
  toolsC: [TOOL12I("c"), ex("A garden bed is 7 yardsticks long: count 3 for each, up to 21, so **it is 21 feet long**.")],
  cmRuler: [RULER12I("centimeter", "centimeters"), ex("A leaf lies from the 7 mark to the 12 mark: count the spaces, 8, 9, 10, 11, 12, so **the leaf is 5 centimeters long, not 12**.")],
  cmM: [CMM12I, ex("A garden hose is long: **use meters, because it is long**. A ring is short: use centimeters.")],
  estM: [ESTM12I, ex("A hall is about 8 big steps long, and a big step is about 1 meter: **the hall is about 8 meters long**.")],
  toolsM: [TOOL12I("m"), ex("A garden bed is 7 meter sticks long: count 100 for each, up to 700, so **it is 700 centimeters long**.")],
  diffM: [CONVM12I, ex("A wall is 6 meters and 4 centimeters long: 600 and 4, so **the wall is 604 centimeters long**.")],
  cmpM: [CMP12I, ex("A red scarf is 103 centimeters and a blue one 68: count on 2 to 70, 30 to 100, 3 to 103, so **the red scarf is 35 centimeters longer**.")],
  rulerCm: [RCMP12I, ex("A comb from the 1 mark to the 12 mark is 11 centimeters; a twig from 0 to 9 is 9: **the comb is longer by 2 centimeters**.")],
  cmpC: [CMP12I, ex("A red scarf is 103 inches and a blue one 68: count on 2 to 70, 30 to 100, 3 to 103, so **the red scarf is 35 inches longer**.")],
  rulerIn: [RCMP12I, ex("A comb from 0 to the 10 mark is 10 inches; a twig from the 3 mark to the 7 mark is 4: **the comb is longer by 6 inches**.")],
  precise: [PREC12I, ex("A twig starts at 0 and ends between the 8 and 9 marks, nearer to 9: **it is about 9 inches long**.")],
};

const POLY13I: IntroPart = { heading: "Polygons", text: "A polygon is a closed shape with straight sides. A triangle has 3 sides, a quadrilateral 4, a pentagon 5, a hexagon 6. Squares, rectangles, rhombuses and trapezoids have 4 sides: they are all quadrilaterals. An open shape, or a shape with a curved line, is not a polygon." };
const VERT13I: IntroPart = { heading: "Sides, vertices, angles", text: "A vertex is a corner where two sides meet, and the angle is the turn at that corner. A polygon has as many sides as vertices and angles. A corner pushed in is a vertex and an angle too. Count each one once: mark where you start." };
const SQC13I: IntroPart = { heading: "Square corners", text: "A square corner fits the corner of a page. Squares and rectangles have 4; other polygons can have fewer, or none. A corner pushed in is not a square corner. The angles that are not square corners: take the square corners away from all the angles." };
const SORT13I: IntroPart = { heading: "Sorting", text: "Sort polygons by what they have: their number of sides, a square corner, equal sides. A rule fits a group when every polygon in it has that and none outside it has. In two rings, the polygons where the rings cross have both; \"A but not B\" is the part of ring A outside ring B." };
const DRAW13I: IntroPart = { heading: "Drawing on dot paper", text: "Draw one straight side from dot to dot for each side the polygon needs, until the ends meet. To finish a polygon, take the sides drawn away from the sides it needs. Joining the two ends adds one side. A square corner follows the rows of dots." };
const EQ13I: IntroPart = { heading: "Equal sides", text: "Sides are equal when they are the same length. On dot paper a unit is the space between two dots next to each other: count the units along a side. A rectangle's opposite sides are equal. When all the sides are equal, count by the length of one side, once for each side; to find one side, count by it until you reach the whole length." };
const SOL13I: IntroPart = { heading: "Solid shapes", text: "A cube has 6 square faces, 12 edges and 8 vertices. A rectangular prism has the same numbers, but not all its faces are squares. A pyramid has 5 faces (1 square and 4 triangles), 8 edges and 5 vertices. A cylinder has 2 circle faces and a cone 1; a sphere has none. All three have a curved surface." };
const VEF13I: IntroPart = { heading: "Faces, edges, vertices", text: "A face is a flat side, an edge is where 2 faces meet, and a vertex is where edges meet. Some are at the back: count them too. For several shapes alike, count by the number for one shape; to compare, take the smaller number away from the bigger." };
const CUBE13I: IntroPart = { heading: "Big cubes from small cubes", text: "A cube is as long as it is wide and as tall. A big cube built from small cubes has layers: count one layer row by row, then count by that number for each layer. Some small cubes are hidden inside or at the back; to find how many are missing, take those there away from all of them." };
const TILE13I: IntroPart = { heading: "Tiling", text: "To tile a rectangle, cover it with squares of the same size: no gaps and no overlaps. The squares make rows and columns. Count by rows: add the squares of one row once for each row. Counting by columns gives the same number. The first row and the first column tell how many squares a row has and how many rows there are." };
const FR13I: IntroPart = { heading: "Halves, thirds, fourths", text: "A shape cut into 2 equal parts is cut into halves, into 3 equal parts thirds, into 4 equal parts fourths. Parts that are not the same size are not equal shares. The whole is 2 halves, 3 thirds or 4 fourths. More parts make smaller parts: a half is bigger than a third, and a third is bigger than a fourth." };
const NAME13I: IntroPart = { heading: "Naming parts", text: "Count the equal parts, then the shaded ones: say how many are shaded, then the name of the parts, like one third, two thirds or three fourths. The parts not shaded are what is left of the whole." };
const WAYS13I: IntroPart = { heading: "Different ways", text: "Equal shares can have different shapes: a square can be cut into thirds as 3 strips, or as one strip and two halves of what is left. Each part is still one third, the same size as a third cut another way. Compare sizes, not shapes." };
const CUT13I: IntroPart = { heading: "Making equal shares", text: "Cutting in strips, each cut adds one part, so there is one cut fewer than parts. A circle is cut from its middle into parts with the same turn. Cutting each part again into 2 makes twice as many parts. If each part has the same number of squares, count by that number for the whole; to find one part, count by it to the whole." };
const STORY13I: IntroPart = { heading: "Sharing stories", text: "Share equally: one equal part for each person, and count yourself too. What is left: the parts not eaten or given away. With several wholes, count the parts of every whole. If each part has the same number of things, count by that number for the whole." };

const T13I = {
  namePoly: [POLY13I, VERT13I, ex("A stop sign has 8 straight sides and is closed: **it is a polygon, an octagon**.")],
  countSV: [VERT13I, ex("A star shape has 10 sides, 10 vertices and 10 angles: **30 in all**. 7 octagons need 8 straws each: **56 straws**.")],
  classify: [POLY13I, SQC13I, ex("A kite shape has 4 sides: **it belongs with the quadrilaterals**, even though it is not a square.")],
  compareSV: [VERT13I, { heading: "Comparing", text: "Compare numbers of sides or vertices: how many more, take the smaller away from the bigger; how many fewer, the same. Each polygon name tells its number: triangle 3, quadrilateral 4, pentagon 5, hexagon 6." }, ex("An octagon has 8 vertices and a triangle 3: **the octagon has 5 more**.")],
  sort2D: [POLY13I, SORT13I, ex("Buttons in two rings, \"red\" and \"4 holes\": **a red button with 2 holes goes in the red ring only**.")],
  squareCorners: [SQC13I, VERT13I, ex("A page has 4 square corners, so 5 pages have **4, 8, 12, 16, 20 square corners**.")],
  draw: [DRAW13I, POLY13I, ex("An octagon needs 8 sides: with 3 drawn, **5 more sides finish it**.")],
  equalSides: [EQ13I, ex("A stop sign has 8 equal sides of 12 inches: count by 12s, **96 inches in all**.")],
  cubes: [CUBE13I, SOL13I, ex("A big cube 4 small cubes long, wide and tall has 4 layers of 16: **64 small cubes**.")],
  name3D: [SOL13I, ex("A tent shaped like a pyramid has 5 faces, 8 edges and 5 vertices: **as many faces as vertices**.")],
  countVEF: [SOL13I, VEF13I, ex("At a corner of a shoe box, 3 edges meet. **10 shoe boxes have 120 edges**.")],
  faces3D: [SOL13I, { heading: "Tracing faces", text: "Trace every flat face of a solid to see its faces: a cube gives 6 squares, a pyramid 1 square and 4 triangles, a cylinder 2 circles, a cone 1 circle, a rectangular prism 6 rectangles. The bottom face is one face only. From the faces you can tell the solid, and then its edges and vertices." }, ex("Tracing every face of 10 dice gives **60 squares**.")],
  tile: [TILE13I, ex("A floor of 7 rows of 10 tiles: **70 tiles cover it**.")],
  countSq: [TILE13I, ex("A sheet of stamps has 6 rows of 7: count by 7s, **42 stamps**. With 9 stamps in each row and 54 in all, **there are 6 rows**.")],
  identifyHTF: [FR13I, NAME13I, ex("A pizza cut into 8 equal slices: **each slice is one eighth, and the whole is 8 eighths**.")],
  makeHTF: [FR13I, CUT13I, ex("A long cake cut into 6 equal strips needs **5 cuts**.")],
  differentWays: [WAYS13I, NAME13I, ex("Two sheets of the same size, one folded into fourths in strips and one in squares: **each fourth is the same size**.")],
  identifyOne: [FR13I, NAME13I, ex("A pie in 6 equal slices with 1 slice eaten: **one sixth is eaten**.")],
  stories: [STORY13I, FR13I, ex("5 friends share a melon equally: **each gets one fifth**.")],
};

/** Grade 2 has no voice: `say` and `speak` are dropped in one place. A quiz never asks the same question twice. */
const silent = (quiz: GkChapter["quiz"]): GkChapter["quiz"] => (rnd) => {
  for (;;) {
    const qs = quiz(rnd).map((q) => { const c = { ...q }; delete c.say; delete c.speak; return c; });
    if (new Set(qs.map((q) => JSON.stringify([q.question, q.answer]))).size === qs.length) return qs;
  }
};
const C = (id: string, intro: IntroPart[], quiz: GkChapter["quiz"]): GkChapter => ({ id: `g2-${id}`, intro, quiz: silent(quiz) });

/** Every Grade 2 chapter. */
export const G2: GkChapter[] = [
  C("1.1.1", T1I.anyOrder, T1.anyOrder), C("1.1.2", T1I.add10, T1.add10), C("1.1.3", T1I.models10, T1.models10), C("1.1.4", T1I.relatedAdd, T1.relatedAdd),
  C("1.1.5", T1I.pics10, T1.pics10), C("1.1.6", T1I.trueAdd20, T1.trueAdd20), C("1.1.7", T1I.countOn20, T1.countOn20),
  C("1.2.1", T1I.doubles, T1.doubles), C("1.2.2", T1I.doublesComplete, T1.doublesComplete), C("1.2.3", T1I.nearDoubles, T1.nearDoubles), C("1.2.4", T1I.doublesModels, T1.doublesModels),
  C("1.3.1", T1I.framesAdd, T1.framesAdd), C("1.3.2", T1I.makeTen, T1.makeTen), C("1.3.3", T1I.add20, T1.add20),
  C("1.4.1", T1I.ways10, T1.ways10), C("1.4.2", T1I.ways20, T1.ways20), C("1.4.3", T1I.complete20, T1.complete20),
  C("1.5.1", T1I.subCountOn, T1.subCountOn), C("1.5.2", T1I.subCountBack, T1.subCountBack), C("1.5.3", T1I.addLines, T1.addLines), C("1.5.4", T1I.subLines, T1.subLines),
  C("1.6.1", T1I.relateAS, T1.relateAS), C("1.6.2", T1I.completeSub, T1.completeSub), C("1.6.3", T1I.relatedSub, T1.relatedSub), C("1.6.4", T1I.families, T1.families), C("1.6.5", T1I.trueSub, T1.trueSub),
  C("1.7.1", T1I.framesSub, T1.framesSub), C("1.7.2", T1I.sub1digit, T1.sub1digit), C("1.7.3", T1I.tenSub, T1.tenSub),
  C("1.8.1", T1I.mixed, T1.mixed), C("1.8.2", T1I.trueMix, T1.trueMix), C("1.8.3", T1I.balance, T1.balance),
  C("1.9.1", T1I.addWords, T1.addWords), C("1.9.2", T1I.subWords, T1.subWords), C("1.9.3", T1I.solveWords, T1.solveWords), C("1.9.4", T1I.modelWords, T1.modelWords), C("1.9.5", T1I.matchWords, T1.matchWords),
  C("1.10.1", T1I.waysMix, T1.waysMix), C("1.10.2", T1I.pics20, T1.pics20), C("1.10.3", T1I.pics18, T1.pics18),
  C("2.1.1", T2I.shapesPar, T2.shapesPar), C("2.1.2", T2I.numbersPar, T2.numbersPar), C("2.1.3", T2I.sumsPar, T2.sumsPar), C("2.1.4", T2I.linePar, T2.linePar),
  C("2.2.1", T2I.par100, T2.par100), C("2.2.2", T2I.select100, T2.select100), C("2.2.3", T2I.beforeAfter, T2.beforeAfter),
  C("2.3.1", T2I.arrAdd10, T2.arrAdd10), C("2.3.2", T2I.arrSent10, T2.arrSent10), C("2.3.3", T2I.arrTwoWays, T2.arrTwoWays),
  C("2.4.1", T2I.arrAdd25, T2.arrAdd25), C("2.4.2", T2I.arrStories, T2.arrStories),
  C("2.5.1", T2I.arrModel, T2.arrModel),
  C("3.1.1", T3I.oneTen, T3.oneTen),
  C("3.2.1", T3I.lineAdd, T3.lineAdd), C("3.2.2", T3I.addTens, T3.addTens),
  C("3.3.1", T3I.breakOne, T3.breakOne), C("3.3.2", T3I.breakTwo, T3.breakTwo),
  C("3.4.1", T3I.compLine, T3.compLine), C("3.4.2", T3I.compAdd, T3.compAdd),
  C("3.5.1", T3I.ways, T3.ways), C("3.5.2", T3I.ioTable, T3.ioTable),
  C("3.6.1", T3I.wordAdd, T3.wordAdd), C("3.6.2", T3I.wordThree, T3.wordThree),
  C("3.7.1", T3I.writeSent, T3.writeSent), C("3.7.2", T3I.picSent, T3.picSent),
  C("4.1.1", T4I.modOne, T4.modOne), C("4.1.2", T4I.modTwo, T4.modTwo), C("4.2.1", T4I.modOneR, T4.modOneR), C("4.2.2", T4I.modTwoR, T4.modTwoR),
  C("4.3.1", T4I.pvNo, T4.pvNo), C("4.3.2", T4I.addNo, T4.addNo), C("4.4.1", T4I.pvR, T4.pvR), C("4.4.2", T4I.addR, T4.addR),
  C("4.5.1", T4I.add100, T4.add100), C("4.5.2", T4I.complete, T4.complete), C("4.6.1", T4I.three, T4.three), C("4.7.1", T4I.four, T4.four),
  C("4.8.1", T4I.word3, T4.word3), C("4.8.2", T4I.word4, T4.word4),
  C("4.9.1", T4I.sent, T4.sent), C("4.9.2", T4I.model, T4.model), C("4.9.3", T4I.situ, T4.situ),
  C("5.1.1", T5I.oneTen, T5.oneTen),
  C("5.2.1", T5I.lineSub, T5.lineSub), C("5.2.2", T5I.subTens, T5.subTens),
  C("5.3.1", T5I.countOn, T5.countOn), C("5.3.2", T5I.relate, T5.relate),
  C("5.4.1", T5I.breakOne, T5.breakOne),
  C("5.5.1", T5I.compLine, T5.compLine), C("5.5.2", T5I.compSub, T5.compSub),
  C("5.6.1", T5I.waysSub, T5.waysSub), C("5.6.2", T5I.ioSub, T5.ioSub),
  C("5.7.1", T5I.wordSub, T5.wordSub),
  C("5.8.1", T5I.writeSub, T5.writeSub), C("5.8.2", T5I.picSub, T5.picSub),
  C("6.1.1", T6I.modOne, T6.modOne), C("6.1.2", T6I.modOneR, T6.modOneR),
  C("6.2.1", T6I.modTwo, T6.modTwo), C("6.2.2", T6I.modTwoR, T6.modTwoR),
  C("6.3.1", T6I.pdOne, T6.pdOne), C("6.3.2", T6I.pdOneR, T6.pdOneR),
  C("6.4.1", T6I.pvNo, T6.pvNo), C("6.4.2", T6I.pvR, T6.pvR), C("6.4.3", T6I.breakTwo, T6.breakTwo), C("6.4.4", T6I.subNo, T6.subNo), C("6.4.5", T6I.subR, T6.subR),
  C("6.5.1", T6I.fromTwo, T6.fromTwo), C("6.5.2", T6I.complete, T6.complete),
  C("6.6.1", T6I.word, T6.word),
  C("6.7.1", T6I.model, T6.model),
  C("7.1.1", T7I.modelsAS, T7.modelsAS), C("7.1.2", T7I.modelsCmp, T7.modelsCmp),
  C("7.2.1", T7I.wordMix, T7.wordMix),
  C("7.3.1", T7I.unknown, T7.unknown),
  C("7.4.1", T7I.two20, T7.two20),
  C("7.5.1", T7I.two100, T7.two100),
  C("7.6.1", T7I.balAdd, T7.balAdd), C("7.6.2", T7I.balSub, T7.balSub),
  C("7.7.1", T7I.balMix, T7.balMix), C("7.7.2", T7I.signs, T7.signs),
  C("7.8.1", T7I.noReg, T7.noReg), C("7.8.2", T7I.writeSent, T7.writeSent),
  C("8.1.1", T8I.coinNames, T8.coinNames), C("8.1.2", T8I.count1, T8.count1),
  C("8.2.1", T8I.addSub1, T8.addSub1), C("8.2.2", T8I.word1, T8.word1), C("8.2.3", T8I.exchange1, T8.exchange1), C("8.2.4", T8I.change1, T8.change1),
  C("8.3.1", T8I.bills, T8.bills),
  C("8.4.1", T8I.changeB, T8.changeB), C("8.4.2", T8I.addSubD, T8.addSubD), C("8.4.3", T8I.wordD, T8.wordD),
  C("8.5.1", T8I.exchange2, T8.exchange2), C("8.5.2", T8I.equal1, T8.equal1), C("8.5.3", T8I.enough1, T8.enough1),
  C("8.6.1", T8I.matchAD, T8.matchAD), C("8.6.2", T8I.readWrite, T8.readWrite), C("8.6.3", T8I.matchDW, T8.matchDW), C("8.6.4", T8I.matchCW, T8.matchCW),
  C("8.7.1", T8I.quarters, T8.quarters), C("8.7.2", T8I.endTime, T8.endTime), C("8.7.3", T8I.endOrLen, T8.endOrLen),
  C("8.8.1", T8I.ampm, T8.ampm), C("8.8.2", T8I.lenAP, T8.lenAP),
  C("9.1.1", T9I.units, T9.units), C("9.1.2", T9I.countTH, T9.countTH),
  C("9.2.1", T9I.models, T9.models), C("9.2.2", T9I.digits, T9.digits),
  C("9.3.1", T9I.values, T9.values), C("9.3.2", T9I.convert, T9.convert),
  C("9.4.1", T9I.expanded, T9.expanded), C("9.4.2", T9I.wordsToDig, T9.wordsToDig), C("9.4.3", T9I.digToWords, T9.digToWords),
  C("9.5.1", T9I.regroup, T9.regroup),
  C("9.6.1", T9I.countOn, T9.countOn), C("9.6.2", T9I.countTens, T9.countTens),
  C("9.7.1", T9I.lines, T9.lines), C("9.7.2", T9I.countFB, T9.countFB), C("9.7.3", T9I.skip, T9.skip),
  C("9.8.1", T9I.compare, T9.compare),
  C("9.9.1", T9I.order, T9.order),
  C("9.10.1", T9I.stories, T9.stories),
  C("10.1.1", T10I.ten100, T10.ten100),
  C("10.2.1", T10I.lines, T10.lines),
  C("10.3.1", T10I.modNo, T10.modNo),
  C("10.4.1", T10I.modR, T10.modR), C("10.4.2", T10I.breakApart, T10.breakApart),
  C("10.5.1", T10I.expanded, T10.expanded), C("10.5.2", T10I.columns, T10.columns), C("10.5.3", T10I.mixed, T10.mixed),
  C("10.6.1", T10I.word, T10.word), C("10.6.2", T10I.complete, T10.complete),
  C("10.7.1", T10I.writeSent, T10.writeSent), C("10.7.2", T10I.balance, T10.balance),
  C("11.1.1", T11I.tens100, T11.tens100),
  C("11.2.1", T11I.breakApart, T11.breakApart), C("11.2.2", T11I.lines, T11.lines),
  C("11.3.1", T11I.modNo, T11.modNo), C("11.3.2", T11I.modR, T11.modR),
  C("11.4.1", T11I.expNo, T11.expNo), C("11.4.2", T11I.expR, T11.expR),
  C("11.5.1", T11I.mixed, T11.mixed), C("11.5.2", T11I.word, T11.word), C("11.5.3", T11I.complete, T11.complete),
  C("11.6.1", T11I.writeSent, T11.writeSent), C("11.6.2", T11I.balance, T11.balance),
  C("12.1.1", T12I.objects, T12.objects), C("12.1.2", T12I.inFt, T12.inFt), C("12.1.3", T12I.estC, T12.estC), C("12.1.4", T12I.diffC, T12.diffC),
  C("12.2.1", T12I.inRuler, T12.inRuler),
  C("12.3.1", T12I.inFtYd, T12.inFtYd),
  C("12.4.1", T12I.toolsC, T12.toolsC),
  C("12.5.1", T12I.cmRuler, T12.cmRuler),
  C("12.6.1", T12I.cmM, T12.cmM), C("12.6.2", T12I.estM, T12.estM),
  C("12.7.1", T12I.toolsM, T12.toolsM), C("12.7.2", T12I.diffM, T12.diffM),
  C("12.8.1", T12I.cmpM, T12.cmpM), C("12.8.2", T12I.rulerCm, T12.rulerCm), C("12.8.3", T12I.cmpC, T12.cmpC), C("12.8.4", T12I.rulerIn, T12.rulerIn),
  C("12.9.1", T12I.precise, T12.precise),
  C("13.1.1", T13I.namePoly, T13.namePoly), C("13.1.2", T13I.countSV, T13.countSV),
  C("13.2.1", T13I.classify, T13.classify), C("13.2.2", T13I.compareSV, T13.compareSV), C("13.2.3", T13I.sort2D, T13.sort2D), C("13.2.4", T13I.squareCorners, T13.squareCorners),
  C("13.3.1", T13I.draw, T13.draw), C("13.3.2", T13I.equalSides, T13.equalSides),
  C("13.4.1", T13I.cubes, T13.cubes), C("13.4.2", T13I.name3D, T13.name3D), C("13.4.3", T13I.countVEF, T13.countVEF), C("13.4.4", T13I.faces3D, T13.faces3D),
  C("13.5.1", T13I.tile, T13.tile), C("13.5.2", T13I.countSq, T13.countSq),
  C("13.6.1", T13I.identifyHTF, T13.identifyHTF), C("13.6.2", T13I.makeHTF, T13.makeHTF),
  C("13.7.1", T13I.differentWays, T13.differentWays), C("13.7.2", T13I.identifyOne, T13.identifyOne),
  C("13.8.1", T13I.stories, T13.stories),
];
