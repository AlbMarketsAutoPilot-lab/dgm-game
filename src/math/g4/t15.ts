// Math mode M9, Grade 4 Topic 15
// ==== Topic 15: Geometric Measurement: Understand Concepts of Angles and Angle Measurement. Grade 3 Topic 15 compares
// angles with a right angle; Grade 3 Topic 17 names points, lines, rays, line segments and angles with letters, sorts
// acute, right, obtuse and straight angles (pictures, degrees in fives, clock hands on the hour) and finds the degrees of
// 1/n or k/n of a turn with n to 12. Topic 15 goes further (Common Core 4.G.A.1, 4.MD.C.5-7): other names for one line
// or ray, how many segments, rays and angles a set of points or rays makes, the biggest angle by its letters; angle kinds
// from three letters, from a straight angle or a full turn split into parts, from clock hands between the hours, true
// sentences about angles; an angle as a fraction of a circle (k/360, simplest form, minutes of a clock) and its measure
// from fractions with bigger bottom numbers, compared or left over; unit angles (counting them on a circle, how many in
// an angle, a circle dial read from 0 or between two marks); estimates against 45°, 90° and 180°; reading both scales of
// a protractor (the ray on 0 at the right or the left, neither ray on 0, three rays named by letters) and drawing with
// it (the point to draw through, the next step, an angle drawn on the wrong scale, a first ray not on 0); adjacent
// angles that add up (a whole angle, a straight line, a right angle, a full turn), word problems and equations with x;
// choosing a measuring tool (Metric and US versions). ====
import { ex, type GkChapter, int, pick, type Rnd, shuffled } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import { textQ } from "../g1";
import type { CountPic } from "../../render/art-count";
import type { LFig, LPt } from "../../render/art-lines";
import { C, type Cand, cm, type Gen, nqC, Q6, re, type TCand, who, X } from "./shared";

const M = "−";
const I = (heading: string, text: string, e: string): IntroPart[] => [{ heading, text }, ex(e)];
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const fr = (k: number, n: number) => `${k}/${n}`;
/** k/n in simplest form */
const fs = (k: number, n: number) => { const g = gcd(k, n); return fr(k / g, n / g); };
const LET = "ABCDEFGHJKLMNPRSTUVWXYZ".split("");
const lets = (rnd: Rnd, k: number) => shuffled(rnd, LET).slice(0, k);
/** "a 70° angle", "an 80° angle", "an 18° angle" */
const aN = (n: number) => (/^(8|11|18)(\d\d)?$/.test(String(n)) || /^8/.test(String(n)) ? `an ${n}°` : `a ${n}°`);
/** a degree question: a whole number of degrees, mistakes from both sides */
const dq = (level: Level, q: string, n: number, cands: Cand[], how: string, u: number, extra: Partial<Question> = {}) =>
  nqC(level, q, n, cands.filter(([x]) => x > 0 && x !== n && Number.isInteger(x)), how, u, extra);
const fan = (dirs: number[], o: { labs?: string[]; full?: boolean; rt?: number[]; names?: string[] } = {}): CountPic => ({ kind: "afan", dirs, ...o });
/** directions spread from lo to hi, each two at least `gap` apart */
const spread = (rnd: Rnd, k: number, lo: number, hi: number, gap: number) => re(() => {
  const d = Array.from({ length: k }, () => int(rnd, lo, hi)).sort((a, b) => a - b);
  return d.every((x, i) => i === 0 || x - d[i - 1] >= gap) ? d : undefined;
});

// ======================= 15.1.1 points, lines, segments, rays, angles =======================
/** n points on a slanted line across the card, named in order from left to right */
function onLine(rnd: Rnd, n: number): { pts: LPt[]; ns: string[] } {
  const up = pick(rnd, [true, false]), A: LPt = [46, up ? 112 : 52], B: LPt = [276, up ? 52 : 112];
  const ts = n === 3 ? [0, int(rnd, 42, 58) / 100, 1] : n === 4 ? [0, int(rnd, 30, 37) / 100, int(rnd, 63, 70) / 100, 1] : [0, 0.25, int(rnd, 47, 53) / 100, 0.75, 1];
  return { pts: ts.map((t): LPt => [Math.round(A[0] + (B[0] - A[0]) * t), Math.round(A[1] + (B[1] - A[1]) * t)]), ns: lets(rnd, n) };
}
/** a figure through the points: its two ends first, then the points between (a ray: its endpoint first) */
const figOf = (t: LFig["t"], pts: LPt[], ns: string[]): LFig => ({ t, p: [pts[0], pts[pts.length - 1], ...pts.slice(1, -1)], names: [ns[0], ns[ns.length - 1], ...ns.slice(1, -1)] });
const lp = (f: LFig): CountPic => ({ kind: "lines", figs: [f] });
const LINE_W = "A line goes on forever both ways, and any two of its points name it, in either order.";
/** "Which is another name for line AB?" (three points on the line) */
const pmLine: Gen = (rnd, level) => {
  const { pts, ns } = onLine(rnd, 3), [x, y] = shuffled(rnd, ns).slice(0, 2), z = ns.find((c) => c !== x && c !== y)!, [u, v] = shuffled(rnd, [z, pick(rnd, [x, y])]);
  const w = pick(rnd, LET.filter((c) => !ns.includes(c))), R0 = `line ${u}${v}`;
  return textQ(level, `Which is another name for line ${x}${y}?`, R0, [
    [`ray ${u}${v}`, `A ray has one endpoint and one arrow; this figure has arrows at both ends. ${LINE_W}`],
    [`segment ${u}${v}`, `A line segment stops at two endpoints; this figure has arrows at both ends. ${LINE_W}`],
    [`line ${x}${w}`, `There is no point ${w} on this line. ${LINE_W}`],
  ], `${R0}. ${LINE_W} ${u} and ${v} are both on line ${x}${y}.`, { pic: lp(figOf("line", pts, ns)) });
};
/** "Which is another name for ray EF?" (the endpoint and two more points) */
const pmRay: Gen = (rnd, level) => {
  const { pts, ns } = onLine(rnd, 3), back = pick(rnd, [true, false]), P = back ? [...pts].reverse() : pts, N = back ? [...ns].reverse() : ns;
  const [E, F, G] = N, [g1, g2] = shuffled(rnd, [F, G]), R0 = `ray ${E}${g2}`, w = `A ray is named by its endpoint first, then any other point on it: ${E} is the endpoint, and ${F} and ${G} are both on the ray.`;
  return textQ(level, `Which is another name for ray ${E}${g1}?`, R0, [
    [`ray ${g2}${E}`, `Ray ${g2}${E} would start at ${g2} and go the other way. ${w}`], [`ray ${F}${G}`, `Ray ${F}${G} starts at ${F}, so it leaves out ${E}. ${w}`], [`ray ${g1}${E}`, `Ray ${g1}${E} would start at ${g1}. ${w}`],
  ], `${R0}. ${w}`, { pic: lp(figOf("ray", P, N)) });
};
/** "How many different line segments can be named with these points?" */
const pmSeg: Gen = (rnd, level) => {
  const n = level === "hard" ? 5 : pick(rnd, [4, 5]), { pts, ns } = onLine(rnd, n), S = (n * (n - 1)) / 2;
  const how = `Each point makes a segment with every point after it: ${Array.from({ length: n - 1 }, (_, i) => n - 1 - i).join(" + ")} = ${S}.`;
  return dq(level, "How many different line segments can be named with these points?", S, [
    [n - 1, `Those are only the short segments between points next to each other. ${how}`], [n * (n - 1), `Segment ${ns[0]}${ns[1]} and segment ${ns[1]}${ns[0]} are the same segment; count it once. ${how}`], [n, `That is the number of points. ${how}`],
  ], how, 1, { pic: lp(figOf("segment", pts, ns)) });
};
/** "How many different rays can be named with two of these points?" */
const pmRays: Gen = (rnd, level) => {
  const n = pick(rnd, [3, 4]), { pts, ns } = onLine(rnd, n), R = 2 * (n - 1);
  const how = `${ns[0]} and ${ns[n - 1]} each start 1 ray toward the other points (ray ${ns[0]}${ns[1]} is the same ray as ray ${ns[0]}${ns[n - 1]}); each point between starts 2, one each way: ${n === 3 ? "1 + 2 + 1" : "1 + 2 + 2 + 1"} = ${R}.`;
  return dq(level, "How many different rays can be named with two of these points?", R, [
    [n * (n - 1), `Ray ${ns[0]}${ns[1]} and ray ${ns[0]}${ns[2]} are the same ray. ${how}`], [(n * (n - 1)) / 2, `That counts line segments; ray ${ns[0]}${ns[1]} and ray ${ns[1]}${ns[0]} are different rays. ${how}`], [2 * n, `${ns[0]} and ${ns[n - 1]} start only 1 ray that can be named with two points. ${how}`],
  ], how, 1, { pic: lp(figOf("line", pts, ns)) });
};
/** "How many different angles do these rays make?" */
const pmAng: Gen = (rnd, level) => {
  const k = level === "hard" ? 5 : pick(rnd, [3, 4]), d = spread(rnd, k, 12, 168, k === 5 ? 28 : 34), ns = lets(rnd, k + 1), A = (k * (k - 1)) / 2;
  const how = `Any two rays make an angle. Ray ${ns[0]}${ns[1]} makes one with each of the other ${k - 1}; the next ray with the ${k - 2} after it, and so on: ${Array.from({ length: k - 1 }, (_, i) => k - 1 - i).join(" + ")} = ${A}.`;
  return dq(level, "How many different angles do these rays make? Count every angle made by two of the rays.", A, [
    [k - 1, `Those are only the angles between rays next to each other. ${how}`], [k * (k - 1), `Each angle was counted twice. ${how}`], [k, `That is the number of rays. ${how}`],
  ], how, 1, { pic: fan(d, { names: ns }) });
};
/** "Which angle in the picture is the largest?" */
const pmBig: Gen = (rnd, level) => {
  const d = spread(rnd, 3, 15, 165, 40), [V, F, G, H] = lets(rnd, 4), R0 = pick(rnd, [`angle ${F}${V}${H}`, `angle ${H}${V}${F}`]);
  const w = `The largest angle is between the two outside rays, ${V}${F} and ${V}${H}; the vertex ${V} is the middle letter: angle ${F}${V}${H}.`;
  return textQ(level, "Which angle in the picture is the largest?", R0, [
    [`angle ${F}${V}${G}`, `Angle ${F}${V}${G} is only part of angle ${F}${V}${H}. ${w}`], [`angle ${G}${V}${H}`, `Angle ${G}${V}${H} is only part of angle ${F}${V}${H}. ${w}`], [`angle ${V}${F}${H}`, `${F} is not the vertex; the vertex is the middle letter. ${w}`],
  ], `${R0}. ${w}`, { pic: fan(d, { names: [V, F, G, H] }) });
};

// ======================= 15.1.2 acute, right, obtuse, straight =======================
type Kind = "acute" | "right" | "obtuse" | "straight";
const KINDS: Kind[] = ["acute", "right", "obtuse", "straight"];
const kindOf = (d: number): Kind => (d < 90 ? "acute" : d === 90 ? "right" : d < 180 ? "obtuse" : "straight");
const KW: Record<Kind, string> = { acute: "Less than 90° is acute.", right: "Exactly 90° is right.", obtuse: "Between 90° and 180° is obtuse.", straight: "Exactly 180° is straight." };
const kq = (level: Level, q: string, d: number, why: string, extra: Partial<Question> = {}) => {
  const k = kindOf(d), w = `${why} ${KW[k]}`;
  return textQ(level, q, k, KINDS.filter((x) => x !== k).map((x): TCand => [x, `It is ${d}°. ${w}`]), `${k}. ${w}`, extra);
};
/** "What kind of angle is angle ABD?" (a straight line and one more ray) */
const kdName: Gen = (rnd, level) => {
  const d = pick(rnd, [int(rnd, 25, 62), int(rnd, 118, 155), 90]), [V, A, B, Cn] = lets(rnd, 4), dir: Record<string, number> = { [A]: 0, [B]: d, [Cn]: 180 };
  const [x, y] = shuffled(rnd, pick(rnd, [[A, B], [B, Cn], [A, Cn]])), m = Math.abs(dir[x] - dir[y]);
  const why = m === 180 ? `Rays ${V}${x} and ${V}${y} go opposite ways along one straight line: 180°.` : `Angle ${x}${V}${y} is between rays ${V}${x} and ${V}${y}: compare it with a square corner.`;
  return kq(level, `What kind of angle is angle ${x}${V}${y}?`, m, why, { pic: fan([0, d, 180], { labs: ["", ""], names: [V, A, B, Cn], ...(d === 90 ? { rt: [0, 1] } : {}) }) });
};
/** "Two angles together make a straight angle. One of them is 64°. What kind of angle is the other one?" */
const kdTwo: Gen = (rnd, level) => {
  const o = pick(rnd, [int(rnd, 21, 79), 90, int(rnd, 101, 159)]), x = 180 - o;
  return kq(level, `Two angles together make a straight angle. One of them is ${x}°. What kind of angle is the other one?`, o, `A straight angle is 180°, so the other one is 180° ${M} ${x}° = ${o}°.`);
};
/** "At 3:20, what kind of angle do the hands of a clock make?" */
const clockAng = (h: number, mm: number) => { const a = Math.abs(((30 * h + mm / 2) % 360) - 6 * mm); return Math.min(a, 360 - a); };
const kdClock: Gen = (rnd, level) => {
  const h = int(rnd, 1, 12), mm = pick(rnd, [20, 30, 40]), a = clockAng(h, mm), part = { 20: "a third", 30: "half", 40: "two thirds" }[mm as 20];
  return kq(level, `At ${h}:${mm}, what kind of angle do the hands of a clock make?`, a, `The minute hand points at the ${mm / 5}. The hour hand has moved ${part} of the way from the ${h} to the ${(h % 12) + 1}, and each hour space is 30°: the hands are ${a}° apart.`);
};
/** "Three angles together make a straight angle. Two of them are 35° and 40°. What kind of angle is the third one?" */
const kdThree: Gen = (rnd, level) => {
  const t = pick(rnd, [int(rnd, 25, 85), 90, int(rnd, 95, 140)]), r = 180 - t, a = int(rnd, 15, r - 15), b = r - a;
  return kq(level, `Three angles together make a straight angle. Two of them are ${a}° and ${b}°. What kind of angle is the third one?`, t, `The three make 180°, so the third one is 180° ${M} ${a}° ${M} ${b}° = ${t}°.`);
};
/** "Four angles go all the way around a point. Three of them are 100°, 80° and 95°. What kind of angle is the fourth?" */
const kdAround: Gen = (rnd, level) => {
  const f = pick(rnd, [int(rnd, 30, 85), 90, int(rnd, 95, 150), 180]), r = 360 - f;
  const [a, b, c] = re((): number[] | undefined => { const a = int(rnd, 30, 150), b = int(rnd, 30, 150), c = r - a - b; return c >= 30 && c <= 150 && a !== b ? [a, b, c] : undefined; });
  return kq(level, `Four angles go all the way around a point. Three of them are ${a}°, ${b}° and ${c}°. What kind of angle is the fourth one?`, f, `All the way around is 360°, so the fourth one is 360° ${M} ${a}° ${M} ${b}° ${M} ${c}° = ${f}°.`);
};
const TRUE_S: [string, string][] = [
  ["Two right angles make a straight angle.", "90° + 90° = 180°."], ["A right angle and an acute angle make an obtuse angle.", "90° and less than 90° more is between 90° and 180°."],
  ["Half of a straight angle is a right angle.", "Half of 180° is 90°."], ["Half of an obtuse angle is acute.", "An obtuse angle is less than 180°, so half of it is less than 90°."],
  ["An obtuse angle is greater than a right angle.", "Obtuse means more than 90°."], ["Two acute angles can make a right angle.", "For example 30° and 60° make 90°."],
];
const FALSE_S: [string, string][] = [
  ["Two acute angles always make an obtuse angle.", "20° and 30° make only 50°, which is acute."], ["A straight angle is 90°.", "A straight angle is 180°."],
  ["Two obtuse angles can make a straight angle.", "Each is more than 90°, so together they are more than 180°."], ["Two right angles make an obtuse angle.", "90° + 90° = 180°, a straight angle."],
  ["Half of a right angle is obtuse.", "Half of 90° is 45°, which is acute."], ["An acute angle can be 90°.", "90° is a right angle; acute is less than 90°."],
  ["A right angle and an obtuse angle make a straight angle.", "90° and more than 90° is more than 180°."], ["Half of an acute angle is a right angle.", "Half of less than 90° is less than 45°."],
];
/** "Which sentence about angles is true?" */
const kdTrue: Gen = (rnd, level) => {
  const [t, why] = pick(rnd, TRUE_S);
  return textQ(level, "Which sentence about angles is true?", t, shuffled(rnd, FALSE_S).map(([s, w]): TCand => [s, `That one is false: ${w}`]), `${t} ${why}`);
};

// ======================= 15.2.1 angles as fractions of a circle =======================
const turnPic = (n: number, k: number): CountPic => ({ kind: "turn", n, k });
/** "What fraction of the circle does the shaded angle turn through?" (k/n, already simplest) */
const fcPic: Gen = (rnd, level) => {
  const [n, k] = re((): number[] | undefined => { const n = pick(rnd, [5, 7, 8, 9, 10, 11, 12]), k = int(rnd, 2, n - 2); return gcd(k, n) === 1 ? [n, k] : undefined; });
  const w = `The circle has ${n} equal parts and the angle turns through ${k} of them: ${fr(k, n)} of the circle.`;
  return textQ(level, "What fraction of the circle does the shaded angle turn through?", fr(k, n), [
    [fr(n - k, n), `That is the part that is not shaded. ${w}`], ...(2 * k < n ? [[fr(k, n - k), `The bottom number is all ${n} parts, not the parts left. ${w}`]] as TCand[] : []), [fr(k + 1, n), `Count the shaded parts again: there are ${k}. ${w}`], [fr(1, n), `That is one part only. ${w}`],
  ], `${fr(k, n)}. ${w}`, { pic: turnPic(n, k) });
};
/** "A one-degree angle turns through 1/360 of a circle. What fraction of a circle does a 47° angle turn through?" */
const fcDeg1: Gen = (rnd, level) => {
  const k = re(() => { const k = int(rnd, 7, 179); return gcd(k, 360) === 1 ? k : undefined; }), w = `A ${k}° angle is ${k} one-degree angles, and each is 1/360 of the circle: ${fr(k, 360)}.`;
  return textQ(level, `A one-degree angle turns through 1/360 of a circle. What fraction of a circle does a ${k}° angle turn through?`, fr(k, 360), [
    [fr(1, k), `That is one of ${k} equal parts. ${w}`], [fr(k, 180), `180° is a straight angle, not a whole circle. ${w}`], [fr(k, 100), `A circle has 360°, not 100. ${w}`],
  ], `${fr(k, 360)}. ${w}`);
};
/** "What fraction of a full turn is an angle of 150°, in simplest form?" (below or above a straight angle) */
const fcSimple = (big: boolean): Gen => (rnd, level) => {
  const [n, k] = re((): number[] | undefined => { const n = pick(rnd, [5, 8, 9, 10, 12, 18, 20, 24]), k = int(rnd, 2, n - 1); return gcd(k, n) === 1 && (2 * k > n) === big && 360 / n * k !== 90 ? [n, k] : undefined; });
  const A = (360 / n) * k, w = `A full turn is 360°. ${A}° is ${fr(A, 360)} of it; divide the top and the bottom by ${gcd(A, 360)}: ${fr(k, n)}.`;
  return textQ(level, `What fraction of a full turn is an angle of ${A}°, in simplest form?`, fr(k, n), [
    ...(A < 180 ? [[fs(A, 180), `That uses 180°, a straight angle; a full turn is 360°. ${w}`]] as TCand[] : []), [fr(n - k, n), `That is the rest of the turn. ${w}`], [fs(k - 1, n), `That is ${(360 / n) * (k - 1)}°, ${360 / n}° too little. ${w}`], [fs(k + 1, n), `That is ${(360 / n) * (k + 1)}°, ${360 / n}° too much. ${w}`], [fr(1, n), `That is only ${360 / n}°. ${w}`],
  ], `${fr(k, n)}. ${w}`);
};
/** "The minute hand moves 20 minutes. What fraction of a full turn is that, in simplest form?" */
const fcClock: Gen = (rnd, level) => {
  const m = pick(rnd, [5, 10, 15, 20, 25, 35, 40, 45, 50, 55]), R0 = fs(m, 60), w = `The minute hand makes a full turn in 60 minutes, so ${m} minutes is ${fr(m, 60)} of a turn: ${R0} in simplest form.`;
  return textQ(level, `The minute hand of a clock moves ${m} minutes. What fraction of a full turn is that, in simplest form?`, R0, [
    [fs(60 - m, 60), `That is the rest of the turn. ${w}`], ...(m >= 10 ? [[fr(1, m / 5), `The hand points at the ${m / 5}, but that does not make the bottom number ${m / 5}. ${w}`]] as TCand[] : []),
    [fr(m, 100), `An hour has 60 minutes, not 100. ${w}`], [fs(m / 5, 60), `${m / 5} is where the hand points, not the minutes. ${w}`],
  ], `${R0}. ${w}`);
};
/** "What fraction of the circle is the shaded angle, in simplest form?" (k/n that simplifies) */
const fcSimpPic: Gen = (rnd, level) => {
  const [n, k] = re((): number[] | undefined => { const n = pick(rnd, [12, 15, 16, 18, 20]), k = int(rnd, 2, n - 2); return gcd(k, n) > 1 && 2 * k !== n ? [n, k] : undefined; });
  const g = gcd(k, n), R0 = fs(k, n), w = `${k} of the ${n} parts are shaded: ${fr(k, n)}. Divide the top and the bottom by ${g}: ${R0}.`;
  return textQ(level, "What fraction of the circle is the shaded angle, in simplest form?", R0, [
    [fs(n - k, n), `That is the part that is not shaded. ${w}`], [fr(k / g, n), `Divide the top and the bottom by the same number. ${w}`], [fs(k + (k + 1 < n ? 1 : -1), n), `Count the shaded parts again: there are ${k}. ${w}`],
  ], `${R0}. ${w}`, { pic: turnPic(n, k) });
};

// ======================= 15.2.2 use fractions to find the measure of an angle =======================
const ONE_OF = [9, 18, 20, 30, 36, 40, 45, 60, 90];
/** "How many degrees is 1/20 of a full turn?" */
const fmUnit: Gen = (rnd, level) => {
  const n = pick(rnd, ONE_OF), A = 360 / n, w = `A full turn is 360°, and 360 ÷ ${n} = ${A}.`;
  return dq(level, `How many degrees is 1/${n} of a full turn?`, A, [[n, `${n} is the bottom number. ${w}`], [180 / n, `That uses 180°; a full turn is 360°. ${w}`], [360 - A, `That is the rest of the turn. ${w}`]], w, A >= 10 ? 2 : 1);
};
/** "How many degrees is 7/9 of a full turn?" */
const fmK = (story: boolean): Gen => (rnd, level) => {
  const n = story ? pick(rnd, [5, 8, 10, 12]) : pick(rnd, [9, 15, 18, 20]), k = re(() => { const k = int(rnd, 2, n - 1); return gcd(k, n) === 1 ? k : undefined; }), U = 360 / n, A = k * U;
  const w = `1/${n} of a full turn is 360 ÷ ${n} = ${U}°, and ${fr(k, n)} is ${k} ${X} ${U}° = ${A}°.`;
  const q = story ? pick(rnd, [`A sprinkler turns through ${fr(k, n)} of a full circle. How many degrees does it turn?`, `A lighthouse light sweeps through ${fr(k, n)} of a full turn. How many degrees does it turn?`, `A robot arm turns through ${fr(k, n)} of a full turn. How many degrees does it turn?`]) : `How many degrees is ${fr(k, n)} of a full turn?`;
  return dq(level, q, A, [[U, `${U}° is only 1/${n} of the turn. ${w}`], [360 - A, `That is the rest of the turn. ${w}`], [k * n, `Each 1/${n} is ${U}°, not ${n}°. ${w}`]], w, U);
};
/** "The minute hand of a clock moves for 35 minutes. How many degrees does it turn?" */
const fmMin: Gen = (rnd, level) => {
  const m = re(() => { const m = int(rnd, 7, 58); return m % 15 ? m : undefined; }), A = 6 * m, w = `60 minutes is a full turn of 360°, so each minute is 1/60 of the turn: 360 ÷ 60 = 6°. ${m} minutes: ${m} ${X} 6° = ${A}°.`;
  return dq(level, `The minute hand of a clock moves for ${m} minutes. How many degrees does it turn?`, A, [[m, `Each minute is 6°, not 1°. ${w}`], [5 * m, `Each minute is 6°, not 5°. ${w}`], [360 - A, `That is the rest of the turn. ${w}`]], w, 6);
};
const FRS = [5, 6, 8, 9, 10, 12];
const frac = (rnd: Rnd) => { const n = pick(rnd, FRS), k = re(() => { const k = int(rnd, 1, n - 1); return gcd(k, n) === 1 ? k : undefined; }); return { n, k, A: (360 / n) * k }; };
/** "Angle A turns through 2/9 of a circle. Angle B turns through 1/6 of a circle. How many degrees bigger is angle A?" */
const fmCmp: Gen = (rnd, level) => {
  const [p, q] = re(() => { const p = frac(rnd), q = frac(rnd); return p.n !== q.n && p.A - q.A >= 20 ? [p, q] : undefined; });
  const D_ = p.A - q.A, w = `Angle A: ${fr(p.k, p.n)} of 360° = ${p.A}°. Angle B: ${fr(q.k, q.n)} of 360° = ${q.A}°. ${p.A}° ${M} ${q.A}° = ${D_}°.`;
  return dq(level, `Angle A turns through ${fr(p.k, p.n)} of a circle. Angle B turns through ${fr(q.k, q.n)} of a circle. How many degrees bigger is angle A than angle B?`, D_, [[p.A, `That is angle A only. ${w}`], [p.A + q.A, `That adds the angles; the question asks how much bigger. ${w}`], [q.A, `That is angle B only. ${w}`]], w, 5);
};
/** "A sprinkler turns 5/12 of a full circle, then 1/4 of a full circle more. How many more degrees until a full turn?" */
const fmRest: Gen = (rnd, level) => {
  const [p, q] = re(() => { const p = frac(rnd), q = frac(rnd); return p.n !== q.n && 360 - p.A - q.A >= 30 ? [p, q] : undefined; }), L = 360 - p.A - q.A, nm = pick(rnd, ["sprinkler", "fan", "wheel", "robot"]);
  const w = `${fr(p.k, p.n)} of 360° is ${p.A}° and ${fr(q.k, q.n)} is ${q.A}°: ${p.A + q.A}° so far. A full turn is 360°: 360° ${M} ${p.A + q.A}° = ${L}°.`;
  return dq(level, `A ${nm} turns ${fr(p.k, p.n)} of a full turn, then ${fr(q.k, q.n)} of a full turn more. How many more degrees must it turn to make a full turn?`, L, [[p.A + q.A, `That is how far it has turned. ${w}`], [360 - p.A, `The second turn was left out. ${w}`], [360 - q.A, `The first turn was left out. ${w}`]], w, 5);
};

// ======================= 15.3.1 measure angles on a circle =======================
/** "Each small angle in the circle is a unit angle of 15°. How many degrees is the shaded angle?" */
const mcUnit: Gen = (rnd, level) => {
  const hard = level === "hard", n = hard ? pick(rnd, [18, 20, 24]) : pick(rnd, [12, 18, 20]), U = 360 / n, k = hard ? int(rnd, n - 6, n - 3) : int(rnd, 3, 7), A = k * U;
  const w = hard ? `Count the unit angles that are not shaded: ${n - k}. They make ${n - k} ${X} ${U}° = ${(n - k) * U}°, so the shaded angle is 360° ${M} ${(n - k) * U}° = ${A}°.` : `Count the shaded unit angles: ${k}. Each is ${U}°: ${k} ${X} ${U}° = ${A}°.`;
  return dq(level, `Each small angle in the circle is a unit angle of ${U}°. How many degrees is the shaded angle?`, A, [[k, `That is the number of unit angles, not the degrees. ${w}`], [360 - A, `That is the part that is not shaded. ${w}`], [A - U, `Count the unit angles again. ${w}`]], w, U, { pic: turnPic(n, k) });
};
/** "How many unit angles of 15° make an angle of 105°?" */
const mcHow: Gen = (rnd, level) => {
  const U = pick(rnd, [5, 15, 20, 30]), k = int(rnd, 4, 12), A = U * k, w = `${A}° ÷ ${U}° = ${k}, because ${k} ${X} ${U}° = ${A}°.`;
  return dq(level, `How many unit angles of ${U}° make an angle of ${A}°?`, k, [[A - U, `That takes ${U} away; divide instead. ${w}`], [360 / U, `That is how many fill a full turn. ${w}`], [A / 10, `Divide by ${U}, not by 10. ${w}`]], w, 1);
};
/** "How many degrees is the marked angle on this dial?" (one ray on 0, or neither) */
const mcDial = (from0: boolean): Gen => (rnd, level) => {
  const [a, b] = re((): number[] | undefined => { const a = from0 ? 0 : 10 * int(rnd, 2, 25), b = a + 10 * int(rnd, 5, 19); return b < 360 && (b - a) % 30 && b % 30 ? [a, b] : undefined; }), A = b - a;
  const w = from0 ? `Start at 0 and count counterclockwise to the second ray: ${b}°.` : `The rays are on ${a}° and ${b}°: ${b}° ${M} ${a}° = ${A}°.`;
  return dq(level, "How many degrees is the marked angle on this dial?", A, [[360 - A, `That is the angle the other way around. ${w}`], [A / 10, `Each small mark is 10°, not 1°. ${w}`], ...(from0 ? [] : [[b, `Start from the first ray, not from 0. ${w}`]] as Cand[])], w, 10, { pic: { kind: "prot", full: true, rays: [a, b], mark: [a, b] } });
};
/** "Each small angle is 1/24 of the circle. How many degrees is the shaded angle?" */
const mcFrac: Gen = (rnd, level) => {
  const n = pick(rnd, [12, 18, 20, 24]), U = 360 / n, k = int(rnd, 3, n / 2 - 1), A = k * U, w = `1/${n} of 360° is ${U}°. The angle turns through ${k} of them: ${k} ${X} ${U}° = ${A}°.`;
  return dq(level, `Each small angle is 1/${n} of the circle. How many degrees is the shaded angle?`, A, [[k, `That is the number of parts, not the degrees. ${w}`], [k * n, `Each part is ${U}°, not ${n}°. ${w}`], [360 - A, `That is the part that is not shaded. ${w}`]], w, U, { pic: turnPic(n, k) });
};

// ======================= 15.3.2 estimate angle measurements =======================
const BENCH = [15, 30, 45, 60, 75, 90, 105, 120, 135, 150, 165];
/** "About how many degrees is this angle?" (the options `gap` apart; tilted from medium on) */
const esPic = (gap: number, tilt: boolean): Gen => (rnd, level) => {
  const opts = re(() => { const o = shuffled(rnd, BENCH).slice(0, 4).sort((a, b) => a - b); return o.every((x, i) => i === 0 || x - o[i - 1] >= gap) ? o : undefined; });
  const T = pick(rnd, opts), d = T + int(rnd, -3, 3), b = tilt ? int(rnd, 0, 180 - d) : 0, R0 = `${T}°`;
  const w = `Compare with a square corner (90°) and half of it (45°): the angle is about ${T}°.`;
  return textQ(level, "About how many degrees is this angle?", R0, opts.filter((x) => x !== T).map((x): TCand => [`${x}°`, `${x}° is ${x < T ? "too small" : "too big"}. ${w}`]), `${R0}. ${w}`, { pic: fan([b, b + d], { labs: [""] }) });
};
const PHR: [string, number, number][] = [
  ["a little more than a right angle", 95, 110], ["a little less than a right angle", 70, 85], ["about half of a right angle", 40, 50],
  ["a little less than a straight angle", 160, 175], ["about a third of a right angle", 28, 32], ["halfway between a right angle and a straight angle", 130, 140],
];
/** "An angle is a little more than a right angle. Which measure could it be?" */
const esPhrase: Gen = (rnd, level) => {
  const ps = shuffled(rnd, PHR).slice(0, 4), [p, lo, hi] = ps[0], v = (r: [string, number, number]) => int(rnd, r[1], r[2]), R0 = `${v(ps[0])}°`;
  const w = `A right angle is 90° and a straight angle is 180°: ${p} is from about ${lo}° to ${hi}°.`;
  return textQ(level, `An angle is ${p}. Which measure could it be?`, R0, ps.slice(1).map((r): TCand => [`${v(r)}°`, `That angle is ${r[0]}. ${w}`]), `${R0}. ${w}`);
};
/** "Eli says this angle is about 40°. What is a better estimate?" (the other scale's number) */
const esFix: Gen = (rnd, level) => {
  const T = pick(rnd, [30, 35, 40, 45, 50, 130, 135, 140, 145, 150]), d = T + int(rnd, -2, 2), b = int(rnd, 0, 180 - d), n = who(rnd), E = 180 - T;
  const w = `The angle is ${T < 90 ? "smaller" : "bigger"} than a square corner, so it is ${T < 90 ? "acute" : "obtuse"}: about ${T}°. ${n}'s ${E}° is the measure of the angle next to it on a straight line.`;
  return textQ(level, `${n} says this angle is about ${E}°. What is a better estimate?`, `${T}°`, [[`${E}°`, `That is ${n}'s estimate, from the wrong side. ${w}`], ["90°", `The angle is not a square corner. ${w}`], [T < 90 ? "170°" : "20°", `That is far too ${T < 90 ? "big" : "small"}. ${w}`]], `${T}°. ${w}`, { pic: fan([b, b + d], { labs: [""] }) });
};

// ======================= 15.4.1 measure angles with a protractor =======================
const pp = (o: { rays: number[]; mark?: [number, number]; names?: string[]; v?: string; pts?: [number, string][] }): CountPic => ({ kind: "prot", ...o });
const MQ = "How many degrees is the marked angle?";
/** one ray on 0 at the right (the inner scale) or at the left (the outer scale) */
const prSide = (left: boolean, step: number): Gen => (rnd, level) => {
  const t = re(() => { const t = step * int(rnd, 20 / step, 160 / step); return t !== 90 ? t : undefined; }), A = left ? 180 - t : t, sc = left ? "outer" : "inner";
  const w = `One ray is on 0 of the ${sc} scale, so read the ${sc} scale where the other ray crosses: ${A}°.`;
  return dq(level, MQ, A, [[180 - A, `That is the ${left ? "inner" : "outer"} scale; it does not start at 0 on this angle's ray. ${w}`]], w, step, { pic: pp({ rays: [left ? 180 : 0, t], mark: left ? [t, 180] : [0, t] }) });
};
/** neither ray on 0: subtract the two readings on one scale */
const prNot0: Gen = (rnd, level) => {
  const [a, b] = re((): number[] | undefined => { const a = 5 * int(rnd, 3, 20), b = a + 5 * int(rnd, 6, 22); return b <= 165 && b !== 90 && a !== 90 ? [a, b] : undefined; }), A = b - a;
  const w = `Neither ray is on 0. On the inner scale the rays cross ${a} and ${b}: ${b}° ${M} ${a}° = ${A}°.`;
  return dq(level, MQ, A, [[b, `That reads one ray only; the other ray is not on 0. ${w}`], [180 - A, `That is the rest of the straight angle. ${w}`], [a, `That reads one ray only. ${w}`]], w, 5, { pic: pp({ rays: [a, b], mark: [a, b] }) });
};
/** "How many degrees is angle BOC?" (three rays, one on 0, letters) */
const prName: Gen = (rnd, level) => {
  const [a, b] = re((): number[] | undefined => { const a = 5 * int(rnd, 5, 18), b = a + 5 * int(rnd, 6, 14); return b <= 160 && a !== 90 && b !== 90 ? [a, b] : undefined; }), [V, P, Q, R] = lets(rnd, 4);
  const dir: Record<string, number> = { [P]: 0, [Q]: a, [R]: b }, [x, y] = shuffled(rnd, pick(rnd, [[Q, R], [P, R], [P, Q]])), A = Math.abs(dir[x] - dir[y]);
  const w = `Angle ${x}${V}${y} is between rays ${V}${x} and ${V}${y}. On the inner scale they cross ${dir[x]} and ${dir[y]}: ${Math.max(dir[x], dir[y])}° ${M} ${Math.min(dir[x], dir[y])}° = ${A}°.`;
  return dq(level, `How many degrees is angle ${x}${V}${y}?`, A, [[180 - A, `That is the other scale. ${w}`], [Math.max(dir[x], dir[y]), `That reading starts at 0, not at ray ${V}${dir[x] < dir[y] ? x : y}. ${w}`], [b - a === A ? a : b - a, `That is another angle in the picture. ${w}`], [b, `That is angle ${P}${V}${R}. ${w}`]], w, 5, { pic: pp({ rays: [0, a, b], names: [P, Q, R], v: V }) });
};

// ======================= 15.4.2 draw angles with a protractor =======================
/** "Mia draws a 40° angle. The first ray goes through 0 on the inner scale. Through which point should the second ray go?" */
const drPt = (side: boolean | null, step: number): Gen => (rnd, level) => {
  const left = side ?? pick(rnd, [true, false]), t = re(() => { const t = step * int(rnd, 20 / step, 160 / step); return Math.abs(t - 90) >= 20 ? t : undefined; }), n = who(rnd), sc = left ? "outer" : "inner";
  const dirOf = (m: number) => (left ? 180 - m : m), ds = [dirOf(t), dirOf(180 - t), dirOf(t + 10), dirOf(t - 10)], ns = lets(rnd, 4), name = (d: number) => ns[ds.indexOf(d)];
  const w = `The first ray is on 0 of the ${sc} scale, so count on the ${sc} scale: point ${name(dirOf(t))} is at ${t}.`;
  return textQ(level, `${n} draws ${aN(t)} angle from the red ray. Which point does the second ray go through?`, `point ${name(dirOf(t))}`, [
    [`point ${name(dirOf(180 - t))}`, `That point is at ${t} on the other scale, which does not start at the first ray. ${w}`], [`point ${name(dirOf(t + 10))}`, `That point is at ${t + 10} on the ${sc} scale. ${w}`], [`point ${name(dirOf(t - 10))}`, `That point is at ${t - 10} on the ${sc} scale. ${w}`],
  ], `point ${name(dirOf(t))}. ${w}`, { pic: pp({ rays: [left ? 180 : 0], pts: ds.map((d): [number, string] => [d, name(d)]).sort((p, q) => p[0] - q[0]) }) });
};
const STEPS = (t: number, A: string, B: string) => [`Draw ray ${A}${B}.`, `Put the center of the protractor on ${A} and its 0 line on ray ${A}${B}.`, `Mark a point at ${t}° on the scale that starts at 0 on ray ${A}${B}.`, `Draw a ray from ${A} through the point at ${t}°.`];
/** "Leo is drawing a 65° angle. He has just done this: … What does he do next?" */
const drNext: Gen = (rnd, level) => {
  const t = 5 * int(rnd, 3, 33), [A, B] = lets(rnd, 2), n = who(rnd), S = STEPS(t, A, B), i = int(rnd, 0, 2), R0 = S[i + 1];
  const w = `The steps: draw a ray, put the protractor's center on its endpoint with 0 on the ray, mark ${t}° on the scale that starts at 0 there, then draw the second ray.`;
  return textQ(level, `${n} is drawing ${aN(t)} angle with a protractor. The step just done: "${S[i]}" What is the next step?`, R0, [
    ...S.filter((_, j) => j !== i + 1 && j !== i).map((s): TCand => [s, `That is not the step right after. ${w}`]),
    [`Put the center of the protractor on ${B} and its 0 line on ray ${A}${B}.`, `The center goes on the endpoint ${A}, where the angle's vertex will be. ${w}`],
    [`Mark a point at ${180 - t}° on the scale that starts at 0 on ray ${A}${B}.`, `The mark is at ${t}°. ${w}`],
  ], `${R0} ${w}`);
};
/** "Ana wanted to draw a 50° angle, but read the other scale. How many degrees is the angle she drew?" */
const drWrong: Gen = (rnd, level) => {
  const t = 5 * int(rnd, 5, 16), left = pick(rnd, [true, false]), n = who(rnd), A = 180 - t, d = left ? t : A;
  const w = `The first ray is on 0 of the ${left ? "outer" : "inner"} scale; on that scale the second ray crosses ${A}. ${n} read ${t} on the other scale.`;
  return dq(level, `${n} wanted to draw ${aN(t)} angle but marked the wrong scale. How many degrees is the angle ${n} drew?`, A, [[t, `${t}° is the angle ${n} wanted. ${w}`], [90 + t, `That adds a right angle. ${w}`], [360 - A, `That is all the way around the other way. ${w}`]], w, 5, { pic: pp({ rays: [left ? 180 : 0, d], mark: left ? [d, 180] : [0, d] }) });
};
/** "The first ray goes through 20 on the inner scale. Which point makes a 45° angle?" */
const drOff: Gen = (rnd, level) => {
  const [a, t] = re((): number[] | undefined => { const a = 10 * int(rnd, 1, 4), t = 5 * int(rnd, 6, 20), d = [a + t, t, a + t + 10, 180 - t]; return a + t + 10 <= 170 && d.every((x, i) => d.every((y, j) => i === j || Math.abs(x - y) >= 10)) ? [a, t] : undefined; });
  const ds = [a + t, t, a + t + 10, 180 - t], ns = lets(rnd, 4), name = (d: number) => ns[ds.indexOf(d)];
  const w = `The first ray is not on 0: count ${t}° on from ${a}: ${a} + ${t} = ${a + t}, point ${name(a + t)}.`;
  return textQ(level, `The red ray is on ${a} of the inner scale. Which point makes ${aN(t)} angle with it?`, `point ${name(a + t)}`, [
    [`point ${name(t)}`, `That point is at ${t}, counted from 0 and not from the first ray. ${w}`], [`point ${name(a + t + 10)}`, `That point is at ${a + t + 10}. ${w}`], [`point ${name(180 - t)}`, `That point is at ${t} on the outer scale. ${w}`],
  ], `point ${name(a + t)}. ${w}`, { pic: pp({ rays: [a], pts: ds.map((d): [number, string] => [d, name(d)]).sort((p, q) => p[0] - q[0]) }) });
};

// ======================= 15.5.1 adjacent angles =======================
const QM = "How many degrees is the ? angle?";
/** parts of a half turn: a start direction and parts (each at least `lo`) */
const halfParts = (rnd: Rnd, k: number, lo: number, total: number) => re(() => {
  const p = Array.from({ length: k - 1 }, () => int(rnd, lo, total - lo * (k - 1))), last = total - p.reduce((a, b) => a + b, 0);
  return last >= lo && last <= 160 && p.every((x) => x <= 160) && new Set([...p, last]).size === k ? [...p, last] : undefined;
});
const dirsOf = (b: number, parts: number[]) => parts.reduce((d, p) => [...d, d[d.length - 1] + p], [b]);
/** "What is the measure of the whole angle?" (two parts) */
const adSum: Gen = (rnd, level) => {
  const W = int(rnd, 70, 165), [a, c] = halfParts(rnd, 2, 25, W), b = int(rnd, 0, 180 - W), w = `The two angles side by side make the whole angle: ${a}° + ${c}° = ${W}°.`;
  return dq(level, "What is the measure of the whole angle?", W, [[Math.abs(a - c), `Add the two angles; do not subtract. ${w}`], [180 - W, `That is what is left of a straight angle. ${w}`]], w, 10, { pic: fan(dirsOf(b, [a, c]), { labs: [`${a}°`, `${c}°`] }) });
};
/** "The whole angle measures 125°. What is the measure of the angle with the question mark?" */
const adPart = (W0: number | null, k: number): Gen => (rnd, level) => {
  const W = W0 ?? int(rnd, 80, 170), parts = halfParts(rnd, k, 22, W), j = int(rnd, 0, k - 1), P = parts[j], others = parts.filter((_, i) => i !== j), b = W === 180 ? 0 : int(rnd, 0, 180 - W);
  const say = W0 === 180 ? "The rays make a straight line, 180°" : W0 === 90 ? "The whole angle is a right angle, 90°" : `The whole angle is ${W}°`;
  const w = `${say}: ${W}° ${others.map((x) => `${M} ${x}°`).join(" ")} = ${P}°.`;
  const q = W0 === 180 ? `The rays make a straight line. ${QM}` : W0 === 90 ? `The whole angle is a right angle. ${QM}` : `The whole angle is ${W}°. ${QM}`;
  return dq(level, q, P, [[W + others[0], `Subtract the angle you know from the whole; do not add. ${w}`], [W0 === 180 ? 90 - others[0] : 180 - others.reduce((a, x) => a + x, 0), W0 === 180 ? `A straight angle is 180°, not 90°. ${w}` : `The whole angle is ${W}°, not a straight angle. ${w}`], ...(k > 2 ? [[W - others[0], `Both angles you know must be taken away. ${w}`]] as Cand[] : [])], w, 10, { pic: fan(dirsOf(b, parts), { labs: parts.map((x, i) => (i === j ? "?" : `${x}°`)) }) });
};
/** "The angles go all the way around the point. What is the measure of the angle with the question mark?" */
const fullParts = (rnd: Rnd, k: number, lo: number, hi: number) => re(() => {
  const p = Array.from({ length: k - 1 }, () => int(rnd, lo, hi)), last = 360 - p.reduce((a, b) => a + b, 0);
  return last >= lo && last <= hi && new Set([...p, last]).size === k ? [...p, last] : undefined;
});
const adAround: Gen = (rnd, level) => {
  const parts = fullParts(rnd, 4, 40, 150), j = int(rnd, 0, 3), P = parts[j], others = parts.filter((_, i) => i !== j), s = others.reduce((a, b) => a + b, 0), b = int(rnd, 0, 89);
  const w = `All the way around a point is 360°: 360° ${others.map((x) => `${M} ${x}°`).join(" ")} = ${P}°.`;
  return dq(level, `The angles fill a full turn. ${QM}`, P, [[180 - s > 0 ? 180 - s : s, 180 - s > 0 ? `All the way around is 360°, not 180°. ${w}` : `That adds the angles you know. ${w}`], [s, `That adds the angles you know. ${w}`], [360 - others[0] - others[1], `All three angles you know must be taken away. ${w}`]], w, 10, { pic: fan(dirsOf(b, parts.slice(0, 3)), { full: true, labs: parts.map((x, i) => (i === j ? "?" : `${x}°`)) }) });
};

// ======================= 15.5.2 angle measures: word problems =======================
/** add: "Ana opens a door 35°. Then Ana opens it 50° more. How many degrees is the door open now?" */
const wpAdd: Gen = (rnd, level) => {
  const a = int(rnd, 21, 75), b = int(rnd, 21, 75), n = who(rnd), T = a + b, w = `The two turns add up: ${a}° + ${b}° = ${T}°.`;
  const q = pick(rnd, [`${n} opens a door ${a}°. Then ${n} opens it ${b}° more. How many degrees is the door open now?`, `A crane's arm turns ${a}°, then ${b}° more the same way. How many degrees does it turn in all?`, `${n} tilts a telescope up ${a}°, then ${b}° more. How many degrees has it tilted in all?`]);
  return dq(level, q, T, [[Math.abs(a - b), `Add the two turns; do not subtract. ${w}`], [180 - T, `That is what is left of a straight angle. ${w}`]], w, 10);
};
/** subtract: "A laptop screen is open 120°. Kai closes it 45°. How many degrees is it open now?" */
const wpSub: Gen = (rnd, level) => {
  const W = int(rnd, 95, 170), a = int(rnd, 21, W - 25), n = who(rnd), L = W - a, w = `It turns back, so subtract: ${W}° ${M} ${a}° = ${L}°.`;
  const q = pick(rnd, [`${n}'s laptop screen is open ${W}°. ${n} closes it ${a}°. How many degrees is it open now?`, `A drawbridge is raised ${W}°. It is lowered ${a}°. How many degrees is it raised now?`, `A lamp's arm makes an angle of ${W}° with the desk. ${n} lowers it ${a}°. What angle does it make now?`]);
  return dq(level, q, L, [[W + a, `It turns back, so subtract; do not add. ${w}`], [a, `That is how much it turned back. ${w}`], [180 - L, `That is what is left of a straight angle. ${w}`]], w, 10);
};
/** "A round pizza is cut into 8 equal slices. Ben eats 3. What angle do the eaten slices make at the center?" */
const wpSlices: Gen = (rnd, level) => {
  const n = pick(rnd, [5, 6, 8, 9, 10, 12]), k = int(rnd, 2, n - 2), U = 360 / n, A = k * U, nm = who(rnd), t = pick(rnd, ["pizza", "pie", "cake"]);
  const w = `The ${n} slices go all the way around, 360°: each is 360° ÷ ${n} = ${U}°, and ${k} slices make ${k} ${X} ${U}° = ${A}°.`;
  return dq(level, `A round ${t} is cut into ${n} equal slices. ${nm} eats ${k} of them. What angle do the eaten slices make at the center?`, A, [[U, `That is one slice. ${w}`], [360 - A, `That is the slices that are left. ${w}`], [k * n, `Each slice is ${U}°, not ${n}°. ${w}`]], w, U);
};
/** "A straight road and a path meet. The path makes a 64° angle with the road. What angle does it make on the other side?" */
const wpLine: Gen = (rnd, level) => {
  const x = int(rnd, 25, 155), L = 180 - x, w = `The two angles together make a straight line, 180°: 180° ${M} ${x}° = ${L}°.`;
  const q = pick(rnd, [`A path meets a straight road. On one side it makes an angle of ${x}° with the road. What angle does it make with the road on the other side?`, `A ladder leans on a straight fence rail. On one side it makes an angle of ${x}° with the rail. What angle does it make with the rail on the other side?`]);
  return dq(level, q, L, [[x, `The two angles are not equal unless both are 90°. ${w}`], [360 - x, `A straight line is 180°, not 360°. ${w}`], [90 - x > 0 ? 90 - x : x - 90, `A straight line is 180°, not 90°. ${w}`]], w, 10);
};
/** "A straight angle is split into 10 equal angles. How many degrees are 3 of them together?" */
const wpEqual: Gen = (rnd, level) => {
  const n = pick(rnd, [4, 5, 6, 9, 10, 12]), k = int(rnd, 2, n - 1), U = 180 / n, A = k * U, nm = who(rnd);
  const w = `A straight angle is 180°: each of the ${n} angles is 180° ÷ ${n} = ${U}°, and ${k} of them make ${k} ${X} ${U}° = ${A}°.`;
  return dq(level, pick(rnd, [`${nm} splits a straight angle into ${n} equal angles. How many degrees are ${k} of them together?`, `A paper fan opens to a straight angle and has ${n} equal folds. How many degrees do ${k} folds make together?`]), A, [[2 * A, `A straight angle is 180°, not 360°. ${w}`], [U, `That is one of the angles. ${w}`], [180 - A, `That is the rest of the straight angle. ${w}`]], w, U);
};
/** "A skater turns 90°, then 120°, then 45°, all the same way. How many more degrees to make a full turn?" */
const wpTurns: Gen = (rnd, level) => {
  const nm = who(rnd);
  if (pick(rnd, [true, false])) {
    const a = 5 * int(rnd, 7, 24), k = re(() => { const k = int(rnd, 3, 6); return k * a <= 360 ? k : undefined; }), T = k * a, w = `${k} turns of ${a}°: ${k} ${X} ${a}° = ${T}°.`;
    return dq(level, `A robot turns ${a}° each time it hears a beep. It hears ${k} beeps. How many degrees does it turn in all?`, T, [[a + k, `Multiply; do not add. ${w}`], [360 - T, `That is what is left of a full turn. ${w}`], [T - a, `That is ${k - 1} turns. ${w}`]], w, a);
  }
  const p = fullParts(rnd, 4, 35, 140), s = p[0] + p[1] + p[2], L = p[3], w = `${p[0]}° + ${p[1]}° + ${p[2]}° = ${s}°, and a full turn is 360°: 360° ${M} ${s}° = ${L}°.`;
  return dq(level, `${nm} skates in a circle, turning ${p[0]}°, then ${p[1]}°, then ${p[2]}°, all the same way. How many more degrees make a full turn?`, L, [[s, `That is how far ${nm} has turned. ${w}`], [360 - p[0] - p[1], `All three turns must be taken away. ${w}`], [s - 180 > 0 ? s - 180 : 180 - s, `A full turn is 360°, not 180°. ${w}`]], w, 10);
};

// ======================= 15.5.3 solve problems involving angle measures =======================
/** an equation, true only for its own x */
type Eq = [string, (x: number) => boolean];
/** "Angle ABC is 130°. Ray BD splits it. Angle ABD is 48°. Which equation can you use to find x, angle DBC?" */
const spEq: Gen = (rnd, level) => {
  const W = int(rnd, 70, 170), a = int(rnd, 20, W - 20), [A, B, Cn, Dn] = lets(rnd, 4), xr = W - a;
  const right: Eq = pick(rnd, [[`${a} + x = ${W}`, (x) => a + x === W], [`x = ${W} ${M} ${a}`, (x) => x === W - a]] as Eq[]);
  const w = `The two angles together make angle ${A}${B}${Cn}: ${a} + x = ${W}, so x = ${W} ${M} ${a} = ${xr}.`;
  return textQ(level, `Angle ${A}${B}${Cn} is ${W}°. Ray ${B}${Dn} splits it into two angles, and angle ${A}${B}${Dn} is ${a}°. Which equation finds x, the measure of angle ${Dn}${B}${Cn}?`, right[0], [
    [`x ${M} ${a} = ${W}`, `That makes x bigger than the whole angle. ${w}`], [`x = ${W} + ${a}`, `That adds the part to the whole. ${w}`], [`x + ${W} = ${a}`, `The whole angle ${W}° is the total, not a part. ${w}`],
  ], `${right[0]}. ${w}`);
};
/** "Angles of 65° and 70° are side by side. How many more degrees make a straight angle?" */
const spMore: Gen = (rnd, level) => {
  const a = int(rnd, 25, 95), b = int(rnd, 25, 150 - a), L = 180 - a - b, w = `${a}° + ${b}° = ${a + b}°, and a straight angle is 180°: 180° ${M} ${a + b}° = ${L}°.`;
  return dq(level, `Angles of ${a}° and ${b}° are side by side. How many more degrees are needed to make a straight angle?`, L, [[a + b, `That is the two angles together. ${w}`], [360 - a - b, `A straight angle is 180°, not 360°. ${w}`], [180 - a, `The ${b}° angle must be taken away too. ${w}`]], w, 10);
};
/** "The rays make a straight line. What is the value of x?" (x, x and a known angle) */
const spTwoX: Gen = (rnd, level) => {
  const x = int(rnd, 30, 75), c = 180 - 2 * x, j = int(rnd, 0, 2), parts = [x, x], labs = ["x", "x"];
  parts.splice(j, 0, c); labs.splice(j, 0, `${c}°`);
  if (c < 25) return spTwoX(rnd, level);
  const w = `x + x + ${c}° = 180°, so the two x's make 180° ${M} ${c}° = ${2 * x}°, and x = ${2 * x}° ÷ 2 = ${x}°.`;
  return dq(level, "The rays make a straight line. What is the value of x?", x, [[2 * x, `That is both x's together; one x is half. ${w}`], [(360 - c) / 2, `A straight line is 180°, not 360°. ${w}`], [x + c, `Take ${c}° away before you halve. ${w}`]], w, 5, { pic: fan(dirsOf(0, parts), { labs }) });
};
/** "Angle PQR is 160°. Angle PQS is 70° and angle SQT is 45°. How many degrees is angle TQR?" */
const spNames: Gen = (rnd, level) => {
  const W = int(rnd, 120, 175), [p, s, t] = halfParts(rnd, 3, 25, W), b = int(rnd, 0, 180 - W), [Q, P, S, T, R] = lets(rnd, 5);
  const w = `Angle ${P}${Q}${R} is made of angles ${P}${Q}${S}, ${S}${Q}${T} and ${T}${Q}${R}: ${W}° ${M} ${p}° ${M} ${s}° = ${t}°.`;
  return dq(level, `Angle ${P}${Q}${R} is ${W}°. Angle ${P}${Q}${S} is ${p}° and angle ${S}${Q}${T} is ${s}°. How many degrees is angle ${T}${Q}${R}?`, t, [[W - p, `Angle ${S}${Q}${T} must be taken away too. ${w}`], [p + s, `That is angle ${P}${Q}${T}. ${w}`], [180 - p - s, `Angle ${P}${Q}${R} is ${W}°, not a straight angle. ${w}`]], w, 5, { pic: fan(dirsOf(b, [p, s, t]), { names: [Q, P, S, T, R] }) });
};
/** "The angles fill a full turn. What is the value of x?" (three equal x's and one known angle) */
const spAroundX: Gen = (rnd, level) => {
  const x = int(rnd, 50, 105), c = 360 - 3 * x, j = int(rnd, 0, 3), parts = [x, x, x], labs = ["x", "x", "x"];
  if (c < 45 || c > 150 || c === x) return spAroundX(rnd, level);
  parts.splice(j, 0, c); labs.splice(j, 0, `${c}°`);
  const w = `x + x + x + ${c}° = 360°, so the three x's make 360° ${M} ${c}° = ${3 * x}°, and x = ${3 * x}° ÷ 3 = ${x}°.`;
  return dq(level, "The angles fill a full turn. What is the value of x?", x, [[3 * x, `That is all three x's; one x is a third. ${w}`], [(360 - c) / 2, `There are three x's, not two. ${w}`], [(180 - c) / 3, `All the way around is 360°, not 180°. ${w}`]], w, 5, { pic: fan(dirsOf(int(rnd, 0, 60), parts.slice(0, 3)), { full: true, labs }) });
};
/** "Three angles make a straight angle: 42°, 67° and x. Which equation finds x?" */
const spEq3: Gen = (rnd, level) => {
  const a = int(rnd, 21, 90), b = int(rnd, 21, 140 - a), xr = 180 - a - b;
  const right: Eq = pick(rnd, [[`${a} + ${b} + x = 180`, (x) => a + b + x === 180], [`x = 180 ${M} ${a} ${M} ${b}`, (x) => x === 180 - a - b]] as Eq[]);
  const w = `The three angles make 180°: ${a} + ${b} + x = 180, so x = 180 ${M} ${a} ${M} ${b} = ${xr}.`;
  return textQ(level, `Three angles make a straight angle: ${a}°, ${b}° and x. Which equation finds x?`, right[0], [
    [`x = ${a} + ${b} + 180`, `The three angles make 180° together; x is not more than 180°. ${w}`], [`${a} + x = ${b} + 180`, `All three angles are on the same side: together they make 180. ${w}`], [`x ${M} ${a} ${M} ${b} = 180`, `That makes x bigger than 180°. ${w}`],
  ], `${right[0]}. ${w}`);
};

// ======================= 15.6.1 choose the appropriate measuring tool (Metric and US) =======================
let US = false;
type Tool = "short" | "long" | "tape" | "scale" | "cup" | "therm" | "prot" | "watch";
const TOOL = (t: Tool) => ({ short: US ? "an inch ruler" : "a centimeter ruler", long: US ? "a yardstick" : "a meter stick", tape: "a measuring tape", scale: "a scale", cup: "a measuring cup", therm: "a thermometer", prot: "a protractor", watch: "a stopwatch" }[t]);
/** [what, best tool, the tools also good enough (left out of the options)] */
const ITEMS = (): [string, Tool, Tool[]][] => [
  [`the length of a pencil, in ${US ? "inches" : "centimeters"}`, "short", ["tape"]], [`the width of a book, in ${US ? "inches" : "centimeters"}`, "short", ["tape"]],
  [`the length of a classroom, in ${US ? "yards" : "meters"}`, "long", ["tape"]], [`the distance around a tree trunk, in ${US ? "inches" : "centimeters"}`, "tape", []],
  [US ? "the weight of a watermelon, in pounds" : "the mass of a watermelon, in kilograms", "scale", []], [`how much juice a mug holds, in ${US ? "cups" : "milliliters"}`, "cup", []],
  [`how warm the water in a pool is, in degrees ${US ? "Fahrenheit" : "Celsius"}`, "therm", []], ["how long a race takes, in seconds", "watch", []],
  ["the angle between two roads that meet", "prot", []], ["how far a door is open, in degrees", "prot", []],
];
const WHY: Record<Tool, string> = { short: "A ruler measures short lengths.", long: "A long straight stick measures long straight lengths.", tape: "A measuring tape bends around curved things.", scale: "A scale measures how heavy things are.", cup: "A measuring cup measures how much liquid.", therm: "A thermometer measures temperature.", prot: "A protractor measures angles in degrees.", watch: "A stopwatch measures time." };
const tlQ = (level: Level, q: string, t: Tool, skip: Tool[], rnd: Rnd) => {
  const R0 = TOOL(t), others = shuffled(rnd, (Object.keys(WHY) as Tool[]).filter((x) => x !== t && !skip.includes(x) && !(t === "short" && x === "long") && !(t === "long" && x === "short")));
  return textQ(level, q, R0, others.map((x): TCand => [TOOL(x), `${WHY[x]} ${WHY[t]}`]), `${R0}. ${WHY[t]}`);
};
/** "Which tool is best to measure the length of a pencil, in centimeters?" (not an angle) */
const tlWhich = (angle: boolean): Gen => (rnd, level) => {
  const [w, t, skip] = pick(rnd, ITEMS().filter(([, t]) => (t === "prot") === angle));
  return tlQ(level, `Which tool is best to measure ${w}?`, t, skip, rnd);
};
/** "Which tool is best to measure the distance around a tree trunk?" (a near tool is a mistake) */
const tlBest: Gen = (rnd, level) => {
  const [w, t, near]: [string, Tool, Tool[]] = pick(rnd, [
    [`the distance around a tree trunk, in ${US ? "inches" : "centimeters"}`, "tape", ["short", "long"]],
    [`the length of a classroom, in ${US ? "yards" : "meters"}`, "long", ["short", "prot"]], [`the length of an ant, in ${US ? "inches" : "centimeters"}`, "short", ["long", "prot"]],
  ] as [string, Tool, Tool[]][]);
  const R0 = TOOL(t), why: Record<string, string> = { short: "a ruler is too short for long lengths", long: "a long stick cannot bend and is too big for tiny things", prot: "a protractor measures angles, not lengths" };
  const big = R0.replace(/^a/, "A"), W = t === "tape" ? `Only ${R0} bends around it.` : t === "long" ? `${big} is long and straight.` : `${big} has small marks.`;
  return textQ(level, `Which tool is best to measure ${w}?`, R0, [...near.map((x): TCand => [TOOL(x), `${why[x]}. ${W}`.replace(/^./, (c) => c.toUpperCase())]), ["a scale", `A scale measures how heavy things are. ${W}`], ["a thermometer", `A thermometer measures temperature. ${W}`]], `${R0}. ${W}`);
};
/** "Mia measures something with a protractor. Which unit could the answer be in?" */
const tlUnit: Gen = (rnd, level) => {
  const U: [Tool, string][] = [["prot", "degrees"], ["short", US ? "inches" : "centimeters"], ["scale", US ? "pounds" : "kilograms"], ["cup", US ? "cups" : "milliliters"]], [t, u] = pick(rnd, U), n = who(rnd);
  return textQ(level, `${n} measures something with ${TOOL(t)}. Which unit could the answer be in?`, u, U.filter(([x]) => x !== t).map(([x, v]): TCand => [v, `${v[0].toUpperCase() + v.slice(1)} go with ${TOOL(x)}. ${WHY[t]}`]), `${u}. ${WHY[t]}`);
};
/** "Sam measures an obtuse angle with a protractor and reads 50°. What is the right measure?" */
const tlRead: Gen = (rnd, level) => {
  const r = int(rnd, 21, 79), n = who(rnd), A = 180 - r, w = `An obtuse angle is more than 90°, so ${r}° came from the wrong scale. The two scales add up to 180°: 180° ${M} ${r}° = ${A}°.`;
  return dq(level, `${n} measures an obtuse angle with a protractor and reads ${r}° on the wrong scale. What is the right measure?`, A, [[r, `${r}° is acute, but the angle is obtuse. ${w}`], [90 + r, `The scales add up to 180°; do not add a right angle. ${w}`], [360 - r, `The scales add up to 180°, not 360°. ${w}`]], w, 10);
};
/** "A rope lies along a measuring tape from the 137 cm mark to the 512 cm mark. How long is the rope?" */
const tlTape: Gen = (rnd, level) => {
  const a = US ? int(rnd, 13, 48) : int(rnd, 112, 389), b = a + (US ? int(rnd, 25, 70) : int(rnd, 150, 600)), L = b - a, u = US ? "in." : "cm", t = pick(rnd, ["rope", "ribbon", "hose"]);
  const w = `The ${t} does not start at 0: ${cm(b)} ${M} ${cm(a)} = ${cm(L)} ${US ? "inches" : "centimeters"}`;
  return dq(level, `A ${t} lies along a measuring tape from the ${cm(a)} ${u} mark to the ${cm(b)} ${u} mark. How long is the ${t}, in ${US ? "inches" : "centimeters"}?`, L, [[b, `${cm(b)} is where it ends; it does not start at 0. ${w}.`], [a + b, `Subtract the start; do not add it. ${w}.`], [L + 1, `Count the length between the marks, not the marks. ${w}.`]], `${w}.`, US ? 1 : 10);
};

// ======================= chapters =======================
const T15 = {
  pm: Q6(pmLine, pmRay, pmSeg, pmAng, pmRays, pmBig),
  kd: Q6(kdName, kdTwo, kdClock, kdThree, kdTrue, kdAround),
  fc: Q6(fcPic, fcDeg1, fcSimple(false), fcClock, fcSimple(true), fcSimpPic),
  fm: Q6(fmUnit, fmK(false), fmMin, fmK(true), fmCmp, fmRest),
  mc: Q6(mcUnit, mcHow, mcDial(true), mcFrac, mcDial(false), mcUnit),
  es: Q6(esPic(40, false), esPhrase, esPic(30, true), esPhrase, esPic(20, true), esFix),
  pr: Q6(prSide(false, 10), prSide(true, 10), prSide(false, 5), prSide(true, 5), prNot0, prName),
  dr: Q6(drPt(false, 10), drPt(true, 10), drPt(null, 5), drNext, drWrong, drOff),
  ad: Q6(adSum, adPart(null, 2), adPart(180, 2), adPart(90, 2), adPart(180, 3), adAround),
  wp: Q6(wpAdd, wpSub, wpSlices, wpLine, wpEqual, wpTurns),
  sp: Q6(spEq, spMore, spTwoX, spNames, spAroundX, spEq3),
  tl: Q6(tlWhich(false), tlWhich(true), tlUnit, tlBest, tlRead, tlTape),
};
const IN15 = (us: boolean): Record<keyof typeof T15, IntroPart[]> => ({
  pm: I("Name and count lines, rays and segments", "A line can be named by any two of its points, in either order. A ray is named by its endpoint first, then any other point on it, so one ray can have several names. A line segment is named by its two endpoints. To count segments, pair each point with every point after it. To count rays named by two points, the points between start a ray each way and the end points start one. To count angles, pair every two rays from the vertex. The largest angle is between the two outside rays.", "Six points on a line: 5 + 4 + 3 + 2 + 1 = 15 segments."),
  kd: I("Kinds of angles from what you know", "Acute is less than 90°, right is exactly 90°, obtuse is between 90° and 180°, straight is exactly 180°. Angles that make a straight angle add up to 180°, and angles all the way around a point add up to 360°: subtract the ones you know, then name the kind of the last one. On a clock, each hour space is 30°, and the hour hand moves too: halfway to the next number at half past. Test a sentence about angles with numbers.", "At 1:10 the minute hand is on the 2 and the hour hand is a sixth of the way past the 1: 25° apart, acute."),
  fc: I("An angle is a fraction of a circle", "A one-degree angle turns through 1/360 of a circle, so an angle of some degrees is that many 360ths. In a picture, the bottom number is the number of equal parts of the circle and the top number is the parts the angle turns through. For simplest form, divide the top and the bottom by the same number. The minute hand makes a full turn in 60 minutes, so minutes are 60ths of a turn.", "350° is 350/360 = 35/36 of a turn. 22 minutes is 22/60 = 11/30 of a turn."),
  fm: I("Find an angle from a fraction", "A full turn is 360°. For 1/n of a turn, divide 360° by n. For a fraction like 5/n, find 1/n first, then multiply by the top number. The minute hand turns 360° in 60 minutes: 6° each minute. To compare two angles, find both in degrees, then subtract. To find what is left of a full turn, add the turns, then subtract from 360°.", "7/24 of a turn: 1/24 is 15°, so 7/24 is 105°."),
  mc: I("Measure with unit angles", "An angle that turns through n one-degree angles measures n degrees. When a circle is cut into equal unit angles, count the unit angles inside the angle and multiply by the size of one. To find how many unit angles make an angle, divide. A dial marked in degrees is like a ruler bent around a circle: from 0, read where the ray points; between two rays, subtract the smaller reading from the bigger.", "Unit angles of 40°: 7 of them make 280°. Rays at 25° and 115° on a dial make 90°."),
  es: I("Estimate an angle", "Compare with angles you know: a square corner is 90°, half of it is 45°, a straight line is 180°, and halfway between a square corner and a straight line is 135°. Smaller than a square corner: under 90°. Bigger: over 90°. Then decide how much smaller or bigger. Turning the page so one ray lies flat can help. An estimate is close, not exact: choose the measure nearest to what you see.", "An angle a bit wider than half a square corner is about 50° to 55°."),
  pr: I("Read a protractor", "Put the center on the vertex and 0 on one ray. A protractor has two scales: use the one that starts at 0 on that ray, the inner scale for a ray to the right and the outer scale for a ray to the left. Read where the other ray crosses: numbers are written every 20°, long marks are every 10° and short marks every 5°. Check: an acute angle reads less than 90 and an obtuse angle more. When neither ray is on 0, read both rays on the same scale and subtract.", "Rays at 12 and 147 on the inner scale: 147° − 12° = 135°."),
  dr: I("Draw an angle with a protractor", "First draw a ray. Next put the center of the protractor on its endpoint and the 0 line on the ray. Then find the angle's number on the scale that starts at 0 on your ray and mark a point there. Last, draw a ray from the endpoint through the point. If the first ray is not on 0, count on from where it crosses. Check that the angle looks acute or obtuse as it should.", "For 72° with the first ray on 0 of the inner scale, mark 72 on the inner scale; 72 on the outer scale would make 108°."),
  ad: I("Adjacent angles add up", "Adjacent angles share a vertex and a ray and sit side by side. Their measures add up to the whole angle. To find a missing part, subtract the parts you know from the whole: a right angle is 90°, a straight line is 180°, and all the way around a point is 360°.", "Parts of 33° and 28° make 61°. A straight line with 151° and 17° leaves 12°."),
  wp: I("Angle word problems", "Think of the turn. Turning more the same way: add. Turning back: subtract. Equal slices of a circle: divide 360° by the number of slices, then multiply by the slices you need; equal parts of a straight angle: divide 180°. Two angles on a straight line make 180°, and turns that make a full turn make 360°. Equal turns again and again: multiply.", "A wheel turns 205°, then 115° more: 320° in all, 40° short of a full turn."),
  sp: I("Equations with angles", "Use x for the angle you do not know. Parts that make a whole: part + x = whole, so x = whole − part. A straight line is 180° and a full turn is 360°. Equal angles: take the angle you know away first, then divide by how many x's there are. Check: put your x back in and see that the parts make the whole.", "x + x + 16° = 180°: the two x's make 164°, so x = 82°."),
  tl: I("Choose a measuring tool", `Think about what you measure. Length: ${us ? "an inch ruler" : "a centimeter ruler"} for short things, ${us ? "a yardstick" : "a meter stick"} for long straight things, a measuring tape to go around curves. Angles: a protractor, in degrees. How heavy: a scale. Liquids: a measuring cup. Temperature: a thermometer. Time: a stopwatch. When a thing does not start at 0, subtract the start from the end. On a protractor, an obtuse angle reads more than 90.`, us ? "A strip from the 145 in. mark to the 290 in. mark is 145 in. long." : "A strip from the 345 cm mark to the 1,020 cm mark is 675 cm long."),
});
const IM = IN15(false), IU = IN15(true);

/** Each chapter (and the US version) reads the seed with its own stride, so neighboring chapters show other numbers. */
const by = (j: number, quiz: GkChapter["quiz"]): GkChapter["quiz"] => (rnd) => quiz(() => { for (let i = 1; i < j; i++) rnd(); return rnd(); });
const usQuiz = (quiz: GkChapter["quiz"]): GkChapter["quiz"] => (rnd) => { US = true; try { return quiz(rnd); } finally { US = false; } };
let J = 0;
const CH = (id: string, k: keyof typeof T15): GkChapter => { J++; return C(id, IM[k], by(J, T15[k])); };
const CU = (id: string, k: keyof typeof T15): GkChapter => { J++; return { ...C(id, IM[k], by(J, T15[k])), us: { intro: IU[k], quiz: C(id, IU[k], usQuiz(by(J + 3, T15[k]))).quiz } }; };

export const CHAPTERS: GkChapter[] = [
  CH("15.1.1", "pm"), CH("15.1.2", "kd"),
  CH("15.2.1", "fc"), CH("15.2.2", "fm"),
  CH("15.3.1", "mc"), CH("15.3.2", "es"),
  CH("15.4.1", "pr"), CH("15.4.2", "dr"),
  CH("15.5.1", "ad"), CH("15.5.2", "wp"), CH("15.5.3", "sp"),
  CU("15.6.1", "tl"),
];
