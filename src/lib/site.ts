export type StickyColor = "yellow" | "pink" | "green";

export interface Sticky {
  id: string;
  text: string;
  color: StickyColor;
  /** percent of board width / height */
  x: number;
  y: number;
  rotate: number;
}

/**
 * Anything that still starts with "TODO" is a value Gulshan has not supplied
 * yet. `hasLink` keeps those from rendering as broken links.
 */
export const site = {
  name: "Gulshan Kumar",
  role: "Technical consultant in product operations, moving into product management",
  links: {
    linkedin: "https://www.linkedin.com/in/gulshan-kumar-s-52978a1a0/",
    github: "https://github.com/gulshan2702",
    email: "mailto:itsgulshan2702@gmail.com",
    emailAddress: "itsgulshan2702@gmail.com",
    phone: "8050991314",
    whatsappMessage: "Hi Gulshan, I came across your portfolio and would like to connect.",
    resume: "TODO: add resume PDF path",
  },
  nav: [
    { label: "Work", href: "/work" },
    { label: "Notes", href: "/notes" },
    { label: "Playground", href: "/playground" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ],
  stickies: [
    {
      id: "accounts",
      text: "40+ accounts, one owner. Ask me how it works.",
      color: "yellow",
      x: 8,
      y: 6,
      rotate: -3,
    },
    {
      id: "roles",
      text: "Open to APM and Product Analyst roles",
      color: "pink",
      x: 56,
      y: 22,
      rotate: 4,
    },
    {
      id: "nps",
      text: "NPS up 20 points. The story is in the case study.",
      color: "green",
      x: 26,
      y: 54,
      rotate: 2,
    },
  ] satisfies Sticky[],
} as const;

export function hasLink(url: string): boolean {
  return /^(https?:\/\/|mailto:|\/)/.test(url);
}

/** Canonical origin for sitemap and Open Graph URLs. Set NEXT_PUBLIC_SITE_URL once a domain exists. */
export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");
