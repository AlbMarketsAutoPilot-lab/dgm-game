# Math mode, step M2: the sample chapter, prompt for a new session

> Prepared on 29 Nov 2026 at the end of the session that agreed Math mode with the owner (`docs/prompts/MathMode.md`).
> Kept as the record of the request.

```text
Math mode, step M2 of docs/prompts/MathMode.md for "Don't Get Mad!" (repository AlbMarketsAutoPilot-lab/dgm-game).
Work on a new branch claude/math-M2, from main.

HOW TO WORK (my rules; DGM has no CLAUDE.md):
* One step at a time. When I have to do something, give exactly ONE step with the exact clicks or Command Prompt line (I am on Windows) and what I should see. Stop. Continue only when I say "done".
* No change, commit, push or PR without my approval. First explain the problem, the proposed change, its cost and risk, then ask.
* EVERY text a player sees (names, stories, notifications, buttons, popups, labels, summaries, quiz questions, answers, introductions, corrections) is shown to me for approval before it goes into any file. Approved texts are used word for word: an approved text is never "fixed" without asking me.
* Every picture or screen is shown to me (screenshot, large and at real size) before it is approved. Pictures must be detailed and grown-up, never childish. Show one picture at a time. Do not draw people unless I ask.
* Make technical decisions yourself and say what is best; do not ask me to choose between technical options.
* Never guess. Verify in the code, the docs or what I paste. If unsure, ASK. The math must be correct: check every answer and every wrong option yourself.
* Check your own work before you show it to me. Never show me half-empty or placeholder content.
* I am on a limited plan: short plain answers, no repeated research, no long logs.
* When I say STOP, stop at once: end anything still running and do nothing until I say so. When I ask a yes/no question, answer yes or no first.

READ FIRST:
docs/prompts/MathMode.md (all of it: what counts for Math mode), docs/GCD.md §4 (audience), §8.2a (the rules), §14 (presentation), src/ui/ (how texts and screens are built today), data/lantern-festival.json (how the game keeps its texts).

STEP M2 (agreed plan, docs/prompts/MathMode.md, "Plan"):
One sample chapter, for my approval of the format, before any quiz screen is built (M3):
  Topic 1 "Understanding place value" (Grade 5)
  Lesson 1.1 "Patterns with Exponents and Powers of Ten"
  Chapter 1.1.3 "Multiply a whole number by a power of ten"
Prepare:
1. The introduction: the concept in brief and one example (plain English, right for a 10-year-old and for a parent who has forgotten).
2. Six questions: 2 easy (1 point each), 2 medium (3 points each), 2 hard (6 points each), each with 4 answer options (one right, three believable wrong ones that come from real mistakes).
3. For each question, the correction shown after a wrong answer: what was wrong, what is right and why.
4. Your proposal for how chapters are kept in the game (the file format for Topics / Lessons / Chapters, their numbering, and the extra question sets), and whether number chapters like this one should use a question generator (new numbers every time, answers checked by the code) instead of fixed questions: say what is best and why.
No code and no files before I approve the texts and the format. Then commit and push on claude/math-M2 only after my OK.

FIRST TASK: read the files, then show me 1–3 (all texts word for word) and 4 (short). Then wait for my approval.
```
