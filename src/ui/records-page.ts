// The Records page (M6, docs/prompts/MathMode.md §5, owner 29 Nov 2026): the math points and lanterns of each nickname on
// this device. It replaces the win times of Step I phase E: all win timers and time measuring are gone. Over the whole
// screen, like the postcard album; opened from the start screen and from the win popup, "Back" closes it.
// Every text a player sees is owner-approved, word for word.
import { esc } from "../render/html";
import { loadPeople, type MathPerson } from "../math/progress";
import { GRADE_NAMES, LEVELS, POINTS, chapterPoints, chapterState, gradeOf, scoreOf } from "../math/records";
import { GRADES } from "../math/progress";
import { COURSE, loadChapter, type ChapterEntry } from "../math/course";
import { lanternRow } from "./lantern-row";
import { lantern, mark } from "./quiz";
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
  detailsLine: "Each chapter with its 6 answers: ▲ right, ▼ wrong. A chapter taken again keeps its best result.", // 30 Nov 2026
  practise: "Practise this chapter",
  again: "Try this chapter again",
  locked: "Opens when the chapters before it are done.",
  soon: "Coming soon", // as in the quiz (M3)
  prevGrade: "Previous grade", // read aloud only
  nextGrade: "Next grade",
  topic: (n: string, t: string) => `Topic ${n} · ${t}`,
  lesson: (n: string, t: string) => `Lesson ${n} · ${t}`,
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

/** One chapter on the Quizzes page: done (its points and 6 answers, "Try this chapter again"), open (the quiz board's 6
 * lanterns, "Practise this chapter"), or locked (the lanterns dimmed, and when it opens). Until M9 most chapters have no
 * questions yet: "Coming soon". */
function chapterCard(p: MathPerson, e: ChapterEntry): string {
  const state = chapterState(p, e), ready = !!loadChapter(e), done = p.done[e.id];
  let body: string, link = "";
  if (done) {
    const tiles = [...done].map((x, i) => `<span class="qz-tile ${LEVELS[i]}">${mark(x === "1")}<b>${esc(pts(x === "1" ? POINTS[LEVELS[i]] : 0))}</b></span>`).join("");
    body = `<p class="r-points">${esc(RT.points(chapterPoints(done), 20))}</p><div class="qz-tally" role="img" aria-label="${[...done].map((x) => (x === "1" ? "▲" : "▼")).join(" ")}">${tiles}</div>`;
    link = ready ? `<button class="r-practise" data-ch="${esc(e.id)}">${esc(RT.again)}</button>` : "";
  } else {
    body = `<div class="r-lans${state === "locked" ? " dim" : ""}" aria-hidden="true">${LEVELS.map((l) => lantern(l)).join("")}</div>`;
    link = state === "locked" ? `<p class="r-locked">${esc(RT.locked)}</p>`
      : ready ? `<button class="r-practise" data-ch="${esc(e.id)}">${esc(RT.practise)}</button>` : `<p class="r-soon">${esc(RT.soon)}</p>`;
  }
  return `<article class="r-card r-ch ${state}"><h4><span class="r-num">${esc(e.number)}</span> ${esc(e.short)}</h4>${body}${link}</article>`;
}

/** The Quizzes page of one nickname at one grade (owner, 30 Nov 2026): "‹ Grade 5 ›" at the top, the rating card, then
 * every Topic, Lesson and Chapter of that grade. A grade with no chapters yet (until M9): "Coming soon". */
function quizzesPage(p: MathPerson, grade: string): string {
  const sc = scoreOf(p), gi = GRADES.indexOf(grade);
  // the line's ▲ / ▼ are drawn as the game's own marks; screen readers still read the signs
  const line = esc(RT.detailsLine).replace(/[▲▼]/g, (c) => `<span class="r-m" role="img" aria-label="${c}">${mark(c === "▲")}</span>`);
  const arrow = (dir: -1 | 1) => {
    const to = GRADES[gi + dir];
    return `<button class="r-arrow" ${to ? `data-grade="${to}"` : "disabled"} aria-label="${dir < 0 ? RT.prevGrade : RT.nextGrade}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="${dir < 0 ? "M12.5 4L6.5 10l6 6" : "M7.5 4l6 6-6 6"}" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;
  };
  let html = `<div class="r-gnav">${arrow(-1)}<h3 class="r-gname">${esc(GRADE_NAMES[grade])}</h3>${arrow(1)}</div>`
    + `<div class="r-dtop"><div class="r-card r-sum">${summary(sc)}</div><p class="r-dline">${line}</p></div>`;
  const chapters = COURSE.filter((e) => e.grade.id === grade);
  if (!chapters.length) return html + `<div class="r-card r-gsoon">${lanternRow(0)}<p>${esc(RT.soon)}</p></div>`;
  let topic = "", lesson = "";
  for (const e of chapters) {
    if (e.topic.number !== topic) {
      if (lesson) html += "</div>";
      html += `<h3 class="r-topic">${esc(RT.topic(e.topic.number, e.topic.short))}</h3>`;
      topic = e.topic.number; lesson = "";
    }
    if (e.lesson.number !== lesson) {
      if (lesson) html += "</div>";
      html += `<h4 class="r-lesson">${esc(RT.lesson(e.lesson.number, e.lesson.short))}</h4><div class="r-chapters">`;
      lesson = e.lesson.number;
    }
    html += chapterCard(p, e);
  }
  return html + (lesson ? "</div>" : "");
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
        const show = (grade: string) => {
          page(p.nick, quizzesPage(p, grade), list);
          el.querySelectorAll<HTMLButtonElement>(".r-arrow[data-grade]").forEach((a) => (a.onclick = () => {
            show(a.dataset.grade!);
            el.querySelector<HTMLButtonElement>(`.r-arrow[aria-label="${a.getAttribute("aria-label")}"]`)?.focus({ preventScroll: true });
          }));
        };
        show(gradeOf(p)); // the grade of the nickname's next chapter
      }));
    };
    const close = () => { document.removeEventListener("keydown", onKey); el.remove(); before?.focus?.({ preventScroll: true }); done(); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { e.preventDefault(); back(); } };
    document.addEventListener("keydown", onKey);
    document.body.append(el);
    list();
  });
}
