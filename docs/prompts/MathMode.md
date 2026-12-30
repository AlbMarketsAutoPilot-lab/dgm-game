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
- **The quiz covers the whole game screen** (the board is hidden on both sides). It keeps the game's design and colors.
  It looks like a **Jeopardy board** (squares like the game's board, in design only).
- **Structure:** Topic / Lesson / Chapter, with strict numbering, e.g. Topic 1 "Understanding place value" → Lesson 1.1
  "Patterns with Exponents and Powers of Ten" → Chapters 1.1.1 "Evaluate powers of ten", 1.1.2 "Write powers of ten with
  exponents", 1.1.3 "Multiply a whole number by a power of ten", 1.1.4 "Understanding powers of ten"; then Lesson 1.2
  "Understand Whole-Number Place Value" → 1.2.1 "Convert between standard and expanded form", and so on. **No person is
  ever served chapters out of their order.**
- **Choosing:** each quiz first shows **4 chapters**: the next 4 not yet done, in course order. A chapter done in a game
  is never offered again in games (it can be practiced from the Records). Example, first quiz: 1.1.1–1.1.4; after doing
  1.1.2 the next quiz offers 1.1.1, 1.1.3, 1.1.4 and 1.2.1. **14 and older** (owner, 23 Dec 2026): the next 2 of Grade 8
  and the next 2 of Algebra 1; when one has fewer than 2 left, the other fills up the 4. Their chapter cards also name the grade
  ("Grade 8 · Lesson 1.1 · …"), as both grades have a 1.1.1.
- **A chapter has 6 questions:** 2 easy (1 point each), 2 medium (3 points each), 2 hard (6 points each); 20 points in
  all. The person picks them in any order. Each has **4 answer buttons**.
- **Introduction** before the questions: the concept in brief and an example (useful to parents who forgot).
- **Correction** after a wrong answer: what was wrong, what is right and why. A right answer gives the points and the
  person picks the next question.
- **Valid quiz = all 6 answered** (right or wrong). Then the bonus (receive a card, use a card, the area bonus), the
  points, and a line like "You got 12 points! You can see your points, gifts and ratings in the Records."
- **Dismiss at any time** (a button): a warning first ("if you stop now you will not get the bonus"), with "Dismiss
  quiz" (back to the game, no bonus) and "Continue quiz". Unanswered questions count as wrong for the stars.
- **No waiting** (owner, 16 Dec 2026, replaces the 15-second rule: "remove the 15 seconds wait between questions. my
  approach in the future will be different not to force math in any way"): an answer is taken at once and a correction
  closes at once. **No visible timer, no time limit, no auto-dismiss:** only the person closes anything. "Dismiss quiz" works at any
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
- Proposed (M7): thresholds 50, 100, 250, 500, 1000, 2000 (a perfect chapter is 20 points); the seat's color stays as
  a ring around the icon, so two players with the same icon are still told apart and color is never alone.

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
- To check in M8: a QR library usable under its license and fully offline; whether the Android and Windows apps need a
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
- Screen A, B (age), C (nickname), D (welcome), E (nickname each game): texts as approved; ages 14–17 are like
  grown-ups (Grade 8 and Algebra 1, both open from the start; owner, 23 Dec 2026).
- **Screen A (approved, word for word):** asked once on the device, after "How to play" and before the start screen,
  in Mr. Lin's panel with the Bonus card picture. Title "Math mode"; "Before the journey begins, traveler: would you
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
  counts double · **Seaside** swap with the next traveler ahead if within ten squares, otherwise nothing (area bonuses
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
  the Forest, no traveler can bump you back Home." (shortened by the owner to keep the 2-sentence rule) · Mountains:
  unchanged · Seaside: "At the Seaside they say, "The waves behind push the waves ahead." If the next traveler ahead is
  within ten squares, you change places." · Big City: "In the Big City they say, "Strike while the iron is hot." As soon
  as your turn ends, you play one more whole turn: the city never stops, and neither do you."
- **Notifications:** "{p} goes on without the Bonus card." · "{Area}: {p} goes on without the bonus." · "Countryside: {p}
  rolls once more." · "Forest: {p} shares the square with {q}." · "Seaside: nobody within ten squares ahead of {p}." ("ten"
  in words: no number above 6 in texts) · "Big City: {p} plays one more turn after this one." · "{p} plays one more turn."
- **How to play:** Bonus card page, added at the end: "**With Math mode**, a short quiz comes before each card you use or
  receive." Areas page: "The board has **6 areas**. The first time you enter a new area with your own roll, a short math
  quiz wins you its bonus: one more roll, safety from bumps, a double roll, a swap with the traveler ahead, or one more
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
- **The age chooses the grade** (owner: grades are American, so people never pick one): 5 = Kindergarten … 13 = Grade 8.
  From there everyone goes up grade by grade, so every age can reach Algebra 1. **14 and older** (14 to 100; owner, 23 Dec
  2026) follow no school grade: Grade 8 and Algebra 1 are both open from the start, and the Records page shows
  "Grade 8 and Algebra 1" under their nickname. A nickname's grade is the first grade of its course not all done (or with no chapters
  yet); games serve that grade's chapters and never go back.
- **Open chapters (Quizzes page):** the next 4 chapters not done of the nickname's course (the same ones games offer),
  every chapter already done (to improve it), and every chapter of a grade below the one the age starts at; for 14 and older, every chapter. Every other
  chapter is locked.
- **Every finished quiz counts** (points, lanterns, Gifts). **A chapter keeps its best result** (owner): a retry can raise
  it up to 20 points, never add more; a tie keeps the earlier one. A quiz stopped before its 6th answer keeps nothing.
- **The same quiz screens everywhere:** the introduction first, "See the introduction" on the board and every question,
  Mr. Lin's corrections (the 15-second rule was removed on 16 Dec 2026: "No waiting", §4). From the Quizzes page there is no "Choose a chapter".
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
  complete!", "Try this chapter again"), open (the quiz board's 6 lanterns, "Practice this chapter", or "Coming soon"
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
- **A gift in the game (owner):** the icon inside a very slim frame in the seat's own shape and color (Blue round, Red
  flower, Green square, Yellow hexagon), so shape and color are never lost; wherever the token shows. Only for a nickname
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
  color, so every player is still told apart." · locked: "You need 100 math points to unlock this icon." · unlocked: "Use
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
8. **Mixed practice [S6].** Each quiz mixes at least two kinds of question of the chapter's idea, so neighboring
   questions need different steps; a quiz never asks the same question twice.
9. **One idea per question, the chapter's idea.** Every question practices what the chapter's title says, and asks one
   thing.
10. **Plain words for the reader.** Kindergarten is read aloud by a parent; from Grade 1 on children read: short
    sentences, one idea each, the same words in questions and corrections.

11. **Answer place (owner, 10 Dec 2026, from the audit).** For number answers, the right number is as often the
    smallest, the second, the third or the biggest of the four options: the wrong numbers are real mistakes from both
    sides of it (near numbers only where a side has too few, each correction saying how far off it is). Questions that
    ask "which" or "could" keep their own mistakes. Checked by `test/math-place.test.ts`.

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
- **Everything else works as already built** (quizzes, points, lanterns, Gifts, best results; the 15-second rule was removed on 16 Dec 2026).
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
- **Few tokens, never less quality** (owner, 17 Dec 2026: "we have to be very careful with token spending in claude.ai
  pro plan so each step of work and each session should spend less possible tokens without loosing quality"): one
  Topic per session; read only what the session card names, by parts; no subagents or web searches; print little; tests
  once each; and every new session card ends with a prompt that also suggests the owner's settings for that session
  (effort, what to read). The details are in the newest session card (`MathMode_M9_G5.md`, "Spend few tokens").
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
  Grade 3 answer (owner, 11 Dec 2026, at Topic 6 "Connect Area to Multiplication and Addition"): generators, like the
  grades below (Grade 3's own story sentences).


### Owner's changes of 16 Dec 2026 (Grade 3 Topic 17 session)

> Owner, 16 Dec 2026: "include in written md all changes we made including double measurements and us language (if
> not done yet) so following sessions know what to do correctly". Each line names where it came from.

- **Units: Metric and US** (owner, 11 Dec 2026; text approved in chat). Every question with a measurement unit has two
  versions, Metric and US, each with its own whole numbers: never a conversion ("5 inches (12.7 cm)"), never both
  systems in one question. Pairs: inch-centimeter; foot and yard-meter; mile-kilometer; cup, quart and gallon-milliliter
  and liter; ounce and pound-gram and kilogram. Grade 3 liquid volume and mass are metric in Common Core; their US
  version uses US units. The player chooses "Metric" (the default) or "US" on the quiz's introduction, and the choice
  is kept on the device; there is no third choice. A chapter whose title names a unit keeps its title; its Metric
  version uses the nearest metric step (a quarter inch becomes a half centimeter), noted in the chapter's record. The
  tests work out every answer again in both systems. A changed Kindergarten question with a voice needs a new clip:
  list the clips for the owner, who decides.
  - Built (step 1, 16 Dec 2026): `src/math/units.ts` (saved as `dgm.units.v1`, listed in the privacy page); a chapter's
    generator file gives its US version as `us: { intro, quiz }` (`GkChapter`), make-gk writes it into the chapter
    file, `inUnits(ch, u)` in course.ts picks it, and the "Units: Metric | US" switch shows on the introduction only
    when the chapter has a US version; switching rebuilds the quiz, and it is locked once a question is opened.
  - Every new Topic with units is built with both systems from the start (Grade 4 on, and every grade after it).
  - The older Topics' conversion is done (owner, 17 Dec 2026): every Grade 2 and Grade 3 chapter with a measurement
    unit has its US version, each Topic checked and committed on its own; Grade 4 was built with both. Kindergarten and
    Grade 1 have no standard units (they compare with things such as cups of water or steps), so nothing there needed
    converting. Only future Topics need Metric and US.
- **US English in all written text** (owner, 16 Dec 2026: "as us language is more popular than uk language then i want
  all written language in us. correct all parts that are in british language such as "Practise" to "Practice" and so
  on ... (ignore changes in voice commands in kindergarten)"). Done on 16 Dec 2026 in the game, the chapters, the public
  pages, the code and the docs: color, center, gray, neighbor, traveler, labeled, practice, license, favorite, and US
  words (soccer, not football). Every new text is in US English. The Kindergarten voice clips are not changed: the two
  questions voiced as "...by colour" now read "color" and keep their clips (the same sound; `say` names the clip).
- **"Don't show this again", per game** (owner, 16 Dec 2026: "include a check mark "Dont show this again" in all bonus
  activation through math mode popups inside game ... this will be per game basis not per device ... At the start of
  each new game Bonus cards popups should be activated"). Mr. Lin's three invitations (use a Bonus card, receive one,
  an area bonus) have the check mark; ticked with "Not now", they stop for the rest of that game (kept when the game is
  saved and continued) and come back in every new game. Ticked with "Yes", Math mode turns on as before.
- **Math Quizzes page** (owner, 16 Dec 2026, "Tap Quizzes agreed"): its line ends "Tap Quizzes to start learning Math."
- **Grade 3 for everyone** (owner, 16 Dec 2026: "all visitors should be able to play grade 3 in web since grade 3 topic
  17 was the last one and all grade 3 is finished"): merged to main after the end-of-grade checks. Next: Grade 4
  Topic 1 in a new session, from `docs/prompts/MathMode_M9_G4.md`.

### Done in M9 (owner, 30 Nov 2026)

Every Topic record (Kindergarten, Grade 1, Grade 2 and on) is in `docs/prompts/MathMode_done.md`; new records go
there. A new session starts from `docs/prompts/MathMode_M9_G4.md` (the session card).

## New area bonuses, Bonus cards without Math mode (owner, 30 Dec 2026)

**These rules replace the parts of sections 2 and 3 and of Steps M4, M5 and M7 about Bonus cards and area bonuses.** The
rules are in `docs/GCD.md` §8.2a (R4, R6, R14, R16), measured in `docs/analysis/area_bonuses_measure.md`.

- **Bonus cards never need Math mode.** People use and receive them from the start, with no quiz and no question. The
  popups that asked for Math mode or a quiz for a card are gone.
- **Area bonuses** stay for people with Math mode on, one quiz each, once per game. Home Town: nobody can bump you there.
  Forest: the fallen tree does not block you once. Seaside: swap with the next traveler ahead at the Seaside. Big City: a
  Bonus card if you have none. Countryside and Mountains are as before.
- **Home Town's timing** (owner): asked on the first move out of Home. Taken at once, it works before any other player
  moves; not taken then, it is lost. Only the bonus of the player who stands on the square counts.
- **A bonus that cannot work** (owner: "we promised bonus with math so not mentioning it is not fair"): no quiz; Mr. Lin
  says why. With Math mode off he says nothing, as nothing was promised.
- **Math mode off in Home Town:** the invitation comes there too, and tells of the bonuses in the areas ahead.
