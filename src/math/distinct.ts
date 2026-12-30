// Math mode, one rule for every question of every grade (owner, 30 Dec 2026): the 4 answers always show 4 different
// numbers. Two answers clash when they have the same value (1/2 and 2/4, 43 × 10⁹ and 4.3 × 10¹⁰, 8 + 2 and 9 + 1) or
// differ only by the small line over repeating digits (0.378 with and without it). The question makers use this file to
// choose their wrong answers, `six` makes a question again whose answers clash, and test/math-distinct.test.ts checks
// every chapter.

const LINE = "\u0305", SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const LEN = { mm: 1, cm: 10, m: 1000, km: 1e6 }, IN = { "in.": 1, ft: 12, yd: 36, mi: 63360 };
/** Units that can be changed into each other: [what they measure, how many of the smallest one]. */
const UNIT: Record<string, [string, number]> = {
  ...Object.fromEntries(Object.entries(LEN).flatMap(([u, k], i) => [[u, ["m", k]], [["millimeters", "centimeters", "meters", "kilometers"][i], ["m", k]]])),
  ...Object.fromEntries(Object.entries(IN).flatMap(([u, k], i) => [[u, ["in", k]], [["inches", "feet", "yards", "miles"][i], ["in", k]]])),
  g: ["g", 1], grams: ["g", 1], kg: ["g", 1000], kilograms: ["g", 1000], mL: ["l", 1], milliliters: ["l", 1], L: ["l", 1000], liters: ["l", 1000],
};
const plain = (s: string) => s.replace(/[\u00a0\u2009\u202f]/g, " ").replace(/\u2060/g, "").replace(/−/g, "-").replace(/(\d),(?=\d{3})/g, "$1").replace(/\s+/g, " ").trim();
const TOKEN = new RegExp(`(\\d+) (\\d+)/(\\d+)(?![\\d./${SUP}⁻])|(\\d+)/(\\d+)(?![\\d./${SUP}⁻])|(\\d+)\\.(\\d*?)((?:\\d${LINE})+)|\\d+(?:\\.\\d+)?|\\.\\d+|[⁻${SUP}]+|.`, "gu");

/** The value of a number, a calculation or an expression, its letters standing for numbers that depend on `at`; null when
 * the text is something else. */
function value(text: string, at: number): number | null {
  if (/[A-Z]|[a-z]{2}|\b[fgh]\(/.test(text)) return null;
  const t: (number | string)[] = [];
  for (const m of text.replace(/\$/g, "").matchAll(TOKEN)) {
    const s = m[0];
    if (s === " ") continue;
    if (m[1]) t.push(+m[1] + +m[2] / +m[3]);
    else if (m[4]) t.push(+m[4] / +m[5]);
    else if (m[6]) { const r = m[8].replaceAll(LINE, ""); t.push(+m[6] + (+`0.${m[7] || 0}`) + +r / (10 ** r.length - 1) / 10 ** m[7].length); }
    else if (/^[\d.]/.test(s) && s !== ".") t.push(+s);
    else if (/^[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]/.test(s)) t.push("^", +[...s].map((c) => (c === "⁻" ? "-" : SUP.indexOf(c))).join(""));
    else t.push(s === "·" || s === "*" ? "×" : s === "/" ? "÷" : s);
  }
  let p = 0;
  const fail = (): never => { throw new RangeError("not a calculation"); };
  const sum = (): number => { let v = product(); while (t[p] === "+" || t[p] === "-") v = t[p++] === "+" ? v + product() : v - product(); return v; };
  const product = (): number => {
    let v = signed();
    for (;;) {
      if (t[p] === "×") { p++; v *= signed(); } else if (t[p] === "÷") { p++; v /= signed(); }
      else if (typeof t[p] === "number" || (typeof t[p] === "string" && /^[a-zπ√∛(]$/.test(t[p] as string))) v *= power();
      else return v;
    }
  };
  const signed = (): number => (t[p] === "-" ? (p++, -signed()) : power());
  const power = (): number => { let v = one(); for (;;) { if (t[p] === "^") { p++; v **= t[p] === "-" ? (p++, -one()) : one(); } else if (t[p] === "%") { p++; v /= 100; } else if (t[p] === "°") p++; else return v; } };
  const one = (): number => {
    const x = t[p++];
    if (typeof x === "number") return x;
    if (x === undefined) return fail();
    if (x === "(") { const v = sum(); return t[p++] === ")" ? v : fail(); }
    if (x === "√") return Math.sqrt(one());
    if (x === "∛") return Math.cbrt(one());
    if (x === "π") return Math.PI;
    return /^[a-z]$/.test(x) ? 1.31 + 0.17 * (x.charCodeAt(0) - 97) + 3 * at * Math.sin(x.charCodeAt(0) * 12.9898) : fail();
  };
  try { const v = sum(); return p === t.length && Number.isFinite(v) ? v : null; } catch { return null; }
}
const num = (x: number) => (Math.abs(x) < 1e-300 ? "0" : x.toPrecision(11));
const AT = [0, 0.37, 0.81, 1.9], TURN: Record<string, string> = { "<": ">", ">": "<", "≤": "≥", "≥": "≤" };

const known = new Map<string, string | null>();
/** What an answer is worth, as a text to compare: equal for answers of equal value; null when it has no value (words). */
export function worth(answer: string): string | null {
  let w = known.get(answer);
  if (w === undefined) { if (known.size > 20000) known.clear(); known.set(answer, w = work(answer)); }
  return w;
}
function work(answer: string): string | null {
  const s = plain(answer), cents = /^(\d+)¢$/.exec(s);
  if (cents) return `#${num(+cents[1] / 100)}`;
  const u = /^(.*?[\dπ)]) ((square|sq|cubic|cu) )?([a-zA-Z.]+)([²³]?)( .*)?$/.exec(s), v = u && value(u[1], 0);
  if (u && !u[6] && UNIT[u[4]] && v !== null) { const k = u[3]?.startsWith("c") || u[5] === "³" ? 3 : u[3] || u[5] ? 2 : 1; return `${UNIT[u[4]][0]}${k}:${num(v * UNIT[u[4]][1] ** k)}`; }
  const whole = AT.slice(0, 2).map((a) => value(s, a));
  if (whole[0] !== null && whole[1] !== null) return whole[0] === whole[1] ? `#${num(whole[0])}` : `x${whole.map((v) => num(v!)).join()}`;
  const [l, op, r, more] = s.split(/ ?([=<>≤≥≠]) ?/);
  if (op && more === undefined) {
    if (!/[a-z]/.test(s)) return null; // two numbers compared: "28 < 82" and "82 > 28" are about the sign, not a number
    // an equation or inequality: equal when both sides are multiplied by the same number or a term changes sides
    const d = AT.map((a) => { const x = value(l, a), y = value(r, a); return x === null || y === null ? null : x - y; });
    if (d.some((v) => v === null) || Math.abs(d[0]!) < 1e-9) return null;
    return `${d[0]! < 0 ? TURN[op] ?? op : op}${d.map((v) => num(v! / d[0]!)).join()}`;
  }
  const list = s.split(/ and |, /), parts = list.map((x) => (/^-?[\d./ $%]+$/.test(x) ? value(x, 0) : null)); // a pair of numbers, not a list of sums
  if (parts.length > 1 && parts.every((v) => v !== null)) return parts.map((v) => num(v!)).join(";");
  return u && u[4] !== "and" && v !== null ? `${num(v)}${s.slice(u[1].length)}` : null;
}

/** Whether two answers clash: the same value, or the same digits but for the small line. */
export const clash = (a: string, b: string): boolean => {
  if (plain(a).replaceAll(LINE, "") === plain(b).replaceAll(LINE, "")) return true;
  const x = worth(a);
  return x !== null && x === worth(b);
};
const relation = (s: string) => /[=<>≤≥≠]/.test(s);
/** Whether two wrong answers clash; two wrong equations may have the same solution (they show different steps). */
const wrongs = (a: string, b: string) => !(relation(a) && relation(b)) ? clash(a, b) : plain(a).replaceAll(LINE, "") === plain(b).replaceAll(LINE, "");
/** Whether no two of these answers clash; the right one comes first. */
export const distinct = ([right, ...wrong]: string[]): boolean => wrong.every((a, i) => !clash(a, right) && wrong.slice(i + 1).every((b) => !wrongs(a, b)));
/** The number a calculation makes. */
export const makes = (text: string): number => value(plain(text), 0)!;
/** Wrong ways to make a number: the given ways with one number changed, each making another number (at most `hi`, with no number above `top`). */
export function offWays(rnd: () => number, ways: string[], say: (way: string, makes: number) => string, hi = Infinity, top = Infinity): [string, string][] {
  const near = (v: number) => Math.round(v * 1e9), seen = new Set([near(makes(ways[0]))]), out: [string, string][] = [];
  for (let k = 0; k < 120 && out.length < 12; k++) {
    const way = ways[k % ways.length], at = [...way.matchAll(/(?<![\d/,.])\d[\d,]*(?![\d,]*\.\d)/g)], m = at[Math.floor(rnd() * at.length)], more = 1 + (Math.floor(k / 12) % 3);
    const x = Number(m[0].replaceAll(",", "")), step = x >= 100 && x % 100 === 0 ? 100 * more : x >= 10 && x % 10 === 0 ? 10 * more : x >= 10 && k % 2 ? 10 : more, y = x + (rnd() < 0.5 ? step : -step);
    if (y < 1 || y > top || (y === 1 && /^ ?[a-z(]/.test(way.slice(m.index + m[0].length)))) continue;
    const w = way.slice(0, m.index) + (m[0].includes(",") || y > 999 ? y.toLocaleString("en-US") : y) + way.slice(m.index + m[0].length), v = makes(w);
    if (v <= 0 || v > hi || seen.has(near(v))) continue;
    seen.add(near(v)); out.push([w, say(w, v)]);
  }
  return out;
}
/** The wrong answers that do not clash with the right one or with one before them; all of them as they came if fewer than 3
 * stay (`six` then makes the question again). */
export function differing<T>(answer: string, wrong: T[], text: (w: T) => string): T[] {
  const out: T[] = [];
  for (const w of wrong) if (!clash(text(w), answer) && out.every((o) => !wrongs(text(o), text(w)))) out.push(w);
  return out.length < 3 ? wrong : out;
}
