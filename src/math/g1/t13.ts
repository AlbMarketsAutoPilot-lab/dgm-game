// Math mode M9, Grade 1 Topic 13 (split from src/math/g1.ts, audit T2: one file per Topic).
// ==== Topic 13: Time and Money (owner, 3 Dec 2026: generators, as for measurement). Kindergarten has no coins and no
// clocks. Grade 1 (Common Core 1.MD.B.3, and the coins of the owner's list): the names and values of the penny, nickel,
// dime and quarter, counting groups of coins to 99¢ (dimes by tens, nickels by fives, then pennies, also out of order),
// coins that make the same amount, buying (enough or not, change, the dimes still needed), the hour and the minute
// hand, telling and writing time to the hour and the half hour on clock faces and digital clocks, times of everyday
// events, an hour or half an hour later or earlier, comparing clocks, clues and time patterns ====
import type { Coin } from "../../render/art-time";
import { cap, ex, type GkChapter, int, make, MINUS, NAMES, pick, type Rnd, shuffled, W } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import type { CountPic } from "../../render/art-count";
import { C, centsQ, CN, countOn13, ct, CV, enough13, groups13, listOf13, nC, numQ, said13, seqOf, textQ, TOYS13, worth13 } from "./shared";

// ---- 13-1: names and values ----
const COINS13: Coin[] = ["p", "n", "d", "q"];
/** "What is this coin called?" (one coin in the picture). */
function coinName13(rnd: Rnd, level: Level): Question {
  const c = pick(rnd, COINS13), nm = (x: Coin) => `a ${CN[x][0]}`;
  return textQ(level, "What is this coin called?", nm(c), COINS13.filter((x) => x !== c).map((x) => [nm(x), `A ${CN[x][0]} is worth ${ct(CV[x])}. This coin is worth ${ct(CV[c])}: it is a ${CN[c][0]}.`]),
    `${nm(c)}. A ${CN[c][0]} is worth ${ct(CV[c])}.`, { pic: { kind: "coins", list: [c] } });
}
/** "How many cents is a nickel worth?" */
function coinValue13(rnd: Rnd, level: Level): Question {
  const c = pick(rnd, COINS13);
  return centsQ(level, `How many cents is a ${CN[c][0]} worth?`, CV[c], COINS13.filter((x) => x !== c).map((x) => [CV[x], `${ct(CV[x])} is a ${CN[x][0]}. A ${CN[c][0]} is worth ${ct(CV[c])}.`]), `${ct(CV[c])}. A ${CN[c][0]} is worth ${CV[c]} ${CV[c] === 1 ? "cent" : "cents"}.`);
}
/** "Which is worth more, a nickel or a dime?" (the bigger coin is not always worth more). */
function coinMore13(rnd: Rnd, level: Level): Question {
  const [a, b] = shuffled(rnd, pick(rnd, [["n", "d"], ["p", "d"], ["p", "n"], ["d", "q"], ["n", "q"]] as [Coin, Coin][])), more = CV[a] > CV[b] ? a : b, less = more === a ? b : a;
  const size = more === "d" ? ` The dime is smaller, but it is worth more.` : "";
  return textQ(level, `Which is worth more, a ${CN[a][0]} or a ${CN[b][0]}?`, `the ${CN[more][0]}`, [[`the ${CN[less][0]}`, `A ${CN[less][0]} is worth ${ct(CV[less])} and a ${CN[more][0]} ${ct(CV[more])}.${size}`],
    ["They are worth the same", `${ct(CV[a])} and ${ct(CV[b])} are not the same.`], ["You cannot tell", `You can tell from their values: ${ct(CV[a])} and ${ct(CV[b])}.`]], `the ${CN[more][0]}. ${cap(CN[more][0])}: ${ct(CV[more])}; ${CN[less][0]}: ${ct(CV[less])}.${size}`);
}
/** "How many pennies make a dime?" */
function coinMake13(rnd: Rnd, level: Level): Question {
  const [s, b] = pick(rnd, [["p", "n"], ["p", "d"], ["n", "d"], ["n", "q"], ["p", "q"]] as [Coin, Coin][]), k = CV[b] / CV[s];
  const by = `Count by ${CV[s]}s up to ${CV[b]}: ${seqOf(CV[s], CV[s], k).join(", ")}.`;
  return numQ(level, `How many ${CN[s][1]} make a ${CN[b][0]}?`, k, [[CV[b], `${CV[b]} is the value of the ${CN[b][0]}, in cents. ${by}`], [CV[s], `${CV[s]} is the value of one ${CN[s][0]}. ${by}`],
    [k + 1, by], [k - 1, by], [1, `One ${CN[s][0]} is only ${ct(CV[s])}. ${by}`]], `${k}. ${by}`, {}, 30);
}
/** "Which coins are worth the same as a quarter?" */
function coinSame13(rnd: Rnd, level: Level): Question {
  const c = pick(rnd, ["d", "q"] as Coin[]), { ok, bad } = groups13(rnd, CV[c], c === "d" ? ["n", "p"] : ["d", "n"]);
  const r = ok.find((g) => Object.values(g).filter((v) => v! > 0).length > (c === "q" ? 1 : 0))!;
  return textQ(level, `Which coins are worth the same as a ${CN[c][0]}?`, said13(r), bad.slice(0, 6).map((g) => [said13(g), `${said13(g)} make ${ct(worth13(g))}, not ${ct(CV[c])}. ${countOn13(g)}`]),
    `${said13(r)}. ${countOn13(r)} A ${CN[c][0]} is worth ${ct(CV[c])} too.`);
}
/** "Kai has 1 dime. Mei has 3 nickels. Who has more money?" */
function coinWho13(rnd: Rnd, level: Level): Question {
  for (;;) {
    const [A, B] = shuffled(rnd, NAMES), [ca, cb] = shuffled(rnd, pick(rnd, [["d", "n"], ["d", "p"], ["n", "p"], ["q", "d"]] as [Coin, Coin][]));
    const ka = int(rnd, 1, 4), kb = int(rnd, 1, 9), va = ka * CV[ca], vb = kb * CV[cb];
    if (va === vb || ka === kb || (ka > kb) === (va > vb) || Math.max(va, vb) > 50) continue;
    const r = va > vb ? A : B, why = `${A}: ${nC(ka, ca)} = ${ct(va)}. ${B}: ${nC(kb, cb)} = ${ct(vb)}.`;
    return textQ(level, `${A} has ${nC(ka, ca)}. ${B} has ${nC(kb, cb)}. Who has more money?`, r, [[r === A ? B : A, `More coins is not always more money. ${why}`], ["They have the same", `${ct(va)} and ${ct(vb)} are not the same. ${why}`],
      ["You cannot tell", `You can tell from the values of the coins. ${why}`]], `${r}. ${why}`);
  }
}

// ---- 13-2: groups of coins ----
/** A group of coins: k of each kind (in `kinds`), worth at most `max`. */
function group13(rnd: Rnd, kinds: Coin[], lo: number, max: number): Partial<Record<Coin, number>> {
  for (;;) {
    const g: Partial<Record<Coin, number>> = {};
    for (const c of kinds) g[c] = int(rnd, 1, c === "d" ? 7 : c === "n" ? (kinds.length === 1 ? 9 : 5) : 9);
    if (worth13(g) >= lo && worth13(g) <= max && listOf13(g).length <= 12) return g;
  }
}
/** "How much money is this?" (the coins in the picture: biggest first, or `mixed` up). */
function coinCount13(rnd: Rnd, level: Level, kinds: Coin[], mixed: boolean, lo: number, max: number): Question {
  const g = group13(rnd, kinds, lo, max), v = worth13(g), list = mixed ? shuffled(rnd, listOf13(g)) : listOf13(g), n = list.length, cnt = countOn13(g);
  const cands: [number, string][] = [[n, `${n} is how many coins there are. Each coin has its own value. ${cnt}`], [v + 10, `Count again. ${cnt}`], [v - 10, `Count again. ${cnt}`], [v + 1, `Count again. ${cnt}`], [v - 1, `Count again. ${cnt}`]];
  if (g.n) cands.unshift([v + 5 * g.n!, `A nickel is worth 5¢, not 10¢. ${cnt}`]);
  if (g.d && g.p) cands.unshift([(g.p ?? 0) * 10 + (g.d ?? 0), `The dimes are the tens and the pennies the ones. ${cnt}`]);
  return centsQ(level, "How much money is this?", v, cands, `${ct(v)}. ${cnt}`, { pic: { kind: "coins", list } });
}
/** "4 dimes and 7 pennies: how many cents is that?" */
function coinWords13(rnd: Rnd, level: Level, kinds: Coin[], lo: number, max: number): Question {
  const g = group13(rnd, kinds, lo, max), v = worth13(g), cnt = countOn13(g), n = listOf13(g).length;
  return centsQ(level, `${cap(said13(g))}: how many cents is that?`, v, [[n, `${n} is how many coins there are. ${cnt}`], [(g.p ?? 0) * 10 + (g.d ?? 0) + 5 * (g.n ?? 0), `The dimes are the tens and the pennies the ones. ${cnt}`],
    [v + 10, `Count again. ${cnt}`], [v - 1, `Count again. ${cnt}`], [v + 1, `Count again. ${cnt}`]], `${ct(v)}. ${cnt}`);
}
/** "Which coins make 63¢?" */
function coinWhich13(rnd: Rnd, level: Level, kinds: Coin[], lo: number, max: number): Question {
  const v = worth13(group13(rnd, kinds, lo, max)), { ok, bad } = groups13(rnd, v, kinds), size = (g: Partial<Record<Coin, number>>) => listOf13(g).length;
  const r = [...ok].sort((a, b) => size(a) - size(b)).find((g) => kinds.every((c) => (g[c] ?? 0) > 0)) ?? ok[0];
  return textQ(level, `Which coins make ${ct(v)}?`, said13(r), bad.filter((g) => Math.abs(size(g) - size(r)) <= 2).slice(0, 8).map((g) => [said13(g), `${said13(g)} make ${ct(worth13(g))}. ${countOn13(g)}`]), `${said13(r)}. ${countOn13(r)}`);
}
/** "Kai has 3 dimes. How many more dimes make 70¢?" or "Kai has 46¢ in dimes and pennies, with 4 dimes. How many pennies?" */
function coinMore13b(rnd: Rnd, level: Level, pennies: boolean): Question {
  const N = pick(rnd, NAMES);
  if (pennies) {
    const d = int(rnd, 2, 8), p = int(rnd, 2, 9), v = 10 * d + p;
    return numQ(level, `${N} has ${ct(v)} in dimes and pennies. There are ${d} dimes. How many pennies are there?`, p, [[d, `${d} is the number of dimes. ${d} dimes make ${10 * d}¢; the pennies make the rest.`], [v - d, `Take away the value of the dimes, ${10 * d}¢, not ${d}.`],
      [p + 1, `${d} dimes make ${10 * d}¢: count on to ${v}.`], [p - 1, `${d} dimes make ${10 * d}¢: count on to ${v}.`]], `${p}. ${d} dimes make ${10 * d}¢, and ${p} pennies make it ${ct(v)}.`);
  }
  const d = int(rnd, 2, 5), t = int(rnd, d + 2, 9);
  return numQ(level, `${N} has ${d} dimes. How many more dimes make ${ct(10 * t)}?`, t - d, [[t, `${ct(10 * t)} is ${t} dimes, but ${N} has ${d} already: ${t} ${MINUS} ${d}.`], [10 * (t - d), `That is how many cents more. Each dime is 10¢: ${10 * (t - d)}¢ is ${t - d} dimes.`],
    [t - d + 1, `Count on by tens from ${10 * d} to ${10 * t}.`], [t - d - 1, `Count on by tens from ${10 * d} to ${10 * t}.`]], `${t - d}. Count on by tens from ${10 * d}: ${seqOf(10 * d + 10, 10, t - d).join(", ")}.`, {}, 99);
}
/** "A ball costs 36¢. Do you have enough money?" (the coins in the picture; `big`: the difference is tens). */
function enough13q(rnd: Rnd, level: Level, big: boolean): Question {
  for (;;) {
    const g = group13(rnd, ["d", "p"], 12, 99), have = worth13(g), diff = big ? pick(rnd, [-30, -20, -10, 10, 20, 30]) : pick(rnd, [-8, -6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 8]), cost = have - diff;
    if (cost < 10 || cost > 99) continue;
    const t = pick(rnd, TOYS13), cnt = countOn13(g), why = `You have ${ct(have)}. ${cnt}`;
    const cands = [[enough13(-diff), `${why} ${have > cost ? `${ct(have)} is more than ${ct(cost)}` : `${ct(have)} is less than ${ct(cost)}`}.`], [enough13(0), `${why} That is not ${ct(cost)}.`],
      [enough13(diff > 0 ? diff + 10 : diff - 10), `${why} Count on from ${ct(Math.min(have, cost))} to ${ct(Math.max(have, cost))}.`], [enough13(diff > 0 ? diff - 10 : diff + 10), `${why} Count on from ${ct(Math.min(have, cost))} to ${ct(Math.max(have, cost))}.`]];
    return textQ(level, `A ${t} costs ${ct(cost)}. Do you have enough money?`, enough13(diff), cands, `${enough13(diff)}. ${why} ${diff > 0 ? `${ct(cost)} + ${ct(diff)} = ${ct(have)}` : `${ct(have)} + ${ct(-diff)} = ${ct(cost)}`}.`, { pic: { kind: "coins", list: listOf13(g) } });
  }
}
/** "You have 4 dimes and 6 pennies. Which can you buy?" */
function buy13(rnd: Rnd, level: Level): Question {
  const g = group13(rnd, ["d", "p"], 30, 79), have = worth13(g), [a, b, c, d] = shuffled(rnd, TOYS13);
  const ok = have - int(rnd, 1, 8), no = shuffled(rnd, [have + int(rnd, 1, 4), have + 10, have + int(rnd, 11, 19)]);
  return textQ(level, `You have ${said13(g)}. Which can you buy?`, `a ${a} for ${ct(ok)}`, [[`a ${b} for ${ct(no[0])}`, `You have ${ct(have)}: ${ct(no[0])} is more.`], [`a ${c} for ${ct(no[1])}`, `You have ${ct(have)}: ${ct(no[1])} is more.`], [`a ${d} for ${ct(no[2])}`, `You have ${ct(have)}: ${ct(no[2])} is more.`]],
    `a ${a} for ${ct(ok)}. You have ${ct(have)}: ${countOn13(g)}`);
}
/** "You have 5 dimes and 4 pennies. A kite costs 74¢. How many more dimes do you need?" */
function dimesNeed13(rnd: Rnd, level: Level): Question {
  const d = int(rnd, 2, 6), p = int(rnd, 1, 9), k = int(rnd, 2, 3), have = 10 * d + p, cost = have + 10 * k, t = pick(rnd, TOYS13);
  return numQ(level, `You have ${d} dimes and ${nC(p, "p")}. A ${t} costs ${ct(cost)}. How many more dimes do you need?`, k, [[10 * k, `${10 * k} is the cents you need. Each dime is 10¢.`], [d + k, `${d + k} dimes is the whole price: you have ${d} already.`],
    [k + 1, `Count on by tens from ${ct(have)}: ${seqOf(have + 10, 10, k).join(", ")}.`], [k - 1, `Count on by tens from ${ct(have)}: ${seqOf(have + 10, 10, k).join(", ")}.`]], `${k}. You have ${ct(have)}; count on by tens: ${seqOf(have + 10, 10, k).join(", ")}.`, {}, 99);
}
/** "You have 6 dimes and 8 pennies. You buy a ball for 63¢. How much money is left?" */
function left13(rnd: Rnd, level: Level): Question {
  const d = int(rnd, 3, 8), p = int(rnd, 4, 9), have = 10 * d + p, cost = 10 * d + int(rnd, 1, p - 1), l = have - cost, t = pick(rnd, TOYS13);
  return centsQ(level, `You have ${d} dimes and ${nC(p, "p")}. You buy a ${t} for ${ct(cost)}. How much money is left?`, l, [[l + 10, `You spend all ${d} dimes: only pennies are left. ${ct(have)} ${MINUS} ${ct(cost)}.`], [cost, `${ct(cost)} is the price. What is left: ${ct(have)} ${MINUS} ${ct(cost)}.`],
    [p, `${p} pennies is before you pay. ${ct(have)} ${MINUS} ${ct(cost)}.`], [l + 1, `Count on from ${ct(cost)} to ${ct(have)}.`], [l - 1, `Count on from ${ct(cost)} to ${ct(have)}.`]], `${ct(l)}. Count on from ${ct(cost)} to ${ct(have)}: ${l} more.`);
}

// ---- clocks ----
const nx13 = (h: number) => (h % 12) + 1, pv13 = (h: number) => ((h + 10) % 12) + 1;
const dg13 = (h: number, m: number) => `${h}:${m ? "30" : "00"}`;
const oc13 = (h: number) => `${h} o'clock`;
const wd13 = (h: number, m: number) => (m ? `half past ${W(h)}` : `${W(h)} o'clock`);
const ck13 = (h: number, m: number, quarter = false): CountPic => ({ kind: "clock", hour: h + m / 60, minute: m, ...(quarter ? { nums: "quarter" as const } : {}) });
const dp13 = (h: number, m: number): CountPic => ({ kind: "digital", h, m });
/** Half an hour later (k = 1) or earlier (k = −1), or an hour (k = ±2). */
function add13(h: number, m: number, k: number): [number, number] {
  let t = (h % 12) * 2 + m / 30 + k; t = ((t % 24) + 24) % 24;
  const hh = Math.floor(t / 2); return [hh === 0 ? 12 : hh, (t % 2) * 30];
}
const HOW13 = "The short hand shows the hour; the long hand shows the minutes: at the 12 it is o'clock, at the 6 it is half past.";
const HALF13 = "At half past, the short hand is halfway between two numbers: the hour is the number it has passed.";
/** "Which clock shows 7:30?" (picture answers): the right clock, a clock an hour off, half an hour off, and a trap. */
function pickClock13(rnd: Rnd, level: Level, h: number, m: number, say: string, quarter: boolean, digital = false): Question {
  const pic = (a: number, b: number) => (digital ? dp13(a, b) : ck13(a, b, quarter)), opt: [string, CountPic, string][] = [];
  const near = shuffled(rnd, [add13(h, m, 2), add13(h, m, -2), add13(h, m, m ? -1 : 1), add13(h, m, m ? 1 : -1)]);
  if (!digital && m === 30) opt.push([`short hand on the ${h}`, { kind: "clock", hour: h, minute: 30, ...(quarter ? { nums: "quarter" as const } : {}) }, `The long hand is right, but at half past ${W(h)} the short hand is halfway between ${h} and ${nx13(h)}.`]);
  if (!digital && m === 0 && h !== 12) opt.push([`hands swapped`, { kind: "clock", hour: 12, minute: h * 5, ...(quarter ? { nums: "quarter" as const } : {}) }, `There the short hand is at 12 and the long hand at ${h}: the hands are swapped. ${HOW13}`]);
  for (const [a, b] of near) opt.push([dg13(a, b), pic(a, b), `That shows ${dg13(a, b)}, ${wd13(a, b)}. ${digital ? "" : HOW13}`.trim()]);
  const wrong = opt.slice(0, 3), right = dg13(h, m);
  return make(level, say, right, wrong.map(([o, , w]) => [o, w]), `${right}. ${digital ? `It reads ${wd13(h, m)}.` : m ? `The long hand is at the 6 and the short hand between ${h} and ${nx13(h)}.` : `The long hand is at the 12 and the short hand at the ${h}.`}`,
    { optionPics: Object.fromEntries([[right, pic(h, m)], ...wrong.map(([o, p]) => [o, p])]), shuffle: true });
}
/** "What time is it?" with a clock face; the answer written as `form`: "7 o'clock", "seven o'clock" or "7:00". */
function readClock13(rnd: Rnd, level: Level, h: number, m: number, form: "oc" | "word" | "digit", quarter: boolean, q = "What time is it?"): Question {
  const f = (a: number, b: number) => (form === "digit" ? dg13(a, b) : form === "word" ? wd13(a, b) : b ? `half past ${a}` : oc13(a)), r = f(h, m);
  const cands: string[][] = [], hourOff = shuffled(rnd, [pv13(h), nx13(h)]);
  if (m === 0 && h !== 12) cands.push([f(12, 0), `12 is where the long hand points. The short hand shows the hour: ${h}.`]);
  if (m === 30) cands.push([f(nx13(h), 30), `The short hand has not reached ${nx13(h)} yet. ${HALF13}`], [f(h, 0), `The long hand is at the 6, not the 12: it is half past.`]);
  if (m === 0) cands.push([f(h, 30), `The long hand is at the 12, not the 6: it is o'clock.`]);
  if (form === "digit" && m === 0 && h !== 12) cands.push([`${h}:12`, `The long hand at the 12 means :00 minutes.`]);
  if (form === "digit" && m === 30) cands.push([`${h}:06`, `The long hand at the 6 means 30 minutes: ${h}:30.`]);
  for (const x of hourOff) cands.push([f(x, m), `The short hand points ${m ? `past ${h}` : `at ${h}`}, not ${x}. ${HOW13}`]);
  return textQ(level, q, r, cands, `${r}. ${m ? `The long hand is at the 6, and the short hand has passed the ${h}.` : `The long hand is at the 12, and the short hand at the ${h}.`}`, { pic: ck13(h, m, quarter) });
}
const hour13 = (rnd: Rnd) => int(rnd, 1, 12);

// ---- 13-3: the two hands ----
/** "Which hand shows the hour?" / "At 3 o'clock, which hand points to the 12?" */
function hands13(rnd: Rnd, level: Level): Question {
  const h = int(rnd, 1, 11), long = rnd() < 0.5;
  const q = long ? `At ${oc13(h)}, which hand points to the 12?` : `At ${oc13(h)}, which hand points to the ${h}?`, r = long ? "the long hand" : "the short hand";
  return textQ(level, q, r, [[long ? "the short hand" : "the long hand", HOW13], ["both hands", `The hands point to different numbers at ${oc13(h)}. ${HOW13}`], ["no hand", `One hand points there. ${HOW13}`]], `${r}. ${HOW13}`);
}
/** "The long hand is missing. The clock shows 5 o'clock. Where does the long hand point?" (and the short hand). */
function missingHand13(rnd: Rnd, level: Level, hide: "hour" | "minute", m: number): Question {
  const h = int(rnd, 1, 11), [nm, other] = hide === "minute" ? ["long", "short"] : ["short", "long"], t = m ? `half past ${h}` : oc13(h);
  const r = hide === "minute" ? (m ? "to the 6" : "to the 12") : m ? `between ${h} and ${nx13(h)}` : `to the ${h}`;
  const cands: string[][] = hide === "minute"
    ? [[`to the ${h}`, `The ${other} hand shows the hour. At ${t}, the long hand points ${r}.`], [m ? "to the 12" : "to the 6", `At ${m ? "o'clock" : "half past"} the long hand points ${m ? "to the 12" : "to the 6"}. At ${t}, ${r}.`], [`to the ${nx13(h)}`, HOW13], [`to the ${m ? 9 : 3}`, HOW13]]
    : [[m ? `between ${pv13(h)} and ${h}` : `to the ${nx13(h)}`, m ? `${HALF13} At ${t}, ${r}.` : `The short hand points to the hour: at ${t}, ${r}.`], [m ? `to the ${h}` : "to the 12", m ? `${HALF13}` : `The long hand points to the 12. The short hand shows the hour: ${h}.`], [m ? `to the ${nx13(h)}` : `to the ${pv13(h)}`, `${HOW13} At ${t}, ${r}.`], ["to the 6", `${HOW13} At ${t}, ${r}.`]];
  return textQ(level, `The ${nm} hand is missing. The clock shows ${t}. Where does the ${nm} hand point?`, r, cands, `${r}. ${hide === "minute" ? HOW13 : m ? HALF13 : `The short hand shows the hour: ${h}.`}`,
    { pic: { kind: "clock", hour: h + m / 60, minute: m, hide } });
}
/** "The short hand points to 8 and the long hand points to 12. What time is it?" */
function handsSaid13(rnd: Rnd, level: Level): Question {
  const h = int(rnd, 1, 11), r = oc13(h);
  return textQ(level, `The short hand points to ${h} and the long hand points to 12. What time is it?`, r, [[oc13(12), `12 is where the long hand points. The short hand shows the hour.`], [`half past ${h}`, `At half past, the long hand points to 6, not 12.`],
    [oc13(nx13(h)), `The short hand points to ${h}: it is ${r}.`], [oc13(pv13(h)), `The short hand points to ${h}: it is ${r}.`]], `${r}. The short hand shows the hour.`);
}

// ---- 13-3: everyday events ----
const EV13: [string, number, string][] = [["eat breakfast", 7, "in the morning"], ["go to school", 8, "in the morning"], ["eat lunch", 12, "in the middle of the day"], ["come home from school", 3, "in the afternoon"], ["eat dinner", 6, "in the evening"], ["go to bed", 8, "at night"]];
const evT = (e: [string, number, string]) => `${oc13(e[1])} ${e[2]}`;
/** "What do you most likely do at 7 o'clock in the morning?" */
function evWhat13(rnd: Rnd, level: Level): Question {
  const [e, ...o] = shuffled(rnd, EV13).filter((x, i, l) => i === 0 || evT(x) !== evT(l[0]));
  return textQ(level, `What do you most likely do at ${evT(e)}?`, e[0], o.map((x) => [x[0], `Most children ${x[0]} at about ${evT(x)}.`]), `${e[0]}. Most children ${e[0]} at about ${evT(e)}.`);
}
/** "When do most children eat breakfast?" */
function evWhen13(rnd: Rnd, level: Level): Question {
  const e = pick(rnd, EV13), other = e[2] === "in the morning" ? "in the evening" : e[2] === "in the middle of the day" ? "at night" : "in the morning";
  const cands = [[`${oc13(e[1])} ${other}`, `${cap(other)} is not the time to ${e[0]}: most children ${e[0]} ${e[2]}.`], ...shuffled(rnd, EV13.filter((x) => evT(x) !== evT(e))).map((x) => [evT(x), `That is when most children ${x[0]}.`])];
  return textQ(level, `When do most children ${e[0]}?`, evT(e), cands, `${evT(e)}.`);
}
/** "Sam eats dinner at the time on the clock. What time is it?" */
function evClock13(rnd: Rnd, level: Level): Question {
  const e = pick(rnd, EV13), N = pick(rnd, NAMES), what = e[0].replace("eat ", "eats ").replace("go to ", "goes to ").replace("come home", "comes home");
  return readClock13(rnd, level, e[1], 0, "word", false, `${N} ${what} at the time on the clock. What time is it?`);
}
/** "What does Kai do first in the day?" (three events and their times) / "Which happens between …?" */
function evOrder13(rnd: Rnd, level: Level, between: boolean): Question {
  const N = pick(rnd, NAMES);
  if (between) {
    const i = int(rnd, 0, 3), [a, mid, c] = [EV13[i], EV13[i + 1], EV13[i + 2]], at = (x: [string, number, string]) => `${x[0]} at ${evT(x)}`;
    return textQ(level, `${N} does these in a day: ${at(a)}, and ${at(c)}. What does ${N} most likely do in between?`, mid[0], shuffled(rnd, EV13.filter((_, j) => j < i || j > i + 2)).map((x) => [x[0], `Most children ${x[0]} at about ${evT(x)}: that is not between ${evT(a)} and ${evT(c)}.`]),
      `${mid[0]}. Most children ${mid[0]} at about ${evT(mid)}, between ${evT(a)} and ${evT(c)}.`);
  }
  const l = shuffled(rnd, [0, 2, 4, 5].map((i) => EV13[i])).slice(0, 3), byDay = [...l].sort((a, b) => EV13.indexOf(a) - EV13.indexOf(b));
  const ask = rnd() < 0.5 ? "first" : "last", r = ask === "first" ? byDay[0] : byDay[2];
  return textQ(level, `${N} does these: ${l.map((x) => `${x[0]} at ${evT(x)}`).join("; ")}. What does ${N} do ${ask} in the day?`, r[0], [...l.filter((x) => x !== r).map((x) => [x[0], `The day goes: ${byDay.map((y) => y[0]).join(", ")}.`]), ["all at the same time", `The times are not the same: ${l.map((x) => evT(x)).join(", ")}.`]],
    `${r[0]}. The day goes: ${byDay.map((y) => `${y[0]} (${evT(y)})`).join(", ")}.`);
}

// ---- later, earlier and patterns ----
/** "The clock shows 11 o'clock. What time will it be 1 hour later?" (or half an hour; earlier). */
function later13(rnd: Rnd, level: Level, h: number, m: number, k: number, form: "word" | "digit", withPic: boolean): Question {
  const [a, b] = add13(h, m, k), f = form === "digit" ? dg13 : wd13, how = Math.abs(k) === 2 ? "1 hour" : "half an hour", dir = k > 0 ? "later" : "earlier";
  void rnd;
  const ask = `What time ${k > 0 ? "will it be" : "was it"} ${how} ${k > 0 ? "later" : "before"}?`, q = withPic ? `Look at the clock. ${ask}` : `It is ${f(h, m)}. ${ask}`;
  void dir;
  const back = add13(h, m, -k), other = add13(h, m, k > 0 ? 3 - Math.abs(k) : Math.abs(k) - 3), more = add13(h, m, 2 * k);
  return textQ(level, q, f(a, b), [[f(back[0], back[1]), `That is ${how} the other way. ${cap(how)} ${k > 0 ? "later" : "earlier"}: ${f(a, b)}.`], [f(other[0], other[1]), `${Math.abs(k) === 2 ? "1 hour: the short hand moves on one number, and the long hand goes all the way round." : "Half an hour: the long hand goes halfway round."}`],
    [f(more[0], more[1]), `That is twice as much. ${cap(how)} ${k > 0 ? "later" : "earlier"}: ${f(a, b)}.`], [f(h, m), `That is the time now. ${cap(how)} ${k > 0 ? "later" : "earlier"}: ${f(a, b)}.`]], `${f(a, b)}. ${cap(how)} ${k > 0 ? "after" : "before"} ${f(h, m)}.`, withPic ? { pic: ck13(h, m) } : {});
}
/** "Which is the same time as 8 o'clock?" / "half past 8"? */
function same13(rnd: Rnd, level: Level, m: number): Question {
  const h = int(rnd, 1, 12), w = m ? `half past ${h}` : oc13(h), r = dg13(h, m);
  const cands = m ? [[`${h}:06`, "Half past means 30 minutes: the long hand at the 6 is :30."], [`${nx13(h)}:30`, `Half past ${h} is after ${h}:00 and before ${nx13(h)}:00.`], [`${h}:00`, `${h}:00 is ${oc13(h)}. Half past adds 30 minutes.`], [`${h}:50`, "Half past means 30 minutes."]]
    : [[`${h}:12`, `${oc13(h)} means 0 minutes: ${h}:00.`], [`12:${String(h).padStart(2, "0")}`, `The hour comes first: ${h}:00.`], [`${nx13(h)}:00`, `That is ${oc13(nx13(h))}.`], [`${h}:30`, `${h}:30 is half past ${h}.`]];
  return textQ(level, `Which is the same time as ${w}?`, r, shuffled(rnd, cands), `${r}. ${m ? "Half past means 30 minutes after the hour." : "O'clock means 0 minutes after the hour."}`);
}
/** "1:00, 2:00, 3:00, ___" (a step of an hour or half an hour, forward or back; `gap`: the missing time in the middle). */
function pattern13(rnd: Rnd, level: Level, step: number, gap: boolean, words = false): Question {
  const h0 = int(rnd, 1, 12), m0 = rnd() < 0.5 ? 30 : 0, l = [0, 1, 2, 3].map((i) => add13(h0, m0, step * i)), f = words ? wd13 : dg13, at = gap ? 2 : 3;
  const shown = l.map(([a, b], i) => (i === at ? "___" : f(a, b))).join(", "), [rh, rm] = l[at];
  const how = `Each time is ${Math.abs(step) === 2 ? "1 hour" : "half an hour"} ${step > 0 ? "later" : "earlier"} than the one before.`;
  const w1 = add13(rh, rm, step), w2 = add13(rh, rm, -step), w3 = add13(rh, rm, step > 0 ? 3 - Math.abs(step) : Math.abs(step) - 3);
  const cands = [[f(w1[0], w1[1]), how], [f(w2[0], w2[1]), how], [f(w3[0], w3[1]), how]];
  if (!words && rh === 1 && rm === 0 && step > 0) cands.unshift(["13:00", "After 12 o'clock comes 1 o'clock."]);
  return textQ(level, `What time is missing? ${shown}`, f(rh, rm), cands, `${f(rh, rm)}. ${how}`);
}
/** "The short hand is between 7 and 8. The long hand points to the 6. What time is it?" / "It is after 5:00 and before 6:00 …" */
function clue13(rnd: Rnd, level: Level, after: boolean): Question {
  const h = int(rnd, 1, 12), r = dg13(h, 30);
  const q = after ? `It is after ${dg13(h, 0)} and before ${dg13(nx13(h), 0)}. The long hand points to the 6. What time is it?` : `The short hand is between ${h} and ${nx13(h)}. The long hand points to the 6. What time is it?`;
  return textQ(level, q, r, [[dg13(nx13(h), 30), `${HALF13} It has passed ${h}, not ${nx13(h)}.`], [dg13(h, 0), "The long hand at the 6 means half past, not o'clock."], [dg13(pv13(h), 30), `${HALF13} The short hand has passed ${h}.`], [`${h}:06`, "The long hand at the 6 means 30 minutes."]],
    `${r}. ${HALF13}`);
}
/** "Kai's clock shows 3:30. Mei's clock shows 4:00. How much later is Mei's clock?" */
function howMuch13(rnd: Rnd, level: Level, story: boolean): Question {
  const [A, B] = shuffled(rnd, NAMES), h = int(rnd, 1, 11), m = pick(rnd, [0, 30]), k = pick(rnd, [1, 2]), [h2, m2] = add13(h, m, k), r = k === 2 ? "1 hour" : "half an hour";
  const q = story ? `${A} starts reading at ${dg13(h, m)} and stops at ${dg13(h2, m2)}. How long does ${A} read?` : `${A}'s clock shows ${dg13(h, m)}. ${B}'s clock shows ${dg13(h2, m2)}. How much later is ${B}'s clock?`;
  return textQ(level, q, r, [[k === 2 ? "half an hour" : "1 hour", `From ${dg13(h, m)} to ${dg13(h2, m2)} the long hand goes ${k === 2 ? "all the way round" : "halfway round"}.`], ["30 hours", "30 is the minutes: 30 minutes is half an hour."], ["2 hours", `From ${dg13(h, m)} to ${dg13(h2, m2)} is ${r}.`]],
    `${r}. From ${dg13(h, m)} to ${dg13(h2, m2)}: the long hand goes ${k === 2 ? "all the way round once" : "halfway round"}.`);
}
/** "The class starts at 9:00. Mei gets there at 8:30. Is Mei early or late?" */
function early13(rnd: Rnd, level: Level): Question {
  const N = pick(rnd, NAMES), h = int(rnd, 2, 11), m = pick(rnd, [0, 30]), k = pick(rnd, [-2, -1, 1, 2]), [h2, m2] = add13(h, m, k), by = Math.abs(k) === 2 ? "1 hour" : "half an hour", ev = pick(rnd, ["The class", "The movie", "The game", "The party"]);
  const r = `${k < 0 ? "early" : "late"} by ${by}`, wrongBy = Math.abs(k) === 2 ? "half an hour" : "1 hour";
  return textQ(level, `${ev} starts at ${dg13(h, m)}. ${N} gets there at ${dg13(h2, m2)}. Is ${N} early or late?`, r, [[`${k < 0 ? "late" : "early"} by ${by}`, `${dg13(h2, m2)} is ${k < 0 ? "before" : "after"} ${dg13(h, m)}.`], [`${k < 0 ? "early" : "late"} by ${wrongBy}`, `From ${k < 0 ? dg13(h2, m2) : dg13(h, m)} to ${k < 0 ? dg13(h, m) : dg13(h2, m2)} is ${by}.`],
    ["on time", `${dg13(h2, m2)} is not ${dg13(h, m)}.`]], `${r}. ${dg13(h2, m2)} is ${by} ${k < 0 ? "before" : "after"} ${dg13(h, m)}.`);
}
/** "The movie starts at 4:00. It lasts 1 hour. When does it end?" */
function ends13(rnd: Rnd, level: Level): Question {
  const h = int(rnd, 1, 11), m = pick(rnd, [0, 30]), k = pick(rnd, [1, 2]), [h2, m2] = add13(h, m, k), how = k === 2 ? "1 hour" : "half an hour", ev = pick(rnd, ["movie", "game", "party", "class"]);
  const w1 = add13(h, m, 3 - k), w2 = add13(h, m, -k);
  return textQ(level, `The ${ev} starts at ${dg13(h, m)}. It lasts ${how}. When does it end?`, dg13(h2, m2), [[dg13(w1[0], w1[1]), `It lasts ${how}, not ${k === 2 ? "half an hour" : "1 hour"}.`], [dg13(w2[0], w2[1]), `It ends ${how} later, not earlier.`], [dg13(h, m), `That is when it starts. It ends ${how} later.`]],
    `${dg13(h2, m2)}. ${cap(how)} after ${dg13(h, m)}.`);
}
/** "Which clock shows the latest time?" (picture answers). */
function latest13(rnd: Rnd, level: Level, half: boolean): Question {
  const start = int(rnd, 1, 8), steps = shuffled(rnd, half ? [0, 1, 2, 3, 4, 5] : [0, 2, 4, 6]).slice(0, 4), ts = steps.map((k) => add13(start, 0, k)), late = rnd() < 0.5;
  const order = [...ts].sort((a, b) => (a[0] % 12) * 2 + a[1] / 30 - ((b[0] % 12) * 2 + b[1] / 30)), r = late ? order[3] : order[0];
  const nm = (t: number[]) => dg13(t[0], t[1]);
  return make(level, `Which clock shows the ${late ? "latest" : "earliest"} time?`, nm(r), ts.filter((t) => t !== r).map((t) => [nm(t), `That shows ${nm(t)}. In order: ${order.map(nm).join(", ")}.`]),
    `${nm(r)}. In order: ${order.map(nm).join(", ")}.`, { optionPics: Object.fromEntries(ts.map((t) => [nm(t), ck13(t[0], t[1])])), shuffle: true });
}
/** "Which digital clock shows the same time?" (a clock face in the question, digital clocks to pick; or the other way). */
function match13(rnd: Rnd, level: Level, h: number, m: number, faceAsked: boolean, quarter: boolean): Question {
  return faceAsked
    ? { ...pickClock13(rnd, level, h, m, "Which digital clock shows the same time as this clock?", false, true), pic: ck13(h, m, quarter) }
    : { ...pickClock13(rnd, level, h, m, "Which clock shows the same time as this digital clock?", quarter), pic: dp13(h, m) };
}
/** "What time does this digital clock show?" (words). */
function readDigital13(rnd: Rnd, level: Level, h: number, m: number): Question {
  const r = wd13(h, m);
  return textQ(level, "What time does this digital clock show?", r, shuffled(rnd, [[wd13(h, 30 - m), m ? ":30 means half past." : ":00 means o'clock."], [wd13(nx13(h), m), `The hour is the number before the dots: ${h}.`], [wd13(pv13(h), m), `The hour is the number before the dots: ${h}.`],
    ...(m ? [[`thirty past ${W(nx13(h))}`, `The hour is ${h}: half past ${W(h)}.`]] : [])]), `${r}. The number before the dots is the hour; ${m ? ":30 is half past" : ":00 is o'clock"}.`, { pic: dp13(h, m) });
}
const hm13 = (rnd: Rnd, half: boolean): [number, number] => [hour13(rnd), half ? 30 : 0];
/** "Which clock shows 7 o'clock?" (the time said as `form`). */
const pc13 = (rnd: Rnd, level: Level, h: number, m: number, quarter: boolean, form: "oc" | "word" | "digit") =>
  pickClock13(rnd, level, h, m, `Which clock shows ${form === "digit" ? dg13(h, m) : form === "word" ? wd13(h, m) : m ? `half past ${h}` : oc13(h)}?`, quarter);

const T13 = {
  coins: (rnd: Rnd): Question[] => [coinName13(rnd, "easy"), coinValue13(rnd, "easy"), coinMore13(rnd, "medium"), coinMake13(rnd, "medium"), coinSame13(rnd, "hard"), coinWho13(rnd, "hard")],
  pennyDime: (rnd: Rnd): Question[] => [coinCount13(rnd, "easy", ["d", "p"], false, 12, 49), coinCount13(rnd, "easy", ["d", "p"], false, 21, 59), coinCount13(rnd, "medium", ["d", "p"], true, 30, 79),
    coinWords13(rnd, "medium", ["d", "p"], 30, 89), coinWhich13(rnd, "hard", ["d", "p"], 40, 99), coinMore13b(rnd, "hard", rnd() < 0.5)],
  nickels: (rnd: Rnd): Question[] => [coinCount13(rnd, "easy", ["n"], false, 15, 45), coinCount13(rnd, "easy", ["d", "n"], false, 20, 60), coinCount13(rnd, "medium", ["d", "n", "p"], false, 25, 80),
    coinWords13(rnd, "medium", ["d", "n", "p"], 25, 80), coinCount13(rnd, "hard", ["d", "n", "p"], true, 40, 99), coinWhich13(rnd, "hard", ["d", "n", "p"], 30, 70)],
  buy: (rnd: Rnd): Question[] => [enough13q(rnd, "easy", true), enough13q(rnd, "easy", true), enough13q(rnd, "medium", false), buy13(rnd, "medium"), dimesNeed13(rnd, "hard"), left13(rnd, "hard")],
  hands: (rnd: Rnd): Question[] => [readClock13(rnd, "easy", int(rnd, 1, 11), 0, "oc", false), hands13(rnd, "easy"), missingHand13(rnd, "medium", "minute", 0), missingHand13(rnd, "medium", "hour", 0),
    pc13(rnd, "hard", int(rnd, 1, 11), 0, false, "oc"), handsSaid13(rnd, "hard")],
  events: (rnd: Rnd): Question[] => [evWhat13(rnd, "easy"), evWhen13(rnd, "easy"), evClock13(rnd, "medium"), evOrder13(rnd, "medium", false), evOrder13(rnd, "hard", true), later13(rnd, "hard", int(rnd, 1, 12), 0, 2, "word", false)],
  hourWords: (rnd: Rnd): Question[] => [readClock13(rnd, "easy", int(rnd, 1, 11), 0, "word", false), pc13(rnd, "easy", int(rnd, 1, 11), 0, false, "word"), readClock13(rnd, "medium", int(rnd, 1, 12), 0, "word", true),
    pc13(rnd, "medium", int(rnd, 1, 11), 0, true, "word"), later13(rnd, "hard", hour13(rnd), 0, 2, "word", true), later13(rnd, "hard", hour13(rnd), 0, -2, "word", true)],
  hourWrite: (rnd: Rnd): Question[] => [readClock13(rnd, "easy", int(rnd, 1, 11), 0, "digit", false, "What time is it? Write it."), readClock13(rnd, "easy", int(rnd, 1, 11), 0, "digit", false, "What time is it? Write it."), same13(rnd, "medium", 0),
    readClock13(rnd, "medium", int(rnd, 1, 12), 0, "digit", true, "What time is it? Write it."), later13(rnd, "hard", hour13(rnd), 0, 2, "digit", true), handsSaid13(rnd, "hard")],
  hourMatch: (rnd: Rnd): Question[] => { const t = () => [int(rnd, 1, 11), 0] as [number, number];
    return [pc13(rnd, "easy", ...t(), false, "digit"), pc13(rnd, "easy", ...t(), false, "digit"), pc13(rnd, "medium", ...t(), true, "digit"), readClock13(rnd, "medium", int(rnd, 1, 12), 0, "digit", true, "What time is it? Write it."),
      later13(rnd, "hard", hour13(rnd), 0, 2, "digit", false), later13(rnd, "hard", hour13(rnd), 0, -2, "digit", false)]; },
  hourDigital: (rnd: Rnd): Question[] => [match13(rnd, "easy", int(rnd, 1, 11), 0, false, false), match13(rnd, "easy", int(rnd, 1, 11), 0, true, false), readDigital13(rnd, "medium", hour13(rnd), 0),
    match13(rnd, "medium", int(rnd, 1, 11), 0, false, true), match13(rnd, "hard", int(rnd, 1, 12), 0, true, true), same13(rnd, "hard", 0)],
  halfWrite: (rnd: Rnd): Question[] => [readClock13(rnd, "easy", hour13(rnd), 30, "digit", false, "What time is it? Write it."), readClock13(rnd, "easy", hour13(rnd), 30, "digit", false, "What time is it? Write it."), same13(rnd, "medium", 30),
    missingHand13(rnd, "medium", "minute", 30), missingHand13(rnd, "hard", "hour", 30), readClock13(rnd, "hard", hour13(rnd), 30, "digit", true, "What time is it? Write it.")],
  halfDigital: (rnd: Rnd): Question[] => [match13(rnd, "easy", ...hm13(rnd, true), false, false), match13(rnd, "easy", ...hm13(rnd, true), true, false), readDigital13(rnd, "medium", hour13(rnd), 30),
    match13(rnd, "medium", ...hm13(rnd, rnd() < 0.5), false, false), match13(rnd, "hard", ...hm13(rnd, true), false, true), match13(rnd, "hard", ...hm13(rnd, true), true, true)],
  timeStories: (rnd: Rnd): Question[] => [ends13(rnd, "easy"), ends13(rnd, "easy"), howMuch13(rnd, "medium", true), early13(rnd, "medium"), early13(rnd, "hard"), howMuch13(rnd, "hard", false)],
  halfWords: (rnd: Rnd): Question[] => [readClock13(rnd, "easy", hour13(rnd), 30, "word", false), pc13(rnd, "easy", hour13(rnd), 30, false, "word"), readClock13(rnd, "medium", hour13(rnd), 30, "word", true),
    pc13(rnd, "medium", hour13(rnd), 30, true, "word"), later13(rnd, "hard", hour13(rnd), 30, 1, "word", true), later13(rnd, "hard", hour13(rnd), 0, -1, "word", true)],
  digitalWords: (rnd: Rnd): Question[] => [readDigital13(rnd, "easy", hour13(rnd), 30), readDigital13(rnd, "easy", hour13(rnd), 0), match13(rnd, "medium", ...hm13(rnd, true), true, false), same13(rnd, "medium", 30),
    pattern13(rnd, "hard", 1, false), later13(rnd, "hard", hour13(rnd), 30, -1, "digit", false)],
  halfMatch: (rnd: Rnd): Question[] => [pc13(rnd, "easy", hour13(rnd), 30, false, "digit"), pc13(rnd, "easy", hour13(rnd), 30, false, "oc"), pc13(rnd, "medium", hour13(rnd), 30, true, "digit"), readClock13(rnd, "medium", hour13(rnd), 30, "oc", true),
    clue13(rnd, "hard", false), later13(rnd, "hard", hour13(rnd), 30, 1, "digit", true)],
  compare: (rnd: Rnd): Question[] => [latest13(rnd, "easy", false), latest13(rnd, "easy", false), latest13(rnd, "medium", true), clue13(rnd, "medium", false), clue13(rnd, "hard", true), howMuch13(rnd, "hard", false)],
  patterns: (rnd: Rnd): Question[] => [pattern13(rnd, "easy", 2, false), pattern13(rnd, "easy", 1, false), pattern13(rnd, "medium", -2, false), pattern13(rnd, "medium", 2, true), pattern13(rnd, "hard", -1, true), pattern13(rnd, "hard", 1, false, true)],
};
const COINS13I: IntroPart = { heading: "Coins", text: "A penny is worth 1 cent (1¢), a nickel 5¢, a dime 10¢ and a quarter 25¢. The size does not tell the value: the dime is the smallest silver coin, but it is worth more than a nickel or a penny." };
const COUNT13: IntroPart = { heading: "Counting coins", text: "Put the coins with the biggest values first. Count the dimes by tens, then the nickels by fives, then the pennies by ones, and write ¢ after the number. Dimes are like tens and pennies like ones." };
const BUY13: IntroPart = { heading: "Buying", text: "Count your money first. If it is more than the price, you can buy and some is left; if it is less, you need more. Count on from the smaller amount to the bigger one to find how much." };
const HANDS13: IntroPart = { heading: "The two hands", text: "The short hand shows the hour. The long hand shows the minutes. When the long hand points to the 12, it is o'clock: the hour is the number the short hand points to." };
const DAY13: IntroPart = { heading: "Times in a day", text: "The same hour comes twice a day: in the morning or afternoon, and in the evening or night. Breakfast is in the morning, dinner in the evening, and bed at night." };
const WRITE13: IntroPart = { heading: "Writing the time", text: "Write the hour, two dots, then the minutes: o'clock is :00 and half past is :30. A digital clock shows the time this way. One hour later, the short hand moves on one number and the long hand goes all the way round." };
const HALF13I: IntroPart = { heading: "Half past", text: "Half an hour after o'clock, the long hand points to the 6 and the short hand is halfway to the next number. Half past is written :30. Read the hour from the number the short hand has passed." };
const STORY13: IntroPart = { heading: "Time stories", text: "From o'clock to half past is half an hour; from one o'clock to the next is 1 hour. Later means after, earlier means before. Before the start time you are early; after it, late." };
const PATTERN13: IntroPart = { heading: "Comparing times and patterns", text: "A later time is further on in the day. In a pattern, find how much each time moves on: 1 hour or half an hour. After 12 o'clock comes 1 o'clock." };
const I13 = {
  coins: [COINS13I, ex("A quarter and a dime together are worth **35¢**.")],
  pennyDime: [COUNT13, ex("A quarter and 2 dimes: 25, 35, 45. That is **45¢**.")],
  nickels: [COUNT13, ex("A quarter, 2 nickels and a penny: 25, 30, 35, 36. That is **36¢**.")],
  buy: [BUY13, ex("You have a quarter and 2 nickels (35¢). A pen costs 40¢: you need **5¢** more.")],
  hands: [HANDS13, ex("At midnight both hands point **up**, to the 12.")],
  events: [DAY13, ex("At 9 o'clock in the evening most children are **asleep**.")],
  hourWords: [HANDS13, WRITE13, ex("The short hand at 2 and the long hand at the 12: **two o'clock**.")],
  hourWrite: [HANDS13, WRITE13, ex("Ten o'clock is written **10:00**.")],
  hourMatch: [HANDS13, WRITE13, ex("The short hand at 10 and the long hand at the 12 shows **10:00**.")],
  hourDigital: [HANDS13, WRITE13, ex("A digital clock showing 11:00 and a clock face with the short hand at the 11 show the **same** time.")],
  halfWrite: [HALF13I, ex("The short hand between 10 and 11, the long hand at the 6: **10:30**.")],
  halfDigital: [HALF13I, WRITE13, ex("A digital clock showing 10:30: the clock face has the long hand at the **6**.")],
  timeStories: [STORY13, ex("A walk from 10:00 to 10:30 takes **half an hour**.")],
  halfWords: [HALF13I, ex("10:30 is said **half past ten**.")],
  digitalWords: [HALF13I, WRITE13, ex("A digital clock showing 10:00 says **ten o'clock**.")],
  halfMatch: [HALF13I, ex("At half past ten the short hand is between **10 and 11**.")],
  compare: [PATTERN13, HALF13I, ex("10:30 is **later** than 10:00 and earlier than 11:00.")],
  patterns: [PATTERN13, ex("11:00, 11:30, 12:00, **12:30**.")],
};

/** The chapters of Topic 13, in course order. */
export const CHAPTERS: GkChapter[] = [
  C("13.1.1", I13.coins, T13.coins),
  C("13.2.1", I13.pennyDime, T13.pennyDime),
  C("13.2.2", I13.nickels, T13.nickels),
  C("13.2.3", I13.buy, T13.buy),
  C("13.3.1", I13.hands, T13.hands),
  C("13.3.2", I13.events, T13.events),
  C("13.4.1", I13.hourWords, T13.hourWords),
  C("13.4.2", I13.hourWrite, T13.hourWrite),
  C("13.4.3", I13.hourMatch, T13.hourMatch),
  C("13.4.4", I13.hourDigital, T13.hourDigital),
  C("13.5.1", I13.halfWrite, T13.halfWrite),
  C("13.5.2", I13.halfDigital, T13.halfDigital),
  C("13.5.3", I13.timeStories, T13.timeStories),
  C("13.5.4", I13.halfWords, T13.halfWords),
  C("13.5.5", I13.digitalWords, T13.digitalWords),
  C("13.5.6", I13.halfMatch, T13.halfMatch),
  C("13.6.1", I13.compare, T13.compare),
  C("13.6.2", I13.patterns, T13.patterns),
];
