// Grade 6 Topic 2 (Integers and Rational Numbers): every question's answer worked out again from its words, its numbers and
// its picture (number lines, four quadrants, the diagram of numbers), every mistake checked to be wrong, and every worked
// sum in a correction checked (test/math-g6.test.ts). Nothing is taken from the generators.
import { expect } from "vitest";
import type { Question } from "../../src/math/course";
import type { CountPic } from "../../src/render/art-count";

const clean = (t: string) => t.replace(/\u00a0/g, " ").replace(/(\d),(?=\d{3}(?!\d))/g, "$1");
const near = (a: number, b: number) => Math.abs(a - b) < 1e-7;
const U = "(?:\\d+ \\d+\\/\\d+|\\d+\\/\\d+|\\d+(?:\\.\\d+)?)", SN = `[+−]?\\$?${U}`, ONE = new RegExp(`^${SN}$`);
/** one number: −1 3/4, −0.25, +18, −$27 */
function num(t: string): number {
  expect(ONE.test(t), `a number: ${t}`).toBe(true);
  const s = t.startsWith("−") ? -1 : 1, x = t.replace(/^[+−]/, "").replace("$", "").split(" "), f = (p: string) => { const [a, b] = p.split("/"); return b ? Number(a) / Number(b) : Number(a); };
  return s * x.reduce((v, p) => v + f(p), 0);
}
const nums = (t: string) => (t.match(new RegExp(`[+−]?\\$?${U}`, "g")) ?? []).map(num);
/** an expression with absolute values, opposites, + − × and parentheses */
function ev(e: string): number {
  if (ONE.test(e.trim())) return num(e.trim());
  const s = e.replace(/(\d+) (\d+)\/(\d+)/g, "($1+$2/$3)").replace(/\|([^|]+)\|/g, "(Math.abs($1))").replace(/×/g, "*").replace(/−/g, "-");
  expect(/^[\d\s.+\-*/()]+$/.test(s.replace(/Math\.abs/g, "")), `an expression: ${e}`).toBe(true);
  return Function(`return (${s.replace(/-/g, " -")});`)() as number;
}
/** "a < b < c", "a > b", "a = b" */
const holds = (t: string) => { const p = t.split(/ ([<>=]) /); let ok = true; for (let i = 1; i < p.length; i += 2) { const [a, b] = [ev(p[i - 1]), ev(p[i + 1])]; ok = ok && (p[i] === "<" ? a < b - 1e-9 : p[i] === ">" ? a > b + 1e-9 : near(a, b)); } return ok && p.length > 1; };
const T = `(?:${SN}|\\|${SN}\\|)`, WORK = new RegExp(`(?<![\\d./|+−×(] ?)${T}(?: [×+−] ${T})+ = ${SN}(?![\\d/])`, "g");
const worked = (t: string) => { for (const m of t.matchAll(WORK)) { const [l, r] = m[0].split(" = "); expect(near(ev(l), num(r)), `${m[0]} in: ${t}`).toBe(true); } };
type Pt = [number, number];
const PT = new RegExp(`\\((${SN}), (${SN})\\)`, "g");
const pts = (t: string): Pt[] => [...t.matchAll(PT)].map((m) => [num(m[1]), num(m[2])]);
const eqP = (a: Pt, b: Pt) => near(a[0], b[0]) && near(a[1], b[1]);
const quad = ([x, y]: Pt) => (x > 0 && y > 0 ? "Quadrant I" : x < 0 && y > 0 ? "Quadrant II" : x < 0 && y < 0 ? "Quadrant III" : x > 0 && y < 0 ? "Quadrant IV" : "axis");
const mir = ([x, y]: Pt, a: string): Pt => (a === "x" ? [x, -y] : [-x, y]);
const DIR: Record<string, Pt> = { north: [0, 1], east: [1, 0], south: [0, -1], west: [-1, 0], up: [0, 1], right: [1, 0], down: [0, -1], left: [-1, 0] };
/** all moves of a text, added: "5 units left and 3 down", "2.5 left, 1 up" */
const moves = (t: string) => [...t.matchAll(new RegExp(`(${U})(?: units?)?(?: to the)? (north|east|south|west|up|down|left|right)\\b`, "g"))].map((m): Pt => [num(m[1]) * DIR[m[2]][0], num(m[1]) * DIR[m[2]][1]]);
const plus = (...l: Pt[]): Pt => l.reduce((a, b) => [a[0] + b[0], a[1] + b[1]], [0, 0]);
const sum = (l: number[]) => l.reduce((a, b) => a + b, 0), abs = Math.abs;
/** the best name of a quadrilateral, from its corners in order */
function shape(c: Pt[]): string {
  const v = c.map((p, i): Pt => [c[(i + 1) % 4][0] - p[0], c[(i + 1) % 4][1] - p[1]]), par = (a: Pt, b: Pt) => near(a[0] * b[1], a[1] * b[0]), rt = near(v[0][0] * v[1][0] + v[0][1] * v[1][1], 0), len = v.map(([x, y]) => x * x + y * y);
  const p1 = par(v[0], v[2]), p2 = par(v[1], v[3]); expect(c.length).toBe(4);
  if (p1 && p2) { const e = near(len[0], len[1]); return rt ? (e ? "Square" : "Rectangle") : e ? "Rhombus" : "Parallelogram"; }
  return p1 || p2 ? "Trapezoid" : "none";
}
const ring = (t: string) => { const v = num(t); return !near(v, Math.round(v)) ? 0 : v < 0 ? 1 : 2; };
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : abs(a));
const sorted = (l: number[], d = 1) => l.every((x, i) => i === 0 || (x - l[i - 1]) * d > 1e-9);

export function checkT2(q0: Question): boolean | null {
  const q: Question = { ...q0, question: clean(q0.question), answer: clean(q0.answer), right: clean(q0.right), wrong: q0.wrong.map((w) => ({ option: clean(w.option), text: clean(w.text) })) };
  const s = q.question, pic = q.pic as CountPic | undefined, bad = q.wrong.map((w) => w.option), all = [q.answer, ...bad];
  worked(q.right); q.wrong.forEach((w) => worked(w.text));
  let g: string[] | undefined;
  const G = (r: RegExp) => { const m = r.exec(s); g = m ? m.slice(1).filter((x) => x !== undefined) : undefined; return !!m; };
  const pred = (f: (o: string) => boolean) => { expect(f(q.answer), `${s} → ${q.answer}`).toBe(true); for (const b of bad) expect(f(b), `${s} → ${b} is also right`).toBe(false); return true; };
  const val = (x: number) => pred((o) => near(num(o.replace(/^\$/, "")), x));
  const pair = (p: Pt) => pred((o) => { const l = pts(o); expect(l.length, o).toBe(1); return eqP(l[0], p); });
  const is = (t: string) => { expect(q.answer, s).toBe(t); expect(bad.includes(t)).toBe(false); return true; };
  const best = (f: (o: string) => number) => { const v = all.map(f); for (const x of v.slice(1)) expect(v[0], `${s} → ${q.answer}`).toBeGreaterThan(x + 1e-9); return true; };

  // ---- number lines ----
  if (pic?.kind === "iline") {
    const e = pic.den ?? 1, P: Record<string, number> = {}; for (const [v, l] of pic.pts) P[l] = v / e;
    const L = Object.keys(P), at = (o: string) => { const l = o.replace("Point ", ""); expect(L.includes(l), `${s}: ${o}`).toBe(true); return P[l]; };
    for (const l of L) expect(abs(P[l]) <= pic.hi / e + 1e-9, s).toBe(true);
    if (/^Only 0 is written|^A and B are integers/.test(s)) { expect(pic.lab * pic.st).toBeGreaterThan(pic.hi); const f = (o: string) => (o.startsWith("The opposite of ") ? -P[o.slice(-1)] : P[o]); return best((o) => f(o) * (/greatest/.test(s) ? 1 : -1)); }
    if (G(/on the other side of 0, (twice|3 times) as far|is (twice|3 times) as far from 0, on the other side/)) return val(-P.A * (g![0] === "twice" ? 2 : 3));
    if (/in this order\. Which point is in the wrong place\?|Which point is wrong\?$/.test(s)) { const w = nums(s.replace(/^.*?(?:at|graphs) /, "").replace(/ (?:as points|, in this).*/, "")); expect(w.length, s).toBe(4); return pred((o) => !near(at(o), w["ABCD".indexOf(o.slice(-1))])); }
    if (/^Which two points show opposite|at opposite integers\. Which two/.test(s)) return pred((o) => { const [a, b] = o.split(" and "); return near(P[a], -P[b]); });
    if (/absolute value/.test(s)) {
      if (/^How much greater|What is their difference/.test(s)) { expect(abs(P.A)).toBeGreaterThan(abs(P.B)); return val(abs(P.A) - abs(P.B)); }
      if (/^(?:What is|Read point A)/.test(s)) return val(abs(P.A));
      if (G(/with the (greatest|least) absolute|has the (greatest|least) one/)) return best((o) => abs(at(o)) * (g![0] === "greatest" ? 1 : -1));
    }
    if (G(new RegExp(`Point A moves (${U}) units to the (right|left)|go (${U}) units to the (right|left)\\. Which number do you reach`))) return val(P.A + num(g![0]) * DIR[g![1]][0]);
    if (/halfway between points A and B|in the middle between points A and B/.test(s)) return val((P.A + P.B) / 2);
    if (/exactly halfway between two marks|in the middle between two marks/.test(s)) { expect(near(abs(P.A / pic.st) % 1, 0.5)).toBe(true); return val(P.A); }
    if (G(new RegExp(`(?:is at|graphs|shows) (${SN})\\?$`))) return pred((o) => near(at(o), num(g![0])));
    if (/^Which comparison do the points|Which comparison of their numbers/.test(s)) return pred((o) => { const v = nums(o); return holds(o) && v.every((x) => near(x, P.A) || near(x, P.B)); });
    if (G(/^Which (?:of these numbers|number) is (?:to the )?(left of|right of|less than|greater than)/)) return pred((o) => (/left|less/.test(g![0]) ? num(o) < P.A - 1e-9 : num(o) > P.A + 1e-9));
    if (/from greatest to least\?|starts with the greatest number/.test(s)) return pred((o) => { const v = o.split(", ").map(num); expect([...v].sort().every((x, i) => near(x, L.map((l) => P[l]).sort()[i]))).toBe(true); return sorted(v, -1); });
    if (G(new RegExp(`greater than (${SN}) and less than (${SN})\\?$|lie between (${SN}) and (${SN})\\?$`))) { const [a, b] = g!.map(num); return pred((o) => o.split(" and ").every((l) => P[l] > a && P[l] < b)); }
    if (/lies between points A and B/.test(s)) return pred((o) => num(o) > P.A + 1e-9 && num(o) < P.B - 1e-9);
    if (G(/has the (greatest|least) opposite|farthest to the (right|left)\?$/)) return best((o) => -at(o) * (/greatest|right/.test(g![0]) ? 1 : -1));
    if (/^(?:The marks do not count|Find the step|Which rational number does|Point A shows a negative|Which decimal does|Each whole is cut)/.test(s)) return val(P.A);
    return null;
  }

  // ---- the diagram ----
  if (pic?.kind === "nest") {
    const NM = ["Rational numbers", "Integers", "Whole numbers"], it = pic.items;
    if (/^Which name/.test(s)) { const k = pic.names.indexOf("?"); expect(pic.names.map((n, i) => (i === k ? NM[k] : n))).toEqual(NM); for (const [t, r] of it) expect(ring(t), t).toBe(r); const v = it.filter((t) => t[1] >= k).map((t) => num(t[0])); expect([v.some((x) => x < 0) || k === 2, v.includes(0), v.some((x) => x > 0), v.some((x) => abs(x) % 2 === 1)]).toEqual([true, true, true, true]); return is(NM[k]); }
    expect(pic.names).toEqual(NM);
    if (G(new RegExp(`does (${SN}) belong|you write (${SN}) in`))) { const k = ring(g![0]); return pred((o) => it.some(([l, r]) => `Part ${l}` === o && r === k)); }
    if (/question mark/.test(s)) { expect(it.length).toBe(1); return pred((o) => ring(o) === it[0][1]); }
    if (/wrong part|must move/.test(s)) { expect(it.filter(([t, r]) => ring(t) !== r).length).toBe(1); return pred((o) => { const x = it.find(([t]) => t === o)!; return ring(x[0]) !== x[1]; }); }
    return null;
  }

  // ---- pictures of the plane ----
  if (pic?.kind === "quad4") {
    const sc = pic.sc ?? 1, P: Record<string, Pt> = {}; for (const [x, y, l] of pic.pts) { expect(abs(x) <= 5 && abs(y) <= 3, s).toBe(true); P[l] = [x * sc, y * sc]; }
    const A = (n: string) => { const k = Object.keys(P).find((x) => x.toLowerCase() === n.toLowerCase()); expect(k, `${s}: ${n}`).toBeDefined(); return P[k!]; };
    const L = [...s.matchAll(/\bthe (park|zoo|bank|pool|lake|café|farm|shop)(?![\wé])/g)].map((m) => A(m[1])), grid = (a: Pt, b: Pt) => abs(a[0] - b[0]) + abs(a[1] - b[1]), line = (a: Pt, b: Pt) => a[0] === b[0] || a[1] === b[1];
    if (pic.loop) {
      const c = pic.loop.map(([x, y]): Pt => [x * sc, y * sc]), w = grid(c[0], c[1]), h = grid(c[1], c[2]); for (const [x, y] of pic.loop) expect(abs(x) <= 5 && abs(y) <= 3, s).toBe(true);
      if (/name/.test(s)) return is(shape(c));
      if (/is a corner of/.test(s)) return pred((o) => c.some((p) => eqP(p, pts(o)[0])));
      expect(["Square", "Rectangle"]).toContain(shape(c)); expect(line(c[0], c[1]) && line(c[1], c[2])).toBe(true);
      if (/perimeter of the figure|units is it around/.test(s)) return val(2 * (w + h));
      if (/area of the figure|square units does/.test(s)) return val(w * h);
      if (pic.note) { const k = Number(/^1 space = (\d+) (?:meters|yards)$/.exec(clean(pic.note))![1]), m = /\$(\d+) for each (square )?(?:meter|yard)\b/.exec(s)!; expect(/fence/.test(s)).toBe(!m[2]); return val(Number(m[1]) * (m[2] ? w * k * h * k : 2 * (w + h) * k)); }
      return null;
    }
    const each = /^1 space = (\d+) (?:kilometers|miles|meters|yards)$/.exec(clean(pic.note ?? "")), k = each ? Number(each[1]) : 0;
    if (G(/^Which place is at (.+)\?$|^What do you find at (.+) on this map/)) return pred((o) => eqP(A(o), pts(g![0])[0]));
    if (/^What are the coordinates of the|^Look at the numbers on the axes\. Where/.test(s)) return pair(L[0]);
    if (/^Start at the .* Where are you\?$|^From the [\wé]+ you go \d+ units? (?:up|down) .*Which place/.test(s)) return pred((o) => eqP(A(o), plus(L[0], ...moves(s))));
    if (/same [xy]-coordinate|(?:first|second) coordinate the same/.test(s)) { const i = /y-coord|second/.test(s) ? 1 : 0; return pred((o) => { const [a, b] = o.split(" and ").map(A); return near(a[i], b[i]); }); }
    if (/^How do you get from the|^You are at the [\wé]+\. Which way/.test(s)) return pred((o) => eqP(plus(L[0], ...moves(o)), L[1]));
    if (/^A new map has|^Move the origin to/.test(s)) return pair([L[1][0] - L[0][0], L[1][1] - L[0][1]]);
    if (/^North is up\. (?:You are at the|Which way leads)/.test(s)) return pred((o) => eqP(plus(L[0], ...moves(o)), L[1]));
    if (k) {
      if (/ a minute/.test(s)) { const v = Number(/(\d+) (?:meters|yards) a minute/.exec(s)![1]); return val((grid(L[0], L[1]) * k) / v); }
      if (/Which place is|Where are you\?$/.test(s)) { const d = Number(/(?:Which place is|You go) (\d+) /.exec(s)![1]); return pred((o) => line(L[0], A(o)) && near(grid(L[0], A(o)) * k, d)); }
      if (/ farther from | nearer to /.test(s)) { const [f, a, b] = L, d = (grid(f, a) - grid(f, b)) * k; return val(/farther/.test(s) ? d : -d); }
      if (/is the shortest way along|^You drive only/.test(s)) return val(grid(L[0], L[1]) * k);
      if (/A bus goes|How long is the way/.test(s)) { expect(line(L[0], L[1]) && line(L[1], L[2])).toBe(true); return val((grid(L[0], L[1]) + grid(L[1], L[2])) * k); }
      expect(line(L[0], L[1]) && L.length === 2, s).toBe(true); return val(grid(L[0], L[1]) * k);
    }
    const PL = (o: string) => P[o.replace("Point ", "")];
    if (/names point A|coordinates of point A/.test(s)) return pair(P.A);
    if (/^Which point (?:is at|graphs the ordered pair)/.test(s)) return pred((o) => eqP(PL(o), pts(s)[0]));
    if (/What went wrong\?|What is the mistake\?/.test(s)) {
      const [x, y] = pts(s)[0]; expect(eqP([x, y], P.A)).toBe(false);
      return pred((o) => { let w: Pt; if (/switched/.test(o)) w = [y, x]; else if (/1 too far across/.test(o)) w = [x + Math.sign(x), y]; else { const m = /^It went (\w+), not (\w+)$/.exec(o)!, d = DIR[m[2]]; expect(d[0] ? Math.sign(x) === d[0] : Math.sign(y) === d[1], o).toBe(true); w = d[0] ? [-x, y] : [x, -y]; } return eqP(w, P.A); });
    }
    if (/pattern: the step|From A to B and from B to C/.test(s)) { expect(near(P.B[0] - P.A[0], P.C[0] - P.B[0]) && near(P.B[1] - P.A[1], P.C[1] - P.B[1])).toBe(true); return pair([2 * P.C[0] - P.B[0], 2 * P.C[1] - P.B[1]]); }
    if (G(/reflection of point A across the ([xy])-axis|The ([xy])-axis is a mirror/)) return pred((o) => eqP(PL(o), mir(P.A, g![0])));
    if (G(/(below the x|above the x|left of the y|right of the y)-axis/)) return pred((o) => o.split(" and ").every((l) => { const [x, y] = P[l]; return [y < 0, y > 0, x < 0, x > 0][["below the x", "above the x", "left of the y", "right of the y"].indexOf(g![0])]; }));
    if (/parallelogram/.test(s)) { const D: Pt = [P.A[0] + P.C[0] - P.B[0], P.A[1] + P.C[1] - P.B[1]]; expect(shape([P.A, P.B, P.C, D])).toBe("Parallelogram"); return pair(D); }
    return null;
  }
  expect(pic, s).toBeUndefined();

  // ---- integers ----
  if (/greatest possible step|How large can the step/.test(s)) return val(nums(s.replace(/, and so must 0|with 0 for/, "")).reduce(gcd, 0));
  if (G(new RegExp(`^If \\w = (${SN}), what is −\\w\\?|^The value of \\w is (${SN})\\. What is the value of −`))) return val(-num(g![0]));
  if (G(/^What is ([−(]+\d+\)*)\?$|^Write (.+) as one integer/)) return val(ev(g![0]));
  if (G(new RegExp(`changes by (${SN}) \\w+\\. Which`))) return pred((o) => near(num(o.split(" ")[0]), -num(g![0])));
  if (G(/^The integer \w is (less|greater) than 0\.|^You only know that \w is a (negative|positive) integer/)) { const x: number = /less|neg/.test(g![0]) ? -5 : 5; return pred((o) => { const m = /^It is (?:(greater|less) than (0|\w)|0)$/.exec(o)!; expect(m, o).not.toBeNull(); const y = m[2] === "0" ? 0 : x; return m[1] ? (m[1] === "less" ? -x < y : -x > y) : x === 0; }); }
  if (G(/(\d+) (greater|less) than its opposite/)) return val((Number(g![0]) / 2) * (g![1] === "greater" ? 1 : -1));
  if (/^Which statement about the three integers|^The same three integers/.test(s)) return pred(holds);
  if (/^Which list (?:goes from the greatest integer|starts with the greatest integer)/.test(s)) return pred((o) => sorted(o.split(", ").map(num), -1));
  if (G(/from (least to greatest|greatest to least): (.+)\. Which one is (\w+)\?$/)) { const v = g![1].split(", ").map(num).sort((a, b) => (a - b) * (g![0] === "least to greatest" ? 1 : -1)); return val(v[["first", "second", "third", "fourth", "fifth"].indexOf(g![2])]); }
  if (G(/(−?\d+) < n < (−?\d+)/)) { let c = 0; for (let n = num(g![0]) + 1; n < num(g![1]); n++) c++; return val(c); }
  if (G(/Its tens digit is (\d), and it is (less|greater) than (−\d+)|between (−\d+) and (−\d+) is (less|greater) than (−\d+)/)) {
    const [t, w, v] = g!.length === 3 ? [Number(g![0]), g![1], num(g![2])] : [-num(g![1]) / 10 + 0.1, g![2], num(g![3])], d = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => (w === "less" ? -(Math.round(t * 10) + x) < v : -(Math.round(t * 10) + x) > v));
    if (g!.length === 4) expect(num(g![0])).toBe(num(g![1]) - 11);
    return is(`${d[0]} to ${d[d.length - 1]}`);
  }
  if (G(/^(?:Which situation does|For which situation do you write) ([+−])(\d+)/)) return pred((o) => { expect(o.startsWith(`${g![1]} `), o).toBe(true); const n = /taken out|lost|below|down|before|back/.test(o), p = /paid into|won|above|up|after|in front/.test(o); expect(n !== p, o).toBe(true); return n === (g![0] === "−"); });
  if (/back at 0\?|Which moves end at 0/.test(s)) return pred((o) => eqP(plus(...moves(o)), [0, 0]) && moves(o).length === 3);
  if (/written as 0(?:\.|, and)|writes \d+ jumps a minute as 0/.test(s)) { const n = nums(s).filter((x) => x); expect(n.length, s).toBe(2); return val(n[1] - n[0]); }
  if (/this goal as 0|the plan as 0/.test(s)) { const n = nums(s).filter((x) => x); expect(n.length, s).toBe(2); return val(n[0] + n[1]); }
  if (/^A bookstore writes the changes|^People get off/.test(s)) { const n = nums(s.split(":")[1]); expect(n.length).toBe(4); return is(`${abs(sum(n))} ${sum(n) < 0 ? "fewer" : "more"}`); }
  if (/London/.test(s)) { const n = nums(s); expect(n.length).toBe(2); return val(n[1] - n[0]); }

  // ---- rational numbers ----
  if (G(new RegExp(`two integers does (${SN}) lie|^You graph (${SN})\\. Between`))) { const v = num(g![0]); return pred((o) => { const [a, b] = o.split(" and ").map(num); expect(b - a).toBe(1); return a < v && v < b; }); }
  if (G(new RegExp(`^Compare (${SN}) and (${SN})\\. Which|^Which is true about (${SN}) and (${SN})\\?`))) return pred(holds);
  if (G(/^(?:Which of these numbers is|Find) the (greatest|least)(?: number)?: (.+)[?.]$/)) { const v = g![1].split(", ").map(num); return val(g![0] === "greatest" ? Math.max(...v) : Math.min(...v)); }
  if (G(/in order\)? from least to greatest: (.+)\.$|^Order these numbers from least to greatest: (.+)\.$/)) { const v = g![0].split(", "); return pred((o) => { const l = o.split(", "); expect([...l].sort()).toEqual([...v].sort()); return sorted(l.map(num)); }); }
  if (G(new RegExp(`^Which number is greater than (${SN}) and less than (${SN})\\?|^Which number lies between (${SN}) and (${SN}) on|warmer than (${SN}) degrees and colder than (${SN}) degrees|kept between (${SN}) and (${SN}) degrees`))) { const [a, b] = g!.map(num); expect(a).toBeLessThan(b); return pred((o) => num(o) > a && num(o) < b); }
  if (G(/−x\/(\d+) ([<>]) −(\d+)\/(\d+)/)) { const [m, , p, n] = g!.map(Number), ok = [...Array(200).keys()].filter((x) => (g![1] === "<" ? x * n > p * m : x * n < p * m)); expect(/least|small/.test(s)).toBe(g![1] === "<"); return val(g![1] === "<" ? ok[0] : ok[ok.length - 1]); }
  if (G(/is (second|third) from the (left|right): (.+)\?$/)) { const v = g![2].split(", ").map(num).sort((a, b) => (a - b) * (g![1] === "left" ? 1 : -1)); return val(v[g![0] === "second" ? 1 : 2]); }
  if (G(/which of these names fit (.+)\?$|rational number belong to (.+)\?$/)) return is(["Only rational number", "Integer and rational number", "All three names"][ring(g![0])]);
  if (/^Which statement about the kinds of numbers|^Think of the three boxes/.test(s)) {
    const R: Record<string, number> = { whole: 2, integer: 1, integers: 1, rational: 0 };
    return pred((o) => { const m = /^(Every|No|Some) (whole|integer|rational)(?: numbers?)? (?:is|are not) an? (whole|integer|rational)|^Some rational numbers are not (integers)$/.exec(o)!; expect(m, o).not.toBeNull(); if (m[4]) return true; const [a, b] = [R[m[2]], R[m[3]]]; return m[1] === "Every" ? a >= b : false; });
  }
  if (G(/^How many of these numbers are (whole numbers|integers): (.+)\?$|^Count the (whole numbers|integers) among these numbers: (.+)\. How many/)) return val(g![1].split(", ").filter((t) => ring(t) >= (g![0] === "integers" ? 1 : 2)).length);
  const who = [...s.matchAll(new RegExp(`\\b([A-Z][a-z]*) (${SN})`, "g"))].map((m): [string, number] => [m[1], num(m[2])]), W = (o: string) => { const x = who.find((w) => w[0] === o); expect(x, `${s}: ${o}`).toBeDefined(); return x![1]; };
  if (/divers/.test(s) && G(/Who is (deepest|nearest to the surface)\?/)) { expect(who.length).toBe(4); return best((o) => W(o) * (g![0] === "deepest" ? -1 : 1)); }
  if (G(/Which night was the (coldest|warmest)\?/)) return best((o) => W(o) * (g![0] === "coldest" ? -1 : 1));
  if (/Who was the fastest\?/.test(s)) return best((o) => -W(o));
  if (/from the highest to the lowest\?/.test(s)) return pred((o) => { const l = o.split(", "); expect(l.length).toBe(4); return sorted(l.map(W), -1); });
  if (G(/was the (greatest|smallest) loss\?/)) return best((o) => (W(o) > 0 ? -1e6 : W(o) * (g![0] === "greatest" ? -1 : 1)));
  if (/largest debt/.test(s)) return best((o) => -W(o));

  // ---- absolute values ----
  if (G(/^What does \|(−\d+)\| tell you|on the number line is \|(−\d+)\|\?/)) { const v = abs(num(g![0])); return pred((o) => { const [a, b] = nums(o); return near(abs(a - b), v); }); }
  const solve = (f: (x: number) => boolean) => pred((o) => { const v = nums(o), only = o.startsWith("Only"); return v.every(f) && v.every((x) => v.some((y) => near(y, -x))) && !only; });
  if (G(new RegExp(`^The absolute value of a number is (${U})\\.|^\\|x\\| = (${U})\\. Which values`))) return solve((x) => near(abs(x), num(g![0])));
  if (/^Which statement about absolute values|^Which of these is true for absolute/.test(s)) return pred((o) => { const v = nums(o); if (/have the same one$/.test(o)) return v.length ? near(abs(v[0]), abs(v[1])) : /^Opposite numbers/.test(o); if (v.length === 2 && !/^Only/.test(o)) return abs(v[0]) > abs(v[1]); return /never less than 0|^Only 0 has/.test(o); });
  if (G(/^\|x\| ([+−]) (\d+) = (\d+)\.|^Which numbers make \|x\| ([+−]) (\d+) = (\d+) true/)) return solve((x) => near(abs(x) + (g![0] === "+" ? 1 : -1) * Number(g![1]), Number(g![2])));
  if (G(/^Find the absolute value of (.+)\.$/)) return val(abs(num(g![0])));
  if (G(/^(?:What is|Find the value of|Find the value:|What is the value of|Work out) ([^a-z]*\|[^a-z]*\|)(?:\?|\.)(?: Which number is it\?)?$/)) return val(ev(g![0]));
  if (/^The surface of the sea is 0|^A mine begins/.test(s)) return val(abs(nums(s).find((x) => x < 0)!));
  if (/^A bird flies|^A crane lifts/.test(s)) { const n = nums(s); expect(n.length === 2 && n[0] * n[1] < 0).toBe(true); return val(abs(n[0] - n[1])); }
  if (/^A diver is at|^A cave has/.test(s)) { const n = nums(s); expect(n.length === 2 && n[0] < 0 && n[1] < n[0]).toBe(true); return val(n[0] - n[1]); }
  if (/^A robot drives|^A drone changes/.test(s)) { const n = nums(s); expect(n.length).toBe(3); return val(sum(n.map(abs))); }
  if (G(/(farthest from|nearest to|worst|best)(?: the right weight)?\?$/) && /right weight/.test(s)) return best((o) => abs(num(o.replace("The sack with ", ""))) * (/far|worst/.test(g![0]) ? 1 : -1));
  if (/^Which comparison with absolute values|their absolute values\. Which is true/.test(s)) return pred(holds);
  if (G(/\|x\| ([<>]) (\d+)(?: true\?$|\. Which of these numbers)/) && !/How many|< \|x\|/.test(s)) return pred((o) => (g![0] === "<" ? abs(num(o)) < Number(g![1]) : abs(num(o)) > Number(g![1])));
  if (/from least to greatest/.test(s) && /\|/.test(s)) return pred((o) => sorted(o.split(", ").map(ev)));
  if (G(new RegExp(`x is (less|more) than (${U}) (?:units from|degrees away from) 0`))) return is(`|x| ${g![0] === "less" ? "<" : ">"} ${g![1]}`);
  if (G(/^How many integers x make \|x\| < (\d+)|absolute value less than (\d+)\. How many/)) { let c = 0; for (let x = -99; x < 100; x++) if (abs(x) < Number(g![0])) c++; return val(c); }
  if (G(/make (\d+) < \|x\| < (\d+) true|greater than (\d+) and less than (\d+)\. Which integers fit/)) { const l: number[] = []; for (let x = -99; x < 100; x++) if (abs(x) > Number(g![0]) && abs(x) < Number(g![1])) l.push(x); return pred((o) => o.split(", ").map(num).join() === l.join()); }

  // ---- the plane without a picture ----
  const p = pts(s);
  if (/^You start at \(0, 0\) and want to graph|^How do you get from the origin to/.test(s)) return pred((o) => eqP(plus(...moves(o)), p[p.length - 1]));
  if (G(/(?:is|lies) on the ([xy])-axis, (above|below|right of|left of) the origin/)) return pred((o) => { const [x, y] = pts(o)[0]; return { above: x === 0 && y > 0, below: x === 0 && y < 0, "right of": y === 0 && x > 0, "left of": y === 0 && x < 0 }[g![1]]!; });
  if (G(/across the ([xy])-axis, and then the image across the ([xy])-axis|across the ([xy])-axis and then across the ([xy])-axis/)) { expect(g![0]).not.toBe(g![1]); return pair(mir(mir(p[0], g![0]), g![1])); }
  if (G(/stays in its place when it is reflected across the ([xy])-axis|^Reflect each point across the ([xy])-axis/)) return pred((o) => eqP(pts(o)[0], mir(pts(o)[0], g![0])));
  if (G(/across the ([xy])-axis\. How many units are the point|mirror image across the ([xy])-axis, in units/)) { const m = mir(p[0], g![0]); return val(abs(m[0] - p[0][0]) + abs(m[1] - p[0][1])); }
  if (G(/across the ([xy])-axis\. Where is its image|across the ([xy])-axis\?$/) && p.length === 1) return pair(mir(p[0], g![0]));
  if (/^What takes the point|lands on/.test(s)) { const f: Record<string, boolean> = { "A reflection across the x-axis": eqP(mir(p[0], "x"), p[1]), "A reflection across the y-axis": eqP(mir(p[0], "y"), p[1]), "Reflections across both axes": eqP([-p[0][0], -p[0][1]], p[1]) }; f["No reflection across an axis"] = !Object.values(f).some(Boolean); return pred((o) => f[o]); }
  if (/^Look at the signs of|^Which quadrant does the point/.test(s)) return is(quad(p[0]));
  if (G(/lies in (Quadrant \w+)\?$|are not in (Quadrant \w+)\. Which one is/)) return pred((o) => quad(pts(o)[0]) === g![0]);
  if (G(/(have the same sign|have different signs|The x-coordinate is negative|The x-coordinate is positive|The y-coordinate is negative|The y-coordinate is positive)\. (?:In which|Where)/)) {
    const ok = ([x, y]: Pt) => ({ "have the same sign": x === y, "have different signs": x !== y, "The x-coordinate is negative": x < 0, "The x-coordinate is positive": x > 0, "The y-coordinate is negative": y < 0, "The y-coordinate is positive": y > 0 })[g![0]]!;
    return is(`In ${([[1, 1], [-1, 1], [-1, -1], [1, -1]] as Pt[]).filter(ok).map((x) => quad(x).slice(9)).join(" or ")}`);
  }
  if (/^Where does the point .* lie\?$|^You graph .*Where is the point/.test(s)) { expect(near(p[0][0] * p[0][1], 0)).toBe(true); return is(p[0][0] === 0 ? "On the y-axis" : "On the x-axis"); }
  if (G(/\(a, b\)(?: is| lies) in (Quadrant \w+)\. (?:In which quadrant is|Where does) (\S+, \S+?\))/)) { const [a, b] = ([[3, 2], [-3, 2], [-3, -2], [3, -2]] as Pt[]).find((x) => quad(x) === g![0])!, v = g![1].replace(/[()]/g, "").split(", ").map((t) => (t.startsWith("−") ? -1 : 1) * (t.endsWith("a") ? a : b)); return is(quad([v[0], v[1]])); }
  if (/In which quadrant (?:do you stop|is it now)\?/.test(s)) { const e = plus(p[0], ...moves(s)); expect(moves(s).length).toBe(2); return is(quad(e)); }
  if (G(/^Which part of the coordinate plane has all points with the ([xy])-coordinate 0/)) return is(g![0] === "x" ? "The y-axis" : "The x-axis");
  if (/^Where do the two axes/.test(s)) return is("At the origin");
  if (/^What is the point \(0, 0\) called/.test(s)) return is("The origin");
  if (/^Which number line .* goes up and down/.test(s)) return is("The y-axis");
  if (/^Which number line .* goes left and right/.test(s)) return is("The x-axis");
  if (/^What is one of the four parts/.test(s)) return is("A quadrant");
  if (p.length === 1 && G(/from the ([xy])-axis(?:\?$|, in units\?$)/)) return val(abs(p[0][g![0] === "x" ? 1 : 0]));
  if (G(/(vertical|horizontal) line (?:as|through)/)) return pred((o) => { const [x] = pts(o); const i = g![0] === "vertical" ? 0 : 1; return near(x[i], p[0][i]); });
  if (G(new RegExp(`in (Quadrant \\w+)(?: is|,) (${U}) units? from the ([xy])-axis and (${U}) units? from the ([xy])-axis`))) return pred((o) => { const [x, y] = pts(o)[0], d: Record<string, number> = { x: abs(y), y: abs(x) }; return quad([x, y]) === g![0] && near(d[g![2]], num(g![1])) && near(d[g![4]], num(g![3])); });
  if (G(new RegExp(`([xy])-coordinate (?:is )?(${SN})(?: is graphed|\\. What do you see)`))) { const v = num(g![1]); return is(g![0] === "y" ? `A horizontal line ${v < 0 ? "below" : "above"} the x-axis` : `A vertical line to the ${v < 0 ? "left" : "right"} of the y-axis`); }

  // ---- distances ----
  const dist = (a: Pt, b: Pt) => { expect(near(a[0], b[0]) || near(a[1], b[1]), s).toBe(true); return abs(a[0] - b[0]) + abs(a[1] - b[1]); };
  if (/^What is the distance between|^How many units apart are the points|^Find the distance between|on one line\. How long is|^How many units is it from \(|What is their distance in units/.test(s)) return val(dist(p[0], p[1]));
  if (G(/^Which point is exactly (\d+) units from|^From \S+ \S+ you go (\d+) units straight/)) return pred((o) => { const [e] = pts(o); return near(Math.hypot(e[0] - p[0][0], e[1] - p[0][1]), Number(g![0])); });
  if (/\(x, |, y\)/.test(s)) {
    const v = /, y\)/.test(s), i = v ? 1 : 0, c = v ? num(/\((−?\d+), y\)/.exec(s)![1]) : num(/\(x, (−?\d+)\)/.exec(s)![1]), d = Number(/(?:are|it is) (\d+) units/.exec(s)![1]), up = /is greater than|units up|to the right/.test(s); expect(p[0][1 - i]).toBe(c); expect(up !== /is less than|units down|to the left/.test(s)).toBe(true);
    return val(p[0][i] + (up ? d : -d));
  }
  if (/Which expression (?:gives the distance|is right)/.test(s)) return pred((o) => near(ev(o), dist(p[0], p[1])));

  // ---- directions ----
  if (/look (?:north|south|east|west)\. Go|faces (?:north|south|east|west)\./.test(s)) { const D = ["north", "east", "south", "west"], i = D.indexOf(/(?:look|faces) (\w+)/.exec(s)![1]), j = (i + (/turns? right/.test(s) ? 1 : 3)) % 4, n = [...s.matchAll(/(\d+) units/g)].map((m) => Number(m[1])); expect(n.length).toBe(2); return pair(plus(p[0], [DIR[D[i]][0] * n[0], DIR[D[i]][1] * n[0]], [DIR[D[j]][0] * n[1], DIR[D[j]][1] * n[1]])); }
  if (/back to the start\?$|back to its harbor/.test(s)) return pred((o) => eqP(plus(...moves(s), ...moves(o)), [0, 0]));
  if (/Where did you start\?|Where was it at first\?/.test(s)) { const m = plus(...moves(s)); return pair([p[0][0] - m[0], p[0][1] - m[1]]); }
  if (/^North is up\. (?:You start at|A ship sails|A drone flies|From )/.test(s)) { expect(p.length).toBe(1); return pair(plus(p[0], ...moves(s))); }

  // ---- figures from their corners ----
  if (/^The corners of a quadrilateral|^Connect /.test(s)) { expect(p.length).toBe(4); return is(shape(p)); }
  if (/is another corner\?$|is one of the other corners\?$/.test(s) && /rectangle/.test(s)) return pred((o) => { const [e] = pts(o); return eqP(e, [p[0][0], p[1][1]]) || eqP(e, [p[1][0], p[0][1]]); });
  if (G(/(?:other two are|square lies) (below|above)/)) { const d = dist(p[0], p[1]) * (g![0] === "below" ? -1 : 1); return pred((o) => { const [e] = pts(o); return p.some((x) => eqP(e, [x[0], x[1] + d])); }); }
  if (/y-coordinate (?:of its lower corners|do the lower corners)/.test(s)) { const w = dist(p[0], p[1]), a = /area(?: is| of) (\d+)/.exec(s), m = /perimeter(?: is| of) (\d+)/.exec(s), h = a ? Number(a[1]) / w : Number(m![1]) / 2 - w; expect(h).toBeGreaterThan(0); return val(p[0][1] - h); }
  if (/corners/.test(s) && (p.length === 4 || p.length === 2)) { if (p.length === 4) expect(["Square", "Rectangle"]).toContain(shape(p)); const x = p.map((e) => e[0]), y = p.map((e) => e[1]), w = Math.max(...x) - Math.min(...x), h = Math.max(...y) - Math.min(...y); return val(/area/.test(s) ? w * h : 2 * (w + h)); }
  return null;
}
