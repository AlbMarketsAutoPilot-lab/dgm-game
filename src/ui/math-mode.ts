// Math mode, activation (M4, docs/prompts/MathMode.md §1): every dialogue is Mr. Lin's, in his own panel (his name and
// medallion), the same panel as in the game, so Math mode is part of the game. On the start screen his panel opens over
// the screen, in the middle. Every text below is owner-approved (29 Nov 2026), word for word.
import { DESTINATIONS } from "../engine/v3";
import { cardFace } from "../render/art-modern";
import { esc } from "../render/html";
import { GuidePanel, type GuideButton, type GuideContent } from "./guide-panel";
import { PLAYERS, tokenSvg } from "./players";
import { NICK_MAX, addPerson, loadPeople, nickProblem, type MathPerson } from "../math/progress";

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
  nickTitle: "Your nickname",
  nick: "Choose a nickname: it should not be your real name. I ask so that I can show you the right math questions and keep your math progress apart from everyone else's on this device.",
  nickLabel: "Nickname",
  save: "Save nickname",
  empty: "Please write a nickname.",
  taken: "This nickname is already used on this device. Please choose another one.",
  bad: "Use only letters and numbers, up to 12.",
  welcomeTitle: "Math mode is on",
  welcome: (nick: string) => `Welcome, ${nick}! From now on, your math progress is kept on this device under your nickname. Each new game, pick your nickname to play with Math mode.`,
  understand: "I understand",
  whoTitle: (colour: string) => `Who plays ${colour}?`,
  who: "Pick your nickname to play with Math mode, so I can show you the right math questions and keep your math progress.",
  newNick: "A new nickname",
};

/** The ages offered (owner, 29 Nov 2026): 5 = Kindergarten … 13 = Grade 8; 14 and older start like grown-ups. */
export const OLDER = 14;

const guideName = (): string => DESTINATIONS["lantern-festival"].guide?.name ?? "";

/** Mr. Lin's panel over the whole screen (outside the game), in a box in the middle. Resolves with the button pressed
 * (and, with a text box, what was written in it). */
async function talk(c: GuideContent): Promise<string>;
async function talk(c: GuideContent, withText: true): Promise<[string, string]>;
async function talk(c: GuideContent, withText?: true): Promise<string | [string, string]> {
  const layer = document.createElement("div");
  layer.className = "math-layer";
  layer.innerHTML = `<div class="math-box"></div>`;
  document.body.append(layer);
  const panel = new GuidePanel(layer.firstElementChild as HTMLElement, guideName());
  try {
    const v = await panel.show(c);
    return withText ? [v, panel.text] : v;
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
  ages.push({ label: MT.older, value: String(OLDER), span: 3 }, { label: MT.back, value: "back", foot: true });
  const v = await talk({ title: forSeat(seat, MT.ageTitle), art: tokenSvg(seat, "tok", true), text: MT.age, buttons: ages, grid: "ages" });
  return v === "back" || v === "replaced" ? null : Number(v);
}

/** Screen C: a new nickname for the person at `seat`, saved with their age. Null: "Back". */
export async function askNick(seat: number, age: number): Promise<MathPerson | null> {
  const why = { empty: MT.empty, bad: MT.bad, taken: MT.taken };
  for (;;) {
    const [v, text] = await talk({
      title: forSeat(seat, MT.nickTitle), art: tokenSvg(seat, "tok", true), text: MT.nick,
      field: { label: MT.nickLabel, max: NICK_MAX, check: (t) => { const p = nickProblem(t, loadPeople()); return p ? why[p] : null; } },
      buttons: [{ label: MT.save, value: "save", primary: true, submit: true }, { label: MT.back, value: "back" }],
    }, true);
    if (v !== "save") return null;
    const p = addPerson(text, age);
    if (typeof p !== "string") return p; // (checked again against what is stored now: asked again if it was just taken)
  }
}

/** Screen D: the welcome, once a new nickname is saved. */
export async function welcome(seat: number, p: MathPerson): Promise<void> {
  await talk({ title: forSeat(seat, MT.welcomeTitle), art: tokenSvg(seat, "tok", true), text: MT.welcome(esc(p.nick)), buttons: [{ label: MT.understand, value: "ok", primary: true }] });
}

/** Screen E: which saved nickname plays this seat. The nickname, "new" (a new one), or null ("Back"). */
export async function askWho(seat: number, free: MathPerson[]): Promise<string | null> {
  const v = await talk({
    title: forSeat(seat, MT.whoTitle(PLAYERS[seat].name)), art: tokenSvg(seat, "tok", true), text: MT.who, grid: "names",
    buttons: [...free.map((p) => ({ label: p.nick, value: `nick:${p.nick}` })), { label: MT.newNick, value: "new", foot: true, primary: true }, { label: MT.back, value: "back", foot: true, primary: true }],
  });
  return v.startsWith("nick:") ? v.slice(5) : v === "new" ? "new" : null;
}

/** A new person at `seat`: the age (B), the nickname (C), the welcome (D). Null: "Back" on the age. */
async function newPerson(seat: number): Promise<MathPerson | null> {
  for (;;) {
    const age = await askAge(seat);
    if (age === null) return null;
    const p = await askNick(seat, age); // "Back": the age again
    if (p) { await welcome(seat, p); return p; }
  }
}

/**
 * After "Let's go!" while Math mode is on (owner, 29 Nov 2026: on for every person at the table or for nobody): each
 * person, in seat order, picks a saved nickname (E) or makes a new one (B, C, D); robots are never asked. A nickname is
 * picked by one seat only. Null: "Back", to the start screen; else each seat's nickname (null for robots).
 * "Back" on the age goes back to E, or to the start screen when E was not shown (no saved nickname free).
 */
export async function meetPlayers(computer: boolean[]): Promise<(string | null)[] | null> {
  const out: (string | null)[] = [];
  for (let seat = 0; seat < computer.length; seat++) {
    if (computer[seat]) { out.push(null); continue; }
    let nick: string | null = null;
    while (!nick) {
      const free = loadPeople().filter((p) => !out.includes(p.nick));
      const who = free.length ? await askWho(seat, free) : "new";
      if (who === null) return null;
      if (who !== "new") { nick = who; break; }
      const p = await newPerson(seat);
      if (p) nick = p.nick;
      else if (!free.length) return null; // E was not shown: "Back" goes to the start screen
    }
    out.push(nick);
  }
  return out;
}
