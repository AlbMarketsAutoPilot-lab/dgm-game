// Math mode M9, Kindergarten Topic 5 (split from src/math/gk.ts, audit T2: one file per Topic).
// ==== Topic 5: Classify and Count Data ====
import type { CountPic, LanternColor, Thing } from "../../render/art-count";
import type { IntroPart, Level, Question } from "../course";
import { cap, card, counting, countKind, countWrong, ex, four, type GkChapter, int, isAre, LC, make, many, NOUN, of, pick, type Rnd, seedOf, shuffled, slug, two } from "./shared";
import { has, howManyMore, MATCH, PAIRS, sentences, twoNums, type Words } from "./t02";
import { close, moreLess } from "./t04";

export type Opt = { label: string; pic: CountPic; ok: boolean; why: string };
/** A question whose 4 answers are pictures: one right (`ok`), each with what is wrong with it or why it is right. */
export function pickOne(rnd: Rnd, level: Level, question: string, opts: Opt[], extra: Partial<Question> = {}): Question {
  const right = opts.find((o) => o.ok)!, wrong = shuffled(rnd, opts.filter((o) => !o.ok)).slice(0, 3);
  if (wrong.length !== 3 || new Set(opts.map((o) => o.label)).size !== opts.length) throw new Error(`pickOne: ${question}`);
  return make(level, question, right.label, wrong.map((w) => [w.label, w.why]), `${right.label}. ${right.why}`, { optionPics: Object.fromEntries([right, ...wrong].map((o) => [o.label, o.pic])), ...extra });
}
export const an = (s: string) => (/^[aeiou]/.test(s) ? `an ${s}` : `a ${s}`);
const lanternOne = (c: LanternColor): CountPic => ({ kind: "strings", rows: [[c]] });
/** "a, b and c" */
const listing = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);
/** A line of lanterns where every color is together (sorted), and different mixed orders of the same lanterns. */
const sortedLine = (cs: LanternColor[], ns: number[]) => cs.flatMap((c, i) => many(ns[i], c) as LanternColor[]);
const isSorted = (line: string[]) => line.every((c, i) => i === 0 || c === line[i - 1] || !line.slice(0, i).includes(c));

/** "Which lantern belongs with these lanterns?" (the question's string: lanterns of one color). */
function belongsColor(rnd: Rnd, level: Level): Question {
  const [c, d, e] = shuffled(rnd, LC), n = int(rnd, 2, 4);
  const opt = (x: LanternColor): Opt => ({ label: an(`${x} lantern`), pic: lanternOne(x), ok: x === c, why: x === c ? `Like all the lanterns on the string, it is ${c}.` : `It is ${x}, and the lanterns on the string are ${c}. Look at the color.` });
  return pickOne(rnd, level, "Which lantern belongs with these lanterns?", [opt(c), opt(d), opt(e), { label: "a coin", pic: { kind: "one", t: "coin" }, ok: false, why: `A coin is not a lantern, and it is not ${c}.` }], { pic: { kind: "strings", rows: [many(n, c)] } });
}

/** "Which string is sorted by color?" (each color together on one string; the others mixed). */
function sortedString(rnd: Rnd, level: Level, colors: 2 | 3): Question {
  // enough lanterns that three different mixed orders exist: 2 colors, 2–3 of each; 3 colors, 1–2 of each and at least one 2
  const cs = shuffled(rnd, LC).slice(0, colors), ns = cs.map(() => (colors === 2 ? int(rnd, 2, 3) : int(rnd, 1, 2)));
  if (colors === 3 && !ns.includes(2)) ns[int(rnd, 0, 2)] = 2;
  const good = sortedLine(cs, ns), opts: Opt[] = [{ label: good.join(", "), pic: { kind: "strings", rows: [good] }, ok: true, why: `Each color is together: ${listing(cs.map((c) => `the ${c} lanterns`))}.` }];
  for (let k = 0; opts.length < 4 && k < 200; k++) {
    const mix = shuffled(rnd, good);
    if (isSorted(mix) || opts.some((o) => o.label === mix.join(", "))) continue;
    opts.push({ label: mix.join(", "), pic: { kind: "strings", rows: [mix] }, ok: false, why: "The colors are mixed on this string. Sorted by color means each color is together." });
  }
  // the voice clip was recorded as "…by colour" (same sound): its file keeps that name
  return pickOne(rnd, level, "Which string is sorted by color?", opts, { say: "q-which-string-is-sorted-by-colour" });
}

/** "Sort the lanterns by color. How many groups are there?" / "Sort the things. How many groups are there?" */
function groupsCount(rnd: Rnd, level: Level, pic: CountPic, names: string[], what: string): Question {
  const k = names.length, opts = four(rnd, k, 1, 5);
  return make(level, what === "lanterns" ? "Sort the lanterns by color. How many groups are there?" : "Sort the things. How many groups are there?", String(k),
    opts.filter((o) => o !== k).map((o) => [String(o), `There ${isAre(k)} ${k} ${what === "lanterns" ? (k === 1 ? "color" : "colors") : (k === 1 ? "kind" : "kinds")} here: ${listing(names)}. Each makes one group, so not ${o}.`]),
    `${k}. ${cap(listing(names))}: one group for each ${what === "lanterns" ? "color" : "kind"}.`, { pic, ...(what === "lanterns" ? { say: "q-sort-the-lanterns-by-colour-how-many-groups-are-there" } : {}) }); // clip recorded as "colour"
}

/** "Which one is the same as this one?" (by kind; or, `bySize`, the same shape and size). */
function sameAs(rnd: Rnd, level: Level, bySize: boolean): Question {
  const kinds: Thing[] = ["coin", "mooncake", "star", "heart", "circle", "square", "triangle"];
  const [t, u, v, w] = shuffled(rnd, kinds), big = rnd() < 0.5;
  const name = (x: Thing, b: boolean) => (bySize ? an(`${b ? "big" : "small"} ${NOUN[x][0]}`) : an(NOUN[x][0]));
  const opts: Opt[] = bySize
    ? [{ t, b: big }, { t, b: !big }, { t: u, b: big }, { t: v, b: !big }].map(({ t: x, b }) => ({ label: name(x, b), pic: { kind: "one", t: x, big: b }, ok: x === t && b === big,
      why: x === t && b === big ? `It is ${name(t, big).slice(2)}, like this one: the same shape and the same size.` : x === t ? `It is the same shape, but ${b ? "big" : "small"}: this one is ${big ? "big" : "small"}.` : `It is ${an(NOUN[x][0])}: a different shape.` }))
    : [t, u, v, w].map((x) => ({ label: name(x, true), pic: { kind: "one", t: x }, ok: x === t, why: x === t ? `It is ${an(NOUN[t][0])}, like this one.` : `It is ${an(NOUN[x][0])}, and this one is ${an(NOUN[t][0])}.` }));
  return pickOne(rnd, level, bySize ? "Which one is the same shape and size as this one?" : "Which one is the same as this one?", opts, { pic: { kind: "one", t, big: bySize ? big : true } });
}

/** "Which group has things that are all the same?" / "Which group has one thing that is different?" */
function sameGroups(rnd: Rnd, level: Level, want: "same" | "different", n: number): Question {
  const kinds: Thing[] = shuffled(rnd, ["coin", "mooncake", "star", "heart", "circle", "square"]);
  const say = (list: Thing[]) => { const a = list[0], k = list.filter((x) => x === a).length, b = list.find((x) => x !== a); return b ? `${of(k, NOUN[a])} and ${of(n - k, NOUN[b])}` : of(n, NOUN[a]); };
  const opts: Opt[] = kinds.slice(0, 4).map((t, i) => {
    const odd = want === "same" ? i !== 0 : i === 0;
    const list: Thing[] = odd ? shuffled(rnd, [...many(n - 1, t), kinds[(i + 4) % 6]]) : many(n, t);
    const label = say(list), ok = i === 0;
    return { label, pic: card([list]), ok, why: odd ? (ok ? `One thing is different: ${an(NOUN[list.find((x) => x !== t) ?? t][0])} among the ${NOUN[t][1]}.` : `One thing here is different from the others.`)
      : (ok ? `All the things are ${NOUN[t][1]}: they are all the same.` : `All the things here are the same: none is different.`) };
  });
  // put the label in a canonical order (the most common kind first)
  return pickOne(rnd, level, want === "same" ? "Which group has things that are all the same?" : "Which group has one thing that is different?", opts.map((o) => {
    const p = o.pic as { rows: Thing[][] }, list = p.rows[0], t = [...list].sort((a, b) => list.filter((x) => x === b).length - list.filter((x) => x === a).length)[0], b = list.find((x) => x !== t);
    return { ...o, label: b ? `${of(n - 1, NOUN[t])} and 1 ${NOUN[b][0]}` : of(n, NOUN[t]) };
  }));
}

/** "Which one belongs with the coins?" (A group of one kind; answers: one thing each). */
function belongsKind(rnd: Rnd, level: Level, t: Thing, from: Thing[], hint: string, question: string): Question {
  const others3 = shuffled(rnd, from.filter((x) => x !== t)).slice(0, 3);
  const opts: Opt[] = [t, ...others3].map((x) => ({ label: an(NOUN[x][0]), pic: { kind: "one", t: x }, ok: x === t, why: x === t ? `It is ${an(NOUN[t][0])}, like all the others.` : `It is ${an(NOUN[x][0])}, not ${an(NOUN[t][0])}. ${hint}` }));
  return pickOne(rnd, level, question, opts, { pic: card([many(int(rnd, 3, 4), t)]) });
}

/** "Which picture is sorted into two groups?": the top row one kind, the bottom row the other kind. */
function sortedRows(rnd: Rnd, level: Level, tA: Thing, tB: Thing, question: string): Question {
  const a = int(rnd, 2, 4), b = int(rnd, 2, 4), all = [...many(a, tA), ...many(b, tB)] as Thing[];
  const say = (row: Thing[]) => listing([tA, tB].filter((t) => row.includes(t)).map((t) => of(row.filter((x) => x === t).length, NOUN[t])));
  const opts: Opt[] = [{ label: `Top: ${say(many(a, tA))}. Bottom: ${say(many(b, tB))}.`, pic: { kind: "pair", top: many(a, tA), bottom: many(b, tB), match: false }, ok: true, why: `The ${NOUN[tA][1]} are together on top and the ${NOUN[tB][1]} together below: two groups.` }];
  for (let k = 0; opts.length < 4 && k < 300; k++) {
    const mix = shuffled(rnd, all), cut = int(rnd, 1, all.length - 1), top = mix.slice(0, cut), bottom = mix.slice(cut);
    if (new Set(top).size === 1 && new Set(bottom).size === 1) continue;
    const label = `Top: ${say(top)}. Bottom: ${say(bottom)}.`;
    if (opts.some((o) => o.label === label)) continue;
    opts.push({ label, pic: { kind: "pair", top, bottom, match: false }, ok: false, why: "The two kinds are mixed in a row: they are not sorted into two groups." });
  }
  return pickOne(rnd, level, question, opts);
}

/** "Which group has the most?" / "… the fewest?" (three kinds mixed on a card, each a different number). */
function mostFewest(rnd: Rnd, level: Level, which: "most" | "fewest"): Question {
  const ks = shuffled(rnd, ["coin", "mooncake", "star", "heart", "circle"] as Thing[]).slice(0, 3), ns = shuffled(rnd, [int(rnd, 1, 2), int(rnd, 3, 4), int(rnd, 5, 6)]);
  const best = which === "most" ? Math.max(...ns) : Math.min(...ns), bi = ns.indexOf(best);
  const count = ks.map((t, i) => of(ns[i], NOUN[t])).join(", ");
  const opts = ks.map((t, i) => [`the ${NOUN[t][1]}`, i === bi ? "" : `There ${isAre(ns[i])} ${of(ns[i], NOUN[t])}, but the ${NOUN[ks[bi]][1]} are ${which === "most" ? "more" : "fewer"}. Count each group: ${count}.`] as [string, string]);
  const right = opts[bi][0];
  return make(level, `Sort the things. Which group has the ${which}?`, right, [...opts.filter((_, i) => i !== bi), ["they all have the same number", `The groups are not the same: ${count}.`]],
    `${right}. Count each group: ${count}. ${best} is the ${which === "most" ? "greatest" : "least"} number.`, { pic: card([shuffled(rnd, ks.flatMap((t, i) => many(ns[i], t)))], seedOf(rnd)) });
}

/** The Venn diagram: stars in the left ring, big shapes in the right ring, big stars in both. */
const VENN_Q: Record<string, [string, (c: Record<string, number>) => number, string, string]> = {
  left: ["How many shapes are in the left ring?", (c) => c.left + c.both, "The left ring holds every star, small and big: count all the shapes inside it", "all the shapes in the left ring"],
  right: ["How many shapes are in the right ring?", (c) => c.right + c.both, "The right ring holds every big shape: count all the shapes inside it", "all the shapes in the right ring"],
  both: ["How many shapes are in both rings?", (c) => c.both, "Both rings hold the shapes in the middle, where the rings meet: the big stars", "the shapes in both rings"],
  out: ["How many shapes are outside the rings?", (c) => c.out, "Outside the rings are the small shapes that are not stars", "the shapes outside the rings"],
  leftOnly: ["How many shapes are only in the left ring?", (c) => c.left, "Only in the left ring are the small stars, not where the rings meet", "the shapes only in the left ring"],
  rightOnly: ["How many shapes are only in the right ring?", (c) => c.right, "Only in the right ring are the big shapes that are not stars", "the shapes only in the right ring"],
};
function vennQ(rnd: Rnd, level: Level, which: keyof typeof VENN_Q): Question {
  const c: Record<string, number> = { left: int(rnd, 0, 3), both: int(rnd, 1, 3), right: int(rnd, 0, 3), out: int(rnd, 0, 3) };
  if (which === "out" && c.out === 0) c.out = int(rnd, 1, 3);
  const others4: Thing[] = ["circle", "square", "heart", "triangle"];
  const items = shuffled(rnd, [...Array.from({ length: c.left }, () => ({ t: "star" as Thing, big: false })), ...Array.from({ length: c.both }, () => ({ t: "star" as Thing, big: true })),
    ...Array.from({ length: c.right }, () => ({ t: pick(rnd, others4), big: true })), ...Array.from({ length: c.out }, () => ({ t: pick(rnd, others4), big: false }))]);
  const [q, f, why] = VENN_Q[which], n = f(c), opts = four(rnd, n, 0, 9);
  return make(level, `The left ring is for stars. The right ring is for big shapes. ${q}`, String(n), opts.filter((o) => o !== n).map((o) => {
    const other = Object.entries(VENN_Q).find(([k, v]) => k !== which && v[1](c) === o);
    return [String(o), other ? `${o} is ${other[1][3]}. ${why}.` : `Count again. ${why}.`];
  }), `${n}. ${why}: there ${isAre(n)} ${n}.`, { pic: { kind: "venn", items } });
}

/** Picture graph questions: count a row, compare the rows, how many more. */
const graphOf = (rows: [Thing, number][]): CountPic => ({ kind: "graph", rows });
function graphCount(rnd: Rnd, level: Level, tA: Thing, tB: Thing, a: number, b: number, which: 0 | 1): Question {
  const t = which ? tB : tA, n = which ? b : a, opts = four(rnd, n, 0, 9);
  return make(level, `Look at the picture graph. How many ${NOUN[t][1]} are there?`, String(n), opts.filter((o) => o !== n).map((o) => [String(o),
    o === (which ? a : b) ? `${o} is the other row. Find the row that starts with ${an(NOUN[t][0])}.` : countWrong(NOUN[t], n, o)]),
  `${n}. In the row that starts with ${an(NOUN[t][0])}, count the pictures: ${counting(n)}.`, { pic: graphOf([[tA, a], [tB, b]]) });
}
function graphSentences(rnd: Rnd, level: Level, tA: Thing, tB: Thing, a: number, b: number, words: Words): Question {
  const q = sentences(rnd, level, tA, tB, a, b, "count", words);
  return { ...q, question: "Look at the picture graph. Which sentence is true?", say: slug("Look at the picture graph. Which sentence is true?"), pic: graphOf([[tA, a], [tB, b]]),
    wrong: q.wrong.map((w) => ({ ...w, text: w.text.replace("Count them:", "In the graph:") })), right: q.right.replace("Count them:", "In the graph:") };
}
function graphMore(rnd: Rnd, level: Level, tA: Thing, tB: Thing, a: number, b: number, kind: "more" | "fewer"): Question {
  const A = NOUN[tA], B = NOUN[tB], d = Math.abs(a - b), big = a > b ? A : B, small = a > b ? B : A, asked = kind === "more" ? big : small, than = kind === "more" ? small : big;
  const opts = four(rnd, d, 0, 6), why = `The two rows line up: ${of(d, big)} in the ${big[0]} row ${has(d)} nothing below or above ${d === 1 ? "it" : "them"}.`;
  return make(level, `Look at the picture graph. How many ${kind} ${asked[1]} are there than ${than[1]}?`, String(d), opts.filter((o) => o !== d).map((o) => [String(o),
    o === Math.max(a, b) ? `${o} is all the ${big[1]}. ${why}` : o === Math.min(a, b) ? `${o} is all the ${small[1]}. ${why}` : `Not ${o}. ${why}`]),
  `${d}. ${why}`, { pic: graphOf([[tA, a], [tB, b]]) });
}
/** "Which picture graph shows these things?" (the things mixed on a card; answers: four graphs). */
function rightGraph(rnd: Rnd, level: Level, tA: Thing, tB: Thing, a: number, b: number, near: boolean): Question {
  const A = NOUN[tA], B = NOUN[tB], say = (x: number, y: number) => `${of(x, A)} and ${of(y, B)}`;
  const cand: [number, number][] = near ? [[a + 1, b], [a, b - 1], [a - 1, b], [a, b + 1], [b, a]] : [[b, a], [a + 2, b], [a, b - 2], [a - 1, b + 1], [a + 1, b - 1]];
  const opts: Opt[] = [{ label: say(a, b), pic: graphOf([[tA, a], [tB, b]]), ok: true, why: `Count each kind on the card: ${say(a, b)}. Each row of this graph shows the same number.` }];
  for (const [x, y] of shuffled(rnd, cand)) {
    if (opts.length === 4) break;
    if (x < 1 || y < 1 || x > 8 || y > 8 || opts.some((o) => o.label === say(x, y))) continue;
    opts.push({ label: say(x, y), pic: graphOf([[tA, x], [tB, y]]), ok: false, why: `This graph shows ${say(x, y)}, but the card has ${say(a, b)}.` });
  }
  return pickOne(rnd, level, "Which picture graph shows these things?", opts, { pic: card([shuffled(rnd, [...many(a, tA), ...many(b, tB)])], seedOf(rnd)) });
}

const SHAPES5: Thing[] = ["coin", "mooncake", "star", "heart", "circle", "square"];
const T5 = {
  color: (rnd: Rnd): Question[] => {
    const [t1, , t3] = shuffled(rnd, LC), r = int(rnd, 2, 4), o = int(rnd, 1, 6 - r), other = pick(rnd, LC.filter((c) => c !== t1));
    const cs = shuffled(rnd, LC).slice(0, int(rnd, 2, 3)), line = shuffled(rnd, cs.flatMap((c) => many(int(rnd, 1, 2), c) as LanternColor[]));
    const r2 = int(rnd, 2, 4), o2 = int(rnd, 1, 2), otherC = pick(rnd, LC.filter((c) => c !== t3));
    let rows: LanternColor[][];
    do { const all = shuffled(rnd, [...many(r2, t3), ...many(o2, otherC)] as LanternColor[]), cut = int(rnd, 1, all.length - 1); rows = [all.slice(0, cut), all.slice(cut)]; }
    while (!rows.every((x) => x.length <= 4) || rows[0].filter((c) => c === t3).length < 1 || rows[1].filter((c) => c === t3).length < 1);
    const top = rows[0].filter((c) => c === t3).length;
    return [belongsColor(rnd, "easy"),
      countKind(rnd, "easy", `How many ${t1} lanterns are there?`, [`${t1} lantern`, `${t1} lanterns`], "lanterns", r, [{ noun: [`${other} lantern`, `${other} lanterns`], n: o }], { kind: "strings", rows: [shuffled(rnd, [...many(r, t1), ...many(o, other)] as LanternColor[])] }, 1, 6),
      sortedString(rnd, "medium", 2), groupsCount(rnd, "medium", { kind: "strings", rows: [line] }, LC.filter((c) => cs.includes(c)), "lanterns"),
      countKind(rnd, "hard", `How many ${t3} lanterns are there?`, [`${t3} lantern`, `${t3} lanterns`], "lanterns", r2, [{ noun: [`${otherC} lantern`, `${otherC} lanterns`], n: o2 }], { kind: "strings", rows }, 1, 6, [top, r2 - top], "string"),
      sortedString(rnd, "hard", 3)];
  },
  same: (rnd: Rnd): Question[] => [sameAs(rnd, "easy", false), sameAs(rnd, "easy", false), sameGroups(rnd, "medium", "same", 3), sameGroups(rnd, "medium", "different", 3),
    sameAs(rnd, "hard", true), sameGroups(rnd, "hard", "different", 4)],
  twoGroups: (rnd: Rnd): Question[] => {
    const [p1, p2, p3] = shuffled(rnd, PAIRS), [r, o] = [int(rnd, 2, 5), int(rnd, 1, 4)], [m, k] = moreLess(rnd, 2, 7);
    return [countKind(rnd, "easy", `Sort the things into ${NOUN[p1[0]][1]} and ${NOUN[p1[1]][1]}. How many ${NOUN[p1[0]][1]} are there?`, NOUN[p1[0]], "things", r, [{ noun: NOUN[p1[1]], n: o }], card([shuffled(rnd, [...many(r, p1[0]), ...many(o, p1[1])])], seedOf(rnd)), 1, 9),
      belongsKind(rnd, "easy", p2[0], SHAPES5, "Look at its shape.", `Which one belongs with the ${NOUN[p2[0]][1]}?`),
      sentences(rnd, "medium", ...p3, ...close(rnd, 2, 6), "mixed", "more"), sortedRows(rnd, "medium", ...p1, "Which picture is sorted into two groups?"),
      howManyMore(rnd, "hard", ...p2, m, k, "more", "mixed"), sentences(rnd, "hard", ...p3, ...twoNums(rnd, 2, 6, true), "mixed", "greater")];
  },
  buttons: (rnd: Rnd): Question[] => {
    const [r, o] = [int(rnd, 2, 5), int(rnd, 1, 4)], [r2, o2] = [int(rnd, 2, 5), int(rnd, 1, 4)], [m, k] = moreLess(rnd, 2, 7);
    const mix = (x: number, y: number) => card([shuffled(rnd, [...many(x, "button4"), ...many(y, "button2")] as Thing[])], seedOf(rnd));
    return [countKind(rnd, "easy", "How many buttons with 4 holes are there?", NOUN.button4, "buttons", r, [{ noun: NOUN.button2, n: o }], mix(r, o), 1, 9),
      belongsKind(rnd, "easy", pick(rnd, ["button2", "button4"] as Thing[]), ["button2", "button4", "coin", "mooncake"], "Count its holes.", "Which button belongs with these buttons?"),
      sentences(rnd, "medium", "button2", "button4", ...close(rnd, 2, 6), "mixed", "more"),
      countKind(rnd, "medium", "How many buttons with 2 holes are there?", NOUN.button2, "buttons", r2, [{ noun: NOUN.button4, n: o2 }], mix(o2, r2), 1, 9),
      howManyMore(rnd, "hard", "button4", "button2", m, k, "more", "mixed"), sortedRows(rnd, "hard", "button2", "button4", "Which picture is sorted by holes?")];
  },
  sortCount: (rnd: Rnd): Question[] => {
    const ks = shuffled(rnd, SHAPES5).slice(0, 3) as Thing[], ns = ks.map(() => int(rnd, 1, 4)), pic = card([shuffled(rnd, ks.flatMap((t, i) => many(ns[i], t)))], seedOf(rnd));
    const k2 = shuffled(rnd, SHAPES5).slice(0, int(rnd, 2, 3)) as Thing[], pic2 = card([shuffled(rnd, k2.flatMap((t) => many(int(rnd, 1, 3), t)))], seedOf(rnd));
    const [p1] = shuffled(rnd, PAIRS), [m, k] = moreLess(rnd, 2, 6);
    const kindQ = (i: number, level: Level) => countKind(rnd, level, `Sort the things. How many ${NOUN[ks[i]][1]} are there?`, NOUN[ks[i]], "things", ns[i], ks.filter((_, j) => j !== i).map((t, j) => ({ noun: NOUN[t], n: ns.filter((_, x) => x !== i)[j] })), pic, 1, 9);
    return [kindQ(0, "easy"), kindQ(1, "easy"), groupsCount(rnd, "medium", pic2, k2.map((t) => NOUN[t][1]), "things"), mostFewest(rnd, "medium", "most"),
      mostFewest(rnd, "hard", "fewest"), howManyMore(rnd, "hard", ...p1, m, k, "more", "mixed")];
  },
  venn: (rnd: Rnd): Question[] => [vennQ(rnd, "easy", "left"), vennQ(rnd, "easy", "right"), vennQ(rnd, "medium", "both"), vennQ(rnd, "medium", "out"), vennQ(rnd, "hard", "leftOnly"), vennQ(rnd, "hard", "rightOnly")],
  compare: (rnd: Rnd): Question[] => {
    const [p1, p2, p3] = shuffled(rnd, PAIRS), [m, k] = moreLess(rnd, 2, 7), [r, o] = [int(rnd, 2, 5), int(rnd, 1, 4)];
    return [countKind(rnd, "easy", `How many ${NOUN[p1[0]][1]} are there?`, NOUN[p1[0]], "things", r, [{ noun: NOUN[p1[1]], n: o }], card([shuffled(rnd, [...many(r, p1[0]), ...many(o, p1[1])])], seedOf(rnd)), 1, 9),
      sentences(rnd, "easy", ...p2, ...close(rnd, 1, 5), "mixed", "more"), mostFewest(rnd, "medium", "most"), sentences(rnd, "medium", ...p3, ...twoNums(rnd, 2, 6, true), "mixed", "greater"),
      howManyMore(rnd, "hard", ...p1, m, k, "more", "mixed"), mostFewest(rnd, "hard", "fewest")];
  },
  graph: (rnd: Rnd): Question[] => {
    const [p1, p2, p3] = shuffled(rnd, PAIRS), [a, b] = two(rnd, 1, 7), [c, d] = twoNums(rnd, 2, 7, true), [e, f] = close(rnd, 1, 8), [g, h] = close(rnd, 1, 8);
    return [graphCount(rnd, "easy", ...p1, a, b, 0), graphCount(rnd, "easy", ...p1, a, b, 1), graphSentences(rnd, "medium", ...p2, c, d, "more"), graphSentences(rnd, "medium", ...p3, ...two(rnd, 2, 8), "greater"),
      graphMore(rnd, "hard", ...p2, e, f, "more"), graphMore(rnd, "hard", ...p3, g, h, "fewer")];
  },
  rightGraph: (rnd: Rnd): Question[] => {
    const ps = shuffled(rnd, PAIRS);
    return [rightGraph(rnd, "easy", ...ps[0], int(rnd, 2, 4), int(rnd, 2, 4), false), rightGraph(rnd, "easy", ...ps[1], int(rnd, 2, 5), int(rnd, 2, 5), false),
      rightGraph(rnd, "medium", ...ps[2], int(rnd, 2, 6), int(rnd, 2, 6), true), rightGraph(rnd, "medium", ...ps[3], int(rnd, 3, 6), int(rnd, 2, 6), true),
      rightGraph(rnd, "hard", ...ps[4], int(rnd, 3, 7), int(rnd, 3, 7), true), rightGraph(rnd, "hard", ...ps[5], int(rnd, 4, 7), int(rnd, 4, 7), true)];
  },
};

const SORT: IntroPart = { heading: "Sorting", text: "To sort, put things that are alike in the same group: the same color, the same kind, the same size, or the same number of holes. Each group holds only one kind." };
const I5 = {
  color: [SORT, { heading: "Sorted by color", text: "A line is sorted by color when each color is together. Each color makes one group. Lanterns of each color also have their own shape." }, ex("Shells in a line: white, white, pink, pink. The white shells are together and the pink shells are together, so they are **sorted**.")],
  same: [{ heading: "Same and different", text: "Things are the same when they have the same kind, shape and size. A group is all the same when no thing in it is different. Look at the kind, then at the size." }, ex("Two apples and a bird: the bird is **different**.")],
  twoGroups: [SORT, { heading: "Two groups", text: "Two kinds mixed together sort into two groups. Count each group, then compare them." }, MATCH, ex("Apples and birds: put the apples in one group and the birds in another. That is **2** groups.")],
  buttons: [SORT, { heading: "Buttons", text: "Buttons can have 2 holes or 4 holes. Count the holes of each button to know its group. Its color does not matter here." }, ex("A shirt button with 4 holes goes in the group of buttons with **4** holes.")],
  sortCount: [SORT, { heading: "Count each group", text: "After sorting, count each group. The group with the greatest number has the most; the group with the least number has the fewest." }, ex("Shells: 2 white, 5 pink, 3 gray. The pink shells are the **most**.")],
  venn: [{ heading: "Two rings", text: "The left ring is for stars, and the right ring is for big shapes. A big star belongs to both, so it sits where the rings meet. Shapes that are neither stay outside." }, { heading: "Counting in rings", text: "Everything inside a ring belongs to it, the middle too. \"Only in the left ring\" leaves out the middle." }, ex("A small apple is not big: it stays **outside** a ring for big things.")],
  compare: [SORT, { heading: "Compare the groups", text: "Count each group. A greater number means more; a smaller number means fewer. The greatest is the most, the least is the fewest." }, ex("4 apples and 2 birds: there are **more** apples.")],
  graph: [{ heading: "Picture graphs", text: "A picture graph has one row for each kind: the picture at the start of the row tells the kind. Count the pictures in a row to know how many." }, { heading: "Comparing rows", text: "The pictures line up in columns. The row that goes further has more; the pictures with nothing beside them in the other row show how many more." }, ex("A row of 4 apples and a row of 2 birds: the apple row goes further, so there are **2** more apples.")],
  rightGraph: [{ heading: "Checking a graph", text: "Count each kind of thing on the card. A picture graph is right when each of its rows shows the same number as you counted for that kind." }, ex("3 apples and 2 birds: the right graph has **3** in the apple row and 2 in the bird row.")],
};

/** The chapters of Topic 5, in course order. */
export const CHAPTERS: GkChapter[] = [
  { id: "gk-5.1.1", intro: I5.color, quiz: T5.color },
  { id: "gk-5.1.2", intro: I5.same, quiz: T5.same },
  { id: "gk-5.1.3", intro: I5.twoGroups, quiz: T5.twoGroups },
  { id: "gk-5.1.4", intro: I5.buttons, quiz: T5.buttons },
  { id: "gk-5.2.1", intro: I5.sortCount, quiz: T5.sortCount },
  { id: "gk-5.2.2", intro: I5.venn, quiz: T5.venn },
  { id: "gk-5.3.1", intro: I5.compare, quiz: T5.compare },
  { id: "gk-5.3.2", intro: I5.graph, quiz: T5.graph },
  { id: "gk-5.4.1", intro: I5.rightGraph, quiz: T5.rightGraph },
];
