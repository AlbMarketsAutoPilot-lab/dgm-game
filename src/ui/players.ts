// The four tokens: buttons, each with its own colour AND shape (GCD §8.1, §14: never colour alone).
import { esc } from "../render/html";
import { giftInner } from "../render/art-gifts";

export interface PlayerStyle {
  name: string;
  colour: string;
  /** A darker shade for text on paper. */
  text: string;
  shape: "round" | "flower" | "square" | "hexagon";
}

export const PLAYERS: PlayerStyle[] = [
  { name: "Blue", colour: "#3d74c4", text: "#24508f", shape: "round" },
  { name: "Red", colour: "#d8433b", text: "#a5261f", shape: "flower" },
  { name: "Green", colour: "#3c9d4f", text: "#24702f", shape: "square" },
  { name: "Yellow", colour: "#f2c230", text: "#8a6a00", shape: "hexagon" },
];

const INK = "#4b2377";

function outline(shape: PlayerStyle["shape"]): string {
  switch (shape) {
    case "round": return `<circle cx="50" cy="50" r="40"/>`;
    case "square": return `<rect x="12" y="12" width="76" height="76" rx="18"/>`;
    case "hexagon": return `<path d="M50 8l37 21v42L50 92 13 71V29z"/>`;
    case "flower": {
      let d = "";
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3, x = 50 + Math.cos(a) * 24, y = 50 + Math.sin(a) * 24;
        d += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="20"/>`;
      }
      return d + `<circle cx="50" cy="50" r="28"/>`;
    }
  }
}

/** M7 (owner, 30 Nov 2026): the gift each seat plays with (a gift id), or null for its token. Set by the game screen
 * for the people who chose a gift; robots and everyone else keep their tokens. */
let seatIcon: (seat: number) => string | null = () => null;
export function setSeatIcons(f: ((seat: number) => string | null) | null): void {
  seatIcon = f ?? (() => null);
}

/** A seat playing with a gift (M7, owner 30 Nov 2026): the gift inside a very slim frame in the seat's own shape and
 * colour, so shape and colour are never lost. */
export function giftTokenSvg(seat: number, gift: string, cls = "token", hidden = false): string {
  const p = PLAYERS[seat], o = outline(p.shape), k = p.shape === "hexagon" ? 1.07 : p.shape === "flower" ? 1 : 1.1;
  return `<svg class="${cls}" viewBox="0 0 100 100" ${hidden ? `aria-hidden="true"` : `role="img" aria-label="${esc(p.name)}"`}>`
    + `<g transform="translate(50 50) scale(${k}) translate(-50 -50)"><g fill="none" stroke="${INK}" stroke-width="9" stroke-linejoin="round">${o}</g>`
    + `<g fill="none" stroke="${p.colour}" stroke-width="6" stroke-linejoin="round">${o}</g><g fill="#fbf7ec">${o}</g></g>`
    + `<g transform="translate(50 51) scale(.86) translate(-50 -49)">${giftInner(gift)}</g></svg>`;
}

/** A token as inline SVG (100 × 100): the button, its rim and four thread holes, or the seat's gift (M7). `hidden`: the
 * name is written next to it. */
export function tokenSvg(seat: number, cls = "token", hidden = false): string {
  const gift = seatIcon(seat);
  if (gift) return giftTokenSvg(seat, gift, cls, hidden);
  const p = PLAYERS[seat], o = outline(p.shape);
  return `<svg class="${cls}" viewBox="0 0 100 100" ${hidden ? `aria-hidden="true"` : `role="img" aria-label="${esc(p.name)}"`}>`
    + `<g fill="${INK}" transform="translate(3 4)" opacity=".25">${o}</g>`
    + `<g fill="${p.colour}" stroke="${INK}" stroke-width="5" stroke-linejoin="round">${o}</g>`
    + `<g fill="${p.colour}">${o}</g>`
    + `<circle cx="50" cy="50" r="22" fill="none" stroke="${INK}" stroke-opacity=".35" stroke-width="3"/>`
    + [[42, 42], [58, 42], [42, 58], [58, 58]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.6" fill="#f7f1e3" stroke="${INK}" stroke-width="2"/>`).join("")
    + `<path d="M28 30q8-10 20-12" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="5" stroke-linecap="round"/></svg>`;
}
