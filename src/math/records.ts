// Math mode, what the Records show (M6, docs/prompts/MathMode.md §5, owner 29 Nov 2026): per nickname, the math points
// and the lantern rating, worked out from what a nickname keeps (right or wrong per question of each chapter done, the
// first time it was done in a game). No DOM, no game engine.
import { COURSE, type ChapterEntry, type Level } from "./course";
import { GRADES, adult, courseFor, type MathPerson } from "./progress";
import { OFFER } from "./play";

/** A chapter's 6 questions, always in this order (MathMode.md Step M2): 2 easy, 2 medium, 2 hard. */
export const LEVELS: Level[] = ["easy", "easy", "medium", "medium", "hard", "hard"];
export const POINTS: Record<Level, number> = { easy: 1, medium: 3, hard: 6 };
/** A chapter's points in all (1 + 1 + 3 + 3 + 6 + 6). */
export const CHAPTER_TOTAL = LEVELS.reduce((a, l) => a + POINTS[l], 0);

/** The points of a chapter done, from its right/wrong string ("101101" = 13). */
export const chapterPoints = (done: string): number => [...done].reduce((a, c, i) => a + (c === "1" ? POINTS[LEVELS[i]] : 0), 0);

/**
 * The lanterns lit, in half lanterns (0–10), from the share of all points won (owner, 29 Nov 2026): each lantern is 20%,
 * a half lantern 10%, rounded to the nearest half lantern (65% = 3½, 95% = 5).
 */
export const halvesLit = (points: number, total: number): number => (total > 0 ? Math.round((points * 10) / total) : 0);

export interface Score {
  points: number;
  total: number;
  /** The share of all points won, in whole % ("Rating: 73%"; owner, 29 Nov 2026). */
  percent: number;
  /** Half lanterns lit (0–10). */
  halves: number;
  /** The chapters done, in course order, with their right/wrong string. */
  chapters: { entry: ChapterEntry; done: string; points: number }[];
}

/** A nickname's points and lanterns. Chapters no longer in the course are left out. */
export function scoreOf(p: MathPerson, course: ChapterEntry[] = COURSE): Score {
  const chapters = course.filter((e) => e.id in p.done).map((entry) => ({ entry, done: p.done[entry.id], points: chapterPoints(p.done[entry.id]) }));
  const points = chapters.reduce((a, c) => a + c.points, 0), total = chapters.length * CHAPTER_TOTAL;
  return { points, total, percent: total > 0 ? Math.round((points * 100) / total) : 0, halves: halvesLit(points, total), chapters };
}

/** The grades' names as the game shows them (owner, 30 Nov 2026: as in the course). */
export const GRADE_NAMES: Record<string, string> = {
  gk: "Kindergarten", g1: "Grade 1", g2: "Grade 2", g3: "Grade 3", g4: "Grade 4", g5: "Grade 5", g6: "Grade 6", g7: "Grade 7",
  g8: "Grade 8", alg1: "Algebra 1",
};

/**
 * A nickname's grade now (owner, 30 Nov 2026): the first grade of its course (from the age) with a chapter not yet done,
 * or with no chapters in the course yet (they come in M9). Games serve this grade's chapters, never a lower one; when
 * every grade is done, the last one.
 */
export function gradeOf(p: MathPerson, course: ChapterEntry[] = COURSE): string {
  const grades = courseFor(p.age);
  for (const g of grades) {
    const chapters = course.filter((e) => e.grade.id === g);
    if (!chapters.length || chapters.some((e) => !(e.id in p.done))) return g;
  }
  return grades[grades.length - 1];
}

/** The grade under a nickname on the Records page: its grade now; 14 and older: "Grade 8 and Algebra 1" (owner, 23 Dec 2026). */
export const gradeLine = (p: MathPerson, course: ChapterEntry[] = COURSE): string =>
  adult(p.age) ? courseFor(p.age).map((g) => GRADE_NAMES[g]).join(" and ") : GRADE_NAMES[gradeOf(p, course)];

/**
 * A chapter on the Quizzes page (owner, 30 Nov 2026): "done" (open to try again: the best result is kept); "open": one of
 * the next 4 chapters of the nickname's course not yet done (the same ones games offer), or any chapter of a grade below
 * the one its age starts at, and for 14 and older every chapter (owner, 23 Dec 2026); "locked": every other chapter, until the chapters before it are done.
 */
export function chapterState(p: MathPerson, e: ChapterEntry, course: ChapterEntry[] = COURSE): "done" | "open" | "locked" {
  if (e.id in p.done) return "done";
  if (adult(p.age)) return "open";
  const grades = courseFor(p.age);
  if (GRADES.indexOf(e.grade.id) < GRADES.indexOf(grades[0])) return "open";
  const next = course.filter((c) => grades.includes(c.grade.id) && !(c.id in p.done)).slice(0, OFFER);
  return next.some((c) => c.id === e.id) ? "open" : "locked";
}
