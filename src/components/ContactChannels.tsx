import { telUrl, whatsappUrl } from "@/lib/links";
import { hasLink, site } from "@/lib/site";
import { LinkedInIcon, MailIcon, PhoneIcon, WhatsAppIcon } from "./Icons";

const base =
  "inline-flex min-h-11 items-center gap-2.5 rounded-xl border px-4 py-2 font-semibold transition-colors";

/** Direct ways to reach Gulshan. WhatsApp opens WhatsApp Web, the desktop app or the phone app. */
export function ContactChannels() {
  const { linkedin, email, emailAddress, phone, whatsappMessage } = site.links;
  const wa = whatsappUrl(phone, whatsappMessage);
  const tel = telUrl(phone);
  return (
    <ul className="flex flex-wrap gap-3">
      {wa && (
        <li>
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            className={`${base} border-[#0b6b3a] bg-[#0b6b3a] text-white hover:bg-[#095b31]`}
          >
            <WhatsAppIcon /> Chat on WhatsApp
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </li>
      )}
      {hasLink(email) && (
        <li>
          <a href={email} className={`${base} border-line bg-paper hover:border-blue`}>
            <MailIcon /> {emailAddress}
          </a>
        </li>
      )}
      {tel && (
        <li>
          <a href={tel} className={`${base} border-line bg-paper hover:border-blue`}>
            <PhoneIcon /> Call {phone}
          </a>
        </li>
      )}
      {hasLink(linkedin) && (
        <li>
          <a href={linkedin} target="_blank" rel="noopener noreferrer" className={`${base} border-line bg-paper hover:border-blue`}>
            <LinkedInIcon /> LinkedIn
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </li>
      )}
    </ul>
  );
}
