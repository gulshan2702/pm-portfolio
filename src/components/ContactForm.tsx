"use client";

import { useState, type FormEvent } from "react";

type State = { kind: "idle" } | { kind: "sending" } | { kind: "sent" } | { kind: "error"; fields: Record<string, string>; message?: string };

const input =
  "mt-1.5 block min-h-11 w-full rounded-lg border border-line bg-paper px-3 py-2 text-base";

export function ContactForm() {
  const [state, setState] = useState<State>({ kind: "idle" });

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setState({ kind: "sending" });
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        form.reset();
        setState({ kind: "sent" });
        fetch("/api/event", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ path: "/contact", event: "contact_submit" }),
        }).catch(() => {});
        return;
      }
      const json = await res.json().catch(() => ({}));
      setState({
        kind: "error",
        fields: json.fieldErrors ?? {},
        message: res.status >= 500 ? "Your message did not send. Try again in a minute." : undefined,
      });
    } catch {
      setState({ kind: "error", fields: {}, message: "You look offline. Check your connection and try again." });
    }
  }

  if (state.kind === "sent") {
    return (
      <div role="status" className="rounded-xl border border-line bg-paper p-6">
        <p className="font-display text-2xl font-extrabold">Message sent.</p>
        <p className="mt-2 text-ink-soft">Thanks for writing. I will reply by email.</p>
        <button type="button" onClick={() => setState({ kind: "idle" })} className="mt-4 min-h-11 font-semibold text-blue underline">
          Send another message
        </button>
      </div>
    );
  }

  const fields = state.kind === "error" ? state.fields : {};
  const sending = state.kind === "sending";

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      {state.kind === "error" && (state.message ?? fields.form) && (
        <p role="alert" className="rounded-lg bg-[var(--sticky-pink)] px-3 py-2 text-sm font-semibold">
          {state.message ?? fields.form}
        </p>
      )}
      {(
        [
          ["name", "Your name", "text", "name"],
          ["email", "Your email", "email", "email"],
        ] as const
      ).map(([id, label, type, auto]) => (
        <div key={id}>
          <label htmlFor={id} className="font-semibold">{label}</label>
          <input
            id={id}
            name={id}
            type={type}
            autoComplete={auto}
            required
            aria-invalid={Boolean(fields[id])}
            aria-describedby={fields[id] ? `${id}-error` : undefined}
            className={input}
          />
          {fields[id] && <p id={`${id}-error`} className="mt-1 text-sm font-semibold text-[#b42318]">{fields[id]}</p>}
        </div>
      ))}
      <div>
        <label htmlFor="message" className="font-semibold">Message</label>
        <textarea
          id="message"
          name="message"
          rows={6}
          required
          aria-invalid={Boolean(fields.message)}
          aria-describedby={fields.message ? "message-error" : undefined}
          className={input}
        />
        {fields.message && <p id="message-error" className="mt-1 text-sm font-semibold text-[#b42318]">{fields.message}</p>}
      </div>
      {/* Honeypot: hidden from people and screen readers, bots fill it. */}
      <div aria-hidden="true" className="absolute -left-[9999px]">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <button
        type="submit"
        disabled={sending}
        className="min-h-11 rounded-lg bg-blue px-5 font-semibold text-white disabled:opacity-60"
      >
        {sending ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
