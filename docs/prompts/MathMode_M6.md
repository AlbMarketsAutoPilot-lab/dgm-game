# Math mode, step M6: the new Records, prompt for a new session

> Prepared on 29 Nov 2026 at the end of the session that did M5 (branch `claude/math-M5`). Kept as the record of the
> request.

```text
Math mode, step M6 of docs/prompts/MathMode.md for "Don't Get Mad!" (repository AlbMarketsAutoPilot-lab/dgm-game).
Work on a new branch claude/math-M6, from main once M5 (branch claude/math-M5) is merged; if it is not merged yet, ask me first.

HOW TO WORK (my rules; DGM has no CLAUDE.md):
* One step at a time. When I have to do something, give exactly ONE step with the exact clicks or Command Prompt line (I am on Windows) and what I should see. Stop. Continue only when I say "done".
* No change, commit, push or PR without my approval. First explain the problem, the proposed change, its cost and risk, then ask.
* EVERY text a player sees (names, stories, notifications, buttons, popups, labels, summaries, questions, answers, introductions, corrections) is shown to me for approval before it goes into any file. Approved texts are used word for word: an approved text is never "fixed" without asking me. If an approved text breaks a rule of the game files (for example Mr. Lin's 2-sentence limit, or no number above 6), tell me and propose a fix; never change it on your own.
* Every picture or screen is shown to me (screenshot, large and at real size: phone upright, phone sideways, PC) before it is approved. Show one screen at a time. Pictures must be detailed and grown-up, never childish. Do not draw people unless I ask.
* Make technical decisions yourself and say what is best; do not ask me to choose between technical options.
* Never guess. Verify in the code, the docs or what I paste. If unsure, ASK.
* Check your own work before you show it to me (all screen sizes, nothing cut, nothing half empty, no placeholder content, the board in a screenshot showing the real situation).
* When I say "memorize", save it to memory AND write it into docs/prompts/MathMode.md (committed after my OK), so the next session never misses it.
* I am on a limited plan: short plain answers, no repeated research, no long logs.
* When I say STOP, stop at once: end anything still running and do nothing until I say so. When I ask a yes/no question, answer yes or no first.

READ FIRST (all of it; it is obligatory, so no rule is missed):
docs/prompts/MathMode.md (ALL of it: what counts for Math mode. Especially section 4 "Quizzes", section 5 "Records (replaced)", section 7 (what is saved per nickname), Step M3 (the approved quiz texts, among them "Quiz complete!" which already sends players to the Records, and the RATING: LANTERNS instead of stars, lit by the % of the total score), Step M4 (nicknames, Math mode for all or nobody), and Step M5 at the end (what a quiz saves: right/wrong per question per chapter, only for a quiz finished with all 6 answers; until M9 the sample chapter 1.1.3 stands in)), docs/GCD.md (the Records and the win clock of Step I phase E), src/math/progress.ts and src/math/play.ts (the per-nickname store dgm.math.v1 and what a quiz keeps), src/math/course.ts and data/math/ (the course, chapter titles, points), src/ui/quiz.ts (the approved quiz screens: practice uses them), src/ui/records.ts, src/ui/records-page.ts and src/ui/clock.ts (today's Records: win times, to be replaced), src/ui/app.ts (the win popup and its Records line), src/ui/setup.ts (the start screen's Records button), public/privacy.html and test/legal.test.ts (the privacy policy names every kind of data the game keeps on the device), tools/browser/ (the browser tests and the 22 screen sizes).

DESIGN (approved in M3/M4/M5, keep it on every new screen): calm, the game's zen paper look, built from the game's own pictures and elements so Math mode never looks added later (the board's soft washes, the festival's paper lanterns, the game's green ▲ / red ▼ marks); no stripes or loud bars; dialogues are Mr. Lin's, in his own panel; the same layout everywhere so players get used to it.

STEP M6 (agreed plan, docs/prompts/MathMode.md "Plan" and section 5):
1. All win timers and time measuring are removed: the win clock (clock.ts), the time records, the Records line in the win popup, everything that watches the app being hidden or interrupted; the stored time records are dropped. Check the privacy texts and the tests that mention them.
2. The new Records, per nickname: the math points and the LANTERN rating (lanterns lit by the % of the total score; how many lanterns and how they light up: propose it, with a picture). A nickname with no chapter done yet, and the device with no nickname at all (Math mode never activated), each need their own calm screen and text.
3. "Details" per nickname: each chapter done, with its number and short title, its points out of its total, right/wrong per question shown with the game's ▲ / ▼.
4. Practice: each chapter in the Details can be taken again (a link) with the same quiz screens; practice never changes the points, the rating or what is saved, and never gives a game bonus. Say what the practice quiz shows instead of "Quiz complete! Bonus earned!" (texts to approve).
5. The Records button on the start screen and every way into the Records keep working; texts of the old Records that no longer fit are replaced (to approve).

FIRST TASK: read the files, then propose (short): every screen in order and where it opens from, every new text word for word, the lantern rating with a picture, what is removed (code, stored data, texts), how it is tested, and the order of the work. No code and no files before I approve the plan and the texts. Then build one screen at a time, each shown to me before the next.
```
