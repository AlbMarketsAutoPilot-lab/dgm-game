// Math mode M9, Grade 8 Topic 1 (1.9.2): a scientific calculator, seen from above, with a number on its display the way
// calculators write scientific notation: "4.7E8", "6.2E−5". The digits are made of seven bars, like on a real display.
import { INK, S } from "./art-kit";

export type Calc = { kind: "calc"; t: string };

const f1 = (n: number) => String(Math.round(n * 10) / 10);
/** the bars that are on: a top, b upper right, c lower right, d bottom, e lower left, f upper left, g middle */
const ON: Record<string, string> = { 0: "abcdef", 1: "bc", 2: "abged", 3: "abgcd", 4: "fgbc", 5: "afgcd", 6: "afgedc", 7: "abc", 8: "abcdefg", 9: "abcdfg", E: "afged", "−": "g" };
const W = 21, H = 39, T = 5.4;
const flat = (x: number, y: number) => `M${f1(x + 1)} ${f1(y)}l${T / 2} ${-T / 2}h${f1(W - T - 2)}l${T / 2} ${T / 2}l${-T / 2} ${T / 2}h${f1(-(W - T - 2))}z`;
const tall = (x: number, y: number) => `M${f1(x)} ${f1(y + 1)}l${T / 2} ${T / 2}v${f1(H / 2 - T - 2)}l${-T / 2} ${T / 2}l${-T / 2} ${-T / 2}v${f1(-(H / 2 - T - 2))}z`;
const BAR: Record<string, (x: number, y: number) => string> = {
  a: (x, y) => flat(x, y), g: (x, y) => flat(x, y + H / 2), d: (x, y) => flat(x, y + H),
  f: (x, y) => tall(x, y), b: (x, y) => tall(x + W, y), e: (x, y) => tall(x, y + H / 2), c: (x, y) => tall(x + W, y + H / 2),
};
const KEYS = [["sin", "cos", "tan", "log", "x²", "√"], ["7", "8", "9", "÷", "EE", "AC"], ["4", "5", "6", "×", "−", "="]];

export function calc(p: Calc): string {
  const step = W + 11.5, chars = [...p.t], wide = chars.reduce((a, c) => a + (c === "." ? 9 : step), 0) - 11.5;
  let x = 312 - wide, on = "", off = "";
  for (const c of chars) {
    if (c === ".") { on += `M${f1(x - 5.4)} ${f1(38 + H)}h5.4v5.4h-5.4z`; x += 9; continue; }
    for (const b of "abcdefg") { const d = BAR[b](x, 38); if (ON[c].includes(b)) on += d; else off += d; }
    x += step;
  }
  let s = `<rect class="bgc" x="4" y="7" width="340" height="200" rx="18" fill="#2b124833"/><rect class="bgc" x="0" y="0" width="340" height="200" rx="18" fill="#46505f" ${S}/><path d="M5 20a15 15 0 0 1 15 -15h300a15 15 0 0 1 15 15v4H5z" fill="#5d6979"/>`;
  s += `<rect x="14" y="19" width="312" height="76" rx="8" fill="#2c333e"/><rect x="19" y="24" width="302" height="66" rx="5" fill="#cbdcc0"/><path d="M19 29a5 5 0 0 1 5 -5h292a5 5 0 0 1 5 5v5H19z" fill="#b3c6a7"/><path d="${off}" fill="#bfd1b3"/><path d="${on}" fill="#26302a"/>`;
  KEYS.forEach((row, j) => row.forEach((k, i) => {
    const kx = 16 + i * 52.4, ky = 104 + j * 31, c = k === "EE" ? "#f0a53a" : k === "AC" ? "#d8594d" : /\d/.test(k) ? "#f4f1ea" : j === 0 ? "#7c8898" : "#9fb0c4", ink = /^(AC|sin|cos|tan|log|x²|√)$/.test(k) ? "#ffffff" : INK;
    s += `<rect x="${f1(kx)}" y="${ky + 3}" width="46" height="24" rx="6" fill="#262c35"/><rect x="${f1(kx)}" y="${ky}" width="46" height="24" rx="6" fill="${c}"/><text x="${f1(kx + 23)}" y="${ky + 17.5}" text-anchor="middle" font-size="${j ? 17 : 15}" font-weight="700" font-family="Arial, Helvetica, sans-serif" fill="${ink}">${k}</text>`;
  }));
  return `<svg class="art qz-count" viewBox="-2 -2 348 211" role="img" aria-label="A calculator. Its display shows ${p.t}.">${s}</svg>`;
}
