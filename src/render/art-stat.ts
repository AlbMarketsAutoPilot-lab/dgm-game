// Math mode M9 (Grade 6 Topic 8): the three pictures of statistics, in the look of the other data pictures.
// - `dplot`: a dot plot, xs[i] dots above the number from + i; `t`: the text under the line; `miss`: the dots of that number are
//   rubbed out and a red question mark stands there. `two`: a second plot B under the first one, A, over the same numbers.
// - `bplot`: one or more box plots over one number line from `from`, 20 marks of `st` each, a number at every fifth; each box
//   is [least, first quartile, median, third quartile, greatest]; `names` stand on the left.
// - `hist`: a histogram, its groups `w` wide from `from` on, its bars touching; `by`: the step of the scale; `ask`: a bar that is a
//   red question mark.
// `sm`: narrow and high with greater marks, for a picture that is one of four answers.
import { C, INK, S, S2 } from "./art-kit";

export type DPlot = { kind: "dplot"; from: number; xs: number[]; t?: string; miss?: number; two?: number[]; sm?: true };
export type BPlot = { kind: "bplot"; from: number; st: number; boxes: number[][]; names?: string[]; t?: string; sm?: true };
export type Hist = { kind: "hist"; from: number; w: number; vals: number[]; by: number; t?: string; ask?: number; sm?: true };

const f1 = (n: number) => String(Math.round(n * 10) / 10);
const svg = (W: number, H: number, label: string, s: string) => `<svg class="art qz-count" viewBox="-2 -2 ${f1(W + 6)} ${f1(H + 9)}" role="img" aria-label="${label}"><rect class="bgc" x="2" y="5" width="${f1(W)}" height="${f1(H)}" rx="10" fill="#2b124826"/><rect class="bgc" x="0" y="0" width="${f1(W)}" height="${f1(H)}" rx="10" fill="#fffaf0" ${S}/>${s}</svg>`;
const txt = (x: number, y: number, t: string | number, size: number, a = "middle", fill = INK) => `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${a}" font-size="${size}" font-weight="700" fill="${fill}">${t}</text>`;
const ask = (x: number, y: number) => `<rect x="${f1(x - 13)}" y="${f1(y - 13)}" width="26" height="26" rx="5" fill="#ffffff" stroke="${C.red}" stroke-width="2.4"/>${txt(x, y + 7, "?", 20, "middle", C.red)}`;

/** two dot plots, A above B, over the same numbers */
function dplot2(p: DPlot, B: number[]): string {
  const n = p.xs.length, u = Math.max(38, Math.min(46, 340 / n)), x0 = 56, sp = 11.8, d = 5.5, rh = 4 * sp + 12, W = x0 + (n - 1) * u + 26, H = 6 + 2 * rh + 19 + (p.t ? 24 : 0), x = (i: number) => x0 + i * u;
  let s = "";
  [p.xs, B].forEach((xs, r) => {
    const y = 5 + (r + 1) * rh - 4, col = r ? ["#e39a4d", "#a85f17"] : ["#3d6db3", "#27497c"];
    s += `<path d="M${x0 - 18} ${f1(y)}H${f1(W - 8)}" fill="none" ${S2}/>` + txt(20, y - 2 * sp + 7, "AB"[r], 21);
    xs.forEach((k, i) => {
      s += `<path d="M${f1(x(i))} ${f1(y - 4)}V${f1(y + 4)}" stroke="${INK}" stroke-width="2"/>` + (r ? txt(x(i), y + 21, p.from + i, 19) : "");
      for (let j = 0; j < k; j++) s += `<circle cx="${f1(x(i))}" cy="${f1(y - d - 4 - j * sp)}" r="${d}" fill="${col[0]}" stroke="${col[1]}" stroke-width="1.2"/>`;
    });
  });
  if (p.t) s += txt(x0 + ((n - 1) * u) / 2, H - 8, p.t, 18);
  return svg(W, H, `Two dot plots${p.t ? `, ${p.t}` : ""}: ${[p.xs, B].map((xs, r) => `${"AB"[r]}: ${xs.map((k, i) => `${k} above ${p.from + i}`).join(", ")}`).join("; ")}.`, s);
}

export function dplot(p: DPlot): string {
  if (p.two) return dplot2(p, p.two);
  const n = p.xs.length, u = p.sm ? 25 : Math.max(30, Math.min(40, 330 / n)), x0 = p.sm ? 18 : 32, sp = p.sm ? 21 : 16, d = p.sm ? 9 : 6.6, y = 12 + Math.max(p.sm ? 5 : 3, ...p.xs) * sp + 4, W = x0 * 2 + (n - 1) * u, H = y + 27 + (p.t ? 24 : 0), x = (i: number) => x0 + i * u;
  let s = `<path d="M${p.sm ? 4 : 12} ${y}H${f1(W - (p.sm ? 4 : 12))}" fill="none" ${S2}/>`;
  p.xs.forEach((k, i) => {
    s += `<path d="M${f1(x(i))} ${y - 5}V${y + 5}" stroke="${INK}" stroke-width="2"/>` + txt(x(i), y + 22, p.from + i, 17);
    if (p.from + i === p.miss) { s += ask(x(i), y - 22); return; }
    for (let j = 0; j < k; j++) s += `<circle cx="${f1(x(i))}" cy="${f1(y - d - 6 - j * sp)}" r="${d}" fill="#3d6db3" stroke="#27497c" stroke-width="1.2"/>`;
  });
  if (p.t) s += txt(W / 2, y + 43, p.t, 17);
  return svg(W, H, `A dot plot${p.t ? `, ${p.t}` : ""}: ${p.xs.map((k, i) => (p.from + i === p.miss ? `the dots above ${p.from + i} rubbed out` : `${k} above ${p.from + i}`)).join(", ")}.`, s);
}

export function bplot(p: BPlot): string {
  const u = p.sm ? 8.6 : 16, nm = p.names ? 30 : 0, x0 = (p.sm ? 15 : 26) + nm, rh = p.sm ? 92 : 50, y = 10 + p.boxes.length * rh, W = x0 + 20 * u + (p.sm ? 15 : 26), H = y + 29 + (p.t ? 24 : 0), x = (v: number) => x0 + ((v - p.from) / p.st) * u;
  let s = "", g = "", m = "";
  for (let i = 0; i <= 20; i++) { g += `M${f1(x0 + i * u)} 8V${y}`; m += `M${f1(x0 + i * u)} ${y - (i % 5 ? 4 : 7)}V${y + (i % 5 ? 4 : 7)}`; if (i % 5 === 0) s += txt(x0 + i * u, y + 24, p.from + i * p.st, 17); }
  s = `<path d="${g}" stroke="#d9d3c4" stroke-width="1.2"/><path d="M${x0 - 10} ${y}H${x0 + 20 * u + 10}" fill="none" ${S2}/><path d="${m}" stroke="${INK}" stroke-width="1.8"/>` + s;
  p.boxes.forEach(([a, b, c, d, e], i) => {
    const t = 12 + i * rh, h = p.sm ? 68 : 30, k = t + h / 2, col = i % 2 ? ["#f2b06a", "#b8691c"] : ["#a4cbec", "#3d6db3"];
    s += `<path d="M${f1(x(a))} ${k}H${f1(x(b))}M${f1(x(d))} ${k}H${f1(x(e))}M${f1(x(a))} ${k - 8}V${k + 8}M${f1(x(e))} ${k - 8}V${k + 8}" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/><rect x="${f1(x(b))}" y="${t}" width="${f1(x(d) - x(b))}" height="${h}" fill="${col[0]}" stroke="${INK}" stroke-width="2.4"/><path d="M${f1(x(c))} ${t}V${t + h}" stroke="${C.red}" stroke-width="3.6"/>`;
    if (p.names) s += txt(20, k + 7, p.names[i], 20);
  });
  if (p.t) s += txt(x0 + 10 * u, y + 45, p.t, 17);
  return svg(W, H, `${p.boxes.length === 1 ? "A box plot" : "Box plots"}${p.t ? `, ${p.t}` : ""}: ${p.boxes.map(([a, b, c, d, e], i) => `${p.names ? `${p.names[i]}: ` : ""}least ${a}, first quartile ${b}, median ${c}, third quartile ${d}, greatest ${e}`).join("; ")}.`, s);
}

export function hist(p: Hist): string {
  const n = p.vals.length, bw = p.sm ? 43 : Math.min(64, 330 / n), x0 = p.sm ? 24 : 40, top = Math.max(1, Math.ceil(Math.max(...p.vals) / p.by)), sp = p.sm ? 116 / Math.max(3, top) : Math.min(24, 112 / top), y = 14 + top * sp, W = x0 + n * bw + (p.sm ? 8 : 16), H = y + 27 + (p.t ? 24 : 0), lab = (i: number) => `${p.from + i * p.w}–${p.from + (i + 1) * p.w - 1}`;
  let s = "";
  for (let i = 0; i <= top; i++) s += `<path d="M${x0} ${f1(y - i * sp)}H${f1(x0 + n * bw)}" stroke="#d1c9b6" stroke-width="1.4"/>` + txt(x0 - 7, y - i * sp + 5.5, i * p.by, 16, "end");
  p.vals.forEach((v, i) => {
    const h = (v / p.by) * sp, x = x0 + i * bw;
    if (i === p.ask) s += ask(x + bw / 2, y - 20); else if (v) s += `<rect x="${f1(x)}" y="${f1(y - h)}" width="${f1(bw)}" height="${f1(h)}" fill="#9cc0ea" stroke="#3d6db3" stroke-width="2.2"/>`;
    s += txt(x + bw / 2, y + 20, lab(i), p.sm ? 14.5 : 16);
  });
  s += `<path d="M${x0} 8V${f1(y)}H${f1(x0 + n * bw + 6)}" fill="none" ${S2}/>`;
  if (p.t) s += txt(x0 + (n * bw) / 2, y + 41, p.t, 17);
  return svg(W, H, `A histogram${p.t ? `, ${p.t}` : ""}: ${p.vals.map((v, i) => `${lab(i)}: ${i === p.ask ? "unknown" : v}`).join(", ")}.`, s);
}
