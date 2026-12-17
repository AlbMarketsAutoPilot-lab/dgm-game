// Math mode M9 (Grade 1, Topic 14 "Reason with Shapes and Their Attributes"): shapes drawn on dot paper from their
// corners (any triangle, square, rectangle, pentagon, hexagon, open or closed), several shapes on one card, a Venn
// diagram with two labeled rings, pieces put together into a bigger shape (or with one piece missing), solid shapes
// stacked into a new shape, and solids turned on their side. Every picture is drawn from its data, so the test can work
// out every answer from that data. The game's style: the purple ink outline, soft shadows, paper cards.
import { C, INK, S, S2 } from "./art-kit";
import { solid, solidDefs, type SolidKind } from "./art-shapes";

export type Pt = [number, number];
/** A shape on dot paper: its corners on the grid (x to the right, y down), in order; `open`: the last corner does not
 * join the first; `curve`: a smooth line through the points instead of straight sides; `hi`: the side from corner hi to
 * corner hi + 1 is drawn red; `over` (Grade 2 Topic 14): the dots on and inside the shape are drawn over it, so the
 * spaces along its sides can be counted. Grade 3 Topic 15: `ticks`, equal sides get the same number of small marks (a side
 * whose length no other side has gets none); `rt`, each right angle gets a small square in its corner. Grade 4 Topic 16:
 * `names`, a capital letter outside each corner, in order; `axes`, red dashed lines (lines of symmetry), each from one
 * end to the other in grid steps. */
export type GeoShape = { pts: Pt[]; c: number; open?: boolean; curve?: boolean; hi?: number; over?: boolean; ticks?: boolean; rt?: boolean; names?: string[]; axes?: [Pt, Pt][] };
/** A piece of a shape put together: a polygon, or a part of a circle [cx, cy, r, from°, to°] (0° to the right, turning
 * down). */
export type Piece = { name: string; pts?: Pt[]; arc?: [number, number, number, number, number] };

const PAL: [string, string][] = [["#5b8fd9", "#a9c6f0"], ["#6fb352", "#b4dea0"], ["#e8862f", "#f6c08f"], ["#f2c230", "#f9e39a"], ["#e8607f", "#f5aec0"], ["#9b6bd3", "#cdb2ee"]];
const pal = (c: number) => PAL[((c % PAL.length) + PAL.length) % PAL.length];
const f2 = (n: number) => n.toFixed(2);
const card = (W: number, H: number) => `<rect class="bgc" x="2" y="5" width="${W}" height="${H}" rx="10" fill="#2b124826"/><rect class="bgc" x="0" y="0" width="${W}" height="${H}" rx="10" fill="#fffaf0" ${S}/>`;
const svg = (W: number, H: number, label: string, body: string) => `<svg class="art qz-count" viewBox="-2 -2 ${W + 6} ${H + 9}" role="img" aria-label="${label}">${body}</svg>`;

/** A smooth path through points (Catmull-Rom), closed or open. */
function smooth(p: Pt[], closed: boolean): string {
  const n = p.length, at = (i: number) => (closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${f2(p[0][0])} ${f2(p[0][1])}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    d += `C${f2(b[0] + (c[0] - a[0]) / 6)} ${f2(b[1] + (c[1] - a[1]) / 6)} ${f2(c[0] - (e[0] - b[0]) / 6)} ${f2(c[1] - (e[1] - b[1]) / 6)} ${f2(c[0])} ${f2(c[1])}`;
  }
  return closed ? d + "Z" : d;
}
/** One shape at offset (ox, oy), u pixels for one step of the grid. */
function shapeAt(s: GeoShape, ox: number, oy: number, u: number): string {
  const P = s.pts.map(([x, y]) => [ox + x * u, oy + y * u] as Pt), [base, light] = pal(s.c), w = Math.max(1.6, u / 12);
  const d = s.curve ? smooth(P, !s.open) : "M" + P.map(([x, y]) => `${f2(x)} ${f2(y)}`).join("L") + (s.open ? "" : "Z");
  let out: string;
  if (s.open) out = `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${f2(w + 5)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${base}" stroke-width="${f2(w + 1.4)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  else out = `<path d="${d}" fill="#2b124822" transform="translate(2 3)"/><path d="${d}" fill="${base}" stroke="${INK}" stroke-width="${f2(w + 0.8)}" stroke-linejoin="round"/>`
    + `<path d="${d}" fill="${light}" opacity=".35" transform="translate(${f2(-1.5)} ${f2(-1.5)})"/><path d="${d}" fill="none" stroke="${INK}" stroke-width="${f2(w + 0.8)}" stroke-linejoin="round"/>`;
  if (s.hi !== undefined) { const [a, b] = [P[s.hi], P[(s.hi + 1) % P.length]]; out += `<path d="M${f2(a[0])} ${f2(a[1])}L${f2(b[0])} ${f2(b[1])}" stroke="#d93b3b" stroke-width="${f2(w + 3.4)}" stroke-linecap="round"/>`; }
  if (!s.open && !s.curve && (s.ticks || s.rt)) out += marks(s.pts, P, u);
  for (const [a, b] of s.axes ?? []) out += `<path d="M${f2(ox + a[0] * u)} ${f2(oy + a[1] * u)}L${f2(ox + b[0] * u)} ${f2(oy + b[1] * u)}" stroke="#fffaf0" stroke-width="5.4" stroke-linecap="round"/><path d="M${f2(ox + a[0] * u)} ${f2(oy + a[1] * u)}L${f2(ox + b[0] * u)} ${f2(oy + b[1] * u)}" stroke="#d93b3b" stroke-width="3" stroke-dasharray="7 5" stroke-linecap="round"/>`;
  if (s.names) {
    const cx = P.reduce((t, p) => t + p[0], 0) / P.length, cy = P.reduce((t, p) => t + p[1], 0) / P.length;
    P.forEach(([x, y], i) => { const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy) || 1; out += `<text x="${f2(x + (dx / d) * 14)}" y="${f2(y + (dy / d) * 14 + 6)}" text-anchor="middle" font-size="17" font-weight="800" fill="${INK}" stroke="#fffaf0" stroke-width="4" paint-order="stroke">${s.names![i]}</text>`; });
  }
  return out;
}
/** Grade 3 Topic 15: tick marks on equal sides and squares in right angles (from the corners on the grid). */
function marks(g: Pt[], P: Pt[], u: number): string {
  const n = g.length, len = g.map((a, i) => (g[(i + 1) % n][0] - a[0]) ** 2 + (g[(i + 1) % n][1] - a[1]) ** 2);
  const area = g.reduce((t, a, i) => t + a[0] * g[(i + 1) % n][1] - g[(i + 1) % n][0] * a[1], 0);
  const groups = [...new Set(len)].filter((l) => len.filter((x) => x === l).length > 1);
  let out = "";
  const ink = (d: string) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`;
  g.forEach((a, i) => {
    const b = g[(i + 1) % n], z = g[(i - 1 + n) % n], k = groups.indexOf(len[i]) + 1;
    const [A, B] = [P[i], P[(i + 1) % n]], L = Math.hypot(B[0] - A[0], B[1] - A[1]), [tx, ty] = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], [mx, my] = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
    if (k > 0) for (let j = 0; j < k; j++) { const o = (j - (k - 1) / 2) * 5, cx = mx + tx * o, cy = my + ty * o; out += ink(`M${f2(cx - ty * 6)} ${f2(cy + tx * 6)}L${f2(cx + ty * 6)} ${f2(cy - tx * 6)}`); }
    const u1: Pt = [z[0] - a[0], z[1] - a[1]], u2: Pt = [b[0] - a[0], b[1] - a[1]], turn = (a[0] - z[0]) * (b[1] - a[1]) - (a[1] - z[1]) * (b[0] - a[0]);
    if (u1[0] * u2[0] + u1[1] * u2[1] === 0 && Math.sign(turn) === Math.sign(area)) {
      const r = Math.min(u * 0.38, 12), l1 = Math.hypot(...u1), l2 = Math.hypot(...u2), p: Pt = P[i];
      const e1: Pt = [p[0] + (u1[0] / l1) * r, p[1] + (u1[1] / l1) * r], e2: Pt = [p[0] + (u2[0] / l2) * r, p[1] + (u2[1] / l2) * r], m: Pt = [e1[0] + e2[0] - p[0], e1[1] + e2[1] - p[1]];
      out += ink(`M${f2(e1[0])} ${f2(e1[1])}L${f2(m[0])} ${f2(m[1])}L${f2(e2[0])} ${f2(e2[1])}`);
    }
  });
  return out;
}
const box = (pts: Pt[]) => { const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
/** Dots of the grid from (x0, y0) to (x1, y1) in grid steps. */
const dots = (ox: number, oy: number, u: number, x0: number, y0: number, x1: number, y1: number) => {
  let s = "";
  for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) s += `<circle cx="${f2(ox + x * u)}" cy="${f2(oy + y * u)}" r="${f2(Math.max(1.3, u / 16))}" fill="#b9a8cf"/>`;
  return s;
};
const SIDES = (s: GeoShape) => (s.curve ? "a curved shape" : `a shape with ${s.open ? s.pts.length - 1 : s.pts.length} straight lines`);

/** One shape on dot paper. */
export function geo(s: GeoShape): string {
  const [x0, y0, x1, y1] = box(s.pts), u = Math.min(34, 132 / Math.max(x1 - x0, y1 - y0, 2)), W = (x1 - x0 + 2) * u, H = (y1 - y0 + 2) * u;
  const ox = u - x0 * u, oy = u - y0 * u;
  return svg(W, H, `On dot paper: ${SIDES(s)}${s.open ? ", open" : ", closed"}.`, card(W, H) + dots(ox, oy, u, x0 - 1, y0 - 1, x1 + 1, y1 + 1).replace(/<circle cx="(-?[\d.]+)" cy="(-?[\d.]+)"[^>]*\/>/g, (m, cx, cy) => (Number(cx) < 4 || Number(cy) < 4 || Number(cx) > W - 4 || Number(cy) > H - 4 ? "" : m)) + shapeAt(s, ox, oy, u) + (s.over ? overDots(ox, oy, u, x0, y0, x1, y1) : ""));
}
/** Dots drawn over a shape (dark, so they show on its color). */
const overDots = (ox: number, oy: number, u: number, x0: number, y0: number, x1: number, y1: number) => {
  let d = "";
  for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) d += `<circle cx="${f2(ox + x * u)}" cy="${f2(oy + y * u)}" r="${f2(Math.max(2.2, u / 11))}" fill="${INK}" opacity=".7"/>`;
  return d;
};

export const LETTERS = ["A", "B", "C", "D", "E", "F", "G", "H"];
/** Several shapes on one card, each in its own cell (letters under them when `letters`). */
/** `two`: up to 4 shapes in two rows, drawn bigger (Grade 2 Topic 13: square corners judged on the dots). */
export function geoMany(items: GeoShape[], letters = false, grid = false, two = false): string {
  const cols = items.length <= 4 && !two ? items.length : Math.ceil(items.length / 2), rows = Math.ceil(items.length / cols), u = 16, cw = 6 * u, ch = 6 * u + (letters ? 18 : 0);
  const W = cols * cw + 12, H = rows * ch + 12;
  let s = card(W, H);
  items.forEach((it, i) => {
    const [x0, y0, x1, y1] = box(it.pts), cx = 6 + (i % cols) * cw + cw / 2, cy = 6 + Math.floor(i / cols) * ch + 3 * u + 2;
    const ox = cx - ((x0 + x1) / 2) * u, oy = cy - ((y0 + y1) / 2) * u;
    if (grid) s += dots(ox, oy, u, x0, y0, x1, y1);
    s += shapeAt(it, ox, oy, u);
    if (letters) s += `<text x="${f2(cx)}" y="${f2(cy + 3 * u + 13)}" text-anchor="middle" font-size="15" font-weight="800" fill="${INK}">${LETTERS[i]}</text>`;
  });
  return svg(W, H, `${items.length} shapes${letters ? `, marked ${LETTERS.slice(0, items.length).join(", ")}` : ""}.`, s);
}

/** A Venn diagram: two rings with their labels; each thing (a shape on the grid, or a solid) drawn where it belongs:
 * L (left ring only), B (both), R (right ring only), O (outside both). */
/** `n` (Grade 4 Topic 8): a number in its place, written in place of a shape. */
export type VennItem = { shape?: GeoShape; s?: SolidKind; n?: number; c: number; where: "L" | "B" | "R" | "O" };
const SLOTS: Record<VennItem["where"], Pt[]> = { L: [[62, 92], [66, 146], [40, 120]], B: [[150, 90], [150, 146]], R: [[238, 92], [234, 146], [260, 120]], O: [[26, 34], [274, 34], [26, 206], [274, 206]] };
/** Numbers (Grade 4): inside each ring clear of its edge, and outside at the bottom corners, clear of the rings' names. */
const NSLOTS: Record<VennItem["where"], Pt[]> = { L: [[58, 92], [72, 130], [62, 166]], B: [[150, 96], [150, 150]], R: [[242, 92], [228, 130], [238, 166]], O: [[26, 206], [274, 206]] };
export function venn2(left: string, right: string, items: VennItem[]): string {
  const W = 300, H = 236, fs = items.some((x) => x.n !== undefined) ? 13 : 15; // numbers: "Multiples of 4" fits beside "Multiples of 6"
  let s = [0, 1, 2, 3, 4, 5].map(solidDefs).join("") + card(W, H)
    + `<circle cx="108" cy="120" r="80" fill="#5b8fd914" stroke="#5b8fd9" stroke-width="2.6"/><circle cx="192" cy="120" r="80" fill="#e8862f14" stroke="#e8862f" stroke-width="2.6"/>`
    + `<text x="94" y="30" text-anchor="middle" font-size="${fs}" font-weight="800" fill="#345f9e">${left}</text><text x="206" y="30" text-anchor="middle" font-size="${fs}" font-weight="800" fill="#a95a17">${right}</text>`;
  const used: Record<string, number> = { L: 0, B: 0, R: 0, O: 0 };
  for (const it of items) {
    const [x, y] = it.n !== undefined ? NSLOTS[it.where][used[it.where]++] : SLOTS[it.where][used[it.where]++];
    if (it.n !== undefined) s += `<text x="${x}" y="${y + 8}" text-anchor="middle" font-size="22" font-weight="800" fill="${INK}">${it.n}</text>`;
    else if (it.s) s += solid(it.s, x, y + 2, 0.42, it.c);
    else if (it.shape) { const [x0, y0, x1, y1] = box(it.shape.pts), u = 34 / Math.max(x1 - x0, y1 - y0, 2); s += shapeAt(it.shape, x - ((x0 + x1) / 2) * u, y - ((y0 + y1) / 2) * u, u); }
  }
  return svg(W, H, `Two rings: "${left}" and "${right}", with ${items.length} ${items.some((x) => x.n !== undefined) ? `numbers: ${items.map((x) => `${x.n} (${{ L: "left only", B: "both", R: "right only", O: "outside" }[x.where]})`).join(", ")}` : "shapes"}.`, s);
}

/** The path of a piece, u pixels a unit, at (ox, oy). */
function piecePath(p: Piece, ox: number, oy: number, u: number): string {
  if (p.arc) {
    const [cx, cy, r, a0, a1] = p.arc, rad = (a: number) => (a * Math.PI) / 180, X = (a: number) => ox + (cx + r * Math.cos(rad(a))) * u, Y = (a: number) => oy + (cy + r * Math.sin(rad(a))) * u;
    return `M${f2(ox + cx * u)} ${f2(oy + cy * u)}L${f2(X(a0))} ${f2(Y(a0))}A${f2(r * u)} ${f2(r * u)} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${f2(X(a1))} ${f2(Y(a1))}Z`;
  }
  return "M" + p.pts!.map(([x, y]) => `${f2(ox + x * u)} ${f2(oy + y * u)}`).join("L") + "Z";
}
const pieceBox = (p: Piece): number[] => (p.arc ? [p.arc[0] - p.arc[2], p.arc[1] - p.arc[2], p.arc[0] + p.arc[2], p.arc[1] + p.arc[2]] : box(p.pts!));
const middle = (p: Piece): Pt => {
  if (p.arc) { const [cx, cy, r, a0, a1] = p.arc, a = (((a0 + a1) / 2) * Math.PI) / 180; return [cx + 0.45 * r * Math.cos(a), cy + 0.45 * r * Math.sin(a)]; }
  return [p.pts!.reduce((a, q) => a + q[0], 0) / p.pts!.length, p.pts!.reduce((a, q) => a + q[1], 0) / p.pts!.length];
};
/** Pieces put together into a shape; `apart`: moved a little apart from the middle (to be fitted in the mind);
 * `gap`: that piece is missing, its place drawn dashed. */
export function tiles(pieces: Piece[], apart = false, gap?: number): string {
  const all = pieces.map(pieceBox), x0 = Math.min(...all.map((b) => b[0])), y0 = Math.min(...all.map((b) => b[1])), x1 = Math.max(...all.map((b) => b[2])), y1 = Math.max(...all.map((b) => b[3]));
  const g = apart ? 0.35 : 0, u = Math.min(64, 150 / Math.max(x1 - x0, y1 - y0)), pad = 22 + (apart ? 0.35 * u * 1.2 : 0), W = (x1 - x0) * u * (1 + g) + 2 * pad, H = (y1 - y0) * u * (1 + g) + 2 * pad;
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, cx = W / 2, cy = H / 2;
  let s = card(W, H);
  pieces.forEach((p, i) => {
    const [px, py] = middle(p), dx = (px - mx) * g * u, dy = (py - my) * g * u, d = piecePath(p, cx - mx * u + dx, cy - my * u + dy, u), [base, light] = pal([2, 0, 4, 1, 3, 5][i % 6]);
    if (i === gap) return void (s += `<path d="${d}" fill="#ffffff" stroke="${INK}" stroke-width="2" stroke-dasharray="5 4" stroke-linejoin="round"/>`);
    s += `<path d="${d}" fill="#2b124822" transform="translate(2 3)"/><path d="${d}" fill="${base}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><path d="${d}" fill="${light}" opacity=".3"/>`;
  });
  return svg(W, H, `${pieces.length} pieces: ${pieces.map((p) => p.name).join(", ")}${apart ? ", apart" : ", put together"}${gap === undefined ? "" : ", one missing"}.`, s);
}

/** Where each solid's bottom and top are, from its middle (size 1). */
const BOT: Record<SolidKind, number> = { sphere: 31, cube: 29, box: 22, cylinder: 30, cone: 27, pyramid: 28 };
const TOP: Record<SolidKind, number> = { sphere: -24, cube: -22, box: -15, cylinder: -28, cone: -36, pyramid: -38 };
/** Solid shapes put together: stacked from the bottom up, or (`side`) side by side. */
export function stack(items: SolidKind[], side = false): string {
  const k = 0.95, W = side ? 70 * items.length + 50 : 160;
  const H = side ? 150 : Math.max(150, items.reduce((a, s) => a + (BOT[s] - TOP[s]) * k, 0) + 60);
  let s = [0, 1, 2, 3, 4, 5].map(solidDefs).join("") + card(W, H);
  if (side) { const w = 44 * k; items.forEach((it, i) => (s += solid(it, W / 2 + (i - (items.length - 1) / 2) * w, H / 2 + 8, k, i % 2 ? 0 : 1))); }
  else { let y = H - 18; items.forEach((it, i) => { const yc = y - BOT[it] * k; s += solid(it, W / 2, yc, k, [1, 2, 4, 0][i % 4]); y = yc + TOP[it] * k; }); }
  return svg(W, H, `Solid shapes put together${side ? ", side by side" : ", from the bottom up"}: ${items.join(", ")}.`, s);
}

/** A solid shape turned: a cylinder lying on its side, a cone with its point down, a box standing on its end. */
export type Turned = "cylinder" | "cone" | "box";
export function turned(t: Turned, c = 0): string {
  const W = 130, H = 130, x = 65, y = 66, [base, light] = pal(c), dark = ["#345f9e", "#467f31", "#a95a17", "#b88d14", "#a93b58", "#6a41a0"][((c % 6) + 6) % 6];
  const grad = `<defs><linearGradient id="geoT${c}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${dark}"/><stop offset=".3" stop-color="${light}"/><stop offset=".55" stop-color="${base}"/><stop offset="1" stop-color="${dark}"/></linearGradient>`
    + `<linearGradient id="geoU${c}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${dark}"/><stop offset=".3" stop-color="${light}"/><stop offset=".55" stop-color="${base}"/><stop offset="1" stop-color="${dark}"/></linearGradient></defs>`;
  let s = grad + card(W, H);
  if (t === "cylinder") s += `<ellipse cx="${x + 3}" cy="${y + 28}" rx="40" ry="5" fill="#2b124826"/><path d="M${x - 34} ${y - 22}H${x + 26}A8 22 0 0 1 ${x + 26} ${y + 22}H${x - 34}A8 22 0 0 1 ${x - 34} ${y - 22}Z" fill="url(#geoT${c})" ${S2}/><ellipse cx="${x + 26}" cy="${y}" rx="8" ry="22" fill="${light}" ${S2}/>`;
  if (t === "cone") s += `<ellipse cx="${x + 3}" cy="${y + 42}" rx="10" ry="3" fill="#2b124826"/><path d="M${x - 28} ${y - 24}L${x} ${y + 40}L${x + 28} ${y - 24}Z" fill="url(#geoU${c})" ${S2}/><ellipse cx="${x}" cy="${y - 24}" rx="28" ry="9" fill="${light}" ${S2}/>`;
  if (t === "box") { const w = 30, h = 64, d = 14, x0 = x - w / 2 - d / 2, y0 = y - h / 2 + d / 2;
    s += `<ellipse cx="${x + 3}" cy="${y + h / 2 + d / 2 + 1}" rx="${w / 2 + 12}" ry="5" fill="#2b124826"/><path d="M${x0} ${y0}l${d} ${-d}h${w}l${-d} ${d}z" fill="${light}" ${S2}/><path d="M${x0 + w} ${y0}l${d} ${-d}v${h}l${-d} ${d}z" fill="${dark}" ${S2}/><rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="${base}" ${S2}/>`; }
  return svg(W, H, t === "cylinder" ? "A solid shape lying on its side." : t === "cone" ? "A solid shape with its point down." : "A solid shape standing on its end.", s);
}

/** Grade 2 Topic 14: a polygon (not on dot paper) with the length of each side written outside it ("12 cm"; "" no
 * label; "?" a red box). The corners `pts` are only the shape's look, scaled to the card; the labels give the lengths. */
export function peri(pts: Pt[], labels: string[], c: number): string {
  const [x0, y0, x1, y1] = box(pts), sc = Math.min(210 / Math.max(x1 - x0, 1), 120 / Math.max(y1 - y0, 1)), m = 74, mx0 = 104;
  const P = pts.map(([x, y]) => [mx0 + (x - x0) * sc, m - 12 + (y - y0) * sc] as Pt), W = (x1 - x0) * sc + 2 * mx0, H = (y1 - y0) * sc + 2 * m - 24;
  const [base, light] = pal(c), d = "M" + P.map(([x, y]) => `${f2(x)} ${f2(y)}`).join("L") + "Z";
  const cx = P.reduce((a, p) => a + p[0], 0) / P.length, cy = P.reduce((a, p) => a + p[1], 0) / P.length;
  let s = card(W, H) + `<path d="${d}" fill="#2b124822" transform="translate(2 3)"/><path d="${d}" fill="${light}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>`
    + `<path d="${d}" fill="${base}" opacity=".25"/>`;
  P.forEach((a, i) => {
    const b = P[(i + 1) % P.length], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    let nx = (b[1] - a[1]) / l, ny = -(b[0] - a[0]) / l;
    if (nx * (mx - cx) + ny * (my - cy) < 0) { nx = -nx; ny = -ny; }
    const t = labels[i] ?? "", half = t === "?" ? 20 : t.length * 8.6, lx = mx + nx * (Math.abs(ny) > 0.7 ? 26 : half + 10), ly = my + ny * 30 + 11;
    if (t === "?") s += `<rect x="${f2(lx - 19)}" y="${f2(ly - 29)}" width="38" height="38" rx="5" fill="#ffffff" stroke="${C.red}" stroke-width="2.6"/><text x="${f2(lx)}" y="${f2(ly)}" text-anchor="middle" font-size="30" font-weight="800" fill="${C.red}">?</text>`;
    else if (t) s += `<text x="${f2(lx)}" y="${f2(ly)}" text-anchor="middle" font-size="32" font-weight="800" fill="${INK}" stroke="#fffaf0" stroke-width="5" paint-order="stroke">${t}</text>`;
  });
  return svg(W, H, `A shape with ${pts.length} sides: ${labels.map((t) => (t === "?" ? "a side with a question mark" : t || "a side with no label")).join(", ")}.`, s);
}
