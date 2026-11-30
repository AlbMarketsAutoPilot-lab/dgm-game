// Math mode (docs/prompts/MathMode.md): the course and its chapters, from data/math/ (owner-approved texts, M2).
// Independent of the game engine: nothing here knows the board or the rules.
import courseJson from "../../data/math/course.json";
import { powerOfTenQuiz } from "./gen-power-of-ten";
import { countLanternsQuiz } from "./gen-count-lanterns";
import type { CountPic } from "../render/art-count";
import { GK } from "./gk";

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
  /** A counting picture shown with the question (Kindergarten, M9): drawn from its numbers. */
  pic?: CountPic;
  /** The voice clip that reads the question aloud (src/assets/voice/<say>.mp3), with the speaker button. */
  say?: string;
  /** What the clip says when it is not the question itself (a number to hear: "Three."). */
  speak?: string;
  /** Picture answers (M9): each option's picture, by the option's text (the button shows the picture; the text names it
   * for screen readers and in the correction). */
  optionPics?: Record<string, CountPic>;
  /** Show the answers shuffled even when they are small numbers (where counting order would give the answer away). */
  shuffle?: boolean;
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
  /** The voice clip that reads the introduction aloud (Kindergarten, M9), with the speaker button. */
  say?: string;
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

/** Number chapters with a question generator (new numbers every time, answers worked out by the code; M2/M3b). */
const GENERATORS: Record<string, (rnd: () => number) => Question[]> = {
  "g5-1.1.3": powerOfTenQuiz,
  "gk-1.1.1": countLanternsQuiz,
  ...Object.fromEntries(GK.map((c) => [c.id, c.quiz])),
};

/** The 6 questions of a new quiz on this chapter: generated where the chapter has a generator; a word or idea chapter
 * gives the nickname's block (1–5, in turn: Content safety); else a fixed set at random. */
export function questionsFor(ch: Chapter, rnd: () => number = Math.random, block?: number): Question[] {
  const gen = GENERATORS[ch.id];
  if (gen) return gen(rnd);
  if (ch.kind === "words" && block !== undefined) return ch.sets[(block - 1) % ch.sets.length].questions;
  return ch.sets[Math.floor(rnd() * ch.sets.length)].questions;
}
