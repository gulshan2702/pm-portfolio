/**
 * Reads a JSON request body, refusing anything larger than `maxBytes`.
 * Returns undefined for an empty, oversized or malformed body, so callers answer with a 400.
 * The body is read as a stream with a running byte count, so an oversized or unbounded upload
 * is cancelled early instead of being buffered; Content-Length is only a fast first check.
 */
export async function readJsonLimited(req: Request, maxBytes = 10_000): Promise<unknown | undefined> {
  const declared = Number(req.headers.get("content-length"));
  if (Number.isFinite(declared) && declared > maxBytes) return undefined;
  if (!req.body) return undefined;

  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel().catch(() => {});
      return undefined;
    }
    chunks.push(value);
  }
  if (total === 0) return undefined;

  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const c of chunks) {
    bytes.set(c, offset);
    offset += c.byteLength;
  }
  try {
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return undefined;
  }
}
