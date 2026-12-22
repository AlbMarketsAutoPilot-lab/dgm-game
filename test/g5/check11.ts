// Grade 5 Topic 11 (Understand Volume Concepts): every answer worked out again from the cubes of the picture, the labels
// of the prisms or the numbers of the story; every mistake checked to be wrong, every worked sum in a correction checked,
// and the units of the question, the picture and the options must agree (test/math-g5.test.ts).
import { expect } from "vitest";
import type { Question } from "../../src/math/course";
import type { CountPic } from "../../src/render/art-count";

const n0 = (s: string) => Number(s.replace(/,(?=\d{3})/g, ""));
const ev = (e: string): number => { const s = e.replace(/−/g, "-").replace(/×/g, "*").replace(/÷/g, "/"); expect(/^[\d\s+\-*/()]+$/.test(s), e).toBe(true); return Function(`return (${s});`)() as number; };
const worked = (t0: string) => { const t = t0.replace(/(\d),(?=\d{3})/g, "$1"); for (const m of t.matchAll(/([\d(][\d\s×÷+−()]*[×÷+−][\d\s×÷+−()]*) = (\d+)/g)) { let l = m[1].trim(); while (l.split(")").length > l.split("(").length) l = l.replace(")", ""); expect(ev(l), `${m[0]} in: ${t}`).toBe(Number(m[2])); } };
const CUB: Record<string, string> = { cm: "centimeters", "in.": "inches", m: "meters", ft: "feet" };
const G = "(\\d+) (cm|in\\.|m|ft)", DIM = `${G} long, ${G} wide, and ${G} (?:tall|deep)`, BY = new RegExp(`^${G} by ${G} by ${G}$`);
const OBJ = "[a-z ]+?", WHO = "(?:Mei|Tao|Ana|Sam|Lea|Kai)";

export function checkT11(q: Question): boolean | null {
  const s = q.question, p = q.pic as CountPic | undefined, opts = q.wrong.map((w) => w.option);
  worked(q.right); q.wrong.forEach((w) => worked(w.text));
  expect(/undefined|NaN|\.\.|\b1 (?:cubes|layers|rows|inches|centimeters)\b/.test(JSON.stringify([s, q.right, q.wrong])), JSON.stringify(q)).toBe(false);
  for (const o of [q.answer, ...opts]) expect(o.length, o).toBeLessThan(32);
  const one = (v: number): true => { expect(Number.isInteger(v) && v > 0, `${s}: ${v}`).toBe(true); expect(n0(q.answer), s).toBe(v); for (const o of opts) { expect(n0(o), s).toBeGreaterThan(0); expect(n0(o), s).not.toBe(v); } return true; };
  const pred = (f: (o: string) => boolean): true => { expect(f(q.answer), `${s}: ${q.answer}`).toBe(true); for (const o of opts) expect(f(o), `${s}: ${o}`).toBe(false); return true; };
  // the unit asked for is the unit of the numbers
  const asked = /cubic (centimeters|inches|meters|feet)/.exec(s)?.[1], us = [...s.matchAll(new RegExp(G, "g"))].map((m) => CUB[m[2]]);
  if (asked) for (const u of us) expect(u, s).toBe(asked);
  if (p?.kind === "prism") expect(CUB[p.u], s).toBe(asked);
  const D = [...s.matchAll(new RegExp(DIM, "g"))].map((m) => [Number(m[1]), Number(m[3]), Number(m[5])]), v3 = (d: number[]) => d[0] * d[1] * d[2], V = D.map(v3);
  const byBy = (o: string) => { const m = BY.exec(o); expect(m, o).not.toBeNull(); expect(new Set([m![2], m![4], m![6]]).size, o).toBe(1); if (asked) expect(CUB[m![2]], o).toBe(asked); return [Number(m![1]), Number(m![3]), Number(m![5])]; };
  let m: RegExpExecArray | null;
  const is = (re: string) => (m = new RegExp(`^(?:${re})$`).exec(s)), num = (i: number) => n0(m![i]);

  // ---- pictures of unit cubes ----
  if (p?.kind === "build") {
    const c = p.cells, has = new Set(c.map((x) => x.join())), N = c.length, L = [0, 1, 2].map((i) => Math.max(...c.map((x) => x[i])) + 1), P = v3(L);
    expect(has.size, s).toBe(N);
    // no cube floats, and no column hides behind a taller one: the picture shows how tall every column is
    for (const [x, y, z] of c) { if (z) expect(has.has([x, y, z - 1].join()), s).toBe(true); if (x) expect(has.has([x - 1, y, z].join()), s).toBe(true); if (y < L[1] - 1) expect(has.has([x, y + 1, z].join()), s).toBe(true); }
    const isFull = () => expect(N, s).toBe(P), notFull = () => { expect(N, s).toBeLessThan(P); expect(s).toMatch(/There are no gaps under (the|these unit) cubes\./); };
    const shows = c.filter(([x, y, z]) => !has.has([x, y, z + 1].join()) || !has.has([x + 1, y, z].join()) || !has.has([x, y - 1, z].join())).length;
    if (is("This rectangular prism is built of unit cubes\\. What is its volume, in cubic units\\?|Each cube in this prism has a volume of 1 cubic unit\\. What is the volume of the whole prism, in cubic units\\?")) { isFull(); return one(N); }
    if (is("Here is the bottom layer of a prism and one column of its full height\\. (What is the volume of the full prism, in cubic units|How many more unit cubes does the full prism need)\\?")) { expect(N, s).toBe(L[0] * L[1] + L[2] - 1); return one(m![1][0] === "W" ? P : P - N); }
    if (is("(The slice of cubes on the right side|The top layer of cubes) is taken off this prism\\. What volume is left, in cubic units\\?")) { isFull(); return one(m![1].includes("right") ? c.filter((x) => x[0] < L[0] - 1).length : c.filter((x) => x[2] < L[2] - 1).length); }
    if (is(`${WHO} counts only the cubes that show in this picture: (\\d+)\\. How many cubes were not counted\\?`)) { isFull(); expect(num(1), s).toBe(shows); return one(N - shows); }
    if (is("All the cubes of this prism are built into a new prism with (\\d+) equal layers\\. How many cubes are in each new layer\\?")) { isFull(); return one(N / num(1)); }
    if (is("This figure is built of unit cubes\\. There are no gaps under the cubes\\. What is its volume, in cubic units\\?|What is the volume of this figure made of unit cubes, in cubic units\\? There are no gaps under the cubes\\.")) { notFull(); return one(N); }
    if (is("There are no gaps under these unit cubes\\. How many are in the (bottom layer|second layer from the bottom)\\?")) { notFull(); return one(c.filter((x) => x[2] === (m![1][0] === "b" ? 0 : 1)).length); }
    if (is(`There are no gaps under these unit cubes\\. ${WHO} glues (\\d+) such figures together\\. What is the new volume, in cubic units\\?`)) { notFull(); return one(N * num(1)); }
    if (is("There are no gaps under these unit cubes\\. How many more make a full prism (\\d+) cubes long, (\\d+) wide, and (\\d+) tall\\?")) { notFull(); expect([num(1), num(2), num(3)], s).toEqual(L); return one(P - N); }
    isFull();
    if (is("Which expression gives (?:the volume of this prism, in unit cubes|the number of all the unit cubes in this prism)\\?")) return pred((o) => ev(o) === N);
    if (is("This prism is made of (\\d+) equal (layers lying one on another|slices standing one behind another|slices standing side by side)\\. Which expression counts its cubes this way\\?")) { const k = m![2][0] === "l" ? 2 : /behind/.test(m![2]) ? 1 : 0; expect(num(1), s).toBe(L[k]); expect(q.answer.endsWith(`) × ${L[k]}`), s).toBe(true); return pred((o) => ev(o) === N); }
    if (s === "Which expression does NOT give the volume of this prism, in unit cubes?") return pred((o) => ev(o) !== N);
    if (is("The volume of this prism is \\((\\d+) × (\\d+)\\) × (\\d+) unit cubes\\. What does (\\d+) × (\\d+) count\\?")) {
      const [a, b] = [num(4), num(5)]; expect([num(1), num(2)], s).toEqual([a, b]); expect(a * b * num(3), s).toBe(N); expect(new Set(L).size, s).toBe(3);
      const w: Record<string, string> = { "The cubes in the bottom layer": `${L[0]},${L[1]}`, "The cubes in the front slice": `${L[0]},${L[2]}`, "The cubes in the right slice": `${L[1]},${L[2]}`, "All the cubes of the prism": "all" };
      return pred((o) => { expect(w[o], o).toBeDefined(); return w[o] === `${a},${b}`; });
    }
    if (is("This prism gets (\\d+) more layers on top\\. Which expression gives the new volume, in unit cubes\\?")) return pred((o) => ev(o) === L[0] * L[1] * (L[2] + num(1)));
    if (is("This prism is made (\\d+) cubes longer\\. Which expression gives the new volume, in unit cubes\\?")) return pred((o) => ev(o) === (L[0] + num(1)) * L[1] * L[2]);
    return null;
  }

  // ---- prisms and compound figures with labels ----
  if (p?.kind === "prism") {
    const vs = p.cols.map(([l, h]) => l * h * p.w), T = vs.reduce((a, b) => a + b, 0), k = p.cols.length, U = "cubic (?:centimeters|inches|meters|feet)", u1 = CUB[p.u];
    expect(p.cols.flat().every((x) => x > 1) && p.w > 1, s).toBe(true);
    if (k === 1) {
      const [l, h] = p.cols[0];
      if (is(`What is the volume of this rectangular prism, in ${U}\\?|The edges of a rectangular prism are labeled\\. How many ${U} is its volume\\?`)) { expect(p.ask, s).toBeUndefined(); return one(T); }
      if (is(`This is a cube\\. What is its volume, in ${U}\\?|All the edges of this cube are (\\d+) ${u1} long\\. What is its volume, in ${U}\\?`)) { expect([p.w, h], s).toEqual([l, l]); if (m![1]) expect(num(1), s).toBe(l); return one(l ** 3); }
      if (is(`The volume of this prism is ([\\d,]+) ${U}\\. What is its (length|width|height), in ${u1}\\?`)) { const e = m![2]; expect(p.ask, s).toBe(e[0]); return one(num(1) / (e === "length" ? p.w * h : e === "width" ? l * h : l * p.w)); }
      return null;
    }
    if (k === 2) expect(Math.abs(p.cols[0][1] - p.cols[1][1]), s).toBeGreaterThan(2);
    if (is(`The dashed line cuts this figure into two prisms\\. What is the volume of the whole figure, in ${U}\\?|This figure is made of two rectangular prisms\\. What is its volume, in ${U}\\?`)) { expect([k, p.parts, p.ask], s).toEqual([2, true, undefined]); return one(T); }
    if (is(`The dashed lines cut this figure into three prisms\\. What is its volume, in ${U}\\?|This figure is made of three rectangular prisms\\. How many ${U} is its volume\\?`)) { expect([k, p.parts, p.ask], s).toEqual([3, true, undefined]); return one(T); }
    if (is(`The dashed line cuts this figure into two prisms\\. What is the volume of the prism on the (left|right), in ${U}\\?`)) { expect([k, p.parts], s).toEqual([2, true]); return one(vs[m![1] === "left" ? 0 : 1]); }
    if (is(`Cut this figure into two prisms\\. What is its volume, in ${U}\\?|What is the volume of this figure, in ${U}\\? First find the length of each part\\.`)) { expect([k, p.parts, p.ask], s).toEqual([2, undefined, undefined]); return one(T); }
    if (is(`Which expression gives the volume of this figure, in ${U}\\?`)) return pred((o) => ev(o) === T);
    if (is(`The volume of this figure is ([\\d,]+) ${U}\\. How tall is the part on the right, in ${u1}\\?`)) { expect([k, p.parts, p.ask], s).toEqual([2, true, "hr"]); return one((num(1) - vs[0]) / (p.cols[1][0] * p.w)); }
    return null;
  }
  expect(p, s).toBeUndefined();

  // ---- unit cubes in words ----
  if (is("A rectangular prism has (\\d+) layers of unit cubes\\. There are (\\d+) cubes in each layer\\. What is its volume, in cubic units\\?|Each layer of a prism has (\\d+) unit cubes, and the prism is (\\d+) layers tall\\. What is its volume, in cubic units\\?")) return one(m![1] ? num(1) * num(2) : num(3) * num(4));
  const PR = "A prism of unit cubes is (\\d+) cubes long, (\\d+) cubes wide, and (\\d+) cubes tall\\.";
  if (is(`${PR} The cube at each of its corners is taken away\\. What volume is left, in cubic units\\?`)) return one(num(1) * num(2) * num(3) - 2 * 2 * 2);
  if (is(`${PR} A tunnel (\\d+) cubes? wide and (\\d+) cubes tall goes through its whole length\\. What volume is left, in cubic units\\?`)) { expect(num(4) < num(2) && num(5) < num(3), s).toBe(true); return one(num(1) * (num(2) * num(3) - num(4) * num(5))); }
  if (is("A prism of ([\\d,]+) unit cubes has the volume (\\d+) × ___ × (\\d+)\\. What number goes in the blank\\?")) return one(num(1) / num(2) / num(3));
  if (is(`A (${OBJ}) is full of (${OBJ}) of the same size\\. It has (\\d+) layers, and each layer has (\\d+) rows of (\\d+)\\. How many (${OBJ}) are (?:in|on) the (${OBJ})\\?`)) { expect([m![6], m![7]], s).toEqual([m![2], m![1]]); return one(num(3) * num(4) * num(5)); }
  if (is(`${WHO} packs (${OBJ}) of the same size: (\\d+) rows of (\\d+) in each layer, and (\\d+) layers\\. How many (${OBJ}) are there in all\\?`)) { expect(m![5], s).toBe(m![1]); return one(num(2) * num(3) * num(4)); }
  if (is(`${WHO} builds a solid block of unit cubes (\\d+) cubes long, (\\d+) cubes wide, and (\\d+) cubes tall\\. How many cubes does ${WHO} use\\?|A solid block of unit cubes is (\\d+) cubes tall, (\\d+) cubes long, and (\\d+) cubes wide\\. How many cubes are in it\\?`)) return one(m![1] ? num(1) * num(2) * num(3) : num(4) * num(5) * num(6));
  if (is(`${WHO} uses all of (\\d+) unit cubes to build a solid prism (\\d+) cubes long and (\\d+) cubes wide\\. How many cubes tall is it\\?`)) return one(num(1) / num(2) / num(3));
  if (is(`${WHO} has (\\d+) unit cubes and builds a solid prism (\\d+) cubes long, (\\d+) cubes wide, and (\\d+) cubes tall\\. How many cubes are left over\\?`)) return one(num(1) - num(2) * num(3) * num(4));
  if (is(`A (${OBJ}) has (\\d+) layers of (${OBJ}), (\\d+) by (\\d+) in each layer\\. (\\d+) full layers and (\\d+) more (${OBJ}) are used\\. How many (${OBJ}) are left\\?`)) { expect([m![8], m![9]], s).toEqual([m![3], m![3]]); const L = num(4) * num(5); expect(num(7), s).toBeLessThan(L); return one(num(2) * L - num(6) * L - num(7)); }
  if (is(`${WHO} has (\\d+) unit cubes and builds a solid prism with a base (\\d+) cubes long and (\\d+) cubes wide(?:\\. How many full layers can it have at most|, as tall as possible\\. How many cubes are left over)\\?`)) { const L = num(2) * num(3); return one(/left over/.test(s) ? num(1) % L : Math.floor(num(1) / L)); }

  // ---- prisms with units, in words ----
  const W = "(centimeters|inches|meters|feet)", G1 = "(\\d+) (?:cm|in\\.|m|ft)", CU = "([\\d,]+) cubic \\w+", d1 = (i: number) => expect(D.length, s).toBe(i);
  const same = (...i: number[]) => i.forEach((k) => expect(m![k], s).toBe(asked));
  if (is(`The base of a rectangular prism has an area of (\\d+) square ${W}\\. The prism is (\\d+) ${W} tall\\. What is its volume, in cubic \\w+\\?`)) { same(2, 4); return one(num(1) * num(3)); }
  if (is(`A rectangular prism is (\\d+) ${W} tall, and the area of its base is (\\d+) square ${W}\\. How many cubic \\w+ is its volume\\?`)) { same(2, 4); return one(num(1) * num(3)); }
  if (is(`A cube has a volume of ${CU}\\. How long is each edge, in ${W}\\?`)) { same(2); const a = Math.round(Math.cbrt(num(1))); expect(a ** 3, s).toBe(num(1)); return one(a); }
  if (is(`The base of a prism is a square with sides of (\\d+) ${W}\\. The volume of the prism is ${CU}\\. How tall is it, in ${W}\\?`)) { same(2, 4); return one(num(3) / num(1) ** 2); }
  if (is(`A prism has a volume of ${CU}\\. A second prism is (twice|\\d times) as (long|wide|tall) and (twice|\\d times) as (long|wide|tall), but just as (long|wide|tall)\\. What is its volume, in cubic \\w+\\?`)) { const f = (t: string) => (t === "twice" ? 2 : parseInt(t)); expect(new Set([m![3], m![5], m![6]]).size, s).toBe(3); return one(num(1) * f(m![2]) * f(m![4])); }
  if (is(`A block of (?:wood|stone|foam) is ${DIM}\\. A hole ${G1} long and ${G1} wide goes straight from the top to the bottom\\. What is the volume of the block with the hole, in cubic \\w+\\?`)) { d1(1); expect(num(7) < D[0][0] && num(8) < D[0][1], s).toBe(true); return one(V[0] - num(7) * num(8) * D[0][2]); }
  if (is(`Inside, a ${OBJ} is ${DIM}\\. How many cubic \\w+ of space are in it\\?|A ${OBJ} measures ${DIM}, on the inside\\. What is its volume, in cubic \\w+\\?`)) { d1(1); return one(V[0]); }
  if (is(`Inside, a ${OBJ} has ${CU} of space\\. It is ${G1} long and ${G1} (tall|wide)\\. How (tall|wide) is it, in ${W}\\?`)) { same(6); expect(m![4], s).not.toBe(m![5]); return one(num(1) / num(2) / num(3)); }
  if (is(`The floor of a ${OBJ} has an area of (\\d+) square ${W}\\. The room is ${G1} tall everywhere\\. How many cubic \\w+ of air are in it\\?`)) { same(2); return one(num(1) * num(3)); }
  if (is(`A ${OBJ} is ${G1} tall everywhere, and its floor has an area of (\\d+) square ${W}\\. What is the volume of the room, in cubic \\w+\\?`)) { same(3); return one(num(1) * num(2)); }
  if (is(`A fish tank is ${DIM}, on the inside\\. The water in it is ${G1} deep\\. How many cubic \\w+ of water are in the tank\\?`)) { d1(1); expect(num(7), s).toBeLessThan(D[0][2]); return one(D[0][0] * D[0][1] * num(7)); }
  if (is(`A ${OBJ} holds ${CU} when it is full to its height of ${G1.replace("in\\.", "in\\.?")}\\.? It is a rectangular prism\\. What is the area of its bottom, in square ${W}\\?`)) { same(3); return one(num(1) / num(2)); }
  if (is(`A box has a volume of ${CU}\\. Which edges could it have\\?`)) return pred((o) => v3(byBy(o)) === num(1));
  if (is(`${WHO} has (\\d+) ${OBJ} of the same size, each ${DIM}\\. What is their total volume, in cubic \\w+\\?`)) { d1(1); return one(num(1) * V[0]); }
  if (is(`(\\d+) equal ${OBJ} are each ${DIM}\\. How many cubic \\w+ of space do they have together\\?`)) { d1(1); return one(num(1) * V[0]); }
  if (is(`A fish tank is ${DIM}, on the inside\\. ${WHO} pours ${CU} of water into the empty tank\\. How many more cubic \\w+ of water fit in it\\?`)) { d1(1); return one(V[0] - num(7)); }
  if (is(`A carton is ${DIM}, on the inside\\. It is packed full with (${OBJ}), all lying the same way, each ${DIM}\\. How many (${OBJ}) are in it\\?`)) { d1(2); expect(m![14], s).toBe(m![7]); expect(new Set(us).size, s).toBe(1); D[0].forEach((x, i) => expect(x % D[1][i], s).toBe(0)); return one(V[0] / V[1]); }
  if (is(`A swimming pool is ${DIM}\\. A pump fills it with ${CU} of water each hour\\. How many hours does it take to fill the empty pool\\?`)) { d1(1); return one(V[0] / num(7)); }
  if (is(`A ${OBJ} will be ${DIM}\\. Digging costs \\$(\\d+) for each cubic (meter|foot)\\. How many dollars does the digging cost\\?`)) { d1(1); for (const u of us) expect(u, s).toBe(m![8] === "foot" ? "feet" : "meters"); return one(V[0] * num(7)); }
  if (is(`The bottom of a fish tank is ${G1} long and ${G1} wide\\. The water is ${G1} deep\\. A stone is put under the water, and the water rises to ${G1.replace("in\\.", "in\\.?")}\\.? What is the volume of the stone, in cubic \\w+\\?`)) return one(num(1) * num(2) * num(4) - num(1) * num(2) * num(3));
  if (is(`A jar with straight sides, ${DIM}, is full of water\\. All the water is poured into an empty tank with a bottom ${G1} long and ${G1} wide\\. How deep is the water in the tank, in ${W}\\?`)) { d1(1); for (const u of us) expect(u, s).toBe(m![9]); return one(V[0] / num(7) / num(8)); }

  // ---- comparing ----
  if (is(`A (${OBJ}) is ${DIM}\\. A (${OBJ}) is ${DIM}\\. How many more cubic \\w+ does the (${OBJ}) hold\\?`)) { d1(2); expect(m![15], s).toBe(m![1]); return one(V[0] - V[1]); }
  if (is(`(?:${WHO} needs the box with the (least|greatest) volume\\. Which one is it|Four boxes stand in a shop\\. Which one holds the (least|most))\\?`)) { const v = [q.answer, ...opts].map((o) => v3(byBy(o))); expect(new Set(v).size, s).toBe(4); const b = /least/.test(s) ? Math.min(...v) : Math.max(...v); return pred((o) => v3(byBy(o)) === b); }
  if (is(`Box A is ${DIM}\\. Box B has the same volume, but it is ${G1} long and ${G1} wide\\. How tall is box B, in ${W}\\?`)) { d1(1); for (const u of us) expect(u, s).toBe(m![9]); return one(V[0] / num(7) / num(8)); }
  if (is(`Box A is ${DIM}\\. Box B is ${DIM}\\. How many times as great as the volume of box A is the volume of box B\\?`)) { d1(2); expect(new Set(us).size, s).toBe(1); return one(V[1] / V[0]); }
  if (is(`A box is ${DIM}\\. ${WHO} makes a new box ${G1} longer and ${G1} less tall, but just as wide\\. How many cubic \\w+ (greater|smaller) is the volume of the new box\\?`)) { d1(1); const [l, w, h] = D[0], n = (l + num(7)) * w * (h - num(8)); return one(m![9] === "greater" ? n - V[0] : V[0] - n); }
  if (is(`${WHO} needs a box that holds at least ${CU} and is not more than ${G1} tall\\. The boxes are named length by width by height\\. Which box fits\\?`)) return pred((o) => { const b = byBy(o); return v3(b) >= num(1) && b[2] <= num(2); });
  return null;
}
