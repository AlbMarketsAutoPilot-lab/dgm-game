// Math mode M9 (Grade 7 Topic 7): the pictures of probability, in the look of the other data pictures.
// - `spin`: one or two spinners with equal parts; s[i] lists the parts of a spinner clockwise from the top. "R", "B", "G" and "Y" are
//   red, blue, green and yellow (the letter stands in the part, so color is never alone); other parts show their text.
//   `sm`: without the wide card, for a picture that is one of four answers.
// - `otree`: a tree diagram: the first event `a`, under each the second event `b`; `outs`: the outcome under every branch, `miss`
//   the one that is a red question mark.
// - `ogrid`: the table of all sums or products of two spinners, one across and one down.
import { C, INK, S, S2 } from "./art-kit";

export type Spin = { kind: "spin"; s: string[][]; sm?: true };
export type OTree = { kind: "otree"; a: string[]; b: string[]; outs?: true; miss?: number };
export type OGrid = { kind: "ogrid"; op: "+" | "×"; a: number[]; b: number[] };

const f1 = (n: number) => String(Math.round(n * 10) / 10);
const svg = (W: number, H: number, label: string, s: string) => `<svg class="art qz-count" viewBox="-2 -2 ${f1(W + 6)} ${f1(H + 9)}" role="img" aria-label="${label}"><rect class="bgc" x="2" y="5" width="${f1(W)}" height="${f1(H)}" rx="10" fill="#2b124826"/><rect class="bgc" x="0" y="0" width="${f1(W)}" height="${f1(H)}" rx="10" fill="#fffaf0" ${S}/>${s}</svg>`;
const txt = (x: number, y: number, t: string | number, size: number, fill = INK) => `<text x="${f1(x)}" y="${f1(y)}" text-anchor="middle" font-size="${size}" font-weight="700" fill="${fill}">${t}</text>`;

const COLOR: Record<string, [string, string, string]> = { R: ["#e0564c", "#ffffff", "red"], B: ["#3d74c4", "#ffffff", "blue"], G: ["#4c9a52", "#ffffff", "green"], Y: ["#f6d55c", INK, "yellow"] };
const PALE = ["#d5e8f8", "#fbe9b7", "#d9efcf"];

/** one spinner around (cx, cy) with radius R */
function wheel(p: string[], cx: number, cy: number, R: number): string {
  const n = p.length, at = (i: number, q: number) => { const a = ((i / n) * 360 - 90) * (Math.PI / 180); return [f1(cx + q * Math.cos(a)), f1(cy + q * Math.sin(a))]; };
  let s = "", t = "";
  p.forEach((l, i) => {
    const [x1, y1] = at(i, R), [x2, y2] = at(i + 1, R), k = COLOR[l], fill = k ? k[0] : PALE[n % 3 === 1 && i === n - 1 ? 1 : i % 3], [tx, ty] = at(i + 0.5, R * (n > 8 ? 0.8 : 0.72)), z = k ? (n > 8 ? 19 : 23) : n > 9 ? 22 : l.length > 1 ? 27 : 29;
    s += `<path d="M${f1(cx)} ${f1(cy)}L${x1} ${y1}A${R} ${R} 0 ${n < 2 ? 1 : 0} 1 ${x2} ${y2}Z" fill="${fill}" ${S2}/>`;
    t += txt(Number(tx), Number(ty) + z * 0.36, l, z, k ? k[1] : INK);
  });
  // the pointer: short, so that it never covers a letter
  const a = ((0.62 / n + 0.05) * 360 - 90) * (Math.PI / 180), L = R * 0.5, ex = cx + L * Math.cos(a), ey = cy + L * Math.sin(a), hx = (d: number, w: number) => `${f1(cx + d * Math.cos(a) - w * Math.sin(a))} ${f1(cy + d * Math.sin(a) + w * Math.cos(a))}`;
  return s + t + `<path d="M${f1(cx)} ${f1(cy)}L${hx(L - 8, 0)}" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M${f1(ex)} ${f1(ey)}L${hx(L - 13, 7)}L${hx(L - 13, -7)}Z" fill="${INK}"/><circle cx="${f1(cx)}" cy="${f1(cy)}" r="7" fill="${C.gold}" ${S2}/>`;
}
const parts = (p: string[]) => p.map((l) => COLOR[l]?.[2] ?? l).join(", ");
export function spin(p: Spin): string {
  const R = p.sm ? 74 : 80, H = 2 * R + (p.sm ? 14 : 20), n = p.s.length, w = p.sm ? H : 2 * R + 34, W = w * n;
  return svg(W, H, p.s.map((q, i) => `${n > 1 ? (i ? "The second spinner" : "The first spinner") : "A spinner"} with ${q.length} equal parts: ${parts(q)}.`).join(" "), p.s.map((q, i) => wheel(q, n === 1 ? W / 2 : w * (i + 0.5), H / 2, R)).join(""));
}

export function otree(p: OTree): string {
  const m = p.b.length, n = p.a.length * m, u = n > 8 ? 42 : 48, x0 = 14, W = x0 * 2 + n * u, H = p.outs ? 174 : 140, X = (i: number) => x0 + (i + 0.5) * u, A = (i: number) => (X(i * m) + X(i * m + m - 1)) / 2;
  const node = (x: number, y: number, t: string, fill: string) => `<rect x="${f1(x - 16)}" y="${y - 15}" width="32" height="30" rx="7" fill="${fill}" ${S2}/>${txt(x, y + 8, t, 21)}`;
  let l = "", s = `<circle cx="${f1(W / 2)}" cy="15" r="5.5" fill="${INK}"/>`;
  p.a.forEach((a, i) => {
    l += `M${f1(W / 2)} 15L${f1(A(i))} 58`; s += node(A(i), 58, a, "#f7d774");
    p.b.forEach((b, j) => {
      const k = i * m + j; l += `M${f1(A(i))} 58L${f1(X(k))} 118`; s += node(X(k), 118, b, "#d5e8f8");
      if (p.outs) s += k === p.miss ? `<rect x="${f1(X(k) - 13)}" y="140" width="26" height="26" rx="5" fill="#ffffff" stroke="${C.red}" stroke-width="2.4"/>${txt(X(k), 160, "?", 20, C.red)}` : txt(X(k), 160, a + b, 20);
    });
  });
  return svg(W, H, `A tree diagram: first ${p.a.join(", ")}; after each of them ${p.b.join(", ")}.${p.outs ? ` The outcomes: ${p.a.flatMap((a, i) => p.b.map((b, j) => (i * m + j === p.miss ? "?" : a + b))).join(", ")}.` : ""}`, `<path d="${l}" fill="none" ${S2}/>${s}`);
}

export function ogrid(p: OGrid): string {
  const cw = 58, rh = 36, o = 8, W = 2 * o + (p.b.length + 1) * cw, H = 2 * o + (p.a.length + 1) * rh, cell = (i: number, j: number, t: string | number, fill: string) => `<rect x="${o + j * cw}" y="${o + i * rh}" width="${cw}" height="${rh}" fill="${fill}" ${S2}/>${txt(o + (j + 0.5) * cw, o + i * rh + 26, t, 23)}`;
  const v = (x: number, y: number) => (p.op === "+" ? x + y : x * y);
  const s = cell(0, 0, p.op, "#f7d774") + p.b.map((y, j) => cell(0, j + 1, y, "#d5e8f8")).join("") + p.a.map((x, i) => cell(i + 1, 0, x, "#d5e8f8") + p.b.map((y, j) => cell(i + 1, j + 1, v(x, y), "#ffffff")).join("")).join("");
  return svg(W, H, `A table of all ${p.op === "+" ? "sums" : "products"}, ${p.b.join(", ")} across and ${p.a.join(", ")} down: ${p.a.map((x) => p.b.map((y) => v(x, y)).join(", ")).join("; ")}.`, s);
}
