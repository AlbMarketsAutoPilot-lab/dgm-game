// Grade 2: the second chapters of a skill (src/math/g2/twin.ts), every answer worked out again from the words, the numbers
// and the picture. null: a question this file does not know.
import { expect } from "vitest";
import type { Question } from "../../src/math/course";
import type { CountPic } from "../../src/render/art-count";

type Range = [number, number];
/** The real lengths of things and the units that fit them, from test/math-g2.test.ts. */
export interface Real { thing(o: string): string; real(n: string, s: string): Range; fits(n: string, w: string): boolean }
const N = Number;
const IN: Record<string, [string, number]> = { inch: ["c", 1], inches: ["c", 1], foot: ["c", 12], feet: ["c", 12], yard: ["c", 36], yards: ["c", 36], mile: ["c", 63360], miles: ["c", 63360],
  centimeter: ["m", 1], centimeters: ["m", 1], meter: ["m", 100], meters: ["m", 100], kilometer: ["m", 100000], kilometers: ["m", 100000] };
const FAR = /^(the road to the next town|a long river|a train trip to another city|a bike tour of a whole day|the way between two islands)$/i;
const LEN = /(\d+) (inch|inches|foot|feet|yard|yards|centimeter|centimeters|meter|meters)\b/;
const base = (o: string) => { const m = LEN.exec(o); expect(m, o).not.toBeNull(); return N(m![1]) * IN[m![2]][1]; };

export function checkTwin(q: Question, R: Real): boolean | null {
  const opts = [q.answer, ...q.wrong.map((w) => w.option)], p = q.pic as CountPic | undefined, Q = q.question;
  const one = (ok: (o: string) => boolean) => { expect(opts.filter(ok), Q).toEqual([q.answer]); return true; };
  const is = (n: number) => { expect(Number.isInteger(n) && n >= 0, `${Q}: ${n}`).toBe(true); return one((o) => /^\d+$/.test(o) && N(o) === n); };
  const isL = (n: number, u: string) => one((o) => { const m = LEN.exec(o); return !!m && N(m[1]) === n && IN[m[2]].join() === IN[u].join(); });
  const its = () => { if (p?.kind !== "ruler") throw new Error(`no ruler: ${Q}`); for (const it of p.items) expect(Number.isInteger(it.len) && Number.isInteger(it.from) && it.from + it.len <= p.to, Q).toBe(true); expect(new Set(p.items.map((x) => x.t)).size).toBe(p.items.length); return p.items; };
  const unit = () => (p?.kind === "ruler" && p.unit === "in" ? "inches" : "centimeters");
  const it = (t: string) => { const x = its().find((y) => y.t === t); expect(x, t).toBeDefined(); return x!; };
  const could = (o: string, n: string, d: string) => { const v = base(d), [lo, hi] = R.real(n, IN[LEN.exec(d)![2]][0]); if (v >= lo * 0.99 && v <= hi * 1.01) return true; expect(v < lo / 2 || v > 2 * hi, `${Q} ${o}`).toBe(true); return false; };
  let m: RegExpExecArray | null;
  // marks on a ruler
  if ((m = /^Which thing is (\d+) (\w+) long\?$/.exec(Q))) { expect(its().every((x) => x.from === 0)).toBe(true); expect(IN[m[2]]).toEqual(IN[unit()]); return one((o) => it(o.replace("the ", "")).len === N(m![1])); }
  if ((m = /^A \w+ is (\d+) \w+ long\. It starts at the (\d+) mark of a ruler\. At which mark does it end\?$/.exec(Q))) return is(N(m[1]) + N(m[2]));
  if ((m = /^How many (\w+) is it from the end of the (\w+) to the start of the (\w+)\?$/.exec(Q))) { expect(m[1]).toBe(unit()); const a = it(m[2]); return is(it(m[3]).from - a.from - a.len); }
  if ((m = /^The first part of a ruler is broken off\. A (\w+) lies from the (\d+) mark to the (\d+) mark\. How many \w+ long is the \1\?$/.exec(Q))) return is(N(m[3]) - N(m[2]));
  if ((m = /^The (\w+) slides along the ruler until it starts at 0\. At which mark does it end then\?$/.exec(Q))) { expect(it(m[1]).from).toBeGreaterThan(0); return is(it(m[1]).len); }
  if ((m = /^(\w+)'s (\w+) is (\d+) \w+ long\. \1 lays it so that it ends at the (\d+) mark\. At which mark does it start\?$/.exec(Q))) return is(N(m[4]) - N(m[3]));
  // the unit and the number
  if ((m = /^([^.]+) is (\d+) ___ (long|tall)\. Which unit fits\?$/.exec(Q))) {
    if (FAR.test(m[1])) return one((o) => o === "kilometers");
    const n = R.thing(m[1]), v = N(m[2]); return one((o) => { if (o === "kilograms") return false; if (!R.fits(n, o)) return false; return could(o, n, `${v} ${o}`); });
  }
  if (Q === "Which sentence can be true?") return one((o) => { const x = /^(.+) is (\d+ \w+) (?:long|tall)\.$/.exec(o)!; return could(o, R.thing(x[1]), x[2]); });
  if ((m = /^Which could be (\d+ \w+) long\?$/.exec(Q))) return one((o) => could(o, R.thing(o), m![1]));
  if ((m = /^(\w+) writes that (.+) is (\d+) (\w+) (?:long|tall)\. What should \1 change\?$/.exec(Q))) {
    const n = R.thing(m[2]); expect(could("said", n, `${m[3]} ${m[4]}`)).toBe(false);
    return one((o) => { const u = /^The unit: it is (\w+)$/.exec(o), k = /^The number: it is (\d+)$/.exec(o); return u ? R.fits(n, u[1]) && could(o, n, `${m![3]} ${u[1]}`) : k ? could(o, n, `${k[1]} ${m![4]}`) : false; });
  }
  if ((m = /^The (\w+) is (\d+ \w+) long\. The (\w+) is (\d+ \w+) long\. Which is longer, and why\?$/.exec(Q))) { const a = base(m[2]), b = base(m[4]); expect(b).toBeGreaterThan(a); return one((o) => o === `The ${m![3]}: ${m![4]} is more`); }
  if ((m = /^Which unit is best to measure how (?:long|tall) (.+) is\?$/.exec(Q))) { const n = R.thing(m[1]); return one((o) => o !== "Kilograms" && R.fits(n, o.toLowerCase())); }
  if (Q === "Which would you measure in kilometers?") return one((o) => FAR.test(o));
  if ((m = /^Which list goes from the (shortest|longest) unit to the (?:shortest|longest)\?$/.exec(Q))) { const s = m[1] === "shortest" ? 1 : -1; return one((o) => { const l = o.split(", ").map((x) => IN[x][1] * s); return l[0] < l[1] && l[1] < l[2]; }); }
  if (Q === "Which thing has the unit that fits?") return one((o) => { const [x, u] = o.split(": "); return FAR.test(x) ? u === "kilometers" : R.fits(R.thing(x), u); });
  // estimates
  if ((m = /^The (\w+) is about (\d+) (\w+) long\. About how long is the (\w+)\?$/.exec(Q))) {
    if (p?.kind !== "lengths") throw new Error("no lengths"); const L = (t: string) => { const x = p.items.find((y) => y.t === t)!; expect(x.off).toBe(0); return x.len; };
    const r = (N(m[2]) * L(m[4])) / L(m[1]), k = Math.round(r); expect(Math.abs(r - k)).toBeLessThan(1e-9); return isL(k, m[3]);
  }
  if ((m = /^\w+ guesses that a \w+ is (\d+) (\w+) long\. It is (\d+) \2 long\. How many \2 off is the guess\?$/.exec(Q))) return is(Math.abs(N(m[1]) - N(m[3])));
  if ((m = /^A rope is (\d+) \w+ long\. (\w+) guesses (\d+), (\w+) (\d+), (\w+) (\d+), and (\w+) (\d+)\. Whose guess is closest\?$/.exec(Q))) {
    const g = [2, 4, 6, 8].map((i): [string, number] => [m![i], Math.abs(N(m![i + 1]) - N(m![1]))]), lo = Math.min(...g.map((x) => x[1])); expect(g.filter((x) => x[1] === lo).length).toBe(1); expect(new Set(g.map((x) => x[0])).size).toBe(4);
    return one((o) => g.find((x) => x[0] === o)![1] === lo);
  }
  if ((m = /^One \w+ is about (\d+) \w+ long\. (\d+) \w+ stand in a row with no space between them\. About how many \w+ long is the row\?$/.exec(Q))) return is(N(m[1]) * N(m[2]));
  if ((m = /^A \w+ is longer than (\d+ \w+) and shorter than (\d+ \w+)\. Which is a good estimate of its length\?$/.exec(Q))) return one((o) => base(o) > base(m![1]) && base(o) < base(m![2]));
  // tools
  if ((m = /^\w+ has only a ruler, (\d+ \w+) long\. Which can \w+ measure without moving the ruler\?$/.exec(Q))) { const s = IN[LEN.exec(m[1])![2]][0]; return one((o) => { const [, hi] = R.real(R.thing(o), s); return hi <= base(m![1]); }); }
  if ((m = /^(\w+) puts a string once around a (\w+)\. Then \1 lays that string along a ruler, from the 0 mark to the (\d+) mark\. How many \w+ is it around the \2\?$/.exec(Q))) return is(N(m[3]));
  if ((m = /^\w+ needs a tool to measure length that (.+)\. Which one fits\?$/.exec(Q))) { const w: Record<string, RegExp> = { "is longer than a ruler and does not bend": /^A (yardstick|meter stick)$/, "can bend around a corner": /^A measuring tape$/, "is short and fits into a pencil case": /^A ruler$/ }; return one((o) => w[m![1]].test(o)); }
  if ((m = /^A \w+ is (\d+) (\w+) long\. A ruler is (\d+) \2 long\. How many times must \w+ lay the ruler down to reach the end\?$/.exec(Q))) { expect(N(m[3])).toBe(m[2] === "inches" ? 12 : 30); return is(N(m[1]) / N(m[3])); }
  if ((m = /^\w+ lays a (yardstick|meter stick) \((\d+) (\w+)\) down (\d+) times? and then a ruler \((\d+) \3\) (\d+) times? along the (\w+), and reaches its end\. How many \3 long is the \7\?$/.exec(Q))) { expect([N(m[2]), N(m[5])]).toEqual(m[1] === "yardstick" ? [36, 12] : [100, 30]); return is(N(m[2]) * N(m[4]) + N(m[5]) * N(m[6])); }
  if (/^(\w+) wants to know how long it is around a \w+\. \1 has a string and a ruler\. What should \1 do\?$/.test(Q)) return one((o) => o === "Put the string around it, then measure the string");
  // one length in two units
  if ((m = /^A (\w+) is (\d+ \w+) long\. The same \1 is (\d+) ___ long\. Which unit fits\?$/.exec(Q))) return one((o) => !!IN[o] && N(m![3]) * IN[o][1] === base(m![2]));
  if ((m = /^Which sum tells how many (\w+) are in (\d+ \w+)\?$/.exec(Q))) { const k = N(m[2].split(" ")[0]), f = base(m[2]) / IN[m[1]][1] / k; return one((o) => { const l = o.split(" + ").map(N); return l.length === k && l.every((x) => x === f); }); }
  if ((m = /^A \w+ is (\d+ \w+) long\. \w+ cuts off (\d+ \w+)\. How many (\w+) are left\?$/.exec(Q))) return is((base(m[1]) - base(m[2])) / IN[m[3]][1]);
  if ((m = /^A [\w ]+ is (\d+ \w+) long\. How many more (\w+) make it (\d+ \w+) long\?$/.exec(Q))) return is((base(m[3]) - base(m[1])) / IN[m[2]][1]);
  if (Q === "Which list goes from the shortest to the longest?" && !p) return one((o) => { const l = o.split(", ").map(base); return l[0] < l[1] && l[1] < l[2]; });
  if (Q === "Which two are NOT the same length?") return one((o) => { const l = o.split(" and ").map(base); return l[0] !== l[1]; });
  // more than two lengths
  if ((m = /^The table shows the lengths of four (\w+)\. How many (\w+) longer is the (longest|\w+) \w+ than the (shortest|\w+ one)\?$/.exec(Q))) {
    if (p?.kind !== "table") throw new Error("no table"); expect(p.head[1].toLowerCase()).toBe(m[2]); const v = p.rows.map((r) => N(String(r[1]))), at = (c: string) => N(String(p.rows.find((r) => r[0] === c)![1]));
    return is(m[3] === "longest" ? Math.max(...v) - Math.min(...v) : at(m[3]) - at(m[4].replace(" one", "")));
  }
  if ((m = /^The \w+ (\w+) is (\d+) (\w+) long\. The (\w+) \1 is (\d+) \3 shorter\. How many \3 long is the \4 \1\?$/.exec(Q))) return is(N(m[2]) - N(m[5]));
  if ((m = /^The (\w+) (\w+) is longer than the (\w+) one and shorter than the (\w+) one\. The \3 one is (\d+ \w+), and the \4 one is (\d+ \w+)\. How long can the \1 \2 be\?$/.exec(Q))) return one((o) => base(o) > base(m![5]) && base(o) < base(m![6]));
  if ((m = /^The (\w+) (\w+) is (\d+) (\w+) longer than the (\w+) one\. The \5 one is (\d+) \4 longer than the (\w+) one\. The \7 one is (\d+) \4 long\. How many \4 long is the \1 \2\?$/.exec(Q))) return is(N(m[3]) + N(m[6]) + N(m[8]));
  if ((m = /^The (\w+) (\w+) is (\d+) (\w+) long, and the (\w+) \2 is (\d+) \4 long\. How many \4 must \w+ cut off the \1 \2 so that both are the same length\?$/.exec(Q))) return is(N(m[3]) - N(m[6]));
  // many things on one ruler
  if (Q === "How much longer is the longest thing than the shortest?") { const l = its().map((x) => x.len); return isL(Math.max(...l) - Math.min(...l), unit()); }
  if ((m = /^Which list goes from the (shortest|longest) to the (?:shortest|longest)\?$/.exec(Q))) { const s = m[1] === "shortest" ? 1 : -1; return one((o) => { const l = o.split(", ").map((t) => it(t).len * s); return l[0] < l[1] && l[1] < l[2]; }); }
  if ((m = /^Which thing is (\d+) (\w+) longer than the (\w+)\?$/.exec(Q))) { const v = it(m[3]).len + N(m[1]); expect(IN[m[2]]).toEqual(IN[unit()]); return one((o) => o !== "none of them" && it(o.replace("the ", "")).len === v); }
  if (Q === "Which two things are the same length?") return one((o) => { const [a, b] = o.split(" and ").map((t) => it(t.replace("the ", "")).len); return a === b; });
  if ((m = /^The (\w+) and the (\w+) are laid end to end\. How much longer is the (\w+) than both together\?$/.exec(Q))) return isL(it(m[3]).len - it(m[1]).len - it(m[2]).len, unit());
  if ((m = /^How many (\w+) longer must the (\w+) be to be as long as the (\w+)\?$/.exec(Q))) { expect(m[1]).toBe(unit()); return is(it(m[3]).len - it(m[2]).len); }
  // stories of moving and growing
  if ((m = /^A \w+ crawls (\d+) (\w+), rests, and crawls (\d+) \2 more\. How many \2 does it crawl in all\?$/.exec(Q))) return is(N(m[1]) + N(m[3]));
  if ((m = /^In (\w+), a [\w ]+ is (\d+) (\w+) tall\. In (\w+), it is (\d+) \3 tall\. How many \3 did it grow\?$/.exec(Q))) { const M = ["May", "June", "July", "August"]; expect(M.indexOf(m[4]) - M.indexOf(m[1])).toBe(1); return is(N(m[5]) - N(m[2])); }
  if ((m = /^(\w+) needs (\d+) (\w+) of (\w+) and has (\d+) \3\. How many more \3 of \4 does \1 need\?$/.exec(Q))) return is(N(m[2]) - N(m[5]));
  if ((m = /^\w+ uses (\d+) (\w+) from a new roll of (\w+)\. (\d+) \2 are left\. How many \2 of \3 were on the roll at first\?$/.exec(Q))) return is(N(m[1]) + N(m[4]));
  if ((m = /^A [\w ]+ is (\d+) (\w+) high\. It goes down (\d+) \2 and then up (\d+) \2\. How many \2 high is it now\?$/.exec(Q))) return is(N(m[1]) - N(m[3]) + N(m[4]));
  if ((m = /^\w+ has (\d+) (\w+) of (\w+) and cuts off 2 pieces, each (\d+) \2 long\. How many \2 of \3 are left\?$/.exec(Q))) return is(N(m[1]) - 2 * N(m[4]));
  return null;
}
