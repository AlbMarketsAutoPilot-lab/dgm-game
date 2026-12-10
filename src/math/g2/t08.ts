// Math mode M9, Grade 2 Topic 8 (split from src/math/g2.ts, audit T2: one file per Topic).
// ==== Topic 8: Work with Time and Money. Grade 1 Topic 13 already names the penny, nickel, dime and quarter, counts
// coins to 99¢, buys with dimes and pennies, and tells time to the hour and half hour; Grade 1 Topic 16 adds the half
// dollar and the dollar coin, counts mixed coins with quarters, trades coins of one kind, and solves one-step money
// stories to 99¢. Topic 8 goes further (Common Core 2.MD.C.7, 2.MD.C.8): coins compared by value and found from clues,
// groups worth exactly $1, counting checked for a mistake, money equations and two-step stories with ¢ and $, trades
// into two kinds of coins or the fewest coins, making change (counting up, the fewest coins, checking the clerk), dollar
// bills to $100, time to five minutes on clock faces and digital clocks, minutes after and before the hour, quarter
// past and quarter to, end times and elapsed times, and a.m. and p.m. (crossing noon) ====
import type { Coin } from "../../render/art-time";
import type { IntroPart, Level, Question } from "../course";
import { numQ, textQ } from "../g1";
import { cap, ex, type GkChapter, int, NAMES, type Opt, pick, pickOne, type Rnd, shuffled, six, W } from "../gk";
import type { CountPic } from "../../render/art-count";
import { C, checked, E, fillIn, M, sides, solve, total } from "./shared";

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
for (const k of Object.keys(T8) as (keyof typeof T8)[]) { const f = T8[k]; T8[k] = (rnd: Rnd) => f(rnd).map(tidy8); }

/** Tidy texts: one dot after a.m./p.m., "1 dime makes", a new sentence after a colon. */
const tidy8s = (t: string) => t.replace(/([ap])\.m\.\./g, "$1.m.").replace(/(?<!and |, )\b1 (penny|nickel|dime|quarter|half dollar|dollar coin|\$\d+ bill) make\b/g, "1 $1 makes").replace(/: Two steps/g, ". Two steps").replace(/\b([Aa]) (?=eraser)/g, "$1n ");
const tidy8 = (q: Question): Question => ({ ...q, question: tidy8s(q.question), right: tidy8s(q.right), wrong: q.wrong.map((w) => ({ ...w, text: tidy8s(w.text) })) });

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

/** The chapters of Topic 8, in course order. */
export const CHAPTERS: GkChapter[] = [
  C("8.1.1", T8I.coinNames, T8.coinNames),
  C("8.1.2", T8I.count1, T8.count1),
  C("8.2.1", T8I.addSub1, T8.addSub1),
  C("8.2.2", T8I.word1, T8.word1),
  C("8.2.3", T8I.exchange1, T8.exchange1),
  C("8.2.4", T8I.change1, T8.change1),
  C("8.3.1", T8I.bills, T8.bills),
  C("8.4.1", T8I.changeB, T8.changeB),
  C("8.4.2", T8I.addSubD, T8.addSubD),
  C("8.4.3", T8I.wordD, T8.wordD),
  C("8.5.1", T8I.exchange2, T8.exchange2),
  C("8.5.2", T8I.equal1, T8.equal1),
  C("8.5.3", T8I.enough1, T8.enough1),
  C("8.6.1", T8I.matchAD, T8.matchAD),
  C("8.6.2", T8I.readWrite, T8.readWrite),
  C("8.6.3", T8I.matchDW, T8.matchDW),
  C("8.6.4", T8I.matchCW, T8.matchCW),
  C("8.7.1", T8I.quarters, T8.quarters),
  C("8.7.2", T8I.endTime, T8.endTime),
  C("8.7.3", T8I.endOrLen, T8.endOrLen),
  C("8.8.1", T8I.ampm, T8.ampm),
  C("8.8.2", T8I.lenAP, T8.lenAP),
];
