import type { Metadata } from "next";
import Link from "next/link";
import { hasLink, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: "From full-stack engineer to product operations, and now toward product management.",
};

const steps = [
  {
    when: "Oct 2023 to Mar 2025",
    where: "Software engineer, AppLever Tech",
    what: "Built 10+ apps for 50K+ users and acted as the main contact for clients across 5+ projects at once.",
  },
  {
    when: "Mar to Aug 2025",
    where: "Associate software developer, Lyfverse Technologies",
    what: "Shipped 5+ web and mobile products to 10,000+ users, working in sprints beside product managers. Cut requirement gaps by 40% and used A/B tests and DAU/MAU to check feature decisions.",
  },
  {
    when: "Sep 2025 to now",
    where: "Technical consultant, Intervue.io",
    what: "Own 40+ client accounts in India and abroad, with ₹1–2 crore in revenue. I run discovery with clients, rank what they ask for using RICE, and report delivery to leadership.",
  },
];

export default function AboutPage() {
  const { linkedin, github, resume } = site.links;
  const links = [
    hasLink(linkedin) && { label: "LinkedIn", href: linkedin },
    hasLink(github) && { label: "GitHub", href: github },
    hasLink(resume) && { label: "Download resume (PDF)", href: resume },
  ].filter(Boolean) as { label: string; href: string }[];

  return (
    <main className="mx-auto max-w-4xl px-5 py-10">
      <div className="grid gap-8 md:grid-cols-[1fr_220px]">
        <div>
          <h1 className="text-4xl sm:text-5xl">From building products to deciding what to build</h1>
          <p className="mt-5 max-w-[60ch] text-lg text-ink-soft">
            I started as a full-stack engineer, moved into product operations and client success,
            and now want to do the product work full time: finding the right problem, ranking the
            options honestly, and measuring what happened.
          </p>
        </div>
        {/* Photo slot: replace the initials with <Image> and a real alt text once a photo is added. */}
        <div
          aria-hidden="true"
          className="font-display flex aspect-square w-40 items-center justify-center rounded-3xl bg-blue text-5xl font-extrabold text-white md:w-full"
        >
          GK
        </div>
      </div>

      <h2 className="mt-12 text-2xl">The path so far</h2>
      <ol className="mt-4 space-y-4">
        {steps.map((s) => (
          <li key={s.where} className="rounded-xl border border-line bg-paper p-5">
            <p className="text-sm text-ink-soft">{s.when}</p>
            <p className="font-display text-xl font-extrabold">{s.where}</p>
            <p className="mt-2 max-w-[62ch]">{s.what}</p>
          </li>
        ))}
      </ol>

      <h2 className="mt-12 text-2xl">What I practise</h2>
      <p className="mt-3 max-w-[62ch]">
        Prioritisation with RICE and MoSCoW, OKRs and North Star metrics, discovery and
        voice-of-customer programmes, PRDs, and KPI and SLA reporting. I can also read and write the
        code.
      </p>

      <div className="mt-10 flex flex-wrap gap-3">
        {links.map((l) => (
          <a key={l.label} href={l.href} className="inline-flex min-h-11 items-center rounded-lg border border-line bg-paper px-4 font-semibold hover:border-blue">
            {l.label}
          </a>
        ))}
        <Link href="/contact" className="inline-flex min-h-11 items-center rounded-lg bg-blue px-4 font-semibold text-white">
          Get in touch
        </Link>
      </div>
    </main>
  );
}
