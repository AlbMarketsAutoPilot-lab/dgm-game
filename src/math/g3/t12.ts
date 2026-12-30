// Math mode M9, Grade 3 Topic 12
// ==== Topic 12: Understand Fractions as Numbers. Grade 1 cuts circles and rectangles into halves and fourths (in words);
// Grade 2 Topics 13 and 16 cut shapes into halves to eighths, name the parts, write 1/n and k/n for shaded parts, pick
// the shape that shows a fraction and find what is left of a cake. Topic 12 goes further (Common Core 3.G.A.2,
// 3.NF.A.1-3, 3.MD.B.4): equal parts are equal in AREA, not in shape (counted in squares on grid paper); the cuts that
// make a number of parts, parts cut again, a part's squares from a tray's; a unit fraction from one part only, the whole
// from one part, and who is right; a fraction as parts of 1/n put together; fraction bars (sums of unit fractions, the
// rest of the bar, same tops compared, a child's mistake); the whole found from a part; fractions on number lines from 0
// to 1 (the spaces counted, not the ticks; points graphed, hops, a stretch of the line, a trail) and past 1 (fifths of
// a whole named n/n, k/n past a whole); measuring to the nearest half and fourth of an inch; line plots in halves and
// fourths (made from a list, read, a rubbed-out column, the spread); fraction word problems (eaten, left, together, the
// rest, more than, how many more parts; unit fractions shared with yourself counted, the whole from a unit part). The
// wrong answers are the common mistakes: the ticks counted instead of the spaces, the white part for the shaded one, the
// numbers swapped, squares counted instead of parts, the person sharing left out, the end of a thing read where it does
// not start at 0. Denominators 2, 3, 4, 6 and 8 (3.NF); the introductions use fifths and tenths. ====
import { ex, type GkChapter, int, NAMES, type Opt, pick, pickOne, type Rnd, shuffled, six } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import { numQ, textQ } from "../g1";
import { C, re } from "./shared";
import { both, isUS } from "../both";
import type { CountPic, LenThing, Share } from "../../render/art-count";
import { mixedText } from "../../render/art-frac";

export type Gen = (rnd: Rnd, level: Level) => Question;
export type Cand = [number, string];
export type TCand = [string, string];
type Pt = [number, number];
const Q6 = (...f: Gen[]) => (rnd: Rnd): Question[] => six((i, level) => f[i](rnd, level));
export const who = (rnd: Rnd) => pick(rnd, NAMES);
export const two = (rnd: Rnd) => shuffled(rnd, NAMES).slice(0, 2);
export const f = (k: number, n: number) => `${k}/${n}`;
export const FN: Record<number, [string, string]> = { 2: ["half", "halves"], 3: ["third", "thirds"], 4: ["fourth", "fourths"], 6: ["sixth", "sixths"], 8: ["eighth", "eighths"] };
export const DEN = [2, 3, 4, 6, 8];
export const COL = ["blue", "green", "orange", "yellow", "pink", "purple"];
export const BCOL = ["blue", "green", "orange", "pink"];
/** The value of "3/4", "2 1/2" or "3". */
export const fv = (s: string): number => { const m = /^(?:(\d+) )?(\d+)\/(\d+)$/.exec(s); if (m) return (m[1] ? Number(m[1]) : 0) + Number(m[2]) / Number(m[3]); return /^\d+$/.test(s) ? Number(s) : NaN; };
/** A number answer (mistakes of 0 or less dropped; numQ adds near numbers where a side is short). */
export const nq = (level: Level, question: string, n: number, cands: Cand[], right: string, extra: Partial<Question> = {}) => {
  const how = right.replace(/^\d+\. /, ""), near = [1, -1, 2, -2, 3].map((d): Cand => [n + d, `${d > 0 ? "Too many" : "Too few"} by ${Math.abs(d)}. ${how}`]);
  return numQ(level, question, n, [...cands, ...near].filter(([x]) => x > 0), right, { shuffle: true, ...extra }, 200);
};
/** A text answer; wrong options worth the same as the answer (4/8 for 1/2) are dropped. */
export const tq = (level: Level, question: string, answer: string, cands: TCand[], why: string, extra: Partial<Question> = {}) => {
  const v = fv(answer);
  return textQ(level, question, answer, cands.filter(([o]) => o !== answer && !(Number.isFinite(v) && fv(o) === v) && !/(^|\D)0\//.test(o) && !/\/0$/.test(o)), `${answer}. ${why}`, extra);
};
export const sumOf = (k: number, n: number) => Array.from({ length: k }, () => f(1, n)).join(" + ");

// ---- shapes ----
/** The outline of a group of unit squares (x to the right, y down), going round it once. */
function outline(cells: Pt[]): Pt[] {
  const key = (p: Pt) => `${p[0]},${p[1]}`, edges = new Map<string, Pt>();
  for (const [x, y] of cells) {
    const sq: Pt[] = [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]];
    for (let i = 0; i < 4; i++) { const a = sq[i], b = sq[(i + 1) % 4]; if (edges.has(`${key(b)}>${key(a)}`)) edges.delete(`${key(b)}>${key(a)}`); else edges.set(`${key(a)}>${key(b)}`, b); }
  }
  const next = new Map<string, Pt>(); for (const [k, b] of edges) next.set(k.split(">")[0], b);
  const start = [...next.keys()][0].split(",").map(Number) as Pt, out: Pt[] = [start];
  for (let p = next.get(key(start))!; key(p) !== key(start); p = next.get(key(p))!) out.push(p);
  return out.filter((p, i) => { const a = out[(i + out.length - 1) % out.length], b = out[(i + 1) % out.length]; return !((a[0] === p[0] && p[0] === b[0]) || (a[1] === p[1] && p[1] === b[1])); });
}
/** A rectangle on grid paper cut into parts: one letter per square, the same letter one part. */
const lay = (rows: string[]): Share => {
  const ids = [...new Set(rows.join(""))];
  return { shape: "rect", w: rows[0].length, h: rows.length, grid: true, parts: ids.map((id) => outline(rows.flatMap((r, y) => [...r].flatMap((ch, x): Pt[] => (ch === id ? [[x, y]] : []))))) };
};
/** Equal parts of different shapes (and parts that are not equal), by the rectangle's size and the number of parts. */
const FAIR: Record<string, Record<number, string[]>> = {
  "4x3": { 2: ["AAAB", "ABBB", "AABB"], 3: ["AABB", "ACCB", "ACCB"], 4: ["AABB", "ACDB", "CCDD"], 6: ["AABC", "DEBC", "DEFF"] },
  "4x4": { 2: ["AAAB", "AABB", "AABB", "ABBB"], 4: ["AAAB", "CABB", "CCDB", "CDDD"], 8: ["ABBC", "ADEC", "FDEG", "FHHG"] },
  "4x2": { 2: ["AAAB", "ABBB"], 4: ["ABBC", "ADDC"] },
  "3x2": { 2: ["AAB", "ABB"], 3: ["ABB", "ACC"] },
  "6x2": { 3: ["AABBBB", "AACCCC"], 4: ["AABBBC", "ADDDCC"], 6: ["ABBCDD", "AEECFF"] },
};
const UNFAIR: Record<string, Record<number, string[]>> = {
  "4x3": { 2: ["AAAB", "ABBB", "ABBB"], 3: ["AAAB", "BBBB", "CCCC"], 4: ["AABB", "ACBB", "CCDD"], 6: ["AABC", "DABC", "DEFF"] },
  "4x4": { 2: ["AAAB", "AAAB", "AABB", "ABBB"], 4: ["AAAB", "AABB", "CCDB", "CCDD"], 8: ["ABBC", "ADDC", "FDEG", "FHHG"] },
  "4x2": { 2: ["AABB", "ABBB"], 4: ["ABBB", "ADCC"] },
  "3x2": { 2: ["AAA", "ABB"], 3: ["AAB", "ACC"] },
  "6x2": { 3: ["AABBBB", "ACCCCC"], 4: ["AABBCC", "ADDDDC"], 6: ["ABBCDD", "AEEEFF"] },
};
const sizesFor = (n: number) => Object.keys(FAIR).filter((z) => FAIR[z][n]);
const fairL = (rnd: Rnd, n: number, z = pick(rnd, sizesFor(n))) => lay(FAIR[z][n]);
const unfairL = (rnd: Rnd, n: number, z = pick(rnd, sizesFor(n))) => lay(UNFAIR[z][n]);
const cellArea = (p: Pt[]) => Math.abs(p.reduce((a, q, i) => { const r = p[(i + 1) % p.length]; return a + q[0] * r[1] - r[0] * q[1]; }, 0)) / 2;
const areas = (s: Share) => (s.shape === "rect" ? s.parts.map((p) => cellArea(p as Pt[])) : []);
/** n strips across (or one above the other), n parts around a circle, or a grid of n squares. */
export const stripsS = (n: number, across = true): Share => ({ shape: "rect", w: across ? 8 : 6, h: across ? 4 : 4, parts: Array.from({ length: n }, (_, i): Pt[] => (across ? [[(8 * i) / n, 0], [(8 * (i + 1)) / n, 0], [(8 * (i + 1)) / n, 4], [(8 * i) / n, 4]] : [[0, (4 * i) / n], [6, (4 * i) / n], [6, (4 * (i + 1)) / n], [0, (4 * (i + 1)) / n]])) });
export const circleS = (n: number): Share => ({ shape: "circle", parts: Array.from({ length: n }, (_, i): [number, number] => [-90 + (360 * i) / n, -90 + (360 * (i + 1)) / n]) });
const cells = (c: number, r: number): Pt[][] => Array.from({ length: c * r }, (_, i) => { const x = i % c, y = Math.floor(i / c); return [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]] as Pt[]; });
export const gridS = (c: number, r: number): Share => ({ shape: "rect", w: c, h: r, parts: cells(c, r) });
const GRID: Record<number, [number, number]> = { 4: [2, 2], 6: [3, 2], 8: [4, 2] };
/** A model cut into n equal parts: strips, a circle, a grid, or parts of different shapes on grid paper. */
function model(rnd: Rnd, n: number): Share {
  const forms = ["strips", "circle", ...(GRID[n] ? ["grid"] : []), ...(n <= 4 ? ["down"] : []), ...(sizesFor(n).length ? ["lay"] : [])], fm = pick(rnd, forms);
  if (fm === "circle") return circleS(n);
  if (fm === "grid") return gridS(...GRID[n]);
  if (fm === "down") return stripsS(n, false);
  if (fm === "lay") return fairL(rnd, n);
  return stripsS(n, true);
}
export const shade = (rnd: Rnd, s: Share, k: number): Share => ({ ...s, shade: shuffled(rnd, s.parts.map((_, i) => i)).slice(0, k) } as Share);
export const SP = (s: Share): CountPic => ({ kind: "share", s });
/** "Which model …?" with models as answers, each its own color. */
export function pickS(rnd: Rnd, level: Level, question: string, right: Share, why: string, wrongs: [Share, string][], word = "model"): Question {
  const cs = shuffled(rnd, [0, 1, 2, 3, 4, 5]);
  const opt = (s: Share, i: number, ok: boolean, w: string): Opt => ({ label: `the ${COL[cs[i]]} ${word}`, pic: SP({ ...s, c: cs[i] } as Share), ok, why: w });
  return pickOne(rnd, level, question, [opt(right, 0, true, why), ...wrongs.slice(0, 3).map(([s, w], i) => opt(s, i + 1, false, w))]);
}
export const BP = (n: number, k: number, c = 0, lab = false): CountPic => ({ kind: "fbar", bars: [{ n, k, ...(lab ? { lab: true } : {}) }], c });
/** "Which bar …?" with fraction bars as answers ([n, k] each). */
export function pickB(rnd: Rnd, level: Level, question: string, right: [number, number], why: string, wrongs: [[number, number], string][]): Question {
  const cs = shuffled(rnd, [0, 1, 2, 3]), seen = new Set([right.join()]), ws = wrongs.filter(([b]) => { const k = b.join(); if (seen.has(k) || b[1] < 0 || b[1] > b[0]) return false; seen.add(k); return true; });
  const opt = (b: [number, number], i: number, ok: boolean, w: string): Opt => ({ label: `the ${BCOL[cs[i]]} bar`, pic: BP(b[0], b[1], cs[i]), ok, why: w });
  return pickOne(rnd, level, question, [opt(right, 0, true, why), ...ws.slice(0, 3).map(([b, w], i) => opt(b, i + 1, false, w))]);
}
export type Food = "pizza" | "pie" | "cake";
export const FOODS: Food[] = ["pizza", "pie", "cake"];
export const foodS = (food: Food, n: number): Share => ({ ...(food === "cake" ? stripsS(n, true) : circleS(n)), look: food } as Share);
export const kOf = (rnd: Rnd, n: number, lo = 1) => re(() => { const k = int(rnd, lo, n - 1); return 2 * k !== n || n <= 3 ? k : undefined; });
const shapeWord = (s: Share) => (s.shape === "circle" ? "circle" : "rectangle");

// ---- 12-1: equal parts ----
const egCount: Gen = (rnd, level) => {
  const n = pick(rnd, [3, 4, 6]), s = fairL(rnd, n), A = s.shape === "rect" ? s.w * s.h : 0, k = A / n, why = `${A} squares in ${n} parts of the same area: ${A} ÷ ${n} = ${k} squares in each part. Count the squares of one part to check.`;
  return nq(level, `This rectangle is cut into ${n} parts with the same area. How many squares are in each part?`, k, [[n, `${n} is the number of parts. ${why}`], [A, `That is the whole rectangle. ${why}`], [A - k, `That is all the other parts. ${why}`]], `${k}. ${why}`, { pic: SP(s) });
};
const andL = (l: number[]) => `${l.slice(0, -1).join(", ")} and ${l[l.length - 1]}`;
const egPick: Gen = (rnd, level) => {
  const n = pick(rnd, [2, 3, 4]), z = pick(rnd, sizesFor(n)), others = DEN.filter((m) => m !== n && FAIR[z][m]), m = pick(rnd, others), s = lay(FAIR[z][n]), A = s.shape === "rect" ? s.w * s.h : 0;
  const ws: [Share, string][] = [[lay(UNFAIR[z][n]), `Its parts have ${andL(areas(lay(UNFAIR[z][n])))} squares: not the same area.`], [lay(FAIR[z][m]), `It has ${m} equal parts, not ${n}.`], [lay(UNFAIR[z][m]), `It has ${m} parts, and they are not equal.`]];
  return pickS(rnd, level, `Which rectangle is cut into ${n} equal parts?`, s, `Each of its ${n} parts has ${A / n} squares: the same area, even where the shapes are different.`, ws, "rectangle");
};
const egUnit: Gen = (rnd, level) => {
  const n = pick(rnd, [3, 4, 6, 8]), s = shade(rnd, fairL(rnd, n), 1), A = s.shape === "rect" ? s.w * s.h : 0, k = A / n, why = `The shaded part is 1 of ${n} parts with the same area: 1/${n}. Its shape does not matter.`;
  return tq(level, `The ${n} parts of this rectangle have the same area. What fraction of the area is the shaded part?`, f(1, n), [[f(1, k), `${k} is the number of squares in a part. ${why}`], [f(1, A), `That is one square. ${why}`], [f(n, 1), `The numbers are swapped. ${why}`], [f(1, n - 1), `Count every part, the shaded one too. ${why}`], [f(n - 1, n), `That is the part not shaded. ${why}`]], why, { pic: SP(s) });
};
const egNot: Gen = (rnd, level) => {
  const n = pick(rnd, [2, 3, 4, 6]), z = pick(rnd, sizesFor(n)), bad = lay(UNFAIR[z][n]), A = bad.shape === "rect" ? bad.w * bad.h : 0;
  const goods = shuffled(rnd, DEN.filter((m) => FAIR[z][m])).map((m): [Share, string] => [lay(FAIR[z][m]), `Each of its ${m} parts has ${A / m} squares: they are equal.`]);
  while (goods.length < 3) goods.push([gridS(...(z.split("x").map(Number) as [number, number])), `Each of its ${A} parts is 1 square: they are equal.`]);
  return pickS(rnd, level, `Which rectangle is NOT cut into equal parts?`, bad, `Its parts have ${andL(areas(bad))} squares: not all the same area.`, goods, "rectangle");
};
/** [rows, columns, squares in a part]: rows × columns squares cut into 2, 3, 4, 6 or 8 parts. */
const rck = (rnd: Rnd, big: boolean) => re(() => { const r = int(rnd, 2, big ? 6 : 4), c = int(rnd, r, 8), A = r * c, n = pick(rnd, DEN), k = A / n; return Number.isInteger(k) && k >= 2 && k !== n && k !== r && k !== c && A <= 48 && (!big || A >= 20) ? [r, c, k, n] : undefined; });
const egFrac: Gen = (rnd, level) => {
  const [r, c, k, n] = rck(rnd, true), A = r * c, why = `${r} × ${c} = ${A} squares. ${A} ÷ ${k} = ${n} equal parts, so each part is 1/${n}.`;
  return tq(level, `A rectangle has ${r} rows of ${c} squares. It is cut into equal parts of ${k} squares each. What fraction of the rectangle is each part?`, f(1, n), [[f(1, k), `${k} is the squares in a part. ${why}`], [f(1, A), `That is one square. ${why}`], [f(1, r), `${r} is the rows. ${why}`], [f(1, c), `${c} is the squares in a row. ${why}`], [f(1, n + 1), why]], why);
};
const egArea: Gen = (rnd, level) => {
  const [r, c, k, n] = rck(rnd, true), A = r * c, nm = who(rnd), why = `${r} × ${c} = ${A} squares; ${A} ÷ ${n} = ${k} squares in each part.`;
  return nq(level, `${nm} cuts a rectangle of ${r} rows of ${c} squares into ${n} parts with the same area. How many squares does each part have?`, k, [[A, `That is the whole rectangle. ${why}`], [n, `${n} is the number of parts. ${why}`], [A - n, `Share the squares; do not take away. ${why}`], [c, `${c} is one row. ${why}`]], `${k}. ${why}`);
};

const THINGS2 = ["pan of corn bread", "ribbon", "garden", "sheet of paper", "tray of fudge"];
const mkCuts: Gen = (rnd, level) => {
  const n = pick(rnd, [3, 4, 6, 8]), why = `${n} equal parts need ${n - 1} cuts: the first cut makes 2 parts, and each cut after it makes one more.`;
  return nq(level, `How many straight cuts across a strip make ${FN[n][1]}?`, n - 1, [[n, `${n} is the number of parts; the last part needs no cut. ${why}`], [n + 1, `That makes ${n + 2} parts. ${why}`], [n / 2 > 1 ? n / 2 : n + 2, why]], `${n - 1}. ${why}`);
};
const mkHalf: Gen = (rnd, level) => {
  const m = pick(rnd, [2, 3, 4]), t = pick(rnd, THINGS2), r = FN[2 * m][1], why = `${m} parts, each cut in 2: ${m} × 2 = ${2 * m} equal parts, called ${r}.`;
  return tq(level, `A ${t} is cut into ${FN[m][1]}. Then each ${FN[m][0]} is cut in half. What are the new parts called?`, r, ["halves", "thirds", "fourths", "sixths", "eighths"].map((o): TCand => [o, o === FN[m][1] ? `That is before the cuts in half. ${why}` : `Count the parts: ${o} are ${DEN[["halves", "thirds", "fourths", "sixths", "eighths"].indexOf(o)]} equal parts. ${why}`]), why);
};
const TRAYS: [number, number][] = [[4, 3], [4, 2], [6, 2], [4, 4], [6, 4], [3, 2]];
const mkGrid: Gen = (rnd, level) => {
  const [c, r, n] = re(() => { const [c, r] = pick(rnd, TRAYS), n = pick(rnd, DEN); return (c * r) % n === 0 && c * r > n ? [c, r, n] : undefined; }), A = c * r, k = A / n, nm = who(rnd), why = `${FN[n][1][0].toUpperCase()}${FN[n][1].slice(1)} are ${n} equal parts: ${A} ÷ ${n} = ${k} squares in each ${FN[n][0]}.`;
  return nq(level, `${nm} cuts this tray of ${A} squares into ${FN[n][1]}. How many squares go in each ${FN[n][0]}?`, k, [[n, `${n} is the number of parts. ${why}`], [A - k, `That is all the other parts. ${why}`], [A - n, `Share the squares; do not take away. ${why}`]], `${k}. ${why}`, { pic: SP({ ...gridS(c, r), grid: true } as Share) });
};
const mkPick: Gen = (rnd, level) => {
  const z = pick(rnd, ["4x3", "4x4", "6x2"]), ns = DEN.filter((m) => FAIR[z][m]), n = pick(rnd, ns), [w, h] = z.split("x").map(Number), A = w * h, nm = who(rnd), m = pick(rnd, ns.filter((x) => x !== n));
  const ws: [Share, string][] = [[lay(UNFAIR[z][n]), `It has ${n} parts, but they have ${andL(areas(lay(UNFAIR[z][n])))} squares.`], [lay(FAIR[z][m]), `It shows ${FN[m][1]}: ${m} equal parts.`], ...ns.filter((x) => x !== n && x !== m).map((x): [Share, string] => [lay(FAIR[z][x]), `It shows ${FN[x][1]}: ${x} equal parts.`]), [lay(UNFAIR[z][m]), `It has ${m} parts, not equal.`]];
  return pickS(rnd, level, `${nm} wants to cut a tray of ${A} squares into ${FN[n][1]}. Which tray is cut the right way?`, lay(FAIR[z][n]), `It has ${n} parts of ${A / n} squares each: ${FN[n][1]}.`, ws, "tray");
};
const mkAgain: Gen = (rnd, level) => {
  const [m, j] = pick(rnd, [[2, 3], [3, 2], [2, 4], [4, 2]] as [number, number][]), t = pick(rnd, THINGS2), n = m * j, why = `${m} parts, each cut into ${j}: ${m} × ${j} = ${n} equal pieces in the whole, so each piece is 1/${n}.`;
  return tq(level, `A ${t} is cut into ${FN[m][1]}. Each ${FN[m][0]} is cut into ${j} equal pieces. What fraction of the ${t} is each piece?`, f(1, n), [[f(1, m), `That was before the second cut. ${why}`], [f(1, j), `${j} is the pieces in one ${FN[m][0]}. ${why}`], [f(1, m + j), `Multiply, do not add. ${why}`], [f(j, m), why]], why);
};
const mkTray: Gen = (rnd, level) => {
  const [r, c, k, n] = rck(rnd, true), A = r * c, nm = who(rnd), names = DEN.map((d) => FN[d][1]), why = `${r} × ${c} = ${A} squares; ${A} ÷ ${k} = ${n} equal parts: ${FN[n][1]}.`;
  return tq(level, `${nm} cuts a tray of ${r} rows of ${c} squares into equal parts of ${k} squares each. What are the parts called?`, FN[n][1], names.map((o): TCand => [o, `Find the number of parts first. ${why}`]), why);
};

const umName: Gen = (rnd, level) => {
  const n = pick(rnd, DEN), s = shade(rnd, model(rnd, n), 1), why = `1 of ${n} equal parts is shaded: 1/${n}.`;
  return tq(level, `Which unit fraction of the ${shapeWord(s)} is shaded?`, f(1, n), [[f(1, n - 1), `Count every part, the shaded one too. ${why}`], [f(n, 1), `The numbers are swapped. ${why}`], [f(1, n + 1), `Count the parts again. ${why}`], [f(n - 1, n), `That is the part not shaded. ${why}`]], why, { pic: SP(s) });
};
const umPick: Gen = (rnd, level) => {
  const n = pick(rnd, [3, 4, 6, 8]), m = pick(rnd, DEN.filter((x) => x !== n));
  return pickS(rnd, level, `Which model shows 1/${n} shaded?`, shade(rnd, model(rnd, n), 1), `It has ${n} equal parts and 1 is shaded: 1/${n}.`,
    shuffled(rnd, [[shade(rnd, unfairL(rnd, n), 1), `It has ${n} parts, but they are not equal.`], [shade(rnd, model(rnd, m), 1), `It shows 1/${m}: ${m} equal parts.`], [shade(rnd, model(rnd, n), n - 1), `It shows ${f(n - 1, n)}: ${n - 1} parts shaded.`]] as [Share, string][]));
};
/** One part drawn: a strip of a columns at the left of a w × h rectangle, the rest one part. */
const onePart = (rnd: Rnd) => re(() => { const w = pick(rnd, [4, 6, 8]), h = pick(rnd, [2, 3]), a = pick(rnd, [1, 2, 3]), n = w / a; return Number.isInteger(n) && DEN.includes(n) && n > 2 ? [w, h, a, n] : undefined; });
const umOne: Gen = (rnd, level) => {
  const [w, h, a, n] = onePart(rnd), k = a * h, A = w * h, s: Share = { shape: "rect", w, h, grid: true, shade: [0], parts: [[[0, 0], [a, 0], [a, h], [0, h]], [[a, 0], [w, 0], [w, h], [a, h]]] };
  const why = `The shaded part has ${k} squares and the rectangle ${A}. ${n} parts of ${k} squares fill it, so the shaded part is 1/${n}.`;
  return tq(level, `Parts the same size as the shaded part would fill this rectangle. What unit fraction of the rectangle is shaded?`, f(1, n), [[f(1, k), `${k} is the squares in the part. ${why}`], [f(1, A), `That is one square. ${why}`], [f(1, 2), `There are only 2 parts now, but they are not equal. ${why}`], [f(1, n + 1), why], [f(1, n - 1), why]], why, { pic: SP(s) });
};
const umBar: Gen = (rnd, level) => {
  const n = pick(rnd, [3, 4, 6, 8]), why = `The bar is cut into ${n} equal parts and 1 is shaded: 1/${n}.`;
  return tq(level, `The bar is 1 whole cut into equal parts. Which unit fraction is shaded?`, f(1, n), [[f(1, n - 1), `Count every part, the shaded one too. ${why}`], [f(n, 1), `The numbers are swapped. ${why}`], [f(1, n + 1), `Count the parts again. ${why}`], [f(n - 1, n), `That is the part not shaded. ${why}`]], why, { pic: BP(n, 1) });
};
const umWhole: Gen = (rnd, level) => {
  const [w, h, n] = re(() => { const w = int(rnd, 1, 3), h = int(rnd, 1, 2), n = pick(rnd, [3, 4, 6, 8]); return w * h >= 2 && w * h * n <= 48 && w * h !== n ? [w, h, n] : undefined; }), k = w * h, s: Share = { shape: "rect", w, h, grid: true, shade: [0], parts: [[[0, 0], [w, 0], [w, h], [0, h]]] };
  const why = `The whole is ${n} pieces like this one: ${n} × ${k} = ${n * k} squares.`;
  return nq(level, `This shaded piece is 1/${n} of a whole garden. How many squares is the whole garden?`, n * k, [[n + k, `Multiply, do not add. ${why}`], [k, `That is only the piece. ${why}`], [n, `${n} is the number of pieces. ${why}`], [k * (n - 1), `That leaves out this piece. ${why}`]], `${n * k}. ${why}`, { pic: SP(s) });
};
const umRight: Gen = (rnd, level) => {
  const n = pick(rnd, [2, 3, 4, 6]), fair = rnd() < 0.5, s = shade(rnd, fair ? fairL(rnd, n) : unfairL(rnd, n), 1), nm = who(rnd), ar = areas(s);
  const Y = `Yes: the ${n} parts are equal`, NO = "No: the parts are not equal", r = fair ? Y : NO, why = fair ? `Each of the ${n} parts has ${ar[0]} squares, so 1 part is 1/${n}.` : `The parts have ${ar.join(", ")} squares: not equal, so the shaded part is not 1/${n}.`;
  return tq(level, `${nm} says the shaded part is 1/${n} of the rectangle. Is ${nm} right?`, r, [[NO, `Count the squares of each part. ${why}`], [Y, `Count the squares of each part. ${why}`], [`No: it is ${f(n, 1)}`, `The top number counts the shaded part. ${why}`], [`No: it is 1/${n + 1}`, `There are ${n} parts. ${why}`]], why, { pic: SP(s) });
};

const usPick: Gen = (rnd, level) => {
  const n = pick(rnd, [3, 4, 6, 8]), food = pick(rnd, FOODS), nm = who(rnd), m = pick(rnd, DEN.filter((x) => x !== n));
  return pickS(rnd, level, `${nm} cuts a ${food} into ${n} equal pieces and eats 1 piece. Which model shows the part ${nm} eats?`, shade(rnd, model(rnd, n), 1), `It has ${n} equal parts and 1 is shaded: 1/${n}.`,
    shuffled(rnd, [[shade(rnd, model(rnd, n), n - 1), `It shows the ${n - 1} pieces left, not the piece eaten.`], [shade(rnd, unfairL(rnd, n), 1), "Its parts are not equal."], [shade(rnd, model(rnd, m), 1), `It shows 1/${m}: ${m} pieces.`]] as [Share, string][]));
};
const usAte: Gen = (rnd, level) => {
  const n = pick(rnd, [4, 6, 8]), food = pick(rnd, FOODS), nm = who(rnd), s: Share = { ...foodS(food, n), gone: [int(rnd, 0, n - 1)] } as Share, why = `The ${food} has ${n} equal pieces and 1 is eaten: 1/${n}.`;
  return tq(level, `${nm} cut this ${food} into equal pieces and ate the dashed piece. What fraction of the ${food} did ${nm} eat?`, f(1, n), [[f(1, n - 1), `Count the eaten piece too. ${why}`], [f(n - 1, n), `That is the part left. ${why}`], [f(n, 1), `The numbers are swapped. ${why}`], [f(1, n + 1), why]], why, { pic: SP(s) });
};
const usGroup: Gen = (rnd, level) => {
  const [a, b] = re(() => { const a = int(rnd, 1, 5), b = int(rnd, 1, 5); return DEN.includes(a + b) && a !== b && a + b > 2 ? [a, b] : undefined; }), n = a + b, food = pick(rnd, FOODS), why = `${a} + ${b} = ${n} children, so the ${food} is cut into ${n} equal pieces: each gets 1/${n}.`;
  return tq(level, `${a} ${a === 1 ? "girl" : "girls"} and ${b} ${b === 1 ? "boy" : "boys"} share a ${food} equally. Each gets 1 piece. What fraction of the ${food} does each child get?`, f(1, n), [[f(1, a), `Count the boys too. ${why}`], [f(1, b), `Count the girls too. ${why}`], [f(a, b), why], [f(1, n + 1), why]], why);
};
const usLeft: Gen = (rnd, level) => {
  const n = pick(rnd, [4, 6, 8]), food = pick(rnd, FOODS), keep = int(rnd, 0, n - 1), s: Share = { ...foodS(food, n), gone: Array.from({ length: n }, (_, i) => i).filter((i) => i !== keep) } as Share, why = `${n} equal pieces and only 1 is left: 1/${n}.`;
  return tq(level, `A ${food} was cut into equal pieces. After lunch only 1 piece is left. What fraction of the ${food} is left?`, f(1, n), [[f(n - 1, n), `That is the part eaten. ${why}`], [f(1, n - 1), `Count the eaten pieces too. ${why}`], [f(n, 1), `The numbers are swapped. ${why}`], [f(1, n + 1), why]], why, { pic: SP(s) });
};
const usFamily: Gen = (rnd, level) => {
  const [x, y] = re(() => { const x = int(rnd, 2, 5), y = int(rnd, 1, 2); return DEN.includes(1 + x + y) ? [x, y] : undefined; }), n = 1 + x + y, nm = who(rnd), food = pick(rnd, FOODS), why = `${nm}, ${x} friends and ${y} ${y === 1 ? "parent" : "parents"}: 1 + ${x} + ${y} = ${n} people, so each gets 1/${n}.`;
  return tq(level, `${nm}, ${x} friends and ${y} ${y === 1 ? "parent" : "parents"} share a ${food} equally. What fraction of the ${food} does each person get?`, f(1, n), [[f(1, x + y), `${nm} gets a piece too. ${why}`], [f(1, x), `Count everyone who shares. ${why}`], [f(1, x + 1), `Count the ${y === 1 ? "parent" : "parents"} too. ${why}`], [f(n, 1), why]], why);
};
const usMore: Gen = (rnd, level) => {
  const [n, m] = shuffled(rnd, [3, 4, 6, 8]).slice(0, 2), [p, q] = two(rnd), food = pick(rnd, ["pizza", "pie"] as Food[]), big = n < m ? p : q, small = n < m ? q : p, lo = Math.min(n, m), hi = Math.max(n, m), why = `The same ${food} cut into fewer pieces has bigger pieces: 1/${lo} is more than 1/${hi}.`;
  const r = `${big}: 1/${lo} is more`;
  return tq(level, `Two ${food}s are the same size. ${p} cuts one into ${n} equal pieces, ${q} cuts the other into ${m}. Each eats 1 piece. Who eats more?`, r, [[`${small}: 1/${hi} is more`, `More pieces means smaller pieces. ${why}`], ["The same: 1 piece each", `The pieces are not the same size. ${why}`], [`${small}: ${hi} pieces is more`, `Each eats only 1 piece. ${why}`]], why, { pic: { kind: "shares", items: [foodS(food, n), foodS(food, m)] } });
};

// ---- 12-2: fractions and regions ----
const amCount: Gen = (rnd, level) => {
  const n = pick(rnd, [3, 4, 6, 8]), k = kOf(rnd, n, 2), s = shade(rnd, model(rnd, n), k), why = `${k} of the ${n} equal parts are shaded: ${k} ${FN[n][1]}, written ${f(k, n)}.`;
  return nq(level, `How many ${FN[n][1]} of this ${shapeWord(s)} are shaded?`, k, [[n, `${n} is all the parts. ${why}`], [n - k, `That is the parts not shaded. ${why}`]], `${k}. ${why}`, { pic: SP(s) });
};
const amFrac: Gen = (rnd, level) => {
  const n = pick(rnd, [3, 4, 6, 8]), k = kOf(rnd, n, 2), s = shade(rnd, fairL(rnd, n), k), A = s.shape === "rect" ? s.w * s.h : 0, why = `${n} parts with the same area, ${k} shaded: ${f(k, n)}.`;
  return tq(level, `The parts of this rectangle have the same area. What fraction of it is shaded?`, f(k, n), [[f(n - k, n), `That is the part not shaded. ${why}`], [f(k, n - k), `The bottom number counts all the parts. ${why}`], [f(n, k), `The numbers are swapped. ${why}`], [f(k, A), `${A} is the squares; count the parts. ${why}`]], why, { pic: SP(s) });
};
const amUnits: Gen = (rnd, level) => {
  const n = pick(rnd, [4, 6, 8]), k = int(rnd, 2, Math.min(4, n - 1)), why = `${sumOf(k, n)} is ${k} parts of 1/${n}: ${f(k, n)}.`;
  return tq(level, `${k} parts of size 1/${n} are put together. What fraction is that?`, f(k, n), [[f(1, n), `That is one part only. ${why}`], [f(k, k * n), `The bottom number stays ${n}: the size of each part. ${why}`], [f(n, k), `The numbers are swapped. ${why}`], [f(k, n + k), `Do not add to the bottom number. ${why}`], [f(k + 1, n), why]], why);
};
const amWhite: Gen = (rnd, level) => {
  const n = pick(rnd, [3, 4, 6, 8]), k = kOf(rnd, n), s = shade(rnd, fairL(rnd, n), k), A = s.shape === "rect" ? s.w * s.h : 0, why = `${n} parts with the same area, ${k} shaded, so ${n - k} are not: ${f(n - k, n)}.`;
  return tq(level, `The parts of this rectangle have the same area. What fraction of it is NOT shaded?`, f(n - k, n), [[f(k, n), `That is the shaded part. ${why}`], [f(n - k, A), `${A} is the squares; count the parts. ${why}`], [f(n - k, k), `The bottom number counts all the parts. ${why}`], [f(n, n - k), `The numbers are swapped. ${why}`]], why, { pic: SP(s) });
};
const amNotTrue: Gen = (rnd, level) => {
  const n = pick(rnd, [4, 6, 8]), k = kOf(rnd, n, 2), s = shade(rnd, model(rnd, n), k);
  const trues = [`${k} parts of 1/${n} are shaded`, `${f(n - k, n)} is not shaded`, `${f(k, n)} is shaded`, `It has ${n} equal parts`];
  const r = pick(rnd, [`${f(n - k, n)} is shaded`, `${f(k, n - k)} is shaded`, `${n} parts of 1/${k} are shaded`]), why = `${n} equal parts, ${k} shaded: ${f(k, n)} is shaded and ${f(n - k, n)} is not.`;
  return tq(level, `Which sentence about this model is NOT true?`, r, shuffled(rnd, trues).map((o): TCand => [o, `That one is true. ${why}`]), why, { pic: SP(s) });
};
const amSq: Gen = (rnd, level) => {
  const n = pick(rnd, [3, 4, 6, 8]), z = pick(rnd, sizesFor(n)), s = lay(FAIR[z][n]), A = s.shape === "rect" ? s.w * s.h : 0, e = A / n, k = kOf(rnd, n), why = `Each part is ${A} ÷ ${n} = ${e} squares; ${k} parts are ${k} × ${e} = ${k * e} squares.`;
  return nq(level, `This rectangle has ${A} squares in ${n} equal parts. ${f(k, n)} of it is to be shaded. How many squares is that?`, k * e, [[k, `${k} is the parts, not the squares. ${why}`], [e, `That is 1/${n} only. ${why}`], [A - k * e, `That is the part left white. ${why}`], [n, why]], `${k * e}. ${why}`, { pic: SP(s) });
};

const saPick: Gen = (rnd, level) => {
  const n = pick(rnd, [3, 4]), k = kOf(rnd, n, 2), m = pick(rnd, [3, 4, 6, 8].filter((x) => x !== n));
  return pickS(rnd, level, `Which model shows ${f(k, n)} shaded?`, shade(rnd, model(rnd, n), k), `${n} equal parts with ${k} shaded: ${f(k, n)}.`,
    shuffled(rnd, [[shade(rnd, model(rnd, n), n - k), `It shows ${f(n - k, n)} shaded.`], [shade(rnd, unfairL(rnd, n), k), `Its ${n} parts are not equal.`], [shade(rnd, model(rnd, m), Math.min(k, m - 1)), `It has ${m} parts: ${FN[m][1]}.`]] as [Share, string][]));
};
const saHow: Gen = (rnd, level) => {
  const n = pick(rnd, [3, 4, 6]), k = kOf(rnd, n, 2), s = model(rnd, n), why = `${f(k, n)} means ${k} of the ${n} equal parts: shade ${k}.`;
  return nq(level, `How many parts of this model must be shaded to show ${f(k, n)}?`, k, [[n, `${n} is all the parts. ${why}`], [n - k, `Those stay white. ${why}`]], `${k}. ${why}`, { pic: SP(s) });
};
const saSq: Gen = (rnd, level) => {
  const [c, r, n, k] = re(() => { const [c, r] = pick(rnd, TRAYS), n = pick(rnd, DEN), k = int(rnd, 2, n - 1); return (c * r) % n === 0 && c * r > n && k < n ? [c, r, n, k] : undefined; }), A = c * r, e = A / n, nm = who(rnd), why = `1/${n} of ${A} squares is ${A} ÷ ${n} = ${e}; ${f(k, n)} is ${k} × ${e} = ${k * e} squares.`;
  return nq(level, `${nm} wants to shade ${f(k, n)} of this rectangle. How many squares must ${nm} shade?`, k * e, [[e, `That is 1/${n} only. ${why}`], [k, `Count squares, not parts. ${why}`], [A - k * e, `That is the part left white. ${why}`], [n, why]], `${k * e}. ${why}`, { pic: SP({ ...gridS(c, r), grid: true } as Share) });
};
const saNot: Gen = (rnd, level) => {
  const n = pick(rnd, [4, 6, 8]), k = kOf(rnd, n, 2), forms: Share[] = [circleS(n), stripsS(n), ...(GRID[n] ? [gridS(...GRID[n])] : []), ...sizesFor(n).map((z) => lay(FAIR[z][n]))];
  return pickS(rnd, level, `Which model does NOT show ${f(k, n)} shaded?`, shade(rnd, unfairL(rnd, n), k), `Its ${n} parts are not equal, so ${k} of them is not ${f(k, n)}.`, shuffled(rnd, forms).slice(0, 3).map((s): [Share, string] => [shade(rnd, s, k), `It shows ${f(k, n)}: ${n} equal parts, ${k} shaded, cut another way.`]));
};
const saWhite: Gen = (rnd, level) => {
  const [r, c, n, k] = re(() => { const r = int(rnd, 3, 6), c = int(rnd, 4, 8), n = pick(rnd, [3, 4, 6, 8]), k = int(rnd, 2, n - 1); return (r * c) % n === 0 && r * c <= 48 && r * c >= 18 ? [r, c, n, k] : undefined; }), A = r * c, e = A / n, nm = who(rnd), why = `${r} × ${c} = ${A} squares; 1/${n} is ${e}, so ${f(k, n)} is ${k * e} squares shaded and ${A} − ${k * e} = ${A - k * e} white.`;
  return nq(level, `${nm} shades ${f(k, n)} of a rectangle of ${r} rows of ${c} squares. How many squares stay white?`, A - k * e, [[k * e, `Those are the shaded squares. ${why}`], [A - k, `${k} is the parts, not the squares. ${why}`], [e, why], [n - k, `Count squares, not parts. ${why}`]], `${A - k * e}. ${why}`);
};
const saPickSq: Gen = (rnd, level) => {
  const n = pick(rnd, [2, 3, 4]), k = n === 2 ? 1 : int(rnd, 2, n - 1), sizes = shuffled(rnd, TRAYS.filter(([c, r]) => (c * r) % n === 0 && c * r > 2 * n));
  const g = (c: number, r: number, m: number) => ({ ...gridS(c, r), grid: true, shade: Array.from({ length: m }, (_, i) => i) } as Share);
  const [c0, r0] = sizes[0], A0 = c0 * r0;
  const ws: [Share, string][] = [];
  for (const [c, r] of sizes.slice(1)) {
    const A = c * r, alts: [number, string][] = [[k, `It has ${k} squares shaded, not ${f(k, n)} of ${A}.`], [A / n, `It has 1/${n} of its squares shaded.`], [((n - k) * A) / n, `It has ${f(n - k, n)} shaded.`]];
    const [m, w] = alts.find(([m]) => m * n !== k * A && m > 0 && m < A && !ws.some(([s]) => s.shape === "rect" && s.w * s.h === A && s.shade?.length === m)) ?? [0, ""];
    if (m) ws.push([g(c, r, m), w]);
  }
  if (ws.length < 3) return saPickSq(rnd, level);
  return pickS(rnd, level, `Which rectangle has ${f(k, n)} of its squares shaded?`, g(c0, r0, (k * A0) / n), `${A0} squares in ${n} equal groups of ${A0 / n}; ${k} groups are ${(k * A0) / n} squares shaded.`, ws, "rectangle");
};

const mfName: Gen = (rnd, level) => {
  const n = pick(rnd, DEN.slice(1)), k = kOf(rnd, n), s = shade(rnd, model(rnd, n), k), why = `${n} equal parts, ${k} shaded: ${f(k, n)}.`;
  return tq(level, `Which fraction matches the shaded part of the model?`, f(k, n), [[f(n - k, n), `That is the white part. ${why}`], [f(k, n - k), `The bottom number counts all the parts. ${why}`], [f(n, k), `The numbers are swapped. ${why}`], [f(k, n + 1), why]], why, { pic: SP(s) });
};
const mfPick: Gen = (rnd, level) => {
  const n = pick(rnd, [3, 4, 6]), k = kOf(rnd, n, 2), m = pick(rnd, [3, 4, 6, 8].filter((x) => x !== n && x > k));
  return pickS(rnd, level, `Which model matches ${f(k, n)}?`, shade(rnd, model(rnd, n), k), `${n} equal parts with ${k} shaded: ${f(k, n)}.`,
    shuffled(rnd, [[shade(rnd, model(rnd, n), n - k), `It matches ${f(n - k, n)}: the white part.`], [shade(rnd, model(rnd, m), k), `It matches ${f(k, m)}: ${m} parts.`], [shade(rnd, model(rnd, n), k === n - 1 ? k - 1 : k + 1), `Count the shaded parts again.`]] as [Share, string][]));
};
const mfWrong: Gen = (rnd, level) => {
  const nm = who(rnd), items = Array.from({ length: 4 }, () => { const n = pick(rnd, [3, 4, 6, 8]), k = kOf(rnd, n); return { n, k, s: shade(rnd, pick(rnd, [circleS(n), stripsS(n), ...(GRID[n] ? [gridS(...GRID[n])] : [])]), k) }; }), bad = int(rnd, 0, 3), b = items[bad];
  const said = items.map((it, i) => (i === bad ? (b.n - b.k !== b.k ? f(b.n - b.k, b.n) : f(b.k, b.n + 1)) : f(it.k, it.n))), L = "ABCD";
  const why = `Model ${L[bad]} shows ${f(b.k, b.n)}: ${b.n} equal parts, ${b.k} shaded.`;
  return tq(level, `${nm} wrote a fraction for each model: A is ${said[0]}, B is ${said[1]}, C is ${said[2]}, D is ${said[3]}. Which fraction is wrong?`, `Model ${L[bad]}`, items.map((it, i): TCand => [`Model ${L[i]}`, `Model ${L[i]} is right: ${f(it.k, it.n)}. ${why}`]), why, { pic: { kind: "shares", items: items.map((it, i) => ({ ...it.s, c: i } as Share)) } });
};
const mfWhite: Gen = (rnd, level) => {
  const n = pick(rnd, [4, 6, 8]), k = kOf(rnd, n), s = shade(rnd, model(rnd, n), k), why = `${n} equal parts, ${k} shaded, so ${n - k} are white: ${f(n - k, n)}.`;
  return tq(level, `Which fraction matches the white part of the model?`, f(n - k, n), [[f(k, n), `That is the shaded part. ${why}`], [f(n - k, k), `The bottom number counts all the parts. ${why}`], [f(n, n - k), `The numbers are swapped. ${why}`], [f(n - k, n + 1), why]], why, { pic: SP(s) });
};
const mfSum: Gen = (rnd, level) => {
  const n = pick(rnd, [6, 8]), [a, b] = re(() => { const a = int(rnd, 1, 4), b = int(rnd, 1, 4); return a !== b && a + b < n ? [a, b] : undefined; }), why = `${a} parts of 1/${n} and ${b} more: ${a + b} parts of 1/${n}, ${f(a + b, n)}.`;
  return tq(level, `A model has ${a} ${a === 1 ? "part" : "parts"} of 1/${n} shaded red and ${b} ${b === 1 ? "part" : "parts"} of 1/${n} shaded blue. Which fraction matches all the shaded parts?`, f(a + b, n), [[f(a, n), `Count the blue parts too. ${why}`], [f(b, n), `Count the red parts too. ${why}`], [f(a + b, 2 * n), `The parts are still ${FN[n][1]}: the bottom number stays ${n}. ${why}`], [f(n - a - b, n), `That is the white part. ${why}`]], why);
};
const mfLay: Gen = (rnd, level) => {
  const n = pick(rnd, [4, 6, 8]), k = kOf(rnd, n), s = shade(rnd, fairL(rnd, n), k), A = s.shape === "rect" ? s.w * s.h : 0, why = `${n} parts with the same area, ${k} shaded: ${f(k, n)}.`;
  return tq(level, `The parts of this rectangle have the same area but not the same shape. Which fraction matches the shaded part?`, f(k, n), [[f(k, A), `${A} is the squares; count the parts. ${why}`], [f(n - k, n), `That is the white part. ${why}`], [f(k, n - k), `The bottom number counts all the parts. ${why}`], [f(k, n + 1), why]], why, { pic: SP(s) });
};

const fbFrac: Gen = (rnd, level) => {
  const n = pick(rnd, DEN), k = n === 2 ? 1 : kOf(rnd, n), why = `The bar has ${n} equal parts and ${k} ${k === 1 ? "is" : "are"} shaded: ${f(k, n)}.`;
  return tq(level, `The bar is 1 whole. What fraction of the bar is shaded?`, f(k, n), [[f(n - k, n), `That is the white part. ${why}`], [f(k, n - k), `The bottom number counts all the parts. ${why}`], [f(n, k), `The numbers are swapped. ${why}`], [f(k, n + 1), why], [f(k + 1, n), why]], why, { pic: BP(n, k) });
};
const fbMore: Gen = (rnd, level) => {
  const n = pick(rnd, [3, 4, 6]), k = kOf(rnd, n), why = `The whole bar is ${n} parts of 1/${n}; ${k} are shaded, so ${n} − ${k} = ${n - k} more.`;
  return nq(level, `How many more parts of 1/${n} would make the whole bar shaded?`, n - k, [[k, `${k} ${k === 1 ? "is" : "are"} shaded already. ${why}`], [n, `${n} is the whole bar. ${why}`], [n + k, why]], `${n - k}. ${why}`, { pic: BP(n, k, 0, true) });
};
const fbWhite: Gen = (rnd, level) => {
  const n = pick(rnd, [6, 8]), k = kOf(rnd, n), why = `${n} equal parts, ${k} shaded, so ${n - k} are white: ${f(n - k, n)}.`;
  return tq(level, `The bar is 1 whole. What fraction of the bar is NOT shaded?`, f(n - k, n), [[f(k, n), `That is the shaded part. ${why}`], [f(n - k, k), `The bottom number counts all the parts. ${why}`], [f(n, n - k), `The numbers are swapped. ${why}`], [f(n - k, n + 1), why]], why, { pic: BP(n, k) });
};
const fbSum: Gen = (rnd, level) => {
  const [n, k] = pick(rnd, [[4, 3], [6, 2], [8, 2], [8, 3], [6, 3], [3, 2], [4, 2]] as [number, number][]), r = sumOf(k, n), why = `${k} parts are shaded and each is 1/${n}: ${r}.`;
  const c: TCand[] = [[sumOf(k + 1, n), `Count the shaded parts again. ${why}`], [sumOf(k - 1, n), `Count every shaded part. ${why}`], ...(k !== n ? [[sumOf(k, k), `Each part is 1/${n}, not 1/${k}. ${why}`] as TCand] : []), ...(n - k <= 4 && n - k !== k ? [[sumOf(n - k, n), `That is the white part. ${why}`] as TCand] : [])];
  return tq(level, `Which sum of unit fractions matches the shaded part of the bar?`, r, c, why, { pic: BP(n, k, 0, true) });
};
const fbWrong: Gen = (rnd, level) => {
  const n = pick(rnd, [6, 8]), k = kOf(rnd, n), nm = who(rnd), cases: [string, string][] = [["Put the white parts at the bottom", f(k, n - k)], ["Counted the white parts on top", f(n - k, n)], ["Swapped the top and bottom", f(n, k)], ["Nothing: the fraction is right", f(k, n)]];
  const [r, said] = pick(rnd, cases), why = `The bottom number counts all ${n} parts; ${k} are shaded: ${f(k, n)}.`;
  return tq(level, `${nm} says the bar shows ${said}. What did ${nm} do?`, r, cases.map(([o, x]): TCand => [o, `That gives ${x}, not ${said}. ${why}`]), why, { pic: BP(n, k) });
};
const fbSame: Gen = (rnd, level) => {
  const [n, m] = shuffled(rnd, [3, 4, 6, 8]).slice(0, 2), k = int(rnd, 2, Math.min(n, m) - 1), lo = Math.min(n, m), hi = Math.max(n, m), why = `Both bars are the same length. The bar cut into fewer parts has bigger parts, so ${f(k, lo)} is more than ${f(k, hi)}.`;
  return tq(level, `The two bars are the same length. ${k} parts of each are shaded. Which bar has more shaded?`, `The bar of ${lo} parts`, [[`The bar of ${hi} parts`, `More parts means smaller parts. ${why}`], ["Both the same: " + k + " parts each", `The parts are not the same size. ${why}`], [`The bar of ${hi} parts: more parts`, `Compare the shaded lengths, not the number of parts. ${why}`]], why, { pic: { kind: "fbar", bars: [{ n, k }, { n: m, k }] } });
};

const sbPick: Gen = (rnd, level) => {
  const n = pick(rnd, [3, 4]), k = kOf(rnd, n, 2), m = pick(rnd, [6, 8]);
  return pickB(rnd, level, `Which bar shows ${f(k, n)} shaded?`, [n, k], `${n} equal parts with ${k} shaded: ${f(k, n)}.`, [[[n, n - k], `It shows ${f(n - k, n)}: that is the white part.`], [[m, k], `It has ${m} parts: it shows ${f(k, m)}.`], [[n, k - 1], `It shows ${f(k - 1, n)} shaded.`], [[n + 1, k], `It has ${n + 1} equal parts.`]]);
};
const sbUnit: Gen = (rnd, level) => {
  const n = pick(rnd, [3, 4, 6, 8]), ms = shuffled(rnd, DEN.filter((x) => x !== n));
  return pickB(rnd, level, `Which bar shows 1/${n} shaded?`, [n, 1], `${n} equal parts with 1 shaded: 1/${n}.`, [[[ms[0], 1], `It shows 1/${ms[0]} shaded.`], [[ms[1], 1], `It shows 1/${ms[1]} shaded.`], [[n, n - 1], `It shows ${f(n - 1, n)} shaded.`]]);
};
const sbNot: Gen = (rnd, level) => {
  const n = pick(rnd, [6, 8]), k = kOf(rnd, n), m = n === 6 ? 8 : 6;
  return pickB(rnd, level, `Which bar shows ${f(k, n)} NOT shaded?`, [n, n - k], `${n} − ${k} = ${n - k} parts shaded, so ${k} of ${n} are white: ${f(k, n)}.`, [[[n, k], `It has ${f(k, n)} shaded, not white.`], [[m, m - k], `It has ${m} parts, not ${n}.`], [[n, n - k - 1], `It has ${k + 1} parts white.`], [[n, n - k + 1], `It has ${k - 1} parts white.`]]);
};
const sbOther: Gen = (rnd, level) => {
  const n = pick(rnd, [4, 6, 8]), k = kOf(rnd, n), [p, q] = two(rnd), m = n === 8 ? 6 : 8;
  return pickB(rnd, level, `${p} shaded ${f(k, n)} of a bar. ${q} shades the rest of the same bar. Which bar shows ${q}'s part shaded?`, [n, n - k], `The rest is ${n} − ${k} = ${n - k} of the ${n} parts: ${f(n - k, n)}.`, [[[n, k], `That is ${p}'s part.`], [[m, n - k], `It has ${m} parts, not ${n}.`], [[n, n - k + 1], `It has ${n - k + 1} parts shaded.`], [[n, n - k - 1], `It has ${n - k - 1} parts shaded.`]]);
};
const sbThen: Gen = (rnd, level) => {
  const n = pick(rnd, [6, 8]), nm = who(rnd), [a, b] = re(() => { const a = int(rnd, 1, 4), b = int(rnd, 1, 3); return a !== b && a + b < n && n - a - b !== a + b ? [a, b] : undefined; });
  return pickB(rnd, level, `${nm} shaded ${f(a, n)} of a bar, then ${f(b, n)} more. Which bar shows it now?`, [n, a + b], `${a} parts and ${b} more: ${a + b} of the ${n} parts, ${f(a + b, n)}.`, [[[n, a], `It shows only the first ${f(a, n)}.`], [[n, b], `It shows only the ${f(b, n)} more.`], [[n, n - a - b], `It shows the part still white.`], [[n, a + b + 1], "Count the shaded parts again."], [[n, a + b - 1], "Count the shaded parts again."]]);
};
const sbCut: Gen = (rnd, level) => {
  const m = pick(rnd, [2, 3, 4]), n = 2 * m, k = int(rnd, 1, n - 1), nm = who(rnd);
  return pickB(rnd, level, `${nm} cuts a bar into ${FN[m][1]}, then cuts each part in half, and shades ${k} of the small parts. Which bar shows it?`, [n, k], `${m} parts each cut in 2 make ${n} equal parts; ${k} shaded: ${f(k, n)}.`, [[[m, Math.min(k, m)], `It forgot the cuts in half: ${m} parts.`], [[m === 2 ? 3 : m + 2, k], `Each part was cut in 2: ${m} × 2 = ${n} parts.`], [[n, n - k], `It shows ${n - k} parts shaded.`], [[n, k === n - 1 ? k - 1 : k + 1], `Count the shaded parts again.`]]);
};

// ---- 12-3: the whole ----
const fwPick: Gen = (rnd, level) => {
  const n = pick(rnd, [4, 6, 8]), k = kOf(rnd, n, 2), food = pick(rnd, FOODS), nm = who(rnd), m = pick(rnd, [4, 6, 8, 3].filter((x) => x !== n && x > k).concat([k + 2 === n ? k + 3 : k + 2]).slice(0, 1));
  return pickS(rnd, level, `${nm} cuts a ${food} into ${n} equal pieces and eats ${k} of them. Which model shows the part ${nm} eats?`, shade(rnd, model(rnd, n), k), `${n} equal parts, ${k} shaded: ${f(k, n)}.`,
    shuffled(rnd, [[shade(rnd, model(rnd, n), n - k), `It shows the ${n - k} pieces left.`], [shade(rnd, unfairL(rnd, n), k), "Its parts are not equal."], [shade(rnd, model(rnd, m), k), `It has ${m} parts, not ${n}.`]] as [Share, string][]));
};
const fwAte: Gen = (rnd, level) => {
  const n = pick(rnd, [4, 6, 8]), k = kOf(rnd, n, 2), food = pick(rnd, FOODS), nm = who(rnd), s: Share = { ...foodS(food, n), gone: shuffled(rnd, Array.from({ length: n }, (_, i) => i)).slice(0, k) } as Share, why = `${n} equal pieces and ${k} eaten: ${f(k, n)}.`;
  return tq(level, `${nm} ate the dashed pieces of this ${food}. What fraction of the ${food} did ${nm} eat?`, f(k, n), [[f(n - k, n), `That is the part left. ${why}`], [f(k, n - k), `The bottom number counts all the pieces. ${why}`], [f(n, k), `The numbers are swapped. ${why}`], [f(k, n + 1), why]], why, { pic: SP(s) });
};
/** w × h for a whole of a squares (no more than 8 across). */
const dims = (a: number): [number, number] => { for (const h of [2, 3, 4, 1]) if (a % h === 0 && a / h <= 8 && a / h >= h) return [a / h, h]; return [a, 1]; };
const fwWhole: Gen = (rnd, level) => {
  const [k, n] = re(() => { const k = pick(rnd, [2, 3]), n = pick(rnd, [3, 4, 6]); return k !== n && k * n <= 18 ? [k, n] : undefined; }), g = (a: number) => ({ ...gridS(...dims(a)), grid: true } as Share);
  const why = `The whole is ${n} pieces of ${k} squares: ${n} × ${k} = ${n * k} squares.`;
  return pickS(rnd, level, `A piece of ${k} squares is 1/${n} of a tray of brownies. Which tray is the whole?`, g(n * k), why, [[g(k * (n - 1)), `It has ${k * (n - 1)} squares: only ${n - 1} pieces.`], [g(k * (n + 1)), `It has ${k * (n + 1)} squares: ${n + 1} pieces.`], [g(k + n), `It has ${k + n} squares: multiply, do not add.`]], "tray");
};
const fwPart: Gen = (rnd, level) => {
  const [j, n, e] = re(() => { const n = pick(rnd, [3, 4, 6, 8]), j = int(rnd, 2, Math.min(3, n - 1)), e = int(rnd, 2, 4); return n * e <= 40 && j * e <= 12 ? [j, n, e] : undefined; }), k = j * e, [w, h] = dims(k), s: Share = { shape: "rect", w, h, grid: true, shade: [0], parts: [[[0, 0], [w, 0], [w, h], [0, h]]] };
  const why = `The piece is ${j} parts of 1/${n}: ${k} ÷ ${j} = ${e} squares in each part. The whole is ${n} parts: ${n} × ${e} = ${n * e}.`;
  return nq(level, `This piece is ${f(j, n)} of a garden. How many squares is the whole garden?`, n * e, [[k * n, `Each part is ${e} squares, not ${k}. ${why}`], [k + n, why], [n * e - k, `That is the rest of the garden. ${why}`], [e, `That is 1/${n}. ${why}`]], `${n * e}. ${why}`, { pic: SP(s) });
};
const fwRest: Gen = (rnd, level) => {
  const n = pick(rnd, [6, 8]), [a, b] = re(() => { const a = int(rnd, 1, 4), b = int(rnd, 1, 4); return a !== b && n - a - b >= 1 && n - a - b !== a && n - a - b !== b ? [a, b] : undefined; }), r = n - a - b, why = `${a} + ${b} = ${a + b} stripes are red or blue; ${n} − ${a + b} = ${r} are green: ${f(r, n)}.`;
  return tq(level, `A banner is made of ${n} equal stripes: ${a} ${a === 1 ? "is" : "are"} red, ${b} ${b === 1 ? "is" : "are"} blue and the rest are green. What fraction of the banner is green?`, f(r, n), [[f(a + b, n), `That is the red and blue part. ${why}`], [f(n - a, n), `Take away the blue stripes too. ${why}`], [f(n - b, n), `Take away the red stripes too. ${why}`], [f(r, a + b), `The bottom number counts all the stripes. ${why}`]], why);
};
const fwBoth: Gen = (rnd, level) => {
  const n = pick(rnd, [6, 8]), food = pick(rnd, FOODS), [p, q] = two(rnd), [a, b] = re(() => { const a = int(rnd, 1, 3), b = int(rnd, 1, 3); return a !== b && a + b < n && n - a - b !== a + b ? [a, b] : undefined; });
  return pickS(rnd, level, `${p} ate ${f(a, n)} of a ${food} and ${q} ate ${f(b, n)} of it. Which model shows what they ate together?`, shade(rnd, model(rnd, n), a + b), `${a} + ${b} = ${a + b} of the ${n} pieces: ${f(a + b, n)}.`,
    shuffled(rnd, [[shade(rnd, model(rnd, n), n - a - b), "It shows the part left."], [shade(rnd, model(rnd, n), Math.max(a, b)), "It shows one child's part only."], [shade(rnd, unfairL(rnd, n), a + b), "Its parts are not equal."]] as [Share, string][]));
};

// ---- 12-4 and 12-5: number lines ----
export const FL = (n: number, to: number, x: Partial<Extract<CountPic, { kind: "fline" }>> = {}): CountPic => ({ kind: "fline", n, to, ...x });
const dotWhy = (k: number, n: number) => `From 0 to 1 is cut into ${n} equal spaces; the dot is ${k} ${k === 1 ? "space" : "spaces"} from 0: ${f(k, n)}. Count the spaces, not the ticks.`;
const dotC = (k: number, n: number, why: string): TCand[] => [[f(k, n + 1), `Count the spaces, not the ticks. ${why}`], [f(n - k, n), `Count from 0, not back from 1. ${why}`], [f(k + 1, n), `0 is not a space; count the spaces. ${why}`], [f(n, k), `The numbers are swapped. ${why}`], [f(k - 1, n), why]];
const nlDot = (ns: number[]): Gen => (rnd, level) => {
  const n = pick(rnd, ns), k = kOf(rnd, n), why = dotWhy(k, n);
  return tq(level, `What fraction is at the red dot on the number line?`, f(k, n), dotC(k, n, why), why, { pic: FL(n, 1, { dot: k }) });
};
const L4 = "ABCD";
/** Four lettered points: the tick asked for and three others (the given likely mistakes first). */
const ptsOf = (rnd: Rnd, k: number, T: number, likely: number[]): [number, string][] => {
  const ts = [k]; for (const t of [...likely, ...shuffled(rnd, Array.from({ length: T + 1 }, (_, i) => i))]) if (ts.length < 4 && t >= 0 && t <= T && !ts.includes(t)) ts.push(t);
  const sh = shuffled(rnd, ts).sort((a, b) => a - b); return sh.map((t, i) => [t, L4[i]]);
};
const ptWhy = (P: [number, string][], n: number) => (t: number) => `Point ${P.find(([x]) => x === t)![1]} is at ${t === 0 ? "0" : t % n === 0 ? String(t / n) : f(t, n)}.`;
const nlLetter: Gen = (rnd, level) => {
  const n = pick(rnd, [3, 4, 6]), P = ptsOf(rnd, kOf(rnd, n), n, []), [k, L] = pick(rnd, P.filter(([t]) => t > 0 && t < n)), why = dotWhy(k, n).replace("the dot", `point ${L}`);
  return tq(level, `What fraction is at point ${L}?`, f(k, n), dotC(k, n, why), why, { pic: FL(n, 1, { pts: P }) });
};
const nlWhich = (ns: number[], q: (k: number, n: number, nm: string) => string): Gen => (rnd, level) => {
  const n = pick(rnd, ns), k = kOf(rnd, n), P = ptsOf(rnd, k, n, [n - k, k + 1, k - 1]), L = P.find(([t]) => t === k)![1], w = ptWhy(P, n), nm = who(rnd);
  return tq(level, q(k, n, nm), `Point ${L}`, P.filter(([t]) => t !== k).map(([t, l]): TCand => [`Point ${l}`, `${w(t)} ${f(k, n)} is ${k} of ${n} equal spaces from 0.`]), `${f(k, n)} is ${k} of the ${n} equal spaces from 0 to 1.`, { pic: FL(n, 1, { pts: P }) });
};
const nlTwo: Gen = (rnd, level) => {
  const n = pick(rnd, [2, 3, 4]), k = n === 2 ? 1 : kOf(rnd, n), why = `Each whole is cut into ${n} equal parts, so each part is 1/${n}. The dot is ${k} ${k === 1 ? "part" : "parts"} from 0: ${f(k, n)}.`;
  return tq(level, `This number line goes from 0 to 2. What fraction is at the red dot?`, f(k, n), [[f(k, 2 * n), `The bottom number counts the parts of ONE whole: ${n}. ${why}`], ...dotC(k, n, why)], why, { pic: FL(n, 2, { dot: k }) });
};
const nlBox: Gen = (rnd, level) => {
  const n = pick(rnd, [6, 8]), k = kOf(rnd, n), j = re(() => { const j = int(rnd, 1, n - 1); return j !== k && Math.abs(j - k) > 1 ? j : undefined; }), why = `${f(j, n)} is ${j} spaces from 0, so each space is 1/${n}. The box is ${k} spaces from 0: ${f(k, n)}.`;
  return tq(level, `The number line shows ${f(j, n)}. What fraction goes in the box?`, f(k, n), [[f(j, n), `That is the fraction shown. ${why}`], ...dotC(k, n, why)], why, { pic: FL(n, 1, { labs: [j], ask: k }) });
};
const glHops: Gen = (rnd, level) => {
  const n = pick(rnd, [3, 4, 6]), k = kOf(rnd, n, 2), why = `Each hop is 1 of the ${n} equal spaces: ${k} hops reach ${f(k, n)}.`;
  return nq(level, `How many hops of 1/${n} from 0 reach ${f(k, n)}?`, k, [[n, `${n} hops reach 1. ${why}`], [n - k, `Count from 0, not back from 1. ${why}`]], `${k}. ${why}`, { pic: FL(n, 1, { hops: 1 }) });
};
const glWrong: Gen = (rnd, level) => {
  const n = pick(rnd, [6, 8]), k = re(() => { const k = int(rnd, 2, n - 2); return n - k !== k && n - k !== k + 1 && n - k !== k - 1 ? k : undefined; }), nm = who(rnd), cases: [string, number][] = [["Counted the tick at 0 as 1", k - 1], ["Counted back from 1", n - k], ["Went one space too far", k + 1], ["Nothing: the dot is right", k]];
  const [r, at] = pick(rnd, cases), why = `${f(k, n)} is ${k} spaces from 0. The dot is ${at} spaces from 0.`;
  return tq(level, `${nm} wants to graph ${f(k, n)} and puts the dot here. What did ${nm} do?`, r, cases.map(([o, t]): TCand => [o, `That puts the dot ${t} spaces from 0. ${why}`]), why, { pic: FL(n, 1, { dot: at }) });
};
const glLeft: Gen = (rnd, level) => {
  const n = pick(rnd, [6, 8]), k = kOf(rnd, n), nm = who(rnd), why = `1 is ${n} spaces of 1/${n}; the dot is at ${k}, so ${n} − ${k} = ${n - k} more hops.`;
  return nq(level, `${nm} graphs ${f(k, n)} with the red dot. How many more hops of 1/${n} from there reach 1?`, n - k, [[k, `${k} hops reach the dot from 0. ${why}`], [n, `${n} hops reach 1 from 0. ${why}`], [n + k, why]], `${n - k}. ${why}`, { pic: FL(n, 1, { dot: k }) });
};
const glTwo: Gen = (rnd, level) => {
  const n = pick(rnd, [3, 4]), k = kOf(rnd, n), P = ptsOf(rnd, k, 2 * n, [k + n, n - k, k + 1]), L = P.find(([t]) => t === k)![1], nm = who(rnd);
  const w = (t: number) => `Point ${P.find(([x]) => x === t)![1]} is at ${t === 0 ? "0" : t % n === 0 ? t / n : t > n ? `${f(t - n, n)} past 1` : f(t, n)}.`;
  return tq(level, `The number line goes from 0 to 2. ${nm} graphs ${f(k, n)}. Which point should ${nm} mark?`, `Point ${L}`, P.filter(([t]) => t !== k).map(([t, l]): TCand => [`Point ${l}`, `${w(t)} ${f(k, n)} is ${k} of the ${n} equal spaces from 0 to 1.`]), `${f(k, n)} is ${k} of the ${n} equal spaces from 0 to 1.`, { pic: FL(n, 2, { pts: P }) });
};
const guWhich = (ns: number[], to: number): Gen => (rnd, level) => {
  const n = pick(rnd, ns), T = n * to, P = ptsOf(rnd, 1, T, to === 2 ? [n + 1, n - 1, 2] : [n - 1, 0, n]), L = P.find(([t]) => t === 1)![1], w = (t: number) => `Point ${P.find(([x]) => x === t)![1]} is at ${t === 0 ? "0" : t % n === 0 ? t / n : t > n ? `${f(t - n, n)} past 1` : f(t, n)}.`;
  return tq(level, `${to === 2 ? "The number line goes from 0 to 2. " : ""}Which point shows 1/${n}?`, `Point ${L}`, P.filter(([t]) => t !== 1).map(([t, l]): TCand => [`Point ${l}`, `${w(t)} 1/${n} is the first of the ${n} equal spaces from 0 to 1.`]), `1/${n} is the first of the ${n} equal spaces from 0 to 1.`, { pic: FL(n, to, { pts: P }) });
};
const guDot: Gen = (rnd, level) => {
  const n = pick(rnd, [3, 4, 6, 8]), why = `0 to 1 is cut into ${n} equal spaces; the dot is 1 space from 0: 1/${n}.`;
  return tq(level, `The red dot shows a unit fraction. Which one?`, f(1, n), [[f(1, n + 1), `Count the spaces, not the ticks. ${why}`], [f(n, 1), `The numbers are swapped. ${why}`], [f(n - 1, n), `That is the rest of the way to 1. ${why}`], [f(1, n - 1), `Count every space. ${why}`]], why, { pic: FL(n, 1, { dot: 1 }) });
};
const guClose: Gen = (rnd, level) => {
  const ns = shuffled(rnd, DEN).slice(0, 4), near = rnd() < 0.5, r = near ? Math.max(...ns) : Math.min(...ns), why = `More equal spaces from 0 to 1 make each space shorter: 1/${Math.max(...ns)} is closest to 0 and 1/${Math.min(...ns)} farthest.`;
  return tq(level, `On a number line from 0 to 1, which unit fraction is ${near ? "closest to 0" : "farthest from 0"}: ${ns.map((n) => f(1, n)).join(", ")}?`, f(1, r), ns.filter((n) => n !== r).map((n): TCand => [f(1, n), `A bigger bottom number means ${near ? "shorter" : "shorter, not longer,"} spaces. ${why}`]), why);
};
const guSays: Gen = (rnd, level) => {
  const n = pick(rnd, [4, 6, 8]), nm = who(rnd), said = pick(rnd, [f(1, n + 1), f(n, 1), f(1, n - 1)]), why = `0 to 1 is cut into ${n} equal spaces (${n + 1} ticks); the dot is 1 space from 0: 1/${n}.`;
  return tq(level, `${nm} says the red dot is at ${said}. Is ${nm} right?`, `No: it is 1/${n}`, [[`Yes: it is ${said}`, `Count the spaces, not the ticks. ${why}`], [`No: it is ${f(n - 1, n)}`, `That is the rest of the way to 1. ${why}`], [`No: it is 1/${n + 2}`, why], [`No: it is 1/${n - 1}`, why]], why, { pic: FL(n, 1, { dot: 1 }) });
};
const flSeg = (ns: number[], not: boolean): Gen => (rnd, level) => {
  const n = pick(rnd, ns), k = kOf(rnd, n), r = not ? f(n - k, n) : f(k, n), why = `0 to 1 is ${n} equal spaces; the orange part covers ${k}${not ? `, so ${n - k} ${n - k === 1 ? "is" : "are"} not orange` : ""}: ${r}.`;
  return tq(level, `What fraction of the way from 0 to 1 is ${not ? "NOT orange" : "orange"}?`, r, [[not ? f(k, n) : f(n - k, n), `That is the ${not ? "orange part" : "rest"}. ${why}`], [not ? f(n - k, n + 1) : f(k, n + 1), `Count the spaces, not the ticks. ${why}`], [not ? f(n - k, k) : f(k, n - k), `The bottom number counts all the spaces. ${why}`], [not ? f(n, n - k) : f(n, k), `The numbers are swapped. ${why}`]], why, { pic: FL(n, 1, { seg: [0, k] }) });
};
const flMid: Gen = (rnd, level) => {
  const n = pick(rnd, [4, 6, 8]), [a, b] = re(() => { const a = int(rnd, 1, n - 2), b = int(rnd, a + 1, n - 1); return b - a !== a && b - a < n - 1 ? [a, b] : undefined; }), why = `The orange part starts at ${f(a, n)} and ends at ${f(b, n)}: ${b} − ${a} = ${b - a} ${b - a === 1 ? "space" : "spaces"} of 1/${n}, so ${f(b - a, n)}.`;
  return tq(level, `How long is the orange part, as a fraction of the way from 0 to 1?`, f(b - a, n), [[f(b, n), `That is where it ends; it does not start at 0. ${why}`], [f(a, n), `That is where it starts. ${why}`], [f(b - a + 1, n), `Count the spaces, not the ticks. ${why}`], [f(n - (b - a), n), `That is the rest of the line. ${why}`], [f(b - a, n + 1), `Count the spaces, not the ticks. ${why}`], [f(b - a - 1, n), why]], why, { pic: FL(n, 1, { seg: [a, b] }) });
};
const flTrail: Gen = (rnd, level) => {
  const n = pick(rnd, [6, 8]), k = kOf(rnd, n), nm = who(rnd), why = `The mile is ${n} equal parts; ${nm} walked ${k}, so ${n} − ${k} = ${n - k} are ahead: ${f(n - k, n)}.`;
  return tq(level, `A trail from 0 to 1 is 1 mile, cut into ${n} equal parts. ${nm} has walked from 0 to the red dot. What fraction of the mile is still ahead?`, f(n - k, n), [[f(k, n), `That is the part walked. ${why}`], [f(n - k, k), `The bottom number counts all the parts. ${why}`], [f(n - k, n + 1), `Count the spaces, not the ticks. ${why}`], [f(n - k - 1, n), why]], why, { pic: FL(n, 1, { dot: k }) });
};
const flAB: Gen = (rnd, level) => {
  const n = pick(rnd, [6, 8]), [a, b] = re(() => { const a = int(rnd, 1, n - 3), b = int(rnd, a + 2, n - 1); return b - a !== a ? [a, b] : undefined; }), nm = who(rnd), why = `A is at ${f(a, n)} and B at ${f(b, n)}: ${b} − ${a} = ${b - a} spaces of 1/${n}, so ${f(b - a, n)} of a mile.`;
  return tq(level, `The number line shows 1 mile. ${nm} walks from point A to point B. What fraction of a mile is that?`, f(b - a, n), [[f(b, n), `That is from 0 to B. ${why}`], [f(a, n), `That is from 0 to A. ${why}`], [f(b - a + 1, n), `Count the spaces, not the ticks. ${why}`], [f(n - b + a, n), `That is the rest of the mile. ${why}`], [f(b - a, n + 1), `Count the spaces, not the ticks. ${why}`], [f(b - a - 1, n), why]], why, { pic: FL(n, 1, { pts: [[a, "A"], [b, "B"]] }) });
};
const ggWhy = (t: number, n: number) => `Each whole is ${n} equal spaces of 1/${n}. The dot is ${t} spaces from 0: ${f(t, n)}.`;
const ggDot = (to: number): Gen => (rnd, level) => {
  const n = pick(rnd, [2, 3, 4]), w = to - 1, t = re(() => { const t = int(rnd, w * n + 1, to * n - 1); return t % n ? t : undefined; }), why = ggWhy(t, n);
  return tq(level, `What fraction is at the red dot on the number line?`, f(t, n), [[f(t - w * n, n), `That is the part past ${w}; count from 0. ${why}`], [f(t, to * n), `The bottom number counts the spaces of ONE whole: ${n}. ${why}`], [f(t + 1, n), `0 is not a space. ${why}`], [f(n, t), `The numbers are swapped. ${why}`], [f(t - 1, n), why]], why, { pic: FL(n, to, { dot: t }) });
};
const ggPoint: Gen = (rnd, level) => {
  const n = pick(rnd, [3, 4]), t = re(() => { const t = int(rnd, n + 1, 2 * n - 1); return t % n ? t : undefined; }), P = ptsOf(rnd, t, 2 * n, [t - n, t + 1, t - 1]), L = P.find(([x]) => x === t)![1];
  const w = (x: number) => `Point ${P.find(([y]) => y === x)![1]} is at ${x === 0 ? "0" : x % n === 0 ? x / n : f(x, n)}.`;
  return tq(level, `Which point shows ${f(t, n)}?`, `Point ${L}`, P.filter(([x]) => x !== t).map(([x, l]): TCand => [`Point ${l}`, `${w(x)} ${f(t, n)} is ${t} spaces of 1/${n} from 0: ${f(t - n, n)} past 1.`]), `${f(t, n)} is ${t} spaces of 1/${n} from 0: ${f(t - n, n)} past 1.`, { pic: FL(n, 2, { pts: P }) });
};
const ggCount: Gen = (rnd, level) => {
  const n = pick(rnd, [2, 3, 4]), to = pick(rnd, [2, 3]), t = re(() => { const t = int(rnd, n + 1, to * n - 1); return t % n ? t : undefined; }), why = `Each whole is ${n} ${FN[n][1]}. Count every space from 0 to the dot: ${t}.`;
  return nq(level, `How many ${FN[n][1]} is it from 0 to the red dot?`, t, [[t % n, `That counts from the last whole number only. ${why}`], [n, `${n} ${FN[n][1]} make 1 whole. ${why}`], [t + 1, `Count the spaces, not the ticks. ${why}`]], `${t}. ${why}`, { pic: FL(n, to, { dot: t }) });
};
const ggWhole: Gen = (rnd, level) => {
  const n = pick(rnd, [2, 3, 4]), w = pick(rnd, [2, 3]), why = `${w} wholes of ${n} ${FN[n][1]} each: ${w} × ${n} = ${w * n} ${FN[n][1]}, so ${w} is ${f(w * n, n)}.`;
  return tq(level, `Which fraction names the number in the box?`, f(w * n, n), [[f(w, n), `${w} is the wholes, not the ${FN[n][1]}. ${why}`], [f(n, n), `That is 1. ${why}`], [f(w * n - 1, n), `Count every space. ${why}`], [f(w * n, w * n + 1), why], [f(w + n, n), `Multiply, do not add. ${why}`]], why, { pic: FL(n, 3, { ask: w * n }) });
};
const ggPast: Gen = (rnd, level) => {
  const n = pick(rnd, [3, 4, 6, 8]), w = pick(rnd, [1, 2]), k = kOf(rnd, n), t = w * n + k, why = `${w} ${w === 1 ? "whole is" : "wholes are"} ${w * n} ${FN[n][1]}, and ${k} more: ${w * n} + ${k} = ${t}, so ${f(t, n)}.`;
  return tq(level, `A point is ${f(k, n)} past ${w} on a number line. Which fraction names it?`, f(t, n), [[f(w + k, n), `${w} is ${w * n} ${FN[n][1]}, not ${w}. ${why}`], [f(k, n), `That is only the part past ${w}. ${why}`], [f(t, w * n), `The bottom number stays ${n}. ${why}`], [f(w * n - k, n), `Go past ${w}, not back from it. ${why}`], [f(t + 1, n), why], [f(t, n + 1), `The bottom number stays ${n}. ${why}`]], why);
};

// ---- 12-6 and 12-7: rulers and line plots ----
const LT: LenThing[] = ["pencil", "crayon", "ribbon", "chopstick", "paintbrush"];
const inch = (t: number, q: number) => `${mixedText(t, q)} ${t === q ? "inch" : "inches"}`;
const RP = (q: number, items: { t: LenThing; from: number; len: number }[], to: number): CountPic => ({ kind: "ruler", unit: "in", to, items, ...(q === 4 ? { q: true } : {}) });
const jit = (rnd: Rnd, q: number) => (rnd() < 0.5 ? -1 : 1) * (q === 2 ? int(rnd, 8, 15) / 100 : int(rnd, 4, 8) / 100);
/** Lengths in parts of q (2: halves, 4: fourths), not whole, from lo to hi inches. */
// The Metric version doubles the range: things of 2 to 10 centimeters, not 1 to 5 (a crayon of 1 1/2 cm is a stub).
const lenQ = (rnd: Rnd, q: number, lo: number, hi: number) => re(() => { const k = isUS() ? 1 : 2, t = int(rnd, lo * k * q, hi * k * q); return t % q ? t : undefined; });
const rWhy = (t: number, q: number, from: number) => `${from ? `The ${"thing"} starts at ${from}, not at 0. ` : ""}Each inch has ${q} equal parts; the end is nearest the mark ${mixedText(t + from * q, q)}${from ? `, so it is ${mixedText(t, q)}` : ""}.`;
const rCands = (t: number, q: number, from: number, why: string): TCand[] => [
  ...(from ? [[inch(t + from * q, q), `That is where the end is; it starts at ${from}. ${why}`] as TCand] : []),
  ...(q === 2 ? [[inch(t + q, q), `One whole inch too far. ${why}`] as TCand] : []),
  [inch(t + 1, q), `One mark too far. ${why}`], [inch(t - 1, q), `One mark too short. ${why}`], [inch(Math.floor(t / q) * q, q), `Read the part past the whole number too. ${why}`], [`${t} inches`, `Those are ${q === 2 ? "halves" : "fourths"}, not inches. ${why}`]];
const ruleQ = (q: number, from0: boolean, near: boolean): Gen => (rnd, level) => {
  const th = pick(rnd, LT), from = from0 ? 0 : int(rnd, 1, 2), t = lenQ(rnd, q, 1, (q === 2 ? 5 : 4) - from), len = t / q + (near ? jit(rnd, q) : 0), to = Math.ceil(from + len + 0.3), why = rWhy(t, q, from).replace("thing", th);
  const ask = near || from ? `To the nearest ${f(1, q)} inch, how long is the ${th}?` : `How long is the ${th}?`;
  return tq(level, ask, inch(t, q), rCands(t, q, from, why), why, { pic: RP(q, [{ t: th, from, len }], Math.max(to, q === 2 ? 4 : 3)) });
};
const ruleWhich = (q: number): Gen => (rnd, level) => {
  const ths = shuffled(rnd, LT).slice(0, 3), ts = re(() => { const ts = ths.map(() => lenQ(rnd, q, 1, q === 2 ? 5 : 4)); return new Set(ts).size === 3 ? ts : undefined; }), items = ths.map((t, i) => ({ t, from: 0, len: ts[i] / q + jit(rnd, q) })), i = int(rnd, 0, 2);
  const why = `To the nearest ${f(1, q)} inch: ${ths.map((t, j) => `the ${t} is ${inch(ts[j], q)}`).join(", ")}.`, o = LT.filter((t) => !ths.includes(t))[0];
  return tq(level, `Which thing is ${inch(ts[i], q)} long, to the nearest ${f(1, q)} inch?`, `the ${ths[i]}`, [...ths.filter((_, j) => j !== i).map((t): TCand => [`the ${t}`, why]), [`the ${o}`, `There is no ${o} over the ruler. ${why}`]], why, { pic: RP(q, items, Math.ceil(Math.max(...items.map((x) => x.len)) + 0.3)) });
};
const ruleDiff = (q: number): Gen => (rnd, level) => {
  const [a, b] = shuffled(rnd, LT).slice(0, 2), [ta, tb] = re(() => { const ta = lenQ(rnd, q, 2, q === 2 ? 5 : 4), tb = int(rnd, q, (q === 2 ? 4 : 3) * q); return ta - tb >= 2 && (ta - tb) % q !== 0 ? [ta, tb] : undefined; }), d = ta - tb;
  const why = `The ${a} is ${inch(ta, q)} and the ${b} ${inch(tb, q)}: count the ${f(1, q)} inch marks between them, ${d}, which is ${inch(d, q)}.`;
  return tq(level, `To the nearest ${f(1, q)} inch, how much longer is the ${a} than the ${b}?`, inch(d, q), [[inch(ta, q), `That is the ${a}'s length. ${why}`], [inch(d + 1, q), why], [inch(d - 1, q), why], [inch(ta + tb, q), `Subtract, do not add. ${why}`]], why, { pic: RP(q, [{ t: a, from: 0, len: ta / q + jit(rnd, q) }, { t: b, from: 0, len: tb / q + jit(rnd, q) }], Math.ceil(ta / q + 0.3)) });
};
const ruleSum = (q: number): Gen => (rnd, level) => {
  const [a, b] = shuffled(rnd, LT).slice(0, 2), ta = lenQ(rnd, q, 1, 3), tb = lenQ(rnd, q, 1, 2), s = ta + tb, nm = who(rnd), why = `The ${a} is ${inch(ta, q)} and the ${b} ${inch(tb, q)}; end to end: ${inch(s, q)}.`;
  return tq(level, `${nm} lays the ${a} and the ${b} end to end. How long are they together?`, inch(s, q), [[inch(ta, q), `That is the ${a} only. ${why}`], [inch(Math.floor(ta / q) * q + Math.floor(tb / q) * q, q), `Add the parts past the whole numbers too. ${why}`], [inch(s + 1, q), why], [inch(s - 1, q), why]], why, { pic: RP(q, [{ t: a, from: 0, len: ta / q }, { t: b, from: 0, len: tb / q }], Math.ceil(ta / q)) });
};

const PL = ["shells", "leaves", "crayons", "worms", "feathers"];
type Plot = { q: number; from: number; to: number; xs: number[] };
/** A line plot of 6 to 12 lengths over 4 to 7 marks, each 0 to 4 X's. */
const plotOf = (rnd: Rnd, q: number): Plot => re(() => {
  const span = q === 2 ? int(rnd, 4, 6) : int(rnd, 4, 6), from = int(rnd, q, 2 * q), xs = Array.from({ length: span + 1 }, () => int(rnd, 0, 4)), tot = xs.reduce((a, b) => a + b, 0);
  return tot >= 6 && tot <= 14 && xs[0] > 0 && xs[span] > 0 && xs.filter((x) => x > 0).length >= 3 ? { q, from, to: from + span, xs } : undefined;
});
const LP = (P: Plot, miss?: number): CountPic => ({ kind: "flplot", q: P.q, from: P.from, to: P.to, xs: P.xs, unit: "in", ...(miss !== undefined ? { miss } : {}) });
const listOf = (rnd: Rnd, P: Plot) => shuffled(rnd, P.xs.flatMap((k, i) => Array.from({ length: k }, () => mixedText(P.from + i, P.q)))).join(", ");
const lpCount = (q: number): Gen => (rnd, level) => {
  const P = plotOf(rnd, q), nm = who(rnd), th = pick(rnd, PL), i = re(() => { const i = int(rnd, 0, P.xs.length - 1); return P.xs[i] > 0 ? i : undefined; }), L = mixedText(P.from + i, q), k = P.xs[i], tot = P.xs.reduce((a, b) => a + b, 0);
  const why = `One X for each ${th.slice(0, -1).replace(/ve$/, "f")} of ${L} inches in the list: ${k}.`;
  return nq(level, `${nm} measures ${th} to the nearest ${f(1, q)} inch: ${listOf(rnd, P)}. In a line plot, how many X's go over ${L}?`, k, [[tot, `That is all the ${th}. ${why}`], ...P.xs.filter((x, j) => j !== i && x !== k).map((x): Cand => [x, `That is another length. ${why}`])], `${k}. ${why}`);
};
const lpRead = (q: number): Gen => (rnd, level) => {
  const P = plotOf(rnd, q), nm = who(rnd), th = pick(rnd, PL), i = int(rnd, 0, P.xs.length - 1), L = mixedText(P.from + i, q), k = P.xs[i], why = `Count the X's over ${L}: ${k}.`;
  if (k === 0) return lpRead(q)(rnd, level);
  return nq(level, `The line plot shows the lengths of ${nm}'s ${th}. How many are ${L} inches long?`, k, P.xs.filter((x, j) => j !== i && x !== k).map((x): Cand => [x, `That is the column of another length. ${why}`]), `${k}. ${why}`, { pic: LP(P) });
};
const lpMiss = (q: number): Gen => (rnd, level) => {
  const P = plotOf(rnd, q), nm = who(rnd), th = pick(rnd, PL), i = re(() => { const i = int(rnd, 0, P.xs.length - 1); return P.xs[i] > 0 ? i : undefined; }), L = mixedText(P.from + i, q), tot = P.xs.reduce((a, b) => a + b, 0), k = P.xs[i], why = `The other columns have ${tot - k} X's; ${tot} − ${tot - k} = ${k}.`;
  return nq(level, `${nm} measured ${tot} ${th}. The X's over ${L} are rubbed out. How many X's go there?`, k, [[tot - k, `That is the other columns. ${why}`], [tot, `That is all the ${th}. ${why}`]], `${k}. ${why}`, { pic: LP(P, P.from + i) });
};
const lpLonger = (q: number): Gen => (rnd, level) => {
  const P = plotOf(rnd, q), nm = who(rnd), th = pick(rnd, PL), i = int(rnd, 1, P.xs.length - 2), L = mixedText(P.from + i, q), up = P.xs.slice(i + 1).reduce((a, b) => a + b, 0), at = P.xs[i], why = `Add the X's to the right of ${L}, not over it: ${up}.`;
  if (up === 0) return lpLonger(q)(rnd, level);
  return nq(level, `The line plot shows the lengths of ${nm}'s ${th}. How many are longer than ${L} inches?`, up, [[up + at, `${L} is not longer than ${L}. ${why}`], [P.xs.slice(0, i).reduce((a, b) => a + b, 0), `Those are shorter. ${why}`]], `${up}. ${why}`, { pic: LP(P) });
};
const lpSpread = (q: number): Gen => (rnd, level) => {
  const P = plotOf(rnd, q), nm = who(rnd), th = pick(rnd, PL), lo = P.from, hi = P.to, d = hi - lo, why = `The shortest is ${inch(lo, q)} and the longest ${inch(hi, q)}: ${d} marks of ${f(1, q)} inch apart, ${inch(d, q)}.`;
  if (d % q === 0) return lpSpread(q)(rnd, level);
  return tq(level, `The line plot shows the lengths of ${nm}'s ${th}. How much longer is the longest than the shortest?`, inch(d, q), [[inch(hi, q), `That is the longest. ${why}`], [inch(d + 1, q), why], [inch(d - 1, q), why], [`${d} inches`, `Those are marks of ${f(1, q)} inch. ${why}`]], why, { pic: LP(P) });
};
const lpAdd = (q: number): Gen => (rnd, level) => {
  const P = plotOf(rnd, q), nm = who(rnd), th = pick(rnd, PL), i = int(rnd, 1, P.xs.length - 2), L = mixedText(P.from + i, q), a = int(rnd, 2, 5), up = P.xs.slice(i).reduce((x, y) => x + y, 0), why = `${up} are ${L} inches or longer on the plot, and ${a} more: ${up} + ${a} = ${up + a}.`;
  return nq(level, `The line plot shows ${nm}'s ${th}. ${nm} finds ${a} more of ${L} inches. How many are ${L} inches or longer now?`, up + a, [[up, `Add the ${a} new ones. ${why}`], [P.xs[i] + a, `Count the longer ones too. ${why}`], [up + a - P.xs[i], `${L} itself counts too. ${why}`]], `${up + a}. ${why}`, { pic: LP(P) });
};

// ---- 12-7 in its own way (owner, 25 Dec 2026: no two lessons are equal): 12.7.1 in the Metric version measures things a few
// meters long to the nearest fourth of a meter; 12.7.2 plots how far things flew, rolled or jumped ----
const LM: LenThing[] = ["rope", "plank", "ladder", "scarf", "garland"];
const met = (t: number) => `${mixedText(t, 4)} ${t <= 4 ? "meter" : "meters"}`;
const TP = (items: { t: LenThing; from: number; len: number }[], to: number): CountPic => ({ kind: "ruler", unit: "m", to, items, q: true });
/** A length in fourths of a meter, not whole, from lo to hi fourths. */
const qm = (rnd: Rnd, lo: number, hi: number) => re(() => { const t = int(rnd, lo, hi); return t % 4 ? t : undefined; });
const mCands = (t: number, why: string): TCand[] => [[met(t + 1), `One mark too far. ${why}`], [met(t - 1), `One mark too short. ${why}`], [met(Math.floor(t / 4) * 4), `Read the part past the whole meters too. ${why}`], [`${t} meters`, `Those are fourths of a meter, not meters. ${why}`]];
const mWhy = (t: number, th: string) => `Each meter has 4 equal parts, fourths. The ${th} is ${met(t)} long.`;
const mRead = (near: boolean): Gen => (rnd, level) => {
  const th = pick(rnd, LM), t = qm(rnd, 5, 17), len = t / 4 + (near ? jit(rnd, 4) : 0), why = near ? `Its end is nearest the ${mixedText(t, 4)} mark. ${mWhy(t, th)}` : mWhy(t, th);
  return tq(level, near ? `The ${th} ends between two marks. How long is it, to the nearest 1/4 meter?` : `The tape shows meters. How long is the ${th}?`, met(t), mCands(t, why), why, { pic: TP([{ t: th, from: 0, len }], Math.ceil(len + 0.3)) });
};
const mFrom: Gen = (rnd, level) => {
  const th = pick(rnd, LM), f = int(rnd, 1, 2), t = qm(rnd, 5, 11), len = t / 4 + jit(rnd, 4), e = t + 4 * f, why = `It starts at ${f} and ends nearest ${mixedText(e, 4)}. ${mWhy(t, th)}`;
  return tq(level, `The ${th} starts at the ${f} mark. How long is it, to the nearest 1/4 meter?`, met(t), [[met(e), `That is where it ends, but it starts at ${f}. ${why}`], ...mCands(t, why)], why, { pic: TP([{ t: th, from: f, len }], Math.ceil(f + len + 0.3)) });
};
const mWhich: Gen = (rnd, level) => {
  const ths = shuffled(rnd, LM).slice(0, 4), ts = re(() => { const l = ths.map(() => int(rnd, 5, 18)); return new Set(l).size === 4 && l[0] % 4 ? l : undefined; }), why = `${ths.map((x, i) => `The ${x} is about ${met(ts[i])}`).join(". ")}.`;
  return tq(level, `Which of these is about ${met(ts[0])} long?`, `the ${ths[0]}`, ths.slice(1).map((x): TCand => [`the ${x}`, why]), why, { pic: TP(shuffled(rnd, ths.map((x, i) => ({ t: x, from: 0, len: ts[i] / 4 + jit(rnd, 4) }))), 5) });
};
const mMissing: Gen = (rnd, level) => {
  const nm = who(rnd), th = pick(rnd, ["rope", "garland"] as LenThing[]), t = qm(rnd, 6, 14), W = re(() => { const W = int(rnd, Math.ceil(t / 4), 5); return W * 4 - t >= 2 && W * 4 - t !== t ? W : undefined; }), d = 4 * W - t, why = `The ${th} is ${met(t)} long. From there to ${W} there are ${d} marks of 1/4 meter: ${met(d)}.`;
  return tq(level, `${nm} needs a ${th} that is ${W} meters long. How much is missing from this one?`, met(d), [[met(t), `That is how long it is now. ${why}`], [met(d + 1), `Count the marks after its end. ${why}`], [met(d - 1), why], [`${d} meters`, `Those are fourths of a meter. ${why}`], [met(d + 4), `One meter too many. ${why}`]], why, { pic: TP([{ t: th, from: 0, len: t / 4 }], 5) });
};
const mCut: Gen = (rnd, level) => {
  const nm = who(rnd), t = qm(rnd, 9, 18), c = re(() => { const c = pick(rnd, [2, 3, 5, 6, 7]); return (t - c) % 4 && c !== t - c ? c : undefined; }), r = t - c, why = `The plank is ${met(t)} long. Go back ${c} marks of 1/4 meter: ${met(r)}.`;
  return tq(level, `${nm} saws ${met(c)} off this plank. How long is the plank then?`, met(r), [[met(t), `That is the plank before. ${why}`], [met(t + c), `Sawing off makes it shorter. ${why}`], [met(r + 1), `Count the marks back again. ${why}`], [met(r - 1), why]], why, { pic: TP([{ t: "plank", from: 0, len: t / 4 }], 5) });
};
/** What the X's stand for: one thing, many, what it did. */
const MOVES = (): [string, string, string][] => (isUS() ? [["grasshopper", "grasshoppers", "jumped"], ["paper frog", "paper frogs", "jumped"], ["wind-up toy", "wind-up toys", "rolled"]] : [["paper plane", "paper planes", "flew"], ["toy car", "toy cars", "rolled"], ["ball", "balls", "rolled"]]);
const uM = () => (isUS() ? "inches" : "meters");
const MP = (P: Plot, of: string): CountPic => ({ kind: "flplot", q: 4, from: P.from, to: P.to, xs: P.xs, of: `how far ${of} went`, ...(isUS() ? { unit: "in" } : { w: "meters" }) });
const mv = (rnd: Rnd) => ({ P: plotOf(rnd, 4), m: pick(rnd, MOVES()), u: uM() });
const mpOver = (P: Plot, i: number) => mixedText(P.from + i, 4);
const mpMost: Gen = (rnd, level) => {
  const { P, m, u } = re(() => { const x = mv(rnd), M = Math.max(...x.P.xs); return x.P.xs.filter((v) => v === M).length === 1 ? x : undefined; }), M = Math.max(...P.xs), i = P.xs.indexOf(M), why = `The highest column, ${M} X's, stands over ${mpOver(P, i)}.`;
  return tq(level, `Each X shows how far one ${m[0]} ${m[2]}. Which distance has the most X's?`, `${mpOver(P, i)} ${u}`, shuffled(rnd, P.xs.map((_, j) => j).filter((j) => j !== i)).map((j): TCand => [`${mpOver(P, j)} ${u}`, `${P.xs[j]} ${P.xs[j] === 1 ? "X stands" : "X's stand"} over it. ${why}`]), why, { pic: MP(P, m[1]) });
};
const mpAll: Gen = (rnd, level) => {
  const { P, m } = mv(rnd), n = P.xs.reduce((a, b) => a + b, 0), on = P.xs.filter((x) => x > 0), why = `Each X is one ${m[0]}. Count all the X's: ${on.join(" + ")} = ${n}.`;
  return nq(level, `Each X shows how far one ${m[0]} ${m[2]}. How many ${m[1]} are there in all?`, n, [[on.length, `Those are the distances with an X. ${why}`], [Math.max(...P.xs), `That is the highest column only. ${why}`], [P.xs.length, `Those are the marks. ${why}`]], `${n}. ${why}`, { pic: MP(P, m[1]) });
};
const mpMark: Gen = (rnd, level) => {
  const [m, u] = [pick(rnd, MOVES()), uM()], t = re(() => { const t = int(rnd, 5, 15); return t % 4 ? t : undefined; }), w = Math.floor(t / 4), one = u === "meters" ? "meter" : "inch", why = `4 fourths make 1 ${one}. ${t} fourths are ${w} whole and ${t - 4 * w} fourths more: ${mixedText(t, 4)}.`;
  return tq(level, `A ${m[0]} ${m[2]} ${t} fourths of ${one === "inch" ? "an" : "a"} ${one}. Over which mark of the line plot does its X go?`, mixedText(t, 4), [[mixedText(t + 1, 4), `One fourth too many. ${why}`], [String(t), `Those are fourths, not ${u}. ${why}`], [mixedText(t - 4, 4), `One whole is missing. ${why}`], [mixedText(t - 1, 4), `One fourth too few. ${why}`]], why);
};
const mpLess: Gen = (rnd, level) => {
  const { P, m, u } = mv(rnd), i = int(rnd, 2, P.xs.length - 1), low = P.xs.slice(0, i).reduce((a, b) => a + b, 0), at = P.xs[i], L = mpOver(P, i), why = `Add the X's to the left of ${L}, not those over it: ${low}.`;
  return nq(level, `Each X shows how far one ${m[0]} ${m[2]}. How many ${m[1]} ${m[2]} less than ${L} ${u}?`, low, [[low + at, `${L} is not less than ${L}. ${why}`], [P.xs.slice(i + 1).reduce((a, b) => a + b, 0), `Those went farther. ${why}`], [i, `Count the X's, not the marks. ${why}`]], `${low}. ${why}`, { pic: MP(P, m[1]) });
};
const mpMore: Gen = (rnd, level) => {
  const { P, m, u } = mv(rnd), [i, j] = re(() => { const i = int(rnd, 0, P.xs.length - 1), j = int(rnd, 0, P.xs.length - 1); return P.xs[j] > 0 && P.xs[i] > P.xs[j] ? [i, j] : rnd() < 0.05 ? [-1, -1] : undefined; });
  if (i < 0) return mpMore(rnd, level);
  const [a, b] = [P.xs[i], P.xs[j]], why = `${a} X's over ${mpOver(P, i)} and ${b} over ${mpOver(P, j)}: ${a} − ${b} = ${a - b}.`;
  return nq(level, `Each X is one ${m[0]}. How many more ${m[1]} ${m[2]} ${mpOver(P, i)} ${u} than ${mpOver(P, j)} ${u}?`, a - b, [[a + b, `How many more: subtract. ${why}`], [a, `That is one column only. ${why}`], [b, `That is the other column. ${why}`]], `${a - b}. ${why}`, { pic: MP(P, m[1]) });
};
const mpLeft: Gen = (rnd, level) => {
  const nm = who(rnd), { P, m, u } = re(() => { const x = mv(rnd), n = x.P.xs.reduce((a, b) => a + b, 0); return n <= 9 && x.P.xs.filter((v) => v > 1).length > 0 ? x : undefined; }), i = re(() => { const i = int(rnd, 0, P.xs.length - 1); return P.xs[i] > 1 ? i : undefined; }), Q: Plot = { ...P, xs: P.xs.map((x, j) => (j === i ? x - 1 : x)) };
  const why = `The list has ${mpOver(P, i)} ${P.xs[i] === 2 ? "twice" : `${P.xs[i]} times`}, but the plot has ${Q.xs[i]} ${Q.xs[i] === 1 ? "X" : "X's"} there.`;
  return tq(level, `${nm}'s ${m[1]} ${m[2]} these ${u}: ${listOf(rnd, P)}. One X is still missing. Over which mark does it go?`, mpOver(P, i), shuffled(rnd, P.xs.map((_, j) => j).filter((j) => j !== i)).map((j): TCand => [mpOver(P, j), `${mpOver(P, j)} has all its X's. ${why}`]), why, { pic: MP(Q, m[1]) });
};

// ---- 12-8: word problems ----
const wpAte = (left: boolean): Gen => (rnd, level) => {
  const n = pick(rnd, [4, 6, 8]), k = kOf(rnd, n, 2), food = pick(rnd, FOODS), nm = who(rnd), r = left ? f(n - k, n) : f(k, n), why = `${n} equal pieces, ${k} eaten${left ? `, ${n} − ${k} = ${n - k} left` : ""}: ${r}.`;
  return tq(level, `${nm} cuts a ${food} into ${n} equal pieces and eats ${k}. What fraction of the ${food} ${left ? "is left" : `does ${nm} eat`}?`, r, [[left ? f(k, n) : f(n - k, n), `That is the part ${left ? "eaten" : "left"}. ${why}`], [left ? f(n - k, k) : f(k, n - k), `The bottom number counts all ${n} pieces. ${why}`], [left ? f(n, n - k) : f(n, k), `The numbers are swapped. ${why}`], [left ? f(n - k, n + 1) : f(k, n + 1), why]], why);
};
const wpTwo: Gen = (rnd, level) => {
  const n = pick(rnd, [6, 8]), food = pick(rnd, FOODS), [p, q] = two(rnd), [a, b] = re(() => { const a = int(rnd, 1, 3), b = int(rnd, 1, 3); return a !== b && a + b < n && n - a - b !== a + b ? [a, b] : undefined; }), why = `${a} + ${b} = ${a + b} of the ${n} pieces: ${f(a + b, n)}.`;
  return tq(level, `${p} and ${q} share a ${food} cut into ${n} equal pieces. ${p} eats ${a} ${a === 1 ? "piece" : "pieces"} and ${q} eats ${b}. What fraction of the ${food} do they eat in all?`, f(a + b, n), [[f(a, n), `Count ${q}'s pieces too. ${why}`], [f(b, n), `Count ${p}'s pieces too. ${why}`], [f(a + b, 2 * n), `It is one ${food} of ${n} pieces. ${why}`], [f(n - a - b, n), `That is the part left. ${why}`]], why);
};
const wpRest: Gen = (rnd, level) => {
  const n = pick(rnd, [6, 8]), [a, b] = re(() => { const a = int(rnd, 1, 3), b = int(rnd, 1, 3); return a !== b && n - a - b >= 2 && n - a - b !== a + b ? [a, b] : undefined; }), r = n - a - b, why = `${a} + ${b} = ${a + b} beds have carrots or beans; ${n} − ${a + b} = ${r} have flowers: ${f(r, n)}.`;
  return tq(level, `A garden has ${n} equal beds: ${a} ${a === 1 ? "has" : "have"} carrots, ${b} ${b === 1 ? "has" : "have"} beans and the rest have flowers. What fraction of the garden has flowers?`, f(r, n), [[f(a + b, n), `That is the carrots and beans. ${why}`], [f(n - a, n), `Take away the beans too. ${why}`], [f(n - b, n), `Take away the carrots too. ${why}`], [f(r, a + b), `The bottom number counts all the beds. ${why}`]], why);
};
const wpMore: Gen = (rnd, level) => {
  const n = 8, food = pick(rnd, FOODS), [p, q] = two(rnd), [a, d] = re(() => { const a = int(rnd, 1, 3), d = int(rnd, 1, 2); return 2 * a + d < n ? [a, d] : undefined; }), b = a + d, r = n - a - b, why = `${q} eats ${a} + ${d} = ${b} pieces; together ${a} + ${b} = ${a + b}, so ${n} − ${a + b} = ${r} are left: ${f(r, n)}.`;
  return tq(level, `A ${food} is cut into ${n} equal pieces. ${p} eats ${f(a, n)} of it. ${q} eats ${d} ${d === 1 ? "piece" : "pieces"} more than ${p}. What fraction of the ${food} is left?`, f(r, n), [[f(a + b, n), `That is the part eaten. ${why}`], [f(n - a - d, n), `${q} eats ${b} pieces, not ${d}. ${why}`], [f(n - a, n), `${q} eats some too. ${why}`], [f(b, n), `That is ${q}'s part. ${why}`], [f(r + 1, n), why], [f(a, n), `That is ${p}'s part. ${why}`]], why);
};
const wpCmp: Gen = (rnd, level) => {
  const n = pick(rnd, [6, 8]), [p, q] = two(rnd), [a, b] = re(() => { const a = int(rnd, 3, n - 1), b = int(rnd, 1, a - 1); return a - b !== b ? [a, b] : undefined; }), why = `Both pizzas are cut into ${n} equal pieces: ${a} − ${b} = ${a - b} more ${FN[n][1]}.`;
  return nq(level, `${p} eats ${f(a, n)} of a pizza. ${q} eats ${f(b, n)} of another pizza, the same size and cut the same way. How many more ${FN[n][1]} does ${p} eat?`, a - b, [[a + b, `Subtract, do not add. ${why}`], [a, `That is all of ${p}'s part. ${why}`], [n - a, why]], `${a - b}. ${why}`);
};
const wuEach: Gen = (rnd, level) => {
  const n = pick(rnd, [3, 4, 6, 8]), food = pick(rnd, FOODS), why = `${n} friends share equally: the ${food} is cut into ${n} equal pieces, 1/${n} each.`;
  return tq(level, `${n} friends share a ${food} equally. What fraction of the ${food} does each friend get?`, f(1, n), [[f(n, 1), `The numbers are swapped. ${why}`], [f(1, n - 1), why], [f(n - 1, n), `That is what the others get. ${why}`], [f(1, n + 1), why]], why);
};
const wuPieces: Gen = (rnd, level) => {
  const n = pick(rnd, [3, 4, 6, 8]), nm = who(rnd), why = `Each piece is 1/${n} of the ribbon, so ${n} equal pieces make the whole ribbon.`;
  return nq(level, `${nm} cuts a ribbon into equal pieces. Each piece is 1/${n} of the ribbon. How many pieces are there?`, n, [[n - 1, `${n - 1} would be the cuts. ${why}`], [1, `1 is the top number: one piece. ${why}`], [n + 1, why]], `${n}. ${why}`);
};
const wuWho: Gen = (rnd, level) => {
  const [n, m] = shuffled(rnd, DEN).slice(0, 2), food = pick(rnd, FOODS), [p, q] = two(rnd), big = n < m ? p : q, lo = Math.min(n, m), hi = Math.max(n, m), why = `The ${food}s are the same size; cut into fewer pieces, each piece is bigger: 1/${lo} is more than 1/${hi}.`;
  return tq(level, `${p} gets 1/${n} of a ${food} and ${q} gets 1/${m} of another ${food} of the same size. Who gets the bigger piece?`, big, [[big === p ? q : p, `More pieces means smaller pieces. ${why}`], ["Both get the same", `1/${n} and 1/${m} are not the same. ${why}`], ["We cannot tell", `The ${food}s are the same size, so we can tell. ${why}`]], why);
};
const wuWhole: Gen = (rnd, level) => {
  const n = pick(rnd, [3, 4, 6, 8]), k = int(rnd, 2, 6), why = `1/${n} is 1 of ${n} equal parts, so the whole is ${n} parts of ${k} rows: ${n} × ${k} = ${n * k}.`;
  return nq(level, `1/${n} of a garden has roses. The roses fill ${k} rows. How many rows fill the whole garden?`, n * k, [[n + k, `Multiply, do not add. ${why}`], [k, `That is only 1/${n}. ${why}`], [n * k - k, `That leaves out the roses. ${why}`]], `${n * k}. ${why}`);
};
const wuTwoLeft: Gen = (rnd, level) => {
  const n = pick(rnd, [4, 6, 8]), food = pick(rnd, FOODS), [p, q] = two(rnd), why = `2 of the ${n} pieces are eaten, so ${n} − 2 = ${n - 2} are left: ${f(n - 2, n)}.`;
  return tq(level, `A ${food} is cut into ${n} equal pieces. ${p} eats 1 piece and ${q} eats 1 piece. What fraction of the ${food} is left?`, f(n - 2, n), [[f(2, n), `That is the part eaten. ${why}`], [f(n - 1, n), `Both eat a piece. ${why}`], [f(1, n), why], [f(n - 2, n - 2), `The bottom number counts all ${n} pieces. ${why}`]], why);
};
const wuSelf: Gen = (rnd, level) => {
  const x = pick(rnd, [2, 3, 5, 7]), n = x + 1, food = pick(rnd, FOODS), nm = who(rnd), why = `${nm} and ${x} friends are ${x} + 1 = ${n} people, so each gets 1/${n}.`;
  return tq(level, `${nm} shares a ${food} equally with ${x} friends. What fraction of the ${food} does each person get?`, f(1, n), [[f(1, x), `${nm} gets a piece too. ${why}`], [f(x, n), `That is what the friends get together. ${why}`], [f(1, n + 1), why], [f(n, 1), `The numbers are swapped. ${why}`]], why);
};

const T12 = {
  eq: Q6(egCount, egPick, egUnit, egNot, egFrac, egArea),
  mk: Q6(mkCuts, mkHalf, mkGrid, mkPick, mkAgain, mkTray),
  um: Q6(umName, umPick, umOne, umBar, umWhole, umRight),
  us: Q6(usPick, usAte, usGroup, usLeft, usFamily, usMore),
  am: Q6(amCount, amFrac, amUnits, amWhite, amNotTrue, amSq),
  sa: Q6(saPick, saHow, saSq, saNot, saWhite, saPickSq),
  mf: Q6(mfName, mfPick, mfWrong, mfWhite, mfSum, mfLay),
  fb: Q6(fbFrac, fbMore, fbWhite, fbSum, fbWrong, fbSame),
  sb: Q6(sbPick, sbUnit, sbNot, sbOther, sbThen, sbCut),
  fw: Q6(fwPick, fwAte, fwWhole, fwPart, fwRest, fwBoth),
  nl: Q6(nlDot([2, 3, 4]), nlLetter, nlDot([6, 8]), nlWhich([6, 8], (k, n) => `Which point is at ${f(k, n)}?`), nlTwo, nlBox),
  gl: Q6(nlWhich([3, 4], (k, n, nm) => `${nm} graphs ${f(k, n)} on the number line. Which point should ${nm} mark?`), glHops, nlWhich([6, 8], (k, n, nm) => `${nm} graphs ${f(k, n)} on the number line. Which point should ${nm} mark?`), glWrong, glLeft, glTwo),
  gu: Q6(guWhich([3, 4], 1), guDot, guWhich([6, 8], 1), guClose, guWhich([3, 4, 6], 2), guSays),
  fl: Q6(flSeg([2, 3, 4], false), flSeg([3, 4], true), flSeg([6, 8], false), flMid, flTrail, flAB),
  gg: Q6(ggDot(2), ggPoint, ggCount, ggWhole, ggDot(3), ggPast),
  rh: Q6(ruleQ(2, true, false), ruleQ(2, true, true), ruleQ(2, false, true), ruleWhich(2), ruleDiff(2), ruleSum(2)),
  lh: Q6(lpCount(2), lpRead(2), lpMiss(2), lpLonger(2), lpSpread(2), lpAdd(2)),
  rq: Q6(ruleQ(4, true, false), ruleQ(4, true, true), ruleQ(4, false, true), ruleWhich(4), ruleDiff(4), ruleSum(4)),
  rm: Q6(mRead(false), mRead(true), mFrom, mWhich, mMissing, mCut),
  lq: Q6(mpAll, mpMost, mpLess, mpMark, mpMore, mpLeft),
  wp: Q6(wpAte(false), wpAte(true), wpTwo, wpRest, wpMore, wpCmp),
  wu: Q6(wuEach, wuPieces, wuWho, wuWhole, wuTwoLeft, wuSelf),
};

const I = (heading: string, text: string, e: string): IntroPart[] => [{ heading, text }, ex(e)];
/** 12.7.1 and 12.7.2: the Metric version in fourths of a meter, the US version in fourths of an inch (its own things). */
const quarter = (id: string, mi: IntroPart[], mq: GkChapter["quiz"], ui: IntroPart[], uq: GkChapter["quiz"]): GkChapter => { const c = both(C(id, ui, uq), "us"); return { ...C(id, mi, mq), us: c.us }; };
/** The introduction of 12.7.2, in inches or in meters. */
const MPI = (one: string, many: string): IntroPart[] => I("Line plots with fourths", `A line plot can be marked in fourths: 1, 1 1/4, 1 1/2, 1 3/4, 2… Every X is one thing, and its mark tells how far that thing went. Count all the X's to know how many things there are. The highest column shows the distance that came most often. Marks to the left are less, marks to the right are more. 4 fourths make 1 ${one}, so change fourths to wholes and fourths to find the mark. To check a plot, compare each column with the list.`, `Distances of 7 1/4, 7 1/4 and 7 3/4 ${many}: two X's over 7 1/4. A distance of 31 fourths is 7 wholes and 3 fourths: **its X goes over 7 3/4**.`);
const T12I = {
  eq: I("Equal parts", "Equal parts have the same area: the same number of squares. They do not need the same shape: an L of 5 squares and a strip of 5 squares are equal parts. Count the squares of each part to check. When a rectangle is cut into equal parts, each part has the whole area divided by the number of parts, and each part is 1 of that many equal parts of the area.", "A rectangle of 5 rows of 10 squares has 50 squares. In 5 equal parts each part has **10 squares**, whatever its shape, and each part is 1/5 of the area."),
  mk: I("Making equal parts", "Halves are 2 equal parts, thirds 3, fourths 4, sixths 6, eighths 8. A strip needs one cut less than the parts it gets. Cutting every part in half doubles the number of parts: fifths cut in half are tenths. To cut a tray of squares into equal parts, share its squares equally.", "A strip cut into fifths needs **4 cuts**. Fifths each cut in half make 10 equal parts: tenths. A tray of 30 squares in fifths has 6 squares in each fifth."),
  um: I("Unit fractions and models", "A unit fraction is 1 of the equal parts of a whole: 1/5 is 1 of 5 equal parts. The bottom number counts the equal parts, the top number the part shaded. The parts must be equal in area, or the fraction is wrong. If only one part is drawn, find how many parts like it fill the whole. If you know a part is 1/5, the whole is 5 parts like it.", "A strip of 10 squares with 2 shaded at one end: 5 parts of 2 squares fill it, so the shaded part is **1/5**. A piece of 7 squares that is 1/5 of a tray: the tray has 35 squares."),
  us: I("Unit fractions in stories", "A story about sharing is a model of equal parts. Count everyone who shares, the one telling the story too: that is the bottom number. One piece of the whole is the unit fraction. The same whole cut into more pieces has smaller pieces: 1/10 is less than 1/5.", "A cake cut into 10 equal pieces with 1 eaten: **1/10** is eaten. 3 boys and 2 girls share a cake: 5 children, so each gets 1/5."),
  am: I("Fractions in area models", "A fraction tells how many equal parts are counted. 3/5 is 3 parts of 1/5: 1/5 + 1/5 + 1/5. The bottom number counts all the equal parts of the whole, the top number the parts shaded. The parts not shaded are the rest. On grid paper, count parts, not squares; a part of 1/5 of 20 squares has 4 squares.", "A rectangle of 10 equal parts with 7 shaded: **7/10 shaded**, 3/10 not shaded. 2/5 of 20 squares is 2 parts of 4 squares: 8 squares."),
  sa: I("Showing fractions in area models", "To show a fraction, cut the whole into as many equal parts as the bottom number and shade as many as the top number. In squares: find the squares in 1 part (all the squares ÷ the bottom number), then take as many parts as the top number. The parts left are white.", "To show 3/5 of a rectangle of 20 squares: 1/5 is 4 squares, so shade **12 squares**; 8 stay white. A shape of 5 parts that are not equal does not show fifths."),
  mf: I("Matching fractions and models", "Match a model to a fraction in two steps: count all the equal parts (the bottom number), then the shaded parts (the top number). The white part is the rest. Parts of different shapes can still be equal in area. Shaded parts of two colors together are their sum, and the bottom number stays the same.", "A circle cut into 10 equal parts with 3 red and 4 blue: 7 of 10 parts are shaded, **7/10**, and 3/10 are white."),
  fb: I("Fraction bars", "A fraction bar is 1 whole cut into equal parts. Each part is a unit fraction: in a bar of 5 parts, each is 1/5. 3 shaded parts are 1/5 + 1/5 + 1/5 = 3/5. The bottom number counts all the parts, shaded and white. Two bars of the same length: the one with fewer parts has bigger parts.", "A bar of 10 parts with 3 shaded: **3/10** shaded, 7/10 white; 7 more parts of 1/10 would fill it. 2/5 is more than 2/10 of the same bar."),
  sb: I("Showing fractions with bars", "To show a fraction on a bar, cut it into as many equal parts as the bottom number and shade from the left as many as the top number. The rest of the bar is the white part. Shading more parts adds to the top number. Cutting every part in half doubles the number of parts.", "To show 4/5, a bar of 5 parts gets **4 parts shaded**. Then 1/5 white is the rest. A bar in fifths with each part cut in half has 10 parts."),
  fw: I("Fractions of a whole in stories", "The whole is everything that is cut, and the bottom number counts its equal parts. To find the whole from a part, find one unit part first, then take as many as the bottom number. A piece that is 1/5 of a tray means the tray is 5 such pieces.", "A piece of 6 squares is 1/5 of a tray: the tray has **30 squares**. A piece of 12 squares that is 2/5: 1/5 is 6 squares, so the whole is 30. A cake of 10 pieces, 3 eaten: 3/10."),
  nl: I("Fractions on a number line", "On a number line, cut 0 to 1 into equal spaces. The bottom number counts the spaces; the top number counts the spaces from 0 to the point. Count spaces, not ticks: 5 spaces have 6 ticks. Count from 0. Each whole has the same number of spaces.", "0 to 1 cut into 10 equal spaces: a point 7 spaces from 0 is at **7/10**. A point 2 spaces from 0 on a line cut into fifths is at 2/5."),
  gl: I("Graphing fractions less than 1", "To graph a fraction less than 1, cut 0 to 1 into as many equal spaces as the bottom number. Start at 0 and make as many hops as the top number; mark the point there. The hops left to reach 1 are the bottom number minus the top number.", "To graph 3/5: 5 equal spaces from 0 to 1, then 3 hops from 0. From 3/5, **2 more hops** reach 1. On a line from 0 to 2, 3/5 is before 1."),
  gu: I("Unit fractions on a number line", "A unit fraction is the first space after 0: 1/5 is 1 of 5 equal spaces from 0 to 1. More spaces make each space shorter, so 1/10 is closer to 0 than 1/5. Count the spaces, not the ticks.", "A line from 0 to 1 cut into 10 spaces: the first tick after 0 is **1/10**. 1/5 is farther from 0 than 1/10."),
  fl: I("Fractions of a number line", "A stretch of a number line is a fraction of the way from 0 to 1: count its equal spaces and the spaces of the whole. A stretch that does not start at 0: take its start from its end. The rest of the way is the whole minus the stretch.", "A line from 0 to 1 in 10 spaces, colored from 0 to 7/10: that is 7/10 of the way, and 3/10 is left. From 2/10 to 9/10 is **7/10** long."),
  gg: I("Fractions greater than 1", "A number line can go past 1. Each whole is cut into the same number of equal spaces. Count every space from 0: past 1, the top number is bigger than the bottom number. A whole number can be named as a fraction too: 1 is 5/5, 2 is 10/5.", "On a line cut into fifths, the point 2 spaces past 1 is 5 + 2 = 7 spaces from 0: **7/5**. 3 is 15/5."),
  rh: I("Measuring to the nearest half inch", "An inch ruler has a mark halfway between the whole numbers: the half inch. Put the end of the thing at 0, or take its start from its end. Find the mark nearest its other end: a whole number or a half past it. Read the whole number before it, then the half.", "A ribbon from 0 that ends just before the half mark past 7 is **7 1/2 inches** long. A crayon from 1 to 8 1/2 is 7 1/2 inches."),
  lh: I("Line plots with halves", "A line plot shows lengths on a number line marked in halves: 1, 1 1/2, 2, 2 1/2… Put one X over the length of each thing measured. Count the X's over a mark to read how many have that length. The difference between the longest and the shortest is counted in half-inch marks.", "Lengths 7, 7 1/2, 7 1/2 and 9 inches: two X's over 7 1/2. From 7 to 9 is 4 half marks: **2 inches**."),
  // Metric (owner, 11 Dec 2026): to the nearest half centimeter, lengths of 2 to 10 cm; also for the fourth-inch chapters
  rhM: I("Measuring to the nearest half centimeter", "A centimeter ruler has a mark halfway between the whole numbers: the half centimeter. Put the end of the thing at 0, or take its start from its end. Find the mark nearest its other end: a whole number or a half past it. Read the whole number before it, then the half.", "A ribbon from 0 that ends just before the half mark past 12 is **12 1/2 centimeters** long. A ribbon from 1 to 12 1/2 is 11 1/2 centimeters."),
  lhM: I("Line plots with halves", "A line plot shows lengths on a number line marked in halves: 1, 1 1/2, 2, 2 1/2… Put one X over the length of each thing measured. Count the X's over a mark to read how many have that length. The difference between the longest and the shortest is counted in half-centimeter marks.", "Lengths 11, 11 1/2, 11 1/2 and 13 centimeters: two X's over 11 1/2. From 11 to 13 is **4 half marks**: 2 centimeters."),
  rq: I("Measuring to the nearest fourth inch", "An inch ruler can also have marks for fourths: 1/4, 1/2 (the same as 2/4) and 3/4 past each whole number. Find the mark nearest the end of the thing. Read the whole number before it, then how many fourths past it. If the thing does not start at 0, take its start from its end.", "A ribbon from 0 that ends near the third small mark past 7 is **7 3/4 inches** long. From 1 to 8 1/4 is 7 1/4 inches."),
  lq: MPI("inch", "inches"), lm: MPI("meter", "meters"),
  rm: I("Measuring to the nearest fourth meter", "A tape in meters can have marks for fourths of a meter: 1/4, 1/2 (the same as 2/4) and 3/4 past each whole number. Find the mark nearest the end of the thing. Read the whole number before it, then the fourths past it. If the thing does not start at 0, count the marks from its start to its end. To find what is missing, count the marks from the end on. To take a piece off, count the marks back.", "A hose ends near the third small mark past 7: it is **7 3/4 meters** long. To make it 9 meters, 5 marks of 1/4 meter are missing: 1 1/4 meters."),
  wp: I("Fraction word problems", "The whole is cut into equal pieces: the bottom number counts them. The pieces eaten, used or colored are the top number. What is left is the rest. Pieces of two people together: add the top numbers, the bottom number stays.", "A cake cut into 10 equal pieces: 3 eaten by one child and 4 by another is **7/10**, so 3/10 is left."),
  wu: I("Unit fraction word problems", "When a whole is shared equally, each share is a unit fraction: 1 over the number of people sharing. Count yourself too. The more people share, the smaller each share. If 1/5 of a whole is known, the whole is 5 times as much.", "A cake shared by Lin and 9 friends: 10 people, so each gets **1/10**. If 1/5 of a field is 7 rows, the field is 35 rows."),
};

export const CHAPTERS: GkChapter[] = [
  C("12.1.1", T12I.eq, T12.eq), C("12.1.2", T12I.mk, T12.mk), C("12.1.3", T12I.um, T12.um), C("12.1.4", T12I.us, T12.us),
  C("12.2.1", T12I.am, T12.am), C("12.2.2", T12I.sa, T12.sa), C("12.2.3", T12I.mf, T12.mf), C("12.2.4", T12I.fb, T12.fb), C("12.2.5", T12I.sb, T12.sb),
  C("12.3.1", T12I.fw, T12.fw),
  C("12.4.1", T12I.nl, T12.nl), C("12.4.2", T12I.gl, T12.gl), C("12.4.3", T12I.gu, T12.gu), both(C("12.4.4", T12I.fl, T12.fl), "us"),
  C("12.5.1", T12I.gg, T12.gg),
  both(C("12.6.1", T12I.rh, T12.rh), "us", T12I.rhM), both(C("12.6.2", T12I.lh, T12.lh), "us", T12I.lhM),
  quarter("12.7.1", T12I.rm, T12.rm, T12I.rq, T12.rq), quarter("12.7.2", T12I.lm, T12.lq, T12I.lq, T12.lq),
  C("12.8.1", T12I.wp, T12.wp), C("12.8.2", T12I.wu, T12.wu),
];
