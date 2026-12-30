// Math mode M9 (Grade 3): models of a strategy, drawn from the question's numbers so the test can read every number back:
// - mtable: a part of the multiplication table (Topic 5): × in the corner, the factors on top and on the left, the
//   products in the cells; one cell or one factor can be a red question mark, some cells left empty;
// - area: a grid of squares split into a ten and the ones (Topic 5: a one-digit number times a teen number), the
//   sides written on top and on the left, the product of each part (or a question mark) in a box inside it;
// - strip: a strip model (Topic 5): one strip cut into equal parts, each part's size (or a question mark) inside it,
//   the whole (or a question mark) over a bracket on top;
// - figs: figures made of unit squares (Topic 6), one or several (letters A, B, C, D under them): yellow, blue or pink
//   squares, half squares (triangles), squares cut into 2 triangles or 2 halves (other units), on grid paper or with the
//   outline of a rectangle whose missing squares are left blank;
// - rlab: a rectangle or a figure made of rectangles (Topic 6), drawn to scale with its side lengths written outside: a
//   corner or a middle cut out of the top, a rectangle inside (a hole), dashed cuts into rectangles, letters inside.
// - sbars: a scaled bar graph (Topic 7): a line and a number every `by` (2, 5, 10, 50, 100), bars standing or lying across
//   that can end halfway between two lines, the bar of `ask` not drawn (a red question mark);
// - tally3: a tally chart with words (Topic 7): one row per kind, bundles of 5 tally marks.
// The game's own style: paper card, purple ink outline, soft festival colors.
import { type Box, boxAt, fit } from "./art-fit";
import { barHue } from "./art-hues";
import { C, INK, S, S2 } from "./art-kit";

const card = (W: number, H: number) => `<rect class="bgc" x="2" y="5" width="${W}" height="${H}" rx="10" fill="#2b124826"/><rect class="bgc" x="0" y="0" width="${W}" height="${H}" rx="10" fill="#fffaf0" ${S}/>`;
const svg = (W: number, H: number, label: string, s: string) => `<svg class="art qz-count" viewBox="-2 -2 ${W + 6} ${H + 9}" role="img" aria-label="${label}">${s}</svg>`;
const num = (x: number, y: number, t: string | number, size = 16, fill = INK) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="700" fill="${fill}">${t}</text>`;
/** A box with a red question mark, centered on (x, y). */
const ask = (x: number, y: number, r = 17): string => `<rect x="${x - r}" y="${y - r}" width="${2 * r}" height="${2 * r}" rx="5" fill="#ffffff" stroke="${C.red}" stroke-width="2.4"/>${num(x, y + r * 0.53, "?", r * 1.53, C.red)}`;
const FILL = ["#f6d55c", "#9fc5ef", "#f4b0a6", "#a9d6a0"];

/** A part of the multiplication table: the factors of `rows` on the left, those of `cols` on top, each cell their product.
 * `ask`: [r, c] a cell with a red question mark; [r, -1] the factor of row r is the question mark; [-1, c] the factor of
 * column c. `blank`: cells left empty (r × number of columns + c). */
export function mtable(rows: number[], cols: number[], ask_?: [number, number], blank: number[] = []): string {
  const cw = 56, ch = 46, x0 = 14, y0 = 14, W = x0 * 2 + (cols.length + 1) * cw, H = y0 * 2 + (rows.length + 1) * ch;
  let s = card(W, H);
  const cell = (x: number, y: number, fill: string) => `<rect x="${x}" y="${y}" width="${cw}" height="${ch}" fill="${fill}" ${S2}/>`;
  s += cell(x0, y0, "#efe2c4") + num(x0 + cw / 2, y0 + ch / 2 + 9, "×", 26);
  cols.forEach((c, j) => {
    const x = x0 + (j + 1) * cw;
    s += cell(x, y0, "#efe2c4") + (ask_ && ask_[0] === -1 && ask_[1] === j ? ask(x + cw / 2, y0 + ch / 2) : num(x + cw / 2, y0 + ch / 2 + 9, c, 25));
  });
  rows.forEach((r, i) => {
    const y = y0 + (i + 1) * ch;
    s += cell(x0, y, "#efe2c4") + (ask_ && ask_[0] === i && ask_[1] === -1 ? ask(x0 + cw / 2, y + ch / 2) : num(x0 + cw / 2, y + ch / 2 + 9, r, 25));
    cols.forEach((c, j) => {
      const x = x0 + (j + 1) * cw, k = i * cols.length + j;
      s += cell(x, y, `${FILL[i % 2 ? 1 : 0]}55`);
      if (ask_ && ask_[0] === i && ask_[1] === j) s += ask(x + cw / 2, y + ch / 2);
      else if (!blank.includes(k)) s += num(x + cw / 2, y + ch / 2 + 9, r * c, 23);
    });
  });
  const said = (i: number, j: number) => (ask_ && ask_[0] === i && ask_[1] === j ? "a question mark" : blank.includes(i * cols.length + j) ? "empty" : String(rows[i] * cols[j]));
  const rowName = (i: number) => (ask_ && ask_[0] === i && ask_[1] === -1 ? "a question mark" : String(rows[i]));
  const colName = (j: number) => (ask_ && ask_[0] === -1 && ask_[1] === j ? "a question mark" : String(cols[j]));
  const label = `A part of the multiplication table: the columns for ${cols.map((_, j) => colName(j)).join(", ")}; ${rows.map((_, i) => `the row for ${rowName(i)}: ${cols.map((_, j) => said(i, j)).join(", ")}`).join("; ")}.`;
  return svg(W, H, label, s);
}

/** A grid of `rows` rows of squares, split after `parts[0]` columns: the sides on top (`top`) and on the left (`side`), the
 * product of each part in a box inside it (`inner`: a number, "?" or null for nothing). */
export function area(rows: number, parts: number[], top: (number | "?")[], side: number | "?", inner: (number | "?" | null)[]): string {
  const cols = parts.reduce((a, b) => a + b, 0), u = Math.min(18, Math.floor(320 / cols)), lx = 44, ty = 44, W = lx + cols * u + 20, H = ty + rows * u + 18;
  let s = card(W, H);
  let x = lx;
  parts.forEach((p, i) => {
    const w = p * u;
    s += `<rect x="${x}" y="${ty}" width="${w}" height="${rows * u}" fill="${FILL[i % 4]}" ${S2}/>`;
    for (let c = 1; c < p; c++) s += `<path d="M${x + c * u} ${ty}V${ty + rows * u}" stroke="${INK}" stroke-width="0.7" opacity="0.45"/>`;
    for (let r = 1; r < rows; r++) s += `<path d="M${x} ${ty + r * u}H${x + w}" stroke="${INK}" stroke-width="0.7" opacity="0.45"/>`;
    s += top[i] === "?" ? ask(x + w / 2, ty / 2 + 2, 15) : num(x + w / 2, ty / 2 + 11, top[i], 26);
    const v = inner[i];
    if (v !== null) {
      const bw = Math.max(40, String(v).length * 15 + 12), bx = x + w / 2, by = ty + (rows * u) / 2;
      s += v === "?" ? ask(bx, by, 16) : `<rect x="${bx - bw / 2}" y="${by - 16}" width="${bw}" height="32" rx="6" fill="#ffffff" ${S2}/>` + num(bx, by + 8, v, 23);
    }
    x += w;
  });
  s += `<rect x="${lx}" y="${ty}" width="${cols * u}" height="${rows * u}" fill="none" stroke="${INK}" stroke-width="2.6"/>`;
  s += side === "?" ? ask(lx / 2 + 2, ty + (rows * u) / 2, 15) : num(lx / 2 + 2, ty + (rows * u) / 2 + 9, side, 26);
  const say = (v: number | "?" | null) => (v === "?" ? "a question mark" : String(v));
  return svg(W, H, `A grid of squares, ${say(side)} rows, split into parts of ${top.map(say).join(" and ")} columns${inner.some((v) => v !== null) ? `; inside the parts: ${inner.map((v) => (v === null ? "nothing" : say(v))).join(" and ")}` : ""}.`, s);
}

/** A strip model: `k` equal parts, each with `size` (or "?") inside, and the whole (`total`, or "?") over a bracket on top. */
export function strip(k: number, size: number | "?", total: number | "?"): string {
  const L = Math.max(300, Math.min(440, 44 * k)), x0 = 18, W = L + 36, by = 62, h = 50, H = by + h + 16, w = L / k;
  let s = card(W, H);
  s += `<path d="M${x0} 52V42H${x0 + L}V52M${x0 + L / 2} 42V38" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;
  s += total === "?" ? ask(x0 + L / 2, 22, 15) : `<rect x="${x0 + L / 2 - 30}" y="8" width="60" height="30" rx="6" fill="#fffaf0"/>` + num(x0 + L / 2, 32, total, 26);
  for (let i = 0; i < k; i++) {
    const x = x0 + i * w;
    s += `<rect x="${x}" y="${by}" width="${w}" height="${h}" fill="${FILL[i % 2]}" ${S2}/>`;
    // a narrow part gets a big red question mark without its box, so it stays readable on a phone
    s += size !== "?" ? num(x + w / 2, by + h / 2 + 9, size, Math.min(26, w * 0.6)) : w >= 40 ? ask(x + w / 2, by + h / 2, 16) : num(x + w / 2, by + h / 2 + 11, "?", 30, C.red);
  }
  const say = (v: number | "?") => (v === "?" ? "a question mark" : String(v));
  return svg(W, H, `A strip model: ${k} equal parts, each ${say(size)}; the whole is ${say(total)}.`, s);
}

/** A figure of unit squares: one string per row; "#", "x", "o" a yellow, blue or pink square, "1" to "4" a yellow half
 * square with its square corner top left, top right, bottom right or bottom left, "." an empty square, " " outside. */
export type Fig = { cells: string[]; name?: string };
const TILE: Record<string, string> = { "#": FILL[0], x: FILL[1], o: FILL[2] };
export function figs(list: Fig[], unit?: "tri" | "half", grid?: boolean, outline?: boolean): string {
  const cols = (f: Fig) => Math.max(...f.cells.map((r) => r.length)), rows = (f: Fig) => f.cells.length;
  const named = list.some((f) => f.name), wide = list.reduce((a, f) => a + cols(f), 0) + (list.length - 1) * 1.4;
  const two = list.length === 4 && wide > 15;
  const lines: Fig[][] = two ? [list.slice(0, 2), list.slice(2)] : [list];
  const lineW = (l: Fig[]) => l.reduce((a, f) => a + cols(f), 0) + (l.length - 1) * 1.4;
  const maxW = Math.max(...lines.map(lineW)), maxH = lines.reduce((a, l) => a + Math.max(...l.map(rows)), 0);
  const u = Math.max(12, Math.min(30, Math.floor(330 / maxW), Math.floor((two ? 300 : 230) / maxH))), pad = 16, lab = named ? 30 : 0;
  const W = pad * 2 + maxW * u, H = pad + lines.reduce((a, l) => a + Math.max(...l.map(rows)) * u + lab + 10, 0) + 6;
  let s = card(W, H), y = pad;
  for (const l of lines) {
    let x = pad + ((maxW - lineW(l)) * u) / 2;
    const lh = Math.max(...l.map(rows));
    for (const f of l) {
      const fc = cols(f), fr = rows(f), fy = y + ((lh - fr) * u) / 2;
      if (grid) for (let r = 0; r < fr; r++) for (let c = 0; c < fc; c++) s += `<rect x="${x + c * u}" y="${fy + r * u}" width="${u}" height="${u}" fill="#ffffff" stroke="#9c8bb0" stroke-width="0.8"/>`;
      f.cells.forEach((row, r) => [...row].forEach((ch, c) => {
        const X0 = x + c * u, Y0 = fy + r * u, X1 = X0 + u, Y1 = Y0 + u;
        if (TILE[ch]) {
          s += `<rect x="${X0}" y="${Y0}" width="${u}" height="${u}" fill="${TILE[ch]}" ${S2}/>`;
          if (unit === "tri") s += `<path d="M${X0} ${Y0}L${X1} ${Y1}" stroke="${INK}" stroke-width="1.6"/>`;
          if (unit === "half") s += `<path d="M${X0 + u / 2} ${Y0}V${Y1}" stroke="${INK}" stroke-width="1.6"/>`;
        } else if ("1234".includes(ch)) {
          const pts = { 1: [[X0, Y0], [X1, Y0], [X0, Y1]], 2: [[X0, Y0], [X1, Y0], [X1, Y1]], 3: [[X1, Y0], [X1, Y1], [X0, Y1]], 4: [[X0, Y0], [X1, Y1], [X0, Y1]] }[ch as "1"]!;
          s += `<path d="M${pts.map((p) => p.join(" ")).join("L")}Z" fill="${FILL[0]}" ${S2}/>`;
        }
      }));
      if (outline) s += `<rect x="${x}" y="${fy}" width="${fc * u}" height="${fr * u}" fill="none" stroke="${INK}" stroke-width="2.8"/>`;
      if (f.name) s += num(x + (fc * u) / 2, y + lh * u + 26, f.name, 24);
      x += (fc + 1.4) * u;
    }
    y += lh * u + lab + 10;
  }
  const what = unit === "tri" ? "squares cut into 2 triangles" : unit === "half" ? "squares cut into 2 halves" : "unit squares";
  return svg(W, H, list.length > 1 ? `Figures ${list.map((f) => f.name).join(", ")}, made of ${what}${grid ? " on grid paper" : ""}.` : `A figure made of ${what}${grid ? " on grid paper" : ""}${outline ? ", inside the outline of a rectangle" : ""}.`, s);
}

/** The corners of a w × h rectangle with [x, width, depth] cut out of its top, clockwise from the top left. */
export function rlabPts(w: number, h: number, notch?: [number, number, number]): [number, number][] {
  if (!notch) return [[0, 0], [w, 0], [w, h], [0, h]];
  const [nx, nw, nh] = notch;
  if (nx === 0) return [[nw, 0], [w, 0], [w, h], [0, h], [0, nh], [nw, nh]];
  if (nx + nw === w) return [[0, 0], [nx, 0], [nx, nh], [w, nh], [w, h], [0, h]];
  return [[0, 0], [nx, 0], [nx, nh], [nx + nw, nh], [nx + nw, 0], [w, 0], [w, h], [0, h]];
}
type XY = [number, number];
const f1 = (n: number) => n.toFixed(1);
export type Rlab = { w: number; h: number; labels: (string | null)[]; notch?: [number, number, number]; hole?: [number, number, number, number]; holeLabels?: [string | null, string | null]; cuts?: [number, number, number, number][]; marks?: [number, number, string][] };
/** A figure drawn to scale, each side's length (`labels`, one per side from the top left, clockwise; null for none) outside it. */
export function rlab(p: Rlab): string {
  const u = Math.max(12, Math.min(32, Math.floor(280 / p.w), Math.floor(160 / p.h))), lx = 86, ty = 42, W = lx * 2 + p.w * u, H = ty * 2 + p.h * u;
  const P = rlabPts(p.w, p.h, p.notch), X = (x: number) => lx + x * u, Y = (y: number) => ty + y * u;
  let s = card(W, H);
  s += `<path d="M${P.map(([x, y]) => `${X(x)} ${Y(y)}`).join("L")}Z" fill="${FILL[0]}" ${S}/>`;
  if (p.hole) { const [hx, hy, hw, hh] = p.hole; s += `<rect x="${X(hx)}" y="${Y(hy)}" width="${hw * u}" height="${hh * u}" fill="#ffffff" ${S}/>`; }
  for (const [x1, y1, x2, y2] of p.cuts ?? []) s += `<path d="M${X(x1)} ${Y(y1)}L${X(x2)} ${Y(y2)}" stroke="${INK}" stroke-width="2" stroke-dasharray="6 5"/>`;
  const taken: Box[] = (p.marks ?? []).map(([x, y]) => boxAt(X(x), Y(y), 20, 24)), walls = [...P.map(([x, y], i): [XY, XY] => [[X(x), Y(y)], [X(P[(i + 1) % P.length][0]), Y(P[(i + 1) % P.length][1])]]), ...(p.cuts ?? []).map(([a, b, c, d]): [XY, XY] => [[X(a), Y(b)], [X(c), Y(d)]])];
  P.forEach(([x1, y1], i) => {
    const t = p.labels[i];
    if (!t) return;
    const [x2, y2] = P[(i + 1) % P.length], nx = Math.sign(y2 - y1), ny = -Math.sign(x2 - x1), mx = X((x1 + x2) / 2), my = Y((y1 + y2) / 2);
    // beside the middle of its side; if another length is there, further out or inside the figure at the same side
    const color = t === "?" ? C.red : INK, fs = t === "?" ? 32 : 26, w = t.length * fs * 0.5, h = 25, dx = nx * (9 + w / 2), dy = ny * 21, L = Math.abs(X(x2) - X(x1)) + Math.abs(Y(y2) - Y(y1));
    const [cx, cy] = fit([[mx + dx, my + dy], ...[0.25, -0.25].map((k): XY => [mx + dx + (ny ? k * L : 0), my + dy + (nx ? k * L : 0)]), [mx - dx, my - dy], ...[0.25, -0.25].map((k): XY => [mx - dx + (ny ? k * L : 0), my - dy + (nx ? k * L : 0)]), ...[16, 32, 48, 64].map((k): XY => [mx + dx + nx * k, my + dy + ny * k])], w, h, taken, walls, [4, 4, W - 4, H - 4]);
    s += `<text x="${f1(cx)}" y="${f1(cy + 9)}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="${color}">${t}</text>`;
  });
  if (p.hole && p.holeLabels) {
    const [hx, hy, hw, hh] = p.hole, [a, b] = p.holeLabels;
    // inside the white rectangle (at least 3 squares each way): its width along the top, its height at the left
    if (a) s += `<text x="${X(hx + hw / 2)}" y="${Y(hy) + 28}" text-anchor="middle" font-size="${a === "?" ? 32 : 26}" font-weight="700" fill="${a === "?" ? C.red : INK}">${a}</text>`;
    if (b) s += `<text x="${X(hx) + 6}" y="${Y(hy + hh / 2) + 20}" text-anchor="start" font-size="${b === "?" ? 32 : 26}" font-weight="700" fill="${b === "?" ? C.red : INK}">${b}</text>`;
  }
  for (const [x, y, t] of p.marks ?? []) s += num(X(x), Y(y) + 9, t, 26);
  const shape = p.notch ? "A figure made of rectangles" : "A rectangle";
  return svg(W, H, `${shape}, its sides marked ${p.labels.filter(Boolean).join(", ")}${p.hole ? `, with a white rectangle inside${p.holeLabels ? ` marked ${p.holeLabels.filter(Boolean).join(", ")}` : ""}` : ""}.`, s);
}

/** A scaled bar graph: a scale from 0 to `max` with a line and a number every `by`; bars standing, or across with
 * `across`; the bar of `ask` not drawn (a red question mark at its start). */
export function sbars(labels: string[], vals: number[], max: number, by: number, across = false, ask_?: number): string {
  const n = labels.length, steps = max / by, digits = String(max).length;
  const label = `A bar graph with a scale from 0 to ${max} counting by ${by}: ${labels.map((l, i) => (i === ask_ ? `${l} not drawn yet` : `${l} ${vals[i]}`)).join(", ")}.`;
  const txt = (x: number, y: number, t: string | number, size: number, anchor = "middle") => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" font-weight="700" fill="${INK}">${t}</text>`;
  if (across) {
    const lw = Math.max(...labels.map((l) => l.length)) * 12 + 6, sp = Math.max(30, digits * 15 + 8), pw = steps * sp, u = pw / max, rh = n <= 3 ? 30 : 32, x0 = lw + 14, y0 = 8, W = x0 + pw + 26, H = y0 + n * rh + 36;
    let s = card(W, H);
    for (let k = 0; k <= steps; k++) s += `<path d="M${x0 + k * sp} ${y0}V${y0 + n * rh}" stroke="#c9b48a" stroke-width="1.6"/>` + txt(x0 + k * sp, y0 + n * rh + 28, k * by, digits > 2 ? 20 : 23);
    labels.forEach((l, i) => {
      const y = y0 + i * rh + 3, [f, e] = barHue(l, i);
      s += txt(lw + 6, y + rh * 0.62, l, 22, "end");
      if (i === ask_) s += ask(x0 + 18, y + rh / 2 - 3, 12);
      else if (vals[i] > 0) s += `<rect x="${x0}" y="${y}" width="${vals[i] * u}" height="${rh - 6}" rx="3" fill="${f}" stroke="${e}" stroke-width="2"/>`;
    });
    return svg(W, H, label, s + `<path d="M${x0} ${y0 - 2}V${y0 + n * rh}H${x0 + pw + 10}" fill="none" ${S2}/>`);
  }
  const ph = Math.max(110, steps * 26), u = ph / max, bw = 74, gap = 26, x0 = digits * 13 + 22, y0 = 14, W = x0 + n * (bw + gap) + 12, H = y0 + ph + 44, yb = y0 + ph;
  let s = card(W, H);
  for (let k = 0; k <= steps; k++) { const Y = yb - k * by * u; s += `<path d="M${x0} ${Y}H${W - 12}" stroke="#c9b48a" stroke-width="1.6"/>` + txt(x0 - 8, Y + 8, k * by, digits > 2 ? 20 : 22, "end"); }
  labels.forEach((l, i) => {
    const x = x0 + gap / 2 + i * (bw + gap), [f, e] = barHue(l, i);
    if (i === ask_) s += ask(x + bw / 2, yb - 22);
    else if (vals[i] > 0) s += `<rect x="${x}" y="${yb - vals[i] * u}" width="${bw}" height="${vals[i] * u}" rx="3" fill="${f}" stroke="${e}" stroke-width="2"/>`;
    s += txt(x + bw / 2, yb + 31, l, l.length > 7 ? 19 : 22);
  });
  return svg(W, H, label, s + `<path d="M${x0} ${y0 - 4}V${yb}H${W - 10}" fill="none" ${S2}/>`);
}

/** A tally chart with words: one row per kind, its word at the start, then its tally marks (a fifth mark across each 4). */
export function tally3(rows: [string, number][]): string {
  const lw = Math.max(...rows.map(([l]) => l.length)) * 12.5 + 18, most = Math.max(...rows.map(([, v]) => v)), mw = Math.max(150, Math.ceil(most / 5) * 44 + 16), W = lw + mw + 18, rh = 46, H = rows.length * rh + 14;
  let s = card(W, H);
  rows.forEach(([l, v], ri) => {
    const y = 7 + ri * rh, x0 = lw + 8;
    s += `<rect x="8" y="${y}" width="${lw - 6}" height="${rh - 4}" rx="6" fill="#f2e6c8" stroke="${INK}" stroke-width="1.4"/>` + num(8 + (lw - 6) / 2, y + 29, l, 22)
      + `<rect x="${x0}" y="${y}" width="${mw}" height="${rh - 4}" rx="4" fill="none" stroke="#d8c8a8" stroke-width="1.2"/>`;
    for (let k = 0; k < v; k++) {
      const g = Math.floor(k / 5), j = k % 5, gx = x0 + 14 + g * 44;
      s += j < 4 ? `<path d="M${gx + j * 8} ${y + 8}V${y + 34}" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>` : `<path d="M${gx - 5} ${y + 30}L${gx + 29} ${y + 12}" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`;
    }
  });
  return svg(W, H, `A tally chart: ${rows.map(([l, v]) => `${l} ${v}`).join(", ")}.`, s);
}
