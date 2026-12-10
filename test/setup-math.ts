// Audit T1: chapters load by grade in the game; the tests load every grade first.
import { COURSE, loadGrades } from "../src/math/course";

await loadGrades(COURSE);
