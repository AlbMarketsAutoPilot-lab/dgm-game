// Math mode M9 (Kindergarten): the pictures inside counting questions, drawn from the question's numbers, so the test
// can check that every picture shows exactly the right answer. The game's own style: the purple ink outline, the
// Lantern Festival's paper lanterns (lit, gold caps, ribs, tassel), lacquered wood, gentle sway.
// Owner, 30 Nov 2026: each lantern color has its own shape too (red round, yellow tall, green wide), so color is never
// alone and children who cannot tell red from green can still count.
import { A, C, INK, S, S2 } from "./art-kit";
import { geo, geoMany, peri, stack, tiles, turned, venn2, type GeoShape, type Piece, type Turned, type VennItem } from "./art-geo";
export type { GeoShape, Piece, Pt, Turned, VennItem } from "./art-geo";
import { share, shares, type Share } from "./art-share";
import { place, place2, placeSub } from "./art-place";
import { bar, barCmp, col, io, nline, open } from "./art-g2";
import { bars, freq, lplot, table } from "./art-data";
import { type AMod, amod, type Plane, plane, type ILine, iline, type Nest, nest, type Para, para, type Prism, prism, type PStrip, pstrip, type Quad4, quad4, type RTab, rtab, type TDia, tdia, type Tree, tree, type XBar, xbar, type Ray, ray, type Bal, bal, type EBar, ebar } from "./art-vol";
import { type AFig, afig, type Solid6, solid6 } from "./art-area";
import { type BPlot, bplot, type DPlot, dplot, type Hist, hist } from "./art-stat";
import { type Calc, calc } from "./art-calc";
import { type AGrid, agrid, type ATiles, atiles } from "./art-poly";
import { type Arrows, arrows, type Sketch, sketch, type Win, win } from "./art-func";
import { type Angs, angs } from "./art-angle";
import { type RSol, rsol } from "./art-solid";
import { type Scat, scat, type TWay, tway } from "./art-biv";
import { type OGrid, ogrid, type OTree, otree, type Spin, spin } from "./art-prob";
import { type Circ, circ, type Parts, parts, type Rays, rays, type Slice, slice } from "./art-round";
import { area, type Fig, figs, mtable, type Rlab, rlab, sbars, strip, tally3 } from "./art-g3";
import { dgrid, type DLine, dline, mgrid, farr, type FBar, fbar, type FGrid, fgrid, type FLine, fline, flines, flplot } from "./art-frac";
import { type Beaker, beaker, dial } from "./art-meas3";
import { afan, amodel, type CRow, cstrip, darray, type Fan, type LFig, lines, prot, type Prot, turn } from "./art-lines";
import { type PCell, prow } from "./art-pat";
export type { PCell } from "./art-pat";
export type { Share, ShareLook } from "./art-share";
import { buildCubes, compose, depth, oneFlat, oneObject, oneSolid, shapesGroup, shelf, sticks, type CompId, type FlatKind, type ObjectKind, type SceneItem, type SolidKind } from "./art-shapes";
export type { CompId, FlatKind, ObjectKind, SceneItem, SolidKind } from "./art-shapes";
import { cash, clock, coins, digital, type Coin } from "./art-time";
import { fill, heights, lengths, measure, measure2, ruler, scale, tape, type Container, type HThing, type Layout, type LenThing, type WeighThing } from "./art-measure";
export type { Container, HThing, Layout, LenThing, WeighThing } from "./art-measure";

export type LanternColor = "red" | "yellow" | "green";

/** The things children count (M9): festival things, flat shapes, stickers, dots. Each has its own shape. */
export type Thing = "lantern" | "coin" | "mooncake" | "circle" | "square" | "triangle" | "star" | "heart" | "star-sticker" | "heart-sticker" | "dot" | "plate" | "button2" | "button4";
export type CubeColor = "red" | "blue" | "yellow" | "green";

/** A picture of a counting question, drawn from its numbers:
 * - frame: a frame of boxes, each box empty (null) or holding one thing;
 * - strings: strings of lanterns (one row per string, from the top);
 * - group: things on a paper card (bg "card"), a sticker sheet ("sheet") or a dot card ("dots"), in rows (one row per
 *   list), or scattered (`scatter`: the seed of their places);
 * - cubes: connecting cubes, towers side by side (each tower from the bottom), or one train lying across (`across`);
 * - box: a wooden box holding `n` lanterns (0 to 5);
 * - pair: two rows to compare (Topic 2), the top row and the bottom row; `match`: lined up in columns, each pair joined
 *   by a dotted line (compare by matching); otherwise spaced differently, so they must be counted;
 * - frame with 20 cells: two ten frames, one above the other (Topic 9);
 * - cubes `across` with several towers: one train per tower, one above the other (Topic 9);
 * - chart: the numbers 1 to 20 (or to `to`: 30, 50, 100) in rows of 10, `hide` shown as empty boxes, `mark` shaded (Topic 9, 11);
 * - frame with 30 cells: three ten frames (Topic 11);
 * - blocks: base-ten blocks, `tens` rods of 10 cubes and `ones` single cubes (`slots`: room for that many rods) (Topic 11);
 *   `broke` (Grade 2 Topic 6): that many more rods, each broken into 10 single cubes inside a dashed outline;
 * - tenRows: n things in rows of ten, each row on its own strip (`rows`: room for that many rows) (Topic 11);
 * - flat, solid, object, shapes, shelf, depth: the shapes of Topic 12 (art-shapes.ts): one flat shape, one solid shape,
 *   one thing from the real world, flat and solid shapes mixed, a shelf (rows from the top), pairs on a table (front, back);
 * - compose, sticks, build: Topic 13 (art-shapes.ts): pieces put together into a shape (or apart), a flat shape built
 *   with sticks, small cubes built into a solid;
 * - lengths, heights, fill, scale, measure: Topic 14 (art-measure.ts): things in rows from a start line, things standing
 *   (one may stand on a box), containers with their cups, a balance scale, a thing measured with clips or cubes;
 * - ruler: an inch or centimeter ruler to `to` (Grade 2 Topic 12, art-measure.ts) with `items` above it, each from `from`
 *   for `len` units, dashed lines down from its ends;
 * - line: a number line from `from` to `to`, numbers written under `labels`, an empty box under `box` (Topic 9);
 * - pairs: n things put in pairs (Grade 2 Topic 2): two rows, each pair one above the other on its own tile, the one left
 *   over (an odd number) alone at the end;
 * - array: an array (Grade 2 Topic 2): `rows` rows of `cols` things, in straight rows and columns; `cover`: that many of
 *   the last rows hidden under a paper card. */
export type CountPic =
  | { kind: "frame"; cells: (Thing | null)[] }
  | { kind: "strings"; rows: LanternColor[][] }
  | { kind: "group"; rows: Thing[][]; bg: "card" | "sheet" | "dots"; scatter?: number; ring?: boolean }
  | { kind: "cubes"; towers: CubeColor[][]; across?: boolean; slots?: number }
  | { kind: "box"; n: number }
  | { kind: "pair"; top: Thing[]; bottom: Thing[]; match: boolean }
  | { kind: "one"; t: Thing; big?: boolean }
  | { kind: "venn"; items: { t: Thing; big: boolean }[] }
  | { kind: "graph"; rows: [Thing, number][]; key?: boolean }
  | { kind: "tally"; rows: [Thing, number][]; numbers?: boolean; hide?: number }
  | { kind: "sum"; a: Thing[]; b: Thing[] }
  | { kind: "away"; t: Thing; n: number; k: number }
  | { kind: "trainAway"; n: number; k: number; color: CubeColor }
  | { kind: "chart"; hide: number[]; mark: number[]; to?: number; from?: number; ask?: number }
  | { kind: "blocks"; tens: number; ones: number; slots?: number; away?: number; awayOnes?: number; broke?: number }
  | { kind: "blocks2"; a: [number, number]; b: [number, number]; op?: "+" }
  | { kind: "tenRows"; t: Thing; n: number; rows?: number; counts?: number[] }
  | { kind: "skip"; t: Thing; size: 2 | 5 | 10; n: number }
  | { kind: "jumps"; start: number; steps: (1 | 10 | -1 | -10)[]; end?: boolean }
  | { kind: "flat"; s: FlatKind; c: number; rot: number }
  | { kind: "solid"; s: SolidKind; c: number }
  | { kind: "object"; o: ObjectKind }
  | { kind: "shapes"; items: { s: FlatKind | SolidKind; c: number; rot: number }[] }
  | { kind: "shelf"; rows: (SceneItem | null)[][] }
  | { kind: "depth"; pairs: [SceneItem, SceneItem][] }
  | { kind: "compose"; id: CompId; apart: boolean }
  | { kind: "sticks"; s: FlatKind }
  | { kind: "build"; cells: [number, number, number][]; mid?: true }
  | { kind: "lengths"; items: { t: LenThing; len: number; off: number }[]; labels?: boolean }
  | { kind: "heights"; items: { t: HThing; h: number; lift: number }[]; labels?: boolean }
  | { kind: "fill"; items: { c: Container; cups: number }[] }
  | { kind: "scale"; left: WeighThing; right: WeighThing; heavier: "left" | "right" | "same" }
  | { kind: "measure"; t: LenThing | HThing; n: number; unit: "clip" | "cube"; layout: Layout; upto?: number }
  | { kind: "measure2"; items: { t: LenThing; n: number }[]; unit: "clip" | "cube" }
  | { kind: "ruler"; unit: "in" | "cm" | "m"; to: number; items: { t: LenThing; from: number; len: number }[]; q?: boolean }
  | { kind: "tape"; unit: "in" | "cm"; from: number; to: number; items: { t: LenThing; from: number; len: number }[] }
  | { kind: "peri"; pts: [number, number][]; labels: string[]; c: number }
  | { kind: "nline"; from: number; to: number; start: number; steps: number[]; end?: boolean; askStep?: number }
  | { kind: "clock"; hour: number; minute: number; nums?: "quarter"; hide?: "hour" | "minute" }
  | { kind: "digital"; h: number; m: number }
  | { kind: "coins"; list: Coin[] }
  | { kind: "cash"; bills: number[]; coins?: Coin[] }
  | { kind: "geo"; shape: GeoShape }
  | { kind: "geoMany"; items: GeoShape[]; letters?: boolean; grid?: boolean; two?: boolean }
  | { kind: "venn2"; left: string; right: string; items: VennItem[] }
  | { kind: "tiles"; pieces: Piece[]; apart?: boolean; gap?: number }
  | { kind: "stack"; items: SolidKind[]; side?: boolean }
  | { kind: "turned"; t: Turned; c: number }
  | { kind: "share"; s: Share }
  | { kind: "shares"; items: Share[]; plain?: boolean }
  | { kind: "place"; h: number; t: number; o: number; tall?: boolean }
  | { kind: "place2"; a: [number, number, number]; b: [number, number, number] }
  | { kind: "placeSub"; a: [number, number, number]; away: [number, number, number]; brk?: [boolean, boolean] }
  | { kind: "line"; from: number; to: number; labels: number[]; box: number; dot?: number; by?: number }
  | { kind: "hops"; start: number; n: number; back?: boolean; to?: number }
  | { kind: "open"; start: number; steps: number[]; end?: boolean; askStep?: number; hide?: number[] }
  | { kind: "bar"; parts: number[]; ask: number }
  | { kind: "barCmp"; big: number; small: number; ask: "big" | "small" | "diff"; names: [string, string] }
  | { kind: "io"; rule?: number; ins: number[]; outs: number[]; ask?: ["in" | "out", number]; op?: "−" | "÷" | "×" }
  | { kind: "col"; nums: number[]; carry?: number | "?"; below: (number | "?")[]; op?: "−"; trade?: [number | "?", number | "?"]; carryH?: number | "?" }
  | { kind: "pairs"; t: Thing; n: number }
  | { kind: "array"; t: Thing; rows: number; cols: number; cover?: number }
  | { kind: "groups"; t: Thing; sizes: number[]; loose?: number; wrap?: number }
  | { kind: "lplot"; from: number; to: number; xs: number[]; unit: "in" | "cm"; miss?: number }
  | { kind: "bars"; labels: string[]; vals: number[]; max: number; by: number; across?: boolean; ask?: number }
  | { kind: "table"; head: [string, string]; rows: [string, number][]; marks?: boolean; ask?: number; comma?: boolean; money?: boolean }
  | Prism
  | Plane
  | Tree
  | Nest
  | AMod
  | XBar
  | Ray
  | Bal
  | EBar
  | AFig
  | DPlot
  | BPlot
  | Spin
  | OTree
  | Calc | Arrows | Sketch | Win | ATiles | AGrid | Angs | Scat | TWay | RSol
  | OGrid
  | Circ
  | Parts
  | Rays
  | Slice
  | Hist
  | Solid6
  | ILine
  | Quad4
  | Para
  | TDia
  | PStrip
  | RTab
  | { kind: "freq"; head: [string, string]; rows: [string, number][]; ask?: number }
  | { kind: "mtable"; rows: number[]; cols: number[]; ask?: [number, number]; blank?: number[] }
  | { kind: "area"; rows: number; parts: number[]; top: (number | "?")[]; side: number | "?"; inner: (number | "?" | null)[] }
  | { kind: "strip"; k: number; size: number | "?"; total: number | "?" }
  | { kind: "figs"; figs: Fig[]; unit?: "tri" | "half"; grid?: boolean; outline?: boolean }
  | ({ kind: "rlab" } & Rlab)
  | { kind: "pgraph"; rows: [string, number][]; key: number; t: Thing; ask?: number; keyHide?: boolean }
  | { kind: "sbars"; labels: string[]; vals: number[]; max: number; by: number; across?: boolean; ask?: number }
  | { kind: "tally3"; rows: [string, number][] }
  | { kind: "beaker"; cups: Beaker[] }
  | { kind: "dial"; max: number; step: number; lab: number; v: number; unit: "g" | "kg" | "oz" | "lb" }
  | { kind: "lines"; figs: LFig[]; rt?: [number, number, number]; grid?: boolean; rts?: [number, number, number][] }
  | { kind: "turn"; n: number; k: number }
  | ({ kind: "prot" } & Prot)
  | ({ kind: "afan" } & Fan)
  | { kind: "amodel"; top: number[]; side: number; show: (number | null)[]; wide?: boolean; askTop?: number; askSide?: boolean; blank?: boolean; left?: number[]; askLeft?: number }
  | { kind: "darray"; rows: number; cols: number; split?: boolean }
  | { kind: "cstrip"; rows: CRow[]; whole?: number | "?"; diff?: number | "?" }
  | { kind: "prow"; cells: PCell[]; nums?: boolean; more?: boolean; per?: number }
  | { kind: "fbar"; bars: FBar[]; one?: boolean; c?: number }
  | ({ kind: "fline" } & FLine)
  | { kind: "flines"; ls: FLine[] }
  | { kind: "flplot"; q: number; from: number; to: number; xs: number[]; miss?: number; unit?: "in" | "cm"; w?: string; of?: string; flat?: boolean }
  | { kind: "dgrid"; n: 10 | 100; ks: number[]; labs?: string[]; c?: number; k2?: number[]; x?: number[] }
  | { kind: "mgrid"; a: number; b: number }
  | ({ kind: "fgrid" } & FGrid)
  | { kind: "farr"; rows: number; cols: number; on: number }
  | ({ kind: "dline" } & DLine);

const BUTTON = ["#5b8fd9", "#e8862f", "#6fb352", "#e8607f", "#9b59b6"];
const WOOD = "#9a4a32", WOOD_HI = "#c46a4b", WOOD_LO = "#6e2f1f", CELL = "#fbf3e0";

/** The glow inside each color of lantern (lit from within), and the color of its ribs. */
const GLOW: Record<LanternColor, [string, string, string, string, string]> = {
  red: ["#ffd27a", "#f0743c", C.red, "#b8352e", "#a8322b"],
  yellow: ["#fff6c4", "#ffe07a", C.yellow, "#d9a520", "#b8861a"],
  green: ["#e4f7b0", "#9fd468", "#6fb352", "#4e8c38", "#3f7a2c"],
};
const defs = `<defs>${(Object.keys(GLOW) as LanternColor[]).map((c) => `<radialGradient id="qzLit-${c}" cx=".45" cy=".45" r=".6"><stop offset="0" stop-color="${GLOW[c][0]}"/><stop offset=".28" stop-color="${GLOW[c][1]}"/><stop offset=".7" stop-color="${GLOW[c][2]}"/><stop offset="1" stop-color="${GLOW[c][3]}"/></radialGradient>`).join("")}`
  + `<radialGradient id="qzHalo"><stop offset="0" stop-color="#ffd98a" stop-opacity=".55"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient><linearGradient id="qzDusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c3163"/><stop offset="1" stop-color="#53407e"/></linearGradient></defs>`;

const cap = (x: number, y: number, w: number) => `<rect x="${x - w / 2}" y="${y}" width="${w}" height="3.4" rx="1" fill="${C.gold}" ${S2} stroke-width="1.3"/>`;
const tassel = (x: number, y: number) => [-2, -1, 0, 1, 2].map((k) => `<path d="M${x + k * 0.5} ${y}l${k * 0.7} 6" stroke="#d9a520" stroke-width="1" stroke-linecap="round"/>`).join("");
const shine = (x: number, y: number) => `<path d="M${x} ${y}q2-4.5 6-5.2" fill="none" stroke="#ffffffb0" stroke-width="1.5" stroke-linecap="round"/>`;

/** One lit paper lantern hanging from (x, y), swaying gently: red round, yellow tall, green wide. */
function litLantern(x: number, y: number, i: number, color: LanternColor = "red", k = 1): string {
  const fill = `url(#qzLit-${color})`, rib = GLOW[color][4];
  let body = "";
  if (color === "yellow") {
    // tall: a paper cylinder with ring ribs
    const w = 15, h = 25, top = y + 7.5;
    body = `<rect x="${x - w / 2}" y="${top}" width="${w}" height="${h}" rx="5.5" fill="${fill}" ${S2}/>`
      + [0.3, 0.5, 0.7].map((k) => `<path d="M${x - w / 2 + 1} ${top + h * k}q${w / 2 - 1} 2 ${w - 2} 0" fill="none" stroke="${rib}" stroke-width=".9"/>`).join("")
      + shine(x - w / 2 + 2.5, top + 8) + cap(x, y + 5, 10) + cap(x, top + h - 1.6, 10) + tassel(x, top + h + 2);
  } else {
    // red round, green wide (a flat round lantern)
    const [rx, ry] = color === "green" ? [15.5, 8] : [12, 10.5], cy = y + 8 + ry;
    let ribs = "";
    for (const k of [-0.62, -0.22, 0.22, 0.62]) ribs += `<path d="M${x + k * rx} ${cy - ry * 0.86}q${k * rx * 0.5} ${ry * 0.86} 0 ${ry * 1.72}" fill="none" stroke="${rib}" stroke-width=".9"/>`;
    body = `<ellipse cx="${x}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" ${S2}/>${ribs}` + shine(x - rx + 3, cy - ry * 0.35)
      + cap(x, y + 5, color === "green" ? 12 : 10) + cap(x, cy + ry - 1.6, color === "green" ? 12 : 10) + tassel(x, cy + ry + 2);
  }
  // lit from within: a soft warm halo around the paper (it also lifts the lantern off the dusk sky)
  const halo = k > 1 ? `<circle cx="${x}" cy="${y + 20}" r="21" fill="url(#qzHalo)"/>` : "";
  const g = `${halo}<path d="M${x} ${y}v5" ${S2} stroke-width="1.4"/>${body}`;
  return `<g${A("sway", { r: 4, d: 2.6 + (i % 3) * 0.35, dl: i * 0.2, o: [x, y] })}>${k === 1 ? g : `<g transform="translate(${x} ${y}) scale(${k}) translate(${-x} ${-y})">${g}</g>`}</g>`;
}

/** A frame of boxes (a five frame), lacquered wood with gold studs; each box empty or holding one thing. */
function frame(cells: (Thing | null)[]): string {
  // a five frame, a ten frame (two rows of 5), or two ten frames one above the other (20 cells)
  const cols = Math.min(5, cells.length), cw = 44, ch = 54, b = 7, gap = 14;
  const parts = cells.length >= 20 && cells.length % 10 === 0 ? Array.from({ length: cells.length / 10 }, (_, f) => cells.slice(f * 10, f * 10 + 10)) : [cells];
  const lines = Math.ceil(parts[0].length / cols), W = cols * cw + 2 * b, FH = lines * ch + 2 * b, H = parts.length * FH + (parts.length - 1) * gap;
  let s = defs;
  parts.forEach((part, f) => {
    const oy = f * (FH + gap);
    s += `<rect x="2" y="${oy + 5}" width="${W}" height="${FH}" rx="8" fill="#2b124826"/>`; // soft shadow
    s += `<rect x="0" y="${oy}" width="${W}" height="${FH}" rx="8" fill="${WOOD}" ${S}/>`;
    s += `<path d="M6 ${oy + 3.2}H${W - 6}" stroke="${WOOD_HI}" stroke-width="1.6" stroke-linecap="round"/><path d="M6 ${oy + FH - 3.2}H${W - 6}" stroke="${WOOD_LO}" stroke-width="1.6" stroke-linecap="round"/>`;
    part.forEach((t, j) => {
      const i = f * 10 + j, x = b + (j % cols) * cw + 2, y = oy + b + Math.floor(j / cols) * ch + 2, w = cw - 4, h = ch - 4;
      s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${CELL}" stroke="${WOOD_LO}" stroke-width="1.4"/>`;
      s += `<rect x="${x + 1}" y="${y + 1}" width="${w - 2}" height="5" rx="2" fill="#6e2f1f14"/>`; // the box's inner shade
      if (t === "lantern") s += litLantern(x + w / 2, y + 3, i);
      else if (t) s += thing(t, x + w / 2, y + h / 2 + 1, 0.95, i);
    });
    for (const [x, y] of [[4.5, oy + 4.5], [W - 4.5, oy + 4.5], [4.5, oy + FH - 4.5], [W - 4.5, oy + FH - 4.5]]) s += `<circle cx="${x}" cy="${y}" r="2.2" fill="${C.gold}" stroke="${INK}" stroke-width="1"/>`;
  });
  const n = cells.filter(Boolean).length, where = cells.length === 30 ? "three ten frames" : cells.length === 20 ? "two ten frames" : cells.length === 10 ? "a ten frame" : `a frame of ${cells.length} boxes`;
  return `<svg class="art qz-count" viewBox="-2 -2 ${W + 6} ${H + 9}" role="img" aria-label="${label(cells.filter((c): c is Thing => !!c))} on ${where}${n ? "" : ": all empty"}.">${s}</svg>`;
}

// ---- things to count (M9) ----
const SHAPE: Record<"circle" | "square" | "triangle" | "star" | "heart", [string, string]> = {
  circle: ["#5b8fd9", "#3d6db3"], square: ["#6fb352", "#4e8c38"], triangle: ["#e8862f", "#b8641c"], star: [C.yellow, "#c99a1c"], heart: ["#e8607f", "#b8405e"],
};
const STAR = (x: number, y: number, r: number) => {
  let d = "";
  for (let k = 0; k < 10; k++) {
    const a = -Math.PI / 2 + (k * Math.PI) / 5, rr = k % 2 ? r * 0.45 : r;
    d += `${k ? "L" : "M"}${(x + rr * Math.cos(a)).toFixed(2)} ${(y + rr * Math.sin(a)).toFixed(2)}`;
  }
  return d + "z";
};
const HEART = (x: number, y: number, r: number) => `M${x} ${y + r * 0.85}C${x - r * 1.5} ${y - r * 0.1} ${x - r * 0.9} ${y - r * 1.25} ${x} ${y - r * 0.45}C${x + r * 0.9} ${y - r * 1.25} ${x + r * 1.5} ${y - r * 0.1} ${x} ${y + r * 0.85}z`;
const shapePath = (t: "circle" | "square" | "triangle" | "star" | "heart", x: number, y: number, r: number) =>
  t === "circle" ? `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`
    : t === "square" ? `M${x - r * 0.88} ${y - r * 0.88}h${r * 1.76}v${r * 1.76}h${-r * 1.76}z`
      : t === "triangle" ? `M${x} ${y - r * 1.05}L${x + r * 1.08} ${y + r * 0.8}H${x - r * 1.08}z`
        : t === "star" ? STAR(x, y + r * 0.08, r * 1.15) : HEART(x, y + r * 0.1, r);

/** One thing to count, centered at (x, y), `k` its size (1 = about 34 units). */
function thing(t: Thing, x: number, y: number, k = 1, i = 0): string {
  const r = 14 * k;
  if (t === "lantern") return litLantern(x, y - 20 * k, i, "red", k);
  if (t === "coin") // a round gold coin with a square hole, as the festival's old coins
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="#f2c230" ${S2}/><circle cx="${x}" cy="${y}" r="${r * 0.78}" fill="none" stroke="#c99a1c" stroke-width="${1.6 * k}"/>`
      + `<rect x="${x - r * 0.24}" y="${y - r * 0.24}" width="${r * 0.48}" height="${r * 0.48}" fill="#fff6dc" stroke="${INK}" stroke-width="${1.4 * k}"/>`
      + [[0, -0.52], [0.52, 0], [0, 0.52], [-0.52, 0]].map(([a, b]) => `<path d="M${x + a * r - (b ? 2.6 * k : 0)} ${y + b * r - (a ? 2.6 * k : 0)}${b ? `h${5.2 * k}` : `v${5.2 * k}`}" stroke="#b8861a" stroke-width="${1.8 * k}" stroke-linecap="round"/>`).join("")
      + `<path d="M${x - r * 0.62} ${y - r * 0.38}q${r * 0.2} ${-r * 0.32} ${r * 0.55} ${-r * 0.42}" fill="none" stroke="#fff6c8" stroke-width="${1.6 * k}" stroke-linecap="round"/>`;
  if (t === "mooncake") { // a golden mooncake: scalloped rim, a stamped flower on top
    let rim = "";
    for (let q = 0; q < 12; q++) {
      const a = (q * Math.PI) / 6, b = a + Math.PI / 6;
      rim += `${q ? "" : `M${x + r * Math.cos(a)} ${y + r * Math.sin(a)}`}Q${(x + r * 1.18 * Math.cos((a + b) / 2)).toFixed(2)} ${(y + r * 1.18 * Math.sin((a + b) / 2)).toFixed(2)} ${(x + r * Math.cos(b)).toFixed(2)} ${(y + r * Math.sin(b)).toFixed(2)}`;
    }
    let petals = "";
    for (let q = 0; q < 6; q++) {
      const a = (q * Math.PI) / 3;
      petals += `<ellipse cx="${(x + r * 0.36 * Math.cos(a)).toFixed(2)}" cy="${(y + r * 0.36 * Math.sin(a)).toFixed(2)}" rx="${r * 0.2}" ry="${r * 0.12}" transform="rotate(${q * 60} ${(x + r * 0.36 * Math.cos(a)).toFixed(2)} ${(y + r * 0.36 * Math.sin(a)).toFixed(2)})" fill="none" stroke="#9a5a22" stroke-width="${1.1 * k}"/>`;
    }
    return `<path d="${rim}z" fill="#d99a4e" ${S2}/><circle cx="${x}" cy="${y}" r="${r * 0.72}" fill="#e8b46a" stroke="#9a5a22" stroke-width="${1.3 * k}"/>${petals}`
      + `<circle cx="${x}" cy="${y}" r="${r * 0.13}" fill="#9a5a22"/><path d="M${x - r * 0.55} ${y - r * 0.5}q${r * 0.25} ${-r * 0.22} ${r * 0.5} ${-r * 0.24}" fill="none" stroke="#fff0c8" stroke-width="${1.5 * k}" stroke-linecap="round"/>`;
  }
  if (t === "plate") // a white porcelain plate with a blue rim, seen a little from above
    return `<ellipse cx="${x + 1}" cy="${y + 3 * k}" rx="${r * 1.25}" ry="${r * 0.62}" fill="#2b124822"/>`
      + `<ellipse cx="${x}" cy="${y}" rx="${r * 1.25}" ry="${r * 0.62}" fill="#ffffff" ${S2}/>`
      + `<ellipse cx="${x}" cy="${y}" rx="${r * 1.02}" ry="${r * 0.48}" fill="none" stroke="#5b8fd9" stroke-width="${1.4 * k}"/>`
      + `<ellipse cx="${x}" cy="${y + 0.6 * k}" rx="${r * 0.66}" ry="${r * 0.28}" fill="#eef2f8" stroke="#c9d3e2" stroke-width="${1 * k}"/>`;
  if (t === "button2" || t === "button4") { // a sewing button: a raised rim and its holes (the color only for variety)
    const c = BUTTON[i % BUTTON.length], h = r * 0.2, d = r * 0.3;
    const holes = t === "button2" ? [[-d, 0], [d, 0]] : [[-d, -d], [d, -d], [-d, d], [d, d]];
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${S2}/><circle cx="${x}" cy="${y}" r="${r * 0.74}" fill="none" stroke="#00000030" stroke-width="${1.6 * k}"/>`
      + holes.map(([a, b]) => `<circle cx="${(x + a).toFixed(2)}" cy="${(y + b).toFixed(2)}" r="${h.toFixed(2)}" fill="#fffaf0" stroke="${INK}" stroke-width="${1.1 * k}"/>`).join("")
      + `<path d="M${x - r * 0.62} ${y - r * 0.4}q${r * 0.16} ${-r * 0.3} ${r * 0.45} ${-r * 0.38}" fill="none" stroke="#ffffffa0" stroke-width="${1.5 * k}" stroke-linecap="round"/>`;
  }
  if (t === "dot") return `<circle cx="${x}" cy="${y}" r="${r * 0.62}" fill="${C.red}" ${S2}/><circle cx="${x - r * 0.2}" cy="${y - r * 0.22}" r="${r * 0.16}" fill="#ffffff90"/>`;
  if (t === "star-sticker" || t === "heart-sticker") { // a die-cut sticker: a white edge and a soft shadow
    const sh = t === "star-sticker" ? "star" : "heart", [fill] = SHAPE[sh];
    return `<path d="${shapePath(sh, x + 1.2 * k, y + 1.8 * k, r * 1.12)}" fill="#2b124822"/>`
      + `<path d="${shapePath(sh, x, y, r * 1.12)}" fill="#ffffff" stroke="#d8d0c4" stroke-width="${1 * k}" stroke-linejoin="round"/>`
      + `<path d="${shapePath(sh, x, y, r * 0.86)}" fill="${fill}" ${S2} stroke-width="${1.6 * k}"/>`
      + `<path d="M${x - r * 0.42} ${y - r * 0.2}q${r * 0.1} ${-r * 0.3} ${r * 0.36} ${-r * 0.36}" fill="none" stroke="#ffffffc0" stroke-width="${1.5 * k}" stroke-linecap="round"/>`;
  }
  const [fill, dark] = SHAPE[t];
  return `<path d="${shapePath(t, x, y, r)}" fill="${fill}" ${S2}/><path d="${shapePath(t, x + r * 0.08, y + r * 0.1, r * 0.62)}" fill="${dark}" opacity=".22"/>`
    + `<path d="M${x - r * 0.45} ${y - r * 0.25}q${r * 0.12} ${-r * 0.28} ${r * 0.38} ${-r * 0.34}" fill="none" stroke="#ffffffb0" stroke-width="${1.5 * k}" stroke-linecap="round"/>`;
}

const NAME: Record<Thing, [string, string]> = {
  lantern: ["lantern", "lanterns"], coin: ["coin", "coins"], mooncake: ["mooncake", "mooncakes"], circle: ["circle", "circles"], square: ["square", "squares"],
  triangle: ["triangle", "triangles"], star: ["star", "stars"], heart: ["heart", "hearts"], "star-sticker": ["star sticker", "star stickers"],
  "heart-sticker": ["heart sticker", "heart stickers"], dot: ["dot", "dots"], plate: ["plate", "plates"],
  button2: ["button with 2 holes", "buttons with 2 holes"], button4: ["button with 4 holes", "buttons with 4 holes"],
};
/** "2 coins and 1 mooncake" (the picture's description for screen readers). */
function label(things: Thing[]): string {
  if (!things.length) return "Nothing";
  const kinds = [...new Set(things)];
  return kinds.map((t) => { const n = things.filter((x) => x === t).length; return `${n} ${NAME[t][n === 1 ? 0 : 1]}`; }).join(" and ");
}

/** A small seeded random (mulberry32): the same scattered places every time a picture is drawn. */
const rand = (seed: number) => () => {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
/** The dots of a die for 1 to 6 (0: none), on a 3 × 3 grid. */
const DICE: Record<number, [number, number][]> = {
  0: [], 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [2, 0], [0, 2], [2, 2]], 5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], 6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]],
};

/** Things on a card, a sticker sheet or a dot card: in rows, or scattered (never touching). */
function group(rows: Thing[][], bg: "card" | "sheet" | "dots", scatter?: number, ring = false): string {
  const all = rows.flat(), cell = 46;
  let W: number, H: number, places: [number, number][];
  if (ring) { // in a ring: evenly round a circle, the first at the top
    W = 220; H = 210;
    const R = all.length <= 5 ? 62 : 76;
    places = all.map((_, i) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / all.length; return [W / 2 + R * Math.cos(a), H / 2 + R * Math.sin(a)]; });
  } else if (bg === "dots" && scatter === undefined && all.length <= 6) { // a dot card: the dots as on a die
    W = 150; H = 150;
    places = DICE[all.length].map(([c, r]) => [32 + c * 43, 32 + r * 43]);
  } else if (scatter !== undefined) { // scattered: each thing in its own cell of a grid (3 × 2 up to 4 things, else 4 × 2 or 4 × 3), off its center
    const [gc, gr] = all.length <= 4 ? [3, 2] : all.length <= 6 ? [4, 2] : all.length <= 15 ? [5, 3] : [6, 4]; // 6 × 4: Grade 1 data, up to 24 things
    const rnd = rand(scatter), spots = Array.from({ length: gc * gr }, (_, i) => i);
    for (let i = spots.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [spots[i], spots[j]] = [spots[j], spots[i]]; }
    W = gc * 56 + 16; H = gr * 54 + 16;
    places = all.map((_, i) => [8 + (spots[i] % gc) * 56 + 28 + (rnd() - 0.5) * 14, 8 + Math.floor(spots[i] / gc) * 54 + 28 + (rnd() - 0.5) * 10]);
  } else { // in rows, each row centered
    const most = Math.max(5, ...rows.map((r) => r.length)); // the same card for 1 to 5 things: their sizes never differ
    W = most * cell + 20; H = rows.length * 52 + 18;
    places = rows.flatMap((r, ri) => r.map((_, i) => [W / 2 + (i - (r.length - 1) / 2) * cell, 9 + ri * 52 + 28] as [number, number]));
  }
  // a plain card is drawn with class "bgc": inside an answer button the button itself is the card (quiz.css)
  let s = defs + `<rect${bg === "card" ? ' class="bgc"' : ""} x="2" y="5" width="${W}" height="${H}" rx="10" fill="#2b124826"/>`;
  if (bg === "sheet") // a sticker sheet: paper with a dashed cut line and a turned-up corner
    s += `<rect x="0" y="0" width="${W}" height="${H}" rx="6" fill="#f4f7fb" ${S}/><rect x="6" y="6" width="${W - 12}" height="${H - 12}" rx="4" fill="none" stroke="#b9c3d6" stroke-width="1.2" stroke-dasharray="4 3"/>`
      + `<path d="M${W - 16} ${H}l16 -16v12a4 4 0 0 1 -4 4z" fill="#dde4ee" ${S2} stroke-width="1.4"/>`;
  else if (bg === "dots") s += `<rect x="0" y="0" width="${W}" height="${H}" rx="14" fill="${C.white}" ${S}/><rect x="5" y="5" width="${W - 10}" height="${H - 10}" rx="10" fill="none" stroke="#e8dcc4" stroke-width="1.4"/>`;
  else s += `<rect class="bgc" x="0" y="0" width="${W}" height="${H}" rx="10" fill="#fffaf0" ${S}/><path class="bgc" d="M10 ${H - 7}H${W - 10}" stroke="#eadfca" stroke-width="1.4" stroke-linecap="round"/>`;
  if (ring) s += `<circle cx="${W / 2}" cy="${H / 2}" r="${all.length <= 5 ? 62 : 76}" fill="none" stroke="#eadfca" stroke-width="1.4" stroke-dasharray="3 5"/>`;
  all.forEach((t, i) => { const [x, y] = places[i]; s += thing(t, x, y, t === "lantern" ? 0.9 : bg === "dots" ? 1.25 : ring && all.length > 7 ? 0.95 : 1.15, i); });
  return `<svg class="art qz-count" viewBox="-2 -2 ${W + 6} ${H + 9}" role="img" aria-label="${label(all)}${bg === "sheet" ? " on a sticker sheet" : ring ? " in a ring" : ""}.">${s}</svg>`;
}

const CUBE: Record<CubeColor, [string, string, string]> = {
  red: [C.red, "#ee7a6f", "#a8322b"], blue: ["#4a7fd0", "#7aa6e6", "#2f5a9e"], yellow: [C.yellow, "#f8dc7a", "#c99a1c"], green: ["#5aa845", "#8acb6e", "#3f7a2c"],
};
/** One connecting cube, its front face at (x, y), seen a little from above and the right. */
function cube(c: CubeColor, x: number, y: number, top: boolean, side: boolean): string {
  const w = 26, d = 7, [f, hi, lo] = CUBE[c];
  return (top ? `<path d="M${x} ${y}l${d} ${-d}h${w}l${-d} ${d}z" fill="${hi}" ${S2} stroke-width="1.6"/>`
    + `<rect x="${x + 8}" y="${y - 7.5}" width="${w - 12}" height="6" rx="2" fill="${f}" ${S2} stroke-width="1.3"/>` : "")
    + (side ? `<path d="M${x + w} ${y}l${d} ${-d}v${w}l${-d} ${d}z" fill="${lo}" ${S2} stroke-width="1.6"/>` : "")
    + `<rect x="${x}" y="${y}" width="${w}" height="${w}" rx="2" fill="${f}" ${S2}/>`
    + `<rect x="${x + 7}" y="${y + 7}" width="${w - 14}" height="${w - 14}" rx="2" fill="none" stroke="${lo}" stroke-width="1.2" opacity=".7"/>`
    + `<path d="M${x + 3.5} ${y + 5}v${w - 12}" stroke="#ffffff70" stroke-width="1.6" stroke-linecap="round"/>`;
}
/** Towers of connecting cubes standing side by side, or one train lying across. */
function cubes(towers: CubeColor[][], across = false, slots = 5): string {
  const w = 26;
  let W: number, H: number, s = "";
  if (across && towers.length > 1) { // trains one above the other, each from the left
    W = slots * w + 46; H = towers.length * 50 + 24;
    towers.forEach((t, ti) => { for (let i = t.length - 1; i >= 0; i--) s += cube(t[i], 23 + i * w, 22 + ti * 50, true, i === t.length - 1); });
  } else if (across) {
    const row = towers.flat();
    W = Math.max(slots, row.length) * w + 46; H = 74;
    const x0 = (W - row.length * w) / 2;
    // drawn from the right so each cube's side hides behind the next one
    for (let i = row.length - 1; i >= 0; i--) s += cube(row[i], x0 + i * w, 30, true, i === row.length - 1);
  } else {
    const tall = Math.max(5, ...towers.map((t) => t.length)); // the same height for every tower picture: cubes never change size
    W = Math.max(150, towers.length * 70 + 30); H = tall * w + 40;
    towers.forEach((t, ti) => {
      const x = W / 2 + (ti - (towers.length - 1) / 2) * 70 - w / 2 - 3;
      for (let i = 0; i < t.length; i++) s += cube(t[i], x, H - 12 - (i + 1) * w, i === t.length - 1, true);
    });
  }
  const n = towers.flat().length, many = towers.length > 1;
  return `<svg class="art qz-count" viewBox="-2 -2 ${W + 6} ${H + 9}" role="img" aria-label="${many ? `${towers.length} ${across ? "trains" : "towers"} of cubes: ${towers.map((t) => t.length).join(" and ")}` : `${n} ${n === 1 ? "cube" : "cubes"}`}.">`
    + `<rect class="bgc" x="2" y="5" width="${W}" height="${H}" rx="10" fill="#2b124826"/><rect class="bgc" x="0" y="0" width="${W}" height="${H}" rx="10" fill="#fffaf0" ${S}/>`
    + `<path d="M12 ${H - 11}H${W - 12}" stroke="#d8c8a8" stroke-width="2" stroke-linecap="round"/>${s}</svg>`;
}

/** A wooden box (seen from the front, open at the top) holding `n` lanterns, 0 to 5, their lit tops above its front. */
function box(n: number): string {
  const W = 200, H = 124, gap = Math.min(38, 160 / Math.max(n, 1));
  let s = defs + `<rect class="bgc" x="2" y="5" width="${W}" height="${H}" rx="10" fill="#2b124826"/><rect class="bgc" x="0" y="0" width="${W}" height="${H}" rx="10" fill="#fffaf0" ${S}/>`;
  // the box's back wall, the lanterns standing inside, then the low front wall
  s += `<rect x="18" y="30" width="164" height="80" rx="4" fill="${WOOD_LO}" ${S2}/><path d="M24 36H176" stroke="#00000022" stroke-width="3"/>`;
  for (let i = 0; i < n; i++) s += litLantern(100 + (i - (n - 1) / 2) * gap, 30, i, "red", 1.2);
  s += `<rect x="14" y="88" width="172" height="26" rx="4" fill="${WOOD}" ${S}/>`
    + `<path d="M20 101H180" stroke="${WOOD_LO}" stroke-width="1.4" opacity=".6"/><path d="M20 92H180" stroke="${WOOD_HI}" stroke-width="1.6" stroke-linecap="round"/>`
    + [[22, 96], [178, 96], [22, 108], [178, 108]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="${C.gold}" stroke="${INK}" stroke-width=".9"/>`).join("");
  return `<svg class="art qz-count" viewBox="-2 -2 ${W + 6} ${H + 9}" role="img" aria-label="A box with ${n === 0 ? "no lanterns" : `${n} ${n === 1 ? "lantern" : "lanterns"}`}.">${s}</svg>`;
}

/** Two rows to compare: lined up and joined by dotted lines (matching), or spaced differently (counting). */
function pair(top: Thing[], bottom: Thing[], match: boolean): string {
  const most = Math.max(5, top.length, bottom.length), cell = most > 5 ? 44 : 50, W = most * cell + 30, H = 132, y1 = 38, y2 = 98; // up to 10 in a row
  let s = defs + `<rect class="bgc" x="2" y="5" width="${W}" height="${H}" rx="10" fill="#2b124826"/><rect class="bgc" x="0" y="0" width="${W}" height="${H}" rx="10" fill="#fffaf0" ${S}/>`
    + `<path d="M12 ${H / 2}H${W - 12}" stroke="#eadfca" stroke-width="1.2" stroke-dasharray="2 5" stroke-linecap="round"/>`;
  // matching: both rows start at the left, one column each; counting: the bottom row is spread wider or closer
  const xs = (n: number, row: 0 | 1) => {
    if (match) return Array.from({ length: n }, (_, i) => 15 + cell / 2 + i * cell);
    const gap = Math.min(row === 0 ? 42 : 54, (W - 56) / Math.max(n - 1, 1)), w = (n - 1) * gap;
    const lo = 28 - (W / 2 - w / 2), hi = W - 28 - (W / 2 + w / 2);
    const shift = Math.min(hi, Math.max(lo, row === 0 ? -12 : 12)); // off center, never off the card
    return Array.from({ length: n }, (_, i) => W / 2 - w / 2 + i * gap + shift);
  };
  const a = xs(top.length, 0), b = xs(bottom.length, 1);
  if (match) for (let i = 0; i < Math.min(top.length, bottom.length); i++) s += `<path d="M${a[i]} ${y1 + 18}V${y2 - 18}" stroke="${INK}" stroke-width="1.6" stroke-dasharray="3 4" stroke-linecap="round" opacity=".55"/>`;
  top.forEach((t, i) => (s += thing(t, a[i], y1, 1.1, i)));
  bottom.forEach((t, i) => (s += thing(t, b[i], y2, 1.1, i + 5)));
  return `<svg class="art qz-count" viewBox="-2 -2 ${W + 6} ${H + 9}" role="img" aria-label="Top row: ${label(top)}. Bottom row: ${label(bottom)}.">${s}</svg>`;
}

/** One thing alone on a small card (big or small). */
function one(t: Thing, big = true): string {
  const W = 120, H = 120;
  return `<svg class="art qz-count" viewBox="-2 -2 ${W + 6} ${H + 9}" role="img" aria-label="A ${big ? "big" : "small"} ${NAME[t][0]}.">${defs}`
    + `<rect class="bgc" x="2" y="5" width="${W}" height="${H}" rx="10" fill="#2b124826"/><rect class="bgc" x="0" y="0" width="${W}" height="${H}" rx="10" fill="#fffaf0" ${S}/>`
    + thing(t, W / 2, t === "lantern" ? H / 2 + 6 : H / 2, big ? 2 : 1.1) + `</svg>`;
}

/** A Venn diagram: the left ring holds the stars, the right ring the big shapes; a big star is in both. */
export const vennWhere = (it: { t: Thing; big: boolean }) => (it.t === "star" ? (it.big ? "both" : "left") : it.big ? "right" : "out");
function venn(items: { t: Thing; big: boolean }[]): string {
  const W = 320, H = 210, L = [120, 105], R = [200, 105], r = 84;
  const spots: Record<string, [number, number][]> = {
    left: [[78, 72], [70, 138], [98, 106]], both: [[160, 70], [160, 140], [160, 105]], right: [[242, 72], [250, 138], [222, 106]], out: [[22, 22], [298, 22], [22, 188], [298, 188]],
  };
  const used: Record<string, number> = { left: 0, both: 0, right: 0, out: 0 };
  let s = defs + `<rect class="bgc" x="2" y="5" width="${W}" height="${H}" rx="10" fill="#2b124826"/><rect class="bgc" x="0" y="0" width="${W}" height="${H}" rx="10" fill="#fffaf0" ${S}/>`
    + `<circle cx="${L[0]}" cy="${L[1]}" r="${r}" fill="#f2c23014" stroke="#c99a1c" stroke-width="2.4"/><circle cx="${R[0]}" cy="${R[1]}" r="${r}" fill="#5b8fd914" stroke="#3d6db3" stroke-width="2.4"/>`;
  items.forEach((it, i) => { const w = vennWhere(it), [x, y] = spots[w][used[w]++]; s += thing(it.t, x, y, it.big ? 1.25 : 0.72, i); });
  return `<svg class="art qz-count" viewBox="-2 -2 ${W + 6} ${H + 9}" role="img" aria-label="Two rings: the left ring for stars, the right ring for big shapes.">${s}</svg>`;
}

/** A picture graph: one row per kind, its picture at the start, then one picture per thing, lined up in columns. */
function graph(rows: [Thing, number][], key = false): string {
  const cols = Math.max(6, ...rows.map(([, n]) => n)), cw = 40, lw = 58, W = lw + cols * cw + 16, H = rows.length * 50 + 16 + (key ? 34 : 0);
  let s = defs + `<rect class="bgc" x="2" y="5" width="${W}" height="${H}" rx="10" fill="#2b124826"/><rect class="bgc" x="0" y="0" width="${W}" height="${H}" rx="10" fill="#fffaf0" ${S}/>`;
  rows.forEach(([t, n], ri) => {
    const y = 8 + ri * 50;
    s += `<rect x="8" y="${y}" width="${lw - 6}" height="44" rx="6" fill="#f2e6c8" stroke="${INK}" stroke-width="1.4"/>` + thing(t, 8 + (lw - 6) / 2, y + 22, 0.95, ri * 20);
    for (let c = 0; c < cols; c++) s += `<rect x="${lw + 8 + c * cw}" y="${y}" width="${cw - 2}" height="44" rx="4" fill="none" stroke="#d8c8a8" stroke-width="1.2"/>`;
    for (let c = 0; c < n; c++) s += thing(t, lw + 8 + c * cw + (cw - 2) / 2, y + 22, 0.82, ri * 20 + c + 1);
  });
  // Grade 2 Topic 15: the key under the graph (each picture is one vote)
  if (key) s += `<text x="${W / 2}" y="${H - 12}" text-anchor="middle" font-size="19" font-weight="600" fill="${INK}">Key: each picture = 1 vote</text>`;
  return `<svg class="art qz-count" viewBox="-2 -2 ${W + 6} ${H + 9}" role="img" aria-label="A picture graph${key ? ", each picture 1 vote" : ""}: ${rows.map(([t, n]) => `${n} ${NAME[t][n === 1 ? 0 : 1]}`).join(", ")}.">${s}</svg>`;
}

/** A scaled picture graph (Grade 3 Topic 7): one row per kind, its word at the start, then one picture for every `key`
 * (a half picture for half of `key`), the key under the graph; `ask`: that row shows a red question mark; `keyHide`:
 * the key's number is a red question mark. */
function pgraph(rows: [string, number][], key: number, t: Thing, ask = -1, keyHide = false): string {
  // flat and wide (it shrinks least on a phone held sideways and as one of four answers): short rows, the key at the right
  const pics = rows.map(([, v]) => v / key), cols = Math.max(6, ...pics.map((p) => Math.ceil(p))), cw = 34, rh = 38, lw = Math.max(...rows.map(([l]) => l.length)) * 12.5 + 18;
  const x0 = lw + 8, kx = x0 + cols * cw + 14, W = kx + 104, H = rows.length * rh + 12;
  let s = defs + `<rect class="bgc" x="2" y="5" width="${W}" height="${H}" rx="10" fill="#2b124826"/><rect class="bgc" x="0" y="0" width="${W}" height="${H}" rx="10" fill="#fffaf0" ${S}/>`;
  rows.forEach(([l], ri) => {
    const y = 6 + ri * rh;
    s += `<rect x="8" y="${y}" width="${lw - 6}" height="${rh - 4}" rx="6" fill="#f2e6c8" stroke="${INK}" stroke-width="1.4"/><text x="${8 + (lw - 6) / 2}" y="${y + 25}" text-anchor="middle" font-size="22" font-weight="700" fill="${INK}">${l}</text>`
      + `<rect x="${x0}" y="${y}" width="${cols * cw}" height="${rh - 4}" rx="4" fill="none" stroke="#d8c8a8" stroke-width="1.2"/>`;
    if (ri === ask) { s += `<rect x="${x0 + 4}" y="${y + 2}" width="30" height="30" rx="5" fill="#ffffff" stroke="#b0453a" stroke-width="2.4"/><text x="${x0 + 19}" y="${y + 27}" text-anchor="middle" font-size="25" font-weight="700" fill="#b0453a">?</text>`; return; }
    const p = pics[ri], whole = Math.floor(p);
    for (let c = 0; c < whole; c++) s += thing(t, x0 + c * cw + cw / 2, y + 17, 0.72, ri * 20 + c + 1);
    if (p > whole) { // half a picture: its left half only
      const cx = x0 + whole * cw + cw / 2, id = `qzHalf${Math.round(cx)}_${Math.round(y)}`;
      s += `<clipPath id="${id}"><rect x="${cx - 17}" y="${y}" width="17" height="${rh}"/></clipPath><g clip-path="url(#${id})">${thing(t, cx, y + 17, 0.72, ri * 20 + whole + 1)}</g>`;
    }
  });
  const ky = H / 2;
  s += `<rect x="${kx - 6}" y="${ky - 34}" width="102" height="68" rx="6" fill="#fff6dc" stroke="#d8c8a8" stroke-width="1.2"/><text x="${kx + 45}" y="${ky - 10}" text-anchor="middle" font-size="20" font-weight="600" fill="${INK}">Key</text>` + thing(t, kx + 18, ky + 14, 0.72, 99)
    + `<text x="${kx + 36}" y="${ky + 22}" text-anchor="start" font-size="23" font-weight="700" fill="${keyHide ? "#b0453a" : INK}">= ${keyHide ? "?" : key}</text>`;
  return `<svg class="art qz-count" viewBox="-2 -2 ${W + 6} ${H + 9}" role="img" aria-label="A picture graph, each picture ${keyHide ? "? (the key is hidden)" : key}: ${rows.map(([l, v], i) => `${l} ${i === ask ? "?" : `${v / key} pictures`}`).join(", ")}.">${s}</svg>`;
}

/** A tally chart (Grade 1): one row per kind, its picture at the start, then its tally marks (four strokes and a fifth
 * across them for each 5); `numbers`: the number instead of the marks (a table); `hide`: that row shows "?". */
function tally(rows: [Thing, number][], numbers = false, hide = -1): string {
  const lw = 58, mw = numbers ? 70 : 150, W = lw + mw + 16, H = rows.length * 50 + 16;
  let s = defs + `<rect class="bgc" x="2" y="5" width="${W}" height="${H}" rx="10" fill="#2b124826"/><rect class="bgc" x="0" y="0" width="${W}" height="${H}" rx="10" fill="#fffaf0" ${S}/>`;
  rows.forEach(([t, n], ri) => {
    const y = 8 + ri * 50, x0 = lw + 8;
    s += `<rect x="8" y="${y}" width="${lw - 6}" height="44" rx="6" fill="#f2e6c8" stroke="${INK}" stroke-width="1.4"/>` + thing(t, 8 + (lw - 6) / 2, y + 22, 0.95, ri * 20)
      + `<rect x="${x0}" y="${y}" width="${mw}" height="44" rx="4" fill="none" stroke="#d8c8a8" stroke-width="1.2"/>`;
    if (ri === hide) s += `<text x="${x0 + mw / 2}" y="${y + 31}" text-anchor="middle" font-size="26" font-weight="700" fill="#b0453a">?</text>`;
    else if (numbers) s += `<text x="${x0 + mw / 2}" y="${y + 31}" text-anchor="middle" font-size="26" font-weight="700" fill="${INK}">${n}</text>`;
    else for (let k = 0; k < n; k++) {
      const g = Math.floor(k / 5), i = k % 5, gx = x0 + 14 + g * 46;
      s += i < 4 ? `<path d="M${gx + i * 8} ${y + 9}V${y + 35}" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`
        : `<path d="M${gx - 5} ${y + 31}L${gx + 29} ${y + 13}" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`;
    }
  });
  return `<svg class="art qz-count" viewBox="-2 -2 ${W + 6} ${H + 9}" role="img" aria-label="A ${numbers ? "table" : "tally chart"}: ${rows.map(([t, n], i) => `${i === hide ? "?" : n} ${NAME[t][n === 1 ? 0 : 1]}`).join(", ")}.">${s}</svg>`;
}

/** An addition picture: two groups side by side with a plus sign between them (each group up to 6 things in rows of 3,
 * more in two rows of smaller things, so that they stay in their tray). */
function sum(a: Thing[], b: Thing[]): string {
  const pw = 150, ph = 116, gap = 36, W = 2 * pw + gap, H = ph;
  let s = defs + `<rect class="bgc" x="2" y="5" width="${W}" height="${H}" rx="10" fill="#2b124826"/><rect class="bgc" x="0" y="0" width="${W}" height="${H}" rx="10" fill="#fffaf0" ${S}/>`;
  const side = (list: Thing[], x0: number, i0: number) => {
    let t = `<rect x="${x0 + 6}" y="8" width="${pw - 12}" height="${ph - 16}" rx="8" fill="#f2e6c8" stroke="#d8c8a8" stroke-width="1.4"/>`;
    const top = list.length > 6 ? Math.ceil(list.length / 2) : Math.min(3, list.length), sp = top > 3 ? 126 / top : 42;
    list.forEach((th, i) => {
      const row = i < top ? 0 : 1, n = row === 0 ? top : list.length - top, k = row === 0 ? i : i - top;
      const x = x0 + pw / 2 + (k - (n - 1) / 2) * sp, y = list.length <= 3 ? ph / 2 : row === 0 ? 38 : 80;
      t += thing(th, x, y, (0.95 * sp) / 42, i0 + i);
    });
    return t;
  };
  s += side(a, 0, 0) + side(b, pw + gap, 10);
  s += `<path d="M${pw + gap / 2 - 9} ${H / 2}h18M${pw + gap / 2} ${H / 2 - 9}v18" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`;
  return `<svg class="art qz-count" viewBox="-2 -2 ${W + 6} ${H + 9}" role="img" aria-label="${label(a)}, plus ${label(b)}.">${s}</svg>`;
}

/** Taking away (Topic 7): n things in rows of 5 (always room for two rows, so the pictures of one question match; four
 * rows from 11 to 20, Grade 1), the last k crossed out. */
function away(t: Thing, n: number, k: number): string {
  const cell = 46, W = 5 * cell + 20, H = (n > 10 ? 4 : 2) * 52 + 18; // room for two rows (up to 10) or four (up to 20)
  let s = defs + `<rect class="bgc" x="2" y="5" width="${W}" height="${H}" rx="10" fill="#2b124826"/><rect class="bgc" x="0" y="0" width="${W}" height="${H}" rx="10" fill="#fffaf0" ${S}/>`;
  for (let i = 0; i < n; i++) {
    // one row sits in the middle of the card; two rows fill it
    const row = Math.floor(i / 5), inRow = Math.min(5, n - row * 5), x = W / 2 + ((i % 5) - (inRow - 1) / 2) * cell, y = n <= 5 ? H / 2 : 9 + row * 52 + 28;
    s += thing(t, x, y, t === "lantern" ? 1.15 : 1.05, i);
    if (i >= n - k) s += `<circle cx="${x}" cy="${y}" r="18" fill="#fffaf0" opacity=".45"/><path d="M${x - 14} ${y - 14}L${x + 14} ${y + 14}M${x + 14} ${y - 14}L${x - 14} ${y + 14}" stroke="#c0392b" stroke-width="4.2" stroke-linecap="round"/>`;
  }
  return `<svg class="art qz-count" viewBox="-2 -2 ${W + 6} ${H + 9}" role="img" aria-label="${label(Array(n).fill(t))}, ${k} crossed out.">${s}</svg>`;
}

/** A cube train with k cubes taken off: the train of n − k, an arrow, then the k cubes set apart. */
function trainAway(n: number, k: number, c: CubeColor): string {
  const w = 26, gap = 40, keep = n - k, W = 10 * w + gap + 46, H = 74, x0 = (W - (n * w + gap)) / 2;
  let s = "";
  for (let i = k - 1; i >= 0; i--) s += cube(c, x0 + keep * w + gap + i * w, 34, true, i === k - 1);
  for (let i = keep - 1; i >= 0; i--) s += cube(c, x0 + i * w, 30, true, i === keep - 1);
  const ax = x0 + keep * w + 9;
  s += `<path d="M${ax} 22h${gap - 16}m-6 -5l6 5l-6 5" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
  return `<svg class="art qz-count" viewBox="-2 -2 ${W + 6} ${H + 9}" role="img" aria-label="A train of ${n} cubes: ${k} taken off, ${keep} left.">`
    + `<rect class="bgc" x="2" y="5" width="${W}" height="${H}" rx="10" fill="#2b124826"/><rect class="bgc" x="0" y="0" width="${W}" height="${H}" rx="10" fill="#fffaf0" ${S}/>`
    + `<path d="M12 ${H - 11}H${W - 12}" stroke="#d8c8a8" stroke-width="2" stroke-linecap="round"/>${s}</svg>`;
}

/** A number chart: 1 to 20 in two rows of 10 on a paper card; hidden numbers are empty boxes, marked ones shaded gold.
 * `from` (Grade 1): only the rows from `from` (a number that starts a row) to `to`; `ask`: the box of the question, with a
 * red question mark. */
function chart(hide: number[], mark: number[], to = 20, from = 1, ask?: number): string {
  const rows = (to - from + 1) / 10, cw = from > 1 ? 34 : 30, ch = to > 50 && from === 1 ? 30 : 34, W = 10 * cw + 20, H = rows * ch + 20, fs = from > 1 ? 13 : to === 100 ? 12.5 : 14;
  let s = `<rect class="bgc" x="2" y="5" width="${W}" height="${H}" rx="10" fill="#2b124826"/><rect class="bgc" x="0" y="0" width="${W}" height="${H}" rx="10" fill="#fffaf0" ${S}/>`;
  for (let n = from; n <= to; n++) {
    const x = 10 + ((n - from) % 10) * cw, y = 10 + Math.floor((n - from) / 10) * ch, hidden = hide.includes(n) || n === ask, marked = mark.includes(n);
    s += `<rect x="${x + 1}" y="${y + 1}" width="${cw - 2}" height="${ch - 2}" rx="3" fill="${hidden ? "#ffffff" : marked ? "#f6d55c" : "#f6ecd6"}" stroke="${n === ask ? C.red : hidden ? INK : "#c9b48a"}" stroke-width="${n === ask ? 2.2 : hidden ? 1.6 : 1.1}"${hidden && n !== ask ? ' stroke-dasharray="3 2.5"' : ""}/>`;
    if (n === ask) s += `<text x="${x + cw / 2}" y="${y + ch / 2 + 6}" text-anchor="middle" font-size="18" font-weight="800" fill="${C.red}">?</text>`;
    else if (!hidden) s += `<text x="${x + cw / 2}" y="${y + ch / 2 + 5}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="${INK}">${n}</text>`;
  }
  const empty = hide.filter((n) => n !== ask).length;
  const said = [empty ? `${empty === 1 ? "one box is" : `${empty} boxes are`} empty` : "", mark.length ? `${mark.length === 1 ? "one number is" : `${mark.length} numbers are`} shaded` : "", ask ? "one box has a question mark" : ""].filter(Boolean).join(", ");
  return `<svg class="art qz-count" viewBox="-2 -2 ${W + 6} ${H + 9}" role="img" aria-label="${from > 1 ? `Part of a number chart, from ${from} to ${to}` : `A number chart from 1 to ${to}`}${said ? `: ${said}` : ""}.">${s}</svg>`;
}

/** Base-ten blocks: rods of 10 small cubes standing side by side, then the single cubes in two columns. `away` (Grade 1
 * Topic 11: taking away tens): the last rods are faded and crossed out with a red slash each; `awayOnes` (Grade 2 Topic 5:
 * taking away tens and ones) the last single cubes too. `broke` (Grade 2 Topic 6: regrouping): that many rods more, each
 * broken into 10 single cubes (two columns of 5 inside a dashed outline, between the rods and the single cubes); cubes
 * taken away come from the single cubes first, then from the broken rod. */
function blocks(tens: number, ones: number, slots?: number, away = 0, awayOnes = 0, broke = 0): string {
  const c = 12, d = 4, rw = 22, gw = 2 * c + d + 22, H = 10 * c + 44, room = slots ?? tens, W = Math.max(room, tens) * rw + broke * gw + (ones || slots !== undefined ? 70 : 24) + 16;
  const [f, hi, lo] = CUBE.blue;
  const small = (x: number, y: number, top: boolean) => (top ? `<path d="M${x} ${y}l${d} ${-d}h${c}l${-d} ${d}z" fill="${hi}" ${S2} stroke-width="1.2"/>` : "")
    + `<path d="M${x + c} ${y}l${d} ${-d}v${c}l${-d} ${d}z" fill="${lo}" ${S2} stroke-width="1.2"/><rect x="${x}" y="${y}" width="${c}" height="${c}" fill="${f}" ${S2} stroke-width="1.2"/>`;
  const cross = (x: number, y: number) => { const x0 = x - 3, y0 = y - d - 3, x1 = x0 + c + d + 6, y1 = y0 + c + d + 6; return `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="#fffaf0" opacity=".5"/><path d="M${x0} ${y1}L${x1} ${y0}" stroke="#c0392b" stroke-width="3" stroke-linecap="round"/>`; };
  let s = `<rect class="bgc" x="2" y="5" width="${W}" height="${H}" rx="10" fill="#2b124826"/><rect class="bgc" x="0" y="0" width="${W}" height="${H}" rx="10" fill="#fffaf0" ${S}/>`;
  for (let r = 0; r < tens; r++) for (let i = 9; i >= 0; i--) s += small(16 + r * rw, 22 + i * c, i === 0);
  for (let r = tens - away; r < tens; r++) {
    const x0 = 16 + r * rw - 2, x1 = x0 + c + d + 4, y0 = 22 - d - 2, y1 = 22 + 10 * c + 2;
    s += `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="#fffaf0" opacity=".5"/><path d="M${x0} ${y1}L${x1} ${y0}" stroke="#c0392b" stroke-width="3.6" stroke-linecap="round"/>`;
  }
  const bx = 16 + Math.max(room, tens) * rw + 6, ox = bx + broke * gw + 10, fromBroke = Math.max(0, awayOnes - ones);
  // each broken rod: its 10 cubes in two columns of 5, apart, inside a dashed outline (they were one ten)
  for (let g = 0; g < broke; g++) {
    const x = bx + g * gw;
    s += `<rect x="${x}" y="${22 - d - 7}" width="${gw - 2}" height="${10 * c + d + 14}" rx="7" fill="none" stroke="#8a7bb0" stroke-width="1.8" stroke-dasharray="5 4"/>`;
    for (let i = 0; i < 10; i++) s += small(x + 6 + (i % 2) * (c + 8), 22 + 10 * c - c - Math.floor(i / 2) * (2 * c + 1), true);
    if (g === broke - 1) for (let i = 10 - Math.min(10, fromBroke); i < 10; i++) s += cross(x + 6 + (i % 2) * (c + 8), 22 + 10 * c - c - Math.floor(i / 2) * (2 * c + 1));
  }
  // the single cubes apart from each other (two columns, from the bottom), so they never look like a rod
  for (let i = 0; i < ones; i++) s += small(ox + (i % 2) * (c + 14), 22 + 10 * c - c - Math.floor(i / 2) * (c + 13), true);
  for (let i = ones - Math.min(ones, awayOnes); i < ones; i++) s += cross(ox + (i % 2) * (c + 14), 22 + 10 * c - c - Math.floor(i / 2) * (c + 13));
  s += `<path d="M10 ${H - 11}H${W - 10}" stroke="#d8c8a8" stroke-width="2" stroke-linecap="round"/>`;
  return `<svg class="art qz-count" viewBox="-2 -2 ${W + 6} ${H + 9}" role="img" aria-label="${tens} ${tens === 1 ? "rod" : "rods"} of ten cubes${broke ? `, ${broke === 1 ? "1 rod" : `${broke} rods`} broken into 10 cubes` : ""} and ${ones} ${ones === 1 ? "cube" : "cubes"}${away ? `, ${away} ${away === 1 ? "rod" : "rods"} crossed out` : ""}${awayOnes ? `, ${awayOnes} ${awayOnes === 1 ? "cube" : "cubes"} crossed out` : ""}.">${s}</svg>`;
}

/** Two sets of base-ten blocks side by side (Grade 1: comparing with >, < and =), an empty box between them for the
 * symbol, or a plus sign (`plus`, Grade 1 Topic 10: adding). `a` is on the left and `b` on the right, each [rods, single
 * cubes]. */
function blocks2(a: [number, number], b: [number, number], plus = false): string {
  const c = 12, d = 4, rw = 22, H = 10 * c + 44, box = 40, gap = 22;
  const [f, hi, lo] = CUBE.blue;
  const small = (x: number, y: number, top: boolean) => (top ? `<path d="M${x} ${y}l${d} ${-d}h${c}l${-d} ${d}z" fill="${hi}" ${S2} stroke-width="1.2"/>` : "")
    + `<path d="M${x + c} ${y}l${d} ${-d}v${c}l${-d} ${d}z" fill="${lo}" ${S2} stroke-width="1.2"/><rect x="${x}" y="${y}" width="${c}" height="${c}" fill="${f}" ${S2} stroke-width="1.2"/>`;
  const width = ([t, o]: [number, number]) => t * rw + (o ? 16 + 2 * c + 14 : 0);
  /** One set of blocks from x0: the rods, then the single cubes apart in two columns (as in `blocks`). */
  const set = ([t, o]: [number, number], x0: number) => {
    let s = "";
    for (let r = 0; r < t; r++) for (let i = 9; i >= 0; i--) s += small(x0 + r * rw, 22 + i * c, i === 0);
    const ox = x0 + t * rw + 16;
    for (let i = 0; i < o; i++) s += small(ox + (i % 2) * (c + 14), 22 + 10 * c - c - Math.floor(i / 2) * (c + 13), true);
    return s;
  };
  const xb = 16 + width(a) + gap, xr = xb + box + gap, W = xr + width(b) + 16;
  let s = `<rect class="bgc" x="2" y="5" width="${W}" height="${H}" rx="10" fill="#2b124826"/><rect class="bgc" x="0" y="0" width="${W}" height="${H}" rx="10" fill="#fffaf0" ${S}/>`;
  s += set(a, 16) + set(b, xr);
  const my = 22 + 5 * c, mx = xb + box / 2;
  s += plus ? `<path d="M${mx - 13} ${my}H${mx + 13}M${mx} ${my - 13}V${my + 13}" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`
    : `<rect x="${xb}" y="${my - box / 2}" width="${box}" height="${box}" rx="6" fill="#ffffff" stroke="${INK}" stroke-width="1.8" stroke-dasharray="3 2.5"/>`;
  s += `<path d="M10 ${H - 11}H${W - 10}" stroke="#d8c8a8" stroke-width="2" stroke-linecap="round"/>`;
  const say = ([t, o]: [number, number]) => `${t} ${t === 1 ? "rod" : "rods"} and ${o} ${o === 1 ? "cube" : "cubes"}`;
  return `<svg class="art qz-count" viewBox="-2 -2 ${W + 6} ${H + 9}" role="img" aria-label="Two sets of blocks ${plus ? "to add, with a plus sign" : "with an empty box"} between them. Left: ${say(a)}. Right: ${say(b)}.">${s}</svg>`;
}

/** Things in rows of ten, each row on a soft strip (counted by tens, then by ones). `counts` (Grade 1): how many things
 * each row holds, so a row that is not full can be anywhere. */
function tenRows(t: Thing, n: number, rows = Math.max(1, Math.ceil(n / 10)), counts?: number[]): string {
  const per = counts ?? Array.from({ length: rows }, (_, r) => Math.max(0, Math.min(10, n - 10 * r))), cell = 27, rh = 31, W = 10 * cell + 36, H = per.length * rh + 22;
  let s = defs + `<rect class="bgc" x="2" y="5" width="${W}" height="${H}" rx="10" fill="#2b124826"/><rect class="bgc" x="0" y="0" width="${W}" height="${H}" rx="10" fill="#fffaf0" ${S}/>`;
  per.forEach((k, r) => {
    const y = 11 + r * rh;
    s += `<rect x="12" y="${y}" width="${W - 24}" height="${rh - 4}" rx="6" fill="#f2e6c8" opacity=".55"/>`;
    for (let i = 0; i < k; i++) s += thing(t, 18 + cell / 2 + i * cell, y + (rh - 4) / 2, 0.66, r * 10 + i);
  });
  return `<svg class="art qz-count" viewBox="-2 -2 ${W + 6} ${H + 9}" role="img" aria-label="${label(Array(n).fill(t))} in rows of ten.">${s}</svg>`;
}

/** Things in groups of 2, 5 or 10 (Grade 1: skip-counting), each group on its own soft card: 5 pairs, 2 fives or one ten
 * to a row. */
function skipGroups(t: Thing, size: 2 | 5 | 10, n: number): string {
  const cell = 27, gap = 12, per = 10 / size, gw = size * cell + 8, W = per * gw + (per - 1) * gap + 24, rows = Math.ceil(n / per), rh = 33, H = rows * rh + 20;
  let s = defs + `<rect class="bgc" x="2" y="5" width="${W}" height="${H}" rx="10" fill="#2b124826"/><rect class="bgc" x="0" y="0" width="${W}" height="${H}" rx="10" fill="#fffaf0" ${S}/>`;
  for (let g = 0; g < n; g++) {
    const x = 12 + (g % per) * (gw + gap), y = 10 + Math.floor(g / per) * rh;
    s += `<rect x="${x}" y="${y}" width="${gw}" height="${rh - 4}" rx="8" fill="#f2e6c8" stroke="#c9b48a" stroke-width="1.2"/>`;
    for (let i = 0; i < size; i++) s += thing(t, x + 4 + cell / 2 + i * cell, y + (rh - 4) / 2, 0.66, g * size + i);
  }
  return `<svg class="art qz-count" viewBox="-2 -2 ${W + 6} ${H + 9}" role="img" aria-label="${n} groups of ${size} ${NAME[t][1]}.">${s}</svg>`;
}

/** Things put in pairs (Grade 2, even and odd): each pair one above the other on a tile, the one left over alone. */
function pairs(t: Thing, n: number): string {
  const cell = 40, cols = Math.ceil(n / 2), W = Math.max(5, cols) * cell + 24, H = 2 * 46 + 26, x0 = W / 2 - (cols * cell) / 2;
  let s = defs + `<rect class="bgc" x="2" y="5" width="${W}" height="${H}" rx="10" fill="#2b124826"/><rect class="bgc" x="0" y="0" width="${W}" height="${H}" rx="10" fill="#fffaf0" ${S}/>`;
  for (let j = 0; j < cols; j++) {
    const x = x0 + j * cell + cell / 2;
    if (2 * j + 1 < n) s += `<rect x="${x - cell / 2 + 3}" y="9" width="${cell - 6}" height="${H - 18}" rx="9" fill="#f2e6c8" stroke="#c9b48a" stroke-width="1.3"/>`;
    s += thing(t, x, 13 + 23, 0.98, 2 * j);
    if (2 * j + 1 < n) s += thing(t, x, 13 + 46 + 23, 0.98, 2 * j + 1);
  }
  return `<svg class="art qz-count" viewBox="-2 -2 ${W + 6} ${H + 9}" role="img" aria-label="${n} ${NAME[t][n === 1 ? 0 : 1]} in pairs${n % 2 ? ", one left over" : ""}.">${s}</svg>`;
}

/** An array: `rows` rows of `cols` things in straight rows and columns (each row on a soft strip, so rows read first);
 * the last `cover` rows hidden under a paper card. */
/** Equal (or unequal) groups (Grade 2 Topic 16): each group on its own tray, the things in a small grid on it; `loose`
 * things lie in a row under the trays, in no group. Trays stand in one row up to 4, then in two rows; `wrap`: at most
 * that many trays in a row (answers in small boxes). */
function groups(t: Thing, sizes: number[], loose = 0, wrap = 0): string {
  const m = Math.max(1, ...sizes), gc = m <= 4 ? 2 : 3, gr = Math.ceil(m / gc), cell = 33, gw = gc * cell + 14, gh = gr * cell + 14, gap = 14;
  const k = sizes.length, per = wrap ? Math.min(k, wrap) : k <= 4 ? k : Math.ceil(k / 2), rows = Math.ceil(k / per), lw = Math.min(loose, 10) * cell;
  const W = Math.max(per * gw + (per - 1) * gap, lw, 4 * cell) + 28, H = rows * gh + (rows - 1) * gap + (loose ? cell + 16 : 0) + 24;
  let s = defs + `<rect class="bgc" x="2" y="5" width="${W}" height="${H}" rx="10" fill="#2b124826"/><rect class="bgc" x="0" y="0" width="${W}" height="${H}" rx="10" fill="#fffaf0" ${S}/>`;
  let n = 0;
  sizes.forEach((z, g) => {
    const r = Math.floor(g / per), inRow = r < rows - 1 ? per : k - per * (rows - 1), x0 = W / 2 - (inRow * gw + (inRow - 1) * gap) / 2 + (g % per) * (gw + gap), y0 = 12 + r * (gh + gap);
    s += `<rect x="${x0 + 2}" y="${y0 + 4}" width="${gw}" height="${gh}" rx="16" fill="#2b12481c"/><rect x="${x0}" y="${y0}" width="${gw}" height="${gh}" rx="16" fill="#f2e6c8" stroke="#b89c6a" stroke-width="1.6"/>`
      + `<rect x="${x0 + 5}" y="${y0 + 5}" width="${gw - 10}" height="${gh - 10}" rx="12" fill="none" stroke="#d9c69c" stroke-width="1.1"/>`;
    const zr = Math.ceil(z / gc);
    for (let i = 0; i < z; i++) {
      const rr = Math.floor(i / gc), inR = rr < zr - 1 ? gc : z - gc * (zr - 1), c = i % gc;
      s += thing(t, x0 + gw / 2 + (c - (inR - 1) / 2) * cell, y0 + gh / 2 + (rr - (zr - 1) / 2) * cell, 0.82, n++);
    }
  });
  if (loose) { const y = 12 + rows * gh + (rows - 1) * gap + 8 + cell / 2, x0 = W / 2 - lw / 2; for (let i = 0; i < loose; i++) s += thing(t, x0 + cell / 2 + i * cell, y, 0.82, n++); }
  const same = sizes.every((z) => z === sizes[0]);
  const label = `${k} ${k === 1 ? "group" : "groups"} of ${NAME[t][1]}${same ? `, ${sizes[0]} in each` : `: ${sizes.join(", ")}`}${loose ? `, and ${loose} in no group` : ""}.`;
  return `<svg class="art qz-count" viewBox="-2 -2 ${W + 6} ${H + 9}" role="img" aria-label="${label}">${s}</svg>`;
}
function array(t: Thing, rows: number, cols: number, cover = 0): string {
  const cell = 46, W = Math.max(4, cols) * cell + 28, H = rows * cell + 22, x0 = W / 2 - (cols * cell) / 2;
  let s = defs + `<rect class="bgc" x="2" y="5" width="${W}" height="${H}" rx="10" fill="#2b124826"/><rect class="bgc" x="0" y="0" width="${W}" height="${H}" rx="10" fill="#fffaf0" ${S}/>`;
  for (let r = 0; r < rows - cover; r++) {
    const y = 11 + r * cell;
    s += `<rect x="${x0 - 4}" y="${y + 3}" width="${cols * cell + 8}" height="${cell - 6}" rx="8" fill="#f2e6c8" opacity=".75"/>`;
    for (let c = 0; c < cols; c++) s += thing(t, x0 + c * cell + cell / 2, y + cell / 2, 1.08, r * cols + c);
  }
  if (cover) { // a paper card over the hidden rows, a little wider than them
    const y = 11 + (rows - cover) * cell;
    s += `<rect x="${x0 - 10}" y="${y + 4}" width="${cols * cell + 20}" height="${cover * cell - 2}" rx="7" fill="#2b124826"/><rect x="${x0 - 12}" y="${y}" width="${cols * cell + 20}" height="${cover * cell - 2}" rx="7" fill="#e9d9b6" ${S2}/>`
      + `<path d="M${x0 - 4} ${y + 9}H${x0 + cols * cell - 4}" stroke="#c9b48a" stroke-width="1.4" stroke-dasharray="5 4" stroke-linecap="round"/>`;
  }
  return `<svg class="art qz-count" viewBox="-2 -2 ${W + 6} ${H + 9}" role="img" aria-label="An array of ${NAME[t][1]}: ${rows} ${rows === 1 ? "row" : "rows"} of ${cols}${cover ? `, the last ${cover === 1 ? "row" : `${cover} rows`} under a card` : ""}.">${s}</svg>`;
}

/** A number line from `from` to `to`: a tick for each number (Grade 2 Topic 9: each `by`, 5, 10 or 100), the numbers of
 * `labels` written under their ticks, an empty box under the tick of `box` (none when it is off the line), a gold dot on
 * `dot` (Grade 1: the nearest ten). */
function line(from: number, to: number, labels: number[], box: number, dot?: number, by = 1): string {
  const step = by > 1 ? 40 : 34, W = ((to - from) / by) * step + 76, H = 92, y = 34, x = (n: number) => 38 + ((n - from) / by) * step;
  const fs = by > 1 ? Math.max(16, Math.round(W / 20)) : 16; // a long line shrinks on a phone: its labels grow with it
  let s = `<rect class="bgc" x="2" y="5" width="${W}" height="${H}" rx="10" fill="#2b124826"/><rect class="bgc" x="0" y="0" width="${W}" height="${H}" rx="10" fill="#fffaf0" ${S}/>`;
  s += `<path d="M14 ${y}H${W - 14}M22 ${y - 6}l-8 6l8 6M${W - 22} ${y - 6}l8 6l-8 6" fill="none" ${S2}/>`;
  for (let n = from; n <= to; n += by) {
    s += `<path d="M${x(n)} ${y - 8}V${y + 8}" ${S2}/>`;
    if (n === box) s += `<circle cx="${x(n)}" cy="${y}" r="5" fill="${C.gold}" ${S2} stroke-width="1.4"/><rect x="${x(n) - 14}" y="${y + 16}" width="28" height="26" rx="4" fill="#ffffff" stroke="${INK}" stroke-width="1.8" stroke-dasharray="3 2.5"/>`;
    else if (labels.includes(n)) s += `<text x="${x(n)}" y="${y + 35}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="${INK}">${n}</text>`;
    if (n === dot) s += `<circle cx="${x(n)}" cy="${y}" r="6.5" fill="${C.gold}" ${S2} stroke-width="1.6"/>`;
  }
  // Grade 3 Topic 8: a dot between two ticks (362 on a line counting by 10)
  if (dot !== undefined && (dot - from) % by !== 0) s += `<circle cx="${x(dot)}" cy="${y}" r="6.5" fill="${C.gold}" ${S2} stroke-width="1.6"/>`;
  return `<svg class="art qz-count" viewBox="-2 -2 ${W + 6} ${H + 9}" role="img" aria-label="A number line with the numbers ${labels.join(", ")}${dot !== undefined ? ` and a dot on ${dot}` : ""}${box >= from && box <= to ? " and an empty box" : ""}.">${s}</svg>`;
}

/** A number line from 0 to `to` (10 or 20), every number written, a gold dot on `start` and `n` jumps from it (arcs with
 * arrows), forward or back (Grade 1: counting on and counting back on a number line). */
function hops(start: number, n: number, back: boolean, to: number): string {
  const step = to > 10 ? 28 : 34, W = to * step + 76, H = 112, y = 72, x = (k: number) => 38 + k * step, d = back ? -1 : 1;
  let s = `<rect class="bgc" x="2" y="5" width="${W}" height="${H}" rx="10" fill="#2b124826"/><rect class="bgc" x="0" y="0" width="${W}" height="${H}" rx="10" fill="#fffaf0" ${S}/>`;
  s += `<path d="M14 ${y}H${W - 14}M22 ${y - 6}l-8 6l8 6M${W - 22} ${y - 6}l8 6l-8 6" fill="none" ${S2}/>`;
  for (let k = 0; k <= to; k++) s += `<path d="M${x(k)} ${y - 8}V${y + 8}" ${S2}/><text x="${x(k)}" y="${y + 30}" text-anchor="middle" font-size="${to > 10 ? 14 : 16}" font-weight="700" fill="${INK}">${k}</text>`;
  for (let i = 0; i < n; i++) {
    const a = x(start + d * i), b = x(start + d * (i + 1)), m = (a + b) / 2;
    s += `<path d="M${a} ${y - 6}Q${m} ${y - 44} ${b} ${y - 7}" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>`
      + `<path d="M${b - d * 7} ${y - 15}L${b} ${y - 7}L${b - d * 1} ${y - 17}" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  s += `<circle cx="${x(start)}" cy="${y}" r="6.5" fill="${C.gold}" ${S2} stroke-width="1.6"/>`;
  const label = n ? `A number line from 0 to ${to}: a dot on ${start} and ${n} ${n === 1 ? "jump" : "jumps"} ${back ? "back" : "forward"}.` : `A number line from 0 to ${to} with a dot on ${start}.`;
  return `<svg class="art qz-count" viewBox="-2 -2 ${W + 6} ${H + 9}" role="img" aria-label="${label}">${s}</svg>`;
}

/** An open number line (Grade 1): no ticks but the stops, a gold dot on `start` with its number, then one jump for each
 * step (a long arc for 10, a short one for 1, the step written above it), and a box with a red question mark at the end.
 * Negative steps (Topic 11: taking away) jump back, from the right to the left; `end` writes the end number instead of
 * the question mark (counting up to subtract). */
function jumps(start: number, steps: (1 | 10 | -1 | -10)[], end = false): string {
  const len = (k: number) => (Math.abs(k) === 10 ? 64 : 30), W = steps.reduce((a, k) => a + len(k), 0) + 92, H = 116, y = 70, dir = steps[0] < 0 ? -1 : 1, x0 = dir > 0 ? 46 : W - 46;
  let s = `<rect class="bgc" x="2" y="5" width="${W}" height="${H}" rx="10" fill="#2b124826"/><rect class="bgc" x="0" y="0" width="${W}" height="${H}" rx="10" fill="#fffaf0" ${S}/>`;
  s += `<path d="M14 ${y}H${W - 14}M22 ${y - 6}l-8 6l8 6M${W - 22} ${y - 6}l8 6l-8 6" fill="none" ${S2}/>`;
  let x = x0;
  s += `<path d="M${x} ${y - 8}V${y + 8}" ${S2}/><text x="${x}" y="${y + 30}" text-anchor="middle" font-size="15" font-weight="700" fill="${INK}">${start}</text>`;
  for (const k of steps) {
    const a = x, b = x + dir * len(k), m = (a + b) / 2, ten = Math.abs(k) === 10, top = ten ? 40 : 24;
    s += `<path d="M${a} ${y - 6}Q${m} ${y - top - 8} ${b} ${y - 7}" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>`
      + `<path d="M${b - dir * 7} ${y - 15}L${b} ${y - 7}L${b - dir} ${y - 17}" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`
      + `<text x="${m}" y="${y - top / 2 - 14}" text-anchor="middle" font-size="${ten ? 13 : 11.5}" font-weight="700" fill="${ten ? "#2f5a9e" : "#a8322b"}">${k > 0 ? "+" : "\u2212"}${Math.abs(k)}</text>`
      + `<path d="M${b} ${y - 6}V${y + 6}" ${S2}/>`;
    x = b;
  }
  const last = start + steps.reduce((a: number, k) => a + k, 0);
  s += `<circle cx="${x0}" cy="${y}" r="6" fill="${C.gold}" ${S2} stroke-width="1.6"/>`
    + (end ? `<text x="${x}" y="${y + 30}" text-anchor="middle" font-size="15" font-weight="700" fill="${INK}">${last}</text>`
      : `<rect x="${x - 17}" y="${y + 13}" width="34" height="26" rx="4" fill="#ffffff" stroke="${C.red}" stroke-width="2"/><text x="${x}" y="${y + 32}" text-anchor="middle" font-size="17" font-weight="800" fill="${C.red}">?</text>`);
  const tens = steps.filter((k) => Math.abs(k) === 10).length, ones = steps.length - tens, back = dir < 0 ? " back" : "";
  return `<svg class="art qz-count" viewBox="-2 -2 ${W + 6} ${H + 9}" role="img" aria-label="An open number line: it starts at ${start}, then ${tens} ${tens === 1 ? "jump" : "jumps"}${back} of 10 and ${ones} ${ones === 1 ? "jump" : "jumps"}${back} of 1; ${end ? `it ends at ${last}` : "the end is a question mark"}.">${s}</svg>`;
}

/** A wooden pole with a gold top. */
const pole = (x: number, top: number, bottom: number) => `<rect x="${x - 3.5}" y="${top}" width="7" height="${bottom - top}" rx="2" fill="${WOOD}" ${S2}/>`
  + `<path d="M${x - 1.5} ${top + 4}V${bottom - 3}" stroke="${WOOD_HI}" stroke-width="1.2" stroke-linecap="round"/>`
  + `<circle cx="${x}" cy="${top - 2.5}" r="4" fill="${C.gold}" ${S2} stroke-width="1.4"/>`;

/** Strings of lanterns at dusk between two wooden poles: one string per row, the lanterns spread evenly on it. */
function strings(rows: LanternColor[][]): string {
  const W = 236, RH = 68, top = 12, H = top + rows.length * RH + 2, L = 16, R = W - 16, K = 1.3;
  let s = defs + `<rect x="2" y="5" width="${W}" height="${H}" rx="10" fill="#2b124826"/>`
    + `<rect x="0" y="0" width="${W}" height="${H}" rx="10" fill="url(#qzDusk)" ${S}/>`;
  for (const [x, y, d] of [[44, 9, 2.4], [118, 6, 3], [196, 11, 2.1]]) s += `<g${A("twinkle", { d, dl: x / 60 })}><path d="M${x} ${y - 2}l.6 1.2 1.2.6-1.2.6-.6 1.2-.6-1.2-1.2-.6 1.2-.6z" fill="#fff4c8"/></g>`;
  s += pole(L, top, H - 3) + pole(R, top, H - 3);
  let n = 0;
  rows.forEach((row, r) => {
    const y0 = top + 4 + r * RH, sag = 5;
    // the string: a gentle curve from pole to pole (quadratic, its lowest point in the middle)
    s += `<path d="M${L} ${y0}Q${W / 2} ${y0 + 2 * sag} ${R} ${y0}" fill="none" stroke="#e8d9b8" stroke-width="1.4"/>`;
    row.forEach((c, i) => {
      const t = (i + 0.5) / row.length, x = L + (R - L) * t, y = y0 + 4 * sag * t * (1 - t);
      s += litLantern(x, y, n++, c, K);
    });
  });
  const label = rows.length === 1 ? `A string of lanterns: ${rows[0].join(", ")}.` : `Top string: ${rows[0].join(", ")}. Bottom string: ${rows[1].join(", ")}.`;
  return `<svg class="art qz-count" viewBox="-2 -2 ${W + 6} ${H + 9}" role="img" aria-label="${label}">${s}</svg>`;
}

/** The picture of a counting question, as SVG. */
/** A picture; the fraction of a mixed number written in it (3 1/3) is smaller than its whole number, as in the texts. */
export const countPic = (p: CountPic): string => drawn(p).replace(/>[^<]+</g, (t) => t.replace(/(?<![\d.\/])(\d[\d,]*[ \u00a0])(\d+\/\d+)(?!\d)/g, '$1<tspan font-size=".75em">$2</tspan>'));
function drawn(p: CountPic): string {
  switch (p.kind) {
    case "frame": return frame(p.cells);
    case "strings": return strings(p.rows);
    case "group": return group(p.rows, p.bg, p.scatter, p.ring);
    case "cubes": return cubes(p.towers, p.across, p.slots);
    case "box": return box(p.n);
    case "pair": return pair(p.top, p.bottom, p.match);
    case "one": return one(p.t, p.big ?? true);
    case "venn": return venn(p.items);
    case "graph": return graph(p.rows, !!p.key);
    case "tally": return tally(p.rows, p.numbers, p.hide);
    case "sum": return sum(p.a, p.b);
    case "away": return away(p.t, p.n, p.k);
    case "trainAway": return trainAway(p.n, p.k, p.color);
    case "chart": return chart(p.hide, p.mark, p.to, p.from, p.ask);
    case "blocks": return blocks(p.tens, p.ones, p.slots, p.away, p.awayOnes, p.broke);
    case "blocks2": return blocks2(p.a, p.b, p.op === "+");
    case "tenRows": return tenRows(p.t, p.n, p.rows, p.counts);
    case "skip": return skipGroups(p.t, p.size, p.n);
    case "jumps": return jumps(p.start, p.steps, !!p.end);
    case "flat": return oneFlat(p.s, p.c, p.rot);
    case "solid": return oneSolid(p.s, p.c);
    case "object": return oneObject(p.o);
    case "shapes": return shapesGroup(p.items);
    case "shelf": return shelf(p.rows);
    case "depth": return depth(p.pairs);
    case "compose": return compose(p.id, p.apart);
    case "sticks": return sticks(p.s);
    case "build": return buildCubes(p.cells, p.mid);
    case "lengths": return lengths(p.items, p.labels);
    case "heights": return heights(p.items, p.labels);
    case "fill": return fill(p.items);
    case "scale": return scale(p.left, p.right, p.heavier);
    case "measure": return measure(p.t, p.n, p.unit, p.layout, p.upto);
    case "measure2": return measure2(p.items, p.unit);
    case "ruler": return ruler(p.unit, p.to, p.items, !!p.q);
    case "tape": return tape(p.unit, p.from, p.to, p.items);
    case "peri": return peri(p.pts, p.labels, p.c);
    case "nline": return nline(p.from, p.to, p.start, p.steps, !!p.end, p.askStep);
    case "clock": return clock(p.hour, p.minute, p.nums, p.hide);
    case "digital": return digital(p.h, p.m);
    case "coins": return coins(p.list);
    case "cash": return cash(p.bills, p.coins);
    case "geo": return geo(p.shape);
    case "geoMany": return geoMany(p.items, p.letters, p.grid, p.two);
    case "venn2": return venn2(p.left, p.right, p.items);
    case "tiles": return tiles(p.pieces, p.apart, p.gap);
    case "stack": return stack(p.items, p.side);
    case "turned": return turned(p.t, p.c);
    case "share": return share(p.s);
    case "shares": return shares(p.items, !p.plain); // plain (Grade 4 Topic 10): equal groups, no letters
    case "place": return place(p.h, p.t, p.o, p.tall);
    case "place2": return place2(p.a, p.b);
    case "placeSub": return placeSub(p.a, p.away, p.brk);
    case "line": return line(p.from, p.to, p.labels, p.box, p.dot, p.by);
    case "hops": return hops(p.start, p.n, !!p.back, p.to ?? 10);
    case "open": return open(p.start, p.steps, !!p.end, p.askStep, p.hide);
    case "bar": return bar(p.parts, p.ask);
    case "barCmp": return barCmp(p.big, p.small, p.ask, p.names);
    case "io": return io(p.rule, p.ins, p.outs, p.ask, p.op);
    case "col": return col(p.nums, p.carry, p.below, p.op, p.trade, p.carryH);
    case "pairs": return pairs(p.t, p.n);
    case "array": return array(p.t, p.rows, p.cols, p.cover);
    case "groups": return groups(p.t, p.sizes, p.loose, p.wrap);
    case "lplot": return lplot(p.from, p.to, p.xs, p.unit, p.miss);
    case "bars": return bars(p.labels, p.vals, p.max, p.by, !!p.across, p.ask);
    case "table": return table(p.head, p.rows, !!p.marks, p.ask, !!p.comma, !!p.money);
    case "freq": return freq(p.head, p.rows, p.ask);
    case "prism": return prism(p);
    case "plane": return plane(p);
    case "tree": return tree(p);
    case "nest": return nest(p);
    case "amod": return amod(p);
    case "xbar": return xbar(p);
    case "ray": return ray(p);
    case "bal": return bal(p);
    case "ebar": return ebar(p);
    case "afig": return afig(p);
    case "dplot": return dplot(p);
    case "bplot": return bplot(p);
    case "spin": return spin(p);
    case "circ": return circ(p);
    case "parts": return parts(p);
    case "rays": return rays(p);
    case "slice": return slice(p);
    case "otree": return otree(p);
    case "calc": return calc(p);
    case "arrows": return arrows(p);
    case "sketch": return sketch(p);
    case "win": return win(p);
    case "atiles": return atiles(p);
    case "agrid": return agrid(p);
    case "angs": return angs(p);
    case "rsol": return rsol(p);
    case "scat": return scat(p);
    case "tway": return tway(p);
    case "ogrid": return ogrid(p);
    case "hist": return hist(p);
    case "solid6": return solid6(p);
    case "iline": return iline(p);
    case "quad4": return quad4(p);
    case "para": return para(p);
    case "tdia": return tdia(p);
    case "pstrip": return pstrip(p);
    case "rtab": return rtab(p);
    case "mtable": return mtable(p.rows, p.cols, p.ask, p.blank);
    case "area": return area(p.rows, p.parts, p.top, p.side, p.inner);
    case "strip": return strip(p.k, p.size, p.total);
    case "figs": return figs(p.figs, p.unit, p.grid, p.outline);
    case "rlab": return rlab(p);
    case "pgraph": return pgraph(p.rows, p.key, p.t, p.ask, !!p.keyHide);
    case "sbars": return sbars(p.labels, p.vals, p.max, p.by, !!p.across, p.ask);
    case "tally3": return tally3(p.rows);
    case "beaker": return beaker(p.cups);
    case "dial": return dial(p.max, p.step, p.lab, p.v, p.unit);
    case "lines": return lines(p.figs, p.rt, p.grid, p.rts);
    case "turn": return turn(p.n, p.k);
    case "prot": return prot(p);
    case "afan": return afan(p);
    case "amodel": return amodel(p.top, p.side, p.show, p);
    case "darray": return darray(p.rows, p.cols, !!p.split);
    case "cstrip": return cstrip(p.rows, p.whole, p.diff);
    case "prow": return prow(p.cells, !!p.nums, !!p.more, p.per);
    case "fbar": return fbar(p.bars, !!p.one, p.c ?? 0);
    case "fline": return fline(p);
    case "flines": return flines(p.ls);
    case "flplot": return flplot(p.q, p.from, p.to, p.xs, p.miss, p.unit, p.w, p.of, p.flat);
    case "dgrid": return dgrid(p.n, p.ks, p.labs, p.c ?? 0, p.k2, p.x);
    case "mgrid": return mgrid(p.a, p.b);
    case "fgrid": return fgrid(p);
    case "farr": return farr(p.rows, p.cols, p.on);
    case "dline": return dline(p);
  }
}
