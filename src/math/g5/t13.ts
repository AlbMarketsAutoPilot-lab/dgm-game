// Math mode M9, Grade 5 Topic 13
// ==== Topic 13: Write and Interpret Numerical Expressions (Common Core 5.OA.A.1, 5.OA.A.2). The grades below split products
// with parentheses and choose equations for stories; Topic 13 is the first with the order of operations itself: the value of
// expressions with 4 or 5 numbers, parentheses and brackets, which step comes first, what is left after two steps, a missing
// number; what someone did wrong, who is right, the first wrong line, how far off an answer is; the same numbers with the
// parentheses in different places (which place changes nothing, makes it true, gives the greatest value); words into
// expressions and back with one and two operations, expressions for stories, what to change in a wrong one; comparing
// expressions without calculating (7 × (356 + 87) and 5 × (356 + 87)); stories with several steps, one expression for the
// whole story, what a part of it stands for, how it changes when the story changes.
// Every expression is a text; `run` works it out step by step, the right way or with one of the real mistakes (from left to
// right, parentheses skipped, adding first, × before ÷, + before −), so wrong options and corrections follow from it.
// No measurement units: one version for Metric and US. ====
import { cap, type GkChapter, int, pick, type Rnd, shuffled } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import { by, C, type Cand, cm, D, D3, d3q, form, type Gen, I, noBan, nq, Q6, re, type TCand, tq, who, X } from "./shared";

// ======================= working out an expression =======================
type Mode = "ok" | "l2r" | "skip" | "raw" | "add" | "mul1" | "plus1";
const M = "−", ALL = `+${M}${X}${D}`, MD = X + D, AS = `+${M}`;
const RANK: Record<Mode, string[]> = { ok: [MD, AS], skip: [MD, AS], l2r: [ALL], raw: [ALL], add: [AS, MD], mul1: [X, D, AS], plus1: [MD, "+", M] };
const tk = (e: string): string[] => e.match(/\d[\d,]*|[+−×÷()[\]]/g)!;
const nu = (t: string) => Number(t.replace(/,/g, ""));
const isN = (t: string) => /\d/.test(t);
const show = (l: string[]) => l.join(" ").replace(/([([]) /g, "$1").replace(/ ([)\]])/g, "$1");
const strip = (e: string) => show(tk(e).filter((t) => !/[()[\]]/.test(t)));
const calc = (a: number, o: string, b: number) => (o === "+" ? a + b : o === M ? a - b : o === X ? a * b : a / b);
/** One step: the innermost parentheses first, then the ranks of `mode`, from left to right. */
const step = (l: string[], mode: Mode): { l: string[]; s: string; v: number } => {
  let c = l.findIndex((t) => t === ")" || t === "]"), o = -1;
  if (c < 0) c = l.length; else for (o = c - 1; l[o] !== "(" && l[o] !== "["; o--);
  let i = -1;
  for (const r of RANK[mode]) { i = l.findIndex((t, j) => j > o && j < c && t.length === 1 && r.includes(t)); if (i >= 0) break; }
  const v = calc(nu(l[i - 1]), l[i], nu(l[i + 1])), t = Number.isInteger(v) ? cm(v) : String(v), one = o >= 0 && c - o === 4;
  return { l: one ? [...l.slice(0, o), t, ...l.slice(c + 1)] : [...l.slice(0, i - 1), t, ...l.slice(i + 2)], s: `${l[i - 1]} ${l[i]} ${l[i + 1]} = ${t}`, v };
};
type Run = { v: number; s: string[]; l: string[]; m: number[] };
/** All steps, or undefined when one is not a whole number above 0 (`strict`). */
const run = (e: string, mode: Mode = "ok", strict = true): Run | undefined => {
  let l = tk(mode === "skip" || mode === "raw" ? strip(e) : e);
  const r: Run = { v: 0, s: [], l: [], m: [] };
  while (l.length > 1) { const x = step(l, mode); if (strict ? !Number.isInteger(x.v) || x.v <= 0 : !Number.isFinite(x.v)) return undefined; l = x.l; r.s.push(x.s); r.l.push(show(l)); r.m.push(x.v); r.v = x.v; }
  return r;
};
const val = (e: string) => run(e)!.v;
/** the value as any number, for comparing options */
const rv = (e: string) => run(e, "ok", false)?.v ?? NaN;
const how = (e: string) => { const s = run(e)!.s; return s.length === 1 ? `${s[0]}.` : `First ${s.join(", then ")}.`; };
const SAY: [Mode, string][] = [
  ["l2r", "That only goes from left to right. Multiply and divide before you add and subtract."],
  ["skip", "That skips the parentheses. Do what is inside them first."],
  ["raw", "That skips the parentheses and only goes from left to right."],
  ["mul1", `That multiplies before it divides. ${X} and ${D} go from left to right.`],
  ["plus1", `That adds before it subtracts. + and ${M} go from left to right.`],
  ["add", "That adds or subtracts before it multiplies or divides."],
];
const slips = (e: string): Cand[] => SAY.flatMap(([m, t]): Cand[] => { const r = run(e, m); return r ? [[r.v, t]] : []; });
const SW: Record<string, string> = { "+": M, [M]: "+", [X]: D, [D]: X };
const DOES: Record<string, string> = { "+": "adding", [M]: "subtracting", [X]: "multiplying", [D]: "dividing" };
/** more mistakes: the wrong operation in one step (+ for −, + for ×, − for ÷), the last step missing, 10 too many or too few */
const late = (e: string): Cand[] => {
  const r = run(e)!, out: Cand[] = [];
  for (let k = r.m.length - 1; k >= 0; k--) {
    const [a, o, b] = r.s[k].split(" = ")[0].split(" "), z = o === M || o === X ? "+" : M, v = calc(nu(a), z, nu(b)); if (v <= 0) continue;
    const before = k ? r.l[k - 1] : e, after = r.l[k], w = after === cm(r.m[k]) ? { v } : run(show(swapIn(tk(before), a, o, b, cm(v))));
    if (w) out.push([w.v, `That ${z === "+" ? "adds" : "subtracts"} ${z === "+" ? `${a} and ${b}` : `${b} from ${a}`} instead of ${DOES[o]}.`]);
  }
  return [...out, ...(r.m.length > 1 ? [[r.m[r.m.length - 2], "That leaves out the last step."] as Cand] : []), [r.v + 10, "That is 10 too much. Check the tens."], [r.v - 10, "That is 10 too little. Check the tens."]];
};
/** the tokens with the first "a o b" worked out as `v` */
const swapIn = (l: string[], a: string, o: string, b: string, v: string) => {
  const i = l.findIndex((t, j) => t === a && l[j + 1] === o && l[j + 2] === b), par = /[([]/.test(l[i - 1] ?? "") && /[)\]]/.test(l[i + 3] ?? "");
  return par ? [...l.slice(0, i - 1), v, ...l.slice(i + 4)] : [...l.slice(0, i), v, ...l.slice(i + 3)];
};
const real = (e: string, n: number) => new Set(slips(e).map(([v]) => v).filter((v) => v !== val(e))).size >= n;

type Rg = Record<string, [number, number]>;
/** Letters into numbers: capitals 12 to 60, small letters 2 to 12, or the letter's own range. */
const fill = (rnd: Rnd, tpl: string, R: Rg = {}) => tpl.replace(/[A-Za-z]/g, (c) => { const [a, b] = R[c] ?? (c < "a" ? [12, 60] : [2, 12]); return cm(int(rnd, a, b)); });
/** An expression with different numbers, whole steps, and a value from lo to hi. */
const mk = (rnd: Rnd, tpls: string[], ok: (e: string) => boolean = () => true, lo = 5, hi = 200, R: Rg = {}) => {
  const t = pick(rnd, tpls);
  return re(() => {
    const e = fill(rnd, t, R), n = tk(e).filter(isN), r = new Set(n).size === n.length ? run(e) : undefined;
    return r && r.v >= lo && r.v <= hi && r.m.every((x) => x <= Math.max(hi, 400)) && ok(e) ? e : undefined;
  });
};
const nums = (e: string) => tk(e).filter(isN);
const ask = (rnd: Rnd, e: string) => form(rnd, `What is the value of ${e}?`, `Evaluate this expression: ${e}`, `Work out ${e}. What do you get?`);
const alt = (...f: Gen[]): Gen => (rnd, level) => pick(rnd, f)(rnd, level);

/** every way to put one pair of parentheses into an expression without any */
const places = (e: string): { e: string; g: string }[] => {
  const l = tk(e), out: { e: string; g: string }[] = [];
  for (let a = 0; a < l.length; a += 2) for (let b = a + 2; b < l.length; b += 2) if (b - a < l.length - 1) out.push({ e: show([...l.slice(0, a), "(", ...l.slice(a, b + 1), ")", ...l.slice(b + 1)]), g: show(l.slice(a, b + 1)) });
  return out;
};
/** Other expressions with the same numbers: no parentheses, other places, another sign. */
const alts = (rnd: Rnd, e: string): TCand[] => {
  const l = tk(e), s = strip(e), first = s === e ? [] : [[s, `Without the parentheses, ${step(tk(s), "ok").s.split(" = ")[0]} is done first.`] as TCand];
  const pl = shuffled(rnd, places(s).map((p): TCand => [p.e, `That works out ${p.g} first.`]));
  const sw = shuffled(rnd, l.flatMap((t, i): TCand[] => (SW[t] ? [[show([...l.slice(0, i), SW[t], ...l.slice(i + 1)]), `One sign is wrong: it must be ${t}, not ${SW[t]}.`]] : [])));
  return [...first, ...pl.slice(0, 1), ...sw.slice(0, 1), ...shuffled(rnd, [...pl.slice(1), ...sw.slice(1)]), [show(l.map((t) => SW[t] ?? t)), "The signs are wrong."]];
};
/** "Which expression ...?": wrong options have another value than the right one and than each other. */
const eq = (rnd: Rnd, level: Level, q: string, e: string, why: string, more: TCand[] = []): Question => {
  const seen = [rv(e)], all = alts(rnd, e), up = (l: TCand[], ok: boolean) => l.filter(([o]) => ok === rv(o) > 0); // values above 0 first
  const c = [...more, ...up(all, true), ...up(all, false)].filter(([o]) => { const x = rv(o); if (!Number.isFinite(x) || seen.some((s) => Math.abs(s - x) < 1e-9)) return false; seen.push(x); return true; });
  return tq(level, q, e, c, why);
};

// ======================= 13.1.1 the order of operations =======================
const oPlain: Gen = (rnd, level) => { const e = mk(rnd, [`A + b ${X} c ${M} d`, `A ${M} b ${X} c + d`, `a ${X} b ${M} C ${D} d`, `A ${D} b + c ${X} d`, `A ${M} B ${D} c + d`, `A + B ${D} c ${M} d`], (e) => real(e, 1)); return nq(level, ask(rnd, e), val(e), [...slips(e), ...late(e)], how(e)); };
const oFirst: Gen = (rnd, level) => {
  const e = mk(rnd, [`A + b ${X} (c + d) ${M} e`, `A ${M} b + c ${X} d ${M} e`, `A ${M} b + C ${D} d + e`, `A ${D} b + c ${X} (d ${M} e)`, `A ${M} (b + c) ${X} d + e`, `A + b ${M} c ${X} d + e`]), l = tk(strip(e)), par = e.includes("("), a = step(tk(e), "ok").s.split(" = ")[0];
  const c = [0, 2, 4, 6].map((i): TCand => [show(l.slice(i, i + 3)), MD.includes(l[i + 1]) ? "The parentheses come before multiplying and dividing." : par ? "Do what is inside the parentheses before anything else." : "Adding and subtracting come after multiplying and dividing."]);
  return tq(level, form(rnd, `Which step comes first in ${e}?`, `You work out ${e}. What do you do first?`), a, shuffled(rnd, c.filter(([o]) => o !== a)), par ? "Work inside the parentheses first." : "There are no parentheses, so multiply or divide first.");
};
const oPar: Gen = (rnd, level) => { const e = mk(rnd, [`A ${M} (b + c) ${X} d`, `(A ${M} b) ${D} c + d ${X} e`, `A ${D} (b ${M} c) ${X} d`, `a ${X} (B ${M} c) + d`, `(a + b) ${X} C ${M} d ${X} e`, `A + b ${X} (c + d) ${M} e`], (e) => real(e, 2), 5, 300); return nq(level, ask(rnd, e), val(e), [...slips(e), ...late(e)], how(e)); };
const FITS: Record<string, string> = { l2r: "That fits only if you go from left to right.", skip: "That fits only if you skip the parentheses.", raw: "That fits only if you skip the parentheses.", mul1: "That fits only if you multiply before you divide.", plus1: "That fits only if you add before you subtract.", add: "That fits only if you add or subtract first." };
const oBlank: Gen = (rnd, level) => re(() => {
  const e = mk(rnd, [`a ${X} (b + c) ${M} d`, `A ${M} b ${X} c + d`, `(A ${M} b) ${X} c + d`, `A + b ${X} (C ${M} d)`, `A ${D} b + c ${X} d`]), v = val(e), l = tk(e), at = pick(rnd, l.flatMap((t, i) => (isN(t) && nu(t) > 3 ? [i] : []))), x = nu(l[at]);
  const put = (y: number | string) => show([...l.slice(0, at), typeof y === "number" ? cm(y) : y, ...l.slice(at + 1)]), c: Cand[] = [];
  for (let y = 1; y <= 150; y++) { if (y !== x && run(put(y))?.v === v) return undefined; for (const [m] of SAY) if (y !== x && run(put(y), m)?.v === v) c.push([y, FITS[m]]); }
  const nr = shuffled(rnd, [10, -10, 5, -5, 2, -2, 1, -1]).flatMap((k): Cand[] => { const y = x + k, w = y > 0 ? run(put(y)) : undefined; return y > 0 ? [[y, w ? `With ${y} the value is ${cm(w.v)}, not ${v}.` : `${y} does not fit: the value is not ${v}.`]] : []; });
  return c.length ? nq(level, `${put("___")} = ${v}. ${form(rnd, "What number goes in the blank?", "What number makes this true?")}`, x, [...c, ...nr], `Check: ${how(e).replace("First", "first")}`) : undefined;
});
const oBrack: Gen = (rnd, level) => { const e = mk(rnd, [`a ${X} [B ${M} (c + d)] + e`, `[A ${M} (b + c)] ${D} d + e`, `A ${M} [b + c ${X} (d ${M} e)]`, `[A + b ${X} (c ${M} d)] ${D} e`, `a ${X} [(b + c) ${X} d ${M} E]`], (e) => real(e, 2), 5, 400); return nq(level, ask(rnd, e), val(e), [...slips(e), ...late(e)], `Parentheses first, then brackets. ${how(e)}`); };
const oTie: Gen = (rnd, level) => { const e = mk(rnd, [`A ${D} b ${X} c ${M} d + e`, `A ${M} b + c ${X} d ${M} e`, `A ${M} B ${D} c ${X} d + e`, `A + B ${D} c ${X} d ${M} e`], (e) => real(e, 2)); return nq(level, ask(rnd, e), val(e), [...slips(e), ...late(e)], how(e)); };
const oLeft: Gen = (rnd, level) => re(() => {
  const e = mk(rnd, [`A ${M} b ${X} (c + d) + e`, `A + (B ${M} c) ${D} d ${M} e`, `[A ${M} (b + c)] ${X} d ${M} e`, `A ${M} b ${X} (C ${M} d) + e`]), r = run(e)!, a = r.l[1];
  const c: TCand[] = [[r.l[0], "That is after the first step only."], ...SAY.flatMap(([m, t]): TCand[] => { const x = run(e, m, false); return x && x.m.every((v) => v > 0 && Number.isInteger(v)) ? [[x.l[1], t]] : []; }), [r.l[2], "That is one step too far."]];
  return new Set(c.map(([o]) => o).filter((o) => o !== a)).size < 3 ? undefined : tq(level, `${who(rnd)} does the first two steps of ${e} the right way. What is left?`, a, c, `First ${r.s[0]}, then ${r.s[1]}.`);
});

// ======================= 13.1.2 mistakes =======================
const NONE = "Nothing: the answer is right";
type Mk = [string, Mode, string, TCand[]];
const isR = (t: string): TCand => [t, "That is the right order here, and it does not give this answer."];
const noP: TCand = ["Skipped the parentheses", "There are no parentheses here."];
const MIS1: Mk[] = [
  [`A + b ${X} c ${M} d`, "l2r", "Added before multiplying", [isR("Multiplied before adding"), noP, ["Subtracted before multiplying", "That would give another number."]]],
  [`A ${M} b ${X} c + d`, "l2r", "Subtracted before multiplying", [isR("Multiplied before subtracting"), noP, ["Added before multiplying", "That would give another number."]]],
  [`A + B ${D} c ${M} d`, "l2r", "Added before dividing", [isR("Divided before adding"), noP, ["Subtracted before dividing", "That would give another number."]]],
  [`A ${M} B ${D} c + d`, "l2r", "Subtracted before dividing", [isR("Divided before subtracting"), noP, ["Added before dividing", "That would give another number."]]],
];
const MIS2: Mk[] = [
  [`a ${X} (B + c) ${M} d`, "skip", "Skipped the parentheses", [isR("Added before multiplying"), ["Subtracted before multiplying", "That would give another number."]]],
  [`A ${M} (b + c) ${X} d`, "skip", "Skipped the parentheses", [isR("Added before multiplying"), ["Subtracted before multiplying", "That would give another number."]]],
  [`A ${D} b ${X} c + d`, "mul1", "Multiplied before dividing", [isR("Divided before multiplying"), ["Added before multiplying", "That would give another number."], noP]],
  [`A ${M} b + c ${X} d`, "plus1", "Added before subtracting", [isR("Subtracted before adding"), ["Subtracted before multiplying", "That would give another number."], noP]],
];
const mWhat = (tab: Mk[]): Gen => (rnd, level) => {
  const [t, m, a, w] = pick(rnd, tab), fine = rnd() < 0.2;
  const e = mk(rnd, [t], (e) => { const x = run(e, m); return !!x && x.v !== val(e) && (m === "skip" || places(strip(e)).filter((p) => Math.abs(rv(p.e) - x.v) < 1e-9).length === 1) && ["l2r", "skip", "add", "mul1", "plus1"].every((o) => o === m || (m === "skip" && o === "raw") || run(e, o as Mode)?.v !== x.v || (m === "l2r" && o === "raw")); });
  const W = who(rnd), v = fine ? val(e) : run(e, m)!.v, q = `${form(rnd, `${W} works out ${e} and gets ${cm(v)}.`, `${W} says that ${e} is ${cm(v)}.`)} What did ${W} do wrong?`;
  if (fine) return tq(level, q, NONE, [[a, "That would give another number."], ...w.map(([o]): TCand => [o, o.startsWith("Skipped") && !e.includes("(") ? "There are no parentheses here." : "That is not a mistake in this work."])], how(e));
  return tq(level, q, a, [[NONE, `The right value is ${cm(val(e))}.`], ...shuffled(rnd, w)], `${how(e)} The value is ${cm(val(e))}.`);
};
const mRight: Gen = (rnd, level) => {
  const e = mk(rnd, [`A + b ${X} c ${M} d`, `A ${M} b ${X} c + d`, `a ${X} (B ${M} c) + d`, `(A + B) ${D} c + d`, `A ${D} b ${X} c + d`], (e) => real(e, 1)), [bad, t] = slips(e).find(([v]) => v !== val(e))!, W = who(rnd);
  return nq(level, `${W} writes ${e} = ${cm(bad)}. ${form(rnd, "That is not right. What is the right value?", "There is a mistake. What is the correct value?")}`, val(e), [[bad, t], ...slips(e), ...late(e)], how(e));
};
const mWho: Gen = (rnd, level) => {
  const e = mk(rnd, [`A ${M} b ${X} (c + d)`, `A + b ${X} (c + d)`, `A ${M} b + c ${X} d`, `A ${D} b ${X} c + d`, `A + B ${D} (c + d)`], (e) => real(e, 2)), v = val(e), bad = [...new Set(slips(e).map(([x]) => x))].filter((x) => x !== v), [P, Q] = shuffled(rnd, ["Mei", "Tao", "Ana", "Sam", "Lea", "Kai"]).slice(0, 2);
  const k = int(rnd, 0, 2), [x, y] = k === 0 ? [v, bad[0]] : k === 1 ? [bad[0], v] : [bad[0], bad[1]], o = [`Only ${P}`, `Only ${Q}`, "Neither of them", "Both of them"];
  const no = (z: number, W: string) => `${W}'s answer, ${cm(z)}, ${z === v ? "is right" : "is wrong"}.`;
  return tq(level, `${P} says that ${e} is ${cm(x)}. ${Q} says that it is ${cm(y)}. Who is right?`, o[k], [[o[0], no(x, P)], [o[1], no(y, Q)], [o[2], "One of them is right."], [o[3], "An expression has only one value, so they cannot both be right."]], how(e));
};
const mLine: Gen = (rnd, level) => re(() => {
  const e = mk(rnd, [`A + b ${X} (c + d) ${M} e`, `A ${M} b ${X} (C ${M} d) + e`, `(A ${M} b) ${D} c + d ${X} e`, `A ${M} b + c ${X} d ${M} e`, `A + B ${D} c ${X} d ${M} e`]), k = int(rnd, 1, 3);
  let l = tk(e), t = ""; const L: string[] = [], S: string[] = [];
  for (let i = 1; i <= 4; i++) {
    const good = step(l, "ok"); let x = good;
    if (i === k) { const b = pick(rnd, ["l2r", "raw", "mul1", "plus1"] as Mode[]); x = step(b === "raw" ? tk(strip(show(l))) : l, b); if (rv(show(x.l)) === rv(show(l)) || x.s === good.s) return undefined; t = `The first step should be ${good.s}.`; if (i > 1) t = `The next step should be ${good.s}.`; }
    if (!Number.isInteger(x.v) || x.v <= 0) return undefined;
    l = x.l; L.push(show(l)); S.push(x.s);
  }
  return tq(level, `${who(rnd)} works out ${e}. ${L.map((x, i) => `Line ${i + 1}: ${x}.`).join(" ")} Which line has the first mistake?`, `Line ${k}`, [1, 2, 3, 4].map((i): TCand => [`Line ${i}`, i < k ? `Line ${i} is right: ${S[i - 1]}.` : `Line ${i} follows from the line before it. The mistake came earlier.`]), t);
});
const mFar: Gen = (rnd, level) => {
  const [t, m, w] = pick(rnd, [[`a ${X} (B + c) ${M} d`, "skip", "skips the parentheses in"], [`A ${M} b ${X} (C ${M} d)`, "skip", "skips the parentheses in"], [`A + b ${X} c ${M} d`, "l2r", "only works from left to right in"], [`A ${M} b ${X} c + d`, "l2r", "only works from left to right in"], [`A ${D} b + c ${X} d`, "l2r", "only works from left to right in"]] as [string, Mode, string][]);
  const e = mk(rnd, [t], (e) => { const x = run(e, m); return !!x && Math.abs(x.v - val(e)) > 4; }), v = val(e), b = run(e, m)!.v, W = who(rnd);
  return nq(level, `${W} ${w} ${e}. How much too ${b > v ? "big" : "small"} is ${W}'s answer?`, Math.abs(b - v), [[b, `That is ${W}'s answer. Compare it with the right value.`], [v, "That is the right value. Compare the two answers."], [b + v, "Subtract the two answers, do not add them."]], `${W} gets ${cm(b)}. The right value is ${cm(v)}: ${how(e).replace("First", "first")} ${cm(Math.max(b, v))} ${M} ${cm(Math.min(b, v))} = ${cm(Math.abs(b - v))}.`);
};

// ======================= 13.1.3 parentheses in different places =======================
const P4 = [`a + b ${X} C ${M} d`, `A ${M} b + c ${X} d`, `a ${X} B ${M} c + d`, `a ${X} b + C ${M} d`, `A ${M} b ${X} c + d`, `a ${X} b + c ${X} d`, `A + B ${D} c + d`];
/** four numbers whose parentheses give four different values, one of them the value without any */
const P5 = [`A ${M} b + c ${X} d`, `a ${X} B ${M} c + d`, `A ${M} b ${X} c + d`, `a ${X} b + c ${X} d`, `A ${M} b ${X} c ${M} d`, `a ${X} B ${M} c ${X} d`];
/** an expression with no parentheses and its places with a whole value above 0 */
const plc = (rnd: Rnd, tpls: string[], ok: (e: string, p: { e: string; g: string; v: number }[]) => boolean) => {
  const t = pick(rnd, tpls);
  return re(() => {
    const s = fill(rnd, t), n = nums(s); if (new Set(n).size < n.length || !run(s)) return undefined;
    const p = places(s).flatMap((x) => { const r = run(x.e); return r && r.v <= 2000 ? [{ ...x, v: r.v }] : []; });
    return p.length >= 3 && ok(s, p) ? { s, v: val(s), p } : undefined;
  });
};
const isV = (e: string) => `${e} is ${cm(val(e))}.`;
const pVal: Gen = (rnd, level) => {
  const { p } = plc(rnd, P4, (s, p) => p.filter((x) => x.v !== val(s) && x.v >= 5 && x.v <= 600).length >= 2), a = pick(rnd, p.filter((x) => x.v !== val(strip(x.e)) && x.v >= 5 && x.v <= 600));
  return nq(level, ask(rnd, a.e), a.v, [[val(strip(a.e)), "That skips the parentheses."], ...shuffled(rnd, p.filter((x) => x.e !== a.e)).map((x): Cand => [x.v, `That is the value of ${x.e}. Look where the parentheses are.`]), ...late(a.e)], how(a.e));
};
const pSame: Gen = (rnd, level) => {
  const { s, v, p } = plc(rnd, P5, (s, p) => p.filter((x) => x.v !== val(s)).length >= 3 && p.some((x) => x.v === val(s))), a = pick(rnd, p.filter((x) => x.v === v));
  return tq(level, form(rnd, `Which expression has the same value as ${s}?`, `Which parentheses do NOT change the value of ${s}?`), a.e, shuffled(rnd, p.filter((x) => x.v !== v)).map((x): TCand => [x.e, `The value changes to ${cm(x.v)}: ${x.g} is worked out first.`]), `Both are ${cm(v)}. These parentheses do not change the result.`);
};
const pTrue: Gen = (rnd, level) => {
  const { s, p } = plc(rnd, P5, (_, p) => new Set(p.map((x) => x.v)).size >= 4), a = pick(rnd, p.filter((x) => p.filter((y) => y.v !== x.v).length >= 3 && x.v !== val(s)));
  return tq(level, form(rnd, `Where do parentheses go to make ${s} = ${cm(a.v)} true?`, `${s} = ${cm(a.v)} is not true yet. Where do the parentheses go?`), a.e, shuffled(rnd, p.filter((x) => x.v !== a.v)).map((x): TCand => [x.e, `This one is ${cm(x.v)}.`]), how(a.e));
};
const pDiff: Gen = (rnd, level) => {
  const { s, v, p } = plc(rnd, P4, (s, p) => p.some((x) => Math.abs(x.v - val(s)) > 4 && x.v < 700)), a = pick(rnd, p.filter((x) => Math.abs(x.v - v) > 4 && x.v < 700)), [b, c] = a.v > v ? [a.e, s] : [s, a.e];
  return nq(level, `How much greater is ${b} than ${c}?`, Math.abs(a.v - v), [[val(b), `That is the value of ${b}. Now subtract the other value.`], [val(c), `That is the value of ${c}. Compare it with the other one.`], [a.v + v, "Subtract the two values, do not add them."]], `${isV(b)} ${isV(c)} ${cm(val(b))} ${M} ${cm(val(c))} = ${cm(Math.abs(a.v - v))}.`);
};
const pMost: Gen = (rnd, level) => {
  const big = rnd() < 0.5, { p } = plc(rnd, P5, (_, p) => new Set(p.map((x) => x.v)).size >= 4), u = shuffled(rnd, p.filter((x, i) => p.findIndex((y) => y.v === x.v) === i)).slice(0, 4), a = u.reduce((m, x) => (big ? x.v > m.v : x.v < m.v) ? x : m);
  return tq(level, form(rnd, `Which expression has the ${big ? "greatest" : "least"} value?`, `The numbers are the same, the parentheses are not. Which has the ${big ? "greatest" : "least"} value?`), a.e, u.filter((x) => x !== a).map((x): TCand => [x.e, `This one is ${cm(x.v)}.`]), how(a.e));
};
const pTwo: Gen = (rnd, level) => {
  const t = pick(rnd, [`a + b ${X} C ${M} d + e`, `A ${M} b ${X} c ${M} d + e`, `a ${X} B ${M} c + d ${X} e`, `a + b ${X} c + d ${X} e`, `a ${X} b + C ${M} d ${X} e`]);
  return re(() => {
    const s = fill(rnd, t), l = tk(s); if (new Set(nums(s)).size < 5) return undefined;
    const pr = (a: number, b: number) => show(l.slice(a, b)), f = (k: number) => show([l[k * 2 - 1]]);
    const o = [`(${pr(0, 3)}) ${f(2)} (${pr(4, 7)}) ${f(4)} ${l[8]}`, `(${pr(0, 3)}) ${f(2)} ${l[4]} ${f(3)} (${pr(6, 9)})`, `${l[0]} ${f(1)} (${pr(2, 5)}) ${f(3)} (${pr(6, 9)})`, `${l[0]} ${f(1)} [${l[2]} ${f(2)} (${pr(4, 7)}) ${f(4)} ${l[8]}]`, `[${l[0]} ${f(1)} (${pr(2, 5)}) ${f(3)} ${l[6]}] ${f(4)} ${l[8]}`, `(${pr(0, 3)}) ${f(2)} (${pr(4, 9)})`];
    const g = o.flatMap((e) => { const r = run(e); return r && r.v > 4 && r.v <= 3000 ? [{ e, v: r.v }] : []; }), u = shuffled(rnd, g.filter((x, i) => g.findIndex((y) => y.v === x.v) === i)); if (u.length < 4) return undefined;
    return tq(level, `Which expression makes this true? ___ = ${cm(u[0].v)}`, u[0].e, u.slice(1).map((x): TCand => [x.e, `This one is ${cm(x.v)}.`]), how(u[0].e));
  });
};

// ======================= 13.2.1 words and expressions, one operation =======================
const N1 = (rnd: Rnd, o: string): [number, number] => re(() => { const b = o === X || o === D ? int(rnd, 6, 25) : int(rnd, 18, 180), a = o === D ? b * int(rnd, 6, 25) : o === X ? int(rnd, 6, 90) : int(rnd, 40, 480); return a > b && a % 10 ? [a, b] : undefined; });
const PHR: Record<string, ((a: string, b: string) => string)[]> = {
  "+": [(a, b) => `the sum of ${a} and ${b}`, (a, b) => `${b} more than ${a}`, (a, b) => `${a} increased by ${b}`],
  [M]: [(a, b) => `the difference of ${a} and ${b}`, (a, b) => `${b} less than ${a}`, (a, b) => `${a} decreased by ${b}`, (a, b) => `subtract ${b} from ${a}`],
  [X]: [(a, b) => `the product of ${a} and ${b}`, (a, b) => `${a} times ${b}`, (a, b) => `${a} groups of ${b}`],
  [D]: [(a, b) => `the quotient of ${a} and ${b}`, (a, b) => `${a} divided by ${b}`, (a, b) => `${a} split into ${b} equal parts`, (a, b) => `divide ${a} by ${b}`],
};
const OPS = ["+", M, X, D], VERB: Record<string, string> = { "+": "add", [M]: "subtract", [X]: "multiply", [D]: "divide" };
const signs = (a: string, b: string, o: string, why: string): TCand[] => [
  ...(o === M || o === D ? [[`${b} ${o} ${a}`, `The numbers are in the wrong order: start with ${a}.`] as TCand] : []),
  ...OPS.filter((x) => x !== o).map((x): TCand => [`${a} ${x} ${b}`, `That would ${VERB[x]}. ${why}`]),
];
const wTo: Gen = (rnd, level) => {
  const o = pick(rnd, OPS), [x, y] = N1(rnd, o), [a, b] = [cm(x), cm(y)], p = pick(rnd, PHR[o])(a, b), [f, ...r] = signs(a, b, o, "");
  return tq(level, form(rnd, `Which expression matches the words "${p}"?`, `Write as an expression: ${p}. Which is right?`), `${a} ${o} ${b}`, [f, ...shuffled(rnd, r)].map(([e, t]): TCand => [e, t.trim()]), `${cap(p)}: ${VERB[o]}, starting with ${a}.`);
};
const wBack: Gen = (rnd, level) => {
  const o = pick(rnd, OPS), [x, y] = N1(rnd, o), [a, b] = [cm(x), cm(y)], p = pick(rnd, PHR[o])(a, b), w: TCand[] = [];
  if (o === M || o === D) w.push([pick(rnd, PHR[o])(b, a), `That starts with ${b}. The expression starts with ${a}.`]);
  for (const z of shuffled(rnd, OPS.filter((z) => z !== o))) w.push([pick(rnd, PHR[z])(a, b), `Those words tell you to ${VERB[z]}.`]);
  return tq(level, form(rnd, `Which words match ${a} ${o} ${b}?`, `How do you say ${a} ${o} ${b} in words?`), p, w, `The sign ${o} tells you to ${VERB[o]}, and ${a} comes first.`);
};
const wPart: Gen = (rnd, level) => {
  const k = int(rnd, 0, 3), n = int(rnd, 12, 60), d = int(rnd, 3, 9), f = re(() => { const t = int(rnd, 2, d - 1 || 2); let [x, y] = [t, d]; while (y) [x, y] = [y, x % y]; return t < d && x === 1 ? t : undefined; }), q = (p: string) => form(rnd, `Which expression means "${p}"?`, `Which expression matches these words: ${p}?`);
  if (k === 0) { const F = `${f}/${d}`; return tq(level, q(`${F} of ${n * d}`), `${F} ${X} ${n * d}`, [[`${n * d} ${D} ${F}`, "That asks how many times the fraction fits."], [`${n * d} ${M} ${F}`, "That only takes the fraction away."], [`${n * d} + ${F}`, "That only adds the fraction."]], "A fraction OF a number means multiply."); }
  const [w, m] = ([["half", 2], ["one third", 3], ["one fourth", 4]] as [string, number][])[int(rnd, 0, 2)], T = D3(re(() => { const t = int(rnd, 21, 195) * 100; return t % 1000 ? t : undefined; })), N = cm(n * m);
  if (k === 1) return tq(level, q(`${w} of ${N}`), `${N} ${D} ${m}`, [[`${N} ${X} ${m}`, `That makes it ${m} times as big.`], [`${N} ${M} ${m}`, `That only takes away ${m}.`], [`${m} ${D} ${N}`, "The numbers are in the wrong order."]], `${cap(w)} of a number is the number divided by ${m}.`);
  if (k === 2) { const [w2, z] = pick(rnd, [["double", 2], ["triple", 3], ["ten times", 10]] as [string, number][]); return tq(level, q(`${w2} ${T}`), `${z} ${X} ${T}`, [[`${z} + ${T}`, `That is only ${z} more.`], [`${T} ${D} ${z}`, "That makes it smaller."], [`${T} ${M} ${z}`, `That is ${z} less.`]], `${cap(w2)} means ${z} times as much.`); }
  const S = D3(int(rnd, 200, 400) * 100 + 50); return tq(level, q(`${T} less than ${S}`), `${S} ${M} ${T}`, [[`${T} ${M} ${S}`, `Start with ${S} and take ${T} away.`], [`${S} + ${T}`, "Less than means subtract."], [`${S} ${D} ${T}`, "Less than does not mean divide."]], `Start with ${S} and take ${T} away.`);
};
/** one-operation stories: [story, asked, sign, why]; the word in the story often points to another sign */
const ONE: ((a: string, b: string, W: string, V: string) => [string, string, string, string])[] = [
  (a, b, W, V) => [`${W} has ${a} cards. That is ${b} more than ${V} has.`, `the number of cards ${V} has`, M, `${V} has fewer cards than ${W}, so subtract.`],
  (a, b) => [`A club sold ${b} tickets and has ${a} tickets left.`, "the number of tickets the club had at first", "+", "Put the sold tickets back: add."],
  (a, b) => [`A choir has ${a} singers. A band has ${b} fewer members than the choir.`, "the number of members in the band", M, "Fewer means subtract."],
  (a, b, W, V) => [`${W} saved $${a}. That is ${b} times as much as ${V} saved.`, `the dollars ${V} saved`, D, `${V} saved less than ${W}, so divide.`],
  (a, b) => [`A machine makes ${a} buttons a minute.`, `the number of buttons it makes in ${b} minutes`, X, `There are ${b} equal groups of ${a}: multiply.`],
  (a, b, W) => [`${W} puts ${a} photos into an album, ${b} on each page.`, `the number of pages ${W} fills`, D, `Find how many groups of ${b} there are: divide.`],
];
const two = (rnd: Rnd) => shuffled(rnd, ["Mei", "Tao", "Ana", "Sam", "Lea", "Kai"]);
const which = (rnd: Rnd, a: string) => form(rnd, `Which expression gives ${a}?`, `Which expression can you use to find ${a}?`);
const wStory: Gen = (rnd, level) => {
  const f = pick(rnd, ONE), [W, V] = two(rnd), o = f("1", "2", W, V)[2], [x, y] = N1(rnd, o), [a, b] = [cm(x), cm(y)], [s, t, , why] = f(a, b, W, V);
  return tq(level, `${s} ${which(rnd, t)}`, `${a} ${o} ${b}`, shuffled(rnd, signs(a, b, o, "").map(([e, t]): TCand => [e, t.trim()])), why);
};
const wNot: Gen = (rnd, level) => {
  const o = pick(rnd, [M, D]), [x, y] = N1(rnd, o), [a, b] = [cm(x), cm(y)], L = PHR[o], i = int(rnd, 0, L.length - 1);
  return tq(level, `Which words do NOT match ${a} ${o} ${b}?`, L[i](b, a), shuffled(rnd, L.filter((_, j) => j !== i)).map((f): TCand => [f(a, b), "These words do match."]), `These words start with ${b}, but the expression starts with ${a}.`);
};
const wNum: Gen = (rnd, level) => {
  const o = pick(rnd, OPS), t = (lo: number, hi: number) => re(() => { const x = int(rnd, lo, hi) * 100; return x % 1000 ? x : undefined; }), b = o === X || o === D ? int(rnd, 3, 9) : t(12, 95), a = o === D ? b * t(12, 60) : t(100, 300), A = D3(a), B = o === X || o === D ? String(b) : D3(b), p = pick(rnd, PHR[o].slice(0, o === X || o === D ? 2 : 3))(A, B), v = calc(a, o, b), z = b < 100 ? b * 1000 : b;
  return re(() => { try { return d3q(level, form(rnd, `What is the value of "${p}"?`, `Find the number: ${p}.`), v, [[a + z, "That adds the two numbers."], [a - z, "That subtracts the two numbers."], ...(b < 100 ? [[a * b, "That multiplies the two numbers."], [a / b, "That divides the two numbers."]] as Cand[] : []), [v * 10, "The decimal point is one place too far right."], [v + 1000, "That is 1 too much."], [v - 100, "That is 0.1 too little."]], `${A} ${o} ${B} = ${D3(v)}.`); } catch { return undefined; } });
};

// ======================= 13.2.2 two operations =======================
type W2 = [string, (x: string, y: string, z: string) => string];
const GRP: W2[] = [
  [`(A + b) ${X} c`, (x, y, z) => `add ${x} and ${y}, then multiply by ${z}`],
  [`c ${X} (A + B)`, (x, y, z) => `${x} times the sum of ${y} and ${z}`],
  [`(A ${M} b) ${D} c`, (x, y, z) => `subtract ${y} from ${x}, then divide by ${z}`],
  [`(A + B) ${D} c`, (x, y, z) => `the sum of ${x} and ${y}, divided by ${z}`],
  [`A ${D} (b + c)`, (x, y, z) => `${x} divided by the sum of ${y} and ${z}`],
  [`c ${X} (A ${M} b)`, (x, y, z) => `${x} times the difference of ${y} and ${z}`],
];
const UNG: W2[] = [
  [`a ${X} B ${M} c`, (x, y, z) => `${z} less than the product of ${x} and ${y}`],
  [`A ${D} b + c`, (x, y, z) => `${z} more than the quotient of ${x} and ${y}`],
  [`A ${M} b ${X} c`, (x, y, z) => `subtract the product of ${y} and ${z} from ${x}`],
  [`A + b ${X} c`, (x, y, z) => `${x} plus the product of ${y} and ${z}`],
  [`A ${M} B ${D} c`, (x, y, z) => `${x} minus the quotient of ${y} and ${z}`],
];
const w2 = (rnd: Rnd, tab: W2[]) => { const [t, f] = pick(rnd, tab), e = mk(rnd, [t], () => true, 5, 600, { A: [15, 96] }), [x, y, z] = nums(e); return { e, w: f(x, y, z), n: [x, y, z] }; };
const inner = (e: string) => /\(([^()]*)\)/.exec(e)?.[1] ?? "";
const whyW = (e: string) => (e.includes("(") ? `${inner(e)} is one group and comes first, so it needs parentheses.` : `${step(tk(e), "ok").s.split(" = ")[0]} is done first anyway, so no parentheses are needed.`);
const tTo = (tab: W2[]): Gen => (rnd, level) => {
  const { e, w, n: [x, y, z] } = w2(rnd, tab), more: TCand[] = e === `${x} ${X} ${y} ${M} ${z}` ? [[`${z} ${M} ${x} ${X} ${y}`, `Take ${z} away from the product, not the product from ${z}.`]] : [];
  return eq(rnd, level, form(rnd, `Which expression matches these words: ${w}?`, `Write the words as an expression: ${w}. Which is right?`), e, whyW(e), more);
};
const GO: Record<string, string> = { "+": "plus", [M]: "minus", [X]: "times", [D]: "divided by" }, THEN: Record<string, string> = { "+": "then add", [M]: "then subtract", [X]: "then multiply by", [D]: "then divide by" };
const tBack: Gen = (rnd, level) => re(() => {
  const e = mk(rnd, [`(A + b) ${X} c`, `(A ${M} b) ${X} c`, `(A ${M} b) ${D} c`, `(A + B) ${D} c`, `c ${X} (A + B)`, `c ${X} (A ${M} b)`, `A ${M} b ${X} c`, `A + b ${X} c`, `A ${M} B ${D} c`], () => true, 5, 600, { A: [15, 96] }), [x, o, y, p, z] = tk(strip(e)), right = e.startsWith("(") ? "L" : "R";
  const L = (o: string, p: string) => `${x} ${GO[o]} ${y}, ${THEN[p]} ${z}`, R = (o: string, p: string) => `${y} ${GO[p]} ${z}, ${o === "+" ? "added to" : o === M ? "taken from" : THEN[o]} ${x}`;
  const f = right === "L" ? L : R, g = right === "L" ? R : L;
  // the value of other signs or another order: never the right one by chance
  const w = (left: boolean, o: string, p: string) => rv(left ? `(${x} ${o} ${y}) ${p} ${z}` : `${x} ${o} (${y} ${p} ${z})`), other = (left: boolean, o: string, p: string) => Math.abs(w(left, o, p) - rv(e)) > 1e-9, l = right === "L";
  if (!other(!l, o, p) || !other(l, SW[o], p) || !other(l, o, SW[p]) || !other(l, p, o)) return undefined;
  const c: TCand[] = [[g(o, p), `That works out ${right === "L" ? `${y} ${p} ${z}` : `${x} ${o} ${y}`} first.`], ...shuffled(rnd, [[f(SW[o], p), `The sign must be ${o}, not ${SW[o]}.`], [f(o, SW[p]), `The sign must be ${p}, not ${SW[p]}.`], [f(p, o), "The two signs are swapped."]] as TCand[])].filter(([t]) => t.length < 32) as TCand[];
  const a = f(o, p); return a.length > 31 || (right === "R" && o === D) || c.length < 3 ? undefined : tq(level, form(rnd, `Which steps match ${e}?`, `Which words tell how to work out ${e}?`), a, c, e.includes("(") ? "Start inside the parentheses." : `There are no parentheses, so ${VERB[p]} first.`);
});
const tNum: Gen = (rnd, level) => {
  const { e, w } = w2(rnd, [...GRP, ...UNG]), c = [...(e.includes("(") ? [strip(e)] : []), ...places(strip(e)).map((p) => p.e)].flatMap((o): Cand[] => { const r = run(o); return r && r.v !== val(e) ? [[r.v, `That is ${o}.`]] : []; });
  return nq(level, form(rnd, `What number do these words give: ${w}?`, `Write an expression for "${w}". What is its value?`), val(e), [...c, [run(e)!.m[0], "That is only the first step."], ...late(e)], `The expression is ${e}. ${how(e)}`);
};
const RIGHT = "Nothing: it is right";
/** "What should Sam change?": the parentheses are missing, or nothing is */
const fix = (rnd: Rnd, level: Level, text: string, W: string, e: string, why: string): Question | undefined => {
  const s = strip(e), l = tk(s), q = `${text} ${W} writes ${s}. What should ${W} change?`, ch = (o: string): TCand => [`Change ${o} to ${SW[o]}`, `The sign ${o} is right.`], 
    // a changed sign must not give the right value by chance
    ops = [...new Set(l.filter((t) => SW[t]))].filter((o) => !l.some((t, i) => t === o && Math.abs(rv(show([...l.slice(0, i), SW[o], ...l.slice(i + 1)])) - rv(e)) < 1e-9)); if (ops.length < (s === e ? 2 : 1)) return undefined;
  if (s === e) return tq(level, q, RIGHT, shuffled(rnd, [...places(s).filter((p) => rv(p.e) !== rv(s)).map((p): TCand => [`Put ${p.g} in parentheses`, `Then ${p.g} would come first, and that is wrong.`]).slice(0, 1), ...ops].map((x) => (typeof x === "string" ? ch(x) : x))), why);
  const f = step(l, "ok").s.split(" = ")[0];
  return tq(level, q, `Put ${inner(e)} in parentheses`, [[RIGHT, `Without parentheses, ${f} is done first.`], [`Put ${f} in parentheses`, `That changes nothing: ${f} is done first anyway.`], ...shuffled(rnd, [...ops]).map(ch)], why);
};
const tFix: Gen = (rnd, level) => re(() => { const { e, w } = w2(rnd, rnd() < 0.75 ? GRP : UNG.slice(1)); return fix(rnd, level, `The words are "${w}".`, who(rnd), e, whyW(e)); });
const tYes: Gen = (rnd, level) => {
  const o = pick(rnd, ["+", M]), e = mk(rnd, [`c ${X} (A ${o} b)`], () => true, 20, 900, { c: [3, 9], b: [3, 14] }), [c, a, b] = nums(e), sum = o === "+" ? "sum" : "difference";
  const R = pick(rnd, [`(${a} ${o} ${b}) ${X} ${c}`, `${c} ${X} ${a} ${o} ${c} ${X} ${b}`, e]), W = `First the ${sum} of ${a} and ${b}, then times ${c}.`;
  return tq(level, form(rnd, `Which matches "${c} times the ${sum} of ${a} and ${b}"?`, `Which expression means ${c} times the ${sum} of ${a} and ${b}?`), R, shuffled(rnd, [[`${c} ${X} ${a} ${o} ${b}`, `Only ${a} is multiplied here, not ${b}.`], [`${c} + (${a} ${o} ${b})`, `Here ${c} is added; "times" means multiply.`], [`${c} ${X} (${a} ${o === "+" ? M : "+"} ${b})`, `Here ${a} and ${b} are ${o === "+" ? "subtracted" : "added"}.`]].filter(([x]) => o === M || a > b || !x.includes(M)) as TCand[]).concat([[`(${a} ${o} ${b}) ${X} ${c + 1}`, `That is ${c + 1} times the ${sum}.`]]), W);
};

// ======================= stories =======================
type St = { s: string; t: string; e: string; w: string; n: string[]; W: string };
type Sm = [string, Rg, number, number, (n: string[], W: string) => [string, string, string]];
const st = (rnd: Rnd, tab: Sm[]): St => { const [tpl, R, lo, hi, f] = pick(rnd, tab), W = who(rnd), e = mk(rnd, [tpl], () => true, lo, hi, R), n = nums(e), [s, t, w] = f(n, W); return { s, t, e, w, n, W }; };
const EZ: Sm[] = [
  [`a ${X} b + C`, { a: [3, 9], b: [12, 30], C: [13, 45] }, 40, 400, ([a, b, c], W) => [`${W} buys ${a} packs of ${b} stickers and gets ${c} more stickers from a friend.`, `the number of stickers ${W} gets`, "Multiply for the packs, then add the stickers from the friend."]],
  [`A ${M} b ${X} c`, { A: [150, 480], b: [4, 12], c: [12, 24] }, 20, 400, ([a, b, c]) => [`A shop has ${a} mugs. It sells ${b} boxes of ${c} mugs.`, "the number of mugs left in the shop", "Multiply for the boxes, then subtract from all the mugs."]],
  [`A ${D} b + c`, { A: [72, 300], b: [6, 15], c: [3, 9] }, 9, 60, ([a, b, c]) => [`${b} children share ${a} pencils equally. Each child already has ${c} pencils.`, "the number of pencils each child has now", "Divide to share, then add the pencils each child had."]],
  [`a ${X} b ${M} c`, { a: [4, 9], b: [14, 38], c: [10, 25] }, 20, 400, ([a, b, c], W) => [`${W} buys ${a} tickets for $${b} each and uses a coupon for $${c} off the total.`, `the dollars ${W} pays`, "Multiply for the tickets, then subtract the coupon once."]],
];
const EG: Sm[] = [
  [`(a + b) ${X} c`, { a: [11, 18], b: [9, 17], c: [4, 12] }, 60, 500, ([a, b, c]) => [`A class has ${a} girls and ${b} boys. Each child makes ${c} paper cranes.`, "the number of paper cranes", "Add all the children first, then multiply."]],
  [`(A ${M} b) ${D} c`, { A: [90, 300], b: [12, 40], c: [4, 12] }, 6, 60, ([a, b, c], W) => [`${W} has ${a} beads and gives ${b} away. The other beads go into ${c} bags, the same number in each.`, "the number of beads in each bag", "Subtract the beads given away first, then divide the rest."]],
  [`a ${X} (B ${M} c)`, { a: [3, 9], B: [22, 60], c: [4, 15] }, 30, 450, ([a, b, c], W) => [`A toy costs $${b}. Today each toy costs $${c} less. ${W} buys ${a} toys today.`, `the dollars ${W} pays`, "Find the price of one toy today first, then multiply."]],
  [`(A + B) ${D} c`, { A: [60, 190], B: [50, 150], c: [6, 15] }, 8, 50, ([a, b, c]) => [`A farmer picks ${a} red apples and ${b} green apples and packs them all in bags of ${c}.`, "the number of bags", "Add all the apples first, then divide."]],
];
const MD4: Sm[] = [
  [`a ${X} b + c ${X} d`, { a: [6, 15], b: [16, 30], c: [3, 12], d: [10, 24] }, 100, 800, ([a, b, c, d]) => [`A hall has ${a} rows of ${b} seats and ${c} rows of ${d} seats.`, "the number of seats in the hall", "Multiply for each kind of row, then add."]],
  [`(a ${X} b ${M} c) ${D} d`, { a: [5, 12], b: [18, 36], c: [4, 20], d: [4, 9] }, 10, 100, ([a, b, c, d]) => [`A baker makes ${a} trays of ${b} rolls. ${c} rolls burn. The other rolls go into bags of ${d}.`, "the number of bags", "Find how many rolls are good first, then divide."]],
  [`A ${M} b ${X} c ${M} d`, { A: [90, 200], b: [3, 7], c: [11, 19], d: [3, 9] }, 8, 150, ([a, b, c, d], W) => [`${W} has $${a}. ${W} buys ${b} books for $${c} each and a pen for $${d}.`, `the dollars ${W} has left`, "Take away the cost of all the books and the cost of the pen."]],
  [`(A + B) ${D} c + d`, { A: [24, 60], B: [80, 200], c: [8, 14], d: [2, 5] }, 9, 40, ([a, b, c, d]) => [`${a} adults and ${b} children ride in full vans of ${c} people. ${d} more vans carry the bags.`, "the number of vans", "Add the people, divide by the people in a van, then add the vans for the bags."]],
];
const HD: Sm[] = [
  [`(a ${X} b + c ${M} D) ${D} e`, { a: [5, 9], b: [12, 24], c: [6, 11], D: [12, 40], e: [3, 9] }, 10, 60, ([a, b, c, d, e]) => [`A club gets ${a} boxes of ${b} shirts and ${c} more shirts. It gives ${d} shirts away and puts the rest in ${e} equal piles.`, "the number of shirts in each pile", "Find all the shirts that are left first, then divide."]],
  [`a ${X} (b ${X} c ${M} D)`, { a: [4, 8], b: [15, 30], c: [2, 4], D: [10, 28] }, 60, 700, ([a, b, c, d], W) => [`For ${a} days, ${W} sells ${b} lemonades a day for $${c} each and pays $${d} a day for lemons.`, `the dollars ${W} keeps in all`, "Find what is kept in one day first, then multiply by the days."]],
  [`a ${X} (b + c) ${X} d + E`, { a: [3, 6], b: [7, 12], c: [6, 11], d: [2, 5], E: [13, 30] }, 90, 600, ([a, b, c, d, e]) => [`${a} teams each have ${b} girls and ${c} boys. Each child gets ${d} ride tickets, and the coaches get ${e} tickets in all.`, "the number of ride tickets", "Find all the children first, multiply by the tickets for each, then add the coaches' tickets."]],
  [`a ${X} (b + c ${X} d)`, { a: [6, 14], b: [5, 15], c: [2, 4], d: [8, 20] }, 100, 900, ([a, b, c, d]) => [`A school buys ${a} art sets. Each set has ${b} brushes and ${c} boxes of ${d} crayons.`, "the number of brushes and crayons", "Find what is in one set first, then multiply by the sets."]],
];
const sEx = (tab: Sm[]): Gen => (rnd, level) => { const x = st(rnd, tab); return eq(rnd, level, `${x.s} ${which(rnd, x.t)}`, x.e, x.w); };
const sYes: Gen = (rnd, level) => {
  const x = st(rnd, [EG[0], EG[2], EG[2], EG[0]]), [a, b, c] = x.n, g = x.e.startsWith("("), o = g ? "+" : M;
  const [k, p, q] = g ? [c, a, b] : [a, b, c], R = pick(rnd, [x.e, g ? `${k} ${X} (${p} ${o} ${q})` : `(${p} ${o} ${q}) ${X} ${k}`, `${p} ${X} ${k} ${o} ${q} ${X} ${k}`]);
  return tq(level, `${x.s} Which expression gives ${x.t}?`, R, shuffled(rnd, [g ? [`${p} + ${q} ${X} ${k}`, `Only ${q} is multiplied here, not ${p}.`] : [`${k} ${X} ${p} ${M} ${q}`, `Here $${q} is taken off only once, not for each toy.`],
    [`(${p} ${o} ${q}) + ${k}`, `Here ${k} is added; multiply by ${k}.`], g ? [`${p} ${X} ${k} + ${q}`, `Only ${p} is multiplied here, not ${q}.`] : [`${k} ${X} (${p} + ${q})`, `Here $${q} is added; it must be taken off.`]] as TCand[]), `${x.e} works inside the parentheses first, then multiplies by ${k}.`);
};
const sFix: Gen = (rnd, level) => re(() => { const x = st(rnd, rnd() < 0.75 ? [...EG, MD4[1], MD4[3], HD[3]] : [...EZ.slice(0, 2), MD4[0]]), V = re(() => { const v = who(rnd); return v !== x.W ? v : undefined; }); return fix(rnd, level, `${x.s} To find ${x.t},`, V, x.e, x.w); });

// ======================= 13.3.1 comparing without calculating =======================
const EE = (rnd: Rnd, hi = 480) => re(() => { const a = int(rnd, 103, hi), b = int(rnd, 17, 98); return a % 10 && b % 10 ? `${a} ${pick(rnd, ["+", M])} ${b}` : undefined; });
const cHow: Gen = (rnd, level) => {
  const E = EE(rnd), k = int(rnd, 3, 9), i = int(rnd, 0, 3), f = [`${k} ${X} (${E})`, `(${E}) ${D} ${k}`, `(${E}) + ${k}`, `(${E}) ${M} ${k}`][i];
  const o: TCand[] = [[`It is ${k} times as large`, `That would be ${k} ${X} (${E}).`], [`It is 1/${k} as large`, `That would be (${E}) ${D} ${k}.`], [`It is ${k} more`, `That would be (${E}) + ${k}.`], [`It is ${k} less`, `That would be (${E}) ${M} ${k}.`]];
  return tq(level, form(rnd, `Do not calculate. How does ${f} compare with ${E}?`, `Look at ${f}. How does its value compare with ${E}?`), o[i][0], o, `The group ${E} is in both; look at what happens to it.`);
};
const cTrue: Gen = (rnd, level) => re(() => {
  const E = EE(rnd, 190), k = int(rnd, 3, 9), j = int(rnd, 3, 9), m = int(rnd, 2, 9); if (k === j) return undefined;
  const P: [string, string][] = shuffled(rnd, [[`${k} ${X} (${E})`, `${j} ${X} (${E})`], [`(${E}) ${D} ${k}`, E], [E, `(${E}) ${M} ${m}`], [`(${E}) + ${m}`, E], [E, `${k} ${X} (${E})`], [`(${E}) ${D} ${k}`, `(${E}) ${D} ${j}`]]).slice(0, 4) as [string, string][];
  const s = P.map(([a, b], i): TCand => { const g = rv(a) > rv(b), sg = (i === 0) === g ? ">" : "<"; return [`${a} ${sg} ${b}`, `${a} is ${g ? "greater" : "less"} than ${b}.`]; });
  return s.some(([t]) => t.length > 31) ? undefined : tq(level, form(rnd, "Do not calculate. Which statement is true?", `Which of these is true? Look at the group ${E}; do not calculate.`), s[0][0], s.slice(1), "The same group is on both sides; only what is done to it is different.");
});
const cPick: Gen = (rnd, level) => {
  const E = EE(rnd), [a, o, b] = tk(E), k = int(rnd, 3, 9), i = int(rnd, 0, 2);
  if (i === 0) return eq(rnd, level, `Which expression is ${k} times as large as ${E}?`, `${k} ${X} (${E})`, `Multiply the whole group ${E} by ${k}.`, [[`${k} ${X} ${E}`, `Only ${a} is multiplied by ${k}.`], [`${E} + ${k}`, `That is ${k} more, not ${k} times as large.`], [`${a} ${o} ${k} ${X} ${b}`, `Only ${b} is multiplied by ${k}.`]]);
  if (i === 1) return eq(rnd, level, `Which expression is 1/${k} as large as ${E}?`, `(${E}) ${D} ${k}`, `Divide the whole group ${E} by ${k}.`, [[`${E} ${D} ${k}`, `Only ${b} is divided by ${k}.`], [`${k} ${X} (${E})`, `That is ${k} times as large.`], [`${E} ${M} ${k}`, `That is only ${k} less.`]]);
  const d = int(rnd, 11, 29); return eq(rnd, level, `Which expression is ${d} more than ${k} times ${E}?`, `${k} ${X} (${E}) + ${d}`, `First ${k} times the whole group, then ${d} more.`, [[`${k} ${X} (${E} + ${d})`, `That multiplies the ${d} too.`], [`${k} ${X} ${E} + ${d}`, `Only ${a} is multiplied by ${k}.`], [`${d} ${X} (${E}) + ${k}`, "The two numbers are swapped."]]);
};
const cMore: Gen = (rnd, level) => {
  const E = EE(rnd), d = int(rnd, 1, 3), j = int(rnd, 4, 9), k = j + d, g = (n: number) => (n === 1 ? E : `${n} ${X} (${E})`), W = `${k} groups are ${d} group${d > 1 ? "s" : ""} more than ${j} groups of ${E}.`;
  return tq(level, `Do not calculate. How much greater is ${g(k)} than ${g(j)}?`, g(d), [[String(d), `The difference is ${d} whole group${d > 1 ? "s" : ""}, not ${d}.`], [g(k + j), "That adds the two amounts."], [g(d === 1 ? 2 : d - 1), "Count again how many groups more there are."]], W);
};
const cOrd: Gen = (rnd, level) => {
  const E = EE(rnd), k = int(rnd, 2, 9), m = int(rnd, 3, 12), up = rnd() < 0.5, L = ["A", "B", "C"], T = shuffled(rnd, [`${k} ${X} (${E})`, `(${E}) ${D} ${k}`, rnd() < 0.5 ? `(${E}) + ${m}` : `(${E}) ${M} ${m}`]);
  const ord = [0, 1, 2].sort((x, y) => (up ? 1 : -1) * (rv(T[x]) - rv(T[y]))).map((i) => L[i]), a = ord.join(", ");
  const c = shuffled(rnd, [[0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1]]).slice(0, 2).map((p): TCand => [p.map((i) => ord[i]).join(", "), "Two of them are in the wrong places."]);
  return tq(level, `A = ${T[0]}, B = ${T[1]}, C = ${T[2]}. Do not calculate. Put them in order from ${up ? "least to greatest" : "greatest to least"}.`, a, [[[...ord].reverse().join(", "), `That goes from ${up ? "greatest to least" : "least to greatest"}.`], ...c], `Dividing the group ${E} makes it much smaller, multiplying it makes it much larger, and ${T.some((t) => t.includes(`) ${M}`)) ? "taking away" : "adding"} ${m} changes it only a little.`);
};
const cSay: Gen = (rnd, level) => {
  const E = EE(rnd, 390).replace(M, "+"), [P, Q] = two(rnd), k = int(rnd, 2, 9), m = int(rnd, 11, 29), o = pick(rnd, ["+", M]), w = (s: string) => (s === "+" ? "more" : "less");
  return tq(level, `${P} scores ${E} points in a game. ${Q} scores ${k} ${X} (${E}) ${o} ${m} points. ${form(rnd, `Which words tell ${Q}'s score?`, `How does ${Q}'s score compare with ${P}'s?`)}`, `${m} ${w(o)} than ${k} times ${P}'s`, [[`${m} ${w(SW[o])} than ${k} times ${P}'s`, `The sign ${o} means ${m} ${w(o)}.`], [`${k} ${w(o)} than ${m} times ${P}'s`, `${P}'s score is multiplied by ${k}, not by ${m}.`], [`${m} ${w(o)} than 1/${k} of ${P}'s`, `${P}'s score is multiplied by ${k}, not divided.`]], `${P}'s score is the group ${E}: ${k} times that group, then ${m} ${w(o)}.`);
};

// ======================= 13.4.1 and 13.4.3 stories with a number answer =======================
/** the wrong numbers of a story: a step too early, the steps in another order */
const early = (rnd: Rnd, e: string): Cand[] => {
  const r = run(e)!, s = strip(e);
  return [...shuffled(rnd, r.m.slice(0, -1).map((v, i): Cand => [v, `That is only ${r.s[i].split(" = ")[0]}. The question asks for more.`])), ...shuffled(rnd, [...(s === e ? [] : [s]), ...places(s).map((p) => p.e)].flatMap((o): Cand[] => { const x = run(o); return x ? [[x.v, `That does the steps in the wrong order: ${o}.`]] : []; }))];
};
type Nm = [string, Rg, number, number, (n: string[], W: string) => string];
const nQ = (...tab: Nm[]): Gen => (rnd, level) => { const [tpl, R, lo, hi, f] = pick(rnd, tab), e = mk(rnd, [tpl], () => true, lo, hi, R), v = val(e); return nq(level, f(nums(e), who(rnd)), v, [...early(rnd, e), ...late(e)], how(e), v > 1000 ? 100 : v > 200 ? 10 : 1); };
const yRow = nQ(
  [`(a ${X} b ${M} c) ${X} d`, { a: [8, 15], b: [12, 24], c: [9, 38], d: [5, 9] }, 300, 3000, ([a, b, c, d]) => `A theater has ${a} rows of ${b} seats. For a show, ${c} seats are empty, and each person in the other seats paid $${d}. How many dollars did the theater get?`],
  [`a ${X} b ${M} c ${X} d`, { a: [14, 28], b: [24, 48], c: [8, 13], d: [15, 36] }, 60, 1000, ([a, b, c, d]) => `A farm packs ${a} crates of ${b} apples and ${c} crates of ${d} oranges. How many more apples than oranges are packed?`]);
const yBike = nQ(
  [`A ${M} (b ${X} c ${M} d)`, { A: [190, 420], b: [12, 25], c: [6, 14], d: [15, 48] }, 20, 300, ([a, b, c, d], W) => `${W} wants a bike that costs $${a}. ${W} saves $${b} a week for ${c} weeks, but then spends $${d} of it. How many more dollars does ${W} need?`],
  [`a ${X} (5 ${X} b + c)`, { a: [4, 12], b: [6, 14], c: [15, 28] }, 150, 1200, ([a, , b, c], W) => `${W} swims ${b} laps on each of 5 days and ${c} laps on Saturday, every week. How many laps does ${W} swim in ${a} weeks?`]);
const yPack = nQ(
  [`a ${X} b ${D} c ${X} d`, { a: [12, 36], b: [10, 25], c: [6, 15], d: [4, 14] }, 60, 900, ([a, b, c, d]) => `A printer makes ${a} cards a minute. After ${b} minutes, all the cards go into packs of ${c}. Each pack sells for $${d}. How many dollars do all the packs bring in?`],
  [`(A + B) ${D} c ${X} d`, { A: [80, 200], B: [70, 180], c: [12, 20], d: [4, 11] }, 60, 300, ([a, b, c, d]) => `A gardener plants ${a} tulips and ${b} roses in rows of ${c}. Each row takes ${d} minutes. How many minutes does all the planting take?`]);
const yShare = nQ(
  [`(a ${X} b + c) ${D} d`, { a: [28, 65], b: [3, 6], c: [16, 48], d: [4, 9] }, 20, 80, ([a, b, c, d]) => `${d} friends rent a boat for ${b} hours. The boat costs $${a} an hour, and they buy snacks for $${c}. They share the whole cost equally. How many dollars does each friend pay?`],
  [`(A ${M} b ${X} c) ${D} d`, { A: [150, 330], b: [12, 18], c: [6, 11], d: [7, 13] }, 6, 25, ([a, b, c, d], W) => `${W} washes cars for $${d} each and mows lawns for $${b} each. After ${c} lawns and some cars, ${W} has $${a}. How many cars did ${W} wash?`]);
const yBus: Gen = (rnd, level) => {
  if (rnd() < 0.5) {
    const [a, b, c] = re(() => { const x = [int(rnd, 140, 380), int(rnd, 12, 28), int(rnd, 32, 52)]; const r = (x[0] + x[1]) % x[2]; return r > 0 && r < x[2] - 1 ? x : undefined; }), d = int(rnd, 12, 38) * 10, p = a + b, k = Math.floor(p / c), n = (k + 1) * d;
    return nq(level, `${a} students and ${b} teachers go to a museum by bus. Each bus holds ${c} people and costs $${d}. How many dollars do the buses cost?`, n, [[k * d, `${k} buses are not enough: ${p - k * c} ${p - k * c === 1 ? "person has" : "people have"} no seat.`], [Math.ceil(a / c) * d, "The teachers need seats too."], [k + 1, "That is the number of buses, not the cost."], [(k + 2) * d, "That is one bus too many."]], `${a} + ${b} = ${p} people. ${p} ${D} ${c} is ${k} with ${p - k * c} left over, so they need ${k + 1} buses. ${k + 1} ${X} ${d} = ${cm(n)}.`, d);
  }
  const [a, b] = re(() => { const x = [int(rnd, 130, 340), int(rnd, 6, 14)]; return x[0] % x[1] ? x : undefined; }), c = int(rnd, 15, 29), k = Math.floor(a / b);
  return nq(level, `A baker has ${a} eggs. Each cake takes ${b} eggs and sells for $${c}. The baker makes as many cakes as possible and sells them all. How many dollars does the baker get?`, k * c, [[(k + 1) * c, `There are not enough eggs for ${k + 1} cakes.`], [k, "That is the number of cakes, not the dollars."], [(k - 1) * c, "The baker can make one more cake."], [a * c, "Each cake takes many eggs: divide first."]], `${a} ${D} ${b} is ${k} with ${a % b} left over, so there are ${k} cakes. ${k} ${X} ${c} = ${cm(k * c)}.`, c);
};
const ySave: Gen = (rnd, level) => {
  if (rnd() < 0.5) return nQ([`(A ${M} b ${X} c) ${D} d`, { A: [280, 560], b: [18, 34], c: [6, 11], d: [4, 9] }, 12, 60, ([a, b, c, d], W) => `${W}'s book has ${a} pages. ${W} reads ${b} pages a day for ${c} days and wants to read the rest in ${d} days, the same number each day. How many pages a day is that?`])(rnd, level);
  const [p, k] = [int(rnd, 4, 8), int(rnd, 3, 7)], c = int(rnd, 4, 9), b = p * c - int(rnd, 3, 2 * p - 1), n = p * k, s = n * c - k * b, W = who(rnd);
  return nq(level, `${W} needs ${n} notebooks. Shop A sells packs of ${p} for $${b}. Shop B sells single notebooks for $${c}. How many dollars does ${W} save by buying packs at Shop A?`, s, [[p * c - b, "That is what one pack saves."], [k * b, "That is the whole cost at Shop A."], [n * c, "That is the whole cost at Shop B."], [n * c - b, `${W} needs ${k} packs, not one.`]], `Shop A: ${n} ${D} ${p} = ${k} packs, ${k} ${X} ${b} = ${cm(k * b)}. Shop B: ${n} ${X} ${c} = ${cm(n * c)}. ${cm(n * c)} ${M} ${cm(k * b)} = ${cm(s)}.`);
};

// ---- 13.4.3 one or two operations with large numbers: which one fits? ----
const hw = (a: number, o: string, b: number) => `${cm(a)} ${o} ${cm(b)} = ${cm(calc(a, o, b))}.`;
const zComp: Gen = (rnd, level) => {
  const a = int(rnd, 21000, 68000), b = int(rnd, 2300, 9800), k = rnd() < 0.5, p = rnd() < 0.5, v = k ? a + b : a - b;
  const q = p ? `A stadium had ${cm(a)} fans on Friday. That was ${cm(b)} ${k ? "fewer" : "more"} than on Saturday. How many fans came on Saturday?` : `A city library lent ${cm(a)} books in May, ${cm(b)} ${k ? "fewer" : "more"} than in June. How many books did it lend in June?`;
  return nq(level, q, v, [[k ? a - b : a + b, k ? "The other number is larger: add." : "The other number is smaller: subtract."], [v + 1000, "Check the thousands: that is 1,000 too many."], [v - 100, "Check the hundreds: that is 100 too few."], [v - 1000, "Check the thousands: that is 1,000 too few."]], hw(a, k ? "+" : M, b), 10);
};
const zTimes: Gen = (rnd, level) => {
  const a = int(rnd, 124, 486), b = int(rnd, 23, 68), v = a * b;
  return nq(level, form(rnd, `A factory makes ${a} lamps a day. How many lamps does it make in ${b} days?`, `A train ticket costs $${a}. How many dollars do ${b} tickets cost?`), v, [[a * (b % 10) + a * Math.floor(b / 10), `The ${Math.floor(b / 10)} in ${b} stands for tens.`], [v + a, `That is one ${a} too many.`], [v - a, `That is one ${a} too few.`], [a + b, "These are equal groups: multiply, do not add."]], hw(a, X, b), 100);
};
const zDiv: Gen = (rnd, level) => {
  const b = int(rnd, 14, 48), v = int(rnd, 42, 186), a = b * v;
  return nq(level, form(rnd, `${cm(a)} chairs stand in rows of ${b}. How many rows are there?`, `A town library has ${cm(a)} books. That is ${b} times as many as the school has. How many books does the school have?`), v, [[v * 10, "That is 10 times too many. Check the place value."], [a - b, "Divide to find it, do not subtract."], [v + 10, "That is 10 too many. Check the tens."], [v - 10, "That is 10 too few. Check the tens."]], hw(a, D, b));
};
const zRest: Gen = (rnd, level) => {
  const b = int(rnd, 24, 48), v = int(rnd, 21, 79), r = int(rnd, 4, b - 3), a = b * v + r, k = int(rnd, 0, 2), w = `${cm(b * v)} is ${v} ${X} ${b}, and ${r} are left.`;
  const c: Cand[] = [[v, "That is the number of full boxes."], [v + 1, "That is the number of boxes for all the pens."], [r, "That is the number of pens left over."], [b - r, "That is how many more pens would fill one more box."]];
  return nq(level, `A shop packs ${cm(a)} pens in boxes of ${b}. ${["How many boxes are full?", "How many boxes does it need for all the pens?", "How many pens are left after the full boxes?"][k]}`, [v, v + 1, r][k], c, w);
};
const zRate = nQ(
  [`A ${D} b ${X} c`, { A: [1200, 5200], b: [6, 14], c: [15, 30] }, 2000, 9900, ([a, b, c]) => `A museum had ${a} visitors in ${b} days, the same number each day. How many visitors come in ${c} days if this goes on?`],
  [`A ${M} b ${X} c`, { A: [8200, 15800], b: [140, 280], c: [18, 34] }, 1100, 9000, ([a, b, c]) => `A school needs $${a} for a new playground. ${c} classes raise $${b} each. How many dollars are still missing?`],
);
const zExtra: Gen = (rnd, level) => {
  if (rnd() < 0.5) {
    const a = int(rnd, 11, 18), b = int(rnd, 62, 96), t = int(rnd, 105, 195), s = int(rnd, 60, 290), p = a * b - s, v = s;
    return nq(level, `A train has ${a} cars with ${b} seats each. It rides for ${t} minutes with ${cm(p)} people, one in each seat. How many seats are empty?`, v, [[a * b, "That is the number of all the seats."], [s + t, "The minutes do not belong in this answer."], [a * b + p, "Subtract the people from the seats, do not add them."], ...(s > t ? [[s - t, "The minutes do not belong in this answer."] as Cand] : [])], `The minutes are not needed. ${hw(a, X, b)} ${hw(a * b, M, p)}`, 10);
  }
  const b = int(rnd, 12, 25), v = int(rnd, 24, 68), c = int(rnd, 120, 480), a = b * v + c, t = int(rnd, 5, 9);
  return nq(level, `A ${t}-year-old club has ${cm(a)} stamps. It sells ${c} of them and puts the rest into ${b} albums, the same number in each. How many stamps are in each album?`, v, [[a - c, "That is the number of all the stamps that are left."], [v + t, "The club's age does not belong in this answer."], [v - t, "The club's age does not belong in this answer."], [v + 10, "That is 10 too many. Check the tens."]], `The club's age is not needed. ${hw(a, M, c)} ${hw(b * v, D, b)}`);
};

// ======================= 13.4.2 one expression for a story =======================
/** story, asked, why; the parts of the expression and what they stand for (others: what they do not stand for) */
type Us = { m: Sm; p: (n: string[]) => [string, string, TCand[]] };
const no = (...l: string[]): TCand[] => l.map((x) => [x, "Look at what the two numbers count."]);
const U: Record<string, Us> = {
  pens: { m: [`a ${X} (b + c)`, { a: [6, 14], b: [4, 9], c: [2, 5] }, 40, 200, ([a, b, c], W) => [`${W} buys ${a} notebooks for $${b} each and ${a} pens for $${c} each.`, `the dollars ${W} pays`, "One notebook and one pen together, then times how many of each."]], p: ([a, b, c]) => [`${b} + ${c}`, "dollars for 1 notebook + 1 pen", no("dollars for all the notebooks", "all the notebooks and pens", `dollars for ${a} pens`)] },
  team: { m: [`A ${D} (b ${M} c)`, { A: [36, 160], b: [13, 22], c: [3, 7] }, 3, 12, ([a, b, c]) => [`A team has ${b} players, and ${c} of them stay home. The others share ${a} orange slices equally.`, "the number of slices each player gets", "Find how many players share first, then divide."]], p: ([, b, c]) => [`${b} ${M} ${c}`, "players who share the slices", no("players who stay home", "slices for each player", "slices that are left")] },
  show: { m: [`A ${X} b + C ${X} d`, { A: [15, 40], b: [9, 14], C: [22, 60], d: [4, 8] }, 200, 900, ([a, b, c, d]) => [`A show sells ${a} adult tickets for $${b} each and ${c} child tickets for $${d} each.`, "the dollars from all the tickets", "Multiply for each kind of ticket, then add."]], p: ([a, b]) => [`${a} ${X} ${b}`, "dollars from adult tickets", no("the number of adults", "dollars from all the tickets", "dollars from child tickets")] },
  work: { m: [`(a + b) ${X} c`, { a: [4, 9], b: [3, 8], c: [11, 18] }, 80, 300, ([a, b, c], W) => [`${W}'s aunt works ${a} hours on Monday and ${b} hours on Tuesday for $${c} an hour.`, "the dollars for both days", "Add the hours first, then multiply by the dollars for one hour."]], p: ([a, b]) => [`${a} + ${b}`, "hours of work on both days", no("dollars for both days", "hours of work on Tuesday", "dollars for one hour")] },
  pear: { m: [`(a ${X} b ${M} c) ${D} d`, { a: [5, 12], b: [16, 32], c: [12, 30], d: [4, 9] }, 10, 80, ([a, b, c, d], W) => [`${W} picks ${a} baskets of ${b} pears, gives ${c} pears away, and puts the rest into ${d} equal bags.`, "the number of pears in each bag", "Find the pears that are left first, then divide."]], p: ([a, b, c]) => [`${a} ${X} ${b} ${M} ${c}`, "pears that are left", no("all the pears picked", "pears in each bag", "pears given away")] },
  shelf: { m: [`a ${X} (b + c) ${M} d`, { a: [5, 9], b: [18, 35], c: [6, 14], d: [15, 40] }, 80, 400, ([a, b, c, d]) => [`A club has ${a} shelves. Each shelf holds ${b} books and ${c} games. ${d} of these things are lent out.`, "the number of things still on the shelves", "Find what one shelf holds, multiply by the shelves, then subtract."]], p: ([, b, c]) => [`${b} + ${c}`, "things on one shelf", no("things on all the shelves", "things that are lent out", "books on all the shelves")] },
  pass: { m: [`a ${X} b ${X} c ${M} D`, { a: [6, 12], b: [4, 8], c: [3, 5], D: [45, 95] }, 10, 200, ([a, b, c, d]) => [`A bus ride costs $${c}. In ${b} weeks, Sam's uncle takes ${a} rides a week. A pass for all those rides costs $${d}.`, "the dollars the pass saves", "Find the cost of all the rides, then subtract the cost of the pass."]], p: ([a, b]) => [`${a} ${X} ${b}`, "rides in all the weeks", no("dollars for one week", "dollars for all the rides", "rides in one week")] },
};
const HU: Sm[] = [
  [`[A ${M} (b ${X} c + d ${X} e)] ${D} f`, { A: [300, 600], b: [4, 9], c: [12, 22], d: [3, 8], e: [14, 25], f: [3, 9] }, 10, 90, ([a, b, c, d, e, f]) => [`A school has $${a} for sports. It buys ${b} balls for $${c} each and ${d} nets for $${e} each. ${f} teams share the rest equally.`, "the number of dollars each team gets", ""]],
  [`a ${X} (b + c ${X} d) ${M} E`, { a: [4, 9], b: [6, 14], c: [2, 5], d: [7, 13], E: [15, 40] }, 80, 600, ([a, b, c, d, e]) => [`A hotel has ${a} floors. Each floor has ${b} big rooms and ${c} halls with ${d} small rooms each. ${e} rooms are closed.`, "the number of open rooms", ""]],
  [`(A + B) ${X} c ${D} d`, { A: [36, 90], B: [24, 80], c: [4, 9], d: [6, 15] }, 20, 120, ([a, b, c, d]) => [`A bakery makes ${a} muffins and ${b} rolls an hour for ${c} hours and packs them all in boxes of ${d}.`, "the number of boxes", ""]],
];
const ust = (rnd: Rnd, ks: string[]) => { const u = U[pick(rnd, ks)]; return { ...st(rnd, [u.m]), u }; };
const xVal: Gen = (rnd, level) => { const x = ust(rnd, ["pens", "team", "show", "work"]); return nq(level, `${x.s} ${x.e} gives ${x.t}. ${form(rnd, "What is its value?", "Work it out. What do you get?")}`, val(x.e), [...slips(x.e), ...early(rnd, x.e), ...late(x.e)], how(x.e)); };
const xMean: Gen = (rnd, level) => { const x = ust(rnd, Object.keys(U)), [p, a, c] = x.u.p(x.n); return tq(level, `${x.s} ${x.e} gives ${x.t}. ${form(rnd, `What does ${p} stand for?`, `What does the part ${p} tell you?`)}`, a, shuffled(rnd, c), x.w); };
const xSolve = (tab: () => Sm[]): Gen => (rnd, level) => { const x = st(rnd, tab()); return nq(level, `${x.s} ${form(rnd, `Write one expression for the story. What is ${x.t}?`, `Use one expression to find ${x.t}. What is it?`)}`, val(x.e), [...early(rnd, x.e), ...late(x.e)], `The expression is ${x.e}. ${how(x.e)}`); };
/** right and wrong expressions for a story, for two children */
const xWho: Gen = (rnd, level) => re(() => {
  const x = ust(rnd, ["pens", "work", "shelf"]), [a, b, c, d] = x.n, [P, Q] = two(rnd).filter((w) => w !== x.W);
  const [ok, bad]: [string[], string[]] = x.e.startsWith("(") ? [[x.e, `${a} ${X} ${c} + ${b} ${X} ${c}`], [`${a} + ${b} ${X} ${c}`, `${a} ${X} ${b} ${X} ${c}`]] : d ? [[x.e, `${a} ${X} ${b} + ${a} ${X} ${c} ${M} ${d}`], [`${a} ${X} ${b} + ${c} ${M} ${d}`, `${a} ${X} (${b} + ${c} ${M} ${d})`]] : [[x.e, `${a} ${X} ${b} + ${a} ${X} ${c}`], [`${a} ${X} ${b} + ${c}`, `${a} + ${b} ${X} ${c}`]];
  if (bad.some((o) => rv(o) === val(x.e) || rv(o) <= 0)) return undefined;
  const [g, h] = [shuffled(rnd, ok), shuffled(rnd, bad)], k = int(rnd, 0, 3), [p, q] = k === 0 ? [g[0], h[0]] : k === 1 ? [h[0], g[0]] : k === 2 ? g : h, o = [`Only ${P}'s`, `Only ${Q}'s`, "Both of them", "Neither of them"];
  const t = (N: string, y: string) => `${N}'s expression ${rv(y) === val(x.e) ? "fits" : "does not fit"} the story.`, w = `${t(P, p)} ${t(Q, q)}`;
  return tq(level, `${x.s} To find ${x.t}, ${P} writes ${p} and ${Q} writes ${q}. Whose expression is right?`, o[k], shuffled(rnd, o.filter((_, i) => i !== k)).map((y): TCand => [y, w]), `${x.w} A right expression has the value ${cm(val(x.e))}.`);
});
const xNew: Gen = (rnd, level) => re(() => {
  const x = ust(rnd, ["pens", "work", "shelf"]), [a, b, c, d] = x.n, k = int(rnd, 2, 5), g = x.e.startsWith("(");
  const [ch, e, w, why]: [string, string, string[], string] = g ? [`Now the pay is $${k} more an hour.`, `(${a} + ${b}) ${X} (${c} + ${k})`, [`(${a} + ${b}) ${X} ${c} + ${k}`, `(${a} + ${b} + ${k}) ${X} ${c}`, `(${a} + ${b}) ${X} ${c} ${X} ${k}`], `The dollars for one hour change from ${c} to ${c} + ${k}.`]
    : d ? [`Now each shelf gets ${k} more games.`, `${a} ${X} (${b} + ${c} + ${k}) ${M} ${d}`, [`${a} ${X} (${b} + ${c}) + ${k} ${M} ${d}`, `(${a} + ${k}) ${X} (${b} + ${c}) ${M} ${d}`, `${a} ${X} (${b} + ${c}) ${X} ${k} ${M} ${d}`], `What one shelf holds changes from ${b} + ${c} to ${b} + ${c} + ${k}.`]
      : [`Now ${x.W} buys ${k} more of each.`, `(${a} + ${k}) ${X} (${b} + ${c})`, [`${a} ${X} (${b} + ${c}) + ${k}`, `${a} ${X} (${b} + ${c} + ${k})`, `${a} ${X} ${k} ${X} (${b} + ${c})`], `The number of each changes from ${a} to ${a} + ${k}; the prices stay.`];
  const T = ["That adds only once, at the wrong place.", "That changes the wrong number in the story.", `That makes it ${k} times as much.`], vs = [e, ...w].map(rv);
  return new Set(vs).size < 4 || [e, ...w].some((o) => o.length > 31) ? undefined : tq(level, `${x.s} ${x.e} gives ${x.t}. ${ch} Which expression fits now?`, e, w.map((o, i): TCand => [o, T[i]]), why);
});

// ======================= the chapters =======================
const T13: Record<string, [IntroPart[], GkChapter["quiz"]]> = {
  "13.1.1": [I("Which step comes first?", `Everyone must get the same value for an expression, so there is an order. 1. Work inside the parentheses. If there are brackets [ ] around parentheses, do the inside ones first, then the brackets. 2. Multiply and divide, from left to right. 3. Add and subtract, from left to right. ${X} is not stronger than ${D}, and + is not stronger than ${M}: the one on the left goes first. Do one step at a time and write what is left after each step. For a missing number, work backward or try numbers.`, `In 900 ${M} 200 ${X} 3 + 70, multiply first: that gives 600. Then go from left to right: 300, then 370.`), Q6(oPlain, oFirst, oPar, oBlank, oBrack, alt(oTie, oLeft))],
  "13.1.2": [I("Find the mistake", `These mistakes happen often: adding or subtracting before multiplying or dividing, skipping the parentheses, multiplying before dividing when the ${D} is on the left, adding before subtracting when the ${M} is on the left. To check someone's work, do the steps yourself, one at a time. Compare each line with the line before it: the value must stay the same. The first line that does not fit has the mistake; the lines after it can be worked out well and still end in a wrong number.`, `Someone says that 700 + 200 ${X} 3 is 2,700. That adds first. The right way is to multiply first: 700 and 600 make 1,300.`), Q6(mWhat(MIS1), mRight, mWho, mWhat(MIS2), mLine, mFar)],
  "13.1.3": [I("Same numbers, other groups", "Parentheses tell which numbers belong together and what comes first. Move them, and the value can change. Sometimes it stays the same: when the parentheses are around a step that comes first anyway. To make an equation true, try one place after the other and work out each value. For the greatest value, ask what each place does: does a big number get multiplied, or is more taken away? With two pairs, do both groups first; with brackets, go from the inside out.", `300 + 200 ${X} 4 is 1,100. With parentheses around the sum, the value is 2,000. With parentheses around the product, it is still 1,100.`), Q6(pVal, pSame, pTrue, pDiff, pMost, pTwo)],
  "13.2.1": [I("Words and signs", `An expression has numbers and signs, but no equal sign. Sum, more than, and increased by mean +. Difference, less than, and decreased by mean ${M}. Product, times, and groups of mean ${X}. Quotient, divided by, and split into equal parts mean ${D}. Be careful with the order: "less than" and "subtract from" turn the numbers around. A fraction OF a number means multiply. In a story, do not trust one word: "more" can also mean that the other person has less. Ask who has more.`, `"900 less than 5,000" is 5,000 ${M} 900. "The quotient of 5,000 and 20" is 5,000 ${D} 20.`), Q6(wTo, wBack, wPart, wStory, wNot, wNum)],
  "13.2.2": [I("Two steps in one line", `Find the two operations in the words and ask which one comes first. If adding or subtracting comes first, put it in parentheses, because without them you multiply or divide first. "The sum of" and "the difference of" two numbers name one group: keep them together. If multiplying or dividing comes first, no parentheses are needed. ${X} a group means that every number in the group is multiplied. Check your expression: read it back in words.`, `"4 times the sum of 300 and 500" is 4 ${X} (300 + 500). "300 more than the product of 4 and 500" is 4 ${X} 500 + 300.`), Q6(tTo(GRP), tTo(UNG), tBack, tNum, tFix, tYes)],
  "13.2.3": [I("From a story to an expression", `Read the story and ask: what do I find first? Equal groups mean ${X}, sharing or packing means ${D}, putting together means +, taking away means ${M}. When you must add or subtract before you multiply or divide, use parentheses. Write the numbers in one line and do not work them out yet. Then check: does each part of the expression tell something about the story? Two expressions can look different and both be right.`, `700 adults and 800 children each pay $20. Add the people first: (700 + 800) ${X} 20. You can also write 700 ${X} 20 + 800 ${X} 20.`), Q6(sEx(EZ), sEx(EG), sEx(MD4), sYes, sEx(HD), sFix)],
  "13.3.1": [I("Compare without calculating", `You can compare two expressions without working them out. Look for the same group in both. If one of them is 5 ${X} the group, it is 5 times as large. If the group is divided by 5, the result is 1/5 as large. If 5 is added, it is only 5 more; if 5 is taken away, it is 5 less. Seven groups are two groups more than five groups. In words, "10 less than 3 times a score" means: first 3 times the score, then take 10 away.`, `6 ${X} (5,000 + 700) is 6 times as large as 5,000 + 700, and it is 2 groups more than 4 ${X} (5,000 + 700).`), Q6(cHow, cTrue, cPick, cMore, cOrd, cSay)],
  "13.4.1": [I("Plan before you calculate", `Read the question at the end of the story first. What do you need to know to answer it? Write down the steps in order, and say what each result means. Do not stop too early: the number you find after one step is often not the answer. When something is left over, think: do you need one more, or do you leave it out? When two shops are compared, find the whole cost in both. At the end, ask if your answer makes sense.`, "A hall has 90 rows of 100 seats, and 2,000 seats are empty. There are 9,000 seats, so 7,000 people are in the hall."), Q6(yRow, yBike, yPack, yShare, yBus, ySave)],
  "13.4.2": [I("One expression for the whole story", "You can write all the steps of a story in one expression. Start with what you must find first and put it in parentheses if it adds or subtracts. Then work it out in the right order. Every part of the expression has a meaning: a sum in parentheses can be all the people, or what one box holds. When the story changes, find the number that changes and leave the rest. Two different expressions are both right when they tell the same story and have the same value.", `5 shelves with 200 books and 100 games each: 5 ${X} (200 + 100). The part in parentheses is what one shelf holds. The value is 1,500.`), Q6(xVal, xMean, xSolve(() => [U.pear.m, U.shelf.m, U.pass.m]), xWho, xNew, xSolve(() => HU))],
  "13.4.3": [I("Choose the operation", `Before you calculate, ask what the story does. Are two amounts compared? Find out who has more: "300 fewer than on Sunday" means that Sunday has more. Are there equal groups? Multiply for all of them; divide to find one group or the number of groups. Something left over can be the answer, can be left out, or can need one more box. Some stories give a number that you do not need: leave it out. An estimate tells you if your answer can be right.`, "90,000 fans on Sunday, 300 fewer than on Monday: Monday had 90,300 fans."), Q6(zComp, zTimes, zDiv, zRest, zRate, zExtra)],
};
/** a short expression in a question stays on one line (no-break spaces) */
const tie = (t: string) => t.replace(/[([]*[\d,]+[)\]]*(?: [+−×÷] [([]*[\d,]*\d[)\]]*)+/g, (e) => (e.length <= 24 ? e.replace(/ /g, "\u00a0") : e)).replace(/Line (\d):? ?/g, (x) => (x.includes(":") ? x.replace(/ /g, "\u00a0") : x));
const tied = (quiz: GkChapter["quiz"]): GkChapter["quiz"] => (rnd) => quiz(rnd).map((q) => ({ ...q, question: tie(q.question) }));
export const CHAPTERS: GkChapter[] = Object.entries(T13).map(([id, [intro, quiz]], j) => C(id, intro, by(j + 1, noBan(intro, tied(quiz)))));
