// Math mode M9, Grade 4 Topic 14 "Algebra: Generate and Analyze Patterns": a pattern row. Cells hold flat shapes
// (shape, color, turn), numbers (written with commas) or a red question-mark box; a long row wraps onto a second line,
// so the picture stays wide on a phone (`perLine` sets the cells per line). `nums` writes each cell's place under it;
// `more` ends the row with "…" (the pattern goes on).
import { C, INK, S, S2 } from "./art-kit";
import { flat, type FlatKind } from "./art-shapes";

export type PCell = { s: FlatKind; c: number; rot?: number } | { n: number } | "?";

const card = (W: number, H: number) => `<rect class="bgc" x="2" y="5" width="${W}" height="${H}" rx="10" fill="#2b124826"/><rect class="bgc" x="0" y="0" width="${W}" height="${H}" rx="10" fill="#fffaf0" ${S}/>`;
const svg = (W: number, H: number, label: string, s: string) => `<svg class="art qz-count" viewBox="-2 -2 ${W + 6} ${H + 9}" role="img" aria-label="${label}">${s}</svg>`;
const txt = (x: number, y: number, t: string, size: number, fill = INK) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="700" fill="${fill}">${t}</text>`;
const ask = (x: number, y: number, w: number) => `<rect x="${x - w / 2}" y="${y - 19}" width="${w}" height="38" rx="6" fill="#ffffff" stroke="${C.red}" stroke-width="2.6"/>${txt(x, y + 9, "?", 27, C.red)}`;
const cm = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
const isNum = (c: PCell): c is { n: number } => typeof c === "object" && "n" in c;

export function prow(cells: PCell[], nums = false, more = false, perLine?: number): string {
  const numbers = cells.some(isNum), per = perLine ?? (numbers ? 6 : 8);
  const cw = numbers ? Math.max(64, 13 * Math.max(...cells.map((c) => (isNum(c) ? cm(c.n).length : 1))) + 18) : 54;
  const lines: PCell[][] = [];
  for (let i = 0; i < cells.length; i += per) lines.push(cells.slice(i, i + per));
  const pad = 14, gap = numbers ? 16 : 6, rh = numbers ? 50 : 54, lab = nums ? 18 : 0, dots = more ? 30 : 0;
  const lw = (k: number) => k * cw + (k - 1) * gap, W = pad * 2 + Math.max(...lines.map((l) => lw(l.length))) + dots, H = pad + lines.length * (rh + lab + 10) + 4;
  let s = card(W, H), y = pad, at = 0;
  lines.forEach((l, li) => {
    l.forEach((c, i) => {
      const x = pad + i * (cw + gap), cx = x + cw / 2, cy = y + rh / 2;
      if (c === "?") s += ask(cx, cy, numbers ? cw - 8 : 38);
      else if (isNum(c)) s += `<rect x="${x}" y="${y}" width="${cw}" height="${rh}" rx="6" fill="#efe2c4" ${S2}/>` + txt(cx, cy + 9, cm(c.n), 25);
      else s += flat(c.s, cx, cy, 20, c.c, c.rot ?? 0);
      if (numbers && i < l.length - 1) s += `<path d="M${x + cw + 4} ${cy}h${gap - 10}m-5 -5l5 5l-5 5" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;
      if (nums) s += txt(cx, y + rh + 15, String(at + i + 1), 13, "#7a6a90");
    });
    at += l.length;
    if (more && li === lines.length - 1) s += txt(pad + lw(l.length) + 18, y + rh / 2 + 8, "…", 26);
    y += rh + lab + 10;
  });
  const said = cells.map((c) => (c === "?" ? "a question mark" : isNum(c) ? cm(c.n) : `a ${c.s}`)).join(", ");
  return svg(W, H, `A pattern: ${said}${more ? ", and so on" : ""}.`, s);
}
