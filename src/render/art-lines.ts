// Math mode M9 (Grade 3 Topic 17 "Step Up to Grade 4"): geometry and models drawn from the question's numbers, so the
// test can read every number back:
// - lines: points, lines, rays, line segments and angles named by capital letters (a dot and its letter at each named
//   point, an arrowhead where a figure goes on forever), a small square where two figures meet at a right angle (`rt`);
// - turn: a circle cut into `n` equal parts, `k` of them shaded from the right, turning up (an angle as a part of a
//   whole turn), with the angle's arc;
// - amodel: an area model, a rectangle split into parts as wide as the numbers on top (`top`), as tall as the number at
//   the side, each part's product written inside or a question mark;
// - darray (Grade 4 Topic 5): an array of dots, `rows` rows of `cols`, the columns in tens with a small gap after each ten;
//   `split`: the tens part and the ones part in two colors with a dashed line between them;
// - cstrip (Grade 4 Topic 6): a strip diagram, one row of equal boxes per name, for comparison and multi-step stories;
// - prot and afan (Grade 4 Topic 15): a protractor (half, two scales) or a circle dial with red rays, and an angle fan
//   (rays from one vertex, each angle's measure, x or a question mark written in it).
// The game's own style: paper card, purple ink outline, soft festival colors; wide and low for small and sideways screens.
import { around, type Box, boxAt, fit } from "./art-fit";
import { C, INK, S, S2 } from "./art-kit";

const card = (W: number, H: number) => `<rect class="bgc" x="2" y="5" width="${W}" height="${H}" rx="10" fill="#2b124826"/><rect class="bgc" x="0" y="0" width="${W}" height="${H}" rx="10" fill="#fffaf0" ${S}/>`;
const svg = (W: number, H: number, label: string, s: string) => `<svg class="art qz-count" viewBox="-2 -2 ${W + 6} ${H + 9}" role="img" aria-label="${label}">${s}</svg>`;
const f2 = (n: number) => n.toFixed(2);
const txt = (x: number, y: number, t: string | number, size = 18, fill = INK, anchor = "middle") => `<text x="${f2(x)}" y="${f2(y)}" text-anchor="${anchor}" font-size="${size}" font-weight="700" fill="${fill}">${t}</text>`;
const ask = (x: number, y: number, r = 13): string => `<rect x="${f2(x - r)}" y="${f2(y - r)}" width="${2 * r}" height="${2 * r}" rx="5" fill="#ffffff" stroke="${C.red}" stroke-width="2.4"/>${txt(x, y + r * 0.55, "?", r * 1.5, C.red)}`;

export type LPt = [number, number];
const HUES = [C.deep, C.red, C.leaf, C.orange];
const W0 = 320, H0 = 150;
/** One figure: its named points in order (a ray from its first point through its second; an angle's vertex in the
 * middle), each with its letter. */
export type LFig = { t: "point" | "line" | "ray" | "segment" | "angle"; p: LPt[]; names: string[]; c?: number };

/** An arrowhead at `b`, pointing away from `a`. */
function head(a: LPt, b: LPt, col: string): string {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d, L = 13, w = 7;
  const p1: LPt = [b[0] - ux * L - uy * w, b[1] - uy * L + ux * w], p2: LPt = [b[0] - ux * L + uy * w, b[1] - uy * L - ux * w];
  return `<path d="M${f2(p1[0])} ${f2(p1[1])}L${f2(b[0])} ${f2(b[1])}L${f2(p2[0])} ${f2(p2[1])}" fill="none" stroke="${col}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`;
}
/** Goes on from b, away from a, by `k` of the length a→b at most, staying on the card. */
function past(a: LPt, b: LPt, k: number, H = H0): LPt {
  const dx = b[0] - a[0], dy = b[1] - a[1], m = 10;
  for (const [d, v, hi] of [[dx, b[0], W0 - m], [dy, b[1], H - m]] as [number, number, number][]) {
    if (d > 0) k = Math.min(k, (hi - v) / d);
    if (d < 0) k = Math.min(k, (v - m) / -d);
  }
  return [b[0] + dx * Math.max(0, k), b[1] + dy * Math.max(0, k)];
}
const seg = (a: LPt, b: LPt, col: string) => `<path d="M${f2(a[0])} ${f2(a[1])}L${f2(b[0])} ${f2(b[1])}" stroke="${col}" stroke-width="3" stroke-linecap="round"/>`;
const dot = (p: LPt, name: string, off: LPt) => `<circle cx="${f2(p[0])}" cy="${f2(p[1])}" r="4.5" fill="${INK}"/>${txt(p[0] + off[0], p[1] + off[1] + 6, name, 19)}`;

/** Where a point's letter goes: away from the figure's middle (an angle's vertex). */
function off(p: LPt, mid: LPt): LPt {
  const dx = p[0] - mid[0], dy = p[1] - mid[1], d = Math.hypot(dx, dy) || 1;
  return [(dx / d) * 15, (dy / d) * 15 - (Math.abs(dy) < 4 ? 12 : 0)];
}
/** A letter beside the figure at p (it goes along p→q), never on its arrowhead: across from it, above a flat figure and
 * left of a steep one, or (`away`) on the side away from that point (outside an angle). */
function beside(p: LPt, q: LPt, away?: LPt): LPt {
  const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, u: LPt = [(q[0] - p[0]) / d, (q[1] - p[1]) / d];
  let n: LPt = [-u[1], u[0]];
  const flip = away ? n[0] * (away[0] - p[0]) + n[1] * (away[1] - p[1]) > 0 : Math.abs(u[0]) >= 0.5 ? n[1] > 0 : n[0] > 0;
  if (flip) n = [-n[0], -n[1]];
  return [n[0] * 17, n[1] * 17 - (n[1] > 0.5 ? 0 : 3)];
}

/** Points, lines, rays, line segments and angles; `rt`: a right-angle square at [x, y] turned to the angle `deg`. Grade 4
 * Topic 16: `grid`, dot paper behind (a dot every 30 from [10, 15], 11 by 6 dots, the card 180 high), lines drawn to its edges; `rts`, more right-angle squares. */
export function lines(figs: LFig[], rt?: [number, number, number], grid = false, rts: [number, number, number][] = []): string {
  const H = grid ? 180 : H0;
  let s = card(W0, H), label: string[] = [];
  if (grid) for (let i = 0; i <= 10; i++) for (let j = 0; j <= 5; j++) s += `<circle cx="${10 + 30 * i}" cy="${15 + 30 * j}" r="1.9" fill="#b9a8cf"/>`;
  const taken: Box[] = figs.flatMap((f) => f.p.map((q) => boxAt(q[0], q[1], 8, 8))), ends: [LPt, LPt][] = [], late: [LPt, string, LPt][] = [];
  let dots = "";
  figs.forEach((f, i) => {
    const col = HUES[(f.c ?? i) % HUES.length], [a, b, c] = f.p;
    if (f.t === "line") { const k = grid ? 99 : Math.max(0.35, 45 / (Math.hypot(b[0] - a[0], b[1] - a[1]) || 1)), e1 = past(b, a, k, H), e2 = past(a, b, k, H); ends.push([e1, e2]); s += seg(e1, e2, col) + head(b, e1, col) + head(a, e2, col); label.push(`line ${f.names.join("")}`); }
    if (f.t === "ray") { const e = past(a, b, 0.4); s += seg(a, e, col) + head(a, e, col); label.push(`ray ${f.names.join("")}`); }
    if (f.t === "segment") { s += seg(a, b, col); label.push(`line segment ${f.names.join("")}`); }
    if (f.t === "angle") { const e1 = past(b, a, 0.25), e2 = past(b, c, 0.25); s += seg(b, e1, col) + seg(b, e2, col) + head(b, e1, col) + head(b, e2, col); label.push(`angle ${f.names.join("")}`); }
    if (f.t === "point") label.push(`point ${f.names[0]}`);
    // a single point's letter sits above it; an angle's vertex away from both sides; the others beside the figure
    f.p.forEach((p, k) => {
      const o: LPt = f.t === "point" ? [0, -18] : f.t === "angle" ? (k === 1 ? off(p, [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2]) : beside(p, b, k === 0 ? c : a))
        : beside(p, f.p[k === 0 ? 1 : 0]);
      late.push([p, f.names[k], o]);
    });
  });
  // a letter that would cross the frame goes to the other side of its figure
  const beyond = (x: number, y: number) => x < 9 || x > W0 - 5 || y < 13 || y > H - 8;
  // on dot paper the points go up to the edge: a letter there moves to a free place on the card
  for (const [p, n, o] of late) {
    const [x, y] = grid ? fit([[p[0] + o[0], p[1] + o[1]], [p[0] - o[0], p[1] - o[1]], ...around(p[0], p[1], Math.atan2(o[1], o[0]), 19)], 13, 15, taken, ends, [4, 4, W0 - 4, H - 4]) : beyond(p[0] + o[0], p[1] + o[1]) ? [p[0] - o[0], p[1] - o[1]] : [p[0] + o[0], p[1] + o[1]];
    dots += dot(p, n, [x - p[0], y - p[1]]);
  }
  s += dots;
  for (const r of rt ? [rt, ...rts] : rts) s += `<path d="M0 -12H12V0" transform="translate(${r[0]} ${r[1]}) rotate(${r[2]})" fill="none" ${S2}/>`;
  return svg(W0, H, `${label.join(", ")}.`, s);
}

/** A circle cut into n equal parts, k of them shaded from the right, turning up: an angle that is k/n of a turn. */
export function turn(n: number, k: number): string {
  const W = 220, H = 180, cx = W / 2, cy = 92, r = 74;
  const P = (i: number): LPt => [cx + r * Math.cos((-2 * Math.PI * i) / n), cy + r * Math.sin((-2 * Math.PI * i) / n)];
  let s = card(W, H);
  s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#ffffff" ${S2}/>`;
  if (k > 0) {
    const [ex, ey] = P(k), big = 2 * k > n ? 1 : 0;
    s += `<path d="M${cx} ${cy}L${cx + r} ${cy}A${r} ${r} 0 ${big} 0 ${f2(ex)} ${f2(ey)}Z" fill="${C.gold}" ${S2}/>`;
  }
  for (let i = 0; i < n; i++) { const [x, y] = P(i); s += `<path d="M${cx} ${cy}L${f2(x)} ${f2(y)}" stroke="${INK}" stroke-width="${i === 0 || i === k ? 3 : 1.6}"/>`; }
  const ar = 22, [ax, ay] = [cx + ar * Math.cos((-2 * Math.PI * k) / n), cy + ar * Math.sin((-2 * Math.PI * k) / n)];
  s += `<path d="M${cx + ar} ${cy}A${ar} ${ar} 0 ${2 * k > n ? 1 : 0} 0 ${f2(ax)} ${f2(ay)}" fill="none" stroke="${C.red}" stroke-width="2.6"/><circle cx="${cx}" cy="${cy}" r="3.5" fill="${INK}"/>`;
  return svg(W, H, `A circle cut into ${n} equal parts; ${k} of them are shaded, an angle that turns through ${k} of the ${n} parts.`, s);
}

/** An area model: parts as wide as the numbers on top, as tall as `side`; inside each, its product or a question mark.
 * Grade 4 (`o.wide`): equal parts on a wider card, numbers past 999 with commas, a question mark on top of part
 * `o.askTop` or at the side (`o.askSide`), and nothing inside the parts with `o.blank`. With `o.left` (Grade 4 Topic 4,
 * two-digit times two-digit) the side is split too: one row per number in `left`, `show` row by row, a question mark
 * at the side of row `o.askLeft`. */
export function amodel(top: number[], side: number, show: (number | null)[], o: { wide?: boolean; askTop?: number; askSide?: boolean; blank?: boolean; left?: number[]; askLeft?: number } = {}): string {
  const rows = o.left ?? [side], R = rows.length;
  const total = top.reduce((a, b) => a + b, 0), L = o.wide ? 360 : 260, lx = o.left ? 60 : 52, ty = o.wide ? 44 : 40, rh = o.left ? 58 : o.wide ? 74 : 90, h = rh * R, W = lx + L + 16, H = ty + h + 14;
  const ws = top.map((t) => (o.wide ? 1 : Math.max(56, (t / total) * L))), k = L / ws.reduce((a, b) => a + b, 0), fs = o.wide ? 23 : 20;
  const say = (n: number) => n.toLocaleString("en-US");
  const FILL = [["#a9c6f0", "#b4dea0"], ["#f6c9a8", "#f3e09a"]];
  let s = card(W, H), x = lx;
  top.forEach((t, i) => {
    const w = ws[i] * k;
    rows.forEach((_, r) => {
      const y = ty + r * rh, v = show[r * top.length + i];
      s += `<rect x="${f2(x)}" y="${y}" width="${f2(w)}" height="${rh}" fill="${FILL[r % 2][i % 2]}" ${S2}/>`;
      if (!o.blank) s += v === null ? ask(x + w / 2, y + rh / 2) : txt(x + w / 2, y + rh / 2 + 8, say(v!), fs);
    });
    s += o.askTop === i ? ask(x + w / 2, ty - 19, 14) : txt(x + w / 2, ty - 13, say(t), fs);
    x += w;
  });
  s += `<rect x="${lx}" y="${ty}" width="${L}" height="${h}" fill="none" ${S}/>`;
  if (o.left) o.left.forEach((v, r) => { const y = ty + r * rh + rh / 2; s += o.askLeft === r ? ask(lx - 22, y) : txt(lx - 10, y + 8, say(v), fs, INK, "end"); });
  else s += o.askSide ? ask(lx - 20, ty + h / 2) : txt(lx - 12, ty + h / 2 + 8, side, o.wide ? 26 : 20, INK, "end");
  const tops = top.map((t, i) => (o.askTop === i ? "a question mark" : say(t))), inside = o.blank ? "nothing written inside" : `inside: ${show.map((v) => (v === null ? "a question mark" : say(v))).join(", ")}`;
  if (o.left) return svg(W, H, `An area model ${tops.join(" + ")} wide and ${o.left.map((v, r) => (o.askLeft === r ? "a question mark" : say(v))).join(" + ")} tall; ${inside}.`, s);
  return svg(W, H, `An area model ${tops.join(" + ")} wide and ${o.askSide ? "a question mark" : side} tall; ${inside}.`, s);
}


/** An array of dots for division (Grade 4 Topic 5): `rows` equal rows of `cols` dots, a small gap after every ten
 * columns so the tens can be counted; `split`: the tens part blue and the ones part green, a dashed line between. */
export function darray(rows: number, cols: number, split = false): string {
  const cell = 21, gap = 9, x0 = 16, y0 = 14, tensC = cols - (cols % 10), xs = (c: number) => x0 + c * cell + Math.floor(c / 10) * gap + cell / 2;
  const W = x0 * 2 + cols * cell + Math.floor((cols - 1) / 10) * gap, H = y0 * 2 + rows * cell;
  let s = card(W, H);
  if (split && tensC && tensC < cols) {
    s += `<rect x="${x0 - 5}" y="${y0 - 5}" width="${f2(xs(tensC - 1) + cell / 2 - x0 + 10)}" height="${rows * cell + 10}" rx="8" fill="#a9c6f0" opacity=".55"/>`;
    s += `<rect x="${f2(xs(tensC) - cell / 2 - 5)}" y="${y0 - 5}" width="${f2(xs(cols - 1) - xs(tensC) + cell + 10)}" height="${rows * cell + 10}" rx="8" fill="#b4dea0" opacity=".7"/>`;
    const lx = (xs(tensC - 1) + xs(tensC)) / 2;
    s += `<path d="M${f2(lx)} ${y0 - 8}V${y0 + rows * cell + 8}" stroke="${C.red}" stroke-width="2.4" stroke-dasharray="6 4" stroke-linecap="round"/>`;
  }
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) s += `<circle cx="${f2(xs(c))}" cy="${f2(y0 + r * cell + cell / 2)}" r="7" fill="${split && c >= tensC ? C.leaf : C.deep}" stroke="${INK}" stroke-width="1.2"/>`;
  return svg(W, H, `An array of dots: ${rows} rows of ${cols}${split && tensC && tensC < cols ? `, split into a part ${tensC} wide and a part ${cols - tensC} wide` : ""}.`, s);
}

/** One part of a strip diagram row: `n` equal boxes (1 if left out), each showing `v` (a question mark, or nothing for
 * ""); `dash`: a white dashed box (a part that is not there yet, or left over). */
export type CSeg = { v: number | "?" | ""; n?: number; dash?: boolean };
/** A strip diagram row: its name, its parts from the left, and its total at the right (`tot`); `fit`: the row is drawn
 * as long as the longest row (a whole cut into its parts), not box by box. */
export type CRow = { name: string; segs: CSeg[]; tot?: number | "?"; fit?: boolean };
const cmN = (v: number) => String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
/** A strip diagram for comparison and multi-step stories (Grade 4 Topic 6): one row per name, equal boxes as wide as
 * each other in every row that is not `fit` (so "4 times as many" is 4 boxes against 1); `diff`: the difference as a
 * dashed box after the shorter of two rows; `whole`: a bracket at the right around all the rows, the total of them all. */
export function cstrip(rows: CRow[], whole?: number | "?", diff?: number | "?"): string {
  const slots = (r: CRow) => r.segs.reduce((a, g) => a + (g.n ?? 1), 0);
  const free = rows.filter((r) => !r.fit), most = Math.max(1, ...free.map(slots));
  const u = free.length ? Math.max(30, Math.min(64, 270 / most)) : 0, L = free.length ? most * u : 270;
  const nameW = Math.max(...rows.map((r) => r.name.length)) * 11 + 10, x0 = 8 + nameW, h = 40, gap = 10, y0 = 10;
  const right = whole !== undefined || rows.some((r) => r.tot !== undefined), xR = x0 + L + 10;
  const W = x0 + L + (right ? 76 : 10), H = y0 * 2 + rows.length * (h + gap) - gap;
  const yOf = (i: number) => y0 + i * (h + gap), lenOf = (r: CRow) => (r.fit ? L : slots(r) * u);
  const label = (x: number, y: number, v: number | "?", anchor = "start") => (v === "?" ? ask(anchor === "start" ? x + 14 : x, y, 14) : txt(x, y + 8, cmN(v), 21, INK, anchor));
  const inBox = (x: number, y: number, w: number, v: number | "?" | "") => {
    if (v === "") return "";
    if (v === "?") return ask(x + w / 2, y + h / 2, Math.min(13, w * 0.3));
    const t = cmN(v); return txt(x + w / 2, y + h / 2 + 8, t, Math.min(22, (w - 5) / (t.length * 0.6)));
  };
  let s = card(W, H);
  rows.forEach((r, i) => {
    const y = yOf(i), bw = r.fit ? L / slots(r) : u;
    s += txt(x0 - 6, y + h / 2 + 7, r.name, 19, INK, "end");
    let x = x0;
    r.segs.forEach((g, j) => {
      for (let k = 0; k < (g.n ?? 1); k++) {
        s += g.dash ? `<rect x="${f2(x)}" y="${y}" width="${f2(bw)}" height="${h}" fill="#ffffff" stroke="${INK}" stroke-width="1.8" stroke-dasharray="5 3"/>`
          : `<rect x="${f2(x)}" y="${y}" width="${f2(bw)}" height="${h}" fill="${["#f6d55c", "#9fc5ef", "#f4b0a6", "#a9d6a0"][j % 4]}" ${S2}/>`;
        s += inBox(x, y, bw, g.v); x += bw;
      }
    });
    if (r.tot !== undefined) {
      if (lenOf(r) < L) s += `<path d="M${f2(x0 + lenOf(r) + 4)} ${y + h / 2}H${f2(xR - 4)}" stroke="${INK}" stroke-width="1.6" stroke-dasharray="2 4"/>`;
      s += `<path d="M${f2(xR)} ${y + 3}H${f2(xR + 7)}V${y + h - 3}H${f2(xR)}" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>` + label(xR + 13, y + h / 2, r.tot);
    }
  });
  if (diff !== undefined && rows.length === 2) {
    const [a, b] = rows.map(lenOf), i = a < b ? 0 : 1, y = yOf(i), x = x0 + Math.min(a, b), w = Math.abs(a - b);
    s += `<rect x="${f2(x)}" y="${y}" width="${f2(w)}" height="${h}" fill="#ffffff" stroke="${C.red}" stroke-width="2" stroke-dasharray="6 4"/>` + inBox(x, y, w, diff);
  }
  if (whole !== undefined) {
    const yt = yOf(0) + 2, yb = yOf(rows.length - 1) + h - 2;
    s += `<path d="M${f2(xR)} ${yt}H${f2(xR + 9)}V${yb}H${f2(xR)}M${f2(xR + 9)} ${(yt + yb) / 2}H${f2(xR + 14)}" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>` + label(xR + 18, (yt + yb) / 2, whole);
  }
  const say = (v: number | "?" | "") => (v === "?" ? "a question mark" : v === "" ? "empty" : cmN(v));
  const said = rows.map((r) => `${r.name}: ${r.segs.map((g) => `${g.n ?? 1} ${g.dash ? "dashed " : ""}box${(g.n ?? 1) > 1 ? "es" : ""} of ${say(g.v)}`).join(" and ")}${r.tot !== undefined ? `, in all ${say(r.tot)}` : ""}`).join("; ");
  return svg(W, H, `A strip diagram. ${said}${diff !== undefined ? `; the difference is ${say(diff)}` : ""}${whole !== undefined ? `; all together ${say(whole)}` : ""}.`, s);
}

// ---- Grade 4 Topic 15: the protractor and the angle fan ----
/** A direction in degrees (0 to the right, counterclockwise) at radius r from (cx, cy). */
const at = (cx: number, cy: number, r: number, deg: number): LPt => [cx + r * Math.cos((deg * Math.PI) / 180), cy - r * Math.sin((deg * Math.PI) / 180)];
/** An arc from direction a to direction b, counterclockwise. */
function arc(cx: number, cy: number, r: number, a: number, b: number, col: string, w = 2.6): string {
  const sw = (((b - a) % 360) + 360) % 360, [x0, y0] = at(cx, cy, r, a), [x1, y1] = at(cx, cy, r, b);
  return `<path d="M${f2(x0)} ${f2(y0)}A${r} ${r} 0 ${sw > 180 ? 1 : 0} 0 ${f2(x1)} ${f2(y1)}" fill="none" stroke="${col}" stroke-width="${w}"/>`;
}
const rayTo = (o: LPt, e: LPt, col: string) => seg(o, e, col) + head(o, e, col);
/** A protractor (Grade 4 Topic 15). Half (`full` false): both scales, every 20° written (large enough for phones), the outer scale from 0 at the
 * left, the inner (blue) from 0 at the right; long ticks every 10°, short ones every 5°. Full: a circle dial from 0 at the right, counterclockwise,
 * every 30° written, ticks every 10°. `rays`: red rays from the center at those directions (0 = right,
 * counterclockwise), letters `names` beside their tips and `v` under the center; `mark`: the angle marked with an arc,
 * from the first direction to the second, counterclockwise; `pts`: dots with letters just outside the scale. */
export type Prot = { rays: number[]; names?: string[]; v?: string; mark?: [number, number]; pts?: [number, string][]; full?: boolean };
/** text with a light halo, so a ray under it does not hide it */
const htxt = (x: number, y: number, t: string | number, size: number, fill: string, rot = 0) => `<text transform="translate(${f2(x)} ${f2(y)})${rot ? ` rotate(${f2(rot)})` : ""}" y="${f2(size * 0.36)}" text-anchor="middle" font-size="${size}" font-weight="700" fill="${fill}" stroke="#eef6fd" stroke-width="3.2" paint-order="stroke">${t}</text>`;
export function prot(p: Prot): string {
  const full = !!p.full, W = full ? 300 : 360, H = full ? 234 : p.v || p.names ? 214 : 200, cx = W / 2, cy = full ? 117 : 180, R = full ? 104 : 140;
  let s = card(W, H), rays = "";
  p.rays.forEach((d) => { rays += rayTo([cx, cy], at(cx, cy, R + (full ? 7 : 12), d), C.red); });
  if (full) {
    s += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="#e6f1fb" ${S2}/>`;
    for (let t = 0; t < 360; t += 10) { const [x0, y0] = at(cx, cy, R, t), [x1, y1] = at(cx, cy, R - (t % 30 ? 8 : 14), t); s += `<path d="M${f2(x0)} ${f2(y0)}L${f2(x1)} ${f2(y1)}" stroke="${INK}" stroke-width="${t % 30 ? 1.4 : 2.2}"/>`; }
    if (p.mark) s += arc(cx, cy, 24, p.mark[0], p.mark[1], C.orange, 3.4);
    s += rays;
    for (let t = 0; t < 360; t += 30) { const [x, y] = at(cx, cy, R - 30, t); s += htxt(x, y, t, 17, INK); }
  } else {
    s += `<path d="M${cx - R} ${cy}A${R} ${R} 0 0 1 ${cx + R} ${cy}Z" fill="#e6f1fb" ${S2}/>`;
    for (let t = 0; t <= 180; t += 5) { const [x0, y0] = at(cx, cy, R, t), [x1, y1] = at(cx, cy, R - (t % 20 === 0 ? 14 : t % 10 ? 6 : 10), t); s += `<path d="M${f2(x0)} ${f2(y0)}L${f2(x1)} ${f2(y1)}" stroke="${INK}" stroke-width="${t % 10 ? 1.2 : 2}"/>`; }
    if (p.mark) s += arc(cx, cy, 28, p.mark[0], p.mark[1], C.orange, 3.4);
    s += rays;
    for (let t = 0; t <= 180; t += 20) {
      const [ox, oy] = at(cx, cy, R - 22, t), [ix, iy] = at(cx, cy, R - 44, t);
      s += htxt(ox, oy, 180 - t, 16.5, INK, 90 - t) + htxt(ix, iy, t, 14.5, C.deep, 90 - t);
    }
  }
  for (const [d, n] of p.pts ?? []) { const [x, y] = at(cx, cy, R + 7, d), [lx, ly] = at(cx, cy, R + 22, d); s += `<circle cx="${f2(x)}" cy="${f2(y)}" r="5" fill="${INK}"/>${txt(lx, ly + 6, n, 18)}`; }
  p.rays.forEach((d, i) => {
    const n = p.names?.[i];
    if (!n) return;
    const flat = d % 180 === 0, [x, y] = flat ? [cx + (d === 0 ? R - 6 : -(R - 6)), cy + 19] : at(cx, cy, R + 27, d);
    s += txt(x, y + 6, n, 18, C.red);
  });
  s += `<circle cx="${cx}" cy="${cy}" r="4.5" fill="${INK}"/>`;
  if (p.v) s += txt(cx, cy + 20, p.v, 18);
  const label = full ? "A circle dial marked in degrees" : "A protractor with an outer scale and an inner scale";
  return svg(W, H, `${label}; rays at ${p.rays.map((d) => (full ? d : `${d} on the inner scale`)).join(" and ")}${p.pts ? `; points ${p.pts.map(([d, n]) => `${n} at ${d}`).join(", ")}` : ""}.`, s);
}

/** An angle fan (Grade 4 Topic 15): rays from one vertex at the directions `dirs` (0 = right, counterclockwise, in
 * order); `labs[i]` is written in the angle from dirs[i] to the next (the last to the first again when `full`): a
 * measure like "40°", "x", "?" (a red box) or "" (only the arc); no `labs`: no arcs. `rt`: angles marked with a right-
 * angle square. `names`: the vertex letter, then a letter at each ray's tip. */
export type Fan = { dirs: number[]; labs?: string[]; full?: boolean; rt?: number[]; names?: string[] };
export function afan(f: Fan): string {
  const full = !!f.full, W = full ? 300 : 320, H = full ? 226 : 168, cx = W / 2, cy = full ? 113 : 146, L = full ? 98 : 118;
  let s = card(W, H);
  const n = f.dirs.length, parts = full ? n : n - 1;
  for (let i = 0; i < parts && f.labs; i++) {
    const a = f.dirs[i], b = i + 1 < n ? f.dirs[i + 1] : f.dirs[0] + 360, m = (a + b) / 2, lab = f.labs[i] ?? "", small = b - a < 32;
    if (f.rt?.includes(i)) s += `<path d="M16 0V-16H0" transform="translate(${cx} ${cy}) rotate(${-a})" fill="none" stroke="${C.orange}" stroke-width="2.6"/>`;
    else s += arc(cx, cy, 24 + (i % 2) * 9, a, b, C.orange);
    if (!lab) continue;
    const [x, y] = at(cx, cy, small ? 84 : 60, m);
    s += lab === "?" ? ask(x, y, 14) : txt(x, y + 7, lab, 19, C.deep);
  }
  f.dirs.forEach((d, i) => {
    s += rayTo([cx, cy], at(cx, cy, L, d), C.red);
    const nm = f.names?.[i + 1];
    if (nm) { const [x, y] = at(cx, cy, L + 14, d); s += txt(x, y + 6, nm, 17); }
  });
  s += `<circle cx="${cx}" cy="${cy}" r="4.5" fill="${INK}"/>`;
  if (f.names?.[0]) s += txt(cx, cy + 20, f.names[0], 17);
  const said = f.labs ? `; the angles marked ${f.labs.map((l) => (l === "?" ? "a question mark" : l || "with an arc")).join(", ")}` : "";
  return svg(W, H, `${f.dirs.length} rays from one point${f.names ? ` ${f.names[0]}, to ${f.names.slice(1).join(", ")}` : ""}${said}.`, s);
}
