// Math mode M9, Kindergarten Topic 12 (split from src/math/gk.ts, audit T2: one file per Topic).
// ==== Topic 12: Identify and Describe Shapes (owner, 1 Dec 2026: generators, like every Kindergarten Topic) ====
import type { ObjectKind as AnyObject, CountPic, FlatKind, SceneItem, SolidKind } from "../../render/art-count";
import type { IntroPart, Level, Question } from "../course";
import { cap, ex, four, type GkChapter, int, make, type Noun, pick, type Rnd, shuffled, slug, there } from "./shared";
import { an, pickOne } from "./t05";
import { six } from "./t06";

/** Kindergarten's things (the Grade 1 things of Topic 14, a book, a cereal box, a drum and a traffic cone, are not used here). */
type ObjectKind = Exclude<AnyObject, "book" | "cereal" | "drum" | "trafficcone">;

export type Fam = "circle" | "triangle" | "square" | "rectangle" | "hexagon";
type Solid4 = "sphere" | "cube" | "cone" | "cylinder";
/** What each flat shape is: its family (the names Kindergarten uses, or none), straight sides, corners, curved parts,
 * all sides equal, square corners. */
export const FLAT: Record<FlatKind, { fam: Fam | null; sides: number; corners: number; curved: boolean; equal: boolean; sq: number }> = {
  circle: { fam: "circle", sides: 0, corners: 0, curved: true, equal: false, sq: 0 }, oval: { fam: null, sides: 0, corners: 0, curved: true, equal: false, sq: 0 },
  semicircle: { fam: null, sides: 1, corners: 2, curved: true, equal: false, sq: 0 }, triangle: { fam: "triangle", sides: 3, corners: 3, curved: false, equal: true, sq: 0 },
  triangle2: { fam: "triangle", sides: 3, corners: 3, curved: false, equal: false, sq: 1 }, triangle3: { fam: "triangle", sides: 3, corners: 3, curved: false, equal: false, sq: 0 },
  square: { fam: "square", sides: 4, corners: 4, curved: false, equal: true, sq: 4 }, rectangle: { fam: "rectangle", sides: 4, corners: 4, curved: false, equal: false, sq: 4 },
  rectangle2: { fam: "rectangle", sides: 4, corners: 4, curved: false, equal: false, sq: 4 }, rhombus: { fam: null, sides: 4, corners: 4, curved: false, equal: true, sq: 0 },
  trapezoid: { fam: null, sides: 4, corners: 4, curved: false, equal: false, sq: 0 }, parallelogram: { fam: null, sides: 4, corners: 4, curved: false, equal: false, sq: 0 },
  pentagon: { fam: null, sides: 5, corners: 5, curved: false, equal: true, sq: 0 }, hexagon: { fam: "hexagon", sides: 6, corners: 6, curved: false, equal: true, sq: 0 },
  octagon: { fam: null, sides: 8, corners: 8, curved: false, equal: true, sq: 0 }, curvedTriangle: { fam: null, sides: 2, corners: 3, curved: true, equal: false, sq: 0 },
  openTriangle: { fam: null, sides: 3, corners: 2, curved: false, equal: false, sq: 0 },
};
export const MEMBERS: Record<Fam, FlatKind[]> = { circle: ["circle"], triangle: ["triangle", "triangle2", "triangle3"], square: ["square"], rectangle: ["rectangle", "rectangle2"], hexagon: ["hexagon"] };
/** The look-alikes of each family (never a member, never a square for a rectangle: a square is a rectangle too). */
const LOOKS: Record<Fam, FlatKind[]> = { circle: ["oval", "semicircle", "curvedTriangle", "octagon"], triangle: ["openTriangle", "curvedTriangle", "trapezoid", "semicircle"],
  square: ["rectangle", "rhombus", "trapezoid", "parallelogram"], rectangle: ["parallelogram", "trapezoid", "rhombus", "oval"], hexagon: ["pentagon", "octagon", "circle", "trapezoid"] };
const OTHERS: Record<Fam, FlatKind[]> = { circle: ["square", "triangle", "hexagon", "rectangle"], triangle: ["circle", "square", "rectangle", "hexagon"], square: ["circle", "triangle", "hexagon", "pentagon"],
  rectangle: ["circle", "triangle", "hexagon", "pentagon"], hexagon: ["square", "triangle", "rectangle", "oval"] };
export const COLOUR = ["blue", "green", "orange", "yellow", "pink", "purple"];
export const DESC: Record<Fam, string> = { circle: "it is round all the way, with no straight sides and no corners", triangle: "it is closed, with 3 straight sides and 3 corners",
  square: "it has 4 equal sides and 4 square corners", rectangle: "it has 4 straight sides and 4 square corners", hexagon: "it has 6 straight sides and 6 corners" };
/** Why a flat shape is not one of a family. */
function notWhy(k: FlatKind, fam: Fam): string {
  const f = FLAT[k];
  if (k === "openTriangle") return "Its sides do not all meet: it is not closed.";
  if (k === "oval") return fam === "circle" ? "This is an oval: it is round, but stretched long." : "This shape is round, with no straight sides.";
  if (k === "semicircle") return "This is half a circle: one curved side and one straight side.";
  if (k === "curvedTriangle") return "One of its sides is curved, not straight.";
  if (fam === "square" && f.sides === 4 && f.sq === 4) return "Its sides are not all the same length.";
  if (fam === "square" && k === "rhombus") return "Its sides are equal, but its corners are not square corners.";
  if ((fam === "square" || fam === "rectangle") && f.sides === 4) return "Its corners are not square corners.";
  if (f.curved) return "This shape is round, with no straight sides.";
  return `This shape has ${f.sides} straight sides and ${f.corners} corners.`;
}
const FLAT_NAME: Partial<Record<FlatKind, string>> = { oval: "an oval", semicircle: "a half circle", rhombus: "a diamond", trapezoid: "a trapezoid", parallelogram: "a slanted shape", pentagon: "a pentagon", octagon: "an octagon", curvedTriangle: "a shape with a curved side", openTriangle: "an open shape" };
export const flatName = (k: FlatKind) => FLAT_NAME[k] ?? an(FLAT[k].fam!);
export const flatPic = (s: FlatKind, c: number, rot = 0): CountPic => ({ kind: "flat", s, c, rot });
/** Four flat shapes as the answers, each its own colour (so the labels differ); `pred` true for exactly one. */
export function flatPick(rnd: Rnd, level: Level, question: string, right: FlatKind, wrongs: FlatKind[], why: (k: FlatKind) => string, rightWhy: string, rots: (k: FlatKind) => number = () => 0): Question {
  const cs = shuffled(rnd, [0, 1, 2, 3, 4, 5]), list = [right, ...wrongs];
  return pickOne(rnd, level, question, list.map((k, i) => ({ label: `${an(COLOUR[cs[i]])} ${flatName(k).replace(/^an? /, "")}`, pic: flatPic(k, cs[i], rots(k)), ok: i === 0, why: i === 0 ? rightWhy : why(k) })));
}
/** A turn for a shape: none at easy; at harder levels triangles, squares and hexagons may be turned. */
const turn = (rnd: Rnd, level: Level) => (k: FlatKind) => (level === "easy" || k === "rectangle" || k === "rectangle2" || k === "circle" || k === "oval" ? 0 : k === "square" ? pick(rnd, [0, 0, 45]) : pick(rnd, [0, 15, 30, 180, 200]));
/** "Which shape is a circle?" */
function isA(rnd: Rnd, level: Level, fam: Fam, looks: boolean): Question {
  const right = pick(rnd, MEMBERS[fam]), pool = looks ? LOOKS[fam] : OTHERS[fam];
  return flatPick(rnd, level, `Which shape is ${an(fam)}?`, right, shuffled(rnd, pool).slice(0, 3), (k) => `${notWhy(k, fam)} ${cap(DESC[fam].replace(/^it /, `${an(fam)} `))}.`, `It is ${an(fam)}: ${DESC[fam]}.`, turn(rnd, level));
}
/** "Which shape is not a triangle?" (three of the family in different forms, sizes and turns). */
function notA(rnd: Rnd, level: Level, fam: Fam): Question {
  const odd = pick(rnd, LOOKS[fam]), mem = Array.from({ length: 3 }, (_, i) => MEMBERS[fam][i % MEMBERS[fam].length]);
  const cs = shuffled(rnd, [0, 1, 2, 3, 4, 5]), rots = [0, ...shuffled(rnd, fam === "circle" || fam === "rectangle" ? [0, 0, 90] : fam === "square" ? [0, 45, 0] : [0, 30, 180])];
  const list = [odd, ...mem];
  return pickOne(rnd, level, `Which shape is not ${an(fam)}?`, list.map((k, i) => ({ label: `${an(COLOUR[cs[i]])} ${flatName(k).replace(/^an? /, "")}`, pic: flatPic(k, cs[i], fam === "rectangle" ? 0 : rots[i]), ok: i === 0,
    why: i === 0 ? `${notWhy(k, fam)} The others are ${fam}s, even turned or in another colour.` : `This is ${an(fam)}: ${DESC[fam]}. A turn or a colour does not change a shape.` })));
}
/** Flat and solid shapes mixed (for counting). */
type GItem = { s: FlatKind | SolidKind; c: number; rot: number };
const groupPic = (rnd: Rnd, list: (FlatKind | SolidKind)[]): CountPic => ({ kind: "shapes", items: shuffled(rnd, list).map((s, i) => ({ s, c: (i * 5 + 2) % 6, rot: s === "square" || s === "rectangle" || s === "rectangle2" || s === "circle" || s === "oval" || ["sphere", "cube", "cone", "cylinder", "box", "pyramid"].includes(s) ? 0 : pick(rnd, [0, 0, 20, 180]) } as GItem)) });
/** "How many circles are there?" (members among look-alikes). */
function countFam(rnd: Rnd, level: Level, fam: Fam, n: number, others: number): Question {
  const list: FlatKind[] = [...Array.from({ length: n }, (_, i) => MEMBERS[fam][i % MEMBERS[fam].length]), ...Array.from({ length: others }, (_, i) => LOOKS[fam][i % LOOKS[fam].length])];
  const noun: Noun = [fam, `${fam}s`], opts = four(rnd, n, 0, 8);
  return make(level, `How many ${fam}s are there?`, String(n), opts.filter((o) => o !== n).map((o) => [String(o), o > n ? `You counted shapes that are not ${fam}s. ${cap(DESC[fam].replace(/^it /, `${an(fam)} `))}.` : `Some ${fam}s were left out: they can be turned, big or small, of any colour.`]),
    `${n}. ${cap(DESC[fam].replace(/^it /, `${an(fam)} `))}. ${there(n, noun)}`, { pic: groupPic(rnd, list) });
}
/** "How many sides does a triangle have?" / corners. */
function factQ(rnd: Rnd, level: Level, fam: Fam, what: "sides" | "corners"): Question {
  const k = MEMBERS[fam][0], n = what === "sides" ? FLAT[k].sides : FLAT[k].corners, opts = four(rnd, n, 0, 8);
  return make(level, `How many ${what} does ${an(fam)} have?`, String(n), opts.filter((o) => o !== n).map((o) => [String(o), `Not ${o}: ${DESC[fam].replace(/^it /, `${an(fam)} `)}.`]),
    `${n}. ${cap(DESC[fam].replace(/^it /, `${an(fam)} `))}.`);
}
/** "How many sides does this shape have?" / "How many square corners does this shape have?" (the shape in the picture). */
export function thisShape(rnd: Rnd, level: Level, k: FlatKind, what: "sides" | "corners" | "square corners", c: number): Question {
  const f = FLAT[k], n = what === "sides" ? f.sides : what === "corners" ? f.corners : f.sq, opts = four(rnd, n, 0, 8);
  const how = what === "square corners" ? "Look at each corner: a square corner is like the corner of a page." : `Point to each ${what === "sides" ? "side" : "corner"} once and count.`;
  return make(level, `How many ${what} does this shape have?`, String(n), opts.filter((o) => o !== n).map((o) => [String(o), `${how} This shape has ${n}, not ${o}.`]), `${n}. ${how}`, { pic: flatPic(k, c, 0), shuffle: false });
}
/** "Which shape has …?": a property true for exactly one of the four shapes. */
function hasPick(rnd: Rnd, level: Level, question: string, right: FlatKind, wrongs: FlatKind[], rightWhy: string, wrongWhy: (k: FlatKind) => string): Question {
  return flatPick(rnd, level, question, right, shuffled(rnd, wrongs).slice(0, 3), wrongWhy, rightWhy);
}
/** "How many shapes have curved parts?" */
function countCurved(rnd: Rnd, level: Level, n: number, others: number): Question {
  const curved = shuffled(rnd, ["circle", "oval", "semicircle", "curvedTriangle", "circle", "oval"] as FlatKind[]).slice(0, n), straight = shuffled(rnd, ["square", "triangle", "hexagon", "rectangle", "pentagon", "triangle3"] as FlatKind[]).slice(0, others);
  const opts = four(rnd, n, 0, 8);
  return make(level, "How many shapes have curved parts?", String(n), opts.filter((o) => o !== n).map((o) => [String(o), o > n ? "You counted shapes with only straight sides. A curved part bends, like the edge of a circle." : "Some were left out: half circles and shapes with one curved side have curved parts too."]),
    `${n}. Look for edges that bend: circles, ovals, half circles and a shape with one curved side all have curved parts.`, { pic: groupPic(rnd, [...curved, ...straight]) });
}
/** "What is the name of this shape?" */
function nameFlat(rnd: Rnd, level: Level, k: FlatKind, rot: number): Question {
  const fam = FLAT[k].fam!, names = (["circle", "triangle", "square", "rectangle", "hexagon"] as Fam[]).filter((n) => n !== fam && !(fam === "square" && n === "rectangle"));
  return make(level, "What is the name of this shape?", fam, shuffled(rnd, names).slice(0, 3).map((n) => [n, `This shape is not ${an(n)}: ${DESC[fam]}, so it is ${an(fam)}.`]), `${fam}. ${cap(DESC[fam])}.`, { pic: flatPic(k, int(rnd, 0, 5), rot) });
}
/** "Which group has only circles?" (three shapes per group). */
function onlyCircles(rnd: Rnd, level: Level, sneaky: boolean): Question {
  const odd = shuffled(rnd, sneaky ? ["oval", "semicircle", "octagon"] as FlatKind[] : ["square", "triangle", "hexagon"] as FlatKind[]);
  const groups: FlatKind[][] = [["circle", "circle", "circle"], ...odd.map((o) => shuffled(rnd, ["circle", "circle", o] as FlatKind[]))];
  const odd1 = (g: FlatKind[]) => g.find((s) => s !== "circle"), lab = (g: FlatKind[]) => (odd1(g) ? `two circles and ${flatName(odd1(g)!)}` : "three circles");
  return pickOne(rnd, level, "Which group has only circles?", groups.map((g, i) => ({ label: lab(g), pic: { kind: "shapes", items: g.map((s, j) => ({ s, c: (i * 2 + j) % 6, rot: 0 })) }, ok: i === 0,
    why: i === 0 ? "All three shapes are circles: round all the way, big or small." : `Not this group: it has ${flatName(odd1(g)!)}. ${notWhy(odd1(g)!, "circle")}` })));
}
/** "Which shape belongs with the circles?" */
function belongsCircle(rnd: Rnd, level: Level, looks: boolean): Question {
  const q = isA(rnd, level, "circle", looks);
  return { ...q, question: "Which shape belongs with the circles?", say: slug("Which shape belongs with the circles?"), pic: { kind: "shapes", items: [0, 1, 2].map((i) => ({ s: "circle" as FlatKind, c: (i * 2 + 1) % 6, rot: 0 })) } };
}
/** "Sort the shapes. How many are not circles?" */
function notCircles(rnd: Rnd, level: Level, n: number, circles: number): Question {
  const others = shuffled(rnd, ["oval", "square", "triangle", "semicircle", "hexagon", "oval"] as FlatKind[]).slice(0, n), opts = four(rnd, n, 0, 8);
  return make(level, "Sort the shapes. How many are not circles?", String(n), opts.filter((o) => o !== n).map((o) => [String(o), o === circles ? `${circles} is how many circles there are. Count the other shapes.` : o > n ? "You counted some circles too. Count only the shapes that are not round all the way." : "Some were left out: an oval or a half circle is not a circle either."]),
    `${n}. ${there(circles, ["circle", "circles"])} The other shapes are not circles: ${n} of them.`, { pic: groupPic(rnd, [...Array(circles).fill("circle"), ...others]) });
}

// ---- solid shapes ----
const SOLIDS4: Solid4[] = ["sphere", "cube", "cone", "cylinder"];
const SDESC: Record<SolidKind, string> = { sphere: "it is round all over, like a ball, with no flat faces", cube: "it has 6 flat faces, and every face is a square", cone: "it has one flat face, a circle, and a point at the top",
  cylinder: "it has two flat faces, both circles, and a curved side between them", box: "it has flat faces, but some are long rectangles, not squares", pyramid: "it has flat faces that are triangles, meeting at a point" };
export const solidPic = (s: SolidKind, c: number): CountPic => ({ kind: "solid", s, c });
/** Why a picture (solid or flat) is not the solid asked for. */
const notSolid = (k: SolidKind | FlatKind, want: Solid4) => (["sphere", "cube", "cone", "cylinder", "box", "pyramid"].includes(k) ? `This is ${k === "box" ? "a box" : k === "pyramid" ? "a pyramid" : an(k)}: ${SDESC[k as SolidKind]}.`
  : `This is a flat ${flatName(k as FlatKind).replace(/^an? /, "")}, not a solid shape.`) + ` ${cap(SDESC[want].replace(/^it /, `${an(want)} `))}.`;
/** "Which shape is a cone?" (other solids, or a flat look-alike: a circle for a sphere, a square for a cube …). */
function isSolidQ(rnd: Rnd, level: Level, want: Solid4, pool: (SolidKind | FlatKind)[]): Question {
  const cs = shuffled(rnd, [0, 1, 2, 3, 4, 5]), list = [want, ...shuffled(rnd, pool.filter((p) => p !== want)).slice(0, 3)];
  const pic = (k: SolidKind | FlatKind, c: number): CountPic => (["sphere", "cube", "cone", "cylinder", "box", "pyramid"].includes(k) ? solidPic(k as SolidKind, c) : flatPic(k as FlatKind, c));
  return pickOne(rnd, level, `Which shape is ${an(want)}?`, list.map((k, i) => ({ label: `${an(COLOUR[cs[i]])} ${k}`, pic: pic(k, cs[i]), ok: i === 0, why: i === 0 ? `It is ${an(want)}: ${SDESC[want]}.` : notSolid(k, want) })));
}
const LOOK3: Record<Solid4, FlatKind> = { sphere: "circle", cube: "square", cone: "triangle", cylinder: "rectangle" };
/** "What is the name of this solid shape?" */
function nameSolid(rnd: Rnd, level: Level, s: Solid4): Question {
  return make(level, "What is the name of this solid shape?", s, SOLIDS4.filter((x) => x !== s).map((x) => [x, `This shape is not ${an(x)}: ${SDESC[s]}, so it is ${an(s)}.`]), `${s}. ${cap(SDESC[s])}.`, { pic: solidPic(s, int(rnd, 0, 5)) });
}
/** "Which shape is solid?" / "Which shape is flat?" */
function flatOrSolid(rnd: Rnd, level: Level, want: "solid" | "flat", hard: boolean): Question {
  const cs = shuffled(rnd, [0, 1, 2, 3, 4, 5]);
  const solids: SolidKind[] = hard ? ["sphere", "cylinder", "cone"] : shuffled(rnd, ["sphere", "cube", "cone", "cylinder"] as SolidKind[]), flats: FlatKind[] = hard ? ["circle", "square", "triangle"] : shuffled(rnd, ["circle", "square", "triangle", "rectangle", "hexagon"] as FlatKind[]);
  const right = want === "solid" ? pick(rnd, solids) : pick(rnd, flats), wrongs = want === "solid" ? flats.slice(0, 3) : solids.slice(0, 3);
  const list = [right, ...wrongs];
  return pickOne(rnd, level, `Which shape is ${want}?`, list.map((k, i) => {
    const isS = ["sphere", "cube", "cone", "cylinder"].includes(k);
    return { label: `${an(COLOUR[cs[i]])} ${k}`, pic: isS ? solidPic(k as SolidKind, cs[i]) : flatPic(k as FlatKind, cs[i]), ok: i === 0,
      why: isS ? `This is ${an(k)}: a solid shape. You could hold it, and it is not flat like paper.` : `This is ${flatName(k as FlatKind)}: a flat shape, like a shape cut out of paper.` };
  }));
}
/** "How many solid shapes are there?" / "How many flat shapes are there?" */
function countSolid(rnd: Rnd, level: Level, want: "solid" | "flat", n: number, others: number): Question {
  const solids = Array.from({ length: want === "solid" ? n : others }, (_, i) => SOLIDS4[i % 4]), flats = Array.from({ length: want === "flat" ? n : others }, (_, i) => (["circle", "square", "triangle", "rectangle", "hexagon"] as FlatKind[])[i % 5]);
  const opts = four(rnd, n, 0, 8), noun: Noun = [`${want} shape`, `${want} shapes`];
  return make(level, `How many ${want} shapes are there?`, String(n), opts.filter((o) => o !== n).map((o) => [String(o), o > n ? `You counted some ${want === "solid" ? "flat" : "solid"} shapes too. ${want === "solid" ? "Solid shapes stand up and have a shadow, like a ball or a box." : "Flat shapes are like paper cut-outs."}` : `Some ${want} shapes were left out. Look at each shape once.`]),
    `${n}. ${want === "solid" ? "Solid shapes stand up, like a ball or a box" : "Flat shapes are like paper cut-outs"}. ${there(n, noun)}`, { pic: groupPic(rnd, [...solids, ...flats]) });
}
/** "How many spheres are there?" (among other solids). */
function countSolids(rnd: Rnd, level: Level, want: Solid4, n: number, others: number): Question {
  const list: SolidKind[] = [...Array(n).fill(want), ...Array.from({ length: others }, (_, i) => (["sphere", "cube", "cone", "cylinder", "box", "pyramid"] as SolidKind[]).filter((x) => x !== want)[i % 5])];
  const opts = four(rnd, n, 0, 8), noun: Noun = [want, `${want}s`];
  return make(level, `How many ${want}s are there?`, String(n), opts.filter((o) => o !== n).map((o) => [String(o), o > n ? `You counted shapes that are not ${want}s. ${cap(SDESC[want].replace(/^it /, `${an(want)} `))}.` : `Some ${want}s were left out: they can be any colour.`]),
    `${n}. ${cap(SDESC[want].replace(/^it /, `${an(want)} `))}. ${there(n, noun)}`, { pic: groupPic(rnd, list) });
}
/** "Which shape has no flat faces?" */
export function noFlatFaces(rnd: Rnd, level: Level): Question {
  return { ...isSolidQ(rnd, level, "sphere", ["cube", "cone", "cylinder"]), question: "Which shape has no flat faces?", say: slug("Which shape has no flat faces?") };
}
/** Faces: "How many flat faces does a cube have?" / "What flat shape is at the bottom of a cone?" */
const FACES: Record<Solid4, number> = { sphere: 0, cube: 6, cone: 1, cylinder: 2 };
export function facesCount(rnd: Rnd, level: Level, s: Solid4): Question {
  const n = FACES[s], opts = four(rnd, n, 0, 8);
  return make(level, `How many flat faces does ${an(s)} have?`, String(n), opts.filter((o) => o !== n).map((o) => [String(o), `Not ${o}: ${SDESC[s].replace(/^it /, `${an(s)} `)}.`]), `${n}. ${cap(SDESC[s].replace(/^it /, `${an(s)} `))}.`);
}
export function faceShape(rnd: Rnd, level: Level, s: "cube" | "cone" | "cylinder"): Question {
  const q = s === "cube" ? "What flat shape are the faces of a cube?" : s === "cone" ? "What flat shape is at the bottom of a cone?" : "What flat shape are the two ends of a cylinder?";
  const a = s === "cube" ? "square" : "circle", opts = (["circle", "square", "triangle", "hexagon"] as Fam[]).filter((x) => x !== a);
  return make(level, q, a, shuffled(rnd, opts).slice(0, 3).map((o) => [o, `Not ${an(o)}: ${SDESC[s].replace(/^it /, `${an(s)} `)}.`]), `${a}. ${cap(SDESC[s].replace(/^it /, `${an(s)} `))}.`);
}

// ---- things from the real world ----
const OBJ: Record<ObjectKind, { name: string; shape: Fam | Solid4 }> = {
  clock: { name: "clock", shape: "circle" }, cookie: { name: "cookie", shape: "circle" }, pennant: { name: "flag", shape: "triangle" }, sandwich: { name: "sandwich", shape: "triangle" },
  window: { name: "window", shape: "square" }, frame: { name: "picture frame", shape: "square" }, door: { name: "door", shape: "rectangle" }, envelope: { name: "envelope", shape: "rectangle" },
  honeycomb: { name: "honeycomb", shape: "hexagon" }, nut: { name: "nut", shape: "hexagon" }, ball: { name: "ball", shape: "sphere" }, orange: { name: "orange", shape: "sphere" },
  die: { name: "dice", shape: "cube" }, gift: { name: "gift", shape: "cube" }, icecream: { name: "ice cream", shape: "cone" }, partyhat: { name: "party hat", shape: "cone" },
  can: { name: "can", shape: "cylinder" }, candle: { name: "candle", shape: "cylinder" },
};
const objOf = (shape: Fam | Solid4) => (Object.keys(OBJ) as ObjectKind[]).filter((o) => OBJ[o].shape === shape);
const FLAT_OBJ: ObjectKind[] = ["clock", "cookie", "pennant", "sandwich", "window", "frame", "door", "envelope", "honeycomb", "nut"];
const SOLID_OBJ: ObjectKind[] = ["ball", "orange", "die", "gift", "icecream", "partyhat", "can", "candle"];
const shapeDesc = (s: Fam | Solid4) => (s in DESC ? DESC[s as Fam] : SDESC[s as Solid4]);
/** "What shape is the clock?" (the ice cream is never asked: its name would give the answer). */
function whatShape(rnd: Rnd, level: Level, o: ObjectKind): Question {
  const s = OBJ[o].shape, flatSet = FLAT_OBJ.includes(o), names = (flatSet ? ["circle", "triangle", "square", "rectangle", "hexagon"] : SOLIDS4).filter((n) => n !== s && !(s === "square" && n === "rectangle"));
  return make(level, `What shape is the ${OBJ[o].name}?`, s, shuffled(rnd, names).slice(0, 3).map((n) => [n, `The ${OBJ[o].name} is not shaped like ${an(n)}: ${shapeDesc(s)}, so it is ${an(s)}.`]), `${s}. The ${OBJ[o].name} is shaped like ${an(s)}: ${shapeDesc(s)}.`, { pic: { kind: "object", o } });
}
/** "Which thing is shaped like a triangle?" */
function shapedLike(rnd: Rnd, level: Level, s: Fam | Solid4): Question {
  const set = (s in DESC ? FLAT_OBJ : SOLID_OBJ).filter((o) => OBJ[o].shape !== s && !(s === "rectangle" && OBJ[o].shape === "square"));
  const right = pick(rnd, objOf(s)), wrong = shuffled(rnd, set).filter((o, i, a) => a.findIndex((x) => OBJ[x].shape === OBJ[o].shape) === i).slice(0, 3);
  return pickOne(rnd, level, `Which thing is shaped like ${an(s)}?`, [right, ...wrong].map((o, i) => ({ label: `the ${OBJ[o].name}`, pic: { kind: "object", o }, ok: i === 0,
    why: i === 0 ? `The ${OBJ[o].name} is shaped like ${an(s)}: ${shapeDesc(s)}.` : `The ${OBJ[o].name} is shaped like ${an(OBJ[o].shape)}, not ${an(s)}.` })));
}
/** "Which thing has the same shape as this one?" */
function sameShape(rnd: Rnd, level: Level, o: ObjectKind): Question {
  const s = OBJ[o].shape, right = objOf(s).find((x) => x !== o)!, set = (FLAT_OBJ.includes(o) ? FLAT_OBJ : SOLID_OBJ).filter((x) => OBJ[x].shape !== s && !(s === "rectangle" && OBJ[x].shape === "square") && !(s === "square" && OBJ[x].shape === "rectangle"));
  const wrong = shuffled(rnd, set).filter((x, i, a) => a.findIndex((y) => OBJ[y].shape === OBJ[x].shape) === i).slice(0, 3);
  return pickOne(rnd, level, "Which thing has the same shape as this one?", [right, ...wrong].map((x, i) => ({ label: `the ${OBJ[x].name}`, pic: { kind: "object", o: x }, ok: i === 0,
    why: i === 0 ? `The ${OBJ[o].name} and the ${OBJ[x].name} are both shaped like ${an(s)}.` : `The ${OBJ[x].name} is shaped like ${an(OBJ[x].shape)}, and the ${OBJ[o].name} like ${an(s)}.` })), { pic: { kind: "object", o } });
}

// ---- positions: above, below, beside, next to, in front of, behind ----
const SCENE_SOLIDS: SceneItem[] = ["sphere", "cube", "cone", "cylinder", "box"];
const sceneName = (t: SceneItem) => (t in OBJ ? OBJ[t as ObjectKind].name : t);
/** "Which shape is above the cone?" on a shelf of 2 rows and 3 columns (5 things, one empty cell). */
function aboveBelow(rnd: Rnd, level: Level, dir: "above" | "below", items: SceneItem[], word: "shape" | "thing", tall = false): Question {
  for (;;) {
    // tall (the hard questions; pedagogical rule 3): three shelves, the target in the middle with a thing above it and a thing below it
    if (tall) {
      const n = Math.min(items.length, 8), list = shuffled(rnd, items).slice(0, n), cells = shuffled(rnd, [...list, ...Array(9 - n).fill(null)] as (SceneItem | null)[]), rows = [cells.slice(0, 3), cells.slice(3, 6), cells.slice(6)];
      const col = int(rnd, 0, 2), target = rows[1][col], up = rows[0][col], down = rows[2][col];
      if (!target || !up || !down) continue;
      const answer = dir === "above" ? up : down, opposite = dir === "above" ? down : up, rest = shuffled(rnd, list.filter((t) => t !== target && t !== answer && t !== opposite)).slice(0, 2), say = (t: SceneItem) => `the ${sceneName(t)}`;
      return make(level, `Which ${word} is ${dir} the ${sceneName(target)}?`, say(answer), [opposite, ...rest].map((t) => [say(t), t === opposite ? `The ${sceneName(t)} is ${dir === "above" ? "below" : "above"} the ${sceneName(target)}, not ${dir} it.` : `The ${sceneName(t)} is not right ${dir} the ${sceneName(target)}. Look at the shelf ${dir} the ${sceneName(target)}, in the same place.`]),
        `${say(answer)}. It is on the shelf right ${dir} the ${sceneName(target)}.`, { pic: { kind: "shelf", rows } });
    }
    const five = shuffled(rnd, items).slice(0, 5), cells = shuffled(rnd, [...five, null] as (SceneItem | null)[]), rows = [cells.slice(0, 3), cells.slice(3)];
    const col = int(rnd, 0, 2), [from, to] = dir === "above" ? [1, 0] : [0, 1], target = rows[from][col], answer = rows[to][col];
    if (!target || !answer) continue;
    const others = five.filter((t) => t !== target && t !== answer);
    const say = (t: SceneItem) => `the ${sceneName(t)}`;
    return make(level, `Which ${word} is ${dir} the ${sceneName(target)}?`, say(answer), others.map((t) => [say(t), `The ${sceneName(t)} is not right ${dir} the ${sceneName(target)}. Look at the shelf ${dir} the ${sceneName(target)}, in the same place.`]),
      `${say(answer)}. It is on the shelf right ${dir} the ${sceneName(target)}.`, { pic: { kind: "shelf", rows } });
  }
}
/** "Which shape is next to the cube?" / "beside": one row of 4, or two rows (where the one above is not beside). */
function besideQ(rnd: Rnd, level: Level, word: "beside" | "next to", items: SceneItem[], noun: "shape" | "thing", twoRows: boolean): Question {
  for (;;) {
    // two rows: five things and one empty place (the one above or below is not beside); one row: five things
    const list = shuffled(rnd, items), cells = twoRows ? shuffled(rnd, [...list.slice(0, 5), null]) : list.slice(0, 5), rows: (SceneItem | null)[][] = twoRows ? [cells.slice(0, 3), cells.slice(3)] : [cells];
    const r = int(rnd, 0, rows.length - 1), row = rows[r], c = pick(rnd, [0, row.length - 1]), target = row[c], answer = row[c === 0 ? 1 : c - 1];
    if (!target || !answer) continue;
    const all = rows.flat().filter((t): t is SceneItem => !!t && t !== target && t !== answer);
    if (all.length < 3) continue;
    const wrong = shuffled(rnd, all).slice(0, 3), say = (t: SceneItem) => `the ${sceneName(t)}`;
    return make(level, `Which ${noun} is ${word} the ${sceneName(target)}?`, say(answer), wrong.map((t) => [say(t), `The ${sceneName(t)} is not ${word} the ${sceneName(target)}. ${word === "beside" ? "Beside" : "Next to"} means right at its side, on the same shelf.`]),
      `${say(answer)}. It is right at the side of the ${sceneName(target)}, on the same shelf.`, { pic: { kind: "shelf", rows } });
  }
}
/** "What is behind the can?" / "What is in front of the ball?": pairs on a table. */
function frontBehind(rnd: Rnd, level: Level, dir: "behind" | "in front of", nPairs: 3 | 4): Question {
  const list = shuffled(rnd, SOLID_OBJ).slice(0, 2 * nPairs), pairs = Array.from({ length: nPairs }, (_, i) => [list[2 * i], list[2 * i + 1]] as [SceneItem, SceneItem]);
  const p = pick(rnd, pairs), [target, answer] = dir === "behind" ? [p[0], p[1]] : [p[1], p[0]], say = (t: SceneItem) => `the ${sceneName(t)}`;
  const wrong = shuffled(rnd, list.filter((t) => t !== target && t !== answer)).slice(0, 3);
  return make(level, `Which thing is ${dir} the ${sceneName(target)}?`, say(answer), wrong.map((t) => [say(t), `The ${sceneName(t)} is not ${dir} the ${sceneName(target)}. ${dir === "behind" ? "Behind means at its back, partly hidden by it." : "In front of means nearer to you, hiding part of it."}`]),
    `${say(answer)}. ${dir === "behind" ? `The ${sceneName(answer)} stands at the back of the ${sceneName(target)}, partly hidden by it.` : `The ${sceneName(answer)} stands before the ${sceneName(target)} and hides part of it.`}`, { pic: { kind: "depth", pairs } });
}

const FAMS: Fam[] = ["circle", "triangle", "square", "rectangle", "hexagon"];
const T12 = {
  flatSolid: (rnd: Rnd): Question[] => [flatOrSolid(rnd, "easy", "solid", false), flatOrSolid(rnd, "easy", "flat", false), countSolid(rnd, "medium", "solid", int(rnd, 1, 3), int(rnd, 2, 3)),
    countSolid(rnd, "medium", "flat", int(rnd, 2, 4), int(rnd, 1, 2)), countSolid(rnd, "hard", "solid", int(rnd, 3, 5), int(rnd, 3, 4)), flatOrSolid(rnd, "hard", "flat", true)],
  circles: (rnd: Rnd): Question[] => [isA(rnd, "easy", "circle", false), notA(rnd, "easy", "circle"), isA(rnd, "medium", "circle", true), countFam(rnd, "medium", "circle", int(rnd, 2, 4), int(rnd, 1, 2)),
    isA(rnd, "hard", "circle", true), countFam(rnd, "hard", "circle", int(rnd, 3, 5), int(rnd, 3, 4))],
  triangles: (rnd: Rnd): Question[] => [isA(rnd, "easy", "triangle", false), factQ(rnd, "easy", "triangle", "sides"), notA(rnd, "medium", "triangle"), countFam(rnd, "medium", "triangle", int(rnd, 2, 4), int(rnd, 1, 2)),
    isA(rnd, "hard", "triangle", true), countFam(rnd, "hard", "triangle", int(rnd, 3, 5), int(rnd, 3, 4))],
  sortCircles: (rnd: Rnd): Question[] => [belongsCircle(rnd, "easy", false), countFam(rnd, "easy", "circle", int(rnd, 2, 3), int(rnd, 1, 2)), onlyCircles(rnd, "medium", false),
    countFam(rnd, "medium", "circle", int(rnd, 3, 4), int(rnd, 2, 3)), notCircles(rnd, "hard", int(rnd, 3, 5), int(rnd, 2, 3)), onlyCircles(rnd, "hard", true)],
  curved: (rnd: Rnd): Question[] => [hasPick(rnd, "easy", "Which shape has a curved side?", pick(rnd, ["circle", "oval"] as FlatKind[]), ["square", "triangle", "hexagon", "rectangle"], "Its edge bends: it is curved, not straight.", (k) => `This shape has only straight sides, ${FLAT[k].sides} of them.`),
    factQ(rnd, "easy", "circle", "corners"), hasPick(rnd, "medium", "Which shape has only straight sides?", pick(rnd, ["square", "triangle", "hexagon", "rectangle", "pentagon"] as FlatKind[]), ["circle", "oval", "semicircle", "curvedTriangle"], "Every side is a straight line.", (k) => `${notWhy(k, "triangle").replace(/^This shape is round, with no straight sides\./, "Its edge bends: it is curved.")}`),
    countCurved(rnd, "medium", int(rnd, 2, 3), int(rnd, 2, 3)), hasPick(rnd, "hard", "Which shape has curved and straight sides?", pick(rnd, ["semicircle", "curvedTriangle"] as FlatKind[]), ["circle", "oval", "square", "triangle", "hexagon"], "Part of its edge is curved and part is straight.", (k) => (FLAT[k].curved ? "This shape is curved all the way round: it has no straight side." : "This shape has only straight sides.")),
    countCurved(rnd, "hard", int(rnd, 3, 4), int(rnd, 3, 4))],
  squares: (rnd: Rnd): Question[] => [isA(rnd, "easy", "square", false), factQ(rnd, "easy", "square", "sides"), isA(rnd, "medium", "square", true), countFam(rnd, "medium", "square", int(rnd, 2, 4), int(rnd, 1, 2)),
    isA(rnd, "hard", "square", true), notA(rnd, "hard", "square")],
  rectangles: (rnd: Rnd): Question[] => [isA(rnd, "easy", "rectangle", false), factQ(rnd, "easy", "rectangle", "corners"), isA(rnd, "medium", "rectangle", true), countFam(rnd, "medium", "rectangle", int(rnd, 2, 4), int(rnd, 1, 2)),
    notA(rnd, "hard", "rectangle"), hasPick(rnd, "hard", "Which shape has 4 square corners?", pick(rnd, ["rectangle", "rectangle2"] as FlatKind[]), ["rhombus", "trapezoid", "parallelogram"], "All 4 corners are square corners, like the corner of a page.", (k) => `${notWhy(k, "rectangle")}`)],
  equalSides: (rnd: Rnd): Question[] => [hasPick(rnd, "easy", "Which shape has 4 equal sides?", "square", ["rectangle", "rectangle2", "trapezoid", "parallelogram"], "All 4 sides are the same length.", () => "Its sides are not all the same length."),
    hasPick(rnd, "easy", "Which shape has 3 equal sides?", "triangle", ["triangle2", "triangle3", "square", "rectangle"], "It has 3 sides, all the same length.", (k) => (FLAT[k].sides === 3 ? "It has 3 sides, but they are not all the same length." : `It has ${FLAT[k].sides} sides, not 3.`)),
    hasPick(rnd, "medium", "Which shape has sides that are not all equal?", pick(rnd, ["rectangle", "trapezoid", "triangle3"] as FlatKind[]), ["square", "triangle", "hexagon", "pentagon"], "Some of its sides are longer than others.", () => "All its sides are the same length."),
    factQ(rnd, "medium", "square", "sides"), hasPick(rnd, "hard", "Which shape has 4 equal sides?", "rhombus", ["rectangle", "rectangle2", "trapezoid", "parallelogram"], "All 4 sides are the same length, even though its corners are not square.", () => "Its sides are not all the same length."),
    hasPick(rnd, "hard", "Which shape has 6 equal sides?", "hexagon", ["pentagon", "octagon", "rectangle", "square"], "It has 6 sides, all the same length.", (k) => `It has ${FLAT[k].sides} sides, not 6.`)],
  squareCorners: (rnd: Rnd): Question[] => [hasPick(rnd, "easy", "Which shape has 4 square corners?", "square", ["rhombus", "trapezoid", "parallelogram", "triangle"], "All 4 corners are square corners, like the corner of a page.", (k) => (FLAT[k].sides === 3 ? "It has only 3 corners." : "Its corners are not square corners.")),
    { ...factQ(rnd, "easy", "square", "corners"), question: "How many square corners does a square have?", say: slug("How many square corners does a square have?") },
    thisShape(rnd, "medium", pick(rnd, ["rectangle", "triangle2", "trapezoid"] as FlatKind[]), "square corners", int(rnd, 0, 5)),
    hasPick(rnd, "medium", "Which shape has 1 square corner?", "triangle2", ["triangle", "triangle3", "rectangle", "rhombus"], "One of its corners is a square corner, like the corner of a page.", (k) => (FLAT[k].sq === 4 ? "It has 4 square corners, not 1." : "It has no square corner.")),
    hasPick(rnd, "hard", "Which shape has no square corners?", pick(rnd, ["rhombus", "trapezoid", "parallelogram", "triangle"] as FlatKind[]), ["square", "rectangle", "triangle2"], "None of its corners is a square corner.", (k) => `It has ${FLAT[k].sq === 1 ? "1 square corner" : `${FLAT[k].sq} square corners`}.`),
    thisShape(rnd, "hard", pick(rnd, ["square", "rhombus", "triangle2", "parallelogram"] as FlatKind[]), "square corners", int(rnd, 0, 5))],
  hexagons: (rnd: Rnd): Question[] => [isA(rnd, "easy", "hexagon", false), factQ(rnd, "easy", "hexagon", "sides"), isA(rnd, "medium", "hexagon", true), countFam(rnd, "medium", "hexagon", int(rnd, 2, 4), int(rnd, 1, 2)),
    notA(rnd, "hard", "hexagon"), countFam(rnd, "hard", "hexagon", int(rnd, 3, 5), int(rnd, 3, 4))],
  name2: (rnd: Rnd): Question[] => { const f = shuffled(rnd, FAMS); return six((i, level) => { const k = pick(rnd, MEMBERS[f[i % 5]]); return nameFlat(rnd, level, k, i < 2 || k === "rectangle" || k === "rectangle2" || k === "circle" ? 0 : pick(rnd, [0, 30, 45, 180])); }); },
  select2: (rnd: Rnd): Question[] => { const f = shuffled(rnd, FAMS); return six((i, level) => isA(rnd, level, f[i % 5], i >= 2)); },
  name3: (rnd: Rnd): Question[] => { const s = shuffled(rnd, SOLIDS4); return six((i, level) => i >= 4 ? isSolidQ(rnd, level, s[i % 4], ([LOOK3[s[i % 4]], ...SOLIDS4, "box", "pyramid"] as (FlatKind | SolidKind)[]).slice(0, 4)) : nameSolid(rnd, level, s[i % 4])); },
  select3: (rnd: Rnd): Question[] => { const s = shuffled(rnd, SOLIDS4); return six((i, level) => isSolidQ(rnd, level, s[i % 4], i < 2 ? SOLIDS4 : i < 4 ? ["sphere", "cube", "cone", "cylinder", "box", "pyramid"] as SolidKind[] : ([LOOK3[s[i % 4]], ...SOLIDS4, "box", "pyramid"] as (FlatKind | SolidKind)[]).slice(0, 4))); },
  solid: (want: Solid4) => (rnd: Rnd): Question[] => [isSolidQ(rnd, "easy", want, SOLIDS4), shapedLike(rnd, "easy", want), countSolids(rnd, "medium", want, int(rnd, 2, 3), int(rnd, 2, 3)),
    isSolidQ(rnd, "medium", want, [LOOK3[want], ...shuffled(rnd, ["sphere", "cube", "cone", "cylinder", "box", "pyramid"] as SolidKind[])]),
    want === "sphere" ? noFlatFaces(rnd, "hard") : faceShape(rnd, "hard", want), facesCount(rnd, "hard", want)],
  world2: (rnd: Rnd): Question[] => { const o = shuffled(rnd, FLAT_OBJ), f = shuffled(rnd, FAMS);
    return [whatShape(rnd, "easy", o[0]), whatShape(rnd, "easy", o[1]), shapedLike(rnd, "medium", f[0]), whatShape(rnd, "medium", o[2]), shapedLike(rnd, "hard", f[1]), shapedLike(rnd, "hard", f[2])]; },
  world3a: (rnd: Rnd): Question[] => { const o = shuffled(rnd, SOLID_OBJ.filter((x) => x !== "icecream")), s = shuffled(rnd, SOLIDS4);
    return [whatShape(rnd, "easy", o[0]), whatShape(rnd, "easy", o[1]), shapedLike(rnd, "medium", s[0]), whatShape(rnd, "medium", o[2]), shapedLike(rnd, "hard", s[1]), shapedLike(rnd, "hard", s[2])]; },
  world3b: (rnd: Rnd): Question[] => { const o = shuffled(rnd, SOLID_OBJ), s = shuffled(rnd, SOLIDS4);
    const rest = o.filter((x) => x !== "icecream" && x !== o[0] && x !== o[1]);
    return [shapedLike(rnd, "easy", s[0]), sameShape(rnd, "easy", o[0]), sameShape(rnd, "medium", o[1]), whatShape(rnd, "medium", rest[0]), whatShape(rnd, "hard", rest[1]), sameShape(rnd, "hard", o[3])]; },
  solidsAbove: (rnd: Rnd): Question[] => six((i, level) => aboveBelow(rnd, level, i % 2 ? "below" : "above", SCENE_SOLIDS, "shape", i >= 4)),
  solidsBeside: (rnd: Rnd): Question[] => six((i, level) => besideQ(rnd, level, i % 2 ? "beside" : "next to", SCENE_SOLIDS, "shape", i >= 2)),
  thingsAbove: (rnd: Rnd): Question[] => six((i, level) => aboveBelow(rnd, level, i % 2 ? "below" : "above", SOLID_OBJ, "thing", i >= 4)),
  thingsBeside: (rnd: Rnd): Question[] => six((i, level) => besideQ(rnd, level, i % 2 ? "beside" : "next to", SOLID_OBJ, "thing", i >= 2)),
  frontBehind: (rnd: Rnd): Question[] => six((i, level) => frontBehind(rnd, level, i % 2 ? "in front of" : "behind", i >= 4 ? 4 : 3)),
};
export const FLAT2D: IntroPart = { heading: "Flat shapes", text: "A circle is round all the way, with no corners. A triangle is closed, with 3 straight sides and 3 corners. A square has 4 equal sides and 4 square corners. A rectangle has 4 sides and 4 square corners. A hexagon has 6 sides and 6 corners." };
const SAME_SHAPE: IntroPart = { heading: "Turned or coloured", text: "A shape stays the same shape when it is turned, big or small, or of another colour. Look at its sides and corners, not its colour." };
export const SOLID3D: IntroPart = { heading: "Solid shapes", text: "A sphere is round all over, like a ball. A cube has 6 flat faces, all squares. A cone has one flat face, a circle, and a point. A cylinder has two flat faces, both circles, and a curved side." };
const FLATSOLID: IntroPart = { heading: "Flat or solid", text: "A flat shape is like a shape cut out of paper. A solid shape stands up: you could hold it in your hand, and it has a shadow." };
const exStar = ex("A star has 5 points: it is not a circle, a triangle, a square, a rectangle or a hexagon. It is **a star**.");
const exEgg = ex("An egg is round, but not round all over like a ball: it is **not a sphere**.");
const exPos = ex("A cat sleeps **under** the table, a lamp hangs **over** it, and a chair stands **at its side**.");
const I12 = {
  flatSolid: [FLATSOLID, ex("A drawing of a ball on paper is flat; the ball you play with is **solid**.")],
  circles: [{ heading: "Circles", text: "A circle is round all the way, the same all around, with no straight sides and no corners. An oval is stretched long, and half a circle has a straight side: they are not circles." }, SAME_SHAPE, exStar],
  triangles: [{ heading: "Triangles", text: "A triangle has 3 straight sides and 3 corners, and it is closed: its sides all meet. A shape with a curved side, or with a gap, is not a triangle." }, SAME_SHAPE, exStar],
  sortCircles: [{ heading: "Sorting circles", text: "Put the circles together: every shape that is round all the way, big or small, of any colour. Ovals and half circles go in another group." }, exStar],
  curved: [{ heading: "Curved and straight", text: "A straight side is a line. A curved part bends, like the edge of a circle. Some shapes have only straight sides, some are curved all the way round, and some have both. A circle has no corners." }, exStar],
  squares: [{ heading: "Squares", text: "A square has 4 sides, all the same length, and 4 square corners, like the corner of a page. A long rectangle is not a square, and neither is a diamond with pointed corners." }, SAME_SHAPE, exStar],
  rectangles: [{ heading: "Rectangles", text: "A rectangle has 4 straight sides and 4 square corners, like the corner of a page. A slanted shape has 4 sides, but its corners are not square corners." }, SAME_SHAPE, exStar],
  equalSides: [{ heading: "Equal sides", text: "Sides are equal when they are all the same length. A square has 4 equal sides; a long rectangle does not. Compare the sides of each shape." }, ex("A stop sign has 8 sides, all the same length: **8 equal sides**.")],
  squareCorners: [{ heading: "Square corners", text: "A square corner is like the corner of a page or a book. A square and a rectangle have 4 square corners; some triangles have 1; many shapes have none." }, ex("The corner of a table is **a square corner**.")],
  hexagons: [{ heading: "Hexagons", text: "A hexagon has 6 straight sides and 6 corners. A shape with 5 sides or 8 sides is not a hexagon." }, SAME_SHAPE, exStar],
  name2: [FLAT2D, SAME_SHAPE, exStar],
  name3: [SOLID3D, exEgg],
  sphere: [SOLID3D, { heading: "Spheres", text: "A sphere is round all over and has no flat faces: it rolls in every direction. A flat circle is not a sphere." }, exEgg],
  cube: [SOLID3D, { heading: "Cubes", text: "A cube has 6 flat faces, and every face is a square of the same size. A long box is not a cube. A flat square is not a cube either." }, exEgg],
  cone: [SOLID3D, { heading: "Cones", text: "A cone has one flat face at the bottom, a circle, and a point at the top. A flat triangle is not a cone." }, exEgg],
  cylinder: [SOLID3D, { heading: "Cylinders", text: "A cylinder has two flat faces, both circles, at its ends, and a curved side between them. A flat rectangle is not a cylinder." }, exEgg],
  world2: [FLAT2D, { heading: "Shapes around us", text: "Many things have the shape of a flat shape when we look at them from the front: look at their sides and corners." }, ex("A slice of bread can be **a square**.")],
  world3: [SOLID3D, { heading: "Shapes around us", text: "Many things are shaped like solid shapes: find the shape that has the same faces, points and round parts." }, ex("A marble is shaped like **a sphere**.")],
  above: [{ heading: "Above and below", text: "On the shelf, a thing above another is on the shelf right over it, in the same place. A thing below another is on the shelf right under it." }, exPos],
  aboveSolids: [{ heading: "Above and below", text: "On the shelf, a shape above another is on the shelf right over it, in the same place. A shape below another is on the shelf right under it." }, { heading: "The shapes", text: "Sphere, cube, cone, cylinder, and a long box: the box is longer than it is tall, so it is not a cube." }, exPos],
  beside: [{ heading: "Beside, next to", text: "Beside and next to mean the same: right at the side of the other thing, on the same shelf. A thing above or below is not beside it." }, exPos],
  besideSolids: [{ heading: "Beside, next to", text: "Beside and next to mean the same: right at the side of the other shape, on the same shelf. A shape above or below is not beside it." }, { heading: "The shapes", text: "Sphere, cube, cone, cylinder, and a long box: the box is longer than it is tall, so it is not a cube." }, exPos],
  front: [{ heading: "In front of, behind", text: "A thing in front of another is nearer to you and hides part of it. A thing behind another is at its back, partly hidden." }, exPos],
};

/** The chapters of Topic 12, in course order. */
export const CHAPTERS: GkChapter[] = [
  { id: "gk-12.1.1", intro: I12.flatSolid, quiz: T12.flatSolid },
  { id: "gk-12.2.1", intro: I12.circles, quiz: T12.circles },
  { id: "gk-12.2.2", intro: I12.triangles, quiz: T12.triangles },
  { id: "gk-12.2.3", intro: I12.sortCircles, quiz: T12.sortCircles },
  { id: "gk-12.2.4", intro: I12.curved, quiz: T12.curved },
  { id: "gk-12.3.1", intro: I12.squares, quiz: T12.squares },
  { id: "gk-12.3.2", intro: I12.rectangles, quiz: T12.rectangles },
  { id: "gk-12.3.3", intro: I12.equalSides, quiz: T12.equalSides },
  { id: "gk-12.3.4", intro: I12.squareCorners, quiz: T12.squareCorners },
  { id: "gk-12.4.1", intro: I12.hexagons, quiz: T12.hexagons },
  { id: "gk-12.4.2", intro: I12.name2, quiz: T12.name2 },
  { id: "gk-12.4.3", intro: I12.name2, quiz: T12.select2 },
  { id: "gk-12.5.1", intro: I12.name3, quiz: T12.name3 },
  { id: "gk-12.5.2", intro: I12.name3, quiz: T12.select3 },
  { id: "gk-12.5.3", intro: I12.sphere, quiz: T12.solid("sphere") },
  { id: "gk-12.5.4", intro: I12.cube, quiz: T12.solid("cube") },
  { id: "gk-12.5.5", intro: I12.cone, quiz: T12.solid("cone") },
  { id: "gk-12.5.6", intro: I12.cylinder, quiz: T12.solid("cylinder") },
  { id: "gk-12.6.1", intro: I12.world2, quiz: T12.world2 },
  { id: "gk-12.6.2", intro: I12.world3, quiz: T12.world3a },
  { id: "gk-12.6.3", intro: I12.world3, quiz: T12.world3b },
  { id: "gk-12.7.1", intro: I12.aboveSolids, quiz: T12.solidsAbove },
  { id: "gk-12.7.2", intro: I12.besideSolids, quiz: T12.solidsBeside },
  { id: "gk-12.7.3", intro: I12.above, quiz: T12.thingsAbove },
  { id: "gk-12.7.4", intro: I12.beside, quiz: T12.thingsBeside },
  { id: "gk-12.7.5", intro: I12.front, quiz: T12.frontBehind },
];
