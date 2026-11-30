// The Records page (M6, docs/prompts/MathMode.md §5, owner 29 Nov 2026): the math points and lanterns of each nickname on
// this device. It replaces the win times of Step I phase E: all win timers and time measuring are gone. Over the whole
// screen, like the postcard album; opened from the start screen and from the win popup, "Back" closes it.
// Every text a player sees is owner-approved, word for word.
import { esc } from "../render/html";
import { loadPeople, mathOn, type MathPerson } from "../math/progress";
import { LEVELS, POINTS, scoreOf } from "../math/records";
import { loadChapter } from "../math/course";
import { lanternRow } from "./lantern-row";
import { mark } from "./quiz";

export const RT = {
  button: "Math Quizzes", // M6 (owner, 30 Nov 2026): replaces "Records" on the start screen and in the win popup
  back: "Back",
  title: "Records",
  intro: "The math points and lanterns of each nickname on this device.", // N3
  rule: "The lanterns light up with the share of all points won. Each chapter counts once: the first time it is done in a game.", // N4
  rating: (pc: number) => `Rating: ${pc}%`, // owner, 29 Nov 2026: under the name
  points: (p: number, t: number) => `Points: ${p} of ${t}`, // as in the quiz (M3)
  details: "Details",
  detailsLine: "Each chapter done, with its 6 answers: ▲ right, ▼ wrong. Practice never changes your points or lanterns.",
  practise: "Practise this chapter",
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

const pts = (n: number) => `${n} ${n === 1 ? "point" : "points"}`; // as in the quiz (M3)

/** The rating, the lanterns and the points of a nickname (the Records card and the top of its Details). */
const summary = (sc: ReturnType<typeof scoreOf>) =>
  `<p class="r-rating">${esc(RT.rating(sc.percent))}</p>${lanternRow(sc.halves)}<p class="r-points">${esc(RT.points(sc.points, sc.total))}</p>`;

/** "Details" of one nickname (owner-approved plan, 29 Nov 2026): each chapter done, by grade, with its number and short
 * title, its points out of 20, and its 6 answers as the tiles of "Quiz complete!": the game's green ▲ / red ▼ on their
 * level's soft wash. "Practise this chapter" where the chapter has its questions (step 5). */
function details(p: MathPerson): string {
  const sc = scoreOf(p);
  // the line's ▲ / ▼ are drawn as the game's own marks; screen readers still read the signs
  const line = esc(RT.detailsLine).replace(/[▲▼]/g, (c) => `<span class="r-m" role="img" aria-label="${c}">${mark(c === "▲")}</span>`);
  let html = `<div class="r-dtop"><div class="r-card r-sum">${summary(sc)}</div><p class="r-dline">${line}</p></div>`;
  let grade = "";
  for (const c of sc.chapters) {
    if (c.entry.grade.id !== grade) {
      html += `${grade ? "</div>" : ""}<h3 class="r-grade">${esc(c.entry.grade.name)}</h3><div class="r-chapters">`;
      grade = c.entry.grade.id;
    }
    const tiles = [...c.done].map((x, i) => `<span class="qz-tile ${LEVELS[i]}">${mark(x === "1")}<b>${esc(pts(x === "1" ? POINTS[LEVELS[i]] : 0))}</b></span>`).join("");
    html += `<article class="r-card r-ch"><h4><span class="r-num">${esc(c.entry.number)}</span> ${esc(c.entry.short)}</h4>`
      + `<p class="r-points">${esc(RT.points(c.points, 20))}</p><div class="qz-tally" role="img" aria-label="${[...c.done].map((x) => (x === "1" ? "▲" : "▼")).join(" ")}">${tiles}</div>`
      + (loadChapter(c.entry) ? `<button class="r-practise" data-ch="${esc(c.entry.id)}">${esc(RT.practise)}</button>` : "")
      + `</article>`;
  }
  return html + (grade ? "</div>" : "");
}

/** One nickname: its name, its rating in %, its lanterns and its points, and "Details" (a nickname with no chapter done: N5 instead). */
function card(p: MathPerson, i: number): string {
  const sc = scoreOf(p), any = sc.chapters.length > 0;
  return `<article class="r-card r-nick"><h3>${esc(p.nick)}</h3>`
    + (any ? `${summary(sc)}<button class="r-details" data-i="${i}">${esc(RT.details)}</button>` : `${lanternRow(0)}<p class="r-nothing">${esc(RT.nothing)}</p>`)
    + `</article>`;
}

/** Every nickname on this device, in the order they were made (each person's own progress, not a ranking). */
function listOf(people: MathPerson[]): string {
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

/** The Records, over the whole screen; resolves when it is closed. "Details" shows one nickname on the same page: its
 * "Back" (and Esc, and Android's Back) returns to the list, the list's "Back" closes the Records. */
export function showRecords(): Promise<void> {
  return new Promise((done) => {
    const el = document.createElement("div");
    el.className = "album records"; // the album's page: over everything, Back at the top
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    const before = document.activeElement as HTMLElement | null;
    let back: () => void = () => {};
    const page = (title: string, body: string, onBack: () => void) => {
      el.setAttribute("aria-label", title);
      el.innerHTML = `<div class="album-top"><h2>${esc(title)}</h2><button class="primary">${RT.back}</button></div>${body}`;
      el.scrollTop = 0;
      back = onBack;
      const b = el.querySelector<HTMLButtonElement>(".album-top button")!;
      b.onclick = () => back();
      b.focus({ preventScroll: true });
    };
    const list = () => {
      const people = loadPeople();
      page(RT.title, people.length ? listOf(people) : none(), close);
      el.querySelectorAll<HTMLButtonElement>(".r-details").forEach((b) => (b.onclick = () => {
        const p = people[Number(b.dataset.i)];
        page(p.nick, details(p), list);
      }));
    };
    const close = () => { document.removeEventListener("keydown", onKey); el.remove(); before?.focus?.({ preventScroll: true }); done(); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { e.preventDefault(); back(); } };
    document.addEventListener("keydown", onKey);
    document.body.append(el);
    list();
  });
}
