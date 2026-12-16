// Math mode M9, Grade 3 Topic 7
// ==== Topic 7: Represent and Interpret Data. Grade 1 Topic 6 reads tally charts and picture graphs of three kinds (one
// picture each, to 20); Grade 2 Topic 15 reads and makes bar graphs counted by 1 or 2 and picture graphs whose key is 1,
// to 50 votes. Topic 7 brings scaled graphs (Common Core 3.MD.B.3, 3.NBT.A.2, 3.OA.D.8): picture graphs whose picture
// stands for 2, 4, 5 or 10 (half pictures for half of it), bar graphs whose scale counts by 2, 5, 10, 20, 50 or 100 with
// bars that end halfway between two lines, tally charts with words past 30, and numbers to 900. Reading a row or a bar,
// how many more or fewer, two kinds together, all of them, which bar is a given amount more, the hidden key; making a
// graph from a table or a list: how many pictures a row needs, the key that gives whole pictures, which graph shows the
// list, which row or bar is wrong, a missing row or bar from the total, where a bar ends, the top of the scale; one- and
// two-step problems (a goal, two bars together against a third, more added to a bar). Common mistakes are the wrong
// answers: counting pictures or lines instead of reading the key or the scale, a half picture as a whole one, the line
// below or above a bar's end, the groups of 5 instead of the marks, one step only, both together for the difference.
// Grade 3's own story sentences (fruit sold, birds counted, library books, festival lanterns, tickets, zoo visitors,
// fruit picked, village lanterns: never Grade 2's votes); the introductions use keys and scales the questions never
// use (each picture 20 or 3, scales of 50 and 250 past the questions' numbers) and no sum or difference with + or −. New pictures: `pgraph`, `tally3`
// (src/render/art-count.ts, src/render/art-g3.ts) and `sbars` (src/render/art-g3.ts). ====
import type { CountPic } from "../../render/art-count";
import { ex, type GkChapter, int, NAMES, type Opt, pick, pickOne, type Rnd, shuffled, six } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import { textQ } from "../g1";
import { C, nq as nq0, re, X } from "./shared";

type Gen = (rnd: Rnd, level: Level) => Question;
const Q6 = (...f: Gen[]) => (rnd: Rnd): Question[] => six((i, level) => f[i](rnd, level));
const L3 = <T>(lv: Level, e: T, m: T, h: T) => (lv === "easy" ? e : lv === "medium" ? m : h);
const sum = (l: number[]) => l.reduce((a, b) => a + b, 0);
type Ok = (v: number[]) => boolean;
// Grade 3 adds and subtracts within 1000 (3.NBT.A.2): what a question puts together stays within 1000
const ALL9: Ok = (v) => sum(v) <= 900;
const TWO: Ok = (v) => { const s = [...v].sort((a, b) => a - b); return s[0] + s[1] <= 900; };
const THREE: Ok = (v) => { const s = [...v].sort((a, b) => a - b); return s[0] + s[1] + s[2] <= 1000 && s[0] + s[1] <= 800; };
/** A number question with mistakes that are whole numbers only (a picture count can be a half). */
const nq = (level: Level, question: string, n: number, cands: [number, string][], right: string, extra: Partial<Question> = {}) =>
  nq0(level, question, n, cands.filter(([x]) => Number.isInteger(x) && x >= 0), right, extra, 5000);

// ---- the stories (Grade 3's own) ----
type Ctx = { about: string; labels: string[]; n: (l: string) => string; verb: string; at?: (l: string) => string; total: (k: number) => string; head: [string, string] };
const lc = (l: string) => l.toLowerCase();
const SMALL = (nm: string): Ctx[] => [
  { about: "the fruit a shop sold in a week", labels: ["Apples", "Pears", "Plums", "Lemons"], n: lc, verb: "were sold", total: (k) => `The shop sold ${k} pieces of fruit in all.`, head: ["Fruit", "Sold"] },
  { about: `the birds ${nm} counted at the lake`, labels: ["Ducks", "Geese", "Swans", "Crows"], n: lc, verb: `did ${nm} count`, total: (k) => `${nm} counted ${k} birds in all.`, head: ["Birds", "Counted"] },
  { about: "the books in the school library", labels: ["Stories", "Comics", "Poems", "Atlases"], n: lc, verb: "are in the library", total: (k) => `The library has ${k} books in all.`, head: ["Books", "Number"] },
  { about: "the lanterns made for the festival", labels: ["Red", "Yellow", "Green", "Blue"], n: (l) => `${lc(l)} lanterns`, verb: "were made", total: (k) => `${k} lanterns were made in all.`, head: ["Lanterns", "Made"] },
];
const BIG: Ctx[] = [
  { about: "the tickets sold for the lantern show each day", labels: ["Friday", "Saturday", "Sunday", "Monday"], n: () => "tickets", verb: "were sold", at: (l) => ` on ${l}`, total: (k) => `${k} tickets were sold in all.`, head: ["Day", "Tickets"] },
  { about: "the people who visited the zoo each day", labels: ["Monday", "Tuesday", "Thursday", "Friday"], n: () => "people", verb: "visited", at: (l) => ` on ${l}`, total: (k) => `${k} people visited in all.`, head: ["Day", "People"] },
  { about: "the fruit picked at a farm in a month", labels: ["Apples", "Pears", "Plums", "Peaches"], n: lc, verb: "were picked", total: (k) => `The farm picked ${k} pieces of fruit in all.`, head: ["Fruit", "Picked"] },
  { about: "the lanterns each village made", labels: ["Hilltop", "Riverside", "Bamboo", "Lakeside"], n: () => "lanterns", verb: "were made", at: (l) => ` in ${l}`, total: (k) => `${k} lanterns were made in all.`, head: ["Village", "Lanterns"] },
];
const one = (c: Ctx, l: string) => (c.at ? `${c.n(l)} ${c.verb}${c.at(l)}` : `${c.n(l)} ${c.verb}`);
const cmp = (c: Ctx, a: string, b: string) => (c.at ? `${c.n(a)} ${c.verb}${c.at(a)} than${c.at(b)}` : `${c.n(a)} than ${c.n(b)} ${c.verb}`);
const both = (c: Ctx, a: string, b: string) => (c.at ? `${c.n(a)} ${c.verb}${c.at(a)} and${c.at(b)}` : `${c.n(a)} and ${c.n(b)} ${c.verb}`);

/** Data: k kinds of a story (in the story's order), different values from `vals`. */
type D = { c: Ctx; labels: string[]; vals: number[] };
function data(rnd: Rnd, big: boolean, k: number, val: () => number, ok: (v: number[]) => boolean = () => true): D {
  const c = pick(rnd, big ? BIG : SMALL(pick(rnd, NAMES))), idx = shuffled(rnd, [0, 1, 2, 3]).slice(0, k).sort();
  const vals = re(() => { const v = idx.map(val); return new Set(v).size === k && ok(v) ? v : undefined; });
  return { c, labels: idx.map((i) => c.labels[i]), vals };
}
const list = (d: D, vals = d.vals) => d.labels.map((l, i) => `${l} ${vals[i]}`).join(", ");
const tab = (d: D): CountPic => ({ kind: "table", head: d.c.head, rows: d.labels.map((l, i) => [l, d.vals[i]] as [string, number]) });
/** Two different rows, the first one greater. */
const twoRows = (rnd: Rnd, d: D) => { const [a, b] = shuffled(rnd, d.vals.map((_, i) => i)).slice(0, 2); return d.vals[a] > d.vals[b] ? [a, b] : [b, a]; };

// ---- reading a graph: one source for picture graphs, bar graphs and tally charts ----
type Src = D & { pic: CountPic; g: string; row: string; read: (i: number) => string; slips: (i: number) => [number, string][]; count?: (i: number) => number; countWord?: string };
const lead = (S: Src) => `The ${S.g} shows ${S.c.about}.`;
const pw = (p: number) => (Number.isInteger(p) ? `${p} picture${p === 1 ? "" : "s"}` : `${Math.floor(p)} and a half pictures`);
/** A scaled picture graph: each picture `key`, half pictures when `half`. */
function pgSrc(rnd: Rnd, level: Level, big = false): Src & { key: number } {
  const key = pick(rnd, L3(level, [2, 5], [4, 10], [5, 10, 4])), half = key % 2 === 0 && level !== "easy", k = level === "easy" ? 3 : 4;
  const d = data(rnd, big, k, () => (half ? int(rnd, 2, 13) * (key / 2) : int(rnd, 1, 7) * key), (v) => !half || v.some((x) => (x / key) % 1 !== 0));
  const read = (i: number) => {
    const v = d.vals[i], p = v / key, w = Math.floor(p);
    return Number.isInteger(p) ? `The ${d.labels[i]} row has ${pw(p)}, each ${key}: ${p} ${X} ${key} = ${v}.` : `The ${d.labels[i]} row has ${pw(p)}: ${w} ${X} ${key} = ${w * key}, and half a picture is ${key / 2} more: ${v}.`;
  };
  const slips = (i: number): [number, string][] => {
    const v = d.vals[i], p = v / key, w = Math.floor(p);
    return Number.isInteger(p) ? [[p, `${p} is the number of pictures; each picture stands for ${key}. ${read(i)}`], [v + key, `That counts one picture too many. ${read(i)}`]]
      : [[(w + 1) * key, `The half picture stands for ${key / 2}, not ${key}. ${read(i)}`], [w * key, `Do not forget the half picture. ${read(i)}`]];
  };
  return { ...d, key, pic: { kind: "pgraph", rows: d.labels.map((l, i) => [l, d.vals[i]] as [string, number]), key, t: "star" }, g: "picture graph", row: "row", read, slips, count: (i) => d.vals[i] / key, countWord: "pictures" };
}
/** A bar graph counted by `by`, bars ending on a line or halfway between two. */
function barSrc(d: D, by: number, across0 = false): Src & { by: number } {
  // standing bars only for short scales (5 lines at most): a tall graph shrinks on a phone held sideways
  const max = Math.ceil((Math.max(...d.vals) + 1) / by) * by, across = across0 || max / by > 5;
  const read = (i: number) => { const v = d.vals[i]; return v % by ? `The ${d.labels[i]} bar ends halfway between ${v - by / 2} and ${v + by / 2}: ${v}.` : `The ${d.labels[i]} bar ends at the line for ${v}.`; };
  const slips = (i: number): [number, string][] => {
    const v = d.vals[i];
    return v % by ? [[v - by / 2, `The bar goes past the line for ${v - by / 2}. ${read(i)}`], [v + by / 2, `The bar does not reach the line for ${v + by / 2}. ${read(i)}`]]
      : [[v / by, `${v / by} is the number of lines up; each line is ${by} more. ${read(i)}`], [v + by, `Read the line where the bar ends. ${read(i)}`]];
  };
  return { ...d, by, pic: { kind: "sbars", labels: d.labels, vals: d.vals, max, by, ...(across ? { across } : {}) }, g: "bar graph", row: "bar", read, slips, count: (i) => d.vals[i] / by, countWord: "lines" };
}
/** A scale and its values: [counts by, a value, whether a bar can end halfway between two lines]. */
type Scale = [number, () => number, boolean];
const barScale = (rnd: Rnd, level: Level, big: boolean): Scale => big
  ? pick(rnd, L3<Scale[]>(level, [[100, () => int(rnd, 1, 8) * 100, false]], [[50, () => int(rnd, 2, 17) * 50, false], [100, () => int(rnd, 2, 17) * 50, true]], [[50, () => int(rnd, 4, 35) * 25, true], [100, () => int(rnd, 3, 17) * 50, true]]))
  : pick(rnd, L3<Scale[]>(level, [[2, () => int(rnd, 3, 19), true], [5, () => int(rnd, 2, 10) * 5, false]], [[5, () => int(rnd, 3, 12) * 5, false], [10, () => int(rnd, 3, 19) * 5, true]], [[10, () => int(rnd, 4, 19) * 5, true], [20, () => int(rnd, 3, 19) * 10, true]]));
function bSrc(rnd: Rnd, level: Level, big = false, across?: boolean, ok: Ok = () => true): Src & { by: number } {
  const [by, val, half] = barScale(rnd, level, big), k = level === "easy" ? 3 : 4;
  const d = data(rnd, big, k, val, (v) => (!half || v.some((x) => x % by !== 0)) && ok(v));
  return barSrc(d, by, across ?? (level !== "easy" && pick(rnd, [false, true])));
}
/** A tally chart with words, the numbers past 30 at the hard level. */
function tSrc(rnd: Rnd, level: Level, force?: (v: number) => boolean): Src {
  const [lo, hi] = L3(level, [8, 24], [12, 34], [16, 44]), k = level === "easy" ? 3 : 4;
  const d = data(rnd, false, k, () => int(rnd, lo, hi), (v) => (!force || v.some(force)) && v.some((x) => x % 5 !== 0));
  const read = (i: number) => { const v = d.vals[i], g = Math.floor(v / 5), r = v % 5; return r ? `The ${d.labels[i]} row has ${g} group${g === 1 ? "" : "s"} of 5 and ${r} more mark${r === 1 ? "" : "s"}: ${v}.` : `The ${d.labels[i]} row has ${g} groups of 5: ${v}.`; };
  const slips = (i: number): [number, string][] => {
    const v = d.vals[i], g = Math.floor(v / 5), r = v % 5;
    return [[g, `${g} is the number of groups of 5, not the marks. ${read(i)}`], ...(r ? [[g * 5, `Count the ${r} single mark${r === 1 ? "" : "s"} too. ${read(i)}`]] as [number, string][] : []), [g * 4 + r, `Each group has 5 marks, with the one across. ${read(i)}`]];
  };
  return { ...d, pic: { kind: "tally3", rows: d.labels.map((l, i) => [l, d.vals[i]] as [string, number]) }, g: "tally chart", row: "row", read, slips };
}

type Mk = (rnd: Rnd, level: Level, ok?: Ok) => Src;
function qRead(mk: Mk) {
  return (rnd: Rnd, level: Level): Question => {
    const S = mk(rnd, level), i = int(rnd, 0, S.vals.length - 1), v = S.vals[i];
    const others = S.vals.map((x, j): [number, string] => [x, `${x} is the ${S.labels[j]} ${S.row}. ${S.read(i)}`]).filter((_, j) => j !== i);
    return nq(level, `${lead(S)} How many ${one(S.c, S.labels[i])}?`, v, [...S.slips(i), ...others], `${v}. ${S.read(i)}`, { pic: S.pic });
  };
}
function qMore(mk: Mk, fewer = false) {
  return (rnd: Rnd, level: Level): Question => {
    const S = mk(rnd, level), [a, b] = twoRows(rnd, S), va = S.vals[a], vb = S.vals[b], d = va - vb, why = `${S.read(a)} ${S.read(b)} ${va} ${"−"} ${vb} = ${d}.`;
    const ca = S.count?.(a), cb = S.count?.(b);
    const c: [number, string][] = [...(ca !== undefined && cb !== undefined && ca - cb !== d ? [[ca - cb, `That is the difference in ${S.countWord}; read the ${S.g === "bar graph" ? "scale" : "key"} first. ${why}`]] as [number, string][] : []),
      [fewer ? vb : va, `That is the ${S.labels[fewer ? b : a]} ${S.row} alone. ${why}`], [va + vb, `Both together is not the difference. ${why}`]];
    const q = fewer ? `How many fewer ${cmp(S.c, S.labels[b], S.labels[a])}?` : `How many more ${cmp(S.c, S.labels[a], S.labels[b])}?`;
    return nq(level, `${lead(S)} ${q}`, d, c, `${d}. ${why}`, { pic: S.pic });
  };
}
function qBoth(mk: Mk) {
  return (rnd: Rnd, level: Level): Question => {
    const S = mk(rnd, level, TWO), [a, b] = re(() => { const [x, y] = twoRows(rnd, S); return S.vals[x] + S.vals[y] <= 1000 ? [x, y] : undefined; }), va = S.vals[a], vb = S.vals[b], n = va + vb, why = `${S.read(a)} ${S.read(b)} ${va} + ${vb} = ${n}.`;
    const ca = S.count?.(a), cb = S.count?.(b);
    const c: [number, string][] = [...(ca !== undefined && cb !== undefined && ca + cb !== n ? [[ca + cb, `That counts ${S.countWord}; read the ${S.g === "bar graph" ? "scale" : "key"} first. ${why}`]] as [number, string][] : []),
      [va - vb, `That is the difference; put both together. ${why}`], [va, `That is the ${S.labels[a]} ${S.row} alone. ${why}`]];
    return nq(level, `${lead(S)} How many ${both(S.c, S.labels[a], S.labels[b])}?`, n, c, `${n}. ${why}`, { pic: S.pic });
  };
}
function qAll(mk: Mk) {
  return (rnd: Rnd, level: Level): Question => {
    const S = mk(rnd, level, ALL9), n = sum(S.vals), lo = S.vals.indexOf(Math.min(...S.vals)), why = `Put every ${S.row} together: ${S.vals.join(" + ")} = ${n}.`;
    const cs = S.count ? sum(S.vals.map((_, i) => S.count!(i))) : undefined;
    const c: [number, string][] = [...(cs !== undefined && cs !== n ? [[cs, `That counts ${S.countWord}; read the ${S.g === "bar graph" ? "scale" : "key"} first. ${why}`]] as [number, string][] : []),
      [n - S.vals[lo], `The ${S.labels[lo]} ${S.row} is left out. ${why}`], [n + S.vals[lo], `The ${S.labels[lo]} ${S.row} is counted twice. ${why}`]];
    return nq(level, `${lead(S)} How many in all does the ${S.g} show?`, n, c, `${n}. ${why}`, { pic: S.pic });
  };
}
/** "Which bar shows 15 more than the Pears bar?" */
function qWhich(mk: Mk, less = false) {
  return (rnd: Rnd, level: Level): Question => {
    const S = mk(rnd, level), [a, b] = re(() => { const [x, y] = twoRows(rnd, S); return S.vals.filter((v) => v - S.vals[y] === S.vals[x] - S.vals[y]).length === 1 ? [x, y] : undefined; });
    const d = S.vals[a] - S.vals[b], [r, base] = less ? [b, a] : [a, b], R = S.labels[r], why = `The ${S.labels[base]} ${S.row} is ${S.vals[base]}, and ${S.vals[base]} ${less ? "−" : "+"} ${d} = ${S.vals[r]}: the ${R} ${S.row}.`;
    const c = S.labels.map((l, j): [string, string] => [l, j === base ? `That is the ${S.row} you start from. ${why}` : `The ${l} ${S.row} is ${S.vals[j]}, ${S.vals[j] > S.vals[base] ? `${S.vals[j] - S.vals[base]} more than` : S.vals[j] < S.vals[base] ? `${S.vals[base] - S.vals[j]} less than` : "the same as"} the ${S.labels[base]} ${S.row}. ${why}`]).filter((_, j) => j !== r);
    return textQ(level, `${lead(S)} Which ${S.row} shows ${d} ${less ? "less" : "more"} than the ${S.labels[base]} ${S.row}?`, R, shuffled(rnd, c), `${R}. ${why}`, { pic: S.pic });
  };
}

// ---- 7-1: scaled picture graphs ----
const PG: Mk = (rnd, level) => pgSrc(rnd, level);
function pgKey(rnd: Rnd, level: Level): Question {
  const S = re(() => { const s = pgSrc(rnd, level); return s.vals.some((v) => Number.isInteger(v / s.key) && v / s.key >= 2) ? s : undefined; });
  const i = pick(rnd, S.vals.map((_, j) => j).filter((j) => Number.isInteger(S.vals[j] / S.key) && S.vals[j] / S.key >= 2)), v = S.vals[i], p = v / S.key;
  const why = `The ${S.labels[i]} row has ${pw(p)} for ${v}: ${v} ÷ ${p} = ${S.key}.`;
  return nq(level, `The picture graph shows ${S.c.about}. Its key is hidden. The ${S.labels[i]} row stands for ${v}. What number does each picture stand for?`, S.key, [[p, `${p} is the number of pictures. ${why}`], [v - p, `Taking the pictures away does not share ${v} among them. ${why}`], [2 * S.key, `Then the row would stand for ${2 * v}. ${why}`], [v, `${v} is the whole row. ${why}`]], `${S.key}. ${why}`, { pic: { ...(S.pic as Extract<CountPic, { kind: "pgraph" }>), keyHide: true } });
}

// ---- 7-2: making picture graphs ----
/** "Each picture stands for 5. How many pictures go in the Plums row?" (from a table) */
function cpPics(rnd: Rnd, level: Level): Question {
  const key = pick(rnd, L3(level, [2, 5], [5, 10], [4, 10])), d = data(rnd, false, 4, () => int(rnd, 2, 9) * key), i = int(rnd, 0, 3), v = d.vals[i], p = v / key;
  const why = `${v} ÷ ${key} = ${p}: ${p} pictures of ${key} each make ${v}.`;
  return nq(level, `The table shows ${d.c.about}. In a picture graph, each picture stands for ${key}. How many pictures go in the ${d.labels[i]} row?`, p, [[v, `${v} is the number in the table; each picture stands for ${key}. ${why}`], [v - key, `Taking ${key} away once does not share ${v} into pictures. ${why}`], [p * 2, `${p * 2} pictures would stand for ${2 * v}. ${why}`]], `${p}. ${why}`, { pic: tab(d) });
}
/** The same with a half picture (text answers). */
function cpHalf(rnd: Rnd, level: Level): Question {
  const key = pick(rnd, [4, 10]), d = data(rnd, false, 4, () => int(rnd, 2, 15) * (key / 2), (v) => v.some((x) => (x / key) % 1 !== 0)), i = re(() => { const j = int(rnd, 0, 3); return (d.vals[j] / key) % 1 ? j : undefined; }), v = d.vals[i], w = Math.floor(v / key);
  const R = pw(v / key), why = `${w} pictures make ${w * key}, and ${v - w * key} more is half of ${key}: half a picture.`;
  return textQ(level, `The table shows ${d.c.about}. In a picture graph, each picture stands for ${key}. How many pictures go in the ${d.labels[i]} row?`, R, [[pw(w), `${w} pictures make only ${w * key}. ${why}`], [pw(w + 1), `${w + 1} pictures make ${(w + 1) * key}, more than ${v}. ${why}`], [pw(w + 1.5), `That makes ${(w + 1.5) * key}. ${why}`]], `${R}. ${why}`, { pic: tab(d) });
}
const pgOf = (d: D, vals: number[], key: number, ask?: number): CountPic => ({ kind: "pgraph", rows: d.labels.map((l, i) => [l, vals[i]] as [string, number]), key, t: "star", ...(ask === undefined ? {} : { ask }) });
/** One value changed: off by a picture, a half picture, or two rows swapped. */
function offs(rnd: Rnd, vals: number[], step: number, half: boolean): [number[], number][] {
  const c: [number[], number][] = [];
  vals.forEach((_, i) => { for (const k of half ? [step, -step, step / 2, -step / 2] : [step, -step]) c.push([vals.map((x, j) => (j === i ? x + k : x)), i]); });
  return shuffled(rnd, c).filter(([v]) => v.every((x) => x > 0));
}
/** "Which picture graph shows the list?" (picture answers, 3 rows) */
function cpWhich(rnd: Rnd, level: Level): Question {
  const key = pick(rnd, L3(level, [2, 5], [4, 10], [4, 10])), half = level !== "easy", d = data(rnd, false, 3, () => int(rnd, 2, half ? 13 : 6) * (half ? key / 2 : key));
  const check = `Each picture stands for ${key}: ${d.labels.map((l, i) => `${l} ${d.vals[i]} is ${pw(d.vals[i] / key)}`).join(", ")}.`;
  const opts: Opt[] = [{ label: list(d), pic: pgOf(d, d.vals, key), ok: true, why: `Every row matches the list. ${check}` }];
  const swap = shuffled(rnd, [[0, 1], [0, 2], [1, 2]]).map(([i, j]): [number[], number] => [d.vals.map((x, r) => (r === i ? d.vals[j] : r === j ? d.vals[i] : x)), i]);
  for (const [v, i] of [...swap.slice(0, 1), ...offs(rnd, d.vals, key, half)]) {
    if (opts.length === 4) break;
    const lab = list(d, v);
    if (opts.some((o) => o.label === lab)) continue;
    opts.push({ label: lab, pic: pgOf(d, v, key), ok: false, why: `In this graph the ${d.labels[i]} row has ${pw(v[i] / key)}: that stands for ${v[i]}, not ${d.vals[i]}. ${check}` });
  }
  return pickOne(rnd, level, `The list shows ${d.c.about}: ${list(d)}. Each picture stands for ${key}. Which picture graph shows the list?`, opts);
}
/** "Which row of the picture graph is wrong?" */
function cpWrong(rnd: Rnd, level: Level): Question {
  const key = pick(rnd, [4, 10, 2]), d = data(rnd, false, 4, () => int(rnd, 2, 13) * (key / 2)), [v, i] = offs(rnd, d.vals, key, true)[0], R = d.labels[i];
  const why = `The ${R} row has ${pw(v[i] / key)}: that is ${v[i]}, but the list says ${d.vals[i]}.`;
  return textQ(level, `The list shows ${d.c.about}: ${list(d)}. Each picture stands for ${key}. Which row of the picture graph is wrong?`, R, shuffled(rnd, d.labels.filter((_, j) => j !== i).map((l): [string, string] => { const j = d.labels.indexOf(l); return [l, `The ${l} row has ${pw(d.vals[j] / key)}: ${d.vals[j]}, as the list says. ${why}`]; })), `${R}. ${why}`, { pic: pgOf(d, v, key) });
}
/** "Which key gives every row whole pictures?" */
const KEYS = [3, 4, 5, 10];
function cpKey(rnd: Rnd, level: Level): Question {
  const K = pick(rnd, [3, 4, 5]), d = data(rnd, false, 4, () => int(rnd, 2, 9) * K, (v) => KEYS.filter((k) => v.every((x) => x % k === 0)).length === 1);
  const say = (k: number) => `Each picture = ${k}`, why = `Every number of the table can be shared into pictures of ${K}: ${d.vals.map((v) => `${v} ÷ ${K} = ${v / K}`).join(", ")}.`;
  const c = KEYS.filter((k) => k !== K).map((k): [string, string] => { const bad = d.vals.find((v) => v % k)!; return [say(k), `${bad} cannot be made with whole pictures of ${k}. ${why}`]; });
  return textQ(level, `The table shows ${d.c.about}. Which key makes every row of a picture graph whole pictures, with no half pictures?`, say(K), c, `${say(K)}. ${why}`, { pic: tab(d) });
}
/** A row is missing; the total is given. */
function cpMiss(rnd: Rnd, level: Level): Question {
  const key = pick(rnd, [2, 5, 10, 4]), d = data(rnd, false, 4, () => int(rnd, 1, 8) * key), i = int(rnd, 0, 3), T = sum(d.vals), rest = T - d.vals[i], p = d.vals[i] / key;
  const why = `The other rows stand for ${d.vals.filter((_, j) => j !== i).join(" + ")} = ${rest}. ${T} ${"−"} ${rest} = ${d.vals[i]}, and ${d.vals[i]} ÷ ${key} = ${p}.`;
  return nq(level, `The picture graph shows ${d.c.about}. ${d.c.total(T)} How many pictures go in the ${d.labels[i]} row?`, p, [[d.vals[i], `${d.vals[i]} is the number; each picture stands for ${key}. ${why}`], [T / key, `That is the pictures for everything. ${why}`], [rest / key, `That is the pictures of the other rows. ${why}`]].filter(([x]) => Number.isInteger(x as number)) as [number, string][], `${p}. ${why}`, { pic: pgOf(d, d.vals, key, i) });
}

// ---- 7-2: tally charts ----
const TL: Mk = (rnd, level) => tSrc(rnd, level);
/** "Each picture stands for 5. How many pictures does the Plums row need?" (tally to picture graph) */
function tPics(rnd: Rnd, level: Level): Question {
  const key = pick(rnd, [2, 5]), S = tSrc(rnd, level, (v) => v % key === 0), i = pick(rnd, S.vals.map((_, j) => j).filter((j) => S.vals[j] % key === 0)), v = S.vals[i], p = v / key;
  const why = `${S.read(i)} ${v} ÷ ${key} = ${p} pictures.`;
  return nq(level, `${lead(S)} In a picture graph of it, each picture stands for ${key}. How many pictures go in the ${S.labels[i]} row?`, p, [[v, `${v} is the number of marks; each picture stands for ${key}. ${why}`], ...(key === 2 ? [[Math.floor(v / 5), `That is the groups of 5 marks; each picture is 2. ${why}`]] as [number, string][] : []), [v - key, `Taking ${key} away once does not make pictures. ${why}`]], `${p}. ${why}`, { pic: S.pic });
}
/** "How many more marks does the Swans row need to match the Ducks and Geese rows together?" */
function tNeed(rnd: Rnd, level: Level): Question {
  const S = re(() => { const s = tSrc(rnd, level); const [a, b, c] = s.vals; return b + c > a ? s : undefined; }), [a, b, c] = [0, 1, 2], n = S.vals[b] + S.vals[c] - S.vals[a];
  const why = `${S.labels[b]} and ${S.labels[c]} together: ${S.vals[b]} + ${S.vals[c]} = ${S.vals[b] + S.vals[c]}. ${S.labels[a]} has ${S.vals[a]}: ${S.vals[b] + S.vals[c]} ${"−"} ${S.vals[a]} = ${n}.`;
  return nq(level, `${lead(S)} How many more tally marks does the ${S.labels[a]} row need to have as many as the ${S.labels[b]} and ${S.labels[c]} rows together?`, n, [[S.vals[b] + S.vals[c], `That is the two rows together; take the ${S.labels[a]} row away. ${why}`], [Math.abs(S.vals[b] - S.vals[a]), `That compares only one row. ${why}`], [Math.abs(S.vals[c] - S.vals[a]), `That compares only one row. ${why}`]], `${n}. ${why}`, { pic: S.pic });
}

// ---- 7-3: making bar graphs ----
const endAt = (v: number, by: number) => (v % by ? `Halfway between ${v - by / 2} and ${v + by / 2}` : `On the line for ${v}`);
/** "The scale counts by 10. Where does the Plums bar end?" (from a table) */
function sbEnd(big: boolean) {
  return (rnd: Rnd, level: Level): Question => {
    const [by, val, half] = re(() => { const s = barScale(rnd, level, big); return level === "easy" || s[2] ? s : undefined; }), d = data(rnd, big, 4, val, (v) => !half || level === "easy" || v.some((x) => x % by !== 0)), mid = d.vals.map((_, j) => j).filter((j) => d.vals[j] % by), i = level === "easy" || !mid.length ? int(rnd, 0, 3) : pick(rnd, mid), v = d.vals[i];
    const R = endAt(v, by), why = v % by ? `${v} is ${by / 2} more than ${v - by / 2} and ${by / 2} less than ${v + by / 2}: halfway between the two lines.` : `${v} is on the scale: the bar ends on its line.`;
    const c: [string, string][] = v % by ? [[`On the line for ${v - by / 2}`, `${v - by / 2} is less than ${v}: the bar goes past that line. ${why}`], [`On the line for ${v + by / 2}`, `${v + by / 2} is more than ${v}. ${why}`], [endAt(v + by, by), `That is ${v + by}. ${why}`], [endAt(v - by, by), `That is ${v - by}. ${why}`]]
      : [[`Halfway between ${v} and ${v + by}`, `That is more than ${v}. ${why}`], [`Halfway between ${v - by} and ${v}`, `That is less than ${v}. ${why}`], [`On the line for ${v + by}`, `That is ${by} too many. ${why}`]];
    return textQ(level, `The table shows ${d.c.about}. In a bar graph, the scale counts by ${by}. Where does the ${d.labels[i]} bar end?`, R, c, `${R}. ${why}`, { pic: tab(d) });
  };
}
/** "The greatest number is 85 and the scale counts by 10. What is the smallest number the top of the scale can show?" */
function sbTop(big: boolean) {
  return (rnd: Rnd, level: Level): Question => {
    const by = big ? pick(rnd, [50, 100]) : pick(rnd, [5, 10]), d = data(rnd, big, 4, () => (big ? int(rnd, 3, 35) * 25 : int(rnd, 8, 95)), (v) => Math.max(...v) % by !== 0), top = Math.max(...d.vals), n = Math.ceil(top / by) * by;
    const why = `The longest bar is ${top}. The scale counts ${n - by}, ${n}: ${n} is the first number at or past ${top}.`;
    return nq(level, `The table shows ${d.c.about}. A bar graph of it has a scale that counts by ${by}, from 0. What is the smallest number the top of the scale can show?`, n, [[n - by, `${n - by} is less than ${top}: the longest bar would not fit. ${why}`], [top, `${top} is not a number the scale counts by ${by}. ${why}`], [n + by, `${n + by} fits, but ${n} is smaller and fits too. ${why}`]], `${n}. ${why}`, { pic: tab(d) });
  };
}
/** "Which bar graph shows the list?" (picture answers, 3 bars across) */
function sbWhich(big: boolean) {
  return (rnd: Rnd, level: Level): Question => {
    const [by, val] = barScale(rnd, level === "easy" ? "medium" : level, big), d = data(rnd, big, 3, val), max = Math.ceil((Math.max(...d.vals) + by) / by) * by;
    const check = d.labels.map((l, i) => `${l} ends at ${d.vals[i]}`).join(", ") + ".";
    const opts: Opt[] = [{ label: list(d), pic: { kind: "sbars", labels: d.labels, vals: d.vals, max, by, across: true }, ok: true, why: `Every bar ends at its number: ${check}` }];
    for (const [v, i] of offs(rnd, d.vals, by, by % 2 === 0)) {
      if (opts.length === 4) break;
      const lab = list(d, v);
      if (opts.some((o) => o.label === lab) || Math.max(...v) > max) continue;
      opts.push({ label: lab, pic: { kind: "sbars", labels: d.labels, vals: v, max, by, across: true }, ok: false, why: `In this graph the ${d.labels[i]} bar ends at ${v[i]}, but the list says ${d.vals[i]}. ${check}` });
    }
    return pickOne(rnd, level, `The list shows ${d.c.about}: ${list(d)}. Which bar graph shows the list?`, opts);
  };
}
/** "Which bar is drawn wrong?" */
function sbWrong(big: boolean) {
  return (rnd: Rnd, level: Level): Question => {
    const [by, val] = barScale(rnd, level === "easy" ? "medium" : level, big), d = data(rnd, big, 4, val), [v, i] = offs(rnd, d.vals, by, by % 2 === 0)[0], R = d.labels[i];
    const why = `The ${R} bar ends at ${v[i]}, but the list says ${d.vals[i]}.`;
    return textQ(level, `The list shows ${d.c.about}: ${list(d)}. Which bar of the bar graph is drawn wrong?`, R, shuffled(rnd, d.labels.filter((_, j) => j !== i).map((l): [string, string] => { const j = d.labels.indexOf(l); return [l, `The ${l} bar ends at ${d.vals[j]}, as the list says. ${why}`]; })), `${R}. ${why}`, { pic: barSrc({ ...d, vals: v }, by, pick(rnd, [false, true])).pic });
  };
}
/** A bar is missing; the total is given. "At what number must the Plums bar end?" */
function sbMiss(big: boolean) {
  return (rnd: Rnd, level: Level): Question => {
    const [by, val] = barScale(rnd, level, big), d = data(rnd, big, 4, val, ALL9), i = int(rnd, 0, 3), T = sum(d.vals), rest = T - d.vals[i], v = d.vals[i];
    const S = barSrc(d, by, pick(rnd, [false, true])), pic = { ...(S.pic as Extract<CountPic, { kind: "sbars" }>), ask: i };
    const why = `The other bars show ${d.vals.filter((_, j) => j !== i).join(" + ")} = ${rest}. ${T} ${"−"} ${rest} = ${v}.`;
    return nq(level, `The bar graph shows ${d.c.about}. ${d.c.total(T)} At what number must the ${d.labels[i]} bar end?`, v, [[rest, `${rest} is the other bars together. ${why}`], [T, `${T} is everything. ${why}`], [v + by, `${v + by} is ${by} too many. ${why}`], [v - by, `${v - by} is ${by} too few. ${why}`]], `${v}. ${why}`, { pic });
  };
}

// ---- 7-4 and 7-5: problems ----
const BS = (big: boolean): Mk => (rnd, level, ok) => bSrc(rnd, level, big, undefined, ok);
const MIX: Mk = (rnd, level, ok) => bSrc(rnd, level, level === "hard" || (level === "medium" && rnd() < 0.5), undefined, ok);
/** "The goal is 100 for the Plums bar. How many more are needed?" */
function wGoal(mk: Mk) {
  return (rnd: Rnd, level: Level): Question => {
    const S = mk(rnd, level) as Src & { by: number }, i = int(rnd, 0, S.vals.length - 1), v = S.vals[i], G0 = Math.ceil((Math.max(...S.vals) + 1) / S.by) * S.by + S.by * int(rnd, 0, 2), G = G0 > 1000 ? 1000 : G0, n = G - v;
    const why = `${S.read(i)} ${G} ${"−"} ${v} = ${n}.`;
    return nq(level, `${lead(S)} The goal for ${S.labels[i]} is ${G}. How many more are needed to reach the goal?`, n, [[G + v, `Do not put the goal and the bar together. ${why}`], [v, `${v} is the bar. ${why}`], [n + S.by, `Read the bar again. ${why}`], [n - S.by, `Read the bar again. ${why}`]], `${n}. ${why}`, { pic: S.pic });
  };
}
/** "How many more does the longest bar show than the shortest bar?" */
function wRange(mk: Mk) {
  return (rnd: Rnd, level: Level): Question => {
    const S = mk(rnd, level), hi = S.vals.indexOf(Math.max(...S.vals)), lo = S.vals.indexOf(Math.min(...S.vals)), n = S.vals[hi] - S.vals[lo], mid = S.vals.find((_, j) => j !== hi && j !== lo)!;
    const why = `The longest bar is ${S.labels[hi]}, ${S.vals[hi]}; the shortest is ${S.labels[lo]}, ${S.vals[lo]}: ${S.vals[hi]} ${"−"} ${S.vals[lo]} = ${n}.`;
    return nq(level, `${lead(S)} How many more does the longest bar show than the shortest bar?`, n, [[S.vals[hi] - mid, `That compares with a bar that is not the shortest. ${why}`], [S.vals[hi] + S.vals[lo], `Both together is not the difference. ${why}`], [S.vals[hi], `That is the longest bar alone. ${why}`]], `${n}. ${why}`, { pic: S.pic });
  };
}
/** "How many more do the Apples and Pears bars show together than the Plums bar?" */
function tsBothMinus(mk: Mk) {
  return (rnd: Rnd, level: Level): Question => {
    const S = mk(rnd, level, THREE), [a, b, c] = re(() => { const [x, y, z] = shuffled(rnd, S.vals.map((_, j) => j)).slice(0, 3); return S.vals[x] + S.vals[y] > S.vals[z] && S.vals[x] + S.vals[y] + S.vals[z] <= 1000 && x < y ? [x, y, z] : undefined; });
    const t = S.vals[a] + S.vals[b], n = t - S.vals[c], why = `Step 1: ${S.vals[a]} + ${S.vals[b]} = ${t}. Step 2: ${t} ${"−"} ${S.vals[c]} = ${n}.`;
    return nq(level, `${lead(S)} How many more ${both(S.c, S.labels[a], S.labels[b])} together than${S.c.at ? S.c.at(S.labels[c]) : ` ${S.c.n(S.labels[c])}`}?`, n, [[t, `That is only step 1: take the ${S.labels[c]} bar away. ${why}`], [Math.abs(S.vals[a] - S.vals[c]), `Both ${S.labels[a]} and ${S.labels[b]} go together first. ${why}`], [t + S.vals[c], `Take the ${S.labels[c]} bar away, do not add it. ${why}`]], `${n}. ${why}`, { pic: S.pic });
  };
}
/** "The goal for Apples and Pears together is 150. How many more are needed?" */
function tsGoalBoth(mk: Mk) {
  return (rnd: Rnd, level: Level): Question => {
    const S = mk(rnd, level, TWO) as Src & { by: number }, [a, b] = re(() => { const [x, y] = shuffled(rnd, S.vals.map((_, j) => j)).slice(0, 2).sort(); return S.vals[x] + S.vals[y] <= 900 ? [x, y] : undefined; }), t = S.vals[a] + S.vals[b], G = Math.ceil((t + 1) / (S.by * 2)) * S.by * 2 + S.by * 2 * int(rnd, 0, 2), n = G - t;
    const why = `Step 1: ${S.vals[a]} + ${S.vals[b]} = ${t}. Step 2: ${G} ${"−"} ${t} = ${n}.`;
    return nq(level, `${lead(S)} The goal for ${S.labels[a]} and ${S.labels[b]} together is ${G}. How many more are needed to reach the goal?`, n, [[G - S.vals[a], `Put both bars together first. ${why}`], [G - S.vals[b], `Put both bars together first. ${why}`], [t, `${t} is step 1 only. ${why}`]], `${n}. ${why}`, { pic: S.pic });
  };
}
/** "Then 15 more are added to Pears. How many more does the Apples bar show than the Pears bar now?" */
function tsAfter(mk: Mk) {
  return (rnd: Rnd, level: Level): Question => {
    const [S, a, b, k] = re(() => { const S = mk(rnd, level) as Src & { by: number }, [x, y] = twoRows(rnd, S), k = S.by * int(rnd, 1, 3); return S.vals[x] - S.vals[y] > k ? [S, x, y, k] as const : undefined; });
    const nb = S.vals[b] + k, n = S.vals[a] - nb, why = `Step 1: ${S.vals[b]} + ${k} = ${nb}. Step 2: ${S.vals[a]} ${"−"} ${nb} = ${n}.`;
    return nq(level, `${lead(S)} Then ${k} more are added to the ${S.labels[b]} bar. How many more does the ${S.labels[a]} bar show than the ${S.labels[b]} bar now?`, n, [[S.vals[a] - S.vals[b], `That was before the ${k} more. ${why}`], [S.vals[a] - S.vals[b] + k, `The ${k} more make the difference smaller, not bigger. ${why}`], [nb, `${nb} is the ${S.labels[b]} bar now. ${why}`]], `${n}. ${why}`, { pic: S.pic });
  };
}
/** "The goal is 300 in all. How many more are needed?" */
function tsAllGoal(mk: Mk) {
  return (rnd: Rnd, level: Level): Question => {
    const S = mk(rnd, level, ALL9) as Src & { by: number }, T = sum(S.vals), G = Math.ceil((T + 1) / (S.by * 2)) * S.by * 2, n = G - T, lo = Math.min(...S.vals);
    const why = `Step 1: ${S.vals.join(" + ")} = ${T}. Step 2: ${G} ${"−"} ${T} = ${n}.`;
    return nq(level, `${lead(S)} The goal is ${G} in all. How many more are needed to reach the goal?`, n, [[G - T + lo, `One bar is left out of step 1. ${why}`], [T, `${T} is step 1 only. ${why}`], [G - Math.max(...S.vals), `Put every bar together first. ${why}`]], `${n}. ${why}`, { pic: S.pic });
  };
}

const T7 = {
  rp: Q6(qRead(PG), qMore(PG), qBoth(PG), qRead(PG), qMore(PG, true), pgKey),
  rb: Q6(qRead(BS(false)), qMore(BS(false)), qBoth(BS(false)), qRead(BS(false)), qWhich(BS(false)), qAll(BS(false))),
  mp: Q6(cpPics, cpWhich, cpKey, cpWrong, cpHalf, cpMiss),
  tl: Q6(qRead(TL), qMore(TL), tPics, qBoth(TL), qAll(TL), tNeed),
  mb: Q6(sbEnd(false), sbWhich(false), sbEnd(false), sbWrong(false), sbTop(false), sbMiss(false)),
  mbb: Q6(sbEnd(true), sbTop(true), sbWhich(true), sbWrong(true), sbEnd(true), sbMiss(true)),
  rbb: Q6(qRead(BS(true)), qMore(BS(true)), qBoth(BS(true)), qMore(BS(true), true), qWhich(BS(true), true), qAll(BS(true))),
  wp: Q6(qMore(MIX), wGoal(MIX), qMore(MIX, true), wRange(MIX), qWhich(MIX), wGoal(MIX)),
  ts: Q6(tsBothMinus(MIX), tsAfter(MIX), tsGoalBoth(MIX), tsBothMinus(MIX), tsAllGoal(MIX), tsAfter(MIX)),
};

// ---- Topic 7 introductions (keys of 20 and 3, scales of 50 and 250: never a question's; no + or − between numbers) ----
const RPI: IntroPart = { heading: "Scaled picture graphs", text: "In a scaled picture graph each picture stands for more than 1: the key says how many. To read a row, count its pictures and multiply by the key. Half a picture stands for half of the key. Do not give the number of pictures as the answer. To compare two rows, find both numbers, then take the smaller from the greater. For two rows together, put the numbers together. When the key is hidden, divide a row's number by its pictures." };
const RBI: IntroPart = { heading: "Scaled bar graphs", text: "A bar graph has a scale: the numbers on its lines can count by 2, 5, 10 or 20. Read where a bar ends against the scale, not how many lines it passes. A bar that ends halfway between two lines stands for the number halfway between them. To compare two bars, find both numbers and take the smaller from the greater. For two bars together, put the numbers together; for all of them, put every bar together." };
const MPI: IntroPart = { heading: "Making scaled picture graphs", text: "To make a picture graph from a table or a list, choose a key, then for each row divide its number by the key: that many pictures. A number that is half a key more than a whole number of pictures gets half a picture. Choose a key that the numbers can be shared into. Check every row against the list. When the total is given, find the missing row from the total and the other rows, then divide by the key." };
const TLI: IntroPart = { heading: "Tally charts", text: "In a tally chart, each mark is 1. Four marks with a fifth across them make a group of 5. To read a row, count by 5 for the groups, then count on the single marks. The groups alone are not the number. To compare rows, find both numbers and take the smaller from the greater. A tally chart can become a picture graph: divide each row by the key. For two rows against a third, put the two together first." };
const MBI: IntroPart = { heading: "Making scaled bar graphs", text: "To make a bar graph from a table, choose a scale that counts by the same number each line. The top of the scale must reach the greatest number: it is the first number of the scale at or past it. Each bar ends at its number: on a line, or halfway between two lines when the number is half a step past a line. Check every bar against the list. When the total is given, the missing bar is the total take away the other bars." };
const MBBI: IntroPart = { heading: "Bar graphs with big numbers", text: "With numbers in the hundreds, a scale can count by 50 or by 100. Each line is that much more than the one below. A bar for a number halfway between two lines, like 350 on a scale counting by 100, ends halfway between them. The top of the scale is the first line at or past the greatest number. When the total is given, the missing bar is the total take away the other bars." };
const RBBI: IntroPart = { heading: "Reading bar graphs with big numbers", text: "Read a bar against its scale: find the line where it ends, or the number halfway between two lines. With a scale counting by 50 or 100, add the hundreds and tens carefully. To find how many more or fewer, take the smaller number from the greater. For two bars together or all of them, add the numbers. To find which bar is a given amount more or less, start from the bar you know." };
const WPI: IntroPart = { heading: "Problems with bar graphs", text: "Read the numbers you need from the graph first, then choose the step. How many more or how many fewer: take the smaller from the greater. To reach a goal: the goal take away the bar. The longest and the shortest bar: find both, then the difference. Check the answer against the graph: a difference is never more than the greater bar." };
const TSI: IntroPart = { heading: "Two-step problems with bar graphs", text: "A two-step problem needs two operations. Plan both steps before you start. Two bars together against a third: step 1, add the two; step 2, take the third away. A goal for two bars: add them, then take the sum from the goal. When more are added to a bar, find its new number first, then compare. A goal for all bars: add every bar, then take the sum from the goal." };

const T7I = {
  rp: [RPI, ex("Key: each picture is 20. A row of 7 and a half pictures stands for 150. A row of 3 pictures is 60, and 150 is 90 more than it.")],
  rb: [RBI, ex("On a scale counting by 50, a bar ending halfway between 200 and 250 stands for 225; a bar on the line for 300 stands for 300.")],
  mp: [MPI, ex("Key: each picture is 3. A row of 27 needs 9 pictures; 33 needs 11. With key 20, a row of 130 needs 6 and a half pictures.")],
  tl: [TLI, ex("11 groups of 5 and 3 single marks: 55 and 3 more make 58. With each picture 2, a row of 58 marks needs 29 pictures.")],
  mb: [MBI, ex("Numbers 225, 300 and 375 with a scale counting by 50: the top is 400. The bar for 225 ends halfway between 200 and 250; the bar for 300 on its line.")],
  mbb: [MBBI, ex("A scale counting by 250 from 0: 250, 500, 750, 1000. A bar for 1125 ends halfway between 1000 and 1250. The top for 1300 is 1500.")],
  rbb: [RBBI, ex("On a scale counting by 250, bars end at 1250 and halfway between 750 and 1000, which is 875. 1250 is 375 more than 875.")],
  wp: [WPI, ex("Goal 1500, bar at 1125: 375 more are needed. Bars of 1250 and 875: the longest is 375 more than the shortest.")],
  ts: [TSI, ex("Bars of 1250, 875 and 1500: 1250 and 875 together are 2125, which is 625 more than 1500. A goal of 2500 for the first two needs 375 more.")],
};

export const CHAPTERS: GkChapter[] = [
  C("7.1.1", T7I.rp, T7.rp),
  C("7.1.2", T7I.rb, T7.rb),
  C("7.2.1", T7I.mp, T7.mp),
  C("7.2.2", T7I.tl, T7.tl),
  C("7.3.1", T7I.mb, T7.mb),
  C("7.3.2", T7I.mbb, T7.mbb),
  C("7.3.3", T7I.rbb, T7.rbb),
  C("7.4.1", T7I.wp, T7.wp),
  C("7.5.1", T7I.ts, T7.ts),
];
