// Math mode M9 (Grade 8 Topic 6): lines, their angles and triangles, drawn to scale: parallel lines with a line across, triangles
// with an exterior angle, triangles inside each other.
// `angs`: `p` are points (y goes up), `n` their letters ("" is not written); `seg` = lines between two points, with a length if there
// is one; `par` the lines with an arrow mark (parallel lines); `labs` = [vertex, point, next point, text]: an angle from the first
// line to the second one, against the clock (a number alone, 1 to 8, has no arc; "?" is a red box); `rt` a right angle, the same way;
// `eq` lines with a tick mark (equal lengths).
import { type Box, fit } from "./art-fit";
import { C, INK } from "./art-kit";
import { card, f1, mark } from "./art-area";

type XY = [number, number];
export type Angs = { kind: "angs"; p: XY[]; n?: string[]; seg: [number, number, string?][]; par?: number[]; labs?: [number, number, number, string][]; rt?: [number, number, number][]; eq?: number[] };

const FS = 21, wide = (t: string) => (t === "?" ? 28 : t.length * FS * 0.54), deg = (a: number) => (a * 180) / Math.PI, rad = (a: number) => (a * Math.PI) / 180;
export function angs(p: Angs): string {
  const xs = p.p.map((q) => q[0]), ys = p.p.map((q) => q[1]), x0 = Math.min(...xs), y1 = Math.max(...ys), k = Math.min(330 / (Math.max(...xs) - x0), 176 / (y1 - Math.min(...ys)));
  const P = p.p.map(([x, y]): XY => [(x - x0) * k, (y1 - y) * k]), b: [number, number, number, number] = [0, 0, (Math.max(...xs) - x0) * k, (y1 - Math.min(...ys)) * k];
  const put = (x: number, y: number, t: string) => { b[0] = Math.min(b[0], x - wide(t) / 2); b[2] = Math.max(b[2], x + wide(t) / 2); b[1] = Math.min(b[1], y - 14); b[3] = Math.max(b[3], y + 14); return mark(x, y + 7, t, "middle"); };
  const dir = (v: number, a: number) => (deg(Math.atan2(P[v][1] - P[a][1], P[a][0] - P[v][0])) + 360) % 360, len = (i: number, j: number) => Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]);
  let s = "", late = ""; const tell: { t: string; at: XY[] }[] = [], segs = p.seg.map(([i, j]): [XY, XY] => [P[i], P[j]]);
  // the angles first, so that the lines lie over the arcs
  (p.labs ?? []).forEach(([v, a, c, t], q) => {
    const A = dir(v, a), W = (dir(v, c) - A + 360) % 360, m = A + W / 2, h = Math.min(W / 2, 88), num = /^\d$/.test(t), r = num ? 0 : 20 + (q % 2) * 5, on = (d: number, e: number): XY => [P[v][0] + e * Math.cos(rad(d)), P[v][1] - e * Math.sin(rad(d))];
    if (!num) { const u = on(A, r), w = on(A + W, r); s += `<path d="M${f1(u[0])} ${f1(u[1])}A${r} ${r} 0 ${W > 180 ? 1 : 0} 0 ${f1(w[0])} ${f1(w[1])}" fill="none" stroke="${C.orange}" stroke-width="3"/>`; }
    const co = Math.abs(Math.cos(rad(m))), si = Math.abs(Math.sin(rad(m))), hi = t === "?" ? 14 : 9, across = (wide(t) / 2) * si + hi * co, along = (wide(t) / 2) * co + hi * si;
    const d = Math.min(num ? 30 : 130, Math.max(r + 4 + along, (across + 4) / Math.tan(rad(h)) + along * 0.6, num ? 18 : 0)), [x, y] = on(m, d); 
    // the usual place in the middle of the angle; if a text or a line is there, the nearest free place inside the angle
    const more: XY[] = []; for (let e = r + 8; e < 130; e += 5) for (const f of [0, 0.12, -0.12, 0.24, -0.24, 0.36, -0.36]) more.push(on(m + f * W, e));
    if (num) late += put(x, y, t); else tell.push({ t, at: [[x, y], ...more] });
  });
  // two texts can want the same place: the order that leaves the least in the way
  const [best] = [tell, [...tell].reverse()].map((l) => { const taken: Box[] = [], sum = { bad: 0 }; return { at: l.map((q) => [...fit(q.at, wide(q.t) + 4, q.t === "?" ? 30 : 23, taken, segs, undefined, sum), q.t] as const), sum }; }).sort((a, c) => a.sum.bad - c.sum.bad);
  for (const [x, y, t] of best.at) late += put(x, y, t);
  for (const [v, a, c] of p.rt ?? []) { const [x, y] = [Math.cos(rad(dir(v, a))) * 15, -Math.sin(rad(dir(v, a))) * 15], [e, g] = [Math.cos(rad(dir(v, c))) * 15, -Math.sin(rad(dir(v, c))) * 15]; s += `<path d="M${f1(P[v][0] + x)} ${f1(P[v][1] + y)}l${f1(e)} ${f1(g)}l${f1(-x)} ${f1(-y)}" fill="none" stroke="${C.red}" stroke-width="2.4"/>`; }
  // the points joined with each other: a length stands on the side away from their middle
  const team = p.p.map((_, i) => i); for (let z = 0; z < p.p.length; z++) for (const [i, j] of p.seg) team[i] = team[j] = Math.min(team[i], team[j]);
  const mid = (i: number): XY => { const l = P.filter((_, j) => team[j] === team[i]); return [l.reduce((a, c) => a + c[0], 0) / l.length, l.reduce((a, c) => a + c[1], 0) / l.length]; };
  p.seg.forEach(([i, j, t], q) => {
    const [A, B] = [P[i], P[j]], L = len(i, j), ux = (B[0] - A[0]) / L, uy = (B[1] - A[1]) / L, mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2;
    s += `<path d="M${f1(A[0])} ${f1(A[1])}L${f1(B[0])} ${f1(B[1])}" stroke="${C.deep}" stroke-width="3.2" stroke-linecap="round" fill="none"/>`;
    if (p.par?.includes(q)) { const x = B[0] - ux * 20, y = B[1] - uy * 20, w = (g: number) => `M${f1(x - ux * 9 - uy * g)} ${f1(y - uy * 9 + ux * g)}L${f1(x)} ${f1(y)}`; s += `<path d="${w(7)}${w(-7)}" stroke="${C.red}" stroke-width="2.8" stroke-linecap="round" fill="none"/>`; }
    if (p.eq?.includes(q)) s += `<path d="M${f1(mx - uy * 7)} ${f1(my + ux * 7)}L${f1(mx + uy * 7)} ${f1(my - ux * 7)}" stroke="${C.red}" stroke-width="2.8" stroke-linecap="round" fill="none"/>`;
    if (t) { const [gx, gy] = mid(i); let nx = -uy, ny = ux; if (nx * (mx - gx) + ny * (my - gy) < 0) { nx = -nx; ny = -ny; } const d = 5 + Math.abs(nx) * (wide(t) / 2) + Math.abs(ny) * 12; late += put(mx + nx * d, my + ny * d, t); }
  });
  (p.n ?? []).forEach((t, i) => {
    if (!t) return; const at = p.seg.flatMap(([a, c]) => (a === i ? [dir(i, c)] : c === i ? [dir(i, a)] : [])).sort((a, c) => a - c); if (!at.length) return;
    // in the widest free place around the point
    let best = 0, m = 0; at.forEach((a, q) => { const w = q + 1 < at.length ? at[q + 1] - a : at[0] + 360 - a; if (w > best) { best = w; m = a + w / 2; } });
    late += put(P[i][0] + 15 * Math.cos(rad(m)), P[i][1] - 15 * Math.sin(rad(m)), t); s += `<circle cx="${f1(P[i][0])}" cy="${f1(P[i][1])}" r="4.2" fill="${INK}"/>`;
  });
  const nm = (i: number) => p.n?.[i] || `point ${i + 1}`, say = `Lines and angles. ${p.par?.length ? "Lines with an arrow mark are parallel. " : ""}${p.seg.filter((q) => q[2]).map((q) => `The line from ${nm(q[0])} to ${nm(q[1])} is ${q[2] === "?" ? "unknown" : q[2]}. `).join("")}${(p.labs ?? []).map(([v, , , t]) => `An angle at ${nm(v)} is marked ${t === "?" ? "with a question mark" : t}. `).join("")}${p.rt?.length ? "A right angle is marked." : ""}`;
  return card(b, say.trim(), s + late);
}
