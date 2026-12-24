// Math mode M9 (Grade 6 Topic 7): plane figures and nets with their lengths, and prisms and pyramids.
// `afig` is drawn to scale: `polys` are the parts with their corners (y goes up) and a color (0 blue, 1 orange, 2 white: a part
// that is cut out). `dims` are lengths from `a` to `b` with a text ("?" is a red question mark) on one side (n, e, s, w);
// `dash`: a red dashed line (a height); `off`: the length stands beside the figure on a thin line with two ends. `cuts`: dashed
// lines without a length. `rt`: a right angle at the first point. `txt`: letters or numbers in a part. `grid`: unit squares.
// `tall`: higher than wide, with room for the numbers in small parts (Grade 8 Topic 7).
import { C, INK, S, S2 } from "./art-kit";

type XY = [number, number];
export type Dim = { a: XY; b: XY; t: string; at: "n" | "e" | "s" | "w"; dash?: true; off?: number };
export type AFig = { kind: "afig"; polys: [XY[], 0 | 1 | 2][]; dims?: Dim[]; cuts?: [XY, XY][]; rt?: [XY, XY, XY][]; txt?: [number, number, string][]; grid?: true; net?: true; tall?: true };
export const f1 = (n: number) => String(Math.round(n * 10) / 10);
const FILL = ["#a4cbec", "#f2b06a", "#fffaf0"], FS = 21;
const text = (x: number, y: number, t: string, a: string, fill = INK) => `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${a}" font-size="${FS}" font-weight="700" fill="${fill}" stroke="#fffaf0" stroke-width="4" paint-order="stroke" stroke-linejoin="round">${t}</text>`;
const wide = (t: string) => (t === "?" ? 28 : t.length * FS * 0.54);
/** a text, or the red box with a question mark */
export const mark = (x: number, y: number, t: string, a: "start" | "middle" | "end") => {
  if (t !== "?") return text(x, y, t, a);
  const c = a === "start" ? x + 14 : a === "end" ? x - 14 : x;
  return `<rect x="${f1(c - 14)}" y="${f1(y - 21)}" width="28" height="28" rx="5" fill="#ffffff" stroke="${C.red}" stroke-width="2.4"/><text x="${f1(c)}" y="${f1(y)}" text-anchor="middle" font-size="${FS}" font-weight="700" fill="${C.red}">?</text>`;
};
export const card = (b: [number, number, number, number], say: string, s: string) => {
  const [x, y, X, Y] = [b[0] - 13, b[1] - 12, b[2] + 13, b[3] + 12], W = X - x, H = Y - y;
  return `<svg class="art qz-count" viewBox="${f1(x - 2)} ${f1(y - 2)} ${f1(W + 6)} ${f1(H + 9)}" role="img" aria-label="${say}"><rect class="bgc" x="${f1(x + 2)}" y="${f1(y + 5)}" width="${f1(W)}" height="${f1(H)}" rx="10" fill="#2b124826"/><rect class="bgc" x="${f1(x)}" y="${f1(y)}" width="${f1(W)}" height="${f1(H)}" rx="10" fill="#fffaf0" ${S}/>${s}</svg>`;
};
/** where a label stands beside the line p q, and the room it takes: [x, y, anchor, box] */
export function place(p: XY, q: XY, t: string, at: Dim["at"]): [number, number, "start" | "middle" | "end", [number, number, number, number]] {
  const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, dx = Math.abs(p[0] - q[0]), dy = Math.abs(p[1] - q[1]), w = wide(t), flat = dy < 1;
  if (at === "n" || at === "s") { const more = dx > 1 ? Math.min(18, (dy / dx) * (w / 2)) : 0, y = at === "n" ? my - 8 - more : my + 23 + more; return [mx, y, "middle", [mx - w / 2, y - 18, mx + w / 2, y + 5]]; }
  const more = flat ? dx / 2 : dy > 1 ? Math.min(14, (dx / dy) * 8) : 0, x = at === "e" ? mx + 9 + more : mx - 9 - more;
  return [x, my + 7, at === "e" ? "start" : "end", [at === "e" ? x : x - w, my - 12, at === "e" ? x + w : x, my + 12]];
}

export function afig(p: AFig): string {
  const all = p.polys.flatMap(([q]) => q), xs = all.map((q) => q[0]), ys = all.map((q) => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const k = p.grid ? 26 : Math.min((p.net ? 340 : 320) / (x1 - x0), (p.net || p.tall ? 170 : 132) / (y1 - y0)), P = ([x, y]: XY): XY => [(x - x0) * k, (y1 - y) * k], path = (q: XY[]) => `M${q.map((c) => P(c).map(f1).join(" ")).join("L")}z`;
  const b: [number, number, number, number] = [0, 0, (x1 - x0) * k, (y1 - y0) * k], grow = (c: number[]) => { b[0] = Math.min(b[0], c[0]); b[1] = Math.min(b[1], c[1]); b[2] = Math.max(b[2], c[2]); b[3] = Math.max(b[3], c[3]); };
  let s = "", late = "";
  for (const [q, c] of p.polys) s += `<path d="${path(q)}" fill="${FILL[c]}"/>`;
  if (p.grid) {
    let g = ""; const [w, h] = [b[2], b[3]];
    for (let i = -1; i <= x1 - x0 + 1; i++) g += `M${i * k} -10V${h + 10}`;
    for (let i = 0; i <= y1 - y0; i++) g += `M-${k} ${i * k}H${w + k}`;
    s += `<path d="${g}" stroke="#9aa9c2" stroke-width="1.3" fill="none"/>`; grow([-k, -10, w + k, h + 10]);
  }
  for (const [q] of p.polys) s += `<path d="${path(q)}" fill="none" ${p.net ? S2 : S}/>`;
  for (const [a, c] of p.cuts ?? []) s += `<path d="M${P(a).map(f1).join(" ")}L${P(c).map(f1).join(" ")}" stroke="${C.red}" stroke-width="2.4" stroke-dasharray="6 5"/>`;
  for (const [o, u, v] of p.rt ?? []) { const [O, U, V] = [P(o), P(u), P(v)], un = (A: XY): XY => { const d = Math.hypot(A[0] - O[0], A[1] - O[1]); return [((A[0] - O[0]) / d) * 11, ((A[1] - O[1]) / d) * 11]; }, [m, n] = [un(U), un(V)]; s += `<path d="M${f1(O[0] + m[0])} ${f1(O[1] + m[1])}l${f1(n[0])} ${f1(n[1])}l${f1(-m[0])} ${f1(-m[1])}" fill="none" stroke="${C.red}" stroke-width="2"/>`; }
  for (const d of p.dims ?? []) {
    let [A, B] = [P(d.a), P(d.b)];
    if (d.off) { const [ox, oy] = d.at === "n" ? [0, -d.off] : d.at === "s" ? [0, d.off] : d.at === "e" ? [d.off, 0] : [-d.off, 0], t = ox ? [0, 1] : [1, 0]; A = [A[0] + ox, A[1] + oy]; B = [B[0] + ox, B[1] + oy]; s += `<path d="M${f1(A[0])} ${f1(A[1])}L${f1(B[0])} ${f1(B[1])}M${f1(A[0] - 5 * t[1])} ${f1(A[1] - 5 * t[0])}l${10 * t[1]} ${10 * t[0]}M${f1(B[0] - 5 * t[1])} ${f1(B[1] - 5 * t[0])}l${10 * t[1]} ${10 * t[0]}" stroke="${INK}" stroke-width="1.8" fill="none"/>`; }
    if (d.dash) s += `<path d="M${f1(A[0])} ${f1(A[1])}L${f1(B[0])} ${f1(B[1])}" stroke="${C.red}" stroke-width="2.4" stroke-dasharray="6 5"/>`;
    const [x, y, a, r] = place(A, B, d.t, d.at); late += mark(x, y, d.t, a); grow(r);
  }
  for (const [x, y, t] of p.txt ?? []) { const [X, Y] = P([x, y]); late += mark(X, Y + 7, t, "middle"); }
  const say = `${p.net ? "A net" : "A figure"} of ${p.polys.length} ${p.polys.length === 1 ? "part" : "parts"}${p.grid ? " on a grid of squares" : ""}${(p.dims ?? []).length ? `, with the lengths ${(p.dims ?? []).map((d) => (d.t === "?" ? "unknown" : d.t)).join(", ")}` : ""}${(p.txt ?? []).length ? `, marked ${(p.txt ?? []).map((t) => (t[2] === "?" ? "unknown" : t[2])).join(", ")}` : ""}.`;
  return card(b, say, s + late);
}

// Prisms and pyramids, hidden edges dashed. `prism` and `pyramid`: the base has `n` sides (no lengths). `wedge`: a triangular
// prism on its side, the front triangle with corners (0, 0), (b, 0) and (k, h), `L` long; `spyr`: a square pyramid with the base
// edge `b` and the height `h` of its triangles (dashed). `lab`: the texts of the base, the height, the left and the right side of
// the front triangle and the length; "" is not written, "?" is a red question mark.
export type Solid6 = { kind: "solid6"; s: "prism" | "pyramid"; n: number } | { kind: "solid6"; s: "wedge" | "spyr"; b: number; h: number; k: number; L: number; lab: { b: string; h: string; l?: string; r?: string; L?: string } };
const G6N = ["", "", "", "triangular", "rectangular", "pentagonal", "hexagonal", "heptagonal", "octagonal"];
export function solid6(p: Solid6): string {
  const edge = (a: XY, c: XY, on: boolean) => `<path d="M${f1(a[0])} ${f1(a[1])}L${f1(c[0])} ${f1(c[1])}" stroke="${INK}" stroke-width="${on ? 2.6 : 1.8}" stroke-linecap="round"${on ? "" : ` stroke-dasharray="5 5" opacity=".75"`}/>`, face = (q: XY[], c: string) => `<path d="M${q.map((v) => v.map(f1).join(" ")).join("L")}z" fill="${c}"/>`;
  if (!("lab" in p)) {
    const { n } = p, R = 66, r = 21, H = 98, t0 = n === 4 ? 0.42 : n === 3 ? 0.62 : n === 8 ? 0.17 : 0.3, at = (i: number, y: number): XY => { const t = t0 + (2 * Math.PI * i) / n; return [R + R * Math.cos(t), y + r * Math.sin(t)]; };
    const top = Array.from({ length: n }, (_, i) => at(i, r)), bot = Array.from({ length: n }, (_, i) => at(i, r + H)), tip: XY = [R, r], pr = p.s === "prism";
    // a side face is in front if its corners go around clockwise on the screen
    const turn = (a: XY, b: XY, c: XY) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    const vis = bot.map((b, i) => { const m = turn(b, bot[(i + 1) % n], pr ? top[i] : tip); return m > 0; });
    let s = "", hid = "";
    bot.forEach((b, i) => { const j = (i + 1) % n; if (vis[i]) s += face(pr ? [b, bot[j], top[j], top[i]] : [b, bot[j], tip], i % 2 ? "#8bb8e0" : "#a4cbec"); });
    if (pr) s += face(top, "#d5e8f8");
    bot.forEach((b, i) => { const j = (i + 1) % n, side = vis[i] || vis[(i + n - 1) % n]; const e1 = edge(b, bot[j], vis[i]), e2 = edge(b, pr ? top[i] : tip, side); if (vis[i]) s += e1; else hid += e1; if (side) s += e2; else hid += e2; if (pr) s += edge(top[i], top[j], true); });
    return card([0, pr ? 0 : r, 2 * R, 2 * r + H], `A ${n === 4 && !pr ? "square" : G6N[n]} ${p.s}, its hidden edges dashed.`, s + hid);
  }
  const b4: [number, number, number, number] = [0, 0, 0, 0], grow = (c: number[]) => { b4[0] = Math.min(b4[0], c[0]); b4[1] = Math.min(b4[1], c[1]); b4[2] = Math.max(b4[2], c[2]); b4[3] = Math.max(b4[3], c[3]); };
  let s = "", late = ""; const L = p.lab, put = (a: XY, c: XY, t: string | undefined, d: Dim["at"]) => { if (!t) return; const [x, y, an, r] = place(a, c, t, d); late += mark(x, y, t, an); grow(r); }, dash = (a: XY, c: XY) => `<path d="M${f1(a[0])} ${f1(a[1])}L${f1(c[0])} ${f1(c[1])}" stroke="${C.red}" stroke-width="2.4" stroke-dasharray="6 5"/>`;
  if (p.s === "wedge") {
    const m = Math.min(126 / p.b, 104 / p.h), d = Math.max(64, Math.min(150, p.L * m)), D: XY = [d * 0.93, -d * 0.3], Y = p.h * m, A: XY = [0, Y], B: XY = [p.b * m, Y], T: XY = [p.k * m, 0], to = (v: XY): XY => [v[0] + D[0], v[1] + D[1]];
    s = face([B, T, to(T), to(B)], "#8bb8e0") + face([A, B, T], "#d5e8f8") + edge(A, to(A), false) + edge(to(A), to(B), false) + edge(to(A), to(T), false);
    for (const [u, v] of [[A, B], [B, T], [T, A], [B, to(B)], [T, to(T)], [to(T), to(B)]] as [XY, XY][]) s += edge(u, v, true);
    const F: XY = [T[0], Y]; if (p.k) s += dash(T, F); s += `<path d="M${f1(F[0])} ${f1(Y - 11)}h11v11" fill="none" stroke="${C.red}" stroke-width="2"/>`;
    grow([0, D[1], Math.max(B[0], T[0]) + D[0], Y]);
    put(A, B, L.b, "s"); put(T, F, L.h, p.k ? "e" : "w"); put(A, T, L.l, "w"); put(T, B, L.r, "e"); put(B, to(B), L.L, "e");
    return card(b4, `A triangular prism on its side: triangle with base ${L.b} and height ${L.h}, length ${L.L ?? ""}.`, s + late);
  }
  const a = 150, D: XY = [62, -40], hh = Math.max(74, Math.min(120, (p.h / p.b) * a)), A: XY = [0, 0], B: XY = [a, 0], T: XY = [a / 2 + D[0] / 2, D[1] / 2 - hh], M: XY = [a / 2, 0], to = (v: XY): XY => [v[0] + D[0], v[1] + D[1]];
  s = face([A, B, T], "#d5e8f8") + face([B, to(B), T], "#8bb8e0") + edge(A, to(A), false) + edge(to(A), to(B), false) + edge(to(A), T, false);
  for (const [u, v] of [[A, B], [B, to(B)], [A, T], [B, T], [to(B), T]] as [XY, XY][]) s += edge(u, v, true);
  s += dash(T, M); grow([0, T[1], a + D[0], 0]); put(A, B, L.b, "s"); put(B, to(B), L.b, "e"); put([T[0] + (M[0] - T[0]) * 0.5, T[1] * 0.5], M, L.h, "w");
  return card(b4, `A square pyramid: base edge ${L.b}, height of each triangle ${L.h === "?" ? "unknown" : L.h}.`, s + late);
}
