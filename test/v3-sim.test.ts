// Step I phase A2: the v3 simulator (tools/sim/engine3.mjs) with scripted dice, one test per rule of docs/GCD.md
// §8.2a R1–R20 and the owner's decisions of 25 Nov 2026 (docs/prompts/StepI_destinations.md Part 2).
import { describe, expect, it } from "vitest";
import lf from "../data/lantern-festival.json";
// @ts-expect-error -- plain JavaScript without type declarations
import { simulate3 } from "../tools/sim/engine3.mjs";

interface P3 {
  pos: number; home: boolean; cards: number; stuck: boolean; skip: number; slow: boolean; dbl: boolean; share: boolean; pass: boolean;
  boat: boolean; tries: number; done: boolean[]; bumped: number; waitHome: number; waitTree: number; sixRuns: number[];
  used: Record<string, number>; got: Record<string, number>; refused: number; noBonus: number; shared: number; fx: number;
}
// Areas: 0 Home Town, 1 Countryside, 2 Forest, 3 Mountains, 4 Seaside, 5 Big City.
const HT = 0, CS = 1, FO = 2, MO = 3, SE = 4, BC = 5;
/** Every area effect already used, except the ones listed. */
const fresh = (...open: number[]) => [0, 1, 2, 3, 4, 5].map((a) => !open.includes(a));

function play(o: { dice: number[]; turns: number; setup?: Partial<P3>[]; players?: number; types?: string[] }): P3[] {
  const setup = (o.setup ?? []).map((st) => ({ home: false, cards: 0, done: fresh(), ...st }));
  const run = () => simulate3(lf, { players: o.players ?? setup.length ?? 1, types: o.types ?? null, diceScript: o.dice, setup, turns: o.turns }, 1, 1);
  const r = run() as { players: P3[] };
  return r.players;
}
const HOME = { pos: 0, home: true, cards: 1, done: fresh(CS, FO, MO, SE, BC) };

describe("v3 simulator: Home and sixes (R1, R2, R5)", () => {
  it("R1: everyone starts at Home with 1 Bonus card", () => {
    const P = simulate3(lf, { players: 3, diceScript: [1, 1, 1], turns: 3 }, 1, 1).players as P3[];
    for (const p of P) expect([p.pos, p.home, p.cards]).toEqual([0, true, 1]);
  });
  it("R1: no 6, the robot stays at Home and keeps its card", () => {
    const [p] = play({ dice: [3], turns: 1, setup: [HOME] });
    expect([p.pos, p.home, p.cards, p.waitHome]).toEqual([0, true, 1, 1]);
  });
  it("R1: the 6 only frees you, then you roll to move (6, 4 -> square 4)", () => {
    expect(play({ dice: [6, 4], turns: 1, setup: [HOME] })[0].pos).toBe(4);
  });
  it("R1: the simple player uses its card at Home and rolls to move", () => {
    const [p] = play({ dice: [3], turns: 1, setup: [HOME], types: ["simple"] });
    expect([p.pos, p.cards, p.used.home]).toEqual([3, 0, 1]);
  });
  it("R20: the robot is forced to use its card on the 3rd throw without a 6 and moves by that throw", () => {
    const [p] = play({ dice: [1, 2, 3], turns: 3, setup: [HOME] });
    expect([p.pos, p.home, p.cards, p.used.forced, p.waitHome]).toEqual([3, false, 0, 1, 2]);
  });
  it("R20: without a card the robot keeps rolling for a 6 (nothing forced)", () => {
    const [p] = play({ dice: [1, 2, 3, 5], turns: 4, setup: [{ ...HOME, cards: 0 }] });
    expect([p.pos, p.home, p.waitHome]).toEqual([0, true, 4]);
  });
  it("R2: every 6 rolls again with no limit, one move by the total", () => {
    expect(play({ dice: [6, 6, 6, 6, 1], turns: 1, setup: [{ pos: 40 }] })[0].pos).toBe(65);
    expect(play({ dice: [6, 6, 6, 6, 1], turns: 1, setup: [{ pos: 40 }] })[0].sixRuns).toEqual([0, 1, 0, 0]);
  });
  it("R2: the 6 that frees you is not part of the run (6 | 6, 6, 1 = 13, no run of three)", () => {
    const [p] = play({ dice: [6, 6, 6, 1], turns: 1, setup: [{ ...HOME, done: fresh() }] });
    expect([p.pos, p.sixRuns[0]]).toEqual([13, 0]);
  });
  it("R3: passing over an event square does nothing", () => {
    expect(play({ dice: [5], turns: 1, setup: [{ pos: 3 }] })[0].pos).toBe(8);
  });
});

describe("v3 simulator: bump and finish (R4, R5, R7)", () => {
  it("R4: landing on a player sends them Home; R5: they leave without a 6", () => {
    const P = play({ dice: [3, 2], turns: 2, setup: [{ pos: 1 }, { pos: 4 }] });
    expect([P[0].pos, P[1].pos, P[1].bumped]).toEqual([4, 2, 1]);
  });
  it("R4: a jump bumps too (10 -> 16)", () => {
    const P = play({ dice: [2], turns: 1, setup: [{ pos: 8 }, { pos: 16 }] });
    expect([P[0].pos, P[1].pos, P[1].home]).toEqual([16, 0, false]);
  });
  it("R7: exact finish; too big stays; a 6 never finishes", () => {
    expect(play({ dice: [5], turns: 1, setup: [{ pos: 98 }] })[0].pos).toBe(98);
    expect(play({ dice: [3], turns: 1, setup: [{ pos: 98 }] })[0].pos).toBe(101);
    expect(play({ dice: [6, 1], turns: 1, setup: [{ pos: 95 }] })[0].pos).toBe(95);
  });
});

describe("v3 simulator: the fallen tree (R6)", () => {
  it("landing on 27 by a roll: stuck; no 6 = wait", () => {
    const [p] = play({ dice: [2, 3], turns: 2, setup: [{ pos: 25 }] });
    expect([p.pos, p.stuck, p.waitTree]).toEqual([27, true, 1]);
  });
  it("a 6 frees you, then you roll to move", () => {
    expect(play({ dice: [6, 2], turns: 1, setup: [{ pos: 27, stuck: true }] })[0].pos).toBe(29);
  });
  it("the robot is forced on its 3rd throw with a card; the simple player uses it at once", () => {
    const [r] = play({ dice: [1, 2, 4], turns: 3, setup: [{ pos: 27, stuck: true, cards: 1 }] });
    expect([r.pos, r.stuck, r.cards, r.used.forced]).toEqual([31, false, 0, 1]);
    const [s] = play({ dice: [4], turns: 1, setup: [{ pos: 27, stuck: true, cards: 1 }], types: ["simple"] });
    expect([s.pos, s.used.tree]).toEqual([31, 1]);
  });
  it("a stuck player can be bumped (goes Home, no longer stuck)", () => {
    const P = play({ dice: [2], turns: 1, setup: [{ pos: 25 }, { pos: 27, stuck: true }] });
    expect([P[1].pos, P[1].stuck, P[0].stuck]).toEqual([0, false, true]);
  });
  it("entering the Forest right on the tree: its bonus frees you at once (owner, 30 Dec 2026)", () => {
    const [p] = play({ dice: [6, 2], turns: 1, setup: [{ pos: 19, done: fresh(FO) }], types: ["quiz"] });
    expect([p.pos, p.stuck, p.pass]).toEqual([27, false, false]);
    expect(play({ dice: [6, 2], turns: 1, setup: [{ pos: 19, done: fresh(FO) }], types: ["noquiz"] })[0].stuck).toBe(true);
  });
});

describe("v3 simulator: event squares (R8–R11, R14)", () => {
  it("R8: a fixed jump does not trigger the square it lands on, and a dice move does (61: 1+2+2 -> 66 -> 55)", () => {
    expect(play({ dice: [1], turns: 1, setup: [{ pos: 48 }] })[0].pos).toBe(31);
    expect(play({ dice: [1, 1, 2, 2], turns: 1, setup: [{ pos: 60 }] })[0].pos).toBe(55);
  });
  it("R9 (7): next turn exactly 1 square, without rolling", () => {
    const [p] = play({ dice: [3], turns: 2, setup: [{ pos: 4 }], players: 1 });
    expect(p.pos).toBe(8);
  });
  it("R9 (72): every other player's next roll counts double; two doubles never stack", () => {
    const P = play({ dice: [2, 3], turns: 2, setup: [{ pos: 70 }, { pos: 40, dbl: true }] });
    expect([P[0].pos, P[1].pos, P[1].dbl]).toEqual([72, 46, false]);
  });
  it("R9 (99): back to 92 and miss 2 turns", () => {
    const [p] = play({ dice: [1], turns: 3, setup: [{ pos: 98 }], players: 1 });
    expect([p.pos, p.skip]).toEqual([92, 0]);
  });
  it("R10: Plot Twist swaps with the leader; nobody ahead, nothing happens", () => {
    const P = play({ dice: [4], turns: 1, setup: [{ pos: 33 }, { pos: 60 }, { pos: 50 }] });
    expect([P[0].pos, P[1].pos, P[2].pos]).toEqual([60, 37, 50]);
    expect(play({ dice: [4], turns: 1, setup: [{ pos: 33 }, { pos: 10 }] })[0].pos).toBe(37);
  });
  it("R11: 32 goes to the next reward square (37) and it applies", () => {
    const P = play({ dice: [2], turns: 1, setup: [{ pos: 30 }, { pos: 80 }] });
    expect([P[0].pos, P[1].pos]).toEqual([80, 37]);
  });
  it("R14: the card cancels your own punishment (you stay); without a card it happens", () => {
    const [a] = play({ dice: [1], turns: 1, setup: [{ pos: 48, cards: 1 }] });
    expect([a.pos, a.cards, a.used.square]).toEqual([49, 0, 1]);
    expect(play({ dice: [1], turns: 1, setup: [{ pos: 99, cards: 0 }] })[0].pos).toBe(82);
  });
  it("R14: card squares 30, 45, 85 give one", () => {
    expect(play({ dice: [5], turns: 1, setup: [{ pos: 40 }] })[0].cards).toBe(1);
  });
  it("Bonus cards need no quiz (owner, 30 Dec 2026): a person without Math mode uses and receives them", () => {
    expect(play({ dice: [5], turns: 1, setup: [{ pos: 40 }], types: ["noquiz"] })[0].cards).toBe(1);
    const [h] = play({ dice: [3], turns: 1, setup: [{ ...HOME }], types: ["noquiz"] });
    expect([h.pos, h.cards]).toEqual([3, 0]);
    const [r] = play({ dice: [1], turns: 1, setup: [{ pos: 48, cards: 1 }], types: ["noquiz"] });
    expect([r.pos, r.cards]).toEqual([49, 0]);
  });
});

describe("v3 simulator: area bonuses (R16; owner, 30 Dec 2026: people only, after the quiz)", () => {
  const Q = ["quiz"];
  it("Countryside: whatever you rolled counts as a 6: roll once more and move by that roll (8 +3 -> 11, then 4 -> 15)", () => {
    const [p] = play({ dice: [3, 4], turns: 1, setup: [{ pos: 8, done: fresh(CS) }], types: Q });
    expect([p.pos, p.done[CS]]).toEqual([15, true]);
    const [s6] = play({ dice: [3, 6, 2], turns: 1, setup: [{ pos: 8, done: fresh(CS) }], types: Q });
    expect(s6.pos).toBe(19); // a 6 keeps rolling: 11 + 6 + 2
  });
  it("the Countryside's roll is a move by dice: its square acts (8 +2 -> 10 -> 16, then 1 -> 17 -> 33), no Forest bonus", () => {
    const [p] = play({ dice: [2, 1], turns: 1, setup: [{ pos: 8, done: fresh(CS, FO) }], types: Q });
    expect([p.pos, p.pass, p.done[FO]]).toEqual([33, false, false]);
    const [f] = play({ dice: [4, 6, 4], turns: 1, setup: [{ pos: 9, done: fresh(CS, FO) }], types: Q });
    expect([f.pos, f.pass, f.done[FO]]).toEqual([23, false, false]); // carried into the Forest: not used up
  });
  it("robots get no area bonus (and the area stays as it was); a person without the quiz enters without it", () => {
    const [r] = play({ dice: [3], turns: 1, setup: [{ pos: 8, done: fresh(CS) }] });
    expect([r.pos, r.done[CS]]).toEqual([11, false]);
    const [n] = play({ dice: [3, 4], turns: 1, setup: [{ pos: 8, done: fresh(CS) }], types: ["noquiz"] });
    expect([n.pos, n.done[CS], n.refused]).toEqual([11, true, 1]);
  });
  it("Home Town: the first move out of Home gives the bonus, once; it ends on leaving Home Town", () => {
    const [p] = play({ dice: [6, 3], turns: 1, setup: [{ ...HOME, cards: 0, done: fresh(HT) }], types: Q });
    expect([p.pos, p.share, p.done[HT]]).toEqual([3, true, true]);
    const [r] = play({ dice: [6, 3], turns: 1, setup: [{ ...HOME, cards: 0, done: fresh(HT) }] });
    expect([r.pos, r.share, r.done[HT]]).toEqual([3, false, false]); // a robot: none
    expect(play({ dice: [4], turns: 1, setup: [{ pos: 7, share: true }], types: Q })[0].share).toBe(false); // out of Home Town
    expect(play({ dice: [3], turns: 1, setup: [{ pos: 0, done: fresh() }], types: Q })[0].share).toBe(false); // bumped, back again: used
    expect(play({ dice: [5], turns: 1, setup: [{ pos: 3, done: fresh(HT) }], types: Q })[0].share).toBe(false); // not the first move out
  });
  it("Home Town: only the bonus of the one who stands on the square counts (owner, 30 Dec 2026)", () => {
    const T = ["quiz", "robot", "quiz", "noquiz"];
    for (const lander of [0, 1, 2, 3]) { // anyone lands on a holder, person or robot: the holder stays
      const setup = T.map((_, i) => (i === 0 ? { pos: 1 } : { pos: 50 + i })) as Partial<P3>[];
      setup[1] = { pos: 4, share: true };
      const types = [T[lander], "quiz", "robot", "robot"];
      const P = play({ dice: [3], turns: 1, setup, types });
      expect([P[0].pos, P[1].pos, P[1].bumped, P[1].shared]).toEqual([4, 4, 0, 1]);
    }
    // the one who lands holds it, the one who stands there does not: bumped
    const B = play({ dice: [3], turns: 1, setup: [{ pos: 1, share: true }, { pos: 4 }], types: ["quiz", "noquiz"] });
    expect([B[0].pos, B[1].pos, B[1].bumped]).toEqual([4, 0, 1]);
    // two on one square, a third lands: the holder stays, the other goes Home
    const M = play({ dice: [3], turns: 1, setup: [{ pos: 1 }, { pos: 4, share: true }, { pos: 4 }], types: ["robot", "quiz", "noquiz"] });
    expect(M.map((p) => p.pos)).toEqual([4, 4, 0]);
    // the first move out lands on a holder and the second player takes the bonus too, or not: both stay
    for (const second of ["quiz", "noquiz"]) {
      const F = play({ dice: [6, 4], turns: 1, setup: [{ ...HOME, cards: 0, done: fresh(HT) }, { pos: 4, share: true }], types: [second, "quiz"] });
      expect([F[0].pos, F[1].pos, F[0].share]).toEqual([4, 4, second === "quiz"]);
    }
  });
  it("Forest: the tree does not block you once, on this visit only", () => {
    const [e] = play({ dice: [4, 2, 3], turns: 2, setup: [{ pos: 21, done: fresh(FO) }], players: 1, types: Q });
    expect([e.pos, e.stuck, e.pass]).toEqual([27, false, false]);
    expect(play({ dice: [2], turns: 1, setup: [{ pos: 25 }], types: Q })[0].stuck).toBe(true); // a later visit
    expect(play({ dice: [3], turns: 1, setup: [{ pos: 38, pass: true }], types: Q })[0].pass).toBe(false); // left the Forest
    const P = play({ dice: [3], turns: 1, setup: [{ pos: 22 }, { pos: 25, pass: true }], types: ["robot", "quiz"] });
    expect([P[0].pos, P[1].pos]).toEqual([25, 0]); // no shelter from bumps any more
  });
  it("Mountains: the next roll counts double", () => {
    const [p] = play({ dice: [5, 3], turns: 2, setup: [{ pos: 36, done: fresh(MO) }], players: 1, types: Q });
    expect(p.pos).toBe(47);
  });
  it("Seaside: swap with the player just in front, however far, if they are at the Seaside; otherwise used up, with no question", () => {
    const at = (a: number, b: number) => play({ dice: [4], turns: 1, setup: [{ pos: 54, done: fresh(SE) }, { pos: a }, { pos: b }], types: ["quiz", "robot", "robot"] });
    expect(at(65, 90).map((p) => p.pos)).toEqual([65, 58, 90]);
    expect(at(76, 90).map((p) => p.pos)).toEqual([76, 58, 90]);
    for (const [a, b] of [[77, 90], [20, 30]]) { const N = at(a, b); expect([N[0].pos, N[0].done[SE], N[0].noBonus, N[0].fx]).toEqual([58, true, 1, 0]); }
  });
  it("Big City: a Bonus card if you have none; with one, used up", () => {
    const city = (cards: number) => play({ dice: [5], turns: 1, setup: [{ pos: 75, cards, done: fresh(BC) }], types: Q })[0];
    expect([city(0).cards, city(0).got.area, city(0).noBonus]).toEqual([1, 1, 0]);
    expect([city(1).cards, city(1).got.area, city(1).noBonus, city(1).done[BC]]).toEqual([1, 0, 1, true]);
  });
  it("entering an area through a square's event gives nothing and does not use it up (17 -> 33, 69 -> 97)", () => {
    const [a] = play({ dice: [3], turns: 1, setup: [{ pos: 14, done: fresh(CS, FO) }], types: Q });
    expect([a.pos, a.pass, a.done[FO]]).toEqual([33, false, false]);
    const [b] = play({ dice: [2], turns: 1, setup: [{ pos: 67, done: fresh(BC) }], types: Q });
    expect([b.pos, b.boat, b.cards, b.done[BC]]).toEqual([97, true, 0, false]);
  });
  it("a roll into a new area whose square's event takes you out of it: no bonus (8 +9 -> 17 -> 33)", () => {
    const [p] = play({ dice: [6, 3], turns: 1, setup: [{ pos: 8, done: fresh(CS, FO) }], types: Q });
    expect([p.pos, p.pass, p.done[CS], p.done[FO]]).toEqual([33, false, false, false]);
  });
  it("each area once per player: entering again gives nothing", () => {
    const [p] = play({ dice: [4], turns: 1, setup: [{ pos: 21 }], types: Q });
    expect(p.pass).toBe(false);
  });
});

describe("v3 simulator: the Dragon Boat (R17) and the Swap Market (R18)", () => {
  it("69 -> 97; next played turn a 4 wins", () => {
    const [p] = play({ dice: [2, 4], turns: 2, setup: [{ pos: 67 }], players: 1 });
    expect(p.pos).toBe(101);
  });
  it("anything else (a 6 too, no extra roll) takes you back to 69 and bumps whoever is there", () => {
    const P = play({ dice: [6], turns: 1, setup: [{ pos: 97, boat: true }, { pos: 69 }] });
    expect([P[0].pos, P[0].boat, P[1].pos]).toEqual([69, false, 0]);
  });
  it("a missed turn waits; a pending double is ignored", () => {
    const [p] = play({ dice: [4], turns: 2, setup: [{ pos: 97, boat: true, skip: 1 }], players: 1 });
    expect(p.pos).toBe(101);
    const [d] = play({ dice: [2], turns: 1, setup: [{ pos: 97, boat: true, dbl: true }] });
    expect([d.pos, d.dbl]).toEqual([69, false]);
  });
  it("bumped on 97: the deal ends; the card cannot help", () => {
    const P = play({ dice: [2], turns: 1, setup: [{ pos: 95, done: fresh() }, { pos: 97, boat: true, cards: 1 }] });
    expect([P[1].pos, P[1].boat, P[0].boat]).toEqual([0, false, false]);
  });
  it("2 players: give your card automatically; with none, take one; nothing if no card can move", () => {
    const G = play({ dice: [1], turns: 1, setup: [{ pos: 78, cards: 1 }, { pos: 10 }] });
    expect([G[0].cards, G[1].cards]).toEqual([0, 1]);
    const T = play({ dice: [1], turns: 1, setup: [{ pos: 78 }, { pos: 10, cards: 2 }] });
    expect([T[0].cards, T[1].cards]).toEqual([1, 1]);
    const N = play({ dice: [1], turns: 1, setup: [{ pos: 78 }, { pos: 10 }] });
    expect([N[0].cards, N[1].cards]).toEqual([0, 0]);
  });
  it("robot: gives to the player furthest behind; takes from the leader among the players holding a card", () => {
    const G = play({ dice: [1], turns: 1, setup: [{ pos: 78, cards: 1 }, { pos: 50 }, { pos: 20 }, { pos: 90 }] });
    expect(G.map((p) => p.cards)).toEqual([0, 0, 1, 0]);
    const T = play({ dice: [1], turns: 1, setup: [{ pos: 78 }, { pos: 50, cards: 1 }, { pos: 60, cards: 1 }, { pos: 90 }] });
    expect(T.map((p) => p.cards)).toEqual([1, 1, 0, 0]);
  });
});

describe("v3 simulator: whole games", () => {
  it("2–4 robots: every game ends, seats near fair", () => {
    for (const players of [2, 3, 4]) {
      const r = simulate3(lf, { players }, 4000, 7);
      expect(r.capped).toBe(0);
      for (const w of r.fairness.seatWinPct) expect(Math.abs(w - 100 / players)).toBeLessThan(4);
    }
  });
  it("the same seed plays the same games", () => {
    const a = simulate3(lf, { players: 4, perGame: true }, 50, 3), b = simulate3(lf, { players: 4, perGame: true }, 50, 3);
    expect(a.records).toEqual(b.records);
  });
});
