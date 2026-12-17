// Math mode M9, Grade 4 Topic 9
// ==== Topic 9: Understand Addition and Subtraction of Fractions. Grade 3 Topic 17 adds two fractions with the same
// bottom number on one strip (the sum less than 1), adds unit fractions and splits a fraction into two parts. Topic 9
// goes further (Common Core 4.NF.B.3a-d): adding AND subtracting fractions with the same bottom number on strips, number
// lines, area and circle models (picked from four models, read from a model, an equation read from a model), sums past
// 1 written as fractions and as mixed numbers, three addends, a missing addend first or in the middle, the missing start
// of a subtraction, taking away from 1 and from fractions past 1; splitting fractions into three parts, many ways, with
// wholes (1 3/8 = 8/8 + 3/8); mixed numbers read from bars and number lines, written as fractions and back; adding and
// subtracting mixed numbers with models and without, with and without renaming a whole (regrouping), breaking apart to
// make a whole; word problems with fractions and mixed numbers, and recipes. Only the recipes have measurement units: a
// Metric version (liter, kilogram) and a US version (cup), each with its own numbers. The bottom numbers are those of
// Grade 4 (3, 4, 5, 6, 8, 10, 12); the introductions use sevenths and ninths, so they never answer a question. The wrong
// answers are the slips: adding the bottom numbers, the other operation, one part too many or too few, the part taken
// away for the part left, a whole left out or not renamed, the smaller fraction taken from the larger. ====
import { ex, type GkChapter, int, type Opt, pick, pickOne, type Rnd, shuffled } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import { textQ } from "../g1";
import { circleS, gridS } from "../g3/t12";
import type { CountPic, Share } from "../../render/art-count";
import type { FBar } from "../../render/art-frac";
import { C, type Gen, nqC, Q6, re, type TCand, who } from "./shared";

const I = (heading: string, text: string, e: string): IntroPart[] => [{ heading, text }, ex(e)];

// ---- the introductions never answer: no fraction written in one is in a question or an answer ----
const BAN: string[] = [];
const hit = (q: Question) => BAN.some((e) => new RegExp(`(?:^|[^\\d/])${e}(?![\\d/])`).test(`${q.question} | ${q.answer}`));
const G = (g: Gen): Gen => (rnd, level) => re(() => { const q = g(rnd, level); return hit(q) ? undefined : q; });
const Q = (...f: Gen[]) => Q6(...f.map(G));

// ---- fractions and mixed numbers, counted in parts of n ----
type R = [number, number];
const f = (t: number, n: number) => `${t}/${n}`;
/** t parts of n as a mixed number: "2 3/8", "3", "5/8" (never simplified: the bottom number stays n). */
const mx = (t: number, n: number) => { const w = Math.floor(t / n), r = t % n; return r ? (w ? `${w} ${r}/${n}` : `${r}/${n}`) : `${w}`; };
const T = (t: number, n: number, m: boolean) => (m ? mx(t, n) : f(t, n));
const rv = (s: string): R | undefined => {
  let m = /^(\d+) (\d+)\/(\d+)$/.exec(s);
  if (m) return +m[3] ? [+m[1] * +m[3] + +m[2], +m[3]] : undefined;
  m = /^(\d+)\/(\d+)$/.exec(s);
  if (m) return +m[2] ? [+m[1], +m[2]] : undefined;
  m = /^(\d+)$/.exec(s);
  return m ? [+m[1], 1] : undefined;
};
const sameV = (x: R, y: R) => x[0] * y[1] === y[0] * x[1];
const PT = (k: number) => `${k} ${k === 1 ? "part" : "parts"}`;
const rng = (a: number, b: number) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i);
const two = (rnd: Rnd) => { const a = who(rnd); return [a, re(() => { const b = who(rnd); return b !== a ? b : undefined; })]; };

/** A question with fraction or mixed-number answers: the slips that are numbers, none equal in size to the answer or to
 * another slip, none 0; each correction ends with the worked answer. */
function fq(level: Level, question: string, answer: string, cands: TCand[], why: string, extra: Partial<Question> = {}): Question {
  const seen: R[] = [rv(answer)!], out: TCand[] = [];
  for (const [o, t] of cands) {
    const v = rv(o);
    if (!v || v[0] <= 0 || seen.some((s) => sameV(s, v))) continue;
    seen.push(v); out.push([o, `${t} ${why}`]);
  }
  return textQ(level, question, answer, out, `${answer}. ${why}`, extra);
}
/** A question with text answers (equations, sums, letters): the first three different slips. */
const tq = (level: Level, question: string, answer: string, cands: TCand[], why: string, extra: Partial<Question> = {}) =>
  textQ(level, question, answer, cands.filter(([o]) => o !== answer).map(([o, t]): TCand => [o, `${t} ${why}`]), `${answer}. ${why}`, extra);

// ---- the worked answers and the slips ----
const addWhy = (a: number, b: number, n: number) => { const s = a + b; return `${PT(a)} and ${PT(b)} more of the same size are ${PT(s)}: ${f(a, n)} + ${f(b, n)} = ${f(s, n)}${s > n && s % n ? `, which is ${mx(s, n)}` : s === n ? ", one whole" : ""}.`; };
const subWhy = (a: number, b: number, n: number) => { const d = a - b; return `${PT(a)} take away ${PT(b)} leave ${PT(d)}: ${f(a, n)} − ${f(b, n)} = ${f(d, n)}${d > n && d % n ? `, which is ${mx(d, n)}` : ""}.`; };
const addSlips = (a: number, b: number, n: number, m: boolean): TCand[] => {
  const s = a + b;
  return [
    [f(s, 2 * n), `Only the top numbers are added: the parts keep their size, so the bottom number stays ${n}.`],
    ...(m && s > n ? [[f(s % n, n), "That leaves out the whole."] as TCand, [mx(s + n, n), "That is one whole too many."] as TCand] : []),
    [T(Math.abs(a - b), n, m), "That subtracts; add the parts."],
    [T(s + 1, n, m), "That is one part too many."], [T(s - 1, n, m), "That is one part too few."],
    [T(s + 2, n, m), "That is two parts too many."], [T(s - 2, n, m), "That is two parts too few."],
  ];
};
const subSlips = (a: number, b: number, n: number, m: boolean): TCand[] => {
  const d = a - b;
  return [
    [T(a + b, n, m), "That adds; take the parts away."],
    [T(b, n, m), "That is the part taken away, not the part left."],
    [T(d + 1, n, m), "That is one part too many."], [T(d - 1, n, m), "That is one part too few."],
    [T(a, n, m), "Nothing is taken away there."], [T(d + 2, n, m), "That is two parts too many."], [T(d - 2, n, m), "That is two parts too few."],
  ];
};

// ---- pictures: strips (bars), number lines, area models, circle models ----
type Md = "bar" | "area" | "circle" | "line";
const MW: Record<Md, string> = { bar: "strip model", area: "area model", circle: "circle model", line: "number line" };
const GR: Record<number, [number, number]> = { 3: [3, 1], 4: [2, 2], 5: [5, 1], 6: [3, 2], 8: [4, 2], 10: [5, 2], 12: [6, 2] };
/** a/n then b/n added (a second color) or taken away (crossed out, or hops back on a number line). */
function pic(md: Md, n: number, a: number, b: number, add: boolean): CountPic {
  const top = add ? a + b : a;
  if (md === "bar") {
    const nb = Math.max(1, Math.ceil(top / n)), bars: FBar[] = [];
    for (let i = 0; i < nb; i++) {
      const lo = i * n, hi = lo + n, cl = (x: number) => Math.max(0, Math.min(n, x - lo)), k = cl(a), k2 = add ? cl(a + b) - k : 0, x = add ? 0 : Math.max(0, Math.min(a, hi) - Math.max(a - b, lo));
      bars.push({ n, k, ...(k2 ? { k2 } : {}), ...(x ? { x } : {}) });
    }
    return { kind: "fbar", bars };
  }
  if (md === "line") return { kind: "fline", n, to: Math.max(1, Math.ceil(top / n)), seg: [0, a], from: a, hops: b, ...(add ? {} : { back: true }) };
  const base: Share = md === "circle" ? circleS(n) : gridS(...GR[n]);
  const one = (lo: number): Share => {
    const k = Math.min(n, Math.max(0, a - lo));
    return { ...base, shade: rng(0, k), ...(add ? { shade2: rng(k, Math.min(n, Math.max(0, a + b - lo))) } : { cross: rng(Math.max(0, a - b - lo), k) }) } as Share;
  };
  return top <= n ? { kind: "share", s: one(0) } : { kind: "shares", items: [one(0), one(n)] };
}
const OP = (add: boolean) => (add ? "+" : "−");
const E2 = (a: number, b: number, n: number, add: boolean) => `${f(a, n)} ${OP(add)} ${f(b, n)}`;

/** Two fractions with bottom number n: a sum less than 1 or past 1 (not a whole), or a difference (from past 1). */
function pair(rnd: Rnd, add: boolean, over: boolean, ns: number[]): [number, number, number] {
  return re(() => {
    const n = pick(rnd, ns);
    if (add && !over) { const a = int(rnd, 1, n - 2), b = int(rnd, 1, n - 1 - a); return a !== b ? [a, b, n] : undefined; }
    if (add) { const a = int(rnd, 1, n - 1), b = int(rnd, 1, n - 1); return a !== b && a + b > n && (a + b) % n ? [a, b, n] : undefined; }
    if (!over) { const a = int(rnd, 3, n - 1), b = int(rnd, 1, a - 1); return b !== a - b ? [a, b, n] : undefined; }
    const a = int(rnd, n + 1, 2 * n - 1), b = int(rnd, 1, n - 1); return b !== a - b && (a - b) % n ? [a, b, n] : undefined;
  });
}
const DS = [5, 6, 8], DM = [8, 10, 12], DL = [3, 4, 5, 6];

// ---- 9-1, 9-4: pick the model ----
const pickM = (md: Md, add: boolean, over: boolean): Gen => (rnd, level) => re(() => {
  const [a, b, n] = pair(rnd, add, over, md === "line" && over ? DL : md === "line" ? [5, 6, 8] : over ? DL : DS);
  const ok = (x: number, y: number, m: number, ad: boolean) => x > 0 && y > 0 && (ad || y < x) && (md === "line" || md === "bar" || (ad ? x + y : x) <= m) && (!!GR[m]) && (ad ? x + y : x) <= 2 * m - 1;
  const lab = (x: number, y: number, m: number, ad: boolean) => `the ${MW[md]} of ${E2(x, y, m, ad)}`;
  const opt = (x: number, y: number, m: number, ad: boolean, why: string, good = false): Opt => ({ label: lab(x, y, m, ad), pic: pic(md, m, x, y, ad), ok: good, why });
  const what = add ? "added" : "taken away";
  const W: [number, number, number, boolean, string][] = [
    [a, b + 1, n, add, `It shows ${f(b + 1, n)} ${what}, one part too many.`],
    [a, b - 1, n, add, `It shows ${f(b - 1, n)} ${what}, one part too few.`],
    [a + 1, b, n, add, `It starts at ${f(a + 1, n)}, not ${f(a, n)}.`],
    [a - 1, b, n, add, `It starts at ${f(a - 1, n)}, not ${f(a, n)}.`],
    [a, b, n, !add, `It ${add ? "takes away" : "adds"} ${f(b, n)}; this ${add ? "adds" : "takes it away"}.`],
    [a, b, n === 3 ? 5 : n - 1, add, `Each whole is cut into ${n === 3 ? 5 : n - 1} parts, not ${n}.`],
    [a, b, n + 1, add, `Each whole is cut into ${n + 1} parts, not ${n}.`],
  ];
  const wr = shuffled(rnd, W.filter(([x, y, m, ad]) => ok(x, y, m, ad))).slice(0, 3).map(([x, y, m, ad, w]) => opt(x, y, m, ad, w));
  const why = add ? addWhy(a, b, n) : subWhy(a, b, n);
  return wr.length === 3 ? pickOne(rnd, level, `Which model shows ${E2(a, b, n, add)}?`, [opt(a, b, n, add, `It shows ${f(a, n)}, then ${f(b, n)} ${what}. ${why}`, true), ...wr]) : undefined;
});

// ---- read a model: the result, the equation ----
const FORM = (form: "" | "f" | "m") => (form === "m" ? " Write it as a mixed number." : form === "f" ? " Write it as a fraction." : "");
const sumM = (md: Md, add: boolean, ns: number[], over: boolean, form: "" | "f" | "m" = ""): Gen => (rnd, level) => {
  const [a, b, n] = re(() => { const p = pair(rnd, add, over, ns); return form !== "m" || (add ? p[0] + p[1] : p[0] - p[1]) > p[2] ? p : undefined; });
  const res = add ? a + b : a - b, m = form === "m";
  return fq(level, `Use the ${MW[md]}. What is ${E2(a, b, n, add)}?${FORM(form)}`, T(res, n, m), add ? addSlips(a, b, n, m) : subSlips(a, b, n, m), add ? addWhy(a, b, n) : subWhy(a, b, n), { pic: pic(md, n, a, b, add) });
};
const eqOf = (md: Md, add: boolean, over: boolean, ns: number[]): Gen => (rnd, level) => {
  const [a, b, n] = pair(rnd, add, over, ns), res = add ? a + b : a - b, E = E2(a, b, n, add), what = add ? "added" : "taken away";
  const cands: TCand[] = [
    [`${E2(a, b + 1, n, add)} = ${f(add ? res + 1 : res - 1, n)}`, `That is true, but the ${MW[md]} shows ${f(b, n)} ${what}, not ${f(b + 1, n)}.`],
    [`${E} = ${f(res + 1, n)}`, "That result is one part too many."],
    ...(add ? [[`${E} = ${f(res, 2 * n)}`, `Only the top numbers are added; the bottom number stays ${n}.`] as TCand] : [[`${E} = ${f(b, n)}`, "That is the part taken away, not the part left."] as TCand]),
    ...(a - b > 0 && add ? [[`${E2(a, b, n, false)} = ${f(a - b, n)}`, `That is true, but the ${MW[md]} adds; it does not take away.`] as TCand] : []),
    ...(!add ? [[`${E2(a, b, n, true)} = ${f(a + b, n)}`, `That is true, but the ${MW[md]} takes away; it does not add.`] as TCand] : []),
    [`${E} = ${f(res - 1, n)}`, "That result is one part too few."],
    ...(add ? [] : [[`${E} = ${f(a, n)}`, "Nothing is taken away there."] as TCand]),
    [`${E} = ${f(res + 2, n)}`, "That result is two parts too many."],
  ].filter(([o]) => !/ = (0|-)/.test(o)) as TCand[];
  return tq(level, `Which equation does the ${MW[md]} show?`, `${E} = ${f(res, n)}`, cands, add ? addWhy(a, b, n) : subWhy(a, b, n), { pic: pic(md, n, a, b, add) });
};

const eqAny = (md: Md, over: boolean, ns: number[]): Gen => (rnd, level) => eqOf(md, rnd() < 0.5, over, ns)(rnd, level);

// ---- 9-1: strips with three parts, another sum, a missing part, a point ----
const three: Gen = (rnd, level) => {
  const [a, b, c, n] = re((): number[] | undefined => { const n = pick(rnd, DM), a = int(rnd, 1, 4), b = int(rnd, 1, 4), c = int(rnd, 1, 4); return a + b + c <= n - 1 && a + b + c >= 5 ? [a, b, c, n] : undefined; }), s = a + b + c;
  const why = `${PT(a)}, ${PT(b)} and ${PT(c)} more are ${PT(s)}: ${f(s, n)}.`;
  return fq(level, `Use the strip model. What is ${f(a, n)} + ${f(b, n)} + ${f(c, n)}?`, f(s, n), [[f(s, 3 * n), `Only the top numbers are added: the bottom number stays ${n}.`], [f(a + b, n), `That leaves out ${f(c, n)}.`], [f(s + 1, n), "That is one part too many."], [f(s - 1, n), "That is one part too few."], [f(b + c, n), `That leaves out ${f(a, n)}.`]], why, { pic: { kind: "fbar", bars: [{ n, k: a, k2: b, k3: c }] } });
};
const sameTotal: Gen = (rnd, level) => {
  const [a, b, n, c] = re((): number[] | undefined => { const [a, b, n] = pair(rnd, true, false, DM), s = a + b, c = int(rnd, 1, s - 1); return s >= 5 && c !== a && c !== b && 2 * c !== s ? [a, b, n, c] : undefined; }), s = a + b, d = s - c;
  const why = `The model shows ${f(a, n)} + ${f(b, n)} = ${f(s, n)}. ${PT(c)} and ${PT(d)} are also ${PT(s)}: ${f(c, n)} + ${f(d, n)} = ${f(s, n)}.`;
  return tq(level, `The strip model shows ${f(a, n)} + ${f(b, n)}. Which other sum has the same total?`, `${f(c, n)} + ${f(d, n)}`, [
    [`${f(c, n)} + ${f(d + 1, n)}`, `That is ${f(s + 1, n)}, one part too many.`],
    ...(d > 1 ? [[`${f(c, n)} + ${f(d - 1, n)}`, `That is ${f(s - 1, n)}, one part too few.`] as TCand] : []),
    [`${f(a + 1, n)} + ${f(b + 1, n)}`, `That is ${f(s + 2, n)}, two parts too many.`],
    [`${f(c + 1, n)} + ${f(d + 1, n)}`, `That is ${f(s + 2, n)}, two parts too many.`],
  ], why, { pic: pic("bar", n, a, b, true) });
};
/** "Use the number line. 3/8 + ___ = 7/8. What is the missing fraction?" (the line shows the start and the end) */
const missM = (add: boolean | "any", ns: number[]): Gen => (rnd, level) => {
  const ad = add === "any" ? rnd() < 0.5 : add, [a, b, n] = pair(rnd, ad, false, ns), res = ad ? a + b : a - b;
  const q = ad ? `${f(a, n)} + ___ = ${f(res, n)}` : `${f(a, n)} − ___ = ${f(res, n)}`;
  const why = ad ? `From ${f(a, n)} to ${f(res, n)} is ${PT(b)}: ${f(a, n)} + ${f(b, n)} = ${f(res, n)}.` : `From ${f(a, n)} back to ${f(res, n)} is ${PT(b)}: ${f(a, n)} − ${f(b, n)} = ${f(res, n)}.`;
  return fq(level, `Use the number line. ${q}. What is the missing fraction?`, f(b, n), [[f(res, n), `${f(res, n)} is where the line ends, not the part ${ad ? "added" : "taken away"}.`], [f(a + res, n), "That adds the two fractions."], [f(b + 1, n), "That is one part too many."], [f(b - 1, n), "That is one part too few."], [f(a, n), `${f(a, n)} is where it starts.`], [f(b, 2 * n), `The bottom number stays ${n}.`]], why, { pic: { kind: "fline", n, to: 1, seg: [0, a], dot: res } });
};
const LET = "ABCD";
/** "Which point on the number line shows 2/6 + 3/6?" (four letters, each at least 2 parts from the others) */
const pointM = (add: boolean | "any", over: boolean): Gen => (rnd, level) => {
  const ad = add === "any" ? rnd() < 0.5 : add;
  const [a, b, n, ts] = re((): [number, number, number, number[]] | undefined => {
    const [a, b, n] = pair(rnd, ad, over, over ? DL : [5, 6, 8, 10]), res = ad ? a + b : a - b, to = over ? 2 : 1;
    const others = shuffled(rnd, [ad ? Math.abs(a - b) : a + b, a, b, res + 2, res - 2, res + 3, res - 3].filter((t) => t > 0 && t < n * to && t !== res));
    const ts = [res];
    for (const t of others) if (ts.length < 4 && ts.every((u) => Math.abs(u - t) >= 2)) ts.push(t);
    return ts.length === 4 ? [a, b, n, ts] : undefined;
  });
  const res = ad ? a + b : a - b, to = over || ts.some((t) => t > n) ? 2 : 1, sorted = [...ts].sort((x, y) => x - y), L = (t: number) => LET[sorted.indexOf(t)];
  const why = ad ? addWhy(a, b, n) : subWhy(a, b, n);
  const say = (t: number) => (t === a ? `Point ${L(t)} is at ${f(a, n)}, where you start.` : t === b ? `Point ${L(t)} is at ${f(b, n)}, the part ${ad ? "added" : "taken away"}.` : t === (ad ? Math.abs(a - b) : a + b) ? `Point ${L(t)} is at ${f(t, n)}: that ${ad ? "subtracts" : "adds"}.` : `Point ${L(t)} is at ${f(t, n)}, ${PT(Math.abs(t - res))} ${t > res ? "too far" : "too short"}.`);
  return tq(level, `Which point on the number line shows ${E2(a, b, n, ad)}?`, L(res), ts.slice(1).map((t): TCand => [L(t), say(t)]), `Point ${L(res)} is at ${f(res, n)}. ${why}`, { pic: { kind: "fline", n, to, pts: sorted.map((t): [number, string] => [t, L(t)]) } });
};
/** "Point P is at 7/8 and point Q is at 2/8. How far apart are they?" */
const apart: Gen = (rnd, level) => {
  const [a, b, n] = re((): [number, number, number] | undefined => { const n = pick(rnd, [5, 6, 8, 10]), a = int(rnd, 3, n - 1), b = int(rnd, 1, a - 2); return a - b !== b ? [a, b, n] : undefined; });
  const why = `From ${f(b, n)} to ${f(a, n)} is ${PT(a - b)}: ${f(a, n)} − ${f(b, n)} = ${f(a - b, n)}.`;
  return fq(level, `Point P is at ${f(a, n)} and point Q is at ${f(b, n)}. How far apart are they?`, f(a - b, n), [[f(a + b, n), "That adds; find the difference."], [f(b, n), "That is where Q is."], [f(a - b + 1, n), "That counts the ticks, not the spaces: one too many."], [f(a - b - 1, n), "That is one part too few."], [f(a, n), "That is where P is."]], why, { pic: { kind: "fline", n, to: 1, pts: [[b, "Q"], [a, "P"]] } });
};

// ---- 9-1, 9-4: area models: how much more to one whole, two models ----
const toWhole: Gen = (rnd, level) => {
  const [a, b, n] = pair(rnd, true, false, DM), s = a + b, why = `${f(a, n)} + ${f(b, n)} = ${f(s, n)} is shaded. One whole is ${f(n, n)}, so ${PT(n - s)} more: ${f(n - s, n)}.`;
  return fq(level, "Use the area model. How much more must be shaded to make one whole?", f(n - s, n), [[f(s, n), "That is the shaded part."], [f(n - a, n), `That leaves out the ${f(b, n)} shaded in the second color.`], [f(n - s + 1, n), "That is one part too many."], [f(n - s - 1, n), "That is one part too few."], [f(n - b, n), `That leaves out the ${f(a, n)} shaded in the first color.`], [f(n - s + 2, n), "That is two parts too many."], [f(n - s, 2 * n), `The bottom number stays ${n}.`]], why, { pic: pic("area", n, a, b, true) });
};
/** Two area models of the same size, the sum past one whole. */
const twoArea = (form: "f" | "m"): Gen => (rnd, level) => {
  const [a, b, n] = pair(rnd, true, true, [4, 6, 8]);
  return fq(level, `Use the two area models. What is ${f(a, n)} + ${f(b, n)}?${FORM(form)}`, T(a + b, n, form === "m"), addSlips(a, b, n, form === "m"), addWhy(a, b, n), { pic: { kind: "shares", items: [a, b].map((k) => ({ ...gridS(...GR[n]), shade: rng(0, k) } as Share)) } });
};
/** "Use the strip model. What is 1 − 3/8?" (a whole strip, parts crossed out) */
const fromWhole = (md: Md): Gen => (rnd, level) => {
  const n = pick(rnd, DM), b = re(() => { const b = int(rnd, 2, n - 2); return 2 * b !== n ? b : undefined; }), why = `One whole is ${f(n, n)}: ${f(n, n)} − ${f(b, n)} = ${f(n - b, n)}.`;
  return fq(level, `Use the ${MW[md]}. What is 1 − ${f(b, n)}?`, f(n - b, n), [[f(b, n), "That is the part taken away, not the part left."], [f(n - b + 1, n), "That is one part too many."], [f(n - b - 1, n), "That is one part too few."], [f(n + b, n), "That adds; take the parts away."], [f(n - b, 2 * n), `The bottom number stays ${n}.`]], why, { pic: pic(md, n, n, b, false) });
};
/** "The strips show 7/8 and 3/8. How much greater is 7/8 than 3/8?" */
const cmpBars: Gen = (rnd, level) => {
  const [a, b, n] = pair(rnd, false, false, DM);
  const why = `The first strip has ${PT(a - b)} more: ${f(a, n)} − ${f(b, n)} = ${f(a - b, n)}.`;
  return fq(level, `The strips show ${f(a, n)} and ${f(b, n)}. How much greater is ${f(a, n)} than ${f(b, n)}?`, f(a - b, n), [[f(a + b, n), "That adds; find the difference."], [f(b, n), "That is the shorter strip."], [f(a - b + 1, n), "That is one part too many."], [f(a - b - 1, n), "That is one part too few."], [f(n - a, n), "That is the white part of the first strip."], [f(a, n), "That is the longer strip."], [f(a - b + 2, n), "That is two parts too many."]], why, { pic: { kind: "fbar", bars: [{ n, k: a }, { n, k: b }] } });
};
/** "Models A and B are the same size. How much more is shaded in A than in B?" */
const cmpArea: Gen = (rnd, level) => {
  const [a, b, n] = pair(rnd, false, false, [6, 8, 10, 12]);
  const why = `A shows ${f(a, n)} and B shows ${f(b, n)}: ${f(a, n)} − ${f(b, n)} = ${f(a - b, n)}.`;
  return fq(level, "Models A and B are the same size. How much more is shaded in A than in B?", f(a - b, n), [[f(a + b, n), "That adds; find the difference."], [f(b, n), "That is the shaded part of B."], [f(a - b + 1, n), "That is one part too many."], [f(a - b - 1, n), "That is one part too few."], [f(a, n), "That is the shaded part of A."]], why, { pic: { kind: "shares", items: [a, b].map((k) => ({ ...gridS(...GR[n]), shade: rng(0, k) } as Share)) } });
};

// ---- 9-2: decompose ----
const sumT = (ks: number[], n: number) => ks.map((k) => f(k, n)).join(" + ");
const dec3Blank: Gen = (rnd, level) => {
  const [k, a, b, n] = re((): number[] | undefined => { const n = pick(rnd, DM), k = int(rnd, 5, n - 1), a = int(rnd, 1, k - 3), b = int(rnd, 1, k - 1 - a); return a !== b ? [k, a, b, n] : undefined; }), c = k - a - b;
  const why = `${PT(k)} are ${PT(a)}, ${PT(b)} and ${PT(c)}: ${f(k, n)} = ${sumT([a, b, c], n)}.`;
  return fq(level, `${f(k, n)} = ${f(a, n)} + ${f(b, n)} + ___. What is the missing fraction?`, f(c, n), [[f(k - a, n), `That takes away only ${f(a, n)}.`], [f(k - b, n), `That takes away only ${f(b, n)}.`], [f(c + 1, n), "That is one part too many."], [f(c - 1, n), "That is one part too few."], [f(a + b, n), "That adds the two parts you have."], [f(k, n), `${f(k, n)} is the whole sum.`], [f(c + 2, n), "That is two parts too many."]], why);
};
const decWhich3: Gen = (rnd, level) => {
  const [a, b, c, n] = re((): number[] | undefined => { const n = pick(rnd, DM), a = int(rnd, 1, 4), b = int(rnd, 1, 4), c = int(rnd, 2, 4); return a + b + c <= n - 1 && new Set([a, b, c]).size === 3 ? [a, b, c, n] : undefined; }), k = a + b + c;
  const why = `${f(k, n)} is ${PT(k)}: ${sumT([a, b, c], n)} = ${f(k, n)}.`;
  return tq(level, `Which sum is equal to ${f(k, n)}?`, sumT([a, b, c], n), [[sumT([a, b, c + 1], n), `That is ${f(k + 1, n)}.`], [sumT([a, b, c - 1], n), `That is ${f(k - 1, n)}.`], [sumT([a + 1, b + 1, c], n), `That is ${f(k + 2, n)}.`], [sumT([a, b, k], n), `That is ${f(a + b + k, n)}: ${f(k, n)} is the whole sum, not a part.`]], why);
};
const decMixedWhich: Gen = (rnd, level) => {
  const n = pick(rnd, [3, 4, 5, 6, 8]), w = int(rnd, 1, 2), r = int(rnd, 1, n - 2), wh = Array.from({ length: w }, () => f(n, n));
  const R0 = [...wh, f(r, n)].join(" + "), why = `Each whole is ${f(n, n)}: ${mx(w * n + r, n)} = ${R0}.`;
  return tq(level, `Which sum is equal to ${mx(w * n + r, n)}?`, R0, [[[...wh.map(() => f(1, n)), f(r, n)].join(" + "), `One whole is ${f(n, n)}, not ${f(1, n)}.`], [[...wh, f(r + 1, n)].join(" + "), "That is one part too many."], [w === 2 ? `${f(n, n)} + ${f(r, n)}` : `${f(n, n)} + ${f(n, n)} + ${f(r, n)}`, w === 2 ? "That has only one whole." : "That has two wholes."], [`${f(w, n)} + ${f(r, n)}`, `The ${w === 1 ? "whole" : "wholes"} must be ${f(n, n)} each.`]], why);
};
const decImpBlank: Gen = (rnd, level) => {
  const n = pick(rnd, DM), k = int(rnd, n + 1, 2 * n - 2), why = `${PT(k)} are ${PT(n)} (one whole) and ${PT(k - n)}: ${f(k, n)} = ${f(n, n)} + ${f(k - n, n)}.`;
  return fq(level, `${f(k, n)} = ${f(n, n)} + ___. What is the missing fraction?`, f(k - n, n), [[f(k + n, n), "That adds; find the part that is missing."], [f(2 * n - k, n), "That is what makes the next whole."], [f(k - n + 1, n), "That is one part too many."], [f(k - n - 1, n), "That is one part too few."], [f(k, n), `${f(k, n)} is the whole sum.`]], why);
};
const decMixedBlank: Gen = (rnd, level) => {
  const [k, a, n] = re((): number[] | undefined => { const n = pick(rnd, DM), k = int(rnd, n + 2, 2 * n - 1), a = int(rnd, k - n + 1, n - 1); return k % n && a !== k - a ? [k, a, n] : undefined; }), b = k - a;
  const why = `${mx(k, n)} is ${f(k, n)}. ${f(k, n)} − ${f(a, n)} = ${f(b, n)}, so ${mx(k, n)} = ${f(a, n)} + ${f(b, n)}.`;
  return fq(level, `${mx(k, n)} = ${f(a, n)} + ___. What is the missing fraction?`, f(b, n), [[f(n - a, n), `That makes only one whole with ${f(a, n)}.`], [f(b + 1, n), "That is one part too many."], [f(b - 1, n), "That is one part too few."], [f(k + a, n), "That adds; find the part that is missing."], [f(b, 2 * n), `The bottom number stays ${n}.`]], why);
};
const decBars: Gen = (rnd, level) => {
  const n = pick(rnd, [3, 4, 5, 6]), r = int(rnd, 1, n - 1), R0 = `${f(n, n)} + ${f(r, n)}`, why = `One bar is all ${PT(n)}, ${f(n, n)}, and the next has ${PT(r)}: ${R0} = ${f(n + r, n)}.`;
  return tq(level, "Which sum is equal to the shaded parts?", R0, [[`${f(n, n)} + ${f(n - r, n)}`, "That counts the white parts of the second bar."], [`${f(1, n)} + ${f(r, n)}`, `A whole bar is ${f(n, n)}, not ${f(1, n)}.`], [`${f(n, n)} + ${f(r + 1, n)}`, "That is one part too many."], [`${f(n, n)} + ${f(r - 1, n)}`, "That is one part too few."], [`${f(n, n)} + ${f(n, n)} + ${f(r, n)}`, "There is only one whole bar."]].filter(([o]) => !o.endsWith(` 0/${n}`)) as TCand[], why, { pic: { kind: "fbar", bars: [{ n, k: n }, { n, k: r }] } });
};

// ---- 9-2: many ways ----
const splits = (k: number) => rng(1, Math.floor(k / 2) + 1).map((a) => [a, k - a]);
const decNot: Gen = (rnd, level) => {
  const n = pick(rnd, DM), k = int(rnd, 7, n - 1), ways = shuffled(rnd, splits(k)).slice(0, 3), a = int(rnd, 1, k - 2), bad = [a, k - a + pick(rnd, [1, -1])];
  const why = `Each true sum has ${PT(k)} in all; ${sumT(bad, n)} has ${PT(bad[0] + bad[1])}.`;
  return tq(level, `Which sum is NOT equal to ${f(k, n)}?`, sumT(bad, n), ways.map((w): TCand => [sumT(w, n), `${sumT(w, n)} is ${PT(k)}: it is equal.`]), why);
};
const decPair: Gen = (rnd, level) => {
  const n = pick(rnd, DM), k = int(rnd, 6, n - 1), [p, q, r] = shuffled(rnd, splits(k)).slice(0, 3), S = (w: number[]) => sumT(w, n), off = (w: number[], d: number) => [w[0], w[1] + d];
  const why = `${S(p)} and ${S(q)} each have ${PT(k)}: both are ${f(k, n)}.`;
  return tq(level, `Which two sums are both equal to ${f(k, n)}?`, `${S(p)} and ${S(q)}`, [[`${S(p)} and ${S(off(r, 1))}`, `${S(off(r, 1))} is ${f(k + 1, n)}.`], [`${S(off(p, -1))} and ${S(q)}`, `${S(off(p, -1))} is ${f(k - 1, n)}.`], [`${S(off(q, 1))} and ${S(off(r, -1))}`, "Neither sum has the right number of parts."]], why);
};
const decMid: Gen = (rnd, level) => {
  const [k, a, c, n] = re((): number[] | undefined => { const n = pick(rnd, DM), k = int(rnd, 6, n - 1), a = int(rnd, 1, k - 3), c = int(rnd, 1, k - 1 - a); return a !== c ? [k, a, c, n] : undefined; }), b = k - a - c;
  const why = `${f(a, n)} and ${f(c, n)} are ${PT(a + c)}; ${PT(k - a - c)} more make ${PT(k)}: ${f(k, n)} = ${sumT([a, b, c], n)}.`;
  return fq(level, `${f(k, n)} = ${f(a, n)} + ___ + ${f(c, n)}. What is the missing fraction?`, f(b, n), [[f(k - a, n), `That takes away only ${f(a, n)}.`], [f(k - c, n), `That takes away only ${f(c, n)}.`], [f(b + 1, n), "That is one part too many."], [f(b - 1, n), "That is one part too few."], [f(a + c, n), "That adds the two parts you have."], [f(k, n), `${f(k, n)} is the whole sum.`], [f(b + 2, n), "That is two parts too many."]], why);
};
const decNot3: Gen = (rnd, level) => {
  const n = pick(rnd, DM), k = int(rnd, 7, n - 1);
  const t3 = (): number[] => re(() => { const a = int(rnd, 1, k - 2), b = int(rnd, 1, k - 1 - a); return [a, b, k - a - b]; });
  const ways = re(() => { const w = [t3(), t3(), t3()], s = w.map((x) => x.join()); return new Set(s).size === 3 ? w : undefined; });
  const bad = re(() => { const w = t3(), d = pick(rnd, [1, -1]); w[2] += d; return w[2] > 0 ? w : undefined; });
  const why = `Each true sum has ${PT(k)} in all; ${sumT(bad, n)} has ${PT(bad[0] + bad[1] + bad[2])}.`;
  return tq(level, `Which sum is NOT equal to ${f(k, n)}?`, sumT(bad, n), ways.map((w): TCand => [sumT(w, n), `${sumT(w, n)} is ${PT(k)}: it is equal.`]), why);
};
const decMixedNot: Gen = (rnd, level) => {
  const n = pick(rnd, [4, 5, 6, 8, 10]), r = int(rnd, 2, n - 1), a = int(rnd, 1, r - 1), X = mx(2 * n + r, n);
  const bad = `1 ${f(a, n)} + ${f(r - a, n)}`, why = `${bad} is ${mx(n + r, n)}: it has one whole, and ${X} has two.`;
  return tq(level, `Which is NOT equal to ${X}?`, bad, [
    [`${f(n, n)} + ${f(n, n)} + ${f(r, n)}`, `Two wholes and ${f(r, n)} are ${X}: it is equal.`],
    [`1 ${f(a, n)} + 1 ${f(r - a, n)}`, `Two wholes and ${PT(r)} are ${X}: it is equal.`],
    [`1 ${f(r, n)} + ${f(n, n)}`, `One whole, ${f(r, n)} and one more whole are ${X}: it is equal.`],
    [f(2 * n + r, n), `${f(2 * n + r, n)} is ${X}: it is equal.`],
  ], why);
};
const decMixedRest: Gen = (rnd, level) => {
  const [n, w, r, a] = re((): number[] | undefined => { const n = pick(rnd, [4, 5, 6, 8]), w = int(rnd, 2, 4), r = int(rnd, 2, n - 1), a = int(rnd, 1, r - 1); return [n, w, r, a]; });
  const X = w * n + r, A = n + a, D = X - A, why = `Take the whole numbers: ${w} wholes minus 1 whole leave ${w - 1}. Take the parts: ${PT(r)} minus ${PT(a)} leave ${PT(r - a)}. So ${mx(X, n)} = ${mx(A, n)} + ${mx(D, n)}.`;
  return fq(level, `${mx(X, n)} = ${mx(A, n)} + ___. What is the missing mixed number?`, mx(D, n), [[mx(X + A, n), "That adds; find the part that is missing."], [mx(D - n, n), "That leaves out a whole."], [mx(D + n, n), "That is one whole too many."], [mx(D + 1, n), "That is one part too many."], [mx(D - 1, n), "That is one part too few."]], why);
};

// ---- 9-2: mixed numbers ----
const mnBars: Gen = (rnd, level) => {
  const n = pick(rnd, [3, 4, 5, 6, 8]), w = int(rnd, 1, 2), r = int(rnd, 1, n - 1), t = w * n + r, why = `${w === 1 ? "One bar is" : `${w} bars are`} all shaded: ${w} ${w === 1 ? "whole" : "wholes"}. The last bar has ${PT(r)} of ${n} shaded: ${f(r, n)}. So the bars show ${mx(t, n)}.`;
  return fq(level, "What mixed number do the bars show?", mx(t, n), [[f(r, n), "That leaves out the whole bars."], [mx(w * n + n - r, n), "That counts the white parts of the last bar."], [mx(t + n, n), "The last bar is not a whole."], [mx(t + 1, n), "That is one part too many."], [mx(t - 1, n), "That is one part too few."]], why, { pic: { kind: "fbar", bars: [...Array.from({ length: w }, (): FBar => ({ n, k: n })), { n, k: r }] } });
};
const mnWhich: Gen = (rnd, level) => {
  const n = pick(rnd, [3, 4, 5, 6, 8]), w = int(rnd, 2, 4), r = int(rnd, 1, n - 1), why = `A mixed number is a whole number and a fraction less than 1, like ${mx(w * n + r, n)}.`;
  return tq(level, "Which is a mixed number?", mx(w * n + r, n), [[f(w * n + r, n), `${f(w * n + r, n)} is a fraction greater than 1, written with one top and one bottom number.`], [f(r, n), `${f(r, n)} is a fraction less than 1, with no whole number.`], ...(r > 1 ? [[f(n, r), `${f(n, r)} is a fraction, with no whole number beside it.`] as TCand] : []), [String(w), `${w} is a whole number, with no fraction.`]], why);
};
const mnToMixed: Gen = (rnd, level) => {
  const n = pick(rnd, [3, 4, 5, 6, 8, 10]), t = re(() => { const t = int(rnd, n + 1, 3 * n - 1); return t % n ? t : undefined; }), w = Math.floor(t / n), r = t % n;
  const why = `${f(n, n)} is one whole. ${PT(t)} make ${w} ${w === 1 ? "whole" : "wholes"} (${PT(w * n)}) and ${PT(r)} more: ${mx(t, n)}.`;
  return fq(level, `Write ${f(t, n)} as a mixed number.`, mx(t, n), [[`${r} ${f(w, n)}`, "The whole number and the top number are swapped."], [mx(t - n, n), "That has one whole too few."], [mx(t + n, n), "That has one whole too many."], [mx(t + 1, n), "That is one part too many."], [mx(t - 1, n), "That is one part too few."]], why);
};
const mnToFrac: Gen = (rnd, level) => {
  const n = pick(rnd, [3, 4, 5, 6, 8, 10]), w = int(rnd, 1, 4), r = int(rnd, 1, n - 1), t = w * n + r;
  const why = `Each whole is ${f(n, n)}: ${w} ${w === 1 ? "whole is" : "wholes are"} ${PT(w * n)}, and ${PT(r)} more make ${PT(t)}: ${f(t, n)}.`;
  return fq(level, `Write ${mx(t, n)} as a fraction.`, f(t, n), [[f(w + r, n), "That adds the whole number to the top; each whole is n parts, not 1."], [f(r * n + w, n), "That multiplies the top number, not the whole number."], [f(t + 1, n), "That is one part too many."], [f(t - 1, n), "That is one part too few."], [f(t + n, n), "That counts one whole too many."]].map(([o, t2]): TCand => [o, t2.replace("n parts", `${n} parts`)]), why);
};
const mnDot: Gen = (rnd, level) => {
  const n = pick(rnd, DL), t = re(() => { const t = int(rnd, n + 1, 3 * n - 1); return t % n ? t : undefined; }), w = Math.floor(t / n), r = t % n;
  const why = `The dot is past ${w} and ${PT(r)} more, each whole cut into ${n}: ${mx(t, n)}.`;
  return fq(level, "What mixed number is at the dot?", mx(t, n), [[f(r, n), "That leaves out the wholes."], [mx(t + 1, n), "That counts the ticks, not the spaces: one too many."], [mx(t - 1, n), "That is one part too few."], [mx(t + n, n), "That is one whole too many."], [mx(t - n, n), "That is one whole too few."]], why, { pic: { kind: "fline", n, to: 3, dot: t } });
};
const mnBetween: Gen = (rnd, level) => {
  const n = pick(rnd, [3, 4, 5, 6, 8, 10]), t = re(() => { const t = int(rnd, n + 1, 5 * n - 1); return t % n && t % n !== Math.floor(t / n) ? t : undefined; }), w = Math.floor(t / n), r = t % n;
  const P = (x: number) => `${x} and ${x + 1}`, why = `${f(t, n)} = ${mx(t, n)}: more than ${w} and less than ${w + 1}.`;
  return tq(level, `${f(t, n)} is between which two whole numbers?`, P(w), [[P(w + 1), `${w + 1} wholes would be ${PT((w + 1) * n)}; ${f(t, n)} is less.`], [P(w - 1), `${f(t, n)} is past ${w}.`], [P(r), `That uses the parts left over, ${r}, as the whole number.`], [P(w + 2), `${f(t, n)} is less than ${w + 1}.`]].filter(([o]) => o !== P(w) && !o.startsWith("-")) as TCand[], why);
};

// ---- 9-3, 9-5, 9-6: numbers only ----
const addN = (ns: number[], over: boolean, form: "" | "f" | "m" = ""): Gen => (rnd, level) => {
  const [a, b, n] = pair(rnd, true, over, ns);
  return fq(level, `What is ${f(a, n)} + ${f(b, n)}?${FORM(form)}`, T(a + b, n, form === "m"), addSlips(a, b, n, form === "m"), addWhy(a, b, n));
};
const subN = (ns: number[], over: boolean, form: "" | "f" | "m" = ""): Gen => (rnd, level) => {
  const [a, b, n] = re(() => { const p = pair(rnd, false, over, ns); return form !== "m" || p[0] - p[1] > p[2] ? p : undefined; });
  return fq(level, `What is ${f(a, n)} − ${f(b, n)}?${FORM(form)}`, T(a - b, n, form === "m"), subSlips(a, b, n, form === "m"), subWhy(a, b, n));
};
const add3 = (over: boolean): Gen => (rnd, level) => {
  const [a, b, c, n] = re((): number[] | undefined => { const n = pick(rnd, over ? [4, 5, 6, 8] : DM), a = int(rnd, 1, n - 1), b = int(rnd, 1, n - 1), c = int(rnd, 1, n - 1), s = a + b + c; return new Set([a, b, c]).size === 3 && (over ? s > n && s % n !== 0 && s < 2 * n : s <= n - 1) ? [a, b, c, n] : undefined; }), s = a + b + c, m = over;
  const why = `${PT(a)}, ${PT(b)} and ${PT(c)} are ${PT(s)}: ${f(s, n)}${over ? ` = ${mx(s, n)}` : ""}.`;
  return fq(level, `What is ${f(a, n)} + ${f(b, n)} + ${f(c, n)}?${over ? FORM("m") : ""}`, T(s, n, m), [[f(s, 3 * n), `Only the top numbers are added: the bottom number stays ${n}.`], ...(over ? [[f(s - n, n), "That leaves out the whole."] as TCand] : []), [T(a + b, n, m), `That leaves out ${f(c, n)}.`], [T(s + 1, n, m), "That is one part too many."], [T(s - 1, n, m), "That is one part too few."], [T(s + n, n, m), "That is one whole too many."]], why);
};
const addFirst: Gen = (rnd, level) => {
  const [a, b, n] = pair(rnd, true, false, DM), s = a + b, why = `${f(s, n)} − ${f(b, n)} = ${f(a, n)}, so ${f(a, n)} + ${f(b, n)} = ${f(s, n)}.`;
  return fq(level, `___ + ${f(b, n)} = ${f(s, n)}. What is the missing fraction?`, f(a, n), [[f(s + b, n), "That adds; find the part that is missing."], [f(s, n), `${f(s, n)} is the sum.`], [f(a + 1, n), "That is one part too many."], [f(a - 1, n), "That is one part too few."], [f(a, 2 * n), `The bottom number stays ${n}.`]], why);
};
const fromOne: Gen = (rnd, level) => {
  const n = pick(rnd, DM), b = re(() => { const b = int(rnd, 2, n - 2); return 2 * b !== n ? b : undefined; }), why = `One whole is ${f(n, n)}: ${f(n, n)} − ${f(b, n)} = ${f(n - b, n)}.`;
  return fq(level, `What is 1 − ${f(b, n)}?`, f(n - b, n), [[f(b, n), "That is the part taken away, not the part left."], [f(1 + b, n), "One whole is not 1 part: it is all the parts."], [f(n - b + 1, n), "That is one part too many."], [f(n - b - 1, n), "That is one part too few."], [f(b - 1, n), `That takes 1 part from ${f(b, n)}.`]], why);
};
const subMiss: Gen = (rnd, level) => {
  const [a, b, n] = pair(rnd, false, false, DM), d = a - b, why = `${f(a, n)} − ${f(d, n)} = ${f(b, n)}: ${PT(d)} are taken away.`;
  return fq(level, `${f(a, n)} − ___ = ${f(b, n)}. What is the missing fraction?`, f(d, n), [[f(a + b, n), "That adds; find the part taken away."], [f(b, n), `${f(b, n)} is what is left.`], [f(d + 1, n), "That is one part too many."], [f(d - 1, n), "That is one part too few."], [f(a, n), `${f(a, n)} is the start.`]], why);
};
const subStart: Gen = (rnd, level) => {
  const [a, b, n] = pair(rnd, false, false, DM), d = a - b, why = `Add back what was taken away: ${f(d, n)} + ${f(b, n)} = ${f(a, n)}.`;
  return fq(level, `___ − ${f(b, n)} = ${f(d, n)}. What is the missing fraction?`, f(a, n), [[f(Math.abs(d - b), n), "That subtracts; add back the part taken away."], [f(a + 1, n), "That is one part too many."], [f(a - 1, n), "That is one part too few."], [f(a, 2 * n), `The bottom number stays ${n}.`], [f(d, n), `${f(d, n)} is what is left.`]], why);
};
/** "Which equation is true?": one true, three with a slip. */
const trueEq = (op: "+" | "−" | "any"): Gen => (rnd, level) => {
  const eqs = re(() => {
    const l = [0, 1, 2, 3].map(() => { const ad = op === "any" ? rnd() < 0.5 : op === "+"; return [ad, ...pair(rnd, ad, rnd() < 0.4, DM)] as [boolean, number, number, number]; });
    return new Set(l.map((x) => x.join())).size === 4 ? l : undefined;
  });
  const [ad, a, b, n] = eqs[0], R0 = `${E2(a, b, n, ad)} = ${f(ad ? a + b : a - b, n)}`;
  const bad = eqs.slice(1).map(([ad2, x, y, m], i): TCand => {
    const E = E2(x, y, m, ad2);
    if (ad2 && i === 0) return [`${E} = ${f(x + y, 2 * m)}`, `${E} = ${f(x + y, m)}: the bottom number stays ${m}.`];
    if (!ad2 && i === 0) return [`${E} = ${f(x + y, m)}`, `${E} = ${f(x - y, m)}: that equation adds.`];
    if (i === 1) return [`${E} = ${f((ad2 ? x + y : x - y) + 1, m)}`, `${E} = ${f(ad2 ? x + y : x - y, m)}: one part too many.`];
    const r = (ad2 ? x + y : x - y) - 1;
    return r > 0 ? [`${E} = ${f(r, m)}`, `${E} = ${f(r + 1, m)}: one part too few.`] : [`${E} = ${f(r + 2, m)}`, `${E} = ${f(r + 1, m)}: one part too many.`];
  });
  return tq(level, "Which equation is true?", R0, bad, ad ? addWhy(a, b, n) : subWhy(a, b, n));
};
/** "What is 3/8 + 4/8 − 2/8?" (left to right) */
const twoStep = (first: "+" | "−"): Gen => (rnd, level) => {
  const [a, b, c, n] = re((): number[] | undefined => { const n = pick(rnd, DM), a = int(rnd, 2, n - 1), b = int(rnd, 1, n - 1), c = int(rnd, 1, n - 1), m = first === "+" ? a + b : a - b, r = first === "+" ? m - c : m + c; return m > 0 && r > 0 && r < n && new Set([a, b, c]).size === 3 ? [a, b, c, n] : undefined; });
  const m = first === "+" ? a + b : a - b, r = first === "+" ? m - c : m + c, E = first === "+" ? `${f(a, n)} + ${f(b, n)} − ${f(c, n)}` : `${f(a, n)} − ${f(b, n)} + ${f(c, n)}`;
  const why = `Work from left to right: ${f(a, n)} ${first} ${f(b, n)} = ${f(m, n)}, then ${f(m, n)} ${first === "+" ? "−" : "+"} ${f(c, n)} = ${f(r, n)}.`;
  return fq(level, `What is ${E}?`, f(r, n), [[f(a + b + c, n), "That adds all three."], [f(first === "+" ? a - b + c : a - b - c, n), "That changes one of the signs."], [f(m, n), "That stops after the first step."], [f(r + 1, n), "That is one part too many."], [f(r - 1, n), "That is one part too few."], [f(r, 3 * n), `The bottom number stays ${n}.`]], why);
};
/** "Which has the greatest value?" (sums and differences) */
const greatest: Gen = (rnd, level) => {
  const n = pick(rnd, DM), l = re(() => {
    const l = [0, 1, 2, 3].map((i) => { const ad = i % 2 === 0; const [a, b] = pair(rnd, ad, false, [n]); return { e: E2(a, b, n, ad), v: ad ? a + b : a - b }; });
    return new Set(l.map((x) => x.v)).size === 4 && new Set(l.map((x) => x.e)).size === 4 ? l : undefined;
  });
  const s = [...l].sort((x, y) => y.v - x.v), why = s.map((x) => `${x.e} = ${f(x.v, n)}`).join("; ") + `. The greatest is ${f(s[0].v, n)}.`;
  return tq(level, "Which has the greatest value?", s[0].e, s.slice(1).map((x): TCand => [x.e, `${x.e} is only ${f(x.v, n)}.`]), why);
};

// ---- 9-7 to 9-9: mixed numbers ----
/** Two mixed numbers with bottom number n: a sum or a difference, with or without renaming a whole. */
function mpair(rnd: Rnd, add: boolean, reg: boolean, ns: number[], wmax = 3): [number, number, number] {
  return re(() => {
    const n = pick(rnd, ns), w1 = int(rnd, 1, wmax), w2 = int(rnd, add ? 1 : 0, add ? wmax : w1 - 1), r1 = int(rnd, 1, n - 1), r2 = int(rnd, 1, n - 1);
    if (add) return (reg ? r1 + r2 > n : r1 + r2 < n) && r1 !== r2 ? [w1 * n + r1, w2 * n + r2, n] : undefined;
    return (reg ? r1 < r2 : r1 > r2) && w1 > w2 && (w2 > 0 || !reg || w1 > 1) ? [w1 * n + r1, w2 * n + r2, n] : undefined;
  });
}
const M2 = (A: number, B: number, n: number, add: boolean) => `${mx(A, n)} ${OP(add)} ${mx(B, n)}`;
const mAddWhy = (A: number, B: number, n: number) => {
  const w = Math.floor(A / n) + Math.floor(B / n), r = (A % n) + (B % n);
  return `Add the wholes: ${w}. Add the parts: ${f(A % n, n)} + ${f(B % n, n)} = ${f(r, n)}${r >= n ? `, which is ${mx(r, n)}, so one more whole` : ""}. ${M2(A, B, n, true)} = ${mx(A + B, n)}.`;
};
const mSubWhy = (A: number, B: number, n: number) => {
  const reg = A % n < B % n;
  return `${reg ? `${f(A % n, n)} is less than ${f(B % n, n)}, so rename one whole: ${mx(A, n)} = ${Math.floor(A / n) - 1} ${f((A % n) + n, n)}. ` : ""}Subtract the parts, then the wholes: ${M2(A, B, n, false)} = ${mx(A - B, n)}.`;
};
const mAddSlips = (A: number, B: number, n: number): TCand[] => {
  const w = Math.floor(A / n) + Math.floor(B / n), r = (A % n) + (B % n);
  return [
    ...(r > n ? [[mx(A + B - n, n), "The parts make one more whole: add it to the wholes."] as TCand] : []),
    [`${w} ${f(r, 2 * n)}`, `Only the top numbers are added: the bottom number stays ${n}.`],
    [mx(A + B + n, n), "That is one whole too many."], [mx(A + B + 1, n), "That is one part too many."], [mx(A + B - 1, n), "That is one part too few."],
    [mx(Math.abs(A - B), n), "That subtracts; add."],
  ];
};
const mSubSlips = (A: number, B: number, n: number): TCand[] => {
  const wd = Math.floor(A / n) - Math.floor(B / n), r1 = A % n, r2 = B % n;
  return [
    ...(r1 < r2 ? [[mx(wd * n + r2 - r1, n), `That takes ${f(r1, n)} from ${f(r2, n)}; rename a whole instead.`] as TCand, [mx(A - B + n, n), "After renaming, the wholes are one less."] as TCand] : []),
    [mx(A + B, n), "That adds; subtract."], [mx(A - B + 1, n), "That is one part too many."], [mx(A - B - 1, n), "That is one part too few."], [mx(A - B + n, n), "That is one whole too many."],
  ];
};
/** Bars of a mixed-number sum or difference (at most 4 bars). */
const mixM = (add: boolean, reg: boolean): Gen => (rnd, level) => {
  const [A, B, n] = re(() => { const p = mpair(rnd, add, reg, [3, 4, 5, 6], 2); return (add ? p[0] + p[1] : p[0]) <= 4 * p[2] - 1 ? p : undefined; });
  return fq(level, `Use the bars. What is ${M2(A, B, n, add)}?`, mx(add ? A + B : A - B, n), add ? mAddSlips(A, B, n) : mSubSlips(A, B, n), add ? mAddWhy(A, B, n) : mSubWhy(A, B, n), { pic: pic("bar", n, A, B, add) });
};
const mixLine = (add: boolean): Gen => (rnd, level) => {
  const [A, B, n] = re(() => { const p = mpair(rnd, add, rnd() < 0.5, [3, 4], 2); return (add ? p[0] + p[1] : p[0]) <= 4 * p[2] - 1 && p[1] <= 8 ? p : undefined; });
  return fq(level, `Use the number line. What is ${M2(A, B, n, add)}?`, mx(add ? A + B : A - B, n), add ? mAddSlips(A, B, n) : mSubSlips(A, B, n), add ? mAddWhy(A, B, n) : mSubWhy(A, B, n), { pic: pic("line", n, A, B, add) });
};
const eqOfMix: Gen = (rnd, level) => {
  const add = rnd() < 0.5, [A, B, n] = re(() => { const p = mpair(rnd, add, true, [3, 4, 5, 6], 2); return (add ? p[0] + p[1] : p[0]) <= 4 * p[2] - 1 ? p : undefined; }), res = add ? A + B : A - B, E = M2(A, B, n, add);
  return tq(level, "Which equation do the bars show?", `${E} = ${mx(res, n)}`, [
    [`${E} = ${mx(res + n, n)}`, "That result has one whole too many."],
    [`${E} = ${mx(add ? res - n : res + 1, n)}`, add ? "The parts make one more whole." : "That result is one part too many."],
    ...(add && B >= A ? [] : [[`${M2(A, B, n, !add)} = ${mx(add ? A - B : A + B, n)}`, `That is true, but the bars ${add ? "add" : "take away"}.`] as TCand]),
    [`${E} = ${mx(res - 1, n)}`, "That result is one part too few."],
  ].filter(([o]) => !/ = 0$/.test(o)) as TCand[], add ? mAddWhy(A, B, n) : mSubWhy(A, B, n), { pic: pic("bar", n, A, B, add) });
};
const addMx = (reg: boolean, ns = [3, 4, 5, 6, 8, 10, 12]): Gen => (rnd, level) => {
  const [A, B, n] = mpair(rnd, true, reg, ns);
  return fq(level, `What is ${M2(A, B, n, true)}?`, mx(A + B, n), mAddSlips(A, B, n), mAddWhy(A, B, n));
};
const subMx = (reg: boolean, ns = [3, 4, 5, 6, 8, 10, 12], wmax = 3): Gen => (rnd, level) => {
  const [A, B, n] = mpair(rnd, false, reg, ns, wmax);
  return fq(level, `What is ${M2(A, B, n, false)}?`, mx(A - B, n), mSubSlips(A, B, n), mSubWhy(A, B, n));
};
/** "What is 2 3/8 + 4/8?" (a mixed number and a fraction) */
const addFracMx: Gen = (rnd, level) => {
  const [A, n, b] = re((): number[] | undefined => { const n = pick(rnd, DM), w = int(rnd, 1, 4), r = int(rnd, 1, n - 2), b = int(rnd, 1, n - 1 - r); return r !== b ? [w * n + r, n, b] : undefined; });
  return fq(level, `What is ${mx(A, n)} + ${f(b, n)}?`, mx(A + b, n), [[mx(A % n + b, n), "That leaves out the whole number."], [`${Math.floor(A / n)} ${f((A % n) + b, 2 * n)}`, `Only the top numbers are added: the bottom number stays ${n}.`], [mx(A + b + n, n), "That is one whole too many."], [mx(A + b + 1, n), "That is one part too many."], [mx(A + b - 1, n), "That is one part too few."], [mx(A - b, n), "That subtracts; add."]], mAddWhy(A, b, n));
};
/** "What is 4 − 1 3/8?" */
const subFromWhole: Gen = (rnd, level) => {
  const n = pick(rnd, [3, 4, 5, 6, 8, 10]), w = int(rnd, 2, 5), B = re(() => { const B = int(rnd, n + 1, (w - 1) * n + n - 1); return B % n && B < w * n ? B : undefined; }), A = w * n;
  const why = `Rename one whole: ${w} = ${w - 1} ${f(n, n)}. Then ${w - 1} ${f(n, n)} − ${mx(B, n)} = ${mx(A - B, n)}.`;
  return fq(level, `What is ${w} − ${mx(B, n)}?`, mx(A - B, n), [[mx(A - B + n, n), "After renaming, the wholes are one less."], [mx((w - Math.floor(B / n)) * n + (B % n), n), `That takes ${f(B % n, n)} away from nothing: rename a whole as ${f(n, n)}.`], [mx(A + B, n), "That adds; subtract."], [mx(A - B + 1, n), "That is one part too many."], [mx(A - B - 1, n), "That is one part too few."]], why);
};
/** "2 3/8 + ___ = 5 1/8. What is the missing mixed number?" (or a subtraction) */
const missMx = (add: boolean, where: "second" | "first" = "second"): Gen => (rnd, level) => {
  const [A, B, n] = mpair(rnd, add, true, [4, 5, 6, 8, 10]), res = add ? A + B : A - B;
  const q = add ? `${mx(A, n)} + ___ = ${mx(res, n)}` : where === "second" ? `${mx(A, n)} − ___ = ${mx(res, n)}` : `___ − ${mx(B, n)} = ${mx(res, n)}`;
  const ans = add || where === "second" ? B : A;
  const why = add ? `${mx(res, n)} − ${mx(A, n)} = ${mx(B, n)}. ${mSubWhy(res, A, n)}` : where === "second" ? `${mx(A, n)} − ${mx(res, n)} = ${mx(B, n)}. ${mSubWhy(A, res, n)}` : `Add back what was taken away: ${mx(res, n)} + ${mx(B, n)} = ${mx(A, n)}.`;
  return fq(level, `${q}. What is the missing mixed number?`, mx(ans, n), [[mx(add ? res + A : where === "second" ? A + res : res + B + n, n), add || where === "second" ? "That adds the two numbers you have." : "That is one whole too many."], [mx(ans + n, n), "That is one whole too many."], [mx(ans - n, n), "That is one whole too few."], [mx(ans + 1, n), "That is one part too many."], [mx(ans - 1, n), "That is one part too few."], [mx(where === "first" && !add ? Math.abs(res - B) : res, n), where === "first" && !add ? "That subtracts; add back the part taken away." : `${mx(res, n)} is the ${add ? "sum" : "difference"}.`]], why);
};
/** "What is 1 2/8 + 2 3/8 + 1 6/8?" */
const addMx3: Gen = (rnd, level) => {
  const [A, B, Cc, n] = re((): number[] | undefined => { const n = pick(rnd, [4, 5, 6, 8]), r = [int(rnd, 1, n - 1), int(rnd, 1, n - 1), int(rnd, 1, n - 1)], w = [int(rnd, 1, 2), int(rnd, 1, 2), int(rnd, 1, 2)], s = r[0] + r[1] + r[2]; return s > n && s % n && new Set(r).size === 3 ? [w[0] * n + r[0], w[1] * n + r[1], w[2] * n + r[2], n] : undefined; });
  const S = A + B + Cc, wh = Math.floor(A / n) + Math.floor(B / n) + Math.floor(Cc / n), rs = (A % n) + (B % n) + (Cc % n);
  const why = `Add the wholes: ${wh}. Add the parts: ${PT(rs)}, which is ${mx(rs, n)}. So the sum is ${mx(S, n)}.`;
  return fq(level, `What is ${mx(A, n)} + ${mx(B, n)} + ${mx(Cc, n)}?`, mx(S, n), [[mx(wh * n + (rs % n), n), "The parts make more wholes: add them to the wholes."], [mx(S + n, n), "That is one whole too many."], [mx(S + 1, n), "That is one part too many."], [mx(S - 1, n), "That is one part too few."], [mx(A + B, n), `That leaves out ${mx(Cc, n)}.`]], why);
};
const trueMx = (op: "+" | "−" | "any"): Gen => (rnd, level) => {
  const l = re(() => { const l = [0, 1, 2, 3].map(() => { const ad = op === "any" ? rnd() < 0.5 : op === "+"; return [ad, ...mpair(rnd, ad, true, [4, 5, 6, 8])] as [boolean, number, number, number]; }); return new Set(l.map((x) => x.join())).size === 4 ? l : undefined; });
  const [ad, A, B, n] = l[0], R0 = `${M2(A, B, n, ad)} = ${mx(ad ? A + B : A - B, n)}`;
  const bad = l.slice(1).map(([ad2, X, Y, m], i): TCand => {
    const E = M2(X, Y, m, ad2), res = ad2 ? X + Y : X - Y;
    if (i === 0) return ad2 ? [`${E} = ${mx(res - m, m)}`, `${E} = ${mx(res, m)}: the parts make one more whole.`] : [`${E} = ${mx(Math.floor(X / m) * m - Math.floor(Y / m) * m + (Y % m) - (X % m), m)}`, `${E} = ${mx(res, m)}: rename a whole instead of taking the smaller part from the larger.`];
    if (i === 1) return [`${E} = ${mx(res + m, m)}`, `${E} = ${mx(res, m)}: one whole too many.`];
    return [`${E} = ${mx(res + 1, m)}`, `${E} = ${mx(res, m)}: one part too many.`];
  });
  return tq(level, "Which equation is true?", R0, bad, ad ? mAddWhy(A, B, n) : mSubWhy(A, B, n));
};
/** "What is the first step to find 4 1/6 − 1 5/6?" */
const renameStep: Gen = (rnd, level) => {
  const [A, B, n] = re(() => { const p = mpair(rnd, false, true, [4, 5, 6, 8, 10]); return p[0] >= 2 * p[2] ? p : undefined; }), w = Math.floor(A / n), r = A % n, X = mx(A, n);
  const why = `${f(r, n)} is less than ${f(B % n, n)}, so rename one whole as ${f(n, n)}: ${X} = ${w - 1} ${f(r + n, n)}.`;
  return tq(level, `What is a good first step to find ${M2(A, B, n, false)}?`, `Rename ${X} as ${w - 1} ${f(r + n, n)}`, [
    [`Rename ${X} as ${w - 1} ${f(r + 1, n)}`, `${w - 1} ${f(r + 1, n)} is not equal to ${X}: one whole is ${f(n, n)}, not ${f(1, n)}.`],
    [`Take ${f(r, n)} from ${f(B % n, n)}`, "The part taken away must come from the first number."],
    [`Rename ${X} as ${w} ${f(r + n, n)}`, `${w} ${f(r + n, n)} is one whole more than ${X}.`],
    [`Add ${f(B % n, n)} to ${X}`, "That adds; this subtracts."],
  ], why);
};
/** "4 1/6 = 3 ___/6. What number goes in the blank?" */
const renameBlank: Gen = (rnd, level) => {
  const n = pick(rnd, [4, 5, 6, 8, 10, 12]), w = int(rnd, 2, 5), r = int(rnd, 1, n - 1), why = `One whole is ${f(n, n)}: ${PT(n)} and ${PT(r)} are ${PT(n + r)}.`;
  return nqC(level, `${mx(w * n + r, n)} = ${w - 1} ___/${n}. What number goes in the blank?`, n + r, [[r + 1, `${r + 1} adds 1 part, but one whole is ${PT(n)}. ${why}`], [r, `${w - 1} ${f(r, n)} is one whole less. ${why}`], [n, `That is the whole without the ${PT(r)}. ${why}`], [n + r + 1, `One part too many. ${why}`], [n + r - 1, `One part too few. ${why}`]], why, 1);
};
/** "What is 2 3/8 + 1 6/8 − 1 2/8?" */
const twoStepMx: Gen = (rnd, level) => {
  const [A, B, Cc, n] = re((): number[] | undefined => { const [A, B, n] = mpair(rnd, true, true, [4, 5, 6, 8]), Cc = int(rnd, n + 1, A + B - n - 1); return Cc % n ? [A, B, Cc, n] : undefined; }), S = A + B, D = S - Cc;
  const why = `Work from left to right: ${M2(A, B, n, true)} = ${mx(S, n)}, then ${mx(S, n)} − ${mx(Cc, n)} = ${mx(D, n)}.`;
  return fq(level, `What is ${M2(A, B, n, true)} − ${mx(Cc, n)}?`, mx(D, n), [[mx(S, n), "That stops after the first step."], [mx(S + Cc, n), "That adds all three."], [mx(D + n, n), "That is one whole too many."], [mx(D + 1, n), "That is one part too many."], [mx(D - 1, n), "That is one part too few."]], why);
};

// ---- 9-9: break apart ----
const baWhole: Gen = (rnd, level) => {
  const [a, b, n] = pair(rnd, true, true, DM), c = n - a, why = `${f(a, n)} + ${f(c, n)} = ${f(n, n)}, one whole. ${f(b, n)} is ${f(c, n)} + ${f(b - c, n)}, so ${f(b - c, n)} is left to add.`;
  return fq(level, `${f(a, n)} + ${f(b, n)} = ${f(a, n)} + ${f(c, n)} + ___. What is the missing fraction?`, f(b - c, n), [[f(b, n), `${f(c, n)} is already part of ${f(b, n)}.`], [f(c, n), `That uses ${f(c, n)} twice.`], [f(b - c + 1, n), "That is one part too many."], [f(b - c - 1, n), "That is one part too few."], [f(a + b, n), "That is the whole sum."], [f(a, n), `${f(a, n)} is already in the sum.`], [f(b - c + 2, n), "That is two parts too many."]], why);
};
const baSplit: Gen = (rnd, level) => {
  const n = pick(rnd, [3, 4, 5, 6, 8]), w = int(rnd, 2, 5), r = re(() => { const r = int(rnd, 1, n - 1); return r !== w && n - r !== r ? r : undefined; }), X = mx(w * n + r, n), why = `${X} is ${w} wholes and ${f(r, n)}: ${w} + ${f(r, n)}.`;
  return tq(level, `Which shows ${X} broken apart into a whole number and a fraction?`, `${w} + ${f(r, n)}`, [[`${r} + ${f(w, n)}`, "The whole number and the top number are swapped."], [`${w - 1} + ${f(r, n)}`, "That has one whole too few."], [`${w} + ${f(n - r, n)}`, "That uses the parts that are missing from a whole."], [`${w + 1} + ${f(r, n)}`, "That has one whole too many."]].filter(([o]) => o !== `${w} + ${f(r, n)}`) as TCand[], why);
};
const baParts: Gen = (rnd, level) => {
  const [A, B, n] = mpair(rnd, true, true, [4, 5, 6, 8]), w = Math.floor(A / n) + Math.floor(B / n), r = (A % n) + (B % n);
  const why = `Add the wholes: ${w}. Add the parts: ${f(A % n, n)} + ${f(B % n, n)} = ${f(r, n)}.`;
  return fq(level, `${M2(A, B, n, true)} = ${w} + ___. What is the missing fraction?`, f(r, n), [[f(r - n, n), "That leaves out the whole made by the parts."], [f(r, 2 * n), `Only the top numbers are added: the bottom number stays ${n}.`], [f(r + 1, n), "That is one part too many."], [f(r - 1, n), "That is one part too few."], [f(Math.abs((A % n) - (B % n)), n), "That subtracts the parts; add them."]], why);
};
const baSub: Gen = (rnd, level) => {
  const [A, b, n] = re((): number[] | undefined => { const n = pick(rnd, DM), w = int(rnd, 1, 5), r = int(rnd, 1, n - 2), b = int(rnd, r + 1, n - 1); return b - r !== r ? [w * n + r, b, n] : undefined; }), r = A % n;
  const why = `${f(b, n)} is ${f(r, n)} + ${f(b - r, n)}. Taking ${f(r, n)} from ${mx(A, n)} leaves ${Math.floor(A / n)}; then take ${f(b - r, n)} more.`;
  return fq(level, `${mx(A, n)} − ${f(b, n)} = ${mx(A, n)} − ${f(r, n)} − ___. What is the missing fraction?`, f(b - r, n), [[f(b, n), `${f(r, n)} is already taken away.`], [f(r, n), `That takes ${f(r, n)} away twice.`], [f(b - r + 1, n), "That is one part too many."], [f(b - r - 1, n), "That is one part too few."], [f(b + r, n), "That adds the parts; break apart instead."]], why);
};
const baWhich: Gen = (rnd, level) => {
  const [A, B, n] = re(() => { const p = mpair(rnd, true, true, [5, 6, 8, 10]); return p[1] % p[2] > p[2] - (p[0] % p[2]) + 1 ? p : undefined; }), c = n - (A % n), R0 = `${f(c, n)} + ${mx(B - c, n)}`;
  const why = `${f(A % n, n)} + ${f(c, n)} = ${f(n, n)} makes a whole, and ${f(c, n)} + ${mx(B - c, n)} is still ${mx(B, n)}.`;
  return tq(level, `Which way of breaking apart ${mx(B, n)} makes a whole with ${mx(A, n)}?`, R0, [
    [`${f(A % n, n)} + ${mx(B - (A % n), n)}`, `${f(A % n, n)} + ${f(A % n, n)} is not one whole.`],
    [`${f(c + 1, n)} + ${mx(B - c - 1, n)}`, `${f(A % n, n)} + ${f(c + 1, n)} is more than one whole.`],
    [`${f(c, n)} + ${mx(B - c + 1, n)}`, `That is not equal to ${mx(B, n)}: one part too many.`],
    [`${f(c, n)} + ${mx(B - c - 1, n)}`, `That is not equal to ${mx(B, n)}: one part too few.`],
  ].filter(([o]) => o !== R0) as TCand[], why);
};
const baSum: Gen = (rnd, level) => {
  const [A, B, n] = re(() => { const p = mpair(rnd, true, true, [5, 6, 8, 10]); return p[1] - (p[2] - (p[0] % p[2])) > p[2] ? p : undefined; }), c = n - (A % n), A2 = A + c, B2 = B - c;
  const why = `${f(c, n)} from ${mx(B, n)} makes ${mx(A, n)} a whole number, ${mx(A2, n)}. Then ${mx(A2, n)} + ${mx(B2, n)} = ${mx(A + B, n)}.`;
  return fq(level, `${M2(A, B, n, true)} = ${M2(A2, B2, n, true)} = ___. What is the missing mixed number?`, mx(A + B, n), mAddSlips(A, B, n), why);
};

// ---- 9-10: word problems (Grade 4's own story sentences; things, not units) ----
const wpAdd: Gen = (rnd, level) => {
  const [a, b, n] = pair(rnd, true, false, DM), [p, q] = two(rnd);
  return fq(level, `${p} paints ${f(a, n)} of a mural. ${q} paints ${f(b, n)} of the same mural. How much of the mural do they paint in all?`, f(a + b, n), addSlips(a, b, n, false), addWhy(a, b, n));
};
const wpSub: Gen = (rnd, level) => {
  const [a, b, n] = pair(rnd, false, false, DM), [p, q] = two(rnd);
  return fq(level, `${p} has ${f(a, n)} of a pan of cornbread. ${p} gives ${f(b, n)} of the pan to ${q}. How much of the pan does ${p} have now?`, f(a - b, n), subSlips(a, b, n, false), subWhy(a, b, n));
};
const wpMore: Gen = (rnd, level) => {
  const [a, b, n] = pair(rnd, false, false, DM), [p, q] = two(rnd);
  return fq(level, `${p} has read ${f(a, n)} of a book. ${q} has read ${f(b, n)} of the same book. How much more of the book has ${p} read?`, f(a - b, n), subSlips(a, b, n, false), `Compare by subtracting: ${subWhy(a, b, n)}`);
};
const wpOver: Gen = (rnd, level) => {
  const [a, b, n] = pair(rnd, true, true, [6, 8, 10, 12]), p = who(rnd);
  return fq(level, `${p}'s team eats ${f(a, n)} of a pizza at lunch and ${f(b, n)} of another pizza of the same size after the game. How many pizzas does the team eat in all?`, mx(a + b, n), addSlips(a, b, n, true), addWhy(a, b, n));
};
const wpTwo: Gen = (rnd, level) => {
  const [a, b, c, n] = re((): number[] | undefined => { const n = pick(rnd, DM), a = int(rnd, 4, n - 1), b = int(rnd, 1, a - 2), c = int(rnd, 1, a - b - 1); return b !== c ? [a, b, c, n] : undefined; }), p = who(rnd), L = a - b - c;
  const why = `${f(a, n)} − ${f(b, n)} = ${f(a - b, n)}, then ${f(a - b, n)} − ${f(c, n)} = ${f(L, n)}.`;
  return fq(level, `${p} has ${f(a, n)} of a bag of beads. ${p} uses ${f(b, n)} of the bag on Monday and ${f(c, n)} of the bag on Tuesday. How much of the bag is left?`, f(L, n), [[f(a - b, n), "That leaves out Tuesday."], [f(a - c, n), "That leaves out Monday."], [f(b + c, n), "That is what is used, not what is left."], [f(L + 1, n), "That is one part too many."], [f(L - 1, n), "That is one part too few."], [f(a, n), `${f(a, n)} is what ${p} had at first.`], [f(L + 2, n), "That is two parts too many."]], why);
};
const wpStart: Gen = (rnd, level) => {
  const [a, b, n] = pair(rnd, true, false, DM), p = who(rnd), why = `Add back what ${p} ate: ${f(b, n)} + ${f(a, n)} = ${f(a + b, n)}.`;
  return fq(level, `${p} eats ${f(a, n)} of a cake. Now ${f(b, n)} of the cake is left. How much of the cake was there before ${p} ate?`, f(a + b, n), [[f(Math.abs(b - a), n), "That subtracts; add back what was eaten."], [f(a + b, 2 * n), `The bottom number stays ${n}.`], [f(a + b + 1, n), "That is one part too many."], [f(a + b - 1, n), "That is one part too few."], [f(n - b, n), "That is the whole cake minus what is left."]], why);
};
const pies = (A: number, n: number) => mx(A, n);
const wmAdd = (reg: boolean): Gen => (rnd, level) => {
  const [A, B, n] = mpair(rnd, true, reg, [4, 5, 6, 8]);
  const q = reg ? `${who(rnd)}'s class eats ${pies(A, n)} pizzas on Monday and ${pies(B, n)} pizzas on Friday. How many pizzas does the class eat in all?` : `A bakery sells ${pies(A, n)} pies in the morning and ${pies(B, n)} pies in the afternoon. How many pies does it sell in all?`;
  return fq(level, q, mx(A + B, n), mAddSlips(A, B, n), mAddWhy(A, B, n));
};
const wmSub = (reg: boolean): Gen => (rnd, level) => {
  const [A, B, n] = re(() => { const p = mpair(rnd, false, reg, [4, 5, 6, 8]); return p[1] > p[2] ? p : undefined; }), p = who(rnd);
  const q = reg ? `There are ${mx(A, n)} cakes at a party. The guests eat ${mx(B, n)} cakes. How many cakes are left?` : `${p} has ${mx(A, n)} loaves of bread and gives ${mx(B, n)} loaves to a neighbor. How many loaves does ${p} have left?`;
  return fq(level, q, mx(A - B, n), mSubSlips(A, B, n), mSubWhy(A, B, n));
};
const wmMore: Gen = (rnd, level) => {
  const [A, B, n] = re(() => { const p = mpair(rnd, false, true, [4, 5, 6, 8]); return p[1] > p[2] ? p : undefined; }), [p, q] = two(rnd);
  return fq(level, `${p} bakes ${mx(A, n)} trays of muffins. ${q} bakes ${mx(B, n)} trays. How many more trays does ${p} bake?`, mx(A - B, n), mSubSlips(A, B, n), `Compare by subtracting. ${mSubWhy(A, B, n)}`);
};
const wmTwo: Gen = (rnd, level) => {
  const [A, B, Cc, n] = re((): number[] | undefined => { const n = pick(rnd, [4, 5, 6, 8]), A = int(rnd, 4 * n + 1, 6 * n - 1), B = int(rnd, n + 1, 2 * n - 1), Cc = int(rnd, n + 1, 2 * n - 1); return A % n && B % n && Cc % n && A - B - Cc > 0 && (A - B - Cc) % n && B !== Cc ? [A, B, Cc, n] : undefined; }), L = A - B - Cc;
  const why = `${mx(A, n)} − ${mx(B, n)} = ${mx(A - B, n)}, then ${mx(A - B, n)} − ${mx(Cc, n)} = ${mx(L, n)}.`;
  return fq(level, `A café has ${mx(A, n)} pies. It sells ${mx(B, n)} pies at lunch and ${mx(Cc, n)} pies at dinner. How many pies are left?`, mx(L, n), [[mx(A - B, n), "That leaves out dinner."], [mx(A - Cc, n), "That leaves out lunch."], [mx(B + Cc, n), "That is what is sold, not what is left."], [mx(L + n, n), "That is one whole too many."], [mx(L + 1, n), "That is one part too many."], [mx(L - 1, n), "That is one part too few."]], why);
};

// ---- 9-10: recipes (Metric and US, each with its own numbers; fractions in simplest form) ----
let US = false;
type Ing = { u: string; is: string[] };
const UNITS = (): Ing[] => (US ? [{ u: "cup", is: ["milk", "water", "flour", "sugar", "oats", "rice"] }] : [{ u: "liter", is: ["milk", "water", "juice", "cream"] }, { u: "kilogram", is: ["flour", "sugar", "rice", "oats"] }]);
const RN = [3, 4, 8];
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
/** an amount in a recipe is in simplest form: "2 1/2 liters", never "2 2/4" (the answers may not be) */
const simp = (t: number, n: number) => t % n === 0 || gcd(t % n, n) === 1;
const amt = (t: number, n: number, u: string) => `${mx(t, n)} ${t > n ? `${u}s` : u}`;
const ing = (rnd: Rnd) => { const g = pick(rnd, UNITS()); return { u: g.u, i: pick(rnd, g.is) }; };
const rpair = (rnd: Rnd, add: boolean, reg: boolean) => re(() => { const p = mpair(rnd, add, reg, RN); return (add || p[1] > p[2]) && simp(p[0], p[2]) && simp(p[1], p[2]) ? p : undefined; });
const rcAdd = (reg: boolean): Gen => (rnd, level) => {
  const [A, B, n] = rpair(rnd, true, reg), { u, i } = ing(rnd), p = who(rnd);
  return fq(level, `A recipe uses ${amt(A, n, u)} of ${i}. ${p} adds ${amt(B, n, u)} more ${i}. How many ${u}s of ${i} is that in all?`, mx(A + B, n), mAddSlips(A, B, n), mAddWhy(A, B, n));
};
const rcSub: Gen = (rnd, level) => {
  const [A, B, n] = rpair(rnd, false, false), { u, i } = ing(rnd), p = who(rnd);
  return fq(level, `${p} has ${amt(A, n, u)} of ${i} and uses ${amt(B, n, u)} in a recipe. How many ${u}s of ${i} are left?`, mx(A - B, n), mSubSlips(A, B, n), mSubWhy(A, B, n));
};
const rcNeed: Gen = (rnd, level) => {
  const [A, B, n] = rpair(rnd, false, true), { u, i } = ing(rnd), p = who(rnd);
  return fq(level, `A recipe needs ${amt(A, n, u)} of ${i}. ${p} has ${amt(B, n, u)}. How many more ${u}s of ${i} does ${p} need?`, mx(A - B, n), mSubSlips(A, B, n), `Subtract what ${p} has from what the recipe needs. ${mSubWhy(A, B, n)}`);
};
const rcDouble: Gen = (rnd, level) => {
  const [A, n] = re((): number[] | undefined => { const n = pick(rnd, RN), w = int(rnd, 1, 2), r = int(rnd, 1, n - 1), A = w * n + r; return 2 * r > n && simp(A, n) ? [A, n] : undefined; }), { u, i } = ing(rnd), p = who(rnd);
  return fq(level, `A recipe uses ${amt(A, n, u)} of ${i}. ${p} makes the recipe two times. How many ${u}s of ${i} does ${p} use?`, mx(2 * A, n), mAddSlips(A, A, n).filter(([o]) => o !== "0"), `Two times is ${mx(A, n)} + ${mx(A, n)}. ${mAddWhy(A, A, n)}`);
};
const rcLeft: Gen = (rnd, level) => {
  const [W, A, B, n] = re((): number[] | undefined => { const n = pick(rnd, RN), W = int(rnd, 3, 5), A = int(rnd, n + 1, 2 * n - 1), B = int(rnd, 1, n - 1), L = W * n - A - B; return L > 0 && L % n && (A + B) % n && simp(A, n) && simp(B, n) ? [W, A, B, n] : undefined; }), { u, i } = ing(rnd), p = who(rnd), L = W * n - A - B;
  const why = `${mx(A, n)} + ${f(B, n)} = ${mx(A + B, n)} ${A + B > n ? `${u}s` : u} are used. Rename: ${W} = ${W - 1} ${f(n, n)}. ${W} − ${mx(A + B, n)} = ${mx(L, n)}.`;
  return fq(level, `${p} has ${W} ${u}s of ${i}. One recipe uses ${amt(A, n, u)} and another uses ${amt(B, n, u)}. How many ${u}s of ${i} are left?`, mx(L, n), [[mx(W * n - A, n), "That leaves out the second recipe."], [mx(A + B, n), "That is what is used, not what is left."], [mx(L + n, n), "Renaming a whole leaves one whole less."], [mx(L + 1, n), "That is one part too many."], [mx(L - 1, n), "That is one part too few."]], why);
};

const T9 = {
  pa: Q(pickM("bar", true, false), pickM("area", true, false), pickM("line", true, false), eqOf("circle", true, false, [4, 5, 6, 8]), pickM("bar", true, true), pickM("line", true, true)),
  sa: Q(sumM("bar", true, DM, false), eqOf("bar", true, false, DS), sumM("bar", true, DL, true, "f"), sumM("bar", true, DL, true, "m"), three, sameTotal),
  la: Q(sumM("line", true, [5, 6, 8, 10], false), eqOf("line", true, false, [5, 6, 8]), sumM("line", true, DL, true, "f"), sumM("line", true, DL, true, "m"), missM(true, [6, 8, 10, 12]), pointM(true, true)),
  aa: Q(sumM("area", true, DM, false), eqOf("area", true, false, [6, 8, 10]), toWhole, sumM("circle", true, [5, 6, 8], false), twoArea("m"), twoArea("f")),
  dc: Q(dec3Blank, decWhich3, decMixedWhich, decImpBlank, decMixedBlank, decBars),
  dm: Q(decNot, decPair, decMid, decNot3, decMixedNot, decMixedRest),
  mn: Q(mnBars, mnWhich, mnToMixed, mnToFrac, mnDot, mnBetween),
  af: Q(addN(DM, false), add3(false), addN(DM, true, "m"), addFirst, add3(true), trueEq("+")),
  ps: Q(pickM("bar", false, false), pickM("area", false, false), pickM("line", false, false), eqOf("circle", false, false, [5, 6, 8]), pickM("bar", false, true), pickM("line", false, true)),
  ss: Q(sumM("bar", false, DM, false), eqOf("bar", false, false, DS), sumM("bar", false, DL, true, "f"), cmpBars, sumM("bar", false, DL, true, "m"), fromWhole("bar")),
  ls: Q(sumM("line", false, [5, 6, 8, 10], false), eqOf("line", false, false, [5, 6, 8]), sumM("line", false, DL, true, "f"), missM(false, [6, 8, 10, 12]), pointM(false, true), apart),
  as: Q(sumM("area", false, DM, false), eqOf("area", false, false, [6, 8, 10]), sumM("circle", false, [5, 6, 8], false), fromWhole("area"), cmpArea, sumM("area", false, [4, 6, 8], true, "m")),
  sf: Q(subN(DM, false), fromOne, subN(DM, true, "f"), subMiss, subStart, trueEq("−")),
  nl: Q(sumM("line", true, [8, 10, 12], false), sumM("line", false, [8, 10, 12], false), eqAny("line", true, DL), missM("any", [6, 8, 10, 12]), pointM("any", false), apart),
  as2: Q(addN([5, 6, 10, 12], false), subN([5, 6, 10, 12], false), twoStep("+"), twoStep("−"), greatest, trueEq("any")),
  mm: Q(mixM(true, false), mixM(false, false), mixM(true, true), mixM(false, true), mixLine(true), eqOfMix),
  am: Q(addMx(false), addFracMx, addMx(true), missMx(true), addMx3, trueMx("+")),
  sm: Q(subMx(false), subMx(false, DM, 2), subMx(true), subFromWhole, missMx(false, "first"), renameStep),
  m2: Q(addMx(true, DM), subMx(true, DM), renameBlank, missMx(false), twoStepMx, trueMx("any")),
  ba: Q(baWhole, baSplit, baParts, baSub, baWhich, baSum),
  wf: Q(wpAdd, wpSub, wpMore, wpOver, wpTwo, wpStart),
  wm: Q(wmAdd(false), wmSub(false), wmAdd(true), wmSub(true), wmMore, wmTwo),
  rc: Q(rcAdd(false), rcSub, rcAdd(true), rcNeed, rcDouble, rcLeft),
};

const T9I = {
  pa: I("Pick the model of a sum", "A model of 3/7 + 2/7 shows one whole cut into 7 equal parts. On a strip, 3 parts are shaded in one color and 2 more parts in a second color. On an area or circle model, the parts are shaded the same way. On a number line cut into sevenths, a stretch goes from 0 to 3/7 and then 2 hops of one part each land on 5/7. Check three things: the whole is cut into the right number of parts, the first fraction comes first, and the parts added are the second fraction. A model that adds 3 parts instead of 2 shows a different sum. A sum past 1 needs a second strip or a line past 1.", "4/7 + 5/7: 9 parts of sevenths, one strip full and 2 parts of the next."),
  sa: I("Add with strip models", "A strip cut into 9 equal parts shows ninths. To add 2/9 + 5/9, shade 2 parts, then 5 more parts in another color: 7 parts are shaded, so 2/9 + 5/9 = 7/9. The parts keep their size, so the bottom number stays 9; only the top numbers are added. Three fractions add the same way, with three colors. When the parts fill one strip and spill into a second, the sum is past 1: 6/9 + 5/9 = 11/9, one whole strip and 2 parts more, so 11/9 = 1 2/9. Another pair of fractions with the same total parts gives the same sum: 3/9 + 4/9 is also 7/9.", "4/9 + 3/9 + 1/9: shade 4, 3 and 1 parts; 8 parts in all."),
  la: I("Add on number lines", "A number line from 0 to 1 cut into 9 equal parts shows ninths. To add 4/9 + 3/9, start at 4/9 and make 3 hops of one part each: you land on 7/9. Count the hops, not the ticks. A line from 0 to 2 shows sums past 1: 7/9 + 5/9 lands 3 parts past 1, so the sum is 12/9, or 1 3/9 as a mixed number. To find a missing part, count the parts from the start to the end: from 2/9 to 8/9 is 6 parts, so 2/9 + 6/9 = 8/9. A point lands where the hops end, not where they start.", "On a line of sevenths: 2/7 and 4 hops land on 6/7."),
  aa: I("Add with area models", "An area model is a rectangle or a circle cut into equal parts. A model cut into 9 parts with 4 parts shaded blue and 3 more shaded orange shows 4/9 + 3/9 = 7/9: count all the shaded parts, keep the bottom number. The white parts show what is still needed to make one whole: 9/9 − 7/9 = 2/9. Two models of the same size can show a sum past one whole: one model with 7/9 shaded and another with 6/9 shaded show 13/9, which is 1 whole and 4/9 more: 1 4/9.", "A circle in 9 parts: 2/9 + 5/9 shaded, 2/9 still white."),
  dc: I("Decompose fractions", "To decompose a fraction is to break it into a sum of fractions with the same bottom number. 8/9 is 8 parts of ninths: 8/9 = 2/9 + 2/9 + 4/9, because 2, 2 and 4 parts are 8 parts. To find a missing part, take the parts you have from the total: 8/9 = 3/9 + 4/9 + ___, and 8 parts minus 7 parts leave 1 part, 1/9. A fraction past 1 breaks into a whole and a part: 13/9 = 9/9 + 4/9, and 9/9 is one whole, so 13/9 = 1 4/9. A mixed number breaks apart the same way: 2 5/9 = 9/9 + 9/9 + 5/9.", "1 2/9 = 5/9 + 6/9: 11 parts in all."),
  dm: I("Decompose many ways", "A fraction can be broken apart in many ways. 8/9 = 1/9 + 7/9 = 2/9 + 6/9 = 3/9 + 5/9 = 2/9 + 3/9 + 3/9: each sum has 8 parts in all. A sum with 7 or 9 parts is not equal to 8/9. A missing part can be in the middle: 8/9 = 1/9 + ___ + 3/9, and 8 parts minus 4 parts leave 4 parts, 4/9. Mixed numbers break apart into wholes and parts: 3 5/9 = 9/9 + 9/9 + 9/9 + 5/9, or 1 2/9 + 2 3/9. Keep every whole: 1 2/9 + 3/9 is only 1 5/9.", "2 7/9 = 1 4/9 + 1 3/9: 2 wholes and 7 parts."),
  mn: I("Mixed numbers", "A mixed number is a whole number and a fraction less than 1, like 2 4/7. Bars of the same size show it: 2 bars all shaded and a third bar with 4 of 7 parts shaded. A fraction past 1 can be written as a mixed number: in 18/7, 7 parts make one whole, so 18 parts are 2 wholes (14 parts) and 4 parts more: 2 4/7. Back again: 2 4/7 is 2 times 7 parts and 4 more, 18 parts, so 2 4/7 = 18/7. On a number line, a point 4 parts past 2 is at 2 4/7, so it is between 2 and 3.", "25/9 is 2 wholes (18 parts) and 7 parts: 2 7/9."),
  af: I("Add fractions", "To add fractions with the same bottom number, add the top numbers and keep the bottom number: 2/9 + 5/9 = 7/9, because 2 parts and 5 parts of ninths are 7 parts of ninths. Do not add the bottom numbers: the parts keep their size. Three fractions add the same way: 2/9 + 3/9 + 1/9 = 6/9. When the sum is past 1, write it as a mixed number: 7/9 + 6/9 = 13/9, which is 9/9 and 4/9 more, 1 4/9. To find a missing first part, take the second part from the sum: ___ + 3/9 = 8/9, so the missing part is 5/9.", "5/9 + 2/9 + 4/9 = 11/9 = 1 2/9."),
  ps: I("Pick the model of a difference", "A model of 6/7 − 2/7 shows one whole cut into 7 equal parts. On a strip or an area model, 6 parts are shaded and 2 of them are crossed out: 4 shaded parts are left. On a number line cut into sevenths, a stretch goes from 0 to 6/7 and then 2 hops go back, landing on 4/7. Check three things: the whole is cut into the right number of parts, the start is the first fraction, and the parts crossed out (or the hops back) are the second fraction. A model that adds instead of crossing out shows a sum. A start past 1 needs a second strip or a line past 1.", "10/7 − 4/7: start 3 parts past 1, hop back 4 parts, land on 6/7."),
  ss: I("Subtract with strip models", "A strip cut into 9 equal parts shows ninths. To find 7/9 − 3/9, shade 7 parts and cross out 3 of them: 4 shaded parts are left, so 7/9 − 3/9 = 4/9. The bottom number stays 9; only the top numbers are subtracted. Two strips compare fractions: a strip with 8/9 and a strip with 5/9 differ by 3 parts, so 8/9 is 3/9 greater. Taking away from one whole: a full strip is 9/9, so one whole minus 4/9 leaves 5/9. A start past 1 uses two strips: 13/9 − 2/9 = 11/9, which is 1 2/9.", "8/9 − 6/9: 8 parts, 6 crossed out, 2 left: 2/9."),
  ls: I("Subtract on number lines", "On a number line cut into 9 equal parts, find 7/9 − 4/9: start at 7/9 and hop back 4 parts, one part at a time. You land on 3/9. A line from 0 to 2 shows a start past 1: 13/9 − 5/9, start 4 parts past 1 and hop back 5, landing on 8/9. To find what was taken away, count the parts from the start back to the end: 8/9 − ___ = 3/9, and from 8/9 back to 3/9 is 5 parts. The distance between two points is their difference: points at 8/9 and 2/9 are 6/9 apart.", "From 7/9 back 5 parts lands on 2/9."),
  as: I("Subtract with area models", "An area model or a circle model cut into 9 parts with 8 shaded shows 8/9. Cross out 3 shaded parts to take away 3/9: 5 shaded parts are left, so 8/9 − 3/9 = 5/9. A whole model is 9/9: taking 4/9 from one whole leaves 5/9. Two models of the same size can be compared: if one shows 7/9 and the other 2/9, the first has 5/9 more shaded. A start past 1 uses two models: 15/9 − 2/9 = 13/9, which is 1 4/9.", "A model of 6/9 with 4 parts crossed out shows 2/9."),
  sf: I("Subtract fractions", "To subtract fractions with the same bottom number, subtract the top numbers and keep the bottom number: 8/9 − 3/9 = 5/9. Do not subtract the bottom numbers: the parts keep their size. One whole is all the parts: one whole minus 2/9 is 9/9 − 2/9 = 7/9. A start past 1 works the same way: 13/9 − 6/9 = 7/9. To find the part taken away, subtract what is left from the start: 8/9 − ___ = 2/9, so 6/9 was taken. To find the start, add back: ___ − 4/9 = 3/9, so the start is 7/9.", "11/9 − 4/9 = 7/9; check: 7/9 + 4/9 = 11/9."),
  nl: I("Add and subtract on number lines", "On a number line, adding hops forward and subtracting hops back, one part at a time. For 3/9 + 5/9, start at 3/9 and hop 5 parts forward to 8/9. For 8/9 − 6/9, start at 8/9 and hop 6 parts back to 2/9. The bottom number tells how many parts make one whole on the line. To find a missing part, count the parts between the start and the end. The distance between two points is their difference. A point that shows the answer is where the last hop lands.", "4/9 + 3/9 lands on 7/9; 7/9 − 5/9 lands on 2/9."),
  as2: I("Add and subtract fractions", "With the same bottom number, add or subtract the top numbers and keep the bottom number: 4/9 + 3/9 = 7/9 and 7/9 − 5/9 = 2/9. With three fractions and two signs, work from left to right: 4/9 + 3/9 − 5/9, first 4/9 + 3/9 = 7/9, then 7/9 − 5/9 = 2/9. Check each sign before you work. To find the greatest value, work out each sum or difference and compare the top numbers. An equation is true only when both sides have the same number of parts.", "8/9 − 6/9 + 4/9: 2/9, then 6/9."),
  mm: I("Mixed numbers with models", "Bars of the same size show mixed numbers: 1 4/7 is one full bar and 4 parts of the next. To add 1 4/7 + 1 2/7, shade the second number in another color after the first: 2 full bars and 6 parts, so 2 6/7. When the parts fill another bar, that bar is a whole: 1 5/7 + 1 4/7 is 2 wholes and 9 parts, and 7 of those parts make one more whole, so 3 2/7. To subtract, cross out parts from the end: 2 5/7 − 1 6/7 crosses out 13 parts of the 19, leaving 6 parts: 6/7. A number line works the same way with hops.", "2 3/7 + 4/7: 2 wholes and 7 parts, which is 3."),
  am: I("Add mixed numbers", "To add mixed numbers with the same bottom number, add the wholes and add the parts: 2 3/9 + 1 4/9, wholes 3, parts 7/9, so 3 7/9. When the parts are 9/9 or more, they make a whole: 2 6/9 + 1 5/9, wholes 3, parts 11/9 = 1 2/9, so 4 2/9. Do not leave 11/9 beside the wholes, and do not add the bottom numbers. A fraction adds to a mixed number the same way. Three mixed numbers add the same way, and a missing number is found by subtracting.", "1 8/9 + 2 4/9: 3 wholes and 12/9, so 4 3/9."),
  sm: I("Subtract mixed numbers", "To subtract mixed numbers with the same bottom number, subtract the parts, then the wholes: 5 7/9 − 2 3/9 = 3 4/9. When the first parts are fewer, rename one whole as parts first: in 5 2/9 − 2 6/9, 2/9 is less than 6/9, so 5 2/9 = 4 11/9; then 11/9 − 6/9 = 5/9 and 4 wholes minus 2 leave 2: 2 5/9. Never take the smaller part from the larger one. A whole number is renamed the same way: 6 = 5 9/9. To find a missing start, add back.", "7 1/9 − 3 5/9: 6 10/9 − 3 5/9 = 3 5/9."),
  m2: I("Add and subtract mixed numbers", "Add mixed numbers: add the wholes, add the parts, and turn 9/9 or more into a whole. Subtract mixed numbers: rename a whole when the first parts are fewer. 6 2/9 = 5 11/9, because one whole is 9 parts and 9 parts and 2 parts are 11 parts. With three numbers and two signs, work from left to right: first the sum, then the difference. To check, undo: a difference plus the part taken away gives the start back.", "5 2/9 − 1 7/9 = 4 11/9 − 1 7/9 = 3 4/9."),
  ba: I("Break apart to add or subtract", "Breaking apart can make a whole. To add 6/9 + 5/9, break 5/9 into 3/9 and 2/9: 6/9 and 3/9 make one whole, and 2/9 is left, so the sum is 1 2/9. A mixed number breaks into its whole number and its fraction: 6 2/9 is 6 and 2/9. To add 3 4/9 and 2 7/9, add 3 and 2 first, then 4/9 and 7/9. To subtract 6 2/9 − 5/9, break 5/9 into 2/9 and 3/9: taking 2/9 leaves 6, and taking 3/9 more leaves 5 6/9.", "4 7/9 + 2 5/9: take 2/9 from 2 5/9 to make 5, then 5 and 2 3/9 make 7 3/9."),
  wf: I("Fraction word problems", "Read the story and decide: are parts put together (add), taken away (subtract), or compared (subtract)? Ana paints 2/9 of a fence and Ben paints 4/9 of it: together they paint 6/9. Mia has 7/9 of a pie and gives away 3/9: 4/9 is left. Leo read 8/9 of a book and Kim read 5/9: Leo read 3/9 more. Two steps go one at a time. To find a start, add back what was taken away. A total past one whole is a mixed number: 7/9 of one pizza and 5/9 of another are 1 3/9 pizzas.", "8/9 of a box, then 2/9 and 3/9 used: 3/9 left."),
  wm: I("Mixed number word problems", "Stories with mixed numbers work like stories with whole numbers. Put together: 2 4/9 pies and 1 7/9 pies are 3 wholes and 11/9, which is 4 2/9 pies. Take away: from 5 2/9 cakes, 2 6/9 are eaten; rename 5 2/9 as 4 11/9, and 2 5/9 cakes are left. Compare: how many more is a subtraction. For two steps, do one step at a time and use the first answer in the second step.", "6 1/9 − 2 4/9 − 1 2/9: 3 6/9, then 2 4/9."),
  rc: I("Mixed numbers in recipes", "Recipes measure with liters and kilograms. Add amounts to find how much is used in all: 1 2/7 liters and 2 4/7 liters are 3 6/7 liters. Subtract to find what is left, or how much more is needed: a recipe needs 2 1/7 kilograms and you have 5/7 kilogram, so rename 2 1/7 as 1 8/7 and you need 1 3/7 kilograms more. Making a recipe two times adds the amount to itself. From a whole number of liters, rename one whole as sevenths before you subtract.", "6 − 2 3/7 − 4/7 = 3: 2 3/7 and 4/7 are 3 liters."),
};
for (const parts_ of Object.values(T9I)) for (const p of parts_) for (const m of p.text.matchAll(/(?<![\d/])(\d+\/\d+)(?![\d/])/g)) BAN.push(m[1]);

/** The US recipes: cups, with their own numbers (the quiz starts one step later in the seed). */
const usText = (t: string) => t.replace(/\bliters and kilograms\b/g, "cups").replace(/\bliters?\b|\bkilograms?\b/g, (w) => (w.endsWith("s") ? "cups" : "cup"));
const usQuiz = (quiz: GkChapter["quiz"]): GkChapter["quiz"] => (rnd) => { rnd(); US = true; try { return quiz(rnd); } finally { US = false; } };
const CU = (id: string, intro: IntroPart[], quiz: GkChapter["quiz"]): GkChapter => ({ ...C(id, intro, quiz), us: { intro: intro.map((p) => ({ heading: usText(p.heading), text: usText(p.text) })), quiz: C(id, intro, usQuiz(quiz)).quiz } });

export const CHAPTERS: GkChapter[] = [
  C("9.1.1", T9I.pa, T9.pa), C("9.1.2", T9I.sa, T9.sa), C("9.1.3", T9I.la, T9.la), C("9.1.4", T9I.aa, T9.aa),
  C("9.2.1", T9I.dc, T9.dc), C("9.2.2", T9I.dm, T9.dm), C("9.2.3", T9I.mn, T9.mn),
  C("9.3.1", T9I.af, T9.af),
  C("9.4.1", T9I.ps, T9.ps), C("9.4.2", T9I.ss, T9.ss), C("9.4.3", T9I.ls, T9.ls), C("9.4.4", T9I.as, T9.as),
  C("9.5.1", T9I.sf, T9.sf),
  C("9.6.1", T9I.nl, T9.nl), C("9.6.2", T9I.as2, T9.as2),
  C("9.7.1", T9I.mm, T9.mm),
  C("9.8.1", T9I.am, T9.am),
  C("9.9.1", T9I.sm, T9.sm), C("9.9.2", T9I.m2, T9.m2), C("9.9.3", T9I.ba, T9.ba),
  C("9.10.1", T9I.wf, T9.wf), C("9.10.2", T9I.wm, T9.wm), CU("9.10.3", T9I.rc, T9.rc),
];
