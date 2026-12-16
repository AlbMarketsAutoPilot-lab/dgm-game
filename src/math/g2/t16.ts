// Math mode M9, Grade 2 Topic 16 (split from src/math/g2.ts, audit T2: one file per Topic).
// ==== Topic 16: Step Up to Grade 3. Grade 1 Topic 16 adds the rows of arrays; Grade 2 Topic 2 adds equal rows of
// arrays to 25 (no × and no ÷), Topics 10 and 11 add and subtract within 1,000 with models, and Topic 13 names halves,
// thirds and fourths in words. Topic 16 goes further, into Grade 3 (Common Core 3.OA.A.1-3, 3.OA.B.5, 3.NBT.A.1-2,
// 3.NF.A.1, 3.NF.A.3d, 3.G.A.2): equal groups on trays written as repeated addition and as multiplication (× means
// "groups of"), arrays as multiplication and turned around, division as sharing (how many in each group) and as
// grouping (how many groups) with ÷, repeated subtraction on a number line, separating a number into equal groups,
// three-digit sums and differences estimated by rounding to the nearest hundred, checked with the inverse operation,
// with three numbers, two steps and hidden digits, sixths and eighths, and fractions written with numbers (1/4, 3/8) ====
import type { CountPic, Share, Thing } from "../../render/art-count";
import { cap, ex, type GkChapter, int, many, NAMES, NOUN, type Opt, pick, pickOne, type Rnd, shuffled, six, W } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import { numQ, textQ } from "../g1";
import { both } from "../both";
import { C, cut13, M, nq9, num9, type P13, pickShare13, re9, sect13, sh13, shareP13, strips13, way13 } from "./shared";

/** Things on trays: one picture each, and the stories' groups. */
const T16P: Thing[] = ["star", "heart", "coin", "mooncake", "dot"];
/** Story groups: [one container, many containers, one thing, many things]. */
const G16: [string, string, string, string][] = [["bag", "bags", "marble", "marbles"], ["box", "boxes", "pen", "pens"], ["vase", "vases", "flower", "flowers"], ["basket", "baskets", "apple", "apples"],
  ["bowl", "bowls", "dumpling", "dumplings"], ["jar", "jars", "cookie", "cookies"], ["tin", "tins", "mooncake", "mooncakes"], ["pack", "packs", "card", "cards"]];
const nm16 = (t: Thing, n: number) => NOUN[t][n === 1 ? 0 : 1];
const gp16 = (t: Thing, k: number, n: number, loose = 0): CountPic => ({ kind: "groups", t, sizes: many(k, n), ...(loose ? { loose } : {}) });
/** "4 + 4 + 4" (k fours). */
const rep16 = (n: number, k: number) => many(k, n).join(" + ");
/** "4, 8, 12" (skip counting k times by n). */
const skip16 = (n: number, k: number) => Array.from({ length: k }, (_, i) => n * (i + 1)).join(", ");
const X = "×", D = "÷";
/** k groups of n: k from 2 to kHi, n from 2 to nHi, k ≠ n (so "k × n" and "n × k" never both stand as answers), total at most max. */
function kn16(rnd: Rnd, [k0, k1]: [number, number], [n0, n1]: [number, number], max = 99): [number, number] {
  return re9(() => { const k = int(rnd, k0, k1), n = int(rnd, n0, n1); return k !== n && k * n <= max ? [k, n] as [number, number] : undefined; });
}
const nq16 = (level: Level, question: string, n: number, cands: [number, string][], right: string, extra: Partial<Question> = {}) => nq9(level, question, n, cands, right, extra, 999);

// ---- 16-1: equal groups, repeated addition and multiplication ----
/** "The groups show 4 + 4 + 4 = 12. Which multiplication sentence means the same?" */
function relSent16(rnd: Rnd, level: Level, k: number, n: number): Question {
  const t = pick(rnd, T16P), s = k * n, why = `${k} groups of ${n}: ${k} ${X} ${n} = ${s}. The first number tells how many groups, the second how many in each.`;
  return textQ(level, `The groups show ${rep16(n, k)} = ${s}. Which multiplication sentence means the same?`, `${k} ${X} ${n} = ${s}`, [
    [`${n} ${X} ${n} = ${n * n}`, `There are ${k} groups, not ${n}. ${why}`], [`${k} + ${n} = ${k + n}`, `That adds the groups and one group. ${why}`],
    [`${k + 1} ${X} ${n} = ${(k + 1) * n}`, `That is one group too many. ${why}`], [`${k} ${X} ${n + 1} = ${k * (n + 1)}`, `Each group has ${n}, not ${n + 1}. ${why}`]], `${k} ${X} ${n} = ${s}. ${why}`, { pic: gp16(t, k, n) });
}
/** "What does 5 × 3 mean?" */
function means16(rnd: Rnd, level: Level): Question {
  const [k, n] = kn16(rnd, [2, 6], [2, 6]), G = (a: number, b: number) => `${a} groups of ${b}`, why = `In ${k} ${X} ${n}, the first number is how many groups and the second how many in each: ${k * n} in all.`;
  return textQ(level, `What does ${k} ${X} ${n} mean?`, G(k, n), [[G(k, k), `Each group has ${n}, not ${k}. ${why}`], [G(n, n), `There are ${k} groups of ${n}. ${why}`], [`${k} and ${n} more`, `${X} is not +: that would be ${k + n}. ${why}`]], `${G(k, n)}. ${why}`);
}
/** "Which addition is the same as 4 × 6?" */
function addFor16(rnd: Rnd, level: Level): Question {
  const [k, n] = kn16(rnd, [3, 5], [4, 7]), why = `${k} ${X} ${n} is ${k} groups of ${n}: add ${n} ${W(k)} times, ${rep16(n, k)} = ${k * n}.`;
  return textQ(level, `Which addition is the same as ${k} ${X} ${n}?`, rep16(n, k), [[`${k} + ${n}`, `That makes ${k + n}, not ${k} groups of ${n}. ${why}`], [rep16(n, k - 1), `That is ${k - 1} groups, one too few. ${why}`],
    [rep16(n, k + 1), `That is ${k + 1} groups, one too many. ${why}`]], `${rep16(n, k)}. ${why}`);
}
/** "Can you write a multiplication sentence for these groups?" (equal groups, or one group different) */
function canMul16(rnd: Rnd, level: Level): Question {
  const t = pick(rnd, T16P), [k, n] = kn16(rnd, [3, 4], [3, 5]), eq = rnd() < 0.5, sizes = many(k, n);
  if (!eq) sizes[int(rnd, 0, k - 1)] = n + pick(rnd, [1, -1]);
  const Y = (a: number, b: number) => `Yes, ${a} ${X} ${b}`, NO = "No, not equal";
  const why = eq ? `All ${k} groups have ${n}: equal groups, so ${k} ${X} ${n} = ${k * n}.` : `The groups have ${sizes.join(", ")}: they are not equal, so no multiplication fits. Add them instead.`;
  const r = eq ? Y(k, n) : NO;
  return textQ(level, `Can you write a multiplication sentence for these groups?`, r, [[NO, `Count each group: they all have ${n}. ${why}`], [Y(k, n), `Count each group again. ${why}`], [Y(n, n), `${n} is not the number of groups. ${why}`], [Y(k, k), `${k} is the number of groups, not how many in each. ${why}`]], `${r}. ${why}`, { pic: { kind: "groups", t, sizes } });
}
/** "5 × 4 = 20. What is 6 × 4?" (one group more or less) */
function oneMore16(rnd: Rnd, level: Level): Question {
  const [k, n] = kn16(rnd, [4, 7], [3, 8], 64), up = rnd() < 0.5, k2 = up ? k + 1 : k - 1, r = k2 * n, why = `${k2} groups of ${n} is one group ${up ? "more" : "less"} than ${k} groups: ${k * n} ${up ? "+" : M} ${n} = ${r}.`;
  return nq16(level, `${k} ${X} ${n} = ${k * n}. What is ${k2} ${X} ${n}?`, r, [[k * n + (up ? 1 : -1), `One more group adds ${n}, not 1. ${why}`], [up ? k * n + k2 : k * n - k, `Add or take a group of ${n}, not ${up ? k2 : k}. ${why}`], [k * n, `The number of groups changed. ${why}`], [k2 * (n + 1), why]], `${r}. ${why}`);
}
/** "6 + 6 + 6 + 6 + 6 = ___ × 6" or "7 + 7 + 7 + 7 = 4 × ___" */
function blankMul16(rnd: Rnd, level: Level): Question {
  const [k, n] = kn16(rnd, [4, 6], [3, 8]), ask = rnd() < 0.5 ? "k" : "n", why = `${rep16(n, k)} adds ${n} ${W(k)} times: ${k} groups of ${n}, ${k} ${X} ${n} = ${k * n}.`;
  const eq = ask === "k" ? `${rep16(n, k)} = ___ ${X} ${n}` : `${rep16(n, k)} = ${k} ${X} ___`, r = ask === "k" ? k : n;
  return nq16(level, `What number goes in the blank? ${eq}`, r, ask === "k" ? [[n, `${n} is how many in each group. ${why}`], [k * n, `${k * n} is the total. ${why}`], [k - 1, `Count the ${n}s again. ${why}`], [k + 1, `Count the ${n}s again. ${why}`]]
    : [[k, `${k} is the number of groups. ${why}`], [k * n, `${k * n} is the total. ${why}`], [n + 1, why], [n - 1, why]], `${r}. ${why}`);
}

// ---- 16-1: addition sentences for equal groups (sums to 25) ----
/** "Which addition sentence tells how many stars in all?" (k equal groups on trays) */
function grpAdd16(rnd: Rnd, level: Level, k: number, n: number): Question {
  const t = pick(rnd, T16P), s = k * n, why = `${k} groups of ${n}: add ${n} for each group, ${rep16(n, k)} = ${s}.`;
  return textQ(level, `Which addition sentence tells how many ${nm16(t, 2)} there are in all?`, `${rep16(n, k)} = ${s}`, [[`${k} + ${n} = ${k + n}`, `That adds the groups and one group. ${why}`],
    [`${rep16(n, k - 1)} = ${s - n}`, `One group is missing. ${why}`], [`${rep16(n, k + 1)} = ${s + n}`, `That is one group too many. ${why}`]], `${rep16(n, k)} = ${s}. ${why}`, { pic: gp16(t, k, n) });
}
/** "How many hearts are there in all?" (count the equal groups) */
function grpAll16(rnd: Rnd, level: Level, k: number, n: number): Question {
  const t = pick(rnd, T16P), s = k * n, why = `${k} groups of ${n}: ${skip16(n, k)}.`;
  return nq16(level, `How many ${nm16(t, 2)} are on the trays in all?`, s, [[k + n, `Do not add the groups and one group. ${why}`], [s - n, `One tray was missed. ${why}`], [s + n, `A tray was counted twice. ${why}`], [n, `That is one tray. ${why}`]], `${s}. ${why}`, { pic: gp16(t, k, n) });
}
/** "There are 20 stars in groups of 5. Which addition sentence shows it?" */
function grpSize16(rnd: Rnd, level: Level): Question {
  const [k, n] = kn16(rnd, [3, 5], [3, 6], 25), s = k * n, t = pick(rnd, T16P), why = `Groups of ${n}: add ${n} until you reach ${s}, ${skip16(n, k)}. That is ${k} groups.`;
  const c: [string, string][] = [[`${rep16(n, k - 1)} = ${s}`, `${rep16(n, k - 1)} is ${s - n}, not ${s}. ${why}`], [`${rep16(n, k + 1)} = ${s}`, `${rep16(n, k + 1)} is ${s + n}, not ${s}. ${why}`], [`${n} + ${s} = ${s + n}`, `That adds one group to the total. ${why}`]];
  return textQ(level, `There are ${s} ${nm16(t, 2)} in groups of ${n}. Which addition sentence shows it?`, `${rep16(n, k)} = ${s}`, shuffled(rnd, c), `${rep16(n, k)} = ${s}. ${why}`);
}
/** "Mei says the trays show 3 + 3 + 3 + 3 = 12. Is she right?" */
function grpClaim16(rnd: Rnd, level: Level): Question {
  const t = pick(rnd, T16P), [k, n] = kn16(rnd, [3, 5], [3, 5], 25), who = pick(rnd, NAMES), kind = pick(rnd, ["ok", "miss", "more", "sum"]);
  const said = kind === "ok" ? `${rep16(n, k)} = ${k * n}` : kind === "miss" ? `${rep16(n, k - 1)} = ${(k - 1) * n}` : kind === "more" ? `${rep16(n, k + 1)} = ${(k + 1) * n}` : `${rep16(n, k)} = ${k * n + pick(rnd, [1, -1, 2])}`;
  const A = { ok: "Yes, it is right", miss: "No, a group is missing", more: "No, a group too many", sum: "No, the total is wrong" }, r = A[kind as keyof typeof A];
  const why = `There are ${k} trays of ${n}: ${rep16(n, k)} = ${k * n}.`;
  return textQ(level, `${who} says the trays show ${said}. Is ${who} right?`, r, Object.values(A).filter((o) => o !== r).map((o) => [o, `Count the trays, then add ${n} for each. ${why}`]), `${r}. ${why}`, { pic: gp16(t, k, n) });
}
/** "Lea adds 3 + 3 + 3 + … and gets 21. How many 3s does she add?" */
function howMany16(rnd: Rnd, level: Level): Question {
  const [k, n] = kn16(rnd, [5, 8], [2, 4], 25), who = pick(rnd, NAMES), s = k * n, why = `Count by ${n}s to ${s}: ${skip16(n, k)}. That is ${k} numbers.`;
  return nq16(level, `${who} adds ${n} + ${n} + ${n} + … and gets ${s}. How many ${n}s does ${who} add?`, k, [[s - n, `Do not take ${n} from ${s}. ${why}`], [n, `${n} is the number added each time. ${why}`], [s, `${s} is the total. ${why}`], [k - 1, why], [k + 1, why]], `${k}. ${why}`);
}
/** "3 trays of 4 and 2 trays of 5: which addition sentence tells how many?" (two kinds of groups) */
function twoKinds16(rnd: Rnd, level: Level): Question {
  const t = pick(rnd, T16P), [a, b, m] = re9(() => { const m = int(rnd, 3, 4), a = int(rnd, 2, 3), b = int(rnd, 2, 3); return a * m + b * (m + 1) <= 25 && a !== b ? [a, b, m] : undefined; });
  const z = m + 1, s = a * m + b * z, sent = `${rep16(m, a)} + ${rep16(z, b)} = ${s}`, why = `${a} trays of ${m} and ${b} trays of ${z}: ${rep16(m, a)} + ${rep16(z, b)} = ${s}.`;
  return textQ(level, `There are ${a} trays of ${m} and ${b} trays of ${z}. Which addition sentence tells how many ${nm16(t, 2)} there are in all?`, sent, [
    [`${rep16(m, a)} + ${rep16(z, b - 1)} = ${s - z}`, `A tray of ${z} is missing. ${why}`], [`${a} + ${m} + ${b} + ${z} = ${a + m + b + z}`, `That adds the trays to the things. ${why}`],
    [`${rep16(m, b)} + ${rep16(z, a)} = ${b * m + a * z}`, `There are ${a} trays of ${m}, not ${b}. ${why}`]], `${sent}. ${why}`, { pic: { kind: "groups", t, sizes: [...many(a, m), ...many(b, z)] } });
}

// ---- 16-1: equal-group stories ----
/** "There are 3 vases. Each vase has 5 flowers. How many flowers are there?" */
function stAll16(rnd: Rnd, level: Level, k: number, n: number): Question {
  const g = pick(rnd, G16), s = k * n, why = `${k} ${g[1]} of ${n}: ${rep16(n, k)} = ${s}.`;
  return nq16(level, `There are ${k} ${g[1]}. Each ${g[0]} has ${n} ${g[3]}. How many ${g[3]} are there?`, s, [[k + n, `Do not add ${k} and ${n}. ${why}`], [s - n, `One ${g[0]} was missed. ${why}`], [s + n, `There are ${k} ${g[1]}, not ${k + 1}. ${why}`], [n, why]], `${s}. ${why}`);
}
/** "Each box holds 4 pens. Sam fills 5 boxes. Which addition finds how many pens?" */
function stAdd16(rnd: Rnd, level: Level): Question {
  const g = pick(rnd, G16), [k, n] = kn16(rnd, [3, 5], [3, 6]), who = pick(rnd, NAMES), why = `${k} ${g[1]} of ${n}: add ${n} ${W(k)} times, ${rep16(n, k)} = ${k * n}.`;
  return textQ(level, `Each ${g[0]} holds ${n} ${g[3]}. ${who} fills ${k} ${g[1]}. Which addition finds how many ${g[3]}?`, rep16(n, k), [[`${k} + ${n}`, `That adds the ${g[1]} and one ${g[0]}. ${why}`],
    [rep16(n, k - 1), `That is ${k - 1} ${g[1]}. ${why}`], [rep16(n, k + 1), `That is ${k + 1} ${g[1]}. ${why}`]], `${rep16(n, k)}. ${why}`);
}
/** "Ana has 18 cookies. She puts 3 in each jar. How many jars does she fill?" */
function stHowMany16(rnd: Rnd, level: Level): Question {
  const g = pick(rnd, G16), [k, n] = kn16(rnd, [4, 7], [3, 6], 36), who = pick(rnd, NAMES), s = k * n, why = `Add ${n} for each ${g[0]} until you reach ${s}: ${skip16(n, k)}. That is ${k} ${g[1]}.`;
  return nq16(level, `${who} has ${s} ${g[3]} and puts ${n} in each ${g[0]}. How many ${g[1]} does ${who} fill?`, k, [[s - n, `Do not take ${n} from ${s}. ${why}`], [n, `${n} is how many go in each ${g[0]}. ${why}`], [k - 1, why], [k + 1, why]], `${k}. ${why}`);
}
/** "4 bags with 5 marbles in each, and 3 more marbles. How many marbles?" */
function stPlus16(rnd: Rnd, level: Level): Question {
  const g = pick(rnd, G16), [k, n] = kn16(rnd, [3, 5], [4, 7], 35), e = int(rnd, 2, 8), who = pick(rnd, NAMES), s = k * n + e, why = `${rep16(n, k)} = ${k * n}, and ${k * n} + ${e} = ${s}.`;
  return nq16(level, `${who} has ${k} ${g[1]} with ${n} ${g[3]} in each, and ${e} more ${g[3]}. How many ${g[3]} does ${who} have?`, s, [[k * n, `The ${e} more count too. ${why}`], [k + n + e, `Do not add ${k}, ${n} and ${e}. ${why}`], [s - n, `One ${g[0]} was missed. ${why}`], [s + n, why]], `${s}. ${why}`);
}
/** "Kai has 4 packs of 6 cards. Lea has 3 packs of 7 cards. How many more cards does Kai have?" */
function stCmp16(rnd: Rnd, level: Level): Question {
  const g = pick(rnd, G16), [p, q] = shuffled(rnd, NAMES).slice(0, 2);
  const [k, n, j, m] = re9(() => { const k = int(rnd, 3, 6), n = int(rnd, 3, 8), j = int(rnd, 2, 6), m = int(rnd, 3, 8), a = k * n, b = j * m; return a > b && a - b >= 2 && a <= 48 && k !== n && j !== m && k !== j && n !== m && a - b !== n && a - b !== m ? [k, n, j, m] : undefined; });
  const a = k * n, b = j * m, d = a - b, why = `${p}: ${rep16(n, k)} = ${a}. ${q}: ${rep16(m, j)} = ${b}. ${a} ${M} ${b} = ${d}.`;
  return nq16(level, `${p} has ${k} ${g[1]} of ${n} ${g[3]}. ${q} has ${j} ${g[1]} of ${m} ${g[3]}. How many more ${g[3]} does ${p} have than ${q}?`, d, [[a + b, `Compare; do not add. ${why}`], [a, `That is only ${p}'s ${g[3]}. ${why}`], [Math.abs(n - m), `Compare all the ${g[3]}, not one ${g[0]}. ${why}`], [b, `That is only ${q}'s ${g[3]}. ${why}`]], `${d}. ${why}`);
}
/** "5 plates with 4 dumplings on each. The children eat 7. How many are left?" */
function stLeft16(rnd: Rnd, level: Level): Question {
  const g = pick(rnd, G16), [k, n] = kn16(rnd, [4, 6], [4, 8], 48), e = int(rnd, 3, Math.min(9, k * n - 5)), s = k * n, r = s - e, why = `${rep16(n, k)} = ${s}, then ${s} ${M} ${e} = ${r}.`;
  return nq16(level, `There are ${k} ${g[1]} with ${n} ${g[3]} in each. ${cap(pick(rnd, NAMES))} gives away ${e} ${g[3]}. How many ${g[3]} are left?`, r, [[s, `${e} were given away. ${why}`], [s + e, `Take the ${e} away; do not add. ${why}`], [r - n, why], [r + 1, why], [r - 1, why]], `${r}. ${why}`);
}

// ---- 16-1: multiplication sentences for equal groups ----
/** "Which multiplication sentence tells about the groups?" */
function mulSent16(rnd: Rnd, level: Level, k: number, n: number): Question {
  const t = pick(rnd, T16P), s = k * n, why = `${k} trays with ${n} on each: ${k} ${X} ${n} = ${s} (${skip16(n, k)}).`;
  return textQ(level, `Which multiplication sentence tells about the ${nm16(t, 2)} on the trays?`, `${k} ${X} ${n} = ${s}`, [[`${n} ${X} ${n} = ${n * n}`, `There are ${k} trays, not ${n}. ${why}`], [`${k} ${X} ${n} = ${k + n}`, `${X} is not +. ${why}`], k + 1 === n ? [`${k} ${X} ${n + 1} = ${s + k}`, `Count on one tray again. ${why}`] : [`${k + 1} ${X} ${n} = ${s + n}`, `Count the trays again. ${why}`]], `${k} ${X} ${n} = ${s}. ${why}`, { pic: gp16(t, k, n) });
}
/** "Which multiplication is the same as 3 + 3 + 3 + 3 + 3?" */
function mulFor16(rnd: Rnd, level: Level): Question {
  const [k, n] = kn16(rnd, [4, 6], [2, 5]), why = `${n} is added ${W(k)} times: ${k} groups of ${n}, ${k} ${X} ${n}.`;
  return textQ(level, `Which multiplication is the same as ${rep16(n, k)}?`, `${k} ${X} ${n}`, [[`${k - 1} ${X} ${n}`, `Count the ${n}s again. ${why}`], [`${n} ${X} ${n}`, `There are ${k} ${n}s, not ${n}. ${why}`], [`${k} ${X} ${k}`, `Each number added is ${n}. ${why}`], [`${k + 1} ${X} ${n}`, `Count the ${n}s again. ${why}`]], `${k} ${X} ${n}. ${why}`);
}
/** "What is 4 × 6? Use the trays." */
function mulVal16(rnd: Rnd, level: Level, k: number, n: number): Question {
  const t = pick(rnd, T16P), s = k * n, why = `${k} ${X} ${n} is ${k} groups of ${n}: ${skip16(n, k)}.`;
  return nq16(level, `What is ${k} ${X} ${n}? Use the trays.`, s, [[k + n, `${X} is not +. ${why}`], [s - n, `One tray was missed. ${why}`], [s + n, `Count the trays again. ${why}`], [s + 1, why]], `${s}. ${why}`, { pic: gp16(t, k, n) });
}
/** "6 groups of 4. Which multiplication sentence is true?" */
function mulTrue16(rnd: Rnd, level: Level): Question {
  const [k, n] = kn16(rnd, [5, 7], [4, 8]), s = k * n, E16 = (v: number) => `${k} ${X} ${n} = ${v}`, why = `${k} groups of ${n}: ${skip16(n, k)}, so ${k} ${X} ${n} = ${s}.`;
  return textQ(level, `There are ${k} groups of ${n}. Which multiplication sentence is true?`, E16(s), [[E16(k + n), `${k} + ${n} = ${k + n}, but ${X} means groups. ${why}`], [E16(s - n), `That is one group too few. ${why}`], [E16(s + n), `That is one group too many. ${why}`]], `${E16(s)}. ${why}`);
}
/** "Tao has 5 bags with 6 marbles in each. Which multiplication sentence tells the story?" */
function mulStory16(rnd: Rnd, level: Level): Question {
  const g = pick(rnd, G16), [k, n] = kn16(rnd, [4, 7], [4, 8]), who = pick(rnd, NAMES), s = k * n, why = `${k} ${g[1]} with ${n} in each: ${k} ${X} ${n} = ${s}.`;
  return textQ(level, `${who} has ${k} ${g[1]} with ${n} ${g[3]} in each. Which multiplication sentence tells the story?`, `${k} ${X} ${n} = ${s}`, [[`${n} ${X} ${n} = ${n * n}`, `There are ${k} ${g[1]}. ${why}`], [`${k} + ${n} = ${k + n}`, `Equal groups: multiply, do not add the two numbers. ${why}`], [`${k} ${X} ${n} = ${s + n}`, `${k} ${X} ${n} is ${s}. ${why}`]], `${k} ${X} ${n} = ${s}. ${why}`);
}
/** "Each bag holds 7 marbles, 28 in all. ___ × 7 = 28. What number goes in the blank?" */
function mulBlank16(rnd: Rnd, level: Level): Question {
  const g = pick(rnd, G16), [k, n] = kn16(rnd, [3, 7], [5, 8], 56), s = k * n, why = `Count by ${n}s to ${s}: ${skip16(n, k)}. That is ${k} ${g[1]}.`;
  return nq16(level, `Each ${g[0]} holds ${n} ${g[3]}, ${s} ${g[3]} in all. What number goes in the blank? ___ ${X} ${n} = ${s}`, k, [[s - n, `Do not take ${n} from ${s}. ${why}`], [n, `${n} is how many in each ${g[0]}. ${why}`], [k + 1, why], [k - 1, why]], `${k}. ${why}`);
}

// ---- 16-2: arrays ----
const arr16 = (t: Thing, r: number, c: number, cover?: number): CountPic => ({ kind: "array", t, rows: r, cols: c, ...(cover ? { cover } : {}) });
/** "The array has 3 rows. Which multiplication sentence tells how many in all?" */
function arrSent16(rnd: Rnd, level: Level, r: number, c: number): Question {
  const t = pick(rnd, T16P), s = r * c, why = `${r} rows of ${c}: ${r} ${X} ${c} = ${s} (${skip16(c, r)}).`;
  return textQ(level, `The array has ${r} rows. Which multiplication sentence tells how many ${nm16(t, 2)} there are?`, `${r} ${X} ${c} = ${s}`, [[`${r} ${X} ${c} = ${r + c}`, `${X} is not +. ${why}`], [`${r} ${X} ${r} = ${r * r}`, `Each row has ${c}, not ${r}. ${why}`], [`${r + 1} ${X} ${c} = ${s + c}`, `Count the rows again. ${why}`]], `${r} ${X} ${c} = ${s}. ${why}`, { pic: arr16(t, r, c) });
}
/** "What is 3 × 6? Use the array." */
function arrVal16(rnd: Rnd, level: Level, r: number, c: number): Question {
  const t = pick(rnd, T16P), s = r * c, why = `${r} rows of ${c}: ${skip16(c, r)}.`;
  return nq16(level, `What is ${r} ${X} ${c}? Use the array.`, s, [[r + c, `${X} is not +. ${why}`], [s - c, `A row was missed. ${why}`], [s + c, `Count the rows again. ${why}`], [s - 1, why]], `${s}. ${why}`, { pic: arr16(t, r, c) });
}
/** "4 × 6 = 24. What is 6 × 4?" (turn the array) */
function turn16(rnd: Rnd, level: Level): Question {
  const t = pick(rnd, T16P), [r, c] = kn16(rnd, [3, 5], [4, 7], 35), s = r * c, why = `Turn the array: ${r} rows of ${c} become ${c} rows of ${r}. The ${nm16(t, 2)} are the same, so ${c} ${X} ${r} = ${s}.`;
  return nq16(level, `${r} ${X} ${c} = ${s}. What is ${c} ${X} ${r}? Use the array.`, s, [[r + c, `${X} is not +. ${why}`], [s - r, `Turning the array keeps every ${nm16(t, 1)}. ${why}`], [s + c, `Turning the array adds nothing. ${why}`], [c * c, why]], `${s}. ${why}`, { pic: arr16(t, r, c) });
}
/** "Which array shows 3 × 7?" (four arrays) */
function arrPick16(rnd: Rnd, level: Level): Question {
  const t = pick(rnd, T16P), [r, c] = kn16(rnd, [2, 4], [3, 6]), L = (a: number, b: number) => `${a} rows of ${b}`;
  const opts: Opt[] = [{ label: L(r, c), pic: arr16(t, r, c), ok: true, why: `${r} ${X} ${c} is ${r} rows with ${c} in each.` }];
  for (const [a, b, w] of shuffled(rnd, [[r, c + 1, `Each row has ${c + 1}, not ${c}.`], [r + 1, c, `It has ${r + 1} rows, not ${r}.`], [r, c - 1, `Each row has ${c - 1}, not ${c}.`], [r - 1, c, `It has ${r - 1} rows, not ${r}.`]] as [number, number, string][]))
    if (a >= 2 && b >= 2 && opts.length < 4 && !(a === c && b === r)) opts.push({ label: L(a, b), pic: arr16(t, a, b), ok: false, why: `${w} ${r} ${X} ${c} is ${r} rows of ${c}.` });
  return pickOne(rnd, level, `Which array shows ${r} ${X} ${c}?`, opts);
}
/** "The array has 5 rows; a card hides some of them. How many stars are in the whole array?" */
function arrCover16(rnd: Rnd, level: Level): Question {
  const t = pick(rnd, T16P), [r, c] = kn16(rnd, [4, 5], [4, 7], 35), h = int(rnd, 1, 2), s = r * c, why = `${r} rows of ${c}, the hidden rows too: ${r} ${X} ${c} = ${s}.`;
  return nq16(level, `The array has ${r} rows of ${nm16(t, 2)}, and a card hides some of them. How many ${nm16(t, 2)} are in the whole array?`, s, [[(r - h) * c, `That is only the rows you can see. ${why}`], [r + c, `${X} is not +. ${why}`], [s + c, `There are ${r} rows. ${why}`], [s - 1, why]], `${s}. ${why}`, { pic: arr16(t, r, c, h) });
}
/** "3 × 8 = 8 × ___" */
function swapBlank16(rnd: Rnd, level: Level): Question {
  const [r, c] = kn16(rnd, [3, 6], [6, 9]), s = r * c, why = `An array of ${r} rows of ${c} turned around has ${c} rows of ${r}: ${r} ${X} ${c} = ${c} ${X} ${r} = ${s}.`;
  return nq16(level, `What number goes in the blank? ${r} ${X} ${c} = ${c} ${X} ___`, r, [[c, `${c} ${X} ${c} is ${c * c}, not ${s}. ${why}`], [s, `${s} is the total of each side. ${why}`], [r + 1, why], [r - 1, why], [c - r, why]], `${r}. ${why}`);
}

// ---- 16-2: array stories ----
const ROW16: [string, string][] = [["plant", "plants"], ["chair", "chairs"], ["tile", "tiles"], ["cup", "cups"], ["egg", "eggs"], ["stamp", "stamps"]];
/** "A garden has 3 rows of 6 plants. How many plants are there?" */
function aStAll16(rnd: Rnd, level: Level, r: number, c: number): Question {
  const [, w] = pick(rnd, ROW16), s = r * c, why = `${r} rows of ${c}: ${rep16(c, r)} = ${s}.`;
  return nq16(level, `${pick(rnd, NAMES)} puts ${w} in ${r} rows, ${c} in each row. How many ${w} are there?`, s, [[r + c, `Do not add the rows and one row. ${why}`], [s - c, `A row was missed. ${why}`], [s + c, `There are ${r} rows. ${why}`], [c, why]], `${s}. ${why}`);
}
/** "Chairs stand in 4 rows of 5. Which addition finds how many chairs?" */
function aStAdd16(rnd: Rnd, level: Level): Question {
  const [, w] = pick(rnd, ROW16), [r, c] = kn16(rnd, [3, 5], [4, 7]), why = `${r} rows of ${c}: add ${c} once for each row, ${rep16(c, r)} = ${r * c}.`;
  return textQ(level, `${cap(w)} are set out in ${r} rows of ${c}. Which addition finds how many ${w}?`, rep16(c, r), [[`${r} + ${c}`, `That adds the rows and one row. ${why}`], [rep16(c, r - 1), `That is ${r - 1} rows. ${why}`], [rep16(c, r + 1), `That is ${r + 1} rows. ${why}`]], `${rep16(c, r)}. ${why}`);
}
/** "Kai puts 24 tiles in rows of 6. How many rows are there?" */
function aStRows16(rnd: Rnd, level: Level): Question {
  const [, w] = pick(rnd, ROW16), [r, c] = kn16(rnd, [4, 7], [4, 8], 48), s = r * c, who = pick(rnd, NAMES), why = `Add rows of ${c} until you reach ${s}: ${skip16(c, r)}. That is ${r} rows.`;
  return nq16(level, `${who} puts ${s} ${w} in rows of ${c}. How many rows are there?`, r, [[s - c, `Do not take ${c} from ${s}. ${why}`], [c, `${c} is how many in each row. ${why}`], [r + 1, why], [r - 1, why]], `${r}. ${why}`);
}
/** "3 rows of 7 chairs; 5 chairs are empty. How many children sit?" */
function aStSeat16(rnd: Rnd, level: Level): Question {
  const [r, c] = kn16(rnd, [3, 5], [5, 8], 40), e = int(rnd, 2, c - 1), s = r * c, k = s - e, why = `${rep16(c, r)} = ${s} chairs, then ${s} ${M} ${e} = ${k}.`;
  return nq16(level, `A room has ${r} rows of ${c} chairs. ${e} chairs are empty. How many children sit on chairs?`, k, [[s, `${e} chairs are empty. ${why}`], [s + e, `Take the empty chairs away. ${why}`], [k - c, why], [k + 1, why], [k - 1, why]], `${k}. ${why}`);
}
/** "Mei plants 4 rows of 6 trees. Tao plants 3 rows of 9. How many more trees does Tao plant?" */
function aStCmp16(rnd: Rnd, level: Level): Question {
  const [, w] = pick(rnd, ROW16), [p, q] = shuffled(rnd, NAMES).slice(0, 2);
  const [r, c, j, m] = re9(() => { const r = int(rnd, 3, 6), c = int(rnd, 4, 9), j = int(rnd, 2, 6), m = int(rnd, 4, 9), a = r * c, b = j * m; return a > b && a - b >= 2 && a <= 54 && r !== c && j !== m && r !== j && c !== m && a - b !== c && a - b !== m ? [r, c, j, m] : undefined; });
  const a = r * c, b = j * m, d = a - b, why = `${p}: ${rep16(c, r)} = ${a}. ${q}: ${rep16(m, j)} = ${b}. ${a} ${M} ${b} = ${d}.`;
  return nq16(level, `${p} puts ${w} in ${r} rows of ${c}. ${q} puts ${w} in ${j} rows of ${m}. How many more ${w} does ${p} have than ${q}?`, d, [[a + b, `Compare; do not add. ${why}`], [a, `That is only ${p}'s ${w}. ${why}`], [Math.abs(c - m), `Compare all the ${w}, not one row. ${why}`], [b, `That is only ${q}'s ${w}. ${why}`]], `${d}. ${why}`);
}
/** "A box has 4 rows of 5 eggs. Each row gets 1 more egg. How many eggs are there now?" */
function aStGrow16(rnd: Rnd, level: Level): Question {
  const [o, w] = pick(rnd, ROW16), [r, c] = kn16(rnd, [3, 6], [4, 7], 42), x = int(rnd, 1, 2), s = r * (c + x), why = `Now each row has ${c + x}: ${rep16(c + x, r)} = ${s}.`;
  return nq16(level, `${pick(rnd, NAMES)} has ${r} rows of ${c} ${w}. Then each row gets ${x} more ${x === 1 ? o : w}. How many ${w} are there now?`, s, [[r * c + x, `Each row gets ${x} more, not just one row. ${why}`], [r * c, `That is before the new ${w}. ${why}`], [(r + x) * c, `The rows get longer; no new rows come. ${why}`], [s + c + x, why]], `${s}. ${why}`);
}

// ---- 16-3: division, how many in each group ----
/** "12 stars are shared equally on 3 trays. How many stars are on each tray?" */
function eachPic16(rnd: Rnd, level: Level, k: number, n: number): Question {
  const t = pick(rnd, T16P), s = k * n, why = `${s} shared equally on ${k} trays: each tray has ${n}. Check: ${k} ${X} ${n} = ${s}.`;
  return nq16(level, `${s} ${nm16(t, 2)} are shared equally on ${k} trays. How many ${nm16(t, 2)} are on each tray?`, n, [[s - k, `Do not take ${k} from ${s}. ${why}`], [k, `${k} is the number of trays. ${why}`], [n + 1, why], [n - 1, why]], `${n}. ${why}`, { pic: gp16(t, k, n) });
}
/** "15 ÷ 3 = ___. The trays share 15 equally." */
function eachDiv16(rnd: Rnd, level: Level, k: number, n: number): Question {
  const t = pick(rnd, T16P), s = k * n, why = `${s} ${D} ${k} shares ${s} into ${k} equal groups: ${n} in each, because ${k} ${X} ${n} = ${s}.`;
  return nq16(level, `${s} ${nm16(t, 2)} are shared equally on ${k} trays. What is ${s} ${D} ${k}?`, n, [[s - k, `${D} is not ${M}. ${why}`], [k, `${k} is the number of trays. ${why}`], [n + 1, why], [n - 1, why]], `${n}. ${why}`, { pic: gp16(t, k, n) });
}
/** "Ana shares 20 cards equally among 4 friends. How many cards does each friend get?" */
function eachStory16(rnd: Rnd, level: Level, k: number, n: number): Question {
  const g = pick(rnd, G16), who = pick(rnd, NAMES), s = k * n, why = `Share ${s} into ${k} equal groups: ${n} each, because ${k} ${X} ${n} = ${s}.`;
  return nq16(level, `${who} shares ${s} ${g[3]} equally among ${k} friends. How many ${g[3]} does each friend get?`, n, [[s - k, `Do not take ${k} from ${s}. ${why}`], [k, `${k} is the number of friends. ${why}`], [s + k, `Share; do not add. ${why}`], [n + 1, why], [n - 1, why]], `${n}. ${why}`);
}
/** Trays as answers stand two to a row, so they stay big in a small answer box. */
const wrap16 = (q: Question): Question => { for (const o of Object.values(q.optionPics ?? {})) if ((o as CountPic).kind === "groups") (o as { wrap?: number }).wrap = 2; return q; };
/** "Which picture shows 18 shared equally on 3 trays?" (four pictures of trays) */
function eachPick16(rnd: Rnd, level: Level): Question {
  const [k, n] = kn16(rnd, [3, 4], [4, 6]), s = k * n, ts = shuffled(rnd, T16P).slice(0, 4), L = (t: Thing) => `the ${nm16(t, 2)}`;
  const uneq = many(k, n); uneq[0] += 1; uneq[k - 1] -= 1;
  const w: [number[], string][] = shuffled(rnd, [[uneq, `It has ${s}, but the trays have ${uneq.join(", ")}: not equal.`], [many(k + 1, n), `It has ${k + 1} trays and ${(k + 1) * n} in all.`], [many(k, n + 1), `It has ${k * (n + 1)} in all, not ${s}.`]] as [number[], string][]);
  const opts: Opt[] = [{ label: L(ts[0]), pic: { kind: "groups", t: ts[0], sizes: many(k, n) }, ok: true, why: `${k} trays with ${n} on each: ${s} shared equally.` }, ...w.map(([z, y], i): Opt => ({ label: L(ts[i + 1]), pic: { kind: "groups", t: ts[i + 1], sizes: z }, ok: false, why: `${y} ${s} shared equally on ${k} trays is ${n} on each.` }))];
  return wrap16(pickOne(rnd, level, `Which picture shows ${s} shared equally on ${k} trays?`, opts));
}
/** "Kai has 14 marbles and gets 4 more. He shares them equally in 3 bags. How many are in each bag?" */
function eachTwo16(rnd: Rnd, level: Level): Question {
  const g = pick(rnd, G16), [k, n] = kn16(rnd, [3, 5], [4, 8], 40), s = k * n, e = int(rnd, 2, Math.min(9, s - 6)), who = pick(rnd, NAMES), why = `${s - e} + ${e} = ${s}, then ${s} ${D} ${k} = ${n}, because ${k} ${X} ${n} = ${s}.`;
  return nq16(level, `${who} has ${s - e} ${g[3]} and gets ${e} more. Then ${who} shares them equally into ${k} ${g[1]}. How many ${g[3]} are in each ${g[0]}?`, n, [[s, `That is all the ${g[3]}, before sharing. ${why}`], [s - k, `Share; do not take ${k} away. ${why}`], [Math.floor((s - e) / k) === n ? n - 1 : Math.floor((s - e) / k), `The ${e} more are shared too. ${why}`], [n + 1, why]], `${n}. ${why}`);
}

// ---- 16-3: division sentences ----
/** "The stars are shared equally on 3 trays. Which division sentence tells how many are on each tray?" */
function divSent16(rnd: Rnd, level: Level, k: number, n: number): Question {
  const t = pick(rnd, T16P), s = k * n, why = `${s} shared on ${k} trays: ${s} ${D} ${k} = ${n}, because ${k} ${X} ${n} = ${s}.`;
  return textQ(level, `The ${nm16(t, 2)} are shared equally on ${k} trays. Which division sentence tells how many are on each tray?`, `${s} ${D} ${k} = ${n}`, [[`${s} ${M} ${k} = ${s - k}`, `${D} is not ${M}. ${why}`], [`${s} ${D} ${k} = ${n + 1}`, `${k} ${X} ${n + 1} is ${k * (n + 1)}, not ${s}. ${why}`], [`${s} + ${k} = ${s + k}`, `Share; do not add. ${why}`]], `${s} ${D} ${k} = ${n}. ${why}`, { pic: gp16(t, k, n) });
}
/** "What number goes in the blank? 18 ÷ 3 = ___" (the trays in the picture) */
function divBlank16(rnd: Rnd, level: Level, k: number, n: number): Question {
  const t = pick(rnd, T16P), s = k * n, why = `${s} on ${k} trays, the same on each: ${n} on each tray, because ${k} ${X} ${n} = ${s}.`;
  return nq16(level, `The trays share ${s} ${nm16(t, 2)} equally. What number goes in the blank? ${s} ${D} ${k} = ___`, n, [[s - k, `${D} is not ${M}. ${why}`], [k, `${k} is the number of trays. ${why}`], [n + 1, why], [n - 1, why]], `${n}. ${why}`, { pic: gp16(t, k, n) });
}
/** "Mei puts 24 cookies equally into 4 jars. Which division sentence finds how many are in each jar?" */
function divStory16(rnd: Rnd, level: Level): Question {
  const g = pick(rnd, G16), [k, n] = kn16(rnd, [3, 6], [4, 8], 48), s = k * n, who = pick(rnd, NAMES), why = `${s} ${g[3]} in ${k} equal groups: ${s} ${D} ${k} = ${n}, because ${k} ${X} ${n} = ${s}.`;
  return textQ(level, `${who} puts ${s} ${g[3]} equally into ${k} ${g[1]}. Which division sentence finds how many ${g[3]} are in each ${g[0]}?`, `${s} ${D} ${k} = ${n}`, [[`${s} ${M} ${k} = ${s - k}`, `${D} is not ${M}. ${why}`], [`${s} + ${k} = ${s + k}`, `Share; do not add. ${why}`], [`${s} ${D} ${k} = ${n - 1}`, `${k} ${X} ${n - 1} is ${k * (n - 1)}, not ${s}. ${why}`]], `${s} ${D} ${k} = ${n}. ${why}`);
}
/** "Which multiplication helps to find 30 ÷ 5?" */
function divHelp16(rnd: Rnd, level: Level): Question {
  const [k, n] = kn16(rnd, [3, 6], [4, 8], 48), s = k * n, why = `${s} ${D} ${k} asks: ${k} groups of what make ${s}? ${k} ${X} ${n} = ${s}, so ${s} ${D} ${k} = ${n}.`;
  return textQ(level, `Which multiplication helps to find ${s} ${D} ${k}?`, `${k} ${X} ${n} = ${s}`, [[`${k} ${X} ${n - 1} = ${s - k}`, `It makes ${s - k}, not ${s}. ${why}`], [`${k} ${X} ${n + 1} = ${s + k}`, `It makes ${s + k}, not ${s}. ${why}`], [`${k} + ${n} = ${k + n}`, `Use ${X}, not +: ${k} + ${n} makes ${k + n}, not ${s}. ${why}`]], `${k} ${X} ${n} = ${s}. ${why}`);
}
/** "___ ÷ 4 = 7: 4 equal groups of 7. How many in all?" */
function divWhole16(rnd: Rnd, level: Level): Question {
  const [k, n] = kn16(rnd, [3, 6], [5, 8], 48), s = k * n, why = `${k} equal groups of ${n} make ${k} ${X} ${n} = ${s}, so ${s} ${D} ${k} = ${n}.`;
  return nq16(level, `${k} equal groups have ${n} in each. What number goes in the blank? ___ ${D} ${k} = ${n}`, s, [[k + n, `${k} groups of ${n} is not ${k} + ${n}. ${why}`], [n - k > 0 ? n - k : s + n, `${D} undoes ${X}, not ${M}. ${why}`], [s - n, `That is ${k - 1} groups. ${why}`], [s + n, `That is ${k + 1} groups. ${why}`]], `${s}. ${why}`);
}
/** "Which division sentence is NOT true?" */
function divNot16(rnd: Rnd, level: Level): Question {
  const l = re9(() => { const l = [0, 1, 2, 3].map(() => kn16(rnd, [2, 6], [3, 8], 48)); return new Set(l.map(([k, n]) => k * n)).size === 4 && new Set(l.map(([k]) => k)).size >= 3 ? l : undefined; });
  const [bk, bn] = l[0], bad = `${bk * bn} ${D} ${bk} = ${bn + pick(rnd, [1, -1])}`, f = ([k, n]: [number, number]) => `${k * n} ${D} ${k} = ${n}`;
  return textQ(level, "Which division sentence is NOT true?", bad, l.slice(1).map((x) => [f(x), `It is true: ${x[0]} ${X} ${x[1]} = ${x[0] * x[1]}. Check each one with a multiplication.`]), `${bad}. ${bk} ${X} ${bad.split(" = ")[1]} is not ${bk * bn}: ${bk * bn} ${D} ${bk} = ${bn}, because ${bk} ${X} ${bn} = ${bk * bn}.`);
}

// ---- 16-4: division, how many groups ----
/** "There are 15 stars in groups of 5. How many groups are there?" (trays in the picture) */
function grpCount16(rnd: Rnd, level: Level, k: number, n: number, sign: boolean): Question {
  const t = pick(rnd, T16P), s = k * n, why = `${s} in groups of ${n}: ${skip16(n, k)}. That is ${k} groups, so ${s} ${D} ${n} = ${k}.`;
  const q = sign ? `What is ${s} ${D} ${n}? The trays hold ${s} ${nm16(t, 2)} in groups of ${n}.` : `There are ${s} ${nm16(t, 2)} in groups of ${n}. How many groups are there?`;
  return nq16(level, q, k, [[s - n, `Do not take ${n} from ${s}. ${why}`], [n, `${n} is how many in each group. ${why}`], [k + 1, why], [k - 1, why], [s, why]], `${k}. ${why}`, { pic: gp16(t, k, n) });
}
/** "There are 24 children. Each car takes 4 children. How many cars are needed?" */
function grpStory16(rnd: Rnd, level: Level): Question {
  const g = pick(rnd, G16), [k, n] = kn16(rnd, [4, 8], [3, 6], 48), s = k * n, why = `Groups of ${n}: ${skip16(n, k)}. That is ${k} ${g[1]}, so ${s} ${D} ${n} = ${k}.`;
  return nq16(level, `There are ${s} ${g[3]}. Each ${g[0]} holds ${n} ${g[3]}. How many ${g[1]} are needed?`, k, [[s - n, `Do not take ${n} from ${s}. ${why}`], [n, `${n} is how many go in each ${g[0]}. ${why}`], [s + n, `Group them; do not add. ${why}`], [k + 1, why], [k - 1, why]], `${k}. ${why}`);
}
/** "How many groups of 4 can you make from 28?" */
function grpSkip16(rnd: Rnd, level: Level): Question {
  const [k, n] = kn16(rnd, [5, 8], [3, 8], 64), s = k * n, why = `Count by ${n}s to ${s}: ${skip16(n, k)}. That is ${k} groups, so ${s} ${D} ${n} = ${k}.`;
  return nq16(level, `How many groups of ${n} can you make from ${s}?`, k, [[s - n, `Do not take ${n} from ${s}. ${why}`], [n, `${n} is the size of each group. ${why}`], [k + 1, why], [k - 1, why]], `${k}. ${why}`);
}
/** "32 pens, 8 in each box. Which division sentence tells how many boxes?" */
function grpSent16(rnd: Rnd, level: Level): Question {
  const g = pick(rnd, G16), [k, n] = kn16(rnd, [3, 7], [5, 8], 56), s = k * n, why = `${s} in groups of ${n}: ${s} ${D} ${n} = ${k}, because ${k} ${X} ${n} = ${s}.`;
  return textQ(level, `There are ${s} ${g[3]}, ${n} in each ${g[0]}. Which division sentence tells how many ${g[1]} there are?`, `${s} ${D} ${n} = ${k}`, [[`${s} ${M} ${n} = ${s - n}`, `${D} is not ${M}. ${why}`], [`${s} ${D} ${n} = ${k + 1}`, `${k + 1} ${X} ${n} is ${(k + 1) * n}, not ${s}. ${why}`], [`${s} + ${n} = ${s + n}`, `Group them; do not add. ${why}`]], `${s} ${D} ${n} = ${k}. ${why}`);
}
/** "Lea has 3 bags of 8 beads. She makes bracelets of 6 beads each. How many bracelets?" */
function grpTwo16(rnd: Rnd, level: Level): Question {
  const who = pick(rnd, NAMES), [b, p, n] = re9(() => { const b = int(rnd, 2, 4), p = int(rnd, 4, 9), n = int(rnd, 3, 8), s = b * p; return s % n === 0 && s / n >= 2 && n !== p && s / n !== b && s / n !== p && s <= 40 ? [b, p, n] : undefined; });
  const s = b * p, k = s / n, why = `${b} bags of ${p}: ${rep16(p, b)} = ${s} beads. Groups of ${n}: ${skip16(n, k)}, so ${k} bracelets.`;
  return nq16(level, `${who} has ${b} bags of ${p} beads. ${who} makes bracelets of ${n} beads each, using every bead. How many bracelets does ${who} make?`, k, [[s, `${s} is how many beads. ${why}`], [b, `${b} is how many bags. ${why}`], [k + 1, why], [k - 1, why]], `${k}. ${why}`);
}

// ---- 16-4: repeated subtraction ----
const nlBack16 = (s: number, n: number, k: number, end = true): CountPic => ({ kind: "nline", from: 0, to: s, start: s, steps: many(k, -n), ...(end ? { end: true } : {}) });
const subs16 = (s: number, n: number, k: number) => `${s} ${M} ${many(k, n).join(` ${M} `)}`;
/** "How many jumps of 5 back from 20 reach 0?" (a number line) */
function jumpsBack16(_rnd: Rnd, level: Level, k: number, n: number): Question {
  const s = k * n, why = `Each jump takes away ${n}: ${subs16(s, n, k)} = 0. That is ${k} jumps, so ${s} ${D} ${n} = ${k}.`;
  return nq16(level, `The jumps take away ${n} each time, from ${s} to 0. How many jumps are there?`, k, [[n, `${n} is the size of each jump. ${why}`], [s - n, `That is where the first jump lands. ${why}`], [k + 1, `Count the jumps, not the stops. ${why}`], [k - 1, why]], `${k}. ${why}`, { pic: nlBack16(s, n, k) });
}
/** "Which repeated subtraction shows 12 ÷ 3?" */
function subPick16(rnd: Rnd, level: Level): Question {
  const [k, n] = kn16(rnd, [3, 5], [3, 6], 30), s = k * n, why = `${s} ${D} ${n} asks how many ${n}s are in ${s}: take away ${n} until you reach 0, ${k} times.`;
  return textQ(level, `Which repeated subtraction shows ${s} ${D} ${n}?`, `${subs16(s, n, k)} = 0`, [[`${subs16(s, n, k - 1)} = 0`, `That leaves ${n}, not 0. ${why}`], [`${subs16(s, n, k + 1)} = 0`, `That goes past 0. ${why}`], [`${s} ${M} ${n} = ${s - n}`, `Keep taking away until you reach 0. ${why}`]], `${subs16(s, n, k)} = 0. ${why}`);
}
/** "18 − 6 − 6 − 6 = 0. Which division sentence does it show?" */
function subDiv16(rnd: Rnd, level: Level): Question {
  const [k, n] = kn16(rnd, [3, 5], [4, 8], 40), s = k * n, why = `${n} is taken away ${k} times to reach 0: ${s} ${D} ${n} = ${k}.`;
  return textQ(level, `${subs16(s, n, k)} = 0. Which division sentence does it show?`, `${s} ${D} ${n} = ${k}`, [[`${s} ${D} ${n} = ${k + 1}`, `Count the ${n}s taken away again. ${why}`], [`${s} ${D} ${n} = ${k - 1}`, `Count the ${n}s taken away again. ${why}`], [`${s} ${M} ${n} = ${s - n}`, `That is only the first step. ${why}`]], `${s} ${D} ${n} = ${k}. ${why}`);
}
/** "Take away 4 again and again from 24 until you reach 0. What is 24 ÷ 4?" */
function subAgain16(_rnd: Rnd, level: Level, k: number, n: number): Question {
  const s = k * n, why = `From ${s}, take away ${n} each time: ${skip16(n, k).split(", ").reverse().slice(1).concat("0").join(", ")}. That is ${k} times, so ${s} ${D} ${n} = ${k}.`;
  return nq16(level, `Take away ${n} again and again from ${s} until you reach 0. What is ${s} ${D} ${n}?`, k, [[n, `${n} is what you take away each time. ${why}`], [s - n, `That is the number after one step. ${why}`], [k + 1, why], [k - 1, why]], `${k}. ${why}`);
}
/** "Lea takes away 6 again and again from 30. After 3 times she is at 12. How many more times to reach 0?" */
function subMore16(rnd: Rnd, level: Level): Question {
  const [k, n] = kn16(rnd, [5, 8], [3, 8], 64), j = int(rnd, 2, k - 2), who = pick(rnd, NAMES), s = k * n, at = s - j * n, r = k - j, why = `From ${at}, take away ${n} until 0: ${r} more times. In all ${k} times, so ${s} ${D} ${n} = ${k}.`;
  return nq16(level, `${who} takes away ${n} again and again from ${s}. After ${j} times, ${who} is at ${at}. How many more times does ${who} take away ${n} to reach 0?`, r, [[k, `${k} is all the times, from ${s}. ${why}`], [at, `${at} is where ${who} is now. ${why}`], [j, `${j} times are done already. ${why}`], [r + 1, why], [r - 1, why]], `${r}. ${why}`);
}

// ---- 16-4: separating into equal groups ----
/** "Which picture shows 12 separated into equal groups of 4?" */
function sepPick16(rnd: Rnd, level: Level): Question {
  const [k, n] = kn16(rnd, [3, 4], [3, 5]), s = k * n, ts = shuffled(rnd, T16P).slice(0, 4), L = (t: Thing) => `the ${nm16(t, 2)}`;
  const uneq = many(k, n); uneq[0] += 1; uneq[1] -= 1;
  const w: [CountPic, string, Thing][] = [[{ kind: "groups", t: ts[1], sizes: uneq }, `Its groups have ${uneq.join(", ")}: not equal.`, ts[1]], [{ kind: "groups", t: ts[2], sizes: many(k - 1, n), loose: n }, `${n} are still in no group.`, ts[2]],
    [{ kind: "groups", t: ts[3], sizes: s % (n + 1) === 0 ? many(s / (n + 1), n + 1) : s % (n - 1) === 0 && n > 2 ? many(s / (n - 1), n - 1) : many(k + 1, n) }, "Its groups are not groups of " + n + ".", ts[3]]];
  return wrap16(pickOne(rnd, level, `Which picture shows ${s} separated into equal groups of ${n}?`, [{ label: L(ts[0]), pic: gp16(ts[0], k, n), ok: true, why: `${k} groups of ${n}, none left: ${skip16(n, k)}.` }, ...w.map(([p, y, t]): Opt => ({ label: L(t), pic: p, ok: false, why: `${y} ${s} in groups of ${n} is ${k} groups.` }))]));
}
/** "Can 15 be separated into 2 equal groups?" */
function sepTwo16(rnd: Rnd, level: Level): Question {
  const s = int(rnd, 11, 29), h = Math.floor(s / 2), even = s % 2 === 0, Y = (x: number) => `Yes, ${x} in each`, NO = "No, 1 is left over";
  const why = even ? `${s} is even: ${h} + ${h} = ${s}, so 2 equal groups of ${h}.` : `${s} is odd: ${h} + ${h} = ${2 * h}, and 1 is left over.`, r = even ? Y(h) : NO;
  return textQ(level, `Can ${s} be separated into 2 equal groups?`, r, [[NO, `${s} is even. ${why}`], [Y(h), `${h} + ${h} is ${2 * h}, not ${s}. ${why}`], [Y(h + 1), `${h + 1} + ${h + 1} is ${2 * h + 2}, not ${s}. ${why}`], [Y(h - 1), `${h - 1} + ${h - 1} is ${2 * h - 2}, not ${s}. ${why}`]], `${r}. ${why}`);
}
/** "Separate 24 into equal groups of 6: how many groups?" or "into 4 equal groups: how many in each?" */
function sepAsk16(rnd: Rnd, level: Level): Question {
  const [k, n] = kn16(rnd, [3, 6], [4, 8], 48), s = k * n, each = rnd() < 0.5;
  const why = each ? `${s} in ${k} equal groups: ${n} in each, because ${k} ${X} ${n} = ${s}.` : `${s} in groups of ${n}: ${skip16(n, k)}, ${k} groups.`;
  return each ? nq16(level, `${s} beads are separated into ${k} equal groups. How many beads are in each group?`, n, [[s - k, `Do not take ${k} away. ${why}`], [k, `${k} is the number of groups. ${why}`], [n + 1, why], [n - 1, why]], `${n}. ${why}`)
    : nq16(level, `${s} beads are separated into groups of ${n}. How many groups are there?`, k, [[s - n, `Do not take ${n} away. ${why}`], [n, `${n} is the size of each group. ${why}`], [k + 1, why], [k - 1, why]], `${k}. ${why}`);
}
/** "Which number can be separated into groups of 4 with none left over?" */
function sepWhich16(rnd: Rnd, level: Level): Question {
  const n = int(rnd, 3, 6), k = int(rnd, 4, 8), s = k * n, offs = shuffled(rnd, [...new Set([1, 2, -1, -2, n + 1, n - 1])].filter((d) => (s + d) % n !== 0)).slice(0, 3);
  const why = `Count by ${n}s: ${skip16(n, k)}. ${s} is ${k} groups of ${n}, none left over.`;
  return textQ(level, `Which number can be separated into groups of ${n} with none left over?`, String(s), offs.map((d) => [String(s + d), `${s + d} in groups of ${n} leaves ${(s + d) % n} over. ${why}`]), `${s}. ${why}`, { shuffle: true });
}
/** "18 is separated into 3 equal groups. Then each group into 2 equal groups. How many in each small group?" */
function sepTwice16(rnd: Rnd, level: Level): Question {
  const [a, b, c] = re9(() => { const a = int(rnd, 2, 4), b = int(rnd, 2, 3), c = int(rnd, 2, 5); return a * b * c <= 48 && a * b * c >= 16 && c !== a && c !== b ? [a, b, c] : undefined; });
  const s = a * b * c, first = b * c, why = `${s} in ${a} equal groups: ${first} in each. ${first} in ${b} equal groups: ${c} in each.`;
  return nq16(level, `${s} shells are separated into ${a} equal groups. Then each group is separated into ${b} equal groups. How many shells are in each small group?`, c, [[first, `That is one group before the second step. ${why}`], [s - a - b, `Separate; do not take away. ${why}`], [a * b, `That is how many small groups. ${why}`], [c + 1, why], [c - 1, why]], `${c}. ${why}`);
}
/** "24 stickers go in equal groups. Which group size leaves none over: 5, 7, 8 or 9?" */
function sepSize16(rnd: Rnd, level: Level): Question {
  const [k, n] = kn16(rnd, [3, 6], [4, 9], 54), s = k * n, others = shuffled(rnd, [2, 3, 4, 5, 6, 7, 8, 9].filter((x) => s % x !== 0)).slice(0, 3);
  const why = `${k} groups of ${n} make ${s}: ${skip16(n, k)}.`;
  return textQ(level, `${s} stickers are separated into equal groups. Which group size leaves none over?`, `Groups of ${n}`, others.map((x) => [`Groups of ${x}`, `${s} in groups of ${x} leaves ${s % x} over. ${why}`]), `Groups of ${n}. ${why}`);
}

// ---- 16-5 to 16-8: three-digit addition and subtraction (rounding, checking, hidden digits) ----
const d16 = (n: number) => [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10];
const r100 = (n: number) => Math.round(n / 100) * 100;
/** A three-digit number from lo to hi whose tens digit is not 5 (rounding stays clear) and whose ones are not 0. */
const n16 = (rnd: Rnd, lo: number, hi: number) => num9(rnd, lo, hi, (n) => d16(n)[1] !== 5 && n % 10 !== 0);
/** No new ten or hundred in a + b (`reg`: at least one, `both`: a new ten and a new hundred). */
const addOk16 = (a: number, b: number, reg: "none" | "ten" | "both") => {
  const [x, y] = [d16(a), d16(b)], co = x[2] + y[2] >= 10, ct = x[1] + y[1] + (co ? 1 : 0) >= 10;
  return a + b <= 999 && (reg === "none" ? !co && !ct : reg === "ten" ? co && !ct : co && ct);
};
const subOk16 = (a: number, b: number, reg: "none" | "ten" | "both") => {
  const [x, y] = [d16(a), d16(b)], bt = x[2] < y[2], bh = x[1] - (bt ? 1 : 0) < y[1];
  return a - b >= 100 && (reg === "none" ? !bt && !bh : reg === "ten" ? bt && !bh : bt && bh);
};
/** Two numbers with the trades asked (the first number 200 or more). */
const pairAdd16 = (rnd: Rnd, reg: "none" | "ten" | "both") => re9(() => { const a = n16(rnd, 201, 799), b = n16(rnd, 201, 699); return addOk16(a, b, reg) ? [a, b] as [number, number] : undefined; });
const pairSub16 = (rnd: Rnd, reg: "none" | "ten" | "both", lo = 401) => re9(() => { const a = n16(rnd, lo, 989), b = n16(rnd, 201, 699); return subOk16(a, b, reg) ? [a, b] as [number, number] : undefined; });
/** The usual slips in a sum: no new ten, no new hundred, 10 or 100 off. */
function addQ16(_rnd: Rnd, level: Level, a: number, b: number, q: string, extra: Partial<Question> = {}): Question {
  const s = a + b, [x, y] = [d16(a), d16(b)], co = x[2] + y[2] >= 10, ct = x[1] + y[1] + (co ? 1 : 0) >= 10;
  const why = `Ones: ${x[2]} + ${y[2]} = ${x[2] + y[2]}${co ? ", a new ten" : ""}. Tens: ${x[1]} + ${y[1]}${co ? " + 1" : ""} = ${x[1] + y[1] + (co ? 1 : 0)}${ct ? ", a new hundred" : ""}. Hundreds: ${x[0]} + ${y[0]}${ct ? " + 1" : ""} = ${x[0] + y[0] + (ct ? 1 : 0)}.`;
  const c: [number, string][] = [];
  if (co) c.push([s - 10, `The new ten was forgotten. ${why}`]);
  if (ct) c.push([s - 100, `The new hundred was forgotten. ${why}`]);
  c.push([s + 10, `Check the tens. ${why}`], [s - 10, `Check the tens. ${why}`], [s + 100, `Check the hundreds. ${why}`], [s - 100, `Check the hundreds. ${why}`], [s + 1, `Check the ones. ${why}`]);
  return nq16(level, q, s, c, `${s}. ${why}`, extra);
}
function subQ16(_rnd: Rnd, level: Level, a: number, b: number, q: string, extra: Partial<Question> = {}): Question {
  const r = a - b, [x, y] = [d16(a), d16(b)], bt = x[2] < y[2], bh = x[1] - (bt ? 1 : 0) < y[1], sl = 100 * Math.abs(x[0] - y[0]) + 10 * Math.abs(x[1] - y[1]) + Math.abs(x[2] - y[2]);
  const why = `Ones: ${bt ? `break a ten, ${x[2] + 10}` : x[2]} ${M} ${y[2]} = ${(bt ? x[2] + 10 : x[2]) - y[2]}. Tens: ${x[1] - (bt ? 1 : 0) + (bh ? 10 : 0)} ${M} ${y[1]} = ${x[1] - (bt ? 1 : 0) + (bh ? 10 : 0) - y[1]}${bh ? " (a hundred broken)" : ""}. Hundreds: ${x[0] - (bh ? 1 : 0)} ${M} ${y[0]} = ${x[0] - (bh ? 1 : 0) - y[0]}.`;
  const c: [number, string][] = [];
  if (bt || bh) c.push([sl, `That takes each smaller digit from the bigger one. ${why}`]);
  if (bt) c.push([r + 10, `The broken ten was not taken from the tens. ${why}`]);
  if (bh) c.push([r + 100, `The broken hundred was not taken from the hundreds. ${why}`]);
  c.push([r + 10, `Check the tens. ${why}`], [r - 10, `Check the tens. ${why}`], [r + 100, `Check the hundreds. ${why}`], [r - 100, `Check the hundreds. ${why}`], [r + 1, `Check the ones. ${why}`]);
  return nq16(level, q, r, c.filter(([o]) => o >= 0 && o !== r), `${r}. ${why}`, extra);
}
/** "Round each number to the nearest hundred, then add: 312 + 456. What is the estimate?" */
function est16(_rnd: Rnd, level: Level, a: number, b: number, op: "+" | "−"): Question {
  const [ra, rb] = [r100(a), r100(b)], e = op === "+" ? ra + rb : ra - rb, s = op === "+" ? a + b : a - b, fl = (n: number) => Math.floor(n / 100) * 100, ce = (n: number) => Math.ceil(n / 100) * 100;
  const why = `${a} rounds to ${ra} and ${b} to ${rb} (look at the tens: 5 or more rounds up). ${ra} ${op} ${rb} = ${e}.`;
  const c: [number, string][] = [[s, `That is the exact ${op === "+" ? "sum" : "difference"}, not the estimate. ${why}`], [op === "+" ? fl(a) + fl(b) : fl(a) - fl(b), `Round each number to the nearer hundred. ${why}`], [op === "+" ? ce(a) + ce(b) : ce(a) - ce(b), `Round each number to the nearer hundred. ${why}`], [e + 100, why], [e - 100, why]];
  return nq16(level, `Round each number to the nearest hundred, then ${op === "+" ? "add" : "subtract"}: ${a} ${op} ${b}. What is the estimate?`, e, c.filter(([o]) => o > 0 && o % 100 === 0 || o === s), `${e}. ${why}`);
}
/** "A digit is hidden: 4?3 + 215 = 678. Which digit is it?" (`place` 1 = tens, 0 = hundreds; in the first number) */
function hidden16(_rnd: Rnd, level: Level, a: number, b: number, op: "+" | "−", place: 0 | 1): Question {
  const r = op === "+" ? a + b : a - b, x = d16(a), h = x.map((v, i) => (i === place ? "?" : String(v))).join(""), dg = x[place], P = place === 1 ? "tens" : "hundreds";
  const why = op === "+" ? `Take ${b} back from the sum: ${r} ${M} ${b} = ${a}, so the ${P} digit is ${dg}.` : `Add back what was taken away: ${r} + ${b} = ${a}, so the ${P} digit is ${dg}.`;
  const rd = d16(r)[place], bd = d16(b)[place];
  return numQ(level, `A digit is hidden: ${h} ${op} ${b} = ${r}. Which digit is it?`, dg, [[rd, `${rd} is the ${P} digit of the ${op === "+" ? "sum" : "difference"}. ${why}`], [bd, `${bd} is the ${P} digit of ${b}. ${why}`], [dg + 1, why], [dg - 1, why], [(dg + 2) % 10, why], [(dg + 3) % 10, why], [(dg + 7) % 10, why]], `${dg}. ${why}`, { shuffle: true }, 9);
}
/** "Kai adds 425 + 263 = 688. Which subtraction checks it?" / "Which addition checks 786 − 352 = 434?" */
function inv16(rnd: Rnd, level: Level, a: number, b: number, op: "+" | "−"): Question {
  if (op === "+") {
    const s = a + b, who = pick(rnd, NAMES), why = `Take one number away from the sum: you get the other one back. ${s} ${M} ${b} = ${a}.`;
    return textQ(level, `${who} finds ${a} + ${b} = ${s}. Which subtraction checks it?`, `${s} ${M} ${b} = ${a}`, [[`${s} ${M} ${b} = ${a + 10}`, `It is false: ${s} ${M} ${b} = ${a}. ${why}`], [`${Math.max(a, b)} ${M} ${Math.min(a, b)} = ${Math.abs(a - b)}`, `Start from the sum, ${s}. ${why}`], [`${s} ${M} ${a} = ${b + 100}`, `It is false: ${s} ${M} ${a} = ${b}. ${why}`]], `${s} ${M} ${b} = ${a}. ${why}`);
  }
  const r = a - b, why = `Add what is left and what was taken away: you get the start back. ${r} + ${b} = ${a}.`;
  return textQ(level, `Which addition checks ${a} ${M} ${b} = ${r}?`, `${r} + ${b} = ${a}`, [[`${r} + ${b} = ${a + 10}`, `It is false: ${r} + ${b} = ${a}. ${why}`], [`${r} + ${b} = ${a - 10}`, `It is false: ${r} + ${b} = ${a}. ${why}`], r === b ? [`${a} + ${b} = ${a + b}`, `Start from what is left, ${r}, not from ${a}. ${why}`] : [`${b} + ${b} = ${2 * b}`, `Use what is left, ${r}, and what was taken, ${b}. ${why}`]], `${r} + ${b} = ${a}. ${why}`);
}
/** Three numbers to add (`reg`: no new ten anywhere, or some). */
function three16(rnd: Rnd, level: Level, reg: boolean): Question {
  const [a, b, c] = re9(() => { const a = n16(rnd, 201, 499), b = n16(rnd, 201, 399), c = n16(rnd, 101, 299), x = [a, b, c].map(d16); const o = x.reduce((t, d) => t + d[2], 0), tn = x.reduce((t, d) => t + d[1], 0) + Math.floor(o / 10);
    return a + b + c <= 999 && (reg ? o >= 10 || tn >= 10 : o < 10 && tn < 10) ? [a, b, c] : undefined; });
  const s = a + b + c, why = `${a} + ${b} = ${a + b}, then ${a + b} + ${c} = ${s}.`;
  return nq16(level, `What is ${a} + ${b} + ${c}?`, s, [[a + b, `Add the third number too. ${why}`], [s - 10, `Check the tens. ${why}`], [s + 10, `Check the tens. ${why}`], [s - 100, `Check the hundreds. ${why}`], [s + 100, `Check the hundreds. ${why}`]], `${s}. ${why}`);
}
/** Two-step stories. */
function add2St16(rnd: Rnd, level: Level, reg: "none" | "ten" | "both"): Question {
  const [a, b, c] = re9(() => { const a = n16(rnd, 201, 499), b = n16(rnd, 101, 299), c = n16(rnd, 101, 299); return addOk16(a, b, reg === "none" ? "none" : "ten") && addOk16(a + b, c, reg === "both" ? "ten" : "none") && a + b + c <= 999 ? [a, b, c] : undefined; });
  const s = a + b + c, why = `${a} + ${b} = ${a + b}, then ${a + b} + ${c} = ${s}.`;
  return nq16(level, `A shop has ${a} red beads and ${b} blue beads. Then it gets ${c} more beads. How many beads does the shop have now?`, s, [[a + b, `The ${c} new beads count too. ${why}`], [b + c, `The ${a} red beads count too. ${why}`], [s - 10, `Check the tens. ${why}`], [s + 10, `Check the tens. ${why}`]], `${s}. ${why}`);
}
function sub2St16(rnd: Rnd, level: Level, reg: boolean): Question {
  const [a, b, c] = re9(() => { const a = n16(rnd, 601, 989), b = n16(rnd, 101, 299), c = n16(rnd, 101, 299); return subOk16(a, b, reg ? "ten" : "none") && a - b - c >= 100 && (reg ? !subOk16(a - b, c, "none") || !subOk16(a, b, "none") : subOk16(a - b, c, "none")) ? [a, b, c] : undefined; });
  const r = a - b - c, why = `${a} ${M} ${b} = ${a - b}, then ${a - b} ${M} ${c} = ${r}.`;
  return nq16(level, `A school has ${a} books. It gives away ${b} books, then ${c} more books. How many books are left?`, r, [[a - b, `The second ${c} books go too. ${why}`], [a - c, `The first ${b} books go too. ${why}`], [r + 10, `Check the tens. ${why}`], [r - 10, `Check the tens. ${why}`]], `${r}. ${why}`);
}
/** "Mount A is 875 meters high and Mount B 432 meters. How much higher is Mount A?" */
function subCmp16(rnd: Rnd, level: Level, reg: "none" | "ten" | "both"): Question {
  const [a, b] = pairSub16(rnd, reg), r = a - b, why = `Compare: ${a} ${M} ${b} = ${r}.`;
  return nq16(level, `One hill is ${a} meters high and another hill is ${b} meters high. How many meters higher is the first hill?`, r, [[a + b <= 999 ? a + b : r + 100, `Compare; do not add. ${why}`], [r + 10, `Check the tens. ${why}`], [r - 10, `Check the tens. ${why}`], [r + 100, `Check the hundreds. ${why}`]], `${r}. ${why}`);
}
/** "What is 603 − 248?" (a zero in the tens: break a hundred to get tens) */
function zero16(rnd: Rnd, level: Level): Question {
  const [a, b] = re9(() => { const a = 100 * int(rnd, 4, 9) + int(rnd, 1, 8), b = n16(rnd, 121, 399); return a % 10 < b % 10 && a - b >= 100 ? [a, b] : undefined; });
  return subQ16(rnd, level, a, b, `What is ${a} ${M} ${b}? The first number has 0 tens.`);
}

const COLQ16 = "Work in columns, ones first. What number goes in the box?";
const col16 = (a: number, b: number, op: "+" | "−"): CountPic => ({ kind: "col", nums: [a, b], below: ["?"], ...(op === "−" ? { op: "−" as const } : {}) });

// ---- 16-9 and 16-10: equal parts and fractions ----
/** Unequal strips and angles for sixths and eighths. */
const UNEQ16: Record<number, number[][]> = { 6: [[0.1, 0.2, 0.15, 0.2, 0.15, 0.2], [0.25, 0.1, 0.15, 0.2, 0.1, 0.2]], 8: [[0.1, 0.15, 0.1, 0.15, 0.1, 0.15, 0.1, 0.15], [0.2, 0.1, 0.1, 0.15, 0.1, 0.1, 0.15, 0.1]] };
const ANG16: Record<number, number[]> = { 6: [40, 80, 50, 70, 45, 75], 8: [30, 60, 35, 55, 30, 60, 35, 55] };
/** A grid of c × r equal cells in a rectangle (each cell 2 × 2). */
const grid16 = (c: number, r: number): Share => ({ shape: "rect", w: 2 * c, h: 2 * r, parts: Array.from({ length: c * r }, (_, i) => { const x = 2 * (i % c), y = 2 * Math.floor(i / c); return [[x, y], [x + 2, y], [x + 2, y + 2], [x, y + 2]] as P13; }) });
/** A shape cut into n parts (2, 3, 4, 6 or 8), equal or not: strips, a grid or a circle. */
function cut16(rnd: Rnd, n: number, fair: boolean): Share {
  if (n <= 4) return cut13(rnd, n, fair);
  const f = pick(rnd, ["strip", "grid", "circle"]);
  if (f === "circle") return { shape: "circle", parts: sect13(fair ? many(n, 360 / n) : shuffled(rnd, ANG16[n])) };
  if (f === "grid" && fair) return n === 6 ? (rnd() < 0.5 ? grid16(3, 2) : grid16(2, 3)) : grid16(4, 2);
  const [w, h] = n === 6 ? [6, 4] : [8, 4];
  return { shape: "rect", w, h, parts: strips13(w, h, fair ? many(n, 1 / n) : pick(rnd, UNEQ16[n]), true) };
}
const FR16: Record<number, [string, string]> = { 2: ["half", "halves"], 3: ["third", "thirds"], 4: ["fourth", "fourths"], 6: ["sixth", "sixths"], 8: ["eighth", "eighths"] };
const f16 = (k: number, n: number) => `${k}/${n}`;
const shade16 = (rnd: Rnd, s: Share, k: number): Share => sh13(s, shuffled(rnd, Array.from({ length: s.parts.length }, (_, i) => i)).slice(0, k));
/** "Into how many equal parts is this shape cut?" */
function nParts16(rnd: Rnd, level: Level): Question {
  const n = pick(rnd, [6, 8]), s = cut16(rnd, n, true), why = `Count every part once: ${n} parts, all the same size.`;
  return nq16(level, "Into how many equal parts is this shape cut?", n, [[n - 1, `One part was not counted. ${why}`], [n / 2, `Count both halves of the shape. ${why}`], [n + 1, why], [n + 2, why]], `${n}. ${why}`, { pic: shareP13(s) });
}
/** "This shape is cut into equal parts. What are the parts called?" */
function nameParts16(rnd: Rnd, level: Level): Question {
  const n = pick(rnd, [6, 8]), s = cut16(rnd, n, true), r = FR16[n][1], why = `${n} equal parts are called ${r}: each part is one ${FR16[n][0]}.`;
  return textQ(level, "This shape is cut into equal parts. What are the parts called?", r, [6, 8, 4, 3].filter((m) => m !== n).map((m) => [FR16[m][1], `${cap(FR16[m][1])} are ${m} equal parts; count the parts. ${why}`]), `${r}. ${why}`, { pic: shareP13(s) });
}
/** "Which shape is cut into eighths?" */
function pickParts16(rnd: Rnd, level: Level): Question {
  const n = pick(rnd, [6, 8]), m = n === 6 ? 8 : 6;
  return pickShare13(rnd, level, `Which shape is cut into ${FR16[n][1]}?`, cut16(rnd, n, true), `It has ${n} parts, all the same size: ${FR16[n][1]}.`,
    shuffled(rnd, [[cut16(rnd, n, false), `It has ${n} parts, but they are not the same size.`], [cut16(rnd, m, true), `It has ${m} equal parts: ${FR16[m][1]}.`], [cut16(rnd, 4, true), "It has 4 equal parts: fourths."]] as [Share, string][]));
}
/** "Is this shape cut into equal parts?" */
function isEqual16(rnd: Rnd, level: Level): Question {
  const n = pick(rnd, [6, 8]), fair = rnd() < 0.5, s = cut16(rnd, n, fair), Y = (m: number) => `Yes, ${FR16[m][1]}`, NO = "No, not equal";
  const why = fair ? `${n} parts, all the same size: ${FR16[n][1]}.` : `Its ${n} parts are not the same size, so they are not ${FR16[n][1]}.`, r = fair ? Y(n) : NO;
  return textQ(level, "Is this shape cut into equal parts?", r, [NO, Y(n), Y(n === 6 ? 8 : 6), Y(4)].filter((o) => o !== r).map((o) => [o, `Count the parts and compare their sizes. ${why}`]), `${r}. ${why}`, { pic: shareP13(s) });
}
/** "A rectangle is cut into 8 equal parts. How many of them make half of it?" */
function halfOf16(rnd: Rnd, level: Level): Question {
  const n = pick(rnd, [6, 8]), s = cut16(rnd, n, true), r = n / 2, why = `Half is 1 of 2 equal parts: ${n} parts in 2 equal groups is ${r} and ${r}.`;
  return nq16(level, `This shape is cut into ${n} equal parts. How many of the parts make one half of it?`, r, [[2, `2 halves make the whole; count the parts in one half. ${why}`], [n, `That is the whole shape. ${why}`], [r + 1, why], [r - 1, why]], `${r}. ${why}`, { pic: shareP13(s) });
}
/** "Mei cuts a cake into 6 equal parts. 3 friends share all of it equally. How many parts does each friend get?" */
function shareParts16(rnd: Rnd, level: Level): Question {
  const [n, f] = pick(rnd, [[6, 2], [6, 3], [8, 2], [8, 4]] as [number, number][]), who = pick(rnd, NAMES), t = pick(rnd, ["cake", "pizza", "pie"]), r = n / f, why = `${n} parts shared equally by ${f} friends: ${n} ${D} ${f} = ${r}, because ${f} ${X} ${r} = ${n}.`;
  return nq16(level, `${who} cuts a ${t} into ${n} equal parts. ${f} friends share all of it equally. How many parts does each friend get?`, r, [[n, `That is the whole ${t}. ${why}`], [f, `${f} is the number of friends. ${why}`], [n - f, `Share; do not take away. ${why}`], [r + 1, why], [1, why]], `${r}. ${why}`);
}
/** "What fraction of the shape is shaded?" (one part) */
function unitOf16(rnd: Rnd, level: Level, ns: number[]): Question {
  const n = pick(rnd, ns), s = shade16(rnd, cut16(rnd, n, true), 1), r = f16(1, n), why = `${n} equal parts, 1 shaded: ${r}. The bottom number is how many equal parts.`;
  return textQ(level, "What fraction of the shape is shaded?", r, [[f16(1, n - 1), `${n - 1} parts are not shaded; count all ${n}. ${why}`], [f16(1, n + 1), `Count the parts again. ${why}`], [f16(n, 1), `The 1 shaded part goes on top. ${why}`], [f16(1, n + 2), `Count the parts again. ${why}`]].filter(([o]) => o !== "1/1"), `${r}. ${why}`, { pic: shareP13(s) });
}
/** "What does 1/4 mean?" */
function unitMeans16(rnd: Rnd, level: Level): Question {
  const n = pick(rnd, [3, 4, 6, 8]), F = (a: number, b: number, eq = true) => `${a} of ${b} ${eq ? "equal parts" : "parts, any size"}`, why = `1/${n} is 1 of ${n} equal parts of a whole: the top number is the part, the bottom number how many equal parts.`;
  return textQ(level, `What does 1/${n} mean?`, F(1, n), [[F(1, n, false), `The parts must be equal. ${why}`], [F(n, n), `${n} of ${n} parts is the whole. ${why}`], [F(1, n + 1), `The bottom number is ${n}. ${why}`]], `${F(1, n)}. ${why}`);
}
/** "Which shape has 1/3 shaded?" */
function unitPick16(rnd: Rnd, level: Level): Question {
  const n = pick(rnd, [3, 4, 6, 8]), m = n === 3 ? 4 : n === 4 ? 3 : n === 6 ? 8 : 6, r = f16(1, n);
  return pickShare13(rnd, level, `Which shape has ${r} shaded?`, shade16(rnd, cut16(rnd, n, true), 1), `${n} equal parts and 1 shaded: ${r}.`,
    shuffled(rnd, [[shade16(rnd, cut16(rnd, n, false), 1), `It has ${n} parts, but they are not equal.`], [shade16(rnd, cut16(rnd, m, true), 1), `It shows 1/${m}: ${m} equal parts.`], [shade16(rnd, cut16(rnd, n, true), 2), `It has 2 parts shaded: ${f16(2, n)}.`]] as [Share, string][]));
}
/** "Which fraction is the greatest: 1/4, 1/8, 1/3 or 1/6?" */
function unitCmp16(rnd: Rnd, level: Level): Question {
  const most = rnd() < 0.5, ns = shuffled(rnd, [2, 3, 4, 6, 8]).slice(0, 4), r = most ? Math.min(...ns) : Math.max(...ns), why = `The same whole cut into more equal parts gives smaller parts: 1/${Math.min(...ns)} is the biggest part and 1/${Math.max(...ns)} the smallest.`;
  return textQ(level, `Which fraction is the ${most ? "greatest" : "least"}: ${ns.map((n) => f16(1, n)).join(", ")}?`, f16(1, r), ns.filter((n) => n !== r).map((n) => [f16(1, n), `A bigger bottom number means ${most ? "smaller" : "bigger"} parts. ${why}`]), `${f16(1, r)}. ${why}`);
}
/** "How many 1/8 parts make 1/2 of the same shape?" */
function unitMake16(rnd: Rnd, level: Level): Question {
  const [n, m] = pick(rnd, [[8, 2], [6, 2], [8, 4], [6, 3]] as [number, number][]), r = n / m, why = `The whole is ${n} parts of 1/${n}. In ${m} equal groups, each group has ${r}: ${r} parts of 1/${n} make 1/${m}.`;
  return nq16(level, `How many 1/${n} parts make 1/${m} of the same shape?`, r, [[m, `${m} is the bottom number of 1/${m}. ${why}`], [n, `${n} parts make the whole. ${why}`], [n - m, why], [r + 1, why], [r - 1, why]], `${r}. ${why}`, { pic: shareP13(cut16(rnd, n, true)) });
}
/** "What fraction of the shape is shaded?" / "… NOT shaded?" (k of n) */
function fracOf16(rnd: Rnd, level: Level, ns: number[], not: boolean): Question {
  const n = pick(rnd, ns), k = re9(() => { const k = int(rnd, 2, n - 1); return 2 * k !== n || n === 3 ? k : undefined; }), s = shade16(rnd, cut16(rnd, n, true), k), a = not ? n - k : k, r = f16(a, n);
  const why = `${n} equal parts, ${k} shaded and ${n - k} not shaded: ${r} ${not ? "is not shaded" : "is shaded"}.`;
  return textQ(level, `What fraction of the shape is ${not ? "NOT " : ""}shaded?`, r, [[f16(n - a, n), `That is the part that is ${not ? "" : "NOT "}shaded. ${why}`], [f16(n, a), `The top number is the parts you count, the bottom one all the parts. ${why}`], [f16(a, n - a), `The bottom number is every part, ${n}. ${why}`], [f16(a, n + 1), why]].filter(([o]) => o !== r), `${r}. ${why}`, { pic: shareP13(s) });
}
/** "Which fraction means 3 of 8 equal parts?" */
function fracMeans16(rnd: Rnd, level: Level): Question {
  const n = pick(rnd, [6, 8]), k = re9(() => { const k = int(rnd, 2, n - 1); return 2 * k !== n ? k : undefined; }), r = f16(k, n), why = `The top number is the parts you count, ${k}; the bottom number is all the equal parts, ${n}.`;
  return textQ(level, `Which fraction means ${k} of ${n} equal parts?`, r, [[f16(n, k), `The numbers are swapped. ${why}`], [f16(k, n - k), `The bottom number is all the parts. ${why}`], [f16(n - k, n), `That is the other ${n - k} parts. ${why}`]], `${r}. ${why}`);
}
/** "3/8 of the shape is shaded. How many more eighths must be shaded to make 7/8?" */
function fracMore16(rnd: Rnd, level: Level): Question {
  const n = pick(rnd, [6, 8]), k = int(rnd, 1, n - 3), m = int(rnd, k + 2, n - 1), s = shade16(rnd, cut16(rnd, n, true), k), r = m - k, why = `${f16(k, n)} is ${k} parts; ${f16(m, n)} is ${m} parts: ${m} ${M} ${k} = ${r} more.`;
  return nq16(level, `${f16(k, n)} of the shape is shaded. How many more ${FR16[n][1]} must be shaded to make ${f16(m, n)}?`, r, [[m, `${m} is how many in all; ${k} are shaded already. ${why}`], [n - k, `That shades the whole shape. ${why}`], [k + m, `Do not add; ${k} are shaded already. ${why}`], [r + 1, why], [r - 1, why]], `${r}. ${why}`, { pic: shareP13(s) });
}
/** "Kai eats 3/8 of a pizza. Lea eats 2/8 of it. What fraction of the pizza is left?" */
function fracLeft16(rnd: Rnd, level: Level): Question {
  const n = pick(rnd, [6, 8]), [p, q] = shuffled(rnd, NAMES).slice(0, 2), [a, b] = re9(() => { const a = int(rnd, 1, n - 3), b = int(rnd, 1, n - 1 - a); return n - a - b >= 1 && a !== b && n - a - b !== a + b ? [a, b] : undefined; }), r = n - a - b, t = pick(rnd, ["pizza", "cake", "pie"]);
  const why = `${p} and ${q} eat ${a} + ${b} = ${a + b} of the ${n} parts; ${n} ${M} ${a + b} = ${r} parts are left: ${f16(r, n)}.`;
  return textQ(level, `A ${t} is cut into ${n} equal parts. ${p} eats ${f16(a, n)} of it and ${q} eats ${f16(b, n)}. What fraction of the ${t} is left?`, f16(r, n), [[f16(a + b, n), `That is the part they eat. ${why}`], [f16(r, n + 1), `The bottom number stays ${n}: all the parts. ${why}`], [f16(n - a, n), `${q}'s part is eaten too. ${why}`], [f16(n - b, n), `${p}'s part is eaten too. ${why}`]].filter(([o]) => o !== f16(r, n)), `${f16(r, n)}. ${why}`);
}
/** "Which shape shows 2/3 shaded?" (`not`: k/n NOT shaded) */
function fracPick16(rnd: Rnd, level: Level, n: number, not = false): Question {
  const k = re9(() => { const k = int(rnd, 2, n - 1); return 2 * k !== n || n === 3 ? k : undefined; }), m = n === 3 ? 4 : n === 4 ? 3 : n === 6 ? 8 : 6, sh = not ? n - k : k, r = f16(k, n);
  const wr: [Share, string][] = [[shade16(rnd, cut16(rnd, n, true), n - sh), not ? `It has ${f16(k, n)} shaded, not ${f16(n - k, n)}.` : `It has ${f16(n - k, n)} shaded: that is the part NOT shaded.`],
    [shade16(rnd, cut16(rnd, n, false), sh), `It has ${n} parts, but they are not equal.`], [shade16(rnd, cut16(rnd, m, true), Math.min(sh, m - 1)), `It is cut into ${m} parts: ${FR16[m][1]}, not ${FR16[n][1]}.`]];
  return pickShare13(rnd, level, `Which shape has ${r} ${not ? "NOT " : ""}shaded?`, shade16(rnd, cut16(rnd, n, true), sh), `${n} equal parts with ${sh} shaded: ${not ? `${n - sh} of ${n} are not shaded, ${r}` : r}.`, shuffled(rnd, wr));
}
/** "Which shape does NOT show 1/3 shaded?" (the fair ones cut in different ways) */
function fracNot16(rnd: Rnd, level: Level): Question {
  const n = pick(rnd, [3, 4]) as 3 | 4, k = n === 3 ? pick(rnd, [1, 2]) : pick(rnd, [1, 2, 3]), r = f16(k, n), ok = shuffled(rnd, [0, 1, 2, 3]).slice(0, 3);
  const bad = shade16(rnd, way13(rnd, n, false), k);
  const right = (i: number): [Share, string] => [shade16(rnd, way13(rnd, n, true, i), k), `It shows ${r}: ${n} equal parts, ${k} shaded, though they are cut in a different way.`];
  return pickShare13(rnd, level, `Which shape does NOT show ${r} shaded?`, bad, `Its ${n} parts are not the same size, so ${k} of them is not ${r}.`, ok.map(right));
}

const T16 = {
  // 16-1
  relate: (rnd: Rnd): Question[] => six((i, level) => [() => relSent16(rnd, level, ...kn16(rnd, [2, 4], [2, 5])), () => means16(rnd, level), () => addFor16(rnd, level), () => canMul16(rnd, level), () => oneMore16(rnd, level), () => blankMul16(rnd, level)][i]()),
  addG: (rnd: Rnd): Question[] => six((i, level) => [() => grpAdd16(rnd, level, ...kn16(rnd, [3, 4], [2, 5], 20)), () => grpAll16(rnd, level, ...kn16(rnd, [3, 5], [2, 5], 25)), () => grpSize16(rnd, level), () => grpClaim16(rnd, level), () => howMany16(rnd, level), () => twoKinds16(rnd, level)][i]()),
  storyG: (rnd: Rnd): Question[] => six((i, level) => [() => stAll16(rnd, level, ...kn16(rnd, [2, 4], [3, 6])), () => stAdd16(rnd, level), () => stHowMany16(rnd, level), () => stPlus16(rnd, level), () => stCmp16(rnd, level), () => stLeft16(rnd, level)][i]()),
  mulG: (rnd: Rnd): Question[] => six((i, level) => [() => mulSent16(rnd, level, ...kn16(rnd, [2, 4], [2, 5])), () => mulFor16(rnd, level), () => mulVal16(rnd, level, ...kn16(rnd, [3, 5], [3, 6])), () => mulTrue16(rnd, level), () => mulStory16(rnd, level), () => mulBlank16(rnd, level)][i]()),
  // 16-2
  mulA: (rnd: Rnd): Question[] => six((i, level) => [() => arrSent16(rnd, level, ...kn16(rnd, [2, 4], [3, 6])), () => arrVal16(rnd, level, ...kn16(rnd, [2, 4], [3, 6])), () => turn16(rnd, level), () => arrPick16(rnd, level), () => arrCover16(rnd, level), () => swapBlank16(rnd, level)][i]()),
  storyA: (rnd: Rnd): Question[] => six((i, level) => [() => aStAll16(rnd, level, ...kn16(rnd, [2, 4], [3, 6])), () => aStAdd16(rnd, level), () => aStRows16(rnd, level), () => aStSeat16(rnd, level), () => aStCmp16(rnd, level), () => aStGrow16(rnd, level)][i]()),
  // 16-3
  eachG: (rnd: Rnd): Question[] => six((i, level) => [() => eachPic16(rnd, level, ...kn16(rnd, [2, 4], [2, 5])), () => eachDiv16(rnd, level, ...kn16(rnd, [2, 4], [3, 5])), () => eachStory16(rnd, level, ...kn16(rnd, [3, 5], [3, 6])), () => eachPick16(rnd, level), () => eachStory16(rnd, level, ...kn16(rnd, [5, 8], [5, 8], 64)), () => eachTwo16(rnd, level)][i]()),
  divS: (rnd: Rnd): Question[] => six((i, level) => [() => divSent16(rnd, level, ...kn16(rnd, [2, 4], [2, 5])), () => divBlank16(rnd, level, ...kn16(rnd, [2, 4], [3, 5])), () => divStory16(rnd, level), () => divHelp16(rnd, level), () => divWhole16(rnd, level), () => divNot16(rnd, level)][i]()),
  // 16-4
  numG: (rnd: Rnd): Question[] => six((i, level) => [() => grpCount16(rnd, level, ...kn16(rnd, [2, 4], [2, 5]), false), () => grpCount16(rnd, level, ...kn16(rnd, [3, 4], [3, 5]), true), () => grpStory16(rnd, level), () => grpSkip16(rnd, level), () => grpSent16(rnd, level), () => grpTwo16(rnd, level)][i]()),
  repSub: (rnd: Rnd): Question[] => six((i, level) => [() => jumpsBack16(rnd, level, ...kn16(rnd, [3, 5], [3, 5], 25)), () => subPick16(rnd, level), () => subDiv16(rnd, level), () => subAgain16(rnd, level, ...kn16(rnd, [4, 6], [3, 6], 36)), () => subAgain16(rnd, level, ...kn16(rnd, [6, 8], [6, 8], 64)), () => subMore16(rnd, level)][i]()),
  sep: (rnd: Rnd): Question[] => six((i, level) => [() => sepPick16(rnd, level), () => sepTwo16(rnd, level), () => sepAsk16(rnd, level), () => sepWhich16(rnd, level), () => sepTwice16(rnd, level), () => sepSize16(rnd, level)][i]()),
  // 16-5 to 16-8
  addNo: (rnd: Rnd): Question[] => six((i, level) => [
    () => { const [a, b] = pairAdd16(rnd, "none"); return addQ16(rnd, level, a, b, COLQ16, { pic: col16(a, b, "+") }); }, () => est16(rnd, level, ...pairAdd16(rnd, "none"), "+"),
    () => three16(rnd, level, false), () => hidden16(rnd, level, ...pairAdd16(rnd, "none"), "+", 1),
    () => inv16(rnd, level, ...pairAdd16(rnd, "none"), "+"), () => add2St16(rnd, level, "none")][i]()),
  addR: (rnd: Rnd): Question[] => six((i, level) => [
    () => { const [a, b] = pairAdd16(rnd, "ten"); return addQ16(rnd, level, a, b, COLQ16, { pic: col16(a, b, "+") }); }, () => est16(rnd, level, ...pairAdd16(rnd, "ten"), "+"),
    () => { const [a, b] = pairAdd16(rnd, "both"); return addQ16(rnd, level, a, b, `What is ${a} + ${b}?`); }, () => three16(rnd, level, true),
    () => hidden16(rnd, level, ...pairAdd16(rnd, "both"), "+", 1), () => add2St16(rnd, level, "both")][i]()),
  subNo: (rnd: Rnd): Question[] => six((i, level) => [
    () => { const [a, b] = pairSub16(rnd, "none"); return subQ16(rnd, level, a, b, COLQ16, { pic: col16(a, b, "−") }); }, () => est16(rnd, level, ...pairSub16(rnd, "none"), "−"),
    () => inv16(rnd, level, ...pairSub16(rnd, "none"), "−"), () => hidden16(rnd, level, ...pairSub16(rnd, "none"), "−", 1),
    () => sub2St16(rnd, level, false), () => subCmp16(rnd, level, "none")][i]()),
  subR: (rnd: Rnd): Question[] => six((i, level) => [
    () => { const [a, b] = pairSub16(rnd, "ten"); return subQ16(rnd, level, a, b, COLQ16, { pic: col16(a, b, "−") }); }, () => est16(rnd, level, ...pairSub16(rnd, "ten"), "−"),
    () => { const [a, b] = pairSub16(rnd, "both"); return subQ16(rnd, level, a, b, `What is ${a} ${M} ${b}?`); }, () => zero16(rnd, level),
    () => hidden16(rnd, level, ...pairSub16(rnd, "both"), "−", 1), () => sub2St16(rnd, level, true)][i]()),
  // 16-9
  parts: (rnd: Rnd): Question[] => six((i, level) => [nParts16, nameParts16, pickParts16, isEqual16, halfOf16, shareParts16][i](rnd, level)),
  unit: (rnd: Rnd): Question[] => six((i, level) => [() => unitOf16(rnd, level, [2, 3, 4]), () => unitMeans16(rnd, level), () => unitOf16(rnd, level, [6, 8]), () => unitPick16(rnd, level), () => unitCmp16(rnd, level), () => unitMake16(rnd, level)][i]()),
  // 16-10
  frac: (rnd: Rnd): Question[] => six((i, level) => [() => fracOf16(rnd, level, [3, 4], false), () => fracOf16(rnd, level, [3, 4], true), () => fracOf16(rnd, level, [6, 8], false), () => fracMeans16(rnd, level), () => fracMore16(rnd, level), () => fracLeft16(rnd, level)][i]()),
  which: (rnd: Rnd): Question[] => six((i, level) => [() => fracPick16(rnd, level, 3), () => fracPick16(rnd, level, 4), () => fracPick16(rnd, level, 6), () => fracPick16(rnd, level, pick(rnd, [6, 8]), true), () => fracNot16(rnd, level), () => fracPick16(rnd, level, 8)][i]()),
};

// ---- Topic 16 introductions (groups of 9 and 11, arrays of 12, three-digit numbers with 1 hundred, fifths and tenths:
// never a question's numbers) ----
const EQG16I: IntroPart = { heading: "Equal groups", text: "Equal groups have the same number in each group. To find how many in all, add that number once for each group: this is repeated addition. Multiplication is a short way to write it: 4 × 9 means 4 groups of 9. The first number tells how many groups, the second how many in each. × is read \"times\"." };
const MORE16I: IntroPart = { heading: "Groups that change", text: "One group more adds the number in one group; one group less takes it away. A blank before × is how many groups: count how many times the number is added. Groups that are not equal have no multiplication: add them one by one." };
const ADDS16I: IntroPart = { heading: "Addition sentences", text: "Write the number in one group once for each group, + between them, then = and the total. Check: count the groups, then count by that number. Two kinds of groups: write each kind, then add them all. How many groups: count by the number until you reach the total." };
const STG16I: IntroPart = { heading: "Equal-group stories", text: "Find the number of groups and the number in each. Add the number in each group once for each group. How many groups: count by the number in each until you reach the total. Then a second step: add more, take some away, or compare two totals." };
const MUL16I: IntroPart = { heading: "Multiplication sentences", text: "4 × 9 = 36 says 4 groups of 9 make 36. Write the number of groups, ×, the number in each group, = and the total. Adding the same number again and again is a multiplication: count how many times it is added. A blank for the groups: count by the number in each until you reach the total." };
const ARR16I: IntroPart = { heading: "Arrays", text: "An array has equal rows: the rows are the groups. 2 rows of 12 is 2 × 12. Turn the array and the rows become columns: 12 rows of 2, 12 × 2, with the same things. So the order of the two numbers does not change the total. Rows under a card count too: use the number of rows you are told." };
const AST16I: IntroPart = { heading: "Array stories", text: "Find the rows and how many are in each row. Add the row once for each row. How many rows: count by the row until you reach the total. Then a second step: some are empty, each row grows, or two arrays are compared." };
const SHR16I: IntroPart = { heading: "Sharing equally", text: "Division shares a number into equal groups. 36 ÷ 4 means 36 shared equally into 4 groups: give one to each group again and again, then count one group. Check with multiplication: 4 groups of 9 make 36, so 36 ÷ 4 = 9. ÷ is read \"divided by\". Two steps: find the total first, then share it." };
const DVS16I: IntroPart = { heading: "Division sentences", text: "Write the total, ÷, the number of groups, = and how many in each. Every division has a multiplication that checks it. A blank for the total: multiply the groups by how many are in each. A sentence is true only if its multiplication check works." };
const GRP16I: IntroPart = { heading: "How many groups?", text: "Division also finds how many groups. 36 ÷ 9 asks: how many groups of 9 are in 36? Count by 9s to 36: 9, 18, 27, 36, that is 4 groups. Check: 4 × 9 = 36. Two steps: find the total first, then make the groups." };
const REP16I: IntroPart = { heading: "Repeated subtraction", text: "Take the same number away again and again until you reach 0. Each time is one group, so the number of times is the answer of the division. On a number line each jump back is one group: count the jumps, not the stops. Part of the way done: count the times still needed from where you are." };
const SEP16I: IntroPart = { heading: "Separating into equal groups", text: "Every group gets the same number and none is left over. Groups of a size: count by that size; if you land on the number, none is left over. 2 equal groups: the number must be even. Separating again: share each group the same way." };
const PS16I: IntroPart = { heading: "Partial sums", text: "Add the hundreds, the tens and the ones, then put the three parts together. With no new ten or hundred, each place is the sum of its digits. Three numbers: add two, then the third. A hidden digit: take the other number back from the sum." };
const EST16I: IntroPart = { heading: "Estimate and check", text: "To estimate, round each number to the nearest hundred: look at the tens, 5 or more rounds up. Then add or subtract the hundreds. The exact answer should be near the estimate. To check a sum, take one number back: the other comes back. To check a difference, add what is left and what was taken." };
const RG16I: IntroPart = { heading: "Regrouping to add", text: "When the ones make 10 or more, write the ones and carry a new ten to the tens. When the tens make 10 or more, carry a new hundred. Add each new ten or hundred to its place: forgetting it makes the sum 10 or 100 too small." };
const PD16I: IntroPart = { heading: "Partial differences", text: "Take the hundreds from the hundreds, the tens from the tens and the ones from the ones. With no broken ten or hundred, every top digit is the bigger one. Two steps: take away one number, then the next." };
const BRK16I: IntroPart = { heading: "Regrouping to subtract", text: "When a top digit is too small, break a ten into 10 ones, or a hundred into 10 tens. With 0 tens, break a hundred first, then a ten. Never take the smaller digit from the bigger one just to get past it. A hidden digit: add back what was taken away." };
const EQP16I: IntroPart = { heading: "Equal parts", text: "Equal parts are the same size. A whole cut into 6 equal parts is cut into sixths; into 8 equal parts, eighths. Count the parts, not the cut lines. Parts that are not the same size are not sixths or eighths. Half of a shape is 2 equal groups of its parts. Sharing all the parts: divide them by the number of people." };
const UF16I: IntroPart = { heading: "Unit fractions", text: "A unit fraction is 1 equal part of a whole: 1/5 is 1 of 5 equal parts. The top number counts the parts you take; the bottom number tells how many equal parts make the whole. The more equal parts, the smaller each part. Two parts of 1/10 make 1/5 of the same whole." };
const FR16I: IntroPart = { heading: "Fractions", text: "A fraction names equal parts of a whole. 3/5 means 3 of 5 equal parts: the top number counts the shaded parts, the bottom number all the equal parts. The parts NOT shaded are the rest. To reach a bigger fraction of the same whole, count the parts still needed; parts eaten are taken from the whole." };
const PICKF16I: IntroPart = { heading: "Choosing a shape", text: "Check each shape: count all its parts (the bottom number), make sure they are equal, then count the shaded parts (the top number). Equal parts can be cut in different ways: strips, squares or triangles. NOT shaded: count the white parts." };

const T16I = {
  relate: [EQG16I, MORE16I, ex("4 groups of 9: 9 + 9 + 9 + 9 = 36, so **4 × 9 = 36**. One more group: 36 and 9 more, so **5 groups of 9 make 45**.")],
  addG: [EQG16I, ADDS16I, ex("3 trays of 9 and 2 trays of 11: 9 + 9 + 9 + 11 + 11 = **49 in all**.")],
  storyG: [STG16I, ex("6 boxes of 9 pens: 9, 18, 27, 36, 45, 54, so **54 pens**. Then 11 pens are given away: **43 pens are left**.")],
  mulG: [MUL16I, ex("9 + 9 + 9 + 9 + 9 adds 9 five times: **5 × 9 = 45**.")],
  mulA: [ARR16I, ex("An array of 2 rows of 12 shows **2 × 12 = 24**; turned around, it shows **12 × 2 = 24**.")],
  storyA: [AST16I, ex("A hall has 9 rows of 9 seats: 9, 18, 27 … **81 seats**. If each row gets 1 more seat, it is 9 rows of 10: **90 seats**.")],
  eachG: [SHR16I, ex("45 mooncakes on 5 trays, the same on each: 5 × 9 = 45, so **9 mooncakes on each tray**.")],
  divS: [SHR16I, DVS16I, ex("4 trays share 36 buns: **36 ÷ 4 = 9**, because 4 × 9 = 36.")],
  numG: [GRP16I, ex("36 children, 9 in each car: 9, 18, 27, 36, so **4 cars**.")],
  repSub: [REP16I, ex("44 − 11 − 11 − 11 − 11 = 0: 11 is taken away 4 times, so **44 ÷ 11 = 4**.")],
  sep: [SEP16I, ex("40 shells in groups of 10: 10, 20, 30, 40, so **4 groups, none left over**. With 41 shells, **1 is left over**.")],
  addNo: [PS16I, EST16I, ex("142 and 135: 200, 70 and 7 make **the sum, 277**. Estimate: 100 and 100 make 200. Check: 277 take away 135 gives 142 back.")],
  addR: [RG16I, EST16I, ex("168 and 157: the ones make 15, a new ten; the tens make 6, 5 and 1, which is 12, a new hundred; the hundreds make 1, 1 and 1: **the sum is 325**.")],
  subNo: [PD16I, EST16I, ex("Take 135 from 287: 200 take 100, 80 take 30, 7 take 5: **152 is left**. Check: 152 and 135 make 287.")],
  subR: [BRK16I, EST16I, ex("Take 168 from 305: break a hundred, then a ten. 15 ones take 8 is 7, 9 tens take 6 is 3, 2 hundreds take 1 is 1: **137 is left**.")],
  parts: [EQP16I, ex("A shape cut into 10 equal parts is cut into **tenths**. 5 of the parts make **one half**; 2 friends share them, 5 parts each.")],
  unit: [UF16I, ex("A strip cut into 5 equal parts with 1 shaded: **1/5 is shaded**. 1/5 is bigger than 1/10, because 5 parts are bigger than 10 parts of the same strip.")],
  frac: [FR16I, ex("A strip of 5 equal parts with 3 shaded: **3/5 shaded** and 2/5 not shaded. Eat 1/5 and then 2/5 more of it: **2/5 is left**.")],
  which: [FR16I, PICKF16I, ex("A circle cut into 5 equal parts with 4 shaded **shows 4/5**; with 1 shaded, 4/5 of it is NOT shaded.")],
};

/** The chapters of Topic 16, in course order. */
export const CHAPTERS: GkChapter[] = [
  C("16.1.1", T16I.relate, T16.relate),
  C("16.1.2", T16I.addG, T16.addG),
  C("16.1.3", T16I.storyG, T16.storyG),
  C("16.1.4", T16I.mulG, T16.mulG),
  C("16.2.1", T16I.mulA, T16.mulA),
  C("16.2.2", T16I.storyA, T16.storyA),
  C("16.3.1", T16I.eachG, T16.eachG),
  C("16.3.2", T16I.divS, T16.divS),
  C("16.4.1", T16I.numG, T16.numG),
  C("16.4.2", T16I.repSub, T16.repSub),
  C("16.4.3", T16I.sep, T16.sep),
  C("16.5.1", T16I.addNo, T16.addNo),
  C("16.6.1", T16I.addR, T16.addR),
  both(C("16.7.1", T16I.subNo, T16.subNo)),
  C("16.8.1", T16I.subR, T16.subR),
  C("16.9.1", T16I.parts, T16.parts),
  C("16.9.2", T16I.unit, T16.unit),
  C("16.10.1", T16I.frac, T16.frac),
  C("16.10.2", T16I.which, T16.which),
];
