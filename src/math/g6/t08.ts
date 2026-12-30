// Math mode M9, Grade 6 Topic 8
// ==== Topic 8: Display, Describe, and Summarize Data (Common Core 6.SP.A.1-3, 6.SP.B.4-5). Grade 5 Topic 10 reads and makes line
// plots and frequency tables, with groups and equal shares. Topic 8 goes on: statistical questions; dot plots with percents and
// ratios; mean, median, mode and range from lists, tables and backward, and what one changed number does to them; quartiles, box
// plots, percents of the data in their parts; relative frequencies, groups, histograms and what they cannot tell; mean absolute
// deviation and interquartile range; which measures fit, outliers, and the shape of a distribution. Quartiles: with an odd
// count of numbers the median belongs to neither half. Metric and US in the chapters with lengths and weights. ====
import { type GkChapter, int, pick, type Rnd, shuffled } from "../gk";
import type { Question } from "../course";
import type { DPlot, Hist } from "../../render/art-stat";
import { D, form, gcd, type Gen, I, makers, re, type TCand, u, who, X } from "./shared";
import { M, tq as tq0 } from "./expr";
import { cap, F, half, isInt, type NC, nu, Q6 } from "./t05";

/** an answer that is a question keeps its question mark, without a period after it */
const tq: typeof tq0 = (...a) => { const q = tq0(...a); return a[2].endsWith("?") ? { ...q, right: q.right.replace("?. ", "? ") } : q; };

// ---- numbers of a data set ----
type Ex = Partial<Question>;
type L = number[];
const sum = (l: L) => l.reduce((a, b) => a + b, 0), srt = (l: L) => [...l].sort((a, b) => a - b), mean = (l: L) => sum(l) / l.length, abs = Math.abs;
const mid = (s: L) => (s[(s.length - 1) >> 1] + s[s.length >> 1]) / 2, med = (l: L) => mid(srt(l)), span = (l: L) => Math.max(...l) - Math.min(...l);
const halves = (l: L): [L, L] => { const s = srt(l), k = s.length >> 1; return [s.slice(0, k), s.slice(-k)]; };
const Q1 = (l: L) => mid(halves(l)[0]), Q3 = (l: L) => mid(halves(l)[1]), five = (l: L): L => { const s = srt(l); return [s[0], Q1(l), mid(s), Q3(l), s[s.length - 1]]; };
/** the quartiles of the other custom, with the median in both halves: never offered as a mistake */
const other = (l: L): L => { const s = srt(l), k = (s.length + 1) >> 1; return [mid(s.slice(0, k)), mid(s.slice(-k))]; };
const cnt = (l: L, v: number) => l.filter((x) => x === v).length, uniq = (l: L) => [...new Set(l)];
/** the number that comes most often, if there is only one */
const mode = (l: L): number | undefined => { const c = uniq(l).map((v) => [cnt(l, v), v]).sort((a, b) => b[0] - a[0]); return c[0][0] > 1 && c[0][0] > (c[1]?.[0] ?? 0) ? c[0][1] : undefined; };
const devs = (l: L) => l.map((x) => abs(x - mean(l))), mad = (l: L) => mean(devs(l));
const one = (...v: L) => v.every((x) => isInt(x * 10)), J = (l: L) => l.map(F).join(", "), and = (l: L) => `${J(l.slice(0, -1))}, and ${F(l[l.length - 1])}`;
const list = (r: Rnd, n: number, lo: number, hi: number) => Array.from({ length: n }, () => int(r, lo, hi));
/** different whole numbers between lo and hi, in order */
const ladder = (r: Rnd, n: number, lo: number, hi: number, gap = 1): L => re(() => { const s = srt(list(r, n, lo, hi)); return s.every((x, i) => !i || x - s[i - 1] >= gap) ? s : undefined; });

// ---- the work, written out ----
const add = (l: L) => l.map(F).join(" + ");
const meanW = (l: L) => `${add(l)} = ${F(sum(l))}, and ${F(sum(l))} ${D} ${l.length} = ${F(mean(l))}.`;
const midW = (s: L) => (s.length % 2 ? `the middle number is ${F(mid(s))}` : s[s.length / 2 - 1] === s[s.length / 2] ? `the two middle numbers are both ${F(mid(s))}` : `the two middle numbers give (${F(s[s.length / 2 - 1])} + ${F(s[s.length / 2])}) ${D} 2 = ${F(mid(s))}`);
const medW = (l: L) => `In order: ${J(srt(l))}. ${cap(midW(srt(l)))}.`;
const quW = (l: L, up: boolean) => `In order: ${J(srt(l))}. In the ${up ? "upper" : "lower"} half, ${J(halves(l)[up ? 1 : 0])}, ${midW(halves(l)[up ? 1 : 0])}.`;
const minus = (a: number, b: number) => `${F(a)} ${M} ${F(b)} = ${F(a - b)}`;

// ---- what the data are about ----
/** the text under a picture, the head of a list, the things counted (one, many), what is measured, the verb, the numbers */
type Cx = { t: string; h: string; e: string; es: string; o: string; v: string; lo: number; hi: number };
const cx = (t: string, h: string, e: string, es: string, o: string, lo: number, hi: number, v = "have"): Cx => ({ t, h, e, es, o, v, lo, hi });
const SMALL = [cx("Eggs in a nest", "Eggs in each nest", "nest", "nests", "eggs", 2, 9), cx("Peas in a pod", "Peas in each pod", "pod", "pods", "peas", 3, 11), cx("Letters in a name", "Letters in each name", "name", "names", "letters", 3, 11), cx("Goals in a match", "Goals in each match", "match", "matches", "goals", 1, 9), cx("Chairs at a table", "Chairs at each table", "table", "tables", "chairs", 2, 10)];
const BIG = [cx("Points in a game", "Points in each game", "game", "games", "points", 8, 60), cx("Emails in a day", "Emails each day", "day", "days", "emails", 6, 58), cx("Push-ups of a student", "Push-ups of each student", "student", "students", "push-ups", 7, 55), cx("Pages in a chapter", "Pages in each chapter", "chapter", "chapters", "pages", 6, 50), cx("Songs on a playlist", "Songs on each playlist", "playlist", "playlists", "songs", 9, 60)];
const UNIT = () => { const s = u("cm", "in."), l = u("centimeters", "inches"), k = u("kg", "lb"), g = u("kilograms", "pounds"), m = u("m", "yd"), n = u("meters", "yards"); return [cx(`Length of a fish (${s})`, `Lengths of fish, in ${l}`, "fish", "fish", l, 9, 60, "measure"), cx(`Height of a plant (${s})`, `Heights of plants, in ${l}`, "plant", "plants", l, 8, 60, "measure"), cx(`Weight of a parcel (${k})`, `Weights of parcels, in ${g}`, "parcel", "parcels", g, 6, 50, "weigh"), cx(`Length of a rope (${m})`, `Lengths of ropes, in ${n}`, "rope", "ropes", n, 7, 55, "measure")]; };
const big = (r: Rnd) => pick(r, BIG), sml = (r: Rnd) => pick(r, SMALL), unt = (r: Rnd) => pick(r, UNIT());
/** a chapter with units: two of three questions have one */
const mix = (r: Rnd) => (int(r, 0, 2) ? unt(r) : big(r));

// ---- dot plots ----
/** numbers over a short line: `k` numbers wide, n dots, at most 5 dots high; both ends have a dot */
const dots = (r: Rnd, c: Cx, k: number, n: number, ok: (x: L) => boolean = () => true): { from: number; xs: L; x: L } => re(() => {
  const from = int(r, c.lo, Math.max(c.lo, Math.min(c.hi, c.hi > 12 ? 40 : c.hi) - k + 1)), xs = Array.from({ length: k }, () => 0);
  for (let i = 0; i < n; i++) xs[int(r, 0, k - 1)]++;
  const x = xs.flatMap((f, i) => Array.from({ length: f }, () => from + i));
  return xs[0] && xs[k - 1] && Math.max(...xs) <= 5 && ok(x) ? { from, xs, x } : undefined;
});
const dp = (P: { from: number; xs: L }, c?: Cx, miss?: number): DPlot => ({ kind: "dplot", from: P.from, xs: P.xs, ...(c ? { t: c.t } : {}), ...(miss === undefined ? {} : { miss }) });
/** the numbers of a dot plot, written out */
const say = (P: { x: L }) => `The dots stand for ${J(P.x)}.`;
const OPS = [["more than", (a: number, b: number) => a > b], ["fewer than", (a: number, b: number) => a < b], ["at least", (a: number, b: number) => a >= b], ["at most", (a: number, b: number) => a <= b]] as [string, (a: number, b: number) => boolean][];
const word = (n: number, c: Cx) => `${n} ${n === 1 ? c.e : c.es}`;

// ======================= 8.1.1: statistical questions =======================
/** a statistical question, three with one answer, and what the first asks about one person or thing */
const SQ: [string, string, string, string][] = [
  ["How old are the players on the team?", "How old is the captain of the team?", "How many players are on the team?", "In which year did the team play its first match?"],
  ["How long do the students in my class sleep?", "How long did I sleep last night?", "How many students are in my class this year?", "At what time did I get up this morning?"],
  ["How many pages do the books in our library have?", "How many pages does this book have?", "How many books did I borrow from the library?", "Who wrote the oldest book in our library?"],
  ["How much do the dogs in our town weigh?", "How much does my dog weigh?", "How much does one bag of dog food weigh?", "What is the name of the dog next door?"],
  ["How far do the students in our school walk to school?", "How far is it from my home to school?", "In which street of our town is our school?", "How many doors does our school building have?"],
  ["How many pets do the families in our street have?", "How many pets does my family have?", "How many houses are there in our street?", "How long is our street from end to end?"],
  ["How much do the visitors of the zoo spend?", "How much does one ticket for the zoo cost?", "How many lions live in the zoo this year?", "At what time does the zoo open today?"],
  ["How many texts do sixth graders send in a day?", "How many texts did I send today?", "What is the phone number of our school?", "How much did my phone cost in the store?"],
  ["How tall are the sunflowers in the garden?", "How tall is the oldest tree in the garden?", "How many roses grow in the garden?", "Who planted the oldest tree in the garden?"],
  ["How many goals do the teams of our league score?", "How many goals did we score yesterday?", "How many teams play in our league?", "Who won the first match of our league?"],
  ["How hot are the days in July?", "How hot was it at noon today?", "How many days does July have?", "Which day is it today?"],
  ["How fast do the students in my class read?", "How many words are there in the first poem?", "What is the title of the poem on page 12?", "How many poems did I read in the last week?"],
];
const one1 = "This question has just one answer, and the answer does not vary.", many1 = "The answers to this question vary, so it is statistical.";
const sqA: Gen = (r, l) => {
  const s = shuffled(r, SQ).slice(0, 3);
  return tq(l, form(r, "Which is a statistical question?", "Which question is statistical?"), s[0][0], [[s[0][int(r, 1, 3)], one1], [s[1][int(r, 1, 3)], one1], [s[2][int(r, 1, 3)], one1]], "You ask many, and their answers vary.");
};
const sqB: Gen = (r, l) => {
  const s = shuffled(r, SQ).slice(0, 4);
  return tq(l, form(r, "Which question is NOT statistical?", "Three questions are statistical. Which one is not?"), s[0][int(r, 1, 3)], s.slice(1).map((x): TCand => [x[0], many1]), "This question has just one answer.");
};
/** a question about one, and how to change it: right, still one answer (three times) */
const TURN: [string, string, string, string, string][] = [
  ["How many hours did I sleep?", "How many hours did my classmates sleep?", "How many hours did I sleep on Monday?", "Did I sleep longer than 8 hours?", "How many classmates do I have?"],
  ["How tall is my brother?", "How tall are the boys in my school?", "How tall was my brother last year?", "Is my brother taller than I am?", "How many brothers do I have?"],
  ["What did this pizza cost?", "What do pizzas cost in our town?", "What did half of this pizza cost?", "Did this pizza cost more than $10?", "How many slices has this pizza?"],
  ["How many apples are on this tree?", "How many apples are on the trees of the farm?", "How many apples are on the lowest branch?", "Are more than 50 apples on this tree?", "How many trees are on the farm?"],
  ["How long is this song?", "How long are the songs on the radio?", "How long is the last verse of this song?", "Is this song longer than 3 minutes?", "Who sings this song?"],
  ["How many points did Mia score today?", "How many points do players score in a game?", "How many points did Mia score yesterday?", "Did Mia score more than 10 points?", "How many games did Mia play?"],
];
const sqC: Gen = (r, l) => {
  const t = pick(r, TURN);
  return tq(l, `${form(r, `${who(r)} asks:`, `${who(r)} writes:`)} "${t[0]}" ${form(r, "Which change makes it a statistical question?", "How can it become a statistical question?")}`, t[1], shuffled(r, [2, 3, 4]).map((i): TCand => [t[i], one1]), "Now many can answer, and their answers vary.");
};
/** answers that were collected, the question behind them, one that cannot fit, two with one answer */
const BACK: [(r: Rnd) => L, string, [string, string], string, string][] = [
  [(r) => list(r, 7, 0, 3), "How many sisters do the students have?", ["How old are the students?", "No student is 0, 1, 2, or 3 years old."], "How many students are in the class?", "How many sisters does the teacher have?"],
  [(r) => list(r, 7, 11, 13), "How old are the sixth graders?", ["How old are their grandparents?", "Nobody of 11, 12, or 13 years is a grandparent."], "How many sixth graders are there?", "How old is the teacher?"],
  [(r) => list(r, 7, 6, 10), "How many hours do the students sleep at night?", ["How many days do the students go to school in a week?", "A week has only 7 days."], "How many students were asked?", "How many hours does a day have?"],
  [(r) => list(r, 7, 140, 165), "How many pages do the books on the shelf have?", ["How many covers do the books on the shelf have?", "A book does not have so many covers."], "How many books are on the shelf?", "How many pages does the first book have?"],
];
const sqD: Gen = (r, l) => {
  const b = pick(r, BACK), x = re(() => { const x = b[0](r); return uniq(x).length >= 3 ? x : undefined; });
  return tq(l, form(r, `Someone collected these answers: ${J(x)}. What was the question?`, `The answers are ${and(x)}. Which question fits?`), b[1], shuffled(r, [[b[2][0], b[2][1]], [b[3], "This question has one answer, not seven different ones."], [b[4], "This question has one answer, not seven different ones."]] as TCand[]), "Many were asked, and their answers vary in this way.");
};
const PAIRS = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
const sqE: Gen = (r, l) => {
  const p = pick(r, PAIRS), s = shuffled(r, SQ).slice(0, 4), q = s.map((x, i) => (p.includes(i) ? x[0] : x[int(r, 1, 3)])), n = ([a, b]: L) => `${"ABCD"[a]} and ${"ABCD"[b]}`;
  return tq(l, `${q.map((x, i) => `${"ABCD"[i]}: ${x}`).join(" ")} ${form(r, "Which two are statistical?", "Which two questions are statistical?")}`, n(p), shuffled(r, PAIRS.filter((x) => x !== p)).slice(0, 3).map((x): TCand => { const bad = x.filter((i) => !p.includes(i)); return [n(x), bad.length > 1 ? `Questions ${n(bad)} have just one answer each.` : `Question ${"ABCD"[bad[0]]} has just one answer.`]; }), "Their answers vary from one to another.");
};
const sqF: Gen = (r, l) => {
  const s = pick(r, SQ), y = half(r), q = y ? s[0] : s[int(r, 1, 3)], a = ["The answers will vary", "It has just one answer"];
  return tq(l, `"${q}" Why is this ${y ? "a statistical question" : "NOT a statistical question"}?`, a[y ? 0 : 1], shuffled(r, [[a[y ? 1 : 0], y ? "Many are asked here, so there are many answers." : "There is nobody else to ask, so nothing varies."], ["It starts with a question word", "Both kinds of questions can start in the same way."], ["Nobody knows the answer", "You can find the answer to both kinds of questions."], ["The answer is a number", "The answer to both kinds of questions can be a number."]] as TCand[]), y ? "You must ask many to answer it." : "One fact is enough to answer it.");
};

// ======================= 8.1.2: interpret dot plots =======================
const dpA: Gen = (r, l) => {
  const c = half(r) ? sml(r) : big(r), P = dots(r, c, int(r, 6, 8), int(r, 11, 17)), n = P.x.length;
  return nu(r, l, form(r, `How many ${c.es} does the dot plot show?`, `How many ${c.es} were counted for the dot plot?`), n, [[P.xs.length, "That counts the numbers under the line."], [P.xs.filter((k) => k).length, "That counts the columns. Count every dot."], [Math.max(...P.xs), "That is only the highest column."], [sum(P.x), `That adds the ${c.o}. Each dot is one ${c.e}.`], [P.from + P.xs.length - 1, "That is the greatest number under the line."], [n + 2, "Count the dots column by column."], [n - 2, "Count the dots column by column."], [n + 1, "Count the dots column by column."]], `Each dot is one ${c.e}: ${add(P.xs.filter((k) => k))} = ${n}.`, { ex: { pic: dp(P, c) } });
};
const dpB: Gen = (r, l) => {
  const c = half(r) ? sml(r) : big(r), { P, k, o, v } = re(() => { const P = dots(r, c, int(r, 6, 8), int(r, 11, 16)), k = P.from + int(r, 2, P.xs.length - 3), o = pick(r, OPS), v = P.x.filter((x) => o[1](x, k)).length; return cnt(P.x, k) && v > 2 && v < P.x.length - 2 ? { P, k, o, v } : undefined; }), e = cnt(P.x, k), on = o[1](k, k), n = P.x.length;
  return nu(r, l, `How many ${c.es} have ${o[0]} ${k} ${c.o}?`, v, [[on ? v - e : v + e, on ? `The dots above ${k} count, too.` : `The dots above ${k} do not count.`], [n - v, "Those are the other dots."], [n, "Those are all the dots."], [e, `Those are only the dots above ${k}.`], [n - v - (on ? 0 : e), `Look at the other side of ${k}.`], [uniq(P.x.filter((x) => o[1](x, k))).length, "That counts the columns, not the dots."]], `Count the dots ${o[0] === "more than" || o[0] === "at least" ? "right" : "left"} of ${k}${on ? ` and above ${k}` : ""}. There are ${v}.`, { ex: { pic: dp(P, c) } });
};
const dpC: Gen = (r, l) => {
  const c = half(r) ? sml(r) : big(r), n = pick(r, [10, 20]), { P, k, o, g } = re(() => { const P = dots(r, c, int(r, 6, 8), n), k = P.from + int(r, 1, P.xs.length - 2), o = pick(r, OPS), g = P.x.filter((x) => o[1](x, k)).length; return cnt(P.x, k) && g > 1 && g < n - 1 ? { P, k, o, g } : undefined; }), v = (100 * g) / n, e = (100 * cnt(P.x, k)) / n, on = o[1](k, k);
  return nu(r, l, `What percent of the ${c.es} have ${o[0]} ${k} ${c.o}?`, v, [[on ? v - e : v + e, on ? `The dots above ${k} count, too.` : `The dots above ${k} do not count.`], [100 - v, "That is the percent of the other dots."], [g, `That is the number of ${c.es}, not the percent.`], [e, `That uses only the dots above ${k}.`], [v + 100 / n, "Count the dots again."], [v - 100 / n, "Count the dots again."]], `There are ${n} dots, and ${g} of them fit. ${g} ${D} ${n} = ${F(g / n)}, and that is ${F(v)}%.`, { p: true, ex: { pic: dp(P, c) } });
};
const dpD: Gen = (r, l) => {
  const c = half(r) ? sml(r) : big(r), g = re(() => {
    const P = dots(r, c, 7, int(r, 11, 15), (x) => mode(x) !== undefined), at = (i: number) => P.from + i, m = mode(P.x)!, gap = P.xs.findIndex((k) => !k), i = int(r, 1, 5), j = int(r, 1, 5), hi = P.x.filter((x) => x > at(i)).length, k = int(r, 0, 6);
    if (i === j || P.xs[k] === Math.max(...P.xs)) return undefined;
    const A: [string, boolean, string][] = [
      [`Most often there are ${m} ${c.o}`, true, ""], [`Most often there are ${at(k)} ${c.o}`, false, `The highest column stands above ${m}.`],
      [`${word(hi, c)} ${hi === 1 ? "has" : "have"} more than ${at(i)} ${c.o}`, true, ""], [`${word(hi + P.xs[i], c)} have more than ${at(i)} ${c.o}`, false, `That counts the dots above ${at(i)}, too.`],
      ...(gap > 0 ? [[`No ${c.e} has ${at(gap)} ${c.o}`, true, ""] as [string, boolean, string]] : []), [`No ${c.e} has ${at(j)} ${c.o}`, false, `There are dots above ${at(j)}.`],
      [`The greatest number of ${c.o} is ${at(6)}`, true, ""], [`The greatest number of ${c.o} is ${Math.max(...P.xs)}`, false, "That is the height of the highest column."],
    ];
    if (!P.xs[j] || hi < 1 || !P.xs[i] || hi + P.xs[i] < 2 || Math.max(...P.xs) === at(6)) return undefined;
    const t = shuffled(r, A.filter((a) => a[1]))[0], f = shuffled(r, A.filter((a) => !a[1])).slice(0, 3);
    return { P, t, f };
  });
  return tq(l, form(r, "Which sentence about the dot plot is true?", "What does the dot plot show?"), g.t[0], g.f.map((x): TCand => [x[0], x[2]]), `Each dot is one ${c.e}. The numbers of ${c.o} are under the line.`, { pic: dp(g.P, c) });
};
const dpE: Gen = (r, l) => {
  const c = half(r) ? sml(r) : big(r), { P, k, a, b } = re(() => { const P = dots(r, c, int(r, 6, 8), int(r, 12, 18)), k = P.from + int(r, 2, P.xs.length - 3), a = P.x.filter((x) => x < k).length, b = P.x.filter((x) => x > k).length; return cnt(P.x, k) && a > 1 && b > 1 && a !== b && gcd(a, b) > 1 ? { P, k, a, b } : undefined; }), e = cnt(P.x, k), n = P.x.length;
  const sm = (x: number, y: number) => { const g = gcd(x, y); return `${x / g}:${y / g}`; }, t = sm(a, b);
  return tq(l, form(r, `What is the ratio of ${c.es} under ${k} to over ${k} ${c.o}?`, `Some ${c.es} are under ${k} ${c.o}, others over ${k}. What is the ratio, under to over?`), t, ([[sm(b, a), "That is the other order."], [sm(a + e, b), `The dots above ${k} do not count.`], [sm(a, b + e), `The dots above ${k} do not count.`], [sm(a, n), "That compares a part with all the dots."], [sm(b, n), "That compares a part with all the dots."], [sm(a + 1, b), "Count the dots on the left again."]] as TCand[]).filter(([o]) => o !== t), `There are ${a} dots left of ${k} and ${b} dots right of ${k}. ${a}:${b} is the same as ${t}.`, { pic: dp(P, c) });
};
const dpF: Gen = (r, l) => {
  const c = half(r) ? sml(r) : big(r), { P, m, k, v } = re(() => { const P = dots(r, c, int(r, 6, 8), int(r, 9, 15), (x) => mode(x) !== undefined), m = mode(P.x)!, k = cnt(P.x, m), v = P.x.length - 2 * k; return k > 2 && v > 1 ? { P, m, k, v } : undefined; }), n = P.x.length;
  return nu(r, l, form(r, `How many more ${c.es} with ${m} ${c.o} make half of all?`, `How many ${c.es} with ${m} ${c.o} must be added so that they are half of all?`), v, [[n / 2 - k, `The new ${c.es} also make the total greater.`], [n - k, `Those are the ${c.es} without ${m} ${c.o}. Some with ${m} are already there.`], [n, `That is the number of all the ${c.es}.`], [k, `Those are already there.`], [v + k, `That is too many: ${k} are already there.`], [v / 2, "That is only half of what you need."], [v + 1, "Check: both halves must be equal."], [v - 1, "Check: both halves must be equal."]], `${n - k} ${c.es} have another number, so you need ${n - k} with ${m}. There are ${k} now: ${minus(n - k, k)}.`, { ex: { pic: dp(P, c) } });
};

// ======================= 8.1.3: create dot plots =======================
const cdA: Gen = (r, l) => {
  const c = half(r) ? sml(r) : big(r), { x, k, v } = re(() => { const P = dots(r, c, int(r, 5, 6), int(r, 10, 12)), k = pick(r, P.x), v = cnt(P.x, k); return v > 1 && v !== k ? { x: shuffled(r, P.x), k, v } : undefined; }), w = pick(r, x.filter((y) => y !== k));
  return nu(r, l, `${c.h}: ${J(x)}. ${form(r, `You draw a dot plot. How many dots go above ${k}?`, `How many dots stand above ${k} in a dot plot?`)}`, v, [[k, "That is the number itself, not how often it comes."], [cnt(x, w), `So many dots go above ${w}.`], [x.length, "That is the number of all the dots."], [uniq(x).length, "That counts the different numbers."], [v + 1, "Count again, and cross out each number you count."], [v - 1, "Count again, and cross out each number you count."], [x.length - v, "Those are the dots above the other numbers."]], `The number ${k} comes ${v} times.`);
};
type DP = { from: number; xs: L };
const dn = (P: DP) => `Dots: ${J(P.xs)} above the numbers from ${P.from} to ${P.from + P.xs.length - 1}`;
/** four dot plots as answers */
const plots = (l: Parameters<Gen>[1], q: string, a: DP, w: [DP, string][], why: string): Question => tq(l, q, dn(a), w.map(([p, t]): TCand => [dn(p), t]), why, { optionPics: Object.fromEntries([[dn(a), { ...dp(a), sm: true }], ...w.map(([p]) => [dn(p), { ...dp(p), sm: true }])]) });
const diff = <T>(k: (x: T) => string, a: T, w: [T, string][]): [T, string][] => { const s = new Set([k(a)]); return w.filter(([p]) => !s.has(k(p)) && !!s.add(k(p))); };
const cdB: Gen = (r, l) => {
  const c = sml(r), g = re(() => {
    const P = dots(r, c, 6, int(r, 7, 9)), i = int(r, 0, 5), j = int(r, 0, 5), h = int(r, 0, 5), f = (e: (y: L) => void): DP => { const y = [...P.xs]; e(y); return { from: P.from, xs: y }; };
    if (!P.xs[i] || i === j || !P.xs[h]) return undefined;
    const w = diff(dn, P as DP, shuffled(r, [[f((y) => { y[i]--; y[j]++; }), `One dot stands above ${P.from + j}, not above ${P.from + i}.`], [f((y) => { y.reverse(); }), "The columns stand in the wrong order."], [f((y) => { y[h]++; }), `There is one dot too many above ${P.from + h}.`], [{ from: P.from, xs: P.xs.map((k) => Math.min(k, 1)) }, "Each number needs as many dots as it has in the list."], [f((y) => { y[h]--; }), `One dot above ${P.from + h} is missing.`]] as [DP, string][]));
    return w.length > 2 && w.every(([p]) => Math.max(...p.xs) < 6) ? { P, w: w.slice(0, 3) } : undefined;
  });
  return plots(l, `Data: ${J(shuffled(r, g.P.x))}. ${form(r, "Which dot plot fits?", "Find the dot plot.")}`, { from: g.P.from, xs: g.P.xs }, g.w, `Put one dot above its number for each number in the list.`);
};
const cdC: Gen = (r, l) => {
  const c = half(r) ? sml(r) : big(r), { P, k } = re(() => { const P = dots(r, c, 6, 8), k = pick(r, P.x); return uniq(P.x).length > 4 && cnt(P.x, k) > 1 ? { P, k } : undefined; }), xs = P.xs.map((f, i) => (P.from + i === k ? f - 1 : f));
  return tq(l, `Data: ${J(shuffled(r, P.x))}. ${form(r, "Where is a dot missing?", "Which dot is missing?")}`, F(k), shuffled(r, uniq(P.x).filter((v) => v !== k)).slice(0, 3).map((v): TCand => [F(v), `The number ${v} comes ${cnt(P.x, v)} ${cnt(P.x, v) === 1 ? "time" : "times"}, and it has ${cnt(P.x, v)} ${cnt(P.x, v) === 1 ? "dot" : "dots"}.`]), `The number ${k} comes ${cnt(P.x, k)} times, but it has only ${cnt(P.x, k) - 1} ${cnt(P.x, k) === 2 ? "dot" : "dots"}.`, { pic: dp({ from: P.from, xs }) });
};
const cdD: Gen = (r, l) => {
  const { a, b, lo, hi } = re(() => { const a = int(r, 12, 90), b = a + int(r, 16, 38), lo = Math.floor(a / 5) * 5, hi = Math.ceil(b / 5) * 5; return a - lo > 0 && hi - b > 0 ? { a, b, lo, hi } : undefined; }), n = (x: number, y: number) => `From ${x} to ${y}`;
  return tq(l, form(r, `The least number of the data is ${a}, and the greatest is ${b}. Which number line is best for a dot plot?`, `The data go from ${a} to ${b}. Which number line do you draw for the dot plot?`), n(lo, hi), shuffled(r, [[n(lo + 5, hi), `There is no place for ${a}.`], [n(lo, hi - 5), `There is no place for ${b}.`], [n(0, 1000), "All the dots would stand close together in a small part."], [n(0, b - a), `That is how far the data spread, but ${b} does not fit.`]] as TCand[]), `It starts just before ${a} and ends just after ${b}.`);
};
const cdE: Gen = (r, l) => {
  const { n, p, a, b, c, v, f } = re(() => { const n = pick(r, [20, 24, 28, 32, 36, 40]), p = pick(r, [10, 20, 25, 50]), a = (n * p) / 100, b = int(r, 3, 12), k = pick(r, [2, 3]), c = b * k, v = n - a - b - c; return isInt(a) && v > 1 && v !== a ? { n, p, a, b, c: k, v, f: int(r, 3, 50) } : undefined; }), t = c === 2 ? "twice" : "three times", d = b * c;
  return nu(r, l, `A dot plot has ${n} dots above the numbers from ${f} to ${f + 3}. ${p}% of the dots stand above ${f}, ${b} dots above ${f + 1}, and ${t} as many above ${f + 2} as above ${f + 1}. How many dots stand above ${f + 3}?`, v, [[n - p - b - d, `${p}% is not ${p} dots.`], [n - a - b, `The dots above ${f + 2} count, too.`], [n - b - d, `The dots above ${f} count, too.`], [a + b + d, "Those are the dots above the other three numbers."], [n - a - b - c, `${cap(t)} as many as ${b} is ${d}.`], [n - a - 2 * b, `${cap(t)} as many as ${b} is ${d}.`], [a, `So many dots stand above ${f}.`], [d, `So many dots stand above ${f + 2}.`]], `Above ${f}: ${p}% of ${n} is ${a}. Above ${f + 2}: ${c} ${X} ${b} = ${d}. The rest is ${n} ${M} ${a} ${M} ${b} ${M} ${d} = ${v}.`);
};
const cdF: Gen = (r, l) => {
  const c = sml(r), { P, i, up } = re(() => { const P = dots(r, c, 6, int(r, 8, 9)), i = int(r, 0, 5), up = half(r); return P.xs[i] && P.xs[i] < 5 ? { P, i, up } : undefined; }), k = P.from + i, xs = P.xs.map((f, j) => (j === i ? f + (up ? 1 : -1) : f)), j = re(() => { const j = int(r, 0, 5); return j !== i && P.xs[j] ? j : undefined; }), t = (a: boolean, v: number) => `One dot too ${a ? "many" : "few"} above ${v}`;
  const n = P.xs[j];
  return tq(l, `Data: ${J(shuffled(r, P.x))}. ${form(r, "What is wrong?", "Find the mistake.")}`, t(up, k), shuffled(r, [[t(!up, k), `Compare: ${k} comes ${P.xs[i]} ${P.xs[i] === 1 ? "time" : "times"} in the list.`], [t(true, k - P.from + j > -1 ? P.from + j : k), `The number ${P.from + j} comes ${n} ${n === 1 ? "time" : "times"}, and it has as many dots.`], [t(false, P.from + j), `The number ${P.from + j} comes ${n} ${n === 1 ? "time" : "times"}, and it has as many dots.`]] as TCand[]), `The number ${k} comes ${P.xs[i]} ${P.xs[i] === 1 ? "time" : "times"} in the list, but there are ${xs[i]} dots.`.replace("are 1 dots", "is 1 dot"), { pic: dp({ from: P.from, xs }) });
};

// ======================= 8.2.1: mean, median, mode, and range =======================
const mmA: Gen = (r, l) => {
  const c = mix(r), n = pick(r, [5, 7]), x = re(() => { const x = list(r, n, c.lo, c.hi); return uniq(x).length === n && x[n >> 1] !== med(x) && span(x) > 14 ? x : undefined; }), v = med(x), s = srt(x);
  return nu(r, l, `${c.h}: ${J(x)}. ${form(r, "What is the median?", "Find the median.")}`, v, [[x[n >> 1], "Put the numbers in order first."], [mean(x), "That is the mean."], [span(x), "That is the range."], [s[(n >> 1) + 1], "That is one place too far."], [s[(n >> 1) - 1], "That is one place too early."], [(s[0] + s[n - 1]) / 2, "That is halfway between the least and the greatest number."]], medW(x));
};
const mmB: Gen = (r, l) => {
  const c = mix(r), n = pick(r, [6, 7, 8]), md = half(r), x = re(() => { const x = list(r, n - 2, c.lo, Math.min(c.hi, c.lo + 32)), k = pick(r, x), y = shuffled(r, [...x, k, k]); return mode(y) !== undefined && uniq(y).length > 3 && span(y) > 10 && mode(y) !== med(y) && abs(y[0] - y[n - 1]) !== span(y) ? y : undefined; }), m = mode(x)!, s = srt(x), v = md ? m : span(x);
  return nu(r, l, `${c.h}: ${J(x)}. ${md ? form(r, "What is the mode?", "Which number is the mode?") : form(r, "What is the range?", "Find the range.")}`, v, md ? [[cnt(x, m), `That is how often ${m} comes.`], [med(x), "That is the median."], [s[n - 1], "That is the greatest number."], [span(x), "That is the range."], [mean(x), "That is the mean."], [s[0], "That is the least number."]] : [[s[n - 1], "That is the greatest number. Subtract the least number."], [abs(x[0] - x[n - 1]), "That uses the first and the last number of the list."], [m, "That is the mode."], [med(x), "That is the median."], [n, "That is how many numbers there are."], [s[n - 1] + s[0], "Subtract the least number, do not add it."], [v + 10, "Subtract again."], [v - 1, "Subtract again."]], md ? `The number ${m} comes ${cnt(x, m)} times, more often than the others.` : `The greatest number minus the least: ${minus(s[n - 1], s[0])}.`);
};
const mmC: Gen = (r, l) => {
  const c = mix(r), n = pick(r, [4, 5, 6]), x = re(() => { const x = list(r, n, c.lo, c.hi); return isInt(mean(x)) && uniq(x).length === n && mean(x) !== med(x) && span(x) > 9 ? x : undefined; }), v = mean(x);
  return nu(r, l, `${c.h}: ${J(x)}. ${form(r, "What is the mean?", "Find the mean.")}`, v, [[med(x), "That is the median."], [sum(x), "Divide the sum by how many numbers there are."], [sum(x) / (n - 1), `Divide by ${n}, not by ${n - 1}.`], [sum(x) / (n + 1), `Divide by ${n}, not by ${n + 1}.`], [span(x), "That is the range."], [(Math.min(...x) + Math.max(...x)) / 2, "That uses only the least and the greatest number."], [v + 1, "Add the numbers again."], [v - 1, "Add the numbers again."], [v - 2, "Add the numbers again."]], meanW(x));
};
const mmD: Gen = (r, l) => {
  const c = mix(r), n = pick(r, [6, 8]), x = re(() => { const x = list(r, n, c.lo, c.hi), s = srt(x); return uniq(x).length === n && s[n / 2] - s[n / 2 - 1] > 2 && (x[n / 2] + x[n / 2 - 1]) / 2 !== med(x) ? x : undefined; }), s = srt(x), v = med(x);
  return nu(r, l, `${c.h}: ${J(x)}. ${form(r, "What is the median?", "Find the median.")}`, v, [[s[n / 2 - 1], "There are two middle numbers, and that is only the first one."], [s[n / 2], "There are two middle numbers, and that is only the second one."], [(x[n / 2] + x[n / 2 - 1]) / 2, "Put the numbers in order first."], [s[n / 2] - s[n / 2 - 1], "Find the number halfway between the two middle numbers."], [(s[0] + s[n - 1]) / 2, "That is halfway between the least and the greatest number."], [one(mean(x)) ? mean(x) : 0, "That is the mean."]], medW(x), { d: true });
};
/** a frequency table of numbers one after the other */
const ftab = (c: Cx, from: number, xs: L, ask?: number): Ex => ({ pic: { kind: "freq", head: [cap(c.o), cap(c.es)], rows: xs.map((k, i): [string, number] => [String(from + i), k]), ...(ask === undefined ? {} : { ask }) } });
const prodW = (from: number, xs: L) => xs.map((k, i) => `${k} ${X} ${from + i}`).join(" + ");
const mmE: Gen = (r, l) => {
  const c = sml(r), { from, xs, S, n } = re(() => { const from = int(r, c.lo, c.hi - 3), xs = list(r, 4, 1, 9), n = sum(xs), S = sum(xs.map((k, i) => k * (from + i))); return one(S / n) && !isInt(S / n) && n > 7 && S / n !== from + 1.5 ? { from, xs, S, n } : undefined; }), v = S / n;
  return nu(r, l, form(r, `What is the mean number of ${c.o}?`, `Find the mean number of ${c.o}.`), v, [[from + 1.5, "That is the mean of the numbers on top. The frequencies count, too."], [mean(xs), "That is the mean of the frequencies."], [S / 4, `Divide by the ${n} ${c.es}, not by the 4 columns.`], [n, `That is how many ${c.es} there are.`], [S, `That is the number of all the ${c.o}.`], [v + 0.5, "Multiply each number by its frequency, and add."], [v - 0.5, "Multiply each number by its frequency, and add."]], `${prodW(from, xs)} = ${S}, and ${S} ${D} ${n} = ${F(v)}.`, { d: true, ex: ftab(c, from, xs) });
};
const MEA = ["The mean", "The median", "The mode", "The range"];
const mmF: Gen = (r, l) => {
  const c = mix(r), { x, m, i } = re(() => { const n = pick(r, [5, 7]), a = list(r, n - 1, c.lo, Math.min(c.hi, c.lo + 30)), x = shuffled(r, [...a, pick(r, a)]), m = [mean(x), med(x), mode(x) ?? NaN, span(x)]; return m.every((v) => isInt(v)) && uniq(m).length === 4 ? { x, m, i: int(r, 0, 3) } : undefined; }), W = [meanW(x), medW(x), `The number ${m[2]} comes most often.`, `The greatest number minus the least: ${minus(Math.max(...x), Math.min(...x))}.`];
  return tq(l, `${c.h}: ${J(x)}. ${form(r, `Which measure of these data is ${m[i]}?`, `What is ${m[i]} for these data?`)}`, MEA[i], shuffled(r, [0, 1, 2, 3].filter((k) => k !== i)).map((k): TCand => [MEA[k], `${MEA[k]} is ${F(m[k])}.`]), W[i]);
};

// ======================= 8.2.2: changes in mean, median, mode, and range =======================
const NM = ["mean", "median", "mode", "range"];
const chA: Gen = (r, l) => {
  const w = pick(r, NM), n = int(r, 5, 9), mul = half(r), k = mul ? pick(r, [2, 3, 4]) : int(r, 4, 15), a = int(r, 14, 60), g = w === "range", v = mul ? a * k : g ? a : a + k;
  return nu(r, l, `${form(r, `The ${w} of ${n} numbers is ${a}.`, `A list of ${n} numbers has a ${w} of ${a}.`)} ${mul ? form(r, `You multiply every number by ${k}.`, `Every number is multiplied by ${k}.`) : form(r, `You add ${k} to every number.`, `Every number gets ${k} greater.`)} What is the new ${w}?`, v, [[a, `Every number changes, and the ${w} changes with them.`], [a + k, mul ? "The numbers are multiplied, not added." : "The least and the greatest number both grow, so their distance stays."], [a + n * k, "Each number changes once."], [a * k, "The numbers are added, not multiplied."], [a + n, `The ${n} only tells how many numbers there are.`], [a * n, `The ${n} only tells how many numbers there are.`], [abs(a - k), "The numbers get greater, not smaller."], [k, `That is only the change of each number.`], [v / 2, "Think about what happens to every number."]], mul ? `Every number gets ${k} times as great, and so does the ${w}: ${a} ${X} ${k} = ${v}.` : g ? "The least and the greatest number grow by the same amount, so the range stays the same." : `Every number moves up by ${k}, and the ${w} moves with them: ${a} + ${k} = ${v}.`);
};
const chB: Gen = (r, l) => {
  const c = big(r), up = half(r), { x, a, b } = re(() => { const n = int(r, 5, 6), x = list(r, n, 15, 50), s = srt(x), a = up ? s[n - 1] : s[0], b = up ? a + int(r, 6, 30) : a - int(r, 5, 12); return uniq(x).length === n && s[n - 1] - s[0] > 8 ? { x, a, b } : undefined; }), y = x.map((v) => (v === a ? b : v)), v = span(y), hi = Math.max(...y), lo = Math.min(...y);
  return nu(r, l, `${c.h}: ${J(x)}. ${form(r, `The ${a} was wrong; it must be ${b}. What is the right range?`, `Someone changes the ${a} to ${b}. What is the new range?`)}`, v, [[span(x), "That is the old range."], [abs(b - a), "That is only the change."], [up ? hi : lo, "The range is the difference of the greatest and the least number."], [med(y), "That is the new median."], [hi, "Subtract the least number."], [span(x) - abs(b - a), "The data spread farther now, not less."], [v + 10, "Subtract again."], [v + 1, "Subtract again."]], `Now the numbers go from ${lo} to ${hi}: ${minus(hi, lo)}.`);
};
const chC: Gen = (r, l) => {
  const c = big(r), out = half(r), { n, m, a, v } = re(() => { const n = int(r, 4, 9), m = int(r, 12, 40), a = int(r, 6, 70), k = out ? n - 1 : n + 1, v = (n * m + (out ? -a : a)) / k; return isInt(v) && v !== m && v > 4 && abs(v - m) > 1 ? { n, m, a, v } : undefined; }), k = out ? n - 1 : n + 1, S = n * m, T = k * v;
  return nu(r, l, `${form(r, `The mean of ${n} ${c.es} is ${m} ${c.o}.`, `For ${n} ${c.es}, the mean is ${m} ${c.o}.`)} ${out ? `One ${c.e} with ${a} ${c.o} is taken out.` : `One more ${c.e} has ${a} ${c.o}.`} What is the new mean?`, v, [[(m + a) / 2, `The old mean stands for ${n} ${c.es}, so it counts ${n} times.`], [m, "The new number changes the mean."], [T / n, `Now there are ${k} ${c.es}, not ${n}.`], [abs(out ? m - a : m + a), "Work with the sum of all the numbers."], [a, `That is only the one ${c.e}.`], [2 * m - v, out === a > m ? "The mean gets smaller here." : "The mean gets greater here."], [T, `That is the new sum. Divide it by ${k}.`]], `The old sum is ${n} ${X} ${m} = ${S}. The new sum is ${S} ${out ? M : "+"} ${a} = ${T}, and ${T} ${D} ${k} = ${v}.`);
};
const chD: Gen = (r, l) => {
  const c = big(r), out = half(r), { x, a, y } = re(() => { const n = int(r, 5, 7), x = list(r, n, c.lo, c.hi), a = out ? pick(r, x) : int(r, c.lo, c.hi), y = out ? x.filter((v) => v !== a) : [...x, a]; return uniq(x).length === n && (out || !x.includes(a)) && abs(med(x) - med(y)) >= 1 ? { x, a, y } : undefined; }), v = med(y), s = srt(y);
  return nu(r, l, `${c.h}: ${J(x)}. ${out ? form(r, `The ${a} is taken out. What is the new median?`, `Without the ${a}, what is the median?`) : form(r, `A new number, ${a}, is added. What is the new median?`, `The next number is ${a}. What is the median now?`)}`, v, [[med(x), "That is the old median."], [one(mean(y)) ? mean(y) : 0, "That is the new mean."], [a, "The median is the middle of all the numbers."], [s[(s.length >> 1) - 1], "Look for the middle again."], [s[s.length >> 1], "There are two middle numbers now: take the number halfway."], [(med(x) + a) / 2, "The old median and one number do not give the new median."], [(s[0] + s[s.length - 1]) / 2, "That is halfway between the least and the greatest number."]], medW(y), { d: true });
};
const chE: Gen = (r, l) => {
  const { n, k, g, v } = re(() => { const n = int(r, 4, 12), k = pick(r, [1, 2, 3]), g = int(r, 6, 60), v = (k * g) / n; return isInt(v) && v > 1 && k < n - 1 ? { n, k, g, v } : undefined; }), dn_ = half(r), w = dn_ ? "smaller" : "greater", kk = ["", "One number gets", "Two numbers each get", "Three numbers each get"][k];
  return nu(r, l, `${form(r, `A list has ${n} numbers.`, `There are ${n} numbers in a list.`)} ${kk} ${g} ${w}. ${form(r, `By how much does the mean get ${w}?`, `How much ${w} is the mean then?`)}`, v, [[g, `The change is shared by all ${n} numbers.`], [k * g, `Share the whole change among the ${n} numbers.`], [g / n, `There are ${k} changes of ${g}.`], [n, "That is how many numbers there are."], [(k * g) / (n - 1), `Divide by ${n}: all the numbers count.`], [(k * g) / (n - k), "The numbers that change count, too."], [n * k, "That does not use the size of the change."], [v * 2, "That is twice as much."], [v + 1, "Divide again."], [v - 1, "Divide again."]], `The sum changes by ${k === 1 ? "" : `${k} ${X} ${g} = `}${k * g}, and ${k * g} ${D} ${n} = ${v}.`);
};
const EFF = ["Only the mean changes", "Only the median changes", "Both change", "Neither of them changes"];
const chF: Gen = (r, l) => {
  const c = big(r), w = int(r, 0, 3), g = re(() => {
    const n = 5, s = ladder(r, n, 14, 60, 4), k = int(r, 1, 3) , j = int(r, 5, 20); let y = [...s], t = "";
    if (w === 0) { const up = half(r); y = s.map((v, i) => (up ? (i === 4 ? v + j : v) : i === 0 ? v - Math.min(j, 10) : v)); t = up ? `The greatest number becomes ${y[4]}.` : `The least number becomes ${y[0]}.`; }
    if (w === 1) { y = s.map((v, i) => (i === 2 ? v + k : i === 4 ? v - k : v)); t = `The ${s[2]} becomes ${y[2]}, and the ${s[4]} becomes ${y[4]}.`; }
    if (w === 2) { y = s.map((v) => v + j); t = `Every number gets ${j} greater.`; }
    if (w === 3) { y = s.map((v, i) => (i === 0 ? v - k * 2 : i === 4 ? v + k * 2 : v)); t = `The ${s[0]} becomes ${y[0]}, and the ${s[4]} becomes ${y[4]}.`; }
    return isInt(mean(s)) ? { s, y, t } : undefined;
  }), [a, b] = [mean(g.s) !== mean(g.y), med(g.s) !== med(g.y)], T = `The sum goes from ${sum(g.s)} to ${sum(g.y)}, and the middle number from ${med(g.s)} to ${med(g.y)}.`;
  return tq(l, `${c.h}: ${J(shuffled(r, g.s))}. ${g.t} ${form(r, "What happens to the mean and the median?", "Do the mean and the median change?")}`, EFF[w], shuffled(r, [0, 1, 2, 3].filter((i) => i !== w)).map((i): TCand => { const [p, q] = [i === 0 || i === 2, i === 1 || i === 2]; return [EFF[i], p !== a ? (a ? "The sum changes, so the mean changes." : "The sum stays the same, so the mean stays.") : q !== b ? (b ? "The middle number changes, so the median changes." : "The middle number stays, so the median stays.") : ""]; }), T);
};

// ======================= 8.2.3: find the missing number =======================
const Hh = (c: Cx, x: L, q: number) => `${c.h}: ${x.map((v, i) => (i === q ? "?" : F(v))).join(", ")}.`;
const mnA: Gen = (r, l) => {
  const c = mix(r), n = int(r, 4, 6), { x, m } = re(() => { const x = list(r, n, c.lo, c.hi), m = mean(x); return isInt(m) && uniq(x).length === n && !x.includes(m) ? { x, m } : undefined; }), q = int(r, 0, n - 1), v = x[q], K = x.filter((_, i) => i !== q), S = sum(K);
  return nu(r, l, `${Hh(c, x, q)} ${form(r, `The mean is ${m}. Find the missing number.`, `The mean is ${m}. What is the missing number?`)}`, v, [[m, "That is the mean, not the missing number."], [S / (n - 1), "That is the mean of the known numbers."], [abs(m * (n - 1) - S), `The missing number counts, too: the sum is ${n} ${X} ${m}.`], [m * n, "That is the sum of all the numbers."], [abs(S - v), "Subtract the known numbers from the whole sum."], [2 * m - v, "Check: the sum must fit the mean."], [v + 10, "Subtract again."], [v + 1, "Subtract again."], [v - 1, "Subtract again."]], `All the numbers together are ${n} ${X} ${m} = ${n * m}. The known ones are ${add(K)} = ${S}, and ${minus(n * m, S)}.`);
};
const mnB: Gen = (r, l) => {
  const c = mix(r), n = int(r, 4, 6), up = half(r), { x, v, g } = re(() => { const x = list(r, n, c.lo, c.hi), v = up ? Math.max(...x) : Math.min(...x), g = span(x); return uniq(x).length === n && g > 9 && g !== v ? { x, v, g } : undefined; }), q = x.indexOf(v), K = x.filter((y) => y !== v), a = up ? Math.min(...K) : Math.max(...K), b = up ? Math.max(...K) : Math.min(...K);
  return nu(r, l, `${Hh(c, x, q)} ${form(r, `The range is ${g}, and the missing number is the ${up ? "greatest" : "least"}. What is it?`, `The missing number is the ${up ? "greatest" : "least"} one, and the range is ${g}. Find it.`)}`, v, [[g, "That is the range, not the missing number."], [up ? b + g : abs(b - g), `Start from the ${up ? "least" : "greatest"} number, ${a}.`], [up ? abs(a - g) : a + g, `The missing number is the ${up ? "greatest" : "least"} one.`], [K[0] + (up ? g : -g), `Start from the ${up ? "least" : "greatest"} number, not from the first one.`], [span(K), "That is the range of the known numbers."], [a, `That is the ${up ? "least" : "greatest"} number.`], [v + 1, "Calculate again."], [v - 1, "Calculate again."]], `The ${up ? "least" : "greatest"} number is ${a}, and ${a} ${up ? "+" : M} ${g} = ${v}.`);
};
const mnC: Gen = (r, l) => {
  const c = mix(r), n = pick(r, [6, 8]), { s, q } = re(() => { const s = ladder(r, n, c.lo, c.hi, 2), q = n / 2 - int(r, 0, 1); return s[n / 2] - s[n / 2 - 1] > 3 ? { s, q } : undefined; }), m = med(s), v = s[q], k = s[q === n / 2 ? q - 1 : q + 1];
  return nu(r, l, `${form(r, "In order", "From least to greatest")}: ${s.map((x, i) => (i === q ? "?" : x)).join(", ")}. ${form(r, `The median is ${F(m)}. Find the missing number.`, `The median is ${F(m)}. What is the missing number?`)}`, v, [[m, "That is the median itself. It lies halfway between two numbers."], [2 * m, `That is the sum of the two middle numbers. Subtract ${k}.`], [abs(m - k), `That is only the distance from ${k} to the median.`], [(m + k) / 2, `The median lies halfway, not the missing number.`], [(s[q - 1] + s[q + 1]) / 2, "That is halfway between its two neighbors. Use the median."], [v + 1, "Check: the two middle numbers must give the median."], [v - 1, "Check: the two middle numbers must give the median."], [v + 2, "Check: the two middle numbers must give the median."]], `The two middle numbers together are 2 ${X} ${F(m)} = ${F(2 * m)}, and ${minus(2 * m, k)}.`);
};
const mnD: Gen = (r, l) => {
  const c = unt(r), n = int(r, 3, 7), { m, t, v } = re(() => { const m = int(r, 9, 40), t = m + int(r, 1, 6), v = t * (n + 1) - m * n; return v < 95 ? { m, t, v } : undefined; });
  return nu(r, l, form(r, `The mean of ${n} ${c.es} is ${m} ${c.o}. With one more ${c.e}, the mean is ${t} ${c.o}. How many ${c.o} does the new ${c.e} ${c.v}?`, `${who(r)} has ${n} ${c.es} with a mean of ${m} ${c.o}. A new ${c.e} raises the mean to ${t} ${c.o}. How many ${c.o} does it ${c.v}?`), v, [[t, "That is the new mean, not the new number."], [2 * t - m, `The old mean counts ${n} times.`], [t * n - m * n, `Now there are ${n + 1} ${c.es}.`], [m + t, "Work with the sums, not with the means."], [m * n, `That is the sum of the first ${n} ${c.es}.`], [t * (n + 1), `That is the new sum. Subtract the old sum.`], [t * (n + 1) - m * (n - 1), `The old sum is ${n} ${X} ${m}.`], [v + 1, "Calculate again."], [v - 1, "Calculate again."]], `New sum: ${n + 1} ${X} ${t} = ${(n + 1) * t}. Old sum: ${n} ${X} ${m} = ${n * m}. The difference is ${minus((n + 1) * t, n * m)}.`);
};
const mnE: Gen = (r, l) => {
  const c = sml(r), { from, xs, m, q } = re(() => { const from = int(r, c.lo, c.hi - 3), xs = list(r, 4, 1, 12), n = sum(xs), m = sum(xs.map((k, i) => k * (from + i))) / n, q = pick(r, [0, 3]); return isInt(m * 2) && m !== from + q && xs[q] > 1 ? { from, xs, m, q } : undefined; }), v = xs[q], K = xs.map((_, i) => i).filter((i) => i !== q), N = sum(K.map((i) => xs[i])), d = K.map((i) => [xs[i], from + i - m]), lo = q === 0, less = sum(d.filter(([, e]) => e < 0).map(([k, e]) => -k * e)), more = sum(d.filter(([, e]) => e > 0).map(([k, e]) => k * e));
  return nu(r, l, form(r, `The mean is ${F(m)} ${c.o}. Which frequency is missing?`, `The mean is ${F(m)} ${c.o}. Find the missing frequency.`), v, [[N, "That is the sum of the other frequencies."], [N / 3, "That is the mean of the other frequencies."], [from + q, `That is a number of ${c.o}, not a frequency.`], [m, "That is the mean, not a frequency."], [xs[3 - q], "The first and the last frequency do not have to be equal."], [abs(more - less), `Each ${c.e} in this column is ${F(abs(from + q - m))} away from the mean.`], [v + 1, "Check: both sides of the mean must balance."], [v - 1, "Check: both sides of the mean must balance."], [v + 2, "Check: both sides of the mean must balance."]], `The distances from the mean must balance. The known ones are ${F(less)} below and ${F(more)} above, so ${F(abs(more - less))} ${lo ? "below" : "above"} is missing. Each ${c.e} with ${from + q} gives ${F(abs(from + q - m))}: ${F(abs(more - less))} ${D} ${F(abs(from + q - m))} = ${v}.`, { ex: ftab(c, from, xs, q) });
};
const mnF: Gen = (r, l) => {
  const { s, m } = re(() => { const s = ladder(r, 5, 8, 60, 2), m = mean(s); return isInt(m) && !s.includes(m) ? { s, m } : undefined; }), q = pick(r, [1, 2, 3]), v = s[q], g = span(s), K = s.filter((_, i) => i !== q), S = sum(K);
  return nu(r, l, `Five numbers in order: ${s.map((x, i) => (i === q ? "x" : i === 4 ? "y" : x)).join(", ")}. ${form(r, `The range is ${g}, and the mean is ${m}. Which number is x?`, `Their range is ${g} and their mean is ${m}. Find x.`)}`, v, [[s[4], `That is the last number, ${s[0]} + ${g}.`], [5 * m - (S - s[4]), "That is the sum of both missing numbers."], [m, "That is the mean."], [(s[q - 1] + s[q + 1]) / 2, "That is halfway between its neighbors. Use the mean."], [abs(5 * m - (S - s[4]) - g), `The last number is ${s[0]} + ${g}, not ${g}.`], [v + 1, "Check: the sum must fit the mean."], [v - 1, "Check: the sum must fit the mean."], [v + 2, "Check: the sum must fit the mean."], [v - 2, "Check: the sum must fit the mean."]], `The last number is ${s[0]} + ${g} = ${s[4]}. The sum is 5 ${X} ${m} = ${5 * m}. The other four are ${add(K)} = ${S}, and ${minus(5 * m, S)}.`);
};

// ======================= 8.3.1: calculate quartiles =======================
const WQ = ["first quartile", "third quartile"];
/** a question about a quartile; the other custom's quartile is never one of the options */
const qz = (r: Rnd, l: Parameters<Gen>[1], q: (up: boolean) => string, x: L, up: boolean, ex?: Ex): Question => re(() => {
  const s = srt(x), n = s.length, [a, b] = halves(x), h = up ? b : a, v = mid(h), k = h.length;
  const w = nu(r, l, q(up), v, [[mid(up ? a : b), `That is the ${WQ[up ? 0 : 1]}.`], [mid(s), "That is the median of all the numbers."], [up ? s[n - 1] : s[0], `That is the ${up ? "greatest" : "least"} number.`], [k % 2 ? h[(k >> 1) - 1] : h[k / 2 - 1], `Look for the middle of the ${up ? "upper" : "lower"} half again.`], [k % 2 ? h[(k >> 1) + 1] : h[k / 2], `Look for the middle of the ${up ? "upper" : "lower"} half again.`], [(h[0] + h[k - 1]) / 2, "That is halfway between the ends of this half."], [(x[0] + x[n - 1]) / 2, "Put the numbers in order, and take the middle of a half."]], quW(x, up), { d: true, ex });
  const o = other(x)[up ? 1 : 0];
  return o !== v && w.wrong.some((y) => y.option === F(o)) ? undefined : w;
});
const cqA: Gen = (r, l) => { const c = big(r), x = ladder(r, pick(r, [7, 11]), c.lo, c.hi); return qz(r, l, (up) => `${form(r, "In order", c.h)}: ${J(x)}. ${form(r, `What is the ${WQ[up ? 1 : 0]}?`, `Find the ${WQ[up ? 1 : 0]}.`)}`, x, half(r)); };
const cqB: Gen = (r, l) => { const c = big(r), x = ladder(r, pick(r, [6, 8]), c.lo, c.hi); return qz(r, l, (up) => `${form(r, "In order", "From least to greatest")}: ${J(x)}. ${form(r, `What is the ${WQ[up ? 1 : 0]}?`, `Find the ${WQ[up ? 1 : 0]}.`)}`, x, half(r)); };
const cqC: Gen = (r, l) => { const c = big(r), x = re(() => { const x = shuffled(r, ladder(r, pick(r, [6, 7, 8]), c.lo, c.hi)); return x.every((v, i) => !i || v > x[i - 1]) ? undefined : x; }); return qz(r, l, (up) => `${c.h}: ${J(x)}. ${form(r, `What is the ${WQ[up ? 1 : 0]}?`, `Find the ${WQ[up ? 1 : 0]}.`)}`, x, half(r)); };
const cqD: Gen = (r, l) => {
  const c = big(r), g = re(() => {
    const x = ladder(r, pick(r, [7, 8]), c.lo, c.hi, 2), s = x, n = s.length, v = [Q1(x), med(x), Q3(x)], o = other(x), k = n >> 1, T = (a: L) => and(a);
    const w = diff(T, v, shuffled(r, [[[s[0], v[1], s[n - 1]], "Those are the least number, the median, and the greatest number."], [[s[1], mean(x), s[n - 2]], "The middle one must be the median, not the mean."], [[s[0], s[k], s[n - 1]], "Those are the ends and a middle number."], [[s[0] + span(x) / 4, s[0] + span(x) / 2, s[0] + (span(x) * 3) / 4], "That cuts the number line into equal parts, not the data."], [[v[0], v[2], s[n - 1]], "The median is missing there."], [[s[0], v[0], v[1]], "The third quartile is missing there."]] as [L, string][])).filter(([a]) => one(...a) && !(a[0] === o[0] && a[2] === o[1]));
    return w.length > 2 && one(...v) ? { x, v, w: w.slice(0, 3), T } : undefined;
  });
  return tq(l, `${form(r, "In order", c.h)}: ${J(g.x)}. ${form(r, "Which three numbers cut the data into four equal parts?", "Which are the first quartile, the median, and the third quartile?")}`, g.T(g.v), g.w.map(([a, t]): TCand => [g.T(a), t]), `The median is ${F(g.v[1])}. The middle of the lower half, ${J(halves(g.x)[0])}, is ${F(g.v[0])}. The middle of the upper half, ${J(halves(g.x)[1])}, is ${F(g.v[2])}.`);
};
const cqE: Gen = (r, l) => { const c = half(r) ? sml(r) : big(r), P = dots(r, c, 7, pick(r, [10, 11, 12, 14]), (x) => Q3(x) - Q1(x) > 1); return qz(r, l, (up) => form(r, `What is the ${WQ[up ? 1 : 0]}?`, `Find the ${WQ[up ? 1 : 0]} of the ${c.es}.`), P.x, half(r), { pic: dp(P, c) }); };
const cqF: Gen = (r, l) => {
  const { s, up } = re(() => { const s = ladder(r, 8, 9, 70, 2), up = half(r); return s[up ? 6 : 2] - s[up ? 5 : 1] > 3 ? { s, up } : undefined; }), i = (up ? 5 : 1) + int(r, 0, 1), k = (up ? 11 : 3) - i, t = (s[i] + s[k]) / 2, v = s[i];
  return nu(r, l, `In order: ${s.map((x, j) => (j === i ? "?" : x)).join(", ")}. ${form(r, `The ${WQ[up ? 1 : 0]} is ${F(t)}. Find the missing number.`, `The ${WQ[up ? 1 : 0]} is ${F(t)}. What is the missing number?`)}`, v, [[t, "That is the quartile. It lies halfway between two numbers."], [2 * t, `That is the sum of the two numbers. Subtract ${s[k]}.`], [(s[i - 1] + s[i + 1]) / 2, "That is halfway between its neighbors. Use the quartile."], [(t + s[k]) / 2, "The quartile lies halfway, not the missing number."], [abs(t - s[k]), `That is only the distance from ${s[k]} to the quartile.`], [v + 1, "Check: the two middle numbers of this half must give the quartile."], [v - 1, "Check: the two middle numbers of this half must give the quartile."], [v + 2, "Check: the two middle numbers of this half must give the quartile."]], `The quartile is halfway between ${s[Math.min(i, k)] === v ? "the missing number" : s[k]} and ${s[Math.max(i, k)] === v ? "the missing number" : s[k]}. 2 ${X} ${F(t)} = ${F(2 * t)}, and ${minus(2 * t, s[k])}.`);
};

// ======================= 8.3.2: box plots =======================
const W5 = ["least number", "first quartile", "median", "third quartile", "greatest number"];
/** a scale of 20 marks and one or more boxes whose numbers stand on marks */
type Box = { from: number; st: number; b: L[] };
const boxes = (r: Rnd, k: number, ok: (b: L[]) => boolean = () => true, sts = [1, 2, 5]): Box => re(() => {
  const st = pick(r, sts), from = st * 5 * int(r, 0, st === 5 ? 1 : 5), b = Array.from({ length: k }, () => ladder(r, 5, 1, 19, 2).map((t) => from + t * st));
  return b.every((x) => x[4] - x[0] >= 10 * st && x[2] - x[1] !== x[3] - x[2]) && ok(b) ? { from, st, b } : undefined;
});
const bx = (B: Box, c?: Cx): Ex => ({ pic: { kind: "bplot", from: B.from, st: B.st, boxes: B.b, ...(B.b.length > 1 ? { names: ["A", "B"] } : {}), ...(c ? { t: c.t } : {}) } });
const bpA: Gen = (r, l) => {
  const c = mix(r), B = boxes(r, 1), b = B.b[0], i = int(r, 0, 4), v = b[i];
  return nu(r, l, form(r, `What is the ${W5[i]}?`, `Read the ${W5[i]} from the box plot.`), v, [...b.map((x, j): NC => [x, `That is the ${W5[j]}.`]).filter((_, j) => j !== i), [b[4] - b[0], "That is the range."], [v + B.st, `One small step on the scale is ${B.st}.`], [v - B.st, `One small step on the scale is ${B.st}.`]], ["The left line starts at the least number.", "The box starts at the first quartile.", "The red line in the box is the median.", "The box ends at the third quartile.", "The right line ends at the greatest number."][i], { ex: bx(B, c) });
};
const bpB: Gen = (r, l) => {
  const c = mix(r), B = boxes(r, 1), b = B.b[0], [t, v, w] = pick(r, [[`more than ${b[1]}`, 75, 1], [`more than ${b[2]}`, 50, 2], [`more than ${b[3]}`, 25, 3], [`less than ${b[1]}`, 25, 1], [`less than ${b[2]}`, 50, 2], [`less than ${b[3]}`, 75, 3], [`${b[1]} to ${b[3]}`, 50, 4], [`${b[0]} to ${b[2]}`, 50, 2]] as [string, number, number][]);
  return nu(r, l, form(r, `About what percent ${c.v} ${t} ${c.o}?`, `Roughly what percent ${c.v} ${t} ${c.o}?`).replace("have less", "have fewer"), v, [[25, "Each of the four parts is one quarter. Count the parts."], [50, "Each of the four parts is one quarter. Count the parts."], [75, "Each of the four parts is one quarter. Count the parts."], [100, "Those are all the data."], [Math.round((100 * (b[3] - b[1])) / (b[4] - b[0])), "The length of a part does not tell how many data it has."]], w === 4 ? "The box holds the middle half of the data: two quarters." : `The ${W5[w]} is ${b[w]}. On this side there is about ${v / 25 === 1 ? "one quarter" : v / 25 === 2 ? "one half" : "three quarters"} of the data.`, { p: true, ex: bx(B, c) });
};
const bn = (b: L) => `Box plot with ${and(b)}`;
const bpC: Gen = (r, l) => {
  const g = re(() => {
    const st = 1, from = 5 * int(r, 1, 8), x = srt(list(r, pick(r, [7, 8]), from + 1, from + 19)), b = five(x), o = other(x), s = x;
    if (!b.every(isInt) || b.some((v, i) => i && v - b[i - 1] < 1) || span(x) < 11 || b[3] - b[1] < 4) return undefined;
    const w = diff(bn, b, shuffled(r, [[[b[0], b[1], Math.round(b[2]) === b[1] + 1 ? b[2] + 1 : b[2] - 1, b[3], b[4]], "The red line must stand at the median."], [[b[0], b[1] + (b[2] - b[1] > 2 ? 2 : -1), b[2], b[3], b[4]], "The box must start at the first quartile."], [[b[0], b[1], b[2], b[3] + (b[4] - b[3] > 2 ? 2 : -1), b[4]], "The box must end at the third quartile."], [[s[1], b[1], b[2], b[3], s[s.length - 2]], "The lines must reach the least and the greatest number."]] as [L, string][])).filter(([a]) => a.every((v, i) => !i || v > a[i - 1]) && !(a[1] === o[0] && a[3] === o[1]));
    return w.length > 2 ? { x, b, w: w.slice(0, 3), from, st } : undefined;
  });
  const p = (b: L) => ({ kind: "bplot" as const, from: g.from, st: g.st, boxes: [b], sm: true as const });
  return tq(l, `${form(r, "Data", "In order")}: ${J(g.x)}. Which box plot fits?`, bn(g.b), g.w.map(([b, t]): TCand => [bn(b), t]), `The least number is ${g.b[0]}, the first quartile ${g.b[1]}, the median ${g.b[2]}, the third quartile ${g.b[3]}, and the greatest number ${g.b[4]}.`, { optionPics: Object.fromEntries([[bn(g.b), p(g.b)], ...g.w.map(([b]) => [bn(b), p(b)])]) });
};
const bpD: Gen = (r, l) => {
  const c = mix(r), i = pick(r, [1, 2, 2, 3]), B = boxes(r, 2, ([a, b]) => abs(a[i] - b[i]) > 3), [a, b] = B.b, [p, q] = a[i] > b[i] ? [a, b] : [b, a], v = p[i] - q[i], [P, Q] = a[i] > b[i] ? "AB" : "BA";
  return nu(r, l, form(r, `How much greater is the ${W5[i]} of ${P} than of ${Q}?`, `By how much is the ${W5[i]} of ${P} greater than of ${Q}?`), v, [...[0, 1, 2, 3, 4].filter((j) => j !== i).map((j): NC => [abs(a[j] - b[j]), `That compares the ${W5[j]}s.`.replace("numbers", "numbers of both")]), [p[i], `That is the ${W5[i]} of ${P}.`], [v + B.st, `One small step on the scale is ${B.st}.`], [v - B.st, `One small step on the scale is ${B.st}.`], [abs((p[4] - p[0]) - (q[4] - q[0])), "That compares the ranges."]], `The ${W5[i]} of ${P} is ${p[i]}, and that of ${Q} is ${q[i]}. ${minus(p[i], q[i])}.`, { ex: bx(B, c) });
};
const bpE: Gen = (r, l) => {
  const c = mix(r), B = boxes(r, 1), b = B.b[0], n = 4 * int(r, 6, 60), [t, k] = pick(r, [[`more than ${b[1]}`, 3], [`more than ${b[3]}`, 1], [`less than ${b[1]}`, 1], [`less than ${b[3]}`, 3], [`${b[1]} to ${b[3]}`, 2], [`less than ${b[2]}`, 2], [`${b[0]} to ${b[3]}`, 3]] as [string, number][]), v = (n / 4) * k;
  return nu(r, l, `About how many of ${n} ${c.es} ${c.v} ${t} ${c.o}?`.replace("have less", "have fewer"), v, [[(n / 4) * 1, "Count the parts of the box plot on this side."], [(n / 4) * 2, "Count the parts of the box plot on this side."], [(n / 4) * 3, "Count the parts of the box plot on this side."], [n, `Those are all the ${c.es}.`], [n / 5, "The five numbers cut the data into four parts, not five."], [25 * k, "That is the percent."], [n - 25 * k, `${25 * k}% of ${n} is not ${25 * k}.`]], `Each part has one quarter of the data: ${n} ${D} 4 = ${n / 4}. ${k === 1 ? "One part fits." : `${k === 2 ? "Two" : "Three"} parts fit: ${k} ${X} ${n / 4} = ${v}.`}`, { ex: bx(B, c) });
};
const bpF: Gen = (r, l) => {
  const c = mix(r), g = re(() => {
    const B = boxes(r, 2, undefined, [1, 2]), [a, b] = B.b, iq = (x: L) => x[3] - x[1], rg = (x: L) => x[4] - x[0], cmp = (f: (x: L) => number, s: (p: string, q: string) => string, t: string): [string, string, string] | undefined => (f(a) === f(b) ? undefined : f(a) > f(b) ? [s("A", "B"), s("B", "A"), t] : [s("B", "A"), s("A", "B"), t]);
    const S = [cmp((x) => x[2], (p, q) => `${p} has a greater median than ${q}`, "Compare the red lines."), cmp(rg, (p, q) => `${p} has a greater range than ${q}`, "Compare from end to end."), cmp(iq, (p, q) => `The box of ${p} is longer than that of ${q}`, "Compare the lengths of the boxes."), cmp((x) => x[4], (p) => `${p} has the greatest number of all`, "Compare the right ends of the lines."), cmp((x) => x[0], (_, q) => `${q} has the least number of all`, "Compare the left ends of the lines.")];
    if (S.some((x) => !x)) return undefined;
    const s = shuffled(r, S as [string, string, string][]);
    return { B, t: s[0][0], why: s[0][2], w: s.slice(1, 4).map((x): TCand => [x[1], `It is the other way around. ${x[2]}`]) };
  });
  return tq(l, form(r, "Which sentence is true?", "What do the two box plots show?"), g.t, g.w, g.why, { pic: bx(g.B, c).pic });
};

// ======================= 8.4.1: interpret frequency tables =======================
/** groups `w` wide from `from` on, with their frequencies */
type Gp = { from: number; w: number; xs: L };
const gl = (G: Gp, i: number) => `${G.from + i * G.w}–${G.from + (i + 1) * G.w - 1}`, lo = (G: Gp, i: number) => G.from + i * G.w;
const gps = (r: Rnd, k: number, n: number | undefined, mx: number, ok: (G: Gp) => boolean = () => true): Gp => re(() => { const w = pick(r, [5, 10, 10, 20]), from = w * int(r, w === 5 ? 1 : 0, w === 20 ? 1 : 3), xs = list(r, k, 1, mx); return (n === undefined || sum(xs) === n) && uniq(xs).length > 2 && ok({ from, w, xs }) ? { from, w, xs } : undefined; });
const gt = (G: Gp, c: Cx, ask?: number): Ex => ({ pic: { kind: "freq", head: [cap(c.o), cap(c.es)], rows: G.xs.map((v, i): [string, number] => [gl(G, i), v]), ...(ask === undefined ? {} : { ask }) } });
const ftA: Gen = (r, l) => {
  const c = big(r), G = gps(r, 5, undefined, 19), up = half(r), i = up ? int(r, 1, 3) : int(r, 2, 4), v = sum(up ? G.xs.slice(i) : G.xs.slice(0, i)), n = sum(G.xs), t = up ? `${lo(G, i)} or more` : `fewer than ${lo(G, i)}`;
  return nu(r, l, `How many ${c.es} have ${t} ${c.o}?`, v, [[up ? v - G.xs[i] : v + G.xs[i], up ? `The group ${gl(G, i)} counts, too.` : `The group ${gl(G, i)} starts with ${lo(G, i)}, so it does not count.`], [n - v, "Those are the other groups."], [up ? G.xs[i] : G.xs[i - 1], "That is only one group. Add all the groups that fit."], [n, "That is the sum of all the frequencies."], [up ? v + G.xs[i - 1] : v - G.xs[i - 1], up ? `The group ${gl(G, i - 1)} does not count.` : `The group ${gl(G, i - 1)} counts, too.`], [lo(G, i), `That is a number of ${c.o}.`]], `Add the groups that fit: ${add(up ? G.xs.slice(i) : G.xs.slice(0, i))} = ${v}.`.replace(/: (\d+) = \1\./, `: only one, with ${v}.`), { ex: gt(G, c) });
};
const ftB: Gen = (r, l) => {
  const c = big(r), n = pick(r, [20, 25, 40, 50]), { G, i, j } = re(() => { const G = gps(r, 4, n, 24), i = int(r, 0, 2), j = i + int(r, 0, 1); return isInt((100 * sum(G.xs.slice(i, j + 1))) / n) ? { G, i, j } : undefined; }), g = sum(G.xs.slice(i, j + 1)), v = (100 * g) / n;
  return nu(r, l, `What percent of the ${c.es} have ${lo(G, i)} to ${lo(G, j + 1) - 1} ${c.o}?`, v, [[g, "That is the frequency, not the percent."], [100 - v, "That is the percent of the other groups."], [25 * (j - i + 1), "The groups do not have the same frequency."], ...G.xs.map((f, k): NC => [(100 * f) / n, `That is the percent of the group ${gl(G, k)}.`]), [v + 10, "Divide again."], [v - 10, "Divide again."]], `There are ${add(G.xs)} = ${n} ${c.es}. ${g} ${D} ${n} = ${F(g / n)}, and that is ${F(v)}%.`, { p: true, ex: gt(G, c) });
};
/** the group of the median, if both middle numbers lie in one */
const medG = (xs: L): number | undefined => { const n = sum(xs), at = (k: number) => { let s = 0; for (let i = 0; i < xs.length; i++) { s += xs[i]; if (k <= s) return i; } return -1; }, [a, b] = [at((n + 1) >> 1), at((n + 2) >> 1)]; return a === b ? a : undefined; };
const medT = (G: Gp, c: Cx, k: number) => { const n = sum(G.xs), b = sum(G.xs.slice(0, k)), p = n % 2 ? `The median is number ${(n + 1) / 2} of ${n}` : `The median is between numbers ${n / 2} and ${n / 2 + 1} of ${n}`; return `${p}. ${k ? `Before the group ${gl(G, k)} there are ${b} ${c.es}` : `The first group has ${G.xs[0]} ${c.es}`}${k ? `, and with it ${b + G.xs[k]}` : ""}.`.replace(/there are 1 \w+/, `there is 1 ${c.e}`); };
const gq = (r: Rnd, G: Gp, k: number, most: string): TCand[] => shuffled(r, G.xs.map((_, i) => i).filter((i) => i !== k)).sort((a, b) => Number(G.xs[b] === Math.max(...G.xs)) - Number(G.xs[a] === Math.max(...G.xs))).slice(0, 3).map((i): TCand => [gl(G, i), G.xs[i] === Math.max(...G.xs) ? most : i < k ? "Less than half of the data come up to there." : "Half of the data come before this group."]);
const ftC: Gen = (r, l) => {
  const c = big(r), G = gps(r, 5, undefined, 15, (G) => { const k = medG(G.xs); return k !== undefined && G.xs[k] !== Math.max(...G.xs); }), k = medG(G.xs)!;
  return tq(l, form(r, "In which group is the median?", "Which group has the median in it?"), gl(G, k), gq(r, G, k, "That group has the highest frequency, but the median is the middle of all."), medT(G, c, k), { pic: gt(G, c).pic });
};
const ftD: Gen = (r, l) => {
  const c = big(r), G = gps(r, 4, undefined, 19), i = int(r, 1, 3), m = lo(G, i) + int(r, 1, G.w - 2), a = shuffled(r, [`How many ${c.es} have ${lo(G, i)} or more ${c.o}?`, `How many ${c.es} have fewer than ${lo(G, i)} ${c.o}?`, `How many ${c.es} were counted?`]);
  const no: TCand[] = [[`How many ${c.es} have exactly ${m} ${c.o}?`, `The table shows only the group ${gl(G, i)}, not each number in it.`], [`What is the greatest number of ${c.o}?`, "The last group shows where it is, but not which number it is."], [`What is the mode of the ${c.o}?`, "The table does not show the single numbers."], [`What is the exact range of the ${c.o}?`, "The table shows neither the least nor the greatest number."]];
  return tq(l, form(r, "Which question can you answer with this table?", "Which question does the table answer exactly?"), a[0], shuffled(r, no).slice(0, 3), "Adding the frequencies of whole groups is enough.", { pic: gt(G, c).pic });
};
const ftE: Gen = (r, l) => {
  const c = big(r), G = gps(r, 4, undefined, 19), mx = half(r), a = G.from, b = lo(G, 4) - 1, v = mx ? b - a : lo(G, 3) - (a + G.w - 1);
  return nu(r, l, form(r, `What is the ${mx ? "greatest" : "smallest"} range the data can have?`, `How ${mx ? "large" : "small"} can the range be?`), v, [[mx ? lo(G, 3) - (a + G.w - 1) : b - a, `That is the ${mx ? "smallest" : "greatest"} range they can have.`], [G.w * 4, "Subtract the least number from the greatest one."], [lo(G, 3) - a, `Take the ${mx ? "last" : "first"} number of the ${mx ? "last" : "last"} group.`], [G.w - 1, "That is the range inside one group."], [span(G.xs), "That is the range of the frequencies."], [mx ? b : lo(G, 3), "Subtract the least number."], [v + 1, "Subtract again."], [v - 1, "Subtract again."]], mx ? `The least number can be ${a}, and the greatest ${b}: ${minus(b, a)}.` : `The least number can be ${a + G.w - 1}, and the greatest ${lo(G, 3)}: ${minus(lo(G, 3), a + G.w - 1)}.`, { ex: gt(G, c) });
};
const ftF: Gen = (r, l) => {
  const c = big(r), n = pick(r, [20, 25, 30, 40, 50]), G = gps(r, 4, n, 24), k = int(r, 3, 12), i = int(r, 1, 3), g = sum(G.xs.slice(i)), v = g * k, N = n * k;
  return nu(r, l, `At this rate, how many of ${N} ${c.es} have ${lo(G, i)} or more?`, v, [[g, `That is the number for the first ${n} ${c.es}.`], [N - v, "Those are the other ones."], [G.xs[i] * k, "All the groups from there on count."], [N - (n - g), `The numbers must grow ${k} times as great.`], [N - n + g, `The numbers must grow ${k} times as great.`], [(g + (i ? G.xs[i - 1] : 0)) * k, `The group ${gl(G, i - 1)} does not count.`], [(G.w * 4 * k) / 2, "Use the frequencies."], [(N * (4 - i)) / 4, "The groups do not have the same frequency."]], `In the table ${g} of ${n} ${c.es} fit. ${N} ${D} ${n} = ${k}, and ${k} ${X} ${g} = ${v}.`, { ex: gt(G, c) });
};

// ======================= 8.4.2: create frequency tables =======================
/** a list whose numbers fill k groups */
const gList = (r: Rnd, k: number, n: number, ok: (G: Gp, x: L) => boolean = () => true): { G: Gp; x: L } => re(() => { const w = pick(r, [5, 10, 10]), from = w * int(r, 1, w === 5 ? 8 : 5), x = list(r, n, from, from + k * w - 1), xs = Array.from({ length: k }, (_, i) => x.filter((v) => Math.floor((v - from) / w) === i).length), G = { from, w, xs }; return xs.every((f) => f > 0) && uniq(x).length > n - 3 && ok(G, x) ? { G, x } : undefined; });
const inG = (G: Gp, x: L, i: number) => x.filter((v) => v >= lo(G, i) && v < lo(G, i + 1));
const cfA: Gen = (r, l) => {
  const c = big(r), { G, x, i } = re(() => { const g = gList(r, 4, int(r, 10, 12)), i = int(r, 0, 3); return g.G.xs[i] > 1 && g.x.some((v) => v === lo(g.G, i) || v === lo(g.G, i + 1) - 1) ? { ...g, i } : undefined; }), v = G.xs[i], y = inG(G, x, i);
  return nu(r, l, `${c.h}: ${J(x)}. ${form(r, `Which frequency belongs to the group ${gl(G, i)}?`, `You make a frequency table. What is the frequency of the group ${gl(G, i)}?`)}`, v, [[y.filter((w) => w !== lo(G, i) && w !== lo(G, i + 1) - 1).length, `Both ${lo(G, i)} and ${lo(G, i + 1) - 1} belong to the group.`], [x.length, "That is how many numbers there are in all."], [x.length - v, "Those are the numbers of the other groups."], [G.w, "That is how many numbers fit in the group, not how often they come."], [G.xs[(i + 1) % 4], `That is the frequency of the group ${gl(G, (i + 1) % 4)}.`], [v + 1, "Count again, and cross out each number you count."], [v - 1, "Count again, and cross out each number you count."], [v + 2, "Count again, and cross out each number you count."]], `These numbers belong to it: ${J(srt(y))}. There are ${v}.`);
};
const cfB: Gen = (r, l) => {
  const c = big(r), n = pick(r, [10, 10, 5]), { G, x, i } = re(() => { const g = gList(r, n === 5 ? 3 : 4, n), i = int(r, 0, g.G.xs.length - 1); return g.G.xs[i] > 1 && g.G.xs[i] < n - 1 ? { ...g, i } : undefined; }), g = G.xs[i], v = (100 * g) / n;
  return nu(r, l, `${c.h}: ${J(x)}. ${form(r, `A table shows percents. Which percent belongs to ${gl(G, i)}?`, `What percent of the numbers go into the group ${gl(G, i)}?`)}`, v, [[g, "That is the frequency. Write it as a percent of all the numbers."], [100 - v, "That is the percent of the other groups."], [100 / G.xs.length, "The groups do not have the same frequency."], [v + 100 / n, "Count again, and cross out each number you count."], [v - 100 / n, "Count again, and cross out each number you count."], [v + 200 / n, "Count again, and cross out each number you count."]], `${g} of the ${n} numbers belong to it: ${J(srt(inG(G, x, i)))}. ${g} ${D} ${n} = ${F(g / n)}, and that is ${F(v)}%.`, { p: true });
};
const cfC: Gen = (r, l) => {
  const w = pick(r, [4, 6, 8, 12, 15, 20, 25]), f = w * int(r, 0, 5), k = pick(r, [2, 3, 4]), G = { from: f, w, xs: [] }, a = lo(G, k), t = (x: number, y: number) => `${x}–${y}`, nth = ["", "", "third", "fourth", "fifth"][k];
  return tq(l, `${form(r, "A frequency table has equal groups:", "All groups of a table have the same size:")} ${gl(G, 0)}, ${gl(G, 1)}, and so on. ${form(r, `Which is the ${nth} group?`, `What is the ${nth} group?`)}`, t(a, a + w - 1), shuffled(r, [[t(a, a + w), `The number ${a + w} would be in two groups.`], [t(a - 1, a + w - 2), `The number ${a - 1} is already in the group before.`], [t(a + w, a + 2 * w - 1), "That is one group too far."], [t(a, a + w - 2), "This group is smaller than the others."]] as TCand[]), `Each group has ${w} numbers. The ${nth} group starts with ${a} and ends with ${a + w - 1}.`);
};
const cfD: Gen = (r, l) => {
  const { a, b, w, v, f } = re(() => { const w = pick(r, [5, 10, 20, 25]), a = int(r, 3, 60), f = Math.floor(a / w) * w, b = a + int(r, 3 * w, 8 * w), v = Math.floor(b / w) - f / w + 1; return v > 3 && b % w > 0 && a > f ? { a, b, w, v, f } : undefined; });
  return nu(r, l, form(r, `The data go from ${a} to ${b}. The first group of a frequency table is ${f}–${f + w - 1}, and all groups have the same size. How many groups do you need?`, `The least number is ${a}, the greatest is ${b}. You start with the group ${f}–${f + w - 1}. How many equal groups does the table need?`), v, [[Math.floor((b - a) / w), "Write the groups down one by one. The first and the last one count."], [v - 1, `The group of ${b} counts, too.`], [v + 1, `The group of ${b} is the last one.`], [w, "That is how many numbers fit in one group."], [b - a, "That is the range of the data."], [v + 2, `The group of ${b} is the last one.`], [v - 2, `The groups must reach ${b}.`]], `The groups start with ${Array.from({ length: v }, (_, i) => f + i * w).join(", ")}. That makes ${v} groups.`);
};
const cfE: Gen = (r, l) => {
  const c = big(r), { G, x, i, d } = re(() => { const g = gList(r, 4, 8), i = int(r, 0, 3), d = pick(r, [1, -1]); return g.G.xs[i] + d > 0 ? { ...g, i, d } : undefined; }), bad = { ...G, xs: G.xs.map((f, j) => (j === i ? f + d : f)) };
  return tq(l, `Data: ${J(x)}. ${form(r, "Which group is wrong?", "Where is the mistake?")}`, gl(G, i), shuffled(r, [0, 1, 2, 3].filter((j) => j !== i)).map((j): TCand => [gl(G, j), `This group is right: ${J(srt(inG(G, x, j)))}.`]), `The group has ${G.xs[i]} ${G.xs[i] === 1 ? "number" : "numbers"}, not ${bad.xs[i]}: ${J(srt(inG(G, x, i)))}.`, { pic: gt(bad, c).pic });
};
const cfF: Gen = (r, l) => {
  const c = big(r), { G, i, p, v, S } = re(() => { const p = pick(r, [10, 20, 25, 40, 50]), G = gps(r, 4, undefined, 24), i = int(r, 0, 3), S = sum(G.xs) - G.xs[i], v = (S * p) / (100 - p); return isInt(v) && v > 1 && v < 40 ? { G: { ...G, xs: G.xs.map((f, j) => (j === i ? v : f)) }, i, p, v, S } : undefined; });
  return nu(r, l, form(r, `${p}% of all the ${c.es} belong to "?". Which number is it?`, `The group with "?" has ${p}% of the ${c.es}. How many?`), v, [[(S * p) / 100, `The ${S} are only the other ${100 - p}%.`], [p, "That is the percent, not the frequency."], [S, "That is the sum of the other groups."], [S / 3, "That is the mean of the other groups."], [S + v, `That is the number of all the ${c.es}.`], [abs(100 - S), `The whole is not 100 ${c.es}.`], [v + 1, "Check the percent of the whole."], [v - 1, "Check the percent of the whole."], [v + 2, "Check the percent of the whole."]], `The other groups have ${add(G.xs.filter((_, j) => j !== i))} = ${S}. That is ${100 - p}% of all, so all are ${S + v}, and ${minus(S + v, S)}.`, { ex: gt(G, c, i) });
};

// ======================= 8.4.3: interpret histograms =======================
const hp = (G: Gp, by: number, c?: Cx, ask?: number): Hist => ({ kind: "hist", from: G.from, w: G.w, vals: G.xs, by, ...(c ? { t: c.t } : {}), ...(ask === undefined ? {} : { ask }) });
/** bars that end at lines or halfway between two of them */
const hg = (r: Rnd, k: number, ok: (G: Gp, n: number) => boolean = () => true, n?: number): { G: Gp; by: number } => re(() => { const by = pick(r, [1, 2, 2]), w = pick(r, [5, 10, 10, 20]), from = w * int(r, w === 5 ? 1 : 0, w === 20 ? 1 : 3), xs = list(r, k, 1, by === 1 ? 6 : 12), G = { from, w, xs }; return Math.max(...xs) > 3 * by && uniq(xs).length > 3 && (n === undefined || sum(xs) === n) && ok(G, sum(xs)) ? { G, by } : undefined; });
const ihA: Gen = (r, l) => {
  const c = mix(r), { G, by } = hg(r, 5), up = half(r), i = up ? int(r, 1, 3) : int(r, 2, 4), v = sum(up ? G.xs.slice(i) : G.xs.slice(0, i)), n = sum(G.xs), k = lo(G, i);
  return nu(r, l, `How many ${c.es} ${c.v} ${up ? `${k} ${c.o} or more` : `less than ${k} ${c.o}`}?`.replace("have less than", "have fewer than"), v, [[up ? v - G.xs[i] : v + G.xs[i], up ? `The bar ${gl(G, i)} counts, too.` : `The bar ${gl(G, i)} starts with ${k}, so it does not count.`], [n - v, "Those are the other bars."], [up ? 5 - i : i, "That counts the bars. Add their heights."], [n, "Those are all the bars together."], [up ? v + G.xs[i - 1] : v - G.xs[i - 1], up ? `The bar ${gl(G, i - 1)} does not count.` : `The bar ${gl(G, i - 1)} counts, too.`], [v + 1, "Read the heights of the bars again."], [v - 1, "Read the heights of the bars again."]], `Add the heights of the bars that fit: ${add(up ? G.xs.slice(i) : G.xs.slice(0, i))} = ${v}.`, { ex: { pic: hp(G, by, c) } });
};
const ihB: Gen = (r, l) => {
  const c = mix(r), { G, by } = hg(r, int(r, 4, 5)), n = sum(G.xs), k = G.xs.length;
  return nu(r, l, form(r, `How many ${c.es} does the histogram show?`, `How many ${c.es} are there in all?`), n, [[k, "That counts the bars. Add their heights."], [Math.max(...G.xs), "That is only the highest bar."], [lo(G, k) - 1, `That is a number of ${c.o}.`], [n - G.xs[0], "The first bar counts, too."], [n + G.xs[0], "Add each bar once."], [n + 1, "Read the heights of the bars again."], [n - 1, "Read the heights of the bars again."], [n + 2, "Read the heights of the bars again."]], `The height of each bar is a frequency: ${add(G.xs)} = ${n}.`, { ex: { pic: hp(G, by, c) } });
};
const ihC: Gen = (r, l) => {
  const c = mix(r), n = pick(r, [20, 25, 40]), { G, by } = hg(r, 5, undefined, n), i = int(r, 0, 3), j = i + int(r, 0, 1), g = sum(G.xs.slice(i, j + 1)), v = (100 * g) / n;
  return nu(r, l, `What percent of the ${c.es} ${c.v} ${lo(G, i)} to ${lo(G, j + 1) - 1} ${c.o}?`, v, [[g, "That is the number, not the percent."], [100 - v, "That is the percent of the other bars."], [20 * (j - i + 1), "The bars do not have the same height."], ...G.xs.map((f, k): NC => [(100 * f) / n, `That is the percent of the bar ${gl(G, k)}.`]), [v + 10, "Divide again."], [v - 10, "Divide again."]], `There are ${add(G.xs)} = ${n} ${c.es}. ${g} ${D} ${n} = ${F(g / n)}, and that is ${F(v)}%.`, { p: true, ex: { pic: hp(G, by, c) } });
};
const ihD: Gen = (r, l) => {
  const c = mix(r), { G, by } = hg(r, 5, (G) => { const k = medG(G.xs); return k !== undefined && G.xs[k] !== Math.max(...G.xs); }), k = medG(G.xs)!;
  return tq(l, form(r, "Which bar has the median in it?", "In which group is the median?"), gl(G, k), gq(r, G, k, "That is the highest bar, but the median is the middle of all."), medT(G, c, k), { pic: hp(G, by, c) });
};
const ihE: Gen = (r, l) => {
  const c = mix(r), { G, by, i } = re(() => { const h = hg(r, 5), i = int(r, 1, 3); return sum(h.G.xs.slice(0, i)) > 1 ? { ...h, i } : undefined; }), g = sum(G.xs.slice(0, i)), un = `under ${lo(G, i)} ${c.o}`, m = lo(G, i) + int(r, 1, G.w - 2);
  return tq(l, form(r, "Which sentence must be true?", "Which sentence does the histogram prove?"), `${g} ${c.es} ${c.v} ${un}`, shuffled(r, [[`${g + G.xs[i]} ${c.es} ${c.v} ${un}`, `The bar ${gl(G, i)} does not count.`], [`The greatest number is ${lo(G, 5) - 1}`, "It is in the last group, but you do not know where."], [`The range is ${lo(G, 5) - 1 - G.from}`, "You know neither the least nor the greatest number."], [`No ${c.e} ${c.v === "have" ? "has" : `${c.v}s`} ${m} ${c.o}`, `The bar ${gl(G, i)} can have such a ${c.e} in it.`]] as TCand[]).slice(0, 3), `Add the bars before ${lo(G, i)}. A histogram does not show single numbers.`, { pic: hp(G, by, c) });
};
const ihF: Gen = (r, l) => {
  const c = mix(r), { G, by } = hg(r, 5), i = int(r, 1, 3), k = lo(G, i) + Math.floor(G.w / 2) + (G.w === 5 ? 0 : 0), mx = half(r), a = sum(G.xs.slice(i)), b = sum(G.xs.slice(i + 1)), v = mx ? a : b;
  return nu(r, l, `At ${mx ? "most" : "least"} how many ${c.es} ${c.v} ${k} ${c.o} or more?`, v, [[mx ? b : a, mx ? `The numbers of the bar ${gl(G, i)} could all be ${k} or more.` : `The numbers of the bar ${gl(G, i)} could all be less than ${k}.`], [b + G.xs[i] / 2, `You do not know that half of the bar ${gl(G, i)} fits.`], [G.xs[i], "That is only one bar."], [sum(G.xs), "Those are all the bars together."], [sum(G.xs) - v, "Those are the other bars."], [v + 1, "Read the heights of the bars again."], [v - 1, "Read the heights of the bars again."]], mx ? `Everything in the bar ${gl(G, i)} could fit: ${add(G.xs.slice(i))} = ${a}.` : `Maybe nothing in the bar ${gl(G, i)} fits. Only the bars after it are sure${i < 3 ? `: ${add(G.xs.slice(i + 1))} = ${b}` : `: ${b}`}.`, { ex: { pic: hp(G, by, c) } });
};

// ======================= 8.4.4: create histograms =======================
const cgA: Gen = (r, l) => {
  const c = big(r), { G, x, i } = re(() => { const g = gList(r, 4, int(r, 9, 11)), i = int(r, 0, 3); return g.G.xs[i] > 1 && g.x.some((v) => v === lo(g.G, i) || v === lo(g.G, i + 1) - 1) ? { ...g, i } : undefined; }), v = G.xs[i];
  return nu(r, l, `${c.h}: ${J(x)}. ${form(r, `How high is the bar ${gl(G, i)} in a histogram?`, `You draw a histogram. How high must the bar ${gl(G, i)} be?`)}`, v, [[x.length, "That is how many numbers there are in all."], [x.length - v, "Those are the numbers of the other bars."], [G.w, "That is how wide the bar is, not how high."], [Math.max(...inG(G, x, i)), "That is the greatest number of the group. Count the numbers."], [v + 1, "Count again, and cross out each number you count."], [v - 1, "Count again, and cross out each number you count."], [v + 2, "Count again, and cross out each number you count."], [v - 2, "Count again, and cross out each number you count."]], `These numbers belong to it: ${J(srt(inG(G, x, i)))}. So the bar has a height of ${v}.`);
};
const hn = (G: Gp) => `Bars of ${and(G.xs)} from ${G.from} to ${lo(G, G.xs.length) - 1}`;
const cgB: Gen = (r, l) => {
  const g = re(() => {
    const { G, x } = gList(r, 4, int(r, 7, 8), (G) => Math.max(...G.xs) < 6 && uniq(G.xs).length > 1), i = int(r, 0, 3), j = int(r, 0, 3), f = (e: (y: L) => void): Gp => { const y = [...G.xs]; e(y); return { ...G, xs: y }; };
    if (i === j || G.xs[i] < 2) return undefined;
    const w = diff(hn, G, shuffled(r, [[f((y) => { y[i]--; y[j]++; }), `One number belongs to the bar ${gl(G, i)}, not to ${gl(G, j)}.`], [f((y) => { y.reverse(); }), "The bars stand in the wrong order."], [f((y) => { [y[i], y[j]] = [y[j], y[i]]; }), `The bars ${gl(G, i)} and ${gl(G, j)} are swapped.`], [f((y) => { y[j]++; }), `The bar ${gl(G, j)} is one too high.`]] as [Gp, string][]));
    return w.length > 2 && w.every(([h]) => Math.max(...h.xs) < 7) ? { G, x, w: w.slice(0, 3) } : undefined;
  });
  return tq(l, `Data: ${J(g.x)}. ${form(r, "Which histogram fits?", "Find the histogram.")}`, hn(g.G), g.w.map(([h, t]): TCand => [hn(h), t]), `Count the numbers of each group: ${and(g.G.xs)}.`, { optionPics: Object.fromEntries([[hn(g.G), { ...hp(g.G, 1), sm: true }], ...g.w.map(([h]) => [hn(h), { ...hp(h, 1), sm: true }])]) });
};
const cgC: Gen = (r, l) => {
  const c = big(r), { G, by } = hg(r, 5), i = int(r, 0, 4), n = sum(G.xs), v = G.xs[i], S = n - v;
  return nu(r, l, form(r, `There are ${n} ${c.es} in all. How high is the missing bar?`, `For ${n} ${c.es}, how high must the missing bar be?`), v, [[S, "That is the sum of the other bars."], [S / 4, "That is the mean of the other bars."], [Math.max(...G.xs.filter((_, j) => j !== i)), "The missing bar does not have to be as high as another one."], [n / 5, "The bars do not have the same height."], [n - S + G.xs[(i + 1) % 5], `You left out the bar ${gl(G, (i + 1) % 5)}.`], [v + 1, "Read the heights of the bars again."], [v - 1, "Read the heights of the bars again."], [v - 2, "Read the heights of the bars again."]], `The other bars are ${add(G.xs.filter((_, j) => j !== i))} = ${S}, and ${minus(n, S)}.`, { ex: { pic: hp(G, by, c, i) } });
};
const cgD: Gen = (r, l) => {
  const c = big(r), [st, ...w] = pick(r, [[2, 1, 20, 50], [5, 1, 2, 50], [10, 2, 5, 100], [20, 5, 10, 200], [50, 10, 20, 500], [100, 20, 50, 1000]]), k = pick(r, [5, 6]), x = re(() => { const x = list(r, 4, st, st * k), m = Math.max(...x); return m > Math.max(...w.filter((v) => v < st)) * k && m > st * (k - 2) && uniq(x).length === 4 ? x : undefined; }), t = (v: number) => `Steps of ${v}`, m = Math.max(...x);
  return tq(l, `${form(r, `The bars of a histogram stand for ${and(x)} ${c.es}.`, `The frequencies for a histogram are ${and(x)}.`)} ${form(r, `The scale has ${k} steps, starting at 0. Which steps fit best?`, `There is room for ${k} steps up from 0. Which steps are best?`)}`, t(st), w.map((v): TCand => [t(v), v < st ? `The scale ends at ${k * v}, too low for ${m}.` : "All the bars would be too low to read."]), `${k} ${X} ${st} = ${k * st}, just enough for ${m}.`);
};
const cgE: Gen = (r, l) => {
  const c = big(r), { G, by, y } = re(() => { const { G, by } = hg(r, 6), y = [0, 2, 4].map((i) => G.xs[i] + G.xs[i + 1]), s = srt(y); return s[2] > s[1] && G.w < 20 && Math.max(...G.xs) !== s[2] ? { G, by, y } : undefined; }), mx = half(r), v = mx ? Math.max(...y) : Math.min(...y), k = y.indexOf(v), i = G.xs.indexOf(Math.max(...G.xs)), nx = [i - 1, i + 1].filter((j) => j >= 0 && j < 6);
  return nu(r, l, form(r, `Make groups of ${2 * G.w}. How high is the ${mx ? "highest" : "lowest"} bar?`, `New groups are ${2 * G.w} wide. How high is the ${mx ? "highest" : "lowest"} bar?`), v, [[mx ? Math.max(...G.xs) : Math.min(...G.xs), "That is a bar of the old histogram."], [2 * (mx ? Math.max(...G.xs) : Math.min(...G.xs)), "Add two neighbors, do not double one bar."], ...nx.map((j): NC => [G.xs[i] + G.xs[j], `Those two bars do not come together. The first group is ${G.from}–${G.from + 2 * G.w - 1}.`]), ...y.map((h, j): NC => [h, `That is the bar ${G.from + 2 * j * G.w}–${G.from + 2 * (j + 1) * G.w - 1}.`]), [v / 2, "The heights are added, not averaged."], [v + 1, "Read the heights of the bars again."], [v - 1, "Read the heights of the bars again."]], `Add two neighbors: the new bars are ${and(y)}. The ${mx ? "highest" : "lowest"} is ${G.from + 2 * k * G.w}–${G.from + 2 * (k + 1) * G.w - 1}: ${G.xs[2 * k]} + ${G.xs[2 * k + 1]} = ${v}.`, { ex: { pic: hp(G, by, c) } });
};
const cgF: Gen = (r, l) => {
  const c = big(r), { G, x, i, d } = re(() => { const g = gList(r, 4, 8), i = int(r, 0, 3), d = pick(r, [1, -1]); return g.G.xs[i] + d > 0 && Math.max(...g.G.xs) < 6 ? { ...g, i, d } : undefined; }), bad = { ...G, xs: G.xs.map((f, j) => (j === i ? f + d : f)) };
  return tq(l, `Data: ${J(x)}. ${form(r, "Which bar is wrong?", "Find the wrong bar.")}`, gl(G, i), shuffled(r, [0, 1, 2, 3].filter((j) => j !== i)).map((j): TCand => [gl(G, j), `This bar is right: ${J(srt(inG(G, x, j)))}.`]), `The bar must have a height of ${G.xs[i]}, not ${bad.xs[i]}: ${J(srt(inG(G, x, i)))}.`, { pic: hp(bad, 1, c) });
};

// ======================= 8.5.1: mean absolute deviation =======================
const devW = (x: L, m = mean(x)) => { const d_ = x.map((v) => abs(v - m)); return `The distances from ${F(m)} are ${J(d_)}. Their sum is ${F(sum(d_))}, and ${F(sum(d_))} ${D} ${x.length} = ${F(mean(d_))}.`; };
const madC = (x: L): NC[] => [[sum(devs(x)), "That is the sum of the distances. Divide it."], [mean(x), "That is the mean of the data."], [span(x), "That is the range."], [span(x) / 2, "That is half of the range."], [sum(devs(x)) / (x.length - 1), `Divide by ${x.length}: every number counts.`], [Math.max(...devs(x)), "That is the greatest distance."], [med(devs(x)), "That is the median of the distances."]];
const maA: Gen = (r, l) => {
  const c = mix(r), { m, a } = re(() => { const m = 2 * int(r, 12, 90) / 4, a = int(r, 5, 60); return abs(m - a) > 2 && abs(m - a) !== a ? { m, a } : undefined; }), v = abs(m - a);
  return nu(r, l, form(r, `The mean of some ${c.es} is ${F(m)} ${c.o}. One ${c.e} has a value of ${a}. What is its absolute deviation from the mean?`, `Some ${c.es} have a mean of ${F(m)} ${c.o}. How far from the mean is the value ${a}?`), v, [[m + a, "Subtract to find a distance."], [m, "That is the mean itself."], [a, "That is the value itself."], [v / 2, "That is only half of the distance."], [(m + a) / 2, "That is halfway between the two numbers."], [v + 1, "Subtract again."], [v - 1, "Subtract again."], [v + 0.5, "Subtract again."]], `The absolute deviation is the distance from the mean: ${minus(Math.max(m, a), Math.min(m, a))}.`, { d: true });
};
/** distances can come from a mean only if those below and above it have the same sum */
const split = (d_: L) => { let s = new Set([0]); for (const x of d_) s = new Set([...s].flatMap((t) => [t + x, t - x])); return s.has(0); };
const maB: Gen = (r, l) => {
  const n = int(r, 4, 6), d_ = re(() => { const d_ = list(r, n, 0, 12); return one(mean(d_)) && mean(d_) !== med(d_) && uniq(d_).length > 3 && sum(d_) > 8 && sum(d_) % 2 === 0 && Math.max(...d_) * 2 <= sum(d_) && split(d_) ? d_ : undefined; }), v = mean(d_), z = d_.filter((x) => x).length;
  return nu(r, l, `${form(r, `The distances of ${n} numbers from their mean are ${and(d_)}.`, `Someone writes down how far ${n} numbers are from their mean: ${J(d_)}.`)} ${form(r, "What is the mean absolute deviation?", "Find the mean absolute deviation.")}`, v, [[sum(d_), "That is the sum. Divide it by the number of distances."], [med(d_), "That is the median of the distances."], [Math.max(...d_), "That is the greatest distance."], [z < n ? sum(d_) / z : 0, "A distance of 0 counts, too."], [sum(d_) / (n - 1), `Divide by ${n}, not by ${n - 1}.`], [span(d_), "That is the range of the distances."], [v + 1, "Add the distances again."], [v - 1, "Add the distances again."]], `${add(d_)} = ${sum(d_)}, and ${sum(d_)} ${D} ${n} = ${F(v)}.`, { d: true });
};
const maC: Gen = (r, l) => {
  const c = mix(r), n = pick(r, [4, 5, 6]), x = re(() => { const x = list(r, n, c.lo, Math.min(c.hi, c.lo + 30)); return isInt(mean(x)) && one(mad(x)) && mad(x) > 1.5 && uniq(x).length > 3 ? x : undefined; });
  return nu(r, l, `${c.h}: ${J(x)}. ${form(r, `The mean is ${F(mean(x))}. What is the mean absolute deviation?`, `Their mean is ${F(mean(x))}. Find the mean absolute deviation.`)}`, mad(x), madC(x), devW(x), { d: true });
};
const maD: Gen = (r, l) => {
  const c = mix(r), n = pick(r, [4, 5]), x = re(() => { const x = list(r, n, c.lo, Math.min(c.hi, c.lo + 36)); return one(mean(x), mad(x)) && isInt(mean(x)) && mad(x) > 2 && uniq(x).length === n ? x : undefined; });
  return nu(r, l, `${c.h}: ${J(x)}. ${form(r, "Find the mean absolute deviation.", "What is the mean absolute deviation?")}`, mad(x), madC(x), `The mean is ${F(sum(x))} ${D} ${n} = ${F(mean(x))}. ${devW(x)}`, { d: true });
};
const maE: Gen = (r, l) => {
  const hi = half(r), g = re(() => { const m = int(r, 12, 60), n = 4, S = Array.from({ length: 4 }, () => { const a = int(r, 1, 9), b = int(r, 0, 9); return shuffled(r, [m - a, m + a, m - b, m + b]); }), d_ = S.map(mad), k = d_.indexOf(hi ? Math.max(...d_) : Math.min(...d_)); return uniq(d_).length === n && new Set(S.map((s) => J(srt(s)))).size === n ? { m, S, d_, k } : undefined; });
  return tq(l, form(r, `Each list has a mean of ${g.m}. Which one has the ${hi ? "greatest" : "least"} mean absolute deviation?`, `The mean of every list is ${g.m}. Whose mean absolute deviation is the ${hi ? "greatest" : "least"}?`), J(g.S[g.k]), [0, 1, 2, 3].filter((i) => i !== g.k).map((i): TCand => [J(g.S[i]), `Its mean absolute deviation is ${F(g.d_[i])}.`]), `Its distances from ${g.m} are ${J(devs(g.S[g.k]))}, so its mean absolute deviation is ${F(g.d_[g.k])}.`);
};
const maF: Gen = (r, l) => {
  const c = half(r) ? sml(r) : big(r), P = dots(r, c, int(r, 6, 8), pick(r, [5, 8, 10]), (x) => isInt(mean(x)) && one(mad(x)) && mad(x) > 1);
  return nu(r, l, form(r, "What is the mean absolute deviation?", `Find the mean absolute deviation of the ${c.o}.`), mad(P.x), madC(P.x), `${say(P)} Their mean is ${F(mean(P.x))}. ${devW(P.x)}`, { d: true, ex: { pic: dp(P, c) } });
};

// ======================= 8.5.2: interquartile range =======================
const iqr = (x: L) => Q3(x) - Q1(x);
const iqC = (b: L): NC[] => [[b[4] - b[0], "That is the range. Use the quartiles."], [b[2], "That is the median."], [b[3], "That is the third quartile."], [b[1], "That is the first quartile."], [b[4] - b[1], "Subtract from the third quartile, not from the greatest number."], [b[3] - b[0], "Subtract the first quartile, not the least number."], [b[2] - b[1], "That is only the lower half of the box."], [b[3] - b[2], "That is only the upper half of the box."], [(b[1] + b[3]) / 2, "Subtract the quartiles, do not take their mean."]];
/** a question about the interquartile range of a list; the other custom's value is never an option */
const iqz = (r: Rnd, l: Parameters<Gen>[1], q: string, x: L, ex?: Ex) => re(() => { const o = other(x), w = nu(r, l, q, iqr(x), iqC(five(x)), `The lower half is ${J(halves(x)[0])}, and its middle is ${F(Q1(x))}. The upper half is ${J(halves(x)[1])}, and its middle is ${F(Q3(x))}. ${minus(Q3(x), Q1(x))}.`, { d: true, ex }); return o[1] - o[0] !== iqr(x) && w.wrong.some((y) => y.option === F(o[1] - o[0])) ? undefined : w; });
const iqQ = (r: Rnd) => form(r, "What is the interquartile range?", "Find the interquartile range.");
const iqA: Gen = (r, l) => {
  const c = big(r), b = ladder(r, 5, c.lo, c.hi, 3), v = b[3] - b[1];
  return nu(r, l, `${form(r, `The five numbers of a box plot are ${and(b)}.`, `A box plot shows the least number ${b[0]}, the quartiles ${b[1]} and ${b[3]}, the median ${b[2]}, and the greatest number ${b[4]}.`)} ${iqQ(r)}`, v, iqC(b), `The third quartile minus the first quartile: ${minus(b[3], b[1])}.`);
};
const iqB: Gen = (r, l) => { const c = big(r), x = ladder(r, pick(r, [6, 7, 10]), c.lo, c.hi); return iqz(r, l, `In order: ${J(x)}. ${iqQ(r)}`, x); };
const iqC_: Gen = (r, l) => { const c = big(r), B = boxes(r, 1); return nu(r, l, form(r, "What is the interquartile range?", "Read the interquartile range from the box plot."), B.b[0][3] - B.b[0][1], iqC(B.b[0]), `It is the length of the box: ${minus(B.b[0][3], B.b[0][1])}.`, { ex: bx(B, c) }); };
const iqD: Gen = (r, l) => { const c = big(r), x = re(() => { const x = shuffled(r, ladder(r, pick(r, [6, 7, 8]), c.lo, c.hi)); return x.every((v, i) => !i || v > x[i - 1]) ? undefined : x; }); return iqz(r, l, `${c.h}: ${J(x)}. ${iqQ(r)}`, x); };
const iqE: Gen = (r, l) => { const c = half(r) ? sml(r) : big(r), P = dots(r, c, 8, pick(r, [9, 10, 11, 12]), (x) => iqr(x) >= 3); return iqz(r, l, form(r, "What is the interquartile range?", `Find the interquartile range of the ${c.o}.`), P.x, { pic: dp(P, c) }); };
const iqF: Gen = (r, l) => {
  const { a, p, q, s, R } = re(() => { const a = int(r, 5, 40), p = int(r, 3, 15), q = int(r, 5, 30), s = int(r, 2, 15); return p !== s && p + s !== q ? { a, p, q, s, R: p + q + s } : undefined; }), top = half(r), v = top ? s : a + p + q;
  return nu(r, l, `A box plot starts at ${a}. Its range is ${R}, and its interquartile range is ${q}. The first quartile is ${p} more than the least number. ${top ? form(r, "How far is it from the third quartile to the greatest number?", "How long is the line from the box to the greatest number?") : form(r, "What is the third quartile?", "At which number does the box end?")}`, v, top ? [[R - q, "The part before the box counts, too."], [p, "The two lines do not have to be equally long."], [R - p, "The box counts, too."], [a + R, "That is the greatest number."], [(R - q) / 2, "The two lines do not have to be equally long."], [a + p + q, "That is the third quartile."], [v + 1, "Subtract again."], [v - 1, "Subtract again."]] : [[a + R, "That is the greatest number."], [a + p, "That is the first quartile."], [a + q, "The box starts at the first quartile, not at the least number."], [p + q, `The box plot starts at ${a}, not at 0.`], [a + R - q, "The box does not end there: start from the first quartile."], [v + 1, "Add again."], [v - 1, "Add again."]], top ? `The range has three parts: ${R} ${M} ${p} ${M} ${q} = ${s}.` : `The first quartile is ${a} + ${p} = ${a + p}, and ${a + p} + ${q} = ${v}.`);
};

// ======================= 8.5.3: interpret measures of center and variability =======================
const icA: Gen = (r, l) => {
  const iq = half(r), w = iq ? "interquartile range" : "mean absolute deviation", { n, d_ } = re(() => { const n = Array.from({ length: 4 }, () => who(r)), d_ = list(r, 4, 6, 60).map((v) => v / (iq ? 2 : 4)); return new Set(n).size === 4 && uniq(d_.map((v) => Math.round(v * 10))).length === 4 && one(...d_) ? { n, d_ } : undefined; }), hi = half(r), k = d_.indexOf(hi ? Math.max(...d_) : Math.min(...d_)), m = int(r, 15, 60);
  return tq(l, `Four players have the same ${iq ? "median" : "mean"}, ${m} points. The ${w} is ${n.map((x, i) => `${F(d_[i])} for ${x}`).join(", ").replace(/, (?=[^,]*$)/, ", and ")}. ${hi ? form(r, "Whose points vary most?", "Who plays least evenly?") : form(r, "Whose points vary least?", "Who plays most evenly?")}`, n[k], [0, 1, 2, 3].filter((i) => i !== k).map((i): TCand => [n[i], `With ${F(d_[i])}, the points of ${n[i]} vary ${hi ? "less" : "more"}.`]), `A ${hi ? "great" : "small"} ${w} means that the points are ${hi ? "far apart" : "close together"}.`);
};
const icB: Gen = (r, l) => {
  const c = unt(r), n = int(r, 7, 15), v = int(r, 9, 40), k = int(r, 0, 4), w = ["mean", "median", "mode", "range", "mean absolute deviation"], y = c.v === "weigh" ? "heavy" : c.t.startsWith("Height") ? "tall" : "long";
  const T = [`If all were equally ${y}, each would ${c.v} ${v} ${c.o}`, `Half of them ${c.v} ${v} ${c.o} or less`, `${v} ${c.o} comes most often`, `The greatest and the least differ by ${v} ${c.o}`, `On average, they are ${v} ${c.o} away from the mean`], who_ = ["the mean", "the median", "the mode", "the range", "the mean absolute deviation"];
  return tq(l, form(r, `For ${n} ${c.es}, the ${w[k]} is ${v} ${c.o}. What does this mean?`, `The ${w[k]} of ${n} ${c.es} is ${v} ${c.o}. What does it tell you?`), T[k], shuffled(r, [0, 1, 2, 3, 4].filter((i) => i !== k)).slice(0, 3).map((i): TCand => [T[i], `That would be ${who_[i]}.`]), `${cap(["The mean shares the total equally.", "The median is the middle of the data in order.", "The mode is the most common number.", "The range goes from the least to the greatest number.", "It is the mean distance from the mean."][k])}`);
};
const icC: Gen = (r, l) => {
  const c = unt(r), n = int(r, 6, 24), m = 5 * int(r, 13, 60) / 10, v = n * m, wn = pick(r, ["median", "range"]), o = re(() => { const o = int(r, 5, 40); return o !== m ? o : undefined; });
  return nu(r, l, form(r, `The mean of ${n} ${c.es} is ${F(m)} ${c.o}, and the ${wn} is ${o} ${c.o}. How many ${c.o} do they ${c.v} all together?`, `${cap(c.es)} on a list: there are ${n}, the mean is ${F(m)} ${c.o}, and the ${wn} is ${o} ${c.o}. How many ${c.o} do they ${c.v} all together?`), v, [[n * o, `The ${wn} does not give the total. The mean does.`], [m + n, "Multiply the mean by the number of things."], [n * Math.floor(m), `The mean is ${F(m)}, not ${Math.floor(m)}.`], [n * (m + o), `The ${wn} is not needed.`], [(n - 1) * m, `There are ${n} ${c.es}.`], [(n + 1) * m, `There are ${n} ${c.es}.`], [v / 2, "That is only half of the total."]], `The mean shares the total equally, so ${n} ${X} ${F(m)} = ${F(v)}.`, { d: true });
};
const icD: Gen = (r, l) => {
  const c = mix(r), { B, f, g } = re(() => { const B = boxes(r, 2, undefined, [1, 2]), [a, b] = B.b; const f = a[2] - b[2], g = (a[3] - a[1]) - (b[3] - b[1]); return abs(f) >= 3 * B.st && abs(g) >= 3 * B.st ? { B, f, g } : undefined; }), P = f > 0 ? "A" : "B", V = g > 0 ? "A" : "B", o = (x: string) => (x === "A" ? "B" : "A"), t = (p: string, v: string) => (p === v ? `${p} is greater and varies more` : `${p} is greater, but varies less`);
  return tq(l, form(r, "Compare the medians and the boxes. What is true?", "Use the median and the interquartile range. What is true?"), t(P, V), shuffled(r, [[t(P, o(V)), `The box of ${V} is longer, so ${V} varies more.`], [t(o(P), V), `The median of ${P} is greater.`], [t(o(P), o(V)), `The median of ${P} is greater, and the box of ${V} is longer.`]] as TCand[]), `The median of ${P} is greater, and the box of ${V} is longer.`, { pic: bx(B, c).pic });
};
const icE: Gen = (r, l) => {
  const g = re(() => {
    const m = int(r, 14, 50), R = 2 * int(r, 3, 8), mk = (mm: number, rr: number): L | undefined => { const a = mm - int(r, 1, rr - 1), b = a + rr, s = 4 * mm - a - b, c = int(r, a, b), d = s - c; return d >= a && d <= b ? shuffled(r, [a, b, c, d]) : undefined; };
    const S = [mk(m, R), mk(m, R + pick(r, [2, 4, -2])), mk(m + pick(r, [1, 2, -1, -2]), R), mk(m + pick(r, [2, -2]), R + 3)]; return S.every((s) => s) && new Set(S.map((s) => J(s!))).size === 4 ? { m, R, S: S as L[] } : undefined;
  });
  return tq(l, form(r, `Which numbers have a mean of ${g.m} and a range of ${g.R}?`, `The mean is ${g.m}, and the range is ${g.R}. Which data are these?`), J(g.S[0]), shuffled(r, [1, 2, 3]).map((i): TCand => [J(g.S[i]), `Here the mean is ${F(mean(g.S[i]))}, and the range is ${span(g.S[i])}.`]), `${add(g.S[0])} = ${4 * g.m}, and ${4 * g.m} ${D} 4 = ${g.m}. The range is ${minus(Math.max(...g.S[0]), Math.min(...g.S[0]))}.`);
};
const icF: Gen = (r, l) => {
  const c = unt(r), { a, b, x, y } = re(() => { const a = int(r, 15, 50), b = int(r, 15, 50), x = int(r, 4, 24) / 2, y = int(r, 4, 24) / 2; return abs(a - b) > 3 && abs(x - y) > 2 ? { a, b, x, y } : undefined; }), P = a > b ? "A" : "B", V = x > y ? "A" : "B", o = (z: string) => (z === "A" ? "B" : "A"), W = c.v === "weigh" ? ["heavier", "weights"] : c.t.startsWith("Height") ? ["taller", "heights"] : ["longer", "lengths"], t = (p: string, v: string) => `The ${c.es} of ${p} are typically ${W[0]}, and the ${W[1]} of ${v} vary more`;
  return tq(l, `${cap(c.es)} of group A: mean ${a} ${c.o}, mean absolute deviation ${F(x)}. Group B: mean ${b} ${c.o}, mean absolute deviation ${F(y)}. ${form(r, "What can you conclude?", "Which conclusion is right?")}`, t(P, V), shuffled(r, [[t(P, o(V)), `The mean absolute deviation of ${V} is greater, so ${V} varies more.`], [t(o(P), V), `The mean of ${P} is greater.`], [t(o(P), o(V)), "The mean tells how great the numbers are, the mean absolute deviation how much they vary."]] as TCand[]), `Compare the means, ${a} and ${b}, and the mean absolute deviations, ${F(x)} and ${F(y)}.`);
};

// ======================= 8.6.1: choose measures of center and variation =======================
/** numbers close together with one far away, or evenly around their middle */
const far = (r: Rnd, n: number): { x: L; o: number } => re(() => { const a = int(r, 12, 40), k = list(r, n - 1, a, a + 8), hi = half(r) || a < 30, o = hi ? a + int(r, 45, 90) : int(r, 1, 5); return uniq(k).length > n - 3 ? { x: shuffled(r, [...k, o]), o } : undefined; });
const even = (r: Rnd, n: number): L => re(() => { const m = int(r, 16, 60), d_ = srt(list(r, n >> 1, 1, 9)), x = [...d_.map((v) => m - v), ...(n % 2 ? [m] : []), ...d_.map((v) => m + v)]; return uniq(d_).length === n >> 1 && d_.every((v, i) => !i || v - d_[i - 1] < 4) && d_[0] < 4 ? shuffled(r, x) : undefined; });
const whyFar = (o: number) => `The ${o} lies far away and pulls the mean to it. The median stays in the middle.`, whyEven = "The numbers lie evenly around their middle, and none is far away. So the mean fits well.";
const csA: Gen = (r, l) => {
  const c = big(r), f = half(r), g = f ? far(r, int(r, 6, 7)) : { x: even(r, int(r, 6, 7)), o: 0 }, w: TCand[] = f ? [["The mean", whyFar(g.o)]] : [["Only the greatest number", "One number at the end does not describe them all."]];
  const more: TCand[] = [["The range", "The range tells how far the data spread, not where their center is."], ["The interquartile range", "It tells how far the data spread, not where their center is."], ["The mean absolute deviation", "It tells how far the data spread, not where their center is."]];
  return tq(l, `${c.h}: ${J(g.x)}. ${form(r, "Which measure of center fits best?", "Which measure of center describes the data best?")}`, f ? "The median" : "The mean", [...w, ...shuffled(r, more).slice(0, 2)], f ? whyFar(g.o) : whyEven);
};
const csB: Gen = (r, l) => {
  const c = big(r), f = half(r), from = int(r, 10, 40), xs = f ? pick(r, [[3, 4, 3, 1, 0, 0, 0, 0, 1], [2, 5, 3, 0, 0, 0, 0, 0, 1], [4, 3, 2, 1, 0, 0, 0, 0, 1], [1, 0, 0, 0, 0, 0, 3, 4, 2], [1, 0, 0, 0, 0, 1, 2, 5, 3], [1, 0, 0, 0, 0, 0, 2, 3, 4]]) : pick(r, [[1, 2, 4, 5, 4, 2, 1], [1, 2, 3, 4, 3, 2, 1], [1, 3, 4, 5, 4, 3, 1], [1, 1, 3, 5, 3, 1, 1], [2, 3, 4, 4, 4, 3, 2]]);
  const A = "Mean and mean absolute deviation", B = "Median and interquartile range";
  return tq(l, form(r, "Which two measures describe the data best?", "Which measures of center and variation fit best?"), f ? B : A, [[f ? A : B, f ? "One dot lies far away. It pulls the mean, and it makes the mean absolute deviation greater." : "The dots lie evenly around their middle, so the mean uses all of them well."], ...shuffled(r, [["Range and interquartile range", "Both tell how far the data spread. A center is missing."], ["Mean and median", "Both are measures of center. The variation is missing."]] as TCand[])], f ? "One dot lies far away, and the median and the quartiles do not follow it." : "The dots lie evenly around their middle, and none is far away.", { pic: dp({ from, xs }, c) });
};
const csC: Gen = (r, l) => {
  const c = big(r), f = half(r), g = f ? far(r, 6) : { x: even(r, int(r, 6, 7)), o: 0 }, a = f ? "One number lies far away from the others" : "The numbers lie evenly around their middle";
  return tq(l, `${c.h}: ${J(g.x)}. ${f ? form(r, "Why does the median fit better than the mean?", "Why is the median a better center than the mean?") : form(r, "Why is the mean a good measure of center here?", "Why does the mean describe these data well?")}`, a, shuffled(r, [[f ? "The numbers lie evenly around their middle" : "One number lies far away from the others", f ? `Look at the ${g.o}.` : "No number is far away here."], ["The list is not in order", "The order of the list changes neither the mean nor the median."], [`There are ${g.x.length} numbers`, "You can find both measures for any count of numbers."]] as TCand[]), f ? whyFar(g.o) : "None is far away, so the mean fits well.");
};
const NEED: [string, number][] = [
  ["A shoe store wants to order more of the size that is sold most often.", 2], ["A cafeteria wants to know which lunch number is chosen most often.", 2], ["A teacher wants to know which grade was given most often.", 2],
  ["Friends put all their coins together and share them equally.", 0], ["A coach knows the total points of the season and wants the points for each game if all games were equal.", 0], ["A driver used some gas each week and wants equal amounts for each week with the same total.", 0],
  ["A runner wants to know if half of the runners were faster.", 1], ["A family wants to know if its house costs more than half of the houses in town, though one is a palace.", 1], ["A student wants to know if at least half of the class scored lower.", 1],
  ["A scientist wants to know how far apart the coldest and the warmest day are.", 3], ["A judge wants to know the difference between the best and the worst score.", 3], ["A teacher wants to know how many points lie between the lowest and the highest test.", 3],
];
const csD: Gen = (r, l) => {
  const [t, k] = pick(r, NEED), W = ["shares the total equally.", "is the middle number, with half of the data on each side.", "is the number that comes most often.", "is the difference of the greatest and the least number."];
  return tq(l, `${t} ${form(r, "Which measure helps?", "Which measure is needed?")}`, MEA[k], shuffled(r, [0, 1, 2, 3].filter((i) => i !== k)).map((i): TCand => [MEA[i], `${MEA[i]} ${W[i]}`]), `${MEA[k]} ${W[k]}`);
};
const csE: Gen = (r, l) => {
  const c = big(r), f = half(r), { x, o } = re(() => { const g = f ? far(r, pick(r, [5, 6])) : { x: even(r, pick(r, [5, 6, 7])), o: 0 }; return !f || (one(mean(g.x)) && one(med(g.x))) ? g : undefined; }), v = f ? med(x) : mean(x), s = srt(x), n = x.length;
  return nu(r, l, `${c.h}: ${J(x)}. ${form(r, "Choose the best measure of center. What is its value?", "Which number describes the center of the data best?")}`, v, [[f ? mean(x) : 0, `That is the mean. The ${o} pulls it away from the others.`], [span(x), "That is the range. It tells nothing about the center."], [(s[0] + s[n - 1]) / 2, "That uses only the least and the greatest number."], [x[n >> 1], "Put the numbers in order first."], [s[n - 1], "That is the greatest number."], [s[(n >> 1) + 1], "That is not the middle."], [s[(n >> 1) - 2], "That is not the middle."], [s[0], "That is the least number."]], f ? `The ${o} lies far away, so take the median. ${medW(x)}` : `The numbers lie evenly around their middle, so take the mean. ${meanW(x)}`, { d: true });
};
const csF: Gen = (r, l) => {
  const g = re(() => { const a = int(r, 11, 20), k = list(r, 4, a, a + 7), o = int(r, 60, 120), x = shuffled(r, [...k, o]); return uniq(k).length === 4 && isInt(mean(x)) ? { x, o } : undefined; }), d_ = (v: number) => `$${v}`, [m, q] = [mean(g.x), med(g.x)];
  return tq(l, `${form(r, "Five people earn", "The pay of five workers is")} ${g.x.map((v, i) => (i === 4 ? `and ${d_(v)}` : d_(v))).join(", ")} an hour. ${form(r, "Which sentence describes the typical pay best?", "What is the best way to describe the typical pay?")}`, `The median, ${d_(q)}, because the ${d_(g.o)} is far away`, shuffled(r, [[`The mean, ${d_(m)}, because it uses all the numbers`, `Four of the five earn less than ${d_(m)}.`], [`The range, ${d_(span(g.x))}, because it uses both ends`, "The range tells nothing about the typical pay."], [`The greatest number, ${d_(g.o)}, because it is far away`, "Only one of the five earns so much."], [`The mean, ${d_(q)}, because it is in the middle`, `The middle number is the median. The mean is ${d_(m)}.`]] as TCand[]).slice(0, 3), `In order: ${srt(g.x).map(d_).join(", ")}. The middle number is ${d_(q)}.`);
};

// ======================= 8.6.2: identify an outlier =======================
const ouA: Gen = (r, l) => {
  const c = mix(r), { x, o } = far(r, int(r, 7, 9)), K = srt(x.filter((v) => v !== o));
  return tq(l, `${c.h}: ${J(x)}. ${form(r, "Which number is the outlier?", "Find the outlier.")}`, F(o), shuffled(r, uniq(K)).slice(0, 3).map((v): TCand => [F(v), `The numbers from ${K[0]} to ${K[K.length - 1]} lie close together.`]), `The others go from ${K[0]} to ${K[K.length - 1]}. The ${o} lies far away from them.`);
};
const ouP = (r: Rnd): L => pick(r, [[3, 4, 3, 1, 0, 0, 0, 0, 1], [2, 5, 3, 0, 0, 0, 0, 0, 1], [1, 3, 4, 2, 0, 0, 0, 0, 1], [1, 0, 0, 0, 0, 0, 3, 4, 2], [1, 0, 0, 0, 0, 1, 2, 5, 3], [1, 0, 0, 0, 0, 2, 4, 3, 1], [4, 5, 2, 0, 0, 0, 0, 1], [1, 0, 0, 0, 0, 2, 5, 3]]);
const ouB: Gen = (r, l) => {
  const c = big(r), xs = ouP(r), from = int(r, 6, 60), hi = xs[xs.length - 2] === 0, o = hi ? from + xs.length - 1 : from, x = xs.flatMap((f, i) => Array.from({ length: f }, () => from + i)), K = x.filter((v) => v !== o), a = K[0], b = K[K.length - 1], t = "The dots there stand close together.";
  return nu(r, l, form(r, "Which number is the outlier?", `Above which number is the outlier?`), o, [[hi ? b : a, t], [hi ? a : b, t], [mode(x) ?? 0, "That is the mode, the highest column."], [a + 1, t], [hi ? o - 2 : o + 2, "There is no dot above this number."], [x.length, "That is the number of dots."]], `The other dots stand from ${a} to ${b}. The dot above ${o} is far away.`, { ex: { pic: dp({ from, xs }, c) } });
};
const ouC: Gen = (r, l) => {
  const f = far(r, 6), w = re(() => { const w = [0, 1, 2].map(() => { const a = int(r, 8, 70); return shuffled(r, list(r, 6, a, a + 9)); }); return w.every((x) => uniq(x).length > 4) && new Set(w.map(J)).size === 3 ? w : undefined; });
  return tq(l, form(r, "Which data have an outlier?", "In which list is there an outlier?"), J(f.x), w.map((x): TCand => [J(x), `All numbers lie close together, from ${Math.min(...x)} to ${Math.max(...x)}.`]), `The ${f.o} lies far away from the others.`);
};
const ouD: Gen = (r, l) => {
  const c = mix(r), { x, o, K } = re(() => { const g = far(r, int(r, 5, 6)), K = g.x.filter((v) => v !== g.o); return isInt(mean(K)) && mean(K) !== med(K) ? { ...g, K } : undefined; }), v = mean(K), n = x.length;
  return nu(r, l, `${c.h}: ${J(x)}. ${form(r, "What is the mean without the outlier?", "Take the outlier out. What is the mean of the others?")}`, v, [[mean(x), "That is the mean with the outlier."], [sum(K) / n, `Without the outlier there are only ${n - 1} numbers.`], [med(K), "That is the median without the outlier."], [o, "That is the outlier itself."], [Math.max(...K), "That is the greatest of the others."], [Math.min(...K), "That is the least of the others."], [v + 1, "Add the numbers again."], [v - 1, "Add the numbers again."]], `The outlier is ${o}. The others: ${meanW(K)}`);
};
const ouE: Gen = (r, l) => {
  const c = mix(r), { x, o, K } = re(() => { const g = far(r, pick(r, [5, 6, 7])), K = g.x.filter((v) => v !== g.o); return isInt(mean(K)) && isInt(mean(g.x)) ? { ...g, K } : undefined; }), v = abs(mean(x) - mean(K)), up = o > mean(K), n = x.length;
  return nu(r, l, `${c.h}: ${J(x)}. ${form(r, `By how much does the outlier make the mean ${up ? "greater" : "smaller"}?`, `How much ${up ? "greater" : "smaller"} is the mean with the outlier than without it?`)}`, v, [[mean(x), "That is the mean with the outlier."], [mean(K), "That is the mean without the outlier."], [abs(o - mean(K)), "That is how far the outlier lies from the mean of the others."], [abs(med(x) - med(K)), "That is the change of the median."], [abs(sum(K) / n - mean(x)), `Without the outlier there are ${n - 1} numbers, not ${n}.`], [span(K), "That is the range of the others."], [v + 1, "Compare the two means again."], [v - 1, "Compare the two means again."], [v + 2, "Compare the two means again."]], `With the ${o}: ${sum(x)} ${D} ${n} = ${mean(x)}. Without it: ${sum(K)} ${D} ${n - 1} = ${mean(K)}. ${minus(Math.max(mean(x), mean(K)), Math.min(mean(x), mean(K)))}.`);
};
const ouF: Gen = (r, l) => {
  const { a, q } = re(() => { const q = 2 * int(r, 3, 12), a = int(r, 20, 60); return a - 1.5 * q > 6 ? { a, q } : undefined; }), b = a + q, k = 1.5 * q, up = half(r), v = up ? b + k + int(r, 1, 5) : a - k - int(r, 1, 5);
  return tq(l, `The quartiles are ${a} and ${b}. A number is an outlier if it is farther from the box than 1.5 times the interquartile range. ${form(r, "Which of these is an outlier?", "Which number is an outlier?")}`, F(v), uniq(shuffled(r, [b + k - int(r, 1, 3), a - k + int(r, 1, 3), b + Math.round(q / 2), a - Math.round(q / 2), b + k - 4, a - k + 4].filter((x) => x >= a - k && x <= b + k && (x < a || x > b)))).slice(0, 3).map((x): TCand => [F(x), `It is only ${x > b ? x - b : a - x} away from the box.`]), `The interquartile range is ${minus(b, a)}, and 1.5 ${X} ${q} = ${k}. Outliers are less than ${a - k} or greater than ${b + k}.`);
};

// ======================= 8.7.1: describe distributions in dot plots =======================
const SH = ["Symmetric", "Skewed right", "Skewed left", "All columns equal"];
const SHX: L[][] = [
  [[1, 2, 4, 5, 4, 2, 1], [1, 3, 5, 3, 1], [2, 3, 4, 4, 3, 2], [1, 2, 3, 5, 3, 2, 1], [1, 4, 5, 5, 4, 1], [5, 3, 1, 1, 3, 5], [4, 2, 1, 1, 1, 2, 4]],
  [[4, 5, 3, 2, 1, 1, 1], [5, 4, 3, 2, 1, 1], [4, 5, 4, 2, 1, 1, 1], [5, 5, 3, 1, 1, 1], [3, 5, 3, 2, 1, 0, 1]],
  [[1, 1, 1, 2, 3, 5, 4], [1, 1, 2, 3, 4, 5], [1, 0, 1, 1, 3, 5, 4], [1, 1, 1, 3, 5, 5], [1, 0, 1, 2, 3, 5, 3]],
  [[3, 3, 3, 3, 3, 3], [2, 2, 2, 2, 2, 2, 2], [4, 4, 4, 4, 4], [3, 3, 3, 3, 3, 3, 3]],
];
const SHW = ["The left side looks like the right side.", "Most dots stand on the left, and a long tail goes to the right.", "Most dots stand on the right, and a long tail goes to the left.", "Every number has the same count of dots."];
const place = (r: Rnd, xs: L) => { const c = xs.length < 8 && half(r) ? sml(r) : big(r); return { c, P: { from: c.hi < 12 ? int(r, c.lo, Math.max(c.lo, c.hi + 1 - xs.length)) : int(r, c.lo, 50), xs } }; };
const flatX = (P: DP) => P.xs.flatMap((f, i) => Array.from({ length: f }, () => P.from + i));
const ddA: Gen = (r, l) => {
  const k = pick(r, [0, 0, 1, 1, 2, 2, 3]), { c, P } = place(r, pick(r, SHX[k]));
  return tq(l, form(r, "Which words describe the shape of the dot plot?", "What shape does the distribution have?"), SH[k], shuffled(r, [0, 1, 2, 3].filter((i) => i !== k && !(k === 3 && i === 0))).map((i): TCand => [SH[i], ["Then the left side would look like the right side.", "Then the long tail would go to the right.", "Then the long tail would go to the left.", "Then every number would have the same count of dots."][i]]).concat(k === 3 ? [["One high peak", "No column is higher than the others."]] : []), SHW[k], { pic: dp(P, c) });
};
/** dots in two groups with a gap of 2 or 3 numbers, one peak */
const CLU: L[] = [[2, 4, 3, 0, 0, 1, 2, 1], [1, 2, 5, 2, 0, 0, 2, 1], [3, 5, 2, 0, 0, 0, 1, 1], [1, 2, 0, 0, 3, 5, 2], [2, 1, 0, 0, 0, 2, 4, 3], [1, 1, 2, 0, 0, 3, 5, 1], [2, 3, 0, 0, 1, 4, 5, 2], [1, 5, 4, 1, 0, 0, 2]];
const ddB: Gen = (r, l) => {
  const { c, P } = place(r, pick(r, CLU)), a = P.xs.indexOf(0), b = P.xs.lastIndexOf(0), at = (i: number) => P.from + i, t = (i: number, j: number) => (i === j ? `Only at ${at(i)}` : `${at(i)} to ${at(j)}`), n = P.xs.length - 1, pk = P.xs.indexOf(Math.max(...P.xs));
  return half(r) ? tq(l, form(r, "Where is the gap in the dot plot?", "Where does the dot plot have a gap?"), t(a, b), diff((x: string) => x, t(a, b), shuffled(r, [[t(0, a - 1), "Dots stand there. A gap has no dots."], [t(b + 1, n), "Dots stand there. A gap has no dots."], [t(0, n), "That is the whole dot plot."], [t(b, b + 1), `There are dots above ${at(b + 1)}.`]] as [string, string][])), `There are no dots above these numbers.`, { pic: dp(P, c) })
    : nu(r, l, form(r, "At which number is the peak?", "Above which number is the peak of the dot plot?"), at(pk), [[P.xs[pk], "That is the height of the peak. Read the number under it."], [at(n), "That is the greatest number."], [at(0), "That is the least number."], [at(a), "That number is in the gap."], [at(pk > a ? a - 1 : b + 1), "This is the smaller group."], [at(pk) + 1, "Another column is higher."], [at(pk) - 1, "Another column is higher."]], `The highest column has ${P.xs[pk]} dots, above ${at(pk)}.`, { ex: { pic: dp(P, c) } });
};
const ddC: Gen = (r, l) => {
  const k = int(r, 0, 3), from = int(r, 3, 40), S = [0, 1, 2, 3].map((i): DP => ({ from, xs: pick(r, SHX[i].filter((x) => x.length === 6 || (i === 0 && x.length === 7))) })), q = ["is symmetric and has a peak", "is skewed right", "is skewed left", "has equal columns"][k];
  if (k === 0) S[0] = { from, xs: pick(r, [[1, 2, 4, 5, 4, 2, 1], [2, 3, 4, 4, 3, 2], [1, 4, 5, 5, 4, 1]]) };
  return plots(l, form(r, `Which dot plot ${q}?`, `Find the dot plot that ${q}.`), S[k], shuffled(r, [0, 1, 2, 3].filter((i) => i !== k)).map((i): [DP, string] => [S[i], `Look at this shape. ${SHW[i]}`]), SHW[k]);
};
const MM = ["The mean is greater than the median", "The median is greater than the mean", "The mean and the median are equal", "The dot plot does not show it"];
const ddD: Gen = (r, l) => {
  const { c, P, k } = re(() => { const s = int(r, 0, 2), { c, P } = place(r, pick(r, SHX[s])), x = flatX(P), g = mean(x) - med(x), k = abs(g) < 1e-9 ? 2 : g > 0 ? 0 : 1; return k === [2, 0, 1][s] ? { c, P, k } : undefined; }), W = ["The tail on the right pulls the mean up, above the median.", "The tail on the left pulls the mean down, below the median.", "Both sides look the same, so the mean and the median are in the middle."];
  return tq(l, form(r, "Look at the shape. What is true?", "Compare the mean and the median. What is true?"), MM[k], shuffled(r, [0, 1, 2, 3].filter((i) => i !== k)).map((i): TCand => [MM[i], i === 3 ? "You see every number, and the shape shows it." : i === 2 ? "They are equal when both sides look the same." : `That needs a tail on the ${i === 0 ? "right" : "left"}.`]), W[k], { pic: dp(P, c) });
};
const ddE: Gen = (r, l) => {
  const g = re(() => { const s = int(r, 0, 2), { c, P } = place(r, pick(r, SHX[s])), x = flatX(P), m = med(x), R = span(x), w = ["symmetric", "skewed right", "skewed left"]; return isInt(m) && Math.max(...P.xs) !== R && m !== P.xs.length ? { c, P, m, R, s, w } : undefined; }), t = (m: number, R: number, s: number) => `Median ${m}, range ${R}, ${g.w[s]}`, h = Math.max(...g.P.xs), e = P1(g.P);
  return tq(l, form(r, "Which description of center, spread, and shape fits?", "Which words and numbers describe the dot plot?"), t(g.m, g.R, g.s), diff((x: string) => x, t(g.m, g.R, g.s), shuffled(r, [[t(g.m, g.R, (g.s + 1) % 3), `Look at the shape again. ${SHW[g.s]}`], [t(g.m, h, g.s), `The range is not the height of the dots. It is ${minus(e[1], e[0])}.`], [t(h, g.R, g.s), "The median is a number under the line, not the height of the dots."], [t(g.m + 1, g.R, g.s), "Count the dots from both ends to the middle again."], [t(g.m, e[1], g.s), "That is the greatest number, not the range."]] as [string, string][])).slice(0, 3), `The middle dot stands above ${g.m}, and the range is ${minus(e[1], e[0])}. ${SHW[g.s]}`, { pic: dp(g.P, g.c) });
};
const P1 = (P: DP): [number, number] => [P.from, P.from + P.xs.length - 1];
const ddF: Gen = (r, l) => {
  const { c, P, G, n } = re(() => { const xs = [...pick(r, CLU)], n = pick(r, [10, 20]); for (let i = 0; i < 12 && sum(xs) !== n; i++) { const j = pick(r, xs.map((_, q) => q).filter((q) => xs[q])); if (sum(xs) < n) xs[j]++; else if (xs[j] > 1) xs[j]--; } if (sum(xs) !== n || Math.max(...xs) > 5) return undefined; const p = place(r, xs), a = xs.indexOf(0), b = xs.lastIndexOf(0), G = [sum(xs.slice(0, a)), sum(xs.slice(b + 1))]; return G[0] !== G[1] ? { ...p, G, n } : undefined; }), a = P.xs.indexOf(0), b = P.xs.lastIndexOf(0), lg = half(r), i = (G[0] > G[1]) === lg ? 0 : 1, g = G[i], v = (100 * g) / n;
  return nu(r, l, form(r, `What percent of the ${c.es} are in the ${lg ? "larger" : "smaller"} cluster?`, `The ${lg ? "larger" : "smaller"} cluster has what percent of the ${c.es}?`), v, [[g, "That is the number of dots, not the percent."], [100 - v, `That is the ${lg ? "smaller" : "larger"} cluster.`], [50, "The two clusters do not have the same number of dots."], [(100 * Math.max(...P.xs)) / n, "That is only the highest column."], [v + 100 / n, "Count the dots again."], [v - 100 / n, "Count the dots again."]], `It goes from ${i ? P.from + b + 1 : P.from} to ${i ? P.from + P.xs.length - 1 : P.from + a - 1} and has ${g} of the ${n} dots. ${g} ${D} ${n} = ${F(g / n)}, and that is ${F(v)}%.`.replace(/from (\d+) to \1 and/, "stands above $1 and").replace("It goes stands", "It stands"), { p: true, ex: { pic: dp(P, c) } });
};

const QZ = {
  sq: Q6(sqA, sqB, sqC, sqD, sqE, sqF), dp: Q6(dpA, dpB, dpC, dpD, dpE, dpF), cd: Q6(cdA, cdB, cdC, cdD, cdE, cdF),
  mm: Q6(mmA, mmB, mmC, mmD, mmE, mmF), ch: Q6(chA, chB, chC, chD, chE, chF), mn: Q6(mnA, mnB, mnC, mnD, mnE, mnF),
  cq: Q6(cqA, cqB, cqC, cqD, cqE, cqF), bp: Q6(bpA, bpB, bpC, bpD, bpE, bpF),
  ft: Q6(ftA, ftB, ftC, ftD, ftE, ftF), cf: Q6(cfA, cfC, cfB, cfD, cfE, cfF), ih: Q6(ihA, ihB, ihC, ihD, ihE, ihF), cg: Q6(cgA, cgB, cgC, cgD, cgE, cgF),
  ma: Q6(maA, maB, maC, maE, maD, maF), iq: Q6(iqA, iqB, iqC_, iqD, iqE, iqF), ic: Q6(icA, icB, icC, icD, icE, icF),
  cs: Q6(csA, csD, csB, csC, csE, csF), ou: Q6(ouA, ouB, ouC, ouD, ouE, ouF), dd: Q6(ddA, ddB, ddC, ddD, ddE, ddF),
};
const intros = {
  sq: I("Do the answers vary?", "A statistical question is one that you answer by collecting data, and you expect the data to vary. If you ask how tall the trees in a forest are, you measure many trees and get many different heights. If you ask how tall one tree is, there is only one answer. So look for a group: the players, the families, the days of a month. A question about one person, one thing, or one fact is not statistical, even if its answer is a number. You can often change such a question: ask about a whole group.", "A question about 200 bridges and their lengths is statistical. The length of one bridge is one fact."),
  dp: I("Every dot counts", "In a dot plot, each dot stands for one thing that was counted: one game, one nest, one student. The number under the dot is its value. So count the dots to find how many, and read the line to find how much. Take care with the words: \"more than\" and \"fewer than\" leave out the number itself, \"at least\" and \"at most\" take it in. For a percent, divide the dots that fit by all the dots. For a ratio, compare two groups of dots, and write it in simplest form.", "If 300 of 400 dots fit, that is 75 of every 100 dots."),
  cd: I("From a list to dots", "To make a dot plot, find the least and the greatest number first. Draw a number line that starts a little before and ends a little after them, with equal steps. Then go through the list and put one dot above its number for each entry, and cross the entry out. If a number comes again, its dots grow into a column. At the end, check: there must be as many dots as numbers in the list. A number that never comes keeps its place on the line, but it has no dot.", "A list from 203 to 218 fits on a number line from 200 to 220."),
  mm: I("Four numbers for a list", "The mean is the fair share: add all the numbers, and divide by how many there are. The median is the middle number when the data stand in order. If there are two middle numbers, take the number halfway between them. The mode is the number that comes most often. The range is the greatest number minus the least. In a frequency table, each number counts as often as its frequency says, so multiply before you add. Always put the list in order first: then you see the median, the mode, and the range.", "The data 100, 200, 200, and 700 have a mean of 300, a median of 200, a mode of 200, and a range of 600."),
  ch: I("What moves with the data?", "The mean uses every number. If one number grows, the sum grows, and the change is shared by all. The median looks only at the middle: if the greatest number gets even greater, the median does not move. The range looks only at the two ends. If you add the same amount to every number, the mean, the median, and the mode move with it, but the range stays, because both ends move together. If you multiply every number, all four measures are multiplied. For a new number, find the old sum, add it, and divide by the new count.", "The mean of 4 numbers is 500. With a fifth number, 1,000, the sum is 3,000 and the mean is 600."),
  mn: I("Work backward", "You know a measure, and one number is missing. For the mean, start with the sum: the mean times the count gives the sum of all the numbers. Subtract the numbers you know. For the range, start at one end: add the range to the least number, or subtract it from the greatest one. For a median between two middle numbers, double the median and subtract the middle number you know. In a frequency table, the distances below the mean and above the mean must balance. At the end, put your number in and check.", "Three numbers with a mean of 200 have the sum 600. If two of them are 100 and 150, the third is 350."),
  cq: I("Cut the data into quarters", "Quartiles cut ordered data into four parts with the same count of numbers. First put the data in order, and find the median. It cuts the data into a lower and an upper half. If the count is odd, the median belongs to neither half. The first quartile is the middle of the lower half, and the third quartile is the middle of the upper half. If a half has two middle numbers, take the number halfway between them. The median itself is the second quartile.", "In 100, 200, 300, 400, 500, 600, 700 the median is 400, the first quartile is 200, and the third quartile is 600."),
  bp: I("Five numbers in a picture", "A box plot shows five numbers: the least number, the first quartile, the median, the third quartile, and the greatest number. The box goes from the first to the third quartile, and the line in it is the median. The lines outside reach the least and the greatest number. The five numbers cut the data into four parts, and each part has about one quarter of the data. A long part does not have more data: its numbers only lie farther apart. To compare two box plots, compare the medians, the boxes, and the ends.", "If a box goes from 200 to 300, about half of the data are between 200 and 300."),
  ft: I("Groups and their frequencies", "A frequency table can put numbers into groups of the same size. The frequency tells how many numbers are in a group. Add the frequencies to find how many there are in all, or how many are from a certain number on. For a percent, divide by the sum of all the frequencies. For the median, count through the groups until you reach the middle. A table with groups does not show the single numbers: you know that a number is in the group, but not which one it is.", "If the group 200–299 has the frequency 40, then 40 numbers are from 200 to 299."),
  cf: I("Make your own table", "First choose groups of the same size, so that every number of the data has a place. The groups may not overlap: after 200–299 comes 300–399, not 299–399. Then go through the list, make a mark for each number in its group, and count the marks. That is the frequency. The first and the last number of a group belong to it. At the end, add the frequencies: the sum must be the count of all the numbers. You can also write the frequencies as percents of this sum.", "The number 300 goes into the group 300–399, and the number 299 goes into the group 200–299."),
  ih: I("Bars without gaps", "A histogram is a picture of a frequency table with groups. Each bar stands for a group of numbers, and its height is the frequency. The bars touch, because the groups follow each other on a number line. Look at the scale on the left first: a bar can end halfway between two lines. Add bars to find how many are in several groups. In a histogram you cannot see the single numbers. So you often know only the most or the least that is possible.", "A bar of 40 over the group 200–299 can have 40 numbers above 250, or none at all."),
  cg: I("Draw the bars", "To make a histogram, start with groups of the same size and their frequencies. Write the groups under the bars. Then choose steps for the scale on the left, so that the highest bar fits and the lowest one can still be read. Draw each bar as high as its frequency, and leave no gaps between groups that follow each other. The sum of all the heights is the count of the data. If you join two neighboring groups, their heights are added. Larger groups give fewer and higher bars.", "The groups 200–299 and 300–399 with heights of 30 and 50 become one group 200–399 with a height of 80."),
  ma: I("How far from the mean?", "The mean absolute deviation tells how much data vary. First find the mean. Then find the distance of each number from the mean. A distance is never negative: it does not matter if a number is less or greater than the mean. At last, take the mean of these distances: add them, and divide by how many numbers there are. A number that is equal to the mean has the distance 0, and it counts, too. A small result means that the data are close to the mean.", "The mean of 100, 200, and 600 is 300. The distances are 200, 100, and 300, so the mean absolute deviation is 200."),
  iq: I("The middle half", "The interquartile range tells how far the middle half of the data spreads. Put the data in order and find the median. Then find the first quartile, the middle of the lower half, and the third quartile, the middle of the upper half. If the count is odd, the median belongs to neither half. Subtract the first quartile from the third quartile. In a box plot, it is the length of the box. The least and the greatest number do not matter here, and so one number far away does not change it.", "If the first quartile is 200 and the third quartile is 350, the interquartile range is 150."),
  ic: I("What do the measures tell?", "The mean and the median are measures of center: they tell you what is typical. The mean is the fair share, and the median has half of the data on each side. The range, the interquartile range, and the mean absolute deviation are measures of variability: they tell you how much the numbers differ. A small value means that the numbers are alike. To compare two groups, ask two questions: which group has the greater center, and which group varies more? The two answers are independent.", "Two machines fill 500 bottles a day on average. The one with the smaller deviation works more evenly."),
  cs: I("Which measure fits?", "Look at the data first. If they lie evenly around their middle, use the mean and the mean absolute deviation: both use every number. If one number lies far away from the others, it pulls the mean to it. Then use the median and the interquartile range, because they do not follow a single number. The mode answers what is most common, and the range shows the distance between the two ends. A good summary has one measure of center and one measure of variation.", "In 200, 210, 220, 230, and 990, the 990 lies far away. The median, 220, is typical, and the mean, 370, is not."),
  ou: I("Far away from the rest", "An outlier is a number that lies far away from the other numbers. It can be much greater or much less. In a dot plot, you see a wide gap between it and the rest. The least or the greatest number is not always an outlier: it must be far away. An outlier pulls the mean to its side and makes the range great, but the median hardly moves. To see its effect, find the mean with it and without it. Without it, the count of numbers is one less, too.", "In 200, 210, 220, 230, and 900, the outlier is 900."),
  dd: I("Center, spread, and shape", "A distribution tells how data are spread. Look at the shape first. It is symmetric if the left side looks like the right side. It is skewed right if a long tail goes to the right, and skewed left if the tail goes to the left. The tail gives the name, not the high part. A peak is a high column, a cluster is a group of dots, and a gap is a place without dots. The tail also pulls the mean to its side. Then find the center and the spread, for example the median and the range.", "House prices are often skewed right: most are near $300,000, and a few cost $2,000,000."),
};
const { CH, CU } = makers(QZ, intros);
export const CHAPTERS: GkChapter[] = [
  CH("8.1.1", "sq"), CH("8.1.2", "dp"), CH("8.1.3", "cd"), CU("8.2.1", "mm"), CH("8.2.2", "ch"), CU("8.2.3", "mn"),
  CH("8.3.1", "cq"), CU("8.3.2", "bp"), CH("8.4.1", "ft"), CH("8.4.2", "cf"), CU("8.4.3", "ih"), CH("8.4.4", "cg"),
  CU("8.5.1", "ma"), CH("8.5.2", "iq"), CU("8.5.3", "ic"), CH("8.6.1", "cs"), CU("8.6.2", "ou"), CH("8.7.1", "dd"),
];
// used again by Grade 7 Topic 6
export { and, big, bx, type Box, type Cx, dp, dots, five, J, list, mad, mean, meanW, med, medW, mix, mode, OPS, other, span, srt, sum, uniq, W5 };
