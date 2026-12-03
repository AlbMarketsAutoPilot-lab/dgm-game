# Math mode, step M9 continued: Grade 1 from Topic 9, prompt for a new session

> Prepared on 3 Dec 2026 at the end of the session that built Grade 1 Topics 1–8 (150 chapters) on branch
> `claude/math-M9` (last commit: Topic 8, 887c0d5; not merged, no PR). Kindergarten is merged to main (PR #69). The
> owner's working rules are all in `docs/prompts/MathMode.md`, Step M9, "Working rules for every M9 session"; this file
> adds the technical notes. Paste the block below into the new session.

```text
Math mode, step M9 of docs/prompts/MathMode.md for "Don't Get Mad!" (repository AlbMarketsAutoPilot-lab/dgm-game):
Grade 1, one Topic at a time, from Topic 9. Grade 1 Topics 1–8 are done.
Continue on the existing branch claude/math-M9 (fetch it from origin and check it out). Do not start a new branch
from main. NO AUDIO in Grade 1.

READ FIRST: docs/prompts/MathMode.md (above all "Pedagogical rules for every exercise", Step M9 with "Working rules
for every M9 session" and "Done in M9"), docs/prompts/MathMode_M9_G1b.md (this prompt, technical notes),
src/math/g1.ts (Topics 7 and 8 are the newest pattern), test/math-g1.test.ts, test/math-check.ts,
src/render/art-count.ts, tools/math/make-gk.mjs.

The working rules in short (all in MathMode.md; they count):
* Short plain answers (limited plan). STOP means stop at once. Yes/no questions: yes or no first.
* Make technical decisions yourself. Never guess: verify; if unsure, ASK. A really confusing chapter title: ask me
  for example exercises (rare cases only).
* "memorize" = memory AND MathMode.md, with the Topic's commit. Never write a NEW rule into MathMode.md before I
  approve its text in chat.
* Work independently for a whole Topic: no approval rounds; stop and ask only when unsure.
* Commit and push ONCE, at the end of each Topic, only after all checks passed. If a hook asks for a commit
  mid-Topic, answer in one line that it comes at the end of the Topic. Never a PR or merge unless I ask.
* Check every 15 minutes whether a running process is blocked.
* Checks per Topic: unit tests (long check on the new Topic only) and the pedagogy checks; phone screenshots
  (390x844, 360x640, 844x390) only when the quiz screen changes or a new kind of picture comes. The full browser
  checks run ONCE PER GRADE, before its merge (with MATH_ALL=1 unit tests).
* Pedagogy: every exercise follows the pedagogical rules; never an exercise of a lower grade (Kindergarten); each
  grade harder; the tests enforce it.
* At the first Grade 1 Topic with geometry, measurement, time or other idea chapters: ask me once (generators like
  Kindergarten, or 5 hand-written blocks) before building it.
* After each Topic: a short report, then wait for my next images.

I send a Topic as images (Topic / Lessons / Chapters). Build it as docs/prompts/MathMode_M9_G1b.md, "Building a
Topic", says.
```

## Where things stand

- **Grade 1:** Topics 1–8, 150 chapters (`data/math/course.json`, `data/math/g1/<number>.json`, generators in
  `src/math/g1.ts`, list `G1` at its end). Settled: word problems use generators (owner, 1 Dec 2026); no audio.
- **Before the Grade 1 merge (only when the owner asks):** `MATH_ALL=1` unit tests, then the 35 browser checks
  (`CHROMIUM_PATH=/opt/pw-browsers/chromium npm run test:browser`, in the background with a 2-hour limit, checked every
  15 minutes; it must end "35 of 35 browser checks passed.").
- **Still open (do not decide alone):** the stand-in rule (MathMode.md, end of "Done in M9"), the voice credit wording,
  merging.

## Building a Topic (the order that worked in Topics 7 and 8)

1. **Read the images.** Write the Topic, Lessons and chapters exactly as written (`name`), with short titles (`short`,
   about 30 letters, meaning kept). "Also consider" items are chapters numbered after their Lesson's; a Lesson with no
   chapters gets one created chapter (named in the report); an image that seems cut: take what is visible and say what
   was assumed. A really confusing title: ask for examples, build the rest meanwhile.
2. **Plan against the grade below.** For each chapter, look at what Kindergarten already asks on the same idea
   (`src/math/gk.ts`, MathMode.md "Done in M9") and go further (Common Core grade 1 standards): harder forms, the
   unknown elsewhere, strategies, larger numbers. Never Kindergarten's makers.
3. **Generators** in `src/math/g1.ts`, before the line `/** Grade 1 has no voice`: a `// ==== Topic N ====` part with
   its question makers, a `TN` object (one generator per chapter: `(rnd) => six(...)` with 2 easy, 2 medium, 2 hard,
   mixed kinds) and an `IN` object of introductions; then one `C("N.L.C", IN.x, TN.x)` line per chapter in `G1`.
   Helpers: `numQ(level, q, n, cands, right, extra, hi)` (number answers; takes the first 3 valid, different wrong
   candidates in 0..hi and throws if fewer: give fallback candidates), `textQ(level, q, answer, cands, right, extra)`,
   `pickOne` (picture answers), and from `gk.ts`: `make`, `four`, `six`, `pick`, `int`, `shuffled`, `cap`, `W`
   (number words to 120), `NAMES`, `NOUN`. Topic 8 added `tens7`, `ones7`, `byTens7`, `tensOnes8`, `notWay`.
4. **Pictures:** new kinds in `src/render/art-count.ts` (case in `countPic()`), and in `countIn()` / `modelOf()` of
   `test/math-check.ts`. Picture answers of graphs or of 6 rods or more are shown one per row (`wide` in
   `src/ui/quiz.ts`).
5. **A quick probe before the tests:** a scratchpad script that runs each new chapter's generator 3000 times
   (`npx tsx`), and one that prints a few sample quizzes to read: math, wording, capitals, one defensible answer.
6. **course.json:** a scratchpad Node script adds the Topic (keeps each chapter on one line; the earlier pattern is the
   `L(number, name, short, [[name, short], …])` helper). Check `git diff --stat`: only lines added.
7. **Write the files:** `timeout -s KILL 180 node tools/math/make-gk.mjs`, then **`rm -rf node_modules/.vitest-cache`**
   (otherwise the tests keep the old list of chapter files and a chapter loads as null). `git status data/math`: no
   earlier chapter file may change.
8. **Tests:** add a Topic N block to `checkG1` in `test/math-g1.test.ts` (before the Topic N−1 block) that works out
   every answer again from the question's numbers and picture, never from the generator, and checks exactly one option
   is right (`exactlyOne`); add the Topic to the count in `test/math-quiz.test.ts`. Run
   `timeout -s KILL 120 npx tsc --noEmit -p .` and
   `RULES_LOG=<scratchpad>/rules.log timeout -s KILL 600 npx vitest run`: all must pass and the rules log must be empty
   (no file means nothing was logged).
9. **Screenshots** (only for a new picture kind or a screen change): `npx vite --port 5179 --strictPort` in the
   background with a kill timeout, then Playwright on `quiz.html?fast&set1&grade=g1&gk=<chapter>` (click
   `.qz-chapter`, `.qz-go`, then the question square `.qz-sq` nth(k)) at the three phone sizes, deviceScaleFactor 1;
   look at every shot; fix what is cut, too small or unclear; stop the server afterwards.
10. **Record** the Topic in MathMode.md, "Done in M9", as a bullet before "The next session".
11. **Commit and push** once: `Math mode M9: Grade 1 Topic N "<name>" (K chapters)` with the attribution lines the
    session gives; never a model name in the repository. `git push -u origin claude/math-M9`.
12. **Memory:** append one line to the Math mode project note. **Report** to the owner in a few lines, then wait.

## Pitfalls already met (do not lose time on them again)

- Every wrong answer's correction must be longer than 15 letters ("That is 4 tens." fails): add why ("…, one ten too
  many."). Every text starts with a capital: wrap number words in `cap()`.
- `numQ` near the top of a range (120, 99) or with a special number (9 tens 9 ones, 5 ones) runs short of wrong
  candidates: add fallbacks.
- A wrong option may equal the visible number or another option: filter it and give it its own text.
- "Which is NOT …?" questions: the three true options are the ones with corrections; check that exactly one is false.
- The nearest ten never uses a number ending in 5. "Closest to" questions: the test checks the real distances.
- Long text answers can break the layout on a phone: prefer short options or picture answers one per row.
- Changing a shared helper changes earlier chapters: add a parameter with the old value as default; check
  `git status data/math`.
- The Kindergarten 1.1.1 generator (`src/math/gen-count-lanterns.ts`) is never changed.
- Long runs get a kill timeout (`timeout -s KILL …`); background jobs are checked every 15 minutes; kill leftover
  `vite` and `vitest` processes before starting new ones.
