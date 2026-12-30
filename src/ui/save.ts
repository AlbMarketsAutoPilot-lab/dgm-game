// Continue a game after closing the app (owner, 15 Oct: U1). A game is fully decided by its seed, its first player
// and the answers given to the engine's questions, so those are saved after every turn and the game is played again
// up to the same turn when it is continued. Saved only in this browser (C1: nothing leaves the device). Reloading in
// the middle of a turn brings back the start of that turn, with the same throws: no luck to be won by reloading.
// Step I phase C4 (owner, 25 Nov 2026): the v3 rules; saved games of the old version are dropped (VERSION 4).
import { DESTINATIONS, Game3, type Answer3, type Board3 } from "../engine/v3";

/** Bump when a rule change in the engine would play a saved game differently (old saves are then dropped). */
const VERSION = 7; // 7 (owner, 30 Dec 2026): new area bonuses, Bonus cards without a quiz; 6 (owner, 30 Nov 2026, Math mode M7): the Forest sends the one who lands Home; 5 (M5): area bonuses and people asked about cards and bonuses; 5 and older are dropped
const KEY = "dgm.game.v1";

export type DestinationId = keyof typeof DESTINATIONS;

export interface SavedGame {
  v: number;
  destination: DestinationId;
  /** The destination's contents when saved: a changed file cannot replay an old game. */
  boardHash: string;
  players: number;
  computer: boolean[];
  seed: number;
  first: number;
  /** Every answer given to the engine, in order (people and robots). */
  answers: Answer3[];
  /** Whole turns played. */
  turns: number;
  /** For the start screen: the round of the next turn. */
  round: number;
  /** Math mode (M4): each seat's nickname (null for robots); missing when Math mode was off (and in older saves). */
  nicks?: (string | null)[];
  /** "Don't show this again" on an invitation to Math mode (owner, 16 Dec 2026): for this game only. */
  quiet?: boolean;
}

/** A short fingerprint of a destination's rules, squares and areas. */
export function boardHash(b: Board3): string {
  const s = JSON.stringify([b.lastTile, b.tiles, b.rules, b.areas.map((a) => [a.from, a.to, a.effect])]);
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36);
}

const isInt = (x: unknown, lo: number, hi: number): x is number => Number.isInteger(x) && (x as number) >= lo && (x as number) <= hi;

/** Checks a stored value; anything unexpected (an older version, a changed board, tampering) gives null. */
export function parseSave(x: unknown): SavedGame | null {
  const s = x as SavedGame;
  if (!s || typeof s !== "object" || s.v !== VERSION) return null;
  if (!Object.prototype.hasOwnProperty.call(DESTINATIONS, s.destination) || s.boardHash !== boardHash(DESTINATIONS[s.destination])) return null;
  if (!isInt(s.players, 1, 4) || !isInt(s.seed, 0, 2 ** 32) || !isInt(s.first, 0, s.players - 1)) return null;
  if (!Array.isArray(s.computer) || s.computer.length !== s.players || !s.computer.every((c) => typeof c === "boolean")) return null;
  if (!Array.isArray(s.answers) || !s.answers.every((a) => typeof a === "boolean" || isInt(a, 0, s.players - 1))) return null;
  if (!isInt(s.turns, 0, 1e6) || !isInt(s.round, 0, 1e6)) return null;
  if (s.nicks !== undefined && (!Array.isArray(s.nicks) || s.nicks.length !== s.players
    || !s.nicks.every((n, i) => (n === null) === s.computer[i] && (n === null || (typeof n === "string" && n.length <= 40))))) return null;
  if (s.quiet !== undefined && s.quiet !== true) return null;
  return s;
}

/** The saved game, if there is one that can be continued. */
export function loadGame(): SavedGame | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? parseSave(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

export function saveGame(s: Omit<SavedGame, "v" | "boardHash">): void {
  try {
    localStorage.setItem(KEY, JSON.stringify({ v: VERSION, boardHash: boardHash(DESTINATIONS[s.destination]), ...s }));
  } catch {
    // storage blocked or full: the game goes on, it just can't be continued later
  }
}

export function clearGame(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // nothing to clear
  }
}

/** A new game, or the saved one played again up to where it was saved (null if the answers do not fit). */
export function newGame(destination: DestinationId, players: number, computer: boolean[], seed: number, first: number): Game3 {
  return new Game3(DESTINATIONS[destination], { players, seed, first, robots: computer.slice(0, players) });
}

export function replay(s: SavedGame): Game3 | null {
  let next = 0, game: Game3;
  try {
    game = newGame(s.destination, s.players, s.computer, s.seed, s.first);
    for (let i = 0; i < s.turns; i++) {
      if (game.over) return null;
      const t = game.turn();
      for (let r = t.next(); !r.done; ) {
        if (next >= s.answers.length) return null;
        r = t.next(s.answers[next++]);
      }
    }
  } catch {
    return null;
  }
  return next === s.answers.length && !game.over ? game : null;
}
