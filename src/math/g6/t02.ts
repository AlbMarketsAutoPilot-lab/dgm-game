// Math mode M9, Grade 6 Topic 2
// ==== Topic 2: Integers and Rational Numbers (Common Core 6.NS.C.5, 6.NS.C.6a-c, 6.NS.C.7a-d, 6.NS.C.8, 6.G.A.3). Grade 5
// Topic 17 starts this: integers read on number lines by ones, opposites, order of four integers, points in four quadrants
// one unit a space, one reflection, a distance across an axis. Topic 2 goes on: number lines with steps of 2 to 50 or with
// fractions and tenths, points halfway between marks or in the wrong place, chains of opposites, chains of inequalities,
// integers counted from a reference (an average, a goal, London's time), negative fractions and decimals compared with each
// other, the diagram of whole numbers, integers and rational numbers, absolute values in expressions, equations and
// inequalities, planes as maps with a scale, fractions as coordinates, two reflections, a new origin, distances as absolute
// values, routes with directions, corners of parallelograms, area and perimeter from corners. 2.2.3, 2.3.3, 2.5.1 and 2.6.2
// have units: Metric (meters, kilometers) and US (feet, yards, miles), each with its own numbers. A number is a Q: its value
// and its text with a true minus sign. ====
import { type GkChapter, int, pick, type Rnd, shuffled } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import { alt, type Cand, cm, form, gcd, type Gen, I, makers, many, NB, nq, one, Q6, re, S, type TCand, tq, u, who, X } from "./shared";

// ---- numbers with a sign ----
type Q = { v: number; t: string };
type QC = [Q, string];
/** an integer or a decimal: -2.75 → "−2.75" (a decimal comes from whole numbers: qn(-275 / 100)) */
const qn = (v: number): Q => ({ v: v || 0, t: `${v < 0 ? "−" : ""}${cm(Math.abs(v))}` });
/** a fraction in simplest form: (-7, 4) → "−1 3/4" */
const qf = (t: number, n: number): Q => ({ v: t / n || 0, t: `${t < 0 ? "−" : ""}${S([Math.abs(t), n])}` });
/** a fraction as it stands: (-12, 4) → "−12/4" */
const qr = (t: number, n: number): Q => ({ v: t / n, t: `${t < 0 ? "−" : ""}${Math.abs(t)}/${n}` });
const opp = (q: Q): Q => ({ v: -q.v || 0, t: q.v > 0 ? `−${q.t}` : q.v < 0 ? q.t.slice(1) : q.t });
const ab = (q: Q) => (q.v < 0 ? opp(q) : q);
const Z = (n: number) => qn(n).t;
const eq = (a: number, b: number) => Math.abs(a - b) < 1e-9;
const un = (n: number) => `${cm(n)} ${n === 1 ? "unit" : "units"}`;
const sg = (r: Rnd, neg = 0.5) => (r() < neg ? -1 : 1);
const diff = (l: number[]) => l.every((x, i) => l.every((y, j) => i === j || !eq(x, y)));
/** a number as the answer: the slips whose value is new, in their order */
const rq = (l: Level, q: string, a: Q, c: QC[], why: string, ex: Partial<Question> = {}) => {
  const seen = [a.v], out: TCand[] = [];
  for (const [x, t] of c) if (!seen.some((s) => eq(s, x.v))) { seen.push(x.v); out.push([x.t, t]); }
  return tq(l, q, a.t, out, why, ex);
};
/** the same for an integer: numbers beside it (steps of `st`) fill up */
const zq = (l: Level, q: string, a: number, c: [number, string][], why: string, ex: Partial<Question> = {}, st = 1) =>
  rq(l, q, qn(a), [...c, [a + st, `That is ${st} more than ${Z(a)}.`] as [number, string], [a - st, `That is ${st} less than ${Z(a)}.`] as [number, string]].map(([x, t]): QC => [qn(x), t]), why, ex);
const list = (l: Q[]) => l.map((x) => x.t).join(", ");
const andList = (l: string[]) => `${l.slice(0, -1).join(", ")} and ${l[l.length - 1]}`;
const L4 = ["A", "B", "C", "D"], L5 = ["A", "B", "C", "D", "E"];
/** the other options, shuffled, each with its correction */
const rest = (r: Rnd, l: string[], good: string, why: (o: string) => string) => shuffled(r, l.filter((x) => x !== good)).map((o): TCand => [o, why(o)]);
const PAIRS = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
const pr = ([i, j]: number[]) => `${L4[i]} and ${L4[j]}`;

// ---- number lines ----
type IP = [number, string];
/** M marks to each side of 0, one mark is st */
const nl = (pts: IP[], st: number, M = 6, up = false, lab = 2): Partial<Question> => ({ pic: { kind: "iline", lo: -M * st, hi: M * st, st, lab, ...(up ? { up: true as const } : {}), pts } });
/** marks of 1/den from -M to M */
const fl = (pts: IP[], den: number, M = 2, up = false): Partial<Question> => ({ pic: { kind: "iline", lo: -M * den, hi: M * den, st: 1, lab: den, den, ...(up ? { up: true as const } : {}), pts } });

// ======================= 2.1.1 graph integers on horizontal and vertical number lines =======================
const gA: Gen = (r, l) => {
  const st = pick(r, [3, 4, 5, 10, 15, 20, 25, 50]), i = pick(r, [1, 3, 5]), d = sg(r, 0.7), v = d * i * st;
  return rq(l, form(r, "The marks do not count by 1. Which integer is at point A?", "Find the step from mark to mark first. Which integer is at point A?"), qn(v), [[qn(v - d * st + d), `One mark stands for ${st}, not for 1.`], [opp(qn(v)), `Point A is to the ${d < 0 ? "left" : "right"} of 0.`], [qn(v + d * st), "That is one mark farther from 0."], [qn(v - d * st), "That is one mark nearer to 0."]].filter(([x]) => (x as Q).v !== 0) as QC[], `Each mark is ${st}, and point A is ${i} ${i === 1 ? "mark" : "marks"} to the ${d < 0 ? "left" : "right"} of 0.`, nl([[v, "A"]], st));
};
const gB: Gen = (r, l) => {
  const up = r() < 0.5, M = up ? 5 : 6, st = pick(r, [3, 4, 6, 15, 20, 25, 50]), ix = re(() => { const a = -int(r, 1, M), x = [a, -a, a + 2 * sg(r), int(r, 1, M)]; return x.every((i, j) => i && Math.abs(i) <= M && x.every((k, m) => j === m || Math.abs(i - k) >= 2)) ? x : undefined; }), s = shuffled(r, ix), v = ix[0] * st;
  return tq(l, form(r, `Which point on the ${up ? "vertical" : "horizontal"} number line is at ${Z(v)}?`, `Look at the step from mark to mark. Which point graphs ${Z(v)}?`), `Point ${L4[s.indexOf(ix[0])]}`, ix.slice(1).map((i): TCand => [`Point ${L4[s.indexOf(i)]}`, `That point is at ${Z(i * st)}.`]), `Each mark is ${st}, so go ${-ix[0]} ${ix[0] === -1 ? "mark" : "marks"} ${up ? "down" : "to the left"} from 0.`, nl(s.map((i, j): IP => [i * st, L4[j]]), st, M, up));
};
const gC: Gen = (r, l) => {
  const f = int(r, 2, 3), st = pick(r, [2, 3, 4, 5, 8]), a = int(r, 1, f === 2 ? 3 : 2) * sg(r) * st, w = f === 2 ? "twice" : "3 times", up = r() < 0.5;
  return zq(l, form(r, `Point B is on the other side of 0, ${w} as far from 0 as point A. Which integer is at B?`, `Point A is on the number line. Point B is ${w} as far from 0, on the other side. At which integer is B?`), -f * a, [[f * a, "That is on the same side of 0 as point A."], [-a, "That is only as far from 0 as point A."], [-(f + 1) * a, `That is ${f + 1} times as far from 0.`]], `Point A is at ${Z(a)}, ${un(Math.abs(a))} from 0. ${f} ${X} ${Math.abs(a)} = ${f * Math.abs(a)}, on the other side.`, nl([[a, "A"]], st, up ? 5 : 6, up));
};
const gD: Gen = (r, l) => {
  const st = pick(r, [3, 4, 5, 10, 15, 25]), k = int(r, 0, 3), [ix, at] = re(() => { const ix = [-int(r, 3, 6), -int(r, 1, 3), int(r, 1, 3), int(r, 3, 6)], at = ix.map((x, i) => (i === k ? x + sg(r) : x)); return at.every((x, i) => Math.abs(x) <= 6 && x !== 0 && (i === 0 || x - at[i - 1] >= 1)) && ix.every((x, i) => i === 0 || x > ix[i - 1]) ? [ix, at] : undefined; });
  return tq(l, form(r, `Points A, B, C and D should be at ${andList(ix.map((x) => Z(x * st)))}, in this order. Which point is in the wrong place?`, `${who(r)} graphs ${andList(ix.map((x) => Z(x * st)))} as points A, B, C and D. Which point is wrong?`), `Point ${L4[k]}`, rest(r, L4.map((x) => `Point ${x}`), `Point ${L4[k]}`, (o) => `It is at ${Z(at[L4.indexOf(o.slice(-1))] * st)}, and that is right.`), `Each mark is ${st}. The point is at ${Z(at[k] * st)}, not at ${Z(ix[k] * st)}.`, nl(at.map((x, i): IP => [x * st, L4[i]]), st));
};
const gE: Gen = (r, l) => {
  const st = pick(r, [4, 6, 8, 10, 20, 50]), up = r() < 0.4, M = up ? 5 : 6, i = pick(r, up ? [-5, -4, -3, -2, 1, 2, 3] : [-6, -5, -4, -3, -2, 1, 2, 3, 4]), v = i * st + st / 2;
  return zq(l, form(r, "Point A lies exactly halfway between two marks. Which integer is it?", "Point A is in the middle between two marks. At which integer is it?"), v, [[v + st / 2, `That is the next mark ${up ? "above" : "on the right"}.`], [v - st / 2, `That is the next mark ${up ? "below" : "on the left"}.`], [-v, "That is on the other side of 0."]], `The marks beside it are ${Z(i * st)} and ${Z((i + 1) * st)}. Half of the step ${st} is ${st / 2}.`, nl([[v, "A"]], st, M, up));
};
const gF: Gen = (r, l) => {
  const g = pick(r, [6, 8, 9, 12, 14, 15, 16, 18]), m = re(() => { const m = [int(r, 2, 7), int(r, 1, 6), int(r, 1, 6), int(r, 2, 7)]; return diff(m) && m.reduce(gcd) === 1 && m[0] > m[1] && m[3] > m[2] ? m : undefined; }), z = [-m[0] * g, -m[1] * g, m[2] * g, m[3] * g];
  return nq(l, form(r, `The integers ${andList(z.map(Z))} must each lie exactly on a mark, and so must 0. What is the greatest possible step from mark to mark?`, `You draw a number line with 0 for ${andList(z.map(Z))}. Every integer needs its own mark. How large can the step between marks be at most?`), g, ([[2 * g, `Not every number is a multiple of ${2 * g}.`], [g / 2, "That step works, but a greater one works, too."], [g / 3, "That step works, but a greater one works, too."], [3 * g, `Not every number is a multiple of ${3 * g}.`]] as Cand[]), `All four numbers are multiples of ${g}, and of no greater number.`);
};

// ======================= 2.1.2 understanding opposite integers =======================
const oA: Gen = (r, l) => {
  const v = int(r, 61, 199) * sg(r), x = pick(r, ["a", "n", "k"]);
  return rq(l, form(r, `If ${x} = ${Z(v)}, what is −${x}?`, `The value of ${x} is ${Z(v)}. What is the value of −${x}?`), qn(-v), shuffled(r, [[qn(v), `That is ${x} itself.`], [qn(0), "0 lies in the middle between two opposites."], [qn(-2 * v), "The opposite is as far from 0, not twice as far."], [qn(2 * v), "The number does not double."]] as QC[]), `−${x} is the opposite of ${x}, on the other side of 0.`);
};
const oB: Gen = (r, l) => {
  const st = pick(r, [1, 2, 5, 10, 20]), ix = re(() => { const a = int(r, 1, 6), b = int(r, 1, 6) * sg(r), c = int(r, 1, 6) * sg(r); return diff([a, Math.abs(b), Math.abs(c)]) && b * c < 0 ? [-a, a, b, c].sort((x, y) => x - y) : undefined; }), g = PAIRS.find(([i, j]) => ix[i] === -ix[j])!;
  return tq(l, form(r, "Which two points show opposite integers?", "Two of the points are at opposite integers. Which two?"), pr(g), shuffled(r, PAIRS.filter((p) => p !== g)).map((p): TCand => [pr(p), `They are at ${Z(ix[p[0]] * st)} and ${Z(ix[p[1]] * st)}.`]), `They are at ${Z(ix[g[0]] * st)} and ${Z(ix[g[1]] * st)}, equally far from 0.`, nl(ix.map((x, i): IP => [x * st, L4[i]]), st));
};
const oC: Gen = (r, l) => {
  const n = int(r, 11, 98), k = int(r, 3, 4), v = k % 2 ? -n : n, e = `${"−(".repeat(k - 1)}−${n}${")".repeat(k - 1)}`;
  return rq(l, form(r, `What is ${e}?`, `Write ${e} as one integer.`), qn(v), [[qn(-v), `There are ${k} minus signs: take the opposite ${k} times.`], [qn(0), "Opposites change the side, never to 0."], [qn(k * v), "The minus signs do not multiply the number."]], `Each minus sign takes the opposite. ${k} is ${k % 2 ? "odd, so the number is negative" : "even, so the number is positive"}.`);
};
const oD: Gen = (r, l) => {
  const [s, w] = pick(r, [["The temperature changes", "degrees"], ["The balance of an account changes", "dollars"], ["A game score changes", "points"], ["The place of an elevator changes", "floors"]]), n = int(r, 4, 45), d = sg(r), p = (k: number) => `${k < 0 ? "−" : "+"}${Math.abs(k)} ${w}`;
  return tq(l, form(r, `${s} by ${p(d * n)}. Which change brings it back to the start?`, `${s} by ${p(d * n)}. Which second change takes it back?`), p(-d * n), [[p(d * n), "That goes on in the same direction."], [p(-2 * d * n), "That goes past the start."], [p(2 * d * n), "That goes away from the start."]], "The opposite change takes it back.");
};
const oE: Gen = (r, l) => {
  const x = pick(r, ["a", "n", "k", "x"]), neg = r() < 0.6;
  return tq(l, form(r, `The integer ${x} is ${neg ? "less" : "greater"} than 0. What is true about −${x}?`, `You only know that ${x} is a ${neg ? "negative" : "positive"} integer. What do you know about −${x}?`), `It is ${neg ? "greater" : "less"} than 0`, [[`It is ${neg ? "less" : "greater"} than 0`, "The minus sign takes the opposite; it does not always make a number negative."], ["It is 0", "Only 0 has the opposite 0."], [`It is ${neg ? "less" : "greater"} than ${x}`, `−${x} lies on the other side of 0.`]], neg ? `${x} is left of 0, so its opposite is right of 0.` : `${x} is right of 0, so its opposite is left of 0.`);
};
const oF: Gen = (r, l) => {
  const n = int(r, 7, 75), d = sg(r), g = d > 0 ? "greater" : "less";
  return zq(l, form(r, `An integer is ${2 * n} ${g} than its opposite. Which integer is it?`, `Which integer is ${2 * n} ${g} than its opposite?`), d * n, [[-d * n, `That integer is ${2 * n} ${d > 0 ? "less" : "greater"} than its opposite.`], [2 * d * n, `Then the two would be ${4 * n} apart.`], [-2 * d * n, "That is too far from 0, and on the other side."]], `0 is in the middle, so each is half of ${2 * n} from 0. The integer is ${d > 0 ? "right" : "left"} of 0.`);
};

// ======================= 2.1.3 compare and order integers =======================
const kA: Gen = (r, l) => {
  const [a, b, c] = re(() => { const t = [-int(r, 101, 290), -int(r, 21, 199), int(r, 11, 180) * sg(r, 0.4)].sort((x, y) => x - y); return diff(t.map(Math.abs)) ? t : undefined; }), f = (...x: number[]) => x.map(Z).join(" < ");
  return tq(l, form(r, "Which statement about the three integers is true?", "The same three integers stand in each line. Which line is true?"), f(a, b, c), shuffled(r, [[f(b, a, c), `${Z(a)} is less than ${Z(b)}.`], [f(a, c, b), `${Z(b)} is less than ${Z(c)}.`], [f(c, b, a), "That is the order from greatest to least."], [f(c, a, b), `${Z(c)} is the greatest of the three.`]] as TCand[]), "From left to right on the number line, the integers become greater.");
};
const kB: Gen = (r, l) => {
  const o = re(() => {
    const n = [-int(r, 40, 260), -int(r, 40, 260)].sort((x, y) => y - x), p = int(r, 20, 260), m = -int(r, 1, 39), g = [p, m, ...n], w = [g, [p, n[1], n[0], m], [...g].sort((x, y) => Math.abs(y) - Math.abs(x)), [...g].reverse()].map((x) => list(x.map(qn)));
    return diff(g.map(Math.abs)) && new Set(w).size === 4 ? w : undefined;
  });
  return tq(l, form(r, "Which list goes from the greatest integer to the least?", "Which list starts with the greatest integer and ends with the least?"), o[0], [[o[1], "The negative integers are in the wrong order."], [o[2], "That looks only at the numbers without their signs."], [o[3], "That is from least to greatest."]], "Of two negative integers, the one nearer to 0 is greater.");
};
const RANK = ["first", "second", "third", "fourth", "fifth"];
const kC: Gen = (r, l) => {
  const z = re(() => { const z = [-int(r, 5, 90), -int(r, 5, 90), -int(r, 5, 90), int(r, 5, 90), int(r, 5, 90)]; return diff(z.map(Math.abs)) ? z : undefined; }), up = r() < 0.5, k = int(r, 1, 3), s = [...z].sort((x, y) => (x - y) * (up ? 1 : -1)), v = s[k], byAbs = [...z].sort((x, y) => (Math.abs(x) - Math.abs(y)) * (up ? 1 : -1))[k];
  return rq(l, `${form(r, "Order these integers", "Put the integers in order")} from ${up ? "least to greatest" : "greatest to least"}: ${list(shuffled(r, z).map(qn))}. Which one is ${RANK[k]}?`, qn(v), [byAbs, ...shuffled(r, z)].filter((x) => x !== v).map((x): QC => [qn(x), `${Z(x)} is ${RANK[s.indexOf(x)]} in this order.`]), `The order is ${list(s.map(qn))}.`);
};
const kD: Gen = (r, l) => {
  const cross = r() < 0.4, [a, b] = cross ? [-int(r, 12, 40), int(r, 3, 30)] : re(() => { const a = -int(r, 15, 60), b = -int(r, 2, 40); return b - a >= 6 ? [a, b] : undefined; }), n = b - a - 1;
  return nq(l, form(r, `How many integers n make ${Z(a)} < n < ${Z(b)} true?`, `The integer n fits ${Z(a)} < n < ${Z(b)}. How many different integers can n be?`), n, [[n + 1, `Do not count ${Z(a)} or ${Z(b)}.`], [n + 2, `${Z(a)} and ${Z(b)} do not fit.`], cross ? [n - 1, "Count 0, too."] : [n - 1, "That is one too few."], [Math.abs(a + b), "Think of their places on the number line."]], `n goes from ${Z(a + 1)} to ${Z(b - 1)}.`);
};
const kE: Gen = (r, l) => {
  const [a, b] = re(() => { const a = int(r, 2, 10), b = int(r, 2, 10); return Math.abs(a - b) >= 2 ? [a, b] : undefined; }), sw = r() < 0.5, [n, p] = sw ? ["B", "A"] : ["A", "B"], great = r() < 0.5, far = a > b;
  const T: Record<string, number> = { [n]: -a, [p]: b, [`The opposite of ${n}`]: a, [`The opposite of ${p}`]: -b }, good = great ? (far ? `The opposite of ${n}` : p) : far ? n : `The opposite of ${p}`;
  return tq(l, form(r, `Only 0 is written on the number line. Which of these integers is the ${great ? "greatest" : "least"}?`, `A and B are integers. Which of the four is the ${great ? "greatest" : "least"}?`), good, rest(r, Object.keys(T), good, (o) => (T[o] > 0 === great ? "It is on that side of 0, but nearer to 0." : `It is to the ${great ? "left" : "right"} of 0.`)), `${far ? n : p} is the farther point from 0. ${great !== far ? "It lies" : "Its opposite lies"} farthest to the ${great ? "right" : "left"}.`, nl([[-a, n], [b, p]], 1, 10, false, 100));
};
const kF: Gen = (r, l) => {
  const t = int(r, 1, 9), d = int(r, 2, 7), less = r() < 0.5, lo = `0 to ${d - 1}`, hi = `${d + 1} to 9`, v = Z(-(10 * t + d));
  return tq(l, form(r, `A negative integer has two digits. Its tens digit is ${t}, and it is ${less ? "less" : "greater"} than ${v}. Which ones digits can it have?`, `An integer between ${Z(-10 * t - 10)} and ${Z(-10 * t + 1)} is ${less ? "less" : "greater"} than ${v}. Which ones digits are possible?`), less ? hi : lo, [[less ? lo : hi, `Those integers are ${less ? "greater" : "less"} than ${v}.`], [less ? `${d} to 9` : `0 to ${d}`, `With the digit ${d} it is equal to ${v}.`], [less ? `0 to ${d}` : `${d} to 9`, `That is the other side of ${v} on the number line.`]], less ? "Farther from 0 means less, so the ones digit is greater." : "Nearer to 0 means greater, so the ones digit is less.");
};

// ======================= 2.1.4 understanding integers =======================
const SITS = [["# dollars taken out of an account", "# dollars paid into an account"], ["# points lost in a game", "# points won in a game"], ["# degrees below zero", "# degrees above zero"], ["# floors down from the lobby", "# floors up from the lobby"], ["# minutes before the start", "# minutes after the start"], ["# steps back from a line", "# steps in front of a line"]];
const uA: Gen = (r, l) => {
  const n = int(r, 11, 60), neg = r() < 0.6, s = shuffled(r, SITS), f = (t: string) => t.replace("#", String(n));
  return tq(l, form(r, `Which situation does ${neg ? "−" : "+"}${n} describe?`, `For which situation do you write ${neg ? "−" : "+"}${n}?`), f(s[0][neg ? 0 : 1]), s.slice(1, 4).map((x): TCand => [f(x[neg ? 1 : 0]), `That is ${neg ? "+" : "−"}${n}.`]), neg ? "Taken out, lost, below, down, before or back is negative." : "Paid in, won, above, up, after or in front is positive.");
};
const uB: Gen = (r, l) => {
  const [a, b] = re(() => { const a = int(r, 3, 25), b = int(r, 3, 25); return a !== b ? [a, b] : undefined; }), [p, q] = r() < 0.5 ? ["left", "right"] : ["right", "left"], m = (x: string, y: string, z: string) => `${x}, ${y}, ${z}`, B = Math.max(a, b), s = Math.min(a, b);
  return tq(l, form(r, "You start at 0 on a number line. After which moves are you back at 0?", "Start at 0 and make three moves. Which moves end at 0 again?"), m(`${B} ${p}`, `${s} ${p}`, `${B + s} ${q}`), shuffled(r, [[m(`${B} ${p}`, `${s} ${p}`, `${B - s} ${q}`), `Then you are still ${un(2 * s)} from 0.`], [m(`${B} ${p}`, `${s} ${q}`, `${B + s} ${q}`), `Then you stop ${un(2 * s)} on the other side of 0.`], [m(`${B} ${p}`, `${B + s} ${p}`, `${s} ${q}`), `Then you are still ${un(2 * B)} from 0.`]] as TCand[]), `The two moves to the ${p} make ${B + s} units, and the last move is the opposite.`);
};
const uC: Gen = (r, l) => {
  const g = int(r, 40, 90), d = int(r, 3, 19) * sg(r, 0.65), a = who(r), v = g + d;
  return rq(l, form(r, `The average score in a class is ${g} points and is written as 0. ${a} has ${v} points. Which integer shows this?`, `In a game, ${g} points is written as 0, and every other score is counted from there. Which integer stands for ${v} points?`, `A coach writes ${g} jumps a minute as 0. ${a} makes ${v} jumps in a minute. Which integer does the coach write?`), qn(d), [[qn(-d), `${v} is ${d < 0 ? "less" : "more"} than ${g}.`], [qn(d < 0 ? -v : v), "Count from the new 0, not from no points at all."], [qn(d + Math.sign(d)), "That is one too far from the new 0."]], `${v} is ${Math.abs(d)} ${d < 0 ? "below" : "above"} ${g}.`);
};
const uD: Gen = (r, l) => {
  const g = int(r, 40, 120), d = int(r, 6, 35) * sg(r, 0.65), a = who(r);
  return nq(l, form(r, `${a} wants to read ${g} pages a week and writes this goal as 0. This week shows ${d < 0 ? "−" : "+"}${Math.abs(d)}. How many pages did ${a} read?`, `A store plans to sell ${g} tickets a day and writes the plan as 0. Today shows ${d < 0 ? "−" : "+"}${Math.abs(d)}. How many tickets did it sell?`), g + d, [[g - d, `${d < 0 ? "−" : "+"}${Math.abs(d)} means ${d < 0 ? "fewer" : "more"} than planned.`], [Math.abs(d), "That is only the difference from the plan."], [g, "That is the plan, not the result."]], `${g} ${d < 0 ? "−" : "+"} ${Math.abs(d)} = ${g + d}.`);
};
const uE: Gen = (r, l) => {
  const z = re(() => { const z = [-int(r, 5, 30), int(r, 5, 30), -int(r, 5, 30), int(r, 5, 30)], s = z[0] + z[1] + z[2] + z[3], t = s - z[3]; return s && t && Math.abs(s) >= 2 && diff(z.map(Math.abs)) && s !== t && s !== -t && Math.abs(s) !== z.reduce((x, y) => x + Math.abs(y), 0) ? z : undefined; }), s = z.reduce((x, y) => x + y, 0), f = (x: number) => `${Math.abs(x)} ${x < 0 ? "fewer" : "more"}`, sh = (x: number) => (x < 0 ? Z(x) : `+${x}`), dn = -z[0] - z[2], up = z[1] + z[3];
  return tq(l, form(r, `A bookstore writes the changes of its books on four days: ${andList(z.map(sh))}. How does the number of books change in all?`, `People get off (−) and on (+) a bus at four stops: ${andList(z.map(sh))}. How many more or fewer people are on the bus after that?`), f(s), [[f(-s), `${dn} go away and ${up} come.`], [f(dn + up), "That adds all the numbers without their signs."], [f(s - z[3]), "That leaves out the last change."]], `Away: ${dn}. New: ${up}. The difference is ${Math.abs(s)}.`);
};
const uF: Gen = (r, l) => {
  const [a, b] = re(() => { const a = -int(r, 2, 10), b = r() < 0.6 ? int(r, 2, 11) : -int(r, 1, 8); return b - a >= 2 && a + b !== 0 ? [a, b] : undefined; }), sh = (x: number) => `${x < 0 ? "−" : "+"}${Math.abs(x)}`;
  return nq(l, form(r, `Clocks are compared with London: Town A has ${sh(a)} hours, Town B ${sh(b)} hours. How many hours is Town B ahead of Town A?`, `Compared with London, the time is ${sh(a)} hours in Town A and ${sh(b)} hours in Town B. How many hours apart are the two towns?`), b - a, [[Math.abs(a + b), b > 0 ? "The towns are on different sides of London's time, so add the hours." : "Both are behind London, but their hours have a difference."], b > 0 ? [-a, "That is only from Town A to London."] : [-a - b, "Both towns are behind London, so do not add the hours."], [Math.abs(b), "That is only from Town B to London."], [b - a + 1, "Count the steps, not the marks."]], b > 0 ? `${-a} hours to London's time and ${b} more: ${-a} + ${b} = ${b - a}.` : `From ${Z(a)} to ${Z(b)}: ${-a} − ${-b} = ${b - a}.`);
};

// ======================= 2.2.1 rational numbers on number lines =======================
const rA: Gen = (r, l) => {
  const n = int(r, 3, 6), w = int(r, 0, 1), k = re(() => { const k = int(r, 1, n - 1); return 2 * k !== n ? k : undefined; }), v = -(w * n + k);
  return rq(l, form(r, "Which rational number does point A show?", "Point A shows a negative fraction or mixed number. Which one?"), qf(v, n), [[qf(-(w * n + n - k), n), `Count the parts from 0 to the left, not from ${Z(-w - 1)}.`], [qf(-v, n), "Point A is to the left of 0."], [qf(-((w + 1) * n + k), n), `Point A is between ${Z(-w - 1)} and ${Z(-w)}.`], [qf(-(w * (n + 1) + k), n + 1), `Each whole is cut into ${n} parts: count the spaces.`]], `Each mark is 1/${n}, and point A is ${-v} ${v === -1 ? "mark" : "marks"} to the left of 0.`, fl([[v, "A"]], n));
};
const rB: Gen = (r, l) => {
  if (r() < 0.5) { const k = re(() => { const k = int(r, 1, 9); return k !== 5 ? k : undefined; }); return rq(l, form(r, "Which decimal does point A show?", "Each whole is cut into equal parts. Which decimal is at point A?"), qn(-k / 10), [[qn(-(10 - k) / 10), "Count the tenths from 0 to the left, not from −1."], [qn(k / 10), "Point A is to the left of 0."], [qn(-k), "Each mark is one tenth, not 1."]], `Each mark is 0.1, and point A is ${k} ${k === 1 ? "mark" : "marks"} to the left of 0.`, fl([[-k, "A"]], 10, 1)); }
  const k = pick(r, [1, 2, 3, 4, 6, 7, 8, 9]), w = Math.floor(k / 5), m = k % 5;
  return rq(l, form(r, "Which decimal does point A show?", "Each whole is cut into equal parts. Which decimal is at point A?"), qn(-(2 * k) / 10), [[qn(-(10 * w + m) / 10), "Each whole has 5 parts, so a mark is 0.2, not 0.1."], [qn((2 * k) / 10), "Point A is to the left of 0."], [qn(-(10 * w + 10 - 2 * m) / 10), "Count from 0 to the left."], [qn(-(20 * w + 10 - 2 * m + 10) / 10), "Look between which whole numbers point A lies."]], `Each mark is 0.2, and point A is ${k} ${k === 1 ? "mark" : "marks"} to the left of 0.`, fl([[-k, "A"]], 5));
};
const rC: Gen = (r, l) => {
  const n = pick(r, [4, 4, 5]), a = -re(() => { const a = int(r, 1, 2 * n - 1); return a % n ? a : undefined; }), w = Math.floor(-a / n), mir = -(w * n + n - (-a % n)), s = shuffled(r, re(() => { const o = int(r, -2 * n + 1, 2 * n - 1), x = [a, -a, mir === a ? o : mir, int(r, -2 * n + 1, 2 * n - 1)]; return diff(x) && x.every((i) => i % n) ? x : undefined; })), q = r() < 0.5 ? qr(a, n) : qn(a / n);
  return tq(l, form(r, `Which point is at ${q.t}?`, `Which point on the number line shows ${q.t}?`), `Point ${L4[s.indexOf(a)]}`, s.map((x, i): TCand => [`Point ${L4[i]}`, `That point is at ${qf(x, n).t}.`]).filter((_, i) => s[i] !== a), `Each mark is 1/${n}${q.t.includes("/") ? "" : `, or ${qn(1 / n).t}`}. Go ${-a} ${a === -1 ? "mark" : "marks"} to the left of 0.`, fl(s.map((x, i): IP => [x, L4[i]]), n));
};
const rD: Gen = (r, l) => {
  const n = int(r, 3, 9), t = re(() => { const t = int(r, 2 * n + 1, 9 * n - 1); return t % n ? t : undefined; }), dec = r() < 0.4, k = int(r, 21, 89), q = dec ? qn(-(k % 10 ? k : k + 3) / 10) : qr(-t, n), w = Math.floor(-q.v), P = (a: number, b: number) => `${Z(a)} and ${Z(b)}`;
  return tq(l, form(r, `Between which two integers does ${q.t} lie?`, `You graph ${q.t}. Between which integers do you put the point?`), P(-w - 1, -w), [[P(w, w + 1), `${q.t} is less than 0.`], [P(-w, -w + 1), `${q.t} is less than ${Z(-w)}.`], [P(-w - 2, -w - 1), `${q.t} is greater than ${Z(-w - 1)}.`]], dec ? `It is ${w} wholes and a part to the left of 0.` : `${t}/${n} is ${S([t, n])}, so it is a little past ${Z(-w)} to the left.`);
};
const rE: Gen = (r, l) => {
  const n = int(r, 3, 6), [a, d] = re(() => { const a = int(r, 1, 2 * n - 1) * sg(r), d = int(r, 2, 3 * n) * sg(r), b = a + d; return a * b < 0 && Math.abs(b) < 2 * n && b !== -a && d % n && b !== d ? [a, d] : undefined; }), b = a + d, w = d > 0 ? "right" : "left";
  return rq(l, form(r, `Point A moves ${S([Math.abs(d), n])} units to the ${w}. At which number does it stop?`, `Start at point A and go ${S([Math.abs(d), n])} units to the ${w}. Which number do you reach?`), qf(b, n), [[qf(-b, n), "That is on the other side of 0."], [qf(a - d, n), `That goes to the ${d > 0 ? "left" : "right"}.`], [qf(d, n), "That starts at 0, not at point A."], [qf(b + Math.sign(d), n), "That is one mark too far."]], `Point A is at ${qf(a, n).t}. It is ${S([Math.abs(a), n])} to 0, and ${S([Math.abs(b), n])} more.`, fl([[a, "A"]], n));
};
const rF: Gen = (r, l) => {
  const n = pick(r, [3, 4, 5, 6, 8]), M = n === 8 ? 1 : 2, [a, b] = re(() => { const a = -int(r, 2, M * n), b = int(r, -1, M * n - 1); return (a + b) % 2 === 0 && a + b !== 0 && b && b - a >= 4 && ((a + b) / 2) % n && a + b !== a - b && a + b !== b - a ? [a, b] : undefined; }), m = (a + b) / 2;
  return rq(l, form(r, "Which number lies halfway between points A and B?", "Point C is exactly in the middle between points A and B. Which number does it show?"), qf(m, n), [[qf(-m, n), "That is on the other side of 0."], [qf((b - a) / 2, n), "That is half of the distance, not the place."], [qf(m + 1, n), "That is one mark too near to B."], [qf(m - 1, n), "That is one mark too near to A."]], `A and B are ${b - a} marks apart. Go ${(b - a) / 2} marks from each.`, fl([[a, "A"], [b, "B"]], n, M));
};

// ======================= 2.2.2 compare and order rational numbers =======================
/** a random fraction below 1 in simplest form, as [t, n] */
const frac = (r: Rnd, dens = [3, 4, 5, 6, 8, 10, 12]): [number, number] => re(() => { const n = pick(r, dens), t = int(r, 1, n - 1); return gcd(t, n) === 1 ? [t, n] : undefined; });
const ord = (l: Q[], d = 1) => [...l].sort((x, y) => (x.v - y.v) * d);
const cA: Gen = (r, l) => {
  const w = int(r, 0, 3), [x, y] = re(() => { const [a, b] = frac(r), [c, d] = frac(r), x = qf(-(w * b + a), b), y = qf(-(w * d + c), d); return b !== d && x.v < y.v && y.v - x.v < 0.2 ? [x, y] : undefined; }), g = r() < 0.5 ? `${x.t} < ${y.t}` : `${y.t} > ${x.t}`;
  return tq(l, form(r, `Compare ${x.t} and ${y.t}. Which statement is true?`, `Which is true about ${y.t} and ${x.t}?`), g, shuffled(r, [[`${x.t} > ${y.t}`, "With negative numbers, the one farther from 0 is less."], [`${x.t} = ${y.t}`, "They are not equal: write them with a common denominator."], [`${ab(x).t} < ${y.t}`, "A positive number is greater than a negative one."]] as TCand[]), `${ab(x).t} is greater than ${ab(y).t}, so ${x.t} is farther to the left.`);
};
const cB: Gen = (r, l) => {
  const w = int(r, 0, 4), k = re(() => { const a = int(r, 2, 8), e = int(r, 1, 9), k = [a * 100, a * 100 + int(r, 1, 9) * 10, a * 100 + e, (a - 1) * 100 + int(r, 5, 9) * 10 + int(r, 0, 1) * int(r, 1, 9)]; return diff(k) ? k.map((x) => -(w * 1000 + x)) : undefined; }), great = r() < 0.5, z = shuffled(r, k.map((x) => qn(x / 1000))), s = ord(z, great ? -1 : 1);
  return rq(l, `${form(r, `Which of these numbers is the ${great ? "greatest" : "least"}`, `Find the ${great ? "greatest" : "least"} number`)}: ${list(z)}?`.replace(/^(Find.*)\?$/, "$1."), s[0], [s[3], ...shuffled(r, [s[1], s[2]])].map((x): QC => [x, `${x.t} is ${great ? "less" : "greater"} than ${s[0].t}.`]), `Compare place by place. ${s[0].t} is ${great ? "nearest to" : "farthest from"} 0.`);
};
const cC: Gen = (r, l) => {
  const o = re(() => {
    const [a, b] = frac(r), [c, d] = frac(r, [2, 4, 5, 10]), w = int(r, 0, 1), z = [qf(-(w * b + a), b), qn(-(w * 100 + int(r, 5, 95)) / 100), qf(c, d), qn(int(r, 5, 95) / 100)], s = ord(z);
    if (!s.every((x, i) => i === 0 || x.v - s[i - 1].v > 0.03) || Math.abs(z[0].v - z[1].v) > 0.3 || Math.abs(z[2].v - z[3].v) > 0.3) return undefined;
    const L = [s, [s[1], s[0], s[2], s[3]], [...z].sort((x, y) => Math.abs(x.v) - Math.abs(y.v)), [...s].reverse()].map(list);
    return new Set(L).size === 4 ? [...L, list(shuffled(r, z))] : undefined;
  });
  return tq(l, `${form(r, "Order these numbers", "Write these numbers in order")} from least to greatest: ${o[4]}.`, o[0], [[o[1], "The two negative numbers are in the wrong order."], [o[2], "That looks only at the numbers without their signs."], [o[3], "That is from greatest to least."]], "Write all as decimals first. The negative number farther from 0 comes first.");
};
const h = (x: number) => Math.round(x * 100);
const cD: Gen = (r, l) => {
  const w = int(r, 0, 3), [lo, hi] = re(() => { const [a, b] = frac(r, [2, 3, 4, 5, 8, 10]), [c, d] = frac(r, [2, 3, 4, 5, 8, 10]), x = qf(-(w * b + a), b), y = qf(-(w * d + c), d); return y.v - x.v >= 0.07 && y.v - x.v <= 0.35 && y.v <= -0.15 ? [x, y] : undefined; }), m = h((lo.v + hi.v) / 2), A = qn(m / 100);
  return rq(l, form(r, `Which number is greater than ${lo.t} and less than ${hi.t}?`, `Which number lies between ${lo.t} and ${hi.t} on the number line?`), A, shuffled(r, [[qn((h(lo.v) - 6) / 100), `That is less than ${lo.t}.`], [qn((h(hi.v) + 6) / 100), `That is greater than ${hi.t}.`], [qn(-m / 100), "That is greater than 0."]] as QC[]), `As decimals, the two numbers are about ${qn(h(lo.v) / 100).t} and ${qn(h(hi.v) / 100).t}.`);
};
const cE: Gen = (r, l) => {
  const [p, q] = frac(r, [2, 3, 4, 5, 6]), m = q * int(r, 2, 6), B = (m * p) / q, less = r() < 0.5 || B < 4;
  return nq(l, form(r, `What is the ${less ? "least" : "greatest"} whole number x that makes −x/${m} ${less ? "<" : ">"} −${p}/${q} true?`, `The whole number x is as ${less ? "small" : "great"} as possible, and −x/${m} ${less ? "<" : ">"} −${p}/${q}. What is x?`), less ? B + 1 : B - 1, [[B, `Then the two numbers are equal.`], [less ? B - 1 : B + 1, "With negative numbers the order turns around."], [m - B, `Write −${p}/${q} with the denominator ${m} first.`], [m, `That is the denominator.`]], `−${p}/${q} = −${B}/${m}, so x must be ${less ? "greater" : "less"} than ${B}.`);
};
const cF: Gen = (r, l) => {
  const z = re(() => { const b = int(r, 25, 75), n = () => qn(-(b + int(r, -12, 12)) / 100), f = () => { const [a, d] = frac(r, [3, 4, 5, 6, 8, 9, 10, 12]); return qf(-a, d); }, z = [n(), n(), f(), f()], s = ord(z); return s[3].v - s[0].v < 0.3 && s.every((x, i) => i === 0 || x.v - s[i - 1].v > 0.012) ? z : undefined; }), k = int(r, 1, 2), left = r() < 0.5, s = ord(z, left ? 1 : -1);
  return rq(l, `${form(r, "On a number line, which of these numbers is", "You graph four numbers. Which one is")} ${RANK[k]} from the ${left ? "left" : "right"}: ${list(shuffled(r, z))}?`, s[k], shuffled(r, s.filter((x) => x !== s[k])).map((x): QC => [x, `It is ${RANK[s.indexOf(x)]} from the ${left ? "left" : "right"}.`]), `The order from the ${left ? "left" : "right"} is ${list(s)}.`);
};

// ======================= 2.2.3 compare and order rational numbers: word problems (units) =======================
const DU = () => u("meters", "feet");
const FOUR = (r: Rnd) => shuffled(r, ["Mei", "Tao", "Ana", "Sam", "Lea", "Kai"]).slice(0, 4);
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday"];
const wA: Gen = (r, l) => {
  const nm = FOUR(r), deep = r() < 0.5, b = int(r, u(6, 15), u(14, 45)), z = re(() => { const k = [b * 100 + int(r, 1, 9) * 10, b * 100 + int(r, 1, 99), b * 100 + int(r, 1, 9), (b + sg(r)) * 100 + int(r, 1, 9) * 10]; return diff(k) ? shuffled(r, k).map((x) => qn(-x / 100)) : undefined; }), s = ord(z, deep ? 1 : -1), i = z.indexOf(s[0]);
  return tq(l, `${form(r, "Four divers are below the surface, which is 0.", "The surface of a lake is 0. Four divers are in the lake.")} In ${DU()}: ${nm.map((n, j) => `${n} ${z[j].t}`).join(", ")}. Who is ${deep ? "deepest" : "nearest to the surface"}?`, nm[i], shuffled(r, [0, 1, 2, 3].filter((j) => j !== i)).map((j): TCand => [nm[j], `${nm[j]} is at ${z[j].t}.`]), `${z[i].t} is the ${deep ? "least" : "greatest"} of the four numbers.`);
};
const wB: Gen = (r, l) => {
  const w = int(r, 1, 9), cold = r() < 0.5, z = re(() => { const z = [0, 1, 2, 3].map(() => { const [a, b] = frac(r, [2, 3, 4, 5, 8, 10]); return qf(-(w * b + a), b); }); return diff(z.map((x) => x.v)) ? z : undefined; }), s = ord(z, cold ? 1 : -1), i = z.indexOf(s[0]);
  return tq(l, `${form(r, "These are the lowest temperatures of four nights, in degrees", "A weather station writes the night temperatures in degrees")}: ${DAYS.map((d, j) => `${d} ${z[j].t}`).join(", ")}. Which night was the ${cold ? "coldest" : "warmest"}?`, DAYS[i], shuffled(r, [0, 1, 2, 3].filter((j) => j !== i)).map((j): TCand => [DAYS[j], `${z[j].t} is ${cold ? "greater" : "less"} than ${z[i].t}.`]), `Compare the fractions. ${z[i].t} is the ${cold ? "farthest below" : "nearest to"} 0.`);
};
const wC: Gen = (r, l) => {
  const nm = FOUR(r), z = re(() => { const a = int(r, 1, 6), k = [-a * 10, -int(r, 1, 9), -(a * 10 + int(r, -5, 9)), int(r, 1, 9) * 10]; return diff(k) && k[2] < 0 ? shuffled(r, k) : undefined; }), i = z.indexOf(Math.min(...z)), t = z.map((x) => (x < 0 ? qn(x / 100).t : `+${qn(x / 100).t}`));
  return tq(l, `${form(r, "Four swimmers compare their times with the school record. The differences in seconds are", "Four runners write how many seconds their times differ from the record")}: ${nm.map((n, j) => `${n} ${t[j]}`).join(", ")}. Who was the fastest?`, nm[i], shuffled(r, [0, 1, 2, 3].filter((j) => j !== i)).map((j): TCand => [nm[j], `${t[j]} is a longer time than ${t[i]}.`]), `The fastest time is the least number. ${t[i]} is ${ab(qn(z[i] / 100)).t} seconds less than the record.`);
};
const wD: Gen = (r, l) => {
  const o = re(() => {
    const b = int(r, u(10, 40), u(30, 120)), z = [-(b * 10 + int(r, 1, 9)), -(b * 10 + int(r, 11, 19)), -(b * 10 - int(r, 1, 9)), b * 10 + int(r, -9, 19)].map((x) => qn(x / 10)), m = shuffled(r, z), nm = (l: Q[]) => l.map((x) => L4[m.indexOf(x)]).join(", "), s = ord(m, -1), L = [s, [...s].reverse(), [...m].sort((x, y) => Math.abs(y.v) - Math.abs(x.v)), [s[0], s[3], s[2], s[1]]].map(nm);
    return diff(m.map((x) => Math.abs(x.v))) && new Set(L).size === 4 ? { m, L } : undefined;
  });
  return tq(l, `${form(r, "Four places on a map have these heights", "Sea level is 0. Four towns have these heights")} in ${DU()}: ${o.m.map((x, i) => `${L4[i]} ${x.t}`).join(", ")}. Which order goes from the highest to the lowest?`, o.L[0], [[o.L[1], "That is from the lowest to the highest."], [o.L[2], "That looks only at the numbers without their signs."], [o.L[3], "The places below 0 are in the wrong order."]], "The place above 0 is the highest. Below 0, the place nearest to 0 comes next.");
};
const wE: Gen = (r, l) => {
  const w = int(r, 2, 20), [a, b] = frac(r, [2, 3, 4, 5, 8]), lo = qf(-(w * b + a), b), hi = qn(-w + 1), m = h(lo.v / 2 + hi.v / 2 + int(r, -20, 20) / 100), k = pick(r, ["A medicine", "A frozen soup", "A sample in a laboratory"]);
  return rq(l, form(r, `${k} must be kept warmer than ${lo.t} degrees and colder than ${hi.t} degrees. Which temperature is right?`, `${k} must be kept between ${lo.t} and ${hi.t} degrees. Which temperature is allowed?`), qn(m / 100), shuffled(r, [[qn((h(lo.v) - int(r, 5, 25)) / 100), `That is colder than ${lo.t} degrees.`], [qn((h(hi.v) + int(r, 5, 25)) / 100), `That is warmer than ${hi.t} degrees.`], [qn(-m / 100), "That is above 0 degrees."]] as QC[]), `It is greater than ${lo.t} and less than ${hi.t}.`);
};
const wF: Gen = (r, l) => {
  const w = int(r, 1, 4), big = r() < 0.6, z = re(() => { const f = () => { const [a, b] = frac(r, [2, 4, 5, 8]); return qf(-(w * b + a), b); }, d = () => qn(-(w * 100 + int(r, 10, 95)) / 100), z = [f(), f(), d(), qn((w * 100 + int(r, 10, 95)) / 100)]; return diff(z.map((x) => Math.abs(x.v))) ? shuffled(r, z) : undefined; }), neg = ord(z.filter((x) => x.v < 0), big ? 1 : -1), i = z.indexOf(neg[0]);
  return tq(l, `${form(r, "The price of a share changes on four days, in dollars", "A kiosk writes its gain (+) or loss (−) in hundreds of dollars")}: ${DAYS.map((d, j) => `${d} ${z[j].v > 0 ? "+" : ""}${z[j].t}`).join(", ")}. On which day was the ${big ? "greatest" : "smallest"} loss?`, DAYS[i], shuffled(r, [0, 1, 2, 3].filter((j) => j !== i)).map((j): TCand => [DAYS[j], z[j].v > 0 ? "That is a gain, not a loss." : `A loss of ${ab(z[j]).t} is ${big ? "smaller" : "greater"} than one of ${ab(z[i]).t}.`]), `Only negative numbers are losses. ${z[i].t} is the ${big ? "farthest from" : "nearest to"} 0 of these.`);
};

// ======================= 2.2.4 compare and order rational numbers using number lines =======================
const lA: Gen = (r, l) => {
  const n = int(r, 3, 6), [a, b] = re(() => { const a = -int(r, 2, 2 * n - 1), b = -int(r, 1, 2 * n - 2); return b - a >= 2 && a % n ? [a, b] : undefined; }), sw = r() < 0.5, x = qf(a, n), y = qf(b, n);
  return tq(l, form(r, "Which comparison do the points A and B show?", "Read points A and B. Which comparison of their numbers is true?"), `${x.t} < ${y.t}`, shuffled(r, [[`${y.t} < ${x.t}`, "The number farther to the left is less."], [`${ab(y).t} < ${ab(x).t}`, "Both points are to the left of 0."], [`${ab(x).t} < ${y.t}`, "Both points are to the left of 0."]] as TCand[]), `Each mark is 1/${n}. ${x.t} is to the left of ${y.t}.`, fl([[a, sw ? "B" : "A"], [b, sw ? "A" : "B"]], n));
};
const lB: Gen = (r, l) => {
  const n = int(r, 3, 6), a = -int(r, 2, 2 * n - 3), left = r() < 0.6, d = left ? -1 : 1, k = (i: number) => qf(a + i, n);
  return rq(l, form(r, `Which of these numbers is to the ${left ? "left" : "right"} of point A?`, `Which number is ${left ? "less" : "greater"} than the number at point A?`), k(d * int(r, 1, 2)), (left ? [k(1), qf(-a, n), k(2), k(3)] : [k(-1), k(-2), k(-3), k(-4)]).filter((x) => x.v !== 0).map((x): QC => [x, `That is to the ${left ? "right" : "left"} of point A.`]), `Point A is at ${k(0).t}. Farther to the ${left ? "left" : "right"} is ${left ? "less" : "greater"}.`, fl([[a, "A"]], n));
};
const lC: Gen = (r, l) => {
  const n = int(r, 3, 6), [a, b, c] = re(() => { const a = -int(r, 4, 2 * n - 1), b = -int(r, 1, 6), c = int(r, 2, 2 * n - 1); return -a > c && c > -b && b - a >= 2 && a % n && c % n ? [a, b, c] : undefined; }), f = (...x: number[]) => list(x.map((i) => qf(i, n)));
  return tq(l, form(r, "Which list has the numbers of the points from greatest to least?", "Read the three points. Which list starts with the greatest number and ends with the least?"), f(c, b, a), [[f(c, a, b), "The two negative numbers are in the wrong order."], [f(a, c, b), "That looks only at the distance from 0."], [f(a, b, c), "That is from least to greatest."]], `Each mark is 1/${n}. Read the points from right to left.`, fl(shuffled(r, [a, b, c]).map((x, i): IP => [x, L4[i]]), n));
};
const lD: Gen = (r, l) => {
  const s = re(() => { const s = [0, 1, 2, 3].map(() => int(r, -9, 9)).sort((x, y) => x - y); return s.every((x, i) => x % 5 && (i === 0 || x - s[i - 1] >= 2)) && s[0] < 0 && s[1] < 0 ? s : undefined; }), k = int(r, 0, 2), lo = qn((2 * s[k] - 1) / 10), hi = qn((2 * s[k + 1] + 1) / 10), g = [k, k + 1], G = PAIRS.find((p) => p[0] === g[0] && p[1] === g[1])!;
  return tq(l, form(r, `Which points show numbers greater than ${lo.t} and less than ${hi.t}?`, `Which two points lie between ${lo.t} and ${hi.t}?`), pr(G), shuffled(r, PAIRS.filter((p) => p !== G)).map((p): TCand => { const o = p.find((i) => !g.includes(i))!; return [pr(p), `Point ${L4[o]} is at ${qn((2 * s[o]) / 10).t}.`]; }), `Each mark is 0.2. They are at ${qn((2 * s[k]) / 10).t} and ${qn((2 * s[k + 1]) / 10).t}.`, fl(s.map((x, i): IP => [x, L4[i]]), 5));
};
const lE: Gen = (r, l) => {
  const n = pick(r, [3, 4, 5, 6]), [a, b] = re(() => { const a = -int(r, 4, 2 * n - 1), b = a + int(r, 2, 3); return b <= -1 && a % n ? [a, b] : undefined; }), m = h((a + b) / 2 / n + int(r, -3, 3) / 100);
  return rq(l, form(r, "Which of these numbers lies between points A and B?", "Point C lies between points A and B. Which number can it show?"), qn(m / 100), shuffled(r, [[qn((h(a / n) - int(r, 4, 12)) / 100), "That is to the left of point A."], [qn((h(b / n) + int(r, 4, 9)) / 100), "That is to the right of point B."], [qn(-m / 100), "That is to the right of 0."]] as QC[]), `A is at ${qf(a, n).t}, or about ${qn(h(a / n) / 100).t}, and B at ${qf(b, n).t}, or about ${qn(h(b / n) / 100).t}.`, fl([[a, "A"], [b, "B"]], n));
};
const lF: Gen = (r, l) => {
  const n = int(r, 3, 6), s = re(() => { const s = [-int(r, 1, 2 * n), -int(r, 1, 2 * n), int(r, 1, 2 * n), int(r, 1, 2 * n)]; return diff(s.map(Math.abs)) && s.every((x, i) => s.every((y, j) => i === j || Math.abs(x - y) >= 2)) ? shuffled(r, s) : undefined; }), great = r() < 0.5, v = great ? Math.min(...s) : Math.max(...s);
  return tq(l, form(r, `Think of the opposites of the four numbers. Which point has the ${great ? "greatest" : "least"} opposite?`, `Each point is moved to its opposite. Which point is then farthest to the ${great ? "right" : "left"}?`), `Point ${L4[s.indexOf(v)]}`, shuffled(r, s.filter((x) => x !== v)).map((x): TCand => [`Point ${L4[s.indexOf(x)]}`, `Its opposite is ${qf(-x, n).t}.`]), `Opposites turn the order around: the ${great ? "least" : "greatest"} number, ${qf(v, n).t}, has the ${great ? "greatest" : "least"} opposite.`, fl(s.map((x, i): IP => [x, L4[i]]), n));
};

// ======================= 2.2.5 classify rational numbers using a diagram =======================
type Ring = 0 | 1 | 2;
const NM: [string, string, string] = ["Rational numbers", "Integers", "Whole numbers"], RING = ["a rational number, but not an integer", "an integer, but not a whole number", "a whole number"];
const dia = (items: [string, Ring][], names: [string, string, string] = NM): Partial<Question> => ({ pic: { kind: "nest", names, items } });
/** a number of a box: `plain` or as a fraction that must be divided first */
const inRing = (r: Rnd, k: Ring, hid = r() < 0.5): Q => {
  const n = int(r, 2, 6), w = int(r, 1, 6);
  if (k === 0) { if (!hid) return qn((int(r, 0, 9) * 10 + int(r, 1, 9)) * sg(r, 0.6) / 10); const t = re(() => { const t = int(r, 1, 19); return gcd(t, n) === 1 ? t : undefined; }); return qr(t * sg(r, 0.6), n); }
  return hid ? qr((k === 1 ? -1 : 1) * w * n, n) : qn(k === 1 ? -int(r, 1, 49) : int(r, 0, 49));
};
const ringWhy = (q: Q, k: Ring) => `${q.t}${q.t.includes("/") && k ? ` = ${Z(q.v)}` : ""} is ${RING[k]}.`;
const nA: Gen = (r, l) => {
  const k = pick(r, [0, 1, 2] as Ring[]), q = inRing(r, k), P = shuffled(r, [0, 1, 2] as Ring[]), o = [...[0, 1, 2].map((i) => `Part ${L4[P.indexOf(i as Ring)]}`), "In no part"], T = ["Only numbers that are not integers stand there.", "Only negative integers stand there.", "Only 0 and the counting numbers stand there.", "Every fraction and decimal, also a negative one, is a rational number."];
  return tq(l, form(r, `In which part of the diagram does ${q.t} belong?`, `Where do you write ${q.t} in the diagram?`), o[k], shuffled(r, [0, 1, 2, 3].filter((i) => i !== k)).map((i): TCand => [o[i], T[i]]), ringWhy(q, k), dia(P.map((x, i): [string, Ring] => [L4[i], x])));
};
const nB: Gen = (r, l) => {
  const k = pick(r, [0, 1, 2] as Ring[]), q = inRing(r, k), o = ["Only rational number", "Integer and rational number", "All three names", "Only integer"], T = [k ? "It has no fraction part when you divide, so it is an integer, too." : "", k ? "It is 0 or greater, so it is also a whole number." : "It is not an integer: a fraction part is left.", k ? "Whole numbers are never negative." : "It is not an integer: a fraction part is left.", k ? "Every integer is also a rational number." : "It is not an integer: a fraction part is left."];
  return tq(l, form(r, `Whole number, integer, rational number: which of these names fit ${q.t}?`, `Which of the names whole number, integer and rational number belong to ${q.t}?`), o[k], shuffled(r, [0, 1, 2, 3].filter((i) => i !== k)).map((i): TCand => [o[i], T[i]]), ringWhy(q, k));
};
const nC: Gen = (r, l) => {
  const k = pick(r, [0, 1, 2] as Ring[]), a = int(r, 1, 9), n1 = -(2 * int(r, 1, 9) + 1), n2 = -2 * int(r, 1, 9), w = 2 * int(r, 1, 9) + 1, names = NM.map((x, i) => (i === k ? "?" : x)) as [string, string, string];
  return tq(l, form(r, "Which name is missing in the diagram?", "Which name belongs in the red box?"), NM[k], shuffled(r, [["Negative numbers", k === 2 ? `0 and ${w} are not negative.` : `${w} is also in this box, and it is not negative.`], ["Positive numbers", k === 2 ? "0 is not positive." : `${Z(n1)} is in this box, and it is not positive.`], ["Even numbers", `${w} is in this box, and it is not even.`]] as TCand[]), ["Fractions, decimals and integers all fit in this box.", "0, the counting numbers and their opposites fit in this box.", "Only 0 and the counting numbers stand in this box."][k], dia([[qn(-(a * 10 + int(r, 1, 9)) / 10).t, 0], [qr(1, int(r, 2, 9)).t, 0], [Z(n1), 1], [Z(n2), 1], ["0", 2], [`${w}`, 2]], names));
};
const nT: Gen = (r, l) => tq(l, form(r, "Which statement about the kinds of numbers is true?", "Think of the three boxes, one inside the other. Which statement is true?"), pick(r, ["Every integer is a rational number", "Every whole number is an integer", "Every whole number is a rational number", "Some rational numbers are not integers"]), shuffled(r, [["Every rational number is an integer", "1/2 is a rational number, but not an integer."], ["Every integer is a whole number", "−4 is an integer, but not a whole number."], ["No whole number is an integer", "5 is a whole number and an integer."], ["No integer is a rational number", "5 = 5/1, so it is also a rational number."]] as TCand[]), "The box of the whole numbers is inside the integers, and the integers are inside the rational numbers.");
const nD: Gen = (r, l) => {
  const k = pick(r, [0, 1, 2] as Ring[]), n = int(r, 3, 9), w = int(r, 2, 6), t = re(() => { const t = int(r, 4, 40); return t % n && gcd(t, n) === 1 ? t : undefined; }), I1 = qr(-w * n, n), W1 = qr(w * n, n), R1 = qr(-t, n), R2 = qr(t + n, n), good = [r() < 0.5 ? R1 : R2, I1, W1][k], rg = (q: Q): Ring => (q === I1 ? 1 : q === W1 ? 2 : 0);
  return rq(l, form(r, "Which number can stand at the question mark?", "Which number fits in the place of the red question mark?"), good, shuffled(r, [I1, W1, R1, R2, qr(-(w + 1) * (n - 1), n - 1), qr((w + 1) * (n - 1), n - 1)].map((q): [Q, Ring] => [q, q.v % 1 ? 0 : q.v < 0 ? 1 : 2]).filter(([q, i]) => q !== good && i !== k)).map(([q, i]): QC => [q, ringWhy(q, i)]), ringWhy(good, rg(good)), dia([["?", k]]));
};
const nE: Gen = (r, l) => {
  const [it, bad] = re(() => {
    const it = ([0, 0, 1, 1, 2, 2] as Ring[]).map((k, i): [Q, Ring] => [inRing(r, k, i % 2 === 1), k]), j = int(r, 0, 5), to = it[j][1], from = pick(r, ([0, 1, 2] as Ring[]).filter((k) => k !== to)), q = inRing(r, from, true); it[j] = [q, to];
    return diff(it.map(([x]) => x.v)) && it.every(([x]) => x.t.length < 6) ? [it, j] as const : undefined;
  }), ring = (q: Q): Ring => (q.v % 1 ? 0 : q.v < 0 ? 1 : 2), g = it[bad][0];
  return rq(l, form(r, "One number is in the wrong part of the diagram. Which one?", "Which number must move to another part of the diagram?"), g, shuffled(r, it.filter((_, i) => i !== bad)).map(([q]): QC => [q, `It is in the right part: ${ringWhy(q, ring(q))}`]), ringWhy(g, ring(g)), dia(it.map(([q, k]): [string, Ring] => [q.t, k])));
};
const nF: Gen = (r, l) => {
  const z = re(() => { const n0 = int(r, 1, 3), l = [...Array.from({ length: n0 }, () => inRing(r, 0)), inRing(r, 1, true), inRing(r, 2, true), ...Array.from({ length: 5 - n0 }, () => inRing(r, pick(r, [1, 2] as Ring[]), false))]; return diff(l.map((x) => x.v)) ? shuffled(r, l) : undefined; }), whole = r() < 0.4, ok = (q: Q) => q.v % 1 === 0 && (!whole || q.v >= 0), n = z.filter(ok).length, name = whole ? "whole numbers" : "integers";
  return nq(l, form(r, `How many of these numbers are ${name}: ${list(z)}?`, `Count the ${name} among these numbers: ${list(z)}. How many are there?`), n, ([[z.filter((q) => ok(q) && !q.t.includes("/")).length, "Divide the fractions, too: some of them are integers."], [z.filter((q) => (whole ? q.v % 1 === 0 : q.v % 1 === 0 && q.v >= 0)).length, whole ? "Negative integers are not whole numbers." : "Negative numbers can be integers, too."], [7, "A number with a fraction part left is not an integer."]] as Cand[]), `They are ${list(z.filter(ok))}.`);
};

// ======================= 2.3.1 understanding absolute value =======================
const aA: Gen = (r, l) => {
  const st = pick(r, [2, 3, 4, 5, 10, 15, 25]), i = int(r, 2, 6) * sg(r, 0.85), v = i * st, m = Math.abs(v), up = r() < 0.4 && Math.abs(i) < 6;
  return rq(l, form(r, "What is the absolute value of the number at point A?", "Read point A. What is the absolute value of its number?"), qn(m), [[qn(-m), "An absolute value is a distance, so it is never negative."], [qn(Math.abs(i)), `Each mark is ${st}, not 1.`], [qn(m + st), "That is one mark too far."], [qn(0), "Only 0 has the absolute value 0."]], `Point A is at ${Z(v)}, and that is ${un(m)} from 0.`, nl([[v, "A"]], st, up ? 5 : 6, up));
};
const aB: Gen = (r, l) => {
  const n = int(r, 6, 80), z = `−${n}`;
  return tq(l, form(r, `What does |${z}| tell you?`, `Which distance on the number line is |${z}|?`), `How far ${z} is from 0`, shuffled(r, [[`How far ${z} is from ${n}`, `That distance is ${2 * n}.`], [`How far ${z} is from 1`, `That distance is ${n + 1}.`], [`How far ${z} is from −1`, `That distance is ${n - 1}.`]] as TCand[]), `The absolute value is the distance to 0: ${n}.`);
};
const pos = (r: Rnd): Q => pick(r, [() => qn(int(r, 6, 60)), () => qn((int(r, 1, 9) * 10 + int(r, 1, 9)) / 10), () => { const [a, b] = frac(r); return qf(int(r, 0, 4) * b + a, b); }])();
const aC: Gen = (r, l) => {
  const q = pos(r), z = opp(q);
  return tq(l, form(r, `The absolute value of a number is ${q.t}. Which number can it be?`, `|x| = ${q.t}. Which values can x have?`), `${q.t} or ${z.t}`, shuffled(r, [[`Only ${q.t}`, `${z.t} has the same distance from 0.`], [`Only ${z.t}`, `${q.t} has the same distance from 0.`], [`0 or ${q.t}`, "The absolute value of 0 is 0."]] as TCand[]), `Both numbers are ${q.t} from 0, one on each side.`);
};
const aD: Gen = (r, l) => {
  const n = int(r, 3, 6), s = re(() => { const s = [-int(r, 1, 2 * n), -int(r, 1, 2 * n), int(r, 1, 2 * n), int(r, 1, 2 * n)]; return diff(s.map(Math.abs)) && s.every((x, i) => s.every((y, j) => i === j || Math.abs(x - y) >= 2)) ? shuffled(r, s) : undefined; }), great = r() < 0.6, v = [...s].sort((x, y) => (Math.abs(x) - Math.abs(y)) * (great ? -1 : 1))[0];
  return tq(l, form(r, `Which point shows the number with the ${great ? "greatest" : "least"} absolute value?`, `Compare the absolute values of the four numbers. Which point has the ${great ? "greatest" : "least"} one?`), `Point ${L4[s.indexOf(v)]}`, shuffled(r, s.filter((x) => x !== v)).map((x): TCand => [`Point ${L4[s.indexOf(x)]}`, `Its absolute value is ${ab(qf(x, n)).t}.`]), `It is at ${qf(v, n).t}, ${great ? "farthest from" : "nearest to"} 0: its absolute value is ${ab(qf(v, n)).t}.`, fl(s.map((x, i): IP => [x, L4[i]]), n));
};
const aE: Gen = (r, l) => {
  const st = pick(r, [1, 2, 3, 5, 10]), [a, b] = re(() => { const a = int(r, 3, 6), b = int(r, 1, 5); return a > b ? [a, b] : undefined; }), d = sg(r, 0.75), A = d * a * st, B = -d * b * st, up = r() < 0.4 && a < 6;
  return nq(l, form(r, "How much greater is the absolute value of A than the absolute value of B?", "Find the absolute values of the numbers at A and B. What is their difference?"), (a - b) * st, [[(a + b) * st, "That is the distance between the two points."], [a * st, "That is only the absolute value of A."], [b * st, "That is only the absolute value of B."], [(a - b) * st + st, "That is one mark too much."]], `A is at ${Z(A)} and B at ${Z(B)}. Their distances from 0 are ${a * st} and ${b * st}.`, 1, nl([[A, "A"], [B, "B"]], st, up ? 5 : 6, up));
};
const aF: Gen = (r, l) => {
  const n = int(r, 12, 70), m = n - int(r, 3, 9);
  return tq(l, form(r, "Which statement about absolute values is always true?", "Which of these is true for absolute values?"), pick(r, ["Opposite numbers have the same one", "It is never less than 0", "Only 0 has the absolute value 0", `−${n} and ${n} have the same one`]), shuffled(r, [["A greater number has a greater one", `−${m} is greater than −${n}, but ${m} is less than ${n}.`], ["It is the opposite of the number", `The absolute value of ${n} is ${n}, not −${n}.`], ["It is always greater than 0", "The absolute value of 0 is 0."], [`−${m} has a greater one than −${n}`, `${m} is less than ${n}.`]] as TCand[]), "It is the distance from 0, on both sides.");
};

// ======================= 2.3.2 absolute value =======================
const bA: Gen = (r, l) => {
  const w = int(r, 1, 9), dec = r() < 0.5, [t, n] = dec ? [re(() => { const t = int(r, 1, 99); return t !== 50 ? t : undefined; }), 100] : frac(r, [3, 4, 5, 6, 8]), mk = (k: number) => (dec ? qn(k / 100) : qf(k, n)), q = mk(-(w * n + t));
  return rq(l, form(r, `What is |${q.t}|?`, `Find the absolute value of ${q.t}.`), opp(q), [[q, "A distance is never negative."], [mk(n - t), `That is the distance to ${Z(-w - 1)}, not to 0.`], [mk(t), `That is the distance to ${Z(-w)}, not to 0.`], [qn(w), "The part after the whole number counts, too."]], `${q.t} is ${opp(q).t} units from 0.`);
};
const bB: Gen = (r, l) => {
  const n = int(r, 12, 95), k = int(r, 0, 2), e = [`−|−${n}|`, `−|${n}|`, `|−(−${n})|`][k], v = k === 2 ? n : -n;
  return rq(l, form(r, `What is the value of ${e}?`, `Work out ${e}. Which number is it?`), qn(v), [[qn(-v), k === 2 ? "An absolute value is never negative." : "The minus sign before the bars takes the opposite at the end."], [qn(0), "Only |0| is 0."], [qn(2 * v), "The minus signs do not double the number."]], k === 2 ? `−(−${n}) = ${n}, and it is ${n} from 0.` : `|${k ? "" : "−"}${n}| = ${n}, and the minus sign in front makes it −${n}.`);
};
const bC: Gen = (r, l) => {
  const [a, b] = re(() => { const a = int(r, 14, 80), b = int(r, 6, 60); return a - b >= 4 && a !== 2 * b ? [a, b] : undefined; }), plus = r() < 0.4, sb = r() < 0.7, B = sb ? `|−${b}|` : `|${b}|`, v = plus ? a + b : a - b;
  return rq(l, form(r, `What is |−${a}| ${plus ? "+" : "−"} ${B}?`, `Find the value: |−${a}| ${plus ? "+" : "−"} ${B}.`), qn(v), [[qn(-v), "Each absolute value is positive."], [qn(plus ? a - b : a + b), plus ? `Add ${b}, do not take it away.` : `Take ${b} away, do not add it.`], [qn(plus ? b - a : -a - b), `|−${a}| is ${a}, not −${a}.`]], `${a} ${plus ? "+" : "−"} ${b} = ${v}.`);
};
const bD: Gen = (r, l) => {
  const [k, a, b] = re(() => { const k = int(r, 3, 9), a = int(r, 4, 12), b = int(r, 3, 30); return k * a - b > 0 && k * a !== 2 * b ? [k, a, b] : undefined; }), plus = r() < 0.5, v = plus ? k * a + b : k * a - b;
  return rq(l, form(r, `What is ${k} ${X} |−${a}| ${plus ? "+" : "−"} |−${b}|?`, `Work out ${k} ${X} |−${a}| ${plus ? "+" : "−"} |−${b}|.`), qn(v), shuffled(r, [[qn(plus ? k * a - b : k * a + b), `|−${b}| is ${b}, not −${b}.`], [qn(plus ? b - k * a : -k * a - b), `|−${a}| is ${a}, not −${a}.`], [qn(k * (plus ? a + b : a - b)), `Only |−${a}| is multiplied by ${k}.`], [qn(-v), "The absolute values are positive."]] as QC[]), `${k} ${X} ${a} = ${k * a}. Then ${k * a} ${plus ? "+" : "−"} ${b} = ${v}.`);
};
const bE: Gen = (r, l) => {
  const [a, b] = re(() => { const a = int(r, 31, 98), b = int(r, 105, 890); return a % 10 && b % 10 && a * 10 - b > 40 && a * 10 !== 2 * b ? [a * 10, b] : undefined; }), plus = r() < 0.4, sb = r() < 0.6, q = (x: number) => qn(x / 100), v = plus ? a + b : a - b;
  return rq(l, form(r, `What is |−${q(a).t}| ${plus ? "+" : "−"} |${sb ? "−" : ""}${q(b).t}|?`, `Find the value of |−${q(a).t}| ${plus ? "+" : "−"} |${sb ? "−" : ""}${q(b).t}|.`), q(v), shuffled(r, [[q(plus ? a - b : a + b), `${plus ? "Add" : "Subtract"} the two absolute values.`], [q(-v), "Each absolute value is positive."], [q(plus ? b - a : -a - b), `|−${q(a).t}| is ${q(a).t}, not −${q(a).t}.`], [q(v + 100), "That is 1 too much: check the ones."]] as QC[]), `${q(a).t} ${plus ? "+" : "−"} ${q(b).t} = ${q(v).t}.`);
};
const bF: Gen = (r, l) => {
  const n = int(r, 5, 40), c = re(() => { const c = int(r, 3, 38); return c !== n ? c : undefined; }), plus = r() < 0.5 || n < c, d = plus ? n + c : n - c, o = plus ? d + c : Math.abs(d - c) || d + 1, f = (x: number) => `${x} or −${x}`;
  return tq(l, form(r, `|x| ${plus ? "+" : "−"} ${c} = ${d}. Which values can x have?`, `Which numbers make |x| ${plus ? "+" : "−"} ${c} = ${d} true?`), f(n), shuffled(r, [[`Only ${n}`, `−${n} has the same absolute value.`], [f(o), `Use the opposite operation: ${plus ? "subtract" : "add"} ${c}.`], [f(d), `First ${plus ? "subtract" : "add"} ${c}.`], [`Only −${n}`, `${n} has the same absolute value.`]] as TCand[]), `|x| = ${n}, so x is ${n} units from 0.`);
};

// ======================= 2.3.3 absolute value and integers: word problems (units) =======================
const sA: Gen = (r, l) => {
  const v = int(r, u(35, 120), u(290, 950)), w = DU();
  return nq(l, form(r, `The surface of the sea is 0. A submarine is at −${v} ${w}. How many ${w} must it rise to reach the surface?`, `A mine begins at 0 and ends at −${v} ${w}. How many ${w} long is the way up from its end to the top?`), v, [[2 * v, "That goes past 0 to the opposite number."], [v + 10, "That is 10 too far."], [v - 10, "That is 10 too little."], [v + 100, "That is 100 too far."]], `|−${v}| = ${v}.`, 10);
};
const sB: Gen = (r, l) => {
  const nm = FOUR(r), z = re(() => { const z = [int(r, 60, 95), -int(r, 20, 59), -int(r, 20, 59), -int(r, 20, 59)]; return diff(z) ? shuffled(r, z) : undefined; }), i = z.indexOf(Math.min(...z)), $ = (x: number) => `${x < 0 ? "−" : ""}$${Math.abs(x)}`;
  return tq(l, `${form(r, "The accounts of four people show", "Below 0, an account shows a debt. Four accounts show")} ${nm.map((n, j) => `${n} ${$(z[j])}`).join(", ")}. Who has the largest debt?`, nm[i], shuffled(r, [0, 1, 2, 3].filter((j) => j !== i)).map((j): TCand => [nm[j], z[j] > 0 ? `${nm[j]} has money and no debt.` : `A debt of $${-z[j]} is smaller.`]), `Only negative numbers are debts, and the greatest absolute value of them is ${-z[i]}.`);
};
const sC: Gen = (r, l) => {
  const w = DU(), [a, b] = re(() => { const a = int(r, u(12, 40), u(60, 190)), b = int(r, u(8, 25), u(45, 150)); return a !== b ? [a, b] : undefined; });
  return nq(l, form(r, `A bird flies at ${b} ${w}, and a fish swims straight below it at −${a} ${w}. How many ${w} apart are they?`, `A crane lifts a box from −${a} ${w} to ${b} ${w}. How many ${w} does the box go up?`), a + b, [[Math.abs(a - b), "0 lies between them, so add the two distances."], [a, "That is only the part below 0."], [b, "That is only the part above 0."], [a + 2 * b, "The part above 0 counts once."]], `|−${a}| + |${b}| = ${a} + ${b} = ${a + b}.`);
};
const sD: Gen = (r, l) => {
  const w = DU(), [a, b] = re(() => { const a = int(r, u(30, 90), u(95, 290)), b = int(r, u(8, 25), u(70, 200)); return a - b >= 9 && a !== 2 * b ? [a, b] : undefined; });
  return nq(l, form(r, `A diver is at −${b} ${w}, and a wreck lies at −${a} ${w}. How many ${w} deeper is the wreck?`, `A cave has two rooms, at −${b} ${w} and at −${a} ${w}. How many ${w} is it from the upper room down to the lower one?`), a - b, [[a + b, "Both are on the same side of 0, so do not add."], [a, "That is counted from the surface."], [b, "That is only the way to the upper place."], [a - b + 10, "That is 10 too much."], [a - b - 10, "That is 10 too little."], [a - b - 20, "That is 20 too little."]], `|−${a}| − |−${b}| = ${a} − ${b} = ${a - b}.`);
};
const sE: Gen = (r, l) => {
  const w = DU(), z = re(() => { const z = [-int(r, u(8, 21), u(29, 80)), int(r, u(5, 15), u(29, 80)), -int(r, u(5, 15), u(29, 80))]; return diff(z.map(Math.abs)) && Math.abs(z[0] + z[1] + z[2]) > 2 ? z : undefined; }), t = -z[0] + z[1] - z[2], s = Math.abs(z[0] + z[1] + z[2]), sh = z.map((x) => (x < 0 ? Z(x) : `+${x}`));
  return nq(l, form(r, `A robot drives on a straight track: ${andList(sh)} ${w}. How many ${w} does it drive in all?`, `A drone changes its height three times: ${andList(sh)} ${w}. How many ${w} does it move in all, up and down together?`), t, [[s, "That is only the distance from the start at the end."], [t + 2 * z[2], "The last part counts as a distance, too."], [-z[0] - z[2], "The part in the other direction counts, too."], [t - z[1] * 2, "Every part counts as a distance."], [t + 10, "That is 10 too much. Add the ones first."], [t + 20, "That is 20 too much. Add the ones first."], [t + 1, "That is 1 too much."]], `Add the absolute values: ${z.map(Math.abs).join(" + ")} = ${t}.`);
};
const sF: Gen = (r, l) => {
  const z = re(() => { const z = [int(r, 4, 28), int(r, 2, 28), -int(r, 2, 28), -int(r, 4, 28)]; return diff(z.map(Math.abs)) ? shuffled(r, z) : undefined; }), worst = r() < 0.5, s = [...z].sort((x, y) => (Math.abs(x) - Math.abs(y)) * (worst ? -1 : 1)), v = s[0], w = u("grams", "ounces"), p = (x: number) => (x < 0 ? Z(x) : `+${x}`);
  return tq(l, form(r, `A machine fills sacks. Compared with the right weight, four sacks have ${andList(z.map(p))} ${w}. Which one is ${worst ? "farthest from" : "nearest to"} the right weight?`, `Four sacks of rice are weighed. The differences from the right weight are ${andList(z.map(p))} ${w}. Which sack is the ${worst ? "worst" : "best"}?`), `The sack with ${p(v)}`, shuffled(r, s.slice(1)).map((x): TCand => [`The sack with ${p(x)}`, `Its weight is ${Math.abs(x)} away from the right one.`]), `|${Z(v)}| = ${Math.abs(v)} is the ${worst ? "greatest" : "least"} of the four absolute values.`);
};

// ======================= 2.3.4 inequalities with absolute values =======================
const iA: Gen = (r, l) => {
  const [a, b] = re(() => { const a = int(r, 13, 90), b = int(r, 5, 85); return a - b >= 3 ? [a, b] : undefined; }), neg = r() < 0.6, B = neg ? `−${b}` : `${b}`;
  return tq(l, form(r, "Which comparison with absolute values is true?", `Compare −${a} and ${B}, and their absolute values. Which is true?`), r() < 0.5 ? `|−${a}| > |${B}|` : `|${B}| < |−${a}|`, shuffled(r, [[`|−${a}| < |${B}|`, `|−${a}| is ${a}, and |${B}| is ${b}.`], [`−${a} > ${B}`, `Without the bars, −${a} is farther to the left.`], [`|${B}| < −${a}`, "An absolute value is never less than a negative number."]] as TCand[]), `−${a} is ${a} from 0, and ${B} is only ${b} from 0.`);
};
const iB: Gen = (r, l) => {
  const n = int(r, 6, 40), less = r() < 0.5, neg = r() < 0.75 ? -1 : 1, i = int(r, 1, 5), g = neg * (less ? n - i : n + i);
  return rq(l, form(r, `Which number makes |x| ${less ? "<" : ">"} ${n} true?`, `|x| ${less ? "<" : ">"} ${n}. Which of these numbers can x be?`), qn(g), shuffled(r, (less ? [n + 1, -(n + 1), n + 3, -(n + 4), -n] : [n - 1, -(n - 1), n - 3, -(n - 4), -n])).map((x): QC => [qn(x), `Its absolute value is ${Math.abs(x)}, and that is ${Math.abs(x) === n ? "equal to" : less ? "greater than" : "less than"} ${n}.`]), `|${Z(g)}| is ${Math.abs(g)}.`);
};
const iC: Gen = (r, l) => {
  const o = re(() => {
    const z: [string, number, number][] = [((a) => [`|−${a}|`, a, -a])(int(r, 2, 40)), ((a) => [`−${a}`, -a, -a])(int(r, 2, 40)), ((a) => [`−|${a}|`, -a, a])(int(r, 2, 40)), ((a) => [`${a}`, a, a])(int(r, 2, 40))] as [string, number, number][], by = (f: (x: [string, number, number]) => number) => [...z].sort((x, y) => f(x) - f(y)).map((x) => x[0]).join(", "), L = [by((x) => x[1]), by((x) => x[2]), by((x) => Math.abs(x[1])), by((x) => -x[1])];
    return diff(z.map((x) => Math.abs(x[1]))) && new Set(L).size === 4 ? [...L, shuffled(r, z).map((x) => x[0]).join(", ")] : undefined;
  });
  return tq(l, `${form(r, "Order from least to greatest", "Which order goes from least to greatest")}: ${o[4]}${o[4] && ""}?`.replace(/^(Order.*)\?$/, "$1."), o[0], [[o[1], "The bars were left out."], [o[2], "The minus signs without bars around them still count."], [o[3], "That is from greatest to least."]], "Work out the bars first. A minus sign before the bars makes the value negative.");
};
const iD: Gen = (r, l) => {
  const q = r() < 0.6 ? qn(int(r, 6, 60)) : qn((int(r, 1, 9) * 10 + int(r, 1, 9)) / 10), less = r() < 0.5, [s, o] = less ? ["<", ">"] : [">", "<"], w = less ? "less" : "more";
  return tq(l, form(r, `Which inequality says that x is ${w} than ${q.t} units from 0?`, `A temperature x is ${w} than ${q.t} degrees away from 0. Which inequality says this?`), `|x| ${s} ${q.t}`, shuffled(r, [[`|x| ${o} ${q.t}`, `That says ${less ? "more" : "less"} than ${q.t} from 0.`], [`x ${s} ${q.t}`, less ? `Then x could also be far to the left of −${q.t}.` : `Numbers to the left of −${q.t} are missing.`], [`|x| ${s} −${q.t}`, "A distance is compared with a positive number."]] as TCand[]), "The distance of x from 0 is |x|.");
};
const iE: Gen = (r, l) => {
  const n = int(r, 6, 45);
  return nq(l, form(r, `How many integers x make |x| < ${n} true?`, `Count all integers with an absolute value less than ${n}. How many are there?`), 2 * n - 1, [[2 * n - 2, "Count 0, too."], [n - 1, "Count the negative integers and 0, too."], [n, "Count the negative integers, too."], [2 * n + 1, `${n} and −${n} do not fit: their absolute value is equal to ${n}.`]], `From −${n - 1} to ${n - 1}: ${n - 1} negative integers, 0, and ${n - 1} positive ones.`);
};
const iF: Gen = (r, l) => {
  const a = int(r, 3, 40), f = (...x: number[]) => list(x.map(qn));
  return tq(l, form(r, `Which integers x make ${a} < |x| < ${a + 3} true?`, `The absolute value of an integer is greater than ${a} and less than ${a + 3}. Which integers fit?`), f(-a - 2, -a - 1, a + 1, a + 2), shuffled(r, [[f(a + 1, a + 2), "Negative integers can have these absolute values, too."], [f(-a - 2, -a - 1), "Positive integers can have these absolute values, too."], [f(-a - 3, -a, a, a + 3), `${a} and ${a + 3} themselves do not fit.`]] as TCand[]), `|x| is ${a + 1} or ${a + 2}, and x can be on both sides of 0.`);
};

// ---- the coordinate plane ----
type Pt = [number, number];
type P2 = [Q, Q];
type PC = [P2, string];
const pt = ([x, y]: P2) => `(${x.t},${NB}${y.t})`;
const pn = (x: number, y: number): P2 => [qn(x), qn(y)];
const pz = (x: number, y: number) => pt(pn(x, y));
/** an ordered pair as the answer */
const pq = (l: Level, q: string, a: P2, c: PC[], why: string, ex: Partial<Question> = {}) => {
  const seen = [a], out: TCand[] = [];
  for (const [p, t] of c) if (!seen.some((s) => eq(s[0].v, p[0].v) && eq(s[1].v, p[1].v))) { seen.push(p); out.push([pt(p), t]); }
  return tq(l, q, pt(a), out, why, ex);
};
/** `note`: the scale of a map, written below it */
const q4 = (pts: [number, number, string][], sc = 1, loop?: Pt[], note?: string): Partial<Question> => ({ pic: { kind: "quad4", x: 5, y: 3, pts, ...(sc !== 1 ? { sc } : {}), ...(loop ? { loop } : {}), ...(note ? { note } : {}) } });
const lr = (x: number) => (x < 0 ? "left" : "right"), ud = (y: number) => (y < 0 ? "down" : "up");
const HX = "The first number goes left or right.", HY = "The second number goes up or down.", SWAP = "The two numbers are switched.";

// ======================= 2.4.1 objects on a coordinate plane =======================
const PLACES = ["Park", "Zoo", "Bank", "Pool", "Lake", "Cafe", "Farm", "Shop"];
const lc = (s: string) => `the ${s.toLowerCase()}`;
const apart = (l: Pt[]) => l.every(([x, y], i) => l.every(([a, b], j) => i === j || Math.abs(y - b) >= 2 || Math.abs(x - a) >= 4));
const spot = (r: Rnd): Pt => [int(r, 1, 5) * sg(r), int(r, 1, 3) * sg(r)];
const named = (l: Pt[], nm: string[]) => l.map(([x, y], i): [number, number, string] => [x, y, nm[i]]);
const mA: Gen = (r, l) => {
  const sc = pick(r, [2, 3, 5, 10, 20]), [a, b] = [int(r, 2, 5) * sg(r), int(r, 1, 3) * sg(r)], all = shuffled(r, [[a, b], [-a, b], [a, -b], [-a, -b]] as Pt[]), nm = shuffled(r, PLACES).slice(0, 4), k = all.findIndex(([x, y]) => x === a && y === b);
  return tq(l, form(r, `Which place is at ${pz(a * sc, b * sc)}?`, `What do you find at ${pz(a * sc, b * sc)} on this map?`), nm[k], shuffled(r, [0, 1, 2, 3].filter((i) => i !== k)).map((i): TCand => [nm[i], `It is at ${pz(all[i][0] * sc, all[i][1] * sc)}.`]), `Go ${un(Math.abs(a * sc))} ${lr(a)} and ${Math.abs(b * sc)} ${ud(b)} from (0,${NB}0).`, q4(named(all, nm), sc));
};
const mB: Gen = (r, l) => {
  const sc = pick(r, [0.5, 0.5, 0.25, 5, 10]), s = re(() => { const s = [spot(r), spot(r), spot(r)]; return apart(s) && Math.abs(s[0][0]) !== Math.abs(s[0][1]) ? s : undefined; }), nm = shuffled(r, PLACES).slice(0, 3), [x, y] = s[0];
  return pq(l, form(r, `What are the coordinates of ${lc(nm[0])}?`, `Look at the numbers on the axes. Where is ${lc(nm[0])}?`), pn(x * sc, y * sc), shuffled(r, [[pn(x, y), `One space is ${qn(sc).t}, not 1.`], [pn(-x * sc, y * sc), HX], [pn(x * sc, -y * sc), HY], [pn(y * sc, x * sc), SWAP]] as PC[]), `One space is ${qn(sc).t}. Go ${Math.abs(x)} ${Math.abs(x) === 1 ? "space" : "spaces"} ${lr(x)} and ${Math.abs(y)} ${ud(y)}.`, q4(named(s, nm), sc));
};
const mC: Gen = (r, l) => {
  const s = re(() => { const s = [spot(r), spot(r), spot(r), spot(r), spot(r)], [p, q] = s; return apart(s) && Math.abs(p[0] - q[0]) >= 2 && Math.abs(p[1] - q[1]) >= 2 ? s : undefined; }), nm = shuffled(r, PLACES).slice(0, 5), dx = s[1][0] - s[0][0], dy = s[1][1] - s[0][1];
  return tq(l, form(r, `Start at ${lc(nm[0])}. Go ${un(Math.abs(dx))} ${lr(dx)} and ${un(Math.abs(dy))} ${ud(dy)}. Where are you?`, `From ${lc(nm[0])} you go ${un(Math.abs(dy))} ${ud(dy)} and ${un(Math.abs(dx))} ${lr(dx)}. Which place do you reach?`), nm[1], shuffled(r, [2, 3, 4]).map((i): TCand => [nm[i], `It is at ${pz(...s[i])}.`]), `From ${pz(...s[0])} you come to ${pz(...s[1])}.`, q4(named(s, nm)));
};
const mD: Gen = (r, l) => {
  const row = r() < 0.5, s = re(() => { const s = [spot(r), spot(r), spot(r), spot(r)], i = row ? 1 : 0; return apart(s) && PAIRS.filter(([a, b]) => s[a][i] === s[b][i]).length === 1 ? s : undefined; }), i = row ? 1 : 0, nm = shuffled(r, PLACES).slice(0, 4), g = PAIRS.find(([a, b]) => s[a][i] === s[b][i])!, P = (p: number[]) => `${nm[p[0]]} and ${nm[p[1]]}`;
  return tq(l, form(r, `Which two places have the same ${row ? "y" : "x"}-coordinate?`, `For which two places is the ${row ? "second" : "first"} coordinate the same?`), P(g), shuffled(r, PAIRS.filter((p) => p !== g)).map((p): TCand => [P(p), `They are at ${pz(...s[p[0]])} and ${pz(...s[p[1]])}.`]), `They are at ${pz(...s[g[0]])} and ${pz(...s[g[1]])}, on one ${row ? "horizontal" : "vertical"} line.`, q4(named(s, nm)));
};
const mE: Gen = (r, l) => {
  const s = re(() => { const s = [spot(r), spot(r), spot(r)], dx = Math.abs(s[1][0] - s[0][0]), dy = Math.abs(s[1][1] - s[0][1]); return apart(s) && dx >= 2 && dy >= 2 && dx !== dy ? s : undefined; }), nm = shuffled(r, PLACES).slice(0, 3), dx = s[1][0] - s[0][0], dy = s[1][1] - s[0][1], f = (x: number, y: number) => `${Math.abs(x)} ${lr(x)}, ${Math.abs(y)} ${ud(y)}`;
  return tq(l, form(r, `How do you get from ${lc(nm[0])} to ${lc(nm[1])}?`, `You are at ${lc(nm[0])}. Which way leads to ${lc(nm[1])}?`), f(dx, dy), shuffled(r, [[f(-dx, -dy), `That is the way back, from ${lc(nm[1])}.`], [f(dy, dx), "The two distances are switched."], [f(dx, -dy), "The second direction is wrong."], [f(-dx, dy), "The first direction is wrong."]] as TCand[]), `Go from ${pz(...s[0])} to ${pz(...s[1])}.`, q4(named(s, nm)));
};
const mF: Gen = (r, l) => {
  const s = re(() => { const s = [spot(r), spot(r), spot(r)], dx = s[1][0] - s[0][0], dy = s[1][1] - s[0][1]; return apart(s) && dx && dy && Math.abs(dx) !== Math.abs(dy) ? s : undefined; }), nm = shuffled(r, PLACES).slice(0, 3), dx = s[1][0] - s[0][0], dy = s[1][1] - s[0][1];
  return pq(l, form(r, `A new map has its origin (0,${NB}0) at ${lc(nm[0])}. Where is ${lc(nm[1])} on the new map?`, `Move the origin to ${lc(nm[0])}. What are the new coordinates of ${lc(nm[1])}?`), pn(dx, dy), [[pn(-dx, -dy), `That is ${lc(nm[0])}, seen from ${lc(nm[1])}.`], ...shuffled(r, [[pn(...s[1]), "Those are the old coordinates."], [pn(dy, dx), SWAP], [pn(s[1][0] + s[0][0], s[1][1] + s[0][1]), "Count the way from the new origin."]] as PC[])], `From ${lc(nm[0])} it is ${Math.abs(dx)} ${lr(dx)} and ${Math.abs(dy)} ${ud(dy)}.`, q4(named(s, nm)));
};

// ======================= 2.4.2 graph points on a coordinate plane =======================
const off = (r: Rnd): Pt => re(() => { const p = spot(r); return Math.abs(p[0]) !== Math.abs(p[1]) && (p[0] < 0 || p[1] < 0) ? p : undefined; });
const pA: Gen = (r, l) => {
  const sc = pick(r, [0.25, 0.5, 5, 10, 20, 50]), [x, y] = off(r);
  return pq(l, form(r, "Look at the scale of the axes. Which ordered pair names point A?", "One space is not 1 on these axes. What are the coordinates of point A?"), pn(x * sc, y * sc), shuffled(r, [[pn(x, y), `One space is ${qn(sc).t}, not 1.`], [pn(-x * sc, y * sc), HX], [pn(x * sc, -y * sc), HY], [pn(y * sc, x * sc), SWAP]] as PC[]), `Each space is ${qn(sc).t}. A is ${Math.abs(x)} ${Math.abs(x) === 1 ? "space" : "spaces"} ${lr(x)} and ${Math.abs(y)} ${ud(y)}.`, q4([[x, y, "A"]], sc));
};
const pB: Gen = (r, l) => {
  const n = pick(r, [2, 4]), [x, y] = re(() => { const p = off(r); return p[0] % n || p[1] % n ? p : undefined; }), sw = Math.abs(x) <= 3, all = shuffled(r, [[x, y], [-x, y], sw ? [y, x] : [x, -y], [-x, -y]] as Pt[]), k = all.findIndex((p) => p[0] === x && p[1] === y), f = ([a, b]: Pt) => pt([qf(a, n), qf(b, n)]);
  return tq(l, form(r, `Which point is at ${f([x, y])}?`, `Which point graphs the ordered pair ${f([x, y])}?`), `Point ${L4[k]}`, shuffled(r, [0, 1, 2, 3].filter((i) => i !== k)).map((i): TCand => [`Point ${L4[i]}`, `That point is at ${f(all[i])}.`]), `Each space is 1/${n}. Go ${Math.abs(x)} ${Math.abs(x) === 1 ? "space" : "spaces"} ${lr(x)} and ${Math.abs(y)} ${ud(y)}.`, q4(all.map(([a, b], i): [number, number, string] => [a, b, L4[i]]), 1 / n));
};
/** two rational coordinates with different distances from 0 */
const rats = (r: Rnd, hi = 9): P2 => re(() => { const f = (): Q => { const s = sg(r, 0.6), w = int(r, 0, hi); return pick(r, [() => qn((s * (w * 10 + int(r, 1, 9))) / 10), () => { const [a, b] = frac(r, [2, 3, 4, 5, 8]); return qf(s * (w * b + a), b); }, () => qn(s * (w + 1))])(); }, a = f(), b = f(); return !eq(Math.abs(a.v), Math.abs(b.v)) && (a.v % 1 || b.v % 1) ? [a, b] : undefined; });
const pC: Gen = (r, l) => {
  const p = rats(r, 6), [x, y] = p, f = (a: Q, b: Q) => `${ab(a).t} ${lr(a.v)}, ${ab(b).t} ${ud(b.v)}`;
  return tq(l, form(r, `You start at (0,${NB}0) and want to graph ${pt(p)}. Which way is right?`, `How do you get from the origin to ${pt(p)}?`), f(x, y), shuffled(r, [[f(y, x), SWAP], [f(opp(x), y), HX + (x.v < 0 ? " Negative is left." : " Positive is right.")], [f(x, opp(y)), HY + (y.v < 0 ? " Negative is down." : " Positive is up.")]] as TCand[]), "First go left or right, and then down or up.");
};
const pD: Gen = (r, l) => {
  const q = opp(rats(r)[0]), a = ab(q), k = int(r, 0, 3), P: P2[] = [[qn(0), a], [qn(0), opp(a)], [a, qn(0)], [opp(a), qn(0)]], w = ["on the y-axis, above the origin", "on the y-axis, below the origin", "on the x-axis, right of the origin", "on the x-axis, left of the origin"];
  return tq(l, form(r, `Which ordered pair is ${w[k]}?`, `A point lies ${w[k]}. Which ordered pair can it have?`), pt(P[k]), shuffled(r, [0, 1, 2, 3].filter((i) => i !== k)).map((i): TCand => [pt(P[i]), `That point is ${w[i]}.`]), k < 2 ? "On the y-axis you go 0 to the left or right." : "On the x-axis you go 0 up or down.");
};
const pE: Gen = (r, l) => {
  const [x, y] = re(() => { const p: Pt = [int(r, 1, 3) * sg(r, 0.7), int(r, 1, 3) * sg(r, 0.6)]; return Math.abs(p[0]) !== Math.abs(p[1]) ? p : undefined; }), W: [string, Pt][] = [["The numbers were switched", [y, x]], [`It went ${lr(-x)}, not ${lr(x)}`, [-x, y]], [`It went ${ud(-y)}, not ${ud(y)}`, [x, -y]], ["It went 1 too far across", [x + Math.sign(x), y]]], k = int(r, 0, 3), a = who(r);
  return tq(l, form(r, `${a} wants to graph ${pz(x, y)} and draws point A. What went wrong?`, `Point A should be at ${pz(x, y)}. What is the mistake?`), W[k][0], shuffled(r, W.filter((_, i) => i !== k)).map(([t, p]): TCand => [t, `Then point A would be at ${pz(...p)}.`]), `Point A is at ${pz(...W[k][1])}, not at ${pz(x, y)}.`, q4([[...W[k][1], "A"]]));
};
const pF: Gen = (r, l) => {
  const sc = pick(r, [1, 2, 5, 10, 0.5]), [x, y, dx, dy] = re(() => { const x = int(r, -5, 5), y = int(r, -3, 3), dx = pick(r, [-3, -2, -1, 1, 2, 3]), dy = pick(r, [-2, -1, 1, 2]), e = [x + 2 * dx, y + 2 * dy]; return Math.abs(e[0]) <= 5 && Math.abs(e[1]) <= 3 && x * e[0] < 0 && dx !== dy && x + 3 * dx !== y + 3 * dy ? [x, y, dx, dy] : undefined; }), g = (i: number): Pt => [x + i * dx, y + i * dy], [a, b] = g(3), [c, d] = g(2);
  return pq(l, form(r, "Points A, B and C start a pattern: the step is always the same. Where is the next point, D?", "From A to B and from B to C the way is the same. Go on in this way. Where is point D?"), pn(a * sc, b * sc), shuffled(r, [[pn(a * sc, d * sc), "The step also goes up or down."], [pn(c * sc, b * sc), "The step also goes left or right."], [pn(b * sc, a * sc), SWAP], [pn((a + dx) * sc, (b + dy) * sc), "That is the point after D."]] as PC[]), `Each step is ${qn(Math.abs(dx * sc)).t} ${lr(dx)} and ${qn(Math.abs(dy * sc)).t} ${ud(dy)}, and C is at ${pz(c * sc, d * sc)}.`, q4([0, 1, 2].map((i): [number, number, string] => [...g(i), L4[i]]), sc));
};

// ======================= 2.4.3 reflections of points =======================
type Ax = "x" | "y";
const mir = ([x, y]: P2, a: Ax): P2 => (a === "x" ? [x, opp(y)] : [opp(x), y]);
const oth = (a: Ax): Ax => (a === "x" ? "y" : "x");
const RW = (a: Ax) => `Across the ${a}-axis, only the ${a === "x" ? "y" : "x"}-coordinate changes its sign.`;
const fA: Gen = (r, l) => {
  const p = rats(r, 12), a = pick(r, ["x", "y"] as Ax[]);
  return pq(l, form(r, `The point ${pt(p)} is reflected across the ${a}-axis. Where is its image?`, `Which point is the mirror image of ${pt(p)} across the ${a}-axis?`), mir(p, a), shuffled(r, [[mir(p, oth(a)), `That is the image across the ${oth(a)}-axis.`], [mir(mir(p, "x"), "y"), "Only one coordinate changes its sign."], [[p[1], p[0]], "A reflection across an axis does not switch the numbers."], [p, "That is the point itself."]] as PC[]), RW(a));
};
const fB: Gen = (r, l) => {
  const [x, y] = re(() => { const p: Pt = [int(r, 1, 3) * sg(r), int(r, 1, 3) * sg(r)]; return Math.abs(p[0]) - Math.abs(p[1]) ? p : undefined; }), a = pick(r, ["x", "y"] as Ax[]), g: Pt = a === "x" ? [x, -y] : [-x, y], o = shuffled(r, [g, a === "x" ? [-x, y] : [x, -y], [-x, -y], [y, x]] as Pt[]), k = o.indexOf(g);
  return tq(l, form(r, `Which point is the reflection of point A across the ${a}-axis?`, `The ${a}-axis is a mirror. Which point is the image of point A?`), `Point ${L5[k + 1]}`, shuffled(r, [0, 1, 2, 3].filter((i) => i !== k)).map((i): TCand => [`Point ${L5[i + 1]}`, `That point is at ${pz(...o[i])}.`]), `A is at ${pz(x, y)}, and its image is at ${pz(...g)}.`, q4([[x, y, "A"], ...o.map(([c, d], i): [number, number, string] => [c, d, L5[i + 1]])]));
};
const fC: Gen = (r, l) => {
  const p = rats(r, 15), k = int(r, 0, 3), T = ["A reflection across the x-axis", "A reflection across the y-axis", "Reflections across both axes", "No reflection across an axis"], im: P2[] = [mir(p, "x"), mir(p, "y"), mir(mir(p, "x"), "y"), [p[1], p[0]]];
  return tq(l, form(r, `What takes the point ${pt(p)} to ${pt(im[k])}?`, `The point ${pt(p)} lands on ${pt(im[k])}. What was done?`), T[k], shuffled(r, [0, 1, 2, 3].filter((i) => i !== k)).map((i): TCand => [T[i], i === 3 ? "Compare the signs: reflections change them." : `That gives ${pt(im[i])}.`]), ["Only the y-coordinate has another sign.", "Only the x-coordinate has another sign.", "Both coordinates have another sign.", "The two numbers are switched, and a reflection across an axis never does that."][k]);
};
const fD: Gen = (r, l) => {
  const p = rats(r, 12), a = pick(r, ["x", "y"] as Ax[]), b = oth(a);
  return pq(l, form(r, `Reflect ${pt(p)} across the ${a}-axis, and then the image across the ${b}-axis. Where is the last image?`, `The point ${pt(p)} is reflected across the ${a}-axis and then across the ${b}-axis. Where does it stop?`), mir(mir(p, a), b), shuffled(r, [[mir(p, a), `That is only the image across the ${a}-axis.`], [mir(p, b), `That is only the image across the ${b}-axis.`], [p, "Two different mirrors do not bring it back."]] as PC[]), `First ${pt(mir(p, a))}, and then ${pt(mir(mir(p, a), b))}.`);
};
const fE: Gen = (r, l) => {
  const q = rats(r, 14)[0], a = pick(r, ["x", "y"] as Ax[]), z = qn(0), P = (s: Q, o: Q): P2 => (a === "x" ? [s, o] : [o, s]);
  return pq(l, form(r, `Which point stays in its place when it is reflected across the ${a}-axis?`, `Reflect each point across the ${a}-axis. Which one does not move?`), P(q, z), shuffled(r, [[P(z, q), `It moves to ${pt(P(z, opp(q)))}.`], [P(q, q), `It moves to ${pt(P(q, opp(q)))}.`], [P(q, opp(q)), `It moves to ${pt(P(q, q))}.`]] as PC[]), `It lies on the ${a}-axis, on the mirror itself.`);
};
const fF: Gen = (r, l) => {
  const [x, y] = re(() => { const p = [int(r, 3, 60), int(r, 3, 60)]; return (p[0] % 2 || p[1] % 2) && diff([p[0], p[1], 2 * p[0], 2 * p[1], p[0] + p[1]]) ? p : undefined; }), a = pick(r, ["x", "y"] as Ax[]), c = a === "x" ? y : x, o = a === "x" ? x : y, p = pn((sg(r) * x) / 2, (sg(r) * y) / 2);
  return rq(l, form(r, `The point ${pt(p)} is reflected across the ${a}-axis. How many units are the point and its image apart?`, `How far is ${pt(p)} from its mirror image across the ${a}-axis, in units?`), qn(c), shuffled(r, [[qn(c / 2), `That is only the distance to the ${a}-axis.`], [qn(o), `That is for a reflection across the ${oth(a)}-axis.`], [qn((c + o) / 2), "Only one of the two coordinates matters."]] as QC[]), `It is ${qn(c / 2).t} to the ${a}-axis and ${qn(c / 2).t} behind it.`);
};

// ======================= 2.4.4 quadrants =======================
const QD = ["Quadrant I", "Quadrant II", "Quadrant III", "Quadrant IV"], SG: Pt[] = [[1, 1], [-1, 1], [-1, -1], [1, -1]], qdOf = (x: number, y: number) => (x > 0 ? (y > 0 ? 0 : 3) : y > 0 ? 1 : 2);
const QT = ["both coordinates are positive", "x is negative and y is positive", "both coordinates are negative", "x is positive and y is negative"];
const qRest = (r: Rnd, k: number) => shuffled(r, [0, 1, 2, 3].filter((i) => i !== k)).map((i): TCand => [QD[i], `In ${QD[i]}, ${QT[i]}.`]);
const dA: Gen = (r, l) => {
  const p = rats(r, 20), k = qdOf(p[0].v, p[1].v);
  return tq(l, form(r, `Look at the signs of ${pt(p)}. In which quadrant is this point?`, `Which quadrant does the point ${pt(p)} belong to?`), QD[k], qRest(r, k), `Here ${QT[k]}.`);
};
const dB: Gen = (r, l) => {
  const p = rats(r, 20).map(ab), sw = r() < 0.5, k = int(r, 0, 3), P = SG.map(([a, b], i): P2 => { const [m, n] = sw && i % 2 ? [p[1], p[0]] : p; return [a < 0 ? opp(m) : m, b < 0 ? opp(n) : n]; });
  return tq(l, form(r, `Which of these points lies in ${QD[k]}?`, `Three of these points are not in ${QD[k]}. Which one is?`), pt(P[k]), shuffled(r, [0, 1, 2, 3].filter((i) => i !== k)).map((i): TCand => [pt(P[i]), `That point is in ${QD[i]}.`]), `In ${QD[k]}, ${QT[k]}.`);
};
const TWO: [string, number, number][] = [["Both coordinates have the same sign", 0, 2], ["The coordinates have different signs", 1, 3], ["The x-coordinate is negative", 1, 2], ["The x-coordinate is positive", 0, 3], ["The y-coordinate is negative", 2, 3], ["The y-coordinate is positive", 0, 1]], RO = ["I", "II", "III", "IV"];
const dC: Gen = (r, l) => {
  const g = pick(r, TWO), f = (t: [string, number, number]) => `In ${RO[t[1]]} or ${RO[t[2]]}`, both = "No coordinate is 0. ";
  return tq(l, form(r, `${both}${g[0]}. In which quadrants can the point be?`, `A point is not on an axis. ${g[0]}. Where can it be?`), f(g), shuffled(r, TWO.filter((t) => t !== g)).map((t): TCand => { const x = [t[1], t[2]].find((i) => i !== g[1] && i !== g[2])!; return [f(t), `In ${QD[x]}, ${QT[x]}.`]; }), `In ${QD[g[1]]}, ${QT[g[1]]}. In ${QD[g[2]]}, ${QT[g[2]]}.`);
};
const dD: Gen = (r, l) => {
  const q = rats(r, 20)[0], onY = r() < 0.5, p: P2 = onY ? [qn(0), q] : [q, qn(0)], good = `On the ${onY ? "y" : "x"}-axis`, ks = onY ? (q.v > 0 ? [0, 1] : [2, 3]) : q.v > 0 ? [0, 3] : [1, 2];
  return tq(l, form(r, `Where does the point ${pt(p)} lie?`, `You graph ${pt(p)}. Where is the point?`), good, shuffled(r, [[`On the ${onY ? "x" : "y"}-axis`, `There the ${onY ? "second" : "first"} number is 0.`], ...ks.map((i): TCand => [`In ${QD[i]}`, "A point with a 0 is on an axis, not in a quadrant."])]), onY ? "Go 0 to the side, then only up or down." : "Go only to the side, and 0 up or down.");
};
const dE: Gen = (r, l) => {
  const k = int(r, 0, 3), [a, b] = SG[k], T: [string, number, number][] = [[`(−a,${NB}b)`, -a, b], [`(a,${NB}−b)`, a, -b], [`(−a,${NB}−b)`, -a, -b], [`(b,${NB}a)`, b, a], [`(b,${NB}−a)`, b, -a], [`(−b,${NB}a)`, -b, a]], [t, x, y] = pick(r, T), g = qdOf(x, y);
  return tq(l, form(r, `The point (a,${NB}b) is in ${QD[k]}. In which quadrant is ${t}?`, `You know that (a,${NB}b) lies in ${QD[k]}. Where does ${t} lie?`), QD[g], qRest(r, g), `a is ${a < 0 ? "negative" : "positive"} and b is ${b < 0 ? "negative" : "positive"}. In ${t}, ${QT[g]}.`);
};
const dF: Gen = (r, l) => {
  const [x, y, a, b] = re(() => { const x = int(r, 2, 30) * sg(r), y = int(r, 2, 30) * sg(r), a = int(r, 3, 45) * sg(r), b = int(r, 3, 45) * sg(r); return x + a && y + b && qdOf(x, y) !== qdOf(x + a, y + b) ? [x, y, a, b] : undefined; }), g = qdOf(x + a, y + b);
  return tq(l, form(r, `Start at ${pz(x, y)}. Go ${un(Math.abs(a))} ${lr(a)} and ${un(Math.abs(b))} ${ud(b)}. In which quadrant do you stop?`, `A point at ${pz(x, y)} moves ${un(Math.abs(b))} ${ud(b)} and ${un(Math.abs(a))} ${lr(a)}. In which quadrant is it now?`), QD[g], qRest(r, g), `The point is now at ${pz(x + a, y + b)}.`);
};

// ======================= 2.4.5 describe the coordinate plane =======================
const VOC: [string, string][] = [["Which part of the coordinate plane has all points with the x-coordinate 0?", "The y-axis"], ["Which part of the coordinate plane has all points with the y-coordinate 0?", "The x-axis"], ["Where do the two axes of the coordinate plane meet?", "At the origin"], [`What is the point (0,${NB}0) called?`, "The origin"], ["Which number line of the coordinate plane goes up and down?", "The y-axis"], ["Which number line of the coordinate plane goes left and right?", "The x-axis"], ["What is one of the four parts between the axes called?", "A quadrant"]];
const vA: Gen = (r, l) => {
  const [q, g] = pick(r, VOC), at = g.startsWith("At"), o: [string, string][] = at ? [["At the origin", ""], ["In Quadrant I", "The quadrants lie between the axes."], [`At (1,${NB}1)`, "The axes cross at 0, not at 1."], ["At the end of the x-axis", "The axes cross in the middle."]] : [["The x-axis", "The x-axis is the horizontal number line, where y is 0."], ["The y-axis", "The y-axis is the vertical number line, where x is 0."], ["The origin", `The origin is the one point (0,${NB}0).`], ["A quadrant", "A quadrant is one of the four parts between the axes."]];
  return tq(l, q, g, shuffled(r, o.filter(([x]) => x !== g)) as TCand[], at || g === "The origin" ? `It is the point (0,${NB}0).` : g === "The y-axis" ? "It is vertical, and every point on it has x = 0." : g === "The x-axis" ? "It is horizontal, and every point on it has y = 0." : "The axes cut the plane into four quadrants.");
};
const vB: Gen = (r, l) => {
  const k = int(r, 0, 3), T = ["below the x-axis", "above the x-axis", "to the left of the y-axis", "to the right of the y-axis"], ok = ([x, y]: Pt) => [y < 0, y > 0, x < 0, x > 0][k], s = re(() => { const s = [spot(r), spot(r), spot(r), spot(r)]; return apart(s) && s.filter(ok).length === 2 ? s : undefined; }), g = PAIRS.find(([a, b]) => ok(s[a]) && ok(s[b]))!;
  return tq(l, form(r, `Which two points lie ${T[k]}?`, `Two of the points are ${T[k]}. Which two?`), pr(g), shuffled(r, PAIRS.filter((p) => p !== g)).map((p): TCand => { const o = p.find((i) => !g.includes(i))!; return [pr(p), `Point ${L4[o]} is at ${pz(...s[o])}.`]; }), `Their ${k < 2 ? "y" : "x"}-coordinates are ${k % 2 ? "positive" : "negative"}.`, q4(s.map(([x, y], i): [number, number, string] => [x, y, L4[i]])));
};
const vC: Gen = (r, l) => {
  const p = rats(r, 20), a = pick(r, ["x", "y"] as Ax[]), [c, o] = a === "x" ? [p[1], p[0]] : p;
  return rq(l, form(r, `How many units is the point ${pt(p)} from the ${a}-axis?`, `What is the distance of ${pt(p)} from the ${a}-axis, in units?`), ab(c), [[ab(o), `That is the distance from the ${oth(a)}-axis.`], ...shuffled(r, [[c.v < 0 ? c : opp(c), "A distance is never negative."], [opp(ab(o)), "A distance is never negative."], [qn(0), `Only points on the ${a}-axis have the distance 0.`]] as QC[])], `To the ${a}-axis you go ${a === "x" ? "up or down" : "left or right"}, and the ${oth(a)}-coordinate says how far.`);
};
const vD: Gen = (r, l) => {
  const [x, y, z] = re(() => { const v = [int(r, 2, 30) * sg(r), int(r, 2, 30) * sg(r), int(r, 2, 30) * sg(r)]; return diff(v.map(Math.abs)) ? v : undefined; }), vert = r() < 0.5, f = (a: number, b: number) => (vert ? pn(a, b) : pn(b, a)), n = vert ? "x" : "y", w = vert ? "vertical" : "horizontal";
  return pq(l, form(r, `Which point is on the same ${w} line as ${pt(f(x, y))}?`, `Draw a ${w} line through ${pt(f(x, y))}. Which of these points is on it?`), f(x, z), shuffled(r, [[f(z, y), `That point is on the same ${vert ? "horizontal" : "vertical"} line.`], [f(-x, y), `Its ${n}-coordinate has another sign.`], [f(y, x), SWAP], [f(z, x), `Its ${n}-coordinate is ${Z(z)}, not ${Z(x)}.`]] as PC[]), `All points on a ${w} line have the same ${n}-coordinate, here ${Z(x)}.`);
};
const vE: Gen = (r, l) => {
  const p = rats(r, 14).map(ab) as P2, k = int(r, 1, 3), [sx, sy] = SG[k], m = (a: Q, b: Q, i = k): P2 => [SG[i][0] < 0 ? opp(a) : a, SG[i][1] < 0 ? opp(b) : b], j = pick(r, [0, 1, 2, 3].filter((i) => i !== k));
  return pq(l, form(r, `A point in ${QD[k]} is ${p[1].t} units from the x-axis and ${p[0].t} units from the y-axis. Which point is it?`, `Which point lies in ${QD[k]}, ${p[0].t} units from the y-axis and ${p[1].t} units from the x-axis?`), m(...p), [[m(p[1], p[0]), "The distance from the y-axis is the first number."], [m(p[0], p[1], j), `That point is in ${QD[j]}.`], [m(p[1], p[0], j), "The numbers are switched, and the quadrant is wrong."]], `Go ${p[0].t} ${lr(sx)} and ${p[1].t} ${ud(sy)}.`);
};
const vF: Gen = (r, l) => {
  const y = r() < 0.5, q = rats(r, 14)[0], n = q.v < 0, T = ["A horizontal line above the x-axis", "A horizontal line below the x-axis", "A vertical line to the right of the y-axis", "A vertical line to the left of the y-axis"], k = (y ? 0 : 2) + (n ? 1 : 0);
  return tq(l, form(r, `Every point with the ${y ? "y" : "x"}-coordinate ${q.t} is graphed. What do these points form?`, `Imagine all points whose ${y ? "y" : "x"}-coordinate is ${q.t}. What do you see?`), T[k], shuffled(r, [0, 1, 2, 3].filter((i) => i !== k)).map((i): TCand => [T[i], `There, ${i < 2 ? "y" : "x"} is ${i % 2 ? "negative" : "positive"}, and ${i < 2 ? "x" : "y"} can be any number.`]), `${y ? "x" : "y"} can be any number, so the line goes ${y ? "across" : "up and down"} at ${q.t}.`);
};

// ======================= 2.5.1 distances on coordinate planes as maps (units) =======================
const kmN = (n: number) => `${cm(n)}${NB}${n === 1 ? one("km") : many("km")}`;
const scale = (t: string) => `1 space = ${t}`;
const spc = (n: number) => `${n} ${n === 1 ? "space" : "spaces"}`;
const tA: Gen = (r, l) => {
  const k = int(r, u(2, 3), u(6, 9)), row = r() < 0.7, s = re(() => { const p = spot(r), q: Pt = row ? [-Math.sign(p[0]) * int(r, 1, 5), p[1]] : [p[0], -Math.sign(p[1]) * int(r, 1, 3)], s = [p, q, spot(r)]; return apart(s) && Math.abs(p[row ? 0 : 1]) !== Math.abs(q[row ? 0 : 1]) ? s : undefined; }), i = row ? 0 : 1, [a, b] = [Math.abs(s[0][i]), Math.abs(s[1][i])], nm = shuffled(r, PLACES).slice(0, 3);
  return nq(l, form(r, `How many ${many("km")} is it from ${lc(nm[0])} to ${lc(nm[1])}?`, `Mind the scale of the map. How far is ${lc(nm[1])} from ${lc(nm[0])}, in ${many("km")}?`), (a + b) * k, [[a + b, `Those are the spaces. Each one is ${kmN(k)}.`], [Math.abs(a - b) * k, "The places are on different sides of an axis: add the distances."], [(a + b + 1) * k, "Count the spaces, not the lines."], [a * k, "That is only the way to the axis."], [(a + b + 2) * k, "That is two spaces too many."]], `It is ${a} + ${b} = ${a + b} spaces, and ${a + b} ${X} ${k} = ${(a + b) * k}.`, 1, q4(named(s, nm), 1, undefined, scale(kmN(k))));
};
const along = (p: Pt, q: Pt) => (p[0] === q[0] ? Math.abs(p[1] - q[1]) : p[1] === q[1] ? Math.abs(p[0] - q[0]) : -1), step = (p: Pt, q: Pt) => Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]);
const tB: Gen = (r, l) => {
  const k = int(r, u(2, 3), u(6, 9)), s = re(() => { const p = spot(r), row = r() < 0.6, s = [p, (row ? [int(r, -5, 5), p[1]] : [p[0], int(r, -3, 3)]) as Pt, (row ? [p[0], int(r, -3, 3)] : [int(r, -5, 5), p[1]]) as Pt, spot(r), spot(r)], d = along(s[0], s[1]); return apart(s) && s.every((x) => x[0] && x[1]) && d >= 2 && s.slice(2).every((x) => step(p, x) !== d) ? s : undefined; }), nm = shuffled(r, PLACES).slice(0, 5), d = along(s[0], s[1]);
  return tq(l, form(r, `Which place is ${kmN(d * k)} from ${lc(nm[0])}, along a grid line?`, `You go ${kmN(d * k)} straight along a grid line from ${lc(nm[0])}. Where are you?`), nm[1], shuffled(r, [2, 3, 4]).map((i): TCand => [nm[i], along(s[0], s[i]) > 0 ? `It is ${spc(along(s[0], s[i]))} away, or ${kmN(along(s[0], s[i]) * k)}.` : "It is not on a grid line through this place."]), `${kmN(d * k)} is ${spc(d)}.`, q4(named(s, nm), 1, undefined, scale(kmN(k))));
};
const tC: Gen = (r, l) => {
  const k = int(r, u(2, 3), u(6, 9)), s = re(() => { const p = spot(r), row = r() < 0.5, q: Pt = row ? [spot(r)[0], p[1]] : [p[0], spot(r)[1]], s = [p, q, (row ? [q[0], spot(r)[1]] : [spot(r)[0], q[1]]) as Pt]; return apart(s) && along(s[0], s[1]) !== along(s[1], s[2]) ? s : undefined; }), nm = shuffled(r, PLACES).slice(0, 3), a = along(s[0], s[1]), b = along(s[1], s[2]);
  return nq(l, form(r, `A bus goes from ${lc(nm[0])} to ${lc(nm[1])} and on to ${lc(nm[2])}. How many ${many("km")} is that?`, `How long is the way from ${lc(nm[0])} by ${lc(nm[1])} to ${lc(nm[2])}, in ${many("km")}?`), (a + b) * k, [[a + b, `Those are the spaces. Each one is ${kmN(k)}.`], [a * k, "That is only the first part of the way."], [b * k, "That is only the second part of the way."], [a * k + b, `The second part is also in spaces of ${kmN(k)}.`], [(a + b + 1) * k, "Count the spaces, not the lines."], [(a + b + 2) * k, "That is two spaces too many."]], `${a} + ${b} = ${a + b} spaces, and ${a + b} ${X} ${k} = ${(a + b) * k}.`, 1, q4(named(s, nm), 1, undefined, scale(kmN(k))));
};
const tD: Gen = (r, l) => {
  const k = int(r, u(2, 3), u(6, 9)), s = re(() => { const s = [spot(r), spot(r), spot(r)], a = Math.abs(s[0][0] - s[1][0]), b = Math.abs(s[0][1] - s[1][1]); return apart(s) && a > 1 && b > 1 && a !== b ? s : undefined; }), nm = shuffled(r, PLACES).slice(0, 3), a = Math.abs(s[0][0] - s[1][0]), b = Math.abs(s[0][1] - s[1][1]);
  return nq(l, form(r, `How many ${many("km")} is the shortest way along the grid lines from ${lc(nm[0])} to ${lc(nm[1])}?`, `You drive only along grid lines. How many ${many("km")} is it at least from ${lc(nm[0])} to ${lc(nm[1])}?`), (a + b) * k, [[a + b, `Those are the spaces. Each one is ${kmN(k)}.`], [a * k, "That is only the way across."], [b * k, "That is only the way up or down."], [(a + b + 1) * k, "Count the spaces, not the lines."], [(a + b + 2) * k, "That is two spaces too many."]], `${a} across and ${b} up or down make ${a + b} spaces, and ${a + b} ${X} ${k} = ${(a + b) * k}.`, 1, q4(named(s, nm), 1, undefined, scale(kmN(k))));
};
const tE: Gen = (r, l) => {
  const [k, v] = pick(r, u([[200, 50], [300, 60], [400, 80], [500, 100], [240, 80], [250, 50]], [[300, 100], [440, 88], [350, 70], [160, 80], [480, 80], [270, 90]])), s = re(() => { const s = [spot(r), spot(r), spot(r)]; return apart(s) && step(s[0], s[1]) >= 4 ? s : undefined; }), nm = shuffled(r, PLACES).slice(0, 3), d = step(s[0], s[1]), w = u("meters", "yards"), a = who(r);
  return nq(l, form(r, `${a} walks ${v} ${w} a minute on the grid lines. How many minutes is it from ${lc(nm[0])} to ${lc(nm[1])}?`, `At ${v} ${w} a minute along the grid lines, how many minutes is it from ${lc(nm[0])} to ${lc(nm[1])}?`), (d * k) / v, [[d, "Those are the spaces, not the minutes."], [k / v, "That is the time for one space."], [((d - 1) * k) / v, "That is one space too few."], [((d + 1) * k) / v, "Count the spaces, not the lines."]], `${spc(d)}: ${cm(d * k)} ${w}. For each space it takes ${k / v} minutes, and ${d} ${X} ${k / v} = ${(d * k) / v}.`, 1, q4(named(s, nm), 1, undefined, scale(`${k}${NB}${w}`)));
};
const tF: Gen = (r, l) => {
  const k = int(r, u(3, 4), u(8, 12)), s = re(() => { const s = [spot(r), spot(r), spot(r)]; return apart(s) && step(s[0], s[1]) - step(s[0], s[2]) >= 2 ? s : undefined; }), nm = shuffled(r, PLACES).slice(0, 3), a = step(s[0], s[1]), b = step(s[0], s[2]);
  return nq(l, form(r, `On the grid lines, how many ${many("km")} farther from ${lc(nm[0])} is ${lc(nm[1])} than ${lc(nm[2])}?`, `All streets are grid lines. How many ${many("km")} nearer to ${lc(nm[0])} is ${lc(nm[2])} than ${lc(nm[1])}?`), (a - b) * k, [[a - b, `Those are the spaces. Each one is ${kmN(k)}.`], [(a + b) * k, "That adds the two ways. Find their difference."], [a * k, "That is the longer way."], [b * k, "That is the shorter way."], [(a - b + 1) * k, "That is one space too many."], [(a - b - 1) * k, "That is one space too few."]], `The ways have ${a} and ${b} spaces. ${a} − ${b} = ${a - b}, and ${a - b} ${X} ${k} = ${(a - b) * k}.`, 1, q4(named(s, nm), 1, undefined, scale(kmN(k))));
};

// ======================= 2.5.2 distance between two points =======================
const ln = (vert: boolean, c: number, a: number) => (vert ? pz(c, a) : pz(a, c));
const eA: Gen = (r, l) => {
  const [a, b, c] = re(() => { const a = -int(r, 6, 60), b = int(r, 5, 60), c = int(r, 2, 40) * sg(r); return a + b && Math.abs(c) !== b - a ? [a, b, c] : undefined; }), v = r() < 0.5, [p, q] = shuffled(r, [a, b]).map((x) => ln(v, c, x));
  return nq(l, form(r, `What is the distance between ${p} and ${q}, in units?`, `How many units apart are the points ${p} and ${q}?`), b - a, [[Math.abs(a + b), "The points are on different sides of an axis: add the distances."], [-a, "That is only the distance of one point from the axis."], [b, "That is only the distance of one point from the axis."], [b - a + Math.abs(c), `The coordinate ${Z(c)} is the same in both points.`]], `|${Z(a)}| + |${b}| = ${-a} + ${b} = ${b - a}.`);
};
const eB: Gen = (r, l) => {
  const [a, b, c] = re(() => { const a = int(r, 20, 75), b = int(r, 4, 50), c = int(r, 2, 40) * sg(r); return a - b >= 6 && a !== 2 * b ? [a, b, c] : undefined; }), d = sg(r, 0.8), v = r() < 0.5, [p, q] = shuffled(r, [a, b]).map((x) => ln(v, c, d * x));
  return nq(l, form(r, `Find the distance between ${p} and ${q}, in units.`, `The points ${p} and ${q} are on one line. How long is the way between them, in units?`), a - b, [[a + b, "Both points are on the same side of the axis: subtract."], [a, "That is only the distance of one point from the axis."], [b, "That is only the distance of one point from the axis."], [a - b + Math.abs(c), `The coordinate ${Z(c)} is the same in both points.`]], `|${Z(d * a)}| − |${Z(d * b)}| = ${a} − ${b} = ${a - b}.`);
};
const eC: Gen = (r, l) => {
  const dec = r() < 0.5, n = dec ? 100 : pick(r, [2, 3, 4, 5, 6, 8]), mk = (k: number) => (dec ? qn(k / 100) : qf(k, n)), M = dec ? 900 : 9 * n, opps = r() < 0.6, [a, b] = re(() => { const a = dec ? int(r, 11, 90) * 10 : int(r, n + 1, M), b = int(r, dec ? 105 : 1, M); return a % n && b % n && a - b > n / 2 && a !== 2 * b ? [a, b] : undefined; }), da = sg(r), A = mk(da * a), B = mk((opps ? -da : da) * b), c = qn(int(r, 2, 20) * sg(r)), v = r() < 0.5, [p, q] = shuffled(r, [A, B]).map((x) => pt(v ? [c, x] : [x, c])), g = opps ? a + b : a - b;
  return rq(l, form(r, `How many units is it from ${p} to ${q}?`, `Two points are at ${p} and ${q}. What is their distance in units?`), mk(g), shuffled(r, [[mk(opps ? a - b : a + b), opps ? "The points are on different sides of an axis: add." : "Both points are on the same side of an axis: subtract."], [mk(a), "That is only the distance of one point from the axis."], [mk(b), "That is only the distance of one point from the axis."], [mk(g + n), "That is 1 too much."]] as QC[]), `|${A.t}| ${opps ? "+" : "−"} |${B.t}| = ${mk(g).t}.`);
};
const eD: Gen = (r, l) => {
  const [x, y] = [int(r, 2, 20) * sg(r), int(r, 2, 20) * sg(r)], d = int(r, 6, 30), v = r() < 0.5, e = sg(r), g: Pt = v ? [x, y + e * d] : [x + e * d, y], C: [Pt, string][] = [[[x + d, y + d], "Only one of the coordinates may change."], [v ? [x, d] : [d, y], `Count ${d} units from the point, not from the axis.`], [v ? [d, y] : [x, d], `Count ${d} units from the point, not from the axis.`], [[x - d, y - d], "Only one of the coordinates may change."], [[-x, -y], "Count the units on a straight line."]];
  return pq(l, form(r, `Which point is exactly ${d} units from ${pz(x, y)}?`, `From ${pz(x, y)} you go ${d} units straight along a grid line. Which point can you reach?`), pn(...g), shuffled(r, C.filter(([p]) => along([x, y], p) !== d && !eq((p[0] - x) ** 2 + (p[1] - y) ** 2, d * d)).map(([p, t]): PC => [pn(...p), t])), `One coordinate is the same, and the other one changes by ${d}.`);
};
const eE: Gen = (r, l) => {
  const [c, y, d, e] = re(() => { const c = int(r, 2, 30) * sg(r), y = int(r, 2, 30) * sg(r), d = int(r, 6, 50), e = sg(r); return y * (y + e * d) < 0 && y + e * d !== -y ? [c, y, d, e] : undefined; }), v = r() < 0.5, n = v ? "y" : "x", g = y + e * d;
  return rq(l, form(r, `The points ${ln(v, c, y)} and ${v ? `(${Z(c)},${NB}y)` : `(x,${NB}${Z(c)})`} are ${d} units apart, and ${n} is ${e > 0 ? "greater" : "less"} than ${Z(y)}. What is ${n}?`, `From ${ln(v, c, y)} to ${v ? `(${Z(c)},${NB}y)` : `(x,${NB}${Z(c)})`} it is ${d} units ${v ? ud(e) : `to the ${lr(e)}`}. Find ${n}.`), qn(g), [[qn(y - e * d), `That is ${d} units in the other direction.`], [qn(-g), "The sign is wrong."], [qn(e * d), `Start at ${Z(y)}, not at 0.`]], `${Math.abs(y)} units bring you to 0, and ${Math.abs(g)} are left.`);
};
const eF: Gen = (r, l) => {
  const [a, b, c] = re(() => { const a = int(r, 9, 60), b = int(r, 5, 50), c = int(r, 3, 60); return a > b && diff([a, b, c, a + b, a - b]) && diff([a + b, a - b, a + c, b + c, Math.abs(c - b), Math.abs(a - c)]) ? [a, b, c] : undefined; }), opps = r() < 0.5, da = sg(r, 0.7), A = da * a, B = opps ? -da * b : da * b, C = c * sg(r), v = r() < 0.5, [p, q] = [ln(v, C, A), ln(v, C, B)], f = (x: number, s: string, y: number) => `|${Z(x)}| ${s} |${Z(y)}|`;
  return tq(l, form(r, `Which expression gives the distance between ${p} and ${q}?`, `You want the distance from ${p} to ${q}. Which expression is right?`), f(A, opps ? "+" : "−", B), shuffled(r, [[f(A, opps ? "−" : "+", B), opps ? "The points are on different sides of an axis: add." : "The points are on the same side of an axis: subtract."], [f(A, "+", C), `${Z(C)} is the same in both points, so it does not matter.`], [f(C, "+", B), `${Z(C)} is the same in both points, so it does not matter.`]] as TCand[]), `Only ${Z(A)} and ${Z(B)} differ, and they are on ${opps ? "different sides" : "the same side"} of 0.`);
};

// ======================= 2.5.3 directions on a coordinate plane =======================
const DIR: [string, number, number][] = [["north", 0, 1], ["east", 1, 0], ["south", 0, -1], ["west", -1, 0]], NUP = "North is up.";
const dir = (x: number, y: number) => DIR.find(([, a, b]) => a === Math.sign(x) && b === Math.sign(y))![0];
const cA1: Gen = (r, l) => {
  const s = re(() => { const p = spot(r), q: Pt = r() < 0.6 ? [spot(r)[0], p[1]] : [p[0], spot(r)[1]], s = [p, q, spot(r)]; return apart(s) ? s : undefined; }), nm = shuffled(r, PLACES).slice(0, 3), dx = s[1][0] - s[0][0], dy = s[1][1] - s[0][1], d = Math.abs(dx + dy), f = (n: number, w: string) => `${un(n)} ${w}`, w = dir(dx, dy), o = DIR.map((x) => x[0]), i = o.indexOf(w);
  return tq(l, form(r, `${NUP} You are at ${lc(nm[0])}. How do you walk to ${lc(nm[1])}?`, `${NUP} Which way leads from ${lc(nm[0])} to ${lc(nm[1])}?`), f(d, w), shuffled(r, [[f(d, o[(i + 2) % 4]), "That is the way back."], [f(d, o[(i + 1) % 4]), `${w[0].toUpperCase()}${w.slice(1)} is ${["up", "to the right", "down", "to the left"][i]} on the map.`], [f(d + 1, w), "Count the spaces, not the lines."]] as TCand[]), `Go from ${pz(...s[0])} to ${pz(...s[1])}.`, q4(named(s, nm)));
};
const big2 = (r: Rnd, m = 20): Pt => re(() => { const p: Pt = [int(r, 2, m) * sg(r), int(r, 2, m) * sg(r)]; return Math.abs(p[0]) !== Math.abs(p[1]) ? p : undefined; });
const cB1: Gen = (r, l) => {
  const [x, y] = big2(r), [w, a, b] = pick(r, DIR), n = int(r, 5, 35), g: Pt = [x + a * n, y + b * n];
  return pq(l, form(r, `${NUP} You start at ${pz(x, y)} and go ${n} units ${w}. Where do you stop?`, `${NUP} A ship sails ${n} units ${w} from ${pz(x, y)}. At which point is it now?`), pn(...g), shuffled(r, [[pn(x - a * n, y - b * n), `That is ${n} units ${DIR.find((d) => d[1] === -a && d[2] === -b)![0]}.`], [pn(x + b * n, y + a * n), `${w === "north" || w === "south" ? "North and south change" : "East and west change"} the ${a ? "first" : "second"} number.`], [pn(a ? a * n : x, b ? b * n : y), "Count from the start, not from the axis."], [pn(x + a * (n + 1), y + b * (n + 1)), "That is 1 unit too far."]] as PC[]), `${w[0].toUpperCase()}${w.slice(1)} is ${a ? `to the ${lr(a)}` : ud(b)}: the ${a ? "first" : "second"} number gets ${a + b > 0 ? "greater" : "less"} by ${n}.`);
};
const cC1: Gen = (r, l) => {
  const [x, y] = big2(r), [a, b] = big2(r, 25), g: Pt = [x + a, y + b];
  return pq(l, form(r, `${NUP} A drone flies from ${pz(x, y)}: ${un(Math.abs(a))} ${dir(a, 0)} and ${un(Math.abs(b))} ${dir(0, b)}. Where does it land?`, `${NUP} From ${pz(x, y)} you walk ${un(Math.abs(b))} ${dir(0, b)} and then ${un(Math.abs(a))} ${dir(a, 0)}. Where are you?`), pn(...g), shuffled(r, [[pn(x - a, y + b), `${dir(a, 0) === "east" ? "East" : "West"} is to the ${lr(a)}.`], [pn(x + a, y - b), `${dir(0, b) === "north" ? "North" : "South"} is ${ud(b)}.`], [pn(x + b, y + a), "East and west change the first number, north and south the second."], [pn(a, b), "Count from the start, not from the origin."]] as PC[]), `The first number changes from ${Z(x)} to ${Z(x + a)}, the second from ${Z(y)} to ${Z(y + b)}.`);
};
const cD1: Gen = (r, l) => {
  const [x, y] = big2(r), [a, b] = big2(r, 25);
  return pq(l, form(r, `${NUP} After ${un(Math.abs(a))} ${dir(a, 0)} and ${un(Math.abs(b))} ${dir(0, b)} you are at ${pz(x, y)}. Where did you start?`, `${NUP} A robot moves ${un(Math.abs(a))} ${dir(a, 0)}, then ${un(Math.abs(b))} ${dir(0, b)}, and stops at ${pz(x, y)}. Where was it at first?`), pn(x - a, y - b), shuffled(r, [[pn(x + a, y + b), "That goes on from the end. Go back."], [pn(x + a, y - b), `Go back ${dir(-a, 0)}, not ${dir(a, 0)}.`], [pn(x - a, y + b), `Go back ${dir(0, -b)}, not ${dir(0, b)}.`]] as PC[]), `Go back: ${Math.abs(a)} ${dir(-a, 0)} and ${Math.abs(b)} ${dir(0, -b)}.`);
};
const cE1: Gen = (r, l) => {
  const [a, b, c] = re(() => { const a = int(r, 3, 30) * sg(r), b = int(r, 3, 30) * sg(r), c = -Math.sign(a) * int(r, 3, 30), s = a + c; return Math.abs(s) >= 2 && Math.abs(s) !== Math.abs(b) && Math.abs(s) !== Math.abs(a) ? [a, b, c] : undefined; }), s = a + c, ns = r() < 0.5, D = (v: number, m: boolean) => (m !== ns ? dir(v, 0) : dir(0, v)), f = (p: number, q: number) => `${Math.abs(p)} ${D(p, true)}, ${Math.abs(q)} ${D(q, false)}`;
  return tq(l, form(r, `You walk ${un(Math.abs(a))} ${D(a, true)}, ${un(Math.abs(b))} ${D(b, false)} and ${un(Math.abs(c))} ${D(c, true)}. Which way brings you back to the start?`, `A ship sails ${un(Math.abs(a))} ${D(a, true)}, ${un(Math.abs(b))} ${D(b, false)} and ${un(Math.abs(c))} ${D(c, true)}. How does it get back to its harbor?`), f(-s, -b), shuffled(r, [[f(s, b), "That leads farther away from the start."], [f(s, -b), `At the end you are ${Math.abs(s)} ${D(s, true)} of the start, so go ${D(-s, true)}.`], [f(-(Math.abs(a) + Math.abs(c)) * Math.sign(s), -b), `The way ${D(a, true)} and the way ${D(c, true)} are opposite: subtract them.`]] as TCand[]), `At the end you are ${Math.abs(s)} ${D(s, true)} and ${Math.abs(b)} ${D(b, false)} of the start.`);
};
const cF1: Gen = (r, l) => {
  const [x, y] = big2(r, 12), i = int(r, 0, 3), t = r() < 0.5 ? 1 : 3, j = (i + t) % 4, [a, b] = re(() => { const a = int(r, 2, 15), b = int(r, 2, 15); return a !== b ? [a, b] : undefined; }), g = (k: number, m: number): P2 => pn(x + a * DIR[k][1] + b * DIR[m][1], y + a * DIR[k][2] + b * DIR[m][2]), w = t === 1 ? "right" : "left";
  return pq(l, `${NUP} ${form(r, `You stand at ${pz(x, y)} and look ${DIR[i][0]}. Go ${a} units forward, turn ${w}, and go ${b} units forward. Where are you?`, `A robot at ${pz(x, y)} faces ${DIR[i][0]}. It moves ${a} units, turns ${w} and moves ${b} units. Where does it stop?`)}`, g(i, j), shuffled(r, [[g(i, (j + 2) % 4), `After the turn to the ${w} you look ${DIR[j][0]}.`], [g((i + 2) % 4, j), `First you go ${DIR[i][0]}.`], [g(j, i), "The two distances are switched."], [g(i, i), "The turn was left out."]] as PC[]), `First ${a} ${DIR[i][0]}, then ${b} ${DIR[j][0]}.`);
};

// ======================= 2.6.1 graph quadrilaterals on the coordinate plane =======================
type Fig = "Square" | "Rectangle" | "Rhombus" | "Parallelogram" | "Trapezoid";
const FW: Record<Fig, string> = { Square: "It has 4 equal sides and 4 right angles.", Rectangle: "It has 4 right angles, but its sides are not all equal.", Rhombus: "It has 4 equal sides, but no right angles.", Parallelogram: "It has 2 pairs of parallel sides, but no right angles, and its sides are not all equal.", Trapezoid: "It has only 1 pair of parallel sides." };
const FN = Object.keys(FW) as Fig[];
/** a figure within [-X, X] by [-Y, Y] that crosses an axis; every size is a multiple of `m` */
const figure = (r: Rnd, f: Fig, X0: number, Y0: number, m = 1): Pt[] => re(() => {
  const w = int(r, 2, 2 * X0), hh = int(r, 2, 2 * Y0), k = int(r, 1, 4) * sg(r), t = int(r, 1, 6);
  const c: Pt[] | undefined = f === "Square" ? (w === hh ? [[0, 0], [w, 0], [w, w], [0, w]] : undefined) : f === "Rectangle" ? (w !== hh ? [[0, 0], [w, 0], [w, hh], [0, hh]] : undefined)
    : f === "Rhombus" ? (w !== hh && hh * 2 <= 2 * Y0 && w <= X0 ? [[0, 0], [w, -hh], [2 * w, 0], [w, hh]] : undefined) : f === "Parallelogram" ? (w * w !== k * k + hh * hh ? [[0, 0], [w, 0], [w + k, hh], [k, hh]] : undefined)
      : t !== w && k + t !== k ? [[0, 0], [w, 0], [k + t, hh], [k, hh]] : undefined;
  if (!c) return undefined;
  const x = c.map((p) => p[0]), y = c.map((p) => p[1]), [x0, x1, y0, y1] = [Math.min(...x), Math.max(...x), Math.min(...y), Math.max(...y)];
  if (x1 - x0 > 2 * X0 || y1 - y0 > 2 * Y0) return undefined;
  const a = int(r, -X0 - x0, X0 - x1), b = int(r, -Y0 - y0, Y0 - y1), z = c.map(([p, q]): Pt => [(p + a) * m, (q + b) * m]);
  return x0 + a < 0 && x1 + a > 0 && y0 + b < 0 && y1 + b > 0 ? z : undefined;
});
const fOpt = (r: Rnd, f: Fig): TCand[] => shuffled(r, FN.filter((x) => x !== f)).map((x) => [x, `${x}: ${FW[x][0].toLowerCase()}${FW[x].slice(1)}`]);
const jA: Gen = (r, l) => {
  const f = pick(r, FN), c = figure(r, f, 5, 3);
  return tq(l, form(r, "What is the best name for the quadrilateral on the plane?", "Look at the sides and the angles of this figure. Which name fits best?"), f, fOpt(r, f), FW[f], q4([], 1, c));
};
const jB: Gen = (r, l) => {
  const sc = pick(r, [0.5, 2, 3, 5, 10]), [c, p] = re(() => { const c = figure(r, pick(r, ["Parallelogram", "Trapezoid", "Rectangle"] as Fig[]), 5, 3), p = pick(r, c); return p[0] && p[1] && Math.abs(p[0]) !== Math.abs(p[1]) ? [c, p] as const : undefined; }), on = (x: number, y: number) => c.some((q) => q[0] === x && q[1] === y), [x, y] = p;
  return pq(l, form(r, "Look at the numbers on the axes. Which ordered pair is a corner of the figure?", "Which of these points is a corner of the quadrilateral? Mind the scale."), pn(x * sc, y * sc), shuffled(r, ([[[-x, y], HX], [[x, -y], HY], [[y, x], SWAP], [[-x, -y], "Both signs are wrong."], [[x + 1, y], "That is one space too far right."], [[x - 1, y], "That is one space too far left."]] as [Pt, string][]).filter(([q]) => !on(...q)).map(([q, t]): PC => [pn(q[0] * sc, q[1] * sc), t])), `That corner is ${Math.abs(x)} ${Math.abs(x) === 1 ? "space" : "spaces"} ${lr(x)} and ${Math.abs(y)} ${ud(y)}, and a space is ${qn(sc).t}.`, q4([], sc, c));
};
const jC: Gen = (r, l) => {
  const c = figure(r, "Parallelogram", 5, 3), k = int(r, 0, 3), p = [0, 1, 2, 3].map((i) => c[(k + i) % 4]), [A, B, C, D] = p;
  return pq(l, form(r, "A, B and C are corners of the parallelogram ABCD, in this order. Where is corner D?", "ABCD is a parallelogram, and its corners go around in this order. Which ordered pair is D?"), pn(...D), shuffled(r, [[pn(A[0] + B[0] - C[0], A[1] + B[1] - C[1]), "Then the corners are not in the order A, B, C, D."], [pn(B[0] + C[0] - A[0], B[1] + C[1] - A[1]), "Then the corners are not in the order A, B, C, D."], [pn(D[1], D[0]), SWAP], [pn(-D[0], D[1]), HX], [pn(D[0] + 1, D[1]), "That is one space too far right."], [pn(D[0], D[1] + 1), "That is one space too far up."]] as PC[]), `From B to C it is ${Math.abs(C[0] - B[0])} ${lr(C[0] - B[0])} and ${Math.abs(C[1] - B[1])} ${ud(C[1] - B[1])}. Go the same way from A.`, q4([[...A, "A"], [...B, "B"], [...C, "C"]]));
};
const jD: Gen = (r, l) => {
  const f = pick(r, FN), c = figure(r, f, f === "Rhombus" ? 15 : 12, 12), k = int(r, 0, 3), t = [0, 1, 2, 3].map((i) => pz(...c[(k + i) % 4])).join(", ");
  return tq(l, form(r, `The corners of a quadrilateral, in order, are ${t}. What is its best name?`, `Connect ${t} in this order, and then the last with the first. Which name fits best?`), f, fOpt(r, f), FW[f]);
};
const jE: Gen = (r, l) => {
  const [x1, x2, y1, y2] = re(() => { const z = [-int(r, 3, 30), int(r, 3, 30), -int(r, 3, 30), int(r, 3, 30)]; return diff(z.map(Math.abs)) && z.some((v) => v % 2) ? z.map((v) => v / 2) : undefined; }), up = r() < 0.5, [A, C]: Pt[] = up ? [[x1, y1], [x2, y2]] : [[x1, y2], [x2, y1]], g: Pt = r() < 0.5 ? [A[0], C[1]] : [C[0], A[1]];
  return pq(l, form(r, `A rectangle has its sides along grid lines. Two opposite corners are ${pz(...A)} and ${pz(...C)}. Which point is another corner?`, `${pz(...A)} and ${pz(...C)} are opposite corners of a rectangle with horizontal and vertical sides. Which is one of the other corners?`), pn(...g), shuffled(r, [[pn(-A[0], A[1]), "A corner shares one coordinate with each of the two given corners."], [pn(-C[0], C[1]), "A corner shares one coordinate with each of the two given corners."], [pn(A[1], C[0]), SWAP], [pn(A[0], -A[1]), "A corner shares one coordinate with each of the two given corners."]] as PC[]), `It takes the x-coordinate of one corner, ${Z(g[0])}, and the y-coordinate of the other, ${Z(g[1])}.`);
};
const jF: Gen = (r, l) => {
  const [x, y, s] = re(() => { const x = -int(r, 1, 15), y = int(r, -8, 15), s = int(r, 5, 30); return x + s > 0 && y && x + s !== y - s ? [x, y, s] : undefined; }), dn = r() < 0.6, e = dn ? -1 : 1, right = r() < 0.5, g: Pt = [right ? x + s : x, y + e * s];
  return pq(l, form(r, `Two corners of a square are ${pz(x, y)} and ${pz(x + s, y)}. The other two are ${dn ? "below" : "above"} them. Which point is one of these?`, `One side of a square goes from ${pz(x, y)} to ${pz(x + s, y)}, and the square lies ${dn ? "below" : "above"} it. Which point is another corner?`), pn(...g), shuffled(r, [[pn(g[0], y - e * s), `The square lies ${dn ? "below" : "above"} this side.`], [pn(g[0], e * s), `Count ${s} units from ${Z(y)}, not from 0.`], [pn(g[0], -y), `All sides are ${s} units long.`], [pn(g[1], g[0]), SWAP], [pn(g[0], g[1] + 1), "That is 1 unit too far up."]] as PC[]), `The side is ${s} units long, so go ${s} ${dn ? "down" : "up"} from ${Z(y)} to ${Z(g[1])}.`);
};

// ======================= 2.6.2 area and perimeter on the coordinate plane (units) =======================
const box = (r: Rnd, X0: number, Y0: number, sq = r() < 0.25) => { const c = figure(r, sq ? "Square" : "Rectangle", X0, Y0); return { c, w: c[1][0] - c[0][0], h: c[2][1] - c[0][1] }; };
const zA: Gen = (r, l) => {
  const sc = pick(r, [2, 3, 5, 10, 20]), { c, w, h } = box(r, 5, 3), W = w * sc, H = h * sc;
  return nq(l, form(r, "Read the scale of the axes. What is the perimeter of the figure, in units?", "How many units is it around the figure? Mind the scale of the axes."), 2 * (W + H), [[2 * (w + h), `One space is ${sc} units.`], [W + H, "That is only two of the four sides."], [W * H, "That is the area."], [2 * W + H, "One side is missing."], [2 * (W + H + sc), "One side is a space too long."], [2 * (W + H + 2 * sc), "Both sides are a space too long."]], `The sides are ${W} and ${H} units. 2 ${X} (${W} + ${H}) = ${2 * (W + H)}.`, 1, q4([], sc, c));
};
const zB: Gen = (r, l) => {
  const sc = pick(r, [2, 3, 5, 10, 20]), { c, w, h } = box(r, 5, 3), W = w * sc, H = h * sc;
  return nq(l, form(r, "Read the scale of the axes. What is the area of the figure, in square units?", "How many square units does the figure cover? Mind the scale of the axes."), W * H, [[w * h, `One space is ${sc} units long, so count the units, not the squares.`], [w * h * sc, `Both sides must be multiplied by ${sc}.`], [2 * (W + H), "That is the perimeter."], [(W + sc) * H, "One side is a space too long."], [W * (H + sc), "One side is a space too long."], [(W + sc) * (H + sc), "Both sides are a space too long."]], `The sides are ${W} and ${H} units. ${W} ${X} ${H} = ${cm(W * H)}.`, 1, q4([], sc, c));
};
const zC: Gen = (r, l) => {
  const { c, w, h } = re(() => { const b = box(r, 14, 14); return b.w > 4 && b.h > 4 ? b : undefined; }), area = r() < 0.5, k = int(r, 0, 3), t = andList([0, 1, 2, 3].map((i) => pz(...c[(k + i) % 4]))), g = area ? w * h : 2 * (w + h), x = [Math.abs(c[0][0]), Math.abs(c[1][0])], y = [Math.abs(c[0][1]), Math.abs(c[2][1])], bw = Math.abs(x[0] - x[1]), bh = Math.abs(y[0] - y[1]);
  return nq(l, form(r, `A figure has the corners ${t}. What is its ${area ? "area in square units" : "perimeter in units"}?`, `The corners of a garden plan are ${t}. How many ${area ? "square units is its area" : "units is it around"}?`), g, [[area ? 2 * (w + h) : w * h, area ? "That is the perimeter." : "That is the area."], [area ? bw * h : 2 * (bw + h), "Left and right of the y-axis, add the two distances."], [area ? w * bh : 2 * (w + bh), "Above and below the x-axis, add the two distances."], [w + h, "That adds only two sides."], ...([[1, 0], [0, 1], [1, 1]] as const).map(([i, j]): Cand => [area ? (w + i) * (h + j) : 2 * (w + i + h + j), "Count the steps from corner to corner, not the marks."])], `The sides are ${x[0]} + ${x[1]} = ${w} and ${y[0]} + ${y[1]} = ${h} units.`);
};
const zD: Gen = (r, l) => {
  const [a, b, c, d] = re(() => { const z = [int(r, 3, 19), int(r, 3, 19), int(r, 3, 19), int(r, 3, 19)]; return (z[0] + z[1] + z[2] + z[3]) % 2 && z[0] !== z[1] && z[2] !== z[3] ? z : undefined; }), up = r() < 0.5, [P, Q0] = up ? [pz(-a / 2, -c / 2), pz(b / 2, d / 2)] : [pz(-a / 2, d / 2), pz(b / 2, -c / 2)], w = (a + b) / 2, h = (c + d) / 2, area = r() < 0.4;
  return rq(l, form(r, `Two opposite corners of a rectangle with horizontal and vertical sides are ${P} and ${Q0}. What is its ${area ? "area in square units" : "perimeter in units"}?`, `A rectangle with sides along grid lines has the opposite corners ${P} and ${Q0}. Find its ${area ? "area in square units" : "perimeter in units"}.`), qn(area ? w * h : 2 * (w + h)), shuffled(r, [[qn(w + h), "That adds only two of the sides."], [qn(area ? 2 * (w + h) : w * h), `That is the ${area ? "perimeter" : "area"}.`], [qn(area ? (Math.abs(a - b) / 2) * h : Math.abs(a - b) + c + d), "Left and right of the y-axis, add the two distances."], [qn(area ? (Math.abs(c - d) / 2) * w : Math.abs(c - d) + a + b), "Above and below the x-axis, add the two distances."], [qn(area ? (w + 1) * h : 2 * (w + h) + 2), "One side is 1 unit too long."]] as QC[]), `The sides are ${qn(w).t} and ${qn(h).t} units long.`);
};
const zE: Gen = (r, l) => {
  const [x, w, y, h] = re(() => { const x = -int(r, 1, 12), w = int(r, 4, 20), y = int(r, 1, 14), h = int(r, 3, 24); return x + w > 0 && y - h < 0 && w !== h && y - h !== -y ? [x, w, y, h] : undefined; }), area = r() < 0.6;
  return rq(l, form(r, `The upper corners of a rectangle are ${pz(x, y)} and ${pz(x + w, y)}. Its ${area ? `area is ${w * h} square units` : `perimeter is ${2 * (w + h)} units`}. What is the y-coordinate of its lower corners?`, `The top side of a rectangle goes from ${pz(x, y)} to ${pz(x + w, y)}, and the rectangle has ${area ? `an area of ${w * h} square units` : `a perimeter of ${2 * (w + h)} units`}. Which y-coordinate do the lower corners have?`), qn(y - h), shuffled(r, [[qn(y + h), "The lower corners are below the top side."], [qn(-h), `Go down from ${y}, not from 0.`], [qn(y - w), `${w} units is the length of the top side.`], [qn(h - y), "The sign is wrong."]] as QC[]), `The top side is ${w} units, so the other side is ${h} units. ${h} down from ${y} is ${Z(y - h)}.`);
};
const zF: Gen = (r, l) => {
  const { c, w, h } = box(r, 5, 3), k = int(r, u(2, 5), u(4, 9)), p = int(r, u(6, 3), u(15, 12)), n = u("meter", "yard"), ns = `${n}s`, fence = r() < 0.5, g = fence ? 2 * (w + h) * k * p : w * k * h * k * p;
  return nq(l, fence ? form(r, `A fence costs $${p} for each ${n}. How many dollars is it all around this garden?`, `How many dollars does a fence around this garden cost, at $${p} for each ${n}?`) : form(r, `Stone costs $${p} for each square ${n}. How many dollars is it for this whole patio?`, `At $${p} for each square ${n}, how many dollars does it cost to cover this patio?`), g, fence ? [[2 * (w + h) * p, `Each space is ${k} ${ns}, not 1.`], [(w + h) * k * p, "The fence goes around all four sides."], [w * h * k * k * p, "That is the price for the area."], [2 * (w + h) * k, "That is the length of the fence, not its price."], [2 * (w + h + 1) * k * p, "One side is a space too long."], [2 * (w + h + 2) * k * p, "Both sides are a space too long."]] : [[w * h * p, `Each space is ${k} ${ns}, not 1.`], [w * h * k * p, `Both sides are in spaces of ${k} ${ns}.`], [2 * (w + h) * k * p, "That is the price for a fence around it."], [w * h * k * k, "That is the area, not its price."], [(w + 1) * h * k * k * p, "One side is a space too long."], [w * (h + 1) * k * k * p, "One side is a space too long."], [(w + 1) * (h + 1) * k * k * p, "Both sides are a space too long."]], fence ? `The sides are ${w * k} and ${h * k} ${ns}, and the way around is ${2 * (w + h) * k}. ${2 * (w + h) * k} ${X} ${p} = ${cm(g)}.` : `The sides are ${w * k} and ${h * k} ${ns}, and the area is ${cm(w * k * h * k)}. ${cm(w * k * h * k)} ${X} ${p} = ${cm(g)}.`, 1, q4([], 1, c, scale(`${k}${NB}${ns}`)));
};

// ======================= chapters =======================
const QZ = {
  gi: Q6(gA, gB, gC, gD, gE, gF), oi: Q6(oA, oB, oC, oD, oE, oF), ci: Q6(kA, kB, kC, kD, kE, kF), ui: Q6(uA, uB, uC, uD, uE, uF),
  rl: Q6(rA, rB, rC, rD, rE, rF), cr: Q6(cA, cB, cC, cD, cE, cF), cw: Q6(wA, wB, wC, wD, wE, wF), cl: Q6(lA, lB, lC, lD, lE, lF), cd: Q6(nA, nB, alt(nC, nT), nD, nE, nF),
  ua: Q6(aA, aB, aC, aD, aE, aF), av: Q6(bA, bB, bC, bD, bE, bF), aw: Q6(sA, sB, sC, sD, sE, sF), ia: Q6(iA, iB, iC, iD, iE, iF),
  ob: Q6(mA, mB, mC, mD, mE, mF), gp: Q6(pA, pB, pC, pD, pE, pF), rp: Q6(fA, fB, fC, fD, fE, fF), qu: Q6(dA, dB, dC, dD, dE, dF), dp: Q6(vA, vB, vC, vD, vE, vF),
  dm: Q6(tA, tB, tC, tD, tE, tF), dt: Q6(eA, eB, eC, eD, eE, eF), di: Q6(cA1, cB1, cC1, cD1, cE1, cF1),
  gq: Q6(jA, jB, jC, jD, jE, jF), ap: Q6(zA, zB, zC, zD, zE, zF),
};
const IM: Record<keyof typeof QZ, IntroPart[]> = {
  gi: I("Find the step first", "Integers are 0, the counting numbers and their opposites. On a horizontal number line, negative integers are to the left of 0. On a vertical one, they are below 0. First find the step from mark to mark: look at two written numbers and count the spaces between them. Then count the steps from 0 to the point. A point in the middle between two marks is half a step farther. If you draw a line yourself, choose a step that goes evenly into all your numbers, so that each one gets its own mark. A greater step makes the line shorter.", "With a step of 7, the third mark to the left of 0 is −21."),
  oi: I("The other side of 0", "Two integers are opposites if they are equally far from 0, on different sides. 0 is its own opposite. A minus sign in front means \"the opposite of\". So −n is not always negative: if n is less than 0, then −n is greater than 0. With several minus signs, take the opposite again and again. An even number of minus signs ends at a positive number, an odd number at a negative one. Two opposites are twice as far from each other as each is from 0. An opposite change brings you back to the start.", "The opposite of −1,000 is 1,000, and they are 2,000 units apart."),
  ci: I("Right is greater", "On a horizontal number line, the number farther to the right is greater. So every negative integer is less than 0 and less than every positive one. Of two negative integers, the one nearer to 0 is greater, even if its digits look smaller. Never compare only the digits without the signs. To order integers, first put the negative ones in order, starting with the one farthest from 0, then 0, then the positive ones. If you count the integers between two numbers, do not count the two ends, but do count 0. Opposites turn the order around.", "−1,002 < −1,001 < 0 < 1,000"),
  ui: I("What does 0 mean?", "Integers describe amounts that go in two directions: above and below, won and lost, before and after, paid in and taken out. First ask what 0 means. It can be the sea level, the start, a goal, or an average. Numbers above it are positive, and numbers below it are negative. To find the real amount again, go from the number that 0 stands for, up or down. With many changes, put all the positive ones together and all the negative ones together, and then compare. If two places are on different sides of 0, add their distances from 0.", "If 0 means 1,000 visitors, then −1 means 999 visitors."),
  rl: I("Count parts from 0", "A rational number can be written as a fraction. Every rational number has its place on the number line, also between the integers. Count into how many equal parts each whole is cut: that is the denominator. Then count the parts from 0. For a negative number go to the left. −1 1/7 is one whole and one part more to the left, so it lies between −2 and −1, near −1. Be careful: do not count to the right from −2. If a whole has 5 parts, each one is 0.2; with 10 parts it is 0.1. For the middle between two points, count the parts between them and take half.", "−9/7 is −1 2/7: nine parts to the left of 0."),
  cr: I("One way to write them", "To compare fractions, decimals and mixed numbers, write them in one way: all as decimals, or all with a common denominator. Then look at the signs. A negative number is always less than a positive one. Of two negative numbers, the one farther from 0 is less. So the order of the negative numbers is the other way around than without their signs. For decimals, compare place by place, and write zeros at the end if you need them. A number between two others is greater than the first one and less than the second.", "7/11 is greater than 6/11, so −7/11 is less than −6/11."),
  cw: I("What does \"less\" mean here?", "In a story, first find out what 0 is: the surface of the water, sea level, a record, or no change. Then translate the question. Deepest and coldest ask for the least number. Nearest to the surface, among places below it, asks for the greatest number. In a race the shortest time wins, so the least difference from the record is the best. The greatest loss is the negative number farthest from 0; a gain is no loss at all. Fractions and decimals must be written in the same way before you compare them.", "−11 1/7 degrees is colder than −11 1/9 degrees."),
  cl: I("Read, then compare", "First count the parts of one whole, and then read each point from 0. On the number line, the numbers become greater from left to right. So you can compare without any rule: the point farther to the left shows the lesser number. All numbers between two points are greater than the left one and less than the right one. Decimals help to see if a number lies between two fractions. If you take the opposite of every number, the whole line turns around: the point farthest to the left has the greatest opposite.", "−1 5/7 is to the left of −1 4/7, so it is less."),
  cd: I("Boxes inside boxes", "Whole numbers are 0, 1, 2, 3 and so on. Integers are the whole numbers and the opposites of the counting numbers. Rational numbers are all numbers that can be written as a fraction of integers. So each box lies inside the next one: every whole number is an integer, and every integer is a rational number, but not the other way around. Before you decide about a fraction, divide. If nothing is left, it is an integer. A number is written in the smallest box in which it fits, and it also belongs to all boxes around.", "−77/7 is −11: an integer, but not a whole number."),
  ua: I("How far from 0?", "The absolute value of a number is its distance from 0 on the number line. We write it with two bars: |x|. A distance is never negative, so an absolute value is never less than 0. The number 0 is the only one with the absolute value 0. Two opposite numbers have the same absolute value, because they are equally far from 0. So if you only know the absolute value, there are two possible numbers. A number far to the left is small, but its absolute value is large. The distance between two points is something else.", "|−1,000| = 1,000 and |1,000| = 1,000"),
  av: I("The bars come first", "Work out what is between the bars first: write the distance from 0 without a minus sign. Then go on as usual, with products before sums. A minus sign inside the bars disappears, but a minus sign in front of the bars stays: it takes the opposite of the result. Fractions and decimals have absolute values, too: they are not rounded. In an equation with |x|, find the value of |x| first, using the opposite operation. Then remember that x can be on both sides of 0, so there are two numbers.", "−|−1,000| = −1,000, but |−1,000| = 1,000."),
  aw: I("Distances in stories", "A depth, a debt and a distance are told without a minus sign: they are absolute values. A diver at −200 is 200 below the surface. If two places are on different sides of 0, add their absolute values to find how far apart they are. If both are on the same side, subtract. A whole way there and back is the sum of all the absolute values, not the place where you stop. The largest debt belongs to the least balance. And the best result can be the one with the least absolute value, if 0 means exactly right.", "From −1,000 up to 0 and then to 1: 1,001 in all."),
  ia: I("Near 0 or far from 0", "|x| < 100 means that x is less than 100 units from 0. So x lies between −100 and 100. |x| > 100 means that x is more than 100 units from 0: it is either to the left of −100 or to the right of 100. The numbers with exactly this distance fit neither of them. When you compare, first work out all bars. A minus sign in front of the bars makes the value negative. A number can be less than another one and still have the greater absolute value. When you count integers around 0, count both sides, and 0 itself.", "−200 < 100, but |−200| > |100|"),
  ob: I("A map with numbers", "A coordinate plane is like a map. The first number of an ordered pair tells how far to go left or right from the origin; the second one tells how far to go down or up. Negative means left or down. First look at the axes: one space can be more or less than 1. To describe the way from one place to another, count the spaces across and then the spaces up or down. If another place becomes the new origin, only the ways from this place count, and every ordered pair on the map changes.", "On a map with spaces of 100, two spaces left and one up is (−200, 100)."),
  gp: I("Across, then up or down", "To graph an ordered pair, start at the origin. The first number is the x-coordinate: go right if it is positive, and left if it is negative. The second number is the y-coordinate: go up if it is positive, and down if it is negative. The order matters. If a coordinate is 0, the point lies on an axis. Coordinates can be fractions or decimals. Look at the scale: with four spaces for each whole, one space is a fourth. A pattern of points goes on with the same step across and the same step up or down.", "For (−1/7, 0) go one seventh to the left, and stay on the x-axis."),
  rp: I("A mirror on an axis", "When you reflect a point across an axis, its image is just as far behind the mirror. Across the x-axis, the point goes up or down to the other side: only the y-coordinate changes its sign. Across the y-axis it goes left or right: only the x-coordinate changes its sign. After both reflections, both signs have changed. A point on the mirror stays where it is. From a point to its image it is twice as far as to the mirror. A reflection across an axis never switches the two numbers.", "(100, −1/7) goes to (100, 1/7) across the x-axis."),
  qu: I("Four parts, four pairs of signs", "The two axes cut the plane into four quadrants. We count them from the upper right, against the clock. In Quadrant I both coordinates are positive. In Quadrant II, x is negative and y is positive. In Quadrant III both are negative. In Quadrant IV, x is positive and y is negative. So the signs alone tell the quadrant, also for fractions and decimals. A point with a 0 lies on an axis and in no quadrant. With letters, think of the signs: if a is negative, then −a is positive.", "(−1/7, −100) is in Quadrant III: left and down."),
  dp: I("Axes, origin, lines", "The x-axis is the horizontal number line, and the y-axis is the vertical one. They meet at the origin. On the x-axis every y-coordinate is 0, and on the y-axis every x-coordinate is 0. How far a point is from the x-axis is told by its y-coordinate; how far it is from the y-axis is told by its x-coordinate. A distance has no minus sign. Points with the same x-coordinate lie on one vertical line, and points with the same y-coordinate lie on one horizontal line.", "(100, −1/7) is 1/7 from the x-axis and 100 from the y-axis."),
  dm: I("From spaces to the real way", "On a map with a grid, count the spaces between two places, not the lines. If the places are on different sides of an axis, add their distances from the axis. Then look at the scale: multiply the number of spaces by the length of one space. A way with a corner has two parts: add them. If streets run only along the grid lines, the shortest way is the way across plus the way up or down. For the time, divide the length of the way by what is walked in one minute.", "11 spaces on a map with 100 for each space are 1,100 in real life."),
  dt: I("Use absolute values", "Two points with the same x-coordinate lie on a vertical line, and two points with the same y-coordinate on a horizontal one. The equal coordinate does not matter for the distance: look at the other one. If its signs are different, an axis lies between the points: add the two absolute values. If the signs are the same, subtract the lesser absolute value from the greater one. This also works with fractions and decimals. If you know the distance and one point, count from this point in the right direction.", "From (−100, 7) to (1,000, 7) it is 1,100 units."),
  di: I("North is up", "On most maps north is up, south is down, east is to the right, and west is to the left. East and west change the x-coordinate: east makes it greater, west makes it less. North and south change the y-coordinate: north makes it greater, south makes it less. To find the start of a way, go back in the opposite directions. Two opposite ways cancel each other out, so subtract them. If you look north and turn right, you look east; turn right again, and you look south.", "From (0, 0), 100 units west and 1 unit south lead to (−100, −1)."),
  gq: I("Corners and sides", "To draw a quadrilateral, graph its four corners and connect them in order. Two points with the same x-coordinate make a vertical side, and two with the same y-coordinate a horizontal side. Sides that go the same steps across and up are parallel and equal. A parallelogram has two pairs of parallel sides, a trapezoid only one. With four right angles it is a rectangle; if all sides are also equal, it is a square. Equal sides without right angles make a rhombus. Use the most exact name.", "A rectangle from (0, 0) to (100, 50) also has the corners (100, 0) and (0, 50)."),
  ap: I("Find the two sides first", "The sides of the rectangle are distances between corners. If two corners are on different sides of an axis, add their distances from it; on the same side, subtract. Look at the scale: a space can be more than 1 unit. For the perimeter add all four sides, or take 2 times the sum of length and width. For the area multiply length and width. If the area and one side are known, divide to find the other side. In a story, find the real lengths first, and then the price.", "With corners at −100 and 100 across, and 0 and 7 up, the area is 1,400."),
};
const { CH, CU } = makers(QZ, IM);
export const CHAPTERS: GkChapter[] = [
  CH("2.1.1", "gi"), CH("2.1.2", "oi"), CH("2.1.3", "ci"), CH("2.1.4", "ui"),
  CH("2.2.1", "rl"), CH("2.2.2", "cr"), CU("2.2.3", "cw"), CH("2.2.4", "cl"), CH("2.2.5", "cd"),
  CH("2.3.1", "ua"), CH("2.3.2", "av"), CU("2.3.3", "aw"), CH("2.3.4", "ia"),
  CH("2.4.1", "ob"), CH("2.4.2", "gp"), CH("2.4.3", "rp"), CH("2.4.4", "qu"), CH("2.4.5", "dp"),
  CU("2.5.1", "dm"), CH("2.5.2", "dt"), CH("2.5.3", "di"),
  CH("2.6.1", "gq"), CU("2.6.2", "ap"),
];
