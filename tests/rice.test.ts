import { describe, expect, it } from "vitest";
import { MAX_ITEMS, parseScenario, rankItems, riceScore, type RiceItem } from "../src/lib/rice";

const item = (id: string, over: Partial<RiceItem> = {}): RiceItem => ({
  id, name: id, reach: 1000, impact: 2, confidence: 80, effort: 4, ...over,
});

describe("riceScore", () => {
  it("is 400 for reach 1000, impact 2, confidence 80, effort 4", () => {
    expect(riceScore(item("a"))).toBe(400);
  });
  it("gives 0, not Infinity, when effort is 0", () => {
    expect(riceScore(item("a", { effort: 0 }))).toBe(0);
  });
  it("gives 0 when reach is NaN", () => {
    expect(riceScore(item("a", { reach: NaN }))).toBe(0);
  });
  it("gives 0 when impact is negative", () => {
    expect(riceScore(item("a", { impact: -1 }))).toBe(0);
  });
});

describe("rankItems", () => {
  it("keeps input order on ties", () => {
    expect(rankItems([item("a"), item("b"), item("c")]).map((i) => i.id)).toEqual(["a", "b", "c"]);
  });
  it("returns [] for []", () => {
    expect(rankItems([])).toEqual([]);
  });
  it("assigns ranks 1..n in descending score order", () => {
    const r = rankItems([item("low", { reach: 10 }), item("high", { reach: 5000 }), item("mid")]);
    expect(r.map((i) => [i.id, i.rank])).toEqual([["high", 1], ["mid", 2], ["low", 3]]);
  });
});

describe("parseScenario", () => {
  it("accepts a valid saved scenario", () => {
    expect(parseScenario([item("a")])).toEqual([item("a")]);
  });
  it("rejects non-arrays, nulls and more than MAX_ITEMS items", () => {
    expect(parseScenario(null)).toBeNull();
    expect(parseScenario({})).toBeNull();
    expect(parseScenario(Array.from({ length: MAX_ITEMS + 1 }, (_, i) => item(String(i))))).toBeNull();
  });
  it("rejects items with a wrong field type or an impact outside the allowed scale", () => {
    expect(parseScenario([{ ...item("a"), reach: "lots" }])).toBeNull();
    expect(parseScenario([{ ...item("a"), impact: 7 }])).toBeNull();
  });
});
