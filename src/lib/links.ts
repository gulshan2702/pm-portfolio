/** Digits only, with the India country code (91) added to a bare 10-digit number. */
function normalise(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) return `91${digits}`;
  return digits.length >= 11 && digits.length <= 15 ? digits : "";
}

/** wa.me opens WhatsApp Web or the desktop app, or the phone app on mobile. */
export function whatsappUrl(phone: string, message?: string): string {
  const n = normalise(phone);
  if (!n) return "";
  return `https://wa.me/${n}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
}

export function telUrl(phone: string): string {
  const n = normalise(phone);
  return n ? `tel:+${n}` : "";
}
