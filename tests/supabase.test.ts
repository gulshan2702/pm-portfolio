import { afterEach, describe, expect, it, vi } from "vitest";
import { getSupabase } from "../src/lib/supabase";

afterEach(() => vi.unstubAllEnvs());

describe("getSupabase", () => {
  it("throws naming NEXT_PUBLIC_SUPABASE_URL when it is missing", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "k");
    expect(() => getSupabase()).toThrowError(/NEXT_PUBLIC_SUPABASE_URL/);
  });

  it("throws naming NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY when it is missing", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "");
    expect(() => getSupabase()).toThrowError(/NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY/);
  });

  it("returns a client when both are set", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_dummy");
    expect(typeof getSupabase().from).toBe("function");
  });
});
