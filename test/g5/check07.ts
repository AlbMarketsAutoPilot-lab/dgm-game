// Grade 5 Topic 7 (Use Equivalent Fractions to Add and Subtract Fractions): every question's answer worked out again from
// its words, its expressions, its blanks and its strips, every mistake checked to be wrong, and every answer "in simplest
// form" checked to be so (test/math-g5.test.ts). Fractions, estimates, denominators and stories are read here on their
// own, not with the generators' helpers.
import { expect } from "vitest";
import type { Question } from "../../src/math/course";
import { val } from "./check01";

type Bar = { n: number; k: number; k2?: number; k3?: number; x?: number };
const V = (o: string) => { const v = val(o); expect(v, `a number: ${o}`).not.toBeNull(); return v!; };
const opts = (q: Question) => q.wrong.map((w) => w.option);
const close = (a: number, b: number) => Math.abs(a - b) < 1e-9;
const hcf = (a: number, b: number): number => (b ? hcf(b, a % b) : a);
const NUM = /\d+ \d+\/\d+|\d+\/\d+|\d+/g;
const nums = (s: string) => [...s.matchAll(NUM)].map((m) => V(m[0]));
const fracs = (s: string) => [...s.matchAll(/(\d+)\/(\d+)/g)].map((m): [number, number] => [Number(m[1]), Number(m[2])]);
/** the least common multiple, found by counting */
const lcmOf = (ds: number[]) => { const m = Math.max(...ds); let x = m; while (ds.some((d) => x % d)) x += m; return x; };
/** an expression of whole numbers, fractions, mixed numbers, +, − and parentheses */
const ev = (e: string): number => {
  const s = e.replace(NUM, (x) => `(${x.replace(" ", "+")})`).replace(/−/g, "-").trim();
  expect(/^[\d\s+\-/()]+$/.test(s), `expression ${e}`).toBe(true);
  return Function(`return (${s});`)() as number;
};
const N1 = "(?:\\d+ \\d+\\/\\d+|\\d+\\/\\d+|\\d+)", EXPR = new RegExp(`\\(?${N1}\\)?(?: [+−] \\(?${N1}\\)?)+`);
const expr = (s: string) => { const m = EXPR.exec(s); expect(m, s).not.toBeNull(); return m![0]; };
/** nothing left to divide, and no fraction past 1 beside a whole number */
function simple(o: string) { const m = /^(?:(\d+) )?(\d+)\/(\d+)$/.exec(o); if (m) { expect(hcf(Number(m[2]), Number(m[3])), `not in simplest form: ${o}`).toBe(1); expect(Number(m[2]), o).toBeLessThan(Number(m[3])); } }
function one(q: Question, v: number): true {
  expect(v, q.question).toBeGreaterThan(0);
  expect(close(V(q.answer), v), `${q.question}: ${q.answer} is not ${v}`).toBe(true);
  for (const o of opts(q)) expect(close(V(o), v), `${q.question}: the mistake ${o} is right too`).toBe(false);
  if (/simplest form/.test(q.question)) for (const o of [q.answer, ...opts(q)]) simple(o);
  return true;
}
function pred(q: Question, f: (o: string) => boolean): true {
  expect(f(q.answer), `${q.question}: the answer ${q.answer}`).toBe(true);
  for (const o of opts(q)) expect(f(o), `${q.question}: the mistake ${o}`).toBe(false);
  return true;
}
const sideEq = (eq: string, o: string) => { const [l, r, x] = eq.replace("___", o).split(" = "); expect(r !== undefined && x === undefined, eq).toBe(true); return close(ev(l), ev(r)); };
/** the closest of 0, 1/2, 1, 1 1/2 ..., never in doubt */
const half = (x: number) => { const h = Math.round(2 * x) / 2; expect(Math.abs(x - h), `${x} is in doubt`).toBeLessThan(0.15); return h; };
const whole = (x: number) => { const h = Math.round(x); expect(Math.abs(x - h), `${x} is in doubt`).toBeLessThan(0.15); return h; };
const mapNums = (e: string, f: (x: number) => number) => { const l = e.split(/ ([+−]) /); let v = f(V(l[0])); for (let i = 1; i < l.length; i += 2) v += (l[i] === "+" ? 1 : -1) * f(V(l[i + 1])); return v; };

/** stories: words only one of them has, and what to do with its numbers a, b, c, d in the order of the text */
const STORY: [RegExp, string][] = [
  [/practices the piano|bus ride takes|works on a science poster/, "a+b"],
  [/water tank of a camper|has read .* of the same book|phone battery/, "a-b"],
  [/plays chess|team warms up|of a fence on Friday|plants .* of its garden|cheese pizza|Three jars/, "a+b+c"],
  [/pocket money|school choir/, "1-a-b-c"], [/practices the guitar|bus trip has four parts/, "a+b+c+d"],
  [/help in the library|sheets? of gold paper/, "a-b-c-d"],
  [/theater group|sketchbook|hikes to a lake|tailor sews a coat/, "a+b+c"],
  [/trays of rolls|hours for a school project/, "a-b-c"],
  [/flight takes|packs of clay and uses/, "a-b"], [/museum tour takes/, "b-a"],
  [/to the beach and then|through a forest/, "a+b"], [/has a rope of|roll of cloth/, "a-b"], [/dog weighs|suitcase weighs/, "a-b"],
  [/of paint for a wall|gives the goats/, "a+b"], [/wants to run|river trip is/, "a-b-c"], [/two ribbons together|gets a new part/, "a+b-c"],
  [/watches a film|choir sings/, "a+b"], [/plays outside|builds a tent/, "a-b"], [/longer than .* together\?|whole play last/, "a+a+b"],
  [/ mixes .* is the mix\?|needs .* is that together\?/, "a+b"], [/A soup needs|finds only/, "a-b"], [/fruit punch|into three jugs/, "a+b+c"],
  [/The bread needs|for one recipe and/, "a-b-c"], [/A pot holds|wants to make .* of soup/, "a-b-c"], [/A recipe for .* uses only|goes into a jar/, "a+b-c"],
  [/walks .* on Friday|race has three parts/, "a+b+c"], [/A board is|of string\. /, "a-b-c"], [/fence around it|perimeter of a triangle/, "a-b-c"],
  [/takes out .* for the plants|A fair has .* lemonade/, "a-b+c"], [/more than .* pick together|farther than/, "a+a+b"], [/water out of a barrel|sells .* of nuts/, "c+a-b"],
];
const work = (f: string, n: number[]) => { const used = new Set(f.match(/[a-d]/g)); expect(n.length, f).toBe(used.size); return Function("a", "b", "c", "d", `return ${f.replace(/-/g, " - ")};`)(...n) as number; };

/** the strips: blue, orange, green and crossed-out parts in wholes; bars filled by whole strips */
function strips(q: Question): true | null {
  const s = q.question, bs = (q.pic as { bars: Bar[] }).bars, S = (f: (b: Bar) => number, l = bs) => l.reduce((t, b) => t + f(b) / b.n, 0), last = [bs[bs.length - 1]];
  const blue = S((b) => b.k), orange = S((b) => b.k2 ?? 0), green = S((b) => b.k3 ?? 0), gone = S((b) => b.x ?? 0), n = nums(s);
  for (const b of bs) { expect(b.k + (b.k2 ?? 0) + (b.k3 ?? 0), s).toBeLessThanOrEqual(b.n); expect(b.x ?? 0, s).toBeLessThanOrEqual(b.k); }
  const has = (...v: number[]) => v.forEach((x, i) => expect(close(x, n[i]), `${s}: the strips show ${x}, not ${n[i]}`).toBe(true));
  if (/^Which addition|^The blue part and the orange part are added|^Blue strips and orange/.test(s)) return pred(q, (o) => { const [a, b, x] = o.split(" + ").map(V); expect(x).toBeUndefined(); return close(a, blue) && close(b, orange); });
  if (/^Which subtraction|^The crossed-out parts are taken away/.test(s)) return pred(q, (o) => { const [a, b] = o.split(" − ").map(V); expect(a, o).toBeGreaterThan(b); return close(a, blue) && close(b, gone); });
  if (/then both together|^Use the strips to add/.test(s)) { has(S((b) => b.k, bs.slice(0, 1)), S((b) => b.k2 ?? 0, bs.slice(1, 2))); expect(close(S((b) => b.k + (b.k2 ?? 0), last), n[0] + n[1])).toBe(true); return one(q, n[0] + n[1]); }
  if (/is orange/.test(s)) { has(blue, blue + orange); return one(q, orange); }
  if (/^The strip shows \S+ \+|^Three fractions are on one strip/.test(s)) { has(blue, orange, green); return one(q, ev(expr(s))); }
  if (/still white|to fill the strip/.test(s)) { has(blue, orange); return one(q, 1 - blue - orange); }
  if (/^The strips show .* in blue|together fill more than one strip/.test(s)) { has(blue, orange); expect(blue + orange).toBeGreaterThan(1); return one(q, n[0] + n[1]); }
  if (/first strip shows|^Both strips are cut/.test(s)) { has(S((b) => b.k, bs.slice(0, 1)), S((b) => b.k, bs.slice(1))); return one(q, n[0] - n[1]); }
  if (/chocolate bar|painted wall/.test(s)) return one(q, blue - n[0]);
  if (/show the missing fraction|was crossed out/.test(s)) { has(blue, blue - gone); return one(q, gone); }
  if (/^The strip shows .* Take away .* and then|are taken away/.test(s)) { has(blue); return one(q, blue - n[1] - n[2]); }
  if (/^The strips show .* Take away/.test(s)) { has(blue, gone); return one(q, blue - gone); }
  if (/^Use the strips to subtract/.test(s)) { has(gone, blue); return one(q, blue - gone); }
  if (/^The blue strips show one number/.test(s)) return one(q, blue + orange);
  if (/ \+ .*What is the sum/.test(s)) { has(blue, orange); return one(q, ev(expr(s))); }
  if (/^The strips show .* (?:What is left|is crossed out)/.test(s)) { has(blue, gone); return one(q, blue - gone); }
  return null;
}
/** what a child did: the answer each kind of mistake gives */
function did(q: Question): true {
  const m = /works out (.+?) ([+−]) (.+?) and gets (\S+(?: \d+\/\d+)?)\. /.exec(q.question)!, plus = m[2] === "+", A = V(m[1]), B = V(m[3]), got = V(m[4]), mixed = A > 1 || B > 1;
  const fr = (t: string) => fracs(t)[0], [[a, x], [b, y]] = [fr(m[1]), fr(m[3])], L = lcmOf([x, y]), r = plus ? A + B : A - B, S: Record<string, number> = mixed
    ? { "Worked it out right": r, "Turned the two fractions around": Math.floor(A) - Math.floor(B) + (b / y - a / x), "Kept the whole that was renamed": r + 1, "Added the numbers": A + B }
    : plus ? { "Worked it out right": r, "Added the denominators too": (a + b) / (x + y), "Did not rename the numerators": (a + b) / L, "Subtracted the fractions": Math.abs(A - B) }
    : { "Worked it out right": r, "Subtracted the denominators too": (a - b) / (x - y), "Did not rename the numerators": (a - b) / L, "Added the fractions": A + B };
  for (const w of q.wrong) expect(close(V(/would be (\S+(?: \d+\/\d+)?)\. /.exec(w.text)![1]), S[w.option]), `${q.question}: ${w.text}`).toBe(true);
  return pred(q, (o) => { expect(S[o], o).toBeDefined(); return close(S[o], got); });
}

export function checkT7(q: Question): boolean | null {
  const s = q.question; let m: RegExpExecArray | null;
  for (const o of [q.answer, ...opts(q)]) expect(o.length, `too long for one line on a phone held sideways: ${o}`).toBeLessThanOrEqual(31);
  if (q.pic) return strips(q);
  // ---- 7.1.1 and 7.6.1: estimates ----
  if (/Which benchmark fact|How do you know, without adding/.test(s)) {
    const [a, b, c] = nums(s), T: Record<string, boolean> = { "Both fractions are above 1/2": a > 0.5 && b > 0.5 && c < 1, "Both fractions are below 1/2": a < 0.5 && b < 0.5 && c > 1, "Both fractions are close to 0": a < 0.25 && b < 0.25, "One of the fractions is above 1": a > 1 || b > 1 };
    return pred(q, (o) => { expect(T[o], o).toBeDefined(); return T[o]; });
  }
  if ((m = /Which sum is (?:closest to|about) (.+)\?$/.exec(s))) { const t = V(m[1]); return pred(q, (o) => close(mapNums(o, half), t)); }
  if (/best estimate of|rounded to the closest benchmark/.test(s)) { const l = expr(s).split(/ [+−] /).map((x) => half(V(x))), sg = / [+−] /.exec(expr(s))![0]; return pred(q, (o) => { expect(o).toContain(sg); const p = o.split(sg).map(V); return close(p[0], l[0]) && close(p[1], l[1]); }); }
  if (/album on Monday|tray of fruit/.test(s)) { const n = nums(s.replace(/Round each .*? or 1\./, "")); expect(n.length).toBe(3); return one(q, n.reduce((t, x) => t + half(x), 0)); }
  if (/(?<!\d)0, 1\/2 (?:and|or) 1(?!\/)/.test(s) || /nearest half or whole/.test(s)) { const v = mapNums(expr(s.replace(/(?<!\d)0, 1\/2 (?:and|or) 1(?!\/)/, "")), half); expect(close(V(q.answer), v), `${s} ${q.answer}`).toBe(true); for (const o of opts(q)) expect(close(V(o), v), s).toBe(false); return true; }
  if (/nearest whole number/.test(s)) { const n = nums(s); return one(q, /flour on Friday|hours in April/.test(s) ? n.reduce((t, x) => t + whole(x), 0) : mapNums(expr(s), whole)); }
  if (/two whole numbers/.test(s)) { const v = ev(expr(s)); return pred(q, (o) => { const [a, b] = o.split(" and ").map(Number); expect(b - a).toBe(1); return a < v && v < b; }); }
  if (/Only one of these can be the exact answer|Use an estimate to find it/.test(s)) { const v = ev(expr(s)), e = mapNums(expr(s), Math.round); for (const o of opts(q)) expect(Math.abs(V(o) - e), `${s}: ${o}`).toBeGreaterThan(Math.abs(v - e) + 0.7); return pred(q, (o) => close(V(o), v)); }
  // ---- 7.2.1 equal fractions ----
  if (/Which numbers go in the blanks|Find both missing numbers/.test(s)) { const t = /(\d+)\/(\d+) = ___\/(\d+) = (\d+)\/___/.exec(s)!.slice(1).map(Number); return pred(q, (o) => { const [a, b] = o.split(" and ").map(Number); return a * t[1] === t[0] * t[2] && b * t[0] === t[1] * t[3]; }); }
  if ((m = /^(\d+)\/(\d+) = ___\/(\d+)\. /.exec(s))) return one(q, (Number(m[1]) * Number(m[3])) / Number(m[2]));
  if ((m = /^(\d+)\/(\d+) = (\d+)\/___\. /.exec(s))) return one(q, (Number(m[2]) * Number(m[3])) / Number(m[1]));
  if (/^Write \S+ in simplest form\.$|^What is the simplest form of/.test(s)) { simple(q.answer); const v = nums(s)[0]; return pred(q, (o) => close(V(o), v)); }
  if (/^Which of these fractions is equal to|^Which fraction belongs with/.test(s)) { const v = nums(s)[0]; return pred(q, (o) => close(V(o), v)); }
  // ---- 7.2.2 and the first step: the least common denominator ----
  if (/wants to write .* least common denominator/.test(s)) {
    const [a, b, x, y] = fracs(s), v = ([t, n]: [number, number]) => t / n, L = lcmOf([a[1], b[1]]), p = close(v(a), v(x)), r = close(v(b), v(y)); expect(x[1]).toBe(y[1]);
    const T: Record<string, boolean> = { "Both are right": p && r && x[1] === L, "Only the first one is wrong": !p && r, "Only the second one is wrong": p && !r, "Right, but it is not the LCD": p && r && x[1] > L };
    return pred(q, (o) => { expect(T[o], o).toBeDefined(); return T[o]; });
  }
  if (/but not the least one\?|Which number is another one\?/.test(s)) { const d = fracs(s).map((f) => f[1]), L = lcmOf(d); return pred(q, (o) => Number(o) > L && d.every((x) => Number(o) % x === 0)); }
  if ((m = /denominators (\d+) and ___\. Their least common denominator is (\d+)\./.exec(s))) { const [a, L] = [Number(m[1]), Number(m[2])]; return pred(q, (o) => lcmOf([a, Number(o)]) === L); }
  if ((m = /of two fractions is (\d+)\. One denominator is (\d+)\./.exec(s))) { const [L, a] = [Number(m[1]), Number(m[2])]; return pred(q, (o) => lcmOf([a, Number(o)]) === L); }
  if (/^Find the least common denominator|smallest denominator that works/.test(s)) return one(q, lcmOf(fracs(s).map((f) => f[1])));
  if (/least common denominator/.test(s)) {
    const src = / and /.test(s) && !/ [+−] /.test(s) ? fracs(s).map(([t, n]) => `${t}/${n}`) : expr(s).split(/ [+−] /), sg = src.length && / [+−] /.test(s) ? expr(s).replace(new RegExp(N1, "g"), "n") : "n and n", L = lcmOf(src.map((x) => fracs(x)[0][1]));
    return pred(q, (o) => { expect(o.replace(new RegExp(N1, "g"), "n"), s).toBe(sg); const l = o.split(/ [+−] | and /); return l.every((x, i) => close(V(x), V(src[i])) && fracs(x)[0][1] === L); });
  }
  // ---- 7.10.1 one whole renamed; a sum with a fraction past 1 ----
  if (/with one whole as|ready for subtracting/.test(s)) { const [a, b] = expr(s).split(" − "), L = lcmOf([fracs(a)[0][1], fracs(b)[0][1]]), v = V(a), ok = (o: string) => { const [t, n] = fracs(o)[0]; return close(Math.floor(Number(o.split(" ")[0])) + t / n, v) && n === L && t > n; }; return pred(q, ok); }
  if (/ and gets .* How should|The fraction is greater than 1\. What is the sum/.test(s)) { const e = expr(s), g = /(?:gets|=) (\d+) (\d+)\/(\d+)/.exec(s)!.slice(1).map(Number); expect(close(ev(e), g[0] + g[1] / g[2]), s).toBe(true); expect(g[1]).toBeGreaterThan(g[2]); return one(q, ev(e)); }
  if (/ works out .* and gets /.test(s)) return did(q);
  // ---- choices ----
  if ((m = /Which sum is (greater|more|less) than 1\?/.exec(s))) { const up = m[1] !== "less"; return pred(q, (o) => (up ? ev(o) > 1 + 1e-9 : ev(o) < 1 - 1e-9)); }
  if ((m = /Which difference is (?:equal to )?(\S+?)(?: in simplest form)?\?/.exec(s))) { const v = V(m[1]); return pred(q, (o) => close(ev(o), v)); }
  if (/Which equation is true|Only one of these equations/.test(s)) return pred(q, (o) => sideEq(o, ""));
  if (/☐/.test(s)) { const e = /\S*(?:\d+ )?\d+\/\d+ ☐ .*? ☐ .*? = (?:\d+ \d+\/\d+|\d+\/\d+|\d+)/.exec(s.replace("Put + or − in each box: ", ""))![0]; expect(q.answer.split(" and ").length).toBe(2); return pred(q, (o) => { const [x, y] = o.split(" and "), [l, r] = e.replace("☐", x).replace("☐", y).split(" = "); return close(ev(l), V(r)); }); }
  // ---- 7.12.1 equations for stories: put the story's own answer in the place of n ----
  if (/Which equation/.test(s)) {
    const n = nums(s), x = /At first|packs? left|how many trays there were/.test(s) ? n[0] + n[1] : /more baskets than|hours longer than/.test(s) ? n[1] - n[0] : /n hours are left|n boxes are left/.test(s) ? n[0] - n[1] - n[2] : NaN; expect(x, s).toBeGreaterThan(0);
    const val1 = (e: string) => Function("n", `return (${e.replace(/(\d+) (\d+)\/(\d+)/g, "($1+$2/$3)").replace(/−/g, "-")});`)(x) as number;
    return pred(q, (o) => { expect(o).toContain("n"); const [l, r] = o.split(" = "); return close(val1(l), val1(r)); });
  }
  // ---- colors of a whole ----
  if (/The rest is|and the rest is/.test(s)) { const [a, b, x] = nums(s); expect(x).toBeUndefined(); return one(q, 1 - a - b); }
  for (const [r, f] of STORY) if (r.test(s)) return one(q, work(f, nums(s.replace(/Grade \d/g, ""))));
  // ---- blanks ----
  if ((m = /^(.*___.*?)\. (?:Which|What|Complete)/.exec(s))) { const eq = m[1]; one(q, V(q.answer)); return pred(q, (o) => sideEq(eq, o)); }
  // ---- words for one operation ----
  const n = nums(s);
  if (/How much greater is the sum of|Then subtract .* from the sum/.test(s)) return one(q, n[0] + n[1] - n[2]);
  if (/^How much greater is|minus a number is|must be taken away from .* to leave/.test(s)) return one(q, n[0] - n[1]);
  if (/^How much less is|^What must be added to/.test(s)) return one(q, n[1] - n[0]);
  if (/^A number minus|is taken away\. What was the number at the start/.test(s)) return one(q, n[0] + n[1]);
  if ((m = /^Take .* and then .* away from (\d+)\./.exec(s))) return one(q, n[2] - n[0] - n[1]);
  // ---- a sum or a difference ----
  if (/^(?:Add|Subtract|Find|Work from left|Do the parentheses|Look for two|Change the order)/.test(s)) return one(q, ev(expr(s)));
  return null;
}
