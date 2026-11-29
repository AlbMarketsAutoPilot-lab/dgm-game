// Development page (npm run dev → /quiz.html): the Math mode quiz on its own (M3), for review, before it is joined to
// the game (M5). ?fast: the 15-second rule is off (for screenshots only). ?set1: the approved set 1 instead of generated
// questions (also with ?long).
import "@fontsource/patrick-hand";
import "./ui/app.css";
import { COURSE, loadChapter } from "./math/course";
import { showQuiz } from "./ui/quiz";

const fast = new URLSearchParams(location.search).has("fast");
let t = 0;
const now = fast ? () => (t += 20_000) : undefined;
// ?long: a long 3-step test question replaces the first easy one (layout test only; not a game text, never in data/)
if (new URLSearchParams(location.search).has("long")) {
  const ch = loadChapter(COURSE[2])!;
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
const sp = new URLSearchParams(location.search), set1 = sp.has("set1") || sp.has("long");
const run = (): void => void showQuiz(document.body, COURSE.slice(0, 4), { now, set1 }).then(run);
document.fonts.load('100px "Patrick Hand"').finally(run);
