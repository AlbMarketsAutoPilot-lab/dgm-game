// The Gifts page (M7, docs/prompts/MathMode.md Step M7, owner 30 Nov 2026): every nickname on this device with its rating,
// its math points and how many gifts it has unlocked; "See gifts" opens that player's own gifts. Over the whole screen,
// like Math Quizzes; opened from the start screen and the win popup, "Back" closes it. Every text a player sees is
// owner-approved, word for word.
import { esc } from "../render/html";
import { giftSvg } from "../render/art-gifts";
import { COLLECTIONS, GIFTS, chooseGift, giftsOf, withGifts, type Gift } from "../math/gifts";
import { findPerson, loadPeople, updatePerson, type MathPerson } from "../math/progress";
import { scoreOf } from "../math/records";

export const GT = {
  button: "Gifts", // the start screen, the win popup and Math Quizzes
  title: "Gifts",
  back: "Back",
  intro: "Math points unlock gift icons. A player can play games with one of their own icons instead of the token.",
  rating: (pc: number) => `Rating: ${pc}%`, // as in Math Quizzes
  points: (p: number, t: number) => `Points: ${p} of ${t}`, // as in Math Quizzes
  count: (n: number, t: number) => `Gifts: ${n} of ${t}`,
  see: "See gifts",
  noneTitle: "No gifts yet.",
  none: "Gifts belong to nicknames. Make a nickname in Math Quizzes and win math points to unlock gift icons.",
  // one player's gifts
  both: (points: string, gifts: string) => `${points} · ${gifts}`,
  frame: "Your icon plays inside your seat's colour, so every player is still told apart.",
  need: (n: number) => `You need ${n} math points to unlock this icon.`,
  use: "Use this icon to play games if you want.",
  playWith: "Play with this icon",
  chosen: "You play games with this icon.",
  token: "Play with my token",
};

/** One gift on a player's page: its picture and name; locked: greyed, and the points it needs; unlocked: "Play with this
 * icon"; the one chosen: marked, and "Play with my token". */
function giftCard(g: Gift, have: boolean, chosen: boolean): string {
  const state = chosen ? "chosen" : have ? "open" : "locked";
  const line = chosen ? GT.chosen : have ? GT.use : GT.need(g.points);
  return `<article class="g-gift ${state}"><div class="g-pic">${giftSvg(g.id)}</div><h4>${esc(g.name)}</h4><p>${esc(line)}</p>`
    + (have ? `<button class="g-pick${chosen ? "" : " primary"}" data-g="${esc(g.id)}">${esc(chosen ? GT.token : GT.playWith)}</button>` : "") + `</article>`;
}

/** One player's gifts: their points and gifts, the line about the seat's colour, then every gift by collection. */
function playerPage(p: MathPerson): string {
  const sc = scoreOf(p), have = new Set(giftsOf(p).map((g) => g.id)), count = GT.count(have.size, GIFTS.length);
  const top = sc.chapters.length ? GT.both(GT.points(sc.points, sc.total), count) : count;
  return `<div class="g-head"><p class="g-top">${esc(top)}</p><p class="g-frame">${esc(GT.frame)}</p></div>`
    + COLLECTIONS.map((c) => `<h3 class="g-coll">${esc(c)}</h3><div class="g-grid">`
      + GIFTS.filter((g) => g.collection === c).map((g) => giftCard(g, have.has(g.id), p.gift === g.id && have.has(g.id))).join("") + `</div>`).join("");
}

/** A row of 5 gifts: the last ones unlocked, then the next ones still to unlock (greyed), so every card shows where the
 * player stands. Pictures only: the line above it says how many. */
function strip(have: Gift[]): string {
  const own = new Set(have.map((g) => g.id)), next = GIFTS.filter((g) => !own.has(g.id));
  const row = [...have.slice(-3), ...next].slice(0, 5);
  return `<div class="g-strip" aria-hidden="true">${row.map((g) => `<span class="g-mini${own.has(g.id) ? "" : " locked"}">${giftSvg(g.id)}</span>`).join("")}</div>`;
}

/** One nickname: its name, rating, points and gifts (a nickname with no chapter done yet: only its gifts), its row of
 * gifts, and "See gifts". */
function card(p: MathPerson, i: number): string {
  const sc = scoreOf(p), have = giftsOf(p);
  return `<article class="r-card g-nick"><h3>${esc(p.nick)}</h3>`
    + (sc.chapters.length ? `<p class="g-line">${esc(GT.rating(sc.percent))}</p><p class="g-line">${esc(GT.points(sc.points, sc.total))}</p>` : "")
    + `<p class="g-line g-count">${esc(GT.count(have.length, GIFTS.length))}</p>${strip(have)}`
    + `<button class="primary g-see" data-i="${i}">${esc(GT.see)}</button></article>`;
}

/** No nickname on this device: the first gifts, still to unlock, and how to begin. */
function none(): string {
  return `<div class="g-none r-card">${strip([])}<h3>${esc(GT.noneTitle)}</h3><p>${esc(GT.none)}</p></div>`;
}

/** The Gifts page, over the whole screen; resolves when it is closed. "See gifts" shows one player's gifts on the same
 * page: its "Back" (and Esc, and Android's Back) returns to the list. Opened for one nickname (`nick`, from Math
 * Quizzes): that player's gifts, and "Back" closes the page. */
export function showGifts(nick?: string): Promise<void> {
  return new Promise((done) => {
    const el = document.createElement("div");
    el.className = "page gifts";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    const before = document.activeElement as HTMLElement | null;
    let back: () => void = () => {};
    const page = (title: string, body: string, onBack: () => void) => {
      el.setAttribute("aria-label", title);
      el.innerHTML = `<div class="page-top"><h2>${esc(title)}</h2><button class="primary r-back">${esc(GT.back)}</button></div>${body}`;
      back = onBack;
      const b = el.querySelector<HTMLButtonElement>(".r-back")!;
      b.onclick = () => back();
      return b;
    };
    // gifts already earned by points (a nickname from before M7, or points won elsewhere) are kept as the page opens
    const fresh = (p: MathPerson) => { const q = withGifts(p); if (q !== p) updatePerson(q); return q; };
    const list = () => {
      const people = loadPeople().map(fresh);
      page(GT.title, people.length ? `<div class="g-head"><p>${esc(GT.intro)}</p></div><div class="g-list">${people.map(card).join("")}</div>` : none(), close)
        .focus({ preventScroll: true });
      el.scrollTop = 0;
      el.querySelectorAll<HTMLButtonElement>(".g-see").forEach((b) => (b.onclick = () => player(people[Number(b.dataset.i)].nick, list)));
    };
    const player = (who: string, onBack: () => void, focus?: string) => {
      const found = findPerson(who);
      if (!found) return onBack();
      const p = fresh(found), top = el.scrollTop;
      const b = page(p.nick, `<div class="g-player">${playerPage(p)}</div>`, onBack);
      el.querySelectorAll<HTMLButtonElement>(".g-pick").forEach((x) => (x.onclick = () => {
        // "Play with this icon" chooses it; "Play with my token" goes back to the seat's token
        const now = findPerson(who) ?? p;
        updatePerson(chooseGift(now, now.gift === x.dataset.g ? null : x.dataset.g!));
        player(who, onBack, x.dataset.g);
      }));
      if (focus) { el.scrollTop = top; el.querySelector<HTMLButtonElement>(`.g-pick[data-g="${focus}"]`)?.focus({ preventScroll: true }); }
      else { el.scrollTop = 0; b.focus({ preventScroll: true }); }
    };
    const close = () => { document.removeEventListener("keydown", onKey); el.remove(); before?.focus?.({ preventScroll: true }); done(); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape" && !document.querySelector(".math-layer")) { e.preventDefault(); back(); } };
    document.addEventListener("keydown", onKey);
    document.body.append(el);
    if (nick) player(nick, close); else list();
  });
}
