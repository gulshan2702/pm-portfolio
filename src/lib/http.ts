/**
 * Reads a JSON request body, refusing anything larger than `maxBytes`.
 * Returns undefined for an empty, oversized or malformed body, so callers answer with a 400.
 */
export async function readJsonLimited(req: Request, maxBytes = 10_000): Promise<unknown | undefined> {
  const declared = Number(req.headers.get("content-length"));
  if (Number.isFinite(declared) && declared > maxBytes) return undefined;

  const text = await req.text();
  if (!text || new TextEncoder().encode(text).length > maxBytes) return undefined;

  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}
