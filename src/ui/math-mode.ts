// Math mode, activation (M4, docs/prompts/MathMode.md §1): every dialogue is Mr. Lin's, in his own panel (his name and
// medallion), the same panel as in the game, so Math mode is part of the game. On the start screen his panel opens over
// the screen, in the middle. Every text below is owner-approved (29 Nov 2026), word for word.
import { DESTINATIONS } from "../engine/v3";
import { artFor } from "../render/art";
import { esc } from "../render/html";
import { GuidePanel, type GuideButton, type GuideContent } from "./guide-panel";
import { PLAYERS, tokenSvg } from "./players";
import { NICK_MAX, addPerson, loadPeople, nickProblem, setMathOn, type MathPerson } from "../math/progress";

const MT = {
  yes: "Yes, activate Math mode",
  notNow: "Not now",
  offTitle: "Deactivate Math mode?",
  off: "By deactivating Math mode you will not receive the area bonuses.",
  offYes: "Deactivate",
  offNo: "Changed my mind",
  // M7 (owner-approved, 30 Nov 2026): deleting a nickname
  delTitle: (nick: string) => `Delete ${nick}?`,
  del: "Deleting this nickname takes its math points, lanterns and gifts off this device. It cannot be undone.",
  delGame: " The saved game it plays in ends too.",
  delYes: "Delete",
  ageTitle: "Your age",
  age: "How old are you? I ask so that I can show you the right math questions for your age, and keep your math progress.",
  noLoadTitle: "The quiz did not load",
  noLoad: "I could not open the questions. Please check your internet connection and try again. If it still does not work, close the game and open it again: your progress is kept.",
  tryAgain: "Try again",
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
  whoTitle: (color: string) => `Who plays ${color}?`,
  who: "Pick your nickname to play with Math mode, so I can show you the right math questions and keep your math progress.",
  newNick: "A new nickname",
  // M5 (owner-approved, 29 Nov 2026)
  quizTitle: "Math quiz",
  takeQuiz: "Take the quiz",
  noThanks: "No, thank you",
  // M6 (owner-approved, 30 Nov 2026): a nickname made in Math Quizzes
  savedTitle: "Your nickname is saved",
  saved: (nick: string) => `Welcome, ${nick}! From now on, your math progress is kept on this device under your nickname, in Math Quizzes and in the game.`,
  quizArea: "To receive this bonus, take a short math quiz first. Answer all 6 questions, whether right or wrong.",
  needArea: "You need Math mode on to receive this bonus. Would you like to activate Math mode in the game?",
  // owner, 30 Dec 2026: Home Town, the first bonus of the journey
  needHome: "Home Town has a bonus for you, and so do the areas ahead. You get them only with Math mode on, each after a short math quiz. Would you like to activate Math mode?",
  // owner, 16 Dec 2026: on the invitations in a game; ticked with "Not now", Mr. Lin asks no more in this game
  dontShow: "Don't show this again",
};

/** Where Mr. Lin speaks: in the game, his own panel there; outside it (none given), his panel over the whole screen. */
export interface Talker {
  show(c: GuideContent): Promise<string>;
  /** What was written in the text box when its button was pressed. */
  readonly text: string;
  /** Whether "Don't show this again" was ticked when the button was pressed (in a game only). */
  readonly ticked?: boolean;
  /** In a game (owner, 16 Dec 2026): "Don't show this again" ticked with "Not now": no more invitations in this game. */
  quiet?(): void;
}

/** The ages offered (owner, 29 Nov 2026): 5 = Kindergarten … 13 = Grade 8; 14 and older: Grade 8 and Algebra 1. */
export const OLDER = 14;

const guideName = (): string => DESTINATIONS["lantern-festival"].guide?.name ?? "";

/** Mr. Lin's panel over the whole screen (outside the game), in a box in the middle, or in the game's own panel (`t`).
 * Resolves with the button pressed (and, with a text box, what was written in it). */
async function talk(c: GuideContent, t?: Talker): Promise<string>;
async function talk(c: GuideContent, t: Talker | undefined, withText: true): Promise<[string, string]>;
async function talk(c: GuideContent, t?: Talker, withText?: true): Promise<string | [string, string]> {
  if (t) {
    const v = await t.show(c);
    return withText ? [v, t.text] : v;
  }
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

/** "Deactivate Math mode" ticked on the start screen (owner, 29 Nov 2026). True: deactivate now. "Changed my mind" is the
 * main button, so a quick tap keeps Math mode. */
export async function confirmDeactivate(): Promise<boolean> {
  const v = await talk({
    title: MT.offTitle, text: MT.off, art: artFor("lanterns", ""),
    buttons: [{ label: MT.offYes, value: "off" }, { label: MT.offNo, value: "keep", primary: true }],
  });
  return v === "off";
}

/** M7 (owner-approved, 30 Nov 2026): Mr. Lin asks before a nickname is deleted; "Changed my mind" is the main button, so
 * a quick tap keeps it. `inGame`: the nickname plays in the saved game, which then ends too. */
export async function confirmDelete(nick: string, inGame: boolean): Promise<boolean> {
  const v = await talk({
    title: esc(MT.delTitle(nick)), text: esc(MT.del + (inGame ? MT.delGame : "")), art: artFor("lanterns", ""),
    buttons: [{ label: MT.delYes, value: "delete" }, { label: MT.offNo, value: "keep", primary: true }],
  });
  return v === "delete";
}

/** The seat's token beside the title, on every screen size, so each person knows the question is theirs. In Math
 * Quizzes (no seat, null): the title alone, and the festival's lanterns as the picture. */
const forSeat = (seat: number | null, title: string): string => seat === null ? title : `<span class="mm-who">${tokenSvg(seat, "mini", true)}${title}</span>`;
const picOf = (seat: number | null): string => (seat === null ? artFor("lanterns", "") : tokenSvg(seat, "tok", true));

/** Screen B: the age of the person at `seat`. Null: "Back". */
export async function askAge(seat: number | null, t?: Talker): Promise<number | null> {
  const ages: GuideButton[] = [];
  for (let a = 5; a < OLDER; a++) ages.push({ label: String(a), value: String(a) });
  ages.push({ label: MT.older, value: String(OLDER), span: 3 }, { label: MT.back, value: "back", foot: true });
  const v = await talk({ title: forSeat(seat, MT.ageTitle), art: picOf(seat), text: MT.age, buttons: ages, grid: "ages" }, t);
  return v === "back" || v === "replaced" ? null : Number(v);
}

/** Screen C: a new nickname for the person at `seat`, saved with their age. Null: "Back". */
export async function askNick(seat: number | null, age: number, t?: Talker): Promise<MathPerson | null> {
  const why = { empty: MT.empty, bad: MT.bad, taken: MT.taken };
  for (;;) {
    const [v, text] = await talk({
      title: forSeat(seat, MT.nickTitle), art: picOf(seat), text: MT.nick,
      field: { label: MT.nickLabel, max: NICK_MAX, check: (t) => { const p = nickProblem(t, loadPeople()); return p ? why[p] : null; } },
      buttons: [{ label: MT.save, value: "save", primary: true, submit: true }, { label: MT.back, value: "back" }],
    }, t, true);
    if (v !== "save") return null;
    const p = addPerson(text, age);
    if (typeof p !== "string") return p; // (checked again against what is stored now: asked again if it was just taken)
  }
}

/** Screen D: the welcome, once a new nickname is saved. */
export async function welcome(seat: number, p: MathPerson, t?: Talker): Promise<void> {
  await talk({ title: forSeat(seat, MT.welcomeTitle), art: tokenSvg(seat, "tok", true), text: MT.welcome(esc(p.nick)), buttons: [{ label: MT.understand, value: "ok", primary: true }] }, t);
}

/** Math Quizzes (M6, owner 30 Nov 2026): "New nickname" beside "Back". The age, the nickname, then the welcome, in Mr.
 * Lin's panel over the whole screen. It does not switch Math mode on in the game. Null: "Back" on the age. */
export async function newNickname(): Promise<MathPerson | null> {
  for (;;) {
    const age = await askAge(null);
    if (age === null) return null;
    const p = await askNick(null, age); // "Back": the age again
    if (p) {
      await talk({ title: MT.savedTitle, art: artFor("lanterns", ""), text: MT.saved(esc(p.nick)), buttons: [{ label: MT.understand, value: "ok", primary: true }] });
      return p;
    }
  }
}

/** Screen E: which saved nickname plays this seat. The nickname, "new" (a new one), or null ("Back"). */
export async function askWho(seat: number, free: MathPerson[], t?: Talker): Promise<string | null> {
  const v = await talk({
    title: forSeat(seat, MT.whoTitle(PLAYERS[seat].name)), art: tokenSvg(seat, "tok", true), text: MT.who, grid: "names",
    buttons: [...free.map((p) => ({ label: p.nick, value: `nick:${p.nick}` })), { label: MT.newNick, value: "new", foot: true, primary: true }, { label: MT.back, value: "back", foot: true, primary: true }],
  }, t);
  return v.startsWith("nick:") ? v.slice(5) : v === "new" ? "new" : null;
}

/** A new person at `seat`: the age (B), the nickname (C), the welcome (D). Null: "Back" on the age. */
async function newPerson(seat: number, t?: Talker): Promise<MathPerson | null> {
  for (;;) {
    const age = await askAge(seat, t);
    if (age === null) return null;
    const p = await askNick(seat, age, t); // "Back": the age again
    if (p) { await welcome(seat, p, t); return p; }
  }
}

/**
 * After "Play Game" while Math mode is on (owner, 29 Nov 2026: on for every person at the table or for nobody): each
 * person, in seat order, picks a saved nickname (E) or makes a new one (B, C, D); robots are never asked. A nickname is
 * picked by one seat only. Null: "Back", to the start screen; else each seat's nickname (null for robots).
 * "Back" on the age goes back to E, or to the start screen when E was not shown (no saved nickname free).
 */
export async function meetPlayers(computer: boolean[], t?: Talker): Promise<(string | null)[] | null> {
  const out: (string | null)[] = [];
  for (let seat = 0; seat < computer.length; seat++) {
    if (computer[seat]) { out.push(null); continue; }
    let nick: string | null = null;
    while (!nick) {
      const free = loadPeople().filter((p) => !out.includes(p.nick));
      const who = free.length ? await askWho(seat, free, t) : "new";
      if (who === null) return null;
      if (who !== "new") { nick = who; break; }
      const p = await newPerson(seat, t);
      if (p) nick = p.nick;
      else if (!free.length) return null; // E was not shown: "Back" goes to the start screen
    }
    out.push(nick);
  }
  return out;
}

/** Mr. Lin's words `c` with "Yes, activate Math mode" · "Not now"; on yes, every person's nickname (E, or B, C, D) and
 * Math mode on for everyone. Null: "Not now" or "Back" (Math mode stays off). */
async function activateWith(c: GuideContent, t: Talker, computer: boolean[]): Promise<(string | null)[] | null> {
  const v = await talk({ ...c, ...(t.quiet ? { tick: MT.dontShow } : {}), buttons: [{ label: MT.yes, value: "yes", primary: true }, { label: MT.notNow, value: "no" }] }, t);
  if (v !== "yes") {
    if (v === "no" && t.ticked) t.quiet?.();
    return null;
  }
  const nicks = await meetPlayers(computer, t);
  if (nicks) setMathOn(true);
  return nicks;
}

/**
 * M5, popup D (owner, 29 Nov 2026): a person enters an area with a bonus. `told`: Mr. Lin's announcement (the area's name,
 * picture and saying). Math mode on: the announcement with the quiz line ("Take the quiz" · "No, thank you"). Off: the
 * announcement with the invitation (`home`: the first one of a journey, in Home Town, also tells of the areas ahead;
 * owner, 30 Dec 2026); once activated, the quiz line in the "Math quiz" popup. The nicknames when Math mode was just
 * activated (to keep with the game), and whether to take the quiz now.
 */
export async function askQuizForArea(told: GuideContent, t: Talker, computer: boolean[], on: boolean, home = false): Promise<{ quiz: boolean; nicks?: (string | null)[] }> {
  const ask = async (c: GuideContent) =>
    (await talk({ ...c, buttons: [{ label: MT.takeQuiz, value: "quiz", primary: true }, { label: MT.noThanks, value: "no" }] }, t)) === "quiz";
  if (on) return { quiz: await ask({ ...told, question: MT.quizArea }) };
  const nicks = await activateWith({ ...told, question: home ? MT.needHome : MT.needArea }, t, computer);
  if (!nicks) return { quiz: false };
  return { quiz: await ask({ title: MT.quizTitle, text: MT.quizArea, art: told.art }), nicks };
}

/** The questions could not be loaded (no connection, or a new version of the game since this page was opened): Mr. Lin
 * says so (audit, 25 Dec 2026: the game stood still without a word). True: "Try again". */
export async function askLoadAgain(t?: Talker): Promise<boolean> {
  const v = await talk({ title: MT.noLoadTitle, text: MT.noLoad, buttons: [{ label: MT.tryAgain, value: "again", primary: true }, { label: MT.notNow, value: "no" }] }, t);
  return v === "again";
}
