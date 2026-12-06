import { z } from "zod";

export const EVENT_NAMES = ["view", "open_case_study", "rice_save", "contact_submit"] as const;
export type EventName = (typeof EVENT_NAMES)[number];

// Unknown keys are dropped by zod, so nothing personal can slip into storage.
const eventSchema = z.object({
  path: z.string().max(200).startsWith("/"),
  event: z.enum(EVENT_NAMES),
});

export function parseEvent(raw: unknown): { path: string; event: EventName } | null {
  const parsed = eventSchema.safeParse(raw);
  return parsed.success ? parsed.data : null;
}
