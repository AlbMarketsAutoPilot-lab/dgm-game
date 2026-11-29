// Math mode, what the Records show (M6, docs/prompts/MathMode.md §5, owner 29 Nov 2026): per nickname, the math points
// and the lantern rating, worked out from what a nickname keeps (right or wrong per question of each chapter done, the
// first time it was done in a game). No DOM, no game engine.
import { COURSE, type ChapterEntry, type Level } from "./course";
import type { MathPerson } from "./progress";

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
