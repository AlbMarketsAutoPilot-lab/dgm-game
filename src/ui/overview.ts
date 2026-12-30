// The whole board (the info area, owner 15 Oct): where am I, and what is ahead of me?
// A labyrinth spiral of plain paper squares with thin ink walls between the rings, as big as the panel allows. No
// numbers: good squares have a green frame (and ▲), bad squares a red frame (and ▼), the Swap Market a blue one (◆).
// Tap any square to see what happens there; where squares are too small to tap, the first tap zooms in.
// The squares the current player can reach with one throw of 1–5 show a small die face.
import type { Board3 } from "../engine/v3";
import { type BoardLayout, type Place as Pos, type Point, designFor, layoutFor, pointOf } from "../render/layout";
import { INK, PAPER, catColor } from "../render/palette";

/** Squares smaller than this on screen (px) are zoomed in on first. */
const TAP = 40;
import { PLAYERS, tokenSvg } from "./players";
import { artFor } from "../render/art";
import { esc } from "../render/html";

const U = 100;
const WALL = "#3b1f5e";
const PIPS: Record<number, [number, number][]> = {
  1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
  5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
};

/**
 * How far one throw of each face moves a token, for the faces that can end a move: 1–5. A 6 always throws again and
 * adds up (R2), so a token never stops 6 squares ahead (audit, 15 Oct). A doubled throw (R9) moves twice as far.
 */
export const reachSteps = (double: boolean): { face: number; steps: number }[] =>
  [1, 2, 3, 4, 5].map((face) => ({ face, steps: double ? 2 * face : face }));

export class Overview {
  layout!: BoardLayout;
  private readonly board: Board3;
  private svg!: SVGSVGElement;
  /** The die faces, over the board with the same view (they change once a turn at most). */
  private live!: SVGSVGElement;
  /**
   * P1 (owner approved, 15 Oct): the tokens are page elements over the board, not part of its drawing. A glide inside
   * the drawing made the browser lay out and repaint the whole board on every frame of every hop (measured:
   * 3.4× the work on a slow phone); a page element glides on the graphics chip.
   */
  private readonly tokenLayer: HTMLElement;
  /** The part of the board shown (the viewBox), for placing the tokens. */
  private box = { x: 0, y: 0, w: 1, h: 1 };
  private tokenSize = 0;
  private tokens: HTMLElement[] = [];
  private readonly places: Pos[] = [];
  private reach!: SVGGElement;
  private readonly end: number;
  private full = "";
  private readonly zoomOut: HTMLButtonElement;
  private zoomed = false;
  /** What is shown, so the board can be drawn again in another shape (the screen turned). */
  private current = -1;
  private reachFrom: Pos | null = null;
  private reachDouble = false;
  /** The square that has the board's Tab stop (U5). */
  private focusPos = 0;
  private design = "";

  constructor(private readonly host: HTMLElement, board: Board3, private readonly players: number, private readonly onPick: (pos: Pos) => void) {
    this.board = board;
    this.end = board.endTile;
    for (let i = 0; i < players; i++) this.places.push(0);
    this.zoomOut = document.createElement("button");
    this.zoomOut.className = "zoom-out";
    this.zoomOut.textContent = "Whole board";
    this.zoomOut.hidden = true;
    this.zoomOut.onclick = () => this.zoom(null);
    this.tokenLayer = document.createElement("div");
    this.tokenLayer.className = "ov-tokens";
    this.tokenLayer.setAttribute("aria-hidden", "true");
    host.append(this.tokenLayer, this.zoomOut);
    this.build();
    // the board takes the shape that gives the biggest squares in its panel (owner: no empty space)
    new ResizeObserver(() => {
      if (designFor(board, host.clientWidth, host.clientHeight).join("x") !== this.design) this.build();
      else this.layoutTokens();
    }).observe(host);
  }

  private build(): void {
    const host = this.host, board = this.board, players = this.players, onPick = this.onPick;
    this.design = designFor(board, host.clientWidth, host.clientHeight).join("x");
    const L = (this.layout = layoutFor(board, host.clientWidth, host.clientHeight)), B = L.bounds;
    this.zoomed = false;
    this.zoomOut.hidden = true;
    const P = (p: Point) => ({ x: (p.x - B.x) * U, y: (p.y - B.y) * U });
    const M = L.maze, m = P({ x: M.x, y: M.y });
    let s = `<rect x="${m.x}" y="${m.y}" width="${M.w * U}" height="${M.h * U}" rx="22" fill="${WALL}"/>`;
    // the road: openings in the wall where it steps into the next ring, and on to the festival
    // An opening is a thin arrow through the wall, not a strip of paper: it must never look like a square (audit).
    const link = (a: Point, b: Point) => {
      const p = P(a), q = P(b), ang = (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI, mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2;
      return `<line x1="${p.x}" y1="${p.y}" x2="${q.x}" y2="${q.y}" stroke="#f2c230" stroke-width="12" stroke-linecap="round"/>`
        + `<path d="M-14 -18L6 0-14 18" transform="translate(${mx} ${my}) rotate(${ang})" fill="none" stroke="#f2c230" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>`;
    };
    // squares touch (at most 1.11 apart); only a step into the next ring crosses a wall (1.14 or more)
    for (let n = 1; n < board.lastTile; n++) if (Math.hypot(L.squares[n + 1].x - L.squares[n].x, L.squares[n + 1].y - L.squares[n].y) > 1.12) s += link(L.squares[n], L.squares[n + 1]);
    { // the last square points into the festival: the arrow stops at its edge
      const q = L.squares[board.lastTile], E = L.endPad, edge = { x: Math.max(E.center.x - E.w / 2, Math.min(E.center.x + E.w / 2, q.x)), y: Math.max(E.center.y - E.h / 2, Math.min(E.center.y + E.h / 2, q.y)) };
      // start at the square's own edge, so the arrow sits in the gap and is not hidden under the square
      const dx = edge.x - q.x, dy = edge.y - q.y, k = Math.abs(dx) > Math.abs(dy) ? 0.5 / Math.abs(dx) : 0.5 / Math.abs(dy || 1);
      s += link({ x: q.x + dx * k, y: q.y + dy * k }, edge);
    }
    // the squares
    for (let n = 1; n <= board.lastTile; n++) {
      const c = P(L.squares[n]), h = L.heading[n], horiz = Math.abs(h.x) > Math.abs(h.y), a = L.along[n] * U;
      const w = (horiz ? a : U) - 4, ht = (horiz ? U : a) - 4, t = board.tiles[n];
      const frame = t ? catColor(t.cat) : null;
      const kind = t ? (t.cat === "R" ? ", good square" : t.cat === "P" ? ", bad square" : ", swap square") : "";
      s += `<g class="pick sq" data-pos="${n}" tabindex="-1" role="button" aria-label="Square ${n}${kind}"><rect x="${c.x - w / 2}" y="${c.y - ht / 2}" width="${w}" height="${ht}" rx="7" fill="${PAPER}" stroke="${INK}" stroke-opacity=".35" stroke-width="3"/>`;
      if (frame) {
        s += `<rect x="${c.x - w / 2 + 7}" y="${c.y - ht / 2 + 7}" width="${w - 14}" height="${ht - 14}" rx="6" fill="none" stroke="${frame}" stroke-width="10"/>`
          + `<path d="${t!.cat === "R" ? `M${c.x + w / 2 - 34} ${c.y - ht / 2 + 34}l10-14 10 14z` : t!.cat === "P" ? `M${c.x + w / 2 - 34} ${c.y - ht / 2 + 20}l10 14 10-14z` : `M${c.x + w / 2 - 24} ${c.y - ht / 2 + 16}l10 11-10 11-10-11z`}" fill="${frame}"/>`;
      } else if (n % 3 === 1) { // which way the road goes
        const ang = (Math.atan2(h.y, h.x) * 180) / Math.PI;
        s += `<path d="M-8 -12l12 12-12 12" transform="translate(${c.x} ${c.y}) rotate(${ang})" fill="none" stroke="${INK}" stroke-opacity=".3" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
      }
      s += `</g>`;
    }
    // Home (four squares long: everyone waits here) and the destination
    const home = board.moments?.home?.title ?? "Home", dest = board.destination?.name ?? "";
    const sp = P(L.start.center), sw = L.start.w * U - 4, sh = U - 4;
    s += `<g class="pick" data-pos="0" tabindex="-1" role="button" aria-label="${esc(home)}"><rect x="${sp.x - sw / 2}" y="${sp.y - sh / 2}" width="${sw}" height="${sh}" rx="10" fill="#fff4c8" stroke="${INK}" stroke-width="7"/>`
      + `<text x="${sp.x}" y="${sp.y - sh / 2 + 34}" text-anchor="middle" class="ov-sub">${esc(home)}</text></g>`; // the tokens wait below it (U4)
    // The destination, a golden plaza in the middle of the spiral with its lanterns
    const e = P(L.endPad.center), ew = L.endPad.w * U - 8, eh = L.endPad.h * U - 8, pic = Math.min(ew * 0.8, eh * 0.62), big = ew >= 180 && eh >= 150;
    s += `<g class="pick" data-pos="${board.endTile}" tabindex="-1" role="button" aria-label="${esc(dest)}"><rect x="${e.x - ew / 2}" y="${e.y - eh / 2}" width="${ew}" height="${eh}" rx="24" fill="#f2c230" stroke="${INK}" stroke-width="8"/>`
      + `<rect x="${e.x - ew / 2 + 14}" y="${e.y - eh / 2 + 14}" width="${ew - 28}" height="${eh - 28}" rx="14" fill="#fff4c8" stroke="${INK}" stroke-width="3" stroke-dasharray="10 8"/>`
      + (big ? artFor(board.destination?.icon ?? "lanterns", dest).replace("<svg ", `<svg x="${e.x - pic / 2}" y="${e.y - eh / 2 + 22}" width="${pic}" height="${pic}" `)
        + `<text x="${e.x}" y="${e.y + eh / 2 - 30}" text-anchor="middle" class="ov-fest" style="font-size:${Math.min(46, (ew - 40) / (dest.length * 0.42))}px">${esc(dest)}</text>`
        : `<path d="M0 -30l8 17 19 3-14 13 4 19-17-9-17 9 4-19-14-13 19-3z" transform="translate(${e.x} ${e.y})" fill="#f2c230" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`)
      + `</g>`;
    const view = `viewBox="0 0 ${B.w * U} ${B.h * U}" preserveAspectRatio="xMidYMid meet"`;
    const markup = `<svg class="overview-board" ${view} role="group" aria-label="The whole board">${s}</svg>`
      + `<svg class="overview-live" ${view} aria-hidden="true">`
      + `<g class="reach"></g></svg>`;
    const tmp = document.createElement("div");
    tmp.innerHTML = markup;
    const svg = tmp.firstElementChild as SVGSVGElement, live = tmp.lastElementChild as SVGSVGElement;
    if (this.svg) { this.svg.replaceWith(svg); this.live.replaceWith(live); } else host.prepend(svg, live);
    this.svg = svg;
    this.live = live;
    this.reach = live.querySelector(".reach")!;
    this.full = `0 0 ${B.w * U} ${B.h * U}`;
    // U5, the keyboard: the board is one Tab stop; the arrow keys walk the road (Home, Start … the festival), Enter or
    // Space tells what the square does. The square last visited keeps the Tab stop.
    const order = [0, ...Array.from({ length: board.lastTile }, (_, i) => i + 1), board.endTile];
    const pickOf = (pos: number) => this.svg.querySelector<SVGGElement>(`.pick[data-pos="${pos}"]`)!;
    pickOf(order.includes(this.focusPos) ? this.focusPos : 0).setAttribute("tabindex", "0");
    this.svg.addEventListener("keydown", (ev) => {
      const g = (ev.target as Element).closest<SVGGElement>(".pick");
      if (!g) return;
      const i = order.indexOf(Number(g.dataset.pos)), step: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1, PageDown: 10, PageUp: -10 };
      let to = i;
      if (ev.key in step) to = Math.max(0, Math.min(order.length - 1, i + step[ev.key]));
      else if (ev.key === "Home") to = 0;
      else if (ev.key === "End") to = order.length - 1;
      else if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); onPick(order[i]); return; }
      else return;
      ev.preventDefault();
      g.setAttribute("tabindex", "-1");
      const next = pickOf(order[to]);
      next.setAttribute("tabindex", "0");
      next.focus();
      this.focusPos = order[to];
    });
    this.svg.addEventListener("click", (ev) => {
      const g = (ev.target as Element).closest<SVGGElement>(".pick");
      if (!g) return;
      if (!this.zoomed && Math.min(this.svg.clientWidth / L.bounds.w, this.svg.clientHeight / L.bounds.h) < TAP) return this.zoom(ev);
      onPick(Number(g.dataset.pos));
    });
    this.box = { x: 0, y: 0, w: B.w * U, h: B.h * U };
    if (!this.tokens.length) for (let i = 0; i < players; i++) {
      const t = document.createElement("div");
      t.className = "ov-token";
      t.dataset.seat = String(i);
      t.innerHTML = this.tokenHtml(i);
      this.tokenLayer.append(t);
      this.tokens.push(t);
    }
    this.layoutTokens();
    if (this.current >= 0) this.setCurrent(this.current);
    this.setReach(this.reachFrom, this.reachDouble);
  }

  /** A token on the board: the seat's token (or its gift, M7) with the dashed halo of the player whose turn it is. */
  private tokenHtml(i: number): string {
    return `<svg viewBox="-60 -60 120 120"><circle class="halo" r="58" fill="none" stroke="${INK}" stroke-width="8" stroke-dasharray="14 10"/>`
      + `<g transform="translate(-40 -40) scale(.8)">${tokenSvg(i).replace(/^<svg[^>]*>|<\/svg>$/g, "")}</g></svg>`;
  }

  /** Draws the tokens again (M7: a person's gift, once their nickname is known). */
  refreshTokens(): void {
    this.tokens.forEach((t, i) => { t.innerHTML = this.tokenHtml(i); });
  }

  /** Back to the whole board (a new turn). */
  zoomOutAll(): void {
    if (this.zoomed) this.zoom(null);
  }

  /** Zooms in around a tap so the squares are big enough to tap (null = the whole board again). */
  private zoom(ev: MouseEvent | null): void {
    if (!ev) { this.view(this.full); this.zoomed = false; this.zoomOut.hidden = true; return; }
    const r = this.svg.getBoundingClientRect(), B = this.layout.bounds;
    const fit = Math.min(r.width / B.w, r.height / B.h); // px per unit now
    const k = Math.max(1.5, 54 / fit), vw = (r.width / fit / k) * U, vh = (r.height / fit / k) * U;
    // the tapped point in board coordinates (the drawing is centered in the svg)
    const ox = (r.width - B.w * fit) / 2, oy = (r.height - B.h * fit) / 2;
    const bx = ((ev.clientX - r.left - ox) / fit) * U, by = ((ev.clientY - r.top - oy) / fit) * U;
    // the tapped square in the middle, but never past the board's edge (audit: a top-row tap showed half a panel of nothing)
    const keep = (v: number, size: number, full: number) => (size >= full ? (full - size) / 2 : Math.max(0, Math.min(full - size, v)));
    const x = keep(bx - vw / 2, vw, B.w * U), y = keep(by - vh / 2, vh, B.h * U);
    this.view(`${x} ${y} ${vw} ${vh}`);
    this.zoomed = true;
    this.zoomOut.hidden = false;
  }

  /** The part of the board shown, on both layers. */
  private view(box: string): void {
    this.svg.setAttribute("viewBox", box);
    this.live.setAttribute("viewBox", box);
    const [x, y, w, h] = box.split(" ").map(Number);
    this.box = { x, y, w, h };
    this.layoutTokens();
  }

  /** Puts a token on a place (the token glides there). */
  setPlace(seat: number, pos: Pos): void {
    this.places[seat] = pos;
    this.layoutTokens();
  }

  /** Highlights the player whose turn it is. */
  setCurrent(seat: number): void {
    this.current = seat;
    this.tokens.forEach((t, i) => t.classList.toggle("current", i === seat));
    this.tokens[seat].parentNode!.append(this.tokens[seat]);
  }

  /** Die faces on the squares one throw reaches from `pos` (null = none), see `reachSteps`. */
  setReach(pos: Pos | null, double = false): void {
    this.reachFrom = pos;
    this.reachDouble = double;
    let s = "";
    if (pos !== null && pos > 0) {
      for (const { face, steps } of reachSteps(double)) {
        const n = this.ahead(pos, steps);
        if (n === null) break;
        const c = this.px(pointOf(this.layout, n));
        s += `<g transform="translate(${c.x - 30} ${c.y + 6})"><rect x="-17" y="-17" width="34" height="34" rx="8" fill="#fffdf6" stroke="${INK}" stroke-width="4"/>`
          + PIPS[face].map(([dx, dy]) => `<circle cx="${dx * 8.5}" cy="${dy * 8.5}" r="3.6" fill="${INK}"/>`).join("") + `</g>`;
      }
    }
    this.reach.innerHTML = s;
  }

  /** The place k squares ahead along the road (no further than END). */
  private ahead(pos: Pos, k: number): Pos | null {
    const n = pos + k;
    return n > this.end ? null : n;
  }

  private px(p: Point): Point {
    const B = this.layout.bounds;
    return { x: (p.x - B.x) * U, y: (p.y - B.y) * U };
  }

  /** Tokens on the same place sit side by side; on the Home pad, each in its own place. */
  private layoutTokens(): void {
    const key = (pos: Pos) => (pos <= 0 ? "pad" : String(pos));
    const groups = new Map<string, number[]>();
    this.places.forEach((pos, i) => { groups.set(key(pos), [...(groups.get(key(pos)) ?? []), i]); });
    // board units → pixels of the token layer, as the drawing is fitted ("meet") into the same box
    const W = this.tokenLayer.clientWidth, H = this.tokenLayer.clientHeight, b = this.box, zoom = Math.min(W / b.w, H / b.h) || 0;
    const ox = (W - b.w * zoom) / 2 - b.x * zoom, oy = (H - b.h * zoom) / 2 - b.y * zoom, size = Math.round(120 * zoom);
    if (size !== this.tokenSize) { this.tokenSize = size; this.tokens.forEach((t) => { t.style.width = t.style.height = `${size}px`; }); }
    this.places.forEach((pos, i) => {
      const t = this.tokens[i];
      const same = groups.get(key(pos))!, k = same.indexOf(i), n = same.length, pad = key(pos) === "pad";
      const c = this.px(pointOf(this.layout, pos));
      let dx = 0, dy = 0, scale = "";
      // At Home each seat has its own place, smaller and in the lower half: the "Home" label above stays readable (U4)
      if (pad) { dx = (i - 1.5) * U; dy = 20; scale = " scale(.6)"; }
      // Home Town's bonus (owner, 30 Dec 2026): players sharing a square stand inside it, two side by side, three or four in two rows
      else if (n > 1) { dx = (k % 2 ? 1 : -1) * U * 0.21; dy = n > 2 ? (k < 2 ? -1 : 1) * U * 0.21 : 0; scale = " scale(.52)"; }
      t.style.opacity = "1";
      const x = ox + (c.x + dx) * zoom - size / 2, y = oy + (c.y + dy) * zoom - size / 2;
      t.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)${scale}`;
    });
    // the notifications sit over the destination's square, as big as it (owner, 27 Nov 2026); when the board is zoomed
    // in and the square is out of view, they stay inside the board panel
    const E = this.layout.endPad, ec = this.px(E.center), ew = (E.w * U - 8) * zoom, eh = (E.h * U - 8) * zoom;
    const hw = this.host.clientWidth, hh = this.host.clientHeight, lx = this.tokenLayer.offsetLeft, ly = this.tokenLayer.offsetTop;
    const keep = (v: number, size: number, full: number) => Math.max(0, Math.min(full - size, v));
    const st = this.host.style;
    st.setProperty("--end-x", `${keep(lx + ox + ec.x * zoom - ew / 2, ew, hw).toFixed(1)}px`);
    st.setProperty("--end-y", `${keep(ly + oy + ec.y * zoom - eh / 2, eh, hh).toFixed(1)}px`);
    st.setProperty("--end-w", `${Math.min(ew, hw).toFixed(1)}px`);
    st.setProperty("--end-h", `${Math.min(eh, hh).toFixed(1)}px`);
    const where = (pos: Pos) => pos <= 0 ? "at Home" : pos === this.end ? `at ${this.board.destination?.name ?? "the end"}` : `on square ${pos}`;
    this.svg.setAttribute("aria-label", `The whole board. ${this.places.map((pos, i) => `${PLAYERS[i].name} ${where(pos)}`).join(", ")}.`);
  }

}
