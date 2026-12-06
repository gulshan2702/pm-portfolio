import { submitContact } from "@/lib/contact";
import { readJsonLimited } from "@/lib/http";
import { getSupabase } from "@/lib/supabase";

export async function POST(req: Request) {
  const body = await readJsonLimited(req);
  const result = await submitContact(body, async (row) => {
    const { error } = await getSupabase().from("contact_messages").insert(row);
    if (error) throw new Error(error.message);
  });
  return Response.json(
    result.status === 200 ? { ok: true } : { ok: false, fieldErrors: result.fieldErrors },
    { status: result.status },
  );
}
