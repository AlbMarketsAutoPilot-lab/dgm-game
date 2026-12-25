# Math mode M9: the Algebra 1 session card

> Written on 24 Dec 2026, when Grade 8 was finished (8 Topics, 143 chapters, on main). It holds every step, so no older card has to
> be read. Owner: the same economy of tokens as in Grades 6 to 8, at the highest quality of code and pictures.

## Spend few tokens, never less quality

- **One Topic per session**, each in a new session. High effort only for Topic 1 (the set-up); medium for the others.
- **Read only what is named below**, by parts (`grep -n`, `sed -n`, `awk`), never a big file whole (`g8/t02.ts` is 183 KB).
  No subagents, no web searches; never read again a file just edited.
- **Plan every chapter's question types and slips before writing code.** Most waste was repairing a fast first draft.
- **Print little:** `show.ts ... brief`, `| tail` on tests, one joined screenshot per size.
- **Slow commands in parallel parts** (by Lesson, at most 4 at a time), long ones in the background, looked at every 15 minutes at least.
- Each check once, on the new Topic only; after an edit, again only for the Lesson that changed. Short reports.

## Read at the start, and nothing more

1. This card, and `git log --oneline -3`.
2. Two sections of the rules: `awk '/^## Pedagogical rules for every exercise/,/^## Step M9/' docs/prompts/MathMode.md` and
   `awk '/^### Working rules for every M9 session/,/^### Done in M9/' docs/prompts/MathMode.md`.
3. The memory note `project_math_alg1.md` (created with Topic 1; for Topic 1, `project_math_g8.md`); a feedback note only if its line
   touches the task.
4. `src/math/alg1/shared.ts` (for Topic 1: `src/math/g8/shared.ts`) and the first 75 lines of the newest Topic file (for Topic 1:
   the first 45 lines of `src/math/g8/t02.ts`).

Only when a step needs it: what a lower grade asks, `grep -n "Grade 8 Topic" docs/prompts/MathMode_done.md`, then the record of the
nearest Topic alone (table below).

## Where things stand

- Kindergarten to Grade 8 are on main and live. A push to main deploys the web game.
- **Who gets Algebra 1:** players of 14 and older have Grade 8 and Algebra 1 side by side (2 chapters of each in every quiz); players
  of 13 and younger reach it after Grade 8. It is the last course (owner: no Algebra 2). Until it has chapters on main, Grade 8 fills the quiz.
- Work on `claude/math-M9` (fetch; if behind main, `git merge --ff-only origin/main`); push only there. No pull request
  and no merge unless the owner asks.
- US English. Every chapter with a measurement unit has Metric and US (`us: { intro, quiz }`, each with its own numbers).

## Quality of Algebra 1

- **Go past Grade 8.** Same titles need larger or harder numbers, an unknown elsewhere, more steps, or a reason to choose. The
  same person meets both courses in one quiz, so an Algebra 1 question that feels like Grade 8 is seen at once.
- The Topics and their order come from the owner's lists. By the high school standards of the Common Core, what Grade 8 already
  asks, and whose helpers to reuse:

| Algebra 1 | Lower grades already ask (record of that Topic) | Reuse |
|---|---|---|
| N-RN: rational exponents, operations with radicals, sums and products of rational and irrational numbers | G8 T1: integer exponents, √ and ∛, rational or irrational | `g8/shared.ts` (`pw`, `rt`, `cb`, `N`, `vp`) |
| A-REI.B, A-CED: equations with letters as numbers, formulas solved for a letter, inequalities, compound ones, absolute value | G8 T2: letter on both sides, no or endless solutions; G7 T5: two-step inequalities | `g8/t02.ts` (`T`, `B`, `txt`, `sol`, `work`, `slips`), `g7/t05.ts`, `ray` |
| F-LE, S-ID.C: slope-intercept, point-slope and standard form, parallel and perpendicular lines | G8 T2, T3: slope, y = mx + b from graphs, tables, points, stories | `g8/t02.ts` (`ln`, `lnO`, `l4`, `q4`, `slQ`, `slS`) |
| F-IF, F-BF: f(x), domain and range, sequences, transformations, inverses, piecewise and absolute value functions | G8 T3: what a function is, tables, curves, graphs of stories, no f(x) | `g8/t03.ts` (`shp`, `fn5`, `ends`), `arrows`, `sketch` |
| A-REI.C, D: systems, also of inequalities, a line and a curve | G8 T5: substitution, elimination, graphs, number of solutions | `g8/t05.ts` (`El`, `std`, `cross`, `subS`, `elW`) |
| F-LE, A-SSE: exponential functions, growth and decay, interest | G8 T1: powers, scientific notation; G7 T3: simple interest | `g8/shared.ts`, `quad4` with `crv` |
| A-APR, A-SSE: polynomials, products, factoring | G7 T4: like terms, distributive property, a common factor | `g7/t04.ts` (`cmb`, `mulT`, `prod`, `eqv`), `xbar` tiles |
| F-IF, A-REI.B.4: quadratic functions and equations | G8 T1: x² = p; G8 T3: linear or not | `quad4` with `crv`, `g8/shared.ts` |
| S-ID: spread, standard deviation, two-way tables, lines of fit, residuals, correlation and cause | G8 T4: association, lines of fit by eye, relative frequencies; G7 T6 | `g8/t04.ts` (`cloud`), `scat`, `tway`, `bplot`, `hist`, `dplot` |

- The helpers of `g8/t03.ts` to `t08.ts` are mostly not exported: add an `export` line at the end of that file, never a copy.
- Two or three sentence forms per question type; contexts for ages 14 and up, which also suit grown-ups (science, space, money,
  technology, sport, travel, work).
- Every wrong option is a real slip, and its correction names the mistake. One defensible answer only: two forms of one expression, equation
  or line are the same answer, unless the question asks for one form by name ("factored form", "slope-intercept form").
- Negative numbers use the minus sign "−", never a hyphen; a negative number after an operation stands in parentheses: 5 − (−3).

### New texts that Algebra 1 needs (tried on 24 Dec 2026)

`N` in `g8/shared.ts` gives a text its value, and `vp` leaves out wrong options with the value of the answer. A text `N` cannot
read is NaN, and **`vp` then keeps it even if it equals the answer**. Before the first chapter that needs one of these, extend the
helper once, in Algebra 1's shared file, and look at it on a phone in the game's font:
- **Works:** polynomials and products, x² + 5x + 6 and (x + 2)(x + 3) have the same value; 2√3 and √12; 5√(2x); x/(x + 1); −3x².
- **NaN:** f(x) = …, |x − 3|, ≤ and ≥, ±, capital letters, "·", indexes (aₙ), letters as exponents (2ˣ), fractions as exponents.
- **Wrong without a warning:** f(3) is read as f times 3. A function's value needs its own reader.
- `m` in `src/ui/quiz.ts` raises only digits, ⁻ and ⁿ as real superscripts: 2ˣ, 3ˣ⁺¹ and x to the 1/2 need an extension there (Grade 8 Topic 1 did the same
  for roots). One letter has one value in `N`: two expressions could agree there by chance, so the check file compares with several values.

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
  `rays`, `parts` and `circ` are the models for lines crossing parallel lines, and `quad4`, `plane` and `afig` for transformations and graphs.
  `quad4` with `lns: [{ p: [[0, 1], [2, 3]], n: "A" }]` draws a whole line through the dots `p` (Grade 8 Topic 2; the second line is red and
  dashed; it also works as an answer, 4 across and 4 up). `plane` with `lns` does the same in the first quadrant, with `xl` and `yl` as names.
  From `g8/t02.ts` (exported at its end): equations as lists of parts `T` (a term) and `B` (parentheses) with `txt`, `sol`, `work` (the solution
  line by line), `slips` (solutions with a real mistake) and `lines` (numbered lines); lines with `pt`, `ln` (the text of y = mx + b), `lnO`
  (four equations as answers), `l4` and `q4` (a line and its picture), `tab` (its table), `slQ` and `slS` (slope and its slips).
  In `art-func.ts` (Grade 8 Topic 3): `arrows` arrow diagram from inputs to outputs, `sketch` graph of a story without a scale, straight or
  curved parts, parts with letters (`names`) or whole x-values (`nx`); `sm: true` in both when the picture is an answer. `quad4` with
  `crv: [[[x, y], …]]` draws curves through close points (`shp` and `fn5` in `g8/t03.ts` make them; export them there when needed).
  In `art-biv.ts` (Grade 8 Topic 4): `scat` scatter plot (letters, lines, ringed places, axes that start at any number; `bare` without
  numbers), `tway` two-way table ("?" red); `sm: true` in both when the picture is an answer. `cloud` in `g8/t04.ts` draws dots of a
  wanted kind (`up`, `wdown`, `none`, `hill`, …) and measures them; export it there when needed.
  `quad4` with `figs: [{ p, n }, { p, n, c: 1 }]` draws a figure (blue) and its image (orange, dashed) with letters, and `mir` a mirror
  line (Grade 8 Topic 6). In `art-angle.ts`: `angs` lines, angles and triangles to scale: parallel lines with a line across, exterior
  angles, triangles inside each other, lengths, right angles, equal sides.
  In `art-solid.ts` (Grade 8 Topic 8): `rsol` round solids to scale with their lengths: cylinder, its net, pipe, cone, cone in a cylinder,
  sphere, half sphere, balls in a tube, half sphere or cone on a cylinder, half sphere on a cone. In `g8/t08.ts` (add `export` for what you
  need) `pa` is an area or volume as an answer, a number times π written with π or with 3.14, and with its unit.
- `quad4` has the same scale on both axes (`sc`): curves that grow fast (exponential, quadratic) use `win` (Topic 6).
- **A new kind only when a chapter needs it**: one kind
  with options, not several alike; the look of the others; numbers readable at 844x390 (grids at most 6 spaces high,
  `quad4` 5 across and 3 up); texts in a picture question at most two lines on a phone.
- Answers of any length now fit the screen, but short ones keep the picture large: 13 letters at most for two columns.
- Lines (Topic 2, `alg1/t02.ts`): `L3` is Ax + By = C, `eqL` an equation as the answer (it leaves out options that are the same line in
  another form, `keyL`), `picL` a graph as the answer; `checkT2` reads any equation as a line (`read` in `test/alg1/check02.ts`).
- Functions, sequences, data (Topic 3, `alg1/t03.ts`): `fQ` is a rule f(x) = mx + b as the answer, `rcQ` a recursive formula, `exQ` an
  explicit one, `tl` dots around a trend line; open circles are `opn` of `quad4`; write a₁, aₙ₋₁ with ₁ ₙ ₋.
  `test/alg1/check03.ts`: `rule` (any rule as a function), `terms` (a recursive formula, term by term).
- Inequalities in x and y (Topic 4, `alg1/t04.ts`): `H` is ax + by < c (`hS` standard form, `hO` from slope and intercept, `hQ` one as the
  answer, `hB` a slip of it), `hPic` its graph, `cr2` two that cross at a grid point; half planes are `hp: [{ p, s: 1 | -1, d?: 1 }]` of `quad4`.
  `test/alg1/check04.ts`: `ineq` (any form), `planes` (from a picture), `solveN` (a system with 2 or 3 letters).
- |x| functions and functions in pieces (Topic 5, `alg1/t05.ts`): `Av` is a|x − h| + k (`aT` its text, `aQ` one as the answer, `vC` and `vG` its graph, `wA`
  the worked steps), `Pc` one piece with its ends (`mkP` makes a list, `rules` its lines, `pG` the graph with closed and open circles).
  `test/alg1/check05.ts`: `vee` (a rule with bars), `pw` (rules with conditions), `at` and `shows` (a graph read point by point, compared with a rule).
- `quad4` as an answer with dots or open circles: `sm: true` and 3 spaces to each side, or both kinds of circles look alike on a phone.
- `nb` ties only texts of at most 26 letters together: tie the parts of a longer rule one by one.
- Pictures as answers need a short question: two lines "A: ..." and "B: ..." above them make them tiny at 844x390. Write both in the sentence.
- **Powers, curves and sequences (Topic 6):** a text writes `x^(2/3)` or `2^(x + 1)`, and the quiz raises it; roots go up to `⁹√`. Exports of
  `t06.ts`: `Ef` (a × bˣ⁻ʰ + k, made by `ef`) with `eB` its rule, `eT` "f(x) = …", `eV` a value; `pE` a power as text, `rad` a root; `wB` a graph
  beside a question, `wG` a graph as an answer; `Gs` a geometric sequence with `gX` its explicit and `gR` its recursive formula.
  The kind `win` (`art-func.ts`) is a window with its own y scale (`sy`), one or two curves with letters and dots; `sm` for answers, `low` above
  four wide answers. `check06.ts` has the readers. A slope or quotient in a wrong answer must be a whole number (`isI`), or it
  shows as a fraction with 13 digits.
- **Polynomials (Topic 7):** exports of `t07.ts`: `Po` is a list of terms `[number, exponent of x, exponent of y]` (`po`, `one`, `bi`); `nm`
  standard form, `add`, `sub`, `sc`, `mu` calculate, `pt` writes it, `pr` a product, `fQ` a factored quadratic, `sq2` a square, `conj` a conjugate
  pair, `can` whether it can be factored; `pq` makes the question. Kinds in `art-poly.ts`: `atiles` algebra tiles, loose (`sets`) or as a
  rectangle (`top`, `left`, `bare`, `open`), `sm` for answers; `agrid` an area model with "?". `check07.ts` has the readers. "Factored
  completely" and "can be factored" need every wrong option tested: a leftover x² − 1 or a second b makes a second right answer.
- **Quadratic functions (Topic 8):** exports of `t08.ts`: `Qd` is a(x − h)² + k (`qd` makes one, `qv` a value, `cf` its a, b, c); `vT` and `vF`
  vertex form, `sT` and `sF` standard form, `fT` factored form, `xx` two solutions as text; `rQ` a rule as the answer; `line` the curve, `dots` its grid
  points, `gA` a graph as an answer (x from −3 to 3, y from −5 to 5, or it is too small on a phone), `gB` one beside a question. `win` also has open
  circles (`opn`) and dots without a curve (`crv: []`). `check08.ts` has the readers: `quad`, `curve` (a parabola from a picture), `set` (y ≥ 3).
- **Quadratic equations (Topic 9):** exports of `t09.ts`: `Sl` is a set of solutions, as text and as values: `sl` from numbers and fractions
  ("−2 and 5", "Only 3"), `su(p, n, q)` is (p ± √n)/q in simplest form, `qs(a, b, c)` solves an equation; `solQ` asks with such options and leaves
  out equal ones; `red` and `rT` simplify a square root, `fx` a fraction. A number with a raised exponent before a root needs a × ("m⁴ × √(5m)"):
  "m⁴√(5m)" is drawn as a fourth root. `tab` of `g8/t02.ts` can write decimals as 19.760: use `dtab` here. `check09.ts` has the readers: `poly`,
  `roots`, `solve`, `nums` (an option's numbers), `simple` (simplest form), `cond` ("k < 9").
- **Working with functions (Topic 10):** exports of `t10.ts`: `fu(t, a, h, k, b, g)` is a·core(b(x − h)) + k with t = "r" (√), "c" (∛), "a" (|x|),
  "e" (gˣ) or "q" (x²); `fv` its value, `bT` its text, `dmT`/`rgT` domain and range as text, `fuQ` a question with a rule as the answer; `fgA` a
  graph as an answer (−4 to 4), `fgB` a graph beside the question; `mvF`, `rfX`, `rfY`, `stV`, `stH` move, mirror and stretch it.
  `test/alg1/check10.ts` reads the kind of function from any curve.
- **Statistics (Topic 11, `t11.ts`; add `export` for what you need):** `dotsA` a dot plot with its list, `hs` a histogram, `hsA`, `bpA`, `dpA` pictures as
  answers, `five0` the groups of the five numbers if the counts decide them, `neat` a list with a whole mean and standard deviation, `farL` a list
  with an outlier, `free` drops a question that offers the other custom's quartile. `check11.ts` measures lists and reads shapes.
- A picture that is an answer is small on a phone: give the kind a narrow, high form (`sm` in `art-stat.ts`) before the screenshots.

## Setting up Algebra 1 (once, with Topic 1)

Do as Grade 8 Topic 1 did. The model is its commit (print it without the chapters):
`git show ac4c7db -- src/math/course.ts tools test/math-place.test.ts test/math-quiz.test.ts test/math-play.test.ts | cut -c1-260`, and `src/math/g8.ts`.
The grade id is **`alg1`**, its name "Algebra 1", chapter ids `alg1-1.1.1`. It does not start with "g" and is longer than "g8": every place that
counts letters or looks for g and a digit goes wrong (steps 3 and 4).
1. `src/math/alg1/shared.ts`: imports and exports again what it needs from `../g8/shared`; no copies. Its own `C` gives the ids
   `alg1-`, as `C` and `makers` in `g8/shared.ts` do. `src/math/alg1/t01.ts`, and the entry `src/math/alg1.ts` (`ALG1`).
2. `data/math/course.json`: grade `alg1` "Algebra 1" after `g8`, in the file's compact style (inserted as text, never dumped); files in `data/math/alg1/`.
3. `CODE` in `src/math/course.ts` (lazy import), `tools/math/make-gk.mjs` (its description of the grade too), `tools/math/dev/all.ts`, in
   `tools/math/dev/probe.ts` the number limit (`/^g[5678]-/` misses alg1), in `tools/math/dev/hang.ts` the two patterns for file names (`src/math/g…`),
   `test/math-place.test.ts` (also where Grades 7 and 8 read "−"), and in `test/math-quiz.test.ts` the grade list and a Topic count line.
4. `test/math-alg1.test.ts` from `test/math-g8.test.ts` (`ALG1_TOPIC`, `ALG1_RUNS`, `repeatsBelow` against Grades 8 and 7), and one
   `test/alg1/checkNN.ts` per Topic that works every answer out again. `NEWEST` there cuts the id with `slice(3)`: use `c.id.split("-")[1]`.
5. `GRADES` (`src/math/progress.ts`) and the grade names (`src/math/records.ts`) already hold alg1. Run `test/math-play`, `math-progress` and
   `math-records`: in `math-play` the offer for 14 changes to 2 chapters of Grade 8 and 2 of Algebra 1 (13 stays with Grade 8). Look at the
   quiz's chapter cards and the Records page for a player of 14: "Algebra 1 · Lesson 1.1 · …" must fit a phone.

## Building a Topic

1. **Read the owner's list.** Exact titles (`name`), short ones of about 30 letters (`short`). "Also consider" items are chapters
   after their Lesson's own; "Checkpoint" lines are no chapters. A Lesson without chapters in the list still gets one of our own.
   Count twice. A Lesson missing, cut off or unclear: ask before building it, never guess.
2. **Plan** against the grades below, with the Metric and US numbers, before any code.
3. **course.json:** insert the lines; `git diff --stat` shows added lines only.
4. **Code:** `src/math/alg1/tNN.ts` (header comment: what the grades below ask, what this adds, the standards).
5. **Look:** `npx tsc --noEmit -p .` prints nothing; `npx tsx tools/math/dev/show.ts alg1-N. 1 brief`, read for math, wording and one
   right answer; `stress.ts alg1-N.L` per Lesson side by side, 40 seconds each (`hang.ts <id>` names the line of a hang).
6. **Tests:** `test/alg1/checkNN.ts` and the count line. Write the readers from a printed list of all sentence forms (numbers replaced by #),
   then run them over 100 quizzes of each chapter: this finds most mistakes of the generators in seconds.
7. **Files:** `node tools/math/make-gk.mjs` (`git status`: no older chapter file changes), then delete `node_modules/.vitest-cache`
   and `node_modules/.vite/vitest`.
8. **Quick checks first**, so that the long check runs once, on finished code. Repair what they find, then make-gk again:
   - the place of the right number: `npx vitest run test/math-place.test.ts -t "Algebra 1"` (20% to 30% in each place);
   - the **bold** results of the introductions against the answers of 6,000 quizzes of each chapter (one hit in thousands stops the long check);
   - the length of questions with a picture: about 58 letters at most (2 lines on a phone);
   - the new check file over 200 quizzes of each chapter, with the comparison with Grades 8 and 7; where a question repeats,
     use numbers past that grade's range: `ALG1_RUNS=200 ALG1_TOPIC=N npx vitest run test/math-alg1.test.ts`.
9. **Screenshots** for a new picture kind, or a kind used as an answer for the first time: build `quiz.html` alone with vite and preview it on port 5179, a copy of
   `tools/math/dev/shots.cjs` in the scratchpad launched with `executablePath: "/opt/pw-browsers/chromium"`, at 390x844, 360x640
   and 844x390; look at them.
10. **Long check**, only when 5 to 9 are clean: all Lessons in 4 groups side by side, each group one run (the comparison with Grades
   7 and 8 takes over a minute and is built once for each run): `ALG1_TOPIC=N.1,N.5,N.9 RULES_LOG=<scratchpad>/rules.log npx vitest
   run test/math-alg1.test.ts`; the rules log stays empty. Then `npx tsx tools/math/dev/probe.ts 1500 alg1-N.` ends "done 0 chapters
   with notes". After a later change to the questions, the Lessons it touches run again.
11. **Full suite once** (`npx vitest run` with `ALG1_TOPIC` set to one Lesson, as the rest is checked; about 4 minutes) and `npm run build`.
12. **Record** in `MathMode_done.md`, one commit `Math mode M9: Algebra 1 Topic N "<name>" (K chapters)` with the attribution
    lines, push, one memory line, a short report, wait.

## Pitfalls

- An introduction's sums and **bold** results may not appear in a question or answer: use numbers past the generators' range.
- A retry that can never succeed hangs the tests. Two wrong options can become the same text, or be right by chance:
  filter them by value. Number answers under 4 can make 0 an option.
- `ALG1_TOPIC` takes Topics or Lessons (6, 6.1 or 6.1,6.2); a chapter (6.1.1) matches nothing and stops with an error.
- Units stay beside their numbers with no-break spaces. Plurals and "is/are" with 1.
- Screenshots show the chapter files, not the code: make-gk first.
- A new container: `npm ci` if `node_modules` is missing, then `npx tsx` once alone before running it side by side.
- After a cut session: `git status`, then go on from that step.
- A Topic file of over 100 KB does not fit in one Bash command: write it with the Write tool, or in parts of about 50 KB.
- `vitest` hides `console.log`: a check of your own writes its notes to a file in the scratchpad.
- A command that ends in `| tail` always reports success: read the "Tests ... passed" line, not the exit code.
- A sum in a correction must be exact: no rounded quotient (1.167) behind "=".
- The filler options of `sq` and `nu` ("1 too much", "10 too little") can be right by chance when a question has a second solution (x² + 17x = −72):
  keep the other solution far away, and let the check file try every option in the equation.
- The comparison with lower grades sees only words and numbers, not pictures: "Which equation does this line have?" needs other words.
- In a question, `\n` starts a new line ("Line 1: …"); at most 6 such lines of about 24 letters. With them, answers of 14 letters at most
  stay in two columns.
- `test/g8/check02.ts` has readers for equations and lines (`root`, `lin`, `line`, `through`, `sameLine`): export them there, do not copy them.
- `check03.ts` reads curves (`meet`: where a curve meets a vertical or horizontal line) and graphs of stories (`drawn`, `inWords`).
- Two lines with the letters A and B must not end at the same place (`ends` in `g8/t03.ts`), or one letter covers the other.
- `check04.ts` measures dots (`fit`, `curve`, `kind`): export them there, do not copy them.
- Systems of two lines are in `g8/t05.ts` (Topic 5; add `export` for what you need): `El` (an equation with its text), `std`, `slo`,
  `cross`, `subS` and `elW` (worked steps); `neat` and `apart` keep the line letters off the axes, the edges and the other line.
- Figures that move are in `g8/t06.ts` (Topic 6; add `export` for what you need): a move `Mv` (`tr`, `mi`, `ro`, `di`, two in a row
  `seq`) knows its words, its rule, its way back and its slips, which are moves themselves; `shape` and `scene` find figures that fit
  the plane; `tri3` a triangle from two angles, `corn` an angle in it, `pair` two similar triangles, `flip` a mirrored drawing.
- `check06.ts` reads a move from words or a rule (`move`), compares shapes (`ratio`) and measures angles: export them there, do not copy them.
- Right triangles are in `g8/t07.ts` (Topic 7; add `export` for what you need): `TR` all whole-number ones up to 100, `sC` and `sA` the slips for
  a hypotenuse and a leg, `wC` and `wA` the worked steps, `nT` a length to the nearest tenth, `tri` a triangle to scale, `BX` boxes with a
  whole diagonal. `afig` with `tall: true` draws figures that are as high as wide.
- "foot" (the lower end of a ladder) counts as a US unit in the tests: write "lower end" or "base". A "square yard" is a unit, too.
- Give the ends of parallel lines room past a triangle, or the arrow mark lies on a letter or an angle.
- Two labels in one triangle need room: limit the angles or the size (about 160 px for two angles at one side).
- A coordinate that is −0 makes the chapter file differ from the code: add `+ 0`.
- Moves in words are long: options with two moves wrap on phones and shrink the picture; shorten them ("then reflect (y-axis)").
- Two equations beside a wide graph make it tiny in landscape: write them in the question's one line.
- Above four answers over the full width, a picture is only about 100 px high at 360x640: leave out axis numbers nobody needs.
- A big table above four graphs makes them too small at 360x640: put the x-values into the question, or give the table 4 columns.
- `m · x` with a fraction m: multiply first, then divide (`(m[0] * x) / m[1]`), never `nv(m) * x`.
- For screenshots use the built and previewed `quiz.html`; the dev server takes minutes.
- A right angle or an equal length that a question needs must be marked in its picture or said in its words.
- Quartiles (settled in Grade 6 Topic 8): with an odd count of numbers the median belongs to neither half.

- `vp` and `N`: see "New texts" above; an option that is NaN is compared only as text.

## End of the course (right after the last Topic, when the owner asks)

About 3 hours. Unit tests on every grade **Topic by Topic**, 4 at a time (a list of jobs with `xargs -P4`), all with `RULES_LOG`, in the background:
`MATH_ALL=1` for `math-gk` and `math-g1`; `G2_TOPIC` to `G8_TOPIC` and `ALG1_TOPIC` one Topic each (Topics: 16, 17, 17, 17, 8, 8, 8). `MATH_ALL=1`
for Grades 2 to 4 goes over the test's 20-minute limit. A Topic whose long check passed the same day, with no change since, need not run
again. The other files once. No test process may be left; then `CHROMIUM_PATH=/opt/pw-browsers/chromium npm run test:browser` alone (35
checks, about 35 minutes; the screen sizes print nothing for 15 to 25 minutes; read the log, the exit code can mislead). A record, one
commit. Only when the owner asks for the merge: a pull request like #86, merged with a merge commit when GitHub's own checks are green, then look that "Pages" succeeded.

## The prompt for the owner to paste

One new session per Topic: **high effort** for Topic 1, **medium** for the others. The chapter list as text if possible (fewer
tokens), or cropped pictures of the list only, with every Lesson in view.

For Topic 1 (high effort):

> Math mode M9, Algebra 1 Topic 1 for "Don't Get Mad!" (AlbMarketsAutoPilot-lab/dgm-game). Fetch branch claude/math-M9 and read
> docs/prompts/MathMode_M9_ALG1.md there first, and follow it: it says what to read, how to work, in which order to run the checks, and
> how to keep token spending low without losing quality. Algebra 1 is not set up yet: set it up with this Topic. Commit and push to
> claude/math-M9 when all checks pass. My chapter list follows.

For Topic 2 and later (medium effort; put the Topic's number for N):

> Math mode M9, Algebra 1 Topic N for "Don't Get Mad!" (AlbMarketsAutoPilot-lab/dgm-game). Fetch branch claude/math-M9 and read
> docs/prompts/MathMode_M9_ALG1.md there first, and follow it: it says what to read, how to work, in which order to run the checks, and
> how to keep token spending low without losing quality. Algebra 1 is set up, and the Topics before this one are done. Reuse the helpers
> and picture kinds the card names, and add a new kind only when a chapter needs it. Commit and push to claude/math-M9 when all
> checks pass. My chapter list follows.
