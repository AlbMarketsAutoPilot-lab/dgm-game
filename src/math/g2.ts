// Math mode M9: Grade 2 (docs/prompts/MathMode.md, Step M9; prompt docs/prompts/MathMode_M9_G2.md). Same method as
// Kindergarten and Grade 1: every chapter has a generator, its pictures drawn from its numbers, and the tests work every
// answer out again (test/math-g2.test.ts). No audio in Grade 2 (children read): no question has `say` or `speak`. Owner,
// 3 Dec 2026: word problems use generators, like Kindergarten and Grade 1 (fixed Grade 2 story sentences, only names,
// things and numbers change). Set 1 of each chapter (data/math/g2/<number>.json, written by tools/math/make-gk.mjs) is its
// generator with seed 1. Each chapter goes past Grade 1 (pedagogical rule 2): two steps, three and four numbers,
// equations with numbers on both sides, strategies chosen and checked, mistakes explained, open number lines and bar
// diagrams as models (Common Core 2.OA.A.1, 2.OA.B.2, 2.NBT.B.6).
import type { IntroPart, Level, Question } from "./course";
import type { CountPic, CubeColour, Thing } from "../render/art-count";
import { type GkChapter, type Opt, type Rnd, NOUN, NAMES, MINUS, make, six, pick, int, shuffled, many, cap, ex, pickOne } from "./gk";
import { numQ, textQ } from "./g1";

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
function solve(eq: string): number { for (let x = 0; x <= 40; x++) if (holds(fillIn(eq, x))) return x; throw new Error(`no answer: ${eq}`); }

/** A missing number anywhere in an equation; the question ends with the equation. `pre`: a sentence or a fact before it;
 * `mist`: the likely mistakes, each with what went wrong; `how`: the strategy, said in the right answer. */
function eqQ(rnd: Rnd, level: Level, eq: string, mist: [number, string][] = [], how = "", pre = "", extra: Partial<Question> = {}): Question {
  const n = solve(eq), f = (o: number) => fillIn(eq, o);
  const cands = [...mist.map(([o, t]) => [o, `${t} ${sides(f(o))}`]), ...shuffled(rnd, [n + 1, n - 1, n + 2, n - 2, n + 3, n - 3]).map((o) => [o, `With ${o}: ${sides(f(o))}`])];
  return numQ(level, pre ? `${pre} ${eq}` : eq, n, cands, `${n}. ${how ? `${how} ` : ""}${checked(f(n))}`, { shuffle: true, ...extra }, 40);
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
const open = (start: number, steps: number[], o: { end?: boolean; askStep?: number } = {}): CountPic => ({ kind: "open", start, steps, ...o });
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
];
