// Math mode, one quiz (docs/prompts/MathMode.md §4, owner 29 Nov 2026): 6 questions picked in any order, 4 options each;
// no answer is taken in a question's first 15 seconds, and a correction cannot be closed in its first 15 seconds (no
// visible timer, no time limit: only the person closes anything). Valid = all 6 answered, right or wrong; unanswered
// questions count as wrong. No DOM, no game engine: the quiz screen (src/ui/quiz.ts) drives it.
import type { Chapter, Question } from "./course";

export const MIN_MS = 15_000;

export type Outcome = "early" | "right" | "wrong";

export interface Slot {
  q: Question;
  /** The 4 options, in the order shown (shuffled once). */
  options: string[];
  /** null while not answered. */
  right: boolean | null;
  picked?: string;
}

export class Quiz {
  readonly slots: Slot[];
  private openAt = 0;
  private open = -1;
  private correctionAt = -1;

  /** `questions`: the quiz's 6 questions (`questionsFor` in course.ts: generated, or a fixed set). */
  constructor(readonly chapter: Chapter, questions: Question[], private readonly now: () => number = () => Date.now(), rnd: () => number = Math.random) {
    // small whole numbers (Kindergarten, M9) are shown in counting order, like a number line; everything else shuffled
    this.slots = questions.map((q) => {
      const opts = [q.answer, ...q.wrong.map((w) => w.option)];
      return { q, options: !q.shuffle && opts.every((o) => /^\d{1,2}$/.test(o)) ? opts.sort((a, b) => Number(a) - Number(b)) : shuffle(opts, rnd), right: null };
    });
  }

  get total(): number { return this.slots.reduce((a, s) => a + s.q.points, 0); }
  get points(): number { return this.slots.reduce((a, s) => a + (s.right ? s.q.points : 0), 0); }
  get rightCount(): number { return this.slots.filter((s) => s.right).length; }
  get answered(): number { return this.slots.filter((s) => s.right !== null).length; }
  /** All 6 answered: the quiz counts for the bonus. */
  get done(): boolean { return this.answered === this.slots.length; }

  /** The person opens a question (not one already answered). */
  ask(i: number): void {
    if (this.slots[i].right !== null) throw new Error("already answered");
    this.open = i;
    this.openAt = this.now();
  }

  /** A tap on an option of the open question: "early" in its first 15 seconds (not taken). */
  answer(option: string): Outcome {
    const s = this.slots[this.open];
    if (!s || s.right !== null) throw new Error("no open question");
    if (this.now() - this.openAt < MIN_MS) return "early";
    s.picked = option;
    s.right = option === s.q.answer;
    this.open = -1;
    if (!s.right) this.correctionAt = this.now();
    return s.right ? "right" : "wrong";
  }

  /** Whether the correction now shown may be closed (15 seconds after it opened). */
  canClose(): boolean {
    if (this.correctionAt < 0) return true;
    if (this.now() - this.correctionAt < MIN_MS) return false;
    this.correctionAt = -1;
    return true;
  }
}

function shuffle<T>(a: T[], rnd: () => number): T[] {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
