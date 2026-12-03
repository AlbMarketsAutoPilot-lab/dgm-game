# Math mode, step M9 continued: Grade 1, prompt for a new session

> Prepared on 1 Dec 2026 at the end of the session that finished Kindergarten (Topics 9–15; Kindergarten is 15 Topics,
> 290 chapters) on branch `claude/math-M9` (last Kindergarten commit 89e4d45, not merged, no PR). The owner: "prepare md
> including prompt explaining exactly as we worked till now because was perfect. new session has to follow same
> procedure. the only difference now will be that we will not include anymore audio files." Everything that took the
> owner and Claude time to decide is written here and in `docs/prompts/MathMode.md`, so nothing gets lost. Paste the
> block below into the new session.

```text
Math mode, step M9 of docs/prompts/MathMode.md for "Don't Get Mad!" (repository AlbMarketsAutoPilot-lab/dgm-game):
Grade 1, one Topic at a time, from Topic 1. Kindergarten is finished.
Continue on the existing branch claude/math-M9 (fetch it from origin and check it out; it holds all of Kindergarten
and is NOT merged to main). Do not start a new branch from main.

THE ONE DIFFERENCE FROM KINDERGARTEN: NO AUDIO. From Grade 1 on, children read: no voice clips at all, no speaker,
no "listen" questions. Do not run the voice tools.

HOW TO WORK (my rules; DGM has no CLAUDE.md):
* Short plain answers; I am on a limited plan: no repeated research, no long logs.
* When I say STOP, stop at once. When I ask a yes/no question, answer yes or no first.
* Make technical decisions yourself; do not ask me to choose between technical options.
* Never guess. Verify in the code, the docs or what I send (images included). If unsure, ASK.
* When I say "memorize": save it to memory AND write it into docs/prompts/MathMode.md (with the Topic's commit).
* WORK INDEPENDENTLY FOR A WHOLE TOPIC (my decision of 30 Nov 2026: "work independently for whole topic. I know now
  your methods and approve. If you have any questions stop and ask. If not secure, stop and ask. Otherwise go ahead
  and finish the topic."). No approval round per chapter, per text or per picture. Stop and ask ONLY when unsure.
* COMMIT AND PUSH ONCE, AT THE END OF EACH TOPIC, and only after ALL checks passed (see "Finishing a Topic"). Never a
  commit in the middle of a Topic. Never a PR or a merge unless I ask.
* While a Topic is being built, a hook may say "There are uncommitted changes… commit and push". Do not: answer in one
  line that the commit comes at the end of the Topic.
* When a Topic is done, tell me in a short report (see "The report"), then wait for my next images.

READ FIRST (all of it): docs/prompts/MathMode.md (especially Step M9 and its "Done in M9" part, the record of every
decision), docs/prompts/MathMode_M9_G1.md (this prompt, with the technical notes), src/math/gk.ts,
src/render/art-count.ts, src/render/art-shapes.ts, src/render/art-measure.ts, test/math-gk.test.ts,
tools/math/make-gk.mjs.

THE OWNER SENDS a Topic as images (Topic / Lessons / Chapters). Then build it as described in
docs/prompts/MathMode_M9_G1.md, "Building a Topic", word for word.
```

## What changes for Grade 1

- **Grade id `g1`** (age 6: `courseFor()` in `src/math/progress.ts`, `GRADES` already lists it). Add the grade to
  `data/math/course.json` right after Kindergarten: `{ "id": "g1", "name": "Grade 1", "topics": [ … ] }` (the grades
  are in course order: `gk`, then `g1`, … `g5`). Chapter ids `g1-<number>`, files `data/math/g1/<number>.json`.
- **No audio at all** (owner, 1 Dec 2026). No `say`, no `speak` in any Grade 1 question; no "Listen, then choose …"
  questions; no voice list, no `tools/voice/make-voice.py`, no new files in `src/assets/voice/`. The quiz screen shows
  the speaker only for a question with `say`, so nothing changes there. The Grade 1 test must check that no Grade 1
  question has `say` or `speak`.
- **Children read now:** questions may be a little longer than in Kindergarten, but stay short and plain (one idea per
  sentence), in the same words the corrections use.
- **Content safety comes back** (`MathMode.md`, "Content safety" and Step M9): the Kindergarten exceptions (word
  problems, geometry and measurement built with generators; owner, 30 Nov and 1 Dec 2026) were decided for
  Kindergarten, and `MathMode.md` says that from Grade 1 on the Content-safety rule applies as written (word and idea
  chapters: 5 hand-written blocks of 6 problems, no generators, approved by the owner). **At the first Grade 1 Topic
  with word problems, geometry, measurement or other word / idea chapters, ask the owner once, before building it**
  (as was done before Kindergarten Topics 12 and 14, with AskUserQuestion: "generators, like Kindergarten
  (recommended)" or "5 blocks as Content safety says"), and record the answer in `MathMode.md`. Do not decide alone.
  Pure number chapters use generators as always. **Settled (owner, 1 Dec 2026, before Grade 1 Topic 1): "Generators,
  like K"** for Grade 1 word problems (recorded in `MathMode.md`); ask again only for geometry, measurement or other idea
  chapters if a later Topic has them.
- **The stand-in rule** (still open): ages 6–9 get the Grade 5 sample lesson in games until their grade has chapters.
  Once Grade 1 has chapters, age 6 is served Grade 1. Raise the rule with the owner when it fits; do not change it
  alone.

## Everything else stays as in Kindergarten (details in MathMode.md, Step M9, "Done in M9")

**Content**
- **Transcription:** the owner's Topic, Lesson and Chapter titles go into `data/math/course.json` exactly as written
  (`name`, quotes kept). Claude writes the short titles (`short`, up to about 30 letters, meaning kept). No approval
  needed for them.
- **"Also consider" items count as chapters**, numbered after the numbered chapters of their Lesson.
- **A Lesson with no chapters** (greyed in the image, or several Lessons in one card with the chapters at the bottom,
  which belong to the last Lesson of the card): **create one chapter for it** (owner: "be creative, don't expect
  everything from me"), named like the owner's titles, and name it in the report.
- **An image that seems cut** (a list ending at the edge, or a gap between two images): take the visible items and say
  in the report what was assumed.
- **6 questions:** 2 easy (1 point), 2 medium (3), 2 hard (6), in that order; **4 different answers, exactly one
  right**; the levels really grow. Number words: `W(n)` in `src/math/gk.ts` goes to one hundred twenty.
- **Never two defensible answers** (the most important check after the math): a square is never offered as a wrong
  rectangle (a square is a rectangle too); a turned-around sentence is never offered next to the original; a model of
  9 and a full frame is never offered for "10 + 9"; names in a question never give the answer away ("ice cream cone" for
  a cone). When in doubt, take the case out and let the test check that it never comes back.
- **Corrections:** each wrong answer gets its own line saying the real mistake ("You left out a ten.", "The tens and the
  ones are swapped.", "You added. Taking away leaves fewer."); the "Right answer:" line starts with the answer and says
  why.
- **Introductions:** teach everything all 6 questions need, from the easiest to the hardest, and **never answer a
  question**: examples use other things (apples, birds, eggs, shells, buttons, beads, a star) or numbers the questions
  never use (past the chapter's range). Keep them well under 880 letters, with headings. Shared parts are reused.
- **Word problems:** fixed story sentences, only names, things and numbers change; names Mei, Tao, Ana, Sam, Lea, Kai;
  never "he" or "she" (repeat the name). A story with a picture tells of the things in its picture.
- **Answers order:** small whole numbers are shown in counting order unless the order gives the answer away
  (greater / less, missing numbers or parts, one / ten more or less): then `shuffle: true`.
- **Pictures** are drawn from the question's data (never a fixed image), in the game's style (purple ink outline, soft
  shadow, paper card, the Lantern Festival's things), detailed, never childish, **no people**. Colour is never alone
  (each lantern colour has its own shape). Picture answers of one question have the same size. Things of real life
  agree with life (a bigger container holds more; the heavier thing goes down on the scale). Existing kinds in
  `art-count.ts`, `art-shapes.ts`, `art-measure.ts`: frames (5, 10, 20, 30 boxes), strings of lanterns, groups, cubes
  (towers, trains, two trains), box, pair, one, venn, graph, sum, away, trainAway, chart (to 20, 30, 50, 100, 120),
  line, blocks, tenRows, flat and solid shapes, things from life, shapes groups, shelf, depth, compose, sticks, build,
  lengths, heights, fill, scale, measure. Add new kinds in the same style when a chapter needs them.
- **Screens are approved**: no screenshots to the owner unless a chapter needs a new kind of screen.

## Pedagogical rules (owner, 2 Dec 2026)

Every chapter follows "Pedagogical rules for every exercise" in `docs/prompts/MathMode.md` (with its sources): fit the
grade's standards and the chapter's title, never an exercise of the grade below, climb inside the chapter, models of a
strategy, worked-example introductions that never answer, Grade 1 story sentences only, real-error distractors, mixed
kinds in every quiz. `test/math-g1.test.ts` checks them (including no question Kindergarten can produce); a Topic is
finished only when they pass. Up-to-10 chapters use the Grade 1 forms of `src/math/g1.ts` (equations with the unknown
anywhere, change and start unknown, models, true or false), never Kindergarten's makers.

## Building a Topic (the order that worked)

1. **course.json**: add the Topic with its Lessons and chapters (a short Python script as before keeps each chapter on
   one line: `{ "id": …, "number": …, "name": …, "short": … }`; the re-formatting regex is in every earlier session's
   script and in `tools/math/make-gk.mjs`). Check with `git diff --stat` that only lines were added. Count the chapters.
2. **Code for Grade 1** (first Topic only, then reuse): Grade 1 generators in `src/math/g1.ts` (export from `gk.ts` the
   helpers it needs: `make`, `four`, `six`, `lp`, `sk`, `pickOne`, the story and sentence makers …), a `G1` list like
   `GK`, every question without `say` / `speak` (drop them in one place, as `make()` drops `say` for unvoiced
   questions); `tools/math/make-gk.mjs` writes the `g1` files too (same format; set 1 = the generator with seed 1;
   marks `file` in course.json); `quiz.html?pics=` must show Grade 1 pictures too (`src/quiz-page.ts` filters `gk`
   now); the test: the `check()` of `test/math-gk.test.ts` reused for Grade 1 (move it to a shared test file or export
   it), plus "no `say`, no `speak`" for every Grade 1 question, plus the course count in `test/math-quiz.test.ts`.
3. **Pictures**: new kinds in `src/render/` with their case in `countPic()` (and in `countIn()` of the test).
4. **Generators and introductions**: a `// ==== Topic N: … ====` part with its question makers, a `TN` object (one
   generator per chapter) and an `IN` object (introductions); then one line per chapter in the list.
5. **Write the files**: `node tools/math/make-gk.mjs`, then **`npx vitest --clearCache`** (the test otherwise still sees
   the old list of chapter files). Check with `git status` that no earlier chapter file changed (a shared helper
   changed by mistake shows here).
6. **Test the questions**: `npx vitest run test/math-gk.test.ts` (and the Grade 1 test; 2–3 minutes). `check()` must
   know every new kind of question: work the right answer out again **from the picture's own data** or the numbers in
   the sentence, with the test's own tables of facts (never the generator's), and check exactly one option is right
   (`exactlyOne`). It throws "a question this test does not know" for anything unhandled.
7. **Look at every new picture**: `npx vite --port 5199 --strictPort --force` (in the background), then screenshots
   of `quiz.html?pics=<lesson>` with Playwright (a small script in the scratchpad; Chromium at
   `/opt/pw-browsers/chromium`, deviceScaleFactor 1). Fix anything cut, too small, empty, unclear or untrue to life
   before going on. Stop the dev server afterwards.
8. **Record the Topic in docs/prompts/MathMode.md**, Step M9, "Done in M9", as a new bullet before "The next
   session": the Topic, its count, created chapters, assumptions, the kinds of question, new pictures, any decision of
   the owner.
9. **All checks**: `npx tsc --noEmit`; `npx vitest run` (all tests must pass; the long question check runs on the
   newest Topic only, `G1_TOPIC=<n>` for another). **No full browser run per Topic** (owner, 3 Dec 2026): the 35 browser
   checks (about 40 minutes) run **once per grade**, before its merge, with `MATH_ALL=1` unit tests too. Per Topic, only
   when it changes the quiz screen (`src/ui/quiz.ts`, `quiz.css`) or adds a new kind of picture: screenshots of the
   affected questions at phone sizes (390 × 844, 360 × 640, 844 × 390) through `quiz.html?fast&set1&grade=g1&gk=<chapter>`
   (step 7's dev server). The full run: `CHROMIUM_PATH=/opt/pw-browsers/chromium npm run test:browser` in the
   background with a timeout over 30 minutes (the session stops background jobs at 30 minutes by default); it must say
   "35 of 35 browser checks passed."
10. **Commit and push** (only now): one commit for the Topic, message like
    `Math mode M9: Grade 1 Topic 1 "<name>" (N chapters)` with a short list of what was built; end it with the
    attribution lines the session gives; never a model name in the repository. `git push origin claude/math-M9`.
11. **Memory**: append one line to the Math mode project note (Topic, chapters, commit).
12. **The report** to the owner (short): done and pushed (commit), the chapters (count, the kinds of question in a few
    words), created chapters and any assumption, what was fixed while checking, still open (the stand-in rule, the voice
    credit, merging), "Send Topic N+1 whenever you're ready."

## Pitfalls already met (do not lose time on them again)

- `four(rnd, n, lo, hi)` needs at least 4 numbers between lo and hi; `pickOne` needs 3 different wrong pictures with
  different labels; a generator that builds its wrong answers from a list must have enough candidates (add fallback
  slips, else the test finds "expected 3 to be 4").
- The generic picture check of the test reads correction lines: a wrong line starting "You missed a …" must be exactly
  one short, "You missed some …" more than one short, and the word "twice" means exactly one too many. Word new
  corrections so they do not start that way unless they mean it ("Some … were left out", "counted two times").
- Grammar: "1 mooncake" / "2 mooncakes", "is" / "are" (`of()`, `isAre()`, `has()`).
- Option labels are shown in the correction ("Right answer: a pink square. …"): make them read well and unique (a
  colour word, "two circles and an oval").
- Two numbers equal in a pair ("3 + 3") can make two options the same: choose different numbers where it matters.
- Changing a shared helper changes earlier chapters: add a parameter with the old value as its default, then check
  with `git status data/math` that no earlier file changed.
- The 1.1.1 Kindergarten chapter has its own generator (`src/math/gen-count-lanterns.ts`): never change it.
- A background run stopped on purpose reports "failed with exit code 144": that is not a fault. A long test run moved
  to the background keeps running: do not start a second copy.
- The session's worker can restart (or the owner's plan can pause): check `git status` and continue where the files
  stand; nothing is lost while it is not committed, as long as the container lives.

## Still open (do not decide alone)

- **The stand-in rule** (above).
- **The voice credit** wording on the copyright and licences pages (Kokoro, Apache 2.0; Kindergarten keeps its
  voice).
- **Merging** branch claude/math-M9 to main: only when the owner asks.
