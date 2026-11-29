// The Records page (M6, docs/prompts/MathMode.md §5, owner 29 Nov 2026): the math points and lanterns of each nickname on
// this device. It replaces the win times of Step I phase E: all win timers and time measuring are gone. Over the whole
// screen, like the postcard album; opened from the start screen and from the win popup, "Back" closes it.
// Every text a player sees is owner-approved, word for word.
import { esc } from "../render/html";
import { loadPeople, mathOn, type MathPerson } from "../math/progress";
import { scoreOf } from "../math/records";
import { lanternRow } from "./lantern-row";

export const RT = {
  button: "Records",
  back: "Back",
  title: "Records",
  intro: "The math points and lanterns of each nickname on this device.", // N3
  rule: "The lanterns light up with the share of all points won. Each chapter counts once: the first time it is done in a game.", // N4
  rating: (pc: number) => `Rating: ${pc}%`, // owner, 29 Nov 2026: under the name
  points: (p: number, t: number) => `Points: ${p} of ${t}`, // as in the quiz (M3)
  details: "Details",
  nothing: "No chapter done yet. The lanterns light up after the first math quiz in a game.", // N5
  // no nickname on this device yet (N6 with Math mode on, N7 with it off)
  noneTitle: "No math records yet.",
  noneOn: "Every math quiz you take in a game wins points and lights the lanterns here.",
  noneOff: "With Math mode active, every math quiz you take in a game wins points and lights the lanterns here. You can activate it in a game, when you use a Bonus card.",
};

/** No nickname on this device: the 5 lanterns still unlit, and how they light up (N6 / N7). */
function none(): string {
  return `<div class="r-none"><div class="r-card r-none-card">${lanternRow(0)}<h3>${esc(RT.noneTitle)}</h3><p>${esc(mathOn() ? RT.noneOn : RT.noneOff)}</p></div></div>`;
}

/** One nickname: its name, its rating in %, its lanterns and its points, and "Details" (a nickname with no chapter done: N5 instead). */
function card(p: MathPerson, i: number): string {
  const sc = scoreOf(p), any = sc.chapters.length > 0;
  return `<article class="r-card r-nick"><h3>${esc(p.nick)}</h3>${any ? `<p class="r-rating">${esc(RT.rating(sc.percent))}</p>` : ""}${lanternRow(sc.halves)}`
    + (any ? `<p class="r-points">${esc(RT.points(sc.points, sc.total))}</p><button class="r-details" data-i="${i}">${esc(RT.details)}</button>`
      : `<p class="r-nothing">${esc(RT.nothing)}</p>`)
    + `</article>`;
}

/** Every nickname on this device, in the order they were made (each person's own progress, not a ranking). */
function list(people: MathPerson[]): string {
  return `<div class="r-head"><p class="r-intro">${esc(RT.intro)}</p><p class="r-rule">${esc(RT.rule)}</p></div>`
    + `<div class="r-list">${people.map(card).join("")}</div>`;
}

/** The win times of Step I phase E, no longer kept (M6): taken off the device. */
const OLD_TIMES = "dgm.records.v1";

export function dropWinTimes(): void {
  try {
    localStorage.removeItem(OLD_TIMES);
  } catch {
    // storage blocked: nothing was kept there either
  }
}

/** The Records, over the whole screen; resolves when it is closed. */
export function showRecords(): Promise<void> {
  return new Promise((done) => {
    const el = document.createElement("div");
    el.className = "album records"; // the album's page: over everything, Back at the top
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    el.setAttribute("aria-label", RT.title);
    const people = loadPeople();
    el.innerHTML = `<div class="album-top"><h2>${RT.title}</h2><button class="primary">${RT.back}</button></div>`
      + (people.length ? list(people) : none());
    const back = el.querySelector("button")!, before = document.activeElement as HTMLElement | null;
    const close = () => { document.removeEventListener("keydown", onKey); el.remove(); before?.focus?.({ preventScroll: true }); done(); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { e.preventDefault(); close(); } };
    back.onclick = close;
    document.addEventListener("keydown", onKey);
    document.body.append(el);
    back.focus({ preventScroll: true });
  });
}
