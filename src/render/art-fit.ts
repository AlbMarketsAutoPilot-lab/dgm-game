// Free places for the letters and lengths of a drawing: a text keeps its usual place unless another text, a line or the
// edge of the card is there; then it takes the nearest place that is free.
type P = [number, number];
export type Box = [number, number, number, number];
/** The box around a text with its middle at (x, y). */
export const boxAt = (x: number, y: number, w: number, h: number): Box => [x - w / 2, y - h / 2, x + w / 2, y + h / 2];
const over = (a: Box, b: Box) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
/** How much of the line a–b lies in the box (in tenths of the way through it, 0 = the line misses it). */
function through(b: Box, [p, q]: [P, P]): number {
  let lo = 0, hi = 1;
  for (const [s, d, m, M] of [[p[0], q[0] - p[0], b[0], b[2]], [p[1], q[1] - p[1], b[1], b[3]]]) {
    if (Math.abs(d) < 1e-9) { if (s <= m || s >= M) return 0; continue; }
    const t = [(m - s) / d, (M - s) / d].sort((x, y) => x - y);
    lo = Math.max(lo, t[0]); hi = Math.min(hi, t[1]);
  }
  return hi > lo ? (hi - lo) * Math.hypot(q[0] - p[0], q[1] - p[1]) : 0;
}
/** The first of `places` (the middle of the text, its usual place first) that is free, or the one with the least in its way;
 * `w`, `h`: the size of the text. The chosen box joins `taken`; `sum` adds up what is still in the way. */
export function fit(places: P[], w: number, h: number, taken: Box[], lines: [P, P][] = [], edge?: Box, sum?: { bad: number }): P {
  let best = places[0], low = Infinity, worst = 0;
  for (const [i, c] of places.entries()) {
    const b = boxAt(c[0], c[1], w, h), out = edge ? w * h - over(b, edge) : 0;
    const bad = taken.reduce((a, t) => a + over(b, t), 0) * 4 + lines.reduce((a, l) => a + through(b, l), 0) * 3 + (out > 0.5 ? out * 6 : 0);
    if (bad < 1) { best = c; worst = 0; if (sum) sum.bad += i * 0.01; break; }
    if (bad + i * 0.5 < low) { low = bad + i * 0.5; best = c; worst = bad; }
  }
  if (sum) sum.bad += worst;
  taken.push(boxAt(best[0], best[1], w, h));
  return best;
}
/** Places around (x, y), `r` away, starting in the direction `a` (radians, clockwise on the screen) and turning to both sides. */
export const around = (x: number, y: number, a: number, r: number, steps = 16): P[] => Array.from({ length: steps }, (_, i): P => {
  const t = a + ((i % 2 ? 1 : -1) * Math.ceil(i / 2) * 2 * Math.PI) / steps;
  return [x + r * Math.cos(t), y + r * Math.sin(t)];
});
