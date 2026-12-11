// Math mode M9 (Grade 3): models of a strategy, drawn from the question's numbers so the test can read every number back:
// - mtable: a part of the multiplication table (Topic 5): × in the corner, the factors on top and on the left, the
//   products in the cells; one cell or one factor can be a red question mark, some cells left empty;
// - area: a grid of squares split into a ten and the ones (Topic 5: a one-digit number times a teen number), the
//   sides written on top and on the left, the product of each part (or a question mark) in a box inside it;
// - strip: a strip model (Topic 5): one strip cut into equal parts, each part's size (or a question mark) inside it,
//   the whole (or a question mark) over a bracket on top.
// The game's own style: paper card, purple ink outline, soft festival colours.
import { C, INK, S, S2 } from "./art-kit";

const card = (W: number, H: number) => `<rect class="bgc" x="2" y="5" width="${W}" height="${H}" rx="10" fill="#2b124826"/><rect class="bgc" x="0" y="0" width="${W}" height="${H}" rx="10" fill="#fffaf0" ${S}/>`;
const svg = (W: number, H: number, label: string, s: string) => `<svg class="art qz-count" viewBox="-2 -2 ${W + 6} ${H + 9}" role="img" aria-label="${label}">${s}</svg>`;
const num = (x: number, y: number, t: string | number, size = 16, fill = INK) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="700" fill="${fill}">${t}</text>`;
/** A box with a red question mark, centred on (x, y). */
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
