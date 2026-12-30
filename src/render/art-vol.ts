// Math mode M9 (Grade 5 Topic 11): a rectangular prism, or a figure made of two or three prisms side by side, drawn with
// its edges labeled. `cols` are the parts from left to right, [length, height] each, all of the same width `w` (into the
// picture). With one part: length, width, height. With more: the heights of the first and the last part (and of the
// middle one, inside it); `parts` draws dashed cuts and labels each part's length, without it the whole length stands
// below and the length of the taller part above it. `ask`: that label is a red question mark ("l", "w", "h", or "hr", the
// height of the last part). `t` (Grade 6): the numbers of length, width and height as texts, for fractions. Edges keep their order of size, not their exact scale, so that labels always have room.
import { around, type Box, boxAt, fit } from "./art-fit";
import { NAMED } from "./art-hues";
import { C, INK, S, S2 } from "./art-kit";

export type Prism = { kind: "prism"; cols: [number, number][]; w: number; u: string; parts?: true; ask?: "l" | "w" | "h" | "hr"; t?: [string, string, string] };
const f1 = (n: number) => String(Math.round(n * 10) / 10);

export function prism(p: Prism): string {
  const FS = 21, one = p.cols.length === 1, L = p.cols.reduce((a, [l]) => a + l, 0), Hm = Math.max(...p.cols.map(([, h]) => h)), mx = Math.max(L, Hm, p.w);
  const size = (v: number, lo: number, hi: number) => lo + (hi - lo) * (v / mx);
  const n = p.cols.length, fw = one ? size(L, 34, 100) : 66 * n + 14, fh = one ? size(Hm, 34, 100) : 104, d = size(p.w, 22, 52), dx = d, dy = d * 0.58;
  const lens = p.cols.map(([l]) => (one ? fw : 48 + (fw - 48 * n) * (l / L))), hs = p.cols.map(([, h]) => (one ? fh : 24 + (fh - 24) * (h / Hm)));
  const lab = (v: number, i?: 0 | 1 | 2) => `${p.t && i !== undefined ? p.t[i] : v} ${p.u}`, wide = (t: string) => t.length * FS * 0.56, hl = lab(p.cols[0][1], 2), hr = lab(p.cols[n - 1][1]);
  const x0 = Math.max(wide(hl), 34) + 20, topLab = !one && !p.parts, base = 12 + (topLab ? 24 : 0) + Math.max(...hs) + dy, xr = x0 + fw;
  const W = xr + Math.max(dx + (one ? 0 : wide(hr) + 12), dx / 2 + 10 + wide(lab(p.w, 1))) + 12, H = base + 34;
  const txt = (x: number, y: number, t: string, a = "middle") => `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${a}" font-size="${FS}" font-weight="700" fill="${INK}" stroke="#fffaf0" stroke-width="4" paint-order="stroke" stroke-linejoin="round">${t}</text>`;
  const put = (k: Prism["ask"], x: number, y: number, t: string, a = "middle") => {
    if (p.ask !== k || !k) return txt(x, y, t, a);
    const cx = a === "end" ? x - 14 : a === "start" ? x + 14 : x;
    return `<rect x="${f1(cx - 14)}" y="${f1(y - 21)}" width="28" height="28" rx="5" fill="#ffffff" stroke="${C.red}" stroke-width="2.4"/><text x="${f1(cx)}" y="${f1(y)}" text-anchor="middle" font-size="${FS}" font-weight="700" fill="${C.red}">?</text>`;
  };
  let s = `<rect class="bgc" x="2" y="5" width="${f1(W)}" height="${f1(H)}" rx="10" fill="#2b124826"/><rect class="bgc" x="0" y="0" width="${f1(W)}" height="${f1(H)}" rx="10" fill="#fffaf0" ${S}/>`;
  let x = x0, late = "";
  p.cols.forEach((_, i) => {
    const l = lens[i], h = hs[i], y = base - h, low = i < n - 1 ? Math.min(h, hs[i + 1]) : 0;
    s += `<path d="M${f1(x)} ${f1(y)}l${f1(dx)} ${f1(-dy)}h${f1(l)}l${f1(-dx)} ${f1(dy)}z" fill="#d5e8f8" ${S2}/>`;
    if (low < h) s += `<path d="M${f1(x + l)} ${f1(y)}l${f1(dx)} ${f1(-dy)}V${f1(base - low - dy)}l${f1(-dx)} ${f1(dy)}z" fill="#6b9fd0" ${S2}/>`;
    s += `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(l)}" height="${f1(h)}" fill="#a4cbec"/>`;
    if (i) s += `<rect x="${f1(x - 1)}" y="${f1(base - Math.min(h, hs[i - 1]))}" width="2" height="${f1(Math.min(h, hs[i - 1]))}" fill="#a4cbec"/>`; // no thin seam where two parts meet
    // the outline of the front, without a line between two parts (the dashed cut goes there)
    const left = i ? hs[i - 1] : 0;
    late += `<path d="M${f1(x)} ${f1(y)}h${f1(l)}M${f1(x)} ${f1(base)}h${f1(l)}${left < h ? `M${f1(x)} ${f1(base - left)}V${f1(y)}` : ""}${low < h ? `M${f1(x + l)} ${f1(base - low)}V${f1(y)}` : ""}" fill="none" ${S2}/>`;
    if (i && p.parts) late += `<path d="M${f1(x)} ${f1(base)}V${f1(base - Math.min(left, h))}" stroke="${C.red}" stroke-width="2.4" stroke-dasharray="6 5"/>`;
    if (p.parts) late += txt(x + l / 2, base + 24, lab(p.cols[i][0]));
    if (topLab && hs[i] === Math.max(...hs)) late += txt(x + dx + l / 2, y - dy - 8, lab(p.cols[i][0]));
    if (i && i < n - 1) late += `<path d="M${f1(x + 10)} ${f1(y + 4)}V${f1(base - 4)}m-4 -6l4 6l4 -6M${f1(x + 6)} ${f1(y + 10)}l4 -6l4 6" fill="none" stroke="${INK}" stroke-width="1.8"/>` + txt(x + l / 2 + 7, base - h / 2 + 7, lab(p.cols[i][1]));
    x += l;
  });
  s += late + (p.parts ? "" : put("l", x0 + fw / 2, base + 24, lab(L, 0))) + put("h", x0 - 8, base - hs[0] / 2 + 7, hl, "end") + put("w", xr + dx / 2 + 8, base - dy / 2 + 18, lab(p.w, 1), "start");
  if (!one) s += put("hr", xr + dx + 8, base - dy - hs[n - 1] / 2 + 5, hr, "start");
  const say = p.cols.map(([l, h]) => `${p.ask === "l" ? "?" : l} long and ${h} tall`).join(", ");
  return `<svg class="art qz-count" viewBox="-2 -2 ${f1(W + 6)} ${f1(H + 9)}" role="img" aria-label="${p.ask ? "A prism with one unknown edge" : `${one ? "A rectangular prism" : `A figure of ${n} prisms`}, in ${p.u}: ${say}, ${p.w} wide`}.">${s}</svg>`;
}

// ---- Math mode M9 (Grade 5 Topic 14): a coordinate plane (first quadrant) ----
// `x` and `y`: how many spaces each axis has; `sx`, `sy`: what a space stands for (1). `pts`: points with a letter or a word
// beside them. `lns`: points joined by lines, with a name at the end; `loop` joins a figure's corners without new dots.
// `xl`, `yl`: what the axes count (else x and y; a graph with them has wider spaces). `mark`: the x-axis, the y-axis or the
// origin is red, with a question mark. `tab`: a table of two columns on its left (`ask`: row and column of the question
// mark); `bare`: the table only.
type XY = [number, number];
export type Plane = {
  kind: "plane"; x: number; y: number; sx?: number; sy?: number; pts?: [number, number, string?][]; lns?: { p: XY[]; n?: string }[]; loop?: XY[];
  xl?: string; yl?: string; mark?: "x" | "y" | "o"; tab?: { head: [string, string]; rows: XY[]; ask?: XY }; bare?: true;
};
export function plane(p: Plane): string {
  const FS = 19, cw = p.xl ? 30 : 22, ch = 22, sx = p.sx ?? 1, sy = p.sy ?? 1, com = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ","), wide = (t: string, f = FS) => t.length * f * 0.58;
  const txt = (x: number, y: number, t: string, a = "middle", f = FS, fill = INK) => `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${a}" font-size="${f}" font-weight="700" fill="${fill}" stroke="#fffaf0" stroke-width="4" paint-order="stroke" stroke-linejoin="round">${t}</text>`;
  const box = (x: number, y: number) => `<rect x="${f1(x - 13)}" y="${f1(y - 13)}" width="26" height="26" rx="5" fill="#ffffff" stroke="${C.red}" stroke-width="2.4"/><text x="${f1(x)}" y="${f1(y + 7)}" text-anchor="middle" font-size="20" font-weight="700" fill="${C.red}">?</text>`;
  let s = "", tw = 0;
  const gh = p.bare ? 0 : 27 + p.y * ch + 27, rh = 29, th = p.tab ? (p.tab.rows.length + 1) * rh : 0, H = Math.max(gh, th + 20);
  if (p.tab) {
    const t = p.tab, y0 = (H - th) / 2, w = t.head.map((h, i) => Math.max(46, wide(h) + 14, ...t.rows.map((r) => wide(com(r[i]), 20) + 16)));
    tw = 10 + w[0] + w[1];
    [0, 1].forEach((c) => {
      const x = 10 + (c ? w[0] : 0);
      s += `<rect x="${f1(x)}" y="${f1(y0)}" width="${f1(w[c])}" height="${rh}" fill="#f2e6c8" stroke="${INK}" stroke-width="1.4"/>` + txt(x + w[c] / 2, y0 + 20, t.head[c]);
      t.rows.forEach((r, i) => {
        const y = y0 + rh * (i + 1);
        s += `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w[c])}" height="${rh}" fill="#fffdf6" stroke="#b9a7c9" stroke-width="1.4"/>` + (t.ask && t.ask[0] === i && t.ask[1] === c ? box(x + w[c] / 2, y + rh / 2) : txt(x + w[c] / 2, y + 21, com(r[c]), "middle", 20));
      });
    });
  }
  let W = tw + 10;
  if (!p.bare) {
    const ox = tw + 18 + Math.max(...Array.from({ length: p.y }, (_, i) => wide(com((i + 1) * sy)))), oy = 27 + p.y * ch, ax = ox + p.x * cw, X = (v: number) => ox + (v / sx) * cw, Y = (v: number) => oy - (v / sy) * ch;
    W = ax + 22 + wide(p.xl ?? "x") + 8;
    for (const l of p.lns ?? []) if (l.n) W = Math.max(W, X(l.p[l.p.length - 1][0]) + 14 + wide(l.n) + 8);
    let g = "";
    for (let i = 1; i <= p.x; i++) g += `M${f1(ox + i * cw)} ${oy}V${oy - p.y * ch}`;
    for (let i = 1; i <= p.y; i++) g += `M${f1(ox)} ${oy - i * ch}H${f1(ax)}`;
    s += `<rect x="${f1(ox)}" y="${oy - p.y * ch}" width="${p.x * cw}" height="${p.y * ch}" fill="#ffffff"/><path d="${g}" stroke="#b7c6dc" stroke-width="1.3" fill="none"/>`;
    const axis = (d: string, on: boolean) => `<path d="${d}" fill="none" stroke="${on ? C.red : INK}" stroke-width="${on ? 4.6 : 2.6}" stroke-linecap="round" stroke-linejoin="round"/>`;
    s += axis(`M${f1(ox)} ${oy}H${f1(ax + 14)}m-6 -5l6 5l-6 5`, p.mark === "x") + axis(`M${f1(ox)} ${oy}V${oy - p.y * ch - 14}m-5 6l5 -6l5 6`, p.mark === "y");
    for (let i = 1; i <= p.x; i++) s += txt(ox + i * cw, oy + 20, com(i * sx));
    for (let i = 1; i <= p.y; i++) s += txt(ox - 7, oy - i * ch + 6, com(i * sy), "end");
    s += txt(ox - 7, oy + 18, "0", "end");
    if (!p.mark) s += txt(ax + 20, oy + 6, p.xl ?? "x", "start") + txt(ox + 11, 17, p.yl ?? "y", "start");
    if (p.mark === "x") s += box(ox + 5 * cw, oy - 1.5 * ch);
    if (p.mark === "y") s += box(ox + 1.5 * cw, oy - 4 * ch);
    if (p.mark === "o") s += `<path d="M${f1(ox + 2.3 * cw)} ${f1(oy - 2.3 * ch)}L${f1(ox + 12)} ${oy - 12}m9 0h-9v-9" fill="none" stroke="${C.red}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${f1(ox)}" cy="${oy}" r="6.5" fill="${C.red}"/>` + box(ox + 2.8 * cw, oy - 2.8 * ch);
    const dot = (x: number, y: number, c: string) => `<circle cx="${f1(X(x))}" cy="${f1(Y(y))}" r="5.4" fill="${c}" stroke="#ffffff" stroke-width="1.6"/>`;
    if (p.loop) s += `<path d="M${p.loop.map(([x, y]) => `${f1(X(x))} ${f1(Y(y))}`).join("L")}z" fill="#a4cbec66" stroke="${C.deep}" stroke-width="2.4" stroke-linejoin="round"/>`;
    (p.lns ?? []).forEach((l, i) => {
      const c = i ? C.red : C.deep, [ex, ey] = l.p[l.p.length - 1];
      s += `<path d="M${l.p.map(([x, y]) => `${f1(X(x))} ${f1(Y(y))}`).join("L")}" fill="none" stroke="${c}" stroke-width="2.8" stroke-linejoin="round"${i ? ` stroke-dasharray="7 4"` : ""}/>` + l.p.map(([x, y]) => dot(x, y, c)).join("") + (l.n ? txt(X(ex) + 9, Y(ey) + 6, l.n, "start", FS, c) : "");
    });
    let lab = "";
    for (const [x, y, t] of p.pts ?? []) {
      s += dot(x, y, C.deep);
      if (t) lab += t.length > 1 ? (X(x) + 9 + wide(t) > ax + 4 ? txt(X(x) - 9, Y(y) + 6, t, "end") : txt(X(x) + 9, Y(y) + 6, t, "start")) : y === p.y * sy && p.yl && X(x) < ox + 8 + wide(p.yl) ? txt(X(x) + 7, Y(y) + 18, t, "start", 20) : y === p.y * sy ? txt(X(x) + 9, Y(y) + 3, t, "start", 20) : txt(X(x) + 5, Y(y) - 7, t, "start", 20); // the top row: beside the point, not on the axis name
    }
    s += lab;
  }
  const at = ([x, y]: readonly [number, number, ...unknown[]]) => `(${x}, ${y})`, say = [
    p.tab ? `A table, ${p.tab.head.join(" and ")}: ${p.tab.rows.map((r, i) => r.map((v, c) => (p.tab!.ask && p.tab!.ask[0] === i && p.tab!.ask[1] === c ? "?" : v)).join(" and ")).join("; ")}.` : "",
    p.bare ? "" : `A coordinate plane${p.xl ? `, ${p.xl} across and ${p.yl} up` : ""}${p.mark ? ", one part marked in red" : ""}${p.pts?.length ? `, with points: ${p.pts.map((q) => `${q[2] ?? ""} ${at(q)}`.trim()).join(", ")}` : ""}${p.lns ? `, with ${p.lns.map((l) => `a line ${l.n ?? ""} through ${l.p.map(at).join(", ")}`).join(" and ")}` : ""}.`,
  ].filter(Boolean).join(" ");
  const card = `<rect class="bgc" x="2" y="5" width="${f1(W)}" height="${f1(H)}" rx="10" fill="#2b124826"/><rect class="bgc" x="0" y="0" width="${f1(W)}" height="${f1(H)}" rx="10" fill="#fffaf0" ${S}/>`;
  return `<svg class="art qz-count" viewBox="-2 -2 ${f1(W + 6)} ${f1(H + 9)}" role="img" aria-label="${say}">${card}${s}</svg>`;
}

// ---- Math mode M9 (Grade 5 Topic 16): a tree of shape names ----
// `nodes`: a name, its middle across and its row from the top ("?" is a red box with a question mark). `links`: two nodes, the
// upper one first, joined by a line.
export type Tree = { kind: "tree"; nodes: [string, number, number][]; links: XY[] };
export function tree(p: Tree): string {
  const FS = 23, rh = 48, bh = 34, num = p.nodes.some(([t]) => /\d/.test(t)), wide = (t: string) => (t === "?" ? (num ? 40 : 116) : t.length * FS * 0.46 + 16), Y = (r: number) => 12 + r * rh;
  const W = Math.max(...p.nodes.map(([t, x]) => x + wide(t) / 2)) + 10, H = Y(Math.max(...p.nodes.map((n) => n[2]))) + bh + 12;
  let s = `<rect class="bgc" x="2" y="5" width="${f1(W)}" height="${f1(H)}" rx="10" fill="#2b124826"/><rect class="bgc" x="0" y="0" width="${f1(W)}" height="${f1(H)}" rx="10" fill="#fffaf0" ${S}/>`;
  for (const [a, b] of p.links) s += `<path d="M${p.nodes[a][1]} ${Y(p.nodes[a][2]) + bh}L${p.nodes[b][1]} ${Y(p.nodes[b][2])}" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`;
  for (const [t, x, r] of p.nodes) {
    const w = wide(t), q = t === "?";
    s += `<rect x="${f1(x - w / 2)}" y="${Y(r)}" width="${f1(w)}" height="${bh}" rx="8" fill="${q ? "#ffffff" : "#d5e8f8"}" stroke="${q ? C.red : INK}" stroke-width="${q ? 2.8 : 2}"/><text x="${x}" y="${Y(r) + 25}" text-anchor="middle" font-size="${FS}" font-weight="700" fill="${q ? C.red : INK}">${t}</text>`;
  }
  return `<svg class="art qz-count" viewBox="-2 -2 ${f1(W + 6)} ${f1(H + 9)}" role="img" aria-label="${p.nodes.some(([t]) => /\d/.test(t)) ? "A factor tree" : "A tree of shapes"}: ${p.links.map(([a, b]) => `${p.nodes[a][0]} above ${p.nodes[b][0]}`).join("; ")}.">${s}</svg>`;
}

// ---- Math mode M9 (Grade 5 Topic 17): integers, four quadrants, parallelograms ----
const card17 = (W: number, H: number, say: string, s: string) => `<svg class="art qz-count" viewBox="-2 -2 ${f1(W + 6)} ${f1(H + 9)}" role="img" aria-label="${say}"><rect class="bgc" x="2" y="5" width="${f1(W)}" height="${f1(H)}" rx="10" fill="#2b124826"/><rect class="bgc" x="0" y="0" width="${f1(W)}" height="${f1(H)}" rx="10" fill="#fffaf0" ${S}/>${s}</svg>`;
const t17 = (x: number, y: number, t: string, a = "middle", f = 19, fill = INK) => `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${a}" font-size="${f}" font-weight="700" fill="${fill}" stroke="#fffaf0" stroke-width="4" paint-order="stroke" stroke-linejoin="round">${t}</text>`;
const z17 = (n: number) => (n < 0 ? `−${-n}` : String(n));
// A number line of integers from `lo` to `hi`, a mark every `st`, a number at every `lab`-th mark counted from 0; `up`: it
// stands upright. `pts`: integers with a letter. `den` (Grade 6): all numbers count parts of 1 whole (den 4: 5 is 5/4), so `lab`
// equal to `den` writes the whole numbers only. `jp` (Grade 7): arrows above a line going across, [start, end] each; an arrow that
// turns around goes on one row higher.
export type ILine = { kind: "iline"; lo: number; hi: number; st: number; lab: number; up?: true; den?: number; pts: [number, string][]; jp?: XY[] };
export function iline(p: ILine): string {
  const n = (p.hi - p.lo) / p.st, e = p.den ?? 1, f = (v: number) => (v % e === 0 ? z17(v / e) : v % 1 ? z17(Math.round((v / e) * 100) / 100) : `${z17(v)}/${e}`), say = `A number line ${p.up ? "going up" : "going across"} from ${f(p.lo)} to ${f(p.hi)}, a mark every ${f(p.st)}${p.pts.map(([v, l]) => `, ${l} at ${f(v)}`).join("")}${(p.jp ?? []).map(([a, b]) => `, an arrow from ${f(a)} to ${f(b)}`).join("")}.`;
  let s = "";
  if (p.up) {
    const u = 130 / n, H = 130 + 36, W = 150, x = 76, Y = (v: number) => 18 + ((p.hi - v) / p.st) * u;
    s += `<path d="M${x} 6V${H - 6}M${x - 5} 13l5 -7l5 7M${x - 5} ${H - 13}l5 7l5 -7" fill="none" ${S2}/>`;
    for (let i = 0; i <= n; i++) { const v = p.lo + i * p.st, big = (v / p.st) % p.lab === 0; s += `<path d="M${x - (big ? 9 : 6)} ${f1(Y(v))}H${x + (big ? 9 : 6)}" stroke="${INK}" stroke-width="${v === 0 ? 3.4 : big ? 2.2 : 1.5}"/>`; if (big) s += t17(x - 15, Y(v) + 6.5, z17(v / e), "end"); }
    for (const [v, l] of p.pts) s += `<circle cx="${x}" cy="${f1(Y(v))}" r="5.8" fill="${C.deep}" stroke="#ffffff" stroke-width="1.6"/>` + t17(x + 15, Y(v) + 7, l, "start", 21, C.deep);
    return card17(W, H, say, s);
  }
  const jp = p.jp ?? [], row: number[] = []; jp.forEach(([a, b], i) => row.push(i === 0 ? 0 : row[i - 1] + ((b > a) === (jp[i - 1][1] > jp[i - 1][0]) ? 0 : 1)));
  const u = 420 / n, W = 472, up = jp.length ? row[row.length - 1] * 23 + 4 : 0, H = 82 + up, y = 40 + up, X = (v: number) => 26 + ((v - p.lo) / p.st) * u;
  s += `<path d="M7 ${y}H${W - 7}M14 ${y - 5}l-7 5l7 5M${W - 14} ${y - 5}l7 5l-7 5" fill="none" ${S2}/>`;
  for (let i = 0; i <= n; i++) { const v = p.lo + i * p.st, big = (v / p.st) % p.lab === 0; s += `<path d="M${f1(X(v))} ${y - (big ? 9 : 6)}V${y + (big ? 9 : 6)}" stroke="${INK}" stroke-width="${v === 0 ? 3.4 : big ? 2.2 : 1.5}"/>`; if (big) s += t17(X(v), y + 31, z17(v / e), "middle", 21); }
  jp.forEach(([a, b], i) => {
    const c = [C.deep, C.red][i % 2], h = y - 21 - row[i] * 23, d = b > a ? 1 : -1, e2 = X(b) - d * 2;
    s += `<path d="M${f1(X(a))} ${row[i] && row[i] !== row[i - 1] ? h + 23 : y - 7}V${h}" stroke="${INK}" stroke-width="1.5" stroke-dasharray="4 3"/><path d="M${f1(X(b))} ${h}V${y - 7}" stroke="${INK}" stroke-width="1.5" stroke-dasharray="4 3"/>`;
    s += `<path d="M${f1(X(a) + d * 2)} ${h}H${f1(e2 - d * 7)}" stroke="${c}" stroke-width="4.6" fill="none"/><path d="M${f1(e2)} ${h}l${-d * 12} -7.5v15z" fill="${c}"/>`;
  });
  for (const [v, l] of p.pts) s += `<circle cx="${f1(X(v))}" cy="${y}" r="6.2" fill="${C.deep}" stroke="#ffffff" stroke-width="1.6"/>` + t17(X(v), y - 13, l, "middle", 22, C.deep);
  return card17(W, H, say, s);
}
// A coordinate plane with four quadrants, `x` spaces to each side of the origin and `y` up and down, a line for every
// unit, numbers at every unit (every 2nd across). `pts`: points with a letter, also between the lines. Grade 6: `sc`, what a
// space stands for (points and corners still count spaces); a point may have a word; `loop`, the corners of a
// figure; `note`, a line below the plane (the scale of a map). Grade 8 Topic 2: `lns`, straight lines through the dots `p`, drawn
// to the edges of the plane, with a name at one end; the second line is red and dashed. Topic 3: `crv`, curves as
// points close together, drawn as they are. Topic 6: `figs`, a figure (blue) and its image (orange, dashed) with letters at the
// corners ("" for none; an image has A′); `mir`, a dashed red line through two points (a mirror line). Algebra 1 Topic 3: `opn`,
// open circles (the point does not belong to the graph); a closed end of a piece of a graph is a point with the letter "".
// Topic 4: `hp`, half planes (inequalities): the boundary line through `p`, dashed with `d`, shaded above (`s` 1; of a vertical
// line: on its right) or below; the second one is yellow with a red line, and what both have in common is green.
// Topic 5: `sm`, a picture that is an answer: thicker curves and larger dots and open circles, so that both kinds of ends can be told apart.
export type Quad4 = { kind: "quad4"; x: number; y: number; pts: [number, number, string][]; sc?: number; loop?: XY[]; note?: string; lns?: { p: XY[]; n?: string }[]; crv?: XY[][]; figs?: { p: XY[]; n?: string[]; c?: 1 }[]; mir?: [XY, XY]; opn?: XY[]; hp?: { p: [XY, XY]; s: 1 | -1; d?: 1 }[]; sm?: true };
export function quad4(p: Quad4): string {
  const cw = 29, ch = 25, W = p.x * 2 * cw + 44, H = p.y * 2 * ch + 40, ox = W / 2, oy = H / 2, X = (v: number) => ox + v * cw, Y = (v: number) => oy - v * ch, sc = p.sc ?? 1;
  let g = "", s = "";
  for (let i = -p.x; i <= p.x; i++) if (i) g += `M${X(i)} ${Y(p.y)}V${Y(-p.y)}`;
  for (let i = -p.y; i <= p.y; i++) if (i) g += `M${X(-p.x)} ${Y(i)}H${X(p.x)}`;
  s += `<rect x="${X(-p.x)}" y="${Y(p.y)}" width="${2 * p.x * cw}" height="${2 * p.y * ch}" fill="#ffffff"/><path d="${g}" stroke="#b7c6dc" stroke-width="1.3" fill="none"/>`;
  s += `<path d="M${X(-p.x) - 10} ${oy}H${X(p.x) + 10}m-6 -5l6 5l-6 5M${X(-p.x) - 4} ${oy - 5}l-6 5l6 5M${ox} ${Y(-p.y) + 10}V${Y(p.y) - 10}m-5 6l5 -6l5 6M${ox - 5} ${Y(-p.y) + 4}l5 6l5 -6" fill="none" ${S2}/>`;
  if (p.loop) s += `<path d="M${p.loop.map(([x, y]) => `${f1(X(x))} ${f1(Y(y))}`).join("L")}z" fill="#a4cbec66" stroke="${C.deep}" stroke-width="2.6" stroke-linejoin="round"/>`;
  if (p.hp) {
    // `side`: positive on the shaded side; `cut` keeps that part of a figure, and `ed` takes the ends of the boundary line
    const box: XY[] = [[-p.x, -p.y], [p.x, -p.y], [p.x, p.y], [-p.x, p.y]], D = (l: XY[]) => `M${l.map(([x, y]) => `${f1(X(x))} ${f1(Y(y))}`).join("L")}`;
    const cut = (f: XY[], { p: [[a, b], [c, e]], s: z }: { p: [XY, XY]; s: number }, ed: XY[] = []) => {
      const side = ([x, y]: XY) => (a === c ? x - a : y - b - ((e - b) * (x - a)) / (c - a)) * z, sh: XY[] = [];
      f.forEach((q, k) => { const n = f[(k + 1) % f.length], u = side(q), w = side(n); if (u >= 0) sh.push(q); if (u * w < 0) { const t = u / (u - w), m: XY = [q[0] + t * (n[0] - q[0]), q[1] + t * (n[1] - q[1])]; sh.push(m); ed.push(m); } else if (u === 0) ed.push(q); });
      return sh;
    };
    const both = p.hp.reduce((f, h) => cut(f, h), box); let ln = "";
    p.hp.forEach((h, i) => { const ed: XY[] = [], sh = cut(box, h, ed); s += `<path d="${D(sh)}z" fill="${i ? "#ffd23f80" : "#5aa9e680"}"/>`; ln += `<path d="${D(ed)}" fill="none" stroke="${i ? C.red : C.deep}" stroke-width="3.6"${h.d ? ` stroke-dasharray="9 7"` : ""}/>`; });
    if (p.hp.length > 1 && both.length > 2) s += `<path d="${D(both)}z" fill="#3fc46cb0"/>`;
    s += ln;
  }
  let tips = ""; const near: XY[] = [], long: XY[] = [], free = (x: number, y: number, wide = false) => near.every(([a, b]) => Math.abs(a - x) > 16 || Math.abs(b - y) > 15) && (!wide || long.every(([a, b]) => Math.abs(a - x) > 20 || Math.abs(b - y) > 14)); // `long`: names such as H′ beside a number such as −2
  // the corner dots, the names of the axes: no letter over them
  const taken: Box[] = [...(p.figs ?? []).flatMap((q) => q.p.filter((_, i) => q.n?.[i]).map(([x, y]) => boxAt(X(x), Y(y), 7, 7))), boxAt(X(p.x) + 13, oy - 14, 11, 13), boxAt(ox + 13, Y(p.y) - 6, 11, 14)];
  for (const q of p.figs ?? []) {
    const cx = q.p.reduce((a, c) => a + c[0], 0) / q.p.length, cy = q.p.reduce((a, c) => a + c[1], 0) / q.p.length, k = q.c ? C.red : C.deep;
    s += `<path d="M${q.p.map(([x, y]) => `${f1(X(x))} ${f1(Y(y))}`).join("L")}z" fill="${q.c ? "#f2b06a88" : "#a4cbec99"}" stroke="${k}" stroke-width="2.8" stroke-linejoin="round"${q.c ? ` stroke-dasharray="7 3"` : ""}/>`;
    q.p.forEach(([x, y], i) => { if (!q.n?.[i]) return; const u = (X(x) - X(cx)) || 1e-6, v = Y(y) - Y(cy), d = Math.hypot(u, v), a = Math.atan2(v, u), [tx, ty] = fit([[X(x) + (u / d) * 15, Y(y) + (v / d) * 14], ...around(X(x), Y(y), a, 17), ...around(X(x), Y(y), a, 24)], q.n[i].length * 9 + 3, 15, taken, [], [4, 3, W - 4, H - 3]); near.push([tx, ty]); if (q.n[i].length > 1) long.push([tx, ty]); tips += `<circle cx="${f1(X(x))}" cy="${f1(Y(y))}" r="4.2" fill="${k}"/>` + t17(tx, ty + 7, q.n[i], "middle", 21, k); });
  }
  // beside a figure, the letter of a dot takes the place around it that is the farthest from all corners, dots and other letters
  const spot = !p.figs?.length ? [] : p.pts.map(([x, y]): XY => {
    const busy: XY[] = [...near, ...[...p.figs!.flatMap((q) => q.p), ...p.pts].filter((q) => q[0] !== x || q[1] !== y).map((q): XY => [X(q[0]), Y(q[1])])];
    let best: XY = [X(x), Y(y)], top = -1; for (let k = 0; k < 8; k++) { const a: XY = [X(x) + 16 * Math.cos((k * Math.PI) / 4 - 0.8), Y(y) + 16 * Math.sin((k * Math.PI) / 4 - 0.8)], d = Math.min(26, ...busy.map((b) => Math.hypot(a[0] - b[0], a[1] - b[1]))); if (d > top + 0.5 && a[0] > 10 && a[0] < W - 10 && a[1] > 11 && a[1] < H - 11) { top = d; best = a; } }
    near.push(best); return best;
  });
  if (p.mir) { const [[a, b], [c, d]] = p.mir; s += `<path d="M${f1(X(a))} ${f1(Y(b))}L${f1(X(c))} ${f1(Y(d))}" stroke="${C.red}" stroke-width="3.4" stroke-dasharray="8 5" fill="none"/>`; }
  let dots = "";
  (p.lns ?? []).forEach((l, i) => {
    const [x0, y0] = l.p[0], [x1, y1] = l.p[l.p.length - 1], dx = x1 - x0, dy = y1 - y0, c = i ? C.red : C.deep, EX = p.x + 0.35, EY = p.y + 0.35, ts = [dx ? (-EX - x0) / dx : NaN, dx ? (EX - x0) / dx : NaN, dy ? (-EY - y0) / dy : NaN, dy ? (EY - y0) / dy : NaN].filter((t) => Math.abs(x0 + t * dx) <= EX + 1e-6 && Math.abs(y0 + t * dy) <= EY + 1e-6), lo = Math.min(...ts), hi = Math.max(...ts), at = (t: number): XY => [x0 + t * dx, y0 + t * dy], a = at(lo), b = at(hi);
    s += `<path d="M${f1(X(a[0]))} ${f1(Y(a[1]))}L${f1(X(b[0]))} ${f1(Y(b[1]))}" fill="none" stroke="${c}" stroke-width="2.8" stroke-linecap="round"${i ? ` stroke-dasharray="7 4"` : ""}/>`;
    for (const [x, y] of l.p) dots += `<circle cx="${f1(X(x))}" cy="${f1(Y(y))}" r="5.4" fill="${c}" stroke="#ffffff" stroke-width="1.6"/>`;
    if (l.n) {
      const up = dy * dx >= 0, [e, z] = b[0] >= a[0] ? [b, a] : [a, b];
      let nx = X(e[0]) + (Math.abs(e[1]) > p.y ? (X(e[0]) + 13 > W - 11 ? -14 : 13) : -10), ny = Y(e[1]) + (Math.abs(e[1]) > p.y ? (up ? 18 : -6) : up ? -10 : 24);
      // over the name of the first line: at the other end of its own line (not over the name of the axis)
      if (i && !free(nx, ny - 7)) [nx, ny] = [X(z[0]) + (Math.abs(z[1]) <= p.y ? 10 : z[1] > 0 && Math.abs(X(z[0]) - 14 - ox - 13) < 13 ? 15 : -14), Y(z[1]) + (Math.abs(z[1]) > p.y ? (up ? -6 : 18) : up ? 24 : -10)];
      near.push([nx, ny - 7]); dots += t17(nx, ny, l.n, "middle", 21, c);
    }
  });
  for (const c of p.crv ?? []) s += `<path d="M${c.map(([x, y]) => `${f1(X(x))} ${f1(Y(y))}`).join("L")}" fill="none" stroke="${C.deep}" stroke-width="${p.sm ? 4.6 : 3}" stroke-linecap="round" stroke-linejoin="round"/>`;
  for (let i = -p.x; i <= p.x; i++) if (i && i % 2 === 0 && free(X(i), oy + 12, i < 0)) s += t17(X(i), oy + 19, z17(i * sc), "middle", 19);
  for (let i = -p.y; i <= p.y; i++) if (i && i % 2 === 0 && free(ox - 11, Y(i), i < 0)) {
    // a long number such as −100 with a dot on it stands on the other side of the axis
    const n = z17(i * sc), hit = p.pts.some(([x, y]) => y === i && x < 0 && X(x) + 6 > ox - 5 - n.length * 9);
    s += t17(hit ? ox + 6 : ox - 5, Y(i) + 6, n, hit ? "start" : "end", 19);
  }
  s += t17(X(p.x) + 13, oy - 8, "x", "middle", 18) + t17(ox + 13, Y(p.y) - 1, "y", "middle", 18);
  let lab = "";
  p.pts.forEach(([x, y, l], i) => { const word = l.length > 1, left = word && Math.abs(x) > 2 ? x > 0 : x < 0 || (x === p.x && y === 0), below = Math.abs(y) === p.y ? y > 0 : y < 0; s += `<circle cx="${f1(X(x))}" cy="${f1(Y(y))}" r="${p.sm ? 8 : 5.4}" fill="${C.deep}" stroke="#ffffff" stroke-width="1.6"/>`; lab += spot[i] ? t17(spot[i][0], spot[i][1] + 7, l, "middle", 21, C.deep) : t17(X(x) + (left ? -7 : 7), Y(y) + (below ? 18 : -6), l, left ? "end" : "start", 21, C.deep); });
  for (const [x, y] of p.opn ?? []) s += `<circle cx="${f1(X(x))}" cy="${f1(Y(y))}" r="${p.sm ? 6.6 : 5}" fill="#ffffff" stroke="${C.deep}" stroke-width="${p.sm ? 3.4 : 2.8}"/>`;
  s += dots + tips;
  if (p.note) s += t17(ox, H + 14, p.note, "middle", 21);
  return card17(W, H + (p.note ? 24 : 0), `A coordinate plane with four quadrants${p.note ? `, ${p.note}` : ""}${(p.lns ?? []).map((l) => `, a line ${l.n ?? ""} through ${l.p.map(([x, y]) => `(${z17(x * sc)}, ${z17(y * sc)})`).join(" and ")}`).join("")}${p.crv ? `, a curve through ${p.crv.map((c) => c.filter(([x, y]) => x % 1 === 0 && y % 1 === 0).map(([x, y]) => `(${z17(x * sc)}, ${z17(y * sc)})`).join(", ")).join("; ")}` : ""}${p.loop ? `, a figure with corners ${p.loop.map(([x, y]) => `(${z17(x * sc)}, ${z17(y * sc)})`).join(", ")}` : ""}${(p.figs ?? []).map((q) => `, ${q.c ? "an orange" : "a blue"} figure with corners ${q.p.map(([x, y], i) => `${q.n?.[i] ?? ""}(${z17(x * sc)}, ${z17(y * sc)})`).join(", ")}`).join("")}${p.mir ? ", a dashed mirror line" : ""}${(p.hp ?? []).map((h) => `, a ${h.d ? "dashed" : "solid"} line through ${h.p.map(([x, y]) => `(${z17(x)}, ${z17(y)})`).join(" and ")}, shaded ${h.p[0][0] === h.p[1][0] ? (h.s > 0 ? "on its right" : "on its left") : h.s > 0 ? "above" : "below"}`).join("")}${p.pts.map(([x, y, l]) => `, ${l || "a point"} at (${z17(x * sc)}, ${z17(y * sc)})`).join("")}${(p.opn ?? []).map(([x, y]) => `, an open circle at (${z17(x * sc)}, ${z17(y * sc)})`).join("")}.`, s + lab);
}
// ---- Math mode M9 (Grade 6 Topic 2): three groups of numbers, one inside the other ----
// `names`: of the outer, the middle and the inner box ("?" is a red box). `items`: a number or a letter with its box (0 is
// the outer one), at most 3, 3 and 3; "?" is a red box, too.
export type Nest = { kind: "nest"; names: [string, string, string]; items: [string, 0 | 1 | 2][] };
export function nest(p: Nest): string {
  const W = 484, H = 196, R = [[8, 8, 468, 180, "#fdf1d3"], [124, 42, 344, 138, "#d5e8f8"], [262, 76, 198, 96, "#cfe8cf"]] as const, cx = [66, 193, 361];
  const box = (x: number, y: number) => `<rect x="${f1(x - 14)}" y="${f1(y - 21)}" width="28" height="28" rx="5" fill="#ffffff" stroke="${C.red}" stroke-width="2.4"/><text x="${f1(x)}" y="${f1(y)}" text-anchor="middle" font-size="21" font-weight="700" fill="${C.red}">?</text>`;
  let s = "";
  R.forEach(([x, y, w, h, c], i) => { s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${c}" ${S2}/>` + (p.names[i] === "?" ? box(x + 30, y + 27) : t17(x + 14, y + 25, p.names[i], "start", 20)); });
  ([0, 1, 2] as const).forEach((k) => {
    const l = p.items.filter((t) => t[1] === k), y0 = k === 2 ? 136 : k === 1 ? 120 : 84;
    l.forEach(([t], i) => { const x = k === 2 ? cx[2] + (i - (l.length - 1) / 2) * 62 : cx[k], y = k === 2 ? y0 : y0 + (l.length === 1 ? 14 : i * 38); s += t === "?" ? box(x, y) : t17(x, y, t, "middle", 22, C.deep); });
  });
  return card17(W, H, `Three boxes, one inside the other: ${p.names.map((n, i) => `${n}, with ${p.items.filter((t) => t[1] === i).map((t) => t[0]).join(", ") || "nothing"}`).join("; ")}.`, s);
}
// A parallelogram with base `b`, height `h` and slanted side `sd`. On a grid (`grid`: how many spaces it leans) it lies on
// squares of 1 unit; `cut`: the left triangle is orange and its place on the right is dashed. Without a grid its base,
// height (dashed) and slanted side are labeled as given; `ask` puts a red question mark on one; `lt`: letters instead of
// numbers. Edges keep their order of size, not their exact scale.
export type Para = { kind: "para"; b: number; h: number; sd?: number; u?: string; grid?: number; cut?: true; ask?: "b" | "h" };
export function para(p: Para): string {
  if (p.grid !== undefined) {
    const c = 26, k = p.grid, cols = p.b + k + 2, rows = p.h + 1, W = cols * c + 20, H = rows * c + 20, X = (v: number) => 10 + (v + 1) * c, Y = (v: number) => 10 + (p.h + 0.5 - v) * c;
    let g = "";
    for (let i = -1; i <= cols - 1; i++) g += `M${X(i)} ${Y(p.h + 0.4)}V${Y(-0.4)}`;
    for (let i = 0; i <= p.h; i++) g += `M${X(-1)} ${Y(i)}H${X(cols - 1)}`;
    let s = `<path d="M${X(0)} ${Y(0)}H${X(p.b)}L${X(p.b + k)} ${Y(p.h)}H${X(k)}z" fill="#a4cbec"/>`;
    if (p.cut) s += `<path d="M${X(0)} ${Y(0)}H${X(k)}V${Y(p.h)}z" fill="#f2b06a"/>`;
    s += `<path d="${g}" stroke="#9aa9c2" stroke-width="1.3" fill="none"/><path d="M${X(0)} ${Y(0)}H${X(p.b)}L${X(p.b + k)} ${Y(p.h)}H${X(k)}z" fill="none" ${S}/>`;
    if (p.cut) s += `<path d="M${X(k)} ${Y(0)}V${Y(p.h)}M${X(p.b)} ${Y(0)}H${X(p.b + k)}V${Y(p.h)}" fill="none" stroke="${C.red}" stroke-width="2.6" stroke-dasharray="6 5"/>`;
    return card17(W, H, `A parallelogram on a grid of squares, ${p.b} squares along its base and ${p.h} squares high${p.cut ? ", its left triangle orange, the same triangle dashed on its right" : ""}.`, s);
  }
  const mx = Math.max(p.b, p.h), bw = 104 + 116 * (p.b / mx), hh = 58 + 54 * (p.h / mx), k = p.sd ? Math.max(24, Math.min(60, hh * Math.sqrt(Math.max(0.05, (p.sd / p.h) ** 2 - 1)))) : 40;
  const lab = (v: number) => `${v}${p.u ? ` ${p.u}` : ""}`, x0 = 18, y1 = 14 + hh, sl = p.sd ? lab(p.sd) : "", W = x0 + bw + k + Math.max(16, sl.length * 11 + 14 - k / 2), H = y1 + 36, hx = x0 + k, my = 14 + hh / 2;
  const box = (x: number, y: number) => `<rect x="${f1(x - 14)}" y="${f1(y - 21)}" width="28" height="28" rx="5" fill="#ffffff" stroke="${C.red}" stroke-width="2.4"/>${t17(x, y, "?", "middle", 21, C.red)}`;
  let s = `<path d="M${x0} ${f1(y1)}h${f1(bw)}l${f1(k)} ${f1(-hh)}h${f1(-bw)}z" fill="#d5e8f8" ${S}/><path d="M${f1(hx)} 14V${f1(y1)}" stroke="${C.red}" stroke-width="2.4" stroke-dasharray="6 5"/><path d="M${f1(hx)} ${f1(y1 - 11)}h11v11" fill="none" stroke="${C.red}" stroke-width="2"/>`;
  s += p.ask === "b" ? box(x0 + bw / 2, y1 + 25) : t17(x0 + bw / 2, y1 + 25, lab(p.b), "middle", 21);
  s += p.ask === "h" ? box(hx + 24, my + 5) : t17(hx + 9, my + 5, lab(p.h), "start", 21);
  if (sl) s += t17(x0 + bw + k / 2 + 9, my + 12, sl, "start", 21);
  return card17(W, H, `A parallelogram: base ${p.ask === "b" ? "unknown" : lab(p.b)}, height ${p.ask === "h" ? "unknown" : lab(p.h)}${sl ? `, slanted side ${sl}` : ""}.`, s);
}
// ---- Math mode M9 (Grade 5 Lessons 17-6 to 17-8): tape diagrams, percent strips, ratio tables ----
const q17 = (x: number, y: number, a: "start" | "middle" = "middle") => { const c = a === "start" ? x + 14 : x; return `<rect x="${f1(c - 14)}" y="${f1(y - 21)}" width="28" height="28" rx="5" fill="#ffffff" stroke="${C.red}" stroke-width="2.4"/><text x="${f1(c)}" y="${f1(y)}" text-anchor="middle" font-size="21" font-weight="700" fill="${C.red}">?</text>`; };
// Rows of equal boxes, each with its name on the left and, if given, its amount on the right ("?" is a red question mark);
// `all`: the amount of all rows together, below.
export type TDia = { kind: "tdia"; rows: [string, number][]; vals?: (number | "?" | null)[]; all?: number };
const TAPE = ["#a4cbec", "#f7d774", "#b9dfae"];
export function tdia(p: TDia): string {
  const FS = 22, nw = Math.max(...p.rows.map(([t]) => t.length)) * FS * 0.52 + 22, u = 40, bh = 34, gap = 10, mx = Math.max(...p.rows.map((r) => r[1])), vw = p.vals ? 58 : 12;
  const W = nw + mx * u + vw, H = 12 + p.rows.length * (bh + gap) + (p.all ? 26 : 2);
  let s = "";
  p.rows.forEach(([t, n], i) => {
    const y = 12 + i * (bh + gap), v = p.vals?.[i];
    s += t17(nw - 10, y + 24, t, "end", FS);
    for (let k = 0; k < n; k++) s += `<rect x="${f1(nw + k * u)}" y="${y}" width="${u}" height="${bh}" fill="${NAMED[t.toLowerCase()]?.[0] ?? TAPE[i % 3]}" ${S2}/>`;
    if (v === "?") s += q17(nw + n * u + 10, y + 24, "start"); else if (v) s += t17(nw + n * u + 10, y + 24, String(v), "start", FS);
  });
  if (p.all) s += t17(W / 2, H - 12, `All: ${p.all}`, "middle", FS);
  return card17(W, H, `A tape diagram of equal boxes: ${p.rows.map(([t, n], i) => `${t} ${n}${p.vals?.[i] ? `, amount ${p.vals[i]}` : ""}`).join("; ")}${p.all ? `; all together ${p.all}` : ""}.`, s);
}
// A strip that is 100%, cut into `n` equal parts, the first `k` blue. Percents stand above it (`pct` at the end of the blue
// part), amounts below it (`part`, `whole`); "?" is a red question mark.
export type PStrip = { kind: "pstrip"; n: number; k: number; pct: string; part?: number | "?"; whole?: number | "?" };
export function pstrip(p: PStrip): string {
  const L = 345, x0 = 32, y = 40, bh = 42, u = L / p.n, W = L + 74, low = p.whole !== undefined, H = y + bh + (low ? 40 : 14), X = x0 + p.k * u;
  let s = "";
  for (let i = 0; i < p.n; i++) s += `<rect x="${f1(x0 + i * u)}" y="${y}" width="${f1(u)}" height="${bh}" fill="${i < p.k ? "#7fb2e0" : "#ffffff"}" ${S2}/>`;
  const put = (x: number, yy: number, t: string | number) => (t === "?" ? q17(x, yy) : t17(x, yy, String(t), "middle", 22));
  s += `<path d="M${f1(X)} ${y - 6}V${y + bh + (low ? 6 : 0)}" stroke="${INK}" stroke-width="3.4"/>` + put(x0, y - 12, "0%") + put(x0 + L, y - 12, "100%") + put(X, y - 12, p.pct);
  if (low) s += put(x0, y + bh + 28, "0") + put(x0 + L, y + bh + 28, p.whole!) + (p.part === undefined ? "" : put(X, y + bh + 28, p.part));
  return card17(W, H, `A strip of ${p.n} equal parts, ${p.k} of them blue, from 0% to 100%, ${p.pct} at the end of the blue part${low ? `; the whole strip is ${p.whole}${p.part === undefined ? "" : `, the blue part ${p.part}`}` : ""}.`, s);
}
// A ratio table: a row for each quantity, its name first; "?" is a red question mark. `xy`: a table of two variables. A cell is a
// number or a text such as "3/4"; long texts make the columns wider.
export type RTab = { kind: "rtab"; heads: string[]; rows: (number | string)[][]; xy?: true };
export function rtab(p: RTab): string {
  const FS = 23, hw = Math.max(...p.heads.map((t) => t.length)) * FS * 0.54 + 22, cw = Math.max(62, ...p.rows.flat().map((v) => String(v).length * 12 + 16)), rh = 40, n = p.rows[0].length, W = hw + n * cw + 20, H = p.rows.length * rh + 20;
  let s = "";
  p.rows.forEach((r, i) => {
    const y = 10 + i * rh;
    s += `<rect x="10" y="${y}" width="${f1(hw)}" height="${rh}" fill="#d5e8f8" ${S2}/>` + t17(10 + hw / 2, y + 28, p.heads[i], "middle", FS);
    r.forEach((v, c) => { const x = 10 + hw + c * cw; s += `<rect x="${f1(x)}" y="${y}" width="${cw}" height="${rh}" fill="#ffffff" ${S2}/>` + (v === "?" ? q17(x + cw / 2, y + 27) : t17(x + cw / 2, y + 28, String(v), "middle", FS)); });
  });
  return card17(W, H, `A ${p.xy ? "" : "ratio "}table. ${p.heads.map((h, i) => `${h}: ${p.rows[i].join(", ")}`).join(". ")}.`, s);
}
// ---- Math mode M9 (Grade 6 Topic 3): area models and strips with letters ----
const mark6 = (x: number, y: number, t: string, f = 24) => (t === "?" ? q17(x, y) : t17(x, y, t, "middle", f));
const AREA6 = ["#a4cbec", "#f7d774", "#b9dfae"];
// A rectangle cut into parts side by side: `side` on the left, the length of each part above it (`tops`), its area inside
// (`parts`). Texts such as "3x"; "?" is a red question mark, "" stays empty.
export type AMod = { kind: "amod"; side: string; tops: string[]; parts: string[] };
export function amod(p: AMod): string {
  const FS = 24, n = p.tops.length, w = p.tops.map((t, i) => (n === 3 ? 0 : /[a-z]/.test(t + p.parts[i]) ? 34 : 0) + 96), sw = Math.max(1, p.side.length) * FS * 0.56 + 26, h = 92, y = 44, W = sw + w.reduce((a, b) => a + b, 0) + 16, H = y + h + 16;
  let s = mark6(sw / 2 + 2, y + h / 2 + 8, p.side), x = sw;
  w.forEach((k, i) => { s += `<rect x="${f1(x)}" y="${y}" width="${k}" height="${h}" fill="${AREA6[i]}" ${S2}/>` + mark6(x + k / 2, y - 13, p.tops[i]) + mark6(x + k / 2, y + h / 2 + 8, p.parts[i]); x += k; });
  const nm = (t: string) => (t === "?" ? "unknown" : t || "not given");
  return card17(W, H, `A rectangle in ${n} parts: side ${nm(p.side)}; lengths ${p.tops.map(nm).join(", ")}; areas ${p.parts.map(nm).join(", ")}.`, s);
}
// Rows of boxes in one strip each: a box is a letter ("x", "2y") or a number ("1", "6"), as wide as its kind; `names` stand
// on the left. "?" is a red question mark. Algebra tiles (Grade 7 Topic 4): "−x" and "−1" are red boxes.
export type XBar = { kind: "xbar"; rows: string[][]; names?: string[] };
export function xbar(p: XBar): string {
  const FS = 24, nw = p.names ? Math.max(...p.names.map((t) => t.length)) * FS * 0.56 + 22 : 12, bh = 40, gap = 12, wd = (t: string) => (/[a-z]/.test(t) ? (t.includes("y") ? 72 : 56) : t === "1" ? 27 : t === "−1" ? 40 : t === "?" ? 46 : 42);
  const W = nw + Math.max(...p.rows.map((r) => r.reduce((a, t) => a + wd(t), 0))) + 14, H = 12 + p.rows.length * (bh + gap);
  let s = "";
  p.rows.forEach((r, i) => {
    const y = 12 + i * (bh + gap); let x = nw;
    if (p.names) s += t17(nw - 10, y + 28, p.names[i], "end", FS);
    for (const t of r) { const k = wd(t); s += `<rect x="${f1(x)}" y="${y}" width="${k}" height="${bh}" fill="${t === "?" ? "#ffffff" : t.startsWith("−") ? "#f3b9b0" : AREA6[/[a-z]/.test(t) ? (t.includes("y") ? 2 : 0) : 1]}" ${S2}/>` + mark6(x + k / 2, y + 28, t); x += k; }
  });
  return card17(W, H, `${p.rows.length === 1 ? "A strip" : "Strips"} of boxes: ${p.rows.map((r, i) => `${p.names ? `${p.names[i]}: ` : ""}${r.map((t) => (t === "?" ? "unknown" : t)).join(", ")}`).join("; ")}.`, s);
}
// ---- Math mode M9 (Grade 6 Topic 4): inequalities, a balance, bars for equations ----
// A number line from `lo` to `hi` with the graph of an inequality: a circle at `at` (`open`: not filled) and a thick arrow to
// the right (`dir` 1) or to the left (-1). `lab`: a number at every lab-th mark; `den`: all numbers count parts of 1 whole, and
// only the whole numbers are written. Algebra 1 Topic 1: `to` [number, open], a piece with two ends from `at` to that number; `dir` 0,
// only the point `at`; `or`, a second arrow or point on the same line.
export type Ray = { kind: "ray"; lo: number; hi: number; lab?: number; den?: number; at: number; open: boolean; dir: 1 | -1 | 0; to?: [number, boolean]; or?: { at: number; open: boolean; dir: 1 | -1 | 0 } };
export function ray(p: Ray): string {
  const n = p.hi - p.lo, e = p.den ?? 1, lab = p.den ?? p.lab ?? 1, u = 34, W = n * u + 64, H = 80, y = 34, X = (v: number) => 32 + (v - p.lo) * u;
  let s = `<path d="M7 ${y}H${W - 7}M14 ${y - 5}l-7 5l7 5M${W - 14} ${y - 5}l7 5l-7 5" fill="none" ${S2}/>`;
  for (let v = p.lo; v <= p.hi; v++) { const big = v % lab === 0; s += `<path d="M${X(v)} ${y - (big ? 9 : 6)}V${y + (big ? 9 : 6)}" stroke="${INK}" stroke-width="${big ? 2.2 : 1.5}"/>`; if (big) s += t17(X(v) - (v < 0 ? 4 : 0), y + 33, z17(v / e), "middle", 23); }
  const o = (v: number, open: boolean) => `<circle cx="${X(v)}" cy="${y}" r="8.5" fill="${open ? "#ffffff" : C.deep}" stroke="${C.deep}" stroke-width="3.6"/>`, c = (v: number, open: boolean) => `${open ? "an open" : "a closed"} circle at ${z17(v / e)}`, at = `A number line from ${z17(p.lo / e)} to ${z17(p.hi / e)}: `;
  if (p.to) return card17(W, H, `${at}${c(p.at, p.open)}, ${c(p.to[0], p.to[1])} and a thick line between them.`, `${s}<path d="M${X(p.at)} ${y}H${X(p.to[0])}" fill="none" stroke="${C.deep}" stroke-width="6"/>${o(p.at, p.open)}${o(...p.to)}`);
  const all = [p, ...(p.or ? [p.or] : [])];
  for (const q of all) { const end = q.dir > 0 ? W - 7 : 7, d = q.dir * 9; s += `${q.dir ? `<path d="M${X(q.at)} ${y}H${end - d / 3}M${end - d} ${y - 9}L${end} ${y}L${end - d} ${y + 9}" fill="none" stroke="${C.deep}" stroke-width="6" stroke-linejoin="round"/>` : ""}${o(q.at, q.open)}`; }
  return card17(W, H, `${at}${all.map((q) => (q.dir ? `${c(q.at, q.open)} and an arrow to the ${q.dir > 0 ? "right" : "left"}` : `a point at ${z17(q.at / e)}`)).join(", ")}.`, s);
}
// A balance in balance: boxes with a letter or a number on the left and on the right.
export type Bal = { kind: "bal"; left: string[]; right: string[] };
export function bal(p: Bal): string {
  const wd = (t: string) => (/[a-z]/.test(t) ? 40 : t === "1" ? 26 : 46), ht = (t: string) => (t === "1" ? 26 : 36), W = 440, H = 172, base = 92;
  let s = `<path d="M220 100V150M180 156H260M100 118H340" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><circle cx="220" cy="118" r="7" fill="${C.deep}"/>`;
  [p.left, p.right].forEach((l, i) => {
    const cx = i ? 335 : 105;
    // small boxes stand in rows of at most 4, beside the large ones
    const big = l.filter((t) => t !== "1"), ones = l.length - big.length, cols = Math.min(ones, big.length ? 3 : 5), w = big.reduce((a, t) => a + wd(t), 0) + cols * 26;
    s += `<path d="M${cx - 92} ${base}H${cx + 92}L${cx + 72} ${base + 14}H${cx - 72}z" fill="#d9b36a" ${S2}/><path d="M${cx} ${base + 14}V118" stroke="${INK}" stroke-width="4"/>`;
    let x = cx - w / 2;
    for (const t of big) { s += `<rect x="${f1(x)}" y="${base - ht(t)}" width="${wd(t)}" height="${ht(t)}" rx="3" fill="${AREA6[/[a-z]/.test(t) ? 0 : 1]}" ${S2}/>` + mark6(x + wd(t) / 2, base - 10, t); x += wd(t); }
    for (let k = 0; k < ones; k++) { const a = x + (k % cols) * 26, b = base - 26 * (Math.floor(k / cols) + 1); s += `<rect x="${f1(a)}" y="${b}" width="26" height="26" rx="3" fill="${AREA6[1]}" ${S2}/>` + mark6(a + 13, b + 20, "1", 19); }
  });
  return card17(W, H, `A balance in balance: on the left ${p.left.join(", ")}; on the right ${p.right.join(", ")}.`, s);
}
// Two bars of the same length: the whole on top (`top`), its parts below (equal parts, or two parts with the first `cut` of
// the length). `names` stand on the left: then the second row is a smaller amount and, dashed, what it lacks. "?" is a red mark.
export type EBar = { kind: "ebar"; top: string; parts: string[]; cut?: number; names?: [string, string] };
export function ebar(p: EBar): string {
  const FS = 24, L = 360, T = p.names ? 12 : 10, bh = 34, nw = p.names ? Math.max(...p.names.map((t) => t.length)) * FS * 0.54 + 22 : 12, W = nw + L + 14, H = bh * 2 + (p.names ? 32 : 22), y2 = p.names ? 12 + bh + 10 : T + bh;
  let s = `<rect x="${f1(nw)}" y="${T}" width="${L}" height="${bh}" fill="${AREA6[2]}" ${S2}/>` + mark6(nw + L / 2, T + 25, p.top), x = nw;
  p.parts.forEach((t, i) => {
    const w = p.cut ? L * (i ? 1 - p.cut : p.cut) : L / p.parts.length, gone = !!p.names && !!p.cut && i === 1;
    s += `<rect x="${f1(x)}" y="${y2}" width="${f1(w)}" height="${bh}" fill="${gone ? "#ffffff" : /[a-z?]/.test(t) ? AREA6[0] : AREA6[1]}" ${S2}${gone ? ` stroke-dasharray="7 5"` : ""}/>` + mark6(x + w / 2, y2 + 25, t); x += w;
  });
  if (p.names) s += t17(nw - 10, 12 + 25, p.names[0], "end", FS) + t17(nw - 10, y2 + 25, p.names[1], "end", FS);
  const nm = (t: string) => (t === "?" ? "unknown" : t);
  return card17(W, H, `Two bars of the same length${p.names ? ` (${p.names.join(", ")})` : ""}: ${nm(p.top)}, and below it ${p.parts.map(nm).join(", ")}.`, s);
}
