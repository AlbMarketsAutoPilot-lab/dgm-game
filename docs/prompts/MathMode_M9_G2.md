# Math mode, step M9 continued: Grade 2 from Topic 1, prompt for a new session

> Prepared on 3 Dec 2026 at the end of the session that finished Grade 1 (Topics 9–16; Grade 1 has 16 Topics, 275
> chapters) on branch `claude/math-M9`. Grade 1 is NOT merged and has no PR (merge only when the owner asks).
> Kindergarten is merged to main (PR #69). The owner's working rules are all in `docs/prompts/MathMode.md` (Step M9,
> "Working rules for every M9 session", and "Pedagogical rules for every exercise"); the block below repeats every one
> of them, together with the owner's decisions kept in Claude's memory, so nothing is missed. The rest of this file is
> the technical notes. Paste the block below into the new session.

```text
Math mode, step M9 of docs/prompts/MathMode.md for "Don't Get Mad!" (repository AlbMarketsAutoPilot-lab/dgm-game):
GRADE 2, one Topic at a time, starting with Topic 1. Kindergarten (15 Topics, 290 chapters) and Grade 1 (16 Topics,
275 chapters) are done. Work on the existing branch claude/math-M9: fetch it from origin and check it out; do not
start a new branch from main unless I say so. Push only with: git push -u origin claude/math-M9
NO AUDIO in Grade 2 (no voice clips, no speaker, no "listen" questions; only Kindergarten has a voice).

READ FIRST, before anything else:
- docs/prompts/MathMode.md: "Pedagogical rules for every exercise" (all 10), Step M9 with "Working rules for every M9
  session", and "Done in M9" (above all the Grade 1 Topics, so Grade 2 goes further than each of them; Grade 1
  Topic 16 "Step Up to Grade 2" already previews Grade 2 work).
- docs/prompts/MathMode_M9_G2.md (this file: the technical notes, the Grade 2 set-up, "Building a Topic", pitfalls).
- src/math/g1.ts (Topics 13–16 are the newest pattern), src/math/gk.ts, test/math-g1.test.ts, test/math-check.ts,
  test/math-quiz.test.ts, src/render/art-count.ts and the other src/render/art-*.ts, tools/math/make-gk.mjs.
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
* AT THE FIRST GRADE 2 TOPIC WITH WORD PROBLEMS, GEOMETRY, MEASUREMENT, TIME, MONEY, DATA OR OTHER IDEA CHAPTERS: ask
  me once, before building it, whether they use generators (like Kindergarten and Grade 1) or the 5 hand-written
  blocks of "Content safety"; record my answer in MathMode.md. Each new grade asks again.
* Titles: the Topic / Lesson / Chapter titles from my images are written EXACTLY (name); short titles (short, about
  30 letters) keep the math meaning. "Also consider" items are chapters numbered after their Lesson's; a Lesson with
  no chapters gets one created chapter (say so in the report).
* Calm, zen screens built from the game's own pictures (no stripes, no loud bars); pictures at a grown-up, detailed
  level, never childish; Mr. Lin only as his picture in the introduction and the corrections.

I send a Topic as images (Topic / Lessons / Chapters). Build it as docs/prompts/MathMode_M9_G2.md, "Building a
Topic", says. Before Topic 1, set Grade 2 up as its "Setting up Grade 2" says (in the same commit as Topic 1).
```

## Where things stand

- **Kindergarten:** 15 Topics, 290 chapters (`src/math/gk.ts`, `data/math/gk/`), with voice; merged to main (PR #69).
- **Grade 1:** 16 Topics, 275 chapters (`src/math/g1.ts`, `data/math/g1/`, list `G1` at the end of g1.ts), no voice;
  on `claude/math-M9`, not merged. Settled for Grade 1: word problems, measurement, time, money and geometry use
  generators (owner, 1 and 3 Dec 2026). The end-of-grade checks were run on 3 Dec 2026: MATH_ALL=1 unit tests and the
  full browser checks (see "Done in M9").
- **Grade 1 Topic 16 already touches Grade 2 work:** even and odd (to 100), arrays as repeated addition (rows to 5),
  two-digit adding and subtracting with regrouping on a hundred chart and by breaking apart, all six coins (half dollar
  and dollar coin), money stories and "enough money?", counting by hundreds to 1,000, hundreds, tens and ones (models,
  digit value), three-digit numbers in expanded form and in words. Grade 2 chapters on these ideas must go past it
  (larger numbers, unknowns elsewhere, more steps, other strategies, reasoning), and the test proves it.
- **Still open (do not decide alone):** the stand-in rule (MathMode.md, "Still to decide" at the end of "Done in M9";
  `courseFor` in `src/math/progress.ts` serves age 7 Grade 2 once it has chapters), the voice credit wording, merging.

## Setting up Grade 2 (once, with Topic 1)

1. `src/math/g2.ts`: a header comment like g1.ts's (Grade 2, no audio, generators, set 1 = seed 1), imports from
   `./gk` and `./g1`, and `export const G2: GkChapter[] = [...]` at its end. Grade 1 helpers that Grade 2 needs
   (`numQ`, `textQ`, `td`, `od`, `tens7`, `ones7`, `seqOf`, …) are exported from g1.ts as they are; never change what
   they return (the Grade 1 files must stay the same: `git status data/math` shows no changed g1 file).
2. `data/math/course.json`: a grade `{ "id": "g2", "name": "Grade 2", "topics": [...] }` between `g1` and `g5`.
3. `src/math/course.ts`: import `G2` and add it to `GENERATORS` (`[...GK, ...G1, ...G2]`).
4. `tools/math/make-gk.mjs`: load `G2` too, with its own Grade 2 `description` (like Grade 1's), and count it.
5. `test/math-g2.test.ts`, modelled on `test/math-g1.test.ts`: every chapter has its file, set 1 is seed 1, intros
   under 880 letters; the long check on the newest Grade 2 Topic (`G2_TOPIC=<n>` for another, `MATH_ALL=1` for all);
   `repeatsBelow` against Grade 1 (`kindsOfGrade(G1, seeded)`); `checkG2(q)` works out every answer again from the
   question's numbers and picture. Where Grade 2 asks a form Grade 1's test already re-derives, move that part of
   `checkG1` into `test/math-check.ts` and use it from both, never weakened.
6. `test/math-quiz.test.ts`: the grade list becomes `["gk", "g1", "g2", "g5"]`, plus a Grade 2 Topic count line.
7. `?grade=g2` already works in `quiz.html` (`src/quiz-page.ts`); `src/math/records.ts` already names "Grade 2".

## Building a Topic (the order that worked in Grade 1 Topics 9–16)

1. **Read the images.** Write the Topic, Lessons and chapters exactly as written (`name`), with short titles (`short`).
   "Also consider" items are chapters numbered after their Lesson's; a Lesson with no chapters gets one created
   chapter; an image that seems cut: take what is visible and say what was assumed. A really confusing title: ask for
   examples, build the rest meanwhile.
2. **Plan against the grade below.** For each chapter, look at what Grade 1 (and Kindergarten) already asks on the same
   idea (`src/math/g1.ts`, MathMode.md "Done in M9") and go further (Common Core grade 2): harder forms, the unknown
   elsewhere, strategies, larger numbers, two steps. Never Grade 1's makers with Grade 1's numbers.
3. **Generators** in `src/math/g2.ts`: a `// ==== Topic N ====` part with its question makers, a `TN` object (one
   generator per chapter: `(rnd) => six(...)` with 2 easy, 2 medium, 2 hard, mixed kinds) and an `IN` object of
   introductions (shared `IntroPart`s where chapters share an idea); then one `C("N.L.C", IN.x, TN.x)` line per chapter
   in `G2`. Helpers: `numQ(level, q, n, cands, right, extra, hi)` (number answers; takes the first 3 valid, different
   wrong candidates in 0..hi and throws if fewer: always give fallback candidates), `textQ(level, q, answer, cands,
   right, extra)`, `make`, `pickOne` (picture answers), and from `gk.ts`: `four`, `six`, `pick`, `int`, `shuffled`,
   `cap`, `W` / `WORD` / `numberWord` (number words), `NAMES`, `NOUN`. Name each Topic's own helpers with the Topic
   number (`words16`, `subPair16`): plain names clash between Topics.
4. **Pictures:** new kinds in `src/render/art-count.ts` (a case in `countPic()`; a big family gets its own
   `src/render/art-<name>.ts`, like art-place.ts), and in `countIn()` / `modelOf()` of `test/math-check.ts`. Picture
   answers in small buttons must be near square (art-place.ts `tall`), or shown one per row (`wide` in `src/ui/quiz.ts`).
5. **A quick probe before the tests:** a scratchpad script that runs each new chapter's generator 3000 times
   (`npx tsx`: right text starts with the answer, 4 different options, every wrong text over 15 letters), and one that
   prints a few sample quizzes to read: math, wording, capitals, one defensible answer.
6. **course.json:** a scratchpad Node script adds the Topic (each chapter on one line). Check `git diff --stat`: only
   lines added.
7. **Write the files:** `timeout -s KILL 180 node tools/math/make-gk.mjs`, then **`rm -rf node_modules/.vitest-cache`**
   (otherwise the tests keep the old list of chapter files and a chapter loads as null). `git status data/math`: no
   earlier chapter file may change.
8. **Tests:** add a Topic N block to `checkG2` (before the Topic N−1 block) that works out every answer again from the
   question's numbers and picture, never from the generator, and checks exactly one option is right (`exactlyOne`);
   extend the "a Topic … question this test does not know" guard to the new Topic; add the Topic to the count in
   `test/math-quiz.test.ts`. Run `timeout -s KILL 120 npx tsc --noEmit -p .` and
   `RULES_LOG=<scratchpad>/rules.log timeout -s KILL 900 npx vitest run`: all must pass and the rules log must be empty.
9. **Screenshots** (only for a new picture kind or a screen change): `timeout -s KILL 900 npx vite --port 5179
   --strictPort` in the background, then Playwright on `http://localhost:5179/quiz.html?fast&set1&grade=g2&gk=<chapter>`
   (click `.qz-chapter`, `.qz-go`, then the question square `.qz-sq` nth(k)) at 390x844, 360x640 and 844x390,
   deviceScaleFactor 1; look at every shot; fix what is cut, too small or unclear; then `pkill -f "vite --port 5179"`.
10. **Record** the Topic in MathMode.md, "Done in M9", as a bullet before "The next session".
11. **Commit and push** once (message and attribution lines as in the block above). `git push -u origin claude/math-M9`.
12. **Memory:** one line on the Math mode project note (it is nearly full: keep it short, or start a Grade 2 note).
    **Report** to the owner in a few lines, then wait.

## End of the grade (when the owner says the last Topic is done)

1. `MATH_ALL=1 RULES_LOG=<scratchpad>/rules-all.log timeout -s KILL 3600 npx vitest run` in the background: all pass,
   the rules log empty.
2. The 35 browser checks: no leftover vite/vitest/chromium jobs first, then
   `CHROMIUM_PATH=/opt/pw-browsers/chromium timeout -s KILL 7200 npm run test:browser` in the background, checked every
   15 minutes; it must end "35 of 35 browser checks passed." Read the result before any commit.
3. A "Done in M9" record of the checks, a prompt for the next grade's session (like this file, with every rule), "The
   next session" line pointed to it, one commit and push, a memory line, a short report. No merge unless asked.

## Pitfalls already met (do not lose time on them again)

- Every wrong answer's correction must be longer than 15 letters ("That is 4 tens." fails): add why. Every text starts
  with a capital: wrap number words in `cap()`.
- `numQ` / `textQ` near the edge of a range (999, 99, 120) or with special digits (9 tens, 9 hundreds, 0 ones) run
  short of wrong candidates: add fallbacks (±1, ±10, ±100 and digit changes). Digits in "hundreds, tens and ones"
  options stay 0–9 (a "10 hundreds" option broke the test once).
- A wrong option may equal the visible number or another option: filter it and give it its own text.
- "Which is NOT …?" questions: the three true options are the ones with corrections; check that exactly one is false.
- The nearest ten never uses a number ending in 5. "Closest to" questions: the test checks the real distances.
- The introduction's sums and differences ("6 + 6 = 12") may not appear in any question or at the start of any answer
  of the chapter: pick intro numbers the generator never makes.
- Long answer texts in a picture question shrink the picture: keep those options at about 14 letters or fewer. Long
  text answers can break a phone layout: prefer short options or picture answers one per row.
- tsc: unused parameters fail (`_rnd`), and a helper name used twice in g1.ts/g2.ts fails: give Topic helpers the
  Topic number.
- Changing a shared helper changes earlier chapters: add a parameter with the old value as default; check
  `git status data/math`.
- The Kindergarten 1.1.1 generator (`src/math/gen-count-lanterns.ts`) is never changed.
- Long runs get a kill timeout; background jobs are checked every 15 minutes; kill leftover `vite` and `vitest`
  processes before starting new ones; after adding chapter files delete `node_modules/.vitest-cache`.
