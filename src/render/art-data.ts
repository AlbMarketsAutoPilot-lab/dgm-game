// Math mode M9 (Grade 2 Topic 15): data pictures with words, drawn from the question's numbers so the test can read every
// number back:
// - lplot: a line plot, a number line of whole lengths with one X for each thing measured, stacked over its length, the
//   unit's word at the right; the X's of `miss` are rubbed out (a red question mark over that length);
// - bars: a bar graph with a scale of whole votes, a line for every vote and a number every `by` votes; bars stand up,
//   or lie across with `across` (wide and short: four of them as answers stay readable on a phone); the bar of `ask` is
//   not drawn yet (a red question mark at its start);
// - table: a table of kinds across, each with its number under it (or tally marks with `marks`), the number of `ask` a
//   red question mark.
// The game's own style: paper card, purple ink outline, soft festival colors.
import { C, INK, S, S2 } from "./art-kit";

const card = (W: number, H: number) => `<rect class="bgc" x="2" y="5" width="${W}" height="${H}" rx="10" fill="#2b124826"/><rect class="bgc" x="0" y="0" width="${W}" height="${H}" rx="10" fill="#fffaf0" ${S}/>`;
const svg = (W: number, H: number, label: string, s: string) => `<svg class="art qz-count" viewBox="-2 -2 ${W + 6} ${H + 9}" role="img" aria-label="${label}">${s}</svg>`;
const txt = (x: number, y: number, t: string | number, size = 16, fill = INK, anchor = "middle", weight = 700) => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" font-weight="${weight}" fill="${fill}">${t}</text>`;
const ask = (x: number, y: number, r = 15): string => `<rect x="${x - r}" y="${y - r}" width="${2 * r}" height="${2 * r}" rx="5" fill="#ffffff" stroke="${C.red}" stroke-width="2.4"/>${txt(x, y + r * 0.55, "?", r * 1.5, C.red)}`;
/** Soft bar colors (each bar its own, with a darker edge), in the festival's paper tones. */
const BAR = [["#e8a0a0", "#b0453a"], ["#9cc0ea", "#3d6db3"], ["#a8d49a", "#4e8c38"], ["#f2cf6e", "#c99a1c"]];

/** A line plot from `from` to `to` (whole lengths), `xs[i]` X's over the length from + i; `unit` "in" or "cm" names the
 * scale under the line; `miss`: that length's X's are rubbed out and a red question mark stands over it. */
export function lplot(from: number, to: number, xs: number[], unit: "in" | "cm", miss?: number): string {
  // flat and compact (a phone shows four as answers, one under the other or 2 × 2): the unit's word at the right of the numbers
  const span = to - from, u = 42, x0 = 30, word = unit === "in" ? "inches" : "centimeters";
  const top = Math.max(3, ...xs), low = top <= 3, step = low ? 16 : 21, y = 8 + top * step + 8, H = y + 38, xe = x0 + span * u + 26, W = xe + (unit === "in" ? 66 : 112);
  const x = (n: number) => x0 + (n - from) * u;
  let s = card(W, H) + `<path d="M12 ${y}H${xe}M20 ${y - 6}l-8 6l8 6M${xe - 8} ${y - 6}l8 6l-8 6" fill="none" ${S2}/>` + txt(xe + 6, y + 27, word, 20, INK, "start", 600);
  for (let n = from; n <= to; n++) {
    s += `<path d="M${x(n)} ${y - 7}V${y + 7}" stroke="${INK}" stroke-width="2"/>` + txt(x(n), y + 29, n, 26);
    const k = xs[n - from] ?? 0;
    if (n === miss) { s += ask(x(n), y - 26); continue; }
    for (let j = 0; j < k; j++) {
      const cy = y - (low ? 15 : 18) - j * step, r = low ? 6 : 8;
      s += `<path d="M${x(n) - r} ${cy - r}L${x(n) + r} ${cy + r}M${x(n) + r} ${cy - r}L${x(n) - r} ${cy + r}" stroke="#2f5a9e" stroke-width="3.6" stroke-linecap="round"/>`;
    }
  }
  const label = `A line plot of lengths in ${unit === "in" ? "inches" : "centimeters"} from ${from} to ${to}: ${xs.map((k, i) => (from + i === miss ? `the X's over ${from + i} rubbed out` : `${k} X's over ${from + i}`)).join(", ")}.`;
  return svg(W, H, label, s);
}

/** A bar graph: one bar per kind with its word, a scale from 0 to `max` (a thin line for every vote, a number every `by`);
 * standing bars, or bars lying across with `across`; the bar of `ask` not drawn (a red question mark). */
export function bars(labels: string[], vals: number[], max: number, by: number, across = false, ask_?: number): string {
  const n = labels.length;
  const name = (l: string) => l, label = `A bar graph with a scale from 0 to ${max}: ${labels.map((l, i) => (i === ask_ ? `${l} not drawn yet` : `${l} ${vals[i]}`)).join(", ")}.`;
  if (across) {
    const lw = Math.max(...labels.map((l) => l.length)) * 11.5 + 4, pw = Math.max(220, (max / by) * 27), u = pw / max, rh = n <= 3 ? 26 : 32, x0 = lw + 12, y0 = 8, W = x0 + pw + 18, H = y0 + n * rh + 36;
    let s = card(W, H);
    for (let v = 0; v <= max; v++) {
      const X = x0 + v * u, big = v % by === 0;
      s += `<path d="M${X} ${y0}V${y0 + n * rh}" stroke="${big ? "#c9b48a" : "#e8dcc0"}" stroke-width="${big ? 1.6 : 1}"/>`;
      if (big) s += txt(X, y0 + n * rh + 29, v, 24);
    }
    labels.forEach((l, i) => {
      const y = y0 + i * rh + 3, [f, e] = BAR[i % 4];
      s += txt(lw + 4, y + rh * 0.62, name(l), rh <= 26 ? 23 : 25, INK, "end");
      if (i === ask_) s += ask(x0 + 18, y + rh / 2 - 3, 12);
      else if (vals[i] > 0) s += `<rect x="${x0}" y="${y}" width="${vals[i] * u}" height="${rh - 6}" rx="3" fill="${f}" stroke="${e}" stroke-width="2"/>`;
    });
    s += `<path d="M${x0} ${y0 - 2}V${y0 + n * rh}H${x0 + pw + 8}" fill="none" ${S2}/>`;
    return svg(W, H, label, s);
  }
  const ph = 140, u = ph / max, bw = 84, gap = 34, x0 = 50, y0 = 14, W = x0 + n * (bw + gap) + 12, H = y0 + ph + 44, yb = y0 + ph;
  let s = card(W, H);
  for (let v = 0; v <= max; v++) {
    const Y = yb - v * u, big = v % by === 0;
    s += `<path d="M${x0} ${Y}H${W - 12}" stroke="${big ? "#c9b48a" : "#e8dcc0"}" stroke-width="${big ? 1.6 : 1}"/>`;
    if (big) s += txt(x0 - 8, Y + 8, v, 22, INK, "end");
  }
  labels.forEach((l, i) => {
    const x = x0 + gap / 2 + i * (bw + gap), [f, e] = BAR[i % 4];
    if (i === ask_) s += ask(x + bw / 2, yb - 22);
    else if (vals[i] > 0) s += `<rect x="${x}" y="${yb - vals[i] * u}" width="${bw}" height="${vals[i] * u}" rx="3" fill="${f}" stroke="${e}" stroke-width="2"/>`;
    s += txt(x + bw / 2, yb + 31, name(l), 24);
  });
  s += `<path d="M${x0} ${y0 - 4}V${yb}H${W - 10}" fill="none" ${S2}/>`;
  return svg(W, H, label, s);
}

/** A table, its kinds across (flat and wide, so it stays readable above the answers on a phone): the head word, then
 * each kind with its number under it (tally marks with `marks`); the number of `ask` a red question mark. `comma`
 * (Grade 4): numbers past 999 written with commas, and the kinds down the side (a number like 345,678 needs a wide cell;
 * across, four of them were too small to read on a 360 × 640 phone). */
export function table(head: [string, string], rows: [string, number][], marks = false, ask_?: number, comma = false, money = false): string {
  // money (Grade 4 Topic 12): the values are cents, written as prices ($4.05)
  const say = (v: number) => (money ? `$${Math.floor(v / 100)}.${String(v % 100).padStart(2, "0")}` : comma ? String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ",") : v);
  if (comma || money) {
    const c1 = Math.max(90, Math.max(...[head[0], ...rows.map(([l]) => l)].map((l) => l.length)) * 14 + 26), c2 = Math.max(140, Math.max(...rows.map(([, v]) => String(say(v)).length)) * 16 + 28);
    const rh = 40, x0 = 8, y0 = 8, W = x0 * 2 + c1 + c2, H = y0 * 2 + (rows.length + 1) * rh;
    let t = card(W, H) + `<rect x="${x0}" y="${y0}" width="${c1 + c2}" height="${rh}" rx="5" fill="#f2e6c8" stroke="${INK}" stroke-width="1.4"/>`
      + txt(x0 + c1 / 2, y0 + 28, head[0], 23) + txt(x0 + c1 + c2 / 2, y0 + 28, head[1], 23);
    rows.forEach(([l, v], i) => {
      const y = y0 + (i + 1) * rh;
      t += `<rect x="${x0}" y="${y}" width="${c1}" height="${rh}" fill="none" stroke="#d8c8a8" stroke-width="1.2"/><rect x="${x0 + c1}" y="${y}" width="${c2}" height="${rh}" fill="none" stroke="#d8c8a8" stroke-width="1.2"/>`
        + (l === "?" ? ask(x0 + c1 / 2, y + rh / 2, 13) : txt(x0 + c1 / 2, y + 28, l, 23, INK, "middle", 600))
        + (i === ask_ ? ask(x0 + c1 + c2 / 2, y + rh / 2, 13) : txt(x0 + c1 + c2 / 2, y + 29, say(v), 25));
    });
    return svg(W, H, `A table, ${head[0]} and ${head[1]}: ${rows.map(([l, v], i) => `${l === "?" ? "a question mark" : l} ${i === ask_ ? "a question mark" : say(v)}`).join(", ")}.`, t);
  }
  const hw = 92, most = Math.max(...rows.map(([, v]) => v)), cw = Math.max(104, Math.max(...rows.map(([l]) => l.length)) * 12 + 18, marks ? Math.ceil(most / 5) * 38 + 14 : 0);
  const rh = 42, x0 = 8, y0 = 8, W = x0 * 2 + hw + rows.length * cw, H = y0 * 2 + 2 * rh;
  let s = card(W, H) + `<rect x="${x0}" y="${y0}" width="${hw}" height="${2 * rh}" rx="5" fill="#f2e6c8" stroke="${INK}" stroke-width="1.4"/>`
    + txt(x0 + hw / 2, y0 + 29, head[0], 23) + txt(x0 + hw / 2, y0 + rh + 29, head[1], 23);
  rows.forEach(([l, v], i) => {
    const x = x0 + hw + i * cw, y = y0 + rh;
    s += `<rect x="${x}" y="${y0}" width="${cw}" height="${rh}" fill="none" stroke="#d8c8a8" stroke-width="1.2"/><rect x="${x}" y="${y}" width="${cw}" height="${rh}" fill="none" stroke="#d8c8a8" stroke-width="1.2"/>`
      + txt(x + cw / 2, y0 + 29, l, 23, INK, "middle", 600);
    if (i === ask_) { s += ask(x + cw / 2, y + rh / 2, 14); return; }
    if (!marks) { s += txt(x + cw / 2, y + 30, v, 26); return; }
    const gs = Math.ceil(v / 5), left = x + (cw - (gs * 38 - 10)) / 2;
    for (let k = 0; k < v; k++) {
      const g = Math.floor(k / 5), j = k % 5, gx = left + g * 38;
      s += j < 4 ? `<path d="M${gx + j * 7} ${y + 9}V${y + 33}" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`
        : `<path d="M${gx - 5} ${y + 29}L${gx + 26} ${y + 12}" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`;
    }
  });
  const label = `A ${marks ? "tally chart" : "table"}, ${head[0]} and ${head[1]}: ${rows.map(([l, v], i) => `${l} ${i === ask_ ? "?" : v}`).join(", ")}.`;
  return svg(W, H, label, s);
}

/** A frequency table (Grade 5 Topic 10): the numbers (or groups such as 20–29) across, each with its frequency under it;
 * narrow columns, so that six of them stay readable on a phone. The frequency of `ask` is a red question mark. */
export function freq(head: [string, string], rows: [string, number][], ask_?: number): string {
  const hw = Math.max(...head.map((h) => h.length)) * 12.5 + 20, cw = Math.max(54, Math.max(...rows.map(([l]) => l.length)) * 13 + 20), rh = 44, x0 = 8, y0 = 8, W = x0 * 2 + hw + rows.length * cw, H = y0 * 2 + 2 * rh;
  let s = card(W, H) + `<rect x="${x0}" y="${y0}" width="${hw}" height="${2 * rh}" rx="5" fill="#f2e6c8" stroke="${INK}" stroke-width="1.4"/>`
    + txt(x0 + hw / 2, y0 + 30, head[0], 22) + txt(x0 + hw / 2, y0 + rh + 30, head[1], 22);
  rows.forEach(([l, v], i) => {
    const x = x0 + hw + i * cw, y = y0 + rh;
    s += `<rect x="${x}" y="${y0}" width="${cw}" height="${rh}" fill="#fbf3dd" stroke="#d8c8a8" stroke-width="1.4"/><rect x="${x}" y="${y}" width="${cw}" height="${rh}" fill="none" stroke="#d8c8a8" stroke-width="1.4"/>`
      + txt(x + cw / 2, y0 + 31, l, 25, INK, "middle", 600) + (i === ask_ ? ask(x + cw / 2, y + rh / 2, 14) : txt(x + cw / 2, y + 32, v, 26));
  });
  return svg(W, H, `A frequency table, ${head[0]} and ${head[1]}: ${rows.map(([l, v], i) => `${l} ${i === ask_ ? "?" : v}`).join(", ")}.`, s);
}
