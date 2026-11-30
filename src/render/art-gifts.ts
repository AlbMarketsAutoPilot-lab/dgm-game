// The Gifts' pictures (M7, docs/prompts/MathMode.md Step M7): 55 owner-approved stickers, one per gift id of
// src/math/gifts.ts, drawn on the 100 × 100 grid. Every call gets its own ids, so one page can show a picture many times.
import { esc } from "./html";
import { ART as SNACKS } from "./gifts/snacks";
import { ART as PALS } from "./gifts/pals";
import { ART as GEAR } from "./gifts/gear";
import { ART as SPACE } from "./gifts/space";
import { ART as WILD } from "./gifts/wild";
import { ART as SPORT } from "./gifts/sport";
import { ART as LEGENDS } from "./gifts/legends";
import { ART as RANKS } from "./gifts/ranks";

/** Each gift's picture (the inside of an SVG on the 100 × 100 grid), by gift id. */
export const GIFT_ART: Record<string, (id: string) => string> = { ...SNACKS, ...PALS, ...GEAR, ...SPACE, ...WILD, ...SPORT, ...LEGENDS, ...RANKS };

let n = 0;

/** A gift's picture, the inside of an SVG only (to place in a frame); empty for an unknown id. */
export function giftInner(id: string): string {
  const draw = GIFT_ART[id];
  return draw ? draw(`gf${++n}-`) : "";
}

/** A gift's picture as an SVG; `label` is read aloud (empty: hidden from screen readers). */
export function giftSvg(id: string, label = "", cls = "gift-art"): string {
  return `<svg class="${cls}" viewBox="0 0 100 100" ${label ? `role="img" aria-label="${esc(label)}"` : `aria-hidden="true"`}>${giftInner(id)}</svg>`;
}
