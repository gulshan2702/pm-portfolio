import { describe, expect, it, vi } from "vitest";
import { submitContact } from "../src/lib/contact";

const valid = { name: "Asha Rao", email: "asha@example.com", message: "Hello, I liked your case study." };

describe("submitContact", () => {
  it("stores a valid message with trimmed values and returns 200", async () => {
    const insert = vi.fn().mockResolvedValue(undefined);
    const result = await submitContact({ ...valid, name: "  Asha Rao  " }, insert);
    expect(result.status).toBe(200);
    expect(insert).toHaveBeenCalledWith({ name: "Asha Rao", email: "asha@example.com", message: valid.message });
  });

  it("rejects an empty name with fieldErrors.name", async () => {
    const insert = vi.fn();
    const result = await submitContact({ ...valid, name: "   " }, insert);
    expect(result.status).toBe(400);
    expect(result.fieldErrors?.name).toBeTruthy();
    expect(insert).not.toHaveBeenCalled();
  });

  it("rejects a 2001-character message with fieldErrors.message", async () => {
    const result = await submitContact({ ...valid, message: "x".repeat(2001) }, vi.fn());
    expect(result.status).toBe(400);
    expect(result.fieldErrors?.message).toBeTruthy();
  });

  it("accepts a 2000-character message", async () => {
    const result = await submitContact({ ...valid, message: "x".repeat(2000) }, vi.fn().mockResolvedValue(undefined));
    expect(result.status).toBe(200);
  });

  it("rejects a message that is only whitespace", async () => {
    const result = await submitContact({ ...valid, message: " ".repeat(30) }, vi.fn());
    expect(result.status).toBe(400);
    expect(result.fieldErrors?.message).toBeTruthy();
  });

  it("rejects an invalid email with fieldErrors.email", async () => {
    const result = await submitContact({ ...valid, email: "not-an-email" }, vi.fn());
    expect(result.status).toBe(400);
    expect(result.fieldErrors?.email).toBeTruthy();
  });

  it("stores HTML in the message unchanged (rendering escapes it, storage does not rewrite it)", async () => {
    const insert = vi.fn().mockResolvedValue(undefined);
    const html = "<script>alert(1)</script> hello there";
    const result = await submitContact({ ...valid, message: html }, insert);
    expect(result.status).toBe(200);
    expect(insert.mock.calls[0][0].message).toBe(html);
  });

  it("returns 200 and never inserts when the honeypot is filled", async () => {
    const insert = vi.fn();
    const result = await submitContact({ ...valid, website: "http://spam.example" }, insert);
    expect(result.status).toBe(200);
    expect(insert).not.toHaveBeenCalled();
  });

  it("returns 200 without inserting when the honeypot is filled even if the rest is invalid", async () => {
    const insert = vi.fn();
    const result = await submitContact({ name: "", email: "x", message: "", website: "bot" }, insert);
    expect(result.status).toBe(200);
    expect(insert).not.toHaveBeenCalled();
  });

  it("returns 400 for a body that is not an object", async () => {
    expect((await submitContact(null, vi.fn())).status).toBe(400);
    expect((await submitContact("hello", vi.fn())).status).toBe(400);
  });

  it("returns 500 when the insert fails", async () => {
    const result = await submitContact(valid, vi.fn().mockRejectedValue(new Error("db down")));
    expect(result.status).toBe(500);
  });
});
