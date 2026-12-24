// Grade 8 Topic 8 (Solve Problems Involving Surface Area and Volume): every question's answer worked out again from its words
// and its picture, and every mistake checked to be wrong (test/math-g8.test.ts). A solid in a picture must be drawn to the scale of
// its written lengths, and only those lengths are used. Every area and volume is counted as a number times π; an option with π
// gives that number itself, an option without it is divided by 3.14. Nothing is taken from the generators.
import { expect } from "vitest";
import type { Question } from "../../src/math/course";
import type { CountPic } from "../../src/render/art-count";
import { clean, worked } from "./check01";

type Solid = Extract<CountPic, { kind: "rsol" }>;
const { abs, sqrt, cbrt } = Math, close = (a: number, b: number) => abs(a - b) < 1e-6 * Math.max(1, abs(b));
const WORD: Record<string, number> = { twice: 2, "three times": 3, "four times": 4, "five times": 5, half: 1 / 2, "one third": 1 / 3, "one fourth": 1 / 4, "one fifth": 1 / 5 };
const COUNT: Record<string, number> = { two: 2, three: 3, four: 4, five: 5 };
const LEN = /(\d+(?:\.\d+)?) (cm|m|in\.|ft)(?![²³\w])/g;
const tube = (r: number, h: number) => r * r * h, tip = (r: number, h: number) => (r * r * h) / 3, ball = (r: number) => (4 * r ** 3) / 3;

export function checkT8(q0: Question, id: string): boolean | null {
  const q: Question = { ...q0, question: clean(q0.question), answer: clean(q0.answer), right: clean(q0.right), wrong: q0.wrong.map((w) => ({ option: clean(w.option), text: clean(w.text) })) };
  const s = q.question, L = id.replace(/^g8-|\/us$/g, ""), opts = [q.answer, ...q.wrong.map((w) => w.option)], pic = q.pic?.kind === "rsol" ? (q.pic as Solid) : undefined;
  worked(q.right.slice(q.answer.length)); q.wrong.forEach((w) => worked(w.text));
  for (const t of [s, q.right, ...q.wrong.map((w) => w.text)]) expect(/\.\.|undefined|NaN/.test(t), t).toBe(false);
  if (pic) expect(q0.question.length, s).toBeLessThanOrEqual(58);
  const units = [...`${s} ${pic ? clean(Object.values(pic.t).join(" ")) : ""}`.matchAll(/(?:\d|π) (cm|m|in\.|ft)(?![a-z])/g)].map((m) => m[1]), unit = units[0]; expect(new Set(units).size, `one unit: ${s}`).toBe(1);
  /** the answer: `v` in the unit to the power `p` (0: a plain number); with p > 1 or `pi`, v is a number times π */
  const is = (v: number, p: 0 | 1 | 2 | 3, pi = p > 1) => {
    const with314 = /Use 3\.14/.test(s), tenth = /nearest tenth/.test(s);
    opts.forEach((o, i) => {
      const m = /^(\d+(?:\.\d+)?)?(π)?(?: (cm|m|in\.|ft)([²³]?))?$/.exec(o); expect(!!m && !!(m[1] || m[2]), `${s} | ${o}`).toBe(true);
      expect([m![3] ?? "", m![4] ?? ""], `the unit: ${s} | ${o}`).toEqual([p ? unit : "", ["", "", "²", "³"][p]]); expect(!!m![2], `with π or without: ${s} | ${o}`).toBe(pi && !with314);
      const n = Number(m![1] ?? 1), good = tenth ? close(n, Math.round(v * 31.4) / 10) : close(n, pi && with314 ? v * 3.14 : v); expect(good, `${s} | ${o} | ${v}`).toBe(i === 0);
    });
    return true;
  };
  if (pic) {
    const g = (t?: string) => (t === undefined || t === "?" ? undefined : Number(t.split(/\s/)[0])), t = pic.t, d = g(t.d), h = g(t.h) ?? NaN, r = g(t.r) ?? d! / 2, up = pic.s === "twin" ? pic.k! : pic.h!;
    expect([t.r, t.d].filter(Boolean).length, s).toBe(1); expect(close(r, pic.r)).toBe(true); if (t.h) expect(close(h, pic.h!)).toBe(true);
    if (t.l) expect(close(g(t.l)! ** 2, r * r + up * up), `the slanted side fits: ${s}`).toBe(true); if (t.k) expect(close(g(t.k)!, pic.s === "pipe" ? 2 * pic.k! : pic.k!)).toBe(true);
    // the lengths of a cone, from what is written
    const top = pic.s === "twin" ? g(t.k) : g(t.h), l = g(t.l) ?? sqrt(r * r + top! ** 2), c = top ?? sqrt(l * l - r * r), area = pic.s === "net" || /[Ss]urface|curved/.test(s), S = (v: number) => is(v, 2), V = (v: number) => { expect(/[Vv]olume|space|metal/.test(s), s).toBe(true); return is(v, 3); };
    expect(area).toBe(L.startsWith("8.1."));
    switch (pic.s) {
      case "cyl": return area ? S(2 * r * r + 2 * r * h) : V(tube(r, h));
      case "net": expect(t.c).toBe(/how long/i.test(s) ? "?" : undefined); return /how long/i.test(s) ? is(2 * r, 1, true) : S(2 * r * h);
      case "cone": return area ? S(r * r + r * l) : V(tip(r, c));
      case "ball": return area ? S(4 * r * r) : V(ball(r));
      case "hemi": return area ? S(/curved side/.test(s) ? 2 * r * r : (expect(/flat side/.test(s)).toBe(true), 3 * r * r)) : V(ball(r) / 2);
      case "pipe": return V(tube(r, h) - tube(g(t.k)! / 2, h));
      case "incyl": return V(tube(r, h) - tip(r, h));
      case "balls": expect(close(pic.h!, 2 * r * pic.n!)).toBe(true); return V(tube(r, 2 * r * pic.n!) - pic.n! * ball(r));
      case "silo": return area ? S(3 * r * r + 2 * r * h) : V(tube(r, h) + ball(r) / 2);
      case "twin": return area ? S(r * r + 2 * r * h + r * l) : V(tube(r, h) + tip(r, c));
      case "cream": return V(tip(r, h) + ball(r) / 2);
    }
  }
  const len = [...s.matchAll(LEN)].map((m) => Number(m[1])), one = (e: RegExp) => { const m = e.exec(s); return m ? Number(m[1]) : undefined; };
  /** a given area or volume or circumference as a number times π */
  const big = (e: string) => { const m = new RegExp(`(\\d+(?:\\.\\d+)?)(π)? (?:cm|m|in\\.|ft)${e}`).exec(s)!; expect(!!m, s).toBe(true); if (!m[2]) expect(/Use 3\.14/.test(s), s).toBe(true); return m[2] ? Number(m[1]) : Number(m[1]) / 3.14; };
  const U = "(?: cm| m| in\\.| ft)", R1 = one(new RegExp(`radius (?:of|is|of a (?:cylinder|cone) is) (\\d+)${U}`)), D1 = one(new RegExp(`diameter (?:of|is|of [a-z ]+ is) (\\d+)${U}`)), r = R1 ?? (D1 === undefined ? NaN : D1 / 2), other = len.find((x) => x !== (R1 ?? D1)) ?? len[1];
  const width = (x: number) => (/its diameter\?|its diameter\? /.test(s) ? 2 * x : (expect(/its radius\?/.test(s), s).toBe(true), x)), many = COUNT[/\b(two|three|four|five)\b(?! times)/i.exec(s)?.[1].toLowerCase() ?? ""] ?? 1;

  if (L === "8.1.1") {
    if (/log/.test(s)) return is(one(/into (\d+) pieces/)! * 2 * r * r + 2 * r * other, 2);
    if (/glued together/.test(s)) return is(2 * r * r + 2 * r * 2 * other, 2);
    if (/times as high|multiplied by/.test(s)) { const k = [...s.matchAll(/(\d+) times|multiplied by (\d+)/g)].map((m) => Number(m[1] ?? m[2])); expect(new Set(k).size).toBe(1); return is(big("²") * k[0] ** 2, 2); }
    if (/How high is it|What is its height/.test(s)) return is((big("²") - 2 * r * r) / (2 * r), 1);
    if (/label/.test(s)) return is(2 * r * other, 2);
    if (/without a lid|open vase|pool/.test(s)) return is(r * r + 2 * r * other, 2);
  }
  if (L === "8.1.2") {
    const S = /surface area/.test(s) ? big("²") : NaN, l = (S - r * r) / r;
    if (/slanted side\?/.test(s)) return is(l, 1);
    if (/How high|its height\?/.test(s)) return is(sqrt(l * l - r * r), 1);
    if (/party hat|paper hat|open cone|open at the top|curved side alone|Only the curved side/.test(s)) return is(r * other, 2);
  }
  if (L === "8.1.3") {
    if (/cut through its center|largest circle in/.test(s)) return is(4 * big("²"), 2);
    if (/once around|circumference/.test(s)) return is(big("(?![²³])") ** 2, 2);
    if (/times as long/.test(s)) return is(big("²") * one(/(\d+) times as long/)! ** 2, 2);
    if (/How long is its|What is its (radius|diameter)/.test(s)) return is(width(sqrt(big("²") / 4)), 1);
    if (/diameter/.test(s)) return is(many * 4 * r * r, 2);
  }
  if (L === "8.2.1") {
    if (/poured/.test(s)) { const rr = [...s.matchAll(new RegExp(`radius of (\\d+)${U}`, "g"))].map((m) => Number(m[1])), h = one(new RegExp(`(\\d+)${U} high`))!; return is((rr[0] ** 2 * h) / rr[1] ** 2, 1); }
    if (/stone/.test(s)) { const rest = [...s.replace(/radius of \d+ \S+/, "").matchAll(/\d+(?= (?:cm|in\.))/g)].map((m) => Number(m[0])); return is(r * r * (rest[1] - rest[0]), 3); }
    if (/as high/.test(s)) { const w = Object.keys(WORD).join("|"), a = WORD[new RegExp(`radius (?:is )?(${w}) as long`).exec(s)![1]], b = WORD[new RegExp(`is (${w}) as high`).exec(s)![1]]; return is(a * a * b * big("³"), 3); }
    if (/How high is it|What is its height/.test(s)) return is(big("³") / (r * r), 1);
    if (/How long is its|What is its (radius|diameter)/.test(s)) return is(width(sqrt(big("³") / len[0])), 1);
    if (/fits in|is in the pool|taken out|wax/.test(s)) { if (len[0] === len[1]) return is(many * r * r * len[0], 3); return is(many * r * r * other, 3); }
  }
  if (L === "8.3.1") {
    if (/same height|equal heights|largest cone/.test(s)) { const m = /(\d+)(π?) \S+³/.exec(s)!, cyl = /volume of (?:a|the) cylinder( with[^?]*)?\?/.test(s); return is(cyl ? Number(m[1]) * 3 : Number(m[1]) / 3, 3, m[2] === "π"); }
    if (/full cones/.test(s)) { const a = len.slice(0, 2), b = len.slice(2), [cone, cyl] = /^A paper cone/.test(s) ? [a, b] : [b, a]; return is(tube(cyl[0], cyl[1]) / tip(cone[0], cone[1]), 0); }
    if (/How high is it\?|What is its height/.test(s) && /volume/.test(s)) return is((big("³") * 3) / (r * r), 1);
    if (/How long is its|What is its (radius|diameter)/.test(s)) return is(width(sqrt((big("³") * 3) / len[0])), 1);
    if (/cone/.test(s)) return is(many * tip(r, other), 3);
  }
  if (L === "8.4.1") {
    if (/melted|Small balls/.test(s)) return is((Math.max(...len) / Math.min(...len)) ** 3, 0);
    if (/surface area/.test(s)) return is(ball(sqrt(big("²") / 4)), 3);
    if (/cube with|cube has/.test(s)) return is(ball(len[0] / 2), 3);
    if (/circumference|once around/.test(s)) return is(ball(big("(?![²³])") / 2), 3);
    if (/How long is its|What is its (radius|diameter)/.test(s)) return is(width(cbrt((big("³") * 3) / 4)), 1);
    if (/clay|ice cream|wax|balloon/.test(s)) return is(many * ball(r), 3);
  }
  return null;
}
