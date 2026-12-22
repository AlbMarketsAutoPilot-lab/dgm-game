// Math mode M9 (Grade 5 Topic 11): a rectangular prism, or a figure made of two or three prisms side by side, drawn with
// its edges labeled. `cols` are the parts from left to right, [length, height] each, all of the same width `w` (into the
// picture). With one part: length, width, height. With more: the heights of the first and the last part (and of the
// middle one, inside it); `parts` draws dashed cuts and labels each part's length, without it the whole length stands
// below and the length of the taller part above it. `ask`: that label is a red question mark ("l", "w", "h", or "hr", the
// height of the last part). Edges keep their order of size, not their exact scale, so that labels always have room.
import { C, INK, S, S2 } from "./art-kit";

export type Prism = { kind: "prism"; cols: [number, number][]; w: number; u: string; parts?: true; ask?: "l" | "w" | "h" | "hr" };
const f1 = (n: number) => String(Math.round(n * 10) / 10);

export function prism(p: Prism): string {
  const FS = 21, one = p.cols.length === 1, L = p.cols.reduce((a, [l]) => a + l, 0), Hm = Math.max(...p.cols.map(([, h]) => h)), mx = Math.max(L, Hm, p.w);
  const size = (v: number, lo: number, hi: number) => lo + (hi - lo) * (v / mx);
  const n = p.cols.length, fw = one ? size(L, 34, 100) : 66 * n + 14, fh = one ? size(Hm, 34, 100) : 104, d = size(p.w, 22, 52), dx = d, dy = d * 0.58;
  const lens = p.cols.map(([l]) => (one ? fw : 48 + (fw - 48 * n) * (l / L))), hs = p.cols.map(([, h]) => (one ? fh : 24 + (fh - 24) * (h / Hm)));
  const lab = (v: number) => `${v} ${p.u}`, wide = (t: string) => t.length * FS * 0.56, hl = lab(p.cols[0][1]), hr = lab(p.cols[n - 1][1]);
  const x0 = Math.max(wide(hl), 34) + 20, topLab = !one && !p.parts, base = 12 + (topLab ? 24 : 0) + Math.max(...hs) + dy, xr = x0 + fw;
  const W = xr + Math.max(dx + (one ? 0 : wide(hr) + 12), dx / 2 + 10 + wide(lab(p.w))) + 12, H = base + 34;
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
  s += late + (p.parts ? "" : put("l", x0 + fw / 2, base + 24, lab(L))) + put("h", x0 - 8, base - hs[0] / 2 + 7, hl, "end") + put("w", xr + dx / 2 + 8, base - dy / 2 + 18, lab(p.w), "start");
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
      if (t) lab += t.length > 1 ? (X(x) + 9 + wide(t) > ax + 4 ? txt(X(x) - 9, Y(y) + 6, t, "end") : txt(X(x) + 9, Y(y) + 6, t, "start")) : y === p.y * sy ? txt(X(x) + 9, Y(y) + 3, t, "start", 20) : txt(X(x) + 5, Y(y) - 7, t, "start", 20); // the top row: beside the point, not on the axis name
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
  const FS = 23, rh = 48, bh = 34, wide = (t: string) => (t === "?" ? 116 : t.length * FS * 0.46 + 16), Y = (r: number) => 12 + r * rh;
  const W = Math.max(...p.nodes.map(([t, x]) => x + wide(t) / 2)) + 10, H = Y(Math.max(...p.nodes.map((n) => n[2]))) + bh + 12;
  let s = `<rect class="bgc" x="2" y="5" width="${f1(W)}" height="${f1(H)}" rx="10" fill="#2b124826"/><rect class="bgc" x="0" y="0" width="${f1(W)}" height="${f1(H)}" rx="10" fill="#fffaf0" ${S}/>`;
  for (const [a, b] of p.links) s += `<path d="M${p.nodes[a][1]} ${Y(p.nodes[a][2]) + bh}L${p.nodes[b][1]} ${Y(p.nodes[b][2])}" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`;
  for (const [t, x, r] of p.nodes) {
    const w = wide(t), q = t === "?";
    s += `<rect x="${f1(x - w / 2)}" y="${Y(r)}" width="${f1(w)}" height="${bh}" rx="8" fill="${q ? "#ffffff" : "#d5e8f8"}" stroke="${q ? C.red : INK}" stroke-width="${q ? 2.8 : 2}"/><text x="${x}" y="${Y(r) + 25}" text-anchor="middle" font-size="${FS}" font-weight="700" fill="${q ? C.red : INK}">${t}</text>`;
  }
  return `<svg class="art qz-count" viewBox="-2 -2 ${f1(W + 6)} ${f1(H + 9)}" role="img" aria-label="A tree of shapes: ${p.links.map(([a, b]) => `${p.nodes[a][0]} above ${p.nodes[b][0]}`).join("; ")}.">${s}</svg>`;
}
