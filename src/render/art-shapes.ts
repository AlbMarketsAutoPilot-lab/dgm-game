// Math mode M9 (Kindergarten, Topic 12 "Identify and Describe Shapes"): flat shapes, solid shapes, things from the real
// world shaped like them, and scenes for above / below, beside / next to, in front of / behind. Every picture is drawn
// from its data, so the test can check every answer from that data. The game's style: the purple ink outline, soft
// shadows, paper cards, lacquered wood.
import { C, INK, S, S2 } from "./art-kit";

/** Flat shapes: the ones Kindergarten names (circle, triangle, square, rectangle, hexagon) in several forms, and the
 * look-alikes that are not (oval, half circle, rhombus, trapezoid, parallelogram, pentagon, octagon, a triangle with a
 * curved side, a triangle that is not closed). */
export type FlatKind = "circle" | "oval" | "semicircle" | "triangle" | "triangle2" | "triangle3" | "square" | "rectangle" | "rectangle2"
  | "rhombus" | "trapezoid" | "parallelogram" | "pentagon" | "hexagon" | "octagon" | "curvedTriangle" | "openTriangle";
export type SolidKind = "sphere" | "cube" | "cone" | "cylinder" | "box" | "pyramid";
/** Things from the real world: flat-looking (clock, cookie, pennant, sandwich, window, frame, door, envelope, honeycomb
 * tile, nut) and solid (ball, orange, die, gift, ice cream cone, party hat, can, candle). */
export type ObjectKind = "clock" | "cookie" | "pennant" | "sandwich" | "window" | "frame" | "door" | "envelope" | "honeycomb" | "nut"
  | "ball" | "orange" | "die" | "gift" | "icecream" | "partyhat" | "can" | "candle" | "book" | "cereal" | "drum" | "trafficcone";
export type SceneItem = SolidKind | ObjectKind;

/** Colors: base, dark, light. */
const PAL: [string, string, string][] = [["#5b8fd9", "#345f9e", "#a9c6f0"], ["#6fb352", "#467f31", "#b4dea0"], ["#e8862f", "#a95a17", "#f6c08f"],
  ["#f2c230", "#b88d14", "#f9e39a"], ["#e8607f", "#a93b58", "#f5aec0"], ["#9b6bd3", "#6a41a0", "#cdb2ee"]];
const pal = (c: number) => PAL[((c % PAL.length) + PAL.length) % PAL.length];

const card = (W: number, H: number) => `<rect class="bgc" x="2" y="5" width="${W}" height="${H}" rx="10" fill="#2b124826"/><rect class="bgc" x="0" y="0" width="${W}" height="${H}" rx="10" fill="#fffaf0" ${S}/>`;
const svg = (W: number, H: number, label: string, body: string) => `<svg class="art qz-count" viewBox="-2 -2 ${W + 6} ${H + 9}" role="img" aria-label="${label}">${body}</svg>`;
const f2 = (n: number) => n.toFixed(2);

// ---- flat shapes ----
const poly = (pts: [number, number][]) => "M" + pts.map(([x, y]) => `${f2(x)} ${f2(y)}`).join("L") + "Z";
const regular = (n: number, r: number, a0: number) => poly(Array.from({ length: n }, (_, i) => [r * Math.cos(a0 + (i * 2 * Math.PI) / n), r * Math.sin(a0 + (i * 2 * Math.PI) / n)] as [number, number]));
/** The path of a flat shape around (0, 0), about 1 unit from the center. */
function flatPath(s: FlatKind): string {
  switch (s) {
    case "circle": return "M-1 0A1 1 0 1 0 1 0A1 1 0 1 0 -1 0Z";
    case "oval": return "M-1.2 0A1.2 .68 0 1 0 1.2 0A1.2 .68 0 1 0 -1.2 0Z";
    case "semicircle": return "M-1.1 .45A1.1 1.1 0 0 1 1.1 .45Z";
    case "triangle": return regular(3, 1.15, -Math.PI / 2).replace(/(-?\d+\.\d+) (-?\d+\.\d+)/g, (_, x, y) => `${x} ${f2(Number(y) + 0.15)}`);
    case "triangle2": return poly([[-0.9, 0.85], [0.95, 0.85], [-0.9, -0.95]]);
    case "triangle3": return poly([[-1.15, 0.7], [1.15, 0.7], [0.55, -0.95]]);
    case "square": return poly([[-0.85, -0.85], [0.85, -0.85], [0.85, 0.85], [-0.85, 0.85]]);
    case "rectangle": return poly([[-1.2, -0.62], [1.2, -0.62], [1.2, 0.62], [-1.2, 0.62]]);
    case "rectangle2": return poly([[-0.6, -1.08], [0.6, -1.08], [0.6, 1.08], [-0.6, 1.08]]);
    case "rhombus": return poly([[0, -1.08], [0.66, 0], [0, 1.08], [-0.66, 0]]);
    case "trapezoid": return poly([[-1.15, 0.6], [1.15, 0.6], [0.55, -0.6], [-0.55, -0.6]]);
    case "parallelogram": return poly([[-1.2, 0.55], [0.6, 0.55], [1.2, -0.55], [-0.6, -0.55]]);
    case "pentagon": return regular(5, 1.05, -Math.PI / 2);
    case "hexagon": return regular(6, 1.05, 0);
    case "octagon": return regular(8, 1.05, Math.PI / 8);
    case "curvedTriangle": return "M-1 .75L0 -1L1 .75Q0 1.45 -1 .75Z";
    case "openTriangle": return "M.25 .8L1 .8L0 -1L-1 .8L-.3 .8";
  }
}
/** A flat shape cut out of colored paper, centered at (x, y), `r` its size, turned `rot` degrees. */
export function flat(s: FlatKind, x: number, y: number, r: number, c = 0, rot = 0): string {
  const [base, dark, light] = pal(c), d = flatPath(s), tf = `transform="translate(${f2(x)} ${f2(y)}) rotate(${rot}) scale(${r})"`, w = (n: number) => f2(n / r);
  if (s === "openTriangle") // three straight lines that do not close: a thick paper strip, ink on both sides
    return `<g ${tf}><path d="${d}" fill="none" stroke="${INK}" stroke-width="${w(9)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${base}" stroke-width="${w(5)}" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  return `<g ${tf}><path d="${d}" fill="#2b124822" transform="translate(${w(2)} ${w(3)})"/><path d="${d}" fill="${base}" stroke="${INK}" stroke-width="${w(2.4)}" stroke-linejoin="round"/>`
    + `<path d="${d}" fill="${light}" opacity=".4" transform="translate(${w(-1.5)} ${w(-1.5)}) scale(.72)"/><path d="${d}" fill="none" stroke="${dark}" stroke-width="${w(1.2)}" opacity=".35" transform="scale(.86)"/></g>`;
}

// ---- solid shapes ----
export const solidDefs = (c: number) => { const [base, dark, light] = pal(c);
  return `<defs><radialGradient id="geoS${c}" cx=".36" cy=".32" r=".75"><stop offset="0" stop-color="#ffffff"/><stop offset=".18" stop-color="${light}"/><stop offset=".6" stop-color="${base}"/><stop offset="1" stop-color="${dark}"/></radialGradient>`
    + `<linearGradient id="geoH${c}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${dark}"/><stop offset=".3" stop-color="${light}"/><stop offset=".55" stop-color="${base}"/><stop offset="1" stop-color="${dark}"/></linearGradient></defs>`; };
/** A solid shape standing at (x, y) (its middle), `k` its size (1 = about 70 units tall), with its shadow. */
export function solid(s: SolidKind, x: number, y: number, k = 1, c = 0): string {
  const [base, dark, light] = pal(c), shadow = (w: number, dy: number) => `<ellipse cx="${f2(x + 3 * k)}" cy="${f2(y + dy * k)}" rx="${f2(w * k)}" ry="${f2(6 * k)}" fill="#2b124826"/>`;
  const P = (pts: [number, number][]) => poly(pts.map(([a, b]) => [x + a * k, y + b * k] as [number, number]));
  switch (s) {
    case "sphere":
      return shadow(28, 32) + `<circle cx="${x}" cy="${y}" r="${f2(32 * k)}" fill="url(#geoS${c})" ${S2}/><ellipse cx="${f2(x - 11 * k)}" cy="${f2(y - 12 * k)}" rx="${f2(7 * k)}" ry="${f2(4.5 * k)}" transform="rotate(-30 ${f2(x - 11 * k)} ${f2(y - 12 * k)})" fill="#ffffff" opacity=".55"/>`;
    case "cube": case "box": {
      const w = s === "cube" ? 44 : 62, h = s === "cube" ? 44 : 30, d = 15, x0 = -w / 2 - d / 2, y0 = -h / 2 + d / 2;
      return shadow(w / 2 + 10, h / 2 + d / 2 + 1)
        + `<path d="${P([[x0, y0], [x0 + d, y0 - d], [x0 + w + d, y0 - d], [x0 + w, y0]])}" fill="${light}" ${S2}/>`
        + `<path d="${P([[x0 + w, y0], [x0 + w + d, y0 - d], [x0 + w + d, y0 + h - d], [x0 + w, y0 + h]])}" fill="${dark}" ${S2}/>`
        + `<path d="${P([[x0, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0, y0 + h]])}" fill="${base}" ${S2}/>`
        + `<path d="${P([[x0 + 4, y0 + 5], [x0 + 4, y0 + h - 6]])}" stroke="#ffffff" stroke-width="${f2(2 * k)}" opacity=".45" stroke-linecap="round"/>`;
    }
    case "cylinder": {
      const rx = 24, ry = 8, top = -28, bot = 28;
      return shadow(28, bot + 2) + `<path d="M${f2(x - rx * k)} ${f2(y + top * k)}V${f2(y + bot * k)}A${f2(rx * k)} ${f2(ry * k)} 0 0 0 ${f2(x + rx * k)} ${f2(y + bot * k)}V${f2(y + top * k)}Z" fill="url(#geoH${c})" ${S2}/>`
        + `<ellipse cx="${x}" cy="${f2(y + top * k)}" rx="${f2(rx * k)}" ry="${f2(ry * k)}" fill="${light}" ${S2}/>`;
    }
    case "cone": {
      const rx = 28, ry = 9, ap = -40, bot = 26;
      return shadow(30, bot + 3) + `<path d="M${f2(x - rx * k)} ${f2(y + bot * k)}L${x} ${f2(y + ap * k)}L${f2(x + rx * k)} ${f2(y + bot * k)}A${f2(rx * k)} ${f2(ry * k)} 0 0 1 ${f2(x - rx * k)} ${f2(y + bot * k)}Z" fill="url(#geoH${c})" ${S2}/>`
        + `<path d="M${f2(x - rx * k)} ${f2(y + bot * k)}A${f2(rx * k)} ${f2(ry * k)} 0 0 1 ${f2(x + rx * k)} ${f2(y + bot * k)}" fill="none" stroke="${INK}" stroke-width="1.2" stroke-dasharray="3 3" opacity=".35"/>`;
    }
    case "pyramid":
      return shadow(32, 30) + `<path d="${P([[0, -40], [-32, 22], [10, 30]])}" fill="${base}" ${S2}/><path d="${P([[0, -40], [10, 30], [34, 14]])}" fill="${dark}" ${S2}/>`
        + `<path d="${P([[-3, -30], [-24, 16]])}" stroke="#ffffff" stroke-width="${f2(2 * k)}" opacity=".4" stroke-linecap="round"/>`;
  }
}

// ---- things from the real world ----
const ring = (x: number, y: number, r: number, fill: string, extra = "") => `<circle cx="${f2(x)}" cy="${f2(y)}" r="${f2(r)}" fill="${fill}" ${S2}${extra}/>`;
/** A thing from the real world, centered at (x, y), `k` its size (1 = about 80 units). */
export function object(o: ObjectKind, x: number, y: number, k = 1): string {
  const g = (body: string) => `<g transform="translate(${f2(x)} ${f2(y)}) scale(${k})">${body}</g>`, sh = (w: number, dy: number) => `<ellipse cx="3" cy="${dy}" rx="${w}" ry="5" fill="#2b124826"/>`;
  switch (o) {
    case "clock": return g(`${ring(2, 3, 34, "#2b124822", ' stroke="none"')}${ring(0, 0, 34, "#c46a4b")}${ring(0, 0, 28, "#fffdf6")}`
      + Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6; return `<path d="M${f2(23 * Math.cos(a))} ${f2(23 * Math.sin(a))}L${f2((i % 3 ? 25 : 20) * Math.cos(a))} ${f2((i % 3 ? 25 : 20) * Math.sin(a))}" stroke="${INK}" stroke-width="${i % 3 ? 1.2 : 2.2}" stroke-linecap="round"/>`; }).join("")
      + `<path d="M0 0L0 -16M0 0L11 6" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>${ring(0, 0, 2.6, C.red)}`);
    case "cookie": return g(`${ring(2, 3, 32, "#2b124822", ' stroke="none"')}${ring(0, 0, 32, "#d9a35e")}${ring(0, 0, 26, "#e8bd7a", ' stroke="none" opacity=".6"')}`
      + [[-12, -10], [9, -14], [-4, 6], [14, 8], [-16, 12], [3, 20], [18, -3]].map(([a, b]) => `<ellipse cx="${a}" cy="${b}" rx="3.6" ry="2.8" fill="#5b3a24"/>`).join(""));
    case "pennant": return g(`<rect x="-30" y="-36" width="5" height="76" rx="2" fill="#9a4a32" ${S2}/><path d="M-25 -32L34 -16L-25 0Z" fill="${C.red}" ${S2}/><path d="M-25 -24L14 -16L-25 -8" fill="none" stroke="#ffd98a" stroke-width="2.4"/>${ring(-27.5, -38, 4, C.gold)}`);
    case "sandwich": return g(`${sh(34, 30)}<path d="M-34 26L34 26L-34 -34Z" fill="#f2d9a6" ${S2}/><path d="M-28 20L22 20L-28 -24Z" fill="#fff4d6"/><path d="M-30 -28L26 22" stroke="#6fb352" stroke-width="5" stroke-dasharray="5 2" stroke-linecap="round"/><path d="M-31 -22L20 24" stroke="#e8607f" stroke-width="3" stroke-linecap="round"/><path d="M-26 18L16 18M-26 10L8 10" stroke="#e8c98a" stroke-width="1.2" opacity=".7"/><path d="M-34 26L34 26L-34 -34Z" fill="none" ${S2}/>`);
    case "window": return g(`${sh(36, 36)}<rect x="-32" y="-32" width="64" height="64" rx="2" fill="#f6ecd6" ${S2}/><rect x="-26" y="-26" width="52" height="52" fill="#9fd3f5" stroke="${INK}" stroke-width="1.6"/>`
      + `<path d="M0 -26V26M-26 0H26" stroke="#f6ecd6" stroke-width="5"/><path d="M0 -26V26M-26 0H26" stroke="${INK}" stroke-width="1.2" opacity=".5"/><path d="M-20 -16l8 -6M8 10l8 -6" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>`);
    case "frame": return g(`${sh(36, 36)}<rect x="-32" y="-32" width="64" height="64" rx="2" fill="#c99a1c" ${S2}/><rect x="-24" y="-24" width="48" height="48" fill="#cfeaff" stroke="${INK}" stroke-width="1.4"/>`
      + `<path d="M-24 24L-10 2L0 12L10 -4L24 16V24Z" fill="#6fb352" stroke="${INK}" stroke-width="1.2"/>${ring(12, -14, 5, C.yellow, "")}`);
    case "door": return g(`${sh(26, 42)}<rect x="-22" y="-40" width="44" height="80" rx="2" fill="#a0683f" ${S2}/><rect x="-15" y="-32" width="30" height="28" rx="2" fill="none" stroke="#6b4f34" stroke-width="1.8"/><rect x="-15" y="2" width="30" height="30" rx="2" fill="none" stroke="#6b4f34" stroke-width="1.8"/>${ring(13, 2, 3.4, C.gold)}`);
    case "envelope": return g(`${sh(40, 28)}<rect x="-38" y="-24" width="76" height="48" rx="3" fill="#fffdf6" ${S2}/><path d="M-38 -24L0 6L38 -24" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/><path d="M-38 24L-10 0M38 24L10 0" stroke="${INK}" stroke-width="1.2" opacity=".5"/><rect x="18" y="-18" width="12" height="14" fill="${C.red}" stroke="${INK}" stroke-width="1"/>`);
    case "honeycomb": return g(`<path d="${regular(6, 34, 0)}" fill="#2b124822" transform="translate(2 3)"/><path d="${regular(6, 34, 0)}" fill="#e8a91c" ${S2}/><path d="${regular(6, 24, 0)}" fill="#f6c94a" stroke="#b8861a" stroke-width="1.6"/><path d="M-12 -8q6 -6 14 -4" stroke="#fff6c8" stroke-width="2.6" fill="none" stroke-linecap="round"/>`);
    case "nut": return g(`<path d="${regular(6, 32, 0)}" fill="#2b124822" transform="translate(2 3)"/><path d="${regular(6, 32, 0)}" fill="#b8c2cc" ${S2}/><path d="${regular(6, 25, 0)}" fill="none" stroke="#8d99a6" stroke-width="1.6"/>${ring(0, 0, 12, "#fffaf0")}<path d="M-20 -14l8 -5" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/>`);
    case "ball": return g(`${sh(28, 33)}<circle cx="0" cy="0" r="31" fill="#fffdf6" ${S2}/><path d="M0 -31C-18 -16 -18 16 0 31C-34 24 -34 -24 0 -31Z" fill="${C.red}" stroke="${INK}" stroke-width="1.4"/><path d="M0 -31C18 -16 18 16 0 31C34 24 34 -24 0 -31Z" fill="#5b8fd9" stroke="${INK}" stroke-width="1.4"/><path d="M0 -31C-8 -10 -8 10 0 31C8 10 8 -10 0 -31Z" fill="${C.yellow}" stroke="${INK}" stroke-width="1.4"/><circle cx="0" cy="0" r="31" fill="none" ${S2}/><ellipse cx="-12" cy="-14" rx="6" ry="3.6" fill="#fff" opacity=".5" transform="rotate(-35 -12 -14)"/>`);
    case "orange": return g(`${sh(26, 31)}<circle cx="0" cy="2" r="29" fill="#f0902c" ${S2}/>` + [[-10, -6], [8, -12], [12, 8], [-14, 12], [0, 18], [-2, -2], [16, -2]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="1.1" fill="#c96a14"/>`).join("")
      + `<path d="M0 -26c2 -6 10 -10 16 -8c-4 6 -10 8 -16 8z" fill="#6fb352" ${S2} stroke-width="1.4"/><path d="M0 -26v-6" stroke="#6b4f34" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="-11" cy="-10" rx="6" ry="3.4" fill="#fff" opacity=".4" transform="rotate(-35 -11 -10)"/>`);
    case "die": { const w = 44, d = 15, x0 = -w / 2 - d / 2, y0 = -w / 2 + d / 2, pip = (a: number, b: number) => `<circle cx="${f2(a)}" cy="${f2(b)}" r="3.2" fill="${INK}"/>`;
      return g(`${sh(32, 31)}<path d="${poly([[x0, y0], [x0 + d, y0 - d], [x0 + w + d, y0 - d], [x0 + w, y0]])}" fill="#ffffff" ${S2}/><path d="${poly([[x0 + w, y0], [x0 + w + d, y0 - d], [x0 + w + d, y0 + w - d], [x0 + w, y0 + w]])}" fill="#e3dccb" ${S2}/><rect x="${x0}" y="${y0}" width="${w}" height="${w}" rx="3" fill="#fffdf6" ${S2}/>`
        + [[0.25, 0.25], [0.75, 0.25], [0.5, 0.5], [0.25, 0.75], [0.75, 0.75]].map(([a, b]) => pip(x0 + a * w, y0 + b * w)).join("") + `<ellipse cx="${f2(x0 + w / 2 + d / 2)}" cy="${f2(y0 - d / 2)}" rx="4" ry="1.8" fill="${C.red}"/>`); }
    case "gift": { const w = 44, d = 15, x0 = -w / 2 - d / 2, y0 = -w / 2 + d / 2 + 4;
      return g(`${sh(32, 35)}<path d="${poly([[x0, y0], [x0 + d, y0 - d], [x0 + w + d, y0 - d], [x0 + w, y0]])}" fill="#f29bb0" ${S2}/><path d="${poly([[x0 + w, y0], [x0 + w + d, y0 - d], [x0 + w + d, y0 + w - d], [x0 + w, y0 + w]])}" fill="#a93b58" ${S2}/><rect x="${x0}" y="${y0}" width="${w}" height="${w}" fill="#e8607f" ${S2}/>`
        + `<rect x="${x0 + w / 2 - 4}" y="${y0}" width="8" height="${w}" fill="${C.gold}" stroke="${INK}" stroke-width="1.2"/><path d="M${x0 + w / 2 + d / 2 - 4} ${y0 - d / 2 - 2}c-12 -12 -16 0 -4 2M${x0 + w / 2 + d / 2 + 2} ${y0 - d / 2 - 2}c12 -12 16 0 4 2" fill="${C.gold}" ${S2} stroke-width="1.4"/>`); }
    case "icecream": return g(`<path d="M-17 -6L0 40L17 -6Z" fill="#d9a35e" ${S2}/><path d="M-12 2L4 30M-6 -6L9 22M4 -6L-6 22M12 2L-2 30" stroke="#a9763a" stroke-width="1.4"/><path d="M-17 -6L0 40L17 -6Z" fill="none" ${S2}/>`
      + `<path d="M-19 -6c-6 -16 8 -30 19 -26c12 -4 24 10 18 26z" fill="#f5aec0" ${S2}/><circle cx="2" cy="-36" r="4" fill="${C.red}" ${S2} stroke-width="1.4"/><path d="M-9 -20q4 -4 9 -3" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/>`);
    case "partyhat": return g(`${sh(30, 33)}<path d="M-28 30L0 -32L28 30A28 8 0 0 1 -28 30Z" fill="#5b8fd9" ${S2}/><path d="M-14 0L14 0M-21 15L21 15" stroke="${C.yellow}" stroke-width="5"/><path d="M-28 30L0 -32L28 30A28 8 0 0 1 -28 30Z" fill="none" ${S2}/>${ring(0, -34, 6, "#e8607f")}`);
    case "can": return g(`${sh(26, 33)}<path d="M-22 -26V28A22 7 0 0 0 22 28V-26Z" fill="#c9d3dc" ${S2}/><path d="M-22 -14V18A22 7 0 0 0 22 18V-14A22 7 0 0 1 -22 -14Z" fill="${C.red}" stroke="${INK}" stroke-width="1.4"/><path d="M-12 0h24" stroke="#fff6c8" stroke-width="3" stroke-linecap="round"/><ellipse cx="0" cy="-26" rx="22" ry="7" fill="#e3e8ee" ${S2}/><ellipse cx="0" cy="-26" rx="15" ry="4.4" fill="none" stroke="#8d99a6" stroke-width="1.2"/>`);
    case "candle": return g(`${sh(20, 39)}<path d="M-14 -18V36A14 4.5 0 0 0 14 36V-18Z" fill="#f6ecd6" ${S2}/><path d="M-8 -16v46" stroke="#fffdf6" stroke-width="3" stroke-linecap="round"/><ellipse cx="0" cy="-18" rx="14" ry="4.5" fill="#fffdf6" ${S2}/><path d="M0 -18v-7" stroke="${INK}" stroke-width="1.6"/><path d="M0 -40c7 8 6 14 0 15c-6 -1 -7 -7 0 -15z" fill="${C.yellow}" ${S2} stroke-width="1.4"/><path d="M0 -32c3 4 2 6 0 7c-2 -1 -3 -3 0 -7z" fill="#e8862f"/>`);
    // Grade 1 (Topic 14): a book and a cereal box (rectangular prisms), a drum (a cylinder), a traffic cone (a cone)
    case "book": { const w = 58, h = 18, d = 16, x0 = -w / 2 - d / 2, y0 = 4;
      return g(`${sh(36, 28)}<path d="${poly([[x0, y0], [x0 + d, y0 - d], [x0 + w + d, y0 - d], [x0 + w, y0]])}" fill="#3d74c4" ${S2}/><path d="${poly([[x0 + w, y0], [x0 + w + d, y0 - d], [x0 + w + d, y0 + h - d], [x0 + w, y0 + h]])}" fill="#fffdf6" ${S2}/>`
        + `<path d="M${x0 + w + 3} ${y0 + 4}l${d - 6} ${-d + 6}M${x0 + w + 3} ${y0 + 9}l${d - 6} ${-d + 6}M${x0 + w + 3} ${y0 + 14}l${d - 6} ${-d + 6}" stroke="#c9bfa8" stroke-width="1"/><rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="#2c5aa0" ${S2}/><path d="M${x0 + 8} ${y0 + 9}h${w - 16}" stroke="${C.gold}" stroke-width="2.4" stroke-linecap="round"/>`); }
    case "cereal": { const w = 40, h = 62, d = 14, x0 = -w / 2 - d / 2, y0 = -h / 2 + d / 2;
      return g(`${sh(30, 40)}<path d="${poly([[x0, y0], [x0 + d, y0 - d], [x0 + w + d, y0 - d], [x0 + w, y0]])}" fill="#f6c94a" ${S2}/><path d="${poly([[x0 + w, y0], [x0 + w + d, y0 - d], [x0 + w + d, y0 + h - d], [x0 + w, y0 + h]])}" fill="#b8861a" ${S2}/><rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="#e8a91c" ${S2}/>`
        + `<ellipse cx="${x0 + w / 2}" cy="${y0 + 40}" rx="14" ry="9" fill="#fffdf6" ${S2} stroke-width="1.4"/><circle cx="${x0 + w / 2 - 5}" cy="${y0 + 38}" r="3" fill="#d98b55"/><circle cx="${x0 + w / 2 + 4}" cy="${y0 + 40}" r="3" fill="#d98b55"/><rect x="${x0 + 6}" y="${y0 + 8}" width="${w - 12}" height="12" rx="3" fill="${C.red}" stroke="${INK}" stroke-width="1.2"/>`); }
    case "drum": return g(`${sh(32, 30)}<path d="M-30 -18V22A30 9 0 0 0 30 22V-18Z" fill="${C.red}" ${S2}/><path d="M-30 -10L-15 22M-15 -2L0 31M0 -2L15 22M15 -10L30 18M-30 14L-15 -2M0 31L15 -2" stroke="${C.gold}" stroke-width="2" opacity=".9"/><path d="M-30 -14V-6A30 9 0 0 0 30 -6V-14M-30 18V26" fill="none" stroke="#fffdf6" stroke-width="3"/><ellipse cx="0" cy="-18" rx="30" ry="9" fill="#fffdf6" ${S2}/><path d="M-36 -40L-8 -22M36 -40L8 -22" stroke="#9a4a32" stroke-width="3.4" stroke-linecap="round"/>`);
    case "trafficcone": return g(`<rect x="-32" y="28" width="64" height="8" rx="2" fill="#e8862f" ${S2}/><path d="M-26 28L-5 -38H5L26 28A26 6 0 0 1 -26 28Z" fill="#f07a1e" ${S2}/><path d="M-15 -6L15 -6L19 6L-19 6Z" fill="#fffdf6" stroke="${INK}" stroke-width="1.2"/><path d="M-9 -24L9 -24L11 -16L-11 -16Z" fill="#fffdf6" stroke="${INK}" stroke-width="1.2"/>`);
  }
}

/** One flat shape, one solid shape or one thing on a small card (the same card for every answer of a question). */
export function oneFlat(s: FlatKind, c = 0, rot = 0): string { return svg(120, 120, `A flat shape.`, card(120, 120) + flat(s, 60, 60, 36, c, rot)); }
export function oneSolid(s: SolidKind, c = 0): string { return svg(120, 120, `A solid shape.`, solidDefs(c) + card(120, 120) + solid(s, 60, 62, 1, c)); }
export function oneObject(o: ObjectKind): string { return svg(120, 120, `A picture of a ${o}.`, card(120, 120) + object(o, 60, 60, 1)); }

const isSolid = (t: string): t is SolidKind => ["sphere", "cube", "cone", "cylinder", "box", "pyramid"].includes(t);
const isFlat = (t: string): t is FlatKind => !isSolid(t) && !OBJECTS.includes(t as ObjectKind);
const OBJECTS: ObjectKind[] = ["clock", "cookie", "pennant", "sandwich", "window", "frame", "door", "envelope", "honeycomb", "nut", "ball", "orange", "die", "gift", "icecream", "partyhat", "can", "candle", "book", "cereal", "drum", "trafficcone"];
/** A scene item (a solid or a thing) drawn at (x, y). */
const item = (t: SceneItem, x: number, y: number, k: number, c: number) => (isSolid(t) ? solid(t, x, y, k, c) : object(t, x, y, k * 0.95));

/** Flat and solid shapes mixed on a card (each in its own cell of a grid, a little off its center). */
export function shapesGroup(items: { s: FlatKind | SolidKind; c: number; rot: number }[]): string {
  const cols = items.length <= 4 ? 2 : items.length <= 6 ? 3 : 4, rows = Math.ceil(items.length / cols), cw = 84, ch = 84, W = cols * cw + 20, H = rows * ch + 20;
  const defs = [...new Set(items.map((i) => i.c))].map(solidDefs).join("");
  const body = items.map((it, i) => { const x = 10 + (i % cols) * cw + cw / 2 + ((i * 7) % 5) - 2, y = 10 + Math.floor(i / cols) * ch + ch / 2 + ((i * 5) % 4) - 2;
    return isFlat(it.s) ? flat(it.s, x, y, 26, it.c, it.rot) : solid(it.s as SolidKind, x, y, 0.72, it.c); }).join("");
  return svg(W, H, `${items.length} shapes, flat and solid.`, defs + card(W, H) + body);
}

/** Lacquered wood. */
const WOOD = "#9a4a32", WOOD_HI = "#c46a4b", WOOD_LO = "#6e2f1f";
/** A wooden shelf: rows from the top, each cell holding a solid or a thing (or nothing). */
export function shelf(rows: (SceneItem | null)[][]): string {
  const cols = Math.max(...rows.map((r) => r.length)), cw = 92, rh = 96, b = 10, W = cols * cw + 2 * b, H = rows.length * rh + 2 * b;
  let s = [0, 1, 2, 3, 4, 5].map(solidDefs).join("") + `<rect x="2" y="5" width="${W}" height="${H}" rx="8" fill="#2b124826"/><rect x="0" y="0" width="${W}" height="${H}" rx="8" fill="${WOOD}" ${S}/>`
    + `<rect x="${b}" y="${b}" width="${W - 2 * b}" height="${H - 2 * b}" fill="#f3e3c4" stroke="${WOOD_LO}" stroke-width="1.6"/>`;
  rows.forEach((row, r) => {
    const yb = b + (r + 1) * rh;
    if (r < rows.length - 1) s += `<rect x="${b}" y="${yb - 5}" width="${W - 2 * b}" height="10" fill="${WOOD}" stroke="${WOOD_LO}" stroke-width="1.4"/><path d="M${b + 2} ${yb - 3}H${W - b - 2}" stroke="${WOOD_HI}" stroke-width="1.4"/>`;
    row.forEach((t, i) => { if (t) s += item(t, b + i * cw + cw / 2, yb - 44, 0.78, (r * 3 + i) % 6); });
  });
  return svg(W, H, `A shelf with ${rows.length} rows: ${rows.map((r) => r.map((t) => t ?? "nothing").join(", ")).join("; ")}.`, s);
}
/** A table with pairs of things: in each pair, the back one stands behind the front one (higher up, partly hidden). */
export function depth(pairs: [SceneItem, SceneItem][]): string {
  const pw = 130, W = pairs.length * pw + 30, H = 150;
  let s = [0, 1, 2, 3, 4, 5].map(solidDefs).join("") + card(W, H) + `<path d="M8 ${H - 52}H${W - 8}" stroke="#d8c8a8" stroke-width="1.4"/><rect x="8" y="${H - 52}" width="${W - 16}" height="44" rx="6" fill="#f2e6c8" opacity=".8"/>`;
  pairs.forEach(([front, back], i) => {
    const x = 15 + i * pw + pw / 2;
    s += item(back, x + 14, H - 92, 0.72, i * 2 + 1) + item(front, x - 8, H - 60, 0.9, i * 2);
  });
  return svg(W, H, `On a table: ${pairs.map(([f, b]) => `the ${f} in front of the ${b}`).join(", ")}.`, s);
}

// ---- Topic 13: shapes put together, shapes built with sticks, solids built with small cubes ----
/** Shapes made of pieces: the pieces (polygons, or half circles) around (0, 0), about 2 units across. */
export type CompId = "sq2tri" | "rect2sq" | "rect2tri" | "circ2half" | "hex2trap" | "hex6tri" | "sq4sq" | "tri2tri" | "sq2rect" | "rect3sq";
type Piece = [number, number][] | "topHalf" | "bottomHalf";
const COMPS: Record<CompId, Piece[]> = {
  sq2tri: [[[-1, -1], [1, -1], [-1, 1]], [[1, -1], [1, 1], [-1, 1]]],
  rect2sq: [[[-2, -1], [0, -1], [0, 1], [-2, 1]], [[0, -1], [2, -1], [2, 1], [0, 1]]],
  rect2tri: [[[-1.7, -0.9], [1.7, -0.9], [-1.7, 0.9]], [[1.7, -0.9], [1.7, 0.9], [-1.7, 0.9]]],
  circ2half: ["topHalf", "bottomHalf"],
  hex2trap: [[[-1.2, 0], [1.2, 0], [0.6, -1.04], [-0.6, -1.04]], [[-1.2, 0], [1.2, 0], [0.6, 1.04], [-0.6, 1.04]]],
  hex6tri: Array.from({ length: 6 }, (_, i) => [[0, 0], [1.15 * Math.cos((i * Math.PI) / 3), 1.15 * Math.sin((i * Math.PI) / 3)], [1.15 * Math.cos(((i + 1) * Math.PI) / 3), 1.15 * Math.sin(((i + 1) * Math.PI) / 3)]] as [number, number][]),
  sq4sq: [[[-1, -1], [0, -1], [0, 0], [-1, 0]], [[0, -1], [1, -1], [1, 0], [0, 0]], [[-1, 0], [0, 0], [0, 1], [-1, 1]], [[0, 0], [1, 0], [1, 1], [0, 1]]],
  tri2tri: [[[-1.2, 0.9], [0, 0.9], [0, -1.1]], [[0, 0.9], [1.2, 0.9], [0, -1.1]]],
  sq2rect: [[[-1, -1], [0, -1], [0, 1], [-1, 1]], [[0, -1], [1, -1], [1, 1], [0, 1]]],
  rect3sq: [[[-2.1, -0.7], [-0.7, -0.7], [-0.7, 0.7], [-2.1, 0.7]], [[-0.7, -0.7], [0.7, -0.7], [0.7, 0.7], [-0.7, 0.7]], [[0.7, -0.7], [2.1, -0.7], [2.1, 0.7], [0.7, 0.7]]],
};
const center = (p: Piece): [number, number] => (p === "topHalf" ? [0, -0.42] : p === "bottomHalf" ? [0, 0.42] : [p.reduce((a, [x]) => a + x, 0) / p.length, p.reduce((a, [, y]) => a + y, 0) / p.length]);
/** Pieces put together into a shape (`apart`: the same pieces moved a little apart, to be fitted together in the mind). */
export function compose(id: CompId, apart: boolean): string {
  const W = 220, H = 170, k = id === "rect2sq" || id === "rect3sq" ? 44 : 52, cx = W / 2, cy = H / 2 + 2, gap = apart ? 0.45 : 0;
  let s = card(W, H);
  COMPS[id].forEach((p, i) => {
    const [ox, oy] = center(p), [base] = pal(i * 2 + 1), dx = ox * gap, dy = oy * gap, tf = `transform="translate(${f2(cx + dx * k)} ${f2(cy + dy * k)}) scale(${k})"`, w = f2(2.2 / k);
    const d = p === "topHalf" ? "M-1 0A1 1 0 0 1 1 0Z" : p === "bottomHalf" ? "M-1 0A1 1 0 0 0 1 0Z" : poly(p);
    s += `<g ${tf}><path d="${d}" fill="#2b124822" transform="translate(${f2(2 / k)} ${f2(3 / k)})"/><path d="${d}" fill="${base}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/></g>`;
  });
  return svg(W, H, `${COMPS[id].length} pieces${apart ? ", apart" : ", put together"}.`, s);
}
/** A flat shape built with wooden sticks (one stick for each side), a ball of clay at each corner. */
export function sticks(s: FlatKind): string {
  const W = 200, H = 170, pts = (flatPath(s).match(/-?\d+(\.\d+)?/g) ?? []).map(Number), k = 62, cx = W / 2, cy = H / 2 + 4;
  const v: [number, number][] = [];
  for (let i = 0; i + 1 < pts.length; i += 2) v.push([cx + pts[i] * k, cy + pts[i + 1] * k]);
  let b = card(W, H);
  v.forEach(([x1, y1], i) => { const [x2, y2] = v[(i + 1) % v.length];
    b += `<path d="M${f2(x1)} ${f2(y1)}L${f2(x2)} ${f2(y2)}" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M${f2(x1)} ${f2(y1)}L${f2(x2)} ${f2(y2)}" stroke="#e0b878" stroke-width="6.6" stroke-linecap="round"/><path d="M${f2(x1)} ${f2(y1)}L${f2(x2)} ${f2(y2)}" stroke="#f3d6a0" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>`; });
  v.forEach(([x, y], i) => (b += `<circle cx="${f2(x)}" cy="${f2(y)}" r="6.5" fill="${pal(i)[0]}" ${S2}/>`));
  return svg(W, H, `A shape built with ${v.length} sticks.`, b);
}
/** Small cubes built into a solid: the cells (x to the right, y back, z up), seen a little from above. `mid` (Grade 5 Topic
 * 11: up to 6 cubes long, 4 wide and 5 tall): as big as the card allows, in its middle. */
export function buildCubes(cells: [number, number, number][], mid = false): string {
  const H = 170, [f, lo, hi] = PAL[0];
  const sorted = [...cells].sort((p, q) => q[1] - p[1] || p[2] - q[2] || p[0] - q[0]);
  const maxX = Math.max(...cells.map((c) => c[0])) + 1, maxY = Math.max(...cells.map((c) => c[1])) + 1, maxZ = Math.max(...cells.map((c) => c[2])) + 1;
  // smaller cubes only when the shape is too big for the card (Grade 2: a big cube 3 cubes long, wide and tall)
  const k = mid ? Math.min(1, 146 / (maxZ * 38 + maxY * 12), 200 / (maxX * 38 + maxY * 18)) : Math.min(1, 83 / (maxZ * 19 + maxY * 18)), a = 38 * k, dx = 18 * k, dy = 12 * k;
  const W = Math.max(220, maxX * a + maxY * dx + 30); // a long row of cubes gets a wider card
  const ox = W / 2 - (maxX * a + maxY * dx) / 2, oy = mid ? H / 2 + (maxZ * a + maxY * dy) / 2 - 2 : H / 2 + (maxZ * a - maxY * dy) / 2 + 6;
  let s = card(W, H) + `<ellipse cx="${W / 2 + 6}" cy="${f2(oy + 6)}" rx="${f2((maxX * a + maxY * dx) / 2 + 8)}" ry="8" fill="#2b124820"/>`;
  for (const [x, y, z] of sorted) {
    const X = ox + x * a + y * dx, Y = oy - z * a - y * dy;
    s += `<path d="M${f2(X)} ${f2(Y - a)}l${dx} ${-dy}h${a}l${-dx} ${dy}z" fill="${hi}" ${S2} stroke-width="1.6"/><path d="M${f2(X + a)} ${f2(Y - a)}l${dx} ${-dy}v${a}l${-dx} ${dy}z" fill="${lo}" ${S2} stroke-width="1.6"/><rect x="${f2(X)}" y="${f2(Y - a)}" width="${a}" height="${a}" fill="${f}" ${S2} stroke-width="1.6"/>`;
  }
  return svg(W, H, `${cells.length} small cubes built together.`, s);
}
