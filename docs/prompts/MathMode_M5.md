# Math mode, step M5: cards and areas joined to quizzes, prompt for a new session

> Prepared on 29 Nov 2026 at the end of the session that did M4 (PR #64). Kept as the record of the request.

```text
Math mode, step M5 of docs/prompts/MathMode.md for "Don't Get Mad!" (repository AlbMarketsAutoPilot-lab/dgm-game).
Work on a new branch claude/math-M5, from main (after PR #64, M4, is merged).

HOW TO WORK (my rules; DGM has no CLAUDE.md):
* One step at a time. When I have to do something, give exactly ONE step with the exact clicks or Command Prompt line (I am on Windows) and what I should see. Stop. Continue only when I say "done".
* No change, commit, push or PR without my approval. First explain the problem, the proposed change, its cost and risk, then ask.
* EVERY text a player sees (names, stories, notifications, buttons, popups, labels, summaries, questions, answers, introductions, corrections) is shown to me for approval before it goes into any file. Approved texts are used word for word: an approved text is never "fixed" without asking me.
* Every picture or screen is shown to me (screenshot, large and at real size: phone upright, phone sideways, PC) before it is approved. Show one screen at a time. Pictures must be detailed and grown-up, never childish. Do not draw people unless I ask.
* Make technical decisions yourself and say what is best; do not ask me to choose between technical options.
* Never guess. Verify in the code, the docs or what I paste. If unsure, ASK.
* Check your own work before you show it to me (all screen sizes, nothing cut, nothing half empty, no placeholder content).
* When I say "memorize", save it to memory AND write it into docs/prompts/MathMode.md (committed after my OK), so the next session never misses it.
* I am on a limited plan: short plain answers, no repeated research, no long logs.
* When I say STOP, stop at once: end anything still running and do nothing until I say so. When I ask a yes/no question, answer yes or no first.

READ FIRST (all of it; it is obligatory, so no rule is missed):
docs/prompts/MathMode.md (ALL of it: what counts for Math mode. Especially section 2 "Bonus cards and quizzes", section 3 "Areas", section 4 "Quizzes", the Content safety rule, and Step M4 at the end: Math mode is ON FOR ALL PEOPLE OR NOBODY, it stays on until "Deactivate Math mode", the approved activation popups, and what was left for M5), docs/GCD.md §8.2a (game rules R1-R20) and §14 (presentation), src/engine/v3/ and tools/sim/engine3.mjs (the two engines, kept equal by test/v3-equivalence.test.ts), data/lantern-festival.json (squares, areas, Mr. Lin's words), src/ui/app.ts (the game screen: decide(), mathMode(), Mr. Lin's panel), src/ui/math-mode.ts (the M4 popups), src/math/progress.ts (the per-nickname store), src/ui/quiz.ts and src/math/ (the approved quiz, M3).

DESIGN (approved in M3/M4, keep it on every new screen): calm, the game's zen paper look, built from the game's own pictures and elements so Math mode never looks added later; no stripes or loud bars; all dialogues are Mr. Lin's, in his own panel (his panel head: "Mr. Lin" and his medallion); the same layout everywhere so players get used to it.

STEP M5 (agreed plan, docs/prompts/MathMode.md "Plan": cards and areas joined to quizzes; the rule changes in both engines and their tests):
1. Using a Bonus card with Math mode on (any card, the gifted first one included; at Home, at the fallen tree, to cancel a red square): Mr. Lin asks as today; on yes he says a quiz is needed to use it (doing all 6 is enough, passing is not a condition, and the text says so clearly); after the quiz the card works as today. Dismissing the quiz = the card is not used. Without Math mode the M4 invitation stays as it is.
2. Earning a card on the three gift squares (The Ranger's Gift, The Tea Picker's Gift, The Lantern Maker's Gift) and any other way the game gives a card to a person: with Math mode on, Mr. Lin asks to take a quiz to receive it. Without Math mode: its own popup ("You need Math mode on to get this Bonus card", wording to be approved), then the activation; no = no card. Robots receive cards as today.
3. Areas: effects for people only (robots get no area effect); every area gives a bonus (Forest "The bending bamboo", Big City "Strike while the iron is hot", section 3); a person gets the area bonus only after a quiz. Mr. Lin's existing area announcement stays, with one line added (with Math mode: take a quiz; without: activate Math mode; wording to be approved) and its buttons. No = the area is entered without the bonus. The announcements' sayings are approved later (section 3).
4. The rule changes in src/engine/v3 AND tools/sim/engine3.mjs with tests that keep both engines equal; GCD §8.2a updated; the measurement the plan asks for.
5. The quiz joined to the game: each quiz offers the nickname's next 4 chapters in course order (age → course, chapters done never offered again in games), word/idea chapters give the nickname's next block, the result is saved per nickname (right/wrong per question), "Quiz complete!" gives the bonus. Saved games must replay the same (bump save.ts VERSION if a rule change would play a saved game differently).

FIRST TASK: read the files, then propose (short): every popup in order and where it appears, every new text word for word, the engine changes and how they are tested, and the order of the work. No code and no files before I approve the plan and the texts. Then build one popup at a time, each shown to me before the next.
```
