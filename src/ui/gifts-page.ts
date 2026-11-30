// The Gifts page (M7, docs/prompts/MathMode.md Step M7, owner 30 Nov 2026): every nickname on this device with its rating,
// its math points and how many gifts it has unlocked; "See gifts" opens that player's own gifts. Over the whole screen,
// like Math Quizzes; opened from the start screen and the win popup, "Back" closes it. Every text a player sees is
// owner-approved, word for word.
import { esc } from "../render/html";
import { giftSvg } from "../render/art-gifts";
import { GIFTS, giftsOf, withGifts, type Gift } from "../math/gifts";
import { loadPeople, updatePerson, type MathPerson } from "../math/progress";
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
};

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

/** The Gifts page, over the whole screen; resolves when it is closed. `onPlayer` opens one player's gifts (work step 5). */
export function showGifts(onPlayer?: (nick: string) => Promise<void>): Promise<void> {
  return new Promise((done) => {
    const el = document.createElement("div");
    el.className = "page gifts";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    el.setAttribute("aria-label", GT.title);
    const before = document.activeElement as HTMLElement | null;
    const render = () => {
      // gifts already earned by points (a nickname from before M7, or points won elsewhere) are kept now
      const people = loadPeople().map((p) => { const q = withGifts(p); if (q !== p) updatePerson(q); return q; });
      el.innerHTML = `<div class="page-top"><h2>${esc(GT.title)}</h2><button class="primary r-back">${esc(GT.back)}</button></div>`
        + (people.length ? `<div class="g-head"><p>${esc(GT.intro)}</p></div><div class="g-list">${people.map(card).join("")}</div>` : none());
      const back = el.querySelector<HTMLButtonElement>(".r-back")!;
      back.onclick = close;
      back.focus({ preventScroll: true });
      el.querySelectorAll<HTMLButtonElement>(".g-see").forEach((b) => (b.onclick = () => {
        if (onPlayer) void onPlayer(people[Number(b.dataset.i)].nick).then(render);
      }));
    };
    const close = () => { document.removeEventListener("keydown", onKey); el.remove(); before?.focus?.({ preventScroll: true }); done(); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape" && !document.querySelector(".math-layer")) { e.preventDefault(); close(); } };
    document.addEventListener("keydown", onKey);
    document.body.append(el);
    render();
  });
}
