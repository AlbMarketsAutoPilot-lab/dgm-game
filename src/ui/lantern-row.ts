// The lantern rating of the Records (M6, owner 29 Nov 2026): 5 of the game's round red paper lanterns on a string (the
// same lantern as on the board, src/render/art-lantern.ts: gold caps, ribs, tassel). A lit lantern's candle glows and it
// sways gently; an unlit one stays deep red and still, as on the board. Each lantern is 20% of the points, a half lantern
// (lit on its left half) 10%.
import { A, C, INK } from "../render/art-kit";
import { artCss } from "../render/art";

const RED2 = "#a8322b", RED3 = "#7e2421";
const S = `stroke="${INK}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"`;
const S2 = `stroke="${INK}" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"`;

/** The pictures' motions (sway), added to the page once. */
let styled = false;
function style(): void {
  if (styled) return;
  styled = true;
  const st = document.createElement("style");
  st.textContent = artCss();
  document.head.append(st);
}

/** One lantern's paper, caps and tassel; `id` names this picture's candle glow. */
function lantern(x: number, y: number, lit: boolean, id: string): string {
  const cy = y + 22, rx = 14, ry = 12.5;
  let ribs = "";
  for (const k of [-0.62, -0.25, 0.25, 0.62])
    ribs += `<path d="M${x + k * rx} ${cy - ry * 0.86}q${k * rx * 0.55} ${ry * 0.86} 0 ${ry * 1.72}" fill="none" stroke="${lit ? "#b8382f" : RED3}" stroke-width="1"/>`;
  return `<rect x="${x - 6}" y="${y + 6}" width="12" height="4" rx="1.2" fill="${C.gold}" ${S2}/>`
    + `<ellipse cx="${x}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${lit ? C.red : RED2}" ${S}/>`
    + (lit ? `<ellipse cx="${x}" cy="${cy + 1}" rx="${rx * 0.62}" ry="${ry * 0.7}" fill="url(#${id}c)"/>` : "") + ribs
    + `<path d="M${x - rx + 3.5} ${cy - 5}q2.5-5 6.5-6" fill="none" stroke="${lit ? "#f08a7f" : "#c9564c"}" stroke-width="1.8" stroke-linecap="round"/>`
    + `<rect x="${x - 6}" y="${cy + ry - 1.6}" width="12" height="4" rx="1.2" fill="${C.gold}" ${S2}/>`
    + `<circle cx="${x}" cy="${cy + ry + 3.6}" r="1.4" fill="${C.gold}" ${S2}/>`
    + [-2, -1, 0, 1, 2].map((k) => `<path d="M${x + k * 0.45} ${cy + ry + 4.8}l${k * 0.8} 6.5" stroke="#d9a520" stroke-width=".9" stroke-linecap="round"/>`).join("");
}

let n = 0;

/** "3½ of 5 lanterns lit" (owner-approved, for screen readers). */
export function lanternLabel(halves: number): string {
  const whole = Math.floor(halves / 2);
  return `${halves % 2 ? `${whole ? whole : ""}½` : whole} of 5 lanterns lit`;
}

/** The 5 lanterns with `halves` half lanterns lit (0–10). */
export function lanternRow(halves: number): string {
  style();
  const id = `lr${++n}`, h = Math.max(0, Math.min(10, Math.round(halves)));
  let s = `<path d="M4 10Q100 24 196 10" fill="none" stroke="${INK}" stroke-width="1.7" stroke-linecap="round"/>`;
  for (let i = 0; i < 5; i++) {
    const x = 24 + i * 38, y = 14, state = h >= 2 * (i + 1) ? "lit" : h === 2 * i + 1 ? "half" : "dark";
    const cord = `<path d="M${x} ${y - 6}v12" ${S2}/>`;
    const halo = `<ellipse cx="${x}" cy="${y + 22}" rx="24" ry="22" fill="url(#${id}h)"${state === "half" ? ` clip-path="url(#${id}l${i})"` : ""}/>`;
    if (state === "dark") s += cord + lantern(x, y, false, id);
    else if (state === "lit") s += `<g${A("sway", { r: 4, d: 2.4 + i * 0.3, o: [x, y - 6] })}>${halo}${cord}${lantern(x, y, true, id)}</g>`;
    else s += `<clipPath id="${id}l${i}"><rect x="${x - 30}" y="0" width="30" height="80"/></clipPath><clipPath id="${id}r${i}"><rect x="${x}" y="0" width="30" height="80"/></clipPath>`
      + `<g${A("sway", { r: 4, d: 2.4 + i * 0.3, o: [x, y - 6] })}>${halo}${cord}<g clip-path="url(#${id}r${i})">${lantern(x, y, false, id)}</g><g clip-path="url(#${id}l${i})">${lantern(x, y, true, id)}</g></g>`;
  }
  const defs = `<defs><radialGradient id="${id}h"><stop offset="0" stop-color="#ffd36b" stop-opacity=".8"/><stop offset=".6" stop-color="#ffd36b" stop-opacity=".25"/><stop offset="1" stop-color="#ffd36b" stop-opacity="0"/></radialGradient>`
    + `<radialGradient id="${id}c"><stop offset="0" stop-color="#fff3b0"/><stop offset=".55" stop-color="#ffc15a" stop-opacity=".85"/><stop offset="1" stop-color="#ffc15a" stop-opacity="0"/></radialGradient></defs>`;
  return `<svg class="art lantern-row" viewBox="0 0 200 66" role="img" aria-label="${lanternLabel(h)}">${defs}${s}</svg>`;
}
