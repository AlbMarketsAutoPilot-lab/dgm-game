# Math mode M9: the session card (Grade 4 on)

> Written on 16 Dec 2026 when Grade 3 was finished, from the Grade 3 card (`MathMode_M9_G3.md`, approved by the
> owner on 10 Dec 2026: "Start-up reading approved"). This card replaces reading whole files at the start of a session. Every rule it names is already in
> `docs/prompts/MathMode.md`; nothing here is a new rule.

## Read at the start, and nothing more

1. This card.
2. In `docs/prompts/MathMode.md`, only two sections (about 11 KB), printed with:
   `awk '/^## Pedagogical rules for every exercise/,/^## Step M9/' docs/prompts/MathMode.md` and
   `awk '/^### Working rules for every M9 session/,/^### Done in M9/' docs/prompts/MathMode.md` (it includes "Owner's
   changes of 16 Dec 2026": Metric and US units, US English, no waiting, the per-game check mark).
3. Your memory notes for this repository: `project_math_g4.md` (create it with Topic 1; `project_math_g3.md` holds Grade 3) and the feedback notes whose
   index lines touch the task.
4. The newest Topic's code only: its own file `src/math/g4/tNN.ts` (audit T2: one file per Topic; what several Topics
   use is in `src/math/g4/shared.ts`). Never read the other grades' files, the tests or the art files whole: grep
   `src/math/gk/`, `src/math/g1/`, `src/math/g2/`, `src/math/g3/` for the helper or picture you need and read that part.

Read only when a step needs it:
- What a lower grade already asks about a subject (step 2 of "Building a Topic"): `grep -n "<word>"
  docs/prompts/MathMode_done.md` (every Topic record of every grade), then read that record. Grade 3 Topic 17 "Step
  Up to Grade 4" already starts Grade 4 work (10 times as much, × tens, remainders, adding fractions, lines and
  angles): Grade 4 must go further than it.
- Grade 2's code notes and every pitfall met so far: `docs/prompts/MathMode_M9_G2m.md` ("The Grade 2 code",
  "Pitfalls already met in Grade 2"), by grep.
- The game's design (bonus cards, areas, quizzes screen, gifts): the other sections of MathMode.md.

## Where things stand

- Kindergarten (15 Topics, voice for questions), Grade 1 (16 Topics), Grade 2 (16 Topics) and Grade 3 (17 Topics, 300
  chapters) are on main and open to every visitor (Grade 3 merged on 16 Dec 2026). No audio from Grade 1 on. A grade
  is offered as soon as its chapter files exist (`hasTexts`, `courseFor`: age 9 starts at Grade 4); a push to main
  deploys the web game (`.github/workflows/pages.yml`).
- Audits of 10 Dec 2026, all closed (P1 answers spread over the 4 places, P4 corrections name the mistake, T1 grades load
  when opened, T2 one file per Topic).
- **Metric and US units** (MathMode.md, "Owner's changes of 16 Dec 2026"): every Grade 4 question with a measurement
  unit is built with both systems from the start: the chapter gives `us: { intro, quiz }` beside its Metric `intro`
  and `quiz`, each with its own whole numbers; `checkTN` works out the answers of both (run the long check on
  `c.us.quiz` too). The older Topics' conversion is done (Grades 2 and 3; Kindergarten and
  Grade 1 have no standard units); only future Topics need Metric and US.
- **US English** in every text (color, center, practice, soccer, ...).
- Work on branch `claude/math-M9` (fetch it; if it is behind main, `git merge --ff-only origin/main`). Push only with
  `git push -u origin claude/math-M9`. No pull request, no merge unless the owner asks.

## Setting up Grade 4 (once, with Topic 1)

As Grade 3 was set up (the list below, written for Grade 3 and done there; follow it with g4):
1. Grade 4 is written one file per Topic, like the split grades (audit T2): `src/math/g4/tNN.ts` (t01, t02, ...)
   starts with `// Math mode M9, Grade 4 Topic N` and the Topic's `// ==== Topic N: <name>. ... ====` comment (what
   the grades below already ask, what this Topic adds, Common Core codes), imports from `../gk`, `../g1`, `../g2`, `../g3`
   (`numQ`, `textQ`, ...; export what Grade 4 needs from their files, never change what it
   returns: `git status data/math` must show no changed file below Grade 4) and from `./shared`, and ends with
   `export const CHAPTERS: GkChapter[] = [...]`. `src/math/g4/shared.ts` holds what several Topics use (`C`, `M`,
   ...); a Topic file never imports a later Topic. `src/math/g4.ts` is the entry: header comment like g3.ts's (Grade
   4, no audio, generators, set 1 = seed 1), `import { CHAPTERS as T1 } from "./g4/t01";` per Topic, the exports
   other files need, and `export const G4: GkChapter[] = [...T1, ...]`.
2. `data/math/course.json`: a grade `{ "id": "g4", "name": "Grade 4", "topics": [...] }` between `g3` and `g5`, in the
   file's compact style (never rewritten with `json.dump`).
3. `src/math/course.ts`: add `g4: () => import("./g4").then((m) => m.G4)` to `CODE` (audit T1: a grade's texts and code load
   only when it is opened, one file per grade in the build; never import a grade file statically).
4. `tools/math/make-gk.mjs`: load `G4` with its own Grade 4 `description`, and count it.
5. `tools/math/dev/all.ts`: add `G4` to `ALL`.
6. `test/math-g4.test.ts`, modeled on `test/math-g3.test.ts` (read its first 120 lines and its last 80, not all):
   every chapter has its file, set 1 is seed 1, intros under 880 letters, the long check on the newest Topic
   (`G4_TOPIC`, `MATH_ALL=1`), `repeatsBelow` against Grade 3 (and Grade 2), `checkG4(q, id)` with one `checkTN` per
   Topic that works out every answer again. Add `G4` to `test/math-place.test.ts`. For units: the long check also runs `c.us.quiz` where a chapter has `us`.
7. `test/math-quiz.test.ts`: the grade list becomes `["gk", "g1", "g2", "g3", "g4", "g5"]`, plus a Grade 4 Topic count line.
8. `?grade=g4` in `quiz.html` (`src/quiz-page.ts`) and the grade's name in `src/math/records.ts`: check, add if needed.

## Building a Topic

1. **Read the images.** Titles exactly (`name`), short titles about 30 letters (`short`), Lesson and Topic shorts.
   "Also consider" items are chapters numbered after their Lesson's; a Lesson with no chapters gets one created
   chapter. Count the chapters twice.
2. **Plan against the grades below** (Common Core grade 4: 4.OA, 4.NBT, 4.NF, 4.MD, 4.G): harder forms, unknowns
   elsewhere, larger numbers, more steps; grep `MathMode_done.md` for what Grade 3 and Grade 2 already ask. A chapter with units: plan its Metric and US
   numbers together (a title naming a unit keeps its title; the Metric version uses the nearest metric step, noted in
   the record).
3. **course.json:** insert the Topic as text after the last chapter line; check JSON validity and that `git diff
   --stat` adds lines only.
4. **Generators and introductions** in the Topic's own file `src/math/g4/tNN.ts`, its chapters added to the entry.
5. `timeout -s KILL 300 npx tsc --noEmit -p .`; then
   `timeout -s KILL 120 npx tsx tools/math/dev/show.ts g4-N. 1 brief` (add the wrong options only where needed:
   leave out `brief`, one chapter at a time) and read the math, wording, grammar, one defensible answer;
   `timeout -s KILL 600 npx tsx tools/math/dev/stress.ts g4-N.` (all chapters of the Topic in one run);
   `tools/math/dev/hang.ts <id>` names the line of a hang or throw.
6. **Tests:** a `checkTN` for the Topic (an id test `g4-N.` in `checkG4`), and the count in math-quiz.test.ts.
7. **Files and the heavy check:** `timeout -s KILL 180 node tools/math/make-gk.mjs` (`git status`: no older chapter file
   changes), then `rm -rf node_modules/.vitest-cache node_modules/.vite/vitest <scratchpad>/rules.log;
   RULES_LOG=<scratchpad>/rules.log timeout -s KILL 1500 npx vitest run test/math-g4.test.ts test/math-quiz.test.ts
   test/math-place.test.ts` (in the background). Fix until it passes and the rules log is empty. Then
   `timeout -s KILL 900 npx tsx tools/math/dev/probe.ts 1500 g4-N.` must end "done 0 chapters with notes".
8. **Full suite:** `timeout -s KILL 2400 npx vitest run`.
9. **Screenshots**, only for a new picture kind or a changed quiz screen: `timeout -s KILL 180 node
   tools/math/make-gk.mjs` first, vite with `(timeout 900 npx vite --port 5179 --strictPort > <scratchpad>/vite.log
   2>&1 &)`, then `node tools/math/dev/shots.cjs <scratchpad>/sh '[["g4-N.L.C",[0,3]]]'` (plain `node`), one joined
   picture per size (python3 PIL), looked at; `pkill -f "vite --port 5179"` after.
10. **Record** the Topic in `docs/prompts/MathMode_done.md` (after the last record), commit once
    (`Math mode M9: Grade 4 Topic N "<name>" (K chapters)` and the session's attribution lines), push, one line on the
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
- Grade 3 patterns (`src/math/g3/tNN.ts`; Topic 17 has `nqU` with a step, fractions as "k/n", `lines`, `turn`,
  `amodel` pictures in `src/render/art-lines.ts`) and Grade 2 patterns (`src/math/g2/tNN.ts`): `nqN` wrappers around `numQ` (set `hi` to the Topic's range: a cap below the answers drops every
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
- New chapter files and an old test list: delete `node_modules/.vitest-cache` before vitest, or it reports "Cannot read
  properties of null (reading 'sets')" for the new chapters.
- `quiz.html?set1` shows the chapter files, not the code: run make-gk before screenshots after any change.
- `tools/math/dev/shots.cjs` needs the browser of this container: copy it to the scratchpad and launch with
  `chromium.launch({ executablePath: "/opt/pw-browsers/chromium" })`.
- `probe.ts` notes answers over 1000 ("big number"); Grade 3 Topic 17 is allowed 100 000: give Grade 4 its own limit
  there (Grade 4 works to 1 000 000) in the Topic 1 commit.
- A session can be cut: on resuming read `git status`, then go on from the step where it stopped.

## Saving usage (owner's plan limits)

- Print little: `show.ts ... brief`, `stress.ts` one run per Topic, one joined screenshot per size.
- Check long runs every 15 minutes, not more often.
- Short reports; no repeated research.

## The prompt for the owner to paste (Grade 4, Topic 1)

> Math mode M9, Grade 4 Topic 1 for "Don't Get Mad!" (AlbMarketsAutoPilot-lab/dgm-game). Read
> docs/prompts/MathMode_M9_G4.md first and follow it: it says what to read and how to work. Grade 4 is not set up
> yet: set it up with this Topic. My images follow.

For later Topics: the same, with "Grade 4 Topic N" and "Grade 4 is set up" in place of the last sentence.
