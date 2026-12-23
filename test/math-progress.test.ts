// Math mode M4: what the device keeps per nickname (MathMode.md §1, §7 and Content safety): unique nicknames, broken or
// tampered data left out, the course from the age, the blocks in turn.
import { describe, expect, it } from "vitest";
import { courseFor, blockFor, nextBlock, nickProblem, parsePeople, tidyNick, type MathPerson } from "../src/math/progress";

const person = (nick: string, age = 10): MathPerson => ({ nick, age, done: {}, block: {}, gifts: [], gift: null });

describe("nicknames", () => {
  it("two people on one device never share a nickname, capitals aside", () => {
    const people = [person("Tiger")];
    expect(nickProblem("tiger", people)).toBe("taken");
    expect(nickProblem("  TIGER ", people)).toBe("taken");
    expect(nickProblem("Tiger 2", people)).toBeNull();
  });
  it("letters and numbers of any language, single spaces, up to 12", () => {
    expect(nickProblem("", [])).toBe("empty");
    expect(nickProblem("   ", [])).toBe("empty");
    expect(nickProblem("Zoë Ëndi 7", [])).toBeNull();
    expect(nickProblem("abcdefghijkl", [])).toBeNull();
    expect(nickProblem("abcdefghijklm", [])).toBe("bad");
    expect(nickProblem("<b>", [])).toBe("bad");
    expect(nickProblem("a.b", [])).toBe("bad");
    expect(tidyNick("  Red   Fox ")).toBe("Red Fox");
  });
});

describe("stored people", () => {
  it("keeps good data and leaves out what is broken or repeated", () => {
    const raw = JSON.stringify({ v: 1, people: [
      { ...person("Tiger"), done: { "g5-1.1.3": "101101", "g5-1.1.4": "12", "bad id": "111111" }, block: { "g6-2.1.1": 3, "g6-2.1.2": 9 }, gifts: ["fox"], gift: "owl" },
      person("tiger"), { nick: "Owl", age: 3 }, { nick: "<x>", age: 10 }, null, "text", person("Owl", 14),
    ] });
    const ps = parsePeople(raw);
    expect(ps.map((p) => p.nick)).toEqual(["Tiger", "Owl"]);
    expect(ps[0].done).toEqual({ "g5-1.1.3": "101101" });
    expect(ps[0].block).toEqual({ "g6-2.1.1": 3 });
    expect(ps[0].gift).toBeNull();
  });
  it("nothing or nonsense stored gives nobody, never an error", () => {
    for (const raw of [null, "", "{", "[]", '{"v":2,"people":[]}', '{"v":1,"people":5}']) expect(parsePeople(raw)).toEqual([]);
  });
});

describe("the course from the age", () => {
  it("age 10 starts at Grade 5; 5 at Kindergarten; 13 at Grade 8; then Algebra 1", () => {
    expect(courseFor(10)).toEqual(["g5", "g6", "g7", "g8", "alg1"]);
    expect(courseFor(5)[0]).toBe("gk");
    expect(courseFor(13)).toEqual(["g8", "alg1"]);
  });
  it("14 and older start with Grade 8, like 13, then Algebra 1 (owner, 23 Dec 2026)", () => {
    expect(courseFor(14)).toEqual(["g8", "alg1"]);
  });
});

describe("blocks in turn", () => {
  it("block 1 first, then 2 … 5, then block 1 again", () => {
    const p = person("Tiger"), seen: number[] = [];
    for (let i = 0; i < 7; i++) { seen.push(blockFor(p, "g6-2.1.1")); p.block["g6-2.1.1"] = nextBlock(p, "g6-2.1.1"); }
    expect(seen).toEqual([1, 2, 3, 4, 5, 1, 2]);
  });
});
