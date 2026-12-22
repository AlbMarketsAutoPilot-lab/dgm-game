// Grade 5 Topic 5 (Use Models and Strategies to Divide Whole Numbers): every question's answer worked out again from its
// words and its area model, every mistake checked to be wrong (test/math-g5.test.ts). Numbers, quotients, estimates and
// stories are read here on their own, not with the generators' helpers.
import { expect } from "vitest";
import type { Question } from "../../src/math/course";
import { val } from "./check01";

type Pic = { kind: string; top: number[]; side: number; show: (number | null)[]; askTop?: number; askSide?: boolean };
const V = (o: string) => { const v = val(o); expect(v, `a number: ${o}`).not.toBeNull(); return v!; };
const opts = (q: Question) => q.wrong.map((w) => w.option);
const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
/** an expression of whole numbers, ×, ÷, +, −, parentheses and powers of ten */
const ev = (e: string): number => {
  const s = e.replace(/(\d),(?=\d{3})/g, "$1").replace(/10([⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g, (_, p: string) => String(10 ** SUP.indexOf(p))).replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-").trim();
  expect(/^[\d\s+\-*/()]+$/.test(s), `expression ${e}`).toBe(true);
  return Function(`return (${s});`)() as number;
};
const same = (a: number, b: number) => Math.abs(a - b) < 1e-9;
const nums = (s: string) => [...s.matchAll(/\d+(?:,\d{3})*/g)].map((m) => V(m[0]));
const divs = (s: string) => [...s.matchAll(/(\d+(?:,\d{3})*) ÷ (\d+(?:,\d{3})*)/g)].map((m): [number, number] => [V(m[1]), V(m[2])]);
const cm = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
const RR = (N: number, d: number) => `${cm(Math.floor(N / d))}${N % d ? ` R ${N % d}` : ""}`;
const whole = (x: number, Q: string) => { expect(Number.isInteger(x), `${Q}: ${x} is whole`).toBe(true); return x; };
function one(q: Question, v: number): true {
  expect(whole(V(q.answer), q.question), `${q.question}: ${q.answer} is not ${v}`).toBe(v);
  for (const o of opts(q)) { const x = V(o); expect(Number.isInteger(x) && x > 0, `${q.question}: ${o}`).toBe(true); expect(x, `${q.question}: the mistake ${o} is right too`).not.toBe(v); }
  return true;
}
function pred(q: Question, f: (o: string) => boolean): true {
  expect(f(q.answer), `${q.question}: the answer ${q.answer}`).toBe(true);
  for (const o of opts(q)) expect(f(o), `${q.question}: the mistake ${o}`).toBe(false);
  return true;
}
/** the answer with its remainder; no mistake has the same value written another way than as a remainder too big */
const rem = (q: Question, N: number, d: number) => { expect(N % d, q.question).toBeGreaterThan(0); return pred(q, (o) => o === RR(N, d)); };
/** the estimate: the divisor to the nearest ten, the dividend to the nearest basic fact with it */
function est(N: number, d: number): { e: number; N0: number; d0: number } {
  const d0 = Math.round(d / 10) * 10; let e = 0;
  for (const u of [10, 100, 1000]) for (let f = 1; f <= 9; f++) if (Math.abs(d0 * f * u - N) < Math.abs(d0 * e - N)) e = f * u;
  expect(Math.abs(N / d - e) / e, `${N} ÷ ${d} is close to ${e}`).toBeLessThan(0.16);
  return { e, N0: d0 * e, d0 };
}
/** an estimate question: every mistake is far from the estimate and from the exact quotient */
function far(q: Question, e: number, exact: number): true {
  one(q, e);
  for (const o of opts(q)) { const x = V(o); expect(Math.abs(x - e) / e, `${q.question}: ${o} is close to ${e}`).toBeGreaterThan(0.25); expect(Math.abs(x - exact), `${q.question}: ${o} is as good as ${e}`).toBeGreaterThan(Math.abs(e - exact)); }
  return true;
}

export function checkT5(q: Question): boolean | null {
  const Q = q.question, pic = q.pic as Pic | undefined, n = nums(Q), dv = divs(Q);
  let m: RegExpExecArray | null;
  // ---- area models (5.3.1): read from the picture ----
  if (pic) {
    expect(pic.kind, Q).toBe("amodel");
    const s = pic.show, k = s.findIndex((x) => x === null);
    s.forEach((x, i) => { if (x !== null) expect(x, Q).toBe(pic.top[i] * pic.side); });
    const sum = pic.top.reduce((a, b) => a + b, 0), all = sum * pic.side;
    if (pic.askSide) { expect(n, Q).toEqual([]); return one(q, s[0]! / pic.top[0]); }
    if (/remainder/.test(Q)) { const [N, d] = dv[0] ?? n; expect(d, Q).toBe(pic.side); expect(N - all, Q).toBe(N % d); return rem(q, N, d); }
    const N = Math.max(...n), d = Math.min(...n); expect([N, d], Q).toEqual([all, pic.side]);
    if (k >= 0) return one(q, N - s.reduce((a: number, b) => a + (b ?? 0), 0));
    expect(pic.askTop, Q).toBeDefined();
    if (/quotient/.test(Q)) return one(q, N / d);
    expect(/missing/.test(Q), Q).toBe(true);
    return one(q, s[pic.askTop!]! / d);
  }
  // ---- patterns and zeros (5.1.1, 5.1.2) ----
  if (/What happens to the quotient/.test(Q)) { const [a, b] = dv.map(([x, y]) => x / y), r = b / a; return pred(q, (o) => o === (r === 10 ? "It is multiplied by 10" : same(r, 0.1) ? "It is divided by 10" : r === 1 ? "It stays the same" : "?")); }
  if ((m = /^(.+?) = (\S+), (.+?) = (\S+), (.+?) = ___\./.exec(Q))) { expect([ev(m[1]), ev(m[3])], Q).toEqual([V(m[2]), V(m[4])]); return one(q, ev(m[5])); }
  if ((m = /(\d[\d,]* ÷ \d+) = (\d[\d,]*)\. (?:What is|Use (?:this fact|it) to find) (\d[\d,]* ÷ \d+)/.exec(Q))) { expect(ev(m[1]), Q).toBe(V(m[2])); return one(q, ev(m[3])); }
  if ((m = /You know that (.+) = (.+)\. Use it to find (.+)\. What/.exec(Q))) { expect(ev(m[1]), Q).toBe(V(m[2])); return one(q, ev(m[3])); }
  if ((m = /(\(\d+ × 10.\) ÷ \d+)/.exec(Q))) return one(q, ev(m[1]));
  if (/How much greater is|Subtract the quotients/.test(Q)) return one(q, dv[0][0] / dv[0][1] - dv[1][0] / dv[1][1]);
  if (/How many groups of|How many \d+s make/.test(Q) && n.length === 2) return one(q, n[1] / n[0]);
  if (/same quotient as|Which division is equal to/.test(Q)) return pred(q, (o) => same(ev(o), dv[0][0] / dv[0][1]));
  // ---- estimates (5.2) ----
  if (/How many digits/.test(Q)) return pred(q, (o) => o === `${String(Math.floor(dv[0][0] / dv[0][1])).length} digit${dv[0][0] / dv[0][1] < 10 ? "" : "s"}`);
  if (/[Bb]etween which two|is between which two/.test(Q)) { const x = dv[0][0] / dv[0][1]; return pred(q, (o) => { const [a, b] = nums(o); return a < x && x < b; }); }
  if (/Which (?:compatible )?numbers are|Which division gives the best estimate/.test(Q)) {
    const [N, d] = dv[0] ?? n, x = est(N, d);
    for (const o of opts(q)) { const [a, b] = divs(o)[0]; expect(Math.abs(b - d) > Math.abs(x.d0 - d) || (b === x.d0 && Math.abs(a - N) > Math.abs(x.N0 - N)), `${Q}: ${o}`).toBe(true); }
    return pred(q, (o) => o === `${cm(x.N0)} ÷ ${x.d0}`);
  }
  if (/exact quotient/.test(Q)) {
    const [[N, d], [a, b]] = dv, e = a / b, x = N / d; expect(e, Q).toBe(V(/= (\d+)\./.exec(Q)![1])); expect([a, b], Q).toEqual([est(N, d).N0, est(N, d).d0]);
    expect(x > e ? N > a && d < b : N < a && d > b, Q).toBe(true);
    return pred(q, (o) => { const v = nums(o)[0]; return /^More/.test(o) ? x > v : /^Less/.test(o) ? x < v : x === v; });
  }
  if (/Which answer is reasonable|Only one of these can be/.test(Q)) {
    const [N, d] = dv[0], e = N / (Math.round(d / 10) * 10); for (const o of opts(q)) expect(Math.abs(V(o) - e) / e, `${Q}: ${o} is close`).toBeGreaterThan(0.25);
    return one(q, N / d);
  }
  if (/Are there enough\?/.test(Q)) { const x = est(n[0], n[1]), yes = x.e >= n[2]; expect(n[0] / n[1] >= n[2], Q).toBe(yes); return pred(q, (o) => o === `${yes ? "Yes" : "No"}: there are about ${x.e} for each`); }
  if (/Estimate each quotient, then subtract/.test(Q)) return one(q, est(n[0], n[1]).e - est(n[2], n[3]).e);
  if (/About how|to estimate/.test(Q)) {
    const [N, d] = dv[0] ?? (n.length === 3 ? [n[0] + n[1], n[2]] : [Math.max(...n), Math.min(...n)]);
    return far(q, est(N, d).e, N / d);
  }
  // ---- partial quotients (5.3.1 text, 5.4.1) ----
  if (/^Which is equal to|^Which way of splitting/.test(Q)) return pred(q, (o) => same(ev(o), dv[0][0] / dv[0][1]));
  if ((m = /by taking away (\d+) groups/.exec(Q)) || (m = /The first partial quotient of .+ is (\d+)\./.exec(Q))) return one(q, dv[0][0] - V(m[1]) * dv[0][1]);
  if (/stops with/.test(Q)) { const [N, d, a, b, L] = n; expect(N - (a + b) * d, Q).toBe(L); expect(L, Q).toBeGreaterThanOrEqual(d); return rem(q, N, d); }
  if (/Nothing is left|use up all/.test(Q)) { const [N, d] = [n[0], n[1]], p = /use up/.test(Q) ? [n[2], n[4], n[5]] : n.slice(2); expect(p.reduce((a, b) => a + b, 0) * d, Q).toBe(N); return one(q, p.reduce((a, b) => a + b, 0)); }
  if (/multiple of 10/.test(Q)) return one(q, Math.floor(dv[0][0] / dv[0][1] / 10) * 10);
  if (/^After|takes away/.test(Q)) { const [N, d] = dv[0], t = /^After/.test(Q) ? n[0] : n[2], L = /^After/.test(Q) ? n[3] : n[3]; expect(N - t * d, Q).toBe(L); return one(q, t + L / d); }
  // ---- trial quotients (5.6.2) ----
  if (/greatest multiple of|Which multiple of/.test(Q)) { const [d, N] = n; for (const o of opts(q)) expect(V(o) > N || V(o) % d > 0 || V(o) < N - d, `${Q}: ${o}`).toBe(true); return one(q, N - (N % d)); }
  if (/ tries |leave/.test(Q)) {
    const [N, d] = dv[0], t = V((/ tries (\d+)/.exec(Q) ?? /, (\d+) groups of/.exec(Q))![1]), k = Math.floor(N / d), p = /(\d+) × (\d+) = (\d+(?:,\d{3})*)/.exec(Q);
    if (p) { expect([V(p[1]), V(p[2])], Q).toEqual([t, d]); expect(V(p[3]), Q).toBe(t * d); }
    if ((m = /which is (\d+) too much/.exec(Q))) { expect(t * d - N, Q).toBe(V(m[1])); return rem(q, N, d); }
    if ((m = /(\d+) is left|has (\d+) left|leave (\d+)\./.exec(Q))) expect(N - t * d, Q).toBe(V(m[1] ?? m[2] ?? m[3]));
    if (/without the remainder/.test(Q)) return one(q, k);
    if (/Which is true/.test(Q)) { const L = N - t * d; return pred(q, (o) => o === (L >= d ? `${t} is too small: ${L} is more than ${d}` : `${t} is right: ${L} is less than ${d}`) && L !== d); }
    return pred(q, (o) => o === (t === k ? `Keep ${t}` : `Try ${k}`));
  }
  if (/too big\. What is the right answer|cannot be right/.test(Q)) { const [N, d] = dv[0]; m = /= (\d+) R (\d+)/.exec(Q)!; expect(V(m[1]) * d + V(m[2]), Q).toBe(N); expect(V(m[2]), Q).toBeGreaterThanOrEqual(d); return rem(q, N, d); }
  // ---- sharing by place value, checks (5.5.1, 5.6.1) ----
  if (/tens are left/.test(Q)) { const T = V(/(\d+) tens/.exec(Q)![1]), N = V((/divide (\d+) by/.exec(Q) ?? /^(\d+) is/.exec(Q))![1]), d = V(/(\d+) groups/.exec(Q)![1]); expect(Math.floor(N / 10), Q).toBe(T); return one(q, T % d); }
  if (/first digit of the quotient/.test(Q)) return pred(q, (o) => o === `In the ${["ones", "tens", "hundreds", "thousands"][String(Math.floor(dv[0][0] / dv[0][1])).length - 1]} place`);
  if (/Which expression/.test(Q)) { const [N, d] = dv[0]; expect(Q, Q).toContain(RR(N, d)); return pred(q, (o) => ev(o) === N); }
  if ((m = /^A number divided by (\d+) is (\d+) R (\d+)|^___ ÷ (\d+) = (\d+) R (\d+)\./.exec(Q))) { const [d, k, r] = [m[1] ?? m[4], m[2] ?? m[5], m[3] ?? m[6]].map(Number); expect(r, Q).toBeLessThan(d); return one(q, d * k + r); }
  if (/two-digit number, and the quotient is/.test(Q)) return one(q, n[0] / n[1]);
  // ---- numbers for a quotient (5.7.2) ----
  if ((m = /(?:Which two (?:numbers )?have a quotient of|gives the quotient) (\d+)/.exec(Q))) {
    const k = V(m[1]), l = /^(Look|Choose)/.test(Q) ? n.slice(0, 4) : null;
    return pred(q, (o) => { const [a, b] = nums(o); if (l) expect(l.includes(a) && l.includes(b), `${Q}: ${o}`).toBe(true); return a === b * k; });
  }
  if ((m = /has the quotient (\d+) when it is divided by (\d+)/.exec(Q))) return one(q, V(m[1]) * V(m[2]));
  if ((m = /number divided by (\d+) gives (\d+)/.exec(Q))) return one(q, V(m[1]) * V(m[2]));
  if ((m = /Which division (?:gives|has) (\d+ R \d+)/.exec(Q))) return pred(q, (o) => { const [a, b] = divs(o)[0]; return RR(a, b) === m![1]; });
  if (/quotient between|less than \d+\. Which division/.test(Q)) return pred(q, (o) => { const x = ev(o); return x > n[0] && x < n[1]; });
  if ((m = /Which division has the (greatest|smallest) quotient/.exec(Q))) { const g = m[1] === "greatest", x = [q.answer, ...opts(q)].map(ev); return pred(q, (o) => ev(o) === (g ? Math.max(...x) : Math.min(...x))); }
  // ---- blanks (5.1.1, 5.6.1, 5.7.1) ----
  if (/___/.test(Q)) {
    const [L, Rt] = Q.replace(/\. [A-Z].*$/, "").split(" = ");
    if ((m = /^(\d+) R ___$/.exec(Rt))) { const [N, d] = dv[0]; expect(Math.floor(N / d), Q).toBe(V(m[1])); return one(q, N % d); }
    if ((m = /^(\d+) R (\d+)$/.exec(Rt))) { const N = V(L.split(" ÷ ")[0]), k = V(m[1]), r = V(m[2]); return pred(q, (o) => RR(N, V(o)) === `${k} R ${r}`); }
    return pred(q, (o) => same(ev(L.replace("___", o)), ev(Rt.replace("___", o))));
  }
  // ---- stories ----
  if (/more books are|more oranges are/.test(Q)) return one(q, n[0] / n[1] - n[2] / n[3]);
  if (/minutes\?$/.test(Q)) return one(q, (n[0] / n[1]) * n[2]);
  if (/together\. /.test(Q)) return one(q, n[0] / (n[1] + 1));
  if (/together\?$/.test(Q)) return one(q, n[0] + n[0] / n[1]);
  if (/How many more (?:stamps|students)/.test(Q)) return one(q, n[0] - n[0] / n[1]);
  if (/how many times as many/.test(Q)) return one(q, (n[0] + n[1]) / n[2]);
  if (/new machine make each|big oven bake each/.test(Q)) return one(q, (n[0] / n[1]) * n[2]);
  if (/city library has|big farm has/.test(Q)) return one(q, (n[0] * n[1]) / n[2]);
  if (/times as many/.test(Q)) return one(q, n[0] / n[1]);
  if (/are needed for/.test(Q)) { expect(n[0] % n[1], Q).toBeGreaterThan(0); return one(q, Math.ceil(n[0] / n[1])); }
  if (/left over\?$/.test(Q)) return one(q, n.length === 3 ? (n[0] * n[1]) % n[2] : n[0] % n[1]);
  if (/fill the last/.test(Q)) { const N = Math.max(...n), d = Math.min(...n); return one(q, d - (N % d)); }
  if (/^A (?:store gets|teacher opens)/.test(Q)) return one(q, (n[0] * n[1]) / n[2]);
  if (/spends the rest/.test(Q)) return one(q, (n[0] - n[1]) / n[2]);
  if (/morning and|on Monday and/.test(Q)) return one(q, (n[0] + n[1]) / n[2]);
  if (/doors|crew of|with the help of/.test(Q)) { expect(n.length, Q).toBe(3); return one(q, n[0] / n[1]); }
  // ---- plain divisions and one-step stories ----
  if (n.length !== 2) return null;
  const [N, d] = [Math.max(...n), Math.min(...n)];
  if (dv.length || /^Divide|^\d[\d,]* is shared/.test(Q)) return / R /.test(q.answer) ? rem(q, N, d) : one(q, N / d);
  if (/same number|same size|equal|each cost|same amount|packs|plants|Each desk/.test(Q)) return one(q, N / d);
  return null;
}
