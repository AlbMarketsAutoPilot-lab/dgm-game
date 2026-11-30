# Math mode, step M9: the content (Kindergarten first), prompt for a new session

> Prepared on 30 Nov 2026 at the end of the session that did M7 (merged to main by PR #67). The owner skips M8. Kept as
> the record of the request.

```text
Math mode, step M9 of docs/prompts/MathMode.md for "Don't Get Mad!" (repository AlbMarketsAutoPilot-lab/dgm-game).
Work on a new branch claude/math-M9, from main (M7 is merged: PR #67; M8 is skipped by the owner).

HOW TO WORK (my rules; DGM has no CLAUDE.md):
* One step at a time. When I have to do something, give exactly ONE step with the exact clicks or Command Prompt line (I am on Windows) and what I should see. Stop. Continue only when I say "done".
* No change, commit, push or PR without my approval. First explain the problem, the proposed change, its cost and risk, then ask.
* EVERY text a player sees (names, titles, questions, answers, introductions, corrections, buttons, popups) is shown to me for approval before it goes into any file. Approved texts are used word for word: an approved text is never "fixed" without asking me. If an approved text breaks a rule of the game files, tell me and propose a fix; never change it on your own.
* Every picture or screen is shown to me (screenshot, large and at real size: phone upright, phone sideways, PC) before it is approved. Show one screen at a time. Pictures must be detailed and grown-up, never childish. Do not draw people unless I ask.
* Make technical decisions yourself and say what is best; do not ask me to choose between technical options.
* Never guess. Verify in the code, the docs or what I send (images included). If unsure, ASK.
* Check your own work before you show it to me: the math is right, every question has exactly one right answer among 4 different answers, no introduction answers a question, nothing cut or half empty on screen; test data is said to be test data.
* When I say "memorize", save it to memory AND write it into docs/prompts/MathMode.md (committed after my OK), so the next session never misses it.
* I am on a limited plan: short plain answers, no repeated research, no long logs.
* When I say STOP, stop at once: end anything still running and do nothing until I say so. When I ask a yes/no question, answer yes or no first.

READ FIRST (all of it; it is obligatory, so no rule is missed):
docs/prompts/MathMode.md (ALL of it: what counts for Math mode. Especially section 4 "Quizzes" (6 questions: 2 easy 1 point, 2 medium 3 points, 2 hard 6 points, 4 answers each), Step M2 (the format of a chapter: introduction, questions, a correction for each wrong answer and "Right answer:"), Step M3 (the titles rule: full titles in "name", short ones in "short" for my approval; the introductions rule: teach everything all 6 questions need, from the easiest to the hardest, never answer any of them, the example uses other numbers; the long-text rules of the quiz screen; M3b: number chapters get a question generator, every question it can make checked by a test), "Content safety" (word and idea chapters: never a generator, 5 blocks of 6 new problems each, given in turn), Step M6 (the age chooses the grade: 5 = Kindergarten; open chapters; best result), Step M7 (Gifts) and Step M9 at the end (my rules for this step)), data/math/course.json and data/math/g5/1.1.3.json (the course and the approved sample chapter: the format to follow), src/math/course.ts (how chapters are found and loaded), src/math/gen-power-of-ten.ts and test/math-gen.test.ts (the generator and its test, the model for number chapters), src/math/play.ts (which chapters a game offers; "Until M9" the sample lesson stands in for everyone), src/ui/quiz.ts and src/ui/quiz.css (what the quiz screen can show: plain text, **bold**, line breaks, exponents; no pictures inside questions yet), test/math-*.test.ts.

STEP M9 (my rules, docs/prompts/MathMode.md Step M9):
1. Kindergarten first (age 5, grade id gk). I send the Topic / Lesson / Chapter lists as IMAGES. Read them and write them out EXACTLY (numbers and full titles), show me that transcription to confirm before anything goes into a file, and propose the short titles for my approval.
2. For EVERY chapter, write: the Introduction (the explanation), the 6 questions (2 easy, 2 medium, 2 hard; 4 answers each, one right) and the Corrections (for each wrong answer: what was wrong, then "Right answer:" and why). Say for each chapter whether it is a number chapter (generator) or a word/idea chapter (5 blocks of 6 new problems), as the docs say.
3. One chapter at a time: show me its texts for approval; only approved texts go into data/math/gk/<number>.json and course.json, with the tests.
4. Everything else works as already built (quizzes in games and in Math Quizzes, points, lanterns, Gifts, the 15-second rule, best results).

FIRST TASK: read the files, then tell me (short): how a Kindergarten chapter will look on the quiz screen (children of 5 may not read alone: say what you advise, for example whether some questions need pictures, which the quiz screen cannot show yet, and its cost), what happens to the sample lesson that stands in "Until M9" once Kindergarten has its chapters, how the work is tested, and the order of the work. Then ask me for the first images. No code and no files before I approve.
```
