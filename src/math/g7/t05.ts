// Math mode M9, Grade 7 Topic 5
// ==== Topic 5: Solve Problems Using Equations and Inequalities (Common Core 7.EE.B.3, 7.EE.B.4a, 7.EE.B.4b). Grade 6 Topic 4 solves
// one-step equations with positive numbers and reads, writes and graphs x > n. Topic 5 goes on: equations with two steps,
// px + q = r and p(x + q) = r, with numbers with a sign, decimals and fractions, written from stories and from words, shown with
// algebra tiles, solved step by step; inequalities with one, two and more steps, where a negative factor turns the sign around, and
// their graphs. The letter stays on one side (both sides: Grade 8). No measurement units.
// Every equation and inequality is a step list `St`, built from its solution: the text, the slips (`bad`) and the correction (`why`)
// come from the same numbers. `solve` reads a text back, so that no wrong option has the right solution. Pictures: `xbar` (two
// rows of tiles that are equal) and `ray` (graphs). ====
import { type GkChapter, int, pick, type Rnd, shuffled } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import type { CountPic } from "../../render/art-count";
import { abs, alt, cm, D, df, form, fr, type Gen, I, type K, M, makers, minus, NB, nb, neg, nrm, nv, over, P, plus, pn, type R, type RC, re, Rn, same, sg, sq, type TCand, times, tq, who, X, Z, zi } from "./shared";
import { po, V } from "../g6/expr";
import { half } from "../g6/t05";
import { dst, prod, tl, TP, zn } from "./t04";
import { type Ex, Q6, retry } from "./t02";

// ---- signs of inequalities ----
type Rel = ">" | "<" | "≥" | "≤";
type W = Rel | "=";
const RELS: Rel[] = [">", "<", "≥", "≤"], TURN: Record<W, W> = { "=": "=", ">": "<", "<": ">", "≥": "≤", "≤": "≥" }, EDGE: Record<W, W> = { "=": "=", ">": "≥", "≥": ">", "<": "≤", "≤": "<" };
const SAY: Record<W, string> = { "=": "equal to", ">": "greater than", "<": "less than", "≥": "greater than or equal to", "≤": "less than or equal to" };
const isOpen = (q: W) => q === ">" || q === "<", up = (q: W) => q === ">" || q === "≥";
const holds = (a: number, q: W, b: number) => (q === ">" ? a > b + 1e-9 : q === "<" ? a < b - 1e-9 : q === "≥" ? a > b - 1e-9 : q === "≤" ? a < b + 1e-9 : Math.abs(a - b) < 1e-9);
const rel = (r: Rnd): Rel => pick(r, RELS);
const VS = ["x", "n", "k", "m", "y", "t"], O: R = [0, 1], ONE: R = [1, 1];
const low = (t: string) => t[0].toLowerCase() + t.slice(1), up1 = (t: string) => t[0].toUpperCase() + t.slice(1);
const it = (v: string, q: W, n: string) => `${v}${NB}${q}${NB}${n}`;

// ---- an equation or inequality with its steps ----
/** `t` the text; `L` the side with the letter, `w` its sign towards the other side `r`; the solutions are v (q) x */
type St = { t: string; L: string; w: W; r: R; v: string; q: W; x: R; k: K; bad: RC[]; why: string; neg: boolean };
const out = (L: string, w: W, r: R, k: K, sw: boolean) => (sw ? `${sg(r, k)} ${TURN[w]} ${L}` : `${L} ${w} ${sg(r, k)}`);
const mv = (q: R, k: K) => (q[0] < 0 ? `Add ${sg(abs(q), k)} to both sides` : `Subtract ${sg(q, k)} from both sides`);
const isF = (p: R, k: K) => k === "f" && p[1] > 1;
/** a reciprocal is never a mixed number: 7/4 */
const rf = (r: R) => (r[1] === 1 ? sg(r) : `${r[0] < 0 ? M : ""}${Math.abs(r[0])}/${r[1]}`);
const undo = (p: R, k: K) => (isF(p, k) ? `multiply by ${rf(over(ONE, p))}` : `divide by ${sg(p, k)}`);
const turnW = (p: R, w: W) => (p[0] < 0 && w !== "=" ? " and turn the sign around" : "");
/** the letter on the right side: the inequality is read from there */
const rd = (L: string, w: W, r: R, k: K, f: number) => (f === 2 && w !== "=" ? `Read it from the letter: ${nb(out(L, w, r, k, false))}. ` : "");
type LO = { v: string; p: R; q: R; x: R; k?: K; w?: W; f?: 0 | 1 | 2 };
/** p·v + q (w) r; f 1: the number first, f 2: the other side first */
const line = ({ v, p, q, x, k = "i", w = "=", f = 0 }: LO): St => {
  const d = k === "d", r = plus(times(p, x), q), L = f === 1 ? po([[q, ""], [p, v]], d) : po([[p, v], [q, ""]], d), px = po([[p, v]], d), s = minus(r, q), nq = p[0] < 0 ? TURN[w] : w, one = same(p, ONE), bad: RC[] = [];
  if (q[0]) bad.push([over(plus(r, q), p), `The first step is to ${low(mv(q, k))}.`]);
  if (!one) {
    bad.push([times(s, p), isF(p, k) ? `Multiply by the reciprocal ${rf(over(ONE, p))}, not by ${sg(p, k)}.` : `${up1(undo(p, k))}, do not multiply.`], [minus(s, p), `${px} means ${sg(p, k)} times ${v}, so subtracting ${sg(p, k)} does not help.`]);
    if (q[0]) bad.push([s, `That is ${px}. One more step is needed.`], [minus(over(r, p), q), `${mv(q, k)} before you ${undo(p, k)}.`]);
  }
  const why = `${rd(L, w, r, k, f)}${q[0] ? `${mv(q, k)}: ${nb(`${px} ${w} ${sg(s, k)}`)}.` : ""}${one ? "" : `${q[0] ? ` Then ${undo(p, k)}` : up1(undo(p, k))}${turnW(p, w)}: ${it(v, nq, sg(x, k))}.`}`;
  return { t: out(L, w, r, k, f === 2), L, w, r, v, q: nq, x, k, bad, why, neg: p[0] < 0 };
};
/** v ÷ n + q (w) r */
const quo = ({ v, p: n, q, x, k = "i", w = "=", f = 0 }: LO): St => {
  const e = `${v} ${D} ${pn(n)}`, r = plus(over(x, n), q), L = !q[0] ? e : f === 1 ? `${sg(q, k)} + ${e}` : `${e} ${q[0] < 0 ? M : "+"} ${sg(abs(q), k)}`, s = minus(r, q), nq = n[0] < 0 ? TURN[w] : w, bad: RC[] = [[over(s, n), `The letter is divided by ${sg(n)}, so multiply by ${sg(n)}.`], [plus(s, n), `To undo “${D} ${pn(n)}”, multiply. Do not add.`]];
  if (q[0]) bad.push([times(plus(r, q), n), `The first step is to ${low(mv(q, k))}.`], [s, `That is ${nb(e)}. One more step is needed.`], [minus(times(r, n), q), `${mv(q, k)} before you multiply by ${sg(n)}.`]);
  const m = `ultiply by ${sg(n)}${turnW(n, w)}: ${it(v, nq, sg(x, k))}.`;
  return { t: out(L, w, r, k, f === 2), L, w, r, v, q: nq, x, k, bad, why: rd(L, w, r, k, f) + (q[0] ? `${mv(q, k)}: ${nb(`${e} ${w} ${sg(s, k)}`)}. Then m${m}` : `M${m}`), neg: n[0] < 0 };
};
/** p(v + q) (w) r */
const par = ({ v, p, q, x, k = "i", w = "=", f = 0 }: LO): St => {
  const d = k === "d", i = po([[1, v], [q, ""]], d), L = prod(p, [[1, v], [q, ""]], d), s = plus(x, q), r = times(p, s), nq = p[0] < 0 ? TURN[w] : w, F = sg(p, k);
  const bad: RC[] = [[plus(s, q), `After the first step ${nb(i)} is ${sg(s, k)}. Then ${low(mv(q, k))}.`], [over(minus(r, q), p), `The factor ${F} multiplies the ${sg(abs(q), k)} too, so ${undo(p, k)} first.`], [s, `That is ${nb(i)}, not ${v} alone.`], [minus(minus(r, p), q), `The factor ${F} is not undone by subtracting. ${up1(undo(p, k))}.`], [minus(r, q), `The factor ${F} must be undone too: ${undo(p, k)}.`]];
  return { t: out(L, w, r, k, f === 2), L, w, r, v, q: nq, x, k, bad, why: `${rd(L, w, r, k, f)}${up1(undo(p, k))}${turnW(p, w)}: ${nb(`${i} ${nq} ${sg(s, k)}`)}. Then ${low(mv(q, k))}: ${it(v, nq, sg(x, k))}.`, neg: p[0] < 0 };
};
/** (v + q) ÷ n (w) r */
const pdq = ({ v, p: n, q, x, k = "i", w = "=", f = 0 }: LO): St => {
  const i = po([[1, v], [q, ""]], k === "d"), L = `(${i}) ${D} ${pn(n)}`, s = plus(x, q), r = over(s, n), nq = n[0] < 0 ? TURN[w] : w;
  const bad: RC[] = [[plus(s, q), `After the first step ${nb(i)} is ${sg(s, k)}. Then ${low(mv(q, k))}.`], [s, `That is ${nb(i)}, not ${v} alone.`], [times(minus(r, q), n), `Undo the division first: multiply by ${sg(n)}.`], [minus(over(r, n), q), `Multiply by ${sg(n)}, do not divide again.`]];
  return { t: out(L, w, r, k, f === 2), L, w, r, v, q: nq, x, k, bad, why: `${rd(L, w, r, k, f)}Multiply by ${sg(n)}${turnW(n, w)}: ${nb(`${i} ${nq} ${sg(s, k)}`)}. Then ${low(mv(q, k))}: ${it(v, nq, sg(x, k))}.`, neg: n[0] < 0 };
};
/** a·v + q + b·v (w) r: like terms first */
const like = (o: LO & { b: R }): St => {
  const { v, p: a, b, q, k = "i", w = "=" } = o, d = k === "d", s = line({ ...o, p: plus(a, b), f: 0 }), L = po([[a, v], [q, ""], [b, v]], d), bb = minus(a, b), bad: RC[] = [...s.bad.slice(0, 3)];
  if (bb[0]) bad.push([over(minus(s.r, q), bb), `${nb(po([[a, v], [b, v]], d))} is ${po([[plus(a, b), v]], d)}, not ${po([[bb, v]], d)}.`]);
  return { ...s, L, t: out(L, w, s.r, k, o.f === 2), bad, why: `${rd(L, w, s.r, k, o.f ?? 0)}Put like terms together: ${nb(`${s.L} ${w} ${sg(s.r, k)}`)}. ${s.why}` };
};
/** p(v + q) + c·v + s (w) r: expand first */
const mult = (o: LO & { c?: R; s?: R }): St | undefined => {
  const { v, p, q, c = O, s: s0 = O, k = "i", w = "=" } = o, d = k === "d", a = plus(p, c); if (!a[0]) return undefined;
  const pq = times(p, q), n = plus(pq, s0), s = line({ ...o, p: a, q: n, f: 0 }), tail = po([[c, v], [s0, ""]], d), L = `${prod(p, [[1, v], [q, ""]], d)} ${tail.startsWith(M) ? `${M} ${tail.slice(1)}` : `+ ${tail}`}`, bad: RC[] = [...s.bad.slice(0, 2)];
  bad.push([over(minus(minus(s.r, q), s0), a), `The factor ${sg(p, k)} multiplies ${sg(q, k)}, too.`], [over(plus(minus(s.r, s0), pq), a), `${nb(`${sg(p, k)} ${X} ${pn(q, k)}`)} is ${sg(pq, k)}. Look at the signs.`]);
  if (s0[0] && plus(p, s0)[0]) bad.push([minus(over(s.r, plus(p, s0)), q), `The ${sg(abs(s0), k)} does not belong to the factor in front of the parentheses.`]);
  const ex = po([[p, v], [pq, ""], [c, v], [s0, ""]].filter((z) => (z[0] as R)[0]) as [R, string][], d);
  return { ...s, L, t: out(L, w, s.r, k, o.f === 2), bad, why: `${rd(L, w, s.r, k, o.f ?? 0)}Expand: ${nb(`${ex} ${w} ${sg(s.r, k)}`)}. Like terms: ${nb(`${s.L} ${w} ${sg(s.r, k)}`)}. ${s.why}` };
};
/** the solution of a text: "−3x + 5 > 11" → x < −2 */
const solve = (t0: string): { v: string; q: W; n: R } | undefined => {
  const t = t0.replace(/\u00a0/g, " "), [L, q, Q] = t.split(/ ([=<>≤≥]) /), v = /[a-z]/.exec(t)?.[0] ?? "x", at = (e: string, n: number) => nrm(V(e, { [v]: [n, 1] }));
  const c = minus(at(L, 0), at(Q, 0)), m = minus(minus(at(L, 1), at(Q, 1)), c); return m[0] ? { v, q: (m[0] < 0 ? TURN[q as W] : q) as W, n: over(neg(c), m) } : undefined;
};
const sameSol = (a: string, b: string) => { const x = solve(a), y = solve(b); return !x || !y || (x.q === y.q && same(x.n, y.n)); };
/** a question answered by an equation: no wrong option has the solution of the answer */
const eqO = (r: Rnd, l: Level, q: string, a: string, c: TCand[], why: string, ex: Ex = {}) => {
  const w: TCand[] = []; for (const [o, t] of shuffled(r, c)) if (!sameSol(o, a) && !w.some(([p]) => p === o)) w.push([o, t]);
  return w.length < 3 ? undefined : tq(l, q, a, w.slice(0, 3), why, ex);
};

// ---- questions for equations ----
type Mk = (r: Rnd) => St | undefined;
const ok = (s: St | undefined): s is St => !!s && s.r[0] !== 0 && s.x[0] !== 0 && Math.abs(nv(s.r)) < 1000;
const sQ = (mk: Mk): Gen => retry((r, l) => { const s = mk(r); return !ok(s) ? undefined : sq(r, l, form(r, `Solve ${nb(s.t)}. What is ${s.v}?`, `Which number is ${s.v} in ${nb(s.t)}?`, `What is the solution of ${nb(s.t)}?`), s.x, s.bad, s.why, s.k, { dmax: 60, ...(s.k === "d" && s.x[1] === 1 ? { st: 1 } : {}) }); });
/** a number q to add, often one for which the sign slip (r + q) ÷ p is an integer, too */
const qz = (r: Rnd, p: number, lo: number, hi: number): R => (r() < 0.3 ? zi(r, lo, hi) : re(() => { const q = zi(r, lo, hi); return (2 * q[0]) % p ? undefined : q; }));
const vv = (r: Rnd) => pick(r, VS), f01 = (r: Rnd): 0 | 1 => (half(r) ? 0 : 1);

// ======================= stories with two steps =======================
type Ty = "px" | "qm" | "dv" | "dm" | "pp" | "pm";
type Story = { y: Ty; v: string; x: string; ask: string; p: [number, number]; q: [number, number]; xs: [number, number]; t: (n: string, p: string, q: string, r: string) => string; max?: number };
const STORY: Record<Ty, Story[]> = {
  px: [
    { y: "px", v: "v", x: "the number of visits", ask: "How many visits is that?", p: [6, 18], q: [12, 45], xs: [4, 16], t: (n, p, q, r) => `A climbing hall takes $${q} for a card and $${p} for each visit. ${n} has paid $${r} so far.` },
    { y: "px", v: "t", x: "the price of a ticket in dollars", ask: "What does one ticket cost?", p: [3, 9], q: [6, 25], xs: [11, 38], t: (n, p, q, r) => `${n} buys ${p} tickets for the same price and a poster for $${q}, and pays $${r} in all.` },
    { y: "px", v: "s", x: "the number of seats in a row", ask: "How many seats are in a row?", p: [8, 19], q: [15, 60], xs: [9, 24], t: (_, p, q, r) => `A hall has ${p} equal rows of seats and ${q} more seats on the balcony. That makes ${r} seats.` },
  ],
  qm: [
    { y: "qm", v: "c", x: "the price of a notebook in dollars", ask: "What does one notebook cost?", p: [3, 9], q: [0, 0], xs: [3, 9], t: (n, p, q, r) => `${n} has $${q} and buys ${p} notebooks for the same price. Then $${r} are left.` },
    { y: "qm", v: "h", x: "the number of hours", ask: "How many hours have passed?", p: [4, 9], q: [0, 0], xs: [3, 9], max: 100, t: (_, p, q, r) => `The battery of a phone is at ${q}%. It loses ${p}% every hour and is at ${r}% now.` },
    { y: "qm", v: "d", x: "the number of days", ask: "How many days is that?", p: [12, 34], q: [0, 0], xs: [4, 13], t: (_, p, q, r) => `A shop has ${q} candles and sells ${p} each day. Now ${r} are left.` },
  ],
  dv: [
    { y: "dv", v: "g", x: "the price of the gift in dollars", ask: "What does the gift cost?", p: [3, 9], q: [2, 7], xs: [8, 26], t: (_, p, q, r) => `${p} friends share the price of a gift equally. Each of them also pays $${q} for a card, so everyone pays $${r}.` },
    { y: "dv", v: "c", x: "the number of cards that are dealt", ask: "How many cards are dealt at the start?", p: [3, 8], q: [2, 6], xs: [6, 14], t: (_, p, q, r) => `Cards are dealt equally to ${p} players. Then every player draws ${q} more cards and holds ${r} cards.` },
  ],
  dm: [
    { y: "dm", v: "w", x: "the whole prize in dollars", ask: "How much is the whole prize?", p: [3, 9], q: [7, 24], xs: [31, 85], t: (n, p, q, r) => `${p} players share a prize equally. ${n} spends $${q} of one share and keeps $${r} of it.` },
    { y: "dm", v: "b", x: "the number of beads in the box", ask: "How many beads are in the box?", p: [3, 8], q: [6, 19], xs: [25, 60], t: (n, p, q, r) => `A box of beads is shared equally by ${p} students. ${n} uses ${q} beads of one share and has ${r} left.` },
  ],
  pp: [
    { y: "pp", v: "t", x: "the price of a ticket in dollars", ask: "What does one ticket cost?", p: [3, 9], q: [3, 9], xs: [11, 28], t: (_, p, q, r) => `Each of ${p} friends pays $${q} for a snack and also buys a ticket. Together they pay $${r}.` },
    { y: "pp", v: "s", x: "the number of stickers in a bag", ask: "How many stickers are in a bag?", p: [6, 15], q: [3, 8], xs: [4, 17], t: (_, p, q, r) => `${p} equal gift bags hold ${q} pencils and some stickers each. That makes ${r} things in all.` },
  ],
  pm: [
    { y: "pm", v: "s", x: "the old price of a shirt in dollars", ask: "What was the old price of a shirt?", p: [3, 8], q: [3, 9], xs: [17, 35], t: (n, p, q, r) => `Every shirt costs $${q} less than before. ${n} buys ${p} shirts and pays $${r}.` },
    { y: "pm", v: "e", x: "the number of eggs in a full box", ask: "How many eggs are in a full box?", p: [4, 9], q: [2, 5], xs: [12, 30], t: (_, p, q, r) => `From each of ${p} full boxes, ${q} eggs are taken. Then there are ${r} eggs left in all.` },
  ],
};
type SI = { st: St; s: Story; text: string; p: number; q: number; r: number };
const story = (r: Rnd, ys: Ty[], n: string): SI => re(() => {
  const s = pick(r, STORY[pick(r, ys)]), p = int(r, ...s.p), x0 = int(r, ...s.xs), q = s.y === "qm" ? p * x0 + int(r, 5, 40) : int(r, ...s.q); if (p === q || (s.max && q > s.max)) return undefined;
  const b = { v: s.v, p: Rn(p), q: Rn(q), x: Rn(x0) };
  const st = s.y === "px" ? line(b) : s.y === "qm" ? line({ ...b, p: Rn(-p), f: 1 }) : s.y === "dv" ? quo({ ...b, x: Rn(x0 * p) }) : s.y === "dm" ? quo({ ...b, q: Rn(-q), x: Rn(x0 * p) }) : s.y === "pp" ? par(b) : par({ ...b, q: Rn(-q) });
  return st.r[0] <= 0 ? undefined : { st, s, text: s.t(n, cm(p), cm(q), sg(st.r)), p, q, r: st.r[0] };
});
/** the equations that misread the story */
const misread = ({ st, s, p, q, r: r0 }: SI): TCand[] => {
  const v = s.v, r = sg(st.r); void r0;
  if (s.y === "px") return [[`${q}${v} + ${p} = ${r}`, `The ${q} counts only once, and the ${p} belongs to ${v}.`], [`${p}${v} ${M} ${q} = ${r}`, `The ${q} is added here, not subtracted.`], [`${p}(${v} + ${q}) = ${r}`, `The ${q} counts only once, not ${p} times.`], [`${p + q}${v} = ${r}`, `The ${q} counts only once, so it does not belong to ${v}.`]];
  if (s.y === "qm") return [[`${q} + ${p}${v} = ${r}`, `${p}${v} is taken away from the ${q}, not added.`], [`${p}${v} ${M} ${q} = ${r}`, `${p}${v} is taken from the ${q}, not the other way around.`], [`${p} ${M} ${q}${v} = ${r}`, `The ${p} belongs to ${v}, not the ${q}.`], [`${q - p}${v} = ${r}`, `The ${q} does not belong to ${v}.`]];
  if (s.y === "dv" || s.y === "dm") { const a = s.y === "dv", [y, z] = a ? ["+", M] : [M, "+"]; return [[`(${v} ${y} ${q}) ${D} ${p} = ${r}`, `Only ${v} is shared. The ${q} belongs to one person.`], [`${p}${v} ${y} ${q} = ${r}`, `Sharing equally means that ${v} is divided by ${p}.`], [`${v} ${D} ${p} ${z} ${q} = ${r}`, `The ${q} is ${a ? "added, not subtracted" : "subtracted, not added"}.`], [`${v} ${D} ${q} ${y} ${p} = ${r}`, `${v} is shared by ${p}, not by ${q}.`]]; }
  const a = s.y === "pp", [y, z] = a ? ["+", M] : [M, "+"]; return [[`${p}${v} ${y} ${q} = ${r}`, `The ${q} counts ${p} times, so it belongs in the parentheses.`], [`${p}(${v} ${z} ${q}) = ${r}`, `The ${q} is ${a ? "added, not subtracted" : "subtracted, not added"}.`], [`${q}(${v} ${y} ${p}) = ${r}`, `The ${p} counts how often, and the ${q} stands beside ${v}.`], [`${v} ${y} ${p * q} = ${r}`, `${v} counts ${p} times, too.`]];
};
const PARTS: Record<Ty, (s: SI) => string> = {
  px: ({ p, q, s }) => `${p}${s.v} is the part that repeats, and ${q} is added once.`, qm: ({ p, q, s }) => `The start is ${q}, and ${p}${s.v} is taken away.`,
  dv: ({ p, q, s }) => `One share is ${nb(`${s.v} ${D} ${p}`)}, and ${q} is added to it.`, dm: ({ p, q, s }) => `One share is ${nb(`${s.v} ${D} ${p}`)}, and ${q} is taken from it.`,
  pp: ({ p, q, s }) => `One of them is ${nb(`${s.v} + ${q}`)}, and there are ${p} of them.`, pm: ({ p, q, s }) => `One of them is ${nb(`${s.v} ${M} ${q}`)}, and there are ${p} of them.`,
};
const askW = (r: Rnd, v: string, x: string) => form(r, `Which equation gives ${x}, ${v}?`, `Let ${v} be ${x}. Which equation is right?`);
// ======================= 5.1.1 choose the equation of a story =======================
const cw = (ys: Ty[]): Gen => retry((r, l) => { const a = story(r, ys, who(r)); return eqO(r, l, `${a.text} ${askW(r, a.s.v, a.s.x)}`, a.st.t, misread(a), PARTS[a.s.y](a)); });
/** stories that go below 0 */
const cwE: Gen = retry((r, l) => {
  const k = int(r, 0, 2), n = who(r), x = int(r, 3, 9), p = int(r, 3, 9), v = ["d", "w", "k"][k]; let q: number, t: string, s: string, st: St;
  if (k === 0) { q = int(r, 2, 15); st = line({ v, p: Rn(-p), q: Rn(q), x: Rn(x), f: 1 }); s = `At noon it is ${q} degrees. Then the temperature falls by the same amount every hour. After ${p} hours it is ${sg(st.r)} degrees.`; t = "the fall per hour in degrees"; }
  else if (k === 1) { q = int(r, 15, 60); st = line({ v, p: Rn(5 * p), q: Rn(-q), x: Rn(x), f: 1 }); s = `The balance of an account is ${M}$${q}. Every week $${5 * p} are paid in. Now the balance is $${sg(st.r)}.`; t = "the number of weeks"; }
  else { q = int(r, 5, 20); st = line({ v, p: Rn(-p), q: Rn(q), x: Rn(x), f: 1 }); s = `${n} has ${q} points and loses ${p} points in every round. Now the score is ${sg(st.r)} points.`; t = "the number of rounds"; }
  const y = sg(st.r), b = k === 1 ? 5 * p : p; if (k === 1 ? st.r[0] < 5 : st.r[0] > -4 || p === q) return undefined;
  const c: TCand[] = k === 1 ? [[`${q} + ${b}${v} = ${y}`, `The balance at the start is below 0: it is ${Z(-q)}.`], [`${Z(-q)} ${M} ${b}${v} = ${y}`, "The money is paid in, so it is added."], [`${b} ${M} ${q}${v} = ${y}`, `The ${b} dollars belong to ${v}, the weeks.`], [`${q} ${M} ${b}${v} = ${y}`, "Both signs are switched here."]]
    : [[`${q} + ${b}${v} = ${y}`, `It goes down, so ${b}${v} is subtracted.`], [`${q} ${M} ${b}${v} = ${Z(-st.r[0])}`, `At the end it is ${y}, below 0.`], [`${b}${v} ${M} ${q} = ${y}`, `${b}${v} is taken from the ${q}, not the other way around.`], [`${Z(-q)} ${M} ${b}${v} = ${y}`, `The start is ${q}, above 0.`]];
  return eqO(r, l, `${s} ${askW(r, v, t)}`, st.t, c, `The start is ${Z(k === 1 ? -q : q)}, then ${b}${v} is ${k === 1 ? "added" : "subtracted"}, and the end is ${y}.`);
});
const cwF: Gen = retry((r, l) => {
  const p = int(r, 3, 6), q = int(r, 7, 12), x = int(r, 8, 25), i = int(r, 0, 2), v = "t", th = pick(r, ["snack", "poster", "map"]), y = [p * x + q, p * (x + q), p * x - q][i];
  const E = [`${p}${v} + ${q} = ${y}`, `${p}(${v} + ${q}) = ${y}`, `${p}${v} ${M} ${q} = ${y}`, `${q}${v} + ${p} = ${y}`], S = [`${p} tickets and one ${th} for $${q} cost $${y}`, `${p} tickets, each with a ${th} for $${q}, cost $${y}`, `${p} tickets cost $${y} with $${q} off the total`, `${q} tickets and one ${th} for $${p} cost $${y}`];
  if (E.some((e, j) => j !== i && sameSol(e, E[i]))) return undefined;
  return tq(l, form(r, `Let ${v} be the price of a ticket. Which story fits ${nb(E[i])}?`, `One ticket costs ${v} dollars. Which story belongs to ${nb(E[i])}?`), S[i], shuffled(r, [0, 1, 2, 3].filter((j) => j !== i)).map((j): TCand => [S[j], `This story is ${nb(E[j])}.`]), [`The ${p} tickets cost ${p}${v}, and ${q} is added once.`, `One ticket and one ${th} cost ${nb(`${v} + ${q}`)}, and there are ${p} of each.`, `The ${p} tickets cost ${p}${v}, and ${q} is taken away once.`][i]);
});

// ======================= 5.1.2 equations from words =======================
/** the words and the equation of each form, for whole numbers p and q */
const PHR: Record<string, [(v: string, p: string, q: string) => string, (v: string, p: string, q: string) => string][]> = {
  "+": [[(v, p, q) => `${q} more than ${p} times ${v}`, (v, p, q) => `${p}${v} + ${q}`], [(v, p, q) => `the sum of ${p} times ${v} and ${q}`, (v, p, q) => `${p}${v} + ${q}`]],
  "-": [[(v, p, q) => `${q} less than ${p} times ${v}`, (v, p, q) => `${p}${v} ${M} ${q}`], [(v, p, q) => `${p} times ${v}, decreased by ${q},`, (v, p, q) => `${p}${v} ${M} ${q}`]],
  m: [[(v, p, q) => `the difference of ${q} and ${p} times ${v}`, (v, p, q) => `${q} ${M} ${p}${v}`], [(v, p, q) => `${q} minus the product of ${p} and ${v}`, (v, p, q) => `${q} ${M} ${p}${v}`]],
  d: [[(v, p, q) => `${q} more than the quotient of ${v} and ${p}`, (v, p, q) => `${v} ${D} ${p} + ${q}`], [(v, p, q) => `${q} less than the quotient of ${v} and ${p}`, (v, p, q) => `${v} ${D} ${p} ${M} ${q}`]],
  s: [[(v, p, q) => `${p} times the sum of ${v} and ${q}`, (v, p, q) => `${p}(${v} + ${q})`], [(v, p, q) => `the product of ${p} and the difference of ${v} and ${q}`, (v, p, q) => `${p}(${v} ${M} ${q})`]],
};
const sayQ = (r: Rnd, s: string) => form(r, `“${up1(s)}.” Which equation says this?`, `Which equation means: ${s}?`);
const wA = (y: "+" | "-" | "m" | "d" | "s", big = false): Gen => retry((r, l) => {
  const [w, e] = pick(r, PHR[y]), v = vv(r), p = int(r, 2, big ? 12 : 9), q = int(r, 3, 25), x = zn(r, 2, 9) * (y === "d" ? p : 1), E = e(v, `${p}`, `${q}`), y0 = solve(`${E} = 0`); if (p === q || !y0) return undefined;
  const Y = nrm(V(E, { [v]: Rn(x) })); if (Y[1] !== 1 || !Y[0]) return undefined; const R0 = sg(Y), a = (z: string) => `${z} = ${R0}`, minusQ = E.includes(` ${M} ${q}`), o = minusQ ? M : "+", c = minusQ ? "+" : M;
  const L: Record<string, TCand[]> = {
    "+": [[a(`${q}${v} + ${p}`), `The ${p} belongs to ${v}, and ${q} is added.`], [a(`${p}(${v} + ${q})`), `Only ${v} is multiplied by ${p}.`], [a(`${p}${v} ${M} ${q}`), `The ${q} is added, not subtracted.`], [a(`${p}${v}${NB}+${NB}${q}${v}`), `The ${q} stands alone, without ${v}.`]],
    "-": [[a(`${q} ${M} ${p}${v}`), `The ${q} is taken away from ${p}${v}, so it stands behind.`], [a(`${p}(${v} ${M} ${q})`), `Only ${v} is multiplied by ${p}.`], [a(`${p}${v} + ${q}`), `The ${q} is subtracted, not added.`], [a(`${q}${v} ${M} ${p}`), `The ${p} belongs to ${v}.`]],
    m: [[a(`${p}${v} ${M} ${q}`), `The ${q} comes first, and ${p}${v} is taken away from it.`], [a(`${q} + ${p}${v}`), `${p}${v} is subtracted, not added.`], [a(`${q}${v} ${M} ${p}`), `The ${p} belongs to ${v}, and the ${q} comes first.`], [a(`${q} ${M} ${p} ${M} ${v}`), `${p} times ${v} is ${p}${v}.`]],
    d: [[a(`${p}${v} ${o} ${q}`), "A quotient is the result of a division."], [a(`(${v} ${o} ${q}) ${D} ${p}`), `Only ${v} is divided by ${p}.`], [a(`${v} ${D} ${p} ${c} ${q}`), `“${minusQ ? "Less" : "More"} than” means that ${q} is ${minusQ ? "subtracted" : "added"}.`], [a(`${v} ${D} ${q} ${o} ${p}`), `${v} is divided by ${p}, not by ${q}.`]],
    s: [[a(`${p}${v} ${o} ${q}`), `The ${p} multiplies the whole ${minusQ ? "difference" : "sum"}, so it needs parentheses.`], [a(`${p}(${v} ${c} ${q})`), `“${minusQ ? "Difference" : "Sum"}” means that ${q} is ${minusQ ? "subtracted" : "added"}.`], [a(`${q}(${v} ${o} ${p})`), `The factor is ${p}, not ${q}.`], [a(`${v} ${o} ${p * q}`), `${v} is multiplied by ${p}, too.`]],
  };
  return eqO(r, l, sayQ(r, `${w(v, `${p}`, `${q}`)} is ${R0}`), a(E), L[y], { "+": `“${p} times ${v}” is ${p}${v}, and ${q} is added.`, "-": `“${p} times ${v}” is ${p}${v}, and ${q} is subtracted from it.`, m: `The ${q} comes first, and ${p}${v} is subtracted.`, d: `The quotient is ${nb(`${v} ${D} ${p}`)}, and ${q} is ${minusQ ? "subtracted" : "added"}.`, s: `The ${minusQ ? "difference" : "sum"} is ${nb(`${v} ${o} ${q}`)}, and it is multiplied by ${p}.` }[y]);
});
const wF: Gen = retry((r, l) => {
  const v = vv(r), p = int(r, 2, 9), q = int(r, 3, 15), x = zn(r, 2, 9), g = half(r) ? "-" : "s", neg1 = half(r), i = g === "-" ? 0 : 1, y = Z(i ? p * (x + (neg1 ? -q : q)) : p * x - q); if (p === q || y === "0") return undefined;
  const o = i ? (neg1 ? M : "+") : M, S: [string, string][] = i
    ? [[`${p} times the ${neg1 ? "difference" : "sum"} of ${v} and ${q} is ${y}`, `${p}(${v} ${o} ${q})`], [`${q} ${neg1 ? "less" : "more"} than ${p} times ${v} is ${y}`, `${p}${v} ${o} ${q}`], [`${p} times the ${neg1 ? "sum" : "difference"} of ${v} and ${q} is ${y}`, `${p}(${v} ${neg1 ? "+" : M} ${q})`], [`${q} times the ${neg1 ? "difference" : "sum"} of ${v} and ${p} is ${y}`, `${q}(${v} ${o} ${p})`]]
    : [[`${q} less than ${p} times ${v} is ${y}`, `${p}${v} ${M} ${q}`], [`${p} times ${v} less than ${q} is ${y}`, `${q} ${M} ${p}${v}`], [`${p} times the difference of ${v} and ${q} is ${y}`, `${p}(${v} ${M} ${q})`], [`${q} more than ${p} times ${v} is ${y}`, `${p}${v} + ${q}`]];
  const E = S.map(([, e]) => `${e} = ${y}`); if (E.some((e, j) => j && sameSol(e, E[0]))) return undefined;
  return tq(l, form(r, `Which sentence says ${nb(E[0])}?`, `Read ${nb(E[0])}. Which sentence means the same?`), up1(S[0][0]), shuffled(r, [1, 2, 3]).map((j): TCand => [up1(S[j][0]), `That is ${nb(E[j])}.`]), i ? `The parentheses hold a ${neg1 ? "difference" : "sum"}, and ${p} multiplies all of it.` : `${p}${v} comes first, and ${q} is taken away from it.`);
});

// ======================= 5.2.1 two steps, no parentheses =======================
const stA = sQ((r) => { const p = int(r, 2, 9); return line({ v: vv(r), p: Rn(p), q: qz(r, p, 3, 30), x: zi(r, 2, 12) }); });
const stB = sQ((r) => { const p = -int(r, 2, 9); return line({ v: vv(r), p: Rn(p), q: qz(r, p, 3, 30), x: zi(r, 2, 12), f: f01(r) }); });
const stC = sQ((r) => { const n = zn(r, 2, 9); return quo({ v: vv(r), p: Rn(n), q: zi(r, 2, 20), x: Rn(n * zn(r, 2, 12)), f: f01(r) }); });
const stD = sQ((r) => { const p = df(r, 1, 6); return line({ v: vv(r), p, q: df(r, 1, 15), x: zi(r, 2, 9), k: "d", f: pick(r, [0, 1, 2]) }); });
const stE: Gen = retry((r, l) => {
  const v = "x", p = zn(r, 2, 9), x = zn(r, 2, 11), k = zn(r, 3, 30), y = p * x + k; if (!y || p * x === k) return undefined;
  return sq(r, l, form(r, `${nb(`${v} = ${Z(x)}`)} is the solution of ${nb(`${po([[p, v]])} + k = ${Z(y)}`)}. Which number is k?`, `The equation ${nb(`${po([[p, v]])} + k = ${Z(y)}`)} has the solution ${nb(`${v} = ${Z(x)}`)}. Find k.`), Rn(k), [[Rn(y + p * x), `Subtract ${P(p * x)} from ${Z(y)}, do not add it.`], [Rn(y - p - x), `${po([[p, v]])} means ${Z(p)} times ${v}, not a sum.`], [Rn(p * x), `That is ${po([[p, v]])}, not k.`], [Rn(y - x), `The letter ${v} is still multiplied by ${Z(p)}.`]], `${nb(`${Z(p)} ${X} ${P(x)}`)} = ${Z(p * x)}, and ${nb(`${Z(y)} ${M} ${P(p * x)}`)} = ${Z(k)}.`);
});
const stF = sQ((r) => { const a = zn(r, 2, 12), b = zn(r, 2, 12); return Math.abs(a + b) < 2 ? undefined : like({ v: vv(r), p: Rn(a), b: Rn(b), q: qz(r, a + b, 3, 30), x: zi(r, 2, 9) }); });

// ======================= 5.2.2 two steps with fractions =======================
const DN = [2, 3, 4, 5, 6, 8];
const sfA = sQ((r) => { const p = fr(r, [3, 4, 5, 6, 8], 0, 0); return line({ v: vv(r), p, q: zi(r, 2, 20), x: Rn(p[1] * zn(r, 1, 6)), k: "f" }); });
const sfB = sQ((r) => { const n = pick(r, DN), p = zi(r, 2, 6), s = zn(r, 1, 11); return s % n === 0 ? undefined : line({ v: vv(r), p, q: fr(r, [n], 0, 3), x: nrm([s, n]), k: "f" }); });
const sfC = sQ((r) => { const [n, m] = dst(r, 2, 2, 6), p = fr(r, [n], 0, 0), q = fr(r, [m], 0, 2), x = zn(r, 2, 12); return p[1] * q[1] > 24 ? undefined : line({ v: vv(r), p, q, x: Rn(x), k: "f" }); });
const sfD = sQ((r) => { const p = fr(r, [2, 3, 4, 5], 0, 1), x = fr(r, [2, 3, 4, 5], 0, 2), q = zi(r, 1, 9); return times(p, x)[1] > 12 ? undefined : line({ v: vv(r), p, q, x, k: "f", f: pick(r, [0, 2]) }); });
const sfE: Gen = retry((r, l) => {
  const v = vv(r), [n, m] = dst(r, 2, 2, 6), p = fr(r, [n], 0, 0), q = fr(r, [m], 0, 0), z = re(() => { const a = 2; for (let k = a; k < 40; k++) if (k % n === 0 && k % m === 0) return k; return undefined; }), y = fr(r, [z], 0, 1), T = (a: R, b: R, c: R) => `${po([[a, v], [b, ""]])} = ${sg(c, "f")}`, k = Rn(z), t = T(p, q, y); if (z > 20) return undefined;
  return eqO(r, l, form(r, `Multiply both sides of ${nb(t)} by ${z}. Which equation do you get?`, `Which equation do you get from ${nb(t)}, if you multiply both sides by ${z}?`), T(times(p, k), times(q, k), times(y, k)), [[T(times(p, k), q, times(y, k)), `The ${sg(abs(q), "f")} is multiplied by ${z}, too.`], [T(times(p, k), times(q, k), y), "The other side is multiplied, too."], [T(p, times(q, k), times(y, k)), `The part with ${v} is multiplied, too.`], [T(times(p, k), neg(times(q, k)), times(y, k)), "The sign in the middle does not change."]], `Every part is multiplied by ${z}, and then no fraction is left.`);
});
const FST: ((n: string, f: string, q: number, y: number) => [string, string])[] = [
  (n, f, q, y) => [`${n} reads ${f} of a book on Monday and ${q} pages on Tuesday. That is ${y} pages so far.`, "How many pages does the book have?"],
  (n, f, q, y) => [`${n} spends ${f} of the pocket money on a game and $${q} on a book. That is $${y} in all.`, "How many dollars was the pocket money?"],
  (_, f, q, y) => [`In a hall, ${f} of the seats are taken. Then ${q} more people sit down, and ${y} seats are taken.`, "How many seats does the hall have?"],
];
const sfF: Gen = retry((r, l) => {
  const p = fr(r, [3, 4, 5, 8], 0, 0, 1), x = p[1] * int(r, 6, 30), q = int(r, 6, 40), s = line({ v: "x", p, q: Rn(q), x: Rn(x), k: "f" }), y = s.r[0]; if (y >= x) return undefined;
  const [a, b] = pick(r, FST)(who(r), sg(p, "f"), q, y); return sq(r, l, `${a} ${b}`, Rn(x), [...s.bad, [Rn(y), "Those are the parts together, not the whole."]], `${nb(s.t)}. ${s.why}`, "i", { pos: true });
});

// ======================= 5.2.3 algebra tiles =======================
const tiles = (r: Rnd, sign: 1 | -1 | 0 = 0, neg1 = false): St => re(() => { const p = int(r, 2, 4) * (neg1 ? -1 : 1), q = zn(r, 1, 6) , x = zn(r, 1, 5), s = line({ v: "x", p: Rn(p), q: Rn(q), x: Rn(x) }); return (sign && Math.sign(q) !== sign) || !s.r[0] || Math.abs(s.r[0]) > 11 || q % p === 0 || Math.abs(p) * 56 + Math.abs(q) * (q < 0 ? 40 : 27) > 420 ? undefined : s; });
const pq = (s: St): [number, number] => { const a = nrm(V(s.L, { x: ONE })), b = nrm(V(s.L, { x: O })); return [a[0] - b[0], b[0]]; };
const RW = (s: St): Ex => { const [p, q] = pq(s); return TP([[...tl(p, "x"), ...tl(q, "1")], tl(s.r[0], "1")], ["Left", "Right"]); };
const tE = (p: number, q: number, y: number) => `${po([[p, "x"], [q, ""]])} = ${Z(y)}`;
const tiA: Gen = retry((r, l) => { const s = tiles(r), [p, q] = pq(s), y = s.r[0]; return eqO(r, l, form(r, "Left and right are equal. Which equation is it?", "Which equation do these tiles show?"), s.t, [[tE(p, -q, y), `The small tiles on the left are ${q < 0 ? "red: −1" : "yellow: 1"}.`], [tE(p, q, -y), `The tiles on the right are ${y < 0 ? "red: −1" : "yellow: 1"}.`], [tE(q, p, y), "The numbers of long and small tiles are switched."], [`${p + Math.abs(q)}x = ${Z(y)}`, "Tiles with x and tiles with 1 cannot be counted together."]], `The left side has ${p} tiles with x and ${Math.abs(q)} with ${q < 0 ? "−1" : "1"}. The right side is ${Z(y)}.`, RW(s)); });
const tQ = (sg0: 1 | -1 | 0, n: boolean): Gen => (r, l) => { const s = tiles(r, sg0, n); return sq(r, l, form(r, "Left and right are equal. What is x?", "Which number is x, if both rows are equal?"), s.x, s.bad, `The tiles show ${nb(s.t)}. ${s.why}`, "i", { ex: RW(s) }); };
const tiC: Gen = (r, l) => {
  const s = tiles(r), [p, q] = pq(s), n = Math.abs(q), T = (k: number, t: string) => `Add ${k} tile${k === 1 ? "" : "s"} with ${t}`, [a, b] = q > 0 ? ["−1", "1"] : ["1", "−1"];
  return tq(l, form(r, "Which step leaves only the x tiles on the left?", "How do you clear the small tiles on the left?"), T(n, a), shuffled(r, [[T(n, b), `Then there are even more tiles with ${b} on the left.`], [T(p, "−x"), "Then the tiles with x go away, not the small ones."], [T(n === 1 ? 2 : n - 1, a), `On the left ${n === 1 ? "is 1 small tile" : `are ${n} small tiles`} to clear away.`]] as TCand[]), `A 1 and a −1 make 0, so the small tiles on the left go away.`, RW(s));
};
const tiD: Gen = retry((r, l) => {
  const s = tiles(r), [p, q] = pq(s), y = s.r[0], n = Math.abs(q), z = `${n} tile${n === 1 ? "" : "s"} with ${q > 0 ? "−1" : "1"}`;
  return eqO(r, l, form(r, `Add ${z} on both sides. What is left?`, `${who(r)} adds ${z} on both sides. What is left?`), `${p}x = ${Z(y - q)}`, [[`${p}x = ${Z(y + q)}`, `On the right it is ${nb(`${Z(y)} + ${P(-q)}`)}.`], [`${p}x = ${Z(y)}`, "The right side changes too."], [`${p}x = ${Z(q - y)}`, "The number is right, but its sign is wrong."], [`${tE(p, -q, y)}`, "The small tiles on the left go away."]], `On the right, ${nb(`${Z(y)} + ${P(-q)}`)} = ${Z(y - q)}. On the left only the tiles with x stay.`, RW(s));
});
const tiF: Gen = retry((r, l) => {
  const p = int(r, 2, 3), q = zn(r, 1, 3), x = zn(r, 1, 5), y = p * (x + q); if (!y || Math.abs(y) > 11 || p === q) return undefined;
  const row = Array.from({ length: p }, () => [...tl(1, "x"), ...tl(q, "1")]).flat(), T = (a: number, b: number, c: number) => `${prod(a, [[1, "x"], [b, ""]])} = ${Z(c)}`;
  return eqO(r, l, form(r, "The left side has equal groups. Which equation is it?", "Look for equal groups. Which equation fits these tiles?"), T(p, q, y), [[T(p, p * q, y), `One group has only ${Math.abs(q)} small tile${Math.abs(q) === 1 ? "" : "s"}.`], [tE(p, q, y), `There are ${p * Math.abs(q)} small tiles on the left.`], [T(p, -q, y), `The small tiles on the left are ${q < 0 ? "red: −1" : "yellow: 1"}.`], [T(p + 1, q, y), `Count the groups: there are ${p}.`], [T(p, q, -y), `The tiles on the right are ${y < 0 ? "red: −1" : "yellow: 1"}.`]], `There are ${p} groups of ${nb(po([[1, "x"], [q, ""]]))}, and the right side is ${Z(y)}.`, TP([row, tl(y, "1")], ["Left", "Right"]));
});

// ======================= 5.3.1 parentheses =======================
const spA = sQ((r) => par({ v: vv(r), p: Rn(int(r, 2, 9)), q: zi(r, 2, 15), x: zi(r, 2, 15) }));
const spB = sQ((r) => par({ v: vv(r), p: Rn(-int(r, 2, 9)), q: zi(r, 2, 15), x: zi(r, 2, 15) }));
const spC = sQ((r) => { const n = zn(r, 2, 9), q = zn(r, 2, 15), y = zn(r, 2, 12); return n * y === q ? undefined : pdq({ v: vv(r), p: Rn(n), q: Rn(q), x: Rn(n * y - q) }); });
const spD = sQ((r) => { const p = half(r) ? pick(r, [[1, 2], [-1, 2], [3, 2], [-3, 2], [5, 2], [1, 5], [2, 5], [-1, 5]] as R[]) : df(r, 1, 4); return par({ v: vv(r), p, q: zi(r, 2, 12), x: zi(r, 2, 14), k: "d", f: pick(r, [0, 2]) }); });
const spE: Gen = retry((r, l) => {
  const p = zn(r, 2, 9), x = zn(r, 2, 12), k = zn(r, 2, 12), y = p * (x + k), t = `${po([[p, ""]])}(x + k) = ${Z(y)}`; if (!y || x === k) return undefined;
  return sq(r, l, form(r, `${nb(`x = ${Z(x)}`)} is the solution of ${nb(t)}. Which number is k?`, `The equation ${nb(t)} has the solution ${nb(`x = ${Z(x)}`)}. Find k.`), Rn(k), [[Rn(y / p), "That is x + k, not k alone."], [Rn(y / p + x), `Subtract ${P(x)}, do not add it.`], [Rn(y - p * x), `${nb(`${Z(p)} ${X} k`)} is that number. Divide it by ${Z(p)}, too.`], [Rn(y - p - x), `The factor ${Z(p)} is undone by dividing.`]], `${nb(`${Z(y)} ${D} ${P(p)}`)} = ${Z(y / p)}, and ${nb(`${Z(y / p)} ${M} ${P(x)}`)} = ${Z(k)}.`);
});
const spF: Gen = retry((r, l) => {
  const v = vv(r), p = zn(r, 2, 9), q = zn(r, 2, 12), x = zn(r, 2, 12), y = p * (x + q), T = (a: number, b: number, c: number) => `${po([[a, v], [b, ""]])} = ${Z(c)}`, i = half(r); if (!y || p === q) return undefined;
  return eqO(r, l, form(r, `Which equation has the same solution as ${nb(`${prod(p, [[1, v], [q, ""]])} = ${Z(y)}`)}?`, `${nb(`${prod(p, [[1, v], [q, ""]])} = ${Z(y)}`)} is written in another way. Which equation is right?`), i ? T(p, p * q, y) : T(1, q, y / p), i ? [[T(p, q, y), `The ${Math.abs(q)} is multiplied by ${Z(p)}, too.`], [T(p, -p * q, y), `${nb(`${Z(p)} ${X} ${P(q)}`)} is ${Z(p * q)}.`], [T(1, p * q, y), `${v} is multiplied by ${Z(p)}, too.`], [T(p, p * q, y / p), "The right side stays the same if you expand the left side."]] : [[T(1, q, y), "The right side is divided, too."], [T(1, q, y - p), `Divide both sides by ${Z(p)}, do not subtract it.`], [T(1, q, -y / p), `${nb(`${Z(y)} ${D} ${P(p)}`)} is ${Z(y / p)}.`], [T(1, -q, y / p), "The sign in the parentheses does not change."]], i ? `Multiply both terms by ${Z(p)}: ${nb(`${Z(p)} ${X} ${P(q)}`)} = ${Z(p * q)}.` : `Divide both sides by ${Z(p)}: ${nb(`${Z(y)} ${D} ${P(p)}`)} = ${Z(y / p)}.`);
});

// ======================= 5.3.2 complete the solution =======================
const fill = (r: Rnd, l: string[]) => `${l.map((t) => nb(t)).join("; ")}. ${form(r, "Which number is missing?", "What belongs in the gap?")}`;
const G = "___";
const csA: Gen = retry((r, l) => {
  const v = vv(r), s = line({ v, p: zi(r, 2, 9), q: zi(r, 3, 30), x: zi(r, 2, 12) }); if (!ok(s)) return undefined; const px = s.L.split(" ")[0], q = nrm(V(s.L, { [v]: O })), g = minus(s.r, q);
  return sq(r, l, fill(r, [s.t, `${px} = ${G}`, `${v} = ${sg(s.x)}`]), g, [[plus(s.r, q), `The first step is to ${low(mv(q, "i"))}.`], [s.r, "The right side changes in this step, too."], [minus(q, s.r), "The number is right, but its sign is wrong."], [q, `The ${sg(abs(q))} goes away here.`]], `${mv(q, "i")}: ${nb(xp2(s.r, neg(q)))} = ${sg(g)}.`);
});
/** a + b as it is read: 12 − 7 or 12 + 7 */
const xp2 = (a: R, b: R) => `${sg(a)} ${b[0] < 0 ? M : "+"} ${sg(abs(b))}`;
const csB: Gen = retry((r, l) => {
  const v = vv(r), p = zn(r, 2, 9), q = zi(r, 2, 15), x = zi(r, 2, 15), s = par({ v, p: Rn(p), q, x }), g = plus(x, q); if (!ok(s) || Math.abs(g[0]) < 2) return undefined;
  return sq(r, l, fill(r, [s.t, `${po([[1, v], [q, ""]])} = ${G}`, `${v} = ${sg(x)}`]), g, [[minus(s.r, Rn(p)), `Divide by ${Z(p)}, do not subtract it.`], [s.r, "The right side is divided, too."], [minus(x, q), `Check with ${nb(`${v} = ${sg(x)}`)} in the parentheses.`], [times(s.r, Rn(p)), `Divide by ${Z(p)}, do not multiply.`]], `Divide both sides by ${Z(p)}: ${nb(`${sg(s.r)} ${D} ${P(p)}`)} = ${sg(g)}.`);
});
const csC: Gen = retry((r, l) => {
  const v = vv(r), p = zn(r, 2, 9), q = zn(r, 2, 12), x = zi(r, 2, 12), s = par({ v, p: Rn(p), q: Rn(q), x }); if (!ok(s) || !(s.r[0] - p * q)) return undefined; const g = Rn(p * q);
  return sq(r, l, fill(r, [s.t, `${po([[p, v]])} + ${G} = ${sg(s.r)}`, `${po([[p, v]])} = ${Z(s.r[0] - p * q)}`, `${v} = ${sg(x)}`]), g, [[Rn(q), `The ${Math.abs(q)} is multiplied by ${Z(p)}, too.`], [Rn(p + q), `Multiply ${Z(p)} and ${Z(q)}, do not add them.`], [Rn(q - p), `Multiply ${Z(p)} and ${Z(q)}.`], [Rn(p * q + p), `${nb(`${Z(p)} ${X} ${P(q)}`)} is ${Z(p * q)}.`]], `Expand: ${nb(`${Z(p)} ${X} ${P(q)}`)} = ${Z(p * q)}.`);
});
const csD: Gen = retry((r, l) => {
  const v = vv(r), k = int(r, 0, 3), p = zn(r, 2, 9), q = zn(r, 3, 20), x = zi(r, 2, 12), s = k < 2 ? line({ v, p: Rn(p), q: Rn(q), x }) : par({ v, p: Rn(p), q: Rn(q), x }); if (!ok(s)) return undefined;
  const px = po([[p, v]]), i = po([[1, v], [q, ""]]), A = k === 0 ? s.t : k === 1 ? `${px} = ${sg(minus(s.r, Rn(q)))}` : k === 2 ? s.t : `${i} = ${sg(plus(x, Rn(q)))}`, B = k === 0 ? `${px} = ${sg(minus(s.r, Rn(q)))}` : k === 2 ? `${i} = ${sg(plus(x, Rn(q)))}` : `${v} = ${sg(x)}`;
  const n = Math.abs(k === 1 ? p : q), O4 = [`Subtract ${n}`, `Add ${n}`, `Divide by ${Z(p)}`, `Multiply by ${Z(p)}`], a = k === 0 || k === 3 ? (q > 0 ? 0 : 1) : 2;
  const T = (j: number) => (j < 2 ? (k === 1 ? `${px} means ${Z(p)} times ${v}, so adding or subtracting does not help.` : a < 2 ? `Then the ${n} on the left would double, not go away.` : `The ${n} does not change in this step.`) : a === 2 ? `The factor ${Z(p)} goes away by dividing.` : "The factor in front of the letter does not change in this step.");
  return tq(l, form(r, `From ${nb(A)} you get ${nb(B)}. What was done to both sides?`, `Which step leads from ${nb(A)} to ${nb(B)}?`), O4[a], [0, 1, 2, 3].filter((j) => j !== a).map((j): TCand => [O4[j], T(j)]), a === 2 ? `The factor ${Z(p)} is undone by dividing both sides by ${Z(p)}.` : `The ${n} is ${q > 0 ? "added" : "subtracted"} on the left, so ${low(O4[a])} on both sides.`);
});
const csE: Gen = retry((r, l) => {
  const v = vv(r), p = zn(r, 2, 6), q = zn(r, 2, 9), x = zn(r, 2, 10), y = p * (x + q), c = int(r, 0, 3), n = who(r); if (!y || p === q) return undefined;
  // step 1 expands, step 2 clears the number, step 3 divides; the steps after a mistake follow from it
  const b = c === 0 ? q : p * q, s = c === 1 ? y + b : y - b, z = c === 2 ? s - p : s / p; if (!Number.isInteger(z) || !s || !z || (c < 3 && z === x) || (c === 0 && Math.abs(p) === 1)) return undefined;
  const px = po([[p, v]]), S = ["Step 1", "Step 2", "Step 3", "No step is wrong"], T = [`Step 1 is right: ${nb(`${Z(p)} ${X} ${P(q)}`)} = ${Z(p * q)}.`, `Step 2 is right: it clears the ${Math.abs(b)} on the left.`, `Step 3 is right: ${nb(`${Z(s)} ${D} ${P(p)}`)} = ${Z(s / p)}.`, "Look again: one of the steps has a mistake."];
  return tq(l, `${n} solves ${nb(`${prod(p, [[1, v], [q, ""]])} = ${Z(y)}`)}. Step${NB}1: ${nb(`${po([[p, v], [b, ""]])} = ${Z(y)}`)}. Step${NB}2: ${nb(`${px} = ${Z(s)}`)}. Step${NB}3: ${nb(`${v} = ${Z(z)}`)}. ${form(r, "In which step is the first mistake?", "Where is the first mistake?")}`, S[c], [0, 1, 2, 3].filter((j) => j !== c).map((j): TCand => [S[j], T[j]]), [`The ${Math.abs(q)} must be multiplied by ${Z(p)}, too: ${nb(`${Z(p)} ${X} ${P(q)}`)} = ${Z(p * q)}.`, `To clear the ${Math.abs(b)}, ${b > 0 ? "subtract" : "add"} it on both sides: ${nb(`${Z(y)} ${b > 0 ? M : "+"} ${Math.abs(b)}`)} = ${Z(y - b)}.`, `Divide by ${Z(p)}, do not subtract: ${nb(`${Z(s)} ${D} ${P(p)}`)} = ${Z(s / p)}.`, `Expand, clear the ${Math.abs(b)}, divide by ${Z(p)}: all three are right.`][c]);
});
const csF: Gen = retry((r, l) => {
  const v = vv(r), p = zi(r, 2, 9), q = zi(r, 3, 30), s = line({ v, p, q, x: zi(r, 2, 12) }), px = po([[p, v]]), y = minus(s.r, q); if (!ok(s) || same(y, q)) return undefined;
  return sq(r, l, fill(r, [`${px} + ${G} = ${sg(s.r)}`, `${px} = ${sg(y)}`, `${v} = ${sg(s.x)}`]), q, [[minus(y, s.r), `That was done to both sides. The gap is its opposite.`], [plus(y, s.r), `Look for the way from ${sg(y)} to ${sg(s.r)}.`], [y, `That is ${px}, not the number in the gap.`], [minus(s.r, s.x), `The letter is multiplied by ${sg(p)} first.`]], `${px} is ${sg(y)}, and ${nb(`${sg(y)} + ${pn(q)}`)} = ${sg(s.r)}.`);
});

// ======================= 5.3.3 stories: solve =======================
const isUSD = (a: SI) => /dollars/.test(a.s.x);
const wq = (ys: Ty[]): Gen => (r, l) => { const a = story(r, ys, who(r)); return sq(r, l, `${a.text} ${a.s.ask}`, a.st.x, a.st.bad, `${nb(a.st.t)}. ${a.st.why}`, isUSD(a) ? "m" : "i", { pos: true }); };
const MONEY: [string, string, (n: string, p: number, q: string, r: string) => string][] = [
  ["s", "What does one sandwich cost?", (n, p, q, r) => `${n} buys ${p} sandwiches for the same price and a drink for ${q}. The bill is ${r}.`],
  ["m", "What does one month cost?", (n, p, q, r) => `A music app takes ${q} once and then the same amount every month. In ${p} months, ${n} pays ${r}.`],
  ["r", "What does one ride cost?", (n, p, q, r) => `${n} pays ${q} at the gate of a park and takes ${p} rides for the same price. That is ${r} in all.`],
];
const wpE: Gen = retry((r, l) => {
  const [v, a, t] = pick(r, MONEY), p = int(r, 3, 9), q: R = nrm([5 * int(r, 21, 79), 100]), x: R = nrm([5 * int(r, 61, 189), 100]), s = line({ v, p: Rn(p), q, x, k: "d" }); if (q[1] === 1 || x[1] === 1) return undefined;
  return sq(r, l, `${t(who(r), p, sg(q, "m"), sg(s.r, "m"))} ${a}`, x, [...s.bad, [over(s.r, Rn(p)), `Take away the ${sg(q, "m")} first.`]], `${nb(s.t)}. ${s.why}`, "m", { pos: true });
});
const wpF1: Gen = retry((r, l) => {
  const d = int(r, 3, 15), w = int(r, 6, 40), y = 4 * w + 2 * d, lg = half(r); if (d === w) return undefined;
  return sq(r, l, `A rectangle is ${d} longer than it is wide. Its perimeter is ${y}. ${lg ? "How long is it?" : "How wide is it?"}`, Rn(lg ? w + d : w), [[Rn(lg ? w : w + d), `That is the ${lg ? "width" : "length"}.`], [over(Rn(y - d), Rn(4)), `The ${d} counts for two sides.`], [Rn(y / 2), "That is the length and the width together."], [over(Rn(y), Rn(4)), "The sides are not all equal."], [over(Rn(y - 2 * d), Rn(2)), "There are two widths and two lengths, so four times the width."]], `With the width w: ${nb(`4w + ${2 * d} = ${y}`)}, so ${nb(`4w = ${4 * w}`)} and ${nb(`w = ${w}`)}.${lg ? ` The length is ${nb(`${w} + ${d}`)} = ${w + d}.` : ""}`, "i", { pos: true });
});
const wpF2: Gen = retry((r, l) => {
  const n = zn(r, 5, 40), y = 3 * n + 3, g = half(r), a = g ? n + 2 : n; if (!y || !a) return undefined;
  return sq(r, l, form(r, `The sum of three integers in a row is ${Z(y)}. What is the ${g ? "greatest" : "least"} of them?`, `Three integers in a row add up to ${Z(y)}. Which one is the ${g ? "greatest" : "least"}?`), Rn(a), [[Rn(n + 1), "That is the one in the middle."], [Rn(g ? n : n + 2), `That is the ${g ? "least" : "greatest"} one.`], [Rn(y - 3), "Then divide by 3, too."], [Rn(g ? n + 3 : n - 1), "Check: add the three integers."]], `With the least integer n: ${nb(`3n + 3 = ${Z(y)}`)}, so ${nb(`3n = ${Z(3 * n)}`)} and ${nb(`n = ${Z(n)}`)}.${g ? ` The greatest is ${nb(`${Z(n)} + 2`)} = ${Z(n + 2)}.` : ""}`);
});

// ======================= 5.3.4 parentheses with fractions =======================
const pfA = sQ((r) => { const p = fr(r, [2, 3, 4, 5, 6], 0, 0, 1), m = p[1] * zn(r, 1, 6), q = zn(r, 2, 15); return par({ v: vv(r), p, q: Rn(q), x: Rn(m - q), k: "f" }); });
const pfB = sQ((r) => { const n = pick(r, DN), q = fr(r, [n], 0, 3), p = zi(r, 2, 9), s = zn(r, 1, 9), x = minus(nrm([s, n]), q); return s % n === 0 ? undefined : par({ v: vv(r), p, q, x, k: "f" }); });
const pfC = sQ((r) => { const [n, m] = dst(r, 2, 2, 5), p = fr(r, [n], 0, 0), q = fr(r, [m], 0, 1), x = fr(r, [m], 0, 2), s = plus(x, q); return !s[0] || times(p, s)[1] > 20 ? undefined : par({ v: vv(r), p, q, x, k: "f" }); });
const pfD = sQ((r) => { const p = fr(r, [2, 3, 4, 5], 0, 2, -1), s = Math.abs(p[0]) > 0 ? zn(r, 1, 6) * p[1] : 0, q = zn(r, 2, 12); return par({ v: vv(r), p, q: Rn(q), x: Rn(s - q), k: "f", f: pick(r, [0, 2]) }); });
const pfE: Gen = retry((r, l) => {
  const v = vv(r), p = fr(r, [3, 4, 5, 6, 7, 8, 9], 0, 0), q = zn(r, 2, 15), y = zn(r, 2, 20), t = `${prod(p, [[1, v], [q, ""]])} = ${Z(y)}`, a = over(ONE, p); if (Math.abs(p[0]) === 1) return undefined;
  return sq(r, l, form(r, `In ${nb(t)}, by which number do you multiply both sides to get the parentheses alone?`, `${nb(t)}: multiply both sides by one number, so that only ${nb(po([[1, v], [q, ""]]))} is left. Which number is it?`), a, [[p, `${nb(`${sg(p, "f")} ${X} ${pn(p, "f")}`)} is not 1. Take the reciprocal.`], [Rn(p[1]), `Then ${sg([p[0], 1])} is still in front.`], [neg(p), "Take the reciprocal, and keep the sign."], [Rn(1, p[0]), "The denominator must go away, too."]], `${nb(`${rf(a)} ${X} ${pn(p, "f")}`)} = 1, so ${nb(po([[1, v], [q, ""]]))} stands alone.`, "f", { f: rf });
});
const GST: ((n: string, f: string, q: number, y: number) => [string, string])[] = [
  (n, f, q, y) => [`${n} gets ${q} new cards. Then ${n} gives away ${f} of all the cards, and that is ${y} cards.`, "How many cards were there before the new ones?"],
  (_, f, q, y) => [`${q} more people get on a train. Now ${f} of all the people on it stand, and that is ${y} people.`, "How many people were on the train before?"],
  (n, f, q, y) => [`${n} puts $${q} into a money box. Then ${n} takes out ${f} of all the money, and that is $${y}.`, "How many dollars were in the box at first?"],
];
const pfF: Gen = retry((r, l) => {
  const p = fr(r, [3, 4, 5, 8], 0, 0, 1), m = p[1] * int(r, 5, 20), q = int(r, 4, 25), s = par({ v: "x", p, q: Rn(q), x: Rn(m - q), k: "f" }); if (m - q < 8) return undefined;
  const [a, b] = pick(r, GST)(who(r), sg(p, "f"), q, s.r[0]); return sq(r, l, `${a} ${b}`, Rn(m - q), s.bad, `${nb(s.t)}. ${s.why}`, "i", { pos: true });
});

// ---- questions for inequalities ----
const okI = (s: St | undefined): s is St => ok(s) && !same(s.r, s.x);
/** a wrong number that can be written like the right one, or its opposite */
const wrongN = (r: Rnd, s: St, lim = 999, dn = 0): RC => {
  const l = shuffled(r, s.bad).map(([x, t]): RC => [x[1] ? nrm(x) : [0, 0], t]).filter(([x]) => x[1] && x[0] && !same(x, s.x) && Math.abs(nv(x)) <= lim && (dn ? dn % x[1] === 0 : s.k === "i" ? x[1] === 1 : s.k === "d" ? 1000 % x[1] === 0 : x[1] <= 36));
  return l[0] ?? [neg(s.x), "The number has the wrong sign. Work out the last step again."];
};
const TW = (s: St) => (s.neg ? "You divide or multiply by a negative number, so the sign turns around." : s.r[0] < 0 ? "The sign turns only for a negative factor, not because the other side is negative." : "The sign turns only if you multiply or divide by a negative number.");
const EW = (s: St) => `The sign is ${s.w}, so ${sg(s.x, s.k)} ${isOpen(s.q) ? "is not a solution" : "is a solution, too"}.`;
/** the four options: sign and number, or sign and edge */
const four = (r: Rnd, s: St, lim?: number, dn?: number): { q: W; x: R; t: string }[] => { const b = wrongN(r, s, lim, dn), tq0 = TURN[s.q]; return r() < 0.65 ? [{ q: s.q, x: s.x, t: "" }, { q: tq0, x: s.x, t: TW(s) }, { q: s.q, x: b[0], t: b[1] }, { q: tq0, x: b[0], t: b[1] }] : [{ q: s.q, x: s.x, t: "" }, { q: tq0, x: s.x, t: TW(s) }, { q: EDGE[s.q], x: s.x, t: EW(s) }, { q: EDGE[tq0], x: s.x, t: TW(s) }]; };
const iQ = (mk: Mk): Gen => retry((r, l) => {
  const s = mk(r); if (!okI(s)) return undefined; const [a, ...w] = four(r, s), T = (o: { q: W; x: R }) => it(s.v, o.q, sg(o.x, s.k));
  return tq(l, form(r, `Solve ${nb(s.t)}. Which solutions are right?`, `What are the solutions of ${nb(s.t)}?`, `Which numbers ${s.v} make ${nb(s.t)} true?`), T(a), shuffled(r, w).map((o): TCand => [T(o), o.t]), s.why);
});
// graphs: whole numbers from −9 on, or halves, thirds and quarters
type RayP = Extract<CountPic, { kind: "ray" }>;
const rayT = (q: W, n: string) => `${isOpen(q) ? "Open" : "Closed"} circle at ${n}, arrow to the ${up(q) ? "right" : "left"}`;
const rayP = (q: W, x: R, dn: number, off: number): RayP => { const e = dn > 1 ? dn : 1, at = (x[0] * e) / x[1], lo = at - off; return { kind: "ray", lo, hi: lo + (e > 1 ? 8 : 6), ...(e > 1 ? { den: e } : lo < -9 || lo + 6 > 99 ? { lab: 2 } : {}), at, open: isOpen(q), dir: up(q) ? 1 : -1 }; };
const offs = (r: Rnd, dn: number) => (dn > 1 ? int(r, 3, 5) : int(r, 2, 4));
const gOk = (s: St | undefined): s is St => okI(s) && Math.abs(nv(s.x)) <= 9 && s.x[1] <= 4;
const gQ = (mk: Mk): Gen => retry((r, l) => {
  const s = mk(r); if (!gOk(s)) return undefined; const dn = s.x[1], o = offs(r, dn), [a, ...w] = four(r, s, dn > 1 ? 12 : 30, dn), T = (z: { q: W; x: R }) => rayT(z.q, sg(z.x, s.k));
  return tq(l, form(r, `Which graph shows the solutions of ${nb(s.t)}?`, `Solve ${nb(s.t)}. Which graph is right?`), T(a), shuffled(r, w).map((z): TCand => [T(z), z.t]), `${s.why} The circle is ${isOpen(s.q) ? "open" : "closed"}.`, { optionPics: Object.fromEntries([a, ...w].map((z) => [T(z), rayP(z.q, z.x, dn, o)])) });
});
const seen = (q: W, n: string) => `The circle at ${n} is ${isOpen(q) ? "open" : "closed"}, and the arrow goes to the ${up(q) ? "right" : "left"}.`;
/** the picture is a graph: which inequality has these solutions? */
const pQ = (mk: Mk): Gen => retry((r, l) => {
  const s = mk(r); if (!gOk(s)) return undefined; const dn = s.x[1], sw = s.t.startsWith(sg(s.r, s.k) + " "), y = nrm(V(s.L.replace(/\u00a0/g, " "), { [s.v]: neg(s.x) })), T = (w: W, z: R) => out(s.L, w, z, s.k, sw);
  if (same(y, s.r) || !y[0]) return undefined; const alt2 = r() < 0.5, c = alt2 ? [T(TURN[s.w], s.r), T(s.w, y), T(TURN[s.w], y)] : [T(TURN[s.w], s.r), T(EDGE[s.w], s.r), T(TURN[EDGE[s.w]], s.r)];
  return tq(l, form(r, "Which inequality has this graph?", "This graph shows the solutions. Of which inequality?"), nb(s.t), shuffled(r, c).map((t): TCand => { const a = solve(t)!; return [nb(t), `Its solutions are ${it(a.v, a.q, sg(a.n, s.k))}.`]; }), `${s.why} ${seen(s.q, sg(s.x, s.k))}`, { pic: rayP(s.q, s.x, dn, offs(r, dn)) });
});
/** somebody's graph: what is wrong with it? */
const eQ = (mk: Mk): Gen => retry((r, l) => {
  const s = mk(r); if (!gOk(s) || s.x[1] > 1) return undefined; const k = int(r, 0, 3), n = who(r), b = wrongN(r, s, 30), q = k === 0 ? EDGE[s.q] : k === 1 ? TURN[s.q] : s.q, pic = rayP(q, k === 3 ? b[0] : s.x, 1, offs(r, 1)), N = sg(s.x);
  const O4: TCand[] = [[`The circle must be ${isOpen(q) ? "closed" : "open"}`, "The circle fits the sign already."], [`The arrow must go to the ${up(q) ? "left" : "right"}`, `The solutions are ${it(s.v, s.q, N)}, so the arrow is right.`], ["Nothing: the graph is right", "Solve it, and then compare the circle and the arrow."], [`The circle must be at ${k === 3 ? N : sg(b[0])}`, `The circle stands at ${N}, and that is right.`]];
  return tq(l, form(r, `${n} graphs ${nb(s.t)}. What is wrong?`, s.t.length > 18 ? `${n} draws this for ${nb(s.t)}. What is wrong?` : `This is ${n}'s graph of ${nb(s.t)}. What is wrong?`), O4[k][0], shuffled(r, O4.filter((_, j) => j !== k)), s.why, { pic });
});
/** which number is (not) a solution? */
const nQ = (mk: Mk, not = false): Gen => retry((r, l) => {
  const s = mk(r); if (!okI(s) || s.x[1] > 1) return undefined; const x = s.x[0], v = s.v, f = (n: number) => nrm(V(s.L.replace(/\u00a0/g, " "), { [v]: Rn(n) })), y = (n: number) => holds(n, s.q, x) !== not, all = [0, 1, 2, 3, 5, -1, -2, -3, -5].map((k) => x + k);
  const g = y(x) && r() < 0.5 ? x : pick(r, all.filter((n) => n !== x && y(n))), w = shuffled(r, all.filter((n) => n !== x && !y(n))); if (!y(x)) w.unshift(x);
  const why = (n: number) => `For ${nb(`${v} = ${Z(n)}`)} you get ${sg(f(n), s.k)}, and that is ${holds(n, s.q, x) ? "" : "not "}${SAY[s.w]} ${sg(s.r, s.k)}.`;
  return tq(l, not ? form(r, `Which number is not a solution of ${nb(s.t)}?`, `Three of these numbers make ${nb(s.t)} true. Which one does not?`) : form(r, `Which number is a solution of ${nb(s.t)}?`, `Put the numbers in. Which one makes ${nb(s.t)} true?`), Z(g), w.slice(0, 3).map((n): TCand => [Z(n), why(n)]), why(g), { shuffle: true });
});
/** the greatest or least integer among the solutions; `mk` gives a solution that is often between two integers */
const intQ = (mk: Mk): Gen => retry((r, l) => {
  const s = mk(r); if (!okI(s)) return undefined; const x = nv(s.x), u = up(s.q), a = s.q === "<" ? Math.ceil(x) - 1 : s.q === "≤" ? Math.floor(x) : s.q === ">" ? Math.floor(x) + 1 : Math.ceil(x), d = u ? 1 : -1, w = u ? "least" : "greatest", X0 = sg(s.x, s.k); if (!a) return undefined;
  return sq(r, l, form(r, `What is the ${w} integer that makes ${nb(s.t)} true?`, `Find the ${w} integer that is a solution of ${nb(s.t)}.`), Rn(a), [[Rn(a - d), `${Z(a - d)} is not a solution: ${s.v} must be ${SAY[s.q]} ${X0}.`], [Rn(a + d), `${Z(a + d)} is a solution, but ${Z(a)} is ${u ? "less" : "greater"} and fits, too.`], [Rn(-a), `Look at the signs again: ${s.v} is ${SAY[s.q]} ${X0}.`], ...s.bad.filter(([b]) => b[1] && nrm(b)[1] === 1)], `${s.why} The ${w} integer that fits is ${Z(a)}.`);
});
/** which inequality has the solutions v (q) x? */
const wQ = (mks: Mk[]): Gen => retry((r, l) => {
  const s = pick(r, mks)(r); if (!okI(s)) return undefined; const T = (z: string) => nb(z), a = it(s.v, s.q, sg(s.x, s.k)), c: TCand[] = [], seen0 = new Set([s.t]);
  const y = nrm(V(s.L.replace(/\u00a0/g, " "), { [s.v]: neg(s.x) }));
  for (const t of [out(s.L, TURN[s.w], s.r, s.k, false), out(s.L, s.w, y, s.k, false), out(s.L, TURN[s.w], y, s.k, false), out(s.L, EDGE[s.w], s.r, s.k, false)]) { const z = solve(t); if (!z || !y[0] || seen0.has(t) || sameSol(t, s.t)) continue; seen0.add(t); c.push([T(t), `Its solutions are ${it(z.v, z.q, sg(z.n, s.k))}.`]); }
  const m = shuffled(r, c).slice(0, 3); return m.length < 3 ? undefined : tq(l, form(r, `Which inequality has the solutions ${a}?`, `The solutions are ${a}. Which inequality is it?`), T(s.t), m, s.why);
});
/** p·v + ___ (w) r with known solutions */
const gapQ = (sgn2: boolean, pics = false): Gen => retry((r, l) => {
  const v = vv(r), p = sgn2 ? zn(r, 2, 6) : 1, x = zn(r, 2, 9), k = zn(r, 2, 15), w = rel(r), y = p * x + k, q = p < 0 ? TURN[w] : w, t = `${po([[p, v]])} + ${G} ${w} ${Z(y)}`, px = po([[p, v]]); if (!y || y === x) return undefined;
  const c: RC[] = [[Rn(y + p * x), `Subtract ${P(p * x)} from ${Z(y)}, do not add it.`], [Rn(p * x), `That is ${px} for ${nb(`${v} = ${Z(x)}`)}, not the number in the gap.`], [Rn(y), "The number in front of the gap counts, too."], [Rn(x), `That is where the solutions ${pics ? "start on the graph" : "start"}, not the number in the gap.`], [Rn(y - x), `The letter is multiplied by ${Z(p)} first.`]];
  return sq(r, l, pics ? form(r, `The graph shows ${nb(t)}. Which number is missing?`, `${nb(t)} has this graph. Find the missing number.`) : form(r, `The solutions of ${nb(t)} are ${it(v, q, Z(x))}. Which number is missing?`, `${nb(t)} has the solutions ${it(v, q, Z(x))}. Find the missing number.`), Rn(k), c, `For ${nb(`${v} = ${Z(x)}`)} both sides are equal, and ${px === v ? v : px} is ${Z(p * x)}. ${nb(`${Z(y)} ${M} ${P(p * x)}`)} = ${Z(k)}.`, "i", pics ? { ex: { pic: rayP(q, Rn(x), 1, offs(r, 1)) } } : {});
});

// ---- the inequalities of the chapters ----
type F2 = (r: Rnd) => 0 | 1 | 2;
const f0: F2 = () => 0, f2: F2 = () => 2, f02: F2 = (r) => pick(r, [0, 0, 2]);
/** v + q; `g`: solutions for a graph */
const add = (g: boolean, s: -1 | 0 | 1 = 0, f: F2 = f0): Mk => (r) => line({ v: vv(r), p: ONE, q: Rn(zn(r, 2, g ? 15 : 60) * 1).map((z, i) => (s && !i ? s * Math.abs(z) : z)) as R, x: Rn(g ? zn(r, 1, 9) : zn(r, 2, 40)), w: rel(r), f: f(r) });
const mul = (g: boolean, s: -1 | 0 | 1 = 0, f: F2 = f0): Mk => (r) => line({ v: vv(r), p: Rn(s ? s * int(r, 2, 12) : zn(r, 2, 12)), q: O, x: Rn(g ? zn(r, 1, 9) : zn(r, 2, 15)), w: rel(r), f: f(r) });
const dvd = (g: boolean, s: -1 | 0 | 1 = 0, f: F2 = f0): Mk => (r) => { const n = s ? s * int(r, 2, 9) : zn(r, 2, 9), a = g ? Math.max(1, Math.floor(9 / Math.abs(n))) : 12; return Math.abs(n) > 5 && g ? undefined : quo({ v: vv(r), p: Rn(n), q: O, x: Rn(n * zn(r, g ? 1 : 2, a)), w: rel(r), f: f(r) }); };
const two = (g: boolean, s: -1 | 0 | 1 = 0, f: F2 = f0): Mk => (r) => { const p = s ? s * int(r, 2, 9) : zn(r, 2, 9); return line({ v: vv(r), p: Rn(p), q: qz(r, p, 2, g ? 20 : 40), x: Rn(g ? zn(r, 1, 9) : zn(r, 2, 14)), w: rel(r), f: f(r) }); };
const quoI = (g: boolean): Mk => (r) => { const n = zn(r, 2, g ? 4 : 9), a = g ? Math.floor(9 / Math.abs(n)) : 10; return quo({ v: vv(r), p: Rn(n), q: zi(r, 2, g ? 9 : 25), x: Rn(n * zn(r, 1, a)), w: rel(r), f: g ? 0 : f01(r) }); };
const parI = (g: boolean, s: -1 | 0 | 1 = 0): Mk => (r) => par({ v: vv(r), p: Rn(s ? s * int(r, 2, 9) : zn(r, 2, 9)), q: zi(r, 2, g ? 9 : 15), x: Rn(g ? zn(r, 1, 9) : zn(r, 2, 15)), w: rel(r) });
const lkI = (g: boolean, f: F2 = f0): Mk => (r) => { const a = zn(r, 2, 12), b = zn(r, 2, 12), c = Math.abs(a + b); return c < 2 || c > 12 ? undefined : like({ v: vv(r), p: Rn(a), b: Rn(b), q: qz(r, a + b, 2, 25), x: Rn(g ? zn(r, 1, 9) : zn(r, 2, 12)), w: rel(r), f: f(r) }); };
/** p(v + q) + s, or p(v + q) + c·v */
const mlI = (g: boolean, c: boolean, s = 0): Mk => (r) => { const p = s ? s * int(r, 2, 7) : zn(r, 2, 7); return mult({ v: vv(r), p: Rn(p), q: zi(r, 2, 9), x: Rn(g ? zn(r, 1, 9) : zn(r, 2, 12)), w: rel(r), ...(c ? { c: Rn(zn(r, 2, 9)) } : { s: Rn(zn(r, 2, 20)) }) }); };
/** solutions between the integers */
const xf = (r: Rnd, dens: number[]): R => fr(r, dens, 0, 4);
const addF: Mk = (r) => { const x = xf(r, [2, 3, 4]); return line({ v: vv(r), p: ONE, q: half(r) ? zi(r, 1, 9) : fr(r, [x[1]], 0, 5), x, w: rel(r), k: "f" }); };
const mulF: Mk = (r) => { const x = xf(r, [2, 3, 4]); return line({ v: vv(r), p: Rn(x[1] * zn(r, 1, 3)), q: O, x, w: rel(r), k: "f" }); };
const twoF: Mk = (r) => { const x = xf(r, [2, 3, 4]); return line({ v: vv(r), p: Rn(x[1] * zn(r, 1, 2)), q: zi(r, 2, 15), x, w: rel(r), k: "f" }); };
const mlF: Mk = (r) => { const x = xf(r, [2, 4]), p = x[1] * zn(r, 1, 2); return mult({ v: vv(r), p: Rn(p), q: zi(r, 1, 7), x, s: Rn(zn(r, 2, 15)), w: rel(r), k: "f" }); };
const addD: Mk = (r) => line({ v: vv(r), p: ONE, q: df(r, 1, 15), x: df(r, 1, 12), w: rel(r), k: "d", f: f02(r) });
const mulD: Mk = (r) => line({ v: vv(r), p: df(r, 0.2, 3), q: O, x: zi(r, 2, 15), w: rel(r), k: "d", f: f02(r) });
const twoD: Mk = (r) => line({ v: vv(r), p: df(r, 0.2, 5), q: df(r, 1, 15), x: zi(r, 2, 9), w: rel(r), k: "d", f: f02(r) });
const mulR: Mk = (r) => { const p = fr(r, [3, 4, 5, 6, 8], 0, 0); return line({ v: vv(r), p, q: O, x: Rn(p[1] * zn(r, 1, 5)), w: rel(r), k: "f" }); };
const twoR: Mk = (r) => { const p = fr(r, [3, 4, 5, 6, 8], 0, 0); return line({ v: vv(r), p, q: zi(r, 2, 15), x: Rn(p[1] * zn(r, 1, 4)), w: rel(r), k: "f" }); };

// ======================= 5.4.1 one step: add or subtract =======================
/** a negative number is subtracted: v − (−7) */
const iaE = iQ((r) => { const q = int(r, 2, 40), s = line({ v: vv(r), p: ONE, q: Rn(q), x: Rn(zn(r, 2, 40)), w: rel(r) }), L = `${s.v} ${M} (${M}${q})`, sw = half(r); return { ...s, L, t: out(L, s.w, s.r, "i", sw), why: `${rd(L, s.w, s.r, "i", sw ? 2 : 0)}Subtracting ${Z(-q)} is adding ${q}. ${s.why}` }; });
const iaF = intQ((r) => { const s = line({ v: vv(r), p: ONE, q: df(r, 1, 12), x: r() < 0.7 ? df(r, 1, 15) : zi(r, 2, 15), w: rel(r), k: "d" }); return s; });
// ======================= 5.4.3 which numbers are solutions? =======================
const soD: Gen = retry((r, l) => {
  const s = two(false)(r); if (!okI(s)) return undefined; const x = s.x[0], set = [x, ...dst(r, 9, -9, 9).map((d) => x + d)].filter((n, i, a) => a.indexOf(n) === i).slice(0, 6).sort((a, b) => a - b), g = set.filter((n) => holds(n, s.q, x)), e = isOpen(s.q) ? 1 : -1; if (set.length < 6 || g.length < 2 || g.length > 5) return undefined;
  return sq(r, l, `Look at these integers: ${set.map(Z).join("; ")}. ${form(r, `How many of them are solutions of ${nb(s.t)}?`, `How many of them make ${nb(s.t)} true?`)}`, Rn(g.length), [[Rn(g.length + e), `${Z(x)} is ${isOpen(s.q) ? "not a solution" : "a solution, too"}.`], [Rn(6 - g.length), "Those are the numbers that do not fit."]], `${s.why} That is true for ${g.map(Z).join("; ")}.`, "i", { pos: true });
});
const soE: Gen = retry((r, l) => {
  const n = -int(r, 2, 12), mk = (): { t: string; ok: boolean; why: string } | undefined => { const s = pick(r, [add(false), mul(false), two(false)])(r); if (!okI(s)) return undefined; const v = "x", L = s.L.replace(/[a-z]/, v), y = nrm(V(L.replace(/\u00a0/g, " "), { x: Rn(n) })), b = Rn(y[0] + zn(r, 0, 4)), g = holds(y[0], s.w, b[0]); if (Math.abs(b[0]) > 99 || !b[0]) return undefined; return { t: nb(out(L, s.w, b, "i", false)), ok: g, why: `For ${nb(`x = ${Z(n)}`)} the left side is ${sg(y)}, and that is ${g ? "" : "not "}${SAY[s.w]} ${sg(b)}.` }; };
  const L = Array.from({ length: 14 }, mk).filter((z) => z !== undefined).filter((z, i, a) => a.findIndex((y) => y.t === z.t) === i), g = L.find((z) => z.ok), w = L.filter((z) => !z.ok).slice(0, 3); if (!g || w.length < 3) return undefined;
  return tq(l, form(r, `Which inequality has the solution ${Z(n)}?`, `Which inequality is true for ${nb(`x = ${Z(n)}`)}?`), g.t, w.map((z): TCand => [z.t, z.why]), g.why);
});
const soF: Gen = retry((r, l) => {
  const v = vv(r), a = zn(r, 2, 9), b = a + int(r, 3, 5), w1 = pick(r, [">", "≥"] as Rel[]), w2 = pick(r, ["<", "≤"] as Rel[]), p = -int(r, 2, 6), q = zn(r, 2, 12), s1 = line({ v, p: ONE, q: Rn(q), x: Rn(a), w: w1 }), s2 = line({ v, p: Rn(p), q: O, x: Rn(b), w: TURN[w2] }); if (!okI(s1) || !okI(s2)) return undefined;
  const y1 = (n: number) => holds(n, w1, a), y2 = (n: number) => holds(n, w2, b), all = Array.from({ length: b - a + 7 }, (_, i) => a - 3 + i), g = pick(r, all.filter((n) => y1(n) && y2(n)));
  return tq(l, form(r, `Which number is a solution of both ${nb(s1.t)} and ${nb(s2.t)}?`, `Which number makes ${nb(s1.t)} true, and ${nb(s2.t)}, too?`), Z(g), shuffled(r, all.filter((n) => !(y1(n) && y2(n)))).slice(0, 3).map((n): TCand => [Z(n), `It does not fit ${nb((y1(n) ? s2 : s1).t)}.`]), `The solutions are ${it(v, w1, Z(a))} and ${it(v, w2, Z(b))}.`, { shuffle: true });
});
// ======================= 5.4.4 graphs on number lines =======================
type GI = { q: W; x: R; k: K };
const rels4 = (r: Rnd, q: W, x: R): { q: W; x: R; t: string }[] => shuffled(r, [{ q: EDGE[q], x, t: "Look at the circle again: does the number belong to it?" }, { q: TURN[q], x, t: `The ${up(q) ? "greater" : "lesser"} numbers belong to it, not the others.` }, { q: TURN[EDGE[q]], x, t: `The ${up(q) ? "greater" : "lesser"} numbers belong to it, not the others.` }]);
const graphs = (r: Rnd, l: Level, q: string, g: GI, why: string): Question => { const dn = g.x[1], o = offs(r, dn), w = rels4(r, g.q, g.x), T = (z: { q: W; x: R }) => rayT(z.q, sg(z.x, g.k)); return tq(l, q, T(g), w.map((z): TCand => [T(z), z.t]), why, { optionPics: Object.fromEntries([g, ...w].map((z) => [T(z), rayP(z.q, z.x, dn, o)])) }); };
const PW: Record<Rel, string[]> = { ">": ["more than", "greater than"], "<": ["less than", "below"], "≥": ["at least", "not less than", "no less than"], "≤": ["at most", "not greater than", "no more than"] };
const glA: Gen = (r, l) => { const q = rel(r), x = zi(r, 1, 9), w = pick(r, PW[q]), v = vv(r); return graphs(r, l, form(r, `Which graph shows that ${v} is ${w} ${sg(x)}?`, `All numbers ${v} are ${w} ${sg(x)}. Which graph shows this?`), { q, x, k: "i" }, `“${up1(w)} ${sg(x)}” means ${it(v, q, sg(x))}. The circle is ${isOpen(q) ? "open" : "closed"}.`); };
const glB: Gen = (r, l) => {
  const q = rel(r), x = fr(r, [2, 3, 4], 0, 3), v = vv(r), T = (z: W) => it(sg(x, "f"), TURN[z], v);
  return tq(l, form(r, "The number stands first here. Which inequality fits?", "Which inequality with the number first has this graph?"), T(q), rels4(r, q, x).map((z): TCand => [T(z.q), `That is ${it(v, z.q, sg(x, "f"))}. ${z.t}`]), `${it(v, q, sg(x, "f"))} says the same. ${seen(q, sg(x, "f"))}`, { pic: rayP(q, x, x[1], offs(r, x[1])) });
};
const glC: Gen = retry((r, l) => {
  const x = zn(r, 1, 9), rt = half(r), q: W = rt ? pick(r, [">", "≥"]) : pick(r, ["<", "≤"]), d = int(r, 3, 8), b = rt ? x + d : x - d, q2: W = rt ? pick(r, ["<", "≤"]) : pick(r, [">", "≥"]), n = d + 1 - (isOpen(q) ? 1 : 0) - (isOpen(q2) ? 1 : 0), w = pick(r, PW[q2 as Rel]);
  return sq(r, l, form(r, `How many integers on this graph are ${w} ${Z(b)}?`, `How many of its integers are ${w} ${Z(b)}?`), Rn(n), [[Rn(d + 1), `Look at both ends: does each number belong to it?`], [Rn(d - 1), `Look at both ends: does each number belong to it?`], [Rn(d), "Count the integers one by one, and look at both ends."], [Rn(n + 2), "That counts numbers outside of the two ends."]], `They go from ${Z(rt ? x + (isOpen(q) ? 1 : 0) : b + (isOpen(q2) ? 1 : 0))} to ${Z(rt ? b - (isOpen(q2) ? 1 : 0) : x - (isOpen(q) ? 1 : 0))}.`, "i", { pos: true, ex: { pic: rayP(q, Rn(x), 1, offs(r, 1)) } });
});
const GS: { q: Rel; t: (n: string) => string; x: string; lo: number; hi: number }[] = [
  { q: "≤", t: (n) => `Ice cream must be kept at ${n} degrees or colder.`, x: "the right temperatures", lo: -9, hi: -3 }, { q: ">", t: (n) => `It never got as cold as ${n} degrees that winter.`, x: "the temperatures of that winter", lo: -9, hi: -2 },
  { q: "≥", t: (n) => `In a game, a player with ${n} or more points stays in.`, x: "the scores of players who stay in", lo: -9, hi: 5 }, { q: "<", t: (n) => `A player whose score falls below ${n} is out.`, x: "the scores of players who are out", lo: -9, hi: -2 },
];
const glD: Gen = retry((r, l) => { const s = pick(r, GS), n = int(r, s.lo, s.hi); return !n ? undefined : graphs(r, l, `${s.t(Z(n))} ${form(r, `Which graph shows ${s.x}?`, `Which number line fits ${s.x}?`)}`, { q: s.q, x: Rn(n), k: "i" }, `The numbers are ${SAY[s.q]} ${Z(n)}. The circle is ${isOpen(s.q) ? "open" : "closed"}.`); });
const glE: Gen = retry((r, l) => {
  const x = r() < 0.75 ? fr(r, [2, 3, 4], 0, 5) : Rn(zn(r, 1, 6)), q = rel(r), u = up(q), y = nv(x), a = q === "<" ? Math.ceil(y) - 1 : q === "≤" ? Math.floor(y) : q === ">" ? Math.floor(y) + 1 : Math.ceil(y), d = u ? 1 : -1, w = u ? "least" : "greatest", n = sg(x, "f"); if (!a) return undefined;
  return sq(r, l, form(r, `What is the ${w} integer on this graph?`, `Which integer is the ${w} one that this graph shows?`), Rn(a), [[Rn(a - d), `${Z(a - d)} does not belong to the graph. Look at the circle and the arrow.`], [Rn(a + d), `${Z(a + d)} belongs to the graph, but ${Z(a)} is ${u ? "less" : "greater"}.`], [Rn(-a), "Look at the side of 0 where the circle is."]], `${seen(q, n)} The first integer on it is ${Z(a)}.`, "i", { ex: { pic: rayP(q, x, x[1], offs(r, x[1])) } });
});
const glF: Gen = retry((r, l) => {
  const x = zn(r, 1, 9), q = rel(r), v = vv(r), k = zn(r, 2, 12), op = k > 0 ? `add ${k} to` : `subtract ${-k} from`, T = (z: W, n: number) => it(v, z, Z(n)); if (x + k === 0) return undefined;
  return tq(l, form(r, `You ${op} each number here. What do you get?`, `${up1(op)} each number shown. What are the new ones?`), T(q, x + k), shuffled(r, [[T(q, x - k), `${up1(op)} ${Z(x)}: look at the sign.`], [T(TURN[q], x + k), "All numbers move the same way, so the arrow keeps its direction."], [T(q, x), "Those are the old numbers, before they move."], [T(TURN[q], x - k), "The arrow keeps its direction, and the circle moves."]] as TCand[]).slice(0, 3), `The circle moves from ${Z(x)} to ${nb(`${Z(x)} ${k > 0 ? "+" : M} ${Math.abs(k)}`)} = ${Z(x + k)}. The arrow keeps its direction.`, { pic: rayP(q, Rn(x), 1, offs(r, 1)) });
});
// ======================= 5.5.1 one step: multiply or divide =======================
const imF: Gen = retry((r, l) => {
  const v = vv(r), one1 = (n: boolean): St | undefined => { const s = n ? -1 : 1; return pick(r, [mul(false, s), dvd(false, s)])(r); }, L = [true, false, false, false].map((n) => { const s = one1(n); return s && s.k === "i" ? s : undefined; }); if (!L.every(okI)) return undefined;
  const no = half(r), S = (no ? [false, true, true, true] : [true, false, false, false]).map((n) => one1(n)); if (!S.every(okI)) return undefined; const T = (s: St) => nb(s.t.replace(/[a-z]/, v)), c = S as St[]; if (new Set(c.map(T)).size < 4) return undefined;
  if (!no && c.slice(1).filter((s) => s.r[0] < 0).length < 1) return undefined;
  const y = (s: St) => `The letter is ${s.L.includes(D) ? "divided" : "multiplied"} by a ${s.neg ? "negative" : "positive"} number, so the sign ${s.neg ? "turns around" : "stays"}.`;
  return tq(l, no ? form(r, "In which one does the sign stay the same when you solve it?", "You solve these four. Where does the sign not turn around?") : form(r, "In which one does the sign turn around when you solve it?", "You solve these four. Where must you turn the sign around?"), T(c[0]), c.slice(1).map((s): TCand => [T(s), y(s)]), y(c[0]));
});
// ======================= 5.5.3 stories with one step =======================
type IS = { t: string; ask: string; e: St; bad: RC };
const stI = (r: Rnd, l: Level, z: IS) => { const s = z.e, b = z.bad, T = (q: W, x: R) => it(s.v, q, sg(x)), w: TCand[] = r() < 0.6 ? [[T(TURN[s.q], s.x), `Try a number: the ${up(s.q) ? "greater" : "lesser"} ones fit the story.`], [T(s.q, b[0]), b[1]], [T(TURN[s.q], b[0]), b[1]]] : [[T(EDGE[s.q], s.x), `With exactly ${sg(s.x)} it ${isOpen(s.q) ? "does not fit yet" : "fits already"}.`], [T(TURN[s.q], s.x), `Try a number: the ${up(s.q) ? "greater" : "lesser"} ones fit the story.`], [T(s.q, b[0]), b[1]]]; return tq(l, `${z.t} ${z.ask}`, T(s.q, s.x), shuffled(r, w), `${nb(s.t)}. ${s.why}`); };
const pwI = (r: Rnd, q: Rel) => pick(r, { ">": ["more than"], "<": ["less than"], "≥": ["at least"], "≤": ["at most"] }[q]);
const iwA: Gen = retry((r, l) => {
  const a = int(r, 6, 60), b = int(r, 5, 90), n = who(r), k = int(r, 0, 2); if (a === b) return undefined;
  if (k === 0) { const w = pick(r, [">", "≥"] as Rel[]); return stI(r, l, { t: `The balance of an account is ${M}$${a}. ${n} wants to have ${pwI(r, w)} $${b} in it.`, ask: "Which amounts d in dollars can be paid in?", e: line({ v: "d", p: ONE, q: Rn(-a), x: Rn(a + b), w }), bad: [Rn(Math.abs(b - a)), `The start is below 0, so the way to ${b} is longer.`] }); }
  if (k === 1) { const w = pick(r, [">", "≥"] as Rel[]); return stI(r, l, { t: `${n} has ${Z(-a)} points and needs ${pwI(r, w)} ${b} points to win.`, ask: "Which numbers of points, p, must still be scored?", e: line({ v: "p", p: ONE, q: Rn(-a), x: Rn(a + b), w }), bad: [Rn(Math.abs(b - a)), `The start is below 0, so the way to ${b} is longer.`] }); }
  const w = pick(r, ["<", "≤"] as Rel[]), c = int(r, 2, 9), e = c + int(r, 5, 20); return stI(r, l, { t: `A freezer is at ${Z(-c)} degrees. It must be ${w === "<" ? `below ${Z(-e)} degrees` : `at ${Z(-e)} degrees or colder`}.`, ask: "By which numbers of degrees, d, must the temperature fall?", e: line({ v: "d", p: Rn(-1), q: Rn(-c), x: Rn(e - c), w, f: 1 }), bad: [Rn(e + c), `Both temperatures are below 0. From ${Z(-c)} to ${Z(-e)} it is less.`] });
});
const iwB: Gen = retry((r, l) => {
  const k = int(r, 0, 2), p = int(r, 6, 19), x = int(r, 7, 25), n = who(r), y = p * x, sub: RC = [Rn(y - p), `Divide ${cm(y)} by ${p}, do not subtract.`];
  if (k === 0) { const w = pick(r, ["<", "≤"] as Rel[]); return stI(r, l, { t: `A ticket costs $${p}. ${n} wants to spend ${pwI(r, w)} $${y}.`, ask: "Which numbers of tickets, t, are possible?", e: line({ v: "t", p: Rn(p), q: O, x: Rn(x), w }), bad: sub }); }
  if (k === 1) { const w = pick(r, [">", "≥"] as Rel[]); return stI(r, l, { t: `${n} earns $${p} per hour and wants to earn ${pwI(r, w)} $${y}.`, ask: "Which numbers of hours, h, are enough?", e: line({ v: "h", p: Rn(p), q: O, x: Rn(x), w }), bad: sub }); }
  const w = pick(r, [">", "≥"] as Rel[]); return stI(r, l, { t: `A machine folds ${p} cards per minute. A shop needs ${pwI(r, w)} ${y} cards.`, ask: "Which numbers of minutes, m, are enough?", e: line({ v: "m", p: Rn(p), q: O, x: Rn(x), w }), bad: sub });
});
/** whole things: round up or down */
const iwC: Gen = retry((r, l) => {
  const u0 = half(r), n = who(r), p = u0 ? int(r, 23, 58) : int(r, 7, 24), y = u0 ? int(r, 150, 690) : int(r, 100, 390), e = y / p, a = u0 ? Math.ceil(e) : Math.floor(e); if (y % p === 0) return undefined;
  const t = u0 ? pick(r, [`${y} fans go to a game by bus. One bus holds ${p} people. How many buses are needed at least?`, `A shelf holds ${p} books. A library has ${y} new books. At least how many shelves does it need?`]) : pick(r, [`A ticket costs $${p}, and a class can spend at most $${y}. What is the greatest number of tickets?`, `${n} has $${y} for books that cost $${p} each. How many of them can ${n} buy at most?`]);
  return sq(r, l, t, Rn(a), [[Rn(u0 ? a - 1 : a + 1), u0 ? `${a - 1} are not enough: ${nb(`${a - 1} ${X} ${p}`)} = ${cm((a - 1) * p)}.` : `${a + 1} cost too much: ${nb(`${a + 1} ${X} ${p}`)} = ${cm((a + 1) * p)}.`], [Rn(u0 ? a + 1 : a - 1), u0 ? `${a} are enough: ${nb(`${a} ${X} ${p}`)} = ${cm(a * p)}.` : `One more is possible: ${nb(`${a} ${X} ${p}`)} = ${cm(a * p)}.`], [Rn((u0 ? Math.ceil : Math.floor)(y / (10 * Math.max(1, Math.round(p / 10))))), `Divide by ${p} itself, not by a rounded number.`], [Rn(y - p), `Divide ${y} by ${p}, do not subtract.`]], `${nb(`${p}n ${u0 ? "≥" : "≤"} ${y}`)}, and ${y} ${D} ${p} is between ${Math.floor(e)} and ${Math.ceil(e)}. ${u0 ? "Round up, so that all have a place" : "Round down, because more would cost too much"}.`, "i", { pos: true });
});
const iwD: Gen = retry((r, l) => {
  const p = int(r, 3, 9), b = int(r, 12, 45), x = p * b, k = int(r, 0, 1), n = who(r), bad: RC = [Rn(b + p), `The whole amount is ${p} times one share, so multiply.`];
  if (k === 0) { const w = pick(r, [">", "≥"] as Rel[]); return stI(r, l, { t: `${p} friends sell cakes and share the money equally. Each wants ${pwI(r, w)} $${b}.`, ask: "Which amounts s in dollars must they get in all?", e: quo({ v: "s", p: Rn(p), q: O, x: Rn(x), w }), bad }); }
  const w = pick(r, ["<", "≤"] as Rel[]); return stI(r, l, { t: `${n} puts c cards into ${p} equal piles. Each pile must have ${w === "<" ? "fewer than" : "at most"} ${b} cards.`, ask: "Which numbers of cards, c, are possible?", e: quo({ v: "c", p: Rn(p), q: O, x: Rn(x), w }), bad });
});
const iwE: Gen = retry((r, l) => {
  const p = int(r, 2, 9), x = int(r, 3, 12), y = -p * x, k = int(r, 0, 2), n = who(r), bad: RC = [Rn(p * x - p), `Divide ${Z(y)} by ${Z(-p)}, do not subtract.`]; if (p * x - p === x) return undefined;
  if (k === 0) { const w = pick(r, ["<", "≤"] as Rel[]); return stI(r, l, { t: `At noon it is 0 degrees. Then the temperature falls ${p} degrees every hour.`, ask: `After which numbers of hours, h, is it ${w === "<" ? `below ${Z(y)} degrees` : `${Z(y)} degrees or colder`}?`, e: line({ v: "h", p: Rn(-p), q: O, x: Rn(x), w }), bad }); }
  const w = pick(r, [">", "≥"] as Rel[]); return k === 1 ? stI(r, l, { t: `${n} starts with 0 points and loses ${p} points for each mistake. The score must stay ${w === ">" ? `above ${Z(y)}` : `at ${Z(y)} or more`}.`, ask: "Which numbers of mistakes, m, are allowed?", e: line({ v: "m", p: Rn(-p), q: O, x: Rn(x), w }), bad })
    : stI(r, l, { t: `An account at $0 pays $${p} every day. Its balance must be ${w === ">" ? `more than ${M}$${-y}` : `${M}$${-y} or more`}.`, ask: "For which numbers of days, d, is this true?", e: line({ v: "d", p: Rn(-p), q: O, x: Rn(x), w }), bad });
});
const iwF: Gen = retry((r, l) => {
  const k = int(r, 0, 1), n = who(r), p = k ? int(r, 11, 49) / 10 : (5 * int(r, 3, 19)) / 100, y = k ? 5 * int(r, 6, 18) : int(r, 4, 20), e = y / p, a = Math.floor(e + 1e-9), f = (v: number) => sg(nrm([Math.round(v * 100), 100]), "d"), un = (v: number) => (k ? `${f(v)}%` : sg(nrm([Math.round(v * 100), 100]), "m")); if (Math.abs(e - Math.round(e)) < 1e-6 || Number.isInteger(p) || a > 120) return undefined;
  const t = k ? `One video uses ${f(p)}% of a battery. At most ${y}% may be used. How many videos are possible?` : `One copy costs ${un(p)}. ${n} has $${y}. What is the greatest number of copies?`;
  return sq(r, l, t, Rn(a), [[Rn(a + 1), `${a + 1} are too many: ${nb(`${a + 1} ${X} ${f(p)}`)} = ${f((a + 1) * p)}.`], [Rn(a - 1), `One more is possible: ${nb(`${a} ${X} ${f(p)}`)} = ${f(a * p)}.`], [Rn(Math.floor(y * p)), `Divide ${y} by ${f(p)}, do not multiply.`], [Rn(10 * a), "The decimal point is one place too far to the right."]], `${nb(`${f(p)}n ≤ ${y}`)}, and ${nb(`${a} ${X} ${f(p)}`)} = ${f(a * p)}, but ${nb(`${a + 1} ${X} ${f(p)}`)} = ${f((a + 1) * p)}.`, "i", { pos: true });
});
// ======================= 5.5.4 all one-step inequalities =======================
const ioE: Gen = retry((r, l) => {
  const v = vv(r), n = zn(r, 4, 12), b = zn(r, 2, 9), x = n * b, w = rel(r), q = n < 0 ? TURN[w] : w, d = half(r), y = d ? b : x * n, S0 = d ? `${v} ${D} ${G} ${w} ${Z(b)}` : `${G}${v} ${w} ${Z(n * b)}`, X0 = d ? x : b; if (n === b || Math.abs(y) > 999) return undefined;
  return sq(r, l, form(r, `The solutions of ${nb(S0)} are ${it(v, q, Z(X0))}. Which number is missing?`, `${nb(S0)} has the solutions ${it(v, q, Z(X0))}. Find the missing number.`), Rn(n), [[Rn(-n), n < 0 ? "The sign turned around, so the number is negative." : "The sign did not turn around, so the number is positive."], [Rn(d ? x - b : n * b - b), "Look for a factor, not for a difference."], [Rn(b), "That number is in the inequality already."], [Rn(d ? x * b : n * b * b), `Divide ${Z(x)} by ${Z(b)}, do not multiply.`]].filter(([z]) => (z as R)[0]) as RC[], `${nb(`${Z(x)} ${D} ${P(b)}`)} = ${Z(n)}. The sign ${n < 0 ? "turned around, and that fits a negative number" : "stayed, and that fits a positive number"}.`);
});
// ======================= 5.5.5 graphs of one-step inequalities =======================
const goF: Gen = retry((r, l) => {
  const v = vv(r), s = pick(r, [mul(true, -1), dvd(true, -1)])(r); if (!okI(s)) return undefined; const x = s.x, q = zi(r, 2, 15), T = (w: W, z: number) => nb(out(po([[1, v], [q, ""]]), w, plus(Rn(z), q), "i", false)), t = nb(s.t.replace(/[a-z]/, v)), L = [T(s.q, x[0]), T(TURN[s.q], x[0]), T(s.q, -x[0]), T(TURN[s.q], -x[0])]; if (L.some((z) => !solve(z)) || plus(x, q)[0] === 0 || minus(q, x)[0] === 0) return undefined;
  return tq(l, form(r, `Which inequality has the same graph as ${t}?`, `The graph of ${t} is also the graph of another inequality. Which one?`), L[0], shuffled(r, L.slice(1)).map((o): TCand => { const z = solve(o)!; return [o, `Its solutions are ${it(v, z.q, sg(z.n))}. Compare both.`]; }), `${s.why.replace(new RegExp(`(?<![a-z])${s.v}(?![a-z])`, "g"), v)} ${L[0]} has the same solutions.`);
});
// ======================= 5.6.1 two steps =======================
const i2S: Gen = retry((r, l) => {
  const n = who(r), k = int(r, 0, 2), p = int(r, 6, 19), q = int(r, 15, 60), y = k === 1 ? int(r, 4, 12) * 5 : int(r, 120, 390), e = k === 1 ? 0 : (y - q) / p; if (k !== 1 && Number.isInteger(e)) return undefined;
  if (k === 1) { const b = 5 * int(r, 20, 60), c = int(r, 7, 18), z = (b - y) / c, a = Math.floor(z); if (Number.isInteger(z) || a < 2) return undefined; return sq(r, l, `${n} has $${b} and spends $${c} each day. At least $${y} must be left. For how many days is that possible at most?`, Rn(a), [[Rn(a + 1), `After ${a + 1} days too little is left: ${nb(`${b} ${M} ${c * (a + 1)}`)} = ${b - c * (a + 1)}.`], [Rn(a - 1), `One more day is possible: ${nb(`${b} ${M} ${c * a}`)} = ${b - c * a}.`], [Rn(Math.floor(b / c)), `The $${y} must be left over.`], [Rn(Math.floor((b + y) / c)), `Subtract the ${y} from ${b}, do not add it.`]], `${nb(`${b} ${M} ${c}d ≥ ${y}`)}, so ${nb(`${M}${c}d ≥ ${Z(y - b)}`)}. Divide by ${Z(-c)} and turn the sign around: d is at most ${a}.`, "i", { pos: true }); }
  const u0 = k === 0, a = u0 ? Math.ceil(e) : Math.floor(e);
  return sq(r, l, u0 ? `${n} has $${q} and saves $${p} every week. After how many weeks does ${n} have at least $${y} for the first time?` : `A bowling hall costs $${q} and $${p} per player. A group can pay at most $${y}. How many players are possible at most?`, Rn(a), [[Rn(u0 ? a - 1 : a + 1), u0 ? `After ${a - 1} weeks it is only $${q + p * (a - 1)}.` : `For ${a + 1} players it is $${q + p * (a + 1)}, and that is too much.`], [Rn(u0 ? a + 1 : a - 1), u0 ? `After ${a} weeks it is $${q + p * a} already.` : `For ${a} players it is $${q + p * a}, and that is still possible.`], [Rn(u0 ? Math.ceil(y / p) : Math.floor(y / p)), `The $${q} at the start must be counted, too.`], [Rn(u0 ? Math.ceil((y + q) / p) : Math.floor((y + q) / p)), `Subtract the ${q} from ${y}, do not add it.`]], `${nb(`${p}n + ${q} ${u0 ? "≥" : "≤"} ${y}`)}, so ${nb(`${p}n ${u0 ? "≥" : "≤"} ${y - q}`)}. ${y - q} ${D} ${p} is between ${Math.floor(e)} and ${Math.ceil(e)}, so it is ${a}.`, "i", { pos: true });
});
// ======================= 5.7.1 more steps =======================
const i3E: Gen = retry((r, l) => {
  const v = vv(r), p = -int(r, 2, 6), q = zn(r, 2, 9), x = zn(r, 2, 9), s = zn(r, 2, 12), w = rel(r), c = int(r, 0, 3), n = who(r), y = p * (x + q) + s, b = c === 0 ? p * -q : p * q, k = b + s, m = y - k; if (!y || !k || m % p || !m) return undefined;
  const W1 = w, W2 = c === 1 ? TURN[w] : w, W3 = c === 2 ? W2 : TURN[W2], S = ["Step 1", "Step 2", "Step 3", "No step is wrong"], T = [`Step 1 is right: ${nb(`${Z(p)} ${X} ${P(q)} ${s < 0 ? M : "+"} ${Math.abs(s)}`)} = ${Z(p * q + s)}.`, "Step 2 is right: adding or subtracting does not turn the sign around.", `Step 3 is right: you divide by ${Z(p)}, so the sign turns around.`, "Look again: one of the steps has a mistake."], e = `${prod(p, [[1, v], [q, ""]])} ${s < 0 ? M : "+"} ${Math.abs(s)} ${w} ${Z(y)}`;
  return tq(l, `${n} solves ${nb(e)}. Step${NB}1: ${nb(`${po([[p, v], [k, ""]])} ${W1} ${Z(y)}`)}. Step${NB}2: ${nb(`${po([[p, v]])} ${W2} ${Z(m)}`)}. Step${NB}3: ${it(v, W3, Z(m / p))}. ${form(r, "In which step is the first mistake?", "Where is the first mistake?")}`, S[c], [0, 1, 2, 3].filter((j) => j !== c).map((j): TCand => [S[j], T[j]]), [`${nb(`${Z(p)} ${X} ${P(q)}`)} is ${Z(p * q)}, not ${Z(-p * q)}.`, "Only a number is added or subtracted, so the sign must not turn around.", `Dividing by ${Z(p)} turns the sign around.`, `Expand, clear the number, divide by ${Z(p)} and turn the sign around: all is right.`][c]);
});
const i3F: Gen = retry((r, l) => {
  const n = who(r), k = half(r), a = int(r, 5, 12), b = int(r, 3, 8), q = int(r, 25, 90), y = int(r, 160, 390), g = a + b, e = (y - q) / g, f = k ? Math.floor(e) : Math.ceil(e); if (Number.isInteger(e) || a === b) return undefined;
  return sq(r, l, k ? `A party room costs $${q}. Every guest gets food for $${a} and a drink for $${b}. ${n} can pay at most $${y}. How many guests are possible at most?` : `${n} has $${q}. Every week ${n} earns $${a} with a newspaper and $${b} with a dog. After how many weeks is it at least $${y} for the first time?`, Rn(f), [[Rn(k ? f + 1 : f - 1), `Check: ${nb(`${q} + ${g} ${X} ${k ? f + 1 : f - 1}`)} = ${q + g * (k ? f + 1 : f - 1)}, and that is too ${k ? "much" : "little"}.`], [Rn(k ? f - 1 : f + 1), `Check: ${nb(`${q} + ${g} ${X} ${f}`)} = ${q + g * f}, and that fits.`], [Rn(k ? Math.floor((y - q) / a) : Math.ceil((y - q) / a)), `The $${b} ${k ? "for the drink" : "for the dog"} must be counted, too.`], [Rn(k ? Math.floor(y / g) : Math.ceil(y / g)), `The $${q} at the start must be counted, too.`]], `${nb(`${a}n + ${b}n + ${q} ${k ? "≤" : "≥"} ${y}`)}, so ${nb(`${g}n ${k ? "≤" : "≥"} ${y - q}`)}. ${y - q} ${D} ${g} is between ${Math.floor(e)} and ${Math.ceil(e)}, so it is ${f}.`, "i", { pos: true });
});
const mlD: Mk = (r) => { const s = mult({ v: vv(r), p: pick(r, [[1, 2], [-1, 2], [3, 2], [-3, 2], [-5, 2], [1, 5], [-2, 5]] as R[]), q: Rn(2 * zn(r, 1, 7)), x: zi(r, 2, 12), s: half(r) ? df(r, 1, 9) : zi(r, 2, 12), w: rel(r), k: "d" }); return s; };

// ======================= quizzes, introductions, chapters =======================
const QZ = {
  cw: Q6(cw(["px"]), cw(["qm"]), cw(["dv", "dm"]), cw(["pp", "pm"]), cwE, cwF), ww: Q6(wA("+"), wA("-"), wA("d"), wA("s"), wA("m", true), wF),
  st: Q6(stA, stB, stC, stD, stE, stF), sf: Q6(sfA, sfB, sfC, sfE, sfD, sfF), at: Q6(tiA, tQ(1, false), tiC, tQ(-1, false), alt(tiD, tiF), tQ(0, true)),
  sp: Q6(spA, spB, spC, spD, spE, spF), cs: Q6(csA, csB, csD, csC, csE, csF), wp: Q6(wq(["px"]), wq(["qm"]), wq(["pp", "pm"]), wq(["dv", "dm"]), wpE, alt(wpF1, wpF2)), pf: Q6(pfA, pfB, pfE, pfD, pfC, pfF),
  ia: Q6(iQ(add(false, 1)), iQ(add(false, -1)), iQ(add(false, 0, f2)), iQ(addD), iaE, iaF), ga: Q6(gQ(add(true, 1)), gQ(add(true, -1)), pQ(add(true)), gQ(add(true, 0, f2)), gQ(addF), eQ(add(true, 0, f02))),
  so: Q6(nQ(add(false, 0, f02)), nQ(mul(false, 1)), nQ(two(false, 1), true), nQ(two(false, -1)), alt(soD, soE), soF), gl: Q6(glA, glD, glB, glC, glE, glF),
  im: Q6(iQ(mul(false, 1)), iQ(mul(false, -1)), iQ(dvd(false)), iQ(mulD), iQ(mulR), imF), gm: Q6(gQ(mul(true, 1)), gQ(mul(true, -1)), pQ(mul(true, -1)), gQ(dvd(true, 0, f02)), eQ(alt2(mul(true, -1), dvd(true, -1))), gQ(mulF)),
  iw: Q6(iwB, iwD, iwA, iwC, iwE, iwF), io: Q6(iQ(add(false)), iQ(mul(false, -1, f02)), iQ(dvd(false, -1, f02)), wQ([mul(false, -1), dvd(false, -1), add(false)]), iQ(alt2(addD, mulD, mulR)), alt(ioE, intQ(mulF))),
  go: Q6(gQ(add(true, 0, f02)), gQ(mul(true, 0, f02)), pQ(alt2(mul(true), dvd(true), add(true, 0, f2))), eQ(alt2(add(true), mul(true), dvd(true))), gapQ(false, true), goF),
  i2: Q6(iQ(two(false, 1)), iQ(two(false, -1, f02)), iQ(quoI(false)), iQ(alt2(twoD, twoR)), iQ(parI(false, -1)), alt(intQ(twoF), i2S)), g2: Q6(gQ(two(true, 1)), gQ(two(true, -1)), pQ(two(true, 0, f02)), eQ(alt2(two(true, -1), quoI(true))), gQ(alt2(twoF, parI(true, -1))), gapQ(true, true)),
  i3: Q6(iQ(lkI(false)), iQ(mlI(false, false)), iQ(mlI(false, true)), alt(iQ(mlD), wQ([lkI(false)])), i3E, i3F), g3: Q6(gQ(lkI(true)), gQ(mlI(true, false, 1)), pQ(lkI(true, f02)), gQ(mlI(true, false, -1)), eQ(alt2(mlI(true, true), lkI(true))), alt(gQ(mlF), intQ(mlF))),
};
function alt2(...m: Mk[]): Mk { return (r) => pick(r, m)(r); }
const IM: Record<keyof typeof QZ, IntroPart[]> = {
  cw: I("Find the two steps", "Look for the unknown number first and give it a letter. Then ask what happens to it. An amount that repeats, such as “per visit” or “each”, is multiplied by the letter. An amount that counts only once is added or subtracted. If something is shared equally, divide. If each of several people or things has the same two parts, write the parts in parentheses and multiply them all. If a number goes down, start with the first number and subtract. The result stands on the other side.", "A car costs $70 per day and $95 once for insurance. Kai pays $655: **70d + 95 = 655**."),
  ww: I("From words to signs", "Read the sentence in parts. “Is” stands for the equals sign. “Times” and “product” mean multiply, “quotient” means divide. “More than” and “less than” change the order: 60 less than a number means the number minus 60. But “the difference of 60 and a number” keeps the order: 60 minus the number. If a sum or a difference is multiplied, it stands in parentheses. A sum is the result of adding, a difference the result of subtracting.", `“60 less than 40 times n is 180” is **40n ${M} 60 = 180**.`),
  st: I("Undo it step by step", "In a two-step equation the letter is multiplied or divided, and then a number is added or subtracted. Undo it in the opposite order. First clear the number that stands alone: subtract it if it is added, add it if it is subtracted. Then clear the number at the letter: divide if it is multiplied, multiply if it is divided. Do every step on both sides. If there are two terms with the letter, put them together first. At the end, put your solution in and check.", `${M}20x + 75 = 275: subtract 75, so ${M}20x = 200. Divide by ${M}20: **x = ${M}10**.`),
  sf: I("Fractions follow the rules", "The steps are the same with fractions: first clear the number that is added or subtracted, then the number at the letter. To undo a multiplication by a fraction, multiply by its reciprocal, and keep the sign. You can also clear all fractions at the start: multiply every part on both sides by a common denominator. Do not forget the parts without the letter. In stories, a fraction of the whole is that fraction times the unknown number.", "2/9 x + 40 = 60: subtract 40, so 2/9 x = 20. Multiply by 9/2: **x = 90**."),
  at: I("Two rows that are equal", "The tiles on the left and on the right have the same value. A blue tile is x, a yellow tile is 1. Red tiles are the opposites: −x and −1. You may do the same on both sides, and they stay equal. A 1 and a −1 make 0, so add opposite tiles to clear the small tiles on the left. Then share the right side equally among the tiles with x. If the tiles with x are red, find −x first and then change the sign. Equal groups on the left can be written with parentheses.", `2 tiles with x and 20 with ${M}1 equal 40 with 1: 2x = 60, so **x = 30**.`),
  sp: I("Open the parentheses last", "If a factor stands in front of parentheses, undo the factor first: divide both sides by it. Then the parentheses are alone, and you clear the number inside. If the parentheses are divided by a number, multiply both sides by it first. You can also expand: multiply both terms by the factor, and solve the equation with two steps. Both ways give the same solution. Watch the sign if the factor is negative, and check your solution in the first equation.", `${M}20(x ${M} 35) = 400: divide by ${M}20, so x ${M} 35 = ${M}20. Add 35: **x = 15**.`),
  cs: I("Every line follows", "A solution is a chain of equations that all have the same solution. From one line to the next, the same thing is done to both sides. To fill a gap, look at the line before it and the line after it, and ask what was done. If parentheses are expanded, every term gets the factor. If you know the solution, you can put it into any line and check it. A mistake in one line goes on in all the lines after it, so look for the first line that does not fit.", "50x + 80 = 430; 50x = ___; x = 7. Subtract 80 from both sides: the gap is **350**."),
  wp: I("Write it, solve it, check it", "Give the unknown number a letter and write the story as an equation. Amounts that repeat are multiplied, amounts that count once are added or subtracted. If each of several people has the same two parts, use parentheses. Solve the equation in two steps. Then read the question again: it may ask for another number, such as the length and not the width. Put your answer into the story and check whether everything fits.", "Mia pays $45 once and $30 per lesson, $345 in all: 30n + 45 = 345, so 30n = 300 and **n = 10**."),
  pf: I("The reciprocal opens it", "To undo a fraction in front of parentheses, multiply both sides by its reciprocal: turn the fraction around and keep its sign. A fraction times its reciprocal is 1, so the parentheses stand alone. Then clear the number inside. If that number is a fraction, find a common denominator. If the factor is an integer, the right side can become a fraction when you divide. In stories, the parentheses hold the whole after a change, and the fraction is taken from it.", "2/7(x + 50) = 40: multiply by 7/2, so x + 50 = 140. Subtract 50: **x = 90**."),
  ia: I("The sign stays", "An inequality is solved like an equation: add or subtract the same number on both sides, until the letter is alone. Adding and subtracting never turn the sign around. It also stays if a number becomes negative. If the letter stands on the right, read the inequality from the letter: then the open side of the sign still shows the greater number. Subtracting a negative number is adding its opposite. The solutions are all the numbers that fit, not only integers.", `x + 95 < 20: subtract 95 from both sides, so **x < ${M}75**.`),
  ga: I("Solve first, then draw", "First get the letter alone by adding or subtracting on both sides. Then draw the solutions on a number line. The circle stands at the number. It is open for < and >, because the number itself is not a solution. It is closed for ≤ and ≥, because the number belongs to it. The arrow goes to the right for greater numbers and to the left for lesser ones. If the letter stands on the right side, turn the whole inequality before you draw.", `x ${M} 40 ≥ ${M}10: add 40, so **x ≥ 30**. Closed circle at 30, arrow to the right.`),
  so: I("Put it in and test", "A solution is a number that makes the inequality true. To test a number, put it in place of the letter and work out that side. Put negative numbers in parentheses. Then compare the two sides. With ≤ and ≥, equal sides are fine; with < and >, they are not. If a number must fit two inequalities, test both. You can also solve the inequality first and then compare each number with the result.", `Is ${M}20 a solution of ${M}5x > 90? You get 100, and 100 is greater than 90: **yes**.`),
  gl: I("Read the circle and the arrow", "The graph shows all the solutions at once. An open circle leaves the number out, a closed circle takes it in. The arrow never ends. “At least” and “not less than” take the number in and go to the right. “At most” and “not greater than” take it in and go to the left. “More than” and “below” leave it out. An integer next to the circle is the first one on the graph, if the circle stands between two integers. If you add the same to every number, the whole graph moves.", `“n is not less than ${M}30” means **n ≥ ${M}30**: closed circle, arrow to the right.`),
  im: I("When the sign turns", "To undo a multiplication, divide both sides by the number at the letter. To undo a division, multiply. If that number is positive, the sign stays. If it is negative, the sign turns around: < becomes >, and ≤ becomes ≥. The reason: 2 is less than 3, but −2 is greater than −3. It only matters what you multiply or divide by. A negative number on the other side does not turn the sign. Test one of your solutions at the end.", `${M}20x < 7,000: divide by ${M}20 and turn the sign around, so **x > ${M}350**.`),
  gm: I("Turn the sign, then draw", "Get the letter alone by multiplying or dividing both sides. If you multiply or divide by a negative number, turn the sign around. Only then draw the graph, from the last line and not from the first one. An open circle leaves the number out, a closed one takes it in. The arrow goes to the right for greater numbers and to the left for lesser ones. Test a number under the arrow in the first inequality: it must make it true.", `${M}5x ≤ 100: divide by ${M}5, so **x ≥ ${M}20**. Closed circle at ${M}20, arrow to the right.`),
  iw: I("At least, at most", "Name the unknown number and write what the story says. “At least” means greater than or equal to, “at most” means less than or equal to. “More than”, “below” and “fewer than” leave the number out. Then solve the inequality. If something falls or gets lost, the factor is negative, and the sign turns around when you divide by it. For things that you can only count, such as buses or tickets, think about the story: do you round up or down?", "One box holds 200 pens. For 900 pens, 200b ≥ 900, so b ≥ 4.5: **5 boxes**."),
  io: I("One step, four kinds", "Look at what happens to the letter and undo it on both sides: subtract what is added, add what is subtracted, divide by a factor, multiply by a divisor. For a fraction as a factor, multiply by the reciprocal. Only multiplying or dividing by a negative number turns the sign around. If you look for a missing factor, the sign tells you something: if it turned around, the factor is negative. Test one solution in the first inequality.", `x ${D} (${M}20) ≥ 30: multiply by ${M}20 and turn the sign around, so **x ≤ ${M}600**.`),
  go: I("Same graph, same solutions", "To graph an inequality, solve it first. Two different inequalities can have the same graph, because they have the same solutions. To find out which inequality belongs to a graph, solve each one and compare: the number at the circle, open or closed, and the side of the arrow. At the circle both sides of the inequality are equal. So you can put that number in and find a missing number. Remember the sign that turns around with negative factors.", `x + 25 > 5 and ${M}5x < 100 both have the solutions **x > ${M}20**.`),
  i2: I("Two steps and one rule", "Solve it like a two-step equation. First clear the number that stands alone, by adding or subtracting. The sign stays. Then divide or multiply to get the letter alone. If that number is negative, turn the sign around. With parentheses, you can undo the factor first. If you look for the greatest or the least integer, see whether the number itself fits, and go to the next integer if it does not. In stories, test your answer and the next number.", `${M}5x + 40 ≤ 790: subtract 40, so ${M}5x ≤ 750. Divide by ${M}5: **x ≥ ${M}150**.`),
  g2: I("From two steps to a graph", "Solve the inequality first: clear the number that stands alone, and then the number at the letter. If you multiply or divide by a negative number, turn the sign around. Draw the graph from the last line. An open circle leaves the number out, a closed one takes it in. The arrow shows the side of the solutions. At the circle both sides are equal, so you can use this number to check your work, or to find a number that is missing.", `${M}20x ${M} 50 > 350: ${M}20x > 400, so **x < ${M}20**. Open circle at ${M}20, arrow to the left.`),
  i3: I("Tidy up, then solve", "Make the side with the letter as short as possible. Expand the parentheses: the factor multiplies every term inside. Put like terms together. Then it is an inequality with two steps: clear the number that stands alone, and divide by the number at the letter. Turn the sign around only if you divide or multiply by a negative number, not when you subtract. If you check steps, look for the first one that does not follow from the line before.", `10x ${M} 40 ${M} 30x < 360: ${M}20x ${M} 40 < 360, so ${M}20x < 400 and **x > ${M}20**.`),
  g3: I("Many steps, one graph", "A long inequality can have a simple graph. Expand the parentheses and put like terms together, until there is one term with the letter and one number. Clear the number, then divide by the factor of the letter. If the factor is negative, turn the sign around. The last line tells you the graph: where the circle stands, whether it is open or closed, and the side of the arrow. Test a number under the arrow in the first line.", `${M}5(x + 10) + 30 ≥ 80: ${M}5x ${M} 20 ≥ 80, so ${M}5x ≥ 100 and **x ≤ ${M}20**.`),
};
const { CH } = makers(QZ, IM);
export const CHAPTERS: GkChapter[] = [
  CH("5.1.1", "cw"), CH("5.1.2", "ww"),
  CH("5.2.1", "st"), CH("5.2.2", "sf"), CH("5.2.3", "at"),
  CH("5.3.1", "sp"), CH("5.3.2", "cs"), CH("5.3.3", "wp"), CH("5.3.4", "pf"),
  CH("5.4.1", "ia"), CH("5.4.2", "ga"), CH("5.4.3", "so"), CH("5.4.4", "gl"),
  CH("5.5.1", "im"), CH("5.5.2", "gm"), CH("5.5.3", "iw"), CH("5.5.4", "io"), CH("5.5.5", "go"),
  CH("5.6.1", "i2"), CH("5.6.2", "g2"), CH("5.7.1", "i3"), CH("5.7.2", "g3"),
];
// for Algebra 1: signs and graphs of inequalities
export { EDGE, holds, isOpen, it, offs, rayP, rayT, type Rel, rel, SAY, TURN, up, up1, low };
