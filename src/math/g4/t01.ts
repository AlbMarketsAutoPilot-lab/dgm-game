// Math mode M9, Grade 4 Topic 1
// ==== Topic 1: Generalize Place Value Understanding. Grade 2 reads, writes and compares numbers to 1000 (expanded
// form, number names, >, = and <); Grade 3 rounds to the nearest 10 or 100 within 1000 (Topics 8, 9), and its Topic 17
// "Step Up to Grade 4" starts 4.NBT.A.1 with "10 times as much" for numbers to 4 digits. Topic 1 goes to one million
// (Common Core 4.NBT.A.1, 4.NBT.A.2, 4.NBT.A.3): numbers of 5 and 6 digits, written with commas, in standard form,
// expanded form (also with ×, and with the parts out of order) and words (US style, no "and"); spelling the number
// words; place value stories (boxes of 10,000, 1,000 and 100; packing; 10,000 more or fewer; the greatest and least
// number from 5 digits); a digit is worth 10, 100 or 1,000 times as much one, two or three places to the left; the
// value of a digit, of two equal digits, of a changed digit; converting between ones, tens, hundreds, thousands and ten
// thousands; place names and how places are related; comparing and ordering numbers to one million (with more digits,
// in expanded form); missing digits in inequalities (which digit, the greatest, the least, how many); rounding to the
// nearest hundred, thousand, ten thousand and hundred thousand (with regrouping); rounding tables (the Out, the rule,
// a possible In, a wrong Out); comparing numbers in tables, and judging arguments; rounding puzzles (the greatest and
// least number that rounds to a number, two roundings at once, rounding twice by mistake, a missing digit). The common
// mistakes are the wrong answers: zeros of empty places left out, a part one place off, the thousands read ten times
// too big, a teen for a ten, the digits added or read alone, a place too far, the signs mixed up, the first digit only
// compared, rounding the wrong way or at the wrong place, rounding twice. No measurement units, so no Metric and US
// versions. Introductions use their own numbers, which the questions never use (RES). ====
import type { CountPic } from "../../render/art-count";
import { ex, type GkChapter, int, pick, type Rnd, shuffled } from "../gk";
import type { IntroPart, Level } from "../course";
import { textQ } from "../g1";
import { type Cand, C, cm, type Gen, nqC, Q6, re, type TCand, who, words, X } from "./shared";

const PL = ["ones", "tens", "hundreds", "thousands", "ten thousands", "hundred thousands"];
const SG = ["one", "ten", "hundred", "thousand", "ten thousand", "hundred thousand", "million"];
/** The digits of n from the ones place up: dig(n)[p] is the digit in place p. */
const dig = (n: number) => String(n).split("").reverse().map(Number);
const len = (n: number) => String(n).length;
const unitW = (d: number, p: number) => `${d} ${d === 1 ? SG[p] : PL[p]}`;
const and = (l: string[]) => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} and ${l[l.length - 1]}`);
/** The parts of the expanded form, the biggest first: 40,000, 7,000, 300, 5. */
const terms = (n: number) => dig(n).map((d, p) => d * 10 ** p).filter((t) => t > 0).reverse();
const expd = (n: number) => terms(n).map(cm).join(" + ");
const placeList = (n: number) => and(dig(n).map((d, p) => unitW(d, p)).reverse());
/** The numbers of the introductions: no question uses a number with the same first 3 digits and length. */
const RES = [605040, 70208, 300090, 412000, 803415, 238651, 702060, 55600, 401000, 563200, 748215, 31500, 715000, 39600, 538900];
/** Two parts the introductions add (600,000 + 5,000): no question puts them side by side. */
const PAIRS = ["600000+5000", "400000+1000", "700000+2000"];
const fresh = (n: number) => !RES.some((r) => len(r) === len(n) && String(r).slice(0, 3) === String(n).slice(0, 3));
/** A number of L digits with z zeros (never the first digit); `ok` checks it further. */
const num = (rnd: Rnd, L: number, z = 0, ok: (n: number) => boolean = () => true) => re(() => {
  const ds = Array.from({ length: L }, () => int(rnd, 1, 9));
  for (const i of shuffled(rnd, Array.from({ length: L - 1 }, (_, i) => i + 1)).slice(0, z)) ds[i] = 0;
  const n = Number(ds.join("")); return fresh(n) && ok(n) ? n : undefined;
});
const distinct = (n: number) => new Set(String(n)).size === len(n);
/** A number of L digits with the digit d at place p only. */
const withDigit = (rnd: Rnd, L: number, d: number, p: number) => re(() => {
  const ds = dig(num(rnd, L, int(rnd, 0, 1))); ds[p] = d;
  const n = Number([...ds].reverse().join("")); return len(n) === L && ds.filter((x) => x === d).length === 1 && fresh(n) ? n : undefined;
});
const I = (heading: string, text: string, e: string): IntroPart[] => [{ heading, text }, ex(e)];
const CAP = (s: string) => s[0].toUpperCase() + s.slice(1);

// ---- 1-1: numbers through one million ----
/** A part moved one place left (×10) or right (÷10): the number it would make. */
const shifts = (n: number, how: string): Cand[] => {
  const ds = dig(n), L = len(n), first: Cand[] = [], later: Cand[] = [];
  terms(n).forEach((t) => {
    const p = len(t) - 1, d = ds[p];
    if (p + 1 < L) (ds[p + 1] === 0 ? first : later).push([n + 9 * t, `The ${d} belongs in the ${PL[p]} place: ${cm(t)}, not ${cm(10 * t)}. ${how}`]);
    if (p >= 1) (ds[p - 1] === 0 ? first : later).push([n - t + t / 10, `The ${d} belongs in the ${PL[p]} place: ${cm(t)}, not ${cm(t / 10)}. ${how}`]);
  });
  return [...first, ...later];
};
const noZeros = (n: number) => Number(String(n).replace(/0/g, ""));
/** "What is the standard form of 40,000 + 7,000 + 300 + 5?" */
const efStd = (L: number, z: number): Gen => (rnd, level) => {
  const n = num(rnd, L, z), how = `Write each digit in its place, and 0 in an empty place: ${placeList(n)}.`;
  return nqC(level, `What is the standard form of ${expd(n)}?`, n, [[noZeros(n), `The empty places need zeros. ${how}`], ...shifts(n, how)], how, 10 ** (L - 3));
};
/** "73,409 = 70,000 + ___ + 400 + 9. What number goes in the blank?" */
const efBlank = (L: number): Gen => (rnd, level) => {
  const n = num(rnd, L, int(rnd, 0, 1)), ts = terms(n), i = re(() => { const j = int(rnd, 1, ts.length - 1); return ts[j] >= 10 ? j : undefined; });
  const t = ts[i], p = len(t) - 1, d = dig(n)[p], how = `The blank is the ${PL[p]} place of ${cm(n)}: ${unitW(d, p)} = ${cm(t)}.`;
  return nqC(level, `${cm(n)} = ${ts.map((x, j) => (j === i ? "___" : cm(x))).join(" + ")}. What number goes in the blank?`, t,
    [[d, `${d} is only the digit; write its value. ${how}`], [10 * t, `That is one place too far left. ${how}`], [t / 10, `That is one place too far right. ${how}`], [100 * t, `That is two places too far left. ${how}`]], how, 10 ** p);
};
/** "Which is the expanded form of 506,032?" */
const efExp = (L: number, z: number): Gen => (rnd, level) => {
  const n = num(rnd, L, z), ts = terms(n), ds = dig(n), first: TCand[] = [], later: TCand[] = [];
  ts.forEach((t, i) => {
    const p = len(t) - 1, d = ds[p], say = (v: number) => ts.map((x, j) => cm(j === i ? v : x)).join(" + ");
    if (p + 1 < L) (ds[p + 1] === 0 ? first : later).push([say(10 * t), `In ${cm(n)} the ${d} is in the ${PL[p]} place: ${cm(t)}, not ${cm(10 * t)}.`]);
    if (p >= 1) (ds[p - 1] === 0 ? first : later).push([say(t / 10), `In ${cm(n)} the ${d} is in the ${PL[p]} place: ${cm(t)}, not ${cm(t / 10)}.`]);
  });
  return textQ(level, `Which is the expanded form of ${cm(n)}?`, expd(n), [...first, ...later].filter(([o]) => !PAIRS.some((x) => ` ${o.replace(/,/g, "")} `.includes(` ${x.replace("+", " + ")} `))), `${expd(n)}. ${cm(n)} has ${placeList(n)}.`);
};
/** "What is 5 × 100,000 + 2 × 1,000 + 7 × 10 in standard form?" */
const efMul: Gen = (rnd, level) => {
  const n = num(rnd, 6, 3), ts = terms(n), how = `${ts.map((t) => `${String(t)[0]} ${X} ${cm(t / Number(String(t)[0]))} = ${cm(t)}`).join(", ")}; together ${cm(n)}.`;
  return nqC(level, `What is ${ts.map((t) => `${String(t)[0]} ${X} ${cm(t / Number(String(t)[0]))}`).join(" + ")} in standard form?`, n, [[noZeros(n), `Each part is a digit times a place; the empty places need zeros. ${how}`], ...shifts(n, how)], how, 1000);
};
/** "What is 8 + 600,000 + 90 + 4,000 in standard form?" (the parts out of order) */
const efOrder: Gen = (rnd, level) => {
  const n = num(rnd, 6, 2), ts = re(() => { const s = shuffled(rnd, terms(n)); return s[0] !== Math.max(...s) && s[s.length - 1] !== Math.min(...s) && !s.some((x, i) => PAIRS.includes(`${x}+${s[i + 1]}`)) ? s : undefined; });
  const how = `Put each part in its place, the biggest first: ${expd(n)} = ${cm(n)}.`;
  return nqC(level, `What is ${ts.map(cm).join(" + ")} in standard form?`, n, [[Number(ts.map((t) => String(t)[0]).join("")), `That writes the digits in the order shown, without their places. ${how}`], [noZeros(n), `The empty places need zeros. ${how}`], ...shifts(n, how)], how, 1000);
};

/** Numbers a child may read in place of x (1 to 999): tens and ones swapped, zeros left out, a teen for a ten, ten times. */
const vars3 = (x: number): number[] => {
  const s = String(x), out: number[] = [];
  if (x >= 10 && s[s.length - 1] !== s[s.length - 2]) out.push(Number(s.slice(0, -2) + s[s.length - 1] + s[s.length - 2]));
  if (x >= 10 && s.includes("0")) out.push(noZeros(x));
  const r = x % 100;
  if (r >= 13 && r <= 19) out.push(x - r + (r % 10) * 10);
  if (r >= 30 && r % 10 === 0) out.push(x - r + r / 10 + 10);
  if (x < 100) out.push(10 * x);
  return out.filter((v) => v >= 1 && v <= 999 && v !== x);
};
/** Whole numbers a child may read in place of n. */
const misreads = (n: number): number[] => {
  const th = Math.floor(n / 1000), r = n % 1000, out = [...(r ? vars3(r).map((v) => th * 1000 + v) : []), ...(th ? vars3(th).map((v) => v * 1000 + r) : [])];
  return [...new Set(out)].filter((m) => m !== n && m > 0);
};
const readHow = (n: number) => { const th = Math.floor(n / 1000), r = n % 1000; return `Read the thousands first, the number before the comma: ${words(th)} thousand${r ? `; then the rest: ${words(r)}` : ""}.`; };
/** "How do you write 45,306 in words?" */
const dwFull = (L: number, z: number): Gen => (rnd, level) => {
  const n = num(rnd, L, z, (x) => x % 1000 > 0 && misreads(x).length >= 3), how = readHow(n);
  return textQ(level, `How do you write ${cm(n)} in words?`, words(n), misreads(n).map((m) => [words(m), `That names ${cm(m)}. ${how}`]), `${words(n)}. ${how}`);
};
/** "In words, 380,045 is three hundred eighty thousand, ___. What words go in the blank?" */
const dwBlank = (L: number, part: "th" | "r"): Gen => (rnd, level) => {
  const n = num(rnd, L, 1, (x) => x % 1000 > 0 && vars3(part === "r" ? x % 1000 : Math.floor(x / 1000)).length >= 3);
  const th = Math.floor(n / 1000), r = n % 1000, x = part === "r" ? r : th, how = readHow(n);
  const q = part === "r" ? `In words, ${cm(n)} is ${words(th)} thousand, ___. What words go in the blank?` : `In words, ${cm(n)} is ___ thousand, ${words(r)}. What words go in the blank?`;
  return textQ(level, q, words(x), vars3(x).map((v) => [words(v), `That is ${v}, but the ${part === "r" ? "last three digits are" : "number before the comma is"} ${part === "r" ? String(x).padStart(3, "0") : x}. ${how}`]), `${words(x)}. ${how}`);
};
/** "Write forty-five thousand, three hundred six in digits." */
const wdNum = (L: number, z: number): Gen => (rnd, level) => {
  const n = num(rnd, L, z, (x) => x % 1000 > 0 && misreads(x).length >= 2), th = Math.floor(n / 1000), r = n % 1000;
  const how = `${CAP(words(th))} thousand is ${cm(th * 1000)}, and ${words(r)} more makes ${cm(n)}: after the comma there are always 3 digits.`;
  return nqC(level, `Write ${words(n)} in digits.`, n, [[noZeros(n), `After the comma there are always 3 digits: write 0 in an empty place. ${how}`], ...misreads(n).map((m): Cand => [m, `${cm(m)} is ${words(m)}. ${how}`])], how, 1000);
};
/** "Jo writes "six hundred four thousand, seventy" as 604,700. What is the right number?" */
const wdFix = (L: number): Gen => (rnd, level) => {
  const n = num(rnd, L, int(rnd, 1, 2), (x) => x % 1000 > 0 && misreads(x).length >= 3), nm = who(rnd), ms = misreads(n), m = ms[0], th = Math.floor(n / 1000), r = n % 1000;
  const how = `${CAP(words(th))} thousand is ${cm(th * 1000)}, and ${words(r)} more makes ${cm(n)}.`;
  return nqC(level, `${nm} writes "${words(n)}" as ${cm(m)}. What is the right number?`, n, [[m, `That is ${nm}'s number, ${words(m)}. ${how}`], ...ms.slice(1).map((v): Cand => [v, `${cm(v)} is ${words(v)}. ${how}`]), [noZeros(n), `After the comma there are always 3 digits. ${how}`]], how, 1000);
};
/** "Which words name 30,512?" */
const wdWords = (L: number, z: number): Gen => (rnd, level) => {
  const n = num(rnd, L, z, (x) => x % 1000 > 0 && misreads(x).length >= 3), how = readHow(n);
  return textQ(level, `Which words name ${cm(n)}?`, words(n), misreads(n).map((m) => [words(m), `Those words name ${cm(m)}. ${how}`]), `${words(n)}. ${how}`);
};

/** Number words children often misspell: three wrong spellings and the rule. */
const SP: Record<string, [string[], string]> = {
  forty: [["fourty", "fortey", "forthy"], "Forty has no u, even though four does: f-o-r-t-y."],
  ninety: [["ninty", "nintey", "ninetty"], "Ninety keeps the e of nine: n-i-n-e-t-y."],
  fifty: [["fivety", "fifthy", "fiftey"], "Fifty starts with fif, not five: f-i-f-t-y."],
  eighty: [["eigthy", "eightty", "eighdy"], "Eighty is eight with a y and only one t: e-i-g-h-t-y."],
  thirty: [["threety", "thirdy", "thurty"], "Thirty starts with thir, not three: t-h-i-r-t-y."],
  twelve: [["twelf", "twelv", "twelwe"], "Twelve ends in ve: t-w-e-l-v-e."],
  thirteen: [["threeteen", "thirdteen", "thirtean"], "Thirteen starts with thir, not three: t-h-i-r-t-e-e-n."],
  fifteen: [["fiveteen", "fifthteen", "fiftean"], "Fifteen starts with fif, not five: f-i-f-t-e-e-n."],
  eighteen: [["eightteen", "eigthteen", "eigteen"], "Eighteen has only one t: e-i-g-h-t-e-e-n."],
  nineteen: [["ninteen", "nineten", "ninetean"], "Nineteen keeps the e of nine: n-i-n-e-t-e-e-n."],
  hundred: [["hundered", "hunderd", "hundrid"], "Hundred ends in dred: h-u-n-d-r-e-d."],
  thousand: [["thousend", "thousind", "thowsand"], "Thousand ends in sand: t-h-o-u-s-a-n-d."],
};
const HYPHEN = "A number from 21 to 99 that is not a ten has a hyphen, like forty-five.";
/** The places of a number name where one mistake can go: [wrong name, rule]. */
const slips = (name: string): TCand[] => {
  const tok = name.split(/([ ,-]+)/), out: TCand[] = [];
  tok.forEach((w, i) => {
    if (SP[w]) out.push([[...tok.slice(0, i), SP[w][0][0], ...tok.slice(i + 1)].join(""), SP[w][1]]);
    if (w === "-") out.push([[...tok.slice(0, i), " ", ...tok.slice(i + 1)].join(""), HYPHEN]);
  });
  return [...new Map(out.map((x) => [x[0], x])).values()];
};
/** "Which is the correct spelling of 45,800?" */
const spWhole = (L: number): Gen => (rnd, level) => {
  const n = num(rnd, L, int(rnd, 0, 2), (x) => slips(words(x)).length >= 3), s = shuffled(rnd, slips(words(n)));
  return textQ(level, `Which is the correct spelling of ${cm(n)}?`, words(n), s.map(([w, rule]) => [w, `There is a spelling mistake. ${rule}`]), `${words(n)}. Every word is spelled right, ${slips(words(n)).some(([, r]) => r === HYPHEN) ? "with the hyphen, " : ""}like ${and([...new Set(words(n).split(/[ ,-]+/).filter((w) => SP[w]))])}.`);
};
/** "90,700 is "___ thousand, seven hundred". Which word goes in the blank, spelled correctly?" */
const spWord = (L: number, which: string[]): Gen => (rnd, level) => {
  const w = pick(rnd, which), n = num(rnd, L, int(rnd, 0, 2), (x) => words(x).split(/[ ,-]+/).includes(w)), name = words(n).split(/([ ,-]+)/);
  const i = name.indexOf(w), blank = [...name.slice(0, i), "___", ...name.slice(i + 1)].join(""), [bad, rule] = SP[w];
  return textQ(level, `${cm(n)} is "${blank}". Which word goes in the blank, spelled correctly?`, w, bad.map((b) => [b, `The spelling ${b} is wrong. ${rule}`]), `${w}. ${rule}`, { shuffle: true });
};
/** "Which number name has a spelling mistake?" */
const spWrong: Gen = (rnd, level) => {
  const ns = re(() => { const l = [num(rnd, 6, 1), num(rnd, 5, 1), num(rnd, 6, 2), num(rnd, 5, 0)]; return new Set(l).size === 4 && slips(words(l[0])).length ? l : undefined; });
  const [bad, rule] = pick(rnd, slips(words(ns[0])));
  return textQ(level, "Which number name has a spelling mistake?", bad, ns.slice(1).map((m) => [words(m), `That name is spelled correctly: it is ${cm(m)}. Look for a word spelled wrong.`]), `${bad}. ${rule} It should be ${words(ns[0])}.`);
};

const THINGS = ["stickers", "beads", "paper cranes", "craft sticks", "buttons"];
/** "A store has 4 boxes of 10,000 stickers, 6 boxes of 1,000 stickers and 3 packs of 100 stickers. How many stickers ...?" */
const wpBoxes = (big: boolean): Gen => (rnd, level) => {
  const t = pick(rnd, THINGS), [a, b, c] = [int(rnd, 2, 9), int(rnd, 2, 9), int(rnd, 2, 9)], [s1, s2, s3] = big ? [100000, 1000, 10] : [10000, 1000, 100], n = a * s1 + b * s2 + c * s3;
  const how = `${a} ${X} ${cm(s1)} = ${cm(a * s1)}, ${b} ${X} ${cm(s2)} = ${cm(b * s2)} and ${c} ${X} ${cm(s3)} = ${cm(c * s3)}: together ${cm(n)}.`;
  return nqC(level, `A store has ${a} boxes of ${cm(s1)} ${t}, ${b} boxes of ${cm(s2)} ${t} and ${c} packs of ${cm(s3)} ${t}. How many ${t} does the store have?`, n,
    [[Number(`${a}${b}${c}`), `Each box counts as its size, not as 1. ${how}`], [a * s1 + b * s2 + c * s3 / 10, `A pack holds ${cm(s3)}, not ${cm(s3 / 10)}. ${how}`], [a * s1 / 10 + b * s2 + c * s3, `A big box holds ${cm(s1)}, not ${cm(s1 / 10)}. ${how}`], [a * s1 * 10 + b * s2 + c * s3, `A big box holds ${cm(s1)}, not ${cm(s1 * 10)}. ${how}`]], how, s3);
};
const PLACE_STORY = [(n: string) => `A stadium has ${n} seats.`, (n: string) => `A city has ${n} people.`, (n: string) => `A library has ${n} books.`, (n: string) => `A farm picks ${n} apples in a year.`];
/** "A stadium has 52,840 seats. What is the value of the 2 in 52,840?" */
const valueQ = (rnd: Rnd, level: Level, L: number, lead: (n: string) => string) => {
  const p = int(rnd, 1, L - 1), d = int(rnd, 2, 9), n = withDigit(rnd, L, d, p), v = d * 10 ** p, how = `The ${d} is in the ${PL[p]} place, so it is worth ${unitW(d, p)}: ${cm(v)}.`;
  return nqC(level, `${lead(cm(n))}What is the value of the ${d} in ${cm(n)}?`, v,
    [[d, `${d} is the digit; its value depends on its place. ${how}`], [v / 10, `That is the value one place to the right. ${how}`], [v * 10, `That is the value one place to the left. ${how}`], [v * 100, `That is two places to the left. ${how}`], [v / 100, `That is two places to the right. ${how}`]], how, 10 ** p);
};
const wpValue: Gen = (rnd, level) => valueQ(rnd, level, 5, (n) => `${pick(rnd, PLACE_STORY)(n)} `);
/** "A factory makes 37,000 paper cups. It packs them in boxes of 1,000. How many boxes does it fill?" */
const wpPack: Gen = (rnd, level) => {
  const s = pick(rnd, [100, 1000, 10000]), k = re(() => { const x = int(rnd, 12, s === 10000 ? 99 : 999); return x % 10 && x * s >= 10000 && fresh(x * s) ? x : undefined; }), N = k * s;
  const how = `${cm(N)} is ${k} ${s === 100 ? "hundreds" : s === 1000 ? "thousands" : "ten thousands"}, so it fills ${k} boxes of ${cm(s)}.`;
  return nqC(level, `A factory makes ${cm(N)} paper cups. It packs them in boxes of ${cm(s)}. How many boxes does it fill?`, k,
    [[k * 10, `That counts boxes of ${cm(s / 10)}. ${how}`], [Math.floor(k / 10), `That counts boxes of ${cm(s * 10)}. ${how}`], [k % 10, `${k % 10} is only one digit of ${cm(N)}. ${how}`], [k * 100, `That counts boxes of ${cm(s / 100)}. ${how}`], [N, `${cm(N)} counts the cups, not the boxes. ${how}`]], how, 1);
};
/** "A number has 6 hundred thousands, 4 thousands and 9 tens. What is the number?" */
const wpRiddle: Gen = (rnd, level) => {
  const n = num(rnd, 6, int(rnd, 2, 3)), parts = dig(n).map((d, p) => (d ? unitW(d, p) : "")).filter(Boolean).reverse(), how = `Write each digit in its place and 0 in the empty places: ${placeList(n)}.`;
  return nqC(level, `A number has ${and(parts)}. What is the number?`, n, [[noZeros(n), `The empty places need zeros. ${how}`], ...shifts(n, how)], how, 1000);
};
/** "A library has 126,400 books. It gets 10,000 more books. How many books does it have now?" */
const wpMore: Gen = (rnd, level) => {
  const p = int(rnd, 2, 5), up = pick(rnd, [true, false]), n = num(rnd, 6, int(rnd, 0, 1), (x) => (up ? dig(x)[p] <= 8 : dig(x)[p] >= 1)), t = 10 ** p, a = up ? n + t : n - t;
  const how = `${up ? "Adding" : "Taking away"} ${cm(t)} changes only the ${PL[p]} digit, from ${dig(n)[p]} to ${dig(a)[p] ?? 0}: ${cm(a)}.`;
  return nqC(level, `A library has ${cm(n)} books. ${up ? `It gets ${cm(t)} more books` : `It gives away ${cm(t)} books`}. How many books does it have now?`, a,
    [[up ? n - t : n + t, `That ${up ? "takes away" : "adds"} ${cm(t)}. ${how}`], [up ? n + t / 10 : n - t / 10, `That changes the ${PL[p - 1]} digit. ${how}`], [up ? n + 10 * t : n - 10 * t, `That changes the ${PL[p + 1] ?? "next"} digit. ${how}`]].filter(([x]) => (x as number) > 0 && (x as number) < 1000000) as Cand[], how, t);
};
/** "Use each of the digits 7, 0, 4, 9 and 2 once. What is the greatest 5-digit number you can make?" */
const wpDigits: Gen = (rnd, level) => {
  const ds = re(() => { const l = [0, ...shuffled(rnd, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4)]; return [...l].sort().join() !== "0,1,3,5,8" ? l : undefined; }), most = pick(rnd, [true, false]);
  const sorted = [...ds].sort((a, b) => (most ? b - a : a - b)), first = most ? sorted : [sorted[1], 0, ...sorted.slice(2)];
  const n = Number(first.join("")), sw = (i: number) => { const l = [...first]; [l[i], l[i + 1]] = [l[i + 1], l[i]]; return Number(l.join("")); };
  const how = most ? `Put the greatest digit in the greatest place, then the next: ${cm(n)}.` : `Put the least digit that is not 0 first, since a 5-digit number cannot start with 0, then 0 and the others from least to greatest: ${cm(n)}.`;
  const c: Cand[] = [[sw(3), `Swap the last two digits back: the ${most ? "greater" : "smaller"} digit goes in the bigger place. ${how}`], [sw(2), `The tens and hundreds digits are in the wrong order. ${how}`], [sw(1), `The thousands and hundreds digits are in the wrong order. ${how}`]];
  if (!most) c.unshift([Number(sorted.join("")), `That starts with 0, so it has only 4 digits. ${how}`]);
  return nqC(level, `Use each of the digits ${and(shuffled(rnd, ds).map(String))} once. What is the ${most ? "greatest" : "least"} 5-digit number you can make?`, n, c, how, 1);
};

// ---- 1-2: place value relationships ----
const times = (k: number) => (k === 0 ? "The same" : `${cm(10 ** k)} times`);
const timesC = (gap: number, w: string): TCand[] => [1, 2, 3, 0, 4].filter((k) => k !== gap).map((k): TCand => [times(k), k === 0 ? `The same digit is worth more in a place further left. ${w}` : `${times(k)} as much is for ${k} place${k > 1 ? "s" : ""} apart. ${w}`]);
/** "What is 10 times as much as 6,250?" (or 100 times) */
const rpTimes = (m: number): Gen => (rnd, level) => {
  const N = num(rnd, 4, int(rnd, 0, 1)), P = m * N, k = m === 10 ? 1 : 2, how = `${m} times as much moves each digit ${k === 1 ? "one place" : "two places"} to the left: ${cm(N)} becomes ${cm(P)}.`;
  return nqC(level, `What is ${m} times as much as ${cm(N)}?`, P, [[10 * P, `The digits moved one place too many. ${how}`], [P / 10, `The digits moved one place too few. ${how}`], [N + m, `That adds ${m}. ${how}`]], how, 10 ** (k + 1));
};
/** "The 7 in 374,105 is worth how many times as much as the 7 in 12,709?" */
const rpDigit = (gaps: number[]): Gen => (rnd, level) => {
  const gap = pick(rnd, gaps), d = int(rnd, 1, 9), pa = int(rnd, gap, 5), pb = pa - gap, a = withDigit(rnd, pa === 5 ? 6 : pick(rnd, [5, 6]), d, pa), b = withDigit(rnd, pb >= 4 ? 6 : pick(rnd, [5, 6]), d, pb);
  const w = `In ${cm(a)} the ${d} is in the ${PL[pa]} place: ${cm(d * 10 ** pa)}. In ${cm(b)} it is in the ${PL[pb]} place: ${cm(d * 10 ** pb)}. ${gap} place${gap > 1 ? "s" : ""} to the left is worth ${cm(10 ** gap)} times as much.`;
  return textQ(level, `The ${d} in ${cm(a)} is worth how many times as much as the ${d} in ${cm(b)}?`, times(gap), timesC(gap, w), `${times(gap)}. ${w}`);
};
/** "600,000 is 100 times as much as what number?" */
const rpOf: Gen = (rnd, level) => {
  const k = pick(rnd, [1, 2, 3]), m = 10 ** k, N = re(() => { const x = int(rnd, 1, 99) * 10 ** int(rnd, 3, 4); return x % 10 ** (k + 1) === 0 && x < 1000000 && x >= 10000 && fresh(x) ? x : undefined; }), a = N / m;
  const how = `${cm(m)} times as much moves the digits ${k} place${k > 1 ? "s" : ""} to the left. So go back ${k} place${k > 1 ? "s" : ""} to the right: ${cm(N)} is ${cm(m)} times as much as ${cm(a)}.`;
  return nqC(level, `${cm(N)} is ${cm(m)} times as much as what number?`, a, [[N * m, `${cm(N * m)} is ${cm(m)} times as much as ${cm(N)}, not the other way. ${how}`], [a / 10, `That moved one place too many. ${how}`], [a * 10, `That moved one place too few. ${how}`]], how, 10 ** Math.max(0, len(a) - 2));
};
/** "800,000 is how many times as much as 8,000?" */
const rpDiv: Gen = (rnd, level) => {
  const gap = pick(rnd, [1, 2, 3]), d = int(rnd, 11, 99), q = int(rnd, 1, 5 - gap - (d >= 10 ? 1 : 0)), b = d * 10 ** q, a = b * 10 ** gap;
  const w = `${cm(b)} with its digits moved ${gap} place${gap > 1 ? "s" : ""} to the left is ${cm(a)}, so it is ${cm(10 ** gap)} times as much.`;
  return textQ(level, `${cm(a)} is how many times as much as ${cm(b)}?`, times(gap), timesC(gap, w), `${times(gap)}. ${w}`);
};
const UV: Record<string, number> = { hundred: 100, thousand: 1000, "ten thousand": 10000, "hundred thousand": 100000, million: 1000000 };
const UNITS: [string, number, number][] = [["ten thousands", 10, 10000], ["hundred thousands", 10, 100000], ["thousands", 100, 1000], ["hundreds", 1000, 100], ["thousands", 1000, 1000], ["tens", 1000, 10], ["hundreds", 100, 100], ["tens", 100, 10]];
/** "100 thousands make 1 ___. What goes in the blank?" */
const rpUnits: Gen = (rnd, level) => {
  const [u, k, v] = pick(rnd, UNITS), V = k * v, name = Object.keys(UV).find((x) => UV[x] === V)!, w = `${cm(k)} ${u} are ${cm(k)} ${X} ${cm(v)} = ${cm(V)}: 1 ${name}.`;
  const others = Object.keys(UV).filter((x) => x !== name).sort((a, b) => Math.abs(Math.log10(UV[a] / V)) - Math.abs(Math.log10(UV[b] / V)));
  return textQ(level, `${cm(k)} ${u} make 1 ___. What goes in the blank?`, name, others.map((x) => [x, `1 ${x} is ${cm(UV[x])}, but ${cm(k)} ${u} are ${cm(V)}. ${w}`]), `${name}. ${w}`);
};

/** "Which number has a 6 with a value of 60,000?" / "Which number has a 3 in the ten thousands place?" */
const hasAt = (value: boolean): Gen => (rnd, level) => {
  const d = int(rnd, 1, 9), L = pick(rnd, [5, 6]), ps = shuffled(rnd, Array.from({ length: L }, (_, i) => i)).slice(0, 4), ns = ps.map((p) => withDigit(rnd, L, d, p));
  const q = value ? `Which number has a ${d} with a value of ${cm(d * 10 ** ps[0])}?` : `Which number has a ${d} in the ${PL[ps[0]]} place?`;
  return textQ(level, q, cm(ns[0]), ns.slice(1).map((n, i) => [cm(n), `In ${cm(n)} the ${d} is in the ${PL[ps[i + 1]]} place: ${cm(d * 10 ** ps[i + 1])}.`]), `${cm(ns[0])}. Its ${d} is in the ${PL[ps[0]]} place: ${cm(d * 10 ** ps[0])}.`);
};
/** "What is the sum of the values of the two 5s in 515,240?" */
const vdSum: Gen = (rnd, level) => {
  const d = int(rnd, 2, 9), [p1, p2] = re(() => { const a = int(rnd, 2, 5), b = int(rnd, 0, a - 1); return a - b >= 1 ? [a, b] : undefined; });
  const n = re(() => { const ds = dig(num(rnd, 6, int(rnd, 0, 1))); ds[p1] = d; ds[p2] = d; const x = Number([...ds].reverse().join("")); return ds.filter((y) => y === d).length === 2 && fresh(x) ? x : undefined; });
  const v1 = d * 10 ** p1, v2 = d * 10 ** p2, S = v1 + v2, how = `The first ${d} is worth ${cm(v1)} and the second ${cm(v2)}: ${cm(v1)} + ${cm(v2)} = ${cm(S)}.`;
  return nqC(level, `What is the sum of the values of the two ${d}s in ${cm(n)}?`, S, [[2 * d, `That adds the digits, not their values. ${how}`], [v1, `That is only the first ${d}. ${how}`], [2 * v1, `The second ${d} is in another place. ${how}`], [2 * v2, `The first ${d} is in another place. ${how}`], [v1 + 10 * v2, `The second ${d} is one place further right. ${how}`]], how, 10 ** p2);
};
/** "A town had 352,618 people. Now it has 392,618 people. How many more people does it have now?" */
const vdChange: Gen = (rnd, level) => {
  const p = int(rnd, 2, 5), n = num(rnd, 6, int(rnd, 0, 1), (x) => dig(x)[p] <= 6), d1 = dig(n)[p], d2 = int(rnd, d1 + 2, 9), t = (d2 - d1) * 10 ** p, m = n + t;
  const how = `Only the ${PL[p]} digit changed, from ${d1} to ${d2}: ${d2 - d1} ${PL[p]} more, ${cm(t)}.`;
  return nqC(level, `A town had ${cm(n)} people. Now it has ${cm(m)} people. How many more people does it have now?`, t, [[d2 - d1, `That is the change of the digit; it is in the ${PL[p]} place. ${how}`], [t / 10, `That is one place too far right. ${how}`], [t * 10, `That is one place too far left. ${how}`], [d2 * 10 ** p, `That is the value of the new digit, not the change. ${how}`]], how, 10 ** p);
};

const CU: [string, number][] = [["tens", 10], ["hundreds", 100], ["thousands", 1000], ["ten thousands", 10000]];
/** "How many thousands are in 26,000?" */
const cvHow = (ui: number[]): Gen => (rnd, level) => {
  const [u, v] = CU[pick(rnd, ui)], N = re(() => { const x = int(rnd, 10, Math.floor(999999 / v)) * v; return x >= 10000 && x / v >= 10 && (x / v) % 10 && fresh(x) ? x : undefined; }), k = N / v;
  const how = `${cm(N)} is ${cm(k)} ${u}: ${cm(k)} ${X} ${cm(v)} = ${cm(N)}. Count all the ${u}, also those in the bigger places.`;
  return nqC(level, `How many ${u} are in ${cm(N)}?`, k, [[k % 10, `${k % 10} is only the ${u} digit. ${how}`], [Math.floor(k / 10), `That counts the next place to the left. ${how}`], [k * 10, `That counts the next place to the right. ${how}`], [N, `${cm(N)} counts ones. ${how}`]], how, 1);
};
/** "38 hundreds is what number?" */
const cvMake: Gen = (rnd, level) => {
  const [u, v] = CU[pick(rnd, [1, 2])], k = re(() => { const x = int(rnd, 11, v === 100 ? 999 : 99); return x % 10 && x * v >= 1000 && fresh(x * v) ? x : undefined; }), n = k * v;
  const how = `${cm(k)} ${u} are ${cm(k)} ${X} ${cm(v)} = ${cm(n)}.`;
  return nqC(level, `${cm(k)} ${u} is what number?`, n, [[n / 10, `That is ${cm(k)} ${CU[CU.findIndex(([x]) => x === u) - 1][0]}. ${how}`], [n * 10, `That is ${cm(k)} ${CU[CU.findIndex(([x]) => x === u) + 1][0]}. ${how}`], [k + v, `That adds ${cm(v)}; multiply instead. ${how}`]], how, v);
};
/** "45 thousands = ___ hundreds" (down) or "720 hundreds = ___ thousands" (up). */
const cvTo = (up: boolean): Gen => (rnd, level) => {
  const [ia, ib] = re((): [number, number] | undefined => { const a = int(rnd, 0, 3), b = int(rnd, 0, 3); return (up ? b > a : a > b) && Math.abs(a - b) <= 2 ? [a, b] : undefined; });
  const [A, va] = CU[ia], [B, vb] = CU[ib], n = re(() => { const x = int(rnd, 11, 999) * Math.max(va, vb); return x <= 999999 && x >= 10000 && (up ? (x / vb) % 10 : (x / va) % 10) && fresh(x) ? x : undefined; });
  const a = n / va, b = n / vb, how = `${cm(a)} ${A} are ${cm(n)}, and ${cm(n)} is ${cm(b)} ${B}.`;
  return nqC(level, `${cm(a)} ${A} = ___ ${B}. What number goes in the blank?`, b, [[b * 10, `That is one place too many. ${how}`], [b / 10, `That is one place too few. ${how}`], [a, `The number of ${A} is not the number of ${B}. ${how}`], [n, `${cm(n)} counts ones. ${how}`]].filter(([x]) => Number.isInteger(x)) as Cand[], how, 1);
};
/** "6 ten thousands and 25 hundreds make what number?" */
const cvMix: Gen = (rnd, level) => {
  const big = pick(rnd, [true, false]), a = int(rnd, 1, 9), b = re(() => { const x = int(rnd, 11, 99); return x % 10 ? x : undefined; }), [A, va, B, vb] = big ? ["hundred thousands", 100000, "thousands", 1000] as const : ["ten thousands", 10000, "hundreds", 100] as const;
  const n = a * va + b * vb;
  if (!fresh(n)) return cvMix(rnd, level);
  const how = `${a} ${A} are ${cm(a * va)} and ${b} ${B} are ${cm(b * vb)}: together ${cm(n)}.`;
  return nqC(level, `${a} ${A} and ${b} ${B} make what number?`, n, [[a * va + b, `${b} ${B} are ${cm(b * vb)}, not ${b}. ${how}`], [a * va + b * vb / 10, `${b} ${B} are ${cm(b * vb)}, not ${cm(b * vb / 10)}. ${how}`], [a * va + b * vb * 10, `${b} ${B} are ${cm(b * vb)}, not ${cm(b * vb * 10)}. ${how}`], [Number(`${a}${b}`), `Each part counts its place. ${how}`]], how, vb);
};

/** "In 386,215, the 8 is in which place?" */
const nmPlace = (L: number): Gen => (rnd, level) => {
  const n = num(rnd, L, 0, distinct), p = int(rnd, 0, L - 1), d = dig(n)[p], how = `Name the places from the right: ones, tens, hundreds, thousands, ten thousands, hundred thousands. The ${d} is in the ${PL[p]} place.`;
  const qs = [p - 1, p + 1, p - 2, p + 2, p + 3, p - 3].filter((q) => q >= 0 && q < L);
  return textQ(level, `In ${cm(n)}, the ${d} is in which place?`, PL[p], qs.map((q) => [PL[q], `The ${PL[q]} digit of ${cm(n)} is ${dig(n)[q]}. ${how}`]), `${PL[p]}. ${how}`);
};
/** "In 574,093, what digit is in the thousands place?" */
const nmDigit = (L: number): Gen => (rnd, level) => {
  const n = num(rnd, L, 0, distinct), p = int(rnd, 0, L - 1), d = dig(n)[p], how = `Name the places from the right: ones, tens, hundreds, thousands, ten thousands, hundred thousands. The ${PL[p]} digit is ${d}.`;
  const qs = [p - 1, p + 1, p - 2, p + 2, p + 3, p - 3].filter((q) => q >= 0 && q < L);
  return textQ(level, `In ${cm(n)}, what digit is in the ${PL[p]} place?`, String(d), qs.map((q) => [String(dig(n)[q]), `${dig(n)[q]} is in the ${PL[q]} place. ${how}`]), `${d}. ${how}`, { shuffle: true });
};
const COUNT = ["", "one", "two", "three"];
/** "Which place is two places to the left of the hundreds place?" / "Which place is worth 1,000 times as much as the tens place?" */
const nmMove = (worth: boolean): Gen => (rnd, level) => {
  const k = int(rnd, 2, 3), p = int(rnd, 0, 5 - k), a = p + k, how = `Each place to the left is worth 10 times as much: ${PL.slice(p, a + 1).join(", ")}. ${CAP(COUNT[k])} places to the left of the ${PL[p]} is the ${PL[a]} place.`;
  const q = worth ? `Which place is worth ${cm(10 ** k)} times as much as the ${PL[p]} place?` : `Which place is ${COUNT[k]} places to the left of the ${PL[p]} place?`;
  const qs = [0, 1, 2, 3, 4, 5].filter((x) => x !== a).sort((x, y) => Math.abs(x - a) - Math.abs(y - a) || y - x);
  return textQ(level, q, PL[a], qs.map((x) => [PL[x], `The ${PL[x]} place is ${x === p ? "the place itself" : `${Math.abs(x - p)} place${Math.abs(x - p) > 1 ? "s" : ""} ${x > p ? "to the left" : "to the right"}`}. ${how}`]), `${PL[a]}. ${how}`);
};

// ---- 1-3: compare whole numbers ----
/** The first place where two numbers differ, and why one is greater. */
const why = (a: number, b: number, focus?: number) => {
  const [g, s] = a > b ? [a, b] : [b, a], end = focus === s ? `${cm(s)} is less` : `${cm(g)} is greater`;
  if (len(g) !== len(s)) return `${cm(g)} has ${len(g)} digits and ${cm(s)} only ${len(s)}, so ${end}.`;
  const p = [...dig(g).keys()].reverse().find((i) => dig(g)[i] !== dig(s)[i])!;
  return `Compare from the left: the first different digits are in the ${PL[p]} place, ${dig(g)[p]} and ${dig(s)[p]}, so ${end}.`;
};
const opp = (s: string) => (s === "<" ? ">" : "<");
/** "Which is true?" with a and b in standard or expanded form. */
const trueQ = (level: Level, a: number, b: number, A = cm(a), B = cm(b)) => {
  const s = a < b ? "<" : ">", w = why(a, b);
  return textQ(level, "Which is true?", `${A} ${s} ${B}`, [[`${A} ${opp(s)} ${B}`, `The sign opens toward the greater number. ${w}`], [`${B} ${s} ${A}`, `The sign is turned the wrong way for this order. ${w}`], [`${A} = ${B}`, `The numbers are not the same. ${w}`]], `${A} ${s} ${B}. ${w}`);
};
/** two numbers that differ in one place p (5 or 6 digits); `swap`: the same digits, two neighbors swapped */
const cpTrue = (L: number, ps: number[], swap = false): Gen => (rnd, level) => {
  const p = pick(rnd, ps), a = num(rnd, L, 0, (x) => !swap || dig(x)[p] !== dig(x)[p - 1]), ds = dig(a);
  if (swap) [ds[p], ds[p - 1]] = [ds[p - 1], ds[p]]; else ds[p] = re(() => { const x = int(rnd, p === L - 1 ? 1 : 0, 9); return x !== ds[p] ? x : undefined; });
  const b = Number([...ds].reverse().join(""));
  return pick(rnd, [true, false]) ? trueQ(level, a, b) : trueQ(level, b, a);
};
/** "Which is true?" a 5-digit number with a big first digit and a 6-digit number with 1 first */
const cpLen: Gen = (rnd, level) => {
  const a = num(rnd, 5, int(rnd, 0, 1), (x) => dig(x)[4] >= 7), b = num(rnd, 6, int(rnd, 1, 2), (x) => dig(x)[5] === 1);
  return pick(rnd, [true, false]) ? trueQ(level, a, b) : trueQ(level, b, a);
};
/** "Which is true?" one side in expanded form, close to the other number */
const cpExp: Gen = (rnd, level) => {
  const [a, l] = re((): [number, number[]] | undefined => { const x = num(rnd, 6, 3), y = shifts(x, "").map(([v]) => v).filter((v) => len(v) === 6 && dig(v)[5] === dig(x)[5]); return y.length ? [x, y] : undefined; });
  const b = pick(rnd, l);
  return trueQ(level, a, b, expd(a));
};
/** four numbers close together, with one greatest (or least) */
const four = (rnd: Rnd, L: number, keep: number) => re(() => {
  const base = num(rnd, L, 0), l = [base, ...Array.from({ length: 3 }, () => {
    const ds = dig(base); for (let i = L - 1 - keep; i >= 0; i--) if (rnd() < 0.6) ds[i] = int(rnd, 0, 9); return Number([...ds].reverse().join(""));
  })];
  return new Set(l).size === 4 && l.every(fresh) ? l : undefined;
});
const cpMost = (L: number, most: boolean): Gen => (rnd, level) => {
  const l = four(rnd, L, 1), t = most ? Math.max(...l) : Math.min(...l);
  return textQ(level, `Which number is the ${most ? "greatest" : "least"}?`, cm(t), l.filter((x) => x !== t).map((x) => [cm(x), `${cm(x)} is ${most ? "less" : "greater"} than ${cm(t)}. ${why(x, t, x)}`]), `${cm(t)}. ${why([...l].filter((x) => x !== t).sort((a, b) => Math.abs(a - t) - Math.abs(b - t))[0], t, t)}`);
};

/** A number with a box for one digit: "45,□12". */
const boxed = (ds: (number | string)[]) => { const s = [...ds].reverse().map(String); return s.map((c, i) => ((s.length - i) % 3 === 0 && i ? "," : "") + c).join(""); };
type MD = { Y: (number | string)[]; X: number; rel: "<" | ">"; ok: number[]; bad: number[]; fill: (d: number) => number; q: string };
/** "45,□12 > 45,712": the other number X, a box at place p, the digits to its right the same, or lower/higher (tie). */
const mdMake = (rnd: Rnd, L: number, tie: boolean): MD => re(() => {
  const X = num(rnd, L, int(rnd, 0, 1)), p = int(rnd, 1, L - 2), rel = pick(rnd, ["<", ">"] as const), ds = dig(X);
  const Y: (number | string)[] = ds.map((d, i) => (i === p ? "□" : i < p && tie ? int(rnd, 0, 9) : d));
  const fill = (d: number) => Number([...Y].reverse().map((c) => (c === "□" ? d : c)).join(""));
  const ok = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => (rel === "<" ? fill(d) < X : fill(d) > X)), bad = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => !ok.includes(d));
  if (tie && fill(ds[p]) === X) return undefined;
  if (ok.length < 1 || bad.length < 3 || !fresh(fill(1)) || len(fill(1)) !== L) return undefined;
  return { Y, X, rel, ok, bad, fill, q: `${boxed(Y)} ${rel} ${cm(X)}` };
});
const works = (m: MD) => (m.ok.length === 1 ? `Only ${m.ok[0]} works.` : `The digits that work are ${and(m.ok.map(String))}.`);
const mdBad = (m: MD, d: number) => `With ${d}, ${cm(m.fill(d))} is not ${m.rel === "<" ? "less" : "greater"} than ${cm(m.X)}.`;
/** "Which digit can go in the box to make this true? 45,□12 > 45,712" */
const mdWhich = (L: number): Gen => (rnd, level) => {
  const m = mdMake(rnd, L, false), d = pick(rnd, m.ok), near = [...m.bad].sort((a, b) => Math.abs(a - d) - Math.abs(b - d));
  return textQ(level, `Which digit can go in the box to make this true? ${m.q}`, String(d), near.map((x) => [String(x), `${mdBad(m, x)} ${works(m)}`]), `${d}. ${cm(m.fill(d))} ${m.rel} ${cm(m.X)}. ${why(m.fill(d), m.X)}`, { shuffle: true });
};
/** "What is the greatest (least) digit that can go in the box to make this true? 3□8,450 < 358,450" */
const mdEnd = (L: number, most: boolean, tie: boolean): Gen => (rnd, level) => {
  const m = re(() => { const x = mdMake(rnd, L, tie), t = most ? Math.max(...x.ok) : Math.min(...x.ok); return (most ? t < 9 : t > 0) ? x : undefined; });
  const t = most ? Math.max(...m.ok) : Math.min(...m.ok), how = `${works(m)} So the ${most ? "greatest" : "least"} is ${t}: ${cm(m.fill(t))} ${m.rel} ${cm(m.X)}.`;
  const c = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => d !== t).map((d): Cand => [d, m.ok.includes(d) ? `${d} works too, but it is not the ${most ? "greatest" : "least"} digit that works. ${how}` : `${mdBad(m, d)} ${how}`]);
  return nqC(level, `What is the ${most ? "greatest" : "least"} digit that can go in the box to make this true? ${m.q}`, t, c.sort((a, b) => Math.abs(a[0] - t) - Math.abs(b[0] - t)), how, 1);
};
/** "How many different digits can go in the box to make this true? 6□4,105 < 634,200" */
const mdCount: Gen = (rnd, level) => {
  const m = mdMake(rnd, 6, pick(rnd, [true, false])), n = m.ok.length, how = `Try each digit from 0 to 9: ${n === 1 ? `only ${m.ok[0]} works` : `the digits that work are ${and(m.ok.map(String))}`}, so ${n} digit${n > 1 ? "s" : ""}.`;
  return nqC(level, `How many different digits can go in the box to make this true? ${m.q}`, n, [[n - 1, `One digit that works was missed. ${how}`], [n + 1, `That counts a digit that does not work. ${how}`], [10 - n, `That counts the digits that do not work. ${how}`], [n + 2, `That counts two digits that do not work. ${how}`]], how, 1);
};

const ORD = ["first", "second", "third", "fourth"];
/** "Which list is in order from least to greatest?" */
const orChain = (L: number | "mix", k: number, up: boolean): Gen => (rnd, level) => {
  const l = L === "mix" ? re(() => { const x = [num(rnd, 5, 1, (y) => dig(y)[4] === 9), num(rnd, 5, 0, (y) => dig(y)[4] === 9), num(rnd, 6, 2, (y) => dig(y)[5] === 1), num(rnd, 6, 1, (y) => dig(y)[5] === 1)]; return new Set(x).size === 4 ? x : undefined; }) : four(rnd, L, 2).slice(0, k);
  const s = [...l].sort((a, b) => (up ? a - b : b - a)), sign = up ? " < " : " > ", say = (x: number[]) => x.map(cm).join(sign);
  const sw = (i: number) => { const x = [...s]; [x[i], x[i + 1]] = [x[i + 1], x[i]]; return x; };
  const wrongs = [sw(0), sw(s.length - 2), [...s].reverse(), sw(1)].map((x): TCand => {
    const i = x.findIndex((v, j) => j < x.length - 1 && (up ? v > x[j + 1] : v < x[j + 1]));
    return [say(x), `${cm(x[i])} is not ${up ? "less" : "greater"} than ${cm(x[i + 1])}. ${why(x[i], x[i + 1])}`];
  });
  return textQ(level, `Which list is in order from ${up ? "least to greatest" : "greatest to least"}?`, say(s), wrongs, `${say(s)}. Compare the digits from the left, place by place.`);
};
/** "Put these numbers in order from greatest to least: …. Which number is third?" */
const orPos = (L: number | "mix", up: boolean): Gen => (rnd, level) => {
  const l = L === "mix" ? re(() => { const x = [num(rnd, 5, 0, (y) => dig(y)[4] >= 8), num(rnd, 6, 1, (y) => dig(y)[5] === 1), num(rnd, 5, 1, (y) => dig(y)[4] >= 8), num(rnd, 6, 0, (y) => dig(y)[5] === 1)]; return new Set(x).size === 4 ? x : undefined; }) : four(rnd, L, 1);
  const s = [...l].sort((a, b) => (up ? a - b : b - a)), i = int(rnd, 1, 2), chain = s.map(cm).join(up ? " < " : " > ");
  return textQ(level, `Put these numbers in order from ${up ? "least to greatest" : "greatest to least"}: ${l.map(cm).join("; ")}. Which number is ${ORD[i]}?`, cm(s[i]), s.filter((_, j) => j !== i).map((x) => [cm(x), `${cm(x)} is ${ORD[s.indexOf(x)]}. In order: ${chain}.`]), `${cm(s[i])}. In order: ${chain}.`);
};
/** "Which number is between 381,450 and 381,540?" */
const orBetween: Gen = (rnd, level) => {
  const lo = num(rnd, 6, 0, (x) => dig(x)[2] <= 6 && dig(x)[1] !== dig(x)[2]), hi = lo + int(rnd, 2, 3) * 100 + int(rnd, 1, 9) * 10 - (lo % 10) + int(rnd, 0, 9);
  const inside = re(() => { const x = lo + int(rnd, 1, hi - lo - 1); return x % 10 ? x : undefined; }), sw = (x: number) => { const ds = dig(x); [ds[1], ds[2]] = [ds[2], ds[1]]; return Number([...ds].reverse().join("")); };
  const out = [lo - int(rnd, 1, 90), hi + int(rnd, 1, 90), sw(inside), lo + 10000, hi - 10000].filter((x) => x < lo || x > hi);
  return textQ(level, `Which number is between ${cm(lo)} and ${cm(hi)}?`, cm(inside), out.map((x) => [cm(x), `${cm(x)} is ${x < lo ? `less than ${cm(lo)}` : `greater than ${cm(hi)}`}. ${why(x, x < lo ? lo : hi)}`]), `${cm(inside)}. ${cm(lo)} < ${cm(inside)} < ${cm(hi)}.`);
};

// ---- 1-4: round whole numbers ----
const rnd0 = (n: number, u: number) => Math.round(n / u) * u;
const rdHow = (n: number, k: number) => {
  const dd = dig(n)[k - 1], R = rnd0(n, 10 ** k), carry = dd >= 5 && (dig(n)[k] ?? 0) === 9;
  return `Look at the ${PL[k - 1]} digit: ${dd}, ${dd >= 5 ? "5 or more, so round up" : "less than 5, so round down"}${carry ? `; 9 ${PL[k]} and 1 more make 10, so regroup` : ""}: ${cm(R)}.`;
};
/** the rounding mistakes: the other way, at the place to the right or left, the 9 not regrouped */
const rdSlips = (n: number, k: number): Cand[] => {
  const u = 10 ** k, R = rnd0(n, u), how = rdHow(n, k), down = Math.floor(n / u) * u, c: Cand[] = [];
  c.push([R === down ? down + u : down, `That rounds the wrong way. ${how}`]);
  if (k >= 2) c.push([rnd0(n, u / 10), `That rounds to the nearest ${SG[k - 1]}. ${how}`]);
  if (k <= 4) c.push([rnd0(n, u * 10), `That rounds to the nearest ${SG[k + 1]}. ${how}`]);
  if (R > down && dig(n)[k] === 9) c.push([R - 10 * u, `The 9 ${PL[k]} became 0, so the next place goes up by 1. ${how}`]);
  c.push([R + (n % u), `Rounding writes zeros to the right of the ${PL[k]} place. ${how}`]);
  return c.filter(([x]) => x !== R && x > 0);
};
/** "Round 46,382 to the nearest thousand." `five`: the digit to look at is 5; `carry`: rounding up regroups 9s. */
const rdQ = (L: number, ks: number[], kind: "" | "five" | "carry" = ""): Gen => (rnd, level) => {
  const k = pick(rnd, ks), n = num(rnd, L, int(rnd, 0, 1), (x) => {
    const ds = dig(x), r = x % 10 ** k;
    if (r === 0) return false;
    if (kind === "five") return ds[k - 1] === 5;
    if (kind === "carry") return ds[k - 1] >= 5 && ds[k] === 9 && rnd0(x, 10 ** k) < 1000000;
    return ds[k - 1] !== 5 && !(ds[k - 1] >= 5 && ds[k] === 9) && rnd0(x, 10 ** k) > 0;
  });
  return nqC(level, `Round ${cm(n)} to the nearest ${SG[k]}.`, rnd0(n, 10 ** k), rdSlips(n, k), rdHow(n, k), 10 ** k);
};
/** "Which number rounds to 450,000 when rounded to the nearest ten thousand?" */
const rdWhich: Gen = (rnd, level) => {
  const k = pick(rnd, [3, 4]), u = 10 ** k, T = re(() => { const x = int(rnd, 10 ** (5 - k), 10 ** (6 - k) - 1) * u; return fresh(x) && x % (10 * u) ? x : undefined; });
  const sm = () => int(rnd, 1, u / 10 - 1) * 10 + int(rnd, 1, 9);
  const yes = T - u / 2 + int(rnd, 1, u - 2), opts = [T + u / 2 + sm(), T - u / 2 - sm(), T + u + sm(), T - u - sm()];
  return textQ(level, `Which number rounds to ${cm(T)} when rounded to the nearest ${SG[k]}?`, cm(yes), opts.map((x) => [cm(x), `${cm(x)} rounds to ${cm(rnd0(x, u))}. ${rdHow(x, k)}`]), `${cm(yes)}. ${rdHow(yes, k)}`);
};

/** A rounding table: In on top, Out below (Grade 4 numbers with commas). */
const tab = (ins: (number | "?")[], outs: number[], ask?: number): CountPic => ({ kind: "table", head: ["In", "Out"], rows: ins.map((x, i): [string, number] => [x === "?" ? "?" : cm(x), outs[i]]), ...(ask === undefined ? {} : { ask }), comma: true });
const ins3 = (rnd: Rnd, L: number, k: number, n: number) => re(() => { const l = Array.from({ length: n }, () => num(rnd, L, int(rnd, 0, 1), (x) => x % 10 ** k > 0 && dig(x)[k - 1] !== 5 && !(dig(x)[k - 1] >= 5 && dig(x)[k] === 9))); return new Set(l).size === n ? l : undefined; });
/** "The rule is: round to the nearest thousand. What number goes in place of the question mark?" */
const ioOut = (L: number, ks: number[]): Gen => (rnd, level) => {
  const k = pick(rnd, ks), l = ins3(rnd, L, k, 3), outs = l.map((x) => rnd0(x, 10 ** k)), a = int(rnd, 0, 2);
  return nqC(level, `The rule is: round to the nearest ${SG[k]}. What number goes in place of the question mark?`, outs[a], rdSlips(l[a], k), `For ${cm(l[a])}, ${rdHow(l[a], k).replace(/^Look/, "look")}`, 10 ** k, { pic: tab(l, outs, a) });
};
/** "Each Out number is the In number rounded. What is the rule?" (answers: "Nearest ten thousand", …) */
const ioRule: Gen = (rnd, level) => {
  const L = pick(rnd, [5, 6]), ks = L === 5 ? [2, 3, 4] : [3, 4, 5], k = pick(rnd, ks), all = [2, 3, 4, 5].filter((x) => x <= L - 1);
  const js = [k - 1, k + 1, k - 2, k + 2, k - 3].filter((j) => j >= 1 && j <= 5).slice(0, 3);
  const l = re(() => { const x = ins3(rnd, L, k, 3); return [...all, ...js].every((j) => j === k || x.some((v) => rnd0(v, 10 ** j) !== rnd0(v, 10 ** k))) ? x : undefined; });
  const outs = l.map((x) => rnd0(x, 10 ** k)), R = (j: number) => `Nearest ${SG[j]}`;
  const c = js.map((j): TCand => { const v = l.find((x) => rnd0(x, 10 ** j) !== rnd0(x, 10 ** k)) ?? l[0]; return [R(j), `Rounded to the nearest ${SG[j]}, ${cm(v)} becomes ${cm(rnd0(v, 10 ** j))}, but the table shows ${cm(rnd0(v, 10 ** k))}.`]; });
  return textQ(level, "Each Out number is the In number rounded. What is the rule?", R(k), c, `${R(k)}. For ${cm(l[0])}, ${rdHow(l[0], k).replace(/^Look/, "look")}`, { pic: tab(l, outs) });
};
/** "The rule is: round to the nearest ten thousand. Which number could go in place of the question mark?" */
const ioIn: Gen = (rnd, level) => {
  const k = pick(rnd, [3, 4]), u = 10 ** k, l = ins3(rnd, 6, k, 3), outs = l.map((x) => rnd0(x, u)), a = int(rnd, 0, 2), T = outs[a];
  const sm = () => int(rnd, 1, u / 10 - 1) * 10 + int(rnd, 1, 9), yes = re(() => { const x = T - u / 2 + int(rnd, 1, u - 2); return x !== l[a] ? x : undefined; });
  const opts = [T + u / 2 + sm(), T - u / 2 - sm(), T + u + sm(), T - u - sm()];
  return textQ(level, `The rule is: round to the nearest ${SG[k]}. Which number could go in place of the question mark?`, cm(yes), opts.map((x) => [cm(x), `${cm(x)} rounds to ${cm(rnd0(x, u))}, not ${cm(T)}. ${rdHow(x, k)}`]), `${cm(yes)}. ${rdHow(yes, k)}`, { pic: tab(l.map((x, i) => (i === a ? "?" : x)), outs) });
};
/** "The rule is: round to the nearest thousand. One Out number is wrong. Which In number has the wrong Out?" */
const ioWrong: Gen = (rnd, level) => {
  const k = pick(rnd, [3, 4]), u = 10 ** k, l = ins3(rnd, 6, k, 4), outs = l.map((x) => rnd0(x, u)), a = int(rnd, 0, 3), slip = rdSlips(l[a], k)[0][0];
  const shown = outs.map((o, i) => (i === a ? slip : o));
  return textQ(level, `The rule is: round to the nearest ${SG[k]}. One Out number is wrong. Which In number has the wrong Out?`, cm(l[a]), l.filter((_, i) => i !== a).map((x) => [cm(x), `${cm(x)} does round to ${cm(rnd0(x, u))}: that Out is right.`]), `${cm(l[a])}. ${rdHow(l[a], k)} The table shows ${cm(slip)}.`, { pic: tab(l, shown) });
};

// ---- 1-5: problem solving ----
type Set4 = { head: [string, string]; one: string; many: string; has: string; what: string; most: string; fewest: string };
const SETS: Set4[] = [
  { head: ["Town", "People"], one: "town", many: "towns", has: "has", what: "people", most: "the most people", fewest: "the fewest people" },
  { head: ["Park", "Visits"], one: "park", many: "parks", has: "had", what: "visits", most: "the most visits", fewest: "the fewest visits" },
  { head: ["Farm", "Apples"], one: "farm", many: "farms", has: "picked", what: "apples", most: "the most apples", fewest: "the fewest apples" },
];
const NAMES4 = ["Oak", "Elm", "Pine", "Bay", "Hill", "Lake", "Rock", "Glen"];
/** a table of 4 names and close numbers, some of 5 and some of 6 digits */
const data = (rnd: Rnd) => {
  const S = pick(rnd, SETS), names = shuffled(rnd, NAMES4).slice(0, 4), mix = rnd() < 0.5;
  const vals = re(() => { const l = mix ? [num(rnd, 5, 1, (y) => dig(y)[4] >= 8), num(rnd, 6, 1, (y) => dig(y)[5] === 1), ...four(rnd, 6, 1).slice(0, 2).map((x) => 100000 + (x % 100000))] : four(rnd, 6, 1); return new Set(l).size === 4 && l.every(fresh) ? shuffled(rnd, l) : undefined; });
  const pic: CountPic = { kind: "table", head: S.head, rows: names.map((n, i): [string, number] => [n, vals[i]]), comma: true };
  return { S, names, vals, pic, of: (n: string) => vals[names.indexOf(n)] };
};
/** "Which town has the most people?" */
const ctMost = (most: boolean): Gen => (rnd, level) => {
  const d = data(rnd), t = most ? Math.max(...d.vals) : Math.min(...d.vals), name = d.names[d.vals.indexOf(t)];
  return textQ(level, `Which ${d.S.one} ${d.S.has} ${most ? d.S.most : d.S.fewest}?`, name, d.names.filter((n) => n !== name).map((n) => [n, `${n} ${d.S.has} ${cm(d.of(n))}. ${why(d.of(n), t, d.of(n))}`]), `${name}, with ${cm(t)}. ${why([...d.vals].filter((v) => v !== t).sort((a, b) => Math.abs(a - t) - Math.abs(b - t))[0], t, t)}`, { pic: d.pic });
};
/** "How many towns have more than 250,000 people?" */
const ctMore: Gen = (rnd, level) => {
  const d = re(() => { const x = data(rnd), s = [...x.vals].sort((a, b) => a - b), i = int(rnd, 1, 3), lo = Math.floor(s[i - 1] / 1000) + 1, hi = Math.ceil(s[i] / 1000) - 1; return lo <= hi ? { ...x, T: int(rnd, lo, hi) * 1000 } : undefined; });
  const n = d.vals.filter((v) => v > d.T).length, list = d.names.filter((x) => d.of(x) > d.T), how = `Compare each number with ${cm(d.T)}: ${and(list.map((x) => `${x} (${cm(d.of(x))})`))} ${n === 1 ? "is" : "are"} more.`;
  return nqC(level, `How many ${d.S.many} ${d.S.has === "has" ? "have" : d.S.has} more than ${cm(d.T)} ${d.S.what}?`, n, [[n - 1, `One ${d.S.one} with more was missed. ${how}`], [n + 1, `That counts a ${d.S.one} with fewer. ${how}`], [4 - n, `That counts the ${d.S.many} with fewer. ${how}`], [4, `Not every ${d.S.one} has more. ${how}`], [0, `Some ${d.S.many} do have more. ${how}`]], how, 1, { pic: d.pic });
};
/** "Which town has more people than Oak but fewer than Pine?" */
const ctBetween: Gen = (rnd, level) => {
  const d = data(rnd), s = [...d.vals].sort((a, b) => a - b), N = (v: number) => d.names[d.vals.indexOf(v)], lo = pick(rnd, [0, 1]), A = N(s[lo]), B = N(s[lo + 2]), ans = N(s[lo + 1]);
  const how = `In order: ${s.map((v) => `${N(v)} ${cm(v)}`).join(", ")}. Only ${ans} is between ${A} and ${B}.`;
  return textQ(level, `Which ${d.S.one} ${d.S.has} more ${d.S.what} than ${A} but fewer than ${B}?`, ans, d.names.filter((n) => n !== ans).map((n) => [n, `${n} ${d.S.has} ${cm(d.of(n))}: ${n === A || n === B ? `that is ${n} itself` : `not between ${cm(d.of(A))} and ${cm(d.of(B))}`}. ${how}`]), `${ans}. ${how}`, { pic: d.pic });
};
/** "Which list shows the towns from the most people to the fewest?" */
const ctOrder: Gen = (rnd, level) => {
  const d = data(rnd), s = [...d.names].sort((a, b) => d.of(b) - d.of(a)), say = (l: string[]) => l.join(", "), sw = (i: number) => { const x = [...s]; [x[i], x[i + 1]] = [x[i + 1], x[i]]; return x; };
  return textQ(level, `Which list shows the ${d.S.many} from ${d.S.most} to ${d.S.fewest}?`, say(s), [sw(0), sw(2), [...s].reverse(), sw(1)].map((x): TCand => {
    const i = x.findIndex((v, j) => j < 3 && d.of(v) < d.of(x[j + 1]));
    return [say(x), `${x[i]} (${cm(d.of(x[i]))}) is not more than ${x[i + 1]} (${cm(d.of(x[i + 1]))}). ${why(d.of(x[i]), d.of(x[i + 1]))}`];
  }), `${say(s)}. Compare the digits from the left, place by place.`, { pic: d.pic });
};
/** "Mia says Oak has more people than Elm because 9 is greater than 1. Is Mia right?" */
const ctArg: Gen = (rnd, level) => {
  const nm = who(rnd), S = pick(rnd, SETS), [P, Q] = shuffled(rnd, NAMES4).slice(0, 2), digits = pick(rnd, [true, false]);
  let a: number, b: number, said: string, right: string, slip: string;
  if (digits) { a = num(rnd, 5, 1, (y) => dig(y)[4] >= 7); b = num(rnd, 6, 1, (y) => dig(y)[5] === 1); said = `${dig(a)[4]} is greater than 1`; right = `No: ${cm(b)} has more digits, so it is greater`; slip = `Yes: the first digit decides, and ${dig(a)[4]} > 1`; }
  else {
    const p = int(rnd, 3, 4), B = num(rnd, 6, 0, (y) => dig(y)[0] <= 8), ds = dig(B);
    ds[p] = int(rnd, 0, ds[p] - 1); for (let i = 1; i < p; i++) ds[i] = int(rnd, 0, 9); ds[0] = int(rnd, dig(B)[0] + 1, 9);
    a = Number([...ds].reverse().join("")); b = B;
    said = `its ones digit, ${dig(a)[0]}, is greater than ${dig(b)[0]}`; right = `No: the ${PL[p]} digits decide`; slip = `Yes: the ones digits decide, ${dig(a)[0]} > ${dig(b)[0]}`;
  }
  const pic: CountPic = { kind: "table", head: S.head, rows: [[P, a], [Q, b]], comma: true }, w = why(a, b);
  return textQ(level, `${nm} says ${P} ${S.has} more ${S.what} than ${Q} because ${said}. Is ${nm} right?`, right, [[slip, `${digits ? "The first digits decide only when the numbers have the same number of digits." : "The ones digits decide only when all the other digits are the same."} ${w}`], [`Yes: ${cm(a)} has more digits`, `Count the digits again: ${cm(a)} has ${len(a)} and ${cm(b)} has ${len(b)}. ${w}`], ["No: the two numbers are the same", `The numbers are different. ${w}`]], `${right}. ${w}`, { pic });
};

/** "What is the greatest (least) whole number that rounds to 45,000 when rounded to the nearest thousand?" */
const rzEnd = (L: number, k: number, most: boolean): Gen => (rnd, level) => {
  const u = 10 ** k, T = re(() => { const x = int(rnd, 10 ** (L - k - 1) + 1, 10 ** (L - k) - 1) * u; return fresh(x) && x % (10 * u) ? x : undefined; }), n = most ? T + u / 2 - 1 : T - u / 2;
  const how = `Numbers from ${cm(T - u / 2)} to ${cm(T + u / 2 - 1)} round to ${cm(T)}: the ${PL[k - 1]} digit decides. ${cm(T + u / 2)} rounds up and ${cm(T - u / 2 - 1)} rounds down to another number.`;
  const c: Cand[] = most ? [[T + u / 2, `${cm(T + u / 2)} rounds up to ${cm(T + u)}. ${how}`], [T + u - 1, `${cm(T + u - 1)} rounds to ${cm(T + u)}. ${how}`], [T, `${cm(T)} rounds to itself, but a greater number does too. ${how}`], [T - u / 2, `That is the least, not the greatest. ${how}`]]
    : [[T - u / 2 - 1, `${cm(T - u / 2 - 1)} rounds down to ${cm(T - u)}. ${how}`], [T - u, `${cm(T - u)} rounds to itself, not to ${cm(T)}. ${how}`], [T, `${cm(T)} rounds to itself, but smaller numbers do too. ${how}`], [T + u / 2 - 1, `That is the greatest, not the least. ${how}`]];
  return nqC(level, `What is the ${most ? "greatest" : "least"} whole number that rounds to ${cm(T)} when rounded to the nearest ${SG[k]}?`, n, c, how, 1);
};
/** "Which number rounds to 350,000 to the nearest ten thousand and to 300,000 to the nearest hundred thousand?" */
const rzBoth: Gen = (rnd, level) => {
  const k = pick(rnd, [3, 4]), u = 10 ** k, A = re(() => { const x = (int(rnd, 1, 9) * 10 + 5) * u; return x < 1000000 && fresh(x) && len(x) >= 5 ? x : undefined; }), low = rnd() < 0.5;
  const B = low ? A - 5 * u : A + 5 * u, r = (x: number) => [rnd0(x, u), rnd0(x, 10 * u)], good = (x: number) => r(x)[0] === A && r(x)[1] === B, sm = () => int(rnd, 1, u / 2 - 1);
  const yes = low ? A - u / 2 + sm() : A + sm(), opts = [low ? A + sm() : A - u / 2 + sm(), low ? A - u / 2 - sm() : A + u / 2 + sm(), low ? A - u - sm() : A + u + sm()].filter((x) => !good(x));
  return textQ(level, `Which number rounds to ${cm(A)} when rounded to the nearest ${SG[k]} and to ${cm(B)} when rounded to the nearest ${SG[k + 1]}?`, cm(yes),
    opts.map((x) => [cm(x), `${cm(x)} rounds to ${cm(r(x)[0])} and to ${cm(r(x)[1])}.`]), `${cm(yes)}. It rounds to ${cm(A)} to the nearest ${SG[k]} and to ${cm(B)} to the nearest ${SG[k + 1]}.`);
};
/** "Ana rounds 348,700 to the nearest hundred thousand. First Ana rounds it to 350,000, then rounds 350,000 to 400,000. What is the right answer?" */
const rzTwice: Gen = (rnd, level) => {
  const nm = who(rnd), k = pick(rnd, [3, 4, 5]), L = k === 5 ? 6 : pick(rnd, [5, 6]), n = num(rnd, L, int(rnd, 0, 1), (x) => dig(x)[k - 1] === 4 && dig(x)[k - 2] >= 5 && dig(x)[k] <= 8);
  const r1 = rnd0(n, 10 ** (k - 1)), r2 = rnd0(r1, 10 ** k), R = rnd0(n, 10 ** k), how = `Round once, from the number itself: ${rdHow(n, k)}`;
  return nqC(level, `${nm} rounds ${cm(n)} to the nearest ${SG[k]}. First ${nm} rounds it to ${cm(r1)}, then rounds ${cm(r1)} to ${cm(r2)}. What is the right answer?`, R,
    [[r2, `Rounding twice moved the number up. ${how}`], [r1, `That is rounded to the nearest ${SG[k - 1]}. ${how}`], [R - 10 ** k, `That is too far down. ${how}`]].filter(([x]) => (x as number) > 0) as Cand[], how, 10 ** k);
};
/** "52□,416 rounds to 530,000 to the nearest ten thousand. What is the least digit that can go in the box?" */
const rzBox: Gen = (rnd, level) => {
  const k = pick(rnd, [3, 4]), u = 10 ** k, at = pick(rnd, [k - 1, k]);
  const m = re(() => {
    const ds: (number | string)[] = dig(num(rnd, 6, 0)); ds[at] = "□";
    const fill = (d: number) => Number([...ds].reverse().map((c) => (c === "□" ? d : c)).join("")), T = rnd0(fill(int(rnd, 0, 9)), u), ok = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => rnd0(fill(d), u) === T);
    return ok.length >= 1 && ok.length <= 5 && fresh(fill(1)) ? { ds, fill, T, ok } : undefined;
  });
  const one = m.ok.length === 1, most = m.ok[0] === 0, t = one ? m.ok[0] : most ? Math.max(...m.ok) : Math.min(...m.ok);
  const how = `Try the digits: ${and(m.ok.map(String))} ${m.ok.length > 1 ? "make" : "makes"} a number that rounds to ${cm(m.T)}${one ? "" : `, so the ${most ? "greatest" : "least"} is ${t}`}.`;
  const c = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => d !== t).map((d): Cand => [d, m.ok.includes(d) ? `${d} works too, but it is not the ${most ? "greatest" : "least"}. ${how}` : `With ${d}, ${cm(m.fill(d))} rounds to ${cm(rnd0(m.fill(d), u))}. ${how}`]);
  return nqC(level, `${boxed(m.ds)} rounds to ${cm(m.T)} when rounded to the nearest ${SG[k]}. What is the ${one ? "digit" : most ? "greatest digit" : "least digit"} that can go in the box?`, t, c.sort((a, b) => Math.abs(a[0] - t) - Math.abs(b[0] - t)), how, 1);
};

const T1 = {
  ef: Q6(efStd(5, 1), efBlank(5), efExp(6, 2), efStd(6, 2), efOrder, efMul),
  dw: Q6(dwFull(5, 0), dwBlank(5, "r"), dwFull(6, 1), dwBlank(6, "th"), dwFull(6, 2), dwFull(6, 3)),
  wd: Q6(wdNum(5, 0), wdNum(5, 1), wdNum(6, 1), wdFix(5), wdNum(6, 3), wdWords(6, 2)),
  sp: Q6(spWord(5, ["forty", "ninety", "fifty", "eighty", "thirty"]), spWord(5, ["fifteen", "eighteen", "nineteen", "thirteen", "twelve"]), spWhole(5), spWord(6, ["hundred", "thousand"]), spWhole(6), spWrong),
  wp: Q6(wpBoxes(false), wpValue, wpPack, wpRiddle, wpMore, wpDigits),
  rp: Q6(rpTimes(10), rpDigit([1]), rpOf, rpDigit([2]), rpDiv, rpUnits),
  vd: Q6((rnd, level) => valueQ(rnd, level, 5, () => ""), hasAt(true), (rnd, level) => valueQ(rnd, level, 6, () => ""), vdChange, vdSum, wpBoxes(true)),
  cv: Q6(cvHow([2]), cvMake, cvTo(false), cvHow([0, 1]), cvTo(true), cvMix),
  nm: Q6(nmPlace(5), nmDigit(5), nmPlace(6), hasAt(false), nmMove(false), nmMove(true)),
  rv: Q6(nmDigit(6), (rnd, level) => valueQ(rnd, level, 5, () => ""), efStd(6, 2), wdNum(6, 1), cvTo(true), rpDigit([3])),
  cp: Q6(cpTrue(5, [2, 3]), cpMost(5, true), cpLen, cpMost(6, false), cpTrue(6, [1, 2], true), cpExp),
  md: Q6(mdWhich(5), mdWhich(5), mdEnd(6, true, false), mdEnd(6, false, false), mdEnd(6, false, true), mdCount),
  or: Q6(orChain(5, 3, true), orPos(5, true), orChain(6, 3, false), orBetween, orPos("mix", false), orChain("mix", 4, true)),
  rd: Q6(rdQ(5, [3]), rdQ(5, [4]), rdQ(6, [5]), rdQ(6, [2, 3], "five"), rdQ(6, [3, 4], "carry"), rdWhich),
  io: Q6(ioOut(5, [3]), ioOut(5, [4]), ioRule, ioIn, ioOut(6, [5, 2]), ioWrong),
  ct: Q6(ctMost(true), ctMost(false), ctMore, ctBetween, ctOrder, ctArg),
  rz: Q6(rzEnd(5, 3, true), rzEnd(5, 3, false), rzEnd(6, 4, false), rzBoth, rzTwice, rzBox),
};
const PLACES = "The places, from the right: ones, tens, hundreds, then thousands, ten thousands, hundred thousands. A comma comes after the thousands.";
const T1I = {
  ef: I("Standard form and expanded form", `${PLACES} The standard form is the number written with digits: 605,040. The expanded form writes the value of each digit, the biggest first, joined by +; a 0 has no part. A part can also be a digit times its place: 7 × 10,000 is 70,000. To go back to the standard form, put each digit in its place and write 0 in each empty place, even when the parts come in another order. To find a missing part, find the place that has no part yet and write the value of its digit.`, "605,040 = 600,000 + 5,000 + 40. 70,208 is 7 ten thousands, 2 hundreds and 8 ones: 7 × 10,000 is 70,000, and the thousands and tens are empty."),
  dw: I("Write numbers in words", "Read a number in two parts. The digits before the comma tell how many thousands: read them like a number up to 999, say thousand, and write a comma. Then read the last three digits. A 0 gets no word. Numbers from 21 to 99 that are not tens get a hyphen: forty-five. Do not write and. Watch the teens and the tens: 15 is fifteen, 50 is fifty; and do not swap the tens and the ones.", "412,000 is four hundred twelve thousand. 803,415 is eight hundred three thousand, four hundred fifteen. 300,090 is three hundred thousand, ninety."),
  wd: I("Words and digits", "To write a number name in digits, first write the part before the word thousand: that many thousands, before the comma. Then write the rest. After the comma there are always exactly 3 digits: write 0 for an empty place. To check, read your digits back in words. To write digits in words, read the thousands, say thousand and a comma, then read the last three digits; a 0 gets no word.", "Two hundred thirty-eight thousand, six hundred fifty-one is 238,651. Seven hundred two thousand, sixty is 702,060: after the comma come 0, 6 and 0."),
  sp: I("Spell number names", "Some number words are tricky. Forty has no u, even though four does. Ninety and nineteen keep the e of nine. Fifteen and fifty start with fif; thirteen and thirty with thir. Eighteen and eighty have only one t. Twelve ends in ve. Hundred ends in dred, thousand ends in sand. A number from 21 to 99 that is not a ten has a hyphen. Spell every word of a number name.", "55,600 is fifty-five thousand, six hundred. 70,208 is seventy thousand, two hundred eight."),
  wp: I("Place value stories", "A box of 10,000 counts as 10,000 things: multiply each kind of box by its size and add. To pack things in boxes of 1,000, count the thousands in the number. Adding 10,000 changes only the ten thousands digit (if it is not 9). To make the greatest number from some digits, put the greatest digit in the biggest place, then the next. For the least, start with the least digit that is not 0, then 0, then the others from least to greatest.", "401,000 cards fill 401 boxes of 1,000. 10,000 more than 563,200 is 573,200. With 1, 0, 5, 8 and 3: the greatest is 85,310, the least 10,358."),
  rp: I("How places are related", "Each place is worth 10 times as much as the place to its right. So the same digit is worth 10 times as much one place to the left, 100 times two places to the left and 1,000 times three places to the left. 10 times as much as a number moves each digit one place to the left; to go back, move each digit to the right. Ten of a place make one of the next place: 10 thousands make a ten thousand. To find how many of a place make another, multiply.", "In 55,600 the first 5 is worth 50,000 and the second 5,000: 10 times as much. 10 times as much as 31,500 is 315,000. 1,000 ones make a thousand."),
  vd: I("The value of a digit", `${PLACES} The value of a digit is the digit times its place: in 748,215 the 4 is in the ten thousands place, so it is worth 4 ten thousands, 40,000. The same digit in two places has two values. When only one digit of a number changes, the change is the difference of the two digits, in that place. Boxes of 100,000, 1,000 and 10: multiply each kind and add.`, "748,215 becomes 768,215: the ten thousands digit grew from 4 to 6, so the number grew by 20,000. The two 5s of 55,600 are worth 50,000 and 5,000."),
  cv: I("Convert between places", "To count how many of a place are in a number, read all the digits from that place to the left: 412,000 is 412 thousands. One place to the right, the count is 10 times bigger: 412,000 is also 4,120 hundreds. One place to the left, it is 10 times smaller. To find a number from a count, multiply by the place. To join two counts, find each value and add.", "412,000 is 412 thousands, 4,120 hundreds or 41,200 tens. 7 hundred thousands and 15 thousands make 700,000 and 15,000: 715,000."),
  nm: I("Place value names", `${PLACES} To name the place of a digit, count the places from the right. To find the digit in a place, count to that place. One place to the left of a place is worth 10 times as much: one place to the left of the hundreds is the thousands. Each step further left is 10 times more again.`, "In 803,415: 8 is in the hundred thousands place, 0 in the ten thousands, 3 in the thousands, 4 in the hundreds, 1 in the tens and 5 in the ones."),
  rv: I("Place value review", `${PLACES} A digit is worth the digit times its place; one place further left is worth 10 times as much. Expanded form adds the values of the digits; in standard form write 0 in each empty place. In words, read the thousands, then the last three digits; in digits, write 3 digits after the comma. To count the thousands or hundreds in a number, read all the digits from that place to the left.`, "In 238,651 the 3 is in the ten thousands place: 30,000. 702,060 = 700,000 + 2,000 + 60, seven hundred two thousand, sixty. 412,000 is 412 thousands."),
  cp: I("Compare numbers", "A number with more digits is greater: 100,002 > 98,765. With the same number of digits, compare from the left, place by place: the first place with different digits decides. The sign < or > opens toward the greater number: 3 < 5 and 5 > 3. Numbers with the same digits in another order are not equal. Write a number in expanded form in standard form before you compare.", "563,200 > 538,900: the first different digits are in the ten thousands place, 6 and 3. 400,000 + 1,000 = 401,000, and 401,000 < 412,000."),
  md: I("Missing digits", "To find the digits that make a comparison true, try each digit from 0 to 9 in the box and compare the two numbers from the left. Find the first place with different digits. If the box digit is equal to the other number's digit, the places to its right decide. The greatest or least digit that works is the answer to such a question; count all the digits that work for how many.", "4□2,000 < 412,000: with 0, 402,000 < 412,000 is true. With 1 the numbers are equal, and with 2 to 9 the box number is greater. Only 0 works."),
  or: I("Order numbers", "To order numbers, compare them two at a time. More digits means greater. With the same number of digits, the first different digit from the left decides. From least to greatest, each number is less than the next: write < between them. From greatest to least, write >. A number between two others is greater than the first and less than the second.", "31,500 < 55,600 < 238,651 < 412,000, from least to greatest. From greatest to least: 412,000 > 238,651 > 55,600 > 31,500."),
  rd: I("Round whole numbers", "To round to a place, look at the digit just to its right. If it is 5 or more, round up: the digit in the place grows by 1. If it is less than 5, round down: the digit stays. Then write zeros in all the places to the right. If the digit in the place is 9 and you round up, regroup: 10 of the place make 1 of the next place. A number rounds to the multiple that is nearest to it.", "748,215 rounds to 748,000 to the nearest thousand, to 750,000 to the nearest ten thousand and to 700,000 to the nearest hundred thousand. 39,600 rounds to 40,000 to the nearest thousand."),
  rd2: I("Rounding tables", "In a rounding table, each Out number is its In number rounded by the rule. To find a missing Out, round the In. To find the rule, round the In numbers to each place and see which place gives every Out. A missing In can be any number that rounds to the Out. To find a wrong Out, round each In and compare.", "Rule: round to the nearest ten thousand. In 748,215, Out 750,000. Every number from 745,000 to 754,999 has Out 750,000."),
  ct: I("Compare numbers in a table", "Read a table across: each name has its number under it. To find the most or the fewest, compare all the numbers. To count how many are more than a number, compare each one with it. To put them in order, compare two at a time. To check an argument, compare the numbers the right way: more digits is greater; with as many digits, the first different digit from the left decides, not the first digit alone or the last digits.", "Ada says 98,000 > 102,000 because 9 > 1. She is wrong: 102,000 has 6 digits, so it is greater. Ben says 538,900 > 563,200 because 9 hundreds are more than 2 hundreds. He is wrong: the ten thousands decide, and 3 < 6."),
  rz: I("Rounding puzzles", "The numbers that round to a number lie on both sides of it, up to half a step. The least is half a step below; the greatest is one less than half a step above. A number may have to round to two numbers at two places: check each. Round only once, from the number itself: rounding a rounded number can give a wrong answer. For a missing digit, try each digit and round.", "To the nearest thousand, the numbers from 562,500 to 563,499 round to 563,000. To the nearest hundred thousand, 748,215 rounds to 700,000; rounding first to 750,000 would give 800,000, which is wrong."),
};

export const CHAPTERS: GkChapter[] = [
  C("1.1.1", T1I.ef, T1.ef), C("1.1.2", T1I.dw, T1.dw), C("1.1.3", T1I.wd, T1.wd), C("1.1.4", T1I.sp, T1.sp), C("1.1.5", T1I.wp, T1.wp),
  C("1.2.1", T1I.rp, T1.rp), C("1.2.2", T1I.vd, T1.vd), C("1.2.3", T1I.cv, T1.cv), C("1.2.4", T1I.nm, T1.nm), C("1.2.5", T1I.rv, T1.rv),
  C("1.3.1", T1I.cp, T1.cp), C("1.3.2", T1I.md, T1.md), C("1.3.3", T1I.or, T1.or),
  C("1.4.1", T1I.rd, T1.rd), C("1.4.2", T1I.rd2, T1.io),
  C("1.5.1", T1I.ct, T1.ct), C("1.5.2", T1I.rz, T1.rz),
];
