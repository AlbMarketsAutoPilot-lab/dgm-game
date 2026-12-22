# Math mode M9: the session card (Grade 5 on)

> Written on 17 Dec 2026 when Grade 4 was finished and merged, from the Grade 4 card (`MathMode_M9_G4.md`). This card
> replaces reading whole files at the start of a session. Its rules are in `docs/prompts/MathMode.md`; the token rule
> (owner, 17 Dec 2026) is new there too. From Grade 5 on the owner wants **better quality than Kindergarten to Grade 4,
> for the lowest token spending** on the claude.ai Pro plan.

## Spend few tokens, never less quality (owner, 17 Dec 2026)

> Owner: "we have to be very careful with token spending in claude.ai pro plan so each step of work and each session
> should spend less possible tokens without loosing quality".

- **One Topic per session.** Every turn resends the whole conversation, so a long session costs more per step and ends
  in a compaction. The owner starts a new session for each Topic (and one for the end of the grade).
- **Medium effort** is right for a usual Topic: the patterns are known. High effort only for Grade 5 Topic 1 (the grade's
  set-up), a new picture kind, or a Topic whose math is new to the code (for example the coordinate plane).
- **Read only what this card names** ("Read at the start"), with `awk`, `sed -n`, `grep -n`; never a big file whole.
  The newest Topic file of Grade 4 is 84 KB and `test/math-g4.test.ts` 285 KB: read neither whole.
- **No subagents, no web searches**, no repeated research; never re-read a file you just edited.
- **Print little:** `show.ts ... brief`; one `stress.ts` run per Topic; `| tail` the test output; one joined screenshot
  per size, only for a new picture kind.
- **Long runs in the background**, one check every 10 to 15 minutes with one `sleep` (never many short polls).
- **Tests once:** the Topic's heavy check until it passes, `probe.ts` once, the full suite once, at the end.
- **Short reports** (what was built, choices, checks); no long tables.
- **Write it right the first time:** plan every chapter's question types and slips before writing code; most token
  waste was fixing tests after a fast first draft.
- At the start of the next session's prompt, suggest the owner's settings for it (effort, what to read): see "The
  prompt for the owner to paste" below.

## Better quality from Grade 5 on

- **Generators stay** (owner's question, 17 Dec 2026; Claude's recommendation): new numbers each play, every answer
  worked out again by the tests, and much less text to write than fixed question banks.
- Each question type gets **two or three sentence forms** and real contexts for 10- to 11-year-olds (money, recipes,
  sport, science, travel, building), so repeated plays do not feel the same.
- **More steps and reasoning:** multi-step stories, "which statement is true", "which mistake did Sam make", estimate
  then check. Every wrong option is a real slip, and its correction names the mistake.
- **Go past Grade 4 Topic 17 "Step-Up to Grade 5"**: it already asks decimals to thousandths, adding and subtracting
  decimals, unlike fractions, a fraction of a whole number, whole ÷ unit fraction and volume of boxes. Grade 5 must go
  further than it (grep `MathMode_done.md` for "Grade 4 Topic 17").

## Read at the start, and nothing more

1. This card.
2. In `docs/prompts/MathMode.md`, only two sections, printed with:
   `awk '/^## Pedagogical rules for every exercise/,/^## Step M9/' docs/prompts/MathMode.md` and
   `awk '/^### Working rules for every M9 session/,/^### Done in M9/' docs/prompts/MathMode.md`.
3. Your memory notes: `project_math_g5.md` (create it with Topic 1) and the feedback notes whose index lines touch the
   task.
4. Code, by parts: the newest Topic file's first 120 lines (its helpers), `src/math/g5/shared.ts` (or, for Topic 1,
   `src/math/g4/shared.ts`) and `grep -n` for anything else. Never the other grades' files, the tests or the art files
   whole.

Read only when a step needs it:
- What a lower grade already asks: `grep -n "<word>" docs/prompts/MathMode_done.md`, then that record only.
- Every pitfall met so far: `docs/prompts/MathMode_M9_G4.md` ("Pitfalls that cost the most time") and
  `docs/prompts/MathMode_M9_G2m.md`, by grep.

## Where things stand

- Kindergarten to Grade 4 (81 Topics) are on main and open to every visitor (Grade 4 merged on 17 Dec 2026, pull
  request #79). A push to main deploys the web game.
- **Metric and US:** every Grade 5 question with a measurement unit is built with both systems from the start
  (`us: { intro, quiz }`, each with its own numbers; the tests check both). The older Topics' conversion is done.
- **US English** in every text.
- Work on branch `claude/math-M9` (fetch it; if it is behind main, `git merge --ff-only origin/main`). Push only with
  `git push -u origin claude/math-M9`. No pull request, no merge unless the owner asks.

## Setting up Grade 5 (once, with Topic 1)

Grade 5 already holds the **owner-approved sample chapter `g5-1.1.3`** "Multiply a whole number by a power of ten"
(step M3b): its fixed file `data/math/g5/1.1.3.json`, its generator `src/math/gen-power-of-ten.ts` (registered in
`GENERATORS` in `src/math/course.ts`), `test/math-gen.test.ts`, and the play and gift tests that use it. Keep it as it
is: never rebuild, rename or move it, and make-gk must never write `data/math/g5/1.1.3.json`. `course.json` already has
Grade 5 Topic 1 Lesson 1.1 (chapters 1.1.1 to 1.1.4): fill in the rest from the images and keep those four ids.

Then as Grade 4 was set up (`MathMode_M9_G4.md`, "Setting up Grade 4", with g5), with two changes that save tokens:
1. `src/math/g5/tNN.ts` per Topic, `src/math/g5/shared.ts`, entry `src/math/g5.ts` (`G5`), `g5` in `CODE` of
   course.ts (lazy import), make-gk (`G5`, skipping 1.1.3), `tools/math/dev/all.ts`, `test/math-place.test.ts`,
   `test/math-quiz.test.ts` (a Grade 5 Topic count line). `probe.ts`: give Grade 5 its own big-number limit.
2. **Tests split per Topic:** `test/math-g5.test.ts` holds only the shared checks (files, seeds, intros, the long check,
   `repeatsBelow` against Grades 4 and 3, Metric and US). Each Topic's answer check goes in its own file
   `test/g5/checkNN.ts` (exported `checkT1`, ...) imported by it, so a session reads and edits only its own Topic's
   checks, never a 285 KB test file.

## Building a Topic

The steps of `MathMode_M9_G4.md` "Building a Topic" with g5 (Common Core grade 5: 5.OA, 5.NBT, 5.NF, 5.MD, 5.G):
images → plan against the grades below (grep, not read) → course.json (lines added only) → generators and intros in
`src/math/g5/tNN.ts` → `tsc`, `show.ts g5-N. 1 brief`, `stress.ts g5-N.` → `test/g5/checkNN.ts` and the count → make-gk
(no older chapter file changes) and the heavy check with `RULES_LOG` (in the background) → `probe.ts 1500 g5-N.` →
the full suite → screenshots only for a new picture kind → record in `MathMode_done.md`, one commit (`Math mode M9:
Grade 5 Topic N "<name>" (K chapters)` with the attribution lines), push, one memory line, a short report, wait.

## End of the grade

As in the Grade 4 card ("End of the grade"), in a session of its own: `MATH_ALL=1` unit tests, then the 35 browser
checks; a record, the next grade's card, one commit, the merge only when the owner asks.

## The prompt for the owner to paste (Grade 5, Topic 1)

Before sending it, in the session's settings: **high effort** for Topic 1 (the grade's set-up); **medium effort** for
every later Topic. One new session per Topic. Type the chapter list as text if you can (titles exact, fewer tokens
than images); otherwise send cropped images of the list only.

> Math mode M9, Grade 5 Topic 1 for "Don't Get Mad!" (AlbMarketsAutoPilot-lab/dgm-game). Fetch branch claude/math-M9
> and read docs/prompts/MathMode_M9_G5.md there first, and follow it: it says what to read, how to work, and how to
> keep token spending low without losing quality. Grade 5 is not set up yet: set it up with this Topic, keeping the
> sample chapter 1.1.3 as it is. My chapter list follows.

For later Topics: the same, with "Grade 5 Topic N" and "Grade 5 is set up" in place of the last two sentences, and
medium effort.
