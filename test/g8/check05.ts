// Grade 8 Topic 5 (Analyze and Solve Systems of Linear Equations): every question's answer worked out again from its words, its
// equations and its picture, and every mistake checked to be wrong (test/math-g8.test.ts). An equation with x and y is read by
// trying numbers, a system is solved with its determinant, drawn lines are read from their dots, and a story is turned into its two
// equations here once more. Every equation in a correction is tried out with the solution. Nothing is taken from the generators.
import { expect } from "vitest";
import type { Question } from "../../src/math/course";
import type { CountPic } from "../../src/render/art-count";
import { CHAIN, clean, ev } from "./check01";
import { type Line, type P, pairs, root, sameLine, through, worked } from "./check02";

const abs = Math.abs, close = (a: number, b: number) => abs(a - b) < 1e-7;
/** ax + by = c */
type Eq = { a: number; b: number; c: number };
const eqn = (e: string, more: Record<string, number> = {}): Eq => {
  const s = e.split(" = "); expect(s.length, `an equation: ${e}`).toBe(2);
  const f = (x: number, y: number) => ev(s[0], { ...more, x, y }) - ev(s[1], { ...more, x, y }), o = f(0, 0), a = f(1, 0) - o, b = f(0, 1) - o; expect(close(f(3, -2), 3 * a - 2 * b + o), `linear: ${e}`).toBe(true); return { a, b, c: -o };
};
const fits = (e: Eq, [x, y]: P) => close(e.a * x + e.b * y, e.c);
type K = "one" | "none" | "all";
const kindOf = (e: Eq, f: Eq): K => (!close(e.a * f.b, e.b * f.a) ? "one" : close(e.a * f.c, e.c * f.a) && close(e.b * f.c, e.c * f.b) ? "all" : "none");
const solve = (e: Eq, f: Eq): P => { expect(kindOf(e, f), JSON.stringify([e, f])).toBe("one"); const d = e.a * f.b - e.b * f.a; return [(e.c * f.b - e.b * f.c) / d, (e.a * f.c - e.c * f.a) / d]; };
const ofLine = (l: Line): Eq => ({ a: -l.m, b: 1, c: l.b }), mb = (e: Eq) => ({ m: -e.a / e.b, b: e.c / e.b });
type Quad = Extract<CountPic, { kind: "quad4" }>; type Plane = Extract<CountPic, { kind: "plane" }>;
const COUNT: Record<string, K> = { None: "none", "Exactly one": "one", "Infinitely many": "all" };
const wants = (t: string): K => (/infinitely many/.test(t) ? "all" : /no solution/.test(t) ? "none" : /exactly one/.test(t) ? "one" : (expect.fail(t) as never));
const TIMES: Record<string, number> = { twice: 2, "3 times": 3, "4 times": 4, "5 times": 5, "6 times": 6 };
/** "5 more than twice", "twice", "3 less than 4 times": [times, plus] */
const rel = (t: string): P => { const m = /(?:(\d+) (?:minutes? |meters? |feet |foot )?(more|less|fewer|longer|shorter) than )?(twice|[3-6] times)/.exec(t); expect(m, t).not.toBeNull(); return [TIMES[m![3]], m![1] ? Number(m![1]) * (/more|longer/.test(m![2]) ? 1 : -1) : 0]; };

export function checkT5(q0: Question, id: string): boolean | null {
  const cl = (t: string) => clean(t), q: Question = { ...q0, question: cl(q0.question), answer: cl(q0.answer), right: cl(q0.right), wrong: q0.wrong.map((w) => ({ option: cl(w.option), text: cl(w.text) })) };
  const [s, ...ls] = q.question.split("\n"), pic = q.pic as CountPic | undefined, bad = q.wrong.map((w) => w.option), L = id.replace("/us", "").slice(3), rest = q.right.slice(q.answer.length + 1).trim();
  const pics = q0.optionPics ? new Map(Object.entries(q0.optionPics).map(([k, p]) => [clean(k), p as CountPic])) : undefined;
  const T = (t: string) => t.replace(/\$/g, ""), own = q.wrong.map((w) => w.text.replace(rest, "").trim());
  worked(T(rest)); own.forEach((t) => worked(T(t)));
  if (pics) expect([...pics.keys()].sort(), s).toEqual([q.answer, ...bad].sort());
  const pred = (f: (o: string) => boolean) => { expect(f(q.answer), `${q.question} → ${q.answer}`).toBe(true); for (const b of bad) expect(f(b), `${q.question} → ${b} is also right`).toBe(false); return true; };
  const num = (t: string) => Number(t.replace("−", "-").replace("$", "")), nums = (t: string) => [...t.matchAll(/−?\d+(?:\.\d+)?/g)].map((m) => num(m[0]));
  const val = (x: number) => { expect(Number.isFinite(x), q.question).toBe(true); return pred((o) => /^−?\$?\d+(?:\.\d+)?$/.test(o) && close(num(o), x)); };
  const lin = (n: string) => { if (!ls.length) { const m = /A: (y = .+?)(?:,| and) B: (y = .+?)(?:\.|\?)/.exec(s); expect(m, s).not.toBeNull(); return m![n === "A" ? 1 : 2]; } const l = ls.find((t) => t.startsWith(`${n}: `)); expect(l, `${n} in ${q.question}`).toBeDefined(); return l!.slice(3); };
  /** every equation of the correction is true for the solution */
  const truth = (v: Record<string, number>, t0 = rest) => {
    const t = T(t0).replace(/[.:,;?](?=\s|$)/g, " ;");
    for (const m of t.matchAll(CHAIN)) { const l = m[0].split("=").map((x) => x.trim()), at = [...new Set(m[0].match(/[a-z]/g) ?? [])]; if (/[A-Za-z]/.test(t[m.index! - 1] ?? " ") || !at.length || at.some((k) => !(k in v)) || l.some((x) => !x || /^[+×÷]|[+−×÷]$/.test(x))) continue; for (const x of l) expect(close(ev(x, v), ev(l[0], v)), `${m[0]} for ${JSON.stringify(v)} in: ${t0} (${q.question})`).toBe(true); }
  };
  /** the answer is the pair that solves both; what the corrections say about the wrong pairs is true */
  const isSol = (e: Eq, f: Eq) => {
    const p = solve(e, f); truth({ x: p[0], y: p[1] });
    q.wrong.forEach((w, i) => { const [o] = pairs(w.option); if (/^It fits A, but not B/.test(own[i])) expect(fits(e, o) && !fits(f, o), `${q.question}: ${own[i]}`).toBe(true); if (/^It fits B, but not A/.test(own[i])) expect(!fits(e, o) && fits(f, o), `${q.question}: ${own[i]}`).toBe(true); if (/^It does not even fit A/.test(own[i])) expect(fits(e, o) || fits(f, o), `${q.question}: ${own[i]}`).toBe(false); if (/are switched: x/.test(own[i])) expect([o[1], o[0]].every((v, k) => close(v, p[k])), own[i]).toBe(true); });
    return pred((o) => { const l = pairs(o); return l.length === 1 && close(l[0][0], p[0]) && close(l[0][1], p[1]); });
  };
  const quad = (p: CountPic | undefined, n: number): Line[] => { expect(p?.kind, s).toBe("quad4"); const c = p as Quad; expect(c.lns!.length, s).toBe(n); return c.lns!.map((l) => { for (const [x, y] of l.p) expect(Number.isInteger(x) && Number.isInteger(y) && abs(x) <= c.x && abs(y) <= c.y, `${s}: a dot outside the grid`).toBe(true); return through(l.p[0] as P, l.p[l.p.length - 1] as P); }); };
  const AB = (): [Eq, Eq] => [eqn(lin("A")), eqn(lin("B"))];
  const two = (o: string): [Eq, Eq] => { const l = o.split(" and "); expect(l.length, o).toBe(2); return [eqn(l[0]), eqn(l[1])]; };
  const cntP = (k: K) => pred((o) => { expect(o in COUNT || o === "Exactly two", o).toBe(true); return COUNT[o] === k; });

  if (L === "5.1.1") {
    if (/^How many (solutions does this system have|pairs \(x, y\) solve both equations)\?$/.test(s) || /How many solutions does the system have\?$/.test(s)) return cntP(kindOf(...AB()));
    if (/^(Compare the lines A and B|What do you see when you compare)/.test(s)) { const [e, f] = AB().map(mb), sm = close(e.m, f.m), sb = close(e.b, f.b); return pred((o) => { const m = /^(Same|Different) slopes? and (same )?y-intercepts?$|^(Same|Different) slopes?, (same|different) y-intercepts?$/.exec(o); expect(m, o).not.toBeNull(); const S = (m![1] ?? m![3]) === "Same", B = m![1] ? S : m![4] === "same"; return S === sm && B === sb; }); }
    if (/^(Which system has|Only one of these systems has)/.test(s)) { const k = wants(s); return pred((o) => kindOf(...two(o)) === k); }
    if (/^For which k does this system have/.test(s)) { const k = wants(s), A = eqn(lin("A")); expect(/k/.test(lin("B"))).toBe(true); return pred((o) => kindOf(A, eqn(lin("B"), { k: num(o) })) === k); }
    const m = /^A: (.+?)\. (?:With which equation B does|The system of A and B has)/.exec(s); if (m) { const k = wants(s), A = eqn(m[1]); return pred((o) => kindOf(A, eqn(o)) === k); }
  }
  if (L === "5.1.2") {
    if (/^(Is|Does the pair) \(/.test(s)) { const [p] = pairs(s), [a, b] = AB().map((e) => fits(e, p)); truth({ x: p[0], y: p[1] }, a && b ? rest : ""); return pred((o) => o === (a && b ? "Yes, it solves A and B" : a ? "No, it solves only A" : b ? "No, it solves only B" : "No, it solves neither")); }
    if (/^(Which pair is a solution of both|Test the pairs)/.test(s)) return isSol(...AB());
    if (/^(Which system has the solution|\(.+\) solves one of these systems)/.test(s)) { const [p] = pairs(s); return pred((o) => { const [e, f] = two(o); return fits(e, p) && fits(f, p); }); }
    if (/rows? A and B|table shows y for A and B/i.test(s)) { expect(pic?.kind).toBe("rtab"); const r = (pic as Extract<CountPic, { kind: "rtab" }>).rows.map((l) => l.map((v) => num(String(v)))), i = r[0].filter((_, k) => r[1][k] === r[2][k]); expect(i.length, s).toBe(1); const y = r[1][r[0].indexOf(i[0])]; return pred((o) => { const [p] = pairs(o); return p[0] === i[0] && p[1] === y; }); }
    if (/What are a and b\?$|Find a and b\.$/.test(s)) { const [[x, y]] = pairs(s); return pred((o) => { const m = /^a = (−?\d+), b = (−?\d+)$/.exec(o); expect(m, o).not.toBeNull(); const v = { a: num(m![1]), b: num(m![2]), x, y }; return ["A", "B"].every((n) => { const [l, r] = lin(n).split(" = "); return close(ev(l, v), ev(r, v)); }); }); }
    const m = /x (\w+)(?: \w+)? ?(?:and) y (\w+)/.exec(s); if (m) { const [e, f] = AB(), p = solve(e, f); truth({ x: p[0], y: p[1] }); expect(new Set([e.a, e.b])).toEqual(new Set([1])); return pred((o) => { const g = /^(\d+) (\w+), (\d+) (\w+)$/.exec(o); expect(g, o).not.toBeNull(); expect([g![2], g![4]], o).toEqual([m[1], m[2]]); return Number(g![1]) === p[0] && Number(g![3]) === p[1]; }); }
  }
  if (L === "5.2.1") {
    if (/^(The graph shows a system\. What is its|Which pair solves the system of the lines)/.test(s)) { const [a, b] = quad(pic, 2).map(ofLine); return isSol(a, b); }
    if (/^What is [xy] in the solution|Which [xy] solves it\?$/.test(s)) { const [a, b] = quad(pic, 2).map(ofLine), p = solve(a, b), i = /What is x|Which x/.test(s) ? 0 : 1; expect(pairs(rest)[0]).toEqual(p.map((v) => Math.round(v))); return val(p[i]); }
    let m = /^(?:B is|Draw B:) (y = .+?)\. /.exec(s); if (m) { const [a] = quad(pic, 1); return isSol(ofLine(a), eqn(m[1])); }
    if (pics) { const [a, b] = AB(); return pred((o) => { const l = quad(pics.get(o), 2), p = pairs(o); expect(p.length, o).toBe(4); expect(sameLine(l[0], through(p[0], p[1])) && sameLine(l[1], through(p[2], p[3])), o).toBe(true); const f = (e: Eq, k: Line) => kindOf(e, ofLine(k)) === "all"; return f(a, l[0]) && f(b, l[1]); }); }
    m = /One line is (.+?)\. (?:Which two|Through which)/.exec(s); if (m) { const e = eqn(m[1]); own.forEach((t) => { const [p] = pairs(t); expect(fits(e, p), t).toBe(false); }); return pred((o) => { const p = pairs(o); expect(p.length).toBe(2); return p.every((v) => fits(e, v)); }); }
    if (/exact solution\?$|^A: .*Which pair solves both\?$/.test(s)) { const [a, b] = AB(), l = quad(pic, 2).map(ofLine); expect([kindOf(a, l[0]), kindOf(b, l[1])], s).toEqual(["all", "all"]); for (const t of [rest, ...own]) for (const g of t.matchAll(/For x = (−?[\d.]+), A gives (−?[\d.]+) and B gives (−?[\d.]+)\./g)) expect(fits(a, [num(g[1]), num(g[2])]) && fits(b, [num(g[1]), num(g[3])]), t).toBe(true); return isSol(a, b); }
  }
  if (L === "5.2.2") {
    if (!pic) {
      const n = nums(s), A = { a: -n[1], b: 1, c: n[0] }, B = { a: -n[3], b: 1, c: n[2] }, p = solve(A, B); expect(n.length, s).toBe(4); expect(/^(Bike rental A costs \$\d+ plus \$\d+ an hour|Phone plan A costs \$\d+ a month plus|Tank A holds \d+ \w+ and gains|Truck A is \d+ \w+ from the city and drives on)/.test(s), s).toBe(true);
      expect(/\((hours, dollars|gigabytes, dollars|minutes, (liters|gallons)|hours, (kilometers|miles))\)/.test(s), s).toBe(true); return pred((o) => { const [v] = pairs(o); return close(v[0], p[0]) && close(v[1], p[1]); });
    }
    const pl = pic as Plane; expect(pl.kind).toBe("plane"); const [a, b] = pl.lns!.map((l) => { const g = through(l.p[0] as P, l.p[l.p.length - 1] as P); for (const [x, y] of l.p) { expect(close(g.m * x + g.b, y) && x >= 0 && y >= 0 && x <= pl.x * (pl.sx ?? 1) && y <= pl.y * (pl.sy ?? 1), `${s}: dots of a line`).toBe(true); } expect(l.p[0][0]).toBe(0); return g; }), p = solve(ofLine(a), ofLine(b)).map((v) => (close(v, Math.round(v)) ? Math.round(v) : v)) as P, xl = pl.xl!, yl = pl.yl!;
    expect(pl.lns!.every((l) => l.p[l.p.length - 1][0] > p[0]), `${s}: the crossing point is seen`).toBe(true);
    let m = /between A and B (?:for|after) (\d+) (\w+)\?$/.exec(s); if (m) { expect(m[2]).toBe(xl); expect(s.startsWith(`How many ${yl} are`)).toBe(true); const x = Number(m[1]), [ya, yb] = [a, b].map((e) => Number((e.m * x + e.b).toFixed(6))); expect(ya >= 0 && yb >= 0).toBe(true); expect(rest).toContain(`A reaches ${ya} and B ${yb}:`); return val(abs(ya - yb)); }
    m = /^(?:For|After) how many (\w+) (?:do|are) .*(?:cost the same|hold the same|at the same place)\?$/.exec(s); if (m) { expect(m[1]).toBe(xl); return val(p[0]); }
    m = /^How many (\w+) (?:is it when|are in each|from the city do A)/.exec(s); if (m) { expect(m[1]).toBe(yl); return val(p[1]); }
    if (/point where the lines cross tell|point on both lines/.test(s)) return pred((o) => { if (/more than A|more in shop B|liters more|gallons more|ahead of A/.test(o)) return false; const n = nums(o); if (/start/.test(o)) { expect(a.b === b.b).toBe(false); return false; } expect(n.length === 2 && /both/.test(o), o).toBe(true); return n[0] === p[0] && n[1] === p[1]; });
    if (/^(When|For which times|For how many posters|At which times)/.test(s)) { expect(/A (cost less|cheaper|hold less|nearer)|is (rental|print shop|shop) A cheaper|less (money|water) in A than|car A (nearer|behind)|A costs? less/.test(s), s).toBe(true); const left = a.b < b.b; return pred((o) => { if (/any number|All the time|exactly/.test(o)) return false; expect(nums(o)[0], o).toBe(p[0]); return /^For less than|^In the first/.test(o) === left; }); }
  }
  if (L === "5.2.3") {
    if (/How many solutions does it have\?$|the system of these lines have\?$/.test(s)) { const [a, b] = quad(pic, 2).map(ofLine), k = kindOf(a, b); if (k === "one") { const [x, y] = solve(a, b); expect(abs(x) <= 5 && abs(y) <= 3, "the lines cross in the picture").toBe(true); } return cntP(k); }
    if (pics) { const k = wants(s); return pred((o) => { const l = quad(pics.get(o), 2), p = pairs(o); expect(sameLine(l[0], through(p[0], p[1])) && sameLine(l[1], through(p[2], p[3])), o).toBe(true); const t = kindOf(ofLine(l[0]), ofLine(l[1])); if (t === "one") { const [x, y] = solve(ofLine(l[0]), ofLine(l[1])); expect(abs(x) <= 4 && abs(y) <= 4).toBe(true); } return t === k; }); }
    if (/^You graph this system|graph of this system look like/.test(s)) { const k = kindOf(...AB()); return pred((o) => o === { none: "Two parallel lines", one: "Two lines that cross once", all: "One and the same line" }[k]); }
    if (/^Which line B gives|Which line is B\?$/.test(s)) { const [a] = quad(pic, 1), k = wants(s); return pred((o) => kindOf(ofLine(a), eqn(o)) === k); }
    if (/and where\?$/.test(s)) { const [a, b] = quad(pic, 2), k = kindOf(ofLine(a), ofLine(b)); if (k === "one") { const x = solve(ofLine(a), ofLine(b))[0]; expect(abs(x)).toBeGreaterThan(5.5); expect(close(ev(/x = (\S+)\.$/.exec(rest)![1]), x), rest).toBe(true); return pred((o) => o === `One, to the ${x > 0 ? "right" : "left"} of the picture`); } return pred((o) => o === "None" && k === "none"); }
    if (/^(For which k do the lines|Line B has two points)/.test(s)) { const [a] = quad(pic, 1), m = /^\((.+), (.+)\) and \((.+), k\)$/.exec(lin("B"))!, [x0, y0, x1] = m.slice(1).map(num); return pred((o) => kindOf(ofLine(a), ofLine(through([x0, y0], [x1, num(o)]))) === "none"); }
  }
  if (L === "5.3.1") {
    if (/^(Put A into B\. Which equation|Use A to replace)/.test(s)) { const [w, e] = lin("A").split(" = "), v = w === "y" ? "x" : "y", [l, c] = lin("B").split(" = "); return pred((o) => { const [ol, oc] = o.split(" = "); return new RegExp(`^[^${w}]+$`).test(ol) && oc === c && [1.7, -2.3, 5].every((t) => close(ev(ol, { [v]: t }), ev(l, { [v]: t, [w]: ev(e, { [v]: t }) }))); }); }
    if (ls.length === 2 && /^(What is|Solve the system by substitution\. Which number is) [xy]/.test(s)) { const p = solve(...AB()); truth({ x: p[0], y: p[1] }); return val(p[/ x( in the solution of this system)?\?$/.test(s) ? 0 : 1]); }
    if (/^(Solve the system by substitution\.$|Put A into B\. What is the solution|Solve A for one letter)/.test(s)) return isSol(...AB());
    if (/without fractions/.test(s)) { const [a, b] = AB(); truth({ x: solve(a, b)[0], y: solve(a, b)[1] }); return pred((o) => { const m = /^([xy]) in ([AB])$/.exec(o)!, e = m[2] === "A" ? a : b; return abs(m[1] === "x" ? e.a : e.b) === 1; }); }
    const m = /^\w+ puts (y = .+?) into (.+?)\. /.exec(s); if (m) { const [x] = solve(eqn(m[1]), eqn(m[2])), l = ls.map((t, i) => { expect(t.startsWith(`Line ${i + 1}: `)).toBe(true); return root(t.slice(8), "x"); }); expect(l.length).toBe(4); const i = l.findIndex((t) => !close(t as number, x)); expect(i).toBeGreaterThanOrEqual(0); return pred((o) => o === `Line ${i + 1}`); }
  }
  if (L === "5.3.2") {
    const n = nums(s); let m: RegExpExecArray | null;
    if (/^(The sum of two|A camera and|A podcast|\d+ people live)/.test(s)) { const [k, d] = rel(s), S = n[0], x = (S - d) / (k + 1), big = /greater number\?|the camera cost\?|the second part take|on the large island\?/.test(s); expect(big || /smaller number\?|the case cost\?|the first part take|on the small island\?/.test(s), s).toBe(true); expect(k * x + d).toBeGreaterThan(x); truth({ x }); return val(big ? k * x + d : x); }
    if (/Which system/.test(s)) { const [k, d] = rel(s), S = n[0]; expect(/x cats and y dogs|won x and lost y|x pages on Saturday and y pages on Sunday/.test(s)).toBe(true); const y = (S - d) / (k + 1), x = S - y; return pred((o) => { const [e, f] = two(o); if (kindOf(e, f) !== "one") return false; const p = solve(e, f); return close(p[0], x) && close(p[1], y); }); }
    if (/^The perimeter/.test(s)) { const [k, d] = rel(s), w = (n[0] / 2 - d) / (k + 1), g = k * w + d; truth({ w }); return val(/length in|long is it/.test(s) ? g : (expect(/width in|wide is it/.test(s)).toBe(true), w)); }
    m = /^A \w+(?: \w+)? sells (.+?) as many ([\w ]+) at \$(\d+) as ([\w ]+) at \$(\d+)\. It takes in \$(\d+)\. (.+)$/.exec(s); if (m) { const [k] = rel(m[1]), y = Number(m[6]) / (k * Number(m[3]) + Number(m[5])); truth({ y }); return val(m[7].includes(m[2]) ? k * y : (expect(m[7]).toContain(m[4]), y)); }
    m = /^A café sells (.+?) as many small as large drinks\. A small one costs \$(\d+), a large one \$(\d+)\. It takes in \$(\d+)\. How many (small|large)/.exec(s) ?? /^A shop sold caps at \$\d+ and.*?It sold (.+?) as many caps as shirts, for \$\d+ in all\. How many (?:caps|shirts)/.exec(s);
    if (m) { const caf = s.startsWith("A café"), [k, d] = rel(m[1]), [p, r, S] = caf ? [2, 3, 4].map((i) => Number(m![i])) : [n[0], n[1], Number(/for \$(\d+) in all/.exec(s)![1])], y = (S - p * d) / (k * p + r); truth({ y }); return val(/How many (small|caps)/.test(s) ? k * y + d : y); }
    m = /^(\w+) \w+ at (\d+) \w+ an hour and (walks|hikes) at (\d+) \w+ an hour\. The trip is (\d+) \w+ long, and \1 \w+ (\d+) hours? longer than \1 \3\. How many \w+ (?:does \1 (\w+)|is the (\w+) part)\?$/.exec(s); if (m) { const [p, r, S, e] = [2, 4, 5, 6].map((i) => Number(m![i])), t = (S - p * e) / (p + r); truth({ t }); return val(/walk|hik/.test(m[7] ?? m[8]) ? r * t : p * (t + e)); }
  }
  if (L === "5.4.1") {
    const [a, b] = AB();
    if (/^(Add A and B\. Which|What is left when you add|Subtract B from A\. Which|What is left when you subtract)/.test(s)) { const g = /add/i.test(s) ? 1 : -1, w = { a: a.a + g * b.a, b: a.b + g * b.b, c: a.c + g * b.c }; expect(close(w.a * w.b, 0), s).toBe(true); return pred((o) => { const e = eqn(o); return close(e.a, w.a) && close(e.b, w.b) && close(e.c, w.c); }); }
    if (/disappear\?$|to eliminate/.test(s)) { const v = /makes x|eliminate x/.test(s) ? "a" : "b"; return pred((o) => { const m = /^Multiply ([AB]) by (\d), then (add|subtract)$/.exec(o), add = m ? m[3] === "add" : /^Add/.test(o), ka = m?.[1] === "A" ? Number(m[2]) : 1, kb = m?.[1] === "B" ? Number(m[2]) : 1; expect(m || /^(Add A and B|Subtract B from A) at once$/.test(o), o).toBeTruthy(); const left = (k: "a" | "b") => ka * a[k] + (add ? 1 : -1) * kb * b[k], t = own[bad.indexOf(o)], g = t && /^Then (−?\d*)([xy]) is left/.exec(t); if (g) expect(left(g[2] === "x" ? "a" : "b"), `${q.question} ${o}: ${t}`).toBe(g[1] === "" ? 1 : g[1] === "−" ? -1 : num(g[1])); return left(v) === 0; }); }
    if (/^What is [xy]|Which number is [xy]\?$/.test(s)) { const p = solve(a, b); truth({ x: p[0], y: p[1] }); return val(p[/What is x|number is x/.test(s) ? 0 : 1]); }
    const m = /^Multiply A by (\d) and subtract B\./.exec(s); if (m) { const t = Number(m[1]), r = t * a.c - b.c; expect(close(t * a.a, b.a) && close(t * a.b, b.b), s).toBe(true); return pred((o) => o === `0 = ${r < 0 ? "−" : ""}${abs(r)}, so ${r ? "no solution" : "infinitely many solutions"}`); }
    if (/solution\?$|^Solve the system by elimination\.$/.test(s)) return isSol(a, b);
  }
  if (L === "5.4.2") {
    const one = (t: string) => t.replace(/\bboxes\b/, "box").replace(/\bbags\b/, "bag").replace(/(muffin|coffee|notebook|pen|ticket|taco|salad|cap|T-shirt|crate)s$/, "$1"), n = nums(s);
    const buys = [...s.matchAll(/(\d+) ([A-Za-z -]+?) and (\d+) ([A-Za-z -]+?) (?:cost \$|weigh )(\d+)/g)];
    if (buys.length) {
      expect(buys.length, s).toBe(2); const [A, B] = buys, name = [one(A[2]), one(A[4])]; expect([one(B[2]), one(B[4])]).toEqual(name); const p = solve({ a: Number(A[1]), b: Number(A[3]), c: Number(A[5]) }, { a: Number(B[1]), b: Number(B[3]), c: Number(B[5]) }), at = (t: string) => { const i = name.indexOf(one(t)); expect(i, `${s}: ${t}`).toBeGreaterThanOrEqual(0); return p[i]; };
      let m = /heavier (?:is a|than a) .*/.test(s) ? /a ([a-z ]+?) (?:heavier )?than a ([a-z ]+)\?$/.exec(s) ?? null : null; if (m) return val(at(m[1].replace(/ heavier$/, "").replace(/^.* is a /, "")) - at(m[2]));
      m = /(?:How much are|What do) (\d) (.+?) and (\d) (.+?) (?:cost )?together\?$/.exec(s); if (m) return val(Number(m[1]) * at(m[2]) + Number(m[3]) * at(m[4]));
      m = /(?:How much is one|What does one) (.+?)(?: cost)?\?$/.exec(s); if (m) return val(at(m[1]));
    }
    const m = /^A (boat|plane) goes (\d+) \w+ in (\d+) hours with the (?:current|wind), and (\d+) \w+ in (\d+) hours against it\. (.+)$/.exec(s); if (m) { const p = Number(m[2]) / Number(m[3]), r = Number(m[4]) / Number(m[5]), big = /still water|plane without/.test(m[6]); truth({ x: (p + r) / 2, y: (p - r) / 2 }); return val(big ? (p + r) / 2 : (expect(/the (current|wind), in/.test(m[6])).toBe(true), (p - r) / 2)); }
    if (/^(Two numbers|Two teams|A train|A phone)/.test(s)) { const [S, d] = n, x = (S + d) / 2, big = /greater number\?|winner have\?|passengers sit\?|is the phone\?/.test(s); expect(big || /smaller number\?|other team have\?|passengers stand\?|is the charger\?/.test(s), s).toBe(true); truth({ x, y: S - x }); return val(big ? x : S - x); }
  }
  if (L === "5.4.3") {
    if (/^(Both equations tell|Which equation with x only)/.test(s)) { const [a, b] = AB(), [x] = solve(a, b); truth({ x }); return pred((o) => { const r = root(o, "x"); return typeof r === "number" && close(r, x); }); }
    let m = /What is (x [+−] y)\?/.exec(s); if (m) { const [x, y] = solve(...AB()); truth({ x, y }); return val(ev(m[1], { x, y })); }
    if (/What is k\?$/.test(s)) { const [x, y] = solve(...AB()); return pred((o) => { const k = num(o), [l, r] = lin("C").split(" = "), ok = close(ev(l, { x, y, k }), ev(r, { x, y, k })); if (ok) truth({ k }); return ok; }); }
    m = /^(Solve the system|Clear the fractions)/.exec(s); if (m) return isSol(...AB());
  }
  if (L === "5.4.4") {
    let m = /^A museum sells (\d+) tickets for \$(\d+)\. Adults pay \$(\d+), children \$(\d+)\. (.+)$/.exec(s), g: number[] | undefined, nm = ["adults", "children"];
    if (m) g = [1, 2, 3, 4].map((i) => Number(m![i])); else if ((m = /^(\d+) bikes and cars are in a garage\. A car pays \$(\d+), a bike \$(\d+), and together they pay \$(\d+)\. (.+)$/.exec(s))) { g = [1, 4, 2, 3].map((i) => Number(m![i])); nm = ["cars", "bikes"]; } else if ((m = /^A farmer packs (\d+) eggs into (\d+) boxes\. Large boxes hold (\d+) eggs, small ones (\d+)\. (.+)$/.exec(s))) { g = [2, 1, 3, 4].map((i) => Number(m![i])); nm = ["large boxes", "small boxes"]; }
    if (m && g) { const [N, S, p, r] = g, v = solve({ a: 1, b: 1, c: N }, { a: p, b: r, c: S }), t = m[5]; truth({ x: v[0], y: v[1] }); if (/system/.test(t)) { expect(t.includes(`x ${nm[0]} and y ${nm[1]}`) || t.includes(`number of ${nm[0]}, y of ${nm[1]}`), t).toBe(true); return pred((o) => { const e = two(o); if (kindOf(...e) !== "one") return false; const w = solve(...e); return close(w[0], v[0]) && close(w[1], v[1]); }); } return val(v[t.includes(nm[0]) ? 0 : (expect(t).toContain(nm[1]), 1)]); }
    if (/^The digits of a two-digit number/.test(s)) { const n = nums(s.replace("two-digit", "")); return pred((o) => { const v = Number(o), t = Math.floor(v / 10), u = v % 10; if (v < 10 || v > 99 || t + u !== n[0]) return false; if (/switch/.test(s)) return 10 * u + t - v === (/gets \d+ greater/.test(s) ? 1 : -1) * n[1]; const d = (/ greater than/.test(s) ? 1 : -1) * n[1]; return /The ones digit is/.test(s) ? u - t === d : t - u === d; }); }
    m = /mixes ([\w ]+) at \$(\d+) and ([\w ]+) at \$(\d+) a \w+\. It gets (\d+) \w+ worth \$(\d+) a \w+\. How many \w+ of ([\w ]+?) (?:are in it|does it need)\?$/.exec(s); if (m) { const [p, r, N, w] = [2, 4, 5, 6].map((i) => Number(m![i])), v = solve({ a: 1, b: 1, c: N }, { a: p, b: r, c: w * N }); truth({ x: v[0], y: v[1] }); return val(v[[m[1], m[3]].indexOf(m[7])]); }
    m = /^One \w+ has (\d+)% \w+, another one (\d+)%\. Mixed, they give (\d+) \w+ with (\d+)% \w+\. (.+)$/.exec(s); if (m) { const [p, r, N, w] = [1, 2, 3, 4].map((i) => Number(m![i])), v = solve({ a: 1, b: 1, c: N }, { a: p, b: r, c: w * N }), t = m[5], hi = /stronger/.test(t) || t.includes(`have ${p}%`); expect(p > r && (hi || /weaker/.test(t) || t.includes(`have ${r}%`)), s).toBe(true); truth({ x: v[0], y: v[1] }); return val(v[hi ? 0 : 1]); }
    m = /^A \w+ leaves at (\d+) \w+ an hour\. (\d+) hours? later, a (\w+) follows on the same way at (\d+) \w+ an hour\. (.+)$/.exec(s); if (m) { const p = Number(m[1]), h = Number(m[2]), r = Number(m[4]), t = (p * h) / (r - p); return val(/hours/.test(m[5]) ? t : (expect(/do they meet|catch it/.test(m[5])).toBe(true), r * t)); }
  }
  return null;
}
