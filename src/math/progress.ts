// Math mode, what the device keeps (M4, docs/prompts/MathMode.md §1 and §7): apart from the saved game, the Records and
// the postcards, and only on this device (C1). Blocked or tampered storage never gives an error: the game goes on.

const ASKED = "dgm.math.asked.v1";

/** Whether the first question "Math mode?" has been answered on this device (it is asked only once). */
export function mathAsked(): boolean {
  try {
    return localStorage.getItem(ASKED) === "yes";
  } catch {
    return true; // storage blocked: never ask again and again
  }
}

export function setMathAsked(): void {
  try {
    localStorage.setItem(ASKED, "yes");
  } catch {
    // not kept: asked again next time
  }
}

const ON = "dgm.math.on.v1";

/** Whether Math mode is on (owner, 29 Nov 2026: one switch for the device, on for every person at the table or for
 * nobody; robots have nothing to do with it). It stays on until "Deactivate Math mode" on the start screen. */
export function mathOn(): boolean {
  try {
    return localStorage.getItem(ON) === "yes";
  } catch {
    return false;
  }
}

export function setMathOn(on: boolean): void {
  try {
    if (on) localStorage.setItem(ON, "yes"); else localStorage.removeItem(ON);
  } catch {
    // not kept: Math mode stays as it was
  }
}
