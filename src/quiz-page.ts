// Development page (npm run dev → /quiz.html): the Math mode quiz on its own (M3), for review, before it is joined to
// the game (M5). ?fast: the 15-second rule is off (for screenshots only). ?set1: the approved set 1 instead of generated
// questions (also with ?long).
import "@fontsource/patrick-hand";
import "./ui/app.css";
import { COURSE, loadChapter, loadGrades } from "./math/course";
import { showQuiz } from "./ui/quiz";
import { artCss } from "./render/art";
import { countPic, type CountPic } from "./render/art-count";

// Audit T1: chapters load by grade; this review page loads every grade first.
void loadGrades(COURSE).then(() => {
  const fast = new URLSearchParams(location.search).has("fast");
  let t = 0;
  const now = fast ? () => (t += 20_000) : undefined;
  // ?long: a long 3-step test question replaces the first easy one (layout test only; not a game text, never in data/)
  if (new URLSearchParams(location.search).has("long")) {
    const ch = loadChapter(COURSE.find((e) => e.id === "g5-1.1.3")!)!;
    ch.sets[0].questions[0] = { ...ch.sets[0].questions[0],
      question: "TEST ONLY. A bakery sells 1,250 loaves on Monday. On Tuesday it sells 3 times as many as on Monday, and on Wednesday 470 fewer than on Tuesday. Every loaf costs 2 dollars, and the bakery gives 10% of what it earns on Wednesday to the school library. The rest is shared equally between 4 workers. How many dollars does each worker get from Wednesday's loaves?" };
    // ?long=2: twice as long, to see the scrolling
    const q0 = ch.sets[0].questions[0];
    if (new URLSearchParams(location.search).get("long") === "2") {
      q0.question = q0.question + " " + q0.question;
      const more = " TEST ONLY. Step 1: Tuesday is 3 × 1,250 = 3,750 loaves. Step 2: Wednesday is 3,750 − 470 = 3,280 loaves, so it earns 3,280 × 2 = 6,560 dollars. Step 3: the library gets 10% of 6,560, which is 656 dollars, and 6,560 − 656 = 5,904 dollars are left. Step 4: shared between 4 workers, 5,904 ÷ 4 = 1,476 dollars each.";
      q0.wrong = q0.wrong.map((w) => ({ ...w, text: w.text + more }));
      q0.right = q0.right + more;
    }
  }
  // ?count (M9): a Kindergarten counting question with its picture and voice replaces the first easy one (TEST ONLY, the
  // texts are not approved yet; never in data/)
  if (new URLSearchParams(location.search).has("count")) {
    const ch = loadChapter(COURSE.find((e) => e.id === "g5-1.1.3")!)!;
    ch.sets[0].questions[0] = { level: "easy", points: 1, question: "How many lanterns are on the frame?", answer: "4",
      wrong: [{ option: "2", text: "TEST" }, { option: "3", text: "TEST" }, { option: "5", text: "TEST" }], right: "TEST",
      pic: { kind: "frame", cells: ["lantern", "lantern", "lantern", "lantern", null] } };
    // ?count=hard: chapter gk-1.1.1's Hard 1 (two strings), the tallest picture
    if (new URLSearchParams(location.search).get("count") === "hard")
      Object.assign(ch.sets[0].questions[0], { question: "How many red lanterns are there?", answer: "2",
        wrong: [{ option: "1", text: "TEST" }, { option: "3", text: "TEST" }, { option: "4", text: "TEST" }],
        pic: { kind: "strings", rows: [["red", "green"], ["yellow", "red"]] } });
  }
  // ?pics (M9): every picture of the Kindergarten chapters' set 1 (?pics=1.2 for one lesson; &grade=g1 for Grade 1), for review
  if (new URLSearchParams(location.search).has("pics")) {
    const st = document.createElement("style");
    st.textContent = artCss() + ".pics{display:grid;grid-template-columns:repeat(auto-fill,minmax(16em,1fr));gap:1em;padding:1em;font-family:'Patrick Hand';color:#4b2377;background:#f7f1e3}.pics h3{margin:.25em 0;font-weight:normal;font-size:1em}.pics svg{width:100%;height:auto;max-height:12em}.pics .o{display:grid;grid-template-columns:1fr 1fr;gap:.25em}";
    document.head.append(st);
    const want = new URLSearchParams(location.search).get("pics") ?? "";
    let html = "";
    const grade = new URLSearchParams(location.search).get("grade") ?? "gk";
    for (const e of COURSE.filter((x) => x.grade.id === grade && x.number.startsWith(want))) {
      for (const q of loadChapter(e)?.sets[0].questions ?? []) {
        if (q.pic) html += `<div><h3>${e.number} · ${q.question} (${q.answer})</h3>${countPic(q.pic as CountPic)}</div>`;
        if (q.optionPics) html += `<div><h3>${e.number} · ${q.question} (${q.answer})</h3><div class="o">${Object.values(q.optionPics).map((p) => countPic(p as CountPic)).join("")}</div></div>`;
      }
    }
    document.body.innerHTML = `<div class="pics">${html}</div>`;
    throw new Error("pictures only");
  }
  const sp = new URLSearchParams(location.search), set1 = sp.has("set1") || sp.has("long") || sp.has("count");
  // ?gk (M9): the first 4 Kindergarten chapters instead of Grade 5's lesson 1.1 (?gk=1.3: from lesson 1.3; &grade=g1 for Grade 1)
  const offered = COURSE.filter((e) => e.grade.id === (sp.get("grade") ?? (sp.has("gk") ? "gk" : "g5")) && e.number.startsWith(sp.get("gk") ?? "")).slice(0, 4);
  const run = (): void => void showQuiz(document.body, offered, { now, set1 }).then(run);
  document.fonts.load('100px "Patrick Hand"').finally(run);
});
