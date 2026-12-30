// Math mode M9, Kindergarten Topic 7 (split from src/math/gk.ts, audit T2: one file per Topic).
// ==== Topic 7: Understand Subtraction ====
import type { CountPic, LanternColor, Thing } from "../../render/art-count";
import type { IntroPart, Level, Question } from "../course";
import { cap, CUBES, ex, four, type GkChapter, int, isAre, make, many, NOUN, of, pick, type Rnd, shuffled, W } from "./shared";
import { partOf } from "./t03";
import { type Opt, pickOne } from "./t05";
import { lp, NAMES, NO_VOICE, six, type Story, STORY_PICS, STORY_THINGS, takeApart, THINGS4 } from "./t06";

export const MINUS = "−";
export const awayPic = (t: Thing, n: number, k: number): CountPic => ({ kind: "away", t, n, k });
export const trainOff = (rnd: Rnd, n: number, k: number): CountPic => ({ kind: "trainAway", n, k, color: pick(rnd, CUBES) });
/** Count back from n, k steps: "six, five, four". */
export const countBack = (n: number, k: number) => Array.from({ length: k }, (_, i) => W(n - i - 1)).join(", ");
/** n take away k: the answer and a correction for each wrong one. `wholeIs` / `awayIs` name n and k in the question's words. */
export function subQ(rnd: Rnd, level: Level, question: string, n: number, k: number, wholeIs: string, awayIs: string, extra: Partial<Question> = {}, hi = 10): Question {
  const r = n - k, opts = four(rnd, r, 0, hi), back = `count back from ${n}, ${countBack(n, k)}`;
  return make(level, question, String(r), opts.filter((o) => o !== r).map((o) => [String(o),
    o === n ? `${n} is ${wholeIs}. Take away ${k}: ${back}.` : o === k ? `${k} is ${awayIs}. Find how many are left: ${back}.`
      : o === n + k ? `You added. Taking away leaves fewer: ${back}.` : o === r + 1 ? `${o} is one too many: ${n} was said as the first count. Start with the number before it: ${back}.`
      : o === r - 1 ? `${o} is one too few: one number too many was said. Say one number for each of the ${k}: ${back}.`
      : `${n} take away ${k} leaves ${r}, not ${o}: that is ${Math.abs(o - r)} too ${o > r ? "many" : "few"}. Say one number for each of the ${k}: ${back}.`]),
  `${r}. ${n} take away ${k} leaves ${r}: ${back}.`, extra);
}
/** "7 − 3 = ___" */
export const diffBlank = (rnd: Rnd, level: Level, n: number, k: number, pic?: CountPic, hi = 10) =>
  subQ(rnd, level, `${n} ${MINUS} ${k} = ___`, n, k, "the number you start with", "the number you take away", pic ? { pic } : {}, hi);
/** "7 − ___ = 4" */
export function partBlank(rnd: Rnd, level: Level, n: number, k: number, pic?: CountPic): Question {
  const r = n - k, opts = four(rnd, k, 0, Math.max(n, 3));
  return make(level, `${n} ${MINUS} ___ = ${r}`, String(k), opts.filter((o) => o !== k).map((o) => [String(o),
    o > n ? `There are only ${n}: you cannot take away ${o}.` : o === n ? `Taking away all ${n} leaves 0, not ${r}.` : `${n} ${MINUS} ${o} = ${n - o}, not ${r}.`]),
  `${k}. ${n} ${MINUS} ${k} = ${r}: count back from ${n} to ${r}, ${countBack(n, k)}: that is ${k} ${k === 1 ? "number" : "numbers"}.`, { shuffle: true, ...(pic ? { pic } : {}) });
}
/** "___ − 3 = 4" */
export function wholeBlank(rnd: Rnd, level: Level, n: number, k: number, hi = 10, pic?: CountPic): Question {
  const r = n - k, opts = four(rnd, n, 0, hi);
  return make(level, `___ ${MINUS} ${k} = ${r}`, String(n), opts.filter((o) => o !== n).map((o) => [String(o),
    o < k ? `You cannot take away ${k} from ${o}.` : `${o} ${MINUS} ${k} = ${o - k}, not ${r}.`]),
  `${n}. ${n} ${MINUS} ${k} = ${r}, because ${r} and ${k} make ${n}.`, { shuffle: true, ...(pic ? { pic } : {}) });
}
/** "Which subtraction sentence matches …?": one true sentence with the picture's (or story's) n and k. */
export function sentencePickSub(rnd: Rnd, level: Level, question: string, n: number, k: number, extra: Partial<Question> = {}, shows = "the picture shows", hi = 10): Question {
  const r = n - k, right = `${n} ${MINUS} ${k} = ${r}`, seen = new Set([right]), wrong: [string, string][] = [];
  const tries: [number, number, number][] = shuffled(rnd, [[n, k, r + 1], [n, k, r - 1], [n + 1, k, r + 1], [n, k + 1, r - 1], [n - 1, k, r - 1], [n, k - 1, r + 1], [n + 1, k, r], [n, k + 1, r], [n, r, k], [n - 1, k - 1, r]]);
  for (const [x, y, z] of tries) {
    const t = `${x} ${MINUS} ${y} = ${z}`;
    if (wrong.length === 3 || y < 1 || z < 0 || y > x || x > hi || seen.has(t)) continue;
    seen.add(t);
    wrong.push([t, x - y !== z ? `${x} take away ${y} leaves ${x - y}, not ${z}.` : `${t} is true, but ${shows} ${n} take away ${k}.`]);
  }
  return make(level, question, right, wrong, `${right}. ${cap(shows)} ${n} take away ${k}, and that leaves ${r}.`, extra);
}
/** "Which subtraction makes 4?" */
export function waySub(rnd: Rnd, level: Level, r: number, hi = 10): Question {
  const n = int(rnd, r + 1, hi), right = `${n} ${MINUS} ${n - r}`, bad = new Set<string>();
  while (bad.size < 3) { const x = int(rnd, 2, hi), y = int(rnd, 1, x - 1); if (x - y !== r && (hi === 10 || Math.abs(x - y - r) <= 3)) bad.add(`${x} ${MINUS} ${y}`); }
  return make(level, `Which subtraction makes ${r}?`, right, [...bad].map((p) => { const [x, y] = p.split(` ${MINUS} `).map(Number); return [p, `${p} leaves ${x - y}, not ${r}.`]; }),
    `${right}. ${n} take away ${n - r} leaves ${r}.`);
}
/** "Seven minus three equals four." → "7 − 3 = 4" */
export function wordsToSub(rnd: Rnd, level: Level, n: number, k: number, form: 0 | 1): Question {
  const r = n - k, words = form ? `${cap(W(n))} take away ${W(k)} is ${W(r)}.` : `${cap(W(n))} minus ${W(k)} equals ${W(r)}.`;
  const right = `${n} ${MINUS} ${k} = ${r}`, S = (x: number, y: number, z: number) => `${x} ${MINUS} ${y} = ${z}`;
  const cand: [string, string][] = shuffled(rnd, [
    [S(n, k, r + 1), `The words end with ${W(r)}: ${r}.`], [S(n, k, r - 1), `The words end with ${W(r)}: ${r}.`],
    [S(n, k + 1, r - 1), `The words take away ${W(k)}, not ${W(k + 1)}.`], [S(n, k - 1, r + 1), `The words take away ${W(k)}, not ${W(k - 1)}.`],
    [S(n + 1, k, r + 1), `The words start with ${W(n)}, not ${W(n + 1)}.`], [S(n - 1, k, r - 1), `The words start with ${W(n)}, not ${W(n - 1)}.`],
    [`${r} + ${k} = ${n}`, "That is an addition sentence. The words take away: use the minus sign."],
  ] as [string, string][]).filter(([t]) => t !== right && !(t.match(/\d+/g) ?? []).some((x) => Number(x) > 10) && !/(^|\s)-|−\s0\s/.test(t) && !/= -/.test(t));
  const valid = cand.filter(([t]) => { const [x, y, z] = (t.match(/\d+/g) ?? []).map(Number); return t.includes("+") || (y >= 1 && y <= x && z >= 0); });
  return make(level, `Which subtraction sentence says this? ${words}`, right, valid.filter(([t], i) => valid.findIndex(([u]) => u === t) === i).slice(0, 3), `${right}. ${words.replace(/\.$/, "")}: ${right}.`);
}
/** "There are 8 lanterns. 3 are red. How many are yellow?" (two colors on two strings; always red and yellow: one voice clip per pair of numbers). */
function apartLanterns(rnd: Rnd, level: Level, n: number, k: number): Question {
  const r = n - k, all = shuffled(rnd, [...many(k, "red"), ...many(r, "yellow")] as LanternColor[]), rows = n > 5 ? [all.slice(0, Math.ceil(n / 2)), all.slice(Math.ceil(n / 2))] : [all];
  const opts = four(rnd, r, 0, 10);
  return make(level, `There are ${n} lanterns. ${k} ${isAre(k)} red. How many are yellow?`, String(r), opts.filter((o) => o !== r).map((o) => [String(o),
    o === n ? `${n} is all the lanterns. Count only the yellow ones.` : o === k ? `${k} ${isAre(k)} the red ${k === 1 ? "one" : "ones"}. Count the yellow ones.` : `${k} and ${o} make ${k + o}, not ${n}.`]),
  `${r}. ${k} red and ${r} yellow make ${n}: ${n} ${MINUS} ${k} = ${r}.`, { pic: { kind: "strings", rows } });
}
/** Take-from and take-apart stories (no voice; a story with a picture tells of the things it shows). */
export function takeFromStory(rnd: Rnd, n: number, k: number, t?: Thing): Story {
  const [N, M] = shuffled(rnd, NAMES), [one, th] = t ? NOUN[t] : pick(rnd, STORY_THINGS), it = (x: number) => (x === 1 ? one : th);
  const forms: Story[] = [
    { q: `${N} has ${n} ${it(n)}. ${N} gives ${k} to ${M}. How many ${th} does ${N} have now?`, first: `how many ${N} had`, second: `how many ${N} gave away` },
    { q: `There are ${n} ${th} on the table. ${N} takes ${k}. How many ${th} are on the table now?`, first: "how many were on the table", second: `how many ${N} took` },
  ];
  if (!t || t === "lantern") forms.push({ q: `There are ${n} lanterns on a string. ${k} ${k === 1 ? "blows" : "blow"} away in the wind. How many lanterns are on the string now?`, first: "how many there were", second: "how many blew away" });
  return pick(rnd, t && t !== "lantern" ? forms.slice(0, 2) : t === "lantern" ? forms.slice(1) : forms);
}
export function takeApartStory(rnd: Rnd, n: number, k: number): Story {
  const N = pick(rnd, NAMES), [, th] = pick(rnd, STORY_THINGS);
  return pick(rnd, [
    { q: `There are ${n} lanterns. ${k} ${isAre(k)} red and the rest are yellow. How many are yellow?`, first: "all the lanterns", second: "the red ones" },
    { q: `${N} has ${n} ${th}. ${k} ${isAre(k)} big and the rest are small. How many are small?`, first: `all ${N}'s ${th}`, second: "the big ones" },
  ]);
}
export const storySub = (rnd: Rnd, level: Level, st: Story, n: number, k: number, extra: Partial<Question> = {}, hi = 10) => subQ(rnd, level, st.q, n, k, st.first, st.second, { ...extra, ...NO_VOICE }, hi);
export const storySentenceSub = (rnd: Rnd, level: Level, st: Story, n: number, k: number, extra: Partial<Question> = {}, hi = 10) =>
  sentencePickSub(rnd, level, `${st.q.replace(/ How many .*$/, "")} Which subtraction sentence matches the story?`, n, k, { ...extra, ...NO_VOICE }, "the story has", hi);
export function trainStorySub(rnd: Rnd, level: Level, n: number, k: number, withPic: boolean): Question {
  const N = pick(rnd, NAMES);
  return subQ(rnd, level, `${N} has a train of ${n} cubes. ${N} takes off ${k}. How many cubes are in the train now?`, n, k, "the cubes the train had", "the cubes taken off", withPic ? { pic: trainOff(rnd, n, k), ...NO_VOICE } : NO_VOICE);
}
/** "Which picture shows 7 − 3?" (things with some crossed out). */
export function modelPickSub(rnd: Rnd, level: Level, n: number, k: number, t: Thing): Question {
  const lab = (x: number, y: number) => `${of(x, NOUN[t])} with ${y} crossed out`;
  const opts: Opt[] = [{ label: lab(n, k), pic: awayPic(t, n, k), ok: true, why: `It shows ${n} with ${k} crossed out: ${n} ${MINUS} ${k}.` }];
  for (const [x, y] of shuffled(rnd, [[n + 1, k], [n, k + 1], [n - 1, k], [n, k - 1], [n, n - k], [n + 1, k + 1], [n - 1, k - 1], [n + 2, k]] as [number, number][])) {
    if (opts.length === 4) break;
    if (y < 1 || y >= x || x > 10 || opts.some((o) => o.label === lab(x, y))) continue;
    opts.push({ label: lab(x, y), pic: awayPic(t, x, y), ok: false, why: `It shows ${x} with ${y} crossed out: ${x} ${MINUS} ${y}, not ${n} ${MINUS} ${k}.` });
  }
  return pickOne(rnd, level, `Which picture shows ${n} ${MINUS} ${k}?`, opts);
}

/** Two numbers to take away: n (5 to 10 by level, or 2 to 5) and k (1 to n − 1). */
export const sk = (rnd: Rnd, i: number, max: 5 | 10 = 10): [number, number] => { const [r, k] = lp(rnd, i, max); return [r + k, k]; };
const T7 = {
  lanternsAway: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk(rnd, i, 5);
    return i < 3 ? subQ(rnd, level, "How many lanterns are left?", n, k, "all the lanterns", "the lanterns crossed out", { pic: awayPic("lantern", n, k) })
      : i === 3 ? diffBlank(rnd, level, n, k, awayPic("lantern", n, k)) : i === 4 ? sentencePickSub(rnd, level, "Which subtraction sentence matches the picture?", n, k, { pic: awayPic("lantern", n, k) }) : diffBlank(rnd, level, n, k); }),
  lanternsApart: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk(rnd, i); return i < 3 ? apartLanterns(rnd, level, n, k) : i === 3 ? partOf(rnd, level, n, k) : i === 4 ? partBlank(rnd, level, n, k) : apartLanterns(rnd, level, n, k); }),
  cubesAway: (max: 5 | 10) => (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk(rnd, i, max);
    return i < 2 ? subQ(rnd, level, "How many cubes are left in the train?", n, k, "all the cubes", "the cubes taken off", { pic: trainOff(rnd, n, k) })
      : i < 4 ? diffBlank(rnd, level, n, k, trainOff(rnd, n, k)) : i === 4 ? sentencePickSub(rnd, level, "Which subtraction sentence matches the cubes?", n, k, { pic: trainOff(rnd, n, k) }, "the cubes show") : diffBlank(rnd, level, n, k); }),
  apartWays: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk(rnd, i);
    return i < 2 ? takeApart(rnd, level, n - k, k) : i === 2 || i === 5 ? partBlank(rnd, level, n, k) : i === 3 ? partOf(rnd, level, n, k) : waySub(rnd, level, n - k); }),
  pictures: (rnd: Rnd): Question[] => { const ts = shuffled(rnd, THINGS4); return six((i, level) => { const [n, k] = sk(rnd, i), t = ts[i % 4];
    return i < 2 ? subQ(rnd, level, `How many ${NOUN[t][1]} are left?`, n, k, `all the ${NOUN[t][1]}`, `the ${NOUN[t][1]} crossed out`, { pic: awayPic(t, n, k) }) : diffBlank(rnd, level, n, k, i < 5 ? awayPic(t, n, k) : undefined); }); },
  cubes: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk(rnd, i); return i === 2 ? subQ(rnd, level, "How many cubes are left in the train?", n, k, "all the cubes", "the cubes taken off", { pic: trainOff(rnd, n, k) }) : diffBlank(rnd, level, n, k, i < 5 ? trainOff(rnd, n, k) : undefined); }),
  sentencePictures: (rnd: Rnd): Question[] => { const ts = shuffled(rnd, THINGS4); return six((i, level) => { const [n, k] = sk(rnd, i); return i % 3 === 1 ? diffBlank(rnd, level, n, k, awayPic(ts[i % 4], n, k)) : sentencePickSub(rnd, level, "Which subtraction sentence matches the picture?", n, k, { pic: awayPic(ts[i % 4], n, k) }); }); },
  modelShows: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk(rnd, i);
    return sentencePickSub(rnd, level, "What does the model show? Choose the subtraction sentence.", n, k, { pic: i % 2 ? trainOff(rnd, n, k) : awayPic(pick(rnd, THINGS4), n, k) }, "the model shows"); }),
  words: (rnd: Rnd): Question[] => six((i, level) => wordsToSub(rnd, level, ...sk(rnd, i), (i % 2) as 0 | 1)),
  storyPictures: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk(rnd, i), t = pick(rnd, STORY_PICS); return i % 3 === 1 ? storySentenceSub(rnd, level, takeFromStory(rnd, n, k, t), n, k, { pic: awayPic(t, n, k) }) : storySub(rnd, level, takeFromStory(rnd, n, k, t), n, k, { pic: awayPic(t, n, k) }); }),
  trainProblems: (rnd: Rnd): Question[] => six((i, level) => trainStorySub(rnd, level, ...sk(rnd, i), i < 4)),
  takeFrom: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk(rnd, i); return i % 3 === 1 ? storySentenceSub(rnd, level, takeFromStory(rnd, n, k), n, k) : storySub(rnd, level, takeFromStory(rnd, n, k), n, k); }),
  storySentencePictures: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk(rnd, i), t = pick(rnd, STORY_PICS); return i % 3 === 1 ? storySub(rnd, level, takeFromStory(rnd, n, k, t), n, k, { pic: awayPic(t, n, k) }) : storySentenceSub(rnd, level, takeFromStory(rnd, n, k, t), n, k, { pic: awayPic(t, n, k) }); }),
  takeApart: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk(rnd, i); return i % 3 === 1 ? storySentenceSub(rnd, level, takeApartStory(rnd, n, k), n, k) : storySub(rnd, level, takeApartStory(rnd, n, k), n, k); }),
  complete: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk(rnd, i); return i % 3 === 0 ? diffBlank(rnd, level, n, k) : i % 3 === 1 ? partBlank(rnd, level, n, k) : wholeBlank(rnd, level, n, k); }),
  ways: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk(rnd, i); return i % 2 ? partBlank(rnd, level, n, k) : waySub(rnd, level, n - k); }),
  make: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk(rnd, i); return i % 3 === 0 ? wholeBlank(rnd, level, n, k) : i % 3 === 1 ? waySub(rnd, level, n - k) : partBlank(rnd, level, n, k); }),
  subtract: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk(rnd, i); return i % 3 === 2 ? partBlank(rnd, level, n, k) : diffBlank(rnd, level, n, k); }),
  modelWrite: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk(rnd, i), st = i < 3 ? takeFromStory(rnd, n, k) : takeApartStory(rnd, n, k); return i % 2 ? storySub(rnd, level, st, n, k) : storySentenceSub(rnd, level, st, n, k); }),
  fromApart: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk(rnd, i); return storySub(rnd, level, i % 2 ? takeApartStory(rnd, n, k) : takeFromStory(rnd, n, k), n, k); }),
  whichModel: (rnd: Rnd): Question[] => six((i, level) => { const [n, k] = sk(rnd, i), t = pick(rnd, THINGS4); return i % 3 === 1 ? diffBlank(rnd, level, n, k, awayPic(t, n, k)) : modelPickSub(rnd, level, n, k, t); }),
};
export const SUB: IntroPart = { heading: "Taking away", text: "To subtract, start with all the things and take some away. Count back from the number you start with, once for each thing taken away: the last number you say is how many are left." };
export const SUBSENT: IntroPart = { heading: "Subtraction sentences", text: "A subtraction sentence shows taking away with numbers: the − means take away, and the = means leaves. A sentence that adds uses + instead." };
export const CROSS: IntroPart = { heading: "In the pictures", text: "A thing crossed out with an X has been taken away. Cubes set apart after the arrow have been taken off the train." };
export const APART: IntroPart = { heading: "Taking apart", text: "When a group has two kinds, take away the kind you know: what is left is the other kind." };
export const STORY7: IntroPart = { heading: "Stories of taking away", text: "In a story, find how many there were at first and how many were taken away or given away. Take them away to find how many are left. When a group has two kinds, take away the kind you know." };
export const exSub = ex("Twelve birds sit on a wire and 3 fly away: count back from twelve, eleven, ten, nine. 12 − 3 = **9**.");
export const I7 = {
  away: [SUB, CROSS, SUBSENT, exSub],
  apart: [APART, SUB, { heading: "Parts of a number", text: "The two kinds together make the whole group: a number is two parts put together." }, ex("Twelve apples, 5 are red and the rest are green: 12 − 5 = **7** are green.")],
  sentences: [SUB, CROSS, SUBSENT, { heading: "Matching a sentence", text: "The first number is how many there were, the number after − is how many were taken away, and the number after = is how many are left." }, exSub],
  words: [SUBSENT, { heading: "Words and numbers", text: "Minus and take away are written −, equals is written =, and each number word has its number: seven is 7." }, ex("Twelve minus three equals nine: **12 − 3 = 9**.")],
  stories: [STORY7, SUB, SUBSENT, exSub],
  complete: [SUB, SUBSENT, { heading: "A missing number", text: "When the number taken away is missing, count back from the start to what is left. When the start is missing, add what is left and what was taken away." }, ex("12 − ___ = 9: count back from twelve to nine, eleven, ten, nine. That is **3** numbers.")],
  model: [SUB, CROSS, { heading: "Which model matches?", text: "A picture that shows 12 − 3 has 12 things, and 3 of them are crossed out." }, exSub],
};

/** The chapters of Topic 7, in course order. */
export const CHAPTERS: GkChapter[] = [
  { id: "gk-7.1.1", intro: I7.away, quiz: T7.lanternsAway },
  { id: "gk-7.2.1", intro: I7.apart, quiz: T7.lanternsApart },
  { id: "gk-7.3.1", intro: I7.away, quiz: T7.cubesAway(10) },
  { id: "gk-7.3.2", intro: I7.apart, quiz: T7.apartWays },
  { id: "gk-7.3.3", intro: I7.away, quiz: T7.cubesAway(5) },
  { id: "gk-7.4.1", intro: I7.away, quiz: T7.pictures },
  { id: "gk-7.4.2", intro: I7.away, quiz: T7.cubes },
  { id: "gk-7.4.3", intro: I7.sentences, quiz: T7.sentencePictures },
  { id: "gk-7.4.4", intro: I7.sentences, quiz: T7.modelShows },
  { id: "gk-7.4.5", intro: I7.words, quiz: T7.words },
  { id: "gk-7.5.1", intro: I7.stories, quiz: T7.storyPictures },
  { id: "gk-7.5.2", intro: I7.stories, quiz: T7.trainProblems },
  { id: "gk-7.5.3", intro: I7.stories, quiz: T7.takeFrom },
  { id: "gk-7.5.4", intro: I7.stories, quiz: T7.storySentencePictures },
  { id: "gk-7.5.5", intro: I7.stories, quiz: T7.takeApart },
  { id: "gk-7.5.6", intro: I7.complete, quiz: T7.complete },
  { id: "gk-7.6.1", intro: I7.complete, quiz: T7.ways },
  { id: "gk-7.6.2", intro: I7.complete, quiz: T7.make },
  { id: "gk-7.6.3", intro: I7.away, quiz: T7.subtract },
  { id: "gk-7.7.1", intro: I7.stories, quiz: T7.modelWrite },
  { id: "gk-7.7.2", intro: I7.stories, quiz: T7.fromApart },
  { id: "gk-7.7.3", intro: I7.model, quiz: T7.whichModel },
];
