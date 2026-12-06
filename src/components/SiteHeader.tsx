import Link from "next/link";
import { whatsappUrl } from "@/lib/links";
import { hasLink, site } from "@/lib/site";
import { GitHubIcon, LinkedInIcon, WhatsAppIcon } from "./Icons";

const iconLink =
  "inline-flex h-11 w-11 items-center justify-center rounded-full text-ink hover:bg-white";

export function SiteHeader() {
  return (
    <header className="border-b border-line bg-board">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-1 px-5 py-2">
        <Link
          href="/"
          className="font-display inline-flex min-h-11 items-center gap-2 text-lg font-extrabold tracking-tight"
        >
          <span
            aria-hidden="true"
            className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-blue text-[11px] text-white"
          >
            GK
          </span>
          {site.name}
        </Link>

        <nav aria-label="Main" className="order-3 w-full sm:order-none sm:w-auto">
          <ul className="flex flex-wrap items-center gap-x-1 text-sm font-semibold">
            {site.nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="inline-flex min-h-11 items-center rounded-full px-2 hover:bg-white sm:px-3"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center">
          {whatsappUrl(site.links.phone) && (
            <a
              href={whatsappUrl(site.links.phone, site.links.whatsappMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className={iconLink}
              aria-label="Chat on WhatsApp (opens in a new tab)"
            >
              <WhatsAppIcon />
            </a>
          )}
          {hasLink(site.links.linkedin) && (
            <a href={site.links.linkedin} className={iconLink} aria-label="LinkedIn profile">
              <LinkedInIcon />
            </a>
          )}
          {hasLink(site.links.github) && (
            <a href={site.links.github} className={iconLink} aria-label="GitHub profile">
              <GitHubIcon />
            </a>
          )}
        </div>
      </div>
    </header>
  );
}
