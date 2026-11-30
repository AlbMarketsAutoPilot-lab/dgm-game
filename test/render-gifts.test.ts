// The Gifts' pictures (M7, owner-approved 30 Nov 2026): every gift has its sticker, whole, with ids of its own.
import { describe, expect, it } from "vitest";
import { GIFTS } from "../src/math/gifts";
import { GIFT_ART, giftInner, giftSvg } from "../src/render/art-gifts";

describe("the gift pictures", () => {
  it("one picture per gift, and none without a gift", () => {
    expect(Object.keys(GIFT_ART).sort()).toEqual(GIFTS.map((g) => g.id).sort());
  });
  it("every picture is whole: no missing value, tags closed, the sticker's white edge", () => {
    for (const g of GIFTS) {
      const s = GIFT_ART[g.id]("t-");
      expect(s, g.name).not.toMatch(/undefined|NaN|null|\[object/);
      expect(s.match(/</g)?.length, g.name).toBe(s.match(/>/g)?.length);
      for (const tag of ["g", "defs", "clipPath", "linearGradient", "radialGradient"])
        expect((s.match(new RegExp(`<${tag}[ >]`, "g")) ?? []).length, `${g.name} <${tag}>`).toBe((s.match(new RegExp(`</${tag}>`, "g")) ?? []).length);
      expect(s, g.name).toContain('fill="#fff" stroke="#fff"'); // the die-cut edge
    }
  });
  it("its gradients and clip paths are its own: every id starts with the picture's prefix", () => {
    for (const g of GIFTS) {
      const s = GIFT_ART[g.id]("pre-"), ids = [...s.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
      for (const id of ids) expect(id, g.name).toMatch(/^pre-/);
      for (const ref of s.matchAll(/url\(#([^)]+)\)/g)) expect(ids, g.name).toContain(ref[1]);
    }
  });
  it("two pictures on one page never share an id", () => {
    expect(giftInner("boba-tea")).not.toBe(giftInner("boba-tea"));
    expect(giftInner("nothing")).toBe("");
    expect(giftSvg("donut", "Donut")).toContain('aria-label="Donut"');
    expect(giftSvg("donut")).toContain('aria-hidden="true"');
  });
});
