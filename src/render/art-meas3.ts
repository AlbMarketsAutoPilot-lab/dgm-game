// Math mode M9 (Grade 3 Topic 14 "Solve Time, Capacity, and Mass Problems"): metric measuring tools drawn from the
// question's numbers, so the test can read every number back:
// - beaker: one or two measuring beakers, a mark every `step` on the glass (longer marks with a number every `lab`), the
//   unit (mL or L) over the numbers, water up to `v`;
// - dial: a kitchen scale with a round dial from 0 to `max` (a mark every `step`, a number every `lab`), its unit (g or
//   kg) under the center, the red needle at `v`, an empty tray on top (the question names what lies on it).
// The game's own style: paper card, purple ink outline, soft festival colors; numbers large enough for a small phone.
import { C, INK, S, S2 } from "./art-kit";

const card = (W: number, H: number) => `<rect class="bgc" x="2" y="5" width="${W}" height="${H}" rx="10" fill="#2b124826"/><rect class="bgc" x="0" y="0" width="${W}" height="${H}" rx="10" fill="#fffaf0" ${S}/>`;
const svg = (W: number, H: number, label: string, s: string) => `<svg class="art qz-count" viewBox="-2 -2 ${W + 6} ${H + 9}" role="img" aria-label="${label}">${s}</svg>`;
const f2 = (n: number) => n.toFixed(2);
const txt = (x: number, y: number, t: string | number, size = 16, anchor = "middle", fill = INK) => `<text x="${f2(x)}" y="${f2(y)}" text-anchor="${anchor}" font-size="${size}" font-weight="700" fill="${fill}">${t}</text>`;

export type Beaker = { max: number; step: number; lab: number; v: number; unit: "mL" | "L" | "gal" };
/** One or two measuring beakers side by side: wide and low, so the numbers stay large on a small or sideways screen. */
export function beaker(cups: Beaker[]): string {
  const digits = Math.max(...cups.map((b) => String(b.max).length)), lw = digits * 14 + 14, gw = 118, one = lw + gw + 30, W = one * cups.length + 10, H = 212;
  const top = 56, bot = 192;
  let s = card(W, H);
  cups.forEach((b, i) => {
    const x0 = 10 + i * one + lw, x1 = x0 + gw, Y = (v: number) => bot - ((bot - top) * v) / b.max;
    s += txt(x0 - 7, 26, b.unit, 22, "end");
    if (b.v > 0) s += `<rect x="${x0 + 2}" y="${f2(Y(b.v))}" width="${gw - 4}" height="${f2(bot - Y(b.v))}" fill="${C.water}" opacity=".75"/><path d="M${x0 + 2} ${f2(Y(b.v))}H${x1 - 2}" stroke="${C.deep}" stroke-width="2.6"/>`;
    s += `<path d="M${x0 - 5} ${top - 22}L${x0} ${top - 14}V${bot}Q${x0} ${bot + 6} ${x0 + 6} ${bot + 6}H${x1 - 6}Q${x1} ${bot + 6} ${x1} ${bot}V${top - 22}" fill="#ffffff22" ${S}/>`;
    for (let v = 0; v <= b.max; v += b.step) {
      const big = v % b.lab === 0, y = Y(v);
      s += `<path d="M${x0} ${f2(y)}H${x0 + (big ? 30 : 16)}" stroke="${INK}" stroke-width="${big ? 2.8 : 1.8}"/>`;
      if (big && v > 0) s += txt(x0 - 7, y + 8, v, 22, "end");
    }
  });
  const label = cups.map((b) => `a beaker marked every ${b.step} ${b.unit} up to ${b.max} ${b.unit}, with numbers every ${b.lab}, water up to ${b.v} ${b.unit}`).join("; and ");
  return svg(W, H, `${cups.length > 1 ? "Two beakers: " : ""}${label[0].toUpperCase()}${label.slice(1)}.`, s);
}

/** A kitchen scale with a half-round dial from 0 (left) to `max` (right), the needle at `v`: wide and low. */
export function dial(max: number, step: number, lab: number, v: number, unit: "g" | "kg" | "oz" | "lb"): string {
  const W = 320, H = 222, cx = W / 2, cy = 172, R = 140;
  const at = (val: number, r: number): [number, number] => { const a = Math.PI * (1 - val / max); return [cx + r * Math.cos(a), cy - r * Math.sin(a)]; };
  let s = card(W, H), nums = "";
  s += `<path d="M${cx - R - 6} ${cy + 40}V${cy}A${R + 6} ${R + 6} 0 0 1 ${cx + R + 6} ${cy}V${cy + 40}Z" fill="${C.red}" ${S}/><path d="M${cx - R + 4} ${cy + 32}V${cy}A${R - 4} ${R - 4} 0 0 1 ${cx + R - 4} ${cy}V${cy + 32}Z" fill="${C.white}" ${S2}/>`;
  for (let k = 0; k <= max; k += step) {
    const big = k % lab === 0, [x1, y1] = at(k, R - 6), [x2, y2] = at(k, R - (big ? 24 : 15));
    s += `<path d="M${f2(x1)} ${f2(y1)}L${f2(x2)} ${f2(y2)}" stroke="${INK}" stroke-width="${big ? 2.8 : 1.6}"/>`;
    // the numbers stand over the needle with a white edge: the needle never hides one
    if (big) { const [x, y] = at(k, R - 46); nums += txt(x, y + 8, k, String(max).length > 3 ? 20 : 22).replace("<text ", `<text stroke="${C.white}" stroke-width="5" stroke-linejoin="round" paint-order="stroke" `); }
  }
  s += txt(cx, cy + 30, unit, 22);
  const [nx, ny] = at(v, R - 18);
  s += `<path d="M${cx} ${cy}L${f2(nx)} ${f2(ny)}" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M${cx} ${cy}L${f2(nx)} ${f2(ny)}" stroke="${C.red}" stroke-width="3.5" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="9" fill="${C.gold}" ${S2}/>` + nums;
  return svg(W, H, `A scale with a dial from 0 to ${max} ${unit}, a mark every ${step} ${unit} and a number every ${lab}; the needle points at ${v} ${unit}.`, s);
}
