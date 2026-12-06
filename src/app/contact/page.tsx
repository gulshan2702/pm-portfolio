import type { Metadata } from "next";
import { ContactForm } from "@/components/ContactForm";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <main className="mx-auto max-w-xl px-5 py-10">
      <h1 className="text-4xl sm:text-5xl">Say hello</h1>
      <p className="mt-3 text-ink-soft">
        Hiring for a product role, or want to compare notes on prioritisation? Write here and I will reply by email.
      </p>
      <div className="mt-8">
        <ContactForm />
      </div>
    </main>
  );
}
