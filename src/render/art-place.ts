// Math mode M9 (Grade 1, Topic 16 "Step Up to Grade 2"): base-ten blocks up to hundreds. A flat is a square of 10 × 10
// small cubes (one hundred), a rod a column of 10 cubes (one ten), and single cubes (ones), drawn as in `blocks` (the same
// blue cubes, seen a little from above and the right), so the test can count every block from the data.
import { S, S2 } from "./art-kit";

const [F, HI, LO] = ["#4a7fd0", "#7aa6e6", "#2f5a9e"];
const c = 7, d = 3;

/** A flat (one hundred) with its top left corner at (x, y): the front face ruled into 10 × 10 small squares. */
function flat(x: number, y: number): string {
  const w = 10 * c;
  const s = `<path d="M${x} ${y}l${d} ${-d}h${w}l${-d} ${d}z" fill="${HI}" ${S2} stroke-width="1.2"/><path d="M${x + w} ${y}l${d} ${-d}v${w}l${-d} ${d}z" fill="${LO}" ${S2} stroke-width="1.2"/>`
    + `<rect x="${x}" y="${y}" width="${w}" height="${w}" fill="${F}"/>`;
  let g = "";
  for (let k = 1; k < 10; k++) g += `M${x + k * c} ${y}v${w}M${x} ${y + k * c}h${w}`;
  return s + `<path d="${g}" stroke="${LO}" stroke-width=".9"/><rect x="${x}" y="${y}" width="${w}" height="${w}" fill="none" ${S2} stroke-width="1.4"/>`;
}
/** A rod (one ten) standing, its top left corner at (x, y). */
function rod(x: number, y: number): string {
  const h = 10 * c;
  let g = "";
  for (let k = 1; k < 10; k++) g += `M${x} ${y + k * c}h${c}`;
  return `<path d="M${x} ${y}l${d} ${-d}h${c}l${-d} ${d}z" fill="${HI}" ${S2} stroke-width="1.1"/><path d="M${x + c} ${y}l${d} ${-d}v${h}l${-d} ${d}z" fill="${LO}" ${S2} stroke-width="1.1"/>`
    + `<rect x="${x}" y="${y}" width="${c}" height="${h}" fill="${F}"/><path d="${g}" stroke="${LO}" stroke-width=".9"/><rect x="${x}" y="${y}" width="${c}" height="${h}" fill="none" ${S2} stroke-width="1.2"/>`;
}
/** A single cube (one), its top left corner at (x, y). */
const unit = (x: number, y: number) => `<path d="M${x} ${y}l${d} ${-d}h${c}l${-d} ${d}z" fill="${HI}" ${S2} stroke-width="1.1"/><path d="M${x + c} ${y}l${d} ${-d}v${c}l${-d} ${d}z" fill="${LO}" ${S2} stroke-width="1.1"/>`
  + `<rect x="${x}" y="${y}" width="${c}" height="${c}" fill="${F}" ${S2} stroke-width="1.1"/>`;

/** Hundreds flats (up to 3 in a row), then the rods side by side, then the single cubes apart in two columns. `tall` (for a
 *  small answer button) puts the flats in rows on top and the rods and cubes in a row under them, so the picture is
 *  nearer a square and drawn bigger. */
export function place(h: number, t: number, o: number, tall = false): string {
  const fw = 10 * c + d + 12, per = Math.min(3, Math.max(h, 1)), rows = tall ? Math.ceil(h / 3) : Math.max(1, Math.ceil(h / 3)), rw = c + d + 7;
  const x0 = 16, y0 = 16, yr = tall ? y0 + rows * fw : y0, xr = tall ? x0 : x0 + (h ? per * fw + 4 : 0), xo = xr + t * rw + (t ? 10 : 0);
  const W = Math.max(xo + (o ? 2 * (c + 10) + 6 : 0) + 12, tall && h ? x0 + per * fw + 4 : 0), H = tall ? yr + fw + 8 : y0 + rows * fw + 8;
  let s = `<rect class="bgc" x="2" y="5" width="${W}" height="${H}" rx="10" fill="#2b124826"/><rect class="bgc" x="0" y="0" width="${W}" height="${H}" rx="10" fill="#fffaf0" ${S}/>`;
  for (let i = 0; i < h; i++) s += flat(x0 + (i % 3) * fw, y0 + Math.floor(i / 3) * fw);
  for (let i = 0; i < t; i++) s += rod(xr + i * rw, yr);
  const base = yr + 10 * c; // the single cubes stand on the line of the rods' feet, apart from each other
  for (let i = 0; i < o; i++) s += unit(xo + (i % 2) * (c + 10), base - c - Math.floor(i / 2) * (c + 9));
  const say = (k: number, a: string, b: string) => `${k} ${k === 1 ? a : b}`;
  return `<svg class="art qz-count" viewBox="-2 -2 ${W + 6} ${H + 9}" role="img" aria-label="Blocks: ${say(h, "flat of a hundred", "flats of a hundred")}, ${say(t, "rod of ten", "rods of ten")} and ${say(o, "single cube", "single cubes")}.">`
    + `${s}<path d="M10 ${H - 7}H${W - 10}" stroke="#d8c8a8" stroke-width="1.6" stroke-linecap="round" opacity=".7"/></svg>`;
}

/** Two numbers in blocks to add (Grade 2 Topic 10): a place-value mat with three columns (hundreds, tens, ones, named on
 *  top), the first number's blocks in the top row and the second number's in the row under it, a plus sign before it.
 *  Each number is [flats, rods, cubes]; the flats stand in one row (up to 5), so the picture stays wide and readable. */
export function place2(a: [number, number, number], b: [number, number, number]): string {
  const fw = 10 * c + d + 10, rw = c + d + 7, x0 = 46, gap = 26;
  const mh = Math.max(1, a[0], b[0]), mt = Math.max(1, a[1], b[1]);
  const xH = x0, xT = xH + Math.min(5, mh) * fw + gap, xO = xT + mt * rw + gap, W = xO + 2 * (c + 10) + 30;
  const lines = Math.ceil(mh / 5), rowH = lines * fw + 4, y1 = 48, y2 = y1 + rowH + 18, H = y2 + rowH + 12;
  let s = `<rect class="bgc" x="2" y="5" width="${W}" height="${H}" rx="10" fill="#2b124826"/><rect class="bgc" x="0" y="0" width="${W}" height="${H}" rx="10" fill="#fffaf0" ${S}/>`;
  const head = (x: number, t: string) => `<text x="${x}" y="28" font-size="22" font-weight="700" fill="#7a5a3a">${t}</text>`;
  s += head(xH, "hundreds") + head(xT - 6, "tens") + head(xO - 8, "ones");
  // the mat's lines: between the columns, and between the two numbers
  s += `<path d="M${xT - gap / 2} 36V${H - 10}M${xO - gap / 2} 36V${H - 10}" stroke="#d8c8a8" stroke-width="1.6" stroke-dasharray="5 4"/>`
    + `<path d="M12 ${y2 - 10}H${W - 12}" stroke="#d8c8a8" stroke-width="1.6"/>`;
  const row = ([h, t, o]: [number, number, number], y: number) => {
    let r = "";
    for (let i = 0; i < h; i++) r += flat(xH + (i % 5) * fw, y + Math.floor(i / 5) * fw);
    const top = y + (lines - 1) * fw;
    for (let i = 0; i < t; i++) r += rod(xT + i * rw, top);
    for (let i = 0; i < o; i++) r += unit(xO + (i % 2) * (c + 10), top + 10 * c - c - Math.floor(i / 2) * (c + 9));
    return r;
  };
  s += row(a, y1) + row(b, y2);
  const my = y2 + rowH / 2 - 2;
  s += `<path d="M${16} ${my}H${36}M${26} ${my - 10}V${my + 10}" stroke="#2b1248" stroke-width="4.5" stroke-linecap="round"/>`;
  const say = ([h, t, o]: [number, number, number]) => `${h} ${h === 1 ? "flat" : "flats"}, ${t} ${t === 1 ? "rod" : "rods"} and ${o} ${o === 1 ? "cube" : "cubes"}`;
  return `<svg class="art qz-count" viewBox="-2 -2 ${W + 6} ${H + 9}" role="img" aria-label="Blocks to add on a mat of hundreds, tens and ones. Top: ${say(a)}. Plus, under it: ${say(b)}.">${s}</svg>`;
}

/** A number in blocks to take away from (Grade 2 Topic 11): a place-value mat (hundreds, tens, ones named on top) with
 *  the first number's blocks, and `away` ([flats, rods, cubes]) crossed out: each faded with a red slash, the last ones
 *  first. `brk` [hundred, ten]: a flat broken into 10 rods (a dashed outline in the tens column) and a rod broken into 10
 *  cubes (a dashed outline in the ones column); crossed-out rods and cubes come from the whole ones first, then from the
 *  broken group. With both and no whole rod, the rod broken for the ones comes from the broken flat (its group has 9). */
export function placeSub(a: [number, number, number], away: [number, number, number], brk: [boolean, boolean] = [false, false]): string {
  const [h, t, o] = a, [bh, bt] = brk, fw = 10 * c + d + 10, rw = c + d + 7, gr = c + 4, gap = 26, x0 = 18;
  const flats = h - (bh ? 1 : 0), fromFlat = bt && t === 0 ? 1 : 0, rods = t - (bt && t > 0 ? 1 : 0), groupRods = bh ? 10 - fromFlat : 0;
  // flats in rows of 2 (3 or 4 flats) or 3 (5 or 6), so the picture stays narrow and its cubes big enough on a phone
  const per = flats <= 2 ? Math.max(1, flats) : flats <= 4 ? 2 : 3, lines = Math.max(1, Math.ceil(flats / per));
  const gW = (k: number) => k * gr + 12; // a dashed group of k rods
  const xH = x0, xT = xH + per * fw + gap, xG = xT + rods * rw + (rods ? 6 : 0), xO = xG + (groupRods ? gW(groupRods) + 10 : 0) + gap;
  const xC = xO + (o ? 2 * (c + 10) + 6 : 0), W = xC + (bt ? 2 * (c + 10) + 20 : 0) + 16;
  const y = 52, rowH = lines * fw, H = y + rowH + 12, top = y + (lines - 1) * fw, base = top + 10 * c;
  let s = `<rect class="bgc" x="2" y="5" width="${W}" height="${H}" rx="10" fill="#2b124826"/><rect class="bgc" x="0" y="0" width="${W}" height="${H}" rx="10" fill="#fffaf0" ${S}/>`;
  const head = (x: number, tx: string) => `<text x="${x}" y="28" font-size="22" font-weight="700" fill="#7a5a3a">${tx}</text>`;
  s += head(xH, "hundreds") + head(xT - 6, "tens") + head(xO - 8, "ones");
  s += `<path d="M${xT - gap / 2} 36V${H - 10}M${xO - gap / 2} 36V${H - 10}" stroke="#d8c8a8" stroke-width="1.6" stroke-dasharray="5 4"/>`;
  /** A block's box crossed out: faded, then a red slash from bottom left to top right. */
  const cross = (x: number, yy: number, w: number, hh: number, sw = 3) => `<rect x="${x - 2}" y="${yy - d - 2}" width="${w + d + 4}" height="${hh + d + 4}" fill="#fffaf0" opacity=".5"/><path d="M${x - 2} ${yy + hh + 2}L${x + w + d + 2} ${yy - d - 2}" stroke="#c0392b" stroke-width="${sw}" stroke-linecap="round"/>`;
  const dash = (x: number, yy: number, w: number, hh: number) => `<rect x="${x}" y="${yy}" width="${w}" height="${hh}" rx="6" fill="none" stroke="#8a7bb0" stroke-width="1.8" stroke-dasharray="5 4"/>`;
  // hundreds: whole flats, the last ones crossed out
  const fxy = (i: number): [number, number] => [xH + (i % per) * fw, y + Math.floor(i / per) * fw];
  for (let i = 0; i < flats; i++) s += flat(...fxy(i));
  for (let i = flats - Math.min(flats, away[0]); i < flats; i++) s += cross(...fxy(i), 10 * c, 10 * c, 4);
  // tens: whole rods, then the broken flat's rods in a dashed outline; crossed out from the whole rods first
  for (let i = 0; i < rods; i++) s += rod(xT + i * rw, top);
  if (groupRods) { s += dash(xG, top - d - 6, gW(groupRods), 10 * c + d + 12); for (let i = 0; i < groupRods; i++) s += rod(xG + 6 + i * gr, top); }
  const rodsAway = Math.min(rods, away[1]), groupAway = Math.min(groupRods, away[1] - rodsAway);
  for (let i = rods - rodsAway; i < rods; i++) s += cross(xT + i * rw, top, c, 10 * c);
  for (let i = groupRods - groupAway; i < groupRods; i++) s += cross(xG + 6 + i * gr, top, c, 10 * c, 2.4);
  // ones: whole cubes in two columns from the bottom, then the broken rod's 10 cubes in a dashed outline
  const cxy = (x: number, i: number): [number, number] => [x + (i % 2) * (c + 10), base - c - Math.floor(i / 2) * (c + 9)];
  for (let i = 0; i < o; i++) s += unit(...cxy(xO, i));
  if (bt) { s += dash(xC - 4, base - 5 * (c + 9) - d - 4, 2 * (c + 10) + 12, 5 * (c + 9) + d + 8); for (let i = 0; i < 10; i++) s += unit(...cxy(xC + 4, i)); }
  const onesAway = Math.min(o, away[2]), brAway = Math.min(bt ? 10 : 0, away[2] - onesAway);
  for (let i = o - onesAway; i < o; i++) s += cross(...cxy(xO, i), c, c, 3);
  for (let i = 10 - brAway; i < 10; i++) s += cross(...cxy(xC + 4, i), c, c, 3);
  const pl = (k: number, one: string, many: string) => `${k} ${k === 1 ? one : many}`;
  const said = `${pl(flats, "flat", "flats")}, ${pl(rods, "rod", "rods")}${groupRods ? ` and a broken flat of ${groupRods} rods` : ""}, ${pl(o, "cube", "cubes")}${bt ? " and a broken rod of 10 cubes" : ""}`;
  return `<svg class="art qz-count" viewBox="-2 -2 ${W + 6} ${H + 9}" role="img" aria-label="Blocks on a mat of hundreds, tens and ones: ${said}. Crossed out: ${pl(away[0], "flat", "flats")}, ${pl(away[1], "rod", "rods")} and ${pl(away[2], "cube", "cubes")}.">${s}</svg>`;
}
