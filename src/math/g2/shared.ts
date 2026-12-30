// Math mode M9, Grade 2: what several Topics share (split from src/math/g2.ts, audit T2).
import { type GkChapter, int, many, MINUS, NAMES, NOUN, type Opt, pick, pickOne, type Rnd, shuffled } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import { COL14, numQ, textQ } from "../g1";
import type { CountPic, Share, Thing } from "../../render/art-count";

export const M = MINUS;

// ---- equations: written, worked out and checked (shared by every Grade 2 Topic) ----
/** "8 + 5 − 3" from 8, 5, −3. */
export const E = (...t: number[]) => t.map((v, i) => (i === 0 ? String(v) : v < 0 ? `${M} ${-v}` : `+ ${v}`)).join(" ");
export const total = (t: number[]) => t.reduce((a, b) => a + b, 0);
/** The value of "8 + 5 − 3" (left to right). */
export const ev = (s: string): number => { const t = s.trim().split(" "); let v = Number(t[0]); for (let i = 1; i < t.length; i += 2) v += (t[i] === "+" ? 1 : -1) * Number(t[i + 1]); return v; };
export const single = (s: string) => !s.trim().includes(" ");
export const fillIn = (eq: string, x: number) => eq.split("___").join(String(x));
export const holds = (eq: string) => { const [l, r] = eq.split(" = "); return ev(l) === ev(r); };
/** What the two sides make: "8 + 7 = 15, not 14." or "8 + 7 = 15, but 5 + 9 = 14." */
export function sides(eq: string): string {
  const [l, r] = eq.split(" = "), lv = ev(l), rv = ev(r);
  return single(r) ? `${l} = ${lv}, not ${r}.` : single(l) ? `${r} = ${rv}, not ${l}.` : `${l} = ${lv}, but ${r} = ${rv}.`;
}
/** A true equation, checked: "8 + 7 = 15." or "8 + 7 = 15 and 6 + 9 = 15: both sides are the same." */
export function checked(eq: string): string { const [l, r] = eq.split(" = "); return single(l) || single(r) ? `${eq}.` : `${l} = ${ev(l)} and ${r} = ${ev(r)}: both sides are the same.`; }
export function solve(eq: string): number { for (let x = 0; x <= 100; x++) if (holds(fillIn(eq, x))) return x; throw new Error(`no answer: ${eq}`); }

/** "You cannot take 6 away from 5." for an equation with a step that would go below zero. */
export function below(eq: string): string | undefined {
  for (const s of eq.split(" = ")) { const t = s.trim().split(" "); let v = Number(t[0]); for (let i = 1; i < t.length; i += 2) { const k = Number(t[i + 1]); if (t[i] !== "+" && k > v) return `You cannot take ${k} away from ${v}.`; v += (t[i] === "+" ? 1 : -1) * k; } }
  return undefined;
}
/** A missing number anywhere in an equation; the question ends with the equation. `pre`: a sentence or a fact before it;
 * `mist`: the likely mistakes, each with what went wrong; `how`: the strategy, said in the right answer. */
export function eqQ(rnd: Rnd, level: Level, eq: string, mist: [number, string][] = [], how = "", pre = "", extra: Partial<Question> = {}, hi = 40): Question {
  const n = solve(eq), f = (o: number) => fillIn(eq, o);
  // numbers below zero come in Grade 6: a wrong number that would take away too much says so instead
  const say = (o: number) => below(f(o)) ?? sides(f(o));
  const cands = [...mist.map(([o, t]) => [o, `${t} ${say(o)}`]), ...shuffled(rnd, [n + 1, n - 1, n + 2, n - 2, n + 3, n - 3]).map((o) => [o, `With ${o}: ${say(o)}`])];
  return numQ(level, pre ? `${pre} ${eq}` : eq, n, cands, `${n}. ${how ? `${how} ` : ""}${checked(f(n))}`, { shuffle: true, ...extra }, hi);
}
/** One true equation among false ones (or, with `notTrue`, one false among true ones). */
export function trueQ(level: Level, question: string, right: string, others: string[], notTrue = false): Question {
  if (holds(right) === notTrue) throw new Error(`trueQ: ${right}`);
  const wrong = others.filter((o) => holds(o) === notTrue && o !== right).map((o) => [o, notTrue ? `This one is true: ${checked(o)}` : `This one is false: ${sides(o)}`]);
  return textQ(level, question, right, wrong, notTrue ? `${right}. It is false: ${sides(right)}` : `${right}. It is true: ${checked(right)}`);
}

// ---- numbers by level ----
export const lv = (i: number) => Math.floor(i / 2);

// ---- pictures ----
export const PICT: Thing[] = ["star", "heart", "coin", "mooncake", "lantern"];
export const nm = (t: Thing, n: number) => NOUN[t][n === 1 ? 0 : 1];
/** Things in rows, one kind a row. */
export const rowsPic = (ts: Thing[], ns: number[]): CountPic => ({ kind: "group", rows: ns.map((n, i) => many(n, ts[i])), bg: "card" });
export const open = (start: number, steps: number[], o: { end?: boolean; askStep?: number; hide?: number[] } = {}): CountPic => ({ kind: "open", start, steps, ...o });


// ---- adding in any order, three and four numbers ----
/** All the orders of three different numbers but the one given. */
export const orders = (t: number[]) => [[t[0], t[2], t[1]], [t[1], t[0], t[2]], [t[1], t[2], t[0]], [t[2], t[0], t[1]], [t[2], t[1], t[0]]];
/** "Which has the same sum as 8 + 6 + 2?" (two of the numbers already added) */
export function madeSame1(rnd: Rnd, level: Level, t: number[]): Question {
  const s = total(t), i = int(rnd, 0, t.length - 1), rest = s - t[i], right = rnd() < 0.5 ? `${rest} + ${t[i]}` : `${t[i]} + ${rest}`, two = t.filter((_, k) => k !== i);
  const wrong = [...t.filter((x) => x !== t[i]), t[i] + 1, t[i] - 1, t[i] + 2].filter((x) => x > 0).map((x) => [`${rest} + ${x}`, `${rest} + ${x} = ${rest + x}, not ${s}.`]);
  return textQ(level, `Which has the same sum as ${E(...t)}?`, right, shuffled(rnd, wrong), `${right}. Add ${E(...two)} first: ${rest}. Then ${right} = ${s}.`);
}

// ---- Grade 2 story sentences (pedagogical rule 6: none of Kindergarten's or Grade 1's) ----
export const OBJ: [string, string][] = [["marble", "marbles"], ["stamp", "stamps"], ["bead", "beads"], ["kite", "kites"], ["paper boat", "paper boats"], ["book", "books"]];
export const COLOURED: [string, string][] = [["marble", "marbles"], ["bead", "beads"], ["kite", "kites"], ["paper boat", "paper boats"]];
interface Story2 { q: string; eq: string; pic: CountPic; how: string }
export type Kind = "addTo" | "together" | "change" | "start" | "apart" | "takeFrom" | "fell" | "startTake" | "fewer" | "moreBig" | "moreSmall" | "twoAdd" | "bag" | "redBlue" | "giveTwo" | "inAll" | "three";
/** A story of the given kind with its numbers (the unknown is never given). */
export function story(rnd: Rnd, kind: Kind, x: number, y: number, z = 0): Story2 {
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

export const dT = (n: number) => Math.floor(n / 10), dO = (n: number) => n % 10;
export const tensW = (k: number) => `${k} ${k === 1 ? "ten" : "tens"}`, onesW = (k: number) => `${k} ${k === 1 ? "one" : "ones"}`;
/** Two different two-digit numbers (no tens), the sum in [s0, s1]; `carry`: the ones make a new ten (true), never (false)
 * or either. */
export function two(rnd: Rnd, [s0, s1]: [number, number], carry?: boolean, lo = 12): [number, number] {
  for (;;) {
    const a = int(rnd, lo, 88), b = int(rnd, lo, 88), s = a + b;
    if (s < s0 || s > s1 || !dO(a) || !dO(b) || a === b) continue;
    if (carry !== undefined && (dO(a) + dO(b) >= 10) !== carry) continue;
    return [a, b];
  }
}
export const termsOf = (s: string) => s.split(" ").filter((_, i) => i % 2 === 0).map(Number);

// ---- 3-6: stories with two-digit numbers, and with three one-digit numbers ----
/** A Grade 2 story (Topic 1's sentences) with two-digit numbers. */
export function story3(rnd: Rnd, level: Level, kind: Kind, x: number, y: number, z: number, withPic: boolean): Question {
  const st = story(rnd, kind, x, y, z), n = solve(st.eq), nums = (st.q.match(/\d+/g) ?? []).map(Number), [p, q] = [nums[0], nums[1]], done = fillIn(st.eq, n);
  const two = kind === "inAll" || kind === "three", first = kind === "inAll" ? x + y : x + y;
  const cands: [number, string][] = [
    ...(two ? [[first, "That is only the first step; there is one more step to do."] as [number, string]] : []),
    ...(kind === "start" || kind === "change" ? [[p + q, `${p} + ${q} = ${p + q}: adding the numbers you see does not fit this story.`] as [number, string]] : [[Math.abs(p - q), `${Math.max(p, q)} ${M} ${Math.min(p, q)} = ${Math.abs(p - q)}: taking away does not fit this story.`] as [number, string]]),
    [n - 10, `${offW(n - 10, n)}. ${dO(p) + dO(q) >= 10 && kind !== "start" && kind !== "change" ? "The ones make a new ten" : "Check it in the equation"}: ${sides(fillIn(st.eq, n - 10))}`], [n + 10, `${offW(n + 10, n)}. Check it in the equation: ${sides(fillIn(st.eq, n + 10))}`], [n + 1, `${offW(n + 1, n)}. Check it in the equation: ${sides(fillIn(st.eq, n + 1))}`], [n - 1, `${offW(n - 1, n)}. Check it in the equation: ${sides(fillIn(st.eq, n - 1))}`],
  ];
  return numQ(level, st.q, n, cands.filter(([o]) => o !== n), `${n}. ${st.how}${checked(done)}`, { shuffle: true, ...(withPic ? { pic: st.pic } : {}) }, 100);
}
const COL3 = ["red", "blue", "green"];
/** "Mei has 7 red beads, 9 blue beads and 8 green beads. How many beads does Mei have in all?" (or which sentence tells it). */
export function threeStory(rnd: Rnd, level: Level, l: number[], sentence: boolean): Question {
  const N = pick(rnd, NAMES), O = pick(rnd, COLOURED)[1], s = total(l), q = `${N} has ${l.map((v, j) => `${v} ${COL3[j]} ${O}`).join(", ").replace(/, ([^,]+)$/, " and $1")}.`;
  if (!sentence) return numQ(level, `${q} How many ${O} does ${N} have in all?`, s, shuffled(rnd, [[l[0] + l[1], `That leaves out the ${l[2]} green ${O}.`], [l[1] + l[2], `That leaves out the ${l[0]} red ${O}.`], [s + 1, `${E(...l)} = ${s}, not ${s + 1}.`], [s - 1, `${E(...l)} = ${s}, not ${s - 1}.`], [s + 10, `${E(...l)} = ${s}, not ${s + 10}.`]]), `${s}. ${E(...l)} = ${s}.`, {}, 100);
  const R = `${E(...l)} = ${s}`;
  return textQ(level, `${q} Which addition sentence tells the story?`, R, shuffled(rnd, [[`${E(l[0], l[1])} = ${l[0] + l[1]}`, `That leaves out the ${l[2]} green ${O}.`], [`${E(...l)} = ${s + 1}`, `${E(...l)} = ${s}, not ${s + 1}.`], [`${E(...l)} = ${s - 1}`, `${E(...l)} = ${s}, not ${s - 1}.`], [`${E(l[0], l[1], l[2] + 1)} = ${s + 1}`, `There are ${l[2]} green ${O}, not ${l[2] + 1}.`]]), `${R}. Add the three colors.`);
}
/** "Kai has 9 red marbles, some blue marbles and 7 green marbles: 23 in all. How many blue marbles does Kai have?" */
export function threeMiss(rnd: Rnd, level: Level, l: number[]): Question {
  const N = pick(rnd, NAMES), O = pick(rnd, COLOURED)[1], s = total(l), y = l[1];
  return numQ(level, `${N} has ${l[0]} red ${O}, some blue ${O} and ${l[2]} green ${O}, ${s} ${O} in all. How many blue ${O} does ${N} have?`, y, shuffled(rnd, [[s - l[0], `That leaves out the ${l[2]} green ${O}.`], [s - l[2], `That leaves out the ${l[0]} red ${O}.`], [y + 1, `${l[0]} + ${y + 1} + ${l[2]} = ${s + 1}, not ${s}.`], [y - 1, `${l[0]} + ${y - 1} + ${l[2]} = ${s - 1}, not ${s}.`], [y + 2, `${l[0]} + ${y + 2} + ${l[2]} = ${s + 2}, not ${s}.`]]),
    `${y}. ${l[0]} + ${l[2]} = ${l[0] + l[2]}, and ${l[0] + l[2]} + ${y} = ${s}.`, {}, 100);
}
/** "Which addition sentence describes the …?" for a picture: its numbers from the picture, the sum worked out. */
export function picSent(rnd: Rnd, level: Level, what: string, ps: number[], pic: CountPic, near: [number, number][] = []): Question {
  const s = total(ps), R = `${E(...ps)} = ${s}`, ch = (j: number, d: number) => ps.map((v, i) => (i === j ? v + d : v));
  const cands: [string, string][] = [
    ...near.map(([j, d]): [string, string] => [`${E(...ch(j, d))} = ${s + d}`, `The ${what} ${what === "blocks" ? "show" : "shows"} ${ps[j]}, not ${ps[j] + d}.`]),
    [`${E(...ps)} = ${s - 10}`, `${E(...ps)} = ${s}, not ${s - 10}.`], [`${E(...ps)} = ${s + 10}`, `${E(...ps)} = ${s}, not ${s + 10}.`], [`${E(...ps)} = ${s + 1}`, `${E(...ps)} = ${s}, not ${s + 1}.`],
    ...(ps.length > 2 ? [[`${E(ps[0], ps[1])} = ${ps[0] + ps[1]}`, `That leaves out the ${ps[2]}.`] as [string, string]] : []),
  ];
  return textQ(level, `Which addition sentence describes the ${what}?`, R, shuffled(rnd, cands).filter(([o]) => o !== R && !o.includes("-")), `${R}. ${what === "blocks" ? `Count the rods and the cubes: ${E(...ps)} = ${s}.` : `${E(...ps)} = ${s}.`}`, { pic });
}
export const blocksOf = (a: number, b: number): CountPic => ({ kind: "blocks2", a: [dT(a), dO(a)], b: [dT(b), dO(b)], op: "+" });
/** P4: how far a wrong story answer is from the right one. */
export const offW = (v: number, n: number) => { const d = v - n, a = Math.abs(d); return `That is ${a === 1 ? "one" : a === 10 ? "a ten" : a} too ${d > 0 ? "big" : "small"}`; };
export const re9 = <T>(f: () => T | undefined): T => { for (;;) { const x = f(); if (x !== undefined) return x; } };
/** A number question (answers shuffled): the right number and the first 3 usable mistakes. */
export const nq9 = (level: Level, question: string, n: number, cands: [number, string][], right: string, extra: Partial<Question> = {}, hi = 1000) =>
  numQ(level, question, n, [...cands, ...[n + 1, n - 1, n + 2, n - 2, n + 3].map((x): [number, string] => [x, `Check each step again. ${right.replace(/^\d+\. /, "")}`])], right, { shuffle: true, ...extra }, hi);
/** A three-digit number from lo to hi with the test `ok`. */
export const num9 = (rnd: Rnd, lo: number, hi: number, ok: (n: number) => boolean = () => true) => re9(() => { const n = int(rnd, lo, hi); return ok(n) ? n : undefined; });

export type P13 = [number, number][];
export const shareP13 = (s: Share): CountPic => ({ kind: "share", s });
/** Strips (fractions adding to 1) of a w × h rectangle, side by side (`across`) or one under the other. */
export const strips13 = (w: number, h: number, fr: number[], across: boolean): P13[] => { let a = 0; return fr.map((f) => { const b = a + f, p: P13 = across ? [[a * w, 0], [b * w, 0], [b * w, h], [a * w, h]] : [[0, a * h], [w, a * h], [w, b * h], [0, b * h]]; a = b; return p; }); };
/** Unequal shares that look like cuts (no two neighbors alike). */
const UNEQ13: Record<number, number[][]> = { 2: [[0.3, 0.7], [0.35, 0.65]], 3: [[0.2, 0.3, 0.5], [0.25, 0.5, 0.25], [0.45, 0.2, 0.35]], 4: [[0.1, 0.2, 0.3, 0.4], [0.25, 0.4, 0.2, 0.15], [0.15, 0.35, 0.15, 0.35]] };
const ANG13: Record<number, number[][]> = { 2: [[140, 220], [110, 250]], 3: [[80, 120, 160], [70, 150, 140]], 4: [[60, 90, 120, 90], [50, 130, 70, 110]] };
/** n parts of a circle (equal or not), from the top. */
export const sect13 = (angles: number[]): [number, number][] => { let a = -90; return angles.map((d) => { const p: [number, number] = [a, a + d]; a += d; return p; }); };
/** A shape cut into n parts, equal or not: a rectangle or a square in strips, a square in 4 small squares, a circle. */
export function cut13(rnd: Rnd, n: number, fair: boolean, forms: ("rect" | "square" | "circle")[] = ["rect", "square", "circle"]): Share {
  const f = pick(rnd, forms);
  if (f === "circle") return { shape: "circle", parts: sect13(fair ? Array.from({ length: n }, () => 360 / n) : pick(rnd, ANG13[n])) };
  const [w, h] = f === "square" ? [n === 3 ? 6 : 4, n === 3 ? 6 : 4] : pick(rnd, [[6, 3], [3, 6], [8, 4], [6, 4]] as [number, number][]);
  if (fair && n === 4 && rnd() < 0.4) return { shape: "rect", w, h, parts: [[[0, 0], [w / 2, 0], [w / 2, h / 2], [0, h / 2]], [[w / 2, 0], [w, 0], [w, h / 2], [w / 2, h / 2]], [[0, h / 2], [w / 2, h / 2], [w / 2, h], [0, h]], [[w / 2, h / 2], [w, h / 2], [w, h], [w / 2, h]]] };
  return { shape: "rect", w, h, parts: strips13(w, h, fair ? Array.from({ length: n }, () => 1 / n) : pick(rnd, UNEQ13[n]), rnd() < 0.5) };
}
/** Thirds of a 3 × 3 square and fourths of a 4 × 2 rectangle in different ways (all fair), and look-alikes that are not. */
export const WAYS13: Record<number, { w: number; h: number; fair: P13[][]; not: P13[][] }> = {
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
export const way13 = (rnd: Rnd, n: 3 | 4, fair: boolean, i?: number): Share => { const W = WAYS13[n], l = fair ? W.fair : W.not; return { shape: "rect", w: W.w, h: W.h, parts: flipW13(l[i ?? int(rnd, 0, l.length - 1)], W.w, W.h, int(rnd, 0, 3)) }; };
/** A question whose 4 answers are shapes cut into parts (each of its own color). */
export function pickShare13(rnd: Rnd, level: Level, question: string, right: Share, why: string, wrongs: [Share, string][], extra: Partial<Question> = {}): Question {
  const cs = shuffled(rnd, [0, 1, 2, 3, 4, 5]);
  const opt = (s: Share, i: number, ok: boolean, w: string): Opt => ({ label: `the ${COL14[cs[i]]} shape`, pic: shareP13({ ...s, c: cs[i] } as Share), ok, why: w });
  return pickOne(rnd, level, question, [opt(right, 0, true, why), ...wrongs.slice(0, 3).map(([s, w], i) => opt(s, i + 1, false, w))], extra);
}
export const sh13 = (s: Share, shade: number[]): Share => ({ ...s, shade } as Share);

/** Grade 2 has no voice: `say` and `speak` are dropped in one place. A quiz never asks the same question twice. */
const silent = (quiz: GkChapter["quiz"]): GkChapter["quiz"] => (rnd) => {
  for (;;) {
    const qs = quiz(rnd).map((q) => { const c = { ...q }; delete c.say; delete c.speak; return c; });
    if (new Set(qs.map((q) => JSON.stringify([q.question, q.answer]))).size === qs.length) return qs;
  }
};
export const C = (id: string, intro: IntroPart[], quiz: GkChapter["quiz"]): GkChapter => ({ id: `g2-${id}`, intro, quiz: silent(quiz) });
