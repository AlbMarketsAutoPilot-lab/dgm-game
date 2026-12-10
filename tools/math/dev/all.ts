// Math mode dev scripts (not part of the game, not type-checked by tsc): every grade's chapter list in one place.
// When a new grade is set up, add its list here (import { G3 } from "../../../src/math/g3"; ...G3).
import { GK, seeded } from "../../../src/math/gk";
import { G1 } from "../../../src/math/g1";
import { G2 } from "../../../src/math/g2";
import { G3 } from "../../../src/math/g3";
export const ALL = [...GK, ...G1, ...G2, ...G3];
export { seeded };
