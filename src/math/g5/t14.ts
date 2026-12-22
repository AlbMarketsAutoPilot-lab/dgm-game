// Math mode M9, Grade 5 Topic 14
// ==== Topic 14: Graph Points on the Coordinate Plane (Common Core 5.G.A.1, 5.G.A.2, 5.OA.B.3). New in the course: no grade
// below has a coordinate plane. Its parts and words, ordered pairs, places on a map and the way between them, points from
// directions, patterns and corners of a rectangle, tables of data and their points (scales, halfway marks), rules and two
// patterns that make ordered pairs, and line graphs (what a point means, the amount in each hour, further than the graph,
// a start that is not 0, two lines, a rest). 14.3.1 and 14.4.1 have units: Metric (centimeters, kilometers, liters,
// kilograms) and US (inches, miles, gallons, pounds), each with its own numbers. Introductions use numbers past the grid. ====
import { type GkChapter, int, pick, type Rnd, shuffled } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import type { CountPic } from "../../render/art-count";
import { by, C, type Cand, cm, form, type Gen, I, nq, Q6, re, type TCand, tq, who, X } from "./shared";

export type Pt = [number, number];
export type Plane = Extract<CountPic, { kind: "plane" }>;
/** one of two or three question types in the same place of the quiz */
export const alt = (...f: Gen[]): Gen => (rnd, level) => pick(rnd, f)(rnd, level);
export const NB = "\u00a0", GX = 10, GY = 6, AB = ["A", "B", "C", "D"];
export const op = ([x, y]: Pt) => `(${cm(x)},${NB}${cm(y)})`;
export const same = (a: Pt, b: Pt) => a[0] === b[0] && a[1] === b[1];
export const apart = (a: Pt, b: Pt) => Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])) >= 2;
const inG = ([x, y]: Pt) => x >= 0 && y >= 0 && x <= GX && y <= GY;
export const pl = (pts: [number, number, string?][], more: Partial<Plane> = {}): Partial<Question> => ({ pic: { kind: "plane", x: GX, y: GY, pts, ...more } });
export const lets = (pts: Pt[]) => pts.map(([x, y], i): [number, number, string] => [x, y, AB[i]]);
export const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const u = (n: number) => `${n} ${n === 1 ? "unit" : "units"}`;
const goTo = ([x, y]: Pt) => `Go ${x} right and ${y} up from (0,${NB}0).`;
/** a point of the grid whose two numbers are at least 2 apart (so that switching them is a clear mistake) */
const uneven = (rnd: Rnd, hi = GX): Pt => re(() => { const p: Pt = [int(rnd, 1, hi), int(rnd, 1, GY)]; return Math.abs(p[0] - p[1]) >= 2 ? p : undefined; });
/** n more points, none too near to another one */
export const more = (rnd: Rnd, have: Pt[], n: number, ok: (p: Pt) => boolean = () => true): Pt[] => {
  for (;;) {
    const l = [...have];
    for (let t = 0; l.length < have.length + n && t < 200; t++) { const p: Pt = [int(rnd, 1, GX), int(rnd, 1, GY)]; if (l.every((q) => apart(p, q)) && ok(p)) l.push(p); }
    if (l.length === have.length + n) return l;
  }
};
/** an ordered-pair answer: the slips that are other points, then points one unit off */
export const pq = (level: Level, q: string, a: Pt, cands: [Pt, string][], why: string, ex: Partial<Question> = {}, st: Pt = [1, 1]) => {
  const near: [Pt, string][] = [[[a[0] + st[0], a[1]], "That is one space too far right."], [[a[0], a[1] + st[1]], "That is one space too far up."], [[a[0] - st[0], a[1]], "That is one space too far left."]];
  return tq(level, q, op(a), [...cands, ...near].filter(([p]) => p[0] >= 0 && p[1] >= 0 && !same(p, a)).map(([p, t]): TCand => [op(p), t]), why, ex);
};
export const SW = "The two numbers are switched: the first number goes right, the second goes up.";

// ======================= 14.1.1: the parts of the plane, ordered pairs =======================
const PART: Record<"x" | "y" | "o", string> = { x: "The x-axis", y: "The y-axis", o: "The origin" };
const dName: Gen = (rnd, level) => {
  const m = pick(rnd, ["x", "y", "o"] as const);
  const T: TCand[] = [["The x-axis", "The x-axis goes across."], ["The y-axis", "The y-axis goes up."], ["The origin", `The origin is the point (0,${NB}0), where the axes meet.`], ["An ordered pair", `An ordered pair is two numbers, such as (40,${NB}30).`]];
  return tq(level, form(rnd, "What is the red part of the coordinate plane called?", "Which name belongs to the red part of the coordinate plane?"), PART[m], shuffled(rnd, T), { x: "It is the number line that goes across.", y: "It is the number line that goes up.", o: "It is the point where the two axes meet." }[m], pl([], { mark: m }));
};
const WORDS: [string, string][] = [["x-axis", "The number line going across"], ["y-axis", "The number line going up"], ["origin", "The point where the axes meet"], ["x-coordinate", "How far right a point is"], ["y-coordinate", "How far up a point is"]];
const dWord: Gen = (rnd, level) => {
  const w = pick(rnd, WORDS), rest = shuffled(rnd, WORDS.filter((x) => x !== w));
  return tq(level, form(rnd, `What is the ${w[0]} of a coordinate plane?`, `Which words tell what the ${w[0]} is?`), w[1], rest.map(([a, b]): TCand => [b, `That is the ${a}.`]), `The ${w[0]} is this: ${w[1][0].toLowerCase()}${w[1].slice(1)}.`);
};
const dCoord: Gen = (rnd, level) => {
  const p = uneven(rnd), i = int(rnd, 0, 1), a = p[i], b = p[1 - i], n = ["x", "y"];
  return nq(level, form(rnd, `What is the ${n[i]}-coordinate of point A?`, `Point A has two coordinates. What is its ${n[i]}-coordinate?`), a, [[b, `That is the ${n[1 - i]}-coordinate.`], [a + b, "That adds the two coordinates."]], `Point A is ${a} ${i ? "up" : "right"}, so its ${n[i]}-coordinate is ${a}.`, 1, pl([[p[0], p[1], "A"]]));
};
const dDist: Gen = (rnd, level) => {
  const p = uneven(rnd), i = int(rnd, 0, 1), a = p[i], b = p[1 - i];
  return nq(level, i ? form(rnd, "How many units above the x-axis is point A?", "How many units up from the x-axis is point A?") : form(rnd, "How many units to the right of the y-axis is point A?", "How many units is point A from the y-axis?"), a, [[b, `That is how far it is from the ${i ? "y" : "x"}-axis.`], [a + b, "That adds the way right and the way up."]], `Count the spaces ${i ? "up from the x-axis" : "right from the y-axis"}: ${a}.`, 1, pl([[p[0], p[1], "A"]]));
};
const dPair: Gen = (rnd, level) => {
  const p = uneven(rnd), l = shuffled(rnd, more(rnd, [p], 2)), k = l.indexOf(p), o = l[(k + 1) % 3];
  return pq(level, form(rnd, `Which ordered pair names point ${AB[k]}?`, `Where is point ${AB[k]}?`), p, [[[p[1], p[0]], SW], [o, `That is point ${AB[(k + 1) % 3]}.`], [[p[0], p[1] + 1], "That is one unit too far up."]], `Point ${AB[k]} is ${p[0]} right and ${p[1]} up.`, pl(lets(l)));
};
const dAxis: Gen = (rnd, level) => {
  const a = int(rnd, 2, 19), k = int(rnd, 0, 2), b = re(() => { const x = int(rnd, 2, 19); return x !== a ? x : undefined; }), p: Pt = k === 0 ? [a, 0] : k === 1 ? [0, a] : [a, b];
  const T: TCand[] = [["On the x-axis", "Points on the x-axis have 0 as their second number."], ["On the y-axis", "Points on the y-axis have 0 as their first number."], ["On neither axis", "A point with a 0 in its ordered pair is on an axis."], ["At the origin", `The origin is (0,${NB}0): both numbers are 0.`]];
  return tq(level, form(rnd, `Where on the coordinate plane is the point ${op(p)}?`, `Think of the point ${op(p)}. Where does it lie?`), T[k][0], [...(k === 2 ? shuffled(rnd, T) : [T[1 - k], ...shuffled(rnd, T.slice(2))])], [`It is ${a} right and 0 up.`, `It is 0 right and ${a} up.`, `It is ${a} right and ${b} up.`][k]);
};
const dMean: Gen = (rnd, level) => {
  const a = int(rnd, 2, 19), b = re(() => { const x = int(rnd, 2, 19); return x !== a ? x : undefined; }), i = int(rnd, 0, 1), [n, o] = i ? [b, a] : [a, b], d = ["right", "up"];
  return tq(level, form(rnd, `What does the ${n} in ${op([a, b])} tell you to do from the origin?`, `You graph ${op([a, b])} from the origin. What is the ${n} for?`), `Go ${n} units ${d[i]}`, [[`Go ${n} units ${d[1 - i]}`, `The ${n} is the ${i ? "second" : "first"} number.`], [`Go ${o} units ${d[1 - i]}`, `That is what the ${o} tells.`], [`Go ${o} units ${d[i]}`, `The number is ${n}, not ${o}.`]], `The first number goes right, the second goes up.`);
};
const dTwo: Gen = (rnd, level) => {
  const i = int(rnd, 0, 1), ax = ["x", "y"];
  const l = re(() => {
    const p = more(rnd, [], 4), pairs = (k: number) => p.flatMap((a, m) => p.slice(m + 1).filter((b) => a[k] === b[k])).length;
    return pairs(0) === 1 && pairs(1) === 1 ? p : undefined;
  });
  const all = [0, 1, 2, 3].flatMap((a) => [0, 1, 2, 3].filter((b) => b > a).map((b): Pt => [a, b])), nm = ([a, b]: Pt) => `${AB[a]} and ${AB[b]}`, hit = (k: number) => all.find(([a, b]) => l[a][k] === l[b][k])!;
  const r = hit(i), t = hit(1 - i);
  return tq(level, form(rnd, `Which two points have the same ${ax[i]}-coordinate?`, `Two of these points share their ${ax[i]}-coordinate. Which two?`), nm(r), [[nm(t), `They have the same ${ax[1 - i]}-coordinate.`], ...shuffled(rnd, all.filter((q) => q !== r && q !== t)).map((q): TCand => [nm(q), `Their ${ax[i]}-coordinates are ${l[q[0]][i]} and ${l[q[1]][i]}.`])], `Both have the ${ax[i]}-coordinate ${l[r[0]][i]}.`, pl(lets(l)));
};
const dFar: Gen = (rnd, level) => {
  const i = int(rnd, 0, 1), c = int(rnd, 2, i ? GX : GY), a = int(rnd, 1, 3), b = re(() => { const x = int(rnd, 4, i ? GY : GX); return x - a >= 3 ? x : undefined; });
  const f = (v: number): Pt => (i ? [c, v] : [v, c]), l = shuffled(rnd, [f(a), f(b)]);
  return nq(level, form(rnd, "How many units apart are points A and B?", "How long is the straight way from point A to point B, in units?"), b - a, [[b, `That is how far the ${i ? "higher" : "farther"} point is from the ${i ? "x" : "y"}-axis.`], [a + b, "That adds the coordinates; subtract them."], [b - a + 1, "That counts the points on the way, not the spaces."], [b - a - 1, "That counts only the points between them."]], `Both have the ${i ? "x" : "y"}-coordinate ${c}. Subtract the others: ${b} − ${a} = ${b - a}.`, 1, pl(lets(l)));
};
const dTrue: Gen = (rnd, level) => {
  const [a, b] = re(() => { const p: Pt = [int(rnd, 1, 19), int(rnd, 1, 19)]; return Math.abs(p[0] - p[1]) >= 2 ? p : undefined; });
  const hi = a < b ? "A" : "B", lo = a < b ? "B" : "A", up = rnd() < 0.5;
  const w = (s: string, t: string): TCand => [s, t];
  return tq(level, form(rnd, `Point A is at ${op([a, b])} and point B is at ${op([b, a])}. Which is true?`, `Compare point A at ${op([a, b])} and point B at ${op([b, a])}. Which is true?`),
    up ? `Point ${hi} is higher up` : `Point ${lo} is farther right`,
    [up ? w(`Point ${lo} is higher up`, "Compare the second numbers.") : w(`Point ${hi} is farther right`, "Compare the first numbers."), up ? w(`Point ${hi} is farther right`, "Compare the first numbers.") : w(`Point ${lo} is higher up`, "Compare the second numbers."), w("They are the same point", "The order of the two numbers matters.")],
    up ? `The second number tells how high: ${Math.max(a, b)} is more than ${Math.min(a, b)}.` : `The first number tells how far right: ${Math.max(a, b)} is more than ${Math.min(a, b)}.`);
};
const dClue: Gen = (rnd, level) => {
  const a = int(rnd, 3, 12);
  if (rnd() < 0.5) {
    const k = int(rnd, 2, 4), w = ["twice", "3 times", "4 times"][k - 2];
    return pq(level, `A point is ${u(a)} to the right of the y-axis. It is ${w} as far above the x-axis. Which ordered pair names it?`, [a, k * a], [[[k * a, a], SW], [[a, a + k], `"${cap(w)} as far" means multiply by ${k}.`], [[k * a, k * a], "Only the way up is multiplied."]], `Up: ${k} ${X} ${a} = ${k * a}.`);
  }
  const d = int(rnd, 2, 7);
  return pq(level, `A point is ${u(a)} above the x-axis. It is ${d} units farther from the y-axis than from the x-axis. Which ordered pair names it?`, [a + d, a], [[[a, a + d], SW], [[d, a], `It is ${d} units farther, not ${d} units away.`], [[a, a], "It is not equally far from both axes."]], `Right: ${a} + ${d} = ${a + d}. Up: ${a}.`);
};

// ======================= 14.1.2: places on a map =======================
const MAPS: [string, string[]][] = [
  ["a town", ["park", "zoo", "library", "pool", "bank", "museum", "market"]],
  ["a campsite", ["tent", "lake", "cave", "bridge", "tower", "well", "forest"]],
  ["a farm", ["barn", "pond", "gate", "mill", "garden", "stable", "well"]],
];
type Mp = { t: string; n: string[]; p: Pt[]; ex: Partial<Question> };
/** a map with places in different rows; the first points can be given */
const map = (rnd: Rnd, first: Pt[], n: number, ok: (p: Pt[]) => boolean = () => true): Mp => re(() => {
  const p = more(rnd, first, n - first.length);
  if (new Set(p.map((q) => q[1])).size < n || !ok(p)) return undefined;
  const [t, l] = pick(rnd, MAPS), nm = shuffled(rnd, l).slice(0, n);
  return { t, n: nm, p, ex: pl(p.map(([x, y], i): [number, number, string] => [x, y, cap(nm[i])])) };
});
const oAt: Gen = (rnd, level) => {
  const a = uneven(rnd, GY), m = map(rnd, [a, [a[1], a[0]]], 4);
  return tq(level, `The map shows ${m.t}. ${form(rnd, `What is at ${op(a)}?`, `Which place has the ordered pair ${op(a)}?`)}`, `The ${m.n[0]}`, [1, 2, 3].map((i): TCand => [`The ${m.n[i]}`, i === 1 ? SW : `The ${m.n[i]} is at ${op(m.p[i])}.`]), goTo(a), m.ex);
};
const oWhere: Gen = (rnd, level) => {
  const a = uneven(rnd), m = map(rnd, [a], 4);
  return pq(level, `The map shows ${m.t}. ${form(rnd, `Which ordered pair names the place of the ${m.n[0]}?`, `Where is the ${m.n[0]}?`)}`, a, [[[a[1], a[0]], SW], [m.p[1], `That is the ${m.n[1]}.`], [[a[0] + 1, a[1]], "That is one unit too far right."]], `The ${m.n[0]} is ${a[0]} right and ${a[1]} up.`, m.ex);
};
const dir = (d: Pt, j = ", ") => `${Math.abs(d[0])} ${d[0] > 0 ? "right" : "left"}${j}${Math.abs(d[1])} ${d[1] > 0 ? "up" : "down"}`;
const step = (rnd: Rnd): Pt => re(() => { const d: Pt = [int(rnd, -6, 6), int(rnd, -4, 4)]; return d[0] && d[1] && Math.abs(d[0]) !== Math.abs(d[1]) ? d : undefined; });
const oMove: Gen = (rnd, level) => {
  const n = who(rnd);
  const [m, d, e] = re(() => { const m = map(rnd, [], 4), d = step(rnd), e: Pt = [m.p[0][0] + d[0], m.p[0][1] + d[1]]; return inG(e) && e[0] > 0 && e[1] > 0 ? [m, d, e] as const : undefined; }), a = m.p[0];
  const c: [Pt, string][] = [[[a[0] - d[0], a[1] + d[1]], `That goes ${d[0] > 0 ? "left" : "right"}, not ${d[0] > 0 ? "right" : "left"}.`], [[a[0] + d[0], a[1] - d[1]], `That goes ${d[1] > 0 ? "down" : "up"}, not ${d[1] > 0 ? "up" : "down"}.`], [[a[0] + d[1], a[1] + d[0]], "That mixes up the two steps."], [[e[1], e[0]], SW], [a, "That is the start."]];
  return pq(level, `${n} is at the ${m.n[0]} and walks ${dir(d, " and ")}. At which point is ${n} then?`, e, c, `Start at ${op(a)}. First number: ${a[0]} ${d[0] > 0 ? "+" : "−"} ${Math.abs(d[0])} = ${e[0]}. Second number: ${a[1]} ${d[1] > 0 ? "+" : "−"} ${Math.abs(d[1])} = ${e[1]}.`, m.ex);
};
const oPath: Gen = (rnd, level) => {
  const m = map(rnd, [], 4, (p) => { const x = Math.abs(p[1][0] - p[0][0]), y = Math.abs(p[1][1] - p[0][1]); return x > 0 && x !== y; }), [a, b] = m.p, d: Pt = [b[0] - a[0], b[1] - a[1]];
  const sg = (v: number, w: number) => (w > 0 ? Math.abs(v) : -Math.abs(v));
  return tq(level, form(rnd, `How do you get from the ${m.n[0]} to the ${m.n[1]} on the grid lines?`, `Which way goes from the ${m.n[0]} to the ${m.n[1]} on the grid lines?`), dir(d), shuffled(rnd, [[dir([-d[0], -d[1]]), `That is the way back, from the ${m.n[1]} to the ${m.n[0]}.`], [dir([sg(d[1], d[0]), sg(d[0], d[1])]), "That mixes up the way across and the way up or down."], [dir(b), `That is the way from the origin, not from the ${m.n[0]}.`], [dir([-d[0], d[1]]), "Look again: left or right?"]] as TCand[]).filter(([o]) => o !== dir(d)), `From ${op(a)} to ${op(b)}: ${dir(d)}.`, m.ex);
};
const way = (a: Pt, b: Pt) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);
const oTrip: Gen = (rnd, level) => {
  const m = map(rnd, [], 4, (p) => way(p[0], p[1]) + way(p[1], p[2]) > way(p[0], p[2])), [a, b, c] = m.p, d = way(a, b), e = way(b, c), n = who(rnd);
  return nq(level, `${form(rnd, "On the grid lines, how many units is it", `${n} walks on the grid lines. How many units is it`)} from the ${m.n[0]} to the ${m.n[1]}, and then to the ${m.n[2]}?`, d + e, [[d, `That is only the way to the ${m.n[1]}.`], [e, `That is only the way from the ${m.n[1]} to the ${m.n[2]}.`], [way(a, c), `That leaves out the ${m.n[1]}.`], [d + e + 1, "Count the spaces, not the points."], [d + e + 2, "That is 2 units too long."]], `To the ${m.n[1]}: ${d} units. To the ${m.n[2]}: ${e} units. ${d} + ${e} = ${d + e}.`, 1, m.ex);
};
const oNear: Gen = (rnd, level) => {
  const m = map(rnd, [], 5, (p) => { const w = p.slice(1).map((q) => way(p[0], q)); return new Set(w).size === 4; }), w = m.p.map((q) => way(m.p[0], q)), i = w.indexOf(Math.min(...w.slice(1)), 1);
  return tq(level, `On the grid lines, which place is ${form(rnd, `the nearest to the ${m.n[0]}`, `the fewest units from the ${m.n[0]}`)}?`, `The ${m.n[i]}`, [1, 2, 3, 4].filter((k) => k !== i).map((k): TCand => [`The ${m.n[k]}`, `The ${m.n[k]} is ${w[k]} units away.`]), `It is only ${u(w[i])} away.`, m.ex);
};
const oHalf: Gen = (rnd, level) => {
  const m = map(rnd, [], 4, (p) => { const x = Math.abs(p[1][0] - p[0][0]), y = Math.abs(p[1][1] - p[0][1]), q: Pt = [(p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2]; return x % 2 === 0 && y % 2 === 0 && x + y >= 4 && p.every((r) => !same(r, q)); });
  const [a, b] = m.p, h: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], dx = Math.abs(a[0] - b[0]), dy = Math.abs(a[1] - b[1]);
  const mid = (i: number) => (a[i] === b[i] ? `${a[i]} stays` : `${h[i]} is halfway from ${Math.min(a[i], b[i])} to ${Math.max(a[i], b[i])}`);
  return pq(level, `A new sign goes exactly halfway between the ${m.n[0]} and the ${m.n[1]}. ${form(rnd, "Which ordered pair names its place?", "At which point does it go?")}`, h, [[[h[1], h[0]], SW], [[dx / 2, dy / 2], "That is half the way, but it starts at the origin."], [[dx, dy], "That is how far apart they are."], [a, `That is the ${m.n[0]} itself.`]], `First number: ${mid(0)}. Second number: ${mid(1)}.`, m.ex);
};

// ======================= 14.2.1: graph points =======================
const gWhich: Gen = (rnd, level) => {
  const [p, l] = re(() => {
    const p = uneven(rnd, GY), a: Pt = [p[0], int(rnd, 1, GY)], b: Pt = [int(rnd, 1, GX), p[1]], l = [p, [p[1], p[0]] as Pt, a, b];
    return l.every((q, i) => l.slice(i + 1).every((r) => apart(q, r))) ? [p, l] as const : undefined;
  });
  const s = shuffled(rnd, [...l]), k = s.indexOf(p);
  return tq(level, form(rnd, `Which point is at ${op(p)}?`, `Which point shows the ordered pair ${op(p)}?`), `Point ${AB[k]}`, s.map((q, i): TCand => [`Point ${AB[i]}`, same(q, [p[1], p[0]]) ? SW : `Point ${AB[i]} is at ${op(q)}.`]), goTo(p), pl(lets(s)));
};
const gHow: Gen = (rnd, level) => {
  const p: Pt = rnd() < 0.3 ? pick(rnd, [[0, int(rnd, 3, 19)], [int(rnd, 3, 19), 0]] as Pt[]) : re(() => { const q: Pt = [int(rnd, 2, 19), int(rnd, 2, 19)]; return q[0] !== q[1] ? q : undefined; }), [a, b] = p;
  return tq(level, form(rnd, `How do you graph ${op(p)}? Start at the origin.`, `You start at the origin. Which way takes you to ${op(p)}?`), `${a} right, then ${b} up`, [[`${a} up, then ${b} right`, "The two numbers are switched."], [`${b} right, then ${a} up`, "The two numbers are switched."], a && b ? [`${a + b} right, then ${b} up`, "Do not add the numbers."] : [`${a + b} right, then ${a + b} up`, "The 0 means: do not move that way."]], "The first number goes right, the second goes up.");
};
const ERR: [string, Pt][] = [["One unit too far right", [1, 0]], ["One unit too far up", [0, 1]], ["One unit too far left", [-1, 0]], ["One unit too low", [0, -1]]];
const gErr: Gen = (rnd, level) => {
  const n = who(rnd), p = re(() => { const q = uneven(rnd, GY); return q[0] > 1 && q[1] > 1 && q[1] < GY && q[0] !== q[1] ? q : undefined; }), sw = rnd() < 0.4, L = "The numbers are switched", e = pick(rnd, ERR);
  const d: Pt = sw ? [p[1], p[0]] : [p[0] + e[1][0], p[1] + e[1][1]], at = (t: Pt): Pt => [p[0] + t[0], p[1] + t[1]];
  const c = shuffled(rnd, ERR.filter((x) => sw || x !== e)).map(([t, x]): TCand => [t, `That would be at ${op(at(x))}.`]);
  return tq(level, form(rnd, `${n} wants to graph ${op(p)} and draws point P. What is the mistake?`, `Point P should be at ${op(p)}, but ${n} drew it here. What is the mistake?`), sw ? L : e[0], sw ? c : [[L, `Switched, it would be at ${op([p[1], p[0]])}.`], ...c], `Point P is at ${op(d)}, not at ${op(p)}.`, pl([[d[0], d[1], "P"]]));
};
const gNext: Gen = (rnd, level) => {
  const [a, d] = re(() => { const a: Pt = [int(rnd, 1, 4), int(rnd, 1, GY)], d: Pt = [int(rnd, 1, 3), int(rnd, -2, 2)]; return d[1] && a[0] + 3 * d[0] <= GX && a[1] + 3 * d[1] <= GY && a[1] + 3 * d[1] >= 1 ? [a, d] as const : undefined; });
  const p = [0, 1, 2, 3].map((k): Pt => [a[0] + k * d[0], a[1] + k * d[1]]);
  return pq(level, form(rnd, "Points A, B, and C make a pattern. Which ordered pair comes next?", "From A to B to C, each step is the same. Which ordered pair comes after C?"), p[3], [[[p[2][0] + d[0], p[2][1]], "Each step goes up or down too."], [[p[2][0], p[2][1] + d[1]], "Each step goes right too."], [[p[3][1], p[3][0]], SW], [[p[3][0] + d[0], p[3][1] + d[1]], "That is two steps after C."]], `Each step is ${dir(d, " and ")}. From C at ${op(p[2])} you come to ${op(p[3])}.`, pl(lets(p.slice(0, 3))));
};
const gCorner: Gen = (rnd, level) => {
  const [x1, x2, y1, y2] = re(() => { const x1 = int(rnd, 1, 6), x2 = int(rnd, x1 + 2, GX), y1 = int(rnd, 1, 4), y2 = int(rnd, y1 + 2, GY); return x2 - x1 !== y2 - y1 ? [x1, x2, y1, y2] : undefined; });
  const all: Pt[] = [[x1, y1], [x1, y2], [x2, y1], [x2, y2]], a = pick(rnd, all), l = shuffled(rnd, all.filter((q) => q !== a)), o = l.find((q) => q[0] !== a[0] && q[1] !== a[1])!, k = l.indexOf(o);
  return pq(level, form(rnd, "Points A, B, and C are three corners of a rectangle. Which ordered pair is the fourth corner?", "A rectangle has the corners A, B, and C. At which point is its fourth corner?"), a, [[[a[1], a[0]], SW], [o, `That is corner ${AB[k]}, which is there already.`], [[a[0], Math.abs(y2 - y1)], "The second number is not the length of a side."], [[x2 - x1, a[1]], "The first number is not the length of a side."]], `It is ${a[0]} right, like ${AB[l.findIndex((q) => q[0] === a[0])]}, and ${a[1]} up, like ${AB[l.findIndex((q) => q[1] === a[1])]}.`, pl(lets(l)));
};
const gRect: Gen = (rnd, level) => {
  const [x1, w, y1, h] = re(() => { const r = [int(rnd, 1, 12), int(rnd, 4, 15), int(rnd, 1, 12), int(rnd, 3, 12)]; return r[1] !== r[3] ? r : undefined; }), x2 = x1 + w, y2 = y1 + h;
  const q = `A rectangle has its corners at ${op([x1, y1])}, ${op([x2, y1])}, ${op([x2, y2])}, and ${op([x1, y2])}.`, sd = `One side is ${x2} − ${x1} = ${w} units, the other is ${y2} − ${y1} = ${h} units.`;
  if (rnd() < 0.5) return nq(level, `${q} What is its perimeter, in units?`, 2 * (w + h), [[w + h, "That is only two of the four sides."], [w * h, "That is the area."], [2 * (x2 + y2), "That uses the coordinates as if they were lengths."], [2 * w + h, "That leaves out one side."]], `${sd} 2 ${X} ${w} + 2 ${X} ${h} = ${2 * (w + h)}.`);
  return nq(level, `${q} What is its area, in square units?`, w * h, [[2 * (w + h), "That is the perimeter."], [x2 * y2, "That uses the coordinates as if they were lengths."], [w + h, "That adds the sides; multiply them."], [w * h + w, "That is one row too many."], [w * h - w, "That is one row too few."]], `${sd} ${w} ${X} ${h} = ${w * h}.`);
};
const gShift: Gen = (rnd, level) => {
  const [t, d] = re(() => {
    const t = more(rnd, [], 3), d = step(rnd), [a, b, c] = t, ar = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]));
    return ar >= 8 && t.every((p) => inG([p[0] + d[0], p[1] + d[1]])) ? [t, d] as const : undefined;
  }), k = int(rnd, 0, 2), p = t[k], e: Pt = [p[0] + d[0], p[1] + d[1]], S = d.map((v) => (v > 0 ? "+" : "−"));
  return pq(level, `${form(rnd, "The whole triangle moves", "Slide the whole triangle")} ${dir(d, " and ")}. Which ordered pair names the new corner ${AB[k]}?`, e, [[[p[0] - d[0], p[1] - d[1]], "That moves it the other way."], [[p[0] + d[1], p[1] + d[0]], "That mixes up the two moves."], [[e[1], e[0]], SW], [p, `That is where corner ${AB[k]} is now.`]], `Corner ${AB[k]} is at ${op(p)}. ${p[0]} ${S[0]} ${Math.abs(d[0])} = ${e[0]} and ${p[1]} ${S[1]} ${Math.abs(d[1])} = ${e[1]}.`, pl(lets([...t]), { loop: [...t] }));
};

// ======================= 14.3.1: tables of data =======================
let US = false;
const t = (m: string, us: string) => (US ? us : m);
/** `m`: the greatest scale that gives sensible amounts */
type Dx = { xh: string; yh: string; m: number; s: (n: string) => string; up?: true };
const DX = (): Dx[] => [
  { xh: "Day", yh: "Pages", m: 10, s: (n) => `the pages ${n} reads each day` },
  { xh: "Game", yh: "Points", m: 10, s: (n) => `the points ${n} scores in each game` },
  { xh: "Day", yh: "Visitors", m: 50, s: () => "the visitors of a small museum each day" },
  { xh: "Day", yh: t("Kilometers", "Miles"), m: 10, s: (n) => `the ${t("kilometers", "miles")} ${n} rides each day` },
  { xh: "Week", yh: t("Centimeters", "Inches"), m: 10, s: () => "the height of a plant after each week", up: true },
  { xh: "Hour", yh: t("Liters", "Gallons"), m: 50, s: () => "the water in a tank after each hour", up: true },
];
type Dt = { c: Dx; w: string; s: number; r: Pt[]; head: string; tab: Plane["tab"]; ax: Partial<Plane> };
/** 5 rows; the second numbers are multiples of the scale `s` (and row `half`, if given, lies halfway between two marks) */
const data = (rnd: Rnd, S = [2, 5, 10, 20], half = -1): Dt => {
  const c = pick(rnd, DX().filter((c) => c.m >= Math.min(...S))), s = pick(rnd, S.filter((s) => s <= c.m)), xs = shuffled(rnd, [1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 5).sort((a, b) => a - b);
  let js = shuffled(rnd, [1, 2, 3, 4, 5, 6]).slice(0, 5);
  if (c.up) js.sort((a, b) => a - b);
  if (half >= 0) js = js.map((j, i) => (i === half ? j - 0.5 : j));
  const r = xs.map((x, i): Pt => [x, js[i] * s]);
  if (r.some(([x, y]) => x === y)) return data(rnd, S, half);
  const head = `The table shows ${c.s(who(rnd))}.`;
  return { c, w: c.xh.toLowerCase(), s, r, head, tab: { head: [c.xh, c.yh], rows: r }, ax: { x: 8, y: GY, sy: s, xl: c.xh, yl: c.yh } };
};
const only = (d: Dt, ask?: Pt): Partial<Question> => ({ pic: { kind: "plane", x: 0, y: 0, bare: true, tab: { ...d.tab!, ...(ask ? { ask } : {}) } } });
const grid = (d: Dt, pts: [number, number, string?][], ask?: Pt): Partial<Question> => ({ pic: { kind: "plane", ...(d.ax as { x: number; y: number }), pts, tab: { ...d.tab!, ...(ask ? { ask } : {}) } } });
const other = (rnd: Rnd, d: Dt, i: number) => d.r[pick(rnd, [0, 1, 2, 3, 4].filter((k) => k !== i))];
const tPair: Gen = (rnd, level) => {
  const d = data(rnd), i = int(rnd, 0, 4), [x, y] = d.r[i], o = d.r[i ? i - 1 : 1];
  return pq(level, `${d.head} ${form(rnd, `Which ordered pair do you graph for ${d.w} ${x}?`, `Which point on a graph stands for ${d.w} ${x}?`)}`, [x, y], [[[y, x], SW], [[x, o[1]], `That number belongs to ${d.w} ${o[0]}.`], [[o[0], y], `That is ${d.w} ${o[0]}, not ${d.w} ${x}.`]], `${d.c.xh} ${x} goes first, then the number beside it, ${y}.`, only(d));
};
const tPoint: Gen = (rnd, level) => {
  const [d, i, l] = re(() => {
    const d = data(rnd), i = int(rnd, 0, 4), [x, y] = d.r[i], a = other(rnd, d, i), b = other(rnd, d, i), l: Pt[] = [[x, y], [x, a[1]], [b[0], y], a];
    return l.every((p, k) => l.slice(k + 1).every((q) => !same(p, q))) ? [d, i, l] as const : undefined;
  }), s = shuffled(rnd, [...l]), k = s.indexOf(l[0]), [x, y] = d.r[i];
  return tq(level, `${d.head} ${form(rnd, `Which point of the graph is right for ${d.w} ${x}?`, `Which point shows ${d.w} ${x} on the graph?`)}`, `Point ${AB[k]}`, s.map(([a, b], j): TCand => [`Point ${AB[j]}`, a === x ? `Point ${AB[j]} is above ${x}, but it shows ${b}, not ${y}.` : `Point ${AB[j]} is above ${a}: that is ${d.w} ${a}.`]), `Go right to ${x}, then up to ${y}.`, grid(d, s.map(([a, b], j): [number, number, string] => [a, b, AB[j]])));
};
const tMiss: Gen = (rnd, level) => {
  const d = data(rnd), i = int(rnd, 0, 4), [x, y] = d.r[i], o = other(rnd, d, i);
  return pq(level, `${d.head} ${form(rnd, "One of its points is missing on the graph. Which one?", "Which ordered pair of the table is not on the graph yet?")}`, [x, y], [[o, "This point is on the graph already."], [[y, x], SW], [[x, o[1]], `The table has another number for ${d.w} ${x}.`]], `The graph has no point above ${x}, and the table says ${y} for ${d.w} ${x}.`, grid(d, d.r.filter((_, k) => k !== i)));
};
const tWrong: Gen = (rnd, level) => {
  const [d, i, bad] = re(() => { const d = data(rnd), i = int(rnd, 0, 4), [x, y] = d.r[i], b = y + pick(rnd, [-2, -1, 1, 2]) * d.s; return b > 0 && b <= GY * d.s && b !== x ? [d, i, b] as const : undefined; }), [x, y] = d.r[i], o = other(rnd, d, i);
  return pq(level, `${d.head} One point of the graph is wrong. ${form(rnd, "Where should it be?", "Which ordered pair is right for it?")}`, [x, y], [[[x, bad], "That is where the wrong point is now."], [[y, x], SW], [o, "This point is on the graph already, and it is right."]], `Above ${x} the point shows ${bad}, but the table says ${y}.`, grid(d, d.r.map((p, k): Pt => (k === i ? [x, bad] : p))));
};
const tRead: Gen = (rnd, level) => {
  const i = int(rnd, 0, 4), d = data(rnd, [4, 10, 20], i), [x, y] = d.r[i], lo = y - d.s / 2, hi = y + d.s / 2;
  return nq(level, `${d.head} ${form(rnd, "Use the graph to find the missing number.", "What number is missing? Read it from the graph.")}`, y, [[lo, "The point is above that mark."], [hi, "The point is below that mark."], [lo + 1, `Half a space is ${d.s / 2}, not 1.`], [y + d.s, "That is one space too high."], [y - d.s, "That is one space too low."]], `The point above ${x} is halfway from ${lo} to ${hi}: ${y}.`, d.s / 2, grid(d, d.r, [i, 1]));
};
const tScale: Gen = (rnd, level) => {
  const c = pick(rnd, DX()), a = int(rnd, 4, 12), k = 8, mx = int(rnd, k * (a - 1) + 1, k * a), xs = [1, 2, 3, 4, 5];
  let ys = re(() => { const l = shuffled(rnd, [mx, ...[1, 2, 3, 4].map(() => int(rnd, 6, mx - 1))]); return new Set(l).size === 5 ? l : undefined; });
  if (c.up) ys = [...ys].sort((p, q) => p - q);
  const d: Dt = { c, w: "", s: 1, r: xs.map((x, i): Pt => [x, ys[i]]), head: `The table shows ${c.s(who(rnd))}.`, tab: undefined, ax: {} }; d.tab = { head: [c.xh, c.yh], rows: d.r };
  return nq(level, `${d.head} The y-axis has ${k} equal spaces. What is the least whole number each space can count, so that every point fits?`, a, [[a - 1, `${k} spaces of ${a - 1} go up to ${k * (a - 1)} only.`], [a + 1, `${a + 1} fits too, but it is not the least.`], [k, "That is the number of spaces."], [a + 2, `${a + 2} fits too, but it is not the least.`], [a - 2, `${k} spaces of ${a - 2} go up to ${k * (a - 2)} only.`]], `The greatest number is ${mx}, and ${k} ${X} ${a} = ${k * a}.`, 1, only(d));
};
const tBetween: Gen = (rnd, level) => {
  const i = int(rnd, 0, 4), d = data(rnd, [10, 20, 30, 50], i), [x, y] = d.r[i], lo = y - d.s / 2, hi = y + d.s / 2;
  return tq(level, `${d.head} Each space of the y-axis stands for ${d.s}. How high does the point for ${d.w} ${x} go?`, `Halfway from ${lo} to ${hi}`, [[`On the mark ${hi}`, `${y} is less than ${hi}.`], [`On the mark ${lo}`, `${y} is more than ${lo}.`], [`Halfway from ${hi} to ${hi + d.s}`, `That would be ${hi + d.s / 2}.`]], `The table says ${y}, and half a space is ${d.s / 2}.`, only(d));
};

// ======================= 14.3.2: rules, tables and graphs =======================
type Ru = { k: number; c: number };
const f = (r: Ru, x: number) => r.k * x + r.c;
const rt = (r: Ru) => `y = ${r.k === 1 ? "x" : `${r.k} ${X} x`}${r.c ? ` + ${r.c}` : ""}`.replace(/ /g, NB); // on one line
const calc = (r: Ru, x: number) => `${r.k === 1 ? x : `${r.k} ${X} ${x}`}${r.c ? ` + ${r.c}` : ""} = ${f(r, x)}`;
const small = (rnd: Rnd): Ru => (rnd() < 0.55 ? { k: int(rnd, 2, 9), c: 0 } : { k: 1, c: int(rnd, 2, 3) });
const XY: [string, string] = ["x", "y"];
/** a rule's table and its graph: multiples go up in spaces of the factor */
const rg = (r: Ru, rows: Pt[], pts: [number, number, string?][], ask?: Pt): Partial<Question> => ({ pic: { kind: "plane", x: 8, y: GY, ...(r.k > 1 ? { sy: r.k } : {}), pts, tab: { head: XY, rows, ...(ask ? { ask } : {}) } } });
const xsFor = (rnd: Rnd, r: Ru, n = 4) => shuffled(rnd, r.k > 1 ? [1, 2, 3, 4, 5, 6] : Array.from({ length: GY - r.c }, (_, i) => i + 1)).slice(0, n).sort((a, b) => a - b);
const rOut: Gen = (rnd, level) => {
  const r = small(rnd), xs = xsFor(rnd, r), i = int(rnd, 1, xs.length - 1), rows = xs.map((x): Pt => [x, f(r, x)]), [x, y] = rows[i];
  return nq(level, form(rnd, `The rule is ${rt(r)}. Which number is missing in the table?`.replace("Which", "What"), `Complete the table with the rule ${rt(r)}. What is the missing number?`), y, [r.k > 1 ? [x + r.k, `That adds ${r.k}; the rule says multiply.`] : [x * r.c, `That multiplies by ${r.c}; the rule says add.`], [rows[i - 1][1], "That is the number above it."], [x, "That is x, not y."], [y + r.k + (r.k > 1 ? 0 : 1), "That is too much."]] as Cand[], `Put ${x} in place of x: ${calc(r, x)}.`, 1, rg(r, rows, rows.filter((_, k) => k !== i), [i, 1]));
};
const rPoint: Gen = (rnd, level) => {
  const r: Ru = rnd() < 0.5 ? { k: int(rnd, 3, 9), c: 0 } : { k: 1, c: int(rnd, 6, 19) }, x = int(rnd, 4, 12), y = f(r, x);
  return pq(level, form(rnd, `Which ordered pair fits the rule ${rt(r)}?`, `You graph points with the rule ${rt(r)}. Which point is one of them?`), [x, y], [[[y, x], "The numbers are switched: here y must be the greater one."], r.k > 1 ? [[x, x + r.k], `That adds ${r.k}; the rule says multiply.`] : [[x, x * r.c], `That multiplies by ${r.c}; the rule says add.`], [[x, y + r.k], "The second number is too great."]], `${calc(r, x)}.`);
};
const ORD = ["", "first", "second", "third", "fourth", "fifth", "sixth"];
const two = (a: number, b: number) => `Pattern x: start at 0, add ${a} each time. Pattern y: start at 0, add ${b} each time.`;
const rTwo: Gen = (rnd, level) => {
  const [a, b] = re(() => { const p = [int(rnd, 2, 9), int(rnd, 2, 12)]; return p[0] !== p[1] ? p : undefined; }), n = int(rnd, 4, 6), x = a * (n - 1), y = b * (n - 1), l = (v: number) => Array.from({ length: n }, (_, i) => v * i).join(", ");
  return pq(level, `${two(a, b)} ${form(rnd, `Which ordered pair do the ${ORD[n]} numbers make?`, `Put the ${ORD[n]} numbers together. Which ordered pair is it?`)}`, [x, y], [[[a * n, b * n], `The first number is 0, so the ${ORD[n]} comes after ${n - 1} steps.`], [[y, x], "The numbers are switched: pattern x goes first."], [[x - a, y - b], `That is one step too early.`]], `x: ${l(a)}. y: ${l(b)}.`);
};
const rOff: Gen = (rnd, level) => {
  const r = small(rnd), xs = re(() => { const l = shuffled(rnd, r.k > 1 ? [1, 2, 3, 4, 5, 6] : Array.from({ length: GY + 1 - r.c }, (_, i) => i)); return l.length >= 4 ? l.slice(0, 4) : undefined; }), i = int(rnd, 0, 3), by1 = pick(rnd, [1, -1]) * r.k, s = xs.map((x, k): Pt => [x, f(r, x) + (k === i ? by1 : 0)]);
  if (s[i][1] > GY * r.k || s[i][1] < 1) return rOff(rnd, level);
  return tq(level, form(rnd, `The rule is ${rt(r)}. Which point does not follow it?`, `Three points follow the rule ${rt(r)}. Which one does not?`), `Point ${AB[i]}`, s.map(([x, y], k): TCand => [`Point ${AB[k]}`, `Point ${AB[k]} follows it: ${calc(r, x)}, and it is at ${op([x, y])}.`]), `It is at ${op(s[i])}, but ${calc(r, xs[i])}.`, { pic: { kind: "plane", x: 8, y: GY, ...(r.k > 1 ? { sy: r.k } : {}), pts: lets(s) } });
};
const rWhich: Gen = (rnd, level) => {
  const r = small(rnd), xs = xsFor(rnd, r, 3), rows = xs.map((x): Pt => [x, f(r, x)]);
  const c: [Ru, string][] = [];
  rows.forEach(([x, y]) => { if (y > x) c.push([{ k: 1, c: y - x }, `It fits only ${op([x, y])}.`]); if (y % x === 0) c.push([{ k: y / x, c: 0 }, `It fits only ${op([x, y])}.`]); });
  for (const e of [1, 2, 3]) c.push([r.k > 1 ? { k: r.k + e, c: 0 } : { k: 1, c: r.c + e }, "Its numbers are too great."]);
  const ok = c.filter(([q]) => rows.filter(([x, y]) => f(q, x) === y).length < 2), hits = (q: Ru) => rows.filter(([x, y]) => f(q, x) === y);
  return tq(level, form(rnd, "Which rule fits the whole table and every point of the graph?", "Which rule made this table and this graph?"), rt(r), ok.map(([q, m]): TCand => { const h = hits(q), bad = rows.find(([x, y]) => f(q, x) !== y)!; return [rt(q), h.length ? m : `For x = ${bad[0]} it gives ${f(q, bad[0])}, not ${bad[1]}.`]; }), `${rows.map(([x]) => calc(r, x)).join(", ")}.`, rg(r, rows, rows));
};
const rRel: Gen = (rnd, level) => {
  const a = int(rnd, 2, 9), m = int(rnd, 2, 6), b = a * m, up = rnd() < 0.7, [p, q] = up ? [a, b] : [b, a], [g, s] = up ? ["y", "x"] : ["x", "y"];
  return tq(level, `${two(p, q)} ${form(rnd, "How do the numbers in the same place compare?", "Compare the numbers in the same place. What is always true?")}`, `Each ${g} is ${m} times ${s}`, [[`Each ${g} is ${b - a} more than ${s}`, `That is true only for ${a} and ${b}.`], [`Each ${s} is ${m} times ${g}`, `It is the other way around: ${g} has the greater numbers.`], [`Each ${g} is ${b} times ${s}`, `${b} is the step of pattern ${g}, not how the two compare.`]], `${b} is ${m} ${X} ${a}, and it stays so at every step: ${2 * b} is ${m} ${X} ${2 * a}.`);
};
const big = (rnd: Rnd): Ru => ({ k: int(rnd, 2, 9), c: int(rnd, 1, 12) });
const bare = (rows: Pt[], ask: Pt): Partial<Question> => ({ pic: { kind: "plane", x: 0, y: 0, bare: true, tab: { head: XY, rows, ask } } });
const rBig: Gen = (rnd, level) => {
  const r = big(rnd), x = int(rnd, 11, 30), y = f(r, x), rows = [1, 2, 3, x].map((v): Pt => [v, f(r, v)]);
  return nq(level, form(rnd, `The rule is ${rt(r)}. What is y when x is ${x}?`, `Complete the last row with the rule ${rt(r)}. What is y?`), y, [[r.k * x, `That leaves out + ${r.c}.`], [r.k * (x + r.c), `That adds ${r.c} first; multiply first.`], [x + r.k + r.c, `That adds ${r.k}; the rule says multiply.`], [rows[2][1] + r.k, `That is y for x = 4.`], [y - r.k, "That is one step too little."]], `${calc(r, x)}.`, 1, bare(rows, [3, 1]));
};
const rIn: Gen = (rnd, level) => {
  const r = big(rnd), x = int(rnd, 6, 25), y = f(r, x), rows = [1, 2, 3, x].map((v): Pt => [v, f(r, v)]);
  return nq(level, form(rnd, `The rule is ${rt(r)}. What is x when y is ${y}?`, `The rule ${rt(r)} gives y = ${cm(y)}. What is x?`), x, [[y - r.c, `That takes away ${r.c}, but does not divide by ${r.k} yet.`], [f(r, y), "That uses the rule forward; go backward."], [x + r.c, `That does not take away ${r.c} the right way.`], [x + 1, `${calc(r, x + 1)}, which is too much.`], [x - 1, `${calc(r, x - 1)}, which is too little.`]], `Go backward: ${y} − ${r.c} = ${y - r.c}, and ${cm(y - r.c)} ÷ ${r.k} = ${x}.`, 1, bare(rows, [3, 0]));
};

// ======================= 14.4.1: what a graph tells =======================
type Cx = { xh: string; yh: string; x1: string; y: string; lo: number; hi: number; s: string; how: (n: string, k: string) => string; back: (n: string, v: string) => string; each: string };
const CX = (): Cx[] => [
  { xh: "Hours", yh: "Dollars", x1: "hour", y: "dollars", lo: 5, hi: 25, s: "the money N earns", each: "each hour", how: (n, k) => `How many dollars does ${n} earn ${k}?`, back: (n, v) => `How many hours does ${n} work to earn ${v}?` },
  { xh: "Packs", yh: "Cards", x1: "pack", y: "cards", lo: 3, hi: 25, s: "the cards in equal packs", each: "in each pack", how: (_, k) => `How many cards are there ${k}?`, back: (_, v) => `How many packs hold ${v}?` },
  { xh: "Days", yh: "Pages", x1: "day", y: "pages", lo: 5, hi: 25, s: "the pages N reads", each: "each day", how: (n, k) => `How many pages does ${n} read ${k}?`, back: (n, v) => `How many days does ${n} need for ${v}?` },
  { xh: "Minutes", yh: t("Liters", "Gallons"), x1: "minute", y: t("liters", "gallons"), lo: 3, hi: 25, s: "the water that flows into a pool", each: "each minute", how: (_, k) => `How many ${t("liters", "gallons")} flow into the pool ${k}?`, back: (_, v) => `How many minutes does it take for ${v}?` },
  { xh: "Days", yh: t("Kilometers", "Miles"), x1: "day", y: t("kilometers", "miles"), lo: 8, hi: 20, s: "how far N rides a bike", each: "each day", how: (n, k) => `How many ${t("kilometers", "miles")} does ${n} ride ${k}?`, back: (n, v) => `How many days does ${n} need for ${v}?` },
  { xh: "Crates", yh: t("Kilograms", "Pounds"), x1: "crate", y: t("kilograms", "pounds"), lo: 4, hi: 25, s: "the weight of equal crates of apples", each: "in each crate", how: (_, k) => `How many ${t("kilograms", "pounds")} of apples are there ${k}?`, back: (_, v) => `How many crates hold ${v}?` },
];
/** [amount for each, scale] */
const RS: Pt[] = [[3, 3], [4, 4], [6, 3], [8, 4], [5, 5], [10, 10], [15, 10], [20, 10], [25, 25], [6, 6], [10, 5], [20, 20], [9, 9], [12, 6], [8, 8], [12, 12], [18, 9], [16, 8], [5, 10], [15, 15]];
type Ln = { c: Cx; n: string; r: number; s: number; K: number; head: string; ex: Partial<Question> };
const xs1 = (c: Cx, k: number) => `${k} ${c.x1}${k === 1 ? "" : "s"}`;
const line = (rnd: Rnd): Ln => {
  const c = pick(rnd, CX()), n = who(rnd), [r, s] = pick(rnd, RS.filter(([r]) => r >= c.lo && r <= c.hi)), K = Math.min(7, Math.floor((GY * s) / r));
  return { c, n, r, s, K, head: `The graph shows ${c.s.replace("N", n)}.`, ex: { pic: { kind: "plane", x: 8, y: GY, ...(s > 1 ? { sy: s } : {}), xl: c.xh, yl: c.yh, lns: [{ p: Array.from({ length: K + 1 }, (_, k): Pt => [k, k * r]) }] } } };
};
const aMean: Gen = (rnd, level) => {
  const g = line(rnd), k = int(rnd, 2, g.K), v = k * g.r, w = (a: number, b: number) => `${a} ${g.c.y} in ${xs1(g.c, b)}`;
  if (v === k) return aMean(rnd, level);
  return tq(level, `${g.head} What does the point ${op([k, v])} tell?`, w(v, k), [[w(k, v), "The numbers are switched: the first number is read on the axis going across."], [w(v, 1), `That is the amount in ${k}, not in 1.`], [w(v, k + 1), `The first number is ${k}, not ${k + 1}.`]], `Across it shows ${xs1(g.c, k)}, up it shows ${v} ${g.c.y}.`, g.ex);
};
const aRead: Gen = (rnd, level) => {
  const g = line(rnd), k = int(rnd, 2, g.K), v = k * g.r;
  return nq(level, `${g.head} ${g.c.how(g.n, `in ${xs1(g.c, k)}`)}`, v, [[(k - 1) * g.r, `That is for ${xs1(g.c, k - 1)}.`], [(k + 1) * g.r, `That is for ${xs1(g.c, k + 1)}.`], [(v / g.s) * 1, `That counts the spaces; each stands for ${g.s}.`], [k, "That is the number on the axis going across."], [v + g.s, "That is one space too high."]], `Go right to ${k}, then up to the line: ${v}.`, g.s, g.ex);
};
const aRate: Gen = (rnd, level) => {
  const g = line(rnd), last = g.K * g.r;
  return nq(level, `${g.head} ${g.c.how(g.n, g.c.each)}`, g.r, [[2 * g.r, `That is for 2 ${g.c.x1}s.`], [last, `That is for all ${g.K} ${g.c.x1}s.`], [last - g.K, "Do not subtract; look how much the line goes up at each step."], [g.r + g.s, "That is one space too much."]], `At 1 ${g.c.x1} the line is at ${g.r}, and it goes up ${g.r} at each step.`, 1, g.ex);
};
const aBack: Gen = (rnd, level) => {
  const g = line(rnd), k = int(rnd, 3, g.K), v = k * g.r;
  return nq(level, `${g.head} ${g.c.back(g.n, `${v} ${g.c.y}`)}`, k, [[k + 1, `In ${xs1(g.c, k + 1)} it is ${(k + 1) * g.r}.`], [k - 1, `In ${xs1(g.c, k - 1)} it is ${(k - 1) * g.r}.`], [v, `That is the number of ${g.c.y}.`], [v / g.s, "That counts the spaces going up."], [k + 2, `In ${xs1(g.c, k + 2)} it is ${(k + 2) * g.r}.`]], `Go up to ${v}, then right to the line, and down: ${k}.`, 1, g.ex);
};
const aFar: Gen = (rnd, level) => {
  const g = line(rnd), k = int(rnd, 9, 20), v = k * g.r, last = g.K * g.r;
  return nq(level, `${g.head} It goes on in the same way. ${g.c.how(g.n, `in ${xs1(g.c, k)}`)}`, v, [[last, `That is where the graph ends, at ${xs1(g.c, g.K)}.`], [last + g.r, `That is for ${xs1(g.c, g.K + 1)}.`], [v - g.r, `That is for ${xs1(g.c, k - 1)}.`], [v + g.r, `That is for ${xs1(g.c, k + 1)}.`], [last + k, "Each step adds more than 1."]], `It goes up ${g.r} at each step, so multiply: ${k} ${X} ${g.r} = ${v}.`, g.r, g.ex);
};
const aStart: Gen = (rnd, level) => {
  const pool = rnd() < 0.5, n = who(rnd), r = pick(rnd, [2, 3, 4, 5, 6, 8, 10, 15, 20]), m = int(rnd, 1, 3), st = m * r, K = Math.min(5, GY - m), k = int(rnd, 9, 20), v = st + k * r;
  const y = pool ? t("liters", "gallons") : "dollars", x = pool ? "minute" : "week";
  return nq(level, pool ? `Water flows into a pool at the same speed all the time. How many ${y} are in the pool after ${k} minutes?` : `${n} saves the same amount each week. How many dollars does ${n} have after ${k} weeks?`, v,
    [[k * r, `That leaves out the ${st} ${y} at the start.`], [st + (k - 1) * r, `That is after ${k - 1} ${x}s.`], [st + (k + 1) * r, `That is after ${k + 1} ${x}s.`], [st + r, `That is after 1 ${x}.`], [k * (st + r), `The ${st} ${y} at the start count only once.`]], `It starts at ${st} and goes up ${r} each ${x}: ${st} + ${k} ${X} ${r} = ${v}.`, r,
    { pic: { kind: "plane", x: 8, y: GY, sy: r, xl: cap(x) + "s", yl: cap(y), lns: [{ p: Array.from({ length: K + 1 }, (_, i): Pt => [i, st + i * r]) }] } });
};
const TW: [number, number, number][] = [[10, 5, 5], [20, 10, 10], [6, 3, 3], [15, 10, 10], [8, 4, 4], [12, 6, 6], [15, 5, 10], [16, 8, 8], [20, 15, 10]];
const aTwo: Gen = (rnd, level) => {
  const w = pick(rnd, [["Hours", "Dollars", "earn", "hours"], ["Days", "Pages", "read", "days"], ["Days", t("Kilometers", "Miles"), "ride", "days"]]), [n1, n2] = shuffled(rnd, ["Mei", "Tao", "Ana", "Sam", "Lea", "Kai"]);
  const [a, b, s] = pick(rnd, TW), K = Math.min(5, Math.floor((GY * s) / a)), k = int(rnd, K + 2, 15), y = w[1].toLowerCase(), v = (a - b) * k, p = (r: number) => Array.from({ length: K + 1 }, (_, i): Pt => [i, i * r]);
  return nq(level, `${n1} and ${n2} go on in the same way. How many more ${y} does ${n1} ${w[2]} than ${n2} in ${k} ${w[3]}?`, v, [[a - b, `That is after 1 ${w[3].slice(0, -1)}.`], [(a - b) * K, `That is after ${K} ${w[3]}, where the graph ends.`], [a * k, `That is what ${n1} alone has.`], [b * k, `That is what ${n2} alone has.`], [(a + b) * k, "That adds the two; subtract."]].filter(([x]) => x !== v) as Cand[], `Each ${w[3].slice(0, -1)} the difference grows by ${a} − ${b} = ${a - b}. ${k} ${X} ${a - b} = ${v}.`, a - b,
    { pic: { kind: "plane", x: 8, y: GY, sy: s, xl: w[0], yl: w[1], lns: [{ p: p(a), n: n1 }, { p: p(b), n: n2 }] } });
};
const aRide: Gen = (rnd, level) => {
  const n = who(rnd), s = pick(rnd, [2, 4, 5, 10]);
  // spaces up in each of 5 hours: one rest, one hour back toward home, one longest hour
  const [d, h] = re(() => { const d = shuffled(rnd, [0, -int(rnd, 1, 2), int(rnd, 3, 4), int(rnd, 1, 2), int(rnd, 1, 2)]), h = [0]; d.forEach((x) => h.push(h[h.length - 1] + x)); return h.every((x) => x >= 0 && x <= GY) && d[0] > 0 && h[5] > 0 ? [d, h] as const : undefined; });
  const k = int(rnd, 0, 2), i = k === 0 ? d.indexOf(0) : k === 1 ? d.findIndex((x) => x < 0) : d.indexOf(Math.max(...d)), seg = (j: number) => `From hour ${j} to hour ${j + 1}`, y = t("kilometers", "miles");
  const tell = (j: number) => (d[j] === 0 ? "The line is flat there: the distance stays the same." : d[j] < 0 ? "The line goes down there: that is the way back toward home." : `There the line goes up ${d[j] * s} ${y}.`);
  return tq(level, `${n} rides a bike. The graph shows how far ${n} is from home. ${["When does N rest?", "When does N ride back toward home?", "When does N ride the farthest in one hour?"][k].replace("N", n)}`, seg(i), shuffled(rnd, [0, 1, 2, 3, 4].filter((j) => j !== i)).map((j): TCand => [seg(j), tell(j)]), [`The line is flat: the distance does not change.`, "The line goes down: the distance gets smaller.", `The line is the steepest: it goes up ${d[i] * s} ${y} in one hour.`][k],
    { pic: { kind: "plane", x: 8, y: GY, sy: s, xl: "Hours", yl: cap(y), lns: [{ p: h.map((v, j): Pt => [j, v * s]) }] } });
};

// ======================= chapters =======================
const T14 = {
  dc: Q6(alt(dName, dWord), alt(dCoord, dDist), dPair, alt(dAxis, dMean), alt(dTwo, dFar), alt(dTrue, dClue)),
  ob: Q6(oAt, oWhere, oMove, oPath, oTrip, alt(oNear, oHalf)),
  gp: Q6(gWhich, gHow, gErr, gNext, alt(gCorner, gShift), gRect),
  gt: Q6(tPair, tPoint, tMiss, tWrong, tRead, alt(tScale, tBetween)),
  rl: Q6(rOut, rPoint, alt(rTwo, rOff), rWhich, rRel, alt(rBig, rIn)),
  an: Q6(aMean, aRead, aRate, aBack, alt(aFar, aStart), alt(aTwo, aRide)),
};
const intros = (): Record<keyof typeof T14, IntroPart[]> => ({
  dc: I("Two number lines", "A coordinate plane has two number lines, called axes. The x-axis goes across, the y-axis goes up. They meet at the origin, the point (0, 0). Every point has a name made of two numbers, an ordered pair. The first number, the x-coordinate, tells how far right to go from the origin. The second number, the y-coordinate, tells how far up. The order matters: switch the numbers and you come to another point. If the first number is 0, you do not go right, so the point is on the y-axis. If the second number is 0, it is on the x-axis.", "The point (40, 25) is 40 units right of the y-axis and 25 units above the x-axis."),
  ob: I("Read a map", "A map can lie on a coordinate plane, so every place has an ordered pair. Start at (0, 0). First count the spaces going right, then the spaces going up. To walk from one place to another on the grid lines, count how many spaces you go left or right, and how many you go up or down. Going right makes the first number greater, going left makes it smaller. Going up makes the second number greater, going down makes it smaller. The place halfway between two others is halfway for both numbers.", "From a tree at (30, 20), walk 10 left and 15 up: you come to (20, 35)."),
  gp: I("Right, then up", "To graph an ordered pair, put your pencil on the origin, not on 1. Move right as many units as the first number says. Then move up as many units as the second number says, and draw the point. A 0 means: do not move that way. Points can make a pattern: find the step from one to the next and repeat it. Points can also be corners of a figure. In a rectangle with sides along the grid lines, corners straight above each other share the first number, and corners beside each other share the second. The length of a side is the difference of the numbers that change.", "Corners at (20, 30) and (60, 30): the side is 40 units long."),
  gt: I("From a table to a graph", "Each row of a table gives one ordered pair. The number from the first column goes first: go right to it. The number beside it goes second: go up to it. Draw a point, then take the next row. Look at the scale of the y-axis first. One space can stand for 2, 5, 10, or another number, so read the marks. A number between two marks goes between them: half a space stands for half of the scale. When you are done, count: a table with 5 rows needs 5 points. The greatest number tells how far the axis must go.", "A row with 12 and 250 is the point (12, 250). With 100 for each space, it is halfway from 200 to 300."),
  rl: I("One rule, many points", "A rule tells how to find y from x. Put each x into the rule, and write y beside it in the table. Then each row is an ordered pair to graph. To find a rule, test it with every row, not only the first one. Two patterns can also make ordered pairs: put the numbers in the same place together, x first. Remember that the start is the first number of a pattern. If both patterns start at 0, compare their steps: the numbers in the same place compare in the same way. To find x from y, go backward with the opposite steps.", `Rule y = 10 ${X} x: the row for x = 50 has y = 500, so the point is (50, 500).`),
  an: I("What a graph tells", "Read the names of the axes first: they tell what each number of a point means. Go right to a number, then up to the line, and read across to the other axis. You can also go backward, from the y-axis to the line and down. A line that goes up by the same amount at each step has one amount for each hour or each pack. Multiply it to go further than the graph. If the line does not start at 0, there was something at the start: count it once. A steeper line grows faster. A flat line means that nothing changes, and a line going down means less.", "If the point (1, 30) is on a line from 0, then 30 more are added each time, and at 40 the line is at 1,200."),
});
const IM = intros(); US = true; const IU = intros(); US = false;
const usQuiz = (quiz: GkChapter["quiz"]): GkChapter["quiz"] => (rnd) => { US = true; try { return quiz(rnd); } finally { US = false; } };
let J = 0; // small strides through the seed, as in Topic 8
const CH = (id: string, k: keyof typeof T14): GkChapter => { J = (J % 10) + 1; return C(id, IM[k], by(J, T14[k])); };
const CM2 = (id: string, k: keyof typeof T14): GkChapter => { const c = CH(id, k); return { ...c, us: { intro: IU[k], quiz: C(id, IU[k], usQuiz(by(J + 3, T14[k]))).quiz } }; };
export const CHAPTERS: GkChapter[] = [
  CH("14.1.1", "dc"), CH("14.1.2", "ob"),
  CH("14.2.1", "gp"),
  CM2("14.3.1", "gt"), CH("14.3.2", "rl"),
  CM2("14.4.1", "an"),
];
