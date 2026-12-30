// Math mode M9 (Kindergarten, Topic 14 "Describe and Compare Measurable Attributes"): things of different lengths and
// heights, containers with the cups of water that fill them, a balance scale, and things measured with paper clips or
// cubes. Every picture is drawn from its data (lengths and heights in units, cups, which side of the scale is heavier,
// how the units are laid), so the test can check every answer from that data. The game's style: the purple ink
// outline, soft shadows, paper cards.
import { C, INK, S, S2 } from "./art-kit";
import { object } from "./art-shapes";

/** Things that lie flat and have a length; things that stand and have a height; containers; things to weigh. */
export type LenThing = "pencil" | "crayon" | "ribbon" | "chopstick" | "paintbrush"
  // the second chapters of a skill (Grade 2 Topic 12) and things a few meters long (Grade 3 Topic 12)
  | "comb" | "spoon" | "key" | "toothbrush" | "feather" | "rope" | "plank" | "ladder" | "scarf" | "garland";
export type HThing = "candle" | "bottle" | "tree" | "lamp" | "vase";
export type Container = "bowl" | "vase" | "jug" | "pot" | "bucket";
export type WeighThing = "feather" | "partyhat" | "ball" | "orange" | "can" | "book" | "watermelon";
/** How units are laid along a thing: end to end from its start (right), with gaps, overlapping, or not from the start. */
export type Layout = "ok" | "gap" | "overlap" | "offset";

const f2 = (n: number) => n.toFixed(2);
const card = (W: number, H: number) => `<rect class="bgc" x="2" y="5" width="${W}" height="${H}" rx="10" fill="#2b124826"/><rect class="bgc" x="0" y="0" width="${W}" height="${H}" rx="10" fill="#fffaf0" ${S}/>`;
const svg = (W: number, H: number, label: string, body: string) => `<svg class="art qz-count" viewBox="-2 -2 ${W + 6} ${H + 9}" role="img" aria-label="${label}">${body}</svg>`;
export const LU = 24, HU = 14;

/** A thing lying flat from x to x + len (y its middle line). */
export function lenThing(t: LenThing, x: number, y: number, len: number): string {
  const e = x + len;
  switch (t) {
    case "pencil": return `<rect x="${x}" y="${y - 6}" width="8" height="12" rx="2" fill="#f29bb0" ${S2} stroke-width="1.4"/><rect x="${x + 8}" y="${y - 6}" width="5" height="12" fill="#c9d3dc" ${S2} stroke-width="1.4"/>`
      + `<rect x="${x + 13}" y="${y - 6}" width="${f2(len - 29)}" height="12" fill="${C.yellow}" ${S2} stroke-width="1.4"/><path d="M${x + 13} ${y}H${f2(e - 16)}" stroke="#c99a1c" stroke-width="1"/><path d="M${f2(e - 16)} ${y - 6}L${e} ${y}L${f2(e - 16)} ${y + 6}Z" fill="#f3d6a0" ${S2} stroke-width="1.4"/><path d="M${f2(e - 6)} ${y - 2.2}L${e} ${y}L${f2(e - 6)} ${y + 2.2}Z" fill="${INK}"/>`;
    case "crayon": return `<rect x="${x}" y="${y - 6}" width="${f2(len - 12)}" height="12" rx="2" fill="#5b8fd9" ${S2} stroke-width="1.4"/><rect x="${x + 6}" y="${y - 6}" width="${f2(Math.max(8, len - 30))}" height="12" fill="#345f9e" opacity=".35"/>`
      + `<path d="M${f2(e - 12)} ${y - 5}L${e} ${y - 1}V${y + 1}L${f2(e - 12)} ${y + 5}Z" fill="#5b8fd9" ${S2} stroke-width="1.4"/>`;
    case "ribbon": return `<path d="M${x} ${y - 6}H${e}L${e - 6} ${y}L${e} ${y + 6}H${x}L${x + 6} ${y}Z" fill="#e8607f" ${S2} stroke-width="1.4"/><path d="M${x + 8} ${y - 2}H${e - 8}" stroke="#f5aec0" stroke-width="1.6"/>`;
    case "chopstick": return `<path d="M${x} ${y - 4}L${e} ${y - 1.4}V${y + 1.4}L${x} ${y + 4}Z" fill="#c46a4b" ${S2} stroke-width="1.4"/><path d="M${x + 4} ${y - 4}V${y + 4}M${x + 10} ${y - 3.8}V${y + 3.8}" stroke="${C.gold}" stroke-width="2"/>`;
    case "paintbrush": return `<path d="M${x} ${y - 4}H${f2(e - 26)}V${y + 4}H${x}Z" fill="#9b6bd3" ${S2} stroke-width="1.4"/><rect x="${f2(e - 26)}" y="${y - 5}" width="9" height="10" fill="#c9d3dc" ${S2} stroke-width="1.4"/>`
      + `<path d="M${f2(e - 17)} ${y - 6}Q${f2(e - 4)} ${y - 6} ${e} ${y}Q${f2(e - 4)} ${y + 6} ${f2(e - 17)} ${y + 6}Z" fill="#6b4f34" ${S2} stroke-width="1.4"/><path d="M${f2(e - 7)} ${y - 1}Q${f2(e - 2)} ${y} ${e} ${y}" stroke="#e8607f" stroke-width="2.4" fill="none"/>`;
    case "comb": { const n = Math.floor((len - 10) / 5), st = (len - 10) / n;
      return Array.from({ length: n + 1 }, (_, i) => `<path d="M${f2(x + 5 + i * st)} ${y}V${y + 8}" stroke="${INK}" stroke-width="2.6"/><path d="M${f2(x + 5 + i * st)} ${y}V${y + 7.4}" stroke="#4fb3a5" stroke-width="1.2"/>`).join("")
        + `<path d="M${x} ${y + 1}V${y - 4}Q${x} ${y - 8} ${x + 5} ${y - 8}H${f2(e - 5)}Q${e} ${y - 8} ${e} ${y - 4}V${y + 1}Z" fill="#4fb3a5" ${S2} stroke-width="1.4"/><path d="M${x + 6} ${y - 5}H${f2(e - 6)}" stroke="#a9ded6" stroke-width="1.6" stroke-linecap="round"/>`; }
    case "spoon": return `<path d="M${x} ${y}Q${x} ${y - 4} ${x + 6} ${y - 3.4}L${f2(e - 22)} ${y - 1.6}V${y + 1.6}L${x + 6} ${y + 3.4}Q${x} ${y + 4} ${x} ${y}Z" fill="#c9d3dc" ${S2} stroke-width="1.4"/><ellipse cx="${f2(e - 12)}" cy="${y}" rx="12" ry="8" fill="#dfe7ee" ${S2} stroke-width="1.4"/><ellipse cx="${f2(e - 11)}" cy="${y + 1}" rx="8" ry="4.6" fill="#b3c0cc"/><path d="M${f2(e - 17)} ${y - 4}q5 -2.4 10 0" stroke="#fff" stroke-width="1.4" fill="none"/>`;
    case "key": return `<circle cx="${x + 9}" cy="${y}" r="9" fill="${C.gold}" ${S2} stroke-width="1.4"/><circle cx="${x + 8}" cy="${y}" r="3.6" fill="#fffaf0" ${S2} stroke-width="1.2"/><path d="M${f2(e - 13)} ${y + 2}v6h4v-3h3v3h4v-6z" fill="${C.gold}" ${S2} stroke-width="1.4"/><rect x="${x + 18}" y="${y - 2.6}" width="${f2(len - 18)}" height="5.2" rx="1.4" fill="${C.gold}" ${S2} stroke-width="1.4"/><path d="M${x + 21} ${y - 1}H${f2(e - 3)}" stroke="#fff3c4" stroke-width="1.2"/>`;
    case "toothbrush": return `<rect x="${f2(e - 20)}" y="${y - 9}" width="19" height="8" rx="1" fill="#fffdf6" ${S2} stroke-width="1.4"/><path d="M${f2(e - 15)} ${y - 9}v7M${f2(e - 10)} ${y - 9}v7M${f2(e - 5)} ${y - 9}v7" stroke="#7fc8f8" stroke-width="1.6"/><path d="M${x + 4} ${y - 3}H${f2(e - 3)}Q${e} ${y - 2} ${e} ${y + 1}Q${e} ${y + 4} ${f2(e - 3)} ${y + 4}H${x + 4}Q${x} ${y + 4} ${x} ${y + 0.5}Q${x} ${y - 3} ${x + 4} ${y - 3}Z" fill="#6fb352" ${S2} stroke-width="1.4"/><path d="M${x + 7} ${y + 0.4}H${f2(x + len * 0.4)}" stroke="#c4e3b4" stroke-width="2" stroke-linecap="round"/>`;
    case "feather": { const m = (e - x) / 6;
      return `<path d="M${x} ${y}H${x + 12}Q${f2(x + len * 0.3)} ${y - 10} ${f2(x + len * 0.7)} ${y - 8}Q${f2(e - 6)} ${y - 7} ${e} ${y}Q${f2(e - 6)} ${y + 7} ${f2(x + len * 0.7)} ${y + 8}Q${f2(x + len * 0.3)} ${y + 10} ${x + 12} ${y}" fill="#a9c6f0" ${S2} stroke-width="1.4"/><path d="M${x} ${y}H${f2(e - 5)}${[2, 3, 4, 5].map((k) => `M${f2(x + k * m)} ${y}l7 -5M${f2(x + k * m)} ${y}l7 5`).join("")}" stroke="#345f9e" stroke-width="1.3" fill="none"/>`; }
    case "rope": { const n = Math.max(4, Math.round((len - 8) / 9)), st = (len - 8) / n;
      return `<rect x="${x + 2}" y="${y - 5}" width="${f2(len - 4)}" height="10" rx="5" fill="#d9a860" ${S2} stroke-width="1.4"/>` + Array.from({ length: n }, (_, i) => `<path d="M${f2(x + 5 + i * st)} ${y + 4}q3 -8 ${f2(st * 0.8)} -8" stroke="#8a5a2b" stroke-width="1.4" fill="none"/>`).join("") + `<rect x="${x}" y="${y - 6}" width="6" height="12" rx="2" fill="#c0392b" ${S2} stroke-width="1.2"/><rect x="${f2(e - 6)}" y="${y - 6}" width="6" height="12" rx="2" fill="#c0392b" ${S2} stroke-width="1.2"/>`; }
    case "plank": return `<rect x="${x}" y="${y - 8}" width="${f2(len)}" height="16" rx="1.5" fill="#c98a4b" ${S2} stroke-width="1.4"/><path d="M${x + 4} ${y - 3}H${f2(e - 14)}M${x + 14} ${y + 3}H${f2(e - 4)}" stroke="#93592a" stroke-width="1.2"/><ellipse cx="${f2(x + len * 0.55)}" cy="${y}" rx="6" ry="3" fill="#a86a33" stroke="#7a451c" stroke-width="1"/><circle cx="${x + 5}" cy="${y}" r="1.7" fill="${INK}"/><circle cx="${f2(e - 5)}" cy="${y}" r="1.7" fill="${INK}"/>`;
    case "ladder": { const n = Math.max(3, Math.round(len / 18)), st = len / n;
      return Array.from({ length: n }, (_, i) => `<rect x="${f2(x + (i + 0.5) * st - 2)}" y="${y - 6}" width="4" height="12" fill="#f2c230" ${S2} stroke-width="1.2"/>`).join("") + [y - 9, y + 5].map((v) => `<rect x="${x}" y="${v}" width="${f2(len)}" height="4" rx="1.4" fill="#e8862f" ${S2} stroke-width="1.3"/>`).join(""); }
    case "scarf": { const n = Math.max(2, Math.round((len - 16) / 22)), st = (len - 16) / n;
      return [-5, -1.7, 1.7, 5].map((d) => `<path d="M${x} ${y + d}H${x + 8}M${f2(e - 8)} ${y + d}H${e}" stroke="#9b2f3f" stroke-width="2"/>`).join("") + `<rect x="${x + 8}" y="${y - 8}" width="${f2(len - 16)}" height="16" rx="2" fill="#e8607f" ${S2} stroke-width="1.4"/>` + Array.from({ length: n }, (_, i) => `<rect x="${f2(x + 8 + (i + 0.35) * st)}" y="${y - 7.3}" width="7" height="14.6" fill="#fffaf0"/>`).join(""); }
    case "garland": { const n = Math.max(3, Math.round(len / 17)), st = len / n;
      return Array.from({ length: n }, (_, i) => `<path d="M${f2(x + i * st + 1.5)} ${y - 6}H${f2(x + (i + 1) * st - 1.5)}L${f2(x + (i + 0.5) * st)} ${y + 8}Z" fill="${["#c0392b", "#f2c230", "#5b8fd9", "#6fb352"][i % 4]}" ${S2} stroke-width="1.3"/>`).join("") + `<path d="M${x} ${y - 6}H${e}" stroke="${INK}" stroke-width="2.4"/>`; }
  }
}
/** A thing standing on the ground (y the ground), its whole height h, centered at x. */
export function hThing(t: HThing, x: number, y: number, h: number): string {
  const top = y - h;
  switch (t) {
    case "candle": return `<rect x="${x - 8}" y="${f2(top + 10)}" width="16" height="${f2(h - 10)}" rx="2" fill="#f6ecd6" ${S2}/><path d="M${x - 4} ${f2(top + 13)}V${f2(y - 3)}" stroke="#fffdf6" stroke-width="2.4" stroke-linecap="round"/>`
      + `<path d="M${x} ${f2(top + 10)}v-3" stroke="${INK}" stroke-width="1.4"/><path d="M${x} ${f2(top)}c4 4 3.4 7 0 7.6c-3.4 -.6 -4 -3.6 0 -7.6z" fill="${C.yellow}" ${S2} stroke-width="1.2"/>`;
    case "bottle": { const neck = Math.min(14, h * 0.3), body = h - neck;
      return `<rect x="${x - 4}" y="${f2(top)}" width="8" height="5" rx="1" fill="${C.red}" ${S2} stroke-width="1.4"/><path d="M${x - 4} ${f2(top + 5)}V${f2(top + neck)}Q${x - 12} ${f2(top + neck + 4)} ${x - 12} ${f2(top + neck + 10)}V${f2(y - 2)}Q${x - 12} ${y} ${x - 10} ${y}H${x + 10}Q${x + 12} ${y} ${x + 12} ${f2(y - 2)}V${f2(top + neck + 10)}Q${x + 12} ${f2(top + neck + 4)} ${x + 4} ${f2(top + neck)}V${f2(top + 5)}Z" fill="#9fd3f5" ${S2}/>`
        + `<rect x="${x - 12}" y="${f2(top + neck + body * 0.4)}" width="24" height="${f2(Math.max(6, body * 0.3))}" fill="#6fb352" stroke="${INK}" stroke-width="1.2"/><path d="M${x - 8} ${f2(top + neck + 12)}V${f2(y - 6)}" stroke="#fff" stroke-width="2" opacity=".7" stroke-linecap="round"/>`; }
    case "tree": { const trunk = Math.max(6, h * 0.18), crown = h - trunk, w = Math.min(20, 8 + crown * 0.16);
      return `<rect x="${x - 3.5}" y="${f2(y - trunk)}" width="7" height="${f2(trunk)}" fill="#a0683f" ${S2} stroke-width="1.4"/>`
        + [0, 1, 2].map((i) => { const ty = top + (crown * i) / 3, by = top + (crown * (i + 1.25)) / 3, ww = w * (0.55 + 0.25 * i); return `<path d="M${x} ${f2(ty)}L${f2(x + ww)} ${f2(Math.min(by, y - trunk))}H${f2(x - ww)}Z" fill="${["#6fb352", "#4c9a52", "#2f7a45"][i]}" ${S2} stroke-width="1.4"/>`; }).join(""); }
    case "lamp": return `<rect x="${x - 2.5}" y="${f2(top + 16)}" width="5" height="${f2(h - 16)}" fill="#6b4f34" ${S2} stroke-width="1.4"/><rect x="${x - 9}" y="${f2(y - 4)}" width="18" height="4" rx="1" fill="#6b4f34" ${S2} stroke-width="1.2"/>`
      + `<ellipse cx="${x}" cy="${f2(top + 9)}" rx="9" ry="8" fill="${C.red}" ${S2} stroke-width="1.4"/><rect x="${x - 5}" y="${f2(top)}" width="10" height="3" rx="1" fill="${C.gold}" stroke="${INK}" stroke-width="1"/><rect x="${x - 5}" y="${f2(top + 15)}" width="10" height="3" rx="1" fill="${C.gold}" stroke="${INK}" stroke-width="1"/>`;
    case "vase": { const vase = Math.min(22, h * 0.45), stem = h - vase;
      return `<path d="M${x} ${f2(y - vase)}V${f2(top + 8)}" stroke="#4c9a52" stroke-width="2.4"/><path d="M${x} ${f2(y - vase - stem * 0.4)}q8 -4 10 -10q-8 1 -10 10" fill="#6fb352" ${S2} stroke-width="1.2"/>`
        + [0, 72, 144, 216, 288].map((a) => `<ellipse cx="${f2(x + 5 * Math.cos((a * Math.PI) / 180))}" cy="${f2(top + 7 + 5 * Math.sin((a * Math.PI) / 180))}" rx="4" ry="4" fill="#e8607f" stroke="${INK}" stroke-width="1"/>`).join("") + `<circle cx="${x}" cy="${f2(top + 7)}" r="3" fill="${C.yellow}" stroke="${INK}" stroke-width="1"/>`
        + `<path d="M${x - 6} ${f2(y - vase)}Q${x - 13} ${f2(y - vase / 2)} ${x - 8} ${y}H${x + 8}Q${x + 13} ${f2(y - vase / 2)} ${x + 6} ${f2(y - vase)}Z" fill="#5b8fd9" ${S2}/>`; }
  }
}

/** The letters naming the things of a picture (Grade 1 Topic 12: answers such as "B, A, C"). */
export const LETTERS = ["A", "B", "C", "D", "E"];
const letter = (x: number, y: number, i: number) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="15" font-weight="800" fill="${INK}">${LETTERS[i]}</text>`;
/** Things lying in rows, each from its start (`off` units from the start line), `len` units long. */
export function lengths(items: { t: LenThing; len: number; off: number }[], labels = false): string {
  const x0 = labels ? 30 : 22, W = x0 + 11 * LU + 14, rh = 30, H = items.length * rh + 24;
  let s = card(W, H) + `<path d="M${x0} 8V${H - 8}" stroke="${INK}" stroke-width="1.4" stroke-dasharray="3 4" opacity=".45"/>`;
  items.forEach((it, i) => {
    if (labels) s += letter(14, 12 + i * rh + rh / 2 + 5, i);
    s += lenThing(it.t, x0 + it.off * LU, 12 + i * rh + rh / 2, it.len * LU);
  });
  return svg(W, H, `${items.map((it, i) => `${labels ? `${LETTERS[i]}: ` : ""}a ${it.t}`).join(", ")}.`, s);
}
/** Things standing side by side on the ground (`lift`: standing on a box that many units high). */
export function heights(items: { t: HThing; h: number; lift: number }[], labels = false): string {
  const W = items.length * 62 + 24, H = 11 * HU + 46 + (labels ? 16 : 0), ground = H - (labels ? 30 : 14);
  let s = card(W, H) + `<path d="M8 ${ground}H${W - 8}" stroke="#c9b48a" stroke-width="2" stroke-linecap="round"/>`;
  items.forEach((it, i) => {
    const x = 12 + i * 62 + 31, base = ground - it.lift * HU;
    if (it.lift) s += `<rect x="${x - 18}" y="${base}" width="36" height="${it.lift * HU}" rx="2" fill="#c46a4b" ${S2}/><path d="M${x - 14} ${base + 4}H${x + 14}" stroke="#e8a382" stroke-width="1.4"/>`;
    s += hThing(it.t, x, base, it.h * HU);
    if (labels) s += letter(x, ground + 21, i);
  });
  return svg(W, H, `${items.map((it, i) => `${labels ? `${LETTERS[i]}: ` : ""}a ${it.t}`).join(", ")}${items.some((i) => i.lift) ? ", one of them on a box" : ""}.`, s);
}

/** A small cup of water (the unit of capacity). */
const cupIcon = (x: number, y: number) => `<path d="M${x - 6} ${y - 7}H${x + 6}L${x + 4.5} ${y + 5}H${x - 4.5}Z" fill="#fffdf6" ${S2} stroke-width="1.2"/><path d="M${x - 5} ${y - 3}H${x + 5}L${x + 4} ${y + 4}H${x - 4}Z" fill="#7fc8f8"/>`;
/** A container, its size growing with the cups it holds, centered at x, standing on y. */
function containerPic(c: Container, x: number, y: number, cups: number): string {
  const k = 0.8 + cups * 0.09, w = 34 * k, h = 34 * k;
  switch (c) {
    case "vase": return `<path d="M${f2(x - w * 0.2)} ${f2(y - h * 1.15)}H${f2(x + w * 0.2)}Q${f2(x + w * 0.12)} ${f2(y - h * 0.9)} ${f2(x + w * 0.38)} ${f2(y - h * 0.5)}Q${f2(x + w * 0.45)} ${f2(y - h * 0.1)} ${f2(x + w * 0.25)} ${y}H${f2(x - w * 0.25)}Q${f2(x - w * 0.45)} ${f2(y - h * 0.1)} ${f2(x - w * 0.38)} ${f2(y - h * 0.5)}Q${f2(x - w * 0.12)} ${f2(y - h * 0.9)} ${f2(x - w * 0.2)} ${f2(y - h * 1.15)}Z" fill="#9b6bd3" ${S2}/><path d="M${f2(x - w * 0.3)} ${f2(y - h * 0.5)}H${f2(x + w * 0.3)}" stroke="#cdb2ee" stroke-width="2"/>`;
    case "bowl": return `<path d="M${f2(x - w * 0.75)} ${f2(y - h * 0.6)}H${f2(x + w * 0.75)}Q${f2(x + w * 0.7)} ${y} ${x} ${y}Q${f2(x - w * 0.7)} ${y} ${f2(x - w * 0.75)} ${f2(y - h * 0.6)}Z" fill="#f2c230" ${S2}/><ellipse cx="${x}" cy="${f2(y - h * 0.6)}" rx="${f2(w * 0.75)}" ry="${f2(h * 0.12)}" fill="#f9e39a" ${S2}/>`;
    case "jug": return `<path d="M${f2(x - w * 0.4)} ${f2(y - h * 1.2)}H${f2(x + w * 0.3)}L${f2(x + w * 0.45)} ${y}H${f2(x - w * 0.5)}Z" fill="#a9c6f0" ${S2}/><path d="M${f2(x + w * 0.33)} ${f2(y - h * 1.0)}q${f2(w * 0.5)} ${f2(h * 0.1)} ${f2(w * 0.12)} ${f2(h * 0.7)}" fill="none" ${S2} stroke-width="3"/><path d="M${f2(x - w * 0.4)} ${f2(y - h * 1.2)}l${f2(-w * 0.15)} ${f2(-h * 0.08)}" ${S2}/>`;
    case "pot": return `<rect x="${f2(x - w * 0.6)}" y="${f2(y - h * 0.85)}" width="${f2(w * 1.2)}" height="${f2(h * 0.85)}" rx="3" fill="#8d99a6" ${S2}/><path d="M${f2(x - w * 0.6)} ${f2(y - h * 0.7)}h${f2(-w * 0.15)}M${f2(x + w * 0.6)} ${f2(y - h * 0.7)}h${f2(w * 0.15)}" ${S2} stroke-width="3"/><rect x="${f2(x - w * 0.65)}" y="${f2(y - h * 0.9)}" width="${f2(w * 1.3)}" height="4" rx="2" fill="#b8c2cc" ${S2} stroke-width="1.4"/>`;
    case "bucket": return `<path d="M${f2(x - w * 0.55)} ${f2(y - h)}H${f2(x + w * 0.55)}L${f2(x + w * 0.42)} ${y}H${f2(x - w * 0.42)}Z" fill="#e8862f" ${S2}/><path d="M${f2(x - w * 0.55)} ${f2(y - h)}Q${x} ${f2(y - h * 1.7)} ${f2(x + w * 0.55)} ${f2(y - h)}" fill="none" ${S2}/>`;
  }
}
/** Containers side by side, each with the cups of water that fill it lined up under it. */
export function fill(items: { c: Container; cups: number }[]): string {
  const cw = 90, W = items.length * cw + 20, H = 200, ground = 120;
  let s = card(W, H);
  items.forEach((it, i) => {
    const x = 10 + i * cw + cw / 2;
    s += `<ellipse cx="${x + 2}" cy="${ground + 2}" rx="26" ry="4" fill="#2b124818"/>` + containerPic(it.c, x, ground, it.cups);
    for (let k = 0; k < it.cups; k++) s += cupIcon(x - 24 + (k % 4) * 16, ground + 22 + Math.floor(k / 4) * 18);
  });
  return svg(W, H, items.map((i) => `a ${i.c} that holds ${i.cups} ${i.cups === 1 ? "cup" : "cups"} of water`).join(", ") + ".", s);
}

/** Things to weigh, drawn on a pan of the scale. */
function weighThing(t: WeighThing, x: number, y: number): string {
  switch (t) {
    case "feather": return `<path d="M${x - 16} ${y - 2}Q${x} ${y - 16} ${x + 16} ${y - 8}Q${x + 2} ${y - 2} ${x - 16} ${y - 2}Z" fill="#fffdf6" ${S2} stroke-width="1.4"/><path d="M${x - 16} ${y - 2}Q${x} ${y - 8} ${x + 14} ${y - 8}" fill="none" stroke="${INK}" stroke-width="1"/>`;
    case "book": return `<rect x="${x - 18}" y="${y - 14}" width="36" height="14" rx="2" fill="#5b8fd9" ${S2}/><rect x="${x - 16}" y="${y - 5}" width="32" height="4" fill="#fffdf6" stroke="${INK}" stroke-width="1"/>`;
    case "watermelon": return `<ellipse cx="${x}" cy="${y - 15}" rx="22" ry="15" fill="#6fb352" ${S2}/>` + [-12, -4, 4, 12].map((d) => `<path d="M${x + d} ${y - 29}Q${x + d * 1.6} ${y - 15} ${x + d} ${y - 1}" fill="none" stroke="#2f7a45" stroke-width="2.4"/>`).join("");
    default: return object(t, x, y - 18, 0.5);
  }
}
/** A balance scale: `heavier` "left", "right" or "same" (the heavier side hangs lower). */
export function scale(left: WeighThing, right: WeighThing, heavier: "left" | "right" | "same"): string {
  const W = 260, H = 190, cx = W / 2, py = 52, tilt = heavier === "left" ? 14 : heavier === "right" ? -14 : 0, arm = 86;
  const lx = cx - arm, ly = py + tilt, rx = cx + arm, ry = py - tilt;
  const pan = (x: number, y: number) => `<path d="M${x} ${y}L${x - 30} ${y + 52}M${x} ${y}L${x + 30} ${y + 52}" stroke="${INK}" stroke-width="1.2" opacity=".6"/><path d="M${x - 36} ${y + 52}H${x + 36}Q${x + 30} ${y + 64} ${x} ${y + 64}Q${x - 30} ${y + 64} ${x - 36} ${y + 52}Z" fill="${C.gold}" ${S2}/>`;
  let s = card(W, H) + `<path d="M${cx} ${py}V${H - 22}" stroke="#9a4a32" stroke-width="7" stroke-linecap="round"/><path d="M${cx} ${py}V${H - 22}" stroke="${INK}" stroke-width="1.2" opacity=".35"/><rect x="${cx - 34}" y="${H - 24}" width="68" height="10" rx="4" fill="#9a4a32" ${S2}/>`;
  s += `<path d="M${lx} ${ly}L${rx} ${ry}" stroke="#6b4f34" stroke-width="6" stroke-linecap="round"/><circle cx="${cx}" cy="${py}" r="6" fill="${C.gold}" ${S2}/>`;
  s += pan(lx, ly) + pan(rx, ry) + weighThing(left, lx, ly + 52) + weighThing(right, rx, ry + 52);
  return svg(W, H, `A balance scale: ${left} on the left, ${right} on the right; ${heavier === "same" ? "it is level" : `the ${heavier} side is lower`}.`, s);
}

/** A paper clip, `w` long, lying from x (y its middle). */
const clip = (x: number, y: number, w: number) => `<path d="M${f2(x + 3)} ${y - 4}H${f2(x + w - 5)}A4 4 0 0 1 ${f2(x + w - 5)} ${y + 4}H${f2(x + 5)}A2.6 2.6 0 0 1 ${f2(x + 5)} ${y - 1.2}H${f2(x + w - 8)}" fill="none" stroke="#8d99a6" stroke-width="2.2" stroke-linecap="round"/>`;
const ucube = (x: number, y: number, w: number) => `<rect x="${f2(x + 1)}" y="${f2(y - w / 2 + 1)}" width="${f2(w - 2)}" height="${f2(w - 2)}" rx="2" fill="#5aa845" ${S2} stroke-width="1.4"/><rect x="${f2(x + 6)}" y="${f2(y - w / 2 + 6)}" width="${f2(w - 12)}" height="${f2(w - 12)}" rx="1" fill="none" stroke="#3f7a2c" stroke-width="1"/>`;
/** Where the units go along a thing `n` units long: end to end, with gaps, overlapping, or starting late. */
export function unitPlaces(n: number, layout: Layout): number[] {
  if (layout === "ok") return Array.from({ length: n }, (_, i) => i);
  if (layout === "gap") return Array.from({ length: n }, (_, i) => i * 1.4).filter((p) => p <= n - 1 + 0.01);
  if (layout === "overlap") return Array.from({ length: n + 2 }, (_, i) => i * ((n - 1) / (n + 1)));
  return Array.from({ length: n }, (_, i) => i + 0.6);
}
/** A thing measured with units: lying, with paper clips or cubes under it; or standing, with a tower of cubes beside it.
 * `upto` (Grade 1 Topic 12): only that many units, end to end from the start (a train or tower too short). */
export function measure(t: LenThing | HThing, n: number, unit: "clip" | "cube", layout: Layout, upto?: number): string {
  const lying = ["pencil", "crayon", "ribbon", "chopstick", "paintbrush"].includes(t), places = upto !== undefined ? unitPlaces(upto, "ok") : unitPlaces(n, layout);
  if (lying) {
    const x0 = 22, W = x0 + 11 * LU + 14, H = 96, u = LU;
    let s = card(W, H) + `<path d="M${x0} 10V${H - 10}" stroke="${INK}" stroke-width="1.4" stroke-dasharray="3 4" opacity=".45"/>` + lenThing(t as LenThing, x0, 32, n * u);
    for (const p of places) s += unit === "clip" ? clip(x0 + p * u, 64, u) : ucube(x0 + p * u, 64, u);
    return svg(W, H, `A ${t} with ${places.length} ${unit === "clip" ? "paper clips" : "cubes"} under it.`, s);
  }
  const W = 150, H = 11 * HU + 46, ground = H - 14, u = HU * 1.0, x = 54;
  let s = card(W, H) + `<path d="M8 ${ground}H${W - 8}" stroke="#c9b48a" stroke-width="2" stroke-linecap="round"/>` + hThing(t as HThing, x, ground, n * HU);
  for (const p of places.map((q) => (layout === "offset" ? q + 0.6 : q))) s += `<rect x="${x + 26}" y="${f2(ground - (p + 1) * u + 0.5)}" width="${u - 1}" height="${u - 1}" rx="1.5" fill="#5aa845" ${S2} stroke-width="1.2"/>`;
  return svg(W, H, `A ${t} with ${places.length} cubes beside it.`, s);
}
/** Things lying one under the other from the same start line, each with its own paper clips or cubes end to end under
 * it (Grade 1 Topic 12: comparing measures in the same unit). */
export function measure2(items: { t: LenThing; n: number }[], unit: "clip" | "cube"): string {
  const x0 = 22, W = x0 + 11 * LU + 14, rh = 62, H = items.length * rh + 14;
  let s = card(W, H) + `<path d="M${x0} 8V${H - 8}" stroke="${INK}" stroke-width="1.4" stroke-dasharray="3 4" opacity=".45"/>`;
  items.forEach((it, i) => {
    const y = 10 + i * rh;
    s += lenThing(it.t, x0, y + 14, it.n * LU);
    for (let k = 0; k < it.n; k++) s += unit === "clip" ? clip(x0 + k * LU, y + 40, LU) : ucube(x0 + k * LU, y + 40, LU);
  });
  return svg(W, H, items.map((it) => `a ${it.t} with ${it.n} ${unit === "clip" ? "paper clips" : "cubes"} under it`).join(", ") + ".", s);
}

/** Grade 2 Topic 12: things lying over a ruler in inches or centimeters. Each thing starts at the mark `from` and is
 * `len` units long (not always a whole number: the nearest mark is then the length to the nearest unit); thin dashed
 * lines drop from its ends to the ruler. The ruler shows whole units (numbered) and half units (short marks); with `q`
 * (Grade 3) also fourths of an inch, or of a meter on a tape in meters (the shortest marks), on a wider ruler. */
export function ruler(unit: "in" | "cm" | "m", to: number, items: { t: LenThing; from: number; len: number }[], q = false): string {
  const u = q ? 48 : unit === "in" || to <= 12 ? 30 : 22, x0 = 20, W = x0 + to * u + 26, rh = 30, top = 10, ry = top + items.length * rh + 10, RH = 48, H = ry + RH + 10;
  let s = card(W, H);
  items.forEach((it, i) => {
    const y = top + i * rh + rh / 2, a = x0 + it.from * u, b = a + it.len * u;
    s += `<path d="M${f2(a)} ${y + 7}V${ry}M${f2(b)} ${y + 7}V${ry}" stroke="${INK}" stroke-width="1.2" stroke-dasharray="3 3" opacity=".5"/>` + lenThing(it.t, a, y, it.len * u);
  });
  s += `<rect x="${x0 - 12}" y="${ry + 3}" width="${to * u + 24}" height="${RH}" rx="5" fill="#2b124822"/><rect x="${x0 - 12}" y="${ry}" width="${to * u + 24}" height="${RH}" rx="5" fill="#f6dc8c" ${S2}/>`
    + `<path d="M${x0 - 8} ${ry + 2}H${x0 + to * u + 8}" stroke="#fff3c4" stroke-width="2"/>`;
  const per = q ? 4 : 2;
  for (let k = 0; k <= per * to; k++) {
    const x = x0 + (k * u) / per, whole = k % per === 0, half = !whole && (2 * k) % per === 0;
    s += `<path d="M${f2(x)} ${ry}v${whole ? 15 : half || !q ? 9 : 5}" stroke="${INK}" stroke-width="${whole ? 1.8 : 1.2}"/>`;
    if (whole) s += `<text x="${f2(x)}" y="${ry + 33}" text-anchor="middle" font-size="${unit === "in" ? 16 : 14}" font-weight="700" fill="${INK}">${k / per}</text>`;
  }
  s += `<text x="${f2(x0 + (to * u) / 2)}" y="${ry + RH - 3}" text-anchor="middle" font-size="11" font-weight="700" fill="${INK}" opacity=".65">${unit === "in" ? "INCHES" : unit === "m" ? "METERS" : "CENTIMETERS"}</text>`;
  const said = (n: number) => (Number.isInteger(n) ? String(n) : q ? `about ${Math.round(n * 4) / 4}` : `about ${Math.round(n)}`);
  return svg(W, H, `${unit === "m" ? "A tape in meters" : `A ruler in ${unit === "in" ? "inches" : "centimeters"}`}, 0 to ${to}: ${items.map((it) => `a ${it.t} from ${it.from} to ${said(it.from + it.len)}`).join(", ")}.`, s);
}

/** Grade 2 Topic 14: a measuring tape in inches or centimeters from `from` to `to` (two-digit marks, a tens mark
 * numbered, a fives mark longer, every unit a tick), things lying over it from the mark `from` for `len`
 * units, thin dashed lines down from their ends. A tool for lengths past a ruler's. */
export function tape(unit: "in" | "cm", from: number, to: number, items: { t: LenThing; from: number; len: number }[]): string {
  const span = to - from, u = Math.max(9, Math.min(13, 440 / span)), x0 = 26, W = x0 + span * u + 26, rh = 34, top = 10, ry = top + items.length * rh + 10, RH = 58, H = ry + RH + 10;
  const x = (n: number) => x0 + (n - from) * u;
  let s = card(W, H);
  items.forEach((it, i) => {
    const y = top + i * rh + rh / 2, a = x(it.from), b = x(it.from + it.len);
    s += `<path d="M${f2(a)} ${y + 7}V${ry}M${f2(b)} ${y + 7}V${ry}" stroke="${INK}" stroke-width="1.4" stroke-dasharray="3 3" opacity=".6"/>` + lenThing(it.t, a, y, it.len * u);
  });
  s += `<rect x="${x0 - 16}" y="${ry + 3}" width="${span * u + 32}" height="${RH}" rx="6" fill="#2b124822"/><rect x="${x0 - 16}" y="${ry}" width="${span * u + 32}" height="${RH}" rx="6" fill="#f2c230" ${S2}/>`
    + `<path d="M${x0 - 12} ${ry + 2}H${x0 + span * u + 12}" stroke="#fff3c4" stroke-width="2"/>`;
  for (let n = from; n <= to; n++) {
    const ten = n % 10 === 0, five = n % 5 === 0;
    s += `<path d="M${f2(x(n))} ${ry}v${ten ? 20 : five ? 14 : 8}" stroke="${INK}" stroke-width="${ten ? 2 : 1.3}"/>`;
    if (ten) s += `<text x="${f2(x(n))}" y="${ry + 48}" text-anchor="middle" font-size="28" font-weight="800" fill="${INK}">${n}</text>`;
  }
  return svg(W, H, `A measuring tape in ${unit === "in" ? "inches" : "centimeters"}, ${from} to ${to}: ${items.map((it) => `a ${it.t} from ${it.from} to ${it.from + it.len}`).join(", ")}.`, s);
}
