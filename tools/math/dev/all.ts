// Math mode dev scripts (not part of the game, not type-checked by tsc): every grade's chapter list in one place.
// When a new grade is set up, add its list here (import { G3 } from "../../../src/math/g3"; ...G3).
import { GK, seeded } from "../../../src/math/gk";
import { G1 } from "../../../src/math/g1";
import { G2 } from "../../../src/math/g2";
import { G3 } from "../../../src/math/g3";
import { G4 } from "../../../src/math/g4";
import { G5 } from "../../../src/math/g5";
import { G6 } from "../../../src/math/g6";
import { G7 } from "../../../src/math/g7";
import { G8 } from "../../../src/math/g8";
import { ALG1 } from "../../../src/math/alg1";
// A chapter with Metric and US units (owner, 11 Dec 2026) is listed twice: its Metric version, then "<id>/us".
export const ALL = [...GK, ...G1, ...G2, ...G3, ...G4, ...G5, ...G6, ...G7, ...G8, ...ALG1].flatMap((c) => (c.us ? [c, { ...c, id: `${c.id}/us`, intro: c.us.intro, quiz: c.us.quiz, us: undefined }] : [c]));
export { seeded };
