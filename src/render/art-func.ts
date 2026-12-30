// Math mode M9, Grade 8 Topic 3: pictures for functions.
// - `arrows`: an arrow diagram. `l` the inputs, `r` the outputs, `to` the arrows as [place in l, place in r].
// - `sketch`: the graph of a story, without a scale: `xl` and `yl` name the axes. `p` are the points where it changes, from left to
//   right (y from 0 to 10), and `b` has one letter for each part between two of them: "l" straight, "f" flat at its start and
//   steeper and steeper, "s" steep at its start and flatter and flatter, "w" flat at both ends. `nx`: a number and a light line
//   at every whole x.
//   `names`: a letter for each part. `sm` in both: narrow and high, for a picture that is an answer.
// - `win` (Algebra 1 Topic 6): a coordinate plane from `x[0]` to `x[1]` and `y[0]` to `y[1]`, with a scale of its own for y (`sy`:
//   what one space stands for; points and curves are given as values), for curves that grow fast. `crv`: curves (the second one red
//   and dashed) with their letters `n`; `pts` dots on the first curve, `pt2` on the second one.
import { type Box, fit } from "./art-fit";
import { C, INK, S } from "./art-kit";
import { card, f1 } from "./art-area";

type XY = [number, number];
export type Arrows = { kind: "arrows"; l: string[]; r: string[]; to: XY[]; sm?: true };
export type Sketch = { kind: "sketch"; xl: string; yl: string; p: XY[]; b: string; nx?: true; names?: string[]; sm?: true };

const txt = (x: number, y: number, t: string, a = "middle", f = 21, fill: string = INK) => `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${a}" font-size="${f}" font-weight="700" fill="${fill}" stroke="#fffaf0" stroke-width="4" paint-order="stroke" stroke-linejoin="round">${t}</text>`;

export function arrows(p: Arrows): string {
  const rh = p.sm ? 40 : 34, n = Math.max(p.l.length, p.r.length), OH = n * rh + 26, W = p.sm ? 226 : 330, H = OH + 44, cx = p.sm ? [52, 174] : [78, 252], rx = p.sm ? 41 : 52, top = 36;
  const Y = (k: number, m: number) => top + OH / 2 + (k - (m - 1) / 2) * rh;
  let s = txt(cx[0], 24, "input", "middle", 19) + txt(cx[1], 24, "output", "middle", 19);
  s += `<ellipse cx="${cx[0]}" cy="${top + OH / 2}" rx="${rx}" ry="${OH / 2}" fill="#d5e8f8" ${S}/><ellipse cx="${cx[1]}" cy="${top + OH / 2}" rx="${rx}" ry="${OH / 2}" fill="#cfe8cf" ${S}/>`;
  for (const [a, b] of p.to) {
    const x0 = cx[0] + (p.sm ? 21 : 24), y0 = Y(a, p.l.length), x1 = cx[1] - (p.sm ? 23 : 27), y1 = Y(b, p.r.length), d = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / d, uy = (y1 - y0) / d, bx = x1 - ux * 13, by = y1 - uy * 13;
    s += `<circle cx="${f1(x0)}" cy="${f1(y0)}" r="3.6" fill="${C.red}"/><path d="M${f1(x0)} ${f1(y0)}L${f1(bx)} ${f1(by)}" stroke="${C.red}" stroke-width="2.8" fill="none"/><path d="M${f1(x1)} ${f1(y1)}L${f1(bx - uy * 6)} ${f1(by + ux * 6)}L${f1(bx + uy * 6)} ${f1(by - ux * 6)}z" fill="${C.red}"/>`;
  }
  const num = (x: number, y: number, t: string) => `<text x="${x}" y="${f1(y + 8)}" text-anchor="middle" font-size="23" font-weight="700" fill="${INK}">${t}</text>`;
  p.l.forEach((t, i) => { s += num(cx[0] - 2, Y(i, p.l.length), t); });
  p.r.forEach((t, i) => { s += num(cx[1] + 4, Y(i, p.r.length), t); });
  return card([8, 8, W - 8, H - 8], `An arrow diagram from inputs to outputs: ${p.to.map(([a, b]) => `${p.l[a]} to ${p.r[b]}`).join(", ")}.`, s);
}

export function sketch(p: Sketch): string {
  const X1 = p.p[p.p.length - 1][0], cw = p.sm ? 160 / X1 : p.nx ? Math.min(40, 330 / X1) : 320 / X1, PH = p.sm ? 150 : 140, FS = p.sm ? 23 : 21, x0 = 22, y0 = 36 + PH, X = (v: number) => x0 + v * cw, Y = (v: number) => y0 - (v / 10) * PH, xe = X(X1) + 16;
  let g = "", s = "";
  if (p.nx) for (let i = 1; i <= X1; i++) g += `M${f1(X(i))} ${y0}V${y0 - PH - 4}`;
  if (g) s += `<path d="${g}" stroke="#b7c6dc" stroke-width="1.3" fill="none"/>`;
  s += `<path d="M${x0} ${y0}H${f1(xe)}m-6 -5l6 5l-6 5M${x0} ${y0}V${y0 - PH - 10}m-5 6l5 -6l5 6" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`;
  let d = `M${f1(X(p.p[0][0]))} ${f1(Y(p.p[0][1]))}`, say: string[] = [];
  p.p.slice(1).forEach(([x, y], i) => {
    const [a, c] = p.p[i], k = p.b[i], w = y > c ? "goes up" : y < c ? "goes down" : "stays level", how = k === "f" ? " steeper and steeper" : k === "s" ? " less and less steeply" : "";
    d += k === "w" ? `C${f1(X((a + x) / 2))} ${f1(Y(c))} ${f1(X((a + x) / 2))} ${f1(Y(y))} ${f1(X(x))} ${f1(Y(y))}` : k === "l" ? `L${f1(X(x))} ${f1(Y(y))}` : `Q${f1(X(a + (x - a) * (k === "f" ? 0.62 : 0.38)))} ${f1(Y(k === "f" ? c : y))} ${f1(X(x))} ${f1(Y(y))}`;
    say.push(`${p.names ? `part ${p.names[i]} ` : ""}${w}${how}${p.nx ? ` from ${a} to ${x}` : ""}`);
  });
  s += `<path d="${d}" fill="none" stroke="${C.deep}" stroke-width="${p.sm ? 4.4 : 3.6}" stroke-linejoin="round" stroke-linecap="round"/>`;
  if (p.nx || p.names) for (const [x, y] of p.p) s += `<circle cx="${f1(X(x))}" cy="${f1(Y(y))}" r="5" fill="${C.deep}" stroke="#ffffff" stroke-width="1.6"/>`;
  (p.names ?? []).forEach((n, i) => { const [a, c] = p.p[i], [x, y] = p.p[i + 1], up = y >= c; s += txt(X((a + x) / 2) + (y === c ? 0 : up ? -11 : 11), Y((c + y) / 2) - 9, n, "middle", 22, C.red); });
  if (p.nx) for (let i = 0; i <= X1; i++) s += txt(X(i), y0 + 20, String(i), "middle", 19);
  s += txt(x0 + 10, 21, p.yl, "start", FS) + txt(xe, y0 + (p.nx ? 41 : 24), p.xl, "end", FS);
  const W = Math.max(xe + 12, x0 + 20 + p.yl.length * FS * 0.56), H = y0 + (p.nx ? 50 : 33);
  return card([8, 8, W - 8, H - 8], `A graph of the ${p.yl} over the ${p.xl}: it ${say.join(", then it ")}.`, s);
}

export type Win = { kind: "win"; x: XY; y: XY; sy?: number; crv: XY[][]; n?: string[]; pts?: XY[]; pt2?: XY[]; opn?: XY[]; sm?: true; low?: true };
const sgn = (n: number) => (n < 0 ? `−${-n}` : String(n));
export function win(p: Win): string {
  const [x0, x1] = p.x, sy = p.sy ?? 1, [y0, y1] = [p.y[0] / sy, p.y[1] / sy], cw = p.sm ? 30 : p.low ? 50 : 38, ch = Math.min(p.sm ? 26 : 25, (p.sm ? 190 : p.low ? 108 : 164) / (y1 - y0)), L = p.low ? 38 : 30, top = 24, X = (v: number) => L + (v - x0) * cw, Y = (v: number) => top + (y1 - v / sy) * ch, ox = X(0), oy = Y(0), R = X(x1), B = Y(p.y[0]);
  let g = ""; for (let i = x0; i <= x1; i++) if (i) g += `M${f1(X(i))} ${top}V${f1(B)}`; for (let i = y0; i <= y1; i++) if (i) g += `M${L} ${f1(Y(i * sy))}H${f1(R)}`;
  let s = `<rect x="${L}" y="${top}" width="${f1(R - L)}" height="${f1(B - top)}" fill="#ffffff"/><path d="${g}" stroke="#b7c6dc" stroke-width="1.3" fill="none"/>`;
  s += `<path d="M${L - 8} ${f1(oy)}H${f1(R + 11)}m-6 -5l6 5l-6 5M${f1(ox)} ${f1(B + (y0 < 0 ? 6 : 0))}V${top - 11}m-5 6l5 -6l5 6" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`;
  const ink = (i: number) => (i ? C.red : C.deep), FS = p.sm ? 21 : 19, nums: Box[] = [];
  p.crv.forEach((c, i) => { s += `<path d="M${c.map(([x, y]) => `${f1(X(x))} ${f1(Y(y))}`).join("L")}" fill="none" stroke="${ink(i)}" stroke-width="${p.sm ? 4.6 : 3.4}" stroke-linecap="round" stroke-linejoin="round"${i ? ` stroke-dasharray="8 6"` : ""}/>`; });
  // numbers: every second one where the spaces are narrow; a number that a curve crosses keeps its light edge
  const st = ch < 13 ? 4 : 2, xs = x1 - x0 > 7 ? 2 : p.sm ? 2 : 1;
  for (let i = x0; i <= x1; i++) if (i && i % xs === 0) { s += txt(X(i), oy + (y0 < 0 || y1 > 0 ? 18 : -7), sgn(i), "middle", FS); nums.push([X(i) - sgn(i).length * 5, oy + 5, X(i) + sgn(i).length * 5, oy + 20]); }
  for (let i = y0; i <= y1; i++) if (i && i % st === 0) { s += txt(ox - 5, Y(i * sy) + 6, sgn(i * sy), "end", FS); nums.push([ox - 5 - sgn(i * sy).length * 10, Y(i * sy) - 9, ox - 5, Y(i * sy) + 8]); }
  s += txt(R + 14, oy - 9, "x", "middle", 18) + txt(ox + 13, top - 3, "y", "middle", 18);
  [p.pts ?? [], p.pt2 ?? []].forEach((l, i) => { for (const [x, y] of l) s += `<circle cx="${f1(X(x))}" cy="${f1(Y(y))}" r="${p.sm ? 7.4 : 5.6}" fill="${ink(i)}" stroke="#ffffff" stroke-width="1.6"/>`; });
  for (const [x, y] of p.opn ?? []) s += `<circle cx="${f1(X(x))}" cy="${f1(Y(y))}" r="${p.sm ? 7.4 : 6.2}" fill="#ffffff" stroke="${ink(0)}" stroke-width="3"/>`;
  (p.n ?? []).forEach((n, i) => { const c = p.crv[i], a = c[0], b = c[c.length - 1], e = Math.abs(Y(b[1]) - oy) > Math.abs(Y(a[1]) - oy) ? b : a, up = Y(e[1]) < oy; const x = X(e[0]), out = e === b ? 13 : -13, ok = [out, out > 0 ? -18 : 18].filter((d) => x + d > L + 6 && x + d < R - 6);
    const d = ok.find((v) => x + v < ox - 30 || x + v > ox + 24) ?? ok[0]; const [nx, ny] = [x + d, Y(e[1]) + (up ? 15 : -3)], [fx, fy] = fit([[nx, ny - 7], [nx - 14, ny - 7], [nx, ny + 9], [nx - 14, ny + 9], [nx + 26, ny - 26], [nx, ny - 28]], 12, 16, nums); s += txt(fx, fy + 7, n, "middle", 22, ink(i)); });
  const say = p.crv.map((_, i) => `${i ? "; a second curve" : "a curve"} ${p.n?.[i] ?? ""} through ${((i ? p.pt2 : p.pts) ?? []).map(([x, y]) => `(${sgn(x)}, ${sgn(y)})`).join(", ")}`).join("") + (p.opn?.length ? `, open circle at ${p.opn.map(([x, y]) => `(${sgn(x)}, ${sgn(y)})`).join(", ")}` : "") + (p.crv.length ? "" : `dots at ${(p.pts ?? []).map(([x, y]) => `(${sgn(x)}, ${sgn(y)})`).join(", ")}`);
  return card([14, 8, R + 14, B + (y0 < 0 ? 4 : 16)], `A coordinate plane with ${say}.`, s);
}
