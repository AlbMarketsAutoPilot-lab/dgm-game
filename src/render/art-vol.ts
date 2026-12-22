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
