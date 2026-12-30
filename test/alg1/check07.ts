// The check of Algebra 1 Topic 7 (Polynomials and Factoring): every question is worked out again from its words or its picture. Two expressions
// are compared with several values for their letters (the reader of check06.ts); "factored" and "factored completely" are read from the text: every
// factor is taken apart again here. Tiles are counted, area models multiplied out, and the letters in a question are tried out with every option.
// Every calculation and every identity in a correction is true. Nothing is taken from the generators.
import { expect } from "vitest";
import type { Question } from "../../src/math/course";
import type { CountPic } from "../../src/render/art-count";
import { clean, LET, same, val, worked } from "./check06";

type Kind<K extends string> = Extract<CountPic, { kind: K }>;
type Term = { c: number; e: Record<string, number> };
const UP = "⁰¹²³⁴⁵⁶⁷⁸⁹", abs = Math.abs, eq = (a: number, b: number) => abs(a - b) < 1e-7 * Math.max(1, abs(a), abs(b)), gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : abs(a)), sq = (n: number) => n >= 0 && Number.isInteger(Math.sqrt(n));
const exp = (t: string) => (t ? Number([...t].map((c) => UP.indexOf(c)).join("")) : 1);
/** the terms of a polynomial without parentheses */
const terms = (t: string): Term[] => {
  const l = ` ${t.startsWith("−") ? "" : "+ "}${t.replace(/^−/, "− ")}`.split(/ (?=[+−] )/).map((x) => x.trim()).filter(Boolean);
  return l.map((x) => { const m = /^([+−]) (\d*)((?:[a-z][⁰¹²³⁴-⁹]*)*)$/.exec(x); expect(m && (m[2] || m[3]), `a term: ${x} in ${t}`).toBeTruthy(); const e: Record<string, number> = {}; for (const k of m![3].matchAll(/([a-z])([⁰¹²³⁴-⁹]*)/g)) e[k[1]] = (e[k[1]] ?? 0) + exp(k[2]); return { c: (m![1] === "−" ? -1 : 1) * (m![2] ? +m![2] : 1), e }; });
};
const deg = (t: Term) => Object.values(t.e).reduce((a, b) => a + b, 0), key = (t: Term) => Object.entries(t.e).sort().map(([a, b]) => `${a}${b}`).join("");
/** like terms combined */
const comb = (l: Term[]) => { const m = new Map<string, Term>(); for (const t of l) { const o = m.get(key(t)); if (o) o.c += t.c; else m.set(key(t), { ...t }); } return [...m.values()].filter((t) => t.c); };
/** a polynomial with every like term combined, the highest degree first */
const neat = (t: string) => { const l = terms(t); expect(comb(l).length, `like terms: ${t}`).toBe(l.length); if (new Set(l.flatMap((x) => Object.keys(x.e))).size < 2) for (let i = 1; i < l.length; i++) expect(deg(l[i]) <= deg(l[i - 1]), `standard form: ${t}`).toBe(true); };
const G = (l: Term[]): Term => ({ c: l.reduce((a, t) => gcd(a, t.c), 0), e: Object.fromEntries(Object.keys(l[0].e).map((k) => [k, Math.min(...l.map((t) => t.e[k] ?? 0))] as [string, number]).filter(([, n]) => n)) });
const isG = (l: Term[], g: Term) => { const h = G(l); return h.c === abs(g.c) && key(h) === key(g); };
/** a product as [what stands in front, the polynomials in parentheses]; undefined if it is none */
const parts = (t: string): [string, string[]] | undefined => { const m = /^(−?\d*(?:[a-z][⁰¹²³⁴-⁹]*)*)((?:\([^()]+\)²?)+)$/.exec(t); if (!m) return undefined; return [m[1], [...m[2].matchAll(/\(([^()]+)\)(²?)/g)].flatMap((x) => (x[2] ? [x[1], x[1]] : [x[1]]))]; };
/** a factor that cannot be factored any more */
const prime = (t: string): boolean => {
  const l = comb(terms(t)), g = G(l); if (l.length < 2 || g.c !== 1 || Object.keys(g.e).length) return false;
  const L = [...new Set(l.flatMap((x) => Object.keys(x.e)))];
  if (L.length === 2) { if (l.every((x) => deg(x) <= 1)) return true; const a = l.find((x) => !x.e[L[1]]), c = l.find((x) => !x.e[L[0]]), b = l.find((x) => x !== a && x !== c); if (!a || !c) return false; if (l.length === 2 && deg(a) !== deg(c)) return true; return !sq((b?.c ?? 0) ** 2 - 4 * a.c * c.c); }
  const at = (n: number) => l.find((x) => deg(x) === n)?.c ?? 0, d = Math.max(...l.map(deg)); if (d === 1) return true; if (d === 2) return !sq(at(1) ** 2 - 4 * at(2) * at(0)); return false;
};
const done = (t: string) => { const p = parts(t); return !!p && p[1].every(prime); };
const get = (re: RegExp, t: string) => { const m = re.exec(t); expect(m, `${re} in ${t}`).not.toBeNull(); return m!; };
/** both sides equal for every value of the letters, with a number for k, n, b or c */
const always = (l: string, r: string, v: Record<string, number>) => LET.every((x) => { const p = val(l, { ...x, ...v }), q = val(r, { ...x, ...v }); expect(Number.isFinite(p) && Number.isFinite(q), `${l} and ${r}`).toBe(true); return eq(p, q); });
const w1 = (t: string) => t.split(/[,.:;?](?:\s|$)| and | with /).map((x) => x.trim()).filter((x) => x.includes(" = ") && !/[A-Za-z]{3,}|\b(?!xy|ab|mn|pq)[A-Za-z]{2}\b/.test(x));
const idents = (t: string) => { for (const x of w1(t)) { const l = x.split(" = "); if (l.some((y) => !Number.isFinite(val(y, LET[0])))) continue; for (const y of l.slice(1)) expect(same(l[0], y), `${x} in: ${t}`).toBe(true); } };

const cnt = (s: number[]) => `${s[0] - s[1]}x² + ${s[2] - s[3]}x + ${s[4] - s[5]}`.replace(/\+ -/g, "− ").replace(/^-/, "−");
const side = ([a, b]: [number, number]) => `(${a}x ${b < 0 ? "−" : "+"} ${abs(b)})`;
const NAMES = ["", "linear", "quadratic", "cubic"], NUMT = ["", "monomial", "binomial", "trinomial"];

export function checkT7(q: Question, id: string): boolean | null {
  const L = id.replace("alg1-", "").replace("/us", ""), s = clean(q.question), A = clean(q.answer), O = [q.answer, ...q.wrong.map((w) => w.option)].map(clean), pic = q.pic as CountPic | undefined;
  for (const t of [q.right, ...q.wrong.map((w) => w.text)].map(clean)) { if (!/k ×|n ×/.test(t)) worked(t); if (!/degree: k|k = /.test(t)) idents(t); expect(/ 0x|\b1[a-z]\b|--|− −|\+ −|NaN|undefined|\(\)/.test(t.replace(/− \(−/g, "")), t).toBe(false); }
  const pred = (f: (o: string) => boolean) => { expect(f(A), `the answer ${A} of: ${s}`).toBe(true); for (const o of O.slice(1)) expect(f(o), `the wrong option ${o} is right, too: ${s}`).toBe(false); return true; };
  const num = (v: number) => pred((o) => { expect(/^−?\d+$/.test(o), o).toBe(true); return eq(val(o), v); });
  const poly = (e: string) => { for (const o of O) neat(o); return pred((o) => same(o, e)); };
  /** a product with the value of e; the answer cannot be factored any more */
  const prod = (e: string) => { expect(done(A), `factored: ${A} of ${s}`).toBe(true); return pred((o) => same(o, e)); };
  /** the wrong ones may have the value, but then they can go on */
  const full = (e: string) => pred((o) => { const v = same(o, e); if (v) expect(!!parts(o), o).toBe(true); return v && done(o); });
  const bino = (f: (o: string) => boolean) => { for (const o of O) neat(o); return pred(f); };
  const root = (b: string) => { const t = terms(b), a = t.find((x) => deg(x) === 1)!, c = t.find((x) => !deg(x))!, v = Object.keys(a.e)[0]; return { [v]: -c.c / a.c }; };

  if (L === "7.1.1") {
    const kk = /is k\?|which k/.test(s);
    if (/degree/.test(s) && !kk) return num(Math.max(...comb(terms(get(/(?:degree of |polynomial )(.+?)(?:\?| have)/, s)[1])).map(deg)));
    if (/leading coefficient/.test(s)) { const l = terms(get(/coefficient of (.+?)\?/, s)[1]); return num(l.sort((a, b) => deg(b) - deg(a))[0].c); }
    if (kk) { const p = get(/(?:polynomial|does) (.+?) ha(?:s|ve)/, s)[1], d = +get(/degree (\d+)/, s)[1]; return pred((o) => Math.max(...terms(p.replace("^(k)", [...o].map((c) => UP[+c]).join(""))).map(deg)) === d); }
    if (/[Ww]hich name|called/.test(s)) { const l = comb(terms(get(/(?:fits |like terms in |^|What is )(−?[\da-z][^.?A-Z]*?)(?:\?| is a poly|\. Which| called)/, s)[1])); return pred((o) => o === `${NAMES[Math.max(...l.map(deg))]} ${NUMT[l.length]}`); }
    if (/standard form/.test(s)) { const p = get(/(?:write|Which one is) (.+?) in standard/, s)[1]; for (const o of O) { terms(o); expect(o).not.toBe(p); } return pred((o) => { const l = terms(o); return same(o, p) && l.every((t, i) => !i || deg(t) < deg(l[i - 1])); }); }
    if (/is (?:not )?a polynomial|is not\?|Which one\?/.test(s)) { const is = (o: string) => !/\/[a-z]|√[a-z]|⁻|\^|\|/.test(o); return pred((o) => is(o) !== / not/.test(s)); }
    return null;
  }
  if (L === "7.1.2") {
    let m = /add to (.+?) to get (.+?)\?/.exec(s) ?? /^\((.+?)\) \+ \? = (.+?)\. Which/.exec(s); if (m) return poly(`(${m[2]}) − (${m[1]})`);
    m = /subtract from (.+?) to get (.+?)\?/.exec(s) ?? /^\((.+?)\) − \? = (.+?)\. Which/.exec(s); if (m) return poly(`(${m[1]}) − (${m[2]})`);
    m = /takes in (.+?) dollars and spends (.+?) dollars/.exec(s) ?? /gets (.+?) dollars and pays (.+?) dollars/.exec(s); if (m) return poly(`(${m[1]}) − (${m[2]})`);
    return poly(get(/(?:Add: |Subtract: |equal to |Combine )(\(.+?\))(?:\. W|\?)/, s)[1]);
  }
  if (L === "7.1.3" || L === "7.2.3" || L === "7.6.3") {
    const p = pic as Kind<"atiles"> | undefined; if (pic) expect(pic.kind).toBe("atiles"); const t = p?.sets?.map(cnt), S = p?.top && p.left ? `${side(p.top)}${side(p.left)}` : "";
    if (p?.top) for (const [a, b] of [p.top, p.left!]) expect(a > 0 && b !== 0 && 2 * a + abs(b) <= 7, s).toBe(true);
    if (q.optionPics) {
      const e = get(/(?:show the product |multiply |factors of |factor |show the result of |show )(.+?)(?:\?| with|\. Which)/, s)[1], at = new Map(Object.entries(q.optionPics).map(([k, x]) => [clean(k), x as Kind<"atiles">])); expect(at.size).toBe(4);
      const v = (o: string) => { const x = at.get(o)!; return x.sets ? cnt(x.sets[0]) : `${side(x.top!)}${side(x.left!)}`; };
      const f = parts(e); if (L === "7.2.3") return pred((o) => { const x = at.get(o)!, l = [side(x.top!), side(x.left!)].map((y) => y.slice(1, -1)); return (same(l[0], f![1][0]) && same(l[1], f![1][1])) || (same(l[1], f![1][0]) && same(l[0], f![1][1])); });
      return pred((o) => same(v(o), e));
    }
    if (L === "7.1.3") {
      if (/zero pairs do|zero pairs can/.test(s)) { const z = p!.sets![0].map((n, i) => n + p!.sets![1][i]); return num(Math.min(z[0], z[1]) + Math.min(z[2], z[3]) + Math.min(z[4], z[5])); }
      if (p!.names?.[1] === "Sum") return poly(`(${t![1]}) − (${t![0]})`); if (/minus|Subtract/.test(s)) return poly(`(${t![0]}) − (${t![1]})`); if (t!.length === 2) { expect(/sum/.test(s)).toBe(true); return poly(`(${t![0]}) + (${t![1]})`); } return poly(t![0]);
    }
    if (L === "7.2.3") {
      if (/zero pairs of|pairs of x and/.test(s)) { const a = p!.top![0] * p!.left![1], b = p!.top![1] * p!.left![0]; expect(a * b < 0).toBe(true); return num(Math.min(abs(a), abs(b))); }
      if (/x-tiles/.test(s)) return num(p!.top![0] * p!.left![1] + p!.top![1] * p!.left![0]); if (/1-tiles/.test(s)) return num(p!.top![1] * p!.left![1]);
      if (/^Which product|Which product is it/.test(s) && /tiles show|two sides/.test(s)) return pred((o) => same(o, S)); return poly(S);
    }
    if (/1-tiles/.test(s)) { const [a, , b, , c] = p!.sets![0]; expect(a).toBe(1); return pred((o) => { const n = val(o) + c; return b * b === 4 * n; }); }
    return prod(S || t![0]);
  }
  if (L === "7.1.4" || L === "7.3.2") {
    const d = (pic as Kind<"afig"> | undefined)?.dims?.map((x) => x.t) ?? [], area = L === "7.3.2";
    if (pic) {
      const n = (pic as Kind<"afig">).polys[0][0].length; if (/red side/.test(s)) { const P = get(/(?:perimeter is|together are) (.+?)\. /, s)[1]; expect(d[2]).toBe("?"); return poly(`(${P}) − (${d[0]}) − (${d[1]})`); }
      if (/cut out|white square/.test(s)) { const h = get(/sides (?:of )?(\d*x?)(?: is|\.)/, s)[1]; return poly(`(${d[0]})(${d[1]}) − (${h})(${h})`); }
      if (n === 6) { expect(d.length).toBe(4); return poly(area ? `(${d[0]})(${d[1]}) − (${d[2]})(${d[3]})` : `2(${d[0]}) + 2(${d[1]})`); }
      if (n === 3) { expect(/triangle/.test(s)).toBe(true); return poly(area ? `(${d[0]})(${d[1]}) ÷ 2` : `(${d[0]}) + (${d[1]}) + (${d[2]})`); }
      expect(/rectangle/.test(s) && n === 4).toBe(true); return poly(area ? `(${d[0]})(${d[1]})` : `2(${d[0]}) + 2(${d[1]})`);
    }
    if (area) {
      if (/square (?:photo|mirror|screen|room|terrace|solar panel)/.test(s)) { const a = get(/\((.+?)\)/, s)[1]; return poly(`(${a})²`); }
      if (/goes all around/.test(s)) { const m = /is (\d+) \w+ long and (\d+)/.exec(s) ?? get(/of (\d+) by (\d+)/, s), T = `(2x + ${m[1]})(2x + ${m[2]})`; return poly(/both together/.test(s) ? T : `${T} − ${+m[1] * +m[2]}`); }
      const m = /gets (\d+) \w+ longer and (\d+) \w+ (\w+)/.exec(s) ?? get(/grows by (\d+) \w+, and the other one (shrinks )?by (\d+)/, s), N = +get(/grows by (\d+) square/, s)[1], less = /narrower|shrinks/.test(s), a = +m[1], b = (less ? -1 : 1) * +(/^\d+$/.test(m[2] ?? "") ? m[2] : m[3]); return pred((o) => { const x = val(o); return (x + a) * (x + b) - x * x === N; });
    }
    let m = /perimeter of a rectangle is (.+?)\. One side is (.+?)\./.exec(s) ?? /has the perimeter (.+?) and a side of (.+?)\./.exec(s); if (m) return poly(`(${m[1]}) ÷ 2 − (${m[2]})`);
    m = /\((.+?)\) \w+ long and \((.+?)\) \w+ wide\. \w+ \w+ of (\d+)/.exec(s) ?? /of \((.+?)\) by \((.+?)\) \w+, but not across \w+ \w+ of (\d+)/.exec(s); if (m) return poly(`2(${m[1]}) + 2(${m[2]}) − ${m[3]}`);
    m = /\((.+?)\) \w+ long and \((.+?)\) \w+ wide\. Its perimeter is (\d+)/.exec(s) ?? get(/are (.+?) and (.+?), in \w+\. The way around it is (\d+)/, s); const long = m[1], P = (x: number) => 2 * (val(m![1], { x }) + val(m![2], { x })), N = +m[3];
    if (/What is x|Find x/.test(s)) return pred((o) => P(val(o)) === N); const x = (N - P(0)) / (P(1) - P(0)); expect(val(long, { x })).toBeGreaterThan(val(m[2], { x })); expect(val(m[2], { x })).toBeGreaterThan(0); return num(val(long, { x }));
  }
  if (L === "7.2.1") {
    const p = pic as Kind<"agrid">; expect(p.kind).toBe("agrid"); const all = [...p.tops, ...p.sides, ...p.parts.flat()].filter((x) => x === "?").length, join = (l: string[]) => l.map((x) => `(${x})`).join(" + ");
    if (all) { expect(all).toBe(1); const i = p.sides.indexOf("?"), j = p.tops.indexOf("?"); if (i >= 0) return pred((o) => p.tops.every((t, k) => same(`(${o})(${t})`, p.parts[i][k]))); if (j >= 0) return pred((o) => p.sides.every((t, k) => same(`(${o})(${t})`, p.parts[k][j]))); const a = p.parts.findIndex((r) => r.includes("?")); return pred((o) => same(o, `(${p.sides[a]})(${p.tops[p.parts[a].indexOf("?")]})`)); }
    expect(all).toBe(0); if (/Which product/.test(s)) return prod(join(p.parts.flat())); expect(p.parts.flat().every((x) => !x)).toBe(true); return poly(`(${join(p.sides)})(${join(p.tops)})`);
  }
  if (/^7\.2\.[24]$|^7\.3\.1$/.test(L)) {
    let m = /coefficient of ([a-z]²?) in the product (.+?)\?/.exec(s), c = m?.[1], e = m?.[2]; if (!m && (m = /^Multiply (.+?)\. Which number stands in front of ([a-z]²?)\?/.exec(s))) [c, e] = [m[2], m[1]];
    if (c && e) { const [f, g] = parts(e)![1].map(terms), v = f.flatMap((x) => g.map((y): Term => ({ c: x.c * y.c, e: { [c![0]]: deg(x) + deg(y) } }))).filter((x) => deg(x) === (c!.length > 1 ? 2 : 1)); return num(v.reduce((a, x) => a + x.c, 0)); }
    m = /For which k is (.+?) = (.+?) always true/.exec(s) ?? /must k be, so that (.+?) = (.+?)\?/.exec(s) ?? /^(\(\d*x \+ k\)²) is (.+?)\. Which number is k/.exec(s); if (m) return pred((o) => always(m![1], m![2], { k: val(o) }));
    m = /^(.+?) = (.+? − n) is always true/.exec(s) ?? /For which n is (.+?) equal to (.+? − n) for every x/.exec(s); if (m) return pred((o) => always(m![1], m![2], { n: val(o) }));
    m = /^Solve (.+?) = (.+?)\. What is x/.exec(s) ?? /For which x is (.+?) equal to (.+?)\?/.exec(s); if (m) return pred((o) => { const v = { x: val(o) }; return eq(val(m![1], v), val(m![2], v)); });
    m = /writes (.+?) = (.+?)\. Which/.exec(s) ?? /multiplies (.+?) and gets (.+?)\. Which/.exec(s); if (m) return pred((o) => same(o, `${m![1]} − (${m![2]})`));
    if (L === "7.3.1") {
      m = /^Work out (\d+) × (\d+) with/.exec(s) ?? /^(\d+) × (\d+) is a sum/.exec(s); if (m) return num(+m[1] * +m[2]); m = /^Work out (\d+)² with/.exec(s) ?? /^Write (\d+) as/.exec(s); if (m) return num((+m[1]) ** 2);
      const S = /\+ [a-z] = (\d+)|the sum (\d+)/.exec(s), D = / − [a-z] = (\d+)|the difference (\d+)/.exec(s), Q = / and [a-z]{2} = (−?\d+)|the product (−?\d+)/.exec(s), v = (x: RegExpExecArray) => val(x[1] ?? x[2]); if (S && Q) return num(v(S) ** 2 - 2 * v(Q)); if (S && D) return num(v(S) * v(D));
      if (/Simplify|Which expression is equal/.test(s)) return pred((o) => same(o, get(/(?:Simplify |equal to )(.+?)(?:\. What|\?)/, s)[1]));
    }
    return poly(get(/(?:Multiply |product |Expand |equal to |Simplify )(.+?)(?:\. W|\?)/, s)[1]);
  }
  if (L === "7.4.1") {
    const T = (t: string) => terms(t)[0]; let m = /GCF of (.+?) and a second monomial is (.+?)\. /.exec(s); if (!m && (m = /has the GCF (.+?) with (.+?)\?/.exec(s))) m = [m[0], m[2], m[1]] as unknown as RegExpExecArray; if (m) return pred((o) => isG([T(m![1]), T(o)], T(m![2])));
    if (/k \+ p/.test(s)) { const x = /GCF of (.+?) and (.+?) is (.+?)\./.exec(s) ?? get(/^(.+?) and (.+?) have the GCF (.+?)\./, s), put = (t: string, n: number) => T(t.replace(/\^\([kp]\)/, UP[n])), fit: number[] = []; for (let k = 1; k <= 9; k++) for (let p = 1; p <= 9; p++) if (isG([put(x[1], k), put(x[2], p)], T(x[3]))) fit.push(k + p); expect(fit.length, s).toBe(1); return num(fit[0]); }
    m = /have the areas (.+?) and (.+?)\. /.exec(s) ?? /of their areas, (.+?) and (.+?)\. /.exec(s); if (m) { const g = G([T(m[1]), T(m[2])]); return pred((o) => { const t = T(o); return t.c * g.c === T(m![1]).c && deg(t) + deg(g) === deg(T(m![1])); }); }
    const l = get(/GCF\)? of (.+?)[?.]$/, s)[1].split(/, | and /).map(T); expect(l.length).toBeGreaterThan(1); return pred((o) => T(o).c > 0 && isG(l, T(o)));
  }
  if (L === "7.4.2") {
    let m = /^(.+?) = (.+?)\( \? \)/.exec(s) ?? undefined; if (!m) { const x = /^You take (.+?) out of (.+?)\. /.exec(s); if (x) m = [x[0], x[2], x[1]] as unknown as RegExpExecArray; } if (m) return pred((o) => same(`${m![2]}(${o})`, m![1]));
    m = /has the area (.+?) and the width (.+?)\. /.exec(s) ?? /area of a rectangle is (.+?)\. One side is (.+?)\. /.exec(s) ?? undefined; if (m) return pred((o) => same(`(${m![2]})(${o})`, m![1]));
    if (/factored completely/.test(s)) { const e = get(/(?:product is|equal to) (.+?)(?:, factored|\. Which)/, s)[1]; for (const o of O) expect(same(o, e), o).toBe(true); return pred(done); }
    m = /^Factor out (−.+?) from (.+?)\. /.exec(s) ?? undefined; if (!m) { const x = /^Write (.+?) as a product with (−.+?) in front/.exec(s); if (x) m = [x[0], x[2], x[1]] as unknown as RegExpExecArray; } if (m) { expect(A.startsWith(`${m[1]}(`)).toBe(true); return pred((o) => same(o, m![1 + 1])); }
    const e = get(/(?:GCF of |shows )(.+?)(?:\. Which| with the)/, s)[1]; expect(isG(terms(parts(A)![1][0]), { c: 1, e: {} })).toBe(true); return pred((o) => same(o, e));
  }
  // 7.5 to 7.7: factoring
  const two = /[Ww]hich two numbers|you need two numbers/.test(s);
  if (two) { const T = terms(get(/(?:factor |You factor )(.+?)(?:,|\?| by)/, s)[1]), [a, b, c] = [2, 1, 0].map((n) => T.find((t) => deg(t) === n)!.c); return pred((o) => { const [x, y] = o.split(" and ").map((t) => val(t)); return x * y === a * c && x + y === b; }); }
  let m = /For which ([bc]) can (.+?) be factored/.exec(s) ?? /^(?=.*value can ([bc]) have)(.+?) is a product/.exec(s);
  if (m) return pred((o) => { const v = val(o), e = m![2], at = (x: number) => val(e, { x, [m![1]]: v }), c = at(0), b = (at(1) - at(-1)) / 2; return sq(b * b - 4 * c); });
  m = /^One factor of (.+?) is (.+?)\. Which/.exec(s) ?? /^(.+?) is \((.+?)\) times another/.exec(s) ?? /has the area (.+?) and the width (.+?)\. /.exec(s) ?? /^The area of a [\w ]+ is (.+?)\. It is (.+?) wide/.exec(s); if (m) return bino((o) => same(`(${m![2]})(${o})`, m![1]));
  if (/is not a factor of|Which one is not/.test(s)) { const e = get(/factors? of (.+?)[?.]/, s)[1]; return pred((o) => { const t = terms(o); if (t.length === 1) { const g = G(terms(e)); return !(g.c % t[0].c === 0 && deg(t[0]) <= deg(g)); } return !eq(val(e, root(o)), 0); }); }
  m = /For which k is (.+?) a factor of (.+?)\?/.exec(s); if (!m) { const x = /^(.+?) has the factor (.+?)\. What is k/.exec(s); if (x) m = [x[0], x[2], x[1]] as unknown as RegExpExecArray; } if (m) return pred((o) => eq(val(m![2], { ...root(m![1]), k: val(o) }), 0));
  if (/is a factor of|are? a product of two binomials/.test(s)) { const e = (/factor of (.+?)[?.]/.exec(s)?.[1] ?? "it") === "it" ? get(/^(.+?) is a product/, s)[1] : get(/factor of (.+?)[?.]/, s)[1]; return bino((o) => eq(val(e, root(o)), 0)); }
  if (L === "7.6.2") {
    m = /^(.+?) = (.+?\( \? \))\. What/.exec(s) ?? /^You group (.+?) as (.+?\( \? \))\. Which/.exec(s); if (m) return pred((o) => same(m![2].replace("( ? )", `(${o})`), m![1]));
    m = /^You group (.+?) as (.+?\))\. Which number is n/.exec(s) ?? /^(.+?) = (.+?\))\. What is n/.exec(s); if (m) return pred((o) => always(m![1].replace(/n/g, "z"), m![2].replace(/ \+ n\(/, " + y(").replace(/n/g, "z").replace(" + y(", ` + (${o})(`), {}));
  }
  if (L === "7.7.1") {
    m = /positive k is (.+?) the square/.exec(s) ?? /^(.+?) is a perfect square, and k/.exec(s) ?? /number c makes (.+?) a perfect/.exec(s) ?? /^(.+?) is the square of a binomial\. What is c/.exec(s); if (m) return pred((o) => { const v = { k: val(o), c: val(o) }, at = (x: number) => val(m![1], { ...v, x }), c = at(0), b = (at(1) - at(-1)) / 2, a = at(1) - b - c; return b * b === 4 * a * c; });
    m = /(\d+)² − (\d+)²/.exec(s); if (m) return num((+m[1]) ** 2 - (+m[2]) ** 2);
    if (/cannot/.test(s)) return pred(prime);
  }
  m = /volume (.+?)\. It is (.+?) high and (.+?) wide/.exec(s) ?? /^The volume of [\w ]+? is (.+?), its height (.+?), and its width (.+?)\. /.exec(s); if (m) return bino((o) => same(`(${m![2]})(${m![3]})(${o})`, m![1]));
  m = /^Factor (.+?) completely/.exec(s) ?? /^Which product is (.+?), factored completely/.exec(s); if (m) return full(m[1]);
  m = /^Factor (.+?)(?: by grouping)?\. Which/.exec(s) ?? /equal to (.+?)\?/.exec(s) ?? /^How do you factor (.+?)\?/.exec(s) ?? /do you get for (.+?) by grouping/.exec(s); if (m) return prod(m[1]);
  return null;
}
