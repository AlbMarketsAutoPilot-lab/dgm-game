// Math mode, the quiz in the game (M5, docs/prompts/MathMode.md §4): which chapters a nickname is offered and what is
// kept after a quiz. No DOM, no game engine. Owner, 29 Nov 2026: a quiz dismissed before its 6th answer keeps nothing
// (no bonus, nothing in Math Quizzes) and its chapter is offered again, from the beginning.
import { COURSE, hasTexts, type ChapterEntry } from "./course";
import { adult, courseFor, nextBlock, type MathPerson } from "./progress";
import { chapterPoints } from "./records";

/** How many chapters a quiz offers (§4). */
export const OFFER = 4;

/** The sample chapter (M2): until the content of M9 is in, the stand-in when none of the next chapters has its
 * questions yet (owner, 29 Nov 2026: test only, removed in M9). */
export const SAMPLE = "g5-1.1.3";

/** The next 4 chapters of the person's course not yet done in a game, in course order (never out of it). 14 and older
 * (owner, 23 Dec 2026): the next 2 of Grade 8 and the next 2 of Algebra 1; when one has fewer left, the other fills up
 * the 4. When none of them has its questions yet: the lesson of the sample chapter (test only, until M9). */
export function offerFor(p: MathPerson, course: ChapterEntry[] = COURSE): ChapterEntry[] {
  const grades = courseFor(p.age);
  const left = course.filter((e) => grades.includes(e.grade.id) && !(e.id in p.done));
  let next = left.slice(0, OFFER);
  if (adult(p.age)) {
    const [a, b] = grades.map((g) => left.filter((e) => e.grade.id === g)), half = OFFER / 2;
    next = [...a.slice(0, Math.max(half, OFFER - b.length)), ...b.slice(0, Math.max(half, OFFER - a.length))];
  }
  if (next.some(hasTexts)) return next;
  const s = course.find((e) => e.id === SAMPLE);
  return s ? course.filter((e) => e.grade.id === s.grade.id && e.lesson.number === s.lesson.number).slice(0, OFFER) : next;
}

/** A quiz's result: its chapter, whether all 6 were answered, right or wrong per question in the chapter's order. */
export interface Played {
  chapter: string;
  done: boolean;
  right: (boolean | null)[];
}

/** The person after a quiz: a finished quiz keeps right or wrong per question (a chapter's best result),
 * and a word or idea chapter moves on to its next block; a quiz not finished keeps nothing. */
export function afterQuiz(p: MathPerson, r: Played, kind: "number" | "words"): MathPerson {
  if (!r.done || r.right.length !== 6 || r.right.some((x) => x === null)) return p;
  // the best result counts (owner, 30 Nov 2026): a chapter taken again keeps the better of its two results (a tie keeps
  // the earlier one), so a retry can raise a chapter up to 20 points but never adds more
  const now = r.right.map((x) => (x ? "1" : "0")).join(""), before = p.done[r.chapter];
  const done = before !== undefined && chapterPoints(now) <= chapterPoints(before) ? p.done : { ...p.done, [r.chapter]: now };
  const block = kind === "words" ? { ...p.block, [r.chapter]: nextBlock(p, r.chapter) } : p.block;
  return { ...p, done, block };
}
