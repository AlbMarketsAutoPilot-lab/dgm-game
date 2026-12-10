// Math mode M9 (Grade 1, Topic 13 "Time and Money"): a clock face with its two hands, a digital clock, and US coins.
// Every picture is drawn from its data (where each hand points, the time on the display, the coins in order), so the
// test can check every answer from that data. The game's style: the purple ink outline, soft shadows, paper cards.
import { C, INK, S, S2 } from "./art-kit";

const f2 = (n: number) => n.toFixed(2);
const card = (W: number, H: number) => `<rect class="bgc" x="2" y="5" width="${W}" height="${H}" rx="10" fill="#2b124826"/><rect class="bgc" x="0" y="0" width="${W}" height="${H}" rx="10" fill="#fffaf0" ${S}/>`;
const svg = (W: number, H: number, label: string, body: string) => `<svg class="art qz-count" viewBox="-2 -2 ${W + 6} ${H + 9}" role="img" aria-label="${label}">${body}</svg>`;

/** A clock face. `hour`: where the short hand points, in hours on the dial (7.5 = halfway from 7 to 8); `minute`: where
 * the long hand points, in minutes (30 = at the 6). `nums` "quarter": only 12, 3, 6 and 9 are written; `hide`: that hand
 * is not drawn (a hand to find). */
export function clock(hour: number, minute: number, nums: "all" | "quarter" = "all", hide?: "hour" | "minute"): string {
  const W = 170, H = 170, cx = 85, cy = 85, R = 72;
  const at = (turn: number, r: number): [number, number] => [cx + r * Math.sin(turn * 2 * Math.PI), cy - r * Math.cos(turn * 2 * Math.PI)];
  let s = card(W, H) + `<circle cx="${cx + 2}" cy="${cy + 3}" r="${R}" fill="#2b124822"/><circle cx="${cx}" cy="${cy}" r="${R}" fill="${C.gold}" ${S}/><circle cx="${cx}" cy="${cy}" r="${R - 7}" fill="${C.white}" ${S2}/>`;
  for (let k = 0; k < 60; k++) {
    const [x1, y1] = at(k / 60, R - 9), [x2, y2] = at(k / 60, k % 5 ? R - 12 : R - 15);
    s += `<path d="M${f2(x1)} ${f2(y1)}L${f2(x2)} ${f2(y2)}" stroke="${INK}" stroke-width="${k % 5 ? 1 : 2}" opacity="${k % 5 ? 0.45 : 0.8}"/>`;
  }
  for (let n = 1; n <= 12; n++) {
    if (nums === "quarter" && n % 3) continue;
    const [x, y] = at(n / 12, R - 23);
    s += `<text x="${f2(x)}" y="${f2(y + 6)}" text-anchor="middle" font-size="16" font-weight="800" fill="${INK}">${n}</text>`;
  }
  const hand = (turn: number, len: number, w: number, fill: string) => {
    const [x, y] = at(turn, len), [bx, by] = at(turn + 0.5, 9);
    return `<path d="M${f2(bx)} ${f2(by)}L${f2(x)} ${f2(y)}" stroke="${INK}" stroke-width="${w + 3}" stroke-linecap="round"/><path d="M${f2(bx)} ${f2(by)}L${f2(x)} ${f2(y)}" stroke="${fill}" stroke-width="${w}" stroke-linecap="round"/>`;
  };
  if (hide !== "minute") s += hand(minute / 60, R - 36, 4, "#3d74c4");
  if (hide !== "hour") s += hand(hour / 12, R - 49, 7, C.red);
  s += `<circle cx="${cx}" cy="${cy}" r="5.5" fill="${C.gold}" ${S2}/>`;
  const say = hide === "minute" ? `the short hand points at ${f2(hour)}, no long hand` : hide === "hour" ? `the long hand points at minute ${minute}, no short hand` : `the short hand points at ${f2(hour)}, the long hand at minute ${minute}`;
  return svg(W, H, `A clock: ${say}.`, s);
}

/** A digital clock showing h:mm. */
export function digital(h: number, m: number): string {
  const W = 170, H = 84, t = `${h}:${String(m).padStart(2, "0")}`;
  const s = card(W, H) + `<rect x="14" y="12" width="${W - 28}" height="${H - 24}" rx="10" fill="${C.dark}" ${S}/><rect x="22" y="19" width="${W - 44}" height="${H - 38}" rx="5" fill="#1f3a2a"/>`
    + `<text x="${W / 2}" y="${H / 2 + 12}" text-anchor="middle" font-size="34" font-weight="800" font-family="ui-monospace, Menlo, Consolas, monospace" fill="#7cf29a">${t}</text>`;
  return svg(W, H, `A digital clock showing ${t}.`, s);
}

/** US coins: penny, nickel, dime, quarter; from Topic 16 also the half dollar (h) and the dollar coin (u). */
export type Coin = "p" | "n" | "d" | "q" | "h" | "u";
export const COIN_VALUE: Record<Coin, number> = { p: 1, n: 5, d: 10, q: 25, h: 50, u: 100 };
const COIN_R: Record<Coin, number> = { p: 21, n: 23, d: 19, q: 26, h: 28.5, u: 27 };
/** One coin centred at x, y: its size and colour as in life (the penny copper, the others silver), its value written. */
function coin(c: Coin, x: number, y: number): string {
  const r = COIN_R[c], copper = c === "p", gold = c === "u", fill = copper ? "#d98b55" : gold ? "#e9c45a" : "#cfd6de", rim = copper ? "#b0673a" : gold ? "#b48a22" : "#9aa5b1", ink = copper ? "#6e2f1f" : gold ? "#5a3d0a" : "#3a2f45";
  const ridges = c === "d" || c === "q" || c === "h" ? Array.from({ length: 24 }, (_, k) => { const a = (k / 24) * 2 * Math.PI; return `M${f2(x + (r - 1) * Math.sin(a))} ${f2(y - (r - 1) * Math.cos(a))}L${f2(x + (r - 4) * Math.sin(a))} ${f2(y - (r - 4) * Math.cos(a))}`; }).join("") : "";
  return `<circle cx="${x + 1.5}" cy="${y + 2.5}" r="${r}" fill="#2b124822"/><circle cx="${x}" cy="${y}" r="${r}" fill="${rim}" ${S2}/>`
    + (ridges ? `<path d="${ridges}" stroke="#ffffff" stroke-width="1" opacity=".6"/>` : "")
    + `<circle cx="${x}" cy="${y}" r="${r - 4}" fill="${fill}" stroke="${rim}" stroke-width="1.2"/><path d="M${f2(x - r * 0.55)} ${f2(y - r * 0.35)}A${r * 0.62} ${r * 0.62} 0 0 1 ${f2(x + r * 0.2)} ${f2(y - r * 0.62)}" stroke="#ffffff" stroke-width="2" fill="none" opacity=".55" stroke-linecap="round"/>`
    + `<text x="${x}" y="${f2(y + 5.5)}" text-anchor="middle" font-size="${c === "q" || c === "h" || c === "u" ? 16 : 15}" font-weight="800" fill="${ink}">${c === "u" ? "$1" : `${COIN_VALUE[c]}¢`}</text>`;
}
const COIN_NAME: Record<Coin, string> = { p: "penny", n: "nickel", d: "dime", q: "quarter", h: "half dollar", u: "dollar coin" };
/** Coins in rows of up to 5, in the order given. */
export function coins(list: Coin[]): string {
  const per = Math.min(5, Math.max(1, list.length)), rows = Math.ceil(list.length / per), cw = 58, rh = 60, W = per * cw + 20, H = rows * rh + 16;
  let s = card(W, H);
  list.forEach((c, i) => (s += coin(c, 10 + (i % per) * cw + cw / 2, 8 + Math.floor(i / per) * rh + rh / 2)));
  return svg(W, H, `Coins: ${list.map((c) => `a ${COIN_NAME[c]}`).join(", ")}.`, s);
}

/** One US dollar bill at x, y (its top left corner), 104 × 50: green paper, a fine inner frame, the value in an oval in
 * the middle and in the four corners (Grade 2, Topic 8). */
function bill(v: number, x: number, y: number): string {
  const w = 104, h = 50, big = v >= 10 ? 21 : 23;
  const corner = (cx: number, cy: number) => `<text x="${cx}" y="${cy}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#2f5233">${v}</text>`;
  return `<rect x="${x + 1.5}" y="${y + 2.5}" width="${w}" height="${h}" rx="4" fill="#2b124822"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="#d6e7cc" stroke="#4f7a4f" stroke-width="1.6"/>`
    + `<rect x="${x + 4}" y="${y + 4}" width="${w - 8}" height="${h - 8}" rx="2.5" fill="none" stroke="#7fa57a" stroke-width="1" stroke-dasharray="3 2"/>`
    + `<ellipse cx="${x + w / 2}" cy="${y + h / 2}" rx="27" ry="17" fill="#eef6e8" stroke="#4f7a4f" stroke-width="1.3"/>`
    + `<text x="${x + w / 2}" y="${f2(y + h / 2 + big / 2.8)}" text-anchor="middle" font-size="${big}" font-weight="800" fill="#24452a">$${v}</text>`
    + corner(x + 13, y + 15) + corner(x + w - 13, y + 15) + corner(x + 13, y + h - 7) + corner(x + w - 13, y + h - 7);
}
/** Dollar bills in rows of up to 3 (in the order given), then coins in rows of up to 5 under them. */
export function cash(bills: number[], list: Coin[] = []): string {
  const bw = 112, bh = 58, per = Math.min(3, Math.max(1, bills.length)), bRows = Math.ceil(bills.length / per);
  const cPer = Math.min(5, Math.max(1, list.length)), cRows = Math.ceil(list.length / cPer), cw = 58, rh = 60;
  const W = Math.max(bills.length ? per * bw + 16 : 0, list.length ? cPer * cw + 20 : 0), H = bRows * bh + cRows * rh + 14;
  let s = card(W, H);
  const bx0 = (W - per * bw) / 2 + 4;
  bills.forEach((v, i) => (s += bill(v, bx0 + (i % per) * bw, 9 + Math.floor(i / per) * bh)));
  const cx0 = (W - cPer * cw) / 2, cy0 = 7 + bRows * bh;
  list.forEach((c, i) => (s += coin(c, cx0 + (i % cPer) * cw + cw / 2, cy0 + Math.floor(i / cPer) * rh + rh / 2)));
  const said = [...bills.map((v) => `a $${v} bill`), ...list.map((c) => `a ${COIN_NAME[c]}`)].join(", ");
  return svg(W, H, `Money: ${said}.`, s);
}
