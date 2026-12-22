// Grade 5 Topic 12 (Convert Measurements): every answer worked out again from this file's own table of unit sizes and the
// amounts in the question's words ("5 yards 2 feet", "2 3/4 hours", "0.075 kilograms"); every mistake checked to be wrong,
// and every worked sum in a correction checked (test/math-g5.test.ts checks that Metric and US never mix).
import { expect } from "vitest";
import type { Question } from "../../src/math/course";

/** kind and size in the kind's smallest unit */
const TAB: [string, number, string][] = [
  ["L", 1, "millimeter millimeters mm"], ["L", 10, "centimeter centimeters cm"], ["L", 1000, "meter meters m"], ["L", 1e6, "kilometer kilometers km"],
  ["V", 1, "milliliter milliliters mL"], ["V", 1000, "liter liters L"], ["W", 1, "milligram milligrams mg"], ["W", 1000, "gram grams g"], ["W", 1e6, "kilogram kilograms kg"],
  ["l", 1, "inch inches in."], ["l", 12, "foot feet ft"], ["l", 36, "yard yards yd"], ["l", 5280 * 12, "mile miles mi"],
  ["v", 1, "fluid_ounce fluid_ounces fl_oz"], ["v", 8, "cup cups c"], ["v", 16, "pint pints pt"], ["v", 32, "quart quarts qt"], ["v", 128, "gallon gallons gal"],
  ["w", 1, "ounce ounces oz"], ["w", 16, "pound pounds lb"], ["w", 32000, "ton tons T"],
  ["t", 1, "second seconds s"], ["t", 60, "minute minutes min"], ["t", 3600, "hour hours h"], ["t", 86400, "day days"], ["t", 604800, "week weeks"],
];
const UNIT = new Map<string, { k: string; v: number }>();
for (const [k, v, ws] of TAB) for (const w of ws.split(" ")) UNIT.set(w.replace("_", " "), { k, v });
const W = [...UNIT.keys()].sort((a, b) => b.length - a.length).map((w) => w.replace(".", "\\.")).join("|");
const NUM = "(?:\\d[\\d,]*(?:\\.\\d+)?(?: \\d+/[\\d,]+)?(?:/[\\d,]+)?)", AMT = `(?:${NUM} (?:${W})(?![a-z])(?: ${NUM} (?:${W})(?![a-z]))*)`;
const n0 = (s: string): number => { const m = /^(?:(\d[\d,]*(?:\.\d+)?)|(?:(\d[\d,]*) )?(\d[\d,]*)\/(\d[\d,]*))$/.exec(s), c = (x: string) => Number(x.replace(/,/g, "")); expect(m, `a number: ${s}`).not.toBeNull(); return m![1] ? c(m![1]) : (m![2] ? c(m![2]) : 0) + c(m![3]) / c(m![4]); };
const unit = (w: string) => { const u = UNIT.get(w); expect(u, `a unit: ${w}`).toBeDefined(); return u!; };
/** "3 quarts 31 fluid ounces" → 127, all of one kind, the units from big to small */
const am = (s: string): { k: string; v: number } => {
  expect(new RegExp(`^${AMT}$`).test(s), `an amount: ${s}`).toBe(true);
  const l = [...s.matchAll(new RegExp(`(${NUM}) (${W})(?![a-z])`, "g"))].map((m) => ({ n: n0(m[1]), u: unit(m[2]) }));
  l.forEach((x, i) => { expect(x.u.k, s).toBe(l[0].u.k); if (i) { expect(x.u.v, s).toBeLessThan(l[i - 1].u.v); expect(x.n > 0, s).toBe(true); } });
  return { k: l[0].u.k, v: l.reduce((a, x) => a + x.n * x.u.v, 0) };
};
const near = (a: number, b: number) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
const ev = (e: string): number => { const s = e.replace(/(\d),(?=\d{3})/g, "$1").replace(/10([⁰¹²³])/g, (_, d) => String(10 ** "⁰¹²³".indexOf(d))).replace(/(\d+) (\d+)\/(\d+)/g, "($1+$2/$3)").replace(/−/g, "-").replace(/×/g, "*").replace(/÷/g, "/"); expect(/^[\d.\s+\-*/()]+$/.test(s), e).toBe(true); return Function(`return (${s});`)() as number; };
/** every "a × b = c" in a text is true */
const worked = (t0: string) => { const t = t0.replace(/(\d),(?=\d{3})/g, "$1"); for (const m of t.matchAll(/((?:2 × \(\d+ \+ \d+\))|(?:\d[\d./]*(?: \d+\/\d+)?(?: [×÷+−] \d[\d./]*(?: \d+\/\d+)?)+)) = (\d+(?:\.\d+)?(?: \d+\/\d+)?)/g)) expect(near(ev(m[1]), ev(m[2])), `${m[0]} in: ${t}`).toBe(true); };
const WHO = "(?:Mei|Tao|Ana|Sam|Lea|Kai)", PL = "([a-z]+(?: ounces)?)";

const sp = (t: string) => t.replace(/\u00a0/g, " ");
export function checkT12(q0: Question): boolean | null {
  const q: Question = { ...q0, answer: sp(q0.answer), right: sp(q0.right), wrong: q0.wrong.map((w) => ({ option: sp(w.option), text: sp(w.text) })) };
  const s = q.question, opts = q.wrong.map((w) => w.option);
  worked(q.right); q.wrong.forEach((w) => worked(w.text));
  expect(/undefined|NaN|\.\.|Infinity|(?<![\d./,])1 (?:inches|feet|cups|boxes|places|minutes|hours|meters)\b|(?<![\d./,])0 [a-z]/.exec(JSON.stringify([s, q.right, q.wrong]).replace(/\\"/g, ""))?.[0], JSON.stringify(q)).toBeUndefined();
  for (const o of [q.answer, ...opts]) expect(o.length, o).toBeLessThan(32);
  const one = (v: number, strip = (o: string) => o): true => { expect(v > 0, `${s}: ${v}`).toBe(true); expect(near(n0(strip(q.answer)), v), `${s} ${v} but ${q.answer}`).toBe(true); for (const o of opts) { expect(n0(strip(o)), s).toBeGreaterThan(0); expect(near(n0(strip(o)), v), `${s}: ${o}`).toBe(false); } return true; };
  const whole = (v: number, strip?: (o: string) => string): true => { expect(near(v, Math.round(v)), `${s}: ${v}`).toBe(true); return one(Math.round(v), strip); };
  const usd = (o: string) => { expect(o[0], o).toBe("$"); return o.slice(1); };
  const pred = (f: (o: string) => boolean): true => { expect(f(q.answer), `${s}: ${q.answer}`).toBe(true); for (const o of opts) expect(f(o), `${s}: ${o}`).toBe(false); return true; };
  let m: RegExpExecArray | null;
  const is = (re: string) => (m = new RegExp(`^(?:${re})$`).exec(s)), num = (i: number) => n0(m![i]), A = (i: number) => am(m![i]);
  /** an amount in another unit, which must be of the same kind */
  const inU = (a: { k: string; v: number }, w: string) => { expect(unit(w).k, `${s}: ${w}`).toBe(a.k); return a.v / unit(w).v; };
  /** options written with units: the same kind, one of them this size */
  const sizeOf = (a: { k: string; v: number }) => pred((o) => { const x = am(o); expect(x.k, `${s}: ${o}`).toBe(a.k); return near(x.v, a.v); });
  /** the units of the answer, in order */
  const unitsOf = (o: string) => [...o.matchAll(new RegExp(`${NUM} (${W})(?![a-z])`, "g"))].map((x) => unit(x[1]).v).join();

  // ---- one amount in another unit ----
  const THING = "[A-Z][a-z ]+? (?:is|holds|weighs?|has a mass of|takes|lasts)";
  if (is(`${THING} (${AMT})(?: long| of [a-z ]+)?\\. (?:How many ${PL} is that(?:, written as a (mixed number|decimal))?\\?|What is that in ${PL}\\?|Write it in ${PL}, as a (mixed number|decimal)\\.)`)) {
    const v = inU(A(1), m![2] ?? m![4] ?? m![5]), f = m![3] ?? m![6]; expect(near(v, inU(A(1), (m![2] ?? m![4] ?? m![5]))), s).toBe(true);
    if (!f) return whole(v); if (f === "decimal") expect([q.answer, ...opts].some((o) => o.includes("/")), s).toBe(false); else expect(q.answer, s).toMatch(/^\d+ \d+\/\d+$/); expect(near(v, Math.round(v)), s).toBe(false); return one(v);
  }
  if (is(`(${AMT}) = ___ ${PL}\\. What number goes in the blank\\?`)) return whole(inU(A(1), m![2]));
  if (is(`(${AMT}) = (${AMT}) ___ ${PL}\\. What number goes in the blank\\?`)) { const d = { k: A(1).k, v: A(1).v - A(2).v }; expect(A(2).k, s).toBe(d.k); return whole(inU(d, m![3])); }
  if (is(`How many ${PL} are there in (${AMT})\\?|A clock runs for (${AMT})\\. How many ${PL} is that\\?`)) return whole(inU(am(m![2] ?? m![3]), m![1] ?? m![4]));
  if (is(`Two (?:parts of a trail are|pieces of rope are|cans hold|boxes weigh|boxes have masses of) (${NUM}) and (${NUM}) ${PL}(?: long)?\\. (?:How many ${PL} is that together|What is the total in ${PL})\\?`)) return whole(((num(1) + num(2)) * unit(m![3]).v) / unit(m![4] ?? m![5]).v);
  if (is(`Write (${AMT}) in ([a-z ]+), ([a-z ]+), and ([a-z ]+)\\.`)) { const us = [2, 3, 4].map((i) => unit(m![i]).v); expect(us[0] > us[1] && us[1] > us[2], s).toBe(true); for (const o of [q.answer, ...opts]) expect(unitsOf(o), o).toBe(us.join()); const n = [...q.answer.matchAll(/\d+/g)].map(Number); expect(n[1] * us[1] < us[0] && n[2] * us[2] < us[1], q.answer).toBe(true); return sizeOf(A(1)); }
  if (is(`(?:How do you write|How long is|A stopwatch app shows) (${AMT})(?:, in | in |\\. What is that in )([a-z]+) and ([a-z ]+)\\?`)) { for (const o of [q.answer, ...opts]) expect(unitsOf(o), o).toBe([unit(m![2]).v, unit(m![3]).v].join()); return sizeOf(A(1)); }
  if (is(`How do you write (${AMT}) in ${PL} only\\?`)) return one(inU(A(1), m![2]));
  if (is(`Which number of ${PL} is the same as (${AMT})\\?`)) return one(inU(A(2), m![1]));
  if (is(`${WHO} writes (${AMT}) as (\\d+) (\\d+)/(\\d+) ${PL}\\. That is wrong\\. What is the right number of ([a-z]+)\\?`)) { expect(m![5], s).toBe(m![6]); expect(near(num(2) + num(3) / num(4), inU(A(1), m![5])), s).toBe(false); return one(inU(A(1), m![5])); }
  if (is(`${WHO} writes (${AMT}) as (\\d+\\.\\d+) ${PL}\\. That is wrong\\. What is the right number of ([a-z]+)\\?`)) { expect(m![3], s).toBe(m![4]); expect(near(num(2), inU(A(1), m![3])), s).toBe(false); return one(inU(A(1), m![3])); }
  if (is(`What fraction of an? ([a-z]+) is (${AMT}), in simplest form\\?`)) { const v = inU(A(2), m![1]); expect(v, s).toBeLessThan(1); return one(v); }
  if (is(`(${AMT}) (?:is|are) a part of an? ([a-z]+)\\. Which part, in simplest form\\?`)) { const v = inU(A(1), m![2]); expect(v, s).toBeLessThan(1); return one(v); }
  if (is(`Which amount equals (${AMT})\\?|Which is another way to write (${AMT})\\?`)) return sizeOf(am(m![1] ?? m![2]));

  // ---- the step, the expression, the point, someone's work ----
  const step = (from: string, to: string) => { const a = unit(from), b = unit(to); expect(a.k, s).toBe(b.k); return a.v / b.v; };
  if (is(`Which step changes a number of ${PL} into ${PL}\\?|A list gives sizes in ${PL}\\. Which step changes each of them into ${PL}\\?`)) { const f = step(m![1] ?? m![3], m![2] ?? m![4]); return pred((o) => { const x = /^(Multiply|Divide) by ([\d,]+)$/.exec(o); expect(x, o).not.toBeNull(); return near(x![1] === "Multiply" ? n0(x![2]) : 1 / n0(x![2]), f); }); }
  if (is(`Which expression changes (${AMT}) into ${PL}\\?|${WHO} wants to write (${AMT}) in ${PL}\\. Which expression works\\?`)) { const v = inU(am(m![1] ?? m![3]), m![2] ?? m![4]); return pred((o) => near(ev(o), v)); }
  if (is(`You change ${PL} into ${PL}\\. How does the decimal point move\\?|A number of ${PL} becomes a number of ${PL}\\. How does the decimal point move\\?`)) { const f = step(m![1] ?? m![3], m![2] ?? m![4]); return pred((o) => { const x = /^(\d) places? to the (left|right)$/.exec(o); expect(x, o).not.toBeNull(); return near(10 ** (x![2] === "left" ? -Number(x![1]) : Number(x![1])), f); }); }
  if (is(`${WHO} writes: (${AMT}) = (${AMT})\\. What do you say about it\\?`)) {
    const [a, b] = [A(1), A(2)], u1 = unit(m![1].replace(/^[\d,]+ /, "")), u2 = unit(m![2].replace(/^[\d,]+ /, "")), up = u1.v < u2.v, f = up ? u2.v / u1.v : u1.v / u2.v, x = n0(m![1].split(" ")[0]), y = n0(m![2].split(" ")[0]); expect(a.k, s).toBe(b.k);
    const did = near(a.v, b.v) ? "It is right" : near(y, up ? x * f : x / f) ? (up ? "Divide, do not multiply" : "Multiply, do not divide") : "use";
    return pred((o) => { const x2 = /^Use ([\d,]+), not ([\d,]+)$/.exec(o); if (!x2) return o === did; expect(n0(x2[1]), s).toBe(f); if (did === "use") expect(near(y, up ? x / n0(x2[2]) : x * n0(x2[2])), s).toBe(true); return did === "use"; });
  }
  // ---- comparing ----
  if (is(`Which (length|volume|mass|weight) is more than (${AMT}) but less than (${AMT})\\?`)) { const [lo, hi] = [A(2), A(3)]; expect(lo.k.toLowerCase(), s).toBe({ length: "l", volume: "v", mass: "w", weight: "w" }[m![1]]); return pred((o) => { const x = am(o); expect(x.k, o).toBe(lo.k); return x.v > lo.v && x.v < hi.v; }); }
  if (is("Which list goes from the (least|greatest) to the (?:least|greatest)\\?|Which list is in order, the (least|greatest) first\\?")) { const up = (m![1] ?? m![2]) === "least", all = [q.answer, ...opts].map((o) => o.split(", ").sort().join()); expect(new Set(all).size, s).toBe(1); return pred((o) => { const l = o.split(", ").map(am); expect([l.length, new Set(l.map((x) => x.k)).size], o).toEqual([3, 1]); return up ? l[0].v < l[1].v && l[1].v < l[2].v : l[0].v > l[1].v && l[1].v > l[2].v; }); }
  if (is(`(${WHO}) has (${AMT}) of (\\w+)\\. (${WHO}) has (${AMT})\\. How many ${PL} more does (${WHO}) have\\?`)) { expect([m![1] === m![7], m![1] === m![4]], s).toEqual([true, false]); return whole(inU({ k: A(2).k, v: A(2).v - A(5).v }, m![6])); }
  if (is(`(${WHO})'s hike takes (${AMT})\\. (${WHO})'s hike takes (${AMT})\\. How many minutes (longer|shorter) is (${WHO})'s hike\\?`)) { expect([m![1] === m![6], m![1] === m![3]], s).toEqual([true, false]); return whole(((A(2).v - A(4).v) / 60) * (m![5] === "longer" ? 1 : -1)); }

  // ---- stories: groups of the same amount ----
  if (is(`Each (\\w+) takes (${AMT}) of (\\w+)\\. (?:How many ${PL} of \\3 do (\\d+) (\\w+) take|How much \\3 do (\\d+) (\\w+) take, in ${PL})\\?`)) { const a = A(2), v = (a.v * n0(m![5] ?? m![7])) / unit(m![4] ?? m![9]).v; expect(unit(m![4] ?? m![9]).k, s).toBe(a.k); return one(v); }
  if (is(`${WHO} has (${AMT}) of (\\w+) and makes (\\d+) \\w+ with (${AMT}) each\\. How many ${PL} of \\2 are left\\?`)) { expect(A(4).k, s).toBe(A(1).k); return whole(inU({ k: A(1).k, v: A(1).v - num(3) * A(4).v }, m![5])); }
  if (is(`${WHO} practices the violin (\\d+) minutes a day, (\\d) days a week\\. How many hours is that in (\\d) weeks\\?|${WHO} swims for (\\d+) minutes on (\\d) days of each week\\. How many hours does ${WHO} swim in (\\d) weeks\\?`)) { const k = m![1] ? 1 : 4; return whole((num(k) * num(k + 1) * num(k + 2)) / 60); }
  if (is(`A machine (?:fills|packs|closes) one (?:bottle|box|jar) every (\\d+) seconds\\. How many (?:bottles|boxes|jars) does it (?:fill|pack|close) in (${AMT})\\?`)) return whole(A(2).v / num(1));
  if (is(`${WHO} buys (${AMT}) of \\w+\\. The price is \\$(\\d+) for each (\\w+)\\. How much does ${WHO} pay\\?`)) return whole(inU(A(1), m![3]) * num(2), usd);
  if (is(`One lap around a park is (${AMT})\\. ${WHO} runs (\\d+) laps a day for (\\d+) days\\. How many ${PL} does ${WHO} run\\?`)) return whole(inU(A(1), m![4]) * num(2) * num(3));
  if (is(`${WHO} mixes (${AMT}) of juice, (${AMT}) of water, and (${AMT}) of lemonade\\. How many bottles of (${AMT}) can ${WHO} fill\\?`)) { expect(new Set([1, 2, 3, 4].map((i) => A(i).k)).size, s).toBe(1); return whole((A(1).v + A(2).v + A(3).v) / A(4).v); }
  if (is(`${WHO} makes (\\d+) red bows and (\\d+) blue bows\\. Each bow takes (${AMT}) of ribbon\\. How many ${PL} of ribbon does ${WHO} need\\?`)) return whole(inU(A(3), m![4]) * (num(1) + num(2)));
  if (is(`A garden is a rectangle (${AMT}) long and (${AMT}) wide\\. A fence of panels, each (${AMT}) wide, goes all around it\\. How many panels are needed\\?`)) { const [l, w, e] = [A(1).v, A(2).v, A(3).v]; expect([w < l, l % e, w % e], s).toEqual([true, 0, 0]); return whole((2 * l) / e + (2 * w) / e); }
  if (is(`A (?:cart|truck) can carry (${AMT})\\. On it are (\\d+) boxes of (${AMT}) each and (\\d+) bags of (${AMT}) each\\. How many more ${PL} can it carry\\?`)) return whole(inU({ k: A(1).k, v: A(1).v - num(2) * A(3).v - num(4) * A(5).v }, m![6]));
  if (is(`${WHO} drinks (\\d+) glasses of water a day\\. Each glass holds (${AMT})\\. How many ${PL} of water does ${WHO} drink in (\\d+) days\\?`)) return whole(num(1) * inU(A(2), m![3]) * num(4));
  if (is(`Books (${AMT}) thick stand side by side on a shelf (${AMT}) long\\. How many books fill (\\d+) such shelves\\?`)) { expect(A(2).v % A(1).v, s).toBe(0); return whole((A(2).v / A(1).v) * num(3)); }
  if (is(`(${AMT}) of water flow out of a hose each second\\. How many seconds does it take to fill (\\d+) tubs of (${AMT}) each\\?`)) return whole((num(2) * A(3).v) / A(1).v);
  if (is(`(${AMT}) of water flow out of a hose each second\\. (\\d+) tubs hold (${AMT}) each\\. How many seconds does it take to fill them all\\?`)) return whole((num(2) * A(3).v) / A(1).v);
  if (is(`A recipe for (\\d+) people takes (${AMT}) of (\\w+)\\. A camp cooks it for (\\d+) people\\. How many ${PL} of \\3 does the camp need\\?`)) { expect(num(4) % num(1), s).toBe(0); return whole((num(4) / num(1)) * inU(A(2), m![5])); }
  if (is(`Shop A sells \\w+ at \\$(\\d+) for (${AMT})\\. Shop B sells (${AMT}) for \\$(\\d+)\\. ${WHO} needs (${AMT})\\. How much does ${WHO} save in the cheaper shop\\?`)) { const [N, a, b] = [A(5).v, A(2).v, A(3).v]; expect([N % a, N % b], s).toEqual([0, 0]); return whole(Math.abs((N / a) * num(1) - (N / b) * num(4)), usd); }
  if (is(`A board is (${AMT}) long\\. ${WHO} cuts off (\\d+) shelves of (${AMT}) each and then cuts the rest into (\\d+) equal blocks\\. How many ${PL} long is each block\\?`)) return whole(inU({ k: A(1).k, v: A(1).v - num(2) * A(3).v }, m![5]) / num(4));
  if (is(`A path is (${AMT}) long\\. Lamps stand along it, (${AMT}) apart, with one lamp at each end\\. How many lamps are there\\?`)) { let n = 0; for (let x = 0; x <= A(1).v; x += A(2).v) n++; expect(A(1).v % A(2).v, s).toBe(0); return whole(n); }

  // ---- precise answers ----
  if (is(`For (\\d+) (ribbons|bottles|bags) of (${AMT}) each, ${WHO} writes (.+?) = ([\\d,]+) and (.+?) = ([\\d,]+)\\. What does the ([\\d,]+) stand for\\?`)) {
    const T = num(5), y = num(7), z = num(8), a = A(3), x = n0(m![3].split(" ")[0]), n = num(1); expect([near(ev(m![4]), T), near(ev(m![6]), y), near(n * x, T)], s).toEqual([true, true, true]); expect(new Set([n, x, T, y]).size, s).toBe(4);
    return pred((o) => { const w = /^(.+) in (?:all (\d+)|1) (\w+)$/.exec(o); expect(w, o).not.toBeNull(); return near(((w![2] ? n * a.v : a.v)) / unit(w![1].toLowerCase()).v, z); });
  }
  if (is(`(?:${WHO} joins (\\d+) pipes, each (${AMT}) long\\. How long are they|${WHO} fills (\\d+) jugs with (${AMT}) of water each\\. How much water is that|${WHO} packs (\\d+) bags of (${AMT}) each\\. How (?:much do they weigh|great is their mass)) in all, in ${PL} and ${PL}\\?`)) { const k = [1, 3, 5].find((i) => m![i])!, a = am(m![k + 1]), us = [unit(m![7]).v, unit(m![8]).v]; for (const o of [q.answer, ...opts]) expect(unitsOf(o), o).toBe(us.join()); expect(n0(/ (\d[\d,]*) /.exec(q.answer.replace(/^\d+ /, ""))![1]) * us[1], s).toBeLessThan(us[0]); return sizeOf({ k: a.k, v: n0(m![k]) * a.v }); }
  if (is(`A shelf is (${AMT}) long\\. Boxes (${AMT}) wide stand on it side by side\\. How many boxes fit, and how much room is left\\?`)) { const [x, e] = [A(1).v, A(2).v]; return pred((o) => { const w = new RegExp(`^(\\d+) boxes, (${AMT}) left$`).exec(o); expect(w, o).not.toBeNull(); const n = Number(w![1]), l = am(w![2]).v; return n === Math.floor(x / e) && near(l, x - n * e); }); }
  if (is(`A camp needs (${AMT}) of (\\w+)\\. \\w+ is sold in (\\w+)s of (${AMT})\\. How many \\3s must the camp buy to have enough\\?`)) { const v = A(1).v / A(4).v; expect(near(v, Math.round(v)), s).toBe(false); expect(A(4).k, s).toBe(A(1).k); return whole(Math.ceil(v)); }
  if (is(`${WHO} works out (\\d+) times (${AMT}), in ${PL}\\. Line 1: (.+?) = ([\\d,]+)\\. Line 2: (.+?) = ([\\d,]+)\\. Line 3: (.+?) = ([\\d,]+)\\. Where is the mistake\\?`)) {
    const [[, a, , c]] = [/^(\d+) (\w+) ([\d,]+) /.exec(m![2])!], bu = unit(/^\d+ (\w+)/.exec(m![2])![1]).v, f = bu / unit(m![3]).v, C = n0(c), k = num(1), [y1, y2, y3] = [num(5), num(7), num(9)];
    expect([near(ev(m![4]), y1), near(ev(m![6]), y2), near(ev(m![8]), y3)], s).toEqual([true, true, true]); // each line adds up; the mistake is in the step
    const bad = y1 !== n0(a) * f ? "Line 1" : y2 !== y1 + C ? "Line 2" : y3 !== y2 * k ? "Line 3" : "There is no mistake";
    if (bad === "There is no mistake") expect(near(y3 * unit(m![3]).v, k * A(2).v), s).toBe(true); else expect([y1 !== n0(a) * f, y2 !== y1 + C, y3 !== y2 * k].filter(Boolean).length, s).toBe(1);
    return pred((o) => { expect(["Line 1", "Line 2", "Line 3", "There is no mistake"], o).toContain(o); return o === bad; });
  }
  if (is(`${WHO} makes (\\d+) \\w+ with (${AMT}) of (\\w+) each and has (${AMT}) of \\3\\. Is that enough\\?`)) { const d = A(4).v - num(1) * A(2).v; return pred((o) => { const w = new RegExp(`^(?:(${AMT}) left over|Short by (${AMT})|Exactly enough)$`).exec(o); expect(w, o).not.toBeNull(); return near(d, w![1] ? am(w![1]).v : w![2] ? -am(w![2]).v : 0); }); }
  return null;
}
