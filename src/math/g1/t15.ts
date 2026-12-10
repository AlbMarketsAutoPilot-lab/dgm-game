// Math mode M9, Grade 1 Topic 15 (split from src/math/g1.ts, audit T2: one file per Topic).
// ==== Topic 15: Equal Shares of Circles and Rectangles (owner, 3 Dec 2026). Kindergarten has no equal shares. Grade 1
// (Common Core 1.G.A.3): circles and rectangles cut into 2 or 4 parts, equal or not; halves, fourths and quarters; the
// whole as 2 halves or 4 fourths; more equal parts make smaller parts; halves and fourths of one shape cut in different
// ways are the same size, whatever their shape; sharing stories modelled with the parts ====
import type { CountPic, Share, ShareLook } from "../../render/art-count";
import { cap, ex, type GkChapter, int, NAMES, type Opt, pick, pickOne, type Rnd, shuffled } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import { C, numQ, textQ } from "./shared";

type Pt15 = [number, number];
/** Equal halves or fourths, unequal parts (2 or 4), equal thirds, or a half and two fourths (3 parts). */
type K15 = "halves" | "fourths" | "uneq2" | "uneq4" | "thirds" | "mix";
type F15 = "square" | "wide" | "tall" | "circle";
const SIZE15: Record<Exclude<F15, "circle">, [number, number]> = { square: [4, 4], wide: [8, 4], tall: [4, 8] };
/** Strips side by side (`across`) or one under the other, each a share of the whole (the shares add up to 1). */
const strips15 = (w: number, h: number, fr: number[], across: boolean): Pt15[][] => {
  let a = 0;
  return fr.map((f) => { const b = a + f, p: Pt15[] = across ? [[a * w, 0], [b * w, 0], [b * w, h], [a * w, h]] : [[0, a * h], [w, a * h], [w, b * h], [0, b * h]]; a = b; return p; });
};
const grid15 = (w: number, h: number, fx: number, fy: number): Pt15[][] => { const x = fx * w, y = fy * h; return [[[0, 0], [x, 0], [x, y], [0, y]], [[x, 0], [w, 0], [w, y], [x, y]], [[0, y], [x, y], [x, h], [0, h]], [[x, y], [w, y], [w, h], [x, h]]]; };
const diag15 = (w: number, h: number, k: number): Pt15[][] => (k ? [[[w, 0], [w, h], [0, h]], [[0, 0], [w, 0], [0, h]]] : [[[0, 0], [w, 0], [w, h]], [[0, 0], [w, h], [0, h]]]);
const cross15 = (w: number): Pt15[][] => { const c = w / 2; return [[[0, 0], [w, 0], [c, c]], [[w, 0], [w, w], [c, c]], [[w, w], [0, w], [c, c]], [[0, w], [0, 0], [c, c]]]; };
/** A cut from a corner to the middle of the far long side (never close to the diagonal): a triangle and the rest (1 fourth
 * and 3 fourths, not equal). */
const corner15 = (w: number, h: number, k: number): Pt15[][] => (h > w
  ? (k ? [[[w, 0], [0, 0], [0, h / 2]], [[w, 0], [w, h], [0, h], [0, h / 2]]] : [[[0, 0], [w, 0], [w, h / 2]], [[0, 0], [w, h / 2], [w, h], [0, h]]])
  : (k ? [[[w, 0], [w, h], [w / 2, h]], [[0, 0], [w, 0], [w / 2, h], [0, h]]] : [[[0, 0], [w / 2, h], [0, h]], [[0, 0], [w, 0], [w, h], [w / 2, h]]]));
/** A half, and the other half cut into halves again. */
const mix15 = (w: number, h: number, across: boolean): Pt15[][] => (across ? [[[0, 0], [w / 2, 0], [w / 2, h], [0, h]], [[w / 2, 0], [w, 0], [w, h / 2], [w / 2, h / 2]], [[w / 2, h / 2], [w, h / 2], [w, h], [w / 2, h]]]
  : [[[0, 0], [w, 0], [w, h / 2], [0, h / 2]], [[0, h / 2], [w / 2, h / 2], [w / 2, h], [0, h]], [[w / 2, h / 2], [w, h / 2], [w, h], [w / 2, h]]]);
/** Every way here to cut a rectangle of that form into that kind of parts. */
function ways15(form: Exclude<F15, "circle">, k: K15): Pt15[][][] {
  const [w, h] = SIZE15[form], q = [0.25, 0.25, 0.25, 0.25];
  const list: Record<K15, Pt15[][][]> = {
    halves: [strips15(w, h, [0.5, 0.5], true), strips15(w, h, [0.5, 0.5], false), diag15(w, h, 0), diag15(w, h, 1)],
    fourths: [strips15(w, h, q, true), strips15(w, h, q, false), grid15(w, h, 0.5, 0.5), ...(form === "square" ? [cross15(w)] : [])],
    uneq2: [strips15(w, h, [0.25, 0.75], true), strips15(w, h, [0.75, 0.25], false), strips15(w, h, [0.375, 0.625], form !== "tall"), corner15(w, h, 0), corner15(w, h, 1)],
    uneq4: [strips15(w, h, [0.125, 0.25, 0.25, 0.375], form !== "tall"), strips15(w, h, [0.25, 0.125, 0.375, 0.25], form === "tall"), grid15(w, h, 0.25, 0.5), grid15(w, h, 0.5, 0.25), grid15(w, h, 0.3, 0.65)],
    thirds: [strips15(w, h, [1 / 3, 1 / 3, 1 / 3], form !== "tall")],
    mix: [mix15(w, h, true), mix15(w, h, false)],
  };
  return list[k];
}
/** The parts of a circle cut from its centre (the sizes of the parts in degrees). */
const SPANS15: Record<K15, number[][]> = { halves: [[180, 180]], fourths: [[90, 90, 90, 90]], uneq2: [[120, 240], [100, 260], [140, 220]], uneq4: [[60, 120, 90, 90], [45, 135, 45, 135], [70, 110, 70, 110], [50, 100, 90, 120]], thirds: [[120, 120, 120]], mix: [[180, 90, 90]] };
const arcs15 = (a0: number, sp: number[]): [number, number][] => { let a = a0; return sp.map((x) => { const r: [number, number] = [a, a + x]; a += x; return r; }); };
const key15 = (s: Share) => JSON.stringify(s.parts);
/** n different shares of kind k on that form (a rectangle cut in different ways, a circle turned differently). */
function cuts15(rnd: Rnd, k: K15, form: F15, n: number, not: Share[] = []): Share[] {
  const seen = new Set(not.map(key15)), out: Share[] = [];
  const all: Share[] = form === "circle" ? shuffled(rnd, SPANS15[k]).flatMap((sp) => shuffled(rnd, [0, 30, 45, 60, 90, 120, 135]).map((a0) => ({ shape: "circle" as const, parts: arcs15(a0, sp) })))
    : shuffled(rnd, ways15(form, k)).map((parts) => ({ shape: "rect" as const, w: SIZE15[form][0], h: SIZE15[form][1], parts }));
  for (const s of all) { if (out.length === n) break; if (seen.has(key15(s))) continue; seen.add(key15(s)); out.push(s); }
  if (out.length < n) throw new Error(`cuts15: ${k} ${form} ${n}`);
  return out;
}
const cut15 = (rnd: Rnd, k: K15, form: F15) => cuts15(rnd, k, form, 1)[0];
/** A form that can be cut into that kind of parts. */
const formFor15 = (rnd: Rnd, k: K15, forms: F15[] = ["square", "wide", "tall", "circle"]) => pick(rnd, forms.filter((f) => f === "circle" || ways15(f, k).length));
const share15 = (s: Share, extra: Partial<Share> = {}): CountPic => ({ kind: "share", s: { ...s, ...extra } as Share });
/** Food for a form: a pizza or a pie is round, toast square, a cake long. */
const FOOD15: Record<F15, [ShareLook, string][]> = { circle: [["pizza", "pizza"], ["pie", "pie"]], square: [["toast", "slice of toast"]], wide: [["cake", "cake"]], tall: [["plain", "shape"]] };
const OF15: Record<K15, string> = { halves: "2 equal parts", fourths: "4 equal parts", thirds: "3 equal parts", uneq2: "Not equal", uneq4: "Not equal", mix: "Not equal" };
const NPARTS15: Record<K15, number> = { halves: 2, fourths: 4, thirds: 3, uneq2: 2, uneq4: 4, mix: 3 };
const isEq15 = (k: K15) => k === "halves" || k === "fourths" || k === "thirds";
const COL15 = ["blue", "green", "orange", "yellow", "pink", "purple"];
/** A question whose answers are 4 shares (each of its own colour). */
function pickShare15(rnd: Rnd, level: Level, question: string, right: Share, why: string, wrongs: [Share, string][], extra: Partial<Question> = {}): Question {
  const cs = shuffled(rnd, [0, 1, 2, 3, 4, 5]);
  const opt = (s: Share, i: number, ok: boolean, w: string): Opt => ({ label: `the ${COL15[cs[i]]} shape`, pic: share15(s, { c: cs[i] }), ok, why: w });
  return pickOne(rnd, level, question, [opt(right, 0, true, why), ...wrongs.slice(0, 3).map(([s, w], i) => opt(s, i + 1, false, w))], extra);
}
const whyK15 = (k: K15, want: number) => (k === "uneq2" || k === "uneq4" ? `Its ${NPARTS15[k]} parts are not the same size: they are not equal parts.` : k === "mix" ? "Its 3 parts are not the same size: one is bigger than the other two."
  : NPARTS15[k] === want ? `Its ${want} parts are all the same size.` : `It has ${NPARTS15[k]} equal parts, not ${want}.`);

// ---- 15-1: equal parts ----
/** "How many equal parts is this pizza cut into?" (2, 3 or 4 equal parts, or parts that are not equal). */
function howEqual15(rnd: Rnd, level: Level, ks: K15[], food = false): Question {
  const k = pick(rnd, ks), form = formFor15(rnd, k), s = cut15(rnd, k, form), [look, noun] = food ? pick(rnd, FOOD15[form]) : (["plain", "shape"] as [ShareLook, string]), ans = OF15[k], n = NPARTS15[k];
  const why = (o: string) => (o === "Not equal" ? `The ${n} parts are all the same size, so they are equal parts.` : !isEq15(k) ? `There are ${n} parts, but they are not the same size: they are not equal parts.` : `Count the parts: there are ${n}, not ${o.slice(0, 1)}.`);
  return textQ(level, `How many equal parts is this ${noun} cut into?`, ans, ["2 equal parts", "3 equal parts", "4 equal parts", "Not equal"].filter((o) => o !== ans).map((o) => [o, why(o)]),
    isEq15(k) ? `${ans}. The ${n} parts are all the same size.` : `Not equal. Its ${n} parts are not all the same size.`, { pic: share15(s, { look }) });
}
/** "Which shape is cut into 2 equal parts?" (hard: the wrong ones have the same number of parts, or a half and two fourths). */
function pickEqual15(rnd: Rnd, level: Level, n: 2 | 4, hard: boolean, named = false): Question {
  const k: K15 = n === 2 ? "halves" : "fourths", un: K15 = n === 2 ? "uneq2" : "uneq4", other: K15 = n === 2 ? "fourths" : "halves";
  const ks: K15[] = hard ? [un, un, "mix"] : [un, other, "thirds"], right = cut15(rnd, k, formFor15(rnd, k));
  const ws = ks.map((x) => [cut15(rnd, x, formFor15(rnd, x)), whyK15(x, n)] as [Share, string]);
  const what = named ? (n === 2 ? "halves" : "fourths") : `${n} equal parts`;
  return pickShare15(rnd, level, `Which shape is cut into ${what}?`, right, `Its ${n} parts are all the same size${named ? `: they are ${what}` : ""}.`, ws);
}
/** "Which shape is NOT cut into equal parts?" */
function pickNot15(rnd: Rnd, level: Level, ks: K15[]): Question {
  const k = pick(rnd, ks), right = cut15(rnd, k, formFor15(rnd, k));
  const ws = shuffled(rnd, ["halves", "fourths", "thirds", pick(rnd, ["halves", "fourths"])] as K15[]).slice(0, 3).map((x) => [cut15(rnd, x, formFor15(rnd, x)), `Its ${NPARTS15[x]} parts are all the same size: they are equal parts.`] as [Share, string]);
  return pickShare15(rnd, level, "Which shape is NOT cut into equal parts?", right, whyK15(k, 0), ws);
}
/** "This shape is cut into 2 equal parts. Then each part is cut into 2 equal parts. How many equal parts are there now?" */
function again15(rnd: Rnd, level: Level, n: 2 | 4): Question {
  const k: K15 = n === 2 ? "halves" : "fourths", form = formFor15(rnd, k), m = 2 * n;
  return numQ(level, `This shape is cut into ${n} equal parts. Then each part is cut into 2 equal parts. How many equal parts are there now?`, m,
    [[n + 1, `Each of the ${n} parts is cut, not only one: each becomes 2.`], [n, `${n} is before the new cuts; each part became 2.`], [m + 2, `Each of the ${n} parts becomes 2: ${n} times 2 is ${m}.`], [n + 2, `Each of the ${n} parts becomes 2: count them 2 at a time.`], [m - 1, `Each of the ${n} parts becomes 2: count them 2 at a time.`]],
    `${m}. Each of the ${n} parts becomes 2 parts: ${Array.from({ length: n }, (_, i) => 2 * (i + 1)).join(", ")}.`, { pic: share15(cut15(rnd, k, form)) });
}

// ---- 15-2: halves and fourths, what the shaded part is called, making them ----
const PARTN15 = ["one half", "one fourth", "the whole", "Parts unequal"];
/** "What part of the shape is shaded?" (one half, one fourth, the whole, or no name: the parts are not equal). */
function whatShaded15(rnd: Rnd, level: Level, cases: ("half" | "fourth" | "whole" | "uneq")[]): Question {
  const c = pick(rnd, cases), k: K15 = c === "half" ? "halves" : c === "fourth" ? "fourths" : c === "whole" ? pick(rnd, ["halves", "fourths"] as K15[]) : pick(rnd, ["uneq2", "uneq4"] as K15[]);
  const s = cut15(rnd, k, formFor15(rnd, k)), n = NPARTS15[k], shade = c === "whole" ? Array.from({ length: n }, (_, i) => i) : [int(rnd, 0, n - 1)];
  const ans = { half: "one half", fourth: "one fourth", whole: "the whole", uneq: "Parts unequal" }[c];
  const why = (o: string) => (o === "Parts unequal" ? `The ${n} parts are all the same size, so the shaded part has a name.` : c === "uneq" ? `The parts are not the same size, so the shaded part is not ${o === "the whole" ? "the whole" : o}.`
    : o === "the whole" ? `Only ${shade.length} of the ${n} parts ${shade.length === 1 ? "is" : "are"} shaded, not all of them.` : c === "whole" ? `Every part is shaded: that is the whole shape, not ${o}.`
    : o === "one half" ? `The shape has ${n} equal parts: each one is a fourth, not a half.` : `The shape has ${n} equal parts: each one is a half, not a fourth.`);
  return textQ(level, "What part of the shape is shaded?", ans, PARTN15.filter((o) => o !== ans).map((o) => [o, why(o)]),
    c === "uneq" ? `Parts unequal. The ${n} parts are not the same size, so the shaded part is not a half or a fourth.` : c === "whole" ? `the whole. All ${n} equal parts are shaded.` : `${ans}. ${n === 2 ? "2" : "4"} equal parts, 1 shaded: ${ans}.`,
    { pic: share15(s, { shade }) });
}
/** "Which shape has one half shaded?" */
function pickShaded15(rnd: Rnd, level: Level, what: "one half" | "one fourth"): Question {
  const n = what === "one half" ? 2 : 4, k: K15 = n === 2 ? "halves" : "fourths", one = (x: K15, sh?: number[]) => ({ ...cut15(rnd, x, formFor15(rnd, x)), shade: sh ?? [int(rnd, 0, NPARTS15[x] - 1)] });
  const ws: [Share, string][] = n === 2
    ? [[one("fourths"), "It has 4 equal parts: 1 shaded is one fourth, not one half."], [one("uneq2"), "Its 2 parts are not the same size: the shaded part is not a half."], [one("halves", [0, 1]), "Both halves are shaded: that is the whole shape."]]
    : [[one("halves"), "It has 2 equal parts: 1 shaded is one half, not one fourth."], [one("uneq4"), "Its 4 parts are not the same size: the shaded part is not a fourth."], [one("fourths", [0, 2]), "2 of the 4 equal parts are shaded: 2 fourths, not one."]];
  return pickShare15(rnd, level, `Which shape has ${what} shaded?`, one(k), `${n} equal parts, 1 shaded: ${what}.`, shuffled(rnd, ws));
}
const THINGS15 = ["pizza", "pie", "cake", "sandwich"];
const pl15 = (t: string) => (t === "sandwich" ? "sandwiches" : `${t}s`);
/** "Leo eats one half of a pizza. Mia eats one fourth of a pizza of the same size. Who eats more?" */
function bigger15(rnd: Rnd, level: Level, ask: "more" | "less"): Question {
  const [A, B] = shuffled(rnd, NAMES), t = pick(rnd, THINGS15), [ha, hb] = pick(rnd, [["half", "fourth"], ["fourth", "half"]]), win = (ask === "more") === (ha === "half") ? A : B;
  return textQ(level, `${A} eats one ${ha} of a ${t}. ${B} eats one ${hb} of a ${t} of the same size. Who eats ${ask}?`, win,
    [[win === A ? B : A, `A ${t} cut into 4 equal parts has smaller parts than one cut into 2: one fourth is ${ask === "more" ? "less" : "more"} than one half.`], ["They eat the same", "One half and one fourth are not the same size: a half is bigger."], ["You cannot tell", `The ${pl15(t)} are the same size, so you can tell: one half is bigger than one fourth.`]],
    `${win}. One half is bigger than one fourth of the same ${t}: 2 equal parts are bigger than 4.`);
}
/** "Is the shaded part one half of the shape?" / "one fourth" */
function isPart15(rnd: Rnd, level: Level, n: 2 | 4, forms?: F15[]): Question {
  const opts = n === 2 ? ["Yes", "No, unequal", "No, a fourth", "No, the whole"] : ["Yes", "No, unequal", "No, a half", "No, 2 fourths"], ans = pick(rnd, [opts[0], ...opts]);
  const k: K15 = ans === "Yes" ? (n === 2 ? "halves" : "fourths") : ans === "No, unequal" ? (n === 2 ? "uneq2" : "uneq4") : ans === "No, a fourth" ? "fourths" : ans === "No, a half" ? "halves" : n === 2 ? "halves" : "fourths";
  const s = cut15(rnd, k, formFor15(rnd, k, forms)), m = NPARTS15[k], i = int(rnd, 0, m - 1), shade = ans === "No, the whole" ? [0, 1] : ans === "No, 2 fourths" ? [i, (i + 1) % 4] : [i];
  const w = n === 2 ? "one half" : "one fourth";
  const why: Record<string, string> = { Yes: `The shape has ${n} equal parts and 1 is shaded: that is ${w}.`, "No, unequal": "The parts are not the same size, so the shaded part has no such name.",
    "No, a fourth": "The shape has 4 equal parts: 1 shaded is one fourth.", "No, a half": "The shape has 2 equal parts: 1 shaded is one half.", "No, the whole": "Both halves are shaded: that is the whole shape.", "No, 2 fourths": "2 of the 4 equal parts are shaded: 2 fourths." };
  const wrong = (o: string) => (o === "Yes" ? `It is not ${w}. ${why[ans]}` : ans === "Yes" ? `It is ${w}: ${n} equal parts, 1 shaded.` : why[ans]);
  return textQ(level, `Is the shaded part ${w} of the shape?`, ans, opts.filter((o) => o !== ans).map((o) => [o, wrong(o)]), `${ans}. ${why[ans]}`, { pic: share15(s, { shade }) });
}
/** "How many fourths of a cake make the whole cake?" */
function cntWhole15(rnd: Rnd, level: Level, n: 2 | 4): Question {
  const t = pick(rnd, THINGS15), w = n === 2 ? "halves" : "fourths";
  return numQ(level, `How many ${w} of a ${t} make the whole ${t}?`, n, [[1, `One ${w === "halves" ? "half" : "fourth"} is only one part of the ${t}.`], [n === 2 ? 4 : 2, n === 2 ? "4 fourths make a whole; halves are bigger, so 2 of them do." : "2 halves make a whole; fourths are smaller, so it takes 4."], [3, `${n} equal parts make the whole: ${w === "halves" ? "2 halves" : "4 fourths"}.`], [n + 2, `${n} equal parts make the whole: ${w === "halves" ? "2 halves" : "4 fourths"}.`]],
    `${n}. A whole cut into ${n} equal parts is ${n} ${w}.`);
}
const PAIRS15 = ["A and B", "A and C", "A and D", "B and C", "B and D", "C and D"];
/** "Which two shapes are cut into halves?" (4 shapes, all with the same number of parts, 2 of them equal). */
function whichPair15(rnd: Rnd, level: Level, n: 2 | 4): Question {
  const k: K15 = n === 2 ? "halves" : "fourths", un: K15 = n === 2 ? "uneq2" : "uneq4", fs = shuffled(rnd, ["square", "wide", "tall", "circle"] as F15[]);
  const eq = shuffled(rnd, [true, true, false, false]), items = eq.map((e, i) => ({ ...cut15(rnd, e ? k : un, formFor15(rnd, e ? k : un, [fs[i]])), c: i + int(rnd, 0, 1) * 2 }));
  const ans = `${"ABCD"[eq.indexOf(true)]} and ${"ABCD"[eq.lastIndexOf(true)]}`, w = n === 2 ? "halves" : "fourths";
  const why = (o: string) => { const bad = o.split(" and ").filter((l) => !eq["ABCD".indexOf(l)]); return `${bad.join(" and ")} ${bad.length === 1 ? "is" : "are"} not cut into ${w}: the parts are not the same size.`; };
  return textQ(level, `Which two shapes are cut into ${w}?`, ans, shuffled(rnd, PAIRS15.filter((o) => o !== ans)).map((o) => [o, why(o)]), `${ans}. Their ${n} parts are all the same size.`, { pic: { kind: "shares", items } });
}
/** "Squares A and B are the same size. Both are cut into halves. Which halves are bigger?" (the same size, whatever their shape). */
function sameSize15(rnd: Rnd, level: Level, n: 2 | 4): Question {
  const w = n === 2 ? "halves" : "fourths", sq = (parts: Pt15[][]): Share => ({ shape: "rect", w: 4, h: 4, parts });
  // halves: rectangles and triangles; fourths: two different ways (strips, small squares, triangles)
  const [A, B] = shuffled(rnd, n === 2 ? [sq(strips15(4, 4, [0.5, 0.5], rnd() < 0.5)), sq(diag15(4, 4, int(rnd, 0, 1)))] : cuts15(rnd, "fourths", "square", 2));
  return textQ(level, `Squares A and B are the same size. Both are cut into ${w}. Which ${w} are bigger?`, "Same size",
    [["Those in A", `Each part of A is one ${n === 2 ? "half" : "fourth"} of the square, and so is each part of B: they are the same size.`], ["Those in B", `Each part of B is one ${n === 2 ? "half" : "fourth"} of the square, and so is each part of A: they are the same size.`], [`Not ${w}`, `Both squares have ${n} equal parts: they are ${w}.`]],
    `Same size. ${cap(w)} of the same square are the same size, whatever their shape.`, { pic: { kind: "shares", items: [{ ...A, c: 0 }, { ...B, c: 2 }] } });
}
/** "How many of these shapes are cut into halves?" */
function cntMany15(rnd: Rnd, level: Level, n: 2 | 4, total: number, sameForm?: Exclude<F15, "circle">): Question {
  const k: K15 = n === 2 ? "halves" : "fourths", un: K15 = n === 2 ? "uneq2" : "uneq4", w = n === 2 ? "halves" : "fourths";
  const yes = int(rnd, 1, total - 2), kinds = shuffled(rnd, [...Array(yes).fill(k), ...Array(total - yes).fill(pick(rnd, [un, un, n === 2 ? "fourths" : "halves", "thirds"]))]) as K15[];
  let items: Share[];
  if (sameForm) { const eqs = cuts15(rnd, k, sameForm, Math.min(yes, ways15(sameForm, k).length)); const uns = cuts15(rnd, un, sameForm, total - eqs.length); items = shuffled(rnd, [...eqs, ...uns]); }
  else items = kinds.map((x) => cut15(rnd, x, formFor15(rnd, x)));
  items = items.map((s, i) => ({ ...s, c: i % 6 }));
  const m = items.filter((s) => { const L = s.parts.length; return L === n && eq15(s); }).length, unequal = items.filter((s) => s.parts.length === n && !eq15(s)).length;
  return numQ(level, `How many of these ${sameForm ? "squares" : "shapes"} are cut into ${w}?`, m, [[m + unequal, `Some have ${n} parts that are not the same size: they are not ${w}.`], [items.length, `Not every shape is cut into ${w}: look for ${n} equal parts.`], [m + 1, `Count only the shapes with ${n} parts all the same size.`], [m - 1, `Count only the shapes with ${n} parts all the same size.`], [m + 2, `Count only the shapes with ${n} parts all the same size.`]],
    `${m}. Only ${m === 1 ? "one has" : `${m} have`} ${n} parts all the same size.`, { pic: { kind: "shares", items } });
}
/** The sizes of the parts of a share (a rectangle's by its area, a circle's by its angle). */
const sizes15 = (s: Share) => (s.shape === "circle" ? s.parts.map(([a, b]) => b - a) : s.parts.map((p) => Math.abs(p.reduce((t, a, i) => t + a[0] * p[(i + 1) % p.length][1] - a[1] * p[(i + 1) % p.length][0], 0)) / 2));
const eq15 = (s: Share) => { const z = sizes15(s); return z.every((x) => Math.abs(x - z[0]) < 1e-9); };
/** "Each square is cut in a different way. Which one is cut into halves?" (the same shape, only the cut changes). */
function cutPick15(rnd: Rnd, level: Level, n: 2 | 4, form: F15): Question {
  const k: K15 = n === 2 ? "halves" : "fourths", un: K15 = n === 2 ? "uneq2" : "uneq4", right = cut15(rnd, k, form), ws = cuts15(rnd, un, form, 3);
  const noun = form === "circle" ? "circle" : form === "square" ? "square" : "rectangle", w = n === 2 ? "halves" : "fourths";
  return pickShare15(rnd, level, `Each ${noun} is cut in a different way. Which one is cut into ${w}?`, right, `Its ${n} parts are all the same size: ${w}.`, ws.map((s) => [s, `Its ${n} parts are not the same size, so they are not ${w}.`]));
}
/** "How many straight cuts through the middle make fourths of a pizza?" */
function cutsCount15(rnd: Rnd, level: Level, n: 2 | 4): Question {
  const t = pick(rnd, ["pizza", "pie"]), w = n === 2 ? "halves" : "fourths", m = n === 2 ? 1 : 2;
  return numQ(level, `How many straight cuts through the middle make ${w} of a round ${t}?`, m, [[n, `Each cut through the middle goes all the way across and makes 2 edges: ${m} ${m === 1 ? "cut makes" : "cuts make"} ${n} parts.`], [m + 1, `${m + 1} cuts through the middle make ${2 * m + 2} parts, not ${n}.`], [n + 1, `Each cut through the middle goes all the way across: ${m} ${m === 1 ? "cut is" : "cuts are"} enough.`], [0, `With no cut the ${t} is still whole.`]],
    `${m}. ${m === 1 ? "One cut across the middle makes 2 halves." : "One cut across the middle, then one more across it at a square corner: 4 fourths."}`);
}
const RIGHT15 = (n: number) => [`Yes, ${n} equal`, "No, unequal", "No, triangles", "No, 3 parts"];
/** "Mia says this shape is cut into fourths. Is she right?" (triangles can be halves or fourths too). */
function isRight15(rnd: Rnd, level: Level, n: 2 | 4): Question {
  const N = pick(rnd, NAMES), w = n === 2 ? "halves" : "fourths", opts = RIGHT15(n), ans = pick(rnd, [opts[0], opts[0], opts[1], opts[3]]);
  let s: Share;
  if (ans === opts[0]) s = pick(rnd, [() => ({ shape: "rect", w: 4, h: 4, parts: n === 2 ? diag15(4, 4, int(rnd, 0, 1)) : cross15(4) } as Share), () => cut15(rnd, n === 2 ? "halves" : "fourths", formFor15(rnd, n === 2 ? "halves" : "fourths"))])();
  else s = cut15(rnd, ans === opts[1] ? (n === 2 ? "uneq2" : "uneq4") : "mix", formFor15(rnd, ans === opts[1] ? (n === 2 ? "uneq2" : "uneq4") : "mix"));
  const why: Record<string, string> = { [opts[0]]: `The ${n} parts are all the same size: they are ${w}, whatever their shape.`, "No, unequal": `The parts are not the same size, so they are not ${w}.`, "No, triangles": `Triangles can be ${w} too: what counts is that the parts are the same size.`, "No, 3 parts": `There are 3 parts, and they are not the same size: not ${w}.` };
  const wrong = (o: string) => (o === "No, triangles" ? why[o] : o === opts[0] ? `Look at the sizes: ${why[ans].charAt(0).toLowerCase()}${why[ans].slice(1)}` : `Count and compare the parts: ${why[ans].charAt(0).toLowerCase()}${why[ans].slice(1)}`);
  return textQ(level, `${N} says this shape is cut into ${w}. Is ${N} right?`, ans, opts.filter((o) => o !== ans).map((o) => [o, wrong(o)]), `${ans}. ${why[ans]}`, { pic: share15(s) });
}
/** "Ana cuts a rectangle into halves, then cuts one half into halves again. How many of the parts are fourths?" */
function mixQ15(rnd: Rnd, level: Level): Question {
  const N = pick(rnd, NAMES), form = pick(rnd, ["square", "wide", "circle"] as F15[]), s = cut15(rnd, "mix", form), t = form === "circle" ? "pizza" : form === "square" ? "square" : "rectangle";
  return numQ(level, `${N} cuts a ${t} into halves, then cuts one half into halves again. How many of the parts are fourths of the ${t}?`, 2,
    [[3, "There are 3 parts, but the big one is still a half, not a fourth."], [1, "Both small parts are fourths: half of a half is a fourth."], [4, "Only one half was cut again: the other is still one half."], [0, "Half of a half is a fourth: the 2 small parts are fourths."]],
    `2. The half that was cut again makes 2 fourths; the other part is still a half.`, { pic: share15(s) });
}
/** "Leo cuts a square into halves, then cuts each half into halves. What does he get?" */
function halveHalves15(rnd: Rnd, level: Level): Question {
  const N = pick(rnd, NAMES), t = pick(rnd, ["square", "circle", "rectangle", "pizza"]);
  return textQ(level, `${N} cuts a ${t} into halves, then cuts each half into halves. What does ${N} get?`, "4 fourths",
    [["2 halves", "Each half was cut again, so there are more than 2 parts."], ["3 parts", "Both halves were cut, not only one: 2 and 2 make 4 parts."], ["4 halves", "4 equal parts of a whole are fourths, not halves."]],
    `4 fourths. Each half becomes 2 equal parts: 4 equal parts of the ${t}, fourths.`);
}

// ---- 15-3: halves and fourths, more parts are smaller, different ways ----
/** "These two cakes are the same size. Which cake has more parts?" / smaller parts / bigger parts. */
function twoCakes15(rnd: Rnd, level: Level, ask: "more parts" | "smaller parts" | "bigger parts"): Question {
  const form = pick(rnd, ["circle", "wide"] as F15[]), [look, t] = pick(rnd, FOOD15[form]), h = { ...cut15(rnd, "halves", form), look }, f = { ...cut15(rnd, "fourths", form), look }, hFirst = rnd() < 0.5;
  const items = hFirst ? [h, f] : [f, h], fourthL = hFirst ? "B" : "A", halfL = hFirst ? "A" : "B", ans = ask === "bigger parts" ? `${t} ${halfL}` : `${t} ${fourthL}`;
  const other = ans.endsWith("A") ? `${t} B` : `${t} A`;
  return textQ(level, `These two ${pl15(t)} are the same size. Which ${t} has ${ask}?`, ans,
    [[other, ask === "more parts" ? `${other} has 2 parts and ${ans} has 4.` : ask === "smaller parts" ? `${other} is cut into halves: they are bigger than fourths.` : `${other} is cut into fourths: they are smaller than halves.`], ["the same", "One is cut into 2 equal parts, the other into 4: they are not the same."], ["Cannot tell", `The ${pl15(t)} are the same size, so you can compare their parts.`]],
    `${ans}. ${ask === "more parts" ? "4 equal parts are more than 2." : ask === "smaller parts" ? "The more equal parts a whole is cut into, the smaller each part: fourths are smaller than halves." : "Halves are bigger than fourths of the same whole."}`,
    { pic: { kind: "shares", items } });
}
/** "Kai cuts 3 pizzas into fourths. How many fourths are there?" */
function wholes15(rnd: Rnd, level: Level, n: 2 | 4, k: number): Question {
  const N = pick(rnd, NAMES), t = pick(rnd, THINGS15), w = n === 2 ? "halves" : "fourths", m = n * k;
  return numQ(level, `${N} cuts ${k} ${pl15(t)} into ${w}. How many ${w} are there?`, m, [[n, `${n} is for one ${t}; there are ${k}.`], [k, `${k} is the number of ${pl15(t)}; each one makes ${n} ${w}.`], [m + n, `Each ${t} makes ${n}: count ${n} for each of the ${k}.`], [m - 1, `Each ${t} makes ${n}: count ${n} for each of the ${k}.`], [n + k, `Do not add ${n} and ${k}: each of the ${k} ${pl15(t)} makes ${n} ${w}.`]],
    `${m}. Each ${t} makes ${n} ${w}: ${Array.from({ length: k }, (_, i) => n * (i + 1)).join(", ")}.`);
}
/** "The more equal parts you cut a shape into, the ___ each part is." */
function rule15(rnd: Rnd, level: Level): Question {
  const t = pick(rnd, ["shape", "pizza", "cake"]), fewer = rnd() < 0.5;
  const ans = fewer ? "bigger" : "smaller";
  return textQ(level, `The ${fewer ? "fewer" : "more"} equal parts you cut a ${t} into, the ___ each part is.`, ans,
    [[fewer ? "smaller" : "bigger", fewer ? "Halves are bigger than fourths of the same whole: fewer parts, bigger parts." : "Fourths are smaller than halves of the same whole: more parts, smaller parts."], ["the same", "Cut into more equal parts, each part gets smaller."], ["You cannot tell", "For the same whole you can tell: 4 equal parts are smaller than 2."]],
    `${ans}. ${fewer ? "2 equal parts of a whole are bigger than 4." : "4 equal parts of a whole are smaller than 2."}`);
}
/** "Here are 4 ways to cut a square. Which one does NOT make halves?" (3 right ways and one with unequal parts). */
function waysNot15(rnd: Rnd, level: Level, n: 2 | 4, form: Exclude<F15, "circle">): Question {
  const k: K15 = n === 2 ? "halves" : "fourths", un: K15 = n === 2 ? "uneq2" : "uneq4", ok = cuts15(rnd, k, form, 3), bad = cut15(rnd, un, form), w = n === 2 ? "halves" : "fourths";
  return pickShare15(rnd, level, `Here are 4 ways to cut a ${form === "square" ? "square" : "rectangle"}. Which one does NOT make ${w}?`, bad, `Its ${n} parts are not the same size, so they are not ${w}.`,
    ok.map((s) => [s, `Its ${n} parts are all the same size: this way makes ${w} too.`]));
}

// ---- 15-4: sharing stories ----
/** "4 friends share a pizza equally. What part does each friend get?" */
function share15Q(rnd: Rnd, level: Level, n: 2 | 4): Question {
  const t = pick(rnd, THINGS15), ans = n === 2 ? "one half" : "one fourth";
  return textQ(level, `${n} friends share a ${t} equally. What part of the ${t} does each friend get?`, ans,
    [[n === 2 ? "one fourth" : "one half", n === 2 ? "Shared by 2, the whole is cut into 2 equal parts: halves." : "Shared by 4, the whole is cut into 4 equal parts: fourths."], ["the whole", `The ${t} is shared: each gets one part, not the whole.`], ["two halves", "Two halves make the whole; each friend gets one part."]],
    `${ans}. ${n} friends, ${n} equal parts: each gets one ${n === 2 ? "half" : "fourth"}.`);
}
/** "Sam shares a sandwich equally with 3 friends. Into how many equal parts must Sam cut it?" */
function needCut15(rnd: Rnd, level: Level, friends: 1 | 3): Question {
  const N = pick(rnd, NAMES), t = pick(rnd, THINGS15), m = friends + 1;
  return numQ(level, `${N} shares a ${t} equally with ${friends} ${friends === 1 ? "friend" : "friends"}. Into how many equal parts must ${N} cut it?`, m,
    [[friends, `${N} eats some too: ${friends} ${friends === 1 ? "friend" : "friends"} and ${N} make ${m}.`], [m + 1, `Count the people: ${friends} and ${N} make ${m}, one part each.`], [m + 2, `Count the people: ${friends} and ${N} make ${m}, one part each.`], [2 * m, `One part for each person: ${m} parts.`]],
    `${m}. ${friends} ${friends === 1 ? "friend" : "friends"} and ${N}: ${m} people, ${m === 2 ? "2 halves" : "4 fourths"}.`);
}
/** "Mia cuts a pizza into fourths and eats 1 part. How many fourths are left?" (the eaten part drawn dashed). */
function leftParts15(rnd: Rnd, level: Level, eaten: number): Question {
  const N = pick(rnd, NAMES), form = pick(rnd, ["circle", "square", "wide"] as F15[]), [look, t] = pick(rnd, FOOD15[form]), s = cut15(rnd, "fourths", form), gone = shuffled(rnd, [0, 1, 2, 3]).slice(0, eaten), m = 4 - eaten;
  return numQ(level, `${N} cuts a ${t} into fourths and eats ${eaten} ${eaten === 1 ? "part" : "parts"}. How many fourths are left?`, m,
    [[eaten, `${eaten} ${eaten === 1 ? "is" : "are"} eaten; count the parts still there.`], [4, "4 is the whole; some parts are eaten."], [m + 1, `4 fourths take away ${eaten}: ${m}.`], [m - 1, `4 fourths take away ${eaten}: ${m}.`], [2, "Count the parts still there."]],
    `${m}. 4 fourths, ${eaten} eaten: ${m} ${m === 1 ? "fourth is" : "fourths are"} left.`, { pic: share15(s, { look, gone }) });
}
/** "A pizza is cut into fourths. Leo eats 1 fourth and Ana eats 2 fourths. What part of the pizza is left?" */
function whatLeft15(rnd: Rnd, level: Level): Question {
  const [A, B] = shuffled(rnd, NAMES), t = pick(rnd, THINGS15), [a, b] = pick(rnd, [[1, 2], [2, 1], [1, 3], [3, 1], [2, 2]]), left = 4 - a - b;
  const ans = left === 0 ? "nothing" : left === 1 ? "one fourth" : "one half";
  const fr = (x: number) => `${x} ${x === 1 ? "fourth" : "fourths"}`;
  return textQ(level, `A ${t} is cut into fourths. ${A} eats ${fr(a)} and ${B} eats ${fr(b)}. What part of the ${t} is left?`, ans,
    [["one fourth", `${fr(a)} and ${fr(b)} are ${fr(a + b)} eaten, so ${fr(left)} ${left === 1 ? "is" : "are"} left.`], ["one half", `${fr(a + b)} are eaten, so ${left ? fr(left) : "nothing"} ${left === 1 ? "is" : "are"} left.`], ["nothing", `Count the fourths eaten: ${a + b} of 4, so ${fr(left)} ${left === 1 ? "is" : "are"} left.`], ["the whole", `Some was eaten: ${fr(a + b)}.`]],
    `${ans}. ${fr(a + b)} eaten of 4: ${left === 0 ? "nothing is left" : left === 1 ? "1 fourth is left" : "2 fourths are left, one half of it"}.`);
}
/** "Kai has 2 sandwiches cut into halves. 3 children each eat a half. How many halves are left?" */
function sandwiches15(rnd: Rnd, level: Level): Question {
  const N = pick(rnd, NAMES), t = pick(rnd, THINGS15), n = pick(rnd, [2, 4]), k = int(rnd, 2, 3), w = n === 2 ? "halves" : "fourths", all = n * k, e = int(rnd, 2, all - 2), m = all - e;
  return numQ(level, `${N} has ${k} ${pl15(t)}, each cut into ${w}. ${e} children each eat one part. How many ${w} are left?`, m,
    [[all, `${all} is all the ${w}; ${e} were eaten.`], [k * n - k, `Each ${t} makes ${n} ${w}: ${all} in all, then take away the ${e} eaten.`], [m + 1, `${all} ${w} take away ${e}: ${m}.`], [m - 1, `${all} ${w} take away ${e}: ${m}.`], [e, `${e} were eaten; count the ${w} left.`]],
    `${m}. ${k} ${pl15(t)} make ${all} ${w}; ${e} eaten, ${m} left.`);
}

const T15 = {
  equalParts: (rnd: Rnd): Question[] => [howEqual15(rnd, "easy", ["halves", "uneq2"], true), pickEqual15(rnd, "easy", 2, false), howEqual15(rnd, "medium", ["fourths", "uneq4", "thirds"]), pickNot15(rnd, "medium", ["uneq2", "uneq4"]),
    pickEqual15(rnd, "hard", 4, true), again15(rnd, "hard", pick(rnd, [2, 4]))],
  identify: (rnd: Rnd): Question[] => [whatShaded15(rnd, "easy", ["half", "fourth"]), pickShaded15(rnd, "easy", "one half"), whatShaded15(rnd, "medium", ["fourth", "uneq", "whole"]), pickShaded15(rnd, "medium", "one fourth"),
    bigger15(rnd, "hard", "more"), bigger15(rnd, "hard", "less")],
  halves: (rnd: Rnd): Question[] => [isPart15(rnd, "easy", 2, ["square", "wide"]), cntWhole15(rnd, "easy", 2), whichPair15(rnd, "medium", 2), isPart15(rnd, "medium", 2, ["circle", "tall", "square"]), sameSize15(rnd, "hard", 2), cntMany15(rnd, "hard", 2, 6)],
  fourths: (rnd: Rnd): Question[] => [isPart15(rnd, "easy", 4, ["square", "wide"]), cntWhole15(rnd, "easy", 4), whichPair15(rnd, "medium", 4), isPart15(rnd, "medium", 4, ["circle", "tall", "square"]), sameSize15(rnd, "hard", 4), cntMany15(rnd, "hard", 4, 6)],
  makeHalves: (rnd: Rnd): Question[] => [cutPick15(rnd, "easy", 2, pick(rnd, ["square", "wide"])), cutsCount15(rnd, "easy", 2), cutPick15(rnd, "medium", 2, "circle"), isRight15(rnd, "medium", 2), mixQ15(rnd, "hard"), cutPick15(rnd, "hard", 2, "tall")],
  makeFourths: (rnd: Rnd): Question[] => [cutPick15(rnd, "easy", 4, "square"), cutsCount15(rnd, "easy", 4), halveHalves15(rnd, "medium"), cutPick15(rnd, "medium", 4, "circle"), isRight15(rnd, "hard", 4), cutPick15(rnd, "hard", 4, pick(rnd, ["wide", "tall"]))],
  makeHF: (rnd: Rnd): Question[] => [pickEqual15(rnd, "easy", 2, false, true), twoCakes15(rnd, "easy", "more parts"), pickEqual15(rnd, "medium", 4, false, true), twoCakes15(rnd, "medium", pick(rnd, ["smaller parts", "bigger parts"])), wholes15(rnd, "hard", pick(rnd, [2, 4]), int(rnd, 2, 3)), rule15(rnd, "hard")],
  differentWays: (rnd: Rnd): Question[] => [waysNot15(rnd, "easy", 2, "square"), cntMany15(rnd, "easy", 2, 4, "square"), waysNot15(rnd, "medium", 4, "square"), cntMany15(rnd, "medium", 4, 5, "square"), sameSize15(rnd, "hard", 4), waysNot15(rnd, "hard", 4, pick(rnd, ["wide", "tall"]))],
  stories: (rnd: Rnd): Question[] => [share15Q(rnd, "easy", 2), leftParts15(rnd, "easy", 1), share15Q(rnd, "medium", 4), needCut15(rnd, "medium", pick(rnd, [1, 3])), whatLeft15(rnd, "hard"), sandwiches15(rnd, "hard")],
};

const EQ15: IntroPart = { heading: "Equal parts", text: "Equal parts are all the same size. A shape cut into 2 equal parts is cut into halves; into 4 equal parts, fourths (also called quarters). Parts of different sizes are not halves or fourths, even when there are 2 or 4 of them." };
const WHOLE15: IntroPart = { heading: "The whole", text: "2 halves make the whole shape; 4 fourths make the whole shape. The more equal parts a shape is cut into, the smaller each part: a fourth is smaller than a half of the same shape." };
const WAYS15: IntroPart = { heading: "Different ways", text: "A square can be cut into halves straight down, straight across, or from corner to corner. The parts can be rectangles or triangles: what counts is that they are the same size." };
const I15 = {
  equalParts: [EQ15, { heading: "Look and compare", text: "To check equal parts, compare the sizes of the parts: the lines must cut the shape through the middle the same way. A cut that is off to one side makes a bigger part and a smaller part. Cutting each equal part into 2 equal parts again doubles the number of parts." }, ex("A window with 4 panes all the same size has **4 equal parts**.")],
  identify: [EQ15, { heading: "Naming the shaded part", text: "Count the equal parts, then the shaded parts. 2 equal parts, 1 shaded: one half. 4 equal parts, 1 shaded: one fourth. All shaded: the whole. If the parts are not equal, the shaded part is not a half or a fourth." }, WHOLE15],
  halves: [EQ15, { heading: "Halves", text: "A half is one of 2 equal parts. Halves can be rectangles, triangles or half circles: a cut corner to corner makes halves of a square too. Two halves of the same shape are always the same size." }, ex("A sandwich cut corner to corner gives **2 halves**, two triangles.")],
  fourths: [EQ15, { heading: "Fourths", text: "A fourth, or quarter, is one of 4 equal parts. Fourths can be 4 strips, 4 small squares, 4 triangles meeting in the middle, or 4 quarter circles. Fourths of the same shape are all the same size, whatever their shape." }, ex("A chocolate bar in 4 pieces all alike is cut into **fourths**.")],
  makeHalves: [EQ15, { heading: "Making halves", text: "To make halves, cut once through the middle: straight down, straight across, or corner to corner. A cut off to one side gives a big part and a small part. Cutting one half again gives a half and two fourths: the parts are not all equal." }, WAYS15],
  makeFourths: [EQ15, { heading: "Making fourths", text: "To make fourths, cut the shape into halves, then cut each half into halves. A circle needs two cuts through the middle that cross at a square corner. A rectangle can also be cut into 4 strips of the same width." }, ex("A pancake cut across, then across again the other way, makes **4 quarters**.")],
  makeHF: [EQ15, WHOLE15, ex("3 waffles each cut into halves: 2, 4, 6, so **6** halves.")],
  differentWays: [EQ15, WAYS15, { heading: "Same size", text: "Fourths of a square can be strips, small squares or triangles. Each is still one fourth of the same square, so they are all the same size." }],
  stories: [EQ15, { heading: "Sharing", text: "To share equally, cut the whole into one part for each person: 2 people, halves; 4 people, fourths. Count yourself too when you share with friends. For what is left, count the parts not eaten." }, ex("2 brothers share a melon: each gets **one half**.")],
};

/** The chapters of Topic 15, in course order. */
export const CHAPTERS: GkChapter[] = [
  C("15.1.1", I15.equalParts, T15.equalParts),
  C("15.2.1", I15.identify, T15.identify),
  C("15.2.2", I15.halves, T15.halves),
  C("15.2.3", I15.fourths, T15.fourths),
  C("15.2.4", I15.makeHalves, T15.makeHalves),
  C("15.2.5", I15.makeFourths, T15.makeFourths),
  C("15.3.1", I15.makeHF, T15.makeHF),
  C("15.3.2", I15.differentWays, T15.differentWays),
  C("15.4.1", I15.stories, T15.stories),
];
