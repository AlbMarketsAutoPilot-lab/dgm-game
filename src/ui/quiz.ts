// Math mode, the quiz screen (M3, docs/prompts/MathMode.md §4 and Step M2): it covers the whole game screen in the
// game's paper and ink, like a Jeopardy board. Chapter choice (the next 4 in course order) → introduction → the board of
// 6 squares (Easy 1 · Medium 3 · Hard 6, any order) → a question with 4 answers → "Right!" or the correction → after
// the 6th answer, "Quiz complete!" (the bonus is joined there in M5). "Dismiss quiz" is on every screen, with a warning, at the far left of the bar (owner, 29 Nov 2026).
// Mr. Lin appears only as his picture, in the blue bar of the introduction and the corrections, as in the game (owner,
// 29 Nov 2026: not inside the text): no quote, no voice.
// Every text below is owner-approved (29 Nov 2026), word for word.
import { giftSvg } from "../render/art-gifts";
import "./quiz.css";
import { esc } from "../render/html";
import { artCss, artFor } from "../render/art";
import { PUNISH, REWARD } from "../render/palette";
import { A, C, INK } from "../render/art-kit";
import face from "../assets/guide/mr-lin.webp";
import { hasTexts, hasUnits, inUnits, loadChapter, questionsFor, type Chapter, type ChapterEntry, type Level, type Question } from "../math/course";
import { loadUnits, saveUnits, type Units } from "../math/units";
import { Quiz } from "../math/quiz";
import { countPic } from "../render/art-count";
import { switchIcon } from "./sound-switch";

/** The voice clips that read questions aloud (M9, Kindergarten): part of the game's package, offline. */
const VOICE: Record<string, string> = Object.fromEntries(
  Object.entries(import.meta.glob<string>("../assets/voice/*.mp3", { eager: true, query: "?url", import: "default" }))
    .map(([path, url]) => [path.slice(path.lastIndexOf("/") + 1, -4), url]),
);
let voice: HTMLAudioElement | null = null;
/** The speaker button (owner-approved, 30 Nov 2026). */
const speaker = (label: string = QT.listen) => `<button class="qz-say" aria-label="${esc(label)}">${switchIcon("fx", true)}</button>`;
/** The correction's picture (M9): the question's picture again, or the picture answer that was picked. */
const cpic = (q: Question, picked?: string) => {
  const p = q.pic ?? (picked !== undefined ? q.optionPics?.[picked] : undefined);
  return p ? `<div class="qz-cpic">${countPic(p)}</div>` : "";
};
/** Stops the voice (a new screen, or the quiz closed). */
const hush = () => { voice?.pause(); voice = null; };
/** Reads a question aloud (a tap on the speaker: it plays even with the sound effects off, as the player asked for it). */
function say(name: string): void {
  voice?.pause();
  const url = VOICE[name];
  if (!url) return;
  voice = new Audio(url);
  void voice.play().catch(() => undefined);
}

const pts = (n: number) => `${n} ${n === 1 ? "point" : "points"}`;

const QT = {
  chooseTitle: "Choose a chapter",
  chooseSub: "Answer all 6 questions to get the bonus. Right or wrong, it counts!",
  soon: "Coming soon",
  start: "Start the questions",
  backToQuestions: "Back to the questions",
  level: { easy: "Easy", medium: "Medium", hard: "Hard" } as Record<Level, string>,
  pointsLine: (p: number, t: number) => `Points: ${p} of ${t}`,
  seeIntro: "See the introduction",
  units: "Units", // the units setting (owner, 11 Dec 2026): two choices only, Metric the default
  sys: { metric: "Metric", us: "US" } as Record<Units, string>,
  listen: "Listen to the question", // M9 (owner-approved, 30 Nov 2026)
  right: (p: number) => `Right! You get ${pts(p)}.`,
  next: "Choose the next question",
  notQuite: "Not quite",
  rightAnswer: "Right answer:",
  understand: "I understand",
  dismiss: "Dismiss quiz",
  stopTitle: "Stop the quiz?",
  stopText: "If you stop now you will not get the bonus.",
  cont: "Continue quiz",
  doneTitle: "Quiz complete! Bonus earned!",
  doneText: (r: number, n: number, p: number) =>
    `You answered ${r} of ${n} questions right. You got ${pts(p)}! You can see your points, gifts and ratings in Math Quizzes.`, // M6 (owner-approved, 30 Nov 2026)
  backToGame: "Back to the game",
  // M6 (owner-approved, 30 Nov 2026): a quiz started from the Quizzes page (no bonus; the best result of a chapter counts)
  pageStop: "If you stop now, this quiz is not saved.",
  pageDone: "Quiz complete!",
  pageFirst: (r: number, n: number, p: number) => `You answered ${r} of ${n} questions right. You got ${pts(p)}!`,
  pageBetter: (r: number, n: number, p: number) => `You answered ${r} of ${n} questions right. You got ${pts(p)}, your new best for this chapter!`,
  pageKept: (r: number, n: number, p: number, b: number) => `You answered ${r} of ${n} questions right. You got ${pts(p)}. Your best for this chapter stays ${b} of 20 points.`,
  backToQuizzes: "Back to the quizzes",
  // M7 (owner-approved, 30 Nov 2026): every time a quiz unlocks a gift
  unlocked: (n: number) => (n === 1 ? `You unlocked a gift! Visit "Gifts" to see and use it.` : `You unlocked ${n} gifts! Visit "Gifts" to see and use them.`),
};

export interface QuizResult {
  chapter: string;
  /** All 6 answered: the quiz counts (the bonus). */
  done: boolean;
  points: number;
  total: number;
  /** Right or wrong per question, in the chapter's order (null = not answered). */
  right: (boolean | null)[];
}

/** Text → HTML with exponents drawn as raised digits (the game's handwriting font has no ² ³ … of its own), and the places of
 * a sequence (a₁, aₙ₋₁; Algebra 1 Topic 3) as lowered ones. */
const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
/** a minus sign never stands alone at the end of a line: −(−74), −|5| (word joiner after it), and words like
 * y-intercept and x-axis never break after their letter */
const joined = (t: string) => t.replace(/−(?=[(|])/g, "−\u2060").replace(/\b([a-z]-)(?=[a-z])/gi, "$1\u2060");
/** Grade 8: √ and ∛ with a bar over what stands under them: a number or a letter (√45, √x), or a group in parentheses, which the
 * bar replaces: √(9/16), ∛(−27), √((−5)²). Algebra 1 Topic 6: roots with another number, ⁴√(x³) to ⁹√x. */
const RADICAL = '<svg viewBox="0 0 12 20" preserveAspectRatio="none" aria-hidden="true"><path d="M.8 12.4l2.3-1.3 3.3 7.4L11.6.9" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>';
const roots = (t: string): string => t.replace(/(∛|[⁴-⁹]?√)(?:\(((?:[^()]|\([^()]*\))*)\)|(\d[\d.,]*\d|\d|[a-z]))/g, (_, s: string, a?: string, b?: string) => { const k = s === "∛" ? "3" : s.length > 1 ? String(SUP.indexOf(s[0])) : ""; return `<span class="qz-root${k ? " cube" : ""}"><span class="sr">${k > "3" ? `root ${k} of ` : s}</span>${k ? `<i aria-hidden="true">${k}</i>` : ""}${RADICAL}<span>${roots(a ?? b!)}</span></span>`; });
/** Algebra 1 Topic 6: exponents that are no whole number, x^(2/3) and 2^(x + 1), as raised texts; they never break. */
const raised = (t: string) => t.replace(/\^\(([^()]*)\)/g, "\u2060<sup>$1</sup>");
/** The length of an answer as it is seen: bars over digits and the parentheses under a root take no room. */
const seen = (o: string) => o.replace(/[\u0305\u2060]/g, "").replace(/\^\(([^()]*)\)/g, "$1").replace(/[⁴-⁹](?=√)/g, "").replace(/([√∛])\(([^()]*)\)/g, "$1$2").length;
/** Mixed numbers (2 3/8) stay on one line, their fraction smaller than the whole number, so that 4 3/4 never looks like 43/4
 * (owner, 30 Dec 2026); digits that repeat (0.2\u0305) get one bar. A root or a
 * decimal with a bar stays on one line with the sign before it and the period after it. */
const WHOLE = /[^\s*√∛]*(?:[√∛](?:\((?:[^()]|\([^()]*\))*\)|[\d.,]*\d|[a-z])[^\s*√∛]*)+|[^\s*]*\d\u0305[^\s*]*/g;
const m = (t: string) => raised(roots(joined(esc(t)).replace(WHOLE, '<span class="qz-nb">$&</span>')).replace(/(?:\d\u0305)+/g, (d) => `<span class="qz-rep">${d.replace(/\u0305/g, "")}</span>`).replace(/[⁻⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ]+/g, (d) => `\u2060<sup>${[...d].map((c) => (c === "⁻" ? "−" : c === "ⁿ" ? "n" : SUP.indexOf(c))).join("")}</sup>`).replace(/[₀₁₂₃₄₅₆₇₈₉ₙ₋₊]+/g, (d) => `\u2060<sub>${[...d].map((c) => (c === "₋" ? "−" : c === "₊" ? "+" : c === "ₙ" ? "n" : "₀₁₂₃₄₅₆₇₈₉".indexOf(c))).join("")}</sub>`).replace(/(?<![\d.\/])(\d[\d,]*[ \u00a0])(\d+\/\d+)(?!\d)/g, '<span class="qz-nb">$1<span class="qz-frac">$2</span></span>'));
/** Plain text → HTML: a new line is a line break, **…** is bold. */
const rich = (t: string) => m(t).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\n/g, "<br>");
/** a question; the lines after its first one (a solution line by line, equations A to D) each stand on their own */
const asked = (t: string) => { const [q, ...l] = t.split("\n"); return m(q) + (l.length ? `<span class="qz-lines">${l.map((x) => `<span>${m(x)}</span>`).join("")}</span>` : ""); };
/** The game's own pictures (the Lantern Festival's lanterns): Math mode is part of the game (owner, 29 Nov 2026). */
let artStyled = false;
function styleArt(): void {
  if (artStyled) return;
  artStyled = true;
  const st = document.createElement("style");
  st.textContent = artCss();
  document.head.append(st);
}
const pic = (name: string, cls: string) => `<div class="qz-pic ${cls}" aria-hidden="true">${artFor(name, "")}</div>`;
/** The level's paper lantern on each question square (owner, 29 Nov 2026): green Easy, yellow Medium, red Hard,
 * swaying like the game's lanterns (still with "reduce motion"). The color is never alone: the column says the level. */
const LANTERN: Record<Level, [string, string]> = { easy: ["#6fb352", "#4e8c38"], medium: [C.yellow, "#c99a1c"], hard: [C.red, "#a8322b"] };
export const lantern = (l: Level) => {
  const [fill, rib] = LANTERN[l], x = 15, y = 1, o = `stroke="${INK}" stroke-linejoin="round" stroke-linecap="round"`;
  let ribs = "";
  for (const k of [-0.62, -0.22, 0.22, 0.62]) ribs += `<path d="M${x + k * 10} ${y + 9.8}q${k * 5.5} 7.2 0 14.4" fill="none" stroke="${rib}" stroke-width=".9"/>`;
  return `<svg class="art qz-lantern" viewBox="0 0 30 40" aria-hidden="true"><g${A("sway", { r: 7, d: 2.4, o: [x, y] })}>`
    + `<path d="M${x} ${y}v6" ${o} stroke-width="1.3"/>`
    + `<ellipse cx="${x}" cy="${y + 17}" rx="10.5" ry="8.6" fill="${fill}" ${o} stroke-width="1.5"/>${ribs}`
    + `<path d="M${x - 7.4} ${y + 14.5}q1.4-3.6 4.6-4.8" fill="none" stroke="#ffffffaa" stroke-width="1.5" stroke-linecap="round"/>`
    + `<rect x="${x - 4.5}" y="${y + 6.2}" width="9" height="3" rx="1" fill="${C.gold}" ${o} stroke-width="1.2"/>`
    + `<rect x="${x - 4.5}" y="${y + 24.8}" width="9" height="3" rx="1" fill="${C.gold}" ${o} stroke-width="1.2"/>`
    + [-2, -1, 0, 1, 2].map((k) => `<path d="M${x + k * 0.5} ${y + 28}l${k * 0.7} 6" stroke="#d9a520" stroke-width=".9" stroke-linecap="round"/>`).join("")
    + `</g></svg>`;
};
/** The game's own marks of good and bad squares, as drawn on the board (overview.ts): a filled green ▲ / red ▼. */
export const mark = (ok: boolean) => `<svg class="cmark" viewBox="0 0 20 14" aria-hidden="true"><path d="${ok ? "M0 14L10 0 20 14z" : "M0 0l10 14L20 0z"}" fill="${ok ? REWARD : PUNISH}"/></svg>`;
const lin = `<div class="qz-face" aria-hidden="true"><img src="${face}" alt=""></div>`;

/**
 * Shows the quiz over `host` (the whole game screen) and resolves when it is closed: after "Back to the game", or
 * "Dismiss quiz" (then `done` is false). `offered`: the 4 chapters to choose from.
 */
export function showQuiz(host: HTMLElement, offered: ChapterEntry[], opts: { rnd?: () => number; set1?: boolean; block?: (chapter: string) => number;
  /** From the Quizzes page (M6): the chapter starts at once (no "Choose a chapter"), and its best points so far (null: never
   * done) choose the end screen's words. No bonus is spoken of. */
  page?: { best: number | null };
  /** M7: the gifts this finished quiz unlocks (their ids), for "You unlocked a gift!" and their pictures. */
  gifts?: (r: QuizResult) => string[];
  /** 14 and older (owner, 23 Dec 2026): the chapters come from two grades, so each card also names its grade. */
  grades?: boolean } = {}): Promise<QuizResult | null> {
  styleArt();
  return new Promise((resolve) => {
    const root = document.createElement("section");
    root.className = "quiz";
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-modal", "true");
    host.append(root);
    let quiz: Quiz | null = null;
    let entry: ChapterEntry | null = null;
    /** The chapter as written (both versions when it has units); `quiz.chapter` is the one in the chosen system. */
    let raw: Chapter | null = null;
    let justAnswered = -1;

    const result = (): QuizResult | null => quiz && entry
      ? { chapter: entry.id, done: quiz.done, points: quiz.points, total: quiz.total, right: quiz.slots.map((s) => s.right) }
      : null;
    /** Fits the screen now shown again when the window changes (the question's layout). */
    let refit: (() => void) | null = null;
    const onResize = () => refit?.();
    addEventListener("resize", onResize);
    const close = (r: QuizResult | null) => { hush(); removeEventListener("resize", onResize); root.remove(); resolve(r); };

    function frame(body: string, buttons = "", cls = "", withLin = false): void {
      refit = null;
      hush();
      const head = quiz && entry
        ? `<div class="qz-where"><small>${esc(entry.number)}</small> ${esc(entry.short)}</div><div class="qz-points">${esc(QT.pointsLine(quiz.points, quiz.total))}</div>`
        : `<h2 class="qz-where qz-htitle">${esc(QT.chooseTitle)}</h2>`;
      root.innerHTML = `<header class="qz-head"><button class="qz-stop">${esc(QT.dismiss)}</button>${head}${withLin ? lin : ""}</header>
        <div class="qz-body ${cls}">${body}</div>${buttons ? `<div class="qz-buttons">${buttons}</div>` : ""}`;
      root.querySelector<HTMLButtonElement>(".qz-stop")!.onclick = stop;
      root.querySelector<HTMLElement>(".qz-buttons button.primary")?.focus({ preventScroll: true });
    }
    const on = (sel: string, f: (b: HTMLButtonElement) => void) =>
      root.querySelectorAll<HTMLButtonElement>(sel).forEach((b) => (b.onclick = () => f(b)));

    function choose(): void {
      const cards = offered.map((e, i) => {
        const ready = hasTexts(e);
        return `<button class="qz-chapter" data-i="${i}" ${ready ? "" : 'aria-disabled="true"'}>
          <span class="qz-num">${esc(e.number)}</span>
          <span class="qz-cname">${esc(e.short)}</span>
          <span class="qz-lesson">${opts.grades ? `${esc(e.grade.name)} · ` : ""}Lesson ${esc(e.lesson.number)} · ${esc(e.lesson.short)}</span>
          ${ready ? "" : `<span class="qz-soon">${esc(QT.soon)}</span>`}</button>`;
      }).join("");
      frame(`${pic("lanterns", "qz-top")}<p class="qz-sub">${esc(QT.chooseSub)}</p><div class="qz-chapters">${cards}</div>`, "", "qz-choose");
      on(".qz-chapter", (b) => begin(offered[Number(b.dataset.i)]));
    }

    function begin(e: ChapterEntry): void {
      const ch = loadChapter(e);
      if (!ch) return;
      entry = e;
      raw = ch;
      build();
      intro(true);
    }
    /** A new quiz on the chapter, in the system chosen on this device. */
    function build(): void {
      const ch = inUnits(raw!, loadUnits());
      quiz = new Quiz(ch, opts.set1 ? ch.sets[0].questions : questionsFor(ch, opts.rnd, opts.block?.(ch.id)), opts.rnd);
    }
    /** The units switch (owner, 11 Dec 2026): on the first introduction of a chapter with units, before any question
     * opens; a change makes the quiz again in the other system and is kept on this device. */
    function unitsSwitch(): string {
      const u = loadUnits();
      return `<div class="qz-units" role="group" aria-label="${esc(QT.units)}"><span>${esc(QT.units)}</span>${(["metric", "us"] as Units[])
        .map((s) => `<button class="qz-sys" data-u="${s}" aria-pressed="${s === u}">${esc(QT.sys[s])}</button>`).join("")}</div>`;
    }

    /** `back`: where "Back to the questions" leads (the board, or the question that was open). */
    function intro(first: boolean, back: () => void = board): void {
      const ch = quiz!.chapter;
      const parts = ch.intro.map((p) => `<h3>${esc(p.heading)}</h3><p>${rich(p.text)}</p>`).join("");
      frame(`<article class="qz-card qz-intro">${parts}</article>`,
        `${first && hasUnits(raw!) ? unitsSwitch() : ""}<button class="primary qz-go">${esc(first ? QT.start : QT.backToQuestions)}</button>`, "qz-read", true);
      on(".qz-go", () => back());
      on(".qz-sys", (b) => {
        if (b.dataset.u === loadUnits()) return;
        saveUnits(b.dataset.u as Units);
        build();
        intro(true);
      });
    }

    function board(): void {
      const q = quiz!;
      const cols = (["easy", "medium", "hard"] as Level[]).map((lv) => {
        const cells = q.slots.map((s, i) => ({ s, i })).filter((x) => x.s.q.level === lv).map(({ s, i }) => {
          // once answered, the lantern turns into the result (owner, 29 Nov 2026): the game's green ▲ / red ▼, floating gently
          // where the lantern was; the square just answered shows the change (the lantern fades, the mark grows)
          const fresh = i === justAnswered;
          const top = s.right === null ? lantern(lv)
            : `<span class="qz-res${fresh ? " fresh" : ""}">${fresh ? `<span class="qz-was">${lantern(lv)}</span>` : ""}<span class="a-bob" style="--a:${s.right ? 3 : -3};--d:1.6">${mark(!!s.right)}</span></span>`;
          return `<button class="qz-sq ${lv}${s.right === null ? "" : " used"}" data-i="${i}" ${s.right === null ? "" : 'aria-disabled="true"'}><span class="qz-sqin">${top}<b>${esc(pts(s.q.points))}</b></span></button>`;
        }).join("");
        return `<div class="qz-col"><h3 class="qz-lv ${lv}">${esc(QT.level[lv])}</h3>${cells}</div>`;
      }).join("");
      justAnswered = -1;
      frame(`<div class="qz-board">${cols}</div>`, `<button class="qz-intro-again">${esc(QT.seeIntro)}</button>`, "qz-boardwrap");
      on(".qz-sq", (b) => {
        const i = Number(b.dataset.i);
        if (q.slots[i].right === null) ask(i);
      });
      on(".qz-intro-again", () => intro(false));
    }

    function ask(i: number): void {
      quiz!.ask(i);
      question(i);
    }
    // owner, 29 Nov 2026: nothing but the question and its answers (no level tag, no lantern: the text gets the room);
    // "See the introduction" is here too
    function question(i: number): void {
      const q = quiz!, s = q.slots[i];
      const pics = s.q.optionPics; // picture answers (M9): the button shows the picture, its text names it
      const opts = s.options.map((o, k) => pics?.[o] ? `<button class="qz-opt qz-optpic" data-k="${k}" aria-label="${esc(o)}">${countPic(pics[o])}</button>` : `<button class="qz-opt" data-k="${k}">${m(o)}</button>`).join("");
      frame(`<span class="sr">${esc(QT.level[s.q.level])} · ${esc(pts(s.q.points))}</span>
        <div class="qz-qwrap"><div class="qz-qtext"><h2 class="qz-q">${s.q.say ? speaker() : ""}${asked(s.q.question)}</h2>${s.q.pic ? `<div class="qz-qpic">${countPic(s.q.pic)}</div>` : ""}</div></div>
        <div class="qz-opts${!pics && s.options.some((o) => seen(o) > 14 || (/[±×][ \u00a0]√/.test(o) && seen(o) > 10) || (o.includes(")(") && o.length > 13) || (o.includes("___") && o.length > 10) || (/[ \u00a0]=[ \u00a0]/.test(o) && o.length > (s.q.pic ? 13 : 12))) ? " one-col" : ""}">${opts}</div>`,
        `<button class="qz-intro-again">${esc(QT.seeIntro)}</button>`, s.q.pic || pics ? `qz-ask pic${pics ? " pics" : ""}${pics && s.q.pic ? " qpic" : ""}${pics && s.q.pic?.kind === "digital" ? " flat" : ""}${pics && Object.values(pics).every((p) => p.kind === "graph" || p.kind === "bar" || p.kind === "barCmp" || p.kind === "lplot" || p.kind === "bars" || p.kind === "sbars" || p.kind === "pgraph" || p.kind === "fbar" || p.kind === "fline" || p.kind === "ray" || p.kind === "ebar" || p.kind === "rtab" || p.kind === "tdia" || (p.kind === "blocks" && p.tens >= 6)) ? " wide" : ""}${pics && !s.q.pic && Object.values(pics).every((p) => p.kind === "bar" || p.kind === "barCmp" || p.kind === "lplot" || p.kind === "bars" || p.kind === "sbars" || p.kind === "pgraph" || p.kind === "ebar" || p.kind === "ray" || p.kind === "rtab" || p.kind === "tdia") ? " side" : ""}` : "qz-ask"); // always with the other buttons (owner, 29 Nov 2026)
      on(".qz-intro-again", () => intro(false, () => question(i)));
      on(".qz-say", () => say(s.q.say!));
      on(".qz-opt", (b) => {
        const r = q.answer(s.options[Number(b.dataset.k)]);
        justAnswered = i;
        if (r === "right") return q.done ? finish(s.q.points) : right(s.q.points, i);
        correction(i);
      });
      refit = fitQuestion;
      fitQuestion();
    }

    /**
     * Long questions (owner, 29 Nov 2026): the answers are always in view. A question that fits above its answers keeps the
     * plain layout. One that does not: on screens wider than tall, two columns (the question on the left, the answers
     * stacked on the right); upright, the answers stay at the bottom. Then the question's text gets smaller, down to a size
     * still easy to read, and only then scrolls in its own area, with a soft paper fade at its edge while more is below.
     */
    function fitQuestion(): void {
      const body = root.querySelector<HTMLElement>(".qz-ask"), text = root.querySelector<HTMLElement>(".qz-qtext");
      if (!body || !text) return;
      // a question with a picture (M9): the picture scales into the room left; side by side on screens wider than tall
      if (body.classList.contains("pic")) return fitPicture(body);
      body.classList.remove("long", "cols", "snug", "even", "most");
      body.style.removeProperty("--af");
      body.style.removeProperty("--qf");
      fitAnswers(body, true);
      if (body.scrollHeight <= body.clientHeight + 1) return;
      body.classList.add("long");
      if (body.clientWidth > body.clientHeight * 1.2) body.classList.add("cols");
      fitAnswers(body);
      // upright, long answers leave the question its room: all of it, or at least a third of the screen's height
      if (!body.classList.contains("cols")) for (const f of [1, 0.92, 0.85, 0.78, 0.72]) {
        if (text.clientHeight + 1 >= Math.min(text.scrollHeight, body.clientHeight / 3)) break;
        body.classList.add("snug");
        body.style.setProperty("--af", String(f));
      }
      for (const f of [0.92, 0.85, 0.78, 0.72]) {
        if (text.scrollHeight <= text.clientHeight + 1) break;
        body.style.setProperty("--qf", String(f));
      }
      const fade = () => text.classList.toggle("more", text.scrollTop + text.clientHeight < text.scrollHeight - 2);
      text.onscroll = fade;
      fade();
    }

    /** Long answers (owner, 22 Dec 2026): never cut. When the four do not fit, their buttons get as high as their text needs,
     * then (side by side) half of the width, and only then smaller letters, just as much as needed. */
    function fitAnswers(body: HTMLElement, wordsOnly = false): void {
      const opts = body.querySelector<HTMLElement>(".qz-opts"), all = [...body.querySelectorAll<HTMLElement>(".qz-opt")];
      body.classList.remove("snug", "even", "most", "slim");
      body.style.removeProperty("--af");
      if (!opts || !all.length) return;
      // one long word or number (quadrilaterals, 1,500,000,000) wider than its button on a narrow phone: less space at its sides
      const wide = () => all.some((o) => o.scrollWidth > o.clientWidth + 1);
      if (wide()) body.classList.add("slim");
      if (wordsOnly && !wide()) return;
      const cut = () => {
        const b = body.getBoundingClientRect(), pad = parseFloat(getComputedStyle(body).paddingTop) || 0;
        return all.some((o) => { const q = o.getBoundingClientRect(); return o.scrollHeight > o.clientHeight + 1 || o.scrollWidth > o.clientWidth + 1 || q.bottom > b.bottom - pad + 1 || q.top < b.top + pad - 1; });
      };
      if (!cut()) return;
      body.classList.add("snug");
      if (cut() && body.classList.contains("cols")) body.classList.add("even");
      const smaller = () => {
        for (const f of [0.92, 0.85, 0.78, 0.72, 0.66, 0.6]) {
          if (!cut()) break;
          body.style.setProperty("--af", String(f));
        }
      };
      smaller();
      // a folded phone on its side (653 x 280): still cut, so the answers get most of the width and begin again
      if (cut() && body.classList.contains("cols")) {
        body.classList.add("most");
        body.style.removeProperty("--af");
        smaller();
      }
    }

    /** A question with a picture (M9): side by side on screens wider than tall; the picture as large as the room left by
     * the question (and, upright, the answers) allows, the whole group centered: no empty band, nothing cut. */
    function fitPicture(body: HTMLElement): void {
      const cols = body.clientWidth > body.clientHeight * 1.2;
      body.classList.toggle("cols", cols);
      const wrap = body.querySelector<HTMLElement>(".qz-qwrap"), opts = body.querySelector<HTMLElement>(".qz-opts");
      if (!wrap || !opts) return;
      if (body.classList.contains("pics")) { // picture answers: the answers' grid takes the room the question leaves
        const cs = getComputedStyle(body), pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
        // wide pictures (picture graphs, bar diagrams, blocks of 6 rods or more, M9): one answer per row upright, 2 × 2 side by side, so their pictures stay countable
        body.style.setProperty("--opth", "1px"); // the question measured on its own, not squeezed by the answers of before
        const wide = body.classList.contains("wide");
        // a picture question with picture answers, wider than tall (Grade 1 clocks): the question and its picture on the left,
        // the answers 2 × 2 on the right, each as large as half the height allows
        // (Grade 2 bar diagrams as answers, after a long story, are laid out the same way: "side")
        if (cols && (body.classList.contains("qpic") || body.classList.contains("side"))) {
          const h2 = wrap.querySelector<HTMLElement>(".qz-q"), gap = parseFloat(getComputedStyle(opts).rowGap || "0");
          body.style.setProperty("--pich", `${Math.max(60, body.clientHeight - pad - (h2?.offsetHeight ?? 0) - 40)}px`);
          body.style.setProperty("--opth", `${Math.max(56, (body.clientHeight - pad - gap) / 2)}px`);
          return;
        }
        // a picture above picture answers, upright: it gets a fixed share of the room, the answers the rest (they must stay countable)
        // a digital clock above clock faces (Grade 2 Topic 8) is short: a smaller share, so the clock faces stay readable
        if (!cols) body.style.setProperty("--pich", `${Math.round(body.clientHeight * (wide ? 0.25 : body.classList.contains("flat") ? 0.2 : 0.32))}px`);
        const rows = wide ? (cols ? 2 : 4) : cols ? 1 : 2, gap = parseFloat(getComputedStyle(opts).rowGap || "0");
        const room = body.clientHeight - pad - wrap.offsetHeight - parseFloat(cs.rowGap || "0");
        body.style.setProperty("--opth", `${Math.max(56, (room - gap * (rows - 1)) / rows)}px`);
        return;
      }
      body.style.setProperty("--pich", "0px");
      body.classList.remove("near");
      body.style.removeProperty("--qf");
      fitAnswers(body);
      const cs = getComputedStyle(body), pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
      const room = () => body.clientHeight - pad - (cols ? 0 : opts.offsetHeight + parseFloat(cs.rowGap || "0"));
      // the question's own room: its text, the space below it, the picture's margin
      const h2 = wrap.querySelector<HTMLElement>(".qz-q"), pic = wrap.querySelector<HTMLElement>(".qz-qpic"), text = wrap.querySelector<HTMLElement>(".qz-qtext");
      const px = (el: Element | null, prop: "paddingTop" | "paddingBottom" | "marginTop") => (el ? parseFloat(getComputedStyle(el)[prop]) || 0 : 0);
      const fixed = () => (h2?.offsetHeight ?? 0) + px(pic, "marginTop") + px(wrap, "paddingBottom") + px(text, "paddingTop");
      // upright, long answers leave the picture its room (at least a fifth of the height), so it never covers them
      if (!cols) for (const f of [1, 0.92, 0.85, 0.78, 0.72]) {
        if (room() - fixed() - 4 >= body.clientHeight * 0.2) break;
        body.classList.add("snug");
        body.style.setProperty("--af", String(f));
      }
      // the smallest phones: still no room for the picture, so it would lie over the first answer (upright, 320 x 568) or be
      // cut (on its side, 653 x 280). Less space around it, then a smaller question, just as much as needed
      const low = () => room() - fixed() - 4 < 60;
      if (low()) {
        body.classList.add("near");
        for (const f of [0.92, 0.85, 0.78, 0.72, ...(cols ? [0.66, 0.6] : [])]) {
          if (!low()) break;
          body.style.setProperty("--qf", String(f));
        }
        if (!cols) for (const f of [0.66, 0.6]) {
          if (!low()) break;
          body.style.setProperty("--af", String(f));
        }
      }
      body.style.setProperty("--pich", `${Math.max(60, room() - fixed() - 4)}px`);
    }

    /** "Right!": as on the board, the question's lantern turns into the game's green ▲, floating gently (owner, 29 Nov 2026). */
    const turned = (l: Level, ok: boolean) =>
      `<div class="qz-res fresh qz-big" aria-hidden="true"><span class="qz-was">${lantern(l)}</span><span class="a-bob" style="--a:${ok ? 3 : -3};--d:1.6">${mark(ok)}</span></div>`;

    function right(p: number, i: number): void {
      const s = quiz!.slots[i];
      frame(`${turned(s.q.level, true)}<p class="qz-stamp">${esc(QT.right(p))}</p>
        <article class="qz-card qz-ok"><p class="qz-qsmall">${asked(s.q.question)}</p><p class="qz-right"><b>${m(s.q.answer)}</b></p></article>`, `<button class="primary qz-go">${esc(QT.next)}</button>`, "qz-mid", true); // part of the correction: Mr. Lin in the bar (owner, 29 Nov 2026)
      refit = fitMid;
      fitMid();
      on(".qz-go", () => board());
    }

    /** "Not quite" (owner, 29 Nov 2026: as "Right!"): the lantern turns into the red ▼; the picked answer and what was wrong
     * with it, then the right answer and why. A long question's recap goes first when the screen is short. */
    function correction(i: number): void {
      const s = quiz!.slots[i], why = s.q.wrong.find((w) => w.option === s.picked)!;
      frame(`${turned(s.q.level, false)}<h2 class="qz-title qz-bad">${esc(QT.notQuite)}</h2>
        <article class="qz-card qz-fix"><p class="qz-qsmall">${asked(s.q.question)}</p>${cpic(s.q, s.picked)}
          <p class="qz-why"><b class="qz-picked">${m(s.picked ?? "")}</b> ${m(why.text)}</p>
          <p class="qz-right"><b>${esc(QT.rightAnswer)}</b> ${m(s.q.right)}</p></article>`,
        `<button class="primary qz-go">${esc(QT.understand)}</button>`, "qz-mid qz-wrong", true);
      on(".qz-go", () => {
        if (quiz!.done) finish(0);
        else board();
      });
      refit = fitMid;
      fitMid();
    }

    /**
     * "Right!" and "Not quite" on a screen too small for them (owner, 29 Nov 2026: long corrections in the higher grades):
     * first the question's recap goes (the player has just read it), then the ▲ / ▼; if the explanation is still too
     * long, only the card scrolls, with a soft paper fade while more is below. The title and the button stay in view.
     */
    function fitMid(): void {
      const body = root.querySelector<HTMLElement>(".qz-mid"), card = body?.querySelector<HTMLElement>(".qz-card");
      if (!body || !card) return;
      body.classList.remove("tight", "tighter", "scroll");
      for (const c of ["tight", "tighter", "scroll"]) {
        if (body.scrollHeight <= body.clientHeight + 1) break;
        body.classList.add(c);
      }
      const fade = () => card.classList.toggle("more", card.scrollTop + card.clientHeight < card.scrollHeight - 2);
      card.onscroll = fade;
      fade();
    }

    /** The end screen's words: in a game, the bonus; on the Quizzes page, the points and the chapter's best result. */
    function endText(): string {
      const q = quiz!, best = opts.page?.best;
      if (!opts.page) return QT.doneText(q.rightCount, q.slots.length, q.points);
      if (best === null || best === undefined) return QT.pageFirst(q.rightCount, q.slots.length, q.points);
      return q.points > best ? QT.pageBetter(q.rightCount, q.slots.length, q.points) : QT.pageKept(q.rightCount, q.slots.length, q.points, best);
    }

    /** M7: the gifts the quiz has just unlocked: their pictures and "You unlocked a gift! Visit "Gifts" to see and use it." */
    function unlocked(): string {
      const r = result(), ids = r && opts.gifts ? opts.gifts(r) : [];
      if (!ids.length) return "";
      return `<p class="qz-sub qz-gift"><span class="qz-gifts" aria-hidden="true">${ids.map((id) => giftSvg(id)).join("")}</span>${esc(QT.unlocked(ids.length))}</p>`;
    }

    /** "Quiz complete!": the festival's lanterns, and the 6 answers as the board left them (▲ / ▼ on their level's color). */
    function finish(lastRight: number): void {
      const q = quiz!;
      frame(`${pic("lanterns", "qz-mid-pic")}${lastRight ? `<p class="qz-stamp">${esc(QT.right(lastRight))}</p>` : ""}
        <h2 class="qz-title qz-done">${esc(opts.page ? QT.pageDone : QT.doneTitle)}</h2>
        <div class="qz-tally" aria-hidden="true">${(["easy", "medium", "hard"] as Level[]).map((l) => q.slots.filter((x) => x.q.level === l)
          .map((x) => `<span class="qz-tile ${l}">${mark(!!x.right)}<b>${esc(pts(x.right ? x.q.points : 0))}</b></span>`).join("")).join("")}</div>
        <p class="qz-sub">${esc(endText())}</p>${unlocked()}`,
        `<button class="primary qz-go">${esc(opts.page ? QT.backToQuizzes : QT.backToGame)}</button>`, "qz-mid", lastRight > 0); // "Right!" is part of the correction: Mr. Lin
      root.querySelector(".qz-stop")?.remove(); // the quiz is done: nothing left to dismiss
      // a small screen: the lanterns' picture goes first
      refit = () => {
        const body = root.querySelector<HTMLElement>(".qz-mid");
        if (!body) return;
        body.classList.remove("tight");
        if (body.scrollHeight > body.clientHeight + 1) body.classList.add("tight");
      };
      refit();
      on(".qz-go", () => close(result()));
    }

    /** "Stop the quiz?" is a dialogue (owner, 29 Nov 2026): Mr. Lin's own panel head, as when the game asks about a Bonus card. */
    function stop(): void {
      const w = document.createElement("div");
      w.className = "qz-warn-back";
      w.innerHTML = `<div class="qz-warn" role="alertdialog" aria-labelledby="qz-warn-t"><header class="gp-head qz-warn-head"><p class="gp-name">Mr. Lin</p>${lin.replace("qz-face", "gp-face")}</header><h2 id="qz-warn-t" class="qz-title">${esc(QT.stopTitle)}</h2>
        <p class="qz-sub">${esc(opts.page ? QT.pageStop : QT.stopText)}</p>
        <div class="qz-buttons"><button class="qz-yes">${esc(QT.dismiss)}</button><button class="primary qz-no">${esc(QT.cont)}</button></div></div>`;
      root.append(w);
      w.querySelector<HTMLButtonElement>(".qz-no")!.focus();
      w.querySelector<HTMLButtonElement>(".qz-yes")!.onclick = () => close(result() ? { ...result()!, done: false } : null);
      // "Continue quiz": only the warning closes; the screen under it stays as it was
      w.querySelector<HTMLButtonElement>(".qz-no")!.onclick = () => w.remove();
    }

    if (opts.page && offered[0]) begin(offered[0]);
    else choose();
  });
}
