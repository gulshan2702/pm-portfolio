import { parseEvent } from "@/lib/events";
import { readJsonLimited } from "@/lib/http";
import { getSupabase } from "@/lib/supabase";

export async function POST(req: Request) {
  const event = parseEvent(await readJsonLimited(req, 1_000));
  if (!event) return new Response(null, { status: 400 });
  // Analytics must never break the page: a failed insert is swallowed.
  try {
    await getSupabase().from("page_events").insert(event);
  } catch {}
  return new Response(null, { status: 204 });
}
