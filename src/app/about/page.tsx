import type { Metadata } from "next";
import { ContactChannels } from "@/components/ContactChannels";
import { hasLink, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: "Technical consultant in product operations: 40+ accounts, ₹1–2 crore in revenue, and a path from full-stack engineer toward product management.",
};

const stats = [
  { value: "₹1–2 Cr", label: "revenue owned" },
  { value: "40+", label: "client accounts" },
  { value: "35%+", label: "fulfilment improvement" },
  { value: "50K+", label: "users served" },
];

// Newest first. Every line comes from the resume.
const roles = [
  {
    title: "Technical Consultant, Product Operations and Client Success",
    org: "Intervue.io",
    place: "Bengaluru",
    when: "Sep 2025 to present",
    current: true,
    bullets: [
      "Own 40+ client accounts in India and abroad, with ₹1–2 crore in revenue. Client retention up 15% and revenue up 20%+, working with customer success, sales and engineering through account plans and quarterly business reviews.",
      "Raised client fulfilment by 35%+ by redesigning the hiring funnel and tightening delivery governance across 10+ accounts in India and APAC.",
      "Ran product discovery and voice-of-customer sessions with global clients, turned them into a RICE-ranked backlog, cut time to resolution by 40% and lifted NPS by 20 points.",
      "Presented executive dashboards, PRDs and business cases to senior leadership, and ran Agile and Scrum ceremonies across distributed teams.",
    ],
  },
  {
    title: "Associate Software Developer, Full Stack and Product",
    org: "Lyfverse Technologies",
    place: "Bengaluru",
    when: "Mar to Aug 2025",
    bullets: [
      "Delivered 5+ web and mobile products to 10,000+ users, working in sprints with product managers. Requirement gaps fell 40% and go-to-market sped up 35%.",
      "Improved API response times by 45% at 99.5% uptime, and used A/B tests and DAU/MAU to check feature decisions.",
    ],
  },
  {
    title: "Software Engineer, Full Stack and Client Liaison",
    org: "AppLever Tech",
    place: "Bengaluru",
    when: "Oct 2023 to Mar 2025",
    bullets: [
      "Built 10+ solutions for 50K+ users, and was the main client contact across 5+ concurrent projects, tracking product health metrics to guide decisions.",
    ],
  },
];

const competencies = [
  "Roadmapping and prioritisation", "RICE and MoSCoW", "OKRs and North Star metrics",
  "Discovery and user research", "Voice-of-customer programmes", "PRDs and product specs",
  "Sprint planning and backlog grooming", "KPI and SLA reporting", "Stakeholder and client management",
  "Escalation and risk management", "Cross-functional leadership", "Agile, Scrum and Kanban",
];

const toolbox = [
  ["Languages", "Python, SQL, Java, C++, JavaScript, TypeScript, Dart"],
  ["Frameworks", "React, Next.js, React Native, Node.js, FastAPI, Flutter, Redux"],
  ["Cloud and DevOps", "AWS (EC2, S3, Lambda), Docker, GitHub Actions, Vercel, Firebase"],
  ["Data", "PostgreSQL, MySQL, MongoDB, Redis, Supabase"],
  ["AI and tools", "LLM APIs (OpenAI, Anthropic), Cursor, GitHub Copilot, Postman"],
  ["PM and ops", "JIRA, Confluence, Notion, Figma (basic), Mixpanel, revenue forecasting"],
] as const;

export default function AboutPage() {
  const { github } = site.links;
  return (
    <main className="mx-auto max-w-5xl px-5 py-10">
      {/* Hero */}
      <section className="grid items-center gap-8 md:grid-cols-[1fr_200px]">
        <div>
          <h1 className="text-4xl sm:text-6xl">
            From building products to <span className="marker">deciding what to build</span>
          </h1>
          <p className="mt-5 max-w-[58ch] text-lg text-ink-soft">
            I am a technical consultant in product operations with three years across engineering,
            client delivery and revenue. I started as a full-stack engineer. Now I find the right
            problem, rank the options honestly, and measure what happened.
          </p>
        </div>
        {/* Photo slot: swap the initials for <Image> with real alt text once a photo is added. */}
        <div
          aria-hidden="true"
          className="font-display flex aspect-square w-36 rotate-3 items-center justify-center rounded-3xl bg-blue text-5xl font-extrabold text-white shadow-[0_14px_30px_rgba(59,91,255,0.35)] md:w-full"
        >
          GK
        </div>
      </section>

      {/* Numbers */}
      <ul className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-4">
        {stats.map((s, i) => (
          <li
            key={s.label}
            className="rounded-xl border border-line p-4"
            style={{ background: ["var(--sticky-yellow)", "var(--sticky-pink)", "var(--sticky-green)", "#dfe6ff"][i] }}
          >
            <p className="font-display text-3xl font-extrabold">{s.value}</p>
            <p className="text-sm">{s.label}</p>
          </li>
        ))}
      </ul>

      {/* Experience, newest first */}
      <h2 className="mt-14 text-3xl">Where I have worked</h2>
      <ol className="mt-6 border-l-2 border-line pl-6 md:pl-8">
        {roles.map((r) => (
          <li key={r.org} className="relative pb-8 last:pb-0">
            <span
              aria-hidden="true"
              className={`absolute -left-[33px] top-1.5 h-4 w-4 rounded-full border-2 border-board md:-left-[41px] ${r.current ? "bg-blue" : "bg-[#9aa4c7]"}`}
            />
            <div className="rounded-2xl border border-line bg-paper p-5 shadow-[0_1px_0_#e3e6f2] md:p-6">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <p className="text-sm text-ink-soft">{r.when}</p>
                {r.current && (
                  <span className="rounded-full bg-[var(--sticky-green)] px-2.5 py-0.5 text-xs font-semibold">Current</span>
                )}
              </div>
              <h3 className="mt-1 text-xl">{r.title}</h3>
              <p className="text-ink-soft">{r.org}, {r.place}</p>
              <ul className="mt-3 max-w-[68ch] list-disc space-y-2 pl-5">
                {r.bullets.map((b) => <li key={b}>{b}</li>)}
              </ul>
            </div>
          </li>
        ))}
      </ol>

      {/* Skills */}
      <h2 className="mt-14 text-3xl">What I practise</h2>
      <ul className="mt-5 flex flex-wrap gap-2">
        {competencies.map((c) => (
          <li key={c} className="rounded-full bg-[#e6ecff] px-3.5 py-1.5 text-sm font-semibold text-[#2a45c9]">{c}</li>
        ))}
      </ul>
      <h3 className="mt-8 text-xl">Toolbox</h3>
      <dl className="mt-3 grid gap-3 sm:grid-cols-2">
        {toolbox.map(([k, v]) => (
          <div key={k} className="rounded-xl border border-line bg-paper p-4">
            <dt className="font-semibold">{k}</dt>
            <dd className="mt-1 text-sm text-ink-soft">{v}</dd>
          </div>
        ))}
      </dl>

      {/* Education and projects */}
      <h2 className="mt-14 text-3xl">Education and side projects</h2>
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <article className="rounded-2xl border border-line bg-paper p-5">
          <p className="text-sm text-ink-soft">May 2023</p>
          <h3 className="mt-1 text-xl">Resume Builder</h3>
          <p className="text-ink-soft">React, Redux, Firebase</p>
          <p className="mt-3">
            A full-stack SaaS product I owned from concept to launch. It cut user task time by 50% and
            raised satisfaction by 40%, validated with 200+ beta users.
          </p>
        </article>
        <article className="rounded-2xl border border-line bg-paper p-5">
          <p className="text-sm text-ink-soft">Aug 2019 to Jul 2023</p>
          <h3 className="mt-1 text-xl">B.Tech, Computer Science</h3>
          <p className="text-ink-soft">Visvesvaraya Technological University, Bengaluru</p>
          <p className="mt-3">CGPA 7.7 out of 10.</p>
        </article>
      </div>

      {/* Contact */}
      <section className="mt-14 rounded-3xl border border-line bg-[var(--sticky-yellow)] p-6 md:p-8">
        <h2 className="text-3xl">Let&apos;s talk</h2>
        <p className="mt-2 max-w-[56ch]">Hiring for a product role, or want to compare notes on prioritisation? WhatsApp is the fastest way to reach me.</p>
        <div className="mt-5">
          <ContactChannels />
        </div>
        {hasLink(github) && (
          <p className="mt-4 text-sm">
            Code for this site is on <a href={github} className="font-semibold underline">GitHub</a>.
          </p>
        )}
      </section>
    </main>
  );
}
