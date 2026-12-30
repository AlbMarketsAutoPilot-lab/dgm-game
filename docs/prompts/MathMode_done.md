# Math mode M9: what is done, Topic by Topic

> Moved here from `docs/prompts/MathMode.md` ("Done in M9") on 10 Dec 2026, word for word, so a session does not read
> it at the start (owner: "Start-up reading approved"). New Topic records go at the end of this file.

### Done in M9 (owner, 30 Nov 2026)

- **Kindergarten, Topic 1 "Numbers 0 to 5"** (the owner's images, transcribed and approved with their short titles):
  Lessons 1.1–1.10, **33 chapters** in `data/math/course.json` (30 from the owner's lists, the "Also consider" items
  counted as chapters after the numbered ones; 3 created for the lessons the list gives none: 1.1.1 "Count lanterns - up
  to 3", 1.4.1 "Count lanterns - up to 5", 1.7.1 "Find zero - 0 to 5"). One Topic at a time (owner).
- **Picture questions** (owner: "be creative", like an online counting exercise): a question can carry a picture drawn
  by the code from its numbers (`pic` in the chapter file, `src/render/art-count.ts`): a frame of boxes, or strings of
  festival lanterns at dusk. Lit paper lanterns, gentle sway; **each color has its own shape** (red round, yellow tall,
  green wide), so color is never alone. Answers that are small whole numbers are shown in counting order (1, 2, 3, 4),
  everything else shuffled. Layout (approved): the question, its picture and the answers grouped in the middle on phones
  held upright; question and picture left, answers right on wider screens; the picture as large as the room allows,
  never cut. The correction shows the picture again under the question.
- **The voice** (owner chose the female voice; changed later the same day, see below): Kokoro-82M (Apache 2.0), voice "af_heart", speed 0.9, made once by
  `tools/voice/make-voice.py` from the chapter files' own approved texts; MP3 clips in `src/assets/voice/` (offline,
  credits in its `CREDITS.txt`). A speaker button reads the question (`say` of a question) and the introduction (`say` of
  a chapter); it plays even with the sound effects off (the child asked for it). Corrections are not read (a parent reads
  them). Screen-reader names (approved): "Listen to the question", "Listen to the introduction"; picture descriptions:
  "A string of lanterns: yellow, red, yellow, yellow." / "Top string: red, green. Bottom string: yellow, red." About
  140 KB per introduction, 7 KB per question clip (about 5 MB for all of Kindergarten).
- **Chapter gk-1.1.1** (texts and pictures approved word for word): number chapter, generator
  `src/math/gen-count-lanterns.ts` (set 1 = the approved questions). Answers always 1–4 (4 = "you counted all the
  lanterns"). Easy: one string, 1–3 lanterns of one color, the two easy numbers differ. Medium: one string of 4 lanterns
  in two colors, count one color (1–3). Hard: two strings, 4 lanterns, the asked color on both (2–3). Only numbers,
  colors, order and counting words change. `test/math-gen-count.test.ts` checks all 264 questions it can make (one
  right answer, counted again from the picture; every correction true of its picture); `test/math-chapters.test.ts`
  checks every chapter file and its voice clips.
- **The whole Topic without a round per chapter** (owner, 30 Nov 2026: "we are going way too slow … work independently for
  the whole topic. I know now your methods and approve. If you have any questions, stop and ask … commit is final only at
  the end of the topic"): from chapter 1.2.1 on, Claude writes and builds every chapter of the Topic with the same checks
  (the math, one right answer among 4, introductions that never answer a question, nothing cut on screen) and asks only
  when unsure; one commit at the end of the Topic.
- **The other 32 chapters** (`src/math/gk.ts`; the files `data/math/gk/<number>.json` are written by
  `tools/math/make-gk.mjs`: set 1 = each generator with seed 1): every chapter is a number chapter (pictures drawn from
  numbers). Question kinds: count the things (coins, mooncakes, shapes, stickers, dots, cubes, lanterns on frames, strings
  and in a box), count one kind among others (on two rows or strings: "you counted only the top row" is named), choose
  the picture that shows a number (**picture answers**: 4 pictures as the answers), choose the number by its name, hear a
  number and choose it (the voice says it), next / before / missing number, counting order, and (1.10) check someone's
  count ("Mei says there are 4 cubes. Count them yourself"). Answers: 4 numbers in a row from the chapter's range ("up to
  3": 1–4, "up to 5": 1–5, "0 to 5": 0–5). Introductions: counting, the chapter's own idea, and an example with things the
  questions never use (apples, shells, birds, buttons; numbers by name with six).
- **Pictures added:** gold coins with a square hole, mooncakes, flat shapes (circle, square, triangle, star, heart), die-cut
  stickers on a sheet, dot cards (as on a die, or spread out), connecting cubes (towers, or a row), a wooden box of
  lanterns; cards of the same size for 1 to 5 things, towers of the same height, so the pictures of one question never
  differ in size. Picture answers: 2 × 2 on phones held upright, 4 in a row on wider screens; the correction shows the
  picture that was picked.
- **Tests:** `test/math-gk.test.ts` checks 2,000 quizzes of every chapter (the right answer worked out again from each
  picture's own data, every correction fitting its option, set 1 = the file, a voice clip for every question and
  introduction). The voice list for `tools/voice/make-voice.py` comes from the same test (`VOICE_LIST=<file>`).
- **Topic 2 "Compare Numbers 0 to 5"** (owner, 30 Nov 2026: "work on your own as we did till now"): the owner's list
  written out in `data/math/course.json` as it is, 14 chapters (2.1.1 to 2.5.4, the "Also consider" items after the
  numbered ones), short titles by Claude (e.g. "More, matching up to 5", "Greater, less, equal: counting", "Are there
  enough?, up to 5"). Question kinds added in `src/math/gk.ts`: choose the picture with as many / more / fewer things
  than the question's picture; which sentence is true about two groups (matched in pairs with dotted lines, in two rows
  to count, or mixed on one card; "more / fewer / as many" or "the number of … is greater than / less than / equal to
  …"; one true sentence and three false ones, each correction saying which is not true and why); which sentence about
  two numbers is true; which number is greater / less than a number (answers shuffled, not in counting order, so the
  answer is not always at one end); how many more / fewer (after matching, or counting on); are there enough ("Is there
  a plate for every mooncake?"). New pictures: two rows to compare (matched or not), plates.
- **The voice, changed (owner, 30 Nov 2026):** at 11 MB for two Topics the voice would reach about 50 MB for Kindergarten
  ("this is no good"). The owner chose: **voice only in Kindergarten, only for the questions** (and the numbers to hear);
  **no voice for introductions** (a parent reads them; their clips and speaker were removed); **smaller clips** (16 kHz
  mono, 20 kbit/s: about half the size, the owner heard both and chose the smaller one). From Grade 1 on, children read:
  no voice.
- **Topic 3 "Numbers 6 to 10"** (owner's list, 31 chapters 3.1.1 to 3.8.2, written on Claude's own as for Topic 2): ten
  frames (two rows of 5), cube trains (room for 10) and towers, shapes in a ring ("choose one to start and go round"),
  things in rows of 5, numbers by name to ten, counting order and counting forward ("Which numbers come next?" with
  two answers), before / after / between, filling a ten frame ("How many more fill the ten frame?", "How many boxes are
  empty?"), parts of a number ("8 is 5 and ___", "Which pair makes 9?", "7 things: 4 coins and some mooncakes").
- **Topic 4 "Compare Numbers 0 to 10"** (owner's list, 13 chapters 4.1.1 to 4.5.5): the comparing questions of Topic 2
  up to 10 (two rows of up to 10 to match or count, mixed groups, sentences about two numbers, greater / less than a
  number), complete a sequence (missing numbers, counting forward, counting back "10, 9, 8, ___"), count the pictures
  then choose a number greater / less than / equal to it, one more and one less (with pictures in rows of 5, on ten
  frames, "Which picture shows one more coin than this one?", "What is one more than 6?", "One more than ___ is 7.").
  The owner's first image ends at "Greater than or less than": taken as the last "Also consider" of Lesson 4-4.
- **Topic 5 "Classify and Count Data"** (owner's list, 9 chapters 5.1.1 to 5.4.1): sorting by color (the festival
  lanterns, whose colors also have their own shapes, so color is never alone; "Which string is sorted by color?",
  "How many groups?"), same and different (one thing, its shape and size; groups all the same or with one different),
  sorting into two groups, sewing buttons with 2 or 4 holes (their color only for variety), sort and count three kinds
  (the most, the fewest), a Venn diagram (left ring stars, right ring big shapes; the ring names are in the question,
  not on the picture), picture graphs (one row per kind, its picture at the start: count a row, compare, how many more)
  and "Which picture graph shows these things?". New pictures: buttons, one thing big or small, the Venn diagram, the
  picture graph.
- **Word problems in Kindergarten: an exception to Content safety** (owner, 30 Nov 2026, Topic 6): Kindergarten word
  problems ("Mei has 3 lanterns. Mei gets 2 more lanterns. How many lanterns does Mei have now?") are number chapters with
  a generator, not word chapters with 5 hand-written blocks: a few fixed story sentences per chapter, written and checked
  once; only the names, the things and the numbers change; the test checks the sum of every question the generator can
  make. From Grade 1 on, word problems follow the Content-safety rule as written. **Word problems have no voice**
  (owner, 30 Nov 2026: their names, things and numbers would make about 12,000 clips, some 70 MB; a parent reads them).
- **Topic 6 "Understand Addition"** (owner's list, 23 chapters 6.1.1 to 6.8.4): putting together (cube trains of two
  colors, addition pictures: two groups with a + between them), adding to, taking apart ("This train has 7 cubes. 4 are
  red. How many are blue?", "10 is 3 and ___", "3 + ___ = 7"), addition sentences ("Which addition sentence matches the
  picture?": one true sentence with the picture's own numbers; the others false, or true with other numbers), words into
  a sentence ("Three plus four equals seven."), ways to make a number, "Which picture shows 3 + 4?", and word problems
  (add to, put together, cube trains; names Mei, Tao, Ana, Sam, Lea, Kai, without he or she). Levels: easy sums up to 6,
  medium 4 to 8, hard 6 to 10. The voice reads a blank as "what number" and + and = as words (all clips with a blank were
  made again); the voice list is checked once with 20,000 quizzes per chapter, and clips no question uses are removed.
- **Topic 7 "Understand Subtraction"** (owner's list, 20 chapters, and 2 created for Lessons 7-1 and 7-2, which list
  none, as in Topic 1: 7.1.1 "Take away lanterns - up to 5", 7.2.1 "Take apart lanterns - up to 10"; 22 chapters 7.1.1
  to 7.7.3): taking away (things crossed out with an X; cubes taken off a train, set apart after an arrow), taking apart
  ("There are 8 lanterns. 3 are red. How many are yellow?"), subtraction sentences with − ("7 − 3 = ___", "7 − ___ = 4",
  "___ − 3 = 4", "Which subtraction sentence matches the picture?", "Which subtraction makes 4?", "Seven minus three
  equals four."), "Which picture shows 7 − 3?", and word problems (take from, take apart, cube trains; no voice). The
  voice reads − as "minus".
- **Topic 6 fixed:** a word problem with a picture now always tells of the things in its picture (before, a story about
  shells could show stars).
- **The voice, changed again (owner, 1 Dec 2026):** at 12 MB for seven Topics, the owner chose to cut the voice of
  questions written as number sentences. Voice stays for picture questions (a picture in the question or pictures as
  the answers) and for the numbers to hear; questions with +, −, =, a blank, or numbers and no picture have no voice
  (`voiced` in `src/math/gk.ts`, checked by the test). Clips no question uses any more are removed.
- **Topic 8 "More Addition and Subtraction"** (owner's list, 25 chapters, and 8.9.1 "Find the missing part of 10 - ten
  frames" created for Lesson 8-9, which lists none; 26 chapters 8.1.1 to 8.10.3): taking apart 5, 6, 7, 8, 9 and 10
  (a cube train in two colors, "8 is 3 and ___", "3 + ___ = 8", which sentence shows how the train is taken apart, a
  way to make it, which pair makes it), related facts ("3 + 4 = 7, so 7 − 4 = ___"), addition and subtraction by turns
  (sentences, word problems with and without pictures), completing sentences to 5 and to 10, and the missing part of 10
  on ten frames.
- **Topic 9 "Count Numbers to 20"** (owner's list, 20 chapters, and 3 created for Lessons 9-1, 9-3 and 9-6, which list
  none: 9.1.1 "Count and write numbers - 11 and 12", 9.3.1 "Count and write numbers - 16 and 17", 9.6.1 "Count to find
  how many - up to 20"; 23 chapters 9.1.1 to 9.7.2). As in Topic 7, a card holding two Lessons (9-1 and 9-2, 9-3 and
  9-4) gives its chapters to the last one. Counting past ten always starts from a full ten: two ten frames (one above
  the other; up to 10, one ten frame), rows of 5 (two full rows make 10), two cube trains (a train of 10 and the rest);
  the corrections count on from ten and name "10 is only the full ten frame". As the standards ask, numbers past 10
  are counted in rows, frames and trains, never scattered. Also: "14 is 10 and ___." with the ten frames, "Choose
  the number sixteen." (the digits the wrong way round, 61, among the answers), dot cards to 20, the number chart 1 to
  20 ("Which number is missing from the chart?", "What number comes right after the shaded number?", "Start at the
  shaded number. Count forward 3 more. Where do you stop?", the two empty boxes after shaded numbers), counting
  forward and back to 20, and the number line ("Which number goes in the empty box on the number line?": between,
  right before, right after, and with only every fourth number written). New pictures: two ten frames, two cube
  trains, the number chart, the number line. Introductions use eggs, buttons and numbers past 20 (21 to 24) as
  examples, so they never answer a question. Number words go up to twenty.
- **Topic 10 "Compose and Decompose Numbers 11 to 19"** (owner's list, 7 chapters, and 4 created for Lessons 10-1,
  10-2, 10-4 and 10-5, which list none: 10.1.1 "Make 11, 12, and 13 with ten frames", 10.2.1 "Make 14, 15, and 16
  with ten frames", 10.4.1 "Find parts of 11, 12, and 13 with models", 10.5.1 "Find parts of 14, 15, and 16 with
  models"; 11 chapters 10.1.1 to 10.7.1). A teen number is a ten and some more, written as an addition sentence in two
  forms: made, "10 + 4 = 14", and taken apart, "14 = 10 + 4". Models: two ten frames (the top one full) and two cube
  trains (10 and the rest). Questions: "10 + 4 = ___", "10 + ___ = 14", "14 = 10 + ___", "___ + 4 = 14" (1 among the
  answers: "The 1 in 14 stands for a ten"), "Which addition sentence matches the model?" / "… shows how the model is
  taken apart?", "Which model shows 10 + 4?" (a top frame of only 9 among the answers, but never 9 and a full frame,
  which would also be a ten and 9), "Which addition sentence makes 16?", and ten more on the chart ("What number is ten
  more than the shaded number?": the box right below it), "What is ten more than 7?", "Ten more than ___ is 17.".
  Examples use 10 + 10 = 20 and the numbers past 20. Only 3 new voice clips (sentences with + have no voice).
- **Topic 11 "Count Numbers to 100"** (owner's list, 15 chapters 11.1.1 to 11.5.1, none created). Number words to one
  hundred ("forty-two"). Counting past ten: the tens first, then on by ones ("Count the rods by tens: ten, twenty. Then
  count on by ones: twenty-one, twenty-two."); the wrong answers are the real slips (a ten left out or one too many,
  one of the ones left out or counted two times, the tens and ones swapped: 72 for 27). Pictures added: up to three
  ten frames, base-ten blocks (rods of 10 cubes and single cubes, set apart so they never look like a rod), things in
  rows of ten (each row on its own strip), the number chart to 30, 50 and 100 (one box right is one more, one box down
  ten more, one box up ten less). Questions: the chart (missing numbers, right after / before the shaded number, count
  forward, ten more, ten less, a shaded column counting by tens), counting forward to 30 and to 100 across the tens,
  counting ten frames, blocks and rows ("Which blocks show 27?"), groups of ten counted by tens, "Count by tens: 20,
  30, 40, ___", "Count by tens. Which number is missing? …", "Start at 20. Count forward by tens 3 times. Where do you
  stop?", "Which numbers count by tens?". Examples use eggs, beads and the numbers past 100.
- **Geometry in Kindergarten: generators too** (owner, 1 Dec 2026, asked before Topic 12: "Yes, generators"): the
  Kindergarten shape chapters are number-style chapters with generators like every other Kindergarten Topic, not word
  chapters with 5 hand-written blocks; every picture is drawn from its data and the test checks every answer from it
  against its own table of shape facts. From Grade 1 on, the Content-safety rule applies as written.
- **Topic 12 "Identify and Describe Shapes"** (owner's list, 26 chapters 12.1.1 to 12.7.5, none created). New pictures
  (`src/render/art-shapes.ts`): flat shapes cut out of colored paper (circle, triangles of three kinds, square,
  rectangles, hexagon, and the look-alikes: oval, half circle, diamond, trapezoid, slanted shape, pentagon, octagon, a
  shape with a curved side, an open shape), shaded solid shapes (sphere, cube, cone, cylinder, and as wrong answers a
  long box and a pyramid), things shaped like them (clock, cookie, flag, sandwich, window, picture frame, door,
  envelope, honeycomb, nut; ball, orange, dice, gift, ice cream, party hat, can, candle), mixed groups, a wooden shelf
  of two rows, and pairs on a table (front and back). Questions: flat or solid, "Which shape is a circle?" (turned,
  colored, big or small: still the shape), "Which shape is not a triangle?", counting a kind among look-alikes,
  sides, corners, curved parts, equal sides, square corners, the names of flat and solid shapes, faces ("What flat
  shape is at the bottom of a cone?"), "What shape is the clock?", "Which thing is shaped like a cube?", "Which thing
  has the same shape as this one?", above / below and beside / next to on the shelf (the one above is not beside), in
  front of / behind. Never two right answers: a square is never offered for a rectangle (a square is a rectangle too),
  the ice cream is never named in "What shape is the …?" (its name would give the cone), and only the four
  Kindergarten solids and the long box stand on the shelves.
- **Topic 13 "Analyze, Compare, and Create Shapes"** (owner's list, 10 chapters, and 13.6.1 "Build shapes with sticks"
  created for Lesson 13-6, which lists none; 11 chapters 13.1.1 to 13.7.1). Vertices (a vertex is a corner) and sides
  of a shape, "Which shape has 5 vertices?", the same number / more / fewer sides or corners than a shape, "How are
  these two shapes alike?" and "Which sentence is true about this shape?" (one true sentence of four, checked by the
  test from its own facts), what solid shapes do (roll, stack, a curved side and a point), "Which solid shape has a
  face like this one?", tracing the bottom of a solid, vertices / edges / faces of a cube, a long box and a pyramid
  (the corrections say that some are at the back), pieces put together into a shape (joined, or apart: "These pieces
  fit together. Which shape do they make?", "How many triangles make this hexagon?"), shapes built with sticks (one
  stick for each side, a ball of clay at each corner), small cubes built into a cube or a long box, and taking a
  cylinder apart (its curved side laid flat is a rectangle). New pictures: pieces of a shape, sticks, small cubes.
- **Measurement in Kindergarten: generators too** (owner, 1 Dec 2026, asked before Topic 14: "Yes, generators"):
  lengths, heights, balance scales and cups are drawn from data and checked by the test; the questions about things
  from life (heavier, holds more, what to measure) use fixed sentences about clearly different things.
- **Topic 14 "Describe and Compare Measurable Attributes"** (owner's list, 11 chapters 14.1.1 to 14.6.5, none created;
  the image ends at 14.5.1, taken as the only chapter of Lesson 14-5). New pictures (`src/render/art-measure.ts`):
  things lying in rows from a start line (pencil, crayon, ribbon, chopstick, paintbrush), things standing on the
  ground (candle, bottle, tree, lamp, vase), containers with the cups of water that fill them under them (bowl, vase,
  jug, pot, bucket; the cups always follow their size in life, and a cup is never a container, since it is the unit),
  a balance scale (the heavier side goes down; the things on it agree with life: feather, party hat, ball, orange, can,
  book, watermelon), and things measured with paper clips or cubes (end to end, with gaps, overlapping, or not from the
  start). Questions: the longest / shortest / tallest, longer / shorter / taller than a thing (hard: the starts not
  lined up, or one thing standing on a box), holds the most / least, how many cups fill it, how many more cups,
  "Which of these holds the most water?" / "is the heaviest?" (a spoon … a swimming pool; a feather … an elephant),
  "Look at the scale. Which sentence is true?", "To find out how tall a tree is, what do you measure?" (its length,
  its height, its weight, how much it holds), "How many cubes long is the pencil?", "How many paper clips long …?",
  "How many cubes tall …?", "Which picture shows the right way to measure …?", and how many cubes longer or taller.
- **Topic 15 "Step Up To Grade 1"** (owner's list, 21 chapters, and 15.3.1 "Facts with 5 - ten frames" created for
  Lesson 15-3, which lists none; 22 chapters 15.1.1 to 15.10.1). Number words go up to one hundred twenty. Addition
  and subtraction sentences for stories (no voice), facts with 5 on a ten frame (5 coins on the top row and the more
  below), adding in any order ("3 + 5 = 5 + ___", "Which has the same sum as 3 + 5?"; never two equal parts, which
  would make the turned sentence the same), "Which two addition sentences match the cubes?", "Which subtraction
  sentence goes with the cubes?", related facts and "think addition" ("To find 9 − 4, think 4 + ___ = 9"), ways to
  make a number, three numbers ("2 + 3 + 4 = ___", with two that make ten or a double first, and three-group
  stories), counting by tens and by ones to 120 (the chart to 120), tens and ones ("There are 4 tens and 7 ones. What
  number is it?", 74 among the answers), tens in words ("Which number is forty?": 14 among the answers), blocks to
  99, and one or ten more or less to 120.
- **Kindergarten is finished** (owner, 1 Dec 2026): 15 Topics, 290 chapters, 1,248 voice clips (10 MB). **Grade 1
  starts in a new session, with no audio** (owner: "the only difference now will be that we will not include anymore
  audio files"): no voice clips, no speaker, no listening questions from Grade 1 on. The prompt, the working rules and
  every technical note for it are in `docs/prompts/MathMode_M9_G1.md` (owner: "explaining exactly as we worked till
  now because was perfect"). From Grade 1 on the Content-safety rule applies as written: the new session asks the owner
  once, at the first Topic with word or idea chapters, whether the Kindergarten exception (generators) goes on.
- **Grade 1: word problems use generators too** (owner, 1 Dec 2026, asked before Grade 1 Topic 1: "Generators, like K"):
  Grade 1 word problems are built like Kindergarten's (fixed story sentences, written and checked once; only names,
  things and numbers change; the test works every answer out again), not as 5 hand-written blocks. **No audio from Grade
  1 on** (owner, 1 Dec 2026): no Grade 1 question has `say` or `speak` (dropped in one place in `src/math/g1.ts`, checked
  by `test/math-g1.test.ts`).
- **Grade 1, Topic 1 "Understand Addition and Subtraction"** (owner's list, 37 chapters 1.1.1 to 1.9.3, none created;
  the "Also consider" items counted as chapters; the image of Lesson 1-3 ends at 1.3.3 and the image of Lesson 1-9 at
  1.9.3, taken as their last chapters). Grade 1 code: `src/math/g1.ts` (reuses the Kindergarten question makers, which
  `src/math/gk.ts` now exports; `G1` list; levels: sums easy 3–6, medium 5–8, hard 7–10), the files `data/math/g1/` by
  `tools/math/make-gk.mjs`, the shared checks moved to `test/math-check.ts`, `quiz.html?pics=1.&grade=g1` for review. A
  quiz never asks the same question twice (same words and answer). Question kinds: stories with pictures and their
  addition or subtraction sentences; add-to, put-together and take-from stories (Grade 1 sentences added: "Tao gives Mei
  3 more", "in a box", birds on a branch, big and small, on the table and on the shelf, loses, makes mooncakes and
  someone eats some); cube trains (two children's red and blue cubes joined into one train); words into a sentence;
  models; taking apart; both parts unknown ("Some are big and some are small. Which could be the number of big and small
  shells?": only one offered pair makes the whole; the correction says other pairs could be right too); how many more /
  fewer stories and pictures (to 10), "Tao has 3 more shells than Mei. How many shells does Tao have?" (and fewer);
  comparing numbers to 100 in stories ("Which sentence is true?", "Four friends count shells … Who has the most / the
  fewest?", the tens first, then the ones; 13 and 31 are the introduction's example and never used); change unknown
  ("Mei gets some more. Now Mei has 9. How many did Mei get?"), one part unknown ("Mei and Tao have 9 shells in all"),
  missing parts, related facts. No new kind of picture (sum pictures, things crossed out, cube trains, ten frames, two
  rows to match or count, picture answers).
- **Grade 1, Topic 2 "Fluently Add and Subtract Within 10"** (owner's list, 23 chapters 2.1.1 to 2.9.3, none created;
  the image of Lesson 2-6 ends at 2.6.3, taken as its last chapter). New picture (`src/render/art-count.ts`, kind
  `hops`): a number line from 0 to 10, every number written, a gold dot on the start and jumps forward or back as arcs
  with arrows ("Which addition / subtraction sentence does the number line show?", "4 + 3 = ___" with its jumps, "Start
  at 4 on the number line. Jump forward 3. Where do you land?" with only the start marked). Question kinds added:
  counting on from the first number ("Count on to add 6 + 3. Start at 6. Which numbers do you say?": the slips are
  saying the start again, one count too many or too few, a skipped number), counting on from the greater number ("To
  add 2 + 7, start at 7 and count on 2"), counting back 1 or 2, doubles (models: equal groups, a ten frame with equal
  rows, a train of two colors; "Which picture shows a double?", "Which is a doubles fact?", "Which double makes 8?"),
  doubles plus one ("3 + 3 = 6, so 3 + 4 = ___", "Which is a doubles-plus-one fact?"), ten frames (fill, empty boxes,
  "Which ten frame shows 7 stars?", facts with 5), any order and related facts, think addition, take-from stories with
  the change unknown ("Mei gives some to Tao. Now Mei has 5. How many shells did Mei give away?", "Some fly away", "loses
  some"), ways to make a number with "Which is not a way to make 8?" and "Which subtraction does not make 4?". The
  introductions never list the doubles facts the questions ask (their example is 6 + 6 = 12).
- **Grade 1, Topic 3 "Addition Facts to 20: Use Strategies"** (owner's list, 18 chapters 3.1.1 to 3.9.2, none created;
  the images of Lessons 3-3 and 3-7 end at 3.3.3 and 3.7.2, taken as their last chapters). Sums to 20: the shared
  question makers of `src/math/gk.ts` and `src/math/g1.ts` got a range setting (`hi`, 10 by default, so no earlier
  chapter changed); levels: sums easy 8–12, medium 11–15, hard 14–19, each part 2 to 10. Pictures: the number line with
  jumps now also goes to 20; two ten frames one above the other show sums, doubles to 10 + 10 and stories. Question
  kinds added: make 10 to add ("Move 2 coins to fill the top ten frame. 8 + 5 = 10 + ___", "To add 8 + 5, first make 10.
  8 + ___ = 10", "Which shows how to make 10 to add 8 + 5?": only 10 + 3 has the same sum), doubles and doubles plus
  one to 20, "Which number sentence is true?" (one true addition or subtraction to 20, three false by 1 or 2). The
  introductions use examples past 20 (21 + 3, 9 + 12 = 21, 11 + 11) so they never answer a question.
- **Grade 1, Topic 4 "Subtraction Facts to 20: Use Strategies"** (owner's list, 18 chapters, and 4.5.1 "Think addition
  to subtract - up to 20" created for Lesson 4-5, which shares a card with 4-6 (its chapters go to 4-6, as in
  Kindergarten); 19 chapters 4.1.1 to 4.9.4; the image of Lesson 4-7 ends at 4.7.2, taken as its last chapter).
  Subtraction to 20: the subtraction makers got the range setting too (10 by default). Pictures: the number line to 20
  with jumps back; two ten frames for a teen number (a full top frame); the crossed-out picture holds up to 20 (four
  rows of 5 from 11 on; up to 10 it stays as it was). Question kinds added: make 10 to subtract ("To find 14 − 6, first
  take away ___ to get to 10.", "14 − 4 = 10, so 14 − 6 = 10 − ___", "14 − 6 = ___. Take away 4 to get to 10, then take
  away the rest."), counting on to subtract ("count on from 8 to 13", "From 8 to 10 is 2, and from 10 to 13 is 3. So 13 −
  8 = ___"), fact families ("Which fact is in / not in the fact family of 6, 8 and 14?": the others are true facts with
  other numbers), "Which addition fact helps you find 14 − 6?" and "6 + 8 = 14. Which subtraction fact is related?"
  (only one of the two related facts is ever offered), "… Which number sentence matches the story?" (the wrong answers:
  the other operation, a false sum, other numbers; never a related fact, which could also be defended).
- **Introductions checked by the test** (2 Dec 2026, while building Grade 1 Topic 4): a check found that some
  introductions named a sum that is also a question ("3 + 2 = 5" in the shared "Addition sentences" part, "like 2 + 2",
  "a picture that shows 7 − 3", "6 − 1, 7 − 2 and 8 − 3 all leave 5"). Grade 1 now has its own parts with examples
  past every question (20 + 3 = 23, 12 + 12, 12 − 3, 24 − 20); 30 Grade 1 chapter files of Topics 1–3 changed in their
  introductions only (no question changed). `test/math-g1.test.ts` now fails if a sum or difference written in an
  introduction is in a question or its right answer. The Kindergarten chapters have the same "3 + 2 = 5" example in
  their shared part (not changed: Kindergarten is finished and merged; for the owner to decide).
- **Grade 1, Topic 5 "Work with Addition and Subtraction Equations"** (owner's list, 17 chapters 5.1.1 to 5.7.1, none
  created; Lesson 5-3 was missing from the first images and came on 2 Dec 2026, after Topic 6, and was built then; the
  image of Lesson 5-6 ends at 5.6.4, taken as its last chapter). Equations
  with the unknown in any place ("___ + 6 = 14", "14 = 6 + ___", "8 = 14 − ___", "6 = ___ − 3"), true or false ("Which
  number sentence is false?", "… is true? Look at both sides of =": "7 + 2 = 4 + 5"), three numbers in Grade 1 forms
  ("4 + ___ + 6 = 15", "7 + 5 + 3 = 10 + ___", "Which is the same as 7 + 6 + 3?": Kindergarten's Step Up Topic already
  asks "2 + 3 + 4 = ___"), three-addend stories to 20 (and "the rest are tiny": a whole and two parts), stories with
  models, comparison stories to 20 (how many more or fewer; more than / fewer than), which signs make a sentence true
  ("8 ___ 5 ___ 13", "Which number sentence uses the right signs for 8, 5 and 13?").
  Lesson 5-3 "Make True Equations": an operation on both sides of = ("Which number makes both sides the same? 4 + 9 =
  6 + ___", "14 − 3 = 16 − ___", "8 + 8 = 17 − ___", "___ + 9 = 20 − 4"; the wrong answers include the total itself and
  a number copied from the other side, the two classic mistakes with =) and "Which makes the equation true? 4 + 9 = ___"
  with additions and subtractions as the answers (never two turn-arounds of each other, never 10 + a number).
- **The pedagogical rules applied to everything built so far** (owner, 2 Dec 2026: "checking if what we did till now
  complies with rules you will set"; section "Pedagogical rules for every exercise" above). A measurement found 72 of
  the Grade 1 chapters asking questions Kindergarten can produce. Repaired:
  - **Grade 1, Topics 1–2 (up to 10):** Grade 1 forms only: the total first ("Which number sentence matches the picture?
    9 = 4 + 5"), the unknown in any place, change and start unknown ("Mei had some shells …: how many at first?", "Mei's
    train has 4 cubes. Mei adds some cubes. Now the train has 9 cubes."), "How many jumps from 4 to 9 on the number
    line?", related facts ("4 + 5 = 9. Which addition fact is related?", "___ + 4 = 4 + 6"), "What number makes both
    true? 9 − 4 = ___ and 4 + ___ = 9", compare in pictures with a sentence ("Which number sentence tells how many more
    stars there are than hearts?", "How many more hearts are needed to have as many …?"), "Which ten frame needs 3 more
    to be full?", "Which ten frame shows 5 + 3?", "Which model shows 4 + 5 = 9?" (number lines, ten frames, cube trains
    or two groups as the answers), "Nine is the same as four plus five"; sums a little higher than Kindergarten's (easy
    4–7, medium 6–9, hard 8–10). Grade 1 story sentences only (Kindergarten's were mixed in before); a take-apart story
    names both parts ("Mei has 9 shells: 4 are big and the others are small").
  - **Grade 1, Topics 3–5:** sums always past 10 and never "10 + a number" (Kindergarten's teen-number Topic asks those):
    parts 2 to 9, sums 11 to 18; doubles from 6 + 6.
  - **Mixed practice and climbing levels** wherever a chapter asked one kind six times or its hard questions repeated
    the easy kind (Grade 1: both parts unknown, models, make 10, which is true, three-addend stories, signs).
  - **Kindergarten:** its introductions no longer name a sum a question asks ("12 + 3 = 15" replaces "3 + 2 = 5" in the
    shared part, and the same for "3 + 2", "7 − 3", "10 + 4", "2 + 6", "4 + 4"); the arithmetic and story chapters that
    asked one kind six times mix in a second kind without voice (a number sentence, the story's sentence); hard levels
    that only repeated the easy ones now climb: three shelves with something above and below the thing asked about,
    four pairs to compare front and back, solid shapes named among look-alikes, tracing from the cube and the cylinder
    to the pyramid, the faces of a pyramid and a long box, "what do you measure" from "how long" to "does it fit", naming
    a thing's solid shape. No new voice clip was needed (every new voiced question uses a text that already had one).
  - **The tests** check every rule for every chapter of both grades (`test/math-check.ts`: `kindOf`, `questionKind`,
    `repeatsBelow`, `climbs`). One chapter's climb is read in its generator, because it lies only in its answers:
    Kindergarten 12.5.2 (`CLIMB_BY_ANSWERS` in `test/math-gk.test.ts`).
- **Grade 1, Topic 6 "Represent and Interpret Data"** (owner's list, 8 chapters 6.1.1 to 6.5.1, none created). Above
  Kindergarten's two-row picture graph: three kinds ("which thing each child chose": lanterns, coins, mooncakes, stars,
  hearts), all different, easy 2–6, medium 3–8, hard 4–10, at most 20 in all (Common Core 1.MD.C.4: how many in each
  kind, in all, how many more or fewer). New picture: the **tally chart** (`tally` in `src/render/art-count.ts`: four
  marks and a fifth across for each 5; `numbers` makes it a table; `hide` rubs out one row). Questions: which tally
  marks show a number, which tally chart or picture graph shows a card or a list, how many pictures go in a row,
  reading a row, in all, one kind or another, how many more or fewer, did not choose, the most and the fewest, how many
  more would make two rows the same, two steps ("Then 3 more children choose hearts. Which do the most children choose
  now?", "… lanterns and coins together than stars?"), a rubbed-out row from the total, which sentence is true, the
  same data in another way (tally chart, picture graph, table), and graphs from clues ("2 fewer chose coins than
  lanterns", "the rest chose stars"). The wrong answers are the likely mistakes (another row, one row left out, the rows
  added instead of compared, a clue read the wrong way round), shown shuffled.
  - **Picture graphs as answers** are shown one per row upright (2 × 2 side by side), and a picture above picture
    answers gets a fixed share of the room (`fitPicture` in `src/ui/quiz.ts`), so the answers stay countable on a phone.
    No question has both a picture and four picture graphs as its answers (too small on a small phone): the graph's
    data is then in words, or the question asks for one row.
  - **Checks on the new Topic only** (owner, 2 Dec 2026: "check only the new topics, not the whole of Grade 1 every
    time"): the long test (thousands of quizzes per chapter) runs on the newest Grade 1 Topic (`G1_TOPIC=<n>` for
    another); Kindergarten's is skipped. `MATH_ALL=1` runs every chapter: once before a merge, or when the shared
    question makers of `src/math/gk.ts` change.
- **Grade 1, Topic 7 "Extend the Counting Sequence"** (owner's list, 15 chapters 7.1.1 to 7.7.1, none created; the
  "Also consider" items are chapters numbered after their Lesson's). Kindergarten Topics 11 and 15 already count to 120
  by ones and by tens from a ten, so Grade 1 goes further (Common Core 1.NBT.A.1, 1.NBT.C.5): skip-counting by tens
  from any number (24, 34, 44: the ones stay), by fives and by twos, counting across 100 and 110, 10 to 12 tens and
  ones, one or ten more and less across 100, ten more than ___, a part of the number chart (81 or 71 to 120) with counting
  on, the steps to a box, or most numbers rubbed out (one number to find another by rows and columns), sequences whose
  rule or step must be found (by 1 or 10, blanks anywhere), open number lines (jumps of 10 and 1), rows that are not
  full (counted by tens, then the other rows), numbers written from their names (607, 10012 as the likely mistakes) and
  what skip-counted numbers have in common (by tens from 7, every number ends in 7). New pictures in
  `src/render/art-count.ts`: `chart` with `from` and `ask` (a part of the chart, a box with a red question mark),
  `tenRows` with `counts` (rows that are not full anywhere), `skip` (groups of 2, 5 or 10 on cards) and `jumps` (an
  open number line). Picture answers of 10 rods or more are shown one per row, like picture graphs.
- **Grade 1, Topic 8 "Understand Place Value"** (owner's list, 13 chapters 8.1.1 to 8.7.1, none created).
  Kindergarten already builds teens as 10 and some ones, so Grade 1 goes further (Common Core 1.NBT.B.2, 1.NBT.C.5):
  teens as 1 ten and ones and their word names (likely misspellings: "twoteen", "forteen", "fourty"), tens as groups
  (2 tens + ___ tens, bags of 10), two-digit numbers from blocks, rows and number sentences (40 + 7 = 47), the value
  of a digit and the place it stands in, the nearest ten (never a number ending in 5), other names for one number
  (3 tens and 14 ones), regrouping (4 tens and 13 ones, bags and loose things) and "which is NOT" questions. New in
  the pictures: a gold dot on the number line (`line` with `dot`). Picture answers of 6 rods or more are now shown
  one per row, so the rods stay countable on a phone.
- **Grade 1, Topic 9 "Compare Two-Digit Numbers"** (owner's list, 9 chapters 9.1.1 to 9.6.1, none created; the
  title of 9.4.2 was cut off in the image and was taken as "Symbols with models"). Grade 1 goes past Kindergarten's
  numbers to 20 (Common Core 1.NBT.B.3, 1.NBT.C.5): 1 and 10 more or less (start unknown, stories, chains), moves and
  columns on the hundred chart, comparing by tens first (traps: swapped digits, more ones but fewer tens), the
  missing digit or number in a comparison, the words greater, less and equal, the symbols >, < and = read both ways,
  "could" stories with a number line, numbers in order and "guess my number" from clues (each wrong answer breaks one
  clue). New picture in `src/render/art-count.ts`: `blocks2` (two sets of rods and cubes with an empty box between).
- **Grade 1, Topic 10 "Use Models and Strategies to Add Tens"** (owner's list, 24 chapters 10.1.1 to 10.9.1, none
  created; every "Also consider" item became a chapter after its Lesson's own; Lesson 10-8 has 2 chapters as in the
  image; "Hundred chart II" was taken as adding tens and ones on the chart). Common Core 1.NBT.C.4 and 1.NBT.C.5:
  adding tens, 10 more, moves on the hundred chart (rows down, boxes right), open number lines with jumps of 10 and
  of 1, blocks without and with a new ten, making a ten by breaking a one-digit number apart, place value (tens and
  ones, the missing digit, "what did X forget?" = the new ten), sums to 40 and to 100, stories and their addition
  sentences (the blank stands for the missing number; start and change unknown). The blocks picture `blocks2` got
  `op: "+"` (a plus sign between the two sets). Answers like "___ + 2 = 88" now go one per row (`src/ui/quiz.ts`,
  they broke over two lines in the 2 × 2 grid). In `test/math-g1.test.ts` the Topic 10 forms sit first in `checkG1`,
  and a Topic 10 question that `checkG1` does not know fails the test.
- **Grade 1, Topic 11 "Use Models and Strategies to Subtract Tens"** (owner's list, 8 chapters 11.1.1 to 11.7.1; one
  created: 11.7.1 "Subtraction word problems - multiples of ten", for Lesson 11-7, which lists no chapter). Common Core
  1.NBT.C.5 and 1.NBT.C.6: tens taken away (rods crossed out, "8 tens − 3 tens", missing part or start, "which
  difference is NOT"), counting back by 10 (sequences, rules, the hundred chart one row up), open number lines jumping
  back, counting up by tens to subtract and fact families, adding and subtracting tens (three numbers from left to
  right), 10 less in the head (10 fewer, "20 less than the number", "10 less than 30 more than"), tens taken from any
  two-digit number ("what did Tao do wrong?" = ones taken instead of tens) and stories (gives away, the rest, how many
  more, the change or the start missing, and their sentences). Pictures: `blocks` got `away` (the last rods faded, a
  red slash each); `jumps` got negative steps (jumps back, right to left, "−10") and `end` (the end number written, no
  question mark). Answers like "50 + 50 = 100" go one per row on questions without a picture (`src/ui/quiz.ts`); with
  a picture the sentences stay at 12 characters, so the picture keeps its room. The Topic 11 forms sit first in
  `checkG1`, before Topic 10's.
- **Grade 1, Topic 12 "Measure Lengths"** (owner's list, 7 chapters 12.1.1 to 12.4.1; 12.3.3 "Build cube
  trains to measure height" is the lesson's "Also consider"; one created: 12.4.1 "Choose a tool to measure length",
  for Lesson 12-4, which lists no chapter). Generators, like Kindergarten (the owner's answer above). Common Core 1.MD.A.1
  and 1.MD.A.2, above Kindergarten's longest, shortest and "longer than the pencil": how many of the others are longer
  or shorter, the one between two others, ordering A, B and C both ways, the second or third longest (also when the
  things do not start together or one stands on a box), comparing through a third thing (and when you cannot tell),
  units to 20 (counting clips or cubes past 8, how many units longer, gaps make the number too small and overlaps too
  big, a bigger unit fits fewer times, steps heel to toe), trains and towers too short, shorter or longer by some
  cubes, end to end, on a box, a piece cut off, and the right tool. Pictures: `lengths` and `heights` got `labels`
  (the letters A, B, C, D beside or under the things, so ordering answers stay short and the picture keeps its room);
  `measure` got `upto` (a train or tower too short); new `measure2` (two things, each with its clips or cubes under
  it). The Topic 12 forms sit first in `checkG1`, before Topic 11's.
- **Grade 1, Topic 13 "Time and Money"** (owner's list, 18 chapters 13.1.1 to 13.6.2, none created: every "Also
  consider" is a chapter, so 13.3.1 and 13.4.1 share a title; 13.3.1 is about the two hands, 13.4.1 about times in
  words). Generators (the owner's Grade 1 answer above; Kindergarten has no coins and no clocks). Common Core 1.MD.B.3
  and the coins of the list: penny, nickel, dime and quarter (names, values, "the dime is smaller but worth more", coins
  worth the same), counting groups to 99¢ (in order and mixed up), buying (enough or not, what is left, the dimes still
  needed), the two hands (one missing, hands swapped), times of everyday events, telling and writing time to the hour
  and half hour on clock faces (also with only 12, 3, 6, 9) and digital clocks, an hour or half an hour later or
  earlier, early or late, comparing clocks, clues and time patterns. New `src/render/art-time.ts`: `clock` (where each
  hand points, so wrong drawings like "short hand on the 7" at 7:30 can be answers), `digital`, `coins` (sizes and
  colors as in life, the value written). Quiz screen: a picture question with picture answers, wider than tall, now
  puts the question on the left and the answers 2 × 2 on the right (`qpic` in `src/ui/quiz.ts`; before, the answers
  were cut off). The Topic 13 forms sit first in `checkG1`.
- **Grade 1, Topic 14 "Reason with Shapes and Their Attributes"** (owner's list, 25 chapters 14.1.1 to 14.9.2, none
  created: every "Also consider" is a chapter: 14.2.5, 14.6.2, 14.7.5). Generators, like Kindergarten (the owner's
  answer above). Common Core 1.G.A.1 and 1.G.A.2, above Kindergarten's naming and counting sides: any shape on dot paper,
  turned or slanted (sides and vertices to 8, a point on a straight side is no vertex), what every triangle, square,
  rectangle or hexagon has, what two shapes share or only one has, open and closed, sorting rules and the odd one out,
  square corners and equal sides (a square is a rectangle, a rectangle need not be a square), why a shape is or is not
  one (open, unequal sides, the wrong count; color, size and turning never matter), riddles, straws; composing with up
  to 4 pieces (which pieces, the piece in the gap, the shape they make, pattern blocks, two steps: each rectangle of 2
  squares); solids: faces, vertices and edges (more, the same, in all), naming solids turned, tracing faces, what rolls
  or stacks, things around us, towers and prisms of small cubes, Venn diagrams of shapes and of solids. New
  `src/render/art-geo.ts`: `geo` (a shape from its corners, open, curved or with a red side), `geoMany`, `venn2`,
  `tiles` (pieces together, apart or with a gap), `stack`, `turned`; new objects book, cereal box, drum, traffic cone
  (Kindergarten's own list is unchanged). Every answer is worked out again in the test from the corners, the pieces, the
  solids and the rings. Quiz screen: answers too long for two columns under a picture are lower, upright, so the picture
  keeps its room (13.3.2's clock was small before). The Topic 14 forms sit first in `checkG1`.
- **Grade 1, Topic 15 "Equal Shares of Circles and Rectangles"** (owner's list, 9 chapters 15.1.1 to 15.4.1, none
  created: the four "Also consider" items of Lesson 15-2 are chapters 15.2.2 to 15.2.5). Generators, like
  Kindergarten (the owner's answer above); Kindergarten has no equal shares. Common Core 1.G.A.3: circles and rectangles
  cut into 2 or 4 parts, equal or not (a cut off to one side, from a corner, lines through the middle that do not
  cross at a square corner), halves, fourths and quarters, the shaded part named, the whole as 2 halves or 4 fourths,
  halves and fourths cut in different ways (strips, small squares, triangles) are the same size, more equal parts are
  smaller, a half cut again gives a half and two fourths, and sharing stories (each friend's part, counting yourself,
  the parts left). "Unit fractions" stay in words (one half, one fourth): no fraction numbers in Grade 1. New
  `src/render/art-share.ts`: `share` (a rectangle's parts by their corners, a circle's by their angles; shaded or eaten
  parts; plain, pizza, pie, toast or cake) and `shares` (several, marked A, B, C). Every answer is worked out again in
  the test from the sizes of the parts. The Topic 15 forms sit first in `checkG1`.
- **Grade 1, Topic 16 "Step Up to Grade 2"** (owner's list, 25 chapters 16.1.1 to 16.10.2, none created). Generators,
  like Kindergarten (the owner's answer above); the last Topic of Grade 1, which now has 275 chapters. A first look at
  Grade 2 work, above Topics 1 to 15: even and odd (pairs of shapes to 20, numbers to 100, number lines, the even or odd
  number before or after), arrays as repeated addition, adding two-digit numbers with a new ten on a hundred chart and by
  breaking apart, subtracting on a hundred chart (with and without regrouping, ones and tens), breaking apart a ones
  number to subtract, all six coins (the half dollar and the dollar coin are new), counting mixed coins with quarters,
  equal groups of coins, money stories and "enough money?", counting by hundreds to 1,000, hundreds, tens and ones
  (models, value of a digit) and three-digit numbers in expanded form and in words. New `src/render/art-place.ts`:
  `place` (flats of a hundred, rods of ten and single cubes; `tall` stacks them for a small answer button); `coins` got
  the half dollar and the dollar coin. Every answer is worked out again in the test (parity, the chart, the coins, the
  blocks, the digits, the words). The Topic 16 forms sit first in `checkG1`.
- **Grade 1 finished, end-of-grade checks (3 Dec 2026):** `MATH_ALL=1` unit tests on every chapter of every grade passed
  with an empty rules log (they found one test clash: Topic 16's "Which blocks show …?" form now only takes questions
  with hundreds blocks, so Topic 8's two-digit ones go to their own check); the full browser checks passed, 35 of 35
  (1,100 screen / size combinations). Grade 1 is not merged; no PR (the owner decides).
- **Grade 2 set up, and Topic 1 "Fluently Add and Subtract Within 20"** (owner's list, 40 chapters 1.1.1 to 1.10.3,
  none created; Grade 1 was merged to main before it, PR #70). Set-up: `src/math/g2.ts` (list `G2`), the grade in
  `course.json` between `g1` and `g5`, `GENERATORS`, `tools/math/make-gk.mjs` (with its Grade 2 description) and
  `test/math-g2.test.ts` (`checkG2` works out every answer again; repeats checked against Grade 1). No audio;
  generators (the owner's answer above). Assumed: the cut title of 1.6.5 ends "up to 20". Grade 1 Topics 2 to 5
  already add and subtract within 20 with every strategy, so Grade 2 goes further (Common Core 2.OA.A.1, 2.OA.B.2,
  2.NBT.B.6): three and four numbers, two steps, equations with numbers on both sides, the steps of a strategy chosen
  and checked (make ten, use ten, doubles), mistakes explained (counting the start number), patterns and counts of
  ways, fact families reasoned about, open number lines with jumps of any size, bar diagrams, and story problems with
  Grade 2's own sentences (one and two steps, "fewer than" and "more than" both ways). New `src/render/art-g2.ts`:
  `open` (an open number line, stops placed by value), `bar` (a part-whole bar diagram) and `barCmp` (two bars to
  compare); bar diagrams as answers are one per row upright and beside the question side by side (`wide` and `side`
  in `src/ui/quiz.ts`), checked at 390×844, 360×640 and 844×390.
- **Grade 2 Topic 2 "Work with Equal Groups"** (owner's list, 11 chapters, and 2 "also consider" titles made chapters:
  2.1.4 "Even or odd numbers on number lines" and 2.2.3 "Which even or odd number comes before or after?"; 13 chapters
  2.1.1 to 2.5.1). Grade 1 Topic 16 already finds even and odd (pairs, numbers to 100, number lines, sums) and adds the
  rows of arrays, so the test's first run found repeats and the whole Topic was made harder (Common Core 2.OA.C.3,
  2.OA.C.4): even or odd as a double or a double and 1 ("7 + 7 + 1"), claims to judge with the reason ("58 is odd
  because 5 is odd"), rules for sums (always, sometimes), counts between two numbers, the second or third even number
  before or after, digits, tens and ones; arrays read both ways, the mistake in a wrong sentence named, rows hidden
  under a card, a row added, two arrays compared ("who has more, and how many more"), blanks in array sentences, and
  stories that join, take away or add a second array. New pictures in `src/render/art-count.ts`: `pairs` (things in
  pairs, the leftover alone) and `array` (rows on strips, `cover` rows under a paper card); arrays also as answers.
  Checked at 390×844, 360×640 and 844×390. Test note: vitest keeps transformed files in `node_modules/.vitest-cache`;
  after new data files it must be deleted, or `import.meta.glob` in `course.ts` does not see them.
- **Grade 2 Topic 3 "Add Within 100 Using Strategies"** (owner's list, 7 lessons 3-1 to 3-7, 9 chapters, and 4 "also
  consider" titles made chapters: 3.2.2, 3.5.2, 3.6.2 and 3.7.2; 13 chapters 3.1.1 to 3.7.2; the topic name is enVision's, the owner's images do not show it). Grade 1 Topics 9, 10 and 16 already add
  tens and ones on hundred charts and open number lines, break apart and make a ten, so Grade 2 goes further (Common
  Core 2.NBT.B.5, 2.NBT.B.6, 2.NBT.B.9, 2.OA.A.1): sums of two two-digit numbers to 100 with a new ten, which addition
  a count or a path did, chart pieces with one number shown, rules of patterns, open lines read backwards (the number
  added, a hidden stop, the size of a jump, a wrong jump, stops on a ten), breaking apart to the next ten and the
  mistake when a ten is forgotten, compensation both ways (give and take, both numbers changed, the jump back),
  input/output tables (the rule, a missing In or Out, the Out that breaks the rule), one- and two-step stories, three
  numbers with a ten to find, and sentences for stories and pictures (bars, blocks, open lines, things). New picture
  `io` in `src/render/art-g2.ts` (rule line, In and Out rows, a red box asked). Open number lines past 20 keep their
  stops in order with gaps 40 + 6 per step (at most 30 steps), so a long jump still fits a phone; Topics 1 and 2 (within
  20) are drawn as before. Bars are 260 to 360 wide. `eqQ` takes the highest number (Topic 3 passes 100). Checked at
  390×844, 360×640 and 844×390.
- **Grade 2 Topic 4 "Fluently Add Within 100"** (owner's list, 9 lessons 4-1 to 4-9, 17 chapters 4.1.1 to 4.9.3, none
  created). Lessons 4-1 and 4-2 share one list of 4 titles in the owner's images; Claude put the two "without
  regrouping" titles in 4-1 and the two "with regrouping" titles in 4-2. Grade 1 Topic 10 already adds with blocks (a
  plus sign, new tens, add the tens first) and asks "Which sum is the greatest?" and missing addends without a new
  ten, so Grade 2 goes further (Common Core 2.NBT.B.5, 2.NBT.B.6, 2.NBT.B.9, 2.OA.A.1): trading 10 cubes for a rod
  (which addition needs a trade, rods and cubes after it, the cubes left, cubes to the next rod, "9 rods and 12 cubes
  is not 912", the number added), column additions (the sum, the new ten in the small box, a missing digit, what a
  child did wrong), partial sums, steps in the head and the wrong step, the same sum with one number up and the other
  down, making 100, sentences with blanks on both sides, three and four numbers (pairs whose ones make tens, a carry
  of 2), one- and two-step stories with three or four numbers, and bar diagrams for stories. New picture `col` in
  `src/render/art-g2.ts`: T and O headers, a carry digit or a red box over the tens, the sum under the line, or the
  partial sums (tens, ones, sum) in a panel beside the column so the picture stays wide and readable. Checked at
  390×844, 360×640 and 844×390.
- **Grade 2 Topic 5 "Subtract Within 100 Using Strategies"** (owner's list, 8 lessons 5-1 to 5-8, 13 chapters 5.1.1 to
  5.8.2, none created). The title of 5.3.2 was partly hidden in the owner's image; Claude took it to end "- up to two
  digits". Grade 1 Topics 11 and 16 already take away tens, use the hundred chart (rows up, −9, −19), break apart a
  one-digit number to get to a ten ("43 − 7 = 40 − ___"), find a missing part or start and solve one-step stories, so
  Grade 2 goes further (Common Core 2.NBT.B.5, 2.NBT.B.8, 2.NBT.B.9, 2.OA.A.1): counting back read as a subtraction,
  paths on the hundred chart, patterns that go down and their rules, open number lines back (through a ten, a hidden
  stop, a jump to find, a wrong jump), a multiple of 10 in one jump and the same difference, counting on to subtract,
  addition checks and fact families with two-digit numbers, breaking apart read backwards ("63 − 8 = ___ − 5"),
  compensation (a ten back, then ahead; both numbers moved), ways to make a number with subtraction, subtraction
  tables, one- and two-step stories, and subtraction sentences for stories and pictures, critiqued. The test's pattern
  rules read "10 less and 1 less each time" too, and its input/output check takes a subtraction rule. Pictures: `io`
  takes `op: "−"` ("Rule: subtract 23"; a rule to be found is a blank alone, so it does not tell add or take away);
  `blocks` takes `awayOnes` (the last single cubes crossed out like the rods). Checked at 390×844, 360×640 and
  844×390.
- **Grade 2 Topic 6 "Fluently Subtract Within 100"** (owner's list, 7 lessons 6-1 to 6-7, 15 chapters 6.1.1 to
  6.7.1, none created). The title of 6.3.2 was partly hidden by a button in the owner's image; Claude completed it as
  "... from a two-digit number - with regrouping". The two "also consider" titles of Lesson 6-4 became 6.4.4 and
  6.4.5. Grade 1 Topics 8, 11 and 16 already break a ten into 10 ones, take away tens with rods and subtract on the
  hundred chart, and Grade 2 Topic 5 subtracts with strategies, so Topic 6 goes further (Common Core 2.NBT.B.5,
  2.NBT.B.9, 2.OA.A.1): when a rod or a ten must be broken and why, the blocks after the break, what was crossed out,
  children's mistakes named (the small ones taken from the big ones, the broken ten kept or lost, only the tens or
  only the ones taken), column subtractions with the broken ten written over the number, tens and ones by place
  value, missing digits, partial differences (a two-digit number broken apart, stopping on a ten, the wrong step, two
  ways compared), differences compared, missing numbers anywhere in a subtraction sentence, and one- and two-step
  stories with Grade 2's own sentences, solved with bar diagrams. Pictures: `blocks` takes `broke` (a rod drawn as 10
  cubes in a dashed outline; crossed-out ones come from the single cubes first); `col` takes `op: "−"` and `trade`
  (the new tens and ones over the first number, its digits slashed, or a red box to fill). Checked at 390×844,
  360×640 and 844×390.
- **Grade 2 Topic 7 "More Solving Problems Involving Addition and Subtraction"** (owner's list, 8 lessons 7-1 to 7-8,
  12 chapters 7.1.1 to 7.8.2, one created). Lessons 7-1, 7-2 and 7-3 share one chapter list in the owner's image:
  Claude gave its two model chapters to 7-1 (7.1.1, 7.1.2) and its word problems to 7-2 (7.2.1), and created 7.3.1
  "Word problems with the unknown in any place - up to 100" for 7-3. The "also consider" title of Lesson 7-7 became
  7.7.2; 7.8.2 was taken as the last chapter of 7-8 (the image may go on below it). Grade 1 Topic 5 already solves
  one-step stories to 20, makes true equations to 20 ("4 + 9 = 6 + ___") and picks signs ("8 ___ 5 ___ 13"), and Grade
  2 Topics 1-6 balance equations to 20 and solve stories with their own sentences, so Topic 7 goes further (Common
  Core 2.OA.A.1, 2.NBT.B.5, 2.NBT.B.9): Grade 2's own stories for every situation with the unknown in every place
  (start, change, end; compare with "lower than" and "higher than"), bar diagrams and compare bars chosen and read,
  two-step stories to 20 and to 100 with the start or the change unknown and the hidden first step ("Which two steps
  solve the story?"), two-digit equations balanced by working out a side or by how the numbers change, the mistakes
  with = named (a side's total in the blank, a copied number, a slip of 10), the signs that make a sentence true (one,
  two or three blanks, or a sign and a number), stories without regrouping checked by addition, and number sentences
  that tell a story, argued about (who is right, which does NOT tell it). No new picture kind (`bar` and `barCmp`), so
  no screenshots.
- **Grade 2 Topic 8 "Work with Time and Money"** (owner's list, 8 lessons 8-1 to 8-8, 22 chapters 8.1.1 to 8.8.2,
  none created). The "also consider" titles became 8.2.4, 8.4.2, 8.4.3, 8.6.3, 8.6.4, 8.7.2, 8.7.3 and 8.8.2; the gray
  counter "(71)" after 8.6.2's title is not part of it; 8.8.2's title is cut at the image's bottom edge and was
  completed as "Elapsed time word problems: find the elapsed time", and taken as the last chapter of 8-8 (the image may
  go on below it). Grade 1 Topic 13 reads clocks to the hour and half hour and Grade 1 Topic 16 names coins and counts
  small groups, so Topic 8 goes further (Common Core 2.MD.C.7, 2.MD.C.8): coins by value (more or less by an amount,
  the same as a group, three coins, the last coin of a riddle), coin groups to $1 counted from the biggest coin, the
  next running total and the counting slip named, money equations and Grade 2's own money stories to $1 and to $100
  (one and two steps), trades for coins or bills and the fewest coins or bills, change counted up (the clerk's count,
  two items, the fewest coins, is the change right?), dollar bills to $100 (count, tens and ones, the next total, up to
  $100), the same amount in other coins, enough money (with how much is left or missing), clocks to five minutes read,
  matched to digital clocks and to words (spoken, minutes after and before, quarter past and to, half past), end times
  and elapsed times (one and two steps, from a clock), and a.m. and p.m. (likely times, parts of the day, order, across
  noon, elapsed time across noon). New picture kind `cash` (bills, coins under them), seen at 390x844, 360x640 and
  844x390; on the small phone the clock faces under a digital clock were too small, so a digital clock above picture
  answers gets a smaller share of the screen (`flat` in `src/ui/quiz.ts`), and "not enough" answers read "Need 4¢
  more" (short answers in two columns leave the coins room).
- **Grade 2 Topic 9 "Numbers to 1,000"** (owner's list, 10 lessons 9-1 to 9-10, 18 chapters 9.1.1 to 9.10.1, none
  created). The "also consider" titles became 9.1.2 and 9.7.3; 9.6.2 and 9.10.1 stand at the bottom of their images and
  were taken as their Lesson's last chapter (an image may go on below them); 9.10.1's title runs under the image's
  scroll button and reads complete ("Skip-counting sequences: fives, tens, and hundreds problems"). Grade 1 Topic 8
  works with tens and ones to 120 and Grade 1 Topic 16 counts by hundreds to 1,000 and names hundreds, tens and ones,
  a digit's value, expanded form and words, so Topic 9 goes further (Common Core 2.NBT.A.1-4): trades of ones, tens and
  hundreds (13 tens is 1 hundred and 3 tens), counting on across a hundred, blocks with more than 9 rods or 9 cubes,
  zeros in tens or ones, digits from clues, riddles and digit cards (greatest, least), the values of two equal digits,
  numbers from parts in any order or with a blank part, standard, expanded and word forms both ways (with the usual
  slips: "five hundred four" for 540, missing zeros, a name's mistake), other ways to name a number (17 tens and 5 ones,
  two hundreds taken apart, which is NOT a way), counting by ones, fives, tens and hundreds forward and back across a
  hundred with blanks (which digit changes, what is never said), number lines by 5, 10 or 100 with a box (the rule of
  the ticks), comparing with >, < and = by place (the same hundreds, the same digits, a missing digit, a number
  between), ordering three or four numbers (which comes second) and skip-counting stories in one and two steps. The
  `line` picture got `by` (one tick per step of 5, 10 or 100; on a long line the labels grow so they stay readable on a
  360x640 phone) and blocks show up to 13 rods; seen at 390x844, 360x640 and 844x390, where the trade question's
  blocks were too small beside four long answers and are now drawn in one row. New test check: no **bold** result of
  an introduction is ever an answer.
- **Grade 2 Topic 10 "Add Within 1,000 Using Models and Strategies"** (owner's list, 7 lessons 10-1 to 10-7, 12 chapters
  10.1.1 to 10.7.2, one created). Lesson 10-1 "Add 10 and 100" has no chapter in the owner's image: Claude created
  10.1.1 "Add 10 or 100 to a three-digit number". Lessons 10-3 and 10-4 share one chapter list: "without regrouping" went
  to 10-3 (10.3.1), "with regrouping" to 10-4 (10.4.1), and the "also consider" title became 10.4.2; the other "also
  consider" title became 10.5.3. 10.7.2 stands at the bottom of its image and was taken as the last chapter of 10-7 (the
  image may go on below it). Grade 1 Topic 16 counts by hundreds and Grade 2 Topic 9 counts on by tens and hundreds;
  Topics 3 and 4 add two-digit numbers with open number lines, blocks, breaking apart, partial sums and columns, so
  Topic 10 goes further (Common Core 2.NBT.B.7, 2.NBT.B.8, 2.NBT.B.9): 10 and 100 added as equations (across a hundred,
  the number added or the start to find, a hundred and some tens at once), open number lines with three-digit jumps (a
  jump or a stop to find, the next hundred first, a whole hundred and a little back), two three-digit numbers in blocks
  (without a trade, with a trade of cubes, of rods or both, which addition needs a trade, the blocks to add, a missing
  digit), breaking apart a three-digit number (its parts, the steps, the next hundred), expanded form of both numbers
  (a part of 10 tens or more, which addition has a sum), column additions with a new ten and a new hundred (and a
  child's sum with a missing one), three numbers, Grade 2's own three-digit stories (one and two steps), missing parts
  counted on (the "smaller from bigger" slip named), sentences for stories, blocks and number lines, and balanced
  equations to 1,000. New picture kind `place2` in `src/render/art-place.ts`: a place-value mat (hundreds, tens, ones
  columns) with the two numbers' blocks in two rows and a plus sign. `col` takes `carryH` (the new hundred over the
  hundreds) and moves three-digit numbers right of the sign; `open` lines with three-digit stops are shorter (a long
  jump counts at most 20), so their numbers stay readable. Seen at 390x844, 360x640 and 844x390: the "make every trade"
  question was too small with its mat beside four long answers, so it names the two numbers in words instead.
- **Grade 2 Topic 11 "Subtract Within 1,000 Using Models and Strategies"** (owner's list, 6 lessons 11-1 to 11-6, 12
  chapters 11.1.1 to 11.6.2, none created). 11.6.2 stands at the bottom of its image and was taken as the last chapter
  of 11-6 (the image may go on below it). Grade 1 subtracts tens within 100; Grade 2 Topics 5 and 6 subtract two-digit
  numbers with open number lines, blocks, breaking apart and columns; Topic 9 counts back by tens and hundreds and
  Topic 10 adds within 1,000, so Topic 11 goes further (Common Core 2.NBT.B.7, 2.NBT.B.8, 2.NBT.B.9, 2.OA.A.1): tens
  and hundreds taken from three-digit numbers as equations (across a hundred, the start or the number taken to find,
  a hundred and some tens at once), breaking apart the number taken (its parts, the steps, back to a hundred first),
  open number lines going back with three-digit jumps (the end, a jump or a stop to find, counting on to find a
  difference, a whole hundred back and a little on), three-digit blocks with crossed-out blocks (without a broken rod
  or flat, with one or both broken, which subtraction needs a break, the blocks to take away, a missing digit),
  expanded form of the difference (a ten or a hundred broken first), differences across zeros, a child's wrong
  difference with its slip named ("the smaller digit from the bigger", no broken ten or hundred), Grade 2's own
  three-digit stories (take from, take apart, compare, fewer, change unknown, two steps), missing numbers in one and
  two subtractions, sentences for stories, blocks and number lines, and balanced subtraction equations to 1,000. New
  picture kind `placeSub` in `src/render/art-place.ts`: one number in blocks on a hundreds/tens/ones mat with the
  blocks taken away crossed out; a broken flat is drawn as 10 rods and a broken rod as 10 cubes in a dashed outline.
  Seen at 390x844, 360x640 and 844x390: on an upright phone the cubes were small beside 5 to 9 flats in one row, so 3
  or 4 flats now stand in rows of 2 and more in rows of 3.
- **Grade 2 Topic 12 "Measuring Length"** (owner's list, 9 lessons 12-1 to 12-9, 17 chapters 12.1.1 to 12.9.1). The
  "Also consider" items are 12.1.4, 12.8.3 and 12.8.4; Lesson 12-9 "Problem Solving: Precision" shows no chapters and
  got the created chapter 12.9.1 "Measure precisely to the nearest unit". 12.3.1 and 12.7.2 stand at the bottom of
  their images and were taken as their Lessons' last chapters. Grade 1 Topic 12 orders and compares lengths and
  measures with clips and cubes (no standard units, no ruler); Topic 12 goes further (Common Core 2.MD.A.1-4, 2.MD.B.5):
  measuring with objects (no gaps, no overlaps, longer unit fewer units), choosing inches, feet, yards, centimeters or
  meters, estimating with benchmarks, the same length in two units (more small units, fewer big ones), choosing the
  measuring tool, reading inch and centimeter rulers (things not at 0, the marks counted instead of the spaces, the
  start read as the length), adding and comparing two measured lengths, how much longer (open number line, bar
  diagram) and two-step length problems, and measuring to the nearest whole unit. New picture kind `ruler` in
  `src/render/art-measure.ts`: an inch or centimeter ruler with whole and half ticks and the things above it. Seen at
  390x844, 360x640 and 844x390: a ruler drawn to 15 every time left the things thin and long answers in one column
  shrank it on a 360x640 phone, so the ruler is now only as long as the question needs (6-10 inches, 8-12
  centimeters) and the answers with a ruler stay short.
- **Grade 2 Topic 13 "Shapes and Their Attributes"** (owner's list, 8 lessons 13-1 to 13-8, 19 chapters 13.1.1 to
  13.8.1). The "Also consider" items are 13.2.3, 13.2.4, 13.3.2, 13.4.2, 13.4.3 and 13.4.4; every Lesson shows
  chapters, so none was created, and no image was cut. Grade 1 Topic 14 names triangles to octagons, counts sides,
  vertices and square corners, sorts shapes and counts the faces, edges and vertices of one or two solids; Grade 1 Topic
  15 cuts circles and rectangles into halves and fourths. Topic 13 goes further (Common Core 2.G.A.1-3): the words
  polygon, quadrilateral and angle (squares and rectangles are quadrilaterals too), polygons named, classified, sorted
  by a rule and in two rings, compared by their numbers, square corners reasoned about (a corner pushed in is none),
  polygons finished and closed on dot paper, equal sides added and found, big cubes built from small cubes in layers
  (2×2×2 and 3×3×3, the hidden cubes counted), solids named from their numbers and from relations, edges meeting at a
  vertex, faces traced from several solids, rectangles tiled with squares and counted by rows and columns (repeated
  addition), thirds as well as halves and fourths, equal shares cut in different ways (a 3×3 square in thirds, a 4×2
  rectangle in fourths), the part left, sharing with yourself counted, and the whole found from one part. No new
  picture kind: `geo`, `geoMany`, `venn2`, `share`, `shares`, `solid` and `build` from Grade 1; `buildCubes` in
  `src/render/art-shapes.ts` now draws smaller cubes when a shape is too big for its card (a 3×3×3 cube), Grade 1's
  sizes unchanged. Seen at 390x844, 360x640 and 844x390: four polygons in one row were too small to judge square
  corners, so that question draws them in two rows on dot paper (`geoMany` option `two`).
- **Grade 2 Topic 14 "More Addition, Subtraction, and Length"** (owner's list, 5 lessons 14-1 to 14-5, 10 chapters
  14.1.1 to 14.5.1). The "Also consider" items of Lesson 14-1 are 14.1.4 to 14.1.6 (perimeter); Lesson 14-5 "Problem
  Solving: Use Appropriate Tools" shows no chapter, so 14.5.1 "Use tools to solve length problems" was created; no
  image was cut. Grade 1 compares lengths by ordering and measures with cubes; Grade 2 Topic 12 measured with inch and
  centimeter rulers, estimated and found how much longer with a ruler and a bar. Topic 14 goes further (Common Core
  2.MD.B.5-6, 2.NBT.B.5): length stories in inches, feet, yards, centimeters and meters with every structure (join,
  cut apart, three pieces, buy and use, the third part, the start and the change unknown, two cuts), comparison with
  the bigger or the smaller length unknown and misleading words ("shorter" where the answer is the longer one), chains
  of two comparisons, the equation that fits a story, which two of four lengths differ by an amount, perimeter of
  rectangles, squares, triangles and 5-sided shapes by adding sides (opposite sides of a rectangle equal, a missing
  side from the perimeter, shapes on dot paper, which perimeter is longer and by how much; perimeter is Common Core
  grade 3 but in the owner's list, kept to adding sides), number lines with tens and ones jumps (adding, taking away,
  counting up to find a difference, a missing jump, the equation a line shows) and a measuring tape read from any
  mark (how long, how much longer, two things end to end, how much more makes 1 meter). New pictures: `tape`
  (art-measure.ts), `peri` (art-geo.ts) and `nline` (art-g2.ts); `geo` shapes take `over` (dot paper over the shape).
  Seen at 390x844, 360x640 and 844x390: number lines and tapes were made shorter and their numbers bigger, stop
  numbers staggered so they never touch, perimeter labels kept off the card's edge.
- **Grade 2 Topic 15 "Graphs and Data"** (owner's list, 6 lessons 15-1 to 15-6, 10 chapters 15.1.1 to 15.6.3, none
  created). The image of Lesson 15-5 is cut at its bottom: its one chapter shown, 15.5.1 "Interpret bar graphs I", was
  taken as the whole Lesson. Grade 1 Topic 6 already has tally charts, picture graphs and tables of three kinds (2-10
  each, at most 20 in all), how many more or fewer, a rubbed-out row and graphs from clues. Topic 15 goes further
  (Common Core 2.MD.D.9-10): line plots of lengths measured to the nearest inch or centimeter (read a length, the
  tallest column, all of them, longer or shorter than a length, how far apart the shortest and the longest are, how
  many more shorter than longer; make one from a list: the scale, the column a length needs, which plot shows the list,
  a rubbed-out column, the length with the wrong number of X's), bar graphs with a scale counted by 1 or by 2 (a bar
  ending between two numbers), standing or lying across, up to 4 kinds and 50 votes: bar graph to table and back,
  tally charts read with bundles of 5, which bar graph shows a table, which bar is wrong, a missing bar from the total;
  picture graphs with a key (each picture = 1 vote) made from tally charts and lists; reading bar graphs and picture
  graphs (did not vote for, two kinds together, compare two sums, how many more votes would make one bar as long as two
  others together, which two kinds together match a third, which sentence is true, then more children vote); which
  picture graph or bar graph is correct from clues (a list, "as many as", "k more/fewer than", the rest of a total, a
  two-step chain, "as many as A and B together"). New pictures in `src/render/art-data.ts`: `lplot` (line plot, the
  unit's word at the right of the numbers), `bars` (standing or across, a line for every vote, the `ask` bar not drawn)
  and `table` (kinds across, numbers or tally marks under them); `graph` takes `key`. Picture answers have 3 kinds,
  flat and compact; in a quiz, `lplot` and `bars` answers are one per row upright and beside the question sideways
  (`side`). Seen at 390x844, 360x640 and 844x390: line plots, bar graphs and tables were made flatter with bigger
  numbers, tables turned to kinds across, the longest list question shortened.
- **Grade 2 Topic 16 "Step Up to Grade 3"** (owner's list, 10 lessons 16-1 to 16-10, 19 chapters 16.1.1 to 16.10.2,
  none created). The "Also consider" items of Lesson 16-1 are 16.1.2 to 16.1.4. The last image ends at 16.10.2 "Which
  shape shows the fraction?", taken as the end of Lesson 16-10. Grade 1 Topic 16 and Grade 2 Topics 2, 10, 11 and 13
  already have equal groups by repeated addition, arrays of rows, three-digit adding and subtracting, and halves,
  thirds and fourths. Topic 16 previews Grade 3 (3.OA.A.1-2, 3.NBT.A.1-2, 3.NF.A.1) and goes further: × and ÷ are
  written for the first time in any grade (k groups of n is "k × n", never "n × k" offered beside it); equal groups on
  trays (unequal ones cannot be written as ×), mixed trays, who is right about a sum; arrays turned (4 × 7 = 7 × 4), a
  card hiding part of an array; sharing (how many in each group) and grouping (how many groups) division, the
  multiplication that helps, a blank whole, the division sentence that is not true; repeated subtraction as back jumps
  on a number line; separating into equal groups, left over or not, separating twice, the group size that leaves none;
  three-digit adding and subtracting in columns (first numbers from 201), rounding to the nearest hundred to estimate,
  three addends, a hidden digit, the subtraction or addition that checks, two-step stories, a 0 in the tens; equal
  parts up to sixths and eighths, unit fractions written 1/n (which is least or greatest, how many 1/8 make 1/4),
  fractions k/n shaded and not shaded, how many more parts to shade, what is left of a cake, which shape shows a
  fraction or does not. Group sizes and divisions stay at most 8 × 8 = 64 (most at most 48); the introductions use 9s,
  11s, 12s, numbers from 101 to 199, fifths and tenths, so no question is answered there. New picture in
  `src/render/art-count.ts`: `groups` (things on trays, 2 or 3 to a row, up to 4 trays a row, `loose` things below).
  Seen at 390x844, 360x640 and 844x390: trays as answers were too small upright, so they stand two to a row (`wrap`);
  back jumps of 2 piled their stop numbers up, so the jumps on a number line are at least 3.
- **Grade 2 finished, end-of-grade checks (10 Dec 2026):** Topic 16 is Grade 2's last Topic (owner's words). `MATH_ALL=1`
  unit tests on every chapter of every grade passed with an empty rules log; the full browser checks passed, 35 of 35
  (1,100 screen / size combinations). Grade 2 (16 Topics, 262 chapters, no voice) was merged to main at the owner's
  request.
- **Grade 3 set up, Topic 1 "Understand Multiplication and Division of Whole Numbers" (M9, 10 Dec 2026), 24
  chapters, 1.1.1 to 1.6.2, none created (owner's list):** Grade 3 is loaded like Grade 2 (`src/math/g3.ts`, one file
  per Topic in `src/math/g3/`, `g3` in `src/math/course.ts`, `tools/math/make-gk.mjs`, `tools/math/dev/all.ts`,
  `test/math-g3.test.ts` checked against Grade 2 and Grade 1, `test/math-place.test.ts`, `test/math-quiz.test.ts`); no
  voice. What goes past Grade 2 Topic 16 (groups and divisions at most 8 × 8, most at most 48): facts up to 10 × 10,
  the unknown factor anywhere, sentences and expressions for groups, number lines and arrays, an equal-groups total
  plus loose things, mixed trays as a × m + b × z, splitting an array (a × c + b × c), the turned array and the
  sentence that is not true of it, who is right, two-step stories (packs plus more, rows minus empty seats, two kinds,
  sharing after selling, sharing again on other trays), comparing two products or two quotients, repeated subtraction
  written out to 0, back jumps on a number line to 0, whether s counters make an array with n in a row (or how many are
  left over), and Lesson 1-6 stories with one factor from 2 to 5 and the other from 6 to 10 (which of × or ÷ solves
  it). The introductions use 11s, 12s and products over 100, so no question is answered there. No new picture kind
  (`groups`, `array`, `nline` as in Grade 2), so no screenshots.
- **Grade 3 Topic 2 "Multiplication Facts: Use Patterns" (M9, 10 Dec 2026), 12 chapters, 2.1.1 to 2.6.1, none
  created ("Skip-count" and "find the missing factor" are the "Also consider" chapters 2.1.3 and 2.4.2):** one file,
  `src/math/g3/t02.ts`; `checkT2` in `test/math-g3.test.ts`. What goes past Grade 2 and Grade 3 Topic 1: the facts of 0,
  1, 2, 5, 9 and 10 through their patterns: doubles and even products, which number can be a product of 2 or 5, 5s as
  half of 10s and as minutes on a clock, 9s as 10s take away one group (the swapped-digit mistake as a distractor), 10s
  with a 0 after the number, the missing factor on either side, skip-counting to the nth number, counting back and on
  past 100, the numbers said both by 2s and by 5s, the zero and identity properties with numbers up to 99 (true
  sentences, who is right, a × 1 + b × 0, completing sentences with words and with reasons), trays with 1 or 0 on each,
  coins (pennies, nickels, dimes), change from 50 or 100 dollars, two kinds of packs, comparing dimes and nickels, and
  Lesson 2-6 equations with ? that model a story (one factor at most 5, as Lesson 1-6). The introductions use 11s, 12s
  and numbers past 100. No new picture kind (`groups` with empty trays, `array`), so no screenshots.
- **Grade 3 Topic 3 "Apply Properties: Multiplication Facts for 3, 4, 6, 7, 8" (M9, 11 Dec 2026), 21 chapters, 3.1.1
  to 3.7.1, none created (the "Also consider" items are 3.2.4 to 3.2.6, 3.4.3 to 3.4.5 and 3.5.2):** one file,
  `src/math/g3/t03.ts`; `checkT3` in `test/math-g3.test.ts` (its number sentences may hold parentheses, > and <). What
  goes past Grade 2 and Grade 3 Topics 1 and 2: the distributive property with the missing factor in every place (a
  part, the whole factor, inside parentheses, a part taken away from 10 groups, three parts), breaking apart 6 to 9
  as 5 and the rest and a number from 13 to 19 as 10 and its ones, two products whose other factors make 10; the facts
  of 3, 4, 6, 7 and 8 from known facts (2 and one more group, doubles, 5 and one more group, 5 and 2), each with an
  array split into two, a story, the missing factor, a two-step story and the next fact from a known one; mixed facts
  (pattern rows, equal products, comparing and taking away amounts, the multiplication table); true or false (one fact
  answered "True" or "False, it is ...", the order of the factors, the false sentence, both sides equal, > and <, the
  distributive property); sorting into boxes (a product, more than, from ... to, odd products, the least product, how
  many facts have a product); missing factors on both sides, with a number added, and in money stories; three factors
  (the associative property with parentheses, a 2 and a 5 made into 10, times 0 and 1, the missing third factor, which
  grouping is not equal, the greatest product, three-factor stories); grids of squares (`array` of `square`: rows
  under a card, one more row, split into 5 rows and the rest, the number of rows). The introductions use 11s, 12s,
  teens and numbers past 100, with no result in bold. No new picture kind, so no screenshots. `tools/math/dev/hang.ts`
  now also names lines in the grade folders (`src/math/g3/t03.ts`).
- **Grade 3 Topic 4 "Use Multiplication to Divide: Division Facts" (M9, 11 Dec 2026), 29 chapters, 4.1.1 to 4.9.1,
  none created (the "Also consider" items are 4.1.4, 4.2.5, 4.2.6, 4.3.3 to 4.3.5, 4.4.3, 4.4.4, 4.6.3 and 4.7.3; the
  cut title of 4.7.3 read as "... true or false?"):** one file, `src/math/g3/t04.ts`; `checkT4` in
  `test/math-g3.test.ts` (one rule for any "What is ...?" expression and any "Find the missing number"). What goes past
  Grade 2 and Grade 3 Topics 1 to 3: fact families with arrays and trays (the multiplication that helps, the division
  with the same three numbers, the turned array, columns, trays shared again, groups of d against d groups), factors up
  to 12 (the false fact of a family, both quotients added, boxes of 12 and teams of 11), the family with only two facts,
  the number that fits both blanks, a wrong reason put right; dividing by each number from 1 to 10 with its strategy
  (half, half of half, think of the multiplication, take away the 0), its own story, the next fact from a known one, a
  share then some given away, two quotients added; true or false (with products in 4.2.5 and 4.7.3), sorting by the
  quotient; the words sum, difference, product, quotient, addend, factor, dividend and divisor (a sum and a product
  give the difference); even and odd numbers past 100 (sums, differences, three addends, how many even numbers) and in
  products (odd × odd, the rule for a factor, a row of the table, sums of products); 0 and 1 in division with numbers up
  to 99 (the division that cannot be done); mixed facts, missing numbers in every place and on either side of =, and
  one- and two-step stories with the missing factor. The introductions use 11s, 12s, 13s and numbers past 1000, with
  no sum or difference written with + or − and no result in bold. No new picture kind, so no screenshots.
- **Grade 3 Topic 5 "Fluently Multiply and Divide within 100" (M9, 11 Dec 2026), 16 chapters, 5.1.1 to 5.6.3, none
  created (the "Also consider" items are 5.2.3, 5.2.4, 5.3.2, 5.3.3 and 5.6.3):** one file, `src/math/g3/t05.ts`;
  `checkT5` in `test/math-g3.test.ts` (one rule for any "True or false? ... = ..." with a number or an expression on the
  right, and for any pair "x and y" put into the blanks in order). What goes past Grade 2 and Grade 3 Topics 1 to 4:
  patterns in the multiplication table (the step of a row, the row with only even products or with products that take
  turns, the turned cell, two rows added, the double row), 2, 4, 6, 8 and 10 by doubling once and twice and from 10;
  the table to find a missing factor (a row or a column with a question mark, one more group, between two numbers, two
  parts) and to check divisions (with the table, with a reason, both sides, two quotients added or taken away); pairs
  of missing factors and numbers with a second clue (in order, so swapped numbers are a mistake; apart; adding up to;
  the dividend between two numbers; dividend and divisor adding up to); true or false answered with both sides'
  values (5 and the rest, doubles, 10 take away one group, one more group; order, equal products, grouping, breaking
  and taking apart, half and double); 11 by numbers up to 12; a one-digit number by 13 to 19 with a grid split into 10
  and the ones; strip models for multiplication and division stories with a second step (pens left, change from 100
  dollars, some of the boxes, what is still needed); stories with factors up to 10; equal-groups division stories and
  the story that fits a division; inequalities (the least and the greatest number, how many from 1 to 10, two products
  compared); the properties by name. The introductions use 11s, 12s, 13s and numbers past 100, with no sum or
  difference written with + or − and no result in bold. Three new picture kinds in `src/render/art-g3.ts`: `mtable` (a
  part of the multiplication table, a cell or a factor asked), `area` (the grid of squares split into 10 and the ones)
  and `strip` (equal parts, the parts or the whole asked); screenshots at 390 × 844, 360 × 640 and 844 × 390 looked at
  (the strip's total moved down from the card's edge, the one-column table made wider with the column for 1).
- **Grade 3 Topic 6 "Connect Area to Multiplication and Addition" (M9, 11 Dec 2026), 18 chapters, 6.1.1 to 6.7.2, none
  created (the "Also consider" items are 6.1.2, 6.2.2, 6.2.3, 6.3.2, 6.3.3, 6.4.4 and 6.4.5):** one file,
  `src/math/g3/t06.ts`; `checkT6` in `test/math-g3.test.ts` works every area out again from the picture (the squares of a
  figure, the corners of a drawn figure with every written side checked against its true length). Owner's answer, 11
  Dec 2026, at this first Grade 3 measurement Topic: idea chapters use generators, like Kindergarten, Grade 1 and Grade
  2 (Grade 3's own story sentences). Grade 2 Topic 13 tiles rectangles and counts squares by rows and columns; Topic 6
  goes further (Common Core 3.MD.C.5-7): area as unit squares (a colored part, the greatest area, how much greater),
  figures made or changed to a given area (add, take away, nothing, rows already used, figures from many squares),
  other units (triangles, small rectangles, big tiles of 4) and changing between them, figures picked by their area
  (not, two together, squares counted as triangles as the trap), rectangles with a given area (how many, not, made
  again, the same area; numbers that only add up to the area as the trap), square centimeters, meters, inches and feet
  and the best unit, the same area (half squares too), half squares on grid paper and the white part of a grid, length
  × width for rectangles and squares (the length around as the trap, the same length around with different areas),
  missing sides (a square's side, sides 1 apart, the same area as another rectangle), area stories and missing-side
  stories (tiles, boxes of tiles, two lawns, a greater area), multiplying rows by squares, the distributive property
  with a split rectangle (the whole, a part, a blank, a side, the split that fits), figures split into 2 or 3
  rectangles or a rectangle take away its cut-out (L and U shapes), rectangles with missing squares (the corner counted
  once) and the area between two rectangles (a missing side, a path all around). The introductions use sides of 11 to
  15 and areas past 100, with no sum or difference written with + or − and no result in bold. Two new picture kinds in
  `src/render/art-g3.ts`: `figs` (figures of unit squares, one or four with letters, colors, half squares, squares cut
  into 2 units, grid paper, a rectangle's outline with missing squares) and `rlab` (a figure drawn to scale with its
  sides written outside: a corner or the middle cut out of the top, a rectangle inside, dashed cuts, letters); `area`
  from Topic 5. Screenshots at 390 × 844, 360 × 640 and 844 × 390 looked at (the side labels made bigger and the
  figures flatter for the sideways screen; the inside rectangle at least 3 squares each way so its labels fit inside;
  the gap of the U shape at least 3 wide).
- **Grade 3 Topic 7 "Represent and Interpret Data" (M9, 11 Dec 2026), 9 chapters, 7.1.1 to 7.5.1, none created (the
  "Also consider" items are 7.2.2, 7.3.2 and 7.3.3):** one file, `src/math/g3/t07.ts`; `checkT7` in
  `test/math-g3.test.ts` works every answer out again from the graph's own data (picture graph, bar graph, tally chart,
  table or the list in the question). Grade 1 Topic 6 reads tally charts and picture graphs of one picture each; Grade 2
  Topic 15 has bar graphs counted by 1 or 2 and picture graphs whose key is 1, to 50 votes. Topic 7 goes further (Common
  Core 3.MD.B.3, 3.NBT.A.2, 3.OA.D.8): scaled picture graphs (each picture 2, 4, 5 or 10, half pictures), scaled bar
  graphs (scales of 2, 5, 10, 20, 50 and 100, bars ending halfway between two lines), tally charts with words past 30,
  numbers in the hundreds; reading a row or bar, how many more or fewer, two together, all, which bar is a given amount
  more or less, the hidden key; making graphs from a table or a list (pictures a row needs, half pictures, the key that
  gives whole pictures, which graph shows the list, which row or bar is wrong, a missing row or bar from the total, where
  a bar ends, the top of the scale); one- and two-step problems (a goal, the longest against the shortest bar, two bars
  together against a third, a goal for two or for all, more added to a bar). Grade 3 adds and subtracts within 1000
  (3.NBT.A.2): what a question puts together stays within 1000. Grade 3's own story sentences (fruit sold, birds
  counted, library books, festival lanterns, tickets, zoo visitors, fruit picked, village lanterns; never Grade 2's
  votes). Introductions use keys and scales the questions never use (each picture 20 or 3, scales of 50 and 250 past
  the questions' numbers). New picture kinds: `pgraph` (a scaled picture graph with word rows, half pictures, the key at
  the right, a hidden key or a row with a question mark; `src/render/art-count.ts`), `sbars` (a scaled bar graph,
  standing only for scales of 5 lines or fewer, otherwise across; a missing bar) and `tally3` (a tally chart with word
  rows), both in `src/render/art-g3.ts`; picture answers of `pgraph` and `sbars` use the wide and side layout of Grade 2's
  graphs (`src/ui/quiz.ts`). Screenshots at 390 × 844, 360 × 640 and 844 × 390 looked at (picture graphs made flat with
  the key at the right, standing bar graphs kept short, rows capped at 6 and a half pictures, the hidden-key question
  shortened).
- **Grade 3 Topic 8 "Use Strategies and Properties to Add and Subtract" (M9, 11 Dec 2026), 23 chapters, 8.1.1 to 8.8.1,
  none created (the "Also consider" items are 8.2.2, 8.3.3 to 8.3.5, 8.4.3, 8.4.4 and 8.5.3):** one file,
  `src/math/g3/t08.ts`; `checkT8` in `test/math-g3.test.ts` works every answer out again from the question, the open
  number line, the number line or the table. Grade 2 Topics 10, 11 and 16 add and subtract three-digit numbers with
  blocks, open number lines, expanded form and columns, balance equations to 1,000 and round to the nearest hundred to
  estimate; Grade 3 Topic 4 asks which sum or difference is even or odd. Topic 8 goes further (Common Core 3.NBT.A.1,
  3.NBT.A.2, 3.OA.D.8, 3.OA.D.9): the properties of addition named and shown (commutative, associative, identity; a
  subtraction with its order changed is false; no option adds 0, which the probe flags), friendly pairs among three or
  four addends, missing numbers by a property, even and odd sums predicted without adding (the rule with its reason,
  three addends counted by their odd ones, the pattern of sums growing by 1 or 2), expanded form with a new ten and a
  new hundred (a blank part, which shows the addition), open number lines through the next hundred (the end, the next
  jump, which addition), compensation both ways (fix the change, give and take, the same change to both numbers),
  place value (a digit of the sum or difference, a missing digit, across a 0 in the tens), sentences with the unknown
  in every place, on both sides and with two numbers taken away, balanced subtraction equations, rounding to the nearest
  ten and hundred (number lines, halfway rounds up, which number rounds to a given one, the greatest and least, tables:
  one row, which row, how many rows), estimates (by rounding, more or less than the exact sum, which sum or difference
  has a given estimate, whether an answer is reasonable, compatible numbers ending in 00, 25, 50 or 75 and the closest
  pair) and two-step word problems to 100 with a letter for the unknown (3.OA.D.8). Grade 3's own story sentences
  (library books, apples picked, boat people, steps walked, lanterns sold, pages read, pears and plums, stickers, a bus,
  kites, shells, marbles, cards). Rounded answers and estimates get their near mistakes in steps of the unit (10, 100
  or 25: `nqU`), never 1 or 2 off, so every option is a ten, a hundred or a compatible number; their numbers keep 3
  steps from 0 and 1,000 so rule 11 never needs a filler. Introductions use numbers past 1,000 written in words. `line` in
  `src/render/art-count.ts` now draws its dot between two ticks too (362 on a line counting by 10; older pictures
  unchanged).
- **Grade 3 Topic 9 "Fluently Add and Subtract Within 1,000" (M9, 11 Dec 2026), 27 chapters, 9.1.1 to 9.7.3, none
  created (the "Also consider" items are 9.2.5 to 9.2.7, 9.4.3, 9.5.4, 9.5.5, 9.6.4, 9.7.2 and 9.7.3):** one file,
  `src/math/g3/t09.ts`; `checkT9` in `test/math-g3.test.ts` works every answer out again from the question, the blocks,
  the columns, the open number line or the table. 9.5.3 and 9.5.5 have the same title in the owner's image ("Subtract
  three-digit numbers: regroup tens and hundreds"); 9.5.5 keeps it with the short title "Regroup tens, hundreds: more" and
  asks other forms (which subtraction has a given difference, which difference is the greatest, which sentence is true).
  9.3.2 stands at the bottom of its image and was taken as the last chapter of 9-3. Grade 2 Topics 10 and 11 add and
  subtract three-digit numbers with blocks, open number lines, expanded form and columns, one trade or break at a time;
  Grade 3 Topic 8 adds and subtracts by place value, compensation and properties. Topic 9 makes it fluent (Common Core
  3.NBT.A.2, 3.OA.D.8): partial sums with a part to find, blocks with every trade (which trades, the rods and flats after
  them, more blocks put on), the expanded form of a sum regrouped (one digit in each place, how many tens after
  regrouping), the column method with its carries (where a carried 1 goes, a child's sum with a carry forgotten), sums
  compared and checked, one or two missing digits, input/output tables to 1,000 (an Out, an In or the rule), three and
  four addends, partial differences on open number lines (back by places, a jump to find, counting up), blocks crossed
  out (what is left, more crossed out, what must be broken, the rods and flats left), the first number written again
  to subtract, a child's difference with its mistake named, subtraction across zeros (written again, 1 taken from both
  numbers, 1,000), checks by addition, sentences with an operation on both sides and fact families, Grade 3's own
  stories (lanterns made, a train, tulip bulbs, museum visitors, bottle caps, cans, a farm's birds, paper cranes,
  chairs, paper fans, buns and rolls, team points, beads, stamps, theater seats), claims judged with their numbers, and
  two numbers found from their sum and difference. Wrong answers are the common slips: the new ten or hundred not
  carried, the smaller digit taken from the bigger, a broken ten or hundred not made one less, a two-digit number not
  lined up, one addend or one step only, adding instead of subtracting. No new picture kind (`place2`, `placeSub`,
  `col`, `open` and `io`, the tables now with three-digit numbers).
- **Grade 3 Topic 10 "Multiply by Multiples of 10" (M9, 11 Dec 2026), 4 chapters, 10.1.1 to 10.4.1, one created
  (Lesson 10-3 "Use Properties to Multiply" has no chapter in the owner's image, so 10.3.1 "Use properties to multiply"
  was made for it; the owner confirmed it):** one file, `src/math/g3/t10.ts`; `checkT10` in `test/math-g3.test.ts`
  works every answer out again from the question or the picture graph. Grade 2 skip-counts by tens; Grade 3 Topics 1 to
  5 know the facts to 10 × 10. Topic 10 multiplies a one-digit number by a multiple of 10 from 20 to 90 (Common Core
  3.NBT.A.3, 3.OA.B.5, 3.MD.B.3): the basic fact and one zero (a fact that ends in 0 keeps its zero: the hard level),
  counting by the multiple, a missing factor (tens or ones), one more ten in the factor; the product as a number of tens,
  which is the same (ones, tens, hundreds), Grade 3's own equal-group stories (crayon boxes, buses to the lantern show,
  sticker pages, bead strings), the greatest product, two-step marble stories within 1,000; the associative,
  commutative and distributive properties (the fact times 10, the factors turned, the multiple split in two, which
  expression is NOT equal, other names such as 9 × 80 and 10 × 72); picture graphs whose picture stands for 20 to 90
  (a row, which row, how many more, two rows together, how many pictures a row needs, the hidden key; Grade 3's own
  stories: lanterns sold, boat riders, cans collected, paper cranes). The wrong answers are real mistakes: the zero left
  out, one zero too many, the numbers added, a group too many or too few, a split part not multiplied, pictures counted
  instead of read with the key; near mistakes go in steps of 10 (or of the key). Introductions use hundreds and a key of
  200, past every question. No new picture kind (`pgraph`).
- **Grade 3 Topic 11 "Use Operations with Whole Numbers to Solve Problems" (M9, 11 Dec 2026), 6 chapters, 11.1.1 to
  11.4.1, none created (the "Also consider" items are 11.2.2 and 11.3.2):** one file, `src/math/g3/t11.ts`; `checkT11` in
  `test/math-g3.test.ts` works every answer out again from the story, and checks each equation by putting the answer in
  place of n. Grade 2 and Grade 3 Topic 8 solve two-step + and − stories to 100; Topics 1 to 4 have one kind of two-step
  × story (groups and some more). Topic 11 goes further (Common Core 3.OA.D.8, 3.OA.A.3, 3.OA.A.4, 3.NBT.A.2): two-step
  + and − stories within 1,000 (two sales, bought then lent, "fewer" or "more" then the total, a total compared, a goal,
  the start unknown after two changes, worked back); two-step × and ÷ stories (multiply then divide, divide then
  multiply, multiply twice, divide twice, "times as many" then rows, the cost of one ticket first); equations with n for
  × and ÷ stories (which equation, which shows the story, n found, what n stands for, two steps in brackets); two-step
  stories with all four operations and their equations (× before + and −, brackets that must be there, the start
  unknown, n in the middle); reasonable answers (an estimate with hundreds, which answer is reasonable, yes or no with
  the estimate, what a child did wrong, a multiple of 10 then a sale). Wrong answers are real mistakes: one step only,
  adding instead of subtracting, a change undone the wrong way, brackets left out, the size and the groups swapped, the
  numbers added instead of multiplied. Grade 3's own stories (bakery buns, a library, team points, pages read, cans for a
  goal, farm eggs, rolls in bags, beads, cookie jars, crayon cups, stickers, tickets, vans, lanterns, pencils, cupcakes,
  cups, a train, a cinema, candles). Introductions use numbers past 1,000 and 11s and 12s. No picture.
- **Grade 3 Topic 12 "Understand Fractions as Numbers" (M9, 11 Dec 2026), 21 chapters, 12.1.1 to 12.8.2, none created
  (the "Also consider" items are 12.1.4, 12.2.4, 12.2.5, 12.4.3, 12.4.4 and 12.8.2):** one file, `src/math/g3/t12.ts`;
  `checkT12` in `test/math-g3.test.ts` works every answer out again from the words and the picture's data (the areas
  of the parts, the bars, the ticks of a number line, the ruler's lengths, the line plot's columns). Grade 1 cuts
  shapes into halves and fourths in words; Grade 2 Topics 13 and 16 cut shapes into halves to eighths, write 1/n and
  k/n for shaded parts and pick the shape that shows a fraction. Topic 12 goes further (Common Core 3.G.A.2,
  3.NF.A.1-3, 3.MD.B.4): equal parts are equal in area, not in shape (parts of different shapes on grid paper, squares
  counted); the cuts a strip needs, parts cut again, a part's squares; a unit fraction from one part only, the whole
  from one part, who is right; a fraction as parts of 1/n put together, sentences about a model; fraction bars (sums
  of unit fractions, the rest, the same top numbers compared, a child's mistake); the whole from a part of k/n;
  fractions on number lines from 0 to 1 and past 1 (spaces counted, not ticks; points graphed, hops, a stretch, a
  trail; whole numbers named n/n); measuring to the nearest 1/2 and 1/4 inch (things not at 0, differences, end to
  end); line plots in halves and fourths; fraction word problems (eaten, left, together, the rest, more than, unit
  fractions shared with yourself counted, the whole from a unit part). Denominators 2, 3, 4, 6 and 8; introductions use
  fifths and tenths. New pictures in `src/render/art-frac.ts`: `fbar` (fraction bars, a single bar taller as an answer),
  `fline` (fraction number line: letters, a dot, a stretch, hops, a box), `flplot` (line plot in halves or fourths,
  mixed numbers stacked); `ruler` takes `q` (fourth-inch marks, a wider ruler); a share takes `grid` (unit lines, so
  squares can be counted). Seen at 390x844, 360x640 and 844x390: fraction bars as answers were too thin, so a single
  bar is shorter and taller.
- **Grade 3 Topic 13 "Fraction Equivalence and Comparison" (M9, 11 Dec 2026), 29 chapters, 13.1.1 to 13.8.2, none
  created:** one file, `src/math/g3/t13.ts` (Topic 12's helpers in `t12.ts` exported, unchanged); `checkT13` in
  `test/math-g3.test.ts` works every answer out again from the words and the picture's data (bars, shaded parts and
  grid squares, the dots, points and boxes of number lines). Grade 2 Topic 16 compares unit fractions and halves to
  eighths in pictures; Topic 13 goes further (Common Core 3.NF.A.3): equivalent fractions with strips, two models and
  one model cut again (thick and thin lines), blanks, lists, a child's claim; equivalent fractions on number lines of
  the same length (from 0 to 1 and 0 to 2, three lines, hops, a box, a child's graphing mistake); comparing with the
  same bottom or the same top number (models, stories, blanks, orders, unit fractions, sharing); benchmarks 0, 1/2 and
  1; comparing and ordering on number lines; whole numbers as fractions (n/n, w = wn/n, wholes in bars and circles);
  arguments (who is right and why, wholes of the same size) and recipes (scoops, the most, too much or too little).
  "Which is the greatest" of four same-top fractions uses 2 as the top number (Grade 2 asks it for unit fractions).
  Denominators 2, 3, 4, 6 and 8; introductions use fifths and tenths. New picture `flines` in `src/render/art-frac.ts` (number lines one under
  the other, the same length). Seen at 390x844, 360x640 and 844x390: three stacked lines were small on screens wider
  than tall, so the lines are longer and closer together.
- **Grade 3 Topic 14 "Solve Time, Capacity, and Mass Problems" (M9, 11 Dec 2026), 18 chapters, 14.1.1 to 14.9.1, none
  created:** one file, `src/math/g3/t14.ts`; `checkT14` in `test/math-g3.test.ts` works every answer out again from the
  words and the picture's data (clock hands, digital clocks, beakers, scales; times in minutes after midnight, words
  turned back into times). Grade 2 Topic 8 reads clocks to five minutes and finds end and elapsed times in fives; Topic
  14 goes further (Common Core 3.MD.A.1, 3.MD.A.2): times to the minute (never on a five) on clock faces, digital clocks
  and in words (past, to, spoken; which words do NOT name a time; where each hand points; the short hand not moved as
  a picture answer), elapsed time in minutes and in hours and minutes (across the hour and across noon, from a clock,
  stories, how many more minutes), end times (from a clock, hours and minutes, across noon, a movie in minutes past
  60), time patterns (the next time, the gap, a blank, gaps of more than an hour, the nth show), liters and
  milliliters, grams and kilograms (the right unit, estimates, about 1 unit, ordering four things, measuring tools and
  units), conversions (1 L = 1,000 mL, 1 kg = 1,000 g; blanks, compare, the greatest, joined amounts), beakers and
  scales read (labeled and unlabeled marks, how much more, two beakers, equal things, a bowl taken away), word
  problems that add, subtract, multiply, divide and take two steps, and two-step start and end times. The times of
  14-1 never use 12 o'clock; the introductions do. Each chapter's set 1 starts at another place of the seed (`sk`),
  so neighboring chapters do not show the same times. New pictures `beaker` and `dial` in `src/render/art-meas3.ts`,
  seen at 390x844, 360x640 and 844x390: a tall beaker and a round dial were too small on the small phone and
  sideways, so the beaker is wide and low and the scale has a half-round dial, with numbers every 200 g on a 1,000 g
  dial; readings stay 3 marks from either end, so every wrong number is a whole number of marks away.
- **Grade 3 Topic 15 "Attributes of Two-Dimensional Shapes" (M9, 11 Dec 2026), 13 chapters, 15.1.1 to 15.4.1, none
  created:** one file, `src/math/g3/t15.ts`; the "Also consider" items are 15.1.6, 15.1.7 and 15.2.2 to 15.2.4.
  `checkT15` in `test/math-g3.test.ts` works every answer out again from the corners of the shapes on the grid (right
  angles, pairs of parallel sides, equal sides, the best name, crossing sides, angles beside a right angle). Grade 1
  names polygons and counts square corners; Grade 2 uses the words polygon, quadrilateral and angle. Topic 15 goes
  further (Common Core 3.G.A.1, with 3.OA in the counting stories): right angles, parallel and equal sides define
  rectangles, parallelograms, rhombuses, squares and trapezoids (exactly 1 pair of parallel sides, as Grade 3 books
  define it, so a parallelogram is never a trapezoid); which shape is one, is this one (yes or no with the deciding
  reason), how many on a card, which is NOT; attributes of polygons; what is and is not a polygon (open, curved, sides
  that cross; a pushed-in corner still is one); the best name and names from attributes; more than one name and
  "Every ... is a ..." sentences; sides and vertices of many polygons multiplied, compared and found in two steps;
  angles smaller than, equal to or larger than a right angle; drawings finished (the last corner) or checked (what is
  wrong), and quadrilaterals that are not rectangles, rhombuses or squares. The shapes come from every parallelogram
  on a 4 by 4 grid, flat-based trapezoids, kites and other quadrilaterals, turned or flipped. The `geo` picture gets
  two marks in `src/render/art-geo.ts` (older pictures unchanged): ticks on equal sides and squares in right angles,
  drawn where they help and left out where the question asks for that attribute. Seen at 390x844, 360x640 and
  844x390: sentence answers shrank the picture on the small phone and overflowed sideways, so every answer is a short
  phrase ("4 right angles", "Yes: 4 equal sides", "No: sides cross").
- **Grade 3 Topic 16 "Solve Perimeter Problems" (M9, 16 Dec 2026), 17 chapters, 16.1.1 to 16.6.3, none created:** one
  file, `src/math/g3/t16.ts`; the "Also consider" items are 16.1.2, 16.1.3, 16.2.2, 16.2.3, 16.3.2, 16.4.2, 16.5.3,
  16.5.4, 16.6.2 and 16.6.3. `checkT16` in `test/math-g3.test.ts` works every answer out again from the picture (sides
  around grid figures, the sides of figures drawn to scale, the lengths on polygons) or from the question's numbers.
  Grade 2 Topic 14 adds the sides of rectangles, squares, triangles and 5-sided shapes to 99 and finds a missing side of a
  small rectangle; Grade 3 Topic 6 brings area. Topic 16 goes further (Common Core 3.MD.D.8, with 3.OA.D.8, 3.NBT.A.2-3
  and 3.MD.C.7): figures on grids that go in and out (the rectangle around them is a mistake), L and U figures with
  sides to find first, 2 × length + 2 × width and 4 × side, equal-sided polygons (k × side) and sums past 100, stories
  (fences, ribbon, trim, laps, a side along a wall), missing sides (÷ 4, ÷ 6, ÷ 8, half of what is left, "2 times as
  long", 3 sides along a wall), the same perimeter with different areas and the same area with different perimeters
  (greatest, smallest, how many rectangles), the area from a perimeter and the perimeter from an area, rectangles and
  squares picked by their area on grids, two rectangles compared, area or perimeter for a job (the answer with its unit),
  and costs (a price for each meter or square foot, two prices, two fences; products kept to tens × one digit or a teen
  × one digit). No new picture kind: `figs` with a grid and `rlab` (Topic 6), `peri` (Grade 2). Sizes where area and
  perimeter are the same number (6 by 3, 4 by 4) are left out where they would make two options alike.
- **Grade 3 Topic 17 "Step Up to Grade 4" (M9, 16 Dec 2026), 13 chapters, 17.1.1 to 17.10.1, none created:** one
  file, `src/math/g3/t17.ts`; the last Grade 3 Topic, so Grade 3 is complete (Topics 1-17). `checkT17` in
  `test/math-g3.test.ts` works every answer out again from the question's numbers and words, and from the picture (the
  area model's parts, the bar's two colors, the labeled bar's parts, the turn's parts, and the lines' points: the
  angle at the vertex, the directions of two or three lines). Grade 4 Common Core ahead of time, kept small: 10 times as
  much (4.NBT.A.1, to 10 000s), basic facts × 10, 100, 1000 and tens × tens (4.NBT.B.5 start), 2-digit × tens with an
  area model, division with remainders and what a remainder means in a story (round up, leave out, the remainder itself,
  the seats left, a cost; 4.OA.A.3), adding fractions with the same bottom number and writing them as sums of unit
  fractions or in many ways, mixed numbers like 1 2/6 (4.NF.B.3), points, lines, rays, line segments and angles named
  with letters (4.G.A.1), acute, right, obtuse and straight angles (from pictures, degrees, clock hands), angles as
  parts of a 360° turn (4.MD.C.5), parallel, perpendicular and intersecting lines (4.G.A.1-2). No measurement units
  (degrees only), so no Metric and US versions. New picture kinds in `src/render/art-lines.ts`: `lines` (letters beside
  each figure, never on an arrowhead; a small square for a right angle), `turn` (a circle in n parts, k shaded, with the
  angle's arc), `amodel` (an area model); the fraction bar (`fbar`) gained `k2`, a second color. The probe allows
  answers to 100 000 for this Topic only (`tools/math/dev/probe.ts`): numbers past 1000 are its content. Note for
  later sessions: after new chapter files are written, delete `node_modules/.vitest-cache` before the tests, or vitest
  may serve an old list of chapter files and report "Cannot read properties of null (reading 'sets')".
- **Units conversion, Grade 3 Topic 16 (owner, 16 Dec 2026):** all 16 chapters now have a Metric version (main) and a
  US version (`us`), each with its own whole numbers; 16.5.2 has no units and stays single. How it is built, for the
  next Topics: in `src/math/g3/t16.ts` a flag `US` set by `usQuiz` while the US quiz runs; `SM()` (cm or in.) and
  `BG()` (m or ft) pick the unit; `CU(id, intro, quiz)` makes both versions, its US introduction rewritten by `usText`
  (centimeters to inches, meters to feet, square meters to square feet). Objects that suit one system swap: a
  playground, patio, edging and stage curtain (Metric) for a rug, trim and board (US). No chapter title names a unit,
  so no title note. Tests: `math-g3.test.ts` checks every answer again in both systems (`${id}/us` entries) and that a
  question or introduction of one system never shows the other's units; `tools/math/dev/all.ts` lists each `us`
  version as `${id}/us` for stress and probe. Next: Topic 14 (Topic 15 has no units), then down, then Grades 2, 1, K.
- **Units conversion, rest of Grade 3 and Grade 2 (owner, 16 Dec 2026):** done for Grade 3 Topics 5 (5.4.2), 6, 12,
  13 and 14, and Grade 2 Topics 7, 12, 13 (13.3.2), 14, 15 (15.1.1, 15.2.1) and 16 (16.7.1). Grade 1 (Topic 12: "a cup
  of water" is not a measurement, owner) and Kindergarten (Topic 14 "cups", voiced) stay as they are. The shared helper
  is `src/math/both.ts` (Topic 16 of Grade 3 keeps its own `CU`): `isUS()` and `sys(metric, us)` let a Topic pick
  numbers, objects and units; `both(ch, native, otherIntro?)` runs the quiz in both systems and maps unit words with
  `toUS`/`toMetric` (km–mi, cm–in., m–ft, kg–lb, L–qt, square units; "yard" only as a length; grams, mL, cups and
  ounces get their own numbers through `sys`). `native` "us" marks a chapter first written in inches. Notes:
  - Grade 3 12.7.1 and 12.7.2 ("…to the nearest fourth inch") keep their titles; Metric measures to the half
    centimeter, with lengths doubled so the ruler reads clearly.
  - Grade 3 13.8.2: Metric recipes in liters with liquid ingredients and a jug; US keeps cups and a scoop.
  - Grade 3 Topic 14: US uses cups, quarts, gallons, ounces and pounds with own tables (`VOL_US`, `MASS_US`), a water
    tank in gallons for beakers and dials in ounces and pounds; 8 own US introductions (`T14U`).
  - Grade 2 Topics 12 and 14: a chapter about one system (inches, or centimeters) has its mirror chapter of the other
    system as its other version (`twin`), keeping its title. Grade 2 15.1.1/15.2.1 measure in centimeters (Metric) or
    inches (US) with own objects and US introductions (`T15U`).
  - Tests: Grade 3 checks a US question through `metricQ` (Topic 14 raw); Grade 2 checks US questions raw with widened
    patterns.
- **Grade 4 set up, Topic 1 "Generalize Place Value Understanding" (M9, 16 Dec 2026), 17 chapters, 1.1.1 to 1.5.2,
  none created:** set up like Grade 3: `src/math/g4.ts`, `src/math/g4/shared.ts` and `src/math/g4/t01.ts`,
  `course.ts`, `course.json` (grade g4), `make-gk.mjs`, `tools/math/dev/all.ts`, `test/math-quiz.test.ts`,
  `test/math-place.test.ts` and the new `test/math-g4.test.ts` (`checkT1` works every answer out again with its own
  number names, rounding and comparing, and from the table picture). Grade 4 writes numbers of 1,000 and more with
  commas (`cm`, `nqC` in `g4/shared.ts`; the test forbids four digits in a row in every text); number names in US
  style ("forty-five thousand, three hundred six"). Content to 1,000,000 (4.NBT.A.1-3): standard, expanded and word
  form, spelling, value of a digit, 10 times / one tenth, converting between places (e.g. 34 thousands = 340 hundreds),
  comparing (also missing digits), ordering, rounding to any place up to hundred thousands, In/Out rounding tables,
  tables of data, and "is the argument right?" questions. Intro numbers are kept out of the questions (`RES` and
  `fresh`; `PAIRS` keeps intro sums like "600,000 + 5,000" out of shuffled expanded forms). Tables with `comma: true`
  (`src/render/art-data.ts`) are drawn upright (names down the side), so big numbers stay readable on a phone. The
  probe allows answers to 1,000,000 for Grade 4 and reads numbers with commas; its intro check (and the test's) matches
  whole numbers only. No measurement units, so no Metric and US versions. Open point: at 360 × 640, a long question
  with four one-line answers leaves a table small (1.4.2 "Which In number has the wrong Out?", 1.5.1 "Is … right?").
- **Grade 4 Topic 2 "Fluently Add and Subtract Multi-Digit Whole Numbers" (M9, 16 Dec 2026), 22 chapters, 2.1.1 to
  2.8.3, none created (the "Also consider" items are 2.1.2, 2.1.3, 2.2.3, 2.2.4, 2.4.4, 2.6.3 and 2.8.3):** one file,
  `src/math/g4/t02.ts`; `checkT2` in `test/math-g4.test.ts` works every answer out again with its own reader of sums and
  differences (with ( ), n and blanks), rounding, the box digits tried one by one, and one pattern per story sentence.
  Grade 3 Topics 8, 9 and 11 already name the properties, use compensation, add and subtract within 1,000, find missing
  digits and estimate to the nearest ten or hundred. Topic 2 goes further (4.NBT.B.4, 4.NBT.A.3, 4.OA.A.3): numbers to
  one million with commas; friendly pairs of whole thousands, compensation and "give and take" on five-digit numbers;
  the properties in equations with a blank, which equation shows a property, why they fail for subtraction, and taking
  away two numbers as taking away their sum; the three-digit chapters in Grade 4 forms only (sums past 1,000, n first
  or in the middle, the same change to both numbers, b − c first, the smaller or greater number from a difference, which
  addition checks a subtraction), since the test found "What is # − #?" and "Which subtraction has a difference of #?"
  with three-digit numbers in Grade 3; estimates to the nearest thousand or ten thousand (which sum or difference has an
  estimate, whether the exact answer is more or less and why, whether an answer is reasonable, how many more a goal
  needs); the column method with every carry and regrouping, a child's sum or difference with its slip named, three
  addends; one and two missing digits; subtraction across zeros (also by taking 1 from both numbers); multi-step,
  comparison ("more" when the unknown is the smaller number) and equation stories with n. Grade 4's own story sentences
  (a stadium, a museum, a website, a bridge, a zoo, a park, schools collecting cans, a factory, a store, a book fair).
  The introductions' sums and differences are kept out of the questions by the generators themselves (`BAN`, read from
  the introductions). No measurement units, so no Metric and US versions; no new picture kind.
- **Grade 4 Topic 3 "Use Strategies and Properties to Multiply by 1-Digit Numbers" (M9, 16 Dec 2026), 19 chapters,
  3.1.1 to 3.8.1, none created (the "Also consider" items are 3.3.2, 3.4.3, 3.4.4, 3.5.2, 3.5.3, 3.5.4 and 3.6.3):** one
  file, `src/math/g4/t03.ts`; `checkT3` in `test/math-g4.test.ts` works every answer out again from the question's
  numbers and words (its own reader of +, −, × and ( ), and of a blank anywhere in a chain of equals) and from the
  picture (the grid's rows and parts, the area model's tops, side and parts). Grade 3 knows the facts, one-digit × a
  multiple of 10 and, in Topic 17, basic facts × 10, 100, 1,000 and two-digit × tens with a two-part model; Topic 3
  goes further (Common Core 4.NBT.B.5, 4.NBT.A.1, 4.OA.A.2, 4.OA.A.3): patterns to thousands with the blank anywhere,
  facts that end in 0 (how many zeros), missing factors, how many thousands, which product; estimates by rounding a
  three- or four-digit factor (between which two products, more or less and why, reasonable or not, stories); partial
  products with a blank, which sum, the missing factor; teen numbers on grids (`area`: a part, the split, a hidden top,
  one more column); area models with two to four parts (which multiplication, which tops, which sum, the side, a top, a
  part from the whole); the standard way (regrouping, a 0 inside, a child's slip, a missing digit); expanded form;
  friendly pairs (2 × 5, 4 × 25, 2 × 50, 5 × 20), a factor split into two factors, the distributive property,
  compensation (also a child's slip: only the difference taken away); the properties named and with blanks, the
  expression NOT equal; equal-group, times-as-many, comparison and multi-step stories with Grade 4's own sentences (a
  bakery, a stadium, stamp albums, a bottle factory, a library, a zoo, a card shop, a farm, a class, marbles, a coach).
  The wrong answers are the slips: a zero lost or added, the 0 of a fact like 5 × 8 = 40 lost, regrouped digits not
  added or added before multiplying, one place multiplied only, rounding the wrong way, a step left out. The
  introductions' sums, differences and products are kept out of the questions (`BAN`; the test now checks × too from
  Topic 3 on). No measurement units, so no Metric and US versions. The area model (`amodel`) gained a Grade 4 form
  (`wide`): equal parts on a wider card, numbers with commas, larger digits, a question mark on a top (`askTop`) or at
  the side (`askSide`), or nothing inside (`blank`); Grade 3's models are drawn as before. Screenshots at 390 × 844,
  360 × 640 and 844 × 390 looked at.
- **Grade 4 Topic 4 "Use Strategies and Properties to Multiply by 2-Digit Numbers" (M9, 16 Dec 2026), 12 chapters,
  4.1.1 to 4.7.1, none created (the "Also consider" items are 4.3.2, 4.3.3, 4.5.2, 4.6.2 and 4.6.3):** one file,
  `src/math/g4/t04.ts`; `checkT4` in `test/math-g4.test.ts` works every answer out again from the question's numbers
  and words and from the area model (its tops, its split side and every part). Grade 3 Topic 17 multiplies two tens
  with facts to 9 × 9 and a two-digit number by tens with a two-part model; Topic 4 goes further (Common Core
  4.NBT.B.5, 4.OA.A.3, 4.NBT.A.3): tens times hundreds (the fact, how many zeros, a fact that ends in 0, the missing
  factor, how many thousands, which product); a two-digit number times tens through a one-digit product (47 × 6, then
  ten times as much), how many tens, the missing factor, a child's lost zero, how much greater; estimates of
  two-digit × two-digit by rounding both factors to tens (between which two products, more or less, the best
  estimate) or with compatible numbers (25, 50, 75); stories that ask about how many, how many more, whether there are
  enough, which answer is reasonable and whose; area models split on both sides (which multiplication, which tops and
  sides, which sum, a top or a side, the four parts as an expression); the parts, a hidden part, a part from the
  whole; box multiplication (a box, a row, a column, two boxes hidden, the wrong box); partial products (which four,
  a blank, the missing one, the tens row's lost zeros); the product, a digit in a box, how much greater with one
  factor changed; one-step, times-as-many and multi-step stories with Grade 4's own sentences (a theater, a school
  order, an orchard, a printer, buses, a bakery, a team, a beekeeper, a garden, a library, a club, a farm stand, two
  stores). The wrong answers are the slips: a zero lost or one too many, two of the four partial products only, one
  partial product left out, the zero of the tens row forgotten, the factors added, rounding the wrong way, a step left
  out. Estimate factors never end in 5, so each rounds one clear way. No measurement units, so no Metric and US
  versions. The area model (`amodel`) gained split sides (`left`, a question mark at a side with `askLeft`): two rows,
  the parts row by row; the one-row models are drawn as before. Screenshots at 390 × 844, 360 × 640 and 844 × 390
  looked at.
- **Grade 4 Topic 5 "Use Strategies and Properties to Divide by 1-Digit Numbers" (M9, 16 Dec 2026), 22 chapters,
  5.1.1 to 5.10.1, none created (the "Also consider" items are 5.4.3, 5.5.2, 5.6.2, 5.8.3 and 5.9.3):** one file,
  `src/math/g4/t05.ts`; `checkT5` in `test/math-g4.test.ts` works every answer out again from the question's numbers
  and words and from the picture (the area model's tops, side and parts, the array's rows and columns and its tens and
  ones parts, the table's In and Out numbers and rule). Grade 3 Topic 17 divides to 99 with quotients to 12 (the
  quotient and remainder, the check, the missing dividend, remainder stories); Topic 5 goes further (Common Core
  4.NBT.B.6, 4.OA.A.3, 4.OA.A.2): division patterns to thousands and facts whose dividend ends in 0 (4,000 ÷ 5 = 800);
  numbers ending in zeros (how many tens, a missing dividend or divisor, a child's extra zero, how much greater,
  stories: equal shares, equal groups, times as many, two steps); compatible-number estimates for 3-digit (tens) and
  4-digit (hundreds) dividends (the estimate, the best compatible numbers, between which two numbers, more or less,
  how many digits, stories, is an answer reasonable); in 5.4.1 ("quotients up to 10") Grade 4 forms only: between which
  two multiples, the greatest remainder possible, a missing divisor, which division has a given quotient and
  remainder, a child's remainder that is too big, the greatest remainder of four; remainder stories with quotients 11
  to 30 (one more, full groups, the remainder, how many more fill a group) and what the remainder means (four choices:
  add 1, the quotient, the remainder, quotient + remainder); partial quotients (what is left, how many more groups,
  which partial quotients, a child who stopped, the quotient with its remainder, the check); division area models with
  2 or 3 parts (a top, a part, the side, the dividend, which division, the quotient); dot arrays split into tens and
  ones; sharing by place value (how many tens each group gets, a child who did not regroup); in-and-out tables that
  divide (a missing Out or In, the rule); 4-digit dividends (the place of the first digit, a 0 in the quotient, a digit
  in a box); multi-step remainder stories. Basic facts use divisors and quotients 3 to 9. No measurement units, so no
  Metric and US versions. New picture `darray` (`src/render/art-lines.ts`: dots in rows, a gap after each ten, the tens
  and ones parts in two colors with a dashed line; 3 to 6 rows, at most 19 columns so the dots stay readable at
  360 × 640); the in-and-out table (`io`) gained `op: "÷"` ("Rule: divide by 4", commas, wider cells for 4-digit
  numbers; older tables unchanged). Screenshots at 390 × 844, 360 × 640 and 844 × 390 looked at.
- **Grade 4 Topic 6 "Use Operations with Whole Numbers to Solve Problems" (M9, 16 Dec 2026), 10 chapters, 6.1.1 to
  6.6.1, none created (the "Also consider" items are 6.5.2 and 6.5.3):** one file, `src/math/g4/t06.ts`; `checkT6` in
  `test/math-g4.test.ts` works every answer out again from the question's numbers and words (one pattern per story
  sentence) and from the strip diagram (its rows, boxes, totals and difference). Grade 3 Topic 11 solves two-step
  stories within 1,000, and Grade 4 Topics 3 to 5 have one-step "times as many" stories; Topic 6 goes further (Common
  Core 4.OA.A.1, 4.OA.A.2, 4.OA.A.3): a multiplication equation read as a comparison and the other way, the larger
  number, the times or the smaller number missing; additive or multiplicative comparison (which operation, which
  equation for n, the answer, how many more, two comparisons in a row); comparison stories with larger numbers (a
  2-digit multiplier, how many times as many, how many fewer) and divided by 1-digit numbers (a 0 in the quotient, both
  amounts together); strip diagrams for multi-step comparisons (in all, how many more, which equation, one box from the
  whole or from the difference) and for multi-step stories (what is left, a whole and its parts, shares after adding,
  three steps); multi-step stories with equations for n (brackets that must be there, the value of n); reasonable
  answers with every 3- and 4-digit number rounded to the nearest hundred (the estimate, which answer is reasonable,
  yes or no with the estimate; numbers never end in 50); extra or missing information (which fact is not needed, what
  fact is missing, solving with an extra fact); longer stories (three steps, working back to the start, remainders:
  one more boat trip, the tables still needed). Grade 4's own story sentences (an aquarium, a train station, a ferry, a
  bike shop, a recycling center, a pumpkin patch, a science fair, toy factories, a bookstore, a bakery, a farm, a
  library, a theater, a stadium, a bus company, a garden, a camp, a store). The wrong answers are the slips: adding
  instead of multiplying and the other way round, multiplying when the other has fewer, one box too many or too few, a
  step left out, the extra fact used, the remainder ignored. No measurement units, so no Metric and US versions. New
  picture `cstrip` (`src/render/art-lines.ts`): one row of equal boxes per name (to scale, so "5 times as many" is 5
  boxes against 1), a row may be drawn full width as a whole cut into parts (`fit`), dashed boxes for what is left, a
  total at a row's end, a bracket around all rows (`whole`) or a red dashed difference (`diff`); blank boxes are `""`,
  not null (the probe reads null as a fault). Long story questions shrink the picture on a 360 × 640 phone: the
  picture is at most about 360 wide and the questions with a picture are kept to four lines. Screenshots at 390 × 844,
  360 × 640 and 844 × 390 looked at.
- **Grade 4 Topic 7 "Factors and Multiples" (M9, 16 Dec 2026), 6 chapters, 7.1.1 to 7.5.1, none created (the "Also
  consider" item is 7.2.2):** one file, `src/math/g4/t07.ts`; `checkT7` in `test/math-g4.test.ts` works every answer
  out again from the question's numbers (its own divisor, factor-pair and prime lists) and from the dot array. Grade 3
  knows the facts to 10 × 10, the words factor and product, missing factors and arrays; Topic 7 goes further (Common
  Core 4.OA.B.4, numbers from 1 to 100): factor pairs from a dot array, tiles in rows and equations (a factor of the
  number, not of a near product; an addend is not a factor; which pair is not a factor pair); factors chosen by
  dividing (yes with the quotient, no with the remainder, a remainder never as large as the divisor, a factor never
  greater than the number, factors greater than 10, lists of factors only, equal rows with none left over); numbers
  with a given product (the other factor, two or three numbers, a product with a sum or a difference given too, rows
  with limits); all the factor pairs (how many pairs, how many factors, a square number's factor counted once, the
  missing pair, the full list, which number has the most pairs); prime and composite to 100 (which is prime, which is
  composite, 1 is neither, why with an equation, how many primes in a ten, "it is odd so it is prime"); multiples of
  numbers to 10 (which is a multiple, the nth multiple, which is not, a multiple of both, how many up to a limit, factor
  or multiple). The wrong answers are the slips: the product for a factor, a sum for a product, one row too many, the
  number of factors for the number of pairs, 1 and the number forgotten, odd taken for prime, a factor taken for a
  multiple, one multiple too many. No measurement units, so no Metric and US versions; no new picture (the dot array
  `darray` of Topic 5 shows a factor pair). The factor-pair lists are at most 5 pairs, so an option stays on one line;
  screenshots at 360 × 640 of a list question and the array question looked at.
- **Grade 4 Topic 8 "Extend Understanding of Fraction Equivalence and Ordering" (M9, 16 Dec 2026), 15 chapters, 8.1.1
  to 8.7.1, none created (the "Also consider" items are 8.4.2, 8.5.3, 8.6.3 and 8.6.4):** one file, `src/math/g4/t08.ts`;
  `checkT8` in `test/math-g4.test.ts` works every answer out again from the question's fractions and words and from the
  picture (the model's parts, shaded parts and small squares; the dots, points and letters of the number lines; the
  bars and circles; the numbers of the Venn diagram and their places). Grade 3 Topics 12, 13 and 17 know fractions with
  bottom numbers 2, 3, 4, 6 and 8 (equal fractions with strips and number lines, same top or same bottom compared,
  benchmarks 0, 1/2 and 1); Topic 8 goes further (Common Core 4.NF.A.1-2, 4.OA.B.4 for the Venn diagram, 4.NF.C.5 for
  hundredths): area models cut again by thin lines (two fractions for one model, the blank, a second model of the same
  size, tenths as hundredths in a 10 × 10 square, which is NOT equal); equal fractions on number lines from 0 to 1 and
  to 2 (the point, parts counted from 0, the dot named with a given bottom number, two and three lines, the odd one);
  missing numerators and denominators by multiplying (to 100, two blanks) and by dividing (a common factor, the smallest
  top and bottom numbers, which is NOT equal); patterns of equal fractions (next, blank, nth, a given top or bottom
  number, not in the pattern); multiples sorted into a Venn diagram (where a number goes, the middle, the number in the
  wrong place, how many to a limit, the least common multiple, numbers 50 to 100); benchmarks with fifths, tenths and
  twelfths (greater or less than 1/2 by doubling the top, closest to 1 and to 1/2, the closest of 0, 1/2, 1 and 1 1/2,
  two between 1/2 and 1); comparing with 1/2 and 1 (who ate more, missing pieces, past 1, orders, a fraction between);
  missing numerators against 1/2 and 1 (which, the greatest, the least, how many); comparing and ordering with
  different bottom numbers on number lines, with a common bottom number, with bars, circles and two area models (how
  many twelfths more, a child's "greater bottom number" claim); recipes. The recipes have units: Metric (liter,
  kilogram) and US (cup), each with its own numbers (the US quiz starts one step later in the seed), fractions in
  simplest form. The wrong answers are the slips: adding the same number to the top and the bottom, parts counted for
  pieces, the white part, a greater bottom number taken for a greater fraction, one part or one place off. "Which
  fraction is greater (less) than 1/2?" uses fifths, tenths and twelfths only, and "Which fraction is greater than
  ...?" always has one of them (Grade 3 asks both with 2 to 8, found by the test). The picture `venn2` takes numbers
  (`n`, their own places in the rings, smaller ring names); seen at 390x844, 360x640 and 844x390: long place names
  ("Multiples of 9 only") shrank the diagram, so the answers are "Ring of 9 only", "Both rings", "Outside"; letters
  on a number line stand at least 2 parts apart; lists of three fractions shown with a picture are at most 14
  letters, so the answers stand in two columns.
- **Grade 4 Topic 9 "Understand Addition and Subtraction of Fractions" (M9, 17 Dec 2026), 23 chapters, 9.1.1 to
  9.10.3, none created (the "Also consider" items are 9.1.4, 9.2.3, 9.4.4, 9.9.2 and 9.9.3):** one file,
  `src/math/g4/t09.ts`; `checkT9` in `test/math-g4.test.ts` works every answer out again from the question's fractions,
  mixed numbers and words and from the picture (parts, shaded, second-shaded and crossed parts of strips and models; the
  start and the hops of number lines). Grade 3 adds no fractions; Topic 9 is Common Core 4.NF.B.3a-d: picking the model
  (strips, number lines, area models) for a sum or a difference; decomposing a fraction or a mixed number into a sum (in
  many ways, with three parts, which is NOT one); mixed numbers and fractions greater than 1 (both ways, on a number
  line, between which wholes); adding and subtracting with like bottom numbers, from 1 and from wholes, missing parts,
  true equations, two steps; mixed numbers added and subtracted with models and on number lines, with renaming a whole,
  three addends; breaking apart to make a whole; word problems with fractions and with mixed numbers; recipes, with
  units Metric (liter, kilogram) and US (cup), each with its own numbers, amounts in simplest form. Sums and differences
  are not simplified (same bottom number, as the lessons do), and a "mixed number" answer has no fraction greater than 1
  among its options. Intros use sevenths and ninths only, so no intro sum stands in a question. The slips: adding the
  bottom numbers, subtracting the wrong way, forgetting the whole made by the parts, renaming slips, one part off.
  Pictures: `fbar` takes `k3` (a third color) and `x` (crossed parts), `share` takes `shade2` and `cross`, `fline`
  takes `from` and `back` (hops back); the quiz screen shows answers that are all strips or number lines in one wide
  column (two in landscape). Seen at 360x640 and 844x390: small strips and fifths area models were too thin (now wide
  answers, area models in fourths, sixths and eighths); number lines in landscape are small but countable.
- **Grade 4 Topic 10 "Extend Multiplication Concepts to Fractions" (M9, 17 Dec 2026), 16 chapters, 10.1.1 to
  10.5.3, none created (the "Also consider" items are 10.1.4, 10.1.5, 10.3.2 and 10.5.3):** one file,
  `src/math/g4/t10.ts`; `checkT10` in `test/math-g4.test.ts` works every answer out again from the question's numbers
  and words and from the picture (hops and hop length of number lines; groups, parts and shaded parts of strips and
  circle models; times turned into the smaller unit). Grade 3 writes a fraction as unit fractions added; Topic 10 is
  Common Core 4.NF.B.4a-c and 4.MD.A.1-2: the sign × with a whole number and a fraction, a fraction as a multiple of its
  unit fraction (missing factor, missing unit fraction, the nth multiple), products on number lines, strips and circle
  models (model to equation, equation to model, which point), k × a/n = (k × a) × 1/n, products below 1, past 1 (mixed
  numbers) and whole, blanks in every place, true equations, sorting products (greatest, least, less than 1, between 1
  and 2, equal to a whole, in order); converting units of time, mixed units both ways, adding and subtracting them with
  renaming; word problems, recipes (Metric liter and kilogram, US cup, each with its own numbers, amounts in simplest
  form) and equations for stories (n the unknown). Time has no Metric/US versions (the same in both). Intros use
  sevenths and ninths and write "times" in words; their times use amounts the questions never reach. Each chapter's set
  1 starts at another place of the seed. "Which product is the greatest?" was a Grade 3 kind for the repeat test: it is
  "Which fraction product is ...". Pictures: `fline` takes `step` (each hop that many parts); `shares` takes `plain`
  (no letters under equal groups); picture answers of "Which model shows k × a/n?" are one wide strip with each group
  in its own color (k ≤ 3): stacked strips were too small at 844x390. Seen at 390x844, 360x640 and 844x390.
- **Grade 4 Topic 11 "Represent and Interpret Data on Line Plots" (M9, 17 Dec 2026), 6 chapters, 11.1.1 to 11.4.2,
  none created (11.4.2 has the same title as 11.1.2, the owner's hidden word being "multi-step"):** one file,
  `src/math/g4/t11.ts`; `checkT11` in `test/math-g4.test.ts` works every answer out again in eighths from the line plot's
  columns or the data list (and checks a picture made from a list against the list). Grade 2 reads whole-number line
  plots and Grade 3 Topic 12 reads line plots in halves and fourths; Topic 11 is Common Core 4.MD.B.4: line plots in
  eighths (marks named in simplest form), lengths and weights; reading them (how many at, more than, between, the most
  common, the difference of the extremes); multi-step problems (a column's total, two columns, column totals compared,
  each one cut or grown, how much less than a whole number, the 2 longest, all the X's, a column against the longest,
  two groups compared); making line plots from lists (X's over a mark, a rubbed-out column, how far apart the marks can
  be, how many marks, the tallest column, a missing X); a plot made from a list, new data added; critiquing claims
  ("Yes" or "No, it is ...": "more than" counted with the mark, marks counted for spaces, one of a column, the longest
  taken for the most common, an X on the wrong mark). Every chapter has units: Metric (meters, kilograms) and US
  (inches, pounds), each with its own numbers; each chapter and each US version reads the seed with its own stride
  (skipping a few numbers was not enough: plot retries brought the same numbers back). Amount answers are numbers only;
  the question names the unit or ends "..., in kilograms?". Introductions use whole numbers from 6 on and no
  introduction's mixed number may be an answer. Pictures: `flplot` takes eighths (q = 8), `w` (the unit's word, written
  under the right end of the line so the plot stays narrow) and `of` (weights or lengths). The quiz screen keeps a
  mixed number on one line (`qz-nb`, every grade): "3 1/4" was split across lines at 360x640. Picture questions with a
  list have 6 to 8 values. Seen at 390x844, 360x640 and 844x390.
- **Grade 4 Topic 12 "Understand and Compare Decimals" (M9, 17 Dec 2026), 17 chapters, 12.1.1 to 12.6.2, none
  created:** one file, `src/math/g4/t12.ts`; `checkT12` in `test/math-g4.test.ts` works every answer out again from the
  question's numbers and its picture (decimals in hundredths, money in cents, fractions and sums as values; money stories
  by their sentences). Grade 3 writes fractions as "k/n" and Grade 4 Topic 8 shows tenths as hundredths; money stopped at
  whole dollars. Topic 12 is Common Core 4.NF.C.5-7 and 4.MD.A.2: decimals for tenths and hundredths from models (one
  square a whole, cut into 10 strips or 100 small squares; whole squares, a zero in the tenths place, the part not
  shaded, which model shows a decimal), fractions and mixed numbers with 10 and 100 written as decimals and back;
  decimal number lines (tenths, hundredths, lines that do not start at a whole, 20 hundredths across a whole, steps of
  0.02, 0.05, 0.2 and 0.25, the step itself, halfway, how many hundredths apart); fractions placed on decimal lines
  (60/100 on a line of tenths); comparing with models, place by place, on lines and with money, written with >, < or =
  (only one true comparison among four, the greatest digit for a box, order of three, between); adding tenths and
  hundredths (renamed, past 1 as a mixed number, mixed numbers, a painted-part story as a decimal) and which expression
  has a sum (tenths added as hundredths, one tenth off, the blank in either place); money stories that add and subtract,
  change, price or amount paid (bills of $5, $10, $20, $100, two bills), price lists (`table` with `money`: prices in
  cents written $4.05), multi-step money problems. Money is the only unit (dollars and cents), so no chapter has a
  Metric and US version. Wrong answers are the slips: tenths read as hundredths, the zero left out, the part not shaded,
  a tick off, counted from the other end, 0.7 taken as less than 0.62, the bottom numbers added, the regrouped dollar
  forgotten, the smaller digit taken from the larger, a step left out. Introductions write "plus" and "minus" in words
  and no decimal, fraction or price of a chapter's introduction may be one of its answers. New pictures in
  `src/render/art-frac.ts`: `dgrid` (decimal models, `labs` A and B for two models compared) and `dline` (a decimal
  number line in hundredths: `a`, `b`, `by`, `labs`, `pts`, `dot`, `ask`; ticks of wholes and tenths taller, at most
  20 spaces, kept narrow so its numbers stay readable on a phone). Answers to "who has more" read "Lea, $0.23" so they
  stay on one line at 360x640. Seen at 390x844, 360x640 and 844x390.
- **Grade 4 Topic 13 "Measurement: Find Equivalence in Units of Measure" (M9, 17 Dec 2026), 19 chapters, 13.1.1 to
  13.7.3, none created:** one file, `src/math/g4/t13.ts`; the "Also consider" items are 13.1.2, 13.2.2, 13.3.2, 13.3.3,
  13.4.3 and 13.5.4. `checkT13` in `test/math-g4.test.ts` works every answer out again in both systems from its own
  table of unit sizes (amounts such as "4 feet 7 inches" read back into inches), the conversion table, the rectangle's
  label or its own list of things and their estimates. Grade 2 chooses inches, feet, yards, centimeters or meters;
  Grade 3 Topic 14 converts 2 to 9 whole liters or kilograms and estimates with its own things; Topic 13 goes further
  (Common Core 4.MD.A.1-3): every unit of each system (km, m, cm, mm; L, mL; kg, g; mi, yd, ft, in.; gal, qt, pt, c,
  fl oz; T, lb, oz), bigger units into smaller ones (liters and kilograms from 10), mixed amounts both ways, back into
  the bigger unit, how many more to make a bigger unit, two steps (km to cm, mi to in.), the greatest or least of four
  amounts written in different units, which comparison is true, differences; conversion tables (a missing number on
  either side, past the table, the rule as "× 12" against "+ 11", "× 10" and "÷ 12", a mixed amount, rows that skip, a
  wrong number); the right unit (of the right kind, the one an estimate's number fits, the best estimate, which thing
  an amount fits; units too close to judge, such as pints and quarts, are never offered together); missing sides of
  rectangles from an area (÷ a 1-digit side, areas to 2,250) or a perimeter, a square's side, area to perimeter and
  perimeter to area, stories with borders and a rectangle of the same area; multi-step stories in one unit; fractions
  of a unit (3/4 of a meter in centimeters, equal pieces, mixed numbers added and subtracted with renaming, compared
  with a smaller unit, recipes); conversions in stories (adding and subtracting mixed amounts with regrouping, glasses
  filled, what is left, who ran farther, equal pieces). **Metric and US:** every chapter has both versions; a chapter
  whose title names one system ("customary" or "metric") keeps its title, and its other version practices the same
  skill in the other system, as Grade 2's twin chapters do (13.1.1 Metric converts km, m, cm and mm; 13.4.1 US
  converts mi, yd, ft and in.). No new picture kind: `table` (comma form, upright) and `peri`; no screenshots needed.
  Fractions in the questions are in simplest form; sums and differences of mixed numbers keep their bottom number.
- **Grade 4 Topic 14 "Algebra: Generate and Analyze Patterns" (M9, 17 Dec 2026), 10 chapters, 14.1.1 to 14.4.1**
  (owner's list, 4 lessons; "also consider" items made chapters 14.1.2, 14.1.3, 14.2.2, 14.3.2-14.3.4). Grades 2 and 3
  continue counting patterns within 1,000 and fill add and subtract In/Out tables; Grade 4 Topic 5 fills "divide by 1
  digit" tables; no grade below makes shape patterns. Topic 14 goes further (Common Core 4.OA.C.5, with 4.NBT.B.4-6):
  number patterns to ten thousands from a rule (the blank next, in the middle or first, the 8th to 12th number);
  features the rule does not say, as one-line statements ("It goes up 15 each time.", "They go odd, even, odd, even.",
  "Ones digits: 5, 0, 5, 0, …", "All are multiples of 5.", the nth number, a number in the pattern), "which is true" and
  "which is NOT true", for a pattern shown and for a rule only, and which number will be in the pattern; × and ÷ tables
  (× 1 and 2 digits, ÷ 10, 100, tens, 25 and 50; an Out, an In, the rule); tables with all four operations (an Out, an
  In, the one rule that fits every column when the first column also fits a trap rule, the wrong Out); repeating shape
  patterns with cores of 2 to 4 shapes (the next, the 13th to 120th by dividing by the core's length, how many of one
  shape in the first N), making a pattern (the right row, the core, how many of a shape, a whole number of cores),
  shapes that turn by quarter turns and shape and color on cores of their own, gaps to complete (one, first, two in
  order); growing tile patterns (Step 4, Step 8-15, Step 20-60, how many more from one step to another, which step has
  N squares). No units. New picture kind `prow` (`src/render/art-pat.ts`): a row of shapes, numbers or red question
  boxes with places under them and "…", wrapping (`per`); answers are its shape pictures (`flat`) or short rows; `io`
  gained op "×" (commas, "multiply by ___"). Seen at 390x844, 360x640 and 844x390: statement answers kept to one line
  and the 14.1.2 pattern written in the question (two-line answers were cut sideways), core answers drawn, not listed.
- **Grade 4 Topic 15 "Geometric Measurement: Understand Concepts of Angles and Angle Measurement" (M9, 17 Dec 2026),
  12 chapters, 15.1.1 to 15.6.1** (owner's list, 6 lessons, none created). `checkT15` in `test/math-g4.test.ts` works
  every answer out again from the question and the picture (points on the figure, the fan's ray directions and labels,
  the protractor's rays, marks and points, the circle's parts). Grade 3 Topic 17 already names points, lines, rays,
  segments and angles, sorts acute, right, obtuse and straight angles (degrees in fives, clock hands on the hour) and
  finds 1/n or k/n of a turn with n to 12. Topic 15 goes further (Common Core 4.G.A.1, 4.MD.C.5-7): other names for one
  line or ray, how many segments, rays and angles points or rays make, the largest angle by its letters; kinds from three
  letters, from a straight angle or a full turn split into parts, clock hands at :20, :30 and :40, true sentences about
  angles; k/360, simplest form, minutes as 60ths; measures from fractions (n to 90), the minute hand, compared or left
  over; unit angles (counted on circles of 12 to 24 parts, the hard ones by the parts not shaded), how many in an angle,
  a circle dial read from 0 or between two rays; estimates against 45°, 90°, 135° and 180°; both protractor scales (a
  ray on 0 at the right or the left, neither on 0, three named rays), drawing (the point from the red ray, the next step,
  the wrong scale, a first ray not on 0); adjacent angles (a whole, a straight line, a right angle, a full turn), word
  problems and equations with x. **Metric and US:** only 15.6.1 "Choose the appropriate measuring tool" has units
  (centimeter ruler, meter stick, kilograms, milliliters, Celsius; inch ruler, yardstick, pounds, cups, Fahrenheit); the
  angle chapters use degrees only. New picture kinds in `src/render/art-lines.ts`: `prot` (a half protractor with two
  scales, written every 20° so the numbers stay large on a 360x640 phone, long marks every 10° and short ones every 5°;
  `full`: a circle dial written every 30°; numbers with a light halo over the rays) and `afan` (rays from one vertex,
  each angle's measure, x or a red question mark; `full` for a full turn). Seen at 390x844, 360x640 and 844x390:
  labels every 10° ran together, a 36-part circle was too dense to count and 4-line questions shrank the pictures, so
  the questions were shortened ("How many degrees is the ? angle?") and improper fraction distractors removed.
- **Grade 4 Topic 16 "Lines, Angles, and Shapes" (M9, 17 Dec 2026), 14 chapters, 16.1.1 to 16.6.2** (owner's list,
  6 lessons, none created). `checkT16` in `test/math-g4.test.ts` works every answer out again from the question and the
  picture (grid points: parallel by cross product 0, perpendicular by dot product 0, angle kinds and side lengths from the
  corners, lines of symmetry by reflecting the shape's edges over every line through its center). Grade 3 Topic 15
  already sorts quadrilaterals (parallelogram, rectangle, rhombus, square, trapezoid) on the grid; Topic 16 goes further
  (Common Core 4.G.A.1-3): parallel, perpendicular and intersecting lines and segments on a dot grid (pairs counted,
  deduced from sentences about which lines are parallel or perpendicular), triangles by angles and by sides (lengths written; the third side from the
  perimeter), both words at once, every name that fits a quadrilateral, sides, angles and parallel pairs, lines of symmetry
  (which dashed line is one, how many, which half finishes a shape), and critique reasoning (what is wrong with a claim,
  what a shape must be, same perimeter with different areas and the reverse, doubled sides). An equilateral triangle is
  never offered as the wrong answer for "isosceles". **Metric and US:** only 16.2.2 (cm / in.) and 16.6.2 (meters /
  feet). New picture marks: `lines` gains `grid` (a 180-high dot grid, lines run to the card's edges) and `rts` (more
  right-angle marks); a geo shape gains `names` (letters outside its corners) and `axes` (red dashed lines with a white
  halo); Grade 3's `PG15` and `KITE15` are exported for the quadrilaterals (Grade 3 output unchanged). Seen at 390x844,
  360x640 and 844x390: lines, letters and dashed axes are clear; the side lengths in 16.2.2's option triangles are small
  but readable. The rules check found two Grade 3 question texts again, reworded ("Which name is wrong for this
  quadrilateral?", "Of the 4 angles of this quadrilateral, how many are right angles?"); numbers of 4 or more digits in
  16.6.2 now get commas.
- **Grade 4 Topic 17 "Step-Up to Grade 5" (M9, 17 Dec 2026), 16 chapters, 17.1.1 to 17.10.1** (owner's list, 10
  lessons, none created). One file, `src/math/g4/t17.ts`; `checkT17` in `test/math-g4.test.ts` works every answer out
  again from the question's decimals, fractions and words and from the picture (decimal squares: blue, orange and
  crossed-out parts; strips: the two fractions and both renamed in the least common parts; wholes cut into unit
  fractions; the cubes of a box). Grade 4 Topic 12 stops at hundredths and Topics 8-10 add only like fractions and
  multiply k × a/n; Topic 17 starts Grade 5 (Common Core 5.NBT.A.3, 5.NBT.B.7, 5.NF.A.1-2, 5.NF.B.4a, 5.NF.B.7b-c,
  5.MD.C.3-5): decimals to thousandths in standard, expanded (also digit × place) and word form, the value of a digit;
  equivalent decimals (zeros at the end, "NOT equal", thousandths in a blank, a claim that 0.50 > 0.5); comparing and
  ordering to thousandths (the longer decimal is not always greater, the greatest digit for a box, between); adding and
  subtracting with decimal squares (orange added parts, crossed-out parts, past a whole, from whole numbers, model A −
  B) and with the points lined up (missing addend, two steps left to right); estimating a whole number times a decimal
  (nearest whole and nearest ten, prices, greater or less than the estimate and why, two items); the least common
  denominator of two or three fractions, renaming with it, which pair has a given one; adding and subtracting unlike
  fractions with strips (the last strip in the least common parts; sums past 1; 1 r/m minus a fraction; how many parts
  to cross out), then without models in simplest form (mixed numbers, renaming a whole, stories); a fraction of a whole
  number (a/b × q, mixed-number products, stories, a missing factor); a whole number divided by a unit fraction (area
  models of wholes cut into parts, one whole, stories, a missing dividend, checking by multiplying); volume of boxes.
  **Metric and US:** only 17.10.1 (centimeters and cubic centimeters / inches and cubic inches, each with its own
  numbers). Strip-model sums are written in the common parts (not simplified), the other fraction answers in simplest
  form. Introductions write the operations in words. New picture marks: `dgrid` takes `k2` (the next parts in orange)
  and `x` (the last shaded parts crossed out); cubes use Grade 1's `build`. Seen at 390x844, 360x640 and 844x390:
  picture answers made of strips or of several wholes were too small in landscape, so 17.7.1 asks how many parts to
  cross out and 17.9.1 shows one whole instead. `tools/math/dev/probe.ts` no longer reads "+ 0.1" as a zero term.
- **Grade 4 end-of-grade checks (owner, 17 Dec 2026: "Run grade checks"):** Grade 4 is complete (Topics 1-17).
  `MATH_ALL=1` unit tests: 33 files, 244 tests passed, rules log empty. Browser checks: 35 of 35 passed after one change
  to `tools/browser/screens.mjs`: the "quizzes-low" screen (the grade below a 10-year-old's Grade 5) waited for "Coming
  soon", which no grade shows now that Grade 4 has chapters; it now waits for the Grade 4 page and its Topics. Merged to
  main on 17 Dec 2026 (owner: "Merge Grade 4 to main so every visitor can play it"), pull request #79.
- **Grade 5 set up, and Grade 5 Topic 1 "Understanding Place Value" (M9, 17 Dec 2026), 22 chapters, 1.1.1 to
  1.7.1, 21 of them new** (owner's list, 7 lessons; the sample chapter 1.1.3 kept as it is, not in `G5` and never
  written by `tools/math/make-gk.mjs`). Set-up: `src/math/g5.ts` (`G5`), `src/math/g5/shared.ts`, `g5` in `CODE` of
  `src/math/course.ts`, the Grade 5 chapters in `data/math/course.json` with their files (topic and Lesson 1-1 names now
  as in the owner's list), make-gk, `tools/math/dev/all.ts`, the probe's big-number limit (1e11), `test/math-place.test.ts`
  (Grade 5 asks mostly decimals, so its seeds go on until it has 3,000 whole-number questions), the Grade 5 count line in
  `test/math-quiz.test.ts`, and `test/math-g5.test.ts` with `checkT1` in `test/g5/check01.ts` (it reads numbers, words,
  powers of ten and pictures on its own and works every answer out again; `G5_TOPIC`, `G5_RUNS`, `MATH_ALL`). One file,
  `src/math/g5/t01.ts`, 126 generators. It goes past Grade 4 Topic 17 (Common Core 5.NBT.A.1-4): powers of ten up to
  10¹² (standard form, words, exponents, × and ÷ by 10, "how many times as great"), whole numbers to billions (expanded
  form with digit × place and exponents, values and places, 10,000 times, regrouped places such as 19 hundred thousands,
  words and dollar amounts), fractions with bottoms 25, 50, 250, 500 as decimals (batting averages), the 10-times and
  1/10 relationship between decimal places, decimals read from grids, number lines in thousandths and a place-value
  chart, models of decimals and fractions (simplest form, who is right), decimals in words with three-digit wholes,
  expanded form with fractions and regrouped parts (14 hundredths), equivalent decimals (three names for a number,
  boards that show three places), comparing and ordering with fractions mixed in, the least or greatest number with
  three places, rounding to whole numbers, tenths and hundredths (regrouping past 9, the least and greatest number that
  rounds to a value, which could be the exact time), word problems (races, scores, batting averages, prices), and
  decimal patterns (next, missing, rule, the nth number, prices that go up). No measurement unit except seconds and
  dollars, so no US version. New picture mark: `dline` takes `th` (numbers in thousandths, the tenths the tallest
  ticks, the hundredths the middle ones). Seen at 390x844, 360x640 and 844x390: the place-value chart was too small in
  its row layout, so it uses the two-column layout; the question mark stays 2 or more steps away from a label.
  `test/math-play.test.ts`: a 10-year-old who finished the sample chapter is now offered 1.1.1, 1.1.2, 1.1.4 and 1.2.1
  (Grade 5 has its questions), no longer the sample's lesson again.
- **Grade 5 Topic 2 "Use Models and Strategies to Add and Subtract Decimals" (M9, 18 Dec 2026), 15 chapters, 2.1.1
  to 2.6.1** (owner's list, 6 lessons; "Also consider" items 2.1.3, 2.2.2 and 2.5.4 are chapters; none created). One
  file, `src/math/g5/t02.ts`, 90 generators; `checkT2` in `test/g5/check02.ts` works every answer out again from the
  question's numbers, expressions, blanks, boxes and the decimal squares. It goes past Grade 4 Topic 17 (Common Core
  5.NBT.B.7, 5.NBT.A.4): the Commutative and Associative Properties with three and four decimals (pairs that make
  wholes, naming the property, a missing addend, true equations, whole numbers mixed in, checking a wrong sum),
  compensation (adding, subtracting, keeping a sum or a difference, which expression is the same), estimates by
  rounding to wholes and tenths (three addends, sums in the hundreds, is an answer reasonable, prices to the nearest
  dollar) and with benchmarks (quarters, halves; which sum is about a number), decimal squares of up to three wholes
  (blue plus orange, which addition, how many more hundredths to shade, regrouped tenths and hundredths, a third
  number; crossed-out parts, which subtraction, regrouping a tenth or a whole, how many to cross out, two steps; each
  square as $1), adding and subtracting to thousandths and in the hundreds, three numbers, which mistake (points not
  lined up, no regrouping, the smaller digit from the larger, the wrong operation), decimals with a given sum or
  difference (pairs, three numbers, the closest pair, which could be a time), missing numbers and digits in addition
  and subtraction sentences (both sides equal, a sum on the right), mixed addition and subtraction with parentheses,
  and word problems (money, scores, race times). 2.6.1 has distance, weight and liquid volume: Metric (kilometers,
  kilograms, liters) and US (miles, pounds, gallons), each with its own numbers. No new picture kind (the decimal
  squares of Grade 4 Topic 17, more squares), so no screenshots.
- **Grade 5 Topic 3 "Fluently Multiply Multi-Digit Whole Numbers" (M9, 18 Dec 2026), 17 chapters, 3.1.1 to 3.9.2**
  (owner's list, 9 lessons; the "Also consider" items 3.1.2 and 3.1.3 are chapters; Lesson 3-6 "Multiply Whole Numbers
  with Zeros" lists no chapter, so 3.6.1 "Multiply whole numbers with zeros" was created). One file,
  `src/math/g5/t03.ts`, 102 generators; `checkT3` in `test/g5/check03.ts` works every answer out again from the
  question's numbers, expressions, blanks, boxes, stories (with its own estimate rule) and the area model. It goes past
  Grade 4 Topics 3 and 4 (Common Core 5.NBT.B.5, 5.NBT.A.2, 5.OA.A.1): patterns to ten and hundred thousands with both
  factors growing and with exponents, the zeros of a basic fact, missing factors, numbers that end in zeros (25 × 4 =
  100 too), which product is the same, checking a product; estimates of three- and four-digit by two-digit numbers
  (greatest place, between which two products, more or less, compatible numbers with 25s, enough or not, how many more,
  money left); five- and six-digit numbers times one digit (a zero inside, a box, which mistake, a factor split);
  area models read backward (two hidden parts, hidden top and side, a top from the product, a wrong part, how much
  greater); partial products (which four, the missing one, the multiplication they come from, a wrong one, the
  Distributive Property); the standard algorithm with two-, three- and four-digit numbers (rows, two boxes, one more
  group, which mistake), zeros inside a factor, the missing steps (a row, the product, the factor, the regrouped
  digit); word problems with Grade 5's own sentences (stadium, factory, orchard, printer, school orders, trucks,
  theater, stores, libraries, budgets) and which answer is reasonable by an estimate (which answer, yes or no, whose
  answer; one and two steps). The wrong answers are the slips: a zero lost or added, the fact's zero lost, regrouped
  digits not added or added before multiplying, the tens row without its zero, one row only, the inner 0 left out,
  rounding the wrong way, a step left out. No measurement units (counts and money), so no Metric and US versions. No
  new picture kind (Grade 4's split area model), so no screenshots. Introductions write the operations in words; no
  whole number of 100 or more in an introduction is an answer (`banW`).
- **Grade 5 Topic 4 "Use Models and Strategies to Multiply Decimals" (M9, 22 Dec 2026), 19 chapters, 4.1.1 to 4.9.2**
  (owner's list, 9 lessons; the "Also consider" items 4.3.2, 4.4.4 and 4.8.2 are chapters; none created). One file,
  `src/math/g5/t04.ts`, 114 generators; decimals are kept as [digits, places], so every product is exact. `checkT4` in
  `test/g5/check04.ts` works every answer out again from the question's expressions, blanks, boxes, mistakes, estimates,
  stories and pictures. Grade 4 multiplies no decimal, so it goes past Grade 4 and Grade 5 Topic 1 (Common Core
  5.NBT.A.2, 5.NBT.B.7, on to thousandths): decimals times 10, 100, 1,000 and 10ⁿ (10³ is not 10 × 3, zeros written
  after the digits, which mistake, a missing factor or power, two products added), estimates (rounding to wholes and
  tens, between which two products, more or less than the exact product, which product is reasonable), decimal squares
  and blocks (groups of hundredths, tenths read as wholes, how many groups), area models read backward (a hidden part,
  a hidden top, a wrong part; a two-digit number times a decimal, then two decimals), the standard algorithm with one-,
  two- and three-digit factors (a missing digit, which mistake: regrouping, the tens row's zero, one row, the point),
  the Distributive Property (split, compensate, three parts), grids (tenths times tenths, the green overlap, a factor
  greater than 1 on two squares), two decimals to hundredths and thousandths (cross parts left out, places counted, the
  Associative Property with friendly pairs), where the point goes (from a whole-number product, by an estimate, greater
  or less than a factor), money (cents regrouped into dollars) and word problems (one and more steps, times as many,
  how much more, change, savings, packs, hours and pay, a budget). 4.4.3 has distance, weight and liquid volume: Metric
  (kilometers, kilograms, liters) and US (miles, pounds, gallons), each with its own numbers; the rest is money, hours
  and counts. Mistakes in decimal answers are placed on both sides of the answer as `numQ` does (rule 11); estimate
  questions keep only their far-off mistakes. New picture kind `mgrid` (`src/render/art-frac.ts`): squares of 100,
  `a` tenths across in blue, `b` tenths down in yellow, the overlap green and outlined; seen at 390x844, 360x640 and
  844x390. One estimate sentence was reworded because Grade 4 had the same one (`repeatsBelow`). Introductions write
  the operations in words; no decimal and no whole number of 100 or more in an introduction is an answer.
- **Grade 5 Topic 5 "Use Models and Strategies to Divide Whole Numbers" (M9, 22 Dec 2026), 15 chapters, 5.1.1 to 5.8.2**
  (owner's list, 8 lessons; the "Also consider" items 5.2.2, 5.7.2 and 5.8.2 are chapters; none created; the owner's
  picture of Lesson 5-7 ends right after 5.7.2). One file, `src/math/g5/t05.ts`, 90 generators; `checkT5` in
  `test/g5/check05.ts` works every answer out again from the question's divisions, blanks, trial quotients, estimates
  (its own search for the closest basic fact), stories and area model. Grade 4 Topic 5 divides by one digit only; here
  every divisor has two digits (Common Core 5.NBT.B.6, 5.NBT.A.2): patterns (the dividend, the divisor or both 10 times
  as great, exponents, a missing dividend or divisor), numbers ending in zeros (the same quotient, a fact with its own
  zero, divisors such as 25), estimates (compatible numbers, how many digits, between which tens, more or less than the
  estimate, which answer is reasonable, enough or not, the difference of two estimates), area models (a missing top,
  part or side, three parts, how to split, the quotient with its remainder), partial quotients (what is left, the
  greatest first one, a child who stopped too early), sharing (tens left to trade, the check, the missing dividend),
  what the remainder means (one more, left over, how many more fill the last one), 4-digit dividends (the place of the
  first digit, a 0 inside, the missing divisor), adjusting a trial quotient (too big, too small, right, a remainder that
  is too big), missing numbers (two divisions with the same quotient, 80 − ___), numbers chosen for a quotient (pairs,
  a list, a quotient with a remainder, between two tens, the greatest), and stories with a number that is not needed,
  money spent first, repacking, and times as many in two steps (together, how many more, the total split into parts).
  Remainders are at least 4 and at least 4 less than the divisor, so no wrong option is 0; the mistakes of an estimate
  are all more than a quarter away from it. Counts, money, days, hours and minutes only: no Metric and US versions. No
  new picture kind (the division area model of Grade 4 with a two-digit side). Introductions write the operations in
  words; no whole number of 100 or more in an introduction is an answer.
- **Grade 5 Topic 6 "Use Models and Strategies to Divide Decimals" (M9, 22 Dec 2026), 13 chapters, 6.1.1 to 6.6.1**
  (owner's list, 6 lessons; the "Also consider" item 6.1.4 is a chapter; none created). One file, `src/math/g5/t06.ts`,
  78 generators; the decimal helpers of Topic 4 (`[digits, places]`, exact) are now exported from `t04.ts`. `checkT6` in
  `test/g5/check06.ts` works every answer out again from the question's divisions, blanks, patterns, mistakes, blocks,
  estimates (its own search for the closest basic fact), stories and pictures. Grade 4 divides no decimal and Topic 5
  has whole quotients with remainders, so it goes past both (Common Core 5.NBT.A.2, 5.NBT.B.7, on to thousandths):
  dividing by 10ⁿ (how the point moves, an equal division with a smaller exponent, times 10ⁿ then divided by 10ᵐ, two
  quotients added), patterns (the dividend, the divisor or both change), missing numbers, dividing by 100 as times 0.01,
  the price of one in a pack, estimates (compatible numbers, between which whole numbers, less than 1, where the point
  goes, a decimal divisor), area models read backward (a missing top, part or side, the dividend, how to split), blocks
  (flats traded for rods, rods left traded for small cubes), whole numbers with a decimal quotient (the remainder is
  divided too, not written after the point), two-digit divisors (a 0 in the tenths place, two equal divisions), decimal
  divisors (both numbers in hundredths, both times 10 or 100, a quotient greater than the dividend) and word problems
  (a decimal amount in each part, per hour, the cheaper shop, what is left shared). "Without adding zeros" (6.4.3,
  6.5.2): the dividend already has every place the quotient needs; zeros are added in 6.4.2 only. 6.6.1 has length,
  distance and liquid volume: Metric (meters, kilometers, liters) and US (feet, miles, quarts, gallons), each with its
  own numbers; the rest is money, counts and hours. No new picture kind, so no screenshots. Introductions write the
  operations in words; no decimal and no whole number of 100 or more in an introduction is an answer. The long check
  takes a Lesson, not a chapter: `G5_TOPIC=6.1` (a chapter id there matches nothing and passes empty).
- **Grade 5 Topic 7 "Use Equivalent Fractions to Add and Subtract Fractions" (M9, 22 Dec 2026), 22 chapters, 7.1.1 to
  7.12.3** (owner's list, 12 lessons, none created; the "Also consider" items are 7.5.4, 7.11.3, 7.12.2 and 7.12.3). One
  file, `src/math/g5/t07.ts`, 132 question types; `test/g5/check07.ts` works every answer out again from the question's
  fractions, expressions, blanks, strips and stories (its own table of what each story asks) and checks that "simplest
  form" is so. Grade 4 Topic 17 finds the least common denominator of pairs to 18 and adds or subtracts two unlike
  fractions, so Topic 7 goes on (Common Core 5.NF.A.1-2): benchmarks 0, 1/2 and 1 for sums and differences and to show
  that an answer is wrong; equal fractions through the simplest form and with two blanks; common denominators to 90
  (another common one, a missing denominator, work to check); strips read back into an addition or subtraction, the
  missing or white part, three colors, 1 r/m with parts crossed out; renaming with the LCD as its own step; what a child
  did (added the denominators, did not rename the numerators ...); missing numbers in every place; + and − signs to
  find; three and four fractions, parentheses; mixed numbers estimated, added and subtracted with renaming; equations
  with n for stories; one-, two- and three-step stories. Every number answer is in simplest form. Shared by all: `calc`
  (question, terms with signs) makes the answer, the worked steps and the slips. **Metric and US:** 7.11.2, 7.12.2 and
  7.12.3 (kilometers, meters, kilograms, liters / miles, yards, pounds, gallons, cups), each with its own numbers; the
  rest is hours, parts of a whole and counts. Introductions use elevenths, thirteenths and their multiples. No new
  picture kind. Seen at 360x640 and 844x390: **answers over 31 letters are cut on a phone held sideways** (844x390, two
  lines in a one-line button), so Topic 7 has none (tested); older chapters of Grades 1 to 5 still have some
  (done since: no answer is cut any more, see "Cut-off answers" below). The
  chapters' strides through the seed start again at 1 (large strides made these question makers slow). `probe.ts`
  allows 0 as a term in 7.1.1, where it is a benchmark. The long check in four parallel parts by Lesson takes about 3
  minutes.
- **Grade 5 Topic 8 "Apply Understanding of Multiplication to Multiply Fractions" (M9, 22 Dec 2026), 30 chapters, 8.1.1
  to 8.9.2** (owner's list, 9 lessons, none created; the owner confirmed that Lesson 8-6 ends with 8.6.3). One file, `src/math/g5/t08.ts`, 180 question types; `test/g5/check08.ts` measures every
  number line, strip, array and area model and works every answer out again from the words, blanks and expressions (its
  own table for tasks and stories), checks that "simplest form" is so, and that a mistake is never right too. Grade 4
  Topic 10 multiplies a whole number by a fraction and Topic 17 starts a/b × q, so Topic 8 goes on (Common Core
  5.NF.B.4a-b, 5a-b, 6): multiples in simplest form past 1; the same product with other hops; fractions of an array, of a
  number and of a line; common factors before multiplying; what a child did; two and three fractions; missing numbers in
  every place; tiles, areas, missing sides and perimeters; mixed numbers estimated, in four parts of an area model, as
  fractions greater than 1, in rows and hops; a product compared with a factor without multiplying, with the reason;
  one-, two- and three-step stories. Answers are in simplest form unless a fraction greater than 1 is asked for. **Metric
  and US:** 8.3.3, 8.5.2, 8.6.2, 8.9.1 and 8.9.2 (kilometers, meters, kilograms, liters / miles, yards, pounds, quarts,
  gallons, cups), each with its own numbers. **New picture kinds** in `src/render/art-frac.ts`: `fgrid` (a fraction or
  mixed number by another on unit squares: overlap in green, plain, four colored parts, or a bare rectangle with a
  side "?") and `farr` (counters in equal rows, some rows blue), seen at 390x844, 360x640 and 844x390. In 8.7.5 the
  wholes are flat boxes, not squares, so that the small parts stay wide enough to count on a phone. No answer is over 31
  letters.
- **Grade 5 Topic 9 "Apply Understanding of Division to Divide Fractions" (M9, 22 Dec 2026), 13 chapters, 9.1.1 to
  9.8.1** (owner's list, 8 lessons, none created). One file, `src/math/g5/t09.ts`, 78 question types (it uses the
  fraction helpers exported from `t08.ts`); `test/g5/check09.ts` works every answer out again from the words, expressions,
  blanks and pictures, with its own tables of what each story asks and which expression belongs to it. Grade 4 Topic 17
  divides a whole number to 12 by a unit fraction (rectangles, one-step stories), so Topic 9 goes on (Common Core
  5.NF.B.3, 7a-c): a ÷ b as a fraction or a mixed number (shares, the number of people from one share, two groups
  compared, missing numbers, between which whole numbers); whole ÷ unit fraction on number lines and on squares cut into
  columns and rows, numbers to 40, the unknown in every place, two quotients in one expression, equal quotients; unit
  fraction ÷ whole number on a column, a strip and a number line, then with numbers only; both kinds side by side, where
  the usual mistake is to swap them (8 ÷ 1/9 and 1/9 ÷ 8); areas with a missing side; stories with one and two steps;
  the right operation out of four for the same two numbers. Only unit fractions are divided or are divisors, as the
  standard says. **Metric and US:** 9.1.1, 9.2.2, 9.7.1 and 9.8.1 (kilometers, meters, kilograms, liters / miles, yards,
  pounds, quarts), each with its own numbers. No new picture kind; hops that end at a point A are new together, seen at
  390x844, 360x640 and 844x390. No answer is over 31 letters, and 0 is never an option.
- **Grade 5 Topic 10 "Represent and Interpret Data" (M9, 22 Dec 2026), 7 chapters, 10.1.1 to 10.4.1** (owner's list, 4
  lessons, none created). One file, `src/math/g5/t10.ts`; `test/g5/check10.ts` works every answer out again from the X's,
  the table or the list, and checks every worked sum in the corrections. Grade 4 Topic 11 reads and makes line plots in
  eighths, so Topic 10 goes on (Common Core 5.MD.B.2): line plots of whole numbers where each X is a group of things
  (how many things in all, "at least" and "at most", a fraction of the groups, equal shares, one more group); line plots
  in eighths and sixths from lists that mix 3/4 and 6/8, marks for unlike denominators, an X worked out first; all four
  operations on what a line plot shows (parts of 1/8, a fraction of a column, the equal share, prices); which mistake
  someone made; frequency tables, new in the course (one step, more steps, made from lists, groups such as 20–29).
  **Metric and US:** 10.2.1, 10.3.1 and 10.4.1 (meters, liters, kilograms / yards, quarts, pounds). Pictures: `freq` (a
  frequency table with narrow columns, `src/render/art-data.ts`) is new, and `flplot` has `flat` (low, greater numbers,
  the unit beside the arrow) because long questions made the plot too small; seen at 390x844, 360x640 and 844x390. Fixed
  with it: an unused line in `test/g5/check02.ts` (Topic 2) made `tsc`, and so `npm run build`, fail.
- **Grade 5 Topic 11 "Understand Volume Concepts" (M9, 22 Dec 2026), 9 chapters, 11.1.1 to 11.5.1** (owner's list, 5
  lessons, none created). One file, `src/math/g5/t11.ts`; `test/g5/check11.ts` works every answer out again from the
  cubes of the picture, the labels of the prisms or the story's numbers, checks that no column of cubes is hidden, and
  checks every worked sum in the corrections. Grade 4 Topic 17 has one chapter on boxes, so Topic 11 goes on (Common Core
  5.MD.C.3-5): a prism only started (its bottom layer and one column), hidden cubes, the same cubes in other layers;
  irregular figures (layers, copies, cubes to fill a prism, corners or a tunnel taken out); expressions (layers and
  slices, which is NOT the volume, what a part of one counts, a prism made taller or longer); base area × height, a
  missing edge, the edge of a cube, times as long and as tall; compound figures of two or three prisms (whole length
  given, a missing height, a hole); one-step stories (depth of water, area of the bottom, which edges fit a volume);
  multi-step stories (packing, filling, cost, water that rises or is poured over); comparing boxes by volume and edges.
  **Metric and US:** 11.2.2, 11.3.1, 11.4.1, 11.4.2 and 11.5.1 (centimeters, meters / inches, feet); the unit-cube
  chapters have no standard units. Pictures: `prism` (labeled prisms and compound figures, `src/render/art-vol.ts`) is
  new, and `build` has `mid` (bigger cubes in the middle of the card, only used here); seen at 390x844, 360x640 and
  844x390, with question texts shortened so that the pictures stay readable. Answers are 4 or more wherever a question
  has a number answer, so that three smaller wrong numbers above 0 always exist.
- **Grade 5 Topic 12 "Convert Measurements" (M9, 22 Dec 2026), 16 chapters, 12.1.1 to 12.9.1** (owner's list, 9 lessons,
  none created). One file, `src/math/g5/t12.ts`; `test/g5/check12.ts` works every answer out again from its own table of
  unit sizes and the amounts in the question's words, and checks every worked sum in the corrections. Grade 4 Topic 13
  changes bigger units into smaller ones, mixed amounts, tables and fractions below 1, so Topic 12 goes on (Common Core
  5.MD.A.1): small units into bigger ones with larger numbers, three units at once (gallons, quarts, cups), a bigger unit
  opened ("7 feet 4 inches = 6 feet ___ inches"), the step or the expression that changes a unit (powers of ten, × 3 ×
  12), which mistake someone made, an amount between two whole numbers, three amounts in order; mixed numbers and decimals
  of a unit both ways (45 inches = 3 3/4 feet, 95 grams = 0.095 kilograms, 2 feet 6 inches is 2.5 feet, not 2.6), how the
  decimal point moves; time (fractions and tenths of an hour, two steps, days, hours, and minutes); stories with two to
  four steps (cost, laps, panels, loads, recipes, two shops, lamps on a path); precise answers (what a number stands for,
  the first wrong line, how many fit and what is left, how many packs to buy, enough or short by how much).
  **Metric and US:** every chapter but 12.7.1 (time is the same in both); as in Grade 4, a chapter whose title names one
  system keeps its title and its other version practices the same skill in the other system: the fraction chapters use
  fractions of metric units, the decimal chapters decimals of US units (halves, fourths, eighths, tenths). No picture
  kind is used; the longest texts (12.9.1) seen at 390x844, 360x640 and 844x390. Options are 31 letters at most.
- **Grade 5 Topic 13 "Write and Interpret Numerical Expressions" (M9, 22 Dec 2026), 10 chapters, 13.1.1 to 13.4.3**
  (owner's list, 4 lessons, none created; the owner confirmed that Lesson 13-3 has only 13.3.1). One file, `src/math/g5/t13.ts`: every expression is a text
  that `run` works out step by step, the right way or with a real mistake (left to right, parentheses skipped, adding
  first, × before ÷, + before −), so wrong options and corrections follow from it. `test/g5/check13.ts` works every
  answer out again with its own arithmetic and its own tables of words and stories. The first Topic with the order of
  operations itself (Common Core 5.OA.A.1, 5.OA.A.2): values with 4 or 5 numbers, parentheses and brackets, the first
  step, what is left after two steps, a missing number; what someone did wrong, who is right, the first wrong line, how
  far off an answer is; parentheses in other places (which change nothing, make it true, give the greatest or least
  value); words into expressions and back, expressions for stories, what to change in a wrong one, equal forms
  (5 × (8 + 3) and 5 × 8 + 5 × 3); comparing without calculating; multi-step stories, one expression for a story, what a
  part stands for, how it changes with the story; larger numbers, remainders and a number that is not needed.
  No measurement units, no pictures. Short expressions in a question stay on one line (no-break spaces); the longest
  texts seen at 390x844, 360x640 and 844x390.
- **Grade 5 Topic 14 "Graph Points on the Coordinate Plane" (M9, 22 Dec 2026), 6 chapters, 14.1.1 to 14.4.1** (owner's
  list, 4 lessons, none created). One file, `src/math/g5/t14.ts`; `test/g5/check14.ts` works every answer out again from
  the picture's points, table, and lines. No grade below has a coordinate plane (Common Core 5.G.A.1, 5.G.A.2,
  5.OA.B.3): the axes, the origin, coordinates, points on an axis, points told by clues; places on a map (moves, ways,
  trips, the nearest place, halfway); points from ordered pairs, which mistake someone made, a pattern of points, the
  fourth corner of a rectangle, a triangle that slides, perimeter and area from corners; tables of data and their graphs
  (a missing or wrong point, a number read halfway between two marks, the least scale that fits); rules (y = 3 × x + 2)
  forward and backward, the rule that fits every row, two patterns as ordered pairs and how they compare; line graphs
  (what a point tells, the amount for each one, further than the graph, a start above 0, two lines, a rest on a ride).
  **Metric and US:** 14.3.1 and 14.4.1 (centimeters, kilometers, liters, kilograms / inches, miles, gallons, pounds).
  Picture: `plane` (`src/render/art-vol.ts`) is new: a grid with letters, words, lines or a figure, axis names and
  scales, and a table on its left or alone; 6 spaces high with short questions, so that its numbers stay readable; seen
  at 390x844, 360x640 and 844x390.
  Lesson 14-4 is complete with only 14.4.1 (owner, 22 Dec 2026).
- **Grade 5 Topic 15 "Algebra: Analyze Patterns and Relationships" (M9, 22 Dec 2026), 7 chapters, 15.1.1 to 15.4.2**
  (owner's list, 4 lessons; the "Also consider" items 15.3.2 and 15.4.2 are chapters; none created; Lesson 15-4
  is complete with only 15.4.1 and 15.4.2: owner, 22 Dec 2026). One file, `src/math/g5/t15.ts`; `test/g5/check15.ts` works every answer out again from the
  rules, tables, and graphs. Grade 4 has patterns and tables with one operation, Topic 14 rules such as y = 3 × x + 2 and
  what one line tells; here (Common Core 5.OA.B.3): patterns with two-step rules, decimals, and fractions (next, missing,
  the first number backward, which rule, the first number past 1,000); tables for x − 24, x ÷ 3 + 4, 5 × (x + 6), forward
  and backward, stories with an amount left or a fee, a hidden rule, a wrong y; two patterns compared (times, a fraction
  of, more than, a growing difference, the nth numbers, where one catches up, the first number in both); their points on a
  graph (which point, the next, the rule of x or y, a wrong point, far past the graph, what is true of every point); rules
  as lines, also lines that go down, y = x ÷ 2, two lines that meet; rules from tables in stories (what fits every row,
  one, many, backward, a fee paid once, a rule that fits one row only); tables filled from a graph (y, x, between two
  marks, a wrong row, past the graph, when a tank is empty). **Metric and US:** 15.4.2 (liters, kilometers, centimeters,
  kilograms / gallons, miles, inches, pounds). No new picture kind (`plane`); seen at 390x844, 360x640 and 844x390.
- **Grade 5 Topic 16 "Geometric Measurement: Classify Two-Dimensional Figures" (M9, 22 Dec 2026), 10 chapters, 16.1.1 to
  16.4.1** (owner's list, 4 lessons; the "Also consider" items 16.2.4 and 16.2.5 are chapters; none created). One file,
  `src/math/g5/t16.ts`; `test/g5/check16.ts` works every answer out again from the numbers, the words, and the corners of the
  pictures. Grade 4 Topic 16 names triangles and quadrilaterals from pictures and lists every name; here (Common Core
  5.G.B.3, 5.G.B.4, with 5.G.A.2): the third angle from two, the kind from two angles, a sum, or "3 times as large"; sides as
  decimals, fractions, and in two units, perimeters and a fence's cost; equal angles with equal sides; angles of
  parallelograms and quadrilaterals (360°); figures on the coordinate plane (best name, a corner that moves, parallel sides
  by their moves, the missing or wrong corner, a drawing from four ordered pairs); sorting by a rule and by two rings, the
  extra fact that makes a rhombus a square; how many shapes in a box have a name; what cannot be drawn; a tree of names, what
  every kind below must have too, a shape that shows a mistake, groups that share the squares; which fact is enough, when one
  shape is another, the area of a rhombus that is a rectangle. A trapezoid has exactly 1 pair of parallel sides, as in Grades
  3 and 4. **Metric and US:** 16.1.2 (centimeters, meters / inches, feet, yards). New picture kind `tree`
  (`src/render/art-vol.ts`: names in boxes joined by lines, one a red question mark); seen at 390x844, 360x640 and 844x390.
  Two-column answers are 13 letters at most, or they touch the button's edge on a phone.
- **Grade 5 Topic 17 "Step-Up to Grade 6" (M9, 22 Dec 2026), 25 chapters, 17.1.1 to 17.10.2** (owner's list, 10 lessons; the
  "Also consider" items are chapters; none created). Lessons 17-6 to 17-8 (8 chapters) came in a second commit. One file,
  `src/math/g5/t17.ts`; `test/g5/check17.ts` works every answer out again from the numbers, the words, and the pictures.
  It goes on from Topics 9, 14 and 16 (Common Core 6.NS.A.1, 6.NS.C.5-8, 6.EE.A.1, 6.EE.B.5, 6.RP.A.1-3, 6.G.A.1): whole numbers
  and fractions divided both ways, reciprocals; integers on number lines across and upright, opposites, order, stories with
  changes up and down; points, moves and distances on four quadrants; powers, a missing base or exponent; which x makes an
  equation true; ratios (part to part, part to all, simplest form, equal ratios), tape diagrams from one row, the total or
  the difference; unit rates, best offers, speeds in minutes, trips in two parts, tanks that fill and leak; ratio tables;
  percents from pictures, strips (also thirds and more than 100%) and 100-square grids (also half squares and two grids);
  percents, fractions and decimals, also in stories; parallelograms and rhombuses (the height is not the
  slanted side). **Metric and US:** 17.7.1, 17.7.2 and 17.10.2. New picture kinds in `src/render/art-vol.ts`: `iline` (integer number line,
  across or upright), `quad4` (four quadrants; 5 across and 3 up, or its numbers are too small on a phone held sideways),
  `para` (parallelogram, on a grid or with lengths), `tdia` (tape diagram), `pstrip` (percent strip), `rtab` (ratio table); seen at 390x844, 360x640 and 844x390.
- **Grade 5 end-of-grade checks (owner, 22 Dec 2026: "Start Grade 5 checks"):** Grade 5 is complete (Topics 1-17, 256
  chapters). Unit tests on every chapter of every grade: 34 files, 247 tests passed, rules log empty. They ran in parts,
  4 at a time, in about 30 minutes: `MATH_ALL=1` for Kindergarten to Grade 4, one file each, and for the other files;
  Grade 5 by `G5_TOPIC` 1 to 17. Browser checks: 35 of 35 passed, in about 30 minutes, with no change. Merged to main
  on 22 Dec 2026 (pull request #81).
- **Metric and US conversion of the older Topics: done (owner, 17 Dec 2026).** A search of every chapter for unit words
  and marks found that every Grade 2 and Grade 3 chapter with a measurement unit has its US version (Grade 2: 36 chapters,
  Grade 3: 45); Grade 4 was built with both (32). Kindergarten and Grade 1 use no standard units (cups of water, steps),
  so they have none. Only future Topics need Metric and US.
- **Grade 5 card and the token rule (owner, 17 Dec 2026).** Generators stay for Grade 5 and later (Claude's
  recommendation, asked by the owner). `docs/prompts/MathMode_M9_G5.md` is the Grade 5 session card: token saving
  (one Topic per session, medium effort after Topic 1, reading by parts, tests split per Topic), better quality (more
  sentence forms, real contexts, more steps), the set-up around the sample chapter g5-1.1.3, and the prompt to paste.
- **Cut-off answers: done (owner, 22 Dec 2026).** Commit 95a25e6 had already repaired the long answers in every grade
  (`fitAnswers` in `src/ui/quiz.ts`). Checked again on the real quiz screen, with the longest questions and answers of
  every chapter at 11 screen sizes (every question of a quiz at 7). What was left, on the narrowest phones: a picture
  over the first long answer (320x568), long answers and pictures cut on a folded phone held sideways (653x280), and one
  long word or number wider than its button (320 and 280 wide). All repaired. The texts of the chapters did not change, and answers over 31 letters are fine now.
- **Grade 6 set up, and Grade 6 Topic 1 "Use Positive Rational Numbers" (M9, 22 Dec 2026), 27 chapters, 1.1.1 to 1.7.2**
  (owner's list, 7 lessons; the "Also consider" items are chapters; none created). Set-up: `src/math/g6.ts` (`G6`),
  `src/math/g6/shared.ts` (passes on the helpers of Grade 5's shared, Topic 4, 8 and 14 files; its own `C`, unit makers and division
  helpers), `g6` in `CODE` of `src/math/course.ts`, Grade 6 in `data/math/course.json`, make-gk, `tools/math/dev/all.ts`, the
  probe's big-number limit, `test/math-place.test.ts`, the Grade 6 count line in `test/math-quiz.test.ts`, and
  `test/math-g6.test.ts` (`G6_TOPIC`, `G6_RUNS`, `RULES_LOG`; no repeats of Grades 5 and 4) with `checkT1` in `test/g6/check01.ts`:
  it reads decimals, fractions, mixed numbers, expressions and pictures as exact fractions and works every answer out again. One
  file, `src/math/g6/t01.ts`, 162 question kinds. It goes past Grade 5 Topics 4, 6, 8, 9 and 17 (Common Core 6.NS.A.1, 6.NS.B.2,
  6.NS.B.3): decimals of different lengths added, subtracted and multiplied (three numbers, a missing number, which mistake was
  made), whole numbers divided to a decimal, decimals divided by decimals (quotients rounded to hundredths, greater or less than
  1), products of fractions and mixed numbers (powers, area models with four parts, estimates, between which two products),
  reciprocals of fractions and mixed numbers, fractions divided by fractions on number lines, strips and by rule, mixed numbers divided, and
  word problems with several steps and with fractions and decimals together. **Metric and US:** 1.1.3, 1.2.3, 1.3.3, 1.5.2, 1.5.4,
  1.6.2 and 1.7.1. No new picture kind, so no screenshots. The new check found one question with two right answers (a product that is
  exactly a whole number lies in two ranges); its numbers are now chosen without that case.
  `test/math-play.test.ts`: a person of 11 or older is now offered Grade 6 (1.1.1 to 1.1.4), no longer Grade 5.
- **Grade 6 Topic 2 "Integers and Rational Numbers" (M9, 22 Dec 2026), 23 chapters, 2.1.1 to 2.6.2** (owner's list, 6 lessons; the
  "Also consider" items are chapters; none created). `src/math/g6/t02.ts`, 139 question kinds; `checkT2` in `test/g6/check02.ts`
  works every answer out again from the text and the picture. It goes past Grade 5 Topic 17 (Common Core 6.NS.C.5 to C.8, 6.G.A.3):
  integers and opposites on both kinds of number lines, negative fractions and decimals compared and ordered, number sets, absolute
  values with inequalities and stories, all four quadrants, reflections, distances on maps with a scale, directions, and
  quadrilaterals with their area and perimeter from the coordinates. **Metric and US:** 2.2.3, 2.3.3, 2.5.1 and 2.6.2. Pictures: the new
  kind `nest` (whole numbers inside integers inside rational numbers); `iline` can cut a whole into parts (`den`); `quad4` can have
  a scale (`sc`), a figure (`loop`), a line below (`note`) and words as names, and its names at the top and bottom edge now stand inside
  the grid (Grade 5's too). Seen at 390x844, 360x640 and 844x390. Repaired on the way: map questions with 3 to 5 lines on a phone
  held sideways (the scale now stands in the picture), place names over each other, and questions whose wrong answers were
  only the next numbers (real slips added).
- **Grade 6 Topic 3 "Numeric and Algebraic Expressions" (M9, 22 Dec 2026), 33 chapters, 3.1.1 to 3.7.4** (owner's list, 7 lessons; the
  "Also consider" items are chapters; none created). `src/math/g6/t03.ts`, 198 question makers, most with two sentence forms;
  `src/math/g6/expr.ts` keeps an expression as a text, works it out step by step as exact fractions, puts numbers in for letters,
  and works it out again with a real mistake (from left to right, parentheses left out, base times exponent, exponent on the whole
  product, each number squared), so the wrong answers and their corrections come from the mistakes. `checkT3` in
  `test/g6/check03.ts` has its own reader of expressions and works every answer and every line of a correction out again. It goes
  past Grade 5 Topic 13 (Common Core 6.EE.A.1 to A.4, 6.NS.B.4): powers of whole numbers, fractions and decimals, powers of
  ten, unknown bases and exponents, prime factorization (factor trees, exponents), GCF and LCM with word problems, sums as products,
  order of operations with powers, brackets, fractions and decimals, finding mistakes, words and stories as expressions, terms and
  coefficients, evaluating, the distributive property both ways, properties, like terms, and equivalent expressions. **Metric and
  US:** 3.2.5 and 3.5.3. Pictures: the new kinds `amod` (an area model with letters) and `xbar` (strips of boxes with letters and
  numbers); the "?" of a factor `tree` is narrower. Seen at 390x844, 360x640 and 844x390. Repaired on the way: parentheses that also
  moved an exponent (3.3.3), and questions whose wrong answers were only the next numbers (real slips added).
- **Grade 6 Topic 4 "Represent and Solve Equations and Inequalities" (M9, 22 Dec 2026), 31 chapters, 4.1.1 to 4.10.5** (owner's
  list, 10 lessons; the "Also consider" items are chapters; none created). `src/math/g6/t04.ts`, 186 question makers, most with two
  sentence forms. An equation is kept as x, a and b with x (op) a = b, so its solution, its wrong answers and their corrections
  come from the numbers; `src/math/g6/expr.ts` is used for the letters. `checkT4` in `test/g6/check04.ts` works every answer out
  again: it solves each equation with its own solver, reads the stories with its own list, and reads the balance, bars, number lines,
  tables and graphs. It goes past Grade 5 (Common Core 6.EE.B.5 to B.8 and 6.EE.C.9): solutions of equations, properties of equality,
  one-step equations with whole numbers, decimals, fractions and mixed numbers, diagrams and stories, inequalities and their graphs
  (open and closed circle, negative numbers), dependent and independent variables, and tables, equations and graphs of two variables.
  **Metric and US:** 4.5.3, 4.9.3 and 4.10.5. Pictures: the new kinds `ray` (an inequality on a number line), `bal` (a balance with
  a letter) and `ebar` (a whole above its parts, or two bars that are compared). Seen at 390x844, 360x640 and 844x390. Repaired on
  the way: up to a quarter of the questions of some solving chapters had only numbers next to the answer as wrong answers (real
  slips added on both sides), corrections that said the same sentence twice, and small labels in `ebar`.
- **Grade 6 Topic 5 "Understand and Use Ratio and Rate" (M9, 23 Dec 2026), 22 chapters, 5.1.1 to 5.10.1** (owner's list, 10
  lessons). `src/math/g6/t05.ts`, 132 question makers (6 for each chapter: 2 easy, 2 medium, 2 hard), most with two sentence forms.
  `checkT5` in `test/g6/check05.ts` works every answer out again: each kind of question has its own reader, which tests every
  option, and only the right one may pass; units are changed by its own table, and tables, boxes and graphs are read from the
  picture. It goes past Grade 5 (Common Core 6.RP.A.1 to A.3): ratios and simplest form, tape diagrams, equivalent ratios with
  decimals and fractions, ratio tables, comparing ratios, graphs through 0, unit rates, unit prices, average speed, machines that
  work together, and units changed with ratios and proportions. **Metric and US:** Lessons 5.5, 5.6, 5.8 and 5.9, and 5.7.2. A
  chapter named after one system practices the other system in its other version (as in Grade 5 Topic 12). 5.10.1 changes between
  the two systems, so its questions show both. No new picture kind: `tdia`, `rtab` and `plane` are used, now also as answers;
  `tdia` and `rtab` answers stand in one column on a phone (`src/ui/quiz.ts`), because the numbers were too small in two. Seen at
  390x844, 360x640 and 844x390. Repaired on the way: corrections that went on with a rounded number (3.333 × 6 = 20), a chapter
  that could hang (quarters of a yard in 5.9.1), "1 feet", picture questions of 3 lines, wrong answers that were only the
  next numbers, and the right number standing too rarely last (`nu` now chooses how many mistakes are smaller).
- **Grade 6 Topic 6 "Understand and Use Percent" (M9, 23 Dec 2026), 16 chapters, 6.1.1 to 6.6.3** (owner's list, 6 lessons; the
  "Also consider" items are chapters; none created). `src/math/g6/t06.ts`, 99 question makers, most with two sentence forms;
  numbers as answers come from `nu` of Topic 5 (now also with a percent sign). `checkT6` in `test/g6/check06.ts` works every
  answer out again from the words and the picture, one reader for each kind of question, and every line of a correction, with
  35% read as 0.35. It goes past Grade 5 Topic 17 (Common Core 6.RP.A.3c): percents from boxes, number lines and squares of 20 to
  80 parts; the whole, the rest or another percent from one part of a strip; percents with a decimal or a fraction both ways;
  percents greater than 100% and, in one question of 6.3.1, less than 1% (the lesson's title names them); estimates, and whether
  they are too high; any percent of a number, which percent it is, the whole from a part; percents of percents; tax, tip,
  mark-up, commission, sale prices, two discounts, original prices. **Metric and US:** none, the stories use money and counted
  things only. No new picture kind: `fgrid`, `dgrid`, `fbar`, `fline`, `tdia` and `pstrip` are used. Seen at 390x844, 360x640 and
  844x390. Repaired on the way: nine kinds that could repeat a Grade 5 question (now with numbers past its range), decimals of
  eightieths that were rounded, estimates that did not go to the nearest ten, and picture questions of 3 lines.
- **Grade 6 Topic 7 "Solve Area, Surface Area, and Volume Problems" (M9, 23 Dec 2026), 20 chapters, 7.1.1 to 7.8.3** (owner's
  list, 8 lessons; the "Also consider" items 7.5.3 and 7.8.3 are chapters; none created). `src/math/g6/t07.ts`, 120 kinds of
  questions (6 for each chapter), most with two sentence forms. `checkT7` in `test/g6/check07.ts` works every answer out again:
  a figure is measured from its corners, and every length written at it must be the drawn one; nets are folded there (a cube is
  rolled over its six squares); the words have one reader for each kind of question. It goes past Grade 5 (Common Core 6.G.A.1 to
  A.4; Grade 5 has parallelograms and boxes with whole edges): parallelograms with two pairs of side and height, why the formulas
  of triangles and trapezoids are true, kites, figures put together or with parts cut out, corners on the coordinate plane,
  nets, faces, edges and vertices of prisms and pyramids, surface area also backward, volume with fractional edges, small cubes
  with an edge of 1/2, 1/3 or 1/4, and scaled boxes. **Metric and US:** 7.1.2, 7.2.2, 7.2.3, 7.3.2, 7.3.3, 7.4.1, 7.4.3 and
  Lessons 7.6 to 7.8; the others count squares, corners or faces. **Two new picture kinds** in `src/render/art-area.ts`: `afig` (a
  figure or a net drawn to scale, with lengths, right angles, parts in two colors and a white cut-out) and `solid6` (prisms and
  pyramids with hidden edges dashed, a triangular prism or a square pyramid with lengths); `prism` in `art-vol.ts` can now write
  edges as fractions. Seen at 390x844, 360x640 and 844x390. Repaired on the way: picture questions of 3 lines, small triangles as
  answers, labels wider than the triangle they stand in, and a rhombus whose two pairs of side and height were the same numbers.
- **Grade 6 Topic 8 "Display, Describe, and Summarize Data" (M9, 23 Dec 2026), 18 chapters, 8.1.1 to 8.7.1** (owner's list, 7
  lessons, none created). One file, `src/math/g6/t08.ts`; `test/g6/check08.ts` works every answer out again from the list, the
  words or the picture, and checks every worked sum. Grade 5 Topic 10 reads and makes line plots and frequency tables, so Topic 8
  goes on (Common Core 6.SP): statistical questions; dot plots with percents, ratios and mistakes to find; mean, median, mode and
  range, also from a table, backward, and after one number changes; quartiles and box plots; groups, what a table or a histogram
  cannot tell, joined groups; mean absolute deviation and interquartile range; which measures fit, outliers, shapes.
  **Quartiles:** with an odd count of numbers the median belongs to neither half; the other custom's value is never offered as a
  wrong answer. **Metric and US:** 8.2.1, 8.2.3, 8.3.2, 8.4.3, 8.5.1, 8.5.3 and 8.6.2 (centimeters, meters, kilograms / inches,
  yards, pounds); the others use counts such as points or pages. New pictures in `src/render/art-stat.ts`: `dplot` (dot plot),
  `bplot` (one or more box plots over one number line), `hist` (histogram); `sm` is the narrow, high form for pictures that are
  answers. Seen at 390x844, 360x640 and 844x390. Repaired on the way: pictures as answers far too small, distances from a mean
  that cannot exist, a "skewed" dot plot whose mean and median were equal, questions of 3 lines beside a picture.
- **Grade 6 end-of-grade checks (owner, 23 Dec 2026: Topic 8 was the last one):** Grade 6 is complete (Topics 1-8, 190 chapters).
  Unit tests on every chapter of every grade: 35 files, 250 tests passed, rules log empty. They ran in parts, 4 at a time, in
  about 35 minutes: `MATH_ALL=1` for Kindergarten to Grade 4, one file each, and for the other files; Grade 5 by `G5_TOPIC` 1 to
  17, Grade 6 by `G6_TOPIC` 1 to 7, and Topic 8 by its own long check just before. Browser checks: 35 of 35 passed, with no change.
  Merged to main at the owner's request.
- **Grade 7 set up, and Grade 7 Topic 1 "Integers and Rational Numbers" (M9, 23 Dec 2026), 39 chapters, 1.1.1 to 1.10.4**
  (owner's list, 10 lessons; the "Also consider" items are chapters; none created). Set-up as for Grade 6: `src/math/g7.ts` (`G7`),
  `src/math/g7/shared.ts`, `g7` in `CODE` of `src/math/course.ts`, Grade 7 in `data/math/course.json`, make-gk, `tools/math/dev/all.ts`,
  the probe's number limit, `test/math-place.test.ts` (it reads negative integers for Grade 7), the count line in
  `test/math-quiz.test.ts`, and `test/math-g7.test.ts` (`G7_TOPIC`, `G7_RUNS`, `RULES_LOG`; no repeats of Grades 6 and 5) with
  `checkT1` in `test/g7/check01.ts`. `makers` of Grade 6 now takes the chapter maker `C`, so the switch between Metric and US stays in one
  file. **New in Grade 7's shared file:** numbers with a sign as exact fractions (`R`), written as integer, decimal, fraction or dollars
  (`sg`, `pn`: a negative number after an operation in parentheses; `xp`, `val`); `sq`, a question answered by such a number, with the sign
  slip always among the mistakes and the right number equally often in each of the 4 places; the slips (`aS sS mS qS`) and the
  worked rules (`aW sW mW qW`) of + − × ÷. `src/math/g7/t01.ts`, 234 question makers, most with two sentence forms (Common Core
  7.NS.A.1 to A.3): opposites and charges that make 0, distances as |a − b|, + − × ÷ of integers, decimals, fractions and mixed numbers
  with signs, missing numbers and missing signs, rules for signs with letters, terminating and repeating decimals and numbers that are not
  rational, a finished calculation to judge, complex fractions, and word problems with several steps. **Metric and US:** 1.1.2, 1.4.3
  and 1.10.1 to 1.10.4. Pictures: `iline` can carry arrows (`jp`: sums, differences and equal jumps; a turn goes one row
  higher); seen at 390x844, 360x640 and 844x390. Repaired on the way: a minus sign alone at the end of a line before "(" or "|"
  (`src/ui/quiz.ts`, for every grade), too few right numbers in the greatest place, results of introductions that were also answers.
  Who is offered Grade 7 (`courseFor`, `test/math-play.test.ts`): players of 12, from 1.1.1. **Ages** (owner,
  23 Dec 2026): 13 starts with Grade 8 and goes up like every age; 14 and older (before: from Grade 6) have Grade 8 and
  Algebra 1 both open from the start (`adult`), and games offer them the next 2 chapters of each (`offerFor`), with the
  grade on each chapter card; the Records page shows "Grade 8 and Algebra 1" under their nickname (`gradeLine`). Until these
  grades have chapters, 13 and older get the sample lesson, and every chapter up to Grade 7 is open to them on the Quizzes page
  (Grade 8 has chapters now, see below).
- **Grade 7 Topic 2 "Analyze and Use Proportional Relationships" (M9, 23 Dec 2026), 19 chapters, 2.1.1 to 2.6.1**
  `src/math/g7/t02.ts`, 114 question makers (Common Core 7.RP.A.1 to A.3): unit rates and unit prices, also with fractions, rates to
  compare, equivalent ratios, proportions to test and to solve, the constant of proportionality from equations, tables and graphs,
  equations from tables, graphs and stories, what a point such as (1, k) means. `test/g7/check02.ts` works out every answer
  again. **Metric and US:** 2.1.1 to 2.2.1, 2.3.3, 2.3.4, 2.5.4, 2.5.5 and 2.6.1. Pictures: no new kind; `rtab` cells can now hold text such
  as "3/4" (`src/render/art-vol.ts`), `plane` for the graphs, both also as answers; seen at 390x844, 360x640 and 844x390.
- **Grade 7 Topic 3 "Analyze and Solve Percent Problems" (M9, 23 Dec 2026), 18 chapters, 3.1.1 to 3.6.1** (owner's list, 6
  lessons; the "Also consider" items are chapters; none created). `src/math/g7/t03.ts`, 109 question makers (Common Core 7.RP.A.3,
  7.EE.A.2, 7.EE.B.3): percents such as 6 1/4% and 0.6%, percents of two groups together, percent equations and proportions with x in
  every place, coupons compared, estimates also of the percent and of the whole, tips, tax, commission above a limit, percent of
  change (also twice, and back again), percent error, amounts before a change, markup and then markdown, one discount for two,
  original prices behind a tax, simple interest with the rate, the time or the first amount unknown. `test/g7/check03.ts` works out
  every answer again; an estimate must be near the exact value and every other option clearly farther. **Metric and US:** 3.4.3;
  the other stories use money and counted things. Pictures: no new kind, `pstrip` and `tdia` in 3.1.3. The small helpers of
  `t02.ts` (`nd`, `nm`, `pickQ`, `retry`, `names`, `some`, `at`, `Q6`) are exported now.
- **Grade 7 Topic 4 "Generate Equivalent Expressions" (M9, 23 Dec 2026), 17 chapters, 4.1.1 to 4.8.1** (owner's list, 8
  lessons; the "Also consider" items are chapters; none created). `src/math/g7/t04.ts`, 103 question makers (Common Core 7.EE.A.1,
  7.EE.A.2): values for negative letters, also with two letters and backwards; expressions for stories with fixed amounts, percents and
  balances below 0; equivalent or not, and why one equal value is not enough; the properties with negative numbers, and what is not a
  property; algebra tiles with zero pairs; like terms with decimals and fractions; negative, decimal and fraction factors, expanded and
  factored out; which expressions are factors; sums and differences, also with a missing expression; two ways to write one amount
  (p + 0.08p = 1.08p). A linear expression is a list of terms there (`cmb`, `mulT`, `prod`), and `eqv` leaves out every wrong option
  that is equivalent to the answer. `test/g7/check04.ts` has its own reader of expressions and works out every answer and every "=" of
  a correction again. No measurement units. Pictures: no new kind; `xbar` shows algebra tiles (red "−x" and "−1"), `amod` takes signs,
  decimals and fractions; seen at 390x844, 360x640 and 844x390. Repaired on the way: near numbers used as wrong options where they
  could also be right (`pickN` takes real mistakes only), and common factors that Grade 6 asks with the same numbers.
- **Grade 7 Topic 5 "Solve Problems Using Equations and Inequalities" (M9, 23 Dec 2026), 22 chapters, 5.1.1 to 5.7.2** (owner's
  list, 7 lessons; the "Also consider" items are chapters; none created). `src/math/g7/t05.ts`, about 140 question makers (Common Core
  7.EE.B.3, 7.EE.B.4a, 7.EE.B.4b): two-step equations px + q = r and p(x + q) = r with numbers with a sign, decimals and fractions,
  from stories (14 kinds, also below 0) and from words, with algebra tiles, with a gap or a mistake in the steps; inequalities with one,
  two and more steps, where a negative factor turns the sign around; their graphs, also halves, thirds and quarters; stories with "at
  least" and "at most", rounded up or down. The letter stays on one side (both sides: Grade 8). An equation or inequality is built from
  its solution (`line`, `quo`, `par`, `pdq`, `like`, `mult`), so text, slips and correction come from the same numbers; `iQ`, `gQ`,
  `pQ`, `eQ`, `nQ`, `intQ`, `wQ` and `gapQ` turn each into a question; `solve` reads a text back and leaves out every wrong equation with
  the right solution. `test/g7/check05.ts` solves every equation and inequality on its own, reads stories, words, tiles and graphs, and
  checks each line of a correction to have the same solutions. No measurement units. Pictures: no new kind (`xbar` with the rows "Left"
  and "Right", `ray`); seen at 390x844, 360x640 and 844x390. Repaired on the way: a missing divisor that could be 0, sign slips that were
  no integers (numbers now chosen so that they are), reciprocals written as mixed numbers, and picture questions of 3 lines.
- **Grade 7 Topic 6 "Use Sampling to Draw Inferences About Populations" (M9, 23 Dec 2026), 9 chapters, 6.1.1 to 6.4.1** (owner's
  list, 4 lessons; the "Also consider" item is chapter 6.2.5; none created). `src/math/g7/t06.ts`, 58 question makers (Common Core
  7.SP.A.1, 7.SP.A.2, 7.SP.B.3, 7.SP.B.4): population and sample, what a sample can say for sure; random, representative and biased
  samples, and to which side a biased one leads; estimates from a sample, a table and several samples, also of different sizes; measures
  read from bars, dot plots and tables, with a missing bar; box plots as samples of a population; animals marked and caught again; two
  populations compared by center and spread, the difference measured in interquartile ranges and in mean absolute deviations (MAD). The
  measures and box plots of Grade 6 Topic 8 are used again (exported at the end of `g6/t08.ts`). `test/g7/check06.ts` works every answer
  out on its own; plans for samples are judged by whom they ask. **Metric and US:** 6.2.3, 6.3.1 and 6.4.1. Pictures: no new kind;
  `dplot` has `two`, a second plot B under A over the same numbers; seen at 390x844, 360x640 and 844x390. Repaired on the way: a
  condition that could never be met (it hung 6.3.1), double dot plots too small on a phone held sideways, a sentence of Grade 6.
- **Grade 7 Topic 7 "Probability" (M9, 23 Dec 2026), 11 chapters, 7.1.1 to 7.7.1** (owner's list, 7 lessons; the "Also consider"
  item is chapter 7.4.2; none created). `src/math/g7/t07.ts`, 71 question makers (Common Core 7.SP.C.5 to 7.SP.C.8; no lower grade
  asks probability): a probability from 0 to 1, likely and unlikely, the event that does not happen; simple events with bags,
  spinners, cards and letters, with unknown counts; predictions for many tries, prizes and money; experimental against theoretical
  probability, two series put together; models and tables from data, which spinner gave the results, is a number cube fair; sample
  spaces, equally likely or not; outcomes of compound events counted by multiplying, with and without repeats; trees, tables of sums
  and products, two number cubes; probabilities with both orders and "at least once"; simulations with coins, cubes, spinners, cards
  and random digits. `test/g7/check07.ts` lists the outcomes one by one and judges a simulation by its own numbers. **Metric and
  US:** none, as no chapter has a measurement unit. **Pictures:** `spin` (one or two spinners, `sm` as an answer), `otree` (tree
  diagram) and `ogrid` (table of sums or products) in the new `src/render/art-prob.ts`; seen at 390x844, 360x640 and 844x390.
  Repaired on the way: numbers on spinners too small, a probability model too wide for a phone (now a column).
- **Grade 7 Topic 8 "Solve Problems Involving Geometry" (M9, 23 Dec 2026), 19 chapters, 8.1.1 to 8.9.3** (owner's list, 9
  lessons; the "Also consider" item is chapter 8.6.4; none created). `src/math/g7/t08.ts` (Common Core 7.G.A.1 to 7.G.B.6): scale
  drawings both ways, a second drawing, areas and scale factors; figures from conditions (one, many or none), parallelograms on a
  grid; which three lengths make a triangle, how long the third side can be; complementary, supplementary, vertical and adjacent
  angles, their measures and equations with x; parts of a circle, circumference and area with 3.14, 22/7 or an exact π, rings, half
  and quarter circles, area from the circumference; cross sections; figures with triangles; surface area and volume of prisms and
  pyramids, water, holes, roofs and open boxes. `test/g7/check08.ts` measures figures and angles from the pictures and solves the
  equations again. **Metric and US:** the 12 chapters with a unit have both. **Pictures:** `circ`, `parts`, `rays` and `slice` in the new
  `src/render/art-round.ts`; seen at 390x844, 360x640 and 844x390. Repaired on the way: right angles that were not marked, letters
  and lengths inside a circle too close together, rounded sums written as exact.
- **Grade 8 set up, and Grade 8 Topic 1 "Real Numbers" (M9, 23 Dec 2026), 30 chapters, 1.1.1 to 1.10.4** (owner's list, 10
  lessons; the "Also consider" items are chapters; Lesson 1-8 had no chapters in the list, so 1.8.1 "Use Powers of 10 to Estimate
  Quantities" is created; the 5 "Checkpoint opportunity" lines are no chapters). Set-up as for Grade 7: `src/math/g8.ts` (`G8`),
  `src/math/g8/shared.ts`, `g8` in `CODE` of `src/math/course.ts`, Grade 8 in `data/math/course.json`, make-gk,
  `tools/math/dev/all.ts`, the probe's number limit, `test/math-place.test.ts`, the count line in `test/math-quiz.test.ts`, and
  `test/math-g8.test.ts` (`G8_TOPIC`, `G8_RUNS`, `RULES_LOG`; no repeats of Grades 7 and 6) with `checkT1` in `test/g8/check01.ts`.
  **New in Grade 8's shared file:** powers (`ex`, `pw`), roots (`rt`, `cb`), decimals with a bar (`rep`, `dx`), the value of any such text
  (`N`, letters too), `vp` (a question answered by a text; options with the value of the answer or of each other are left out),
  exact numbers in scientific notation (`SN`: `sci`, `std`, `at`, `sAdd sSub sMul sDiv`, `scq`), and a `nu` that puts the right whole number
  in each of the 4 places equally often. `src/math/g8/t01.ts`, 180 question makers (Common Core 8.NS.A.1, A.2, 8.EE.A.1 to A.4): repeating
  decimals as fractions, irrational numbers, square roots to estimate, place and compare, square and cube roots, x² = p and x³ = p,
  the laws of exponents, estimates with powers of 10, scientific notation, calculator displays, + − × ÷ in scientific notation.
  **Metric and US:** 1.10.4 only. **The quiz screen** (`src/ui/quiz.ts`, `quiz.css`, for every grade) draws √45, √(9/16) and ∛(−27) with a
  bar over the number (the parentheses are not seen), and one bar over digits with U+0305; both stay on one line with the sign
  before and the period after them. Pictures: a new kind `calc`, a calculator with the display "4.7E8" (`src/render/art-calc.ts`);
  `iline` with points between the marks; `afig` for the square; seen at 390x844, 360x640 and 844x390. Who is offered Grade 8
  (`test/math-play.test.ts`): players of 13, and players of 14 and older until Algebra 1 has chapters, from 1.1.1.
- **Grade 8 Topic 2 "Analyze and Solve Linear Equations" (M9, 23 Dec 2026), 31 chapters, 2.1.1 to 2.9.6** (owner's list, 9 lessons;
  no chapter created; the list ends at 2.6.4 and 2.9.6 as confirmed by the owner). `src/math/g8/t02.ts`, 186 question makers (Common Core
  8.EE.B.5 and B.6, 8.EE.C.7, 8.F.B.4): like terms, the letter on both sides, parentheses, fractions, complete solutions with a gap
  or a mistake, no solution or infinitely many; proportional relationships in different ways, unit rates, slope from graphs, tables and two
  points (also 0 and undefined), a missing coordinate, y = mx, the y-intercept, y = mx + b. **Two engines:** an equation is a list of
  parts on each side, solved line by line, and its wrong options are solutions with a real mistake; a line is a slope and a
  y-intercept, with its points, graph and text. **Metric and US:** 2.2.3, 2.5.1, 2.5.2, 2.7.4, 2.8.1, 2.9.1. **Tests:** `checkT2` in
  `test/g8/check02.ts` solves every equation by trying numbers, reads lines from their points, and checks that each equation in a
  correction has the same solution. **Pictures:** no new kind; `quad4` draws whole lines (`lns`), also as answers. **The quiz screen**
  (every grade): the lines of a question after its first one ("Line 1: …", "A: …") each stand on their own, with narrower answer buttons,
  and equations of more than 12 letters are one below the other also when no-break spaces hold them together. Seen at 390x844,
  360x640 and 844x390.
- **Grade 7 end-of-grade checks (owner, 23 Dec 2026: Topic 8 was the last one):** Grade 7 is complete (Topics 1-8, 154 chapters).
  Unit tests on every chapter of every grade passed, rules log empty. They ran in 37 parts, 4 at a time, in 49 minutes:
  `MATH_ALL=1` for Kindergarten to Grade 4, Grades 5, 6 and 7 by Topic; Grade 7 Topic 8 by its own long check and the other files by
  the full suite just before. Browser checks: 35 of 35 passed, with no change. Merged to main at the owner's request.
- **Grade 8 Topic 3 "Use Functions to Model Relationships" (M9, 23 Dec 2026), 20 chapters, 3.1.1 to 3.6.1** (owner's list, 6 lessons;
  one chapter created: 3.5.1 "Identify intervals of increase and decrease", because the list has none for Lesson 3-5; the "Also consider"
  items of Lesson 3-2 are chapters, the "Checkpoint opportunity" lines are not). `src/math/g8/t03.ts`, 120 question makers (Common Core
  8.F.A.1-3, 8.F.B.4-5): functions from pairs, arrow diagrams, tables, rules and graphs; tables and graphs of a rule; reading curves;
  solutions of linear and nonlinear equations with x and y; two functions compared; linear or not; rates in a story's graph; y = mx + b from
  points, tables, stories, graphs, a slope and a point; what a point means; the graph of a story. The word "function" is used, not f(x).
  **Metric and US:** 3.3.4, 3.4.3, 3.4.6. **Tests:** `checkT3` in `test/g8/check03.ts` reads the answer from the drawn arrows, curves, lines
  and tables, and knows each story in its own words. **Pictures** (`src/render/art-func.ts`): `arrows` and `sketch` are new, and `quad4`
  draws curves (`crv`). Seen at 390x844, 360x640 and 844x390.
- **Grade 8 Topic 4 "Investigate Bivariate Data" (M9, 24 Dec 2026), 10 chapters, 4.1.1 to 4.5.1** (owner's list, 5 lessons; one
  chapter created: 4.5.1 "Interpret two-way relative frequency tables", because the list has none for Lesson 4-5; the "Checkpoint
  opportunity" lines are no chapters). `src/math/g8/t04.ts`, 60 question makers (Common Core 8.SP.A.1-4): dots from tables, scales and
  mistakes in a plot; positive, negative and no association, clusters, gaps, counting dots; outliers, also in pairs and beside a line;
  linear or not, strong or weak, and why two things that go together need not cause each other; the best of four lines, and what is
  wrong with a line; slope and start in a story; predictions, also past the plot and backwards; equations of drawn lines, of two
  points and of stories; two-way tables with missing numbers; percents of all, of a row and of a column, and association in a table.
  **Metric and US:** 4.3.1, 4.3.2. **Tests:** `checkT4` in `test/g8/check04.ts` measures the kind of an association, the outliers and
  the fit of a line from the drawn dots, and reads tables cell by cell. **Pictures** (`src/render/art-biv.ts`): `scat` and `tway` are
  new. Seen at 390x844, 360x640 and 844x390.
- **Grade 8 Topic 5 "Analyze and Solve Systems of Linear Equations" (M9, 24 Dec 2026), 11 chapters, 5.1.1 to 5.4.4** (owner's list,
  4 lessons; no chapter created; the "Checkpoint opportunity" lines are no chapters). `src/math/g8/t05.ts`, 66 question makers (Common
  Core 8.EE.C.8a-c): one, no or infinitely many solutions from slopes and y-intercepts, also with a missing number; testing a point in
  both equations; reading, drawing and matching graphs, exact solutions between grid lines, the solution in a story and what it means;
  the number of solutions in a graph, also outside the picture; substitution and elimination, with the first step, the next step and
  the mistake to find; stories with two unknowns; choosing the best method, or the graph, for a system.
  **Metric and US:** 5.2.2, 5.3.2, 5.4.2, 5.4.4. **Tests:** `checkT5` in `test/g8/check05.ts` solves every system itself, reads lines
  from the drawn graphs, and knows each story in its own words. **Pictures:** no new kind (`quad4`, `plane` with two lines, `rtab`).
  Seen at 390x844, 360x640 and 844x390.
- **Grade 8 Topic 6 "Congruence and Similarity" (M9, 24 Dec 2026), 28 chapters, 6.1.1 to 6.10.2** (owner's list, 10 lessons; no
  chapter created; the "Checkpoint opportunity" lines are no chapters; "Also consider" items follow their Lesson's own).
  `src/math/g8/t06.ts`, one set of question makers for all four kinds of moves (Common Core 8.G.A.1-5): translations, reflections, rotations about the origin and
  dilations, by a graph, by coordinates and by a rule, also back from the image, with a missing number or a mistake to find; two moves
  in a row, in the right order; congruent and similar figures explained by moves; scale factors; angle pairs at parallel lines, with
  measures and with x; the angles of a triangle and its exterior angles; the angle-angle criterion, sides and angles of similar triangles.
  **Metric and US:** 6.6.3, 6.6.5, 6.7.2, 6.10.2. **Tests:** `checkT6` in `test/g8/check06.ts` reads every move in words or as a rule,
  moves the drawn corners itself, and measures angles and sides in the drawings. **Pictures:** `angs` (`src/render/art-angle.ts`) is
  new; `quad4` has figures with their images (`figs`) and a mirror line (`mir`). Seen at 390x844, 360x640 and 844x390.
- **Grade 8 Topic 7 "Understand and Apply the Pythagorean Theorem" (M9, 24 Dec 2026), 7 chapters, 7.1.1 to 7.4.2** (owner's list, 4
  lessons; no chapter created; the "Checkpoint opportunity" lines are no chapters). `src/math/g8/t07.ts`, 42 question makers (Common Core
  8.G.B.6-8): the squares on the sides and the proof with four equal triangles in a square; the hypotenuse, a leg, or both cases for a third
  side; exact roots and tenths; the first wrong line of a solution; two triangles in a row or side by side; the converse as a test, also with
  roots and for a corner that is too wide or too narrow; stories in the plane and in a box, and a ladder that slides; distances on the plane,
  on a map and with a missing coordinate; perimeters with a side that must be found first.
  **Metric and US:** 7.2.1, 7.3.1, 7.4.1, 7.4.2. **Tests:** `checkT7` in `test/g8/check07.ts` measures every drawn triangle by its own
  scale and knows each story in its own words. **Pictures:** no new kind; `afig` has `tall` (figures as high as wide). Seen at 390x844,
  360x640 and 844x390.
- **Grade 8 Topic 8 "Solve Problems Involving Surface Area and Volume" (M9, 24 Dec 2026), 6 chapters, 8.1.1 to 8.4.1** (owner's list, 4
  lessons; no chapter created; the "Checkpoint opportunity" line is no chapter). `src/math/g8/t08.ts`, 36 question makers (Common Core
  8.G.C.9; surface areas from the owner's list): the net of a cylinder; surface and volume of cylinders, cones and spheres, exact with π or
  with 3.14; labels, open buckets, paper hats, half spheres; the slanted side or the height of a cone by the Pythagorean theorem; a radius,
  height or slanted side from an area or a volume; pipes, silos, a cone on a cylinder, an ice cream cone, balls in a tube; water poured
  or rising, balls that are melted, and what a longer radius does.
  **Metric and US:** all 6 chapters. **Tests:** `checkT8` in `test/g8/check08.ts` counts every area and volume as a number times π, checks
  the unit (cm, cm², cm³) of every option and the scale of every picture. **Pictures:** one new kind, `rsol` (`src/render/art-solid.ts`).
  Seen at 390x844, 360x640 and 844x390.
- **Grade 8 end-of-grade checks (owner, 24 Dec 2026: Topic 8 was the last one):** Grade 8 is complete (Topics 1-8, 143 chapters).
  Unit tests on every chapter of every grade passed, rules log empty, 4 parts at a time. With `MATH_ALL=1` in one run, Grades 2, 3 and 4
  ran past the 20-minute limit of their test on a slow machine (a timeout, no wrong answer); Topic by Topic (`G2_TOPIC`, `G3_TOPIC`, `G4_TOPIC`,
  50 parts) all passed: run them that way from the start. Browser checks: 35 of 35 passed, with no change. Merged to main at the
  owner's request.
- **Algebra 1 set up, and Algebra 1 Topic 1 "Solving Equations and Inequalities" (M9, 24 Dec 2026), 31 chapters, 1.1.1 to 1.7.4** (owner's
  list, 7 lessons; the "Also consider" items are chapters; no chapter created; the "Checkpoint opportunity" line is no chapter). Set-up as
  for Grade 8: `src/math/alg1.ts` (`ALG1`), `src/math/alg1/shared.ts`, `alg1` in `CODE` of `src/math/course.ts`, Algebra 1 in
  `data/math/course.json`, make-gk, the tools in `tools/math/dev/`, `test/math-place.test.ts`, the count line in `test/math-quiz.test.ts`,
  and `test/math-alg1.test.ts` (`ALG1_TOPIC`, `ALG1_RUNS`, `RULES_LOG`; no repeats of Grades 8 and 7) with `checkT1` in
  `test/alg1/check01.ts`. Who is offered it (`test/math-play.test.ts`): players of 14 and older, 2 chapters beside 2 of Grade 8.
  **New in Algebra 1's shared file:** solution sets as pieces of the number line (`Sol`, `Iv`), written as an inequality (`sT`) or drawn
  (`sG`, `sP`), the slip between two of them in words (`offS`: circle, direction, "and" for "or"), and questions that ask for a set
  (`stQ`) or its graph (`sgQ`); the equation engine comes from Grade 8 (`work`, `bend`). `src/math/alg1/t01.ts`, 186 question makers (Common
  Core N-RN.B.3, A-CED.A.1, A.4, A-REI.A.1, B.3): sets and subsets, rational and irrational results, order and operations with
  rational numbers; equations in one, two and more steps, with tiles, with a missing line or a property as the reason, with no, one or
  every number as the solution; formulas for another letter, rates of travel; inequalities, "and" / "or", |x| equations and
  inequalities, solved, written from graphs, and with the graph as the answer.
  **Metric and US:** 1.4.2 only. **Tests:** `checkT1` has its own evaluator and solves every equation, inequality and picture again.
  **Pictures:** no new kind; `ray` (`src/render/art-vol.ts`) also draws a piece with two ends (`to`), a second arrow (`or`) and
  points alone (`dir` 0); the older pictures are unchanged. Seen at 390x844, 360x640 and 844x390.
- **Algebra 1 Topic 2 "Linear Equations" (M9, 24 Dec 2026), 15 chapters, 2.1.1 to 2.4.2** (owner's list; "Checkpoint" is no chapter), in
  `src/math/alg1/t02.ts` with 90 question makers. Standards: A-CED.A.2, A-REI.D.10, F-IF.B.4, F-IF.B.6, F-IF.C.7a, F-LE.A.2, F-LE.B.5
  and G-GPE.B.5.
  **What it asks beyond Grade 8:** slope-intercept form with fractions as slopes and intercepts, moved and reflected graphs, stories with
  two points, a fee or two units of time; tables with a wrong point or with k; missing coordinates on both points; point-slope form,
  read, written, and with another point of the same line; standard form with its intercepts, its signs and k; horizontal and vertical
  lines; parallel and perpendicular lines, right angles in triangles, perpendicular bisectors.
  **Metric and US:** 2.1.2 and 2.1.3. **Tests:** `test/alg1/check02.ts` reads every equation, in any form, as a line ax + by = c, so a second
  right line in another form is found. **Pictures:** no new kind. Equations of 14 letters touched the edge of their button in two
  columns under a picture: they now stand in one column (`src/ui/quiz.ts`; also Grade 8, e.g. 2.9.3). Seen at 390x844, 360x640 and 844x390.
- **Algebra 1 Topic 3 "Linear Functions" (M9, 24 Dec 2026), 22 chapters, 3.1.1 to 3.6.3** (owner's list; "Also consider" items are chapters, "Checkpoint" is none), in
  `src/math/alg1/t03.ts`, 132 makers. **Standards:** F-IF.A.1, A.2, A.3, B.4, B.5, F-BF.A.1, A.2, B.3, F-LE.A.1, A.2, S-ID.B.6, C.7, C.8, C.9. **Past Grade 8:** domain
  and range, one-to-one functions, open and closed ends, f(f(x)) and f(x) − g(x) from graphs, g(x) = f(x + k) and kf(x), explicit and
  recursive formulas, axes that do not start at 0, residuals and residual plots, r worked out from five points, cause or only correlation.
  **Metric and US:** 3.1.2. **Tests:** `test/alg1/check03.ts` tries every rule out with numbers, builds each sequence term by term, reads lines,
  curves and dots from the pictures, and measures r and the kind of a residual plot. **Pictures:** `quad4` can show open circles (`opn`).
  **Texts:** small numbers below the line (a₁, aₙ₋₁) are written with the letters ₁ ₙ ₋ and shown as `<sub>` (`src/ui/quiz.ts`, `quiz.css`).
  Years are no x-values, because every number past 999 gets a comma: "x years after ..." instead. Seen at 390x844, 360x640 and 844x390.
- **Algebra 1 Topic 4 "Systems of Linear Equations and Inequalities" (M9, 24 Dec 2026), 19 chapters, 4.1.1 to 4.5.2** (owner's list; "Also consider" items
  are chapters, "Checkpoint" is none), in `src/math/alg1/t04.ts`, 114 makers. **Standards:** A-REI.C.5, C.6, D.11, D.12, A-CED.A.2, A.3. **Past Grade 8:** f(x) = g(x)
  as a system, areas between lines, a third line or a third equation, three letters, letters as numbers, fractions as solutions, the first
  mistake in a solution; ages, angles, interest, mixtures, travel with wind, percent changes, break-even; inequalities in x and y:
  graphed, written from graphs and stories, tested, solved for y; systems of them with strips, triangles and two limits.
  **Metric and US:** 4.1.3, 4.2.2, 4.3.2, 4.3.3 and 4.4.2. **Tests:** `test/alg1/check04.ts` solves every system again with determinants, reads an
  inequality in any form as a side of a line, reads the shading from the pictures, and tries every option out. **Pictures:** `quad4` can show
  half planes (`hp`): the first is blue, the second yellow, and what both have in common is green. Seen at 390x844, 360x640 and 844x390.
- **Algebra 1 Topic 5 "Piecewise Functions" (M9, 24 Dec 2026), 10 chapters, 5.1.1 to 5.4.2** (owner's list, 9 chapters; Lesson 5-3 "Step Functions" has none
  there, so 5.3.1 "Step functions" is our own), in `src/math/alg1/t05.ts`, 60 makers. **Standards:** F-IF.A.2, B.4, B.5, B.6, C.7b, F-BF.B.3. **Past Grade 8:** the V of
  a|x − h| + k as graph, table and rule, its domain and range, also with ends and after a change of f; average rates over several pieces of a
  graph; functions with two or three rules, their circles, k without a jump, |x| without bars, f(f(x)), f(x) = a number; floor and ceiling,
  prices for each started hour; moves, reflections and stretches of the V and of a point. **Metric and US:** 5.1.5. **Tests:**
  `test/alg1/check05.ts` reads rules with bars, conditions, floor and ceiling as functions, and compares every graph with its rule on each half
  step of the grid, with dots and open circles; it was tried out with wrong answers in the place of the right ones and found them all.
  **Pictures:** `quad4` has `sm` for answers: thicker curves, larger dots and open circles. Seen at 390x844, 360x640 and 844x390.
- **Algebra 1 Topic 6 "Exponents and Exponential Functions" (M9, 24 Dec 2026), 23 chapters, 6.1.1 to 6.5.1** (owner's list, every Lesson has
  chapters), in `src/math/alg1/t06.ts`, 138 makers. **Standards:** N-RN.A.1, A.2, A-SSE.B.3c, F-IF.C.7e, C.8b, F-BF.A.2, B.3, F-LE.A.1 to A.3,
  B.5, A-CED.A.1. **Past Grade 8:** fractions as exponents, roots of a root, equations with x in the exponent; exponential functions as rule,
  table, graph and story, with moves and a level that is not 0; percents each year, half-lives, interest 1, 2, 4 and 12 times a year, the
  rate for a part of a year; geometric sequences, explicit and recursive, against arithmetic ones. **Metric and US:** 6.3.1. **Tests:**
  `test/alg1/check06.ts` reads powers, roots, rules, sequences and percents, tries every option in the question, and compares each curve with its
  rule. **New:** the picture kind `win` (`src/render/art-func.ts`), and in texts a raised exponent of any length, `x^(2/3)`, and roots `⁴√` to
  `⁹√` (`src/ui/quiz.ts`). Seen at 390x844, 360x640 and 844x390; the screenshots found a wrong answer with a slope that is no whole number.
- **Algebra 1 Topic 7 "Polynomials and Factoring" (M9, 25 Dec 2026), 18 chapters, 7.1.1 to 7.7.2** (owner's list, every Lesson has
  chapters), in `src/math/alg1/t07.ts`, 108 makers. **Standards:** A-APR.A.1, A-SSE.A.1a, A.2, B.3a, A-CED.A.1. **Past Grade 8:** degree,
  leading coefficient and standard form; sums, differences and products of polynomials, also with two letters, a missing term and three
  factors; perimeter and area with polynomials, with parts cut out; squares and conjugates; greatest common factors and grouping;
  x² + bx + c and ax² + bx + c, which b or c lets a trinomial factor, perfect squares, differences of squares, factoring completely.
  **Metric and US:** 7.1.4, 7.3.2. **Tests:** `test/alg1/check07.ts` reads polynomials and products term by term, multiplies every option
  out, and asks of "factored completely" that no factor goes further; tried out with 3,888 wrong
  answers in the place of the right ones, it found them all. **New:** the picture kinds `atiles` (algebra tiles) and `agrid`
  (area model) in `src/render/art-poly.ts`; products such as (x + 3)(x − 2) as answers stand in one column (`src/ui/quiz.ts`), because they
  broke in the middle on a phone. Seen at 390x844, 360x640 and 844x390; the screenshots also found tiles that were too small as
  answers and an L-shape with crowded lengths.
- **Algebra 1 Topic 8 "Quadratic Functions" (M9, 25 Dec 2026), 14 chapters, 8.1.1 to 8.5.4** (owner's list, every Lesson has
  chapters; "Also consider" items are chapters, "Checkpoint" is none), in `src/math/alg1/t08.ts`, 84 makers. **Standards:** F-IF.B.4 to B.6,
  C.7a, C.8a, C.9, F-BF.A.1, B.3, A-SSE.A.1, B.3, F-LE.A.1, A.3, B.5, S-ID.B.6a. **Past Grade 8:** vertex, axis, zeros, where a parabola
  rises or is above the x-axis; domain and range, also of a piece with an open end; moves and stretches of x² and of any f; vertex,
  standard and factored form, as graph and as rule; what each part of a quadratic expression means in a story; the kind of a function from
  differences, second differences and quotients; average rates of change; regression with predictions and residuals. **Metric and US:**
  8.4.1. **Tests:** `test/alg1/check08.ts` reads each parabola from its curve, tries every set number by number, and compares every rule
  with the data. **New:** open circles (`opn`) and dots without a curve in the picture kind `win`. Seen at 390x844, 360x640 and 844x390;
  the screenshots found graphs that were too small as answers. The checks found a throw downward, where the start was the
  highest point, too, and a table that was exponential by chance.
- **Algebra 1 Topic 9 "Solving Quadratic Equations" (M9, 25 Dec 2026), 17 chapters, 9.1.1 to 9.7.2** (owner's list, every Lesson has
  chapters; "Also consider" items are chapters, "Checkpoint" is none), in `src/math/alg1/t09.ts`, 102 makers. **Standards:** A-REI.B.4a, B.4b,
  C.7, D.11, A-SSE.B.3a, B.3b, A-APR.B.3, A-CED.A.1, N-RN.A.2. **Past Grade 8 and Topics 7 and 8:** solutions read from a table, also of
  two sides that are equal, and to a tenth; the zero product property with more factors and its typical mistakes; a rule from its zeros and
  a point or a least value; roots with letters, products and fractions of roots; vertex form by completing the square, also with halves;
  the quadratic formula with irrational solutions; the discriminant for the kind of solutions and for a missing k; a line and a parabola
  as graph and as equations; when a line only touches. **Metric and US:** 9.6.3. **Tests:** `test/alg1/check09.ts` solves every equation and
  system again and compares sets of solutions; tried out with 3,888 wrong answers in the place of the right ones, it found them all.
  **New:** no picture kind (tables with three rows, algebra tiles, `win` with a line); answers such as (11 ± √61)/10 stand in one column
  (`src/ui/quiz.ts`), because they broke in the middle on a phone. Seen at 390x844, 360x640 and 844x390. The checks found
  "m⁴√(5m)", which the game draws as a fourth root (now "m⁴ × √(5m)"), and decimals in tables with a 0 too many.
- **Algebra 1 Topic 10 "Working with Functions" (M9, 25 Dec 2026), 16 chapters, 10.1.1 to 10.7.3** (owner's list, every Lesson has
  chapters; "Also consider" items are chapters, "Checkpoint" is none), in `src/math/alg1/t10.ts`, 96 makers. **Standards:** F-IF.B.5, B.6,
  C.7b, C.7e, F-BF.A.1b, B.3, B.4a, B.4c, A-REI.A.2, N-RN.A.2. **Past Topics 3, 5, 6, 8 and 9:** graphs of √x and ∛x from their start or
  middle, also mirrored; domains with one root, two roots or a root below a fraction line, and of pieces with an open end; average rates of
  change of curved graphs, estimated and compared; cube roots with letters and in equations; domain and range across five kinds of
  functions; moves, reflections, stretches and their order for any f, by rule, point, table and graph; sums, differences and products of
  functions, also backward and as profit and income; inverses from tables, rules and graphs, and when there is none. **Metric and US:**
  none needed. **Tests:** `test/alg1/check10.ts` finds out from a curve which kind of function it is, does every move again, tries sets
  number by number, and undoes each function with its inverse; tried out with 11,520 wrong answers in the place of the right ones, it
  accepted none. **New:** no picture kind (`win` and `rtab`). Seen at 390x844, 360x640 and 844x390; the screenshots found a graph of f
  that was only a tiny piece at the edge. The checks found the wrong option "−2 ≤ y ≤ −2", which is no range written well.
- **Algebra 1 Topic 11 "Statistics" (M9, 25 Dec 2026), 11 chapters, 11.1.1 to 11.5.1** (owner's list, 5 lessons; "Also consider" items are
  chapters, "Checkpoint" is none; one chapter created: 11.3.1 "Interpret the shapes of data displays", because the list has none for Lesson
  11-3), in `src/math/alg1/t11.ts`, 66 makers. **Standards:** S-ID.A.1, A.2, A.3, B.5. **Past Grades 6 to 8:** one display matched with
  another, a mean estimated from a histogram, histograms from running totals, in percent and with other groups; dots found from a mean; both
  limits for outliers, and the list without them; negative numbers, decimals and x in lists; what a factor and an added number do to every
  measure; standard deviation of a population, also after new values join; shapes and the place of the mean; joint, marginal and conditional
  relative frequencies, tables from percents, no association as a proportion. **Metric and US:** 11.2.1, 11.4.1. **Tests:**
  `test/alg1/check11.ts` builds the list behind every question and picture and measures it again; tried out with 3,960 wrong answers in the
  place of the right ones, it accepted none. **New:** no picture kind. Seen at 390x844, 360x640 and 844x390.
- **Next:** Algebra 1, Topic by Topic from the owner's lists: session card `docs/prompts/MathMode_M9_ALG1.md` (24 Dec 2026).
- **The Grade 3 sessions before:** `docs/prompts/MathMode_M9_G3.md` (the Grade 3 card, Topics 1-17); Grade 2's own
  card `docs/prompts/MathMode_M9_G2m.md`.
- **The Grade 2 sessions before:** `docs/prompts/MathMode_M9_G2.md` (set-up and Topics 1-4),
  `docs/prompts/MathMode_M9_G2b.md` (Topic 5), `docs/prompts/MathMode_M9_G2c.md` (Topic 6),
  `docs/prompts/MathMode_M9_G2d.md` (Topic 7), `docs/prompts/MathMode_M9_G2e.md` (Topic 8),
  `docs/prompts/MathMode_M9_G2f.md` (Topic 9), `docs/prompts/MathMode_M9_G2g.md` (Topic 10),
  `docs/prompts/MathMode_M9_G2h.md` (Topic 11), `docs/prompts/MathMode_M9_G2i.md` (Topic 12),
  `docs/prompts/MathMode_M9_G2j.md` (Topic 13), `docs/prompts/MathMode_M9_G2k.md` (Topic 14), `docs/prompts/MathMode_M9_G2l.md` (Topic 15).
- **The Grade 1 sessions before:** `docs/prompts/MathMode_M9_G1.md` (Topics 1–8) and `docs/prompts/MathMode_M9_G1b.md`
  (Topics 9–16).
- **The session before** (Kindergarten from Topic 9 on): the prompt and every working rule and technical note are in
  `docs/prompts/MathMode_M9_K2.md` (owner, 1 Dec 2026: "I want an identical job as you did").
- **Still to decide:** the stand-in rule (until a grade has chapters, offer the nearest grade below that has some: ages
  7–9 Kindergarten, 11 and up the Grade 5 lesson; owner's OK needed; age 6 is now served Grade 1, which has chapters); the voice credit on the copyright and licenses
  pages (wording for approval).

### Full audit of every grade and of the game, and its fixes (25–30 Dec 2026)
- **Language:** `src/math/grammar.ts` (`polish`) tidies every generated text of every grade (1 + singular, a/an, …).
  `test/math-grammar.test.ts` checks every chapter: broken words and numbers, no negative number before Grade 5 Topic 17,
  no introduction with one heading twice, and the owner's rule "no two lessons should be equal" (two chapters share at
  most 65% of their questions).
- **Rewritten because they repeated another chapter:** g3-12.7.1 and 12.7.2, chapters of Grade 1 Topics 1–4, Grade 2
  Topics 12 and 14 (`g2/twin.ts`, `g2/length12.ts`), and about 20 of Kindergarten (Topics 1, 8, 10, 11, 12, 14, 15).
- **Names:** 85 measurement chapters and Lessons have neutral names (owner, 25 Dec 2026), as both unit systems use them.
- **Pictures:** `art-fit.ts` keeps labels clear of each other, `art-hues.ts` gives the colors their names.
- **Game:** a quiz that cannot load: Mr. Lin says so, with "Try again".
- **Open:** the Forest protection (owner: later, with new area bonuses).
