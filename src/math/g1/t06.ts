// Math mode M9, Grade 1 Topic 6 (split from src/math/g1.ts, audit T2: one file per Topic).
// ==== Topic 6: Represent and Interpret Data (Common Core 1.MD.C.4: data in up to three kinds; how many in each kind, in
// all, how many more or fewer). Above Kindergarten's two-row picture graph (gk-5.3.2, gk-5.4.1): three kinds, tally marks
// in bundles of 5, a table of numbers, totals to 20, two-step questions and clues ("2 fewer than", "the rest"). ====
import type { CountPic, Thing } from "../../render/art-count";
import { cap, card, ex, type GkChapter, int, make, many, NAMES, NOUN, of, type Opt, pick, pickOne, type Rnd, seedOf, shuffled, six } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import { C, S, wrong3 } from "./shared";

type Data = [Thing, number][];
const VOTE: Thing[] = ["lantern", "coin", "mooncake", "star", "heart"];
const pl = (t: Thing) => NOUN[t][1];
const an1 = (t: Thing) => (/^[aeiou]/.test(NOUN[t][0]) ? `an ${NOUN[t][0]}` : `a ${NOUN[t][0]}`);
/** Three kinds and their counts, all different (so "the most" has one answer), growing with the level: easy 2 to 6,
 * medium 3 to 8, hard 4 to 10; in all at most 20 (Grade 1 adds within 20). */
function data3(rnd: Rnd, i: number): Data {
  const [lo, hi] = [[2, 6], [3, 8], [4, 10]][Math.floor(i / 2)];
  for (;;) {
    const ks = shuffled(rnd, VOTE).slice(0, 3), ns = ks.map(() => int(rnd, lo, hi));
    if (new Set(ns).size === 3 && ns[0] + ns[1] + ns[2] <= 20) return ks.map((t, j) => [t, ns[j]] as [Thing, number]);
  }
}
const total = (d: Data) => d.reduce((a, [, n]) => a + n, 0);
const listOf = (d: Data) => `${of(d[0][1], NOUN[d[0][0]])}, ${of(d[1][1], NOUN[d[1][0]])} and ${of(d[2][1], NOUN[d[2][0]])}`;
const chose = (d: Data) => `${d[0][1]} chose ${pl(d[0][0])}, ${d[1][1]} chose ${pl(d[1][0])} and ${d[2][1]} chose ${pl(d[2][0])}`;
type How = "tally" | "graph" | "table";
const CHART: Record<How, string> = { tally: "tally chart", graph: "picture graph", table: "table" };
const chart = (d: Data, how: How, hide?: number): CountPic =>
  how === "graph" ? { kind: "graph", rows: d } : how === "table" ? { kind: "tally", rows: d, numbers: true } : hide === undefined ? { kind: "tally", rows: d } : { kind: "tally", rows: d, hide };
const lead = (how: How) => `The ${CHART[how]} shows which thing each child chose.`;

// -- reading a chart --
/** "How many children chose coins?" */
function howMany(rnd: Rnd, level: Level, d: Data, how: How, r: number): Question {
  const [t, n] = d[r], why = how === "tally" ? `In the row that starts with ${an1(t)}, count 5 for each bundle, then on by ones: ${n}.` : `In the row that starts with ${an1(t)}, count the pictures: ${n}.`;
  const others: [number, string][] = d.filter((_, j) => j !== r).map(([u, m]) => [m, `${m} chose ${pl(u)}. ${why}`]);
  const slip: [number, string] = how === "tally" && n >= 5 ? [n - 1, `The mark across a bundle counts too: each bundle is 5. ${why}`] : [n + 1, `Count each one once. ${why}`];
  return make(level, `${lead(how)} How many children chose ${pl(t)}?`, String(n), wrong3(rnd, n, [...others, slip], why), `${n}. ${why}`, { pic: chart(d, how), ...S });
}
/** "How many children are there in all?" */
function allQ(rnd: Rnd, level: Level, d: Data, how: How): Question {
  const s = total(d), why = `Add all three rows: ${d[0][1]} + ${d[1][1]} + ${d[2][1]} = ${s}.`;
  return make(level, `${lead(how)} How many children are there in all?`, String(s),
    wrong3(rnd, s, shuffled(rnd, d.map(([t, n]) => [s - n, `${s - n} leaves out the ${pl(t)}. ${why}`] as [number, string])), why), `${s}. ${why}`, { pic: chart(d, how), ...S });
}
/** "How many children chose lanterns or coins?" */
function orQ(rnd: Rnd, level: Level, d: Data, how: How): Question {
  const [x, y] = shuffled(rnd, [0, 1, 2]).slice(0, 2), [A, a] = d[x], [B, b] = d[y], n = a + b, why = `Add the two rows: ${a} + ${b} = ${n}.`;
  return make(level, `${lead(how)} How many children chose ${pl(A)} or ${pl(B)}?`, String(n),
    wrong3(rnd, n, [[a, `${a} is only the ${pl(A)}. ${why}`], [b, `${b} is only the ${pl(B)}. ${why}`], [total(d), `${total(d)} is all three rows. ${why}`]], why), `${n}. ${why}`, { pic: chart(d, how), ...S });
}
/** Two rows, the bigger first. */
const bigSmall = (rnd: Rnd, d: Data): [Thing, number, Thing, number] => { const [x, y] = shuffled(rnd, [0, 1, 2]).slice(0, 2), [p, q] = d[x][1] > d[y][1] ? [d[x], d[y]] : [d[y], d[x]]; return [p[0], p[1], q[0], q[1]]; };
/** "How many more children chose stars than hearts?" / "How many fewer children chose hearts than stars?" */
function moreFewerQ(rnd: Rnd, level: Level, d: Data, how: How, kind: "more" | "fewer"): Question {
  const [A, a, B, b] = bigSmall(rnd, d), n = a - b, why = `${a} chose ${pl(A)} and ${b} chose ${pl(B)}: ${a} − ${b} = ${n}.`;
  const q = kind === "more" ? `How many more children chose ${pl(A)} than ${pl(B)}?` : `How many fewer children chose ${pl(B)} than ${pl(A)}?`;
  return make(level, `${lead(how)} ${q}`, String(n), wrong3(rnd, n, shuffled(rnd, [[a, `${a} is all the ${pl(A)}. ${why}`], [b, `${b} is all the ${pl(B)}. ${why}`], [a + b, `${a + b} adds the rows; compare them instead. ${why}`]] as [number, string][]), why), `${n}. ${why}`, { pic: chart(d, how), ...S });
}
/** "How many children did not choose coins?" */
function notQ(rnd: Rnd, level: Level, d: Data, how: How): Question {
  const r = int(rnd, 0, 2), [A, a] = d[r], rest = d.filter((_, j) => j !== r), n = total(d) - a, why = `The children who did not choose ${pl(A)} chose the other two: ${rest[0][1]} + ${rest[1][1]} = ${n}.`;
  return make(level, `${lead(how)} How many children did not choose ${pl(A)}?`, String(n),
    wrong3(rnd, n, [[a, `${a} children did choose ${pl(A)}. ${why}`], [total(d), `${total(d)} is all the children. ${why}`], [rest[0][1], `${rest[0][1]} is only the ${pl(rest[0][0])}. ${why}`]], why), `${n}. ${why}`, { pic: chart(d, how), ...S });
}
/** "Which did the most (fewest) children choose?" */
function mostQ(_rnd: Rnd, level: Level, d: Data, how: How, kind: "most" | "fewest"): Question {
  const best = [...d].sort((x, y) => (kind === "most" ? y[1] - x[1] : x[1] - y[1]))[0], why = `${cap(chose(d))}: the ${kind} is ${best[1]}, the ${pl(best[0])}.`;
  return make(level, `${lead(how)} Which did the ${kind} children choose?`, cap(pl(best[0])),
    [...d.filter((x) => x !== best).map(([t, n]) => [cap(pl(t)), `${n} chose ${pl(t)}. ${why}`] as [string, string]), ["All the same", `The rows are not the same. ${why}`]], `${cap(pl(best[0]))}. ${why}`, { pic: chart(d, how) });
}
/** "How many more children would have to choose hearts to make as many as stars?" */
function equalQ(rnd: Rnd, level: Level, d: Data, how: How): Question {
  const [A, a, B, b] = bigSmall(rnd, d), n = a - b, why = `${pl(B)} need to grow from ${b} to ${a}: count on from ${b} to ${a}, that is ${n}.`;
  return make(level, `${lead(how)} How many more children would have to choose ${pl(B)} to make as many as ${pl(A)}?`, String(n),
    wrong3(rnd, n, [[a, `${a} is all the ${pl(A)}. ${cap(why)}`], [b, `${b} is the ${pl(B)} now. ${cap(why)}`], [a + b, `${a + b} adds the rows. ${cap(why)}`]], cap(why)), `${n}. ${cap(why)}`, { pic: chart(d, how), ...S });
}
/** "Then 3 more children choose hearts. Which do the most children choose now?" (two steps: add, then compare) */
function thenQ(rnd: Rnd, level: Level, d: Data, how: How): Question {
  const top = Math.max(...d.map(([, n]) => n));
  for (;;) {
    const r = int(rnd, 0, 2), [C, c] = d[r];
    if (c === top) continue;
    const k = rnd() < 0.5 ? top - c + int(rnd, 1, 2) : int(rnd, 1, top - c - 1);
    if (k < 1 || k > 6 || d.some(([, n], j) => j !== r && n === c + k)) continue;
    const now = d.map(([t, n], j) => [t, j === r ? n + k : n] as [Thing, number]), best = [...now].sort((x, y) => y[1] - x[1])[0];
    const why = `${pl(C)} grow to ${c} + ${k} = ${c + k}. Now ${chose(now)}: the most is ${pl(best[0])}.`;
    return make(level, `${lead(how)} Then ${k} more ${k === 1 ? "child chooses" : "children choose"} ${pl(C)}. Which do the most children choose now?`, cap(pl(best[0])),
      [...now.filter((x) => x !== best).map(([t, n]) => [cap(pl(t)), `${cap(pl(t))} have ${n} now. ${cap(why)}`] as [string, string]), ["All the same", `The rows are not the same. ${cap(why)}`]], `${cap(pl(best[0]))}. ${cap(why)}`, { pic: chart(d, how) });
  }
}
/** "How many more children chose lanterns and coins together than stars?" (two steps) */
function togetherMoreQ(rnd: Rnd, level: Level, d: Data, how: How): Question {
  const ok = [0, 1, 2].filter((r) => total(d) - d[r][1] > d[r][1]), r = ok[int(rnd, 0, ok.length - 1)], [C, c] = d[r], [[A, a], [B, b]] = d.filter((_, j) => j !== r), n = a + b - c;
  const why = `First add: ${a} + ${b} = ${a + b}. Then compare: ${a + b} − ${c} = ${n}.`;
  return make(level, `${lead(how)} How many more children chose ${pl(A)} and ${pl(B)} together than ${pl(C)}?`, String(n),
    wrong3(rnd, n, [[a + b, `${a + b} is the two rows together. ${why}`], [c, `${c} is the ${pl(C)}. ${why}`], [Math.abs(a - b), `That compares ${pl(A)} and ${pl(B)}. ${why}`]], why), `${n}. ${why}`, { pic: chart(d, how), ...S });
}
/** "16 children chose in all. The marks for coins are rubbed out. How many children chose coins?" (tally chart, one row hidden) */
function hiddenQ(rnd: Rnd, level: Level, d: Data): Question {
  const r = int(rnd, 0, 2), [H, h] = d[r], s = total(d), [x, y] = d.filter((_, j) => j !== r).map(([, n]) => n), why = `The rows you see make ${x} + ${y} = ${x + y}; from ${x + y} count on to ${s}: ${h}.`;
  return make(level, `${lead("tally")} ${s} children chose in all, but the marks for ${pl(H)} are rubbed out. How many children chose ${pl(H)}?`, String(h),
    wrong3(rnd, h, [[x + y, `${x + y} is the two rows you see. ${why}`], [s, `${s} is all the children. ${why}`], [s - x, `${s - x} takes away only one row; take away both. ${why}`]], why), `${h}. ${why}`, { pic: chart(d, "tally", r), ...S });
}
/** "Which sentence about the tally chart is true?" (one true sentence of four) */
function trueQ(rnd: Rnd, level: Level, d: Data, how: How): Question {
  const [A, a, B, b] = bigSmall(rnd, d), n = a - b, [X, Y] = shuffled(rnd, d.map(([t]) => t)), s = total(d), why = `${cap(chose(d))}.`;
  const kids = (k: number) => `${k} more ${k === 1 ? "child" : "children"}`, right = `${kids(n)} chose ${pl(A)} than ${pl(B)}.`;
  return make(level, `Which sentence about the ${CHART[how]} is true?`, right, shuffled(rnd, [
    [`${kids(n)} chose ${pl(B)} than ${pl(A)}.`, `Fewer chose ${pl(B)} than ${pl(A)}. ${why}`],
    [`${kids(n + 1)} chose ${pl(A)} than ${pl(B)}.`, `${a} − ${b} = ${n}, not ${n + 1}. ${why}`],
    [`The same number of children chose ${pl(X)} and ${pl(Y)}.`, `No two rows are the same. ${why}`],
    [`${s + 1} children chose in all.`, `${d[0][1]} + ${d[1][1]} + ${d[2][1]} = ${s}. ${why}`],
  ] as [string, string][]).slice(0, 3), `${right} ${a} − ${b} = ${n}.`, { pic: chart(d, how) });
}

// -- making and matching charts (picture answers) --
/** Data near the right data (one row off by 1 or 2, or two rows swapped): the charts of the wrong answers. */
function nearData(rnd: Rnd, d: Data, extra: Data[] = []): Data[] {
  const c: Data[] = [...extra];
  for (const r of [0, 1, 2]) for (const k of [1, -1, 2, -2]) c.push(d.map(([t, n], j) => [t, j === r ? n + k : n] as [Thing, number]));
  for (const [x, y] of [[0, 1], [1, 2], [0, 2]]) c.push(d.map(([t], j) => [t, j === x ? d[y][1] : j === y ? d[x][1] : d[j][1]] as [Thing, number]));
  return [...extra, ...shuffled(rnd, c.slice(extra.length))].filter((e) => e.every(([, n]) => n >= 1 && n <= 12));
}
/** Four charts, one showing the data; each wrong one says where it is off. */
function chartPick(rnd: Rnd, level: Level, question: string, d: Data, how: How, check: string, extra: Partial<Question>, near: Data[] = []): Question {
  const opts: Opt[] = [{ label: listOf(d), pic: chart(d, how), ok: true, why: `Every row matches. ${check}` }];
  for (const e of nearData(rnd, d, near)) {
    if (opts.length === 4) break;
    const r = e.findIndex(([, n], j) => n !== d[j][1]);
    if (r < 0 || opts.some((o) => o.label === listOf(e))) continue;
    opts.push({ label: listOf(e), pic: chart(e, how), ok: false, why: `This ${CHART[how]} shows ${of(e[r][1], NOUN[e[r][0]])}, but there should be ${of(d[r][1], NOUN[d[r][0]])}. ${check}` });
  }
  return pickOne(rnd, level, question, opts, extra);
}
const cardOf = (rnd: Rnd, d: Data): CountPic => card([shuffled(rnd, d.flatMap(([t, n]) => many(n, t)))], seedOf(rnd));
/** "Which tally marks show 8?" */
function tallyOfN(rnd: Rnd, level: Level, n: number): Question {
  const t = pick(rnd, VOTE), b = Math.floor(n / 5), r = n % 5;
  const why = b === 0 ? `${n} marks, no bundle.` : `${b === 1 ? "One bundle is" : `${b} bundles are`} ${5 * b}${r ? `, and ${r} more ${r === 1 ? "mark makes" : "marks make"} ${n}` : ""}.`;
  const opts: Opt[] = [{ label: String(n), pic: { kind: "tally", rows: [[t, n]] }, ok: true, why }];
  for (const k of shuffled(rnd, [n - 1, n + 1, n + 5, n - 5, n + 2, n - 2])) {
    if (opts.length === 4) break;
    if (k >= 1 && k <= 15) opts.push({ label: String(k), pic: { kind: "tally", rows: [[t, k]] }, ok: false, why: `These marks show ${k}. For ${n}: ${why[0].toLowerCase()}${why.slice(1)}` });
  }
  return pickOne(rnd, level, `Which tally marks show ${n}?`, opts, S);
}
const tallyFromCard = (rnd: Rnd, level: Level, d: Data) => chartPick(rnd, level, "Which tally chart shows the things on the card?", d, "tally", "Count each kind on the card.", { pic: cardOf(rnd, d) });
/** "Make a picture graph of the things on the card. How many pictures go in the coin row?" (a card above four graph answers
 * would leave the graphs too small to count on a phone: the card asks for one row instead) */
function rowFromCard(rnd: Rnd, level: Level, d: Data): Question {
  const r = int(rnd, 0, 2), [t, n] = d[r], why = `Count the ${pl(t)} on the card: ${n}. The ${NOUN[t][0]} row gets one picture for each.`;
  return make(level, `Make a picture graph of the things on the card. How many pictures go in the ${NOUN[t][0]} row?`, String(n),
    wrong3(rnd, n, [...d.filter((_, j) => j !== r).map(([u, m]) => [m, `${m} is the ${pl(u)}. ${why}`] as [number, string]), [total(d), `${total(d)} is every thing on the card. ${why}`]], why), `${n}. ${why}`, { pic: cardOf(rnd, d), ...S });
}
const fromWords = (rnd: Rnd, level: Level, d: Data, how: How) =>
  chartPick(rnd, level, `${pick(rnd, NAMES)} asked the class which thing each child likes best: ${chose(d)}. Which ${CHART[how]} is correct?`, d, how, "Read the numbers in the question again.", {});
/** "Which picture graph shows the same data as the tally chart?" (and the other ways round) */
const sameData = (rnd: Rnd, level: Level, d: Data, from: How, to: How) =>
  chartPick(rnd, level, to === "table" ? `Which table shows the same numbers as the ${CHART[from]}?` : `Which ${CHART[to]} shows the same data as the ${CHART[from]}?`, d, to, `Compare each row with the ${CHART[from]}.`, { pic: chart(d, from) });
/** Clues: "7 children chose lanterns. 2 fewer chose coins than lanterns. …" (the wrong answers include the clue read the wrong way round) */
function fromClues(rnd: Rnd, level: Level, d: Data, steps: 1 | 2): Question {
  const [[A, a], [B, b], [C, c]] = d, rel = (x: number, y: number, X: Thing, Y: Thing) => `${Math.abs(x - y)} ${x > y ? "more" : "fewer"} chose ${pl(X)} than ${pl(Y)}.`;
  const flip = (x: number, base: number) => base - (x - base);
  const q = steps === 1 ? `${a} children chose ${pl(A)} and ${c} chose ${pl(C)}. ${rel(b, a, B, A)} Which picture graph is correct?`
    : `${a} children chose ${pl(A)}. ${rel(b, a, B, A)} ${rel(c, b, C, B)} Which picture graph is correct?`;
  const near: Data[] = [[[A, a], [B, flip(b, a)], [C, c]], steps === 2 ? [[A, a], [B, b], [C, flip(c, b)]] : [[A, a], [B, b + 1], [C, c]]];
  const step = (x: number, base: number, X: Thing) => `${cap(pl(X))}: ${base} ${x > base ? "+" : "−"} ${Math.abs(x - base)} = ${x}.`;
  return chartPick(rnd, level, q, d, "graph", steps === 1 ? step(b, a, B) : `${step(b, a, B)} ${step(c, b, C)}`, {}, near);
}
/** "18 children chose in all: 7 chose lanterns and 5 chose coins; the rest chose stars. Which picture graph is correct?" */
function fromRest(rnd: Rnd, level: Level, d: Data): Question {
  const [[A, a], [B, b], [C, c]] = d, s = total(d);
  const near: Data[] = [[[A, a], [B, b], [C, c + 1]]];
  if (a + b !== c && a + b <= 12) near.unshift([[A, a], [B, b], [C, a + b]]); // the rest read as the two rows added
  return chartPick(rnd, level, `${s} children chose in all: ${a} chose ${pl(A)} and ${b} chose ${pl(B)}; the rest chose ${pl(C)}. Which picture graph is correct?`, d, "graph",
    `${cap(pl(C))}: ${s} − ${a} − ${b} = ${c}.`, {}, near);
}

const T6 = {
  whichTally: (rnd: Rnd): Question[] => six((i, level) => [() => tallyOfN(rnd, level, int(rnd, 3, 9)), () => tallyFromCard(rnd, level, data3(rnd, i)), () => tallyOfN(rnd, level, int(rnd, 10, 15)),
    () => fromWords(rnd, level, data3(rnd, i), "tally"), () => tallyFromCard(rnd, level, data3(rnd, i)), () => fromWords(rnd, level, data3(rnd, i), "tally")][i]()),
  tallyRead: (rnd: Rnd): Question[] => six((i, level) => { const d = data3(rnd, i);
    return [() => howMany(rnd, level, d, "tally", int(rnd, 0, 2)), () => howMany(rnd, level, d, "tally", int(rnd, 0, 2)), () => orQ(rnd, level, d, "tally"), () => allQ(rnd, level, d, "tally"),
      () => moreFewerQ(rnd, level, d, "tally", "more"), () => moreFewerQ(rnd, level, d, "tally", "fewer")][i](); }),
  makeGraph: (rnd: Rnd): Question[] => six((i, level) => { const d = data3(rnd, i); return i % 2 ? fromWords(rnd, level, d, "graph") : rowFromCard(rnd, level, d); }),
  ways: (rnd: Rnd): Question[] => six((i, level) => { const d = data3(rnd, i);
    // picture graphs as the question, never as the answers under a chart (they would be too small to count on a phone)
    return [() => sameData(rnd, level, d, "tally", "table"), () => sameData(rnd, level, d, "graph", "tally"), () => sameData(rnd, level, d, "graph", "table"), () => sameData(rnd, level, d, "tally", "table"),
      () => sameData(rnd, level, d, "graph", "tally"), () => sameData(rnd, level, d, "graph", "table")][i](); }),
  whichGraph: (rnd: Rnd): Question[] => six((i, level) => { const d = data3(rnd, i);
    return [() => fromWords(rnd, level, d, "graph"), () => fromClues(rnd, level, d, 1), () => fromClues(rnd, level, d, 1), () => fromRest(rnd, level, d), () => fromClues(rnd, level, d, 2), () => fromRest(rnd, level, d)][i](); }),
  graphRead: (rnd: Rnd): Question[] => six((i, level) => { const d = data3(rnd, i);
    return [() => howMany(rnd, level, d, "graph", int(rnd, 0, 2)), () => mostQ(rnd, level, d, "graph", "most"), () => allQ(rnd, level, d, "graph"), () => moreFewerQ(rnd, level, d, "graph", "more"),
      () => moreFewerQ(rnd, level, d, "graph", "fewer"), () => notQ(rnd, level, d, "graph")][i](); }),
  graphRead2: (rnd: Rnd): Question[] => six((i, level) => { const d = data3(rnd, i);
    return [() => orQ(rnd, level, d, "graph"), () => mostQ(rnd, level, d, "graph", "fewest"), () => trueQ(rnd, level, d, "graph"), () => equalQ(rnd, level, d, "graph"),
      () => thenQ(rnd, level, d, "graph"), () => togetherMoreQ(rnd, level, d, "graph")][i](); }),
  tallySolve: (rnd: Rnd): Question[] => six((i, level) => { const d = data3(rnd, i);
    return [() => allQ(rnd, level, d, "tally"), () => hiddenQ(rnd, level, d), () => notQ(rnd, level, d, "tally"), () => trueQ(rnd, level, d, "tally"),
      () => togetherMoreQ(rnd, level, d, "tally"), () => hiddenQ(rnd, level, d)][i](); }),
};

const TALLY: IntroPart = { heading: "Tally marks", text: "A tally chart has one row for each kind, with its picture at the start. Each mark is one. Four marks stand up and the fifth goes across them: that bundle is 5. Count 5 for each bundle, then on by ones." };
const PGRAPH: IntroPart = { heading: "Picture graphs", text: "A picture graph has one row for each kind: the picture at the start tells the kind, and each picture in the row is one. The rows line up, so the longest row is the most and the shortest is the fewest." };
const ASK: IntroPart = { heading: "Questions about data", text: "How many chose one kind: read its row. In all: add the three rows. How many more or fewer: take the smaller row from the bigger one. Did not choose a kind, or chose one of two kinds: add those rows." };
const MAKE: IntroPart = { heading: "Making a chart", text: "Sort the things by kind and count each kind. Then make one mark or one picture for each, in that kind's row. Check every row: it must show the number you counted." };
const WAYS: IntroPart = { heading: "Different ways", text: "The same data can be shown with tally marks, with pictures in a graph, or with numbers in a table. Two of them match when every kind has the same number in both." };
const CLUES: IntroPart = { heading: "Clues", text: "\"3 more than\" means add 3; \"3 fewer than\" means take 3 away. \"The rest\" means the total take away the rows you know. Work out each row, then find the graph with those numbers." };
const TWO: IntroPart = { heading: "Two steps", text: "Some questions need two steps. First add two rows, or add the new ones to a row; then compare. If a row is missing, take the rows you see away from the total." };
const exTally = ex("Shells: two bundles and 3 marks. Count 5, 10, then 11, 12, **13** shells.");
const exData = ex("13 children chose apples, 11 chose pears and 6 chose plums. In all 13 + 11 + 6 = **30**; 13 − 11 = 2 more chose apples than pears.");
const I6 = {
  whichTally: [TALLY, MAKE, exTally],
  tallyRead: [TALLY, ASK, exData],
  makeGraph: [PGRAPH, MAKE, ex("Shells, birds and apples on a card: count 13 shells, 11 birds and 6 apples. The shell row gets **13** pictures, the bird row 11 and the apple row 6.")],
  ways: [WAYS, TALLY, PGRAPH, ex("A tally chart with two bundles and 3 marks for shells, a graph with 13 shell pictures and a table with **13** for shells all match.")],
  whichGraph: [PGRAPH, CLUES, ex("11 chose pears, and 2 fewer chose plums than pears: 11 − 2 = **9** plums. 30 in all with 13 apples and 11 pears: the rest is 6.")],
  graphRead: [PGRAPH, ASK, exData],
  graphRead2: [PGRAPH, ASK, TWO, ex("13 apples, 11 pears, 6 plums. Apples and plums together: 13 + 6 = 19, which is **8** more than the pears.")],
  tallySolve: [TALLY, ASK, TWO, ex("30 children in all: apples 13 and pears 11 make 24, so **6** chose plums.")],
};

/** The chapters of Topic 6, in course order. */
export const CHAPTERS: GkChapter[] = [
  C("6.1.1", I6.whichTally, T6.whichTally),
  C("6.1.2", I6.tallyRead, T6.tallyRead),
  C("6.2.1", I6.makeGraph, T6.makeGraph),
  C("6.2.2", I6.ways, T6.ways),
  C("6.3.1", I6.whichGraph, T6.whichGraph),
  C("6.3.2", I6.graphRead, T6.graphRead),
  C("6.4.1", I6.graphRead2, T6.graphRead2),
  C("6.5.1", I6.tallySolve, T6.tallySolve),
];
