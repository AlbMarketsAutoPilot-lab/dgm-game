// Math mode, what the device keeps (M4, docs/prompts/MathMode.md §1 and §7): apart from the saved game and the other small
// settings, and only on this device (C1). Blocked or tampered storage never gives an error: the game goes on.

/** M4's "Math mode?" question before the start screen was removed in M6 (owner, 30 Nov 2026); its flag is taken off. */
const ASKED = "dgm.math.asked.v1";

export function dropMathAsked(): void {
  try {
    localStorage.removeItem(ASKED);
  } catch {
    // storage blocked: nothing was kept there either
  }
}

const ON = "dgm.math.on.v1";

/** Whether Math mode is on (owner, 29 Nov 2026: one switch for the device, on for every person at the table or for
 * nobody; robots have nothing to do with it). It stays on until "Deactivate Math mode" on the start screen. */
export function mathOn(): boolean {
  try {
    return localStorage.getItem(ON) === "yes";
  } catch {
    return unkeptOn;
  }
}

export function setMathOn(on: boolean): void {
  try {
    if (on) localStorage.setItem(ON, "yes"); else localStorage.removeItem(ON);
  } catch {
    unkeptOn = on; // not kept: only for as long as the page is open
  }
}

// ---- The people (M4, MathMode.md §7): per nickname, the age and the math progress, and nothing else ----

const PEOPLE = "dgm.math.v1";
/** The longest nickname (owner-approved, 29 Nov 2026: "up to 12"). */
export const NICK_MAX = 12;

export interface MathPerson {
  /** As the person wrote it (spaces tidied). */
  nick: string;
  /** 5–13, or 14 for "14 or older" (owner, 23 Dec 2026: Grade 8 and Algebra 1 together, `adult`). */
  age: number;
  /** Each chapter done in a game: its 6 questions in the chapter's order, "1" right, "0" wrong ("101101"). */
  done: Record<string, string>;
  /** Word and idea chapters: the next block to give (1–5; after 5 back to 1; Content safety). Missing = block 1. */
  block: Record<string, number>;
  /** The Gifts unlocked, and the one chosen (M7). */
  gifts: string[];
  gift: string | null;
}

/** Letters and numbers of any language, and single spaces between words. */
const NICK_RE = /^[\p{L}\p{N}]+( [\p{L}\p{N}]+)*$/u;
/** The nickname as written, tidied: the same letters, spaces trimmed and single. */
export const tidyNick = (s: string): string => s.normalize("NFC").trim().replace(/\s+/g, " ");
/** Two nicknames are the same when they differ only in capitals ("Tiger" and "tiger"). */
const sameNick = (a: string, b: string): boolean => tidyNick(a).toLocaleLowerCase() === tidyNick(b).toLocaleLowerCase();

/** What is wrong with a new nickname, or null when it can be used. */
export function nickProblem(raw: string, people: MathPerson[]): "empty" | "bad" | "taken" | null {
  const n = tidyNick(raw);
  if (!n) return "empty";
  if ([...n].length > NICK_MAX || !NICK_RE.test(n)) return "bad";
  return people.some((p) => sameNick(p.nick, n)) ? "taken" : null;
}

const isInt = (x: unknown, lo: number, hi: number): x is number => Number.isInteger(x) && (x as number) >= lo && (x as number) <= hi;
const CHAPTER = /^[a-z0-9]{1,8}-\d{1,3}(\.\d{1,3}){2}$/;

/** Checks one stored person; anything unexpected is left out (null), never an error. */
export function parsePerson(x: unknown): MathPerson | null {
  const p = x as MathPerson;
  if (!p || typeof p !== "object" || typeof p.nick !== "string" || nickProblem(p.nick, []) || !isInt(p.age, 5, 14)) return null;
  const done: Record<string, string> = {}, block: Record<string, number> = {};
  if (p.done && typeof p.done === "object")
    for (const [k, v] of Object.entries(p.done)) if (CHAPTER.test(k) && typeof v === "string" && /^[01]{6}$/.test(v)) done[k] = v;
  if (p.block && typeof p.block === "object")
    for (const [k, v] of Object.entries(p.block)) if (CHAPTER.test(k) && isInt(v, 1, 5)) block[k] = v;
  const gifts = Array.isArray(p.gifts) ? p.gifts.filter((g): g is string => typeof g === "string" && /^[a-z0-9-]{1,30}$/.test(g)) : [];
  const gift = typeof p.gift === "string" && gifts.includes(p.gift) ? p.gift : null;
  return { nick: tidyNick(p.nick), age: p.age, done, block, gifts, gift };
}

/** The stored list, checked; a second person with the same nickname is left out. */
export function parsePeople(raw: string | null): MathPerson[] {
  let x: unknown;
  try {
    x = raw ? JSON.parse(raw) : null;
  } catch {
    return [];
  }
  const list = (x as { v?: number; people?: unknown })?.v === 1 ? (x as { people: unknown }).people : null;
  const out: MathPerson[] = [];
  if (Array.isArray(list)) for (const y of list) { const p = parsePerson(y); if (p && !out.some((q) => sameNick(q.nick, p.nick))) out.push(p); }
  return out;
}

/** With storage blocked, the people and the switch last as long as the page is open. */
let unkept: MathPerson[] = [], unkeptOn = false;

export function loadPeople(): MathPerson[] {
  try {
    return parsePeople(localStorage.getItem(PEOPLE));
  } catch {
    return [...unkept];
  }
}

function savePeople(people: MathPerson[]): boolean {
  try {
    localStorage.setItem(PEOPLE, JSON.stringify({ v: 1, people }));
    return true;
  } catch {
    unkept = people;
    return false;
  }
}

/** A new person; their nickname is checked again against what is stored now. The person, or the problem. */
export function addPerson(raw: string, age: number): MathPerson | "empty" | "bad" | "taken" {
  const people = loadPeople(), why = nickProblem(raw, people);
  if (why) return why;
  const p: MathPerson = { nick: tidyNick(raw), age, done: {}, block: {}, gifts: [], gift: null };
  people.push(p);
  savePeople(people); // storage blocked: Math mode still works for this game, it is just not kept
  return p;
}

/** Keeps a person's new progress (the person with the same nickname is replaced). False: not kept (storage blocked). */
export function updatePerson(p: MathPerson): boolean {
  const people = loadPeople(), i = people.findIndex((q) => sameNick(q.nick, p.nick));
  if (i < 0) return false;
  people[i] = p;
  return savePeople(people);
}

/** Takes a nickname and all its math progress and gifts off this device (M7, "Delete this nickname"). False: no such
 * nickname, or not kept (storage blocked). */
export function deletePerson(nick: string): boolean {
  const people = loadPeople(), rest = people.filter((q) => !sameNick(q.nick, nick));
  return rest.length < people.length && savePeople(rest);
}

/** The saved person with this nickname, or null. */
export function findPerson(nick: string): MathPerson | null {
  return loadPeople().find((q) => sameNick(q.nick, nick)) ?? null;
}

// ---- Where a person's course stands (§4: the age chooses the course) ----

/** The grades in course order (data/math/course.json uses these ids). */
export const GRADES = ["gk", "g1", "g2", "g3", "g4", "g5", "g6", "g7", "g8", "alg1"];

/** 14 and older (14 to 100) follow no school grade: Grade 8 and Algebra 1 are both open to them from the start (owner,
 * 23 Dec 2026). */
export const adult = (age: number): boolean => age >= 14;

/** The grades a person goes through: from the one for their age (5 = Kindergarten … 13 = Grade 8) up, one after another,
 * so every age can reach Algebra 1; 14 and older: Grade 8 and Algebra 1, side by side (`adult`). */
export function courseFor(age: number): string[] {
  return GRADES.slice(Math.min(GRADES.indexOf("g8"), Math.max(0, age - 5)));
}

/** The block of a word or idea chapter to give now (1–5). */
export const blockFor = (p: MathPerson, chapter: string): number => p.block[chapter] ?? 1;

/** After a quiz on a word or idea chapter: the next time, the next block (after block 5, block 1 again). */
export const nextBlock = (p: MathPerson, chapter: string): number => (blockFor(p, chapter) % 5) + 1;
