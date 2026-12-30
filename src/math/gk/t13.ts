// Math mode M9, Kindergarten Topic 13 (split from src/math/gk.ts, audit T2: one file per Topic).
// ==== Topic 13: Analyze, Compare, and Create Shapes ====
import type { CompId, FlatKind, SolidKind } from "../../render/art-count";
import type { IntroPart, Level, Question } from "../course";
import { cap, counting, ex, four, type GkChapter, int, make, pick, type Rnd, shuffled, W } from "./shared";
import { an, pickOne } from "./t05";
import { six } from "./t06";
import { COLOUR, DESC, facesCount, faceShape, type Fam, FLAT, FLAT2D, flatName, flatPic, flatPick, MEMBERS, noFlatFaces, SOLID3D, solidPic, thisShape } from "./t12";

/** Polygons whose sides and corners a child can count (no curved parts, closed). */
const POLYS: FlatKind[] = ["triangle", "triangle2", "triangle3", "square", "rectangle", "rectangle2", "rhombus", "trapezoid", "parallelogram", "pentagon", "hexagon", "octagon"];
/** "How many vertices does this shape have?" (a vertex is a corner). */
function vertQ(rnd: Rnd, level: Level, k: FlatKind, c: number, rot: number): Question {
  const n = FLAT[k].corners, opts = four(rnd, n, 0, 9);
  return make(level, "How many vertices does this shape have?", String(n), opts.filter((o) => o !== n).map((o) => [String(o), `A vertex is a corner, where two sides meet. Point to each corner once: this shape has ${n}, not ${o}.`]),
    `${n}. A vertex is a corner, where two sides meet: this shape has ${n} ${n === 1 ? "vertex" : "vertices"}.`, { pic: flatPic(k, c, rot) });
}
const sidesQ = (rnd: Rnd, level: Level, k: FlatKind, c: number, rot: number): Question => ({ ...thisShape(rnd, level, k, "sides", c), pic: flatPic(k, c, rot) });
/** "Which shape has 5 vertices?" / "Which shape has 4 sides?" / "… no vertices?" / "… no straight sides?" (exactly one of four). */
function countPick(rnd: Rnd, level: Level, what: "vertices" | "sides", n: number): Question {
  const val = (k: FlatKind) => (what === "vertices" ? FLAT[k].corners : FLAT[k].sides), pool: FlatKind[] = n === 0 ? ["circle", "oval"] : POLYS;
  const right = pick(rnd, pool.filter((k) => val(k) === n)), wrong = shuffled(rnd, POLYS.filter((k) => val(k) !== n)).filter((k, i, a) => a.findIndex((x) => val(x) === val(k)) === i).slice(0, 3);
  const q = n === 0 ? (what === "vertices" ? "Which shape has no vertices?" : "Which shape has no straight sides?") : `Which shape has ${n} ${what}?`;
  return flatPick(rnd, level, q, right, wrong, (k) => `This shape has ${val(k)} ${what}.`, n === 0 ? (what === "vertices" ? "It is round: it has no corners at all." : "It is round all the way: no straight sides.") : `It has ${n} ${what}.`);
}
/** "Which shape has the same number of sides as this one?" / "… more corners than this one?" / "… fewer sides than this one?" */
function compareQ(rnd: Rnd, level: Level, rel: "same" | "more" | "fewer", what: "sides" | "corners"): Question {
  const val = (k: FlatKind) => (what === "sides" ? FLAT[k].sides : FLAT[k].corners);
  for (;;) {
    const me = pick(rnd, POLYS.filter((k) => val(k) >= 4 && val(k) <= 6)), ok = (k: FlatKind) => (rel === "same" ? val(k) === val(me) : rel === "more" ? val(k) > val(me) : val(k) < val(me));
    const rights = POLYS.filter((k) => k !== me && ok(k)), wrongs = shuffled(rnd, POLYS.filter((k) => k !== me && !ok(k))).filter((k, i, a) => a.findIndex((x) => x === k || (MEMBERS.square.includes(k) && MEMBERS.square.includes(x))) === i);
    if (!rights.length || wrongs.length < 3) continue;
    const right = pick(rnd, rights), q = rel === "same" ? `Which shape has the same number of ${what} as this one?` : `Which shape has ${rel === "more" ? "more" : "fewer"} ${what} than this one?`;
    const word = rel === "same" ? "the same number of" : rel === "more" ? "more" : "fewer";
    const qq = flatPick(rnd, level, q, right, wrongs.slice(0, 3), (k) => `This shape has ${val(k)} ${what}, and the shape in the question has ${val(me)}: not ${rel === "same" ? "the same number" : word}.`, `It has ${val(right)} ${what}, and the shape in the question has ${val(me)}: ${rel === "same" ? "the same number" : word}.`);
    return { ...qq, pic: flatPic(me, 5, 0) };
  }
}
/** Sentences about one shape or two: exactly one of four is true. */
type Stmt = { text: string; ok: (k: FlatKind) => boolean };
const STMTS = (both: boolean): Stmt[] => {
  const s = (t: string) => (both ? `Both have ${t}.` : `It has ${t}.`);
  return [3, 4, 5, 6].map((n) => ({ text: s(`${n} sides`), ok: (k: FlatKind) => !FLAT[k].curved && FLAT[k].sides === n } as Stmt)).concat([
    { text: s("curved parts"), ok: (k) => FLAT[k].curved }, { text: s("only straight sides"), ok: (k) => !FLAT[k].curved }, { text: s("4 square corners"), ok: (k) => FLAT[k].sq === 4 },
    { text: s("no corners"), ok: (k) => FLAT[k].corners === 0 }, { text: s("all sides the same length"), ok: (k) => !FLAT[k].curved && FLAT[k].equal },
  ]);
};
function alikeQ(rnd: Rnd, level: Level, pair: [FlatKind, FlatKind]): Question {
  const list = STMTS(true), t = list.filter((x) => x.ok(pair[0]) && x.ok(pair[1])), f = list.filter((x) => !(x.ok(pair[0]) && x.ok(pair[1])));
  const right = pick(rnd, t), wrong = shuffled(rnd, f).slice(0, 3);
  const name = (i: number) => `the ${COLOUR[i === 0 ? 0 : 4]} ${flatName(pair[i]).replace(/^an? /, "")}`, why = (x: Stmt) => [0, 1].filter((i) => !x.ok(pair[i])).map(name).join(" and ");
  return make(level, "How are these two shapes alike?", right.text, wrong.map((x) => [x.text, `Not true for ${why(x)}.`]), `${right.text} That is true for both shapes.`,
    { pic: { kind: "shapes", items: [{ s: pair[0], c: 0, rot: 0 }, { s: pair[1], c: 4, rot: 0 }] } });
}
function trueAboutQ(rnd: Rnd, level: Level, k: FlatKind): Question {
  const list = STMTS(false), t = list.filter((x) => x.ok(k)), f = list.filter((x) => !x.ok(k));
  const right = pick(rnd, t), wrong = shuffled(rnd, f).slice(0, 3);
  return make(level, "Which sentence is true about this shape?", right.text, wrong.map((x) => [x.text, `Not true: this shape has ${FLAT[k].curved ? "curved parts" : `${FLAT[k].sides} straight sides`} and ${FLAT[k].corners === 0 ? "no corners" : `${FLAT[k].corners} corners`}.`]), `${right.text} Look at its sides and corners.`, { pic: flatPic(k, int(rnd, 0, 5), 0) });
}
const ALIKE: [FlatKind, FlatKind][] = [["circle", "oval"], ["square", "rectangle"], ["square", "rhombus"], ["triangle", "triangle2"], ["rectangle", "trapezoid"], ["pentagon", "hexagon"], ["semicircle", "circle"], ["triangle3", "square"], ["hexagon", "hexagon"], ["rectangle2", "parallelogram"]];

// ---- solid shapes: what they can do, their faces, vertices, edges ----
const ALL_SOLIDS: SolidKind[] = ["sphere", "cube", "cone", "cylinder", "box", "pyramid"];
const ROLL: SolidKind[] = ["sphere", "cylinder", "cone"], STACK: SolidKind[] = ["cube", "cylinder", "box"];
const sName = (k: SolidKind) => (k === "box" ? "a box" : k === "pyramid" ? "a pyramid" : an(k));
/** Four solids as the answers; `ok` true for exactly one. */
function solidPick(rnd: Rnd, level: Level, question: string, right: SolidKind, wrongs: SolidKind[], rightWhy: string, wrongWhy: (k: SolidKind) => string, extra: Partial<Question> = {}): Question {
  const cs = shuffled(rnd, [0, 1, 2, 3, 4, 5]), list = [right, ...shuffled(rnd, wrongs).slice(0, 3)];
  return pickOne(rnd, level, question, list.map((k, i) => ({ label: `${an(COLOUR[cs[i]])} ${k}`, pic: solidPic(k, cs[i]), ok: i === 0, why: i === 0 ? rightWhy : wrongWhy(k) })), extra);
}
const rollQ = (rnd: Rnd, level: Level) => solidPick(rnd, level, "Which shape can roll?", pick(rnd, ROLL), ["cube", "box", "pyramid"], "It has a curved side, so it can roll.", (k) => `${cap(sName(k))} has only flat faces: it slides, but it cannot roll.`);
const stackQ = (rnd: Rnd, level: Level) => solidPick(rnd, level, "Which shape can you stack another one on?", pick(rnd, STACK), ["sphere", "cone", "pyramid"], "Its top is a flat face, so another shape can stand on it.", (k) => `${cap(sName(k))} has ${k === "sphere" ? "no flat face on top" : "a point at the top"}: nothing can stand on it.`);
const rollStackQ = (rnd: Rnd, level: Level) => solidPick(rnd, level, "Which shape can roll and can also be stacked?", "cylinder", ["sphere", "cube", "box", "cone"], "Its curved side lets it roll, and its flat top lets another shape stand on it.",
  (k) => (ROLL.includes(k) ? `${cap(sName(k))} can roll, but nothing can stand on its top.` : `${cap(sName(k))} can be stacked, but it cannot roll.`));
const pointQ = (rnd: Rnd, level: Level) => solidPick(rnd, level, "Which shape has a curved side and a point at the top?", "cone", ["cylinder", "sphere", "pyramid", "cube"], "A cone has a curved side, a flat circle at the bottom and a point at the top.",
  (k) => (k === "pyramid" ? "A pyramid has a point, but its sides are flat triangles, not curved." : k === "cylinder" ? "A cylinder has a curved side, but no point: its top is a flat circle." : `${cap(sName(k))} has no point at the top.`));
const squareFacesQ = (rnd: Rnd, level: Level) => solidPick(rnd, level, "Which shape has 6 faces that are all squares?", "cube", ["box", "pyramid", "cylinder", "sphere"], "A cube has 6 flat faces, all squares of the same size.",
  (k) => (k === "box" ? "The box has 6 faces, but some are long rectangles, not squares." : k === "pyramid" ? "A pyramid has 5 faces: 4 triangles and a square." : `${cap(sName(k))} does not have 6 square faces.`));
/** The flat faces of each solid (the drawn box: 6 long rectangles; the pyramid: a square and triangles). */
const FACE_OF: Record<SolidKind, Fam[]> = { sphere: [], cube: ["square"], cone: ["circle"], cylinder: ["circle"], box: ["rectangle"], pyramid: ["square", "triangle"] };
/** "Which solid shape has a face like this one?" (the flat shape in the question; exactly one solid has it). */
function faceLike(rnd: Rnd, level: Level, f: Fam): Question {
  const has = ALL_SOLIDS.filter((k) => FACE_OF[k].includes(f)), right = pick(rnd, has), wrong = ALL_SOLIDS.filter((k) => !FACE_OF[k].includes(f) && !(f === "rectangle" && FACE_OF[k].includes("square")));
  return solidPick(rnd, level, "Which solid shape has a face like this one?", right, wrong, `${cap(sName(right))} has a flat face shaped like ${an(f)}.`, (k) => (FACE_OF[k].length ? `The flat faces of ${sName(k)} are ${FACE_OF[k].map((x) => `${x}s`).join(" and ")}, not ${f}s.` : `${cap(sName(k))} has no flat faces.`),
    { pic: flatPic(MEMBERS[f][0], 2, 0) });
}
/** The face at the bottom of each solid as drawn. */
const BOTTOM: Record<SolidKind, Fam | null> = { sphere: null, cube: "square", cone: "circle", cylinder: "circle", box: "rectangle", pyramid: "square" };
/** "You trace around the bottom of this shape. Which flat shape do you draw?" */
function traceQ(rnd: Rnd, level: Level, k: SolidKind): Question {
  const f = BOTTOM[k]!, wrong = (["circle", "square", "triangle", "rectangle", "hexagon"] as Fam[]).filter((x) => x !== f && !(f === "square" && x === "rectangle") && !(f === "rectangle" && x === "square"));
  const q = flatPick(rnd, level, "You trace around the bottom of this shape. Which flat shape do you draw?", MEMBERS[f][0], shuffled(rnd, wrong).slice(0, 3).map((x) => MEMBERS[x][0]),
    (x) => `Not ${flatName(x)}: the bottom of ${sName(k)} is ${an(f)}.`, `The bottom of ${sName(k)} is a flat ${f}: tracing around it draws ${an(f)}.`);
  return { ...q, pic: solidPic(k, int(rnd, 0, 5)) };
}
/** Vertices, edges and faces of a cube, a box and a pyramid. */
const VEF: Record<"cube" | "box" | "pyramid", Record<"vertices" | "edges" | "faces", number>> = { cube: { vertices: 8, edges: 12, faces: 6 }, box: { vertices: 8, edges: 12, faces: 6 }, pyramid: { vertices: 5, edges: 8, faces: 5 } };
const VEF_WHAT = { vertices: "A vertex is a corner, where edges meet", edges: "An edge is a line where two faces meet", faces: "A face is a flat side" };
function vefQ(rnd: Rnd, level: Level, k: "cube" | "box" | "pyramid", what: "vertices" | "edges" | "faces"): Question {
  const n = VEF[k][what], opts = four(rnd, n, 0, 14), hidden = k === "pyramid" ? "Some are at the back, out of sight: a pyramid has a square at the bottom and 4 triangles meeting at the top." : `Some are at the back, out of sight: ${sName(k)} has a top and a bottom, a front and a back, and two sides.`;
  return make(level, `How many ${what} does this shape have?`, String(n), opts.filter((o) => o !== n).map((o) => [String(o), o < n ? `You counted only the ones you can see. ${hidden}` : `You counted some ${what} two times. ${VEF_WHAT[what]}.`]),
    `${n}. ${VEF_WHAT[what]}: ${sName(k)} has ${n} ${what}. ${hidden}`, { pic: solidPic(k, int(rnd, 0, 5)) });
}

// ---- putting shapes together, building with sticks and cubes ----
const COMP: Record<CompId, { makes: Fam; n: number; piece: string }> = {
  sq2tri: { makes: "square", n: 2, piece: "triangles" }, rect2sq: { makes: "rectangle", n: 2, piece: "squares" }, rect2tri: { makes: "rectangle", n: 2, piece: "triangles" },
  circ2half: { makes: "circle", n: 2, piece: "half circles" }, hex2trap: { makes: "hexagon", n: 2, piece: "pieces" }, hex6tri: { makes: "hexagon", n: 6, piece: "triangles" },
  sq4sq: { makes: "square", n: 4, piece: "small squares" }, tri2tri: { makes: "triangle", n: 2, piece: "triangles" }, sq2rect: { makes: "square", n: 2, piece: "rectangles" }, rect3sq: { makes: "rectangle", n: 3, piece: "squares" },
};
/** "Which shape do these pieces make?" (put together, or apart to fit together in the mind). */
function composeQ(rnd: Rnd, level: Level, id: CompId, apart: boolean): Question {
  const { makes, n, piece } = COMP[id], names = (["circle", "triangle", "square", "rectangle", "hexagon"] as Fam[]).filter((x) => x !== makes && !(makes === "square" && x === "rectangle"));
  return make(level, apart ? "These pieces fit together. Which shape do they make?" : "Which shape do these pieces make together?", makes, shuffled(rnd, names).slice(0, 3).map((x) => [x, `Look at the outside edge of all the pieces together: it is not ${an(x)}. ${cap(DESC[makes].replace(/^it /, "it "))}: it is ${an(makes)}.`]),
    `${makes}. ${n === 2 ? "The two" : `The ${W(n)}`} ${piece} together make ${an(makes)}: ${DESC[makes]}.`, { pic: { kind: "compose", id, apart } });
}
/** "How many triangles make this hexagon?" */
function piecesQ(rnd: Rnd, level: Level, id: CompId): Question {
  const { makes, n, piece } = COMP[id], opts = four(rnd, n, 1, 8);
  return make(level, `How many ${piece} make this ${makes}?`, String(n), opts.filter((o) => o !== n).map((o) => [String(o), `Point to each piece once and count: ${counting(n)}.`]), `${n}. Point to each piece once and count: ${counting(n)}.`, { pic: { kind: "compose", id, apart: false } });
}
/** Shapes built with sticks: one stick for each side. */
function sticksName(rnd: Rnd, level: Level, k: FlatKind): Question {
  const fam = FLAT[k].fam!, names = (["circle", "triangle", "square", "rectangle", "hexagon"] as Fam[]).filter((x) => x !== fam && !(fam === "square" && x === "rectangle"));
  return make(level, "Which shape is built with these sticks?", fam, shuffled(rnd, names).slice(0, 3).map((x) => [x, `Count the sticks: each stick is one side. ${FLAT[k].sides} sides${fam === "square" ? " of the same length" : ""}: it is not ${an(x)}.`]),
    `${fam}. Each stick is one side: ${DESC[fam]}.`, { pic: { kind: "sticks", s: k } });
}
function sticksCount(rnd: Rnd, level: Level, fam: "triangle" | "square" | "hexagon" | "rectangle"): Question {
  const n = FLAT[MEMBERS[fam][0]].sides, opts = four(rnd, n, 1, 8);
  return make(level, `Each stick is one side. How many sticks do you need to build ${an(fam)}?`, String(n), opts.filter((o) => o !== n).map((o) => [String(o), `${cap(an(fam))} has ${n} sides, so it needs ${n} sticks, not ${o}.`]), `${n}. ${cap(DESC[fam].replace(/^it /, `${an(fam)} `))}: one stick for each side.`);
}
function sticksSix(rnd: Rnd, level: Level): Question {
  return make(level, "Each stick is one side. Which shape can you build with 6 sticks?", "hexagon", shuffled(rnd, ["triangle", "square", "circle"]).map((x) => [x, x === "circle" ? "A circle has no straight sides: sticks cannot make it." : `${cap(an(x))} has ${x === "triangle" ? 3 : 4} sides, so it needs ${x === "triangle" ? 3 : 4} sticks, not 6.`]),
    "hexagon. A hexagon has 6 sides: one stick for each.");
}
function claysQ(rnd: Rnd, level: Level, k: FlatKind): Question {
  const n = FLAT[k].corners, opts = four(rnd, n, 1, 8);
  return make(level, "A ball of clay holds the sticks at each corner. How many balls of clay are there?", String(n), opts.filter((o) => o !== n).map((o) => [String(o), `Point to each ball once and count: one at each corner, ${counting(n)}.`]), `${n}. One ball at each corner: ${counting(n)}.`, { pic: { kind: "sticks", s: k } });
}
/** Small cubes built into a big cube (2 × 2 × 2) or a long box (a row of 3 or 4). */
const BIG_CUBE: [number, number, number][] = [0, 1].flatMap((z) => [0, 1].flatMap((y) => [0, 1].map((x) => [x, y, z] as [number, number, number])));
const ROW = (n: number): [number, number, number][] => Array.from({ length: n }, (_, x) => [x, 0, 0]);
function buildName(rnd: Rnd, level: Level, big: boolean, n = 3): Question {
  const right = big ? "cube" : "box", names = ["sphere", "cone", "cylinder", big ? "box" : "cube"];
  const label = (x: string) => (x === "box" ? "a long box" : an(x));
  return make(level, "Which solid shape do these small cubes build?", label(right), shuffled(rnd, names).slice(0, 3).map((x) => [label(x), x === "cube" ? "A cube is as long as it is tall and wide: this shape is long." : x === "box" ? "This shape is as long as it is tall and wide, with square faces: it is a cube, not a long box." : `${cap(an(x))} is round in places: cubes build only flat faces.`]),
    `${label(right)}. ${big ? "Two cubes long, two wide and two tall: all its faces are squares, so it is a cube." : `${cap(W(n))} cubes in a row make a long box: some faces are long rectangles.`}`, { pic: { kind: "build", cells: big ? BIG_CUBE : ROW(n) } });
}
function buildCount(rnd: Rnd, level: Level, n: number): Question {
  const opts = four(rnd, n, 1, 8);
  return make(level, "How many small cubes build this shape?", String(n), opts.filter((o) => o !== n).map((o) => [String(o), `Point to each small cube once and count: ${counting(n)}.`]), `${n}. Point to each small cube once and count: ${counting(n)}.`, { pic: { kind: "build", cells: ROW(n) } });
}
function unrollQ(rnd: Rnd, level: Level): Question {
  return make(level, "You take apart a cylinder and lay its curved side flat. Which flat shape is it?", "rectangle", shuffled(rnd, ["circle", "triangle", "hexagon"]).map((x) => [x, `Not ${an(x)}: the curved side of a can's label, laid flat, has 4 straight sides and 4 square corners.`]),
    "rectangle. Lay the label of a can flat: 4 straight sides and 4 square corners, a rectangle. The two ends are circles.");
}

const T13 = {
  vertices: (rnd: Rnd): Question[] => [vertQ(rnd, "easy", pick(rnd, ["triangle", "square"] as FlatKind[]), int(rnd, 0, 5), 0), countPick(rnd, "easy", "vertices", 3), vertQ(rnd, "medium", pick(rnd, ["pentagon", "hexagon", "trapezoid"] as FlatKind[]), int(rnd, 0, 5), 0),
    countPick(rnd, "medium", "vertices", 0), vertQ(rnd, "hard", pick(rnd, ["octagon", "hexagon", "triangle3"] as FlatKind[]), int(rnd, 0, 5), pick(rnd, [20, 180, 200])), countPick(rnd, "hard", "vertices", pick(rnd, [5, 6]))],
  sides: (rnd: Rnd): Question[] => [sidesQ(rnd, "easy", pick(rnd, ["triangle", "square"] as FlatKind[]), int(rnd, 0, 5), 0), countPick(rnd, "easy", "sides", 4), sidesQ(rnd, "medium", pick(rnd, ["pentagon", "hexagon", "parallelogram"] as FlatKind[]), int(rnd, 0, 5), 0),
    countPick(rnd, "medium", "sides", 0), sidesQ(rnd, "hard", pick(rnd, ["octagon", "hexagon", "triangle2"] as FlatKind[]), int(rnd, 0, 5), pick(rnd, [20, 180, 200])), countPick(rnd, "hard", "sides", pick(rnd, [5, 6]))],
  compareSC: (rnd: Rnd): Question[] => [compareQ(rnd, "easy", "same", "sides"), compareQ(rnd, "easy", "same", "corners"), compareQ(rnd, "medium", "more", "sides"), compareQ(rnd, "medium", "fewer", "corners"), compareQ(rnd, "hard", "more", "corners"), compareQ(rnd, "hard", "fewer", "sides")],
  attributes: (rnd: Rnd): Question[] => { const p = shuffled(rnd, ALIKE); return [trueAboutQ(rnd, "easy", pick(rnd, ["triangle", "square", "circle"] as FlatKind[])), alikeQ(rnd, "easy", p[0]), trueAboutQ(rnd, "medium", pick(rnd, ["rectangle", "hexagon", "oval", "pentagon"] as FlatKind[])),
    alikeQ(rnd, "medium", p[1]), alikeQ(rnd, "hard", p[2]), trueAboutQ(rnd, "hard", pick(rnd, ["semicircle", "rhombus", "trapezoid", "triangle2"] as FlatKind[]))]; },
  describe: (rnd: Rnd): Question[] => [rollQ(rnd, "easy"), stackQ(rnd, "easy"), pointQ(rnd, "medium"), noFlatFaces(rnd, "medium"), rollStackQ(rnd, "hard"), squareFacesQ(rnd, "hard")],
  faces: (rnd: Rnd): Question[] => { const e = shuffled(rnd, ["circle", "square"] as Fam[]), h = shuffled(rnd, ["triangle", "rectangle"] as Fam[]); // hard: the faces of a pyramid and a long box
    return [faceLike(rnd, "easy", e[0]), faceShape(rnd, "easy", "cube"), faceLike(rnd, "medium", e[1]), faceShape(rnd, "medium", "cylinder"), faceLike(rnd, "hard", h[0]), faceLike(rnd, "hard", h[1])]; },
  traced: (rnd: Rnd): Question[] => { const k: SolidKind[] = [...shuffled(rnd, ["cube", "cylinder"] as SolidKind[]), ...shuffled(rnd, ["cone", "box"] as SolidKind[]), "pyramid", pick(rnd, ["box", "cone"] as SolidKind[])]; return six((i, level) => traceQ(rnd, level, k[i])); },
  vef: (rnd: Rnd): Question[] => [vefQ(rnd, "easy", "cube", "faces"), vefQ(rnd, "easy", "pyramid", "faces"), vefQ(rnd, "medium", "cube", "vertices"), vefQ(rnd, "medium", "pyramid", "vertices"), vefQ(rnd, "hard", pick(rnd, ["cube", "box"] as const), "edges"), vefQ(rnd, "hard", "pyramid", "edges")],
  compose: (rnd: Rnd): Question[] => { const easy = shuffled(rnd, ["sq2tri", "rect2sq", "circ2half", "sq2rect"] as CompId[]), hard = shuffled(rnd, ["hex2trap", "tri2tri", "rect2tri", "sq2tri"] as CompId[]);
    return [composeQ(rnd, "easy", easy[0], false), composeQ(rnd, "easy", easy[1], false), piecesQ(rnd, "medium", pick(rnd, ["hex6tri", "rect3sq"] as CompId[])), composeQ(rnd, "medium", easy[2], true), composeQ(rnd, "hard", hard[0], true), piecesQ(rnd, "hard", pick(rnd, ["sq4sq", "hex6tri"] as CompId[]))]; },
  sticks: (rnd: Rnd): Question[] => [sticksName(rnd, "easy", pick(rnd, ["triangle", "square"] as FlatKind[])), sticksCount(rnd, "easy", "triangle"), sticksName(rnd, "medium", pick(rnd, ["rectangle", "hexagon", "triangle3"] as FlatKind[])),
    claysQ(rnd, "medium", pick(rnd, ["square", "pentagon", "hexagon"] as FlatKind[])), sticksCount(rnd, "hard", pick(rnd, ["hexagon", "rectangle"] as const)), sticksSix(rnd, "hard")],
  build: (rnd: Rnd): Question[] => [buildName(rnd, "easy", true), buildCount(rnd, "easy", int(rnd, 2, 4)), buildName(rnd, "medium", false, int(rnd, 3, 4)), facesCount(rnd, "medium", "cube"), faceShape(rnd, "hard", "cylinder"), unrollQ(rnd, "hard")],
};
const VERT: IntroPart = { heading: "Sides and vertices", text: "A side is a straight line of a shape. A vertex is a corner, where two sides meet; more than one are vertices. Point to each side, or each corner, once and count." };
const exStar13 = ex("A star has 10 sides and **10 vertices**: 5 points out and 5 corners in.");
const I13 = {
  vertices: [VERT, { heading: "Round shapes", text: "A circle or an oval is round: no straight sides and no vertices." }, exStar13],
  sides: [VERT, { heading: "Round shapes", text: "A circle or an oval is round: it has no straight sides." }, exStar13],
  compare: [VERT, { heading: "Comparing", text: "Count the sides or the corners of both shapes, then compare the numbers: the same, more or fewer." }, exStar13],
  attributes: [VERT, { heading: "Alike and different", text: "To compare shapes, look at the number of sides and corners, curved parts, square corners, and sides of the same length. Two shapes are alike in a way when it is true for both." }, ex("A star and a stop sign both have **only straight sides**.")],
  describe: [SOLID3D, { heading: "What solid shapes do", text: "A shape with a curved side can roll. A shape with a flat top can have another shape stacked on it. A cone has a point at the top." }, ex("A marble rolls; a book can be stacked: **a book does not roll**.")],
  faces: [SOLID3D, { heading: "Faces", text: "A face is a flat side of a solid shape. The faces of a cube are squares; a cylinder has two circle faces; a cone has one circle face; a long box has rectangle faces; a pyramid has triangle faces and a square at the bottom." }, ex("The faces of a dice-shaped eraser are **squares**.")],
  traced: [{ heading: "Tracing", text: "Stand a solid shape on paper and draw around its bottom: you draw the flat face it stands on. A can draws a circle; a cube draws a square." }, ex("A juice box stands on a rectangle: tracing it draws **a rectangle**.")],
  vef: [{ heading: "Faces, edges, vertices", text: "A face is a flat side. An edge is a line where two faces meet. A vertex is a corner, where edges meet. Some are at the back, out of sight: think of the whole shape." }, { heading: "Cube and pyramid", text: "A cube has a top, a bottom, a front, a back and two sides. A pyramid has a square at the bottom and triangles meeting at the top." }, ex("A tent shaped like a triangle on each end has **2 triangle faces**.")],
  compose: [{ heading: "Putting shapes together", text: "Small shapes can be put together to make a bigger shape. Look at the outside edge of all the pieces together to name the big shape." }, FLAT2D, ex("Two half moons of a cookie put together make **a whole round cookie**.")],
  sticks: [{ heading: "Building with sticks", text: "Each stick is one side of the shape, and a ball of clay holds the sticks together at each corner. Count the sticks to know the sides." }, FLAT2D, ex("A star built with sticks needs **10 sticks**.")],
  build: [{ heading: "Building with cubes", text: "Small cubes can be built into a bigger solid shape: as long as tall and wide, it is a cube; longer, it is a long box." }, { heading: "Taking apart", text: "A cube has 6 square faces. A cylinder has two circle ends, and its curved side laid flat is a rectangle." }, ex("Cut open a cereal box and lay it flat: you see **6 rectangles**.")],
};

/** The chapters of Topic 13, in course order. */
export const CHAPTERS: GkChapter[] = [
  { id: "gk-13.1.1", intro: I13.vertices, quiz: T13.vertices },
  { id: "gk-13.1.2", intro: I13.sides, quiz: T13.sides },
  { id: "gk-13.1.3", intro: I13.compare, quiz: T13.compareSC },
  { id: "gk-13.1.4", intro: I13.attributes, quiz: T13.attributes },
  { id: "gk-13.2.1", intro: I13.describe, quiz: T13.describe },
  { id: "gk-13.3.1", intro: I13.faces, quiz: T13.faces },
  { id: "gk-13.3.2", intro: I13.traced, quiz: T13.traced },
  { id: "gk-13.4.1", intro: I13.vef, quiz: T13.vef },
  { id: "gk-13.5.1", intro: I13.compose, quiz: T13.compose },
  { id: "gk-13.6.1", intro: I13.sticks, quiz: T13.sticks },
  { id: "gk-13.7.1", intro: I13.build, quiz: T13.build },
];
