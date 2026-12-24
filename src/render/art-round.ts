// Math mode M9 (Grade 7 Topic 8): circles, angles at crossing lines, and solids that are cut.
// - `circ`: a circle or a figure made with a circle, with its lengths. `q` are the lengths it is drawn from, `t` their texts
//   ("" is not written, "?" is a red question mark):
//     full, half   q = [radius], `by` says which line is drawn, the radius or the diameter;  quarter  q = [radius]
//     ring         q = [outer radius, inner radius];  insq   a circle that fits a square, q = [side]
//     qinsq        a white quarter circle in a blue square, q = [side];  window  a rectangle with a half circle on top, q = [width, height]
//     cone         a triangle (point down) with a half circle on it, q = [diameter, height of the triangle]
// - `parts`: a circle with its center O and named points: `pts` = [name, degrees, part of the radius], `seg` = lines between
//   two names, with a length if there is one.
// - `rays`: rays from one point; two opposite rays are a straight line. `labs` = [ray, next ray, text] (an angle, against the clock),
//   `rt` the angles with a right-angle mark, `names` the letters at the ends, `o` the letter of the point.
// - `slice`: a solid and its cross section in orange. `cut`: flat (parallel to the base), up (straight down through the middle),
//   off (straight down beside the tip), corner (a corner of a cube), slant (a tilted cut).
import { C, INK, S } from "./art-kit";
import { card, f1, mark, place } from "./art-area";

type XY = [number, number];
export type Circ = { kind: "circ"; s: "full" | "half" | "quarter" | "ring" | "insq" | "qinsq" | "window" | "cone"; q: number[]; t: string[]; by?: "r" | "d" };
export type Parts = { kind: "parts"; pts: [string, number, number][]; seg: [string, string, string?][] };
export type Rays = { kind: "rays"; dirs: number[]; labs: [number, number, string][]; rt?: number[]; names?: string[]; o?: string };
export type Slice = { kind: "slice"; s: "cube" | "box" | "tri" | "hex" | "pyr4" | "pyr3" | "cyl" | "cone" | "ball"; cut: "flat" | "up" | "off" | "corner" | "slant" };

const BLUE = "#a4cbec", ORANGE = "#f2b06a", WHITE = "#fffaf0", FS = 21;
const wide = (t: string) => (t === "?" ? 28 : t.length * FS * 0.54);
const ln = (a: XY, b: XY, c: string = INK, w = 2.6, dash = "") => `<path d="M${f1(a[0])} ${f1(a[1])}L${f1(b[0])} ${f1(b[1])}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;
const dot = ([x, y]: XY, c: string = INK, r = 4.2) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="${c}"/>`;
const RED = (a: XY, b: XY) => ln(a, b, C.red, 2.6, "6 5");

/** what is drawn, and the room it takes */
const sheet = (x0: number, y0: number, x1: number, y1: number) => {
  const b: [number, number, number, number] = [x0, y0, x1, y1]; let late = "";
  const grow = (c: number[]) => { b[0] = Math.min(b[0], c[0]); b[1] = Math.min(b[1], c[1]); b[2] = Math.max(b[2], c[2]); b[3] = Math.max(b[3], c[3]); };
  return {
    b, grow, top: () => late,
    /** a length beside its line */
    put: (a: XY, c: XY, t: string | undefined, at: "n" | "e" | "s" | "w") => { if (!t) return; const [x, y, an, r] = place(a, c, t, at); late += mark(x, y, t, an); grow(r); },
    /** a text around a point */
    at: (x: number, y: number, t: string) => { late += mark(x, y + 7, t, "middle"); grow([x - wide(t) / 2, y - 14, x + wide(t) / 2, y + 14]); },
  };
};

export function circ(p: Circ): string {
  const [a, b] = p.q, [t, w] = p.t, R = 68, said = (x: string | undefined) => (x === "?" ? "unknown" : x || "not written");
  if (p.s === "full") {
    const z = sheet(-R, -R, R, R), s = `<circle r="${R}" fill="${BLUE}" ${S}/>`;
    if (p.by === "d") { z.put([-R, 0], [R, 0], t, "n"); return card(z.b, `A circle with the diameter ${said(t)}.`, s + RED([-R, 0], [R, 0]) + dot([0, 0]) + z.top()); }
    z.put([0, 0], [R, 0], t, wide(t) > R - 8 ? "s" : "n"); return card(z.b, `A circle with the radius ${said(t)}.`, s + RED([0, 0], [R, 0]) + dot([0, 0]) + z.top());
  }
  if (p.s === "half") {
    const H = 104, z = sheet(-H, -H, H, 0), s = `<path d="M${-H} 0A${H} ${H} 0 0 1 ${H} 0z" fill="${BLUE}" ${S}/>`;
    if (p.by === "d") z.put([-H, 0], [H, 0], t, "s"); else z.put([0, 0], [H, 0], t, "s");
    return card(z.b, `A half circle with the ${p.by === "d" ? "diameter" : "radius"} ${said(t)}.`, s + (p.by === "d" ? "" : RED([0, 0], [H, 0])) + dot([0, 0]) + z.top());
  }
  if (p.s === "quarter") {
    const H = 124, z = sheet(0, -H, H, 0); z.put([0, 0], [H, 0], t, "s");
    return card(z.b, `A quarter circle with the radius ${said(t)}.`, `<path d="M0 0H${H}A${H} ${H} 0 0 0 0 ${-H}z" fill="${BLUE}" ${S}/><path d="M12 0v-12h-12" fill="none" stroke="${C.red}" stroke-width="2"/>` + z.top());
  }
  if (p.s === "ring") {
    // the outer radius stands below the ring, measured from the center; the inner one is drawn in the white circle
    const O = 72, q = (b / a) * O, z = sheet(-O, -O, O, O), y = O + 11;
    z.put([0, y], [O, y], t, "s"); z.put([-q, 0], [q, 0], w, "n");
    return card(z.b, `A ring between two circles with the same center: outer radius ${said(t)}, inner radius ${said(w)}.`, `<circle r="${O}" fill="${BLUE}" ${S}/><circle r="${f1(q)}" fill="${WHITE}" ${S}/>${ln([0, 0], [0, y], C.red, 1.8, "4 4")}${ln([O, 0], [O, y], C.red, 1.8, "4 4")}${ln([0, y], [O, y], INK, 1.8)}${ln([0, y - 5], [0, y + 5], INK, 1.8)}${ln([O, y - 5], [O, y + 5], INK, 1.8)}${RED([-q, 0], [0, 0])}${dot([0, 0])}` + z.top());
  }
  if (p.s === "insq") {
    const z = sheet(-R, -R, R, R); z.put([-R, R], [R, R], t, "s");
    return card(z.b, `A white circle that touches all four sides of a blue square with the side ${said(t)}.`, `<rect x="${-R}" y="${-R}" width="${2 * R}" height="${2 * R}" fill="${BLUE}" ${S}/><circle r="${R}" fill="${WHITE}" ${S}/>` + z.top());
  }
  if (p.s === "qinsq") {
    const H = 132, z = sheet(0, -H, H, 0); z.put([0, 0], [H, 0], t, "s");
    return card(z.b, `A white quarter circle in a blue square with the side ${said(t)}; the side is the radius.`, `<rect x="0" y="${-H}" width="${H}" height="${H}" fill="${BLUE}" ${S}/><path d="M0 0H${H}A${H} ${H} 0 0 0 0 ${-H}z" fill="${WHITE}" ${S}/>` + z.top());
  }
  if (p.s === "window") {
    const k = Math.min(148 / (b + a / 2), 190 / a), W = a * k, H = b * k, z = sheet(0, -H - W / 2, W, 0); z.put([0, 0], [W, 0], t, "s"); z.put([W, 0], [W, -H], w, "e");
    return card(z.b, `A rectangle ${said(t)} wide and ${said(w)} high with a half circle on top.`, `<path d="M0 ${f1(-H)}A${f1(W / 2)} ${f1(W / 2)} 0 0 1 ${f1(W)} ${f1(-H)}z" fill="${ORANGE}" ${S}/><path d="M0 0H${f1(W)}V${f1(-H)}H0z" fill="${BLUE}" ${S}/>` + z.top());
  }
  const k = Math.min(152 / (b + a / 2), 200 / a), W = a * k, H = b * k, z = sheet(-W / 2, -W / 2, W / 2, H), far = W / 2 + 14;
  z.put([-W / 2, 0], [W / 2, 0], t, "n"); z.grow([0, 0, far + 5, H]); z.put([far, 0], [far, H], w, "e");
  return card(z.b, `A triangle with its point down, ${said(t)} wide and ${said(w)} high, with a half circle on top.`, `<path d="M${f1(-W / 2)} 0A${f1(W / 2)} ${f1(W / 2)} 0 0 1 ${f1(W / 2)} 0z" fill="${ORANGE}" ${S}/><path d="M${f1(-W / 2)} 0H${f1(W / 2)}L0 ${f1(H)}z" fill="${BLUE}" ${S}/>${ln([far, 0], [far, H], INK, 1.8)}${ln([far - 5, 0], [far + 5, 0], INK, 1.8)}${ln([far - 5, H], [far + 5, H], INK, 1.8)}` + z.top());
}

export function parts(p: Parts): string {
  const R = 72, z = sheet(-R, -R, R, R), P: Record<string, XY> = { O: [0, 0] };
  for (const [n, a, k] of p.pts) P[n] = [R * k * Math.cos((a * Math.PI) / 180), -R * k * Math.sin((a * Math.PI) / 180)];
  let s = `<circle r="${R}" fill="#d5e8f8" ${S}/>`; const busy: XY[] = [];
  // the letter of a point inside the circle: where it is farthest from the segments, the points and the other texts
  const near = (q: XY, a: XY, b: XY) => { const u = [b[0] - a[0], b[1] - a[1]], t = Math.max(0, Math.min(1, ((q[0] - a[0]) * u[0] + (q[1] - a[1]) * u[1]) / (u[0] ** 2 + u[1] ** 2))); return Math.hypot(q[0] - a[0] - t * u[0], q[1] - a[1] - t * u[1]); };
  const free = (c: XY, n: string) => {
    const of = (q: XY) => Math.min(R - 8 - Math.hypot(...q), ...p.seg.map(([a, b]) => near(q, P[a], P[b])), ...Object.values(P).map((o) => Math.hypot(q[0] - o[0], q[1] - o[1])), ...busy.map((o) => Math.hypot(q[0] - o[0], q[1] - o[1]) - 9));
    const q = Array.from({ length: 24 }, (_, i): XY => [c[0] + 18 * Math.cos((i * Math.PI) / 12), c[1] + 18 * Math.sin((i * Math.PI) / 12)]).sort((a, b) => of(b) - of(a))[0]; busy.push(q); z.at(q[0], q[1], n);
  };
  for (const [a, b] of p.seg) s += ln(P[a], P[b], C.deep, 3.2);
  for (const [a, b, t] of p.seg) if (t) {
    // a length stands beside the middle of its line, away from the center
    const [x, y] = [(P[a][0] + P[b][0]) / 2, (P[a][1] + P[b][1]) / 2], dx = P[b][0] - P[a][0], dy = P[b][1] - P[a][1], l = Math.hypot(dx, dy); let [nx, ny] = [-dy / l, dx / l];
    if (nx * x + ny * y < -1e-6 || (a === "O" && p.seg.some(([c, d]) => c !== "O" && d !== "O" && ((c === b && P[d][0] * nx + P[d][1] * ny > 0) || (d === b && P[c][0] * nx + P[c][1] * ny > 0))))) [nx, ny] = [-nx, -ny];
    const m = 5 + (Math.abs(nx) * wide(t)) / 2 + Math.abs(ny) * 11; z.at(x + nx * m, y + ny * m, t); busy.push([x + nx * m, y + ny * m]);
  }
  s += dot([0, 0], INK, 4.6); free(P.O, "O");
  for (const [n, , k] of p.pts) { const [x, y] = P[n], l = Math.hypot(x, y), m = 16; s += dot([x, y], C.red, 4.6); if (k === 1) z.at(x + (x / l) * m, y + (y / l) * m, n); else free([x, y], n); }
  return card(z.b, `A circle with the center O and the segments ${p.seg.map(([a, b, t]) => `${a}${b}${t ? ` (${t === "?" ? "unknown" : t})` : ""}`).join(", ")}; ${p.pts.map(([n, , k]) => `${n} is ${k === 1 ? "on" : "inside"} the circle`).join(", ")}.`, s + z.top());
}

export function rays(p: Rays): string {
  const rad = (a: number) => (a * Math.PI) / 180, len = (a: number) => Math.min(126 / Math.max(1e-6, Math.abs(Math.cos(rad(a)))), 80 / Math.max(1e-6, Math.abs(Math.sin(rad(a))))), at = (a: number, r: number): XY => [r * Math.cos(rad(a)), -r * Math.sin(rad(a))];
  const z = sheet(-20, -10, 20, 10); let s = "";
  p.dirs.forEach((a) => { const [x, y] = at(a, len(a)); z.grow([x, y, x, y]); });
  const w = (i: number, j: number) => (((p.dirs[j] - p.dirs[i]) % 360) + 360) % 360;
  p.labs.forEach(([i, j, t], q) => {
    const W = w(i, j), a = p.dirs[i], m = a + W / 2, half = Math.min(W / 2, 88), right = (p.rt ?? []).some((v) => v === i && w(i, j) === 90), r = 22 + (q % 2) * 7;
    const [x0, y0] = at(a, r), [x1, y1] = at(a + W, r);
    if (!right) s += `<path d="M${f1(x0)} ${f1(y0)}A${r} ${r} 0 ${W > 180 ? 1 : 0} 0 ${f1(x1)} ${f1(y1)}" fill="none" stroke="${C.orange}" stroke-width="3"/>`;
    // far enough from the point that the text fits between the two rays
    const c = Math.abs(Math.cos(rad(m))), n = Math.abs(Math.sin(rad(m))), h = t === "?" ? 14 : 10, across = (wide(t) / 2) * n + h * c, along = (wide(t) / 2) * c + h * n;
    const d = Math.min(128, Math.max(r + 5 + along, (across + 5) / Math.tan(rad(half)) + along)), [x, y] = at(m, d); z.at(x, y, t);
  });
  for (const i of p.rt ?? []) { const a = p.dirs[i], [x, y] = at(a, 17), [u, v] = at(a + 90, 17); s += `<path d="M${f1(x)} ${f1(y)}l${f1(u)} ${f1(v)}l${f1(-x)} ${f1(-y)}" fill="none" stroke="${C.red}" stroke-width="2.4"/>`; }
  p.dirs.forEach((a) => { s += ln([0, 0], at(a, len(a)), C.deep, 3.2); });
  p.names?.forEach((t, i) => { const [x, y] = at(p.dirs[i], len(p.dirs[i]) + 15); z.at(x, y, t); });
  if (p.o) { const g = p.dirs.map((a, i) => ({ m: a + w(i, (i + 1) % p.dirs.length) / 2, W: w(i, (i + 1) % p.dirs.length) })).sort((x, y) => y.W - x.W)[0], [x, y] = at(g.m, 20); z.at(x, y, p.o); }
  const nm = (i: number) => p.names?.[i] ?? `at ${Math.round(((p.dirs[i] % 360) + 360) % 360)} degrees`;
  return card(z.b, `${p.dirs.length} rays from one point: ${p.dirs.map((_, i) => nm(i)).join(", ")}. ${p.labs.map(([i, j, t]) => `The angle from ${nm(i)} to ${nm(j)} is marked ${t === "?" ? "with a question mark" : t}.`).join(" ")}${p.rt?.length ? " A right angle is marked." : ""}`, s + dot([0, 0], INK, 4.8) + z.top());
}

// ---- solids with a cut: x to the right, y to the front, z up; seen a little from above ----
type P3 = [number, number, number];
const NAME: Record<Slice["s"], string> = { cube: "cube", box: "rectangular prism", tri: "triangular prism", hex: "hexagonal prism", pyr4: "square pyramid", pyr3: "triangular pyramid", cyl: "cylinder", cone: "cone", ball: "sphere" };
const CUTS: Record<Slice["cut"], string> = { flat: "parallel to its base", up: "straight down through the middle", off: "straight down, not through the tip", corner: "across one corner", slant: "at a slant" };
export function slice(p: Slice): string {
  const TILT = 0.36, see = ([x, y, z]: P3): XY => [x, y * TILT - z], path = (l: XY[]) => `M${l.map((c) => c.map(f1).join(" ")).join("L")}z`;
  const say = p.s === "ball" ? `A sphere cut ${p.cut === "flat" ? "straight across" : "straight down"}.` : `A ${NAME[p.s]} cut ${CUTS[p.cut]}.`, cutS = (l: XY[]) => `<path d="${path(l)}" fill="${ORANGE}" fill-opacity=".92" stroke="${C.red}" stroke-width="2.6" stroke-linejoin="round"/>`;
  const all: XY[] = [], done = (s: string) => card([Math.min(...all.map((c) => c[0])), Math.min(...all.map((c) => c[1])), Math.max(...all.map((c) => c[0])), Math.max(...all.map((c) => c[1]))], say, s);
  const turn = (n: number) => Array.from({ length: n }, (_, i) => (2 * Math.PI * i) / n);
  if (p.s === "cyl" || p.s === "cone" || p.s === "ball") {
    const R = p.s === "ball" ? 70 : 64, H = 122, round = (r: number, z: number) => turn(48).map((t): P3 => [r * Math.cos(t), r * Math.sin(t), z]);
    const el = (r: number, z: number, d: "front" | "back" | "all", dash = false) => { const l = turn(48).map((t) => see([r * Math.cos(t), r * Math.sin(t), z])), q = d === "all" ? [...l, l[0]] : d === "front" ? l.slice(0, 25) : [...l.slice(24), l[0]]; return `<path d="M${q.map((c) => c.map(f1).join(" ")).join("L")}" fill="none" stroke="${INK}" stroke-width="${dash ? 1.8 : 2.6}"${dash ? ` stroke-dasharray="5 5" opacity=".75"` : ""}/>`; };
    if (p.s === "ball") {
      all.push([-R, -R], [R, R]); const z = 24, q = Math.sqrt(R * R - z * z), c = p.cut === "flat" ? round(q, z).map(see) : turn(48).map((t) => see([R * Math.cos(t) * Math.cos(1), R * Math.cos(t) * Math.sin(1), R * Math.sin(t)]));
      return done(`<circle r="${R}" fill="${BLUE}" ${S}/>${el(R, 0, "back", true)}${cutS(c)}${el(R, 0, "front", true)}`);
    }
    const a = 0.75, e: P3[] = [[R * Math.cos(a), R * Math.sin(a), 0], [-R * Math.cos(a), -R * Math.sin(a), 0]], tip: P3 = [0, 0, H], cone = p.s === "cone";
    const cut = p.cut === "flat" ? round(cone ? R * 0.55 : R, H * 0.45) : p.cut === "slant" ? turn(48).map((t): P3 => [R * Math.cos(t), R * Math.sin(t), H * 0.48 + 0.42 * R * Math.cos(t)]) : cone ? [e[0], e[1], tip] : [e[0], e[1], [e[1][0], e[1][1], H] as P3, [e[0][0], e[0][1], H] as P3];
    all.push(see([-R, 0, 0]), see([R, 0, 0]), see([0, R, 0]), see(cone ? tip : [0, -R, H]));
    const body = cone ? `<path d="M${f1(-R)} 0A${R} ${f1(R * TILT)} 0 0 0 ${R} 0L0 ${-H}z" fill="${BLUE}"/>` : `<path d="M${-R} ${-H}V0A${R} ${f1(R * TILT)} 0 0 0 ${R} 0V${-H}z" fill="${BLUE}"/><ellipse cy="${-H}" rx="${R}" ry="${f1(R * TILT)}" fill="#d5e8f8"/>`;
    const sides = cone ? ln([-R, 0], [0, -H]) + ln([R, 0], [0, -H]) : ln([-R, 0], [-R, -H]) + ln([R, 0], [R, -H]) + el(R, H, "all");
    return done(body + el(R, 0, "back", true) + cutS(cut.map(see)) + el(R, 0, "front") + sides);
  }
  const pyr = p.s === "pyr3" || p.s === "pyr4", n = p.s === "tri" || p.s === "pyr3" ? 3 : p.s === "hex" ? 6 : 4, H = p.s === "cube" ? 98 : p.s === "box" ? 76 : pyr ? 128 : 112, t0 = 0.4;
  const base: XY[] = p.s === "cube" || p.s === "box" ? ([[1, 1], [-1, 1], [-1, -1], [1, -1]] as XY[]).map(([x, y]) => { const [u, v] = p.s === "cube" ? [49 * x, 49 * y] : [76 * x, 42 * y]; return [u * Math.cos(t0) - v * Math.sin(t0), u * Math.sin(t0) + v * Math.cos(t0)]; }) : turn(n).map((t): XY => { const R = n === 3 ? 78 : 72, a = t + (n === 3 ? 0.62 : n === 6 ? 0.3 : 0.4 + Math.PI / 4); return [R * Math.cos(a), R * Math.sin(a)]; });
  const lo = base.map(([x, y]): P3 => [x, y, 0]), hi = base.map(([x, y]): P3 => [x, y, H]), tip: P3 = [0, 0, H], next = (i: number) => (i + 1) % n;
  // the plane u · x = c
  const side = (i: number): P3 => { const [a, b] = [base[i], base[next(i)]], x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2, l = Math.hypot(x, y); return [x / l, y / l, 0]; };
  const front = base.map((b, i) => [b[1], i]).sort((a, b) => b[0] - a[0])[0][1], f = base.map((_, i) => i).sort((a, b) => side(b)[1] - side(a)[1])[0];
  const dotp = (a: P3, b: P3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; let u: P3 = [0, 0, 1], c = H * (pyr ? 0.42 : 0.5);
  if (p.cut === "up") { u = side(n === 4 && !pyr ? next(f) : f); c = 0; }
  if (p.cut === "off") { u = side(f); c = dotp(u, lo[f]) * 0.42; }
  if (p.cut === "corner") { const at = hi[front], k = [lo[front], hi[next(front)], hi[(front + n - 1) % n]].map((q): P3 => [at[0] + (q[0] - at[0]) * 0.72, at[1] + (q[1] - at[1]) * 0.72, at[2] + (q[2] - at[2]) * 0.72]), d1 = k[1].map((v, i) => v - k[0][i]) as P3, d2 = k[2].map((v, i) => v - k[0][i]) as P3; u = [d1[1] * d2[2] - d1[2] * d2[1], d1[2] * d2[0] - d1[0] * d2[2], d1[0] * d2[1] - d1[1] * d2[0]]; c = dotp(u, k[0]); }
  const edges: [P3, P3][] = lo.flatMap((a, i): [P3, P3][] => [[a, lo[next(i)]], ...(pyr ? [[a, tip] as [P3, P3]] : [[a, hi[i]] as [P3, P3], [hi[i], hi[next(i)]] as [P3, P3]])]), hit: XY[] = [];
  for (const [a, b] of edges) { const A = dotp(u, a) - c, B = dotp(u, b) - c; if (A * B > 1e-6 || Math.abs(A - B) < 1e-6) continue; const k = A / (A - B), q = see([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]); if (!hit.some((h) => Math.hypot(h[0] - q[0], h[1] - q[1]) < 0.5)) hit.push(q); }
  const mx = hit.reduce((a, h) => a + h[0], 0) / hit.length, my = hit.reduce((a, h) => a + h[1], 0) / hit.length; hit.sort((a, b) => Math.atan2(a[1] - my, a[0] - mx) - Math.atan2(b[1] - my, b[0] - mx));
  const crossp = (a: XY, b: XY, d: XY) => (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]), vis = lo.map((a, i) => crossp(see(a), see(lo[next(i)]), see(pyr ? tip : hi[i])) > 0);
  let fill = "", back = "", over = "";
  lo.forEach((a, i) => {
    const j = next(i), e1 = [see(a), see(lo[j])], e2 = [see(a), see(pyr ? tip : hi[i])], shown = vis[i] || vis[(i + n - 1) % n];
    if (vis[i]) fill += `<path d="${path(pyr ? [see(a), see(lo[j]), see(tip)] : [see(a), see(lo[j]), see(hi[j]), see(hi[i])])}" fill="${i % 2 ? "#8bb8e0" : BLUE}"/>`;
    if (vis[i]) over += ln(e1[0], e1[1]); else back += ln(e1[0], e1[1], INK, 1.8, "5 5");
    if (shown) over += ln(e2[0], e2[1]); else back += ln(e2[0], e2[1], INK, 1.8, "5 5");
    if (!pyr) over += ln(see(hi[i]), see(hi[j]));
  });
  if (!pyr) fill += `<path d="${path(hi.map(see))}" fill="#d5e8f8"/>`;
  all.push(...lo.map(see), ...(pyr ? [see(tip)] : hi.map(see)));
  return done(fill + back + cutS(hit) + over);
}

export { BLUE, dot, ln, ORANGE, RED, sheet, WHITE };
