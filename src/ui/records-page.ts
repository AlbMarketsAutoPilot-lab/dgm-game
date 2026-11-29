// The Records page (M6, docs/prompts/MathMode.md §5, owner 29 Nov 2026): the math points and lanterns of each nickname on
// this device. It replaces the win times of Step I phase E: all win timers and time measuring are gone. Over the whole
// screen, like the postcard album; opened from the start screen and from the win popup, "Back" closes it.
// Every text a player sees is owner-approved, word for word.
import { artFor } from "../render/art";

export const RT = {
  button: "Records",
  back: "Back",
  title: "Records",
};

/** The win times of Step I phase E, no longer kept (M6): taken off the device. */
const OLD_TIMES = "dgm.records.v1";

export function dropWinTimes(): void {
  try {
    localStorage.removeItem(OLD_TIMES);
  } catch {
    // storage blocked: nothing was kept there either
  }
}

/** The Records, over the whole screen; resolves when it is closed. */
export function showRecords(): Promise<void> {
  return new Promise((done) => {
    const el = document.createElement("div");
    el.className = "album records"; // the album's page: over everything, Back at the top
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    el.setAttribute("aria-label", RT.title);
    el.innerHTML = `<div class="album-top"><h2>${RT.title}</h2><button class="primary">${RT.back}</button></div>`
      + `<div class="r-head"><div class="r-art" aria-hidden="true">${artFor("lanterns", "")}</div></div>`;
    const back = el.querySelector("button")!, before = document.activeElement as HTMLElement | null;
    const close = () => { document.removeEventListener("keydown", onKey); el.remove(); before?.focus?.({ preventScroll: true }); done(); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { e.preventDefault(); close(); } };
    back.onclick = close;
    document.addEventListener("keydown", onKey);
    document.body.append(el);
    back.focus({ preventScroll: true });
  });
}
