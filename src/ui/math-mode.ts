// Math mode, activation (M4, docs/prompts/MathMode.md §1): every dialogue is Mr. Lin's, in his own panel (his name and
// medallion), the same panel as in the game, so Math mode is part of the game. On the start screen his panel opens over
// the screen, in the middle. Every text below is owner-approved (29 Nov 2026), word for word.
import { DESTINATIONS } from "../engine/v3";
import { cardFace } from "../render/art-modern";
import { GuidePanel, type GuideContent } from "./guide-panel";

const MT = {
  askTitle: "Math mode",
  ask: "Before the journey begins, traveller: would you like to activate Math mode in the game? A short math quiz gives you the chance of bonuses in the game: to use and receive Bonus cards, and to get the gift of each area. You can also say no now and turn it on later, during a game.",
  yes: "Yes, activate Math mode",
  notNow: "Not now",
  offTitle: "Deactivate Math mode?",
  off: "By deactivating Math mode you will not receive Bonus cards and other game bonuses.",
  offYes: "Deactivate",
  offNo: "Changed my mind",
};

const guideName = (): string => DESTINATIONS["lantern-festival"].guide?.name ?? "";

/** Mr. Lin's panel over the whole screen (outside the game), in a box in the middle. Resolves with the button pressed. */
async function talk(c: GuideContent): Promise<string> {
  const layer = document.createElement("div");
  layer.className = "math-layer";
  layer.innerHTML = `<div class="math-box"></div>`;
  document.body.append(layer);
  const panel = new GuidePanel(layer.firstElementChild as HTMLElement, guideName());
  try {
    return await panel.show(c);
  } finally {
    panel.dispose();
    layer.remove();
  }
}

/** Screen A: asked once on the device, before the start screen. True: the person wants to activate Math mode. */
export async function askMathMode(): Promise<boolean> {
  const v = await talk({
    title: MT.askTitle, text: MT.ask, art: cardFace("bonus", ""),
    buttons: [{ label: MT.yes, value: "yes", primary: true }, { label: MT.notNow, value: "no" }],
  });
  return v === "yes";
}

/** "Deactivate Math mode" ticked on the start screen (owner, 29 Nov 2026). True: deactivate now. "Changed my mind" is the
 * main button, so a quick tap keeps Math mode. */
export async function confirmDeactivate(): Promise<boolean> {
  const v = await talk({
    title: MT.offTitle, text: MT.off, art: cardFace("bonus", ""),
    buttons: [{ label: MT.offYes, value: "off" }, { label: MT.offNo, value: "keep", primary: true }],
  });
  return v === "off";
}
