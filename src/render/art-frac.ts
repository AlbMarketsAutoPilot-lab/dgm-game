// Math mode M9 (Grade 3 Topic 12 "Understand Fractions as Numbers"): fraction models drawn from the question's numbers,
// so the test can read every number back:
// - fbar: fraction bars, each the same length (one whole) cut into n equal parts, the first k shaded from the left; the
//   unit fraction written in each part (`lab`), a whole bar marked 1 on top (`one`);
// - fline: a number line from 0 to `to` wholes, each whole cut into n equal parts (a tick for every part, the wholes
//   taller and numbered), fractions written under some ticks (`labs`), letters over some ticks (`pts`), a red dot
//   (`dot`), a colored stretch from tick a to tick b (`seg`), a red question mark under a tick (`ask`), hops of one part
//   each from 0 (`hops`);
// - flines (Topic 13): fraction number lines of the same length one under the other, so equal fractions line up;
// - flplot: a line plot of lengths in halves or fourths of an inch, an X for each thing over its length, the X's of
//   `miss` rubbed out (a red question mark); Grade 4 Topic 11 adds eighths (q = 8), other units (`w`, the unit's word
//   under the right end of the line, such as "kilograms", so the plot stays narrow) and what is measured (`of`, such as "weights", for the label).
// Fractions in a picture are written stacked (top number over the bottom number), as in a book.
import { C, INK, S, S2 } from "./art-kit";

const card = (W: number, H: number) => `<rect class="bgc" x="2" y="5" width="${W}" height="${H}" rx="10" fill="#2b124826"/><rect class="bgc" x="0" y="0" width="${W}" height="${H}" rx="10" fill="#fffaf0" ${S}/>`;
const svg = (W: number, H: number, label: string, s: string) => `<svg class="art qz-count" viewBox="-2 -2 ${W + 6} ${H + 9}" role="img" aria-label="${label}">${s}</svg>`;
const f2 = (n: number) => n.toFixed(2);
const txt = (x: number, y: number, t: string | number, size = 16, fill = INK, anchor = "middle") => `<text x="${f2(x)}" y="${f2(y)}" text-anchor="${anchor}" font-size="${size}" font-weight="700" fill="${fill}">${t}</text>`;
const ask = (x: number, y: number, r = 13): string => `<rect x="${f2(x - r)}" y="${f2(y - r)}" width="${2 * r}" height="${2 * r}" rx="5" fill="#ffffff" stroke="${C.red}" stroke-width="2.4"/>${txt(x, y + r * 0.55, "?", r * 1.5, C.red)}`;
/** A stacked fraction k/n centered on x, its bar at y. */
const frac = (x: number, y: number, k: number, n: number, size = 14, fill = INK) => {
  const w = size * (Math.max(String(k).length, String(n).length) * 0.62 + 0.3);
  return txt(x, y - size * 0.22, k, size, fill) + `<path d="M${f2(x - w / 2)} ${f2(y)}H${f2(x + w / 2)}" stroke="${fill}" stroke-width="1.6"/>` + txt(x, y + size * 0.92, n, size, fill);
};
/** A whole number, a fraction, or a whole number and a fraction (2 1/4), centered on x, the fraction's bar at y. */
function mixed(x: number, y: number, t: number, q: number, size = 14): string {
  const w = Math.floor(t / q), r = t % q, g = gcd(r, q);
  if (!r) return txt(x, y + size * 0.4, w, size * 1.35);
  if (!w) return frac(x, y, r / g, q / g, size);
  return txt(x - size * 0.55, y + size * 0.4, w, size * 1.35) + frac(x + size * 0.45, y, r / g, q / g, size * 0.85);
}
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
/** "2 1/4" in words for the label. */
export const mixedText = (t: number, q: number) => { const w = Math.floor(t / q), r = t % q, g = gcd(r, q); return r ? `${w ? `${w} ` : ""}${r / g}/${q / g}` : String(w); };
const SHADE = [["#5b8fd9", "#3d6db3"], ["#6fb352", "#4e8c38"], ["#e8862f", "#b8641c"], ["#e8607f", "#b03d5a"]];

export type FBar = { n: number; k: number; lab?: boolean; k2?: number; k3?: number; x?: number };
/** Fraction bars of the same length, one under the other; `one`: a whole bar marked 1 on top. */
export function fbar(bars: FBar[], one = false, c = 0): string {
  const single = bars.length === 1 && !one, L = single && !bars[0].lab ? 200 : 300, bh = single ? 58 : 40, gap = 10, x0 = 14, y0 = 14, rows = bars.length + (one ? 1 : 0), W = L + 2 * x0, H = y0 * 2 + rows * bh + (rows - 1) * gap;
  const fill = SHADE[((c % 4) + 4) % 4][0];
  let s = card(W, H), y = y0;
  if (one) { s += `<rect x="${x0}" y="${y}" width="${L}" height="${bh}" fill="#f6dc8c" ${S2}/>` + txt(x0 + L / 2, y + bh * 0.68, 1, 20); y += bh + gap; }
  for (const b of bars) {
    const u = L / b.n;
    for (let i = 0; i < b.n; i++) {
      const on = i < b.k, on2 = !on && i < b.k + (b.k2 ?? 0); // k2 (Topic 17): the next parts in a second color, an added fraction
      const on3 = !on && !on2 && i < b.k + (b.k2 ?? 0) + (b.k3 ?? 0); // k3 (Grade 4 Topic 9): a third added fraction
      s += `<rect x="${f2(x0 + i * u)}" y="${y}" width="${f2(u)}" height="${bh}" fill="${on ? fill : on2 ? SHADE[((c + 2) % 4 + 4) % 4][0] : on3 ? SHADE[((c + 1) % 4 + 4) % 4][0] : "#ffffff"}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`;
      if (b.lab) s += frac(x0 + (i + 0.5) * u, y + bh / 2, 1, b.n, single ? 17 : 13, on ? "#ffffff" : INK);
      // x (Grade 4 Topic 9): the last x shaded parts are taken away, crossed out
      if (b.x && i >= b.k - b.x && i < b.k) { const cx = x0 + (i + 0.5) * u, cy = y + bh / 2, r = Math.min(u, bh) * 0.3; s += `<path d="M${f2(cx - r)} ${f2(cy - r)}L${f2(cx + r)} ${f2(cy + r)}M${f2(cx + r)} ${f2(cy - r)}L${f2(cx - r)} ${f2(cy + r)}" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/><path d="M${f2(cx - r)} ${f2(cy - r)}L${f2(cx + r)} ${f2(cy + r)}M${f2(cx + r)} ${f2(cy - r)}L${f2(cx - r)} ${f2(cy + r)}" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`; }
    }
    s += `<rect x="${x0}" y="${y}" width="${L}" height="${bh}" fill="none" ${S}/>`;
    y += bh + gap;
  }
  const label = `${one ? "A whole bar marked 1, and under it " : ""}${bars.map((b) => `a bar cut into ${b.n} equal parts, ${b.k} shaded${b.x ? ` (${b.x} of them crossed out)` : ""}${b.k2 ? ` and ${b.k2} more in another color` : ""}${b.k3 ? ` and ${b.k3} more in a third color` : ""}`).join("; ")}.`;
  return svg(W, H, label, s);
}

export type FLine = { n: number; to: number; labs?: number[]; pts?: [number, string][]; dot?: number; seg?: [number, number]; ask?: number; hops?: number; from?: number; back?: boolean; step?: number };
/** One number line drawn on a card W wide, its axis at height y, tick t at X(t). */
function lineBody(p: FLine, X: (t: number) => number, y: number, W: number): string {
  const T = p.n * p.to;
  let s = "";
  if (p.seg) s += `<path d="M${f2(X(p.seg[0]))} ${y}H${f2(X(p.seg[1]))}" stroke="#f2a23a" stroke-width="9" stroke-linecap="butt" opacity=".9"/>`;
  s += `<path d="M10 ${y}H${W - 10}M18 ${y - 6}l-8 6l8 6M${W - 18} ${y - 6}l8 6l-8 6" fill="none" ${S2}/>`;
  for (let t = 0; t <= T; t++) {
    const whole = t % p.n === 0;
    s += `<path d="M${f2(X(t))} ${y - (whole ? 10 : 7)}V${y + (whole ? 10 : 7)}" stroke="${INK}" stroke-width="${whole ? 2.4 : 1.6}"/>`;
    if (t === p.ask) s += ask(X(t), y + 30);
    else if (whole) s += txt(X(t), y + 36, t / p.n, 20);
    else if (p.labs?.includes(t)) s += frac(X(t), y + 28, t, p.n, 13);
  }
  // hops of one part each from tick `from` (Grade 4 Topic 9; 0 before), to the right, or to the left (`back`)
  // `step` (Grade 4 Topic 10): each hop is that many parts long (k × a/n)
  if (p.hops) for (let j = 0; j < p.hops; j++) {
    const h = p.step ?? 1, a = (p.from ?? 0) + (p.back ? -j * h : j * h), b = p.back ? a - h : a + h, d = p.back ? 1 : -1, hc = p.back ? C.red : "#5b8fd9";
    s += `<path d="M${f2(X(a) - 2 * d)} ${y - 4}Q${f2(X((a + b) / 2))} ${y - 30} ${f2(X(b) + 2 * d)} ${y - 4}" fill="none" stroke="${hc}" stroke-width="2.2"/><path d="M${f2(X(b) + 2 * d)} ${y - 4}l${7 * d} -4M${f2(X(b) + 2 * d)} ${y - 4}l${2 * d} -8" stroke="${hc}" stroke-width="2.2" stroke-linecap="round"/>`;
  }
  for (const [t, l] of p.pts ?? []) s += `<circle cx="${f2(X(t))}" cy="${y}" r="5.5" fill="#3d6db3" stroke="#ffffff" stroke-width="1.5"/>` + txt(X(t), y - 14, l, 17, "#3d6db3");
  if (p.dot !== undefined) s += `<circle cx="${f2(X(p.dot))}" cy="${y}" r="7.5" fill="${C.red}" stroke="#ffffff" stroke-width="2"/>`;
  return s;
}
const lineTop = (p: FLine) => (p.hops ? 40 : p.pts?.length ? 30 : 16);
const lineLabel = (p: FLine) => {
  const at = (t: number) => mixedText(t, p.n);
  return `a number line from 0 to ${p.to}, each whole cut into ${p.n} equal parts${p.dot !== undefined ? `, a dot at ${at(p.dot)}` : ""}${p.pts?.length ? `, ${p.pts.map(([t, l]) => `${l} at ${at(t)}`).join(", ")}` : ""}${p.seg ? `, a stretch from ${at(p.seg[0])} to ${at(p.seg[1])}` : ""}${p.hops ? `, ${p.hops} ${p.back ? "hops back" : "hops"}${(p.step ?? 1) > 1 ? ` of ${p.step} parts each` : ""} from ${at(p.from ?? 0)}` : ""}${p.ask !== undefined ? ", a question mark under one tick" : ""}`;
};
/** A number line from 0 to `to`, each whole cut into n equal parts (ticks numbered 0 to n × to). */
export function fline(p: FLine): string {
  const T = p.n * p.to, u = Math.max(24, Math.min(60, 360 / T)), x0 = 26, W = x0 * 2 + T * u, y = lineTop(p) + 14, H = y + 58;
  const label = lineLabel(p);
  return svg(W, H, label[0].toUpperCase() + label.slice(1) + ".", card(W, H) + lineBody(p, (t) => x0 + t * u, y, W));
}
/** Grade 3 Topic 13: number lines one under the other, all the same length from 0 to the same whole, so equal
 * fractions stand one over the other (each line cut into its own number of parts). */
export function flines(ls: FLine[]): string {
  const L = Math.max(480, ...ls.map((p) => { const T = p.n * p.to; return T * Math.max(24, Math.min(60, 360 / T)); })), x0 = 26, W = x0 * 2 + L;
  let s = "", y = 0;
  for (const p of ls) { y += lineTop(p) + 14; s += lineBody(p, (t) => x0 + (t * L) / (p.n * p.to), y, W); y += 42; }
  const H = y + 8;
  return svg(W, H, `${ls.length} number lines of the same length, one under the other: ${ls.map(lineLabel).join("; ")}.`, card(W, H) + s);
}

/** A line plot of lengths from `from` to `to` (counted in halves or fourths: q = 2 or 4), xs[i] X's over the length
 * from + i; `miss`: that length's X's rubbed out and a red question mark over it. */
export function flplot(q: number, from: number, to: number, xs: number[], miss?: number, unit: "in" | "cm" = "in", w?: string, of = "lengths", flat = false): string {
  // flat (Grade 5 Topic 10): low, with greater numbers and the unit beside the arrow, for questions with more text
  const word = w ?? (unit === "in" ? "inches" : "centimeters");
  const span = to - from, u = q === 2 ? 52 : q === 8 ? 44 : 46, x0 = 30, top = Math.max(flat ? 2 : 3, ...xs), step = flat ? 15 : 18, y = (flat ? 5 : 10) + top * step + (flat ? 7 : 10), H = y + (flat ? (q === 1 ? 33 : 46) : w ? 64 : 48), xe = x0 + span * u + 22, W = xe + (flat ? word.length * 9.5 + 14 : w ? 12 : unit === "in" ? 70 : 118);
  const x = (t: number) => x0 + (t - from) * u;
  let s = card(W, H) + `<path d="M12 ${y}H${xe}M20 ${y - 6}l-8 6l8 6M${xe - 8} ${y - 6}l8 6l-8 6" fill="none" ${S2}/>` + (flat ? txt(xe + 5, y + 6, word, 18, INK, "start") : w ? txt(xe, y + 56, word, 17, INK, "end") : txt(xe + 6, y + 30, word, 18, INK, "start"));
  for (let t = from; t <= to; t++) {
    s += `<path d="M${x(t)} ${y - 7}V${y + 7}" stroke="${INK}" stroke-width="2"/>` + mixed(x(t), y + (flat ? (q === 1 ? 18 : 25) : 24), t, q, flat ? 16 : 13);
    if (t === miss) { s += ask(x(t), y - 24); continue; }
    for (let j = 0; j < (xs[t - from] ?? 0); j++) {
      const cy = y - (flat ? 14 : 17) - j * step, r = flat ? 5.5 : 6.5;
      s += `<path d="M${x(t) - r} ${cy - r}L${x(t) + r} ${cy + r}M${x(t) + r} ${cy - r}L${x(t) - r} ${cy + r}" stroke="#2f5a9e" stroke-width="3.4" stroke-linecap="round"/>`;
    }
  }
  const label = `A line plot of ${of} in ${word} from ${mixedText(from, q)} to ${mixedText(to, q)}: ${xs.map((k, i) => (from + i === miss ? `the X's over ${mixedText(from + i, q)} rubbed out` : `${k} X's over ${mixedText(from + i, q)}`)).join(", ")}.`;
  return svg(W, H, label, s);
}

// ---- Grade 4 Topic 12 "Understand and Compare Decimals" ----
/** A decimal written from hundredths: 230 → "2.3", 205 → "2.05", 300 → "3", 7 → "0.07". */
export const decText = (v: number) => { const w = Math.floor(v / 100), r = v % 100; return r ? `${w}.${String(r).padStart(2, "0").replace(/0$/, "")}` : String(w); };
/** Decimal models (Grade 4 Topic 12): squares of the same size, each one whole, cut into n = 10 equal strips (tenths)
 * or n = 100 small squares (hundredths, 10 by 10); ks[i] parts of square i shaded, column by column from the left;
 * `labs`: a word under each square (A, B). Grade 4 Topic 17: `k2[i]` more parts of square i after its shaded ones in a
 * second color (a decimal added), `x[i]` of the last shaded parts of square i crossed out (a decimal taken away). */
export function dgrid(n: 10 | 100, ks: number[], labs?: string[], c = 0, k2?: number[], x?: number[]): string {
  const one = ks.length === 1, S0 = one ? 150 : ks.length === 2 ? 132 : 116, gap = 18, x0 = 12, y0 = 12, lab = labs ? 30 : 0, W = x0 * 2 + ks.length * S0 + (ks.length - 1) * gap, H = y0 * 2 + S0 + lab;
  const fill = SHADE[((c % 4) + 4) % 4][0], fill2 = SHADE[(((c + 2) % 4) + 4) % 4][0], u = S0 / 10;
  let s = card(W, H);
  ks.forEach((k, g) => {
    const gx = x0 + g * (S0 + gap);
    const k2g = k2?.[g] ?? 0, xg = x?.[g] ?? 0, col = (i: number) => (i < k ? fill : i < k + k2g ? fill2 : "#ffffff");
    let crosses = "";
    const cross = (cx: number, cy: number, r: number, w: number) => { const d = `M${f2(cx - r)} ${f2(cy - r)}L${f2(cx + r)} ${f2(cy + r)}M${f2(cx + r)} ${f2(cy - r)}L${f2(cx - r)} ${f2(cy + r)}`; crosses += `<path d="${d}" stroke="#ffffff" stroke-width="${w + 2.2}" stroke-linecap="round"/><path d="${d}" stroke="${INK}" stroke-width="${w}" stroke-linecap="round"/>`; };
    if (n === 10) for (let i = 0; i < 10; i++) { s += `<rect x="${f2(gx + i * u)}" y="${y0}" width="${f2(u)}" height="${S0}" fill="${col(i)}" stroke="${INK}" stroke-width="1.4"/>`; if (i >= k - xg && i < k) cross(gx + (i + 0.5) * u, y0 + S0 / 2, u * 0.32, 2.4); }
    else {
      for (let i = 0; i < 100; i++) { const cl = Math.floor(i / 10), row = i % 10; s += `<rect x="${f2(gx + cl * u)}" y="${f2(y0 + row * u)}" width="${f2(u)}" height="${f2(u)}" fill="${col(i)}" stroke="#8a7a90" stroke-width=".8"/>`; if (i >= k - xg && i < k) cross(gx + (cl + 0.5) * u, y0 + (row + 0.5) * u, u * 0.3, 1.5); }
      for (let i = 1; i < 10; i++) s += `<path d="M${f2(gx + i * u)} ${y0}V${y0 + S0}" stroke="${INK}" stroke-width="1.3"/>`;
    }
    s += crosses;
    s += `<rect x="${gx}" y="${y0}" width="${S0}" height="${S0}" fill="none" ${S2}/>`;
    if (labs) s += txt(gx + S0 / 2, y0 + S0 + 25, labs[g], 20);
  });
  const part = n === 10 ? "10 equal strips" : "100 equal small squares";
  const label = `${one ? "A square" : `${ks.length} squares of the same size`}, each cut into ${part}: ${ks.map((k, g) => `${labs ? `${labs[g]}, ` : ""}${k} shaded${k2?.[g] ? ` and ${k2[g]} more in orange` : ""}${x?.[g] ? ` (${x[g]} of them crossed out)` : ""}`).join("; ")}.`;
  return svg(W, H, label, s);
}
/** Decimal times decimal on grids (Grade 5 Topic 4): squares of the same size, each one whole cut into 100 small squares
 * (10 by 10). `a` tenths across: whole squares of 10 columns, then the rest of the columns on the next square, in blue;
 * `b` tenths down: rows from the top of every square, in yellow; where both are shaded, in green, is a × b in
 * hundredths. */
export function mgrid(a: number, b: number): string {
  const n = Math.max(1, Math.ceil(a / 10)), S0 = n === 1 ? 160 : n === 2 ? 140 : 116, gap = 18, x0 = 12, y0 = 12, W = x0 * 2 + n * S0 + (n - 1) * gap, H = y0 * 2 + S0, u = S0 / 10;
  const BLUE = "#9fc0ee", YEL = "#f5e08c", GRN = "#5fae4c";
  let s = card(W, H);
  for (let g = 0; g < n; g++) {
    const gx = x0 + g * (S0 + gap), cols = Math.min(10, a - 10 * g);
    for (let c = 0; c < 10; c++) for (let r = 0; r < 10; r++) {
      const A = c < cols, B = r < b, fill = A && B ? GRN : A ? BLUE : B ? YEL : "#ffffff";
      s += `<rect x="${f2(gx + c * u)}" y="${f2(y0 + r * u)}" width="${f2(u)}" height="${f2(u)}" fill="${fill}" stroke="#8a7a90" stroke-width=".8"/>`;
    }
    if (cols > 0 && b > 0) s += `<rect x="${gx}" y="${y0}" width="${f2(cols * u)}" height="${f2(b * u)}" fill="none" stroke="${INK}" stroke-width="2.6"/>`;
    s += `<rect x="${gx}" y="${y0}" width="${S0}" height="${S0}" fill="none" ${S2}/>`;
  }
  const label = `${n === 1 ? "A square" : `${n} squares of the same size`}, each cut into 100 equal small squares: ${a} columns shaded blue${n > 1 ? " across the squares" : ""}, ${b} rows shaded yellow${n > 1 ? " on each square" : ""}, and where they overlap, ${a * b} small squares, green.`;
  return svg(W, H, label, s);
}
/** Fraction times fraction as an area (Grade 5 Topic 8): big squares of 1 unit, each cut into n columns and m rows; a/n is
 * the way across, b/m the way down. `mode`: "mix" (a/n of the square blue, b/m yellow, both green), "plain" (only the
 * rectangle a/n by b/m, blue), "parts" (both past 1: wholes by wholes blue, the rest across orange, the rest down
 * yellow, the corner green), "bare" (the rectangle alone, no squares). `top` and `left`: the side's number beside it (1)
 * or a red question mark (2). */
export type FGrid = { a: number; n: number; b: number; m: number; mode?: "mix" | "plain" | "parts" | "bare"; top?: 1 | 2; left?: 1 | 2 };
export function fgrid(p: FGrid): string {
  const { a, n, b, m, mode = "plain" } = p, cx = Math.ceil(a / n), cy = Math.ceil(b / m), bare = mode === "bare", w = a / n, h = b / m;
  const U = bare ? Math.min(230 / w, 120 / h) : cx * cy === 1 ? 170 : Math.min(150, 420 / cx, 260 / cy), V = bare ? Math.max(U, 46 / h) : m === 1 && b > 1 ? U * 0.4 : U, big = cx * cy > 1 && !bare ? 30 : 18;
  const X0 = p.left ? 22 + big * 2 : 14, Y0 = p.top ? 8 + big * 2.4 : 14, W = X0 + (bare ? w : cx) * U + 14, H = Y0 + (bare ? h : cy) * V + 14, u = U / n, z = V / m;
  const BLUE = "#9fc0ee", YEL = "#f5e08c", GRN = "#5fae4c", ORG = "#f2b06a";
  let s = card(W, H);
  if (bare) s += `<rect x="${X0}" y="${Y0}" width="${f2(w * U)}" height="${f2(h * V)}" fill="${BLUE}" ${S}/>`;
  else {
    for (let c = 0; c < cx * n; c++) for (let r = 0; r < cy * m; r++) {
      const A = c < a, B = r < b, wc = c < Math.floor(a / n) * n, wr = r < Math.floor(b / m) * m;
      const fill = mode === "mix" ? (A && B ? GRN : A ? BLUE : B ? YEL : "#ffffff") : !(A && B) ? "#ffffff" : mode === "plain" || (wc && wr) ? BLUE : wr ? ORG : wc ? YEL : GRN;
      s += `<rect x="${f2(X0 + c * u)}" y="${f2(Y0 + r * z)}" width="${f2(u)}" height="${f2(z)}" fill="${fill}" stroke="#8a7a90" stroke-width="1.2"/>`;
    }
    for (let i = 0; i < cx; i++) for (let j = 0; j < cy; j++) s += `<rect x="${f2(X0 + i * U)}" y="${f2(Y0 + j * V)}" width="${f2(U)}" height="${f2(V)}" fill="none" ${S2}/>`;
    s += `<rect x="${X0}" y="${Y0}" width="${f2(a * u)}" height="${f2(b * z)}" fill="none" ${S}/>`;
  }
  const lx = X0 + (w * U) / 2, ly = Y0 + (h * V) / 2;
  if (p.top) s += p.top === 2 ? ask(lx, 26) : mixed(lx, 4 + big * 1.3, a, n, big);
  if (p.left) s += p.left === 2 ? ask(30, ly) : mixed(14 + big, ly, b, m, big);
  const side = (k: 1 | 2 | undefined, t: number, q: number) => (k === 1 ? ` marked ${mixedText(t, q)}` : k === 2 ? " marked with a question mark" : "");
  const label = bare ? `A rectangle, its side across${side(p.top, a, n)}, its side down${side(p.left, b, m)}.`
    : `${cx * cy === 1 ? "A square" : `${cy} by ${cx} ${V === U ? "squares" : "boxes"} of the same size`}, each cut into ${n} columns and ${m} rows: ${mode === "mix" ? `${a} columns shaded blue, ${b} rows shaded yellow, and where they overlap green` : `a shaded rectangle ${a} columns wide${side(p.top, a, n)} and ${b} rows tall${side(p.left, b, m)}`}.`;
  return svg(W, H, label, s);
}
/** An array of counters in equal rows, the first `on` rows blue and the rest white (Grade 5 Topic 8). */
export function farr(rows: number, cols: number, on: number): string {
  const c = 26, g = 30, x0 = 16, y0 = 12, W = x0 * 2 + cols * c, H = y0 * 2 + rows * g;
  let s = card(W, H);
  for (let r = 0; r < rows; r++) {
    s += `<rect x="${x0 - 6}" y="${y0 + r * g + 2}" width="${cols * c + 12}" height="${g - 4}" rx="9" fill="${r < on ? "#dce8fa" : "#f3ecdc"}"/>`;
    for (let k = 0; k < cols; k++) s += `<circle cx="${x0 + k * c + c / 2}" cy="${y0 + r * g + g / 2}" r="9" fill="${r < on ? SHADE[0][0] : "#ffffff"}" stroke="${INK}" stroke-width="1.6"/>`;
  }
  return svg(W, H, `An array of counters: ${rows} equal rows of ${cols}, ${on === rows ? "all" : on || "none"} of the rows blue.`, s);
}
/** A decimal number line from a to b (in hundredths: 230 is 2.3), a tick every `by` hundredths (at most 20 spaces);
 * the numbers in `labs` written under their ticks (the two ends when left out), letters over ticks (`pts`), a red dot
 * (`dot`), a red question mark under a tick (`ask`). Wholes have the tallest ticks, tenths the middle ones. With `th`
 * (Grade 5) the numbers are thousandths (2304 is 2.304): tenths have the tallest ticks, hundredths the middle ones. */
export type DLine = { a: number; b: number; by: number; labs?: number[]; pts?: [number, string][]; dot?: number; ask?: number; th?: boolean };
/** a decimal from thousandths: 2304 → "2.304", 2300 → "2.3" */
const thText = (v: number) => { const w = Math.floor(v / 1000), r = v % 1000; return r ? `${w}.${String(r).padStart(3, "0").replace(/0+$/, "")}` : String(w); };
export function dline(p: DLine): string {
  const T = (p.b - p.a) / p.by, u = Math.max(16, Math.min(40, 320 / T)), x0 = 30, W = x0 * 2 + T * u, top = p.pts?.length ? 34 : 16, y = top + 14, H = y + 56;
  const dt = p.th ? thText : decText, X = (v: number) => x0 + ((v - p.a) / p.by) * u, labs = p.labs ?? [p.a, p.b];
  let s = card(W, H) + `<path d="M10 ${y}H${W - 10}M18 ${y - 6}l-8 6l8 6M${W - 18} ${y - 6}l8 6l-8 6" fill="none" ${S2}/>`;
  for (let i = 0; i <= T; i++) {
    const v = p.a + i * p.by, h = v % 100 === 0 ? 11 : v % 10 === 0 && (p.th || p.by < 10) ? 9 : 7;
    s += `<path d="M${f2(X(v))} ${y - h}V${y + h}" stroke="${INK}" stroke-width="${h > 9 ? 2.4 : h > 7 ? 2 : 1.5}"/>`;
    if (v === p.ask) s += ask(X(v), y + 30);
    else if (labs.includes(v)) s += txt(X(v), y + 40, dt(v), 21);
  }
  for (const [v, l] of p.pts ?? []) s += `<circle cx="${f2(X(v))}" cy="${y}" r="6" fill="#3d6db3" stroke="#ffffff" stroke-width="1.5"/>` + txt(X(v), y - 15, l, 21, "#3d6db3");
  if (p.dot !== undefined) s += `<circle cx="${f2(X(p.dot))}" cy="${y}" r="8" fill="${C.red}" stroke="#ffffff" stroke-width="2"/>`;
  const label = `A number line from ${dt(p.a)} to ${dt(p.b)} with a tick every ${dt(p.by)}, ${labs.filter((v) => v !== p.ask).map(dt).join(", ")} written${p.dot !== undefined ? `, a dot at ${dt(p.dot)}` : ""}${p.pts?.length ? `, ${p.pts.map(([v, l]) => `${l} at ${dt(v)}`).join(", ")}` : ""}${p.ask !== undefined ? ", a question mark under one tick" : ""}.`;
  return svg(W, H, label, s);
}
