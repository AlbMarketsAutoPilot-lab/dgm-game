// Math mode M9, Kindergarten Topic 14 (split from src/math/gk.ts, audit T2: one file per Topic).
// ==== Topic 14: Describe and Compare Measurable Attributes (owner, 1 Dec 2026: generators, like Topics 12–13) ====
import type { Container, HThing, Layout, LenThing, WeighThing } from "../../render/art-count";
import type { IntroPart, Level, Question } from "../course";
import { cap, counting, countWrong, ex, four, type GkChapter, int, make, type Noun, NOUN, of, pick, type Rnd, shuffled, two } from "./shared";
import { pickOne } from "./t05";
import { onFrom, six } from "./t06";

const LTH: LenThing[] = ["pencil", "crayon", "ribbon", "chopstick", "paintbrush"];
const HTH: HThing[] = ["candle", "bottle", "tree", "lamp", "vase"];
const HNAME: Record<HThing, string> = { candle: "candle", bottle: "bottle", tree: "tree", lamp: "lamp", vase: "vase" };
/** Four different numbers from lo to hi, at least `gap` apart. */
function spread(rnd: Rnd, lo: number, hi: number, gap: number): number[] {
  for (;;) { const ns = shuffled(rnd, Array.from({ length: hi - lo + 1 }, (_, i) => lo + i)).slice(0, 4), s = [...ns].sort((a, b) => a - b); if (s.every((x, i) => i === 0 || x - s[i - 1] >= gap)) return ns; }
}
type Rel = "longest" | "shortest" | "longer" | "shorter";
/** Lengths: four things in rows from a start line (`aligned`), or not lined up (the trap: the end that sticks out
 * furthest is not the longest thing). */
function lenPick(rnd: Rnd, level: Level, rel: Rel, aligned: boolean): Question {
  for (;;) {
    const ts = shuffled(rnd, LTH).slice(0, 4), lens = spread(rnd, 3, 10, aligned ? 1 : 2), offs = ts.map((_, i) => (aligned ? 0 : int(rnd, 0, 11 - lens[i])));
    const order = [0, 1, 2, 3].sort((a, b) => lens[a] - lens[b]), ends = lens.map((l, i) => l + offs[i]);
    const target = rel === "longer" ? order[2] : rel === "shorter" ? order[1] : -1, ans = rel === "longest" || rel === "longer" ? order[3] : order[0];
    if (!aligned) { const far = ends.indexOf(Math.max(...ends)), near = ends.indexOf(Math.min(...ends)); if ((rel === "longest" && far === ans) || (rel === "shortest" && near === ans)) continue; }
    const nm = (i: number) => `the ${ts[i]}`, word = rel === "longest" || rel === "longer" ? "longer" : "shorter";
    const question = rel === "longest" ? "Which is the longest?" : rel === "shortest" ? "Which is the shortest?" : `Which is ${rel} than the ${ts[target]}?`;
    const how = aligned ? "Each one starts at the line: look where each one ends." : "They do not start at the same place: compare how long each one is from its own start to its own end.";
    return make(level, question, nm(ans), [0, 1, 2, 3].filter((i) => i !== ans).map((i) => [nm(i), i === target ? `That is the ${ts[i]} itself.${rel === "longer" ? " Find one that is longer than it." : " Find one that is shorter than it."}` : `The ${ts[i]} is ${lens[i] > lens[ans] ? "longer" : "shorter"} than the ${ts[ans]}. ${how}`]),
      `${nm(ans)}. ${rel === "longest" ? `It is ${word} than all the others.` : rel === "shortest" ? `It is ${word} than all the others.` : `It is the only one ${word} than the ${ts[target]}.`} ${how}`, { pic: { kind: "lengths", items: ts.map((t, i) => ({ t, len: lens[i], off: offs[i] })) } });
  }
}
/** Heights: four things standing on the ground, or one on a box (the trap: its top is highest, but it is not the tallest). */
function hPick(rnd: Rnd, level: Level, rel: "tallest" | "shortest" | "taller" | "shorter", aligned: boolean): Question {
  for (;;) {
    const ts = shuffled(rnd, HTH).slice(0, 4), hs = spread(rnd, 3, 10, aligned ? 1 : 2), order = [0, 1, 2, 3].sort((a, b) => hs[a] - hs[b]);
    const target = rel === "taller" ? order[2] : rel === "shorter" ? order[1] : -1, ans = rel === "tallest" || rel === "taller" ? order[3] : order[0];
    const lifts = [0, 0, 0, 0];
    if (!aligned) { const j = rel === "tallest" ? order[2] : order[0]; lifts[j] = 11 - hs[j] >= 2 ? int(rnd, 2, Math.min(4, 11 - hs[j])) : 0; if (!lifts[j] || (rel === "tallest" && hs[j] + lifts[j] <= hs[ans])) continue; }
    const nm = (i: number) => `the ${HNAME[ts[i]]}`, word = rel === "tallest" || rel === "taller" ? "taller" : "shorter";
    const question = rel === "tallest" ? "Which is the tallest?" : rel === "shortest" ? "Which is the shortest?" : `Which is ${rel} than the ${HNAME[ts[target]]}?`;
    const how = aligned ? "They all stand on the ground: look where each one ends at the top." : "One of them stands on a box: measure each thing from its own bottom to its own top, not the box.";
    return make(level, question, nm(ans), [0, 1, 2, 3].filter((i) => i !== ans).map((i) => [nm(i), i === target ? `That is the ${HNAME[ts[i]]} itself. Find one that is ${word} than it.` : `The ${HNAME[ts[i]]} is ${hs[i] > hs[ans] ? "taller" : "shorter"} than the ${HNAME[ts[ans]]}. ${how}`]),
      `${nm(ans)}. ${target < 0 ? `It is ${word} than all the others.` : `It is the only one ${word} than the ${HNAME[ts[target]]}.`} ${how}`, { pic: { kind: "heights", items: ts.map((t, i) => ({ t, h: hs[i], lift: lifts[i] })) } });
  }
}
/** Containers in the order of their size in life: the cups that fill them always follow that order. */
const CONT: Container[] = ["bowl", "vase", "jug", "pot", "bucket"];
/** k containers (in size order) and the cups that fill each, growing with the size. */
function contCups(rnd: Rnd, k: number): [Container[], number[]] {
  const cs = shuffled(rnd, CONT).slice(0, k).sort((a, b) => CONT.indexOf(a) - CONT.indexOf(b)), n = shuffled(rnd, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, k).sort((a, b) => a - b);
  const order = shuffled(rnd, cs.map((_, i) => i));
  return [order.map((i) => cs[i]), order.map((i) => n[i])];
}
function fillPick(rnd: Rnd, level: Level, most: boolean): Question {
  const [cs, n] = contCups(rnd, 4), best = n.indexOf(most ? Math.max(...n) : Math.min(...n));
  return make(level, `Which holds the ${most ? "most" : "least"} water?`, `the ${cs[best]}`, [0, 1, 2, 3].filter((i) => i !== best).map((i) => [`the ${cs[i]}`, `The ${cs[i]} holds ${of(n[i], ["cup", "cups"])} of water, and the ${cs[best]} holds ${n[best]}: ${most ? "more" : "less"}.`]),
    `the ${cs[best]}. Count the cups under each one: the ${cs[best]} holds ${of(n[best], ["cup", "cups"])}, the ${most ? "most" : "least"} of all.`, { pic: { kind: "fill", items: cs.map((c, i) => ({ c, cups: n[i] })) } });
}
function fillCount(rnd: Rnd, level: Level, n: number): Question {
  const c = CONT[Math.min(4, Math.floor((n - 1) / 2))], opts = four(rnd, n, 1, 10); // a bigger container for more cups
  return make(level, `How many cups of water fill the ${c}?`, String(n), opts.filter((o) => o !== n).map((o) => [String(o), countWrong(["cup", "cups"], n, o)]), `${n}. Point to each cup once and count: ${counting(n)}.`, { pic: { kind: "fill", items: [{ c, cups: n }] } });
}
function fillDiff(rnd: Rnd, level: Level): Question {
  const [cc, nn] = contCups(rnd, 2), big = nn[0] > nn[1] ? 0 : 1, c1 = cc[big], c2 = cc[1 - big], a = nn[big], b = nn[1 - big], d = a - b, opts = four(rnd, d, 0, 8);
  return make(level, `How many more cups does the ${c1} hold than the ${c2}?`, String(d), opts.filter((o) => o !== d).map((o) => [String(o), o === a ? `${a} is all the cups of the ${c1}. Take away the ${b} of the ${c2}.` : o === b ? `${b} is the cups of the ${c2}. Find how many more the ${c1} holds.` : `The ${c1} holds ${a} cups and the ${c2} holds ${b}: ${a} − ${b} = ${d}, not ${o}.`]),
    `${d}. The ${c1} holds ${a} cups and the ${c2} holds ${b}: count on from ${b} to ${a}, ${onFrom(b, d)}. That is ${d}.`, { pic: { kind: "fill", items: [{ c: c1, cups: a }, { c: c2, cups: b }] } });
}
/** Things from life, in order (each clearly more than the one before). */
const HOLDS = ["a spoon", "a cup", "a bowl", "a jug", "a bucket", "a bathtub", "a swimming pool"];
const HEAVY = ["a feather", "an apple", "a book", "a cat", "a bike", "a car", "an elephant"];
function lifeQ(rnd: Rnd, level: Level, what: "holds" | "heavy", most: boolean): Question {
  const list = what === "holds" ? HOLDS : HEAVY, idx = shuffled(rnd, [0, 1, 2, 3, 4, 5, 6]).slice(0, 4), best = most ? Math.max(...idx) : Math.min(...idx);
  const q = what === "holds" ? `Which of these holds the ${most ? "most" : "least"} water?` : `Which of these is the ${most ? "heaviest" : "lightest"}?`;
  const cmp = what === "holds" ? (most ? "more water than" : "less water than") : most ? "heavier than" : "lighter than";
  return make(level, q, list[best], idx.filter((i) => i !== best).map((i) => [list[i], `${cap(list[best])} ${what === "holds" ? "holds" : "is"} ${cmp} ${list[i]}.`]),
    `${list[best]}. ${cap(list[best])} ${what === "holds" ? "holds" : "is"} ${cmp} all the others.`);
}
const WEIGH: WeighThing[] = ["feather", "partyhat", "ball", "orange", "can", "book", "watermelon"];
const WNAME: Record<WeighThing, string> = { feather: "feather", partyhat: "party hat", ball: "ball", orange: "orange", can: "can", book: "book", watermelon: "watermelon" };
/** "Look at the scale. Which sentence is true?" (the heavier side hangs lower; the heavier thing is also heavier in life). */
function scaleQ(rnd: Rnd, level: Level, lighterForm: boolean): Question {
  const [i, j] = two(rnd, 0, WEIGH.length - 1), left = WEIGH[pick(rnd, [i, j])], right = left === WEIGH[i] ? WEIGH[j] : WEIGH[i];
  const heavier = WEIGH.indexOf(left) > WEIGH.indexOf(right) ? "left" : "right", H = heavier === "left" ? left : right, Lt = heavier === "left" ? right : left, n = (t: WeighThing) => `the ${WNAME[t]}`;
  const right1 = lighterForm ? `${cap(n(Lt))} is lighter than ${n(H)}.` : `${cap(n(H))} is heavier than ${n(Lt)}.`;
  const wrong: [string, string][] = [[`${cap(n(Lt))} is heavier than ${n(H)}.`, `${cap(n(Lt))} is up: the lighter side goes up.`], [`${cap(n(left))} and ${n(right)} weigh the same.`, "The scale is not level: one side is lower, so they do not weigh the same."],
    [lighterForm ? `${cap(n(H))} is lighter than ${n(Lt)}.` : `${cap(n(H))} is lighter than ${n(Lt)}.`, `${cap(n(H))} is down: the heavier side goes down.`]];
  return make(level, "Look at the scale. Which sentence is true?", right1, wrong, `${right1} ${cap(n(H))} is on the lower side: the heavier side goes down.`, { pic: { kind: "scale", left, right, heavier } });
}
/** "What do you measure?": fixed sentences, each with one right answer. */
const STEMS: [string, string][] = [["how long a ribbon is", "its length"], ["if a pencil fits in a pencil case", "its length"], ["which scarf is longer", "its length"],
  ["how tall a tree is", "its height"], ["which tower of blocks is taller", "its height"], ["if a lamp fits under a shelf", "its height"],
  ["how heavy a watermelon is", "its weight"], ["which bag is heavier to carry", "its weight"], ["if a box is too heavy to lift", "its weight"],
  ["how much water a bathtub holds", "how much it holds"], ["which cup holds more juice", "how much it holds"], ["how much rice a bowl holds", "how much it holds"]];
const MEASURES = ["its length", "its height", "its weight", "how much it holds"];
function measureWhat(_rnd: Rnd, level: Level, k: number): Question {
  const [stem, a] = STEMS[k];
  return make(level, `To find out ${stem}, what do you measure?`, a, MEASURES.filter((m) => m !== a).map((m) => [m, `${cap(m)} does not tell ${stem}: you need ${a}.`]), `${a}. To find out ${stem}, you measure ${a}.`);
}
/** "How many cubes long is the pencil?" / "How many paper clips long is the ribbon?" / "How many cubes tall is the candle?" */
function unitsQ(rnd: Rnd, level: Level, unit: "clip" | "cube", lying: boolean, n: number): Question {
  const t = lying ? pick(rnd, LTH) : pick(rnd, HTH), name = lying ? t : HNAME[t as HThing], u = unit === "clip" ? ["paper clip", "paper clips"] as Noun : NOUN.cube, opts = four(rnd, n, 1, 11);
  return make(level, `How many ${u[1]} ${lying ? "long" : "tall"} is the ${name}?`, String(n), opts.filter((o) => o !== n).map((o) => [String(o), countWrong(u, n, o)]),
    `${n}. The ${u[1]} go end to end from one end of the ${name} to the other: ${counting(n)}. The ${name} is ${n} ${n === 1 ? u[0] : u[1]} ${lying ? "long" : "tall"}.`, { pic: { kind: "measure", t, n, unit, layout: "ok" } });
}
const LAYOUT_WHY: Record<Layout, string> = { ok: "The units go end to end, with no gaps and no overlaps, from one end to the other.", gap: "There are gaps between the units: some of the length is not counted.", overlap: "The units lie on top of each other: some of the length is counted two times.", offset: "The units do not start where the thing starts." };
/** "Which picture shows the right way to measure the ribbon?" */
function rightWay(rnd: Rnd, level: Level, unit: "clip" | "cube", lying: boolean): Question {
  const t = lying ? pick(rnd, LTH) : pick(rnd, HTH), name = lying ? t : HNAME[t as HThing], n = int(rnd, 4, 7);
  const lab: Record<Layout, string> = { ok: "end to end", gap: "with gaps", overlap: "overlapping", offset: "not from the start" };
  return pickOne(rnd, level, `Which picture shows the right way to measure the ${name}?`, (["ok", "gap", "overlap", "offset"] as Layout[]).map((l) => ({ label: `${unit === "clip" ? "paper clips" : "cubes"} ${lab[l]}`, pic: { kind: "measure", t, n, unit, layout: l }, ok: l === "ok", why: LAYOUT_WHY[l] })));
}
/** "The ribbon is 7 cubes long. The pencil is 4 cubes long. How many cubes longer is the ribbon?" (or taller). */
function unitsDiff(rnd: Rnd, level: Level, unit: "clip" | "cube", lying: boolean): Question {
  const [t1, t2] = lying ? shuffled(rnd, LTH) : shuffled(rnd, HTH).map((x) => HNAME[x as HThing]), a = int(rnd, 5, 10), b = int(rnd, 2, a - 1), d = a - b, u = unit === "clip" ? "paper clips" : "cubes", w = lying ? "long" : "tall", more = lying ? "longer" : "taller";
  const opts = four(rnd, d, 0, 8);
  return make(level, `The ${t1} is ${a} ${u} ${w}. The ${t2} is ${b} ${u} ${w}. How many ${u} ${more} is the ${t1}?`, String(d), opts.filter((o) => o !== d).map((o) => [String(o), o === a ? `${a} is how ${w} the ${t1} is. Find how much ${more} it is than the ${t2}.` : o === b ? `${b} is how ${w} the ${t2} is.` : `Count on from ${b} to ${a}: ${onFrom(b, d)}. That is ${d}, not ${o}.`]),
    `${d}. Count on from ${b} to ${a}: ${onFrom(b, d)}. The ${t1} is ${d} ${u} ${more}.`);
}
/** "The pencil is 6 cubes long. The crayon is 4 cubes long. Which is longer?" */
function unitsCompare(rnd: Rnd, level: Level, lying: boolean): Question {
  const [t1, t2] = lying ? shuffled(rnd, LTH) : shuffled(rnd, HTH).map((x) => HNAME[x as HThing]), [a, b] = two(rnd, 2, 10), w = lying ? "long" : "tall", more = lying ? "longer" : "taller", ans = a > b ? t1 : t2;
  return make(level, `The ${t1} is ${a} cubes ${w}. The ${t2} is ${b} cubes ${w}. Which is ${more}?`, `the ${ans}`, [[`the ${ans === t1 ? t2 : t1}`, `${Math.min(a, b)} cubes is less than ${Math.max(a, b)} cubes.`], [`they are the same`, `${a} and ${b} are not the same number.`], ["you cannot tell", "You can tell: compare the numbers of cubes."]] as [string, string][],
    `the ${ans}. ${Math.max(a, b)} cubes is more than ${Math.min(a, b)} cubes, so the ${ans} is ${more}.`);
}

const T14 = {
  long: (rnd: Rnd): Question[] => [lenPick(rnd, "easy", "longest", true), lenPick(rnd, "easy", "shortest", true), lenPick(rnd, "medium", "longer", true), lenPick(rnd, "medium", "shorter", true), lenPick(rnd, "hard", "longest", false), lenPick(rnd, "hard", "shortest", false)],
  tall: (rnd: Rnd): Question[] => [hPick(rnd, "easy", "tallest", true), hPick(rnd, "easy", "shortest", true), hPick(rnd, "medium", "taller", true), hPick(rnd, "medium", "shorter", true), hPick(rnd, "hard", "tallest", false), hPick(rnd, "hard", "shortest", false)],
  holds: (rnd: Rnd): Question[] => [fillPick(rnd, "easy", true), lifeQ(rnd, "easy", "holds", true), fillCount(rnd, "medium", int(rnd, 3, 8)), fillPick(rnd, "medium", false), fillDiff(rnd, "hard"), lifeQ(rnd, "hard", "holds", false)],
  weight: (rnd: Rnd): Question[] => [scaleQ(rnd, "easy", false), lifeQ(rnd, "easy", "heavy", true), scaleQ(rnd, "medium", false), lifeQ(rnd, "medium", "heavy", false), scaleQ(rnd, "hard", true), scaleQ(rnd, "hard", true)],
  what: (rnd: Rnd): Question[] => { const g = shuffled(rnd, [0, 1, 2, 3, 0, 1]); return six((i, level) => measureWhat(rnd, level, g[i] * 3 + Math.floor(i / 2))); }, // easy: how long or tall; medium: which is longer; hard: does it fit
  compare: (rnd: Rnd): Question[] => [lenPick(rnd, "easy", "longest", true), hPick(rnd, "easy", "tallest", true), scaleQ(rnd, "medium", false), fillPick(rnd, "medium", true), lifeQ(rnd, "hard", "heavy", true), measureWhat(rnd, "hard", int(rnd, 0, 11))],
  trainsLong: (rnd: Rnd): Question[] => [unitsQ(rnd, "easy", "cube", true, int(rnd, 3, 5)), unitsQ(rnd, "easy", "cube", true, int(rnd, 4, 6)), unitsQ(rnd, "medium", "cube", true, int(rnd, 6, 8)), unitsDiff(rnd, "medium", "cube", true), unitsQ(rnd, "hard", "cube", true, int(rnd, 8, 10)), rightWay(rnd, "hard", "cube", true)],
  trainsTall: (rnd: Rnd): Question[] => [unitsQ(rnd, "easy", "cube", false, int(rnd, 3, 5)), unitsQ(rnd, "easy", "cube", false, int(rnd, 4, 6)), unitsQ(rnd, "medium", "cube", false, int(rnd, 6, 8)), unitsDiff(rnd, "medium", "cube", false), unitsQ(rnd, "hard", "cube", false, int(rnd, 8, 10)), rightWay(rnd, "hard", "cube", false)],
  objects: (rnd: Rnd): Question[] => [unitsQ(rnd, "easy", "clip", true, int(rnd, 2, 4)), unitsQ(rnd, "easy", "clip", true, int(rnd, 3, 6)), rightWay(rnd, "medium", "clip", true), unitsQ(rnd, "medium", "clip", true, int(rnd, 5, 8)), unitsDiff(rnd, "hard", "clip", true), rightWay(rnd, "hard", "clip", true)],
  cubesLong: (rnd: Rnd): Question[] => [unitsQ(rnd, "easy", "cube", true, int(rnd, 2, 5)), rightWay(rnd, "easy", "cube", true), unitsQ(rnd, "medium", "cube", true, int(rnd, 5, 8)), unitsCompare(rnd, "medium", true), unitsDiff(rnd, "hard", "cube", true), unitsQ(rnd, "hard", "cube", true, int(rnd, 8, 10))],
  cubesTall: (rnd: Rnd): Question[] => [unitsQ(rnd, "easy", "cube", false, int(rnd, 2, 5)), rightWay(rnd, "easy", "cube", false), unitsQ(rnd, "medium", "cube", false, int(rnd, 5, 8)), unitsCompare(rnd, "medium", false), unitsDiff(rnd, "hard", "cube", false), unitsQ(rnd, "hard", "cube", false, int(rnd, 8, 10))],
};
const LONG14: IntroPart = { heading: "Longer and shorter", text: "To compare lengths, line up the starts. The one whose end goes further is longer; the other is shorter. If the starts are not lined up, compare each thing from its own start to its own end." };
const TALL14: IntroPart = { heading: "Taller and shorter", text: "To compare heights, stand things on the same ground. The one whose top is higher is taller. If one stands on a box, do not count the box: look at the thing itself." };
const HOLD14: IntroPart = { heading: "Holds more, holds less", text: "A container that holds more water needs more cups to fill it. Count the cups that fill each one: the greater number holds more." };
const WEIGHT14: IntroPart = { heading: "Heavier and lighter", text: "On a balance scale, the heavier side goes down and the lighter side goes up. When both sides weigh the same, the scale is level." };
const WHAT14: IntroPart = { heading: "What to measure", text: "Length tells how long a thing is; height tells how tall; weight tells how heavy; and how much it holds tells how much water, juice or rice fits inside." };
const UNITS14: IntroPart = { heading: "Measuring with units", text: "Lay the units (cubes or paper clips) end to end, with no gaps and no overlaps, from one end of the thing to the other. Count them: that is how long, or how tall, it is." };
const I14 = {
  long: [LONG14, ex("A snake and a worm lie side by side from the same start: the snake ends further away, so the snake is **longer**.")],
  tall: [TALL14, ex("A giraffe and a horse stand on the same ground: the giraffe's head is higher, so the giraffe is **taller**.")],
  holds: [HOLD14, { heading: "Things from life", text: "Think of how much water each thing can hold when full: a big thing like a pond holds much more than a small one." }, ex("A watering can holds more water than a glass: it needs **more** glasses to fill it.")],
  weight: [WEIGHT14, { heading: "Things from life", text: "Think of how heavy each thing is to lift: a heavy thing is hard to lift, a light thing is easy." }, ex("A pillow is **lighter** than a chair: it is easier to lift.")],
  what: [WHAT14, ex("To find out how far a frog can jump, you measure **its length**.")],
  compare: [LONG14, TALL14, WEIGHT14, HOLD14, WHAT14],
  trains: [UNITS14, { heading: "Comparing", text: "The thing with more units is longer, or taller. To find how much longer, count on from the smaller number to the greater one." }, ex("A spoon is 4 cubes long and a fork is 3 cubes long: the spoon is **1** cube longer.")],
  objects: [UNITS14, { heading: "The right way", text: "Start at one end. No gaps between the units, and no units on top of each other. Stop at the other end." }, ex("A shoe measured with 9 paper clips end to end is **9** paper clips long.")],
};

/** The chapters of Topic 14, in course order. */
export const CHAPTERS: GkChapter[] = [
  { id: "gk-14.1.1", intro: I14.long, quiz: T14.long },
  { id: "gk-14.1.2", intro: I14.tall, quiz: T14.tall },
  { id: "gk-14.2.1", intro: I14.holds, quiz: T14.holds },
  { id: "gk-14.3.1", intro: I14.weight, quiz: T14.weight },
  { id: "gk-14.4.1", intro: I14.what, quiz: T14.what },
  { id: "gk-14.5.1", intro: I14.compare, quiz: T14.compare },
  { id: "gk-14.6.1", intro: I14.trains, quiz: T14.trainsLong },
  { id: "gk-14.6.2", intro: I14.trains, quiz: T14.trainsTall },
  { id: "gk-14.6.3", intro: I14.objects, quiz: T14.objects },
  { id: "gk-14.6.4", intro: I14.objects, quiz: T14.cubesLong },
  { id: "gk-14.6.5", intro: I14.objects, quiz: T14.cubesTall },
];
