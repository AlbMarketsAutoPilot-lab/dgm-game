// Grade 7 Topic 7 (Probability): every question's answer worked out again from its words, its table or its picture, every mistake
// checked to be wrong, and every worked line in a correction checked (test/math-g7.test.ts). Nothing is taken from the generators:
// outcomes are listed one by one and counted, spinners, trees and tables are read from the pictures, a simulation is judged by its
// own number of good outcomes. Exactly the right answer may pass.
import { expect } from "vitest";
import type { Question } from "../../src/math/course";
import type { CountPic } from "../../src/render/art-count";
import { clean, near, worked } from "../g6/check03";

type L = number[];
type Ok = (o: string) => boolean;
type Pic<K extends string> = Extract<CountPic, { kind: K }>;
const abs = Math.abs, sum = (l: L) => l.reduce((a, b) => a + b, 0), to = (a: number, b: number): L => { const o: L = []; for (let i = a; i <= b; i++) o.push(i); return o; };
const nums = (t: string) => (t.match(/\d+(?:\.\d+)?/g) ?? []).map(Number);
/** 3/8, 0.35, 35%, $12, half, −0.4 as a number */
const V = (o: string): number => { if (o === "half") return 0.5; const m = /^(−?)\$?(\d+(?:\.\d+)?)(?:\/(\d+))?(%?)$/.exec(o); expect(m, `a number: ${o}`).not.toBeNull(); return ((m![1] ? -1 : 1) * Number(m![2])) / Number(m![3] ?? 1) / (m![4] ? 100 : 1); };
const P = "(\\d+(?:\\.\\d+)?(?:\\/\\d+)?%?|half)";
const pic = <K extends CountPic["kind"]>(p: CountPic | undefined, k: K): Pic<K> => { expect(p?.kind, "its picture").toBe(k); return p as Pic<K>; };
const NAME: Record<string, string> = { R: "red", B: "blue", G: "green", Y: "yellow" };
const cols = (p: string[]) => p.map((x) => NAME[x]);
const prime = (n: number) => n > 1 && to(2, Math.floor(Math.sqrt(n))).every((d) => n % d !== 0);
/** an event about one number, from its words */
const fits = (e: string): ((x: number) => boolean) => {
  let m: RegExpExecArray | null;
  if ((m = /^(?:a number |a sum |a product )?(?:that is )?greater than (\d+)$/.exec(e))) { const k = Number(m[1]); return (x) => x > k; }
  if ((m = /^(?:a number )?less than (\d+)$/.exec(e))) { const k = Number(m[1]); return (x) => x < k; }
  if ((m = /^a multiple of (\d+)$/.exec(e))) { const k = Number(m[1]); return (x) => x % k === 0; }
  if (e === "a prime number") return prime;
  if (e === "even") return (x) => x % 2 === 0;
  if ((m = /^a (\d)$/.exec(e))) { const k = Number(m[1]); return (x) => x === k; }
  throw new Error(`an event this test does not know: ${e}`);
};
/** an event about two number cubes */
const pairs = to(1, 6).flatMap((a) => to(1, 6).map((b) => [a, b]));
const fits2 = (e0: string): number => {
  const e = e0[0].toLowerCase() + e0.slice(1), n = nums(e)[0]; let f: (a: number, b: number) => boolean;
  if (/^the sum is \d+$/.test(e)) f = (a, b) => a + b === n; else if (/^the sum is less/.test(e)) f = (a, b) => a + b < n; else if (/^the sum is greater/.test(e)) f = (a, b) => a + b > n; else if (/^the numbers differ by/.test(e)) f = (a, b) => abs(a - b) === n; else if (/^the product is/.test(e)) f = (a, b) => a * b === n;
  else if (e === "both numbers are the same") f = (a, b) => a === b; else if (/^both numbers are greater/.test(e)) f = (a, b) => a > n && b > n; else if (/^both numbers are less/.test(e)) f = (a, b) => a < n && b < n; else throw new Error(`two cubes: ${e}`);
  return pairs.filter(([a, b]) => f(a, b)).length;
};
const bagOf = (s: string): Record<string, number> => Object.fromEntries([.../A bag has (.+?) marbles\./.exec(s)![1].matchAll(/(\d+) (\w+)/g)].map((m) => [m[2], Number(m[1])]));
/** the numbers of "an even number from 12 to 40" */
const rangeOf = (t: string): number => { const m = /an? (whole|even|odd) number from (\d+) to (\d+)$/.exec(t)!, l = to(Number(m[2]), Number(m[3])); return l.filter((x) => m[1] === "whole" || (x % 2 === 0) === (m[1] === "even")).length; };
/** a device: its probability and how often it is used */
const dev = (o: string): { p: number; t: number } => {
  const t = Number(/ (\d+) times:/.exec(o)?.[1] ?? 1), y = o.split(": ")[1], w = / or /.test(y) ? 2 : / to /.test(y) ? nums(y)[1] - nums(y)[0] + 1 : 1;
  if (/^Flip a coin/.test(o)) return { p: 1 / 2, t }; if (/^Roll a number cube/.test(o)) return { p: w / 6, t };
  if (/^Spin a spinner/.test(o)) { const [a, b] = nums(y); return { p: a / b, t }; }
  if (/^Pick a card from 1 to \d+:/.test(o)) return { p: w / nums(o)[1], t }; throw new Error(`a device: ${o}`);
};
/** are the outcomes of an experiment equally likely? */
const even = (o: string): boolean => {
  let m: RegExpExecArray | null;
  if ((m = /^Take a marble from (\d+) red and (\d+) blue ones/.exec(o))) return m[1] === m[2];
  if ((m = /^Pick a letter of the word (\w+)/.exec(o))) return new Set(m[1]).size === m[1].length;
  if ((m = /^Pick a card from 1 to (\d+), see if it is even or odd$/.exec(o))) return Number(m[1]) % 2 === 0;
  if (/a 6 or not|1 red and \d+ blue equal|paper cup/.test(o)) return false;
  if (/^(Roll a number cube and read the number|Pick one of the cards from 1 to \d+|Spin a spinner with \d+ equal parts in different colors|Flip a coin and read the side)$/.test(o)) return true;
  throw new Error(`an experiment: ${o}`);
};
const eqSet = (a: string[], b: string[]) => a.length === b.length && new Set(a).size === a.length && a.every((x) => b.includes(x));
const inter = (p: number) => near(Math.round(p), p);

export function checkT7(q0: Question): boolean | null {
  const q = { ...q0, question: clean(q0.question), answer: clean(q0.answer), right: clean(q0.right), wrong: q0.wrong.map((w) => ({ option: clean(w.option), text: clean(w.text) })) };
  const s = q.question, all = [q.answer, ...q.wrong.map((w) => w.option)], n = nums(s);
  worked(q.right.slice(q.answer.length)); for (const w of q.wrong) worked(w.text);
  if (q0.pic) expect(s.length, `short beside a picture: ${s}`).toBeLessThan(67);
  expect(/undefined|NaN|\ba [aeio]|\b1 (marbles|spins|cards|times|letters|digits|faces|numbers)\b/.test([s, q.right, ...q.wrong.flatMap((w) => [w.option, w.text])].join(" ").replace(/of 1 /g, "")), `wording: ${s} | ${q.right}`).toBe(false);
  const only = (ok: Ok) => { expect(all.map((o) => !!ok(o)), `${s} | ${all.join(" / ")}`).toEqual([true, false, false, false]); return true; };
  /** a probability: every option from 0 to 1 */
  const prob = (x: number) => { expect(x > 0 && x < 1, `${x} in ${s}`).toBe(true); expect(all.every((o) => V(o) > 0 && V(o) < 1), `${s}: ${all}`).toBe(true); return only((o) => near(V(o), x)); };
  const count = (x: number) => { expect(inter(x) && x > 0, `a count: ${x} in ${s}`).toBe(true); return only((o) => near(V(o), x)); };
  const cash = (x: number) => { expect(all.every((o) => o.startsWith("$"))).toBe(true); return count(x); };
  let m: RegExpExecArray | null;
  const has = (re: string | RegExp) => (m = new RegExp(re).exec(s));

  // ---- 7.1.1 ----
  if (has(`^The probability that .+ is ${P}\\. How likely is it\\?$`) || has(`^.+ with a probability of ${P}\\. Which words fit\\?$`)) {
    const x = V(m![1]); expect(x <= 0.25 || x === 0.5 || x >= 0.75).toBe(true);
    return only((o) => o === (x === 0 ? "Impossible" : x === 1 ? "Certain" : x < 0.5 ? "Unlikely" : x > 0.5 ? "Likely" : "As likely as not"));
  }
  if (/cannot be a probability\?$|is not a probability\. Which one\?$/.test(s)) return only((o) => V(o) < 0 || V(o) > 1);
  if (/^Four teams/.test(s)) { const W = (o: string) => V(o.split(": ")[1]), l = all.map(W), x = /most likely|best chance/.test(s) ? Math.max(...l) : Math.min(...l); return only((o) => near(W(o), x)); }
  if (/^\d+ of \d+ (tickets|doors|seeds) .*(Which point shows|Where is)/.test(s)) { const p = pic(q0.pic, "fline"); expect(p.to).toBe(1); return only((o) => near(p.pts!.find((x) => `Point ${x[1]}` === o)![0] / p.n, n[0] / n[1])); }
  if (has(`^The probability that .+ is ${P}\\. .*(?:does not happen|this does not happen)\\?$`)) return prob(1 - V(m![1]));
  if (/must you add so that|until .+ are equally likely/.test(s)) { const b = bagOf(s), c = /How many (\w+) marbles must|You add (\w+) marbles/.exec(s)!, k = c[1] ?? c[2], o2 = Object.keys(b).find((x) => x !== k)!; return only((o) => b[k] + V(o) === b[o2]); }
  if (/^A bag has .+ Which change (makes|keeps)/.test(s)) {
    const b = bagOf(s), c = /makes (\w+) (more|less)|probability of (\w+) the same/.exec(s)!, k = c[1] ?? c[3], T = sum(Object.values(b)), p0 = b[k] / T;
    return only((o) => { const z = { ...b }, d = o.startsWith("Add") ? 1 : -1, e = /(\d+) marbles of each color/.exec(o); if (e) for (const x in z) z[x] += Number(e[1]); else for (const x of o.matchAll(/(\d+) (red|blue|green|yellow)/g)) z[x[2]] += d * Number(x[1]); const p = z[k] / sum(Object.values(z)); return c[2] === "more" ? p > p0 + 1e-9 : c[2] === "less" ? p < p0 - 1e-9 : near(p, p0); });
  }
  // ---- 7.2.1 ----
  if ((m = /You take one without looking\. .*(?:probability of|that it is) (\w+)\?$/.exec(s))) { const b = bagOf(s); return prob(b[m[1]] / sum(Object.values(b))); }
  if (q0.pic?.kind === "spin" && (m = /^(?:What is the probability of|How likely is) (a .+?)\?/.exec(s))) { const l = pic(q0.pic, "spin").s[0].map(Number), f = fits(m[1]); return prob(l.filter(f).length / l.length); }
  if ((m = /^Cards show the whole numbers from 1 to (\d+)\. .* not (a .+)\?$/.exec(s))) { const l = to(1, Number(m[1])), f = fits(m[2]); return prob(l.filter((x) => !f(x)).length / l.length); }
  if ((m = /^Each letter of the word ([A-Z]+) is on a card\..* of (a vowel|the letter ([A-Z]))/.exec(s))) { const w = [...m[1]]; return prob(w.filter((x) => (m![3] ? x === m![3] : /[AEIOU]/.test(x))).length / w.length); }
  if (has(`^In a bag of .+ and (\\w+) marbles, the probability of \\w+ is ${P} and of \\w+ ${P}\\. .*(?:probability of|likely is) (\\w+)\\?`)) { expect(m![1]).toBe(m![4]); return prob(1 - V(m![2]) - V(m![3])); }
  if (has(`^A bag has (\\d+) \\w+ marbles, and the rest are (\\w+)\\. The probability of \\2 is ${P}\\.`)) return only((o) => near(V(o) / (V(o) + Number(m![1])), V(m![3])));
  if ((m = /Then (\d+) more (\w+) marbles are put in\. .* of (\w+) now\?$/.exec(s))) { const b = bagOf(s); b[m[2]] += Number(m[1]); return prob(b[m[3]] / sum(Object.values(b))); }
  // ---- 7.2.2 ----
  if ((m = /^A number cube has the faces 1 to 6\. You roll it (\d+) times\. .*do you expect (a .+)\?$/.exec(s))) return count((to(1, 6).filter(fits(m[2])).length / 6) * Number(m[1]));
  if ((m = /^About how many of (\d+) spins will land on (\w+)\?$|^You spin (\d+) times\. How often do you expect (\w+)\?$/.exec(s))) { const l = cols(pic(q0.pic, "spin").s[0]), c = m[2] ?? m[4]; return count((Number(m[1] ?? m[3]) * l.filter((x) => x === c).length) / l.length); }
  if ((m = /You take one (\d+) times and always put it back\. .*?(red|blue|green|yellow) than (\w+)(?: marbles do you expect)?\?$/.exec(s))) { const b = bagOf(s); return count(((b[m[2]] - b[m[3]]) / sum(Object.values(b))) * Number(m[1])); }
  if (/^\d+ of every \d+ tickets/.test(s)) return cash((n[3] / n[1]) * n[0] * n[2]);
  if ((m = /^(\d+) of the (\d+) equal parts of a spinner are .* about (\d+) times\?$/.exec(s))) return only((o) => near((V(o) * n[0]) / n[1], n[2]));
  if (/a game costs \$/.test(s)) { const g = /costs \$(\d+)\. The probability to win is 1\/(\d+), and a winner gets \$(\d+)\. (\d+) people/.exec(s)!.slice(1).map(Number), w = g[3] / g[1]; expect(inter(w)).toBe(true); return cash(g[3] * g[0] - w * g[2]); }
  // ---- 7.3.1 ----
  if (/^Of \d+ .+, \d+ .+\. .*experimental probability that/.test(s)) return prob(n[1] / n[0]);
  if (q0.pic?.kind === "freq" && (m = /experimental probability of (\w+)(?:\?| from the table\.)$/.exec(s))) { const r = pic(q0.pic, "freq").rows; return prob(r.find((x) => x[0].toLowerCase() === m![1])![1] / sum(r.map((x) => x[1]))); }
  if ((m = /^One of (\d+) equal parts of a spinner is (\w+)\. In (\d+) spins it lands on \2 (\d+) times\. .*(greater|less) than the theoretical/.exec(s))) return prob((Number(m[4]) / Number(m[3]) - 1 / Number(m[1])) * (m[5] === "greater" ? 1 : -1));
  if (/^On Monday, /.test(s)) return prob((n[0] + n[2]) / (n[1] + n[3]));
  if (/^A fair coin lands/.test(s)) return only((o) => /^The part of (heads|tails) gets close to 1\/2$/.test(o));
  if ((m = /^After (\d+) shots, .* scores is (\d+)%\. \w+ scores with (all|\d+) of the next (\d+) shots\./.exec(s))) { const [N, p, k] = [m[1], m[2], m[4]].map(Number), g = (N * p) / 100; expect(inter(g)).toBe(true); return prob((g + (m[3] === "all" ? k : Number(m[3]))) / (N + k)); }
  // ---- 7.3.2 ----
  if ((m = /^Of (\d+) (.+?), (\d+) .+\. (?:About how many|How many) of the next (\d+)/.exec(s))) return count((Number(m[3]) / Number(m[1])) * Number(m[4]));
  if ((m = /^About how many of the next (\d+) spins will be (\w+)\?$|^How many times will (\w+) come in (\d+) more spins\?$/.exec(s))) { const r = pic(q0.pic, "freq").rows, c = m[2] ?? m[3]; return count((Number(m[1] ?? m[4]) * r.find((x) => x[0].toLowerCase() === c)![1]) / sum(r.map((x) => x[1]))); }
  if (/^Of \d+ .+ (do you need until|do you expect that) about \d+ /.test(s)) return only((o) => near((V(o) * n[1]) / n[0], n[2]));
  if (/^In a test of /.test(s)) { expect(inter((n[2] * n[1]) / n[0])).toBe(true); return count(n[2] - (n[2] * n[1]) / n[0]); }
  if ((m = /^One of (\d+) equal parts of a spinner is (\w+)\. In (\d+) spins, \2 came (\d+) times\. Now predict (\d+) spins/.exec(s))) { const [k, , N, x, B] = m.slice(1).map(Number); return count((x / N) * B - B / k); }
  if ((m = /^Of (\d+) \w+, (\d+) buy .+ for \$(\d+), and the others buy .+ for \$(\d+)\. .*next (\d+) /.exec(s))) { const [N, k, x, y, B] = m.slice(1).map(Number), p = (k * B) / N; expect(inter(p)).toBe(true); return cash(p * x + (B - p) * y); }
  // ---- 7.4.1 ----
  if (q0.pic?.kind === "freq" && (m = /probability of (?:(\d) or more|at least (\d)|fewer than (\d)) (\w+?)s?\?$/.exec(s))) { const p = pic(q0.pic, "freq"), up = Number(m[1] ?? m[2] ?? -1), lo = Number(m[3] ?? 99); expect(p.head[0].toLowerCase()).toContain(m[4]); return prob(sum(p.rows.filter(([k]) => Number(k) >= up && Number(k) < lo).map((x) => x[1])) / sum(p.rows.map((x) => x[1]))); }
  if (/in this model\?$/.test(s)) { const p = pic(q0.pic, "rtab"), l = p.rows.map((x) => String(x[0])), i = l.indexOf("?"); expect(l.length).toBe(4); if ((m = / of (\w+) in this/.exec(s))) expect(p.heads[i].toLowerCase()).toBe(m[1]); return prob(1 - sum(l.filter((x) => x !== "?").map(V))); }
  if ((m = /[Aa] grade (7|8) student (is picked|\w+)(?:\?|\. How likely is “(\w+)”\?)$/.exec(s))) { const p = pic(q0.pic, "rtab"), r = p.rows[p.heads.indexOf(`Grade ${m[1]}`)] as L, i = p.rows[0].findIndex((x) => x === m![3] || `${x}s`.toLowerCase() === m![2]); return prob(r[i] / sum(r)); }
  if ((m = /^(?:About how many of the next|How many of) (\d+) .*?(\w+) or (\w+)\?$/.exec(s))) { const r = pic(q0.pic, "freq").rows, g = (c: string) => r.find((x) => x[0].toLowerCase() === c)![1]; expect(m[2]).not.toBe(m[3]); return count((Number(m[1]) * (g(m[2]) + g(m[3]))) / sum(r.map((x) => x[1]))); }
  if (/Which spinner (was probably used|fits these results best)\?$/.test(s)) {
    const x = Object.fromEntries([...s.matchAll(/(\w+) came (\d+) times/g)].map((z) => [z[1], Number(z[2])])), T = n[0]; expect(sum(Object.values(x))).toBe(T);
    const fit = (o: string) => { const p = pic(q0.optionPics![Object.keys(q0.optionPics!).find((k) => clean(k) === o)!], "spin"), l = cols(p.s[0]); for (const z of o.matchAll(/(\d+) (\w+)/g)) expect(l.filter((c) => c === z[2]).length).toBe(Number(z[1])); return sum(Object.keys(x).map((c) => (x[c] - (T * l.filter((z) => z === c).length) / l.length) ** 2)); };
    const d = all.map(fit), lo = Math.min(...d); expect(d.filter((z) => z < lo * 2 + 40).length, `one spinner is clearly nearest: ${s} | ${all} | ${d}`).toBe(1); return only((o) => fit(o) === lo);
  }
  if (/rolls a number cube/.test(s)) { const e = n[0] / 6, k = n[2], fair = abs(k - e) <= 3; expect(fair || k > 1.7 * e).toBe(true); return only((o) => o === `It is probably ${fair ? "" : "not "}fair, because about ${e} are expected`); }
  // ---- 7.4.2 ----
  if (/sample space of this spinner\?$|outcomes of one spin\?$/.test(s)) { const l = pic(q0.pic, "spin").s[0]; return only((o) => eqSet(o.split(", "), l)); }
  if ((m = /^(?:You pick|A computer picks) (.+?)(?: by chance)?\. How many outcomes/.exec(s))) return count(rangeOf(m[1]));
  if ((m = /^One card with a whole number from (\d+) to (\d+) is picked\. .*“(.+)”/.exec(s))) return only((o) => eqSet(o.split(", "), to(Number(m![1]), Number(m![2])).filter(fits(m![3])).map(String)));
  if (/equally likely/.test(s) && /experiment/.test(s)) return only((o) => even(o) === !/not equally/.test(s));
  if (/^Which experiment has exactly|^The sample space has \d+ outcomes/.test(s)) return only((o) => rangeOf(o) === n[0]);
  if ((m = /^A card from 1 to (\d+) is picked\. .*multiple of (\d+) (?:nor|and not) of (\d+)/.exec(s))) { const [N, a, b] = m.slice(1).map(Number); return count(to(1, N).filter((x) => x % a && x % b).length); }
  // ---- 7.5.1 ----
  if (/Then \d+ more .+ are added\./.test(s)) return count(n[0] * n[1] * (n[2] + n[3]) - n[0] * n[1] * n[2]);
  if (/, and some .+ There are \d+ different/.test(s)) return only((o) => n[0] * n[1] * V(o) === n[2]);
  if (/^(A café offers|A store sells bikes in|A closet has|For a trip there are|A phone comes in) /.test(s)) { expect(n.length).toBe(3); return count(n[0] * n[1] * n[2]); }
  if (/^Then one of \d+ cards is picked\. How many outcomes in all\?$|^A third event has \d+ outcomes\. How many are there in all\?$/.test(s)) { const p = pic(q0.pic, "otree"); return count(p.a.length * p.b.length * n[0]); }
  if ((m = /^A (coin is flipped|number cube is rolled|spinner with (\d+) different parts is spun) (\d+) times\. .*in order/.exec(s))) { const b = m[2] ? Number(m[2]) : /coin/.test(m[1]) ? 2 : 6; let l = 1; for (let i = 0; i < Number(m[3]); i++) l *= b; return count(l); }
  if ((m = /code has (\d) letters? from A to (\w), then (\d) digits? from 0 to 9\. .*can repeat/.exec(s))) return count((m[2].charCodeAt(0) - 64) ** Number(m[1]) * 10 ** Number(m[3]));
  if (/^A club has \d+ members/.test(s)) return count(to(1, n[0]).flatMap((a) => to(1, n[0]).filter((b) => a !== b)).length);
  if (/runners are in a race\./.test(s)) { const l = to(1, n[0]); return count(l.flatMap((a) => l.flatMap((b) => l.filter((c) => a !== b && b !== c && a !== c))).length); }
  // ---- 7.5.2 ----
  if ((m = /^First you get (.+), then (.+)\. Which list/.exec(s))) { const f = (t: string) => t.split(/, or |, | or /), A = f(m[1]), B = f(m[2]); return only((o) => eqSet(o.split(", "), A.flatMap((a) => B.map((b) => a + b)))); }
  if (/question mark/.test(s)) { const p = pic(q0.pic, "otree"); expect(p.outs).toBe(true); return only((o) => o === p.a.flatMap((a) => p.b.map((b) => a + b))[p.miss!]); }
  if (q0.pic?.kind === "ogrid" && (m = /(sum|product) (?:that )?is (.+)\?$|is the (sum|product) (.+)\?$/.exec(s))) {
    const p = pic(q0.pic, "ogrid"), l = p.a.flatMap((a) => p.b.map((b) => (p.op === "+" ? a + b : a * b))), k = l.filter(fits(m[2] ?? m[4])).length; expect(m[1] ?? m[3]).toBe(p.op === "+" ? "sum" : "product");
    return /probability|likely/.test(s) ? prob(k / l.length) : count(k);
  }
  if ((m = /^A red and a blue number cube are rolled\. (?:In how many outcomes is it true that (.+)\?|The event is: (.+)\. How many)/.exec(s))) return count(fits2(m[1] ?? m[2]));
  if (/^Two number cubes are rolled\. Which event/.test(s)) { const l = all.map(fits2), x = /most/.test(s) ? Math.max(...l) : Math.min(...l); return only((o) => fits2(o) === x); }
  if (/plays every other team once|students are picked to carry|shakes hands with every other/.test(s)) { const N = /^2 of/.test(s) ? n[1] : n[0], l = to(1, N); return count(l.flatMap((a) => l.filter((b) => b > a)).length); }
  // ---- 7.6.1 ----
  if ((m = /both land on (\w+)\?$|^Both are spun\. .* of (\w+) twice\?$/.exec(s))) { const p = pic(q0.pic, "spin"), c = m[1] ?? m[2]; expect(p.s.length).toBe(2); const l = cols(p.s[0]).flatMap((a) => cols(p.s[1]).map((b) => a === c && b === c)); return prob(l.filter(Boolean).length / l.length); }
  if ((m = /^A coin is flipped, and a (?:card from 1 to (\d+) is picked|number cube from 1 to 6 is rolled)\. .* of (?:heads|tails) (?:and|together with) (a .+)\?$/.exec(s))) { const N = Number(m[1] ?? 6), f = fits(m[2]), l = [0, 1].flatMap((c) => to(1, N).map((x) => c === 0 && f(x))); return prob(l.filter(Boolean).length / l.length); }
  if ((m = /^Two number cubes are rolled\. .*probability that (.+)\?$/.exec(s))) return prob(fits2(m[1]) / 36);
  if (/You take one, put it back, and take one again\./.test(s)) { const b = bagOf(s), l = Object.entries(b).flatMap(([c, k]) => Array.from({ length: k }, () => c)), two = l.flatMap((x) => l.map((y) => x === y)), same = /same color/.test(s); return prob(two.filter((x) => x === same).length / two.length); }
  if (/at least one |comes at least once\?$/.test(s)) { const [b, t] = /^A coin/.test(s) ? [2, n[0]] : /^A number cube/.test(s) ? [6, 2] : [n[1], 2]; let l: boolean[] = [false]; for (let i = 0; i < t; i++) l = l.flatMap((x) => to(1, b).map((y) => x || y === 1)); return prob(l.filter(Boolean).length / l.length); }
  // ---- 7.7.1 ----
  if (/^Digits from 0 to \d mean/.test(s)) {
    const k = n[0] === 0 ? n[1] : -1, g = [.../: ([\d, ]+)\. /.exec(s)![1].matchAll(/\d{3}/g)].map((x) => [...x[0]].filter((d) => Number(d) <= k).length); expect(g.length).toBe(10);
    const f = /at least twice/.test(s) ? (x: number) => x > 1 : /three times/.test(s) ? (x: number) => x === 3 : (x: number) => x > 0; expect(/at least twice|three times|at least once/.test(s)).toBe(true); return prob(g.filter(f).length / 10);
  }
  if ((m = /^A computer picks a whole number from 1 to (\d+)\. The numbers 1 to (\d+) mean/.exec(s))) return only((o) => near(nums(o)[0] / 100, Number(m![2]) / Number(m![1])));
  if ((m = /^(\d+) of (\d+) .*Red means|(\d+) of (\d+) .*Red means/.exec(s)) && /spinner/.test(s)) { const x = Number(m[1] ?? m[3]) / Number(m[2] ?? m[4]); return only((o) => { const l = cols(pic(q0.optionPics![Object.keys(q0.optionPics!).find((k) => clean(k) === o)!], "spin").s[0]); expect(near(l.filter((c) => c === "red").length / l.length, nums(o)[0] / nums(o)[1])).toBe(true); return near(l.filter((c) => c === "red").length / l.length, x); }); }
  if (has(`(?:wins|late on|hits|rains on|store,) ${P} of `)) {
    const p = V(m![1]), t = /(?:next|simulate) (\d+) /.exec(s);
    if (/random digit from 0 to 9/.test(s)) return only((o) => { const d = nums(o); return near((d.length > 1 ? d[1] - d[0] + 1 : 1) / 10, p); });
    if (/does not represent|does not\?$/.test(s)) return only((o) => !near(dev(o).p, p));
    return only((o) => { const d = dev(o); return near(d.p, p) && d.t === (t ? Number(t[1]) : 1); });
  }
  return null;
}
