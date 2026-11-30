// Mr. Lin's tips (Step I phase F, owner 27 Nov 2026): six game tips in his own words, in his panel, each shown once on
// this device, to people only (never for robots), never when he already says something at that moment; "How to play"
// shows them again. A tip stays until the person taps "I understand" (owner, 27 Nov 2026): no reading timer, and
// nothing happens while it is open. At most one tip per turn.
//   T1 sixes: the first "Roll again" after a 6 that moves (not the 6 that frees), if his panel is closed.
//   T3 bump and T4 card (owner, 27 Nov 2026: a tip never shows unrelated): at the end of the same turn in which this
//   person bumped someone (T3) or met a punishment the card could have cancelled, holding none (T4); never later.
//   The others wait for a "quiet turn" (a person's turn where he says nothing at the start), in this order:
//   T5 exact (the last square 6 or fewer squares away) · T2 tap · T6 records (after T2; M6: only while Math mode is on).
// Storage: the list of tips shown, apart from the other saved data. Blocked storage: no tips at all (so they never
// repeat every game); tampered storage: read as none shown. Neither ever shows an error.

import { mathOn } from "../math/progress";

/** The texts approved by the owner word for word (27 Nov 2026). */
export const TIPS = {
  sixes: "Each 6 you roll opens the door to one more roll, and there is no end to such luck. All your rolls then join into a single move.",
  tap: "A wise traveller looks at the road before walking it. Tap any square on the board, and it will tell you what waits there.",
  bump: "On this road, each square has room for only one traveller: land on another, and they must return Home. Do not worry for them; they need no 6 to set off again.",
  // M6 (owner, 30 Nov 2026): "the Seaside" taken out of the card tip: since M5 it never gives a card
  card: "A Bonus card is like an umbrella: light to carry, yet it can turn away your own bad luck. Some green squares and the Swap Market may place one in your hands.",
  exact: "The last steps of a journey ask for the most care: only the exact number brings you into the festival. A 6 never ends the road, for it always asks for another roll.",
  // M6 (owner-approved, 30 Nov 2026; replaces the win-time tip): given only while Math mode is on
  records: "Your math points and lanterns are kept in Math Quizzes, under your nickname.",
} as const;

export type TipId = keyof typeof TIPS;

const KEY = "dgm.tips.v1";
const IDS = Object.keys(TIPS) as TipId[];
let blocked = false;

/** The tips this device has shown. Blocked storage: all of them (no tips); anything unreadable counts as none. */
export function shownTips(): Set<TipId> {
  if (blocked) return new Set(IDS);
  let raw: string | null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    blocked = true;
    return new Set(IDS);
  }
  try {
    const list: unknown = JSON.parse(raw ?? "[]");
    return new Set(Array.isArray(list) ? IDS.filter((id) => list.includes(id)) : []);
  } catch {
    return new Set();
  }
}

/** Remembers that a tip was shown. Storage that cannot be written: no more tips (they would come back every game). */
function markShown(id: TipId): void {
  const all = shownTips();
  all.add(id);
  try {
    localStorage.setItem(KEY, JSON.stringify(IDS.filter((t) => all.has(t))));
  } catch {
    blocked = true;
  }
}

/** "How to play" shows the tips again. */
export function resetTips(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // storage blocked: there is nothing to reset
  }
}

/** One game's tips: what this turn's person earned (T3, T4), and one tip per turn. */
export class Tips {
  private readonly waiting = new Map<number, Set<"bump" | "card">>();
  private given = false;

  /** A new turn: a tip may show again; nothing earned in an earlier turn is kept. */
  newTurn(): void {
    this.given = false;
    this.waiting.clear();
  }

  /** T3 / T4: a person's moment that earns a tip at the end of this turn (nothing if it was shown already). */
  earn(seat: number, id: "bump" | "card"): void {
    if (shownTips().has(id)) return;
    let w = this.waiting.get(seat);
    if (!w) this.waiting.set(seat, (w = new Set()));
    w.add(id);
  }

  /** T1: the tip for a person's first "Roll again", or null. */
  sixes(): string | null {
    return this.take("sixes");
  }

  /** The tip for a person's quiet turn (T5, T2, T6), or null. `near`: the last square is 1–6 squares away. */
  quiet(near: boolean): string | null {
    if (this.given) return null;
    const shown = shownTips();
    const order: TipId[] = ["exact", "tap", "records"];
    for (const id of order) {
      if (shown.has(id)) continue;
      if (id === "exact" && !near) continue;
      if (id === "records" && (!shown.has("tap") || !mathOn())) continue; // M6: only while Math mode is on
      return this.take(id);
    }
    return null;
  }

  /** At the end of a person's turn: the tip of what happened to them in this very turn (T3 bump, then T4 card), or null. */
  endOfTurn(seat: number): string | null {
    const w = this.waiting.get(seat);
    this.waiting.clear();
    for (const id of ["bump", "card"] as const) if (w?.has(id)) return this.take(id);
    return null;
  }

  private take(id: TipId): string | null {
    if (this.given || shownTips().has(id)) return null;
    this.given = true;
    markShown(id);
    return TIPS[id];
  }
}
