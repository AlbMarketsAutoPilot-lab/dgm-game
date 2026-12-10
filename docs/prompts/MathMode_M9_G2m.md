# Math mode, step M9 continued: Grade 2 from Topic 16, prompt for a new session

> Prepared on 10 Dec 2026 at the end of the session that built Grade 2 Topic 15 (Topics 1-15: 243 chapters; last Topic
> commit c5a14a9)
> on branch `claude/math-M9`. Grade 1 is merged to main (PR #70). Update, 10 Dec 2026: Topic 16 was Grade 2's last;
> Grade 2 (262 chapters) passed its end checks and was merged to main at the owner's request. The owner's
> working rules are all in `docs/prompts/MathMode.md` (Step M9, "Working rules for every M9 session", "Pedagogical
> rules for every exercise"); the block below repeats every one, with the owner's decisions kept in Claude's memory.
> The rest of this file is the technical notes. Paste the block below into the new session.

```text
Math mode, step M9 of docs/prompts/MathMode.md for "Don't Get Mad!" (repository AlbMarketsAutoPilot-lab/dgm-game):
GRADE 2, one Topic at a time, from Topic 16 on. Kindergarten (15 Topics, 290 chapters) and Grade 1 (16 Topics,
275 chapters) are done and merged; Grade 2 Topics 1-15 (243 chapters) are done on claude/math-M9, not merged.
Work on the existing branch claude/math-M9: fetch it from origin and check it out; do not start a new branch from
main unless I say so. Push only with: git push -u origin claude/math-M9
NO AUDIO in Grade 2 (no voice clips, no speaker, no "listen" questions; only Kindergarten has a voice).

READ FIRST, before anything else:
- docs/prompts/MathMode.md: "Pedagogical rules for every exercise" (all 10), Step M9 with "Working rules for every M9
  session", and "Done in M9" (above all the Grade 1 Topics and Grade 2 Topics 1-15, so each new Topic goes further
  than what is there; Grade 1 Topic 16 "Step Up to Grade 2" already previews Grade 2 work).
- docs/prompts/MathMode_M9_G2m.md (the technical notes, "Building a Topic", the scratchpad scripts, pitfalls).
- src/math/g2.ts (Topic 15 is the newest pattern), test/math-g2.test.ts, test/math-check.ts, test/math-quiz.test.ts,
  src/render/art-g2.ts, src/render/art-time.ts, src/render/art-count.ts, src/render/art-place.ts, src/render/art-measure.ts,
  src/render/art-geo.ts, src/render/art-data.ts, src/render/art-shapes.ts, src/render/art-share.ts, src/math/g1.ts (what Grade 1 already asks),
  tools/math/make-gk.mjs.
- Your memory notes for this repository (memory_list, then read those about Math mode and the owner's feedback).

HOW TO TALK AND DECIDE (owner's rules; all in MathMode.md; they count without exception)
* Short, plain answers: I am on a limited plan. No repeated research, no long logs.
* STOP means stop at once. A yes/no question: answer yes or no first.
* Technical decisions are yours: never ask me to choose between technical options.
* Never guess: verify in the code, the docs or what I send (images included). If unsure or not secure: STOP and ASK.
* A really confusing chapter title: never guess with made-up exercises; ask me for example exercises of that chapter
  (rare cases only, clear titles are built without asking) and build the other chapters meanwhile.
* "memorize" = save it to memory AND write it into MathMode.md, with the Topic's commit.
* Never write a NEW rule into MathMode.md before I approve its text: show it in chat first, word for word, and say
  where it comes from (my words, the md, or your own knowledge). Topic records in "Done in M9" need no approval.
* Never a model name in commits, code comments or any file of the repository.

HOW TO WORK THROUGH THE GRADE
* Work independently for a whole Topic: I know and approve your methods. No approval rounds for the transcription,
  short titles, chapters, texts or pictures. Stop and ask only when unsure.
* One commit and push per Topic, at its END, only after every check passed. Never a commit in the middle of a Topic;
  if a hook asks for one, answer in one line that it comes at the end of the Topic. Commit message:
  Math mode M9: Grade 2 Topic N "<name>" (K chapters), ending with the attribution lines the session gives.
* Never a pull request or a merge unless I ask. All of Grade 2 stays on claude/math-M9 until I ask for its merge.
* After each Topic: one memory line, then a short report (what was built, created chapters and assumptions, what was
  fixed, what is still open), then wait for my next images.
* Check at least every 15 minutes whether a running process is blocked (new output, CPU use, leftover processes) and
  act at once if it hangs. Never chain a step that could hang in front of long steps. Every long run gets a kill
  timeout. Look for leftover vite/vitest/browser jobs before starting new ones. Tell me at once when timing is off.

CHECKS
* Per Topic: tsc, then the unit tests; the long question check runs on the NEWEST Topic only (MATH_ALL=1 runs every
  chapter of every grade: only before a merge, or when shared question makers change). The rules log must be empty.
* Per Topic, only when a Topic adds a new kind of picture or changes the quiz screen: screenshots of the affected
  questions at 390x844, 360x640 and 844x390, looked at before the commit (fix anything cut, too small or unclear).
  Phone sideways (844x390): pictures may stay as small as Topics 4-6's (my words, 4 Dec 2026: "keep landscape
  (844×390) as is"); fix only what is cut or unreadable there.
* The full browser checks (35, about 40 minutes) run ONCE PER GRADE, at the end of the grade, before its merge,
  together with MATH_ALL=1 unit tests; never per Topic. 2-hour limit, checked every 15 minutes; it must end
  "35 of 35 browser checks passed."
* Look at every screen as a player would (phone upright, phone sideways, PC) before showing or committing it; never an
  empty or bare panel, nothing cut, nothing overlapping.

PEDAGOGY (MathMode.md "Pedagogical rules for every exercise"; a chapter that breaks one is not finished)
* Fit Grade 2's standards (Common Core grade 2: 2.OA, 2.NBT, 2.MD, 2.G) and the chapter's title.
* Never the same exercise in two grades: no Grade 2 question that Grade 1 (or Kindergarten) can produce, same kind
  with the same numbers; a lower grade's kind comes back only with numbers past that grade's range or in a harder
  form (unknown elsewhere, strategies, reasoning, more steps). Each grade harder than the one below. The tests
  enforce it (repeatsBelow against Grade 1).
* Climb inside the chapter: easy, medium, hard really differ (larger numbers, harder unknown, fewer supports, one
  more step); the tests check the hard ones climb.
* Pictures are models of a strategy (number lines, base-ten blocks, arrays, bar diagrams), never decoration.
* The introduction is a worked example that teaches every one of the 6 questions, from the easiest to the hardest,
  and never answers any of them (its numbers differ; the tests check every sum and difference in it).
* Word problems by structure (add to, take from, put together, take apart, compare; one and two steps in Grade 2);
  Grade 2 never reuses Grade 1's or Kindergarten's story sentences.
* Distractors are real mistakes children make; options alike in form and length; exactly one defensible answer;
  each correction names the mistake and shows the strategy. Each quiz mixes at least two kinds of question.
* One idea per question, the chapter's idea. Plain words: children read; short sentences, one idea each.

CONTENT AND LOOK
* Each chapter: Introduction, 6 questions (2 easy 1 point, 2 medium 3 points, 2 hard 6 points; 4 answers, exactly one
  right) and a correction for each wrong answer ("Right answer:" and why).
* Number chapters get generators; pictures drawn from their numbers; every answer worked out again by the tests.
* Grade 2 word problems and idea chapters (geometry, measurement, time, money, data) use generators, like
  Kindergarten and Grade 1 (my answer at Topic 1, recorded in MathMode.md). Do not ask again in Grade 2.
* Titles: the Topic / Lesson / Chapter titles from my images are written EXACTLY (name); short titles (short, about
  30 letters) keep the math meaning. "Also consider" items are chapters numbered after their Lesson's; a Lesson with
  no chapters gets one created chapter (say so in the report).
* Calm, zen screens built from the game's own pictures (no stripes, no loud bars); pictures at a grown-up, detailed
  level, never childish; Mr. Lin only as his picture in the introduction and the corrections.

I send a Topic as images (Topic / Lessons / Chapters). Build it as docs/prompts/MathMode_M9_G2m.md, "Building a
Topic", says. Grade 2 is already set up. If Lessons share one list of chapters in my images, split them by the
titles' meaning and say so in the report (Topic 4: "without regrouping" to 4-1, "with regrouping" to 4-2; Topic 7:
the models to 7-1, the word problems to 7-2, and 7-3 left with none got a created chapter; Topic 10: "without
regrouping" to 10-3, "with regrouping" to 10-4, and 10-1 left with none got a created chapter). If an image may go on
below its last chapter, take what is shown as the whole Lesson and say so in the report (Topic 7: 7.8.2; Topic 8:
8.8.2; Topic 9: 9.6.2, 9.10.1; Topic 10: 10.7.2; Topic 11: 11.6.2; Topic 12: 12.3.1, 12.7.2; Topic 15: 15.5.1). If a title is partly hidden in an image and its end is clear from the other titles, complete it and say so in
the report (Topic 5: 5.3.2; Topic 6: 6.3.2; Topic 8: 8.8.2).
```

## Where things stand

- **Kindergarten:** 15 Topics, 290 chapters, with voice; merged (PR #69). **Grade 1:** 16 Topics, 275 chapters, no
  voice; merged (PR #70).
- **Grade 2 on `claude/math-M9`:** Topic 1 "Fluently Add and Subtract Within 20" (40 chapters, c97437e), Topic 2 "Work
  with Equal Groups" (13, ca66c1e), Topic 3 "Add Within 100 Using Strategies" (13, 79deec7), Topic 4 "Fluently Add
  Within 100" (17, 76898a9), Topic 5 "Subtract Within 100 Using Strategies" (13, 08c31eb), Topic 6 "Fluently Subtract
  Within 100" (15, f93acc7), Topic 7 "More Solving Problems Involving Addition and Subtraction" (12, 7e1e8f5), Topic
  8 "Work with Time and Money" (22, 2387d4a), Topic 9 "Numbers to 1,000" (18, 6af85a4), Topic 10 "Add Within 1,000
  Using Models and Strategies" (12, c0c8f82), Topic 11 "Subtract Within 1,000 Using Models and Strategies" (12, 75b8cf9), Topic 12 "Measuring Length" (17, 470ba1c), Topic 13 "Shapes and Their Attributes" (19, 9f0cef6), Topic 14 "More Addition, Subtraction, and Length" (10, effe40c), Topic 15 "Graphs and Data" (10, c5a14a9), Topic 16 "Step Up to Grade 3" (19, the commit "Math mode M9: Grade 2 Topic 16"). Each
  is recorded in MathMode.md "Done in M9" with what Grade 1 already had.
- **Settled for Grade 2:** generators for every chapter, word problems and idea chapters too (owner, Topic 1). No audio.
- **Still open (do not decide alone):** the stand-in rule and the voice credit wording (MathMode.md, "Still to
  decide"), merging Grade 2, and the end-of-grade checks (35 browser checks and MATH_ALL=1, only at the end of Grade 2).

## The Grade 2 code

- `src/math/g2.ts`: one `// ==== Topic N ====` part per Topic (makers, a `TN` object of generators, a `TNI` object of
  introductions built from shared `IntroPart`s and `ex()` examples), the `G2` list at the end (`C("N.L.C", TNI.x,
  TN.x)`). Shared helpers already there: `E`, `total`, `ev`, `holds`, `fillIn`, `sides`, `checked`, `solve`, `story`,
  `story3`, `threeStory`, `threeMiss`, `notSame1`, `picSent`, `blocksOf`, `two(rnd, [lo, hi], newTen?, low = 12)`,
  `many2`, `solveN`, `dT` / `dO` (tens and ones digit), `tensW` / `onesW`, `up10`, `jumpsW`, `stopsOf`, `termsOf`, `RC`
  ("3 rods and 4 cubes"), Topic 5's `subP` (a two-digit subtraction, with or without a broken ten), `subP1`, `subNear`,
  `viaTenB` / `upSteps` (jumps back through a ten, jumps on to subtract), `stopHidden`, `subStory`, `subSent`,
  `NAMES`, `OBJ`, `COLOURED`, `COL3`, `COL4`, `listW`; Topic 6's `colSub` (a column subtraction picture), `blocksSub`
  (blocks for a − b, a rod broken or not), `sub1` / `sub2` / `sub2R` (one-digit, two-digit without and with a broken
  ten), `backW` (the small ones taken from the big ones), `rodsW` / `cubesW` ("1 rod", "3 cubes"), `tO` ("4 tens and
  1 one"), `story6` / `storyQ6` / `storyEq6` / `barPick6` (Topic 6 stories); Topic 7's `story7(rnd, kind, x, y, z)`
  (23 story kinds: add to, take from, put together, take apart, compare with more/fewer/lower/higher, two-step, with
  the unknown at the start, the change or the end; `first` is the hidden first step), `why7`, `known7`, `fit7` (a
  sentence tells a story: true, the story's numbers and its answer, all of them), `nonNeg` / `fair` (no side goes
  below 0 on the way), `solve7`, `storyEq7`, `barPick7`, `barEq7`, `sent7`, `family7`, `notSent7`, `who7`, `says7`,
  `check7`, `twoEq7`, `whatWrong7` (the mistakes with =), `sign1` / `signsQ` / `fillSigns` / `blankSN` (signs), `n20`
  / `n100` (two-step numbers within 20 and 100).
  Topic 8 (money and time): coin groups `Grp` with `val8` / `size8` / `said8` ("2 quarters and 1 dime") / `on8`
  (count on from the biggest coin), `grpAll8` / `grp8` (every group of some coin kinds in a range, drawn at random;
  kinds may be a function, drawn again until a group exists), `fewest8`, `money8` (a money answer with fallbacks),
  `moneyEq8` / `moneyEqs8` (money equations, ¢ with `fC`, dollars with `fD`), `story8` / `solve8` (money stories),
  `change8`, `clerk8`, bills `Bl` / `valB` / `saidB` / `cashPic`, `enough8` ("Yes, 6¢ left", "Need 4¢ more", "Just
  enough"), times `tm8` ("7:05"), `add8` (12-hour clock), `dur8` ("1 hour 15 minutes"), `steps8` (count on), `ap8`
  (minutes after midnight to "9:15 a.m."), `ck8` / `dg8` (clock face, digital clock), `misreads8` (the usual clock
  mistakes), `words8` (spoken, minutes after/before, quarter past/to; the test reads them back with `saidTime`). `re8(() => ...)`
  retries inside one question (never `return T8.x(rnd)[i]`); `tidy8` cleans every Topic 8 text (one dot after
  a.m./p.m., "1 dime makes", "an eraser").
  Topic 9 (numbers to 1,000): `h9` / `t9` / `o9` (digits), `H9` / `Tn9` / `On9` ("1 hundred", "3 tens"), `hto9`,
  `name9` (number words to 1,000) with `wordSlips9`, `exp9` (expanded form), `blocks9` (a `place` picture), `re9`
  (retries inside one question), `nq9` (numQ with shuffled answers, hi 1000, fallbacks n±1 to n±3), `num9`, `seq9` /
  `count9` (counting lists with one blank), `lineQ9` (number lines by 1, 5, 10 or 100), `cmpS9`, `story9`.
  Topic 10 (add within 1,000): `D10` (digits), `reg10(a, b)` (`co` new ten, `ct` new hundred), `pair10(rnd, co, ct,
  aH = [2, 6], bH = [1, 3], max = 999)` (two numbers with the trades asked; first hundreds 2 or more, because the
  intros use 1xx first numbers), `sumQ10` / `sumMist10` / `why10` (a sum with the usual slips: no new ten, no new
  hundred, a digit written as is), `eq10(rnd, level, eq, mist, how, pre = "", hi = 1000)` (solves the blank directly
  as the other side minus the known terms; drops candidates whose sides pass 1000), `pl2` (a `place2` picture),
  `steps10`, `countOn10`, `absDig10` (the "smaller digit from the bigger" slip), `story10` (kinds add, join, more,
  three, both: new Grade 2 sentences; the test reads them with `STORY10`), `storyQ10`, `sentQ10`, `missPart10`,
  `balance10` (forms 0-5, sides to 1,000).
  Topic 12 (measuring length): the `OB12` table (things with their customary and metric units and values), `unit12`,
  `fit12`, `some12`, `L12(n, u)` ("5 inches"), `rPic12(rnd, u, items)` (a ruler only as long as the things need, 6-10
  inches or 8-12 centimeters), `rWhy12` (count the spaces from the start), makers per idea: units (`inWhich12`,
  `unitFor12`, `order12`), estimates (`about12`, `bench12`, `nearOne12`), units and number of units (`rep12`, `conv12`,
  `bigger12`), rulers (`readR12`, `plusR12`, `wrongR12`, `twoR12` diff/which/sum, `precise12`, `lineUp12`), tools
  (`toolWhich12`, `toolFor12`, `toolPick12`), comparing (`howMuch12`, `twoStep12`, `lineCmp12`); the `T12` object
  maps each chapter to its six makers and `T12I` holds the intros.
  Topic 11 (subtract within 1,000): `reg11(a, b)` (`ten` a broken ten, `hund` a broken hundred), `pair11(rnd, ten,
  hund, aH = [3, 8], bH = [1, 3], min = 100)` (two numbers with the breaks asked; digits 1-9, a difference of `min` or
  more with tens and ones not 0), `why11`, `absDig11` (the "smaller digit from the bigger" slip), `difMist11` /
  `difQ11` (a difference with the usual slips), `ok11`, `eq11` (a blank solved directly; + and − terms), `ps11`,
  `countOn11`, `parts11`, `walk11`, `back11`, `LEFT11`, `pv11`, `SLIPS11`, `story11` (kinds take, apart, compare,
  fewer, change, two: new Grade 2 sentences; the test reads them with `STORY11`), `storyQ11`, `sentQ11`,
  `sentStory11`, `sentBlocks11`, `sentLine11`, `missPart11`, `balance11` (sides to 1,000).
  Topic 13 (shapes and equal shares): Grade 1 Topic 14's shape helpers are exported from g1.ts and imported, never
  copied (`SH14`, `OPEN14`, `CURVE14`, `COL14`, `corners14`, `sides14`, `lens14`, `sq14` (outward square corners only),
  `equal14`, `convex14`, `turn14`, `turns14`, `VEF14` [faces, vertices, edges], `SNAME14`); `POLY13` (polygons to 6
  sides, with an equal-sided hexagon and an arrowhead), `CONVEX13`, `any13` / `some13` / `geo13` / `many13`,
  `pickPoly13` (polygon answers, "the blue shape"), `re13` (retry inside a question), `NM13` / `PLN13` (names by
  sides), rules `RULE13` / `VHAS13` (sorting, two rings), solids `F13` / `V13` / `E13` / `SN13` / `sing13`, riddles
  `RID13`, faces by kind `FK13`, tiling `tilesOf13` / `gridPic13` / `rowCol13`, equal shares `cut13(rnd, n, fair,
  forms)` (strips, 4 small rectangles, circle sectors), `WAYS13` (thirds of a 3×3 square and fourths of a 4×2 rectangle
  cut in different ways, fair and look-alikes), `way13`, `pickShare13`, `fr13` ("two thirds", "the whole"), `aPart13`;
  the `T13` object maps each chapter to its six makers and `T13I` holds the intros.
  Question makers: `numQ` and `textQ` (from g1.ts), `pickOne`
  (picture answers), `eqQ(rnd, level, eq, mistakes, how, pre, extra, hi = 40)`: pass `hi` 100 or more past 40.
  Topic 14 (lengths, perimeter, number lines): Topic 12's `L12`, `pl12`, `UW12`, `some12`, `COL12` and Topic 13's
  `ell13`, `geo13` reused; `U14` / `AB14` / `adj14` ("34-inch") / `aN14` ("an 18-foot"), `nq14` (numQ up to 200),
  `pr14` (two lengths with a break when asked), `ad14`, `swap14` (digits swapped: a distractor), `peri14`, `rect14`,
  `SQ14`, `TRI14`, `HOUSE14`, `QUAD14`, `lab14` ("12 cm"), `nl14` (a number line 3 past the first and last stop),
  `tape14` (a tape from the ten below to at least 30 past it).
  Topic 15 (graphs and data): `LT15` (things measured, real ranges), `P15` / `plot15(rnd, l, top, span)` (line plot
  data), `lp15` (the `lplot` picture), `nq15` (numQ up to 200), `xW15` ("no X's", "1 X"), `inL15`, `list15`, `said15`;
  `D15` / `TH15` / `data15(rnd, lo, hi, k)` (votes of fruit, sport, pet), `bars15`, `tab15`, `top15` (the scale's top);
  `G15` / `gdata15` / `gpic15` (picture graphs with a key); `K15` with `kG15` / `kB15` (the same reading questions for
  picture graphs and bar graphs); `clueVals15(rnd, form, lo, hi, nm)` (6 clue forms for "which graph is correct").
  Picture answers have 3 kinds (4 wide graphs as answers are unreadable on a phone).
- `src/render/art-g2.ts` (pictures, cases in `src/render/art-count.ts` and in `test/math-check.ts`): `open` (open
  number line; past 20 the stops are compressed), `bar` (bar diagram, 2-4 parts), `barCmp` (compare bars), `pairs`,
  `array` (with a cover card), `io` (input/output table; `op: "−"` for a subtraction rule, Topic 5), `col` (column
  addition: T/O headers, a carry digit or red box over the tens, the sum under the line, or the partial sums
  tens/ones/sum in a panel beside it; since Topic 6 `op: "−"` and `trade`: the broken ten written over the first
  number, its digits slashed, or a red box). Blocks are Grade 1's `blocks2` (two numbers to add) and `blocks` (`away`
  rods and, since Topic 5, `awayOnes` cubes crossed out; since Topic 6 `broke`: a rod drawn as 10 cubes in a dashed
  outline). Since Topic 9 the `line` picture (art-count.ts) takes `by` (5, 10 or 100: one step per tick, wider
  steps) and `place` blocks show up to 13 rods (`tall`). Since Topic 10: `place2` (src/render/art-place.ts: two
  numbers in blocks on a mat with hundreds, tens and ones columns; a case in art-count.ts and "nothing to count" in
  math-check.ts); `col` takes three-digit numbers (shifted right of the sign) and `carryH` (the new hundred over H);
  `open` draws three-digit lines shorter (`cap` 20) so their numbers stay big on a phone. Since Topic 11: `placeSub(a,
  away, brk)` (src/render/art-place.ts: one number in blocks on the mat, the blocks taken away crossed out; `brk`
  [flat, rod] draws a broken flat as 10 rods and a broken rod as 10 cubes in a dashed outline; 3-4 flats in rows of 2,
  more in rows of 3, so the cubes stay readable on a phone; a case in art-count.ts and "nothing to count" in
  math-check.ts). Since Topic 12: `ruler` (src/render/art-measure.ts `ruler(unit, to, items)`: an inch or centimeter
  ruler with whole and half ticks, things above it with dashed lines down from their ends; a case in art-count.ts and
  "nothing to count" in math-check.ts). Since Topic 13 Grade 1's `geo`, `geoMany`, `venn2`, `share`, `shares`, `solid`
  and `build` pictures are used; `geoMany` takes `two` (up to 4 shapes in two rows, bigger) and `grid` (dot paper);
  `buildCubes` (art-shapes.ts) shrinks the cubes when a shape is too big for its card (3×3×3), Grade 1's unchanged.
  Since Topic 14: `tape` (art-measure.ts `tape(unit, from, to, items)`: a measuring tape from any mark, every unit a
  tick, tens numbered, things on it with dashed drops), `peri` (art-geo.ts `peri(pts, labels, c)`: a polygon with a
  length label outside each side, "" for none, "?" a red box) and `nline` (art-g2.ts `nline(from, to, start, steps,
  end, askStep)`: a number line with every number a tick, tens numbered, jump arcs with their size, stops written
  under the line in staggered rows, the end a "?" unless `end`, one jump's size a "?" with `askStep`); each a case
  in art-count.ts and "nothing to count" in math-check.ts. `geo` shapes take `over` (dot paper drawn over the shape).
  Since Topic 15 (`src/render/art-data.ts`): `lplot` (`from`, `to`, `xs`, `unit`, `miss`: a line plot, X's stacked
  over whole lengths, the unit's word at the right; flatter when no column passes 3), `bars` (`labels`, `vals`,
  `max`, `by`, `across`, `ask`: standing or across, a line for every vote, a number every `by`, the `ask` bar not
  drawn) and `table` (`head`, `rows`, `marks`, `ask`: kinds across, numbers or tally marks under them); Grade 1's
  `graph` takes `key` ("Key: each picture = 1 vote").
  `src/render/art-time.ts` (Topic 8): `clock` (face; `hour` must be h + m/60 so the short hand moves),
  `digital`, `coins`, and the new `cash` (bills in rows of up to 3, coins under them).
- `src/ui/quiz.ts`: `lplot` and `bars` answers are `wide` (one per row upright) and `side` (beside the question
  sideways, 2 × 2), like bar diagrams. A question picture above picture answers, upright, takes 32% of the room; a digital clock (`flat`,
  Topic 8) takes 20%, so the clock faces under it stay readable on a 360x640 phone.
- `test/math-g2.test.ts`: `checkG2(q)` works out every answer again from the question's words and picture (`storyAnswer`
  regexes for stories, `storyBar` for bar pictures, one block per Topic of makers). Since Topic 7 the story branch
  has its own question endings ("Which number sentence tells the story?", "... does NOT tell the story?", "Who is
  right?", "Is W right?", "Which addition checks it?", "Which two steps solve the story?") before "Which equation
  (can you use to solve|matches) the story?"; the Topic 7 block (what someone did with a blank, signs) stands before
  `if (Q === "Which equation matches the bar diagram?")`. The heavy check runs on the newest
  Topic by itself (`NEWEST` from the `G2` list; `G2_TOPIC=<n>` another, `MATH_ALL=1` all); repeats are checked against
  Grade 1 (same question kind with the same numbers) and written to the rules log, which must stay empty.
- Since Topic 8, a Topic's checks can be one function (`checkT8(q)`: returns true when it knows the question and
  checked it, null otherwise) called at the top of `checkG2`, before the story branch; Topic 10's is `checkT10`,
  Topic 11's `checkT11` (with `checkG2`'s id test for `g2-11.`: it must return non-null; it also checks that a
  `placeSub` picture's breaks match the numbers and that the crossed-out blocks exist); Topic 12's `checkT12` (id test `g2-12.`;
  its `REAL12` table holds real lengths, so every estimate and unit is checked); Topic 13's `checkT13` (id test
  `g2-13.`; its own corner, side, square-corner and share-size helpers and a solid table, so every answer is worked out
  from the picture data); Topic 14's `checkT14` (id test `g2-14.`; `solve14` finds the ? of an equation answer by trying 0-300, and the equation must use the story's two numbers; perimeters from the `peri` labels, a rectangle's blank side read from the side opposite it; number-line stops from `start` and `steps`; tape lengths from the items); Topic 15's `checkT15` (id test `g2-15.`; `votes15` reads "N for X" or "X N" lists, `clue15` solves the clue sentences, every answer recomputed from the `lplot`, `bars`, `table` and `graph` data); Topic 16's `checkT16` (id test `g2-16.`, before `checkT8`; `ev16` works out sentences with × and ÷, the trays from `groups` `sizes`, arrays from `rows`, `cols`, `cover`, back jumps from `nline` `steps`; `regroup16` checks that 16-5 and 16-7 never regroup and 16-6 and 16-8 do); write a new Topic's the same way (`checkTN`, with an id test for `g2-N.`), with patterns specific enough to match no older question. The heavy test also checks, from Topic 8 on,
  that an intro's amounts of money (other than a coin's or bill's own value) are in no question or answer, and that
  an intro's times are never both in a question and its answer (whole matches: "$2" is not in "$20").
- Topic 9: `checkG2(q, id)` takes the chapter id; for `g2-9.` chapters `checkT9(q)` must know every question (not
  null). From Topic 9 on the heavy test also checks that no **bold** result of an intro is ever an answer: bold a
  phrase ("**165 shells**", "**Each jump back takes 10 away.**") or a result no generator makes.
- `test/math-quiz.test.ts`: add `["N", count, "N.1.1", "<last>"]` to the Grade 2 list and its comment.

## Building a Topic (the order that worked in Topics 1-12)

1. **Read the images.** Titles exactly (`name`), short titles about 30 letters (`short`), Lesson and Topic shorts too.
   "Also consider" items are chapters numbered after their Lesson's; a Lesson with no chapters gets one created chapter.
   Topic 8 had a grey counter "(71)" after 8.6.2's title: not part of the title, left out and named in the report.
2. **Plan against Grade 1** (`src/math/g1.ts`, MathMode.md "Done in M9") and Grade 2's earlier Topics: harder forms,
   unknowns elsewhere, larger numbers, more steps (Common Core grade 2).
3. **course.json:** insert the Topic as text after the last chapter line, in the file's compact style (one chapter per
   line). NEVER rewrite it with `json.dump` (it reformats the whole file; `git checkout` it and redo). Check JSON
   validity and that `git diff --stat` adds lines only.
4. **Generators and introductions** in g2.ts (write them in a scratchpad file first, then insert before the line
   `// ---- introductions (examples past every question`; the intro parts before `/** Grade 2 has no voice`).
5. `timeout -s KILL 300 npx tsc --noEmit -p .`, then `show.ts` (below) on every new chapter: read the math, the
   wording, the grammar ("is/are", "1 cube"), and that exactly one answer is defensible. Then `stress.ts` (below)
   on each new chapter with a kill timeout per chapter: it finds generators that hang or throw, short corrections
   and negative numbers in 20000 quizzes in seconds, before the slower vitest run. When one hangs or throws,
   `hang.ts` (below) names the line where it happens. Count the chapters from the images twice (Topic 8 has 22).
6. **Tests:** a Topic N block in `checkG2` (before `if (Q === "Which equation matches the bar diagram?")`), story
   regexes in `storyAnswer`, bars in `storyBar`, and the count in math-quiz.test.ts.
7. **Files and the heavy check:** `timeout -s KILL 180 node tools/math/make-gk.mjs` (then `git status`: no older
   chapter file may change), then
   `rm -rf node_modules/.vitest-cache node_modules/.vite/vitest <scratchpad>/rules.log; RULES_LOG=<scratchpad>/rules.log
   timeout -s KILL 1500 npx vitest run test/math-g2.test.ts test/math-quiz.test.ts`. Fix until it passes and the rules
   log is empty. Then the probe (`probe.ts 1500 g2-N.`, below) must end "done 0 chapters with notes": it uses other
   seeds than the test and catches what the test misses (an intro sum in one question in 1500).
8. **Full suite:** `timeout -s KILL 2400 npx vitest run` (30 files).
9. **Screenshots** (run make-gk first: the screen reads set 1 from the chapter files) of each new picture kind at 390x844, 360x640 and 844x390 (`shots.cjs` below; vite with
   `(timeout 900 npx vite --port 5179 --strictPort > <scratchpad>/vite.log 2>&1 &)`, then `pkill -f "vite --port
   5179"`). Join them (`montage`, or python3 PIL) and look at them at full size: a tall picture shrinks to tiny digits on a phone; make it wider.
10. **Record** the Topic in MathMode.md "Done in M9" (after the last Grade 2 Topic record), commit once, push
    (`git push -u origin claude/math-M9`), one line on the memory note `project_math_g2.md`, a short report, wait.

## Pitfalls already met in Grade 2

- `numQ` / `textQ` throw with fewer than 3 different wrong candidates: near 9 ones, 0 ones, 99 or 100 add fallbacks
  (n±1, n±2, n±3, the other digit, rods−1). Filters that drop candidates (range, zero ones) need retries, not hope.
- Grade 1 Topic 10 already asks "Which sum is the greatest?", missing addends without a new ten, blocks with a plus
  sign, add the tens first, make a ten from cubes: such kinds come back only in a harder form.
- Introductions: no "a + b" of the intro may appear in a question or at the start of an answer. Use doubles past the
  generators' numbers (46 + 46) and no one-digit sums ("6 + 6" is inside "16 + 64"); write other examples in words.
- Every Topic's introductions must name each question's idea; when a question changes, update its intro part.
- Partial or stacked pictures grow tall and shrink: keep pictures wide (a side panel, fewer rows, rows 36 high for 4
  numbers).
- Story-sentence options must stay at or below 100 and contain no "−" where the story only adds.
- A fresh container has no `node_modules` and an empty scratchpad: run `timeout -s KILL 600 npm ci` first, then write
  the scripts below again. Run `shots.cjs` with plain `node` (no `NODE_PATH`): the repository's own Playwright has no
  browser, the pre-installed one has.
- Grade 1 forms come back only changed: Topic 5's rules log caught "43 − 7 = 40 − ___" (Grade 1 Topic 16); Grade 2
  asks "63 − 8 = ___ − 5". Generic test checks written for addition (pattern rules, `io`) were made to read
  subtraction too; check them when a Topic uses a known question with a new operation.
- Generators whose wrong options come from small parts (1, 2, 0 ones, a jump of 1) run short of 3 wrong options on
  rare numbers: give such lists extra candidates and remove duplicates, or keep the parts at 2 or more.
- A `for (;;)` retry that can never succeed hangs the tests (Topic 6: a difference ending in 9 with "no broken ten"
  has no answer). Pick the numbers so a solution exists, and run `stress.ts` with a kill timeout before vitest.
- A text replace across g2.ts can hit an older Topic too (Topic 6 changed a Topic 5 story correction): replace inside
  the new Topic's lines only, and check that make-gk changes no older chapter file.
- Grade 1 Topic 16 already asks "a − ___ = n" (start up to 90), "___ − k = n" and "___ − b = n" (start up to 99),
  "a − k = a − u − ___" and "Which subtraction has a difference of n?" with two-digit numbers: Topic 6 used other
  forms ("___ − 21 − 4 = 33", "... and needs no broken ten?") or starts from 91 to 99.
- A wrong option's check ("With 9: 9 − 36 = ...") must stay positive: guard each mistake candidate (n − b > b and
  the like), not only the option itself.
- Plurals: `rodsW`, `cubesW`, `tensW`, `onesW`, with "is" or "are" after them ("1 rod is left").
- `storyAnswer` matches any question that STARTS with a story, so a new question ending after a story needs its own
  check in the story branch, before the generic "Which equation ... the story?" line, or it is checked as a number.
- Topic 7: corrections went below 0 where the option did not ("24 − 27 = -3" after a wrong fill, "33 − 36" when trying
  the other sign, "13 − 25" for a mistake value): guard every filled equation with `nonNeg`, keep the first number
  bigger where − is tried (a > b), and drop a mistake value whose check would go negative. `stress.ts` finds these.
- Picture options built from a filtered list (Topic 7 `barPick7`: a compare-bar option with a number below 1 is
  dropped) need one candidate more than needed, or `pickOne` throws on rare numbers.
- Topic 8: a retry written as `return T8.x(rnd)[i]` builds a whole new quiz each time and can grow without end; retry
  inside the question (`re8`). Coin groups drawn at random with a filter hang when the kinds cannot reach the range
  (`grp8` lists every group of the kinds and draws other kinds when none fits).
- Topic 8: a text tidy that is too broad breaks answers ("A and C" became "An and C"): after any tidy, the probe's
  "right does not start with answer" catches it; keep such replacements to the exact words (`A eraser`).
- Topic 8: long one-column answers ("No, 4¢ more is needed") leave a coin picture too small on a 360x640 phone; keep
  answers short (14 letters or fewer) so they stand in two columns.
- Topic 8 intros: the test also checks amounts of money (no intro amount in a question or answer, a coin's or bill's
  own value aside) and times (never in a question and its answer both). Whole matches only: "$2" is not in "$20".
- Topic 9: a question with many right answers ("Which number is between 903 and 930?") must have 3 wrong candidates
  of its own: `nq9`'s fallbacks n±1 can be a second right answer. The probe's big-number limit is 1000 since Topic 9
  (set it to the Topic's range).
- Topic 9: on a 360x640 phone a `tall` blocks picture above four long one-column answers ("3 flats, 12 rods and 4
  cubes") was too small; drawn in one row it is readable. Long `line` pictures (11 ticks) had tiny labels; the labels
  now grow with the line's width (`by` > 1 only).
- A session can be cut (usage limit, worker restart): on resuming, read `git status` and the scratchpad, then go on
  from the step where it stopped; nothing is committed before the Topic's end, so nothing is lost.
- Topic 10: the scratchpad scripts are taken from the "## Scratchpad scripts" section below only (a search over the
  whole file took the first code block for every script).
- Topic 10: intro first numbers are 1xx while the generators' first numbers have 2 or more hundreds, so no intro sum
  is a question's; write an intro's partial steps in words ("40 + 6" is inside "340 + 6..."), and bold phrases, never
  bare numbers.
- Topic 10: a new function name can clash with an older Topic's (`three10` existed): tsc says so; rename the new one.
- Topic 10: equation candidates whose sides pass 1,000 showed in corrections: filter every side (`big()` in `eq10`).
  Sums near 999 leave too few wrong options: keep such generators at most 899, and give text options (sentences)
  extra candidates (ans−110, ans+100, digits swapped, ans−1) where +10 / +100 drop out.
- Topic 10: distractors like a − b must stay alike in size to the right answer (only when a − b is 100 or more), and a
  "new ten" correction only where there is one.
- Topic 10: a `place2` mat beside four long one-column answers was too small on 360x640: that question gives the two
  numbers in words, no picture.
- A worker restart kills the vite server: start it again before the screenshots.
- "Which signs ..." questions: exactly one sign choice of all (4 or 8) is true, or the generator retries; wrong choices
  shown must stay at or above 0 on every side.
- Topic 11: `num9(rnd, lo, hi)` with lo > hi hangs the retry (11.6.2 hung when a difference was below 121): guard every
  range before drawing from it (`if (d < 250) return undefined;` and retry). `stress.ts` found it at once.
- Topic 11: a "which blocks to take away" question showed two equal options when half the number equals the part
  taken (`2 * b === a`): guard such cases and give one extra candidate ("That is every block").
- Topic 11: an intro made of two long parts passed 880 letters (933): merge the parts into one and shorten.
- Topic 11: a mat with 5-9 flats in one row left the cubes tiny on a 390x844 phone; flats in rows of 2 or 3 fixed it.
- Topic 12: an answer longer than 14 letters puts the 4 answers in one column (`src/ui/quiz.ts`), and the picture above
  shrinks on a 360x640 phone: keep answers with a picture short ("Pencil, by 4", "Read the end"). A ruler drawn to
  15 every time left the things thin: draw it only as long as the question needs.
- Topic 12: "foot" and "feet" (one and many): compare unit codes in the test, not the words.
- Topic 13: questions with small numbers (sides 3-6, 1-4 square corners, 2-4 parts) ran short of 3 different wrong
  answers on rare draws and threw; `stress.ts` found 8 such makers at once: give each 2 extra candidates (n±2, the
  whole, the other count). Run `stress.ts` on every chapter before vitest.
- Topic 13: a fresh container had no `node_modules` (tsc failed on 'node' types): `npm ci` first. tsc rejects an
  unused parameter: name it `_rnd`.
- Topic 13: 4 shapes in one `geoMany` row were too small to judge square corners on a phone: `two: true` and
  `grid: true` fixed it. A picture whose question has 4 lines stays small on a 360x640 phone: shorten the question.
- Topic 13: Grade 1 Topic 15 already asks "Who eats more?" with halves and fourths, "4 friends share a pizza", "How
  many fourths make the whole", "Kai has 2 sandwiches cut into halves": Grade 2 uses thirds, more wholes or harder
  forms. Read Grade 1's question list for the same idea before writing a maker
  (`awk '/==== Topic N:/,0' src/math/g1.ts | grep -o '"[^"]*?"'`).

- Topic 14: number lines and tapes longer than about 40 left the numbers tiny on a 360x640 phone: keep spans short
  (a line 3 past its stops, differences to 40, tapes from the ten below); stop numbers close together overlap: write
  them in staggered rows and never write a ten twice. Perimeter labels near the card's edge were cut: `peri` keeps
  wide margins and puts each label out by its own width. Shapes on dot paper hid the dots: `over: true`.
- Topic 14: two chapters built by the same makers (14.1.2 inch/foot/yard and 14.1.3 centimeter/meter) gave set 1 the
  same numbers: burn one `rnd()` in one of them.
- Topic 14: a correction must name the mistake: every candidate answer (n±10, P+2, d+1...) has its own reason ("Check
  the tens: 10 too many.", "A side was counted twice.", "Count the spaces, not the marks.").
- Topic 15: picking the kinds inside a `filter` (`some12` called once per item) gave a random number of kinds and a
  hang: pick them once, then filter. A test reader that matched "and 4" read two wrong rows: read lists by "N for X".
- Topic 15: four wide graphs as answers were unreadable on a 360x640 phone and sideways: answer graphs have 3 kinds,
  are flat and compact (a line plot 42 apart, bars 27 per number), tables lie across; the phone sideways shows them
  beside the question (`side`). The game reads `data/math/g2/*.json`: run make-gk before screenshots of new texts.
- Topic 16: `nq9`'s last argument caps the wrong candidates: three-digit answers need 999, or every candidate is
  dropped and `numQ` throws. Two wrong options built differently can be the same text (k + 1 = n, r = b): the stress
  run finds them; give the clash its own other mistake.

## Scratchpad scripts (rewrite them in the new session's scratchpad; they import from /home/user/dgm-game)

`probe.ts` (`cd <scratchpad> && timeout 900 npx --prefix /home/user/dgm-game tsx probe.ts 1500 g2-14.`):

```ts
import { G2 } from "/home/user/dgm-game/src/math/g2";
import { seeded } from "/home/user/dgm-game/src/math/gk";

const RUNS = Number(process.argv[2] ?? 300), only = process.argv[3];
const ev = (s: string): number => { const t = s.trim().split(" "); let v = Number(t[0]); for (let i = 1; i < t.length; i += 2) v += (t[i] === "+" ? 1 : -1) * Number(t[i + 1]); return v; };
const bad: Record<string, Set<string>> = {};
const note = (id: string, m: string) => { (bad[id] ??= new Set()).add(m); };
for (const ch of G2) {
  if (only && !ch.id.includes(only)) continue;
  const introText = ch.intro.map((p: any) => `${p.heading ?? ""} ${p.text ?? ""}`).join(" ");
  if (introText.length >= 880) note(ch.id, `intro ${introText.length} letters`);
  const introEx = [...introText.replace(/\*\*/g, "").matchAll(/(\d+) ([+−]) (\d+)/g)].map((m) => m[0]);
  for (let s = 1; s <= RUNS; s++) {
    let qs;
    try { qs = ch.quiz(seeded(s)); } catch (e) { note(ch.id, `throws: ${(e as Error).message.slice(0, 120)}`); continue; }
    if (qs.length !== 6) note(ch.id, `${qs.length} questions`);
    qs.forEach((q: any, i: number) => {
      const opts = [q.answer, ...q.wrong.map((w: any) => w.option)];
      const tag = `q${i + 1}`;
      if (new Set(opts).size !== 4) note(ch.id, `${tag} options not 4 different: ${opts.join(" | ")} :: ${q.question}`);
      if (!q.right.startsWith(q.answer)) note(ch.id, `${tag} right does not start with answer`);
      for (const w of q.wrong) if (w.text.length <= 15 || w.text[0] !== w.text[0].toUpperCase()) note(ch.id, `${tag} short/lowercase correction: ${w.text}`);
      const all = JSON.stringify(q);
      if (/undefined|NaN|null,|Infinity/.test(all.replace(/"pic":\{[^}]*\}/g, ""))) note(ch.id, `${tag} undefined/NaN: ${q.question}`);
      for (const o of opts) if (/(^|[^\d])-\d/.test(o) || /\b0 [+−]|[+−] 0\b/.test(o)) note(ch.id, `${tag} negative or zero term: ${o} :: ${q.question}`);
      if (q.say || q.speak) note(ch.id, `${tag} has audio`);
      for (const e of introEx) { if (q.question.includes(e) || opts.some((o: string) => o.startsWith(e))) note(ch.id, `${tag} intro expression ${e} in question/answer`); }
      // equation options: when all options are full equations (no blank), "Which ... true" must have exactly one true
      const eqs = opts.every((o: string) => /^[\d +−]+ = [\d +−]+$/.test(o));
      if (eqs && /true\?$/.test(q.question) && !/NOT/.test(q.question)) { const t = opts.filter((o: string) => { const [l, r] = o.split(" = "); return ev(l) === ev(r); }); if (t.length !== 1 || t[0] !== q.answer) note(ch.id, `${tag} true count ${t.length}: ${q.question}`); }
      if (eqs && /NOT true\?$/.test(q.question)) { const t = opts.filter((o: string) => { const [l, r] = o.split(" = "); return ev(l) !== ev(r); }); if (t.length !== 1 || t[0] !== q.answer) note(ch.id, `${tag} false count ${t.length}`); }
      const nums = (q.answer.match(/\d+/g) ?? []).map(Number); if (nums.some((n: number) => n > 1000)) note(ch.id, `${tag} big number ${q.answer}`);
    });
  }
}
for (const [id, s] of Object.entries(bad)) { console.log(`== ${id} (${s.size})`); [...s].slice(0, 6).forEach((m) => console.log("  " + m)); }
console.log("done", Object.keys(bad).length, "chapters with notes");
```

`show.ts` (`... tsx show.ts g2-14. 1`: prints set 1 of each chapter):

```ts
import { G2 } from "/home/user/dgm-game/src/math/g2";
import { seeded } from "/home/user/dgm-game/src/math/gk";
const only = process.argv[2], seed = Number(process.argv[3] ?? 1);
for (const ch of G2) {
  if (!ch.id.startsWith(only)) continue;
  console.log(`\n### ${ch.id}`);
  for (const q of ch.quiz(seeded(seed)) as any[]) {
    console.log(`[${q.level}] ${q.question}${q.pic ? `  {${q.pic.kind}${q.pic.kind === "array" ? ` ${q.pic.rows}x${q.pic.cols}` : q.pic.kind === "pairs" ? ` ${q.pic.n}` : ""}}` : ""}${q.optionPics ? " {option pics}" : ""}`);
    console.log(`   = ${q.right}`);
    for (const w of q.wrong) console.log(`   x ${w.option} — ${w.text}`);
  }
}
```

`stress.ts` (`... tsx stress.ts g2-14.1.1 20000`, one chapter per call, each call under `timeout -s KILL 90`):

```ts
import { G2 } from "/home/user/dgm-game/src/math/g2";
import { seeded } from "/home/user/dgm-game/src/math/gk";
const id = process.argv[2], n = Number(process.argv[3] ?? 20000), c = G2.find((x) => x.id === id)!, rnd = seeded(77), bad = new Map<string, string>();
const t0 = Date.now();
for (let k = 0; k < n; k++) {
  let qs; try { qs = c.quiz(rnd); } catch (e) { bad.set(`throws: ${(e as Error).message.replace(/\d+/g, "N")}`, ""); continue; }
  for (const q of qs) {
    const opts = [q.answer, ...q.wrong.map((w) => w.option)];
    if (new Set(opts).size !== 4) bad.set("4 different options", q.question);
    for (const w of q.wrong) if (w.text.length <= 15 || w.text[0] !== w.text[0].toUpperCase()) bad.set(`short/lowercase: ${w.text}`, q.question);
    if (opts.some((o) => /(^|[^\d])-\d/.test(o)) || /-\d/.test(q.right + q.wrong.map((w) => w.text).join(" "))) bad.set("negative number", q.question);
  }
}
console.log(id, Date.now() - t0, "ms", [...bad].slice(0, 20).map(([a, b]) => `${a} << ${b}`).join("\n") || "ok");
```

`shots.cjs` (`mkdir -p <scratchpad>/shots && timeout 600 node shots.cjs <scratchpad>/shots '[["14.1.1",[0,1]]]'`, vite
running; the jobs are `[chapter, question indexes from 0]`):

```js
const { chromium } = require("playwright");
const out = process.argv[2]; // a scratchpad folder
const jobs = JSON.parse(process.argv[3] || "[]"); // [chapter, question indexes from 0]
const sizes = JSON.parse(process.env.SIZES || "[[390,844],[360,640],[844,390]]"); // SIZES='[[844,390]]' for one size
(async () => {
  const b = await chromium.launch();
  for (const [w, h] of sizes) for (const [ch, qs] of jobs) for (const k of qs) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    const errs = []; p.on("pageerror", (e) => errs.push(e.message));
    await p.goto(`http://localhost:5179/quiz.html?fast&set1&grade=g2&gk=${ch}`);
    await p.locator(".qz-chapter").first().click(); await p.locator(".qz-go").click();
    await p.locator(".qz-sq").nth(k).click(); await p.waitForTimeout(400);
    const over = await p.evaluate(() => { const r = []; for (const el of document.querySelectorAll("svg.art, .qz-opt, .qz-ask")) { const b = el.getBoundingClientRect(); if (b.right > innerWidth + 1 || b.bottom > innerHeight + 1 || b.left < -1) r.push(`${el.className.baseVal ?? el.className} ${Math.round(b.left)},${Math.round(b.top)} ${Math.round(b.width)}x${Math.round(b.height)}`); } return r; });
    await p.screenshot({ path: `${out}/${ch}-q${k + 1}-${w}x${h}.png` });
    if (errs.length || over.length) console.log(ch, k + 1, `${w}x${h}`, errs, over);
    await p.close();
  }
  await b.close(); console.log("done");
})();
```

`hang.ts` (`... tsx hang.ts g2-14.1.1`, under `timeout -s KILL 60`): counts each chapter's throws and hangs (more than
200000 random numbers in one quiz) by the g2.ts lines of the call:

```ts
import { G2 } from "/home/user/dgm-game/src/math/g2";
import { seeded } from "/home/user/dgm-game/src/math/gk";
const c = G2.find((x) => x.id === process.argv[2])!, base = seeded(5), seen = new Map<string, number>();
for (let k = 0; k < 3000; k++) {
  let calls = 0;
  const rnd = () => { if (++calls > 2e5) throw new Error("HANG"); return base(); };
  try { c.quiz(rnd as any); } catch (e) {
    const s = ((e as Error).stack ?? "").split("\n").filter((l) => l.includes("g2.ts")).slice(0, 3).map((l) => l.replace(/.*g2\.ts:(\d+):\d+.*/, "$1")).join(" < ");
    const key = `${(e as Error).message.slice(0, 50)} @ ${s}`; seen.set(key, (seen.get(key) ?? 0) + 1);
  }
}
console.log(process.argv[2], [...seen].map(([a, b]) => `${b}x ${a}`).join("\n") || "ok");
```
