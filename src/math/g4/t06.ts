// Math mode M9, Grade 4 Topic 6
// ==== Topic 6: Use Operations with Whole Numbers to Solve Problems. Grade 3 Topic 11 solves two-step stories within
// 1,000 (two changes, × then ÷, "times as many" then rows, equations with n, reasonable answers with hundreds), and
// Grade 4 Topics 3 to 5 have one-step "times as many" stories. Topic 6 goes further (Common Core 4.OA.A.1, 4.OA.A.2,
// 4.OA.A.3): a multiplication equation read as a comparison ("84 = 6 × 14": 84 is 6 times as many as 14) and the
// other way; the larger number, the times or the smaller number missing; additive or multiplicative comparison (which
// operation, which equation, the answer, how many more, two comparisons); comparison stories with larger numbers (a
// 2-digit multiplier, how many times as many, how many fewer) and divided by 1-digit numbers (a 0 in the quotient,
// both together); strip diagrams for multi-step comparisons (in all, how many more, which equation, one box from the
// whole or from the difference) and for multi-step stories (what is left, a whole and its parts, shares after adding,
// three steps); multi-step stories with equations for n (brackets that must be there, the value of n); reasonable
// answers (each 3-digit number rounded to the nearest hundred: the estimate, which answer is reasonable, yes or no with
// the estimate); extra or missing information (which fact is not needed, what is missing, solving with an extra fact);
// longer stories (three steps, working back to the start, remainders: one more trip, the tables still needed). No
// measurement units, so no Metric and US versions. New picture: `cstrip` (a strip diagram with one row per name). The
// wrong answers are the slips: adding instead of multiplying (and the other way round), multiplying when the other
// has fewer, one row or one box too many or too few, a step left out, the extra fact used, the remainder ignored. ====
import { ex, type GkChapter, int, pick, type Rnd } from "../gk";
import type { IntroPart, Question } from "../course";
import { textQ } from "../g1";
import type { CountPic } from "../../render/art-count";
import type { CRow } from "../../render/art-lines";
import { type Cand, C, cm, D, type Gen, nqC, Q6, re, type TCand, who, X } from "./shared";

const M = "−";
const I = (heading: string, text: string, e: string): IntroPart[] => [{ heading, text }, ex(e)];
/** Two or three different names. */
const names = (rnd: Rnd, k: number) => { const l: string[] = []; while (l.length < k) { const n = who(rnd); if (!l.includes(n)) l.push(n); } return l; };

// ---- the introductions never answer: no question shows a sum, difference, product or quotient written in one ----
const BAN: string[] = [];
const dc = (t: string) => t.replace(/(\d),(?=\d{3})/g, "$1");
const esc = (e: string) => e.replace(/[+]/g, "\\+");
const hit = (q: Question) => { const t = dc(q.question), a = dc(q.answer); return BAN.some((e) => new RegExp(`(?:^|[^\\d])${esc(e)}(?!\\d)`).test(t) || new RegExp(`^${esc(e)}(?!\\d)`).test(a)); };
const G = (g: Gen): Gen => (rnd, level) => re(() => { const q = g(rnd, level); return hit(q) ? undefined : q; });
const Q = (...f: Gen[]) => Q6(...f.map(G));

const strip = (rows: CRow[], o: { whole?: number | "?"; diff?: number | "?" } = {}): CountPic => ({ kind: "cstrip", rows, ...o });
/** An equation option for n: "n = (6 × 24) + 15". */
const nEq = (e: string) => `n = ${e}`;
const THINGS = ["stickers", "stamps", "marbles", "shells", "beads", "postcards", "baseball cards", "comic books"];
const r100 = (n: number) => Math.round(n / 100) * 100;
/** A 3-digit number that rounds one clear way to the nearest hundred (never ending in 50). */
const n3 = (rnd: Rnd, lo: number, hi: number) => re(() => { const v = int(rnd, lo, hi); return v % 100 === 50 ? undefined : v; });

// ---- 6-1: compare numbers using multiplication ----
/** "Which sentence matches 84 = 6 × 14?" */
const cmSay: Gen = (rnd, level) => {
  const a = int(rnd, 3, 9), b = int(rnd, 12, 25), P = a * b, w = `${P} = ${a} ${X} ${b} means ${P} is ${a} groups of ${b}: ${P} is ${a} times as many as ${b}.`;
  return textQ(level, `Which sentence matches ${P} = ${a} ${X} ${b}?`, `${P} is ${a} times as many as ${b}`, [
    [`${b} is ${a} times as many as ${P}`, `${b} is less than ${P}, so it cannot be ${a} times as many. ${w}`],
    [`${P} is ${a} more than ${b}`, `${a} more than ${b} is ${a + b}; "times as many" is multiplication. ${w}`],
    [`${a} is ${b} times as many as ${P}`, `${a} is the smallest number here; it cannot be times as many. ${w}`],
  ], `${P} is ${a} times as many as ${b}. ${w}`);
};
/** "Which equation shows that 96 is 4 times as many as 24?" */
const cmEq: Gen = (rnd, level) => {
  const k = int(rnd, 3, 9), b = int(rnd, 13, 40), P = k * b, w = `"${k} times as many as ${b}" is ${k} ${X} ${b}, and that is ${P}: ${P} = ${k} ${X} ${b}.`;
  return textQ(level, `Which equation shows that ${P} is ${k} times as many as ${b}?`, `${P} = ${k} ${X} ${b}`, [
    [`${P} = ${k} + ${b}`, `${k} + ${b} would be "${k} more than ${b}". ${w}`],
    [`${b} = ${k} ${X} ${P}`, `That says ${b} is ${k} times as many as ${P}. ${w}`],
    [`${k} = ${P} ${X} ${b}`, `That says ${k} is ${b} times as many as ${P}. ${w}`],
  ], `${P} = ${k} ${X} ${b}. ${w}`);
};
/** "What number is 7 times as many as 236?" */
const cmProd: Gen = (rnd, level) => {
  const k = int(rnd, 3, 9), b = re(() => { const x = int(rnd, 105, 450); return x % 10 ? x : undefined; }), w = `${k} times as many as ${cm(b)} is ${k} ${X} ${cm(b)} = ${cm(k * b)}.`;
  return nqC(level, `What number is ${k} times as many as ${cm(b)}?`, k * b, [[b + k, `That adds ${k}; "times as many" means multiply. ${w}`], [k * (b - (b % 10)) + (b % 10), `The ones were not multiplied. ${w}`]], w, b);
};
/** "168 is ___ times as many as 24. What number goes in the blank?" */
const cmMiss: Gen = (rnd, level) => {
  const k = int(rnd, 3, 9), b = int(rnd, 12, 48), P = k * b, w = `How many groups of ${b} make ${P}? ${k} ${X} ${b} = ${P}, so ${P} is ${k} times as many as ${b}.`;
  return nqC(level, `${P} is ___ times as many as ${b}. What number goes in the blank?`, k, [[P - b, `That is how many more, not how many times as many. ${w}`]], w, 1);
};
/** "1,356 is 4 times as many as ___. What number goes in the blank?" */
const cmSmall: Gen = (rnd, level) => {
  const [k, b] = re((): [number, number] | undefined => { const x = int(rnd, 3, 9), y = int(rnd, 112, 999); return x * y >= 1000 && x * y <= 9999 && y % 10 ? [x, y] : undefined; }), P = k * b;
  const w = `${cm(P)} is ${k} times as many as the missing number, so it is ${cm(P)} ${D} ${k} = ${cm(b)}. Check: ${k} ${X} ${cm(b)} = ${cm(P)}.`;
  return nqC(level, `${cm(P)} is ${k} times as many as ___. What number goes in the blank?`, b, [[P * k, `The missing number is the smaller one: divide. ${w}`], [P - k, `That subtracts ${k}; divide instead. ${w}`]], w, 10);
};
/** The strip diagram: A, and B as k times as many; the difference asked. */
const cmStrip: Gen = (rnd, level) => {
  const k = int(rnd, 3, 7), b = int(rnd, 34, 240), w = `B is ${k} boxes of ${b} and A is 1 box, so B is ${k - 1} boxes more: ${k - 1} ${X} ${b} = ${cm((k - 1) * b)}.`;
  return nqC(level, `In the strip diagram, B is ${k} times as many as A. A is ${b}. How much more is B than A?`, (k - 1) * b, [[k * b, `${cm(k * b)} is all of B; take away A's box. ${w}`], [(k + 1) * b, `That adds A to B. ${w}`]], w, b,
    { pic: strip([{ name: "A", segs: [{ v: b }] }, { name: "B", segs: [{ v: b, n: k }] }], { diff: "?" }) });
};

// ---- 6-1: comparison stories, add or multiply ----
type Rel = "times" | "more" | "timesS" | "fewer";
const OPS: Record<Rel, [string, string]> = { times: ["Multiplication", X], more: ["Addition", "+"], timesS: ["Division", D], fewer: ["Subtraction", M] };
const relOf = (rel: Rel, X_: string, Y_: string, a: number, k: number, t: string) =>
  rel === "times" ? `${X_} has ${cm(a)} ${t}. ${Y_} has ${k} times as many ${t} as ${X_}.` : rel === "more" ? `${X_} has ${cm(a)} ${t}. ${Y_} has ${k} more ${t} than ${X_}.`
    : rel === "timesS" ? `${X_} has ${cm(a)} ${t}. That is ${k} times as many ${t} as ${Y_} has.` : `${X_} has ${cm(a)} ${t}. That is ${k} more ${t} than ${Y_} has.`;
const solveRel = (rel: Rel, a: number, k: number) => (rel === "times" ? a * k : rel === "more" ? a + k : rel === "timesS" ? a / k : a - k);
const WHY: Record<Rel, string> = {
  times: `"times as many" means equal groups, so multiply`, more: `"more than" adds to the smaller amount, so add`,
  timesS: `the other has fewer, and "times as many" works backward, so divide`, fewer: `the other has fewer, and "more than" works backward, so subtract`,
};
const story = (rnd: Rnd, rel: Rel, aLo: number, aHi: number) => {
  const [X_, Y_] = names(rnd, 2), t = pick(rnd, THINGS), k = int(rnd, 3, 9);
  const a = rel === "timesS" ? k * int(rnd, Math.ceil(aLo / k), Math.floor(aHi / k)) : int(rnd, aLo, aHi);
  return { X_, Y_, t, k, a, s: relOf(rel, X_, Y_, a, k, t), n: solveRel(rel, a, k), how: (n: number) => `${rel === "times" ? `${cm(a)} ${X} ${k}` : rel === "more" ? `${cm(a)} + ${k}` : rel === "timesS" ? `${cm(a)} ${D} ${k}` : `${cm(a)} ${M} ${k}`} = ${cm(n)}.` };
};
/** "Ana has 36 shells. Ben has 4 times as many shells as Ana. Which operation finds how many shells Ben has?" */
const adOp: Gen = (rnd, level) => {
  const rel = pick(rnd, ["times", "more", "timesS", "fewer"] as Rel[]), s = story(rnd, rel, 24, 96), [ans] = OPS[rel];
  const w = `In this story, ${WHY[rel]}: ${s.how(s.n)}`;
  const wrong = (Object.keys(OPS) as Rel[]).filter((r) => r !== rel).map((r): TCand => [OPS[r][0], `${OPS[r][0]} does not fit here. ${w}`]);
  return textQ(level, `${s.s} Which operation finds how many ${s.t} ${s.Y_} has?`, ans, wrong, `${ans}. ${w}`);
};
/** Solve the story; the slip is the other comparison. */
const adSolve = (rels: Rel[], aLo: number, aHi: number): Gen => (rnd, level) => {
  const rel = pick(rnd, rels), s = story(rnd, rel, aLo, aHi), w = `In this story, ${WHY[rel]}: ${s.how(s.n)}`;
  const c: Cand[] = rel === "times" ? [[s.a + s.k, `That adds ${s.k}, but ${s.Y_} has ${s.k} times as many. ${w}`], [s.a * (s.k - 1), `That is ${s.k - 1} groups of ${s.a}. ${w}`]]
    : rel === "more" ? [[s.a * s.k, `That multiplies, but ${s.Y_} has only ${s.k} more. ${w}`], [s.a - s.k, `${s.Y_} has more, not fewer. ${w}`]]
      : rel === "timesS" ? [[s.a * s.k, `${s.Y_} has fewer ${s.t}, so do not multiply. ${w}`], [s.a - s.k, `That takes away ${s.k}; "times as many" means divide. ${w}`]]
        : [[s.a + s.k, `${s.Y_} has fewer ${s.t}, so do not add. ${w}`], [s.a / s.k, `That divides; "${s.k} more" means subtract ${s.k}. ${w}`]];
  return nqC(level, `${s.s} How many ${s.t} does ${s.Y_} have?`, s.n, c, w, 1);
};
/** "Which equation finds n, the number of shells Ben has?" with all four operations. */
const adEq: Gen = (rnd, level) => {
  const rel = pick(rnd, ["times", "more", "timesS", "fewer"] as Rel[]), s = story(rnd, rel, 120, 480), e = (r: Rel) => nEq(`${cm(s.a)} ${OPS[r][1]} ${s.k}`), w = `In this story, ${WHY[rel]}: ${s.how(s.n)}`;
  return textQ(level, `${s.s} Which equation finds n, the number of ${s.t} ${s.Y_} has?`, e(rel), (Object.keys(OPS) as Rel[]).filter((r) => r !== rel).map((r): TCand => [e(r), `That is ${OPS[r][0].toLowerCase()}. ${w}`]), `${e(rel)}. ${w}`);
};
/** "Ben has 4 times as many. How many more shells does Ben have than Ana?" */
const adMore: Gen = (rnd, level) => {
  const s = story(rnd, "times", 23, 160), d = s.a * s.k - s.a, w = `${s.Y_} has ${cm(s.a)} ${X} ${s.k} = ${cm(s.a * s.k)}; ${cm(s.a * s.k)} ${M} ${cm(s.a)} = ${cm(d)} more.`;
  return nqC(level, `${s.s} How many more ${s.t} does ${s.Y_} have than ${s.X_}?`, d, [[s.a * s.k, `That is how many ${s.Y_} has; take away ${s.X_}'s ${cm(s.a)}. ${w}`], [s.a * s.k + s.a, `That is both together. ${w}`], [s.k - 1, `That is how many more groups, not how many more ${s.t}. ${w}`]], w, s.a);
};
/** "Ben has 4 times as many as Ana. Cara has 25 fewer than Ben. How many does Cara have?" */
const adTwo: Gen = (rnd, level) => {
  const [X_, Y_, Z_] = names(rnd, 3), t = pick(rnd, THINGS), k = int(rnd, 3, 9), a = int(rnd, 23, 160), d = int(rnd, 12, 49), B = a * k;
  const w = `First ${Y_}: ${cm(a)} ${X} ${k} = ${cm(B)}. ${Z_} has ${d} fewer: ${cm(B)} ${M} ${d} = ${cm(B - d)}.`;
  return nqC(level, `${X_} has ${a} ${t}. ${Y_} has ${k} times as many ${t} as ${X_}. ${Z_} has ${d} fewer ${t} than ${Y_}. How many ${t} does ${Z_} have?`, B - d,
    [[B, `That is ${Y_}; ${Z_} has ${d} fewer. ${w}`], [B + d, `"Fewer" means subtract. ${w}`], [a + k - d, `"${k} times as many" means multiply, not add ${k}. ${w}`]], w, 10);
};

// ---- 6-2: comparison stories with larger numbers ----
/** "A small aquarium has 236 fish. A city aquarium has 7 times as many fish." */
const lgProd: Gen = (rnd, level) => {
  const k = int(rnd, 3, 9), b = re(() => { const x = int(rnd, 125, 999); return x % 10 ? x : undefined; }), w = `${k} times as many: ${cm(b)} ${X} ${k} = ${cm(b * k)}.`;
  return nqC(level, `A small aquarium has ${cm(b)} fish. A city aquarium has ${k} times as many fish. How many fish does the city aquarium have?`, b * k, [[b + k, `That adds ${k}; "times as many" means multiply. ${w}`], [k * (b - (b % 10)) + (b % 10), `The ones were not multiplied. ${w}`]], w, b);
};
/** "A train station has 48 visitors on a quiet day. On a busy day it has 23 times as many." (2-digit × 2-digit) */
const lgProd2: Gen = (rnd, level) => {
  const a = re(() => { const x = int(rnd, 24, 96); return x % 10 ? x : undefined; }), k = re(() => { const x = int(rnd, 12, 29); return x % 10 ? x : undefined; }), kt = k - (k % 10), ko = k % 10;
  const w = `${a} ${X} ${k} = (${a} ${X} ${kt}) + (${a} ${X} ${ko}) = ${cm(a * kt)} + ${a * ko} = ${cm(a * k)}.`;
  return nqC(level, `A train station has ${a} visitors on a quiet day. On a busy day it has ${k} times as many visitors. How many visitors does it have on a busy day?`, a * k,
    [[a + k, `That adds ${k}; "times as many" means multiply. ${w}`], [a * kt, `Only the tens of ${k} were used. ${w}`], [a * ko, `Only the ones of ${k} were used. ${w}`]], w, a);
};
/** "A ferry carries 4,536 people in July. That is 8 times as many people as it carries in January." */
const lgSmall: Gen = (rnd, level) => {
  const [k, q] = re((): [number, number] | undefined => { const x = int(rnd, 3, 9), y = int(rnd, 112, 999); return x * y >= 1000 && y % 10 && Math.floor(y / 10) % 10 ? [x, y] : undefined; }), N = k * q;
  const w = `July is ${k} times as many as January, so January is ${cm(N)} ${D} ${k} = ${cm(q)}.`;
  return nqC(level, `A ferry carries ${cm(N)} people in July. That is ${k} times as many people as it carries in January. How many people does it carry in January?`, q, [[N * k, `January has fewer people: divide. ${w}`], [N - k, `That takes away ${k}; divide by ${k}. ${w}`]], w, 10);
};
/** "A bike shop sells 1,764 bikes in spring and 252 bikes in winter. How many times as many?" */
const lgTimes = (lo: number, hi: number): Gen => (rnd, level) => {
  const k = int(rnd, 3, 9), B = re(() => { const x = int(rnd, lo, hi); return x % 10 ? x : undefined; }), A = k * B, w = `Which number times ${cm(B)} is ${cm(A)}? ${k} ${X} ${cm(B)} = ${cm(A)}, so ${k} times as many.`;
  return nqC(level, `A bike shop sells ${cm(A)} bikes in spring and ${cm(B)} bikes in winter. How many times as many bikes does it sell in spring as in winter?`, k, [[A - B, `That is how many more bikes, not how many times as many. ${w}`]], w, 1);
};
/** "A recycling center collects 3,402 cans. That is 6 times as many as a school collects. How many fewer?" */
const lgFew: Gen = (rnd, level) => {
  const [k, q] = re((): [number, number] | undefined => { const x = int(rnd, 3, 9), y = int(rnd, 112, 999); return x * y >= 1000 && y % 10 ? [x, y] : undefined; }), N = k * q;
  const w = `The school collects ${cm(N)} ${D} ${k} = ${cm(q)} cans; ${cm(N)} ${M} ${cm(q)} = ${cm(N - q)} fewer.`;
  return nqC(level, `A recycling center collects ${cm(N)} cans. That is ${k} times as many cans as a school collects. How many fewer cans does the school collect?`, N - q,
    [[q, `${cm(q)} is how many the school collects; subtract it from ${cm(N)}. ${w}`], [N - k, `That takes away ${k}; first divide by ${k}. ${w}`], [N + q, `That adds; "fewer" means subtract. ${w}`]], w, 10);
};

// ---- 6-2: divide to compare ----
/** A quotient q (k times q has 3 digits for `three`, else 4) and its divisor k. */
const kq = (rnd: Rnd, digits: number, zero = false) => re((): [number, number] | undefined => {
  const k = int(rnd, 3, 9), q = zero ? int(rnd, 1, 9) * 100 + int(rnd, 1, 9) : int(rnd, digits === 3 ? 12 : 112, digits === 3 ? 99 : 999), N = k * q;
  return String(N).length === digits && (zero || q % 10) ? [k, q] : undefined;
});
/** "Ana read 672 pages this year. That is 4 times as many pages as Ben read." */
const dcPages: Gen = (rnd, level) => {
  const [X_, Y_] = names(rnd, 2), [k, q] = kq(rnd, 3), N = k * q, w = `${X_} read ${k} times as many, so ${Y_} read ${cm(N)} ${D} ${k} = ${q}. Check: ${q} ${X} ${k} = ${cm(N)}.`;
  return nqC(level, `${X_} read ${cm(N)} pages this year. That is ${k} times as many pages as ${Y_} read. How many pages did ${Y_} read?`, q, [[N * k, `${Y_} read fewer pages: divide. ${w}`], [N - k, `That takes away ${k}; divide by ${k}. ${w}`]], w, 1);
};
/** "A pumpkin patch sold 1,456 pumpkins in October, 8 times as many as in September." with the strip diagram */
const dcStrip: Gen = (rnd, level) => {
  const [k, q] = kq(rnd, 3), N = k * q, w = `October is ${k} equal boxes and September is 1 box: ${cm(N)} ${D} ${k} = ${q}.`;
  return nqC(level, `A pumpkin patch sold ${cm(N)} pumpkins in October, ${k} times as many as in September. How many did it sell in September?`, q,
    [[N * k, `September is 1 box, not ${k} more boxes: divide. ${w}`], [N - k, `That takes away ${k}; divide by ${k}. ${w}`]], w, 1,
    { pic: strip([{ name: "Oct", segs: [{ v: "", n: k }], tot: N }, { name: "Sep", segs: [{ v: "?" }] }]) });
};
/** "A science fair has 2,345 visitors. That is 5 times as many as last year. Which equation finds n?" */
const dcEq: Gen = (rnd, level) => {
  const [k, q] = kq(rnd, 4), N = k * q, e = (o: string) => nEq(`${cm(N)} ${o} ${k}`), w = `This year has ${k} times as many, so last year had fewer: divide. ${e(D)}, so n = ${cm(q)}.`;
  return textQ(level, `A science fair has ${cm(N)} visitors this year. That is ${k} times as many visitors as last year. Which equation finds n, the number of visitors last year?`, e(D),
    [[e(X), `Last year had fewer visitors, so do not multiply. ${w}`], [e(M), `That takes away ${k}; "times as many" means divide. ${w}`], [e("+"), `Last year had fewer visitors, so do not add. ${w}`]], `${e(D)}. ${w}`);
};
/** "A big toy factory makes 3,624 kites a week. That is 6 times as many as a small toy factory makes." */
const dcKites = (zero: boolean): Gen => (rnd, level) => {
  const [k, q] = kq(rnd, 4, zero), N = k * q, w = `${cm(N)} ${D} ${k} = ${cm(q)}. Check: ${cm(q)} ${X} ${k} = ${cm(N)}.`;
  const c: Cand[] = [[N * k, `The small factory makes fewer kites: divide. ${w}`], [N - k, `That takes away ${k}; divide by ${k}. ${w}`]];
  if (zero) c.unshift([Math.floor(q / 100) * 10 + (q % 10), `The 0 in the tens place of the quotient was left out. ${w}`]);
  return nqC(level, `A big toy factory makes ${cm(N)} kites a week. That is ${k} times as many kites as a small toy factory makes. How many kites does the small factory make in a week?`, q, c, w, 10);
};
/** "A bookstore sells 1,234 books in December, 2 times as many as in June. How many in December and June together?" */
const dcBoth: Gen = (rnd, level) => {
  const [k, q] = kq(rnd, 4), N = k * q, w = `June: ${cm(N)} ${D} ${k} = ${cm(q)}. Together: ${cm(N)} + ${cm(q)} = ${cm(N + q)}.`;
  return nqC(level, `A bookstore sells ${cm(N)} books in December. That is ${k} times as many books as it sells in June. How many books does it sell in December and June together?`, N + q,
    [[q, `${cm(q)} is June only; add December. ${w}`], [N - q, `That is how many more in December; add instead. ${w}`], [N + k, `First divide by ${k} to find June. ${w}`]], w, 10);
};

// ---- 6-3: strip diagrams for multi-step comparisons ----
const sdPic = (X_: string, Y_: string, a: number | "?", k: number, ya: number | "", o: { whole?: number | "?"; diff?: number | "?" }) =>
  strip([{ name: X_, segs: [{ v: a }] }, { name: Y_, segs: [{ v: ya, n: k }] }], o);
/** "Ana collected 36 shells. Ben collected 4 times as many. How many shells did they collect in all?" */
const sdAll = (lo: number, hi: number, kHi: number): Gen => (rnd, level) => {
  const [X_, Y_] = names(rnd, 2), t = pick(rnd, THINGS), k = int(rnd, 2, kHi), a = int(rnd, lo, hi), w = `${X_} is 1 box and ${Y_} is ${k} boxes: ${k + 1} boxes of ${a}. ${k + 1} ${X} ${a} = ${cm((k + 1) * a)}.`;
  return nqC(level, `${X_} collected ${a} ${t}. ${Y_} collected ${k} times as many ${t}. How many ${t} did they collect in all?`, (k + 1) * a,
    [[k * a, `${cm(k * a)} is ${Y_} only; add ${X_}'s box. ${w}`], [a + k, `"${k} times as many" means ${k} boxes of ${a}, not ${a} + ${k}. ${w}`]], w, a, { pic: sdPic(X_, Y_, a, k, a, { whole: "?" }) });
};
/** "... How many more shells did Ben collect than Ana?" */
const sdMore = (lo: number, hi: number, kHi: number): Gen => (rnd, level) => {
  const [X_, Y_] = names(rnd, 2), t = pick(rnd, THINGS), k = int(rnd, 3, kHi), a = int(rnd, lo, hi), w = `${Y_} has ${k - 1} more boxes than ${X_}: ${k - 1} ${X} ${a} = ${cm((k - 1) * a)}.`;
  return nqC(level, `${X_} collected ${a} ${t}. ${Y_} collected ${k} times as many ${t}. How many more ${t} did ${Y_} collect than ${X_}?`, (k - 1) * a,
    [[k * a, `${cm(k * a)} is all of ${Y_}; take away ${X_}'s box. ${w}`], [(k + 1) * a, `That is both together. ${w}`]], w, a, { pic: sdPic(X_, Y_, a, k, a, { diff: "?" }) });
};
/** "Which equation finds n, the number of shells in all?" */
const sdEq: Gen = (rnd, level) => {
  const [X_, Y_] = names(rnd, 2), t = pick(rnd, THINGS), k = int(rnd, 3, 6), a = int(rnd, 26, 99), A = nEq(`${a} + (${k} ${X} ${a})`), w = `${X_} has ${a} and ${Y_} has ${k} ${X} ${a}; add them: ${A}.`;
  return textQ(level, `The strip diagram shows how many ${t} ${X_} and ${Y_} collected. Which equation finds n, the number of ${t} in all?`, A,
    [[nEq(`${k} ${X} ${a}`), `That is ${Y_}'s row only. ${w}`], [nEq(`${a} + ${k}`), `${Y_}'s row is ${k} boxes of ${a}, not ${k}. ${w}`], [nEq(`(${k} ${X} ${a}) ${M} ${a}`), `That is the difference, not the total. ${w}`]], `${A}. ${w}`,
    { pic: sdPic(X_, Y_, a, k, a, { whole: "?" }) });
};
/** "Ana and Ben collected 1,236 shells in all. Ben collected 5 times as many as Ana. How many did Ana collect?" */
const sdUnit: Gen = (rnd, level) => {
  const [X_, Y_] = names(rnd, 2), t = pick(rnd, THINGS), k = int(rnd, 2, 6), a = re(() => { const x = int(rnd, 112, 480); return x % 10 ? x : undefined; }), W = (k + 1) * a;
  const w = `All the boxes together: 1 + ${k} = ${k + 1} equal boxes. ${cm(W)} ${D} ${k + 1} = ${cm(a)}.`;
  return nqC(level, `${X_} and ${Y_} collected ${cm(W)} ${t} in all. ${Y_} collected ${k} times as many ${t} as ${X_}. How many ${t} did ${X_} collect?`, a,
    [[k * a, `${cm(k * a)} is ${Y_}'s ${t}. ${w}`], [W - k, `That takes away ${k}; divide by the ${k + 1} boxes. ${w}`]].concat(W % k === 0 ? [[W / k, `There are ${k + 1} equal boxes, not ${k}. ${w}`]] : []) as Cand[], w, 10,
    { pic: sdPic(X_, Y_, "?", k, "", { whole: W }) });
};
/** "Ben collected 4 times as many shells as Ana. Ben collected 372 more shells than Ana. How many did Ana collect?" */
const sdDiff: Gen = (rnd, level) => {
  const [X_, Y_] = names(rnd, 2), t = pick(rnd, THINGS), k = int(rnd, 3, 7), a = re(() => { const x = int(rnd, 112, 480); return x % 10 ? x : undefined; }), Dd = (k - 1) * a;
  const w = `${Y_} has ${k} boxes and ${X_} has 1, so the difference is ${k - 1} boxes: ${cm(Dd)} ${D} ${k - 1} = ${cm(a)}.`;
  return nqC(level, `${Y_} collected ${k} times as many ${t} as ${X_}. ${Y_} collected ${cm(Dd)} more ${t} than ${X_}. How many ${t} did ${X_} collect?`, a,
    [[k * a, `${cm(k * a)} is ${Y_}'s ${t}. ${w}`], [Dd - k, `That takes away ${k}; divide by the ${k - 1} boxes. ${w}`]].concat(Dd % k === 0 ? [[Dd / k, `The difference is ${k - 1} boxes, not ${k}. ${w}`]] : []) as Cand[], w, 10,
    { pic: sdPic(X_, Y_, "?", k, "", { diff: Dd }) });
};

// ---- 6-4: strip diagrams for multi-step stories ----
/** "A bakery bakes 642 rolls. It sells 4 trays of 36 rolls. How many rolls does it have left?" */
const smLeft: Gen = (rnd, level) => {
  const k = int(rnd, 2, 4), v = int(rnd, 12, 48), N = k * v + int(rnd, 105, 480), w = `Sold: ${k} ${X} ${v} = ${k * v}. Left: ${cm(N)} ${M} ${k * v} = ${cm(N - k * v)}.`;
  return nqC(level, `A bakery bakes ${cm(N)} rolls. It sells ${k} trays of ${v} rolls. How many rolls does it have left?`, N - k * v,
    [[N - v, `That takes away only 1 tray. ${w}`], [k * v, `${k * v} rolls were sold; take them away from ${cm(N)}. ${w}`], [N + k * v, `The sold rolls are taken away, not added. ${w}`]], w, 10,
    { pic: strip([{ name: "Rolls", segs: [{ v, n: k }, { v: "?", dash: true }], tot: N, fit: true }]) });
};
/** "A school buys 3 boxes of 48 markers and 125 more markers. How many markers does it buy in all?" */
const smTotal: Gen = (rnd, level) => {
  const k = int(rnd, 3, 5), v = int(rnd, 24, 75), a = int(rnd, 105, 360), w = `${k} boxes: ${k} ${X} ${v} = ${k * v}. In all: ${k * v} + ${a} = ${cm(k * v + a)}.`;
  return nqC(level, `A school buys ${k} boxes of ${v} markers and ${a} more markers. How many markers does it buy in all?`, k * v + a,
    [[v + a, `That counts only 1 box. ${w}`], [k * v, `The ${a} more markers were left out. ${w}`], [k + v + a, `${k} boxes of ${v} means multiply, not add. ${w}`]], w, 10,
    { pic: strip([{ name: "Markers", segs: [{ v, n: k }, { v: a }], tot: "?", fit: true }]) });
};
/** "Two classes collect 348 and 276 cans. They share all the cans equally among 6 teams." */
const smShare: Gen = (rnd, level) => {
  const d = int(rnd, 3, 6), [a, b] = re((): [number, number] | undefined => { const x = int(rnd, 112, 499), y = int(rnd, 112, 499); return (x + y) % d === 0 && x !== y ? [x, y] : undefined; }), T = a + b;
  const w = `All the cans: ${a} + ${b} = ${T}. Each team: ${T} ${D} ${d} = ${T / d}.`;
  return nqC(level, `Two classes collect ${a} and ${b} cans. They share all the cans equally among ${d} teams. How many cans does each team get?`, T / d,
    [[T, `${T} is all the cans; share them among ${d} teams. ${w}`], [T * d, `Sharing means divide, not multiply. ${w}`]].concat(a % d === 0 ? [[a / d, `Only one class's cans were shared. ${w}`]] : []) as Cand[], w, 1,
    { pic: strip([{ name: "Cans", segs: [{ v: a }, { v: b }], fit: true, tot: T }, { name: "Teams", segs: [{ v: "?", n: d }], fit: true }]) });
};
/** "Ana collects 46 shells each day for 7 days and gives 85 shells to a friend. How many shells does she have left?" */
const smGive: Gen = (rnd, level) => {
  const X_ = who(rnd), k = int(rnd, 4, 8), v = int(rnd, 24, 75), g = re(() => { const x = int(rnd, 35, 140); return x < k * v - 20 ? x : undefined; }), T = k * v;
  const w = `Collected: ${k} ${X} ${v} = ${T}. Left: ${T} ${M} ${g} = ${T - g}.`;
  return nqC(level, `${X_} collects ${v} shells each day for ${k} days and gives ${g} shells to a friend. How many shells does ${X_} have left?`, T - g,
    [[T, `${T} is all the shells collected; ${g} were given away. ${w}`], [v - g > 0 ? (v - g) * k : T + g, v - g > 0 ? `That takes ${g} away every day; ${g} were given away only once. ${w}` : `The given shells are taken away, not added. ${w}`], [k + v - g, `${k} days of ${v} means multiply. ${w}`]].filter(([x]) => (x as number) > 0) as Cand[], w, 10,
    { pic: strip([{ name: "Days", segs: [{ v, n: k }], fit: true }, { name: "Shells", segs: [{ v: g }, { v: "?", dash: true }], fit: true }]) });
};
/** "A farm packs 3 crates of 48 apples and 2 crates of 36 pears. It shares all the fruit equally among 4 stores." */
const smThree: Gen = (rnd, level) => {
  const [k, v, m, w_, d] = re((): number[] | undefined => { const x = [int(rnd, 2, 3), int(rnd, 24, 75), int(rnd, 2, 3), int(rnd, 24, 75), int(rnd, 3, 6)]; return (x[0] * x[1] + x[2] * x[3]) % x[4] === 0 && x[1] !== x[3] ? x : undefined; });
  const A = k * v, B = m * w_, T = A + B, w = `Apples: ${k} ${X} ${v} = ${A}. Pears: ${m} ${X} ${w_} = ${B}. All: ${A} + ${B} = ${T}. Each store: ${T} ${D} ${d} = ${T / d}.`;
  return nqC(level, `A farm packs ${k} crates of ${v} apples and ${m} crates of ${w_} pears. ${d} stores share the fruit equally. How many does each store get?`, T / d,
    [[T, `${T} is all the fruit; share it among ${d} stores. ${w}`]].concat(A % d === 0 ? [[A / d, `The pears were left out. ${w}`]] : [], (v + w_) % d === 0 ? [[(v + w_) / d, `That uses 1 crate of each. ${w}`]] : []) as Cand[], w, 1,
    { pic: strip([{ name: "Fruit", segs: [{ v, n: k }, { v: w_, n: m }], fit: true, tot: T }, { name: "Stores", segs: [{ v: "?", n: d }], fit: true }]) });
};
/** "A bakery bakes 1,240 rolls. It sells 3 trays of 48 rolls in the morning and 2 trays of 36 in the afternoon." */
const smTwo: Gen = (rnd, level) => {
  const k = int(rnd, 2, 3), v = int(rnd, 24, 75), m = int(rnd, 2, 3), u = re(() => { const x = int(rnd, 24, 75); return x !== v ? x : undefined; }), A = k * v, B = m * u, N = A + B + int(rnd, 210, 860), L = N - A - B;
  const w = `Morning: ${k} ${X} ${v} = ${A}. Afternoon: ${m} ${X} ${u} = ${B}. Left: ${cm(N)} ${M} ${A} ${M} ${B} = ${cm(L)}.`;
  return nqC(level, `A bakery bakes ${cm(N)} rolls. It sells ${k} trays of ${v} in the morning and ${m} trays of ${u} in the afternoon. How many rolls are left?`, L,
    [[N - A, `The afternoon trays were not taken away. ${w}`], [N - B, `The morning trays were not taken away. ${w}`], [N - v - u, `That takes away only 1 tray of each. ${w}`]], w, 10,
    { pic: strip([{ name: "Rolls", segs: [{ v, n: k }, { v: u, n: m }, { v: "?", dash: true }], tot: N, fit: true }]) });
};

// ---- 6-5: multi-step stories and equations for n ----
/** "A theater has 24 rows of 18 seats and 65 more seats on the balcony." */
const m1Rows: Gen = (rnd, level) => {
  const r = int(rnd, 12, 30), s = int(rnd, 12, 30), b = int(rnd, 24, 96), w = `Rows: ${r} ${X} ${s} = ${r * s}. In all: ${r * s} + ${b} = ${cm(r * s + b)}.`;
  return nqC(level, `A theater has ${r} rows of ${s} seats and ${b} more seats on the balcony. How many seats does it have in all?`, r * s + b,
    [[r * s, `The balcony seats were left out. ${w}`], [r + s + b, `${r} rows of ${s} means multiply, not add. ${w}`], [r * (s + b), `The balcony seats were added to every row. ${w}`]], w, 10);
};
/** "A school orders 6 boxes of 48 pencils. It gives 25 pencils to the art room. Which equation finds n?" */
const m1Eq: Gen = (rnd, level) => {
  const k = int(rnd, 3, 9), v = int(rnd, 24, 60), g = int(rnd, 11, v - 2), A = nEq(`(${k} ${X} ${v}) ${M} ${g}`), w = `First all the pencils, ${k} ${X} ${v}; then take away ${g}: ${A}.`;
  return textQ(level, `A school orders ${k} boxes of ${v} pencils. It gives ${g} pencils to the art room. Which equation finds n, the number of pencils left?`, A,
    [[nEq(`${k} ${X} (${v} ${M} ${g})`), `That takes ${g} pencils from every box. ${w}`], [nEq(`(${k} ${X} ${v}) + ${g}`), `The ${g} pencils are given away: subtract. ${w}`], [nEq(`${k} + ${v} ${M} ${g}`), `${k} boxes of ${v} means multiply. ${w}`]], `${A}. ${w}`);
};
/** "A library has 1,248 books. It gives away 96 books and puts the rest equally on 8 shelves." */
const m1Shelf: Gen = (rnd, level) => {
  const d = int(rnd, 3, 9), q = int(rnd, 112, 480), g = int(rnd, 25, 98), N = d * q + g, w = `The rest: ${cm(N)} ${M} ${g} = ${cm(N - g)}. Each shelf: ${cm(N - g)} ${D} ${d} = ${q}.`;
  return nqC(level, `A library has ${cm(N)} books. It gives away ${g} books and puts the rest equally on ${d} shelves. How many books go on each shelf?`, q,
    [[N - g, `${cm(N - g)} is the rest; share it among ${d} shelves. ${w}`]].concat((N + g) % d === 0 ? [[(N + g) / d, `The ${g} books were added, not taken away. ${w}`]] : [], q > g ? [[q - g, `First take away ${g}, then divide. ${w}`]] : []) as Cand[], w, 1);
};
/** "What is the value of n? n = (1,248 − 96) ÷ 8" */
const m1Val: Gen = (rnd, level) => {
  const d = int(rnd, 3, 9), q = int(rnd, 112, 480), g = re(() => { const x = int(rnd, 12, 98); return x % d === 0 ? x : undefined; }), N = d * q + g, w = `Do the brackets first: ${cm(N)} ${M} ${g} = ${cm(N - g)}. Then ${cm(N - g)} ${D} ${d} = ${q}.`;
  return nqC(level, `What is the value of n? n = (${cm(N)} ${M} ${g}) ${D} ${d}`, q,
    [[N - g / d, `That divides ${g} first; the brackets come first. ${w}`], [N - g, `Do not stop after the brackets: divide by ${d}. ${w}`]].concat(N % d === 0 ? [[N / d - g, `That divides first; the brackets come first. ${w}`]] : []) as Cand[], w, 1);
};
/** "A bakery bakes 24 trays of 18 rolls. It sells 152 rolls and packs the rest in bags of 8." */
const m1Bags: Gen = (rnd, level) => {
  const [t, v, s, d] = re((): number[] | undefined => { const x = [int(rnd, 12, 30), int(rnd, 12, 24), int(rnd, 105, 260), int(rnd, 4, 9)]; const r = x[0] * x[1] - x[2]; return r > 100 && r % x[3] === 0 ? x : undefined; }), T = t * v, R = T - s;
  const w = `Rolls: ${t} ${X} ${v} = ${T}. Left: ${T} ${M} ${s} = ${R}. Bags: ${R} ${D} ${d} = ${R / d}.`;
  return nqC(level, `A bakery bakes ${t} trays of ${v} rolls. It sells ${s} rolls and packs the rest in bags of ${d}. How many bags does it fill?`, R / d,
    [[R, `${R} is the rolls left; put them in bags of ${d}. ${w}`]].concat(T % d === 0 ? [[T / d, `The ${s} sold rolls were not taken away. ${w}`]] : []) as Cand[], w, 1);
};
/** "Ana buys 4 packs of 36 cards and 3 packs of 24 cards. Which equation finds n?" */
const m1Cards: Gen = (rnd, level) => {
  const X_ = who(rnd), k = int(rnd, 3, 9), v = int(rnd, 12, 48), m = re(() => { const x = int(rnd, 2, 9); return x !== k ? x : undefined; }), u = re(() => { const x = int(rnd, 12, 48); return x !== v ? x : undefined; });
  const A = nEq(`(${k} ${X} ${v}) + (${m} ${X} ${u})`), w = `${k} packs of ${v} is ${k} ${X} ${v}, ${m} packs of ${u} is ${m} ${X} ${u}; add them: ${A}.`;
  return textQ(level, `${X_} buys ${k} packs of ${v} cards and ${m} packs of ${u} cards. Which equation finds n, the number of cards ${X_} buys?`, A,
    [[nEq(`(${k} + ${m}) ${X} (${v} + ${u})`), `That puts every size of card in every pack. ${w}`], [nEq(`(${k} ${X} ${v}) + ${u}`), `That counts only 1 pack of ${u}. ${w}`], [nEq(`(${k} + ${m}) ${X} ${v}`), `That gives every pack ${v} cards. ${w}`]], `${A}. ${w}`);
};

// ---- 6-5: reasonable answers (each 3-digit number rounded to the nearest hundred) ----
type St = { s: string; ask: string; n: number; e: number; one: number; slips: Cand[]; fix: string };
/** "A school collects 4 boxes of 285 cans and 312 more cans." */
const cans = (rnd: Rnd): St => {
  const k = int(rnd, 3, 6), v = n3(rnd, 112, 489), a = n3(rnd, 112, 489), n = k * v + a, e = k * r100(v) + r100(a);
  const fix = `${cm(v)} is about ${r100(v)} and ${a} is about ${r100(a)}: ${k} ${X} ${r100(v)} + ${r100(a)} = ${cm(e)}.`;
  return { s: `A school collects ${k} boxes of ${v} cans and ${a} more cans.`, ask: "cans does it collect", n, e, one: r100(v) + r100(a), fix,
    slips: [[n * 10, `That is about ten times too much.`], [v + a, `That counts only 1 box.`], [k + v + a, `${k} boxes of ${v} means multiply, not add.`]] };
};
/** "A stadium has 6,240 seats. 7 schools buy 385 tickets each." */
const seats = (rnd: Rnd): St => {
  const k = int(rnd, 4, 9), v = n3(rnd, 112, 489), S = re(() => { const x = int(rnd, k * v + 1200, 9800); return x % 100 === 50 ? undefined : x; }), n = S - k * v, e = r100(S) - k * r100(v);
  const fix = `${cm(S)} is about ${cm(r100(S))} and ${v} is about ${r100(v)}: ${cm(r100(S))} ${M} ${k} ${X} ${r100(v)} = ${cm(e)}.`;
  return { s: `A stadium has ${cm(S)} seats. ${k} schools buy ${v} tickets each.`, ask: "seats are still free", n, e, one: r100(S) - r100(v), fix,
    slips: [[S + k * v, `The tickets bought are taken away, not added.`], [k * v, `That is the seats sold, not the seats still free.`], [S - v, `That takes away only 1 school.`], [n * 10, `That is about ten times too much.`]] };
};
const far = (x: number, e: number) => Math.abs(x - e) * 2 > e;
/** "Which answer is reasonable?" (the exact answer, and three that are far from the estimate) */
const rsWhich = (mk: (rnd: Rnd) => St): Gen => (rnd, level) => {
  const t = re(() => { const x = mk(rnd); const sl = x.slips.filter(([v]) => far(v, x.e) && v !== x.n); return !far(x.n, x.e) && sl.length >= 3 ? { ...x, slips: sl } : undefined; });
  return textQ(level, `${t.s} How many ${t.ask}? Which answer is reasonable?`, cm(t.n), t.slips.map(([v, s]): TCand => [cm(v), `${s} Estimate: ${t.fix}`]), `${cm(t.n)}. It is close to the estimate: ${t.fix}`);
};
/** "Round each 3-digit number to the nearest hundred. About how many?" */
const rsEst = (mk: (rnd: Rnd) => St): Gen => (rnd, level) => {
  const t = re(() => { const x = mk(rnd); return x.n !== x.e && x.e > 0 && x.one !== x.e ? x : undefined; });
  return nqC(level, `${t.s} Round each number to the nearest hundred. About how many ${t.ask}?`, t.e,
    [[t.n, `That is the exact answer, not the estimate with hundreds. ${t.fix}`], [t.one, `That uses only 1 group. ${t.fix}`]], t.fix, 100);
};
/** "Ana says it is 1,452. Use an estimate: is that reasonable?" */
const rsYes = (mk: (rnd: Rnd) => St): Gen => (rnd, level) => {
  const X_ = who(rnd), [t, x] = re((): [St, number] | undefined => {
    const s = mk(rnd), sl = s.slips.filter(([v]) => far(v, s.e)), y = pick(rnd, [true, false]);
    if (far(s.n, s.e) || s.one === s.e || !sl.length) return undefined;
    return [s, y ? s.n : pick(rnd, sl)[0]];
  });
  const ok = x === t.n, o = (y: boolean, e: number) => `${y ? "Yes" : "No"}: the estimate is ${cm(e)}`, A = o(ok, t.e);
  return textQ(level, `${t.s} ${X_} says the answer is ${cm(x)} ${t.ask.split(" ")[0]}. Use an estimate: is that reasonable?`, A,
    [[o(!ok, t.e), `${ok ? `${cm(x)} is close to ${cm(t.e)}` : `${cm(x)} is far from ${cm(t.e)}`}. ${t.fix}`], [o(ok, t.one), `That estimate uses only 1 group. ${t.fix}`], [o(!ok, t.one), `That estimate uses only 1 group. ${t.fix}`]],
    `${A}. ${t.fix} ${ok ? `${cm(x)} is close to it.` : `${cm(x)} is far from it.`}`);
};

// ---- 6-5: extra or missing information ----
type Xs = { s: string; ask: string; n: number; extra: [number, string]; facts: string[]; slips: Cand[]; how: string };
const XS: ((rnd: Rnd, big: boolean) => Xs)[] = [
  (rnd, big) => { const b = int(rnd, 3, 9), s = big ? int(rnd, 112, 280) : int(rnd, 24, 60), d = re(() => { const x = int(rnd, 3, 15); return x !== b ? x : undefined; });
    return { s: `A bus company has ${b} buses. Each bus holds ${s} people. ${d} drivers work today.`, ask: "How many people can all the buses hold?", n: b * s, extra: [d, `${d} drivers`], facts: [`${b} buses`, `${s} people in each bus`],
      slips: [[b * s + d, `The drivers are not needed: they do not change how many each bus holds.`], [b + s, `${b} buses of ${s} means multiply.`]], how: `${b} ${X} ${s} = ${cm(b * s)}.` }; },
  (rnd, big) => { const r = int(rnd, 3, 9), p = big ? int(rnd, 112, 280) : int(rnd, 24, 60), w = int(rnd, 12, 95);
    return { s: `A garden has ${r} rows of ${p} tulips. ${w} people visit the garden.`, ask: "How many tulips are in the garden?", n: r * p, extra: [w, `${w} people`], facts: [`${r} rows`, `${p} tulips in each row`],
      slips: [[r * p + w, `The visitors are not tulips: that fact is not needed.`], [r + p, `${r} rows of ${p} means multiply.`]], how: `${r} ${X} ${p} = ${cm(r * p)}.` }; },
  (rnd, big) => { const p = big ? int(rnd, 112, 280) : int(rnd, 24, 60), d = int(rnd, 3, 9), c = re(() => { const x = int(rnd, 18, 32); return x !== d ? x : undefined; });
    return { s: `A class reads ${p} pages each day for ${d} days. The class has ${c} students.`, ask: "How many pages does the class read?", n: p * d, extra: [c, `${c} students`], facts: [`${p} pages each day`, `${d} days`],
      slips: [[p * d * c, `The class reads the pages together: the number of students is not needed.`], [p + d, `${d} days of ${p} pages means multiply.`]], how: `${p} ${X} ${d} = ${cm(p * d)}.` }; },
];
/** "Which fact is not needed?" */
const xmWhich: Gen = (rnd, level) => {
  const t = pick(rnd, XS)(rnd, false), w = `To answer, use ${t.facts.join(" and ")}: ${t.how}`;
  return textQ(level, `${t.s} ${t.ask} Which fact is not needed?`, t.extra[1], [...t.facts.map((f): TCand => [f, `${f[0].toUpperCase()}${f.slice(1)} is needed. ${w}`]), ["None: all are needed", `${t.extra[1][0].toUpperCase()}${t.extra[1].slice(1)} do not change the answer. ${w}`]],
    `${t.extra[1]}. ${w}`);
};
/** Solve, leaving out the extra fact. */
const xmSolve = (big: boolean): Gen => (rnd, level) => {
  const t = pick(rnd, XS)(rnd, big), w = `${t.extra[1][0].toUpperCase()}${t.extra[1].slice(1)} are not needed. ${t.how}`;
  return nqC(level, `${t.s} ${t.ask}`, t.n, t.slips.map(([x, s]): Cand => [x, `${s} ${t.how}`]), w, big ? 10 : 1);
};
const MISS: ((rnd: Rnd) => [string, string, string, string])[] = [
  (rnd) => { const k = int(rnd, 6, 24); return [`A school orders ${k} boxes of markers. How many markers does it order?`, "How many markers are in each box", "How many boxes it orders", `${k} boxes`]; },
  (rnd) => { const v = int(rnd, 6, 12); return [`A baker puts ${v} muffins in each box. How many boxes does the baker fill?`, "How many muffins the baker has", "How many muffins go in each box", `${v} muffins in each box`]; },
  (rnd) => { const s = int(rnd, 4, 6); return [`A bus has ${s} seats in each row. How many seats does the bus have?`, "How many rows the bus has", "How many seats are in each row", `${s} seats in each row`]; },
];
/** "What fact is missing?" */
const xmMiss: Gen = (rnd, level) => {
  const [s, need, given, g] = pick(rnd, MISS)(rnd), w = `The story gives ${g}; it also needs ${need.toLowerCase()[0]}${need.slice(1)}.`;
  return textQ(level, `${s} What fact is missing?`, need, [[given, `That is given: ${g}. ${w}`], ["How many people are watching", `That does not change the answer. ${w}`], ["Nothing: it can be solved", `One number is not enough to find the answer. ${w}`]], `${need}. ${w}`);
};
/** "A farm has 6 rows of 48 apple trees and 135 pear trees. 9 workers pick fruit." */
const orchard = (rnd: Rnd) => { const r = int(rnd, 4, 9), p = int(rnd, 24, 75), q = int(rnd, 105, 360), k = int(rnd, 6, 15); return { r, p, q, k, s: `A farm has ${r} rows of ${p} apple trees and ${q} pear trees. ${k} workers pick fruit.`, how: `Apple trees: ${r} ${X} ${p} = ${r * p}. All the trees: ${r * p} + ${q} = ${cm(r * p + q)}.` }; };
const xmTwo: Gen = (rnd, level) => {
  const o = orchard(rnd), n = o.r * o.p + o.q;
  return nqC(level, `${o.s} How many trees does the farm have?`, n, [[n + o.k, `The workers are not trees: that fact is not needed. ${o.how}`], [o.r * o.p, `The pear trees were left out. ${o.how}`], [o.r + o.p + o.q, `${o.r} rows of ${o.p} means multiply. ${o.how}`]], `The ${o.k} workers are not needed. ${o.how}`, 10);
};
const xmWhich4: Gen = (rnd, level) => {
  const o = orchard(rnd), w = `Use the rows, the trees in each row and the pear trees. ${o.how}`;
  return textQ(level, `${o.s} How many trees does the farm have? Which fact is not needed?`, `${o.k} workers`,
    [[`${o.r} rows`, `The rows are needed to count the apple trees. ${w}`], [`${o.p} trees in each row`, `The trees in each row are needed. ${w}`], [`${o.q} pear trees`, `The pear trees are trees too: they are needed. ${w}`]], `${o.k} workers. ${w}`);
};

// ---- 6-6: longer stories ----
/** "Ana has 36 stickers. Ben has 4 times as many. Cara has 25 more than Ben. How many do the three have in all?" */
const m2Chain: Gen = (rnd, level) => {
  const [X_, Y_, Z_] = names(rnd, 3), t = pick(rnd, THINGS), a = int(rnd, 13, 48), k = int(rnd, 2, 5), d = int(rnd, 12, 49), B = a * k, Cc = B + d, n = a + B + Cc;
  const w = `${Y_}: ${a} ${X} ${k} = ${B}. ${Z_}: ${B} + ${d} = ${Cc}. In all: ${a} + ${B} + ${Cc} = ${n}.`;
  return nqC(level, `${X_} has ${a} ${t}. ${Y_} has ${k} times as many ${t} as ${X_}. ${Z_} has ${d} more ${t} than ${Y_}. How many ${t} do the three have in all?`, n,
    [[Cc, `That is ${Z_} only. ${w}`], [a + B, `${Z_} was left out. ${w}`], [a + B + d, `${Z_} has ${d} more than ${Y_}, not ${d} in all. ${w}`]], w, 10);
};
/** "A camp buys 6 bags of 48 marshmallows and shares them equally among 4 campfires. Which equation finds n?" */
const m2Eq: Gen = (rnd, level) => {
  const [k, v, d] = re((): number[] | undefined => { const x = [int(rnd, 3, 9), int(rnd, 24, 75), int(rnd, 3, 8)]; return (x[0] * x[1]) % x[2] === 0 && x[1] % x[2] !== 0 && x[0] !== x[2] ? x : undefined; });
  const A = nEq(`(${k} ${X} ${v}) ${D} ${d}`), w = `First all the marshmallows, ${k} ${X} ${v}; then share them among ${d}: ${A}.`;
  return textQ(level, `A camp buys ${k} bags of ${v} marshmallows. It shares them equally among ${d} campfires. Which equation finds n, the number at each campfire?`, A,
    [[nEq(`(${k} ${X} ${v}) ${X} ${d}`), `Sharing means divide, not multiply. ${w}`], [nEq(`(${k} + ${v}) ${D} ${d}`), `${k} bags of ${v} means multiply, not add. ${w}`], [nEq(`(${k} ${X} ${v}) ${M} ${d}`), `Sharing among ${d} means divide, not take away ${d}. ${w}`]], `${A}. ${w}`);
};
/** "A camp has 8 cabins of 12 campers and 9 counselors. Each boat holds 7 people. How many boat trips are needed?" */
const m2Boat: Gen = (rnd, level) => {
  const [k, c, s, d] = re((): number[] | undefined => { const x = [int(rnd, 6, 12), int(rnd, 8, 16), int(rnd, 6, 15), int(rnd, 6, 9)]; const T = x[0] * x[1] + x[2]; return T % x[3] && (x[0] * x[1]) % x[3] && Math.ceil(x[0] * x[1] / x[3]) !== Math.ceil(T / x[3]) ? x : undefined; });
  const T = k * c + s, q = Math.floor(T / d), r = T % d, w = `People: ${k} ${X} ${c} + ${s} = ${T}. ${T} ${D} ${d} = ${q} R ${r}: ${q} full trips and 1 more for the ${r} left, so ${q + 1} trips.`;
  return nqC(level, `A camp has ${k} cabins of ${c} campers and ${s} counselors. Each boat holds ${d} people. How many boat trips are needed to take everyone across the lake?`, q + 1,
    [[q, `The ${r} people left over need one more trip. ${w}`], [Math.ceil((k * c) / d), `The counselors were left out. ${w}`], [r, `${r} is the remainder, not the trips. ${w}`]], w, 1);
};
/** "A store gets 48 new games. Then it sells 6 boxes of 24 games. Now it has 215 games. How many at the start?" */
const m2Back: Gen = (rnd, level) => {
  const m = int(rnd, 24, 96), k = int(rnd, 3, 8), v = int(rnd, 12, 36), r = int(rnd, 105, 480), S = r + k * v - m, w = `Work back: undo the sale, ${r} + ${k} ${X} ${v} = ${r + k * v}; undo the new games, ${r + k * v} ${M} ${m} = ${S}.`;
  return nqC(level, `A store gets ${m} new games. Then it sells ${k} boxes of ${v} games. Now it has ${r} games. How many games did it have at the start?`, S,
    [[r + k * v + m, `The new games came in, so take them away to go back. ${w}`], [r + k * v, `The ${m} new games were not taken away. ${w}`], [r - k * v + m > 0 ? r - k * v + m : r + v - m, r - k * v + m > 0 ? `Going back, the sold games are added, not taken away. ${w}` : `That adds only 1 box. ${w}`]], w, 10);
};
/** "A factory makes 845 toys each day for 6 days. It ships them in boxes of 5." */
const m2Ship: Gen = (rnd, level) => {
  const [p, d, b] = re((): number[] | undefined => { const x = [int(rnd, 112, 980), int(rnd, 3, 9), int(rnd, 4, 9)]; const T = x[0] * x[1]; return T % x[2] === 0 && x[0] % x[2] !== 0 && T >= 1000 && T <= 9999 ? x : undefined; }), T = p * d;
  const w = `Toys: ${p} ${X} ${d} = ${cm(T)}. Boxes: ${cm(T)} ${D} ${b} = ${cm(T / b)}.`;
  return nqC(level, `A factory makes ${p} toys each day for ${d} days. It ships them in boxes of ${b}. How many boxes does it fill?`, T / b,
    [[T, `${cm(T)} is the toys, not the boxes: divide by ${b}. ${w}`], [T - b, `Boxes of ${b} means divide, not take away ${b}. ${w}`]], w, 10);
};
/** "A school has 7 classes of 26 students. Each table seats 8. 15 tables are set up. How many more tables are needed?" */
const m2Tables: Gen = (rnd, level) => {
  const [k, c, d, a] = re((): number[] | undefined => { const x = [int(rnd, 5, 9), int(rnd, 21, 29), int(rnd, 6, 9), int(rnd, 6, 14)]; const T = x[0] * x[1]; return T % x[2] && Math.ceil(T / x[2]) - x[3] >= 3 ? x : undefined; });
  const T = k * c, all = Math.ceil(T / d), w = `Students: ${k} ${X} ${c} = ${T}. ${T} ${D} ${d} = ${Math.floor(T / d)} R ${T % d}, so ${all} tables in all. More: ${all} ${M} ${a} = ${all - a}.`;
  return nqC(level, `A school has ${k} classes of ${c} students. Each table seats ${d} students. ${a} tables are already set up. How many more tables are needed for all the students?`, all - a,
    [[all, `${all} is all the tables; ${a} are already set up. ${w}`], [all - a - 1, `The ${T % d} students left over need a table too. ${w}`]], w, 1);
};

const T6 = {
  cm: Q(cmSay, cmEq, cmProd, cmMiss, cmSmall, cmStrip),
  ad: Q(adOp, adSolve(["times", "more"], 12, 98), adSolve(["timesS", "fewer"], 120, 480), adEq, adMore, adTwo),
  lg: Q(lgProd, lgTimes(12, 98), lgSmall, lgTimes(112, 999), lgProd2, lgFew),
  dc: Q(dcPages, dcStrip, dcEq, dcKites(false), dcKites(true), dcBoth),
  sd: Q(sdAll(12, 98, 5), sdMore(12, 98, 5), sdEq, sdAll(105, 250, 4), sdUnit, sdDiff),
  sm: Q(smLeft, smTotal, smShare, smGive, smThree, smTwo),
  m1: Q(m1Rows, m1Eq, m1Shelf, m1Val, m1Bags, m1Cards),
  rs: Q(rsWhich(cans), rsEst(cans), rsYes(cans), rsEst(seats), rsWhich(seats), rsYes(seats)),
  xm: Q(xmWhich, xmSolve(false), xmMiss, xmSolve(true), xmTwo, xmWhich4),
  m2: Q(m2Chain, m2Eq, m2Boat, m2Back, m2Ship, m2Tables),
};

const T6I = {
  cm: I("Compare with multiplication", "A multiplication equation can compare two numbers. 1,212 = 12 × 101 says 1,212 is 12 times as many as 101: twelve groups of 101. To find the larger number, multiply. To find how many times as many, ask which number times the smaller number gives the larger one. To find the smaller number, divide the larger number. In a strip diagram, the smaller number is one box and the larger number is that many equal boxes; the difference is the boxes that are more.", "1,212 = 12 × 101: 1,212 is 12 times as many as 101."),
  ad: I("Add or multiply to compare?", "Read how the two amounts are compared. \"Times as many\" means equal groups: multiply to find the larger amount, divide to find the smaller one. \"More than\" means some extra: add to find the larger amount, subtract to find the smaller one. Some stories need both: first find one amount, then compare again, or take away to find how many more.", "Mia has 101 cards. Leo has 11 times as many: 1,111. Kim has 11 more than Mia: 112."),
  lg: I("Compare larger numbers", "When one amount is times as many as another, the larger amount is the smaller one times that number. With a 2-digit multiplier, multiply by the tens and by the ones, then add. To find the smaller amount, divide the larger one. To find how many times as many, find which number times the smaller amount gives the larger one. For how many fewer, find the smaller amount first, then subtract.", "A park has 101 visitors on a quiet day and 11 times as many on a busy day: 101 × 11 = 1,111."),
  dc: I("Divide to compare", "If one amount is some times as many as another, the other amount is smaller: divide. Divide place by place and check with multiplication. If a place cannot be shared, write 0 in the quotient to hold that place. Write an equation with n for the number you want to find. To find both amounts together, find the smaller one first, then add.", "A mall has 9,999 visitors, 9 times as many as a shop: 9,999 ÷ 9 = 1,111, because 1,111 × 9 = 9,999."),
  sd: I("Strip diagrams: multi-step", "Draw one box for the smaller amount and the same size of box, that many times, for the amount that is times as many. All the boxes together are the total; the boxes that one row has more are the difference. If you know the total, divide it by the number of boxes in all to find one box. If you know the difference, divide it by the number of boxes in the difference.", "Mia has 1 box and Leo has 9 boxes; together 10 boxes are 1,110, so one box is 111."),
  sm: I("Multi-step with strip diagrams", "A strip diagram shows the whole and its parts. Equal groups are equal boxes: multiply to find them. To find what is left, take the parts away from the whole. When amounts are put together and then shared, add first, then divide the total into equal boxes. Write each step and its answer.", "A shop has 1,000 cups and sells 9 boxes of 11: 9 × 11 = 99, so 1,000 − 99 = 901 cups are left."),
  m1: I("Multi-step word problems", "Find the hidden question first: what must you know before you can answer? Then solve one step at a time. An equation with a letter shows all the steps: n stands for the answer. Brackets show what to do first. Find the value inside the brackets, then finish the equation.", "11 rows of 101 seats and 9 more: n = (11 × 101) + 9, so n = 1,111 + 9 = 1,120."),
  rs: I("Reasonable answers", "Estimate to check an answer. Round each 3-digit number to the nearest hundred and keep numbers like 6 as they are; round a 4-digit number to the nearest hundred too. Then do the same steps with the rounded numbers. An answer close to the estimate is reasonable. An answer far from it shows a slip: a step left out, a wrong operation or a zero too many.", "9 boxes of 512 and 498 more: about 9 × 500 + 500 = 5,000, so an answer near 5,000 is reasonable."),
  xm: I("Extra or missing information", "Read the question first, then decide which facts you need. A fact that does not change the answer is extra: leave it out. If a fact you need is not in the story, the problem cannot be solved until you know it. Then solve with the needed facts only.", "A van has 11 rows of 4 seats; 2 dogs ride along. The dogs are not needed to count the seats: 11 × 4 = 44."),
  m2: I("Longer word problems", "Plan the steps: find the hidden questions, solve them in order, then answer. Some stories go backward: start with the end and undo each change. If something is left over after dividing, decide what it means: more trips or tables for the ones left over. Write an equation with n to show the steps.", "Start? Then 99 come in and 111 go out, leaving 1,000: 1,000 + 111 − 99 = 1,012 at the start."),
};
for (const parts_ of Object.values(T6I)) for (const p of parts_) for (const m of dc(p.text).matchAll(/(?=(?<!\d)(\d+ [+−×÷] \d+)(?!\d))/g)) BAN.push(m[1]);

export const CHAPTERS: GkChapter[] = [
  C("6.1.1", T6I.cm, T6.cm), C("6.1.2", T6I.ad, T6.ad),
  C("6.2.1", T6I.lg, T6.lg), C("6.2.2", T6I.dc, T6.dc),
  C("6.3.1", T6I.sd, T6.sd),
  C("6.4.1", T6I.sm, T6.sm),
  C("6.5.1", T6I.m1, T6.m1), C("6.5.2", T6I.rs, T6.rs), C("6.5.3", T6I.xm, T6.xm),
  C("6.6.1", T6I.m2, T6.m2),
];
