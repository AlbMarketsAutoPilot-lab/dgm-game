# Math mode: the owner's decisions (29 Nov 2026)

> Agreed with the owner on 28–29 Nov 2026, point by point. **This file is what counts** for Math mode; every later
> decision is added at the end, under its step. Every text a player sees and every screen is still shown to the owner
> for approval before it goes into any file.

## Background

- **The Carnival board is removed completely** (owner, 29 Nov 2026: "i want this carnival version completely gone").
  It was built on branch `claude/stepI-D` (board file, measurement, a zig-zag snake board, four mask tokens) and
  deleted again; nothing of it is on main. The other new destinations of Step I phase D are not being worked on.
- **Math mode is part of version 2.0.** Version 2.0 (phase G of `docs/prompts/StepI_destinations.md`: Android 2.0.0,
  versionCode 4, and Windows 2.0.0.0) is released only once Math mode is done.
- The game stays: no sign-up, no sign-in, no server, no data leaving the device. Math mode turns the game into a
  math game **by choice**.

## 1. Math mode (people only)

> **Changed in Step M6** (end of this file): the question before the start screen (screen A) is removed; Mr. Lin first
> invites in the game. The start screen always shows "Activate Math mode" / "Deactivate Math mode". Nicknames can also
> be made in Math Quizzes.

- **Optional, per person.** Before the first screen (where the players and the game are chosen) the game asks whether
  to activate Math mode; it explains that it gives the chance of bonuses in the game. Wording: to be proposed.
- **On activating:** the person enters an **age** and a **nickname**. The age chooses the math (questions right for the
  age); the nickname keeps each person's math progress apart when several people play on the same device. **Two people
  on one device can never have the same nickname.** The nickname screen says it should **not be your real name**
  (owner, 29 Nov 2026). Every popup that asks for age and nickname explains why: to show the right math questions and
  to keep the math progress.
- **Age, not school grade** (owner: children play with their parents; a parent enters their own age).
- **After the first time,** every new game asks each person to pick their nickname before playing.
- **Mid-game activation:** a person who refused at the start can activate Math mode during a game (age and nickname are
  asked then, with the same explanation).
- **Robots never have Math mode, never get quizzes, and play as now**: at Home and at the fallen tree they roll for a 6
  and on the 3rd throw without a 6 they use their Bonus card with no quiz (GCD R20). Owner: yes, this gives robots an
  advantage, and that is the point: a person who sees a robot's progress wants Math mode.
- **All dialogues are Mr. Lin's**, in his panel and his own voice; no other character.

## 2. Bonus cards and quizzes

> **Built in Step M5** (end of this file): the texts below marked "to be worded" were worded and approved there, and the
> Swap Market was added (a card taken or given there needs a quiz too).

- **Everyone starts with 1 Bonus card** (no quiz to get it).
- **Using any Bonus card** (the first one included) needs **a quiz done**: all 6 questions answered, right or wrong.
  Passing is not a condition; the message says so clearly.
- **With Math mode on:** Mr. Lin asks as today ("use your Bonus card?"); when a person says yes, he says a quiz is needed
  to use it (doing it is enough); after the quiz the card works as today (leave Home, pass the fallen tree, cancel a
  punishment).
- **Without Math mode:** Mr. Lin still asks the same question **every time** (the game rules do not change; this is the
  invitation). On yes: "You can use Bonus cards only if you activate Math mode. Would you like to activate it now?" (to
  be worded). Yes: activate (age, nickname), quiz, use the card. No: the card stays frozen and the person keeps rolling
  for a 6. Same at the fallen tree. **No change at the fallen tree's waiting** (owner, 29 Nov 2026: if they are stuck it
  is their own choice; no fix, no measurement).
- **Cards from squares** (the green card squares, and any other way the game gives a card during play): a person with
  Math mode on is asked by Mr. Lin to take a quiz to receive it; after the quiz the card is theirs. Without Math mode:
  "To receive this Bonus card you need to activate Math mode and do a quiz. Would you like to?" (to be worded). Yes:
  activate, quiz, card. No: no card. A person who never activates Math mode never receives extra cards; their first
  card stays frozen.
- Robots receive cards as today.

## 3. Areas

> **Replaced in Step M5** (end of this file): the bonus table below is out of date. Home Town has no bonus; the
> Countryside's bonus is one more roll; the Forest keeps you safe from bumps while you stay there; the Seaside swaps
> within ten squares and never gives a card; the announcements were rewritten. People only, after a quiz.

- **Area effects are for people only**; the engine gives robots no area effect at all.
- **Every area gives a bonus** (the punishments are replaced; owner, 29 Nov 2026):

  | Area | Bonus |
  |---|---|
  | Countryside | the gifted 6 (as today) |
  | Forest | **"The bending bamboo"**: the next red square you land on does nothing to you (the forest shelters you once). Saying: "The bamboo that bends is stronger than the oak that resists." |
  | Mountains | your next roll counts double (as today) |
  | Seaside | swap with the player just in front, otherwise a Bonus card (as today) |
  | Big City | **"Strike while the iron is hot"**: as soon as your turn ends, you play one more whole turn |

  Mr. Lin says each area's announcement himself, with a real traditional saying that tells the bonus (as decided in
  phase B); the exact words are approved later.
- **A person gets the area bonus only after a quiz.** With Math mode on, Mr. Lin's announcement is followed by a line
  like "To receive this bonus you need to take a math quiz. Would you like to?" Yes: quiz, then the bonus. No: the area
  is entered without the bonus. Without Math mode the line asks to activate Math mode and take a quiz.
- These are changes to the game rules (`src/engine/v3`, `tools/sim/engine3.mjs`, GCD §8.2a): made in step M5 with the
  tests that keep both engines equal.

## 4. Quizzes

> **Changed in Step M6** (end of this file): quizzes can also be taken from Math Quizzes (the Quizzes page of a
> nickname), and they count; a chapter taken again keeps its best result; the rating is the lanterns (Step M3).

- **Independent of the game engine:** everything for quizzes is built apart from the engine (different logic).
- **The quiz covers the whole game screen** (the board is hidden on both sides). It keeps the game's design and colours.
  It looks like a **Jeopardy board** (squares like the game's board, in design only).
- **Structure:** Topic / Lesson / Chapter, with strict numbering, e.g. Topic 1 "Understanding place value" → Lesson 1.1
  "Patterns with Exponents and Powers of Ten" → Chapters 1.1.1 "Evaluate powers of ten", 1.1.2 "Write powers of ten with
  exponents", 1.1.3 "Multiply a whole number by a power of ten", 1.1.4 "Understanding powers of ten"; then Lesson 1.2
  "Understand Whole-Number Place Value" → 1.2.1 "Convert between standard and expanded form", and so on. **No person is
  ever served chapters out of their order.**
- **Choosing:** each quiz first shows **4 chapters**: the next 4 not yet done, in course order. A chapter done in a game
  is never offered again in games (it can be practised from the Records). Example, first quiz: 1.1.1–1.1.4; after doing
  1.1.2 the next quiz offers 1.1.1, 1.1.3, 1.1.4 and 1.2.1.
- **A chapter has 6 questions:** 2 easy (1 point each), 2 medium (3 points each), 2 hard (6 points each); 20 points in
  all. The person picks them in any order. Each has **4 answer buttons**.
- **Introduction** before the questions: the concept in brief and an example (useful to parents who forgot).
- **Correction** after a wrong answer: what was wrong, what is right and why. A right answer gives the points and the
  person picks the next question.
- **Valid quiz = all 6 answered** (right or wrong). Then the bonus (receive a card, use a card, the area bonus), the
  points, and a line like "You got 12 points! You can see your points, gifts and ratings in the Records."
- **Dismiss at any time** (a button): a warning first ("if you stop now you will not get the bonus"), with "Dismiss
  quiz" (back to the game, no bonus) and "Continue quiz". Unanswered questions count as wrong for the stars.
- **The 15-second rule** (against tapping fast): no answer is accepted in the first 15 seconds of a question; an early tap
  shows a note like "You are going too fast. Think a bit more." A correction cannot be closed in its first 15 seconds.
  **No visible timer, no time limit, no auto-dismiss:** only the person closes anything. "Dismiss quiz" works at any
  time.
- **The course by age:** Kindergarten to Grade 8 (age 10 → Grade 5, and so on); a person who finishes their grade goes
  on to the next grade's Topic 1. **Grown-ups get Grades 6–8, then Algebra 1** (owner, 29 Nov 2026: no Algebra 2, no
  Integrated 1–3).
- **Content:** the owner supplies the Topic / Lesson / Chapter lists; Claude writes the introduction, 6 questions and
  their corrections per chapter. Extra question sets against repetition: about 2 per chapter, 5 for Grade 8 and
  Algebra 1 (to be settled in M2/M9; question generators with checked answers are proposed for number chapters).
- **Stars:** the % of correct answers out of all questions given, in half stars like review sites (owner, 29 Nov 2026:
  90% or more = 5 stars, 70% = 3.5 stars).

## 5. Records (replaced)

> **Replaced in Step M6** (end of this file): the Records became **Math Quizzes**; practice counts (best result).

- **All timers and time measuring are removed** (the win clock of phase E and everything that watches the app being
  hidden or interrupted).
- The Records show, **per nickname**, the math points and the 5-star rating, with a **"Details"** button: each chapter
  done, its points out of its total.
- **Practice:** each chapter in the Details can be taken again (a link); this never changes the points or the stars
  (the first time counts).

## 6. Gifts (replace the Postcards)

> **Owner's idea for M7 (30 Nov 2026, "memorize"):** the Postcards are eliminated completely. Gifts are per player: a
> first page lists the nicknames (Ed, Dad, Brother…) with their rating in %, their points (as in Math Quizzes) and their
> number of gifts, each with a button "See gifts"; that player then sees their own gifts: icons they can look at, or use
> as their token in the game. To be proposed and approved in M7.

- **Gifts:** token icons a nickname unlocks with math points (e.g. 100, 1000 points); the "Postcards" button becomes
  "Gifts". At first every icon is greyed with a line like "Earn math points to unlock icons" / "You need 100 math points
  to unlock this icon"; once unlocked: "Use this icon to play games if you want". A nickname can then play with it.
- Proposed (M7): thresholds 50, 100, 250, 500, 1000, 2000 (a perfect chapter is 20 points); the seat's colour stays as
  a ring around the icon, so two players with the same icon are still told apart and colour is never alone.

## 7. Transfer of math progress (M1 design, approved 29 Nov 2026)

- **Only math progress** moves, never game progress, device details or anything else. **Keep it simple** (owner: a
  transfer between personal devices, not a security system).
- **Saved on the device, per nickname, and nothing else:** the nickname and the age; for each chapter done in a game,
  which of its 6 questions were right or wrong (points, totals, stars and the Details follow from it); the Gifts
  unlocked and the one chosen. Where the course stands is worked out from the age and the chapters done.
- **One nickname at a time.** Old device: Records → the nickname → **Transfer progress**: a **QR code** (everything;
  can be saved as a picture, printed or sent) and a **short code** under it (backup). New device: Records → **Import
  progress**: scan the QR code with the camera, or open the saved QR picture (no camera needed), or type the short code.
  If the nickname already exists: "Replace it?" Yes / No.
- **The QR code** carries everything (about 1 bit per question: even a whole course fits easily). **The short code**
  carries the nickname, age, total points, stars and how far in the course, e.g. `ED-10-K7P9-24M2`; after a short-code
  import the Details show the totals but not each chapter. A check letter catches typing mistakes.
- To check in M8: a QR library usable under its licence and fully offline; whether the Android and Windows apps need a
  camera permission; a privacy page row (owner approval).

## Plan (approved 29 Nov 2026)

One step at a time; each step's texts and screens approved by the owner before they go into files.

| Step | What | Cost | Risk |
|---|---|---|---|
| M1 ✅ | Progress data and transfer design (section 7) | S | Low |
| M2 | One sample chapter (1.1.3) with introduction, 6 questions and corrections, for the owner's approval of the format | S | Low |
| M3 | The quiz screen (Jeopardy board, 15-second rule, dismiss) with the sample chapter | M | Medium |
| M4 | Nicknames and activation (start screen, mid-game popups) | M | Medium |
| M5 | Cards and areas joined to quizzes; the rule changes in both engines and their tests | M | Medium |
| M6 ✅ | Math Quizzes (points, lanterns, the Quizzes page, quizzes outside the game); the win timers removed; screen A removed (Step M6) | L | Medium |
| M7 ✅ | Gifts instead of Postcards; the Forest's new rule (Step M7) | M | Low (pictures take time) |
| M8 ✗ | Transfer: QR code and short code: **skipped** (owner, 30 Nov 2026; Step M8 below) | M | Medium |
| M9 | Content, grade by grade, from the owner's chapter lists | L | Quality of the math |

Then phase G: version 2.0 with Math mode.

## Step M2: the sample chapter (approved 29 Nov 2026)

- **Chapter 1.1.3** "Multiply a whole number by a power of ten" (Grade 5, Topic 1, Lesson 1.1): the introduction, the
  6 questions and their corrections are approved word for word, in `data/math/g5/1.1.3.json`.
- **Corrections:** a wrong answer shows the line written for the option that was picked, then "Right answer:" and why.
- **Files:** `data/math/course.json` holds the course order (grades → Topics → Lessons → Chapters, with their shown
  numbers); each chapter has its own file `data/math/<grade>/<number>.json`. A chapter's id carries the grade
  (`g5-1.1.3`) because every grade starts again at Topic 1; players see only "1.1.3".
- **Question sets:** always 6 questions (2 easy 1 pt, 2 medium 3 pts, 2 hard 6 pts), 4 options each, one right, shown
  in shuffled order. **Number chapters use a question generator** (built in M3): new numbers each time, the right
  answer worked out by the code, the wrong options from the same real mistakes, tests that check every generated
  question has 4 different options and exactly one right. The approved questions are set 1 and the generator's
  approved question types. Chapters of words and ideas keep fixed sets (2 extra, 5 for Grade 8 and Algebra 1).
- **Mr. Lin in quizzes** (owner): only his picture, for continuity. No quote card, no sayings, no voice of his: the
  texts stay exactly as written. *(Where his picture goes was changed in Step M3: in the blue bar, not inside the text;
  see "Mr. Lin" under Step M3.)*

## Step M3: the quiz screen (approved 29 Nov 2026)

M3a, the quiz screen with the sample chapter: logic in `src/math/` (independent of the game engine), screen in
`src/ui/quiz.ts` and `src/ui/quiz.css`, a development page `quiz.html` (not in the game build; `?fast` turns the 15-second
rule off for screenshots, `?long` / `?long=2` put in a long TEST ONLY question). The quiz is joined to the game in M5.

- **Screens, in order (all approved by the owner):** Choose a chapter → introduction → the board → a question → "Right!"
  or "Not quite" → after the 6th answer, "Quiz complete! Bonus earned!". "Stop the quiz?" opens over any screen from
  "Dismiss quiz". All 6 answered, right or wrong, = quiz done and bonus earned.
- **Texts (approved word for word):** "Choose a chapter"; "Answer all 6 questions to get the bonus. Right or wrong, it
  counts!"; "Coming soon"; "Start the questions"; "Back to the questions"; "Easy" · "Medium" · "Hard"; "1 point" /
  "3 points" / "6 points"; "Points: 4 of 20"; "See the introduction"; "You are going too fast. Think a bit more.";
  "Right! You get 3 points." (singular "1 point"); "Choose the next question"; "Not quite"; "Right answer:";
  "I understand"; "Please read the correction first."; "Dismiss quiz"; "Stop the quiz?"; "If you stop now you will not
  get the bonus."; "Continue quiz"; "Quiz complete! Bonus earned!"; "You answered 4 of 6 questions right. You got 12
  points! You can see your points, gifts and ratings in the Records." (singular "1 point"); "Back to the game".
- **Short titles:** `data/math/course.json` keeps the owner's full titles (`name`) and the approved short ones the game
  shows (`short`): Place value; Exponents and powers of ten; Evaluate powers of ten; Powers of ten as exponents; Whole
  number × power of ten; Understanding powers of ten.
- **Titles rule (owner):** the Topic / Lesson / Chapter titles the owner supplies are long teaching names. Claude shortens
  each for the screen, always keeping the mathematical meaning intact, and shows the short titles to the owner for
  approval; the full title stays in `name`, the short one in `short`.
- **Flow:** after the 6th answer, a wrong one shows its correction, then "I understand" leads to "Quiz complete!"; a
  right one goes straight there, with "Right! You get 6 points." on top. No "See the result" step.
- **Design (owner):** calm, the game's zen look, built from the game's own pictures, so Math mode never looks added
  later. No stripes or loud bars. Board: plain paper level tags; soft washes (green Easy, gold Medium, peach Hard); one
  swinging paper lantern per square (green, yellow, red); once answered, the lantern turns into the game's filled green ▲
  or red ▼ (as the board draws good and bad squares), floating gently. Questions: no level tag, no lantern; only the
  question and its answers. "Right!" / "Not quite": the question's lantern turns into ▲ / ▼. "Quiz complete!": the
  festival's lanterns and the 6 results as ▲ / ▼ tiles. "Dismiss quiz" at the far left of the bar. Every later Math mode
  screen follows this spirit.
- **Mr. Lin:** only his picture, in the blue bar, on the introduction, "Right!", "Not quite" and "Quiz complete!" after a
  right 6th answer; "Stop the quiz?" is a dialogue and has his panel head ("Mr. Lin" and his medallion), as when the game
  asks about a Bonus card. No quote card, no sayings, no voice.
- **Long texts (grades 7–8, 3-step problems):** the answers are always in view and "See the introduction" stays with the
  buttons on every screen. A question that does not fit above its answers: two columns where the screen is wider than
  tall (question left, answers stacked right), answers at the bottom when upright; the text gets smaller (down to an
  easily readable size), then only it scrolls, with a soft paper fade. Long answers go to one column. "Right!" / "Not
  quite" too long for the screen: the question recap goes, then the ▲ / ▼, then only the card scrolls; the title and
  the button stay. The too-fast note shows only after a too-fast tap.
- **Rating (owner):** lanterns instead of stars: lanterns light up by the % of the total score (replaces the 5 stars of
  §4 and §5; designed in M6).
- **Introductions (owner):** every chapter's introduction teaches the concepts needed by all 6 questions, from the easiest
  to the hardest, and never answers any of them (its example uses other numbers).
- **M3b, the question generator (approved 29 Nov 2026):** `src/math/gen-power-of-ten.ts` makes chapter 1.1.3's 6
  questions with new numbers every time; the sentences are the approved set 1 texts, only numbers and number words change
  (with set 1's numbers it gives set 1 back word for word). Ranges: Easy 1 a = 2–9 × 100 or 1,000; Easy 2 a = 2–9 × 10²
  or 10³ (never the same a as Easy 1); Medium 1 a number ending in one zero (20–90, 110–990) × 1,000; Medium 2 a two-digit
  number, two different digits, no 0, with 10², 10³ or 10⁴; Hard 1 the lantern crates, 12–99 with no 0, × 10² or 10³;
  Hard 2 values 60,000–90,000, the right one a "× 10²" or "× 10³" form, never the biggest exponent or the biggest starting
  number. 34 is never used (the introduction's example is 34 × 10³). `test/math-gen.test.ts` checks every question the
  generator can make (about 4,400): 4 different options, exactly one right, and every sum written in its texts.

## Content safety: word and idea chapters (owner, 29 Nov 2026, very important)

- **The gap:** the computer can check every question of a *number* chapter (all its sums, one right answer among 4
  different options; see M3b). It **cannot** check *word and idea* chapters (geometry, word problems, Algebra 1, and any
  chapter that is not pure numbers): a question there can be unclear or have two defensible answers, and only careful
  reading finds it. This is the main danger for the quality of the math.
- **The rule:** word and idea chapters **never use a generator** and never reuse an existing question with changed
  numbers or parameters. Each one gets **5 blocks: 5 complete sets of 6 new, different problems** (2 easy, 2 medium,
  2 hard), each with its own corrections, written fresh by Claude, checked by Claude, and approved by the owner word for
  word. Their introduction covers all 5 blocks (the introductions rule of Step M3). Pure number chapters keep generators,
  with every possible question checked by the tests.
- **No repetition:** a nickname gets the blocks in turn: the first time a chapter is played, block 1; the next time,
  block 2; and so on (owner, 29 Nov 2026: after block 5, back to block 1). The next block per chapter is
  part of each nickname's saved math progress (to be added to the data of section 7 in M4 and carried by the QR code
  in M8).

## Step M4: activation (owner, 29 Nov 2026)

- **All or nobody:** Math mode is one switch for the device: on for every person at the table, or for nobody (it
  replaces "optional, per person" of §1). Robots have nothing to do with it; it is not part of the engine.
- **It stays on:** once activated, Math mode stays active and Mr. Lin never invites to it until it is deactivated. The
  only way to deactivate it: the line with a check mark "Deactivate Math mode" on the start screen, shown only while
  Math mode is on.
- **After deactivating,** screen A is never shown again (it would irritate players). Mr. Lin invites only in the game:
  tapping "Use Bonus card" makes him say it works only with Math mode active and invite to activate; refused → roll for
  a 6.
- Screen A, B (age), C (nickname), D (welcome), E (nickname each game): texts as approved; ages 14–17 start like
  grown-ups (Grades 6–8, then Algebra 1).
- **Screen A (approved, word for word):** asked once on the device, after "How to play" and before the start screen,
  in Mr. Lin's panel with the Bonus card picture. Title "Math mode"; "Before the journey begins, traveller: would you
  like to activate Math mode in the game? A short math quiz gives you the chance of bonuses in the game: to use and
  receive Bonus cards, and to get the gift of each area. You can also say no now and turn it on later, during a game."
  (owner: "activate Math mode in the game", not "play with Math mode", so it never looks like another game); buttons
  "Yes, activate Math mode" · "Not now". "Yes" only switches Math mode on; the nicknames are asked after "Let's go!".
- **"Deactivate Math mode?" (approved, word for word):** when the line is ticked, Mr. Lin's panel opens over the start
  screen with the Bonus card picture: title "Deactivate Math mode?"; "By deactivating Math mode you will not receive
  Bonus cards and other game bonuses."; buttons "Deactivate" · "Changed my mind" (the main button, so a quick tap keeps
  Math mode). "Deactivate" switches Math mode off at once and the line goes; "Changed my mind" takes the tick away.
- **Screen B "Your age" (approved, 29 Nov 2026):** after "Let's go!" while Math mode is on, for each person at the table
  in seat order (robots never); the person's token is the picture (beside the title where there is no room). Buttons
  5–13 and "14 or older" (two full rows on phones held upright, one row on wider screens), then "Back" (to the start
  screen).
- **Screen C "Your nickname" (approved, 29 Nov 2026):** after the age, in Mr. Lin's panel with the person's token: the
  approved text, the label "Nickname", a text box, "Save nickname" · "Back" (to the age). Up to 12 letters (any
  language), numbers and single spaces; "Tiger" and "tiger" are the same nickname. Notes under the box, word for word:
  "Please write a nickname." / "This nickname is already used on this device. Please choose another one." / "Use only
  letters and numbers, up to 12." The nickname and the age are saved at once on the device (`src/math/progress.ts`,
  storage `dgm.math.v1`: per nickname the age, the chapters done as right/wrong per question, the next block of each
  word/idea chapter, the Gifts), so two people at one table can never take the same nickname.
- **Screen D "Math mode is on" (approved, 29 Nov 2026):** right after a new nickname is saved, with the person's token:
  "Welcome, {nickname}! From now on, your math progress is kept on this device under your nickname. Each new game, pick
  your nickname to play with Math mode." and "I understand" (on to the next person, then the game).
- **Screen E "Who plays Blue?" (approved, 29 Nov 2026):** after "Let's go!" for each person, in seat order, when the
  device has saved nicknames not yet picked in this game (otherwise straight to the age): "Pick your nickname to play
  with Math mode, so I can show you the right math questions and keep your math progress." The saved nicknames as
  buttons (as many columns as fit; many scroll in their own list with a soft paper fade), then "A new nickname" (age,
  nickname, welcome) and "Back" (to the start screen) in a row of their own, as filled buttons (owner). No "Without
  Math mode" (all or nobody). "Back" on the age goes back to E, or to the start screen when E was not shown. The saved
  game keeps each seat's nickname, so "Continue game" asks nothing.
- **Using a Bonus card without Math mode (approved, 29 Nov 2026):** when a person taps "Use Bonus card" while Math mode
  is off (at Home, at the fallen tree, or to cancel a red square), Mr. Lin's game panel shows the Bonus card: title
  "Math mode"; "The Bonus card works only with Math mode active. Would you like to activate Math mode in the game?";
  "Yes, activate Math mode" · "Not now". Yes: each person at the table picks or makes a nickname (E, or B, C, D in his
  game panel), Math mode is on for everyone, the card works (the quiz before it comes in M5). "Not now", or "Back" in
  the nicknames: Math mode stays off for everyone and the card is not used (roll for a 6). Robots never; no engine change.
- **Left for M5 (owner, 29 Nov 2026):** the popup to EARN a card on the three gift squares (The Ranger's Gift, The Tea
  Picker's Gift, The Lantern Maker's Gift) without Math mode, its own popup ("You need Math mode on to get this Bonus
  card", wording to be approved), then the activation; and the area bonuses: Mr. Lin's existing area announcement with
  one line added only when Math mode is off ("you need Math mode active to enjoy this bonus", wording to be approved)
  and the activation buttons. Both change what the game gives, so they come with the engine rule changes and tests.

## Step M5: cards and areas joined to quizzes (owner, 29 Nov 2026)

Built on branch `claude/math-M5`. Rules in GCD §8.2a (R6, R14, R16, R19, R20), measured in
`docs/analysis/M5_measure.md` (`tools/sim/m5.mjs`).

### The rules (final, after several rounds; these replace §2 and §3 where they differ)

| | Math mode on | Math mode off |
|---|---|---|
| Area bonuses | People, after a quiz; robots never | Nobody (people are invited to activate) |
| Bonus cards, using and receiving | People, after a quiz; robots automatically, as before (R20) | People: the invitation; robots as before |
| Home Town | No bonus | No bonus |

- **Robots and Math mode:** robots never take quizzes, never get an area bonus, and receive and use Bonus cards exactly as
  before; the engine does not know whether Math mode is on (owner: "go back to that version"). Math mode stays outside
  the engine; the engine only asks a person ("receive this card?", "take this area bonus?") and the game screen answers
  with the quiz.
- **The area bonuses** (people only, the first entry by a plain roll, as R16): **Countryside** whatever you rolled counts
  as a 6: roll once more and move by that roll (a 6 keeps rolling; the square where it ends acts) · **Forest** while you
  stay in the Forest, nobody can bump you (a player landing on you shares the square) · **Mountains** your next roll
  counts double · **Seaside** swap with the next traveller ahead if within ten squares, otherwise nothing (area bonuses
  never give a Bonus card) · **Big City** as soon as your turn ends, one more whole turn (same round). Home Town: none.
  "No" or a dismissed quiz: the area is entered without its bonus and is used up. The Mountains bonus can be lost when an
  event carries you into the Mountains (rules as they are, owner).
- **Cards received:** the gift squares and the Swap Market (taking one, or being given one, in anyone's turn). No: no card;
  a card given stays with the giver.
- **A quiz dismissed before its 6th answer** (owner, 29 Nov 2026): no bonus, nothing saved in the game or the Records; the
  chapter is offered again next time, from the beginning.
- **Until M9** (owner): when none of a nickname's next 4 chapters has its questions (and for ages 11 and up, who have no
  chapters yet), the quiz offers the lesson of the sample chapter 1.1.3 again: test only, removed in M9.
- **Saved games:** version 5 (games saved before M5 are dropped).

### Screens (all approved, 29 Nov 2026; one layout before every quiz: Mr. Lin's panel, the quiz line, "Take the quiz")

- **A, using a card** (Math mode on, after "Use Bonus card"; without Math mode the M4 invitation comes first): title
  "Math quiz", the Bonus card picture, "To use your Bonus card, take a short math quiz first. Answer all 6 questions,
  whether right or wrong."; "Take the quiz" · "Not now". Not now / dismissed: the card is not used.
- **B, a gift square:** the square's title and story, then (on) "To receive this Bonus card, take a short math quiz first.
  Answer all 6 questions, whether right or wrong." with "Take the quiz" · "No, thank you"; (off) "You need Math mode on to
  get this Bonus card. Would you like to activate Math mode in the game?" with "Yes, activate Math mode" · "Not now"; after
  the activation, the "Math quiz" popup with the card picture and the receive line.
- **C, the Swap Market:** taking a card: the market's story with the receive line (then "Whose Bonus card do you take?"
  with 3–4 players). Given a card: title "The Swap Market" with the person's token as the picture (it can be someone
  else's turn), "Red gives you a Bonus card.", the receive line. Off: as B.
- **D, areas:** Mr. Lin's announcement (the area's sign), then (on) "To receive this bonus, take a short math quiz first.
  Answer all 6 questions, whether right or wrong." with "Take the quiz" · "No, thank you"; (off) "You need Math mode on to
  receive this bonus. Would you like to activate Math mode in the game?" with "Yes, activate Math mode" · "Not now"; after
  the activation, the "Math quiz" popup with the area's sign and the area line.
- **The announcements (word for word):** Countryside: "In the Countryside they say, "Even a sheet of paper is lighter
  when lifted together." The farmers lend you a hand: whatever you rolled, roll once more and walk on." · Forest:
  "Welcome to the Forest! As they say, "Deep roots do not fear the wind," and the forest keeps you safe: while you stay in
  the Forest, no traveller can bump you back Home." (shortened by the owner to keep the 2-sentence rule) · Mountains:
  unchanged · Seaside: "At the Seaside they say, "The waves behind push the waves ahead." If the next traveller ahead is
  within ten squares, you change places." · Big City: "In the Big City they say, "Strike while the iron is hot." As soon
  as your turn ends, you play one more whole turn: the city never stops, and neither do you."
- **Notifications:** "{p} goes on without the Bonus card." · "{Area}: {p} goes on without the bonus." · "Countryside: {p}
  rolls once more." · "Forest: {p} shares the square with {q}." · "Seaside: nobody within ten squares ahead of {p}." ("ten"
  in words: no number above 6 in texts) · "Big City: {p} plays one more turn after this one." · "{p} plays one more turn."
- **How to play:** Bonus card page, added at the end: "**With Math mode**, a short quiz comes before each card you use or
  receive." Areas page: "The board has **6 areas**. The first time you enter a new area with your own roll, a short math
  quiz wins you its bonus: one more roll, safety from bumps, a double roll, a swap with the traveller ahead, or one more
  turn. You are told which as you arrive. Computer players get no area bonus."
- **Mr. Lin's panel** (approved): on small screens a small picture is tried before none at all, so a phone held upright
  shows no empty panel (all of his panels).

### Measured (about 100,000 games per row, `docs/analysis/M5_measure.md`)

A person who does every quiz wins about 3 points above a fair share against robots; a person who never does one 7–14
points below (18% of them wait 10+ turns without moving, robots 2%); 4 robots play 31 rounds (30 before M5), 4 people
without quizzes 39.

### Left for M6

The Records (points, lantern rating, Details, practice) read the results kept by M5 (`dgm.math.v1`: right/wrong per
question per chapter); the win timers are removed in M6. The prompt for the new session is in
`docs/prompts/MathMode_M6.md`.

## Step M6: Math Quizzes (owner, 29–30 Nov 2026)

Built on branch `claude/math-M6`. Logic in `src/math/records.ts` (points, rating, lanterns, grade, open chapters) and
`src/math/play.ts` (the best result); screens in `src/ui/records-page.ts`, `src/ui/lantern-row.ts`, `src/ui/setup.ts`,
`src/ui/quiz.ts`, `src/ui/math-mode.ts`. The plan changed during M6 (owner, 30 Nov 2026): the Records became Math
Quizzes, a game within the game.

### What was removed
- **All win timers and time measuring** (`clock.ts`, the time records `records.ts`, the Records line of the win popup,
  everything that watched the app being hidden or interrupted). Win times left on a device (`dgm.records.v1`) are taken
  off when the game starts. The win popup's "New postcards" line is removed too (owner).
- **Screen A** ("Before the journey begins…", M4): no question before the start screen; its flag (`dgm.math.asked.v1`)
  is taken off the device.

### The rules
- **One store for the game and Math Quizzes:** a nickname made in either is the same nickname; a chapter done in Math
  Quizzes is done in games too (games offer the next chapters, never it again). Making a nickname in Math Quizzes does not
  switch Math mode on in the game (the game still invites at "Use Bonus card").
- **The age chooses the grade** (owner: grades are American, so people never pick one): 5 = Kindergarten … 13 = Grade 8;
  14 and older start at Grade 6. A nickname's grade is the first grade of its course not all done (or with no chapters
  yet); games serve that grade's chapters and never go back.
- **Open chapters (Quizzes page):** the next 4 chapters not done of the nickname's course (the same ones games offer),
  every chapter already done (to improve it), and every chapter of a grade below the one the age starts at. Every other
  chapter is locked.
- **Every finished quiz counts** (points, lanterns, Gifts). **A chapter keeps its best result** (owner): a retry can raise
  it up to 20 points, never add more; a tie keeps the earlier one. A quiz stopped before its 6th answer keeps nothing.
- **The same quiz screens everywhere:** the introduction first, "See the introduction" on the board and every question,
  Mr. Lin's corrections, the 15-second rule. From the Quizzes page there is no "Choose a chapter".
- **The lantern rating** (owner, M3: lanterns instead of stars; round, like every lantern of the game): 5 of the game's
  round red paper lanterns (gold caps, ribs, tassel); each is 20% of the points of the chapters done, a half lantern
  (lit on its left half) 10%, rounded to the nearest half lantern (65% = 3½, 95% = 5). Lit: the candle glows and it sways;
  unlit: deep red and still, as on the board. "Rating: 73%" is the share in whole %.
- No password on nicknames (a family device); "Delete profile" to come in M7 or M8.

### Screens (all approved, 29–30 Nov 2026)
- **Start screen:** "Play Game" and "Math Quizzes", both blue, side by side ("Let's go!" and "Records" before); the sound
  buttons plain (the icon shows on or off). The Math mode line always shows: "Activate Math mode" while it is off (ticked:
  on at once; each person picks a nickname after "Play Game"), "Deactivate Math mode" while it is on (Mr. Lin asks first,
  as in M4).
- **Math Quizzes** (from the start screen and from the win popup's "Math Quizzes" button): title "Math Quizzes", "Back";
  "The math points and lanterns of each nickname on this device." / "The lanterns light up with the share of all points
  won. A chapter taken again keeps its best result."; "Don't see your nickname? Create new:" with "New nickname", above
  the cards. One card per nickname, in the order they were made: the nickname, "Grade 5", "Rating: 73%", the lanterns,
  "Points: 44 of 60", "Quizzes" (sideways phones: "Rating" above the lanterns on the right). No chapter done: the grade,
  unlit lanterns, "No chapter done yet. The lanterns light up after the first math quiz.", "Quizzes". No nickname: "No
  math records yet." / "Tap New nickname to begin. Every math quiz, here or in a game with Math mode, wins points and
  lights the lanterns." and "New nickname" in the card.
- **New nickname:** Mr. Lin's panel with the festival's lanterns: "Your age", "Your nickname" (M4 texts), then "Your
  nickname is saved" / "Welcome, {nickname}! From now on, your math progress is kept on this device under your nickname,
  in Math Quizzes and in the game." / "I understand", then the list.
- **Quizzes page:** the nickname and "Back"; "‹ Grade 5 ›" at the very top (it opens at the nickname's grade; arrows read
  "Previous grade" / "Next grade"; Kindergarten to Algebra 1); the rating card; "Each chapter with its 6 answers: ▲ right,
  ▼ wrong. A chapter taken again keeps its best result." (▲ / ▼ drawn as the game's marks); "Topic 1 · Place value",
  "Lesson 1.1 · Exponents and powers of ten", one card per chapter: done (points, the 6 answers as the tiles of "Quiz
  complete!", "Try this chapter again"), open (the quiz board's 6 lanterns, "Practise this chapter", or "Coming soon"
  while it has no questions), locked (the lanterns pale and still, "Opens when the chapters before it are done."). A grade
  with no chapters yet: unlit lanterns and "Coming soon".
- **A quiz from the Quizzes page:** stop warning "If you stop now, this quiz is not saved."; end title "Quiz complete!";
  end text "You answered 4 of 6 questions right. You got 12 points!" (first time) · "You answered 5 of 6 questions right.
  You got 17 points, your new best for this chapter!" · "You answered 3 of 6 questions right. You got 7 points. Your best
  for this chapter stays 13 of 20 points." (singular "1 point"); button "Back to the quizzes".
- **In the game:** "Quiz complete!" ends "…You can see your points, gifts and ratings in Math Quizzes."; Mr. Lin's
  invitation (now his first): "The Bonus card works only with Math mode active: a short math quiz lets you use and
  receive Bonus cards, and get the gift of each area. Would you like to activate Math mode now, or another time?"; tip
  T6 (only while Math mode is on): "Your math points and lanterns are kept in Math Quizzes, under your nickname."; the
  Bonus card tip no longer names the Seaside ("Some green squares and the Swap Market may place one in your hands.").
- **Privacy page:** the row "Math mode: whether it is on; for each nickname, the age and the math progress (right or wrong
  for each question of each chapter done, and which question set comes next)" / "To show the right math questions, keep
  each player's math progress and show Math Quizzes"; in section 2 "With Math mode, the game asks each player for an age
  and a nickname (not a real name) to choose the math questions; they stay on your device."; "A Math mode nickname should
  not be a real name."; effective 30 November 2026.
- **Back keys:** Android Back on Math Quizzes is the page's own "Back"; while Mr. Lin asks, his buttons answer; during
  any quiz (in the game too) Back and Esc open "Stop the quiz?".

### Until M9
Only chapter 1.1.3 has questions: the other chapters show "Coming soon", no chapter can be locked yet, and games still
offer the sample lesson (Step M5) to every age.


## Step M7: Gifts (owner, 30 Nov 2026)

Built on branch `claude/math-M7`. The plan, the thresholds, the 55 icons and the texts below are approved.

### The Postcards are eliminated (work step 1)
The album (`src/ui/postcards.ts`), the start screen's "Postcards", the win popup's "Postcard album", the "New postcard!"
stamp, the postcards kept on a device (`dgm.postcards.v1`, taken off when the game starts), the saved game's list of
postcards, the pictures only postcards used (Four, Five and Six Sixes; "Three Sixes" stays for Mr. Lin's sixes tip), the
privacy row and GCD §12's row. **`postcard.mp3` is kept** (owner): it plays when a gift is unlocked.

### Gifts
- **55 icons**, unlocked by a nickname's math points (one year of math is about 3,000 points; owner: rewards often, no long
  gaps). Thresholds: 10, 25, 50, 75, 100, 150, 200, 250, 300, 350, 400, 500, 600, 700, 800, 900, 1,000; then every 200 to
  3,000; then every 250 to 10,000 (the longest wait, 250 points, is about a month).
- **Style (owner):** modern and precious, for 10–15 year olds and older too (pins, badges, rank emblems, rounded sticker
  art, mascots, cozy themes); not 1940s pictures (Teapot, Lotus, Bamboo, Crane, Koi, Dragon were rejected). Sticker art:
  a white die-cut edge, a soft shadow, the game's ink outline, small sparkles. No people.
- **The icons, in order (names approved word for word):** *Cozy Snacks:* Boba Tea 10, Ramen Bowl 25, Dumplings 50,
  Mochi 75, Pancake Stack 100, Taco 150, Donut 200 · *Pocket Pals:* Capybara 250, Axolotl 300, Red Panda 350, Shiba 400,
  Penguin 500, Otter 600, Sloth 700 · *Street Gear:* Headphones 800, Sneakers 900, Skateboard 1,200, Game Controller
  1,400, Instant Camera 1,600, Smartwatch 1,800, E-Scooter 2,200 · *Space Trip:* Rocket 2,400, Ringed Planet 2,600, UFO
  2,800, Astronaut Helmet 3,250, Comet 3,500, Satellite 3,750, Galaxy 4,000 · *Wild Aesthetic:* Mushroom 4,250, Monstera
  Leaf 4,500, Cactus 4,750, Diamonds 5,250, Rainbow Cloud 5,500, Butterfly 5,750, Sunflower 6,000 · *Game Day:*
  Basketball 6,250, Soccer Ball 6,500, Surfboard 6,750, BMX 7,000, Snowboard 7,250, Boxing Gloves 7,750, Racing Helmet
  8,000 · *Legends:* Kitsune 8,250, Phoenix 8,500, Dragon 8,750, Griffin 9,000, Fenrir 9,250, Kraken 9,500, Unicorn 9,750 ·
  *Rank emblems:* Bronze Badge 1,000, Silver Badge 2,000, Gold Badge 3,000, Platinum Badge 5,000, Diamond Badge 7,500,
  Legend Crown 10,000. (Owner changes: Sneakers redrawn, Crystal became Diamonds, Pegasus became Fenrir.)
- **A gift in the game (owner):** the icon inside a very slim frame in the seat's own shape and colour (Blue round, Red
  flower, Green square, Yellow hexagon), so shape and colour are never lost; wherever the token shows. Only for a nickname
  picked in a game (Math mode on); robots keep their tokens; the engine does not change.
- **Unlocking:** a gift is kept once unlocked. Every time a gift is unlocked: "Quiz complete!" adds "You unlocked a gift!
  Visit "Gifts" to see and use it." (two at once: "You unlocked 2 gifts! Visit "Gifts" to see and use them."); in the game,
  back on the board, the note "{nick} unlocked a gift!" with `postcard.mp3`.
- **Where Gifts opens:** the start screen ("Gifts" in place of "Postcards"), the win popup ("Gifts" in place of "Postcard
  album") and Math Quizzes ("Gifts" beside "Quizzes" on each nickname's card).
- **Texts (approved word for word):** "Gifts" · "See gifts" · list intro "Math points unlock gift icons. A player can play
  games with one of their own icons instead of the token." · card "{nick}", "Rating: 73%", "Points: 44 of 60", "Gifts: 2 of
  6" · no nickname: "No gifts yet." / "Gifts belong to nicknames. Make a nickname in Math Quizzes and win math points to
  unlock gift icons." · one player: title "{nick}", "Points: 44 of 60 · Gifts: 2 of 6", "Your icon plays inside your seat's
  colour, so every player is still told apart." · locked: "You need 100 math points to unlock this icon." · unlocked: "Use
  this icon to play games if you want." and "Play with this icon" · chosen: "You play games with this icon." and "Play
  with my token".
- **How players use it:** Gifts → their nickname → "See gifts" → "Play with this icon" on an unlocked icon (one at a time;
  "Play with my token" goes back); in the next game with Math mode on, picking their nickname at "Who plays Blue?" makes
  their token that icon for the whole game, "Continue game" included.
- **Delete nickname (M7):** "Delete this nickname" at the bottom of a nickname's Quizzes page; Mr. Lin asks: title "Delete
  {nick}?", "Deleting this nickname takes its math points, lanterns and gifts off this device. It cannot be undone." (if it
  plays in the saved game: " The saved game it plays in ends too."), buttons "Delete" · "Changed my mind" (the main one).
- **Privacy page:** the Math mode row adds "…, the gifts unlocked and the one chosen". Copyright page: "…rules texts and
  guide;" and "…the gift icons…".

### Forest bonus, changed again (owner, 30 Nov 2026, "memorize"): the bumper is bumped
- When a person sheltered by the Forest's bonus (player 1) is landed on, **player 1 stays and the one who lands (player 2)
  goes back Home**, like a normal bump (no 6 needed to leave Home again, R5). **Robots that land there bounce too.**
  Swaps never bump, so they are not affected. The bonus itself stays as in Step M5: people only, after a quiz, only while
  Math mode is on.
- Notification (approved): "Forest: {q} is safe, and {p} goes back Home." Built at the end of M7 (both engines, their
  tests and a new measurement).
- **Built (work step 9):** both engines (`src/engine/v3/game.ts`, `tools/sim/engine3.mjs`): the one who lands goes Home
  like a bumped player and nothing more happens to them on that move (no square event, no area bonus, no jump on, no
  Dragon Boat ride); a new event "bounced" and its notification; GCD R16 updated; saved games are version 6 (games saved
  before this rule are dropped, as in M5). Measured with `node tools/sim/m5.mjs 100000`: the change is small: a person
  who does every quiz wins 0.2–0.3 points more than before against robots (quiz vs robot 52.9% instead of 52.6%; 2 quiz +
  2 robots 53.4% instead of 53.1%); game lengths change by 0.2 rounds at most.

## Step M8: skipped (owner, 30 Nov 2026)

The owner skips M8 completely: no transfer of math progress (no QR code, no short code) is built. Section 7 stays as the
M1 design only, not part of version 2.0 unless the owner asks for it again.

## Pedagogical rules for every exercise (owner, 2 Dec 2026, very important)

> Owner, 2 Dec 2026: "we can't have same exercises for kindergarten, grade 1 or others … if there is same exercise in
> kindergarten and grade 1 it means that you are creating wrong exercises: not appropriate for grade 1 (too easy) or
> too hard for kindergarten … math exercises are not just text and numbers but also pedagogic logic … pedagogy is a
> science … investigate best practices to create exercises for all grades … then continue setting rules, checking if
> what we did till now complies … no need anymore for my approval since pedagogic rules are not something I can discuss
> or judge." These rules hold for every grade, for every chapter already built (repaired to meet them) and for every
> chapter to come. A chapter that breaks one is not finished. Sources (read 2 Dec 2026):
> [S1] Common Core State Standards for Mathematics, Kindergarten and Grade 1 (thecorestandards.org: K.OA, 1.OA, 1.NBT,
> Glossary Table 1). [S2] IES What Works Clearinghouse, *Teaching Math to Young Children* (2013): teach number and
> operations through a developmental progression. [S3] IES WWC, *Assisting Students Struggling with Mathematics:
> Intervention in the Elementary Grades* (2021): systematic instruction (worked examples, then fewer steps given), a
> well-chosen set of concrete and semi-concrete representations (number lines, strip diagrams, arrays), word-problem
> instruction. [S4] Concrete–representational–abstract (CRA) sequence (practice syntheses, e.g. Bouck, Satsangi & Park
> 2018). [S5] Haladyna, Downing & Rodriguez (2002), multiple-choice item-writing guidelines: plausible distractors drawn
> from common errors, homogeneous options, no clues to the answer, no absurd options. [S6] Rohrer & colleagues,
> interleaved mathematics practice: mixing problem kinds so that consecutive problems need different steps improves
> later performance.

1. **Fit the grade's standards and the chapter's title [S1].** Numbers and thinking match the grade: Kindergarten adds
   and subtracts within 10 with objects and drawings, fluent within 5, decomposes numbers to 10, finds the partner of a
   number to make 10 (K.OA.1–5); Grade 1 works within 20 with unknowns in all positions (1.OA.1), adds three numbers to
   20 (1.OA.2), uses strategies (counting on, making ten, decomposing to a ten, the relation of addition and subtraction,
   easier known sums: 1.OA.6), is fluent within 10, knows the meaning of = and judges equations true or false (1.OA.7),
   finds the unknown in any place of an equation (1.OA.8). The chapter's title gives the range ("up to 10", "to 20").
2. **A developmental progression: never the same exercise in two grades [S2; owner].** A question of a grade never
   repeats a question the grade below can produce (the same kind with the same numbers), and a kind of question of the
   grade below comes back only with numbers past that grade's range. Where a chapter keeps the lower grade's range (a
   Grade 1 chapter "up to 10"), it uses the higher grade's forms: the unknown in other places (change and start
   unknown; "9 = 4 + ___", "___ + 4 = 9"), = as "the same as", true or false, strategies, models of a strategy.
3. **Climb inside the chapter [S3].** Easy, medium and hard really differ: larger numbers, the unknown in a harder place
   (result, then change, then start), fewer supports (model, then numbers only), or one more step. A hard question is
   never only an easy one again.
4. **Representations [S3, S4].** Kindergarten counts things in pictures (concrete); from Grade 1 on, pictures are
   semi-concrete models of a strategy (number lines, ten frames, cube trains, two groups) and number sentences take
   over; a picture appears where the chapter asks for one, never as decoration.
5. **The introduction is a worked example [S3].** It shows the strategy step by step with an example past every
   question's numbers, and never answers a question (a test checks every sum and difference in it).
6. **Word problems by structure [S1 Table 1, S3].** Stories cover the situations of the chapter (add to, take from, put
   together, take apart, compare) with the unknown where the chapter and grade put it; one story sentence set per grade:
   Grade 1 never reuses Kindergarten's story sentences.
7. **Distractors are real errors [S5].** The three wrong answers are mistakes children make (counting the start again,
   adding instead of subtracting, a part for the whole, off by one, tens and ones swapped); options are alike in form
   and length; none is absurd; nothing in the wording points to the answer; exactly one answer is defensible. Each
   correction names the mistake and shows the strategy.
8. **Mixed practice [S6].** Each quiz mixes at least two kinds of question of the chapter's idea, so neighbouring
   questions need different steps; a quiz never asks the same question twice.
9. **One idea per question, the chapter's idea.** Every question practises what the chapter's title says, and asks one
   thing.
10. **Plain words for the reader.** Kindergarten is read aloud by a parent; from Grade 1 on children read: short
    sentences, one idea each, the same words in questions and corrections.

**Checked by tests for every chapter** (`test/math-gk.test.ts`, `test/math-g1.test.ts`, `test/math-check.ts`): exactly
one right answer, worked out again; no question repeated in a quiz; at least two kinds of question per quiz; no sum or
difference of the introduction in a question or answer; the hard questions climb above the easy ones (larger numbers or
a different form); **no Grade 1 question that Kindergarten can produce** (same kind and same numbers), and no
Kindergarten kind in Grade 1 with numbers all within 10. Each new grade is checked against the grade before it in the
same way.

## Step M9: the content, starting with Kindergarten (owner, 30 Nov 2026)

The prompt for the session is `docs/prompts/MathMode_M9.md`. Everything above still counts; these are the owner's
rules for M9:

- **Kindergarten first** (age 5, grade id `gk`), then the other grades in the order the owner gives them.
- **The owner's lists come as images:** the owner sends the Topic / Lesson / Chapter lists as pictures. The session
  reads them and writes them out **exactly** (numbers and full titles, `name` in `data/math/course.json`), shows that
  transcription to the owner for confirmation before it goes into any file, and proposes the short titles (`short`,
  the titles rule of Step M3) for approval.
- **For every chapter the session writes:** the **Introduction** (the explanation: concepts that cover all 6
  questions, from the easiest to the hardest, never answering any of them; its example uses other numbers), the **6
  questions** (2 easy 1 point, 2 medium 3 points, 2 hard 6 points; 4 answers each, exactly one right) and the
  **Corrections** (for each wrong answer, the line for that mistake, then "Right answer:" and why), in the format of
  `data/math/g5/1.1.3.json` (Step M2).
- **Number or words:** a number chapter gets a question generator with the approved questions as its set 1 and question
  types, and a test that checks every question it can make (Step M3, M3b); a word or idea chapter gets 5 blocks of 6
  new problems, no generator (Content safety).
- **Approval:** every text, word for word, before it goes into a file (the owner's rules); one chapter at a time.
- **Everything else works as already built** (quizzes, points, lanterns, Gifts, the 15-second rule, best results).
- **Browser checks once per grade (owner, 3 Dec 2026).** The full browser checks (35, about 40 minutes) test the game
  itself (whole games, every screen at 22 sizes, the published build), not the chapters: they run once per grade,
  before its merge. Per Topic: the unit tests (the long question check on the new Topic only), plus phone-size
  screenshots of the affected questions when a Topic changes the quiz screen or adds a new kind of picture.
- **A confusing chapter title: ask for examples (owner, 2 Dec 2026, very important).** If a session does not understand
  what a chapter's title means, it never guesses by making up exercises: it asks the owner for examples of that
  chapter's exercises (as the owner gave for a confusing Kindergarten title) and builds the other chapters meanwhile.
  This is for rare cases only, when a title is really confusing; clear titles are built without asking.

### Working rules for every M9 session (owner; collected here on 3 Dec 2026 at the owner's request)

> Owner, 3 Dec 2026: "include in md all and i mean all recommendations like browser check only on end of grade,
> pedagogy check, not similar kindergarden and grade check and so on. make sure all these rules are also in md". Each
> rule below was given by the owner on the date shown; where one differs from an older line above, this one counts.

**How to talk and decide**
- **Short, plain answers** (30 Nov 2026): the owner is on a limited plan; no repeated research, no long logs.
- **STOP means stop at once.** A yes/no question is answered with yes or no first.
- **Technical decisions are Claude's**: never ask the owner to choose between technical options.
- **Never guess**: verify in the code, the docs or what the owner sends (images included); when unsure, ask.
- **A confusing chapter title** (2 Dec 2026): ask the owner for example exercises (the rule above); rare cases only.
- **"memorize"** (29 Nov 2026): save it to memory AND write it into this file, with the Topic's commit.
- **Nothing new goes into this file's rules before the owner approves the text** (2 Dec 2026: "never submit rules
  without approval"): show a new rule in chat first, word for word, saying where it comes from. The Topic records in
  "Done in M9" follow the owner's standing approval of the method; new rules never do.

**How to work through a grade**
- **Work independently for a whole Topic** (30 Nov 2026: "work independently for whole topic. I know now your methods
  and approve. If you have any questions stop and ask. If not secure, stop and ask. Otherwise go ahead and finish the
  topic."). This replaces the approval lines of the list above: no confirmation round for the transcription, the short
  titles, a chapter, a text or a picture; stop and ask only when unsure.
- **One commit and push per Topic, at its end, only after every check passed.** Never a commit in the middle of a
  Topic; when a hook asks for one, answer in one line that it comes at the end of the Topic. Never a pull request or a
  merge unless the owner asks. All of a grade stays on the M9 branch until the owner asks for its merge.
- **A short report after each Topic** (what was built, created chapters and assumptions, what was fixed, what is
  still open), then wait for the owner's next images.
- **Check every 15 minutes whether something is blocked** (2 Dec 2026: "time is crucial … you have to check every 15
  minutes if something is blocked in process"): while anything long runs (file writing, tests, browser checks), look
  at least every 15 minutes for new output, CPU use and leftover processes, and act at once if it hangs; never chain a
  step that could hang in front of long steps; look for leftover jobs before starting the browser checks; give the
  browser checks a 2-hour limit; tell the owner at once when the timing is off.

**Checks**
- **Unit tests per Topic, the long check on the new Topic only** (2 Dec 2026: "check only the new topics, not grade 1
  the whole thing every time"): the long test (thousands of quizzes per chapter) runs on the newest Topic of the grade;
  `MATH_ALL=1` runs every chapter of every grade, once before a merge, or when shared question makers change.
- **The full browser checks once per grade, before its merge** (3 Dec 2026; the rule above): never per Topic. Per
  Topic, only when the quiz screen changes or a new kind of picture comes: screenshots of the affected questions at
  390 × 844, 360 × 640 and 844 × 390, looked at before the commit.
- **Pedagogy checks for every exercise** (2 Dec 2026): "Pedagogical rules for every exercise" above, all of them, for
  every chapter; the tests enforce them, and a Topic is finished only when they pass.
- **Never the same exercise in two grades** (2 Dec 2026: "we can't have same exercises for kindergarten, grade 1 or
  others"): each grade is harder than the one below (harder forms, the unknown elsewhere, strategies, larger numbers);
  every chapter is checked against the grade below by the tests (`repeatsBelow`), and the next grade will be checked
  against Grade 1 in the same way.
- **The introduction teaches all 6 questions and never answers one** (29 Nov 2026): the tests check it.

**Content**
- **No audio from Grade 1 on** (1 Dec 2026): no voice clips, no speaker, no "listen" questions; Kindergarten keeps its
  voice.
- **Grade 1 word problems use generators, like Kindergarten** (owner, 1 Dec 2026). At the first Grade 1 Topic with
  geometry, measurement, time or other idea chapters, ask the owner once, before building it, whether they use
  generators too or the 5 hand-written blocks of "Content safety", and record the answer here. Each new grade asks
  again. Grade 1 answer (owner, 3 Dec 2026, at Topic 12 "Measure Lengths"): generators, like Kindergarten.
  Grade 2 answer (owner, 3 Dec 2026, at Topic 1): word problems and the other idea chapters use generators, like
  Kindergarten and Grade 1 (Grade 2's own story sentences; only names, things and numbers change).


### Done in M9 (owner, 30 Nov 2026)

- **Kindergarten, Topic 1 "Numbers 0 to 5"** (the owner's images, transcribed and approved with their short titles):
  Lessons 1.1–1.10, **33 chapters** in `data/math/course.json` (30 from the owner's lists, the "Also consider" items
  counted as chapters after the numbered ones; 3 created for the lessons the list gives none: 1.1.1 "Count lanterns - up
  to 3", 1.4.1 "Count lanterns - up to 5", 1.7.1 "Find zero - 0 to 5"). One Topic at a time (owner).
- **Picture questions** (owner: "be creative", like an online counting exercise): a question can carry a picture drawn
  by the code from its numbers (`pic` in the chapter file, `src/render/art-count.ts`): a frame of boxes, or strings of
  festival lanterns at dusk. Lit paper lanterns, gentle sway; **each colour has its own shape** (red round, yellow tall,
  green wide), so colour is never alone. Answers that are small whole numbers are shown in counting order (1, 2, 3, 4),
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
  lanterns"). Easy: one string, 1–3 lanterns of one colour, the two easy numbers differ. Medium: one string of 4 lanterns
  in two colours, count one colour (1–3). Hard: two strings, 4 lanterns, the asked colour on both (2–3). Only numbers,
  colours, order and counting words change. `test/math-gen-count.test.ts` checks all 264 questions it can make (one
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
- **Topic 5 "Classify and Count Data"** (owner's list, 9 chapters 5.1.1 to 5.4.1): sorting by colour (the festival
  lanterns, whose colours also have their own shapes, so colour is never alone; "Which string is sorted by colour?",
  "How many groups?"), same and different (one thing, its shape and size; groups all the same or with one different),
  sorting into two groups, sewing buttons with 2 or 4 holes (their colour only for variety), sort and count three kinds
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
  colours, addition pictures: two groups with a + between them), adding to, taking apart ("This train has 7 cubes. 4 are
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
  (a cube train in two colours, "8 is 3 and ___", "3 + ___ = 8", which sentence shows how the train is taken apart, a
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
  (`src/render/art-shapes.ts`): flat shapes cut out of coloured paper (circle, triangles of three kinds, square,
  rectangles, hexagon, and the look-alikes: oval, half circle, diamond, trapezoid, slanted shape, pentagon, octagon, a
  shape with a curved side, an open shape), shaded solid shapes (sphere, cube, cone, cylinder, and as wrong answers a
  long box and a pyramid), things shaped like them (clock, cookie, flag, sandwich, window, picture frame, door,
  envelope, honeycomb, nut; ball, orange, dice, gift, ice cream, party hat, can, candle), mixed groups, a wooden shelf
  of two rows, and pairs on a table (front and back). Questions: flat or solid, "Which shape is a circle?" (turned,
  coloured, big or small: still the shape), "Which shape is not a triangle?", counting a kind among look-alikes,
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
  rows, a train of two colours; "Which picture shows a double?", "Which is a doubles fact?", "Which double makes 8?"),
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
  colours as in life, the value written). Quiz screen: a picture question with picture answers, wider than tall, now
  puts the question on the left and the answers 2 × 2 on the right (`qpic` in `src/ui/quiz.ts`; before, the answers
  were cut off). The Topic 13 forms sit first in `checkG1`.
- **Grade 1, Topic 14 "Reason with Shapes and Their Attributes"** (owner's list, 25 chapters 14.1.1 to 14.9.2, none
  created: every "Also consider" is a chapter: 14.2.5, 14.6.2, 14.7.5). Generators, like Kindergarten (the owner's
  answer above). Common Core 1.G.A.1 and 1.G.A.2, above Kindergarten's naming and counting sides: any shape on dot paper,
  turned or slanted (sides and vertices to 8, a point on a straight side is no vertex), what every triangle, square,
  rectangle or hexagon has, what two shapes share or only one has, open and closed, sorting rules and the odd one out,
  square corners and equal sides (a square is a rectangle, a rectangle need not be a square), why a shape is or is not
  one (open, unequal sides, the wrong count; colour, size and turning never matter), riddles, straws; composing with up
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
  none created). The "also consider" titles became 8.2.4, 8.4.2, 8.4.3, 8.6.3, 8.6.4, 8.7.2, 8.7.3 and 8.8.2; the grey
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
- **The next session** (Grade 3, when the owner sends it; its set-up follows Grade 2's in `docs/prompts/MathMode_M9_G2.md`): its prompt is `docs/prompts/MathMode_M9_G2m.md`, with every working rule, the owner's decisions and every technical note; the owner's working rules are in "Working rules for every M9
  session" above.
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
  7–9 Kindergarten, 11 and up the Grade 5 lesson; owner's OK needed; age 6 is now served Grade 1, which has chapters); the voice credit on the copyright and licences
  pages (wording for approval).
