// Math mode M9 (Grade 2): models of a strategy, drawn from the question's numbers so the test can read every number back:
// - open: an open number line with jumps of any size (make a ten, count on or back in chunks), each stop where its value
//   is, so a jump of 5 is longer than a jump of 2;
// - bar: a bar diagram (a tape diagram) of parts and a whole, one of them asked with a red question mark;
// - barCmp: two bars to compare, the bigger one on top, the difference marked beside the smaller one.
// The game's own style: paper card, purple ink outline, soft festival colours.
import { C, INK, S, S2 } from "./art-kit";

const card = (W: number, H: number) => `<rect class="bgc" x="2" y="5" width="${W}" height="${H}" rx="10" fill="#2b124826"/><rect class="bgc" x="0" y="0" width="${W}" height="${H}" rx="10" fill="#fffaf0" ${S}/>`;
const svg = (W: number, H: number, label: string, s: string) => `<svg class="art qz-count" viewBox="-2 -2 ${W + 6} ${H + 9}" role="img" aria-label="${label}">${s}</svg>`;
const num = (x: number, y: number, t: string | number, size = 16, fill = INK) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="700" fill="${fill}">${t}</text>`;
/** A box with a red question mark, centred on (x, y) (big enough to read on a phone, M9 screenshots). */
const ask = (x: number, y: number) => `<rect x="${x - 17}" y="${y - 17}" width="34" height="34" rx="5" fill="#ffffff" stroke="${C.red}" stroke-width="2.4"/>${num(x, y + 9, "?", 26, C.red)}`;
const sign = (k: number) => `${k > 0 ? "+" : "−"}${Math.abs(k)}`;

/** An open number line: a gold dot on `start`, then one jump for each step (forward to the right, back to the left), each
 * stop drawn where its value is. Every stop's number is written under it, except the end (a red question mark unless
 * `end`) and the stops of `hide`; `askStep` writes a red question mark over that jump instead of its size. */
export function open(start: number, steps: number[], end = false, askStep?: number, hide: number[] = []): string {
  const stops = steps.reduce((l, k) => [...l, l[l.length - 1] + k], [start]), lo = Math.min(...stops), hi = Math.max(...stops);
  const unit = Math.max(34, Math.min(44, 360 / Math.max(1, hi - lo))), W = (hi - lo) * unit + 80, H = 152, y = 92, x = (v: number) => 40 + (v - lo) * unit;
  let s = card(W, H) + `<path d="M14 ${y}H${W - 14}M22 ${y - 6}l-8 6l8 6M${W - 22} ${y - 6}l8 6l-8 6" fill="none" ${S2}/>`;
  steps.forEach((k, i) => {
    const a = x(stops[i]), b = x(stops[i + 1]), m = (a + b) / 2, d = k > 0 ? 1 : -1, top = Math.min(40, 16 + Math.abs(b - a) / 4);
    s += `<path d="M${a} ${y - 6}Q${m} ${y - top - 10} ${b} ${y - 7}" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>`
      + `<path d="M${b - d * 7} ${y - 15}L${b} ${y - 7}L${b - d} ${y - 17}" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`
      + (i === askStep ? ask(m, y - top / 2 - 30) : num(m, y - top / 2 - 20, sign(k), 27, k > 0 ? "#2f5a9e" : "#a8322b"));
  });
  // a stop next to another one 1 apart gets a smaller number, so the two never touch
  const near = (i: number) => [i - 1, i + 1].some((j) => j >= 0 && j < stops.length && Math.abs(stops[j] - stops[i]) * unit < 40);
  stops.forEach((v, i) => {
    s += `<path d="M${x(v)} ${y - 8}V${y + 8}" ${S2}/>`;
    if (i === stops.length - 1) s += end ? num(x(v), y + 40, v, near(i) ? 26 : 30) : ask(x(v), y + 31);
    else if (!hide.includes(i)) s += num(x(v), y + 40, v, near(i) ? 26 : 30);
  });
  s += `<circle cx="${x(start)}" cy="${y}" r="6" fill="${C.gold}" ${S2} stroke-width="1.6"/>`;
  const label = `An open number line: it starts at ${start}, then ${steps.map((k, i) => (i === askStep ? "a jump of an unknown size" : `a jump of ${sign(k)}`)).join(", ")}; ${end ? `it ends at ${stops[stops.length - 1]}` : "the end is a question mark"}.`;
  return svg(W, H, label, s);
}

const FILL = ["#f6d55c", "#9fc5ef", "#f4b0a6", "#a9d6a0"];
/** A bar diagram: the whole on top (one long bar), the parts under it (one bar cut into parts, a bigger value a longer part);
 * `ask`: the part asked (its index), or -1 for the whole. */
export function bar(parts: number[], ask_: number): string {
  // each part at least 50 wide (its number or question mark fits), the rest shared by size
  const total = parts.reduce((a, b) => a + b, 0), L = Math.max(260, total * 15), W = L + 36, h = 46, y2 = 14 + h + 10, H = y2 + h + 14, x0 = 18, min = 50;
  let s = card(W, H);
  s += `<rect x="${x0}" y="14" width="${L}" height="${h}" rx="5" fill="#efe2c4" ${S2}/>` + (ask_ === -1 ? ask(x0 + L / 2, 14 + h / 2) : num(x0 + L / 2, 14 + h / 2 + 10, total, 28));
  let x = x0;
  parts.forEach((p, i) => {
    const w = min + ((L - min * parts.length) * p) / total;
    s += `<rect x="${x}" y="${y2}" width="${w}" height="${h}" fill="${FILL[i % 4]}" ${S2}/>` + (ask_ === i ? ask(x + w / 2, y2 + h / 2) : num(x + w / 2, y2 + h / 2 + 10, p, 28));
    x += w;
  });
  const said = parts.map((p, i) => (i === ask_ ? "a part with a question mark" : `a part of ${p}`)).join(", ");
  return svg(W, H, `A bar diagram: the whole is ${ask_ === -1 ? "a question mark" : total}; the parts are ${said}.`, s);
}

/** Two bars to compare: the bigger one on top, the smaller one under it, the difference as a dashed box beside the
 * smaller one; `ask`: which number is the question mark. The names are written before the bars. */
export function barCmp(big: number, small: number, ask_: "big" | "small" | "diff", names: [string, string]): string {
  // the smaller bar and the difference at least 50 wide each (their numbers fit), the rest by size
  const min = 50, nw = 60, x0 = nw + 12, L = Math.max(260, big * 15), l = min + ((L - 2 * min) * small) / big, W = x0 + L + 18, h = 46, y2 = 14 + h + 10, H = y2 + h + 14;
  let s = card(W, H);
  s += `<text x="${nw}" y="${14 + h / 2 + 9}" text-anchor="end" font-size="24" font-weight="700" fill="${INK}">${names[0]}</text>`
    + `<text x="${nw}" y="${y2 + h / 2 + 9}" text-anchor="end" font-size="24" font-weight="700" fill="${INK}">${names[1]}</text>`;
  s += `<rect x="${x0}" y="14" width="${L}" height="${h}" rx="4" fill="${FILL[1]}" ${S2}/>` + (ask_ === "big" ? ask(x0 + L / 2, 14 + h / 2) : num(x0 + L / 2, 14 + h / 2 + 10, big, 28));
  s += `<rect x="${x0}" y="${y2}" width="${l}" height="${h}" rx="4" fill="${FILL[0]}" ${S2}/>` + (ask_ === "small" ? ask(x0 + l / 2, y2 + h / 2) : num(x0 + l / 2, y2 + h / 2 + 10, small, 28));
  s += `<rect x="${x0 + l}" y="${y2}" width="${L - l}" height="${h}" rx="4" fill="#ffffff" stroke="${INK}" stroke-width="1.8" stroke-dasharray="4 3"/>`
    + (ask_ === "diff" ? ask(x0 + l + (L - l) / 2, y2 + h / 2) : num(x0 + l + (L - l) / 2, y2 + h / 2 + 10, big - small, 26, "#a8322b"));
  const say = (w: string, v: number) => (ask_ === w ? "a question mark" : String(v));
  return svg(W, H, `Two bars to compare: ${names[0]} ${say("big", big)}, ${names[1]} ${say("small", small)}, the difference ${say("diff", big - small)}.`, s);
}
