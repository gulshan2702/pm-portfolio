import { z } from "zod";

export const contactSchema = z.object({
  name: z
    .string({ error: "Enter your name" })
    .trim()
    .min(1, "Enter your name")
    .max(80, "Keep your name under 80 characters"),
  email: z
    .string({ error: "Enter your email address" })
    .trim()
    .max(120, "Keep your email under 120 characters")
    .pipe(z.email("Enter a valid email address")),
  message: z
    .string({ error: "Write a message" })
    .trim()
    .min(10, "Write at least 10 characters")
    .max(2000, "Keep your message under 2000 characters"),
  /** Honeypot: real people never see or fill this field. */
  website: z.string().optional(),
});

export interface ContactRow {
  name: string;
  email: string;
  message: string;
}

export interface ContactResult {
  status: 200 | 400 | 500;
  fieldErrors?: Record<string, string>;
}

export async function submitContact(
  raw: unknown,
  insert: (row: ContactRow) => Promise<void>,
): Promise<ContactResult> {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    return { status: 400, fieldErrors: { form: "Send the form again." } };
  }

  // A filled honeypot is a bot. Say "sent" and store nothing, so it learns nothing.
  const honeypot = (raw as Record<string, unknown>).website;
  if (typeof honeypot === "string" && honeypot.trim() !== "") return { status: 200 };

  const parsed = contactSchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      fieldErrors[key] ??= issue.message;
    }
    return { status: 400, fieldErrors };
  }

  const { name, email, message } = parsed.data;
  try {
    await insert({ name, email, message });
  } catch {
    return { status: 500 };
  }
  return { status: 200 };
}
