import { describe, expect, it } from "vitest";
import { isClick } from "../src/lib/drag";

describe("isClick", () => {
  it("is true for a 2px move", () => {
    expect(isClick(2, 0)).toBe(true);
  });

  it("is false for a 12px move", () => {
    expect(isClick(12, 0)).toBe(false);
  });

  it("is true for zero movement", () => {
    expect(isClick(0, 0)).toBe(true);
  });

  it("uses diagonal distance, so 4px across and 4px down (5.66px) is a drag", () => {
    expect(isClick(4, 4)).toBe(false);
  });

  it("respects a custom threshold", () => {
    expect(isClick(8, 0, 10)).toBe(true);
  });
});
