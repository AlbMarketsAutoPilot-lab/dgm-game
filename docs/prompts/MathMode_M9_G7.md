# Math mode M9: the Grade 7 session card

> Written on 23 Dec 2026, when Grade 6 was finished (8 Topics, 190 chapters). It holds every step, so no older card has to be
> read. Owner: the same economy of tokens as in Grade 6, at the highest quality of code and pictures.

## Spend few tokens, never less quality

- **One Topic per session**, each in a new session. High effort only for Topic 1 (the set-up); medium for the others.
- **Read only what is named below**, by parts (`grep -n`, `sed -n`, `awk`), never a big file whole (`g6/t03.ts` is 205 KB).
  No subagents, no web searches; never read again a file just edited.
- **Plan every chapter's question types and slips before writing code.** Most waste was repairing a fast first draft.
- **Print little:** `show.ts ... brief`, `| tail` on tests, one joined screenshot per size.
- **Slow commands in parallel parts** (by Lesson, at most 4 at a time), long ones in the background.
- Each check once, on the new Topic only; after an edit, again only for the Lesson that changed. Short reports.

## Read at the start, and nothing more

1. This card, and `git log --oneline -3`.
2. Two sections of the rules: `awk '/^## Pedagogical rules for every exercise/,/^## Step M9/' docs/prompts/MathMode.md` and
   `awk '/^### Working rules for every M9 session/,/^### Done in M9/' docs/prompts/MathMode.md`.
3. The memory note `project_math_g7.md` (created with Topic 1); a feedback note only if its line touches the task.
4. `src/math/g7/shared.ts` (for Topic 1: `src/math/g6/shared.ts`) and the first 75 lines of the newest Topic file (for Topic 1:
   of `src/math/g6/t08.ts`).

Only when a step needs it: what a lower grade asks, `grep -n "Grade 6 Topic" docs/prompts/MathMode_done.md`, then the record of the
nearest Topic alone (table below).

## Where things stand

- Kindergarten to Grade 6 are on main and live. A push to main deploys the web game. Grade 7 is age 12; until its chapters are on
  main, players of 12 get the sample lesson; players of 13 start with Grade 8; players of 14 and
  older have Grade 8 and Algebra 1 both open (the sample lesson until these have chapters).
- Work on `claude/math-M9` (fetch; if behind main, `git merge --ff-only origin/main`); push only there. No pull request
  and no merge unless the owner asks.
- US English. Every chapter with a measurement unit has Metric and US (`us: { intro, quiz }`, each with its own numbers).

## Quality of Grade 7

- **Go past Grade 6.** Same titles need larger or harder numbers, an unknown elsewhere, more steps, or a reason to choose.
  Common Core grade 7, what Grade 6 already asks, and whose helpers to reuse:

| Grade 7 | Grade 6 already asks (record of that Topic) | Reuse from `src/math/g6/` |
|---|---|---|
| 7.NS: + − × ÷ with negative numbers | T2: integers and rationals compared, absolute value, distances; T1: + − × ÷ of positive decimals and fractions | `t02.ts`, `shared.ts` (`div`, `dSlips`, `quot`) |
| 7.EE: expressions with rational coefficients, two-step equations and inequalities | T3: expressions, like terms; T4: one-step equations, inequality graphs | `expr.ts`, `t04.ts` |
| 7.RP: proportional relationships, constant of proportionality, percent change, interest | T5: ratios, rates, tables, graphs through 0; T6: percent, tax, tip, mark-up, discounts | `t05.ts` (`nu`, `$`), `t06.ts` |
| 7.G: scale drawings, circles, angles, slices, area, surface area, volume | T7: areas, nets, surface area, volume with fractional edges | `t07.ts` |
| 7.SP: samples, comparing groups, probability | T8: mean, median, quartiles, MAD, IQR, box plots, histograms | `t08.ts` |

- **Negative results are new.** The number helpers of Grade 6 were made for positive answers (`wr` in `expr.ts` gives nothing for a
  value of 0 or less). Before the first chapter that needs it, look at `V`, `run`, `wr`, `vq6` and `nu` with a negative number, and
  extend a helper once, in Grade 7's shared file, not in every Topic. A sign slip is a wrong option in every such question.
- Two or three sentence forms per question type; contexts for ages 12 and 13 (sport, money and banks, maps, science, music, travel).
- Every wrong option is a real slip, and its correction names the mistake. One defensible answer only.
- Negative numbers use the minus sign "−", never a hyphen; a negative number after an operation stands in parentheses: 5 − (−3).

## Pictures

- **Reuse first** (`grep -n 'kind: "' src/render/art-*.ts`). In `art-vol.ts`: `iline` integer line, `quad4` four quadrants,
  `plane` first quadrant and graphs, `para` parallelogram, `prism` boxes, `tdia` tape diagram, `pstrip` percent strip, `rtab` ratio
  table, `tree` names in boxes. Other files: `freq` frequency table, `flplot` line plot, `fgrid` and `mgrid` grids.
  `ray` inequality on a number line, `bal` balance, `ebar` bars of an equation, `amod` and `xbar` models with letters.
  In `art-area.ts` (Grade 6 Topic 7): `afig` figures and nets drawn to scale with lengths, `solid6` prisms and pyramids.
  In `art-stat.ts` (Grade 6 Topic 8): `dplot` dot plot, `bplot` box plots, `hist` histogram (`sm: true` when the picture is an answer).
  `iline` carries arrows with `jp` (sums, differences and equal jumps; Grade 7 Topic 1).
  `xbar` also shows algebra tiles ("x", "1", red "−x", "−1"), and `amod` signs, decimals and fractions (Grade 7 Topic 4; the
  lists of terms `cmb`, `mulT`, `prod`, `eqv` for linear expressions are in `t04.ts`).
  `xbar` with the rows "Left" and "Right" shows an equation with tiles; `ray` also halves, thirds and quarters (Grade 7 Topic 5;
  equations and inequalities with their steps, `line`, `par`, `quo` and `solve`, are in `t05.ts`).
  `dplot` with `two` shows two dot plots, A and B, over the same numbers (Grade 7 Topic 6; box plots and plans for samples are in
  `t06.ts`, and the measures of a list are exported by `g6/t08.ts`).
  In `art-prob.ts` (Grade 7 Topic 7): `spin` one or two spinners (`sm: true` as an answer), `otree` tree diagram, `ogrid` table of sums
  or products; probabilities as fractions with every option under 1 are `pf` in `t07.ts`.
  In `art-round.ts` (Grade 7 Topic 8): `circ` circles with lengths (half, quarter, ring, in a square, window, cone), `parts` a circle
  with named points and segments, `rays` angles at one point (mark every right angle with `rt`), `slice` solids with a cut;
  answers with ° and π are `dg` and `pi` in `t08.ts`.
- **A new kind only when a chapter needs it**: one kind
  with options, not several alike; the look of the others; numbers readable at 844x390 (grids at most 6 spaces high,
  `quad4` 5 across and 3 up); texts in a picture question at most two lines on a phone.
- Answers of any length now fit the screen, but short ones keep the picture large: 13 letters at most for two columns.
- A picture that is an answer is small on a phone: give the kind a narrow, high form (`sm` in `art-stat.ts`) before the screenshots.

## Setting up Grade 7 (once, with Topic 1)

**Done with Topic 1 (23 Dec 2026).** For numbers with a sign use `sq`, `sg`, `pn`, `xp`, `val`, the slips `aS sS mS qS` and the rules
`aW sW mW qW` of `src/math/g7/shared.ts`; `ev` in `test/g7/check01.ts` works out any expression from its text.

Do as Grade 6 Topic 1 did, with g7. The model is its commit (print it without the chapters):
`git show cf166b8 -- src/math/course.ts tools test/math-place.test.ts test/math-quiz.test.ts test/math-play.test.ts | cut -c1-260`, and `src/math/g6.ts`.
1. `src/math/g7/shared.ts`: imports and exports again what it needs from `../g6/shared`; no copies. `C` and `makers` of Grade 6 write
   the id `g6-`: give `makers` the `C` to use (Grade 6 by default), as the switch between Metric and US lives in that file and must stay
   the only one. `src/math/g7/t01.ts`, and the entry `src/math/g7.ts` (`G7`).
2. `data/math/course.json`: grade `g7` "Grade 7" after `g6`, in the file's compact style (inserted as text, never dumped).
3. `CODE` in `src/math/course.ts` (lazy import), `tools/math/make-gk.mjs` (its description of the grade too), `tools/math/dev/all.ts`,
   the number limit in `tools/math/dev/probe.ts`, `test/math-place.test.ts`, and in `test/math-quiz.test.ts` the grade list and a Topic
   count line.
4. `test/math-g7.test.ts` from `test/math-g6.test.ts` (`G7_TOPIC`, `G7_RUNS`, `repeatsBelow` against Grades 6 and 5), and one
   `test/g7/checkNN.ts` per Topic that works every answer out again.
5. `GRADES` and the grade names already hold g7. Run `test/math-play`, `math-progress` and `math-records`: the stand-in changes
   (players of 12 are then offered Grade 7).

## Building a Topic

1. **Read the owner's list.** Exact titles (`name`), short ones of about 30 letters (`short`). "Also consider" items are chapters
   after their Lesson's own. Count twice. A Lesson missing, cut off or unclear: ask before building it, never guess.
2. **Plan** against the grades below, with the Metric and US numbers, before any code.
3. **course.json:** insert the lines; `git diff --stat` shows added lines only.
4. **Code:** `src/math/g7/tNN.ts` (header comment: what the grades below ask, what this adds, the standards).
5. **Look:** `npx tsc --noEmit -p .` prints nothing; `npx tsx tools/math/dev/show.ts g7-N. 1 brief`, read for math, wording and one
   right answer; `stress.ts g7-N.L` per Lesson side by side, 40 seconds each (`hang.ts <id>` names the line of a hang).
6. **Tests:** `test/g7/checkNN.ts` and the count line.
7. **Files:** `node tools/math/make-gk.mjs` (`git status`: no older chapter file changes), then delete `node_modules/.vitest-cache`
   and `node_modules/.vite/vitest`.
8. **Quick checks first**, so that the long check runs once, on finished code. Repair what they find, then make-gk again:
   - the place of the right number: `npx vitest run test/math-place.test.ts -t "Grade 7"` (20% to 30% in each place);
   - the length of questions with a picture: about 58 letters at most (2 lines on a phone);
   - the new check file over 200 quizzes of each chapter, with the comparison with Grades 6 and 5; where a question repeats,
     use numbers past that grade's range: `G7_RUNS=200 G7_TOPIC=N npx vitest run test/math-g7.test.ts`.
9. **Screenshots** for a new picture kind, or a kind used as an answer for the first time: build `quiz.html` alone with vite and preview it on port 5179, a copy of
   `tools/math/dev/shots.cjs` in the scratchpad launched with `executablePath: "/opt/pw-browsers/chromium"`, at 390x844, 360x640
   and 844x390; look at them.
10. **Long check**, only when 5 to 9 are clean: all Lessons in 4 groups side by side, each group one run (the comparison with Grades
   5 and 6 takes over a minute and is built once for each run): `G7_TOPIC=N.1,N.5,N.9 RULES_LOG=<scratchpad>/rules.log npx vitest
   run test/math-g7.test.ts`; the rules log stays empty. Then `npx tsx tools/math/dev/probe.ts 1500 g7-N.` ends "done 0 chapters
   with notes". After a later change to the questions, the Lessons it touches run again.
11. **Full suite once** (`npx vitest run` with `G7_TOPIC` set to one Lesson, as the rest is checked; about 4 minutes) and `npm run build`.
12. **Record** in `MathMode_done.md`, one commit `Math mode M9: Grade 7 Topic N "<name>" (K chapters)` with the attribution
    lines, push, one memory line, a short report, wait.

## Pitfalls

- An introduction's sums and **bold** results may not appear in a question or answer: use numbers past the generators' range.
- A retry that can never succeed hangs the tests. Two wrong options can become the same text, or be right by chance:
  filter them by value. Number answers under 4 can make 0 an option.
- `G7_TOPIC` takes Topics or Lessons (6, 6.1 or 6.1,6.2); a chapter (6.1.1) matches nothing and stops with an error.
- Units stay beside their numbers with no-break spaces. Plurals and "is/are" with 1.
- Screenshots show the chapter files, not the code: make-gk first.
- A new container: `npm ci` if `node_modules` is missing, then `npx tsx` once alone before running it side by side.
- After a cut session: `git status`, then go on from that step.
- A Topic file of over 100 KB does not fit in one Bash command: write it with the Write tool, or in parts of about 50 KB.
- `vitest` hides `console.log`: a check of your own writes its notes to a file in the scratchpad.
- A command that ends in `| tail` always reports success: read the "Tests ... passed" line, not the exit code.
- Quartiles (settled in Grade 6 Topic 8): with an odd count of numbers the median belongs to neither half.

## End of the grade (a session of its own, or right after the last Topic if the owner asks)

Unit tests on every grade in parts, 4 at a time: `MATH_ALL=1` for each `test/math-gN.test.ts` below and for the other files, `G7_TOPIC` 1 to
the last for Grade 7, with `RULES_LOG`; then `CHROMIUM_PATH=/opt/pw-browsers/chromium npm run test:browser` alone (35 checks, about 30
minutes; read its log, the exit code can mislead). A record, one commit; the merge only when the owner asks.

## The prompt for the owner to paste

One new session per Topic: **high effort** for Topic 1, **medium** for the others. The chapter list as text if possible (fewer
tokens), or cropped pictures of the list only, with every Lesson in view.

For Topic 1 (high effort):

> Math mode M9, Grade 7 Topic 1 for "Don't Get Mad!" (AlbMarketsAutoPilot-lab/dgm-game). Fetch branch claude/math-M9 and read
> docs/prompts/MathMode_M9_G7.md there first, and follow it: it says what to read, how to work, in which order to run the checks, and
> how to keep token spending low without losing quality. Grade 7 is not set up yet: set it up with this Topic. Commit and push to
> claude/math-M9 when all checks pass. My chapter list follows.

For Topic 2 and later (medium effort; put the Topic's number for N):

> Math mode M9, Grade 7 Topic N for "Don't Get Mad!" (AlbMarketsAutoPilot-lab/dgm-game). Fetch branch claude/math-M9 and read
> docs/prompts/MathMode_M9_G7.md there first, and follow it: it says what to read, how to work, in which order to run the checks, and
> how to keep token spending low without losing quality. Grade 7 is set up, and the Topics before this one are done. Reuse the helpers
> and picture kinds the card names, and add a new kind only when a chapter needs it. Commit and push to claude/math-M9 when all
> checks pass. My chapter list follows.
