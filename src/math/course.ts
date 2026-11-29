// Math mode (docs/prompts/MathMode.md): the course and its chapters, from data/math/ (owner-approved texts, M2).
// Independent of the game engine: nothing here knows the board or the rules.
import courseJson from "../../data/math/course.json";

export type Level = "easy" | "medium" | "hard";

export interface WrongOption {
  option: string;
  /** What was wrong with this option (shown after it was picked). */
  text: string;
}

export interface Question {
  level: Level;
  points: number;
  question: string;
  answer: string;
  wrong: WrongOption[];
  /** Shown after the label "Right answer:". */
  right: string;
}

export interface IntroPart {
  heading: string;
  /** Plain text; a new line is a line break, **…** is bold. */
  text: string;
}

export interface Chapter {
  id: string;
  number: string;
  name: string;
  kind: "number" | "words";
  intro: IntroPart[];
  sets: { questions: Question[] }[];
}

export interface ChapterEntry {
  id: string;
  number: string;
  /** The full title (the owner's course list). */
  name: string;
  /** The short title the game shows (owner-approved). */
  short: string;
  /** The chapter's file under data/math/, once its texts are approved. */
  file?: string;
  lesson: { number: string; name: string; short: string };
  topic: { number: string; name: string; short: string };
  grade: { id: string; name: string };
}

interface CourseFile {
  grades: {
    id: string;
    name: string;
    topics: { number: string; name: string; short: string; lessons: { number: string; name: string; short: string; chapters: { id: string; number: string; name: string; short: string; file?: string }[] }[] }[];
  }[];
}

const files = import.meta.glob<Chapter>("../../data/math/*/*.json", { eager: true, import: "default" });

/** Every chapter of the course, in course order (never served out of it). */
export const COURSE: ChapterEntry[] = [];
for (const g of (courseJson as CourseFile).grades)
  for (const t of g.topics)
    for (const l of t.lessons)
      for (const c of l.chapters)
        COURSE.push({ ...c, lesson: { number: l.number, name: l.name, short: l.short }, topic: { number: t.number, name: t.name, short: t.short }, grade: { id: g.id, name: g.name } });

/** The chapter's texts, or null while it has none yet. */
export function loadChapter(e: ChapterEntry): Chapter | null {
  return e.file ? files[`../../data/math/${e.file}`] ?? null : null;
}
