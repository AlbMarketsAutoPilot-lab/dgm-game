// Math mode M9, Grade 8 Topic 3: pictures for functions.
// - `arrows`: an arrow diagram. `l` the inputs, `r` the outputs, `to` the arrows as [place in l, place in r].
// - `sketch`: the graph of a story, without a scale: `xl` and `yl` name the axes. `p` are the points where it changes, from left to
//   right (y from 0 to 10), and `b` has one letter for each part between two of them: "l" straight, "f" flat at its start and
//   steeper and steeper, "s" steep at its start and flatter and flatter, "w" flat at both ends. `nx`: a number and a light line
//   at every whole x.
//   `names`: a letter for each part. `sm` in both: narrow and high, for a picture that is an answer.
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
