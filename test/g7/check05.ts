// Grade 7 Topic 5 (Equations and Inequalities): every question's answer worked out again from its words and its picture (tiles and
// graphs), every mistake checked to be wrong, and every calculation, equation and inequality in a correction checked
// (test/math-g7.test.ts). Equations are read and solved here on their own. Nothing is taken from the generators.
import { expect } from "vitest";
import type { Question } from "../../src/math/course";
import type { Ray, XBar } from "../../src/render/art-vol";

const clean = (t: string) => t.replace(/\u00a0/g, " ").replace(/(\d),(?=\d{3}(?!\d))/g, "$1");
const near = (a: number, b: number) => Math.abs(a - b) < 1e-7 * Math.max(1, Math.abs(b));
type Sol = { q: string; n: number };
const memo = new Map<string, (x: number) => number>();
/** the value of an expression with one letter: "−3(x − 1/2) ÷ 4", "1 1/4 y" */
function ev(e: string, x = NaN): number {
  let f = memo.get(e);
  if (!f) {
    expect(/^[\d\s.+−×÷/()a-z$]+$/.test(e) && !/[a-z]{2}/.test(e), `an expression: ${e}`).toBe(true);
    expect(new Set(e.match(/[a-z]/g) ?? []).size, e).toBeLessThan(2);
    const s = e.replace(/\$/g, "").replace(/(\d+) (\d+)\/(\d+)/g, "($1+$2/$3)").replace(/(?<![+/\d.])(\d+)\/(\d+)/g, "($1/$2)").replace(/([\d)a-z]) ?(?=[a-z(])/g, "$1*").replace(/[a-z]/g, "x").replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-");
    f = new Function("x", `return (${s});`) as (x: number) => number; if (memo.size < 3e5) memo.set(e, f);
  }
  return f(x);
}
const FLIP: Record<string, string> = { "=": "=", "<": ">", ">": "<", "≤": "≥", "≥": "≤" };
/** the solutions of an equation or inequality: x (q) n */
const solve = (t: string): Sol => { const [l, q, r, ...z] = t.split(/ ([=<>≤≥]) /); expect(z.length, t).toBe(0); expect(q, t).toBeTruthy(); const d = (x: number) => ev(l, x) - ev(r, x), c = d(0), m = d(1) - c; expect(near(d(5), 5 * m + c), t).toBe(true); expect(Math.abs(m) > 1e-9, `one solution: ${t}`).toBe(true); return { q: m < 0 ? FLIP[q] : q, n: -c / m }; };
const same = (a: Sol, b: Sol) => a.q === b.q && near(a.n, b.n);
const eqS = (a: string, b: string) => same(solve(a), solve(b));
const cmp = (a: number, q: string, b: number) => (near(a, b) ? /[=≤≥]/.test(q) : q === "<" || q === "≤" ? a < b : q === "=" ? false : a > b);
const has = (s: Sol, x: number) => cmp(x, s.q, s.n);
const num = (t: string) => { expect(/^−?\$?(\d+ \d+\/\d+|\d+\/\d+|\d+(\.\d+)?)$/.test(t), `a number: ${t}`).toBe(true); return ev(t); };
const up = (q: string) => q === ">" || q === "≥", open = (q: string) => q === "<" || q === ">";
const greatest = (s: Sol) => { expect(up(s.q)).toBe(false); return s.q === "<" ? Math.ceil(s.n - 1e-9) - 1 : Math.floor(s.n + 1e-9); }, least = (s: Sol) => { expect(up(s.q)).toBe(true); return s.q === ">" ? Math.floor(s.n + 1e-9) + 1 : Math.ceil(s.n - 1e-9); };
const TOK = "(?:\\d+(?:\\.\\d+)?|(?<![A-Za-z’'])[a-z](?![A-Za-z’'])|[+−×÷/()$])";
const RUN = new RegExp(`${TOK}(?: ?${TOK})*(?: ?[=<>≤≥] ?${TOK}(?: ?${TOK})*)+`, "g");
/** Every "a = b", "a < b" of a correction: numbers are compared; with a letter it must have the solutions `s` (if given). */
const worked = (t: string, s?: Sol) => {
  for (const m of t.replace(/\.(?=\s|$)/g, ";").matchAll(RUN)) {
    const before = t.slice(0, m.index);
    if (/(For|for|With|with) $/.test(before)) continue; // "For x = −3 you get"
    const p = m[0].trim().split(/ ([=<>≤≥]) /); expect(p.length, `${m[0]} in: ${t}`).toBeGreaterThan(2);
    for (let i = 0; i + 2 < p.length; i += 2) {
      const e = `${p[i]} ${p[i + 1]} ${p[i + 2]}`;
      if (!/[a-z]/.test(e)) expect(cmp(ev(p[i]), p[i + 1], ev(p[i + 2])), `${e} in: ${t}`).toBe(true);
      else if (s) { const o = solve(e); expect(same(o, s), `${e} in: ${t}`).toBe(true); }
    }
  }
};
const ray = (p: Ray): Sol => { const e = p.den ?? 1; expect(p.at >= p.lo && p.at <= p.hi).toBe(true); return { q: p.dir > 0 ? (p.open ? ">" : "≥") : p.open ? "<" : "≤", n: p.at / e }; };
/** "Open circle at −3, arrow to the left" */
const said = (o: string): Sol => { const m = /^(Open|Closed) circle at (.+), arrow to the (right|left)$/.exec(o)!; expect(m, o).not.toBeNull(); return { q: m[3] === "right" ? (m[1] === "Open" ? ">" : "≥") : m[1] === "Open" ? "<" : "≤", n: num(m[2]) }; };
const REL: Record<string, string> = { "more than": ">", "greater than": ">", above: ">", "less than": "<", below: "<", "fewer than": "<", "at least": "≥", "not less than": "≥", "no less than": "≥", "at most": "≤", "not greater than": "≤", "no more than": "≤" };
/** stories with two steps: the equation from the numbers in their order */
const ST: [RegExp, string][] = [
  [/^A climbing hall takes \$(\d+) for a card and \$(\d+) for each visit\. \w+ has paid \$(\d+) so far\./, "2x + 1 = 3"], [/^\w+ buys (\d+) tickets for the same price and a poster for \$(\d+), and pays \$(\d+) in all\./, "1x + 2 = 3"],
  [/^A hall has (\d+) equal rows of seats and (\d+) more seats on the balcony\. That makes (\d+) seats\./, "1x + 2 = 3"], [/^\w+ has \$(\d+) and buys (\d+) notebooks for the same price\. Then \$(\d+) are left\./, "1 − 2x = 3"],
  [/^The battery of a phone is at (\d+)%\. It loses (\d+)% every hour and is at (\d+)% now\./, "1 − 2x = 3"], [/^A shop has (\d+) candles and sells (\d+) each day\. Now (\d+) are left\./, "1 − 2x = 3"],
  [/^(\d+) friends share the price of a gift equally\. Each of them also pays \$(\d+) for a card, so everyone pays \$(\d+)\./, "x ÷ 1 + 2 = 3"], [/^Cards are dealt equally to (\d+) players\. Then every player draws (\d+) more cards and holds (\d+) cards\./, "x ÷ 1 + 2 = 3"],
  [/^(\d+) players share a prize equally\. \w+ spends \$(\d+) of one share and keeps \$(\d+) of it\./, "x ÷ 1 − 2 = 3"], [/^A box of beads is shared equally by (\d+) students\. \w+ uses (\d+) beads of one share and has (\d+) left\./, "x ÷ 1 − 2 = 3"],
  [/^Each of (\d+) friends pays \$(\d+) for a snack and also buys a ticket\. Together they pay \$(\d+)\./, "1(x + 2) = 3"], [/^(\d+) equal gift bags hold (\d+) pencils and some stickers each\. That makes (\d+) things in all\./, "1(x + 2) = 3"],
  [/^Every shirt costs \$(\d+) less than before\. \w+ buys (\d+) shirts and pays \$(\d+)\./, "2(x − 1) = 3"], [/^From each of (\d+) full boxes, (\d+) eggs are taken\. Then there are (\d+) eggs left in all\./, "1(x − 2) = 3"],
  [/^At noon it is (\d+) degrees?\. Then the temperature falls by the same amount every hour\. After (\d+) hours it is (−\d+) degrees?\./, "1 − 2x = 3"], [/^The balance of an account is (−\$\d+)\. Every week \$(\d+) are paid in\. Now the balance is \$(\d+)\./, "1 + 2x = 3"],
  [/^\w+ has (\d+) points and loses (\d+) points in every round\. Now the score is (−\d+) points?\./, "1 − 2x = 3"],
  [/^\w+ buys (\d+) sandwiches for the same price and a drink for (\$[\d.]+)\. The bill is (\$[\d.]+)\./, "1x + 2 = 3"], [/^A music app takes (\$[\d.]+) once and then the same amount every month\. In (\d+) months, \w+ pays (\$[\d.]+)\./, "2x + 1 = 3"], [/^\w+ pays (\$[\d.]+) at the gate of a park and takes (\d+) rides for the same price\. That is (\$[\d.]+) in all\./, "2x + 1 = 3"],
  [/^\w+ reads (\d\/\d) of a book on Monday and (\d+) pages on Tuesday\. That is (\d+) pages so far\./, "1 x + 2 = 3"], [/^\w+ spends (\d\/\d) of the pocket money on a game and \$(\d+) on a book\. That is \$(\d+) in all\./, "1 x + 2 = 3"], [/^In a hall, (\d\/\d) of the seats are taken\. Then (\d+) more people sit down, and (\d+) seats are taken\./, "1 x + 2 = 3"],
  [/^\w+ gets (\d+) new cards\. Then \w+ gives away (\d\/\d) of all the cards, and that is (\d+) cards\./, "2(x + 1) = 3"], [/^(\d+) more people get on a train\. Now (\d\/\d) of all the people on it stand, and that is (\d+) people\./, "2(x + 1) = 3"], [/^\w+ puts \$(\d+) into a money box\. Then \w+ takes out (\d\/\d) of all the money, and that is \$(\d+)\./, "2(x + 1) = 3"],
];
const tell = (s: string): string | undefined => { for (const [re, e] of ST) { const m = re.exec(s); if (m) return e.replace(/(?<![\d/])[123](?![\d/])/g, (d) => m[Number(d)].replace("$", "")); } return undefined; };
/** words as an expression */
const words = (t: string): string => {
  let m: RegExpExecArray | null; const s = t.replace(/^(The|the) /, "the ").replace(/,$/, "");
  if ((m = /^(\d+) (more|less) than (\d+) times ([a-z])$/.exec(s))) return `${m[3]}${m[4]} ${m[2] === "more" ? "+" : "−"} ${m[1]}`;
  if ((m = /^the sum of (\d+) times ([a-z]) and (\d+)$/.exec(s))) return `${m[1]}${m[2]} + ${m[3]}`;
  if ((m = /^(\d+) times ([a-z]), decreased by (\d+)$/.exec(s))) return `${m[1]}${m[2]} − ${m[3]}`;
  if ((m = /^the difference of (\d+) and (\d+) times ([a-z])$/.exec(s)) || (m = /^(\d+) minus the product of (\d+) and ([a-z])$/.exec(s))) return `${m[1]} − ${m[2]}${m[3]}`;
  if ((m = /^(\d+) times ([a-z]) less than (\d+)$/.exec(s))) return `${m[3]} − ${m[1]}${m[2]}`;
  if ((m = /^(\d+) (more|less) than the quotient of ([a-z]) and (\d+)$/.exec(s))) return `${m[3]} ÷ ${m[4]} ${m[2] === "more" ? "+" : "−"} ${m[1]}`;
  if ((m = /^(\d+) times the (sum|difference) of ([a-z]) and (\d+)$/.exec(s)) || (m = /^the product of (\d+) and the (sum|difference) of ([a-z]) and (\d+)$/.exec(s))) return `${m[1]}(${m[3]} ${m[2] === "sum" ? "+" : "−"} ${m[4]})`;
  throw new Error(`words this test does not know: ${t}`);
};
const sentence = (t: string) => { const m = /^(.+) is (−?\d+)$/.exec(t)!; return `${words(m[1])} = ${m[2]}`; };
const ticket = (o: string): string => {
  let m: RegExpExecArray | null;
  if ((m = /^(\d+) tickets and one \w+ for \$(\d+) cost \$(\d+)$/.exec(o))) return `${m[1]}t + ${m[2]} = ${m[3]}`;
  if ((m = /^(\d+) tickets, each with a \w+ for \$(\d+), cost \$(\d+)$/.exec(o))) return `${m[1]}(t + ${m[2]}) = ${m[3]}`;
  m = /^(\d+) tickets cost \$(\d+) with \$(\d+) off the total$/.exec(o)!; expect(m, o).not.toBeNull(); return `${m[1]}t − ${m[3]} = ${m[2]}`;
};
/** stories with an inequality; "~" stands for its sign */
const IN: [RegExp, (m: string[]) => string][] = [
  [/^The balance of an account is (−\$\d+)\. \w+ wants to have (.+) \$(\d+) in it\. Which amounts d in dollars can be paid in\?/, (m) => `${m[1]} + d ${REL[m[2]]} ${m[3]}`],
  [/^\w+ has (−\d+) points and needs (.+) (\d+) points to win\. Which numbers of points, p, must/, (m) => `${m[1]} + p ${REL[m[2]]} ${m[3]}`],
  [/^A freezer is at (−\d+) degrees\. It must be (?:(below) (−\d+) degrees|at (−\d+) degrees or colder)\. By which/, (m) => `${m[1]} − d ${m[2] ? "<" : "≤"} ${m[3] ?? m[4]}`],
  [/^A ticket costs \$(\d+)\. \w+ wants to spend (.+) \$(\d+)\. Which numbers of tickets, t/, (m) => `${m[1]}t ${REL[m[2]]} ${m[3]}`], [/^\w+ earns \$(\d+) per hour and wants to earn (.+) \$(\d+)\. Which numbers of hours, h/, (m) => `${m[1]}h ${REL[m[2]]} ${m[3]}`],
  [/^A machine folds (\d+) cards per minute\. A shop needs (.+) (\d+) cards\. Which numbers of minutes, m/, (m) => `${m[1]}m ${REL[m[2]]} ${m[3]}`], [/^(\d+) friends sell cakes and share the money equally\. Each wants (.+) \$(\d+)\. Which amounts s/, (m) => `s ÷ ${m[1]} ${REL[m[2]]} ${m[3]}`],
  [/^\w+ puts c cards into (\d+) equal piles\. Each pile must have (.+) (\d+) cards\. Which numbers of cards, c/, (m) => `c ÷ ${m[1]} ${REL[m[2]]} ${m[3]}`],
  [/^At noon it is 0 degrees\. Then the temperature falls (\d+) degrees every hour\. After which numbers of hours, h, is it (?:(below) (−\d+) degrees|(−\d+) degrees or colder)\?/, (m) => `−${m[1]}h ${m[2] ? "<" : "≤"} ${m[3] ?? m[4]}`],
  [/^\w+ starts with 0 points and loses (\d+) points for each mistake\. The score must stay (?:(above) (−\d+)|at (−\d+) or more)\. Which numbers of mistakes, m/, (m) => `−${m[1]}m ${m[2] ? ">" : "≥"} ${m[3] ?? m[4]}`],
  [/^An account at \$0 pays \$(\d+) every day\. Its balance must be (?:(more than) (−\$\d+)|(−\$\d+) or more)\. For which numbers of days, d/, (m) => `−${m[1]}d ${m[2] ? ">" : "≥"} ${m[3] ?? m[4]}`],
];
/** the greatest or least whole number in a story: the inequality for x */
const WH: [RegExp, (n: string[]) => string][] = [
  [/fans go to a game by bus.*needed at least\?$/, (n) => `${n[1]}x ≥ ${n[0]}`], [/^A shelf holds.*At least how many shelves/, (n) => `${n[0]}x ≥ ${n[1]}`], [/^A ticket costs.*a class can spend at most.*greatest number of tickets\?$/, (n) => `${n[0]}x ≤ ${n[1]}`], [/for books that cost.*buy at most\?$/, (n) => `${n[1]}x ≤ ${n[0]}`],
  [/^One video uses.*At most.*How many videos are possible\?$/, (n) => `${n[0]}x ≤ ${n[1]}`], [/^One copy costs.*greatest number of copies\?$/, (n) => `${n[0]}x ≤ ${n[1]}`],
  [/spends \$\d+ each day\. At least \$\d+ must be left\. For how many days is that possible at most\?$/, (n) => `${n[0]} − ${n[1]}x ≥ ${n[2]}`], [/saves \$\d+ every week\. After how many weeks does \w+ have at least .* for the first time\?$/, (n) => `${n[0]} + ${n[1]}x ≥ ${n[2]}`],
  [/^A bowling hall costs.*at most \$\d+\. How many players are possible at most\?$/, (n) => `${n[0]} + ${n[1]}x ≤ ${n[2]}`], [/^A party room costs.*at most \$\d+\. How many guests are possible at most\?$/, (n) => `${n[0]} + (${n[1]} + ${n[2]})x ≤ ${n[3]}`],
  [/with a newspaper and .* with a dog\. After how many weeks is it at least .* for the first time\?$/, (n) => `${n[0]} + (${n[1]} + ${n[2]})x ≥ ${n[3]}`],
];
const EQ = "[^?;“”]+? [=<>≤≥] [^?;“”]+?";

export function checkT5(q: Question, id: string): boolean | null {
  const s = clean(q.question), A = clean(q.answer), W = q.wrong.map((w) => clean(w.option)), all = [A, ...W], right = clean(q.right), wt = q.wrong.map((w) => clean(w.text));
  for (const t of wt) worked(t);
  /** the correction of the right answer: every equation or inequality in it has these solutions */
  const ok = (z: Sol) => worked(right.slice(/[=<>≤≥]/.test(A) ? 0 : A.length + 2), z);
  const only = (f: (o: string) => boolean) => { expect(f(A), `${s}: ${A}`).toBe(true); for (const w of W) expect(f(w), `${s}: ${w}`).toBe(false); return true; };
  const isN = (v: number, z?: Sol) => { worked(right.slice(A.length + 2), z); return only((o) => near(num(o), v)); };
  const isS = (z: Sol, more = true) => { if (more) ok(z); else worked(right); return only((o) => same(solve(o), z)); };
  const sp = /(?:solves) /.test(s) ? "" : s; let m: RegExpExecArray | null;
  if (q.optionPics) { expect(Object.keys(q.optionPics).length).toBe(4); for (const o of [q.answer, ...q.wrong.map((w) => w.option)]) expect(same(ray(q.optionPics[o] as Ray), said(clean(o))), o).toBe(true); }
  const graph = (z: Sol) => { worked(right.replace(A, "").replace(/^\. /, ""), z); return only((o) => same(said(o), z)); };
  // ---- tiles ----
  if (q.pic?.kind === "xbar") {
    const p = q.pic as XBar, [L, R] = p.rows.map((r) => r.map(clean)), e = `(${L.join(") + (")}) = (${R.join(") + (")})`, z = solve(e), small = L.filter((t) => !t.includes("x")).length; expect(p.names).toEqual(["Left", "Right"]); expect(R.every((t) => t === "1" || t === "−1")).toBe(true); expect(new Set(R).size).toBe(1); for (const t of L) expect(["x", "−x", "1", "−1"]).toContain(t);
    if (/What is x\?|Which number is x/.test(s)) return isN(z.n, z);
    if (/leaves only the x tiles|clear the small tiles/.test(s)) { worked(right); const b = L.find((t) => !t.includes("x"))!; return only((o) => o === `Add ${small} tile${small === 1 ? "" : "s"} with ${b === "1" ? "−1" : "1"}`); }
    const form = (o: string) => { const [l, r] = o.split(" = "); return near(ev(r), R.length * (R[0] === "1" ? 1 : -1)) && [0, 1, 4].every((x) => near(ev(l, x), ev(`(${L.join(") + (")})`, x))); };
    if ((m = /[Aa]dds? (\d+) tiles? with (−?1) on both sides\. What is left\?$/.exec(s))) { expect(Number(m[1])).toBe(small); expect(L).toContain(m[2] === "1" ? "−1" : "1"); worked(right); const y = R.length * (R[0] === "1" ? 1 : -1) + Number(m[1]) * ev(m[2]), k = L.length - small; return only((o) => o === `${k}x = ${String(y).replace("-", "−")}`); }
    if (/equal groups/.test(s)) { worked(right); expect(A).toMatch(/^\d\(x/); return only(form); }
    if (/Which equation/.test(s)) { worked(right); return only(form); }
    return null;
  }
  // ---- graphs ----
  if (q.pic?.kind === "ray") {
    const g = ray(q.pic as Ray);
    if (/Which inequality has this graph\?|Of which inequality\?/.test(s)) return isS(g);
    if (/number (stands )?first/.test(s)) { for (const o of all) expect(o).toMatch(/^−?[\d /]+ [<>≤≥] [a-z]$/); return isS(g); }
    if ((m = /graphs (.+)\. What is wrong\?$/.exec(s)) || (m = /(?:graph of|draws this for) (.+)\. What is wrong\?$/.exec(s))) {
      const z = solve(m[1]), c = open(z.q) !== open(g.q), a = up(z.q) !== up(g.q), n = !near(z.n, g.n); expect(Number(c) + Number(a) + Number(n), s).toBeLessThan(2); worked(right.replace(A, ""), z);
      return only((o) => { const k = /^The circle must be at (.+)$/.exec(o); if (k) return n && near(num(k[1]), z.n); if (/^The circle must be (open|closed)$/.test(o)) return c && o.endsWith(open(z.q) ? "open" : "closed"); if (/^The arrow must go to the/.test(o)) return a && o.endsWith(up(z.q) ? "right" : "left"); expect(o).toBe("Nothing: the graph is right"); return !c && !a && !n; });
    }
    if ((m = /^The graph shows (.+)\. Which number is missing\?$/.exec(s)) || (m = /^(.+) has this graph\. Find the missing number\.$/.exec(s))) { worked(right); return only((o) => same(solve(m![1].replace("___", `(${o})`)), g)); }
    if ((m = /integers (?:on this graph )?are (.+) (−?\d+)[?.]$/.exec(s))) { const b = { q: REL[m[1]], n: num(m[2]) }; expect(b.q).toBeTruthy(); let k = 0; for (let x = -60; x <= 60; x++) if (has(g, x) && has(b, x)) k++; return isN(k); }
    if ((m = /(greatest|least) (?:integer on this graph|one that this graph shows)\?$/.exec(s))) return isN(m[1] === "greatest" ? greatest(g) : least(g));
    if ((m = /(add|subtract) (\d+) (?:to|from) each number here/i.exec(s)) || (m = /^(Add|Subtract) (\d+) (?:to|from) each number shown/.exec(s))) return isS({ q: g.q, n: g.n + (/add/i.test(m[1]) ? 1 : -1) * Number(m[2]) }, false);
    return null;
  }
  // ---- equations and inequalities to solve ----
  if ((m = /^Solve (.+)\. What is ([a-z])\?$/.exec(s)) || (m = /^Which number is [a-z] in (.+)\?$/.exec(s)) || (m = /^What is the solution of (.+)\?$/.exec(s))) { const z = solve(m[1]); expect(z.q).toBe("="); return isN(z.n, z); }
  if ((m = /^Solve (.+)\. Which solutions are right\?$/.exec(s)) || (m = /^What are the solutions of (.+)\?$/.exec(s)) || (m = /^Which numbers [a-z] make (.+) true\?$/.exec(s))) { for (const o of all) expect(o).toMatch(/^[a-z] [<>≤≥] −?[\d./ ]+$/); return isS(solve(m[1])); }
  if ((m = /^Which graph shows the solutions of (.+)\?$/.exec(s)) || (m = /^Solve (.+)\. Which graph is right\?$/.exec(s))) return graph(solve(m[1]));
  if ((m = /the (greatest|least) integer that (?:makes|is a solution of) (.+?)(?: true\?|\.)$/.exec(s))) { const z = solve(m[2]); worked(right.slice(A.length + 2), z); return only((o) => num(o) === (m![1] === "greatest" ? greatest(z) : least(z))); }
  if ((m = /^Which number is (not )?a solution of (.+)\?$/.exec(s)) && !m[2].startsWith("both")) { const z = solve(m[2]); return only((o) => has(z, num(o)) !== !!m![1]); }
  if ((m = /^Three of these numbers make (.+) true\. Which one does not\?$/.exec(s))) { const z = solve(m[1]); return only((o) => !has(z, num(o))); }
  if ((m = /^Put the numbers in\. Which one makes (.+) true\?$/.exec(s))) { const z = solve(m[1]); return only((o) => has(z, num(o))); }
  if ((m = /^Look at these integers: (.+?)\. How many of them (?:are solutions of|make) (.+?)(?: true)?\?$/.exec(s))) { const l = m[1].split("; "), z = solve(m[2]); expect(new Set(l).size).toBe(6); return isN(l.filter((x) => has(z, num(x))).length, z); }
  if ((m = /^Which inequality has the solution (−?\d+)\?$/.exec(s)) || (m = /^Which inequality is true for x = (−?\d+)\?$/.exec(s))) return only((o) => has(solve(o), num(m![1])));
  if ((m = /^Which number is a solution of both (.+) and (.+)\?$/.exec(s)) || (m = /^Which number makes (.+) true, and (.+), too\?$/.exec(s))) { const [a, b] = [solve(m[1]), solve(m[2])]; return only((o) => has(a, num(o)) && has(b, num(o))); }
  if ((m = /^Which inequality has the solutions (.+)\?$/.exec(s)) || (m = /^The solutions are (.+)\. Which inequality is it\?$/.exec(s))) return isS(solve(m[1]));
  if ((m = /same graph as (.+)\?$/.exec(s)) || (m = /^The graph of (.+) is also the graph of another/.exec(s))) { expect(all).not.toContain(m[1]); return isS(solve(m[1])); }
  if ((m = /^The solutions of (.+) are (.+)\. Which number is missing\?$/.exec(s)) || (m = /^(.+) has the solutions (.+)\. Find the missing number\.$/.exec(s))) { const z = solve(m[2]); worked(right); return only((o) => { const t = m![1].replace(/___(?=[a-z])/, `${o} × `).replace("___", `(${o})`); return same(solve(t), z); }); }
  if (/does the sign stay|does the sign not turn|does the sign turn around when|must you turn the sign/.test(s)) { const stay = /stay|not turn/.test(s); return only((o) => { const [l, w] = o.split(/ ([<>≤≥]) /); expect(l).toMatch(/[a-z]/); return (solve(o).q === w) === stay; }); }
  // ---- words ----
  if ((m = /^“(.+)\.” Which equation says this\?$/.exec(s)) || (m = /^Which equation means: (.+)\?$/.exec(s))) return isS(solve(sentence(m[1])), false);
  if ((m = /^Which sentence says (.+)\?$/.exec(s)) || (m = /^Read (.+)\. Which sentence means the same\?$/.exec(s))) { worked(right); const z = solve(m[1]); return only((o) => same(solve(sentence(o)), z)); }
  if ((m = /Which story (?:fits|belongs to) (.+)\?$/.exec(s))) { worked(right); const z = solve(m[1]); return only((o) => same(solve(ticket(o)), z)); }
  if ((m = /^A \w+ is (\d+) longer than it is wide\. Its perimeter is (\d+)\. How (long|wide) is it\?$/.exec(s))) { const w = (Number(m[2]) / 2 - Number(m[1])) / 2; return isN(m[3] === "wide" ? w : w + Number(m[1]), { q: "=", n: w }); }
  if ((m = /^(?:The sum of three integers in a row is|Three integers in a row add up to) (−?\d+)\. .*(greatest|least)/.exec(s))) { const n = (num(m[1]) - 3) / 3; expect(Number.isInteger(n)).toBe(true); return isN(m[2] === "least" ? n : n + 2, { q: "=", n }); }
  const e = tell(sp);
  if (e) { const z = solve(e); if (/Which equation/.test(s)) return isS(z, false); return isN(z.n, z); }
  for (const [re, f] of IN) if ((m = re.exec(s))) { const z = solve(f(m)); ok(z); return only((o) => same(solve(o), z)); }
  for (const [re, f] of WH) if (re.test(s)) { const z = solve(f(s.match(/\d+(?:\.\d+)?/g)!)); worked(right.slice(A.length + 2), /[a-z] ≤|[a-z] ≥/.test(right) ? z : undefined); return only((o) => num(o) === (up(z.q) ? least(z) : greatest(z))); }
  if ((m = /shows that [a-z] is (.+) (−?\d+)\?$/.exec(s)) || (m = /^All numbers [a-z] are (.+) (−?\d+)\. Which graph/.exec(s))) { expect(REL[m[1]], m[1]).toBeTruthy(); return graph({ q: REL[m[1]], n: num(m[2]) }); }
  if ((m = /^Ice cream must be kept at (−?\d+) degrees? or colder/.exec(s))) return graph({ q: "≤", n: num(m[1]) });
  if ((m = /^It never got as cold as (−?\d+) degrees?/.exec(s))) return graph({ q: ">", n: num(m[1]) });
  if ((m = /a player with (−?\d+) or more points stays in/.exec(s))) return graph({ q: "≥", n: num(m[1]) });
  if ((m = /score falls below (−?\d+) is out/.exec(s))) return graph({ q: "<", n: num(m[1]) });
  // ---- steps ----
  if ((m = /^x = (.+) is the solution of (.+)\. Which number is k\?$/.exec(s)) || (m = /^The equation (.+) has the solution x = (.+)\. Find k\.$/.exec(s))) { const [x, t] = s.startsWith("x") ? [m[1], m[2]] : [m[2], m[1]]; worked(right.slice(A.length + 2)); return only((o) => { const [l, r] = t.replace("k", `(${o})`).split(" = "); return near(ev(l, num(x)), num(r)); }); }
  if ((m = /^Multiply both sides of (.+) by (\d+)\. Which/.exec(s)) || (m = /^Which equation do you get from (.+), if you multiply both sides by (\d+)\?$/.exec(s))) { const z = solve(m[1]), [l, r] = m[1].split(" = "), k = Number(m[2]); worked(right); expect(near(ev(A.split(" = ")[0], 3), k * ev(l, 3)) && near(ev(A.split(" = ")[1]), k * ev(r)) && !A.includes("/"), s).toBe(true); return only((o) => same(solve(o), z)); }
  if ((m = /^Which equation has the same solution as (.+)\?$/.exec(s)) || (m = /^(.+) is written in another way\. Which equation is right\?$/.exec(s))) return isS(solve(m[1]), false);
  if ((m = /^In (.+), by which number do you multiply/.exec(s)) || (m = /^(.+): multiply both sides by one number/.exec(s))) { const f = /^(.+?)\(/.exec(m[1])![1]; worked(right); return only((o) => near(num(o) * num(f), 1)); }
  if ((m = /^(.+)\. (?:Which number is missing|What belongs in the gap)\?$/.exec(s)) && m[1].includes("; ")) {
    const l = m[1].split("; "), full = l.filter((t) => !t.includes("___")), z = solve(full[0]); expect(z.q).toBe("="); for (const t of full) expect(eqS(t, full[0]), `${t} in: ${s}`).toBe(true); worked(right.slice(A.length + 2));
    return only((o) => same(solve(l.find((t) => t.includes("___"))!.replace("___", `(${o})`)), z));
  }
  if ((m = /^From (.+) you get (.+)\. What was done to both sides\?$/.exec(s)) || (m = /^Which step leads from (.+) to (.+)\?$/.exec(s))) {
    const [a, b] = [m[1].split(" = "), m[2].split(" = ")]; expect(eqS(m[1], m[2])).toBe(true); worked(right);
    return only((o) => { const k = /^(Add|Subtract|Divide by|Multiply by) (−?\d+)$/.exec(o)!, n = num(k[2]), f = (v: number) => (k[1] === "Add" ? v + n : k[1] === "Subtract" ? v - n : k[1] === "Divide by" ? v / n : v * n); return near(f(ev(a[1])), ev(b[1])) && [0, 1, 4].every((x) => near(f(ev(a[0], x)), ev(b[0], x))); });
  }
  if ((m = new RegExp(`^\\w+ solves (${EQ})\\. Step 1: (${EQ})\\. Step 2: (${EQ})\\. Step 3: (${EQ})\\. `).exec(s))) {
    const l = m.slice(1), z = l.map(solve); let bad = z.findIndex((x, i) => i > 0 && !same(x, z[i - 1])); for (let i = Math.max(1, bad + 1); i < 4; i++) if (bad > 0) expect(same(z[i], z[i - 1]), `one mistake only: ${s}`).toBe(true);
    if (bad < 0) bad = 4; for (const t of [right]) worked(t); expect([...all].sort()).toEqual(["No step is wrong", "Step 1", "Step 2", "Step 3"]); expect(A).toBe(["", "Step 1", "Step 2", "Step 3", "No step is wrong"][bad]); return true;
  }
  void id; return null;
}
