// The Records page (M6, docs/prompts/MathMode.md §5, owner 29 Nov 2026): the math points and lanterns of each nickname on
// this device. It replaces the win times of Step I phase E: all win timers and time measuring are gone. Over the whole
// screen, like the postcard album; opened from the start screen and from the win popup, "Back" closes it.
// Every text a player sees is owner-approved, word for word.
import { esc } from "../render/html";
import { loadPeople, type MathPerson } from "../math/progress";
import { GRADE_NAMES, LEVELS, POINTS, gradeOf, scoreOf } from "../math/records";
import { loadChapter } from "../math/course";
import { lanternRow } from "./lantern-row";
import { mark } from "./quiz";
import { newNickname } from "./math-mode";

export const RT = {
  button: "Math Quizzes", // M6 (owner, 30 Nov 2026): replaces "Records" on the start screen and in the win popup
  back: "Back",
  title: "Math Quizzes",
  newNick: "New nickname",
  newLine: "Don't see your nickname? Create new:", // owner, 30 Nov 2026
  intro: "The math points and lanterns of each nickname on this device.", // N3
  rule: "The lanterns light up with the share of all points won. A chapter taken again keeps its best result.", // N4 (30 Nov 2026)
  rating: (pc: number) => `Rating: ${pc}%`, // owner, 29 Nov 2026: under the name
  points: (p: number, t: number) => `Points: ${p} of ${t}`, // as in the quiz (M3)
  quizzes: "Quizzes",
  detailsLine: "Each chapter done, with its 6 answers: ▲ right, ▼ wrong. Practice never changes your points or lanterns.",
  practise: "Practise this chapter",
  nothing: "No chapter done yet. The lanterns light up after the first math quiz.", // N5 (30 Nov 2026)
  // no nickname on this device yet (30 Nov 2026)
  noneTitle: "No math records yet.",
  none: "Tap New nickname to begin. Every math quiz, here or in a game with Math mode, wins points and lights the lanterns.",
};

/** "New nickname" (owner, 30 Nov 2026): under the page's words, just above the nicknames (or in the empty page's card). */
const newButton = `<button class="r-new primary">${esc(RT.newNick)}</button>`;

/** No nickname on this device: the 5 lanterns still unlit, and how to begin. */
function none(): string {
  return `<div class="r-none"><div class="r-card r-none-card">${lanternRow(0)}<h3>${esc(RT.noneTitle)}</h3><p>${esc(RT.none)}</p>${newButton}</div></div>`;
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

/** One nickname: its name and grade, its rating in %, its lanterns and its points (a nickname with no chapter done: N5
 * instead), and "Quizzes". */
function card(p: MathPerson, i: number): string {
  const sc = scoreOf(p), any = sc.chapters.length > 0;
  return `<article class="r-card r-nick"><h3>${esc(p.nick)}</h3><p class="r-grade-now">${esc(GRADE_NAMES[gradeOf(p)])}</p>`
    + (any ? summary(sc) : `${lanternRow(0)}<p class="r-nothing">${esc(RT.nothing)}</p>`)
    + `<button class="r-details primary" data-i="${i}">${esc(RT.quizzes)}</button></article>`;
}

/** Every nickname on this device, in the order they were made (each person's own progress, not a ranking). */
function listOf(people: MathPerson[]): string {
  return `<div class="r-head"><p class="r-intro">${esc(RT.intro)}</p><p class="r-rule">${esc(RT.rule)}</p></div>`
    + `<div class="r-newrow"><p>${esc(RT.newLine)}</p>${newButton}</div><div class="r-list">${people.map(card).join("")}</div>`;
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
    const page = (title: string, body: string, onBack: () => void, extra = "") => {
      el.setAttribute("aria-label", title);
      el.innerHTML = `<div class="album-top"><h2>${esc(title)}</h2><div class="r-topb">${extra}<button class="primary r-back">${RT.back}</button></div></div>${body}`;
      el.scrollTop = 0;
      back = onBack;
      const b = el.querySelector<HTMLButtonElement>(".album-top .r-back")!;
      b.onclick = () => back();
      b.focus({ preventScroll: true });
    };
    const list = () => {
      const people = loadPeople();
      page(RT.title, people.length ? listOf(people) : none(), close);
      // "New nickname" (owner, 30 Nov 2026): the age and the nickname in Mr. Lin's panel, then the list again
      el.querySelector<HTMLButtonElement>(".r-new")!.onclick = () => void newNickname().then(() => list());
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
