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

  it("stops reading a streamed body once the limit is passed, without trusting Content-Length", async () => {
    let pulled = 0;
    const stream = new ReadableStream<Uint8Array>({
      pull(controller) {
        pulled++;
        if (pulled > 1000) return controller.close();
        controller.enqueue(new TextEncoder().encode("x".repeat(100)));
      },
    });
    const req = new Request("http://localhost/api/x", { method: "POST", body: stream, duplex: "half" } as RequestInit);
    expect(await readJsonLimited(req, 1000)).toBeUndefined();
    expect(pulled).toBeLessThan(50);
  });
});
