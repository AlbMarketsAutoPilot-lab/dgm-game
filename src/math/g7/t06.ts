// Math mode M9, Grade 7 Topic 6
// ==== Topic 6: Use Sampling to Draw Inferences About Populations (Common Core 7.SP.A.1, 7.SP.A.2, 7.SP.B.3, 7.SP.B.4). Grade 6 Topic 8
// describes one list of numbers: mean, median, quartiles, deviations, dot plots, box plots. Topic 6 goes on: what a population and a
// sample are, which samples are random, representative or biased, and to which side a biased one leads; estimates for a population
// from a sample, a table, several samples, and from marked animals that are caught again; measures read from charts, backward and
// compared; box plots as samples of a population; two populations compared by center and by spread, the difference of the centers
// measured in interquartile ranges and in mean absolute deviations (MAD). Metric and US, each with its own numbers: 6.2.3, 6.3.1 and
// 6.4.1. Pictures: `bplot`, `dplot` (with `two`: plots A and B over the same numbers), `bars`, `freq`. ====
import { type GkChapter, int, pick, type Rnd, shuffled } from "../gk";
import type { IntroPart, Level } from "../course";
import type { DPlot } from "../../render/art-stat";
import { alt, cm, D, form, gcd, I, M, makers, NB, re, type TCand, who, X } from "./shared";
import { and, big, type Box, bx, type Cx, dots, dp, five, J, list, mad, mean, meanW, med, medW, mix, mode, other, span, srt, sum, uniq, W5 } from "../g6/t08";
import { cap, F, half, isInt, type NC, nu } from "../g6/t05";
import { type Ex, nd, pickQ, Q6, retry, some } from "./t02";

type L = number[];
const abs = Math.abs, ten = (v: number) => isInt(v * 10);
const pc = (r: Rnd, l: Level, q: string, v: number, c: NC[], why: string, ex?: Ex) => nu(r, l, q, v, c, why, { p: true, ...(ex ? { ex } : {}) });

// ======================= 6.1.1: populations and samples =======================
/** verb, things, where (new, known, another one), the rest of the sentence, others that do not belong, why not all (else: too many) */
type Sc = { v: string; n: string; p: string; pd: string; op: string; rest: string; out: string; no?: string };
const sc = (v: string, n: string, p: string, op: string, rest: string, out: string, no?: string): Sc => ({ v, n, p, pd: p.replace(/ an? /, " the "), op, rest, out, ...(no ? { no } : {}) });
const SCS = [
  sc("asks", "students", "of a school", "of another school", " which sport they like best", "teachers of the school"), sc("tests", "bulbs", "from a factory", "from another factory", " until they burn out", "workers of the factory", "bulbs"),
  sc("asks", "people", "of a town", "of another town", " if they want a new pool", "shops in the town"), sc("checks", "trees", "in a forest", "in another forest", " for insects", "birds in the forest"),
  sc("asks", "visitors", "of a museum", "of another museum", " how they like it", "guards of the museum"), sc("opens", "melons", "on a truck", "on another truck", " to see if they are ripe", "boxes on the truck", "melons"),
  sc("counts the pages of", "books", "in a library", "in another library", "", "readers in the library"), sc("checks", "fish", "in a lake", "in another lake", " for a disease", "ducks on the lake"),
];
/** a sample of n of N things, N a multiple of n */
const nN = (r: Rnd, lo = 8, hi = 40): [number, number] => { const n = 5 * int(r, 4, 16); return [n, n * int(r, lo, hi)]; };
const ppA = retry((r, l) => {
  const s = pick(r, SCS), [n, N] = nN(r), W = who(r), pop = half(r), P = `All ${cm(N)} ${s.n} ${s.pd}`, S = `The ${n} ${s.n} picked by ${W}`;
  return pickQ(r, l, `${W} ${s.v} ${n} of the ${cm(N)} ${s.n} ${s.p}${s.rest}. ${form(r, `What is the ${pop ? "population" : "sample"}?`, `Which group is the ${pop ? "population" : "sample"}?`)}`, pop ? P : S, [
    pop ? [S, "That is the sample, only a part."] : [P, "That is the whole population."], [`The other ${cm(N - n)} ${s.n} ${s.pd}`, `Those are the ${s.n} that were not picked.`], [`All ${s.n} in the world`, `The question is only about the ${s.n} ${s.pd}.`],
  ], pop ? `The population is the whole group that ${W} wants to know about.` : "The sample is the part of the population that is really studied.");
});
const ppB = retry((r, l) => {
  const s = pick(r, SCS), [n, N] = nN(r, 60, 300), W = who(r), use = "After the test, nobody can use them", much = `It takes too long with all ${cm(N)}`;
  return pickQ(r, l, `${W} ${s.v} ${n} of the ${cm(N)} ${s.n} ${s.p}${s.rest}. ${form(r, `Why is it good to take a sample here?`, `Why does ${W} not take the whole population?`)}`, s.no ? use : much, [
    ["A sample is always exactly right", "A sample gives an estimate, not the exact result."], ["A sample has more data than the population", "A sample is a part, so it has less data."], [`The ${s.n} that are left are all the same`, `If they were all the same, one of the ${s.n} would be enough.`],
  ], s.no ? `The test spoils the ${s.n}, so most of them must stay out of it.` : `A sample of ${n} is quick, and it can tell a lot about all ${cm(N)}.`);
});
const ppC = retry((r, l) => {
  const s = pick(r, SCS), W = who(r), p = pick(r, [2, 4, 5, 6, 8, 10, 12, 15, 16, 20, 24, 25]), N = 50 * int(r, 5, 60), n = (N * p) / 100;
  if (!isInt(n) || n < 12 || n > 200 || n === p) return undefined;
  return pc(r, l, `${W} ${s.v} ${n} of the ${cm(N)} ${s.n} ${s.p}${s.rest}. ${form(r, "What percent of the population is in the sample?", "The sample is what percent of the population?")}`, p, [[100 - p, `That is the part of the ${s.n} that is not in the sample.`], [n, "That is the number in the sample, not the percent."], [p * 10, "Check the decimal point: 0.1 is 10%."], [Math.round(N / n), "That divides the population by the sample."], [p / 10, "Check the decimal point: 0.01 is 1%."], [p * 2, "That is twice too much."], [p / 2, "That is only half of it."]], `${n} ${D} ${cm(N)} = ${F(p / 100)}, and that is ${p}%.`);
});
const ppD = retry((r, l) => {
  const s = pick(r, SCS), [n, N] = nN(r);
  return pickQ(r, l, form(r, `Which group is a sample of the ${cm(N)} ${s.n} ${s.p}?`, `The population is the ${cm(N)} ${s.n} ${s.p}. Which group is a sample of it?`), `${n} of the ${s.n} ${s.pd}`, [
    [`All ${cm(N)} ${s.n} ${s.pd}`, "That is the whole population, not a part of it."], [`${n} ${s.n} ${s.op}`, `These ${s.n} do not belong to the population.`], [`${n} ${s.out}`, `The population has only ${s.n}.`],
  ], "A sample is a part of the population.");
});
const SMALL = ["How old are the 5 people in my family?", "Which game do the 8 players of my team like best?", "How many pets do the 12 students of the art club have?", "Which color do my 3 sisters like best?", "How many pages do the 9 books in my bag have?", "At what time do the 7 people in our office start?"];
const LARGE = ["How long do the 40,000 people of a town sleep?", "How long do the 100,000 bulbs of a factory burn?", "Which songs do the teenagers of a country like?", "How old are the trees in a great forest?", "How many emails do the 9,000 workers of a company get?", "How often do the people of a country go to the movies?"];
const ppE = retry((r, l) => {
  const sm = half(r), [a, b] = sm ? [SMALL, LARGE] : [LARGE, SMALL];
  const q = pickQ(r, l, sm ? form(r, "For which question can you ask or check the whole population?", "Which question does not need a sample?") : form(r, "For which question do you need a sample?", "For which question is it too much work to use the whole population?"), pick(r, a), some(r, b, 3).map((x): TCand => [x, sm ? "This population is too large, so take a sample." : "This population is small. No sample is needed."]), sm ? "This group is small, so everyone can be in the study." : "This group is so large that only a part of it can be studied.");
  return q && { ...q, right: q.right.replace("?. ", "? ") }; // the answer is a question
});
/** things of a population, where, what some of them do, what the others do */
type Ec = { n: string; p: string; pd: string; t: string; no: string };
const ec = (n: string, p: string, t: string, no: string): Ec => ({ n, p, pd: p.replace(/ an? /, " the "), t, no });
const ECS = [ec("students", "of a school", "walk to school", "do not walk to school"), ec("people", "of a town", "want a new pool", "do not want a new pool"), ec("batteries", "in a delivery", "are empty", "are not empty"), ec("fans", "in a stadium", "wear a scarf", "do not wear a scarf"), ec("books", "in a library", "are novels", "are not novels"), ec("phones", "from a factory", "have a scratch", "have no scratch"), ec("members", "of a sports club", "play tennis", "do not play tennis"), ec("cars", "in a parking garage", "are electric", "are not electric"), ec("apples", "on a truck", "have a spot", "have no spot")];
const ppF1 = retry((r, l) => {
  const s = pick(r, SCS), W = who(r), p = pick(r, [2, 4, 5, 8, 10, 12, 15, 16, 20, 25]), n = int(r, 12, 90), N = (n * 100) / p;
  if (!isInt(N) || n === p) return undefined;
  return nu(r, l, `${W} ${s.v} ${n} ${s.n} ${s.p}${s.rest}. ${form(r, `This sample is ${p}% of the population. How many ${s.n} are in the population?`, `That is ${p}% of all the ${s.n} there. How many ${s.n} is that in all?`)}`, N, [[N - n, `Those are the ${s.n} outside the sample.`], [n * p, `That multiplies by ${p}. Divide by ${F(p / 100)}.`], [N + n, "The sample belongs to the population. Do not add it again."], [n * 100, "That is right only for a sample of 1%."], [n * (100 - p), "Those are not the right percents."], [N / 2, "That is only half of the population."], [N * 2, "That is twice the population."]], `${n} is ${p}% of the population: ${n} ${D} ${F(p / 100)} = ${cm(N)}.`);
});
const ppF2 = retry((r, l) => {
  const s = pick(r, ECS), [n, N] = nN(r), k = int(r, 6, n - 8), v = (N / n) * k;
  return pickQ(r, l, `In a sample of ${n} of the ${cm(N)} ${s.n} ${s.p}, ${k} ${s.t}. ${form(r, "Which sentence is surely true?", "Which sentence must be true?")}`, `At least ${k} of all the ${s.n} ${s.t}`, [
    [`Exactly ${cm(v)} of all the ${s.n} ${s.t}`, "That is a good estimate, but it is not sure."], [`Exactly ${k} of all the ${s.n} ${s.t}`, "There can be more of them outside the sample."], [`At most ${k} of all the ${s.n} ${s.t}`, "There can be more of them outside the sample."],
  ], `The ${k} in the sample belong to the population, so there are at least ${k}.`);
});

// ======================= 6.1.2: representative, random and biased samples =======================
/** what to find out, two random ways, four biased ways with the reason ("#" is the size of the sample) */
type Rb = { t: string; g: [string, string]; b: [string, string][] };
const RBS: Rb[] = [
  { t: "which sport the students of a school like best", g: ["Draw # names from a box with the names of all students", "Let a computer pick # of all the students by chance"], b: [["Ask # students at soccer practice", "They all play soccer"], ["Ask # members of the ski club", "They all like to ski"], ["Ask # students on the school bus", "They all come by bus"], ["Ask # students of the youngest grade", "The older students are left out"]] },
  { t: "if the people of a town want a new library", g: ["Draw # names from a box with the names of all the people", "Let a computer pick # of all the people by chance"], b: [["Ask # people in a bookstore", "They all like books"], ["Ask # people in one street", "They all live close together"], ["Ask # people at a playground", "Most of them have small children"], ["Read # emails that people send", "Only people who care a lot write"]] },
  { t: "how the visitors of a zoo like it", g: ["Draw # numbers from a box with all the ticket numbers", "Let a computer pick # of all the visitors by chance"], b: [["Ask # visitors with a year pass", "They like the zoo and come often"], ["Ask # visitors who complain", "They are all unhappy"], ["Ask # visitors on a class trip", "They all come from one school"], ["Ask # visitors on a rainy day", "The visitors of dry days are left out"]] },
  { t: "how long the bulbs from a factory burn", g: ["Draw # numbers from a box with the numbers of all the bulbs", "Let a computer pick # of all the bulbs by chance"], b: [["Test the first # bulbs of the day", "They were all made early"], ["Test # bulbs of one machine", "The other machines are left out"], ["Test # bulbs that flicker", "They have a problem already"], ["Test # bulbs of the best kind", "The cheaper kinds are left out"]] },
  { t: "how many pages the books in a library have", g: ["Draw # cards from a box with the titles of all the books", "Let a computer pick # of all the books by chance"], b: [["Look at # comics", "Comics are mostly thin"], ["Look at # dictionaries", "Dictionaries are very thick"], ["Look at the # newest books", "The older books are left out"], ["Look at # books by one writer", "The other writers are left out"]] },
  { t: "how much the customers of a supermarket spend", g: ["Draw # slips from a box with the receipts of all customers", "Let a computer pick # of all the customers by chance"], b: [["Ask # customers with a full cart", "They all buy a lot"], ["Ask # customers at the express checkout", "They all buy only a few things"], ["Ask # customers on Monday morning", "All other days are left out"], ["Ask # customers who buy flowers", "They all buy the same thing"]] },
];
const at = (s: string, n: number) => s.replace("#", String(n)), size = (r: Rnd) => 10 * int(r, 3, 9);
const rbA = retry((r, l) => {
  const s = pick(r, RBS), n = size(r);
  return pickQ(r, l, `${who(r)} wants to know ${s.t}. ${form(r, "Which plan gives a random sample?", "Which sample is random?")}`, at(pick(r, s.g), n), s.b.map(([w, t]): TCand => [at(w, n), `${t}, so this sample is biased.`]), "Everyone and everything in the population has the same chance.");
});
const rbB = retry((r, l) => {
  const s = pick(r, RBS), n = size(r), [w, t] = pick(r, s.b);
  return pickQ(r, l, `${who(r)} wants to know ${s.t}. The plan: “${at(w, n)}.” ${form(r, "Why is this sample biased?", "What is wrong with this sample?")}`, t, s.b.filter(([x]) => x !== w).map(([, x]): TCand => [x, "That would be the problem of another plan."]), "So a part of the population has no chance to be in the sample.");
});
const ST: [string, string, [string, string, string]][] = [
  ["A school", "students", ["in Grade 6", "in Grade 7", "in Grade 8"]], ["A club", "members", ["children", "teenagers", "adults"]], ["A library", "books", ["comics", "novels", "guides"]], ["A parking garage", "cars", ["on Level 1", "on Level 2", "on Level 3"]],
];
const rbC = retry((r, l) => {
  const [A, n, g] = pick(r, ST), a = Array.from({ length: 3 }, () => int(r, 2, 9)), t = sum(a), m = 10 * int(r, 2, 6), s = int(r, 2, 6), S = t * s, i = int(r, 0, 2), v = a[i] * s;
  if (uniq(a).length < 3 || a.reduce(gcd) > 1 || S < 30 || S > 100 || !isInt((100 * a[i]) / t * 10)) return undefined;
  const say = and(a.map((x) => x * m)).split(", ").map((x, j) => (/Grade|Level/.test(g[0]) ? `${x}${j ? "" : ` ${n}`} ${g[j]}` : `${x} ${g[j]}`)).join(", ");
  return nu(r, l, `${A} has ${say}. A representative sample has ${S} ${n}. ${form(r, `How many of them should be ${g[i]}?`, `How many ${n} in the sample should be ${g[i]}?`)}`, v, [...a.map((x, j): NC => [x * s, `That is the number ${/^in |^on /.test(g[j]) ? `${g[j]}` : `of ${g[j]}`}.`]).filter((_, j) => j !== i), [S / 3, "The three groups are not equally large, so do not share equally."], [a[i], "Those are the parts, not the number in the sample."], [v * 2, "That is twice too much."], [(a[i] * m) / 10, "Take the same part of the sample, not one tenth of the group."]], `${a[i] * m} of ${cm(t * m)} is ${F((100 * a[i]) / t)}%, and ${F((100 * a[i]) / t)}% of ${S} is ${v}.`);
});
const TW: [string, string, string][] = [["members of a club", "adults", "children"], ["visitors of a museum", "tourists", "locals"], ["students of a school", "bus riders", "walkers"], ["cars of a dealer", "new cars", "used cars"], ["books of a library", "novels", "guides"]];
const rbD = retry((r, l) => {
  const [g, a, b] = pick(r, TW), p = 5 * int(r, 3, 17), n = 20 * int(r, 1, 6), v = (n * p) / 100, o = (x: number) => `${x} ${a} and ${n - x} ${b}`;
  if (abs(p - 50) < 10 || !isInt(v)) return undefined;
  const c: TCand[] = [[o(n - v), `That mixes up the ${a} and the ${b}.`], [o(n / 2), "The two groups are not equally large in the population."], ...(p < n && p !== v ? [[o(p), `${p}% does not mean ${p} of ${n}.`] as TCand] : []), ...[v + n / 10, v - n / 10].filter((x) => x > 0 && x < n).map((x): TCand => [o(x), `That would be ${F((100 * x) / n)}% ${a}.`])];
  return pickQ(r, l, `${p}% of the ${g} are ${a}, and the others are ${b}. ${form(r, `Which sample of ${n} is representative?`, `Which sample of ${n} fits this population best?`)}`, o(v), c, `${p}% of ${n} is ${v}, and ${n} ${M} ${v} = ${n - v}.`);
});
/** what is estimated, whom one asks, where the result leads (0 high, 1 low, 2 right), why */
const DIR: [string, string, number, string][] = [
  ["the mean height of the students of a school", "measures the basketball team", 0, "Many basketball players are tall."], ["how many books the people of a town read", "asks the visitors of the library", 0, "People in a library often read a lot."],
  ["how much sport the people of a town do", "asks the visitors of a gym", 0, "People in a gym do a lot of sport."], ["how many pets a family in a town has", "asks people in a pet store", 0, "Most people in a pet store have a pet."], ["how much the customers of a store spend", "asks customers with a full cart", 0, "Customers with a full cart buy a lot."],
  ["the mean age of the people of a town", "asks the students of a school", 1, "Students are young."], ["how much the customers of a store spend", "asks customers at the express checkout", 1, "These customers buy only a few things."], ["how often the people of a town cook at home", "asks the guests of a restaurant", 1, "People who eat out often cook less."], ["how many hours the people of a town drive in a week", "asks people at a bus stop", 1, "People who take the bus drive less."], ["how many pages the books in a library have", "looks at the comics", 1, "Comics are mostly thin."],
  ["the mean age of the people of a town", "asks 300 people that a computer picks by chance", 2, "Everyone has the same chance here, so the sample is random."], ["how many books the students of a school read", "asks 80 students drawn from a box with all names", 2, "Everyone has the same chance here, so the sample is random."], ["how much the customers of a store spend", "looks at 200 receipts picked by chance", 2, "Every receipt has the same chance, so the sample is random."],
];
const RES = ["Probably too high", "Probably too low", "Probably about right", "Exactly right for sure"];
const rbE = retry((r, l) => {
  const g = pick(r, [0, 1, 2]), [t, w, k, y] = pick(r, DIR.filter((x) => x[2] === g));
  return pickQ(r, l, `To estimate ${t}, ${who(r)} ${w}. ${form(r, "How will the estimate be?", "What do you expect of this estimate?")}`, RES[k], RES.map((x, i): TCand => [x, i === 3 ? "No sample gives the exact result for sure." : i === 2 ? "This sample is biased." : k === 2 ? "Nothing pulls this sample to one side." : "This sample pulls the result to the other side."]).filter((_, i) => i !== k), y);
});
const rbF = retry((r, l) => {
  const s = pick(r, RBS), n = size(r), [[w, t], ...o] = shuffled(r, s.b), k = pick(r, [3, 5, 10]);
  return pickQ(r, l, `${who(r)} wants to know ${s.t}. The plan: “${at(w, n)}.” ${form(r, "Which plan is better?", "Which change makes the sample representative?")}`, at(pick(r, s.g), n), [[at(w, n * k), `${t}. A larger sample does not change that.`], ...o.slice(0, 2).map(([x, y]): TCand => [at(x, n), `${y}, so this sample is biased, too.`])], "Chance picks from the whole population, so the sample is not biased.");
});

// ======================= 6.2.1: make an estimate from sample data =======================
/** k of n in the sample, v of N in the population */
const est = (r: Rnd, lo = 6, hi = 40) => re(() => { const n = pick(r, [20, 25, 30, 40, 50, 60, 75, 80]), f = int(r, lo, hi), k = int(r, 3, n - 4); return abs(2 * k - n) > 3 ? { n, f, k, N: n * f, v: k * f } : undefined; });
const upW = (e: { n: number; f: number; k: number; N: number; v: number }) => `${cm(e.N)} ${D} ${e.n} = ${e.f}, so the population is ${e.f} times the sample: ${e.f} ${X} ${e.k} = ${cm(e.v)}.`;
const esA = retry((r, l) => {
  const s = pick(r, ECS), e = est(r), { n, k, N, v, f } = e;
  return nu(r, l, form(r, `In a random sample of ${n} of the ${cm(N)} ${s.n} ${s.p}, ${k} ${s.t}. About how many of all the ${s.n} ${s.t}?`, `${n} of the ${cm(N)} ${s.n} ${s.p} are picked by chance, and ${k} of them ${s.t}. Estimate how many of all the ${s.n} ${s.t}.`), v, [[N - v, `Those are the ${s.n} that ${s.no}.`], [N - n + k, "The difference does not stay the same. Multiply instead."], [k * 10, `The population is ${f} times the sample, not 10 times.`], [n * f - n, "That only takes the sample away from the population."], [v + n, "Do not add the sample again."], [f * (k - 1), `Multiply ${f} by ${k}.`], [f * (k + 1), `Multiply ${f} by ${k}.`]], upW(e));
});
const esB = retry((r, l) => {
  const s = pick(r, ECS), e = est(r), p = (100 * e.k) / e.n, neg = half(r);
  if (!isInt(p) || p > 90) return undefined;
  const { n, N } = e, v = neg ? N - e.v : e.v, q = neg ? 100 - p : p;
  return nu(r, l, `In a random sample of ${n} of the ${cm(N)} ${s.n} ${s.p}, ${p}% ${s.t}. ${form(r, `About how many of all the ${s.n} ${neg ? s.no : s.t}?`, `Estimate how many of all the ${s.n} ${neg ? s.no : s.t}.`)}`, v, [[N - v, `Those are the ${s.n} that ${neg ? s.t : s.no}.`], [(n * q) / 100, "That is the number in the sample only."], [(N - n) * q / 100, "The sample belongs to the population. Do not take it away."], [((N + n) * q) / 100, "The sample belongs to the population. Do not add it."], [v / 10, "Check the decimal point of the percent."], [N - q, "A percent is not a number of things. Multiply."], [(N * (q + 10)) / 100, `That takes ${q + 10}%.`]], `${neg ? `100% ${M} ${p}% = ${q}%. ` : ""}${q}% of ${cm(N)}: ${F(q / 100)} ${X} ${cm(N)} = ${cm(v)}.`);
});
const MT: [string, string, string, string][] = [["pages", "of a book", "typing mistakes", "The book has"], ["boxes", "of a delivery", "broken eggs", "The delivery has"], ["rows", "in a stadium", "empty seats", "The stadium has"], ["trees", "in a forest", "nests", "The forest has"], ["classes", "of a school", "left-handed students", "The school has"], ["bags", "of oranges", "bad oranges", "The store has"]];
const esC = retry((r, l) => {
  const [es, of, o, has] = pick(r, MT), n = int(r, 5, 8), x = list(r, n, 0, 9), m = mean(x), N = 10 * int(r, 6, 60), v = m * N;
  if (!ten(m) || !isInt(v) || m < 1.5 || uniq(x).length < 4) return undefined;
  return nu(r, l, `In a random sample of ${n} ${es} ${of}, there are ${and(x)} ${o}. ${has} ${N} ${es}. ${form(r, `About how many ${o} are there in all?`, `Estimate the number of all the ${o}.`)}`, v, [[sum(x) * N, `That is the sum of all ${n} numbers for each of the ${es}. Use the mean.`], [med(x) * N, "That uses the median. For a total, use the mean."], [Math.max(...x) * N, "That uses the greatest number of the sample."], [N + sum(x), "Do not add. Multiply the mean by the number of all."], [v / 2, "That is only half of it."], [N * (m - 1), `The mean is ${F(m)}, not ${F(m - 1)}.`], [N * (m + 1), `The mean is ${F(m)}, not ${F(m + 1)}.`]].filter(([y]) => y !== v) as NC[], `The mean is ${sum(x)} ${D} ${n} = ${F(m)}. For ${N} ${es}: ${F(m)} ${X} ${N} = ${cm(v)}.`);
});
const TB: [string, string[], string][] = [["Sport", ["Soccer", "Tennis", "Judo", "Hockey"], "choose"], ["Pet", ["Dog", "Cat", "Fish", "Bird"], "want a"], ["Drink", ["Tea", "Milk", "Juice", "Water"], "choose"], ["Way", ["Bus", "Bike", "Car", "Train"], "take the"]];
const tab = (r: Rnd) => re(() => { const [h, k, v] = pick(r, TB), x = list(r, 4, 3, 24), n = sum(x), f = int(r, 6, 30), i = int(r, 0, 3), j = int(r, 0, 3); return uniq(x).length === 4 && n % 5 === 0 && n >= 30 && n <= 60 && i !== j && x[i] - x[j] > 1 ? { h, k, v, x, n, f, N: n * f, i, j, ex: { pic: { kind: "freq", head: [h, "In the sample"], rows: k.map((t, q) => [t, x[q]] as [string, number]) } } as Ex } : undefined; });
const esD = retry((r, l) => {
  const t = tab(r), { x, i, f, N, n } = t, v = x[i] * f, lo = t.k[i].toLowerCase();
  return nu(r, l, form(r, `About how many of all ${cm(N)} students ${t.v} ${lo}?`, `Estimate how many of ${cm(N)} students ${t.v} ${lo}.`), v, [...x.map((y, q): NC => [y * f, `That is the number for ${t.k[q].toLowerCase()}.`]).filter((_, q) => q !== i), [N - v, "Those are all the other students."], [N / 4, "The four groups are not equally large."], [x[i] * 10, `The population is ${f} times the sample, not 10 times.`]], `The sample has ${x.join(" + ")} = ${n} students, and ${cm(N)} ${D} ${n} = ${f}. So ${f} ${X} ${x[i]} = ${cm(v)}.`, { ex: t.ex });
});
const esE = retry((r, l) => {
  const t = tab(r), { x, i, j, f, N, n } = t, v = (x[i] - x[j]) * f, [a, b] = [i, j].map((q) => t.k[q].toLowerCase());
  return nu(r, l, form(r, `${cm(N)} students: about how many more ${t.v} ${a} than ${b.replace(/^/, t.v === "want a" ? "a " : t.v === "take the" ? "the " : "")}?`), v, [[x[i] - x[j], "That is the difference in the sample only."], [x[i] * f, `That is the number for ${a}.`], [x[j] * f, `That is the number for ${b}.`], [(x[i] + x[j]) * f, "That adds the two groups. Subtract them."], [(x[i] - x[j]) * 10, `The population is ${f} times the sample, not 10 times.`], [N - v, "Do not take the difference away from all the students."], [v + f, "Check the difference in the sample."]], `In the sample, it is ${x[i]} ${M} ${x[j]} = ${x[i] - x[j]} more. ${cm(N)} ${D} ${n} = ${f}, and ${f} ${X} ${x[i] - x[j]} = ${cm(v)}.`, { ex: t.ex });
});
const BD: [string, string, string][] = [["bulbs", "do not work", "A store"], ["eggs", "are broken", "A bakery"], ["seeds", "do not grow", "A farmer"], ["batteries", "are empty", "A camp"], ["cups", "have a crack", "A café"]];
const esF = retry((r, l) => {
  const [o, bad, W] = pick(r, BD), n = pick(r, [20, 25, 40, 50, 60, 80]), b = int(r, 1, 9), g = n - b, m = int(r, 6, 40), need = g * m, v = n * m;
  if (b / n > 0.25 || gcd(b, n) > 1 && b > 5) return undefined;
  return nu(r, l, `In a random sample of ${n} ${o}, ${b} ${b === 1 ? bad.replace("do not", "does not").replace("are", "is").replace("have", "has") : bad}. ${W} needs ${cm(need)} good ${o}. ${form(r, `About how many ${o} should be ordered?`, `How many ${o} would you order?`)}`, v, [[need, `Then some of the ${cm(need)} ${o} would be bad.`], [need + b, `The sample has ${b} bad ones, but the order has more.`], [b * m, `Those are the bad ${o} only.`], [need - b * m, `Order more than ${cm(need)}, not fewer.`], [v + b * m, "That adds the bad ones twice."], [need + n, "Do not add the sample. Look at the part that is good."], [need * 2, "So many are not needed."]], `${g} of ${n} are good. ${cm(need)} ${D} ${g} = ${m}, and ${m} ${X} ${n} = ${cm(v)}.`);
});

// ======================= 6.2.2: charts and graphs to find mean, median, mode, and range =======================
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"], WEEKS = ["Wk 1", "Wk 2", "Wk 3", "Wk 4", "Wk 5"], SHOW = ["visitors", "emails", "tickets", "rides", "calls", "orders"];
const barEx = (r: Rnd, x: L, ask?: number): { ex: Ex; o: string; per: string } => { const wk = half(r), by = pick(r, Math.max(...x) > 20 ? [5] : [4, 5]), max = Math.ceil(Math.max(...x) / by) * by; return { o: pick(r, SHOW), per: wk ? "week" : "day", ex: { pic: { kind: "bars", labels: (wk ? WEEKS : DAYS).slice(0, x.length), vals: x, max, by, ...(ask === undefined ? {} : { ask }) } } }; };
const read = (x: L) => `The bars show ${and(x)}.`;
const cgA = retry((r, l) => {
  const x = list(r, 5, 3, 25), b = barEx(r, x), rg = half(r), v = rg ? span(x) : med(x), s = srt(x);
  if (uniq(x).length < 4 || x[2] === med(x) || span(x) === med(x) || (isInt(mean(x)) && mean(x) === med(x))) return undefined;
  return nu(r, l, form(r, `The bars show ${b.o}. What is the ${rg ? "range" : "median"}?`, `Find the ${rg ? "range" : "median"} of the ${b.o} from the bars.`), v, rg ? [[s[4], "That is the greatest number."], [s[0], "That is the least number."], [med(x), "That is the median."], [abs(x[4] - x[0]), "Do not use the first and the last bar. Use the highest and the lowest."], [5, "That is the number of bars."]] : [[x[2], "That is the bar in the middle. Put the numbers in order first."], [span(x), "That is the range."], [mean(x), "That is the mean."], [s[4], "That is the greatest number."], [s[1], "That is only the second number in order."], [s[3], "That is the fourth number in order."]], rg ? `${read(x)} ${s[4]} ${M} ${s[0]} = ${v}.` : medW(x), { ex: b.ex });
});
const cgB = retry((r, l) => {
  const c = big(r), P = dots(r, c, int(r, 6, 8), int(r, 9, 15)), k = pick(r, ["mode", "median", "range"]), mo = mode(P.x), v = k === "mode" ? mo : k === "median" ? med(P.x) : span(P.x);
  if (mo === undefined || v === undefined || !isInt(v) || mo === med(P.x)) return undefined;
  return nu(r, l, form(r, `Find the ${k} from the dot plot.`, `The dot plot shows a sample. What is its ${k}?`), v, [[mo, "That is the mode, the number with the most dots."], [med(P.x), "That is the median, the number in the middle."], [span(P.x), "That is the range."], [Math.max(...P.xs), "That is the height of a column of dots. Read the number under it."], [P.x[P.x.length - 1], "That is the greatest number."], [P.x[0], "That is the least number."], [P.from + (P.xs.length - 1) / 2, "That is the middle of the line. Count the dots from both ends."]].filter(([y]) => y !== v) as NC[], k === "mode" ? `Most dots, ${Math.max(...P.xs)}, stand above ${v}.` : k === "median" ? medW(P.x) : `${P.x[P.x.length - 1]} ${M} ${P.x[0]} = ${v}.`, { ex: { pic: dp(P, c) } });
});
const cgC = retry((r, l) => {
  const n = pick(r, [4, 5, 5]), x = list(r, n, 3, 25), m = mean(x), b = barEx(r, x);
  if (!ten(m) || uniq(x).length < n - 1 || m === med(x) || span(x) < 6) return undefined;
  return nd(r, l, form(r, `The bars show ${b.o}. What is the mean for a ${b.per}?`, `How many ${b.o} are there in a ${b.per} on average?`), m, [[med(x), "That is the median."], [span(x), "That is the range."], [sum(x), "That is the sum. Divide it by the number of bars."], [(Math.max(...x) + Math.min(...x)) / 2, "That uses only the highest and the lowest bar."], [sum(x) / (n + 1), `There are ${n} bars, not ${n + 1}.`], [sum(x) / (n - 1), `There are ${n} bars, not ${n - 1}.`]].filter(([y]) => ten(y as number)) as NC[], meanW(x), b.ex);
});
const FT: [[string, string], string][] = [[["Goals", "Games"], "goals in a game"], [["Pets", "Families"], "pets in a family"], [["Books", "Students"], "books for a student"], [["Eggs", "Nests"], "eggs in a nest"], [["Letters", "Days"], "letters on a day"]];
const cgD = retry((r, l) => {
  const [h, t] = pick(r, FT), lo = int(r, 0, 4), xs = list(r, 5, 1, 9), n = sum(xs), x = xs.flatMap((k, i) => Array.from({ length: k }, () => lo + i)), m = mean(x), S = sum(x);
  if (![10, 15, 16, 20, 25, 30].includes(n) || !ten(m) || m === lo + 2 || m === med(x)) return undefined;
  return nd(r, l, form(r, `What is the mean number of ${t}?`, `How many ${t} are there on average?`), m, [[lo + 2, "That is the mean of the numbers in the first row only. Use how often each comes."], [n / 5, "That is the mean of the second row."], [S / 5, `Divide by all ${n}, not by the 5 columns.`], [med(x), "That is the median."], [mode(x) ?? 0, "That is the number that comes most often."], [S, `That is the sum. Divide it by ${n}.`]].filter(([y]) => ten(y as number) && y !== m) as NC[], `Multiply and add: ${xs.map((k, i) => `${lo + i} ${X} ${k}`).join(" + ")} = ${S}, and ${S} ${D} ${n} = ${F(m)}.`, { pic: { kind: "freq", head: h, rows: xs.map((k, i): [string, number] => [String(lo + i), k]) } });
});
const cgE = retry((r, l) => {
  const x = list(r, 5, 3, 25), i = int(r, 0, 4), m = mean(x), o = x.filter((_, j) => j !== i), v = x[i], b = barEx(r, x, i);
  if (!isInt(m) || m === v || uniq(x).length < 4) return undefined;
  return nu(r, l, form(r, `The mean of the 5 bars is ${m}. How high is the missing bar?`, `With the missing bar, the mean is ${m}. How high is it?`), v, [[m, "That is the mean, not the missing number."], [mean(o), "That is the mean of the four bars you see."], [abs(sum(o) - 4 * m), `The mean of all 5 bars is ${m}, so use 5 ${X} ${m}.`], [sum(o), "That is the sum of the four bars you see."], [2 * m - v, "That lies on the other side of the mean."], [v + 5, "Check the sum of the four bars."], [v - 5, "Check the sum of the four bars."]], `All 5 bars have the sum 5 ${X} ${m} = ${5 * m}. The four bars have ${o.join(" + ")} = ${sum(o)}, and ${5 * m} ${M} ${sum(o)} = ${v}.`, { ex: b.ex });
});
const cgF = retry((r, l) => {
  const c = big(r), P = dots(r, c, int(r, 6, 8), pick(r, [8, 10, 10])), g = [["mean", mean(P.x)], ["median", med(P.x)], ["mode", mode(P.x) ?? -1]] as [string, number][], s = [...g].sort((a, b) => a[1] - b[1]);
  if (g[2][1] < 0 || !ten(g[0][1]) || s[1][1] - s[0][1] < 0.3 || s[2][1] - s[1][1] < 0.3) return undefined;
  const t = (l: [string, number][]) => l.map(([w]) => w).join(", "), up = !half(r), S = up ? s : [...s].reverse();
  return pickQ(r, l, form(r, `Put mean, median, and mode in order, ${up ? "least" : "greatest"} first.`, `Mean, median, mode: which order is right, ${up ? "least" : "greatest"} first?`), cap(t(S)), [[1, 0, 2], [0, 2, 1], [2, 1, 0], [1, 2, 0], [2, 0, 1]].map((o): TCand => [cap(t(o.map((i) => S[i]))), o[0] === 2 && o[1] === 1 ? "That is the opposite order." : "Find the three measures first."]), `The mean is ${F(g[0][1])}, the median ${F(g[1][1])}, and the mode ${g[2][1]}.`, { pic: dp(P, c) });
});

// ======================= 6.2.3: box plots (Metric and US) =======================
/** a scale of 20 marks and k box plots whose numbers stand on marks, two marks apart or more, as in Grade 6, but found quickly */
const five5 = (r: Rnd): L => { const s = new Set<number>(); while (s.size < 5) s.add(int(r, 1, 15)); return srt([...s]).map((x, i) => x + i); };
const boxes = (r: Rnd, k: number, ok: (b: L[]) => boolean = () => true): Box => re(() => {
  const st = pick(r, [1, 2, 5]), from = st * 5 * int(r, 0, st === 5 ? 1 : 5), b = Array.from({ length: k }, () => five5(r).map((t) => from + t * st));
  return b.every((x) => x[4] - x[0] >= 10 * st && x[2] - x[1] !== x[3] - x[2]) && ok(b) ? { from, st, b } : undefined;
});
const bxA = retry((r, l) => {
  const c = mix(r), B = boxes(r, 1), b = B.b[0], v = b[3] - b[1];
  return nu(r, l, form(r, "What is the interquartile range of this sample?", "How long is the box, from its left end to its right end?"), v, [[b[4] - b[0], "That is the range, from the least to the greatest number."], [b[2] - b[1], "That goes only from the left end of the box to the median."], [b[3] - b[2], "That goes only from the median to the right end of the box."], [b[3], "That is the third quartile."], [b[1], "That is the first quartile."], [b[4] - b[2], "That goes from the median to the greatest number."], [b[3] - b[0], "Start at the box, not at the least number."]], `The interquartile range is the length of the box: ${b[3]} ${M} ${b[1]} = ${v}.`, { ex: bx(B, c) });
});
const bxB = retry((r, l) => {
  const c = mix(r), B = boxes(r, 1), b = B.b[0], t = (i: number, j: number) => `${b[i]} and ${b[j]}`;
  return pickQ(r, l, form(r, "Between which numbers is the middle half of the data?", "Between which two numbers does the middle half lie?"), t(1, 3), [[t(0, 2), "That is the lower half of the data."], [t(2, 4), "That is the upper half of the data."], [t(0, 4), "Those are all the data."], [t(1, 2), "That is only one quarter of the data."], [t(2, 3), "That is only one quarter of the data."]], `The box holds the middle half. It goes from ${b[1]} to ${b[3]}.`, bx(B, c));
});
/** above or below a mark of a box: text, percent */
const side = (r: Rnd, b: L): [string, number, number] => { const i = int(r, 1, 3), up = half(r); return [`${up ? "over" : "under"} ${b[i]}`, up ? 100 - 25 * i : 25 * i, i]; };
const bxC = retry((r, l) => {
  const c = mix(r), B = boxes(r, 1), [t, p, i] = side(r, B.b[0]), N = 100 * int(r, 8, 60), v = (N * p) / 100, q = p / 25;
  return nu(r, l, form(r, `Of ${cm(N)} ${c.es}, about how many ${c.v} ${t} ${c.o}?`), v, [[N / 4, "Count the parts of the box plot on this side."], [N / 2, "Count the parts of the box plot on this side."], [(3 * N) / 4, "Count the parts of the box plot on this side."], [N, `Those are all the ${c.es}.`], [N / 5, "The five numbers cut the data into four parts, not five."], [p, "That is the percent. Take it of all."], [N / 10, "Each part stands for 25%, not 10%."]], `The ${W5[i]} is ${B.b[0][i]}. ${q === 1 ? "One quarter" : q === 2 ? "Half" : "Three quarters"} of the sample is on this side, and ${p}% of ${cm(N)} is ${cm(v)}.`, { ex: bx(B, c) });
});
const bxD = retry((r, l) => {
  const c = mix(r), from = 5 * int(r, 1, 7), x = srt(list(r, 7, from + 1, from + 19)), b = five(x);
  if (uniq(x).length < 7 || span(x) < 12 || b[3] - b[1] < 5) return undefined;
  const mv = (i: number, t: string): TCand[] => [-2, 2, 1, -1, 3, -3].map((k) => x.map((y, j) => (j === i ? y + k : y))).filter((y) => y.every((z, j) => (!j || z > y[j - 1]) && z > from && z < from + 20)).filter((y) => { const o = other(y); return !(o[0] === b[1] && o[1] === b[3] && y[3] === b[2] && y[0] === b[0] && y[6] === b[4]); }).slice(0, 1).map((y): TCand => [J(y), t]);
  const w = shuffled(r, [mv(1, "The first quartile of these numbers is another one."), mv(3, "The median of these numbers is another one."), mv(5, "The third quartile of these numbers is another one."), mv(half(r) ? 0 : 6, "The lines reach to the least and the greatest number.")]).flat();
  return pickQ(r, l, form(r, "Which sample belongs to this box plot?", "Which numbers give this box plot?"), J(x), w, `The median is the 4th number, ${b[2]}. The quartiles are the 2nd number, ${b[1]}, and the 6th number, ${b[3]}.`, bx({ from, st: 1, b: [b] }, c));
});
const bxE = retry((r, l) => {
  const c = mix(r), B = boxes(r, 1), b = B.b[0], n = half(r);
  return pickQ(r, l, form(r, "What can you NOT read from this box plot?", "What does this box plot NOT tell you?"), n ? "The mean" : `The number of ${c.es}`, [["The median", `It is the red line in the box: ${b[2]}.`], ["The range", `It goes from end to end: ${b[4]} ${M} ${b[0]} = ${b[4] - b[0]}.`], ["The interquartile range", `It is the length of the box: ${b[3]} ${M} ${b[1]} = ${b[3] - b[1]}.`], ["The third quartile", `The box ends there: ${b[3]}.`]], n ? "For the mean you need every number, and the plot shows only five." : "Each part holds one quarter, but nobody knows of how many.", bx(B, c));
});
const bxF1 = retry((r, l) => {
  const c = mix(r), B = boxes(r, 1), b = B.b[0], up = half(r), v = up ? b[4] + B.st * int(r, 3, 12) : b[0] - B.st * int(r, 1, 6);
  if (v < 1) return undefined;
  return pickQ(r, l, form(r, `The ${up ? "greatest" : "least"} number was wrong. It is ${v}. What changes?`, `The ${up ? "greatest" : "least"} number is really ${v}. What changes?`), "Only the range", [["Only the median", "The median stays in the middle of the ordered data."], ["Only the interquartile range", "The quartiles stay where they are, and so does the box."], ["The range and the median", "The median stays in the middle of the ordered data."], ["The range and the interquartile range", "The quartiles stay where they are, and so does the box."]], `Only one end moves, and the box stays. The new range is ${up ? `${v} ${M} ${b[0]} = ${v - b[0]}` : `${b[4]} ${M} ${v} = ${b[4] - v}`}.`, bx(B, c));
});
const bxF2 = retry((r, l) => {
  const c = mix(r), B = boxes(r, 1), [t, p] = side(r, B.b[0]), q = p / 25, k = q * int(r, 5, 30), v = (k / q) * 4;
  return nu(r, l, `${k} ${c.es} ${c.v} ${t} ${c.o}. ${form(r, "How large is the sample?", "Estimate the sample size.")}`, v, [[k * 4, "Count the parts of the box plot on this side."], [k * 2, "Count the parts of the box plot on this side."], [k, `These are only the ${c.es} on one side.`], [k * 3, "Find one quarter first, and multiply it by 4."], [k / q, "That is one quarter of the sample."], [(k / q) * 5, "The sample has four quarters."], [(k / q) * 3, "The sample has four quarters."]].filter(([y]) => y !== v) as NC[], `${q === 1 ? `${k} is one quarter` : q === 2 ? `${k} is one half, so one quarter is ${k / 2}` : `${k} is three quarters, so one quarter is ${k / 3}`}. 4 ${X} ${k / q} = ${v}.`, { ex: bx(B, c) });
});

// ======================= 6.2.4: inferences from multiple samples =======================
const MS: [string, string][] = [["students", "books read in a year"], ["days", "visitors"], ["boxes", "good eggs"], ["games", "points"], ["trees", "nests"], ["classes", "students on time"]];
const miA = retry((r, l) => {
  const [es, o] = pick(r, MS), k = pick(r, [3, 4, 4, 5]), lo = int(r, 9, 40), x = list(r, k, lo, lo + 8), m = mean(x), n = 5 * int(r, 3, 12);
  if (!ten(m) || uniq(x).length < 3 || abs(m - med(x)) < 0.3) return undefined;
  return nd(r, l, `${["Three", "Four", "Five"][k - 3]} random samples of ${n} ${es} each have the means ${and(x)} ${o}. ${form(r, `Use all the samples: what is the best estimate for the mean of all ${es}?`, `What mean of all ${es} do these samples give together?`)}`, m, [[Math.max(...x), "That is only the greatest mean. Use all the samples."], [Math.min(...x), "That is only the least mean. Use all the samples."], [sum(x), `That is the sum. Divide it by ${k}.`], [sum(x) / (k + 1), `There are ${k} samples, not ${k + 1}.`], [sum(x) / (k - 1), `There are ${k} samples, not ${k - 1}.`], [sum(x) / n, `Divide by the ${k} samples, not by the ${n} ${es}.`]].filter(([y]) => ten(y as number)) as NC[], `The samples are equally large, so take the mean of their means: ${meanW(x)}`);
});
const miB = retry((r, l) => {
  const s = pick(r, ECS), e = est(r), b = e.k + int(r, 2, 9), { n, N, f, k: a } = e, v = (b - a) * f, [p, q] = half(r) ? [a, b] : [b, a];
  if (b >= n) return undefined;
  return nu(r, l, `Two random samples of ${n} of the ${cm(N)} ${s.n} ${s.p} are taken. In the first one ${p} ${s.t}, in the second one ${q}. ${form(r, `How far apart are the two estimates for all the ${s.n}?`, `By how much do the estimates for all the ${s.n} differ?`)}`, v, [[b - a, "That is the difference of the samples, not of the estimates."], [a * f, "That is one of the two estimates."], [b * f, "That is one of the two estimates."], [(a + b) * f, "That adds the two estimates."], [((a + b) * f) / 2, "That is the middle of the two estimates."], [(b - a) * 10, `The population is ${f} times the sample, not 10 times.`], [v + f, "Check the difference of the samples."]], `The estimates are ${f} ${X} ${b} = ${cm(b * f)} and ${f} ${X} ${a} = ${cm(a * f)}. ${cm(b * f)} ${M} ${cm(a * f)} = ${cm(v)}.`);
});
const miC = retry((r, l) => {
  const s = pick(r, ECS), n = pick(r, [20, 25, 30, 40, 50]), f = int(r, 6, 40), N = n * f, c = int(r, 6, n - 6), x = [c + int(r, -4, 4), c + int(r, -4, 4), c + int(r, -4, 4)], S = sum(x), v = (S * f) / 3;
  if (S % 3 || uniq(x).length < 3 || v === N / 2) return undefined;
  return nu(r, l, `Three random samples of ${n} of the ${cm(N)} ${s.n} ${s.p} are taken. In them, ${and(x)} ${s.n} ${s.t}. ${form(r, `Use all three samples. About how many of all the ${s.n} ${s.t}?`, `Estimate from all three samples how many of all the ${s.n} ${s.t}.`)}`, v, [[S * f, "That adds the three estimates. Take their mean."], ...x.map((y): NC => [y * f, `That uses only the sample with ${y}.`]), [N - v, `Those are the ${s.n} that ${s.no}.`], [S, "That is the number in the three samples only."]].filter(([y]) => y !== v) as NC[], `The mean of the samples is ${S} ${D} 3 = ${S / 3}. ${cm(N)} ${D} ${n} = ${f}, and ${f} ${X} ${S / 3} = ${cm(v)}.`);
});
/** the means of many samples as a dot plot with one clear middle */
const HUMP: L[] = [[1, 2, 4, 5, 4, 2, 1], [1, 3, 5, 3, 1], [2, 4, 5, 4, 2], [1, 1, 3, 5, 3, 1, 1], [2, 3, 5, 3, 2], [1, 2, 5, 2, 1], [1, 2, 3, 5, 3, 2, 1]];
const miD = retry((r, l) => {
  const xs = pick(r, HUMP), from = int(r, 9, 50), h = (xs.length - 1) / 2, v = from + h, e = from + 2 * h, n = 10 * int(r, 2, 9), low = int(r, 0, 3), t1 = "Only the last samples have such a mean, not most of them.", t2 = "No sample has such a mean.";
  const dn: TCand[] = [[F(from), t1], [F(from - 2), t2], [F(from - 4), t2]], up: TCand[] = [[F(e), t1], [F(e + 2), t2], [F(e + 4), t2]];
  return pickQ(r, l, form(r, `Means of ${n} students each: estimate the mean of all.`, `Means of random samples of ${n}: which population mean fits?`), F(v), [...dn.slice(0, low), ...up.slice(0, 3 - low)], `The means of the samples lie around ${v}, and most dots stand there.`, { pic: { kind: "dplot", from, xs, t: "Mean of a sample" } });
});
const miE = retry((r, l) => {
  const s = pick(r, ECS), [n, m] = some(r, [20, 25, 40, 50, 60, 75, 80, 100, 120, 150], 2), a = int(r, 3, n - 3), b = int(r, 3, m - 3), T = n + m, v = (100 * (a + b)) / T, p = (100 * a) / n, q = (100 * b) / m;
  if (![v, p, q].every(isInt) || abs(p - q) < 6 || m < 1.4 * n || v === (p + q) / 2 || v > 92) return undefined;
  return pc(r, l, `In a random sample of ${n} ${s.n} ${s.p}, ${a} ${s.t}. In a second one of ${m} ${s.n}, ${b} ${s.t}. ${form(r, `Put the samples together: what percent of all the ${s.n} ${s.t}?`, `Use both samples as one. Estimate the percent of all the ${s.n} that ${s.t}.`)}`, v, [[(p + q) / 2, "The samples are not equally large, so do not take the middle of the two percents."], [p, "That is the first sample only."], [q, "That is the second sample only."], [100 - v, `That is the percent of the ${s.n} that ${s.no}.`], [p + q, "Do not add the percents."], [a + b, "That is the number in both samples, not the percent."]].filter(([y]) => (y as number) < 100) as NC[], `${a} + ${b} = ${a + b} of ${n} + ${m} = ${T}, and ${a + b} ${D} ${T} = ${F(v / 100)}, that is ${v}%.`);
});
const PPL = ["students", "people", "visitors", "members", "customers"];
const miF1 = retry((r, l) => {
  const n = 5 * int(r, 2, 5), N = n * pick(r, [6, 8, 10]), k = int(r, 5, 12), g = pick(r, PPL);
  return pickQ(r, l, form(r, "Which samples give the most reliable estimate for a population?", "Which samples would you trust most for an estimate?"), `${k} random samples of ${N} ${g}`, [[`1 random sample of ${N} ${g}`, "One sample can be far off by chance. More samples show that."], [`${k} random samples of ${n} ${g}`, "Small samples differ more from each other."], [`${k} samples of ${N} ${g} who volunteer`, "Volunteers are not picked by chance, so these samples are biased."]], "Many large random samples lie close to the population.");
});
const miF2 = retry((r, l) => {
  const g = pick(r, PPL), n = 10 * int(r, 4, 15), c = int(r, 20, 75), x = shuffled(r, [c, c + int(r, 2, 3), c + int(r, 4, 6)]);
  return pickQ(r, l, `Three random samples of ${n} ${g} have ${and(x).replace(/(\d+)/g, "$1%")} yes answers. ${form(r, "Why are the results different?", "What is the reason for the differences?")}`, `Chance picks other ${g} each time`, [["Two of the samples must be biased", "They are random samples, so they are not biased."], ["The population changes each time", "The population stays the same. Only the sample changes."], ["One result is right, and two are mistakes", "All three are good estimates, and they lie close together."]], "Random samples vary a little around the result of the population.");
});

// ======================= 6.2.5: estimate population size using proportions =======================
const AN: [string, string, string][] = [["fish", "in a lake", "in the lake"], ["turtles", "on an island", "on the island"], ["deer", "in a park", "in the park"], ["frogs", "at a pond", "at the pond"], ["crabs", "in a bay", "in the bay"], ["foxes", "in a forest", "in the forest"]];
/** m marked, c caught later, k of them with a mark, N in all */
const cap2 = (r: Rnd) => re(() => { const k = int(r, 3, 12), q = int(r, 3, 12), m = int(r, 21, 95), c = k * q; return c >= 24 && c <= 96 && m !== c && m % k ? { m, k, q, c, N: m * q } : undefined; });
const capW = ({ m, k, q, c, N }: { m: number; k: number; q: number; c: number; N: number }) => `${c} is ${q} times ${k}, so there are ${q} times ${m} in all: ${q} ${X} ${m} = ${cm(N)}.`;
const capS = ({ m, k, q, c, N }: { m: number; k: number; q: number; c: number; N: number }, a: string): NC[] => [[m + c - k, `Those are only the ${a} that were caught.`], [m + c, `That only adds the ${a} that were caught.`], [c * q, `Multiply the ${m} marked ${a} by ${q}, not the ${c}.`], [m * k, `Multiply by ${q}, not by ${k}: ${c} ${D} ${k} = ${q}.`], [N - m, `That leaves out the ${m} marked ${a}.`], [N + m, `The marked ${a} are counted twice.`], [m * (q - 1), `Compare the ${k} with all ${c}, not with those that have no mark.`]];
const psA = retry((r, l) => {
  const [a, p, pd] = pick(r, AN), g = cap2(r);
  return nu(r, l, `A ranger marks ${g.m} ${a} ${p} and lets them go. Later, the ranger catches ${g.c} ${a}, and ${g.k} of them have a mark. ${form(r, `About how many ${a} live ${pd}?`, `Estimate the number of all ${a} ${pd}.`)}`, g.N, capS(g, a), capW(g));
});
const psB = retry((r, l) => {
  const [a, p] = pick(r, AN), g = cap2(r), { m, k, c, N } = g, E = (x: string, y: string, z: string, w: string) => `${x}/${y} = ${z}/${w}`.replace(/ /g, NB), [M_, K, C] = [m, k, c].map(String), y = half(r);
  if (uniq([(m * k) / c, (c * k) / m, N, m - k, c]).length < 5) return undefined;
  return pickQ(r, l, `${m} ${a} ${p} have a mark. Of ${c} ${a} caught later, ${k} have a mark. ${form(r, `Which proportion gives x, the number of all the ${a}?`, `x is the number of all the ${a}. Which proportion is right?`)}`, y ? E(M_, "x", K, C) : E("x", M_, C, K), [[y ? E(M_, "x", C, K) : E("x", M_, K, C), "One of the two fractions is upside down."], [y ? E(K, M_, "x", C) : E(M_, C, K, "x"), `The ${c} are only the ${a} caught later. x belongs to the ${m} marked ones.`], [y ? E(M_, C, K, "x") : E(K, M_, "x", C), `The ${c} are only the ${a} caught later. x belongs to the ${m} marked ones.`]], `Compare marked with all, or all with marked, on both sides in the same way. Then x = ${cm(N)}.`);
});
const JAR: [string, string, string, string][] = [["jar", "white beans", "red beans", "A cup"], ["box", "blue beads", "yellow beads", "A handful"], ["sack", "brown lentils", "green lentils", "A scoop"], ["bowl", "clear marbles", "black marbles", "A scoop"]];
const psC = retry((r, l) => {
  const [j, a, b, S] = pick(r, JAR), g = cap2(r), { m, k, c, N, q } = g, v = N - m, B = b.split(" ")[1];
  return nu(r, l, `A ${j} is full of ${a}. ${who(r)} mixes ${m} ${b} into it. ${S} of ${c} ${B} then has ${k} ${b}. ${form(r, `About how many ${a} are in the ${j}?`, `Estimate the number of ${a}.`)}`, v, [[N, `That counts the ${m} ${b}, too.`], [N + m, `Take the ${m} ${b} away. Do not add them.`], [c * q, `Multiply the ${m} ${b} by ${q}, not the ${c}.`], [m * k, `Multiply by ${q}, not by ${k}: ${c} ${D} ${k} = ${q}.`], [N - c, `Take away the ${m} ${b}, not the ${c} ${B} of the sample.`], [c - k, `Those are only the ${a} in the sample.`], [v - m, `Take the ${b} away only once.`]], `${capW(g)} Without the ${b}: ${cm(N)} ${M} ${m} = ${cm(v)}.`);
});
const psD = retry((r, l) => {
  const [a, p] = pick(r, AN), k = int(r, 4, 9), q = int(r, 4, 12), c = k * q, m = int(r, 21, 90), x = [k + int(r, -3, 3), k + int(r, -3, 3), k + int(r, -3, 3)], N = m * q;
  if (c < 24 || c > 80 || c % 5 && c % 6 || uniq(x).length < 3 || sum(x) !== 3 * k || Math.min(...x) < 2) return undefined;
  return nu(r, l, `${m} ${a} ${p} have a mark. On each of three days, a ranger catches ${c} ${a} and lets them go again: ${and(x)} of them have a mark. ${form(r, `Use all three days. About how many ${a} are there?`, `Estimate the number of all the ${a} from the three days.`)}`, N, [...x.filter((y) => isInt((m * c) / y)).map((y): NC => [(m * c) / y, `That uses only the day with ${y}.`]), [3 * N, "Three days do not make three times as many. Take the mean of the three days."], [m + 3 * c, `That only adds the ${a} that were caught.`], [c * q, `Multiply the ${m} marked ${a} by ${q}, not the ${c}.`], [m * k, `Multiply by ${q}, not by ${k}: ${c} ${D} ${k} = ${q}.`], [m * (q - 1), `Compare the ${k} with all ${c}, not with those that have no mark.`], [N / 3, "Divide only the marked ones by 3, not the result."]].filter(([y]) => y !== N) as NC[], `The mean of the three days is ${sum(x)} ${D} 3 = ${k}. ${capW({ m, k, q, c, N })}`);
});
const psE1 = retry((r, l) => {
  const [a, p, pd] = pick(r, AN), g = cap2(r), { m, k, q, c, N } = g;
  return nu(r, l, `About ${cm(N)} ${a} live ${p}, and ${m} of them have a mark. A ranger catches ${c} ${a} ${pd}. ${form(r, "About how many with a mark do you expect?", "How many of them will probably have a mark?")}`, k, [[c - k, `Those are the ${a} with no mark.`], [q, `One of ${q} ${a} has a mark. Divide ${c} by ${q}.`], [m, `Not all marked ${a} are caught at once.`], [k * 2, "That is twice too many."], [abs(m - c), "Do not subtract. The part with a mark stays the same."], [k + 2, `Check: ${c} ${D} ${q} = ${k}.`], [k - 2, `Check: ${c} ${D} ${q} = ${k}.`]], `${cm(N)} ${D} ${m} = ${q}, so one of ${q} ${a} has a mark. ${c} ${D} ${q} = ${k}.`);
});
const psE2 = retry((r, l) => {
  const [a, p] = pick(r, AN), g = cap2(r), { m, k, c, N, q } = g, d = 10 * int(r, 3, 30), old = N - d;
  if (old < N / 3) return undefined;
  return nu(r, l, `Last year, about ${cm(old)} ${a} lived ${p}. This year, a ranger marks ${m} ${a}. Later, ${k} of ${c} caught ${a} have a mark. ${form(r, `About how many more ${a} are there than last year?`, "By about how much has the number grown?")}`, d, [[N, "That is the number of this year. Compare it with last year."], [N + old, "That adds the two years. Subtract them."], [abs(old - m), `The ${m} are only the marked ones, not all ${a} of this year.`], [abs(old - c * q), `Multiply the ${m} marked ${a} by ${q}, not the ${c}.`], [d + m, `The marked ${a} are counted twice.`], [d - 10, "Check the subtraction."], [d + 20, "Check the subtraction."]], `${capW(g)} ${cm(N)} ${M} ${cm(old)} = ${d}.`);
});
/** what goes wrong, where the estimate leads (0 too high, 1 too low, 2 no change), why */
const BAD: [string, number, string][] = [
  ["Some of the marks fall off before the second catch", 0, "Fewer marked ones are found, so the whole number seems greater."], ["The marked # hide from the ranger", 0, "Fewer marked ones are found, so the whole number seems greater."], ["Many of the marked # move away", 0, "Fewer marked ones are found, so the whole number seems greater."],
  ["The marked # are easier to catch again", 1, "More marked ones are found, so the whole number seems smaller."], ["The ranger goes only to the place where the marked # stay together", 1, "More marked ones are found, so the whole number seems smaller."], ["The ranger looks for # with a mark in the second catch", 1, "More marked ones are found, so the whole number seems smaller."],
  ["Marked and other # mix well and are caught by chance", 2, "Then the part with a mark is about the same in the catch and in all."], ["The marks stay on, and all # have the same chance to be caught", 2, "Then the part with a mark is about the same in the catch and in all."],
];
const psF = retry((r, l) => {
  const [a, p] = pick(r, AN), g = pick(r, [0, 1, 2]), [w, k, y] = pick(r, BAD.filter((x) => x[1] === g));
  return pickQ(r, l, `To estimate the number of ${a} ${p}, a ranger marks some and makes a second catch. ${w.replace("#", a)}. ${form(r, "How will the estimate be?", "What do you expect of the estimate?")}`, RES[k], RES.map((x, i): TCand => [x, i === 3 ? "No sample gives the exact number for sure." : i === 2 ? "The part with a mark is not the same any more." : k === 2 ? "Nothing pulls this estimate to one side." : "Think it through with numbers: it is the other way around."]).filter((_, i) => i !== k), y);
});

// ======================= 6.3.1: compare populations using box plots (Metric and US) =======================
const iq = (b: L) => b[3] - b[1], big1 = (f: (x: L) => number, a: L, b: L): [L, L, string, string] => (f(a) > f(b) ? [a, b, "A", "B"] : [b, a, "B", "A"]);
const cbA = retry((r, l) => {
  const c = mix(r), B = boxes(r, 2, ([a, b]) => iq(a) !== iq(b)), [p, q, P, Q] = big1(iq, B.b[0], B.b[1]), v = iq(p) - iq(q);
  return nu(r, l, form(r, `How much greater is the interquartile range of ${P} than of ${Q}?`, `By how much is the box of ${P} longer than the box of ${Q}?`), v, [[iq(p), `That is the interquartile range of ${P}.`], [iq(q), `That is the interquartile range of ${Q}.`], [abs(span(p) - span(q)), "That compares the ranges, from end to end."], [abs(p[2] - q[2]), "That compares the medians."], [abs(p[3] - q[3]), "That compares only the right ends of the boxes."], [abs(p[1] - q[1]), "That compares only the left ends of the boxes."], [iq(p) + iq(q), "That adds the two. Subtract them."]].filter(([y]) => y !== v) as NC[], `${P}: ${p[3]} ${M} ${p[1]} = ${iq(p)}. ${Q}: ${q[3]} ${M} ${q[1]} = ${iq(q)}. ${iq(p)} ${M} ${iq(q)} = ${v}.`, { ex: bx(B, c) });
});
const cbB = retry((r, l) => {
  const c = mix(r), k = int(r, 0, 3), B = boxes(r, 2, ([a, b]) => { const [p, q] = [a, b]; return k === 0 ? q[2] < p[1] : k === 1 ? q[2] > p[1] && q[2] < p[3] && q[2] !== p[2] : k === 2 ? q[2] > p[3] : q[2] === p[2]; }), sw = half(r), [P, Q] = sw ? "BA" : "AB", b = sw ? [B.b[1], B.b[0]] : B.b, [x, y] = B.b;
  const t = [`To the left of the box of ${P}`, `In the box of ${P}, beside its median`, `To the right of the box of ${P}`, `Exactly at the median of ${P}`];
  return pickQ(r, l, form(r, `Where does the median of ${Q} lie?`, `Compare the median of ${Q} with the box of ${P}. Where is it?`), t[k], t.map((z): TCand => [z, `Compare it with the box of ${P}, from ${x[1]} to ${x[3]}.`]).filter((_, i) => i !== k), `The median of ${Q} is ${y[2]}. The box of ${P} goes from ${x[1]} to ${x[3]}, with the median ${x[2]}.`, bx({ ...B, b }, c));
});
const cbC = retry((r, l) => {
  const c = mix(r), i = int(r, 1, 3), j = pick(r, [1, 2, 2, 3]), B = boxes(r, 2, ([a, b]) => a[i] === b[j] && (i !== j || i === 2 || abs(a[2] - b[2]) > 1)), sw = half(r), [P, Q] = sw ? "BA" : "AB", b = sw ? [B.b[1], B.b[0]] : B.b, up = half(r), v = up ? 100 - 25 * i : 25 * i, x = B.b[0][i];
  return pc(r, l, form(r, `About what percent of ${P} is ${up ? "greater" : "less"} than the ${W5[j]} of ${Q}?`), v, [[25, "Each of the four parts is one quarter. Count the parts."], [50, "Each of the four parts is one quarter. Count the parts."], [75, "Each of the four parts is one quarter. Count the parts."], [100, "Some of the numbers lie on the other side."], [x < 95 ? x : 0, `That is the ${W5[j]} of ${Q}, not a percent.`], [20, "The four parts have 25% each, not 20%."], [80, "The four parts have 25% each, not 20%."]].filter(([y]) => y !== v) as NC[], `The ${W5[j]} of ${Q} is ${x}, and that is the ${W5[i]} of ${P}. ${["", "One quarter", "Half", "Three quarters"][v / 25]} of ${P} ${v === 75 ? "lie" : "lies"} on this side.`, bx({ ...B, b }, c));
});
/** "The fish of A usually measure more": a sentence about two populations */
const usual = (c: Cx, P: string, Q: string): [string, TCand[]] => [`${cap(c.es)} of ${P} usually ${c.v} more`, [[`${cap(c.es)} of ${Q} usually ${c.v} more`, "It is the other way around."], [`All of ${P} ${c.v} more than all of ${Q}`, "The two plots overlap, so this is not true for all."], ["Both groups are about the same", "The two centers are clearly apart."]]];
const cbD = retry((r, l) => {
  const c = mix(r), B = boxes(r, 2, ([a, b]) => { const [p, q] = big1((x) => x[2], a, b); return p[2] > q[3] + 0 && p[1] > q[2] && p[0] < q[4] && p[3] > q[3]; }), [p, q, P, Q] = big1((x) => x[2], B.b[0], B.b[1]), [a, w] = usual(c, P, Q);
  return pickQ(r, l, form(r, "A and B are random samples. What can you say?", "Two random samples: which sentence fits?"), a, w, `The median of ${P}, ${p[2]}, is greater than the median of ${Q}, ${q[2]}, and most of the box of ${P} lies farther to the right.`, bx(B, c));
});
/** two boxes of the same length whose medians are k boxes apart */
const twin = (r: Rnd, k: number) => re(() => {
  const st = pick(r, [1, 2, 5]), from = st * 5 * int(r, 0, st === 5 ? 1 : 5), w = int(r, 4, 8), one = (m: number) => { const a = m - int(r, 1, w - 1); return [a - int(r, 1, 4), a, m, a + w, a + w + int(r, 1, 4)]; }, m = int(r, 3, 12), b = shuffled(r, [one(m), one(m + k * w)]);
  return isInt(k * w) && b.every((x) => x[0] >= 0 && x[4] <= 20) && from + st * Math.min(b[0][0], b[1][0]) > 0 ? { from, st, b: b.map((x) => x.map((y) => from + st * y)) } : undefined;
});
const cbE = retry((r, l) => {
  const c = mix(r), k = pick(r, [0.5, 1.5, 2, 2.5, 1.5, 2.5]), B = twin(r, k), [p, q] = big1((x) => x[2], B.b[0], B.b[1]), d = p[2] - q[2], w = iq(p);
  return nd(r, l, form(r, "The medians are how many interquartile ranges apart?", "By how many interquartile ranges do the medians differ?"), k, [[d, "That is the difference of the medians. Divide it by the interquartile range."], [w, "That is the interquartile range of both."], [d - w, "Do not subtract. Divide."], [k + 1, `Check: ${w} ${X} ${F(k + 1)} = ${F(w * (k + 1))}, not ${d}.`], [k * 2, "That divides by only half of a box."], [k / 2, "That is only half of it."], [k + 0.5, `Check: ${w} ${X} ${F(k + 0.5)} = ${F(w * (k + 0.5))}, not ${d}.`]].filter(([y]) => ten(y as number)) as NC[], `The medians differ by ${p[2]} ${M} ${q[2]} = ${d}. Both boxes are ${w} long, and ${d} ${D} ${w} = ${F(k)}.`, bx(B, c));
});
const cbF = retry((r, l) => {
  const c = mix(r), B = boxes(r, 2, ([a, b]) => abs(a[2] - b[2]) >= 3 && abs(iq(a) - iq(b)) >= 3 && span(a) !== span(b) && iq(a) > iq(b) === span(a) > span(b)), [p, q, P, Q] = big1((x) => x[2], B.b[0], B.b[1]), [w, s, , S] = big1(iq, B.b[0], B.b[1]), t = (x: string, y: string) => (x === y ? `${x} is greater and varies less` : `${x} is greater, but ${y} varies less`), O = S === "A" ? "B" : "A";
  return pickQ(r, l, form(r, "Which is usually greater, and which varies less?", "Compare center and spread. Which sentence is true?"), t(P, S), [[t(Q, S), "Compare the medians again."], [t(P, O), "A shorter box means that the numbers vary less."], [t(Q, O), "Compare the medians and the lengths of the boxes again."]], `The median of ${P} is greater: ${p[2]} > ${q[2]}. The box of ${S} is shorter: ${iq(s)} < ${iq(w)}.`, bx(B, c));
});

// ======================= 6.4.1: compare populations using dot plots (Metric and US) =======================
/** two dot plots over the same numbers: at most 4 dots high, n dots each */
type Two = { from: number; a: L; b: L; A: L; B: L };
const lst = (from: number, xs: L) => xs.flatMap((f, i) => Array.from({ length: f }, () => from + i));
const hill = (r: Rnd, k: number, n: number): L => { const w = int(r, 4, 6), s = int(r, 0, k - w), x = Array.from({ length: k }, () => 0); for (let i = 0; i < n;) { const j = s + Math.floor(((r() + r()) * w) / 2); if (x[j] < 4) { x[j]++; i++; } } return x; };
const twoP = (r: Rnd, c: Cx, ns: L, ok: (t: Two) => boolean): Two => re(() => {
  const n = pick(r, ns), a = hill(r, 9, n), b = hill(r, 9, n), on = a.map((x, i) => x + b[i]), i = on.findIndex((x) => x > 0), k = 9 - [...on].reverse().findIndex((x) => x > 0);
  if (k - i < 6) return undefined;
  const from = int(r, c.lo, Math.min(45, c.hi) - 9), A = a.slice(i, k), B = b.slice(i, k), t = { from, a: A, b: B, A: lst(from, A), B: lst(from, B) };
  return ok(t) ? t : undefined;
});
const tp = (t: Two, c: Cx): Ex => ({ pic: { kind: "dplot", from: t.from, xs: t.a, two: t.b, t: c.t } as DPlot });
const cdA = retry((r, l) => {
  const c = mix(r), k = half(r), f = k ? med : span, w = k ? "median" : "range", t = twoP(r, c, [7, 9, 10], (t) => f(t.A) !== f(t.B) && isInt(med(t.A)) && isInt(med(t.B))), [p, q, P, Q] = big1(f, t.A, t.B), v = f(p) - f(q);
  return nu(r, l, form(r, `How far apart are the ${w}s of A and B?`, `The ${w} of ${P} is how much greater than that of ${Q}?`), v, [[f(p), `That is the ${w} of ${P}.`], [f(q), `That is the ${w} of ${Q}.`], [abs(span(p) - span(q)), "That compares the ranges."], [abs(med(p) - med(q)), "That compares the medians."], [abs(Math.max(...p) - Math.max(...q)), "That compares the greatest numbers."], [abs(p[0] - q[0]), "That compares the least numbers."], [f(p) + f(q), "That adds the two. Subtract them."], [v + 1, "Count the dots again."], [v + 2, "Count the dots again."]].filter(([y]) => y !== v) as NC[], `The ${w} of ${P} is ${f(p)}, the ${w} of ${Q} is ${f(q)}. ${f(p)} ${M} ${f(q)} = ${v}.`, { ex: tp(t, c) });
});
const cdB = retry((r, l) => {
  const c = mix(r), t = twoP(r, c, [8, 9, 10], (t) => { const v = [t.A.filter((x) => x > Math.max(...t.B)).length, t.B.filter((x) => x > Math.max(...t.A)).length]; return Math.max(...v) >= 2 && Math.max(...v) < t.A.length; }), [p, q, P, Q] = big1((x) => Math.max(...x), t.A, t.B), g = Math.max(...q), v = p.filter((x) => x > g).length;
  return nu(r, l, form(r, `How many dots of ${P} are greater than all dots of ${Q}?`, `How many numbers in ${P} are greater than every number in ${Q}?`), v, [[p.filter((x) => x >= g).length, `${g} itself is also in ${Q}, so it does not count.`], [p.length - v, `These dots of ${P} are not greater than ${g}.`], [p.length, `Those are all the dots of ${P}.`], [uniq(p.filter((x) => x > g)).length, "Count the dots, not the numbers under them."], [Math.max(...p) - g, "That is how far apart the greatest numbers are."], [v + 1, "Count the dots again."], [v - 1, "Count the dots again."]].filter(([y]) => y !== v) as NC[], `The greatest number of ${Q} is ${g}. In ${P}, ${v} dots are to the right of it.`, { ex: tp(t, c) });
});
const cdC = retry((r, l) => {
  const c = mix(r), t = twoP(r, c, [5, 8, 10, 10], (t) => { const d = abs(mean(t.A) - mean(t.B)); return ten(mean(t.A)) && ten(mean(t.B)) && d >= 0.5 && ten(d) && abs(d - abs(med(t.A) - med(t.B))) > 1e-6; }), [p, q, P, Q] = big1(mean, t.A, t.B), v = Math.round((mean(p) - mean(q)) * 10) / 10;
  return nd(r, l, form(r, `How much greater is the mean of ${P} than of ${Q}?`, `By how much do the means of A and B differ?`), v, [[sum(p) - sum(q), `That is the difference of the sums. Divide by ${p.length}.`], [abs(med(p) - med(q)), "That compares the medians."], [abs(Math.max(...p) - Math.max(...q)), "That compares the greatest numbers."], [abs(p[0] - q[0]), "That compares the least numbers."], [v + 1, "Check the two sums."], [v - 0.5, "Check the two sums."], [v + 0.5, "Check the two sums."]].filter(([y]) => ten(y as number) && abs((y as number) - v) > 1e-6) as NC[], `${P}: ${sum(p)} ${D} ${p.length} = ${F(mean(p))}. ${Q}: ${sum(q)} ${D} ${q.length} = ${F(mean(q))}. ${F(mean(p))} ${M} ${F(mean(q))} = ${F(v)}.`, tp(t, c));
});
const cdD = retry((r, l) => {
  const c = mix(r), t = twoP(r, c, [8, 9, 10], (t) => { const [p, q] = big1(med, t.A, t.B); return med(p) - med(q) >= 3 && mean(p) - mean(q) >= 2 && Math.min(...p) <= Math.max(...q); }), [p, q, P, Q] = big1(med, t.A, t.B), [a, w] = usual(c, P, Q);
  return pickQ(r, l, form(r, "A and B are random samples. What can you say?", "Two random samples: which sentence fits?"), a, w, `The median of ${P} is ${F(med(p))}, and the median of ${Q} is only ${F(med(q))}.`, tp(t, c));
});
const cdE = retry((r, l) => {
  const c = mix(r), n = pick(r, [8, 10]), base = hill(r, 6, n), s = int(r, 2, 5), up = half(r);
  const xs = base.slice(base.findIndex((x) => x > 0), 6 - [...base].reverse().findIndex((x) => x > 0)), k = xs.length + s, lo = [...xs, ...Array.from({ length: s }, () => 0)], hi = [...Array.from({ length: s }, () => 0), ...xs], from = int(r, c.lo, Math.min(45, c.hi) - 10), D1 = Math.round(mad(lst(0, xs)) * 100) / 100, v = s / D1;
  if (k > 10 || !ten(D1) || D1 < 0.5 || !ten(v) || D1 === 1 || abs(mad(lst(0, xs)) - D1) > 1e-9) return undefined;
  const t: Two = { from, a: up ? hi : lo, b: up ? lo : hi, A: [], B: [] };
  return nd(r, l, form(r, `Each MAD is ${F(D1)}. The means are how many MADs apart?`, `Both MADs are ${F(D1)}. How many MADs apart are the means?`), Math.round(v * 10) / 10, [[s, `That is the difference of the means. Divide it by ${F(D1)}.`], [D1, "That is the mean absolute deviation of both."], [s * D1, "Do not multiply. Divide."], [s - D1, "Do not subtract. Divide."], [s + D1, "Do not add. Divide."], [v / 2, "That is only half of it."], [v * 2, "That is twice too much."]].filter(([y]) => (y as number) > 0 && ten(y as number)) as NC[], `${up ? "A" : "B"} is the same plot as ${up ? "B" : "A"}, moved ${s} to the right. So the means differ by ${s}, and ${s} ${D} ${F(D1)} = ${F(v)}.`, tp(t, c));
});
const cdF = retry((r, l) => {
  const c = mix(r), t = twoP(r, c, [8, 10], ({ A, B }) => [mean(A) - mean(B), med(A) - med(B), span(A) - span(B), Math.max(...A) - Math.max(...B), Math.min(...A) - Math.min(...B)].every((d) => abs(d) > 0.4) && mean(A) > mean(B) !== span(A) > span(B) === half(r));
  const S: [(x: L) => number, string, string][] = [[mean, "a greater mean", "mean"], [med, "a greater median", "median"], [span, "a greater range", "range"], [(x) => Math.max(...x), "the greatest number of all", "greatest number"]];
  const s = shuffled(r, S).map(([f, t1, w]) => { const [p, q, P, Q] = big1(f, t.A, t.B); return { g: `${P} has ${t1}`, b: `${Q} has ${t1}`, y: `The ${w} of ${P} is ${F(Math.round(f(p) * 100) / 100)}, and that of ${Q} is ${F(Math.round(f(q) * 100) / 100)}.`, ok: ten(f(p)) && ten(f(q)) }; });
  if (!s.every((x) => x.ok)) return undefined;
  return pickQ(r, l, form(r, "Compare A and B. Which sentence is true?", "Which sentence about A and B is true?"), s[0].g, s.slice(1).map((x): TCand => [x.b, x.y]), s[0].y, tp(t, c));
});

const QZ = {
  pp: Q6(ppA, ppB, ppC, ppD, ppE, alt(ppF1, ppF2)), rb: Q6(rbA, rbB, rbC, rbD, rbE, rbF), es: Q6(esA, esB, esC, esD, esE, esF),
  cg: Q6(cgA, cgB, cgC, cgD, cgE, cgF), bx: Q6(bxA, bxB, bxC, bxD, bxE, alt(bxF1, bxF2)), mi: Q6(miA, miB, miC, miD, miE, alt(miF1, miF2)),
  ps: Q6(psA, psB, psC, psD, alt(psE1, psE2), psF), cb: Q6(cbA, cbB, cbC, cbD, cbE, cbF), cd: Q6(cdA, cdB, cdC, cdD, cdE, cdF),
};
const IM: Record<keyof typeof QZ, IntroPart[]> = {
  pp: I("The whole and a part", "The population is the whole group that you want to know about. It can be people, but also books, trees or bulbs. A sample is a part of the population that you really ask, count or test. You use a sample when the population is very large, or when a test spoils the things. A small group you can ask as a whole. What you see in a sample is an estimate for the population, never a sure result. To see how large a sample is, divide it by the population and write a percent.", "A town has 90,000 people, and 450 of them are asked. The sample is 450 ÷ 90,000 = 0.005 of the population, or **0.5%**."),
  rb: I("A fair picture", "A sample is representative if it looks like a small picture of the population: each group has the same part in it. The best way to get one is chance. In a random sample, everyone in the population has the same chance to be picked, by a computer or from a box with all names. A sample is biased if some have a better chance than others: only friends, only one place, only people who want to answer. A biased sample leads to one side, and it does not help to make it larger.", "If 900 of 1,500 people are adults, that is 60%. So a representative sample of 250 people has **150** adults."),
  es: I("From the sample to all", "A random sample is like the population, only smaller. So the parts are about the same. Divide the population by the sample to see how many times larger it is, and multiply the number in the sample by it. Or find the percent in the sample, and take the same percent of the population. If the sample has a list of numbers, find the mean first, and multiply it by the number of all. Never add or subtract the difference between sample and population. The result is an estimate.", "18 of 200 people in a sample have a boat. The state has 500,000 people, 2,500 times as many: 2,500 × 18 = **45,000**."),
  cg: I("Read first, then calculate", "A chart shows the data, and you find the numbers in it. Read each bar at the scale. In a dot plot, every dot is one number. In a frequency table, the second row tells how often each number comes. Then use the numbers: the mean is the sum divided by how many there are, the median is the middle one in order, the mode comes most often, and the range is the greatest minus the least. If a bar is missing and you know the mean, find the sum of all bars first.", "Four bars of 100, 120, 150, and 190 have the sum 560, so the mean is 560 ÷ 4 = **140**."),
  bx: I("A sample in five numbers", "A box plot shows the least number, the first quartile, the median, the third quartile, and the greatest number of a sample. They cut the sample into four parts with about one quarter of the data each. If the sample is random, the same is true for the population: about one quarter of all lies in each part. The box is the middle half, and its length is the interquartile range. A box plot does not show how many numbers there are, and it does not show the mean.", "If the box of a sample goes from 300 to 437, the interquartile range is 437 − 300 = **137**, and about half of all lie between these numbers."),
  mi: I("More samples, better estimates", "Two random samples of the same population are almost never the same: chance picks others each time. So one sample can be a little off. Take several, and see how far apart their results are. If they lie close together, you can trust them. For the best estimate, use all of them. If the samples are equally large, take the mean of their results. If they are not, put them together into one large sample first. Large samples vary less than small ones, but only if they are random.", "Samples of 4,000 people have 2,100, 2,300, and 2,500 yes answers. The mean is 6,900 ÷ 3 = **2,300**, so about 57.5% say yes."),
  ps: I("Count what you cannot count", "How many fish live in a lake? Catch some, mark them, and let them go. When they have mixed with the others, catch some again. The part with a mark is about the same in the second catch and in the whole lake. That gives a proportion: marked over all in the lake equals marked over all in the catch. The same way works for beans in a jar. It is only a good estimate if the marks stay on, and if all have the same chance to be caught.", "150 fish are marked. Later, 5 of 200 have a mark, that is one of 40. So there are about 40 × 150 = **6,000** fish."),
  cb: I("Two boxes, two populations", "Two box plots of random samples help you to compare two populations. Start with the center: the greater median tells which group usually has the greater numbers. Then look at the spread: a short box means that the numbers vary less. If the plots overlap, the sentence is not true for all, only usually. To see if a difference is large, divide the difference of the medians by the interquartile range. If the result is 2 or more, the two groups are clearly different.", "Medians 260 and 440, both boxes 120 long: 440 − 260 = 180, and 180 ÷ 120 = 1.5. The medians are 1.5 interquartile ranges apart."),
  cd: I("Dots side by side", "Two dot plots over the same numbers show two samples at once. Compare the centers with the means or the medians, and the spread with the ranges. If one plot stands farther to the right, its population usually has the greater numbers. Dots over the same numbers are the overlap. The mean absolute deviation, MAD for short, tells how far the numbers are from their mean on average. Divide the difference of the means by the MAD: the more MADs, the clearer the difference.", "The means are 130 and 154, and both MADs are 15. 154 − 130 = 24, and 24 ÷ 15 = 1.6. The means are 1.6 MADs apart."),
};
const { CH, CU } = makers(QZ, IM);
export const CHAPTERS: GkChapter[] = [
  CH("6.1.1", "pp"), CH("6.1.2", "rb"), CH("6.2.1", "es"), CH("6.2.2", "cg"), CU("6.2.3", "bx"), CH("6.2.4", "mi"), CH("6.2.5", "ps"), CU("6.3.1", "cb"), CU("6.4.1", "cd"),
];
