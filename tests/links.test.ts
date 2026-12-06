import { describe, expect, it } from "vitest";
import { telUrl, whatsappUrl } from "../src/lib/links";

describe("whatsappUrl", () => {
  it("adds the India code to a 10-digit number", () => {
    expect(whatsappUrl("8050991314")).toBe("https://wa.me/918050991314");
  });
  it("strips spaces, dashes and a leading +", () => {
    expect(whatsappUrl("+91 80509-91314")).toBe("https://wa.me/918050991314");
  });
  it("encodes a prefilled message", () => {
    expect(whatsappUrl("8050991314", "Hi Gulshan & team")).toBe(
      "https://wa.me/918050991314?text=Hi%20Gulshan%20%26%20team",
    );
  });
  it("returns an empty string for an unusable number", () => {
    expect(whatsappUrl("abc")).toBe("");
    expect(whatsappUrl("")).toBe("");
  });
});

describe("telUrl", () => {
  it("builds a tel: link with the country code", () => {
    expect(telUrl("8050991314")).toBe("tel:+918050991314");
  });
});
