// Math mode M9, Grade 8 Topic 4: pictures for data with two variables.
// - `scat`: a scatter plot. `nx`, `ny` spaces across and up, `sx`, `sy` what a space stands for, `x0`, `y0` where the axes start (0).
//   `pts` in the numbers of the axes; `lab`: letters beside some of them ("" for none); `lns`: straight lines without dots, drawn to
//   the edges through two places, the second one red and dashed; `ring`: places of a line marked with a red ring.
//   `bare`: axes without numbers. `sm`: narrow and high, for a picture that is an answer.
// - `tway`: a two-way table. The last column or row named "Total" is tinted; "?" is a red question mark, "" stays empty.
//   `sm`: for an answer: a name of two words stands in two lines, so the table is narrow and its letters are large on a phone.
import { C, INK, S } from "./art-kit";
import { card, f1 } from "./art-area";

type XY = [number, number];
export type Scat = { kind: "scat"; nx: number; ny: number; sx: number; sy: number; x0?: number; y0?: number; pts: XY[]; lab?: string[]; lns?: { p: [XY, XY]; n?: string }[]; ring?: XY[]; xl?: string; yl?: string; bare?: true; sm?: true };
export type TWay = { kind: "tway"; cols: string[]; rows: string[]; v: string[][]; sm?: true };

const com = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
const txt = (x: number, y: number, t: string, a = "middle", f = 19, fill: string = INK) => `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${a}" font-size="${f}" font-weight="700" fill="${fill}" stroke="#fffaf0" stroke-width="4" paint-order="stroke" stroke-linejoin="round">${t}</text>`;

export function scat(p: Scat): string {
  const cw = p.sm ? 160 / p.nx : 300 / p.nx, ch = (p.sm ? 150 : 138) / p.ny, FS = p.sm ? 21 : 19, a0 = p.x0 ?? 0, b0 = p.y0 ?? 0, wide = (t: string) => t.length * FS * 0.56;
  const ox = p.bare ? 24 : 22 + Math.max(...Array.from({ length: p.ny + 1 }, (_, i) => wide(com(b0 + i * p.sy)))), top = p.yl ? 38 : 24, oy = top + p.ny * ch, X = (v: number) => ox + ((v - a0) / p.sx) * cw, Y = (v: number) => oy - ((v - b0) / p.sy) * ch, ax = ox + p.nx * cw;
  let g = "", s = "";
  for (let i = 1; i <= p.nx; i++) g += `M${f1(ox + i * cw)} ${f1(oy)}V${f1(oy - p.ny * ch)}`;
  for (let i = 1; i <= p.ny; i++) g += `M${f1(ox)} ${f1(oy - i * ch)}H${f1(ax)}`;
  s += `<rect x="${f1(ox)}" y="${f1(oy - p.ny * ch)}" width="${f1(p.nx * cw)}" height="${f1(p.ny * ch)}" fill="#ffffff"/>${p.bare ? "" : `<path d="${g}" stroke="#c9d5e6" stroke-width="1.2" fill="none"/>`}`;
  s += `<path d="M${f1(ox)} ${f1(oy)}H${f1(ax + 11)}m-6 -5l6 5l-6 5M${f1(ox)} ${f1(oy)}V${f1(oy - p.ny * ch - 10)}m-5 6l5 -6l5 6" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`;
  (p.lns ?? []).forEach((l, i) => {
    const [[x1, y1], [x2, y2]] = l.p, m = (y2 - y1) / (x2 - x1), at = (x: number) => y1 + m * (x - x1), xe = a0 + p.nx * p.sx, ye = b0 + p.ny * p.sy, c = i ? C.red : C.deep;
    const inX = (y: number) => x1 + (y - y1) / m, cl = (x: number) => (at(x) > ye ? inX(ye) : at(x) < b0 ? inX(b0) : x), u = cl(a0), w = cl(xe);
    s += `<path d="M${f1(X(u))} ${f1(Y(at(u)))}L${f1(X(w))} ${f1(Y(at(w)))}" fill="none" stroke="${c}" stroke-width="${p.sm ? 3.8 : 3}" stroke-linecap="round"${i ? ` stroke-dasharray="7 5"` : ""}/>${l.n ? txt(X(w) - 8, Y(at(w)) + (m > 0 ? 22 : -8), l.n, "middle", 21, c) : ""}`;
  });
  const R = p.sm ? 5.4 : 5;
  for (const [x, y] of p.pts) s += `<circle cx="${f1(X(x))}" cy="${f1(Y(y))}" r="${R}" fill="#e08a2e" stroke="${INK}" stroke-width="1.5"/>`;
  for (const [x, y] of p.ring ?? []) s += `<circle cx="${f1(X(x))}" cy="${f1(Y(y))}" r="7.5" fill="none" stroke="${C.red}" stroke-width="3"/>`;
  if (!p.bare) {
    const ex = p.sm || p.nx > 8 ? 2 : 1, ey = p.sm && p.ny > 5 ? 2 : 1;
    for (let i = a0 ? 0 : 1; i <= p.nx; i++) if (i % ex === 0) s += txt(ox + i * cw, oy + 21, com(a0 + i * p.sx), "middle", FS);
    for (let i = b0 ? 0 : 1; i <= p.ny; i++) if (i % ey === 0) s += txt(ox - 7, oy - i * ch + 6, com(b0 + i * p.sy), "end", FS);
    if (!a0 && !b0) s += txt(ox - 7, oy + 19, "0", "end", FS);
  }
  (p.lab ?? []).forEach((t, i) => { if (t) { const [x, y] = p.pts[i]; s += txt(X(x) + 9, Y(y) - 6, t, "start", 22, C.red); } });
  const low = p.bare ? 6 : 24;
  if (p.yl) s += txt(p.bare ? ox + 9 : 14, 21, p.yl, "start", FS);
  if (p.xl) s += txt(ax + 10, oy + low + 19, p.xl, "end", FS);
  const W = Math.max(ax + 24, 20 + wide(p.yl ?? "")), H = oy + low + (p.xl ? 27 : 9), at = ([x, y]: XY, i = -1) => `${p.lab?.[i] ? `${p.lab[i]} at ` : ""}(${x}, ${y})`;
  return card([8, 4, W - 8, H - 4], `A scatter plot${p.xl ? `, ${p.xl} across and ${p.yl} up` : ""}, with dots at ${p.pts.map((c, i) => at(c, i)).join(", ")}${(p.lns ?? []).map((l) => `; a line${l.n ? ` ${l.n}` : ""} through ${at(l.p[0])} and ${at(l.p[1])}`).join("")}.`, s);
}

export function tway(p: TWay): string {
  const FS = 23, rh = p.sm ? 58 : 38, gap = p.sm ? 12 : 22, parts = (t: string) => (p.sm ? t.split(" ") : [t]), len = (l: string[]) => Math.max(...l.flatMap(parts).map((t) => t.length)) * FS * 0.55, hw = len(p.rows) + gap, cw = p.cols.map((h, i) => Math.max(p.sm ? 52 : 64, len([h, ...p.v.map((r) => r[i])]) + gap)), W = hw + cw.reduce((a, b) => a + b, 0) + 20, H = (p.rows.length + 1) * rh + 20;
  const cell = (x: number, y: number, w: number, t: string, fill: string) => `<rect x="${f1(x)}" y="${y}" width="${f1(w)}" height="${rh}" fill="${fill}" ${S}/>${t === "?" ? `<text x="${f1(x + w / 2)}" y="${y + rh / 2 + 9}" text-anchor="middle" font-size="27" font-weight="800" fill="${C.red}">?</text>` : parts(t).map((w1, i, l) => `<text x="${f1(x + w / 2)}" y="${y + rh / 2 + 8 + (i - (l.length - 1) / 2) * 23}" text-anchor="middle" font-size="${FS}" font-weight="700" fill="${INK}">${w1}</text>`).join("")}`;
  let s = "", x = 10 + hw;
  p.cols.forEach((h, i) => {
    s += cell(x, 10, cw[i], h, "#d5e8f8");
    p.v.forEach((r, k) => { s += cell(x, 10 + (k + 1) * rh, cw[i], r[i], h === "Total" || p.rows[k] === "Total" ? "#fdf1d3" : "#ffffff"); });
    x += cw[i];
  });
  p.rows.forEach((h, k) => { s += cell(10, 10 + (k + 1) * rh, hw, h, "#cfe8cf"); });
  return card([2, 2, W - 2, H - 2], `A two-way table with the columns ${p.cols.join(", ")}. ${p.rows.map((h, k) => `${h}: ${p.v[k].map((t) => t || "empty").join(", ")}`).join(". ")}.`, s);
}
