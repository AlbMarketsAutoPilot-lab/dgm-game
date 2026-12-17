// Math mode M9 (Grade 1, Topic 15 "Equal Shares of Circles and Rectangles"): a rectangle or a circle cut into parts,
// equal or not, some parts shaded or eaten (drawn as a dashed outline), plain or as a pizza, a pie, a slice of toast or
// a cake; several of them side by side, marked A, B, C. Every part is drawn from its data (the corners of a rectangle's
// part, the angles of a circle's part), so the test can work out every answer from the sizes of the parts.
import { INK, S, S2 } from "./art-kit";
import type { Pt } from "./art-geo";

/** What a share picture looks like: plain colored parts, or food. */
export type ShareLook = "plain" | "pizza" | "pie" | "toast" | "cake";
type Common = { shade?: number[]; gone?: number[]; look?: ShareLook; c?: number; grid?: boolean; shade2?: number[]; cross?: number[] };
/** A rectangle w × h units cut into parts (each part its corners, x to the right, y down), or a circle cut from its
 * center into parts [from°, to°] (0° to the right, turning down). `shade`: the parts colored in (the others white);
 * with no `shade` every part is lightly colored. `gone`: parts eaten, drawn as a dashed outline. `grid` (Grade 3, a
 * rectangle): thin lines along every unit, so the squares of each part can be counted. */
export type Share = (Common & { shape: "rect"; w: number; h: number; parts: Pt[][] }) | (Common & { shape: "circle"; parts: [number, number][] });

const PAL: [string, string][] = [["#5b8fd9", "#a9c6f0"], ["#6fb352", "#b4dea0"], ["#e8862f", "#f6c08f"], ["#f2c230", "#f9e39a"], ["#e8607f", "#f5aec0"], ["#9b6bd3", "#cdb2ee"]];
const pal = (c: number) => PAL[((c % PAL.length) + PAL.length) % PAL.length];
const f2 = (n: number) => n.toFixed(2);
const card = (W: number, H: number) => `<rect class="bgc" x="2" y="5" width="${W}" height="${H}" rx="10" fill="#2b124826"/><rect class="bgc" x="0" y="0" width="${W}" height="${H}" rx="10" fill="#fffaf0" ${S}/>`;
const svg = (W: number, H: number, label: string, body: string) => `<svg class="art qz-count" viewBox="-2 -2 ${W + 6} ${H + 9}" role="img" aria-label="${label}">${body}</svg>`;
const LETTERS = "ABCDEF";
/** Food: the filling of each part, its rim (crust, chocolate), and small toppings. */
const FOOD: Record<Exclude<ShareLook, "plain">, { fill: string; rim: string; dot?: string[] }> = {
  pizza: { fill: "#f6cf62", rim: "#d9944a", dot: ["#c8442f"] },
  pie: { fill: "#e9a95b", rim: "#b8742c", dot: ["#c98a3e"] },
  toast: { fill: "#f3d59c", rim: "#b97a3c" },
  cake: { fill: "#f7bfd0", rim: "#8b5a3c", dot: ["#5b8fd9", "#f2c230", "#6fb352", "#ffffff"] },
};
/** A short id for the clip path of one picture (the same picture gives the same id). */
const idOf = (t: string) => { let h = 7; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) >>> 0; return `sh${h.toString(36)}`; };

/** The paths of the parts, with the picture's size: u pixels a unit (a rectangle) or radius r (a circle), at (ox, oy). */
function paths(s: Share, ox: number, oy: number, size: number): { d: string[]; outline: string; mid: Pt[] } {
  if (s.shape === "circle") {
    const r = size, rad = (a: number) => (a * Math.PI) / 180, P = (a: number, k = 1): Pt => [ox + k * r * Math.cos(rad(a)), oy + k * r * Math.sin(rad(a))];
    const d = s.parts.map(([a0, a1]) => (a1 - a0 >= 360 ? `M${f2(ox - r)} ${f2(oy)}A${r} ${r} 0 1 1 ${f2(ox + r)} ${f2(oy)}A${r} ${r} 0 1 1 ${f2(ox - r)} ${f2(oy)}Z`
      : `M${f2(ox)} ${f2(oy)}L${f2(P(a0)[0])} ${f2(P(a0)[1])}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${f2(P(a1)[0])} ${f2(P(a1)[1])}Z`));
    return { d, outline: `<circle cx="${f2(ox)}" cy="${f2(oy)}" r="${r}" fill="none" ${S}/>`, mid: s.parts.map(([a0, a1]) => P((a0 + a1) / 2, s.parts.length === 1 ? 0 : 0.55)) };
  }
  const u = size, X = (p: Pt) => `${f2(ox + p[0] * u)} ${f2(oy + p[1] * u)}`;
  const d = s.parts.map((p) => `M${p.map(X).join("L")}Z`);
  const mid = s.parts.map((p): Pt => [ox + (p.reduce((a, q) => a + q[0], 0) / p.length) * u, oy + (p.reduce((a, q) => a + q[1], 0) / p.length) * u]);
  return { d, outline: `<rect x="${f2(ox)}" y="${f2(oy)}" width="${f2(s.w * u)}" height="${f2(s.h * u)}" fill="none" ${S}/>`, mid };
}

/** One share drawn at (ox, oy): a rectangle's top left corner, or a circle's center. */
function shareAt(s: Share, ox: number, oy: number, size: number): string {
  const { d, outline, mid } = paths(s, ox, oy, size), gone = new Set(s.gone ?? []), look = s.look ?? "plain", [base, light] = pal(s.c ?? 0);
  let out = "";
  if (look === "plain") {
    // shade2 (Grade 4 Topic 9): an added fraction in a second color
    d.forEach((p, i) => { if (!gone.has(i)) out += `<path d="${p}" fill="${s.shade2?.includes(i) ? pal((s.c ?? 0) + 2)[0] : s.shade ? (s.shade.includes(i) ? base : "#ffffff") : light}" ${S2}/>`; });
    if (s.grid && s.shape === "rect") {
      let g = "";
      for (let x = 1; x < s.w; x++) g += `M${f2(ox + x * size)} ${f2(oy)}v${f2(s.h * size)}`;
      for (let y = 1; y < s.h; y++) g += `M${f2(ox)} ${f2(oy + y * size)}h${f2(s.w * size)}`;
      out += `<path d="${g}" stroke="${INK}" stroke-width="1" opacity=".35"/>`;
      d.forEach((p, i) => { if (!gone.has(i)) out += `<path d="${p}" fill="none" ${S2}/>`; });
    }
  } else {
    const f = FOOD[look], keep = d.filter((_, i) => !gone.has(i)), id = idOf(JSON.stringify([s, ox, oy, size]));
    out += `<clipPath id="${id}">${keep.map((p) => `<path d="${p}"/>`).join("")}</clipPath>`;
    out += keep.map((p) => `<path d="${p}" fill="${f.fill}"/>`).join("");
    // the rim: a wide band along the outer edge, only where a part is still there
    const rim = s.shape === "circle" ? `<circle cx="${f2(ox)}" cy="${f2(oy)}" r="${size}" fill="none" stroke="${f.rim}" stroke-width="${f2(size * 0.2)}"/>`
      : `<rect x="${f2(ox)}" y="${f2(oy)}" width="${f2(s.w * size)}" height="${f2(s.h * size)}" fill="none" stroke="${f.rim}" stroke-width="${f2(Math.min(s.w, s.h) * size * 0.09)}"/>`;
    out += `<g clip-path="url(#${id})">${rim}</g>`;
    if (f.dot) mid.forEach(([x, y], i) => {
      if (gone.has(i)) return;
      const r = s.shape === "circle" ? size * 0.09 : size * 0.18, c = f.dot!;
      out += look === "cake" ? [[-1, -0.6], [0.8, -0.2], [-0.2, 0.8]].map(([a, b], k) => `<rect x="${f2(x + a * r * 2)}" y="${f2(y + b * r * 2)}" width="${f2(r * 1.3)}" height="${f2(r * 0.5)}" rx="${f2(r * 0.25)}" fill="${c[(i + k) % c.length]}"/>`).join("")
        : `<circle cx="${f2(x)}" cy="${f2(y)}" r="${f2(r)}" fill="${c[0]}" stroke="#2b124840" stroke-width="1"/>`;
    });
    d.forEach((p, i) => { if (!gone.has(i)) out += `<path d="${p}" fill="none" ${S2}/>`; });
  }
  d.forEach((p, i) => { if (gone.has(i)) out += `<path d="${p}" fill="none" stroke="${INK}" stroke-width="2" stroke-dasharray="5 4" stroke-linejoin="round" opacity=".7"/>`; });
  // cross (Grade 4 Topic 9): parts taken away, crossed out
  for (const i of s.cross ?? []) {
    const [x, y] = mid[i], pts = s.shape === "rect" ? s.parts[i] : [], r = s.shape === "circle" ? size * Math.min(0.17, 1 / s.parts.length) : Math.min(Math.max(...pts.map((q) => q[0])) - Math.min(...pts.map((q) => q[0])), Math.max(...pts.map((q) => q[1])) - Math.min(...pts.map((q) => q[1]))) * size * 0.3;
    const xp = `M${f2(x - r)} ${f2(y - r)}L${f2(x + r)} ${f2(y + r)}M${f2(x + r)} ${f2(y - r)}L${f2(x - r)} ${f2(y + r)}`;
    out += `<path d="${xp}" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/><path d="${xp}" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`;
  }
  // the outer edge, thicker, around what is left
  if (!gone.size) out += outline;
  return out;
}

const what = (s: Share) => `${s.look && s.look !== "plain" ? `A ${s.look === "toast" ? "slice of toast" : s.look}` : s.shape === "circle" ? "A circle" : "A rectangle"} cut into ${s.parts.length} ${s.parts.length === 1 ? "part" : "parts"}${s.shade?.length ? `, ${s.shade.length} shaded` : ""}${s.cross?.length ? ` (${s.cross.length} crossed out)` : ""}${s.shade2?.length ? `, ${s.shade2.length} more in another color` : ""}${s.gone?.length ? `, ${s.gone.length} eaten` : ""}`;

/** One share on a card, as large as the card allows. */
export function share(s: Share): string {
  if (s.shape === "circle") { const r = 60, W = 2 * r + 28; return svg(W, W, `${what(s)}.`, card(W, W) + shareAt(s, W / 2, W / 2, r)); }
  const u = Math.min(130 / s.w, 110 / s.h), W = s.w * u + 28, H = s.h * u + 28;
  return svg(W, H, `${what(s)}.`, card(W, H) + shareAt(s, 14, 14, u));
}

/** Several shares side by side (two rows from 5 on), each marked A, B, C… under it. */
export function shares(items: Share[], letters = true): string {
  const cols = items.length <= 4 ? items.length : Math.ceil(items.length / 2), rows = Math.ceil(items.length / cols), cw = 92, ch = 84 + (letters ? 20 : 0);
  const W = cols * cw + 12, H = rows * ch + 12;
  let s = card(W, H);
  items.forEach((it, i) => {
    const cx = 6 + (i % cols) * cw + cw / 2, cy = 6 + Math.floor(i / cols) * ch + 44;
    if (it.shape === "circle") s += shareAt(it, cx, cy, 34);
    else { const u = Math.min(72 / it.w, 68 / it.h); s += shareAt(it, cx - (it.w * u) / 2, cy - (it.h * u) / 2, u); }
    if (letters) s += `<text x="${f2(cx)}" y="${f2(cy + 54)}" text-anchor="middle" font-size="15" font-weight="800" fill="${INK}">${LETTERS[i]}</text>`;
  });
  return svg(W, H, `${items.length} shapes cut into parts${letters ? `, marked ${LETTERS.slice(0, items.length).split("").join(", ")}` : ""}.`, s);
}
