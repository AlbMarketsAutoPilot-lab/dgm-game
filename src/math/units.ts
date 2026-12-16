// Math mode, units setting (owner, 11 Dec 2026): every question with a measurement unit has two versions, Metric and US,
// each with its own whole numbers (never a conversion, never both systems in one question). The player chooses on the
// quiz's introduction; the choice is kept on this device. Metric is the default.
export type Units = "metric" | "us";

const KEY = "dgm.units.v1";

/** The system chosen on this device (Metric until the player chooses US). */
export function loadUnits(): Units {
  try {
    return localStorage.getItem(KEY) === "us" ? "us" : "metric";
  } catch {
    return "metric";
  }
}

export function saveUnits(u: Units): void {
  try { localStorage.setItem(KEY, u); } catch { /* not kept: the quiz goes on */ }
}
