// The Gifts (M7, owner 30 Nov 2026): 55 icons unlocked by a nickname's math points, kept once unlocked; one may be chosen
// to play with as the token.
import { describe, expect, it } from "vitest";
import { COLLECTIONS, GIFTS, chooseGift, chosenGift, giftById, giftsOf, mathPoints, newGifts, withGifts } from "../src/math/gifts";
import { parsePerson, type MathPerson } from "../src/math/progress";

const person = (done: Record<string, string> = {}, gifts: string[] = [], gift: string | null = null): MathPerson =>
  ({ nick: "Tiger", age: 10, done, block: {}, gifts, gift });

describe("the gifts", () => {
  it("55 gifts, unique ids, thresholds as approved: 10 … 1,000, every 200 to 3,000, every 250 to 10,000", () => {
    expect(GIFTS).toHaveLength(55);
    expect(new Set(GIFTS.map((x) => x.id)).size).toBe(55);
    const want = [10, 25, 50, 75, 100, 150, 200, 250, 300, 350, 400, 500, 600, 700, 800, 900, 1000];
    for (let v = 1200; v <= 3000; v += 200) want.push(v);
    for (let v = 3250; v <= 10000; v += 250) want.push(v);
    expect(GIFTS.map((x) => x.points)).toEqual(want);
  });
  it("never a long wait: at most 250 points between two gifts", () => {
    for (let i = 1; i < GIFTS.length; i++) expect(GIFTS[i].points - GIFTS[i - 1].points).toBeLessThanOrEqual(250);
  });
  it("the owner's names and collections: the first and last, the owner's changes, the rank emblems", () => {
    expect(GIFTS[0]).toMatchObject({ name: "Boba Tea", points: 10, collection: "Cozy Snacks" });
    expect(GIFTS.at(-1)).toMatchObject({ name: "Legend Crown", points: 10000, collection: "Rank Emblems" });
    expect(giftById("diamonds")?.points).toBe(5250);
    expect(giftById("fenrir")?.points).toBe(9250);
    for (const gone of ["crystal", "pegasus", "teapot"]) expect(giftById(gone)).toBeNull();
    expect(GIFTS.filter((x) => x.collection === "Rank Emblems").map((x) => x.points)).toEqual([1000, 2000, 3000, 5000, 7500, 10000]);
    for (const c of COLLECTIONS.slice(0, 7)) expect(GIFTS.filter((x) => x.collection === c)).toHaveLength(7);
    expect(GIFTS.every((x) => COLLECTIONS.includes(x.collection))).toBe(true);
    for (const x of GIFTS) expect(x.id).toMatch(/^[a-z0-9-]{1,30}$/); // what the store accepts (progress.ts)
  });
  it("points unlock gifts: 9 none, 10 Boba Tea, 25 two, 10,000 all", () => {
    expect(giftsOf(person(), 9)).toEqual([]);
    expect(giftsOf(person(), 10).map((x) => x.name)).toEqual(["Boba Tea"]);
    expect(giftsOf(person(), 25)).toHaveLength(2);
    expect(giftsOf(person(), 10000)).toHaveLength(55);
  });
  it("the points are Math Quizzes' points (each chapter's best result)", () => {
    const p = person({ "g5-1.1.3": "101101" }); // 13 points
    expect(mathPoints(p)).toBe(13);
    expect(giftsOf(p).map((x) => x.id)).toEqual(["boba-tea"]);
  });
  it("a gift once unlocked stays, even when the points no longer reach it", () => {
    expect(giftsOf(person({}, ["ramen-bowl"]), 0).map((x) => x.id)).toEqual(["ramen-bowl"]);
  });
  it("withGifts keeps what the points reach, in gift order; nothing new: the same person", () => {
    const p = withGifts(person(), 60);
    expect(p.gifts).toEqual(["boba-tea", "ramen-bowl", "dumplings"]);
    expect(withGifts(p, 60)).toBe(p);
  });
  it("newGifts: what a quiz has just unlocked", () => {
    expect(newGifts(person({ "g5-1.1.3": "100000" }), person({ "g5-1.1.3": "111111" })).map((x) => x.name)).toEqual(["Boba Tea"]);
    expect(newGifts(person({ "g5-1.1.3": "111111" }), person({ "g5-1.1.3": "111111" }))).toEqual([]);
  });
  it("choosing: only an unlocked gift; null goes back to the token", () => {
    const p = person({ "g5-1.1.3": "111111" }); // 20 points: Boba Tea only
    const a = chooseGift(p, "boba-tea");
    expect(chosenGift(a)?.name).toBe("Boba Tea");
    expect(chooseGift(p, "ramen-bowl")).toBe(p);
    expect(chooseGift(p, "nothing")).toBe(p);
    expect(chosenGift(chooseGift(a, null))).toBeNull();
  });
  it("stored gifts survive the store's check; a chosen gift not unlocked is dropped", () => {
    expect(parsePerson(person({}, ["boba-tea"], "boba-tea"))?.gift).toBe("boba-tea");
    expect(parsePerson(person({}, ["boba-tea"], "ramen-bowl"))?.gift).toBeNull();
  });
});

describe("Delete this nickname (M7)", () => {
  it("takes that nickname off the device (any capitals) and keeps the others", async () => {
    const { vi } = await import("vitest");
    const store = new Map<string, string>();
    vi.stubGlobal("localStorage", { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) });
    const { addPerson, deletePerson, loadPeople } = await import("../src/math/progress");
    addPerson("Tiger", 10); addPerson("Dad", 14);
    expect(deletePerson("tiger")).toBe(true);
    expect(loadPeople().map((p) => p.nick)).toEqual(["Dad"]);
    expect(deletePerson("Nobody")).toBe(false);
    vi.unstubAllGlobals();
  });
});
