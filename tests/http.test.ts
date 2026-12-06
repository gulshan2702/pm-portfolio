import { describe, expect, it } from "vitest";
import { readJsonLimited } from "../src/lib/http";

const post = (body: string) => new Request("http://localhost/api/x", { method: "POST", body });

describe("readJsonLimited", () => {
  it("parses a small JSON body", async () => {
    expect(await readJsonLimited(post('{"a":1}'))).toEqual({ a: 1 });
  });

  it("returns undefined for invalid JSON", async () => {
    expect(await readJsonLimited(post("{nope"))).toBeUndefined();
  });

  it("returns undefined when the body is over the limit", async () => {
    expect(await readJsonLimited(post(JSON.stringify({ a: "x".repeat(200) })), 100)).toBeUndefined();
  });

  it("returns undefined for an empty body", async () => {
    expect(await readJsonLimited(post(""))).toBeUndefined();
  });
});
