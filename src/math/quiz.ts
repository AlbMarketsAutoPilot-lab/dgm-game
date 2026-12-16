// Math mode, one quiz (docs/prompts/MathMode.md §4, owner 29 Nov 2026): 6 questions picked in any order, 4 options each;
// an answer is taken at once and a correction closes at once (owner, 16 Dec 2026: the 15-second wait is removed, math
// is never forced; no timer, no time limit: only the person closes anything). Valid = all 6 answered, right or wrong; unanswered
// questions count as wrong. No DOM, no game engine: the quiz screen (src/ui/quiz.ts) drives it.
import type { Chapter, Question } from "./course";

export type Outcome = "right" | "wrong";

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
  private open = -1;

  /** `questions`: the quiz's 6 questions (`questionsFor` in course.ts: generated, or a fixed set). */
  constructor(readonly chapter: Chapter, questions: Question[], rnd: () => number = Math.random) {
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
  }

  /** A tap on an option of the open question. */
  answer(option: string): Outcome {
    const s = this.slots[this.open];
    if (!s || s.right !== null) throw new Error("no open question");
    s.picked = option;
    s.right = option === s.q.answer;
    this.open = -1;
    return s.right ? "right" : "wrong";
  }
}

function shuffle<T>(a: T[], rnd: () => number): T[] {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
