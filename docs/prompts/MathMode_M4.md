# Math mode, step M4: nicknames and activation, prompt for a new session

> Prepared on 29 Nov 2026 at the end of the session that did M2 and M3 (merged by PR #62). Kept as the record of the request.

```text
Math mode, step M4 of docs/prompts/MathMode.md for "Don't Get Mad!" (repository AlbMarketsAutoPilot-lab/dgm-game).
Work on a new branch claude/math-M4, from main.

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

READ FIRST:
docs/prompts/MathMode.md (ALL of it, what counts for Math mode, especially section 1 "Math mode (people only)", section 7 "Transfer" (the saved data), Step M3 (the design spirit, Mr. Lin, the approved texts) and "Content safety" (blocks per nickname)), docs/GCD.md §4 (audience), §14 (presentation), src/ui/setup.ts (the first screen: players and the game are chosen), src/ui/save.ts and src/ui/records.ts (what the device keeps today and how), src/ui/guide-panel.ts (Mr. Lin's panel: every dialogue is his), src/ui/app.ts (the game screen, its popups), src/ui/quiz.ts and src/math/ (the approved quiz, M3).

DESIGN (approved in M3, keep it on every new screen): calm, the game's zen paper look, built from the game's own pictures and elements so Math mode never looks added later; no stripes or loud bars; Mr. Lin's dialogues in his own panel (his panel head: "Mr. Lin" and his medallion); the same layout everywhere so players get used to it.

STEP M4 (agreed plan, docs/prompts/MathMode.md, "Plan": nicknames and activation; cards, areas and quizzes are joined to the game only in M5):
1. Before the first screen, the question whether to activate Math mode (it explains that it gives the chance of bonuses in the game).
2. Activating: age and nickname (two people on one device never share a nickname; the screen says it should not be your real name; every popup that asks explains why: to show the right math questions and to keep the math progress).
3. After the first time: each new game, every person picks their nickname (or plays without Math mode).
4. Mid-game activation: the popups for a person who refused at the start (age and nickname asked then, with the same explanation).
5. The math progress kept on the device per nickname, as section 7 says, plus the next block of each word/idea chapter (blocks in turn, after block 5 back to block 1). The age chooses the course (age 10 = Grade 5; 13 = Grade 8; 14 and older Grade 8 and Algebra 1, both open).

FIRST TASK: read the files, then propose (short): the screens and popups in order, where each one appears, and every text word for word, plus how the per-nickname progress is stored. No code and no files before I approve the plan and the texts. Then build one screen at a time, each shown to me before the next.
```
