import { describe, expect, it } from "vitest";
import { parseEvent } from "../src/lib/events";

describe("parseEvent", () => {
  it('accepts "/work/x" with "view"', () => {
    expect(parseEvent({ path: "/work/x", event: "view" })).toEqual({ path: "/work/x", event: "view" });
  });

  it("accepts every known event name", () => {
    for (const event of ["view", "open_case_study", "rice_save", "contact_submit"]) {
      expect(parseEvent({ path: "/", event })).not.toBeNull();
    }
  });

  it('returns null for path "evil"', () => {
    expect(parseEvent({ path: "evil", event: "view" })).toBeNull();
  });

  it("returns null for an unknown event name", () => {
    expect(parseEvent({ path: "/", event: "delete_everything" })).toBeNull();
  });

  it("returns null for a path longer than 200 characters", () => {
    expect(parseEvent({ path: "/" + "a".repeat(200), event: "view" })).toBeNull();
  });

  it("returns null for non-object input", () => {
    expect(parseEvent(null)).toBeNull();
    expect(parseEvent("view")).toBeNull();
  });

  it("drops extra fields so nothing personal can be stored", () => {
    expect(parseEvent({ path: "/", event: "view", ip: "1.2.3.4", email: "a@b.c" })).toEqual({ path: "/", event: "view" });
  });
});
