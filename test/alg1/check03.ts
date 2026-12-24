// The check of Algebra 1 Topic 3 (Linear Functions): every question is worked out again from its words, its table or its picture.
// Rules, formulas and equations are tried out with numbers, so another form of the right one counts as right; sequences are built
// step by step; lines, dots and curves are read from the picture. Nothing is taken from the generators.
import { expect } from "vitest";
import type { Question } from "../../src/math/course";
import type { CountPic } from "../../src/render/art-count";
import { clean, ev, gcd } from "../g8/check01";
import { lin, on, type P, pairs, sameLine, through, worked } from "../g8/check02";
import { curveFn, meet } from "../g8/check03";
import { curve, fit, kind, sp } from "../g8/check04";

const abs = Math.abs, eq = (a: number, b: number) => abs(a - b) < 1e-7 * Math.max(1, abs(a));
type F = (x: number) => number;
type Scat = Extract<CountPic, { kind: "scat" }>;
const TRY = [-4, -1, 0, 1, 2.5, 7], sameF = (f: F, g: F) => TRY.every((x) => eq(f(x), g(x)));
/** "f(x) = …", "aₙ = …n + …", "y = …": the function of the letter `v` */
const rule = (e: string, v = /^[A-Za-z]\(([a-z])\)/.exec(e)?.[1] ?? (/^[ab]ₙ/.test(e) ? "n" : "x")): F => { const r = e.split(" = "); expect(r.length, `a rule: ${e}`).toBe(2); const [m, b] = /[a-z]/.test(r[1]) ? lin(r[1], v) : [0, ev(r[1])]; return (x) => m * x + b; };
const nums = (t: string) => [...t.matchAll(/−?\d+(?:\.\d+)?(?:\/\d+)?/g)].map((m) => ev(m[0]));
const isN = (o: string) => /^\$?−?\d+(?:\.\d+)?(?:\/\d+)?$/.test(o), num = (o: string) => ev(o.replace("$", ""));
const low = (t: string) => [...t.matchAll(/(\d+)\/(\d+)/g)].every((m) => gcd(+m[1], +m[2]) === 1 && +m[2] > 1);
const asc = (l: number[]) => [...new Set(l)].sort((a, b) => a - b), eqs = (a: number[], b: number[]) => a.length === b.length && a.every((x, i) => eq(x, b[i]));
const byX = (p: P[]) => [...p].sort((a, b) => a[0] - b[0] || a[1] - b[1]), eqP = (a: P[], b: P[]) => eqs(byX(a).flat(), byX(b).flat());
const isFn = (p: P[]) => p.every(([x, y]) => p.every(([a, b]) => a !== x || b === y)), oneOne = (p: P[]) => isFn(p) && isFn(p.map(([x, y]): P => [y, x]));
const linear = (p: P[]) => p.every((q) => on(through(p[0], p[1]), q)) && new Set(p.map((q) => q[0])).size === p.length;
/** a sequence from its first term and its difference; the explicit and the recursive formula */
const RECF = /^a₁ = (\S+), aₙ = aₙ₋₁ ([+−]) (\S+)$/, sd = (g: string, d: string) => (g === "−" ? -1 : 1) * ev(d);
const terms = (o: string): number[] => { const m = RECF.exec(o); expect(m, `a recursive formula: ${o}`).not.toBeNull(); const l = [ev(m![1])]; for (let i = 0; i < 24; i++) l.push(l[i] + sd(m![2], m![3])); return l; };
const steps = (l: number[]) => l.slice(1).map((x, i) => x - l[i]), arith = (l: number[]) => steps(l).every((d) => eq(d, l[1] - l[0]));
const SUBS = "₀₁₂₃₄₅₆₇₈₉", sub = (t: string) => Number([...t].map((c) => SUBS.indexOf(c)).join(""));
/** a range "a ≤ v ≤ b" */
const span = (o: string): [string, number, number] | undefined => { const m = /^(\S+) ≤ (\S+) ≤ (\S+)$/.exec(o); return m ? [m[2], ev(m[1]), ev(m[3])] : undefined; };
const ends = (f: F, a: number, b: number): [number, number] => [Math.min(f(a), f(b)), Math.max(f(a), f(b))];
/** equations already tried out: y is a function of x or not */
const FN = new Map<string, boolean>();
/** which thing raises which: the claims of the stories that sound like a cause */
const CLAIM = /bring more|makes? |keeps? people|is the reason|raises/, GO = /^(?:Towns|Homes|Workers|Students|Countries|Employees) .* mostly /;
const NOCAUSE = /[Ss]unglasses|restaurants|children|[Ss]carves|teachers|umbrellas/, CAUSE = /^The (?:speed of a car|hours a heater|temperature and the length|amount of water|weight on a truck|brightness)/;
const THIRD: [RegExp, string][] = [[/^Sales of sunglasses/, "Sunny weather"], [/restaurants/, "The number of people in the town"], [/scarves/, "Cold weather"], [/TV sets/, "The wealth of the country"], [/umbrellas/, "Rain"], [/teachers/, "The size of the school"], [/taller/, "Their age"]];
const WHY: [RegExp, string, string, string][] = [[/running shoes/, "Running shoes make people run", "People who run a lot buy running shoes", "People with a park nearby own the shoes and run more"],
  [/with a tutor/, "The tutor confuses the students", "Low grades lead parents to find a tutor", "After a long illness, students have low grades and a tutor"], [/more ads/, "Ads bring in more buyers", "Higher sales pay for more ads", "Larger companies have both more ads and more sales"],
  [/more police/, "The police cause crimes", "Because of much crime, a city hires more police", "Larger cities have more of both"], [/the doctor/, "The visits make people feel worse", "People go to the doctor because they feel bad", "Older people go more often and feel worse"],
  [/more fans/, "The fans help the players play better", "Good play brings a player more fans", "Players of rich clubs have more fans and better training"]];

export function checkT3(q0: Question, id: string): boolean | null {
  const q: Question = { ...q0, question: clean(q0.question), answer: clean(q0.answer), right: clean(q0.right), wrong: q0.wrong.map((w) => ({ option: clean(w.option), text: clean(w.text) })) };
  const s = q.question, pic = q.pic as CountPic | undefined, bad = q.wrong.map((w) => w.option), L = id.replace("/us", "").split("-")[1], rest = q.right.slice(q.answer.length), n = nums(s), last = s.split(/(?<=[.:]) /).pop()!;
  const pc = (t: string) => t.replace(/(\d+)%/g, "$1/100").replace(/term for n = \d+/g, ""); worked(pc(rest)); for (const w of q.wrong) worked(pc(w.text.replace(rest.replace(/^\.? /, ""), "")));
  const pred = (f: (o: string) => boolean) => { expect(f(q.answer), `${s} → ${q.answer}`).toBe(true); for (const b of bad) expect(f(b), `${s} → ${b} is also right`).toBe(false); return true; };
  const val = (x: number) => { expect(Number.isFinite(x), s).toBe(true); for (const o of [q.answer, ...bad]) expect(isN(o), `${s}: a number ${o}`).toBe(true); expect(low(q.answer), q.answer).toBe(true); return pred((o) => eq(num(o), x)); };
  const say = (t: string) => { expect([q.answer, ...bad], s).toContain(t); return pred((o) => o === t); };
  /** the options are rules of one function name and letter */
  const isF = (f: F, name?: string) => { expect(low(q.answer), q.answer).toBe(true); if (name) for (const o of [q.answer, ...bad]) expect(o.startsWith(`${name} = `), `${s}: ${o}`).toBe(true); return pred((o) => sameF(rule(o), f)); };
  const optPic = (o: string) => { const k = Object.keys(q.optionPics!).find((x) => clean(x) === o); expect(k, o).toBeDefined(); return q.optionPics![k!] as CountPic; };
  const quad = (p = pic) => { if (p?.kind !== "quad4") throw new Error(`a graph: ${s}`); expect(p.sc ?? 1).toBe(1); return p; };
  const rows = (p = pic, k?: number) => { if (p?.kind !== "rtab") throw new Error(`a table: ${s}`); return new Map(p.heads.map((h, i) => [clean(h), p.rows[i].map((c) => (/k/.test(String(c)) && k !== undefined ? ev(clean(String(c)), { k }) : /[k?]/.test(String(c)) ? NaN : ev(clean(String(c)))))])); };
  const inp = (m: Map<string, number[]>) => { const k = [...m.keys()].find((h) => /^[a-z]$/.test(h))!; expect(k, s).toBeDefined(); return k; };
  const tab = (p = pic, k?: number): P[] => { const m = rows(p, k), i = inp(m), o = [...m.keys()].filter((h) => h !== i); expect(o.length, s).toBe(1); return m.get(i)!.map((x, j) => [x, m.get(o[0])![j]]); };
  const fRow = () => [...rows().keys()].find((h) => /\(/.test(h))!;
  const arr = (p = pic): P[] => { if (p?.kind !== "arrows") throw new Error(`arrows: ${s}`); return p.to.map(([a, b]) => [ev(clean(p.l[a])), ev(clean(p.r[b]))]); };
  const setOf = (o: string) => asc(nums(/^\{.*\}$/.test(o) ? o : "")), sets = (l: number[]) => pred((o) => eqs(setOf(o), asc(l)));
  /** the graph with this name as a function: a line, or a curve of straight pieces */
  const g = (name?: string): F => { const p = quad(), l = (p.lns ?? []).filter((x) => !name || p.lns!.length === 1 || x.n === name); if (l.length === 1) { const t = through(l[0].p[0], l[0].p[1]); return (x) => t.m * x + t.b; } const c = p.crv as P[][]; expect(curveFn(c), s).toBe(true); return (x) => { const m = meet(c, x, 0); expect(m.length, s).toBe(1); return Math.round(m[0] * 1e6) / 1e6; }; };
  const inside = (x: number, y: number) => { const p = quad() as { x: number; y: number }; expect(abs(x) <= p.x && abs(y) <= p.y && Number.isInteger(x) && Number.isInteger(y), `${s}: on the grid (${x}, ${y})`).toBe(true); };
  const scat = (): Scat => { if (pic?.kind !== "scat") throw new Error(`a scatter plot: ${s}`); for (const [x, y] of pic.pts) expect(x >= (pic.x0 ?? 0) && x <= (pic.x0 ?? 0) + pic.nx * pic.sx && y >= (pic.y0 ?? 0) && y <= (pic.y0 ?? 0) + pic.ny * pic.sy, `${s}: a dot in the picture`).toBe(true); return pic; };
  const sLine = () => { const l = scat().lns!; expect(l.length, s).toBe(1); return through(l[0].p[0], l[0].p[1]); };

  if (L === "3.1.1") {
    const dom = /domain|Which x/.test(last);
    if ((pic as { crv?: P[][] } | undefined)?.crv?.length) { const p = quad(), c = (p.crv as P[][]).flat(); expect(curveFn(p.crv as P[][])).toBe(true); expect(Math.min(...c.map((a) => a[0])) <= -p.x + 1 || Math.max(...c.map((a) => abs(a[1]))) >= p.y - 0.1).toBe(true); if (dom) return say("All real numbers");
      const ys = c.map((a) => a[1]), up = Math.max(...ys) >= p.y - 0.1, e = Math.round(up ? Math.min(...ys) : Math.max(...ys)); expect(up !== Math.min(...ys) <= -p.y + 0.1, s).toBe(true); return say(`y ${up ? "≥" : "≤"} ${String(e).replace("-", "−")}`); }
    if (pic) return sets(quad().pts.map((p) => p[dom ? 0 : 1]));
    if (/pairs|relation/.test(s) && !/f\(x\)/.test(s)) return sets(pairs(s).map((p) => p[dom ? 0 : 1]));
    const e = /((?:f\(x\)|y) = [^ ]*x(?: [+−] [\d/.]+)?)/.exec(s)!, f = rule(e[1]); if (/\{/.test(s)) { const l = nums(/\{(.*?)\}/.exec(s)![1]); if (/only the outputs|has the range|The range of/.test(s)) return pred((o) => eqs(asc(setOf(o).map(f)), asc(l)) && setOf(o).length === l.length); return sets(l.map(f)); }
    const m = /(−?[\d.]+) ≤ x ≤ (−?[\d.]+)/.exec(s)!, w = ends(f, ev(m[1]), ev(m[2])); return pred((o) => { const a = span(o); return !!a && a[0] === "y" && eq(a[1], w[0]) && eq(a[2], w[1]); });
  }
  if (L === "3.1.2") {
    const iv = (a: number, b: number, v: string) => pred((o) => { const t = span(o); return !!t && t[0] === v && eq(t[1], a) && eq(t[2], b); });
    const name = /([A-Za-z])\(([a-z])\)/.exec(s)!, dom = /domain|Which numbers/.test(last);
    if (/makes? sense/.test(last)) { expect(Number.isInteger(n[0])).toBe(true); return say(`Whole numbers from 0 to ${n[0]}`); }
    if (/until it lands|nothing is left|is empty/.test(s)) return dom ? iv(0, n[0] / n[1], name[2]) : iv(0, n[0], name[0]);
    if (/up to|full with/.test(s)) { expect(n.length).toBe(3); expect(n[2] > n[0]).toBe(true); return dom ? iv(0, (n[2] - n[0]) / n[1], name[2]) : iv(n[0], n[2], name[0]); }
    const e = /^([A-Za-z]\([a-z]\) = \S+(?: [+−] \S+)) is/.exec(s)!, m = /for (\d+) to (\d+) hours/.exec(s) ?? /for (\d+) ≤ [a-z] ≤ (\d+)/.exec(s)!, w = ends(rule(e[1]), +m[1], +m[2]); return iv(w[0], w[1], name[0]);
  }
  if (L === "3.1.3") {
    if (/equation/.test(s)) { const fnOf = (o: string) => { const w = FN.get(o); if (w !== undefined) return w; const [a, b] = o.split(" = ").map((e) => (x: number, y: number) => ev(e.replace(/\|([^|]+)\|/g, (_, i: string) => `(${abs(ev(i, { x, y }))})`), { x, y })); const at: P[] = []; for (let x = -40; x <= 40; x++) for (let y = -24; y <= 24; y++) if (eq(a(x, y), b(x, y))) at.push([x, y]); expect(at.length > 1, `points of ${o}`).toBe(true); const f = isFn(at); FN.set(o, f); return f; }; const no = /not/.test(s); return pred((o) => fnOf(o) !== no); }
    if (/two (?:solutions|points)/.test(s)) { const c = n[n.length - 1] * (/y² − /.test(s) ? 1 : 1), k = /y²(?: ([+−]) (\d+))?/.exec(s)!; expect(k, s).not.toBeNull(); expect(Number.isFinite(c)).toBe(true); const b = k[2] ? sd(k[1], k[2]) : 0; return pred((o) => { const [p, r] = pairs(o); return [p, r].every(([x, y]) => eq(x, y * y + b)) && p[0] === r[0] && p[1] !== r[1]; }); }
    if (/\bk\b/.test(s)) { const m = /^\((.+?), (−?\d+)\)/.exec(s)!, p = pairs(s).filter((_, i) => i < 9); return pred((o) => { const k = num(o), a: P[] = [[ev(m[1], { k }), ev(m[2])], ...p]; return !isFn(a); }); }
    if (q.optionPics) return pred((o) => { const p = arr(optPic(o)); expect(eqP([...o.matchAll(/(−?\d+) to (−?\d+)/g)].map((m): P => [ev(m[1]), ev(m[2])]), p), `${o}: the picture`).toBe(true); const c = optPic(o) as Extract<CountPic, { kind: "arrows" }>; expect(c.l.every((_, i) => c.to.some((t) => t[0] === i)), o).toBe(true); return oneOne(p); });
    const p = pairs(s); if (/new pair|can you add/.test(s)) { expect(oneOne(p)).toBe(true); return pred((o) => oneOne([...p, ...pairs(o)])); }
    return say(!isFn(p) ? "No function: an x repeats" : oneOne(p) ? "Function, and one-to-one" : "Function, but not one-to-one");
  }
  if (L === "3.1.4") {
    if (q.optionPics) { const w = /table/.test(s) ? (() => { const [a, b] = [/x: ([^y]*?) and/, /y: ([^.?:]*)/].map((r) => nums(r.exec(s)![1])); expect(a.length).toBe(b.length); return a.map((x, i): P => [x, b[i]]); })() : pairs(s); return pred((o) => { const c = optPic(o); return eqP(c.kind === "arrows" ? arr(c) : quad(c).pts.map(([x, y]): P => [x, y]), w); }); }
    if (/\{/.test(s)) { const m = /y = (.+?)(?= has|\.)/.exec(s)!, X = nums(/\{(.*?)\}/.exec(s)![1]); return pred((o) => { const p = pairs(o); return eqs(asc(p.map((a) => a[0])), asc(X)) && p.length === X.length && p.every(([x, y]) => eq(y, ev(m[1].replace(/\|x\|/, `(${abs(x)})`), { x }))); }); }
    if (/pair is missing|not in the list|no arrow|not fit/.test(s)) { const a = arr(), b = pairs(s), has = (l: P[], p: P) => l.some((c) => c[0] === p[0] && c[1] === p[1]); return pred((o) => { const p = pairs(o)[0]; return /is missing|not in the list/.test(s) ? has(a, p) && !has(b, p) : has(b, p) && !has(a, p); }); }
    const p = pic!.kind === "arrows" ? arr() : quad().pts.map(([x, y]): P => [x, y]); return pred((o) => eqP(pairs(o), p));
  }
  if (L === "3.1.5") {
    /** the y-values at x = a: open circles do not count */
    const atA = (p: ReturnType<typeof quad>, a: number) => asc([...meet(p.crv as P[][], a, 0).filter((y) => !(p.opn ?? []).some((c) => c[0] === a && abs(c[1] - y) < 0.05) || p.pts.some((c) => c[0] === a && c[1] === y)), ...p.pts.filter((c) => c[0] === a).map((c) => c[1])].map((y) => Math.round(y * 100) / 100));
    const pieces = (p: ReturnType<typeof quad>) => { const a = [...p.pts, ...(p.opn ?? [])].map((c) => c[0]); expect(new Set(a).size === 1 && a.length === 2, s).toBe(true); for (let x = -3.95; x < 4; x += 0.1) expect(meet(p.crv as P[][], x, 0).length <= 1, s).toBe(true); return a[0]; };
    if (/pieces|these graphs/.test(s)) { const no = /is not a function/.test(s); return pred((o) => { const p = quad(optPic(o)), a = pieces(p); expect(o.startsWith(`Two pieces that end at x = ${String(a).replace("-", "−")}, `), o).toBe(true); for (const m of o.matchAll(/(open|closed) at y = (−?\d+)/g)) expect((m[1] === "open" ? p.opn! : p.pts).some((c) => c[1] === ev(m[2])), o).toBe(true); return atA(p, a).length > 1 === no; }); }
    if (q.optionPics) { const no = /fails|can a vertical/.test(s); return pred((o) => { const c = quad(optPic(o)).crv as P[][], m = /through \((−?\d+), (−?\d+)\)|at \((−?\d+), (−?\d+)\)/.exec(o); if (m) { const [x, y] = [ev(m[1] ?? m[3]), ev(m[2] ?? m[4])]; expect(meet(c, x, 0).some((v) => abs(v - y) < 0.05) || meet(c, y, 1).some((v) => abs(v - x) < 0.05), `${o}: the picture`).toBe(true); } return curveFn(c) !== no; }); }
    if (/two points/.test(s)) { const p = quad().pts, f = (c: string) => p.find((a) => a[2] === c)!; return pred((o) => { const [a, b] = o.split(" and ").map(f); return a[0] === b[0] && a[1] !== b[1]; }); }
    if (/^How often|^At how many/.test(s)) return val(meet(quad().crv as P[][], n[0], 0).length);
    if (/circle/.test(s)) { const c = (quad().crv as P[][]).flat(); return pred((o) => { const m = /^The points with ([xy]) ([≤≥]) (−?\d+)$/.exec(o)!, i = m[1] === "x" ? 0 : 1, v = ev(m[3]), h = c.filter((p) => (m[2] === "≥" ? p[i] >= v - 0.001 : p[i] <= v + 0.001)); expect(h.length > 5, o).toBe(true); return h.every((p) => h.every((r) => abs(p[0] - r[0]) > 0.005 || abs(p[1] - r[1]) < 0.5)); }); }
    const p = quad(), y = atA(p, n[0]); expect(pieces(p)).toBe(n[0]); return say(y.length === 2 ? "Two y-values, so no function" : y.length ? `One y-value, ${String(y[0]).replace("-", "−")}` : "No y-value at all");
  }
  if (L === "3.2.1") {
    const p = tab(); expect(linear(p), s).toBe(true); const t = through(p[0], p[1]), h = fRow(), a = pairs(s.replace(/([a-z])\((\S+)\) = (\S+?)(?=[.,?])/g, "($2, $3)"));
    if (/parallel|same slope/.test(s)) { expect(a.length, s).toBe(1); return isF((x) => t.m * (x - a[0][0]) + a[0][1], "g(x)"); }
    if (/f\(x\)|names of the rows|function f|rule of f/.test(s)) expect(h[0]).toBe("f"); return isF((x) => t.m * x + t.b, h);
  }
  if (L === "3.2.2") {
    const at = (name: string, x: number) => { const y = g(name)(x); inside(x, y); return y; };
    if (/For which x|^Solve/.test(s)) { const f = g(), w = [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5].filter((x) => eq(f(x), n[0])); expect(w.length, s).toBe(1); inside(w[0], n[0]); return val(w[0]); }
    const m = /([a-z])\(([a-z])\((−?\d+)\)\)/.exec(s); if (m) return val(at(m[1], at(m[2], ev(m[3]))));
    const c = /([a-z])\((−?\d+)\) ([+−]) ([a-z])\((−?\d+)\)/.exec(s); if (c) return val(at(c[1], ev(c[2])) + (c[3] === "−" ? -1 : 1) * at(c[4], ev(c[5])));
    const o = [...s.matchAll(/([a-z])\((−?\d+)\)/g)]; expect(o.length, s).toBe(1); return val(at(o[0][1], ev(o[0][2])));
  }
  if (L === "3.2.3") {
    if (pic?.kind !== "plane") return null; expect(pic.lns!.length).toBe(1); const t = through(pic.lns![0].p[0], pic.lns![0].p[1]), f: F = (x) => t.m * x + t.b, X = pic.x * (pic.sx ?? 1), Y = pic.y * (pic.sy ?? 1), more = /The line goes on\./.test(s);
    const seen = (x: number, y: number) => expect(x >= 0 && y >= 0 && x <= X && y <= Y, `${s}: ${more ? "not " : ""}in the picture`).toBe(!more), y = (x: number) => { seen(x, f(x)); return f(x); }, inv = (v: number) => { const x = (v - t.b) / t.m; seen(x, v); return x; };
    for (const w of [pic.xl!, pic.yl!]) if (!/When is/.test(s)) expect(new RegExp(`${w.replace(/s$/, "")}|\\$|money|much`).test(s + q.answer), `${s}: ${w}`).toBe(true);
    if (/^N\(/.test(s)) { const N = rule(s.split(/ is for/)[0]), m = /How much more is N\((\d+)\) than [A-Z]\((\d+)\)/.exec(s)!; expect(m[1]).toBe(m[2]); return val(N(+m[1]) - y(+m[1])); }
    const l = nums(last); if (/When is|^After how many|do you get for/.test(last)) return val(inv(l[0]));
    if (l.length === 2) { if (/How much more do/.test(last)) return val(y(l[0]) - y(l[1])); expect(/from .* to /.test(last), s).toBe(true); return val(abs(y(l[1]) - y(l[0]))); } expect(l.length, s).toBe(1); return val(y(l[0]));
  }
  if (L === "3.2.4") {
    if (q.optionPics) return pred((o) => { const p = tab(optPic(o)), [a, b] = o.split("; ").map((t) => nums(t.split(": ")[1])); expect(eqs(a, p.map((c) => c[0])) && eqs(b, p.map((c) => c[1])), `${o}: the picture`).toBe(true); return linear(p); });
    if (/\bk\b/.test(s)) return pred((o) => linear(tab(pic, num(o))));
    const p = tab(); if (/Why\?/.test(s)) { const l = linear(p), d = p.slice(1).map((a, i) => a[1] - p[i][1]), h = p.slice(1).map((a, i) => a[0] - p[i][0]); return pred((o) => { expect(/^(Linear|Not linear): /.test(o)).toBe(true); if (o.startsWith("Linear") !== l) return false; return /same amount/.test(o) ? d.every((x) => eq(x, d[0])) : /steps of x/.test(o) ? false : /rate of change/.test(o) && h.length > 1; }); }
    if (/One value is wrong|does not fit/.test(s)) { expect(linear(p)).toBe(false); return pred((o) => { const c = pairs(o)[0], i = p.findIndex((a) => eqP([a], [c])); expect(i, o).toBeGreaterThanOrEqual(0); return linear(p.filter((_, j) => j !== i)); }); }
    expect(linear(p), s).toBe(true); return pred((o) => { const c = pairs(o)[0]; expect(p.every((a) => a[0] !== c[0]), o).toBe(true); return linear([...p, c]); });
  }
  if (L === "3.2.5") {
    const m = rows(), k = inp(m), x = m.get(k)!, e = /([a-z])\(x\) = (.+?)(?=\. (?:Which|What|First)|, but m |, and )/.exec(s)!; expect(e, s).not.toBeNull(); const h = `${e[1]}(x)`, y = m.get(h)!, gaps = [...m.values()].flat().filter(Number.isNaN); expect(gaps.length, s).toBe(1);
    const src = /f\(x\)/.test(e[2]) ? m.get("f(x)")! : x, r = e[2].replace(/f\(x\)/, "x"); let f: F;
    if (/mx/.test(r)) { const b = lin(r.replace("mx", "0x"), "x")[1], i = x.findIndex((a, j) => a !== 0 && !Number.isNaN(a) && !Number.isNaN(y[j])), v = (y[i] - b) / x[i]; f = (a) => v * a + b; } else { const [a, b] = lin(r, "x"); f = (c) => a * c + b; }
    y.forEach((v, i) => { if (!Number.isNaN(v) && !Number.isNaN(src[i])) expect(eq(f(src[i]), v), `${s}: the table`).toBe(true); });
    return pred((o) => { expect(isN(o), o).toBe(true); const v = num(o), i = y.findIndex(Number.isNaN), j = src.findIndex(Number.isNaN); expect(i >= 0 || j >= 0, s).toBe(true); return i >= 0 ? eq(f(src[i]), v) : eq(f(v), y[j]); });
  }
  if (L === "3.2.6") {
    if (/income/.test(s)) { const m = /([RC])\((\d+)\) (?:([+−]) [RC]\((\d+)\) = (\d+)|= [RC]\((\d+)\))/.exec(s)!; expect(m, s).not.toBeNull(); expect(m[2]).toBe(m[4] ?? m[6]); const w = m[6] ? "there is no profit and no loss" : m[3] === "+" ? `income and cost are $${m[5]} together` : m[1] === "R" ? `the profit is $${m[5]}` : `the loss is $${m[5]}`; return pred((o) => new RegExp(`^With ${m[2]} (shirts|cakes|lamps), (.*)$`).exec(o)?.[2] === w); }
    const [, F0, v] = /^([A-Z])\(([a-z])\)/.exec(s)!, u = { C: ["tickets?", "costs? \\$"], P: ["hours?(?: of work)?", "brings? \\$"], S: ["", ""], V: ["", ""] }[F0]!, day = F0 === "S" ? "day" : "week";
    const one = (a: number, b: number) => new RegExp(u[0] ? `^${a} ${u[0]} ${u[1]}${b}$` : F0 === "S" ? `^After ${a} days?, there are ${b} songs$` : `^After ${a} weeks?, the video has ${b} views$`);
    if (/expression|How do you write (?!this)/.test(last)) { const k = n[n.length - 1], w = /more than (?:the|after)/.test(last) ? `${F0}(${v}) + ${k}` : /times as many/.test(last) ? `${F0}(${k}${v})` : /times the/.test(last) ? `${k}${F0}(${v})` : /# later|later\?|more (?:tickets|hours)/.test(last) ? `${F0}(${v} + ${k})` : ""; return say(w); }
    const quo = /“(.*)\.”/.exec(s); if (quo) return pred((o) => { const m = /^([A-Z])\((\d+)\) = (\d+)$/.exec(o); return !!m && m[1] === F0 && one(+m[2], +m[3]).test(quo[1]); });
    const df = /[A-Z]\((\d+)\) − [A-Z]\((\d+)\) = (\d+)/.exec(s); if (df) { const [a, b, d] = df.slice(1).map(Number); expect(a > b).toBe(true); return pred((o) => { const l = nums(o); return u[0] ? new RegExp(` ${u[1]}${d} more than ${b}$`).test(o) && l[0] === a : new RegExp(`^From ${day} ${b} to ${day} ${a}, `).test(o) && l[2] === d; }); }
    const st = new RegExp(`${F0}\\(${v} \\+ 1\\) = ${F0}\\(${v}\\) \\+ (\\d+)`).exec(s); if (st) return pred((o) => new RegExp(`^(?:Each (?:day|week), |One more (?:ticket|hour) ).*\\b${st[1]}\\b`).test(o));
    const m = /[A-Z]\((\d+)\) = (\d+)/.exec(s)!; return pred((o) => one(+m[1], +m[2]).test(o));
  }
  if (L === "3.3.1") {
    const T: F = (x) => 3.7 * x - 2.3, f0 = /f\(x\) = ([^,.]*?x(?: [+−] \d+)?)(?=[ ,.]|$)/.exec(s.replace(/g\(x\) = f\(x[^,.]*/, "")), f: F = f0 ? rule(`f(x) = ${f0[1]}`) : T;
    /** g from f, as in "−2f(x) + 3", "f(x − 4)", "f(3x)" */
    const made = (t: string, h: F, k?: number): F => { const m = /^(−|−?\d+)?f\((.+?)\)(?: ([+−]) (\d+))?$/.exec(t); expect(m, `g from f: ${t}`).not.toBeNull(); const c = !m![1] ? 1 : m![1] === "−" ? -1 : ev(m![1]), d = m![3] ? sd(m![3], m![4]) : 0; return (x) => c * h(ev(m![2], { x, k: k ?? 0 })) + d; };
    const mv = (o: string): F => { const m = /^(\d+) units? (up|down|left|right)$/.exec(o)!, k = +m[1]; return m[2] === "up" ? (x) => T(x) + k : m[2] === "down" ? (x) => T(x) - k : m[2] === "left" ? (x) => T(x + k) : (x) => T(x - k); };
    if (/moves? the same way|graph of f move/.test(s)) { const G = made(/g\(x\) = (.+?)(?=[.]|$)/.exec(s)![1], T); return pred((o) => sameF(mv(o), G)); }
    if (pic) { const a = g("f"), b = g("g"); expect((pic as { lns: unknown[] }).lns.length).toBe(2); expect(sameF(a, b)).toBe(false); return pred((o) => sameF(made(o.split(" = ")[1], a), b)); }
    if (/f\(x \+ k\)/.test(s)) { const G = rule(`g(x) = ${/g\(x\) = (\S+(?: [+−] \d+)?)(?=[ .])/.exec(s)![1]}`); return pred((o) => sameF((x) => f(x + num(o)), G)); }
    const by = /multiplied by (−?\d+)/.exec(s), m = /moves (\d+) units? (up|down|left|right)/.exec(s); if (m) { const c = by ? ev(by[1]) : 1, k = +m[1], h: F = (x) => c * f(x); return isF(m[2] === "up" ? (x) => h(x) + k : m[2] === "down" ? (x) => h(x) - k : m[2] === "left" ? (x) => h(x + k) : (x) => h(x - k), "g(x)"); }
    return isF(made((/g\(x\) = (.+?)(?=\. What)/.exec(s) ?? /function g is (.+?), and/.exec(s))![1], f), "g(x)");
  }
  if (L === "3.4.1" || L === "3.4.2" || L === "3.4.3") {
    /** right: the first terms of the option are those of the sequence */
    const seq = (t: F) => { const N = Array.from({ length: 9 }, (_, i) => i + 1); expect(low(q.answer), q.answer).toBe(true); return pred((o) => { const h = o.startsWith("a₁") ? terms(o) : undefined; return N.every((k) => eq(h ? h[k - 1] : rule(o)(k), t(k))); }); };
    const rec = /a₁ = (\S+), aₙ = aₙ₋₁ ([+−]) ([\d/]+)/.exec(s), ex = /aₙ = ((?:−?[\d/]* ?)n(?: [+−] [\d/]+)?|\d+ [+−] \d+\(n − 1\))/.exec(s.replace(/n (?=and combine|as a|shows)/g, "n ")); const from = (a: number, d: number): F => (k) => a + (k - 1) * d;
    if (rec) { const t = from(ev(rec[1]), sd(rec[2], rec[3])), k = /n = (\d+)/.exec(s) ?? /the (\d+)(?:st|nd|rd|th) term/.exec(s), u = /Find a([₀-₉]+)/.exec(s); return k || u ? val(t(u ? sub(u[1]) : +k![1])) : seq(t); }
    if (/f\(n − 1\)/.test(s)) { const m = /f\(1\) = (\S+) and f\(n\) = f\(n − 1\) ([+−]) ([\d/]+)/.exec(s)!; return seq(from(ev(m[1]), sd(m[2], m[3]))); }
    if (ex && /every|a₁, a₃, a₅/.test(s)) { const t = rule(`aₙ = ${ex[1]}`), w = { second: 2, third: 3, fourth: 4, fifth: 5 }[/every (\w+) term/.exec(s)?.[1] ?? "second"]!, a = /a₁, a₃, a₅/.test(s) ? 1 : sub(/(?:Take|starts with) a([₀-₉]+)/.exec(s)![1]); expect(q.answer.startsWith("bₙ")).toBe(true); return seq((k) => t(a + (k - 1) * w)); }
    if (ex) { expect(/recursive/.test(s) === q.answer.startsWith("a₁"), s).toBe(true); return seq(rule(`aₙ = ${ex[1]}`)); }
    if (/starts with/.test(s)) { const l = nums(s); expect(l.length === 4 && arith(l), s).toBe(true); return seq(from(l[0], l[1] - l[0])); }
    if (pic) { const m = [...rows().values()].map((v) => v), p = m[0].map((x, i): P => [x, m[1][i]]); expect(linear(p) && [...rows().keys()][0] === "n").toBe(true); const t = through(p[0], p[1]); return seq((k) => t.m * k + t.b); }
    const two = /a([₀-₉]+) = (\S+) and a([₀-₉]+) = (\S+?)\./.exec(s); if (two) { const t = through([sub(two[1]), ev(two[2])], [sub(two[3]), ev(two[4])]); return seq((k) => t.m * k + t.b); }
    if (/The \d+(?:st|nd|rd|th) term/.test(s)) { const t = through([n[0], n[1]], [n[2], n[3]]); return seq((k) => t.m * k + t.b); }
    if (/after n (payments|hours)/.test(s)) return seq((k) => n[0] - n[1] * k);
    if (/orders in week 1/.test(s)) return seq(from(n[0], n[2])); if (/On day 1/.test(s)) return seq(from(n[1], n[2])); if (/first row of a theater/.test(s)) return seq(from(n[0], n[1])); return null;
  }
  if (L === "3.4.4") {
    if (/^(In w|W)hich sequence/.test(s)) return pred((o) => arith(nums(o)));
    if (/\?,/.test(s)) { const l = s.split(":")[0].split(", ").map((t) => t.trim()); expect(l.length).toBe(5); return pred((o) => arith(l.map((t) => (t === "?" ? num(o) : ev(t))))); }
    if (/For which x are|What is x\?/.test(s)) { const t = (/are (.+?), (.+?),? (?:and )?(\S+ [+−] \d+|\d*x) the first/.exec(s) ?? /The terms (.+?), (.+?) and (.+?) are/.exec(s))!.slice(1); return pred((o) => { const x = num(o), l = t.map((e) => ev(e, { x })); return arith(l) && !eq(l[0], l[1]); }); }
    const l = nums(s.split("…")[0].replace(/\d+(?:st|nd|rd|th)/, "")); expect(l.length >= 3 && arith(l), s).toBe(true); const d = l[1] - l[0], t = (k: number) => l[0] + (k - 1) * d;
    const k = /(?:its|the) (\d+)(?:st|nd|rd|th) term/.exec(s); if (k) return val(t(+k[1])); const v = nums(s.split("…")[1])[0]; return pred((o) => Number.isInteger(num(o)) && eq(t(num(o)), v));
  }
  if (L === "3.5.1") {
    const p = scat(), D = p.pts as P[]; if (!p.lns && !/percent/.test(s)) { const r = fit(sp(p)).r; if (kind(sp(p)) === "none") return say("The two numbers have no clear connection"); expect(abs(r) > 0.45, `${s}: a clear trend, r = ${r}`).toBe(true); return say(`More ${p.xl} mostly go with ${r > 0 ? "more" : "fewer"} ${p.yl}`); }
    if (/percent/.test(s)) { const m = /(more|fewer) than \$?(\d+)/i.exec(s)!, v = +m[2]; expect(D.every((a) => a[1] !== v), s).toBe(true); const c = D.filter((a) => (/more/i.test(m[1]) ? a[1] > v : a[1] < v)).length; return pred((o) => { expect(/^[\d.]+%$/.test(o)).toBe(true); return eq(Number(o.slice(0, -1)), (100 * c) / D.length); }); }
    const t = sLine(), h: F = (x) => t.m * x + t.b, e = D.map((a) => (a[1] - h(a[0])) / p.sy);
    if (/too little|too much|real values/.test(s)) { expect(e.every((x) => abs(x) > 0.2), `${s}: ${e}`).toBe(true); const up = /too little|greater/.test(s); return val(e.filter((x) => (up ? x > 0 : x < 0)).length); }
    if (/more .* go with|fewer .* go with|does the line predict\?/.test(s)) { const k = /(\d+) more/.exec(s)!; expect(/fewer/.test(s) === t.m < 0).toBe(true); return val(abs(t.m * +k[1])); }
    const lab = p.lab!; if (/^(Which dot with|For which dot)/.test(s)) { const far = /farthest|worst/.test(s), l = lab.map((c, i) => [c, abs(e[i])] as const).filter((c) => c[0]), b = [...l].sort((a, c) => (far ? c[1] - a[1] : a[1] - c[1])); expect(l.length === 4 && abs(b[0][1] - b[1][1]) > 0.3, `${s}: ${b}`).toBe(true); return say(b[0][0]); }
    if (/^A has/.test(s)) { const i = lab.indexOf("A"), v = D[i][1] - h(D[i][0]); expect(/more .* than the line/.test(s) === v > 0).toBe(true); return val(abs(v)); }
    if (/is A (above|below) the line/.test(s)) { const i = lab.indexOf("A"), v = D[i][1] - h(D[i][0]); expect(/above/.test(s) === v > 0).toBe(true); return val(abs(v)); } return null;
  }
  if (L === "3.5.2") {
    if (pic?.kind === "scat") { const t = sLine(), p = scat(); if (p.ring) expect(p.ring.length === 2 && p.ring.every((c) => on(t, c as P)), s).toBe(true); expect(abs(fit(sp(p)).r) > 0.5 && Math.sign(fit(sp(p)).r) === Math.sign(t.m)).toBe(true); expect(/axes/.test(s)).toBe(!!(p.x0 || p.y0)); return isF((x) => t.m * x + t.b, "y"); }
    if (pic) { const p = tab(pic), sq = (o: string) => { const f = rule(o); return p.reduce((a, [x, y]) => a + (y - f(x)) ** 2, 0); }, w = [q.answer, ...bad].sort((a, b) => sq(a) - sq(b)); expect(sq(w[0]) * 3 < sq(w[1]), `${s}: one best line ${w}`).toBe(true); return say(w[0]); }
    const m = /y = (−?\d*x [+−] \d+)/.exec(s); if (m) { const k = +(/from (\d+) years later/.exec(s) ?? /should be (\d+) years/.exec(s))![1], f = rule(`y = ${m[1]}`); return isF((x) => f(x + k), "y"); }
    const p = pairs(s), t = through(p[0], p[1]); expect(p.length).toBe(2); const x = /for x = (\d+)/.exec(s); return x ? val(t.m * +x[1] + t.b) : isF((a) => t.m * a + t.b, "y");
  }
  if (L === "3.5.3") {
    if (/you want to predict|depends on/.test(s)) { const m = /^From (.+), you want to predict (.+?)\. What/.exec(s) ?? (() => { const a = /see how (.+) depends on (.+?)\. Which/.exec(s)!; return [a[0], a[2], a[1]]; })(); return say(`Across: ${m[1]}, up: ${m[2]}`); }
    if (/[ap]\.m\./.test(s)) { const T = [...s.matchAll(/(\d+) ([ap])\.m\.|(noon)/g)].map((m) => (m[3] ? 12 : +m[1] + (m[2] === "p" && m[1] !== "12" ? 12 : 0))), y = +/there are (\d+)/.exec(s)![1]; expect(T.length === 2 && !/\.\./.test(s), s).toBe(true); return pred((o) => eqP(pairs(o), [[T[1] - T[0], y]])); }
    if (q.optionPics) { const [a, b] = [/x: ([^y]*?) and/, /y: ([^.?:]*)/].map((r) => nums(r.exec(s)![1])), w = a.map((x, i): P => [x, b[i]]); expect(a.length).toBe(b.length); return pred((o) => { const c = optPic(o) as Scat; expect(eqP(pairs(o), c.pts as P[]), `${o}: the picture`).toBe(true); return eqP(c.pts as P[], w); }); }
    if (/Which scale/.test(s)) { const [lo, hi, k] = n, use = (o: string) => { const [a, b] = nums(o); return a <= lo && a + k * b >= hi ? (hi - lo) / (k * b) : 0; }, w = [q.answer, ...bad].sort((a, b) => use(b) - use(a)); expect(use(w[0]) > 0.5 && use(w[0]) > 1.5 * use(w[1]), s).toBe(true); return say(w[0]); }
    if (/from the corner/.test(s)) { const p = pairs(s)[0], [x0, sx, y0, sy] = /^One space/.test(s) ? [n[2], n[0], n[3], n[1]] : n; return pred((o) => eqs(nums(o), [(p[0] - x0) / sx, (p[1] - y0) / sy])); }
    const a = pairs(s), b = scat().pts as P[], w = a.filter((c) => !b.some((d) => eqP([c], [d]))), v = b.filter((c) => !a.some((d) => eqP([c], [d]))); expect(w.length === 1 && v.length === 1 && a.length === b.length, s).toBe(true); const now = /Where is it now|not one of these/.test(s); return pred((o) => eqP(pairs(o), now ? v : w));
  }
  if (L === "3.6.1") {
    /** the residuals of a plot, in spaces: what they show */
    const show = (c: CountPic): "none" | "hill" | "cup" | "fan" => { const p = c as Scat, z = p.lns![0].p[0][1] / p.sy; expect(p.lns!.length === 1 && p.lns![0].p[1][1] / p.sy === z).toBe(true); const d = sp(p).map(([x, y]): P => [x, y - z]).sort((a, b) => a[0] - b[0]), k = d.length, w = (l: P[]) => l.reduce((a, b) => a + abs(b[1]), 0) / l.length; expect(d.some((a) => a[1] > 0.1) && d.some((a) => a[1] < -0.1), `both sides ${JSON.stringify(p.pts)}`).toBe(true);
      const { e, R } = curve(d); if (R > 0.8) { const mid = d.filter((a) => a[0] > 4 && a[0] < 6), v = e < 0 ? 1 : -1; expect(mid.every((a) => a[1] * v > 0) && d[0][1] * v < 0 && d[k - 1][1] * v < 0, `${s}: the curve and 0 ${JSON.stringify(d)}`).toBe(true); return e < 0 ? "hill" : "cup"; }
      if (w(d.slice(-4)) > 2.45 * w(d.slice(0, 4)) && R < 0.3) return "fan"; expect(kind(sp(p))).toBe("none"); expect(w(d.slice(-4)) < 2.2 * w(d.slice(0, 4)), `${s}: no fan`).toBe(true); return "none"; };
    if (q.optionPics) { const w = /good model|fits the data well/.test(s) ? "none" : /greater x|larger mistakes/.test(s) ? "fan" : "hill", N = { none: "Dots all over, on both sides of the line", hill: "Dots along a curve that opens down", cup: "Dots along a curve that opens up", fan: "Dots that spread out more and more" }; return pred((o) => { const k = show(optPic(o)); expect(N[k]).toBe(o); return k === w; }); }
    if (pic?.kind === "scat") return say({ none: "A line is a good model", hill: "A curve would fit the data better", cup: "A curve would fit the data better", fan: "Predictions get worse for greater x" }[show(pic)]);
    const f = rule(/y = (?:−?[\d.]*x)(?: [+−] \d+)?/.exec(s)![0]), p = pairs(s);
    if (pic) { const l = tab(), far = /farthest/.test(s); return pred((o) => { const c = pairs(o)[0], e = abs(c[1] - f(c[0])); expect(l.some((a) => eqP([a], [c])), o).toBe(true); return l.every((a) => eqP([a], [c]) || (far ? abs(a[1] - f(a[0])) < e : abs(a[1] - f(a[0])) > e)); }); }
    if (/square/.test(s)) { expect(p.length).toBe(3); return val(p.reduce((a, [x, y]) => a + (y - f(x)) ** 2, 0)); } if (p.length) return val(p[0][1] - f(p[0][0]));
    return val(f(+/x = (\d+)/.exec(s)![1]) + ev(/the residual (−?\d+)/.exec(s)![1]));
  }
  if (L === "3.6.2") {
    const r = /r = (−?\d(?:\.\d+)?)/.exec(s); if (/A report says/.test(s)) { const v = ev(r![1]), t = /“r = \S+ (.*)”/.exec(s)![1]; return say(abs(v) > 1 ? "r cannot have this value" : /^Strong/.test(t) ? (expect(abs(v) < 0.3).toBe(true), "r is close to 0, so the correlation is weak") : CLAIM.test(t) && !GO.test(t) ? "The data show a correlation, but no cause" : (expect(/mostly/.test(t) && (/fewer|earn less|drink less/.test(t.split("mostly")[1]) ? v > 0 : v < 0), s).toBe(true), "The sign of r says the opposite")); }
    if (r) { const v = ev(r[1]); expect(abs(v) > 0.7 && abs(v) < 1).toBe(true); return pred((o) => GO.test(o) && /fewer|less/.test(o.split("mostly")[1]) === v < 0); }
    if (/Which test can|Which study with/.test(s)) return pred((o) => /^Draw lots to decide who will .*, then compare the groups$/.test(o));
    if (/cause of both|third thing explains/.test(s)) return say(THIRD.find((t) => t[0].test(s))![1]);
    if (/[Ww]hich pair/.test(s)) { const no = /no cause|only because/.test(s); return pred((o) => { expect(NOCAUSE.test(o) !== CAUSE.test(o), o).toBe(true); return NOCAUSE.test(o) === no; }); }
    const w = WHY.find((t) => t[0].test(s))!; return say(/third thing|neither one/.test(s) ? w[3] : /first thing/.test(s) ? w[1] : w[2]);
  }
  if (L === "3.6.3") {
    const rs = (o: string) => ev(o.replace("r = ", "")); if (/strongest|weakest|closest to|farthest|most widely|spread/.test(s) && !pic) { const st = /strongest|closest to one line|the closest/.test(s), v = [q.answer, ...bad].map((o) => abs(rs(o))); return pred((o) => abs(rs(o)) === (st ? Math.max(...v) : Math.min(...v))); }
    if (pic) { const v = fit(sp(scat())).r, d = (o: string) => abs(rs(o) - v), l = [q.answer, ...bad].sort((a, b) => d(a) - d(b)); expect(d(l[0]) < 0.12 && d(l[1]) > 0.2, `${s}: r is ${v}, ${l}`).toBe(true); return say(l[0]); }
    if (/data set (?:has r|is)/.test(s)) { const f = /multiplied by −/.test(s) ? -1 : 1; return pred((o) => eq(rs(o), f * ev(/(?:has r =|data set is) (−?0\.\d+)/.exec(s)![1]))); }
    if (/^Take each|squared deviations/.test(s)) { const l = nums(s.replace(/r\?/, "")); expect(l.length, s).toBe(3); return val(l[2] / Math.sqrt(l[0] * l[1])); }
    const p = pairs(s); expect(p.length >= 4).toBe(true); return val(Math.round(fit(p).r * 1e9) / 1e9);
  }
  void sameLine; return null;
}
