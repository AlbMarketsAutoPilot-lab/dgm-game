// Math mode M9, Grade 3 Topic 1
// ==== Topic 1: Understand Multiplication and Division of Whole Numbers. Grade 1 Topic 16 adds the rows of arrays; Grade 2
// Topic 2 adds equal rows to 25, and Grade 2 Topic 16 writes × and ÷ for the first time: equal groups on trays, arrays
// turned around, sharing and grouping division, repeated subtraction as back jumps, groups and divisions up to 8 × 8 (most
// at most 48). Topic 1 goes further (Common Core 3.OA.A.1-4, 3.OA.B.5-6, 3.OA.C.7): facts to 10 × 10 (a 9 or a 10 in most
// questions), the unknown in every place (___ × 9 = 72, 63 ÷ ___ = 9, ___ ÷ 7 = 8), multiplication as jumps on a number
// line, expressions as well as sentences, two sentences for one array (4 × 9 = 9 × 4), splitting an array into two
// (2 × 8 + 4 × 8), a group added to or taken from a product, two-step stories (groups and some more, sharing what is
// left, sharing among oneself and friends), comparing two products or two quotients, and choosing × or ÷ for a story.
// Lesson 1-6 keeps one factor at most 5, as its title says. Grade 3's own story sentences; the introductions use 11s and
// 12s and products past 100, so no question is answered there. ====
import type { CountPic, Thing } from "../../render/art-count";
import { cap, ex, type GkChapter, int, NAMES, type Opt, pick, pickOne, type Rnd, shuffled, six } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import { textQ } from "../g1";
import { arr, C, D, gp, kn, lineBack, lineUp, M, nm, nq, PICT, re, rep, skip, subs, X } from "./shared";

/** Story groups: [one container, many containers, one thing, many things]. */
const BOX: [string, string, string, string][] = [["crate", "crates", "pear", "pears"], ["shelf", "shelves", "book", "books"], ["box", "boxes", "crayon", "crayons"],
  ["plate", "plates", "dumpling", "dumplings"], ["page", "pages", "photo", "photos"], ["net", "nets", "ball", "balls"]];
/** Things set out in rows. */
const ROWS: [string, string][] = [["chair", "chairs"], ["desk", "desks"], ["tree", "trees"], ["tile", "tiles"], ["seat", "seats"], ["plant", "plants"]];
const two = (rnd: Rnd) => shuffled(rnd, NAMES).slice(0, 2);
const T = (rnd: Rnd) => pick(rnd, PICT);
const P = (t: Thing) => nm(t, 2);

// ---- 1-1: counting equal groups ----
/** "How many trays are there, and how many stars are on each tray?" */
function cntGK(rnd: Rnd, level: Level): Question {
  const t = T(rnd), [k, n] = kn(rnd, [3, 6], [6, 9]), A = (a: number, b: number) => `${a} trays of ${b}`, why = `Count the trays: ${k}. Count one tray: ${n}. ${k} trays of ${n} is ${k} ${X} ${n} = ${k * n}.`;
  return textQ(level, `How many trays are there, and how many ${P(t)} are on each tray?`, A(k, n), [[A(n, k), `That swaps the trays and the ${P(t)} on one tray. ${why}`], [A(k + 1, n), `There is no tray more. ${why}`],
    [A(k, n + 1), `Each tray has ${n}, not ${n + 1}. ${why}`], [A(k, n - 1), `Each tray has ${n}, not ${n - 1}. ${why}`]], `${A(k, n)}. ${why}`, { pic: gp(t, k, n) });
}
/** "How many hearts are on the trays in all? Count by 7s." */
function cntAll(rnd: Rnd, level: Level): Question {
  const t = T(rnd), [k, n] = kn(rnd, [4, 6], [6, 9]), s = k * n, why = `${k} trays of ${n}: count by ${n}s, ${skip(n, k)}.`;
  return nq(level, `How many ${P(t)} are on the trays in all? Count by ${n}s.`, s, [[k + n, `The trays and one tray are not added: count by ${n}s. ${why}`], [s - n, `One tray was missed. ${why}`], [s + n, `One tray was counted twice. ${why}`], [k * (n + 1), `Each tray has ${n}, not ${n + 1}. ${why}`]], `${s}. ${why}`, { pic: gp(t, k, n) });
}
/** "How many coins are there in all, on the trays and below them?" */
function cntLoose(rnd: Rnd, level: Level): Question {
  const t = T(rnd), [k, n] = kn(rnd, [3, 5], [6, 9]), l = int(rnd, 2, 5), s = k * n + l, why = `${k} trays of ${n}: ${k} ${X} ${n} = ${k * n}. Then ${l} more below: ${k * n} + ${l} = ${s}.`;
  return nq(level, `How many ${P(t)} are there in all, on the trays and below them?`, s, [[k * n, `The ${l} below the trays count too. ${why}`], [(k + 1) * n, `The ${l} below are not a full tray. ${why}`], [k + n + l, `Do not add one tray: count every tray. ${why}`], [s + n, `One tray was counted twice. ${why}`]], `${s}. ${why}`, { pic: gp(t, k, n, l) });
}
/** "Mei counts by 7s: 7, 14, 21, … and stops at 56. How many groups of 7 has she counted?" */
function skipStop(rnd: Rnd, level: Level): Question {
  const [k, n] = kn(rnd, [5, 9], [6, 10]), s = k * n, who = pick(rnd, NAMES), why = `Each number said is one more group of ${n}: ${skip(n, k)}. That is ${k} numbers, so ${k} groups.`;
  return nq(level, `${who} counts by ${n}s: ${n}, ${2 * n}, ${3 * n}, … and stops at ${s}. How many groups of ${n} has ${who} counted?`, k, [[n, `${n} is the size of each group. ${why}`], [s - n, `Do not take ${n} from ${s}: count the numbers said. ${why}`], [k - 1, `The first ${n} is a group too. ${why}`], [k + 1, `Do not count 0. ${why}`]], `${k}. ${why}`);
}
/** "Kai has 5 boxes of 8 crayons and 3 more boxes of 8 crayons. How many crayons are there in all?" */
function addGroups(rnd: Rnd, level: Level): Question {
  const g = pick(rnd, BOX), who = pick(rnd, NAMES), [a, b, n] = re(() => { const a = int(rnd, 3, 6), b = int(rnd, 2, 4), n = int(rnd, 6, 9); return (a + b) * n <= 100 && a !== b && a + b !== n ? [a, b, n] : undefined; });
  const s = (a + b) * n, why = `${a} ${g[1]} and ${b} more ${g[1]} are ${a + b} ${g[1]} of ${n}: ${a + b} ${X} ${n} = ${s}.`;
  return nq(level, `${who} has ${a} ${g[1]} of ${n} ${g[3]} and ${b} more ${g[1]} of ${n} ${g[3]}. How many ${g[3]} are there in all?`, s, [[a * n + b, `The ${b} more ${g[1]} hold ${n} ${g[3]} each, not 1. ${why}`], [a * n, `The ${b} more ${g[1]} count too. ${why}`], [a + b + n, `Do not add the numbers: multiply the ${g[1]} by ${n}. ${why}`], [s + n, `There are ${a + b} ${g[1]}, not ${a + b + 1}. ${why}`]], `${s}. ${why}`);
}
/** "6 plates hold 7 dumplings each. Then 1 more dumpling goes on each plate. How many dumplings are there now?" */
function growEach(rnd: Rnd, level: Level): Question {
  const g = pick(rnd, BOX), [k, n] = re(() => { const k = int(rnd, 4, 8), n = int(rnd, 5, 9); return k !== n && k !== n + 1 && k * (n + 1) <= 100 ? [k, n] as [number, number] : undefined; }), r = k * (n + 1);
  const why = `Now each of the ${k} ${g[1]} holds ${n + 1}: ${k} ${X} ${n + 1} = ${r}. That is ${k * n} and ${k} more.`;
  return nq(level, `${k} ${g[1]} hold ${n} ${g[3]} each. Then 1 more ${g[2]} goes on each ${g[0]}. How many ${g[3]} are there now?`, r, [[k * n + 1, `Each ${g[0]} gets 1 more, so ${k} more come, not 1. ${why}`], [k * n, `That is before the new ${g[3]}. ${why}`], [(k + 1) * n, `No new ${g[0]} comes: each ${g[0]} grows. ${why}`], [r + n, why]], `${r}. ${why}`);
}

// ---- 1-1: addition and multiplication ----
/** "The trays show 8 + 8 + 8. Which multiplication is the same?" */
function picMul(rnd: Rnd, level: Level): Question {
  const t = T(rnd), [k, n] = kn(rnd, [3, 4], [6, 9]), why = `${n} is added ${k} times, one for each tray: ${k} ${X} ${n} = ${k * n}.`;
  return textQ(level, `The trays show ${rep(n, k)}. Which multiplication is the same?`, `${k} ${X} ${n}`, [[`${n} ${X} ${n}`, `There are ${k} trays, not ${n}. ${why}`], [`${k + 1} ${X} ${n}`, `Count the ${n}s again: there are ${k}. ${why}`], [`${k} ${X} ${n + 1}`, `Each tray has ${n}, not ${n + 1}. ${why}`], [`${k} ${X} ${n - 1}`, `Each tray has ${n}, not ${n - 1}. ${why}`]], `${k} ${X} ${n}. ${why}`, { pic: gp(t, k, n) });
}
/** "9 + 9 + 9 + 9 + 9 + 9 adds 9 again and again. Which multiplication has the same total?" */
function mulOfAdd(rnd: Rnd, level: Level): Question {
  const [k, n] = kn(rnd, [5, 7], [6, 10]), why = `${n} is added ${k} times: ${k} groups of ${n}, ${k} ${X} ${n} = ${k * n}.`;
  return textQ(level, `${rep(n, k)} adds ${n} again and again. Which multiplication has the same total?`, `${k} ${X} ${n}`, [[`${k - 1} ${X} ${n}`, `Count the ${n}s again: there are ${k}. ${why}`], [`${n} ${X} ${n}`, `${n} is added ${k} times, not ${n} times. ${why}`], [`${k + 1} ${X} ${n}`, `Count the ${n}s again: there are ${k}. ${why}`], [`${k} ${X} ${k}`, `The number added is ${n}. ${why}`]], `${k} ${X} ${n}. ${why}`);
}
/** "Which addition has the same total as 4 × 9?" */
function addOfMul(rnd: Rnd, level: Level): Question {
  const [k, n] = kn(rnd, [3, 4], [8, 10]), why = `${k} ${X} ${n} is ${k} groups of ${n}: write ${n} as an addend ${k} times, ${rep(n, k)} = ${k * n}.`;
  return textQ(level, `Which addition has the same total as ${k} ${X} ${n}?`, rep(n, k), [[`${k} + ${n}`, `That is ${k + n}, not ${k} groups of ${n}. ${why}`], [rep(n, k - 1), `That is ${k - 1} groups, one too few. ${why}`], [rep(n, k + 1), `That is ${k + 1} groups, one too many. ${why}`]], `${rep(n, k)}. ${why}`);
}
/** "7 + 7 + 7 + 7 + 7 = 35. Use it to find 6 × 7." (one group more or less) */
function oneMoreAdd(rnd: Rnd, level: Level): Question {
  const [k, n] = kn(rnd, [4, 6], [6, 9]), s = k * n, up = rnd() < 0.5, k2 = up ? k + 1 : k - 1, r = k2 * n, why = `${rep(n, k)} is ${k} ${X} ${n}. ${k2} ${X} ${n} has one group ${up ? "more" : "less"}: ${s} ${up ? "+" : M} ${n} = ${r}.`;
  return nq(level, `${rep(n, k)} = ${s}. Use it to find ${k2} ${X} ${n}.`, r, [[up ? s + 1 : s - 1, `One group ${up ? "more adds" : "less takes away"} ${n}, not 1. ${why}`], [s, `The number of groups changed. ${why}`], [up ? s + k2 : s - k, `${up ? "Add" : "Take away"} a group of ${n}, not ${up ? k2 : k}. ${why}`], [up ? s + 2 * n : s - 2 * n, `That is two groups ${up ? "more" : "less"}. ${why}`]], `${r}. ${why}`);
}
/** "Lea adds 8 again and again: 8 + 8 + … = 72. Which multiplication sentence shows it?" */
function saysMul(rnd: Rnd, level: Level): Question {
  const [k, n] = kn(rnd, [6, 9], [6, 10]), s = k * n, who = pick(rnd, NAMES), why = `Count by ${n}s to ${s}: ${skip(n, k)}. ${n} is added ${k} times, so ${k} ${X} ${n} = ${s}.`;
  return textQ(level, `${who} adds ${n} again and again: ${n} + ${n} + … = ${s}. Which multiplication sentence shows it?`, `${k} ${X} ${n} = ${s}`, [[`${k - 1} ${X} ${n} = ${s}`, `${k - 1} ${X} ${n} is ${(k - 1) * n}. ${why}`], [`${n} ${X} ${n} = ${s}`, `${n} ${X} ${n} is ${n * n}. ${why}`], [`${k + 1} ${X} ${n} = ${s}`, `${k + 1} ${X} ${n} is ${(k + 1) * n}. ${why}`], [`${k} ${X} ${n + 1} = ${s}`, `${k} ${X} ${n + 1} is ${k * (n + 1)}. ${why}`]], `${k} ${X} ${n} = ${s}. ${why}`);
}
/** "5 × 8 + 8 + 8 = ___ × 8" (groups added) or "6 × 9 − 9 = ___ × 9" (a group taken away) */
function blankGrp(rnd: Rnd, level: Level, more: boolean): Question {
  const n = int(rnd, 6, 9), b = more ? int(rnd, 2, 3) : 1, a = re(() => { const a = int(rnd, 4, 8); return (more ? (a + b) * n : a * n) <= 100 && a !== n && a + b !== n && a - 1 !== n ? a : undefined; });
  const r = more ? a + b : a - 1, eq = more ? `${a} ${X} ${n} + ${rep(n, b)} = ___ ${X} ${n}` : `${a} ${X} ${n} ${M} ${n} = ___ ${X} ${n}`;
  const why = more ? `${a} groups of ${n} and ${b} more groups of ${n} make ${r} groups of ${n}: ${a * n} + ${b * n} = ${r * n} = ${r} ${X} ${n}.` : `${a} groups of ${n}, one group taken away, leave ${r} groups: ${a * n} ${M} ${n} = ${r * n} = ${r} ${X} ${n}.`;
  return nq(level, `What number goes in the blank? ${eq}`, r, [[a, `The ${more ? "added" : "taken"} ${more && b > 1 ? "groups change" : "group changes"} the number of groups. ${why}`], [r * n, `${r * n} is the total; the blank is how many groups. ${why}`], [n, `${n} is the size of each group. ${why}`], [more ? a + 1 : a - 2, why]], `${r}. ${why}`);
}

// ---- 1-1: equal-group stories (Grade 3's own story sentences) ----
/** "A shop has 4 crates. Each crate holds 9 pears. How many pears does the shop have?" */
function stEach(rnd: Rnd, level: Level): Question {
  const g = pick(rnd, BOX), [k, n] = kn(rnd, [3, 6], [6, 10]), s = k * n, why = `${k} ${g[1]} of ${n}: ${k} ${X} ${n} = ${s} (${skip(n, k)}).`;
  return nq(level, `A shop has ${k} ${g[1]}. Each ${g[0]} holds ${n} ${g[3]}. How many ${g[3]} does the shop have?`, s, [[k + n, `Equal groups: multiply, do not add. ${why}`], [s - n, `One ${g[0]} was missed. ${why}`], [s + n, `There are ${k} ${g[1]}, not ${k + 1}. ${why}`], [k * (n - 1), `Each ${g[0]} holds ${n}, not ${n - 1}. ${why}`]], `${s}. ${why}`);
}
/** "Sam fills 6 boxes with 8 crayons in each. Which multiplication finds how many crayons there are?" */
function stWhich(rnd: Rnd, level: Level): Question {
  const g = pick(rnd, BOX), [k, n] = kn(rnd, [3, 8], [6, 10]), who = pick(rnd, NAMES), why = `${k} ${g[1]} with ${n} in each: ${k} groups of ${n}, ${k} ${X} ${n} = ${k * n}.`;
  return textQ(level, `${who} fills ${k} ${g[1]} with ${n} ${g[3]} in each. Which multiplication finds how many ${g[3]} there are?`, `${k} ${X} ${n}`, [[`${k} + ${n}`, `Equal groups: multiply, do not add. ${why}`], [`${n} ${X} ${n}`, `There are ${k} ${g[1]}, not ${n}. ${why}`], [`${k + 1} ${X} ${n}`, `There are ${k} ${g[1]}, not ${k + 1}. ${why}`], [`${k - 1} ${X} ${n}`, `There are ${k} ${g[1]}, not ${k - 1}. ${why}`]], `${k} ${X} ${n}. ${why}`);
}
/** "Tao buys 5 packs of 8 cards. A friend gives Tao 6 more cards. How many cards does Tao have now?" */
function stMore(rnd: Rnd, level: Level): Question {
  const who = pick(rnd, NAMES), [k, n] = kn(rnd, [3, 6], [6, 10], 90), e = re(() => { const e = int(rnd, 3, 9); return e !== n && e !== k ? e : undefined; }), s = k * n + e, why = `${k} packs of ${n}: ${k} ${X} ${n} = ${k * n}. Then ${k * n} + ${e} = ${s}.`;
  return nq(level, `${who} buys ${k} packs of ${n} cards. A friend gives ${who} ${e} more cards. How many cards does ${who} have now?`, s, [[k * n, `The ${e} more cards count too. ${why}`], [k + n + e, `Multiply the packs by ${n} first. ${why}`], [(k + 1) * n, `The ${e} cards are not a full pack. ${why}`], [s + n, `There are ${k} packs, not ${k + 1}. ${why}`]], `${s}. ${why}`);
}
/** "One ticket costs 7 dollars. Kai buys 6 tickets. How many dollars does Kai pay?" */
function stPrice(rnd: Rnd, level: Level): Question {
  const who = pick(rnd, NAMES), [k, n] = kn(rnd, [3, 8], [6, 10]), s = k * n, why = `${k} tickets of ${n} dollars: ${k} ${X} ${n} = ${s} (${skip(n, k)}).`;
  return nq(level, `One ticket costs ${n} dollars. ${who} buys ${k} tickets. How many dollars does ${who} pay?`, s, [[k + n, `Each ticket costs ${n}: multiply, do not add. ${why}`], [s - n, `That is ${k - 1} tickets. ${why}`], [s + n, `That is ${k + 1} tickets. ${why}`], [n, `That is one ticket. ${why}`]], `${s}. ${why}`);
}
/** "There are 6 teams with 8 players on each team. 7 players go home. How many players are still at the game?" */
function stLeft(rnd: Rnd, level: Level): Question {
  const [k, n] = kn(rnd, [4, 8], [5, 9]), s = k * n, e = re(() => { const e = int(rnd, 3, 9); return e !== n && e !== k ? e : undefined; }), r = s - e, why = `${k} teams of ${n}: ${k} ${X} ${n} = ${s}. Then ${s} ${M} ${e} = ${r}.`;
  return nq(level, `There are ${k} teams with ${n} players on each team. ${e} players go home. How many players are still at the game?`, r, [[s, `${e} players went home. ${why}`], [s + e, `The players go home: take them away. ${why}`], [r - n, `Only ${e} players go, not a team more. ${why}`], [(k - 1) * n, `${e} players go, not a whole team. ${why}`]], `${r}. ${why}`);
}
/** "Mei has 4 boxes of 9 crayons. Tao has 3 boxes of 7 crayons. How many crayons do they have in all?" */
function stTwoBoxes(rnd: Rnd, level: Level): Question {
  const g = pick(rnd, BOX), [p, q] = two(rnd), [a, n, b, m] = re(() => { const a = int(rnd, 2, 5), n = int(rnd, 6, 9), b = int(rnd, 2, 5), m = int(rnd, 6, 9); return a !== b && n !== m && a * n + b * m <= 100 ? [a, n, b, m] : undefined; });
  const s = a * n + b * m, why = `${p}: ${a} ${X} ${n} = ${a * n}. ${q}: ${b} ${X} ${m} = ${b * m}. ${a * n} + ${b * m} = ${s}.`;
  return nq(level, `${p} has ${a} ${g[1]} of ${n} ${g[3]}. ${q} has ${b} ${g[1]} of ${m} ${g[3]}. How many ${g[3]} do they have in all?`, s, [[a * n, `That is only ${p}'s ${g[3]}. ${why}`], [a * n + b, `${q}'s ${g[1]} hold ${m} each, not 1. ${why}`], [(a + b) * n, `${q}'s ${g[1]} hold ${m}, not ${n}. ${why}`], [a + b + n + m, `Multiply first, then add. ${why}`]], `${s}. ${why}`);
}

// ---- 1-1: true and not the same ----
/** "Which equation is true?" (repeated addition and multiplication) */
function eqTrue(rnd: Rnd, level: Level): Question {
  const [k, n] = kn(rnd, [3, 4], [6, 9]), R = `${rep(n, k)} = ${k} ${X} ${n}`, why = `${k} ${X} ${n} is ${k} groups of ${n}: ${rep(n, k)}, ${n} added ${k} times.`;
  return textQ(level, "Which equation is true?", R, [[`${rep(n, k - 1)} = ${k} ${X} ${n}`, `The left side adds only ${k - 1} ${n}s. ${why}`], [`${k} + ${n} = ${k} ${X} ${n}`, `${k} + ${n} is ${k + n}, but ${k} ${X} ${n} is ${k * n}. ${why}`], [`${rep(n, k + 1)} = ${k} ${X} ${n}`, `The left side adds ${k + 1} ${n}s. ${why}`]], `${R}. ${why}`);
}
/** "What number goes in the blank? 9 + 9 + 9 + 9 + 9 = 5 × ___" or "= ___ × 9" */
function blankRep(rnd: Rnd, level: Level): Question {
  const k = int(rnd, 5, 6), n = int(rnd, 9, 10), ask = rnd() < 0.5, why = `${n} is added ${k} times: ${k} groups of ${n}, ${k} ${X} ${n} = ${k * n}.`;
  return ask ? nq(level, `What number goes in the blank? ${rep(n, k)} = ${k} ${X} ___`, n, [[k, `${k} is how many times ${n} is added. ${why}`], [k * n, `${k * n} is the total. ${why}`], [n + 1, why], [n - 1, why]], `${n}. ${why}`)
    : nq(level, `What number goes in the blank? ${rep(n, k)} = ___ ${X} ${n}`, k, [[n, `${n} is the number added. ${why}`], [k * n, `${k * n} is the total. ${why}`], [k - 1, `Count the ${n}s again. ${why}`], [k + 1, `Count the ${n}s again. ${why}`]], `${k}. ${why}`);
}
/** "Which is the same as 4 × 8?" */
function notSame(rnd: Rnd, level: Level): Question {
  const [k, n] = kn(rnd, [3, 4], [6, 9]), s = k * n, e = `${k} ${X} ${n}`, no = (o: string, v: number, why: string): [string, string] => [o, `It is ${v}, but ${e} = ${s}. ${why}`];
  const [R, how] = pick(rnd, [[rep(n, k), `${n} added ${k} times`], [`${k - 1} ${X} ${n} + ${n}`, `${k - 1} groups of ${n} and one more group`], [`${k + 1} ${X} ${n} ${M} ${n}`, `${k + 1} groups of ${n} and one group taken away`]] as [string, string][]);
  return textQ(level, `Which is the same as ${e}?`, R, shuffled(rnd, [no(`${k} + ${n}`, k + n, `${X} is not +.`), no(`${k - 1} ${X} ${n} + 1`, (k - 1) * n + 1, `One more group adds ${n}, not 1.`), no(`${k + 1} ${X} ${n} ${M} 1`, (k + 1) * n - 1, `One group less takes away ${n}, not 1.`), no(rep(n, k - 1), (k - 1) * n, `Add ${n} ${k} times.`)]),
    `${R}. It is ${how}: ${s}, the same as ${e}.`);
}

// ---- 1-1: expressions for equal groups ----
/** "Which expression tells how many stars are on the trays?" */
function exprPic(rnd: Rnd, level: Level): Question {
  const t = T(rnd), [k, n] = kn(rnd, [3, 6], [6, 9]), why = `${k} trays with ${n} on each: ${k} ${X} ${n} (${k * n}).`;
  return textQ(level, `Which expression tells how many ${P(t)} are on the trays?`, `${k} ${X} ${n}`, shuffled(rnd, [[`${k} + ${n}`, `Equal groups: multiply, do not add. ${why}`], [`${n} ${X} ${n}`, `There are ${k} trays, not ${n}. ${why}`], [`${k + 1} ${X} ${n}`, `Count the trays again. ${why}`], [`${k} ${X} ${n + 1}`, `Count one tray again. ${why}`]]), `${k} ${X} ${n}. ${why}`, { pic: gp(t, k, n) });
}
/** "Which expression means 7 groups of 6?" */
function exprMeans(rnd: Rnd, level: Level): Question {
  const [k, n] = kn(rnd, [6, 9], [6, 10]), why = `The first number is how many groups, the second how many in each: ${k} groups of ${n} is ${k} ${X} ${n}.`;
  return textQ(level, `Which expression means ${k} groups of ${n}?`, `${k} ${X} ${n}`, [[`${k} + ${n}`, `That is ${k} and ${n} more. ${why}`], [`${k} ${X} ${k}`, `Each group has ${n}, not ${k}. ${why}`], [`${k + 1} ${X} ${n}`, `There are ${k} groups, not ${k + 1}. ${why}`]], `${k} ${X} ${n}. ${why}`);
}
/** "Which expression tells how many hearts there are in all?" (trays and some below them) */
function exprLoose(rnd: Rnd, level: Level): Question {
  const t = T(rnd), [k, n] = kn(rnd, [3, 5], [6, 9]), l = int(rnd, 1, 4), why = `${k} trays of ${n} is ${k} ${X} ${n}; then add the ${l} below: ${k} ${X} ${n} + ${l} = ${k * n + l}.`;
  return textQ(level, `Which expression tells how many ${P(t)} there are in all?`, `${k} ${X} ${n} + ${l}`, [[`${k} ${X} ${n}`, `The ${l} below the trays count too. ${why}`], [`${k + 1} ${X} ${n}`, `The ${l} below are not a full tray. ${why}`], [`${k} ${X} ${n + l}`, `The ${l} are not on every tray. ${why}`]], `${k} ${X} ${n} + ${l}. ${why}`, { pic: gp(t, k, n, l) });
}
/** "Which expression tells how many coins there are in all?" (two kinds of trays) */
function exprTwo(rnd: Rnd, level: Level): Question {
  const t = T(rnd), [a, b] = shuffled(rnd, [2, 3]), m = int(rnd, 4, 6), z = m + int(rnd, 2, 3), s = a * m + b * z, R = `${a} ${X} ${m} + ${b} ${X} ${z}`, why = `${a} trays of ${m} and ${b} trays of ${z}: ${a * m} + ${b * z} = ${s}.`;
  return textQ(level, `Which expression tells how many ${P(t)} there are in all?`, R, [[`${b} ${X} ${m} + ${a} ${X} ${z}`, `There are ${a} trays of ${m}, not ${b}. ${why}`], [`${a + b} ${X} ${m}`, `Not every tray has ${m}. ${why}`], [`${a} ${X} ${m} + ${b}`, `The ${b} trays hold ${z} each, not 1. ${why}`]], `${R}. ${why}`, { pic: { kind: "groups", t, sizes: [...Array(a).fill(m), ...Array(b).fill(z)] } });
}
/** "Which expression has the same value as 7 × 8?" (one group more or less) */
function exprEqual(rnd: Rnd, level: Level): Question {
  const [k, n] = re(() => { const [k, n] = kn(rnd, [4, 9], [6, 10]); return Math.abs(k - n) !== 1 ? [k, n] : undefined; }), s = k * n, up = rnd() < 0.5, R = up ? `${k - 1} ${X} ${n} + ${n}` : `${k + 1} ${X} ${n} ${M} ${n}`;
  const why = up ? `${k - 1} groups of ${n} and one more group make ${k} groups: ${(k - 1) * n} + ${n} = ${s}.` : `${k + 1} groups of ${n}, one group taken away, leave ${k} groups: ${(k + 1) * n} ${M} ${n} = ${s}.`;
  const c: [string, number][] = up ? [[`${k - 1} ${X} ${n} + 1`, (k - 1) * n + 1], [`${k - 1} ${X} ${n} + ${k - 1}`, (k - 1) * n + k - 1], [`${k} ${X} ${n} + ${n}`, s + n], [`${k - 1} ${X} ${n + 1}`, (k - 1) * (n + 1)]]
    : [[`${k + 1} ${X} ${n} ${M} 1`, (k + 1) * n - 1], [`${k + 1} ${X} ${n} ${M} ${k + 1}`, (k + 1) * n - k - 1], [`${k} ${X} ${n} ${M} ${n}`, s - n], [`${k + 1} ${X} ${n - 1}`, (k + 1) * (n - 1)]];
  return textQ(level, `Which expression has the same value as ${k} ${X} ${n}?`, R, c.filter(([, v]) => v !== s).map(([o, v]) => [o, `It is ${v}, not ${s}. ${why}`]), `${R}. ${why}`);
}
/** "Which expression shows the most?" (four products) */
function exprMost(rnd: Rnd, level: Level): Question {
  const l = re(() => { const l = [0, 1, 2, 3].map(() => kn(rnd, [4, 9], [5, 10], 90)); const v = l.map(([a, b]) => a * b); return new Set(v).size === 4 && Math.max(...v) - Math.min(...v) <= 24 && new Set(l.map(([a, b]) => [a, b].sort().join())).size === 4 ? l : undefined; });
  const v = l.map(([a, b]) => a * b), top = v.indexOf(Math.max(...v)), E = ([a, b]: [number, number]) => `${a} ${X} ${b}`;
  return textQ(level, "Which expression shows the most?", E(l[top]), l.filter((_, i) => i !== top).map((x) => [E(x), `${E(x)} = ${x[0] * x[1]}, less than ${E(l[top])} = ${v[top]}. Work out each product, then compare.`]), `${E(l[top])}. It is ${v[top]}, the most of the four: ${l.map((x) => `${E(x)} = ${x[0] * x[1]}`).join(", ")}.`);
}

// ---- 1-1: multiplication sentences for equal groups ----
/** "Which multiplication sentence matches the trays?" */
function sentPic(rnd: Rnd, level: Level): Question {
  const t = T(rnd), [k, n] = kn(rnd, [3, 6], [6, 9]), s = k * n, why = `${k} trays with ${n} on each: ${k} ${X} ${n} = ${s} (${skip(n, k)}).`;
  return textQ(level, "Which multiplication sentence matches the trays?", `${k} ${X} ${n} = ${s}`, [[`${k} ${X} ${n} = ${k + n}`, `${X} is not +. ${why}`], [`${n} ${X} ${n} = ${n * n}`, `There are ${k} trays, not ${n}. ${why}`], [`${k + 1} ${X} ${n} = ${s + n}`, `Count the trays again. ${why}`], [`${k} ${X} ${n - 1} = ${s - k}`, `Count one tray again. ${why}`]], `${k} ${X} ${n} = ${s}. ${why}`, { pic: gp(t, k, n) });
}
/** "Ana puts 8 photos on each of 6 pages. Which multiplication sentence tells how many photos there are?" */
function sentStory(rnd: Rnd, level: Level): Question {
  const who = pick(rnd, NAMES), [k, n] = kn(rnd, [3, 8], [6, 10]), s = k * n, why = `${k} pages with ${n} on each: ${k} ${X} ${n} = ${s}.`;
  return textQ(level, `${who} puts ${n} photos on each of ${k} pages. Which multiplication sentence tells how many photos there are?`, `${k} ${X} ${n} = ${s}`, [[`${k} + ${n} = ${k + n}`, `Equal groups: multiply, do not add. ${why}`], [`${n} ${X} ${n} = ${n * n}`, `There are ${k} pages, not ${n}. ${why}`], [`${k} ${X} ${n} = ${s + n}`, `${k} ${X} ${n} is ${s}, not ${s + n}. ${why}`]], `${k} ${X} ${n} = ${s}. ${why}`);
}
/** "There are 56 stars in 8 equal groups. Which multiplication sentence tells about them?" */
function sentUnknown(rnd: Rnd, level: Level): Question {
  const t = T(rnd), [k, n] = kn(rnd, [4, 9], [6, 10]), s = k * n, why = `${k} equal groups make ${s}: ${k} groups of ${n}, because ${k} ${X} ${n} = ${s}.`;
  return textQ(level, `There are ${s} ${P(t)} in ${k} equal groups. Which multiplication sentence tells about them?`, `${k} ${X} ${n} = ${s}`, [[`${k} ${X} ${n + 1} = ${s}`, `${k} ${X} ${n + 1} is ${k * (n + 1)}. ${why}`], [`${k} ${X} ${n - 1} = ${s}`, `${k} ${X} ${n - 1} is ${k * (n - 1)}. ${why}`], [`${k} ${X} ${s} = ${k * s}`, `${s} is the total, not how many in each group. ${why}`]], `${k} ${X} ${n} = ${s}. ${why}`);
}
/** "Which number sentence tells how many hearts there are in all?" (trays and some below) */
function sentLoose(rnd: Rnd, level: Level): Question {
  const t = T(rnd), [k, n] = kn(rnd, [3, 5], [6, 9]), l = int(rnd, 1, 4), s = k * n + l, R = `${k} ${X} ${n} + ${l} = ${s}`, why = `${k} trays of ${n} is ${k * n}; the ${l} below make ${s}.`;
  return textQ(level, `Which number sentence tells how many ${P(t)} there are in all?`, R, [[`${k} ${X} ${n} = ${k * n}`, `The ${l} below the trays count too. ${why}`], [`${k + 1} ${X} ${n} = ${(k + 1) * n}`, `The ${l} below are not a full tray. ${why}`], [`${k} ${X} ${n} + ${l} = ${s + 1}`, `${k * n} + ${l} is ${s}. ${why}`]], `${R}. ${why}`, { pic: gp(t, k, n, l) });
}
/** "72 stars are in groups of 9. What number goes in the blank? ___ × 9 = 72" */
function sentBlank(rnd: Rnd, level: Level): Question {
  const t = T(rnd), [k, n] = kn(rnd, [6, 9], [7, 10]), s = k * n, why = `Count by ${n}s to ${s}: ${skip(n, k)}. That is ${k} groups, so ${k} ${X} ${n} = ${s}.`;
  return nq(level, `${s} ${P(t)} are in groups of ${n}. What number goes in the blank? ___ ${X} ${n} = ${s}`, k, [[n, `${n} is how many in each group. ${why}`], [s - n, `Do not take ${n} from ${s}. ${why}`], [k + 1, why], [k - 1, why]], `${k}. ${why}`);
}
/** "Kai makes 5 groups of 8 stars. Then Kai makes 3 more groups of 8. Which multiplication sentence tells how many Kai has now?" */
function sentMore(rnd: Rnd, level: Level): Question {
  const t = T(rnd), who = pick(rnd, NAMES), [a, b, n] = re(() => { const a = int(rnd, 3, 6), b = int(rnd, 2, 3), n = int(rnd, 6, 9); return (a + b) * n <= 100 && a + b !== n ? [a, b, n] : undefined; }), k = a + b, s = k * n;
  const why = `${a} groups of ${n} and ${b} more groups of ${n} are ${k} groups of ${n}: ${k} ${X} ${n} = ${s}.`;
  return textQ(level, `${who} makes ${a} groups of ${n} ${P(t)}. Then ${who} makes ${b} more groups of ${n}. Which multiplication sentence tells how many ${P(t)} ${who} has now?`, `${k} ${X} ${n} = ${s}`, [[`${a} ${X} ${n} = ${a * n}`, `That is before the ${b} more groups. ${why}`], [`${b} ${X} ${n} = ${b * n}`, `That is only the new groups. ${why}`], [`${a} ${X} ${n + b} = ${a * (n + b)}`, `The groups are new; the old groups do not grow. ${why}`], [`${k} ${X} ${n} = ${s + n}`, `${k} ${X} ${n} is ${s}. ${why}`]], `${k} ${X} ${n} = ${s}. ${why}`);
}

// ---- 1-2: number lines ----
/** "Which multiplication sentence does the number line show?" */
function nlSent(rnd: Rnd, level: Level): Question {
  const [k, n] = kn(rnd, [3, 6], [6, 9], 60), s = k * n, why = `${k} jumps of ${n} from 0 land on ${s}: ${k} ${X} ${n} = ${s}.`;
  return textQ(level, "Which multiplication sentence does the number line show?", `${k} ${X} ${n} = ${s}`, [[`${n} ${X} ${n} = ${n * n}`, `There are ${k} jumps, not ${n}. ${why}`], [`${k + 1} ${X} ${n} = ${s + n}`, `Count the jumps, not the stops. ${why}`], [`${k} + ${n} = ${k + n}`, `Equal jumps: multiply, do not add. ${why}`], [`${k} ${X} ${n + 1} = ${s + k}`, `Each jump is ${n}, not ${n + 1}. ${why}`]], `${k} ${X} ${n} = ${s}. ${why}`, { pic: lineUp(n, k) });
}
/** "How many jumps are there, and how long is each jump?" */
function nlCount(rnd: Rnd, level: Level): Question {
  const [k, n] = kn(rnd, [3, 6], [5, 9], 60), A = (a: number, b: number) => `${a} jumps of ${b}`, why = `Count the arcs: ${k}. Each goes ${n} forward. ${k} jumps of ${n} is ${k} ${X} ${n} = ${k * n}.`;
  return textQ(level, "How many jumps are there, and how long is each jump?", A(k, n), [[A(n, k), `That swaps the jumps and their length. ${why}`], [A(k + 1, n), `Count the jumps, not the stops. ${why}`], [A(k, n + 1), `Each jump is ${n}, not ${n + 1}. ${why}`]], `${A(k, n)}. ${why}`, { pic: lineUp(n, k) });
}
/** "The number line shows ___ × 7 = 42. What number goes in the blank?" */
function nlBlank(rnd: Rnd, level: Level): Question {
  const [k, n] = kn(rnd, [4, 7], [6, 9], 60), s = k * n, why = `Count the jumps of ${n} from 0 to ${s}: ${skip(n, k)}. That is ${k} jumps, so ${k} ${X} ${n} = ${s}.`;
  return nq(level, `The number line shows ___ ${X} ${n} = ${s}. What number goes in the blank?`, k, [[n, `${n} is the length of each jump. ${why}`], [k + 1, `Count the jumps, not the stops. ${why}`], [s, `${s} is where the jumps end. ${why}`], [k - 1, why]], `${k}. ${why}`, { pic: lineUp(n, k) });
}
/** "A frog jumps 8 spaces at a time. It starts at 0 and lands on 64. Which multiplication sentence tells about its jumps?" */
function nlStory(rnd: Rnd, level: Level): Question {
  const [k, n] = kn(rnd, [5, 9], [6, 10]), s = k * n, why = `Count by ${n}s from 0 to ${s}: ${skip(n, k)}. That is ${k} jumps: ${k} ${X} ${n} = ${s}.`;
  return textQ(level, `A frog jumps ${n} spaces at a time on a number line. It starts at 0 and lands on ${s}. Which multiplication sentence tells about its jumps?`, `${k} ${X} ${n} = ${s}`, [[`${k - 1} ${X} ${n} = ${s}`, `${k - 1} ${X} ${n} is ${(k - 1) * n}. ${why}`], [`${k + 1} ${X} ${n} = ${s}`, `${k + 1} ${X} ${n} is ${(k + 1) * n}. ${why}`], [`${n} ${X} ${n} = ${s}`, `${n} ${X} ${n} is ${n * n}. ${why}`], [`${k} ${X} ${n + 1} = ${s}`, `Each jump is ${n}: ${k} ${X} ${n + 1} is ${k * (n + 1)}. ${why}`]], `${k} ${X} ${n} = ${s}. ${why}`);
}
/** "Each jump is 7. Which multiplication sentence tells where the jumps end?" (the end hidden) */
function nlEnd(rnd: Rnd, level: Level): Question {
  const [k, n] = kn(rnd, [5, 7], [6, 8], 60), s = k * n, E = (a: number, v: number) => `${a} ${X} ${n} = ${v}`, why = `${k} jumps of ${n} from 0: ${skip(n, k)}. So ${E(k, s)}.`;
  return textQ(level, `Each jump is ${n}. Which multiplication sentence tells where the jumps end?`, E(k, s), [[E(k, s + n), `${k} ${X} ${n} is ${s}, not ${s + n}. ${why}`], [E(k, s - n), `${k} ${X} ${n} is ${s}, not ${s - n}. ${why}`], [E(k + 1, s + n), `Count the jumps, not the stops: there are ${k}. ${why}`]], `${E(k, s)}. ${why}`, { pic: lineUp(n, k, false) });
}
/** "A frog makes 6 jumps of 8 from 0, then 1 more jump of 8. Which multiplication sentence tells where it lands?" */
function nlOneMore(rnd: Rnd, level: Level): Question {
  const [k, n] = kn(rnd, [4, 8], [6, 10], 90), r = (k + 1) * n, why = `${k} jumps and 1 more are ${k + 1} jumps of ${n}: ${k + 1} ${X} ${n} = ${r}.`;
  return textQ(level, `A frog makes ${k} jumps of ${n} from 0, then 1 more jump of ${n}. Which multiplication sentence tells where it lands?`, `${k + 1} ${X} ${n} = ${r}`, [[`${k} ${X} ${n} = ${k * n}`, `That is before the last jump. ${why}`], [`${k} ${X} ${n + 1} = ${k * (n + 1)}`, `The jumps stay ${n} long; there is one more jump. ${why}`], [`${k + 1} ${X} ${n} = ${r + 1}`, `${k + 1} ${X} ${n} is ${r}. ${why}`]], `${k + 1} ${X} ${n} = ${r}. ${why}`);
}
/** "What is 5 × 9? Use the number line." (the end hidden) */
function nlVal(rnd: Rnd, level: Level): Question {
  const [k, n] = kn(rnd, [3, 6], [6, 9], 60), s = k * n, why = `${k} jumps of ${n} from 0: ${skip(n, k)}.`;
  return nq(level, `What is ${k} ${X} ${n}? Use the number line.`, s, [[k + n, `${X} is not +. ${why}`], [s - n, `One jump was missed. ${why}`], [s + n, `There are ${k} jumps, not ${k + 1}. ${why}`]], `${s}. ${why}`, { pic: lineUp(n, k, false) });
}
/** "Start at 0 and make 7 jumps of 9 on a number line. Where do you land?" */
function nlLand(rnd: Rnd, level: Level): Question {
  const [k, n] = kn(rnd, [5, 9], [6, 10]), s = k * n, why = `${k} jumps of ${n} from 0: ${skip(n, k)}. ${k} ${X} ${n} = ${s}.`;
  return nq(level, `Start at 0 and make ${k} jumps of ${n} on a number line. Where do you land?`, s, [[k + n, `${X} is not +. ${why}`], [s - n, `That is ${k - 1} jumps. ${why}`], [s + n, `That is ${k + 1} jumps. ${why}`]], `${s}. ${why}`);
}
/** "On a number line, 7 jumps of 9 land on 63. Where do 8 jumps of 9 land?" */
function nlNext(rnd: Rnd, level: Level): Question {
  const [k, n] = kn(rnd, [5, 8], [6, 10], 90), s = k * n, r = s + n, why = `One more jump of ${n}: ${s} + ${n} = ${r}, so ${k + 1} ${X} ${n} = ${r}.`;
  return nq(level, `On a number line, ${k} jumps of ${n} from 0 land on ${s}. Where do ${k + 1} jumps of ${n} land?`, r, [[s + 1, `One more jump adds ${n}, not 1. ${why}`], [s, `There is one jump more. ${why}`], [s + k + 1, `Add one jump of ${n}, not ${k + 1}. ${why}`], [s + 2 * n, `That is two jumps more. ${why}`]], `${r}. ${why}`);
}
/** "Jumps of 7 start at 0. Which number does a jump land on?" */
function nlWhich(rnd: Rnd, level: Level): Question {
  const n = int(rnd, 6, 9), m = int(rnd, 4, Math.floor(90 / n)), s = m * n, below = int(rnd, 0, 3), offs = [...shuffled(rnd, [-1, -2, -3]).slice(0, below), ...shuffled(rnd, [1, 2, 3]).slice(0, 3 - below)];
  const why = `The jumps land on ${skip(n, m)}: ${s} = ${m} ${X} ${n}.`;
  return textQ(level, `Jumps of ${n} start at 0. Which number does a jump land on?`, String(s), offs.map((d) => [String(s + d), `${s + d} is ${Math.abs(d)} ${d > 0 ? "past" : "before"} ${s}, between two landings. ${why}`]), `${s}. ${why}`, { shuffle: true });
}
/** "Kai makes 6 jumps of 8 from 0. Lea makes 5 jumps of 7 from 0. How much farther does Kai land than Lea?" */
function nlFarther(rnd: Rnd, level: Level): Question {
  const [p, q] = two(rnd), [a, n, b, m] = re(() => { const a = int(rnd, 4, 9), n = int(rnd, 6, 10), b = int(rnd, 3, 9), m = int(rnd, 6, 10), d = a * n - b * m; return n !== m && a !== b && a * n <= 100 && d >= 3 && d !== n && d !== m && d !== Math.abs(n - m) ? [a, n, b, m] : undefined; });
  const d = a * n - b * m, why = `${p} lands on ${a} ${X} ${n} = ${a * n}. ${q} lands on ${b} ${X} ${m} = ${b * m}. ${a * n} ${M} ${b * m} = ${d}.`;
  return nq(level, `${p} makes ${a} jumps of ${n} from 0. ${q} makes ${b} jumps of ${m} from 0. How much farther does ${p} land than ${q}?`, d, [[a * n + b * m, `Compare; do not add. ${why}`], [a * n, `That is only where ${p} lands. ${why}`], [b * m, `That is only where ${q} lands. ${why}`], [Math.abs(n - m), `Compare where they land, not one jump. ${why}`]], `${d}. ${why}`);
}
/** "A frog starts at 0. It makes 4 jumps of 6, then 3 jumps of 8. Where does it land?" */
function nlTwoSizes(rnd: Rnd, level: Level): Question {
  const [a, n, b, m] = re(() => { const a = int(rnd, 3, 6), n = int(rnd, 6, 9), b = int(rnd, 2, 5), m = int(rnd, 6, 10); return n !== m && a !== b && a * n + b * m <= 100 ? [a, n, b, m] : undefined; }), s = a * n + b * m;
  const why = `${a} jumps of ${n} reach ${a * n}. ${b} jumps of ${m} go ${b * m} more: ${a * n} + ${b * m} = ${s}.`;
  return nq(level, `A frog starts at 0. It makes ${a} jumps of ${n}, then ${b} jumps of ${m}. Where does it land?`, s, [[(a + b) * n, `The last ${b} jumps are ${m} long, not ${n}. ${why}`], [(a + b) * m, `The first ${a} jumps are ${n} long, not ${m}. ${why}`], [a * n, `That is after the first ${a} jumps only. ${why}`], [a + b + n + m, `Multiply first, then add. ${why}`]], `${s}. ${why}`);
}

// ---- 1-3: arrays ----
/** "Which multiplication sentence matches the array?" */
function arrSent(rnd: Rnd, level: Level): Question {
  const t = T(rnd), [r, c] = kn(rnd, [3, 5], [6, 9]), s = r * c, why = `${r} rows of ${c}: ${r} ${X} ${c} = ${s} (${skip(c, r)}).`;
  return textQ(level, "Which multiplication sentence matches the array?", `${r} ${X} ${c} = ${s}`, [[`${r} ${X} ${c} = ${r + c}`, `${X} is not +. ${why}`], [`${r} ${X} ${r} = ${r * r}`, `Each row has ${c}, not ${r}. ${why}`], [`${r + 1} ${X} ${c} = ${s + c}`, `Count the rows again. ${why}`]], `${r} ${X} ${c} = ${s}. ${why}`, { pic: arr(t, r, c) });
}
/** "The array shows 4 × 8. How many stars are there?" */
function arrHowMany(rnd: Rnd, level: Level): Question {
  const t = T(rnd), [r, c] = kn(rnd, [3, 5], [6, 9]), s = r * c, why = `${r} rows of ${c}: count by ${c}s, ${skip(c, r)}.`;
  return nq(level, `The array shows ${r} ${X} ${c}. How many ${P(t)} are there?`, s, [[r + c, `${X} is not +. ${why}`], [s - c, `A row was missed. ${why}`], [s + c, `There are ${r} rows, not ${r + 1}. ${why}`]], `${s}. ${why}`, { pic: arr(t, r, c) });
}
/** "A card hides some rows. The whole array has 5 rows. Which multiplication sentence tells about the whole array?" */
function arrCoverSent(rnd: Rnd, level: Level): Question {
  const t = T(rnd), [r, c] = kn(rnd, [4, 5], [6, 9]), h = int(rnd, 1, 2), s = r * c, why = `${r} rows of ${c}, the hidden rows too: ${r} ${X} ${c} = ${s}.`;
  return textQ(level, `A card hides some rows of ${P(t)}. The whole array has ${r} rows. Which multiplication sentence tells about the whole array?`, `${r} ${X} ${c} = ${s}`, [[`${r - h} ${X} ${c} = ${(r - h) * c}`, `That is only the rows you can see. ${why}`], [`${r} ${X} ${c} = ${r + c}`, `${X} is not +. ${why}`], [`${r} ${X} ${r} = ${r * r}`, `Each row has ${c}, not ${r}. ${why}`]], `${r} ${X} ${c} = ${s}. ${why}`, { pic: arr(t, r, c, h) });
}
/** "Mei adds 1 more row of 7 to the array. Which multiplication sentence tells about the array now?" */
function arrAddRow(rnd: Rnd, level: Level): Question {
  const t = T(rnd), who = pick(rnd, NAMES), [r, c] = re(() => { const [r, c] = kn(rnd, [3, 5], [6, 9]); return r + 1 !== c ? [r, c] : undefined; }), s = (r + 1) * c, why = `${r} rows and 1 more row are ${r + 1} rows of ${c}: ${r + 1} ${X} ${c} = ${s}.`;
  return textQ(level, `${who} adds 1 more row of ${c} to the array. Which multiplication sentence tells about the array now?`, `${r + 1} ${X} ${c} = ${s}`, [[`${r} ${X} ${c + 1} = ${r * (c + 1)}`, `A new row is added; the rows do not get longer. ${why}`], [`${r} ${X} ${c} = ${r * c}`, `That is before the new row. ${why}`], [`${r + 1} ${X} ${c} = ${s + 1}`, `${r + 1} ${X} ${c} is ${s}. ${why}`]], `${r + 1} ${X} ${c} = ${s}. ${why}`, { pic: arr(t, r, c) });
}
/** "An array has 7 rows and 63 stars in all. Which multiplication sentence tells about it?" */
function arrNoPic(rnd: Rnd, level: Level): Question {
  const t = T(rnd), [r, c] = kn(rnd, [6, 9], [6, 10]), s = r * c, why = `${r} equal rows make ${s}: ${c} in each row, because ${r} ${X} ${c} = ${s}.`;
  return textQ(level, `An array has ${r} rows and ${s} ${P(t)} in all. Which multiplication sentence tells about it?`, `${r} ${X} ${c} = ${s}`, [[`${r} ${X} ${c - 1} = ${s}`, `${r} ${X} ${c - 1} is ${r * (c - 1)}. ${why}`], [`${r} ${X} ${c + 1} = ${s}`, `${r} ${X} ${c + 1} is ${r * (c + 1)}. ${why}`], [`${r} ${X} ${s} = ${r * s}`, `${s} is the whole array, not one row. ${why}`]], `${r} ${X} ${c} = ${s}. ${why}`);
}
/** Rows a and b of an array of r rows of c. */
const split = (rnd: Rnd): [number, number, number, number] => re(() => { const r = int(rnd, 5, 8), c = int(rnd, 6, 10), a = int(rnd, 2, r - 2), b = r - a; return r * c <= 100 && r !== c && a !== b && a !== c && b !== c ? [r, c, a, b] : undefined; });
/** "An array has 6 rows of 8. Ana splits it into 2 rows and 4 rows. Which sentence shows the split?" */
function arrSplit(rnd: Rnd, level: Level): Question {
  const who = pick(rnd, NAMES), [r, c, a, b] = split(rnd), s = r * c, R = `${a} ${X} ${c} + ${b} ${X} ${c} = ${s}`, why = `${a} rows of ${c} and ${b} rows of ${c} are all ${r} rows: ${a * c} + ${b * c} = ${s}.`;
  return textQ(level, `An array has ${r} rows of ${c}. ${who} splits it into ${a} rows and ${b} rows. Which sentence shows the split?`, R, [[`${a} ${X} ${c} + ${b} = ${a * c + b}`, `The ${b} rows have ${c} in each, not 1. ${why}`], [`${a} ${X} ${c} + ${b} ${X} ${c} = ${s + c}`, `${a * c} + ${b * c} is ${s}. ${why}`], [`${a} + ${b} ${X} ${c} = ${a + b * c}`, `The ${a} rows have ${c} in each too. ${why}`]], `${R}. ${why}`);
}

// ---- 1-3: two sentences for one array ----
/** "Which two multiplication sentences tell about the array?" (short: "3 × 8, 8 × 3") */
function arrTwo(rnd: Rnd, level: Level): Question {
  const t = T(rnd), [r, c] = kn(rnd, [3, 5], [6, 9]), why = `${r} rows of ${c} is ${r} ${X} ${c}; its ${c} columns of ${r} are ${c} ${X} ${r}. Both are ${r * c}.`;
  return textQ(level, "Which two multiplications tell how many are in the array?", `${r} ${X} ${c}, ${c} ${X} ${r}`, [[`${r} ${X} ${c}, ${c} ${X} ${c}`, `There are ${r} rows, not ${c}: ${c} ${X} ${c} is ${c * c}. ${why}`], [`${r} ${X} ${c}, ${r} + ${c}`, `${r} + ${c} is ${r + c}. ${why}`], [`${r} ${X} ${c - 1}, ${c - 1} ${X} ${r}`, `Each row has ${c}, not ${c - 1}. ${why}`]], `${r} ${X} ${c}, ${c} ${X} ${r}. ${why}`, { pic: arr(t, r, c) });
}
/** "An array shows 4 × 9 = 36. Which other multiplication sentence tells about the same array?" */
function arrOther(rnd: Rnd, level: Level): Question {
  const [r, c] = kn(rnd, [3, 9], [6, 10]), s = r * c, why = `Read the array by columns: ${c} columns of ${r}, ${c} ${X} ${r} = ${s}. The order of the factors does not change the product.`;
  return textQ(level, `An array shows ${r} ${X} ${c} = ${s}. Which other multiplication sentence tells about the same array?`, `${c} ${X} ${r} = ${s}`, [[`${c} ${X} ${c} = ${s}`, `${c} ${X} ${c} is ${c * c}. ${why}`], [`${r} ${X} ${r} = ${s}`, `${r} ${X} ${r} is ${r * r}. ${why}`], [`${c} ${X} ${r} = ${s + c}`, `${c} ${X} ${r} is ${s}. ${why}`]], `${c} ${X} ${r} = ${s}. ${why}`);
}
/** "What number goes in the blank? 7 × 9 = 9 × ___" or "___ × 6 = 6 × 8" */
function commBlank(rnd: Rnd, level: Level): Question {
  const [a, b] = re(() => { const a = int(rnd, 7, 10), b = int(rnd, 7, 10); return a !== b && (a >= 9 || b >= 9) ? [a, b] : undefined; }), s = a * b, first = rnd() < 0.5;
  const eq = first ? `${a} ${X} ${b} = ${b} ${X} ___` : `___ ${X} ${a} = ${a} ${X} ${b}`, r = first ? a : b, o = first ? b : a, why = `An array of ${a} rows of ${b} turned around has ${b} rows of ${a}: the same ${s} things, so ${a} ${X} ${b} = ${b} ${X} ${a}.`;
  return nq(level, `What number goes in the blank? ${eq}`, r, [[o, `${o} ${X} ${o} is ${o * o}, not ${s}. ${why}`], [s, `${s} is the product of each side. ${why}`], [r + 1, why], [r - 1, why]], `${r}. ${why}`);
}
/** "Turn the array so that its rows become columns. Which multiplication sentence tells about it then?" */
function arrTurn(rnd: Rnd, level: Level): Question {
  const t = T(rnd), [r, c] = kn(rnd, [3, 5], [6, 9]), s = r * c, why = `Turned, the array has ${c} rows of ${r}: ${c} ${X} ${r} = ${s}, the same things as ${r} ${X} ${c}.`;
  return textQ(level, "Turn the array so that its rows become columns. Which multiplication sentence tells about it then?", `${c} ${X} ${r} = ${s}`, [[`${c} ${X} ${c} = ${c * c}`, `Each new row has ${r}, not ${c}. ${why}`], [`${c} ${X} ${r} = ${s + r}`, `Turning adds nothing: ${c} ${X} ${r} is ${s}. ${why}`], [`${r} ${X} ${r} = ${r * r}`, `There are ${c} new rows, not ${r}. ${why}`]], `${c} ${X} ${r} = ${s}. ${why}`, { pic: arr(t, r, c) });
}
/** "Which two sentences can tell about one array?" */
function twoPairs(rnd: Rnd, level: Level): Question {
  const [a, b] = kn(rnd, [6, 9], [6, 10]), s = a * b, A = `${a} ${X} ${b} = ${s}`, why = `One array of ${a} rows of ${b} has ${b} columns of ${a}: ${A} and ${b} ${X} ${a} = ${s}, the same two factors.`;
  return textQ(level, "Which two sentences can tell about one array?", `${A} and ${b} ${X} ${a} = ${s}`, [[`${A} and ${b} ${X} ${b} = ${b * b}`, `${b} ${X} ${b} is another array. ${why}`], [`${A} and ${a} + ${b} = ${a + b}`, `An array is not a sum of its sides. ${why}`], [`${A} and ${b} ${X} ${a - 1} = ${b * (a - 1)}`, `That array has one row less. ${why}`], [`${A} and ${a} ${X} ${a} = ${a * a}`, `${a} ${X} ${a} is another array. ${why}`]], `${A} and ${b} ${X} ${a} = ${s}. ${why}`);
}
/** "An array has 6 rows of 9. Mei writes 6 × 9 = 54. Kai writes 9 × 6 = 54. Who is right?" */
function whoRight(rnd: Rnd, level: Level): Question {
  const [p, q] = two(rnd), [r, c] = kn(rnd, [4, 9], [6, 10]), s = r * c, w = pick(rnd, ["both", "p", "q"]), sp = w === "q" ? s + c : s, sq = w === "p" ? s + r : s;
  const O = { both: "Both of them", p: `Only ${p}`, q: `Only ${q}`, none: "Neither of them" }, R = O[w as keyof typeof O];
  const why = `${r} ${X} ${c} = ${s} and ${c} ${X} ${r} = ${s}: the rows and the columns of one array.${w === "p" ? ` ${q}'s product, ${sq}, is wrong.` : w === "q" ? ` ${p}'s product, ${sp}, is wrong.` : ""}`;
  return textQ(level, `An array has ${r} rows of ${c}. ${p} writes ${r} ${X} ${c} = ${sp}. ${q} writes ${c} ${X} ${r} = ${sq}. Who is right?`, R, Object.values(O).filter((o) => o !== R).map((o) => [o, `Work out each product. ${why}`]), `${R}. ${why}`);
}

// ---- 1-3: array stories ----
/** "Sam sets out desks in 4 rows with 9 in each row. How many desks are there?" */
function aStRows(rnd: Rnd, level: Level): Question {
  const [, w] = pick(rnd, ROWS), who = pick(rnd, NAMES), [r, c] = kn(rnd, [3, 6], [6, 10]), s = r * c, why = `${r} rows of ${c}: ${r} ${X} ${c} = ${s}.`;
  return nq(level, `${who} sets out ${w} in ${r} rows with ${c} in each row. How many ${w} are there?`, s, [[r + c, `Multiply the rows by ${c}; do not add. ${why}`], [s - c, `A row was missed. ${why}`], [s + c, `There are ${r} rows, not ${r + 1}. ${why}`]], `${s}. ${why}`);
}
/** "Tiles are set out in 5 rows of 8. Which multiplication finds how many tiles there are?" */
function aStWhich(rnd: Rnd, level: Level): Question {
  const [, w] = pick(rnd, ROWS), [r, c] = kn(rnd, [3, 8], [6, 10]), why = `${r} rows with ${c} in each: ${r} ${X} ${c} = ${r * c}.`;
  return textQ(level, `${cap(w)} are set out in ${r} rows of ${c}. Which multiplication finds how many ${w} there are?`, `${r} ${X} ${c}`, [[`${r} + ${c}`, `Equal rows: multiply, do not add. ${why}`], [`${r} ${X} ${r}`, `Each row has ${c}, not ${r}. ${why}`], [`${r + 1} ${X} ${c}`, `There are ${r} rows, not ${r + 1}. ${why}`]], `${r} ${X} ${c}. ${why}`);
}
/** "A hall has 5 rows of 9 chairs. 3 more rows of 9 chairs are added. How many chairs are there now?" */
function aStAddRows(rnd: Rnd, level: Level): Question {
  const [r, b, c] = re(() => { const r = int(rnd, 3, 6), b = int(rnd, 2, 4), c = int(rnd, 6, 10); return (r + b) * c <= 100 && r !== b && r + b !== c ? [r, b, c] : undefined; }), s = (r + b) * c;
  const why = `${r} rows and ${b} more rows are ${r + b} rows of ${c}: ${r + b} ${X} ${c} = ${s}.`;
  return nq(level, `A hall has ${r} rows of ${c} chairs. ${b} more rows of ${c} chairs are added. How many chairs are there now?`, s, [[r * c + b, `Each new row has ${c} chairs, not 1. ${why}`], [r * c, `That is before the new rows. ${why}`], [r + b + c, `Multiply the rows by ${c}. ${why}`], [s + c, `There are ${r + b} rows, not ${r + b + 1}. ${why}`]], `${s}. ${why}`);
}
/** "A theater has 7 rows of 8 seats. 5 seats are empty. How many people sit in the theater?" */
function aStEmpty(rnd: Rnd, level: Level): Question {
  const [r, c] = kn(rnd, [4, 8], [6, 10]), e = int(rnd, 2, c - 1), s = r * c, k = s - e, why = `${r} ${X} ${c} = ${s} seats, then ${s} ${M} ${e} = ${k}.`;
  return nq(level, `A theater has ${r} rows of ${c} seats. ${e} seats are empty. How many people sit in the theater?`, k, [[s, `${e} seats are empty: take them away. ${why}`], [s + e, `Take the empty seats away; do not add them. ${why}`], [k - c, `Only ${e} seats are empty, not a row more. ${why}`], [(r - 1) * c, `${e} seats are empty, not a whole row. ${why}`]], `${k}. ${why}`);
}
/** "Mei's wall has 6 rows of 9 tiles. Kai's wall has 5 rows of 7 tiles. How many more tiles does Mei's wall have?" */
function aStCmp(rnd: Rnd, level: Level): Question {
  const [p, q] = two(rnd), [a, n, b, m] = re(() => { const a = int(rnd, 4, 9), n = int(rnd, 6, 10), b = int(rnd, 3, 8), m = int(rnd, 6, 10), d = a * n - b * m; return a * n <= 100 && a !== b && n !== m && d >= 3 && d !== n && d !== m && d !== Math.abs(n - m) ? [a, n, b, m] : undefined; });
  const d = a * n - b * m, why = `${p}: ${a} ${X} ${n} = ${a * n}. ${q}: ${b} ${X} ${m} = ${b * m}. ${a * n} ${M} ${b * m} = ${d}.`;
  return nq(level, `${p}'s wall has ${a} rows of ${n} tiles. ${q}'s wall has ${b} rows of ${m} tiles. How many more tiles does ${p}'s wall have?`, d, [[a * n + b * m, `Compare; do not add. ${why}`], [a * n, `That is only ${p}'s tiles. ${why}`], [b * m, `That is only ${q}'s tiles. ${why}`], [Math.abs(n - m), `Compare all the tiles, not one row. ${why}`]], `${d}. ${why}`);
}
/** "A box of eggs has 2 rows of 6 eggs. How many eggs are in 4 boxes?" */
function aStBoxes(rnd: Rnd, level: Level): Question {
  const [r, c, b] = re(() => { const r = int(rnd, 2, 3), c = int(rnd, 4, 6), b = int(rnd, 3, 6); return b * r * c <= 100 && b !== c && b !== r ? [r, c, b] : undefined; }), e = r * c, s = b * e;
  const why = `One box: ${r} ${X} ${c} = ${e} eggs. ${b} boxes: ${b} ${X} ${e} = ${s}.`;
  return nq(level, `A box of eggs has ${r} rows of ${c} eggs. How many eggs are in ${b} boxes?`, s, [[e, `That is one box. ${why}`], [e + b, `${b} boxes hold ${e} eggs each, not 1. ${why}`], [b * c, `Each box has ${r} rows of ${c}, not one row. ${why}`], [s + e, `There are ${b} boxes, not ${b + 1}. ${why}`]], `${s}. ${why}`);
}

// ---- 1-3: expressions for arrays ----
/** "Which expression tells how many stars are in the array?" */
function arrExpr(rnd: Rnd, level: Level): Question {
  const t = T(rnd), [r, c] = kn(rnd, [3, 5], [6, 9]), why = `${r} rows of ${c}: ${r} ${X} ${c} (${r * c}).`;
  return textQ(level, `Which expression tells how many ${P(t)} are in the array?`, `${r} ${X} ${c}`, [[`${r} + ${c}`, `Equal rows: multiply, do not add. ${why}`], [`${r} ${X} ${r}`, `Each row has ${c}, not ${r}. ${why}`], [`${r + 1} ${X} ${c}`, `Count the rows again. ${why}`]], `${r} ${X} ${c}. ${why}`, { pic: arr(t, r, c) });
}
/** "The array shows 4 × 7. Which other expression tells how many hearts there are?" */
function arrExprOther(rnd: Rnd, level: Level): Question {
  const t = T(rnd), [r, c] = kn(rnd, [3, 5], [6, 9]), why = `The ${c} columns have ${r} each: ${c} ${X} ${r} = ${r * c}, the same as ${r} ${X} ${c}.`;
  return textQ(level, `The array shows ${r} ${X} ${c}. Which other expression tells how many ${P(t)} there are?`, `${c} ${X} ${r}`, [[`${c} + ${r}`, `Equal columns: multiply, do not add. ${why}`], [`${c} ${X} ${c}`, `Each column has ${r}, not ${c}. ${why}`], [`${c + 1} ${X} ${r}`, `There are ${c} columns, not ${c + 1}. ${why}`]], `${c} ${X} ${r}. ${why}`, { pic: arr(t, r, c) });
}
/** "A card hides some rows of the array. It has 5 rows in all. Which expression tells how many coins are in the whole array?" */
function arrExprCover(rnd: Rnd, level: Level): Question {
  const t = T(rnd), [r, c] = kn(rnd, [4, 5], [6, 9]), h = int(rnd, 1, 2), why = `${r} rows of ${c}, the hidden rows too: ${r} ${X} ${c} (${r * c}).`;
  return textQ(level, `A card hides some rows of the array. It has ${r} rows in all. Which expression tells how many ${P(t)} are in the whole array?`, `${r} ${X} ${c}`, [[`${r - h} ${X} ${c}`, `That is only the rows you can see. ${why}`], [`${r} + ${c}`, `Equal rows: multiply, do not add. ${why}`], [`${r} ${X} ${r}`, `Each row has ${c}, not ${r}. ${why}`]], `${r} ${X} ${c}. ${why}`, { pic: arr(t, r, c, h) });
}
/** "Which expression tells how many stars are in the array?" */
function arrExprNot(rnd: Rnd, level: Level): Question {
  const t = T(rnd), [r, c] = kn(rnd, [3, 4], [6, 9]), s = r * c;
  const no = (e: string, v: number): [string, string] => [e, `It is ${v}. The array has ${r} rows of ${c}: ${r} ${X} ${c} = ${s}.`];
  return textQ(level, `Which addition gives the number of ${P(t)} in the array?`, rep(c, r), shuffled(rnd, [no(`${r} + ${c}`, r + c), no(rep(c, r + 1), (r + 1) * c), no(rep(c + 1, r), r * (c + 1)), no(rep(c, r - 1), (r - 1) * c)].filter(([e]) => e.includes("+"))), `${rep(c, r)}. One ${c} for each of the ${r} rows: ${r} ${X} ${c} = ${s}.`, { pic: arr(t, r, c) });
}
/** "An array has 7 rows of 6. Which expression splits it into two smaller arrays?" */
function arrExprSplit(rnd: Rnd, level: Level): Question {
  const [r, c, a, b] = split(rnd), s = r * c, R = `${a} ${X} ${c} + ${b} ${X} ${c}`, why = `${a} rows of ${c} and ${b} rows of ${c} are ${r} rows of ${c}: ${a * c} + ${b * c} = ${s}.`;
  const cands: [string, number][] = [[`${a} ${X} ${c} + ${b}`, a * c + b], [`${a} + ${b} ${X} ${c}`, a + b * c], [`${a} ${X} ${c} + ${b} ${X} ${a}`, a * c + a * b], [`${a} ${X} ${c} + ${b + 1} ${X} ${c}`, a * c + (b + 1) * c]];
  return textQ(level, `An array has ${r} rows of ${c}. Which expression splits it into two smaller arrays?`, R, cands.filter(([, v]) => v !== s).map(([o, v]) => [o, `It is ${v}, not ${s}. ${why}`]), `${R}. ${why}`);
}
/** "Which expression shows an array with 1 more row than 6 × 8?" */
function arrExprRow(rnd: Rnd, level: Level): Question {
  const [r, c] = re(() => { const [r, c] = kn(rnd, [4, 8], [6, 10], 90); return r + 1 !== c ? [r, c] : undefined; }), why = `1 more row of ${c}: ${r + 1} rows of ${c}, ${r + 1} ${X} ${c} = ${(r + 1) * c}.`;
  return textQ(level, `Which expression shows an array with 1 more row than ${r} ${X} ${c}?`, `${r + 1} ${X} ${c}`, [[`${r} ${X} ${c + 1}`, `That makes each row longer; it adds no row. ${why}`], [`${r} ${X} ${c} + 1`, `A row of ${c} adds ${c}, not 1. ${why}`], [`${r + 1} ${X} ${c + 1}`, `The rows stay ${c} long. ${why}`]], `${r + 1} ${X} ${c}. ${why}`);
}

// ---- 1-3: making arrays ----
const L = (a: number, b: number) => `${a} rows of ${b}`;
/** "Which array shows 5 × 8?" (four arrays) */
function arrPick(rnd: Rnd, level: Level): Question {
  const t = T(rnd), [r, c] = kn(rnd, [4, 6], [7, 9]), opts: Opt[] = [{ label: L(r, c), pic: arr(t, r, c), ok: true, why: `${r} ${X} ${c} is ${r} rows with ${c} in each.` }];
  for (const [a, b, w] of shuffled(rnd, [[r, c + 1, `Each row has ${c + 1}, not ${c}.`], [r + 1, c, `It has ${r + 1} rows, not ${r}.`], [r, c - 1, `Each row has ${c - 1}, not ${c}.`], [r - 1, c, `It has ${r - 1} rows, not ${r}.`]] as [number, number, string][]))
    if (a >= 2 && opts.length < 4) opts.push({ label: L(a, b), pic: arr(t, a, b), ok: false, why: `${w} ${r} ${X} ${c} is ${r} rows of ${c}.` });
  return pickOne(rnd, level, `Which array shows ${r} ${X} ${c}?`, opts);
}
/** "You make an array for 6 × 8. How many rows do you make, and how many go in each row?" */
function arrMakeRC(rnd: Rnd, level: Level): Question {
  const [r, c] = kn(rnd, [4, 9], [6, 10]), why = `In ${r} ${X} ${c}, the first factor is the rows and the second how many in each row: ${L(r, c)}, ${r * c} in all.`;
  return textQ(level, `You make an array for ${r} ${X} ${c}. How many rows do you make, and how many go in each row?`, L(r, c), [[L(r, r), `Each row gets ${c}, not ${r}. ${why}`], [L(c, c), `There are ${r} rows, not ${c}. ${why}`], [L(r + 1, c), `There are ${r} rows, not ${r + 1}. ${why}`], [L(r, c + 1), `Each row gets ${c}, not ${c + 1}. ${why}`]], `${L(r, c)}. ${why}`);
}
/** "Lea has 60 counters and makes an array of 7 rows of 8. How many counters are left?" */
function arrMakeLeft(rnd: Rnd, level: Level): Question {
  const who = pick(rnd, NAMES), [r, c, e] = re(() => { const [r, c] = kn(rnd, [4, 8], [6, 9]), e = int(rnd, 2, 9); return r * c + e <= 100 && e !== c && e !== r ? [r, c, e] : undefined; }), s = r * c, t = s + e;
  const why = `The array uses ${r} ${X} ${c} = ${s}. ${t} ${M} ${s} = ${e} are left.`;
  return nq(level, `${who} has ${t} counters and makes an array of ${r} rows of ${c}. How many counters are left?`, e, [[s, `${s} counters are in the array, not left. ${why}`], [t - r - c, `The array uses ${r} ${X} ${c}, not ${r} + ${c}. ${why}`], [e + c, `The array has ${r} rows, not ${r - 1}. ${why}`], [e - 1 > 0 ? e - 1 : e + 2, why]], `${e}. ${why}`);
}
/** "Kai makes an array with 54 counters, 9 in each row. How many rows are there?" */
function arrMakeRows(rnd: Rnd, level: Level): Question {
  const who = pick(rnd, NAMES), [r, c] = kn(rnd, [6, 9], [6, 10]), s = r * c, why = `Count by ${c}s to ${s}: ${skip(c, r)}. That is ${r} rows, because ${r} ${X} ${c} = ${s}.`;
  return nq(level, `${who} makes an array with ${s} counters, ${c} in each row. How many rows are there?`, r, [[c, `${c} is how many in each row. ${why}`], [s - c, `Do not take ${c} from ${s}. ${why}`], [r + 1, why], [r - 1, why]], `${r}. ${why}`);
}
/** "Which array can you make with exactly 36 counters?" */
function arrMakeWhich(rnd: Rnd, level: Level): Question {
  const [a, b] = kn(rnd, [3, 8], [6, 10]), s = a * b, c: [number, number][] = shuffled(rnd, [[a, b + 1], [a + 1, b - 1], [a - 1, b + 1], [a, b - 1], [a + 1, b], [a - 1, b], [a + 1, b + 1]] as [number, number][]);
  return textQ(level, `Which array can you make with exactly ${s} counters?`, L(a, b), c.filter(([x, y]) => x * y !== s && x !== y && x >= 2).map(([x, y]) => [L(x, y), `${x} ${X} ${y} = ${x * y}, not ${s}. Multiply the rows by the row.`]), `${L(a, b)}. ${a} ${X} ${b} = ${s}.`);
}
/** "Tao makes an array of 6 rows of 8. Tao wants 8 rows of 8. How many more counters does Tao need?" */
function arrMakeMore(rnd: Rnd, level: Level): Question {
  const who = pick(rnd, NAMES), [r, c] = re(() => { const r = int(rnd, 5, 8), c = r + int(rnd, 2, 3); return c <= 10 ? [r, c] : undefined; }), d = c - r, n = d * c, why = `${c} rows of ${c} have ${d} rows more than ${r} rows of ${c}: ${d} ${X} ${c} = ${n}. Check: ${c * c} ${M} ${r * c} = ${n}.`;
  return nq(level, `${who} makes an array of ${r} rows of ${c} counters. ${who} wants ${c} rows of ${c}. How many more counters does ${who} need?`, n, [[d, `${d} more rows are needed, with ${c} in each. ${why}`], [c * c, `That is the whole new array. ${why}`], [d * r, `Each new row has ${c}, not ${r}. ${why}`], [n + c, `${d} rows more, not ${d + 1}. ${why}`]], `${n}. ${why}`);
}

// ---- 1-4: division, how many in each group ----
/** "The trays share 42 stars equally. How many stars does each tray get?" */
function shPic(rnd: Rnd, level: Level): Question {
  const t = T(rnd), [k, n] = kn(rnd, [3, 6], [6, 9]), s = k * n, why = `${s} shared on ${k} trays: ${n} on each, because ${k} ${X} ${n} = ${s}.`;
  return nq(level, `The trays share ${s} ${P(t)} equally. How many ${P(t)} does each tray get?`, n, [[s - k, `Share; do not take ${k} away. ${why}`], [k, `${k} is the number of trays. ${why}`], [n + 1, why], [n - 1, why]], `${n}. ${why}`, { pic: gp(t, k, n) });
}
/** "What is 48 ÷ 6? Count the hearts on one tray." */
function shPicDiv(rnd: Rnd, level: Level): Question {
  const t = T(rnd), [k, n] = kn(rnd, [3, 6], [6, 9]), s = k * n, why = `${s} ${D} ${k} shares ${s} into ${k} equal groups: ${n} in each, because ${k} ${X} ${n} = ${s}.`;
  return nq(level, `What is ${s} ${D} ${k}? Count the ${P(t)} on one tray.`, n, [[s - k, `${D} is not ${M}. ${why}`], [k, `${k} is the number of trays. ${why}`], [n + 1, why], [n - 1, why]], `${n}. ${why}`, { pic: gp(t, k, n) });
}
/** "72 ÷ 8 = 9. Which multiplication checks it?" */
function shCheck(rnd: Rnd, level: Level): Question {
  const [k, n] = kn(rnd, [6, 9], [6, 10]), s = k * n, why = `${s} ${D} ${k} = ${n} means ${k} groups of ${n} make ${s}: ${k} ${X} ${n} = ${s}.`;
  return textQ(level, `${s} ${D} ${k} = ${n}. Which multiplication checks it?`, `${k} ${X} ${n} = ${s}`, [[`${k} ${X} ${s} = ${k * s}`, `${s} is the whole, not a group. ${why}`], [`${n} ${X} ${n} = ${n * n}`, `That is ${n} groups, not ${k}. ${why}`], [`${k} ${X} ${n + 1} = ${k * (n + 1)}`, `It does not make ${s}. ${why}`]], `${k} ${X} ${n} = ${s}. ${why}`);
}
/** "The trays share 24 coins equally. Then 8 more coins are shared equally on the same trays. How many coins are on each tray now?" */
function shMore(rnd: Rnd, level: Level): Question {
  const t = T(rnd), [k, n] = kn(rnd, [3, 5], [5, 7]), j = int(rnd, 2, 3), s = k * n, r = n + j, why = `${s} + ${j * k} = ${s + j * k}, shared on ${k} trays: ${r} each, because ${k} ${X} ${r} = ${s + j * k}.`;
  return nq(level, `The trays share ${s} ${P(t)} equally. Then ${j * k} more ${P(t)} are shared equally on the same trays. How many ${P(t)} are on each tray now?`, r, [[n, `That is before the ${j * k} more. ${why}`], [n + j * k, `The ${j * k} are shared on ${k} trays, not put on one. ${why}`], [s + j * k, `That is all of them; share them. ${why}`], [r + 1, why]], `${r}. ${why}`, { pic: gp(t, k, n) });
}
/** "48 stars are shared equally on 6 trays, or on 8 trays. How many more stars does each tray get with 6 trays than with 8?" */
function shCompare(rnd: Rnd, level: Level): Question {
  const t = T(rnd), [s, a, b] = re(() => { const s = int(rnd, 24, 90), a = int(rnd, 3, 8), b = int(rnd, a + 1, 10); return s % a === 0 && s % b === 0 && s / a <= 10 && s / a - s / b >= 2 && s / a - s / b !== b - a ? [s, a, b] : undefined; });
  const d = s / a - s / b, why = `${s} ${D} ${a} = ${s / a} and ${s} ${D} ${b} = ${s / b}: ${s / a} ${M} ${s / b} = ${d}. Fewer trays, more on each.`;
  return nq(level, `${s} ${P(t)} are shared equally on ${a} trays, or on ${b} trays. How many more ${P(t)} does each tray get with ${a} trays than with ${b} trays?`, d, [[b - a, `Compare what one tray gets, not the trays. ${why}`], [s / a, `That is one tray with ${a} trays. ${why}`], [s / b, `That is one tray with ${b} trays. ${why}`]], `${d}. ${why}`);
}
/** "There are 4 trays with 9 stars on each. All the stars are shared again, equally, on 6 trays. How many stars are on each tray now?" */
function shAgain(rnd: Rnd, level: Level): Question {
  const t = T(rnd), [k, n, j] = re(() => { const k = int(rnd, 3, 8), n = int(rnd, 4, 10), j = int(rnd, 2, 10), s = k * n; return s <= 100 && s % j === 0 && j !== k && s / j !== n && s / j <= 10 && s / j >= 3 && j !== n && s / j !== k ? [k, n, j] : undefined; });
  const s = k * n, r = s / j, why = `${k} ${X} ${n} = ${s} in all. ${s} ${D} ${j} = ${r}, because ${j} ${X} ${r} = ${s}.`;
  return nq(level, `There are ${k} trays with ${n} ${P(t)} on each. All the ${P(t)} are shared again, equally, on ${j} trays. How many ${P(t)} are on each tray now?`, r, [[n, `That is before they are shared again. ${why}`], [s, `That is all of them; share them on ${j} trays. ${why}`], [j, `${j} is the number of trays. ${why}`]], `${r}. ${why}`);
}

// ---- 1-4: division sentences ----
/** "Which division sentence tells how many coins each tray gets?" */
function dsPic(rnd: Rnd, level: Level): Question {
  const t = T(rnd), [k, n] = kn(rnd, [3, 6], [6, 9]), s = k * n, why = `${s} shared on ${k} trays: ${s} ${D} ${k} = ${n}, because ${k} ${X} ${n} = ${s}.`;
  return textQ(level, `Which division sentence tells how many ${P(t)} each tray gets?`, `${s} ${D} ${k} = ${n}`, [[`${s} ${M} ${k} = ${s - k}`, `${D} is not ${M}. ${why}`], [`${s} ${D} ${k} = ${n + 1}`, `${k} ${X} ${n + 1} is ${k * (n + 1)}, not ${s}. ${why}`], [`${s} + ${k} = ${s + k}`, `Share; do not add. ${why}`]], `${s} ${D} ${k} = ${n}. ${why}`, { pic: gp(t, k, n) });
}
/** "The trays show 42 ÷ ___ = 7. What number goes in the blank?" */
function dsBlank(rnd: Rnd, level: Level): Question {
  const t = T(rnd), [k, n] = kn(rnd, [3, 6], [6, 9]), s = k * n, why = `${s} is shared on ${k} trays with ${n} on each: ${s} ${D} ${k} = ${n}.`;
  return nq(level, `The trays show ${s} ${D} ___ = ${n}. What number goes in the blank?`, k, [[n, `${n} is how many on each tray. ${why}`], [s, `${s} is all the ${P(t)}. ${why}`], [s - n, `Count the trays. ${why}`], [k + 1, why], [k - 1, why]], `${k}. ${why}`, { pic: gp(t, k, n) });
}
/** "Which division sentence goes with 7 × 8 = 56?" */
function dsFact(rnd: Rnd, level: Level): Question {
  const [k, n] = kn(rnd, [6, 9], [6, 10]), s = k * n, why = `${k} groups of ${n} make ${s}, so ${s} shared into ${k} groups gives ${n}: ${s} ${D} ${k} = ${n}.`;
  return textQ(level, `Which division sentence goes with ${k} ${X} ${n} = ${s}?`, `${s} ${D} ${k} = ${n}`, [[`${s} ${D} ${k} = ${n + 1}`, `${k} ${X} ${n + 1} is ${k * (n + 1)}. ${why}`], [`${n} ${D} ${k} = ${s}`, `Start with the whole, ${s}. ${why}`], [`${s} ${M} ${k} = ${s - k}`, `${D} is not ${M}. ${why}`]], `${s} ${D} ${k} = ${n}. ${why}`);
}
/** "Sam packs 54 crayons equally into 6 boxes. Which division sentence tells how many go in each box?" */
function dsStory(rnd: Rnd, level: Level): Question {
  const g = pick(rnd, BOX), who = pick(rnd, NAMES), [k, n] = kn(rnd, [4, 9], [6, 10]), s = k * n, why = `${s} ${g[3]} in ${k} equal groups: ${s} ${D} ${k} = ${n}, because ${k} ${X} ${n} = ${s}.`;
  return textQ(level, `${who} packs ${s} ${g[3]} equally into ${k} ${g[1]}. Which division sentence tells how many go in each ${g[0]}?`, `${s} ${D} ${k} = ${n}`, [[`${s} ${D} ${k} = ${n - 1}`, `${k} ${X} ${n - 1} is ${k * (n - 1)}. ${why}`], [`${s} ${M} ${k} = ${s - k}`, `${D} is not ${M}. ${why}`], [`${s} + ${k} = ${s + k}`, `Share; do not add. ${why}`]], `${s} ${D} ${k} = ${n}. ${why}`);
}
/** "What number goes in the blank? ___ ÷ 7 = 9" */
function dsWhole(rnd: Rnd, level: Level): Question {
  const [k, n] = kn(rnd, [6, 9], [7, 10]), s = k * n, why = `${k} equal groups of ${n} make ${k} ${X} ${n} = ${s}, so ${s} ${D} ${k} = ${n}.`;
  return nq(level, `What number goes in the blank? ___ ${D} ${k} = ${n}`, s, [[k + n, `The whole is ${k} groups of ${n}, not ${k} + ${n}. ${why}`], [s - n, `That is ${k - 1} groups. ${why}`], [s + n, `That is ${k + 1} groups. ${why}`], [s - k, why]], `${s}. ${why}`);
}
/** "Which division sentence is true?" */
function dsTrue(rnd: Rnd, level: Level): Question {
  const l = re(() => { const l = [0, 1, 2, 3].map(() => kn(rnd, [4, 9], [6, 10])); return new Set(l.map(([k, n]) => k * n)).size === 4 && new Set(l.map(([k]) => k)).size >= 3 ? l : undefined; });
  const f = ([k, n]: [number, number], d = 0) => `${k * n} ${D} ${k} = ${n + d}`, [g, ...bad] = l;
  return textQ(level, "Which division sentence is true?", f(g), bad.map((x, i) => { const d = i === 1 ? -1 : 1; return [f(x, d), `${x[0]} ${X} ${x[1] + d} is ${x[0] * (x[1] + d)}, not ${x[0] * x[1]}: ${x[0] * x[1]} ${D} ${x[0]} = ${x[1]}. Check each one with a multiplication.`]; }), `${f(g)}. Check: ${g[0]} ${X} ${g[1]} = ${g[0] * g[1]}.`);
}

// ---- 1-4: stories, how many in each group ----
/** "45 children are split into 5 equal teams. How many children are on each team?" */
function dwTeams(rnd: Rnd, level: Level): Question {
  const [k, n] = kn(rnd, [3, 9], [6, 10]), s = k * n, why = `${s} in ${k} equal teams: ${n} on each, because ${k} ${X} ${n} = ${s}.`;
  return nq(level, `${s} children are split into ${k} equal teams. How many children are on each team?`, n, [[s - k, `Split; do not take ${k} away. ${why}`], [k, `${k} is the number of teams. ${why}`], [s + k, `Split; do not add. ${why}`], [n + 1, why], [n - 1, why]], `${n}. ${why}`);
}
/** "Mei shares 48 photos equally among 6 friends. Which division finds how many photos each friend gets?" */
function dwWhich(rnd: Rnd, level: Level): Question {
  const who = pick(rnd, NAMES), [k, n] = kn(rnd, [3, 9], [6, 10]), s = k * n, why = `Sharing ${s} equally among ${k} is ${s} ${D} ${k} = ${n}.`;
  return textQ(level, `${who} shares ${s} photos equally among ${k} friends. Which division finds how many photos each friend gets?`, `${s} ${D} ${k}`, [[`${s} ${M} ${k}`, `${M} gives away only ${k} photos. ${why}`], [`${s} + ${k}`, `Share; do not add. ${why}`], [`${s} ${X} ${k}`, `${X} makes more, not shares. ${why}`]], `${s} ${D} ${k}. ${why}`);
}
/** "Kai has 3 bags of 8 marbles. Kai shares all the marbles equally among 4 friends. How many marbles does each friend get?" */
function dwBags(rnd: Rnd, level: Level): Question {
  const who = pick(rnd, NAMES), [a, b, k] = re(() => { const a = int(rnd, 2, 6), b = int(rnd, 6, 10), k = int(rnd, 3, 9), s = a * b; return s % k === 0 && k !== a && k !== b && s / k !== a && s / k !== b && s / k >= 3 && s / k <= 10 ? [a, b, k] : undefined; });
  const s = a * b, r = s / k, why = `${a} ${X} ${b} = ${s} marbles. ${s} ${D} ${k} = ${r}, because ${k} ${X} ${r} = ${s}.`;
  return nq(level, `${who} has ${a} bags of ${b} marbles. ${who} shares all the marbles equally among ${k} friends. How many marbles does each friend get?`, r, [[s, `That is all the marbles; share them. ${why}`], [b, `That is one bag, not one friend's share. ${why}`], [k, `${k} is the number of friends. ${why}`]], `${r}. ${why}`);
}
/** "A baker makes 50 rolls and sells 8. The rest are put equally into 6 boxes. How many rolls are in each box?" */
function dwSell(rnd: Rnd, level: Level): Question {
  const [k, n] = kn(rnd, [3, 9], [6, 10], 90), s = k * n, e = re(() => { const e = int(rnd, 3, 9); return e !== k && e !== n ? e : undefined; }), why = `${s + e} ${M} ${e} = ${s} rolls are left. ${s} ${D} ${k} = ${n}, because ${k} ${X} ${n} = ${s}.`;
  return nq(level, `A baker makes ${s + e} rolls and sells ${e} of them. The rest are put equally into ${k} boxes. How many rolls are in each box?`, n, [[s, `${s} rolls are left; share them into ${k} boxes. ${why}`], [k, `${k} is the number of boxes. ${why}`], [(s + e) % k === 0 ? (s + e) / k : n + 2, `The ${e} sold rolls are not shared. ${why}`], [n + 1, why]], `${n}. ${why}`);
}
/** "Kai shares 56 cards equally among 7 friends. Lea shares 45 cards equally among 9 friends. How many more cards does each of Kai's friends get?" */
function dwCmp(rnd: Rnd, level: Level): Question {
  const [p, q] = two(rnd), [x, a, y, b] = re(() => { const [x, a] = kn(rnd, [3, 9], [5, 10]), [y, b] = kn(rnd, [3, 9], [2, 9]), d = a - b; return x !== y && d >= 2 && d !== Math.abs(x - y) && x * a !== y * b ? [x, a, y, b] : undefined; });
  const d = a - b, why = `${p}'s friends get ${x * a} ${D} ${x} = ${a}. ${q}'s friends get ${y * b} ${D} ${y} = ${b}. ${a} ${M} ${b} = ${d}.`;
  return nq(level, `${p} shares ${x * a} cards equally among ${x} friends. ${q} shares ${y * b} cards equally among ${y} friends. How many more cards does each of ${p}'s friends get?`, d, [[x * a - y * b > 0 ? x * a - y * b : a + b, `Compare what one friend gets, not all the cards. ${why}`], [a, `That is what one of ${p}'s friends gets. ${why}`], [b, `That is what one of ${q}'s friends gets. ${why}`], [Math.abs(x - y), `Compare the shares, not the friends. ${why}`]], `${d}. ${why}`);
}
/** "Ana and 5 friends share 42 stickers equally. How many stickers does each of them get?" */
function dwSelf(rnd: Rnd, level: Level): Question {
  const who = pick(rnd, NAMES), [k, n] = re(() => { const [k, n] = kn(rnd, [3, 8], [6, 10]); return (k * n) % (k - 1) !== 0 || (k * n) / (k - 1) !== n ? [k, n] : undefined; }), s = k * n;
  const why = `${who} and ${k - 1} friends are ${k} people. ${s} ${D} ${k} = ${n}, because ${k} ${X} ${n} = ${s}.`;
  return nq(level, `${who} and ${k - 1} friends share ${s} stickers equally. How many stickers does each of them get?`, n, [[s % (k - 1) === 0 ? s / (k - 1) : n + 2, `${who} gets a share too: that is ${k} people, not ${k - 1}. ${why}`], [k, `${k} is the number of people. ${why}`], [s - k, `Share; do not take ${k} away. ${why}`], [n - 1, why]], `${n}. ${why}`);
}

// ---- 1-4: division sentences for arrays ----
/** "The array has 32 stars in 4 equal rows. Which division sentence tells how many are in each row?" */
function daEach(rnd: Rnd, level: Level): Question {
  const t = T(rnd), [r, c] = kn(rnd, [3, 5], [6, 9]), s = r * c, why = `${s} in ${r} equal rows: ${s} ${D} ${r} = ${c}, because ${r} ${X} ${c} = ${s}.`;
  return textQ(level, `The array has ${s} ${P(t)} in ${r} equal rows. Which division sentence tells how many are in each row?`, `${s} ${D} ${r} = ${c}`, [[`${s} ${D} ${r} = ${c + 1}`, `${r} ${X} ${c + 1} is ${r * (c + 1)}. ${why}`], [`${s} ${M} ${r} = ${s - r}`, `${D} is not ${M}. ${why}`], [`${s} + ${r} = ${s + r}`, `Share into rows; do not add. ${why}`]], `${s} ${D} ${r} = ${c}. ${why}`, { pic: arr(t, r, c) });
}
/** "The array has 36 hearts with 9 in each row. Which division sentence tells how many rows there are?" */
function daRows(rnd: Rnd, level: Level): Question {
  const t = T(rnd), [r, c] = kn(rnd, [3, 5], [6, 9]), s = r * c, why = `${s} in rows of ${c}: ${s} ${D} ${c} = ${r}, because ${r} ${X} ${c} = ${s}.`;
  return textQ(level, `The array has ${s} ${P(t)} with ${c} in each row. Which division sentence tells how many rows there are?`, `${s} ${D} ${c} = ${r}`, [[`${s} ${D} ${c} = ${r + 1}`, `${r + 1} ${X} ${c} is ${(r + 1) * c}. ${why}`], [`${s} ${M} ${c} = ${s - c}`, `${D} is not ${M}. ${why}`], [`${s} + ${c} = ${s + c}`, `Make rows; do not add. ${why}`]], `${s} ${D} ${c} = ${r}. ${why}`, { pic: arr(t, r, c) });
}
/** "The array shows 40 ÷ ___ = 8. What number goes in the blank?" */
function daBlank(rnd: Rnd, level: Level): Question {
  const t = T(rnd), [r, c] = kn(rnd, [3, 5], [6, 9]), s = r * c, why = `${s} in ${r} rows of ${c}: ${s} ${D} ${r} = ${c}.`;
  return nq(level, `The array shows ${s} ${D} ___ = ${c}. What number goes in the blank?`, r, [[c, `${c} is how many in each row. ${why}`], [s, `${s} is the whole array. ${why}`], [s - c, `Count the rows. ${why}`], [r + 1, why], [r - 1, why]], `${r}. ${why}`, { pic: arr(t, r, c) });
}
/** "An array has 6 rows of 9. Which two division sentences tell about it?" */
function daTwo(rnd: Rnd, level: Level): Question {
  const [r, c] = kn(rnd, [4, 9], [6, 10]), s = r * c, A = `${s} ${D} ${r} = ${c}`, B = `${s} ${D} ${c} = ${r}`, why = `${s} in ${r} rows is ${c} in each: ${A}. ${s} in rows of ${c} is ${r} rows: ${B}.`;
  return textQ(level, `An array has ${r} rows of ${c}. Which two division sentences tell about it?`, `${A} and ${B}`, [[`${A} and ${s} ${D} ${c} = ${r + 1}`, `${r + 1} ${X} ${c} is ${(r + 1) * c}. ${why}`], [`${A} and ${s} ${M} ${c} = ${s - c}`, `${M} takes away one row; it is no division. ${why}`], [`${B} and ${s} ${D} ${r} = ${c + 1}`, `${r} ${X} ${c + 1} is ${r * (c + 1)}. ${why}`]], `${A} and ${B}. ${why}`);
}
/** "54 chairs stand in rows of 9. Which division sentence tells how many rows there are?" */
function daSent(rnd: Rnd, level: Level): Question {
  const [r, c] = kn(rnd, [6, 9], [6, 10]), s = r * c, why = `${s} in rows of ${c}: count by ${c}s to ${s}, ${r} rows. ${s} ${D} ${c} = ${r}.`;
  return textQ(level, `${s} chairs stand in rows of ${c}. Which division sentence tells how many rows there are?`, `${s} ${D} ${c} = ${r}`, [[`${s} ${D} ${c} = ${r + 1}`, `${r + 1} ${X} ${c} is ${(r + 1) * c}. ${why}`], [`${s} ${D} ${c} = ${r - 1}`, `${r - 1} ${X} ${c} is ${(r - 1) * c}. ${why}`], [`${s} ${M} ${c} = ${s - c}`, `${D} is not ${M}. ${why}`]], `${s} ${D} ${c} = ${r}. ${why}`);
}
/** "Which sentence does NOT tell about an array of 7 rows of 8?" */
function daNot(rnd: Rnd, level: Level): Question {
  const [r, c] = kn(rnd, [4, 9], [6, 10]), s = r * c, bad = rnd() < 0.5 ? `${s} ${D} ${r} = ${c + 1}` : `${s} ${D} ${c} = ${r + 1}`, ok = (o: string): [string, string] => [o, `It is true for the array: ${r} rows of ${c} make ${s}.`];
  return textQ(level, `Which sentence does NOT tell about an array of ${r} rows of ${c}?`, bad, [ok(`${s} ${D} ${r} = ${c}`), ok(`${s} ${D} ${c} = ${r}`), ok(`${c} ${X} ${r} = ${s}`)].filter(([o]) => o !== bad), `${bad}. It is not true: ${s} ${D} ${r} = ${c} and ${s} ${D} ${c} = ${r}.`);
}

// ---- 1-4: array division stories ----
/** "56 desks are set out in 7 equal rows. How many desks are in each row?" */
function adEach(rnd: Rnd, level: Level): Question {
  const [, w] = pick(rnd, ROWS), [r, c] = kn(rnd, [3, 9], [6, 10]), s = r * c, why = `${s} in ${r} equal rows: ${c} in each, because ${r} ${X} ${c} = ${s}.`;
  return nq(level, `${s} ${w} are set out in ${r} equal rows. How many ${w} are in each row?`, c, [[s - r, `Share into rows; do not take ${r} away. ${why}`], [r, `${r} is the number of rows. ${why}`], [c + 1, why], [c - 1, why]], `${c}. ${why}`);
}
/** "Mei puts 63 tiles in rows of 9. How many rows does Mei make?" */
function adRows(rnd: Rnd, level: Level): Question {
  const [, w] = pick(rnd, ROWS), who = pick(rnd, NAMES), [r, c] = kn(rnd, [3, 9], [6, 10]), s = r * c, why = `Count by ${c}s to ${s}: ${skip(c, r)}. ${r} rows, because ${r} ${X} ${c} = ${s}.`;
  return nq(level, `${who} puts ${s} ${w} in rows of ${c}. How many rows does ${who} make?`, r, [[s - c, `Make rows; do not take ${c} away. ${why}`], [c, `${c} is how many in each row. ${why}`], [r + 1, why], [r - 1, why]], `${r}. ${why}`);
}
/** "48 plants are set out in 6 equal rows. Which division sentence tells how many plants are in each row?" */
function adSent(rnd: Rnd, level: Level): Question {
  const [, w] = pick(rnd, ROWS), [r, c] = kn(rnd, [4, 9], [6, 10]), s = r * c, why = `${s} in ${r} equal rows: ${s} ${D} ${r} = ${c}, because ${r} ${X} ${c} = ${s}.`;
  return textQ(level, `${s} ${w} are set out in ${r} equal rows. Which division sentence tells how many ${w} are in each row?`, `${s} ${D} ${r} = ${c}`, [[`${s} ${D} ${r} = ${c + 1}`, `${r} ${X} ${c + 1} is ${r * (c + 1)}. ${why}`], [`${s} ${M} ${r} = ${s - r}`, `${D} is not ${M}. ${why}`], [`${s} + ${r} = ${s + r}`, `Share into rows; do not add. ${why}`]], `${s} ${D} ${r} = ${c}. ${why}`);
}
/** "A hall has 48 seats in 6 equal rows. One more row of the same size is added. How many seats are there now?" */
function adAddRow(rnd: Rnd, level: Level): Question {
  const [r, c] = kn(rnd, [4, 8], [6, 10], 90), s = r * c, n = s + c, why = `${s} ${D} ${r} = ${c} seats in each row. One more row: ${s} + ${c} = ${n}.`;
  return nq(level, `A hall has ${s} seats in ${r} equal rows. One more row of the same size is added. How many seats are there now?`, n, [[s + 1, `A row has ${c} seats, not 1. ${why}`], [s + r, `A row has ${c} seats, not ${r}. ${why}`], [s, `One more row is added. ${why}`], [n + c, `Only one row is added. ${why}`]], `${n}. ${why}`);
}
/** "A wall has 4 rows of 9 tiles. Kai moves all the tiles into rows of 6. How many rows are there now?" */
function adMove(rnd: Rnd, level: Level): Question {
  const who = pick(rnd, NAMES), [r, c, d] = re(() => { const [r, c] = kn(rnd, [3, 8], [6, 10]), d = int(rnd, 3, 10), s = r * c; return s % d === 0 && d !== c && s / d !== r && s / d <= 10 && s / d !== d && d !== r ? [r, c, d] : undefined; });
  const s = r * c, n = s / d, why = `${r} ${X} ${c} = ${s} tiles. In rows of ${d}: ${s} ${D} ${d} = ${n}, because ${n} ${X} ${d} = ${s}.`;
  return nq(level, `A wall has ${r} rows of ${c} tiles. ${who} moves all the tiles into rows of ${d}. How many rows are there now?`, n, [[r, `That is before the tiles are moved. ${why}`], [s, `That is all the tiles. ${why}`], [d, `${d} is how many in each new row. ${why}`]], `${n}. ${why}`);
}
/** "Mei plants 48 trees in 6 equal rows. Kai plants 45 trees in 9 equal rows. How many more trees are in each of Mei's rows than in each of Kai's?" */
function adCmp(rnd: Rnd, level: Level): Question {
  const [p, q] = two(rnd), [x, a, y, b] = re(() => { const [x, a] = kn(rnd, [3, 9], [6, 10]), [y, b] = kn(rnd, [3, 9], [3, 9]), d = a - b; return x !== y && d >= 2 && d !== Math.abs(x - y) && x * a !== y * b ? [x, a, y, b] : undefined; });
  const d = a - b, why = `${p}: ${x * a} ${D} ${x} = ${a} in each row. ${q}: ${y * b} ${D} ${y} = ${b}. ${a} ${M} ${b} = ${d}.`;
  return nq(level, `${p} plants ${x * a} trees in ${x} equal rows. ${q} plants ${y * b} trees in ${y} equal rows. How many more trees are in each of ${p}'s rows than in each of ${q}'s?`, d, [[a, `That is one of ${p}'s rows. ${why}`], [b, `That is one of ${q}'s rows. ${why}`], [Math.abs(x - y), `Compare the rows' lengths, not how many rows. ${why}`], [x * a > y * b ? x * a - y * b : a + b, `Compare one row, not all the trees. ${why}`]], `${d}. ${why}`);
}

// ---- 1-5: repeated subtraction ----
/** "63 − 9 − 9 − 9 − 9 − 9 − 9 − 9 = 0. How many times is 9 taken away?" */
function rsCount(rnd: Rnd, level: Level): Question {
  const [k, n] = kn(rnd, [5, 7], [6, 10], 70), s = k * n, why = `Each ${n} taken away is one group: ${k} times, so ${s} ${D} ${n} = ${k}.`;
  return nq(level, `${subs(s, n, k)} = 0. How many times is ${n} taken away?`, k, [[n, `${n} is what is taken away each time. ${why}`], [s - n, `That is the number after one step. ${why}`], [k + 1, `Do not count ${s}: count the ${n}s. ${why}`], [k - 1, why]], `${k}. ${why}`);
}
/** "56 − 8 − 8 − … = 0 shows a division. Which one?" */
function rsDiv(rnd: Rnd, level: Level): Question {
  const [k, n] = kn(rnd, [5, 7], [7, 10], 70), s = k * n, why = `${n} is taken away ${k} times to reach 0: ${s} ${D} ${n} = ${k}.`;
  return textQ(level, `${subs(s, n, k)} = 0 shows a division. Which division sentence is it?`, `${s} ${D} ${n} = ${k}`, [[`${s} ${D} ${n} = ${k + 1}`, `Count the ${n}s taken away again. ${why}`], [`${s} ${D} ${n} = ${k - 1}`, `Count the ${n}s taken away again. ${why}`], [`${s} ${M} ${n} = ${s - n}`, `That is only the first step. ${why}`]], `${s} ${D} ${n} = ${k}. ${why}`);
}
/** "Tao takes away 8 again and again, starting at 72. After 5 times, Tao has 32 left. How many more times can Tao take away 8?" */
function rsPart(rnd: Rnd, level: Level): Question {
  const who = pick(rnd, NAMES), [k, n] = kn(rnd, [7, 10], [6, 10]), j = int(rnd, 2, k - 3), s = k * n, at = s - j * n, r = k - j, why = `From ${at}, take away ${n} until 0: ${at} ${D} ${n} = ${r} more times. In all ${k} times, so ${s} ${D} ${n} = ${k}.`;
  return nq(level, `${who} takes away ${n} again and again, starting at ${s}. After ${j} times, ${who} has ${at} left. How many more times can ${who} take away ${n}?`, r, [[k, `${k} is all the times, from ${s}. ${why}`], [at, `${at} is what is left now. ${why}`], [j, `${j} times are done already. ${why}`], [r + 1, why], [r - 1, why]], `${r}. ${why}`);
}
/** "Which repeated subtraction finds 50 ÷ 10?" */
function rsWhich(rnd: Rnd, level: Level): Question {
  const [k, n] = kn(rnd, [3, 5], [7, 10], 50), s = k * n, why = `${s} ${D} ${n} asks how many ${n}s are in ${s}: take away ${n} until you reach 0, ${k} times.`;
  return textQ(level, `Which repeated subtraction finds ${s} ${D} ${n}?`, `${subs(s, n, k)} = 0`, [[`${subs(s, n, k - 1)} = 0`, `That leaves ${n}, not 0. ${why}`], [`${subs(s, n, k + 1)} = 0`, `That goes past 0. ${why}`], [`${s} ${M} ${n} = ${s - n}`, `Keep taking away until you reach 0. ${why}`]], `${subs(s, n, k)} = 0. ${why}`);
}
/** "A bag has 72 nuts. Each day Lea eats 9 of them. After how many days is the bag empty?" */
function rsStory(rnd: Rnd, level: Level): Question {
  const who = pick(rnd, NAMES), [k, n] = kn(rnd, [6, 10], [6, 10]), s = k * n, why = `Take away ${n} each day until 0: ${k} days, so ${s} ${D} ${n} = ${k}, because ${k} ${X} ${n} = ${s}.`;
  return nq(level, `A bag has ${s} nuts. Each day ${who} eats ${n} of them. After how many days is the bag empty?`, k, [[n, `${n} is how many are eaten each day. ${why}`], [s - n, `That is what is left after one day. ${why}`], [k + 1, why], [k - 1, why]], `${k}. ${why}`);
}
/** "Kai takes away 6 again and again from 48 until 0. Lea takes away 8 again and again from 48 until 0. How many more times does Kai take away?" */
function rsTwo(rnd: Rnd, level: Level): Question {
  const [p, q] = two(rnd), [s, a, b] = re(() => { const s = int(rnd, 24, 100), a = int(rnd, 3, 8), b = int(rnd, a + 1, 10); return s % a === 0 && s % b === 0 && s / a <= 12 && s / a - s / b >= 2 && s / a - s / b !== b - a ? [s, a, b] : undefined; });
  const d = s / a - s / b, why = `${p}: ${s} ${D} ${a} = ${s / a} times. ${q}: ${s} ${D} ${b} = ${s / b} times. ${s / a} ${M} ${s / b} = ${d}.`;
  return nq(level, `${p} takes away ${a} again and again from ${s} until 0. ${q} takes away ${b} again and again from ${s} until 0. How many more times does ${p} take away than ${q}?`, d, [[b - a, `Compare the times, not the numbers taken. ${why}`], [s / a, `That is ${p}'s times only. ${why}`], [s / b, `That is ${q}'s times only. ${why}`]], `${d}. ${why}`);
}

// ---- 1-5: stories, how many groups ----
/** "54 players are split into teams of 9. How many teams are there?" */
function wgTeams(rnd: Rnd, level: Level): Question {
  const [k, n] = kn(rnd, [3, 9], [6, 10]), s = k * n, why = `Teams of ${n}: ${skip(n, k)}, so ${k} teams. ${s} ${D} ${n} = ${k}.`;
  return nq(level, `${s} players are split into teams of ${n}. How many teams are there?`, k, [[s - n, `Make teams; do not take ${n} away. ${why}`], [n, `${n} is how many on each team. ${why}`], [k + 1, why], [k - 1, why]], `${k}. ${why}`);
}
/** "40 people take boats. Each boat takes 8 people. Which division finds how many boats are needed?" */
function wgWhich(rnd: Rnd, level: Level): Question {
  const [k, n] = kn(rnd, [3, 9], [6, 10]), s = k * n, why = `Groups of ${n} out of ${s}: ${s} ${D} ${n} = ${k} boats.`;
  return textQ(level, `${s} people take boats. Each boat takes ${n} people. Which division finds how many boats are needed?`, `${s} ${D} ${n}`, [[`${s} ${M} ${n}`, `That fills only one boat. ${why}`], [`${s} ${X} ${n}`, `${X} makes more, not groups. ${why}`], [`${s} + ${n}`, `Make groups; do not add. ${why}`]], `${s} ${D} ${n}. ${why}`);
}
/** "A farm picks 4 crates of 9 pears. The pears are packed into bags of 6. How many bags are filled?" */
function wgPack(rnd: Rnd, level: Level): Question {
  const [a, b, n] = re(() => { const a = int(rnd, 2, 6), b = int(rnd, 6, 10), n = int(rnd, 3, 10), s = a * b; return s % n === 0 && n !== b && n !== a && s / n !== a && s / n !== b && s / n >= 3 && s / n <= 10 ? [a, b, n] : undefined; });
  const s = a * b, k = s / n, why = `${a} ${X} ${b} = ${s} pears. Bags of ${n}: ${s} ${D} ${n} = ${k}, because ${k} ${X} ${n} = ${s}.`;
  return nq(level, `A farm picks ${a} crates of ${b} pears. The pears are packed into bags of ${n}. How many bags are filled?`, k, [[s, `That is all the pears. ${why}`], [a, `${a} is the number of crates. ${why}`], [n, `${n} is how many go in each bag. ${why}`]], `${k}. ${why}`);
}
/** "A box has 50 eggs. 2 eggs break. The rest go into cartons of 6. How many cartons are filled?" */
function wgBreak(rnd: Rnd, level: Level): Question {
  const [k, n] = kn(rnd, [3, 9], [6, 10], 90), s = k * n, e = re(() => { const e = int(rnd, 2, 5); return e !== k ? e : undefined; }), why = `${s + e} ${M} ${e} = ${s} eggs. Cartons of ${n}: ${s} ${D} ${n} = ${k}.`;
  return nq(level, `A box has ${s + e} eggs. ${e} eggs break. The rest go into cartons of ${n}. How many cartons are filled?`, k, [[s, `${s} eggs are left; put them in cartons. ${why}`], [n, `${n} is how many go in each carton. ${why}`], [(s + e) % n === 0 ? (s + e) / n : k + 2, `The broken eggs go in no carton. ${why}`], [k - 1, why]], `${k}. ${why}`);
}
/** "72 cards can go in packs of 8 or in packs of 9. How many more packs are there with packs of 8?" */
function wgPacks(rnd: Rnd, level: Level): Question {
  const [s, a, b] = re(() => { const s = int(rnd, 24, 100), a = int(rnd, 3, 8), b = int(rnd, a + 1, 10); return s % a === 0 && s % b === 0 && s / a <= 12 && s / a - s / b >= 2 && s / a - s / b !== b - a ? [s, a, b] : undefined; });
  const d = s / a - s / b, why = `${s} ${D} ${a} = ${s / a} packs and ${s} ${D} ${b} = ${s / b} packs: ${s / a} ${M} ${s / b} = ${d}. Smaller packs, more of them.`;
  return nq(level, `${s} cards can go in packs of ${a} or in packs of ${b}. How many more packs are there with packs of ${a}?`, d, [[b - a, `Compare the packs, not the pack sizes. ${why}`], [s / a, `That is the packs of ${a} only. ${why}`], [s / b, `That is the packs of ${b} only. ${why}`]], `${d}. ${why}`);
}
/** "A class has 14 boys and 13 girls. They make teams of 3. How many teams are there?" */
function wgTwoKinds(rnd: Rnd, level: Level): Question {
  const [k, n] = re(() => { const [k, n] = kn(rnd, [4, 9], [3, 6], 60); return k * n >= 20 ? [k, n] : undefined; }), s = k * n, a = re(() => { const a = int(rnd, 6, s - 6); return a !== s - a ? a : undefined; }), b = s - a, why = `${a} + ${b} = ${s} children. Teams of ${n}: ${s} ${D} ${n} = ${k}.`;
  return nq(level, `A class has ${a} boys and ${b} girls. They make teams of ${n}. How many teams are there?`, k, [[s, `That is all the children; make teams. ${why}`], [Math.floor(a / n) === k ? k + 2 : Math.floor(a / n), `The girls make teams too. ${why}`], [n, `${n} is how many on each team. ${why}`], [k + 1, why]], `${k}. ${why}`);
}

// ---- 1-5: making arrays to divide ----
/** "This array has 32 coins, 8 in each row. What is 32 ÷ 8?" */
function mdRows(rnd: Rnd, level: Level): Question {
  const t = T(rnd), [r, c] = kn(rnd, [3, 5], [6, 9]), s = r * c, why = `Rows of ${c}: ${skip(c, r)}, ${r} rows. ${s} ${D} ${c} = ${r}.`;
  return nq(level, `This array has ${s} ${P(t)}, ${c} in each row. What is ${s} ${D} ${c}?`, r, [[c, `${c} is how many in each row. ${why}`], [s - c, `${D} is not ${M}. ${why}`], [r + 1, why], [r - 1, why]], `${r}. ${why}`, { pic: arr(t, r, c) });
}
/** "Which array shows 24 stars in rows of 8?" (four arrays) */
function mdPick(rnd: Rnd, level: Level): Question {
  const t = T(rnd), [r, c] = kn(rnd, [2, 3], [6, 8]), s = r * c, opts: Opt[] = [{ label: L(r, c), pic: arr(t, r, c), ok: true, why: `${s} in rows of ${c}: ${s} ${D} ${c} = ${r} rows.` }];
  for (const [a, b, w] of shuffled(rnd, [[r + 1, c, `It has ${(r + 1) * c}, not ${s}.`], [r, c + 1, `Its rows have ${c + 1}, not ${c}.`], [r, c - 1, `Its rows have ${c - 1}, not ${c}.`], [r - 1, c, `It has ${(r - 1) * c}, not ${s}.`]] as [number, number, string][]))
    if (a >= 2 && opts.length < 4) opts.push({ label: L(a, b), pic: arr(t, a, b), ok: false, why: `${w} ${s} in rows of ${c} is ${r} rows.` });
  return pickOne(rnd, level, `Which array shows ${s} ${P(t)} in rows of ${c}?`, opts);
}
/** "You make an array for 42 ÷ 6 with 6 rows. How many counters go in each row?" */
function mdMake(rnd: Rnd, level: Level): Question {
  const [r, c] = kn(rnd, [6, 9], [6, 10]), s = r * c, why = `${s} counters in ${r} equal rows: ${c} in each, because ${r} ${X} ${c} = ${s}.`;
  return nq(level, `You make an array for ${s} ${D} ${r} with ${r} rows. How many counters go in each row?`, c, [[r, `${r} is the number of rows. ${why}`], [s - r, `${D} is not ${M}. ${why}`], [c + 1, why], [c - 1, why]], `${c}. ${why}`);
}
/** "Which array can be made with 45 counters in 5 equal rows?" */
function mdWhich(rnd: Rnd, level: Level): Question {
  const [r, c] = kn(rnd, [4, 9], [6, 10]), s = r * c, why = `${s} ${D} ${r} = ${c}: ${r} rows of ${c} use all ${s}.`;
  return textQ(level, `Which array can be made with ${s} counters in ${r} equal rows?`, L(r, c), [[L(r, c + 1), `${r} ${X} ${c + 1} is ${r * (c + 1)}. ${why}`], [L(r, c - 1), `${r} ${X} ${c - 1} is ${r * (c - 1)}. ${why}`], [L(r + 1, c), `It must have ${r} rows. ${why}`]], `${L(r, c)}. ${why}`);
}
/** "An array for 56 ÷ 8 has 8 rows. Which other division sentence does the same array show?" */
function mdOther(rnd: Rnd, level: Level): Question {
  const [r, c] = kn(rnd, [4, 9], [6, 10]), s = r * c, why = `The array has ${r} rows of ${c}. Its rows of ${c} also show ${s} ${D} ${c} = ${r}.`;
  return textQ(level, `An array for ${s} ${D} ${r} has ${r} rows. Which other division sentence does the same array show?`, `${s} ${D} ${c} = ${r}`, [[`${s} ${D} ${c} = ${r + 1}`, `${r + 1} ${X} ${c} is ${(r + 1) * c}. ${why}`], [`${s} ${D} ${r} = ${c + 1}`, `${r} ${X} ${c + 1} is ${r * (c + 1)}. ${why}`], [`${s} ${M} ${c} = ${s - c}`, `${M} takes away one row. ${why}`]], `${s} ${D} ${c} = ${r}. ${why}`);
}
/** "Can 50 counters make an array with 8 in each row?" */
function mdCan(rnd: Rnd, level: Level): Question {
  const n = int(rnd, 6, 9), q = int(rnd, 4, Math.min(9, Math.floor(90 / n))), rem = rnd() < 0.5 ? 0 : int(rnd, 1, n - 1), s = q * n + rem;
  const Y = (x: number) => `Yes, ${x} rows`, NO = (x: number) => `No, ${x} left over`, R = rem ? NO(rem) : Y(q), why = rem ? `Count by ${n}s: ${skip(n, q)}; ${s} ${M} ${q * n} = ${rem} are left over.` : `Count by ${n}s: ${skip(n, q)}. ${q} rows of ${n} use all ${s}.`;
  const c: [string, string][] = rem ? [[Y(q), `${q} rows use ${q * n}, not ${s}. ${why}`], [Y(q + 1), `${q + 1} rows need ${(q + 1) * n}. ${why}`], [NO(rem === n - rem ? rem + 1 : n - rem), why]] : [[Y(q + 1), `${q + 1} rows need ${(q + 1) * n}. ${why}`], [Y(q - 1), `${q - 1} rows use ${(q - 1) * n}. ${why}`], [NO(1), `None is left over. ${why}`]];
  return textQ(level, `Can ${s} counters make an array with ${n} in each row?`, R, c, `${R}. ${why}`);
}

// ---- 1-5: number lines to divide ----
/** "The jumps go from 0 to 42. What is 42 ÷ 7?" */
function dnUp(rnd: Rnd, level: Level): Question {
  const [k, n] = kn(rnd, [4, 6], [6, 9], 60), s = k * n, why = `Count the jumps of ${n} from 0 to ${s}: ${k}. ${s} ${D} ${n} = ${k}.`;
  return nq(level, `The jumps go from 0 to ${s}. What is ${s} ${D} ${n}?`, k, [[n, `${n} is the length of each jump. ${why}`], [s - n, `${D} is not ${M}. ${why}`], [k + 1, `Count the jumps, not the stops. ${why}`], [k - 1, why]], `${k}. ${why}`, { pic: lineUp(n, k) });
}
/** "The jumps go back from 48 to 0. What is 48 ÷ 8?" */
function dnBack(rnd: Rnd, level: Level): Question {
  const [k, n] = kn(rnd, [4, 6], [6, 9], 60), s = k * n, why = `Count the jumps of ${n} back from ${s} to 0: ${k}. ${s} ${D} ${n} = ${k}.`;
  return nq(level, `The jumps go back from ${s} to 0. What is ${s} ${D} ${n}?`, k, [[n, `${n} is the length of each jump. ${why}`], [s - n, `That is where the first jump lands. ${why}`], [k + 1, `Count the jumps, not the stops. ${why}`], [k - 1, why]], `${k}. ${why}`, { pic: lineBack(s, n, k) });
}
/** "On a number line, Sam jumps back by 9 from 81. How many jumps reach 0?" */
function dnNoPic(rnd: Rnd, level: Level): Question {
  const who = pick(rnd, NAMES), [k, n] = kn(rnd, [6, 10], [6, 10]), s = k * n, why = `Each jump back is ${n}: ${k} jumps reach 0, because ${k} ${X} ${n} = ${s}. ${s} ${D} ${n} = ${k}.`;
  return nq(level, `On a number line, ${who} jumps back by ${n} from ${s}. How many jumps reach 0?`, k, [[n, `${n} is the length of each jump. ${why}`], [s - n, `That is where the first jump lands. ${why}`], [k + 1, why], [k - 1, why]], `${k}. ${why}`);
}
/** "Which division sentence does the number line show?" */
function dnSent(rnd: Rnd, level: Level): Question {
  const [k, n] = kn(rnd, [4, 6], [6, 9], 60), s = k * n, why = `${k} jumps of ${n} cover 0 to ${s}: ${s} ${D} ${n} = ${k}.`;
  return textQ(level, "Which division sentence does the number line show?", `${s} ${D} ${n} = ${k}`, [[`${s} ${D} ${n} = ${k + 1}`, `Count the jumps, not the stops. ${why}`], [`${s} ${M} ${n} = ${s - n}`, `That is one jump only. ${why}`], [`${s} + ${n} = ${s + n}`, `Make jumps of ${n}; do not add. ${why}`]], `${s} ${D} ${n} = ${k}. ${why}`, { pic: lineUp(n, k) });
}
/** "Kai jumps back by 7 from 56 and is at 35. How many more jumps reach 0?" */
function dnPart(rnd: Rnd, level: Level): Question {
  const who = pick(rnd, NAMES), [k, n] = kn(rnd, [6, 8], [6, 8], 60), j = int(rnd, 2, k - 3), s = k * n, at = s - j * n, r = k - j, why = `From ${at}, jumps of ${n} back to 0: ${at} ${D} ${n} = ${r}. In all ${k} jumps, so ${s} ${D} ${n} = ${k}.`;
  return nq(level, `${who} jumps back by ${n} from ${s} and is at ${at}. How many more jumps reach 0?`, r, [[k, `${k} is all the jumps, from ${s}. ${why}`], [j, `${j} jumps are done already. ${why}`], [at, `${at} is where ${who} is now. ${why}`], [r + 1, why], [r - 1, why]], `${r}. ${why}`, { pic: { kind: "nline", from: 0, to: Math.ceil(s / 10) * 10, start: s, steps: Array(j).fill(-n), end: true } as CountPic });
}
/** "From 0 to 48, how many more jumps of 6 than jumps of 8 are there?" */
function dnCmp(rnd: Rnd, level: Level): Question {
  const [s, a, b] = re(() => { const s = int(rnd, 24, 100), a = int(rnd, 3, 8), b = int(rnd, a + 1, 10); return s % a === 0 && s % b === 0 && s / a <= 12 && s / a - s / b >= 2 && s / a - s / b !== b - a ? [s, a, b] : undefined; });
  const d = s / a - s / b, why = `Jumps of ${a}: ${s} ${D} ${a} = ${s / a}. Jumps of ${b}: ${s} ${D} ${b} = ${s / b}. ${s / a} ${M} ${s / b} = ${d}.`;
  return nq(level, `From 0 to ${s} on a number line, how many more jumps of ${a} are there than jumps of ${b}?`, d, [[b - a, `Compare the jumps, not their lengths. ${why}`], [s / a, `That is the jumps of ${a} only. ${why}`], [s / b, `That is the jumps of ${b} only. ${why}`]], `${d}. ${why}`);
}

// ---- 1-6: × and ÷ stories, one factor at most 5 ----
/** f from 2 to 5 and m from 6 to 10. */
const f5 = (rnd: Rnd): [number, number] => [int(rnd, 2, 5), int(rnd, 6, 10)];
/** "One pack has 4 juice boxes. How many juice boxes are in 9 packs?" (either factor the small one) */
function pmMul(rnd: Rnd, level: Level): Question {
  const [f, m] = f5(rnd), [k, n] = rnd() < 0.5 ? [f, m] : [m, f], s = k * n, why = `${k} packs of ${n}: ${k} ${X} ${n} = ${s}.`;
  return nq(level, `One pack has ${n} juice boxes. How many juice boxes are in ${k} packs?`, s, [[k + n, `Equal packs: multiply, do not add. ${why}`], [s - n, `That is ${k - 1} packs. ${why}`], [s + n, `That is ${k + 1} packs. ${why}`]], `${s}. ${why}`);
}
/** "40 crayons are shared equally by 5 children. How many crayons does each child get?" */
function pmDiv(rnd: Rnd, level: Level): Question {
  const [f, m] = f5(rnd), [k, n] = rnd() < 0.5 ? [f, m] : [m, f], s = k * n, why = `${s} ${D} ${k} = ${n}, because ${k} ${X} ${n} = ${s}.`;
  return nq(level, `${s} crayons are shared equally by ${k} children. How many crayons does each child get?`, n, [[s - k, `Share; do not take ${k} away. ${why}`], [k, `${k} is the number of children. ${why}`], [n + 1, why], [n - 1, why]], `${n}. ${why}`);
}
/** "Mei puts 4 stickers on each page and uses 36 stickers. How many pages does Mei fill?" */
function pmPages(rnd: Rnd, level: Level): Question {
  const who = pick(rnd, NAMES), [f, m] = f5(rnd), [k, n] = rnd() < 0.5 ? [f, m] : [m, f], s = k * n, why = `${s} in groups of ${n}: ${s} ${D} ${n} = ${k}, because ${k} ${X} ${n} = ${s}.`;
  return nq(level, `${who} puts ${n} stickers on each page and uses ${s} stickers. How many pages does ${who} fill?`, k, [[s - n, `Make groups of ${n}; do not take ${n} away. ${why}`], [n, `${n} is how many go on each page. ${why}`], [s, `${s} is all the stickers. ${why}`], [k + 1, why]], `${k}. ${why}`);
}
/** "Each bag has 7 apples. How many apples are in 4 bags? Which shows how to solve it?" (× or ÷) */
function pmChoose(rnd: Rnd, level: Level): Question {
  const [f, m] = f5(rnd), s = f * m, mul = rnd() < 0.5;
  if (mul) {
    const why = `${f} bags with ${m} in each are equal groups: multiply, ${f} ${X} ${m} = ${s}.`;
    return textQ(level, `Each bag has ${m} apples. How many apples are in ${f} bags? Which shows how to solve it?`, `${f} ${X} ${m}`, [[`${f} + ${m}`, `That adds one bag to the number of bags. ${why}`], [`${m} ${M} ${f}`, `Nothing is taken away. ${why}`], [`${s} ${D} ${f}`, `${D} shares a total; here the total is what you find. ${why}`]], `${f} ${X} ${m}. ${why}`);
  }
  const why = `${s} apples shared into ${f} equal bags: divide, ${s} ${D} ${f} = ${m}.`;
  return textQ(level, `${s} apples are put equally into ${f} bags. How many apples are in each bag? Which shows how to solve it?`, `${s} ${D} ${f}`, [[`${s} ${X} ${f}`, `${X} makes more; the apples are shared. ${why}`], [`${s} ${M} ${f}`, `That takes away only ${f} apples. ${why}`], [`${s} + ${f}`, `Share; do not add. ${why}`]], `${s} ${D} ${f}. ${why}`);
}
/** "Sam buys 3 packs of 8 pens and shares all the pens equally among 4 friends. How many pens does each friend get?" */
function pmTwoStep(rnd: Rnd, level: Level): Question {
  const who = pick(rnd, NAMES), [f, m, j] = re(() => { const [f, m] = f5(rnd), j = int(rnd, 2, 5), s = f * m; return s % j === 0 && j !== f && s / j !== m && s / j !== f && s / j !== j ? [f, m, j] : undefined; });
  const s = f * m, r = s / j, why = `${f} ${X} ${m} = ${s} pens. ${s} ${D} ${j} = ${r}, because ${j} ${X} ${r} = ${s}.`;
  return nq(level, `${who} buys ${f} packs of ${m} pens and shares all the pens equally among ${j} friends. How many pens does each friend get?`, r, [[s, `That is all the pens; share them. ${why}`], [m, `That is one pack, not one share. ${why}`], [r + j, why], [r - 1, why]], `${r}. ${why}`);
}
/** "Mei has 4 boxes of 7 crayons. Tao has 5 boxes of 6 crayons. How many more crayons does Tao have than Mei?" */
function pmCmp(rnd: Rnd, level: Level): Question {
  const [p, q] = two(rnd), [a, n, b, m] = re(() => { const a = int(rnd, 2, 5), n = int(rnd, 6, 10), b = int(rnd, 2, 5), m = int(rnd, 6, 10), d = b * m - a * n; return a !== b && n !== m && d >= 2 && d !== Math.abs(n - m) && d !== Math.abs(a - b) ? [a, n, b, m] : undefined; });
  const d = b * m - a * n, why = `${p}: ${a} ${X} ${n} = ${a * n}. ${q}: ${b} ${X} ${m} = ${b * m}. ${b * m} ${M} ${a * n} = ${d}.`;
  return nq(level, `${p} has ${a} boxes of ${n} crayons. ${q} has ${b} boxes of ${m} crayons. How many more crayons does ${q} have than ${p}?`, d, [[a * n + b * m, `Compare; do not add. ${why}`], [b * m, `That is only ${q}'s crayons. ${why}`], [a * n, `That is only ${p}'s crayons. ${why}`], [Math.abs(n - m), `Compare all the crayons, not one box. ${why}`]], `${d}. ${why}`);
}

// ---- 1-6: equal groups and arrays as tools ----
/** "Each tray holds 8 mooncakes. How many mooncakes are on 5 trays? Use the picture." */
function egTray(rnd: Rnd, level: Level): Question {
  const t = T(rnd), [k, n] = kn(rnd, [4, 6], [6, 9]), s = k * n, why = `${k} trays of ${n}: ${k} ${X} ${n} = ${s} (${skip(n, k)}).`;
  return nq(level, `Each tray holds ${n} ${P(t)}. How many ${P(t)} are on ${k} trays? Use the picture.`, s, [[k + n, `Equal groups: multiply, do not add. ${why}`], [s - n, `One tray was missed. ${why}`], [s + n, `There are ${k} trays. ${why}`]], `${s}. ${why}`, { pic: gp(t, k, n) });
}
/** "The stars stand in 4 rows of 9. How many stars are there? Use the array." */
function arSeats(rnd: Rnd, level: Level): Question {
  const t = T(rnd), [r, c] = kn(rnd, [3, 5], [6, 9]), s = r * c, why = `${r} rows of ${c}: ${r} ${X} ${c} = ${s} (${skip(c, r)}).`;
  return nq(level, `The ${P(t)} stand in ${r} rows of ${c}. How many ${P(t)} are there? Use the array.`, s, [[r + c, `Equal rows: multiply, do not add. ${why}`], [s - c, `A row was missed. ${why}`], [s + c, `There are ${r} rows. ${why}`]], `${s}. ${why}`, { pic: arr(t, r, c) });
}
/** "Kai needs 50 coins. The trays hold Kai's coins now. How many more coins does Kai need?" */
function egNeed(rnd: Rnd, level: Level): Question {
  const t = T(rnd), who = pick(rnd, NAMES), [k, n] = kn(rnd, [3, 5], [6, 9]), e = re(() => { const e = int(rnd, 3, 9); return e !== n && e !== k ? e : undefined; }), s = k * n, need = s + e, why = `The trays hold ${k} ${X} ${n} = ${s}. ${need} ${M} ${s} = ${e}.`;
  return nq(level, `${who} needs ${need} ${P(t)}. The trays hold ${who}'s ${P(t)} now. How many more ${P(t)} does ${who} need?`, e, [[s, `${s} is what the trays hold now. ${why}`], [need - k - n, `The trays hold ${k} ${X} ${n}, not ${k} + ${n}. ${why}`], [e + n, `There are ${k} trays, not ${k - 1}. ${why}`], [e - 1 > 0 ? e - 1 : e + 2, why]], `${e}. ${why}`, { pic: gp(t, k, n) });
}
/** "Some rows of the hearts are under a card. There are 5 rows in all. How many hearts are there?" */
function arCover(rnd: Rnd, level: Level): Question {
  const t = T(rnd), [r, c] = kn(rnd, [4, 5], [6, 9]), h = int(rnd, 1, 2), s = r * c, why = `${r} rows of ${c}, the hidden rows too: ${r} ${X} ${c} = ${s}.`;
  return nq(level, `Some rows of the ${P(t)} are under a card. There are ${r} rows in all. How many ${P(t)} are there?`, s, [[(r - h) * c, `That is only the rows you can see. ${why}`], [r + c, `${X} is not +. ${why}`], [s + c, `There are ${r} rows. ${why}`], [s - c, `Every row counts. ${why}`]], `${s}. ${why}`, { pic: arr(t, r, c, h) });
}
/** "How many dots are on all the trays?" (two kinds of trays) */
function egMixed(rnd: Rnd, level: Level): Question {
  const t = T(rnd), [a, b] = shuffled(rnd, [2, 3]), m = int(rnd, 4, 6), z = m + int(rnd, 2, 3), s = a * m + b * z, why = `${a} trays of ${m}: ${a * m}. ${b} trays of ${z}: ${b * z}. ${a * m} + ${b * z} = ${s}.`;
  return nq(level, `How many ${P(t)} are on all the trays?`, s, [[(a + b) * m, `Not every tray has ${m}. ${why}`], [(a + b) * z, `Not every tray has ${z}. ${why}`], [a * m, `The ${b} trays of ${z} count too. ${why}`], [a + b + m + z, `Multiply first, then add. ${why}`]], `${s}. ${why}`, { pic: { kind: "groups", t, sizes: [...Array(a).fill(m), ...Array(b).fill(z)] } });
}
/** "A hall has 4 rows of 9 chairs. A second hall is just the same. How many chairs are in the two halls?" */
function arDouble(rnd: Rnd, level: Level): Question {
  const [r, c] = kn(rnd, [3, 5], [6, 10], 50), s = r * c, why = `One hall: ${r} ${X} ${c} = ${s}. Two halls: ${s} + ${s} = ${2 * s}.`;
  return nq(level, `A hall has ${r} rows of ${c} chairs. A second hall is just the same. How many chairs are in the two halls?`, 2 * s, [[s, `That is one hall. ${why}`], [s + 2, `The second hall has ${s} chairs, not 2. ${why}`], [(r + 2) * c, `Two halls double all the rows, not 2 rows more. ${why}`], [2 * s + c, why]], `${2 * s}. ${why}`);
}

/** Six questions: slot i of each chapter, easy, easy, medium, medium, hard, hard. */
const Q6 = (...f: ((rnd: Rnd, level: Level) => Question)[]) => (rnd: Rnd): Question[] => six((i, level) => f[i](rnd, level));
const T1 = {
  // 1-1
  count: Q6(cntGK, cntAll, cntLoose, skipStop, addGroups, growEach),
  relG: Q6(picMul, addOfMul, oneMoreAdd, saysMul, (r, l) => blankGrp(r, l, true), (r, l) => blankGrp(r, l, false)),
  storyG: Q6(stEach, stWhich, stMore, stPrice, stLeft, stTwoBoxes),
  relate: Q6(eqTrue, addOfMul, blankRep, mulOfAdd, (r, l) => blankGrp(r, l, rnd01(r)), notSame),
  exprG: Q6(exprPic, exprMeans, exprLoose, exprTwo, exprEqual, exprMost),
  sentG: Q6(sentPic, sentStory, sentUnknown, sentLoose, sentBlank, sentMore),
  // 1-2
  sentN: Q6(nlSent, nlCount, nlBlank, nlStory, nlEnd, nlOneMore),
  mulN: Q6(nlVal, nlLand, nlNext, nlWhich, nlFarther, nlTwoSizes),
  // 1-3
  sentA: Q6(arrSent, arrHowMany, arrCoverSent, arrAddRow, arrNoPic, arrSplit),
  twoA: Q6(arrTwo, arrOther, commBlank, arrTurn, twoPairs, whoRight),
  storyA: Q6(aStRows, aStWhich, aStAddRows, aStEmpty, aStCmp, aStBoxes),
  exprA: Q6(arrExpr, arrExprOther, arrExprCover, arrExprNot, arrExprSplit, arrExprRow),
  makeA: Q6(arrPick, arrMakeRC, arrMakeLeft, arrMakeRows, arrMakeWhich, arrMakeMore),
  // 1-4
  divG: Q6(shPic, shPicDiv, shCheck, shMore, shCompare, shAgain),
  sentDG: Q6(dsPic, dsBlank, dsFact, dsStory, dsWhole, dsTrue),
  storyDE: Q6(dwTeams, dwWhich, dwBags, dwSell, dwCmp, dwSelf),
  sentDA: Q6(daEach, daRows, daBlank, daTwo, daSent, daNot),
  storyDA: Q6(adEach, adRows, adSent, adAddRow, adMove, adCmp),
  // 1-5
  repSub: Q6(rsCount, rsDiv, rsPart, rsWhich, rsStory, rsTwo),
  storyDG: Q6(wgTeams, wgWhich, wgPack, wgBreak, wgPacks, wgTwoKinds),
  makeD: Q6(mdRows, mdPick, mdMake, mdWhich, mdOther, mdCan),
  lineD: Q6(dnUp, dnBack, dnNoPic, dnSent, dnPart, dnCmp),
  // 1-6
  tools5: Q6(pmMul, pmDiv, pmPages, pmChoose, pmTwoStep, pmCmp),
  tools: Q6(egTray, arSeats, egNeed, arCover, egMixed, arDouble),
};
function rnd01(rnd: Rnd): boolean { return rnd() < 0.5; }

// ---- Topic 1 introductions (11s and 12s, products past 100: never a question's numbers) ----
const GRP1I: IntroPart = { heading: "Equal groups", text: "Equal groups have the same number in each group. Count the groups, then count one group. To find how many in all, count by the number in one group: once for each group. Things that are in no group are added at the end. More groups of the same size: add the groups first, then count them all." };
const ADD1I: IntroPart = { heading: "Adding and multiplying", text: "Adding the same number again and again is multiplying. Count how many times the number is added: that is the first factor; the number added is the second. 3 × 12 means 3 groups of 12. One group more adds one more of that number; one group less takes one away. A blank before × is how many groups." };
const STG1I: IntroPart = { heading: "Equal-group stories", text: "Find how many groups and how many in each. Multiply them: groups × how many in each. Then read on: is there a second step? Some more are given, some go away, each group grows, or two people's groups are put together." };
const EXP1I: IntroPart = { heading: "Expressions", text: "An expression is numbers and signs without =, like 3 × 12. A number sentence has = and an answer, like 3 × 12 = 36. For equal groups, write the number of groups, ×, and the number in each. Things in no group: add them with +. Two kinds of groups: write each kind, then add. To compare expressions, work out each product." };
const SEN1I: IntroPart = { heading: "Multiplication sentences", text: "Write groups × how many in each = how many in all. Check that each number fits: count the groups, count one group, then count by that number. A blank for the groups: count by the group size until you reach the total. New groups of the same size join the old ones: add the groups, then multiply." };
const NL1I: IntroPart = { heading: "Jumps on a number line", text: "Equal jumps from 0 show a multiplication: the number of jumps × the length of each jump = where they land. Count the jumps (the arcs), not the stops. One jump more lands one jump length farther. Jumps of two lengths: work out each part, then add." };
const ARR1I: IntroPart = { heading: "Arrays", text: "An array has equal rows. Rows × how many in each row = how many in all. Rows under a card count too. A new row adds one row length. An array can be split into two smaller arrays: the two parts add up to the whole." };
const TWO1I: IntroPart = { heading: "One array, two sentences", text: "Read an array by rows or by columns: 3 rows of 12 is 3 × 12, and its 12 columns of 3 are 12 × 3. Both make 36. Changing the order of the factors does not change the product. Turned around, the rows become the columns." };
const AST1I: IntroPart = { heading: "Array stories", text: "Find the rows and how many are in each row, then multiply. Then read on: rows may be added, some places may be empty, two arrays may be compared, or several boxes may each hold the same array." };
const MKA1I: IntroPart = { heading: "Making arrays", text: "To make an array for 3 × 12, make 3 rows with 12 in each. To check an array, multiply its rows by its row. With a number of counters and a row length, count by the row length to find the rows. Counters not in the array are left over." };
const SHR1I: IntroPart = { heading: "Sharing equally", text: "Division shares a whole into equal groups. 132 ÷ 12 means 132 shared into 12 equal groups: how many in each? Check with multiplication: 12 × 11 = 132. Fewer groups means more in each group. Two steps: find the whole first, then share it." };
const DVS1I: IntroPart = { heading: "Division sentences", text: "Write the whole ÷ the number of groups = how many in each. Every division goes with a multiplication: 12 × 11 = 132, so 132 ÷ 12 = 11. A blank for the whole: multiply. A sentence is true only if its multiplication check works." };
const DST1I: IntroPart = { heading: "Sharing stories", text: "Find the whole and the number of equal groups, then divide. Two steps: work out the whole first (bags of marbles, or what is left after some are sold). Count everyone who shares: you and 3 friends are 4 people." };
const DAR1I: IntroPart = { heading: "Division and arrays", text: "An array shows two divisions. The whole ÷ the rows = how many in each row. The whole ÷ the row length = how many rows. 132 in 11 rows: 132 ÷ 11 = 12 in each row, and 132 ÷ 12 = 11 rows." };
const DAS1I: IntroPart = { heading: "Array division stories", text: "A number set out in equal rows: divide by the rows to find how many in each row, or by the row length to find how many rows. Moving the things into new rows keeps the whole: find it first, then divide again." };
const REP1I: IntroPart = { heading: "Repeated subtraction", text: "Take the same number away again and again until you reach 0. Each time is one group, so the number of times is the answer of the division. Part of the way done: count the times still needed from what is left. Taking away bigger numbers needs fewer times." };
const WG1I: IntroPart = { heading: "How many groups?", text: "Division also finds how many groups: the whole ÷ the size of each group. Count by the group size until you reach the whole. Two steps: find the whole first (crates of pears, eggs that are left, boys and girls), then make the groups." };
const MKD1I: IntroPart = { heading: "Arrays for division", text: "To model 132 ÷ 11, make 11 rows and share the counters into them: 12 in each row. The same array also shows 132 ÷ 12 = 11. A number can make rows of a size only if counting by that size lands on it; otherwise some are left over." };
const NLD1I: IntroPart = { heading: "Dividing on a number line", text: "Jumps of the same length from 0 to a number, or back from it to 0, show a division: the number of jumps is the answer. Count the arcs, not the stops. Part of the way: count the jumps still needed from where you are." };
const TL1I: IntroPart = { heading: "Choosing × or ÷", text: "Read what the story asks. Equal groups and the whole is missing: multiply. The whole is known and the groups or how many in each is missing: divide. Draw groups or an array if it helps. Two steps: do one, then use its answer." };
const TLG1I: IntroPart = { heading: "Groups and arrays as tools", text: "Draw or look at the groups or the array: count the groups or rows, count one of them, then multiply. Parts under a card count too. Different groups: multiply each kind, then add. What is still needed: the goal take away what you have." };

const T1I = {
  count: [GRP1I, ex("11 trays with 12 on each: count by 12s eleven times, **132 in all**. With 5 more below the trays: **137**.")],
  relG: [ADD1I, ex("12 + 12 + 12 adds 12 three times: **3 × 12 = 36**. One group more: 36 and 12 more, so **4 × 12 = 48**.")],
  storyG: [STG1I, ex("A shop has 11 boxes of 12 cups: **11 × 12 = 132 cups**. 12 cups break: **120 cups are left**.")],
  relate: [ADD1I, ex("12 + 12 + 12 + 12 + 12 adds 12 five times: **5 × 12**. 4 × 12 and 12 more is also 5 × 12.")],
  exprG: [EXP1I, ex("11 trays of 12 and 3 more below: **11 × 12 + 3**. Which is more, 11 × 12 or 12 × 12? 132 and 144, so **12 × 12**.")],
  sentG: [SEN1I, ex("11 groups of 12: **11 × 12 = 132**. 132 in groups of 12: ___ × 12 = 132, count by 12s eleven times, so **11 groups**.")],
  sentN: [NL1I, ex("11 jumps of 12 from 0 land on 132: **11 × 12 = 132**. One jump more lands on 144: **12 × 12 = 144**.")],
  mulN: [NL1I, ex("To find 11 × 12, jump 12 from 0 eleven times: 12, 24, 36 … **132**. 3 jumps of 11 and then 2 jumps of 12: 33 and 24, **57 in all**.")],
  sentA: [ARR1I, ex("An array of 11 rows of 12: **11 × 12 = 132**. Split into 5 rows and 6 rows: 5 × 12 + 6 × 12 = 132.")],
  twoA: [TWO1I, ex("An array of 11 rows of 12 shows **11 × 12 = 132** and **12 × 11 = 132**.")],
  storyA: [AST1I, ex("A hall has 11 rows of 12 seats: **132 seats**. 2 more rows of 12 are added: 13 rows of 12, **156 seats**.")],
  exprA: [EXP1I, ARR1I, ex("11 rows of 12: **11 × 12** or **12 × 11**. One more row: 12 × 12.")],
  makeA: [MKA1I, ex("For 11 × 12, make **11 rows of 12**: 132 counters. With 140 counters, **8 are left over**.")],
  divG: [SHR1I, ex("132 mooncakes on 12 trays, the same on each: 12 × 11 = 132, so **11 on each tray**.")],
  sentDG: [SHR1I, DVS1I, ex("12 trays share 132 buns: **132 ÷ 12 = 11**, because 12 × 11 = 132.")],
  storyDE: [DST1I, ex("Ana and 11 friends share 144 cards: that is 12 people, **144 ÷ 12 = 12 cards each**.")],
  sentDA: [DAR1I, ex("An array of 11 rows of 12 shows **132 ÷ 11 = 12** and **132 ÷ 12 = 11**.")],
  storyDA: [DAS1I, ex("144 chairs in 12 equal rows: **12 in each row**. A wall of 11 rows of 12 tiles moved into rows of 11: 132 ÷ 11, **12 rows**.")],
  repSub: [REP1I, ex("48 − 12 − 12 − 12 − 12 = 0: 12 is taken away 4 times, so **48 ÷ 12 = 4**.")],
  storyDG: [WG1I, ex("132 children in teams of 11: 11, 22, 33 … 132, so **12 teams**. 2 crates of 66 apples in bags of 12: 132 ÷ 12, **11 bags**.")],
  makeD: [MKD1I, ex("132 counters in 11 rows: **12 in each row**. 134 counters in rows of 12: 11 rows and **2 left over**.")],
  lineD: [NLD1I, ex("Jumps of 12 from 0 to 132: 12, 24 … 132, **11 jumps**, so 132 ÷ 12 = 11. Back from 132 by 11s: **12 jumps**.")],
  tools5: [TL1I, ex("Each box holds 12 pens; how many in 3 boxes? **3 × 12 = 36**. 36 pens shared by 3: **36 ÷ 3 = 12**.")],
  tools: [TLG1I, ex("2 trays of 11 and 3 trays of 12: 22 and 36 make **58 in all**. Two halls of 11 rows of 12: 132 + 132 = **264**.")],
};

/** The chapters of Topic 1, in course order. */
export const CHAPTERS: GkChapter[] = [
  C("1.1.1", T1I.count, T1.count),
  C("1.1.2", T1I.relG, T1.relG),
  C("1.1.3", T1I.storyG, T1.storyG),
  C("1.1.4", T1I.relate, T1.relate),
  C("1.1.5", T1I.exprG, T1.exprG),
  C("1.1.6", T1I.sentG, T1.sentG),
  C("1.2.1", T1I.sentN, T1.sentN),
  C("1.2.2", T1I.mulN, T1.mulN),
  C("1.3.1", T1I.sentA, T1.sentA),
  C("1.3.2", T1I.twoA, T1.twoA),
  C("1.3.3", T1I.storyA, T1.storyA),
  C("1.3.4", T1I.exprA, T1.exprA),
  C("1.3.5", T1I.makeA, T1.makeA),
  C("1.4.1", T1I.divG, T1.divG),
  C("1.4.2", T1I.sentDG, T1.sentDG),
  C("1.4.3", T1I.storyDE, T1.storyDE),
  C("1.4.4", T1I.sentDA, T1.sentDA),
  C("1.4.5", T1I.storyDA, T1.storyDA),
  C("1.5.1", T1I.repSub, T1.repSub),
  C("1.5.2", T1I.storyDG, T1.storyDG),
  C("1.5.3", T1I.makeD, T1.makeD),
  C("1.5.4", T1I.lineD, T1.lineD),
  C("1.6.1", T1I.tools5, T1.tools5),
  C("1.6.2", T1I.tools, T1.tools),
];
