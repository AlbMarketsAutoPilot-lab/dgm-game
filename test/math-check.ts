// Math mode M9: the checks of every Kindergarten question (src/math/gk.ts), shared by the Grade 1 test (test/math-g1.test.ts). Not a test file itself.
// Math mode M9, from the Kindergarten test: Set 1 in its file is the generator with seed 1; thousands
// of quizzes per chapter are checked: 2 easy, 2 medium, 2 hard; 4 different answers, exactly one right, worked out here
// again from the question and its pictures (the things are counted from the picture's own data); every correction
// fits its option; every question's voice clip exists (owner, 30 Nov 2026: no voice for introductions, a parent reads them). VOICE_LIST=<file> also writes the list of clips for tools/voice/make-voice.py.
import { existsSync } from "node:fs";
import { expect } from "vitest";
import type { Question } from "../src/math/course";
import { NOUN, voiced, WORD } from "../src/math/gk";
import { vennWhere, type CountPic } from "../src/render/art-count";

// ---- Topic 12: the facts of each shape, written here again (not taken from the generators) ----
/** Flat shapes: family, straight sides, corners, curved parts, all sides equal, square corners. */
const F: Record<string, [string | null, number, number, boolean, boolean, number]> = {
  circle: ["circle", 0, 0, true, false, 0], oval: [null, 0, 0, true, false, 0], semicircle: [null, 1, 2, true, false, 0], triangle: ["triangle", 3, 3, false, true, 0],
  triangle2: ["triangle", 3, 3, false, false, 1], triangle3: ["triangle", 3, 3, false, false, 0], square: ["square", 4, 4, false, true, 4], rectangle: ["rectangle", 4, 4, false, false, 4],
  rectangle2: ["rectangle", 4, 4, false, false, 4], rhombus: [null, 4, 4, false, true, 0], trapezoid: [null, 4, 4, false, false, 0], parallelogram: [null, 4, 4, false, false, 0],
  pentagon: [null, 5, 5, false, true, 0], hexagon: ["hexagon", 6, 6, false, true, 0], octagon: [null, 8, 8, false, true, 0], curvedTriangle: [null, 2, 3, true, false, 0], openTriangle: [null, 3, 2, false, false, 0],
};
/** Solid shapes: flat faces and the shape of those faces. */
const SOL: Record<string, [number, string]> = { sphere: [0, "none"], cube: [6, "square"], cone: [1, "circle"], cylinder: [2, "circle"], box: [6, "rectangle"], pyramid: [5, "triangle"] };
/** Things: their names and the shape they are like. */
const THINGS: Record<string, [string, string]> = { clock: ["clock", "circle"], cookie: ["cookie", "circle"], pennant: ["flag", "triangle"], sandwich: ["sandwich", "triangle"], window: ["window", "square"],
  frame: ["picture frame", "square"], door: ["door", "rectangle"], envelope: ["envelope", "rectangle"], honeycomb: ["honeycomb", "hexagon"], nut: ["nut", "hexagon"], ball: ["ball", "sphere"], orange: ["orange", "sphere"],
  die: ["dice", "cube"], gift: ["gift", "cube"], icecream: ["ice cream", "cone"], partyhat: ["party hat", "cone"], can: ["can", "cylinder"], candle: ["candle", "cylinder"] };
const nameOf = (t: string) => THINGS[t]?.[0] ?? t;
/** The family a shape belongs to ("rectangle" also for a square: a square is a rectangle too). */
/** Topic 13: vertices, edges and faces; what solids can do; the flat faces of each solid; the bottom face; pieces. */
const VEF: Record<string, [number, number, number]> = { cube: [8, 12, 6], box: [8, 12, 6], pyramid: [5, 8, 5] };
const ROLLS = ["sphere", "cylinder", "cone"], STACKS = ["cube", "cylinder", "box"];
const FACES: Record<string, string[]> = { sphere: [], cube: ["square"], cone: ["circle"], cylinder: ["circle"], box: ["rectangle"], pyramid: ["square", "triangle"] };
const BOTTOM: Record<string, string> = { cube: "square", cone: "circle", cylinder: "circle", box: "rectangle", pyramid: "square" };
const PIECES: Record<string, [string, number]> = { sq2tri: ["square", 2], rect2sq: ["rectangle", 2], rect2tri: ["rectangle", 2], circ2half: ["circle", 2], hex2trap: ["hexagon", 2], hex6tri: ["hexagon", 6], sq4sq: ["square", 4], tri2tri: ["triangle", 2], sq2rect: ["square", 2], rect3sq: ["rectangle", 3] };
/** A sentence about one shape ("It has 4 sides.") or two ("Both have curved parts."): whether it is true of shape k. */
function says(t: string, k: string): boolean {
  const [, sides, corners, curved, equal, sq] = F[k].slice(0) as [string | null, number, number, boolean, boolean, number];
  const b = t.replace(/^(It|Both) (has|have) /, "").replace(/\.$/, ""); let r: RegExpExecArray | null;
  if ((r = /^(\d) sides$/.exec(b))) return !curved && sides === Number(r[1]);
  if (b === "curved parts") return curved;
  if (b === "only straight sides") return !curved;
  if (b === "4 square corners") return sq === 4;
  if (b === "no corners") return corners === 0;
  if (b === "all sides the same length") return !curved && equal;
  throw new Error(`a sentence this test does not know: ${t}`);
}
/** Topic 14: things from life in order, the weights of the things on the scale, and what to measure (written here again). */
const HOLDS = ["a spoon", "a cup", "a bowl", "a jug", "a bucket", "a bathtub", "a swimming pool"], HEAVY = ["a feather", "an apple", "a book", "a cat", "a bike", "a car", "an elephant"];
const WEIGHT: Record<string, number> = { feather: 0, "party hat": 1, ball: 2, orange: 3, can: 4, book: 5, watermelon: 6 };
const MEASURE: [RegExp, string][] = [[/how long|longer|fits in a pencil case/, "its length"], [/how tall|taller|fits under a shelf/, "its height"], [/heavy|heavier/, "its weight"], [/holds/, "how much it holds"]];
/** Topic 15: the name of a number up to 99, written here again. */
const ONES_W = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"], TEENS_W = ["ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const DECADES_W = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
const WORDS_TO = (n: number): string => (n < 10 ? ONES_W[n] : n < 20 ? TEENS_W[n - 10] : DECADES_W[Math.floor(n / 10)] + (n % 10 ? `-${ONES_W[n % 10]}` : ""));
const famIs = (k: string, fam: string) => (k in F ? F[k][0] === fam || (fam === "rectangle" && F[k][0] === "square") : k in SOL ? k === fam : false);

export const clip = (name: string) => existsSync(new URL(`../src/assets/voice/${name}.mp3`, import.meta.url));
const PLURAL = new Map(Object.entries(NOUN).map(([k, [, p]]) => [p, k]));
export const SING = new Map<string, string>([...Object.values(NOUN).map(([s, p]) => [s, p] as [string, string]), ["sticker", "stickers"]]);

/** How many of `what` ("coins", "cubes", "stickers", "red lanterns" …) the picture holds, from its data. */
export function countIn(p: CountPic, what: string): number {
  const color = /^(red|yellow|green) lanterns$/.exec(what)?.[1];
  const is = (t: string) => what === "stickers" ? t.endsWith("sticker") : PLURAL.get(what) === t;
  switch (p.kind) {
    case "frame": return p.cells.filter((c) => c && is(c)).length;
    case "group": return p.rows.flat().filter(is).length;
    case "strings": return p.rows.flat().filter((c) => (color ? c === color : what === "lanterns")).length;
    case "cubes": expect(what).toBe("cubes"); return p.towers.flat().length;
    case "box": expect(what).toBe("lanterns"); return p.n;
    case "pair": return [...p.top, ...p.bottom].filter(is).length;
    case "one": return is(p.t) ? 1 : 0;
    case "venn": return p.items.filter((x) => what === "shapes" || is(x.t)).length;
    case "graph": return p.rows.filter(([t]) => is(t)).reduce((a, [, n]) => a + n, 0);
    case "tally": expect(p.hide).toBeUndefined(); return p.rows.filter(([t]) => is(t)).reduce((a, [, n]) => a + n, 0);
    case "sum": return [...p.a, ...p.b].filter(is).length;
    case "away": return is(p.t) ? p.n - p.k : 0;
    case "trainAway": return p.n - p.k;
    case "blocks": expect(what).toBe("cubes"); return 10 * p.tens + p.ones;
    case "tenRows": if (p.counts) expect(p.counts.reduce((a, k) => a + k, 0)).toBe(p.n); return is(p.t) ? p.n : 0;
    case "skip": return is(p.t) ? p.size * p.n : 0;
    case "pairs": return is(p.t) ? p.n : 0;
    case "array": return is(p.t) ? p.rows * p.cols : 0;
    case "groups": return is(p.t) ? p.sizes.reduce((x, z) => x + z, 0) + (p.loose ?? 0) : 0;
    case "shapes": return p.items.filter((x) => (what === "solid shapes" ? x.s in SOL : what === "flat shapes" ? x.s in F : famIs(x.s, what.replace(/s$/, "")))).length;
    case "chart": case "circ": case "parts": case "rays": case "slice": case "freq": case "prism": case "afig": case "dplot": case "bplot": case "spin": case "otree": case "ogrid": case "calc": case "arrows": case "sketch": case "win": case "atiles": case "agrid": case "angs": case "rsol": case "scat": case "tway": case "hist": case "solid6": case "plane": case "tree": case "iline": case "quad4": case "nest": case "amod": case "xbar": case "ray": case "bal": case "ebar": case "para": case "tdia": case "pstrip": case "rtab": case "blocks2": case "line": case "flat": case "solid": case "object": case "shelf": case "depth": case "compose": case "sticks": case "build": case "lengths": case "heights": case "fill": case "scale": case "measure": case "measure2": case "ruler": case "tape": case "peri": case "nline": case "clock": case "digital": case "coins": case "cash": case "hops": case "jumps": case "geo": case "geoMany": case "venn2": case "tiles": case "stack": case "turned": case "share": case "shares": case "place": case "place2": case "placeSub": case "open": case "bar": case "barCmp": case "io": case "col": case "lplot": case "bars": case "table": case "mtable": case "area": case "strip": case "figs": case "rlab": case "pgraph": case "sbars": case "tally3": case "fbar": case "fline": case "flines": case "flplot": case "beaker": case "dial": case "lines": case "turn": case "prot": case "afan": case "amodel": case "darray": case "cstrip": case "prow": case "dgrid": case "mgrid": case "fgrid": case "farr": case "dline": throw new Error(`nothing to count in a ${p.kind}`);
  }
}

/** Checks one question: its right answer worked out again here, and its corrections. */
export function check(q: Question): void {
  const opts = [q.answer, ...q.wrong.map((w) => w.option)];
  expect(new Set(opts).size, q.question).toBe(4);
  expect(q.right.startsWith(q.answer), q.right).toBe(true);
  for (const w of q.wrong) expect(w.text.length, q.question).toBeGreaterThan(15);
  let m: RegExpExecArray | null;
  // voice only for picture questions and the numbers to hear (owner, 1 Dec 2026)
  if (q.say) expect(voiced(q), q.question).toBe(true);
  // ---- Topic 2: comparing ----
  const cmp = (x: number, rel: string, y: number) => rel === "more" || rel === "greater" ? x > y : rel === "fewer" || rel === "less" ? x < y : x === y;
  /** Whether a sentence about the groups (or two numbers) is true, with `c` counting a noun. */
  const holds = (t: string, c: (noun: string) => number): boolean => {
    let r: RegExpExecArray | null;
    if ((r = /^There are (more|fewer) (.+) than (.+)\.$/.exec(t))) return cmp(c(r[2]), r[1], c(r[3]));
    if ((r = /^There are as many (.+) as (.+)\.$/.exec(t))) return c(r[1]) === c(r[2]);
    if ((r = /^The number of (.+) is (greater|less|equal) (?:than|to) the number of (.+)\.$/.exec(t))) return cmp(c(r[1]), r[2], c(r[3]));
    if ((r = /^(\d+) is (greater|less|equal) (?:than|to) (\d+)\.$/.exec(t))) return cmp(Number(r[1]), r[2], Number(r[3]));
    throw new Error(`a sentence this test does not know: ${t}`);
  };
  const exactlyOne = (ok: (o: string) => boolean) => expect(opts.filter(ok), q.question).toEqual([q.answer]);
  // ---- Topic 15: adding in any order, related facts, three numbers, tens and ones, one or ten more or less ----
  {
    let r: RegExpExecArray | null;
    const N = (x: string) => Number(x);
    const TENSW: Record<string, number> = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
    if ((r = /^(\d+) \+ (\d+) = \2 \+ ___$/.exec(q.question))) return exactlyOne((o) => N(o) + N(r![2]) === N(r![1]) + N(r![2]));
    if ((r = /^If (\d+) \+ (\d+) = (\d+), then \2 \+ \1 = ___$/.exec(q.question))) { expect(N(r[1]) + N(r[2])).toBe(N(r[3])); return exactlyOne((o) => N(o) === N(r![3])); }
    if ((r = /^Which has the same sum as (\d+) \+ (\d+)\?$/.exec(q.question))) return exactlyOne((o) => { const [x, y] = o.split(" + ").map(N); return x + y === N(r![1]) + N(r![2]); });
    const trainParts = () => { const p = q.pic!; if (p.kind !== "cubes") throw new Error("no train"); const l = p.towers.flat(); return [...new Set(l)].map((c) => l.filter((x) => x === c).length); };
    if (q.question === "Which two addition sentences match the cubes?") { const ps = trainParts().sort((a, b) => a - b);
      return exactlyOne((o) => o.split(" and ").every((t) => { const [x, y, z] = (t.match(/\d+/g) ?? []).map(N); return x + y === z && [x, y].sort((a, b) => a - b).join() === ps.join(); }) && o.split(" and ")[0] !== o.split(" and ")[1]); }
    if (q.question === "Which subtraction sentence goes with the cubes?") { const ps = trainParts(), n = ps[0] + ps[1];
      return exactlyOne((o) => { const [x, y, z] = (o.match(/\d+/g) ?? []).map(N); return o.includes("−") && x === n && x - y === z && [y, z].sort((a, b) => a - b).join() === [...ps].sort((a, b) => a - b).join(); }); }
    if ((r = /^To find (\d+) − (\d+), think \2 \+ ___ = \1\. What is \1 − \2\?$/.exec(q.question))) return exactlyOne((o) => N(o) + N(r![2]) === N(r![1]));
    if ((r = /^(\d+) \+ (\d+) \+ (\d+) = ___$/.exec(q.question))) return exactlyOne((o) => N(o) === N(r![1]) + N(r![2]) + N(r![3]));
    if ((r = /^Which two numbers (make 10|are a double)\? (\d+) \+ (\d+) \+ (\d+)$/.exec(q.question))) { const nums = [N(r[2]), N(r[3]), N(r[4])];
      return exactlyOne((o) => { const [x, y] = o.split(" and ").map(N), rest = [...nums], i = rest.indexOf(x); if (i < 0) return false; rest.splice(i, 1); if (!rest.includes(y)) return false; return r![1] === "make 10" ? x + y === 10 : x === y; }); }
    const THREE = [/^\w+ has (\d+) \w+\. \w+ has (\d+) \w+\. \w+ has (\d+) \w+\. How many \w+ do they have in all\?$/, /^There (?:is|are) (\d+) red, (\d+) yellow and (\d+) green lanterns\. How many lanterns are there in all\?$/];
    for (const re of THREE) if ((r = re.exec(q.question))) { expect(q.say).toBeUndefined(); return exactlyOne((o) => N(o) === N(r![1]) + N(r![2]) + N(r![3])); }
    if ((r = /^There (?:is|are) (\d+) tens? and (\d+) ones?\. What number is it\?$/.exec(q.question))) return exactlyOne((o) => N(o) === 10 * N(r![1]) + N(r![2]));
    if ((r = /^Which word names (\d+)\?$/.exec(q.question))) return exactlyOne((o) => o === WORDS_TO(N(r![1])));
    if ((r = /^What is (\d) tens\?$/.exec(q.question))) return exactlyOne((o) => N(o) === 10 * N(r![1]));
    if ((r = /^Which number is ([a-z]+)\?$/.exec(q.question)) && r[1] in TENSW) return exactlyOne((o) => N(o) === TENSW[r![1]]);
    if (q.question === "What number do these blocks show?") return exactlyOne((o) => N(o) === countIn(q.pic!, "cubes"));
    if ((r = /^What is (one|ten) (more|less) than (\d+)\?$/.exec(q.question))) return exactlyOne((o) => N(o) === N(r![3]) + (r![1] === "one" ? 1 : 10) * (r![2] === "more" ? 1 : -1));
  }
  // ---- Topic 12: shapes (every answer worked out from the pictures' data and the facts above) ----
  {
    const OP = (o: string) => (q.optionPics ?? {})[o] as CountPic;
    /** The shape (or thing) an answer picture shows. */
    const shapeOf = (p: CountPic) => (p.kind === "flat" || p.kind === "solid" ? p.s : p.kind === "object" ? p.o : "");
    const flatOk = (o: string, test: (f: [string | null, number, number, boolean, boolean, number]) => boolean) => { const k = shapeOf(OP(o)); return k in F && test(F[k]); };
    const pics = (ok: (o: string) => boolean) => { for (const o of opts) expect(OP(o), o).toBeTruthy(); return exactlyOne(ok); };
    let r: RegExpExecArray | null;
    if ((r = /^Which shape is (?:an? )?(circle|triangle|square|rectangle|hexagon|sphere|cube|cone|cylinder)\?$/.exec(q.question))) return pics((o) => famIs(shapeOf(OP(o)), r![1]));
    if ((r = /^Which shape is not an? (circle|triangle|square|rectangle|hexagon)\?$/.exec(q.question))) return pics((o) => !famIs(shapeOf(OP(o)), r![1]));
    if (q.question === "Which shape belongs with the circles?") { expect(q.pic?.kind === "shapes" && q.pic.items.every((x) => x.s === "circle")).toBe(true); return pics((o) => shapeOf(OP(o)) === "circle"); }
    if (q.question === "Which group has only circles?") return pics((o) => { const p = OP(o); return p.kind === "shapes" && p.items.every((x) => x.s === "circle"); });
    if (q.question === "Sort the shapes. How many are not circles?") { const p = q.pic!; if (p.kind !== "shapes") throw new Error("not shapes"); return exactlyOne((o) => Number(o) === p.items.filter((x) => x.s !== "circle").length); }
    if (q.question === "How many shapes have curved parts?") { const p = q.pic!; if (p.kind !== "shapes") throw new Error("not shapes"); return exactlyOne((o) => Number(o) === p.items.filter((x) => F[x.s][3]).length); }
    if ((r = /^How many (sides|corners|square corners) does an? (circle|triangle|square|rectangle|hexagon) have\?$/.exec(q.question))) {
      const k = r[2], i = r[1] === "sides" ? 1 : r[1] === "corners" ? 2 : 5;
      return exactlyOne((o) => Number(o) === F[k][i]);
    }
    if ((r = /^How many (sides|corners|square corners) does this shape have\?$/.exec(q.question))) { const k = shapeOf(q.pic!), i = r[1] === "sides" ? 1 : r[1] === "corners" ? 2 : 5; return exactlyOne((o) => Number(o) === F[k][i]); }
    if (q.question === "Which shape has a curved side?") return pics((o) => flatOk(o, (f) => f[3]));
    if (q.question === "Which shape has only straight sides?") return pics((o) => flatOk(o, (f) => !f[3]));
    if (q.question === "Which shape has curved and straight sides?") return pics((o) => flatOk(o, (f) => f[3] && f[1] > 0));
    if ((r = /^Which shape has (\d) equal sides\?$/.exec(q.question))) return pics((o) => flatOk(o, (f) => f[4] && f[1] === Number(r![1])));
    if (q.question === "Which shape has sides that are not all equal?") return pics((o) => flatOk(o, (f) => !f[4]));
    if ((r = /^Which shape has (\d|no) square corners?\?$/.exec(q.question))) return pics((o) => flatOk(o, (f) => f[5] === (r![1] === "no" ? 0 : Number(r![1]))));
    if (q.question === "What is the name of this shape?") { const k = shapeOf(q.pic!); return exactlyOne((o) => F[k][0] === o); }
    if (q.question === "What is the name of this solid shape?") return exactlyOne((o) => o === shapeOf(q.pic!));
    if ((r = /^Which shape is (solid|flat)\?$/.exec(q.question))) return pics((o) => (r![1] === "solid" ? OP(o).kind === "solid" : OP(o).kind === "flat"));
    // Topic 13
    if (q.question === "How many vertices does this shape have?" && q.pic?.kind === "flat") return exactlyOne((o) => Number(o) === F[q.pic!.kind === "flat" ? q.pic!.s : ""][2]);
    if ((r = /^How many (vertices|edges|faces) does this shape have\?$/.exec(q.question)) && q.pic?.kind === "solid") { const v = VEF[q.pic.s], i = ["vertices", "edges", "faces"].indexOf(r[1]); return exactlyOne((o) => Number(o) === v[i]); }
    if ((r = /^Which shape has (\d|no) (vertices|sides|straight sides)\?$/.exec(q.question))) { const n = r[1] === "no" ? 0 : Number(r[1]), i = r[2] === "vertices" ? 2 : 1; return pics((o) => flatOk(o, (f) => f[i] === n && (n > 0 || f[3]))); }
    if ((r = /^Which shape has (the same number of|more|fewer) (sides|corners) (?:as|than) this one\?$/.exec(q.question))) {
      const i = r[2] === "sides" ? 1 : 2, me = F[shapeOf(q.pic!)][i];
      return pics((o) => flatOk(o, (f) => (r![1] === "more" ? f[i] > me : r![1] === "fewer" ? f[i] < me : f[i] === me)));
    }
    if (q.question === "How are these two shapes alike?") { const p = q.pic!; if (p.kind !== "shapes" || p.items.length !== 2) throw new Error("not two shapes"); return exactlyOne((o) => p.items.every((x) => says(o, x.s))); }
    if (q.question === "Which sentence is true about this shape?") { const k = shapeOf(q.pic!); return exactlyOne((o) => says(o, k)); }
    if (q.question === "Which shape can roll?") return pics((o) => ROLLS.includes(shapeOf(OP(o))));
    if (q.question === "Which shape can you stack another one on?") return pics((o) => STACKS.includes(shapeOf(OP(o))));
    if (q.question === "Which shape can roll and can also be stacked?") return pics((o) => ROLLS.includes(shapeOf(OP(o))) && STACKS.includes(shapeOf(OP(o))));
    if (q.question === "Which shape has a curved side and a point at the top?") return pics((o) => shapeOf(OP(o)) === "cone");
    if (q.question === "Which shape has 6 faces that are all squares?") return pics((o) => shapeOf(OP(o)) === "cube");
    if (q.question === "Which solid shape has a face like this one?") { const f = F[shapeOf(q.pic!)][0]!; return pics((o) => FACES[shapeOf(OP(o))].includes(f) || (f === "rectangle" && FACES[shapeOf(OP(o))].includes("square") && false)); }
    if (q.question === "You trace around the bottom of this shape. Which flat shape do you draw?") { const f = BOTTOM[shapeOf(q.pic!)]; return pics((o) => F[shapeOf(OP(o))][0] === f); }
    if (q.question === "Which shape do these pieces make together?" || q.question === "These pieces fit together. Which shape do they make?") { const p = q.pic!; if (p.kind !== "compose") throw new Error("no pieces"); return exactlyOne((o) => o === PIECES[p.id][0]); }
    if ((r = /^How many (.+) make this (\w+)\?$/.exec(q.question))) { const p = q.pic!; if (p.kind !== "compose") throw new Error("no pieces"); expect(PIECES[p.id][0]).toBe(r[2]); return exactlyOne((o) => Number(o) === PIECES[p.id][1]); }
    if (q.question === "Which shape is built with these sticks?") { const p = q.pic!; if (p.kind !== "sticks") throw new Error("no sticks"); return exactlyOne((o) => F[p.s][0] === o); }
    if ((r = /^Each stick is one side\. How many sticks do you need to build an? (\w+)\?$/.exec(q.question))) return exactlyOne((o) => Number(o) === F[r![1]][1]);
    if (q.question === "Each stick is one side. Which shape can you build with 6 sticks?") return exactlyOne((o) => o in F && F[o][1] === 6 && !F[o][3]);
    if (q.question === "A ball of clay holds the sticks at each corner. How many balls of clay are there?") { const p = q.pic!; if (p.kind !== "sticks") throw new Error("no sticks"); return exactlyOne((o) => Number(o) === F[p.s][2]); }
    if (q.question === "Which solid shape do these small cubes build?") { const p = q.pic!; if (p.kind !== "build") throw new Error("no cubes");
      const span = [0, 1, 2].map((i) => Math.max(...p.cells.map((c) => c[i])) + 1), isCube = span[0] === span[1] && span[1] === span[2] && p.cells.length === span[0] ** 3;
      return exactlyOne((o) => o === (isCube ? "a cube" : "a long box")); }
    if (q.question === "How many small cubes build this shape?") { const p = q.pic!; if (p.kind !== "build") throw new Error("no cubes"); return exactlyOne((o) => Number(o) === p.cells.length); }
    if (q.question === "You take apart a cylinder and lay its curved side flat. Which flat shape is it?") return exactlyOne((o) => o === "rectangle");
    if (q.question === "Which shape has no flat faces?") return pics((o) => OP(o).kind === "solid" && SOL[shapeOf(OP(o))][0] === 0);
    if ((r = /^How many flat faces does an? (\w+) have\?$/.exec(q.question))) return exactlyOne((o) => Number(o) === SOL[r![1]][0]);
    if ((r = /^What flat shape (?:are the faces of a|is at the bottom of a|are the two ends of a) (\w+)\?$/.exec(q.question))) return exactlyOne((o) => o === SOL[r![1]][1]);
    if ((r = /^What shape is the (.+)\?$/.exec(q.question))) { const p = q.pic!; if (p.kind !== "object") throw new Error("not a thing"); expect(nameOf(p.o)).toBe(r[1]); return exactlyOne((o) => famIs(p.o in THINGS ? THINGS[p.o][1] : "", o) && (THINGS[p.o][1] === o)); }
    if ((r = /^Which thing is shaped like an? (\w+)\?$/.exec(q.question))) return pics((o) => { const p = OP(o); return p.kind === "object" && (THINGS[p.o][1] === r![1] || (r![1] === "rectangle" && THINGS[p.o][1] === "square")); });
    if (q.question === "Which thing has the same shape as this one?") { const p = q.pic!; if (p.kind !== "object") throw new Error("not a thing"); const sh = THINGS[p.o][1];
      return pics((o) => { const x = OP(o); return x.kind === "object" && x.o !== p.o && (THINGS[x.o][1] === sh || (sh === "rectangle" && THINGS[x.o][1] === "square") || (sh === "square" && THINGS[x.o][1] === "rectangle")); }); }
    if ((r = /^Which (?:shape|thing) is (above|below|beside|next to|in front of|behind) the (.+)\?$/.exec(q.question))) {
      const p = q.pic!, rel = r[1], target = r[2], find = (o: string) => o.replace(/^the /, "");
      if (p.kind === "shelf") {
        const at = (name: string) => { for (let y = 0; y < p.rows.length; y++) for (let x = 0; x < p.rows[y].length; x++) if (p.rows[y][x] && nameOf(p.rows[y][x]!) === name) return [y, x]; return null; };
        const t = at(target)!;
        expect(t).not.toBeNull();
        return exactlyOne((o) => { const a = at(find(o)); if (!a) return false;
          return rel === "above" ? a[1] === t[1] && a[0] === t[0] - 1 : rel === "below" ? a[1] === t[1] && a[0] === t[0] + 1 : a[0] === t[0] && Math.abs(a[1] - t[1]) === 1; });
      }
      if (p.kind === "depth") return exactlyOne((o) => p.pairs.some(([front, back]) => (rel === "behind" ? nameOf(front) === target && nameOf(back) === find(o) : nameOf(back) === target && nameOf(front) === find(o))));
      throw new Error(`no scene for: ${q.question}`);
    }
  }
  // ---- Topic 14: length, height, capacity, weight, measuring with units ----
  {
    let r: RegExpExecArray | null;
    const p = q.pic;
    if (p?.kind === "lengths" || p?.kind === "heights") {
      const items = p.kind === "lengths" ? p.items.map((x) => [x.t, x.len] as [string, number]) : p.items.map((x) => [x.t, x.h] as [string, number]);
      const size = (o: string) => items.find(([t]) => `the ${t}` === o)?.[1] ?? NaN, all = items.map(([, n]) => n);
      expect(new Set(all).size).toBe(all.length);
      if ((r = /^Which is the (longest|tallest|shortest)\?$/.exec(q.question))) { if (r[1] !== "shortest") expect(p.kind).toBe(r[1] === "longest" ? "lengths" : "heights"); return exactlyOne((o) => size(o) === (r![1] === "shortest" ? Math.min(...all) : Math.max(...all))); }
      if ((r = /^Which is (longer|taller|shorter) than the (.+)\?$/.exec(q.question))) { const t = size(`the ${r[2]}`); return exactlyOne((o) => o !== `the ${r![2]}` && (r![1] === "shorter" ? size(o) < t : size(o) > t)); }
      throw new Error(`a length question this test does not know: ${q.question}`);
    }
    if (p?.kind === "fill") {
      const cups = (o: string) => p.items.find((x) => `the ${x.c}` === o)?.cups ?? NaN, SIZE = ["bowl", "vase", "jug", "pot", "bucket"];
      for (const x of p.items) for (const y of p.items) if (SIZE.indexOf(x.c) < SIZE.indexOf(y.c)) expect(x.cups).toBeLessThan(y.cups); // a bigger container in life holds more here too
      if ((r = /^Which holds the (most|least) water\?$/.exec(q.question))) { const all = p.items.map((x) => x.cups); return exactlyOne((o) => cups(o) === (r![1] === "most" ? Math.max(...all) : Math.min(...all))); }
      if ((r = /^How many cups of water fill the (\w+)\?$/.exec(q.question))) return exactlyOne((o) => Number(o) === cups(`the ${r![1]}`));
      if ((r = /^How many more cups does the (\w+) hold than the (\w+)\?$/.exec(q.question))) return exactlyOne((o) => Number(o) === cups(`the ${r![1]}`) - cups(`the ${r![2]}`));
      throw new Error(`a capacity question this test does not know: ${q.question}`);
    }
    if ((r = /^Which of these (holds the (most|least) water|is the (heaviest|lightest))\?$/.exec(q.question))) {
      const list = r[2] ? HOLDS : HEAVY, most = r[2] === "most" || r[3] === "heaviest", idx = opts.map((o) => list.indexOf(o));
      expect(idx.every((i) => i >= 0)).toBe(true);
      return exactlyOne((o) => list.indexOf(o) === (most ? Math.max(...idx) : Math.min(...idx)));
    }
    if (q.question === "Look at the scale. Which sentence is true?") {
      if (p?.kind !== "scale") throw new Error("no scale");
      const nm = (t: string) => (t === "partyhat" ? "party hat" : t), L = nm(p.left), R = nm(p.right);
      expect(p.heavier === "left" ? WEIGHT[L] > WEIGHT[R] : p.heavier === "right" ? WEIGHT[R] > WEIGHT[L] : WEIGHT[L] === WEIGHT[R]).toBe(true); // the scale agrees with life
      const heavy = p.heavier === "left" ? L : R, light = p.heavier === "left" ? R : L;
      return exactlyOne((o) => { let m: RegExpExecArray | null;
        if ((m = /^The (.+) is (heavier|lighter) than the (.+)\.$/.exec(o))) return m[2] === "heavier" ? m[1] === heavy && m[3] === light : m[1] === light && m[3] === heavy;
        if (/weigh the same\.$/.test(o)) return p.heavier === "same";
        throw new Error(o); });
    }
    if ((r = /^To find out (.+), what do you measure\?$/.exec(q.question))) { const want = MEASURE.find(([re]) => re.test(r![1]))![1]; return exactlyOne((o) => o === want); }
    if ((r = /^How many (cubes|paper clips) (long|tall) is the (.+)\?$/.exec(q.question))) {
      if (p?.kind !== "measure") throw new Error("no measure");
      expect([p.layout, p.unit === "clip" ? "paper clips" : "cubes"]).toEqual(["ok", r[1]]);
      return exactlyOne((o) => Number(o) === p.n);
    }
    if (/^Which picture shows the right way to measure the (.+)\?$/.test(q.question)) return exactlyOne((o) => { const x = (q.optionPics ?? {})[o] as CountPic; return x.kind === "measure" && x.layout === "ok"; });
    if ((r = /^The (.+) is (\d+) (cubes|paper clips) (long|tall)\. The (.+) is (\d+) \3 \4\. How many \3 (longer|taller) is the \1\?$/.exec(q.question))) return exactlyOne((o) => Number(o) === Number(r![2]) - Number(r![6]));
    if ((r = /^The (.+) is (\d+) cubes (long|tall)\. The (.+) is (\d+) cubes \3\. Which is (longer|taller)\?$/.exec(q.question))) return exactlyOne((o) => o === `the ${Number(r![2]) > Number(r![5]) ? r![1] : r![4]}`);
  }
  // ---- Topic 9: the number chart (1 to 20) and the number line, worked out from the picture's own data ----
  if (q.pic?.kind === "chart") {
    const { hide, mark } = q.pic;
    if (q.question === "What number is ten less than the shaded number?") { expect(mark).toHaveLength(1); return exactlyOne((o) => Number(o) === mark[0] - 10); }
    if (q.question === "The shaded numbers count by tens. Which number goes in the empty box?") {
      expect([mark.every((x, i) => i === 0 || x === mark[i - 1] + 10), hide]).toEqual([true, [mark[mark.length - 1] + 10]]);
      return exactlyOne((o) => Number(o) === hide[0]);
    }
    if (q.question === "What number is ten more than the shaded number?") { expect(mark).toHaveLength(1); return exactlyOne((o) => Number(o) === mark[0] + 10); }
    if (q.question === "Which number is missing from the chart?") { expect(hide).toHaveLength(1); return exactlyOne((o) => o === String(hide[0])); }
    if (q.question === "Which numbers are missing from the chart?") { expect(hide).toHaveLength(2); return exactlyOne((o) => o === hide.join(", ")); }
    if ((m = /^What number comes right (after|before) the shaded number\?$/.exec(q.question))) { expect(mark).toHaveLength(1); return exactlyOne((o) => Number(o) === mark[0] + (m![1] === "after" ? 1 : -1)); }
    if ((m = /^Start at the shaded number\. Count forward (\d+) more\. Where do you stop\?$/.exec(q.question))) { expect(mark).toHaveLength(1); return exactlyOne((o) => Number(o) === mark[0] + Number(m![1])); }
    if (q.question === "The shaded numbers count forward. Which numbers go in the two empty boxes?") {
      const l = mark[mark.length - 1];
      expect([mark.every((x, i) => i === 0 || x === mark[i - 1] + 1), hide]).toEqual([true, [l + 1, l + 2]]);
      return exactlyOne((o) => o === hide.join(", "));
    }
    throw new Error(`a chart question this test does not know: ${q.question}`);
  }
  // ---- Topic 11: counting by tens, blocks ----
  if ((m = /^Which blocks show (\d+)\?$/.exec(q.question))) return exactlyOne((o) => countIn((q.optionPics ?? {})[o] as CountPic, "cubes") === Number(m![1]));
  if ((m = /^Count by tens: ([\d, ]+), ___$/.exec(q.question))) { const l = m[1].split(", ").map(Number); expect(l.every((x, i) => x % 10 === 0 && (i === 0 || x === l[i - 1] + 10))).toBe(true); return exactlyOne((o) => Number(o) === l[l.length - 1] + 10); }
  if ((m = /^Count by tens\. Which number is missing\? (.+)$/.exec(q.question))) {
    const parts = m[1].split(", "), i = parts.indexOf("___"), n = i === 0 ? Number(parts[1]) - 10 : Number(parts[i - 1]) + 10;
    expect(parts.every((x, j) => x === "___" || Number(x) === n + 10 * (j - i))).toBe(true);
    return exactlyOne((o) => Number(o) === n);
  }
  if ((m = /^Start at (\d+)\. Count forward by tens (\d+) times\. Where do you stop\?$/.exec(q.question))) return exactlyOne((o) => Number(o) === Number(m![1]) + 10 * Number(m![2]));
  if (q.question === "Which numbers count by tens?") return exactlyOne((o) => o.split(", ").map(Number).every((x, i, a) => i === 0 || x === a[i - 1] + 10));
  if (q.pic?.kind === "line") {
    const { from, to, labels, box } = q.pic;
    expect([labels.length > 1, labels.includes(box), box >= from && box <= to, labels.every((x) => x >= from && x <= to)]).toEqual([true, false, true, true]);
    expect(q.question).toBe("Which number goes in the empty box on the number line?");
    return exactlyOne((o) => Number(o) === box);
  }
  // ---- Topic 8: related facts, missing parts on a ten frame ----
  if ((m = /^(\d+) \+ (\d+) = (\d+), so \3 − \2 = ___$/.exec(q.question))) { expect(Number(m[1]) + Number(m[2])).toBe(Number(m[3])); return exactlyOne((o) => Number(o) === Number(m![3]) - Number(m![2])); }
  if ((m = /^(\d+) − (\d+) = (\d+), so \3 \+ ___ = \1$/.exec(q.question))) { expect(Number(m[1]) - Number(m[2])).toBe(Number(m[3])); return exactlyOne((o) => Number(o) + Number(m![3]) === Number(m![1])); }
  // (a ten frame with the first part, or Topic 10: two ten frames showing the whole, the top one full)
  if ((m = /^(\d+) \+ ___ = (\d+)$/.exec(q.question)) && q.pic?.kind === "frame") expect(q.pic.cells.filter(Boolean).length).toBe(Number(q.pic.cells.length === 20 ? m[2] : m[1]));
  if (m && q.pic?.kind === "frame" && q.pic.cells.length === 20) expect([m[1], q.pic.cells.slice(0, 10).every(Boolean)]).toEqual(["10", true]);
  // ---- Topic 10: teen numbers made and taken apart (10 + 4 = 14, 14 = 10 + 4) ----
  {
    /** The two parts and the whole of a sentence in either form, or null. */
    const parse = (t: string): [number, number, number] | null => { let r: RegExpExecArray | null;
      if ((r = /^(\d+) \+ (\d+) = (\d+)$/.exec(t))) return [Number(r[1]), Number(r[2]), Number(r[3])];
      if ((r = /^(\d+) = (\d+) \+ (\d+)$/.exec(t))) return [Number(r[2]), Number(r[3]), Number(r[1])];
      return null; };
    /** The ten and the more a model shows: the two ten frames (top, bottom) or the two trains. */
    const teenParts = (p: CountPic): number[] => (p.kind === "frame" && p.cells.length === 20 ? [p.cells.slice(0, 10).filter(Boolean).length, p.cells.slice(10).filter(Boolean).length]
      : p.kind === "cubes" ? p.towers.map((t) => t.length) : []);
    const same = (x: number[], y: number[]) => [...x].sort((a, b) => a - b).join() === [...y].sort((a, b) => a - b).join();
    if (q.question === "Which addition sentence matches the model?" || q.question === "Which addition sentence shows how the model is taken apart?") {
      const ps = teenParts(q.pic!), form = q.question.includes("apart") ? /^\d+ = / : /^\d+ \+ /;
      expect([ps[0], ps.length]).toEqual([10, 2]);
      for (const o of opts) expect(o, o).toMatch(form);
      return exactlyOne((o) => { const x = parse(o)!; return x[0] + x[1] === x[2] && same([x[0], x[1]], ps); });
    }
    if ((m = /^Which addition sentence (?:makes|shows how to take apart) (\d+)\?$/.exec(q.question))) return exactlyOne((o) => { const x = parse(o)!; return x[0] + x[1] === x[2] && x[2] === Number(m![1]); });
    if ((m = /^Which model shows 10 \+ (\d+)\?$/.exec(q.question))) {
      for (const o of opts) expect(o === q.answer || !same(teenParts((q.optionPics ?? {})[o] as CountPic), [10, Number(m[1])]), o).toBe(true); // no other model holds a full ten and the same more
      return exactlyOne((o) => same(teenParts((q.optionPics ?? {})[o] as CountPic), [10, Number(m![1])]) && teenParts((q.optionPics ?? {})[o] as CountPic)[0] === 10);
    }
    if (!q.pic && (m = /^(\d+) = ([1-9]) \+ ___$/.exec(q.question))) return exactlyOne((o) => Number(m![2]) + Number(o) === Number(m![1]));
    if ((m = /^(\d+) = 10 \+ ___$/.exec(q.question))) { if (q.pic) expect(teenParts(q.pic)).toEqual([10, Number(m[1]) - 10]); return exactlyOne((o) => 10 + Number(o) === Number(m![1])); }
    if ((m = /^___ \+ (\d+) = (\d+)$|^(\d+) = ___ \+ (\d+)$/.exec(q.question))) {
      const [k, n] = m[1] ? [Number(m[1]), Number(m[2])] : [Number(m[4]), Number(m[3])];
      if (q.pic) expect(teenParts(q.pic)).toEqual([10, k]);
      return exactlyOne((o) => Number(o) + k === n);
    }
    if ((m = /^What is ten more than (\d+)\?$/.exec(q.question))) return exactlyOne((o) => Number(o) === Number(m![1]) + 10);
    if ((m = /^Ten more than ___ is (\d+)\.$/.exec(q.question))) return exactlyOne((o) => Number(o) + 10 === Number(m![1]));
  }
  if ((m = /^Which picture has (as many|more|fewer) (.+?) (?:as|than) there are (.+)\?$/.exec(q.question))) {
    const n = countIn(q.pic!, m[3]), rel = m[1] === "as many" ? "same" : m[1];
    for (const o of opts) expect(countIn(q.optionPics![o], m[2]), o).toBe(Number(o.split(" ")[0]));
    return exactlyOne((o) => cmp(Number(o.split(" ")[0]), rel, n));
  }
  if ((m = /^(?:Match|Count) the (.+) and the (.+)\. Which sentence is true\?$|^Which sentence is true about the (.+) and the (.+)\?$/.exec(q.question))) {
    const c = (noun: string) => countIn(q.pic!, noun);
    expect(c(m[1] ?? m[3]) + c(m[2] ?? m[4])).toBeGreaterThan(0);
    return exactlyOne((o) => holds(o, c));
  }
  // ---- Topic 7: subtraction ----
  {
    const sub = (o: string) => (o.match(/\d+/g) ?? []).map(Number);
    /** The start and the number taken away that a picture shows (things crossed out, cubes taken off). */
    const nk = (p: CountPic): [number, number] => { if (p.kind === "away" || p.kind === "trainAway") return [p.n, p.k]; throw new Error(`no taking away in ${p.kind}`); };
    const subOk = (o: string, n: number, k: number) => { const [x, y, z] = sub(o); return o.includes("−") && x - y === z && x === n && y === k; };
    if ((m = /^How many (\w+) are left(?: in the train)?\?$/.exec(q.question))) { const [n, k] = nk(q.pic!); return exactlyOne((o) => Number(o) === n - k); }
    if ((m = /^(\d+) − (\d+) = ___$/.exec(q.question))) { if (q.pic) expect(nk(q.pic)).toEqual([Number(m[1]), Number(m[2])]); return exactlyOne((o) => Number(o) === Number(m![1]) - Number(m![2])); }
    if ((m = /^(\d+) − ___ = (\d+)$/.exec(q.question))) return exactlyOne((o) => Number(o) === Number(m![1]) - Number(m![2]));
    if ((m = /^___ − (\d+) = (\d+)$/.exec(q.question))) return exactlyOne((o) => Number(o) === Number(m![1]) + Number(m![2]));
    if (/^(Which subtraction sentence matches the (picture|cubes)\?|What does the model show\? Choose the subtraction sentence\.)$/.test(q.question)) { const [n, k] = nk(q.pic!); return exactlyOne((o) => subOk(o, n, k)); }
    if (q.question.endsWith(" Which subtraction sentence matches the story?")) {
      const [n, k] = sub(q.question);
      if (q.pic) expect(nk(q.pic)).toEqual([n, k]);
      return exactlyOne((o) => subOk(o, n, k));
    }
    if ((m = /^Which subtraction makes (\d+)\?$/.exec(q.question))) return exactlyOne((o) => { const [x, y] = sub(o); return x - y === Number(m![1]); });
    if ((m = /^Which subtraction sentence says this\? (\w+) (?:minus|take away) (\w+) (?:equals|is) (\w+)\.$/.exec(q.question))) {
      const [a, b, c] = [m[1].toLowerCase(), m[2], m[3]].map((w) => WORD.indexOf(w));
      expect(a - b).toBe(c);
      return exactlyOne((o) => o === `${a} − ${b} = ${c}`);
    }
    if ((m = /^Which picture shows (\d+) − (\d+)\?$/.exec(q.question))) { const [n, k] = [Number(m[1]), Number(m[2])]; return exactlyOne((o) => { const [x, y] = nk((q.optionPics ?? {})[o] as CountPic); return x === n && y === k; }); }
    if ((m = /^There are (\d+) lanterns\. (\d+) (?:is|are) red\. How many are yellow\?$/.exec(q.question))) {
      expect([countIn(q.pic!, "red lanterns"), countIn(q.pic!, "red lanterns") + countIn(q.pic!, "yellow lanterns")]).toEqual([Number(m[2]), Number(m[1])]);
      return exactlyOne((o) => Number(o) === countIn(q.pic!, "yellow lanterns"));
    }
    const SUB_STORIES = [/^(\w+) has (\d+) \w+\. \1 gives (\d+) to \w+\. How many \w+ does \1 have now\?$/, /^There are (\d+) \w+ on the table\. \w+ takes (\d+)\. How many \w+ are on the table now\?$/,
      /^There are (\d+) lanterns on a string\. (\d+) blows? away in the wind\. How many lanterns are on the string now\?$/, /^There are (\d+) lanterns\. (\d+) (?:is|are) red and the rest are yellow\. How many are yellow\?$/,
      /^(\w+) has (\d+) \w+\. (\d+) (?:is|are) big and the rest are small\. How many are small\?$/, /^(\w+) has a train of (\d+) cubes\. \1 takes off (\d+)\. How many cubes are in the train now\?$/];
    if (SUB_STORIES.some((r) => r.test(q.question))) {
      const [n, k] = sub(q.question);
      expect(q.say).toBeUndefined();
      if (q.pic) expect(nk(q.pic)).toEqual([n, k]);
      return exactlyOne((o) => Number(o) === n - k);
    }
  }
  if ((m = /^Which sentence about (\d+) and (\d+) is true\?$/.exec(q.question))) return exactlyOne((o) => holds(o, () => 0));
  if ((m = /^Which number is (greater|less) than (\d+)\?$/.exec(q.question))) { expect(q.shuffle).toBe(true); return exactlyOne((o) => cmp(Number(o), m![1], Number(m![2]))); }
  if ((m = /^(?:Match|Count) the (.+) and the (.+)\. How many (more|fewer) (.+) are there\?$/.exec(q.question))) {
    const a = countIn(q.pic!, m[1]), b = countIn(q.pic!, m[2]), asked = countIn(q.pic!, m[4]), other = asked === a ? b : a;
    expect(cmp(asked, m[3], other), q.question).toBe(true);
    return exactlyOne((o) => Number(o) === Math.abs(a - b));
  }
  if ((m = /^Is there a (.+) for every (.+)\?$/.exec(q.question))) {
    const b = countIn(q.pic!, SING.get(m[1])!), a = countIn(q.pic!, SING.get(m[2])!), diff = b - a;
    return exactlyOne((o) => { let r: RegExpExecArray | null;
      if (/^Yes, and no \w+ is left over\.$/.test(o)) return diff === 0;
      if ((r = /^Yes, and (\d) \w+ (?:is|are) left over\.$/.exec(o))) return diff === Number(r[1]);
      if ((r = /^No: (\d) \w+ (?:has|have) no \w+\.$/.exec(o))) return -diff === Number(r[1]);
      throw new Error(o); });
  }
  // ---- Topic 6: addition ----
  const OP = (o: string) => (q.optionPics ?? {})[o] as CountPic;
  const nums = (t: string) => (t.match(/\d+/g) ?? []).map(Number);
  /** The two parts a picture shows: the two groups of an addition picture, the two colors of a cube train, the two kinds on a frame. */
  const partsOf = (p: CountPic): number[] => {
    if (p.kind === "sum") return [p.a.length, p.b.length];
    if (p.kind === "cubes") { const l = p.towers.flat(), k = [...new Set(l)]; return k.map((c) => l.filter((x) => x === c).length); }
    if (p.kind === "frame" && p.cells.length === 20) return [p.cells.slice(0, 10).filter(Boolean).length, p.cells.slice(10).filter(Boolean).length];
    if (p.kind === "frame") { const l = p.cells.filter(Boolean), k = [...new Set(l)]; return k.map((c) => l.filter((x) => x === c).length); }
    throw new Error(`no parts in ${p.kind}`);
  };
  const sentenceOk = (o: string, ps: number[]) => { const [x, y, z] = nums(o); return x + y === z && [x, y].sort().join() === [...ps].sort().join(); };
  if ((m = /^(\d+) \+ (\d+) = ___$/.exec(q.question))) { if (q.pic) expect(partsOf(q.pic).sort().join()).toBe([Number(m[1]), Number(m[2])].sort().join()); return exactlyOne((o) => Number(o) === Number(m![1]) + Number(m![2])); }
  if ((m = /^(\d+) \+ ___ = (\d+)$/.exec(q.question))) return exactlyOne((o) => Number(o) + Number(m![1]) === Number(m![2]));
  if (/^(Which addition sentence matches the (cubes|picture)\?|What does the model show\? Choose the addition sentence\.|Which addition sentence shows how the train is taken apart\?)$/.test(q.question))
    return exactlyOne((o) => sentenceOk(o, partsOf(q.pic!)));
  if (q.question.endsWith(" Which addition sentence matches the story?")) {
    const ps = nums(q.question).slice(0, 2);
    if (q.pic) expect(partsOf(q.pic).sort().join()).toBe([...ps].sort().join());
    return exactlyOne((o) => sentenceOk(o, ps));
  }
  if ((m = /^Which is a way to make (\d+)\?$/.exec(q.question))) return exactlyOne((o) => nums(o)[0] + nums(o)[1] === Number(m![1]));
  if ((m = /^Which addition sentence says this\? (\w+) (?:plus|and) (\w+) (?:equals|make) (\w+)\.$/.exec(q.question))) {
    const [a, b, c] = [m[1].toLowerCase(), m[2], m[3]].map((w) => WORD.indexOf(w));
    expect(a + b).toBe(c);
    return exactlyOne((o) => o === `${a} + ${b} = ${c}`);
  }
  if ((m = /^Which picture shows (\d+) \+ (\d+)\?$/.exec(q.question))) {
    const [a, b] = [Number(m[1]), Number(m[2])];
    for (const o of opts) { const p = OP(o); if (p.kind !== "sum") throw new Error("not a sum"); expect(p.a.length === b && p.b.length === a && a !== b).toBe(false); }
    return exactlyOne((o) => { const p = OP(o) as { a: string[]; b: string[] }; return p.a.length === a && p.b.length === b; });
  }
  if ((m = /^This train has (\d+) cubes\. (\d+) (?:is|are) (\w+)\. How many are (\w+)\?$/.exec(q.question))) {
    const l = (q.pic as { towers: string[][] }).towers.flat();
    expect([l.length, l.filter((c) => c === m![3]).length]).toEqual([Number(m[1]), Number(m[2])]);
    return exactlyOne((o) => Number(o) === l.filter((c) => c === m![4]).length);
  }
  if ((m = /^Put together (\d+) cubes? and (\d+) cubes?\. How many cubes is that\?$/.exec(q.question))) { expect(countIn(q.pic!, "cubes")).toBe(Number(m[1]) + Number(m[2])); return exactlyOne((o) => Number(o) === Number(m![1]) + Number(m![2])); }
  const STORIES = [/^(\w+) has (\d+) \w+\. \1 gets (\d+) more\. How many \w+ does \1 have now\?$/, /^There (?:is|are) (\d+) \w+ on the table\. \w+ puts (\d+) more on the table\. How many \w+ are on the table now\?$/,
    /^(\w+) has (\d+) \w+\. (\w+) has (\d+) \w+\. How many \w+ do they have in all\?$/, /^There (?:is|are) (\d+) \w+ \w+ and (\d+) \w+ \w+\. How many lanterns are there in all\?$/,
    /^(\w+) has a train of (\d+) cubes?\. \1 adds (\d+) more\. How many cubes are in the train now\?$/];
  if (STORIES.some((r) => r.test(q.question))) {
    const [a, b] = nums(q.question);
    if (q.pic) expect(q.pic.kind === "cubes" ? countIn(q.pic, "cubes") : partsOf(q.pic).reduce((x, y) => x + y)).toBe(a + b);
    return exactlyOne((o) => Number(o) === a + b);
  }
  // ---- Topic 5: sorting, same and different, Venn diagrams, picture graphs ----
  const pics = q.optionPics ?? {}, P = (o: string) => pics[o] as CountPic;
  const groupOf = (p: CountPic) => (p.kind === "group" ? p.rows.flat() : p.kind === "strings" ? p.rows.flat() : []);
  if (q.question === "Which lantern belongs with these lanterns?") { const c = groupOf(q.pic!)[0]; return exactlyOne((o) => P(o).kind === "strings" && groupOf(P(o)).join() === c); }
  if (q.question === "Which string is sorted by color?") {
    const together = (l: string[]) => l.every((c, i) => i === 0 || c === l[i - 1] || !l.slice(0, i).includes(c));
    const sorted = (x: string[]) => [...x].sort().join();
    for (const o of opts) expect(sorted(groupOf(P(o)))).toBe(sorted(groupOf(P(q.answer))));
    return exactlyOne((o) => together(groupOf(P(o))));
  }
  if (q.question === "Sort the lanterns by color. How many groups are there?" || q.question === "Sort the things. How many groups are there?") return exactlyOne((o) => Number(o) === new Set(groupOf(q.pic!)).size);
  if (q.question === "Which one is the same as this one?" || q.question === "Which one is the same shape and size as this one?") {
    const me = q.pic as { t: string; big?: boolean }, size = q.question.includes("size");
    return exactlyOne((o) => { const x = P(o) as { t: string; big?: boolean }; return x.t === me.t && (!size || (x.big ?? true) === (me.big ?? true)); });
  }
  if (q.question === "Which group has things that are all the same?") return exactlyOne((o) => new Set(groupOf(P(o))).size === 1);
  if (q.question === "Which group has one thing that is different?") return exactlyOne((o) => { const l = groupOf(P(o)), k = [...new Set(l)]; return k.length === 2 && Math.min(...k.map((t) => l.filter((x) => x === t).length)) === 1; });
  if ((m = /^Which (?:one|button) belongs with (?:the \w+|these buttons)\?$/.exec(q.question))) { const t = groupOf(q.pic!)[0]; expect(new Set(groupOf(q.pic!)).size).toBe(1); return exactlyOne((o) => (P(o) as { t: string }).t === t); }
  if (q.question === "Which picture is sorted into two groups?" || q.question === "Which picture is sorted by holes?")
    return exactlyOne((o) => { const p = P(o) as { top: string[]; bottom: string[] }; return new Set(p.top).size === 1 && new Set(p.bottom).size === 1 && p.top[0] !== p.bottom[0]; });
  if ((m = /^Sort the things\. Which group has the (most|fewest)\?$/.exec(q.question))) {
    const ns = opts.filter((o) => o.startsWith("the ")).map((o) => countIn(q.pic!, o.slice(4))), best = m[1] === "most" ? Math.max(...ns) : Math.min(...ns);
    expect(ns.filter((n) => n === best)).toHaveLength(1);
    return exactlyOne((o) => o.startsWith("the ") && countIn(q.pic!, o.slice(4)) === best);
  }
  if ((m = /^The left ring is for stars\. The right ring is for big shapes\. How many shapes are (in the left ring|in the right ring|in both rings|outside the rings|only in the left ring|only in the right ring)\?$/.exec(q.question))) {
    const v = q.pic!;
    if (v.kind !== "venn") throw new Error("not a Venn diagram");
    const items = v.items, c = (w: string) => items.filter((x) => vennWhere(x) === w).length;
    const n = { "in the left ring": c("left") + c("both"), "in the right ring": c("right") + c("both"), "in both rings": c("both"), "outside the rings": c("out"), "only in the left ring": c("left"), "only in the right ring": c("right") }[m[1]]!;
    for (const x of items) expect(vennWhere(x) === "left" || vennWhere(x) === "both" ? x.t : "star").toBe("star");
    return exactlyOne((o) => Number(o) === n);
  }
  if ((m = /^Look at the picture graph\. How many (more|fewer) (.+) are there than (.+)\?$/.exec(q.question))) {
    const x = countIn(q.pic!, m[2]), y = countIn(q.pic!, m[3]);
    expect(cmp(x, m[1], y), q.question).toBe(true);
    return exactlyOne((o) => Number(o) === Math.abs(x - y));
  }
  if (q.question === "Look at the picture graph. Which sentence is true?") return exactlyOne((o) => holds(o, (noun) => countIn(q.pic!, noun)));
  if (q.question === "Which picture graph shows these things?") {
    const said = (o: string) => o.split(" and ").map((part) => { const [k, ...w] = part.split(" "); const noun = w.join(" "); return [Number(k), k === "1" ? SING.get(noun)! : noun] as [number, string]; });
    for (const o of opts) for (const [k, noun] of said(o)) expect(countIn(P(o), noun), o).toBe(k);
    return exactlyOne((o) => said(o).every(([k, noun]) => countIn(q.pic!, noun) === k));
  }
  // ---- Topic 3: ten frames, parts of 10, counting forward ----
  const empty = (p: CountPic) => (p.kind === "frame" ? p.cells.filter((c) => !c).length : -1);
  if ((m = /^How many more (\w+) fill the ten frame\?$/.exec(q.question))) { expect(empty(q.pic!)).toBe(10 - countIn(q.pic!, m[1])); return exactlyOne((o) => Number(o) === 10 - countIn(q.pic!, m![1])); }
  if ((m = /^A ten frame has 10 boxes, and (\d+) \w+ (?:is|are) on it\. How many more \w+ fill it\?$/.exec(q.question))) return exactlyOne((o) => Number(o) + Number(m![1]) === 10);
  if (q.question === "How many boxes of the ten frame are empty?") return exactlyOne((o) => Number(o) === empty(q.pic!));
  if ((m = /^There are (\d+) things on the ten frame: (\d+) (\w+) and some (\w+)\. How many (\w+) are there\?$/.exec(q.question))) {
    expect([countIn(q.pic!, m[3]) === Number(m[2]) || SING.get(m[3]) !== undefined, countIn(q.pic!, m[3]) + countIn(q.pic!, m[4])]).toEqual([true, Number(m[1])]);
    return exactlyOne((o) => Number(o) === countIn(q.pic!, m![5]));
  }
  if ((m = /^(\d+) is (\d+) and ___\.$/.exec(q.question))) {
    if (q.pic) expect([q.pic.kind === "frame" && q.pic.cells.filter(Boolean).length, q.pic.kind === "frame" && q.pic.cells.slice(0, 10).every(Boolean)]).toEqual([Number(m[1]), Number(m[2]) === 10]);
    return exactlyOne((o) => Number(o) + Number(m![2]) === Number(m![1]));
  }
  if ((m = /^Which pair makes (\d+)\?$/.exec(q.question))) return exactlyOne((o) => o.split(" and ").map(Number).reduce((x, y) => x + y) === Number(m![1]));
  if ((m = /^Count forward: ([\d, ]+), ___, ___\. Which numbers come next\?$/.exec(q.question))) { const l = Number(m[1].split(", ").pop()); return exactlyOne((o) => o === `${l + 1}, ${l + 2}`); }
  // ---- Topic 4: count then compare, counting back, one more / one less ----
  if ((m = /^Count the (\w+)\. Which number is (greater than|less than|equal to) the number of \w+\?$/.exec(q.question))) { const n = countIn(q.pic!, m[1]); return exactlyOne((o) => cmp(Number(o), m![2].split(" ")[0], n)); }
  if ((m = /^Count back: ([\d, ]+), ___\. What number comes next\?$/.exec(q.question))) return exactlyOne((o) => Number(o) === Number(m![1].split(", ").pop()) - 1);
  if ((m = /^There (?:is|are) (\d+) (\w+)(?: on the ten frame)?\. (One more \w+ comes|One \w+ goes away)\. How many (\w+) are there now\?$/.exec(q.question))) {
    expect(countIn(q.pic!, m[4])).toBe(Number(m[1]));
    return exactlyOne((o) => Number(o) === Number(m![1]) + (m![3].startsWith("One more") ? 1 : -1));
  }
  if ((m = /^Which (?:picture|ten frame) shows one (more|fewer) (\w+) than this one\?$/.exec(q.question))) {
    const n = countIn(q.pic!, SING.get(m[2])!), plural = SING.get(m[2])!;
    for (const o of opts) expect(countIn(q.optionPics![o], o.split(" ")[0] === "1" ? plural : o.split(" ").slice(1).join(" ")), o).toBe(Number(o.split(" ")[0]));
    return exactlyOne((o) => Number(o.split(" ")[0]) === n + (m![1] === "more" ? 1 : -1));
  }
  if ((m = /^What is one (more|less) than (\d+)\?$/.exec(q.question))) return exactlyOne((o) => Number(o) === Number(m![2]) + (m![1] === "more" ? 1 : -1));
  if ((m = /^One (more|less) than ___ is (\d+)\.$/.exec(q.question))) return exactlyOne((o) => Number(o) + (m![1] === "more" ? 1 : -1) === Number(m![2]));
  if (q.optionPics) {
    // picture answers: each picture holds the number its name says; the right one the number asked (or heard)
    for (const o of opts) {
      const [k, ...rest] = o.split(" "), noun = rest.join(" "), plural = k === "1" ? SING.get(noun)! : noun;
      expect(plural, o).toBeTruthy();
      expect(countIn(q.optionPics[o], plural), o).toBe(Number(k));
    }
    const want = q.speak ? WORD.indexOf(q.speak.toLowerCase().slice(0, -1)) : Number(/(\d+)/.exec(q.question)![1]);
    expect(Number(q.answer.split(" ")[0])).toBe(want);
    return;
  }
  if (q.pic) {
    const what = (m = /how many ([a-z0-9 ]+?) (?:are|there)\b/i.exec(q.question)) ? m[1].toLowerCase() : "";
    expect(what, q.question).not.toBe("");
    expect(Number(q.answer), q.question).toBe(countIn(q.pic, what));
    for (const w of q.wrong) {
      const o = Number(w.option), n = Number(q.answer);
      if (/^You missed a /.test(w.text)) expect(n - o).toBe(1);
      if (/^You missed some /.test(w.text)) expect(n - o).toBeGreaterThan(1);
      if (/twice/.test(w.text) && !/says/.test(w.text)) expect(o - n).toBe(1);
      if (/^You counted more /.test(w.text)) expect(o).toBeGreaterThan(n);
      if (/^You counted all the /.test(w.text)) expect(o).toBeGreaterThan(n);
      if (/^0 means no /.test(w.text)) expect([o, n > 0]).toEqual([0, true]);
      if (/^Look again: there are no /.test(w.text)) expect(n).toBe(0);
      if (/^You counted only one tower/.test(w.text)) expect(o).toBeLessThan(n);
    }
    return;
  }
  if ((m = /^Choose the number (\w+)\.$/.exec(q.question))) return void expect(Number(q.answer)).toBe(WORD.indexOf(m[1]));
  if (q.question === "Listen, then choose the number that you hear.") return void expect(q.speak).toBe(`${WORD[Number(q.answer)][0].toUpperCase()}${WORD[Number(q.answer)].slice(1)}.`);
  if ((m = /^What number comes next\? ([\d, ]+), ___$/.exec(q.question))) return void expect(Number(q.answer)).toBe(Number(m[1].split(", ").pop()) + 1);
  if ((m = /^What number comes right before (\d+)\? ___, \d+$/.exec(q.question))) return void expect(Number(q.answer)).toBe(Number(m[1]) - 1);
  if ((m = /^Which number is missing\? (.+)$/.exec(q.question))) {
    const parts = m[1].split(", "), i = parts.indexOf("___"), first = i === 0 ? Number(parts[1]) - 1 : Number(parts[0]) + 0;
    return void expect(Number(q.answer)).toBe(i === 0 ? first : Number(parts[i - 1]) + 1);
  }
  if (q.question === "Which numbers are in counting order?") {
    const up = (s: string) => s.split(", ").map(Number).every((x, i, a) => i === 0 || x === a[i - 1] + 1);
    expect(up(q.answer)).toBe(true);
    for (const w of q.wrong) expect(up(w.option)).toBe(false);
    return;
  }
  throw new Error(`a question this test does not know: ${q.question}`);
}

export const LEVELS = ["easy:1", "easy:1", "medium:3", "medium:3", "hard:6", "hard:6"];

// ---- Pedagogical rules (docs/prompts/MathMode.md, "Pedagogical rules for every exercise") ----
/** The kind of a question: its words with names, things and numbers taken out. */
export const kindOf = (t: string) => t.replace(/\b(Mei|Tao|Ana|Sam|Lea|Kai)\b/g, "N").replace(/\b(lanterns?|coins?|mooncakes?|stickers?|shells?|cubes?|stars?|hearts?|birds?|red|yellow|green|blue)\b/g, "T").replace(/\d+/g, "#");
/** The kind of a question for mixing and climbing: its words and the kind of model it shows (a row, a ten frame, a number line, picture answers). */
export const questionKind = (q: Question) => `${kindOf(q.question)}|${q.pic ? modelOf(q.pic as CountPic) : ""}${q.optionPics ? `|${modelOf(Object.values(q.optionPics)[0] as CountPic)}` : ""}|${/\d/.test(q.answer) && !/[a-z]/i.test(q.answer.replace(/___/g, "")) ? "#" : kindOf(q.answer)}`;
/** The kind of model a picture is, with its arrangement (in a row or scattered, in towers or a train, one or two frames). */
function modelOf(p: CountPic): string {
  if (p.kind === "group") return `group:${p.bg}:${p.scatter === undefined ? "rows" : "scattered"}:${p.rows.length}:${new Set(p.rows.flat()).size > 1 ? "mixed" : "one kind"}`;
  if (p.kind === "cubes") return `cubes:${p.across ? "train" : "towers"}:${p.towers.length}`;
  if (p.kind === "frame") return `frame:${p.cells.length}:${new Set(p.cells.filter(Boolean)).size}`;
  if (p.kind === "strings") return `strings:${p.rows.length}`;
  if (p.kind === "pair") return `pair:${p.match ? "matched" : "to count"}`;
  if (p.kind === "line") return `line:${p.labels.length >= p.to - p.from ? "all numbers" : "some numbers"}`;
  if (p.kind === "flat") return `flat:${p.s}:${p.rot ? "turned" : "upright"}`;
  if (p.kind === "solid") return `solid:${p.s}`;
  if (p.kind === "shelf") return `shelf:${p.rows.length}x${Math.max(...p.rows.map((r) => r.length))}`;
  if (p.kind === "depth") return `depth:${p.pairs.length}`;
  if (p.kind === "lengths") return `lengths:${p.items.every((x) => x.off === 0) ? "from one start" : "different starts"}`;
  if (p.kind === "graph") return `graph:${p.rows.length} rows`;
  if (p.kind === "tally") return `tally:${p.numbers ? "numbers" : "marks"}:${p.rows.length} rows${p.hide === undefined ? "" : ":one hidden"}`;
  if (p.kind === "chart") return `chart:${p.from ? "part" : "whole"}${p.ask ? ":ask" : ""}`;
  if (p.kind === "tenRows") return `tenRows:${p.counts ? "uneven" : "full rows"}`;
  if (p.kind === "skip") return `skip:${p.size}`;
  if (p.kind === "clock") return `clock:${p.nums === "quarter" ? "12, 3, 6, 9 only" : "all numbers"}${p.hide ? `:no ${p.hide} hand` : ""}`;
  if (p.kind === "coins") return `coins:${p.list.every((c, i) => i === 0 || "uhqdnp".indexOf(p.list[i - 1]) <= "uhqdnp".indexOf(c)) ? "in order" : "mixed"}`;
  if (p.kind === "geo") return `geo:${p.shape.open ? "open" : "closed"}${p.shape.hi === undefined ? "" : ":a red side"}`;
  if (p.kind === "geoMany") return `geoMany:${p.items.length}${p.letters ? ":letters" : ""}`;
  if (p.kind === "venn2") return `venn2:${p.items.some((x) => x.s) ? "solids" : "flat"}`;
  if (p.kind === "tiles") return `tiles:${p.gap !== undefined ? "a piece missing" : p.apart ? "apart" : "together"}`;
  if (p.kind === "stack") return `stack:${p.side ? "side by side" : "stacked"}`;
  if (p.kind === "share") return `share:${p.s.shape}:${p.s.parts.length}${p.s.shade ? ":shaded" : ""}${p.s.gone ? ":eaten" : ""}`;
  if (p.kind === "shares") return `shares:${p.items.length}`;
  if (p.kind === "heights") return `heights:${p.items.every((x) => x.lift === 0) ? "on the ground" : "one lifted"}`;
  return p.kind;
}
export const numbersOf = (q: Question) => (`${q.question} | ${q.answer}`.match(/\d+/g) ?? []).join(",");
/** Every kind of question a grade can produce, with the numbers it uses (sampled from its generators). */
export function kindsOfGrade(chapters: { quiz: (rnd: () => number) => Question[] }[], seed: (n: number) => () => number, n = 400): Map<string, Set<string>> {
  const kinds = new Map<string, Set<string>>();
  for (const c of chapters) { const rnd = seed(77); for (let k = 0; k < n; k++) for (const q of c.quiz(rnd)) { const t = kindOf(q.question); if (!kinds.has(t)) kinds.set(t, new Set()); kinds.get(t)!.add(numbersOf(q)); } }
  return kinds;
}
/** Rule 2: a question of a grade that the grade below can produce (the same kind with the same numbers). */
export function repeatsBelow(q: Question, below: Map<string, Set<string>>, within: number): boolean {
  const t = kindOf(q.question), nums = numbersOf(q);
  if (!below.has(t)) return false;
  void within;
  return below.get(t)!.has(nums);
}
/** Rule 3: the hard questions climb above the easy ones (larger numbers on average, or a kind the easy ones never use). */
export function climbs(qs: Question[][]): boolean {
  const big = (q: Question) => Math.max(0, ...(`${q.question} ${q.answer}`.match(/\d+/g) ?? []).map(Number));
  const easy = qs.flatMap((s) => s.filter((q) => q.level === "easy")), hard = qs.flatMap((s) => s.filter((q) => q.level === "hard"));
  const avg = (l: Question[]) => l.reduce((a, q) => a + big(q), 0) / l.length, easyKinds = new Set(easy.map(questionKind));
  return avg(hard) > avg(easy) || hard.some((q) => !easyKinds.has(questionKind(q)));
}
