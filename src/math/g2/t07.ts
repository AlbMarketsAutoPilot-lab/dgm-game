// Math mode M9, Grade 2 Topic 7 (split from src/math/g2.ts, audit T2: one file per Topic).
// ==== Topic 7: More Solving Problems Involving Addition and Subtraction. Grade 1 Topic 5 already solves one-step stories
// to 20 (start and change unknown, compare), makes true equations to 20 ("4 + 9 = 6 + ___") and picks the signs of
// "8 ___ 5 ___ 13"; Grade 2 Topics 1 to 6 solve one- and two-step stories with Topic 1's sentences, balance equations to
// 20 and write two-digit sentences with a blank on one side. Topic 7 goes further (Common Core 2.OA.A.1, 2.NBT.B.5,
// 2.NBT.B.9): Grade 2's own stories for every situation (add to, take from, put together, take apart, compare) with the
// unknown in every place, models (bar diagrams, compare bars) chosen and read, two-step stories with the start or the
// change unknown and the hidden first step, equations balanced with two-digit numbers on both sides (by working out a side,
// or by seeing how the numbers change), the mistakes children make with = named, the signs that make a sentence true, and
// number sentences that tell a story (an addition and a subtraction both can), checked and argued about ====
import type { CountPic } from "../../render/art-count";
import { cap, ex, type GkChapter, int, NAMES, type Opt, pick, pickOne, type Rnd, shuffled, six } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import { numQ, textQ } from "../g1";
import { both } from "../both";
import { C, checked, dO, eqQ, ev, fillIn, holds, M, offW, sides, solve, total, trueQ, two } from "./shared";
import { numsIn3 } from "./t03";
import { listW, many2, solveN } from "./t04";
import { subP } from "./t05";

type Kind7 = "cart" | "shells" | "birds" | "train" | "album" | "ducks" | "choir" | "cars" | "pts" | "ptsFewer" | "ptsMore" | "ptsLess" | "kiteLow" | "kiteHigh" | "kiteDiff"
  | "bus" | "garden" | "shelf" | "fish" | "teams" | "teamsAll" | "cookies" | "book";
interface Story7 { q: string; eq: string; pic?: CountPic; how: string; first?: number }
/** A Topic 7 story (Grade 2's own sentences); x, y, z as each kind says; `first`: the answer of the hidden first step. */
function story7(rnd: Rnd, kind: Kind7, x: number, y: number, z = 0): Story7 {
  const [N, P] = shuffled(rnd, NAMES), b2 = (parts: number[], ask: number): CountPic => ({ kind: "bar", parts, ask });
  const cmp = (big: number, small: number, ask: "big" | "small" | "diff"): CountPic => ({ kind: "barCmp", big, small, ask, names: [N, P] });
  switch (kind) {
    case "cart": return { q: `A library cart holds ${x} books. A teacher puts ${y} more books on it. How many books are on the cart now?`, eq: `${x} + ${y} = ___`, pic: b2([x, y], -1), how: `Add the ${y} books put on: ` };
    case "shells": return { q: `${N} had ${x} shells in a box. After a day at the beach, the box holds ${x + y} shells. How many shells did ${N} find at the beach?`, eq: `${x} + ___ = ${x + y}`, pic: b2([x, y], 1), how: `Count up from ${x} to ${x + y}: ` };
    case "birds": return { q: `Some birds sat in a tree. Then ${y} more birds flew in. Now ${x + y} birds sit in the tree. How many birds sat in the tree at first?`, eq: `___ + ${y} = ${x + y}`, pic: b2([x, y], 0), how: `Take away the ${y} birds that flew in: ` };
    case "train": return { q: `${x} people ride on a train. At the station, ${y} people get off. How many people are still on the train?`, eq: `${x} ${M} ${y} = ___`, pic: b2([y, x - y], 1), how: `Take away the ${y} people who got off: ` };
    case "album": return { q: `${N} had ${x} stickers. ${N} put some of them in an album. ${x - y} stickers are not in the album. How many stickers did ${N} put in the album?`, eq: `${x} ${M} ___ = ${x - y}`, pic: b2([y, x - y], 0), how: `The stickers in the album and the others make ${x}: ` };
    case "ducks": return { q: `Some ducks swam on a pond. ${y} ducks flew away. Now ${x - y} ducks swim on the pond. How many ducks swam on the pond at first?`, eq: `___ ${M} ${y} = ${x - y}`, pic: b2([y, x - y], -1), how: `Put back the ${y} ducks that flew away: ` };
    case "choir": return { q: `A school choir has ${x} girls and ${y} boys. How many children sing in the choir?`, eq: `${x} + ${y} = ___`, pic: b2([x, y], -1), how: "Put the girls and the boys together: " };
    case "cars": return { q: `There are ${x + y} cars in a parking lot. ${x} of them are red. The rest are white. How many cars are white?`, eq: `${x} + ___ = ${x + y}`, pic: b2([x, y], 1), how: "The red and the white cars make all the cars: " };
    case "pts": return { q: `${N} scores ${x} points in a game. ${P} scores ${y} points. How many more points does ${N} score than ${P}?`, eq: `${x} ${M} ${y} = ___`, pic: cmp(x, y, "diff"), how: "Compare: take the smaller score from the bigger one: " };
    case "ptsFewer": return { q: `${N} scores ${x} points in a game. ${P} scores ${y} points. How many fewer points does ${P} score than ${N}?`, eq: `${x} ${M} ${y} = ___`, pic: cmp(x, y, "diff"), how: "Compare: take the smaller score from the bigger one: " };
    case "ptsMore": return { q: `${P} scores ${x} points in a game. ${N} scores ${y} more points than ${P}. How many points does ${N} score?`, eq: `${x} + ${y} = ___`, pic: cmp(x + y, x, "big"), how: `${N} scores ${y} more, so add: ` };
    case "ptsLess": return { q: `${N} scores ${x} points in a game. ${P} scores ${y} fewer points than ${N}. How many points does ${P} score?`, eq: `${x} ${M} ${y} = ___`, pic: cmp(x, x - y, "small"), how: `${P} scores ${y} fewer, so take away: ` };
    case "kiteLow": return { q: `${P}'s kite flies ${x} feet high. That is ${y} feet lower than ${N}'s kite. How high does ${N}'s kite fly?`, eq: `${x} + ${y} = ___`, pic: cmp(x + y, x, "big"), how: `${N}'s kite is the higher one, ${y} feet higher, so add: ` };
    case "kiteHigh": return { q: `${N}'s kite flies ${x} feet high. That is ${y} feet higher than ${P}'s kite. How high does ${P}'s kite fly?`, eq: `${x} ${M} ${y} = ___`, pic: cmp(x, x - y, "small"), how: `${P}'s kite is the lower one, ${y} feet lower, so take away: ` };
    case "kiteDiff": return { q: `${N}'s kite flies ${x} feet high. ${P}'s kite flies ${y} feet high. How much higher does ${N}'s kite fly than ${P}'s kite?`, eq: `${x} ${M} ${y} = ___`, pic: cmp(x, y, "diff"), how: "Compare: take the lower from the higher: " };
    case "bus": return { q: `${x} people sit on a bus. At the first stop, ${y} people get on. At the next stop, ${z} people get off. How many people are on the bus now?`, eq: `${x} + ${y} ${M} ${z} = ___`, how: `Two steps: ${x} + ${y} = ${x + y} after the first stop, then take away the ${z} who get off: `, first: x + y };
    case "garden": return { q: `A garden has ${x} red flowers and ${y} yellow flowers. ${N} picks ${z} of them. How many flowers are still in the garden?`, eq: `${x} + ${y} ${M} ${z} = ___`, how: `Two steps: ${x} + ${y} = ${x + y} flowers, then take away the ${z} picked: `, first: x + y };
    case "shelf": return { q: `A shelf holds ${x} jars. ${N} takes ${y} jars off it, then puts ${z} new jars on it. How many jars are on the shelf now?`, eq: `${x} ${M} ${y} + ${z} = ___`, how: `Two steps: ${x} ${M} ${y} = ${x - y}, then add the ${z} new jars: `, first: x - y };
    case "fish": { const r = x + y - z; return { q: `Some fish swam in a pond. ${y} more fish swam in, then ${z} fish swam away. Now ${r} fish swim in the pond. How many fish swam in the pond at first?`, eq: `___ + ${y} ${M} ${z} = ${r}`, how: `Work backwards: put back the ${z} that swam away, ${r} + ${z} = ${r + z}, then take away the ${y} that swam in: `, first: r + z }; }
    case "teams": return { q: `The red team scores ${x} points. The blue team scores ${y} more points than the red team. The green team scores ${z} fewer points than the blue team. How many points does the green team score?`, eq: `${x} + ${y} ${M} ${z} = ___`, how: `Two steps: the blue team scores ${x} + ${y} = ${x + y}, and the green team ${z} fewer: `, first: x + y };
    case "teamsAll": return { q: `The red team scores ${x} points. The blue team scores ${y} fewer points than the red team. How many points do the two teams score in all?`, eq: `${x} ${M} ${y} + ${x} = ___`, how: `Two steps: the blue team scores ${x} ${M} ${y} = ${x - y}, then add the red team's ${x}: `, first: x - y };
    case "cookies": { const r = x - y + z; return { q: `A box has ${x} cookies. ${N} eats ${y} of them. Then ${P} puts in some more cookies. Now the box has ${r} cookies. How many cookies did ${P} put in?`, eq: `${x} ${M} ${y} + ___ = ${r}`, how: `Two steps: ${x} ${M} ${y} = ${x - y} were left, then count up from ${x - y} to ${r}: `, first: x - y }; }
    case "book": return { q: `A book has ${x} pages. ${N} reads ${y} pages on Monday and ${z} pages on Tuesday. How many pages are still to read?`, eq: `${x} ${M} ${y} ${M} ${z} = ___`, pic: b2([y, z, x - y - z], 2), how: `Two steps: ${x} ${M} ${y} = ${x - y}, then take away the ${z} pages of Tuesday: `, first: x - y };
  }
}
const why7 = (st: Story7) => cap(st.how.trim().replace(/:$/, "."));
const known7 = (st: Story7) => numsIn3(st.q);
/** A number sentence tells a story: true, with the story's answer, only the story's numbers, and all of them. */
const fit7 = (o: string, kn: number[], n: number) => { const l = numsIn3(o); return holds(o) && l.includes(n) && l.every((v) => v === n || kn.includes(v)) && kn.every((v) => l.includes(v)); };
/** An equation with one blank that has an answer and never goes below 0 on the way. */
const nonNeg = (e: string) => e.split(" = ").every((s) => { const w = s.split(" "); let r = Number(w[0]); for (let i = 1; i < w.length; i += 2) { r += (w[i] === "+" ? 1 : -1) * Number(w[i + 1]); if (r < 0) return false; } return true; });
function fair(e: string): boolean { const v = solveN(e); return v !== null && nonNeg(fillIn(e, v)); }

/** A Topic 7 story solved: the answer is a number (with its bar diagram when `withPic`). */
function solve7(rnd: Rnd, level: Level, kind: Kind7, x: number, y: number, z: number, withPic: boolean, hi = 100): Question {
  const st = story7(rnd, kind, x, y, z), n = solve(st.eq), [p, q] = known7(st), w = why7(st), chk = (v: number) => `${offW(v, n)}. Check it in the equation: ${sides(fillIn(st.eq, v))}`, c: [number, string][] = [];
  if (st.first !== undefined) {
    c.push([st.first, `${st.first} is only the first step; there is one more step to do. ${w}`]);
    switch (kind) {
      case "bus": case "garden": case "teams": c.push([x + y + z, `The ${z} must be taken away, not added. ${w}`], [x - z, `That leaves out the ${y}. ${w}`]); break;
      case "shelf": c.push([x - y - z, `The ${z} new jars are put on the shelf: add them. ${w}`], [x + z, `That leaves out the ${y} jars taken off. ${w}`]); break;
      case "book": c.push([x - y + z, `Tuesday's ${z} pages are read too: take them away. ${w}`], [x - z, `That leaves out Monday's ${y} pages. ${w}`]); break;
      case "fish": { const r = x + y - z; c.push([r + y - z, `That does the story's steps again; work backwards instead. ${w}`], [r + y + z, `The ${y} fish swam in, so there were fewer at first: take them away. ${w}`], [r, `${r} is how many swim now; work backwards to the start. ${w}`]); break; }
      case "teamsAll": c.push([2 * x + y, `The blue team scores ${y} fewer: take ${y} away, do not add it. ${w}`], [2 * x, `The blue team scores ${y} fewer than ${x}, not ${x}. ${w}`]); break;
      case "cookies": { const r = x - y + z; c.push([r, `${r} is how many are in the box now; only some of them were put in. ${w}`], [r - x, `${y} cookies were eaten first, so take them away before you count up. ${w}`], [r + y - x + 10, chk(r + y - x + 10)]); break; }
    }
  } else if (kind === "ducks") c.push([Math.abs(p - q), `The ducks flew away, so there were more at first: add them back. ${w}`]);
  else if (st.eq.endsWith("___") && st.eq.includes("+")) c.push([Math.abs(p - q), `${Math.max(p, q)} ${M} ${Math.min(p, q)} = ${Math.abs(p - q)}: taking away does not fit this story. ${w}`]);
  else c.push([p + q, `${p} + ${q} = ${p + q}: adding does not fit this story. ${w}`]);
  const near = (hi > 20 ? [10, -10] : [2, -2]).map((d): [number, string] => [n + d, chk(n + d)]);
  const rest = shuffled(rnd, [...near, [n + 1, chk(n + 1)], [n - 1, chk(n - 1)], [n + 2, chk(n + 2)], [n - 2, chk(n - 2)]] as [number, string][]);
  return numQ(level, st.q, n, [...c, ...rest].filter(([o]) => o > 0 && o !== n), `${n}. ${st.how}${checked(fillIn(st.eq, n))}`, { shuffle: true, ...(withPic && st.pic ? { pic: st.pic } : {}) }, hi);
}
/** "Which equation matches the story?" (exactly one is true with the story's answer in the blank). */
function storyEq7(rnd: Rnd, level: Level, kind: Kind7, x: number, y: number, z = 0): Question {
  const st = story7(rnd, kind, x, y, z), n = solve(st.eq), [p, q, r] = known7(st);
  const forms = r !== undefined ? [`${p} + ${q} ${M} ${r} = ___`, `${p} ${M} ${q} + ${r} = ___`, `${p} + ${q} + ${r} = ___`, `${p} ${M} ${q} ${M} ${r} = ___`, `___ + ${p} ${M} ${q} = ${r}`, `___ ${M} ${p} + ${q} = ${r}`, `${p} ${M} ${q} + ___ = ${r}`, `${p} + ${q} ${M} ___ = ${r}`, `___ ${M} ${p} ${M} ${q} = ${r}`, `___ + ${p} + ${q} = ${r}`]
    : [`${p} + ${q} = ___`, `${q} + ${p} = ___`, `${p} ${M} ${q} = ___`, `${q} ${M} ${p} = ___`, `${p} + ___ = ${q}`, `___ ${M} ${p} = ${q}`, `${q} + ___ = ${p}`, `___ + ${p} = ${q}`, `${p} ${M} ___ = ${q}`, `${q} ${M} ___ = ${p}`, `___ ${M} ${q} = ${p}`, `___ + ${q} = ${p}`];
  const wrong = shuffled(rnd, forms.filter((e) => e !== st.eq && fair(e) && !holds(fillIn(e, n)))).map((e) => [e, `With this equation the blank would be ${solveN(e)}, and that does not fit the story. ${why7(st)}`]);
  return textQ(level, `${st.q} Which equation matches the story?`, st.eq, wrong, `${st.eq}. ${st.how}${checked(fillIn(st.eq, n))}`);
}
const say7 = (c: CountPic) => (c.kind === "bar" ? `${c.parts.map((v, j) => (j === c.ask ? "?" : v)).join(" and ")} make ${c.ask === -1 ? "?" : total(c.parts)}` : c.kind === "barCmp" ? `${c.names[0]} ${c.ask === "big" ? "?" : c.big}, ${c.names[1]} ${c.ask === "small" ? "?" : c.small}, ${c.ask === "diff" ? "? more" : `${c.big - c.small} more`}` : "");
/** "Which bar diagram shows the story?" (bar diagrams or compare bars as the answers). */
function barPick7(rnd: Rnd, level: Level, kind: Kind7, x: number, y: number): Question {
  const st = story7(rnd, kind, x, y), p = st.pic!, n = solve(st.eq), opts: Opt[] = [{ label: say7(p), pic: p, ok: true, why: "It shows the numbers of the story and puts the question mark on what the story asks." }];
  const alt: [CountPic, string][] = [];
  if (p.kind === "bar") {
    const whole = total(p.parts), [a, b] = p.parts, k = p.parts.filter((_, j) => j !== p.ask)[0];
    if (p.ask === -1) alt.push([{ kind: "bar", parts: [a, b], ask: 1 }, `It shows the whole as known, but the story asks for it: the whole is ${a} + ${b}.`], [{ kind: "bar", parts: [Math.min(a, b), Math.abs(a - b)], ask: 1 }, `${Math.max(a, b)} is a part, not the whole: the parts are ${a} and ${b}.`], [{ kind: "bar", parts: [a + 10, b], ask: -1 }, `Its numbers do not fit the story: the parts are ${a} and ${b}.`], [{ kind: "bar", parts: [a, b + 1], ask: -1 }, `Its numbers do not fit the story: the parts are ${a} and ${b}.`]);
    else alt.push([{ kind: "bar", parts: [k, whole], ask: -1 }, `${whole} is the whole, not a part: the story gives the whole and one part.`], [{ kind: "bar", parts: p.parts, ask: 1 - p.ask }, `It puts the question mark on ${k}, a number the story gives: the missing part is the other one.`], [{ kind: "bar", parts: [k, n + 10], ask: 1 }, `Its numbers do not fit the story: the whole is ${whole}.`], [{ kind: "bar", parts: [k, n + 1], ask: 1 }, `Its numbers do not fit the story: the whole is ${whole}.`]);
  } else if (p.kind === "barCmp") {
    const sw: [string, string] = [p.names[1], p.names[0]];
    if (p.ask === "big") alt.push([{ ...p, big: p.small, small: p.small - (p.big - p.small), ask: "small" }, `${p.names[0]} has the bigger number, not ${p.small}: add the difference.`], [{ ...p, names: sw }, `It swaps the names: ${p.names[0]} has the bigger number.`], [{ ...p, big: p.big + 10, small: p.small + 10 }, `Its numbers do not fit the story: ${p.names[1]} has ${p.small}.`], [{ ...p, big: p.big + 1, small: p.small + 1 }, `Its numbers do not fit the story: ${p.names[1]} has ${p.small}.`]);
    else if (p.ask === "small") alt.push([{ ...p, big: p.big + p.big - p.small, small: p.big, ask: "big" }, `${p.names[1]} has the smaller number, not more than ${p.big}: take the difference away.`], [{ ...p, names: sw }, `It swaps the names: ${p.names[0]} has the bigger number, ${p.big}.`], [{ ...p, big: p.big + 10, small: p.small + 10 }, `Its numbers do not fit the story: ${p.names[0]} has ${p.big}.`], [{ ...p, big: p.big + 1, small: p.small + 1 }, `Its numbers do not fit the story: ${p.names[0]} has ${p.big}.`]);
    else alt.push([{ ...p, names: sw }, `It swaps the names: ${p.names[0]} has ${p.big}.`], [{ ...p, big: p.big + p.small, small: p.big, ask: "big" }, `The story asks how many more, not what both make.`], [{ ...p, big: p.big + 10 }, `Its numbers do not fit the story: ${p.names[0]} has ${p.big}.`], [{ ...p, small: p.small + 1 }, `Its numbers do not fit the story: ${p.names[1]} has ${p.small}.`]);
  }
  for (const [c, why] of alt) { const l = say7(c); if (c.kind === "barCmp" && (c.small < 1 || c.small >= c.big)) continue; if (opts.length < 4 && !opts.some((o) => o.label === l) && !/-|\b0\b/.test(l)) opts.push({ label: l, pic: c, ok: false, why }); }
  return pickOne(rnd, level, `${st.q} Which bar diagram shows the story?`, opts);
}
/** "Which equation matches the bar diagram?" (two-digit parts; the whole or a part asked). */
function barEq7(rnd: Rnd, level: Level, a: number, b: number, ask: number): Question {
  const s = a + b, pic: CountPic = { kind: "bar", parts: [a, b], ask }, n = ask === -1 ? s : ask === 0 ? a : b, k = ask === 0 ? b : a;
  const right = ask === -1 ? `${a} + ${b} = ___` : ask === 0 ? `___ + ${b} = ${s}` : `${a} + ___ = ${s}`;
  const forms = ask === -1 ? [`${a} ${M} ${b} = ___`, `${b} ${M} ${a} = ___`, `${a} + ___ = ${b}`, `${b} + ___ = ${a}`, `${a} ${M} ___ = ${b}`, `${b} ${M} ___ = ${a}`]
    : [`${k} + ${s} = ___`, `${s} + ${k} = ___`, `___ ${M} ${k} = ${s}`, `___ ${M} ${s} = ${k}`, `${k} ${M} ___ = ${s}`, `${s} ${M} ___ = ${k + 10}`];
  const said = ask === -1 ? `the parts ${a} and ${b} make the whole, which is missing` : `the whole is ${s}, and the part you know is ${k}`;
  const wrong = shuffled(rnd, forms.filter((e) => e !== right && fair(e) && !holds(fillIn(e, n)))).map((e) => [e, `In the diagram ${said}. This equation would give ${solveN(e)} for the blank.`]);
  return textQ(level, "Which equation matches the bar diagram?", right, wrong, `${right}. In the diagram ${said}.`, { pic });
}
/** "Which number sentence tells the story?" (the sentence with the answer in it, true). */
function sent7(rnd: Rnd, level: Level, kind: Kind7, x: number, y: number, z = 0): Question {
  const st = story7(rnd, kind, x, y, z), n = solve(st.eq), R = fillIn(st.eq, n), kn = known7(st), [p, q, r] = kn, f = (v: number) => fillIn(st.eq, v);
  const idea: [string, string][] = r === undefined ? [[`${p} + ${q} = ${p + q}`, `It is true, but it does not tell this story. ${why7(st)}`], [`${Math.max(p, q)} ${M} ${Math.min(p, q)} = ${Math.abs(p - q)}`, `It is true, but it does not tell this story. ${why7(st)}`]]
    : [[`${p} + ${q} = ${p + q}`, `That is only one step, and it leaves out the ${r}.`], [`${st.first} ${st.eq.split(" ").slice(3, 5).join(" ")} = ${ev(`${st.first} ${st.eq.split(" ").slice(3, 5).join(" ")}`)}`, `That is only the second step: the sentence must use all the story's numbers. ${why7(st)}`], [`${p} + ${q} + ${r} = ${p + q + r}`, `It is true, but it adds every number. ${why7(st)}`]];
  const slips: [string, string][] = [10, -10, 1, -1].map((d): [string, string] => [f(n + d), `It is false: ${sides(f(n + d))}`]);
  const cands = [...shuffled(rnd, idea), ...shuffled(rnd, slips)].filter(([o]) => !fit7(o, kn, n) && numsIn3(o).every((v) => v > 0 && v <= 100) && !o.includes("-") && !o.includes("undefined"));
  return textQ(level, `${st.q} Which number sentence tells the story?`, R, cands, `${R}. ${st.how}${checked(R)}`);
}
/** The four sentences of a story's fact family (a + b = c and its turn-around, c − a = b, c − b = a). */
function family7(st: Story7, n: number): [number, number, number, string[]] {
  const [c, a, b] = [...known7(st), n].sort((u, v) => v - u);
  return [c, a, b, [`${a} + ${b} = ${c}`, `${b} + ${a} = ${c}`, `${c} ${M} ${a} = ${b}`, `${c} ${M} ${b} = ${a}`]];
}
/** "Which number sentence does NOT tell the story?" (three of the fact family, and one that is false or uses other numbers). */
function notSent7(rnd: Rnd, level: Level, kind: Kind7, x: number, y: number): Question {
  const st = story7(rnd, kind, x, y), n = solve(st.eq), kn = known7(st), [c, a, b, fam] = family7(st, n);
  const bad = pick(rnd, [`${c} + ${a} = ${c + a}`, `${a} + ${b} = ${c + 10}`, `${c} ${M} ${a} = ${b + 1}`, `${c} ${M} ${b} = ${a + 10}`].filter((o) => !fit7(o, kn, n) && numsIn3(o).every((v) => v <= 100)));
  return textQ(level, `${st.q} Which number sentence does NOT tell the story?`, bad, shuffled(rnd, fam).slice(0, 3).map((e) => [e, `It tells the story: it is true and uses ${listW([a, b, c])}. An addition and a subtraction can tell the same story.`]),
    `${bad}. ${holds(bad) ? `It is true, but it does not use the story's answer, ${n}.` : `It is false: ${sides(bad)}`}`);
}
/** "Mei writes 45 + 23 = 68 for the story. Tao writes 68 − 45 = 23. Who is right?" */
function who7(rnd: Rnd, level: Level, kind: Kind7, x: number, y: number): Question {
  const st = story7(rnd, kind, x, y), n = solve(st.eq), kn = known7(st), [c, a, b, good] = family7(st, n);
  const bad = [`${a} + ${b} = ${c + 10}`, `${c} ${M} ${a} = ${b + 1}`, `${c} + ${a} = ${c + a}`, `${c} ${M} ${b} = ${a - 10}`, `${a} + ${b} = ${c - 1}`].filter((o) => !fit7(o, kn, n) && numsIn3(o).every((v) => v > 0 && v <= 100) && !o.includes("-"));
  const [W1, W2] = shuffled(rnd, NAMES.filter((v) => !st.q.includes(v))), ok1 = rnd() < 0.5, ok2 = rnd() < 0.6;
  const e1 = ok1 ? pick(rnd, good) : pick(rnd, bad), e2 = ok2 ? pick(rnd, good.filter((g) => g !== e1)) : pick(rnd, bad.filter((g) => g !== e1));
  const tell = (e: string) => `${e} ${fit7(e, kn, n) ? "tells the story" : holds(e) ? "is true but does not use the story's answer" : "is false"}`;
  const ans = ok1 && ok2 ? "Both are right" : ok1 ? `Only ${W1}` : ok2 ? `Only ${W2}` : "Neither is right", said = `${cap(tell(e1))}, and ${tell(e2)}.`;
  return textQ(level, `${st.q} ${W1} writes ${e1} for the story. ${W2} writes ${e2}. Who is right?`, ans, ["Both are right", `Only ${W1}`, `Only ${W2}`, "Neither is right"].filter((v) => v !== ans).map((v) => [v, said]), `${ans}. ${said}`);
}
/** "Kai says the answer is 45. Is Kai right?" */
function says7(rnd: Rnd, level: Level, kind: Kind7, x: number, y: number): Question {
  const st = story7(rnd, kind, x, y), n = solve(st.eq), [p, q] = known7(st), W = pick(rnd, NAMES.filter((v) => !st.q.includes(v))), opp = [p + q, Math.abs(p - q)].find((v) => v !== n)!;
  const w = rnd() < 0.4 ? n : pick(rnd, [opp, n + 10, n - 10].filter((v) => v > 0 && v <= 100 && v !== n)), yes = `Yes: ${w} fits the story`, no = (v: number) => `No: the answer is ${v}`;
  const ans = w === n ? yes : no(n), right = `${st.how}${checked(fillIn(st.eq, n))}`;
  const pool: [string, string][] = [...(w === n ? [] : [[yes, `${w} does not fit: ${sides(fillIn(st.eq, w))}`] as [string, string]]),
    ...shuffled(rnd, [opp, n + 10, n - 10, n + 1, n - 1].filter((v) => v > 0 && v <= 100 && v !== n)).map((v): [string, string] => [no(v), w === n ? `${W} is right: ${checked(fillIn(st.eq, n))}` : `The answer is ${n}, not ${v}: ${sides(fillIn(st.eq, v))}`])];
  return textQ(level, `${st.q} ${W} says the answer is ${w}. Is ${W} right?`, ans, pool.filter(([o]) => o !== ans), `${ans}. ${right}`);
}
/** "The answer is 45. Which addition checks it?" (a take-away or compare story: the answer and the number taken make the start). */
function check7(rnd: Rnd, level: Level, kind: Kind7, x: number, y: number): Question {
  const st = story7(rnd, kind, x, y), n = solve(st.eq), [p, q] = known7(st), R = `${n} + ${q} = ${p}`;
  const cands: [string, string][] = shuffled(rnd, [[`${p} + ${q} = ${p + q}`, `It adds the two numbers of the story; add the answer and ${q} instead: ${R}.`], [`${n} + ${p} = ${n + p}`, `It adds the answer to ${p}; add it to ${q} instead: ${R}.`],
    [`${n} + ${q} = ${p + 10}`, `${n} + ${q} = ${p}, not ${p + 10}.`], [`${n} + ${q} = ${p - 10}`, `${n} + ${q} = ${p}, not ${p - 10}.`], [`${n} + ${q} = ${p + 1}`, `${n} + ${q} = ${p}, not ${p + 1}.`], [`${n} + ${q} = ${p - 1}`, `${n} + ${q} = ${p}, not ${p - 1}.`]] as [string, string][]);
  return textQ(level, `${st.q} The answer is ${n}. Which addition checks it?`, R, cands.filter(([o]) => numsIn3(o).every((v) => v <= 100)), `${R}. The answer and ${q} make ${p} again, so the answer is right.`);
}
/** "Which two steps solve the story?" ("12 + 5 = 17, then 17 − 4 = 13"): the hidden first step, then the second. */
function twoEq7(rnd: Rnd, level: Level, kind: Kind7, x: number, y: number, z: number): Question {
  const st = story7(rnd, kind, x, y, z), n = solve(st.eq), kn = known7(st), A = "+", S = M;
  const plan: [number, string, number, string, number, boolean] = kind === "shelf" ? [x, S, y, A, z, true] : kind === "book" ? [x, S, y, S, z, true] : kind === "fish" ? [x + y - z, A, z, S, y, true]
    : kind === "cookies" ? [x, S, y, S, x - y + z, false] : [x, A, y, S, z, true];
  const V = (a: number, o: string, b: number) => (o === A ? a + b : a - b), flip = (o: string) => (o === A ? S : A);
  const say = (a: number, o1: string, b: number, o2: string, c: number, tF: boolean, s1 = 0, s2 = 0) => { const t = V(a, o1, b) + s1; return `${a} ${o1} ${b} = ${t}, then ${tF ? `${t} ${o2} ${c}` : `${c} ${o2} ${t}`} = ${(tF ? V(t, o2, c) : V(c, o2, t)) + s2}`; };
  const [a, o1, b, o2, c, tF] = plan, right = say(a, o1, b, o2, c, tF);
  const ok = (o: string) => { const [e1, e2] = o.split(", then "); if (!holds(e1) || !holds(e2)) return false; const t = Number(e1.split(" = ")[1]), u = numsIn3(e2.split(" = ")[0]); if (!u.includes(t) || Number(e2.split(" = ")[1]) !== n) return false; const used = [...numsIn3(e1.split(" = ")[0]), ...u.filter((_, j) => j !== u.indexOf(t))]; return used.every((v) => kn.includes(v)) && kn.every((v) => used.includes(v)); };
  const cands: [string, string][] = shuffled(rnd, [[say(a, o1, b, flip(o2), c, tF), `The second step must ${o2 === A ? "add" : "take away"} ${c}. ${why7(st)}`], [say(a, flip(o1), b, o2, c, tF), `The first step must ${o1 === A ? "add" : "take away"} ${b}. ${why7(st)}`],
    [say(a, o1, b, o2, c, tF, 10), `${a} ${o1} ${b} = ${V(a, o1, b)}, not ${V(a, o1, b) + 10}.`], [say(a, o1, b, o2, c, tF, 0, 1), `The second step makes ${n}, not ${n + 1}.`], [say(a, o1, b, o2, b, tF), `That uses ${b} twice and leaves out ${c}. ${why7(st)}`]] as [string, string][]);
  return textQ(level, `${st.q} Which two steps solve the story?`, right, cands.filter(([o]) => !ok(o) && !/-\d/.test(o)), `${right}. ${why7(st)}`);
}

// ---- 7-6 and 7-7: balancing equations, the mistakes with =, the signs ----
/** "Tao fills the blank in 35 + 28 = ___ + 30 with 63. What did Tao do?" (the other side's total, a copied number, a slip
 * of 10, or right); null when the numbers let two of these happen at once. */
const WHAT7 = { side: "Wrote what the other side makes", copy: "Copied a number from the other side", slip: "Made a slip of 10", right: "Nothing: it is right" };
function whatWrong7(rnd: Rnd, level: Level, eq: string): Question | null {
  const n = solveN(eq)!, [l, r] = eq.split(" = "), other = l.includes("___") ? r : l, ov = ev(other), copies = numsIn3(other), T = pick(rnd, NAMES);
  const cats = (w: number) => (Object.keys(WHAT7) as (keyof typeof WHAT7)[]).filter((k) => (k === "side" ? w === ov : k === "copy" ? copies.includes(w) : k === "slip" ? Math.abs(w - n) === 10 : w === n));
  const k = pick(rnd, ["side", "side", "copy", "slip", "right"] as (keyof typeof WHAT7)[]), w = k === "side" ? ov : k === "copy" ? pick(rnd, copies) : k === "slip" ? (n > 20 && rnd() < 0.5 ? n - 10 : n + 10) : n;
  const f = fillIn(eq, w);
  if (cats(w).length !== 1 || w > 100 || !nonNeg(f)) return null;
  const said = k === "side" ? `${other} = ${ov}, and ${T} wrote ${ov} in the blank. Then the sides are not the same: ${sides(f)} The blank is ${n}.` : k === "copy" ? `${T} copied ${w} from ${other}. ${sides(f)} The blank is ${n}.`
    : k === "slip" ? `${T} was 10 off: ${sides(f)} The blank is ${n}.` : `${checked(f)} ${T} is right.`;
  return textQ(level, `${T} fills the blank in ${eq} with ${w}. What did ${T} do?`, WHAT7[k], Object.values(WHAT7).filter((v) => v !== WHAT7[k]).map((v) => [v, said]), `${WHAT7[k]}. ${said}`);
}
const SIGN1 = ["+ (plus)", `${M} (minus)`, `Both + and ${M}`, `Neither + nor ${M}`];
/** "Which sign makes the number sentence true? 64 ___ 18 = 46" */
function sign1(level: Level, eq: string): Question {
  const pl = eq.replace("___", "+"), mi = eq.replace("___", M), p = holds(pl), m = holds(mi), ans = SIGN1[p && m ? 2 : p ? 0 : m ? 1 : 3];
  const said = `With +: ${p ? checked(pl) : sides(pl)} With ${M}: ${m ? checked(mi) : sides(mi)}`;
  return textQ(level, `Which sign makes the number sentence true? ${eq}`, ans, SIGN1.filter((v) => v !== ans).map((v) => [v, said]), `${ans}. ${said}`);
}
const fillSigns = (eq: string, s: string[]) => { let j = 0; return eq.replace(/___/g, () => s[j++]); };
const signsW = (s: string[]) => (s.length === 2 ? `${s[0]} and ${s[1]}` : `${s[0]}, ${s[1]} and ${s[2]}`);
/** "Which signs make the number sentence true? 64 ___ 18 = 50 ___ 4" (4 choices of signs, exactly one true); null if not. */
function signsQ(rnd: Rnd, level: Level, eq: string): Question | null {
  const k = (eq.match(/___/g) ?? []).length, all = k === 2 ? [["+", "+"], ["+", M], [M, "+"], [M, M]] : [["+", "+", "+"], ["+", "+", M], ["+", M, "+"], ["+", M, M], [M, "+", "+"], [M, "+", M], [M, M, "+"], [M, M, M]];
  const good = all.filter((s) => holds(fillSigns(eq, s))), right = good[0], bad = shuffled(rnd, all.filter((s) => s !== right && nonNeg(fillSigns(eq, s)))).slice(0, 3);
  if (good.length !== 1 || !nonNeg(fillSigns(eq, right)) || bad.length < 3) return null;
  return textQ(level, `Which signs make the number sentence true? ${eq}`, signsW(right), bad.map((s) => [signsW(s), `With ${signsW(s)} it is false: ${sides(fillSigns(eq, s))}`]), `${signsW(right)}. ${checked(fillSigns(eq, right))}`);
}
/** "Which goes in the blank to make it true? 45 + 27 = 80 ___" (a sign and a number). */
function blankSN(rnd: Rnd, level: Level, eq: string, k: number, sign: string): Question {
  const right = `${sign} ${k}`, other = sign === "+" ? M : "+";
  const cands: [string, string][] = shuffled(rnd, [[`${other} ${k}`, `With ${other} ${k}: ${sides(eq.replace("___", `${other} ${k}`))}`], [`${sign} ${k + 10}`, `With ${sign} ${k + 10}: ${sides(eq.replace("___", `${sign} ${k + 10}`))}`],
    [`${sign} ${k - 10}`, `With ${sign} ${k - 10}: ${sides(eq.replace("___", `${sign} ${k - 10}`))}`], [`${other} ${k + 10}`, `With ${other} ${k + 10}: ${sides(eq.replace("___", `${other} ${k + 10}`))}`], [`${sign} ${k + 1}`, `With ${sign} ${k + 1}: ${sides(eq.replace("___", `${sign} ${k + 1}`))}`]] as [string, string][]);
  return textQ(level, `Which goes in the blank to make it true? ${eq}`, right, cands.filter(([o]) => !/-/.test(o) && Number(o.split(" ")[1]) > 0 && nonNeg(eq.replace("___", o)) && !holds(eq.replace("___", o))), `${right}. ${checked(eq.replace("___", right))}`);
}

// ---- Topic 7 numbers ----
/** Two-step story numbers within 20 (every step and every number). */
function n20(rnd: Rnd, kind: Kind7): [number, number, number] {
  for (;;) {
    const x = int(rnd, 4, 15), y = int(rnd, 2, 8), z = int(rnd, 2, 9);
    if (y === z || x === y || x === z) continue;
    switch (kind) {
      case "bus": case "garden": case "teams": case "fish": if (x + y <= 20 && z < x + y && x + y - z >= 2) return [x, y, z]; break;
      case "shelf": case "cookies": if (y < x && x - y + z <= 20 && x - y >= 2 && x - y + z !== x) return [x, y, z]; break;
      case "book": if (x >= 10 && x - y - z >= 2) return [x, y, z]; break;
      default: if (y < x && 2 * x - y <= 20 && x - y >= 2) return [x, y, 0];
    }
  }
}
/** Two-step story numbers within 100 (two-digit numbers, at least 11 left). */
function n100(rnd: Rnd, kind: Kind7): [number, number, number] {
  for (;;) {
    const x = int(rnd, 21, 79), y = int(rnd, 12, 39), z = int(rnd, 12, 39);
    if (y === z || !dO(x) || !dO(y) || !dO(z) || x === y || x === z) continue;
    switch (kind) {
      case "bus": case "garden": case "teams": case "fish": if (x + y <= 99 && x + y - z >= 11) return [x, y, z]; break;
      case "shelf": case "cookies": if (x - y >= 11 && x - y + z <= 99) return [x, y, z]; break;
      case "book": if (x >= 60 && x - y - z >= 11) return [x, y, z]; break;
      default: if (x - y >= 11 && 2 * x - y <= 99) return [x, y, 0];
    }
  }
}
const k7 = (rnd: Rnd, l: Kind7[]) => pick(rnd, l);

const T7 = {
  modelsAS: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = two(rnd, [40, 70]); return solve7(rnd, level, "cart", a, b, 0, true); }
      case 1: { const [a, b] = subP(rnd, [45, 75]); return solve7(rnd, level, "train", a, b, 0, true); }
      case 2: { const [a, b] = two(rnd, [55, 85]); return barPick7(rnd, level, "cars", a, b); }
      case 3: { const [a, b] = subP(rnd, [55, 89]); return solve7(rnd, level, "album", a, b, 0, true); }
      case 4: { const [a, b] = subP(rnd, [65, 99]); return solve7(rnd, level, "ducks", a, b, 0, true); }
      default: { const [a, b] = two(rnd, [65, 99]); return barEq7(rnd, level, a, b, pick(rnd, [0, 1])); }
    }
  }),
  modelsCmp: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = subP(rnd, [40, 70]); return solve7(rnd, level, "pts", a, b, 0, true); }
      case 1: { const [a, b] = two(rnd, [40, 75]); return solve7(rnd, level, "ptsMore", a, b, 0, true); }
      case 2: { const [a, b] = subP(rnd, [55, 89]); return solve7(rnd, level, "ptsLess", a, b, 0, true); }
      case 3: { const [a, b] = two(rnd, [55, 89]); return barPick7(rnd, level, k7(rnd, ["ptsMore", "kiteLow"]), a, b); }
      case 4: { const [a, b] = subP(rnd, [65, 99]); return solve7(rnd, level, "kiteHigh", a, b, 0, true); }
      default: { if (rnd() < 0.5) { const [a, b] = two(rnd, [65, 99]); return barPick7(rnd, level, "kiteLow", a, b); } const [a, b] = subP(rnd, [65, 99]); return barPick7(rnd, level, k7(rnd, ["kiteHigh", "kiteDiff"]), a, b); }
    }
  }),
  wordMix: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = two(rnd, [45, 75], true); return solve7(rnd, level, k7(rnd, ["cart", "choir"]), a, b, 0, false); }
      case 1: { const [a, b] = subP(rnd, [45, 75], true); return solve7(rnd, level, "train", a, b, 0, false); }
      case 2: { const [a, b] = two(rnd, [55, 90], true); return solve7(rnd, level, "cars", a, b, 0, false); }
      case 3: { const [a, b] = subP(rnd, [55, 90], true); return solve7(rnd, level, "ptsFewer", a, b, 0, false); }
      case 4: { const [a, b] = subP(rnd, [65, 99], true); return storyEq7(rnd, level, k7(rnd, ["ptsLess", "kiteDiff", "train", "album"]), a, b); }
      default: { const [a, b] = two(rnd, [65, 99], true); return solve7(rnd, level, k7(rnd, ["kiteLow", "ptsMore"]), a, b, 0, false); }
    }
  }),
  unknown: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = two(rnd, [40, 70]); return solve7(rnd, level, "shells", a, b, 0, false); }
      case 1: { const [a, b] = subP(rnd, [45, 75]); return solve7(rnd, level, "album", a, b, 0, false); }
      case 2: { const [a, b] = two(rnd, [55, 89]); return solve7(rnd, level, "birds", a, b, 0, false); }
      case 3: { const [a, b] = subP(rnd, [55, 89]); return solve7(rnd, level, "ducks", a, b, 0, false); }
      case 4: { const k = k7(rnd, ["birds", "ducks", "album", "shells"]), [a, b] = k === "birds" || k === "shells" ? two(rnd, [65, 99]) : subP(rnd, [65, 99]); return storyEq7(rnd, level, k, a, b); }
      default: { if (rnd() < 0.5) { const [a, b] = two(rnd, [65, 99]); return solve7(rnd, level, "kiteLow", a, b, 0, false); } const [a, b] = subP(rnd, [65, 99]); return solve7(rnd, level, "kiteHigh", a, b, 0, false); }
    }
  }),
  two20: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const k = k7(rnd, ["bus", "garden"]), [x, y, z] = n20(rnd, k); return solve7(rnd, level, k, x, y, z, false, 20); }
      case 1: { const [x, y, z] = n20(rnd, "shelf"); return solve7(rnd, level, "shelf", x, y, z, false, 20); }
      case 2: { const k = k7(rnd, ["bus", "garden", "book"]), [x, y, z] = n20(rnd, k); return twoEq7(rnd, level, k, x, y, z); }
      case 3: { const k = k7(rnd, ["teams", "book"]), [x, y, z] = n20(rnd, k); return solve7(rnd, level, k, x, y, z, false, 20); }
      case 4: { const [x, y, z] = n20(rnd, "fish"); return solve7(rnd, level, "fish", x, y, z, false, 20); }
      default: { const [x, y, z] = n20(rnd, "cookies"); return solve7(rnd, level, "cookies", x, y, z, false, 20); }
    }
  }),
  two100: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const k = k7(rnd, ["bus", "garden"]), [x, y, z] = n100(rnd, k); return solve7(rnd, level, k, x, y, z, false); }
      case 1: { const [x, y, z] = n100(rnd, "book"); return solve7(rnd, level, "book", x, y, z, true); }
      case 2: { const k = k7(rnd, ["shelf", "bus", "teams"]), [x, y, z] = n100(rnd, k); return twoEq7(rnd, level, k, x, y, z); }
      case 3: { const [x, y] = n100(rnd, "teamsAll"); return solve7(rnd, level, "teamsAll", x, y, 0, false); }
      case 4: { const [x, y, z] = n100(rnd, "fish"); return solve7(rnd, level, "fish", x, y, z, false); }
      default: { const [x, y, z] = n100(rnd, "cookies"); return solve7(rnd, level, "cookies", x, y, z, false); }
    }
  }),
  balAdd: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { for (;;) { const a = int(rnd, 21, 48), b = int(rnd, 21, 48), k = int(rnd, 1, 3); if (dO(a) && dO(b) && a !== b && a + k !== b) return eqQ(rnd, level, `${a} + ${b} = ${a + k} + ___`, [[a + b, `${a + b} is what ${a} + ${b} makes; the blank and ${a + k} must make it together.`], [b, `${b} is copied from the left side, but ${a + k} is ${k} more than ${a}.`], [b + k, `${a + k} is ${k} more than ${a}, so the blank is ${k} less than ${b}, not more.`]], `${a + k} is ${k} more than ${a}, so the blank is ${k} less than ${b}:`, "", {}, 100); } }
      case 1: { const [a, b] = two(rnd, [45, 80]), k = int(rnd, 2, 9), c = a + k, d = b - k; return trueQ(level, "Which equation is true?", `${a} + ${b} = ${c} + ${d}`, shuffled(rnd, [`${a} + ${b} = ${a + b} + ${d}`, `${a} + ${b} = ${c} + ${b}`, `${a} + ${b} = ${c} + ${d + 10}`, `${a} + ${b} = ${c} + ${d + 1}`, `${a} + ${b} = ${a - k} + ${d}`])); }
      case 2: { for (;;) { const [c, d] = two(rnd, [55, 89], true), b = int(rnd, 12, 48); if (b !== c && b !== d && c + d - b >= 11 && dO(b) && c + d - b !== c && c + d - b !== d) return eqQ(rnd, level, `___ + ${b} = ${c} + ${d}`, [[c + d, `${c + d} is what the right side makes; the blank and ${b} must make it together.`], [c + d + b, `Take ${b} away from ${c + d}, do not add it.`]], `${c} + ${d} = ${c + d}, and ${c + d} ${M} ${b} = ${c + d - b}:`, "", {}, 100); } }
      case 3: { for (;;) { const [a, b] = two(rnd, [55, 89]), c = int(rnd, 12, 39); if (a + b - c >= 11 && dO(c) && c !== a && c !== b) { const q = whatWrong7(rnd, level, `${a} + ${b} = ___ + ${c}`); if (q) return q; } } }
      case 4: { for (;;) { const [a, b, c] = many2(rnd, 3, 11, 35, [65, 99]), d = 10 * int(rnd, 3, 6), n = a + b + c - d; if (n >= 11 && n !== a && n !== b && n !== c) return eqQ(rnd, level, `${a} + ${b} + ${c} = ${d} + ___`, [[a + b + c, `${a + b + c} is what the left side makes; the blank and ${d} must make it together.`], [a + b - d > 0 ? a + b - d : n + 20, `Add all three numbers on the left first: ${a} + ${b} + ${c} = ${a + b + c}.`]], `${a} + ${b} + ${c} = ${a + b + c}, and ${a + b + c} ${M} ${d} = ${n}:`, "", {}, 100); } }
      default: { for (;;) { const [a, b] = two(rnd, [45, 80]), k = int(rnd, 2, 9); if (a > 20 && b > 20) return trueQ(level, "Which equation is NOT true?", `${a} + ${b} = ${a + k} + ${b + k}`, shuffled(rnd, [`${a} + ${b} = ${a + k} + ${b - k}`, `${a} + ${b} = ${b} + ${a}`, `${a} + ${b} = ${a - 10} + ${b + 10}`, `${a} + ${b} = ${a - k} + ${b + k}`]), true); } }
    }
  }),
  balSub: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { for (;;) { const [a, b] = subP(rnd, [45, 79]), k = int(rnd, 1, 4); if (a + k <= 99 && b + k !== a - b) return eqQ(rnd, level, `${a} ${M} ${b} = ${a + k} ${M} ___`, [[b - k, `Both numbers must change the same way: ${a + k} is ${k} more than ${a}, so the blank is ${k} more than ${b}.`], [a - b, `${a - b} is what ${a} ${M} ${b} makes; take the blank from ${a + k} to get it.`], [b, `${b} is copied, but ${a + k} is ${k} more than ${a}.`]], `${a + k} is ${k} more than ${a}, so the blank is ${k} more than ${b}:`, "", {}, 100); } }
      case 1: { for (;;) { const [a, b] = subP(rnd, [45, 80]), k = int(rnd, 2, 9); if (a + k <= 99) return trueQ(level, "Which subtraction equation is true?", `${a} ${M} ${b} = ${a + k} ${M} ${b + k}`, shuffled(rnd, [`${a} ${M} ${b} = ${a + k} ${M} ${b - k}`, `${a} ${M} ${b} = ${a + k} ${M} ${b}`, `${a} ${M} ${b} = ${a + k} ${M} ${b + k + 1}`, `${a} ${M} ${b} = ${a} ${M} ${b + k}`])); } }
      case 2: { for (;;) { const [c, d] = subP(rnd, [55, 89], true), b = int(rnd, 12, 39), n = c - d + b; if (n <= 99 && dO(b) && b !== d && b !== c - d && n !== c) return eqQ(rnd, level, `___ ${M} ${b} = ${c} ${M} ${d}`, [...(c - d >= b ? [[c - d, `${c - d} is what the right side makes; the blank take away ${b} must make it.`] as [number, string]] : []), ...(c - d - 2 * b >= 0 ? [[c - d - b, `Add ${b} back, do not take it away.`] as [number, string]] : []), [c, `${c} is copied from the right side.`]], `${c} ${M} ${d} = ${c - d}, and ${c - d} + ${b} = ${n}:`, "", {}, 100); } }
      case 3: { for (;;) { const [a, b] = subP(rnd, [55, 89]), c = int(rnd, 12, 39), n = a - b + c; if (n <= 99 && dO(c) && c !== a && c !== b) { const q = whatWrong7(rnd, level, `${a} ${M} ${b} = ___ ${M} ${c}`); if (q) return q; } } }
      case 4: { for (;;) { const a = int(rnd, 71, 99), b = int(rnd, 11, 25), c = int(rnd, 11, 25), v = a - b - c, d = int(rnd, v + 11, 99), n = d - v; if (dO(a) && dO(b) && dO(c) && dO(d) && b !== c && n !== b && n !== c && d !== a) return eqQ(rnd, level, `${a} ${M} ${b} ${M} ${c} = ${d} ${M} ___`, [[v, `${v} is what the left side makes; ${d} take away the blank must make it.`], [d - (a - b), `Take away both ${b} and ${c} on the left: ${a} ${M} ${b} ${M} ${c} = ${v}.`]], `${a} ${M} ${b} ${M} ${c} = ${v}, and ${d} ${M} ${n} = ${v}:`, "", {}, 100); } }
      default: { for (;;) { const [a, b] = subP(rnd, [45, 85]), k = int(rnd, 2, 9); if (a + k <= 99 && a + 10 <= 99 && b - k >= 2 && b > 12) return trueQ(level, "Which subtraction equation is NOT true?", `${a} ${M} ${b} = ${a + k} ${M} ${b - k}`, shuffled(rnd, [`${a} ${M} ${b} = ${a + k} ${M} ${b + k}`, `${a} ${M} ${b} = ${a - k} ${M} ${b - k}`, `${a} ${M} ${b} = ${a + 10} ${M} ${b + 10}`, `${a} ${M} ${b} = ${a - 10} ${M} ${b - 10}`]), true); } }
    }
  }),
  balMix: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { for (;;) { const [a, b] = two(rnd, [35, 70]), c = int(rnd, a + b + 11, 99), n = c - a - b; if (n !== a && n !== b) return eqQ(rnd, level, `${a} + ${b} = ${c} ${M} ___`, [[a + b, `${a + b} is what the left side makes; ${c} take away the blank must make it.`], [c, `${c} is already on the right side; take the blank away from it.`]], `${a} + ${b} = ${a + b}, and ${c} ${M} ${n} = ${a + b}:`, "", {}, 100); } }
      case 1: { for (;;) { const [a, b] = subP(rnd, [45, 80]), c = int(rnd, 12, 39), n = a - b - c; if (n >= 11 && dO(c) && c !== b && n !== c) return eqQ(rnd, level, `${a} ${M} ${b} = ___ + ${c}`, [[a - b, `${a - b} is what the left side makes; the blank and ${c} must make it together.`], [a - b + c, `Take ${c} away from ${a - b}, do not add it.`]], `${a} ${M} ${b} = ${a - b}, and ${a - b} ${M} ${c} = ${n}:`, "", {}, 100); } }
      case 2: { for (;;) { const [a, b] = two(rnd, [45, 80]), s = a + b, c = int(rnd, s + 11, 99), d = c - s; if (d !== a && d !== b && a !== b) return trueQ(level, "Which equation is true?", `${a} + ${b} = ${c} ${M} ${d}`, shuffled(rnd, [...(c + d <= 100 ? [`${a} + ${b} = ${c} + ${d}`] : []), `${a} + ${b} = ${c} ${M} ${d + 10}`, `${a} + ${b} = ${c} ${M} ${d + 1}`, `${a} + ${b} = ${c} ${M} ${d - 1}`, ...(a > b ? [`${a} ${M} ${b} = ${c} ${M} ${d}`] : [])])); } }
      case 3: { for (;;) { const [a, b] = two(rnd, [35, 70]), c = int(rnd, 12, 29); if (a + b + c <= 99 && dO(c) && c !== a && c !== b) { const q = whatWrong7(rnd, level, `___ ${M} ${c} = ${a} + ${b}`); if (q) return q; } } }
      case 4: { for (;;) { const [a, b] = two(rnd, [65, 99]), c = int(rnd, 12, 29), d = int(rnd, 12, 29), n = a + b - c - d; if (n >= 11 && dO(c) && dO(d) && c !== d && n !== d) return eqQ(rnd, level, `${a} + ${b} ${M} ${c} = ___ + ${d}`, [[a + b - c, `${a + b - c} is what the left side makes; the blank and ${d} must make it together.`], [a + b - c + d, `Take ${d} away from ${a + b - c}, do not add it.`]], `${a} + ${b} ${M} ${c} = ${a + b - c}, and ${a + b - c} ${M} ${d} = ${n}:`, "", {}, 100); } }
      default: { for (;;) { const x = int(rnd, 21, 39), c = int(rnd, 12, 29), a = 2 * x + c; if (a <= 99 && dO(x) && dO(c) && c !== x) return eqQ(rnd, level, `${a} ${M} ___ = ___ + ${c}`, [[a - c, `${a - c} is both blanks together: each blank is half of it.`], [x + 10, `Each blank is ${x}: ${x + 10} is 10 too many.`], [x + c, `Try it: the blanks must be the same number on both sides.`]], `${a} ${M} ${c} = ${a - c}, and ${x} + ${x} = ${a - c}:`, "Both blanks are the same number.", {}, 100); } }
    }
  }),
  signs: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { for (;;) { const a = int(rnd, 31, 79), b = int(rnd, 12, 39), c = rnd() < 0.5 ? a + b : a - b; if (dO(a) && dO(b) && c >= 11 && c <= 99 && a > b) return sign1(level, `${a} ___ ${b} = ${c}`); } }
      case 1: { for (;;) { const [a, b] = two(rnd, [45, 80]), s = a + b, d = int(rnd, 12, 39), plus = rnd() < 0.5, c = plus ? s - d : s + d; if (dO(d) && c >= 11 && c <= 99 && c > d && d !== a && d !== b) return sign1(level, `${a} + ${b} = ${c} ___ ${d}`); } }
      case 2: { for (;;) { const a = int(rnd, 31, 79), b = int(rnd, 12, 39), s1 = pick(rnd, ["+", M]), l = s1 === "+" ? a + b : a - b, d = int(rnd, 2, 19), s2 = pick(rnd, ["+", M]), c = s2 === "+" ? l - d : l + d; if (!dO(a) || !dO(b) || l > 99 || l < 11 || c < 11 || c > 99) continue; const q = signsQ(rnd, level, `${a} ___ ${b} = ${c} ___ ${d}`); if (q) return q; } }
      case 3: { for (;;) { const a = int(rnd, 41, 89), b = int(rnd, 12, 39), c = int(rnd, 12, 39), ss = [pick(rnd, ["+", M]), pick(rnd, ["+", M])], d = ev(`${a} ${ss[0]} ${b} ${ss[1]} ${c}`); if (!dO(a) || !dO(b) || !dO(c) || b === c || d < 11 || d > 99 || ev(`${a} ${ss[0]} ${b}`) > 99 || ev(`${a} ${ss[0]} ${b}`) < 1) continue; const q = signsQ(rnd, level, `${a} ___ ${b} ___ ${c} = ${d}`); if (q) return q; } }
      case 4: { for (;;) { const [a, b] = two(rnd, [45, 85]), s = a + b, c = int(rnd, 21, 99), k = Math.abs(c - s); if (k >= 12 && dO(k) && dO(c) && c !== s) return blankSN(rnd, level, `${a} + ${b} = ${c} ___`, k, c > s ? M : "+"); } }
      default: { for (;;) { const a = int(rnd, 41, 89), b = int(rnd, 12, 39), s1 = pick(rnd, ["+", M]), l = s1 === "+" ? a + b : a - b, c = int(rnd, 21, 79), d = int(rnd, 12, 29), s2 = pick(rnd, ["+", M]), m = s2 === "+" ? c + d : c - d, e = Math.abs(l - m); if (!dO(a) || !dO(b) || !dO(c) || !dO(d) || l > 99 || l < 11 || m > 99 || m < 1 || e < 2 || e > 39 || e === d || e === b) continue; const q = signsQ(rnd, level, `${a} ___ ${b} = ${c} ___ ${d} ___ ${e}`); if (q) return q; } }
    }
  }),
  noReg: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const [a, b] = two(rnd, [35, 69], false); return solve7(rnd, level, k7(rnd, ["cart", "choir"]), a, b, 0, false); }
      case 1: { const [a, b] = subP(rnd, [45, 79], false); return solve7(rnd, level, "train", a, b, 0, false); }
      case 2: { const k = k7(rnd, ["ptsMore", "ptsLess", "cars"]), [a, b] = k === "ptsLess" ? subP(rnd, [55, 89], false) : two(rnd, [55, 89], false); return says7(rnd, level, k, a, b); }
      case 3: { const k = k7(rnd, ["album", "shells", "birds"]), [a, b] = k === "album" ? subP(rnd, [55, 89], false) : two(rnd, [55, 89], false); return storyEq7(rnd, level, k, a, b); }
      case 4: { const [a, b] = subP(rnd, [65, 99], false); return check7(rnd, level, k7(rnd, ["train", "ptsLess", "kiteHigh"]), a, b); }
      default: { for (;;) { const k = k7(rnd, ["bus", "garden"]), [x, y, z] = n100(rnd, k); if (dO(x) + dO(y) < 10 && dO(x + y) >= dO(z) && x + y - z >= 11) return solve7(rnd, level, k, x, y, z, false); } }
    }
  }),
  writeSent: (rnd: Rnd): Question[] => six((i, level) => {
    switch (i) {
      case 0: { const k = k7(rnd, ["cart", "train"]), [a, b] = k === "cart" ? two(rnd, [40, 75]) : subP(rnd, [40, 75]); return sent7(rnd, level, k, a, b); }
      case 1: { const k = k7(rnd, ["choir", "ptsLess"]), [a, b] = k === "choir" ? two(rnd, [40, 75]) : subP(rnd, [40, 75]); return sent7(rnd, level, k, a, b); }
      case 2: { const [a, b] = two(rnd, [55, 89]); return notSent7(rnd, level, k7(rnd, ["cars", "shells"]), a, b); }
      case 3: { const [a, b] = subP(rnd, [55, 89]); return who7(rnd, level, k7(rnd, ["album", "ducks"]), a, b); }
      case 4: { const k = k7(rnd, ["bus", "shelf"]), [x, y, z] = n100(rnd, k); return sent7(rnd, level, k, x, y, z); }
      default: { if (rnd() < 0.5) { const [a, b] = two(rnd, [65, 99]); return who7(rnd, level, "kiteLow", a, b); } const [a, b] = subP(rnd, [65, 99]); return notSent7(rnd, level, "kiteHigh", a, b); }
    }
  }),
};

const STORY7: IntroPart = { heading: "Read the story", text: "Find what is known and what the story asks. Put together, or more come: add. Some go away, what is left, or how many more: subtract. The unknown can be the start, the change or the end. Write an equation with a blank where the unknown is, solve it, then check it." };
const BAR7: IntroPart = { heading: "Bar diagrams", text: "The whole is the long bar on top; the parts are below it. The question mark sits on what the story asks. The whole is missing: add the parts. A part is missing: take the other part from the whole. In the equation, the blank goes where the question mark is." };
const CMP7: IntroPart = { heading: "Compare bars", text: "Two bars compare two numbers: the longer bar is the bigger number, and the dashed piece is how many more. \"Ana's kite is 20 feet lower than Kai's kite\" means Kai's kite is 20 feet higher. Find who has more, then add to the smaller number or take away from the bigger one." };
const MIX7: IntroPart = { heading: "Add or subtract?", text: "Do not choose by one word like more or less: picture the story. 145 take away 30 is 115, and 115 + 30 = 145 checks it. Make a ten when the ones are more than 9; break a ten when the ones are too few." };
const UNK7: IntroPart = { heading: "The unknown in any place", text: "The end is missing: add or take away. The change is missing: count up from the start to the end. The start is missing: undo what happened. 40 went away and 125 are left: ___ − 40 = 125, so 125 + 40 = 165 were there at first." };
const TWO7: IntroPart = { heading: "Two-step stories", text: "A two-step story hides a first question. Answer it first, then use its answer in the second step. When the start is missing, work backwards: undo the last step first, then the one before it. Check by working the story forwards." };
const BAL7: IntroPart = { heading: "Balance an equation", text: "= means both sides make the same number. Work out the side with no blank, then make the other side the same: in 125 + 30 = ___ + 50 the left makes 155, and 105 + 50 = 155, so the blank is 105, not 155. Or see how the numbers change: 127 is 2 more than 125, so the other number must be 2 less." };
const BALSUB7: IntroPart = { heading: "Balance a subtraction", text: "If both numbers of a subtraction go up or down by the same amount, the difference stays the same: 150 − 38 = 152 − 40. A blank at the start is found by adding back: in ___ − 25 = 130, 130 + 25 = 155." };
const ERR7: IntroPart = { heading: "Mistakes with =", text: "The blank is not always what one side makes. Do not write a side's total in the blank, and do not copy a number from the other side. Put your number in and check that both sides make the same number." };
const SIGN7: IntroPart = { heading: "Which sign?", text: "Try + and try −, and work out both sides each time. One sign may fit, both, or none. In 140 − 25 = 105 + 10 the left makes 115, and so does the right." };
const SENT7: IntroPart = { heading: "Number sentences for a story", text: "A number sentence tells a story when it is true and uses the story's numbers and its answer. An addition and a subtraction can tell the same story: 120 + 35 = 155 and 155 − 35 = 120. A true sentence with other numbers does not tell the story." };
const REASON7: IntroPart = { heading: "Reasoning", text: "Think first: is the answer more or less than the start? With no regrouping, add or take away the tens, then the ones. Check with the other operation: 168 take away 25 is 143, and 143 + 25 = 168. Say why an answer is right or wrong." };

const T7I = {
  modelsAS: [STORY7, BAR7, ex("A bar with the parts 120 and 45: the whole is **165**.")],
  modelsCmp: [CMP7, STORY7],
  wordMix: [MIX7, STORY7, ex("A shop had 150 pens and sold 25: 150 take away 25 is **125**.")],
  unknown: [UNK7, CMP7],
  two20: [TWO7, ex("26 people sit on a bus, 4 get on, then 7 get off: first 26 and 4 make **30**, then 30 take away 7 leaves **23**.")],
  two100: [TWO7, ex("A book has 190 pages. 30 are read, then 25 more: 190 take away 30 is 160, and 160 take away 25 leaves **135** to read.")],
  balAdd: [BAL7, ERR7],
  balSub: [BALSUB7, ERR7],
  balMix: [BAL7, ERR7, ex("130 − ___ = ___ + 30, both blanks the same: 130 take away 30 is 100, shared in two, each is **50**.")],
  signs: [SIGN7, ex("150 ___ 25 = 175: with + the left makes 175, so the sign is **+**.")],
  noReg: [REASON7, STORY7],
  writeSent: [SENT7, ex("Tao had 130 cards and gave away 45: 130 − 45 = **85**, and 85 + 45 = 130 checks it.")],
};

/** The chapters of Topic 7, in course order. */
export const CHAPTERS: GkChapter[] = [
  C("7.1.1", T7I.modelsAS, T7.modelsAS),
  both(C("7.1.2", T7I.modelsCmp, T7.modelsCmp), "us"),
  both(C("7.2.1", T7I.wordMix, T7.wordMix), "us"),
  both(C("7.3.1", T7I.unknown, T7.unknown), "us"),
  C("7.4.1", T7I.two20, T7.two20),
  C("7.5.1", T7I.two100, T7.two100),
  C("7.6.1", T7I.balAdd, T7.balAdd),
  C("7.6.2", T7I.balSub, T7.balSub),
  C("7.7.1", T7I.balMix, T7.balMix),
  C("7.7.2", T7I.signs, T7.signs),
  both(C("7.8.1", T7I.noReg, T7.noReg), "us"),
  both(C("7.8.2", T7I.writeSent, T7.writeSent), "us"),
];
