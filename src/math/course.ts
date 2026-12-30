// Math mode (docs/prompts/MathMode.md): the course and its chapters, from data/math/ (owner-approved texts, M2).
// Independent of the game engine: nothing here knows the board or the rules.
import courseJson from "../../data/math/course.json";
import { powerOfTenQuiz } from "./gen-power-of-ten";
import { countLanternsQuiz } from "./gen-count-lanterns";
import { safeQuiz } from "./safe";
import type { CountPic } from "../render/art-count";
import type { GkChapter } from "./gk";
import type { Units } from "./units";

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
  intro: IntroPart[];
  /** The written questions. The published game leaves them out of number chapters (vite.config.ts): only `questionsFor` may need them. */
  sets: { questions: Question[] }[];
  /** A chapter with measurement units (owner, 11 Dec 2026): `intro` and `sets` above are Metric, this is US. */
  us?: { intro: IntroPart[]; sets: { questions: Question[] }[] };
  /** Set by `inUnits` on the US version it returns. */
  sys?: Units;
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

// Audit T1 (owner, 10 Dec 2026): a grade's chapter texts and question code load only when a player of that grade opens a
// quiz or the Quizzes page (one file per grade in the build, vite.config.ts); the game starts without them.
const files = import.meta.glob<Chapter>("../../data/math/*/*.json", { import: "default" });
const CODE: Record<string, () => Promise<GkChapter[]>> = {
  gk: () => import("./gk").then((m) => m.GK), g1: () => import("./g1").then((m) => m.G1), g2: () => import("./g2").then((m) => m.G2),
  g3: () => import("./g3").then((m) => m.G3),
  g4: () => import("./g4").then((m) => m.G4),
  g5: () => import("./g5").then((m) => m.G5),
  g6: () => import("./g6").then((m) => m.G6),
  g7: () => import("./g7").then((m) => m.G7),
  g8: () => import("./g8").then((m) => m.G8),
  alg1: () => import("./alg1").then((m) => m.ALG1),
};
const texts: Record<string, Chapter> = {};

/** Every chapter of the course, in course order (never served out of it). */
export const COURSE: ChapterEntry[] = [];
for (const g of (courseJson as CourseFile).grades)
  for (const t of g.topics)
    for (const l of t.lessons)
      for (const c of l.chapters)
        COURSE.push({ ...c, lesson: { number: l.number, name: l.name, short: l.short }, topic: { number: t.number, name: t.name, short: t.short }, grade: { id: g.id, name: g.name } });

/** The chapter's texts (its grade loaded first: `loadGrades`), or null while it has none yet. */
export function loadChapter(e: ChapterEntry): Chapter | null {
  return e.file ? texts[e.file] ?? null : null;
}
/** Whether the chapter has its texts (without loading them). */
export const hasTexts = (e: ChapterEntry): boolean => !!e.file && `../../data/math/${e.file}` in files;

/** Number chapters with a question generator (new numbers every time, answers worked out by the code; M2/M3b). */
const GENERATORS: Record<string, (rnd: () => number) => Question[]> = {
  "g5-1.1.3": powerOfTenQuiz,
  "gk-1.1.1": countLanternsQuiz,
};

/** The US generators of the chapters with units (their Metric ones are in GENERATORS). */
const GENERATORS_US: Record<string, (rnd: () => number) => Question[]> = {};

/** Whether the chapter has measurement units, so a Metric and a US version. */
export const hasUnits = (ch: Chapter): boolean => !!ch.us;
/** The chapter in the chosen system: itself for Metric or a chapter without units, else its US version. */
export function inUnits(ch: Chapter, u: Units): Chapter {
  return u === "us" && ch.us ? { ...ch, intro: ch.us.intro, sets: ch.us.sets, us: undefined, sys: "us" } : ch;
}

const loading = new Map<string, Promise<void>>();
/** Loads the texts and question code of the grades of these chapters (once per grade). */
export function loadGrades(entries: ChapterEntry[]): Promise<void> {
  return Promise.all([...new Set(entries.map((e) => e.grade.id))].map((id) => {
    let p = loading.get(id);
    if (!p) {
      const own = COURSE.filter((e) => e.grade.id === id && e.file && `../../data/math/${e.file}` in files);
      p = Promise.all([
        ...own.map((e) => files[`../../data/math/${e.file}`]().then((c) => { texts[e.file!] = c; })),
        CODE[id]?.().then((l) => { for (const c of l) { GENERATORS[c.id] = c.quiz; if (c.us) GENERATORS_US[c.id] = c.us.quiz; } }),
      ]).then(() => undefined);
      p.catch(() => loading.delete(id)); // a failed load can be tried again
      loading.set(id, p);
    }
    return p;
  })).then(() => undefined);
}

/** The chapter's question maker, without the safety check (`questionsFor` is the way to a quiz). */
export const makerOf = (ch: Chapter): ((rnd: () => number) => Question[]) | undefined => (ch.sys === "us" ? GENERATORS_US : GENERATORS)[ch.id];

/** The 6 questions of a new quiz on this chapter: generated where the chapter has a generator; a word or idea chapter
 * gives the nickname's block (1–5, in turn: Content safety); else a fixed set at random. */
export function questionsFor(ch: Chapter, rnd: () => number = Math.random, block?: number): Question[] {
  const gen = makerOf(ch);
  if (gen) return safeQuiz(gen, rnd);
  if (ch.kind === "words" && block !== undefined) return ch.sets[(block - 1) % ch.sets.length].questions;
  return ch.sets[Math.floor(rnd() * ch.sets.length)].questions;
}
