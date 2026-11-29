// The v3 app engine (src/engine/v3) plays exactly the same games as the v3 simulator (tools/sim/engine3.mjs):
// same seed -> same throws, same winner, same length and the same record for every player, with 2–4 robots.
// So every number in docs/analysis/stepI-A_measure.md (robot rows) holds for the app (owner, 25 Nov 2026: both engines kept).
// Math mode step M5 (owner, 29 Nov 2026): also with people at the table: "quiz" (does every quiz: uses the card at the first
// chance, receives every card, takes every area bonus) and "noquiz" (never does one), as the simulator plays them.
import { describe, expect, it } from "vitest";
import { rng } from "../src/engine/rng";
import { DESTINATIONS, Game3, playGame3, recordOf3, robot, runTurn3, type Decider3 } from "../src/engine/v3";
// @ts-expect-error -- plain JavaScript without type declarations
import { simulate3 } from "../tools/sim/engine3.mjs";

const SEEDS = 400;
const board = DESTINATIONS["lantern-festival"];

/** The simulator's people, as the game screen would answer for them (the Swap Market partner as the robot picks it). */
const PEOPLE: Record<string, Decider3> = {
  quiz: (d, g) => (d.kind === "swapMarket" ? robot(d, g) : true),
  noquiz: (d, g) => (d.kind === "swapMarket" ? robot(d, g) : false),
};
function playMixed(types: string[], seed: number) {
  const g = new Game3(board, { players: types.length, rng: rng(seed), maxRounds: 3000, robots: types.map((t) => t === "robot") });
  const decide: Decider3 = (d, view) => (types[d.player] === "robot" ? robot(d, view) : PEOPLE[types[d.player]](d, view));
  while (!g.over) runTurn3(g, decide);
  return g.winner === null ? null : recordOf3(g);
}

describe("Lantern Festival (v3): game by game against the simulator", () => {
  it.each([2, 3, 4])("%i robots, " + SEEDS + " seeds", (players) => {
    for (let seed = 1; seed <= SEEDS; seed++) {
      const js = simulate3(board, { players, perGame: true }, 1, seed);
      const ts = playGame3(board, players, rng(seed));
      if (js.games === 0) { expect(ts, `seed ${seed}`).toBeNull(); continue; }
      expect({ seed, ...ts }).toEqual({ seed, ...js.records[0] });
    }
  });

  it.each([
    [["quiz", "robot"]], [["noquiz", "robot"]], [["quiz", "noquiz", "robot"]], [["robot", "quiz", "robot", "noquiz"]], [["quiz", "quiz", "quiz", "quiz"]],
  ])("people and robots %j, " + SEEDS + " seeds", (types) => {
    for (let seed = 1; seed <= SEEDS; seed++) {
      const js = simulate3(board, { players: types.length, types, perGame: true }, 1, seed);
      const ts = playMixed(types, seed);
      if (js.games === 0) { expect(ts, `seed ${seed}`).toBeNull(); continue; }
      expect({ seed, ...ts }).toEqual({ seed, ...js.records[0] });
    }
  });

  it("many games from one random source: the same games, one after another", () => {
    const js = simulate3(board, { players: 4, perGame: true }, 3000, 9000);
    const rand = rng(9000), ts = [];
    for (let g = 0; g < 3000; g++) { const r = playGame3(board, 4, rand); if (r) ts.push(r); }
    expect(js.capped).toBe(3000 - ts.length);
    expect(ts).toEqual(js.records);
  });
});
