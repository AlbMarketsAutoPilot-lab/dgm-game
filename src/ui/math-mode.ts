// Math mode, activation (M4, docs/prompts/MathMode.md §1): every dialogue is Mr. Lin's, in his own panel (his name and
// medallion), the same panel as in the game, so Math mode is part of the game. On the start screen his panel opens over
// the screen, in the middle. Every text below is owner-approved (29 Nov 2026), word for word.
import { DESTINATIONS } from "../engine/v3";
import { cardFace } from "../render/art-modern";
import { GuidePanel, type GuideButton, type GuideContent } from "./guide-panel";
import { tokenSvg } from "./players";

const MT = {
  askTitle: "Math mode",
  ask: "Before the journey begins, traveller: would you like to activate Math mode in the game? A short math quiz gives you the chance of bonuses in the game: to use and receive Bonus cards, and to get the gift of each area. You can also say no now and turn it on later, during a game.",
  yes: "Yes, activate Math mode",
  notNow: "Not now",
  offTitle: "Deactivate Math mode?",
  off: "By deactivating Math mode you will not receive Bonus cards and other game bonuses.",
  offYes: "Deactivate",
  offNo: "Changed my mind",
  ageTitle: "Your age",
  age: "How old are you? I ask so that I can show you the right math questions for your age, and keep your math progress.",
  older: "14 or older",
  back: "Back",
};

/** The ages offered (owner, 29 Nov 2026): 5 = Kindergarten … 13 = Grade 8; 14 and older start like grown-ups. */
export const OLDER = 14;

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

/** The seat's token beside the title, on every screen size, so each person knows the question is theirs. */
const forSeat = (seat: number, title: string): string => `<span class="mm-who">${tokenSvg(seat, "mini", true)}${title}</span>`;

/** Screen B: the age of the person at `seat`. Null: "Back". */
export async function askAge(seat: number): Promise<number | null> {
  const ages: GuideButton[] = [];
  for (let a = 5; a < OLDER; a++) ages.push({ label: String(a), value: String(a) });
  ages.push({ label: MT.older, value: String(OLDER), span: 3 }, { label: MT.back, value: "back", span: "all" });
  const v = await talk({ title: forSeat(seat, MT.ageTitle), art: tokenSvg(seat, "tok", true), text: MT.age, buttons: ages, grid: true });
  return v === "back" || v === "replaced" ? null : Number(v);
}

/**
 * After "Let's go!" while Math mode is on (owner, 29 Nov 2026: on for every person at the table or for nobody): each
 * person, in seat order, is asked in turn; robots never. False: "Back", to the start screen.
 * M4, built one screen at a time: the age (B) now; the nickname (C), the welcome (D) and the saved nicknames (E) next.
 */
export async function meetPlayers(computer: boolean[]): Promise<boolean> {
  for (let seat = 0; seat < computer.length; seat++) {
    if (computer[seat]) continue;
    if ((await askAge(seat)) === null) return false;
  }
  return true;
}
