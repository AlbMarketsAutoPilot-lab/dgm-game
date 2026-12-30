// Grade 6 Topic 4 (Represent and Solve Equations and Inequalities): every question's answer worked out again from its words,
// its numbers and its picture (balance, bars, number line, table, graph), every mistake checked to be wrong, and every worked
// line in a correction checked (test/math-g6.test.ts). Nothing is taken from the generators: an equation is solved here by
// trying two values, the stories are read by their own list, and an equation of two variables is tested in all its pairs.
import { expect } from "vitest";
import type { Question } from "../../src/math/course";
import type { CountPic } from "../../src/render/art-count";
import { clean, ev, letters, near, runs, worked } from "./check03";

const N1 = "(?:\\d+ \\d+\\/\\d+|\\d+\\/\\d+|\\d+(?:\\.\\d+)?)", num = (t: string) => { const m = new RegExp(`^(−?)\\$?(${N1})$`).exec(t.trim()); return m ? (m[1] ? -1 : 1) * ev(m[2]) : NaN; };
const all = (t: string) => (t.match(new RegExp(`−?${N1}`, "g")) ?? []).map(num);
/** the solution of an equation with one letter */
function solve(eq: string): number {
  const [a, b] = eq.replace(/___/g, " z ").split(" = "), l = letters(eq.replace(/___/g, " z ")); expect(l.length, `one letter: ${eq}`).toBe(1);
  const f = (x: number) => ev(a, { [l[0]]: x }) - ev(b, { [l[0]]: x }), p = f(1), q = f(2); expect(p === q, `it can be solved: ${eq}`).toBe(false);
  return 1 - p / (q - p);
}
type Story = [RegExp, (a: number, b: number, c: number) => number];
const Q = `(${N1})`, R = (t: string) => new RegExp(t.replace(/#/g, Q));
const add = (a: number, b: number) => a + b, sub = (a: number, b: number) => a - b, bus = (a: number, b: number) => b - a, mul = (a: number, b: number) => a * b, div = (a: number, b: number) => a / b, vid = (a: number, b: number) => b / a;
const STORIES: Story[] = [
  [R("has read # pages of a book with # pages"), bus], [R("spends \\$# on a bike and has \\$# left"), add], [R("A stadium has # seats\\. That is # more than an arena"), sub], [R("sells # tickets for Friday, # fewer than for Sunday"), add],
  [R("gets # new views today and has # views now"), bus], [R("^# fans leave a game early, and # fans stay"), add], [R("needs # points for the next level and has # points so far"), sub], [R("^A library lends out # books and still has # books"), add],
  [R("A choir has # singers\\. # of them are adults"), sub], [R("A garage has # parking spaces, and # of them are taken"), sub], [R("A bakery sells # of its rolls and has # rolls left"), add], [R("A museum gives # of its paintings away and keeps #"), add],
  [R("^# buses carry the same number of students, # students in all"), vid], [R("equally among # bracelets\\. Each bracelet gets # beads"), mul], [R("prints # pages every minute\\. It has to print # pages"), vid], [R("equally among its # players\\. Each player gets \\$#"), mul],
  [R("^# runners start in a marathon\\. That is # times as many as in the fun run"), div], [R("cartons of # eggs and fills # cartons"), mul], [R("A theater has # equal rows and # seats in all"), vid], [R("into # equal strips\\. Each strip has # stickers"), mul],
  [R("^# equal tables seat # guests"), vid], [R("has \\$# after # weeks"), div], [R("photos fill # pages, with # photos on each page"), mul], [R("^# friends share the price of a gift equally\\. Each of them pays \\$#"), mul],
  [R("lends out # books in the morning and # in the afternoon\\. In the evening, # books are on the shelves\\. How many were there before"), (a, b, c) => a + b + c], [R("scores # points in the second round and # in the third, and has # points then\\. How many points did \\w+ have after the first"), (a, b, c) => c - a - b], [R("# are sold on Saturday and # on Sunday\\. Then # tickets are left\\. How many tickets were on the roll"), (a, b, c) => a + b + c],
  [R("^# classes each send # teams .* There are # players in all\\. How many players are in each team"), (a, b, c) => c / (a * b)], [R("boxes of #, and puts # boxes in each carton\\. The pencils fill # cartons\\. How many pencils"), (a, b, c) => a * b * c], [R("every day, # days a week\\. After # weeks, that is # minutes\\. How many minutes is it every day"), (a, b, c) => c / (a * b)],
  [R("A board is # \\w+ long\\. After \\w+ cuts off a piece, # \\w+ are left\\. How many \\w+ long is the piece"), sub], [R("has hiked # \\w+ of a trail and still has # \\w+ to go\\. How many \\w+ long is the trail"), add], [R("on each of # days, # \\w+ in all\\. How many \\w+ is that every day"), vid], [R("fills # bowls with # \\w+ of soup each, and the pot is empty"), mul],
  [R("A tank is # full\\. There are # \\w+ of water in it\\. How many \\w+ does the full tank hold"), vid], [R("A bag of rice weighs # \\w+\\. \\w+ takes out # \\w+ for a party"), sub], [R("One large cake needs # \\w+ of flour\\. A baker uses # \\w+\\. How many cakes"), vid], [R("A ribbon gets # \\w+ shorter when \\w+ cuts it\\. Then it is # \\w+ long\\. How many \\w+ long was it before"), add],
];
const story = (s: string): number | undefined => { for (const [r, f] of STORIES) { const m = r.exec(s); if (m) return f(ev(m[1]), ev(m[2]), m[3] ? ev(m[3]) : NaN); } return undefined; };
// ---- inequalities ----
type Iq = { up: boolean; open: boolean; n: number };
const iqs = (t: string): Iq[] => [...t.matchAll(/(?:([a-z]) ([<>≤≥]) (−?[\d.]+)(?!\d))|(?:(−?[\d.]+) ([<>≤≥]) ([a-z])(?![a-z]))/g)].map((m) => (m[1] ? { up: />|≥/.test(m[2]), open: /[<>]/.test(m[2]), n: num(m[3].replace(/\.$/, "")) } : { up: /<|≤/.test(m[5]), open: /[<>]/.test(m[5]), n: num(m[4]) }));
const fits = (i: Iq, x: number) => (x === i.n ? !i.open : i.up ? x > i.n : x < i.n);
const sameI = (a: Iq, b: Iq) => a.up === b.up && a.open === b.open && near(a.n, b.n);
const rayI = (p: CountPic | undefined): Iq => { if (p?.kind !== "ray") throw new Error("a graph of an inequality"); expect(p.at > p.lo && p.at < p.hi).toBe(true); return { up: p.dir > 0, open: p.open, n: p.at / (p.den ?? 1) }; };
/** a rule in words as an inequality */
function rule(t: string): Iq {
  const m = /with (\d+) or more/.exec(t); if (m) return { up: true, open: false, n: Number(m[1]) };
  const hit = [...t.matchAll(/(at least|no less than|no fewer than|at most|no more than|more than|warmer than|over|less than|fewer than|below|under) \$?(−?\d+)/gi)]; expect(hit.length, `one rule in: ${t}`).toBe(1);
  const w = hit[0][1].toLowerCase(); return { up: /at least|no less|no fewer|^more|warmer|over/.test(w), open: !/^no |^at /.test(w), n: num(hit[0][2]) };
}
const textI = (t: string): Iq => { const m = /^(Open|Closed) circle at (−?[\d.]+), arrow to the (right|left)$/.exec(t)!; expect(m, t).not.toBeNull(); return { up: m[3] === "right", open: m[1] === "Open", n: num(m[2]) }; };
// ---- two variables ----
type XY = [number, number];
/** is an equation "y = 3x + 2" true for these values? */
const holds = (eq: string, v: Record<string, number>) => { const [a, b] = eq.split(" = "); for (const c of letters(eq)) expect(c in v, `${c} in ${eq}`).toBe(true); return near(ev(a, v), ev(b, v)); };
const pts = (t: string): XY[] => [...t.matchAll(/\((\d+), (\d+)\)/g)].map((m) => [Number(m[1]), Number(m[2])]);
const plane = (p: CountPic | undefined) => { if (p?.kind !== "plane") throw new Error("a graph"); const [sx, sy] = [p.sx ?? 1, p.sy ?? 1]; for (const l of p.lns ?? []) for (const [x, y] of l.p) expect(x % sx === 0 && y % sy === 0 && x <= p.x * sx && y <= p.y * sy && x >= 0 && y >= 0, `(${x}, ${y}) on the grid`).toBe(true); return p; };
/** the line of a graph: y for any x */
const line = (p: XY[]) => { const [a, b] = p, k = (b[1] - a[1]) / (b[0] - a[0]); for (const [x, y] of p) expect(near(y, a[1] + k * (x - a[0])), "points in one line").toBe(true); return { k, b: a[1] - k * a[0], y: (x: number) => a[1] + k * (x - a[0]) }; };
const PRS: [RegExp, string, string, string][] = [
  [/Every ticket costs \$(\d+)/, "the number of tickets", "the total cost", "the price of one ticket"], [/earns \$(\d+) for every hour/, "the number of hours", "the money earned", "the pay for one hour"], [/There are (\d+) pencils in every box/, "the number of boxes", "the number of all pencils", "the number of pencils in one box"],
  [/prints (\d+) pages every minute/, "the number of minutes", "the number of printed pages", "the pages printed in one minute"], [/with (\d+) chairs in every row/, "the number of rows", "the number of all chairs", "the number of chairs in one row"], [/gets \$(\d+) for every car/, "the number of cars", "the money raised", "the price for one car"], [/gets (\d+) points for every win/, "the number of wins", "the number of points", "the points for one win"],
];
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const prOf = (s: string) => PRS.find(([r, i, d]) => r.test(s) || (s.includes(i) && s.includes(d)))!;
/** the equation of a story with two letters: y for x */
const TWO: [RegExp, (n: number[], x: number) => number][] = [
  ...PRS.map(([r]): [RegExp, (n: number[], x: number) => number] => [r, (n, x) => n[0] * x]),
  [/adds \$(\d+) for shipping/, (n, x) => x + n[0]], [/is (\d+) years younger/, (n, x) => x - n[0]], [/costs \$(\d+) less/, (n, x) => x - n[0]], [/scores (\d+) points more than the computer/, (n, x) => x + n[0]],
  [/^(\d+) friends share every bill/, (n, x) => x / n[0]], [/into boxes of (\d+)/, (n, x) => x / n[0]], [/with every (\d+) children/, (n, x) => x / n[0]],
  [/costs \$(\d+), and every ride costs \$(\d+)/, (n, x) => n[0] + n[1] * x], [/has \$(\d+) and saves \$(\d+) every week/, (n, x) => n[0] + n[1] * x], [/takes \$(\d+) once and then \$(\d+) for every visit/, (n, x) => n[0] + n[1] * x],
  [/has (\d+) pages, and \w+ reads (\d+) pages every day/, (n, x) => n[0] - n[1] * x], [/are \$(\d+) on a gift card, and every snack costs \$(\d+)/, (n, x) => n[0] - n[1] * x], [/has (\d+) sheets of paper and uses (\d+) sheets/, (n, x) => n[0] - n[1] * x],
];
const XYL: [RegExp, string, string][] = [[/order of p dollars. Let c/, "p", "c"], [/Let n be \w+'s age and s/, "n", "s"], [/Let p be the old price and n/, "p", "n"], [/Let c be the computer's points and s/, "c", "s"], [/Let b be the bill and p/, "b", "p"], [/Let n be the number of balls and b/, "n", "b"], [/Let c be the number of children and a/, "c", "a"], [/Let ([a-z]) be the number of [\w ]+ and ([a-z]) the /, "", ""]];
const two = (s: string) => { const t = TWO.find(([r]) => r.test(s))!, l = XYL.find(([r]) => r.test(s))!; expect(t && l, s).toBeTruthy(); const n = t[0].exec(s)!.slice(1).map(Number), m = l[0].exec(s)!; return { x: l[1] || m[1], y: l[2] || m[2], f: (x: number) => t[1](n, x) }; };
const GSS: [RegExp, (n: number[]) => [number, number]][] = [[/bus ticket costs \$(\d+)/, (n) => [n[0], 0]], [/reads (\d+) pages every minute/, (n) => [n[0], 0]], [/makes (\d+) toys every hour/, (n) => [n[0], 0]], [/costs \$(\d+) to join and \$(\d+) for every round/, (n) => [n[1], n[0]]], [/has (\d+) shells? and finds (\d+) more/, (n) => [n[1], n[0]]], [/are (\d+) cans in a store room, and (\d+) more/, (n) => [n[1], n[0]]]];
const gss = (s: string): [number, number] => { const g = GSS.find(([r]) => r.test(s))!; expect(g, s).toBeTruthy(); return g[1](g[0].exec(s)!.slice(1).map(Number)); };

export function checkT4(q0: Question, id: string): boolean | null {
  const q: Question = { ...q0, question: clean(q0.question), answer: clean(q0.answer), right: clean(q0.right), wrong: q0.wrong.map((w) => ({ option: clean(w.option), text: clean(w.text) })) };
  const s = q.question, pic = q.pic as CountPic | undefined, bad = q.wrong.map((w) => w.option), opts = [q.answer, ...bad], ch = id.replace("/us", "").slice(3);
  worked(q.right.slice(q.answer.length + 1)); q.wrong.forEach((w) => worked(w.text.replace(/[a-z] = (?=\d)/g, "")));
  let g: string[] = [];
  const G = (r: RegExp) => { const m = r.exec(s); if (m) g = m.slice(1).filter((x) => x !== undefined); return !!m; };
  const pred = (f: (o: string) => boolean) => { expect(f(q.answer), `${s} → ${q.answer}`).toBe(true); for (const b of bad) expect(f(b), `${s} → ${b} is also right`).toBe(false); return true; };
  const is = (t: string) => { expect(q.answer, s).toBe(t); expect(bad.includes(t)).toBe(false); return true; };
  const val = (x: number) => { expect(Number.isFinite(x), s).toBe(true); return pred((o) => near(num(o), x)); };
  const best = (f: (o: string) => number, up: boolean) => { const v = opts.map((o) => f(o) * (up ? 1 : -1)); for (const x of v.slice(1)) expect(v[0], `${s} → ${q.answer}`).toBeGreaterThan(x + 1e-9); return true; };
  /** each option's picture shows what its name says */
  const picsOk = (f: (p: CountPic, o: string) => void) => { expect(Object.keys(q0.optionPics ?? {}).map(clean).sort()).toEqual([...opts].sort()); for (const [o, p] of Object.entries(q0.optionPics!)) f(p as CountPic, clean(o)); };
  const eqs = runs(s).filter((x) => x.includes(" = ")), eq1 = eqs.find((x) => letters(x).length === 1 && !/^[a-z] = [\d./, ]+$/.test(x)) ?? "", givenV = runs(s).filter((x) => /^[a-z] = [\d./ ]+$/.test(x)).map((x) => ev(x.split(" = ")[1]));
  /** options "equation" or "equation, so x = value" */
  const eqIs = (x: number) => pred((o) => { const [e, v] = o.split(", so "); return near(solve(e), x) && (v === undefined || near(ev(v.split(" = ")[1]), x)); });
  const byStory = () => { const x = story(s); if (x === undefined) return null; return q.answer.includes("=") ? eqIs(x) : val(x); };
  const OPW: Record<string, [string, (a: number, b: number) => number]> = { Adding: ["−", (a, b) => a + b], Subtracting: ["+", (a, b) => a - b], "Multiplying by": ["÷", (a, b) => a * b], "Dividing by": ["×", (a, b) => a / b] };
  /** a step for both sides: it leaves the letter alone */
  const stepOk = (e: string, o: string) => {
    const [a, b] = e.split(" = "), side = /[a-z]/.test(a) ? a : b, l = letters(e)[0], m = new RegExp(`^(Add|Subtract|Multiply both sides by|Divide both sides by) ${Q}(?: to both sides| from both sides)?$`).exec(o)!; expect(m, o).not.toBeNull();
    const c = ev(m[2]), f = (x: number) => { const v = ev(side, { [l]: x }); return m[1] === "Add" ? v + c : m[1] === "Subtract" ? v - c : m[1][0] === "M" ? v * c : v / c; }; return near(f(3), 3) && near(f(11.5), 11.5);
  };
  const wentWrong = () => {
    if (!G(/^(?:\w+ solves|For) (.+?)(?: and gets|, \w+ finds) [a-z] = ([\d ./]+)\. (?:What went|Where is)/)) return null;
    const [e, r] = [g[0], ev(g[1])], x = solve(e), [a, b] = e.split(" = "), rs = num(/[a-z]/.test(a) ? b : a);
    return pred((o) => { if (o.startsWith("Nothing")) return near(r, x); const m = new RegExp(`^(Adding|Subtracting|Multiplying by|Dividing by) ${Q}; the right step is (.+)$`).exec(o)!; const st = cap(m[3]).replace("Adding", "Add").replace("Subtracting", "Subtract").replace("Multiplying by", "Multiply both sides by").replace("Dividing by", "Divide both sides by"); expect(stepOk(e, /^Add|^Sub/.test(st) ? `${st} ${st[0] === "A" ? "to" : "from"} both sides` : st), o).toBe(true); return near(OPW[m[1]][1](rs, ev(m[2])), r) && !near(r, x); });
  };
  const solving = () => {
    if (/^(Solve|What is the solution of|Find [a-z] if|What is [a-z] if) /.test(s) && !/other|all four/.test(s)) return val(solve(eq1));
    if (/^(Which step|You want to solve|How do you get)/.test(s)) return pred((o) => stepOk(eq1, o));
    if (/same solution as|Which other equation/.test(s)) return pred((o) => near(solve(o), solve(eq1)));
    if (/^(If|You know that) /.test(s)) { const x = solve(eq1), l = letters(eq1)[0], t = (/(?:what is|value of) (.+?)[?.]$/.exec(s))![1]; return val(ev(t, { [l]: x })); }
    return wentWrong();
  };
  const bars = () => {
    if (pic?.kind !== "ebar") return null; const t = [pic.top, ...pic.parts], l = t.find((x) => /^[a-z]$/.test(x)) ?? "z", eq = `${pic.top} = ${pic.parts.join(" + ")}`;
    if (t.includes("?")) { const x = story(s)!; const v: Record<string, number> = { [/ ([a-z]) stands for/.exec(s)![1]]: x }; return pred((o) => { const f = (y: string) => ev(y === "?" ? o : y, v); const ok = near(f(pic.top), pic.parts.reduce((a, y) => a + f(y), 0)); return ok && !(/^\d/.test(o) && near(ev(o), x)) && (pic.parts.length < 3 || pic.parts.filter((y) => y !== "?").every((y) => pic.top === "?" || y === o)); }); }
    const x = solve(eq); if (pic.cut && !pic.names) { const f = (y: string) => ev(y, { [l]: x }), c = f(pic.parts[0]) / f(pic.top); expect(Math.abs(pic.cut - Math.min(0.78, Math.max(0.22, c)))).toBeLessThan(0.011); }
    if (q.answer.includes("=")) return eqIs(x);
    if (G(/^The (\w+) score (\d+) points more than the (\w+)\. The (\w+) score (\d+) points\. (?:How many points do the (\w+) score|Find [a-z], the points of the (\w+))/)) { const v = g[3] === g[0] ? Number(g[4]) - Number(g[1]) : Number(g[4]) + Number(g[1]); expect(g[5]).not.toBe(g[3]); expect(pic.names).toEqual([g[0], g[2]]); expect(near(v, x)).toBe(true); return val(v); }
    if (/^(What number is|Both bars)/.test(s)) return val(x);
    expect(near(story(s)!, x), s).toBe(true); return val(x);
  };
  const barPics = () => { const x = story(s)!, l = /(?:Let|if) ([a-z]) (?:be|stands)/.exec(s)![1]; picsOk((p, o) => { if (p.kind !== "ebar") throw new Error("bars"); expect(o).toBe(p.parts.length > 2 ? `Whole ${p.top}; parts ${p.parts.length} times ${p.parts[0]}` : `Whole ${p.top}; parts ${p.parts.join(" and ")}`); }); return pred((o) => { const p = Object.entries(q0.optionPics!).find(([k]) => clean(k) === o)![1] as Extract<CountPic, { kind: "ebar" }>; const f = (y: string) => ev(y, { [l]: x }); return near(f(p.top), p.parts.reduce((a, y) => a + f(y), 0)); }); };

  if (ch === "4.1.1") {
    if (/Who finds|^Is .*, as /.test(s)) { const [a, b] = givenV, x = solve(eq1), n = /^(\w+) tries .* and (\w+) tries/.exec(s) ?? / as (\w+) says, or .* as (\w+) says/.exec(s)!; return is(near(a, x) ? `Only ${n[1]}` : near(b, x) ? `Only ${n[2]}` : "Neither of them"); }
    if (G(/costs \$([\d.]+)\. In (.+?), n is .* for \$([\d.]+)\. (?:Is|Does) n = (\d+)/)) { const x = solve(g[1]), t = Number(g[3]), v = Number(g[0]) * t; expect(near(ev(g[1].split("n")[0]), Number(g[0]))).toBe(true); return pred((o) => { const m = /^(Yes|No): they cost \$([\d.]+)$/.exec(o)!; return near(Number(m[2]), v) && (m[1] === "Yes") === near(x, t); }); }
    if (/^(Is|Put) /.test(s)) { const t = G(/^Put (.+?) in for/) ? ev(g[0]) : givenV[0], [a, b] = eq1.split(" = "), v = ev(a, { [letters(a)[0]]: t }); return pred((o) => { const m = /^(Yes|No), the left side is (.+)$/.exec(o)!; return near(ev(m[2]), v) && (m[1] === "Yes") === near(v, ev(b)); }); }
    return null;
  }
  if (ch === "4.1.2") {
    if (G(/^(?:Put )?([a-z]) = (.+?) (?:is a solution of only|in\.)/)) return pred((o) => near(solve(o), ev(g[1])));
    const es = eqs.filter((x) => letters(x).length === 1); const x = solve(es[0]); for (const e of es) expect(near(solve(e), x)).toBe(true); return val(x);
  }
  if (ch === "4.1.3") {
    if (/Which one is an equation\?$/.test(s)) return pred((o) => o.includes("="));
    if (/Which one is an expression/.test(s) && !/"/.test(s)) return pred((o) => !o.includes("="));
    if (G(/^(?:Look at this list|Read the list): (.+)\. How many are (equations|expressions)\?$/)) { const n = g[0].split("; ").filter((x) => x.includes("=") === (g[1] === "equations")).length; expect(g[0].split("; ").length).toBe(6); return val(n); }
    if (G(/"(.+?)[."]*"?(?::| with)/) && /numbers and signs|how do you write/.test(s)) {
      const w = g[0].toLowerCase(), m = /^(?:a number ([a-z]) increased by (\d+)|(\d+) less than a number ([a-z])|(\d+) times a number ([a-z])|a number ([a-z]) divided by (\d+))(?: is (\d+))?$/.exec(w)!; expect(m, w).not.toBeNull();
      const f = (z: number) => (m[1] ? z + Number(m[2]) : m[3] ? z - Number(m[3]) : m[5] ? z * Number(m[5]) : z / Number(m[8]));
      return pred((o) => { const [k, e] = o.split(": "), [a, b] = e.split(" = "), l = m[1] ?? m[4] ?? m[6] ?? m[7]; expect((k === "Equation") === e.includes("="), o).toBe(true); return (k === "Equation") === !!m[9] && near(ev(a, { [l]: 500 }), f(500)) && (!m[9] || b === m[9]); });
    }
    if (/says/.test(s)) { const m = /^\w+ says: (.+?) is (an? .+?)\. Is that|^"(.+?) is (an? .+?)", says/.exec(s)!, e = (m[1] ?? m[3]).includes("="), c = (m[2] ?? m[4]).startsWith("an equation"); return is(e ? (c ? "Yes: it has an equal sign" : "No: it has an equal sign, so it is an equation") : "No: it has no equal sign, so it is an expression"); }
    return null;
  }
  if (ch === "4.2.1") {
    if (pic?.kind === "bal") { const l = pic.left.filter((x) => x === "1").length, r = pic.right.filter((x) => x === "1").length; expect(pic.left.length - l === 1 && pic.right.length === r && r > l).toBe(true); return is(`Take ${l} from both sides`); }
    if (G(/^Which property .*\? If (.+), then (.+) = (.+)\.$/)) { const [a, b] = g[0].split(" = "), op = g[1].replace(/^\((.*)\)/, "$1").slice(a.length).trim(), o2 = g[2].slice(b.length).trim(); expect(op).toBe(o2); return is(`${{ "+": "Addition", "−": "Subtraction", "×": "Multiplication", "÷": "Division" }[op[0]]} property of equality`); }
    if (G(/^(?:Start with )?(.+?)(?: is true)?\. Which equation (?:must|keeps)/)) { const [a, b] = g[0].split(" = "); return pred((o) => { const [x, y] = o.split(" = "); return x.startsWith(a) && y.startsWith(b) && x.slice(a.length) !== "" && x.slice(a.length) === y.slice(b.length); }); }
    if (/___|^You know that/.test(s) && eq1) { const e = eqs[0], x = solve(e), l = letters(e)[0], t = /then (.+?) = ___/.exec(s)?.[1] ?? / What is (.+)\?$/.exec(s)![1]; return val(ev(t, { [l]: x })); }
    if (/changes/.test(s)) { const b = /changes both sides/.test(s), m = /changes the left side by (\D+) ([\d]+)(?: and the right side by (\D+) (\d+))?/.exec(s); if (m && m[3]) expect(m[1]).toBe(m[3]); return is(b ? "Nothing: both sides stay equal" : /leaves the right side/.test(s) ? "Only one side was changed" : m![2] !== m![4] ? "The two sides were changed by different numbers" : "?"); }
    const m = /([a-z]) = ([a-z]) ([+−]) (\d+)[,.].*[wW]hat is (?:(\d+)([a-z])|([a-z]) \+ (\d+))(?: equal to)?\?$/.exec(s); if (!m) return null; expect(m[1]).toBe(m[6] ?? m[7]);
    const f = (z: number) => { const p = m[3] === "+" ? z + Number(m[4]) : z - Number(m[4]); return m[5] ? p * Number(m[5]) : p + Number(m[8]); }; return pred((o) => near(ev(o, { [m[2]]: 3 }), f(3)) && near(ev(o, { [m[2]]: 90 }), f(90)));
  }
  if (["4.3.1", "4.4.1", "4.5.1", "4.5.2"].includes(ch)) return solving();
  if (["4.3.2", "4.4.3", "4.5.3"].includes(ch)) return byStory();
  if (ch === "4.3.3" || ch === "4.4.2") return q.optionPics ? barPics() : bars();
  if (ch === "4.4.4") {
    if (G(/(greatest|least) (?:solution|value of [a-z])\?$/)) return best(solve, g[0] === "greatest");
    if (/x [+−] y|greater than y|sum of x/.test(s)) { const x = solve(eqs.find((e) => letters(e)[0] === "x")!), y = solve(eqs.find((e) => letters(e)[0] === "y")!); return val(/x − y|greater/.test(s) ? x - y : x + y); }
    return solving();
  }
  if (ch === "4.4.5") {
    /** the four short stories: which operation, and its two numbers in order */
    const TH: [RegExp, string][] = [[/gets (\S+) more, and has (\S+) then|, (\S+) more join them, and then there are (\S+)\.|earns \$(\S+), and then has \$(\S+)\./, "+"], [/gives (\S+) away, and has (\S+) left|, (\S+) of them go home, and (\S+) are left|spends \$(\S+), and has \$(\S+) left/, "−"], [/has (\S+) packs with \S+ stickers each, (\S+) in all|(\S+) teams with \S+ players each have (\S+) players|buys (\S+) tickets for \S+ dollars each and pays \$(\S+)\./, "×"], [/among (\S+) friends\. Each gets (\S+)\.|players make (\S+) equal teams of (\S+) players|among (\S+) people\. Each gets \$(\S+)\./, "÷"]];
    const th = (t: string): [string, string, string] | undefined => { for (const [r, o] of TH) { const m = r.exec(t); if (m) { const [a, b] = m.slice(1).filter((x) => x !== undefined).map((x) => x.replace(/[.,"]+$/, "")); return [o, a, b]; } } return undefined; };
    const inv = (o: string, a: number, b: number) => (o === "+" ? b - a : o === "−" ? a + b : o === "×" ? b / a : a * b);
    const valOf = (t: string) => story(t) ?? (() => { const x = th(t)!; expect(x, t).toBeTruthy(); return inv(x[0], ev(x[1]), ev(x[2])); })();
    if (/blanks|missing, in this order/.test(s)) { const [o] = th(s)!, x = solve(eqs[0]), [side, res] = eqs[0].split(" = ").sort((p) => (/[a-z]/.test(p) ? -1 : 1)).map((p) => all(p.replace(/([a-z])/, " $1 "))[0]); return pred((t) => { const [a, b] = t.split(" and ").map(Number); return near(inv(o, a, b), x) && a === side && b === res; }); }
    if (/^(Which (story|word problem)|Only one|Read the word)/.test(s)) return pred((o) => near(valOf(o), solve(eqs[0])));
    if (/stand for|What is [a-z]\?$/.test(s)) { const x = story(s)!; expect(near(solve(eqs[0]), x), s).toBe(true); return is(MEANS.find(([r]) => r.test(s))![1]); }
    return pred((o) => near(solve(o), valOf(s)));
  }
  if (ch === "4.6.1") {
    if (G(/^Look at these numbers: (.+)\. How many of them (?:are|make)/)) { const i = iqs(s.split("How many")[1])[0]; return val(g[0].split("; ").filter((x) => fits(i, num(x))).length); }
    if (/says:|How do you write this/.test(s)) { const i = rule(s.replace(/^Which inequality says: /, "").replace(/\?$/, "").split('."')[0]); return pred((o) => sameI(iqs(o)[0], i)); }
    if (/NOT|Which one is not/.test(s)) { const i = iqs(s)[0]; return pred((o) => !fits(i, num(o))); }
    if (/both| too\?/.test(s)) { const l = iqs(s); expect(l.length).toBe(2); return pred((o) => l.every((i) => fits(i, num(o)))); }
    const m = /(?:solution of|makes|Which one makes) ((?:\d+)?[a-z](?: \+ \d+)?|\d+ \+ [a-z]) ([<>≤≥]) (−?[\d.]+?)(?: true)?\?$/.exec(s); expect(m, s).not.toBeNull(); const l = letters(m![1])[0], b = num(m![3]); return pred((o) => { const x = num(o), v = x < 0 ? x : ev(m![1], { [l]: x }); return m![2] === ">" ? v > b : m![2] === "<" ? v < b : m![2] === "≥" ? v >= b : v <= b; });
  }
  const rays = () => picsOk((p, o) => expect(sameI(rayI(p), textI(o)), o).toBe(true));
  if (ch === "4.7.1") {
    const i = iqs(s)[0]; expect(i, s).toBeTruthy();
    if (q.optionPics) { rays(); return pred((o) => sameI(textI(o), i)); }
    if (/How do you graph|What does it look like/.test(s)) return pred((o) => sameI(textI(o), i));
    if (pic?.kind === "ray") { const p = rayI(pic), g1 = p.open !== i.open ? `The circle must be ${i.open ? "open" : "closed"}` : p.up !== i.up ? `The arrow must go to the ${i.up ? "right" : "left"}` : p.n !== i.n ? `The circle must be at ${i.n < 0 ? "−" : ""}${Math.abs(i.n)}` : "Nothing: the graph is right"; expect([p.open !== i.open, p.up !== i.up, p.n !== i.n].filter((x) => x).length).toBeLessThan(2); return is(g1); }
    return pred((o) => fits(i, num(o)));
  }
  if (ch === "4.7.2") {
    const p = rayI(pic);
    if (/Which sentence/.test(s)) return pred((o) => sameI(rule(o), p));
    if (/NOT|leave out/.test(s)) return pred((o) => !fits(p, num(o)));
    if (/^Which number|Which of these numbers/.test(s) || /belongs to the graph\?$/.test(s)) return pred((o) => fits(p, num(o)));
    return pred((o) => { const l = iqs(o); expect(l.length, o).toBe(1); return sameI(l[0], p); });
  }
  if (ch === "4.7.3") {
    if (pic) { const p = rayI(pic); return pred((o) => sameI(rule(o), p)); }
    if (/whole numbers/.test(s)) { const m = /(at least|no fewer than|more than) (\d+) and (at most|no more than|fewer than) (\d+)/.exec(s)!; let n = 0; for (let x = 0; x < 60; x++) if ((m[1] === "more than" ? x > Number(m[2]) : x >= Number(m[2])) && (m[3] === "fewer than" ? x < Number(m[4]) : x <= Number(m[4]))) n++; return val(n); }
    const rest = [/at most (\d+) people, and (\d+) are on it/, /at least (\d+) points for a medal and has (\d+)/, /more than (\d+) pages this week and has read (\d+)/, /less than \$(\d+) in all and has spent \$(\d+)/].findIndex((r) => G(r));
    if (rest >= 0) { const i: Iq = { up: rest === 1 || rest === 2, open: rest > 1, n: Number(g[0]) - Number(g[1]) }; return pred((o) => sameI(iqs(o)[0], i)); }
    const i = rule(s.split(/(?<=\.) (?=Which|Let|[a-z] [<>≤≥])/)[0]); const own = iqs(s)[0]; if (own) expect(sameI(own, i), s).toBe(true);
    if (q.optionPics) { rays(); return pred((o) => sameI(textI(o), i)); }
    if (/^−?\d+$/.test(q.answer)) return pred((o) => fits(i, num(o)));
    return pred((o) => sameI(iqs(o)[0], i));
  }
  if (ch === "4.8.1") {
    const p = PRS.find(([r]) => r.test(s));
    if (p) {
      const [, i, d] = p, dp = `${cap(d)} depends on ${i}`;
      if (/Which sentence/.test(s)) return is(dp);
      if (G(/In ([a-z]) = \d+([a-z]), \1 is (.+?), and \2 is (.+?)\. Which letter is the (dependent|independent)/)) { expect([g[2], g[3]]).toEqual([d, i]); return is(`${g[4] === "dependent" ? g[0] : g[1]}, because ${g[0]} depends on ${g[1]}`); }
      return is(cap(/is the dependent|depends on the other/.test(s) ? d : i));
    }
    if (/^\w+ (rides|reads|buys)/.test(s)) { const R1: [RegExp, string, string][] = [[/how far the ride/, "time", "distance"], [/how long rides/, "distance", "time"], [/how many pages can/, "time", "number of pages"], [/how long books/, "number of pages", "time"], [/how many cards different/, "money", "number of cards"], [/how much money/, "number of cards", "money"]]; const r = R1.find(([x]) => x.test(s))!; return is(`Independent: ${r[1]}; dependent: ${r[2]}`); }
    const C: [string, string][] = [["the water used for a shower", "the length of the shower"], ["the cost of a taxi ride", "the length of the ride"], ["the time to download a file", "the size of the file"], ["the height of a sunflower in its first weeks", "the number of days since it was planted"], ["the number of tiles for a floor", "the area of the floor"], ["the weight of a full crate of apples", "the number of apples in it"]];
    const low = s[0].toLowerCase() + s.slice(1), d = C.find(([x]) => low.includes(x)), i = C.find(([, x]) => low.includes(x)); expect(!!d !== !!i, s).toBe(true); return is(cap(d ? d[1] : i![0]));
  }
  if (ch === "4.8.2") {
    const [, i, d, c] = prOf(s), low = (t: string) => t.replace("the number of ", "").replace("all ", "").replace("the ", "");
    if (pic?.kind === "plane") {
      const p = plane(pic), f = line(p.lns![0].p); expect(near(f.b, 0)).toBe(true);
      if (/axis|Where do you read/.test(s)) { expect(s.includes(`${p.yl} is ${d}, and ${p.xl} is ${i}`)).toBe(true); return is(/shows the independent|read the independent/.test(s) ? `The horizontal axis, with ${p.xl}` : `The vertical axis, with ${p.yl}`); }
      expect(s.includes(`${d}, ${p.yl}, depends on ${i}, ${p.xl}`), s).toBe(true); const n = all(s).pop()!; return new RegExp(`(?:What is|Read) ${p.yl} `).test(s) ? val(f.y(n)) : val(n / f.k);
    }
    if (pic?.kind !== "rtab") return null; const [xs, ys] = pic.rows as number[][], k = ys[0] / xs[0]; xs.forEach((x, j) => expect(near(ys[j], k * x)).toBe(true)); expect(pic.xy).toBe(true); const m = PRS.find(([r]) => r.test(s))?.[0].exec(s); if (m) expect(Number(m[1])).toBe(k);
    if (/Which row|Where do you find/.test(s)) return is(`The row "${pic.heads[/the independent variable\?$/.test(s) ? 0 : 1]}"`);
    if (/axes/.test(s)) { expect(bad.every((o) => o !== `${cap(low(i))} across, ${low(d)} up`) && !!c).toBe(true); return is(`${cap(low(i))} across, ${low(d)} up`); }
    const n = all(s.replace(/^.*?money raised\.|/, "")).pop()!;
    if (/grow|change/.test(s)) return val(k * n);
    if (/Which point/.test(s)) return pred((o) => { const [x, y] = pts(o)[0]; return x === n && y === k * n; });
    return /What is the dependent|How large is the dependent/.test(s) ? val(ys[xs.indexOf(n)]) : val(xs[ys.indexOf(n)]);
  }
  /** pairs of a table as values for its two letters */
  const rows = () => { if (pic?.kind !== "rtab") throw new Error("a table"); const [a, b] = pic.rows; return { x: pic.heads[0], y: pic.heads[1], xs: a, ys: b }; };
  if (ch === "4.9.1") {
    const t = rows(), e = eqs.find((x) => letters(x).length === 2)!, ok = t.xs.map((x, j) => (x === "?" || t.ys[j] === "?" ? null : holds(e, { [t.x]: x as number, [t.y]: t.ys[j] as number })));
    if (/wrong|does not fit/.test(s)) { expect(ok.filter((x) => !x).length).toBe(1); return val(t.ys[ok.indexOf(false)] as number); }
    expect(ok.filter((x) => x === null).length === 1 && ok.every((x) => x !== false), s).toBe(true); const j = ok.indexOf(null); return pred((o) => holds(e, { [t.x]: t.xs[j] === "?" ? num(o) : (t.xs[j] as number), [t.y]: t.ys[j] === "?" ? num(o) : (t.ys[j] as number) }));
  }
  if (ch === "4.9.2") {
    const t = rows(), p = t.xs.map((x, j): XY => [x as number, t.ys[j] as number]);
    if (q.answer.includes("=")) return pred((o) => p.every(([x, y]) => holds(o, { [t.x]: x, [t.y]: y })));
    return val(line(p).y(all(s).pop()!));
  }
  if (ch === "4.9.3") {
    if (G(/van A costs (\S+ \+ \d+) dollars and van B costs (\S+ \+ \d+) dollars\. .* (\d+) (?:kilometers|miles)\?$/)) { const d = Number(g[2]); return val(Math.abs(ev(g[0], { d }) - ev(g[1], { d }))); }
    const e = eqs.find((x) => letters(x).length === 2)!, [y, r] = e.split(" = "), x = letters(r)[0], f = (v: number) => ev(r, { [x]: v }), n = all(s.replace(e, "")).pop()!; expect(y.length).toBe(1);
    if (/ more | grow |flow into/.test(s) ) return val(f(n) - f(0));
    if (/hours does (?:it|the hiker) need|minutes does it need|that costs|After how many/.test(s)) return pred((o) => near(f(num(o)), n));
    return val(f(n));
  }
  if (ch === "4.9.4") {
    const m = /(?:The number|equation:) ([a-z]) is (.+?)(?:\."|\.$)/.exec(s);
    if (m) {
      const x = letters(m[2].replace(/[a-z]{2,}/g, " "))[0], n = all(m[2]), f = (v: number) => (/more than/.test(m[2]) ? n[1] * v + n[0] : /less than/.test(m[2]) ? n[1] * v - n[0] : /product/.test(m[2]) ? n[0] + n[1] * v : n[0] * (v + n[1]));
      return pred((o) => holds(o, { [x]: 40, [m[1]]: f(40) }) && holds(o, { [x]: 100, [m[1]]: f(100) }));
    }
    const t = two(s), a = t.f(72) % 1 ? 72 * 385 : 72; return pred((o) => [0, 1].every((k) => holds(o, { [t.x]: a * (k + 1), [t.y]: t.f(a * (k + 1)) })));
  }
  if (ch === "4.9.5") {
    if (G(/takes \$(\d+) for entry and \$(\d+) for every .* takes \$(\d+) for every/)) { const [b, k, j] = g.map(Number); return pred((o) => b + k * num(o) === j * num(o)); }
    if (G(/^(\d+) equal \w+ .*?\$?(\d+)(?: \w+)?\. (.*)$/)) { const k = Number(g[1]) / Number(g[0]); if (!q.answer.includes("=")) return val(k * all(g[2]).pop()!); const y = /, ([a-z]), for|Let ([a-z]) be/.exec(g[2])!, x = / for ([a-z]) \w/.exec(g[2])![1], yy = y[1] ?? y[2]; return pred((o) => [7, 31].every((v) => holds(o, { [x]: v, [yy]: k * v }))); }
    const t = two(s), n = all(s).pop()!;
    if (/grows by|happens/.test(s)) { const d = t.f(5 + n) - t.f(5); return is(`It ${d < 0 ? "falls" : "grows"} by ${Math.abs(d)}`); }
    return new RegExp(`(?:For which|What is) ${t.x}`).test(s) ? pred((o) => t.f(num(o)) === n) : val(t.f(n));
  }
  /** four graphs: only one of them is the graph of f */
  const graphs = (f: (x: number) => number) => { picsOk((p, o) => { const l = plane(p).lns![0].p as XY[]; line(l); expect(o).toBe(`Line through ${l.slice(0, 3).map(([x, y]) => `(${x}, ${y})`).join(", ")}`); }); return pred((o) => { const p = Object.entries(q0.optionPics!).find(([k]) => clean(k) === o)![1]; return ((p as Extract<CountPic, { kind: "plane" }>).lns![0].p as XY[]).every(([x, y]) => near(y, f(x))); }); };
  const e2 = eqs.map((x) => x.replace(/\?.*$/, "")).find((x) => letters(x).length === 2) ?? "", fy = (e: string) => (x: number) => ev(e.split(" = ")[1], { [letters(e.split(" = ")[1])[0]]: x });
  const onLine = (e: string, [x, y]: XY) => near(fy(e)(x), y);
  if (ch === "4.10.1") {
    const p = plane(pic), l = p.lns![0].p as XY[], f = line(l); p.tab?.rows.forEach((r) => expect(l.some((z) => z[0] === r[0] && z[1] === r[1])).toBe(true));
    if (q.answer.includes("=")) return pred((o) => l.every((z) => onLine(o, z)));
    if (p.tab?.ask) return val(p.tab.rows[p.tab.ask[0]][p.tab.ask[1]]);
    return val(f.y(all(s).pop()!));
  }
  if (ch === "4.10.2") {
    const f = fy(e2);
    if (q.optionPics) return graphs(f);
    if (/y-axis/.test(s)) return pred((o) => { const z = pts(o)[0]; return z[0] === 0 && onLine(e2, z); });
    if (G(/The point \(\?, (\d+)\)/) || G(/which x belongs to y = (\d+)/)) return pred((o) => near(f(num(o)), Number(g[0])));
    if (/NOT|Which one is not/.test(s)) return pred((o) => !onLine(e2, pts(o)[0]));
    if (pic?.kind === "rtab") { const t = rows(), j = t.ys.indexOf("?"); t.xs.forEach((x, k) => { if (k !== j) expect(t.ys[k]).toBe(f(x as number)); }); return pred((o) => { const z = pts(o)[0]; return z[0] === t.xs[j] && onLine(e2, z); }); }
    return pred((o) => onLine(e2, pts(o)[0]));
  }
  if (ch === "4.10.3") {
    const [k, b] = gss(s), f = (x: number) => k * x + b;
    if (q.optionPics) { const m = /([a-z]) is the [\w ]+, and ([a-z]) is the/.exec(s)!; picsOk((p) => { const z = plane(p); expect([z.xl, z.yl]).toEqual([m[1], m[2]]); }); return graphs(f); }
    if (/Which point|Which of these points/.test(s)) return pred((o) => { const [x, y] = pts(o)[0]; return y === f(x); });
    if (pic?.kind === "rtab") { const t = rows(), j = t.ys.indexOf("?"); t.xs.forEach((x, i) => { if (i !== j) expect(t.ys[i]).toBe(f(x as number)); }); return val(f(t.xs[j] as number)); }
    if (G(/go up to [a-z] = (\d+), and the vertical axis has 6 spaces/)) { const top = f(Number(g[0])), v = opts.map(Number); expect(6 * v[0]).toBeGreaterThanOrEqual(top); for (const x of v.slice(1)) expect(6 * x < top || x > v[0]).toBe(true); return true; }
    const p = plane(pic), l = line(p.lns![0].p as XY[]), m = /graph of ([a-z]), .*, for ([a-z]),|graphs ([a-z]), .*, for ([a-z]),/.exec(s)!, [y, x] = [m[1] ?? m[3], m[2] ?? m[4]], sw = p.xl === y && p.yl === x, w = [sw, l.b !== b, l.k !== k]; expect(w.filter((z) => z).length).toBeLessThan(2); if (!sw) expect([p.xl, p.yl]).toEqual([x, y]);
    return is(w[0] ? "The names of the axes are switched" : w[1] ? "The line starts at the wrong point" : w[2] ? "The line grows by the wrong amount" : "Nothing: the graph is right");
  }
  if (ch === "4.10.4") {
    if (q.optionPics) return graphs(fy(e2));
    if (pic) { const p = plane(pic), on = p.lns!.map((l) => (l.p as XY[]).every((z) => onLine(e2, z))); expect(p.lns!.map((l) => l.n)).toEqual(["A", "B"]); expect(on[0] && on[1]).toBe(false); return is(on[0] ? "Line A" : on[1] ? "Line B" : "Neither of them"); }
    const z = pts(s); expect(z.length).toBe(2); return pred((o) => z.every((p) => onLine(o, p)));
  }
  if (ch === "4.10.5") {
    const p = plane(pic), f = p.lns!.map((l) => line(l.p as XY[])), n = all(s).pop()!, U = `(?:hours?|minutes?)`;
    if (/line B/.test(s)) { expect(/How many \w+ is (\w+) ahead|does (\w+) lead/.exec(s)!.slice(1).find((x) => x)).toBe(/^Line A shows (\w+)'s/.exec(s)![1]); return val(f[0].y(n) - f[1].y(n)); }
    const L = f[0];
    if (G(/point \((\d+), (\d+)\)/)) { expect(near(L.y(Number(g[0])), Number(g[1]))).toBe(true); return pred((o) => { const m = new RegExp(`^After (\\d+) ${U}, it is (\\d+) `).exec(o); if (m) return near(L.y(Number(m[1])), Number(m[2])) && m[1] === g[0]; const e = /^Every \w+, it is (\d+) /.exec(o); return e ? near(L.k, Number(e[1])) : false; }); }
    if (/every (hour|minute)\?$/.test(s)) return val(L.k);
    return /After how many/.test(s) ? pred((o) => near(L.y(num(o)), n)) : val(L.y(n));
  }
  return null;
}
/** what the letter of a story stands for */
const MEANS: [RegExp, string][] = [
  [/pages of a book/, "The number of pages left"], [/on a bike/, "The money before buying the bike"], [/A stadium/, "The number of seats in the arena"], [/tickets for Friday/, "The number of tickets for Sunday"], [/new views/, "The number of views yesterday"], [/fans leave/, "The number of fans who came"], [/next level/, "The number of points missing"], [/A library/, "The number of books before"],
  [/buses/, "The number of students on each bus"], [/bracelets/, "The number of beads in the box"], [/A printer/, "The number of minutes"], [/prize money/, "The prize money of the team"], [/marathon/, "The number of runners in the fun run"], [/cartons/, "The number of eggs on that day"], [/A theater/, "The number of seats in each row"], [/roll of stickers/, "The number of stickers on the roll"],
];
