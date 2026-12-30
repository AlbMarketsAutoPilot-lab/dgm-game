// Math mode M9, Grade 5 Topic 11
// ==== Topic 11: Understand Volume Concepts (Common Core 5.MD.C.3-5). Grade 4 Topic 17 has one chapter on the volume of a
// box (cubes in a picture, one layer, length × width × height, a missing height, two boxes). Topic 11 goes on: a prism only
// started (one full layer and a column), cubes nobody sees, the same cubes in other layers; figures that are not prisms
// (cubes on each layer, copies, cubes to fill a prism, tunnels and corners taken out); expressions for a volume, what a
// part of one stands for, which one is wrong; base area × height, the edge of a cube, longer and wider prisms; compound
// figures with labeled edges (cut or not, a missing height, a hole); stories with one step (depth of water, floor area) and
// more steps (packing, filling, cost, water that rises or is poured over); comparing boxes by volume and by edges.
// Chapters with standard units have two versions: Metric (centimeters, meters) and US (inches, feet), each with its own
// numbers; the unit-cube chapters (11.1.1, 11.1.2, 11.2.1, 11.2.3) have none. Introductions write operations in words. ====
import { differing, offWays } from "../distinct";
import { type GkChapter, int, pick, type Rnd, shuffled } from "../gk";
import type { IntroPart, Level, Question } from "../course";
import type { CountPic } from "../../render/art-count";
import { by, C, type Cand, cm, D, form, type Gen, I, nq, Q6, re, type TCand, tq, who, X } from "./shared";

let US = false;
type U = { s: string; c: string; q: string; w: string; w1: string };
const CM: U = { s: "cm", c: "cubic centimeters", q: "square centimeters", w: "centimeters", w1: "centimeter" }, IN: U = { s: "in.", c: "cubic inches", q: "square inches", w: "inches", w1: "inch" };
const MT: U = { s: "m", c: "cubic meters", q: "square meters", w: "meters", w1: "meter" }, FT: U = { s: "ft", c: "cubic feet", q: "square feet", w: "feet", w1: "foot" };
const small = () => (US ? IN : CM), large = () => (US ? FT : MT), any = (rnd: Rnd) => (rnd() < 0.6 ? small() : large());
type T3 = [number, number, number];
const vol = ([l, w, h]: T3) => l * w * h;
const alt = (...f: Gen[]): Gen => (rnd, level) => pick(rnd, f)(rnd, level);
/** a × b × c = product */
const prod = (...n: number[]) => `${n.map(cm).join(` ${X} `)} = ${cm(n.reduce((a, b) => a * b, 1))}`;
/** a number answer; near mistakes are steps of 10 from 100 on */
const num = (level: Level, q: string, n: number, cands: Cand[], how: string, extra: Partial<Question> = {}) => nq(level, q, n, cands, how, n >= 100 ? 10 : 1, extra);
const dims = ([l, w, h]: T3, u: U) => `${l} ${u.s} long, ${w} ${u.s} wide, and ${h} ${u.s} tall`;
const byBy = ([l, w, h]: T3, u: U) => `${l} ${u.s} by ${w} ${u.s} by ${h} ${u.s}`;
/** the usual slips for the volume of one prism */
const slips = ([l, w, h]: T3): Cand[] => [[l + w + h, "That adds the three edges; multiply them."], [l * w, "That is only the area of the base."], [(l + w) * h, "That adds the length and the width; multiply them."], [2 * (l * w + l * h + w * h), "That is the area of all the faces, not the volume."], [l * w * (h + 1), "That is one layer too many."], [l * w * (h - 1), "That is one layer too few."]];

// ======================= unit cubes =======================
type Cell = [number, number, number];
/** heights[y][x] in cubes, y = 0 in front */
const cellsOf = (hm: number[][]): Cell[] => hm.flatMap((r, y) => r.flatMap((h, x) => Array.from({ length: h }, (_, z): Cell => [x, y, z])));
const build = (hm: number[][]): { pic: CountPic } => ({ pic: { kind: "build", cells: cellsOf(hm), mid: true } });
const full = ([l, w, h]: T3) => Array.from({ length: w }, () => Array.from({ length: l }, () => h));
/** the bottom layer of a prism and one column in the back left corner */
const start = ([l, w, h]: T3) => full([l, w, 1]).map((r, y) => r.map((_, x) => (y === w - 1 && x === 0 ? h : 1)));
/** cubes that show at least one face in the drawing (top, front or right) */
const shows = (hm: number[][]) => { const c = cellsOf(hm), has = new Set(c.map((p) => p.join())); return c.filter(([x, y, z]) => !(has.has([x, y, z + 1].join()) && has.has([x + 1, y, z].join()) && has.has([x, y - 1, z].join()))).length; };
const box = (rnd: Rnd, ok: (b: T3) => boolean = () => true): T3 => re(() => { const b: T3 = [int(rnd, 3, 6), int(rnd, 2, 4), int(rnd, 2, 5)]; return b[1] + b[2] <= 8 && ok(b) ? b : undefined; });
const layers = ([l, w, h]: T3) => `Each layer has ${prod(l, w)} cubes, and there are ${h} layers: ${prod(l * w, h)}.`;
const CU = "cubic units";

const uCount: Gen = (rnd, level) => {
  const b = box(rnd, (b) => vol(b) >= 18), [l, w, h] = b, V = vol(b);
  return num(level, form(rnd, `This rectangular prism is built of unit cubes. What is its volume, in ${CU}?`, `Each cube in this prism has a volume of 1 cubic unit. What is the volume of the whole prism, in ${CU}?`), V, [[shows(full(b)), "That counts only the cubes that show."], [l * w, "That is one layer only."], [l * h + w * h + l * w, "That counts the squares on the faces you see."], [l + w + h, "That adds the edges; multiply them."], [V + l * w, "That is one layer too many."]], layers(b), build(full(b)));
};
const uLayer: Gen = (rnd, level) => {
  const [n, h] = [int(rnd, 8, 30), int(rnd, 3, 9)];
  return num(level, form(rnd, `A rectangular prism has ${h} layers of unit cubes. There are ${n} cubes in each layer. What is its volume, in ${CU}?`, `Each layer of a prism has ${n} unit cubes, and the prism is ${h} layers tall. What is its volume, in ${CU}?`), n * h, [[n + h, "That adds; every layer has all its cubes, so multiply."], [n * (h - 1), "That is one layer too few."], [n * (h + 1), "That is one layer too many."], [n * h + h, "That is one cube too many in each layer."]], `${h} layers of ${n} cubes: ${prod(n, h)}.`);
};
const uStart: Gen = (rnd, level) => {
  const b = box(rnd, (b) => b[2] >= 3), [l, w, h] = b, V = vol(b), n = l * w + h - 1;
  return num(level, `Here is the bottom layer of a prism and one column of its full height. What is the volume of the full prism, in ${CU}?`, V, [[n, "That counts the cubes that are there already."], [V - n, "Those are the cubes that are still missing."], [l * w * (h - 1), "That leaves out one layer."], [l * w + h, "That adds the height; multiply by it."], [l * w * (h + 1), "That is one layer too many."]], layers(b), build(start(b)));
};
const uFill: Gen = (rnd, level) => {
  const b = box(rnd, (b) => b[2] >= 3), [l, w, h] = b, V = vol(b), n = l * w + h - 1;
  return num(level, `Here is the bottom layer of a prism and one column of its full height. How many more unit cubes does the full prism need?`, V - n, [[V, "That is the whole prism; some cubes are there already."], [V - l * w, `The ${h - 1} cubes on top of the bottom layer are there already too.`], [n, "Those are the cubes that are there already."], [V - n + 1, "The corner cube at the bottom is counted once, not twice."], [V - n - l * w, "That leaves out one layer."]], `The prism has ${prod(l, w, h)} cubes, and ${l * w} + ${h - 1} = ${n} are there: ${V} − ${n} = ${V - n}.`, build(start(b)));
};
const uOff: Gen = (rnd, level) => {
  const b = box(rnd, (b) => b[2] >= 3), [l, w, h] = b, side = rnd() < 0.5, off = side ? w * h : l * w, V = vol(b);
  return num(level, `${side ? "The slice of cubes on the right side" : "The top layer of cubes"} is taken off this prism. What volume is left, in ${CU}?`, V - off, [[V, "That is the prism before."], [off, "Those are the cubes taken off."], [V - 1, "That takes off one cube only."], [V - 2 * off, "That takes off two of them."], [V - (side ? l * w : w * h), side ? "That takes off a layer from the top." : "That takes off a slice from the side."]], `The prism has ${prod(l, w, h)} cubes, and ${prod(side ? w : l, side ? h : w)} come off: ${V} − ${off} = ${V - off}.`, build(full(b)));
};
const uHid: Gen = (rnd, level) => {
  const b = box(rnd, ([l, w, h]) => (l - 1) * (w - 1) * (h - 1) >= 4), [l, w, h] = b, V = vol(b), s = shows(full(b));
  return num(level, `${who(rnd)} counts only the cubes that show in this picture: ${s}. How many cubes were not counted?`, V - s, [[V, "That is the volume of the whole prism."], [l * w, "That is one layer."], [s - l * w, "That takes one layer from the cubes that show."], [(l - 1) * (w - 1), "That is what is hidden in one layer; look at the layers below the top."], [V - s + h, "Some of those cubes show at the edges."]], `The prism has ${prod(l, w, h)} cubes, so ${V} − ${s} = ${V - s} were not counted.`, build(full(b)));
};
const uAgain: Gen = (rnd, level) => {
  const [b, k] = re((): [T3, number] | undefined => { const b = box(rnd), k = int(rnd, 2, 8), V = vol(b); return V >= 24 && V % k === 0 && k !== b[2] && V / k !== b[0] * b[1] && V / k >= 4 ? [b, k] : undefined; }), [l, w, h] = b, V = vol(b);
  return num(level, `All the cubes of this prism are built into a new prism with ${k} equal layers. How many cubes are in each new layer?`, V / k, [[l * w, "That is a layer of the first prism."], [V, "That is the number of all the cubes."], [V - k, `That subtracts; share the cubes among the ${k} layers.`], [l * w * k, `That is ${k} layers of the first prism.`], [V / k + k, `${V / k + k} in each of ${k} layers is more than ${V} cubes.`]], `The prism has ${prod(l, w, h)} cubes: ${V} ${D} ${k} = ${V / k}.`, build(full(b)));
};

// ---- irregular figures: steps that never hide a column ----
const fig = (rnd: Rnd, L: [number, number], W: [number, number], H: [number, number], ok: (hm: number[][]) => boolean = () => true) => re(() => {
  const l = int(rnd, ...L), w = int(rnd, ...W), h = int(rnd, ...H), hm: number[][] = [];
  for (let y = 0; y < w; y++) { hm.push([]); for (let x = l - 1; x >= 0; x--) hm[y][x] = int(rnd, Math.max(x < l - 1 ? hm[y][x + 1] : 0, y ? hm[y - 1][x] : 0), h); }
  const a = hm.flat(), n = a.reduce((p, q) => p + q, 0);
  return hm[w - 1][0] === h && hm[w - 1][l - 1] > 0 && hm[0][0] > 0 && new Set(a).size > 1 && n <= l * w * h - 4 && ok(hm) ? hm : undefined;
});
const tot = (hm: number[][]) => hm.flat().reduce((a, b) => a + b, 0), lay = (hm: number[][], z: number) => hm.flat().filter((h) => h > z).length, hi = (hm: number[][]) => Math.max(...hm.flat());
const NG = "There are no gaps under the cubes.", NU = "There are no gaps under these unit cubes.";
const byLayer = (hm: number[][]) => { const n = Array.from({ length: hi(hm) }, (_, z) => lay(hm, z)); return `Count by layers from the bottom: ${n.join(" + ")} = ${tot(hm)}.`; };
const iSlips = (hm: number[][]): Cand[] => { const V = tot(hm), T: T3 = [hm[0].length, hm.length, hi(hm)]; return [[shows(hm), "That counts only the cubes that show."], [lay(hm, 0), "That is the bottom layer only."], [vol(T), "That is a full prism around the figure."], [V - lay(hm, hi(hm) - 1), "That leaves out the top layer."], [V + lay(hm, 1), "That counts the second layer twice."]]; };
const iCount = (L: [number, number], W: [number, number], H: [number, number], lo: number): Gen => (rnd, level) => {
  const hm = fig(rnd, L, W, H, (hm) => tot(hm) >= lo);
  return num(level, `${form(rnd, `This figure is built of unit cubes. ${NG} What is its volume, in ${CU}?`, `What is the volume of this figure made of unit cubes, in ${CU}? ${NG}`)}`, tot(hm), iSlips(hm), byLayer(hm), build(hm));
};
const iLay: Gen = (rnd, level) => {
  const hm = fig(rnd, [3, 5], [2, 3], [2, 3], (hm) => lay(hm, 1) >= 4), a = lay(hm, 0), b = lay(hm, 1), low = rnd() < 0.4, r = low ? a : b;
  return num(level, `${NU} How many are in the ${low ? "bottom layer" : "second layer from the bottom"}?`, r, [[low ? b : a, low ? "That is the second layer." : "That is the bottom layer."], [tot(hm), "That is the whole figure."], [a - b, "Those are the cubes with nothing on top of them."], [hm[0].length * hm.length, "That is a full layer of a prism."]], `${low ? "Every column has one cube in the bottom layer, also the tall ones" : "Every column 2 or more cubes tall has one cube in the second layer"}: ${r}.`, build(hm));
};
const iCopy: Gen = (rnd, level) => {
  const hm = fig(rnd, [3, 4], [2, 3], [2, 3], (hm) => tot(hm) >= 9), k = int(rnd, 3, 6), V = tot(hm);
  return num(level, `${NU} ${who(rnd)} glues ${k} such figures together. What is the new volume, in ${CU}?`, V * k, [[V, "That is one figure only."], [V + k, `That adds ${k}; there are ${k} figures of ${V} cubes.`], [shows(hm) * k, "That counts only the cubes that show."], [V * (k - 1), "That is one figure too few."], [lay(hm, 0) * k, "That uses the bottom layer only."]], `${byLayer(hm)} ${k} figures: ${prod(V, k)}.`, build(hm));
};
const iFill: Gen = (rnd, level) => {
  const hm = fig(rnd, [3, 4], [2, 3], [3, 4], (hm) => tot(hm) >= 10 && hm[0].length * hm.length * hi(hm) - tot(hm) >= 6), T: T3 = [hm[0].length, hm.length, hi(hm)], V = tot(hm), P = vol(T);
  return num(level, `${NU} How many more make a full prism ${T[0]} cubes long, ${T[1]} wide, and ${T[2]} tall?`, P - V, [[P, "That is the full prism; some cubes are there already."], [V, "That is the figure as it is now."], [Math.abs(P - shows(hm)), "That uses only the cubes that show."], [P - lay(hm, 0), "That takes away the bottom layer only."], [T[0] * T[1] - lay(hm, T[2] - 1), "That finishes the top layer only."]], `The prism has ${prod(...T)} cubes. ${byLayer(hm)} ${P} − ${V} = ${P - V}.`, build(hm));
};
const iHole: Gen = (rnd, level) => {
  if (rnd() < 0.4) {
    const b: T3 = [int(rnd, 5, 9), int(rnd, 3, 6), int(rnd, 3, 7)], V = vol(b);
    return num(level, `A prism of unit cubes is ${b[0]} cubes long, ${b[1]} cubes wide, and ${b[2]} cubes tall. The cube at each of its corners is taken away. What volume is left, in ${CU}?`, V - 8, [[V, "That is the full prism."], [V - 4, "A prism has 8 corners: 4 at the top and 4 at the bottom."], [V - 1, "That takes away one cube only."], [V - 12, "A prism has 12 edges, but 8 corners."], [V + 8, "That adds the corner cubes; take them away."]], `The prism has ${prod(...b)} cubes and 8 corners: ${V} − 8 = ${V - 8}.`);
  }
  const b: T3 = [int(rnd, 5, 10), int(rnd, 4, 7), int(rnd, 4, 7)], [p, q] = [int(rnd, 1, 3), int(rnd, 2, 3)], V = vol(b), t = p * q * b[0];
  return num(level, `A prism of unit cubes is ${b[0]} cubes long, ${b[1]} cubes wide, and ${b[2]} cubes tall. A tunnel ${p} ${p === 1 ? "cube" : "cubes"} wide and ${q} cubes tall goes through its whole length. What volume is left, in ${CU}?`, V - t, [[V, "That is the full prism."], [t, "That is the volume of the tunnel."], [V - p * q, "That takes away one slice of the tunnel; it goes through the whole length."], [V + t, "That adds the tunnel; take it away."], [V - (p + q) * b[0], "That adds the sides of the tunnel; multiply them."]], `The prism has ${prod(...b)} cubes, the tunnel ${prod(p, q, b[0])}: ${V} − ${t} = ${V - t}.`);
};

// ======================= expressions =======================
type ECand = [string, number, string];
/** An expression answer: the slips whose value is not the volume (undefined when fewer than three are left). */
const eq = (rnd: Rnd, level: Level, q: string, a: string, V: number, cands: ECand[], why: string, extra: Partial<Question>): Question | undefined => {
  const ok = cands.filter(([e, x], i) => x !== V && cands.findIndex(([f]) => f === e) === i).map(([e, , t]): TCand => [e, t]);
  return ok.length < 3 ? undefined : tq(level, q, a, [ok[0], ...shuffled(rnd, ok.slice(1))], why, extra);
};
const dif = ([l, w, h]: T3) => l !== w && w !== h && l !== h;
const eVol: Gen = (rnd, level) => re(() => {
  const b = box(rnd, dif), [l, w, h] = b, V = vol(b);
  return eq(rnd, level, form(rnd, "Which expression gives the volume of this prism, in unit cubes?", "Which expression gives the number of all the unit cubes in this prism?"), `${l} ${X} ${w} ${X} ${h}`, V, [[`${l} + ${w} + ${h}`, l + w + h, "That adds the edges."], [`${l} ${X} ${w} + ${h}`, l * w + h, `That adds ${h} cubes to one layer; there are ${h} layers.`], [`${l} ${X} ${w}`, l * w, "That is one layer only."], [`(${l} + ${w}) ${X} ${h}`, (l + w) * h, `A layer has ${l} ${X} ${w} cubes, not ${l} + ${w}.`], [`${l} ${X} ${w} ${X} ${h + 1}`, l * w * (h + 1), `The prism has ${h} layers.`]], `Length ${l}, width ${w}, height ${h}: ${prod(l, w, h)} cubes.`, build(full(b)));
});
const eLay: Gen = (rnd, level) => re(() => {
  const b = box(rnd, dif), [l, w, h] = b, V = vol(b), k = pick(rnd, [0, 1, 2]);
  const [n, a, c, d] = ([["layers lying one on another", l, w, h], ["slices standing one behind another", l, h, w], ["slices standing side by side", w, h, l]] as [string, number, number, number][])[k];
  return eq(rnd, level, `This prism is made of ${d} equal ${n}. Which expression counts its cubes this way?`, `(${a} ${X} ${c}) ${X} ${d}`, V, [[`(${a} ${X} ${c}) + ${d}`, a * c + d, `That adds ${d} cubes; there are ${d} ${k ? "slices" : "layers"}.`], [`(${a} + ${c}) ${X} ${d}`, (a + c) * d, `One ${k ? "slice" : "layer"} has ${a} ${X} ${c} cubes, not ${a} + ${c}.`], [`(${a} ${X} ${a}) ${X} ${d}`, a * a * d, `One ${k ? "slice" : "layer"} is ${a} by ${c}.`], [`(${a} ${X} ${c}) ${X} ${d - 1}`, a * c * (d - 1), `There are ${d} ${k ? "slices" : "layers"}.`]], `One ${k ? "slice" : "layer"} has ${prod(a, c)} cubes, and there are ${d}: ${prod(a * c, d)}.`, build(full(b)));
});
const eYes: Gen = (rnd, level) => {
  const b = box(rnd, dif), [l, w, h] = b, V = vol(b), W = `The volume is ${prod(l, w, h)}`;
  const good = shuffled(rnd, [`(${l} ${X} ${w}) ${X} ${h}`, `${l} ${X} (${w} ${X} ${h})`, `${l * w} ${X} ${h}`, `${w * h} ${X} ${l}`, `${h} ${X} ${l} ${X} ${w}`]);
  const bad = ([[`(${l} + ${w}) ${X} ${h}`, (l + w) * h, `A layer has ${l} ${X} ${w} cubes, not ${l} + ${w}`], [`(${l} ${X} ${w}) + ${h}`, l * w + h, `There are ${h} layers, so multiply by ${h}`], [`${l} ${X} (${w} + ${h})`, l * (w + h), `A side slice has ${w} ${X} ${h} cubes, not ${w} + ${h}`]] as [string, number, string][]).map(([e, v, y]): TCand => [e, `${y}. ${W}, but this gives ${v}.`]);
  return tq(level, "Which expression gives the volume of this prism, in unit cubes?", good[0], differing(good[0], [...shuffled(rnd, bad), ...offWays(rnd, good, (_, v) => `This gives ${v}. ${W}.`)], ([e]) => e).slice(0, 3), `${good[0]} = ${V}. ${W}.`, build(full(b)));
};
const eMiss: Gen = (rnd, level) => {
  const [a, b, c] = [int(rnd, 4, 9), int(rnd, 4, 12), int(rnd, 3, 8)], V = a * b * c;
  return num(level, `A prism of ${cm(V)} unit cubes has the volume ${a} ${X} ___ ${X} ${c}. What number goes in the blank?`, b, [[V / a, `That is ${b} ${X} ${c}; divide by ${c} too.`], [V / c, `That is ${a} ${X} ${b}; divide by ${a} too.`], [Math.abs(V - a - c), "That subtracts; divide."], [a * c, "That multiplies the two edges you know."], [b + 1, `${prod(a, b + 1, c)}, too many.`], [b - 1, `${prod(a, b - 1, c)}, too few.`]], `${prod(a, c)}, and ${cm(V)} ${D} ${a * c} = ${b}.`);
};
const eMean: Gen = (rnd, level) => {
  const b = box(rnd, dif), [l, w, h] = b, k = int(rnd, 0, 2);
  const N = ["The cubes in the bottom layer", "The cubes in the front slice", "The cubes in the right slice"], P = [[l, w, h], [l, h, w], [w, h, l]], [x, y, z] = P[k];
  return tq(level, `The volume of this prism is (${x} ${X} ${y}) ${X} ${z} unit cubes. What does ${x} ${X} ${y} count?`, N[k], [["All the cubes of the prism", `All the cubes are (${x} ${X} ${y}) ${X} ${z}.`], ...shuffled(rnd, [0, 1, 2].filter((i) => i !== k)).map((i): TCand => [N[i], `${["That layer", "That slice", "That slice"][i]} has ${P[i][0]} ${X} ${P[i][1]} cubes.`])], `The prism is ${l} cubes long, ${w} wide, and ${h} tall, so ${["the bottom layer", "the front slice", "the right slice"][k]} is ${x} by ${y}.`, build(full(b)));
};
const eMore: Gen = (rnd, level) => re(() => {
  const b = box(rnd, dif), [l, w, h] = b, k = int(rnd, 2, 5), V = l * w * (h + k);
  if (rnd() < 0.5) return eq(rnd, level, `This prism gets ${k} more layers on top. Which expression gives the new volume, in unit cubes?`, `${l} ${X} ${w} ${X} (${h} + ${k})`, V, [[`${l} ${X} ${w} ${X} ${h} + ${k}`, l * w * h + k, `That adds ${k} cubes, not ${k} layers.`], [`(${l} + ${k}) ${X} ${w} ${X} ${h}`, (l + k) * w * h, "That makes the prism longer, not taller."], [`${l} ${X} ${w} ${X} ${h} ${X} ${k}`, l * w * h * k, `That is ${k} times the prism.`], [`${l} ${X} (${w} + ${k}) ${X} ${h}`, l * (w + k) * h, "That makes the prism wider, not taller."]], `The length ${l} and the width ${w} stay; the height is ${h} + ${k}.`, build(full(b)));
  return eq(rnd, level, `This prism is made ${k} cubes longer. Which expression gives the new volume, in unit cubes?`, `(${l} + ${k}) ${X} ${w} ${X} ${h}`, (l + k) * w * h, [[`${l} ${X} ${w} ${X} ${h} + ${k}`, l * w * h + k, `That adds ${k} cubes, not ${k} slices.`], [`${l} ${X} ${w} ${X} (${h} + ${k})`, V, "That makes the prism taller, not longer."], [`${l} ${X} ${w} ${X} ${h} ${X} ${k}`, l * w * h * k, `That is ${k} times the prism.`], [`${l} + ${k} ${X} ${w} ${X} ${h}`, l + k * w * h, "Without parentheses, the multiplication comes first."]], `The width ${w} and the height ${h} stay; the length is ${l} + ${k}.`, build(full(b)));
});

// ======================= cubes and prisms with units =======================
const one = (b: T3, u: U, ask?: "l" | "w" | "h"): { pic: CountPic } => ({ pic: { kind: "prism", cols: [[b[0], b[2]]], w: b[1], u: u.s, ...(ask ? { ask } : {}) } });
const mid = (rnd: Rnd, ok: (b: T3) => boolean = () => true): T3 => re(() => { const b: T3 = [int(rnd, 6, 15), int(rnd, 4, 12), int(rnd, 4, 12)]; return b[0] >= b[1] && vol(b) >= 100 && ok(b) ? b : undefined; });
const pVol: Gen = (rnd, level) => {
  const b = mid(rnd), u = any(rnd);
  return num(level, form(rnd, `What is the volume of this rectangular prism, in ${u.c}?`, `The edges of a rectangular prism are labeled. How many ${u.c} is its volume?`), vol(b), slips(b), `Length ${X} width ${X} height: ${prod(...b)}.`, one(b, u));
};
const pCube: Gen = (rnd, level) => {
  const a = int(rnd, 4, 12), u = any(rnd);
  return num(level, form(rnd, `This is a cube. What is its volume, in ${u.c}?`, `All the edges of this cube are ${a} ${u.w} long. What is its volume, in ${u.c}?`), a ** 3, [[3 * a, `That adds the edges; multiply ${a} ${X} ${a} ${X} ${a}.`], [a * a, "That is the area of one face."], [6 * a * a, "That is the area of all 6 faces."], [2 * a * a, `Multiply by ${a} once more, not by 2.`], [12 * a, "That is the length of all 12 edges."]], prod(a, a, a) + ".", one([a, a, a], u));
};
const pBase: Gen = (rnd, level) => {
  const [B, h] = [int(rnd, 14, 60), int(rnd, 4, 12)], u = any(rnd);
  return num(level, form(rnd, `The base of a rectangular prism has an area of ${B} ${u.q}. The prism is ${h} ${u.w} tall. What is its volume, in ${u.c}?`, `A rectangular prism is ${h} ${u.w} tall, and the area of its base is ${B} ${u.q}. How many ${u.c} is its volume?`), B * h, [[B + h, "That adds; multiply the area of the base by the height."], [B * h * h, "That multiplies by the height twice."], [B * (h + 1), "That is one layer too many."], [B * (h - 1), "That is one layer too few."], [B * h * 2, "That is two of these prisms."]], `Area of the base ${X} height: ${prod(B, h)}.`);
};
const pMiss: Gen = (rnd, level) => {
  const b = mid(rnd), u = any(rnd), k = int(rnd, 0, 2), e = (["l", "w", "h"] as const)[k], V = vol(b), [x, y] = b.filter((_, i) => i !== k), n = b[k];
  return num(level, `The volume of this prism is ${cm(V)} ${u.c}. What is its ${["length", "width", "height"][k]}, in ${u.w}?`, n, [[V / x, `That divides by ${x} only; divide by ${y} too.`], [V / y, `That divides by ${y} only; divide by ${x} too.`], [V - x * y, "That subtracts; divide."], [n + 1, `${prod(x, y, n + 1)}, too much.`], [n - 1, `${prod(x, y, n - 1)}, too little.`], [x * y, "That is the area of a face."]], `${prod(x, y)}, and ${cm(V)} ${D} ${x * y} = ${n}.`, one(b, u, e));
};
const pRoot: Gen = (rnd, level) => {
  const u = any(rnd);
  if (rnd() < 0.4) {
    const a = int(rnd, 4, 10), V = a ** 3;
    return num(level, `A cube has a volume of ${cm(V)} ${u.c}. How long is each edge, in ${u.w}?`, a, [[V % 3 ? a + 2 : V / 3, V % 3 ? `${prod(a + 2, a + 2, a + 2)}, too much.` : "That divides by 3; look for a number used as a factor 3 times."], [a * a, "That is the area of one face."], [a + 1, `${prod(a + 1, a + 1, a + 1)}, too much.`], [a - 1, `${prod(a - 1, a - 1, a - 1)}, too little.`], [3 * a, "That is 3 edges together."]], prod(a, a, a) + ".");
  }
  const [a, h] = [int(rnd, 3, 12), int(rnd, 5, 20)], V = a * a * h;
  return num(level, `The base of a prism is a square with sides of ${a} ${u.w}. The volume of the prism is ${cm(V)} ${u.c}. How tall is it, in ${u.w}?`, h, [[V / a, `That divides by ${a} once; the base is ${a} ${X} ${a}.`], [V % (4 * a) ? h + 2 : V / (4 * a), V % (4 * a) ? `${prod(a, a, h + 2)}, too much.` : `That divides by the perimeter of the base, 4 ${X} ${a}.`], [a * a, "That is the area of the base."], [h + 1, `${prod(a, a, h + 1)}, too much.`], [h - 1, `${prod(a, a, h - 1)}, too little.`]], `The base is ${prod(a, a)}, and ${cm(V)} ${D} ${a * a} = ${h}.`);
};
const TIMES = ["", "", "twice", "3 times", "4 times", "5 times"];
const pTimes: Gen = (rnd, level) => {
  const V = 5 * int(rnd, 5, 30), [a, b] = re(() => { const a = int(rnd, 2, 5), b = int(rnd, 2, 4); return a !== b ? [a, b] : undefined; }), u = any(rnd), two = pick(rnd, [["long", "wide", "tall"], ["long", "tall", "wide"], ["wide", "tall", "long"]]);
  return num(level, `A prism has a volume of ${V} ${u.c}. A second prism is ${TIMES[a]} as ${two[0]} and ${TIMES[b]} as ${two[1]}, but just as ${two[2]}. What is its volume, in ${u.c}?`, V * a * b, [[V * (a + b), `That adds ${a} and ${b}; multiply by ${a}, then by ${b}.`], [V * a, `That leaves out "${TIMES[b]} as ${two[1]}".`], [V * b, `That leaves out "${TIMES[a]} as ${two[0]}".`], [V + a * b, "That adds; multiply the volume."], [V * a * b * 2, "That is twice the volume of the second prism."]], `${TIMES[a][0].toUpperCase()}${TIMES[a].slice(1)} as ${two[0]} and ${TIMES[b]} as ${two[1]}: ${prod(V, a, b)}.`);
};

// ======================= word problems with cubes =======================
type S = { b: string; o: string; in: string };
const PK: S[] = [{ b: "box", o: "sugar cubes", in: "in" }, { b: "crate", o: "toy blocks", in: "in" }, { b: "tray", o: "ice cubes", in: "on" }, { b: "box", o: "puzzle cubes", in: "in" }, { b: "case", o: "wooden blocks", in: "in" }];
const bl = (rnd: Rnd): T3 => [int(rnd, 7, 12), int(rnd, 3, 7), int(rnd, 4, 9)];
const wRows: Gen = (rnd, level) => {
  const s = pick(rnd, PK), [r, k, h] = bl(rnd);
  return num(level, form(rnd, `A ${s.b} is full of ${s.o} of the same size. It has ${h} layers, and each layer has ${k} rows of ${r}. How many ${s.o} are ${s.in} the ${s.b}?`, `${who(rnd)} packs ${s.o} of the same size: ${k} rows of ${r} in each layer, and ${h} layers. How many ${s.o} are there in all?`), r * k * h, [[r * k, "That is one layer only."], [r * k + h, `That adds ${h}; there are ${h} layers.`], [(r + k) * h, `A layer has ${k} rows of ${r}: multiply.`], [r * k * (h + 1), "That is one layer too many."], [r + k + h, "That adds the numbers; multiply them."]], `One layer has ${prod(k, r)}; ${h} layers have ${prod(k * r, h)}.`);
};
const wTow: Gen = (rnd, level) => {
  const b = bl(rnd), n = who(rnd);
  return num(level, form(rnd, `${n} builds a solid block of unit cubes ${b[0]} cubes long, ${b[1]} cubes wide, and ${b[2]} cubes tall. How many cubes does ${n} use?`, `A solid block of unit cubes is ${b[2]} cubes tall, ${b[0]} cubes long, and ${b[1]} cubes wide. How many cubes are in it?`), vol(b), slips(b), `${prod(b[0], b[1])} cubes in one layer, and ${prod(b[0] * b[1], b[2])} in all.`);
};
const wHigh: Gen = (rnd, level) => {
  const b = bl(rnd), [l, w, h] = b, V = vol(b), n = who(rnd);
  return num(level, `${n} uses all of ${V} unit cubes to build a solid prism ${l} cubes long and ${w} cubes wide. How many cubes tall is it?`, h, [[V / l, `That divides by ${l} only.`], [V / w, `That divides by ${w} only.`], [V - l * w, "That takes away one layer; divide."], [h + 1, `That needs ${prod(l, w, h + 1)} cubes.`], [h - 1, `That uses only ${prod(l, w, h - 1)} cubes.`], [l * w, "That is the number of cubes in one layer."]], `One layer has ${prod(l, w)} cubes: ${V} ${D} ${l * w} = ${h}.`);
};
const wLeft: Gen = (rnd, level) => {
  const b = bl(rnd), V = vol(b), r = int(rnd, 7, 60), n = who(rnd);
  return num(level, `${n} has ${V + r} unit cubes and builds a solid prism ${b[0]} cubes long, ${b[1]} cubes wide, and ${b[2]} cubes tall. How many cubes are left over?`, r, [[V, "That is how many cubes are used."], [V + r - b[0] * b[1], "That takes away one layer only."], [V + r - b[0] - b[1] - b[2], "That takes away the edges added; multiply them."], [r + b[0], `Work out the prism again: ${prod(...b)}.`], [Math.abs(r - b[1]), `Work out the prism again: ${prod(...b)}.`]], `The prism takes ${prod(...b)} cubes: ${V + r} − ${V} = ${r}.`);
};
const wTake: Gen = (rnd, level) => {
  const s = pick(rnd, PK), b = re(() => { const b = bl(rnd); return b[2] >= 4 ? b : undefined; }), [l, w, h] = b, k = int(rnd, 2, h - 2), e = int(rnd, 2, l * w - 1), V = vol(b), L = l * w;
  return num(level, `A ${s.b} has ${h} layers of ${s.o}, ${l} by ${w} in each layer. ${k} full layers and ${e} more ${s.o} are used. How many ${s.o} are left?`, V - k * L - e, [[V - k * L, `That leaves out the ${e} more.`], [k * L + e, "That is how many are used."], [V - k - e, `That takes away ${k} ${s.o}, not ${k} layers.`], [V - k * L + e, `That adds the ${e} more; take them away.`], [V, "That is the full number at the start."]], `${h} − ${k} = ${h - k} layers stay: ${prod(L, h - k)}. ${(h - k) * L} − ${e} = ${V - k * L - e}.`);
};
const wMany: Gen = (rnd, level) => {
  const [l, w, n, r] = re((): [number, number, number, number] | undefined => { const l = int(rnd, 4, 9), w = int(rnd, 3, 7), n = int(rnd, 4, 9), r = int(rnd, 4, l * w - 1); return l * w >= 12 ? [l, w, n, r] : undefined; }), L = l * w, N = L * n + r, p = who(rnd);
  if (rnd() < 0.5) return num(level, `${p} has ${N} unit cubes and builds a solid prism with a base ${l} cubes long and ${w} cubes wide, as tall as possible. How many cubes are left over?`, r, [[n, "That is how many layers the prism has."], [L * n, "That is how many cubes are used."], [L - r, "That is how many cubes the next layer still needs."], [N - L, "That builds one layer only."], [r + L, "Another full layer still fits."]], `One layer has ${prod(l, w)} cubes. ${N} ${D} ${L} is ${n} with ${r} left over.`);
  return num(level, `${p} has ${N} unit cubes and builds a solid prism with a base ${l} cubes long and ${w} cubes wide. How many full layers can it have at most?`, n, [[n + 1, `That needs ${prod(L, n + 1)} cubes.`], [r, "That is how many cubes are left over."], [n - 1, `There are cubes for one more layer: ${prod(L, n)}.`], [L, "That is how many cubes one layer has."]], `One layer has ${prod(l, w)} cubes. ${N} ${D} ${L} is ${n} with ${r} left over.`);
};

// ======================= compound figures =======================
type Fg = { cols: [number, number][]; w: number };
const cp = (f: Fg, u: U, o: { parts?: true; ask?: "hr" } = {}): { pic: CountPic } => ({ pic: { kind: "prism", cols: f.cols, w: f.w, u: u.s, ...o } });
/** two parts of different heights, the taller one on the left or on the right */
const step = (rnd: Rnd, ok: (f: Fg) => boolean = () => true): Fg => re(() => {
  const h = int(rnd, 6, 12), a: [number, number] = [int(rnd, 3, 8), h], b: [number, number] = [int(rnd, 3, 9), int(rnd, 2, h - 3)], f: Fg = { cols: rnd() < 0.5 ? [a, b] : [b, a], w: int(rnd, 2, 7) };
  return a[0] !== b[0] && ok(f) ? f : undefined;
});
const pv = (f: Fg) => f.cols.map(([l, h]) => l * f.w * h), sum = (a: number[]) => a.reduce((x, y) => x + y, 0), len = (f: Fg) => sum(f.cols.map(([l]) => l)), top = (f: Fg) => Math.max(...f.cols.map(([, h]) => h));
const pHow = (f: Fg) => { const p = pv(f); return `${f.cols.map(([l, h]) => prod(l, f.w, h)).join("; ")}. ${p.map(cm).join(" + ")} = ${cm(sum(p))}.`; };
const cSlips = (f: Fg): Cand[] => { const p = pv(f); return [[len(f) * f.w * top(f), "That is one full prism; the figure is not that tall everywhere."], [Math.max(...p), "That is one of the parts only."], [Math.min(...p), "That is one of the parts only."], [sum(f.cols.map(([l, h]) => l * h)), "That leaves out the width."], [len(f) * f.w * sum(f.cols.map(([, h]) => h)), "That gives every part all the heights; work out each part alone."]]; };
const cSum: Gen = (rnd, level) => {
  const f = step(rnd), u = any(rnd);
  return num(level, form(rnd, `The dashed line cuts this figure into two prisms. What is the volume of the whole figure, in ${u.c}?`, `This figure is made of two rectangular prisms. What is its volume, in ${u.c}?`), sum(pv(f)), cSlips(f), pHow(f), cp(f, u, { parts: true }));
};
const cPart: Gen = (rnd, level) => {
  const f = step(rnd), u = any(rnd), i = rnd() < 0.5 ? 0 : 1, p = pv(f), [l, h] = f.cols[i];
  return num(level, `The dashed line cuts this figure into two prisms. What is the volume of the prism on the ${i ? "right" : "left"}, in ${u.c}?`, p[i], [[p[1 - i], `That is the prism on the ${i ? "left" : "right"}.`], [sum(p), "That is the whole figure."], [l * f.w * f.cols[1 - i][1], "That uses the height of the other prism."], [l + f.w + h, "That adds the edges; multiply them."], [l * h, "That leaves out the width."]], `It is ${l} ${u.s} long, ${f.w} ${u.s} wide, and ${h} ${u.s} tall: ${prod(l, f.w, h)}.`, cp(f, u, { parts: true }));
};
const cWhole: Gen = (rnd, level) => {
  const f = step(rnd), u = any(rnd), H = top(f), i = f.cols[0][1] === H ? 0 : 1, [l1, h1] = f.cols[i], [l2, h2] = f.cols[1 - i], L = l1 + l2, w = f.w;
  return num(level, form(rnd, `Cut this figure into two prisms. What is its volume, in ${u.c}?`, `What is the volume of this figure, in ${u.c}? First find the length of each part.`), sum(pv(f)), [[l1 * w * h1 + L * w * h2, `That uses the whole length ${L} for the lower part; it is only ${L} − ${l1} = ${l2}.`], ...cSlips(f)], `The lower part is ${L} − ${l1} = ${l2} long. ${pHow(f)}`, cp(f, u));
};
const cExp: Gen = (rnd, level) => re(() => {
  const f = step(rnd), u = any(rnd), [[a, b], [c, d]] = f.cols, w = f.w, V = sum(pv(f)), t = (x: number, y: number, z: number) => `${x} ${X} ${y} ${X} ${z}`;
  return eq(rnd, level, `Which expression gives the volume of this figure, in ${u.c}?`, `${t(a, w, b)} + ${t(c, w, d)}`, V, [[`${t(a, w, d)} + ${t(c, w, b)}`, a * w * d + c * w * b, "That swaps the heights of the two parts."], [`${a} ${X} ${b} + ${c} ${X} ${d}`, a * b + c * d, "That leaves out the width."], [`(${a} + ${c}) ${X} ${w} ${X} ${Math.max(b, d)}`, (a + c) * w * Math.max(b, d), "That gives both parts the greater height."], [`${t(a, w, b)} + ${c} ${X} ${d}`, a * w * b + c * d, "The second part has a width too."]], `Left part ${t(a, w, b)}, right part ${t(c, w, d)}: add them.`, cp(f, u, { parts: true }));
});
const cAsk: Gen = (rnd, level) => {
  const f = step(rnd, (f) => f.cols[1][1] >= 4), u = any(rnd), [[a, b], [c, d]] = f.cols, w = f.w, [p, r] = pv(f), V = p + r;
  return num(level, `The volume of this figure is ${cm(V)} ${u.c}. How tall is the part on the right, in ${u.w}?`, d, [[V % (c * w) ? r : V / (c * w), V % (c * w) ? "That is the volume of the right part; divide it by its base." : "That divides the whole volume; take away the left part first."], [b, "That is the height of the left part."], [r / c, `That divides by ${c} only; divide by ${w} too.`], [r / w, `That divides by ${w} only; divide by ${c} too.`], [d + 1, `Then the right part would be ${prod(c, w, d + 1)}.`], [d - 1, `Then the right part would be ${prod(c, w, d - 1)}.`]], `Left part: ${prod(a, w, b)}. ${cm(V)} − ${cm(p)} = ${cm(r)}, and ${cm(r)} ${D} (${c} ${X} ${w}) = ${d}.`, cp(f, u, { parts: true, ask: "hr" }));
};
const cU: Gen = (rnd, level) => {
  const H = int(rnd, 6, 10), H2 = rnd() < 0.5 ? H : int(rnd, 5, 9), a = int(rnd, 2, 5), f: Fg = { cols: [[a, H], [int(rnd, 4, 9), int(rnd, 2, 3)], [int(rnd, 2, 5), H2]], w: int(rnd, 3, 7) }, u = any(rnd);
  return num(level, form(rnd, `The dashed lines cut this figure into three prisms. What is its volume, in ${u.c}?`, `This figure is made of three rectangular prisms. How many ${u.c} is its volume?`), sum(pv(f)), [[sum(pv(f)) - pv(f)[1], "That leaves out the low part in the middle."], ...cSlips(f)], pHow(f), cp(f, u, { parts: true }));
};
const cHole: Gen = (rnd, level) => {
  const b: T3 = [int(rnd, 8, 15), int(rnd, 6, 10), int(rnd, 4, 10)], [p, q] = [int(rnd, 3, 6), int(rnd, 2, 4)], u = small(), V = vol(b), t = p * q * b[2];
  return num(level, `A block of ${pick(rnd, ["wood", "stone", "foam"])} is ${dims(b, u)}. A hole ${p} ${u.s} long and ${q} ${u.s} wide goes straight from the top to the bottom. What is the volume of the block with the hole, in ${u.c}?`, V - t, [[V, "That is the block without the hole."], [t, "That is the volume of the hole."], [V - p * q, `That takes away an area; the hole is ${b[2]} ${u.s} deep.`], [V + t, "That adds the hole; take it away."], [(b[0] - p) * (b[1] - q) * b[2], "That makes the whole block shorter and narrower; only the hole is missing."]], `Block: ${prod(...b)}. Hole: ${prod(p, q, b[2])}. ${cm(V)} − ${cm(t)} = ${cm(V - t)}.`);
};

// ======================= stories with units =======================
type Rg = [number, number];
/** a thing: its name, and its length, width and height in the Metric and the US version */
type Th = { n: string; big?: true; m: [Rg, Rg, Rg]; us: [Rg, Rg, Rg] };
const SM: Th[] = [
  { n: "shoebox", m: [[28, 34], [15, 20], [10, 13]], us: [[11, 14], [6, 8], [4, 6]] }, { n: "gift box", m: [[14, 25], [8, 14], [5, 12]], us: [[8, 12], [5, 8], [3, 7]] },
  { n: "drawer", m: [[30, 45], [20, 30], [8, 12]], us: [[14, 20], [10, 13], [4, 7]] }, { n: "lunch box", m: [[18, 24], [12, 16], [6, 9]], us: [[8, 11], [6, 7], [3, 5]] },
];
const BG: Th[] = [
  { n: "storage room", big: true, m: [[5, 12], [3, 5], [3, 4]], us: [[12, 20], [8, 11], [8, 10]] }, { n: "swimming pool", big: true, m: [[12, 25], [5, 10], [2, 3]], us: [[24, 40], [12, 20], [4, 8]] },
  { n: "shipping container", big: true, m: [[6, 12], [2, 3], [2, 3]], us: [[20, 40], [7, 8], [8, 9]] }, { n: "garage", big: true, m: [[6, 9], [4, 5], [3, 4]], us: [[20, 24], [12, 18], [8, 10]] },
];
/** all but the pool, which is deep, not tall */
const DRY = [...SM, ...BG.filter((t) => t.n !== "swimming pool")];
const thing = (rnd: Rnd, l: Th[]): [Th, T3, U] => { const t = pick(rnd, l), r = US ? t.us : t.m; return [t, r.map(([a, b]) => int(rnd, a, b)) as T3, t.big ? large() : small()]; };
const how = (b: T3) => `Length ${X} width ${X} height: ${prod(...b)}.`;
const sVol: Gen = (rnd, level) => {
  const [t, b, u] = thing(rnd, DRY);
  return num(level, form(rnd, `Inside, a ${t.n} is ${dims(b, u)}. How many ${u.c} of space are in it?`, `A ${t.n} measures ${dims(b, u)}, on the inside. What is its volume, in ${u.c}?`), vol(b), slips(b), how(b));
};
const sMiss: Gen = (rnd, level) => {
  const k = pick(rnd, [1, 2]), [t, b, u] = re(() => { const x = thing(rnd, DRY); return x[1][k] >= 4 ? x : undefined; }), V = vol(b), n = b[k], o = b[3 - k];
  return num(level, `Inside, a ${t.n} has ${cm(V)} ${u.c} of space. It is ${b[0]} ${u.s} long and ${o} ${u.s} ${k === 1 ? "tall" : "wide"}. How ${k === 1 ? "wide" : "tall"} is it, in ${u.w}?`, n, [[V / b[0], `That divides by ${b[0]} only.`], [V / o, `That divides by ${o} only.`], [n + 1, `${prod(b[0], o, n + 1)}, too much.`], [n - 1, `${prod(b[0], o, n - 1)}, too little.`], [b[0] + o, "That adds the two edges you know."]], `${prod(b[0], o)}, and ${cm(V)} ${D} ${cm(b[0] * o)} = ${n}.`);
};
const sFloor: Gen = (rnd, level) => {
  const u = large(), [B, h] = US ? [10 * int(rnd, 12, 60), int(rnd, 8, 12)] : [int(rnd, 24, 90), int(rnd, 3, 6)], p = pick(rnd, ["classroom", "library", "shop", "gym", "music room"]);
  return num(level, form(rnd, `The floor of a ${p} has an area of ${B} ${u.q}. The room is ${h} ${u.s} tall everywhere. How many ${u.c} of air are in it?`, `A ${p} is ${h} ${u.s} tall everywhere, and its floor has an area of ${B} ${u.q}. What is the volume of the room, in ${u.c}?`), B * h, [[B + h, "That adds; multiply the area by the height."], [B * h * h, "That multiplies by the height twice."], [B * (h - 1), `That is a room only ${h - 1} ${u.s} tall.`], [B * (h + 1), `That is a room ${h + 1} ${u.s} tall.`], [2 * B, "That counts the floor and the ceiling."]], `Area of the floor ${X} height: ${prod(B, h)}.`);
};
const tank = (rnd: Rnd): T3 => (US ? [int(rnd, 20, 30), int(rnd, 10, 14), int(rnd, 12, 18)] : [5 * int(rnd, 8, 14), 5 * int(rnd, 5, 8), 5 * int(rnd, 6, 9)]);
const sDeep: Gen = (rnd, level) => {
  const u = small(), b = tank(rnd), [l, w, h] = b, d = US ? int(rnd, 6, h - 3) : 5 * int(rnd, 3, h / 5 - 1), W = l * w * d;
  return num(level, `A fish tank is ${dims(b, u)}, on the inside. The water in it is ${d} ${u.s} deep. How many ${u.c} of water are in the tank?`, W, [[vol(b), "That is the full tank; use the depth of the water."], [vol(b) - W, "That is the empty part of the tank."], [l * w, "That is the area of the bottom only."], [W + l * w, `That is water ${d + 1} ${u.s} deep.`], [(l + w) * d, "That adds the length and the width; multiply them."]], `The water is ${l} ${u.s} long, ${w} ${u.s} wide, and ${d} ${u.s} deep: ${prod(l, w, d)}.`);
};
const sArea: Gen = (rnd, level) => {
  const u = small(), [B, h] = [int(rnd, 40, 150), int(rnd, 6, 15)], V = B * h, t = pick(rnd, ["milk carton", "juice carton", "cereal box", "tea box"]);
  return num(level, `A ${t} holds ${cm(V)} ${u.c} when it is full to its height of ${h} ${u.s}. It is a rectangular prism. What is the area of its bottom, in ${u.q}?`, B, [[V * h, "That multiplies; divide the volume by the height."], [V - h, "That subtracts; divide."], [B + h, `${prod(B + h, h)}, too much.`], [B - h, `${prod(B - h, h)}, too little.`], [2 * B, "That is the bottom and the top together."]], `Volume = area of the bottom ${X} height: ${cm(V)} ${D} ${h} = ${B}.`);
};
const sCould: Gen = (rnd, level) => {
  const u = small(), b = re((): T3 | undefined => { const b: T3 = [int(rnd, 6, 12), int(rnd, 4, 9), int(rnd, 3, 8)]; return b[0] > b[1] && b[1] > b[2] ? b : undefined; }), [l, w, h] = b, V = vol(b);
  const c = re(() => { const o: [T3, string][] = [[[l + 1, w - 1, h], "Changing two edges by 1 does not keep the volume."], [[l, w + 1, h - 1], "Changing two edges by 1 does not keep the volume."], [[l + 2, w, h - 1], "That is another volume."], [[l, w, h + 1], "That is one layer too many."], [[l - 1, w, h], "That is one slice too few."]]; return shuffled(rnd, o.filter(([d]) => vol(d) !== V && d.every((x) => x > 1))).slice(0, 3); });
  return tq(level, `A box has a volume of ${V} ${u.c}. Which edges could it have?`, byBy(b, u), c.map(([d, t]): TCand => [byBy(d, u), `${t} ${prod(...d)}.`]), `${prod(l, w, h)}.`);
};

const mBoxes: Gen = (rnd, level) => {
  const [t, b, u] = thing(rnd, SM), k = int(rnd, 3, 8), V = vol(b);
  return num(level, form(rnd, `${who(rnd)} has ${k} ${t.n.replace(/x$/, "xe")}s of the same size, each ${dims(b, u)}. What is their total volume, in ${u.c}?`, `${k} equal ${t.n.replace(/x$/, "xe")}s are each ${dims(b, u)}. How many ${u.c} of space do they have together?`), V * k, [[V, `That is one ${t.n} only.`], [V + k, `That adds ${k}; multiply by ${k}.`], [b[0] * b[1] * k, "That leaves out the height."], [V * (k - 1), `That is one ${t.n} too few.`], [V * (k + 1), `That is one ${t.n} too many.`]], `One ${t.n}: ${prod(...b)}. ${k} of them: ${prod(V, k)}.`);
};
const mRoom: Gen = (rnd, level) => {
  const u = small(), b = tank(rnd), V = vol(b), a = (US ? 50 : 1000) * int(rnd, 12, US ? 40 : 28), n = who(rnd);
  return num(level, `A fish tank is ${dims(b, u)}, on the inside. ${n} pours ${cm(a)} ${u.c} of water into the empty tank. How many more ${u.c} of water fit in it?`, V - a, [[V, "That is the empty tank; some water is in it already."], [a, "That is the water in it already."], [V + a, "That adds; subtract the water in the tank."], [V - a + b[0] * b[1], "That is one layer too many."], [V - a - b[0] * b[1], "That is one layer too few."]], `The tank holds ${prod(...b)}. ${cm(V)} − ${cm(a)} = ${cm(V - a)}.`);
};
const mPack: Gen = (rnd, level) => {
  const u = small(), s: T3 = [int(rnd, 4, US ? 6 : 12), int(rnd, 3, US ? 5 : 8), int(rnd, 2, US ? 4 : 6)], k: T3 = [int(rnd, 3, 6), int(rnd, 2, 4), int(rnd, 3, 5)], B = s.map((x, i) => x * k[i]) as T3, o = pick(rnd, ["soap boxes", "tea boxes", "toy boxes", "boxes of crayons"]);
  return num(level, `A carton is ${dims(B, u)}, on the inside. It is packed full with ${o}, all lying the same way, each ${dims(s, u)}. How many ${o} are in it?`, vol(k), [[k[0] + k[1] + k[2], `${k.join(", ")} fit along the edges; multiply these numbers.`], [k[0] * k[1], "That is one layer only."], [vol(s), "That is the volume of one small box."], [vol(k) + k[0] * k[1], "That is one layer too many."], [vol(k) - k[0] * k[1], "That is one layer too few."]], `${B[0]} ${D} ${s[0]} = ${k[0]}, ${B[1]} ${D} ${s[1]} = ${k[1]}, and ${B[2]} ${D} ${s[2]} = ${k[2]}: ${prod(...k)}.`);
};
const mTime: Gen = (rnd, level) => {
  const [b, t, k] = re((): [T3, number, number] | undefined => { const [, b] = thing(rnd, [BG[1]]), V = vol(b), t = int(rnd, 5, 24); return V % t === 0 && V / t >= 8 ? [b, t, V / t] : undefined; }), u = large(), V = vol(b);
  return num(level, `A swimming pool is ${dims(b, u).replace("tall", "deep")}. A pump fills it with ${cm(k)} ${u.c} of water each hour. How many hours does it take to fill the empty pool?`, t, [[V - k, "That subtracts one hour of water; divide."], [t + 1, `In ${t + 1} hours, ${prod(k, t + 1)} would run in, too much.`], [t - 1, `In ${t - 1} hours, only ${prod(k, t - 1)} run in.`], [V, "That is the volume of the pool, not the time."], [t + b[2], `In ${t + b[2]} hours, ${prod(k, t + b[2])} would run in, too much.`]], `The pool holds ${prod(...b)}. ${cm(V)} ${D} ${cm(k)} = ${t}.`);
};
const mCost: Gen = (rnd, level) => {
  const u = large(), b: T3 = US ? [int(rnd, 9, 15), int(rnd, 5, 9), int(rnd, 4, 7)] : [int(rnd, 5, 10), int(rnd, 3, 5), int(rnd, 2, 3)], c = US ? int(rnd, 2, 6) : int(rnd, 12, 40), V = vol(b), [w, x] = pick(rnd, [["pond", "Digging"], ["cellar", "Digging"], ["pit for sand", "Digging"]]);
  return num(level, `A ${w} will be ${dims(b, u).replace("tall", "deep")}. ${x} costs $${c} for each cubic ${u.w1}. How many dollars does the digging cost?`, V * c, [[V, "That is the volume; multiply it by the price."], [V + c, "That adds the price; multiply by it."], [b[0] * b[1] * c, "That leaves out the depth."], [(b[0] + b[1] + b[2]) * c, "That adds the three edges; multiply them."], [V * (c + 1), `That is a price of $${c + 1}.`]], `Volume: ${prod(...b)}. Cost: ${prod(V, c)} dollars.`);
};
const mRise: Gen = (rnd, level) => {
  const u = small(), b = tank(rnd), [l, w] = b, a = int(rnd, 5, 9), r = int(rnd, 2, 4), V = l * w * r;
  return num(level, `The bottom of a fish tank is ${l} ${u.s} long and ${w} ${u.s} wide. The water is ${a} ${u.s} deep. A stone is put under the water, and the water rises to ${a + r} ${u.s}. What is the volume of the stone, in ${u.c}?`, V, [[l * w * (a + r), "That is the water and the stone together."], [l * w * a, "That is the water without the stone."], [l * w, `That is a rise of 1 ${u.s} only.`], [l * w * (r + 1), `The water rises ${a + r} − ${a} = ${r} ${u.s}.`], [r, "That is how far the water rises."]], `The water rises ${a + r} − ${a} = ${r} ${u.s}, and the stone takes that space: ${prod(l, w, r)}.`);
};
const mPour: Gen = (rnd, level) => {
  const u = small(), [A, B, d] = re((): [T3, [number, number], number] | undefined => { const B: [number, number] = [int(rnd, 10, 20), int(rnd, 8, 15)], d = int(rnd, 4, 9), l = int(rnd, 6, 14), w = int(rnd, 5, 10), h = (B[0] * B[1] * d) / (l * w); return Number.isInteger(h) && h > d + 1 && h <= 20 && l >= w && B[0] >= B[1] && l * w < B[0] * B[1] ? [[l, w, h], B, d] : undefined; }), V = vol(A), S = B[0] * B[1];
  return num(level, `A jar with straight sides, ${dims(A, u)}, is full of water. All the water is poured into an empty tank with a bottom ${B[0]} ${u.s} long and ${B[1]} ${u.s} wide. How deep is the water in the tank, in ${u.w}?`, d, [[A[2], "That is how deep it was in the jar; the tank is wider."], [V / B[0], `That divides by ${B[0]} only.`], [V / B[1], `That divides by ${B[1]} only.`], [d + 1, `That needs ${prod(S, d + 1)} ${u.c} of water.`], [d - 1, `That is only ${prod(S, d - 1)} ${u.c} of water.`]], `The jar holds ${prod(...A)}. The bottom of the tank is ${prod(...B)}: ${cm(V)} ${D} ${S} = ${d}.`);
};

// ======================= comparing =======================
const PAIRS = [["shoebox", "gift box"], ["red box", "blue box"], ["wooden chest", "metal chest"], ["short carton", "tall carton"]];
const kBox = (rnd: Rnd): T3 => (US ? [int(rnd, 8, 15), int(rnd, 4, 8), int(rnd, 3, 10)] : [int(rnd, 12, 24), int(rnd, 6, 12), int(rnd, 5, 15)]);
const kDiff: Gen = (rnd, level) => {
  const u = small(), [p, q] = pick(rnd, PAIRS.slice(0, 3)), [a, b] = re((): [T3, T3] | undefined => { const a = kBox(rnd), b = kBox(rnd); return vol(a) - vol(b) >= 20 && a[2] < b[2] ? [a, b] : undefined; }), [A, B] = [vol(a), vol(b)];
  return num(level, `A ${p} is ${dims(a, u)}. A ${q} is ${dims(b, u)}. How many more ${u.c} does the ${p} hold?`, A - B, [[A, `That is the volume of the ${p} only.`], [B, `That is the volume of the ${q} only.`], [A + B, "That adds the volumes; subtract."], [Math.abs(a[0] + a[1] + a[2] - b[0] - b[1] - b[2]), "That compares the edges added; compare the volumes."], [Math.abs(a[0] * a[1] - b[0] * b[1]), "That compares the bases only."]], `${prod(...a)} and ${prod(...b)}: ${cm(A)} − ${cm(B)} = ${cm(A - B)}.`);
};
const kMost: Gen = (rnd, level) => {
  const u = small(), least = rnd() < 0.35, ds = re(() => {
    const d = [kBox(rnd), kBox(rnd), kBox(rnd), kBox(rnd)].sort((a, b) => (least ? vol(a) - vol(b) : vol(b) - vol(a))), sm = (t: T3) => t[0] + t[1] + t[2], g = (t: T3) => Math.max(...t);
    // the box asked for is not the one that adding the edges, or the longest edge, points to
    return new Set(d.map(vol)).size === 4 && (least ? d.slice(1).some((t) => sm(t) <= sm(d[0])) || d.slice(1).some((t) => g(t) < g(d[0])) : d.slice(1).some((t) => sm(t) >= sm(d[0])) || d.slice(1).some((t) => g(t) > g(d[0]))) ? d : undefined;
  });
  return tq(level, form(rnd, `${who(rnd)} needs the box with the ${least ? "least" : "greatest"} volume. Which one is it?`, `Four boxes stand in a shop. Which one holds the ${least ? "least" : "most"}?`), byBy(ds[0], u), ds.slice(1).map((t): TCand => [byBy(t, u), `Its volume is ${least ? "greater" : "smaller"}: ${prod(...t)}.`]), `${prod(...ds[0])} is the ${least ? "least" : "greatest"} volume.`);
};
const kSame: Gen = (rnd, level) => {
  const u = small(), [a, l, w, h] = re((): [T3, number, number, number] | undefined => { const a = kBox(rnd), l = int(rnd, 5, 20), w = int(rnd, 4, 12), h = vol(a) / (l * w); return Number.isInteger(h) && h >= 4 && h <= 25 && h !== a[2] && l !== a[0] && l >= w ? [a, l, w, h] : undefined; }), V = vol(a), s = a[0] + a[1] + a[2] - l - w;
  return num(level, `Box A is ${dims(a, u)}. Box B has the same volume, but it is ${l} ${u.s} long and ${w} ${u.s} wide. How tall is box B, in ${u.w}?`, h, [[a[2], "That is the height of box A; box B has another base."], [s > 0 ? s : h + 2, s > 0 ? "That makes the sums of the edges equal, not the volumes." : `Then box B would have a volume of ${cm(l * w * (h + 2))}.`], [V / l, `That divides by ${l} only.`], [V / w, `That divides by ${w} only.`], [h + 1, `Then box B would have a volume of ${cm(l * w * (h + 1))}.`], [h - 1, `Then box B would have a volume of ${cm(l * w * (h - 1))}.`]], `Box A: ${prod(...a)}. Base of box B: ${prod(l, w)}. ${cm(V)} ${D} ${l * w} = ${h}.`);
};
const kTimes: Gen = (rnd, level) => {
  const u = small(), a: T3 = [int(rnd, 5, 12), int(rnd, 3, 8), int(rnd, 2, 7)], f = re((): T3 | undefined => { const f: T3 = [int(rnd, 1, 4), int(rnd, 1, 3), int(rnd, 1, 4)]; return f.filter((x) => x > 1).length >= 2 ? f : undefined; }), b = a.map((x, i) => x * f[i]) as T3, F = vol(f);
  return num(level, `Box A is ${dims(a, u)}. Box B is ${dims(b, u)}. How many times as great as the volume of box A is the volume of box B?`, F, [[f[0] + f[1] + f[2], "That adds how many times each edge is as long; multiply."], [Math.max(...f), "That looks at one edge only; more than one is longer."], [vol(b) - vol(a), "That is how much greater it is; divide to find how many times."], [F * 2, `${F * 2} times ${vol(a)} is ${cm(F * 2 * vol(a))}, too much.`], [F - 1, `${F - 1} times ${vol(a)} is ${cm((F - 1) * vol(a))}, too little.`]], `Box A: ${prod(...a)}. Box B: ${prod(...b)}. ${cm(vol(b))} ${D} ${vol(a)} = ${F}.`);
};
const kChange: Gen = (rnd, level) => {
  const u = small(), [a, p, q] = re((): [T3, number, number] | undefined => { const a = kBox(rnd), p = int(rnd, 3, 6), q = int(rnd, 2, 4); return a[2] - q >= 2 && p !== q && Math.abs((a[0] + p) * (a[2] - q) - a[0] * a[2]) >= 2 ? [a, p, q] : undefined; });
  const b: T3 = [a[0] + p, a[1], a[2] - q], [A, B] = [vol(a), vol(b)], up = B > A, d = Math.abs(A - B), n = who(rnd);
  return num(level, `A box is ${dims(a, u)}. ${n} makes a new box ${p} ${u.s} longer and ${q} ${u.s} less tall, but just as wide. How many ${u.c} ${up ? "greater" : "smaller"} is the volume of the new box?`, d, [[Math.abs(p - q) * a[1], "That uses only the changes of the edges; work out both volumes."], [B, "That is the volume of the new box."], [A, "That is the volume of the first box."], [p * a[1] * a[2], `That leaves out the ${q} ${u.s} less in height.`], [q * a[0] * a[1], `That leaves out the ${p} ${u.s} more in length.`]], `First box: ${prod(...a)}. New box: ${prod(...b)}. ${cm(Math.max(A, B))} − ${cm(Math.min(A, B))} = ${cm(d)}.`);
};
const kNeed: Gen = (rnd, level) => {
  const u = small(), [lim, tall, ok, bad] = re((): [number, number, T3, [T3, string][]] | undefined => {
    const lim = (US ? 20 : 100) * int(rnd, 8, 20), tall = US ? int(rnd, 5, 8) : int(rnd, 7, 12), l = Array.from({ length: 14 }, () => kBox(rnd));
    const good = l.find((b) => vol(b) >= lim && vol(b) < lim * 1.4 && b[2] <= tall), over = l.filter((b) => vol(b) >= lim && b[2] > tall), few = l.filter((b) => vol(b) < lim && vol(b) > lim * 0.55 && b[2] <= tall), n = pick(rnd, [1, 2]);
    if (!good || over.length < n || few.length < 3 - n) return undefined;
    return [lim, tall, good, shuffled(rnd, [...over.slice(0, n).map((b): [T3, string] => [b, `It is ${b[2]} ${u.s} tall: more than ${tall} ${u.s}.`]), ...few.slice(0, 3 - n).map((b): [T3, string] => [b, `It holds too little: ${prod(...b)}.`])])];
  });
  if (new Set([ok, ...bad.map(([b]) => b)].map((b) => b.join())).size < 4) return kNeed(rnd, level);
  return tq(level, `${who(rnd)} needs a box that holds at least ${cm(lim)} ${u.c} and is not more than ${tall} ${u.s} tall. The boxes are named length by width by height. Which box fits?`, byBy(ok, u), bad.map(([b, t]): TCand => [byBy(b, u), t]), `${prod(...ok)} is at least ${cm(lim)}, and ${ok[2]} ${u.s} is not too tall.`);
};

// ======================= chapters =======================
const T11 = {
  pc: Q6(uCount, uLayer, uStart, alt(uOff, uAgain), uFill, alt(uHid, uAgain)),
  ir: Q6(iCount([2, 3], [2, 2], [2, 3], 5), iLay, iCount([3, 4], [2, 3], [2, 3], 12), iCopy, iFill, iHole),
  ex: Q6(eVol, eLay, eYes, eMiss, eMean, eMore),
  pr: Q6(pVol, pCube, pBase, pMiss, pRoot, pTimes),
  wc: Q6(wRows, wTow, wHigh, wLeft, wTake, wMany),
  cf: Q6(cPart, cSum, cWhole, cExp, cAsk, alt(cU, cU, cHole)),
  w1: Q6(sVol, sMiss, sFloor, sDeep, sArea, sCould),
  wm: Q6(mBoxes, mRoom, mPack, mTime, mCost, alt(mRise, mPour)),
  cv: Q6(kDiff, kMost, kSame, kTimes, kChange, kNeed),
};
const t = (m: string, us: string) => (US ? us : m);
const intros = (): Record<keyof typeof T11, IntroPart[]> => ({
  pc: I("Fill the space with cubes", "Volume is the space a solid takes up. A cube with edges 1 unit long is a unit cube: its volume is 1 cubic unit. When unit cubes fill a prism with no gaps and no overlaps, the number of cubes is the volume. Do not count one by one: some cubes are hidden. Find how many cubes lie in one layer, then multiply by the number of layers. If only the bottom layer and one column are there, you still know enough: the column tells how many layers the prism will have. The same cubes can be built into other prisms: the shape changes, the volume does not.", "A layer of 10 rows of 10 cubes has 100 cubes. 20 such layers make a prism of 2,000 cubic units."),
  ir: I("Count layer by layer", "Some figures are not prisms: they look like stairs or towers. Their volume is still the number of unit cubes. Go layer by layer, from the bottom to the top. Under every cube you see there are cubes down to the ground, so every column has a cube in the bottom layer. Add the layers. To find how many cubes are missing for a full prism, work out the prism and subtract the figure. A tunnel or a hole works the same way: the full prism minus the cubes taken out. Taking cubes out never changes the others.", "Layers of 200, 150, and 50 cubes: the figure has a volume of 400 cubic units."),
  ex: I("Write the volume", "A layer of a prism has length times width cubes, and there are as many layers as the prism is tall. So the volume is length times width times height. You can also start with a slice standing in front (length times height) or at the side (width times height), then multiply by the number of slices. Parentheses show which two edges you multiply first. The volume stays the same, because factors can be grouped and ordered as you like. But adding two edges in place of multiplying them gives another number.", "A prism 20 cubes long, 15 wide, and 10 tall: a layer has 300 cubes, and 10 layers have 3,000."),
  pr: I("Two ways to the volume", `The volume of a rectangular prism is length times width times height. Length times width is the area of the base, so the volume is also the area of the base times the height. In a cube all edges are equal: use the same number as a factor 3 times. Volume is measured in cubic units, such as ${t("cubic centimeters or cubic meters", "cubic inches or cubic feet")}. To find a missing edge, divide the volume by the other two edges. If a prism gets twice as long and nothing else changes, its volume is twice as great.`, `A prism ${t("20 cm long, 20 cm wide, and 30 cm tall", "20 in. long, 20 in. wide, and 30 in. tall")} has a volume of 12,000 ${small().c}.`),
  wc: I("Stories with cubes", "Things of the same cube shape are packed in rows and layers. First find one layer: the rows times the number in each row. Then multiply by the number of layers. If you know all the cubes and the base, divide by one layer to find how many layers there are. Cubes that are left over do not make a full layer. When some layers are used, count the layers that stay. Read the end of the story again: does it ask for the cubes used, the cubes left, or the layers?", "A crate has 20 layers, and each layer has 10 rows of 15 cubes. One layer has 150 cubes, so the crate has 3,000."),
  cf: I("Cut it into prisms", `A compound figure is made of rectangular prisms. Cut it into parts, find the volume of each part, and add. The parts must not overlap. Look at the labels: each part has its own length and height, and here all the parts have the same width. Sometimes a label gives the whole length; subtract the part you know to find the other one. If you know the whole volume and one part, subtract to find the other part. A hole works the other way: take its volume away from the whole block.`, `Parts of 2,000 and 3,000 ${small().c} make a figure of 5,000 ${small().c}.`),
  w1: I("What fills it?", `The space inside a room, a tank, or a box is its volume. Multiply its length, width, and height, all measured on the inside. If the story gives the area of the floor, multiply it by the height. Water does not always fill a tank: use the depth of the water, not the height of the tank. If the volume is known, divide by the edges you know to find the missing one. A box can have other edges and still the same volume. Draw the prism and write the numbers on it when a story is long.`, `A tank ${t("100 cm long and 50 cm wide with water 20 cm", "100 in. long and 50 in. wide with water 20 in.")} deep holds 100,000 ${small().c} of water.`),
  wm: I("One step at a time", `Long stories need more than one step. The first step is often a volume: length times width times height. Then look at what the story does with it. Equal boxes: multiply. Water already in the tank: subtract. A pump that fills the same amount each hour: divide. A price for each ${t("cubic meter", "cubic foot")}: multiply. To pack small boxes into a big one, find how many fit along each edge and multiply the three numbers. A stone under water pushes the water up: its volume is the bottom of the tank times the rise.`, `A pool of 3,000 ${large().c} that gets 100 each hour is full after 30 hours.`),
  cv: I("Which holds more?", "A tall box does not always hold more, and a long box does not either. To compare, work out both volumes. Two boxes with other edges can have the same volume. To find a missing edge of the second box, divide the volume by the edges you know. If one edge is twice as long, the volume is twice as great; if two edges are, it is 4 times as great. Before you choose a box, check everything it must do: hold enough and fit in its place. Tools such as a drawing or a list of volumes help you see it.", `A box ${t("50 cm by 20 cm by 10 cm and a box 25 cm by 20 cm by 20 cm", "50 in. by 20 in. by 10 in. and a box 25 in. by 20 in. by 20 in.")} both have a volume of 10,000 ${small().c}.`),
});
const IM = intros(); US = true; const IU = intros(); US = false;
/** "6 in." at the end of a sentence has one period only */
const dot = (t: string) => t.replace(/in\.\.(?=\s|$)/g, "in.");
const usQuiz = (quiz: GkChapter["quiz"]): GkChapter["quiz"] => (rnd) => { US = true; try { return quiz(rnd).map((q) => ({ ...q, question: dot(q.question), right: dot(q.right), wrong: q.wrong.map((w) => ({ ...w, text: dot(w.text) })) })); } finally { US = false; } };
let J = 0; // small strides through the seed, as in Topic 8
const CH = (id: string, k: keyof typeof T11): GkChapter => { J = (J % 10) + 1; return C(id, IM[k], by(J, T11[k])); };
const CM2 = (id: string, k: keyof typeof T11): GkChapter => { const c = CH(id, k); return { ...c, us: { intro: IU[k], quiz: C(id, IU[k], usQuiz(by(J + 3, T11[k]))).quiz } }; };
export const CHAPTERS: GkChapter[] = [
  CH("11.1.1", "pc"), CH("11.1.2", "ir"),
  CH("11.2.1", "ex"), CM2("11.2.2", "pr"), CH("11.2.3", "wc"),
  CM2("11.3.1", "cf"),
  CM2("11.4.1", "w1"), CM2("11.4.2", "wm"),
  CM2("11.5.1", "cv"),
];
