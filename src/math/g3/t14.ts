// Math mode M9, Grade 3 Topic 14
// ==== Topic 14: Solve Time, Capacity, and Mass Problems. Grade 2 reads clocks to five minutes, finds end and elapsed
// times in fives (one and two steps), and knows a.m. and p.m.; Kindergarten compares what holds more and what is heavier.
// Topic 14 (Common Core 3.MD.A.1, 3.MD.A.2) reads and writes time to the minute (clock faces, digital clocks, times in
// words with "past" and "to"), finds elapsed times, end times and start times in minutes and in hours and minutes
// (across the hour and across noon, one and two steps, time patterns), and measures liquid volume in liters and
// milliliters and mass in grams and kilograms: the right unit, good estimates, the right tool, 1 L = 1,000 mL and
// 1 kg = 1,000 g, reading beakers and scales, and word problems that add, subtract, multiply or divide masses and
// volumes. The common mistakes are the wrong answers: the hour hand read as the next hour, the numbers of the clock read
// as minutes, past and to mixed up, time counted in hundreds instead of sixty minutes, the new hour forgotten, the
// steps of a two-step story done one only or the wrong way, the unit of mass taken for volume, grams for kilograms, a
// zero too many or too few in a conversion, the marks of a scale counted by ones. Introductions use 12 o'clock times,
// which the clock questions never use, and amounts the questions never ask. New picture kinds: beaker and dial
// (src/render/art-meas3.ts). ====
import type { CountPic } from "../../render/art-count";
import { cap, ex, type GkChapter, int, NAMES, type Opt, pick, pickOne, type Rnd, shuffled, six, W } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import { numQ, textQ } from "../g1";
import { C, re } from "./shared";
import { both, isUS, sys } from "../both";

type Gen = (rnd: Rnd, level: Level) => Question;
type Cand = [number, string];
type TCand = [string, string];
/** "8:56 a.m.." at the end of a sentence keeps one full stop. */
const dot = (t: string) => t.replace(/([ap])\.m\.\./g, "$1.m.");
const Q6 = (...f: Gen[]) => (rnd: Rnd): Question[] => six((i, level) => { const q = f[i](rnd, level); return { ...q, question: dot(q.question), right: dot(q.right), wrong: q.wrong.map((w) => ({ ...w, text: dot(w.text) })) }; });
const L3 = <T>(lv: Level, e: T, m: T, h: T) => (lv === "easy" ? e : lv === "medium" ? m : h);
const who = (rnd: Rnd) => pick(rnd, NAMES);
/** A number answer; the near mistakes are steps of `u`, never 0 or less. */
const nqU = (level: Level, question: string, n: number, cands: Cand[], right: string, u: number, extra: Partial<Question> = {}, hi = 1000) => {
  const how = right.replace(/^\d+\. /, ""), near = [1, -1, 2, -2, 3, -3].map((k): Cand => [n + k * u, `That is ${Math.abs(k * u)} too ${k > 0 ? "many" : "few"}. ${how}`]);
  return numQ(level, question, n, [...cands, ...near].filter(([x]) => x > 0 && x !== n), right, { shuffle: true, ...extra }, hi);
};
/** 3,000 with its comma from 1,000 on. */
const fm = (n: number) => (n >= 1000 ? `${Math.floor(n / 1000)},${String(n % 1000).padStart(3, "0")}` : String(n));

// ---- time: t is minutes after midnight ----
const day = (t: number) => ((t % 1440) + 1440) % 1440;
const H12 = (t: number) => Math.floor(day(t) / 60) % 12 || 12;
const MM = (t: number) => day(t) % 60;
const tm = (t: number) => `${H12(t)}:${String(MM(t)).padStart(2, "0")}`;
const ap = (t: number) => `${tm(t)} ${day(t) < 720 ? "a.m." : "p.m."}`;
const dur = (d: number) => {
  const h = Math.floor(d / 60), m = d % 60;
  return [h ? `${h} hour${h > 1 ? "s" : ""}` : "", m ? `${m} minute${m > 1 ? "s" : ""}` : ""].filter(Boolean).join(" ");
};
/** A minute that is not on a five (time to the minute). */
const oddM = (rnd: Rnd, lo: number, hi: number) => re(() => { const m = int(rnd, lo, hi); return m % 5 ? m : undefined; });
/** A time h:mm with h from h0 to h1 and mm (not a five) from m0 to m1. */
const at = (rnd: Rnd, h0: number, h1: number, m0: number, m1: number) => int(rnd, h0, h1) * 60 + oddM(rnd, m0, m1);
const nx = (h: number) => (h % 12) + 1;
const pv = (h: number) => ((h + 10) % 12) + 1;
const clk = (t: number): CountPic => ({ kind: "clock", hour: (H12(t) % 12) + MM(t) / 60, minute: MM(t) });
const dg = (t: number): CountPic => ({ kind: "digital", h: H12(t), m: MM(t) });
/** A time question: the options are times (h:mm, or with a.m./p.m. through `f`). */
const tq = (level: Level, question: string, t: number, cands: Cand[], why: string, extra: Partial<Question> = {}, f = tm) => {
  const near: Cand[] = [[t + 1, `That is 1 minute too late. ${why}`], [t - 1, `That is 1 minute too early. ${why}`], [t + 10, `That is 10 minutes too late. ${why}`]];
  return textQ(level, question, f(t), [...cands, ...near].filter(([x]) => f(x) !== f(t)).map(([x, w]): TCand => [f(x), w]), `${f(t)}. ${why}`, extra);
};
/** A duration question: the options are durations ("1 hour 43 minutes"). */
const dq = (level: Level, question: string, d: number, cands: Cand[], why: string, extra: Partial<Question> = {}) => {
  const near: Cand[] = [[d + 10, `That is 10 minutes too long. ${why}`], [d - 10, `That is 10 minutes too short. ${why}`], [d + 1, `That is 1 minute too long. ${why}`]];
  return textQ(level, question, dur(d), [...cands, ...near].filter(([x]) => x > 0 && x !== d).map(([x, w]): TCand => [dur(x), w]), `${dur(d)}. ${why}`, extra);
};
const marks = (k: number) => `${k} small mark${k === 1 ? "" : "s"}`;
/** How to read t on a clock face. */
const howC = (t: number) => {
  const h = H12(t), m = MM(t), n = Math.floor(m / 5), r = m % 5;
  return `The short hand has passed the ${h}, so the hour is ${h}. The long hand is ${marks(r)} past the ${n || 12}: count by fives to ${5 * n}, then ${r} more, ${m} minutes.`;
};
/** The mistakes of reading t from a clock face. */
const misreads = (t: number): Cand[] => {
  const h = H12(t), m = MM(t), n = Math.floor(m / 5), r = m % 5, w = howC(t), l: Cand[] = [];
  if (m >= 30) l.push([t + 60, `The short hand is close to the ${nx(h)} but has not reached it. ${w}`]);
  if (n * 10 + r < 60 && n * 10 + r !== m) l.push([t - m + n * 10 + r, `The ${n} on the clock means ${5 * n} minutes, not ${10 * n}. ${w}`]);
  l.push([t - 60, `The short hand has passed the ${h}, not only the ${pv(h)}. ${w}`]);
  if (m + 5 < 60) l.push([t + 5, `That is one number too far: count by fives again. ${w}`]);
  if (m - 5 > 0) l.push([t - 5, `That is one number too few: count by fives again. ${w}`]);
  return l;
};

// ---- 14-1: time to the minute ----
/** "Write the time the clock shows." */
const rdClock: Gen = (rnd, level) => {
  const t = L3(level, at(rnd, 1, 11, 6, 29), at(rnd, 1, 11, 31, 49), at(rnd, 1, 11, 51, 59));
  const l = misreads(t);
  return tq(level, "Write the time the clock shows.", t, level === "easy" ? shuffled(rnd, l) : l, howC(t), { pic: clk(t) });
};
/** "How many minutes after 4 o'clock does the clock show?" */
const rdPast: Gen = (rnd, level) => {
  const t = at(rnd, 1, 11, 6, 29), h = H12(t), m = MM(t), n = Math.floor(m / 5), r = m % 5, w = howC(t);
  const c: Cand[] = [[5 * n, `The long hand has passed the ${n}: count ${r} more small marks after ${5 * n}. ${w}`], [60 - m, `${60 - m} minutes is how long until ${nx(h)} o'clock. ${w}`], [m + 5, `That is one number too far. ${w}`]];
  if (10 * n + r !== m) c.splice(1, 0, [10 * n + r, `The ${n} on the clock means ${5 * n} minutes, not ${10 * n}. ${w}`]);
  return nqU(level, `How many minutes after ${h} o'clock does the clock show?`, m, c, `${m}. ${w}`, 1, { pic: clk(t) }, 100);
};
/** "How many minutes until 5 o'clock?" */
const rdUntil: Gen = (rnd, level) => {
  const t = at(rnd, 1, 11, 31, 54), h = H12(t), m = MM(t), n = Math.floor(m / 5), k = 60 - m, w = `It is ${tm(t)}: ${m} minutes after ${h}. An hour has 60 minutes, so ${k} minutes are left until ${nx(h)} o'clock.`;
  return nqU(level, `The clock shows a time after ${h} o'clock. How many minutes until ${nx(h)} o'clock?`, k, [[m, `${m} minutes is how long after ${h} o'clock it is. ${w}`], [100 - m, `An hour has 60 minutes, not 100. ${w}`], [60 - 5 * n, `That counts from the ${n} and leaves out the small marks. ${w}`]], `${k}. ${w}`, 1, { pic: clk(t) }, 100);
};
/** "The short hand is between the 4 and the 5. The long hand is 3 small marks past the 7. What time is it?" */
const rdWords: Gen = (rnd, level) => {
  const t = at(rnd, 1, 11, 31, 59), h = H12(t), m = MM(t), n = Math.floor(m / 5), r = m % 5, w = `The hour is the number the short hand has passed: ${h}. The ${n} means ${5 * n} minutes, and ${marks(r)} more make ${m}.`;
  const base = t - m;
  return tq(level, `The short hand is between the ${h} and the ${nx(h)}. The long hand is ${marks(r)} past the ${n}. What time is it?`, t, [[t + 60, `The short hand has not reached the ${nx(h)} yet. ${w}`], [base + n + r, `The ${n} on the clock means ${5 * n} minutes, not ${n}. ${w}`], [base + 5 * n - r, `The marks are past the ${n}, not before it. ${w}`], [base + 5 * (n + 1) + r, `The marks are past the ${n}, not past the ${n + 1}. ${w}`]].filter(([x]) => (x as number) === t + 60 || ((x as number) > base && (x as number) < base + 60)) as Cand[], w);
};

const WP = (t: number) => `${W(MM(t))} minutes past ${W(H12(t))}`;
const WT = (t: number) => `${W(60 - MM(t))} minutes to ${W(H12(t + 60))}`;
const WS = (t: number) => `${W(H12(t))} ${W(MM(t))}`;
/** "Which time is twenty-three minutes past six?" */
const wPastT: Gen = (rnd, level) => {
  const t = at(rnd, 1, 11, 6, 29), h = H12(t), m = MM(t), w = `Past ${W(h)} means after ${h}:00: ${m} minutes after ${h}:00 is ${tm(t)}.`;
  const sw = (m % 10) * 10 + Math.floor(m / 10), c: Cand[] = [[t + 60, `Past ${W(h)} means after ${h} o'clock, so the hour is still ${h}. ${w}`], [t - m + 60 - m, `That is ${W(m)} minutes to ${W(nx(h))}. ${w}`]];
  if (sw < 60 && sw !== m) c.push([t - m + sw, `The digits are swapped. ${w}`]);
  return tq(level, `Which time is ${WP(t)}?`, t, shuffled(rnd, c), w);
};
/** "Which time is seventeen minutes to nine?" */
const wToT: Gen = (rnd, level) => {
  const t = at(rnd, 1, 11, 31, 54), h = H12(t), H = nx(h), k = 60 - MM(t), w = `To ${W(H)} means before ${H}:00: ${k} minutes before ${H}:00 is 60 − ${k} = ${MM(t)} minutes after ${h}, so ${tm(t)}.`;
  return tq(level, `Which time is ${WT(t)}?`, t, [[t + 60 - MM(t) + k, `That is ${k} minutes past ${W(H)}, after ${H}:00. ${w}`], [t + 60, `Before ${H}:00 the hour is still ${h}. ${w}`], [t - MM(t) + k, `${k} minutes to ${W(H)} is not ${k} minutes after ${h}. ${w}`]], w);
};
/** Word answers start with a capital letter. */
const capQ = (q: Question): Question => ({ ...q, answer: cap(q.answer), right: cap(q.right), wrong: q.wrong.map((w) => ({ ...w, option: cap(w.option) })) });
/** "Which words name 6:23?" (past) or "Which words name 8:43?" (to). */
const wName = (rnd: Rnd, level: Level, t: number, pic = false): Question => {
  const h = H12(t), m = MM(t), H = nx(h), q = pic ? "Which words name the time on the clock?" : `Which words name ${tm(t)}?`, extra = pic ? { pic: clk(t) } : {};
  if (m < 30) {
    const w = `${tm(t)} is ${m} minutes after ${h}:00: ${WP(t)}.`;
    return textQ(level, q, WP(t), shuffled(rnd, [[`${W(m)} minutes past ${W(H)}`, `That is ${m} minutes after ${H}:00. ${w}`], [`${W(m)} minutes to ${W(h)}`, `That is before ${h}:00, not after it. ${w}`], [`${W(60 - m)} minutes past ${W(h)}`, `${60 - m} minutes is how long until ${H}:00. ${w}`], [`${W(m + 1)} minutes past ${W(h)}`, `Count the minutes again. ${w}`]]), `${WP(t)}. ${w}`, extra);
  }
  const k = 60 - m, w = `${tm(t)} is ${m} minutes after ${h}:00, and 60 − ${m} = ${k} minutes before ${H}:00: ${WT(t)}.`;
  return textQ(level, q, WT(t), shuffled(rnd, [[`${W(k)} minutes to ${W(h)}`, `To ${W(h)} would be before ${h}:00. ${w}`], [`${W(m)} minutes to ${W(H)}`, `${m} is the minutes after ${h}:00; count how many are left until ${H}:00. ${w}`], [`${W(k)} minutes past ${W(h)}`, `That is only ${k} minutes after ${h}:00. ${w}`], [`${W(k + 1)} minutes to ${W(H)}`, `Count the minutes again. ${w}`]]), `${WT(t)}. ${w}`, extra);
};
const wNamePast: Gen = (rnd, level) => capQ(wName(rnd, level, at(rnd, 1, 11, 6, 29)));
const wNameTo: Gen = (rnd, level) => capQ(wName(rnd, level, at(rnd, 1, 11, 31, 54)));
const wNamePic: Gen = (rnd, level) => capQ(wName(rnd, level, pick(rnd, [at(rnd, 1, 11, 11, 29), at(rnd, 1, 11, 36, 54)]), true));
/** "Which words do NOT name 4:51?" */
const wNot: Gen = (rnd, level) => {
  const t = at(rnd, 1, 11, 31, 54), h = H12(t), m = MM(t), H = nx(h), k = 60 - m;
  const bad: [string, number][] = [[`${W(k)} minutes to ${W(h)}`, t - 60], [`${W(m)} minutes to ${W(H)}`, t - m + k], [`${W(k)} minutes past ${W(H)}`, t - m + 60 + k]];
  const [b, bt] = pick(rnd, bad), ok = `${tm(t)} is ${W(h)} ${W(m)}: ${m} minutes past ${W(h)}, or ${k} minutes to ${W(H)}.`;
  return capQ(textQ(level, `Which words do NOT name ${tm(t)}?`, b, shuffled(rnd, [WS(t), WP(t), WT(t)]).map((o): TCand => [o, `These words do name ${tm(t)}. ${ok}`]), `${b}. Those words name ${tm(bt)}. ${ok}`));
};

/** The clocks to choose from for t (picture answers): a wrong hour, one number off, the long hand on the other side. */
const clockOpts = (t: number, hard = false): Opt[] => {
  const h = H12(t), m = MM(t), w = howC(t), o: Opt[] = [{ label: tm(t), ok: true, why: w, pic: clk(t) }];
  const add = (x: number, why: string) => o.push({ label: tm(x), ok: false, why: `That clock shows ${tm(x)}. ${why}`, pic: clk(x) });
  if (hard) {
    o.push({ label: `short hand on the ${h}`, ok: false, why: `At ${tm(t)} the short hand has moved almost to the ${nx(h)}. ${w}`, pic: { kind: "clock", hour: h % 12, minute: m } });
    o.push({ label: `short hand on the ${nx(h)}`, ok: false, why: `The short hand reaches the ${nx(h)} only at ${nx(h)}:00. ${w}`, pic: { kind: "clock", hour: nx(h) % 12, minute: m } });
  }
  add(t + 60, `Its short hand has passed the ${nx(h)}, not the ${h}.`);
  if (60 - m !== m) add(t - m + 60 - m, `Its long hand is ${60 - m} minutes past, on the other side.`);
  add(m + 5 < 60 ? t + 5 : t - 5, "Its long hand is one number off.");
  add(t - 60, `Its short hand has passed only the ${pv(h)}.`);
  return o;
};
const uniq = (l: Opt[]) => l.filter((x, i) => l.findIndex((y) => y.label === x.label) === i);
/** "Which clock shows 4:27?" (also in words). */
const mcShow = (rnd: Rnd, level: Level, t: number, say: string, hard = false): Question => pickOne(rnd, level, `Which clock shows ${say}?`, uniq(clockOpts(t, hard)));
const mcEasy: Gen = (rnd, level) => { const t = at(rnd, 1, 11, 6, 29); return mcShow(rnd, level, t, tm(t)); };
const mcEasyW: Gen = (rnd, level) => { const t = at(rnd, 1, 11, 6, 29); return mcShow(rnd, level, t, WP(t)); };
const mcMed: Gen = (rnd, level) => { const t = at(rnd, 1, 11, 31, 49); return mcShow(rnd, level, t, tm(t)); };
const mcMedW: Gen = (rnd, level) => { const t = at(rnd, 1, 11, 31, 54); return mcShow(rnd, level, t, WT(t)); };
const mcHard: Gen = (rnd, level) => { const t = at(rnd, 1, 11, 51, 58); return mcShow(rnd, level, t, tm(t), true); };
const mcHardW: Gen = (rnd, level) => { const t = at(rnd, 1, 11, 41, 58); return mcShow(rnd, level, t, WS(t), true); };

/** "Which digital clock shows the same time as the clock face?" (picture answers). */
const adToDig: Gen = (rnd, level) => {
  const t = level === "easy" ? at(rnd, 1, 11, 6, 29) : at(rnd, 1, 11, 31, 58);
  const o: Opt[] = [{ label: tm(t), ok: true, why: howC(t), pic: dg(t) }, ...misreads(t).map(([x, w]): Opt => ({ label: tm(x), ok: false, why: w, pic: dg(x) }))];
  return pickOne(rnd, level, "Which digital clock shows the same time as the clock face?", uniq(o), { pic: clk(t) });
};
/** "Which clock face shows the same time as the digital clock?" (picture answers). */
const adToFace: Gen = (rnd, level) => {
  const t = level === "easy" ? at(rnd, 1, 11, 6, 29) : at(rnd, 1, 11, 31, 58);
  return pickOne(rnd, level, "Which clock face shows the same time as the digital clock?", uniq(clockOpts(t, level !== "easy" && MM(t) > 45)), { pic: dg(t) });
};
/** "On a clock face, where does the long hand point at this time?" (a digital clock) */
const adLong: Gen = (rnd, level) => {
  const t = at(rnd, 1, 11, 16, 58), m = MM(t), n = Math.floor(m / 5), r = m % 5, tn = Math.floor(m / 10), on = m % 10;
  const s = (k: number, x: number) => `${marks(k)} past the ${x || 12}`, w = `${m} minutes: count by fives to the ${n} (${5 * n} minutes), then ${marks(r)} more.`;
  const c: TCand[] = [[s(r, n + 1), `${s(r, n + 1)} is ${5 * n + 5 + r} minutes. ${w}`], [s(r === 1 ? 2 : r - 1, n), `Count the small marks again. ${w}`], [s(r, n - 1), `${s(r, n - 1)} is ${5 * n - 5 + r} minutes. ${w}`]];
  if (tn >= 1 && on >= 1 && on <= 4 && tn !== n) c.unshift([s(on, tn), `The ${tn} on the clock means ${5 * tn} minutes, not ${10 * tn}. ${w}`]);
  return textQ(level, "On a clock face, where does the long hand point at this time?", s(r, n), c, `${s(r, n)}. ${w}`, { pic: dg(t) });
};
/** "On a clock face, where does the short hand point at this time?" (a digital clock) */
const adShort: Gen = (rnd, level) => {
  const t = pick(rnd, [at(rnd, 1, 11, 6, 19), at(rnd, 1, 11, 41, 58)]), h = H12(t), m = MM(t), H = nx(h);
  const b = (a: number, c: number, near: number) => `Between the ${a} and the ${c}, close to the ${near}`, R = m < 30 ? b(h, H, h) : b(h, H, H);
  const w = `At ${tm(t)} the short hand has passed the ${h} and moves toward the ${H}: ${m < 30 ? `only ${m} minutes have passed, so it is still close to the ${h}` : `only ${60 - m} minutes are left, so it is close to the ${H}`}.`;
  return textQ(level, "On a clock face, where does the short hand point at this time?", R, [[m < 30 ? b(h, H, H) : b(h, H, h), `It moves slowly: ${w}`], [b(pv(h), h, h), `The short hand has passed the ${h}. ${w}`], [b(H, nx(H), H), `The short hand has not reached the ${H}. ${w}`]], `${R}. ${w}`, { pic: dg(t) });
};

// ---- 14-2 and 14-3: elapsed time and end time ----
/** Start and end inside one hour (easy), across the hour (medium), or hours and minutes (hard). */
const inHour = (rnd: Rnd) => { const s = at(rnd, 1, 11, 3, 33), d = int(rnd, 12, 58 - MM(s)); return [s, d]; };
const overHour = (rnd: Rnd) => re(() => { const s = at(rnd, 1, 11, 31, 56), d = int(rnd, 14, 55); return MM(s) + d >= 61 && (MM(s) + d) % 60 !== 0 ? [s, d] : undefined; });
const hours = (rnd: Rnd) => re(() => { const s = at(rnd, 7, 9, 6, 56), d = int(rnd, 62, 175); return d % 60 && (s + d) % 60 !== 0 ? [s, d] : undefined; });
/** Elapsed minutes from s to e: the mistakes. */
const lapseC = (s: number, d: number, w: string): Cand[] => {
  const e = s + d, a = MM(s), b = MM(e);
  if (a < b) return [[b, `${b} is only the minutes of the end time: take away the start minutes. ${w}`], [a + b, `Adding the minutes does not find the time between them. ${w}`], [d + 5, `Count the minutes again. ${w}`], [d - 5, `Count the minutes again. ${w}`]];
  return [[d + 40, `Time is not counted in hundreds: an hour has 60 minutes, not 100. ${w}`], [60 - a, `That only reaches ${H12(e)}:00; add the ${b} minutes after it. ${w}`], [b, `That is only the minutes after ${H12(e)}:00. ${w}`], [d + 10, `Count the minutes again. ${w}`]];
};
const lapseW = (s: number, d: number) => { const e = s + d, a = MM(s), b = MM(e); return a < b ? `From ${tm(s)} to ${tm(e)}: ${b} − ${a} = ${d} minutes.` : `From ${tm(s)} to ${H12(e)}:00 is ${60 - a} minutes, then ${b} more: ${60 - a} + ${b} = ${d} minutes.`; };
/** Hours and minutes from s to e: the mistakes. */
const lapseH = (s: number, d: number, w: string, f = tm): Cand[] => {
  const e = s + d, a = MM(s), b = MM(e), hd = Math.floor(e / 60) - Math.floor(s / 60), l: Cand[] = [];
  if (b < a) l.push([hd * 60 + (a - b), `${a} − ${b} takes the end minutes from the start minutes, the wrong way round. ${w}`]);
  l.push([d + 60, `That is one hour too many: ${f(s)} and ${dur(d + 60)} is ${f(e + 60)}. ${w}`]);
  if (d > 60) l.push([d - 60, `That is one hour too few: ${f(s)} and ${dur(d - 60)} is only ${f(e - 60)}. ${w}`]);
  return l;
};
const lapseHW = (s: number, d: number, f = tm) => { const h = Math.floor(d / 60), r = d % 60; return `Count the hours first: ${f(s)} and ${h} hour${h > 1 ? "s" : ""} is ${f(s + 60 * h)}. Then the minutes: from ${f(s + 60 * h)} to ${f(s + d)} is ${r} minutes. So ${dur(d)}.`; };

/** "How many minutes pass from 3:12 to 3:47?" */
const elMin: Gen = (rnd, level) => {
  const [s, d] = level === "easy" ? inHour(rnd) : overHour(rnd), w = lapseW(s, d);
  return nqU(level, `How many minutes pass from ${tm(s)} to ${tm(s + d)}?`, d, lapseC(s, d, w), `${d}. ${w}`, 1, {}, 120);
};
/** "The clock shows the start time. The end time is 3:47. How many minutes pass?" */
const elPic: Gen = (rnd, level) => {
  const [s, d] = level === "easy" ? inHour(rnd) : overHour(rnd), w = `The clock shows ${tm(s)}. ${lapseW(s, d)}`;
  return nqU(level, `The clock shows the start time. The end time is ${tm(s + d)}. How many minutes pass?`, d, lapseC(s, d, w), `${d}. ${w}`, 1, { pic: clk(s) }, 120);
};
/** "How much time passes from 9:24 a.m. to 11:07 a.m.?" */
const elHours: Gen = (rnd, level) => {
  const [s, d] = hours(rnd), w = lapseHW(s, d, ap);
  return dq(level, `How much time passes from ${ap(s)} to ${ap(s + d)}?`, d, lapseH(s, d, w, ap), w);
};
/** "How much time passes from 10:48 a.m. to 1:15 p.m.?" (across noon) */
const elNoon: Gen = (rnd, level) => {
  const [s, d] = re(() => { const s = at(rnd, 10, 11, 6, 56), d = int(rnd, 68, 195); return s + d > 12 * 60 + 60 && d % 60 && (s + d) % 60 ? [s, d] : undefined; });
  const w = `${lapseHW(s, d, ap)} After 12 noon the hours start again at 1.`, e = s + d, back = (H12(s) * 60 + MM(s)) - (H12(e) * 60 + MM(e));
  return dq(level, `How much time passes from ${ap(s)} to ${ap(e)}?`, d, [[back, `That counts back from ${tm(s)} to ${tm(e)}; the clock goes on past 12 noon. ${w}`], ...lapseH(s, d, w, ap)], w);
};

type Lapse = (n: string, s: string, e: string) => string;
const LAPSE: Lapse[] = [
  (n, s, e) => `${n}'s piano lesson starts at ${s} and ends at ${e}. How long is the lesson?`,
  (_, s, e) => `The lantern show begins at ${s} and ends at ${e}. How long does the show last?`,
  (n, s, e) => `${n} puts bread in the oven at ${s} and takes it out at ${e}. How long does the bread bake?`,
  (_, s, e) => `The boat leaves the dock at ${s} and reaches the island at ${e}. How long is the trip?`,
];
/** Elapsed time stories: one hour or less (easy, medium), hours and minutes (hard). */
const elStory = (rnd: Rnd, level: Level): Question => {
  if (level === "hard") { const [s, d] = hours(rnd), w = lapseHW(s, d, ap); return dq(level, pick(rnd, LAPSE)(who(rnd), ap(s), ap(s + d)), d, lapseH(s, d, w, ap), w); }
  const [s, d] = level === "easy" ? inHour(rnd) : overHour(rnd), w = lapseW(s, d);
  return dq(level, pick(rnd, LAPSE)(who(rnd), tm(s), tm(s + d)), d, lapseC(s, d, w).filter(([x]) => x < 120), w);
};
/** "Mei reads from 3:18 to 3:56. Tao reads from 4:05 to 4:51. How many more minutes does Tao read than Mei?" */
const elMore: Gen = (rnd, level) => {
  const [a, b] = re(() => { const a = int(rnd, 12, 40), b = int(rnd, 12, 48); return b - a >= 4 && a % 5 && b % 5 ? [a, b] : undefined; });
  const s1 = at(rnd, 1, 4, 3, 59 - a), s2 = re(() => { const x = s1 + int(rnd, 70, 140); return MM(x) % 5 && MM(x) + b < 60 ? x : undefined; });
  const [n1, n2] = shuffled(rnd, NAMES).slice(0, 2), w = `${n1} reads ${MM(s1 + a)} − ${MM(s1)} = ${a} minutes and ${n2} reads ${MM(s2 + b)} − ${MM(s2)} = ${b} minutes; ${b} − ${a} = ${b - a}.`;
  return nqU(level, `${n1} reads from ${tm(s1)} to ${tm(s1 + a)}. ${n2} reads from ${tm(s2)} to ${tm(s2 + b)}. How many more minutes does ${n2} read than ${n1}?`, b - a, [[b, `${b} minutes is how long ${n2} reads; find how many more than ${n1}. ${w}`], [a, `${a} minutes is how long ${n1} reads. ${w}`], [a + b, `That adds the two times; compare them instead. ${w}`]], `${b - a}. ${w}`, 1, {}, 120);
};

/** End time s + d: the mistakes (the new hour forgotten or counted twice, taken away instead of added). */
const endC = (s: number, d: number, w: string): Cand[] => {
  const e = s + d, cross = Math.floor(e / 60) > Math.floor(s / 60);
  const l: Cand[] = cross ? [[e - 60, `The minutes go past 60, so the hour changes once. ${w}`], [e + 60, `The hour changes only once. ${w}`]] : [[e + 60, `The minutes stay under 60, so the hour does not change. ${w}`]];
  if (d < 60) l.push([s - d, `That takes ${d} minutes away; the end time is later. ${w}`]);
  return l;
};
const endW = (s: number, d: number, f = tm) => {
  const e = s + d, h = Math.floor(d / 60), r = d % 60, s2 = s + 60 * h, a = 60 - MM(s2);
  const hrs = h ? `${f(s)} and ${h} hour${h > 1 ? "s" : ""} is ${f(s2)}. ` : "";
  return hrs + (MM(s2) + r < 60 ? `${f(s2)} and ${r} minutes: ${MM(s2)} + ${r} = ${MM(e)}, so ${f(e)}.` : `${f(s2)} and ${a} minutes is ${f(s2 + a)}; ${r - a} minutes more is ${f(e)}.`);
};
/** "Start at 2:13 and add 24 minutes. What is the end time?" */
const etAdd: Gen = (rnd, level) => {
  rnd();
  const [s, d] = level === "easy" ? inHour(rnd) : overHour(rnd), w = endW(s, d);
  return tq(level, `Start at ${tm(s)} and add ${d} minutes. What is the end time?`, s + d, endC(s, d, w), w);
};
/** "The clock shows the start time. What is the end time 26 minutes later?" */
const etPic: Gen = (rnd, level) => {
  rnd();
  const [s, d] = level === "easy" ? inHour(rnd) : overHour(rnd), w = `The clock shows ${tm(s)}. ${endW(s, d)}`;
  return tq(level, `The clock shows the start time. What is the end time ${d} minutes later?`, s + d, endC(s, d, w), w, { pic: clk(s) });
};
/** "Start at 8:47 a.m. and add 1 hour 26 minutes. What is the end time?" */
const etHours: Gen = (rnd, level) => {
  const [s, d] = hours(rnd), w = endW(s, d, ap);
  return tq(level, `Start at ${ap(s)} and add ${dur(d)}. What is the end time?`, s + d, [[s + d - 60 * Math.floor(d / 60), `Add the ${Math.floor(d / 60) > 1 ? "hours" : "hour"} too. ${w}`], ...endC(s, d, w)], w, {}, ap);
};
/** "Start at 11:38 a.m. and add 2 hours 35 minutes. What is the end time?" (across noon) */
const etNoon: Gen = (rnd, level) => {
  const [s, d] = re(() => { const s = at(rnd, 10, 11, 21, 56), d = int(rnd, 68, 175); return s + d > 12 * 60 + 30 && d % 60 && (s + d) % 60 ? [s, d] : undefined; }), e = s + d;
  const w = `${endW(s, d, ap)} After 12 noon the time is p.m.`;
  return tq(level, `Start at ${ap(s)} and add ${dur(d)}. What is the end time?`, e, [[e - 720, `After 12 noon the time is p.m., not a.m. ${w}`], ...endC(s, d, w)], w, {}, ap);
};

type End = (n: string, s: string, d: string) => string;
const END: End[] = [
  (_, s, d) => `The dragon boat race starts at ${s}. The race takes ${d}. When does the race end?`,
  (n, s, d) => `${n} puts a cake in the oven at ${s}. It must bake for ${d}. When should ${n} take it out?`,
  (_, s, d) => `The bus leaves the school at ${s}. The ride to the museum takes ${d}. When does the bus get to the museum?`,
  (n, s, d) => `${n} begins a puzzle at ${s} and works on it for ${d} without a break. What time is it when ${n} stops?`,
];
/** End time stories: one hour or less (easy, medium), hours and minutes with a.m. and p.m. (hard). */
const etStory: Gen = (rnd, level) => {
  if (level === "hard") { const [s, d] = hours(rnd), w = endW(s, d, ap); return tq(level, pick(rnd, END)(who(rnd), ap(s), dur(d)), s + d, [[s + d - 60 * Math.floor(d / 60), `Add the hours too. ${w}`], ...endC(s, d, w)], w, {}, ap); }
  const [s, d] = level === "easy" ? inHour(rnd) : overHour(rnd), w = endW(s, d);
  return tq(level, pick(rnd, END)(who(rnd), tm(s), `${d} minutes`), s + d, endC(s, d, w), w);
};
/** "The movie starts at 6:47 p.m. It is 95 minutes long. When does it end?" (minutes past 60) */
const etLong: Gen = (rnd, level) => {
  const [s, d] = re(() => { const s = at(rnd, 13, 18, 6, 56), d = int(rnd, 63, 118); return d % 5 && (s + d) % 60 ? [s, d] : undefined; }), e = s + d;
  const w = `${d} minutes is 1 hour ${d - 60} minutes. ${endW(s, d, ap)}`;
  return tq(level, `The movie starts at ${ap(s)}. It is ${d} minutes long. When does it end?`, e, [[s + d - 60, `${d} minutes is more than 1 hour: 60 minutes and ${d - 60} more. ${w}`], [s + 100 + (d - 60), `An hour is 60 minutes, not 100. ${w}`], [e + 60, `${d} minutes is 1 hour and some minutes, not 2 hours. ${w}`]].filter(([x]) => x !== e) as Cand[], w, {}, ap);
};

// ---- 14-3: time patterns ----
type Pat = (a: string) => string;
const PAT: [Pat, string, string][] = [
  [(l) => `A bus stops at the gate at ${l}, … When does the next bus stop there?`, "buses", "bus"],
  [(l) => `A ferry leaves the dock at ${l}, … When does the next ferry leave?`, "ferries", "ferry"],
  [(l) => `The temple bell rings at ${l}, … When does it ring next?`, "rings", "ring"],
  [(l) => `A dragon dance starts at ${l}, … When does the next dance start?`, "dances", "dance"],
];
/** k minutes apart, 4 times shown; easy inside one hour, medium the next time across the hour. */
const pat = (rnd: Rnd, level: Level): [number, number] => re(() => {
  const a = level === "easy" ? at(rnd, 1, 11, 1, 20) : at(rnd, 1, 10, 6, 40), k = int(rnd, 6, 19), nx4 = a + 4 * k;
  if (k % 5 === 0) return undefined;
  if (level === "easy") return MM(a) + 4 * k < 60 ? [a, k] : undefined;
  return MM(a) + 3 * k < 60 && MM(a) + 4 * k > 60 && nx4 % 60 ? [a, k] : undefined;
});
const patW = (a: number, k: number) => `Each time is ${k} minutes after the one before. ${endW(a + 3 * k, k)}`;
/** "A bus stops at the gate at 7:12, 7:29, 7:46, … When does the next bus stop there?" */
const ptNext: Gen = (rnd, level) => {
  const [a, k] = pat(rnd, level), [P] = pick(rnd, PAT), n = a + 4 * k, w = patW(a, k);
  return tq(level, P([0, 1, 2, 3].map((i) => tm(a + i * k)).join(", ")), n, [...endC(a + 3 * k, k, w).filter(([x]) => x !== a + 2 * k), [n + 1, `The times are ${k} minutes apart, not ${k + 1}. ${w}`], [n - 1, `The times are ${k} minutes apart, not ${k - 1}. ${w}`]], w);
};
/** "A bus stops … How many minutes apart are the buses?" */
const ptGap: Gen = (rnd, level) => {
  const [a, k] = pat(rnd, level), [P, pl] = pick(rnd, PAT), w = `${tm(a + k)} is ${k} minutes after ${tm(a)}, and so on: ${MM(a + k)} − ${MM(a)} = ${k}.`;
  const q = P([0, 1, 2].map((i) => tm(a + i * k)).join(", ")).replace(/ When .*$/, ` How many minutes apart are the ${pl}?`);
  return nqU(level, q, k, [[2 * k, `${2 * k} minutes is from the first to the third. ${w}`], [MM(a + k), `${MM(a + k)} is the minutes of the second time. ${w}`], [10, `Count the minutes from one time to the next. ${w}`]], `${k}. ${w}`, 1, {}, 100);
};
/** "7:12, 7:29, ___, 8:03: what time goes in the blank?" (a ferry pattern) */
const ptMiss: Gen = (rnd, level) => {
  const [a, k] = pat(rnd, level), i = level === "easy" ? 2 : 3, l = [0, 1, 2, 3, 4].map((j) => (j === i ? "___" : tm(a + j * k))), c = a + i * k, w = `The times are ${k} minutes apart: ${endW(a + (i - 1) * k, k)}`;
  const cross = Math.floor(c / 60) > Math.floor((c - k) / 60);
  return tq(level, `The ferry leaves at ${l.join(", ")}. What time goes in the blank?`, c, [cross ? [c - 60, `The minutes pass 60, so the hour changes. ${w}`] : [c + 60, `The minutes stay under 60, so the hour does not change. ${w}`], [c + 1, `The times are ${k} minutes apart, not ${k + 1}. ${w}`], [c - 1, `The times are ${k} minutes apart, not ${k - 1}. ${w}`]], w);
};
/** "A train leaves at 6:18, 7:35, 8:52, … When does the next train leave?" (1 hour and some minutes apart) */
const ptHour: Gen = (rnd, level) => {
  const [a, k] = re(() => { const a = at(rnd, 6, 7, 3, 56), k = 60 + int(rnd, 6, 49); return k % 5 && a + 4 * k <= 11 * 60 + 59 && (a + 4 * k) % 60 ? [a, k] : undefined; }), n = a + 3 * k, w = `Each train leaves ${dur(k)} after the one before. ${endW(a + 2 * k, k)}`;
  return tq(level, `A train leaves at ${[0, 1, 2].map((i) => tm(a + i * k)).join(", ")}, … When does the next train leave?`, n, [[n - 60, `The trains are ${dur(k)} apart, not ${k - 60} minutes. ${w}`], [n + 60, `Add only one hour. ${w}`], [n + 10, `Count the minutes again. ${w}`], [n - 10, `Count the minutes again. ${w}`]], w);
};
const ORD = ["", "1st", "2nd", "3rd", "4th", "5th", "6th"];
/** "The first show starts at 1:12. A new show starts every 24 minutes. When does the 4th show start?" */
const ptNth: Gen = (rnd, level) => {
  const [a, k, j] = re(() => { const a = at(rnd, 1, 9, 3, 56), k = int(rnd, 12, 28), j = int(rnd, 4, 6); return k % 5 && (a + (j - 1) * k) % 60 ? [a, k, j] : undefined; }), n = a + (j - 1) * k;
  const w = `From the 1st show to the ${ORD[j]} there are ${j - 1} waits of ${k} minutes: ${j - 1} × ${k} = ${(j - 1) * k} minutes. ${endW(a, (j - 1) * k)}`;
  return tq(level, `The first puppet show starts at ${tm(a)}. A new show starts every ${k} minutes. When does the ${ORD[j]} show start?`, n, [[a + j * k, `That counts ${j} waits; from the 1st to the ${ORD[j]} show there are ${j - 1}. ${w}`], [a + (j - 2) * k, `That is the ${ORD[j - 1]} show. ${w}`], [n - 60, `The hour changes when the minutes pass 60. ${w}`]], w);
};

// ---- 14-4 to 14-7: liquid volume and mass ----
type Thing3 = [string, number, string];
/** Things and how much they hold (a good estimate, with clear gaps). */
const VOL_M: Thing3[] = [["an eyedropper", 1, "mL"], ["a teaspoon", 5, "mL"], ["a juice box", 200, "mL"], ["a glass of milk", 250, "mL"], ["a soup bowl", 400, "mL"], ["a water bottle", 1, "L"], ["a watering can", 8, "L"], ["a bucket", 10, "L"], ["a kitchen sink", 30, "L"], ["a bathtub", 200, "L"]];
const MASS_M: Thing3[] = [["a paper clip", 1, "g"], ["a grape", 5, "g"], ["a crayon", 10, "g"], ["an egg", 50, "g"], ["an apple", 200, "g"], ["a pineapple", 1, "kg"], ["a cat", 4, "kg"], ["a bicycle", 15, "kg"], ["a big dog", 30, "kg"], ["a horse", 500, "kg"]];
// Metric and US (owner, 11 Dec 2026): the US version measures liquids in cups and gallons (quarts in the conversions) and
// mass in ounces and pounds, with its own things and numbers.
const VOL_US: Thing3[] = [["a mug", 1, "c"], ["a soup bowl", 2, "c"], ["a teapot", 4, "c"], ["a pitcher", 8, "c"], ["a milk jug", 1, "gal"], ["a watering can", 2, "gal"], ["a bucket", 5, "gal"], ["a fish tank", 20, "gal"], ["a bathtub", 50, "gal"]];
const MASS_US: Thing3[] = [["a slice of bread", 1, "oz"], ["an egg", 2, "oz"], ["a banana", 4, "oz"], ["a baseball", 5, "oz"], ["an apple", 6, "oz"], ["a loaf of bread", 1, "lb"], ["a cat", 10, "lb"], ["a bicycle", 30, "lb"], ["a big dog", 70, "lb"], ["a horse", 1000, "lb"]];
const VOL = () => sys(VOL_M, VOL_US), MASS = () => sys(MASS_M, MASS_US);
/** The small and the big unit of liquid volume (vol) or mass, in the version being made. */
const SB = (vol: boolean): [string, string] => (vol ? sys(["mL", "L"], ["c", "gal"]) : sys(["g", "kg"], ["oz", "lb"]));
const isBig = (x: string) => ["L", "kg", "gal", "lb"].includes(x);
const UNIT: Record<string, string> = { mL: "milliliters", L: "liters", g: "grams", kg: "kilograms", c: "cups", gal: "gallons", oz: "ounces", lb: "pounds" };
const un = (v: number, u: string) => `${v} ${v === 1 ? UNIT[u].slice(0, -1) : UNIT[u]}`;
const ml = (v: number, u: string) => (isBig(u) ? v * (u === "L" || u === "kg" ? 1000 : 16) : v);
/** "Which unit would you use to measure how much water a bucket holds?" (or the mass of a bicycle) */
const unitQ = (rnd: Rnd, level: Level, vol: boolean, big: boolean): Question => {
  const [t, , u] = pick(rnd, (vol ? VOL() : MASS()).filter(([, v, x]) => isBig(x) === big && !(v === 1 && big)));
  const R = cap(UNIT[u]), other = UNIT[SB(vol)[big ? 0 : 1]];
  const q = vol ? `Which unit would you use to measure how much ${t} holds?` : `Which unit would you use to measure the mass of ${t}?`;
  const w = isUS()
    ? vol ? (big ? `${cap(t)} holds a lot: measure it in gallons. A cup is only a mug.` : `${cap(t)} holds only a little: measure it in cups. A gallon is a whole milk jug.`) : big ? `${cap(t)} is heavy: measure it in pounds. An ounce is as light as a slice of bread.` : `${cap(t)} is light: measure it in ounces. A pound is as heavy as a loaf of bread.`
    : vol ? (big ? `${cap(t)} holds a lot: measure it in liters. A milliliter is only a few drops.` : `${cap(t)} holds only a little: measure it in milliliters. A liter is a whole bottle.`) : big ? `${cap(t)} is heavy: measure it in kilograms. A gram is as light as a paper clip.` : `${cap(t)} is light: measure it in grams. A kilogram is as heavy as a pineapple.`;
  const c: TCand[] = [[cap(other), `${cap(other)} are ${big ? "too small" : "too big"} for ${t}. ${w}`], vol ? [pick(rnd, sys(["Kilograms", "Grams"], ["Pounds", "Ounces"])), `That measures mass, not how much it holds. ${w}`] : [pick(rnd, sys(["Liters", "Milliliters"], ["Gallons", "Cups"])), `That measures how much something holds, not mass. ${w}`], [pick(rnd, sys(["Meters", "Centimeters"], ["Feet", "Inches"])), `That measures length. ${w}`]];
  return textQ(level, q, R, c, `${R}. ${w}`);
};
/** "Which is the best estimate for how much a bucket holds?" */
const estQ = (rnd: Rnd, level: Level, vol: boolean): Question => {
  const [t, v, u] = pick(rnd, (vol ? VOL() : MASS()).filter(([, v]) => v >= 4 && v <= 500)), big = isBig(u), o = SB(vol)[big ? 0 : 1];
  const R = `${v} ${UNIT[u]}`, q = vol ? `Which is the best estimate for how much ${t} holds?` : `Which is the best estimate for the mass of ${t}?`;
  const bench = isUS() ? (vol ? "A milk jug holds about 1 gallon, and a mug about 1 cup." : "A slice of bread is about 1 ounce, and a loaf of bread about 1 pound.") : vol ? "A water bottle holds about 1 liter, and a teaspoon about 5 milliliters." : "A paper clip is about 1 gram, and a pineapple about 1 kilogram.";
  const w = `${cap(t)} ${vol ? "holds" : "has a mass of"} about ${R}. ${bench}`;
  const c: TCand[] = [[`${v} ${UNIT[o]}`, `${big ? "That is far too little" : "That is far too much"}: the unit is wrong. ${w}`], [`${fm(v * 100)} ${UNIT[u]}`, `That is far too much. ${w}`], isUS() ? [`${fm(v * 1000)} ${UNIT[u]}`, `That is far too much. ${w}`] : [v % 100 === 0 ? `${v / 100} ${UNIT[u]}` : `${fm(v * 10)} ${UNIT[o]}`, v % 100 === 0 ? `That is far too little. ${w}` : `That is far too ${big ? "little" : "much"}. ${w}`]];
  return textQ(level, q, R, c, `${R}. ${w}`);
};
/** "Which holds about 1 liter?" / "Which has a mass of about 1 gram?" */
const aboutOne = (rnd: Rnd, level: Level, vol: boolean, big: boolean): Question => {
  const list = vol ? VOL() : MASS(), u = SB(vol)[big ? 1 : 0], [t] = list.find(([, v, x]) => v === 1 && x === u)!;
  const far = list.filter(([, v, x]) => Math.max(ml(v, x), ml(1, u)) / Math.min(ml(v, x), ml(1, u)) >= 10);
  const q = vol ? `Which holds about 1 ${UNIT[u].slice(0, -1)}?` : `Which has a mass of about 1 ${UNIT[u].slice(0, -1)}?`;
  const w = `${cap(t)} ${vol ? "holds" : "has a mass of"} about 1 ${UNIT[u].slice(0, -1)}.`;
  return textQ(level, q, cap(t), shuffled(rnd, far).map(([x, v, y]): TCand => [cap(x), `${cap(x)} ${vol ? "holds" : "has a mass of"} about ${un(v, y)}, ${ml(v, y) > ml(1, u) ? "much more" : "much less"}. ${w}`]), `${cap(t)}. ${w}`);
};
/** "Which list goes from least to most mass?" (4 things) */
const orderQ = (rnd: Rnd, level: Level, vol: boolean): Question => {
  const four = re(() => { const l = shuffled(rnd, vol ? VOL() : MASS()).slice(0, 4).sort((a, b) => ml(a[1], a[2]) - ml(b[1], b[2])); return l.every((x, i) => i === 0 || ml(x[1], x[2]) >= 4 * ml(l[i - 1][1], l[i - 1][2])) ? l : undefined; });
  const s = (l: Thing3[]) => cap(l.map(([t]) => t.replace(/^(a|an) /, "")).join(", ")), R = s(four);
  const w = `${four.map(([t, v, u], i) => `${i ? t : cap(t)} ${i ? "" : vol ? "holds " : "has a mass of "}about ${un(v, u)}`).join(", ")}. ${isUS() ? (vol ? "1 gallon is 16 cups" : "1 pound is 16 ounces") : vol ? "1 liter is 1,000 milliliters" : "1 kilogram is 1,000 grams"}.`;
  const sw = (i: number, j: number) => { const l = [...four]; [l[i], l[j]] = [l[j], l[i]]; return l; };
  return textQ(level, `Which list goes from least to most ${vol ? "liquid volume" : "mass"}?`, R, [[s(sw(0, 1)), `The first two are the wrong way round. ${w}`], [s(sw(2, 3)), `The last two are the wrong way round. ${w}`], [s([...four].reverse()), `That goes from most to least. ${w}`]], `${R}. ${w}`);
};

/** Tools for measuring. */
const TOOL: [string, string, string][] = [
  ["a scale", "how heavy a pumpkin is", "mass"], ["a scale", "the mass of a bag of rice", "mass"],
  ["a measuring cup", "how much water is in a pot", "liquid volume"], ["a measuring cup", "how much milk is in a jug", "liquid volume"],
  ["a ruler", "how long a pencil is", "length"], ["a ruler", "how wide a book is", "length"],
  ["a clock", "how long a lunch break lasts", "time"], ["a thermometer", "how hot the soup is", "temperature"],
];
const TOOLS = ["a scale", "a measuring cup", "a ruler", "a clock", "a thermometer"];
const toolWhy = (tool: string) => ({ "a scale": "A scale measures mass", "a measuring cup": "A measuring cup measures liquid volume", "a ruler": "A ruler measures length", "a clock": "A clock measures time", "a thermometer": "A thermometer measures temperature" })[tool]!;
/** "Which tool would you use to find how heavy a pumpkin is?" */
const toolQ: Gen = (rnd, level) => {
  const [tool, task] = pick(rnd, level === "easy" ? TOOL.slice(0, 6) : TOOL), w = `${toolWhy(tool)}, so use ${tool}.`;
  return textQ(level, `Which tool would you use to find ${task}?`, cap(tool), shuffled(rnd, TOOLS.filter((x) => x !== tool)).map((x): TCand => [cap(x), `${toolWhy(x)}, not ${TOOL.find(([y]) => y === tool)![2]}. ${w}`]), `${cap(tool)}. ${w}`);
};
/** "Kai uses a measuring cup. What can Kai find out?" */
const toolUse: Gen = (rnd, level) => {
  const tool = pick(rnd, ["a scale", "a measuring cup", "a ruler"]), n = who(rnd), [, task] = pick(rnd, TOOL.filter(([x]) => x === tool)), w = `${toolWhy(tool)}.`;
  const others = shuffled(rnd, TOOL.filter(([x]) => x !== tool)).filter((x, i, l) => l.findIndex((y) => y[0] === x[0]) === i).slice(0, 3);
  return textQ(level, `${n} uses ${tool}. What can ${n} find out?`, cap(task), others.map(([x, t]): TCand => [cap(t), `To find ${t}, use ${x}. ${w}`]), `${cap(task)}. ${w}`);
};
/** "Which tool shows kilograms?" */
const toolUnit: Gen = (rnd, level) => {
  const [tool, u] = pick(rnd, sys([["a scale", "kilograms"], ["a scale", "grams"], ["a measuring cup", "milliliters"], ["a measuring cup", "liters"], ["a ruler", "centimeters"]], [["a scale", "pounds"], ["a scale", "ounces"], ["a measuring cup", "cups"], ["a measuring cup", "quarts"], ["a ruler", "inches"]]) as [string, string][]), w = `${/grams|pounds|ounces/.test(u) ? "Mass" : /centimeters|inches/.test(u) ? "Length" : "Liquid volume"} is measured in ${u}. ${toolWhy(tool)}.`;
  return textQ(level, `Which tool shows ${u}?`, cap(tool), shuffled(rnd, TOOLS.filter((x) => x !== tool)).map((x): TCand => [cap(x), `${toolWhy(x)}, not in ${u}. ${w}`]), `${cap(tool)}. ${w}`);
};
/** "Which tool and unit would you use to measure the juice in a jug?" */
const toolBoth: Gen = (rnd, level) => {
  const vol = pick(rnd, [true, false]), [task, tool, u] = vol ? pick(rnd, sys([["the juice in a jug", "a measuring cup", "liters"], ["the water in a fish tank", "a measuring cup", "liters"], ["the medicine in a spoon", "a measuring cup", "milliliters"]], [["the juice in a jug", "a measuring cup", "quarts"], ["the water in a fish tank", "a measuring cup", "gallons"], ["the milk in a glass", "a measuring cup", "cups"]])) : pick(rnd, sys([["the mass of a backpack", "a scale", "kilograms"], ["the mass of a watermelon", "a scale", "kilograms"], ["the mass of a strawberry", "a scale", "grams"]], [["the mass of a backpack", "a scale", "pounds"], ["the mass of a watermelon", "a scale", "pounds"], ["the mass of a strawberry", "a scale", "ounces"]]));
  const R = `${cap(tool)} and ${u}`, other = isUS() ? (vol ? (u === "cups" ? "ounces" : "pounds") : u === "pounds" ? "gallons" : "cups") : vol ? (u === "liters" ? "kilograms" : "grams") : u === "kilograms" ? "liters" : "milliliters", oTool = vol ? "a scale" : "a measuring cup", w = `${toolWhy(tool)} in ${u}.`;
  return textQ(level, `Which tool and unit would you use to measure ${task}?`, R, [[`${cap(tool)} and ${other}`, `${cap(other)} do not fit ${tool}: ${isUS() ? (vol ? "pounds and ounces measure mass" : "gallons and cups measure liquid volume") : vol ? "kilograms and grams measure mass" : "liters and milliliters measure liquid volume"}. ${w}`], [`${cap(oTool)} and ${u}`, `${toolWhy(oTool)}. ${w}`], [`A ruler and ${sys("centimeters", "inches")}`, `A ruler measures length. ${w}`]], `${R}. ${w}`);
};

// US conversions: 1 quart is 4 cups, 1 pound is 16 ounces.
const USC = (vol: boolean): [string, string, number, string, string] => (vol ? ["quarts", "cups", 4, "quart", "cup"] : ["pounds", "ounces", 16, "pound", "ounce"]);
const ua = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
/** "How many cups are in 6 quarts?" */
const cvToUS = (vol: boolean): Gen => (rnd, level) => {
  const [B, S, R, b] = USC(vol), k = int(rnd, 2, 9), w = `1 ${b} is ${R} ${S}, so ${k} ${B} are ${k} × ${R} = ${k * R} ${S}.`;
  return textQ(level, `How many ${S} are in ${k} ${B}?`, `${k * R} ${S}`, [[`${k * 10} ${S}`, `1 ${b} is ${R} ${S}, not 10. ${w}`], [`${k + R} ${S}`, `That adds ${k} and ${R}; ${k} groups of ${R} multiply. ${w}`], [`${k} ${S}`, `${cap(S)} are smaller than ${B}: there are more of them. ${w}`]], `${k * R} ${S}. ${w}`);
};
/** "28 cups = ___ quarts. What number goes in the blank?" */
const cvBackUS = (vol: boolean): Gen => (rnd, level) => {
  const [B, S, R, b] = USC(vol), k = int(rnd, 3, 9), w = `${R} ${S} make 1 ${b}, so ${k * R} ${S} make ${k * R} ÷ ${R} = ${k} ${B}.`;
  return nqU(level, `${k * R} ${S} = ___ ${B}. What number goes in the blank?`, k, [[k + 1, `${k + 1} ${B} would be ${R * (k + 1)} ${S}. ${w}`], [k - 1, `${k - 1} ${B} would be ${R * (k - 1)} ${S}. ${w}`], [2 * k, `${2 * k} ${B} would be ${2 * R * k} ${S}. ${w}`]], `${k}. ${w}`, 1, {}, 1000);
};
/** "Compare 3 quarts and 13 cups. Which is true?" */
const cvCmpUS = (vol: boolean): Gen => (rnd, level) => {
  const [B, S, R] = USC(vol), k = int(rnd, 2, 8), x = re(() => { const x = int(rnd, R + 1, 10 * R); return x % R && Math.abs(x - R * k) <= 2 * R ? x : undefined; });
  const big = `${k} ${B}`, sm = `${x} ${S}`, gt = R * k > x, R0 = `${big} ${gt ? ">" : "<"} ${sm}`, w = `${big} = ${R * k} ${S}, and ${R * k} ${gt ? ">" : "<"} ${x}.`;
  return textQ(level, `Compare ${big} and ${sm}. Which is true?`, R0, [[`${big} ${gt ? "<" : ">"} ${sm}`, `Change ${big} to ${S} first. ${w}`], [`${big} = ${sm}`, `They are not the same amount. ${w}`], [`${big} = ${k} ${S}`, `${cap(USC(vol)[3])} is ${R} ${S}, so ${big} is not ${k} ${S}. ${w}`]], `${R0}. ${w}`);
};
/** "Which amount is the greatest?" (quarts and cups, or pounds and ounces) */
const cvMostUS = (vol: boolean): Gen => (rnd, level) => {
  const [B, S, R, b, s1] = USC(vol), l = re(() => { const xs = [R * int(rnd, 1, 4), R * int(rnd, 1, 4), int(rnd, R + 1, 5 * R), int(rnd, R + 1, 5 * R)]; return new Set(xs).size === 4 && xs.filter((x) => x % R).length >= 2 ? xs : undefined; });
  const am = (x: number) => (x % R ? ua(x, s1, S) : ua(x / R, b, B)), top = Math.max(...l), w = `Write all in ${S}: ${l.map((x) => `${am(x)} = ${x}`).join(", ")}. ${top} is the greatest.`;
  return textQ(level, "Which amount is the greatest?", am(top), l.filter((x) => x !== top).map((x): TCand => [am(x), `${am(x)} is ${x} ${S}, less than ${top}. ${w}`]), `${am(top)}. ${w}`);
};
/** "2 quarts and 3 cups is how many cups?" */
const cvJoinUS = (vol: boolean): Gen => (rnd, level) => {
  const [B, S, R, b, s1] = USC(vol), [k, r] = re(() => { const k = int(rnd, 1, 8), r = int(rnd, 1, R - 1); return new Set([R * k + r, k + r, 10 * k + r, R * (k + r)]).size === 4 ? [k, r] : undefined; }), v = R * k + r, w = `${ua(k, b, B)} is ${R * k} ${S}; ${R * k} and ${r} more is ${v} ${S}.`;
  return textQ(level, `${ua(k, b, B)} and ${ua(r, s1, S)} is how many ${S}?`, `${v} ${S}`, [[`${k + r} ${S}`, `That adds ${k} and ${r}; change ${ua(k, b, B)} to ${S} first. ${w}`], [`${10 * k + r} ${S}`, `1 ${b} is ${R} ${S}, not 10. ${w}`], [`${R * (k + r)} ${S}`, `Only the ${B} change to ${S}. ${w}`]], `${v} ${S}. ${w}`);
};
/** Convert: "How many milliliters are in 4 liters?" (or grams in kilograms). */
const cvTo = (vol: boolean): Gen => (rnd, level) => {
  if (!vol) rnd();
  if (isUS()) return cvToUS(vol)(rnd, level);
  const [B, S] = vol ? ["liters", "milliliters"] : ["kilograms", "grams"], k = int(rnd, 2, 9), w = `1 ${B.slice(0, -1)} is 1,000 ${S}, so ${k} ${B} are ${k} × 1,000 = ${fm(1000 * k)} ${S}.`;
  return textQ(level, `How many ${S} are in ${k} ${B}?`, `${fm(1000 * k)} ${S}`, [[`${k * 100} ${S}`, `One zero is missing: 1 ${B.slice(0, -1)} is 1,000 ${S}, not 100. ${w}`], [`${fm(10000 * k)} ${S}`, `One zero too many. ${w}`], [`${k} ${S}`, `${S[0].toUpperCase() + S.slice(1)} are much smaller than ${B}: there are many more of them. ${w}`]], `${fm(1000 * k)} ${S}. ${w}`);
};
/** "6,000 grams = ___ kilograms. What number goes in the blank?" */
const cvBack = (vol: boolean): Gen => (rnd, level) => {
  if (!vol) rnd();
  if (isUS()) return cvBackUS(vol)(rnd, level);
  const [B, S] = vol ? ["liters", "milliliters"] : ["kilograms", "grams"], k = int(rnd, 4, 9), w = `1,000 ${S} make 1 ${B.slice(0, -1)}, so ${fm(1000 * k)} ${S} make ${k} ${B}.`;
  return nqU(level, `${fm(1000 * k)} ${S} = ___ ${B}. What number goes in the blank?`, k, [[10 * k, `${10 * k} ${B} would be ${fm(10000 * k)} ${S}. ${w}`], [100 * k, `${100 * k} ${B} would be ${fm(100000 * k)} ${S}. ${w}`], [k + 1, `${k + 1} ${B} would be ${fm(1000 * k + 1000)} ${S}. ${w}`]], `${k}. ${w}`, 1, {}, 1000);
};
const amt = (v: number, vol: boolean) => (v % 1000 === 0 ? `${v / 1000} ${vol ? "L" : "kg"}` : `${fm(v)} ${vol ? "mL" : "g"}`);
/** "Compare 3 L and 2,500 mL. Which is true?" */
const cvCmp = (vol: boolean): Gen => (rnd, level) => {
  if (!vol) rnd();
  if (isUS()) return cvCmpUS(vol)(rnd, level);
  const k = int(rnd, 2, 8), s = re(() => { const x = 100 * int(rnd, 5, 95); return x !== 1000 * k && x % 1000 && Math.abs(x - 1000 * k) <= 3000 ? x : undefined; }), [B, S] = vol ? ["L", "mL"] : ["kg", "g"];
  const big = `${k} ${B}`, sm = `${fm(s)} ${S}`, R = `${big} ${1000 * k > s ? ">" : "<"} ${sm}`, w = `${big} = ${fm(1000 * k)} ${S}, and ${fm(1000 * k)} ${1000 * k > s ? ">" : "<"} ${fm(s)}.`;
  return textQ(level, `Compare ${big} and ${sm}. Which is true?`, R, [[`${big} ${1000 * k > s ? "<" : ">"} ${sm}`, `Change ${big} to ${S} first. ${w}`], [`${big} = ${sm}`, `They are not the same amount. ${w}`], [`${big} = ${k} ${S}`, `1 ${B} is 1,000 ${S}, so ${big} is not ${k} ${S}. ${w}`]], `${R}. ${w}`);
};
/** "Which amount is the greatest?" (4 amounts in both units) */
const cvMost = (vol: boolean): Gen => (rnd, level) => {
  if (!vol) rnd();
  if (isUS()) return cvMostUS(vol)(rnd, level);
  const l = re(() => { const a = 1000 * int(rnd, 1, 4), xs = [a, 1000 * int(rnd, 1, 4), 100 * int(rnd, 5, 45), 100 * int(rnd, 5, 45)]; return new Set(xs).size === 4 && xs.filter((x) => x % 1000).length >= 2 ? xs : undefined; });
  const top = Math.max(...l), R = amt(top, vol), w = `Write all in ${vol ? "milliliters" : "grams"}: ${l.map((x) => `${amt(x, vol)} = ${fm(x)}`).join(", ")}. ${fm(top)} is the greatest.`;
  return textQ(level, `Which amount is the greatest?`, R, l.filter((x) => x !== top).map((x): TCand => [amt(x, vol), `${amt(x, vol)} is ${fm(x)} ${vol ? "mL" : "g"}, less than ${fm(top)}. ${w}`]), `${R}. ${w}`);
};
/** "2 L and 350 mL is how many milliliters?" */
const cvJoin = (vol: boolean): Gen => (rnd, level) => {
  if (!vol) rnd();
  if (isUS()) return cvJoinUS(vol)(rnd, level);
  const k = int(rnd, 1, 8), r = 10 * int(rnd, 11, 95), v = 1000 * k + r, [B, S, s] = vol ? ["L", "mL", "milliliters"] : ["kg", "g", "grams"], w = `${k} ${B} is ${fm(1000 * k)} ${S}; ${fm(1000 * k)} and ${r} more is ${fm(v)} ${S}.`;
  return textQ(level, `${k} ${B} and ${r} ${S} is how many ${s}?`, `${fm(v)} ${S}`, [[`${k + r} ${S}`, `That adds ${k} and ${r}; change ${k} ${B} to ${S} first. ${w}`], [`${fm(100 * k + r)} ${S}`, `1 ${B} is 1,000 ${S}, not 100. ${w}`], [`${fm(10000 * k + r)} ${S}`, `One zero too many. ${w}`]], `${fm(v)} ${S}. ${w}`);
};

/** Beakers: [max, step, lab] in mL. */
// US: a water tank in gallons
const BEAK_US: [number, number, number][] = [[20, 1, 5], [40, 2, 10], [50, 2, 10], [100, 5, 25], [60, 2, 10], [80, 4, 20]];
const BU = () => sys("mL", "gal"), BW = () => sys("milliliters", "gallons"), BK = () => sys("beaker", "tank");
const BEAK: [number, number, number][] = [[500, 50, 100], [1000, 100, 200], [200, 10, 50], [400, 20, 100], [1000, 50, 250], [500, 25, 100]];
const beak = (rnd: Rnd, level: Level, onLab: boolean) => {
  const B0 = sys(BEAK, BEAK_US), [max, step, lab] = pick(rnd, L3(level, B0.slice(0, 2), B0.slice(2, 6), B0.slice(2, 6)));
  const v = re(() => { const x = step * int(rnd, 3, max / step - 3); return (x % lab === 0) === onLab ? x : undefined; });
  return { max, step, lab, v, unit: BU() as "mL" | "gal" };
};
const beakW = (b: { step: number; lab: number; v: number }) => `The numbers are ${b.lab} apart and each small mark is ${b.step} ${BU()}. The water is at ${b.v % b.lab ? `${(b.v % b.lab) / b.step} mark${(b.v % b.lab) / b.step > 1 ? "s" : ""} past ${b.v - (b.v % b.lab)}` : `the line for ${b.v}`}: ${b.v} ${BU()}.`;
/** `How many ${BW()} of water are in the ${BK()}?` */
const bkRead = (onLab: boolean): Gen => (rnd, level) => {
  const b = beak(rnd, level, onLab), w = beakW(b), base = b.v - (b.v % b.lab), off = (b.v % b.lab) / b.step;
  const c: Cand[] = [[b.v + b.step, `That is one mark too high. ${w}`], [b.v - b.step, `That is one mark too low. ${w}`]];
  if (off) c.unshift([base + off, `Each small mark is ${b.step} ${BU()}, not 1. ${w}`], [base + b.lab, `The water has not reached ${base + b.lab}. ${w}`]);
  return nqU(level, `How many ${BW()} of water are in the ${BK()}?`, b.v, c, `${b.v}. ${w}`, b.step, { pic: { kind: "beaker", cups: [b] } }, b.max);
};
/** `How many more ${BW()} fill the ${BK()} to its top mark?` */
const bkFill: Gen = (rnd, level) => {
  const b = beak(rnd, level, rnd() < 0.5), w = `${beakW(b)} The top mark is ${b.max} ${BU()}: ${b.max} − ${b.v} = ${b.max - b.v} ${BU()} more.`;
  return nqU(level, `How many more ${BW()} fill the ${BK()} to its top mark?`, b.max - b.v, [[b.v, `${b.v} ${BU()} is the water now. ${w}`], [b.max, `${b.max} ${BU()} is the top mark. ${w}`], [b.max - b.v + b.step, `Count the marks again. ${w}`]], `${b.max - b.v}. ${w}`, b.step, { pic: { kind: "beaker", cups: [b] } }, 1000);
};
/** Two beakers: all the water together, or how much more in one. */
const bkTwo = (more: boolean): Gen => (rnd, level) => {
  const [max, step, lab] = pick(rnd, sys(BEAK, BEAK_US).filter(([m]) => m === sys(500, 50))), [x, y] = re(() => { const a = step * int(rnd, 3, max / step - 3), b = step * int(rnd, 3, max / step - 3); return Math.abs(a - b) >= 3 * step && (a % lab || b % lab) ? [a, b] : undefined; });
  const cups = [x, y].map((v) => ({ max, step, lab, v, unit: "mL" as const }));
  const w = `The first ${BK()} has ${x} ${BU()} and the second ${y} ${BU()}. ${more ? `${Math.max(x, y)} − ${Math.min(x, y)} = ${Math.abs(x - y)}.` : `${x} + ${y} = ${x + y}.`}`;
  if (more) { const i = x > y ? "first" : "second"; return nqU(level, `How many more ${BW()} of water are in the ${i} ${BK()} than in the other one?`, Math.abs(x - y), [[x + y, `That adds them; find the difference. ${w}`], [Math.max(x, y), `That is all the water in the ${i} ${BK()}. ${w}`], [Math.min(x, y), `That is the other ${BK()}. ${w}`]], `${Math.abs(x - y)}. ${w}`, step, { pic: { kind: "beaker", cups } }, 1000); }
  return nqU(level, `${who(rnd)} pours both ${BK()}s into one ${sys("jug", "pool")}. How many ${BW()} of water are in the ${sys("jug", "pool")}?`, x + y, [[Math.abs(x - y), `That is the difference; pour both in, so add. ${w}`], [x, `That is only the first ${BK()}. ${w}`], [y, `That is only the second ${BK()}. ${w}`]], `${x + y}. ${w}`, step, { pic: { kind: "beaker", cups } }, 1000);
};

/** Scales: [max, step, lab, unit]. */
const DIAL_US: [number, number, number, "oz" | "lb"][] = [[16, 1, 4, "oz"], [10, 1, 2, "lb"], [40, 2, 10, "oz"], [20, 1, 5, "lb"], [50, 2, 10, "lb"], [100, 5, 25, "lb"]];
const ON_US: Record<"oz" | "lb", string[]> = { oz: ["a block of cheese", "a bunch of grapes", "a box of tea", "a jar of jam"], lb: ["a pumpkin", "a bag of potatoes", "a suitcase", "a sack of rice"] };
const DIAL: [number, number, number, "g" | "kg"][] = [[1000, 50, 200, "g"], [10, 1, 2, "kg"], [500, 20, 100, "g"], [20, 1, 5, "kg"], [50, 2, 10, "kg"], [200, 10, 50, "g"]];
const ON: Record<"g" | "kg", string[]> = { g: ["a bag of flour", "a block of cheese", "a bunch of grapes", "a box of tea"], kg: ["a pumpkin", "a bag of potatoes", "a suitcase", "a sack of rice"] };
const dialOf = (rnd: Rnd, level: Level, onLab: boolean) => {
  const D0: [number, number, number, "g" | "kg" | "oz" | "lb"][] = sys<[number, number, number, "g" | "kg" | "oz" | "lb"][]>(DIAL, DIAL_US), [max, step, lab, unit] = pick(rnd, L3(level, D0.slice(0, 2), D0.slice(2, 6), D0.slice(2, 6)));
  const v = re(() => { const x = step * int(rnd, 3, max / step - 3); return (x % lab === 0) === onLab ? x : undefined; });
  return { kind: "dial" as const, max, step, lab, v, unit };
};
const dialW = (d: { step: number; lab: number; v: number; unit: string }) => `The numbers are ${d.lab} apart and each small mark is ${d.step} ${d.unit}. The needle is at ${d.v % d.lab ? `${(d.v % d.lab) / d.step} mark${(d.v % d.lab) / d.step > 1 ? "s" : ""} past ${d.v - (d.v % d.lab)}` : `the number ${d.v}`}: ${d.v} ${d.unit}.`;
/** "The scale shows the mass of a pumpkin. How many kilograms is it?" */
const scRead = (onLab: boolean): Gen => (rnd, level) => {
  const d = dialOf(rnd, level, onLab), w = dialW(d), base = d.v - (d.v % d.lab), off = (d.v % d.lab) / d.step, U = UNIT[d.unit];
  const c: Cand[] = [[d.v + d.step, `That is one mark too far. ${w}`], [d.v - d.step, `That is one mark too few. ${w}`]];
  if (off && d.step > 1) c.unshift([base + off, `Each small mark is ${d.step} ${d.unit}, not 1. ${w}`]);
  if (off) c.unshift([base + d.lab, `The needle has not reached ${base + d.lab}. ${w}`]);
  return nqU(level, `The scale shows the mass of ${pick(rnd, { ...ON, ...ON_US }[d.unit])}. How many ${U} is it?`, d.v, c, `${d.v}. ${w}`, d.step, { pic: d }, d.max);
};
/** "How many more grams would make the needle point at 1000?" */
const scMore: Gen = (rnd, level) => {
  const d = dialOf(rnd, level, rnd() < 0.5), w = `${dialW(d)} ${d.max} − ${d.v} = ${d.max - d.v} ${d.unit} more.`, U = UNIT[d.unit];
  return nqU(level, `The scale shows the mass of ${pick(rnd, { ...ON, ...ON_US }[d.unit])}. How many more ${U} would make the needle point at ${d.max}?`, d.max - d.v, [[d.v, `${d.v} ${d.unit} is the mass now. ${w}`], [d.max, `${d.max} is the end of the dial. ${w}`], [d.max - d.v + d.step, `Count the marks again. ${w}`]], `${d.max - d.v}. ${w}`, d.step, { pic: d }, 1000);
};
/** "The scale shows the mass of 4 equal melons. What is the mass of one melon in kilograms?" */
const scEach: Gen = (rnd, level) => {
  const [max, step, lab] = pick(rnd, [[20, 1, 5], [50, 2, 10]] as [number, number, number][]), [k, a] = re(() => { const k = int(rnd, 3, 6), a = int(rnd, 3, 9); return k !== a && k * a <= max - 3 * step && (k * a) % step === 0 && (k * a) % lab ? [k, a] : undefined; });
  const d = { kind: "dial" as const, max, step, lab, v: k * a, unit: sys("kg", "lb") as "kg" | "lb" }, t = pick(rnd, ["melons", "pumpkins", "bags of rice", "bags of sand"]), w = `${dialW(d)} ${k} equal ${t} have a mass of ${k * a} kg, so one has ${k * a} ÷ ${k} = ${a} kg.`;
  return nqU(level, `The scale shows the mass of ${k} equal ${t}. What is the mass of one, in kilograms?`, a, [[k * a, `${k * a} kg is all ${k} together. ${w}`], [k * a - k, `That takes ${k} away; share ${k * a} into ${k} equal parts. ${w}`], [a + 1, `${k} × ${a + 1} = ${k * (a + 1)}, not ${k * a}. ${w}`]], `${a}. ${w}`, 1, { pic: d }, 100);
};
/** "The bowl alone has a mass of 200 grams. The scale shows the bowl with cherries in it. What is the mass of the cherries?" */
const scLess: Gen = (rnd, level) => {
  const us = isUS(), G = us ? "ounces" : "grams", bowl = pick(rnd, us ? [4, 6, 8] : [100, 150, 200, 250]), d0 = { kind: "dial" as const, max: us ? 40 : 1000, step: us ? 2 : 50, lab: us ? 10 : 200, unit: (us ? "oz" : "g") as "g" | "oz" }, v = re(() => { const x = us ? 2 * int(rnd, 8, 19) : 50 * int(rnd, 8, 19); return x % (us ? 10 : 100) && x - bowl >= (us ? 6 : 150) ? x : undefined; });
  const d = { ...d0, v }, t = pick(rnd, ["cherries", "nuts", "berries", "rice"]), w = `${dialW(d)} Take away the bowl: ${v} − ${bowl} = ${v - bowl} ${d.unit}.`;
  return nqU(level, `The bowl alone has a mass of ${bowl} ${G}. The scale shows the bowl with ${t} in it. What is the mass of the ${t}, in ${G}?`, v - bowl, [[v, `${v} ${d.unit} is the bowl and the ${t} together. ${w}`], [v + bowl, `Take the bowl away; do not add it. ${w}`], [v - bowl - (us ? 2 : 100), `Subtract again: ${v} − ${bowl}. ${w}`]], `${v - bowl}. ${w}`, us ? 2 : 50, { pic: d }, 1500);
};

// ---- 14-8: measurement word problems ----
/** "A bag of rice has a mass of 456 grams and a bag of beans 238 grams. What is their total mass, in grams?" */
const wpAdd: Gen = (rnd, level) => {
  const [a, b] = re(() => { const a = int(rnd, 215, 589), b = int(rnd, 124, 398); return a + b <= 1000 && (a % 10) + (b % 10) >= 10 && a % 10 && b % 10 ? [a, b] : undefined; }), S = a + b, n = who(rnd);
  const w = `Put the masses together: ${a} + ${b} = ${S} ${sys("grams", "pounds")}.`;
  return nqU(level, sys(`${n}'s bag of rice has a mass of ${a} grams. A bag of beans has a mass of ${b} grams. What is the total mass of both bags, in grams?`, `${n}'s cart carries ${a} pounds of sand. Another cart carries ${b} pounds of gravel. What is the total mass of both loads, in pounds?`), S, [[a - b, `That is the difference; "total" means add. ${w}`], [S - 10, `The regrouped ten is missing. ${w}`], [S + 100, `Add the hundreds again. ${w}`]], `${S}. ${w}`, 10, {}, 1200);
};
/** "A jug holds 900 mL of juice. Kai pours out 375 mL. How many milliliters are left?" */
const wpSub: Gen = (rnd, level) => {
  const [a, b] = re(() => { const a = 50 * int(rnd, 10, 20), b = int(rnd, 126, a - 110); return b % 10 && b % 5 ? [a, b] : undefined; }), n = who(rnd), w = sys(`Take the poured juice away: ${a} − ${b} = ${a - b} mL.`, `Take the water used away: ${a} − ${b} = ${a - b} gallons.`);
  return nqU(level, sys(`A jug holds ${a} mL of juice. ${n} pours out ${b} mL. How many milliliters of juice are left in the jug?`, `A water tank holds ${a} gallons. ${n} uses ${b} gallons to water the garden. How many gallons are left in the tank?`), a - b, [[a + b, sys(`Pouring out takes juice away; subtract. ${w}`, `Using water takes it away; subtract. ${w}`)], [b, sys(`${b} mL is what was poured out. ${w}`, `${b} gallons is what was used. ${w}`)], [a - b + 10, `Regroup again. ${w}`]], `${a - b}. ${w}`, 10, {}, 2000);
};
/** "A bottle holds 3 liters of water. How many liters do 7 bottles hold?" */
const wpMul: Gen = (rnd, level) => {
  const [k, a] = re(() => { const k = int(rnd, 3, 9), a = int(rnd, 2, 9); return k !== a ? [k, a] : undefined; }), t = pick(rnd, [["bottle", "liters of water", "holds"], ["bucket", "liters of water", "holds"], ["sack", "kilograms of rice", "has"]]), w = `${k} equal groups of ${a}: ${k} × ${a} = ${k * a}.`;
  const unit = t[1].split(" ")[0];
  return nqU(level, `One ${t[0]} ${t[2]} ${a} ${t[1]}. How many ${unit} are in ${k} ${t[0]}s?`, k * a, [[k + a, `That adds; ${k} groups of ${a} multiply. ${w}`], [(k - 1) * a, `That is ${k - 1} ${t[0]}s. ${w}`], [(k + 1) * a, `That is ${k + 1} ${t[0]}s. ${w}`]], `${k * a}. ${w}`, 1, {}, 100);
};
/** "24 kilograms of rice are shared equally among 6 bags. How many kilograms are in each bag?" */
const wpDiv: Gen = (rnd, level) => {
  const [k, a] = re(() => { const k = int(rnd, 3, 9), a = int(rnd, 4, 9); return k !== a ? [k, a] : undefined; }), [what, into, u] = pick(rnd, [["kilograms of rice", "bags", "kilograms"], ["liters of soup", "pots", "liters"], ["liters of water", "buckets", "liters"]]), w = `Share ${k * a} into ${k} equal parts: ${k * a} ÷ ${k} = ${a}, because ${k} × ${a} = ${k * a}.`;
  return nqU(level, `${k * a} ${what} are shared equally among ${k} ${into}. How many ${u} are in each?`, a, [[k * a - k, `That takes ${k} away; share instead. ${w}`], [a + 1, `${k} × ${a + 1} = ${k * (a + 1)}, not ${k * a}. ${w}`], [a - 1, `${k} × ${a - 1} = ${k * (a - 1)}, not ${k * a}. ${w}`]], `${a}. ${w}`, 1, {}, 100);
};
/** "A pumpkin has a mass of 7 kilograms. A watermelon has 3 kilograms more. What is the mass of both together?" */
const wpTwo: Gen = (rnd, level) => {
  const a = int(rnd, 4, 9), b = int(rnd, 2, 6), w = `The watermelon has ${a} + ${b} = ${a + b} kg. Both together: ${a} + ${a + b} = ${2 * a + b} kg.`;
  return nqU(level, `A pumpkin has a mass of ${a} kilograms. A watermelon has ${b} kilograms more than the pumpkin. What is the mass of both together, in kilograms?`, 2 * a + b, [[a + b, `${a + b} kg is only the watermelon; add the pumpkin too. ${w}`], [2 * a - b, `The watermelon has ${b} kg more, not less. ${w}`], [a + b + b, `The pumpkin has ${a} kg. ${w}`]], `${2 * a + b}. ${w}`, 1, {}, 100);
};
/** "A fish tank holds 48 liters. Lea fills it with a 6-liter bucket. She has poured 4 buckets. How many more buckets does she need?" */
const wpFill: Gen = (rnd, level) => {
  const [k, a, p] = re(() => { const k = int(rnd, 6, 9), a = int(rnd, 3, 9), p = int(rnd, 2, k - 4); return k !== a ? [k, a, p] : undefined; }), n = who(rnd), w = `The tank needs ${k * a} ÷ ${a} = ${k} buckets in all. ${p} are poured, so ${k} − ${p} = ${k - p} more.`;
  return nqU(level, `A fish tank holds ${k * a} liters. ${n} fills it with a ${a}-liter bucket and has poured ${p} buckets. How many more buckets does ${n} need?`, k - p, [[k, `${k} buckets fill the whole tank; ${p} are already poured. ${w}`], [k * a - p * a, `${k * a - p * a} is the liters still missing, not the buckets. ${w}`], [k + p, `Take the poured buckets away. ${w}`]], `${k - p}. ${w}`, 1, {}, 100);
};

// ---- 14-9: start and end times, two steps ----
type Two = (n: string, x: string, a: number, b: number) => string;
const TWO_END: Two[] = [
  (n, x, a, b) => `${n} gets to the park at ${x}. ${n} plays soccer for ${a} minutes and then rests for ${b} minutes. What time is it when ${n} leaves?`,
  (n, x, a, b) => `${n} starts to clean the fish tank at ${x}. Emptying it takes ${a} minutes and filling it takes ${b} minutes. When is ${n} done?`,
];
const TWO_START: Two[] = [
  (n, x, a, b) => `${n} finished baking at ${x}. Mixing took ${a} minutes and baking took ${b} minutes. When did ${n} start?`,
  (_, x, a, b) => `The concert ended at ${x}. The music played for ${a} minutes, after a speech of ${b} minutes. When did the speech begin?`,
];
/** Two waits that add up within the hour (easy) or across it (medium). */
const two = (rnd: Rnd, level: Level) => re(() => {
  const s = level === "easy" ? at(rnd, 1, 11, 2, 20) : at(rnd, 1, 10, 21, 50), a = int(rnd, 11, 29), b = int(rnd, 11, 29), e = s + a + b;
  if (a === b || (a % 5 === 0 && b % 5 === 0)) return undefined;
  return (level === "easy" ? MM(s) + a + b < 60 : MM(s) + a + b > 60 && MM(s) + a + b < 120) && e % 60 ? [s, a, b] : undefined;
});
/** "Sam gets to the park at 4:07. Sam plays soccer for 18 minutes and then rests for 15 minutes. What time is it when Sam leaves?" */
const twEnd: Gen = (rnd, level) => {
  const [s, a, b] = two(rnd, level), e = s + a + b, w = `${a} + ${b} = ${a + b} minutes in all. ${endW(s, a + b)}`;
  return tq(level, pick(rnd, TWO_END)(who(rnd), tm(s), a, b), e, [[s + a, `That counts only the first ${a} minutes. ${w}`], [s + b, `That counts only the ${b} minutes. ${w}`], ...endC(s, a + b, w)], w);
};
/** "Lea finished baking at 5:48. Mixing took 12 minutes and baking took 17 minutes. When did Lea start?" */
const twStart: Gen = (rnd, level) => {
  const [s, a, b] = two(rnd, level), e = s + a + b, w = `Count back: ${a} + ${b} = ${a + b} minutes before ${tm(e)}. ${tm(s)} and ${a + b} minutes is ${tm(e)}, so the start was ${tm(s)}.`;
  return tq(level, pick(rnd, TWO_START)(who(rnd), tm(e), a, b), s, [[e + a + b, `That counts forward; the start is earlier than the end. ${w}`], [e - a, `That counts back only ${a} minutes. ${w}`], [e - b, `That counts back only ${b} minutes. ${w}`], [s + 60, `Count back across the hour again. ${w}`]], w);
};
/** "The play ended at 8:12 p.m. It lasted 1 hour 25 minutes, and the doors opened 30 minutes before it began. When did the doors open?" */
const twStartH: Gen = (rnd, level) => {
  const [s, a, b] = re(() => { const s = at(rnd, 17, 18, 3, 56), a = int(rnd, 15, 40), b = 60 + int(rnd, 7, 55); return b % 5 && (s + a + b) % 60 && (s + a) % 60 ? [s, a, b] : undefined; }), e = s + a + b;
  const w = `The play began ${dur(b)} before ${ap(e)}: at ${ap(s + a)}. The doors opened ${a} minutes before that: at ${ap(s)}.`;
  return tq(level, `The play ended at ${ap(e)}. It lasted ${dur(b)}, and the doors opened ${a} minutes before it began. When did the doors open?`, s, [[s + a, `That is when the play began; the doors opened ${a} minutes earlier. ${w}`], [e + a + b, `That counts forward; the doors opened earlier. ${w}`], [s + 60, `Count back the whole hour too. ${w}`], [s - 60, `Count back only one hour. ${w}`]], w, {}, ap);
};
/** "The bus leaves at 10:46 a.m. The ride takes 1 hour 38 minutes and the walk after it 17 minutes. When do they arrive?" */
const twEndH: Gen = (rnd, level) => {
  const [s, a, b] = re(() => { const s = at(rnd, 10, 11, 3, 56), a = 60 + int(rnd, 7, 55), b = int(rnd, 11, 29); return a % 5 && b % 5 && s + a > 12 * 60 && (s + a + b) % 60 ? [s, a, b] : undefined; }), e = s + a + b;
  const w = `${endW(s, a, ap)} Then ${b} minutes more: ${ap(e)}. After 12 noon the time is p.m.`;
  return tq(level, `The bus to the lantern fair leaves at ${ap(s)}. The ride takes ${dur(a)}, and the walk after it takes ${b} minutes. When do the riders reach the fair?`, e, [[s + a, `That is when the bus arrives; add the walk too. ${w}`], [e - 720, `After 12 noon the time is p.m., not a.m. ${w}`], [e - 60, `Add the hour of the ride too. ${w}`], [e + 60, `The ride is only 1 hour and some minutes. ${w}`]], w, {}, ap);
};

const T14 = {
  rd: Q6(rdClock, rdPast, rdClock, rdUntil, rdClock, rdWords),
  wd: Q6(wPastT, wNamePast, wToT, wNameTo, wNamePic, wNot),
  mc: Q6(mcEasy, mcEasyW, mcMed, mcMedW, mcHard, mcHardW),
  ad: Q6(adToDig, adToFace, adToDig, adToFace, adLong, adShort),
  el: Q6(elMin, elPic, elMin, elPic, elHours, elNoon),
  ew: Q6(elStory, elStory, elStory, elStory, elStory, elMore),
  et: Q6(etAdd, etPic, etAdd, etPic, etHours, etNoon),
  es: Q6(etStory, etStory, etStory, etStory, etStory, etLong),
  tp: Q6(ptNext, ptGap, ptNext, ptMiss, ptHour, ptNth),
  uv: Q6((r, l) => unitQ(r, l, true, true), (r, l) => unitQ(r, l, true, false), (r, l) => estQ(r, l, true), (r, l) => aboutOne(r, l, true, true), (r, l) => aboutOne(r, l, true, false), (r, l) => orderQ(r, l, true)),
  cv: Q6(cvTo(true), cvBack(true), cvCmp(true), cvMost(true), cvJoin(true), cvCmp(true)),
  bk: Q6(bkRead(true), bkRead(false), bkRead(false), bkFill, bkTwo(false), bkTwo(true)),
  um: Q6((r, l) => unitQ(r, l, false, true), (r, l) => unitQ(r, l, false, false), (r, l) => estQ(r, l, false), (r, l) => aboutOne(r, l, false, true), (r, l) => aboutOne(r, l, false, false), (r, l) => orderQ(r, l, false)),
  tl: Q6(toolQ, toolQ, toolUse, toolUnit, toolBoth, toolBoth),
  sc: Q6(scRead(true), scRead(false), scRead(false), scMore, scEach, scLess),
  cm: Q6(cvTo(false), cvBack(false), cvCmp(false), cvMost(false), cvJoin(false), cvCmp(false)),
  wp: Q6(wpAdd, wpSub, wpMul, wpDiv, wpTwo, wpFill),
  tw: Q6(twEnd, twStart, twEnd, twStart, twStartH, twEndH),
};

const I = (heading: string, text: string, e: string): IntroPart[] => [{ heading, text }, ex(e)];
const T14I = {
  rd: I("Read a clock to the minute", "The short hand shows the hour: read the number it has passed. The long hand shows the minutes. Each number on the clock is 5 minutes more: count by fives to the last number the long hand has passed, then count the small marks after it by ones. When the long hand is past the 6, the short hand is close to the next number but has not reached it. Minutes until the next hour: take the minutes away from 60.", "The short hand is between the 12 and the 1, and the long hand is 4 small marks past the 11. The hour is 12. Count by fives to 55, then 4 more: 59 minutes. The time is twelve fifty-nine, 1 minute before one o'clock."),
  wd: I("Times in words", "Minutes past an hour: the time after that hour, so 9 minutes past three is 3:09. Minutes to an hour: the time before that hour, so the hour is the one before it, and the minutes are 60 take away the minutes to. A time can also be read just as it is written, hour first, then minutes. One time has several names; check each name by turning it back into h:mm.", "12:44 can be said three ways: twelve forty-four, forty-four minutes past twelve, or sixteen minutes to one, because 60 take away 44 is 16."),
  mc: I("Match clocks and times", "On a clock face, the short hand shows the hour and moves slowly between two numbers. The long hand shows the minutes: each number is 5 minutes, each small mark 1 minute. To find the clock for a time, check both hands: the long hand at the right mark, the short hand just past the hour, and close to the next number when the minutes are many. A short hand right on a number only happens at o'clock.", "At 12:57 the long hand is 2 small marks past the 11, and the short hand is just before the 1, because it is almost one o'clock."),
  ad: I("Analog and digital clocks", "A digital clock writes the time with numbers: the hour, a colon, the minutes. A clock face shows the same time with hands. To go from the face to the numbers, read the hour from the short hand and count the minutes from the long hand. To go from the numbers to the face, find the number the long hand has passed (the minutes counted by fives) and the small marks after it; the short hand is between the hour and the next number.", "12:23 on a digital clock: the long hand is 3 small marks past the 4, and the short hand is between the 12 and the 1, close to the 12."),
  el: I("Elapsed time", "Elapsed time is how much time passes from the start to the end. Inside one hour, take the start minutes from the end minutes. Across an hour, count up to the next o'clock first, then add the minutes after it. An hour has 60 minutes, not 100, so do not subtract times like big numbers. For a long time, count the whole hours first, then the minutes. After 12 noon the hours start again at 1, and the time is p.m.", "From 12:38 to 1:21: 22 minutes to one o'clock, then 21 more, so 43 minutes. From 11:50 a.m. to 2:05 p.m.: 2 hours to 1:50 p.m., then 15 minutes, so 2 hours 15 minutes."),
  ew: I("Elapsed time stories", "In a story, find the start time and the end time, then find the time between them. Inside one hour, take the start minutes from the end minutes. Across the hour, count up to the next o'clock, then add the minutes after it. For hours and minutes, count the hours first, then the minutes. To compare two times, find each one, then subtract.", "A nap starts at 12:41 and ends at 1:06: 19 minutes to one o'clock and 6 more, so 25 minutes. A walk from 12:03 to 12:31 is 28 minutes, 3 more than the nap."),
  et: I("Find the end time", "The end time is the start time and the time that passes. Add the minutes to the start minutes. If they make 60 or more, the hour goes up by one and the minutes start again: take 60 away. For hours and minutes, add the hours first, then the minutes. Adding never gives an earlier time. After 12 noon the time is p.m.", "12:46 and 28 minutes: 14 minutes make one o'clock, and 14 more make 1:14. 11:32 a.m. and 1 hour 40 minutes: 12:32 p.m., then 28 minutes to 1:00 p.m. and 12 more, so 1:12 p.m."),
  es: I("End time stories", "Find the start time and how long it takes, then add. Count up to the next o'clock if the minutes pass 60, then add what is left. For hours and minutes, add the hours first. A time in minutes longer than 60 is one hour and some minutes: 60 minutes make 1 hour. After 12 noon the time is p.m.", "A game starts at 12:52 and takes 21 minutes: 8 minutes make one o'clock, 13 more make 1:13. A trip of 100 minutes is 1 hour 40 minutes."),
  tp: I("Time patterns", "In a time pattern, the same time passes from one time to the next. Find the gap: take the minutes of one time from the minutes of the next. Add the gap to the last time to find the next one, and remember that the hour goes up after 60 minutes. For a missing time, add the gap to the time before it. From the 1st time to the 4th there are only 3 gaps.", "12:01, 12:14, 12:27: the gap is 13 minutes. The 5th time is 4 gaps of 13 after 12:01: 52 minutes later, 12:53."),
  uv: I("Liters and milliliters", "Liquid volume is how much a container holds. A liter (L) is about a water bottle; a milliliter (mL) is tiny, about what an eyedropper holds. 1 liter is 1,000 milliliters. Use liters for big containers and milliliters for small ones. Kilograms and grams measure mass, and meters measure length, not liquid volume. A good estimate compares with a thing you know.", "A large pot holds about 6 liters: six water bottles. A small cup of tea holds about 150 milliliters. A swimming pool holds thousands of liters."),
  cv: I("Liters and milliliters, kilograms and grams", "1 liter is 1,000 milliliters, and 1 kilogram is 1,000 grams. To change liters to milliliters, multiply by 1,000: write three zeros. To change milliliters to liters, see how many thousands there are. To compare two amounts, write both in the same unit first. An amount like 1 L and 400 mL is 1,000 and 400 more mL.", "10 L is 10,000 mL. 11,000 g is 11 kg. 12 kg is more than 11,500 g, because 12 kg is 12,000 g."),
  bk: I("Read a beaker", "A beaker has marks on its side. First find what each small mark is: look at two numbers next to each other and count the marks between them. Then find the top of the water: read the number just below it and add the marks above that number. To find how much more fills the beaker, take the water from the top mark. For two beakers, read each one, then add or subtract.", "Numbers 300 apart with 3 marks between them: each mark is 100 mL. Water 2 marks past 600 is 800 mL. A beaker to 1,500 mL needs 700 mL more."),
  um: I("Grams and kilograms", "Mass is how heavy something is. A gram (g) is very light: about a paper clip. A kilogram (kg) is about a pineapple. 1 kilogram is 1,000 grams. Use grams for light things and kilograms for heavy ones. Liters measure liquid volume, and meters length, not mass. A good estimate compares with a thing you know.", "A pencil case has a mass of about 300 grams. A sack of flour has a mass of about 25 kilograms. A car has a mass of more than 1,000 kilograms."),
  tl: I("Measuring tools", "Each tool measures one thing. A scale measures mass, in grams or kilograms. A measuring cup measures liquid volume, in milliliters or liters. A ruler measures length, in centimeters or meters. A clock measures time, and a thermometer how hot or cold something is. Choose the tool for what you want to find out, then a unit that fits.", "To find how much a melon weighs, use a scale and kilograms. To find how long a table is, use a measuring tape and meters. To find how much tea is in a teapot, use a measuring cup and milliliters."),
  sc: I("Read a scale", "A scale with a dial has numbers around it. First find what each small mark is: look at two numbers next to each other and count the marks between them. Then read the number just before the needle and add the marks after it. For equal things together, divide the mass by how many there are. To find what is in a bowl, take the bowl's mass away.", "Numbers 400 apart with 4 marks between: each mark is 100 g. A needle 3 marks past 400 shows 700 g. A bowl of 300 g with soup at 1,400 g holds 1,100 g of soup."),
  cm: I("Kilograms and grams, liters and milliliters", "1 kilogram is 1,000 grams, and 1 liter is 1,000 milliliters. To change kilograms to grams, multiply by 1,000. To change grams to kilograms, see how many thousands there are. To compare, write both amounts in the same unit first. An amount like 3 kg and 200 g is 3,000 and 200 more grams.", "11 kg is 11,000 g. 10,000 mL is 10 L. 12,500 g is more than 12 kg, because 12 kg is 12,000 g."),
  wp: I("Mass and volume problems", "Read what the story asks. Put amounts together: add. Take some away or compare: subtract. Equal containers: multiply the amount in one by how many there are. Share equally: divide. Some stories need two steps: find the missing amount first, then use it. Keep the same unit all the way through.", "A crate holds 12 kg of apples; 11 crates hold 132 kg. 1,000 mL of milk less 450 mL leaves 550 mL. A bag of 16 kg shared into 2 equal parts gives 8 kg each."),
  tw: I("Start and end times in two steps", "A two-step time story has two waits. For the end time, add both waits to the start time. For the start time, count back both waits from the end time: the start is always earlier. Add the two waits first, then count up or back across the hour. For hours and minutes, count the hours first, then the minutes. After 12 noon the time is p.m.", "A trip starts at 12:40. The drive takes 35 minutes and lunch 30 minutes: 65 minutes, which is 1 hour 5 minutes, so 1:45. A race ends at 1:10 after 20 and 25 minutes: 45 minutes before 1:10 is 12:25."),
};

/** Each chapter's set 1 starts at another place of the seed, so neighboring chapters do not show the same times. */
const sk = (n: number, q: GkChapter["quiz"]): GkChapter["quiz"] => (rnd) => { for (let i = 0; i < n; i++) rnd(); return q(rnd); };
let K = 0;
// US introductions (owner, 11 Dec 2026): cups, quarts and gallons, ounces and pounds.
const T14U = {
  uv: I("Cups and gallons", "Liquid volume is how much a container holds. A cup is about what a mug holds; a gallon is a big milk jug. 1 gallon is 16 cups, and 1 quart is 4 cups. Use gallons for big containers and cups for small ones. Pounds and ounces measure mass, and feet measure length, not liquid volume. A good estimate compares with a thing you know.", "A large pot holds about 12 cups. A kitchen sink holds about 15 gallons. A swimming pool holds thousands of gallons."),
  cv: I("Quarts and cups, pounds and ounces", "1 quart is 4 cups, and 1 pound is 16 ounces. To change quarts to cups, multiply by 4. To change cups to quarts, see how many fours there are. To compare two amounts, write both in the same unit first. An amount like 1 quart and 2 cups is 4 and 2 more cups.", "10 quarts is 40 cups. 48 cups is 12 quarts. 11 quarts is more than 42 cups, because 11 quarts is 44 cups."),
  bk: I("Read a tank", "A water tank has marks on its side. First find what each small mark is: look at two numbers next to each other and count the marks between them. Then find the top of the water: read the number just below it and add the marks above that number. To find how much more fills the tank, take the water from the top mark. For two tanks, read each one, then add or subtract.", "Numbers 300 apart with 3 marks between them: each mark is 100 gallons. Water 2 marks past 600 is 800 gallons. A tank to 1,500 gallons needs 700 gallons more."),
  um: I("Ounces and pounds", "Mass is how heavy something is. An ounce (oz) is very light: about a slice of bread. A pound (lb) is about a loaf of bread. 1 pound is 16 ounces. Use ounces for light things and pounds for heavy ones. Gallons measure liquid volume, and feet length, not mass. A good estimate compares with a thing you know.", "A pencil case has a mass of about 12 ounces. A sack of flour has a mass of about 25 pounds. A car has a mass of more than 3,000 pounds."),
  tl: I("Measuring tools", "Each tool measures one thing. A scale measures mass, in ounces or pounds. A measuring cup measures liquid volume, in cups, quarts or gallons. A ruler measures length, in inches or feet. A clock measures time, and a thermometer how hot or cold something is. Choose the tool for what you want to find out, then a unit that fits.", "To find how much a melon weighs, use a scale and pounds. To find how long a table is, use a measuring tape and feet. To find how much tea is in a teapot, use a measuring cup and cups."),
  sc: I("Read a scale", "A scale with a dial has numbers around it. First find what each small mark is: look at two numbers next to each other and count the marks between them. Then read the number just before the needle and add the marks after it. For equal things together, divide the mass by how many there are. To find what is in a bowl, take the bowl's mass away.", "Numbers 400 apart with 4 marks between: each mark is 100 lb. A needle 3 marks past 400 shows 700 lb. A bowl of 300 oz with soup at 1,400 oz holds 1,100 oz of soup."),
  cm: I("Pounds and ounces, quarts and cups", "1 pound is 16 ounces, and 1 quart is 4 cups. To change pounds to ounces, multiply by 16. To change ounces to pounds, see how many sixteens there are. To compare, write both amounts in the same unit first. An amount like 3 pounds and 2 ounces is 48 and 2 more ounces.", "11 pounds is 176 ounces. 40 cups is 10 quarts. 180 ounces is more than 11 pounds, because 11 pounds is 176 ounces."),
  wp: I("Mass and volume problems", "Read what the story asks. Put amounts together: add. Take some away or compare: subtract. Equal containers: multiply the amount in one by how many there are. Share equally: divide. Some stories need two steps: find the missing amount first, then use it. Keep the same unit all the way through.", "A crate holds 12 lb of apples; 11 crates hold 132 lb. 1,000 gallons of water less 450 gallons leaves 550 gallons. A bag of 16 lb shared into 2 equal parts gives 8 lb each."),
};
const C14 = (id: string, intro: IntroPart[], quiz: GkChapter["quiz"]) => C(id, intro, sk(K++, quiz));
export const CHAPTERS: GkChapter[] = [
  C14("14.1.1", T14I.rd, T14.rd), C14("14.1.2", T14I.wd, T14.wd), C14("14.1.3", T14I.mc, T14.mc), C14("14.1.4", T14I.ad, T14.ad),
  C14("14.2.1", T14I.el, T14.el), C14("14.2.2", T14I.ew, T14.ew), C14("14.2.3", T14I.et, T14.et),
  C14("14.3.1", T14I.es, T14.es), C14("14.3.2", T14I.tp, T14.tp),
  both(C14("14.4.1", T14I.uv, T14.uv), "metric", T14U.uv),
  both(C14("14.5.1", T14I.cv, T14.cv), "metric", T14U.cv), both(C14("14.5.2", T14I.bk, T14.bk), "metric", T14U.bk),
  both(C14("14.6.1", T14I.um, T14.um), "metric", T14U.um), both(C14("14.6.2", T14I.tl, T14.tl), "metric", T14U.tl),
  both(C14("14.7.1", T14I.sc, T14.sc), "metric", T14U.sc), both(C14("14.7.2", T14I.cm, T14.cm), "metric", T14U.cm),
  both(C14("14.8.1", T14I.wp, T14.wp), "metric", T14U.wp),
  C14("14.9.1", T14I.tw, T14.tw),
];
