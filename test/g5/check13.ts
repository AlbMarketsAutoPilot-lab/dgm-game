// Grade 5 Topic 13 (Write and Interpret Numerical Expressions): every answer worked out again. Expressions are calculated by
// the computer's own arithmetic (not by the generators' step-by-step code), words and stories by this file's own tables;
// every mistake is checked to be wrong, and every worked sum in a correction to be true.
import { expect } from "vitest";
import type { Question } from "../../src/math/course";

const NM = "\\d{1,3}(?:,\\d{3})+|\\d+(?:\\.\\d+)?", E = "([\\d,.()[\\]/ +−×÷]+?)", Z = `(${NM})`, WHO = "(?:Mei|Tao|Ana|Sam|Lea|Kai)", W = `(${WHO})`;
const n0 = (s: string) => { expect(new RegExp(`^(?:${NM})$`).test(s), `a number: ${s}`).toBe(true); return Number(s.replace(/,/g, "")); };
const ev = (e: string): number => {
  const s = e.replace(/(\d),(?=\d{3})/g, "$1").replace(/(\d+)\/(\d+)/g, "($1/$2)").replace(/\[/g, "(").replace(/\]/g, ")").replace(/−/g, "-").replace(/×/g, "*").replace(/÷/g, "/");
  expect(/^[\d.\s+\-*/()]+$/.test(s), `an expression: ${e}`).toBe(true); return Function(`"use strict"; return (${s});`)() as number;
};
const near = (a: number, b: number) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
/** every "a × b = c" and "(a + b) × c is d." in a text is true */
const worked = (t: string) => {
  const X = `((?:[([]*(?:${NM})[)\\]]* [+−×÷] )+[([]*(?:${NM})[)\\]]*)`;
  for (const m of t.matchAll(new RegExp(`${X} (?:=|is) (${NM})(?=[., ]|$)(?! with)`, "g"))) expect(near(ev(m[1]), n0(m[2])), `${m[0]} in: ${t}`).toBe(true);
};
/** one step of the order of operations, on the text: innermost group, × ÷ before + −, from the left */
const once = (e: string): string => {
  const g = /[([]([^()[\]]*)[)\]]/.exec(e), s = g ? g[1] : e, r = [/(\d+) [×÷] (\d+)/, /(\d+) [+−] (\d+)/].find((r) => r.test(s))!;
  const t = s.replace(r, (x) => String(ev(x)));
  return g ? e.replace(g[0], /^\d+$/.test(t) ? t : `${g[0][0]}${t}${g[0].slice(-1)}`) : t;
};
const firstStep = (e: string) => { const g = /[([]([^()[\]]*)[)\]]/.exec(e), s = g ? g[1] : e; return (/\d+ [×÷] \d+/.exec(s) ?? /\d+ [+−] \d+/.exec(s))![0]; };
const leftRight = (e: string) => { let s = e; while (/ /.test(s)) s = s.replace(/^(\d+(?:\.\d+)?) ([+−×÷]) (\d+)/, (x) => String(ev(x))); return Number(s); };
const bare = (e: string) => e.replace(/[()[\]]/g, "");
/** the value someone gets who does one thing before another; null when the expression has no such place */
const SIGN: Record<string, string> = { Added: "+", Subtracted: "−", Multiplied: "×", Divided: "÷", adding: "+", subtracting: "−", multiplying: "×", dividing: "÷" };
const slipOf = (label: string, e: string): number | null => {
  if (label === "Skipped the parentheses") return ev(bare(e));
  const m = /^(\w+) before (\w+)$/.exec(label); expect(m, label).not.toBeNull();
  const [a, b] = [SIGN[m![1]], SIGN[m![2]]], A = "(?:\\d+|\\([^()]*\\))", q = (x: string) => (x === "+" ? "\\+" : x);
  if (a === "+" && b === "−") { const k = new RegExp(`^(\\d+) − (\\d+ \\+ .*)$`).exec(e); return k ? ev(`${k[1]} − (${k[2]})`) : null; }
  let r = new RegExp(`(${A} ${q(a)} ${A}) ${q(b)} `).exec(e); if (r) return ev(e.replace(r[1], `(${r[1]})`));
  r = new RegExp(`${q(b)} (${A} ${q(a)} ${A})`).exec(e); return r ? ev(e.replace(r[1], `(${r[1]})`)) : null;
};

// ---- words ----
const V = `(\\d[\\d,]*(?:\\.\\d+)?|\\d+/\\d+)`;
const OPW: Record<string, string> = { plus: "+", minus: "−", times: "×", "divided by": "÷", add: "+", subtract: "−", "multiply by": "×", "divide by": "÷", "added to": "+", "taken from": "−", "then multiply by": "×" };
const FR: Record<string, number> = { half: 1 / 2, "one third": 1 / 3, "one fourth": 1 / 4, double: 2, triple: 3, "ten times": 10 };
const x1 = (s: string) => (s.includes("/") ? ev(s) : n0(s));
const WORDS: [string, (a: number, b: number, c: number) => number][] = [
  [`add ${V} and ${V}, then multiply by ${V}`, (a, b, c) => (a + b) * c], [`${V} times the sum of ${V} and ${V}`, (a, b, c) => a * (b + c)],
  [`subtract ${V} from ${V}, then divide by ${V}`, (a, b, c) => (b - a) / c], [`the sum of ${V} and ${V}, divided by ${V}`, (a, b, c) => (a + b) / c],
  [`${V} divided by the sum of ${V} and ${V}`, (a, b, c) => a / (b + c)], [`${V} times the difference of ${V} and ${V}`, (a, b, c) => a * (b - c)],
  [`${V} less than the product of ${V} and ${V}`, (a, b, c) => b * c - a], [`${V} more than the quotient of ${V} and ${V}`, (a, b, c) => b / c + a],
  [`subtract the product of ${V} and ${V} from ${V}`, (a, b, c) => c - a * b], [`${V} plus the product of ${V} and ${V}`, (a, b, c) => a + b * c], [`${V} minus the quotient of ${V} and ${V}`, (a, b, c) => a - b / c],
  [`(?:the sum of ${V} and ${V})`, (a, b) => a + b], [`${V} more than ${V}`, (a, b) => a + b], [`${V} increased by ${V}`, (a, b) => a + b],
  [`the difference of ${V} and ${V}`, (a, b) => a - b], [`${V} less than ${V}`, (a, b) => b - a], [`${V} decreased by ${V}`, (a, b) => a - b], [`subtract ${V} from ${V}`, (a, b) => b - a],
  [`the product of ${V} and ${V}`, (a, b) => a * b], [`${V} times ${V}`, (a, b) => a * b], [`${V} groups of ${V}`, (a, b) => a * b],
  [`the quotient of ${V} and ${V}`, (a, b) => a / b], [`${V} divided by ${V}`, (a, b) => a / b], [`${V} split into ${V} equal parts`, (a, b) => a / b], [`divide ${V} by ${V}`, (a, b) => a / b], [`${V} of ${V}`, (a, b) => a * b],
];
const word = (p: string): number => {
  let m: RegExpExecArray | null;
  if ((m = new RegExp(`^${V} (plus|minus|times|divided by) ${V}, then (add|subtract|multiply by|divide by) ${V}$`).exec(p))) return ev(`(${m[1]} ${OPW[m[2]]} ${m[3]}) ${OPW[m[4]]} ${m[5]}`);
  if ((m = new RegExp(`^${V} (plus|minus|times|divided by) ${V}, (added to|taken from|then multiply by) ${V}$`).exec(p))) return ev(`${m[5]} ${OPW[m[4]]} (${m[1]} ${OPW[m[2]]} ${m[3]})`);
  if ((m = /^(half|one third|one fourth|double|triple|ten times)(?: of)? ([\d.,]+)$/.exec(p))) return FR[m[1]] * n0(m[2]);
  for (const [r, f] of WORDS) if ((m = new RegExp(`^${r}$`).exec(p))) { const [a, b, c] = m.slice(1).map(x1); return f(a, b, c); }
  throw new Error(`words this test does not know: ${p}`);
};

// ---- stories: the text, what is asked, the answer, what a part means ----
type S = [string, string, (...n: number[]) => number, ((...n: string[]) => [string, string])?, [string, (...n: number[]) => number]?];
const T: S[] = [
  [`${WHO} has ${Z} cards\\. That is ${Z} more than (?:${WHO}) has\\.`, `the number of cards ${WHO} has`, (a, b) => a - b],
  [`A club sold ${Z} tickets and has ${Z} tickets left\\.`, "the number of tickets the club had at first", (a, b) => a + b],
  [`A choir has ${Z} singers\\. A band has ${Z} fewer members than the choir\\.`, "the number of members in the band", (a, b) => a - b],
  [`${WHO} saved \\$${Z}\\. That is ${Z} times as much as ${WHO} saved\\.`, `the dollars ${WHO} saved`, (a, b) => a / b],
  [`A machine makes ${Z} buttons a minute\\.`, `the number of buttons it makes in ${Z} minutes`, (a, b) => a * b],
  [`${WHO} puts ${Z} photos into an album, ${Z} on each page\\.`, `the number of pages ${WHO} fills`, (a, b) => a / b],
  [`${WHO} buys ${Z} packs of ${Z} stickers and gets ${Z} more stickers from a friend\\.`, `the number of stickers ${WHO} gets`, (a, b, c) => a * b + c],
  [`A shop has ${Z} mugs\\. It sells ${Z} boxes of ${Z} mugs\\.`, "the number of mugs left in the shop", (a, b, c) => a - b * c],
  [`${Z} children share ${Z} pencils equally\\. Each child already has ${Z} pencils\\.`, "the number of pencils each child has now", (a, b, c) => b / a + c],
  [`${WHO} buys ${Z} tickets for \\$${Z} each and uses a coupon for \\$${Z} off the total\\.`, `the dollars ${WHO} pays`, (a, b, c) => a * b - c],
  [`A class has ${Z} girls and ${Z} boys\\. Each child makes ${Z} paper cranes\\.`, "the number of paper cranes", (a, b, c) => (a + b) * c],
  [`${WHO} has ${Z} beads and gives ${Z} away\\. The other beads go into ${Z} bags, the same number in each\\.`, "the number of beads in each bag", (a, b, c) => (a - b) / c],
  [`A toy costs \\$${Z}\\. Today each toy costs \\$${Z} less\\. ${WHO} buys ${Z} toys today\\.`, `the dollars ${WHO} pays`, (a, b, c) => (a - b) * c],
  [`A farmer picks ${Z} red apples and ${Z} green apples and packs them all in bags of ${Z}\\.`, "the number of bags", (a, b, c) => (a + b) / c],
  [`A hall has ${Z} rows of ${Z} seats and ${Z} rows of ${Z} seats\\.`, "the number of seats in the hall", (a, b, c, d) => a * b + c * d],
  [`A baker makes ${Z} trays of ${Z} rolls\\. ${Z} rolls burn\\. The other rolls go into bags of ${Z}\\.`, "the number of bags", (a, b, c, d) => (a * b - c) / d],
  [`${WHO} has \\$${Z}\\. ${WHO} buys ${Z} books for \\$${Z} each and a pen for \\$${Z}\\.`, `the dollars ${WHO} has left`, (a, b, c, d) => a - b * c - d],
  [`${Z} adults and ${Z} children ride in full vans of ${Z} people\\. ${Z} more vans carry the bags\\.`, "the number of vans", (a, b, c, d) => (a + b) / c + d],
  [`A club gets ${Z} boxes of ${Z} shirts and ${Z} more shirts\\. It gives ${Z} shirts away and puts the rest in ${Z} equal piles\\.`, "the number of shirts in each pile", (a, b, c, d, e) => (a * b + c - d) / e],
  [`For ${Z} days, ${WHO} sells ${Z} lemonades a day for \\$${Z} each and pays \\$${Z} a day for lemons\\.`, `the dollars ${WHO} keeps in all`, (a, b, c, d) => a * (b * c - d)],
  [`${Z} teams each have ${Z} girls and ${Z} boys\\. Each child gets ${Z} ride tickets, and the coaches get ${Z} tickets in all\\.`, "the number of ride tickets", (a, b, c, d, e) => a * (b + c) * d + e],
  [`A school buys ${Z} art sets\\. Each set has ${Z} brushes and ${Z} boxes of ${Z} crayons\\.`, "the number of brushes and crayons", (a, b, c, d) => a * (b + c * d)],
  // 13.4.2: also a part of the expression and its meaning, and a change of the story
  [`${WHO} buys ${Z} notebooks for \\$${Z} each and ${Z} pens for \\$${Z} each\\.`, `the dollars ${WHO} pays`, (a, b, c, d) => a * b + c * d, (_a, b, _c, d) => [`${b} + ${d}`, "dollars for 1 notebook + 1 pen"], [`Now ${WHO} buys ${Z} more of each\\.`, (k, a, b, c, d) => (a + k) * b + (c + k) * d]],
  [`A team has ${Z} players, and ${Z} of them stay home\\. The others share ${Z} orange slices equally\\.`, "the number of slices each player gets", (a, b, c) => c / (a - b), (a, b) => [`${a} − ${b}`, "players who share the slices"]],
  [`A show sells ${Z} adult tickets for \\$${Z} each and ${Z} child tickets for \\$${Z} each\\.`, "the dollars from all the tickets", (a, b, c, d) => a * b + c * d, (a, b) => [`${a} × ${b}`, "dollars from adult tickets"]],
  [`${WHO}'s aunt works ${Z} hours on Monday and ${Z} hours on Tuesday\\. She gets \\$${Z} an hour\\.`, "the dollars she gets for both days", (a, b, c) => (a + b) * c, (a, b) => [`${a} + ${b}`, "hours she works on both days"], [`Now she gets \\$${Z} more an hour\\.`, (k, a, b, c) => (a + b) * (c + k)]],
  [`${WHO} picks ${Z} baskets of ${Z} pears, gives ${Z} pears away, and puts the rest into ${Z} equal bags\\.`, "the number of pears in each bag", (a, b, c, d) => (a * b - c) / d, (a, b, c) => [`${a} × ${b} − ${c}`, "pears that are left"]],
  [`A club has ${Z} shelves\\. Each shelf holds ${Z} books and ${Z} games\\. ${Z} of these things are lent out\\.`, "the number of things still on the shelves", (a, b, c, d) => a * (b + c) - d, (_a, b, c) => [`${b} + ${c}`, "things on one shelf"], [`Now each shelf gets ${Z} more games\\.`, (k, a, b, c, d) => a * (b + c + k) - d]],
  [`A bus ride costs \\$${Z}\\. In ${Z} weeks, Sam's uncle takes ${Z} rides a week\\. A pass for all those rides costs \\$${Z}\\.`, "the dollars he saves with the pass", (a, b, c, d) => a * b * c - d, (_a, b, c) => [`${c} × ${b}`, "rides in all the weeks"]],
  [`A school has \\$${Z} for sports\\. It buys ${Z} balls for \\$${Z} each and ${Z} nets for \\$${Z} each\\. ${Z} teams share the rest equally\\.`, "the number of dollars each team gets", (a, b, c, d, e, f) => (a - b * c - d * e) / f],
  [`A hotel has ${Z} floors\\. Each floor has ${Z} big rooms and ${Z} halls with ${Z} small rooms each\\. ${Z} rooms are closed\\.`, "the number of open rooms", (a, b, c, d, e) => a * (b + c * d) - e],
  [`A bakery makes ${Z} muffins and ${Z} rolls an hour for ${Z} hours and packs them all in boxes of ${Z}\\.`, "the number of boxes", (a, b, c, d) => ((a + b) * c) / d],
];
/** whole questions with a number answer */
const NUMQ: [string, (...n: number[]) => number][] = [
  [`A theater has ${Z} rows of ${Z} seats\\. For a show, ${Z} seats are empty, and each person in the other seats paid \\$${Z}\\. How many dollars did the theater get\\?`, (a, b, c, d) => (a * b - c) * d],
  [`A farm packs ${Z} crates of ${Z} apples and ${Z} crates of ${Z} oranges\\. How many more apples than oranges are packed\\?`, (a, b, c, d) => a * b - c * d],
  [`${WHO} wants a bike that costs \\$${Z}\\. ${WHO} saves \\$${Z} a week for ${Z} weeks, but then spends \\$${Z} of it\\. How many more dollars does ${WHO} need\\?`, (a, b, c, d) => a - b * c + d],
  [`${WHO} swims ${Z} laps on each of 5 days and ${Z} laps on Saturday, every week\\. How many laps does ${WHO} swim in ${Z} weeks\\?`, (a, b, c) => (5 * a + b) * c],
  [`A printer makes ${Z} cards a minute\\. After ${Z} minutes, all the cards go into packs of ${Z}\\. Each pack sells for \\$${Z}\\. How many dollars do all the packs bring in\\?`, (a, b, c, d) => ((a * b) / c) * d],
  [`A gardener plants ${Z} tulips and ${Z} roses in rows of ${Z}\\. Each row takes ${Z} minutes\\. How many minutes does all the planting take\\?`, (a, b, c, d) => ((a + b) / c) * d],
  [`${Z} friends rent a boat for ${Z} hours\\. The boat costs \\$${Z} an hour, and they buy snacks for \\$${Z}\\. They share the whole cost equally\\. How many dollars does each friend pay\\?`, (a, b, c, d) => (b * c + d) / a],
  [`${WHO} washes cars for \\$${Z} each and mows lawns for \\$${Z} each\\. After ${Z} lawns and some cars, ${WHO} has \\$${Z}\\. How many cars did ${WHO} wash\\?`, (a, b, c, d) => (d - b * c) / a],
  [`${Z} students and ${Z} teachers go to a museum by bus\\. Each bus holds ${Z} people and costs \\$${Z}\\. How many dollars do the buses cost\\?`, (a, b, c, d) => Math.ceil((a + b) / c) * d],
  [`A baker has ${Z} eggs\\. Each cake takes ${Z} eggs and sells for \\$${Z}\\. The baker makes as many cakes as possible and sells them all\\. How many dollars does the baker get\\?`, (a, b, c) => Math.floor(a / b) * c],
  [`${WHO}'s book has ${Z} pages\\. ${WHO} reads ${Z} pages a day for ${Z} days and wants to read the rest in ${Z} days, the same number each day\\. How many pages a day is that\\?`, (a, b, c, d) => (a - b * c) / d],
  [`${WHO} needs ${Z} notebooks\\. Shop A sells packs of ${Z} for \\$${Z}\\. Shop B sells single notebooks for \\$${Z}\\. How many dollars does ${WHO} save by buying packs at Shop A\\?`, (n, p, b, c) => { expect(n % p).toBe(0); return n * c - (n / p) * b; }],
  [`A stadium had ${Z} fans on Friday\\. That was ${Z} fewer than on Saturday\\. How many fans came on Saturday\\?`, (a, b) => a + b], [`A stadium had ${Z} fans on Friday\\. That was ${Z} more than on Saturday\\. How many fans came on Saturday\\?`, (a, b) => a - b],
  [`A city library lent ${Z} books in May, ${Z} fewer than in June\\. How many books did it lend in June\\?`, (a, b) => a + b], [`A city library lent ${Z} books in May, ${Z} more than in June\\. How many books did it lend in June\\?`, (a, b) => a - b],
  [`A factory makes ${Z} lamps a day\\. How many lamps does it make in ${Z} days\\?`, (a, b) => a * b], [`A train ticket costs \\$${Z}\\. How many dollars do ${Z} tickets cost\\?`, (a, b) => a * b],
  [`${Z} chairs stand in rows of ${Z}\\. How many rows are there\\?`, (a, b) => a / b], [`A town library has ${Z} books\\. That is ${Z} times as many as the school has\\. How many books does the school have\\?`, (a, b) => a / b],
  [`A shop packs ${Z} pens in boxes of ${Z}\\. How many boxes are full\\?`, (a, b) => Math.floor(a / b)], [`A shop packs ${Z} pens in boxes of ${Z}\\. How many boxes does it need for all the pens\\?`, (a, b) => Math.ceil(a / b)], [`A shop packs ${Z} pens in boxes of ${Z}\\. How many pens are left after the full boxes\\?`, (a, b) => a % b],
  [`A museum had ${Z} visitors in ${Z} days, the same number each day\\. How many visitors come in ${Z} days if this goes on\\?`, (a, b, c) => { expect(a % b).toBe(0); return (a / b) * c; }],
  [`A school needs \\$${Z} for a new playground\\. ${Z} classes raise \\$${Z} each\\. How many dollars are still missing\\?`, (a, b, c) => a - b * c],
  [`A train has ${Z} cars with ${Z} seats each\\. It rides for ${Z} minutes with ${Z} people, one in each seat\\. How many seats are empty\\?`, (a, b, _t, p) => a * b - p],
  [`A ${Z}-year-old club has ${Z} stamps\\. It sells ${Z} of them and puts the rest into ${Z} albums, the same number in each\\. How many stamps are in each album\\?`, (_t, a, b, c) => (a - b) / c],
];

export function checkT13(q0: Question): boolean | null {
  const q: Question = { ...q0, question: q0.question.replace(/\u00a0/g, " ") };
  const s = q.question, opts = q.wrong.map((w) => w.option), all = [q.answer, ...opts];
  worked(q.right); q.wrong.forEach((w) => worked(w.text));
  expect(/undefined|NaN|Infinity|\.\.|  |\d\.\d{5}/.exec(JSON.stringify([s, q.right, q.wrong]))?.[0], JSON.stringify(q)).toBeUndefined();
  for (const o of all) expect(o.length, o).toBeLessThan(32);
  expect(s.length, s).toBeLessThan(260);
  const one = (v: number): true => { expect(v > 0, `${s}: ${v}`).toBe(true); expect(near(n0(q.answer), v), `${s}: ${v} but ${q.answer}`).toBe(true); for (const o of opts) expect(near(n0(o), v), `${s}: ${o}`).toBe(false); return true; };
  const pred = (f: (o: string) => boolean): true => { expect(f(q.answer), `${s}: ${q.answer}`).toBe(true); for (const o of opts) expect(f(o), `${s}: ${o}`).toBe(false); return true; };
  const isE = (v: number) => pred((o) => near(ev(o), v));
  /** "What should Sam change?" in the expression e so that its value is v */
  const change = (e: string, v: number) => pred((o) => {
    if (o === "Nothing: it is right") return near(ev(e), v);
    let k = /^Put (.+) in parentheses$/.exec(o); if (k) { expect(e.includes(k[1]), `${s}: ${o}`).toBe(true); return near(ev(e.replace(k[1], `(${k[1]})`)), v) && !near(ev(e), v); }
    k = /^Change ([+−×÷]) to ([+−×÷])$/.exec(o); expect(k, o).not.toBeNull(); expect(e.includes(k![1])).toBe(true); return [...e].some((c, i) => c === k![1] && near(ev(e.slice(0, i) + k![2] + e.slice(i + 1)), v));
  });
  let m: RegExpExecArray | null;
  const is = (re: string) => (m = new RegExp(`^(?:${re})$`).exec(s)), g = (i: number) => m![i];

  // ---- 13.1 ----
  if (is(`(?:What is the value of|Evaluate this expression:|Work out) ${E}(?:\\?|\\. What do you get\\?)?`)) return one(ev(g(1)));
  if (is(`Which step comes first in ${E}\\?`) || is(`You work out ${E}\\. What do you do first\\?`)) { for (const o of all) expect(bare(g(1)).includes(o), o).toBe(true); return pred((o) => o === firstStep(g(1))); }
  if ((m = new RegExp(`^(.*___.*) = ${Z}\\. What number (?:goes in the blank|makes this true)\\?$`).exec(s))) return pred((o) => near(ev(g(1).replace("___", o)), n0(g(2))));
  if (is(`${WHO} does the first two steps of ${E} the right way\\. What is left\\?`)) return pred((o) => o === once(once(g(1))));
  if (is(`${W} works out ${E} and gets ${Z}\\. What did ${WHO} do wrong\\?`) || is(`${W} says that ${E} is ${Z}\\. What did ${WHO} do wrong\\?`)) {
    const v = n0(g(3)), e = g(2), N = "Nothing: the answer is right"; expect(all.includes(N), s).toBe(true);
    if (near(ev(e), v)) { expect(q.answer, s).toBe(N); return true; }
    return pred((o) => { if (o === N) return false; const x = slipOf(o, e); return x !== null && near(x, v); });
  }
  if (is(`${W} writes ${E} = ${Z}\\. (?:That is not right\\. What is the right value|There is a mistake\\. What is the correct value)\\?`)) { expect(near(ev(g(2)), n0(g(3))), s).toBe(false); expect(opts.length).toBe(3); return one(ev(g(2))); }
  if (is(`${W} says that ${E} is ${Z}\\. ${W} says that it is ${Z}\\. Who is right\\?`)) {
    const v = ev(g(2)), [a, b] = [near(n0(g(3)), v), near(n0(g(5)), v)]; expect(g(1)).not.toBe(g(4)); expect(g(3)).not.toBe(g(5));
    return pred((o) => o === (a ? `Only ${g(1)}` : b ? `Only ${g(4)}` : "Neither of them"));
  }
  if (is(`${WHO} works out ${E}\\. Line 1: ${E}\\. Line 2: ${E}\\. Line 3: ${E}\\. Line 4: ${E}\\. Which line has the first mistake\\?`)) { const l = [1, 2, 3, 4, 5].map((i) => ev(g(i))), k = l.findIndex((v, i) => i > 0 && !near(v, l[i - 1])); expect(k, s).toBeGreaterThan(0); expect(g(5)).toMatch(/^[\d,]+$/); return pred((o) => o === `Line ${k}`); }
  if (is(`${W} (skips the parentheses|only works from left to right) in ${E}\\. How much too (big|small) is ${WHO}'s answer\\?`)) { const v = ev(g(3)), b = g(2)[0] === "s" ? ev(bare(g(3))) : leftRight(g(3)); expect(b > v, s).toBe(g(4) === "big"); return one(Math.abs(b - v)); }
  const sameNums = (e: string) => { for (const o of all) expect(bare(o), `${s}: ${o}`).toBe(bare(e)); };
  if (is(`Which expression has the same value as ${E}\\?`) || is(`Which parentheses do NOT change the value of ${E}\\?`)) { sameNums(g(1)); return isE(ev(g(1))); }
  if (is(`Where do parentheses go to make ${E} = ${Z} true\\?`) || is(`${E} = ${Z} is not true yet\\. Where do the parentheses go\\?`)) { sameNums(g(1)); expect(near(ev(g(1)), n0(g(2))), s).toBe(false); return isE(n0(g(2))); }
  if (is(`How much greater is ${E} than ${E}\\?`)) return one(ev(g(1)) - ev(g(2)));
  if (is("(?:Which expression has the|The numbers are the same, the parentheses are not\\. Which has the) (greatest|least) value\\?")) { sameNums(q.answer); const v = ev(q.answer); for (const o of opts) expect(g(1) === "greatest" ? ev(o) < v : ev(o) > v, `${s}: ${o}`).toBe(true); return true; }
  if (is(`Which expression makes this true\\? ___ = ${Z}`)) { sameNums(q.answer); return isE(n0(g(1))); }

  // ---- 13.2: words ----
  if (is(`Which expression (?:matches the words|means) "(.+)"\\?`) || is("Write as an expression: (.+)\\. Which is right\\?") || is("Which expression matches these words: (.+)\\?") || is("Write the words as an expression: (.+)\\. Which is right\\?")) return isE(word(g(1)));
  if (is(`Which words match ${E}\\?`) || is(`How do you say ${E} in words\\?`) || is(`Which steps match ${E}\\?`) || is(`Which words tell how to work out ${E}\\?`)) return pred((o) => near(word(o), ev(g(1))));
  if (is(`Which words do NOT match ${E}\\?`)) return pred((o) => !near(word(o), ev(g(1))));
  if (is(`What is the value of "(.+)"\\?`) || is("Find the number: (.+)\\.") || is("What number do these words give: (.+)\\?") || is(`Write an expression for "(.+)"\\. What is its value\\?`)) return one(word(g(1)));
  if (is(`The words are "(.+)"\\. ${W} writes ${E}\\. What should ${WHO} change\\?`)) return change(g(3), word(g(1)));
  if (is(`Which does NOT match "(.+)"\\?`) || is("Three of these mean (.+)\\. Which does NOT\\?")) return pred((o) => !near(ev(o), word(g(1))));

  // ---- 13.3 ----
  if (is(`Do not calculate\\. How does ${E} compare with ${E}\\?`) || is(`Look at ${E}\\. How does its value compare with ${E}\\?`)) {
    const [a, b] = [ev(g(1)), ev(g(2))];
    return pred((o) => { const k = /^It is (?:(\d+) times as large|1\/(\d+) as large|(\d+) more|(\d+) less)$/.exec(o)!; expect(k, o).not.toBeNull(); return near(a, k[1] ? b * Number(k[1]) : k[2] ? b / Number(k[2]) : k[3] ? b + Number(k[3]) : b - Number(k[4])); });
  }
  if (is("Do not calculate\\. Which statement is true\\?") || is(`Which of these is true\\? Look at the group ${E}; do not calculate\\.`)) return pred((o) => { const [a, b] = o.split(/ [<>] /).map(ev); return o.includes(">") ? a > b : a < b; });
  if (is(`Which expression is ${Z} times as large as ${E}\\?`)) return isE(n0(g(1)) * ev(g(2)));
  if (is(`Which expression is 1/${Z} as large as ${E}\\?`)) return isE(ev(g(2)) / n0(g(1)));
  if (is(`Which expression is ${Z} more than ${Z} times ${E}\\?`)) return isE(n0(g(1)) + n0(g(2)) * ev(g(3)));
  if (is(`Do not calculate\\. How much greater is ${E} than ${E}\\?`)) return isE(ev(g(1)) - ev(g(2)));
  if (is(`A = ${E}, B = ${E}, C = ${E}\\. Do not calculate\\. Put them in order from (least to greatest|greatest to least)\\.`)) { const v: Record<string, number> = { A: ev(g(1)), B: ev(g(2)), C: ev(g(3)) }, k = g(4)[0] === "l" ? 1 : -1; return pred((o) => { const l = o.split(", "); expect([...l].sort().join("")).toBe("ABC"); return k * (v[l[1]] - v[l[0]]) > 0 && k * (v[l[2]] - v[l[1]]) > 0; }); }
  if (is(`${W} scores ${E} points in a game\\. ${W} scores ${E} points\\. (?:Which words tell ${WHO}'s score|How does ${WHO}'s score compare with ${WHO}'s)\\?`)) {
    const [a, b] = [ev(g(2)), ev(g(4))]; expect(g(1)).not.toBe(g(3));
    return pred((o) => { const k = /^(\d+) (more|less) than (?:(\d+) times|1\/(\d+) of) (\w+)'s$/.exec(o)!; expect(k, o).not.toBeNull(); expect(k[5]).toBe(g(1)); return near(b, (k[3] ? Number(k[3]) * a : a / Number(k[4])) + (k[2] === "more" ? 1 : -1) * Number(k[1])); });
  }

  // ---- stories ----
  for (const [r, f] of NUMQ) if (is(r)) { const v = f(...m!.slice(1).map(n0)); expect(Number.isInteger(v), `${s}: ${v}`).toBe(true); return one(v); }
  for (const [r, a, f, part, now] of T) {
    const h = new RegExp(`^${r} `).exec(s); if (!h) continue;
    const rest = s.slice(h[0].length), has = (re: string) => (m = new RegExp(`^(?:${re})$`).exec(rest));
    const asked = new RegExp(a).exec(s); if (!asked) continue;
    const ns = [...h.slice(1), ...asked.slice(1)], n = ns.map(n0), v = f(...n); expect(Number.isInteger(v) && v > 0, `${s}: ${v}`).toBe(true);
    const A = a.replace("(", "(?:").replace("(?:?:", "(?:");
    if (has(`Which expression (?:gives|can you use to find) ${A}\\?`)) return isE(v);
    if (has(`Which expression does NOT give ${A}\\?`)) return pred((o) => !near(ev(o), v));
    if (has(`To find ${A}, ${W} writes ${E}\\. What should ${WHO} change\\?`)) return change(g(2), v);
    if (has(`Write one expression for the story\\. What is ${A}\\?`) || has(`Use one expression to find ${A}\\. What is it\\?`)) return one(v);
    if (has(`${E} gives ${A}\\. (?:What is its value\\?|Work it out\\. What do you get\\?)`)) { expect(near(ev(g(1)), v), s).toBe(true); return one(v); }
    if (has(`${E} gives ${A}\\. (?:What does ${E} stand for|What does the part ${E} tell you)\\?`)) { const p = g(2) ?? g(3), [x, w] = part!(...ns); expect(near(ev(g(1)), v), s).toBe(true); expect(p, s).toBe(x); return pred((o) => o === w); }
    if (has(`To find ${A}, ${W} writes ${E} and ${W} writes ${E}\\. Whose expression is right\\?`)) { const [x, y] = [near(ev(g(2)), v), near(ev(g(4)), v)]; expect(g(1)).not.toBe(g(3)); return pred((o) => o === (x && y ? "Both of them" : x ? `Only ${g(1)}'s` : y ? `Only ${g(3)}'s` : "Neither of them")); }
    if (now && has(`${E} gives ${A}\\. ${now[0]} Which expression fits now\\?`)) { expect(near(ev(g(1)), v), s).toBe(true); return isE(now[1](n0(g(2)), ...n)); }
  }
  return null;
}
