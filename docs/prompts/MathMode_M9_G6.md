# Math mode M9: the Grade 6 session card

> Written on 22 Dec 2026, when Grade 5 was finished and live (pull requests #81 and #82). It holds every step, so no older
> card has to be read. Owner: the same economy of tokens as in Grade 5, at the highest quality of code and pictures.

## Spend few tokens, never less quality

- **One Topic per session**, each in a new session. High effort only for Topic 1 (the set-up); medium for the others.
- **Read only what is named below**, by parts (`grep -n`, `sed -n`, `awk`), never a big file whole (`g5/t17.ts` is 165 KB).
  No subagents, no web searches; never read again a file just edited.
- **Plan every chapter's question types and slips before writing code.** Most waste was repairing a fast first draft.
- **Print little:** `show.ts ... brief`, `| tail` on tests, one joined screenshot per size.
- **Slow commands in parallel parts** (by Lesson, at most 4 at a time), long ones in the background.
- Each check once, on the new Topic only; after an edit, again only for the Lesson that changed. Short reports.

## Read at the start, and nothing more

1. This card, and `git log --oneline -3`.
2. Two sections of the rules: `awk '/^## Pedagogical rules for every exercise/,/^## Step M9/' docs/prompts/MathMode.md` and
   `awk '/^### Working rules for every M9 session/,/^### Done in M9/' docs/prompts/MathMode.md`.
3. The memory note `project_math_g6.md` (created with Topic 1); a feedback note only if its line touches the task.
4. `src/math/g6/shared.ts` (for Topic 1: `src/math/g5/shared.ts`) and the first 75 lines of the newest Topic file.

Only when a step needs it: what a lower grade asks, `grep -n "<word>" docs/prompts/MathMode_done.md`, then that record alone.

## Where things stand

- Kindergarten to Grade 5 are on main and live. A push to main deploys the web game. Grade 6 is ages 11 and up; until its
  chapters are on main, those players get the Grade 5 stand-in.
- Work on `claude/math-M9` (fetch; if behind main, `git merge --ff-only origin/main`); push only there. No pull request
  and no merge unless the owner asks.
- US English. Every chapter with a measurement unit has Metric and US (`us: { intro, quiz }`, each with its own numbers).

## Quality of Grade 6

- **Go past Grade 5 Topic 17 "Step-Up to Grade 6"** (its record in `MathMode_done.md`): it already asks fractions ÷ fractions,
  integers and opposites, four quadrants, powers, which x fits, ratios, unit rates, ratio tables, percents and
  parallelograms. Same titles need larger or harder numbers, an unknown elsewhere, more steps, or a reason to choose.
- Common Core grade 6: 6.RP, 6.NS, 6.EE, 6.G, 6.SP.
- Two or three sentence forms per question type; contexts for ages 11 and 12 (sport, money, maps, science, music, travel).
- Every wrong option is a real slip, and its correction names the mistake. One defensible answer only.
- Negative numbers use the minus sign "−", never a hyphen.

## Pictures

- **Reuse first** (`grep -n 'kind: "' src/render/art-*.ts`). In `art-vol.ts`: `iline` integer line, `quad4` four quadrants,
  `plane` first quadrant and graphs, `para` parallelogram, `prism` boxes, `tdia` tape diagram, `pstrip` percent strip, `rtab` ratio
  table, `tree` names in boxes. Other files: `freq` frequency table, `flplot` line plot, `fgrid` and `mgrid` grids.
  In `art-area.ts` (Topic 7): `afig` figures and nets drawn to scale with lengths, `solid6` prisms and pyramids.
  In `art-stat.ts` (Topic 8): `dplot` dot plot, `bplot` box plots, `hist` histogram (`sm: true` when the picture is an answer).
- **A new kind only when a chapter needs it** (for example nets, triangles with heights, histograms, box plots): one kind
  with options, not several alike; the look of the others; numbers readable at 844x390 (grids at most 6 spaces high,
  `quad4` 5 across and 3 up); texts in a picture question at most two lines on a phone.
- Answers of any length now fit the screen, but short ones keep the picture large: 13 letters at most for two columns.

## Setting up Grade 6 (once, with Topic 1)

Do as Grade 5 Topic 1 did, with g6. The model is its commit, about 16 KB without chapters:
`git show b863702 -- src/math/course.ts tools test/math-place.test.ts test/math-quiz.test.ts`, and `src/math/g5.ts`. Grade 6 has no sample chapter,
so leave out everything about `g5-1.1.3`.
1. `src/math/g6/shared.ts`: imports and exports again what it needs from `../g5/shared`, with its own `C` (id `g6-`); no copies.
   `src/math/g6/t01.ts`, and the entry `src/math/g6.ts` (`G6`).
2. `data/math/course.json`: grade `g6` "Grade 6" after `g5`, in the file's compact style (inserted as text, never dumped).
3. `CODE` in `src/math/course.ts` (lazy import), `tools/math/make-gk.mjs`, `tools/math/dev/all.ts`, a number limit and negative
   answers in `tools/math/dev/probe.ts`, `test/math-place.test.ts`, and in `test/math-quiz.test.ts` the grade list and a Topic count line.
4. `test/math-g6.test.ts` from `test/math-g5.test.ts` (10 KB; `G6_TOPIC`, `repeatsBelow` against Grades 5 and 4), and one
   `test/g6/checkNN.ts` per Topic that works every answer out again.
5. `GRADES` and the grade names already hold g6. Run `test/math-play`, `math-progress` and `math-records`: the stand-in may change.

## Building a Topic

1. **Read the owner's list.** Exact titles (`name`), short ones of about 30 letters (`short`). "Also consider" items are chapters
   after their Lesson's own. Count twice. A Lesson missing, cut off or unclear: ask before building it, never guess.
2. **Plan** against the grades below, with the Metric and US numbers, before any code.
3. **course.json:** insert the lines; `git diff --stat` shows added lines only.
4. **Code:** `src/math/g6/tNN.ts` (header comment: what the grades below ask, what this adds, the standards).
5. **Look:** `npx tsc --noEmit -p .` prints nothing; `npx tsx tools/math/dev/show.ts g6-N. 1 brief`, read for math, wording and one
   right answer; `stress.ts g6-N.L` per Lesson side by side, 40 seconds each (`hang.ts <id>` names the line of a hang).
6. **Tests:** `test/g6/checkNN.ts` and the count line.
7. **Files:** `node tools/math/make-gk.mjs` (`git status`: no older chapter file changes), then delete `node_modules/.vitest-cache`
   and `node_modules/.vite/vitest`.
8. **Quick checks first**, so that the long check runs once, on finished code. Repair what they find, then make-gk again:
   - the place of the right number: `npx vitest run test/math-place.test.ts -t "Grade 6"` (20% to 30% in each place);
   - the length of questions with a picture: about 58 letters at most (2 lines on a phone);
   - the new check file over a few hundred quizzes of each chapter: `G6_RUNS=200 G6_TOPIC=N npx vitest run test/math-g6.test.ts`.
9. **Screenshots** for a new picture kind, or a kind used as an answer for the first time: build `quiz.html` alone with vite and preview it on port 5179, a copy of
   `tools/math/dev/shots.cjs` in the scratchpad launched with `executablePath: "/opt/pw-browsers/chromium"`, at 390x844, 360x640
   and 844x390; look at them.
10. **Long check**, only when 5 to 9 are clean: all Lessons in 4 groups side by side, each group one run (the comparison with Grades
   4 and 5 takes over a minute and is built once for each run): `G6_TOPIC=N.1,N.5,N.9 RULES_LOG=<scratchpad>/rules.log npx vitest
   run test/math-g6.test.ts`; the rules log stays empty. Then `npx tsx tools/math/dev/probe.ts 1500 g6-N.` ends "done 0 chapters
   with notes". After a later change to the questions, the Lessons it touches run again.
11. **Full suite once** (`npx vitest run` with `G6_TOPIC` set to one Lesson, as the rest is checked; about 4 minutes) and `npm run build`.
12. **Record** in `MathMode_done.md`, one commit `Math mode M9: Grade 6 Topic N "<name>" (K chapters)` with the attribution
    lines, push, one memory line, a short report, wait.

## Pitfalls

- An introduction's sums and **bold** results may not appear in a question or answer: use numbers past the generators' range.
- A retry that can never succeed hangs the tests. Two wrong options can become the same text, or be right by chance:
  filter them by value. Number answers under 4 can make 0 an option.
- `G6_TOPIC` takes Topics or Lessons (6, 6.1 or 6.1,6.2); a chapter (6.1.1) matches nothing and stops with an error.
- Units stay beside their numbers with no-break spaces. Plurals and "is/are" with 1.
- Screenshots show the chapter files, not the code: make-gk first.
- A new container: `npm ci` if `node_modules` is missing, then `npx tsx` once alone before running it side by side.
- After a cut session: `git status`, then go on from that step.

## End of the grade (a session of its own)

`MATH_ALL=1` unit tests in parts, 4 at a time (`G6_TOPIC` 1 to the last for Grade 6), then `CHROMIUM_PATH=/opt/pw-browsers/chromium npm run test:browser`
(35 checks, about 30 minutes; read its log, the exit code can mislead). A record, one commit; the merge only when the owner asks.

## The prompt for the owner to paste

One new session per Topic: **high effort** for Topic 1, **medium** for the others. The chapter list as text if possible (fewer
tokens), or cropped pictures of the list only, with every Lesson in view.

> Math mode M9, Grade 6 Topic 1 for "Don't Get Mad!" (AlbMarketsAutoPilot-lab/dgm-game). Fetch branch claude/math-M9 and read
> docs/prompts/MathMode_M9_G6.md there first, and follow it: it says what to read, how to work, and how to keep token
> spending low without losing quality. Grade 6 is not set up yet: set it up with this Topic. Commit and push to
> claude/math-M9 when all checks pass. My chapter list follows.

For later Topics: "Grade 6 Topic N", and "Grade 6 is set up, and Topics 1 to N−1 are done" in place of the set-up sentence.
