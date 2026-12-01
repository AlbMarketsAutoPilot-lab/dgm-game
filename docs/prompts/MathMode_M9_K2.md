# Math mode, step M9 continued: Kindergarten from Topic 9 on, prompt for a new session

> Prepared on 1 Dec 2026 at the end of the session that built Kindergarten Topics 1–8 (171 chapters) on branch
> `claude/math-M9` (last commit 96f806f, not merged, no PR). The owner: "I want an identical job as you did. It was
> perfect." Everything that took the owner and Claude time to decide is written here, so nothing gets lost. Kept as the
> record of the request. Paste the block below into the new session.

```text
Math mode, step M9 of docs/prompts/MathMode.md for "Don't Get Mad!" (repository AlbMarketsAutoPilot-lab/dgm-game):
Kindergarten, the next Topics (Topic 9 on, about 8 Topics), one Topic at a time.
Continue on the existing branch claude/math-M9 (fetch it from origin and check it out; it holds Topics 1–8 and is
NOT merged to main). Do not start a new branch from main.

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
decision for Kindergarten), docs/prompts/MathMode_M9_K2.md (this prompt, with the technical notes), src/math/gk.ts,
src/render/art-count.ts, test/math-gk.test.ts, tools/math/make-gk.mjs, tools/voice/make-voice.py.

THE OWNER SENDS a Topic as images (Topic / Lessons / Chapters). Then build it as described in
docs/prompts/MathMode_M9_K2.md, "Building a Topic", word for word.
```

## What the owner decided (all still counts; details in MathMode.md, Step M9, "Done in M9")

**Content**
- Kindergarten is grade `gk` (age 5). Every chapter id is `gk-<number>`, its file `data/math/gk/<number>.json`.
- **Transcription:** the owner's Topic, Lesson and Chapter titles go into `data/math/course.json` exactly as written
  (`name`, quotes kept: `"\"Add to\" word problems - sums up to 10"`). Claude writes the short titles (`short`, up to
  about 30 letters, meaning kept: "Take apart to 9: sentences", "Which model matches?"). No approval needed for them now.
- **"Also consider" items count as chapters**, numbered after the numbered chapters of their Lesson.
- **A Lesson with no chapters listed** (or several Lessons shown in one card with the chapters only at the bottom, as
  7-1/7-2/7-3 and 8-9/8-10): the listed chapters belong to the last Lesson; **create one chapter for each Lesson without
  chapters** (owner: "typical class interactive exercises… you need to be creative, don't expect everything from me"),
  named like the owner's titles ("Take away lanterns - up to 5", "Find the missing part of 10 - ten frames"). Created so
  far: 1.1.1, 1.4.1, 1.7.1, 7.1.1, 7.2.1, 8.9.1. Name the created chapters in the report.
- **An image that seems cut** (a list ending at the image edge): take the visible items, say in the report what was
  assumed (as for Lesson 4-4), and add chapters if the owner says more were hidden.
- **Every Kindergarten chapter is a number chapter with a generator** (`src/math/gk.ts`), including word problems
  (owner, 30 Nov 2026: Kindergarten word problems are an exception to the Content-safety rule; from Grade 1 on, word
  problems are word chapters with 5 hand-written blocks).
- **6 questions:** 2 easy (1 point), 2 medium (3), 2 hard (6), in that order; **4 different answers, exactly one
  right**; the levels really grow (easy small numbers, hard the largest and the hardest kind). Use `six()` / `lp()` /
  `sk()` as Topics 6–8 do (easy sums up to 6, medium 4 to 8, hard 6 to 10; "up to 5" chapters 2–3, 3–4, 4–5).
- **Corrections:** each wrong answer gets its own line saying the real mistake ("You counted all the lanterns. Count
  only the red ones.", "You added. Taking away leaves fewer: count back from 7, six, five, four."); the "Right answer:"
  line starts with the answer and says why, with counting words ("count on from 4, five, six, seven").
- **Introductions:** teach everything all 6 questions need, from the easiest to the hardest, and **never answer a
  question**: the example uses numbers the questions never use (11, 12, …) or other things (apples, birds, shells,
  buttons, eggs), never the coins/mooncakes/lanterns/stars/hearts/cubes of the questions. Short (well under 880
  letters), headings like "Adding", "Taking away", "Example". Shared parts (ADD, SUB, SENT, SUBSENT, PARTS, STORY,
  STORY7, TENF, …) are reused.
- **Word problems:** fixed story sentences, only names, things and numbers change; names Mei, Tao, Ana, Sam, Lea, Kai;
  never "he" or "she" (repeat the name). A story **with a picture tells of the things in its picture** (`STORY_PICS`:
  coin, mooncake, lantern). Word problems have **no voice**.
- **Answers order:** small whole numbers are shown in counting order (1, 2, 3, 4) unless the order gives the answer
  away (greater / less, missing numbers, missing parts, one more / one less): then `shuffle: true`.
- **Pictures** are drawn from the question's numbers (`src/render/art-count.ts`), in the game's style (purple ink
  outline, soft shadow, paper card, the Lantern Festival's things), detailed, never childish, **no people**. Each
  lantern colour has its own shape (red round, yellow tall, green wide): **colour is never alone**. Picture answers
  (`optionPics`) of one question have the same size. A single row sits in the middle of its card. Existing kinds:
  frame (5 or 10 boxes), strings (lanterns), group (card, sticker sheet, dot card; rows, scattered, ring), cubes (towers,
  trains), box, pair (two rows to compare), one (one thing, big or small), venn, graph (picture graph), sum (two groups
  with +), away (things crossed out), trainAway (cubes taken off after an arrow). Things: lantern, coin, mooncake,
  circle, square, triangle, star, heart, star-sticker, heart-sticker, dot, plate, button2, button4; cubes red, blue,
  yellow, green. Add new kinds or things when a chapter needs them, in the same style.
- **Screens are approved** (quiz screen, picture questions, picture answers, corrections with the picture again): no
  screenshots to the owner unless a chapter needs a new kind of screen.

**Voice (Kindergarten only; from Grade 1 on, no voice at all)**
- The owner chose the **female voice**: Kokoro-82M (Apache 2.0) through kokoro-onnx, voice `af_heart`, speed 0.9.
- **Questions only**: no voice for introductions (a parent reads them; removed 30 Nov 2026), **no voice for word
  problems** (`NO_VOICE`; 30 Nov 2026), **no voice for questions written as number sentences** (owner, 1 Dec 2026):
  voice stays only for picture questions (`pic` or `optionPics`) and the numbers to hear (`speak`). The rule is
  `voiced()` in `src/math/gk.ts`; `make()` drops `say` when a question is not voiced; the test checks it.
- **Clips:** MP3, 16 kHz mono, 20 kbit/s (the owner heard both sizes and chose the smaller), loudness −16 LUFS, silence
  at the start removed: all done by `tools/voice/make-voice.py`. The voice reads `___` as "what number", `+` as "plus",
  `−` as "minus", `=` as "equals" (and `slug()` names the clips the same way).
- **Size:** 817 clips, 7.4 MB for Topics 1–8. Expect about 0.5–1 MB per Topic. If a Topic would add a lot more (many
  number combinations in picture questions), keep one fixed wording (as "This train has 7 cubes. 4 are red." always uses
  red and blue) or **ask the owner** before making thousands of clips.
- Still to word with the owner: the voice credit on the copyright and licences pages (Kokoro, Apache 2.0). Do not change
  those pages without the owner's approval.

## Building a Topic (the order that worked)

1. **course.json**: add the Topic with its Lessons and chapters (a short Python script as before keeps each chapter on
   one line: `{ "id": …, "number": …, "name": …, "short": … }`). Count the chapters.
2. **Pictures**: if the Topic needs new ones, add them to `src/render/art-count.ts` (a new `CountPic` kind and its
   case in `countPic()`; a new Thing needs its `NAME` in art-count.ts AND its `NOUN` in gk.ts). Any new kind also needs
   its case in `countIn()` of `test/math-gk.test.ts`.
3. **Generators and introductions** in `src/math/gk.ts`: a `// ==== Topic N: … ====` part before
   `/** Every Kindergarten chapter … */` with its question makers, a `TN` object (one generator per chapter) and an `IN`
   object (introductions); then one line per chapter in `GK` (`{ id: "gk-9.1.1", intro: I9.…, quiz: T9.… }`). Reuse the
   helpers: `make`, `count`, `countKind`, `whichPic`, `pickOne`, `four`, `six`, `lp`, `sk`, `addQ`, `sumBlank`,
   `addendBlank`, `sentencePick`, `subQ`, `diffBlank`, `partBlank`, `wholeBlank`, `sentencePickSub`, `takeApart`,
   `partOf`, `pairMakes`, `wayPick`, `storyQ`, `storySub`, `numSentences`, `numPick`, `sentences`, `comparePick`, …
4. **Write the files**: `node tools/math/make-gk.mjs` (writes every `data/math/gk/*.json`; set 1 = the generator with
   seed 1; marks `file` in course.json). Then **`npx vitest --clearCache`** (otherwise the test still sees the old list
   of chapter files: the cache keeps an old `import.meta.glob`).
5. **Test the questions**: `npx vitest run test/math-gk.test.ts` (about 1–2 minutes). `check()` must know every new
   kind of question: add a handler that works the right answer out again **from the picture's own data** (counts the
   things, the crossed-out ones, the colours) or from the numbers in the sentence, and checks exactly one option is
   right (`exactlyOne`). Put new handlers **after** `const exactlyOne` (a handler above it fails). The test throws "a
   question this test does not know" for anything unhandled. Expect one failure at this point: the missing voice clips.
   Also add the Topic's count to the course test in `test/math-quiz.test.ts` (`["9", N, "9.1.1", "9.x.y"]`).
6. **The voice list** (in the background, it takes 15–20 minutes):
   `VOICE_LIST=<scratchpad>/voice-list.json npx vitest run test/math-gk.test.ts` (with VOICE_LIST the test samples
   20,000 quizzes per chapter, so no rare question goes without its clip). **Do not start the clip maker before the list
   is written** (it would read the old list).
7. **Look at every new picture** while waiting: `npx vite --port 5199 --strictPort --force` (in the background), then
   `quiz.html?pics=9.1` shows every picture of set 1 of a Lesson (labels are for review only). Fix anything cut, too
   small, empty or unclear before going on (this found real flaws: tiny lanterns, an empty half card, a story with the
   wrong things). Stop the dev server before the clip maker runs (it reloads endlessly while clips are written).
8. **Make the clips**: compare the list with `src/assets/voice/*.mp3`; `git rm` the clips no question uses any more;
   then `<venv>/bin/python tools/voice/make-voice.py <models dir> <voice-list.json>` (it makes only the missing ones;
   about 4 seconds a clip). Setup once per session, in the scratchpad: `python3 -m venv venv && venv/bin/pip install
   kokoro-onnx soundfile`; the model files `kokoro-v1.0.onnx` and `voices-v1.0.bin` from
   github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/ ; ffmpeg is needed.
9. **Record the Topic in docs/prompts/MathMode.md**, Step M9, "Done in M9", as a new bullet **before "Still to
    decide"**: the Topic, its count, created chapters, the kinds of question, new pictures, any decision of the owner.
10. **All checks**: `npx tsc --noEmit`; `npx vitest run` (all tests, 230 so far, must pass); then the full browser
    checks `npm run test:browser` (here with `CHROMIUM_PATH=/opt/pw-browsers/chromium`; about 15 minutes, in the
    background). **Read the result before committing: it must say "35 of 35 browser checks passed."** (Once a commit
    went ahead on 34 of 35: two introductions were read in 63 s, over the game's 60-second sound limit.)
11. **Commit and push** (only now): one commit for the Topic, message like
    `Math mode M9: Kindergarten Topic 9 "<name>" (N chapters)` with a short list of what was built; end it with the
    attribution lines the session gives; never a model name in the repository. `git push origin claude/math-M9`.
12. **Memory**: append one line to the Math mode project note (Topic, chapters, commit, voice size).
13. **The report** to the owner (short): done and pushed (commit), the chapters (count, the kinds of question in a few
    words), created chapters and any assumption, voice size, still open (the stand-in rule, the voice credit), "Send
    Topic N+1 whenever you're ready."

## Pitfalls already met (do not lose time on them again)

- `four(rnd, n, lo, hi)` needs at least 4 numbers between lo and hi; `pickOne` needs 3 different wrong pictures:
  give enough candidates (it throws "pickOne: …" otherwise).
- Grammar: "1 mooncake" / "2 mooncakes", "is" / "are", "blows" / "blow" (`of()`, `isAre()`, `has()`).
- Two answers that could both be right (for example two subtraction sentences of the same family for one picture):
  change the question so only one is right, never leave two.
- A sentence like "3 and 3": replace equal numbers where 4 different sentences are needed.
- Number words go up to ten (`WORD`); extend it if a Topic goes further.
- The 1.1.1 chapter has its own generator (`src/math/gen-count-lanterns.ts`) and owner-approved texts: never change it.
- The dev server shows a blank page when the page threw before the pictures: restart it with `--force`; a background
  dev server stopped on purpose reports "failed with exit code 144": that is not a fault.
- A long test run moved to the background after 10 minutes keeps running: do not start a second copy.

## Still open (do not decide alone)

- **The stand-in rule:** ages 6–9 and 11+ still get the Grade 5 sample lesson in games until their grade has chapters.
  Proposed: the nearest grade below that has chapters (ages 6–9 Kindergarten, 11+ the Grade 5 lesson). Needs the
  owner's OK.
- **The voice credit** wording on the copyright and licences pages.
- **Merging** branch claude/math-M9 to main: only when the owner asks.
