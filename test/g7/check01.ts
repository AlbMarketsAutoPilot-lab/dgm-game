// Grade 7 Topic 1 (Integers and Rational Numbers): every question's answer worked out again from its words, its numbers and
// its picture (number lines with points and arrows, the diagram of numbers), every mistake checked to be wrong, and every
// worked calculation in a correction checked (test/math-g7.test.ts). Rules about signs are tried out with many numbers.
// Nothing is taken from the generators.
import { expect } from "vitest";
import type { Question } from "../../src/math/course";
import type { CountPic } from "../../src/render/art-count";

const clean = (t: string) => t.replace(/\u00a0/g, " ").replace(/(\d),(?=\d{3}(?!\d))/g, "$1");
const near = (a: number, b: number, e = 1e-7) => Math.abs(a - b) < e;
const U = "(?:\\d+ \\d+\\/\\d+|\\d+\\/\\d+|\\d+(?:\\.\\d+)?)", SN = `[+−]?\\$?${U}`, ONE = new RegExp(`^${SN}$`);
/** one number: −1 3/4, −0.25, +18, −$27 */
function num(t: string): number {
  expect(ONE.test(t), `a number: ${t}`).toBe(true);
  const x = t.replace(/^[+−]/, "").replace("$", "").split(" "), f = (p: string) => { const [a, b] = p.split("/"); return b ? Number(a) / Number(b) : Number(a); };
  return (t.startsWith("−") ? -1 : 1) * x.reduce((v, p) => v + f(p), 0);
}
const nums = (t: string) => (t.match(new RegExp(`[+−]?\\$?${U}`, "g")) ?? []).map(num);
const POW: Record<string, number> = { "²": 2, "³": 3, "⁴": 4 };
const memo = new Map<string, number>();
/** an expression with + − × ÷, fractions, mixed numbers, absolute values, powers and parentheses; "0.4545…" as written */
function ev(e0: string): number {
  const known = memo.get(e0); if (known !== undefined) return known;
  let s = e0.trim().replace(/[$…]/g, "").replace(/(?<![.\d])(\d+) (\d+)\/(\d+)/g, "($1+$2/$3)").replace(/(?<![.\d+)])(\d+)\/(\d+)(?!\d)/g, "($1/$2)");
  s = s.replace(/(\d+(?:\.\d+)?)([²³⁴])/g, (_, a: string, p: string) => `pow(${a},${POW[p]})`);
  for (let i = s.search(/\)[²³⁴]/); i >= 0; i = s.search(/\)[²³⁴]/)) { let d = 0, j = i; do { if (s[j] === ")") d++; if (s[j] === "(") d--; j--; } while (d); s = `${s.slice(0, j + 1)}pow(${s.slice(j + 1, i + 1)},${POW[s[i + 1]]})${s.slice(i + 2)}`; }
  while (s.includes("|")) s = s.replace(/\|([^|]+)\|/, "(abs($1))");
  s = s.replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, " -").replace(/(^|\() *\+/g, "$1");
  expect(/^[\d\s.,+\-*/()]+$/.test(s.replace(/abs|pow/g, "")), `an expression: ${e0}`).toBe(true);
  const v = Function("abs", "pow", `return (${s});`)(Math.abs, Math.pow) as number;
  if (memo.size > 50000) memo.clear(); memo.set(e0, v); return v;
}
/** "a = b", "a < b < c" */
const holds = (t: string) => { const p = t.split(/ ([<>=]) /); let ok = p.length > 1; for (let i = 1; i < p.length; i += 2) { const [a, b] = [ev(p[i - 1]), ev(p[i + 1])]; ok = ok && (p[i] === "<" ? a < b - 1e-9 : p[i] === ">" ? a > b + 1e-9 : near(a, b)); } return ok; };
/** every calculation "… = …" of a text is true */
const worked = (t: string) => {
  for (const m of t.replace(/\.(?=\s|$)/g, ";").matchAll(/[\d.…/|()$+−×÷²³⁴ =]*=[\d.…/|()$+−×÷²³⁴ =]*/g)) {
    const e = m[0].trim(), after = t.slice(m.index! + m[0].length), l = e.split("=").map((x) => x.trim());
    if (l.some((x) => !x || !/\d/.test(x) || /^[+×÷]|^− |[+−×÷]$/.test(x)) || /^with the remainder/.test(after)) continue;
    const v = l.map((x) => ev((x.match(/\)/g) ?? []).length > (x.match(/\(/g) ?? []).length ? x.replace(/\)$/, "") : x));
    for (const x of v) expect(near(x, v[0], e.includes("…") ? 1e-4 : 1e-7), `${e} in: ${t}`).toBe(true);
  }
};
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
const isInt = (x: number) => near(x, Math.round(x));
const rep2 = (t: string) => /^−?0\.(\d\d)\1…$/.test(t);
/** 0 in the outer box only, 1 a negative integer, 2 a whole number */
const ring = (x: number) => (!isInt(x) ? 0 : x < -1e-9 ? 1 : 2);
const RG = (n: number) => Array.from({ length: 2 * n + 1 }, (_, i) => i - n);
const W: Record<string, number> = { twice: 2, half: 2, third: 3, fourth: 4, fifth: 5 }, ORD = ["first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth"];
const sum = (l: number[]) => l.reduce((a, b) => a + b, 0), abs = Math.abs;
/** a statement with letters, with the numbers put in */
const put = (e: string, v: Record<string, number>) => e.replace(/(?<![A-Za-z])[a-zA-Z](?![A-Za-z])/g, (x) => (x in v ? `(${v[x] < 0 ? "−" : ""}${abs(v[x])})` : x));
/** a ÷ (b × c) ... : the two sides around the main operation of "a op b" */
const parts = (e: string) => { const m = new RegExp(`^(−?${U}) ([+−×÷]) (.+)$`).exec(e)!; expect(m, `a op b: ${e}`).not.toBeNull(); return { a: num(m[1]), op: m[2], b: ev(m[3]) }; };

export function checkT1(q0: Question): boolean | null {
  const q: Question = { ...q0, question: clean(q0.question), answer: clean(q0.answer), right: clean(q0.right), wrong: q0.wrong.map((w) => ({ option: clean(w.option), text: clean(w.text) })) };
  const s = q.question, pic = q.pic as CountPic | undefined, bad = q.wrong.map((w) => w.option), all = [q.answer, ...bad];
  worked(q.right.slice(q.answer.length)); q.wrong.forEach((w) => worked(w.text));
  let g: string[] = [];
  const G = (r: RegExp) => { const m = r.exec(s); g = m ? m.slice(1).filter((x) => x !== undefined) : []; return !!m; };
  const pred = (f: (o: string) => boolean) => { expect(f(q.answer), `${s} → ${q.answer}`).toBe(true); for (const b of bad) expect(f(b), `${s} → ${b} is also right`).toBe(false); return true; };
  const val = (x: number, e = 1e-7) => pred((o) => near(ev(o), x, e));
  const is = (t: string) => { expect(q.answer, s).toBe(t); expect(bad.includes(t)).toBe(false); return true; };
  const best = (f: (o: string) => number) => { const v = all.map(f); for (const x of v.slice(1)) expect(v[0], `${s} → ${q.answer}`).toBeGreaterThan(x + 1e-9); return true; };
  /** the sign of a result, from all cases that fit: "It is negative", "y is positive", "You cannot know the sign" */
  const sign = (l: number[], about: string) => { const k = new Set(l.map(Math.sign)); expect(k.size, s).toBeGreaterThan(0); for (const o of all) expect(o === "You cannot know the sign" || o.startsWith(`${about} is `), o).toBe(true); return is(k.size > 1 ? "You cannot know the sign" : `${about} is ${{ "-1": "negative", "0": "0", "1": "positive" }[String([...k][0] || 0)]}`); };

  // ---- number lines ----
  if (pic?.kind === "iline") {
    const e = pic.den ?? 1, P: Record<string, number> = {}; for (const [v, l] of pic.pts) { P[l] = v / e; expect(v >= pic.lo && v <= pic.hi && v % pic.st === 0, s).toBe(true); }
    const st = pic.st / e, jp = (pic.jp ?? []).map(([a, b]) => { expect(Math.min(a, b) >= pic.lo && Math.max(a, b) <= pic.hi && a % pic.st === 0 && b % pic.st === 0, s).toBe(true); return [a / e, b / e]; }), J = jp.map(([a, b]) => b - a), end = jp.length ? jp[jp.length - 1][1] : NaN;
    jp.forEach(([a], i) => expect(a, s).toBe(i ? jp[i - 1][1] : 0));
    const at = (o: string) => { const l = o.replace("Point ", ""); expect(l in P, `${s}: ${o}`).toBe(true); return P[l]; }, two = (o: string) => { const [a, b] = o.split(" and "); return abs(at(a) - at(b)); }, hidden = () => expect(pic.lab * pic.st, s).toBeGreaterThan(pic.hi);
    if (G(new RegExp(`^(?:B is the integer|Point B is at) (${SN})\\. Which integer is (?:A|at point A)\\?$`))) { expect(P.B).toBe(num(g[0])); hidden(); return val(P.A); }
    if (G(/^(?:One|Each) space is (\d+) units?\. How/)) { expect(st).toBe(Number(g[0])); return val(abs(P.A - P.B)); }
    if (G(new RegExp(`^Which point is below (${SN}) and above (${SN})\\?$`))) { expect(pic.up).toBe(true); return pred((o) => at(o) < num(g[0]) && at(o) > num(g[1])); }
    if (G(new RegExp(`^Which point lies between (${SN}) and (${SN})\\?$`))) return pred((o) => at(o) > num(g[0]) && at(o) < num(g[1]));
    if (G(/^(?:Where is|Which point is at) (\S+?)(?: on the number line)?\?$/)) return pred((o) => near(at(o), ev(g[0])));
    if (G(/^(?:Point A moves|A goes) (\d+) marks? (up|down)\. /)) { expect(pic.up).toBe(true); return val(P.A + (g[1] === "up" ? 1 : -1) * Number(g[0]) * st); }
    if (G(/^Which two points are (\d+) units apart\?$|^Between which two points is the distance (\d+)\?$/)) return pred((o) => near(two(o), Number(g[0])));
    if (/^Which (?:addition|sum) (?:do|belongs to) the (?:two|three) arrows/.test(s)) return pred((o) => { const l = o.split(" + ").map(ev); return l.length === J.length && l.every((x, i) => near(x, J[i])); });
    if (/^Which (?:subtraction|difference) (?:do|belongs to) the two arrows/.test(s)) return pred((o) => { const { a, op, b } = parts(o); expect(op).toBe("−"); return near(a, J[0]) && near(b, -J[1]) && J.length === 2; });
    if (G(/^(?:Each mark is|One mark stands for) (\d+)\. (?:Which sum do the arrows reach|At which sum do the arrows end)\?$/)) { expect(st).toBe(Number(g[0])); return val(end); }
    if (/red arrow subtract/.test(s) && G(/[Ee]ach mark is (\d+)\./)) { expect([st, J.length]).toEqual([Number(g[0]), 2]); return val(-J[1]); }
    if (G(new RegExp(`^A is the first number\\. Add (${SN})\\. Where|^Add (${SN}) to the number at A\\. What is the sum`))) return val(P.A + num(g[0]));
    if (/^Start at A\. Which number do you add to get to B\?$|^The sum is at B\. A is one number\. Which is the other\?$/.test(s)) return val(P.B - P.A);
    if (/^Subtract the number at B from the number at A\.$/.test(s)) return val(P.A - P.B);
    if (G(/^(?:Read (?:the three numbers|A and B on the number line)\. What is|Find) ([ABC()−+ ]+?)(?:\?| from the number line\.)$/)) return val(ev(put(g[0], P)));
    if (/^Which expression (?:tells how far A is from B|gives the distance from A to B)\?$/.test(s)) return pred((o) => near(ev(o), abs(P.A - P.B)));
    if (/^C is as far from B as A is\. C is not A\.|^B is halfway between A and C\./.test(s)) return val(2 * P.B - P.A);
    if (/^How far apart are points A and B\?$|^What is the distance between A and B\?$/.test(s)) return val(abs(P.A - P.B));
    if (/^Which (?:multiplication do the arrows show|product belongs to the arrows)\?$/.test(s)) { expect(J.every((x) => x === J[0])).toBe(true); return pred((o) => { const { a, op, b } = parts(o); return op === "×" && a === J.length && near(b, J[0]); }); }
    if (G(new RegExp(`^(?:Every arrow|Each jump) is (${SN})\\. `))) { hidden(); expect(J.every((x) => x === num(g[0]))).toBe(true); return val(end); }
    if (G(/^(.+?) is at (Point \w)\. Where is (.+)\?$/)) { expect(near(at(g[1]), ev(g[0])), s).toBe(true); return pred((o) => near(at(o), ev(g[2]))); }
    if (G(/^(Point \w) shows (.+?)\. Which point is (.+)\?$/)) { expect(near(at(g[0]), ev(g[1])), s).toBe(true); return pred((o) => near(at(o), ev(g[2]))); }
    return null;
  }

  // ---- the diagram ----
  if (pic?.kind === "nest") {
    const NM = ["Rational numbers", "Integers", "Whole numbers"]; expect(pic.names).toEqual(NM);
    for (const [t, r] of pic.items) if (t !== "?") expect(ring(ev(t)), t).toBe(r);
    if (G(/^What is the smallest box for (.+)\?$|^Find (.+)\. Which is its smallest box\?$/)) return is(NM[ring(ev(g[0]))]);
    if (/at the question mark/.test(s)) { const r = pic.items.find(([t]) => t === "?")![1]; return is(["It is not an integer", "It is a negative integer", "It is 0 or a positive integer"][r]); }
    if (/inside first|from the inside out/.test(s)) return pred((o) => { const v = o.split(", ").map((x) => ring(ev(x))); expect([...v].sort()).toEqual([0, 1, 2]); return v.join() === "2,1,0"; });
    if (G(/^Which number is (.+)\?$/)) { const r = { "a whole number": 2, "in all three boxes": 2, "an integer, but not a whole number": 1, "in two boxes, but not in three": 1, "only in the outer box": 0, "rational, but not an integer": 0 }[g[0]]; expect(r, s).toBeDefined(); return pred((o) => ring(ev(o)) === r); }
    return null;
  }
  if (pic) return null;

  // ---- 1.1 opposites and absolute value ----
  if (G(/^For an integer (\w), \|\w\| = (−?)\w\. Which|^You know that \|(\w)\| = (−?)\w\. What/)) {
    const [x, m] = g, l = RG(9).filter((n) => abs(n) === (m ? -n : n)), f: Record<string, (n: number) => boolean> = { [`${x} is negative or 0`]: (n) => n <= 0, [`${x} is positive or 0`]: (n) => n >= 0, [`${x} is always 0`]: (n) => n === 0, [`No integer ${x} fits`]: () => false };
    return pred((o) => { expect(f[o], o).toBeDefined(); return RG(9).filter(f[o]).join() === l.join(); });
  }
  if (G(new RegExp(`^(\\w) is an integer, and its opposite is (${SN})\\. Find \\|(\\w)\\|\\.$|^The opposite of (\\w) is (${SN})\\. What is \\|(\\w)\\|\\?$`))) { expect(g[0]).toBe(g[2]); return val(abs(num(g[1]))); }
  if (G(/^Two opposite integers are (\d+) units apart|^The distance between an integer and its opposite is (\d+) units/)) return pred((o) => { const [a, b] = o.split(" and ").map(num); return a === -b && near(abs(a - b), Number(g[0])); });
  if (G(new RegExp(`^(\\w) = (${SN}), and (\\w) is the opposite of \\1\\. What is \\|\\1\\| \\+ \\|\\3\\|\\?$`))) return val(2 * abs(num(g[1])));
  if (G(new RegExp(`^The integers (\\w) and (\\w) are opposites, and \\1 = (${SN})\\. Find \\|\\1\\| \\+ \\|\\2\\|\\.$`))) return val(2 * abs(num(g[2])));
  if (G(/^How many integers have an absolute value less than (\d+)\?$|^For how many integers \w is \|\w\| < (\d+) true\?$/)) return val(RG(400).filter((x) => abs(x) < Number(g[0])).length);
  if (/^Two integers have the absolute values|^\|\w\| = \d+ and \|\w\| = \d+\./.test(s)) { const [a, b] = nums(s), sm = /both \w and \w are negative|Both \w and \w are negative|Both are negative/.test(s); if (!sm) expect(/on different sides of 0|One of the two integers is negative, the other is positive/.test(s), s).toBe(true); return val(sm ? abs(a - b) : a + b); }
  if (/^The \d+ protons of an atom|^An atom has \d+ protons/.test(s)) { expect(/charge of \+1/.test(s)).toBe(true); return val(-nums(s)[0]); }
  if (/^Which two changes bring you back|^In which story do the two changes combine to 0/.test(s)) {
    const UP = /^(?:win|get|climb|save|earn|rise|find)$/i, DN = /^(?:lose|give|go|spend|sink|pay)$/i;
    return pred((o) => { const p = o.split(", then "); expect(p.length, o).toBe(2); const [a, b] = p.map((x) => { const w = x.split(" ")[0], n = nums(x)[0]; expect(UP.test(w) || DN.test(w), o).toBe(true); return UP.test(w) || /^go up/i.test(x) ? n : -n; }); return a + b === 0; });
  }
  if (/elevator/.test(s) && /back to floor 0\?$/.test(s)) { const mv = (t: string) => sum([...t.matchAll(/(\d+) floors? (up|down)/g)].map((m) => Number(m[1]) * (m[2] === "up" ? 1 : -1))); expect([...s.matchAll(/(\d+) floors? (up|down)/g)].length).toBe(2); return pred((o) => mv(s) + mv(o) === 0); }
  if (G(/(\d+) tiles worth \+1 and (\d+) tiles worth −1\./)) { const d = Number(g[0]) - Number(g[1]); return pred((o) => { const m = /^(\d+) tiles? worth ([+−])1$/.exec(o)!; return d + Number(m[1]) * (m[2] === "+" ? 1 : -1) === 0; }); }
  if (/back to \$0\?$|shows \$0 again\?$/.test(s)) { const mv = (t: string) => sum([...t.matchAll(/(pays? in|spends?|then spends|and) \$(\d+)/gi)].map((m) => Number(m[2]) * (/pay/i.test(m[1]) ? 1 : -1))), n = (s.match(/\$\d+/g) ?? []).filter((x) => x !== "$0"); expect(n.length).toBe(3); return pred((o) => mv(s) + mv(o) === 0); }
  if (/at its starting height again\?$|back to the height at the start\?$/.test(s)) { const mv = (t: string) => [...t.matchAll(/(rises?|sinks?) (\d+)/gi)].map((m) => Number(m[2]) * (/rise/i.test(m[1]) ? 1 : -1)); expect(mv(s).length).toBe(3); return pred((o) => sum(mv(s)) + mv(o)[0] === 0); }
  if (/golf/.test(s) && /Which one (?:wins|is it)\?$/.test(s)) { expect(/lowest score/.test(s)).toBe(true); return best((o) => -num(o)); }
  if (G(new RegExp(`^Which integer is (\\d+) (less|greater) than the opposite of (${SN})\\?$`))) return val(-num(g[2]) + (g[1] === "less" ? -1 : 1) * Number(g[0]));
  if (G(new RegExp(`^Take the opposite of (${SN})\\. Which integer is (\\d+) (less|greater) than it\\?$`))) return val(-num(g[0]) + (g[2] === "less" ? -1 : 1) * Number(g[1]));
  if (/How many floors (?:are there|does it have)\?$/.test(s)) { const [a, b] = nums(s); expect(a < 0 && b > 0).toBe(true); return val(b - a + 1); }
  if (G(/^Two negative integers (\w) and (\w) have the order \1 < \2\. What|^(\w) and (\w) are negative integers, and \3 < \4\. Which/)) { const [x, y] = g; return pred((o) => RG(8).every((a) => RG(8).every((b) => !(a < 0 && b < 0 && a < b) || holds(put(o, { [x]: a, [y]: b }))))); }
  if (G(new RegExp(`^Which multiple of (\\d+) lies between (${SN}) and (${SN})\\?$`))) { const v = g.map(num); return pred((o) => { const x = num(o); return isInt(x / v[0]) && x > Math.min(v[1], v[2]) && x < Math.max(v[1], v[2]); }); }
  if (G(new RegExp(`^An integer is less than (${SN}), greater than (${SN}), and a multiple of (\\d+)\\.`))) { const v = g.map(num); return pred((o) => { const x = num(o); return isInt(x / v[2]) && x < v[0] && x > v[1]; }); }
  if (G(/time 0\..* at (−\d+) seconds?(?:\.|,).*?(\d+) seconds (?:after that|later)/)) return val(num(g[0]) + num(g[1]));
  if (G(new RegExp(`^Which integer is halfway between (${SN}) and (${SN})\\?$|^(${SN}) and (${SN}) are graphed\\. Which integer is in the middle`))) return val((num(g[0]) + num(g[1])) / 2);
  if (G(new RegExp(`^Point A is at (${SN}), and point B is (${U}) units? away from it\\.|^A point is (${U}) units from (${SN}) on the number line\\. At which two|^The distance from (${SN}) to an integer is (${U}) units?\\.|^Which two numbers are (${U}) units from (${SN})\\?$`))) {
    const [a, b] = g.map(num), [c, d] = /^A point|^Which two/.test(s) ? [b, a] : [a, b]; return pred((o) => { const v = o.split(/ or | and /).map(num); return v.length === 2 && !near(v[0], v[1]) && v.every((x) => near(abs(x - c), d)); });
  }
  if (G(new RegExp(`^A number line from (${SN}) to (${SN}) is cut into (\\d+) equal parts\\. Which integer is at the (\\w+) mark after (${SN})\\?$`))) { const [a, b, n] = g.slice(0, 3).map(num), k = ORD.indexOf(g[3]) + 1; expect(k > 0 && num(g[4]) === a).toBe(true); return val(a + ((b - a) / n) * k); }
  if (G(new RegExp(`^The distance from (${SN}) to (${SN}) on a number line has (\\d+) equal parts\\. Where are you after (\\d+) parts\\?$`))) { const [a, b, n, k] = g.map(num); return val(a + ((b - a) / n) * k); }
  if (G(/^(?:0 lies between points A and B, and A is on the (left|right)\.|Point A is to the (left|right) of 0, and point B is on the other side\.) A is (\d+) times as far from 0 as B(?:, and the points are|\. From A to B it is) (\d+) units/)) { const [k, d] = [Number(g[1]), Number(g[2])]; return val(((g[0] === "left" ? -1 : 1) * d * k) / (k + 1)); }
  if (G(new RegExp(`^(?:A|You draw a) number line from (${SN}) to (${SN}) (?:has|with) (\\d+) equal spaces\\. How many units`))) { const [a, b, n] = g.map(num); return val((b - a) / n); }
  if (G(new RegExp(`^On a vertical number line, every mark is (\\d+)\\. Point Q is at (${SN}), and point P is (\\d+) marks? (above|below) Q`)) || G(new RegExp(`^The marks of a vertical number line count by (\\d+)\\. From Q at (${SN}), go (\\d+) marks? (up|down) to P`))) return val(num(g[1]) + (/above|up/.test(g[3]) ? 1 : -1) * Number(g[0]) * Number(g[2]));

  // ---- 1.2 rational numbers ----
  const low = (o: string) => { const m = /^−?(\d+)\/(\d+)$/.exec(o)!; expect(m, o).not.toBeNull(); return Number(m[2]) / gcd(Number(m[1]), Number(m[2])); }, ends = (o: string) => { let n = low(o); while (n % 2 === 0) n /= 2; while (n % 5 === 0) n /= 5; return n === 1; };
  if (/has a terminating decimal\?$|comes to an end\. Which one\?$/.test(s)) return pred(ends);
  if (/has a repeating decimal\?$/.test(s)) return pred((o) => !ends(o));
  if (G(/^How many decimal places does (\d+\/\d+) have|^The fraction (\d+\/\d+) is written as a decimal\. How many/)) { const x = ev(g[0]); let p = 0; while (!near(x * 10 ** p, Math.round(x * 10 ** p), 1e-9)) p++; return val(p); }
  if (/NOT rational\?$|NOT be written as a fraction of two integers\?$|^Which of these numbers is rational\?$|can be written as a fraction of two integers\. Which one\?$/.test(s)) {
    const rat = (o: string) => { if (o.includes("π")) return false; if (o.includes("…")) { if (!rep2(o)) expect(/\.(\d)(\d)\1\2\2\1\2\2\2…$/.test(o) && !/\.(\d)\1/.test(o), o).toBe(true); return rep2(o); } expect(ONE.test(o), o).toBe(true); return true; };
    return pred((o) => rat(o) !== /NOT/.test(s));
  }
  if (G(/^Why is (\S+) a rational number\?$|^(\S+) goes on forever\. Why is it a rational number\?$/)) { expect(rep2(g[0])).toBe(true); return pred((o) => { const m = /^It is equal to (\d+\/\d+)$/.exec(o); return !!m && near(ev(m[1]), ev(g[0]), 1e-4); }); }
  if (G(new RegExp(`^(?:Which (?:decimal|mixed number|quotient of two integers) is equal to|Write|Divide to write) (${SN})(?:\\?| as an? (?:decimal|mixed number in simplest form|fraction of two integers)\\.)(?: What do you get\\?| Which one is right\\?)?$|^The fraction (${SN}) is improper\\. Which decimal is equal to it\\?$`))) {
    if (/mixed number/.test(s)) for (const o of all) expect(/^−?(?:\d+ )?\d+(?:\/\d+)?$/.test(o), o).toBe(true); else if (/quotient of|fraction of two/.test(s)) for (const o of all) expect(/^−?\d+\/\d+$/.test(o), o).toBe(true); else expect(q.answer.includes("/"), s).toBe(false);
    const dots = all.some((o) => o.includes("…")); if (dots) expect(rep2(q.answer)).toBe(true); return val(num(g[0]), dots ? 1e-4 : 1e-7);
  }
  if (G(/integers, but not whole numbers: (.+?)(?:\?$|\. How many are there\?$)/)) return val(g[0].split(", ").filter((x) => ring(ev(x)) === 1).length);
  if (G(/^You (add|subtract|multiply|divide|take the opposite of|take the absolute value of) (.+?)\. (?:What is the smallest group|All possible results)/)) {
    const wh = [0, 1, 2, 3, 4, 5], it = RG(5), fc = [0.5, -0.75, 1 / 3, 2.5], S = (t: string) => (/fraction/.test(t) ? fc : /whole/.test(t) ? wh : it), nn = /that is not 0/.test(g[1]), t = g[1].replace(/ that is not 0/, ""), p = t.split(/ (?:by|from) /), [A, B] = p.length === 2 ? p.map(S) : [S(t), S(t)];
    const l = /take/.test(g[0]) ? A.map((x) => (/opposite/.test(g[0]) ? -x : abs(x))) : A.flatMap((x) => B.filter((y) => !nn || y).map((y) => ({ add: x + y, subtract: y - x, multiply: x * y, divide: x / y })[g[0]]!));
    return is(l.every((x) => ring(x) === 2) ? "Whole numbers" : l.every(isInt) ? "Integers" : "Rational numbers");
  }

  // ---- calculations: numbers, letters, blanks, signs in boxes ----
  const E = "[\\d.…/|()$+−×÷²³⁴ ]+";
  if (G(new RegExp(`^(?:What is|Find|Work out) (${E}?)(?:\\?|\\.| as a decimal\\.)(?: Give a decimal\\.)?$`))) { if (/decimal/.test(s)) expect(q.answer.includes("/"), s).toBe(false); return val(ev(g[0])); }
  if (s.includes("___")) { const m = /^Which number (?:makes (.+) true|is missing in (.+))\?$/.exec(s); if (!m) return null; const e = m[1] ?? m[2]; return pred((o) => holds(e.replace("___", `(${o})`))); }
  if (s.includes("□") && G(/((?:\S+|\(−\d+\)) □ .+? □ .+? = −?[\d.]+)/)) return pred((o) => { const [a, b] = o.split(" and "); return holds(g[0].replace("□", a).replace("□", b)); });
  if (G(/^Which (?:integer|number) (\w) makes (.+) true\?$/) || (G(/^(.+?)\. What is (\w)\?$/) && (g = [g[1], g[0]]))) { const [x, e] = g; expect(e.split(x).length).toBe(2); return pred((o) => holds(put(e, { [x]: 0 }).replace("(0)", `(${o})`))); }
  if (G(new RegExp(`^(\\w) = (${SN}) and (\\w) = (${SN})\\. What is ([\\w +−×÷]+)\\?`)) || (G(new RegExp(`^Find ([\\w +−×÷]+?)(?: as a decimal)? for (\\w) = (${SN}) and (\\w) = (${SN})\\.$`)) && (g = [...g.slice(1), g[0]]))) { expect(g[4].includes(g[0]) && g[4].includes(g[2])).toBe(true); return val(ev(g[4].replace(/\w/g, (x) => `(${x === g[0] ? g[1] : x === g[2] ? g[3] : "?"})`))); }
  if (G(new RegExp(`^(?:You know that )?(\\w) − (\\w) = (${SN})\\. (?:Find|What is) (\\w) − (\\w)[.?]$`))) { expect([g[0], g[1]]).toEqual([g[4], g[3]]); return val(-num(g[2])); }
  if (G(new RegExp(`^(?:You know that )?(\\d+) × (\\d+) = (\\d+)\\. (?:Find|What is) (.+)[.?]$`))) { expect(Number(g[0]) * Number(g[1])).toBe(Number(g[2])); return val(ev(g[3])); }

  if (G(new RegExp(`^(?:A complex fraction has the numerator|In a fraction, the numerator is) (${SN}) and the denominator(?: is)? (${SN})\\. `))) return val(num(g[0]) / num(g[1]));

  // ---- which expression ----
  if (G(/Which (?:of these )?(?:sums?|products?|differences?|quotients?|results?) (?:is|has) (?:the )?(greatest|least absolute|least|positive|negative|less than 0|greater than 0|closest to 0|0)(?: value)?\?$/)) {
    const k = g[0]; if (/greatest/.test(k)) return best(ev); if (k === "least") return best((o) => -ev(o)); if (/closest|absolute/.test(k)) return best((o) => -abs(ev(o)));
    return pred((o) => (k === "0" ? near(ev(o), 0) : /positive|greater/.test(k) ? ev(o) > 1e-9 : ev(o) < -1e-9));
  }
  if (/^In which sum do you add two opposites\?$/.test(s)) return pred((o) => near(ev(o), 0));
  if (G(/^How can you find (.+)\? Choose the right expression\.$|^Which (?:expression|addition|multiplication) (?:has the same value as|is equal to) (.+)\?$|^How do you write (.+) as (?:an addition|a multiplication)\?$|^Write (.+) as an addition\. Which|^Write (.+) without the parentheses around the (?:sum|difference)\. Which|^Multiply (.+) in two parts\. Which|^Which (?:quotient|division) (?:is equal to|has the same quotient as) (.+)\?$|^Where can the minus sign of (.+) stand, too\?$/)) {
    if (/an? addition|Which addition/.test(s)) expect(/ \+ /.test(q.answer) && !/ − /.test(q.answer)).toBe(true); if (/multiplication/.test(s)) expect(/ × /.test(q.answer) && !/÷/.test(q.answer)).toBe(true);
    return val(ev(g[0]));
  }
  if (G(new RegExp(`^Which quotient is NOT equal to (${SN})\\?$|^Three of these quotients are equal to (${SN})\\. Which one is not\\?$`))) return pred((o) => !near(ev(o), num(g[0])));
  if (G(new RegExp(`equal to (${SN}): (.+?)(?:\\?$|\\. How many are there\\?$)`))) return val(g[1].split(", ").filter((x) => near(ev(x), num(g[0]))).length);
  if (/^Which equation is false\?$|^Three of these equations are true\. Which one is false\?$/.test(s)) return pred((o) => !holds(o));
  if (G(/^Which multiplication checks that (.+?) ÷ (.+?) = (.+)\?$|^(.+?) ÷ (.+?) = (.+?)\. With which multiplication/)) { const [a, b, c] = g.map(ev); expect(near(a / b, c)).toBe(true); return pred((o) => { const [l, r] = o.split(" = "), p = parts(l); return p.op === "×" && near(p.a, c) && near(p.b, b) && near(ev(r), a) && holds(o); }); }
  if (/Which one has none\?$|^Which division has no answer\?$/.test(s)) return pred((o) => parts(o).b === 0);
  if (G(/Which two (?:numbers|factors) (?:do you add first )?(?:in (.+?) )?(add up to|make|to get) (an integer|\S+)\?$/) || (G(/^(You want to find (.+?)\. )?Which two/) && false)) {
    const want = /^You want to find (.+?)(?: quickly)?\. Which/.exec(s), goal = g[g.length - 1], e = want ? want[1] : (/ in (.+?) (?:add up to|make|to get) /.exec(s) ?? [])[1]; expect(e, s).toBeTruthy(); const op = e.includes("×") ? "×" : "+", l = e.split(` ${op} `).map(ev); expect(l.length).toBe(4);
    return pred((o) => { const [a, b] = o.split(" and ").map(num); expect(l.some((x) => near(x, a)) && l.some((x) => near(x, b)), o).toBe(true); const r = op === "×" ? a * b : a + b; return goal === "an integer" ? isInt(r) : near(r, num(goal)); });
  }
  if (G(new RegExp(`sum of all integers from (${SN}) to (${SN})\\?$|^You add all integers from (${SN}) to (${SN})\\.`))) { const [a, b] = g.map(num); let t = 0; for (let i = a; i <= b; i++) t += i; return val(t); }

  // ---- a finished calculation ----
  if (G(/^\w+ writes (.+) = (\S+(?: \d+\/\d+)?)\. Which sentence is true\?$|^Check \w+'s work: (.+) = (\S+(?: \d+\/\d+)?)\. Which sentence fits\?$/)) {
    const { a, op, b } = parts(g[0]), v = ev(g[0]), r = ev(g[1]), sg = Math.sign(r) === Math.sign(v), sz = near(abs(r), abs(v)); expect(near(v, 0)).toBe(false);
    const f: Record<string, boolean> = { "Nothing is wrong": sg && sz, "The size is right, but the sign is wrong": sz && !sg, "The sign is right, but the size is wrong": sg && !sz, "The sign and the size are both wrong": !sg && !sz,
      "The signs are different: subtract, do not add": op === "+" && a * b < 0 && near(abs(r), abs(a) + abs(b)), "The signs are the same: add, do not subtract": op === "+" && a * b > 0 && near(abs(r), abs(abs(a) - abs(b))),
      "The second number was added, not subtracted": op === "−" && near(r, a + b), "The two numbers were swapped": op === "−" && near(r, b - a), "The first number got the wrong sign": op === "−" && near(r, -a - b) };
    return pred((o) => { expect(o in f, o).toBe(true); return f[o]; });
  }

  // ---- signs and letters, tried out ----
  if (G(/^(\w) ([×÷]) (\w) is (positive|negative|0), and (\w) is (positive|negative)\. What (?:is true|do you know) about (\w)\?$/)) {
    const [x, op, y, res, k, sk, w] = g, S: Record<string, number> = { positive: 1, negative: -1, "0": 0 }, l: number[] = []; expect(new Set([x, y]).size === 2 && new Set([k, w]).size === 2).toBe(true);
    for (const a of RG(5)) for (const b of RG(5)) { if (op === "÷" && !b) continue; const v: Record<string, number> = { [x]: a, [y]: b }; if (Math.sign(op === "×" ? a * b : a / b) === S[res] && Math.sign(v[k]) === S[sk]) l.push(v[w]); }
    return sign(l, w);
  }
  if (G(/^(.+?)\. What (?:is true|do you know) about (?:the (?:sum|difference) )?(\w) ([+−]) (\w)\?$/)) {
    const [c, x, op, y] = g, S = (t: string, n: number) => (t === "negative" ? n < 0 : n > 0), bt = /^(\w) and (\w) are both (negative|positive)/.exec(c), on = [...c.matchAll(/(?<![\w|])(\w) is (negative|positive)/g)], rel = /(?:and |, )((?:\|\w\|) [<>=] (?:\|\w\|)|\w [<>] \w)$/.exec(c), l: number[] = []; expect(bt || on.length === 2, s).toBeTruthy();
    if (/[<>=]/.test(c)) expect(rel, s).not.toBeNull();
    for (const a of RG(6)) for (const b of RG(6)) { const v: Record<string, number> = { [x]: a, [y]: b }; if ((bt ? S(bt[3], a) && S(bt[3], b) : on.every((m) => S(m[2], v[m[1]]))) && (!rel || holds(put(rel[1], v)))) l.push(op === "+" ? a + b : a - b); }
    return sign(l, "It");
  }
  if (G(/^The sum of two integers is (positive|negative)\. What is impossible\?$|^Two integers have a (positive|negative) sum\. Which sentence can NOT be true\?$/)) {
    const k = g[0] === "positive" ? 1 : -1, f: Record<string, (a: number, b: number) => boolean> = { "Both integers are negative": (a, b) => a < 0 && b < 0, "Both integers are positive": (a, b) => a > 0 && b > 0, "One integer is 0": (a) => a === 0, "The two integers are equal": (a, b) => a === b, "The integers have different signs": (a, b) => a * b < 0, "One integer is negative": (a, b) => a < 0 && b >= 0, "One integer is positive": (a, b) => a > 0 && b <= 0 };
    return pred((o) => { expect(f[o], o).toBeDefined(); return !RG(6).some((a) => RG(6).some((b) => Math.sign(a + b) === k && f[o](a, b))); });
  }
  if (G(/^(?:When|For which integers \w) is (\w) ([+−]) (\w) (less|greater) than \1\?$/)) {
    const [, op, y, k] = g, l = RG(5).filter((n) => { const d = op === "+" ? n : -n; return k === "less" ? d < 0 : d > 0; }), f: Record<string, (n: number) => boolean> = { [`Only when ${y} is positive`]: (n) => n > 0, [`Only when ${y} is negative`]: (n) => n < 0, [`Only when ${y} is 0`]: (n) => n === 0, [`For every integer ${y}`]: () => true };
    return pred((o) => { expect(f[o], o).toBeDefined(); return RG(5).filter(f[o]).join() === l.join(); });
  }
  if (G(/^The integer (\w) is less than 0\. Which of these is always (greater|less) than 0\?$|^(\w) is a negative integer\. Which quotient is always (positive|negative)\?$/)) return pred((o) => Array.from({ length: 30 }, (_, i) => -i - 1).every((n) => { const v = ev(put(o, { [g[0]]: n })); return /greater|positive/.test(g[1]) ? v > 0 : v < 0; }));
  if (/^The pattern goes on in the same way:|^Look at the pattern:/.test(s)) { const l = /: (.+?)\. W/.exec(s)![1].split("; "); expect(l.every(holds) && l.length === 3).toBe(true); const p = l.map((x) => parts(x.split(" = ")[0])); expect(p[1].a - p[0].a === p[2].a - p[1].a && p.every((x) => x.b === p[0].b)).toBe(true); return pred((o) => { const x = parts(o.split(" = ")[0]); return holds(o) && x.a === 2 * p[2].a - p[1].a && x.b === p[0].b; }); }
  if (G(/^(?:You multiply|What is the product of) (\d+) factors(?:, and every factor is −1| that are all −1)/)) return val(Number(g[0]) % 2 ? -1 : 1);
  if (G(/^You multiply (\d+) integers and get a (positive|negative) product\. How many|^The product of (\d+) integers is (positive|negative)\. How many/)) {
    const n = Number(g[0]), l = Array.from({ length: n + 1 }, (_, i) => i).filter((k) => (k % 2 === 0) === (g[1] === "positive"));
    return pred((o) => (o === "Any number" ? Array.from({ length: n + 1 }, (_, i) => i) : nums(o)).join() === l.join());
  }
  if (G(/(?:value of|^Do not calculate\. Where is) (.+?)(?:\? Use only the rules\.| on the number line\?)$/)) { const v = ev(g[0]); return pred((o) => { const n = nums(o); return o.startsWith("Between") ? v > Math.min(...n) && v < Math.max(...n) : o.startsWith("Less") ? v < n[0] : o.startsWith("Greater") ? v > n[0] : (expect(o.startsWith("Equal to"), o).toBe(true), near(v, n[0])); }); }

  // ---- moves on the number line, in words ----
  if (G(new RegExp(`^Start at (${SN}) on the number line\\. Which move (adds|subtracts) (${SN})\\?$|^You add (${SN}) (\\+) \\(?(${SN})\\)? on a number line|^You subtract (${SN}) (−) \\(?(${SN})\\)? on a number line`))) { const d = num(g[2]) * (/adds|\+/.test(g[1]) ? 1 : -1); return pred((o) => { const m = /^(\d+) units? to the (left|right)$/.exec(o)!; return Number(m[1]) * (m[2] === "left" ? -1 : 1) === d; }); }
  if (G(new RegExp(`jumps? (?:of|is) (${SN})`)) && /How many jumps/.test(s)) { const m = new RegExp(`from 0 to (${SN})`).exec(s)!; return val(num(m[1]) / num(g[0])); }
  if (G(new RegExp(`at (${SN}) on a number line and makes? (\\d+) jumps of (${SN})\\. (?:Which number do you reach|Where does it stop)\\?$`))) return val(num(g[0]) + num(g[1]) * num(g[2]));
  if (G(/^(?:Think of )?(.+?) (?:is|as) the opposite of (.+?)\. Where (?:is it on the number line|does it lie)\?$/)) { const v = ev(g[0]); expect(near(v, -ev(g[1]))).toBe(true); return pred((o) => { const m = /^(\d+) units? to the (left|right) of 0$/.exec(o)!; return Number(m[1]) * (m[2] === "left" ? -1 : 1) === v; }); }

  // ---- distances and parts of the way ----
  if (G(new RegExp(`^(?:What is the distance between|How many units is) (${SN}) (?:and|from) (${SN})(?:\\?| on the number line\\?)$`))) return val(abs(num(g[0]) - num(g[1])));
  if (G(new RegExp(`^(?:Which expression gives the distance between|How do you find the distance from) (${SN}) (?:and|to) (${SN})\\?$`))) return val(abs(num(g[0]) - num(g[1])));
  if (G(new RegExp(`^A is at (${SN}), and B is at (${SN})\\. Point P is one (\\w+) of the way from A to B`)) || G(new RegExp(`^Start at (${SN}) and go one (\\w+) of the way to (${SN})\\.`))) { const [a, b, w] = /^A is/.test(s) ? [num(g[0]), num(g[1]), g[2]] : [num(g[0]), num(g[2]), g[1]]; expect(W[w], w).toBeDefined(); return val(a + (b - a) / W[w]); }
  if (G(new RegExp(`^How much greater is (${SN}) than (${SN})\\?$|^By how much is (${SN}) less than (${SN})\\?$`))) { const v = num(g[0]) - num(g[1]); expect(v > 0).toBe(!/^By/.test(s)); return val(abs(v)); }

  // ---- stories: heights, temperatures, accounts, golf ----
  const n = nums(s);
  if (/^At 6 a\.m\. it is/.test(s)) { expect(/warmer.*colder/.test(s) && n.length === 4).toBe(true); return val(n[1] + n[2] - n[3]); }
  if (/^The temperature in the morning is .* rises by .* falls by/.test(s)) return val(n[0] + n[1] - n[2]);
  if (/^A mountain is .* high\. A valley lies|^The highest place of a country/.test(s)) return val(n[0] - n[1]);
  if (/^\w+ owes the bank/.test(s)) { expect(n[1]).toBe(-n[0]); return val(n[1] + n[2] - n[3]); }
  if (/ account shows .* pays in .* spends|has a debt, and the account shows .* gets .* and pays|account shows .* pays in .* and buys/.test(s)) { expect(n.length).toBe(3); return val(n[0] + n[1] - n[2]); }
  if (/^A submarine is at .* rises .* dives|^From .* a submarine goes up .* down/.test(s)) return val(n[0] + n[1] - n[2]);
  if (/golf/.test(s)) { expect(n.length).toBe(4); return val(n[0] - n[1] - n[2] - n[3]); }
  if (/^A drone is at .* diver is straight below .* drone sinks .* diver rises/.test(s)) return val(n[0] - n[2] - (n[1] + n[3]));
  if (/^A diver is at .* drone flies straight above .* diver goes up .* drone goes down/.test(s)) return val(n[1] - n[3] - (n[0] + n[2]));
  if (/^The temperature changes by .* every hour\. What is the change in|^Every hour the temperature falls, and the change is/.test(s)) return val(n[0] * n[1]);
  if (/every month\. What is the change of the account in|^Every month, .* Which number shows the change/.test(s)) { expect(/takes|goes from/.test(s)).toBe(true); return val(-n[0] * n[1]); }
  if (/^These were the temperatures on \d+ mornings|^The temperatures of \d+ winter days/.test(s)) { expect(n.length - 1).toBe(n[0]); return val(sum(n.slice(1)) / n[0]); }
  // quotients of a change
  const quot = (a: number, b: number) => pred((o) => o.includes(" ÷ ") && near(ev(o), a / b));
  if (/^\w+ pays for a \w+ in \d+ equal parts\./.test(s)) return quot(n[1], n[0]);
  if (/^In \d+ equal payments for/.test(s)) return quot(n[1], n[0]);
  if (/^In .* minutes, a \w+ moves by|^In .* hour, the height of a drill changes by/.test(s)) return /quotient/.test(s) ? quot(n[1], n[0]) : val(n[1] / n[0]);
  if (/^The height of a \w+ changes by .* in .* minutes/.test(s)) return val(n[0] / n[1]);
  if (/^Every hour, the water in a pool changes by|^The water in a tank changes by/.test(s)) return quot(n[1], n[0]);
  if (/^A drill goes .* deeper in .* hour/.test(s)) return quot(-n[0], n[1]);
  if (G(/^(?:Which story fits|For which story do you calculate) (.+)\?$/)) { const { a, op, b } = parts(g[0]); expect(op).toBe("÷"); return pred((o) => { const m = /^A (debt|loss|prize|gain|win|profit) of \$(\d+) is shared equally by (\d+) \w+$/.exec(o); if (!m) { expect(/^\d+ \w+ (?:have|win|lose|make|get) a \w+ of \$\d+ each$/.test(o), o).toBe(true); return false; } return Number(m[2]) * (/debt|loss/.test(m[1]) ? -1 : 1) === a && Number(m[3]) === b; }); }
  if (/deeper every minute/.test(s) && G(/(−[\d.]+) ÷ \((−[\d.]+)\) = (\d+)/)) { const [a, b, c] = g.map(num); expect(near(a / b, c) && n.some((x) => near(x, -b)) && n.filter((x) => near(x, a)).length === 2, s).toBe(true); return is(`It has moved for ${c} minutes`); }
  // several steps
  if (/^A cake needs/.test(s)) return val(n[1] - n[0] * n[2]);
  if (/ of juice and fills \d+ jugs/.test(s)) return val(n[0] - n[1] * n[2]);
  if (/^\d+ friends buy tickets for/.test(s)) return val(n[1] + n[2] / n[0]);
  if (/^A ticket costs .* friends each buy one, and they share/.test(s)) return val(n[0] + n[2] / n[1]);
  if (/^From a ribbon of .* cuts \d+ pieces|^A rope is .* cuts off \d+ pieces/.test(s)) return val((n[0] - n[1] * n[2]) / n[3]);
  if (/^\w+ runs .* on each of the 5 school days and .* on Saturday and again on Sunday/.test(s)) { expect(n[1]).toBe(5); return val(5 * n[0] + 2 * n[2]); }
  if (/^On 5 days of a week/.test(s)) { expect(n[2]).toBe(2); return val(n[0] * n[1] + n[2] * n[3]); }
  if (/^\w+ works .* hours for .* an hour and saves .* How much money is not saved/.test(s)) return val(n[0] * n[1] * (1 - n[2]));
  if (/^For one hour of work .* into the bank\. How much money is left/.test(s)) return val(n[0] * n[1] * (1 - n[2]));
  if (/^A tank (?:for|holds)/.test(s)) { expect(/full|filled/.test(s)).toBe(true); return val((n[0] * (1 - n[1])) / n[2]); }
  if (/^A box with a melon weighs|^A backpack weighs/.test(s)) return val(n[0] - n[1]);
  if (/grows .* in one week\. Then it is .* before\?$|^After growing .* before, in \w+\?$/.test(s)) return val(n[1] - n[0]);
  if (/^A trail is .* before lunch .* after lunch|wants to ride .* break, and then/.test(s)) return val(n[0] - n[1] - n[2]);
  if (/perimeter/.test(s) && /triangle/.test(s)) { const x = n[0] - n[1] - n[2], l = [n[1], n[2], x]; expect(l.every((e) => 2 * e < n[0]), `a triangle: ${s}`).toBe(true); return val(x); }
  if (/(?:jumps|reaches) .* less(?: than \w+)?, and .* (?:farther|more) than/.test(s)) { const w = [...s.matchAll(/(?<!than )\b([A-Z][a-z]+) (?:jumps|reaches)/g)].map((m) => m[1]), t = /(?:farther|more) than (\w+)\./.exec(s)![1]; expect(w.length === 3 && t === w[1] && new RegExp(`does ${w[2]} (?:jump|reach)`).test(s), s).toBe(true); return val(n[0] - n[1] + n[2]); }
  if (/^Someone takes .* out of a barrel and then pours|run out of a tank, then .* are added/.test(s)) return val(n[2] - n[1] + n[0]);
  if (/^\w+ buys .* for \$/.test(s)) return val(n[0] * n[1]);
  if (/^One kilogram of|^One pound of/.test(s)) return val(n[0] * n[1]);
  if (/cut into pieces of .* How many pieces are there/.test(s)) return val(n[0] / n[1]);
  if (/^How many pieces of .* can you cut from/.test(s)) return val(n[1] / n[0]);
  if (/rectangle of|rectangular garden/.test(s)) { expect(/area/.test(s)).toBe(true); return val(n[0] * n[1]); }
  if (/^A cyclist needs .* in one hour/.test(s)) return val(n[1] / n[0]);
  if (/ rides .* always at the same speed\..* in one hour/.test(s)) return val(n[0] / n[1]);
  if (/of paint/.test(s)) return val((n[1] / n[0]) * n[2]);
  if (/^A cook fills|^\d+ jars of/.test(s)) return val((n[0] * n[1]) / n[2]);
  return null;
}
