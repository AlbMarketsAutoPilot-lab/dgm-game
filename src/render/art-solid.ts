// Math mode M9 (Grade 8 Topic 8): cylinders, cones and spheres with their lengths, drawn to scale, and solids made of them.
// `rsol`: `r` is the radius, `h` the height of the cylinder (of the cone, if there is no cylinder), `k` the height of a cone on a
// cylinder or the inner radius of a pipe, `n` the number of balls. `t` are the texts of the lengths ("?" is a red question mark):
// r radius, d diameter, h height, l slanted side, k height of the cone on a cylinder or inner diameter of a pipe, c the long side of
// the rectangle in a net. `s`:
//   cyl    a cylinder (`lie`: on its side);  net  the net of a cylinder;  pipe  a cylinder with a round hole
//   cone   a cone (`down`: its tip points down);  incyl  a cone in a cylinder with the same base and height
//   ball   a sphere;  hemi  half a sphere, its flat side below;  balls  n balls that just fit in a cylinder that lies on its side
//   silo   half a sphere on a cylinder;  twin  a cone on a cylinder;  cream  half a sphere on a cone with its tip down
import { C, INK, S } from "./art-kit";
import { card, f1 } from "./art-area";
import { BLUE, dot, ln, ORANGE, RED, sheet } from "./art-round";

type XY = [number, number];
export type RSolKind = "cyl" | "net" | "pipe" | "cone" | "incyl" | "ball" | "hemi" | "balls" | "silo" | "twin" | "cream";
export type RSol = { kind: "rsol"; s: RSolKind; r: number; h?: number; k?: number; n?: number; t: { r?: string; d?: string; h?: string; l?: string; k?: string; c?: string }; lie?: true; down?: true };

const LIGHT = "#d5e8f8", T = 0.3;
const NAME: Record<RSolKind, string> = { cyl: "A cylinder", net: "The net of a cylinder, a rectangle and two circles", pipe: "A cylinder with a round hole from top to bottom", cone: "A cone", incyl: "A cone in a cylinder with the same base and the same height", ball: "A sphere", hemi: "Half a sphere", balls: "Balls in a row that just fit in a cylinder", silo: "Half a sphere on a cylinder", twin: "A cone on a cylinder", cream: "Half a sphere on a cone with its tip down" };

export function rsol(p: RSol): string {
  const { s, t } = p, h0 = p.h ?? 0, up = s === "silo" ? p.r : s === "twin" ? p.k! : s === "cream" ? p.r : 0, flat = s === "ball" || s === "balls" ? 0 : T;
  const long = s === "ball" ? 2 * p.r : s === "hemi" ? p.r + p.r * T : s === "balls" ? 2 * p.r * p.n! : h0 + up + p.r * flat * (s === "cyl" || s === "pipe" || s === "incyl" ? 2 : 1), wide = 2 * p.r;
  const k = s === "net" ? Math.min(300 / (2 * Math.PI * p.r), 172 / (h0 + 4 * p.r)) : p.lie || s === "balls" ? Math.min(270 / long, 128 / wide) : Math.min(230 / wide, 168 / long);
  const R = p.r * k, H = h0 * k, U = up * k, side = !!p.lie || s === "balls";
  /** a point of the round edge at the height v, seen a little from above (or from the right, for a solid on its side) */
  const at = (a: number, v: number, q = R): XY => (side ? [v - q * Math.sin(a) * T, q * Math.cos(a)] : [q * Math.cos(a), q * Math.sin(a) * T - v]);
  const arc = (v: number, a: number, b: number, q = R) => Array.from({ length: 25 }, (_, i) => at(a + ((b - a) * i) / 24, v, q)), PI = Math.PI;
  const path = (l: XY[]) => l.map((c) => c.map(f1).join(" ")).join("L"), area = (l: XY[], fill: string, more = "") => `<path d="M${path(l)}z" fill="${fill}"${more}/>`;
  const line = (l: XY[], back = false) => `<path d="M${path(l)}" fill="none" stroke="${INK}" stroke-width="${back ? 1.8 : 2.6}" stroke-linecap="round"${back ? ' stroke-dasharray="5 5" opacity=".75"' : ""}/>`;
  const front = (v: number, q = R) => line(arc(v, 0, PI, q)), back = (v: number, q = R) => line(arc(v, PI, 2 * PI, q), true), ring = (v: number, q = R) => line(arc(v, 0, 2 * PI, q));
  const said = [["r", "radius"], ["d", "diameter"], ["h", s === "silo" || s === "twin" ? "height of the cylinder" : s === "balls" ? "length" : "height"], ["l", "slanted side"], ["k", s === "pipe" ? "diameter of the hole" : "height of the cone"], ["c", "long side of the rectangle"]].flatMap(([a, w]) => { const x = t[a as keyof typeof t]; return x ? [`${w} ${x === "?" ? "unknown" : x}`] : []; }).join(", ");
  const say = `${NAME[s]}: ${said}.`;
  let z = sheet(-R, -H, R, 0);
  /** a length on a thin line with two ends beside the solid */
  const dim = (a: XY, b: XY, x: string | undefined, to: "e" | "w" | "s" | "n") => { if (!x) return ""; const v = to === "e" || to === "w", e = (c: XY) => (v ? ln([c[0] - 5, c[1]], [c[0] + 5, c[1]], INK, 1.8) : ln([c[0], c[1] - 5], [c[0], c[1] + 5], INK, 1.8)); z.put(a, b, x, to); return ln(a, b, INK, 1.8) + e(a) + e(b); };
  /** the radius or the diameter in the round face at v; its text stands below (or above) the solid */
  const across = (v: number, to: "n" | "s") => { const y = to === "s" ? at(PI / 2, v)[1] : at(-PI / 2, v)[1], c = at(0, v)[1]; if (t.d) { z.put([-R, y], [R, y], t.d, to); return RED([-R, c], [R, c]); } z.put([0, y], [R, y], t.r, to); return t.r ? RED([0, c], [R, c]) + dot([0, c]) : ""; };
  if (s === "net") {
    const W = 2 * PI * R, x = W * 0.3; z = sheet(0, -2 * R, W, H + 2 * R);
    const c = (y: number) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(R)}" fill="${LIGHT}" ${S}/>`; z.put([x + R, -R], [x + R + 1, -R], t.r ?? t.d, "e");
    const g = `<rect x="0" y="0" width="${f1(W)}" height="${f1(H)}" fill="${BLUE}" ${S}/>${c(-R)}${c(H + R)}${t.d ? RED([x - R, -R], [x + R, -R]) : RED([x, -R], [x + R, -R]) + dot([x, -R])}`;
    z.put([W, 0], [W, H], t.h, "e"); const y = H * 0.24, more = t.c ? RED([5, y], [W - 5, y]) + ln([5, y - 6], [5, y + 6], C.red, 2) + ln([W - 5, y - 6], [W - 5, y + 6], C.red, 2) : ""; z.put([0, y], [W, y], t.c, "s");
    return card(z.b, say, g + more + z.top());
  }
  if (s === "ball") {
    z = sheet(-R, -R, R, R); z.put([t.d ? -R : 0, 0], [R, 0], t.d ?? t.r, "n");
    return card(z.b, say, `<circle r="${f1(R)}" fill="${BLUE}" ${S}/><path d="M${f1(-R)} 0A${f1(R)} ${f1(R * T)} 0 0 0 ${f1(R)} 0" fill="none" stroke="${INK}" stroke-width="1.8" opacity=".6"/><path d="M${f1(-R)} 0A${f1(R)} ${f1(R * T)} 0 0 1 ${f1(R)} 0" fill="none" stroke="${INK}" stroke-width="1.8" stroke-dasharray="5 5" opacity=".5"/>${RED([t.d ? -R : 0, 0], [R, 0])}${dot([0, 0])}` + z.top());
  }
  const dome = (v: number, fill: string) => `<path d="M${f1(-R)} ${f1(-v)}A${f1(R)} ${f1(R)} 0 0 1 ${f1(R)} ${f1(-v)}L${path(arc(v, 0, PI))}z" fill="${fill}"/><path d="M${f1(-R)} ${f1(-v)}A${f1(R)} ${f1(R)} 0 0 1 ${f1(R)} ${f1(-v)}" fill="none" stroke="${INK}" stroke-width="2.6"/>`;
  if (s === "hemi") {
    z = sheet(-R, -R, R, R * T); const l = across(0, "s");
    return card(z.b, say, dome(0, BLUE) + back(0) + front(0) + l + z.top());
  }
  if (s === "balls") {
    const n = p.n!, L = 2 * R * n; z = sheet(-R * T, -R, L + R * T, R); let g = area([...arc(0, 0, PI), ...arc(L, PI, 0)], LIGHT);
    for (let i = 0; i < n; i++) g += `<circle cx="${f1(R + 2 * R * i)}" r="${f1(R)}" fill="${ORANGE}" stroke="${INK}" stroke-width="2.2"/>`;
    z.put([t.d ? 0 : R, 0], [2 * R, 0], t.d ?? t.r, "n"); const m = dim([0, R + 14], [L, R + 14], t.h, "s");
    return card(z.b, say, g + front(0) + back(0) + ring(L) + ln([0, -R], [L, -R]) + ln([0, R], [L, R]) + RED([t.d ? 0 : R, 0], [2 * R, 0]) + dot([R, 0]) + m + z.top());
  }
  const X = R + 15;
  if (s === "cone") {
    const tip: XY = [0, p.down ? H : -H]; z = p.down ? sheet(-R, -R * T, R, H) : sheet(-R, -H, R, R * T);
    const l = p.down ? across(0, "n") : across(0, "s"), v = dim([-X, 0], [-X, tip[1]], t.h, "w") + (t.h ? ln([0, tip[1]], [-X - 5, tip[1]], INK, 1.4, "3 5") : ""); if (t.l) z.put([R, 0], tip, t.l, "e");
    const body = p.down ? area([...arc(0, PI, 2 * PI), tip], BLUE) + area(arc(0, 0, 2 * PI), LIGHT) + ring(0) : area([...arc(0, 0, PI), tip], BLUE) + back(0) + front(0);
    return card(z.b, say, body + ln([-R, 0], tip) + ln([R, 0], tip) + (t.h ? ln([0, 0], tip, INK, 1.6, "4 5") : "") + l + v + z.top());
  }
  if (s === "cream") {
    z = sheet(-R, -R, R, H); const v = dim([X, 0], [X, H], t.h, "e"); z.put([t.d ? -R : 0, -1], [R, -1], t.d ?? t.r, "n"); if (t.l) z.put([-R, 0], [0, H], t.l, "w");
    return card(z.b, say, dome(0, ORANGE) + area([...arc(0, 0, PI), [0, H]], BLUE) + front(0) + ln([-R, 0], [0, H]) + ln([R, 0], [0, H]) + RED([t.d ? -R : 0, 0], [R, 0]) + dot([0, 0]) + v + z.top());
  }
  // solids with a cylinder
  const body = area([...arc(0, 0, PI), ...arc(H, PI, 0)], BLUE), sides = side ? ln([0, -R], [H, -R]) + ln([0, R], [H, R]) : ln([-R, 0], [-R, -H]) + ln([R, 0], [R, -H]);
  if (side) {
    z = sheet(-R * T, -R, H + R * T, R); const x = H + R * T + 14, v = t.d ? dim([x, -R], [x, R], t.d, "e") : dim([x, -R], [x, 0], t.r, "e") + ln([H, 0], [x, 0], INK, 1.4, "3 5"), m = dim([0, R + 14], [H, R + 14], t.h, "s");
    return card(z.b, say, body + area(arc(H, 0, 2 * PI), LIGHT) + front(0) + back(0) + sides + ring(H) + (t.d ? RED([H, -R], [H, R]) : RED([H, -R], [H, 0])) + dot([H, 0]) + v + m + z.top());
  }
  z = sheet(-R, -H - U - (U ? 0 : R * T), R, R * T);
  const v = dim([X, 0], [X, -H], t.h, "e");
  if (s === "silo") { const l = across(0, "s"); return card(z.b, say, body + back(0) + dome(H, ORANGE) + front(H) + front(0) + sides + l + v + z.top()); }
  if (s === "twin") {
    const l = across(0, "s"), tip: XY = [0, -H - U]; if (t.l) z.put([R, -H], tip, t.l, "e"); const c = dim([-X, -H], [-X, tip[1]], t.k, "w") + (t.k ? ln([0, tip[1]], [-X - 5, tip[1]], INK, 1.4, "3 5") : "");
    return card(z.b, say, body + back(0) + area([...arc(H, 0, PI), tip], ORANGE) + ln([-R, -H], tip) + ln([R, -H], tip) + front(H) + front(0) + sides + l + v + c + z.top());
  }
  if (s === "incyl") {
    const l = across(0, "s"), tip: XY = [0, -H];
    return card(z.b, say, body + area(arc(H, 0, 2 * PI), LIGHT) + back(0) + area([...arc(0, 0, PI), tip], ORANGE, ' fill-opacity=".9"') + ln([-R, 0], tip, INK, 2) + ln([R, 0], tip, INK, 2) + front(0) + sides + ring(H) + l + v + z.top());
  }
  if (s === "pipe") {
    const q = p.k! * k, l = across(0, "s"), y = at(-PI / 2, H)[1]; z.put([-q, y], [q, y], t.k, "n");
    return card(z.b, say, body + area(arc(H, 0, 2 * PI), LIGHT) + area(arc(H, 0, 2 * PI, q), "#5f7f9c") + ring(H, q) + ln([-q, -H], [-q, 0], INK, 1.6, "5 5") + ln([q, -H], [q, 0], INK, 1.6, "5 5") + line(arc(0, 0, 2 * PI, q), true) + back(0) + front(0) + sides + ring(H) + l + v + (t.k ? RED([-q, -H], [q, -H]) : "") + z.top());
  }
  const l = across(H, "n");
  return card(z.b, say, body + area(arc(H, 0, 2 * PI), LIGHT) + back(0) + front(0) + sides + ring(H) + l + v + z.top());
}
