# Math mode M9: the session card (Grade 3 on)

> Written on 10 Dec 2026 after the audit of Kindergarten, Grade 1 and Grade 2 (owner: "Start-up reading approved").
> This card replaces reading whole files at the start of a session. Every rule it names is already in
> `docs/prompts/MathMode.md`; nothing here is a new rule.

## Read at the start, and nothing more

1. This card.
2. In `docs/prompts/MathMode.md`, only two sections (about 11 KB), printed with:
   `awk '/^## Pedagogical rules for every exercise/,/^## Step M9/' docs/prompts/MathMode.md` and
   `awk '/^### Working rules for every M9 session/,/^### Done in M9/' docs/prompts/MathMode.md`.
3. Your memory notes for this repository: `project_math_g3.md` (create it with Topic 1) and the feedback notes whose
   index lines touch the task.
4. The newest Topic's code only: its own file `src/math/g3/tNN.ts` (audit T2: one file per Topic; what several Topics
   use is in `src/math/g3/shared.ts`). Never read the other grades' files, the tests or the art files whole: grep
   `src/math/gk/`, `src/math/g1/`, `src/math/g2/` for the helper or picture you need and read that part.

Read only when a step needs it:
- What a lower grade already asks about a subject (step 2 of "Building a Topic"): `grep -n "<word>"
  docs/prompts/MathMode_done.md` (every Topic record of every grade), then read that record.
- Grade 2's code notes and every pitfall met so far: `docs/prompts/MathMode_M9_G2m.md` ("The Grade 2 code",
  "Pitfalls already met in Grade 2"), by grep.
- The game's design (bonus cards, areas, quizzes screen, gifts): the other sections of MathMode.md.

## Where things stand

- Kindergarten (15 Topics, 290 chapters, voice for questions), Grade 1 (16 Topics, 275 chapters) and Grade 2
  (16 Topics, 262 chapters) are merged to main (PR #69, #70, #71). No audio from Grade 1 on.
- Audit of 10 Dec 2026, all closed: P1, number answers are spread evenly over the 4 places (`numQ`; rule 11; test
  `test/math-place.test.ts`); P4, each wrong answer's correction names its mistake (rule 7); T1, a grade loads only
  when it is opened (`loadGrades` in course.ts); T2, one file per Topic (`src/math/<grade>/tNN.ts`, checked to give
  exactly the same chapters). P2 (shorter questions) declined by the owner; P3 and P5 needed no change.
- Work on branch `claude/math-M9` (fetch it; if it is behind main, `git merge --ff-only origin/main`). Push only with
  `git push -u origin claude/math-M9`. No pull request, no merge unless the owner asks.

## Setting up Grade 3 (once, with Topic 1)

As Grade 2 was set up (`docs/prompts/MathMode_M9_G2.md`, "Setting up Grade 2"):
1. Grade 3 is written one file per Topic, like the split grades (audit T2): `src/math/g3/tNN.ts` (t01, t02, ...)
   starts with `// Math mode M9, Grade 3 Topic N` and the Topic's `// ==== Topic N: <name>. ... ====` comment (what
   the grades below already ask, what this Topic adds, Common Core codes), imports from `../gk`, `../g1`, `../g2`
   (`numQ`, `textQ`, ...; export what Grade 3 needs from their `gk/`, `g1/`, `g2/` files, never change what it
   returns: `git status data/math` must show no changed file below Grade 3) and from `./shared`, and ends with
   `export const CHAPTERS: GkChapter[] = [...]`. `src/math/g3/shared.ts` holds what several Topics use (`C`, `M`,
   ...); a Topic file never imports a later Topic. `src/math/g3.ts` is the entry: header comment like g2.ts's (Grade
   3, no audio, generators, set 1 = seed 1), `import { CHAPTERS as T1 } from "./g3/t01";` per Topic, the exports
   other files need, and `export const G3: GkChapter[] = [...T1, ...]`.
2. `data/math/course.json`: a grade `{ "id": "g3", "name": "Grade 3", "topics": [...] }` between `g2` and `g5`, in the
   file's compact style (never rewritten with `json.dump`).
3. `src/math/course.ts`: add `g3: () => import("./g3").then((m) => m.G3)` to `CODE` (audit T1: a grade's texts and code load
   only when it is opened, one file per grade in the build; never import a grade file statically).
4. `tools/math/make-gk.mjs`: load `G3` with its own Grade 3 `description`, and count it.
5. `tools/math/dev/all.ts`: add `G3` to `ALL`.
6. `test/math-g3.test.ts`, modelled on `test/math-g2.test.ts` (read its first 120 lines and its last 80, not all):
   every chapter has its file, set 1 is seed 1, intros under 880 letters, the long check on the newest Topic
   (`G3_TOPIC`, `MATH_ALL=1`), `repeatsBelow` against Grade 2 (and Grade 1), `checkG3(q, id)` with one `checkTN` per
   Topic that works out every answer again. Add `G3` to `test/math-place.test.ts`.
7. `test/math-quiz.test.ts`: the grade list becomes `["gk", "g1", "g2", "g3", "g5"]`, plus a Grade 3 Topic count line.
8. `?grade=g3` in `quiz.html` (`src/quiz-page.ts`) and the grade's name in `src/math/records.ts`: check, add if needed.

## Building a Topic

1. **Read the images.** Titles exactly (`name`), short titles about 30 letters (`short`), Lesson and Topic shorts.
   "Also consider" items are chapters numbered after their Lesson's; a Lesson with no chapters gets one created
   chapter. Count the chapters twice.
2. **Plan against the grades below** (Common Core grade 3: 3.OA, 3.NBT, 3.NF, 3.MD, 3.G): harder forms, unknowns
   elsewhere, larger numbers, more steps; grep `MathMode_done.md` for what Grade 2 and Grade 1 already ask.
3. **course.json:** insert the Topic as text after the last chapter line; check JSON validity and that `git diff
   --stat` adds lines only.
4. **Generators and introductions** in the Topic's own file `src/math/g3/tNN.ts`, its chapters added to the entry.
5. `timeout -s KILL 300 npx tsc --noEmit -p .`; then
   `timeout -s KILL 120 npx tsx tools/math/dev/show.ts g3-N. 1 brief` (add the wrong options only where needed:
   leave out `brief`, one chapter at a time) and read the math, wording, grammar, one defensible answer;
   `timeout -s KILL 600 npx tsx tools/math/dev/stress.ts g3-N.` (all chapters of the Topic in one run);
   `tools/math/dev/hang.ts <id>` names the line of a hang or throw.
6. **Tests:** a `checkTN` for the Topic (an id test `g3-N.` in `checkG3`), and the count in math-quiz.test.ts.
7. **Files and the heavy check:** `timeout -s KILL 180 node tools/math/make-gk.mjs` (`git status`: no older chapter file
   changes), then `rm -rf node_modules/.vitest-cache node_modules/.vite/vitest <scratchpad>/rules.log;
   RULES_LOG=<scratchpad>/rules.log timeout -s KILL 1500 npx vitest run test/math-g3.test.ts test/math-quiz.test.ts
   test/math-place.test.ts` (in the background). Fix until it passes and the rules log is empty. Then
   `timeout -s KILL 900 npx tsx tools/math/dev/probe.ts 1500 g3-N.` must end "done 0 chapters with notes".
8. **Full suite:** `timeout -s KILL 2400 npx vitest run`.
9. **Screenshots**, only for a new picture kind or a changed quiz screen: `timeout -s KILL 180 node
   tools/math/make-gk.mjs` first, vite with `(timeout 900 npx vite --port 5179 --strictPort > <scratchpad>/vite.log
   2>&1 &)`, then `node tools/math/dev/shots.cjs <scratchpad>/sh '[["g3-N.L.C",[0,3]]]'` (plain `node`), one joined
   picture per size (python3 PIL), looked at; `pkill -f "vite --port 5179"` after.
10. **Record** the Topic in `docs/prompts/MathMode_done.md` (after the last record), commit once
    (`Math mode M9: Grade 3 Topic N "<name>" (K chapters)` and the session's attribution lines), push, one line on the
    memory note, a short report, wait.

## End of the grade (when the owner says the last Topic is done)

`MATH_ALL=1 RULES_LOG=<scratchpad>/rules-all.log timeout -s KILL 3600 npx vitest run` (about 15 minutes), then, with
no leftover vite/vitest/chromium jobs, `CHROMIUM_PATH=/opt/pw-browsers/chromium timeout -s KILL 7200 npm run
test:browser` (about 50 minutes; the screen-size step prints nothing for about 30 minutes while the browser works).
Both in the background, checked every 15 minutes; it must end "35 of 35 browser checks passed." Then a record, a new
session card for the next grade if needed, one commit, and the merge only when the owner asks.

## Code you will use

- Kindergarten (`src/math/gk/`, all exported from `src/math/gk.ts`): `make`, `six((i, level) => ...)` (2 easy, 2 medium, 2 hard), `pick`, `int`, `shuffled`, `many`, `cap`,
  `pickOne` (picture or text options from a list of `Opt`), `ex()` and `IntroPart` (introductions), `NAMES`, `NOUN`,
  `W` (number words), `seeded`.
- Grade 1 (`src/math/g1/`, from `src/math/g1.ts`): `numQ(level, question, n, [[wrong, correction], ...], right, extra, hi)`: the wrong numbers keep their order
  on each side of the answer, and how many come from below or above is chosen so that the right number is as often
  1st, 2nd, 3rd or 4th; a short side gets near numbers (n±1, ±2, ±10, ±3) whose correction says how far off it is.
  Give each question mistakes on both sides. Questions that ask "which" or "could" (any case) can have more
  right numbers than one: they keep their own first 3 mistakes, in order, with no near numbers; any other question with
  several right numbers must filter its own mistakes (the tests catch a second right answer).
  `textQ(level, question, answer, [[wrong, correction], ...], right)`.
- Grade 2 patterns (`src/math/g2/tNN.ts`): `nqN` wrappers around `numQ` (set `hi` to the Topic's range: a cap below the answers drops every
  candidate and `numQ` throws), `re9(() => ... | undefined)` retries inside one question, `C("N.L.C", TNI.x, TN.x)`.
- Pictures (`src/render/art-*.ts`, `CountPic` in art-count.ts): grep `kind: "` to see them. A new kind needs its case in
  `countPic`, a `countIn` case in `test/math-check.ts`, and screenshots.

## Pitfalls that cost the most time

- Introductions: no "a + b" of an intro may appear in a question or at the start of an answer, and no intro **bold**
  result may be an answer. Use numbers past the generators' range in intros; write small steps in words.
- A `for (;;)` or retry that can never succeed hangs the tests: choose numbers so a solution exists; run `stress.ts`
  with a kill timeout before vitest.
- Two wrong options built differently can become the same text (k + 1 = n): `stress.ts` finds them.
- A text replace across a grade file can hit an older Topic: replace inside the new Topic's lines only; make-gk must
  change no older chapter file.
- Long one-column answers (over 14 letters) shrink the picture on a 360x640 phone; tall pictures shrink: keep them wide.
- Plurals and "is/are" with small numbers ("1 chair"); the test's patterns must accept them too.
- A fresh container has no `node_modules`: `timeout -s KILL 600 npm ci` first.
- A session can be cut: on resuming read `git status`, then go on from the step where it stopped.

## Saving usage (owner's plan limits)

- Print little: `show.ts ... brief`, `stress.ts` one run per Topic, one joined screenshot per size.
- Check long runs every 15 minutes, not more often.
- Short reports; no repeated research.

## The prompt for the owner to paste (Grade 3, Topic 1)

> Math mode M9, Grade 3 Topic 1 for "Don't Get Mad!" (AlbMarketsAutoPilot-lab/dgm-game). Read
> docs/prompts/MathMode_M9_G3.md first and follow it: it says what to read and how to work. Grade 3 is not set up
> yet: set it up with this Topic. My images follow.

For later Topics: the same, with "Grade 3 Topic N" and "Grade 3 is set up" in place of the last sentence.
